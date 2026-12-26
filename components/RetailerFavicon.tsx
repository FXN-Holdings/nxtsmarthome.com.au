import { retailerFaviconSrc } from '@/lib/retailer-logos'

/**
 * A retailer's favicon on a white tile (the icons are drawn for light backgrounds), or its initial on a neutral
 * tile when there is no icon to show. Decorative: always set the retailer's name in text beside it.
 */
export default function RetailerFavicon({ name, size = 24, className = '' }: { name: string; size?: number; className?: string }) {
  const src = retailerFaviconSrc(name)
  const box = { width: size, height: size }

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      style={box}
      className={`shrink-0 rounded-md bg-white object-contain p-px ring-1 ring-black/10 ${className}`}
    />
  ) : (
    <span
      aria-hidden="true"
      style={{ ...box, fontSize: Math.round(size * 0.5) }}
      className={`inline-flex shrink-0 items-center justify-center rounded-md bg-neutral-200 leading-none font-bold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200 ${className}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
