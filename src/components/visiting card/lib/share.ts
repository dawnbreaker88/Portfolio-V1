import { card } from '../card.config'

export type ShareResult = 'shared' | 'copied' | 'failed' | 'cancelled'

export async function shareCard(info: { name: string; line: string; site: string } = card): Promise<ShareResult> {
  const url = info.site || location.origin + location.pathname
  const data = { title: info.name, text: `${info.name} — ${info.line}`, url }
  if (navigator.share) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (err) {
      // Cancelling is not a failure.
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'failed'
  }
}

export const cardUrl = () => card.site || location.origin + location.pathname
