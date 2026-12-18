/**
 * Offline city lookup over GeoNames data (CC BY 4.0, see docs/attributions.md).
 * `cities.json` is ~0.5 MB, so it is loaded on demand with `loadCities()`.
 */

export interface City {
  name: string;
  region: string;
  country: string;
  countryName: string;
  latitude: number;
  longitude: number;
  timezone: string;
  population: number;
}

interface CitiesFile {
  regions: string[];
  timezones: string[];
  countries: Record<string, string>;
  cities: [string, string, number, string, number, number, number, number][];
}

export interface CityIndex {
  cities: City[];
  search(query: string, limit?: number): City[];
  nearest(latitude: number, longitude: number): City | undefined;
}

/** Lower-case, strip accents and punctuation. */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim();
}

export function buildIndex(file: CitiesFile): CityIndex {
  const keys: string[] = [];
  const cities = file.cities.map(([name, ascii, region, cc, lat, lon, tz, pop]) => {
    keys.push(normalize(ascii || name));
    return {
      name,
      region: file.regions[region],
      country: cc,
      countryName: file.countries[cc] ?? cc,
      latitude: lat,
      longitude: lon,
      timezone: file.timezones[tz],
      population: pop * 1000,
    };
  });

  return {
    cities,
    search(query, limit = 10) {
      const q = normalize(query);
      if (!q) return [];
      // cities are sorted by population, so earlier matches are the better ones
      const prefix: City[] = [];
      const word: City[] = [];
      for (let i = 0; i < cities.length && prefix.length < limit; i++) {
        const k = keys[i];
        if (k.startsWith(q)) prefix.push(cities[i]);
        else if (word.length < limit && k.includes(' ' + q)) word.push(cities[i]);
      }
      return [...prefix, ...word].slice(0, limit);
    },
    nearest(latitude, longitude) {
      let best: City | undefined;
      let bestD = Infinity;
      const cosLat = Math.cos((latitude * Math.PI) / 180);
      for (const c of cities) {
        const dx = (c.longitude - longitude) * cosLat;
        const dy = c.latitude - latitude;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = c; }
      }
      return best;
    },
  };
}

let cached: Promise<CityIndex> | undefined;
export function loadCities(): Promise<CityIndex> {
  cached ??= import('../cities.json').then((m) => buildIndex((m.default ?? m) as unknown as CitiesFile));
  return cached;
}

export function cityLabel(c: City): string {
  return [c.name, c.region, c.countryName].filter(Boolean).join(', ');
}
