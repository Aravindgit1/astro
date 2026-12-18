import { describe, expect, it } from 'vitest';
import { loadCities, normalize } from '../src';

describe('cities', () => {
  it('normalizes accents', () => expect(normalize('São Paulo')).toBe('sao paulo'));
  it('finds Hyderabad, India first', async () => {
    const idx = await loadCities();
    const [first] = idx.search('hyderab');
    expect(first.country).toBe('IN');
    expect(first.timezone).toBe('Asia/Kolkata');
  });
  it('covers US and UK', async () => {
    const idx = await loadCities();
    expect(idx.search('london')[0].timezone).toBe('Europe/London');
    expect(idx.search('new york')[0].timezone).toBe('America/New_York');
  });
  it('nearest city to Charminar is Hyderabad', async () => {
    const idx = await loadCities();
    expect(idx.nearest(17.3616, 78.4747)?.name).toBe('Hyderabad');
  });
});
