import { createContext, useContext, useId } from 'react'

/*
  Board part primitives. Every board is drawn in "board units", which are the pixels of its Altium layout screenshot,
  so the proportions match the real board.

  Colour is never set here. Each shape gets a class (m-mask, m-body, m-pad, m-silk ...) and src/styles/boards.css
  paints it for the current look: `look-render` (filled, like the 3D view) or `look-layout` (red pour, yellow
  silkscreen outlines, teal pads, like Altium's 2D view). Shapes that only exist in one look carry `only-render` or
  `only-layout`.
*/

const Ctx = createContext({ uid: 'pcb', active: [] })
const usePcb = () => useContext(Ctx)

/** The root <svg>. `active` lists part ids to light up; everything else dims. */
export function Pcb({ w, h, look = 'render', active = [], label, children }) {
  const uid = 'pcb' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const cls = `pcb look-${look}${active.length ? ' has-active' : ''}`
  return (
    <svg className={cls} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ '--pcb-dim': `url(#${uid}-dim)` }}>
      <defs>
        <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#04110c" floodOpacity="0.55" />
        </filter>
        <linearGradient id={`${uid}-hl`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={`${uid}-cap`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#e6e6e1" />
          <stop offset="1" stopColor="#b9b9b2" />
        </linearGradient>
        {/*
          Highlight for an active part: an outline that hugs the part's own shapes plus a soft glow. It is a filter on
          the part's group, so it needs no measuring and works even if the board mounts hidden. Alpha is boosted first
          so faint shapes (the DRD LCD outline) still get a solid outline.
        */}
        <filter
          id={`${uid}-on`}
          filterUnits="userSpaceOnUse"
          x={-60}
          y={-60}
          width={w + 120}
          height={h + 120}
          colorInterpolationFilters="sRGB"
        >
          <feComponentTransfer in="SourceAlpha" result="solid">
            <feFuncA type="linear" slope="25" />
          </feComponentTransfer>
          <feMorphology in="solid" operator="dilate" radius="11" result="outer" />
          <feMorphology in="solid" operator="dilate" radius="5" result="inner" />
          <feComposite in="outer" in2="inner" operator="out" result="band" />
          <feFlood floodColor="#f1e38a" />
          <feComposite in2="band" operator="in" result="line" />
          <feGaussianBlur in="line" stdDeviation="9" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="line" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/*
          Dims inactive parts without making them see-through: about brightness(.45) saturate(.5). Same whole-board
          region as -on, so strokes at a group's edge and zero-width groups (a straight trace) are not clipped.
        */}
        <filter
          id={`${uid}-dim`}
          filterUnits="userSpaceOnUse"
          x={-60}
          y={-60}
          width={w + 120}
          height={h + 120}
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            type="matrix"
            values="0.273 0.161 0.016 0 0  0.048 0.386 0.016 0 0  0.048 0.161 0.241 0 0  0 0 0 1 0"
          />
        </filter>
      </defs>
      <Ctx.Provider value={{ uid, active }}>{children}</Ctx.Provider>
    </svg>
  )
}

/** The board: drop shadow, outline with rounded corners, mask, highlight, corner mounting holes. */
export function Board({ x = 0, y = 0, w, h, r = 28, mask, holes = [], holeR = 26, children }) {
  const { uid } = usePcb()
  const outline = { x, y, width: w, height: h, rx: r }
  return (
    <g className="pcb-board" style={{ '--mask': mask }}>
      <rect {...outline} className="m-mask" filter={`url(#${uid}-shadow)`} />
      <rect {...outline} className="only-render" fill={`url(#${uid}-hl)`} />
      {holes.map(([hx, hy], i) => (
        <g key={i}>
          <circle cx={hx} cy={hy} r={holeR} className="m-ann" />
          <circle cx={hx} cy={hy} r={holeR * 0.55} className="m-hole" />
        </g>
      ))}
      <rect {...outline} className="m-edge" />
      <rect {...outline} className="m-veil" />
      <g className="pcb-content">{children}</g>
    </g>
  )
}

/**
 * A highlightable group. Several Parts may share one id (a part made of separate pieces). When its id is in `active`
 * it gets `is-on` and the outline filter; no measuring, so it works however and whenever the board is shown.
 */
