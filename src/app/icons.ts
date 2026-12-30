/** Small inline icons. Decorative: every use sits next to a text label or carries its own aria-label. */
import { raw, type SafeHtml } from '../lib/html'

const icon = (paths: string): SafeHtml =>
  raw(
    `<svg class="icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`,
  )

export const icons = {
  play: icon('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
}
