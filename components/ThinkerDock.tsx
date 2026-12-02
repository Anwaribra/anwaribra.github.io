'use client'

import React, { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { revealTheme } from '@/lib/themeReveal'
import { FileText, Mail, Sun, Moon } from 'lucide-react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import LiquidDock from '@/components/LiquidDock'

export default function ThinkerDock() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isDark = mounted ? resolvedTheme !== 'light' : true

  const items = [
    { id: 'github', label: 'GitHub', icon: <FaGithub size={18} /> },
    { id: 'linkedin', label: 'LinkedIn', icon: <FaLinkedin size={18} /> },
    { id: 'resume', label: 'Resume', icon: <FileText size={18} /> },
    { id: 'email', label: 'Email me', icon: <Mail size={18} /> },
    { id: 'theme', divider: true, label: isDark ? 'Light mode' : 'Dark mode', icon: isDark ? <Sun size={18} /> : <Moon size={18} /> },
  ]

  const go = async (id: string) => {
    if (id === 'github') window.open('https://github.com/Anwaribra', '_blank', 'noopener')
    if (id === 'linkedin') window.open('https://www.linkedin.com/in/anwar-mousa/', '_blank', 'noopener')
    if (id === 'resume') window.open('/assets/docs/CV.pdf', '_blank', 'noopener')
    if (id === 'theme') {
      const next = isDark ? 'light' : 'dark'
      // Origin of the reveal: the toggle button that was just pressed.
      const btn = (document.activeElement as HTMLElement | null)?.closest?.('button') ||
        document.querySelector('[aria-label="Links and theme"] button[aria-label$=" mode"]')
      const rect = btn?.getBoundingClientRect()
      const x = rect ? (rect.left + rect.width / 2) : window.innerWidth / 2
      const y = rect ? (rect.top + rect.height / 2) : window.innerHeight
      revealTheme(setTheme, next, x, y)
    }
    if (id === 'email') window.location.href = 'mailto:anwarmousa100@gmail.com?subject=Opportunity%20for%20Anwar%20Mousa'
  }

  return <LiquidDock items={items} onSelect={go} label="Links and theme" />
}
