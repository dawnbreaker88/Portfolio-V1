import { useRef } from 'react'
import { animate, useMotionValue } from 'motion/react'
import * as m from 'motion/react-m'
import { shown, type CardConfig } from '../card.config'
import { ease, springs, time } from '../motion'
import { useCard } from '../useCardMachine'

interface Row {
  label: string
  text: string
  href: string
}

export function rows(cfg: CardConfig): Row[] {
  const list: Row[] = cfg.links
    .filter((l) => Boolean(l.url))
    .map((l) => ({ label: l.label, text: shown(l), href: l.url }))
  if (cfg.email) list.push({ label: 'Email', text: cfg.email, href: `mailto:${cfg.email}` })
  return list
}

function Icon({ label }: { label: string }) {
  const k = label.toLowerCase()
  const props = {
    className: 'row-icon',
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.25,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }
  if (k.includes('github')) {
    return (
      <svg {...props}>
        <path d="M6 12.5c-3 .9-3-1.5-4.2-1.8M10 14v-2.2a2 2 0 0 0-.55-1.5c1.85-.2 3.8-.9 3.8-4.1a3.2 3.2 0 0 0-.85-2.2 3 3 0 0 0-.08-2.2s-.7-.22-2.3.85a8 8 0 0 0-4.1 0C4.3 1.58 3.6 1.8 3.6 1.8a3 3 0 0 0-.08 2.2 3.2 3.2 0 0 0-.85 2.2c0 3.2 1.95 3.9 3.8 4.1a2 2 0 0 0-.52 1.5V14" />
      </svg>
    )
  }
  if (k.includes('linkedin')) {
    return (
      <svg {...props}>
        <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="2" />
        <path d="M5.2 7.2v4.1M5.2 5v.1M7.8 11.3V7.2M7.8 8.8a1.7 1.7 0 0 1 3.2.6v1.9" />
      </svg>
    )
  }
  if (k === 'x' || k.includes('twitter')) {
    return (
      <svg {...props}>
        <path d="M2.8 2.8l4.4 5.7-4.4 4.7M13.2 2.8L8.8 7.5m4.4 5.7L8.8 7.5m0 0L4.7 2.8H2.8l8.5 10.4h1.9L8.8 7.5z" />
      </svg>
    )
  }
  if (k.includes('email') || k.includes('mail')) {
    return (
      <svg {...props}>
        <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
        <path d="M2.5 4.2L8 8.6l5.5-4.4" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <circle cx="8" cy="8" r="5.6" />
      <path d="M2.6 8h10.8M8 2.4a8.2 8.2 0 0 1 0 11.2M8 2.4a8.2 8.2 0 0 0 0 11.2" />
    </svg>
  )
}

function Link({ row, index }: { row: Row; index: number }) {
  const { told } = useCard()
  const rule = useRef<HTMLSpanElement>(null)
  const drawn = useMotionValue(0)

  const draw = () => animate(drawn, 1, { duration: time.hairline, ease })

  return (
    <li className="row">
      <div className="row-mask">
        <m.a
          className="row-inner"
          href={row.href}
          target={row.href.startsWith('mailto:') ? undefined : '_blank'}
          rel="noopener noreferrer"
          onPointerDown={draw}
          onFocus={draw}
          whileTap={{ y: 1 }}
          transition={{ type: 'spring', ...springs.press }}
          initial={{ y: 14, opacity: 0 }}
          animate={told ? { y: 0, opacity: 1 } : { y: 14, opacity: 0 }}
          style={{ transitionDelay: `${index * time.textGap}s` }}
        >
          <span className="row-left">
            <Icon label={row.label} />
            <span className="row-label">{row.label}</span>
          </span>
          <span className="row-text">{row.text}</span>
        </m.a>
      </div>
      <m.span className="row-rule" ref={rule} style={{ scaleX: drawn }} aria-hidden="true" />
    </li>
  )
}

export function Links() {
  const { config } = useCard()
  return (
    <ul className="links">
      {rows(config).map((row, i) => (
        <Link key={row.label} row={row} index={i} />
      ))}
    </ul>
  )
}
