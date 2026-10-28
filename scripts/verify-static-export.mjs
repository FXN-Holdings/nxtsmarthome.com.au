#!/usr/bin/env node
// Last step of `npm run build:cloudflare`. A failure fails the Pages build, so the previous deployment stays live.
//   - the export has its key pages and Pages' redirect/header files
//   - the redirect file is within Pages' limits
//   - every /media/uploads, /covers, /images and /heroes file the HTML refers to either sits in out/ or is
//     in R2 (data/r2-media.json). Images are git-ignored, so one that is in neither would 404 in production.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const out = join(process.cwd(), 'out');
const problems = [];
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

for (const f of ['index.html', '404.html', '_redirects', '_headers', 'sitemap.xml', 'feed.xml', 'robots.txt']) {
  if (!existsSync(join(out, f)) || statSync(join(out, f)).size === 0) problems.push(`missing or empty: out/${f}`);
}
if (existsSync(join(out, '_redirects'))) {
  const rules = readFileSync(join(out, '_redirects'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  const dynamic = rules.filter((l) => l.includes('*') || l.includes(':')).length;
  if (rules.length - dynamic > 2000) problems.push(`_redirects has ${rules.length - dynamic} static rules (Pages allows 2,000)`);
  if (dynamic > 100) problems.push(`_redirects has ${dynamic} dynamic rules (Pages allows 100)`);
}

const manifestFile = join(process.cwd(), 'data', 'r2-media.json');
const inR2 = new Set(existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')).files : []);
const pattern = /(?:^|["'(=\s,])\/((?:media\/uploads|covers|images|heroes)\/[A-Za-z0-9._~%/+-]+\.(?:jpe?g|png|webp|avif|gif|svg))/gi;
const missing = new Map();
let pages = 0;
for (const file of walk(out).filter((f) => f.endsWith('.html'))) {
  pages++;
  for (const m of readFileSync(file, 'utf8').matchAll(pattern)) {
    let key = m[1];
    try { key = decodeURIComponent(key); } catch { /* keep raw */ }
    if (!inR2.has(key) && !existsSync(join(out, key))) missing.set(key, relative(out, file).split(sep).join('/'));
  }
}
for (const [key, page] of [...missing].slice(0, 20)) problems.push(`image not in out/ or R2: /${key} (first seen in ${page})`);
if (missing.size > 20) problems.push(`... and ${missing.size - 20} more missing images`);

if (problems.length) {
  console.error(`verify-static-export: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`verify-static-export: ok - ${pages} HTML pages, ${inR2.size} images in R2 manifest`);
