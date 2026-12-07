import { Board, Gear, Header, Molex, Pad, Part, Passives, Pcb, Qfp, Shrouded, Silk, SilkCircle, SilkRect, Slot, Smd, Soic, Tact, Trace, usePcbUid } from './parts.jsx'

/* STR: steering wheel board. Traced from its Altium layout (1418 x 1266 px) and 3D render. */
export const STR_W = 1418
export const STR_H = 1266

/* Segments lit for each character: a b c d e f g. */
const SEG = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
  ' ': '',
}

function Digit({ x, y, ch }) {
  const W = 92
  const H = 150
  const t = 15
  const g = 3
  const segs = {
    a: [t * 0.5 + g, 0, W - t - 2 * g, t],
    g: [t * 0.5 + g, H / 2 - t / 2, W - t - 2 * g, t],
    d: [t * 0.5 + g, H - t, W - t - 2 * g, t],
    f: [0, t * 0.5 + g, t, H / 2 - t - g],
    b: [W - t, t * 0.5 + g, t, H / 2 - t - g],
    e: [0, H / 2 + t * 0.5, t, H / 2 - t - g],
    c: [W - t, H / 2 + t * 0.5, t, H / 2 - t - g],
  }
  const on = SEG[ch] ?? ''
  return (
    <g transform={`translate(${x} ${y}) skewX(-7)`}>
      {Object.entries(segs).map(([k, [sx, sy, sw, sh]]) => (
        <rect key={k} x={sx} y={sy} width={sw} height={sh} rx={t / 2} className={on.includes(k) ? 'm-seg' : 'm-seg-off'} />
      ))}
      <circle cx={W + 16} cy={H - 7} r={8} className="m-seg" />
    </g>
  )
}

/** The two-digit hex display on its socket. */
function HexDisplay({ text = '88' }) {
  const chars = String(text).padStart(2, ' ').slice(-2)
  return (
    <g>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <Pad x={632 + i * 33} y={75} r={11} sq={i === 0} />
          <g className="only-layout">
            <Pad x={632 + i * 33} y={245} r={11} />
          </g>
        </g>
      ))}
      <rect x={600} y={34} width={290} height={200} rx="8" className="m-body" />
      <g className="only-render">
        <rect x={612} y={46} width={266} height={176} rx="4" fill="#26090a" />
        <Digit x={642} y={60} ch={chars[0]} />
        <Digit x={768} y={60} ch={chars[1]} />
      </g>
      <Silk x={608} y={60} size={14} weight={600}>
        DS7.1
      </Silk>
    </g>
  )
}

/** One of the four big round push buttons. */
function BigButton({ x, y, label, ly, slots = 'h' }) {
  const uid = usePcbUid()
  return (
    <g>
      <SilkCircle x={x} y={y} r={112} />
      {slots === 'h' ? (
        <>
          <Slot x={x} y={y - 28} w={56} h={24} />
          <Slot x={x} y={y + 28} w={56} h={24} />
        </>
      ) : (
        <>
          <Slot x={x - 30} y={y} w={60} h={26} r={90} />
          <Slot x={x + 30} y={y} w={60} h={26} r={90} />
        </>
      )}
      <g className="only-render">
        <circle cx={x + 4} cy={y + 10} r={98} fill="rgba(0,0,0,0.35)" />
        <circle cx={x} cy={y} r={98} fill="#c9c9c3" stroke="#8f8f89" strokeWidth="2" />
        <circle cx={x - 4} cy={y - 4} r={80} fill={`url(#${uid}-cap)`} stroke="#a9a9a3" strokeWidth="2" />
        <circle cx={x - 6} cy={y - 8} r={56} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="5" />
      </g>
      <Silk x={x} y={ly} size={19} anchor="middle" box>
        {label}
      </Silk>
    </g>
  )
}

