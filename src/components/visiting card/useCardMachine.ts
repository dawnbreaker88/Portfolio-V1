import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import { animate, motionValue, type AnimationPlaybackControls, type MotionValue } from 'motion/react'
import { card as defaultConfig, type CardConfig } from './card.config'
import { ease, lean, pull, small, springs, time, type Spring } from './motion'
import { clamp, freedom, layout, pose, type Layout } from './path'
import { buzz, sound } from './lib/sound'

// ---------- states ----------------------------------------------------------

export type State = 'loading' | 'closed' | 'dragging' | 'extracting' | 'open' | 'flipped' | 'returning'
export type Signal =
  | 'ready' | 'readyOut' | 'take' | 'grab' | 'letOut' | 'letIn' | 'landFront' | 'landBack' | 'turn' | 'back' | 'home'

/** The whole machine. A signal that isn't listed for a state is ignored there. */
export const table: Record<State, Partial<Record<Signal, State>>> = {
  loading: { ready: 'closed', readyOut: 'open' },
  closed: { take: 'extracting', grab: 'dragging' },
  dragging: { letOut: 'extracting', letIn: 'returning' },
  extracting: { grab: 'dragging', landFront: 'open', landBack: 'flipped', back: 'returning' },
  open: { grab: 'dragging', turn: 'flipped', back: 'returning' },
  flipped: { grab: 'dragging', turn: 'open', back: 'returning' },
  returning: { grab: 'dragging', take: 'extracting', home: 'closed' },
}

export interface Snapshot {
  state: State
  layout: Layout
  /** The name, line and links have been revealed. They stay revealed. */
  told: boolean
  reduced: boolean
}

interface Finger {
  id: number
  touch: boolean
  x0: number
  y0: number
  x: number
  y: number
  mode: 'wait' | 'pull' | 'turn' | 'swipe'
  from: 'in' | 'out'
  /** Values at the moment of taking hold. */
  p0: number
  q0: number
  hx0: number
  cy0: number
  turn0: number
  trail: { t: number; x: number; y: number }[]
}

type Num = MotionValue<number>

// ---------- the card --------------------------------------------------------

