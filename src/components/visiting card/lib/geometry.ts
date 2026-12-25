// Every shape on the wallet is drawn from the layout, so it fits any screen and can be stitched.

export interface Notch {
  cx: number
  width: number
  depth: number
}

export const pocketNotch = (walletW: number): Notch => ({ cx: walletW / 2, width: walletW * 0.34, depth: walletW * 0.05 })

/** The front pocket, with the thumb notch cut from its top edge. */
export function pocketPath(w: number, h: number, n: Notch, r = 13): string {
  const nl = n.cx - n.width / 2
  const nr = n.cx + n.width / 2
  const top = 0
  return [
    `M0 ${top + r}`,
    `Q0 ${top} ${r} ${top}`,
    `L${nl.toFixed(2)} ${top}`,
    `C${(nl + n.width * 0.17).toFixed(2)} ${top} ${(n.cx - n.width * 0.3).toFixed(2)} ${(top + n.depth).toFixed(2)} ${n.cx.toFixed(2)} ${(top + n.depth).toFixed(2)}`,
    `C${(n.cx + n.width * 0.3).toFixed(2)} ${(top + n.depth).toFixed(2)} ${(nr - n.width * 0.17).toFixed(2)} ${top} ${nr.toFixed(2)} ${top}`,
    `L${(w - r).toFixed(2)} ${top}`,
    `Q${w} ${top} ${w} ${top + r}`,
    `L${w} ${h - r}`,
    `Q${w} ${h} ${w - r} ${h}`,
    `L${r} ${h}`,
    `Q0 ${h} 0 ${h - r}`,
    'Z',
  ].join(' ')
}

/** The top edge alone, for the lit cut edge and the stitch line that follows it. */
export function pocketTopEdge(w: number, n: Notch, inset = 0): [number, number][] {
  const pts: [number, number][] = []
  const nl = n.cx - n.width / 2
  const nr = n.cx + n.width / 2
  for (let x = 0; x <= nl; x += 6) pts.push([x, inset])
  const steps = 22
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    const x = nl + (nr - nl) * t
    const dip = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.18) / 0.64))) ** 1.6
    pts.push([x, inset + n.depth * dip])
  }
  for (let x = nr; x <= w; x += 6) pts.push([x, inset])
  return pts
}

const mulberry = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/** A line of stitching: slightly uneven stitches, each a short dash, walking by length along the line. */
export function stitchLine(points: [number, number][], opts: { len?: number; gap?: number; seed?: number } = {}): string {
  const { len = 4.4, gap = 3.8, seed = 7 } = opts
  const rand = mulberry(seed)
  const at: number[] = []
  let total = 0
  for (let i = 1; i < points.length; i++) {
    at.push(total)
    total += Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1])
  }
  const point = (s: number): [number, number] => {
    let i = 1
    while (i < points.length - 1 && at[i]! <= s) i++
    const a = points[i - 1]!
    const b = points[i]!
    const segLen = Math.hypot(b[0] - a[0], b[1] - a[1])
    const t = segLen > 0 ? Math.min(1, Math.max(0, (s - at[i - 1]!) / segLen)) : 0
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  const out: string[] = []
  let s = 0
  let drawing = true
  while (s < total - 0.05) {
    const span = drawing ? len * (0.7 + rand() * 0.62) : gap * (0.8 + rand() * 0.7)
    const end = Math.min(s + span, total)
    if (drawing) {
      const p = point(s)
      const q = point(end)
      const wob = (rand() - 0.5) * 0.5
      // Thread lies at a slight angle to the seam, and the light catches one side of it.
      const tilt = ((end - s) / Math.max(0.001, total)) * 2.2 + (rand() - 0.5) * 0.9
      out.push(
        `M${(p[0] + wob).toFixed(2)} ${(p[1] + wob).toFixed(2)}L${(q[0] + wob + tilt).toFixed(2)} ${(q[1] + wob + tilt * 0.4).toFixed(2)}`,
      )
    }
    s = end
    drawing = !drawing
  }
  return out.join(' ')
}

/** A rounded rectangle as points, for stitching around a panel. */
export function roundRectPoints(w: number, h: number, r: number, inset = 0): [number, number][] {
  const x0 = inset
  const y0 = inset
  const x1 = w - inset
  const y1 = h - inset
  const pts: [number, number][] = []
  const arc = (cx: number, cy: number, from: number, to: number) => {
    for (let i = 0; i <= 8; i++) {
      const a = from + ((to - from) * i) / 8
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
    }
  }
  pts.push([x0 + r, y0])
  pts.push([x1 - r, y0])
  arc(x1 - r, y0 + r, -Math.PI / 2, 0)
  pts.push([x1, y1 - r])
  arc(x1 - r, y1 - r, 0, Math.PI / 2)
  pts.push([x0 + r, y1])
  arc(x0 + r, y1 - r, Math.PI / 2, Math.PI)
  pts.push([x0, y0 + r])
  arc(x0 + r, y0 + r, Math.PI, Math.PI * 1.5)
  pts.push([x0 + r, y0])
  return pts
}
