'use client'

import React from 'react'
import VisitorCounter from '@/components/VisitorCounter'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import SiteHeader from '@/components/SiteHeader'

// Set to true to bring back the katana above the header (asset: /assets/images/sword-horizontal.webp, shimmer styles: .blade-shimmer in globals.css).
const SHOW_SWORD = false

export default function Header() {
  // The DataOps demo is a standalone, full-bleed simulator that fits the viewport
  // exactly; the site header would push it down and make it scroll.
  const pathname = usePathname() || '/'
  if (pathname.startsWith('/demo')) return null

  return (
    <>
      {/* Visitor counter row: above the header on phones, first row of the header on desktop */}
      <div className={`w-full relative flex items-center justify-center overflow-visible select-none ${SHOW_SWORD ? 'pt-4 sm:pt-6' : 'pt-6'}`}>
        {SHOW_SWORD && (
        <motion.div
          initial={{ x: '-100vw', opacity: 0.95 }}
          animate={{ x: 0, opacity: 0.85 }}
          transition={{
            duration: 0.85,
            delay: 0.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="w-full flex items-center justify-center"
        >
          <Link
            href="/"
            data-web-grab=""
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
            className="relative block w-full cursor-pointer pointer-events-auto"
            title="Snow Flower (설화) · Inspired by Legend of the Northern Blade"
          >
            <Image
              src="/assets/images/sword-horizontal.webp"
              alt=""
              aria-hidden="true"
              width={2590}
              height={253}
              priority
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
              className="w-full h-auto object-contain max-h-[44px] sm:max-h-[54px] drop-shadow-[0_0_6px_rgba(168,85,247,0.15)] dark:drop-shadow-[0_0_8px_rgba(168,85,247,0.22)] select-none pointer-events-none"
            />
            {/* slow blade shimmer: a soft highlight passes across the blade every few seconds */}
            <Image
              src="/assets/images/sword-horizontal.webp"
              alt=""
              aria-hidden="true"
              width={2590}
              height={253}
              draggable={false}
              className="blade-shimmer absolute inset-0 w-full h-full object-contain pointer-events-none select-none motion-reduce:hidden"
            />
          </Link>
        </motion.div>
        )}

        <VisitorCounter />
      </div>

      {/* Header: three separate floating pieces, compacting on scroll, at every width */}
      <SiteHeader />
    </>
  )
}
