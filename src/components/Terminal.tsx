import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/motion'
import s from './Terminal.module.css'

interface Reading {
  hum: number
  n: number
  p: number
  k: number
}
interface Line {
  id: number
  tag: 'NeoSens' | 'MQTT'
  text: string
  reading?: Reading
}

/** Évènement émis à chaque mesure (le réseau de neurones du hero s'en sert pour « réfléchir »). */
export const READING_EVENT = 'neosens:reading'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const jitter = (amp: number) => (Math.random() * 2 - 1) * amp

// Profils de sol factices, un par parcelle : sec, riche, moyen, pauvre, humide, intermédiaire
const PLOTS: Reading[] = [
  { hum: 22, n: 31, p: 14, k: 48 },
  { hum: 41, n: 57, p: 27, k: 66 },
  { hum: 34, n: 48, p: 22, k: 61 },
  { hum: 17, n: 24, p: 11, k: 39 },
  { hum: 48, n: 64, p: 31, k: 75 },
  { hum: 29, n: 40, p: 18, k: 54 },
]

/** Mesures factices, clairement marquées « démo » : chaque parcelle a son profil, qui dérive lentement. */
function makeFeed() {
  let plot = Math.floor(Math.random() * PLOTS.length)
  let id = 0
  let tick = Math.random() * 100
  const drift = PLOTS.map(() => ({ hum: 0, n: 0, p: 0, k: 0 }))
  return (): Line[] => {
    plot = (plot + 1) % PLOTS.length
    tick += 1
    const base = PLOTS[plot]
    const d = drift[plot]
    // dérive lente (le sol sèche, les nutriments bougent), bornée
    d.hum = clamp(d.hum + jitter(3), -8, 8)
    d.n = clamp(d.n + jitter(4), -10, 10)
    d.p = clamp(d.p + jitter(2), -5, 5)
    d.k = clamp(d.k + jitter(4), -10, 10)
    const r: Reading = {
      hum: Math.round(clamp(base.hum + d.hum + jitter(2) + Math.sin(tick / 5) * 3, 8, 65)),
      n: Math.round(clamp(base.n + d.n + jitter(3), 10, 90)),
      p: Math.round(clamp(base.p + d.p + jitter(2), 5, 45)),
      k: Math.round(clamp(base.k + d.k + jitter(3), 20, 95)),
    }
    return [
      { id: id++, tag: 'NeoSens', text: '', reading: r },
      { id: id++, tag: 'MQTT', text: `publish → farm/plot-0${plot + 1}/soil   ✓` },
    ]
  }
}

const pad = (v: number) => String(v).padStart(2, ' ')

function ReadingText({ r, valueClass }: { r: Reading; valueClass: string }) {
  return (
    <>
      humidité sol : <b className={valueClass}>{pad(r.hum)}</b> %   N : <b className={valueClass}>{pad(r.n)}</b>   P :{' '}
      <b className={valueClass}>{pad(r.p)}</b>   K : <b className={valueClass}>{pad(r.k)}</b>
    </>
  )
}

export function Terminal({ title, demo }: { title: string; demo: string }) {
  const feed = useRef(makeFeed())
  const [lines, setLines] = useState<Line[]>(() => [...feed.current(), ...feed.current()])
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reducedMotion()) return
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (rootRef.current) io.observe(rootRef.current)
    let half = 0
    let pending: Line[] = []
    const timer = window.setInterval(() => {
      if (!visible || document.hidden) return
      if (half === 0) pending = feed.current()
      const next = pending[half]
      half = (half + 1) % 2
      setLines((l) => [...l, next].slice(-7))
      if (next.reading) window.dispatchEvent(new CustomEvent(READING_EVENT, { detail: next.reading }))
    }, 1100)
    return () => {
      clearInterval(timer)
      io.disconnect()
    }
  }, [])

  return (
    <div className={s.term} ref={rootRef}>
      <div className={s.bar}>
        <span className={s.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.title}>{title}</span>
        <span className={s.demo}>
          <span className="pulse pulse-red" aria-hidden="true" />
          {demo}
        </span>
      </div>
      {/* données factices : masquées aux lecteurs d'écran */}
      <div className={s.body} aria-hidden="true">
        {lines.map((l) => (
          <p key={l.id} className={s.line}>
            <span className={l.tag === 'MQTT' ? s.tagMqtt : s.tag}>[{l.tag}]</span>
            {l.tag === 'MQTT' ? '   ' : ' '}
            {l.reading ? (
              <ReadingText r={l.reading} valueClass={s.value} />
            ) : l.text.endsWith('✓') ? (
              <>
                {l.text.slice(0, -1)}
                <span className={s.ok}>✓</span>
              </>
            ) : (
              l.text
            )}
          </p>
        ))}
        <p className={s.line}>
          <span className={s.prompt}>$</span> <span className="caret" />
        </p>
      </div>
    </div>
  )
}
