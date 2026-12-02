// The score service uses UTC calendar days for daily challenges.
export const DAY_MS = 86_400_000;

export function dailyFeaturedGame<T extends { slug: string }>(games: T[], utcDay: number): T | undefined {
  if (!games.length) return undefined;
  const ordered = [...games].sort((a, b) => a.slug.localeCompare(b.slug, "en"));
  return ordered[utcDay % ordered.length];
}
