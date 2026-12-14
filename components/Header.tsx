'use client'

import React from 'react'
import VisitorCounter from '@/components/VisitorCounter'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import GooeyNav from '@/components/GooeyNav'
import MobileHeader from '@/components/MobileHeader'

// Set to true to bring back the katana above the header (asset: /assets/images/sword-horizontal.webp, shimmer styles: .blade-shimmer in globals.css).
const SHOW_SWORD = false

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const isAbout = pathname === '/'
  const isProjects = pathname === '/projects'

  const navItems = [
    { name: 'About', href: '/', active: isAbout },
    { name: 'Projects', href: '/projects', active: isProjects },
  ]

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

      {/* Phone header: three separate floating pieces, compacting on scroll */}
      <MobileHeader />

      <header className={`hidden sm:flex w-full pb-5 flex-col sm:gap-0 ${SHOW_SWORD ? 'gap-2' : 'gap-0'}`}>
      {/* Main Header Row: Avatar + Name on left, Glisse Liquid Glass Nav Tabs on right */}
      <div className="w-full flex items-center justify-between pt-1">
        {/* Left: Avatar + Domain */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group select-none"
          aria-label="Anwar Mousa - Home"
        >
          <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-black/10 dark:border-white/10 shrink-0">
            <Image
              src="https://github.com/Anwaribra.png"
              alt="Anwar Mousa"
              fill
              className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
              priority
              unoptimized
            />
          </div>
          <span className="brand-name text-sm sm:text-base font-medium tracking-tight text-zinc-900 dark:text-zinc-100 flex items-baseline">
            {'anwarmousa'.split('').map((ch, i) => (
              <motion.span key={i} initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.35, delay: 0.5 + i * 0.04 }}>{ch}</motion.span>
            ))}
            <motion.span className="text-[#7d6b99] dark:text-[#b3a2cc]" initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.35, delay: 1 }}>.me</motion.span>
          </span>
        </Link>

        <GooeyNav
          items={navItems}
          active={isProjects ? 1 : 0}
          onSelect={(i) => router.push(navItems[i].href)}
        />
      </div>
      </header>
    </>
  )
}
