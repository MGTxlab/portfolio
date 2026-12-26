/**
 * Disposition du réseau de capteurs (déterministe : même graine → même constellation).
 * Partagée par la scène WebGL et par la version SVG statique, pour qu'elles se ressemblent.
 */

export interface NetNode {
  x: number
  y: number
  z: number
  gateway: boolean // passerelle (nœud plus connecté) : teinte verte
}

export interface Network {
  nodes: NetNode[]
  edges: [number, number][]
  /** voisins de chaque nœud (pour faire voyager les impulsions de lien en lien) */
  adjacency: number[][]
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

/** Nœuds dans un ellipsoïde de rayon ~1 (x), espacés au minimum, reliés à leurs plus proches voisins. */
export function buildNetwork(count = 38, seed = 223): Network {
  const rand = mulberry32(seed)
  const nodes: NetNode[] = []
  const minDist = 0.36 * Math.sqrt(38 / count)
  let guard = 0
  while (nodes.length < count && guard++ < 5000) {
    const x = rand() * 2 - 1
    const y = rand() * 2 - 1
    const z = rand() * 2 - 1
    if (x * x + (y * y) / 0.8 + (z * z) / 0.45 > 1) continue
    const p = { x, y: y * 0.88, z: z * 0.6, gateway: false }
    if (nodes.every((n) => (n.x - p.x) ** 2 + (n.y - p.y) ** 2 + (n.z - p.z) ** 2 > minDist * minDist)) nodes.push(p)
  }

  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`)
  const seen = new Set<string>()
  const edges: [number, number][] = []
  nodes.forEach((n, i) => {
    const nearest = nodes
      .map((m, j) => ({ j, d: (m.x - n.x) ** 2 + (m.y - n.y) ** 2 + (m.z - n.z) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
    for (const { j, d } of nearest) {
      if (d > 0.42) continue // pas de lien trop long
      const k = key(i, j)
      if (seen.has(k)) continue
      seen.add(k)
      edges.push([i, j])
    }
  })

  const adjacency: number[][] = nodes.map(() => [])
  for (const [a, b] of edges) {
    adjacency[a].push(b)
    adjacency[b].push(a)
  }
  // passerelles : les 3 nœuds les plus connectés
  adjacency
    .map((v, i) => ({ i, deg: v.length }))
    .sort((a, b) => b.deg - a.deg)
    .slice(0, 3)
    .forEach(({ i }) => (nodes[i].gateway = true))

  return { nodes, edges, adjacency }
}
