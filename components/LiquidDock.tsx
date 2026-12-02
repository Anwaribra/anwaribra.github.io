'use client'

import React from 'react'
import styles from './LiquidDock.module.css'

export type LiquidDockItem = { id: string; label: string; icon: React.ReactNode; divider?: boolean }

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
  return (
    <div className={styles.root} data-level={level}>
      <div className={styles.dock} role="group" aria-label={label}>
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
