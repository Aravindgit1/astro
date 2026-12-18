import { describe, expect, it } from 'vitest';
import { BABY_NAMES, NAME_SYLLABLES_DEVA, nameIdeas, suggestNames } from '../src';

const INDEPENDENT: Record<string, string> = { 'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'e', 'ओ': 'o', 'औ': 'o' };
const MATRA: Record<string, string> = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'e', 'ो': 'o', 'ौ': 'o' };
const VIRAMA = '्';

/** First sound as consonant + vowel class; short and long vowels count as the same. */
function firstSound(text: string): string {
  const c = [...text];
  if (INDEPENDENT[c[0]!]) return INDEPENDENT[c[0]!]!;
  let i = 1;
  while (c[i] === VIRAMA) i += 2; // a conjunct: the vowel comes after the last consonant
  return c[0] + (MATRA[c[i] ?? ''] ?? 'a');
}

describe('baby names', () => {
  const syllables = new Set(NAME_SYLLABLES_DEVA.flat());

  it('are keyed by syllables of the Namakshara table', () => {
    for (const key of Object.keys(BABY_NAMES)) expect(syllables, key).toContain(key);
  });

  it('start with the sound of their syllable', () => {
    for (const [key, { boy, girl }] of Object.entries(BABY_NAMES)) {
      for (const [deva, latin, meaning] of [...boy, ...girl]) {
        expect(firstSound(deva), `${latin} under ${key}`).toBe(firstSound(key));
        expect(latin.length && meaning.length).toBeGreaterThan(0);
      }
    }
  });

  it('use no nukta, so Telugu and Malayalam can be derived by offset', () => {
    for (const { boy, girl } of Object.values(BABY_NAMES)) for (const [deva] of [...boy, ...girl]) expect(deva).not.toMatch(/[़क़-य़]/);
  });

  it('returns empty lists for a syllable without names', () => {
    expect(nameIdeas('ङ')).toEqual({ boy: [], girl: [] });
  });

  it('suggests the names of the pada syllable, or of the other syllables when it has none', () => {
    const rohini2 = suggestNames(4, 2); // वा
    expect(rohini2.fromOtherSounds).toBe(false);
    expect(rohini2.boy.map((n) => n[1])).toContain('Vasudev');
    const ardra3 = suggestNames(6, 3); // ङ: no names, so कू, घ, छ
    expect(ardra3.fromOtherSounds).toBe(true);
    expect(ardra3.boy.map((n) => n[1])).toEqual(['Kunal', 'Kumar', 'Ghanshyam']);
    expect(ardra3.girl.map((n) => n[1])).toEqual(['Kusum', 'Kumud', 'Chhaya']);
  });

  it('has some name for every nakshatra except Shravana', () => {
    for (let n = 1; n <= 27; n++) {
      const s = suggestNames(n, 1);
      if (n === 22) expect(s.boy.length + s.girl.length).toBe(0);
      else expect(s.boy.length + s.girl.length, `nakshatra ${n}`).toBeGreaterThan(0);
    }
  });
});