export function Part({ id, children }) {
  const { uid, active } = usePcb()
  const on = active.includes(id)
  return (
    <g className={`pcb-part${on ? ' is-on' : ''}`} data-part={id} filter={on ? `url(#${uid}-on)` : undefined}>
      {children}
    </g>
  )
}

/** A copper trace. Faint in the render, purple bottom-layer trace in the layout. */
export function Trace({ d, w = 7 }) {
  return <path d={d} className="m-trace" strokeWidth={w} />
}

/** One pad: gold in the render, teal in the layout. */
export function Pad({ x, y, r = 9, sq = false }) {
  return sq ? (
    <rect x={x - r} y={y - r} width={r * 2} height={r * 2} className="m-pad" />
  ) : (
    <circle cx={x} cy={y} r={r} className="m-pad" />
  )
}

/** An oval slot pad (switch legs, big connector pins). `r` rotates it (degrees). */
export function Slot({ x, y, w = 60, h = 26, r = 0 }) {
  return (
    <g transform={r ? `rotate(${r} ${x} ${y})` : undefined}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} className="m-pad" />
      <rect x={x - w / 2 + h * 0.3} y={y - h * 0.18} width={w - h * 0.6} height={h * 0.36} rx={h * 0.18} className="m-drill" />
    </g>
  )
}

/** A QFP microcontroller centred on (x, y). `s` is the body size, `pins` per side. */
export function Qfp({ x, y, s, pins = 12, label }) {
  const span = s * 0.82
  const step = span / (pins - 1)
  const lw = Math.max(2, step * 0.48)
  const ll = s * 0.13
  const h = s / 2
  const leads = []
  for (let i = 0; i < pins; i++) {
    const o = -span / 2 + i * step
    leads.push(
      <rect key={`t${i}`} x={x + o - lw / 2} y={y - h - ll} width={lw} height={ll} className="m-pad" />,
      <rect key={`b${i}`} x={x + o - lw / 2} y={y + h} width={lw} height={ll} className="m-pad" />,
      <rect key={`l${i}`} x={x - h - ll} y={y + o - lw / 2} width={ll} height={lw} className="m-pad" />,
      <rect key={`r${i}`} x={x + h} y={y + o - lw / 2} width={ll} height={lw} className="m-pad" />,
    )
  }
  return (
    <g>
      {leads}
      <rect x={x - h} y={y - h} width={s} height={s} rx={s * 0.03} className="m-chip" />
      <rect x={x - h + s * 0.06} y={y - h + s * 0.06} width={s * 0.88} height={s * 0.88} rx={s * 0.02} className="m-chip-top only-render" />
      <circle cx={x - h + s * 0.16} cy={y - h + s * 0.16} r={s * 0.045} className="m-dot" />
      {label && (
        <Silk x={x} y={y + h + ll + 22} size={17} anchor="middle">
          {label}
        </Silk>
      )}
    </g>
  )
}

/** A gull-wing IC (SOIC/SSOP/SOT) with leads on its two long sides. */
export function Soic({ x, y, w, h, pins = 4, vertical = false, mark }) {
  const long = vertical ? h : w
  const step = long / pins
  const lw = step * 0.42
  const ll = (vertical ? w : h) * 0.22
  const leads = []
  for (let i = 0; i < pins; i++) {
    const o = step * (i + 0.5) - lw / 2
    if (vertical) {
      leads.push(
        <rect key={`a${i}`} x={x - ll} y={y + o} width={ll} height={lw} className="m-pad" />,
        <rect key={`b${i}`} x={x + w} y={y + o} width={ll} height={lw} className="m-pad" />,
      )
    } else {
      leads.push(
        <rect key={`a${i}`} x={x + o} y={y - ll} width={lw} height={ll} className="m-pad" />,
        <rect key={`b${i}`} x={x + o} y={y + h} width={lw} height={ll} className="m-pad" />,
      )
    }
  }
  return (
    <g>
      {leads}
      <rect x={x} y={y} width={w} height={h} rx="2" className="m-body" />
      {mark && (
        <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize={Math.min(16, w / 4)} className="m-mark only-render">
          {mark}
        </text>
      )}
    </g>
  )
}

/** A plain black SMD block (diode, inductor, regulator). `band` draws a cathode stripe. */
export function Smd({ x, y, w, h, band }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" className="m-body" />
      {band === 'top' && <rect x={x + 3} y={y + h * 0.1} width={w - 6} height={h * 0.1} className="m-band only-render" />}
      {band === 'left' && <rect x={x + w * 0.1} y={y + 3} width={w * 0.1} height={h - 6} className="m-band only-render" />}
    </g>
  )
}

