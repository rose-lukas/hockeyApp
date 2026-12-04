export type Rink = { slug: string; name: string; image: string };

export const DEFAULT_HERO_IMAGE = "/images/rink-hero.jpg";

/**
 * Add a rink by dropping its photo in public/images/rinks/ and adding an entry here.
 * Slugs are stored on nights (night.rink_slug), so never rename one that is in use.
 */
export const RINKS: readonly Rink[] = [
  { slug: "spectator", name: "Wasaga Stars Arena - Spectator Rink", image: DEFAULT_HERO_IMAGE },
  { slug: "community", name: "Wasaga Stars Arena - Community Rink", image: "/images/rinks/community-rink.jpg" },
];

/** Spectator Rink: the original hero photo, so it is what older nights already show. */
export const DEFAULT_RINK_SLUG = "spectator";

export const RINK_SLUGS = RINKS.map((r) => r.slug) as [string, ...string[]];

export function findRink(slug: string | null | undefined) {
  return RINKS.find((r) => r.slug === slug) ?? null;
}

/** Hero photo for a night; unknown or unset rinks (e.g. older nights) fall back to the default photo. */
export function heroImageFor(slug: string | null | undefined) {
  return findRink(slug)?.image ?? DEFAULT_HERO_IMAGE;
}

/** Arena text shown for a night: the chosen rink's name, else the arena text saved before rinks existed. */
export function arenaLabel(night: { arena: string; rink_slug: string | null }) {
  return findRink(night.rink_slug)?.name ?? night.arena;
}
