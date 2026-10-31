// Writes data/image-sizes.json: width and height of every local image used in an article body
// (Markdown ![alt](/path) or <img src="/path">). lib/content.ts adds them to the rendered <img> so the
// page does not jump while images load (layout shift). public/media/ is not in Git (the images live in R2),
// so the sizes are measured here, where the files exist, and the Cloudflare build reads the JSON.
// Run after adding an image to an article: node scripts/image-sizes.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const articles = path.join(root, 'content/articles');
const out = path.join(root, 'data/image-sizes.json');

const paths = new Set();
for (const file of fs.readdirSync(articles).filter((f) => f.endsWith('.md'))) {
  const text = fs.readFileSync(path.join(articles, file), 'utf8');
  for (const m of text.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)\)/g)) paths.add(m[1]);
  for (const m of text.matchAll(/<img [^>]*src="(\/[^"]+)"/g)) paths.add(m[1]);
}

const sizes = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
for (const p of [...paths].sort()) {
  const file = path.join(root, 'public', p);
  if (!fs.existsSync(file)) {
    if (!sizes[p]) console.warn(`missing locally, size unknown: ${p}`);
    continue;
  }
  const { width, height } = await sharp(file).metadata();
  sizes[p] = [width, height];
}
fs.writeFileSync(out, JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, 1) + '\n');
console.log(`${Object.keys(sizes).length} image sizes in data/image-sizes.json`);
