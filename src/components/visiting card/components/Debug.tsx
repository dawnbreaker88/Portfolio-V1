import { useState } from 'react'
import { lean, pull, springs, time } from '../motion'
import { useCard } from '../useCardMachine'

const named = ['hand', 'travel', 'home', 'turn', 'tilt', 'press', 'nudge'] as const

/** ?debug=1 — every number that decides how it feels, live. */
export function Debug() {
  const { card, state, layout } = useCard()
  const [, bump] = useState(0)
  const redraw = () => bump((n) => n + 1)

  const spring = (name: (typeof named)[number], key: 'stiffness' | 'damping', min: number, max: number) => (
    <label key={`${name}-${key}`} className="dbg-row">
      <span>{name}.{key[0]}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={key === 'stiffness' ? 2 : 0.5}
        value={springs[name][key]}
        onChange={(e) => {
          springs[name][key] = Number(e.target.value)
          redraw()
        }}
      />
      <b>{springs[name][key]}</b>
    </label>
  )

  return (
    <div className="dbg">
      <p className="dbg-title">
        {state} · {Math.round(Math.abs(card.v.travel.get()))}px · {Math.round(Math.abs(card.v.travel.getVelocity()))}px/s
      </p>
      <p className="dbg-title">
        clear {Math.round(layout.Q)} · open past {Math.round(layout.U1)} · shown at {Math.round(time.signature * 10) / 10}s
      </p>
      {named.map((n) => spring(n, 'stiffness', 10, 600))}
      {named.map((n) => spring(n, 'damping', 2, 60))}
      <label className="dbg-row">
        <span>tilt</span>
        <input type="range" min={0} max={16} step={0.5} value={lean.tilt} onChange={(e) => { lean.tilt = Number(e.target.value); redraw() }} />
        <b>{lean.tilt}</b>
      </label>
      <label className="dbg-row">
        <span>threshold</span>
        <input type="range" min={0.1} max={0.8} step={0.01} value={pull.threshold} onChange={(e) => { pull.threshold = Number(e.target.value); card.resize(); redraw() }} />
        <b>{pull.threshold.toFixed(2)}</b>
      </label>
      <label className="dbg-row">
        <span>flick</span>
        <input type="range" min={100} max={1600} step={20} value={pull.flick} onChange={(e) => { pull.flick = Number(e.target.value); redraw() }} />
        <b>{pull.flick}</b>
      </label>
    </div>
  )
}