/** A purple spade terminal on a gold slot (turn-signal / cruise switch wiring). */
function Spade({ x, y, dir = 1 }) {
  return (
    <g>
      <rect x={x - 55} y={y - 22} width={110} height={44} rx={22} className="m-ann" />
      <rect x={x - 38} y={y - 7} width={76} height={14} rx={7} className="m-hole" />
      <path
        d={dir > 0 ? `M${x - 70} ${y - 22} H${x + 25} L${x + 40} ${y + 6} H${x - 55} Z` : `M${x + 70} ${y - 22} H${x - 25} L${x - 40} ${y + 6} H${x + 55} Z`}
        className="m-purple only-render"
      />
    </g>
  )
}

const RIGHT = [
  [408, ['GND', 'GND']],
  [517, ['RX', 'TX']],
  [616, ['REGEN', 'CRUISE INC', 'CRUISE DEC', 'CRUISE CONTROL']],
  [795, ['3.3V', 'BOOT0', 'GND']],
  [913, ['3.3V', 'BOOT1', 'GND', 'PTT_EN', 'MIC+PTT', 'HMIC', '12V_IN', '12V_IN']],
]

export default function Str({ look = 'render', active = [], hex = '88' }) {
  return (
    <Pcb w={STR_W} h={STR_H} look={look} active={active} label="STR steering wheel board, drawn from its layout">
      <Board
        x={100}
        y={30}
        w={1288}
        h={1212}
        r={24}
        mask="#1f4a6b"
        holes={[
          [150, 82],
          [1336, 82],
          [150, 1190],
          [1336, 1190],
        ]}
        holeR={30}
      >
        <g>
          <Trace d="M740 600 V470 L700 430 V370" />
          <Trace d="M800 640 H900 L960 580 V520 H1060" />
          <Trace d="M800 690 H1000 L1060 750 V795" />
          <Trace d="M700 700 L620 780 V880" />
          <Trace d="M690 640 H560 L470 550 V420 L430 380" />
          <Trace d="M740 720 V800 L700 840" />
          <Trace d="M1060 913 L960 1010 V1140 H860" />
          <Trace d="M262 792 H320 L360 750 V700" />
          <Trace d="M340 232 L300 272 V430 L260 470" />
          <Trace d="M1145 224 L1230 310 V600" />
          <Trace d="M462 1080 V1170 L560 1200 H660" />
          <Trace d="M1180 860 L1240 920 V1010" />
        </g>

        {/* turn signal stalk and cruise wiring */}
        <Spade x={218} y={278} />
        <Spade x={218} y={352} />
        <Spade x={218} y={432} />
        <Spade x={1268} y={287} dir={-1} />
        <Spade x={1268} y={360} dir={-1} />
        <Spade x={1268} y={437} dir={-1} />
        <SilkRect x={108} y={115} w={222} h={480} />
        <SilkRect x={1162} y={122} w={218} h={470} />

        <Header x={340} y={118} n={5} pitch={28.5} vertical bend="left" len={150} />
        {['IRQ', 'SCL', 'SDA', 'RTS_IN', 'LTS_IN'].map((t, i) => (
          <Silk key={t} x={214} y={124 + i * 28.5} size={14} anchor="end" box>
            {t}
          </Silk>
        ))}

        <Part id="buttons">
          <BigButton x={220} y={662} label="NEXT_PAGE" ly={552} />
          <BigButton x={220} y={1015} label="HORN" ly={1150} slots="v" />
          <BigButton x={1268} y={672} label="CRUISE CONTROL" ly={556} />
          <BigButton x={1268} y={1015} label="PUSH-TO-TALK" ly={1147} slots="v" />
        </Part>

        <Part id="hex">
          <HexDisplay text={hex} />
          <Shrouded x={558} y={262} w={372} h={106} cols={10} rows={2} pitch={29} />
          <Silk x={950} y={276} size={14} rotate={90}>
            J5.11
          </Silk>
        </Part>

        {/* regen switch */}
        <SilkRect x={688} y={388} w={114} h={56} />
        <rect x={700} y={368} width={90} height={60} rx="4" className="m-conn2 only-render" />
        <rect x={716} y={380} width={30} height={36} rx="3" className="m-body only-render" />
        <Pad x={717} y={416} r={9} />
        <Pad x={773} y={416} r={9} />
        <Silk x={652} y={438} size={14}>
          OFF
        </Silk>
        <Silk x={808} y={438} size={14}>
          ON
        </Silk>
        <Silk x={690} y={466} size={14} box>
          REGEN
        </Silk>

        <Soic x={452} y={160} w={100} h={46} pins={10} />
        <Silk x={410} y={130} size={15}>
          U7.1
        </Silk>

        <Part id="mcu">
          <Qfp x={742} y={663} s={104} pins={16} label="U5.1" />
          <Passives
            at={[
              [645, 608, 0, 'c'],
              [645, 660],
              [630, 685, 0, 'c'],
              [630, 710, 0, 'c'],
              [840, 613, 0, 'c'],
              [840, 639, 0, 'c'],
              [840, 663, 0, 'c'],
              [840, 690, 0, 'c'],
              [840, 718, 0, 'c'],
              [690, 762, 90, 'c'],
              [714, 762, 90, 'c'],
              [776, 762, 90, 'c'],
              [800, 762, 90, 'c'],
              [687, 555, 90, 'c'],
              [713, 555, 90, 'c'],
            ]}
          />
          <rect x={628} y={624} width={34} height={16} rx="5" className="m-conn only-render" />
          <Silk x={600} y={636} size={14}>
            Y5.1
          </Silk>
        </Part>

        <Passives
          at={[
            [575, 62],
            [575, 108],
            [476, 95, 90, 'c'],
            [503, 95, 90, 'c'],
            [536, 125, 90],
            [430, 153],
            [430, 183],
            [430, 213],
            [455, 244],
            [455, 272],
            [460, 312, 90],
            [503, 312, 90],
            [500, 345],
            [355, 330],
            [355, 356],
            [355, 394],
            [355, 457],
            [572, 407],
            [572, 450],
            [527, 445],
            [576, 500, 90, 'c'],
            [576, 545, 90],
            [765, 458],
            [765, 485],
            [765, 512],
            [830, 402],
            [862, 425, 90],
            [862, 470, 90],
            [812, 547],
            [812, 573],
            [525, 668, 0, 'c'],
            [525, 708, 0, 'c'],
            [525, 745, 0, 'c'],
            [420, 703],
            [420, 730],
            [910, 770],
            [1005, 738, 90],
            [1048, 738, 90],
            [1123, 795, 90],
            [1230, 800],
            [1272, 822, 90],
            [1055, 878],
            [885, 885, 90],
            [405, 840, 90],
            [390, 925],
            [520, 812, 90, 'c'],
            [545, 812, 90, 'c'],
            [575, 975, 90],
            [600, 975, 90],
            [618, 1030, 90],
            [447, 1075, 90],
            [477, 1075, 90],
            [460, 1167, 0, 'c'],
            [1170, 308],
            [1170, 333],
            [1170, 375],
            [1170, 437],
            [930, 70],
            [968, 70, 0, 'c'],
            [1010, 70, 0, 'c'],
            [1062, 84, 0, 'c'],
            [965, 120, 0, 'c'],
            [1005, 120, 0, 'c'],
            [925, 185, 90, 'c'],
            [925, 225, 90, 'c'],
            [970, 190, 90, 'c'],
            [995, 320],
            [1078, 320],
            [1015, 1208],
            [1120, 1210, 90],
            [1148, 1210, 90],
          ]}
        />
        <Smd x={1048} y={98} w={30} h={28} />
        <Smd x={952} y={226} w={26} h={18} />
        <Smd x={515} y={398} w={24} h={30} />
        <Smd x={562} y={1012} w={28} h={24} />
        <Smd x={1165} y={842} w={32} h={44} />
        <Smd x={1150} y={778} w={22} h={22} />
        <Smd x={394} y={842} w={26} h={50} />
        <Smd x={1075} y={1196} w={20} h={24} />
        <Soic x={500} y={862} w={56} h={44} pins={4} mark="8SOIC" />

        <SilkRect x={958} y={282} w={168} h={88} />
        <Silk x={960} y={278} size={13}>
          Power Indication LEDs
        </Silk>
        <Silk x={974} y={354} size={12} box>
          5V LED
        </Silk>
        <Silk x={1054} y={354} size={12} box>
          3.3V LED
        </Silk>

        <Tact x={518} y={512} s={54} />
        <Silk x={505} y={566} size={14}>
          S5.1
        </Silk>

        {/* board name */}
        <Gear x={420} y={526} r={44} />
        {['UBC Solar Cascadia', 'STR Rev 3.1', 'Hardy Wang', 'Frohar G.'].map((t, i) => (
          <Silk key={t} x={352} y={598 + i * 22} size={17}>
            {t}
          </Silk>
        ))}

        {/* right-hand headers, legs pointing left */}
        {RIGHT.map(([y, labels]) => (
          <g key={y}>
            <Header x={1060} y={y} n={labels.length} pitch={28.5} vertical bend="left" len={120} />
            {labels.map((t, i) => (
              <Silk key={i} x={1078} y={y + 5 + i * 28.5} size={14} box={y === 616}>
                {t}
              </Silk>
            ))}
          </g>
        ))}
        <Silk x={1046} y={498} size={12} box>
          UART
        </Silk>

        {/* top-right power headers, legs pointing right */}
        {[
          [55, '(12V)'],
          [126, '3.3V'],
          [195, '5V'],
        ].map(([y, t]) => (
          <g key={y}>
            <Header x={1145} y={y} n={2} pitch={28.5} vertical bend="right" len={120} />
            <Silk x={1124} y={y + 5} size={13} anchor="end" box>
              {t}
            </Silk>
            <Silk x={1124} y={y + 33} size={13} anchor="end" box>
              {t}
            </Silk>
          </g>
        ))}

        {/* left headers */}
        <Header x={262} y={792} n={1} pitch={28} bend="left" len={130} />
        <Silk x={280} y={797} size={13}>
          NEXT_PAGE
        </Silk>
        <Header x={262} y={838} n={3} pitch={29} vertical bend="left" len={130} />
        {['HORN_EN', 'HORN_MCU', 'HORN+'].map((t, i) => (
          <Silk key={t} x={280} y={843 + i * 29} size={13}>
            {t}
          </Silk>
        ))}

        {/* CAN and termination */}
        <Header x={447} y={1035} n={2} pitch={30} bend="up" len={110} />
        <Silk x={432} y={1025} size={14} rotate={-90}>
          CANL
        </Silk>
        <Silk x={505} y={1025} size={14} rotate={-90}>
          CANH
        </Silk>
        <Header x={447} y={1112} n={2} pitch={28} vertical bend="left" len={110} />
        <Header x={477} y={1112} n={2} pitch={28} vertical bend="right" len={110} first={false} />
        <Silk x={340} y={1174} size={12} box>
          120Ω Enable
        </Silk>
        <Silk x={500} y={1174} size={12} box>
          120Ω Enable
        </Silk>

        <Header x={590} y={883} n={2} pitch={30} bend="up" len={90} />
        <Silk x={586} y={958} size={14} rotate={-90}>
          ADC1
        </Silk>
        <Silk x={616} y={958} size={14} rotate={-90}>
          ADC2
        </Silk>
        <Silk x={548} y={1082} size={12} box>
          HEART
        </Silk>
        <Silk x={548} y={1096} size={12}>
          BEAT
        </Silk>

        {/* centre connector */}
        <Pad x={675} y={1060} r={18} />
        <Pad x={815} y={1060} r={18} />
        {[670, 715, 765, 810].map((x) => (
          <g key={x}>
            <Pad x={x} y={1143} r={14} sq={x === 810} />
            <Pad x={x} y={1205} r={14} />
          </g>
        ))}
        <Molex x={640} y={818} w={218} h={212} pins={4} rows={1} />
        <g className="only-render">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={690 + i * 40} y={880} width={6} height={120} fill="#d6d5ce" />
          ))}
          <circle cx={672} cy={1060} r={12} className="m-conn" />
          <circle cx={812} cy={1060} r={12} className="m-conn" />
        </g>
        <SilkRect x={645} y={985} w={210} h={45} />

        <Smd x={838} y={1128} w={68} h={88} band="top" />
        <Silk x={852} y={1118} size={14}>
          D1.1
        </Silk>
        <Silk x={990} y={1188} size={14}>
          (F1.1) Q1.1
        </Silk>
      </Board>
    </Pcb>
  )
}
