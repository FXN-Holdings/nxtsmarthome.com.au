// Historical prices stay in the private source data. Retire the public endpoint
// explicitly, including requests from older versions of the product page.
export function GET() {
  return new Response(null, { status: 410, headers: { 'Cache-Control': 'no-store' } })
}
