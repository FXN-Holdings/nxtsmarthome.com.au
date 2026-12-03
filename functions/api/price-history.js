/**
 * GET /api/price-history?slug=<product-slug>[&days=30]
 *
 * Returns the minimum daily price across all tracked AU retailers for a product
 * over the requested window (default 30, max 90 days), sourced from D1.
 *
 * Response: { series: [{ d: "YYYY-MM-DD", p: number }, ...] }
 * Empty series means no history yet; the caller renders a "recording" message.
 */
export async function onRequestGet(ctx) {
  const { searchParams } = new URL(ctx.request.url)
  const slug = searchParams.get('slug')?.trim()
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return new Response(JSON.stringify({ error: 'invalid slug' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const days = Math.min(Math.max(parseInt(searchParams.get('days') || '30', 10) || 30, 1), 90)
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)

  const db = ctx.env.PRICE_HISTORY_DB
  const { results } = await db
    .prepare(
      `SELECT date AS d, CAST(MIN(price_aud) AS REAL) AS p
       FROM price_history
       WHERE product_slug = ? AND date >= ?
       GROUP BY date
       ORDER BY date ASC`
    )
    .bind(slug, since)
    .all()

  return new Response(JSON.stringify({ series: results ?? [] }), {
    headers: {
      'Content-Type': 'application/json',
      // Cache at the edge for 10 min; rebuild daily so this won't be stale for more than a day.
      'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600',
    },
  })
}
