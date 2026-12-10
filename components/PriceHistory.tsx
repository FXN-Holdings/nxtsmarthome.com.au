'use client'

import { useEffect, useState } from 'react'

interface Props {
  productName: string
  productSlug: string
}

type Point = { d: string; p: number }

// Up to 12 months; the chart shows whatever has been recorded (from 19 Jul 2026).
const DAYS = 365
const aud = (n: number) => `$${n.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export default function PriceHistory({ productName, productSlug }: Props) {
  const [series, setSeries] = useState<Point[] | null>(null)

  useEffect(() => {
    fetch(`/api/price-history/?slug=${encodeURIComponent(productSlug)}&days=${DAYS}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => setSeries(Array.isArray(data.series) ? data.series : []))
      .catch(() => setSeries([]))
  }, [productSlug])

  // Not yet loaded — show nothing (avoids layout shift; chart section is below the fold)
  if (series === null) return null

  const hasChart = series.length >= 2
  const first = series[0]
  const last = series[series.length - 1]

  const W = 640, H = 200, PX = 12, PT = 16, PB = 22
  const prices = series.map((s) => s.p)
  const lo = hasChart ? Math.min(...prices) : 0
  const hi = hasChart ? Math.max(...prices) : 0
  const pad = hi === lo ? Math.max(hi * 0.05, 1) : (hi - lo) * 0.15
  const yMin = lo - pad, yMax = hi + pad
  const x = (i: number) => PX + (i * (W - PX * 2)) / (series.length - 1)
  const y = (p: number) => PT + ((yMax - p) * (H - PT - PB)) / (yMax - yMin)
  const line = hasChart
    ? series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.p).toFixed(1)}`).join(' ')
    : ''
  const area = hasChart
    ? `${line} L${x(series.length - 1).toFixed(1)} ${H - PB} L${x(0).toFixed(1)} ${H - PB} Z`
    : ''
  const change = hasChart ? last.p - first.p : 0

  return (
    <section
      aria-labelledby="price-history-heading"
      className="not-prose my-6 overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="border-b border-slate-100 bg-slate-50 px-5 py-4 dark:border-slate-700 dark:bg-slate-800/80">
        <h3 id="price-history-heading" className="text-base font-bold text-slate-900 dark:text-white">
          Price history: {productName}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Lowest price we recorded across Australian retailers, up to the last 12 months.
        </p>
      </div>

      {hasChart ? (
        <div className="px-5 py-4">
          <dl className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Now', aud(last.p)],
              ['Low', aud(lo)],
              ['High', aud(hi)],
              ['Change', change === 0 ? 'No change' : `${change < 0 ? '−' : '+'}${aud(Math.abs(change))}`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Lowest price of ${productName} from ${dayLabel(first.d)} to ${dayLabel(last.d)}: ${aud(first.p)} to ${aud(last.p)}, low ${aud(lo)}, high ${aud(hi)}.`}
            className="h-auto w-full text-brand-600 dark:text-brand-400"
          >
            <path d={area} fill="currentColor" opacity="0.1" />
            <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={x(series.length - 1)} cy={y(last.p)} r="4" fill="currentColor" />
            <text x={PX} y={H - 6} fontSize="11" className="fill-slate-500 dark:fill-slate-400">{dayLabel(first.d)}</text>
            <text x={W - PX} y={H - 6} fontSize="11" textAnchor="end" className="fill-slate-500 dark:fill-slate-400">{dayLabel(last.d)}</text>
          </svg>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {series.length < DAYS
              ? `We began recording on ${dayLabel(first.d)}, so this shows ${series.length} days so far. `
              : ''}
            Prices are checked on retailer pages and can change at any time; confirm on the retailer&apos;s site.
          </p>
        </div>
      ) : (
        <p className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
          We record Australian retailer prices daily. A chart appears here once we have two days of prices for this product.
        </p>
      )}
    </section>
  )
}
