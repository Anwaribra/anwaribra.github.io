'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { LayoutGrid, Mail, User } from 'lucide-react'

// Scroll distance before the header compacts.
const COMPACT_AT = 4

/**
 * Site header: one glass chip on the left, the photo and name centred, one chip on the right.
 * Three separate pieces, nothing holding them together. It compacts on scroll by scaling each
 * piece in place, so nothing moves sideways. No background, no bar, no scrim: page content
 * passes behind it and stays fully visible right up to it.
 */
export default function SiteHeader() {
  const pathname = usePathname() || '/'
  const onProjects = pathname.startsWith('/projects')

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
    <header className="mhdr">
      <Link
        href={onProjects ? '/' : '/projects'}
        className="mhdr-chip mhdr-chip-start"
        data-magnetic=""
        aria-label={onProjects ? 'About' : 'Projects'}
      >
        {onProjects ? (
          <User className="mhdr-chip-icon" strokeWidth={1.7} aria-hidden="true" />
        ) : (
          <LayoutGrid className="mhdr-chip-icon" strokeWidth={1.7} aria-hidden="true" />
        )}
        <span>{onProjects ? 'About' : 'Projects'}</span>
      </Link>

      <Link href="/" className="mhdr-brand" aria-label="Anwar Mousa - Home">
        <span className="mhdr-photo">
          <Image
            src="https://github.com/Anwaribra.png"
            alt="Anwar Mousa"
            fill
            sizes="(min-width: 640px) 72px, 46px"
            className="object-cover grayscale"
            priority
            unoptimized
          />
        </span>
        <span className="mhdr-name">
          anwarmousa<span className="mhdr-dot">.me</span>
        </span>
      </Link>

      <a href="mailto:anwarmousa100@gmail.com" className="mhdr-chip mhdr-chip-end" data-magnetic="" aria-label="Contact">
        <Mail className="mhdr-chip-icon" strokeWidth={1.7} aria-hidden="true" />
        <span>Contact</span>
      </a>
    </header>
  )
}
