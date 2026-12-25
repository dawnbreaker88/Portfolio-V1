import { useCallback, useEffect, useRef, useState } from 'react'
import { useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { time } from '../motion'
import { clamp } from '../path'
import { useCard } from '../useCardMachine'
import { HEIGHT, WIDTH, placeholder, type SigStroke } from '../assets/signature'

interface Sig {
  w: number
  h: number
  strokes: SigStroke[]
  glyphs?: boolean
}

/**
 * The signature is the hero: matte ink first, then natural letterpress embossing into the cotton stock.
 * Uses the Lastoria Bold glyph mask from signature.ts by default, or a dropped /signature.svg.
 */
function useSignature(): Sig {
  const [sig, setSig] = useState<Sig>({ w: WIDTH, h: HEIGHT, strokes: placeholder, glyphs: true })
  useEffect(() => {
    let live = true
    fetch('/signature.svg')
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('no file'))))
      .then((text) => {
        if (!live) return
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
        const svg = doc.querySelector('svg')
        if (!svg) return
        const vb = (svg.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number)
        const paths = [...doc.querySelectorAll('path')].map((p) => p.getAttribute('d') ?? '').filter(Boolean)
        if (!paths.length) return
        setSig({
          w: vb.length === 4 ? vb[2]! : Number(svg.getAttribute('width')) || 1000,
          h: vb.length === 4 ? vb[3]! : Number(svg.getAttribute('height')) || HEIGHT,
          strokes: paths.map((d, i) => ({ d, w: 4, t0: i / paths.length, t1: (i + 0.94) / paths.length })),
          glyphs: false,
        })
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return sig
}

function Stroke({ s, ink, stamp }: { s: SigStroke; ink: ReturnType<typeof useCard>['card']['v']['ink']; stamp: ReturnType<typeof useCard>['card']['v']['stamp'] }) {
  const offset = useTransform(() => 1 - clamp((ink.get() - s.t0) / Math.max(0.0001, s.t1 - s.t0), 0, 1))
  const shown = useTransform(() => (ink.get() > s.t0 ? 1 : 0))
  const highlight = useTransform(() => stamp.get() * 0.85)
  const recess = useTransform(() => stamp.get() * 0.14)
  const stroke = { d: s.d, fill: 'none', strokeWidth: s.w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: '1 1' }
  return (
    <>
      <m.path {...stroke} stroke="#000" opacity={recess} strokeDashoffset={offset} transform="translate(-0.7 -0.85)" />
      <m.path {...stroke} stroke="#fff" opacity={highlight} strokeDashoffset={offset} transform="translate(0.75 1.15)" />
      <m.path {...stroke} stroke="#151515" strokeDashoffset={offset} opacity={shown} />
    </>
  )
}

export function Signature() {
  const { card } = useCard()
  const { v } = card
  const sig = useSignature()
  const host = useRef<HTMLDivElement>(null)
  const hold = useRef<number | null>(null)

  const highlight = useTransform(() => v.stamp.get() * 0.85)
  const recess = useTransform(() => v.stamp.get() * 0.14)

  const down = useCallback(() => {
    hold.current = window.setTimeout(() => card.rewrite(), time.hold * 1000)
  }, [card])
  const up = useCallback(() => {
    if (hold.current) window.clearTimeout(hold.current)
    hold.current = null
  }, [])
  useEffect(() => up, [up])

  return (
    <div
      className="sig"
      ref={host}
      role="img"
      aria-label="Signature"
      onPointerDown={down}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
    >
      <svg viewBox={`0 0 ${sig.w} ${sig.h}`} preserveAspectRatio="xMinYMid meet" aria-hidden="true">
        <defs>
          <mask id="sig-ink" maskUnits="userSpaceOnUse" x="0" y="0" width={sig.w} height={sig.h}>
            {sig.strokes.map((s, i) => (
              <StrokeMask key={i} s={s} ink={v.ink} />
            ))}
          </mask>
          {sig.glyphs && (
            <clipPath id="sig-glyphs">
              {sig.strokes.map((s, i) => (
                <path key={i} d={s.d} />
              ))}
            </clipPath>
          )}
        </defs>
        {sig.glyphs ? (
          <>
            {/* Natural letterpress embossing: soft top-left recessed shadow + bottom-right paper highlight */}
            <m.g transform="translate(-0.75 -0.9)" style={{ opacity: recess }} mask="url(#sig-ink)">
              {sig.strokes.map((s, i) => (
                <path key={i} d={s.d} fill="#000" />
              ))}
            </m.g>
            <m.g transform="translate(0.75 1.15)" style={{ opacity: highlight }} mask="url(#sig-ink)">
              {sig.strokes.map((s, i) => (
                <path key={i} d={s.d} fill="#fff" />
              ))}
            </m.g>
            <g clipPath="url(#sig-glyphs)" mask="url(#sig-ink)">
              <rect x="0" y="0" width={sig.w} height={sig.h} fill="#151515" />
            </g>
          </>
        ) : (
          <g>
            {sig.strokes.map((s, i) => (
              <Stroke key={i} s={s} ink={v.ink} stamp={v.stamp} />
            ))}
          </g>
        )}
      </svg>
    </div>
  )
}

function StrokeMask({ s, ink }: { s: SigStroke; ink: ReturnType<typeof useCard>['card']['v']['ink'] }) {
  const offset = useTransform(() => 1 - clamp((ink.get() - s.t0) / Math.max(0.0001, s.t1 - s.t0), 0, 1))
  const shown = useTransform(() => (ink.get() > s.t0 ? 1 : 0))
  return (
    <m.path
      d={s.d}
      fill="none"
      stroke="#fff"
      strokeWidth={s.w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={offset}
      opacity={shown}
    />
  )
}
