/**
 * Compile l'app en UNE page HTML autonome.
 *
 * Tout est incorpore : CSS Tailwind, polices en data-URI, bundle React.
 * Aucune requete sortante a l'execution — c'est la condition pour que la page
 * fonctionne sous une politique de securite stricte (artefact, hors ligne, clé USB).
 *
 *   node standalone/build.mjs      ->  standalone/dist/ephemere.html
 */

import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const DIST = resolve(HERE, 'dist')

const FONTS_CSS_URL =
  'https://fonts.googleapis.com/css2' +
  '?family=Instrument+Serif:wght@400' +
  '&family=Inter+Tight:wght@400;500;600;700' +
  '&family=JetBrains+Mono:wght@400;700' +
  '&display=swap'

// UA moderne : sans lui, Google renvoie du TTF au lieu du woff2.
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36'

/** Recupere la feuille Google Fonts et remplace chaque woff2 par un data-URI. */
async function inlineFonts() {
  const css = await fetch(FONTS_CSS_URL, { headers: { 'User-Agent': UA } }).then((r) => {
    if (!r.ok) throw new Error(`Google Fonts a répondu ${r.status}`)
    return r.text()
  })

  // On ne garde que les sous-ensembles latins : le reste triplerait le poids.
  const blocks = css
    .split('/*')
    .filter((chunk) => /^\s*latin(-ext)?\s*\*\//.test(chunk))
    .map((chunk) => chunk.slice(chunk.indexOf('*/') + 2))

  if (!blocks.length) throw new Error('Aucun bloc @font-face latin trouvé')

  let out = blocks.join('\n')
  const urls = [...new Set([...out.matchAll(/url\((https:\/\/[^)]+\.woff2)\)/g)].map((m) => m[1]))]

  let bytes = 0
  for (const url of urls) {
    const buf = Buffer.from(await fetch(url, { headers: { 'User-Agent': UA } }).then((r) => r.arrayBuffer()))
    bytes += buf.length
    out = out.replaceAll(url, `data:font/woff2;base64,${buf.toString('base64')}`)
  }

  console.log(`  polices  ${urls.length} fichiers · ${(bytes / 1024).toFixed(0)} Ko`)
  return out
}

/** Genere la feuille Tailwind depuis les memes sources que l'app Next. */
function buildCss() {
  mkdirSync(DIST, { recursive: true })
  const out = resolve(DIST, 'app.css')
  execFileSync(
    'npx',
    ['@tailwindcss/cli', '--input', 'src/app/globals.css', '--output', out, '--minify'],
    { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] },
  )
  const css = readFileSync(out, 'utf8')
  rmSync(out)
  console.log(`  css      ${(css.length / 1024).toFixed(0)} Ko`)
  return css
}

/** Bundle React + ecrans, avec next/link et next/navigation remplaces par le routeur local. */
async function buildJs() {
  const result = await build({
    entryPoints: [resolve(HERE, 'index.tsx')],
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['es2020'],
    jsx: 'automatic',
    absWorkingDir: ROOT,
    alias: {
      'next/link': resolve(HERE, 'router.tsx'),
      'next/navigation': resolve(HERE, 'router.tsx'),
    },
    define: { 'process.env.NODE_ENV': '"production"' },
    write: false,
    logLevel: 'warning',
  })

  const js = result.outputFiles[0].text
  console.log(`  js       ${(js.length / 1024).toFixed(0)} Ko`)
  return js
}

console.log('Build autonome ÉPHÉMÈRE')
const [fonts, css, js] = [await inlineFonts(), buildCss(), await buildJs()]

const html = `<title>ÉPHÉMÈRE — prototype</title>
<style>
${fonts}
${css}
:root { --ff-display: 'Instrument Serif'; --ff-sans: 'Inter Tight'; --ff-mono: 'JetBrains Mono'; }
html, body { height: 100%; margin: 0; background: #08070a; }
#root { min-height: 100dvh; }
</style>
<div id="root"></div>
<script>${js}</script>
`

mkdirSync(DIST, { recursive: true })
const target = resolve(DIST, 'ephemere.html')
writeFileSync(target, html)
console.log(`\n→ ${target} · ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} Mo`)
