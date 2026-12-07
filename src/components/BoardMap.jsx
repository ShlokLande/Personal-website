import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BOARDS } from '../boards/index.js'
import BoardPanel from './BoardPanel.jsx'
import '../styles/boardmap.css'

/*
  The board map: the boards lie on the mat, joined by the CAN harness. Clicking one zooms the camera onto it and opens
  its panel. The open board is mirrored in location.hash (#tel), pushed so the browser's back button closes it.
*/

const SW = 1600
const SH = 900
const TOUCH = '(hover: none)'
const PHONE = '(max-width: 900px)'
const SEEN_KEY = 'solar-boardmap-seen'
const TAG_SIDE = { tel: 'right', str: 'left', mdi: 'left', drd: 'right' }
const CTX_ASPECT = { dist: 1.25, bms: 1.6 }
const PIT = { x: 62, y: 8 }

/* A board's box in stage units: centre, size. */
function boxOf(pos, aspect) {
  const w = pos.scale * SW
  return { cx: (pos.x / 100) * SW, cy: (pos.y / 100) * SH, w, h: w / aspect }
}

/* Where the line from a box's centre toward (tx, ty) leaves the box, and which way that side faces. */
function exitOf(b, tx, ty) {
  const dx = tx - b.cx
  const dy = ty - b.cy
  const kx = dx ? b.w / 2 / Math.abs(dx) : Infinity
  const ky = dy ? b.h / 2 / Math.abs(dy) : Infinity
  if (kx < ky) return { x: b.cx + dx * kx, y: b.cy + dy * kx, nx: Math.sign(dx), ny: 0 }
  return { x: b.cx + dx * ky, y: b.cy + dy * ky, nx: 0, ny: Math.sign(dy) }
}

const STUB = 16

/* A twisted CANH/CANL pair along a cubic from one connector to the other. */
function twisted(a, b) {
  const p0 = { x: a.x + a.nx * STUB, y: a.y + a.ny * STUB }
  const p3 = { x: b.x + b.nx * STUB, y: b.y + b.ny * STUB }
  const d = Math.hypot(p3.x - p0.x, p3.y - p0.y)
  const k = d * 0.38
  const p1 = { x: p0.x + a.nx * k, y: p0.y + a.ny * k }
  const p2 = { x: p3.x + b.nx * k, y: p3.y + b.ny * k }
  const at = (t) => {
    const u = 1 - t
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    }
  }
  const n = Math.max(60, Math.round(d / 4))
  const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n))
  let s = 0
  const lens = pts.map((p, i) => (i ? (s += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y)) : 0))
  const L = s
  const period = 26
  const amp = 4.2
  const hi = []
  const lo = []
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, n)]
    const r = pts[Math.max(i - 1, 0)]
    const tx = q.x - r.x
    const ty = q.y - r.y
    const tl = Math.hypot(tx, ty) || 1
    const nx = -ty / tl
    const ny = tx / tl
    const taper = Math.min(1, lens[i] / 18, (L - lens[i]) / 18)
    const off = amp * Math.sin((2 * Math.PI * lens[i]) / period) * taper + 2.4 * (1 - taper)
    hi.push(`${(p.x + nx * off).toFixed(1)} ${(p.y + ny * off).toFixed(1)}`)
    lo.push(`${(p.x - nx * off).toFixed(1)} ${(p.y - ny * off).toFixed(1)}`)
  })
  const mid = pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
  return { hi: `M${hi.join('L')}`, lo: `M${lo.join('L')}`, mid: `M${mid.join('L')}` }
}

/* A small Micro-Fit style housing where the harness meets a board. */
function Stub({ e }) {
  const along = e.nx !== 0
  const w = along ? STUB : 26
  const h = along ? 26 : STUB
  const x = e.x + (e.nx > 0 ? 0 : e.nx < 0 ? -STUB : -w / 2)
  const y = e.y + (e.ny > 0 ? 0 : e.ny < 0 ? -STUB : -h / 2)
  return (
    <g className="bm-stub">
      <rect x={x} y={y} width={w} height={h} rx="2.5" />
      <rect x={x + (along ? 4 : 6)} y={y + (along ? 6 : 4)} width={along ? w - 8 : w - 12} height={along ? h - 12 : h - 8} rx="1" className="bm-stub-in" />
    </g>
  )
}

function useMedia(q) {
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setOn(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [q])
  return on
}

/* The camera: move and scale the stage so the open board sits left of the panel (or at the top on phones). */
function camFor(b, phone) {
  const { w, h } = BOARDS[b.id]
  const bw = b.pos.scale * 100
  const bh = ((b.pos.scale * SW) / (w / h) / SH) * 100
  const [fx, fy, fw, fh] = phone ? [50, 22, 70, 38] : [30, 50, 46, 78]
  const s = Math.min(fw / bw, fh / bh)
  return `translate(${(fx - s * b.pos.x).toFixed(3)}%, ${(fy - s * b.pos.y).toFixed(3)}%) scale(${s.toFixed(4)})`
}

