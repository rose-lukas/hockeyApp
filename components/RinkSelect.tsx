import { RINKS } from "@/lib/rinks";

export function RinkSelect({ defaultValue }: { readonly defaultValue?: string | null }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">Rink</span>
      <select name="rink" defaultValue={defaultValue ?? ""} className="mt-1 block min-h-11 w-full rounded-lg border bg-surface px-3 text-fg">
        <option value="">Not set (Spectator Rink photo)</option>
        {RINKS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
      </select>
      <span className="mt-1 block text-xs text-muted">Sets the homepage background for this game.</span>
    </label>
  );
}
