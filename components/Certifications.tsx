'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Certification } from '@/data/portfolio'

interface CertificationsProps {
  certifications: Certification[]
}

export default function Certifications({ certifications }: CertificationsProps) {
  return (
    <motion.section
      id="certifications"
      className="pt-2 pb-6"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4">
        <h2 className="section-heading mb-0">Certifications</h2>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        {certifications.map((cert) => {
          const issuer = cert.issuer.includes('DEPI') ? 'DEPI' : cert.issuer
          const issuerLabel = issuer === 'Amazon Web Services' ? 'AWS' : issuer
          const body = (
            <div className="flex items-baseline justify-between gap-4 py-0.5">
              <span className="text-sm sm:text-[15px] font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:underline decoration-zinc-400/60 dark:decoration-zinc-500 underline-offset-4 transition-colors">
                {cert.name}
              </span>
              <span className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors shrink-0">
                {issuerLabel}
              </span>
            </div>
          )
          return cert.url
            ? (
                <a
                  key={cert.name}
                  href={cert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                >
                  {body}
                </a>
              )
            : <div key={cert.name} className="group">{body}</div>
        })}
      </div>
    </motion.section>
  )
}
