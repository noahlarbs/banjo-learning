import { useState } from 'preact/hooks';
import { pickNext } from '../lib/drills';
import type { Key } from '../lib/music/keys';
import { keySignature } from '../lib/music/theory';

/** Every sharp or flat the drill offers. Some are in no key it asks, so you can't guess by count. */
const SIGNS = ['F#', 'C#', 'G#', 'D#', 'A#', 'Bb', 'Eb', 'Ab', 'Db'];

type Way = 'signs' | 'key';

interface Ask {
  key: Key;
  way: Way;
}

interface Props {
  keys?: Key[];
  /** The first question. The server and the browser must draw the same page. */
  start?: Ask;
}

const list = (signs: string[]) =>
  signs.length === 0
    ? 'no sharps or flats'
    : signs.length === 1
      ? signs[0]!
      : `${signs.slice(0, -1).join(', ')} and ${signs.at(-1)}`;

/**
 * Asks two ways, taking turns. Name a key's sharps or flats, or name the key that has them.
 */
export default function KeySharps({
  keys = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb'],
  start = { key: 'D', way: 'signs' },
}: Props) {
  const [ask, setAsk] = useState<Ask>(start);
  const [chosen, setChosen] = useState<string[]>([]);
  const [guess, setGuess] = useState<Key>();
  const [text, setText] = useState(' ');
  const [solved, setSolved] = useState(false);
  const [score, setScore] = useState({ right: 0, tries: 0 });

  const signs = keySignature(ask.key);
  const has = `${ask.key} major has ${list(signs)}.`;

  const mark = (right: boolean, message: string) => {
    setSolved(right);
    setText(message);
    setScore((s) => ({ right: s.right + (right ? 1 : 0), tries: s.tries + 1 }));
  };

  const toggle = (sign: string) =>
    setChosen((now) => (now.includes(sign) ? now.filter((s) => s !== sign) : [...now, sign]));

  const check = () => {
    if (solved) return;
    const extra = chosen.filter((s) => !signs.includes(s));
    const missing = signs.filter((s) => !chosen.includes(s));
    if (extra.length === 0 && missing.length === 0) return mark(true, `Yes. ${has}`);
    const parts: string[] = [];
    if (extra.length) parts.push(`${list(extra)} ${extra.length === 1 ? 'is' : 'are'} not in it.`);
    if (missing.length)
      parts.push(`${missing.length} more ${missing.length === 1 ? 'is' : 'are'} missing.`);
    mark(false, `No. ${parts.join(' ')} Try again.`);
  };

  const pickKey = (key: Key) => {
    if (solved) return;
    setGuess(key);
    if (key === ask.key) mark(true, `Yes. ${has}`);
    else mark(false, `No. ${key} major has ${list(keySignature(key))}. Try again.`);
  };

  const next = () => {
    setAsk({ key: pickNext(keys, ask.key), way: ask.way === 'signs' ? 'key' : 'signs' });
    setChosen([]);
    setGuess(undefined);
    setText(' ');
    setSolved(false);
  };

  return (
    <section class="drill" aria-label="Name the sharps">
      <h2>Name the sharps</h2>
      {ask.way === 'signs' ? (
        <>
          <p>
            Which sharps or flats are in <strong data-testid="ask">{ask.key} major</strong>? If it
            has none, pick nothing and press Check.
          </p>
          <fieldset class="choices" aria-label="Sharps and flats">
            {SIGNS.map((sign) => (
              <label key={sign}>
                <input
                  type="checkbox"
                  checked={chosen.includes(sign)}
                  disabled={solved}
                  onChange={() => toggle(sign)}
                />
                <span>{sign}</span>
              </label>
            ))}
          </fieldset>
          <p>
            <button type="button" onClick={check} disabled={solved}>
              Check
            </button>
          </p>
        </>
      ) : (
        <>
          <p>
            Which major key has <strong data-testid="ask">{list(signs)}</strong>?
          </p>
          <div class="choices" role="group" aria-label="Keys">
            {keys.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={guess === key}
                onClick={() => pickKey(key)}
              >
                {key}
              </button>
            ))}
          </div>
        </>
      )}
      <p aria-live="polite" data-testid="answer">
        {text}
      </p>
      <p>
        <button type="button" onClick={next}>
          {solved ? 'Next' : 'Skip'}
        </button>
        {score.right} right in {score.tries} {score.tries === 1 ? 'try' : 'tries'}
      </p>
    </section>
  );
}
