import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { gsap, onNear, reducedMotion, ScrollTrigger } from '../lib/motion'
import type { TabId } from '../content'
import { ProjectCard } from './ProjectCard'
import { ProjectPanel } from './ProjectPanel'
import { StackGrid } from './StackGrid'
import s from './Projects.module.css'

const TABS: TabId[] = ['shipped', 'data', 'academic', 'stack']

export function Projects() {
  const { t } = useI18n()
  const [tab, setTab] = useState<TabId>('shipped')
  const [openId, setOpenId] = useState<string | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const firstShow = useRef(true)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const items = t.projects.items.filter((p) => p.tab === tab)
  const open = t.projects.items.find((p) => p.id === openId) ?? null // suit la langue active

  // Les cartes apparaissent une par une : à la première entrée à l'écran, puis à chaque changement d'onglet
  useEffect(() => {
    const grid = gridRef.current
    if (!grid || reducedMotion()) return
    const cards = grid.querySelectorAll('[data-card]')
    const play = () =>
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity,visibility' },
      )
    if (firstShow.current) {
      firstShow.current = false
      gsap.set(cards, { autoAlpha: 0, y: 24 })
      return onNear(grid, () => {
        const st = ScrollTrigger.create({ trigger: grid, start: 'top 85%', once: true, onEnter: play })
        return () => st.kill()
      })
    }
    const tween = play()
    return () => {
      tween.kill()
    }
  }, [tab])

  // Onglets accessibles : flèches gauche/droite, Début/Fin
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    if (next < 0) return
    e.preventDefault()
    setTab(TABS[next])
    tabRefs.current[next]?.focus()
  }

  const counts: Record<TabId, number> = {
    shipped: t.projects.items.filter((p) => p.tab === 'shipped').length,
    data: t.projects.items.filter((p) => p.tab === 'data').length,
    academic: t.projects.items.filter((p) => p.tab === 'academic').length,
    stack: t.projects.stack.length,
  }

  return (
    <section id="projets" data-signal-state="filtered" className="section defer" style={{ '--cis': '1500px' } as React.CSSProperties} aria-labelledby="projects-title">
      <div className="container">
        <header className="section-head">
          <p className="eyebrow" data-reveal>
            {t.projects.eyebrow}
          </p>
          <h2 id="projects-title" className="h2" data-reveal>
            {t.projects.title}
          </h2>
          <p className="lead" data-reveal>
            {t.projects.lead}
          </p>
        </header>

        <div className={s.tabs} role="tablist" aria-label={t.projects.tabsLabel} data-reveal>
          {TABS.map((id, i) => (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              id={`tab-${id}`}
              type="button"
              role="tab"
              className={s.tab}
              aria-selected={tab === id}
              aria-controls="projects-panel"
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {t.projects.tabs[id]}
              <span className={s.count} aria-hidden="true">
                {counts[id]}
              </span>
            </button>
          ))}
        </div>

        <div id="projects-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} ref={gridRef} className={s.panel}>
          {tab === 'stack' ? (
            <StackGrid />
          ) : (
            <div className={s.grid} data-count={items.length}>
              {items.map((p) => (
                <ProjectCard key={p.id} project={p} onDetails={(proj) => setOpenId(proj.id)} />
              ))}
            </div>
          )}
        </div>
      </div>
      <ProjectPanel project={open} onClose={() => setOpenId(null)} />
    </section>
  )
}
