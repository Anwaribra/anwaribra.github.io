'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './LiquidDock.module.css'

export type LiquidDockItem = { id: string; label: string; icon: React.ReactNode; divider?: boolean }

const GAP = 20 // px between the dock and the content column
const MIN_VIEWPORT = 1024 // below this the dock is a bottom bar

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function LiquidDock({
  items,
  onSelect,
  label,
  level = 'strong',
}: {
  items: LiquidDockItem[]
  onSelect: (id: string) => void
  label: string
  level?: 'medium' | 'strong'
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'side' | 'bottom'>('bottom')
  const [ready, setReady] = useState(false)

  // Place the dock from the real content column, not from a viewport formula.
  // It only goes on the side when there is room for it left of the column; otherwise it is the bottom bar.
  useIsoLayoutEffect(() => {
    const root = rootRef.current
    const dock = dockRef.current
    if (!root || !dock) return
    let raf = 0
    const place = () => {
      const col = document.querySelector('main')
      const colLeft = col ? col.getBoundingClientRect().left : window.innerWidth / 2 - 312
      const w = dock.offsetWidth || 44
      const left = Math.round(colLeft - w - GAP)
      const room = window.innerWidth >= MIN_VIEWPORT && left >= 12
      setMode(room ? 'side' : 'bottom')
      if (room) root.style.setProperty('--dock-left', left + 'px')
      setReady(true)
    }
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place) }
    place()
    window.addEventListener('resize', schedule)
    window.addEventListener('load', schedule)
    const ro = new ResizeObserver(schedule)
    ro.observe(document.documentElement)
    const col = document.querySelector('main')
    if (col) ro.observe(col)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('load', schedule)
      ro.disconnect()
    }
  }, [])

  return (
    <div ref={rootRef} className={styles.root} data-level={level} data-mode={mode} data-ready={ready ? '1' : '0'}>
      <div ref={dockRef} className={styles.dock} role="group" aria-label={label}>
        {items.map((item) => (
          <React.Fragment key={item.id}>
            {item.divider && <span className={styles.divider} aria-hidden="true" />}
            <button type="button" aria-label={item.label} onClick={() => onSelect(item.id)} className={styles.item}>
              <span className={styles.icon} aria-hidden="true">{item.icon}</span>
              <span className={styles.tooltip}>{item.label}</span>
            </button>
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
