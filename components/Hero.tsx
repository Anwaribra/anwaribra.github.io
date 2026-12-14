'use client'

import React from 'react'
import { Mail, FileText } from 'lucide-react'

const EMAIL = 'anwarmousa100@gmail.com'

export default function Hero() {
  return (
    <section id="about" className="hero-enter pb-1 sm:pb-2">
      <h1 className="sr-only">About Anwar Mousa</h1>

      <div className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed space-y-4 font-normal">
        <div className="hero-badge inline-flex items-center rounded-full px-3.5 py-0.5 font-handwritten text-lg sm:text-xl leading-tight text-zinc-700 dark:text-zinc-300">
          Open to work · Available now · Remote or on-site
        </div>

        <p>
          I&apos;m Anwar, a data and software engineer from Egypt. I like taking messy, scattered data and turning it
          into systems a team can actually trust and use—whether that&apos;s a streaming pipeline, a warehouse and BI
          model people open every morning, or an AI-backed product that cuts out hours of manual work.
        </p>

        <p className="text-zinc-500 dark:text-zinc-400/90">
          I started on the data and BI side, building reporting pipelines and analytics models for real operational
          teams at Link Development and PwC. Now I&apos;m building full-stack software and open-source tools—including{' '}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">Thinker UI</span> and{' '}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">Thinker Toolkit</span>—at{' '}
          <a
            href="https://www.thinkerlab.tech/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-zinc-900 dark:text-zinc-200 underline decoration-zinc-400 dark:decoration-zinc-500 underline-offset-4 hover:decoration-zinc-950 hover:text-zinc-950 dark:hover:decoration-white dark:hover:text-white transition-colors"
          >
            Thinker
          </a>
          , where I care about interaction, design, and UX just as much as the architecture running underneath.
        </p>

        <div className="cta-glass-wrap flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href={`mailto:${EMAIL}?subject=Opportunity%20for%20Anwar%20Mousa`}
            data-magnetic=""
            className="glass-btn glass-btn-primary"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Get in touch
          </a>
          <a
            href="/assets/docs/CV.pdf"
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic=""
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
