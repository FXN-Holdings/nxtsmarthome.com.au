import { readDataJson } from '@/lib/live-data'

// GET /api/price-history/?slug=<product-slug>[&days=30]: the lowest price per day across the product's active retailers.
// The data is exported from Directus (pim sync/bin/export-nxtsmarthome.mjs, up to 365 days) and read at runtime from the published
// copy (data/live/price-history.json, lib/live-data.ts), so a daily price run shows here without a deploy.
type History = Record<string, { d: string; p: number }[]>

export function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get('slug')?.trim()
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) return Response.json({ error: 'invalid slug' }, { status: 400 })

  const days = Math.min(Math.max(parseInt(searchParams.get('days') || '30', 10) || 30, 1), 365)
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
  return Response.json(
    { series: (readDataJson<History>('price-history.json', {})[slug] ?? []).filter((point) => point.d >= since) },
    { headers: { 'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600' } },
  )
}
