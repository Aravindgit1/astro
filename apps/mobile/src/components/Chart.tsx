import Svg, { Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { RASHIS } from '@astro/data';
import { useSettings } from '../settings';
import { useTheme } from '../theme';
import { Card } from './ui';

export interface ChartBody {
  id: string;
  sign: number;
  retrograde?: boolean;
}
export type ChartStyle = 'north' | 'south';

const S = 300;
const NORTH: Record<number, [[number, number], [number, number]]> = {
  1: [[150, 78], [150, 138]], 2: [[75, 30], [75, 64]], 3: [[28, 75], [62, 79]], 4: [[78, 150], [136, 154]],
  5: [[28, 225], [62, 229]], 6: [[75, 262], [75, 242]], 7: [[150, 222], [150, 170]], 8: [[225, 262], [225, 242]],
  9: [[272, 225], [238, 229]], 10: [[222, 150], [164, 154]], 11: [[272, 75], [238, 79]], 12: [[225, 30], [225, 64]],
};
const SOUTH: Record<number, [number, number]> = {
  12: [0, 0], 1: [1, 0], 2: [2, 0], 3: [3, 0], 11: [0, 1], 4: [3, 1],
  10: [0, 2], 5: [3, 2], 9: [0, 3], 8: [1, 3], 7: [2, 3], 6: [3, 3],
};

export function Chart({ title, lagnaSign, bodies, style }: { title: string; lagnaSign: number; bodies: ChartBody[]; style: ChartStyle }) {
  const { tr } = useSettings();
  const t = useTheme();
  const label = (b: ChartBody) =>
    tr.n('grahaShort', b.id) + (b.retrograde && b.id !== 'Rahu' && b.id !== 'Ketu' ? `(${tr.t('retrograde')})` : '');

  const lines = (items: { text: string; lagna: boolean }[], x: number, y: number, size: number, perRow: number, key: string) => {
    const rows: { text: string; lagna: boolean }[][] = [];
    for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
    const lh = size + 3;
    const top = y - ((rows.length - 1) * lh) / 2 + size / 3;
    return rows.map((r, i) => (
      <SvgText key={`${key}-${i}`} x={x} y={top + i * lh} fontSize={size} textAnchor="middle" fill={r.some((l) => l.lagna) ? t.accent : t.text}>
        {r.map((l) => l.text).join(' ')}
      </SvgText>
    ));
  };
  const bySign = (sign: number) => bodies.filter((b) => b.sign === sign).map((b) => ({ text: label(b), lagna: b.id === 'Lagna' }));

  return (
    <Card title={title}>
      <Svg width="100%" height={undefined} viewBox={`-2 -2 ${S + 4} ${S + 4}`} style={{ aspectRatio: 1 }}>
        <Rect x={0} y={0} width={S} height={S} stroke={t.text} strokeWidth={1.6} fill={t.surface} />
        {style === 'north' ? (
          <>
            <Path d={`M0 0L${S} ${S}M${S} 0L0 ${S}M${S / 2} 0L${S} ${S / 2}L${S / 2} ${S}L0 ${S / 2}Z`} stroke={t.muted} strokeWidth={1.2} fill="none" />
            {Array.from({ length: 12 }, (_, i) => {
              const house = i + 1;
              const sign = ((lagnaSign - 1 + i) % 12) + 1;
              const [[cx, cy], [sx, sy]] = NORTH[house];
              const diamond = [1, 4, 7, 10].includes(house);
              return [
                <SvgText key={`s${house}`} x={sx} y={sy + 4} fontSize={11} textAnchor="middle" fill={t.muted}>
                  {String(sign)}
                </SvgText>,
                ...lines(bySign(sign).filter((l) => !l.lagna), cx, cy, diamond ? 13 : 11, diamond ? 3 : 2, `h${house}`),
              ];
            })}
          </>
        ) : (
          <>
            <Path d={`M0 75H${S}M0 225H${S}M75 0V${S}M225 0V${S}M0 150H75M225 150H${S}M150 0V75M150 225V${S}`} stroke={t.muted} strokeWidth={1.2} fill="none" />
            {Object.entries(SOUTH).map(([signStr, [c, r]]) => {
              const sign = Number(signStr);
              const x = c * 75;
              const y = r * 75;
              return [
                <SvgText key={`n${sign}`} x={x + 5} y={y + 13} fontSize={10} fill={t.muted}>
                  {tr.n('rashi', RASHIS[sign - 1])}
                </SvgText>,
                sign === lagnaSign ? <Line key={`l${sign}`} x1={x + 52} y1={y} x2={x + 75} y2={y + 23} stroke={t.muted} strokeWidth={1.2} /> : null,
                ...lines(bySign(sign), x + 37.5, y + 44, 12, 2, `c${sign}`),
              ];
            })}
          </>
        )}
      </Svg>
    </Card>
  );
}
