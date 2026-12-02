'use client'

import React, { useEffect, useState } from 'react'
import styles from './LiquidDock.module.css'

export type LiquidDockItem = { id: string; label: string; icon: React.ReactNode; divider?: boolean }

// Displacement maps (grayscale). R drives x, G drives y. Edges sample inward, the middle stays still,
// so only the rim of the glass bends what is behind it.
const mapX = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="0.2" stop-color="#808080"/><stop offset="0.8" stop-color="#808080"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/></svg>`
)}`
const mapY = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.06" stop-color="#808080"/><stop offset="0.94" stop-color="#808080"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/></svg>`
)}`

function RefractFilter({ id, scale, blur }: { id: string; scale: number; blur: number }) {
  return (
    <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feImage href={mapX} preserveAspectRatio="none" result="ix" />
      <feColorMatrix in="ix" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1" result="rx" />
      <feImage href={mapY} preserveAspectRatio="none" result="iy" />
      <feColorMatrix in="iy" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1" result="ry" />
      <feComposite in="rx" in2="ry" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="map" />
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
      <feDisplacementMap in="soft" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  )
}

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
  // SVG backdrop refraction only works in Chromium. Safari and Firefox keep the plain blur.
  const [refract, setRefract] = useState(false)
  useEffect(() => {
    setRefract(/Chrome\//.test(navigator.userAgent) && !/CriOS|FxiOS/.test(navigator.userAgent))
  }, [])

  return (
    <div className={styles.root} data-level={level} data-refract={refract ? 'on' : 'off'}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <defs>
          <RefractFilter id="dock-refract-medium" scale={16} blur={7} />
          <RefractFilter id="dock-refract-strong" scale={30} blur={4} />
        </defs>
      </svg>
      <span className={styles.glow} aria-hidden="true" />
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
