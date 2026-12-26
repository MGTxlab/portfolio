import type { ImageKey } from '../content'
import kalanieta640 from './img/kalanieta-640.webp'
import kalanieta1200 from './img/kalanieta-1200.webp'
import gymcloset640 from './img/gymcloset-640.webp'
import gymcloset1200 from './img/gymcloset-1200.webp'
import asem640 from './img/asemcentrale-640.webp'
import asem1200 from './img/asemcentrale-1200.webp'
import gaston400 from './img/gaston-400.webp'
import gaston720 from './img/gaston-720.webp'

export interface Img {
  src: string
  srcSet: string
  width: number
  height: number
}

/** Captures WebP générées par scripts/images.mjs (dimensions réelles, pour éviter tout décalage de mise en page). */
export const screenshots: Record<ImageKey, Img> = {
  kalanieta: { src: kalanieta640, srcSet: `${kalanieta640} 640w, ${kalanieta1200} 1200w`, width: 1200, height: 913 },
  gymcloset: { src: gymcloset640, srcSet: `${gymcloset640} 640w, ${gymcloset1200} 1200w`, width: 1200, height: 900 },
  asemcentrale: { src: asem640, srcSet: `${asem640} 640w, ${asem1200} 1200w`, width: 1200, height: 913 },
}

export const portrait: Img = { src: gaston400, srcSet: `${gaston400} 400w, ${gaston720} 720w`, width: 720, height: 926 }
