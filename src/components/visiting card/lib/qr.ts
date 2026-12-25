import { encode } from 'uqr'
import { card } from '../card.config'

export interface Code {
  /** One path for every dark module. */
  d: string
  /** Modules across, including the quiet zone. */
  size: number
  /** Pixel size of one module, in the code's own units. */
  unit: number
}

/**
 * The code for this card. It points at card.config.json's site if set, and otherwise at wherever the
 * card is being opened from, so it is right on a preview and right on the real address.
 */
export function makeCode(site?: string): Code {
  // No query string: a code that carries ?debug=1 into someone's browser is a bug.
  const fallbackUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://prabhath.dev'
  const target = (site ?? card.site) || fallbackUrl
  const { data } = encode(target, { ecc: 'M', border: 0 })
  const quiet = 4
  const size = data.length + quiet * 2
  const parts: string[] = []
  for (let y = 0; y < data.length; y++) {
    const row = data[y]!
    for (let x = 0; x < row.length; x++) {
      if (row[x]) parts.push(`M${x + quiet} ${y + quiet}h1v1h-1z`)
    }
  }
  return { d: parts.join(''), size, unit: 1 }
}
