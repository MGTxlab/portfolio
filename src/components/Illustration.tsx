import type { IllustrationKind } from '../content'

/**
 * Illustrations SVG dessinées à la main pour les projets sans capture d'écran
 * (application desktop, prototypes, projets académiques). Décoratives : le titre de la carte dit tout.
 */
const G = '#e8b33d'
const GS = '#f3ce73'
const V = '#1fa36b'
const M = '#93a39b'
const L = 'rgba(255,255,255,0.09)'
const S = '#111a17'

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 400 250" width="400" height="250" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ill-bg" cx="0.75" cy="0.1" r="1">
          <stop offset="0" stopColor="#16211d" />
          <stop offset="1" stopColor="#0b110f" />
        </radialGradient>
        <pattern id="ill-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="rgba(255,255,255,0.06)" />
        </pattern>
      </defs>
      <rect width="400" height="250" fill="url(#ill-bg)" />
      <rect width="400" height="250" fill="url(#ill-dots)" />
      {children}
    </svg>
  )
}

const mono = { fontFamily: 'JetBrains Mono, ui-monospace, monospace', fontSize: 9 } as const

function Transit() {
  // fenêtre d'application + 4 postes en réseau local
  const rows = [0, 1, 2, 3, 4]
  return (
    <Frame>
      <rect x="40" y="34" width="250" height="168" rx="10" fill={S} stroke={L} />
      <rect x="40" y="34" width="250" height="22" rx="10" fill="#16211d" />
      <circle cx="54" cy="45" r="3" fill={L} />
      <circle cx="64" cy="45" r="3" fill={L} />
      <circle cx="74" cy="45" r="3" fill={L} />
      <rect x="48" y="64" width="50" height="130" rx="6" fill="rgba(255,255,255,0.03)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="56" y={74 + i * 18} width={i === 0 ? 34 : 28} height="6" rx="3" fill={i === 0 ? G : L} />
      ))}
      {rows.map((i) => (
        <g key={i}>
          <rect x="108" y={68 + i * 22} width="172" height="16" rx="4" fill={i === 1 ? 'rgba(232,179,61,0.1)' : 'rgba(255,255,255,0.025)'} />
          <rect x="114" y={74 + i * 22} width="42" height="4" rx="2" fill={M} opacity="0.6" />
          <rect x="166" y={74 + i * 22} width="56" height="4" rx="2" fill={L} />
          <rect x="246" y={74 + i * 22} width="26" height="4" rx="2" fill={i % 2 ? G : V} opacity="0.85" />
        </g>
      ))}
      {/* réseau local : 4 postes */}
      <path d="M300 118 H330 M330 70 V190 M330 70 H344 M330 110 H344 M330 150 H344 M330 190 H344" stroke={G} strokeOpacity="0.5" fill="none" />
      {[70, 110, 150, 190].map((y) => (
        <g key={y}>
          <rect x="344" y={y - 11} width="28" height="20" rx="3" fill={S} stroke={L} />
          <rect x="349" y={y - 6} width="18" height="10" rx="1.5" fill={y === 110 ? G : V} opacity="0.55" />
          <rect x="353" y={y + 10} width="10" height="2" fill={L} />
        </g>
      ))}
      <text x="300" y="232" fill={M} style={mono}>
        LAN · 4 postes
      </text>
    </Frame>
  )
}

function NeoSens() {
  return (
    <Frame>
      {/* couches de sol */}
      <path d="M0 168 C80 160 140 174 220 166 S340 160 400 168 V250 H0 Z" fill="#141d19" />
      <path d="M0 196 C90 190 170 204 260 196 S360 192 400 198 V250 H0 Z" fill="#101814" />
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={(i * 53) % 400} cy={180 + ((i * 37) % 60)} r={1 + (i % 3) * 0.6} fill={M} opacity="0.25" />
      ))}
      {/* sonde plantée */}
      <rect x="183" y="128" width="6" height="84" rx="2" fill={M} opacity="0.7" />
      <rect x="195" y="128" width="6" height="74" rx="2" fill={M} opacity="0.5" />
      {/* boîtier ESP32 */}
      <rect x="160" y="84" width="64" height="46" rx="8" fill={S} stroke={G} strokeOpacity="0.6" />
      <rect x="170" y="94" width="22" height="14" rx="2" fill="rgba(232,179,61,0.18)" stroke={G} strokeOpacity="0.5" />
      <circle cx="210" cy="101" r="3" fill={V} />
      <text x="168" y="123" fill={GS} style={mono}>
        ESP32
      </text>
      {/* antenne + ondes */}
      <path d="M216 84 V62" stroke={M} strokeWidth="2" />
      {[14, 26, 38].map((r, i) => (
        <path key={r} d={`M${216 - r} ${62 - r * 0.2} A${r} ${r} 0 0 1 ${216 + r} ${62 - r * 0.2}`} stroke={G} strokeOpacity={0.6 - i * 0.17} fill="none" strokeWidth="1.5" />
      ))}
      {/* étiquettes techniques */}
      {[
        ['RS485', 52, 92],
        ['NPK 7-en-1', 36, 126],
        ['MQTT', 290, 58],
        ['LightGBM', 280, 112],
      ].map(([label, x, y]) => (
        <g key={label as string}>
          <rect x={x as number} y={(y as number) - 12} width={(label as string).length * 6.2 + 14} height="18" rx="9" fill="rgba(7,11,10,0.7)" stroke={L} />
          <text x={(x as number) + 7} y={(y as number) + 1} fill={M} style={mono}>
            {label}
          </text>
        </g>
      ))}
      <path d="M118 88 H160 M110 120 H183" stroke={G} strokeOpacity="0.35" strokeDasharray="3 4" />
      <path d="M224 100 H280" stroke={V} strokeOpacity="0.5" strokeDasharray="3 4" />
    </Frame>
  )
}

