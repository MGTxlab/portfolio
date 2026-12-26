import { useEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n'
import { gsap, onNear, reducedMotion, ScrollTrigger } from '../lib/motion'
import s from './Stats.module.css'

export function Stats() {
  const { t, lang } = useI18n()
  const root = useRef<HTMLElement>(null)
  const played = useRef(false)
  const fmt = (v: number) => new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(v)

  // Compteurs : de 0 à la valeur, une seule fois, quand la section entre à l'écran
  useEffect(() => {
    const el = root.current
    if (!el || played.current || reducedMotion()) return
    const nums = Array.from(el.querySelectorAll<HTMLElement>('[data-count]'))
    nums.forEach((n) => (n.textContent = '0'))
    return onNear(el, () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        once: true,
        onEnter: () => {
          played.current = true
          nums.forEach((n, i) => {
            const target = Number(n.dataset.count)
            const o = { v: 0 }
            gsap.to(o, {
              v: target,
              duration: 1.8,
              delay: i * 0.08,
              ease: 'power3.out',
              onUpdate: () => (n.textContent = fmt(Math.round(o.v))),
            })
          })
        },
      })
      return () => st.kill()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Changement de langue après l'animation : remet le format des nombres à jour (1 500 / 1,500)
  useEffect(() => {
    if (!played.current) return
    root.current?.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => (n.textContent = fmt(Number(n.dataset.count))))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang])

  return (
    <section
      id="chiffres" data-signal-state="stepped"
      className={`section bogolan defer ${s.section}`}
      style={{ '--cis': '560px' } as React.CSSProperties}
      ref={root}
      aria-labelledby="stats-title"
    >
      <div className="container">
        <header className="section-head">
          <p className="eyebrow" data-reveal>
            {t.stats.eyebrow}
          </p>
          <h2 id="stats-title" className="h2" data-reveal>
            {t.stats.title}
          </h2>
        </header>
        <ul className={s.grid}>
          {t.stats.items.map((it) => (
            <li key={it.label} className={s.card} data-reveal>
              <p className={s.value}>
                {/* valeur finale lisible tout de suite par les lecteurs d'écran */}
                <span className="sr-only">
                  {fmt(it.value)}
                  {it.suffix}
                </span>
                <span aria-hidden="true">
                  <span data-count={it.value}>{fmt(it.value)}</span>
                  <span className={s.suffix}>{it.suffix}</span>
                </span>
              </p>
              <p className={s.label}>{it.label}</p>
              {it.sub && <p className={s.sub}>{it.sub}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
