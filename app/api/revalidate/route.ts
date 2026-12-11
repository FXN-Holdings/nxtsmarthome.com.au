import { timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { clearMemo } from '@/lib/memo';

// POST /api/revalidate/ with header x-revalidate-secret: REVALIDATE_SECRET (.env.local): called by scripts/publish-live-data.sh
// after the daily job published new data to data/live (lib/live-data.ts). Empties the in-process caches (lib/memo.ts) and marks
// every page stale, so each re-renders with the new prices on its next visit. Nothing else; GET is not allowed.
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? '';
  const given = request.headers.get('x-revalidate-secret') ?? '';
  const ok = secret.length >= 32 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ error: 'forbidden' }, { status: 403 });
  clearMemo();
  revalidatePath('/', 'layout');
  // 'publish-live-data' also marks a build with this support (cronmanager prices-nxtsmarthome.sh looks for it in .next/server).
  return Response.json({ revalidated: true, via: 'publish-live-data', at: new Date().toISOString() });
}
