/**
 * Verifie l'encodeur QR en decodant reellement ses sorties avec jsQR.
 * Un QR qui ne se relit pas ne sert a rien — cette verification n'est pas
 * optionnelle si on touche a `src/lib/qr.ts`.
 *
 *   node scripts/qr-check.mjs
 */

import { build } from 'esbuild'
import jsQR from 'jsqr'

const bundle = await build({
  entryPoints: ['src/lib/qr.ts'],
  bundle: true,
  format: 'esm',
  write: false,
})
const { encodeQR } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64')
)

/** Matrice -> RGBA, avec marge blanche et modules agrandis (jsQR a besoin de pixels). */
function rasterize(matrix, scale = 4, quiet = 4) {
  const modules = matrix.length
  const side = (modules + quiet * 2) * scale
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255)

  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const mx = Math.floor(x / scale) - quiet
      const my = Math.floor(y / scale) - quiet
      const dark = mx >= 0 && my >= 0 && mx < modules && my < modules && matrix[my][mx]
      const at = (y * side + x) * 4
      const value = dark ? 0 : 255
      pixels[at] = pixels[at + 1] = pixels[at + 2] = value
      pixels[at + 3] = 255
    }
  }
  return { pixels, side }
}

const CASES = [
  'https://ephemere.app/lune',
  'https://ephemere.app/lune?de=snapchat',
  'https://ephemere.app/i/9F3KQ2',
  'a', // version 1, cas minimal
  'https://ephemere.app/lune?de=snapchat&utm=story&ref=' + 'x'.repeat(40), // version haute
]

let failures = 0
for (const text of CASES) {
  const matrix = encodeQR(text)
  const { pixels, side } = rasterize(matrix)
  const decoded = jsQR(pixels, side, side)

  const ok = decoded?.data === text
  if (!ok) failures++
  console.log(
    `${ok ? '✓' : '✗'} ${matrix.length}×${matrix.length}  ${text.slice(0, 46)}${text.length > 46 ? '…' : ''}`,
  )
  if (!ok) console.log(`   décodé : ${decoded ? JSON.stringify(decoded.data) : 'illisible'}`)
}

if (failures) {
  console.error(`\n${failures} cas en échec`)
  process.exit(1)
}
console.log('\nTous les QR se relisent.')
