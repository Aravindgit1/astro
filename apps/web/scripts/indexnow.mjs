/**
 * Tell IndexNow search engines (Bing, Yandex, Seznam, Naver; Bing feeds DuckDuckGo,
 * Yahoo and Ecosia) that the site's pages changed. Run after deploying:
 *   node apps/web/scripts/indexnow.mjs
 * Reads the URLs from the built out/sitemap.xml; the key file lives in public/.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const keyFile = readdirSync(join(web, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key file in apps/web/public');
const key = keyFile.slice(0, -4);

const sitemap = readFileSync(join(web, 'out', 'sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const host = new URL(urlList[0]).host;

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs on ${host}`);
if (res.status >= 400) process.exit(1);
