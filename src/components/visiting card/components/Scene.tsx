"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { LazyMotion, domAnimation, useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { card as defaultConfig, type CardConfig } from '../card.config'
import { CardContext, useCard, useCardMachine, type State } from '../useCardMachine'
import { clamp } from '../path'
import { sound } from '../lib/sound'
import { tiltState } from '../lib/tilt'
import { Card, CardShadow } from './Card'
import { Debug } from './Debug'
import { WalletBack, WalletFront, WalletShadow } from './Wallet'

const debug = typeof location !== 'undefined' && /[?&]debug=1/.test(location.search)

export interface SceneProps {
  config?: Partial<CardConfig>
  standalone?: boolean
  transparent?: boolean
  onStateChange?: (state: State) => void
  className?: string
  style?: CSSProperties
}

export function Scene({ config: overrides, standalone = false, transparent = !standalone, onStateChange, className, style }: SceneProps = {}) {
  const merged = useMemo<CardConfig>(
    () => ({
      ...defaultConfig,
      ...overrides,
      contact: { ...defaultConfig.contact, ...overrides?.contact },
    }),
    [overrides],
  )
  const machine = useCardMachine(merged)
  const { card, state, layout: L } = machine
  const root = useRef<HTMLElement>(null)
  const takeRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const keyboard = useRef(false)

  // Size the layout to the host container rather than the full window.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const sync = () => {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) card.resize(r.width, r.height)
    }
    sync()
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    return () => ro.disconnect()
  }, [card])

  // Nothing shows until the type and the signature are ready.
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' || debug) Object.assign(window, { card, sound })
    let again = !standalone
    if (standalone) {
      try {
        again = localStorage.getItem('card.seen') === '1'
        localStorage.setItem('card.seen', '1')
      } catch {
        /* private mode: every visit is the first */
      }
    }
    const start = () => card.ready(again)
    void Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(start)
  }, [card, standalone])

  // One listener for every press. What it landed on decides what it can take hold of.
  useEffect(() => {
    const el = root.current!
    const down = (e: PointerEvent) => {
      card.newPress()
      sound.unlock()
      const hit = (e.target as Element).closest('[data-grab]')
      if (hit) card.down(e, hit.classList.contains('card'))
    }
    const click = (e: MouseEvent) => {
      if (card.takeSuppress()) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') keyboard.current = true
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('click', click, true)
    window.addEventListener('keydown', key, { capture: true })
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('click', click, true)
      window.removeEventListener('keydown', key, { capture: true })
    }
  }, [card])

  useEffect(() => {
    onStateChange?.(state)
  }, [state, onStateChange])

  // Focus follows the card, so the keyboard never lands on nothing.
  useEffect(() => {
    if (state === 'open' && keyboard.current) cardRef.current?.focus({ preventScroll: true })
    if (state === 'closed' && keyboard.current) takeRef.current?.focus({ preventScroll: true })
    if (standalone) {
      document.title = state === 'open' || state === 'flipped' ? `${merged.name} · ${merged.line}` : merged.name
    }
  }, [state, standalone, merged.name, merged.line])

  // Gyroscope and shake, once the phone has agreed to both.
  useEffect(() => {
    tiltState.start({ aim: card.aim, shake: () => card.putBack() })
    return () => tiltState.stop()
  }, [card])

  // Touch and mouse tilt: while the card is out and no finger is holding it.
  useEffect(() => {
    const el = root.current!
    const move = (e: PointerEvent) => {
      if (card.held() || (state !== 'open' && state !== 'flipped')) return
      if (e.pointerType === 'touch' && e.buttons) return
      const r = el.getBoundingClientRect()
      card.aim(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2)
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [card, state])

  const px = (n: number) => `${n.toFixed(2)}px`
  const vars = {
    '--W': px(L.W), '--H': px(L.H), '--top-open': px(L.topOpen), '--wallet-w': px(L.walletW),
    '--panel-top': px(L.panelTop), '--lip': px(L.lip), '--wallet-bottom': px(L.yb),
    '--card-top': px(L.yHome - L.h0 / 2), '--card-h0': px(L.h0), '--card-w0': px(L.w0),
  } as CSSProperties

  return (
    <LazyMotion features={domAnimation} strict>
      <CardContext value={machine}>
        <div
          className={className ? `vc-root ${className}` : 'vc-root'}
          data-standalone={standalone ? 'true' : 'false'}
          data-transparent={transparent ? 'true' : 'false'}
          style={style}
        >
          <main className="scene" ref={root} style={vars} data-state={state}>
            <div className="ground" />
            <Lamp />
            <WalletShadow />
            <WalletBack />
            <Card innerRef={cardRef} />
            <WalletFront />
            <button ref={takeRef} className="take" data-grab aria-label="Take the card out" inert={state !== 'closed'} onClick={card.take} />
            <CardShadow />
            <Veil />
            {standalone && <Darkness />}
            {debug && <Debug />}
          </main>
        </div>
      </CardContext>
    </LazyMotion>
  )
}

/** Light arriving from the top left. */
function Lamp() {
  const { card } = useCard()
  const { v } = card
  const transform = useTransform(() => `translate(-18%, -26%) scale(${(0.6 + v.light.get() * 1.2).toFixed(3)})`)
  const opacity = useTransform(() => clamp(v.light.get() * 1.15, 0, 1))
  return <m.div className="lamp" style={{ transform, opacity }} aria-hidden="true" />
}

/** Reduced motion only: a short dip to black while the card changes place. */
function Veil() {
  const { card } = useCard()
  return <m.div className="veil" style={{ opacity: card.v.veil }} aria-hidden="true" />
}

/** The arrival: darkness over everything, sliding away from the top left. */
function Darkness() {
  const { card } = useCard()
  const opacity = useTransform(() => clamp(1 - card.v.light.get(), 0, 1))
  const transform = useTransform(() => {
    const l = card.v.light.get()
    return `translate(${(-12 + l * 30).toFixed(2)}%, ${(-12 + l * 30).toFixed(2)}%)`
  })
  return <m.div className="darkness" style={{ opacity, transform }} aria-hidden="true" />
}
