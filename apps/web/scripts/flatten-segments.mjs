/**
 * Next 16 static export writes segment prefetch payloads as `__next.<seg>/__PAGE__.txt`,
 * but the client router requests `__next.<seg>.__PAGE__.txt`. Copy each to the requested
 * name so prefetching works on any static host.
 */
import { copyFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../out/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
let n = 0;
function walk(dir, prefix) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith('__next.')) {
      const seg = prefix ? `${prefix}.${name.slice(7)}` : name.slice(7);
      flatten(p, `__next.${seg}`, dir);
    } else if (name !== '_next') walk(p, '');
  }
}
function flatten(dir, base, target) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) flatten(p, `${base}.${name}`, target);
    else {
      copyFileSync(p, join(target, `${base}.${name}`));
      n++;
    }
  }
}
walk(root, '');
console.log(`flatten-segments: ${n} files`);
