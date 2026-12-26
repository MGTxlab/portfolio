// Convertit les images sources (assets/) en WebP optimisés dans src/assets/img/.
// Usage : node scripts/images.mjs   (à relancer si tu remplaces une capture ou la photo)
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const OUT = 'src/assets/img'
mkdirSync(OUT, { recursive: true })

const jobs = [
  // captures : 2 largeurs (cartes en 1x / 2x)
  ...['kalanieta', 'gymcloset', 'asemcentrale'].flatMap((n) =>
    [640, 1200].map((w) => ({ src: `assets/captures/${n}.jpg`, out: `${OUT}/${n}-${w}.webp`, w })),
  ),
  // photo : 2 largeurs
  ...[400, 720].map((w) => ({ src: 'assets/photo/gaston.jpg', out: `${OUT}/gaston-${w}.webp`, w })),
]

for (const j of jobs) {
  const info = await sharp(j.src).resize({ width: j.w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(j.out)
  console.log(`${j.out}  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} Ko`)
}
