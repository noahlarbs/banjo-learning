import type { Mark, Position } from '../lib/music/neck';
import { STRINGS } from '../lib/music/neck';

export type Labels = 'notes' | 'degrees';

const FRET = 46;
const GAP = 30;
const LEFT = 40; // Room for open strings, left of the nut.
const TOP = 16;
const DOTS = [3, 5, 7, 10, 12];

/** The middle of the space where you press for a fret. */
const x = (fret: number) => LEFT + (fret - 0.5) * FRET;
const y = (string: number) => TOP + (string - 1) * GAP;

interface Props {
  marks: Mark[];
  labels: Labels;
  lastFret?: number;
  /** Places the reader can tap. */
  targets?: Position[];
  onPick?: (position: Position) => void;
}

/** The neck as tab shows it: string 1 on top, and the short 5th string at the bottom. */
export default function Neck({ marks, labels, lastFret = 12, targets = [], onPick }: Props) {
  const width = LEFT + lastFret * FRET + 8;
  const height = y(5) + 40;
  const frets = Array.from({ length: lastFret + 1 }, (_, i) => i);

  // The open 5th string sits at its own nut, at fret 5.
  const centre = ({ string, fret }: Position) =>
    fret > 0 ? x(fret) : string === 5 ? x(5) : LEFT - 20;

  return (
    <div class="neck">
      <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="Banjo neck">
        {frets.map((fret) => (
          <line
            key={fret}
            class={fret === 0 ? 'nut' : 'fret'}
            x1={LEFT + fret * FRET}
            x2={LEFT + fret * FRET}
            y1={y(1)}
            y2={fret < 5 ? y(4) : y(5)}
          />
        ))}
        {STRINGS.map((string) => (
          <line
            key={string}
            class="string"
            x1={string === 5 ? LEFT + 5 * FRET : LEFT}
            x2={LEFT + lastFret * FRET}
            y1={y(string)}
            y2={y(string)}
          />
        ))}
        {DOTS.filter((fret) => fret <= lastFret).map((fret) => (
          <text key={fret} class="fret-number" x={x(fret)} y={height - 8}>
            {fret}
          </text>
        ))}
        {marks.map((mark) => {
          // The open 5th string sits at its own nut, at fret 5.
          const cx = mark.fret > 0 ? x(mark.fret) : mark.string === 5 ? x(5) : LEFT - 20;
          const text = labels === 'notes' ? mark.note : mark.degree;
          return (
            <g
              key={`${mark.string}-${mark.fret}`}
              class={mark.degree === '1' ? 'mark root' : 'mark'}
              data-string={mark.string}
              data-fret={mark.fret}
            >
              <title>{`String ${mark.string}, fret ${mark.fret}: ${text}`}</title>
              <circle cx={cx} cy={y(mark.string)} r={12} />
              <text x={cx} y={y(mark.string)}>
                {text}
              </text>
            </g>
          );
        })}
        {targets.map((target) => (
          <circle
            key={`${target.string}-${target.fret}`}
            class="target"
            cx={centre(target)}
            cy={y(target.string)}
            r={14}
            role="button"
            tabIndex={0}
            aria-label={`String ${target.string}, ${target.fret === 0 ? 'open' : `fret ${target.fret}`}`}
            onClick={() => onPick?.(target)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              onPick?.(target);
            }}
          />
        ))}
      </svg>
    </div>
  );
}
