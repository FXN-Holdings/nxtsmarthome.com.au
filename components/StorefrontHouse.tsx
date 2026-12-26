import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'
import AffiliateLink from '@/components/AffiliateLink'
import { AMAZON_STOREFRONT_URL } from '@/components/StorefrontBanner'
import StorefrontHousePanel from '@/components/StorefrontHousePanel'
import styles from './StorefrontHouse.module.css'

/**
 * Amazon AU storefront banner for single posts: a house in cutaway at night. A robot vacuum crosses the floor and each
 * room's light comes on as it passes, showing a device from the catalogue that has an Amazon AU offer.
 *
 * Plays once each time the banner scrolls into view (about 4 seconds, no loop). Server-rendered with every light on;
 * that is also the reduced-motion and no-JavaScript version. The drawing is decorative, so it is hidden from
 * assistive technology.
 */

const FURNITURE = 'var(--color-primary-700)'
const FURNITURE_DARK = 'var(--color-primary-900)'

type RoomProps = {
  /** When the light comes on, as a fraction of the vacuum's trip: with five rooms, and with three on phones. */
  atWide: number
  at?: number
  children: ReactNode
}

function Room({ atWide, at, children }: RoomProps) {
  return (
    <div
      className={`${styles.room} ${at === undefined ? styles.wide : ''}`}
      style={{ '--at-wide': atWide, ...(at === undefined ? {} : { '--at-narrow': at }) } as CSSProperties}
    >
      <div className={styles.stage}>{children}</div>
      <div className={styles.shade} />
    </div>
  )
}

