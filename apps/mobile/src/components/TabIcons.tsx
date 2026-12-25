/**
 * Line icons for the bottom navigation bar, drawn with react-native-svg so they are
 * crisp and identical on every phone (Unicode symbols vary by font and render small).
 */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconProps {
  color: string;
  size?: number;
}

const stroke = (color: string) => ({ stroke: color, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' });

/** Panchang: the sun. */
export function SunIcon({ color, size = 26 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={4.2} {...stroke(color)} />
      <Path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" {...stroke(color)} />
    </Svg>
  );
}

/** Choghadiya: a clock. */
export function ClockIcon({ color, size = 26 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={8.6} {...stroke(color)} />
      <Path d="M12 7.2V12l3.2 2" {...stroke(color)} />
    </Svg>
  );
}

/** Kundli: the North-Indian chart (square with diagonals and an inner diamond). */
export function ChartIcon({ color, size = 26 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={3.5} y={3.5} width={17} height={17} rx={1.5} {...stroke(color)} />
      <Path d="M3.5 3.5l17 17M20.5 3.5l-17 17M12 3.5L20.5 12 12 20.5 3.5 12z" {...stroke(color)} />
    </Svg>
  );
}

/** Matching: two linked rings. */
export function RingsIcon({ color, size = 26 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={9} cy={13} r={5.6} {...stroke(color)} />
      <Circle cx={15} cy={13} r={5.6} {...stroke(color)} />
      <Path d="M10.4 4.6l1.6-1.8 1.6 1.8" {...stroke(color)} />
    </Svg>
  );
}

/** About: an "i" in a circle (used in the header). */
export function InfoIcon({ color, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={8.6} {...stroke(color)} />
      <Path d="M12 11v5.2M12 7.8v.1" {...stroke(color)} />
    </Svg>
  );
}
