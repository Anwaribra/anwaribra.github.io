'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './LiquidDock.module.css'

export type LiquidDockItem = { id: string; label: string; icon: React.ReactNode; divider?: boolean }

const GAP = 38 // px between the floating desktop pebbles and the content column
const SIDE_WIDTH = 40 // fixed pebble width in desktop side mode
const MIN_VIEWPORT = 1024 // below this the dock floats horizontally at the bottom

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
  const [mode, setMode] = useState<'side' | 'bottom'>('bottom')
  const [ready, setReady] = useState(false)

  // Place the dock from the real content column, not from a viewport formula.
  // It only goes on the side when there is room for it left of the column; otherwise it is the bottom two-piece dock.
  useIsoLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    let raf = 0
    const place = () => {
      const col = document.querySelector('main')
      const colLeft = col ? col.getBoundingClientRect().left : window.innerWidth / 2 - 312
      const left = Math.round(colLeft - SIDE_WIDTH - GAP)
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

  const primaryItems = items.filter((item) => !item.divider)
  const detachedItems = items.filter((item) => item.divider)

  const renderItem = (item: LiquidDockItem, detached: boolean) => (
    <button
      key={item.id}
      type="button"
      data-magnetic={detached || mode === 'side' ? '' : undefined}
      aria-label={item.label}
      onClick={(e) => {
        onSelect(item.id)
        if (e.detail > 0) e.currentTarget.blur()
      }}
      className={`${styles.item} ${detached ? styles.detached : styles.capsuleItem}`}
    >
      <span className={styles.icon} aria-hidden="true">{item.icon}</span>
      <span className={styles.tooltip}>{item.label}</span>
    </button>
  )

  return (
    <div ref={rootRef} className={styles.root} data-level={level} data-mode={mode} data-ready={ready ? '1' : '0'}>
      <div className={styles.dock} role="group" aria-label={label}>
        <div
          className={styles.capsule}
          data-magnetic={mode === 'bottom' ? '' : undefined}
        >
          {primaryItems.map((item) => renderItem(item, false))}
        </div>
        {detachedItems.map((item) => renderItem(item, true))}
      </div>
    </div>
  )
}
