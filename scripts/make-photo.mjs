// Cuts the images the site uses out of the original photo.
//
//   npm run make:photo
//
// The original (../Photo.jpg, one folder above the site) is never modified and
// is not part of the website. To use another photo, replace that file, adjust
// the two crops below, and run this again.
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const SOURCE = fileURLToPath(new URL('../../Photo.jpg', import.meta.url))
const OUT_DIR = fileURLToPath(new URL('../public/images/', import.meta.url))

// Regions of the 960x1282 original.
const PORTRAIT = { left: 215, top: 40, width: 700, height: 840 }
const FACE = { left: 205, top: 30, width: 740, height: 740 }

mkdirSync(OUT_DIR, { recursive: true })
const cut = (region) => sharp(SOURCE).rotate().extract(region)

// First page: shown at up to 360 CSS px wide.
await cut(PORTRAIT).resize(700, 840).jpeg({ quality: 86, mozjpeg: true }).toFile(`${OUT_DIR}portrait.jpg`)

// Browser tab icon: the face, cut to a circle on a transparent background.
const size = 96
const circle = Buffer.from(
  `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`,
)
await cut(FACE)
  .resize(size, size)
  .composite([{ input: circle, blend: 'dest-in' }])
  .png()
  .toFile(`${OUT_DIR}favicon-96.png`)

console.log('Wrote portrait.jpg and favicon-96.png to public/images/')
