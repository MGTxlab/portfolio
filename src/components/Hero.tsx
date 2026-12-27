import { Fragment, useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { gsap, reducedMotion, scrollToId } from '../lib/motion'
import { shouldUseStaticHero } from '../lib/device'
import { site } from '../content'
import { NetworkStatic } from './NetworkStatic'
import { Sky } from './Sky'
import { Terminal } from './Terminal'
import { NeuralBrain } from './NeuralBrain'
import { Typewriter } from './Typewriter'
import { ArrowRightIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons'
import s from './Hero.module.css'

/** « texte *mis en valeur* » → <em> pour les passages entre astérisques */
function emphasize(text: string, className: string) {
  return text.split('*').map((part, i) =>
    i % 2 ? (
      <em key={i} className={className}>
        {part}
      </em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)
  const [useWebGL] = useState(() => !shouldUseStaticHero())
  const [webglReady, setWebglReady] = useState(false)
  const [armed, setArmed] = useState(false)

  // La scène WebGL démarre à la première interaction (ou après 5 s) : le SVG identique s'affiche en attendant,
  // et le chargement initial reste léger.
  useEffect(() => {
    if (!useWebGL || !ready) return
    const events = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'] as const
    const arm = () => setArmed(true)
    events.forEach((e) => window.addEventListener(e, arm, { once: true, passive: true }))
    const timer = window.setTimeout(arm, 5000)
    return () => {
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, arm))
    }
  }, [useWebGL, ready])

  // Entrée du hero, jouée quand l'écran de chargement s'efface
  useEffect(() => {
    if (!ready || reducedMotion() || !root.current) return
    const ctx = gsap.context(() => {
      // le titre (élément LCP) reste opaque : il ne fait que glisser
      gsap.fromTo('#hero-title', { y: 24 }, { y: 0, duration: 0.9, ease: 'power3.out', delay: 0.05, clearProps: 'transform' })
      gsap.fromTo(
        '[data-hero]:not(#hero-title)',
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.05, clearProps: 'transform' },
      )
    }, root)
    return () => ctx.revert()
  }, [ready])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    scrollToId(id)
  }

  return (
    <section id="accueil" className={s.hero} ref={root} aria-labelledby="hero-title">
      {useWebGL && ready && armed && <Sky anchorId="hero-visual" onReady={() => setWebglReady(true)} />}
      <div className={`container ${s.grid}`}>
        <div className={s.copy}>
          <p className="eyebrow" data-hero>
            {t.hero.eyebrow}
          </p>
          <h1 id="hero-title" className={s.title} data-hero>
            {emphasize(t.hero.title, s.em)}
          </h1>
          <p className={s.subtitle} data-hero>
            {t.hero.subtitle}
          </p>
          <p className={s.roles} data-hero>
            <span className={s.rolesPrefix}>{t.hero.rolesPrefix}</span> <Typewriter words={t.hero.roles} className={s.role} />
          </p>

          <div className={s.ctas} data-hero>
            <a className="btn btn-primary" href="#projets" onClick={go('projets')}>
              {t.hero.ctaProjects}
              <ArrowRightIcon />
            </a>
            <a className="btn" href="#contact" onClick={go('contact')}>
              {t.hero.ctaContact}
            </a>
          </div>

          <div className={s.meta} data-hero>
            <p className={s.available}>
              <span className="pulse" aria-hidden="true" />
              {t.hero.availability}
            </p>
            <ul className={s.socials}>
              <li>
                <a className="icon-btn" href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (MGTxlab)">
                  <GitHubIcon />
                </a>
              </li>
              <li>
                <a className="icon-btn" href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LinkedInIcon />
                </a>
              </li>
              <li>
                <a className="icon-btn" href={`mailto:${site.email}`} aria-label={`Email : ${site.email}`}>
                  <MailIcon />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={s.visual} data-hero>
          <div id="hero-visual" className={s.netBox} role="img" aria-label={t.hero.visualLabel}>
            <NetworkStatic className={s.netSvg} hidden={webglReady} />
          </div>
          <div className={s.brainWrap}>
            <NeuralBrain title={t.hero.brainTitle} status={t.hero.brainStatus} label={t.hero.brainLabel} />
          </div>
          <div className={s.termWrap}>
            <Terminal title={t.hero.terminalTitle} demo={t.hero.demo} />
          </div>
        </div>
      </div>
    </section>
  )
}
