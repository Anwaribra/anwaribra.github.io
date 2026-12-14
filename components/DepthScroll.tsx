'use client'

import { useEffect } from 'react'

/**
 * Layered depth: each section drifts 2 to 4px against the scroll, so the page reads as
 * stacked layers instead of one sheet.
 */
export default function DepthScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section'))
    if (!sections.length) return
    let raf = 0
    const apply = () => {
      raf = 0
      const mid = window.innerHeight / 2
      sections.forEach((el, i) => {
        const r = el.getBoundingClientRect()
        const d = (r.top + r.height / 2 - mid) / window.innerHeight
        const amp = 2 + (i % 2) * 2
        const y = Math.max(-amp, Math.min(amp, -d * amp * 2))
        el.style.transform = 'translate3d(0, ' + y.toFixed(2) + 'px, 0)'
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply) }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      sections.forEach((el) => { el.style.transform = '' })
    }
  }, [])

  return null
}
