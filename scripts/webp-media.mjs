#!/usr/bin/env node
//
// Convert the JPEG/PNG images the site actually uses to WebP, and point the references at the WebP copy.
//
// The static export has no image optimiser (next.config.mjs), so every image is sent as stored. AI-generated article
// covers and galleries are 1024-1536px JPEGs of 100 KB to 1 MB; the same cover appears in sidebars on 100+ pages
// (SEO scan Oct 2026: "Images larger than 300 KB" on 111 pages, "JPEG/PNG over 100 KB" on 151).
//
//   node scripts/webp-media.mjs           dry run: list what would be converted
//   node scripts/webp-media.mjs --write   write <name>.webp beside each original and rewrite the references
//
// Only files over 100 KB that something references are converted (content/, data/snapshot/, app/, components/,
// lib/). Originals stay in place and in R2, so old URLs keep working. Front matter `filename`, `mimeType` and
// `filesize` are updated with the `url`. Afterwards run `npm run media:upload` and commit data/r2-media.json.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const write = process.argv.includes('--write');
const MIN_BYTES = 100 * 1024;
const MAX_WIDTH = 1600; // wider than any slot an image fills on the site
const SOURCE_DIRS = ['content', 'data/snapshot', 'app', 'components', 'lib'];
const REF = /\/(?:media\/uploads|covers|images|heroes)\/[\w./-]+?\.(?:jpe?g|png)\b/gi;

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const sources = SOURCE_DIRS.flatMap((dir) => walk(join(root, dir))).filter((path) => /\.(md|json|ts|tsx|mjs)$/.test(path));
const texts = new Map(sources.map((path) => [path, readFileSync(path, 'utf8')]));

const refs = new Set();
for (const text of texts.values()) for (const match of text.matchAll(REF)) refs.add(match[0]);

const conversions = [];
for (const ref of [...refs].sort()) {
  const file = join(root, 'public', ref);
  if (!existsSync(file) || statSync(file).size <= MIN_BYTES) continue;
  const target = ref.replace(/\.(jpe?g|png)$/i, '.webp');
  conversions.push({ ref, target, file, out: join(root, 'public', target), bytes: statSync(file).size });
}

let saved = 0;
for (const c of conversions) {
  if (write) {
    const isPng = /\.png$/i.test(c.ref);
    await sharp(c.file)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp(isPng ? { quality: 90, alphaQuality: 100 } : { quality: 80 })
      .toFile(c.out);
    c.newBytes = statSync(c.out).size;
    saved += c.bytes - c.newBytes;
  }
  console.log(`${(c.bytes / 1024).toFixed(0).padStart(5)} KB${c.newBytes ? ` -> ${(c.newBytes / 1024).toFixed(0).padStart(4)} KB` : ''}  ${c.ref}`);
}

if (!write) {
  console.log(`\n${conversions.length} image(s) to convert. Run with --write to convert and rewrite references.`);
  process.exit(0);
}

const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const changed = [];
for (const [path, original] of texts) {
  let text = original;
  for (const c of conversions) {
    if (!text.includes(c.ref)) continue;
    text = text.split(c.ref).join(c.target);
    // Front matter media block: filename / mimeType / filesize follow the url.
    text = text.replace(
      new RegExp(`(filename: )${escapeRe(basename(c.ref))}(\\n\\s*mimeType: )image/(?:jpeg|png)(\\n\\s*filesize: )\\d+`, 'g'),
      `$1${basename(c.target)}$2image/webp$3${c.newBytes}`,
    );
  }
  if (text !== original) {
    writeFileSync(path, text);
    changed.push(relative(root, path));
  }
}

console.log(`\nconverted ${conversions.length}, ${(saved / 1024 / 1024).toFixed(1)} MB smaller; rewrote ${changed.length} file(s).`);
console.log('Next: npm run media:upload, then commit data/r2-media.json with the changed files.');
