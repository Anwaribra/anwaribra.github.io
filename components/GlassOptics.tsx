'use client'

import { useEffect } from 'react'

/**
 * Live glass optics: shifts specular highlight angle across all liquid-glass
 * surfaces as the pointer moves, and adds a subtle 3px magnetic pull on
 * `[data-magnetic]` floating pieces. Zero React state updates; disabled on
 * touch devices and prefers-reduced-motion.
 */
export default function GlassOptics() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    const root = document.documentElement
    let raf = 0
    let px = window.innerWidth / 2
    let activeMag: HTMLElement | null = null
    let lastTarget: EventTarget | null = null
    let py = 0

    const resetMag = () => {
      if (!activeMag) return
      activeMag.style.removeProperty('--mx')
      activeMag.style.removeProperty('--my')
      activeMag = null
    }

    const update = () => {
      raf = 0
      const w = Math.max(1, window.innerWidth)
      const ratio = Math.max(0, Math.min(1, px / w))
      // Smoothly tilt glass sheen between 128deg and 182deg across the viewport
      const deg = 128 + ratio * 54
      root.style.setProperty('--spec-angle', `${deg.toFixed(1)}deg`)

      const el = lastTarget instanceof Element ? (lastTarget.closest('[data-magnetic]') as HTMLElement | null) : null
      if (el !== activeMag) resetMag()
      if (el) {
        const r = el.getBoundingClientRect()
        const dx = ((px - (r.left + r.width / 2)) / Math.max(1, r.width / 2)) * 3
        const dy = ((py - (r.top + r.height / 2)) / Math.max(1, r.height / 2)) * 3
        el.style.setProperty('--mx', `${Math.max(-3.5, Math.min(3.5, dx)).toFixed(2)}px`)
        el.style.setProperty('--my', `${Math.max(-3.5, Math.min(3.5, dy)).toFixed(2)}px`)
        activeMag = el
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      px = e.clientX
      py = e.clientY
      lastTarget = e.target
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    const onLeave = () => {
      resetMag()
      root.style.setProperty('--spec-angle', '152deg')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
      if (raf) cancelAnimationFrame(raf)
      resetMag()
      root.style.removeProperty('--spec-angle')
    }
  }, [])

  return null
}
