import { Note } from 'tonal';
import type { Key } from '../music/keys';
import type { Tab } from './schema';

const HIGHEST_CAPO = 7;
const HIGHEST_SHIFTED_FRET = 17;

export interface Move {
  capo: number;
  /** Frets to add to every note. */
  shift: number;
  /** What to tell the reader. Empty when nothing changes. */
  message: string;
}

const stay = (message = ''): Move => ({ capo: 0, shift: 0, message });

/** How to play a tab in another key. `frets` lists every note's string and fret. */
export function planMove(
  tab: Pick<Tab, 'key' | 'moves'>,
  key: Key,
  frets: { string: number; fret: number }[],
): Move {
  const up = (Note.chroma(key)! - Note.chroma(tab.key)! + 12) % 12;
  if (up === 0) return stay();

  if (tab.moves === 'capo' && up <= HIGHEST_CAPO) {
    return {
      capo: up,
      shift: 0,
      message: `Put your capo on fret ${up}, and raise your 5th string to fret ${5 + up}. The numbers stay the same.`,
    };
  }

  if (tab.moves === 'shift') {
    // Try going up the neck and down the neck, and take the shorter move that fits.
    const shift = [up, up - 12]
      .sort((a, b) => Math.abs(a) - Math.abs(b))
      .find((by) =>
        frets.every(
          ({ string, fret }) =>
            fret + by >= (string === 5 ? 6 : 1) && fret + by <= HIGHEST_SHIFTED_FRET,
        ),
      );
    if (shift !== undefined) {
      const direction = shift > 0 ? 'up' : 'down';
      return { capo: 0, shift, message: `Moved ${direction} ${Math.abs(shift)} frets.` };
    }
  }

  return stay(`This tab stays in ${tab.key}.`);
}
