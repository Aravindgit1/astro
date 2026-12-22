# Astro — Panchang, Choghadiya & Kundli

Offline Vedic astrology engine, website (Next.js static export) and Android app (Expo).
All calculations run on the user's device; nothing is uploaded.

## Layout
| Path | What |
|---|---|
| `packages/engine` | Calculations: time zones, Lahiri ayanamsa, planet positions, rise/set, Panchang with end times, Choghadiya, Kaal, Muhurta, Hora, Kundli (D1/D9), Vimshottari, Manglik, Ashtakoot matching |
| `packages/data` | Name keys for every table, and the offline city list (GeoNames) with search / nearest-city |
| `packages/i18n` | English, Hindi, Telugu, Tamil and Malayalam strings + time/date formatting in the place's zone |
| `apps/web` | Website — Next.js 16 static export (`apps/web/out`), pages: Panchang, Choghadiya + Hora, Kundli, Matching, About |
| `apps/mobile` | Android app — Expo SDK 58 / expo-router, same five screens |

## Status
- [x] Monorepo (pnpm workspaces), CI workflow (typecheck, tests, web build, Android JS bundle)
- [x] `packages/engine`: Panchang, Choghadiya, Kaal, Muhurta, Hora, Kundli, Vimshottari, Manglik
- [x] Kundli matching (Ashtakoot, 36 gunas, Nadi/Bhakoot dosha)
- [x] Birth-time sensitivity: for Lagna, Navamsa Lagna, Moon sign, nakshatra and pada, the range of
      birth times that gives the same result (`packages/engine/src/sensitivity.ts`)
- [x] Favourable day / colour / number / direction (day lord and Moon-sign lord; traditional
      associations) and personal Tarabala + Chandrabala from a chart saved on the device
      (`packages/engine/src/favourable.ts`)
- [ ] **Cross-check matching tables against 2 independent sources** — Vashya, Yoni and Gana
      tables vary between traditions (`packages/engine/src/matching.ts`)
- [x] Calendar: lunar month (Amanta / Purnimanta, Adhika detection), Vikram & Shaka Samvat, Ritu,
      Ayana; Tamil and Malayalam solar months with Kollam era (`packages/engine/src/calendar.ts`)
- [x] Durmuhurtam, Varjyam, Amrit Kaal (`packages/engine/src/timings.ts`)
- [ ] **Cross-check Varjyam / Amrit Kaal start-ghati tables** and the Malayalam month-start rule
      (Sankranti before 3/5 of daytime) against two sources
- [x] Plain-language help for newcomers: "Right now" summary (`packages/engine/src/now.ts`), a one-line
      meaning under every term, page intros and nav subtitles (web and Android)
- [x] Baby-name starting sound (Namakshara) from the Moon's nakshatra and pada (`packages/data/src/syllables.ts`),
      shown in Devanagari, Telugu, Malayalam or Latin script
- [x] Baby-name ideas for each sound, boys and girls (`packages/data/src/babyNames.ts`), falling back to the
      nakshatra's other sounds when a sound has no common names; meanings in English only
- [ ] **Review the baby-name list and meanings**; translate meanings; Shravana (Khi/Khu/Khe/Kho) has no names yet
- [ ] **Cross-check the Namakshara table against 2 sources** — regional lists differ (e.g. Shravana);
      Tamil currently shows the Latin form because Tamil script lacks many of the sounds
- [x] Cities: 9 539 places (all of India in GeoNames `cities15000` + population ≥ 100 000 worldwide)
- [x] i18n: English, Hindi, Telugu, Tamil, Malayalam (all type-checked against en, so a missing string fails `tsc`)
- [x] Website (static, self-hosted fonts, light/dark, mobile layout)
- [x] Android app (JS bundle verified with `expo export`; not yet run on a device)
- [ ] Golden reference cases (`packages/engine/test/golden/`, target 200+) — must be filled by hand
- [ ] Translations reviewed by fluent Hindi, Telugu, Tamil and Malayalam speakers

## Commands
```
pnpm install
pnpm test                 # all tests
pnpm typecheck
pnpm --filter @astro/engine day 2026-12-02 17.385 78.4867 Asia/Kolkata   # print a day's Panchang

pnpm dev:web              # http://localhost:3000
pnpm build:web            # static site in apps/web/out — upload anywhere

pnpm --filter @astro/mobile start     # Expo dev server (needs a dev build or emulator)
pnpm --filter @astro/mobile android   # native build + run; needs Android SDK (ANDROID_HOME) + platform-tools
pnpm bundle:android                   # JS bundle only (what CI checks)
# Release builds: cd apps/mobile && npx eas build -p android --profile preview   (APK)
```

### Rebuilding the city list
Download into a folder **outside** the repo: `cities15000.zip` (unzip it), `admin1CodesASCII.txt`
and `countryInfo.txt` from https://download.geonames.org/export/dump/, then
`pnpm cities <folder>`.

## Notes
- The website's Next 16 export writes segment-prefetch files as `__next.<seg>/__PAGE__.txt` while
  the router requests `__next.<seg>.__PAGE__.txt`; `apps/web/scripts/flatten-segments.mjs` runs after
  `next build` and copies them so prefetching works on plain static hosts.
- **Building the Android APK on Windows** (no cloud account needed):
  1. Android SDK with `ndk;27.1.12297006` and `cmake;3.31.6` (install with `sdkmanager`; Gradle's
     own NDK download is unreliable).
  2. `cd apps/mobile && npx expo prebuild --platform android --clean --no-install`
  3. Create `apps/mobile/android/local.properties` (prebuild deletes it) with `sdk.dir=…` and
     `cmake.dir=…\\cmake\\3.31.6`. CMake 3.22's bundled ninja 1.10 cannot open paths over 260
     characters and fails with "build.ninja still dirty after 100 tries"; ninja 1.12 can.
  4. `cd android && gradlew assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a`
     → `app/build/outputs/apk/release/app-release.apk`.

  `.npmrc` sets `virtual-store-dir-max-length=40` so pnpm's package folders stay short enough for
  the native build. Release builds are signed with the upload key named by the `ASTRO_UPLOAD_*`
  values in the user-level `~/.gradle/gradle.properties` (see `apps/mobile/plugins/withReleaseSigning.js`);
  keep a backup of that key file and its password, or future updates cannot install over the app.
- The Android app requests only coarse location (to pick the nearest city) and keeps settings in
  AsyncStorage on the device.
