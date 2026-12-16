// Functions cannot stat files on the CDN. Record the cover and hero versions at build time.
import fs from 'node:fs';
import { createHash } from 'node:crypto';

const manifest = 'data/netlify-assets.json';
if (process.env.NETLIFY !== 'true') {
  if (fs.existsSync(manifest)) fs.unlinkSync(manifest);
} else {
  const versions = {};
  for (const dir of ['media', 'images', 'heroes', 'covers']) {
    const files = fs.readdirSync('public/' + dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile());
    if (!files.length) throw new Error('Empty media directory: public/' + dir);
    if (dir !== 'heroes' && dir !== 'covers') continue;
    for (const file of files) {
      const path = file.parentPath + '/' + file.name;
      versions[path.slice('public/'.length)] = createHash('sha256').update(fs.readFileSync(path)).digest('hex').slice(0, 12);
    }
  }
  fs.writeFileSync(manifest, JSON.stringify(versions));
}