const readSeen = () => {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export default function BoardMap({ boards, context, wires }) {
  const ids = useMemo(() => new Set(boards.map((b) => b.id)), [boards])
  const hashId = useCallback(() => {
    const h = decodeURIComponent(window.location.hash.slice(1)).toLowerCase()
    return ids.has(h) ? h : null
  }, [ids])

  const [openId, setOpenId] = useState(() => hashId())
  const [shownId, setShownId] = useState(openId) // stays set while the panel slides out
  const [look, setLook] = useState('render')
  const [activeParts, setActiveParts] = useState([])
  const [instant, setInstant] = useState(true) // no animation on the first paint (deep links snap)
  const [seen, setSeen] = useState(() => readSeen() || !!openId)
  const phone = useMedia(PHONE)
  const touch = useMedia(TOUCH)
  const stageRef = useRef(null)
  const btnRefs = useRef({})

  const markSeen = useCallback(() => {
    setSeen(true)
    try {
      window.sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* storage blocked: the hint just shows again next visit */
    }
  }, [])

  // First paint: allow transitions after it; a deep link scrolls the map into view.
  useEffect(() => {
    const t = setTimeout(() => setInstant(false), 60)
    if (openId) {
      markSeen()
      stageRef.current?.scrollIntoView({ block: 'center' })
    }
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Back / forward and manual hash edits.
  useEffect(() => {
    const sync = () => setOpenId(hashId())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [hashId])

  // Keep the last board in the panel while it slides out; clear highlights on change.
  useEffect(() => {
    if (openId) setShownId(openId)
    setActiveParts([])
  }, [openId])

  const close = useCallback(() => {
    if (window.history.state && window.history.state.bm) {
      window.history.back()
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      setOpenId(null)
    }
  }, [])

  const open = (id) => {
    if (openId === id) return close()
    window.history.pushState({ bm: id }, '', `#${id}`)
    setOpenId(id)
    markSeen()
    const r = stageRef.current?.getBoundingClientRect()
    if (r && (r.top < 64 || r.bottom > window.innerHeight)) stageRef.current.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  // Escape closes.
  useEffect(() => {
    if (!openId) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openId, close])

  // Focus goes back to the board that was open.
  const prevOpen = useRef(openId)
  useEffect(() => {
    const prev = prevOpen.current
    prevOpen.current = openId
    if (prev && !openId) btnRefs.current[prev]?.focus({ preventScroll: true })
  }, [openId])

  // On phones the panel is a full-height sheet: the page behind it shouldn't scroll.
  useEffect(() => {
    if (!openId || !phone) return
    const el = document.documentElement
    const was = el.style.overflow
    el.style.overflow = 'hidden'
    return () => {
      el.style.overflow = was
    }
  }, [openId, phone])

  const onStageClick = (e) => {
    if (openId && !e.target.closest('.bm-board')) close()
  }

  // Geometry for the drawn layer.
  const geo = useMemo(() => {
    const boxes = {}
    boards.forEach((b) => {
      const { w, h } = BOARDS[b.id]
      boxes[b.id] = boxOf(b.pos, w / h)
    })
    context.forEach((c) => {
      boxes[c.id] = boxOf(c.pos, CTX_ASPECT[c.id] ?? 1.4)
    })
    const harness = wires
      .filter(([a, b]) => boxes[a] && boxes[b])
      .map(([a, b]) => {
        const A = boxes[a]
        const B = boxes[b]
        const ea = exitOf(A, B.cx, B.cy)
        const eb = exitOf(B, A.cx, A.cy)
        return { key: `${a}-${b}`, ea, eb, ...twisted(ea, eb) }
      })
    return { boxes, harness }
  }, [boards, context, wires])

  const tel = geo.boxes.tel
  const str = geo.boxes.str
  const pit = { x: (PIT.x / 100) * SW, y: (PIT.y / 100) * SH }
  const openBoard = boards.find((b) => b.id === openId)
  const shownBoard = boards.find((b) => b.id === shownId)

  const cls = ['bm-stage', openId && 'is-open', instant && 'is-instant', !seen && 'is-fresh'].filter(Boolean).join(' ')

  return (
    <>
      <div className={cls} ref={stageRef} onClick={onStageClick}>
        <div className="bm-cam" style={{ transform: openBoard ? camFor(openBoard, phone) : 'translate(0%, 0%) scale(1)' }}>
          <svg className={`bm-wires${openId ? ' is-dim' : ''}`} viewBox={`0 0 ${SW} ${SH}`} aria-hidden="true" focusable="false">
            <defs>
              <filter id="bm-wire-shadow" x="-5%" y="-5%" width="110%" height="120%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            {/* Faded context boards. */}
            {context.map((c) => {
              const b = geo.boxes[c.id]
              const x = b.cx - b.w / 2
              const y = b.cy - b.h / 2
              return (
                <g key={c.id} className="bm-ctx">
                  {c.id === 'bms' && <rect x={x + 12} y={y - 12} width={b.w} height={b.h} rx="10" className="bm-ctx-back" />}
                  <rect x={x} y={y} width={b.w} height={b.h} rx="10" />
                  <rect x={x + b.w * 0.36} y={y + b.h * 0.3} width={b.w * 0.28} height={b.w * 0.28} rx="3" className="bm-ctx-chip" />
                  <text x={b.cx} y={c.id === 'bms' ? y + b.h + 34 : y - 14} textAnchor="middle">
                    {c.label}
                  </text>
                </g>
              )
            })}

            {/* Radio link from TEL to the pit. */}
            {tel && (
              <g className="bm-radio">
                <path d={`M${tel.cx} ${tel.cy - tel.h / 2 - 6} Q ${tel.cx + 40} ${pit.y - 10} ${pit.x - 150} ${pit.y + 6}`} />
                {[18, 32, 46].map((r) => (
                  <path key={r} className="bm-wave" d={`M${tel.cx - r * 0.7} ${tel.cy - tel.h / 2 - 14 - r * 0.4} A ${r} ${r} 0 0 1 ${tel.cx + r * 0.7} ${tel.cy - tel.h / 2 - 14 - r * 0.4}`} />
                ))}
                <text x={pit.x - 140} y={pit.y + 14}>
                  pit · InfluxDB → Grafana
                </text>
              </g>
            )}

            {/* CAN harness: shadow, then the twisted pair, then connector housings. */}
            {geo.harness.map((w) => (
              <g key={w.key} className="bm-harness">
                <path d={w.mid} className="bm-wire-shadow" filter="url(#bm-wire-shadow)" />
                <path d={w.lo} className="bm-canl" />
                <path d={w.hi} className="bm-canh" />
                <Stub e={w.ea} />
                <Stub e={w.eb} />
              </g>
            ))}

            {/* STR carries the split termination at the end of the bus. */}
            {str && (
              <g className="bm-term">
                <Stub e={{ x: str.cx + str.w / 2, y: str.cy, nx: 1, ny: 0 }} />
                <path d={`M${str.cx + str.w / 2 + STUB} ${str.cy} h 22 l 5 -9 l 8 18 l 8 -18 l 8 18 l 8 -18 l 5 9 h 10 M ${str.cx + str.w / 2 + STUB + 96} ${str.cy - 12} v 24`} />
                <text x={str.cx + str.w / 2 + STUB + 56} y={str.cy + 40} textAnchor="middle">
                  120 Ω
                </text>
              </g>
            )}

            {/* Key for the pair. */}
            <g className="bm-key" transform={`translate(${SW - 250} ${SH - 70})`}>
              <path d="M0 0 h 44" className="bm-canh" />
              <text x="56" y="6">CANH</text>
              <path d="M120 0 h 44" className="bm-canl" />
              <text x="176" y="6">CANL</text>
            </g>
          </svg>

          {boards.map((b) => {
            const { Comp } = BOARDS[b.id]
            const box = geo.boxes[b.id]
            const on = openId === b.id
            const dim = !!openId && !on
            return (
              <button
                key={b.id}
                ref={(el) => (btnRefs.current[b.id] = el)}
                type="button"
                className={`bm-board tag-${TAG_SIDE[b.id] ?? 'below'}${on ? ' is-on' : ''}${dim ? ' is-dim' : ''}`}
                style={{
                  left: `${((box.cx - box.w / 2) / SW) * 100}%`,
                  top: `${((box.cy - box.h / 2) / SH) * 100}%`,
                  width: `${(box.w / SW) * 100}%`,
                  height: `${(box.h / SH) * 100}%`,
                }}
                aria-label={`${b.name}, ${b.role}.`}
                aria-expanded={on}
                tabIndex={dim ? -1 : 0}
                onClick={() => open(b.id)}
              >
                <span className="bm-pcb" aria-hidden="true">
                  <Comp />
                </span>
                <span className="bm-tag" aria-hidden="true">
                  <span className="bm-tag-name">{b.name}</span>
                  <span className="bm-tag-role">{b.role}</span>                </span>
              </button>
            )
          })}
        </div>
        {!seen && (
          <p className="bm-hint" aria-hidden="true">
            {touch ? 'Tap a board' : 'Click a board'}
          </p>
        )}
      </div>

      <BoardPanel
        board={shownBoard}
        open={!!openBoard}
        look={look}
        onLook={setLook}
        onClose={close}
        activeParts={activeParts}
        onHoverItem={setActiveParts}
      />
    </>
  )
}
