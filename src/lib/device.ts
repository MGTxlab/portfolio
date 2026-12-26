import { reducedMotion } from './motion'

/** WebGL disponible ? (création d'un contexte jetable) */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

interface NavigatorHints extends Navigator {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

/**
 * Appareil faible ou mouvement réduit : on garde la version statique (SVG) du hero.
 * Critères : prefers-reduced-motion, économiseur de données, ≤ 2 cœurs ou ≤ 2 Go de RAM, pas de WebGL.
 */
export function shouldUseStaticHero(): boolean {
  if (reducedMotion()) return true
  const n = navigator as NavigatorHints
  if (n.connection?.saveData) return true
  if ((n.hardwareConcurrency ?? 8) <= 2) return true
  if ((n.deviceMemory ?? 8) <= 2) return true
  return !hasWebGL()
}

/** Souris précise avec survol : seule condition pour l'inclinaison 3D des cartes. */
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
