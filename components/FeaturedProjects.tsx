'use client'

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

const featured = [
  {
    name: 'DataOps Agent',
    line: 'Agentic data observability and pipeline diagnosis with human-in-the-loop approval.',
    stack: 'dlt · dbt · Dagster · FastMCP',
    source: 'https://github.com/Anwaribra/DataOps-Agent',
  },
  {
    name: 'Ayn',
    line: 'AI-native QA and accreditation platform for evidence mapping and gap analysis.',
    stack: 'Next.js · FastAPI · PostgreSQL',
    source: 'https://github.com/Anwaribra/Ayn',
    live: 'https://aynplatform.app/',
  },
  {
    name: 'ResolveAI',
    line: 'Risk-aware support triage agent backed by pgvector RAG, dbt marts, and Airflow.',
    stack: 'Python · pgvector · Airflow · dbt',
    source: 'https://github.com/Anwaribra/ResolveAI',
  },
]

export default function FeaturedProjects() {
  return (
    <motion.section
      id="work"
      className="pt-2 pb-6"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.45 }}
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="section-heading mb-0">Selected work</h2>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
        >
          <span>All projects</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="space-y-5 sm:space-y-6">
        {featured.map((item) => (
          <div key={item.name} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3">
              <a
                href={item.live || item.source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm sm:text-base font-medium text-zinc-900 dark:text-zinc-100 underline decoration-zinc-400/60 dark:decoration-zinc-600 underline-offset-4 hover:decoration-zinc-950 dark:hover:decoration-white transition-colors"
              >
                {item.name}
              </a>

              <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
                {item.live && (
                  <a
                    href={item.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 hover:text-zinc-950 dark:hover:text-white transition-colors"
                  >
                    Live
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={item.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.name} source on GitHub`}
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Code
                </a>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400/90 leading-relaxed font-normal">
              {item.line}
            </p>
            <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400/80">
              {item.stack}
            </p>
          </div>
        ))}
      </div>
    </motion.section>
  )
}
