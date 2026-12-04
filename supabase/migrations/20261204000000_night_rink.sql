-- Per-night rink choice drives the homepage hero background.
-- rink_slug is validated in the app (lib/rinks.ts) so adding a rink needs no migration.
-- Existing nights stay NULL and fall back to the default hero image, so nothing breaks until they are edited.
alter table public.night
  add column rink_slug text check (rink_slug is null or rink_slug ~ '^[a-z0-9-]{1,40}$');

create or replace view public.v_night_summary with (security_invoker = true) as
  select n.id, n.season_id, n.faceoff_at, n.arena, n.note, n.status,
         count(l.player_id)::int as headcount,
         count(l.player_id) filter (where l.status = 'paid')::int as paid_count,
         n.booking_status,
         coalesce(n.rink_cost_cents, (select s.default_rink_cost_cents from public.season s where s.id = n.season_id)) as rink_cost_cents,
         n.rink_slug
  from public.night n
  left join public.v_night_list l on l.night_id = n.id
  group by n.id;

drop function api.save_night(uuid, date, time, text, text, integer);
create function api.save_night(
  p_id uuid, p_date date, p_time time, p_arena text, p_note text, p_rink_cost_cents integer default null,
  p_rink_slug text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_at timestamptz := (p_date + p_time) at time zone 'America/Toronto';
  v_id uuid;
  v_slug text := nullif(btrim(coalesce(p_rink_slug, '')), '');
begin
  perform private.require_admin();
  if p_id is null then
    insert into public.night (season_id, faceoff_at, arena, note, rink_cost_cents, rink_slug)
      values ((private.current_season()).id, v_at, btrim(coalesce(p_arena, '')), btrim(coalesce(p_note, '')), p_rink_cost_cents, v_slug)
      returning id into v_id;
  else
    update public.night
      set faceoff_at = v_at, arena = btrim(coalesce(p_arena, '')), note = btrim(coalesce(p_note, '')),
          rink_cost_cents = p_rink_cost_cents, rink_slug = v_slug
      where id = p_id
      returning id into v_id;
    if v_id is null then raise exception 'Night not found.' using errcode = 'P0002'; end if;
  end if;
  perform private.audit('save_night', jsonb_build_object('id', v_id, 'faceoff_at', v_at, 'rink_slug', v_slug));
  return v_id;
end $$;
revoke execute on function api.save_night(uuid, date, time, text, text, integer, text) from public;
grant execute on function api.save_night(uuid, date, time, text, text, integer, text) to authenticated;
