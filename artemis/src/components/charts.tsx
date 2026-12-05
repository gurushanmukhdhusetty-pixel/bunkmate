import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(es => { const cw = es[0].contentRect.width; if (cw > 0) setW(cw) })
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

interface Tip { x: number; y: number; content: ReactNode }

function Tooltip({ tip }: { tip: Tip | null }) {
  if (!tip) return null
  return <div className="chart-tip" style={{ left: tip.x, top: tip.y }}>{tip.content}</div>
}

/* ---------- Vertical bar chart (single series) ---------- */
export function BarChart({ data, height = 200, format = (n: number) => String(n), color = '#4F46E5', highlight }: {
  data: { label: string; value: number; color?: string }[]; height?: number; format?: (n: number) => string; color?: string; highlight?: number
}) {
  const [tip, setTip] = useState<Tip | null>(null)
  const [ref, W] = useWidth()
  const H = height, padL = 44, padB = 26, padT = 12
  const max = Math.max(1, ...data.map(d => d.value))
  const nice = niceMax(max)
  const bw = (W - padL) / Math.max(1, data.length)
  const barW = Math.min(36, bw * 0.6)
  const bstep = Math.max(1, Math.ceil(64 / bw))
  const y = (v: number) => H - padB - (v / nice) * (H - padB - padT)
  return (
    <div className="chart" ref={ref} onMouseLeave={() => setTip(null)}>
      <svg width={W} height={H} role="img">
        {[0, 0.5, 1].map(f => (
          <g key={f}>
            <line x1={padL} x2={W} y1={y(nice * f)} y2={y(nice * f)} className="grid-line" />
            <text x={padL - 6} y={y(nice * f) + 3} className="axis-text" textAnchor="end">{format(nice * f)}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = padL + i * bw + (bw - barW) / 2
          const h = Math.max(0, H - padB - y(d.value))
          return (
            <g key={i}>
              <rect x={padL + i * bw} y={padT} width={bw} height={H - padB - padT} fill="transparent"
                onMouseMove={e => setTip({ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY, content: <><b>{d.label}</b><span>{format(d.value)}</span></> })} />
              <path d={roundTop(x, H - padB, barW, h, 4)} fill={d.color ?? color} opacity={highlight === undefined || highlight === i ? 1 : 0.45} pointerEvents="none" />
              {i % bstep === 0 && <text x={x + barW / 2} y={H - 8} className="axis-text" textAnchor="middle">{d.label}</text>}
            </g>
          )
        })}
      </svg>
      <Tooltip tip={tip} />
    </div>
  )
}

/* ---------- Line chart (single series) with crosshair ---------- */
export function LineChart({ data, height = 200, format = (n: number) => String(n), color = '#4F46E5' }: {
  data: { label: string; value: number }[]; height?: number; format?: (n: number) => string; color?: string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const [ref, W] = useWidth()
  const H = height, padL = 44, padB = 26, padT = 12, padR = 12
  const nice = niceMax(Math.max(1, ...data.map(d => d.value)))
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, data.length - 1)
  const y = (v: number) => H - padB - (v / nice) * (H - padB - padT)
  const step = Math.max(1, Math.ceil((data.length * 56) / Math.max(1, W - padL - padR)))
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ')
  const area = `${path} L${x(data.length - 1)},${H - padB} L${x(0)},${H - padB} Z`
  return (
    <div className="chart" ref={ref} onMouseLeave={() => setHover(null)}>
      <svg width={W} height={H} role="img"
        onMouseMove={e => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
          const px = ((e.clientX - r.left) / r.width) * W
          const i = Math.round(((px - padL) / (W - padL - padR)) * (data.length - 1))
          setHover(Math.max(0, Math.min(data.length - 1, i)))
        }}>
        {[0, 0.5, 1].map(f => (
          <g key={f}>
            <line x1={padL} x2={W - padR} y1={y(nice * f)} y2={y(nice * f)} className="grid-line" />
            <text x={padL - 6} y={y(nice * f) + 3} className="axis-text" textAnchor="end">{format(nice * f)}</text>
          </g>
        ))}
        <path d={area} fill={color} opacity={0.08} />
        <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => i % step === 0 && (
          <text key={i} x={x(i)} y={H - 8} className="axis-text" textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}>{d.label}</text>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke="#9AA1AC" strokeDasharray="3 3" />
          </g>
        )}
      </svg>
      {hover !== null && (
        <>
          <span className="chart-dot" style={{ left: x(hover), top: y(data[hover].value), borderColor: color }} />
          <div className="chart-tip" style={{ left: x(hover), top: y(data[hover].value) - 8 }}><b>{data[hover].label}</b><span>{format(data[hover].value)}</span></div>
        </>
      )}
    </div>
  )
}

