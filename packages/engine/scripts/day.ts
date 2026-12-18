/**
 * Dev tool: print one day's Panchang for hand comparison with a reference.
 *   pnpm --filter @astro/engine day 2026-12-02 17.385 78.4867 Asia/Kolkata
 */
import { choghadiya, horas, kaal, muhurtas, panchang, zonedParts } from '../src';

const [dateArg = new Date().toISOString().slice(0, 10), lat = '17.385', lon = '78.4867', tz = 'Asia/Kolkata'] =
  process.argv.slice(2);
const [year, month, day] = dateArg.split('-').map(Number);
const place = { latitude: Number(lat), longitude: Number(lon), timezone: tz };

const fmt = (d: Date | null) => {
  if (!d) return '—';
  const p = zonedParts(d, tz);
  const pad = (n: number) => String(n).padStart(2, '0');
  const sameDay = p.day === day && p.month === month;
  return `${sameDay ? '' : `${pad(p.day)}/${pad(p.month)} `}${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
};

const p = panchang({ year, month, day }, place);
console.log(`Panchang ${dateArg} @ ${lat},${lon} (${tz})  vara: ${p.vara.key}`);
console.log(`Sunrise ${fmt(p.sunrise)}  Sunset ${fmt(p.sunset)}  Moonrise ${fmt(p.moonrise)}  Moonset ${fmt(p.moonset)}`);
const list = (label: string, spans: { key: string; end: Date | null }[]) =>
  console.log(`${label.padEnd(10)}${spans.map((s) => `${s.key} → ${fmt(s.end)}`).join(' | ')}`);
list('Tithi', p.tithis.map((t) => ({ ...t, key: `${t.paksha} ${t.key}${t.kshaya ? ' (kshaya)' : ''}` })));
list('Nakshatra', p.nakshatras);
list('Yoga', p.yogas);
list('Karana', p.karanas);
list('Moon sign', p.moonSigns);
console.log(`Sun sign  ${p.sunSign.key}${p.vriddhiTithi ? '   (vriddhi tithi)' : ''}`);

if (p.day) {
  const k = kaal(p.day);
  const m = muhurtas(p.day);
  console.log(`Rahu Kaal ${fmt(k.rahuKaal.start)}–${fmt(k.rahuKaal.end)}  Yamaganda ${fmt(k.yamaganda.start)}–${fmt(k.yamaganda.end)}  Gulika ${fmt(k.gulika.start)}–${fmt(k.gulika.end)}`);
  console.log(`Abhijit ${fmt(m.abhijit.start)}–${fmt(m.abhijit.end)}${m.abhijit.notRecommended ? ' (not on Wednesday)' : ''}  Brahma ${fmt(m.brahma.start)}–${fmt(m.brahma.end)}`);
  console.log('Choghadiya ' + choghadiya(p.day).map((c) => `${c.key} ${fmt(c.start)}`).join(', '));
  console.log('Hora ' + horas(p.day).slice(0, 12).map((h) => `${h.key} ${fmt(h.start)}`).join(', ') + ' …');
}
