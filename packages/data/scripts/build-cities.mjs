/**
 * Build packages/data/cities.json from GeoNames dumps (CC BY 4.0).
 *
 * Download into a folder OUTSIDE the repo:
 *   https://download.geonames.org/export/dump/cities15000.zip   (unzip it)
 *   https://download.geonames.org/export/dump/admin1CodesASCII.txt
 *   https://download.geonames.org/export/dump/countryInfo.txt
 * then:
 *   node packages/data/scripts/build-cities.mjs <folder>
 *
 * Selection: every Indian city in cities15000, plus cities with population ≥ 100 000 elsewhere.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node build-cities.mjs <geonames-folder>');
  process.exit(1);
}
const lines = (f) => readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));

const admin1 = new Map(lines('admin1CodesASCII.txt').map((l) => { const c = l.split('\t'); return [c[0], c[1]]; }));
const countries = Object.fromEntries(lines('countryInfo.txt').map((l) => { const c = l.split('\t'); return [c[0], c[4]]; }));

const regions = [];
const regionIdx = new Map();
const zones = [];
const zoneIdx = new Map();
const intern = (arr, map, v) => {
  if (!map.has(v)) { map.set(v, arr.length); arr.push(v); }
  return map.get(v);
};

const rows = [];
for (const l of lines('cities15000.txt')) {
  const c = l.split('\t');
  const [name, ascii, lat, lon, cc, a1, pop, tz] = [c[1], c[2], +c[4], +c[5], c[8], c[10], +c[14], c[17]];
  if (!tz || (cc !== 'IN' && pop < 100_000)) continue;
  const region = admin1.get(`${cc}.${a1}`) ?? '';
  rows.push([
    name,
    ascii === name ? '' : ascii,
    intern(regions, regionIdx, region),
    cc,
    Math.round(lat * 1e4) / 1e4,
    Math.round(lon * 1e4) / 1e4,
    intern(zones, zoneIdx, tz),
    Math.round(pop / 1000),
  ]);
}
rows.sort((a, b) => b[7] - a[7]);
const usedCountries = Object.fromEntries([...new Set(rows.map((r) => r[3]))].sort().map((cc) => [cc, countries[cc] ?? cc]));

const out = {
  attribution: 'GeoNames (geonames.org), CC BY 4.0',
  columns: ['name', 'asciiName', 'region', 'country', 'latitude', 'longitude', 'timezone', 'populationThousands'],
  regions,
  timezones: zones,
  countries: usedCountries,
  cities: rows,
};
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'cities.json');
writeFileSync(target, JSON.stringify(out));
console.log(`${rows.length} cities → ${target}`);
