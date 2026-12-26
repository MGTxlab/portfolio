import { useEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n'
import { gsap, onNear, reducedMotion } from '../lib/motion'
import type { TimelineEntry } from '../content'
import s from './Journey.module.css'

function Column({ title, items, accent }: { title: string; items: TimelineEntry[]; accent: 'gold' | 'green' }) {
  return (
    <div className={s.col} data-accent={accent}>
      <h3 className={s.colTitle} data-reveal>
        {title}
      </h3>
      <ol className={s.list}>
        <span className={s.rail} aria-hidden="true">
          <span className={s.railFill} data-rail />
        </span>
        {items.map((it) => (
          <li key={it.title} className={s.item} data-reveal>
            <span className={s.dot} aria-hidden="true" />
            <p className={s.period}>{it.period}</p>
            <h4 className={s.title}>{it.title}</h4>
            <p className={s.org}>{it.org}</p>
            {it.detail && <p className={s.detail}>{it.detail}</p>}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Journey() {
  const { t } = useI18n()
  const root = useRef<HTMLElement>(null)

  // La ligne de temps se trace au fil du défilement
  useEffect(() => {
    if (reducedMotion() || !root.current) return
    return onNear(root.current, () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-rail]').forEach((el) => {
          gsap.fromTo(
            el,
            { scaleY: 0 },
            { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } },
          )
        })
      }, root)
      return () => ctx.revert()
    })
  }, [])

  return (
    <section
      id="parcours" data-signal-state="filtered"
      className="section defer"
      style={{ '--cis': '1100px' } as React.CSSProperties}
      ref={root}
      aria-labelledby="journey-title"
    >
      <div className="container">
        <header className="section-head">
          <p className="eyebrow" data-reveal>
            {t.journey.eyebrow}
          </p>
          <h2 id="journey-title" className="h2" data-reveal>
            {t.journey.title}
          </h2>
        </header>
        <div className={s.grid}>
          <Column title={t.journey.education.title} items={t.journey.education.items} accent="gold" />
          <Column title={t.journey.experience.title} items={t.journey.experience.items} accent="green" />
        </div>
      </div>
    </section>
  )
}
