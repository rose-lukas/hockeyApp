export type Badge = { slug: string; label: string; emoji: string; style: string };

/** Fun extras an admin can give a player; shown beside the paid pill. Slugs are stored in player.badge. */
export const BADGES: readonly Badge[] = [
  { slug: "mvp", label: "MVP", emoji: "🏆", style: "bg-owing-soft text-owing" },
  { slug: "top_d", label: "Top Defenseman", emoji: "🛡️", style: "bg-chrome-soft text-accent" },
  { slug: "top_goalie", label: "Top Goaltender", emoji: "🧤", style: "bg-chrome-soft text-accent" },
  { slug: "injured", label: "Injury List", emoji: "🩹", style: "border border-danger bg-surface text-danger" },
];

export const BADGE_SLUGS = BADGES.map((b) => b.slug) as [string, ...string[]];

export const findBadge = (slug: string | null | undefined) => BADGES.find((b) => b.slug === slug) ?? null;
