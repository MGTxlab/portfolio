import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { lockScroll, scrollToId } from '../lib/motion'
import { useTheme } from '../lib/theme'
import { MoonIcon, SunIcon } from './Icons'
import s from './Nav.module.css'

type NavId = 'a-propos' | 'parcours' | 'projets' | 'contact'
const LINKS: NavId[] = ['a-propos', 'parcours', 'projets', 'contact']
/** Sections observées → lien actif (« chiffres » appartient visuellement au parcours). */
const SECTION_TO_LINK: Record<string, NavId | null> = {
  accueil: null,
  'a-propos': 'a-propos',
  parcours: 'parcours',
  chiffres: 'parcours',
  projets: 'projets',
  contact: 'contact',
}

export function Nav({ sectionsReady }: { sectionsReady: boolean }) {
  const { t, lang, toggle } = useI18n()
  const { theme, toggle: toggleTheme } = useTheme()
  const [active, setActive] = useState<NavId | null>(null)
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const bubbleRef = useRef<HTMLSpanElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)

  const labels: Record<NavId, string> = {
    'a-propos': t.nav.about,
    parcours: t.nav.journey,
    projets: t.nav.projects,
    contact: t.nav.contact,
  }

  // Section active : celle qui traverse le milieu de l'écran
  useEffect(() => {
    const els = Object.keys(SECTION_TO_LINK)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(SECTION_TO_LINK[e.target.id] ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [sectionsReady])

  // La bulle or glisse vers le lien actif
  const placeBubble = useCallback(() => {
    const list = listRef.current
    const bubble = bubbleRef.current
    if (!list || !bubble) return
    const link = active ? list.querySelector<HTMLElement>(`[data-id="${active}"]`) : null
    if (!link) {
      bubble.style.opacity = '0'
      return
    }
    bubble.style.opacity = '1'
    bubble.style.width = `${link.offsetWidth}px`
    bubble.style.transform = `translateX(${link.offsetLeft}px)`
  }, [active])

  useLayoutEffect(() => {
    placeBubble()
  }, [placeBubble, lang])

  useEffect(() => {
    window.addEventListener('resize', placeBubble)
    document.fonts?.ready.then(placeBubble)
    return () => window.removeEventListener('resize', placeBubble)
  }, [placeBubble])

  // Menu mobile : Échap pour fermer, défilement bloqué
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        burgerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // laisse le menu se fermer (et le défilement se débloquer) avant de défiler
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <header className={s.header}>
      <nav className={s.pill} aria-label={t.a11y.mainNav}>
        <a className={s.logo} href="#accueil" onClick={go('accueil')} aria-label={`${t.nav.home} · Mamadou dit Gaston TRAORÉ`}>
          MGT<span className={s.logoDot} aria-hidden="true" />
        </a>

        <ul className={s.links} ref={listRef}>
          <span className={s.bubble} ref={bubbleRef} aria-hidden="true" />
          {LINKS.map((id) => (
            <li key={id}>
              <a
                data-id={id}
                href={`#${id}`}
                className={s.link}
                aria-current={active === id ? 'true' : undefined}
                onClick={go(id)}
              >
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>

        <button type="button" className={s.lang} onClick={toggle} aria-label={t.a11y.langSwitch}>
          <span aria-hidden="true" className={lang === 'fr' ? s.on : ''}>FR</span>
          <span aria-hidden="true" className={s.sep}>/</span>
          <span aria-hidden="true" className={lang === 'en' ? s.on : ''}>EN</span>
        </button>

        <button
          type="button"
          className={s.theme}
          onClick={toggleTheme}
          aria-label={theme === 'light' ? t.a11y.toDark : t.a11y.toLight}
          title={theme === 'light' ? t.a11y.toDark : t.a11y.toLight}
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>

        <button
          ref={burgerRef}
          type="button"
          className={s.burger}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={s.burgerLines} data-open={open || undefined} aria-hidden="true" />
        </button>
      </nav>

      <div id="menu-mobile" className={s.sheet} data-open={open || undefined} hidden={!open}>
        <ul>
          {LINKS.map((id, i) => (
            <li key={id} style={{ animationDelay: `${60 + i * 40}ms` }}>
              <a href={`#${id}`} onClick={go(id)} aria-current={active === id ? 'true' : undefined}>
                <span className={s.sheetIndex} aria-hidden="true">0{i + 1}</span>
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
