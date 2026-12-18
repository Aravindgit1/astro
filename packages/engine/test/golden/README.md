# Golden reference cases (§8)

One JSON file per city + date. Fill these **by hand** from a reference you view in a
browser (e.g. Drik Panchang). Do not scrape, call, or copy pages wholesale — only the
handful of times you compare against.

Target: 200+ cases. Cover 10+ cities (incl. one US and one UK city), every month,
leap years, 1950s dates, kshaya/vriddhi tithis, and DST change dates abroad.

All times are **local wall-clock** in the place's timezone, 24-hour. Keys are the
English keys from `packages/data/src/names.ts`. Every field under `expected` is optional;
fill in what you checked.

```json
{
  "id": "hyderabad-2026-12-02",
  "source": "Drik Panchang, checked by hand 2026-12-02",
  "place": { "name": "Hyderabad", "latitude": 17.385, "longitude": 78.4867, "timezone": "Asia/Kolkata" },
  "date": "2026-12-02",
  "expected": {
    "sunrise": "06:31",
    "sunset": "17:40",
    "moonrise": "19:02",
    "moonset": "08:15",
    "tithi":     [{ "key": "Trayodashi", "end": "2026-12-02T21:10" }],
    "nakshatra": [{ "key": "Rohini",     "end": "2026-12-03T01:05" }],
    "yoga":      [{ "key": "Shiva",      "end": "2026-12-02T15:20" }],
    "karana":    [{ "key": "Vanija",     "end": "2026-12-02T09:00" }],
    "rahuKaal": ["13:30", "14:54"],
    "abhijit":  ["11:43", "12:28"],
    "durmuhurtam": [["08:43", "09:28"]],
    "amritKaal":   [["2026-12-03T04:10", "2026-12-03T05:45"]],
    "varjyam":     [["18:20", "19:55"]]
  },
  "kundli": { "birthTime": "10:30", "lagnaSign": 10, "lagnaDegree": 12.4 }
}
```

(The values above only illustrate the format — they are not real reference data.)

Plain "HH:mm" means the case's date; write "YYYY-MM-DDTHH:mm" for a time on another day
(e.g. a moonset after midnight). Moonrise and moonset are those within the Vedic day
(sunrise to next sunrise), as Drik Panchang shows them. Optional windows: `rahuKaal`,
`yamaganda`, `gulika`, `abhijit`, `brahma` (one `[start, end]` each), and `durmuhurtam`,
`amritKaal`, `varjyam` (lists; each listed window must match one the engine gives).

Tolerances (enforced in `golden.test.ts`): rise/set ±1 min, element end times and timing windows ±2 min,
Lagna same sign and ±0.1°. The tests allow 30 extra seconds because references
round to the minute.
