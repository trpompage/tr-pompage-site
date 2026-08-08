import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

// Captures d'ecran de tous les ecrans, dans les trois roles.
// Lancer `npx next start -p <port>` puis : PORT=<port> OUT=<dossier> node scripts/captures.mjs
const BASE = `http://127.0.0.1:${process.env.PORT ?? 3000}`
const OUT = process.env.OUT ?? new URL('../captures', import.meta.url).pathname
mkdirSync(OUT, { recursive: true })

const STATE = {
  visitor: { gatePassed: true, persona: 'visitor', amountCents: 1200, unlocked: [], seen: [], reacted: [] },
  subscriber: { gatePassed: true, persona: 'subscriber', amountCents: 1200, unlocked: [], seen: [], reacted: [] },
  creator: { gatePassed: true, persona: 'creator', amountCents: 1200, unlocked: [], seen: [], reacted: [] },
}

const errors = []

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' })
const ctx = await browser.newContext({
  viewport: { width: 400, height: 860 },
  deviceScaleFactor: 2,
  colorScheme: 'dark',
  locale: 'fr-FR',
})
const page = await ctx.newPage()
page.on('console', (m) => m.type() === 'error' && errors.push(`[console] ${m.text()}`))
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))

async function seed(state) {
  await page.addInitScript((s) => {
    window.localStorage.setItem('ephemere.v1', JSON.stringify(s))
  }, state)
}

async function shot(name, { path = '/', wait = 900 } = {}) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(wait)
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log('→', name)
}

// 1. Porte d'âge (état vierge)
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.evaluate(() => window.localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/01-porte.png` })
console.log('→ 01-porte')

// 2. Feed visiteur (tout verrouillé)
await seed(STATE.visitor)
await shot('02-feed-visiteur')

// 3. Paywall
await shot('03-rejoindre', { path: '/rejoindre' })

// 4. Feed abonné
await ctx.clearCookies()
await page.context().addInitScript((s) => window.localStorage.setItem('ephemere.v1', JSON.stringify(s)), STATE.subscriber)
await shot('04-feed-abonne')

// 5. Story viewer
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.locator('[data-drop]').first().click()
await page.waitForTimeout(1000)
await page.screenshot({ path: `${OUT}/05-story.png` })
console.log('→ 05-story')

// 6. Messages
await shot('06-messages', { path: '/messages' })
await shot('07-conversation', { path: '/messages/t_1' })

// 8. Profil abonné
await shot('08-profil', { path: '/profil' })

// 9–11. Créateur
await page.context().addInitScript((s) => window.localStorage.setItem('ephemere.v1', JSON.stringify(s)), STATE.creator)
await shot('09-studio-stats', { path: '/studio/stats' })
await shot('10-studio-capture', { path: '/studio' })
await shot('11-feed-createur')

// 12. Desktop
const wide = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1.5, locale: 'fr-FR' })
const wp = await wide.newPage()
await wp.addInitScript((s) => window.localStorage.setItem('ephemere.v1', JSON.stringify(s)), STATE.subscriber)
await wp.goto(BASE, { waitUntil: 'networkidle' })
await wp.waitForTimeout(1200)
await wp.screenshot({ path: `${OUT}/12-desktop.png` })
console.log('→ 12-desktop')

await browser.close()

console.log('\n--- erreurs console ---')
console.log(errors.length ? errors.join('\n') : 'aucune')