function Device({ file, x, y, width, height, flip, filter }: {
  file: string
  x: number
  y: number
  width: number
  height: number
  flip?: boolean
  filter?: string
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/home-devices/${file}.webp`}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      style={{ left: x, top: y, width, height, transform: flip ? 'rotate(180deg)' : undefined, filter }}
    />
  )
}

function Drawing({ children }: { children: ReactNode }) {
  return (
    <svg width="240" height="150" viewBox="0 0 240 150" fill="none">
      {children}
    </svg>
  )
}

export default function StorefrontHouse() {
  return (
    <StorefrontHousePanel labelledBy="storefront-house-heading" className={styles.panel}>
      <div data-house className={styles.house} aria-hidden="true">
        <svg className={styles.roof} viewBox="0 0 600 56" preserveAspectRatio="none">
          <path d="M96 34V8h26v18z" fill="var(--color-primary-800)" />
          <path d="M0 56V46L206 8 600 46v10z" fill="var(--color-primary-900)" />
          <path d="M0 46 206 8 600 46" fill="none" stroke="var(--color-primary-500)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          {/* Rooftop solar on the long slope */}
          <path d="m262 7 92 9v5l-92-9zM364 17l92 9v5l-92-9z" fill="var(--color-primary-300)" />
        </svg>

        <div className={styles.rooms}>
          <Room atWide={0.02}>
            <Drawing>
              <path d="M0 30h240M0 54h240M0 78h240M0 102h240M0 126h240" stroke="var(--color-primary-300)" strokeOpacity=".5" />
              <rect x="78" y="34" width="56" height="116" rx="3" fill={FURNITURE_DARK} />
              <rect x="83" y="39" width="46" height="111" rx="2" fill={FURNITURE} />
              <rect x="93" y="50" width="26" height="42" rx="2" fill="var(--color-primary-200)" />
              <circle cx="122" cy="103" r="3" fill="var(--color-primary-100)" />
            </Drawing>
            <Device file="tp-link-tapo-d210-2k-video-doorbell-camera" x={143} y={62} width={23} height={62} />
          </Room>

          <Room atWide={0.18} at={0.03}>
            <Drawing>
              <rect x="66" y="104" width="108" height="36" rx="4" fill={FURNITURE} />
              <path d="M76 140v10M164 140v10" stroke={FURNITURE_DARK} strokeWidth="4" />
              <path d="M120 104v36" stroke={FURNITURE_DARK} strokeWidth="1.5" />
              <path d="M110 118v8M130 118v8" stroke="var(--color-primary-200)" strokeWidth="2" strokeLinecap="round" />
            </Drawing>
            <Device file="amazon-echo-dot-5th-gen-smart-speaker" x={88} y={36} width={64} height={69} />
          </Room>

          <Room atWide={0.38} at={0.35}>
            <Drawing>
              <path d="M120 0v24" stroke={FURNITURE_DARK} strokeWidth="2" />
              <rect x="80" y="112" width="80" height="6" rx="3" fill={FURNITURE_DARK} />
              <path d="m92 118-6 32M148 118l6 32" stroke={FURNITURE} strokeWidth="4" />
              <path d="M110 99h20l-3 13h-14z" fill={FURNITURE} />
            </Drawing>
            <Device file="tp-link-tapo-b22-multicolour-bulb" x={91} y={12} width={58} height={72} flip />
          </Room>

          <Room atWide={0.55}>
            <Drawing>
              <path d="M100 112c0 34 24 34 44 34" stroke={FURNITURE_DARK} strokeWidth="2" />
              <path d="M150 64v82" stroke={FURNITURE_DARK} strokeWidth="3" />
              <path d="M136 28h28l12 38h-52z" fill={FURNITURE} />
              <rect x="134" y="145" width="32" height="5" rx="2.5" fill={FURNITURE_DARK} />
            </Drawing>
            {/* White plug on an off-white ground: steeper levels keep its shading while the ground still drops out. */}
            <Device
              file="tp-link-tapo-p110-smart-plug-with-energy-monitoring"
              x={68}
              y={56}
              width={60}
              height={60}
              filter="brightness(0.72) contrast(2.6)"
            />
          </Room>

          <Room atWide={0.76} at={0.63}>
            <Drawing>
              <rect x="62" y="28" width="116" height="5" rx="2.5" fill={FURNITURE_DARK} />
              <rect x="76" y="12" width="30" height="7" rx="3" fill="var(--color-primary-500)" />
              <rect x="74" y="20" width="34" height="8" rx="3" fill={FURNITURE} />
              <rect x="128" y="8" width="14" height="20" rx="3" fill={FURNITURE} />
              <rect x="146" y="14" width="14" height="14" rx="3" fill="var(--color-primary-500)" />
            </Drawing>
            <Device file="ecovacs-deebot-t80s-omni-robot-vacuum-mop" x={74} y={46} width={92} height={104} />
          </Room>
        </div>

        <div className={styles.floor}>
          <div className={styles.trail} />
          <div className={styles.track}>
            <svg className={styles.vacuum} width="46" height="15" viewBox="0 0 46 15" fill="none">
              <rect x="14" y="0" width="13" height="6" rx="2" fill="var(--color-primary-300)" />
              <rect x="0" y="4" width="42" height="9" rx="4" fill="#fff" />
              <path d="M34 4h4a4 4 0 0 1 4 4v1a4 4 0 0 1-4 4h-4z" fill="var(--color-primary-500)" />
              <circle cx="9" cy="13" r="2" fill="var(--color-primary-300)" />
              <circle cx="28" cy="13" r="2" fill="var(--color-primary-300)" />
            </svg>
          </div>
        </div>
      </div>

      <div className={styles.copy}>
        <h2 id="storefront-house-heading" className="text-2xl font-bold tracking-tight text-balance text-white sm:text-3xl">
          Shop smart home devices on Amazon AU
        </h2>
        <p className="mt-3 max-w-[60ch] text-primary-100">
          Browse our storefront on Amazon AU. Amazon sets the price and delivery terms for each item.
        </p>
        <div className="mt-6">
          <AffiliateLink href={AMAZON_STOREFRONT_URL} className={styles.cta}>
            Visit our Amazon AU storefront
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </AffiliateLink>
        </div>
        <p className="mt-4 text-sm text-primary-200">
          We may earn a commission on purchases made through this link, at no extra cost to you.{' '}
          <Link href="/affiliate-disclosure/" className="font-medium text-white underline underline-offset-2 hover:text-primary-200">
            How we earn commission
          </Link>
          .
        </p>
      </div>
    </StorefrontHousePanel>
  )
}
