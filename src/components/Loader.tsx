import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { reducedMotion } from '../lib/motion'
import s from './Loader.module.css'

const DURATION = 1000 // montée du compteur
const HARD_CAP = 1500 // ne bloque jamais plus longtemps
const KEY = 'mgt-booted'

/** Faut-il jouer l'écran de chargement ? Non si mouvement réduit ou déjà vu dans cet onglet. */
export function shouldShowLoader() {
  if (reducedMotion()) return false
  try {
    return sessionStorage.getItem(KEY) !== '1'
  } catch {
    return true
  }
}

export function Loader({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const [leaving, setLeaving] = useState(false)
  const countRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    let raf = 0
    let finished = false
    const start = performance.now()
    const finish = () => {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      try {
        sessionStorage.setItem(KEY, '1')
      } catch {
        /* ignore */
      }
      setLeaving(true)
      doneRef.current()
    }
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION)
      const eased = 1 - Math.pow(1 - p, 3)
      const v = Math.round(eased * 100)
      if (countRef.current) countRef.current.textContent = String(v).padStart(3, '0')
      if (barRef.current) barRef.current.style.transform = `scaleX(${eased})`
      if (p < 1) raf = requestAnimationFrame(tick)
      else window.setTimeout(finish, 120)
    }
    raf = requestAnimationFrame(tick)
    const cap = window.setTimeout(finish, HARD_CAP)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(cap)
    }
  }, [])

  return (
    <div className={`${s.loader} ${leaving ? s.leaving : ''}`} aria-hidden="true">
      <div className={s.box}>
        <p className={s.count}>
          <span ref={countRef}>000</span>
          <span className={s.pct}>%</span>
        </p>
        <span className={s.track}>
          <span ref={barRef} className={s.bar} />
        </span>
        <p className={s.line}>
          <span className={s.prompt}>&gt;</span> {t.loader.line}
        </p>
      </div>
    </div>
  )
}
