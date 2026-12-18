import { describe, expect, it } from 'vitest';
import {
  CHOGHADIYAS, FIXED_KARANAS, GANAS, GRAHAS, KOOTAS, LUNAR_MONTHS, MOVABLE_KARANAS, NADIS, NAKSHATRAS,
  PAKSHAS, RASHIS, TITHIS, VARAS, VARNAS, VASHYAS, YOGAS, YONIS, COLOURS, DIRECTIONS, TARAS, RITUS, AYANAS,
} from '@astro/data';
import { en, hi, inScript, ml, nameSyllable, ta, te, translator, type Table } from '../src';

const sources: [Table, readonly string[]][] = [
  ['tithi', TITHIS], ['paksha', PAKSHAS], ['nakshatra', NAKSHATRAS], ['yoga', YOGAS],
  ['karana', [...MOVABLE_KARANAS, ...FIXED_KARANAS]], ['vara', VARAS], ['rashi', RASHIS], ['graha', GRAHAS],
  ['month', LUNAR_MONTHS], ['choghadiya', CHOGHADIYAS], ['koota', KOOTAS], ['varna', VARNAS],
  ['vashya', VASHYAS], ['yoni', YONIS], ['gana', GANAS], ['nadi', NADIS],
  ['colour', COLOURS], ['direction', DIRECTIONS], ['tara', TARAS], ['ritu', RITUS], ['ayana', AYANAS],
  ['tamilMonth', RASHIS], ['malayalamMonth', RASHIS], ['grahaShort', [...GRAHAS, 'Lagna']],
];

describe('i18n', () => {
  for (const [name, lang] of Object.entries({ en, hi, te, ta, ml })) {
    it(`${name} translates every engine key`, () => {
      for (const [table, keys] of sources)
        for (const k of keys) expect((lang[table] as Record<string, string>)[k], `${name}.${table}.${k}`).toBeTruthy();
    });
    it(`${name} has no extra or empty UI strings`, () => {
      expect(Object.keys(lang.ui).sort()).toEqual(Object.keys(en.ui).sort());
      for (const v of Object.values(lang.ui)) expect(v.trim()).not.toBe('');
    });
  }
  it('fills placeholders', () => {
    expect(translator('en').t('marsInHouse', { house: 7, ref: 'Lagna' })).toBe('Mars in house 7 from Lagna');
  });
  it('formats times in the place timezone, with date when on another day', () => {
    const tr = translator('en');
    const ref = new Date('2026-12-02T01:00:00Z'); // 06:30 IST
    expect(tr.time(new Date('2026-12-02T01:01:00Z'), 'Asia/Kolkata', ref)).toBe('06:31');
    expect(tr.time(new Date('2026-12-02T20:00:00Z'), 'Asia/Kolkata', ref)).toMatch(/3 Dec.*01:30/);
    expect(tr.time(null, 'Asia/Kolkata')).toBe('—');
  });
});

describe('name syllables', () => {
  it('gives the syllable in the reader script', () => {
    expect(nameSyllable('hi', 4, 2)).toBe('वा'); // Rohini pada 2
    expect(nameSyllable('en', 4, 2)).toBe('Va (वा)');
    expect(nameSyllable('te', 4, 2)).toBe('వా');
    expect(nameSyllable('ml', 4, 2)).toBe('വാ');
    expect(nameSyllable('ta', 4, 2)).toBe('Va');
    expect(nameSyllable('te', 1, 1)).toBe('చు'); // Ashwini pada 1
    expect(nameSyllable('ml', 27, 4)).toBe('ചീ'); // Revati pada 4
    expect(inScript('te', 'गोपाल', 'Gopal')).toBe('గోపాల');
    expect(inScript('ml', 'देवकी', 'Devaki')).toBe('ദേവകീ');
    expect(inScript('ta', 'देवकी', 'Devaki')).toBe('Devaki');
  });
});
