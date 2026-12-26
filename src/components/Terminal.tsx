import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../lib/motion'
import s from './Terminal.module.css'

interface Line {
  id: number
  tag: 'NeoSens' | 'MQTT'
  text: string
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const walk = (v: number, step: number, a: number, b: number) => clamp(Math.round(v + (Math.random() * 2 - 1) * step), a, b)

/** Mesures factices, clairement marquées « démo ». */
function makeFeed() {
  let hum = 34
  let n = 48
  let p = 22
  let k = 61
  let plot = 3
  let id = 0
  return (): Line[] => {
    hum = walk(hum, 2, 26, 44)
    n = walk(n, 2, 38, 58)
    p = walk(p, 1, 16, 30)
    k = walk(k, 2, 52, 70)
    plot = (plot % 6) + 1
    const pad = (v: number) => String(v).padStart(2, ' ')
    return [
      { id: id++, tag: 'NeoSens', text: `humidité sol : ${pad(hum)} %   N : ${pad(n)}   P : ${pad(p)}   K : ${pad(k)}` },
      { id: id++, tag: 'MQTT', text: `publish → farm/plot-0${plot}/soil   ✓` },
    ]
  }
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
            {l.text.endsWith('✓') ? (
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
