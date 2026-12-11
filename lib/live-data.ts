import fs from 'node:fs';
import path from 'node:path';

/*
 * The published data files (11 Dec 2026): prices, offers, products, price history and coupons go live without a deploy.
 *
 * data/snapshot/ is what the daily export writes (from Directus) and git tracks; data/live/ is the copy the running site reads,
 * written by scripts/publish-live-data.sh only after the price guard passed and the snapshot is committed (and by deploy.sh before
 * each build). So a snapshot the guard is holding for review never reaches a page. After publishing, the job calls
 * /api/revalidate/, which empties the in-process caches and re-renders the pages on their next visit.
 *
 * Files without a data/live copy (navigation, pages, site settings, ...) are read from data/snapshot as before.
 * A published file that does not parse is ignored: the last good copy stays in use.
 */
const ROOT = process.cwd();
const LIVE = path.join(ROOT, 'data', 'live');
const SNAPSHOT = path.join(ROOT, 'data', 'snapshot');
export const LIVE_FILES = ['products.json', 'offers.json', 'merchants.json', 'price-history.json', 'coupons.json'];

/** The file to read: the published copy in data/live when it exists, else data/snapshot. */
export function dataFile(name: string): string {
  const live = path.join(LIVE, name);
  return LIVE_FILES.includes(name) && fs.existsSync(live) ? live : path.join(SNAPSHOT, name);
}

type Entry = { mtime: number; size: number; value: unknown };
const parsed: Map<string, Entry> = ((globalThis as any).__nxtLiveData ??= new Map());

/**
 * A data file's JSON, parsed once per version of the file (its mtime and size). On a missing or broken file: the last good
 * value read from it, else `fallback`, else the error is thrown.
 */
export function readDataJson<T>(name: string, fallback?: T): T {
  const file = dataFile(name);
  const hit = parsed.get(file);
  try {
    const st = fs.statSync(file);
    if (hit && hit.mtime === st.mtimeMs && hit.size === st.size) return hit.value as T;
    const value = JSON.parse(fs.readFileSync(file, 'utf8'));
    parsed.set(file, { mtime: st.mtimeMs, size: st.size, value });
    return value as T;
  } catch (err) {
    if (hit) {
      console.error(`[live-data] ${file}: ${(err as Error).message}; keeping the last good copy`);
      return hit.value as T;
    }
    if (fallback !== undefined) return fallback;
    throw err;
  }
}
