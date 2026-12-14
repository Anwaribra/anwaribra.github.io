'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Command } from 'lucide-react'

const EMAIL = 'anwarmousa100@gmail.com'

export default function Connect() {
  const [copied, setCopied] = useState(false)

  const copyEmail = () => {
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(EMAIL).catch(() => {})
      return
    }
    const ta = document.createElement('textarea')
    ta.value = EMAIL
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }

  const openCmdK = () => {
    window.dispatchEvent(new CustomEvent('open-cmdk'))
  }

  return (
    <motion.section
      id="connect"
      className="!mt-4 !mb-2 py-2"
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4 }}
    >
      <div className="space-y-3.5">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-handwritten text-[#7d6b99] dark:text-[#b3a2cc] leading-tight tracking-wide">
          Let&apos;s build something that has to stay up.
        </h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={copyEmail}
            data-magnetic=""
            aria-label={copied ? 'Email copied' : 'Copy email address'}
            aria-live="polite"
            title="Copy email"
            className="glass-chip h-8 px-3 gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy email'}</span>
          </button>

          <button
            type="button"
            onClick={openCmdK}
            aria-label="Open quick command menu"
            title="Quick jump (⌘K)"
            className="inline-flex items-center gap-1 p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            <Command className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-mono text-[11px] leading-none">K</span>
          </button>
        </div>
      </div>
    </motion.section>
  )
}
