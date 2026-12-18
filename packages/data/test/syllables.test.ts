import { describe, expect, it } from 'vitest';
import { NAME_SYLLABLES_DEVA, NAME_SYLLABLES_LATIN } from '../src';
describe('name syllables', () => {
  it('has 4 syllables for each of the 27 nakshatras, in both scripts', () => {
    expect(NAME_SYLLABLES_DEVA).toHaveLength(27);
    expect(NAME_SYLLABLES_LATIN).toHaveLength(27);
    for (const row of [...NAME_SYLLABLES_DEVA, ...NAME_SYLLABLES_LATIN]) expect(row).toHaveLength(4);
  });
});
