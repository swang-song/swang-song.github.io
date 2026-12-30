// A QR code as a small SVG with the white border scanners need.
// qrcode.mjs is qrcode-generator 2.0.4 by Kazuhiko Arase (MIT), unchanged.
import qrcode from './qrcode.mjs'

const BORDER = 4

export function qrSvg(text) {
  const code = qrcode(0, 'M')
  code.addData(text)
  code.make()
  const count = code.getModuleCount()
  const size = count + BORDER * 2
  let path = ''
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (!code.isDark(row, col)) continue
      let run = 1
      while (col + run < count && code.isDark(row, col + run)) run++
      path += `M${col + BORDER} ${row + BORDER}h${run}v1h-${run}z`
      col += run
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path d="${path}"/></svg>\n`
}
