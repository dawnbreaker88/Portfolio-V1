import { useTransform, type MotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { lean, small } from '../motion'
import { clamp, freedom, pose } from '../path'
import { useCard } from '../useCardMachine'
import { CardBack } from './CardBack'
import { CardFront } from './CardFront'

interface Flight {
  x: number
  y: number
  k: number
  roll: number
  tiltX: number
  tiltY: number
  angle: number
  lift: number
  free: number
  z: number
}

/** Where the card is, in one place, so its shadow can never drift from it. */
function useFlight(): MotionValue<Flight> {
  const { card } = useCard()
  const { v } = card
  return useTransform((): Flight => {
    v.size.get()
    const L = card.get().layout
    const q = v.travel.get()
    const hx = v.handX.get()
    const hy = v.handY.get()
    const turn = v.turn.get()
    const tiltX = v.tiltX.get()
    const tiltY = v.tiltY.get()
    const breath = v.breath.get()
    const press = v.press.get()

    const p = pose(L, q)
    const free = freedom(L, Math.abs(q))
    const front = card.faceUp()
    const angle = front + (turn - front) * free
    const lift = Math.abs(Math.sin((angle * Math.PI) / 180))

    // In the pocket the leather holds it, so it leans about the lip. In the hand it swings from the fingers.
    const held = clamp(hx * 0.0125, -1, 1) * lean.inPocket * Math.min(1, Math.abs(q) / 40)
    const loose = clamp(hx * 0.02, -1, 1) * lean.inHand
    const roll = held + (loose - held) * free
    const pivot = Math.sin((held * Math.PI) / 180) * (L.lip + p.drop - p.y) * (1 - free)

    return {
      x: hx * free + v.lagX.get() + pivot,
      y: p.y - L.yOpen + hy * free + v.lagY.get() - press * small.rise * (1 - free) - breath * small.breath * free - lift * small.turnLift,
      k: p.k * (1 + lift * small.turnGrow),
      roll,
      tiltX: tiltX * free,
      tiltY: tiltY * free,
      angle,
      lift,
      free,
      z: q >= L.E ? 9 : 5,
    }
  })
}

export function Card({ innerRef }: { innerRef?: React.Ref<HTMLDivElement> }) {
  const { card } = useCard()
  const flight = useFlight()

  const transform = useTransform(flight, (f) => {
    return (
      `translate3d(${f.x.toFixed(3)}px,${f.y.toFixed(3)}px,0) rotate(${f.roll.toFixed(3)}deg) scale(${f.k.toFixed(5)}) ` +
      `perspective(1600px) rotateX(${f.tiltX.toFixed(3)}deg) rotateY(${(f.angle + f.tiltY).toFixed(3)}deg)`
    )
  })
  const zIndex = useTransform(flight, (f) => f.z)

  const state = card.get().state
  return (
    <m.div ref={innerRef} className="card" data-grab style={{ transform, zIndex }} role="group" aria-label="Visiting card" tabIndex={-1} onClick={card.finishWriting}>
      <div className="card-edge" aria-hidden="true">
        {[-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((z) => (
          <span key={z} className="edge-slice" style={{ transform: `translateZ(${z}px)` }} />
        ))}
      </div>
      <div className="face front">
        <CardFront live={state === 'open'} />
      </div>
      <div className="face back">
        <CardBack live={state === 'flipped'} />
      </div>
    </m.div>
  )
}

/** The card's shadow on the leather, thrown away from the lamp. */
export function CardShadow() {
  const { card } = useCard()
  const { v } = card
  const flight = useFlight()
  const transform = useTransform(flight, (f) => {
    const spread = 1 + f.free * 0.06
    return `translate3d(${(f.x + 9 * spread).toFixed(2)}px,${(f.y + 15 * spread).toFixed(2)}px,0) scale(${(f.k * spread).toFixed(4)}) rotate(${(f.roll * 0.6).toFixed(2)}deg)`
  })
  const opacity = useTransform(() => {
    v.size.get()
    const L = card.get().layout
    return clamp((Math.abs(v.travel.get()) - L.E * 0.55) / (L.Q * 0.4), 0, 1) * 0.85
  })
  return <m.div className="card-shadow" style={{ transform, opacity }} aria-hidden="true" />
}
