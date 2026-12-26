import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null

/** Lenis branché sur le ticker GSAP : une seule boucle d'animation pour tout le site. */
export function startSmoothScroll() {
  if (reducedMotion() || lenis) return lenis
  lenis = new Lenis({ duration: 1.05, smoothWheel: true })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

/** Bloque / relance le défilement (panneau de détails, menu mobile). */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const offset = id === 'accueil' ? -200 : 0
  if (lenis) {
    const l = lenis
    // les sections différées peuvent changer de hauteur pendant le trajet : petite correction à l'arrivée
    l.scrollTo(el, {
      offset,
      onComplete: () => Math.abs(el.getBoundingClientRect().top - offset) > 4 && l.scrollTo(el, { offset, duration: 0.5 }),
    })
  } else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  // déplace aussi le focus pour les lecteurs d'écran / clavier
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

/**
 * Apparitions au défilement : chaque élément [data-reveal] apparaît une seule fois
 * (fondu + 24 px vers le haut, décalage de 0,08 s entre éléments qui entrent ensemble).
 * Avec prefers-reduced-motion, rien n'est masqué : le contenu est visible tout de suite.
 */
export function initReveals(root: ParentNode = document) {
  if (reducedMotion()) return () => {}
  const els = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-reveal]:not([data-revealed])'))
  if (!els.length) return () => {}
  els.forEach((el) => el.setAttribute('data-revealed', ''))
  gsap.set(els, { autoAlpha: 0, y: 24 })
  const triggers = ScrollTrigger.batch(els, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform' }),
  })
  return () => triggers.forEach((t) => t.kill())
}

/**
 * Exécute cb quand el arrive à moins d'un écran du viewport (IntersectionObserver, sans mesure forcée).
 * Les déclencheurs ScrollTrigger d'une section sont créés à ce moment-là : au chargement, le navigateur
 * n'a donc pas à mettre en page les sections différées (content-visibility).
 */
export function onNear(el: Element | null, cb: () => void | (() => void), margin = '0px 0px 100% 0px') {
  if (!el) return () => {}
  let cleanup: void | (() => void)
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      cleanup = cb()
    },
    { rootMargin: margin },
  )
  io.observe(el)
  return () => {
    io.disconnect()
    if (typeof cleanup === 'function') cleanup()
  }
}

/** Recalcule les déclencheurs quand la hauteur de la page change (sections différées, polices). */
export function watchLayout(target: Element) {
  let t = 0
  let last = target.getBoundingClientRect().height
  const ro = new ResizeObserver(() => {
    const h = target.getBoundingClientRect().height
    if (Math.abs(h - last) < 2) return
    last = h
    clearTimeout(t)
    t = window.setTimeout(() => ScrollTrigger.refresh(), 150)
  })
  ro.observe(target)
  return () => {
    clearTimeout(t)
    ro.disconnect()
  }
}

export { gsap, ScrollTrigger }
