/**
 * Verifie la page autonome : parcours des ecrans, releve des erreurs console.
 *   node standalone/verify.mjs
 */

import { chromium } from 'playwright'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'

const HERE = dirname(fileURLToPath(import.meta.url))
const FILE = 'file://' + resolve(HERE, 'dist/ephemere.html')
const OUT = process.env.OUT ?? resolve(HERE, 'dist/captures')
mkdirSync(OUT, { recursive: true })

const problems = []
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' })
const page = await browser.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, locale: 'fr-FR' })
page.on('console', (m) => m.type() === 'error' && problems.push(`[console] ${m.text()}`))
page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))

await page.goto(FILE)
await page.waitForTimeout(1200)
await page.screenshot({ path: `${OUT}/a-porte.png` })

// Franchir la porte d'âge
await page.getByRole('button', { name: /18 ans/ }).click()
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/b-feed.png` })

// Demander l'accès
await page.getByRole('link', { name: /Demander l’accès/ }).click()
await page.waitForTimeout(700)
await page.getByLabel('Votre pseudo').fill('thomas_69')
await page.getByRole('button', { name: /Envoyer ma demande/ }).click()
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/c-demande-envoyee.png` })

// Se mettre en créateur et accepter sa propre demande
await page.getByRole('button', { name: 'Régie de démonstration' }).click()
await page.getByRole('button', { name: /Créateur/ }).click()
await page.waitForTimeout(400)
await page.getByRole('button', { name: 'Régie de démonstration' }).click()
await page.evaluate(() => (window.location.hash = '/demandes'))
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/d-demandes.png` })

// Repasser abonné et payer
await page.getByRole('button', { name: 'Régie de démonstration' }).click()
await page.getByRole('button', { name: /Accepté/ }).click()
await page.waitForTimeout(400)
await page.getByRole('button', { name: 'Régie de démonstration' }).click()
await page.evaluate(() => (window.location.hash = '/rejoindre'))
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/e-payer.png` })
await page.getByRole('button', { name: /Payer/ }).click()
await page.waitForTimeout(800)
await page.getByRole('link', { name: /Voir les drops/ }).click()
await page.waitForTimeout(800)
await page.locator('[data-drop]').first().click()
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/f-story.png` })
await page.getByRole('button', { name: 'Fermer' }).click()
await page.waitForTimeout(500)

// Messages + fil de discussion
await page.getByRole('link', { name: /Messages/ }).click()
await page.waitForTimeout(600)
await page.getByRole('link', { name: /Marc L/ }).click()
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/g-conversation.png` })

// Route inexistante -> écran 404
await page.evaluate(() => (window.location.hash = '/nexiste-pas'))
await page.waitForTimeout(700)
await page.screenshot({ path: `${OUT}/h-404.png` })

// Revenus, côté créateur
await page.evaluate(() => (window.location.hash = '/'))
await page.waitForTimeout(500)
await page.getByRole('button', { name: 'Régie de démonstration' }).click()
await page.getByRole('button', { name: /Créateur/ }).click()
await page.waitForTimeout(400)
await page.getByRole('button', { name: 'Régie de démonstration' }).click()
await page.evaluate(() => (window.location.hash = '/studio/stats'))
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/i-revenus.png` })

await browser.close()

console.log(problems.length ? problems.join('\n') : '✓ aucune erreur console')
