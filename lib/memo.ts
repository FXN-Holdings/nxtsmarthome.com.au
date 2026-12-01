// Process-wide TTL cache with stale-while-revalidate and single-flight loading.
// Next renders each route in its own request, so React's cache() cannot share the
// catalogue or the post list between pages. Without this, every uncached render
// re-read and re-mapped all posts/products, and crawler bursts exhausted the heap.
// Stored on globalThis so the admin and frontend bundles share one cache.
type Entry = { at: number; value?: unknown; loading?: Promise<unknown> }
const store: Map<string, Entry> = ((globalThis as any).__nxtMemo ??= new Map())

export const MEMO_TTL_MS = 60_000

export async function memo<T>(key: string, load: () => Promise<T>, ttl = MEMO_TTL_MS): Promise<T> {
 const hit = store.get(key)
 const fresh = hit && 'value' in hit && Date.now() - hit.at < ttl
 if (fresh) return hit.value as T
 if (hit?.loading) return (('value' in hit ? hit.value : await hit.loading) as T)
 const entry: Entry = hit ?? { at: 0 }
 entry.loading = load().then((value) => {
  entry.value = value; entry.at = Date.now(); entry.loading = undefined
  return value
 }, (err) => {
  entry.loading = undefined
  if (!('value' in entry)) store.delete(key)
  throw err
 })
 store.set(key, entry)
 // Stale value available: serve it now, refresh in the background.
 if ('value' in entry) { entry.loading.catch(() => {}); return entry.value as T }
 return (await entry.loading) as T
}

export function clearMemo(): void { store.clear() }
