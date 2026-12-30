// Cuts the two Chinese payment codes out of the pictures the apps export, and
// draws the one for the card payment page from its address in src/content/support.ts.
//
//   npm run make:codes
//
// The originals (../docs/pay_codes/) are never modified and are not part of the
// website. For a new code, replace the picture there and run this again; the
// regions below fit any export of the same size.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { card } from '../src/content/support.ts'
import { qrSvg } from './qr-svg.mjs'

const from = (file) => fileURLToPath(new URL(`../../docs/pay_codes/${file}`, import.meta.url))
const to = (file) => fileURLToPath(new URL(`../public/images/${file}`, import.meta.url))

const CODES = [
  { source: 'wechat.jpeg', region: { left: 302, top: 167, width: 548, height: 548 }, out: 'pay-wechat.png' }, // of 1152x1152
  { source: 'alipay.jpeg', region: { left: 264, top: 888, width: 1180, height: 1180 }, out: 'pay-alipay.png' }, // of 1708x2560
]

// Scanners need white around a code. Both come out at 640 px and are shown at 240 or less.
for (const { source, region, out } of CODES) {
  // WeChat draws on an almost white square that would show on the page: linear() makes it white.
  const code = await sharp(from(source)).extract(region).resize(592, 592).linear(1.03, 0).toBuffer()
  await sharp(code).extend({ top: 24, bottom: 24, left: 24, right: 24, background: '#ffffff' }).png({ palette: true, quality: 95 }).toFile(to(out))
}

if (card.url) writeFileSync(to('pay-card.svg'), qrSvg(card.url))
