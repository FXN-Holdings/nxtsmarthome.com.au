'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Client shell for StorefrontHouse: only sets data-state, so the affiliate link inside stays server-rendered.
 * No state (every light on) until the observers report, and never any under reduced motion.
 */
export default function StorefrontHousePanel({ className, labelledBy, children }: { className: string; labelledBy: string; children: ReactNode }) {
  const panel = useRef<HTMLElement>(null)
  const [state, setState] = useState<'night' | 'evening' | undefined>(undefined)

  useEffect(() => {
    const el = panel.current
    const house = el?.querySelector('[data-house]')
    if (!el || !house) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Start once most of the house is visible; reset only when the whole banner has left the screen.
    const enter = new IntersectionObserver(([entry]) => entry.isIntersecting && setState('evening'), { threshold: 0.7 })
    const leave = new IntersectionObserver(([entry]) => !entry.isIntersecting && setState('night'))
    enter.observe(house)
    leave.observe(el)
    return () => {
      enter.disconnect()
      leave.disconnect()
    }
  }, [])

  return (
    <aside ref={panel} aria-labelledby={labelledBy} className={className} data-state={state}>
      {children}
    </aside>
  )
}
