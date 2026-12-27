import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/motion'
import { READING_EVENT } from './Terminal'
import s from './NeuralBrain.module.css'

/**
 * Réseau de neurones en forme de cerveau (Canvas 2D, léger).
 * Les neurones sont tirés dans une silhouette de cerveau vue de profil et rangés en couches
 * de gauche (entrées) à droite (sorties). Des influx voyagent de couche en couche ; chaque
 * mesure du terminal NeoSens déclenche une vague (le modèle « analyse » la donnée).
 * Statique (une seule image) si mouvement réduit.
 */

// Silhouette du cerveau (profil gauche), repère 200 × 150
const BRAIN =
  'M40 95C22 92 14 72 22 56C24 34 44 18 70 16C86 6 112 6 126 14C150 12 176 28 180 52C190 70 182 92 166 98C170 112 158 124 142 120C132 126 120 122 116 114L112 128C110 136 100 136 100 128L102 110C88 112 74 116 62 108C52 112 42 104 40 95Z'
// Quelques sillons (scissure de Rolando, scissure latérale, lobes) pour la lecture « cerveau »
const SULCI = [
  'M104 12C98 38 112 58 102 86',
  'M58 92C82 78 112 80 146 90',
  'M146 18C138 38 150 52 144 72',
  'M66 22C60 40 70 54 62 74',
  'M150 100C146 108 138 112 128 112',
]

const W = 200
const H = 150
const LAYERS = 6

interface Neuron {
  x: number
  y: number
  layer: number
  act: number // activation 0 → 1 (décroît)
  hover: number
}
interface Pulse {
  from: number
  to: number
  t: number
  speed: number
  green: boolean
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildBrain(ctx: CanvasRenderingContext2D) {
  const shape = new Path2D(BRAIN)
  const rand = mulberry32(7)
  const neurons: Neuron[] = []
  let guard = 0
  // pas de neurone dans le tronc cérébral (y > 118 au centre-bas)
  while (neurons.length < 64 && guard++ < 6000) {
    const x = 16 + rand() * 172
    const y = 8 + rand() * 116
    if (!ctx.isPointInPath(shape, x, y)) continue
    if (neurons.some((n) => (n.x - x) ** 2 + (n.y - y) ** 2 < 11 * 11)) continue
    neurons.push({ x, y, layer: 0, act: 0, hover: 0 })
  }
  const minX = Math.min(...neurons.map((n) => n.x))
  const maxX = Math.max(...neurons.map((n) => n.x))
  neurons.forEach((n) => (n.layer = Math.min(LAYERS - 1, Math.floor(((n.x - minX) / (maxX - minX + 0.01)) * LAYERS))))
  // connexions : chaque neurone vers ses 2-3 plus proches de la couche suivante
  const out: number[][] = neurons.map(() => [])
  const edges: [number, number][] = []
  neurons.forEach((n, i) => {
    const next = neurons
      .map((m, j) => ({ j, d: (m.x - n.x) ** 2 + (m.y - n.y) ** 2, m }))
      .filter((o) => o.m.layer === n.layer + 1)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2 + (i % 2))
    for (const { j } of next) {
      out[i].push(j)
      edges.push([i, j])
    }
  })
  return { shape, neurons, edges, out }
}

function readColors(el: Element) {
  const cs = getComputedStyle(el)
  return {
    gold: '#e8b33d',
    goldSoft: '#f3ce73',
    green: '#2bc07f',
    node: cs.getPropertyValue('--brain-node').trim() || '#6f877c',
    line: cs.getPropertyValue('--brain-line').trim() || 'rgba(159,179,169,0.16)',
    outline: cs.getPropertyValue('--brain-outline').trim() || 'rgba(232,179,61,0.35)',
  }
}

