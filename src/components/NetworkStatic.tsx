import { useMemo } from 'react'
import { buildNetwork } from '../lib/network'

/**
 * Version statique (SVG) du réseau de capteurs : même disposition que la scène WebGL,
 * vue de face. Affichée d'emblée, puis remplacée en fondu par la version animée si l'appareil le permet.
 */
export function NetworkStatic({ className, hidden }: { className?: string; hidden?: boolean }) {
  const net = useMemo(() => buildNetwork(38), [])
  const S = 200 // demi-taille du viewBox
  const px = (v: number) => (S + v * S * 0.88).toFixed(1)
  return (
    <svg
      className={className}
      viewBox={`0 0 ${S * 2} ${S * 2}`}
      aria-hidden="true"
      focusable="false"
      style={{ opacity: hidden ? 0 : 1 }}
    >
      <defs>
        <radialGradient id="ns-glow">
          <stop offset="0" stopColor="#e8b33d" stopOpacity="0.9" />
          <stop offset="1" stopColor="#e8b33d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ns-glow-g">
          <stop offset="0" stopColor="#1fa36b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#1fa36b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g style={{ stroke: 'var(--net-line)' }} strokeOpacity="0.32" strokeWidth="1">
        {net.edges.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={px(net.nodes[a].x)} y1={px(-net.nodes[a].y)} x2={px(net.nodes[b].x)} y2={px(-net.nodes[b].y)} />
        ))}
      </g>
      {net.nodes.map((n, i) => {
        const depth = (n.z + 0.6) / 1.2 // 0 (loin) → 1 (proche)
        const r = (n.gateway ? 3.6 : 2.2) * (0.7 + depth * 0.5)
        const lit = !n.gateway && i % 7 === 0 // quelques nœuds « allumés » en or
        return (
          <g key={i} opacity={0.55 + depth * 0.45}>
            {(n.gateway || lit) && <circle cx={px(n.x)} cy={px(-n.y)} r={r * 4} fill={n.gateway ? 'url(#ns-glow-g)' : 'url(#ns-glow)'} opacity="0.5" />}
            <circle cx={px(n.x)} cy={px(-n.y)} r={r} fill={n.gateway ? '#1fa36b' : lit ? '#e8b33d' : undefined} style={n.gateway || lit ? undefined : { fill: 'var(--net-node)' }} />
          </g>
        )
      })}
    </svg>
  )
}
