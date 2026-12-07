import { useEffect, useRef } from 'react'
import { BOARDS } from '../boards/index.js'
import { Photo } from './Figure.jsx'
import { image } from '../lib/images.js'

/* What each part id is called in the "Lights up" line under a bullet. */
const PART_LABEL = {
  mcu: 'MCU',
  imu: 'IMU breakout',
  gps: 'GPS',
  radio: 'Radio',
  can: 'CAN transceiver',
  jlink: 'J-Link header',
  hex: 'Hex display',
  buttons: 'Buttons',
  gpio: 'LED and GPIO headers',
  rtd: 'RTD',
  'mc-conn': 'Motor controller connector',
  lcd: 'LCD',
}

const LOOKS = [
  ['render', 'Render'],
  ['layout', 'Layout'],
]

/**
 * The sheet that slides in for an open board: title, Render/Layout toggle, the drawn board with the parts of the
 * hovered or focused bullet lit up, the bullets, any extra figure, and photo slots.
 */
export default function BoardPanel({ board, open, look, onLook, onClose, activeParts, onHoverItem }) {
  const headRef = useRef(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    if (!open) return
    if (scrollRef.current) scrollRef.current.scrollTop = 0
    headRef.current?.focus({ preventScroll: true })
  }, [open, board?.id])

  if (!board) return null
  // Only photos that have been added; empty slots read as unfinished, so they stay hidden.
  const photos = (board.photos ?? []).filter((p) => image(p.path))
  const { Comp } = BOARDS[board.id]
  const extra = board.id === 'str' ? { hex: activeParts.includes('hex') ? '10' : '88' } : {}

  return (
    <aside
      id="bm-panel"
      className={`bm-panel${open ? ' is-open' : ''}`}
      role="dialog"
      aria-labelledby="bm-panel-title"
      aria-hidden={open ? undefined : 'true'}
      inert={open ? undefined : ''}
    >
      <div className="bm-panel-in" ref={scrollRef}>
        <header className="bm-ph">
          <div>
            <h2 id="bm-panel-title" ref={headRef} tabIndex={-1}>
              {board.name}
            </h2>
            <p className="bm-role">{board.role}</p>
          </div>
          <button type="button" className="bm-close" onClick={onClose} aria-label={`Close ${board.name}`}>
            ✕
          </button>
        </header>
        {board.spec && (
          <ul className="bm-spec" aria-label="Tech on this board">
            {board.spec.map((s) => (
              <li key={s}>{s}</li>
            ))}
            <li className="bm-spec-me">My part: firmware</li>
          </ul>
        )}
        <p className="bm-blurb">{board.blurb}</p>

        <div className="bm-look" role="group" aria-label="Drawing style">
          {LOOKS.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={look === k} onClick={() => onLook(k)}>
              {label}
            </button>
          ))}
        </div>

        <div className="bm-big">
          <Comp look={look} active={activeParts} {...extra} />
        </div>

        <h3 className="bm-h3">What I did</h3>
        <ul className="bm-items" onMouseLeave={() => onHoverItem([])}>
          {board.items.map((it, i) => {
            const has = it.parts.length > 0
            return (
              <li
                key={i}
                className={has ? 'has-parts' : undefined}
                tabIndex={has ? 0 : undefined}
                onMouseEnter={() => onHoverItem(it.parts)}
                onFocus={() => onHoverItem(it.parts)}
                onBlur={() => onHoverItem([])}
              >
                {it.text}
                {has && <span className="bm-lights">Lights up: {it.parts.map((p) => PART_LABEL[p] ?? p).join(', ')}</span>}
              </li>
            )
          })}
        </ul>

        {board.extra && <div className="bm-extra">{board.extra}</div>}

        {photos.length > 0 && (
          <>
            <h3 className="bm-h3">Photos</h3>
            <div className="bm-photos">
              {photos.map((p) => (
                <Photo key={p.path} path={p.path} alt={p.alt} />
              ))}
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
