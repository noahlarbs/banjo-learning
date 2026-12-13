/** A random pick that is never the same as the one before. */
export function pickNext<T>(options: readonly T[], previous?: T, random = Math.random): T {
  const others = options.filter((o) => o !== previous);
  return others[Math.floor(random() * others.length)]!;
}
