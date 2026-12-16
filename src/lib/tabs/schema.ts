import { z } from 'astro/zod';
import { KEYS } from '../music/keys';

/** One tab file in src/content/tabs/. */
export const tabSchema = z.strictObject({
  title: z.string(),
  /** The page this tab belongs to. */
  topic: z.string(),
  /** Where it comes among its page's tabs. */
  order: z.number().int(),
  kind: z.enum(['scale', 'lick', 'backup', 'fill', 'solo', 'roll', 'exercise']),
  key: z.enum(KEYS),
  /**
   * What happens when the reader picks another key.
   * capo: same frets, with a capo. shift: no open strings, so the frets move. fixed: it stays.
   */
  moves: z.enum(['capo', 'shift', 'fixed']),
  /** If set, every note must belong to this Tonal scale, such as "G major pentatonic". */
  scale: z.string().optional(),
  /** One chord for each bar, such as G or D7. If set, every note must belong to its bar's chord. */
  chords: z.array(z.string()).optional(),
  tempo: z.number().int().min(40).max(200),
  /** If true, the accented notes ({ac}) are the melody, and the player can show or play them alone. */
  melody: z.boolean().optional(),
  /**
   * The chord under each bar, a pickup bar included, for melody tabs. Unlike `chords`, notes need
   * not fit it: the player colors each melody note as a chord note or a passing note.
   */
  chart: z.array(z.string()).optional(),
  /** Only true after a person has played it on a banjo. */
  playtested: z.boolean(),
  /** A short line shown above the tab. */
  about: z.string(),
  /** alphaTex notes only. The tuning and tempo are added for you. */
  tex: z.string(),
});

export type Tab = z.infer<typeof tabSchema>;