/* ---------- Donut with legend ---------- */
export function Donut({ data, size = 140, center, sub, format = (n: number) => String(n) }: {
  data: { label: string; value: number; color: string }[]; size?: number; center?: ReactNode; sub?: string; format?: (n: number) => string
}) {
  const [hover, setHover] = useState<number | null>(null)
  const total = data.reduce((a, b) => a + b.value, 0)
  const r = 52, c = 2 * Math.PI * r, stroke = 16, gap = total > 0 && data.filter(d => d.value > 0).length > 1 ? 2 : 0
  let acc = 0
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ width: size, height: size }}>
        <svg viewBox="0 0 140 140" width={size} height={size}>
          <circle cx={70} cy={70} r={r} fill="none" stroke="#EEF0F3" strokeWidth={stroke} />
          {total > 0 && data.map((d, i) => {
            const len = (d.value / total) * c
            const el = (
              <circle key={i} cx={70} cy={70} r={r} fill="none" stroke={d.color} strokeWidth={hover === i ? stroke + 3 : stroke}
                strokeDasharray={`${Math.max(0, len - gap)} ${c - Math.max(0, len - gap)}`} strokeDashoffset={-acc}
                transform="rotate(-90 70 70)" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ transition: 'stroke-width .15s' }} />
            )
            acc += len
            return el
          })}
        </svg>
        <div className="donut-center">
          <div className="donut-value">{hover !== null ? format(data[hover].value) : center}</div>
          <div className="donut-sub">{hover !== null ? data[hover].label : sub}</div>
        </div>
      </div>
      <ul className="legend">
        {data.map((d, i) => (
          <li key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className={hover === i ? 'on' : ''}>
            <span className="legend-swatch" style={{ background: d.color }} />
            <span className="legend-label">{d.label}</span>
            <span className="legend-value">{format(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Horizontal comparison bar (value vs target) ---------- */
export function MeterRow({ label, value, target, format, sub }: { label: ReactNode; value: number; target: number; format: (n: number) => string; sub?: ReactNode }) {
  const p = target ? (value / target) * 100 : 0
  const over = value > target
  return (
    <div className="meter-row">
      <div className="meter-head">
        <span className="meter-label">{label}</span>
        <span className="meter-val">{format(value)} <span className="muted">/ {format(target)}</span></span>
      </div>
      <div className="meter-track" title={`${Math.round(p)}% used`}>
        <div className={`meter-fill ${over ? 'over' : p > 85 ? 'warn' : ''}`} style={{ width: `${Math.min(100, p)}%` }} />
      </div>
      {sub && <div className="meter-sub">{sub}</div>}
    </div>
  )
}

/* ---------- Funnel (horizontal bars, decreasing) ---------- */
export function Funnel({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map(d => d.value))
  return (
    <div className="funnel">
      {data.map((d, i) => (
        <div key={i} className="funnel-row" title={`${d.label}: ${d.value}`}>
          <span className="funnel-label">{d.label}</span>
          <div className="funnel-track"><div className="funnel-bar" style={{ width: `${Math.max(2, (d.value / max) * 100)}%`, opacity: 1 - i * 0.1 }} /></div>
          <span className="funnel-val">{d.value}</span>
        </div>
      ))}
    </div>
  )
}

function niceMax(v: number) {
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return m * p
}

function roundTop(x: number, base: number, w: number, h: number, r: number) {
  if (h <= 0) return ''
  const rr = Math.min(r, h, w / 2)
  const top = base - h
  return `M${x},${base} L${x},${top + rr} Q${x},${top} ${x + rr},${top} L${x + w - rr},${top} Q${x + w},${top} ${x + w},${top + rr} L${x + w},${base} Z`
}
