import { useEffect, useRef, useState } from 'react'
import { filtered, lerp, raw, smoothstep, stepped } from '../lib/signal'
import { reducedMotion } from '../lib/motion'
import s from './SignalRail.module.css'

/**
 * « L'éclair » : un signal doré part du bas du hero et descend le long de la marge gauche.
 * Il se trace au fil du défilement, sa tête lumineuse suit la lecture, et il change d'état
 * à chaque section (brut → filtré → quantifié → calme) jusqu'au point de décision (le contact).
 *
 * Marquage :
 *   [data-signal-state="raw|filtered|stepped|calm"] sur les sections
 * Mesure : uniquement la position des sections (jamais leur contenu), pour ne pas forcer
 * la mise en page des sections différées (content-visibility).
 */

type State = 'raw' | 'filtered' | 'stepped' | 'calm'
interface Pt {
  x: number
  y: number
  vy: number // position « virtuelle » croissante (la fin du tracé tourne à l'horizontale)
  len: number
}
interface Geo {
  w: number
  h: number
  d: string
  total: number
  pts: Pt[]
  start: { x: number; y: number }
  dots: { x: number; y: number }[]
  end: { x: number; y: number; vy: number }
}

const SCALE = 6 // px par unité de bruit
const EYEBROW = 10 // centre de la ligne d'étiquette, sous le haut de la section

function measure(main: HTMLElement): Geo | null {
  const hero = main.querySelector<HTMLElement>('#accueil')
  const heroBox = hero?.querySelector<HTMLElement>('.container')
  const sections = [...main.querySelectorAll<HTMLElement>('[data-signal-state]')]
  if (!hero || !heroBox || sections.length < 2) return null

  const w = main.clientWidth
  const h = main.scrollHeight
  const contentLeft = heroBox.offsetLeft + parseFloat(getComputedStyle(heroBox).paddingLeft)
  const gap = Math.min(56, Math.max(10, contentLeft * 0.45))
  const railX = contentLeft - gap
  const amp = Math.max(3, Math.min(20, railX - 4, gap - 6))

  const regions = sections.map((el) => {
    const top = el.offsetTop
    return { state: (el.dataset.signalState || 'raw') as State, top, mark: top + parseFloat(getComputedStyle(el).paddingTop) + EYEBROW }
  })
  const last = regions[regions.length - 1]
  const startY = hero.offsetTop + hero.offsetHeight - 36
  const endY = last.mark
  const endX = contentLeft - 24
  const marks = regions.slice(0, -1).map((r) => r.mark)

  const valueAt = (y: number) => {
    const t = (y - startY) / SCALE
    const fns: Record<State, number> = { raw: raw(t), filtered: filtered(t), stepped: stepped(t, 7), calm: filtered(t) * 0.45 }
    let v = 0
    let wsum = 0
    for (let i = 0; i < regions.length; i++) {
      const a = regions[i].top
      const b = i === regions.length - 1 ? Infinity : regions[i + 1].top
      const wgt = (i === 0 ? 1 : smoothstep(a - 90, a + 90, y)) * (b === Infinity ? 1 : 1 - smoothstep(b - 90, b + 90, y))
      v += wgt * fns[regions[i].state]
      wsum += wgt
    }
    v /= wsum || 1
    // calme au départ, à l'arrivée, et à chaque point d'échantillon
    let q = smoothstep(startY, startY + 90, y) * (1 - smoothstep(endY - 320, endY - 70, y))
    for (const m of marks) q *= smoothstep(6, 60, Math.abs(y - m))
    return v * q
  }

  const pts: Pt[] = []
  let len = 0
  const push = (x: number, y: number, vy: number) => {
    const p = pts[pts.length - 1]
    if (p) len += Math.hypot(x - p.x, y - p.y)
    pts.push({ x, y, vy, len })
  }
  const r = Math.max(6, Math.min(28, endX - railX - 2))
  for (let y = startY; y <= endY - r; y += 4) push(railX + valueAt(y) * amp, y, y)
  // virage doux vers la droite, puis le point de décision
  let vy = pts[pts.length - 1]?.vy ?? startY
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2)
    push(railX + r - r * Math.cos(a), endY - r + r * Math.sin(a), (vy += 4))
  }
  const fromX = railX + r
  const steps = Math.max(1, Math.round((endX - fromX) / 6))
  for (let i = 1; i <= steps; i++) push(fromX + ((endX - fromX) * i) / steps, endY, (vy += 4))

  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('')
  return {
    w,
    h,
    d,
    total: len,
    pts,
    start: { x: railX, y: startY },
    dots: marks.map((y) => ({ x: railX + valueAt(y) * amp, y })),
    end: { x: endX, y: endY, vy },
  }
}

