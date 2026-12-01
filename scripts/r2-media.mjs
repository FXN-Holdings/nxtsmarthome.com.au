#!/usr/bin/env node
//
// Images live in the Cloudflare R2 bucket `nxtsmarthome-com-au-media`, served from https://media.nxtsmarthome.com.au.
// Git keeps the articles; it does not keep the images. The bucket key is the site path without its leading slash:
//
//   /media/uploads/<file>  CMS uploads, article covers and galleries      (public/media/uploads/)
//   /covers/<file>         generated article covers                       (public/covers/)
//   /images/...            product, retailer, about and icon images       (public/images/)
//   /heroes/<file>         category heroes                                (public/heroes/)
//
// data/r2-media.json lists every key already in the bucket.
//
//   node scripts/r2-media.mjs upload    put new local files in R2 and add them to the manifest (local copies are kept)
//   node scripts/r2-media.mjs rewrite   after `next build`: point those paths in out/ at R2 and drop the copies from out/
//   node scripts/r2-media.mjs pull      download the bucket's images into public/ (git-ignored) for `npm run dev`
//
// The site's code and content keep using root-relative paths. Only the build output is rewritten. The React
// flight payload (.txt files, inline __next_f scripts) is left alone, because it stores byte lengths; paths that
// stay there are forwarded to R2 by the splat rules at the end of public/_redirects (scripts/gen-redirects.mjs).

import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = process.cwd();
const BUCKET = 'nxtsmarthome-com-au-media';
const MEDIA_URL = (process.env.MEDIA_URL || 'https://media.nxtsmarthome.com.au').replace(/\/$/, '');
const PREFIXES = ['media/uploads', 'covers', 'images', 'heroes'];
const publicDir = join(root, 'public');
const outDir = join(root, 'out');
const manifestPath = join(root, 'data', 'r2-media.json');
const CONCURRENCY = 12;

const CONTENT_TYPES = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml',
};
const TEXT_EXTENSIONS = new Set(['.html', '.xml', '.json', '.js', '.css', '.webmanifest']);

function readManifest() {
  if (!existsSync(manifestPath)) return new Set();
  return new Set(JSON.parse(readFileSync(manifestPath, 'utf8')).files);
}

function writeManifest(files) {
  writeFileSync(manifestPath, `${JSON.stringify({ bucket: BUCKET, baseUrl: MEDIA_URL, files: [...files].sort() }, null, 1)}\n`);
}

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Keys (e.g. covers/x.png) of every image under the media prefixes in public/. */
function localImages() {
  return PREFIXES.flatMap((prefix) => walk(join(publicDir, prefix)))
    .map((path) => relative(publicDir, path).split(sep).join('/'))
    .filter((key) => CONTENT_TYPES[extname(key).toLowerCase()] && !/\.bak\//.test(key));
}

async function pool(items, worker) {
  let next = 0;
  const failures = [];
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
    while (next < items.length) {
      const item = items[next++];
      try {
        await worker(item);
      } catch (error) {
        failures.push([item, error.stderr?.trim().split('\n').pop() || error.message]);
      }
    }
  }));
  return failures;
}

async function upload() {
  const manifest = readManifest();
  const pending = localImages().filter((key) => !manifest.has(key));
  console.log(`${pending.length} new image(s) to upload to r2://${BUCKET}/`);
  const done = [];
  const failures = await pool(pending, async (key) => {
    await run('npx', [
      'wrangler', 'r2', 'object', 'put', `${BUCKET}/${key}`,
      '--file', join(publicDir, key), '--remote',
      '--content-type', CONTENT_TYPES[extname(key).toLowerCase()],
      '--cache-control', 'public, max-age=2592000, stale-while-revalidate=86400',
    ]);
    done.push(key);
    if (done.length % 100 === 0) console.log(`  ${done.length}/${pending.length}`);
  });
  for (const key of done) manifest.add(key);
  writeManifest(manifest);
  console.log(`uploaded ${done.length}; manifest now lists ${manifest.size} file(s). Commit data/r2-media.json.`);
  for (const [key, message] of failures) console.error(`FAILED ${key}: ${message}`);
  if (failures.length) process.exit(1);
}

function rewrite() {
  if (!existsSync(outDir)) {
    console.error('Missing out/. Run next build first.');
    process.exit(1);
  }
  const manifest = readManifest();
  // Root-relative or absolute on our own host; the name stops at the first character that cannot be part of one.
  const pattern = new RegExp(`(?:https?://nxtsmarthome\\.com\\.au)?/((?:${PREFIXES.join('|')})/[A-Za-z0-9._~%/+-]+\\.(?:jpe?g|png|webp|avif|gif|svg))`, 'gi');
  const flight = /<script>self\.__next_f\.push[\s\S]*?<\/script>/g;
  let references = 0;
  let filesChanged = 0;
  for (const file of walk(outDir)) {
    if (!TEXT_EXTENSIONS.has(extname(file))) continue;
    const before = readFileSync(file, 'utf8');
    const parts = before.split(flight);
    const flights = before.match(flight) || [];
    const after = parts.map((part, i) => part.replace(pattern, (match, key) => {
      let decoded = key;
      try { decoded = decodeURIComponent(key); } catch { /* keep raw */ }
      if (!manifest.has(decoded)) return match;
      references++;
      return `${MEDIA_URL}/${key}`;
    }) + (flights[i] || '')).join('');
    if (after !== before) {
      writeFileSync(file, after);
      filesChanged++;
    }
  }
  let removed = 0;
  for (const path of walk(outDir)) {
    if (manifest.has(relative(outDir, path).split(sep).join('/'))) {
      unlinkSync(path);
      removed++;
    }
  }
  console.log(`R2 media: rewrote ${references} reference(s) in ${filesChanged} file(s) to ${MEDIA_URL}; removed ${removed} bundled copies`);
}

async function pull() {
  const missing = [...readManifest()].filter((key) => !existsSync(join(publicDir, key)));
  console.log(`downloading ${missing.length} image(s) from ${MEDIA_URL}`);
  const failures = await pool(missing, async (key) => {
    const response = await fetch(`${MEDIA_URL}/${key.split('/').map(encodeURIComponent).join('/')}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    mkdirSync(dirname(join(publicDir, key)), { recursive: true });
    writeFileSync(join(publicDir, key), Buffer.from(await response.arrayBuffer()));
  });
  for (const [key, message] of failures) console.error(`FAILED ${key}: ${message}`);
  if (failures.length) process.exit(1);
}

const command = process.argv[2];
if (command === 'upload') await upload();
else if (command === 'rewrite') rewrite();
else if (command === 'pull') await pull();
else {
  console.error('usage: node scripts/r2-media.mjs upload | rewrite | pull');
  process.exit(2);
}
