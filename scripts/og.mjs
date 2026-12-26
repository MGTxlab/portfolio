// Génère public/og.png (1200×630, aperçu LinkedIn) à partir du vrai hero, et public/apple-touch-icon.png (180×180).
// Usage : npm run build && npm run preview  (dans un autre terminal), puis  npm run og
import { launch } from './browser.mjs'
import sharp from 'sharp'

const url = process.argv[2] ?? 'http://localhost:4173/'

// Icône Apple : rendu du favicon SVG
await sharp('public/favicon.svg', { density: 400 }).resize(180, 180).flatten({ background: '#070b0a' }).png().toFile('public/apple-touch-icon.png')
console.log('public/apple-touch-icon.png')

// Image OG : hero rendu en 1600×840, réduit à 1200×630
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 0.75 })
await page.addInitScript(() => sessionStorage.setItem('mgt-booted', '1')) // pas d'écran de chargement
try {
  await page.goto(url, { waitUntil: 'networkidle' })
} catch {
  console.error(`Impossible d'ouvrir ${url}. Lance d'abord « npm run build && npm run preview ».`)
  await browser.close()
  process.exit(1)
}
await page.addStyleTag({ content: 'header{display:none!important} .caret{display:none!important}' })
await page.waitForSelector('canvas[data-ready]', { timeout: 8000 }).catch(() => console.log('WebGL indisponible : version SVG'))
await page.waitForTimeout(1800)
// fige le texte qui s'écrit sur le premier rôle, en entier
await page.evaluate(() => {
  const role = document.querySelector('#hero-title ~ p span[aria-hidden]')
  if (role) role.textContent = 'Data Scientist'
})
await page.screenshot({ path: 'public/og.png', clip: { x: 0, y: 0, width: 1600, height: 840 } })
await browser.close()
const meta = await sharp('public/og.png').metadata()
console.log(`public/og.png ${meta.width}×${meta.height}`)
