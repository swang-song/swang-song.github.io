import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { card } from '../src/content/support.ts'
import { qrSvg } from './qr-svg.mjs'

// A code left over from an older link would send money to the wrong place.
it('the card code on the page is the one of the payment link', () => {
  const file = new URL('../public/images/pay-card.svg', import.meta.url)
  if (card.url) expect(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).toBe(qrSvg(card.url))
  else expect(existsSync(file)).toBe(false)
})
