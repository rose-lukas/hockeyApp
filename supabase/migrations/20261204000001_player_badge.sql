-- Fun "who's in" badge an admin can hand out (MVP, top D, ...). One optional badge per player.
-- Allowed values are validated in the app (lib/badges.ts); the check only guards the format.
alter table public.player
  add column badge text check (badge is null or badge ~ '^[a-z_]{1,20}$');

create or replace view public.v_night_list with (security_invoker = true) as
  select n.id as night_id, p.id as player_id, p.name, 'season'::text as kind,
         sp.id as enrolment_id, sp.status::text as status, sp.amount_cents, sp.created_at,
         p.badge
  from public.night n
  join public.season_pass sp on sp.season_id = n.season_id
  join public.player p on p.id = sp.player_id
  where not exists (select 1 from public.night_absence a
                    where a.night_id = n.id and a.player_id = sp.player_id)
    and not exists (select 1 from public.night_entry e
                    where e.night_id = n.id and e.player_id = sp.player_id)
  union all
  select e.night_id, p.id, p.name, 'night'::text,
         e.id, e.status::text, e.amount_cents, e.created_at,
         p.badge
  from public.night_entry e
  join public.player p on p.id = e.player_id;

create function api.set_player_badge(p_id uuid, p_badge text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_badge text := nullif(btrim(coalesce(p_badge, '')), '');
begin
  perform private.require_admin();
  update public.player set badge = v_badge where id = p_id;
  if not found then raise exception 'Player not found.' using errcode = 'P0002'; end if;
  perform private.audit('set_player_badge', jsonb_build_object('id', p_id, 'badge', v_badge));
end $$;
revoke execute on function api.set_player_badge(uuid, text) from public;
grant execute on function api.set_player_badge(uuid, text) to authenticated;
