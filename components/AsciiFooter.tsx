'use client'

import { useEffect, useRef, useState } from 'react'

// ASCII angel footer. The art lives in /footer-ascii/index.html (canvas, transparent background),
// drawn in the page's own colours and faded into the page at every edge.
// The earlier warrior footer is kept unused in components/Footer3D.tsx and public/footer3d/.
export default function AsciiFooter() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [lite, setLite] = useState(true)
  const [height, setHeight] = useState<number | null>(null)
  const [ready, setReady] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const read = () => setTheme(root.classList.contains('dark') ? 'dark' : 'light')
    read()
    const mo = new MutationObserver(read)
    mo.observe(root, { attributes: true, attributeFilter: ['class'] })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const phone = window.innerWidth < 768 || !window.matchMedia('(pointer: fine)').matches
    setLite(reduce || phone)
    setReady(true)
    const onMsg = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data && typeof e.data.asciiFooterHeight === 'number') {
        setHeight(Math.ceil(e.data.asciiFooterHeight))
      }
    }
    window.addEventListener('message', onMsg)
    return () => { mo.disconnect(); window.removeEventListener('message', onMsg) }
  }, [])

  const fade = 'linear-gradient(to bottom, transparent 0, #000 6%, #000 80%, transparent 100%), linear-gradient(to right, transparent 0, #000 10%, #000 90%, transparent 100%)'
  return (
    <>
    <div aria-hidden="true" className="relative w-full max-w-[720px] mx-auto pointer-events-none -mt-[8.5rem] md:-mt-36" style={{ height: height ?? 240, WebkitMaskImage: fade, maskImage: fade, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' }}>
      {ready && (
        <iframe
          key={theme + (lite ? 'l' : 'a')}
          ref={frame}
          src={`/footer-ascii/index.html?theme=${theme}${lite ? '&lite' : ''}`}
          title="ASCII angel"
          loading="lazy"
          tabIndex={-1}
          scrolling="no"
          style={{ width: '100%', height: '100%', border: 0, background: 'transparent', colorScheme: 'normal', pointerEvents: 'none' }}
        />
      )}
    </div>
    <div aria-hidden="true" className="h-20 md:hidden" />
    </>
  )
}