/**
 * A pin header. (x, y) is the first pin. Pins run right (or down when `vertical`), rows step across.
 * `bend` ('left' | 'right' | 'up' | 'down') draws right-angle legs of length `len` in the render.
 */
export function Header({ x, y, n = 1, rows = 1, pitch = 25, vertical = false, bend, len = 0, first = true }) {
  const pins = []
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < rows; j++) {
      const px = vertical ? x + j * pitch : x + i * pitch
      const py = vertical ? y + i * pitch : y + j * pitch
      pins.push([px, py, i === 0 && j === 0])
    }
  }
  const bw = (vertical ? rows : n) * pitch
  const bh = (vertical ? n : rows) * pitch
  const pr = pitch * 0.2
  const legW = pitch * 0.22
  const legs =
    bend &&
    pins.map(([px, py], k) => {
      const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[bend]
      const lx = d[0] ? (d[0] < 0 ? px - len : px) : px - legW / 2
      const ly = d[1] ? (d[1] < 0 ? py - len : py) : py - legW / 2
      return <rect key={`g${k}`} x={lx} y={ly} width={d[0] ? len : legW} height={d[1] ? len : legW} className="m-leg only-render" />
    })
  return (
    <g>
      {legs}
      <rect x={x - pitch / 2} y={y - pitch / 2} width={bw} height={bh} rx="2" className="m-body m-hdr" />
      {pins.map(([px, py, one], k) => (
        <g key={k}>
          <rect x={px - pr} y={py - pr} width={pr * 2} height={pr * 2} className="m-pin only-render" />
          {one && first ? (
            <rect x={px - pitch * 0.36} y={py - pitch * 0.36} width={pitch * 0.72} height={pitch * 0.72} className="m-pad only-layout" />
          ) : (
            <circle cx={px} cy={py} r={pitch * 0.36} className="m-pad only-layout" />
          )}
        </g>
      ))}
    </g>
  )
}

/** A shrouded box header (J-Link and friends): black shroud in the render, outline and 2-row pads in the layout. */
export function Shrouded({ x, y, w, h, cols = 10, rows = 2, pitch }) {
  const p = pitch ?? (w * 0.8) / (cols - 1)
  const x0 = x + w / 2 - ((cols - 1) * p) / 2
  const y0 = y + h / 2 - ((rows - 1) * p) / 2
  const pads = []
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const cx = x0 + i * p
      const cy = y0 + j * p
      pads.push(<circle key={`${i}-${j}`} cx={cx} cy={cy} r={p * 0.32} className="m-pad only-layout" />)
      pads.push(<rect key={`p${i}-${j}`} x={cx - p * 0.12} y={cy - p * 0.12} width={p * 0.24} height={p * 0.24} className="m-pin only-render" />)
    }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="5" className="m-body" />
      <rect x={x + w * 0.04} y={y + h * 0.16} width={w * 0.92} height={h * 0.68} rx="3" className="m-well only-render" />
      <rect x={x + w / 2 - w * 0.07} y={y + h - h * 0.16} width={w * 0.14} height={h * 0.16} className="m-key only-render" />
      <rect x={x + w / 2 - w * 0.07} y={y + h + 4} width={w * 0.14} height={h * 0.1} className="m-sfill only-layout" />
      {pads}
    </g>
  )
}

/**
 * A Molex / Micro-Fit housing. `tone` is 'white' or 'grey'. Cavities (`pins` x `rows`) show in the render only;
 * put the real pads under it with <Pad>.
 */
export function Molex({ x, y, w, h, pins = 2, rows = 1, tone = 'white' }) {
  const cav = []
  const cw = (w * 0.8) / pins
  const ch = (h * 0.62) / rows
  for (let i = 0; i < pins; i++)
    for (let j = 0; j < rows; j++)
      cav.push(
        <rect
          key={`${i}-${j}`}
          x={x + w * 0.1 + i * cw + cw * 0.12}
          y={y + h * 0.2 + j * ch + ch * 0.12}
          width={cw * 0.76}
          height={ch * 0.76}
          rx="3"
          className="m-cavity only-render"
        />,
      )
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" className={tone === 'grey' ? 'm-conn2' : 'm-conn'} />
      <rect x={x + 4} y={y + 4} width={w - 8} height={h * 0.12} rx="3" className="m-gloss only-render" />
      {cav}
    </g>
  )
}

