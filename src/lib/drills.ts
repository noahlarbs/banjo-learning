import { scaleTones, type ScaleName } from './music/theory';

/** A random pick that is never the same as the one before. */
export function pickNext<T>(options: readonly T[], previous?: T, random = Math.random): T {
  const others = options.filter((o) => o !== previous);
  return others[Math.floor(random() * others.length)]!;
}

/** The degrees a Find the degree drill asks for. They are the same in every key. */
export function degreesToAsk(scale: ScaleName): string[] {
  return scaleTones('C', scale).map((t) => t.degree);
}
