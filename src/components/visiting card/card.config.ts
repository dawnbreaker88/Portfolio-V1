// Everything printed on the card lives in card.config.json: edit that, then run `npm run vcard`.
// Leave a url blank and its row says "not set" and opens nothing. Delete a row to leave it off the card.
import data from './card.config.json'

export interface CardLink {
  label: string
  url: string
  /** What the row shows on the right. Blank shows the address without its https:// */
  handle: string
}

export interface CardConfig {
  name: string
  line: string
  /** Where the card lives, e.g. https://prabhath.dev. Blank means the QR points at wherever it is opened. */
  site: string
  links: CardLink[]
  email: string
  /** Saved in the contact file only, never printed on the card. */
  contact: { surname: string; phone: string }
}

export const card = data as CardConfig

export const placeholders = {
  name: 'Prabhath',
  line: 'ML and systems',
}

/** What to print for a link: its handle, or the bare address, or nothing. */
export function shown(link: CardLink): string {
  if (link.handle) return link.handle
  return link.url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export const hasAnyLink = (): boolean => card.links.some((l) => l.url) || Boolean(card.email)