/** longueur tracée pour une position virtuelle donnée (recherche dichotomique) */
function drawnLen(g: Geo, head: number) {
  const p = g.pts
  if (head <= p[0].vy) return 0
  if (head >= p[p.length - 1].vy) return g.total
  let lo = 0
  let hi = p.length - 1
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (p[m].vy <= head) lo = m
    else hi = m
  }
  const k = (head - p[lo].vy) / (p[hi].vy - p[lo].vy || 1)
  return lerp(p[lo].len, p[hi].len, k)
}

function pointAt(g: Geo, l: number) {
  const p = g.pts
  let lo = 0
  let hi = p.length - 1
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (p[m].len <= l) lo = m
    else hi = m
  }
  const k = (l - p[lo].len) / (p[hi].len - p[lo].len || 1)
  return { x: lerp(p[lo].x, p[hi].x, k), y: lerp(p[lo].y, p[hi].y, k) }
}

export function SignalRail() {
  const svgRef = useRef<SVGSVGElement>(null)
  const [geo, setGeo] = useState<Geo | null>(null)

  // Mesure, puis nouvelle mesure quand la page change de hauteur (sections différées, langue, polices)
  useEffect(() => {
    const main = svgRef.current?.parentElement
    if (!main) return
    let raf = 0
    let lastKey = ''
    const run = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const g = measure(main)
        const key = g ? `${g.w}|${g.h}|${g.end.y}|${g.start.x}` : ''
        if (key === lastKey) return
        lastKey = key
        setGeo(g)
      })
    }
    run()
    document.fonts?.ready.then(run)
    const ro = new ResizeObserver(run)
    ro.observe(main)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  // Tracé piloté par le défilement : la tête suit le regard (62 % de la hauteur d'écran)
  useEffect(() => {
    const svg = svgRef.current
    const main = svg?.parentElement
    if (!geo || !svg || !main) return
    const path = svg.querySelector<SVGPathElement>('[data-draw]')!
    const glow = svg.querySelector<SVGPathElement>('[data-glow]')!
    const head = svg.querySelector<SVGGElement>('[data-head]')!
    const dots = [...svg.querySelectorAll<SVGGElement>('[data-dot]')]
    const end = svg.querySelector<SVGGElement>('[data-end]')!
    const reduce = reducedMotion()
    for (const p of [path, glow]) p.style.strokeDasharray = `${geo.total} ${geo.total + 2}`

    let last = NaN
    let raf = 0
    const update = () => {
      raf = 0
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const pos = reduce || atBottom ? Infinity : window.scrollY + window.innerHeight * 0.62 - (main.getBoundingClientRect().top + window.scrollY)
      if (pos === last) return
      last = pos
      const l = drawnLen(geo, pos)
      const off = String(geo.total - l)
      path.style.strokeDashoffset = off
      glow.style.strokeDashoffset = off
      const moving = l > 0 && l < geo.total && !reduce
      head.style.opacity = moving ? '1' : '0'
      if (moving) {
        const p = pointAt(geo, l)
        head.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
      }
      geo.dots.forEach((d, i) => dots[i]?.classList.toggle(s.on, pos >= d.y))
      end.classList.toggle(s.on, pos >= geo.end.vy)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [geo])

  return (
    <svg
      ref={svgRef}
      className={s.svg}
      width={geo?.w ?? 0}
      height={geo?.h ?? 0}
      viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {geo && (
        <>
          <path className={s.track} d={geo.d} />
          <path data-glow className={s.glow} d={geo.d} />
          <path data-draw className={s.draw} d={geo.d} />
          <circle className={s.origin} cx={geo.start.x} cy={geo.start.y} r={3} />
          {geo.dots.map((d, i) => (
            <g key={i} data-dot className={s.dot} transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)})`}>
              <circle r={5.5} className={s.ring} />
              <circle r={2.4} className={s.core} />
            </g>
          ))}
          <g data-end className={s.end} transform={`translate(${geo.end.x.toFixed(1)} ${geo.end.y.toFixed(1)})`}>
            <circle r={11} className={s.halo} />
            <circle r={5} className={s.core} />
          </g>
          <g data-head className={s.head} style={{ opacity: 0 }}>
            <circle r={14} className={s.headGlow} />
            <circle r={6} className={s.halo} />
            <circle r={2.6} className={s.spark} />
          </g>
        </>
      )}
    </svg>
  )
}