export function createCard() {
  const isBrowser = typeof window !== 'undefined'
  const motionQuery = isBrowser ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
  let snap: Snapshot = {
    state: 'loading',
    layout: layout(1024, 768),
    told: false,
    reduced: false,
  }
  const listeners = new Set<() => void>()
  const update = (part: Partial<Snapshot>) => {
    snap = { ...snap, ...part }
    listeners.forEach((l) => l())
  }

  const v = {
    /** px along the path: 0 in the pocket, layout.Q in front of you. */
    travel: motionValue(0),
    /** Degrees. Even half turns show the front. */
    turn: motionValue(0),
    tiltX: motionValue(0),
    tiltY: motionValue(0),
    /** px away from the path, where a finger is holding the card. */
    handX: motionValue(0),
    handY: motionValue(0),
    /** Whatever is left over when a finger takes hold, so the card never jumps. Springs to zero. */
    lagX: motionValue(0),
    lagY: motionValue(0),
    press: motionValue(0),
    /** px. The wallet's own weight, for the drop on arrival and the knock on landing. */
    weight: motionValue(0),
    light: motionValue(0),
    ink: motionValue(0),
    inkAlpha: motionValue(1),
    stamp: motionValue(0),
    breath: motionValue(0),
    veil: motionValue(0),
    /** Bumped on resize so everything derived is worked out again. */
    size: motionValue(0),
  }

  const spring = (value: Num, to: number, s: Spring, velocity?: number, onComplete?: () => void) =>
    animate(value, to, {
      type: 'spring',
      stiffness: s.stiffness,
      damping: s.damping,
      mass: s.mass,
      restDelta: value === v.press ? 0.001 : 0.02,
      restSpeed: value === v.press ? 0.01 : 0.6,
      ...(velocity === undefined ? {} : { velocity }),
      ...(onComplete ? { onComplete } : {}),
    })

  let finger: Finger | null = null
  let touched = false
  let homing = false
  let landed = true
  let turnTo = 0
  /** The full turn that counts as face up on the way home. */
  let faceUp = 0
  let writing: AnimationPlaybackControls | null = null
  let nudging = false

  const send = (signal: Signal) => {
    const to = table[snap.state][signal]
    if (!to) return false
    const from = snap.state
    update({ state: to })
    enter(to, from)
    return true
  }

  function enter(to: State, from: State) {
    if (to === 'open' || to === 'flipped') {
      if (from === 'extracting' || from === 'loading') breathe()
      if (to === 'open') write()
    }
    if (to === 'closed') {
      v.breath.jump(0)
      v.turn.jump(0)
      v.tiltX.jump(0)
      v.tiltY.jump(0)
      turnTo = faceUp = 0
    }
  }

  // ---------- journeys ------------------------------------------------------

  /** Sends the card out or home from wherever it is, at whatever speed it already has. */
  const fly = (to: 'out' | 'home', velocity?: number) => {
    const { E, Q } = snap.layout
    const q = v.travel.get()
    nudging = false
    if (to === 'out') {
      landed = false
      const close = q > E + (Q - E) * 0.5
      spring(v.travel, Q, close ? springs.hand : springs.travel, velocity)
    } else {
      landed = q <= 0
      homing = q <= pull.homeFrom
      spring(v.travel, 0, homing ? springs.home : springs.travel, velocity, arriveHome)
      // Face up by the time it reaches the leather.
      faceUp = 360 * Math.round((turnTo - 1) / 360)
      if (turnTo !== faceUp || v.turn.get() !== faceUp) {
        turnTo = faceUp
        spring(v.turn, turnTo, springs.turn)
      }
    }
    spring(v.handX, 0, springs.hand)
    spring(v.handY, 0, springs.hand)
    spring(v.press, 0, springs.press)
  }

  const arriveHome = () => {
    if (snap.state === 'returning') send('home')
  }

  v.travel.on('change', (q) => {
    const { E, Q } = snap.layout
    const before = v.travel.getPrevious() ?? q
    const state = snap.state
    if (state === 'extracting' && q >= Q * 0.985) {
      send(Math.abs(Math.round(turnTo / 180)) % 2 ? 'landBack' : 'landFront')
    }
    if (state === 'returning') {
      if (!homing && q <= pull.homeFrom) {
        homing = true
        spring(v.travel, 0, springs.home, v.travel.getVelocity(), arriveHome)
      }
      if (!landed && q <= 0) {
        landed = true
        knock(Math.abs(v.travel.getVelocity()))
      }
    }
    if (state === 'dragging' && q <= 0 && before > 0) knock(Math.abs(v.travel.getVelocity()))
    // Clear of the leather: the grip lets go.
    if (before < E && q >= E && (state === 'dragging' || state === 'extracting')) {
      spring(v.press, 0, springs.press)
      sound.release()
      buzz(8)
    }
    if (q > 0 && q < E && state !== 'closed' && !nudging) sound.friction(Math.abs(v.travel.getVelocity()), q / E)
  })

  /** The card meets the bottom of the pocket. The wallet takes the hit. */
  const knock = (speed: number) => {
    const force = clamp(speed / 1400, 0.15, 1)
    spring(v.weight, 0, springs.home, 90 * force)
    sound.land(force)
    buzz(12)
  }

  const breathe = () => {
    if (snap.reduced) return
    animate(v.breath, [0, 1], {
      duration: small.breathTime / 2,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'mirror',
    })
  }

  // ---------- signature -----------------------------------------------------

  const write = () => {
    if (writing || v.ink.get() >= 1) return
    if (snap.reduced) {
      v.ink.jump(1)
      v.stamp.jump(1)
      update({ told: true })
      return
    }
    writing = animate(v.ink, 1, {
      duration: time.signature * (1 - v.ink.get()),
      ease: 'linear',
      onComplete: () => {
        writing = null
        animate(v.stamp, 1, { duration: time.stamp, ease })
      },
    })
  }
  v.ink.on('change', (p) => {
    if (p >= time.textFrom && !snap.told) update({ told: true })
  })
  /** Tap the card, turn it or put it away, and the signature is simply done. */
  const finishWriting = () => writing?.complete()

  const rewrite = () => {
    if (writing || snap.reduced || snap.state !== 'open') return
    animate(v.stamp, 0, { duration: 0.2, ease })
    animate(v.inkAlpha, 0, {
      duration: 0.2,
      ease,
      onComplete: () => {
        v.ink.jump(0)
        v.stamp.jump(0)
        v.inkAlpha.jump(1)
        write()
      },
    })
  }

  // ---------- arrival and invitation ----------------------------------------

  const ready = (again: boolean) => {
    if (snap.state !== 'loading') return
    const duration = snap.reduced ? time.fade : again ? time.arrivalAgain : time.arrival
    animate(v.light, 1, { duration, ease: snap.reduced ? 'linear' : [0.45, 0.05, 0.35, 1] })
    if (snap.reduced) {
      v.travel.jump(snap.layout.Q)
      send('readyOut')
      return
    }
    v.weight.jump(-3)
    animate(v.weight, 0, {
      type: 'spring', stiffness: springs.home.stiffness, damping: springs.home.damping, mass: 1, delay: duration * 0.55,
    })
    send('ready')
  }

  const invite = () => {
    if (touched || snap.reduced || snap.state !== 'closed' || document.hidden) return
    nudging = true
    spring(v.travel, small.nudge, springs.nudge, undefined, () => {
      if (nudging && snap.state === 'closed') spring(v.travel, 0, springs.home, undefined, () => (nudging = false))
    })
  }

  /** Reduced motion: a short dip to black, and the change happens while it is dark. */
  const swap = (change: () => void) => {
    animate(v.veil, 1, {
      duration: time.fade,
      ease,
      onComplete: () => {
        change()
        animate(v.veil, 0, { duration: time.fade, ease })
      },
    })
  }

  // ---------- what you can do -----------------------------------------------

  const take = () => {
    touched = true
    if (!send('take')) return
    if (snap.reduced) swap(() => (v.travel.jump(snap.layout.Q), send('landFront')))
    else fly('out')
  }

  const putBack = () => {
    if (finger || !send('back')) return
    finishWriting()
    if (snap.reduced) swap(() => (v.travel.jump(0), send('home')))
    else fly('home')
  }

  const turnOver = () => {
    if (finger || !send('turn')) return
    finishWriting()
    turnTo += snap.state === 'flipped' ? 180 : -180
    if (snap.reduced) return swap(() => v.turn.jump(turnTo))
    spring(v.turn, turnTo, springs.turn)
    sound.flick()
    buzz(6)
  }

  /** Where the card should lean, each axis -1 to 1. */
  const aim = (x: number, y: number) => {
    if (snap.reduced) return
    spring(v.tiltX, clamp(y, -1, 1) * lean.tilt, springs.tilt)
    spring(v.tiltY, clamp(x, -1, 1) * lean.tilt, springs.tilt)
  }

  // ---------- fingers -------------------------------------------------------

  /** Centre of the card on screen right now. */
  const centre = () => {
    const L = snap.layout
    const q = v.travel.get()
    const f = freedom(L, q)
    return { x: v.handX.get() * f + v.lagX.get(), y: pose(L, q).y + v.handY.get() * f + v.lagY.get() }
  }

  const outside = (L: Layout) => L.E + (L.Q - L.E) * 0.35

  const beginPull = (f: Finger) => {
    const L = snap.layout
    const was = centre()
    const q = clamp(Math.abs(v.travel.get()), 0, L.Q)
    v.travel.jump(q)
    v.handX.stop()
    v.handY.stop()
    if (Math.abs(v.turn.get() - turnTo) > 0.1) spring(v.turn, turnTo, springs.turn)
    f.mode = 'pull'
    f.from = q < outside(L) ? 'in' : 'out'
    f.q0 = q
    // The card catches up to the finger, so the whole pull counts, not just what came after the slop.
    f.p0 = q <= L.E ? q : L.E + (q - L.E) / pull.inHand
    f.hx0 = v.handX.get()
    f.cy0 = was.y
    follow(f)
    const now = centre()
    v.lagX.jump(v.lagX.get() + was.x - now.x)
    v.lagY.jump(v.lagY.get() + was.y - now.y)
    spring(v.lagX, 0, springs.hand)
    spring(v.lagY, 0, springs.hand)
    finishWriting()
    send('grab')
  }

  const follow = (f: Finger) => {
    const L = snap.layout
    const up = f.y0 - f.y
    v.handX.set(f.hx0 + f.x - f.x0)
    if (f.from === 'in') {
      let p = f.p0 + up
      if (p < 0) {
        // Already at the bottom. Forget the extra, so it lifts the moment the finger turns round.
        f.p0 -= p
        p = 0
      }
      if (p <= L.E) {
        v.travel.set(p)
        v.handY.set(0)
        return
      }
      // Clear of the leather and still pulling: it comes towards you and stays under the finger.
      const q = L.E + Math.min((p - L.E) * pull.inHand, (L.Q - L.E) * 0.5)
      const edge = pose(L, L.E).y
      const room = Math.max(0, edge - L.h0 / 2 - 12)
      v.travel.set(q)
      v.handY.set(edge - Math.min(p - L.E, room) - pose(L, q).y)
      return
    }
    const q = up < 0 ? Math.max(f.q0 + up * pull.letGo, Math.min(f.q0, outside(L))) : f.q0
    const want = f.cy0 + (up < 0 ? -up : -48 * (1 - Math.exp(-up / 90)))
    v.travel.set(q)
    v.handY.set(want - pose(L, q).y)
  }

  const beginTurn = (f: Finger) => {
    v.turn.stop()
    f.mode = 'turn'
    f.x0 = f.x
    f.turn0 = v.turn.get()
    f.hx0 = v.handX.get()
    finishWriting()
  }

  const speed = (f: Finger, now: number) => {
    const recent = f.trail.filter((p) => now - p.t < 90)
    const a = recent[0]
    const b = recent.at(-1)
    if (!a || !b || b.t - a.t < 8 || now - b.t > 50) return { x: 0, y: 0 }
    const dt = (b.t - a.t) / 1000
    return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt }
  }

  const down = (e: PointerEvent, onCard: boolean) => {
    if (finger || !e.isPrimary || e.button !== 0 || snap.state === 'loading' || snap.state === 'dragging') return
    touched = true
    const f: Finger = {
      id: e.pointerId, touch: e.pointerType !== 'mouse',
      x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY,
      mode: 'wait', from: 'in', p0: 0, q0: 0, hx0: 0, cy0: 0, turn0: 0,
      trail: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    }
    finger = f
    dragged = false
    suppress = false
    if (snap.reduced) {
      f.mode = 'swipe'
      return
    }
    if (snap.state === 'closed') {
      if (nudging) {
        nudging = false
        spring(v.travel, 0, springs.home)
      }
      spring(v.press, 1, springs.press)
    } else if (snap.state === 'extracting' || snap.state === 'returning') {
      beginPull(f) // caught in the air
    } else if (Math.abs(v.turn.get() - turnTo) > 3) {
      beginTurn(f) // caught halfway round
    } else if (f.touch && onCard) touchTilt(f)
  }

  /** A finger resting on the open card presses that side of it down. */
  const touchTilt = (f: Finger) => {
    const L = snap.layout
    aim(((f.x - L.vw / 2) / (L.W / 2)) * 0.7, (-(f.y - L.yOpen) / (L.H / 2)) * 0.7)
  }

  let dragged = false
  let suppress = false

  const move = (e: PointerEvent) => {
    const f = finger
    if (!f || e.pointerId !== f.id) return
    f.x = e.clientX
    f.y = e.clientY
    f.trail.push({ t: e.timeStamp, x: f.x, y: f.y })
    if (f.trail.length > 12) f.trail.shift()
    const dx = f.x - f.x0
    const dy = f.y - f.y0
    if (!dragged && Math.hypot(dx, dy) >= pull.slop) dragged = true
    if (f.mode === 'wait') {
      if (!dragged) return
      if (snap.state === 'closed' || Math.abs(dy) >= Math.abs(dx)) beginPull(f)
      else beginTurn(f)
      if (f.touch) aim(0, 0)
      return
    }
    if (f.mode === 'pull') follow(f)
    if (f.mode === 'turn') {
      v.turn.set(f.turn0 + (dx * 180) / (snap.layout.W * 0.95))
      v.handX.set(f.hx0 + dx * 0.12)
    }
  }

  const up = (e: PointerEvent) => {
    const f = finger
    if (!f || e.pointerId !== f.id) return
    finger = null
    // The click that follows a drag belongs to nobody.
    if (dragged) suppress = true
    const L = snap.layout
    const s = e.type === 'pointerup' ? speed(f, e.timeStamp) : { x: 0, y: 0 }
    const rise = -s.y
    if (f.touch) aim(0, 0)

    if (f.mode === 'wait') {
      spring(v.press, 0, springs.press)
      return
    }
    if (f.mode === 'swipe') {
      const dx = f.x - f.x0
      const dy = f.y - f.y0
      if (!dragged) return
      if (snap.state === 'closed') return void ((-dy > L.U1 * 0.5 || rise > pull.flick) && take())
      if (Math.abs(dx) > Math.abs(dy)) return void (Math.abs(dx) > L.W * 0.3 && turnOver())
      if (dy > L.U1 * 0.5 || rise < -pull.flick) putBack()
      return
    }
    if (f.mode === 'turn') {
      const progress = (v.turn.get() - turnTo) / 180
      let steps = Math.abs(progress) > 0.35 ? Math.sign(progress) * Math.max(1, Math.round(Math.abs(progress))) : 0
      if (s.x > pull.flick) steps = progress > -0.2 ? Math.max(1, steps) : 0
      if (s.x < -pull.flick) steps = progress < 0.2 ? Math.min(-1, steps) : 0
      if (steps) {
        turnTo += 180 * steps
        sound.flick()
        buzz(6)
      }
      spring(v.turn, turnTo, springs.turn)
      spring(v.handX, 0, springs.hand)
      if (steps % 2) send('turn')
      return
    }
    const q = v.travel.get()
    const out =
      f.from === 'in'
        ? rise > pull.flick || (rise > -pull.flick && q >= L.U1)
        : rise > -pull.flick && f.y - f.y0 < L.U1
    const share = f.from === 'in' ? (q < L.E ? 1 : pull.inHand) : f.y > f.y0 ? pull.letGo : 0
    send(out ? 'letOut' : 'letIn')
    fly(out ? 'out' : 'home', clamp(rise * share, -pull.maxSpeed, pull.maxSpeed))
  }

  const resize = (width = window.innerWidth, height = window.innerHeight) => {
    if (width <= 0 || height <= 0) return
    const was = snap.layout
    const next = layout(width, height)
    finger = null
    update({ layout: next })
    const { state } = snap
    v.travel.jump((v.travel.get() / was.Q) * next.Q)
    if (state === 'open' || state === 'flipped') {
      v.travel.jump(next.Q)
      spring(v.handX, 0, springs.hand)
      spring(v.handY, 0, springs.hand)
    }
    if (state === 'dragging') {
      const out = v.travel.get() >= next.U1
      send(out ? 'letOut' : 'letIn')
      fly(out ? 'out' : 'home')
    } else if (state === 'extracting') fly('out')
    else if (state === 'returning') fly('home')
    v.size.set(v.size.get() + 1)
  }

  /** Attaches the page-wide listeners. Returns the way to undo it. */
  const mount = () => {
    const reduce = () => update({ reduced: motionQuery?.matches ?? false })
    if (motionQuery?.matches) update({ reduced: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') putBack()
    }
    // iPhone Safari pulls to refresh even with overscroll-behavior off, so one-finger scrolling is refused while dragging.
    const still = (e: TouchEvent) => {
      if (finger && e.touches.length === 1 && e.cancelable) e.preventDefault()
    }
    const every = window.setInterval(invite, small.every * 1000)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('keydown', key)
    document.addEventListener('touchmove', still, { passive: false })
    motionQuery?.addEventListener('change', reduce)
    return () => {
      window.clearInterval(every)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', key)
      document.removeEventListener('touchmove', still)
      motionQuery?.removeEventListener('change', reduce)
    }
  }

  return {
    v,
    mount,
    ready,
    take,
    putBack,
    turnOver,
    aim,
    down,
    resize,
    rewrite,
    finishWriting,
    /** True while a finger is on the card. */
    held: () => finger !== null,
      /** Every press starts here, whatever it landed on. */
    newPress: () => {
      suppress = false
      touched = true
    },
    /** Takes the click that follows a drag, once. */
    takeSuppress: () => {
      const was = suppress
      suppress = false
      return was
    },
    faceUp: () => faceUp,
    get: () => snap,
    subscribe: (l: () => void) => (listeners.add(l), () => void listeners.delete(l)),
  }
}

export type CardMachine = ReturnType<typeof createCard>

export function useCardMachine(config: CardConfig = defaultConfig) {
  const [card] = useState(createCard)
  const snapshot = useSyncExternalStore(card.subscribe, card.get, card.get)
  useEffect(() => card.mount(), [card])
  return { card, config, ...snapshot }
}

export const CardContext = createContext<ReturnType<typeof useCardMachine> | null>(null)

export function useCard() {
  const value = useContext(CardContext)
  if (!value) throw new Error('useCard needs a CardContext around it')
  return value
}
