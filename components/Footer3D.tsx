'use client'

import { useEffect, useRef, useState } from 'react'
import poster from './footer3dPoster'

// Night courtyard rendered in 3D as dots. Desktop only; phones, reduced motion
// and browsers without WebGL get the static poster instead.
const VARIANT = {
  moonBoost: 1.9, lampBoost: 0.55, winBoost: 0.75,
  slashBoost: 1.5, pillarH: 0.9, washBoost: 0.9,
}

export default function Footer3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const canPlay =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 768px) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canPlay) return
    let raf = 0
    let stop = false
    let visible = false
    let io: IntersectionObserver | null = null
    let cleanup = () => {}
    ;(async () => {
      try {
        const canvas = canvasRef.current
        if (!canvas) return
        const url: string = '/footer3d/scene3d.js'
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mod: any = await import(/* webpackIgnore: true */ url)
        if (stop) return
        const s = mod.createScene(canvas, { cols: 340, rows: 170, dpr: 1.5, ...VARIANT })
        const now = () => performance.now() / 1000
        const ndc = (e: PointerEvent) => {
          const r = canvas.getBoundingClientRect()
          return [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)]
        }
        const onMove = (e: PointerEvent) => { const [x, y] = ndc(e); s.pointer(x, y) }
        const onDown = (e: PointerEvent) => { const [x, y] = ndc(e); s.tap(x, y, e.pointerType, now()) }
        canvas.addEventListener('pointermove', onMove)
        canvas.addEventListener('pointerdown', onDown)
        io = new IntersectionObserver(([en]) => { visible = en.isIntersecting })
        if (wrapRef.current) io.observe(wrapRef.current)
        const loop = () => {
          if (stop) return
          if (visible && !document.hidden) s.render(now())
          raf = requestAnimationFrame(loop)
        }
        loop()
        setLive(true)
        cleanup = () => {
          canvas.removeEventListener('pointermove', onMove)
          canvas.removeEventListener('pointerdown', onDown)
          try { s.renderer.dispose() } catch {}
        }
      } catch {
        setLive(false)
      }
    })()
    return () => { stop = true; cancelAnimationFrame(raf); io?.disconnect(); cleanup() }
  }, [])

  return (
    <footer className="w-full px-0 sm:px-4 pb-24 sm:pb-28">
      <div
        ref={wrapRef}
        className="relative mx-auto w-full max-w-[1190px] overflow-hidden sm:rounded-2xl bg-[#0c0c0e] border border-black/10 dark:border-white/10"
        style={{ aspectRatio: '2 / 1' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={poster}
          alt="Night courtyard with a samurai under the moon, drawn in dots"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: live ? 0 : 1, transition: 'opacity .4s' }}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          style={{ touchAction: 'pan-y', opacity: live ? 1 : 0 }}
          aria-hidden="true"
        />
      </div>
    </footer>
  )
}
