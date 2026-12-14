import { Note } from 'tonal';
import type { Key } from './music/keys';

/** The banjo keys whose chord shapes you know: you play "in G", "in C", or "in D" shapes. */
export type ShapeKey = 'G' | 'C' | 'D';

const SHAPE_KEYS: ShapeKey[] = ['G', 'C', 'D'];

/** Capos higher than this get hard to play. */
const HIGHEST_CAPO = 7;

export interface CapoOption {
  /** The key whose shapes you play. */
  shapes: ShapeKey;
  /** The fret for the capo. 0 means no capo. */
  capo: number;
  /** Where to spike or capo the 5th string, counted from the main nut like tab. */
  fifth: number;
}

/**
 * Ways to play a song in `key`. With G or C shapes, the open 5th string (G) is the 1 or the 5, so
 * it moves up with the capo. With D shapes, G clashes, so raise it 2 more frets, to A, the 5 of D.
 */
export function capoOptions(key: Key): CapoOption[] {
  return SHAPE_KEYS.map((shapes) => {
    const capo = (Note.chroma(key)! - Note.chroma(shapes)! + 12) % 12;
    return { shapes, capo, fifth: 5 + capo + (shapes === 'D' ? 2 : 0) };
  })
    .filter((o) => o.capo <= HIGHEST_CAPO)
    .sort((a, b) => a.capo - b.capo);
}
