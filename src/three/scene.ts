/**
 * Scène WebGL du site (chargée à la demande, jamais sur appareil faible) :
 *  - un ciel de particules fixe qui dérive doucement avec le défilement ;
 *  - le réseau de capteurs IoT, calé sur la zone visuelle du hero : les nœuds proches
 *    de la souris s'illuminent en or, des impulsions de données voyagent de lien en lien.
 * Une seule boucle de rendu, mise en pause quand l'onglet est caché.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import { buildNetwork } from '../lib/network'

const GOLD = new Color('#e8b33d')
const GOLD_SOFT = new Color('#f3ce73')
const GREEN = new Color('#1fa36b')
const NODE = new Color('#7f978c')
const STAR = new Color('#cfe0d7')

const pointVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  attribute float aPhase;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uTwinkle;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = mix(1.0, 0.55 + 0.45 * sin(uTime * (0.6 + aPhase) + aPhase * 12.0), uTwinkle);
    gl_PointSize = aSize * uPixelRatio * (6.0 / -mv.z);
    vColor = aColor;
    vAlpha = aAlpha * tw;
  }
`
const pointFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float a = (core * 0.35 + pow(core, 5.0) * 1.6) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

function pointsMaterial(pixelRatio: number, twinkle: number) {
  return new ShaderMaterial({
    vertexShader: pointVertex,
    fragmentShader: pointFragment,
    uniforms: { uPixelRatio: { value: pixelRatio }, uTime: { value: 0 }, uTwinkle: { value: twinkle } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
}

export interface SceneOptions {
  canvas: HTMLCanvasElement
  /** élément du DOM sur lequel caler le réseau (zone visuelle du hero) */
  anchor: HTMLElement
  compact: boolean // petit écran : moins de particules
}

