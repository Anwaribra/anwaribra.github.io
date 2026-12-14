'use client'

import { useEffect, useRef, useState } from 'react'

// ASCII angel footer. The art lives in /footer-ascii/index.html (canvas, transparent background),
// drawn in graphite/bone & crimson ink, fading smoothly into the page at every edge.
// Theme switches sync in-place via postMessage (zero iframe reload/flash), and pointer motion
// sends a gentle wind breeze through the feathers and petals.
export default function AsciiFooter() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [initialSrc, setInitialSrc] = useState<string | null>(null)
  const [height, setHeight] = useState<number | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const themeRef = useRef<'dark' | 'light'>('dark')

  useEffect(() => {
    const root = document.documentElement
    const getTheme = (): 'dark' | 'light' => (root.classList.contains('dark') ? 'dark' : 'light')
    const init = getTheme()
    themeRef.current = init
    setTheme(init)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setInitialSrc(`/footer-ascii/index.html?theme=${init}${reduce ? '&lite' : ''}`)

    const syncTheme = () => {
      const next = getTheme()
      if (next === themeRef.current) return
      themeRef.current = next
      setTheme(next)
      frameRef.current?.contentWindow?.postMessage({ asciiTheme: next }, '*')
    }
    const mo = new MutationObserver(syncTheme)
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })

    const onMsg = (e: MessageEvent) => {
      if (e.source === frameRef.current?.contentWindow && e.data && typeof e.data.asciiFooterHeight === 'number') {
        setHeight(Math.ceil(e.data.asciiFooterHeight))
      }
    }
    window.addEventListener('message', onMsg)

    // Pointer-reactive wind breeze on fine pointers (iframe stays pointer-events: none)
    let raf = 0
    let lastClientX = 0
    let lastClientY = 0
    let wasInside = false
    const fine = window.matchMedia('(pointer: fine)').matches && !reduce

    const sendPointer = () => {
      raf = 0
      const el = wrapRef.current
      const win = frameRef.current?.contentWindow
      if (!el || !win) return
      const r = el.getBoundingClientRect()
      const inside =
        lastClientX >= r.left - 40 &&
        lastClientX <= r.right + 40 &&
        lastClientY >= r.top - 40 &&
        lastClientY <= r.bottom + 40
      if (inside) {
        const x = Math.max(0, Math.min(1, (lastClientX - r.left) / Math.max(1, r.width)))
        const y = Math.max(0, Math.min(1, (lastClientY - r.top) / Math.max(1, r.height)))
        win.postMessage({ asciiPointer: { x, y, active: true } }, '*')
        wasInside = true
      } else if (wasInside) {
        win.postMessage({ asciiPointer: { active: false } }, '*')
        wasInside = false
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      lastClientX = e.clientX
      lastClientY = e.clientY
      if (!raf) raf = window.requestAnimationFrame(sendPointer)
    }

    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true })
    }

    return () => {
      mo.disconnect()
      window.removeEventListener('message', onMsg)
      if (fine) window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const fade =
    'linear-gradient(to bottom, transparent 0, #000 6%, #000 80%, transparent 100%), linear-gradient(to right, transparent 0, #000 10%, #000 90%, transparent 100%)'

  return (
    <>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="relative w-full max-w-[720px] mx-auto pointer-events-none -mt-[8.5rem] md:-mt-36"
        style={{
          height: height ?? 240,
          WebkitMaskImage: fade,
          maskImage: fade,
          WebkitMaskComposite: 'source-in',
          maskComposite: 'intersect',
        }}
      >
        {initialSrc && (
          <iframe
            ref={frameRef}
            src={initialSrc}
            title="ASCII angel"
            loading="lazy"
            tabIndex={-1}
            scrolling="no"
            onLoad={() => {
              frameRef.current?.contentWindow?.postMessage({ asciiTheme: theme }, '*')
            }}
            style={{
              width: '100%',
              height: '100%',
              border: 0,
              background: 'transparent',
              colorScheme: 'normal',
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
      <div aria-hidden="true" className="lg:hidden" style={{ height: 'calc(5.5rem + env(safe-area-inset-bottom))' }} />
    </>
  )
}