function Ecg() {
  const beat = 'l10 0 l4 -6 l4 6 l6 0 l3 8 l5 -62 l6 74 l5 -20 l8 0 l6 -10 l8 10 l20 0'
  return (
    <Frame>
      {Array.from({ length: 21 }, (_, i) => (
        <path key={`v${i}`} d={`M${i * 20} 0 V250`} stroke="rgba(214,69,69,0.07)" />
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <path key={`h${i}`} d={`M0 ${i * 20} H400`} stroke="rgba(214,69,69,0.07)" />
      ))}
      <path d={`M0 140 l14 0 ${beat} ${beat} ${beat} l10 0`} stroke={G} strokeWidth="2" fill="none" strokeLinejoin="round" />
      <rect x="140" y="58" width="104" height="110" rx="8" fill="rgba(31,163,107,0.06)" stroke={V} strokeOpacity="0.6" strokeDasharray="4 4" />
      <text x="148" y="184" fill={V} style={mono}>
        MIT-BIH · PyTorch
      </text>
    </Frame>
  )
}

function Etl() {
  const boxes = [
    ['scraping', 30],
    ['pandas', 150],
    ['Streamlit', 270],
  ] as const
  return (
    <Frame>
      {boxes.map(([label, x], i) => (
        <g key={label}>
          <rect x={x} y="92" width="100" height="66" rx="12" fill={S} stroke={i === 1 ? G : L} />
          <text x={x + 12} y="114" fill={i === 1 ? GS : M} style={mono}>
            {['E', 'T', 'L'][i]}
          </text>
          <text x={x + 12} y="142" fill="#eef2ef" style={{ ...mono, fontSize: 11 }}>
            {label}
          </text>
        </g>
      ))}
      <path d="M130 125 H150 M250 125 H270" stroke={G} strokeWidth="1.5" />
      <path d="M144 120 l6 5 -6 5 M264 120 l6 5 -6 5" stroke={G} strokeWidth="1.5" fill="none" />
      {/* données brutes → propres */}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={36 + (i % 6) * 14} y={60 + Math.floor(i / 6) * 10 + (i % 3) * 2} width="8" height="4" rx="1" fill={M} opacity={0.2 + (i % 4) * 0.1} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={156 + (i % 6) * 14} y={62 + Math.floor(i / 6) * 10} width="8" height="4" rx="1" fill={G} opacity="0.55" />
      ))}
      {[18, 30, 22, 40, 34].map((h, i) => (
        <rect key={i} x={282 + i * 16} y={206 - h} width="10" height={h} rx="2" fill={i === 3 ? G : V} opacity="0.7" />
      ))}
    </Frame>
  )
}

function Odometry() {
  const pts = [
    [40, 200],
    [90, 170],
    [140, 160],
    [190, 130],
    [240, 120],
    [290, 90],
    [340, 72],
  ]
  return (
    <Frame>
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 97) % 400} cy={(i * 61) % 250} r="1.6" fill={i % 5 ? M : G} opacity={i % 5 ? 0.35 : 0.8} />
      ))}
      <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} stroke={G} strokeWidth="1.5" fill="none" strokeDasharray="5 4" />
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${-25 + i * 3})`}>
          <path d="M0 0 L22 -10 L22 10 Z" fill="rgba(232,179,61,0.12)" stroke={G} strokeOpacity={0.4 + i * 0.08} />
          <circle r="2.5" fill={i === pts.length - 1 ? V : G} />
        </g>
      ))}
      <text x="40" y="232" fill={M} style={mono}>
        MATLAB · TUM RGB-D
      </text>
    </Frame>
  )
}

function WebApp() {
  return (
    <Frame>
      <rect x="60" y="30" width="280" height="190" rx="10" fill={S} stroke={L} />
      <rect x="60" y="30" width="280" height="22" rx="10" fill="#16211d" />
      <rect x="110" y="37" width="180" height="8" rx="4" fill="rgba(255,255,255,0.05)" />
      <rect x="76" y="66" width="120" height="12" rx="4" fill={G} opacity="0.8" />
      <rect x="76" y="86" width="170" height="6" rx="3" fill={L} />
      <rect x="76" y="98" width="140" height="6" rx="3" fill={L} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={76 + i * 86} y="120" width="76" height="62" rx="8" fill="rgba(255,255,255,0.03)" stroke={L} />
          <rect x={84 + i * 86} y="130" width="40" height="5" rx="2.5" fill={i === 1 ? V : M} opacity="0.7" />
          <rect x={84 + i * 86} y="142" width="58" height="4" rx="2" fill={L} />
          <rect x={84 + i * 86} y="152" width="50" height="4" rx="2" fill={L} />
        </g>
      ))}
      <text x="76" y="204" fill={M} style={mono}>
        Angular · Spring Boot · PostgreSQL
      </text>
    </Frame>
  )
}

const MAP: Record<IllustrationKind, () => React.ReactElement> = {
  transit: Transit,
  neosens: NeoSens,
  ecg: Ecg,
  etl: Etl,
  odometry: Odometry,
  webapp: WebApp,
}

export function Illustration({ kind }: { kind: IllustrationKind }) {
  const C = MAP[kind]
  return <C />
}
