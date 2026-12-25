import { useEffect, useMemo, useRef, useState } from 'react'
import * as m from 'motion/react-m'
import { springs } from '../motion'
import { makeCode } from '../lib/qr'
import { shareCard } from '../lib/share'
import { useCard } from '../useCardMachine'
import { Guilloche } from './Guilloche'

export function CardBack({ live }: { live: boolean }) {
  const { config } = useCard()
  const code = useMemo(() => makeCode(config.site), [config.site])
  const [note, setNote] = useState('')
  const timer = useRef<number | null>(null)

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  const share = async () => {
    const r = await shareCard(config)
    if (r === 'cancelled') return
    setNote(r === 'copied' ? 'Link copied' : r === 'shared' ? 'Shared' : 'Copy address')
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNote(''), 1800)
  }

  return (
    <div className="face-inner back-inner" inert={!live}>
      <Guilloche variant="back" />
      <div className="back-stage">
        <div className="code">
          <svg viewBox={`0 0 ${code.size} ${code.size}`} role="img" aria-label={`QR code for ${config.site || 'this card'}`} shapeRendering="crispEdges">
            <path d={code.d} fill="#151515" />
          </svg>
        </div>
      </div>
      <div className="back-footer">
        <m.button
          type="button"
          className="share-btn"
          onClick={share}
          whileTap={{ y: 1 }}
          transition={{ type: 'spring', ...springs.press }}
        >
          <svg className="share-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 10.5V2.8M5 5.6L8 2.6l3 3M3.5 9.5v2.8a1.2 1.2 0 0 0 1.2 1.2h6.6a1.2 1.2 0 0 0 1.2-1.2V9.5" />
          </svg>
          <span>{note || 'Share card'}</span>
        </m.button>
      </div>
    </div>
  )
}
