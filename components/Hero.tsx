'use client'

import React from 'react'
import { SettlingText } from '@/components/thinker-ui/TextMotion'
import { Mail, FileText } from 'lucide-react'

export default function Hero() {
  return (
    <section id="about" className="hero-enter pb-1 sm:pb-2">
      <h1 className="sr-only">About Anwar Mousa</h1>

      <div className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed space-y-4 font-normal">
        <div className="inline-flex items-center rounded-full border border-zinc-300 dark:border-white/15 px-3.5 py-0.5 font-handwritten text-lg sm:text-xl leading-tight text-zinc-600 dark:text-zinc-400">
          Open to work · Available now · Remote or on-site
        </div>

        <p>
          I&apos;m Anwar, a data engineer from Egypt. I like taking messy, scattered data and turning it into
          something a team can actually trust and use, whether that&apos;s a clean pipeline, a dashboard people open
          every morning, or a small AI tool that saves someone an hour. Currently building software at{' '}
          <a
            href="https://www.thinkerlab.tech/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-zinc-900 dark:text-zinc-200 underline decoration-zinc-400 dark:decoration-zinc-500 underline-offset-4 hover:decoration-zinc-950 hover:text-zinc-950 dark:hover:decoration-[#A855F7] dark:hover:text-[#A855F7] transition-colors"
          >
            Thinker
          </a>
          .
        </p>

        <p className="text-zinc-500 dark:text-zinc-400/90">
          I started on the data side, building pipelines and reporting for real teams, and over the past year I&apos;ve
          been building products of my own too, including an AI weekly planner and Thinker UI, an open-source React
          component library. I care about design and UX as much as the code behind it, and about making things that
          work, stay up, and feel simple to use.
        </p>

        <div className="cta-glass-wrap flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href="mailto:anwarmousa100@gmail.com?subject=Opportunity%20for%20Anwar%20Mousa"
            className="glass-btn glass-btn-primary"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Get in touch
          </a>
          <a
            href="/assets/docs/CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-btn"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Resume
          </a>
        </div>
      </div>
    </section>
  )
}
