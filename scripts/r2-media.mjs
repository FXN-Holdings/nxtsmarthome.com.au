#!/usr/bin/env node
// Restore missing local originals from the verified R2 manifest.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

const publicDir = resolve('public');
const { files, baseUrl: MEDIA_URL } = JSON.parse(readFileSync('data/r2-media.json', 'utf8'));
const CONCURRENCY = 10;

async function pool(items, worker) {
  let next = 0;
  const failures = [];
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const item = items[next++];
        try {
          await worker(item);
        } catch (error) {
          failures.push([item, error.stderr?.trim().split('\n').pop() || error.message]);
        }
      }
    }),
  );
  return failures;
}

async function pull() {
  const missing = files.filter((key) => !existsSync(join(publicDir, key)));
  console.log(`downloading ${missing.length} image(s) from ${MEDIA_URL}`);
  const failures = await pool(missing, async (key) => {
    if (!resolve(publicDir, key).startsWith(publicDir + sep)) throw new Error('Invalid media path');
    const response = await fetch(`${MEDIA_URL}/${key.split('/').map(encodeURIComponent).join('/')}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    mkdirSync(dirname(join(publicDir, key)), { recursive: true });
    writeFileSync(join(publicDir, key), Buffer.from(await response.arrayBuffer()), { flag: 'wx' });
  });
  for (const [key, message] of failures) console.error(`FAILED ${key}: ${message}`);
  if (failures.length) process.exit(1);
}

await pull();
