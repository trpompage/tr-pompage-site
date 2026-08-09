import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

// Captures d'ecran de tous les ecrans, dans les trois roles.
// Lancer `npx next start -p <port>` puis : PORT=<port> OUT=<dossier> node scripts/captures.mjs
const BASE = `http://127.0.0.1:${process.env.PORT ?? 3000}`
const OUT = process.env.OUT ?? new URL('../captures', import.meta.url).pathname
mkdirSync(OUT, { recursive: true })

const base = {
  gatePassed: true, amountCents: 1000, payMethod: 'apple', unlocked: [], seen: [], reacted: [],
  vote: null, notifications: { drops: true, messages: true, requests: true, streak: true }, discreet: false,
}
const STATE = {
  newcomer: { ...base, persona: 'visitor', access: 'none', pseudo: '' },
  pending: { ...base, persona: 'visitor', access: 'pending', pseudo: 'thomas_69' },
  approved: { ...base, persona: 'visitor', access: 'approved', pseudo: 'thomas_69' },
  subscriber: { ...base, persona: 'subscriber', access: 'approved', pseudo: 'thomas_69' },
  creator: { ...base, persona: 'creator', access: 'approved', pseudo: 'lune' },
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

const seed = (state) =>
  page.addInitScript((s) => window.localStorage.setItem('ephemere.v3', JSON.stringify(s)), state)

async function shot(name, { path = '/', wait = 900 } = {}) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(wait)
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log('→', name)
}

// 1. Porte d'âge, état vierge
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.evaluate(() => window.localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/01-porte.png` })
console.log('→ 01-porte')

// 2-3. Nouveau venu : feed verrouillé puis demande d'accès
await seed(STATE.newcomer)
await shot('02-feed-nouveau')
await shot('03-demander', { path: '/demander' })

// 4. En attente de validation
await seed(STATE.pending)
await shot('04-en-attente')

// 5. Accepté -> paiement
await seed(STATE.approved)
await shot('05-accepte')
await shot('06-payer', { path: '/rejoindre' })

// 7-9. Abonné
await seed(STATE.subscriber)
await shot('07-feed-abonne')
await page.locator('[data-drop]').first().click()
await page.waitForTimeout(1000)
await page.screenshot({ path: `${OUT}/08-story.png` })
console.log('→ 08-story')
await shot('09-messages', { path: '/messages' })
await shot('10-conversation', { path: '/messages/t_1' })
await shot('11-profil', { path: '/profil' })

// 12-15. Créateur
await seed(STATE.creator)
await shot('12-feed-createur')
await shot('13-demandes', { path: '/demandes' })
await shot('14-inviter', { path: '/inviter' })
await shot('15-studio', { path: '/studio' })
await shot('16-file', { path: '/studio/file' })
await shot('17-revenus', { path: '/studio/stats' })
await shot('18-compte-createur', { path: '/profil' })

// 16. Desktop
const wide = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1.5, locale: 'fr-FR' })
const wp = await wide.newPage()
await wp.addInitScript((s) => window.localStorage.setItem('ephemere.v3', JSON.stringify(s)), STATE.subscriber)
await wp.goto(BASE, { waitUntil: 'networkidle' })
await wp.waitForTimeout(1200)
await wp.screenshot({ path: `${OUT}/19-desktop.png` })
console.log('→ 19-desktop')

await browser.close()

console.log('\n--- erreurs console ---')
console.log(errors.length ? errors.join('\n') : 'aucune')
