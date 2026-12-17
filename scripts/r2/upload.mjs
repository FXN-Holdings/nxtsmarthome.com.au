import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync, renameSync } from 'node:fs';
import { extname } from 'node:path';
import { getPlatformProxy } from 'wrangler';

const bucket = 'nxtsmarthome-com-au-media';
const baseUrl = 'https://media.nxtsmarthome.com.au';
const types = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
};
const local = ['media/uploads', 'images', 'covers', 'heroes']
  .flatMap((dir) =>
    !existsSync('public/' + dir)
      ? []
      : readdirSync('public/' + dir, { recursive: true, withFileTypes: true })
          .filter(
            (f) => f.isFile() && types[extname(f.name).toLowerCase()] && !f.parentPath.split('/').some((part) => part.endsWith('.bak')),
          )
          .map((f) => f.parentPath.slice(7) + '/' + f.name),
  )
  .sort();
const hash = (data) => createHash('md5').update(data).digest('hex');
const proxy = await getPlatformProxy({
  remoteBindings: true,
  persist: false,
  configPath: 'scripts/r2/wrangler.json',
});
const r2 = proxy.env.MEDIA;
async function inventory() {
  const objects = new Map();
  let cursor;
  do {
    const page = await r2.list({ cursor });
    for (const obj of page.objects) objects.set(obj.key, obj.etag);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return objects;
}
try {
  const before = await inventory();
  const prior = JSON.parse(readFileSync('data/r2-media.json', 'utf8'));
  const localSet = new Set(local);
  for (const key of prior.files) {
    if (!before.has(key) && !localSet.has(key)) throw new Error('Missing both locally and remotely: ' + key);
  }
  let next = 0,
    uploaded = 0;
  const sums = new Map();
  async function worker() {
    while (next < local.length) {
      const key = local[next++],
        data = readFileSync('public/' + key),
        md5 = hash(data);
      sums.set(key, md5);
      if (before.get(key) === md5) continue;
      for (let retry = 0; ; retry++) {
        try {
          const obj = await r2.put(key, data, {
            md5,
            httpMetadata: {
              contentType: types[extname(key).toLowerCase()],
              cacheControl: 'public, max-age=86400, stale-while-revalidate=3600',
            },
          });
          if (obj.etag !== md5) throw new Error('Checksum mismatch ' + key);
          break;
        } catch (e) {
          if (retry >= 3) throw e;
          await new Promise((r) => setTimeout(r, 1000 * 2 ** retry));
        }
      }
      uploaded++;
      if (uploaded % 200 === 0) console.log('Uploaded', uploaded);
    }
  }
  await Promise.all(Array.from({ length: 10 }, worker));
  const after = await inventory();
  for (const [key, md5] of sums) if (after.get(key) !== md5) throw new Error('Missing or changed ' + key);
  const files = [...after.keys()].filter((k) => types[extname(k).toLowerCase()]).sort();
  const versions = Object.fromEntries(
    files.filter((k) => /^(covers|heroes)\//.test(k)).map((k) => [k, after.get(k).slice(0, 12)]),
  );
  const file = process.argv.includes('--deploy') ? 'data/r2-media.live.json' : 'data/r2-media.json';
  writeFileSync(file + '.tmp', JSON.stringify({ bucket, baseUrl, files, versions }, null, 1) + '\n');
  renameSync(file + '.tmp', file);
  console.log('Uploaded', uploaded, 'verified', sums.size, 'total', files.length);
} finally {
  await proxy.dispose();
}