export function NeuralBrain({ title, status, label }: { title: string; status: string; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const box = boxRef.current
    if (!canvas || !box) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { shape, neurons, edges, out } = buildBrain(ctx)
    const sulci = SULCI.map((d) => new Path2D(d))
    const inputs = neurons.map((n, i) => (n.layer === 0 ? i : -1)).filter((i) => i >= 0)
    const pulses: Pulse[] = []
    const reduce = reducedMotion()
    let colors = readColors(box)
    let scale = 1
    let ox = 0
    let oy = 0
    let dpr = 1
    const mouse = { x: -999, y: -999 }

    const resize = () => {
      const r = box.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      scale = Math.min(r.width / W, r.height / H) * 0.96
      ox = (r.width - W * scale) / 2
      oy = (r.height - H * scale) / 2
      if (reduce) draw()
    }

    const fire = (count: number) => {
      for (let k = 0; k < count; k++) {
        const i = inputs[Math.floor(Math.random() * inputs.length)]
        neurons[i].act = 1
        for (const j of out[i]) if (pulses.length < 90) pulses.push({ from: i, to: j, t: 0, speed: 1.6 + Math.random() * 1.2, green: Math.random() < 0.25 })
      }
    }

    const draw = () => {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy)
      ctx.clearRect(-ox / scale, -oy / scale, canvas.width / (dpr * scale), canvas.height / (dpr * scale))
      // silhouette + sillons
      ctx.lineWidth = 1.1
      ctx.strokeStyle = colors.outline
      ctx.stroke(shape)
      ctx.lineWidth = 0.7
      ctx.globalAlpha = 0.5
      for (const p of sulci) ctx.stroke(p)
      ctx.globalAlpha = 1
      // synapses
      ctx.lineWidth = 0.6
      for (const [a, b] of edges) {
        const A = neurons[a]
        const B = neurons[b]
        const lit = Math.max(A.act, B.act, A.hover, B.hover)
        ctx.strokeStyle = lit > 0.05 ? `rgba(232,179,61,${0.12 + lit * 0.55})` : colors.line
        ctx.beginPath()
        ctx.moveTo(A.x, A.y)
        ctx.lineTo(B.x, B.y)
        ctx.stroke()
      }
      // influx
      for (const p of pulses) {
        const A = neurons[p.from]
        const B = neurons[p.to]
        const x = A.x + (B.x - A.x) * p.t
        const y = A.y + (B.y - A.y) * p.t
        ctx.fillStyle = p.green ? colors.green : colors.goldSoft
        ctx.globalAlpha = 0.25
        ctx.beginPath()
        ctx.arc(x, y, 3.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.beginPath()
        ctx.arc(x, y, 1.3, 0, Math.PI * 2)
        ctx.fill()
      }
      // neurones
      for (const n of neurons) {
        const a = Math.max(n.act, n.hover)
        if (a > 0.05) {
          ctx.fillStyle = colors.gold
          ctx.globalAlpha = a * 0.3
          ctx.beginPath()
          ctx.arc(n.x, n.y, 4 + a * 3, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1
        }
        ctx.fillStyle = a > 0.05 ? colors.gold : colors.node
        ctx.beginPath()
        ctx.arc(n.x, n.y, 1.7 + a * 0.9, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(box)
    const themeObs = new MutationObserver(() => {
      colors = readColors(box)
      if (reduce) draw()
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    if (reduce) {
      // image fixe : quelques neurones allumés
      neurons.forEach((n, i) => (n.act = i % 9 === 0 ? 0.8 : 0))
      draw()
      return () => {
        ro.disconnect()
        themeObs.disconnect()
      }
    }

    // animation, en pause hors écran ou onglet caché
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(box)
    const onReading = () => fire(2)
    window.addEventListener(READING_EVENT, onReading)
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      mouse.x = (e.clientX - r.left - ox) / scale
      mouse.y = (e.clientY - r.top - oy) / scale
    }
    const onLeave = () => {
      mouse.x = mouse.y = -999
    }
    box.addEventListener('pointermove', onMove)
    box.addEventListener('pointerleave', onLeave)

    let raf = 0
    let last = performance.now()
    let idle = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible || document.hidden) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // activité spontanée de fond
      idle += dt
      if (idle > 1.6) {
        idle = 0
        fire(1)
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.t += dt * p.speed
        if (p.t >= 1) {
          pulses.splice(i, 1)
          const n = neurons[p.to]
          n.act = 1
          // le neurone atteint transmet à une partie de ses voisins suivants
          for (const j of out[p.to]) if (Math.random() < 0.42 && pulses.length < 60) pulses.push({ from: p.to, to: j, t: 0, speed: 1.6 + Math.random() * 1.2, green: p.green })
        }
      }
      for (const n of neurons) {
        n.act = Math.max(0, n.act - dt * 1.8)
        const d = Math.hypot(n.x - mouse.x, n.y - mouse.y)
        const target = d < 26 ? 1 - d / 26 : 0
        n.hover += (target - n.hover) * 0.15
      }
      draw()
    }
    fire(3)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      themeObs.disconnect()
      window.removeEventListener(READING_EVENT, onReading)
      box.removeEventListener('pointermove', onMove)
      box.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className={s.card}>
      <div className={s.bar}>
        <span className={s.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.title}>{title}</span>
        <span className={s.status}>
          <span className="pulse" aria-hidden="true" />
          {status}
        </span>
      </div>
      <div className={s.box} ref={boxRef} role="img" aria-label={label}>
        <canvas ref={canvasRef} className={s.canvas} />
      </div>
    </div>
  )
}
