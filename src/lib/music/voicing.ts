import { Note } from 'tonal';
import type { Key } from './keys';
import { chordInKey, type ChordNumber } from './theory';

/**
 * MIDI notes to strum for a chord in a key: root, 3rd, 5th, and root again.
 * The key's own 1 chord sits lowest, so the 4 and 5 sound above it.
 */
export function voicing(key: Key, number: ChordNumber): number[] {
  const low = 48 + Note.chroma(key)!;
  const [root, third, fifth] = chordInKey(key, number).tones.map((t) => Note.chroma(t.note)!);
  const bass = low + ((root! - (low % 12) + 12) % 12);
  const above = (chroma: number) => bass + ((chroma - (bass % 12) + 12) % 12);
  return [bass, above(third!), above(fifth!), bass + 12];
}
