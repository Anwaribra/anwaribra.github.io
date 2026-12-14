'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { LayoutGrid, Mail } from 'lucide-react'

// Scroll distance before the header compacts. Small, so the chips are already
// small by the time page content reaches them.
const COMPACT_AT = 4

/**
 * Phone header: Projects chip on the left, photo and name centred, Contact chip on the right.
 * Three separate pieces, nothing holding them together. It compacts on scroll by scaling each
 * piece in place, so nothing moves sideways. The content fade is a separate fixed layer
 * (.mhdr-scrim) so page text never reads behind the name.
 */
export default function MobileHeader() {
  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    const apply = () => {
      raf = 0
      root.classList.toggle('mhdr-compact', (window.scrollY || 0) > COMPACT_AT)
    }
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(apply) }
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      root.classList.remove('mhdr-compact')
    }
  }, [])

  return (
    <>
      {/* the fade: pinned to the top of the viewport, never to the scrolling content */}
      <div className="mhdr-scrim" aria-hidden="true" />

      <header className="mhdr">
        <Link href="/projects" className="mhdr-chip mhdr-chip-start" aria-label="Projects">
          <LayoutGrid size={13} strokeWidth={1.7} aria-hidden="true" />
          <span>Projects</span>
        </Link>

        <Link href="/" className="mhdr-brand" aria-label="Anwar Mousa - Home">
          <span className="mhdr-photo">
            <Image
              src="https://github.com/Anwaribra.png"
              alt="Anwar Mousa"
              fill
              sizes="46px"
              className="object-cover grayscale"
              priority
              unoptimized
            />
          </span>
          <span className="mhdr-name">
            anwarmousa<span className="mhdr-dot">.me</span>
          </span>
        </Link>

        <a href="mailto:anwarmousa100@gmail.com" className="mhdr-chip mhdr-chip-end" aria-label="Contact">
          <Mail size={13} strokeWidth={1.7} aria-hidden="true" />
          <span>Contact</span>
        </a>
      </header>
    </>
  )
}
