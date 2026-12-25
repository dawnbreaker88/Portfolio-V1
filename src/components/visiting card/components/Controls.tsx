import { useEffect, useState } from 'react'
import { useTransform } from 'motion/react'
import * as m from 'motion/react-m'
import { smooth } from '../path'
import { soundState } from '../lib/sound'
import { tiltState, isAppleTouch } from '../lib/tilt'
import { useCard } from '../useCardMachine'

/** Controls fade out of the way while the card is between the pocket and your hand. */
export function useControlFade() {
  const { card } = useCard()
  const { v } = card
  return useTransform(() => {
    v.size.get()
    const { Q } = card.get().layout
    return smooth(Q - 70, Q - 20, Math.abs(v.travel.get()))
  })
}

export function Controls() {
  const { card, state } = useCard()
  const opacity = useControlFade()
  // Sound and Tilt belong to the closed wallet, and step aside during the pull.
  const topFade = useTransform((): number => {
    card.v.size.get()
    const q = Math.abs(card.v.travel.get())
    return q < 1 ? 1 : 0
  })
  const live = state === 'open' || state === 'flipped'
  const [sound, setSound] = useState(soundState.on())
  const [tilt, setTilt] = useState(tiltState.on())
  const [apple, setApple] = useState(false)

  useEffect(() => {
    setApple(isAppleTouch())
    return soundState.subscribe(() => setSound(soundState.on()))
  }, [])
  useEffect(() => tiltState.subscribe(() => setTilt(tiltState.on())), [])

  const askTilt = async () => {
    const ok = await tiltState.request()
    if (ok) setTilt(true)
  }

  return (
    <>
      <m.div className="controls controls-top" style={{ opacity: topFade }} inert={state !== 'closed'}>
        {apple && !tilt ? (
          <button className="quiet" onClick={askTilt} aria-pressed={tilt}>Tilt</button>
        ) : (
          <span />
        )}
        <button
          className="quiet"
          aria-pressed={sound}
          onClick={() => {
            soundState.set(!sound)
            setSound(!sound)
          }}
        >
          Sound{sound ? ' on' : ''}
        </button>
      </m.div>

      <m.div className="controls controls-bottom" style={{ opacity }} inert={!live}>
        <button onClick={card.turnOver}>{state === 'flipped' ? 'Turn back' : 'Turn over'}</button>
        <button onClick={card.putBack}>Put it back</button>
      </m.div>
    </>
  )
}
