'use client';
/**
 * Rashi chart in North-Indian (diamond, houses fixed) or South-Indian (grid, signs fixed) style.
 */
import { RASHIS } from '@astro/data';
import { useSettings } from '@/lib/settings';

export interface ChartBody {
  /** Engine graha id, or 'Lagna'. */
  id: string;
  /** Sign 1–12. */
  sign: number;
  retrograde?: boolean;
}

export type ChartStyle = 'north' | 'south';

interface Props {
  title: string;
  lagnaSign: number;
  bodies: ChartBody[];
  style: ChartStyle;
}

const S = 300;

// North: house → [label centre, sign-number position]
const NORTH: Record<number, [[number, number], [number, number]]> = {
  1: [[150, 78], [150, 138]],
  2: [[75, 30], [75, 64]],
  3: [[28, 75], [62, 79]],
  4: [[78, 150], [136, 154]],
  5: [[28, 225], [62, 229]],
  6: [[75, 262], [75, 242]],
  7: [[150, 222], [150, 170]],
  8: [[225, 262], [225, 242]],
  9: [[272, 225], [238, 229]],
  10: [[222, 150], [164, 154]],
  11: [[272, 75], [238, 79]],
  12: [[225, 30], [225, 64]],
};

// South: sign → grid cell [col, row]
const SOUTH: Record<number, [number, number]> = {
  12: [0, 0], 1: [1, 0], 2: [2, 0], 3: [3, 0],
  11: [0, 1], 4: [3, 1],
  10: [0, 2], 5: [3, 2],
  9: [0, 3], 8: [1, 3], 7: [2, 3], 6: [3, 3],
};

function Lines({ labels, x, y, size, compact }: { labels: { text: string; lagna: boolean }[]; x: number; y: number; size: number; compact: boolean }) {
  const perRow = compact ? 2 : 3;
  const rows: { text: string; lagna: boolean }[][] = [];
  for (let i = 0; i < labels.length; i += perRow) rows.push(labels.slice(i, i + perRow));
  const lh = size + 2;
  const top = y - ((rows.length - 1) * lh) / 2;
  return (
    <>
      {rows.map((r, i) => (
        <text key={i} x={x} y={top + i * lh} fontSize={size} textAnchor="middle" dominantBaseline="middle">
          {r.map((l, j) => (
            <tspan key={j} className={l.lagna ? 'lagna' : undefined}>
              {j > 0 ? ' ' : ''}
              {l.text}
            </tspan>
          ))}
        </text>
      ))}
    </>
  );
}

export function Chart({ title, lagnaSign, bodies, style }: Props) {
  const { tr } = useSettings();
  const label = (b: ChartBody) => ({
    text: tr.n('grahaShort', b.id) + (b.retrograde && b.id !== 'Rahu' && b.id !== 'Ketu' ? `(${tr.t('retrograde')})` : ''),
    lagna: b.id === 'Lagna',
  });
  const bySign = (sign: number) => bodies.filter((b) => b.sign === sign).map(label);

  return (
    <figure className="chart card" style={{ margin: 0 }}>
      <h2>{title}</h2>
      {style === 'north' ? (
        <svg viewBox={`-2 -2 ${S + 4} ${S + 4}`} role="img" aria-label={title}>
          <rect className="frame" x={0} y={0} width={S} height={S} />
          <path className="line" d={`M0 0L${S} ${S}M${S} 0L0 ${S}M${S / 2} 0L${S} ${S / 2}L${S / 2} ${S}L0 ${S / 2}Z`} />
          {Array.from({ length: 12 }, (_, i) => {
            const house = i + 1;
            const sign = ((lagnaSign - 1 + i) % 12) + 1;
            const [[cx, cy], [sx, sy]] = NORTH[house];
            const diamond = [1, 4, 7, 10].includes(house);
            return (
              <g key={house}>
                <text className="sign" x={sx} y={sy} textAnchor="middle" dominantBaseline="middle">
                  {sign}
                </text>
                <Lines labels={bySign(sign).filter((l) => !l.lagna)} x={cx} y={cy} size={diamond ? 13 : 11} compact={!diamond} />
              </g>
            );
          })}
        </svg>
      ) : (
        <svg viewBox={`-2 -2 ${S + 4} ${S + 4}`} role="img" aria-label={title}>
          <rect className="frame" x={0} y={0} width={S} height={S} />
          <path
            className="line"
            d={`M0 75H${S}M0 225H${S}M75 0V${S}M225 0V${S}M0 150H75M225 150H${S}M150 0V75M150 225V${S}`}
          />
          {Object.entries(SOUTH).map(([signStr, [c, r]]) => {
            const sign = Number(signStr);
            const x = c * 75;
            const y = r * 75;
            return (
              <g key={sign}>
                <text className="sign" x={x + 5} y={y + 13} fontSize={10}>
                  {tr.n('rashi', RASHIS[sign - 1])}
                </text>
                {sign === lagnaSign && <path className="line" d={`M${x + 52} ${y}L${x + 75} ${y + 23}`} />}
                <Lines labels={bySign(sign)} x={x + 37.5} y={y + 44} size={12} compact />
              </g>
            );
          })}
        </svg>
      )}
    </figure>
  );
}

export function ChartStyleToggle({ style, onChange }: { style: ChartStyle; onChange(s: ChartStyle): void }) {
  const { tr } = useSettings();
  return (
    <div className="seg" role="group" aria-label="Chart style">
      {(['north', 'south'] as const).map((s) => (
        <button key={s} type="button" className={style === s ? 'on' : ''} aria-pressed={style === s} onClick={() => onChange(s)}>
          {tr.t(s === 'north' ? 'chartNorth' : 'chartSouth')}
        </button>
      ))}
    </div>
  );
}
