import type { Cell } from '../../lib/calc'
import { fmtMm, modeLabel } from '../../lib/calc'

interface Props {
  W: number
  H: number
  cells: Cell[]
  frameHex: string
  onCellClick: (i: number) => void
}

/** Живой масштабируемый чертёж конструкции в мм: рама, импосты, створки, символы открывания, размерные линии. */
export default function Blueprint({ W, H, cells, frameHex, onCellClick }: Props) {
  const max = Math.max(W, H)
  const pad = max * 0.16
  const fs = max * 0.034
  const frame = Math.min(90, Math.max(55, max * 0.022))
  const sash = frame * 0.8
  const vb = `${-pad} ${-pad * 0.55} ${W + pad * 1.45} ${H + pad * 1.5}`
  const light = frameHex === '#EEF1F4' || frameHex === '#B8C0CA'
  const edge = light ? 'rgba(15,23,42,.35)' : 'rgba(255,255,255,.22)'
  const ns = { vectorEffect: 'non-scaling-stroke' as const }

  // уникальные внутренние вертикали и горизонтали — для промежуточных размеров
  const xs = Array.from(new Set(cells.map((c) => Math.round(c.x)))).filter((x) => x > 1).sort((a, b) => a - b)
  const colStops = [0, ...xs, W]

  return (
    <svg viewBox={vb} className="h-full w-full" role="img" aria-label={`Чертёж конструкции ${fmtMm(W)} на ${fmtMm(H)} мм`}>
      <defs>
        <linearGradient id="bp-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#65C1F7" stopOpacity=".26" />
          <stop offset=".45" stopColor="#9FE1E9" stopOpacity=".09" />
          <stop offset=".55" stopColor="#e2e8f0" stopOpacity=".18" />
          <stop offset="1" stopColor="#3E76EF" stopOpacity=".08" />
        </linearGradient>
        <linearGradient id="bp-frame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={frameHex} />
          <stop offset="1" stopColor={frameHex} stopOpacity=".82" />
        </linearGradient>
        <marker id="bp-tick" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M2 8 8 2" stroke="#65C1F7" strokeWidth="1.4" />
        </marker>
      </defs>

      {/* outer frame */}
      <rect x={0} y={0} width={W} height={H} fill="url(#bp-frame)" stroke={edge} strokeWidth={1} {...ns} rx={4} />

      {cells.map((c, i) => {
        const gx = c.x + frame / 2 + (c.x === 0 ? frame / 2 : 0)
        const gy = c.y + frame / 2 + (c.y === 0 ? frame / 2 : 0)
        const gw = c.w - frame / 2 - (c.x === 0 ? frame / 2 : 0) - (Math.round(c.x + c.w) >= Math.round(W) ? frame / 2 : 0)
        const gh = c.h - frame / 2 - (c.y === 0 ? frame / 2 : 0) - (Math.round(c.y + c.h) >= Math.round(H) ? frame / 2 : 0)
        const open = c.mode !== 'fixed'
        const s = open ? sash : 0
        const ix = gx + s
        const iy = gy + s
        const iw = Math.max(10, gw - 2 * s)
        const ih = Math.max(10, gh - 2 * s)
        const hingeL = c.hinge === 'left'
        const turn = c.mode === 'turn' || c.mode === 'tiltturn'
        const tilt = c.mode === 'tilt' || c.mode === 'tiltturn'
        const slide = c.mode === 'slide'
        const head = Math.min(iw, ih) * 0.07
        const arrowY = iy + ih * 0.5
        const ax0 = ix + iw * 0.22
        const ax1 = ix + iw * 0.78
        const tip = hingeL ? ax0 : ax1
        const dir = hingeL ? 1 : -1
        const handleX = hingeL ? ix + iw - sash * 0.35 : ix + sash * 0.35 - sash * 0.2
        return (
          <g
            key={i}
            onClick={c.editable ? () => onCellClick(i) : undefined}
            className={c.editable ? 'cursor-pointer [&:hover_.bp-glass]:opacity-80' : ''}
            role={c.editable ? 'button' : undefined}
            aria-label={c.editable ? `Створка ${i + 1}: ${modeLabel[c.mode]}. Нажмите, чтобы сменить тип открывания` : undefined}
          >
            {open && <rect x={gx} y={gy} width={gw} height={gh} fill="url(#bp-frame)" stroke={edge} strokeWidth={1} {...ns} />}
            <rect className="bp-glass transition-opacity" x={ix} y={iy} width={iw} height={ih} fill="url(#bp-glass)" stroke={edge} strokeWidth={1} {...ns} />
            {/* glare */}
            <path d={`M${ix + iw * 0.12} ${iy + ih} L${ix + iw * 0.55} ${iy} L${ix + iw * 0.68} ${iy} L${ix + iw * 0.25} ${iy + ih}Z`} fill="#fff" opacity=".045" />
            {turn && (
              <polyline
                points={hingeL ? `${ix + iw},${iy} ${ix},${iy + ih / 2} ${ix + iw},${iy + ih}` : `${ix},${iy} ${ix + iw},${iy + ih / 2} ${ix},${iy + ih}`}
                fill="none" stroke="#65C1F7" strokeWidth={1.4} strokeDasharray="6 5" {...ns}
              />
            )}
            {tilt && (
              <polyline points={`${ix},${iy + ih} ${ix + iw / 2},${iy} ${ix + iw},${iy + ih}`} fill="none" stroke="#9FE1E9" strokeWidth={1.2} strokeDasharray="3 5" {...ns} />
            )}
            {slide && (
              <g fill="none" stroke="#65C1F7" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <line x1={ax0} y1={arrowY} x2={ax1} y2={arrowY} {...ns} />
                <polyline points={`${tip + dir * head},${arrowY - head * 0.75} ${tip},${arrowY} ${tip + dir * head},${arrowY + head * 0.75}`} {...ns} />
              </g>
            )}
            {open && (
              <rect x={handleX} y={iy + ih / 2 - sash * 1.6} width={sash * 0.2} height={sash * 3.2} rx={sash * 0.1} fill={light ? '#334155' : '#E2E8F0'} opacity=".9" />
            )}
            {c.editable && (
              <g transform={`translate(${c.x + c.w / 2} ${c.y + c.h / 2})`} className="pointer-events-none">
                <circle r={fs * 0.9} fill="rgba(11,14,17,.6)" stroke="rgba(255,255,255,.25)" strokeWidth={1} {...ns} />
                <text textAnchor="middle" dominantBaseline="central" fontSize={fs * 0.85} fill="#E2E8F0" fontFamily="JetBrains Mono Variable, monospace">{i + 1}</text>
              </g>
            )}
          </g>
        )
      })}

      {/* width dimension */}
      <g stroke="#65C1F7" strokeWidth={1} {...ns} fill="none">
        <line x1={0} y1={H + pad * 0.72} x2={W} y2={H + pad * 0.72} markerStart="url(#bp-tick)" markerEnd="url(#bp-tick)" {...ns} />
        <line x1={0} y1={H + pad * 0.12} x2={0} y2={H + pad * 0.82} strokeOpacity=".5" {...ns} />
        <line x1={W} y1={H + pad * 0.12} x2={W} y2={H + pad * 0.82} strokeOpacity=".5" {...ns} />
      </g>
      <text x={W / 2} y={H + pad * 0.72 - fs * 0.45} textAnchor="middle" fontSize={fs} fill="#E2E8F0" fontFamily="JetBrains Mono Variable, monospace">{fmtMm(W)}</text>
      {colStops.length > 2 &&
        colStops.slice(0, -1).map((x0, i) => {
          const x1 = colStops[i + 1]
          return (
            <text key={i} x={(x0 + x1) / 2} y={H + pad * 0.3} textAnchor="middle" fontSize={fs * 0.62} fill="#94A3B8" fontFamily="JetBrains Mono Variable, monospace">{fmtMm(x1 - x0)}</text>
          )
        })}

      {/* height dimension */}
      <g stroke="#65C1F7" strokeWidth={1} fill="none">
        <line x1={-pad * 0.5} y1={0} x2={-pad * 0.5} y2={H} markerStart="url(#bp-tick)" markerEnd="url(#bp-tick)" {...ns} />
        <line x1={-pad * 0.65} y1={0} x2={-pad * 0.1} y2={0} strokeOpacity=".5" {...ns} />
        <line x1={-pad * 0.65} y1={H} x2={-pad * 0.1} y2={H} strokeOpacity=".5" {...ns} />
      </g>
      <text x={-pad * 0.5 - fs * 0.5} y={H / 2} textAnchor="middle" fontSize={fs} fill="#E2E8F0" fontFamily="JetBrains Mono Variable, monospace" transform={`rotate(-90 ${-pad * 0.5 - fs * 0.5} ${H / 2})`}>{fmtMm(H)}</text>
    </svg>
  )
}
