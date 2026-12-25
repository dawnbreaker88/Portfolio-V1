import { useMemo } from 'react'
import { useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { lean, small, springs } from '../motion'
import { freedom, pose } from '../path'
import { useCard } from '../useCardMachine'
import { pocketNotch, pocketPath, pocketTopEdge, roundRectPoints, stitchLine } from '../lib/geometry'

/** 0 while the card is in the pocket, 1 when it is in front of you and the wallet is out of focus. */
function useSoftness() {
  const { card } = useCard()
  const { v } = card
  return useTransform((): number => {
    v.size.get()
    const L = card.get().layout
    const q = Math.abs(v.travel.get())
    const t = Math.min(1, Math.max(0, (q - L.E) / (L.Q - L.E)))
    return t * t * (3 - 2 * t)
  })
}

/** Both halves move together but can't share a parent: the card has to get between them. */
function useWalletMove() {
  const { card } = useCard()
  const { v } = card
  return useTransform(() => {
    v.size.get()
    const L = card.get().layout
    const drop = pose(L, v.travel.get()).drop + v.weight.get()
    const squeeze = 1 - small.squeeze * v.press.get() * (1 - freedom(L, Math.abs(v.travel.get())))
    return `translate3d(0,${drop.toFixed(3)}px,0) scale(${squeeze.toFixed(5)})`
  })
}

/** The wallet's shadow on the floor. It travels with the leather and fades as the card comes forward. */
export function WalletShadow() {
  const { card } = useCard()
  const { v } = card
  const softness = useSoftness()
  const transform = useTransform(() => {
    v.size.get()
    const drop = pose(card.get().layout, v.travel.get()).drop + v.weight.get()
    return `translate3d(0,${drop.toFixed(3)}px,0)`
  })
  const opacity = useTransform(() => 1 - softness.get() * 0.75)
  return <m.div className="wallet-shadow" style={{ transform, opacity }} aria-hidden="true" />
}

export function WalletBack({ soft = false }: { soft?: boolean }) {
  const { card } = useCard()
  const move = useWalletMove()
  const L = card.get().layout
  const w = L.walletW
  const h = L.yb - L.panelTop
  const stitches = useMemo(() => {
    const pts = roundRectPoints(w, h, 15, 9)
    return { light: stitchLine(pts, { seed: 3 }), dark: stitchLine(pts, { seed: 3 }) }
  }, [w, h])
  return (
    <m.div className={`wallet wallet-back${soft ? ' soft' : ''}`} style={{ transform: move }} aria-hidden={soft}>
      <div className="leather panel" />
      {!soft && <div className="lining" aria-hidden="true" />}
      <svg className="stitch" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={stitches.dark} transform="translate(0.5 0.7)" />
        <path d={stitches.light} />
      </svg>
    </m.div>
  )
}

export function WalletFront({ soft = false }: { soft?: boolean }) {
  const { card } = useCard()
  const { v } = card
  const move = useWalletMove()
  const L = card.get().layout
  const w = L.walletW
  const h = L.yb - L.lip
  const notch = useMemo(() => pocketNotch(w), [w])
  const shape = useMemo(() => pocketPath(w, h, notch), [w, h, notch])

  // The leather leans out from its bottom seam while the card slides through, and springs back.
  const strain = useTransform((): number => {
    v.size.get()
    const q = Math.abs(v.travel.get())
    return q > 6 && q < L.E - 2 ? 1 : 0
  })
  const flex = useSpring(strain, springs.press)
  // Leather bows towards you while the card presses through it. Without perspective this is only a squash.
  const transform = useTransform(() => `perspective(760px) rotateX(${(lean.pocket * flex.get()).toFixed(3)}deg)`)

  const rim = useMemo(() => {
    const pts: [number, number][] = []
    for (let y = 9; y <= h - 9; y += 8) pts.push([9, y])
    for (let x = 9; x <= w - 9; x += 8) pts.push([x, h - 9])
    for (let y = h - 9; y >= 9; y -= 8) pts.push([w - 9, y])
    return stitchLine(pts, { seed: 23 })
  }, [w, h])

  const iron = useMemo(() => {
    const inset = 1.2
    const pts = pocketTopEdge(w, { cx: notch.cx, width: notch.width - inset * 2, depth: notch.depth - inset }, inset)
    return stitchLine(pts, { seed: 11 })
  }, [w, notch])

  return (
    <m.div className={`wallet wallet-front${soft ? ' soft' : ''}`} style={{ transform: move }} aria-hidden={soft}>
      <m.div className="pocket-flex" style={{ transform }}>
        <div className="leather pocket" style={{ clipPath: `path("${shape}")` }} />
        <svg className="stitch" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path d={iron} transform="translate(0.5 0.9)" className="stitch-dark" />
          <path d={iron} className="stitch-light" />
          <path d={shape} className="pocket-edge" fill="none" strokeWidth="1.4" />
          <path d={rim} transform="translate(0.5 0.9)" className="stitch-dark" />
          <path d={rim} className="stitch-light" />
        </svg>
        <svg className="stitch" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path d={edgePath(w, notch)} strokeWidth="1.6" className="pocket-lip-light" fill="none" />
        </svg>
      </m.div>
    </m.div>
  )
}

function edgePath(w: number, n: ReturnType<typeof pocketNotch>) {
  const pts = pocketTopEdge(w, n, 9)
  return 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')
}
