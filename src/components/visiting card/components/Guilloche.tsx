import { useMemo } from 'react'

/**
 * Generates interwoven sinusoidal rosette rings inspired by engraved banknotes and stationery.
 * Purely decorative, ultra-low contrast, and pointer-events: none.
 */
function buildRosette(cx: number, cy: number, baseR: number, amp: number, petals: number, rings: number): string[] {
  const paths: string[] = []
  const steps = 240
  for (let r = 0; r < rings; r++) {
    const phase = (r / rings) * Math.PI * 2
    const radius = baseR + (r - (rings - 1) / 2) * (amp * 0.55)
    let d = ''
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2
      const rad = radius + amp * Math.sin(petals * t + phase)
      const x = cx + rad * Math.cos(t)
      const y = cy + rad * Math.sin(t)
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    }
    paths.push(d + 'Z')
  }
  return paths
}

/** Delicate outer wave border around the perimeter of the card. */
function buildWaveBorder(w: number, h: number, inset: number, amp: number, wavesX: number, wavesY: number): string[] {
  const paths: string[] = []
  for (const phase of [0, Math.PI]) {
    let d = ''
    const x0 = inset
    const x1 = w - inset
    const y0 = inset
    const y1 = h - inset
    const segsX = wavesX * 8
    const segsY = wavesY * 8

    for (let i = 0; i <= segsX; i++) {
      const u = i / segsX
      const x = x0 + (x1 - x0) * u
      const y = y0 + Math.sin(u * wavesX * Math.PI * 2 + phase) * amp
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    }
    for (let i = 1; i <= segsY; i++) {
      const u = i / segsY
      const x = x1 + Math.sin(u * wavesY * Math.PI * 2 + phase) * amp
      const y = y0 + (y1 - y0) * u
      d += `L${x.toFixed(2)} ${y.toFixed(2)}`
    }
    for (let i = 1; i <= segsX; i++) {
      const u = i / segsX
      const x = x1 - (x1 - x0) * u
      const y = y1 - Math.sin(u * wavesX * Math.PI * 2 + phase) * amp
      d += `L${x.toFixed(2)} ${y.toFixed(2)}`
    }
    for (let i = 1; i < segsY; i++) {
      const u = i / segsY
      const x = x0 - Math.sin(u * wavesY * Math.PI * 2 + phase) * amp
      const y = y1 - (y1 - y0) * u
      d += `L${x.toFixed(2)} ${y.toFixed(2)}`
    }
    paths.push(d + 'Z')
  }
  return paths
}

export function Guilloche({ variant }: { variant: 'front' | 'back' }) {
  const { rosette, inner, border } = useMemo(() => {
    const cy = variant === 'front' ? 242 : 228
    return {
      rosette: buildRosette(170, cy, 56, 8, 18, 6),
      inner: buildRosette(170, cy, 28, 4.5, 12, 4),
      border: buildWaveBorder(340, 539, 13, 1.5, 22, 36),
    }
  }, [variant])

  return (
    <svg className="guilloche" viewBox="0 0 340 539" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="9.5" y="9.5" width="321" height="520" rx="12" fill="none" stroke="rgba(21,21,21,0.12)" strokeWidth="0.75" />
      <g fill="none" stroke="rgba(21,21,21,0.13)" strokeWidth="0.65">
        {border.map((d, i) => (
          <path key={`b${i}`} d={d} />
        ))}
      </g>
      <g fill="none" stroke="rgba(21,21,21,0.16)" strokeWidth="0.7">
        {rosette.map((d, i) => (
          <path key={`r${i}`} d={d} />
        ))}
      </g>
      <g fill="none" stroke="rgba(21,21,21,0.13)" strokeWidth="0.6">
        {inner.map((d, i) => (
          <path key={`n${i}`} d={d} />
        ))}
      </g>
      {variant === 'front' && (
        <circle cx="170" cy="242" r="8" fill="none" stroke="rgba(21,21,21,0.14)" strokeWidth="0.7" />
      )}
    </svg>
  )
}