export function createScene({ canvas, anchor, compact }: SceneOptions) {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.75)
  const renderer = new WebGLRenderer({ canvas, antialias: pixelRatio < 2, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(pixelRatio)
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.z = 6
  const halfFov = (camera.fov * Math.PI) / 360

  /* ---------- Ciel de particules ---------- */
  const starCount = compact ? 320 : 700
  const starGeo = new BufferGeometry()
  {
    const pos = new Float32Array(starCount * 3)
    const col = new Float32Array(starCount * 3)
    const size = new Float32Array(starCount)
    const alpha = new Float32Array(starCount)
    const phase = new Float32Array(starCount)
    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * 14
      pos[i * 3 + 1] = -16 + Math.random() * 26
      pos[i * 3 + 2] = -3 - Math.random() * 12
      const c = Math.random() < 0.07 ? GOLD_SOFT : STAR
      col.set([c.r, c.g, c.b], i * 3)
      size[i] = 1.5 + Math.random() * 3.5
      alpha[i] = 0.25 + Math.random() * 0.55
      phase[i] = Math.random()
    }
    starGeo.setAttribute('position', new BufferAttribute(pos, 3))
    starGeo.setAttribute('aColor', new BufferAttribute(col, 3))
    starGeo.setAttribute('aSize', new BufferAttribute(size, 1))
    starGeo.setAttribute('aAlpha', new BufferAttribute(alpha, 1))
    starGeo.setAttribute('aPhase', new BufferAttribute(phase, 1))
  }
  const starMat = pointsMaterial(pixelRatio, 1)
  const stars = new Points(starGeo, starMat)
  scene.add(stars)

  /* ---------- Réseau de capteurs ---------- */
  const net = buildNetwork(compact ? 28 : 38)
  const N = net.nodes.length
  const group = new Group()
  scene.add(group)

  const nodeGeo = new BufferGeometry()
  const nodePos = new Float32Array(N * 3)
  const nodeCol = new Float32Array(N * 3)
  const nodeSize = new Float32Array(N)
  const nodeAlpha = new Float32Array(N)
  const nodeBase: Color[] = []
  const nodeBaseSize: number[] = []
  net.nodes.forEach((n, i) => {
    nodePos.set([n.x, n.y, n.z], i * 3)
    nodeBase.push(n.gateway ? GREEN : NODE)
    nodeBaseSize.push(n.gateway ? 22 : 15)
  })
  nodeGeo.setAttribute('position', new BufferAttribute(nodePos, 3))
  nodeGeo.setAttribute('aColor', new BufferAttribute(nodeCol, 3))
  nodeGeo.setAttribute('aSize', new BufferAttribute(nodeSize, 1))
  nodeGeo.setAttribute('aAlpha', new BufferAttribute(nodeAlpha, 1))
  nodeGeo.setAttribute('aPhase', new BufferAttribute(new Float32Array(N), 1))
  const nodeMat = pointsMaterial(pixelRatio, 0)
  group.add(new Points(nodeGeo, nodeMat))

  const E = net.edges.length
  const lineGeo = new BufferGeometry()
  const linePos = new Float32Array(E * 6)
  const lineCol = new Float32Array(E * 6)
  net.edges.forEach(([a, b], e) => {
    const A = net.nodes[a]
    const B = net.nodes[b]
    linePos.set([A.x, A.y, A.z, B.x, B.y, B.z], e * 6)
  })
  lineGeo.setAttribute('position', new BufferAttribute(linePos, 3))
  lineGeo.setAttribute('color', new BufferAttribute(lineCol, 3))
  const lineMat = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending })
  group.add(new LineSegments(lineGeo, lineMat))

  /* ---------- Impulsions de données ---------- */
  const P = compact ? 9 : 16
  const pulses = Array.from({ length: P }, () => {
    const from = Math.floor(Math.random() * N)
    const nb = net.adjacency[from]
    return { from, to: nb.length ? nb[Math.floor(Math.random() * nb.length)] : from, t: Math.random(), speed: 0.35 + Math.random() * 0.5 }
  })
  const pulseGeo = new BufferGeometry()
  const pulsePos = new Float32Array(P * 3)
  const pulseCol = new Float32Array(P * 3)
  const pulseSize = new Float32Array(P)
  const pulseAlpha = new Float32Array(P)
  for (let i = 0; i < P; i++) {
    const c = i % 4 === 0 ? GREEN : GOLD
    pulseCol.set([c.r, c.g, c.b], i * 3)
    pulseSize[i] = 16
  }
  pulseGeo.setAttribute('position', new BufferAttribute(pulsePos, 3))
  pulseGeo.setAttribute('aColor', new BufferAttribute(pulseCol, 3))
  pulseGeo.setAttribute('aSize', new BufferAttribute(pulseSize, 1))
  pulseGeo.setAttribute('aAlpha', new BufferAttribute(pulseAlpha, 1))
  pulseGeo.setAttribute('aPhase', new BufferAttribute(new Float32Array(P), 1))
  const pulseMat = pointsMaterial(pixelRatio, 0)
  group.add(new Points(pulseGeo, pulseMat))

  /* ---------- Entrées ---------- */
  const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, sx: 0, sy: 0 }
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    mouse.x = e.clientX
    mouse.y = e.clientY
    mouse.nx = (e.clientX / window.innerWidth) * 2 - 1
    mouse.ny = (e.clientY / window.innerHeight) * 2 - 1
  }
  const onLeave = () => {
    mouse.x = mouse.y = -9999
  }
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)

  let width = 0
  let height = 0
  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  /* ---------- Boucle ---------- */
  const hover = new Float32Array(N)
  const tmp = new Vector3()
  const mixed = new Color()
  let last = performance.now()
  let time = 0
  let intro = 0 // apparition progressive du réseau

  const frame = () => {
    const now = performance.now()
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time += dt
    intro = Math.min(1, intro + dt * 0.8)
    starMat.uniforms.uTime.value = time

    // parallaxe douce de la souris
    mouse.sx += (mouse.nx - mouse.sx) * 0.04
    mouse.sy += (mouse.ny - mouse.sy) * 0.04

    // ciel : dérive avec le défilement
    stars.position.y = window.scrollY * 0.0011
    stars.rotation.y = mouse.sx * 0.04
    stars.rotation.x = mouse.sy * 0.03

    // réseau : calé sur la zone visuelle du hero
    const r = anchor.getBoundingClientRect()
    const onScreen = r.bottom > 0 && r.top < height && r.width > 0
    group.visible = onScreen
    if (onScreen) {
      const worldPerPx = (2 * camera.position.z * Math.tan(halfFov)) / height
      group.position.set((r.left + r.width / 2 - width / 2) * worldPerPx, -(r.top + r.height / 2 - height / 2) * worldPerPx, 0)
      group.scale.setScalar((Math.min(r.width, r.height * 1.15) / 2) * worldPerPx * 0.8 * (0.92 + 0.08 * intro))
      group.rotation.y = time * 0.06 + mouse.sx * 0.35
      group.rotation.x = Math.sin(time * 0.12) * 0.12 + mouse.sy * 0.2
      group.updateMatrixWorld()

      // nœuds proches de la souris → or
      for (let i = 0; i < N; i++) {
        tmp.fromArray(nodePos, i * 3).applyMatrix4(group.matrixWorld).project(camera)
        const px = (tmp.x * 0.5 + 0.5) * width
        const py = (-tmp.y * 0.5 + 0.5) * height
        const d = Math.hypot(px - mouse.x, py - mouse.y)
        const target = d < 150 ? 1 - d / 150 : 0
        hover[i] += (target - hover[i]) * 0.12
        mixed.copy(nodeBase[i]).lerp(GOLD, hover[i])
        nodeCol.set([mixed.r, mixed.g, mixed.b], i * 3)
        nodeSize[i] = nodeBaseSize[i] * (1 + hover[i] * 0.9)
        nodeAlpha[i] = (0.75 + 0.25 * Math.sin(time * 1.3 + i)) * intro
      }
      nodeGeo.attributes.aColor.needsUpdate = true
      nodeGeo.attributes.aSize.needsUpdate = true
      nodeGeo.attributes.aAlpha.needsUpdate = true

      // liens : très discrets, s'allument près de la souris
      for (let e = 0; e < E; e++) {
        const [a, b] = net.edges[e]
        const h = Math.max(hover[a], hover[b])
        const base = 0.11 * intro
        mixed.copy(NODE).multiplyScalar(base).lerp(GOLD, h * 0.75 * intro)
        lineCol.set([mixed.r, mixed.g, mixed.b, mixed.r, mixed.g, mixed.b], e * 6)
      }
      lineGeo.attributes.color.needsUpdate = true

      // impulsions : voyagent d'un nœud à un voisin, puis repartent
      for (let i = 0; i < P; i++) {
        const p = pulses[i]
        p.t += dt * p.speed
        if (p.t >= 1) {
          p.t = 0
          p.from = p.to
          const nb = net.adjacency[p.from]
          p.to = nb.length ? nb[Math.floor(Math.random() * nb.length)] : p.from
        }
        const A = net.nodes[p.from]
        const B = net.nodes[p.to]
        pulsePos.set([A.x + (B.x - A.x) * p.t, A.y + (B.y - A.y) * p.t, A.z + (B.z - A.z) * p.t], i * 3)
        pulseAlpha[i] = Math.sin(p.t * Math.PI) * intro
      }
      pulseGeo.attributes.position.needsUpdate = true
      pulseGeo.attributes.aAlpha.needsUpdate = true
    }

    renderer.render(scene, camera)
  }

  const play = () => {
    last = performance.now()
    renderer.setAnimationLoop(frame)
  }
  const onVisibility = () => (document.hidden ? renderer.setAnimationLoop(null) : play())
  document.addEventListener('visibilitychange', onVisibility)
  play()

  return {
    dispose() {
      renderer.setAnimationLoop(null)
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      for (const o of [starGeo, nodeGeo, lineGeo, pulseGeo, starMat, nodeMat, lineMat, pulseMat]) o.dispose()
      renderer.dispose()
    },
  }
}