/** A small SMD passive centred on (x, y). `r` rotates it (degrees). `k` is 'r' (resistor), 'c' (capacitor) or 'l' (LED). */
export function Passive({ x, y, r = 0, k = 'r', l = 1 }) {
  const w = 30 * l
  const h = 15 * l
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx="1.5" className="m-sline" />
      <rect x={-w / 2} y={-h / 2} width={w * 0.3} height={h} className="m-pad" />
      <rect x={w / 2 - w * 0.3} y={-h / 2} width={w * 0.3} height={h} className="m-pad" />
      <rect x={-w * 0.2} y={-h / 2} width={w * 0.4} height={h} className={`${k === 'c' ? 'm-cap' : k === 'l' ? 'm-led' : 'm-res'} only-render`} />
    </g>
  )
}

/** Many passives at once: [[x, y, rotate?, kind?], …]. */
export function Passives({ at, l = 1 }) {
  return at.map(([x, y, r = 0, k = 'r'], i) => <Passive key={i} x={x} y={y} r={r} k={k} l={l} />)
}

/** Silkscreen text. `box` draws the outlined label Altium uses (inverse yellow in the layout). */
export function Silk({ x, y, size = 16, children, anchor = 'start', rotate = 0, box = false, weight }) {
  const tr = rotate ? `rotate(${rotate} ${x} ${y})` : undefined
  if (!box) {
    return (
      <text x={x} y={y} fontSize={size} textAnchor={anchor} transform={tr} fontWeight={weight} className="m-silk">
        {children}
      </text>
    )
  }
  const tw = String(children).length * size * 0.6
  const bx = anchor === 'middle' ? x - tw / 2 : anchor === 'end' ? x - tw : x
  return (
    <g transform={tr}>
      <rect x={bx - size * 0.3} y={y - size * 0.92} width={tw + size * 0.6} height={size * 1.2} className="m-tag" />
      <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={weight} className="m-silk m-tag-text">
        {children}
      </text>
    </g>
  )
}

/** A silkscreen outline (box, circle) drawn as a line. */
export function SilkRect({ x, y, w, h, rx = 0 }) {
  return <rect x={x} y={y} width={w} height={h} rx={rx} className="m-sline" />
}
export function SilkCircle({ x, y, r }) {
  return <circle cx={x} cy={y} r={r} className="m-sline" />
}

/** A breakout board sitting on the main board. Children are drawn in board coordinates. */
export function Breakout({ x, y, w, h, color = '#2f9a3c', children }) {
  return (
    <g style={{ '--bk': color }}>
      <rect x={x + 6} y={y + 10} width={w} height={h} rx="10" className="m-bk-shadow only-render" />
      <rect x={x} y={y} width={w} height={h} rx="10" className="m-bk" />
      <rect x={x} y={y} width={w} height={h} rx="10" className="m-bk-hl only-render" />
      {children}
    </g>
  )
}

/** A small tactile switch: square body, round plunger. */
export function Tact({ x, y, s = 50 }) {
  return (
    <g>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.12} className="m-conn" />
      <circle cx={x} cy={y} r={s * 0.3} className="m-plunger" />
      <circle cx={x} cy={y} r={s * 0.36} className="m-sline only-layout" />
    </g>
  )
}

/** The UBC Solar gear logo, in silkscreen. */
export function Gear({ x, y, r = 40 }) {
  const teeth = 18
  let d = ''
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2
    const rr = i % 2 ? r * 0.86 : r
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)} `
  }
  const spokes = []
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    spokes.push(
      <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * r * 0.62} y2={y + Math.sin(a) * r * 0.62} className="m-sstroke" strokeWidth={r * 0.13} />,
    )
  }
  return (
    <g>
      <path d={d + 'Z'} className="m-sfill" />
      <circle cx={x} cy={y} r={r * 0.68} className="m-mask-fill" />
      <circle cx={x} cy={y} r={r * 0.62} className="m-sstroke" strokeWidth={r * 0.08} fill="none" />
      {spokes}
      <circle cx={x} cy={y} r={r * 0.17} className="m-sfill" />
    </g>
  )
}

/** The board's unique id prefix, for referencing its <defs> (gradients, filters). */
export const usePcbUid = () => usePcb().uid
