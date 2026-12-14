'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import {
  Search,
  Copy,
  Check,
  FileText,
  Sun,
  Moon,
  LayoutGrid,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { revealTheme } from '@/lib/themeReveal'

const EMAIL = 'anwarmousa100@gmail.com'

type CmdItem = {
  id: string
  label: string
  hint?: string
  group: 'Actions' | 'Navigate' | 'Links'
  keywords: string
  icon: React.ReactNode
  run: () => void
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const prevFocus = useRef<HTMLElement | null>(null)
  const router = useRouter()
  const pathname = usePathname() || '/'
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme !== 'light'

  const close = () => {
    setOpen(false)
    setQuery('')
    setActive(0)
    window.setTimeout(() => prevFocus.current?.focus?.(), 0)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => {
          if (!v) prevFocus.current = document.activeElement as HTMLElement | null
          return !v
        })
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    const onCustom = () => {
      prevFocus.current = document.activeElement as HTMLElement | null
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('open-cmdk', onCustom)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('open-cmdk', onCustom)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    const t = window.setTimeout(() => inputRef.current?.focus(), 10)
    return () => window.clearTimeout(t)
  }, [open])

  const jumpTo = (sectionId: string) => {
    close()
    if (pathname === '/') {
      const el = document.getElementById(sectionId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    router.push(`/#${sectionId}`)
  }

  const items: CmdItem[] = useMemo(
    () => [
      {
        id: 'copy-email',
        label: copied ? 'Email copied' : 'Copy email address',
        hint: EMAIL,
        group: 'Actions',
        keywords: 'email mail contact copy reach out',
        icon: copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />,
        run: () => {
          navigator.clipboard?.writeText(EMAIL).catch(() => {})
          setCopied(true)
          window.setTimeout(() => {
            setCopied(false)
            close()
          }, 650)
        },
      },
      {
        id: 'theme',
        label: isDark ? 'Switch to light mode' : 'Switch to dark mode',
        hint: isDark ? 'Light' : 'Dark',
        group: 'Actions',
        keywords: 'theme light dark mode appearance',
        icon: isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
        run: () => {
          close()
          revealTheme(setTheme, isDark ? 'light' : 'dark', window.innerWidth / 2, window.innerHeight * 0.25)
        },
      },
      {
        id: 'resume',
        label: 'Open resume (CV)',
        hint: 'PDF',
        group: 'Actions',
        keywords: 'cv resume pdf download',
        icon: <FileText className="w-4 h-4" />,
        run: () => {
          close()
          window.open('/assets/docs/CV.pdf', '_blank', 'noopener')
        },
      },
      {
        id: 'projects',
        label: 'Projects',
        hint: '/projects',
        group: 'Navigate',
        keywords: 'projects work portfolio code',
        icon: <LayoutGrid className="w-4 h-4" />,
        run: () => {
          close()
          router.push('/projects')
        },
      },
      {
        id: 'about',
        label: 'About',
        hint: '/',
        group: 'Navigate',
        keywords: 'about home bio intro',
        icon: <User className="w-4 h-4" />,
        run: () => {
          close()
          router.push('/')
        },
      },
      {
        id: 'experience',
        label: 'Experience',
        group: 'Navigate',
        keywords: 'experience thinker link development depi pwc work history',
        icon: <Briefcase className="w-4 h-4" />,
        run: () => jumpTo('experience'),
      },
      {
        id: 'work',
        label: 'Selected work',
        group: 'Navigate',
        keywords: 'selected work dataops ayn resolveai featured',
        icon: <Sparkles className="w-4 h-4" />,
        run: () => jumpTo('work'),
      },
      {
        id: 'education',
        label: 'Education',
        group: 'Navigate',
        keywords: 'education delta university depi scholarship',
        icon: <GraduationCap className="w-4 h-4" />,
        run: () => jumpTo('education'),
      },
      {
        id: 'certifications',
        label: 'Certifications',
        group: 'Navigate',
        keywords: 'certifications aws google depi',
        icon: <Award className="w-4 h-4" />,
        run: () => jumpTo('certifications'),
      },
      {
        id: 'github',
        label: 'GitHub',
        hint: '@Anwaribra',
        group: 'Links',
        keywords: 'github code repos open source',
        icon: <FaGithub className="w-4 h-4" />,
        run: () => {
          close()
          window.open('https://github.com/Anwaribra', '_blank', 'noopener')
        },
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        group: 'Links',
        keywords: 'linkedin profile social',
        icon: <FaLinkedin className="w-4 h-4" />,
        run: () => {
          close()
          window.open('https://www.linkedin.com/in/anwar-mousa/', '_blank', 'noopener')
        },
      },
      {
        id: 'x',
        label: 'X',
        hint: '@_vincenzzo',
        group: 'Links',
        keywords: 'x twitter social',
        icon: <FaXTwitter className="w-4 h-4" />,
        run: () => {
          close()
          window.open('https://x.com/_vincenzzo', '_blank', 'noopener')
        },
      },
      {
        id: 'thinker-ui',
        label: 'Thinker UI',
        hint: 'thinkerlab.tech',
        group: 'Links',
        keywords: 'thinker ui library components',
        icon: <ArrowUpRight className="w-4 h-4" />,
        run: () => {
          close()
          window.open('https://www.thinkerlab.tech/thinker-ui', '_blank', 'noopener')
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [copied, isDark, pathname]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint && item.hint.toLowerCase().includes(q))
    )
  }, [items, query])

  useEffect(() => {
    if (active >= filtered.length) setActive(0)
  }, [filtered.length, active])

  if (!open) return null

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault()
      filtered[active].run()
    }
  }

  return (
    <div
      className="cmdk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="cmdk-panel">
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Jump to a section, project, or action..."
            aria-label="Search commands"
            className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 px-1.5 py-0.5 rounded-md cursor-pointer"
          >
            esc
          </button>
        </div>

        <div className="max-h-[320px] overflow-y-auto px-2 pb-2 no-scrollbar">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
              No matching commands.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === active
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActive(idx)}
                  onClick={item.run}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-black/[0.06] dark:bg-white/[0.11] text-zinc-950 dark:text-white'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="text-zinc-500 dark:text-zinc-400 shrink-0" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  {item.hint && (
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
                      {item.hint}
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
