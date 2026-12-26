import { useEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n'
import { finePointer } from '../lib/device'
import { reducedMotion } from '../lib/motion'
import s from './Projects.module.css'

/** Grille de familles de technologies ; la bordure lumineuse (dégradé conique) s'oriente vers le curseur. */
export function StackGrid() {
  const { t } = useI18n()
  const ref = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const grid = ref.current
    if (!grid || !finePointer() || reducedMotion()) return
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        grid.querySelectorAll<HTMLElement>('[data-stack-card]').forEach((card) => {
          const r = card.getBoundingClientRect()
          const cx = r.left + r.width / 2
          const cy = r.top + r.height / 2
          const angle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90
          // distance du curseur au bord de la carte → intensité de la lueur
          const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
          const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
          const glow = Math.max(0, 1 - Math.hypot(dx, dy) / 260)
          card.style.setProperty('--a', `${angle.toFixed(1)}deg`)
          card.style.setProperty('--o', glow.toFixed(2))
          card.style.setProperty('--x', `${e.clientX - r.left}px`)
          card.style.setProperty('--y', `${e.clientY - r.top}px`)
        })
      })
    }
    const leave = () => grid.querySelectorAll<HTMLElement>('[data-stack-card]').forEach((c) => c.style.setProperty('--o', '0'))
    window.addEventListener('pointermove', move, { passive: true })
    grid.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      grid.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <ul className={s.stackGrid} ref={ref}>
      {t.projects.stack.map((fam, i) => (
        <li key={fam.name} className={s.stackCard} data-stack-card data-card>
          <p className={s.stackIndex} aria-hidden="true">
            0{i + 1}
          </p>
          <h3 className={s.stackName}>{fam.name}</h3>
          <ul className={s.chips}>
            {fam.items.map((x) => (
              <li key={x} className="chip">
                {x}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
