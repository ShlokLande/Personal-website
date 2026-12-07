import { Board, Gear, Header, Molex, Pad, Part, Passives, Pcb, Qfp, Shrouded, Silk, SilkRect, Slot, Smd, Soic, Tact, Trace } from './parts.jsx'

/*
  DRD: dashboard. Traced from its Altium layout (1854 x 1324 px) and the 3D render of its back, where the MCU and
  CAN parts are. The LCD sits on the front, so here it shows as its outline seen through the board, plus the flex
  tail that comes round to the back.
*/
export const DRD_W = 1854
export const DRD_H = 1324

/* Top wire-harness connectors: x, width, pin columns, rows of pads, pad xs, label, label x, J name. */
const TOP = [
  { x: 365, w: 185, cols: 3, pads: [408, 458, 510], label: 'STR', lx: 566, j: 'J1.3', jx: 372 },
  { x: 668, w: 222, cols: 4, pads: [700, 752, 803, 855], label: 'BACK & TOP LIGHTS', lx: 906, j: 'J1.5', jx: 662 },
  { x: 998, w: 222, cols: 4, pads: [1030, 1082, 1133, 1186], label: 'FRONT & SIDE LIGHTS', lx: 1236, j: 'J1.4', jx: 992 },
  { x: 1345, w: 186, cols: 3, pads: [1383, 1435, 1487], label: 'ACCEL PEDALS', lx: 1544, j: 'J1.8', jx: 1340 },
  { x: 1582, w: 72, cols: 1, pads: [1615], label: 'BRK PEDAL', lx: 1672, j: 'J1.6', jx: 1580 },
]

function Pear() {
  return (
    <g>
      <path d="M1226 302 C1222 288 1214 280 1210 272" className="m-sline" strokeWidth="6" />
      <path
        d="M1226 300 C1206 302 1200 336 1188 360 C1154 400 1140 446 1150 488 C1160 530 1200 554 1244 554 C1292 554 1330 528 1338 484 C1346 440 1322 398 1292 368 C1276 350 1266 326 1254 308 C1246 298 1236 298 1226 300 Z"
        className="m-sfill"
      />
      <path d="M1180 420 C1200 380 1260 370 1300 420 L1280 410 L1270 432 L1250 404 L1236 430 L1220 404 L1206 432 Z" className="m-mask-fill" />
      <circle cx={1210} cy={460} r={20} className="m-mask-fill" />
      <circle cx={1272} cy={460} r={20} className="m-mask-fill" />
      <circle cx={1214} cy={454} r={7} className="m-sfill" />
      <circle cx={1276} cy={454} r={7} className="m-sfill" />
      <path d="M1226 500 Q1242 512 1258 500" fill="none" className="m-face" strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

export default function Drd({ look = 'render', active = [] }) {
  return (
    <Pcb w={DRD_W} h={DRD_H} look={look} active={active} label="DRD dashboard board, back side, drawn from its layout">
      <Board
        x={135}
        y={72}
        w={1657}
        h={1213}
        r={18}
        mask="#1f4a6b"
        holes={[
          [190, 133],
          [1732, 133],
          [190, 1230],
          [1732, 1230],
        ]}
        holeR={34}
      >
        <g>
          <Trace d="M853 568 V470 L800 420 V398" />
          <Trace d="M912 600 H1000 L1040 560 V500 L1100 440 H1150" />
          <Trace d="M912 660 H1060 L1120 600 H1420" />
          <Trace d="M853 688 V780 L880 810" />
          <Trace d="M794 640 H700 L660 600 H600" />
          <Trace d="M794 610 L740 560 V300 L700 260" />
          <Trace d="M1515 428 H1640 L1700 488 V900 L1650 950" />
          <Trace d="M1515 538 H1680" />
          <Trace d="M1515 652 H1680" />
          <Trace d="M1515 773 L1600 860 V1060 L1560 1100 H900" />
          <Trace d="M566 668 L470 760 H300" />
          <Trace d="M388 553 L330 610" />
          <Trace d="M730 1167 L700 1130 V1050" />
        </g>

        <Part id="lcd">
          <rect x={805} y={214} width={985} height={700} rx="12" className="m-ghost" />
          <rect x={880} y={256} width={860} height={560} rx="6" className="m-ghost-glass" />
          <Silk x={1776} y={894} size={17} anchor="end">
            LCD (front side)
          </Silk>
          {/* flex tail coming round to the back */}
          <rect x={1058} y={828} width={368} height={100} rx="4" className="m-conn" />
          <g className="only-render">
            <rect x={1062} y={832} width={360} height={46} fill="#2ee0b8" />
            <rect x={1168} y={832} width={150} height={56} rx="3" fill="#b9a21e" />
            <rect x={1062} y={890} width={360} height={34} fill="#e9ecea" />
          </g>
          <Header x={1495} y={880} n={5} pitch={31} />
          <Header x={1490} y={915} n={6} pitch={31} first={false} />
          {['CS', 'D_RST', 'A0', 'SI', 'SCL'].map((t, i) => (
            <Silk key={t} x={1500 + i * 31} y={862} size={16} rotate={-90}>
              {t}
            </Silk>
          ))}
        </Part>

        {TOP.map((c) => (
          <g key={c.j}>
            {c.pads.map((x, i) => (
              <g key={x}>
                <Pad x={x} y={118} r={17} />
                <Pad x={x} y={186} r={17} sq={i === c.pads.length - 1} />
              </g>
            ))}
            <Molex x={c.x} y={4} w={c.w} h={196} pins={c.cols} rows={2} tone="grey" />
            <Silk x={c.lx} y={c.label.length > 10 ? 262 : 210} size={14} rotate={-90}>
              {c.label}
            </Silk>
            <Silk x={c.jx} y={232} size={18}>
              {c.j}
            </Silk>
          </g>
        ))}

        <Header x={1290} y={163} n={2} pitch={30} vertical />
        <Silk x={1272} y={146} size={16}>
          ACC1
        </Silk>
        <Silk x={1272} y={228} size={16}>
          ACC2
        </Silk>

        {/* CAN debug */}
        {[
          [373, 284],
          [440, 284],
          [373, 336],
          [440, 336],
        ].map(([x, y]) => (
          <Pad key={`${x}${y}`} x={x} y={y} r={15} />
        ))}
        <Molex x={345} y={240} w={132} h={122} pins={2} rows={2} tone="grey" />
        <Silk x={490} y={308} size={17} box>
          {'<- CAN DEBUG'}
        </Silk>
        <rect x={508} y={236} width={40} height={22} rx="3" fill="#e6c84a" className="only-render" />
        <SilkRect x={502} y={232} w={52} h={30} />
        <Silk x={560} y={250} size={14}>
          F1.1
        </Silk>
        <Silk x={560} y={268} size={12} box>
          STR_FUSE
        </Silk>

        <Passives
          at={[
            [270, 97],
            [270, 127],
            [210, 222, 90],
            [236, 222, 90, 'c'],
          ]}
        />
        <Smd x={262} y={196} w={34} h={42} />
        <Silk x={218} y={192} size={16}>
          U7.1
        </Silk>
        <Header x={335} y={185} n={2} pitch={30} vertical />
        <Silk x={312} y={150} size={15}>
          PTT
        </Silk>
        <Silk x={300} y={168} size={15}>
          HMIC
        </Silk>
        <Silk x={160} y={300} size={13} rotate={-90}>
          RAD OUT
        </Silk>

        {/* audio and radio jacks on the left edge */}
        <g className="only-render">
          <rect x={0} y={281} width={160} height={20} rx="10" className="m-cable" />
          <rect x={150} y={270} width={120} height={42} rx="16" className="m-cable" />
          <rect x={268} y={278} width={34} height={26} rx="8" fill="#b9c8f0" />
          <rect x={0} y={378} width={160} height={68} rx="28" className="m-cable-dark" />
          <rect x={150} y={366} width={156} height={90} rx="6" className="m-conn" />
          <rect x={0} y={494} width={90} height={20} rx="10" className="m-cable" />
          <rect x={84} y={482} width={96} height={44} rx="16" className="m-cable" />
          <rect x={176} y={462} width={130} height={86} rx="6" fill="#55595e" stroke="#2c2f33" strokeWidth="2" />
        </g>
        <g className="only-layout">
          <rect x={120} y={360} width={185} height={80} className="m-sline" />
          <rect x={140} y={465} width={165} height={90} className="m-sline" />
          <Slot x={155} y={510} w={50} h={24} r={90} />
          <Slot x={222} y={510} w={50} h={24} r={90} />
          <Slot x={290} y={510} w={50} h={24} r={90} />
          <circle cx={172} cy={402} r={18} className="m-ann" />
          <circle cx={258} cy={402} r={18} className="m-ann" />
        </g>
        <Silk x={330} y={430} size={13} rotate={-90}>
          J7.3 AUDIO
        </Silk>
        <Silk x={330} y={545} size={13} rotate={-90}>
          J7.2 RAD IN
        </Silk>

        {/* CAN transceiver and termination */}
        <Header x={388} y={440} n={2} rows={2} pitch={32} />
        <Header x={388} y={553} n={2} pitch={32} first={false} />
        <Passives
          at={[
            [372, 515, 90],
            [443, 515, 90],
            [420, 408, 0, 'c'],
          ]}
        />
        <Silk x={350} y={590} size={16}>
          CANL CANH
        </Silk>
        <Silk x={470} y={475} size={13} rotate={-90}>
          120Ω
        </Silk>
        <Soic x={355} y={612} w={46} h={58} pins={4} vertical />
        <Silk x={350} y={606} size={15}>
          U3.1
        </Silk>
        <Passives
          at={[
            [438, 640, 90, 'c'],
            [465, 640, 90, 'c'],
          ]}
        />
        <Header x={566} y={634} n={2} pitch={34} vertical />
        <Silk x={488} y={640} size={16}>
          CANRX
        </Silk>
        <Silk x={488} y={674} size={16}>
          CANTX
        </Silk>

        {/* DIST connector */}
        <Pad x={160} y={633} r={22} />
        <Pad x={160} y={737} r={22} />
        {[633, 685, 737].map((y) => (
          <g key={y}>
            <Pad x={248} y={y} r={14} />
            <Pad x={315} y={y} r={14} />
          </g>
        ))}
        <g className="only-render">
          {[633, 685, 737].map((y) => (
            <rect key={y} x={220} y={y - 6} width={98} height={12} rx="6" fill="#dcdcd6" />
          ))}
          <rect x={0} y={612} width={80} height={156} rx="6" className="m-conn2" />
          <rect x={76} y={604} width={150} height={172} rx="6" className="m-conn" />
          <rect x={100} y={640} width={96} height={60} rx="12" fill="#cfd9dc" />
        </g>
        <rect x={78} y={600} width={282} height={175} className="m-sline only-layout" />
        <Silk x={142} y={798} size={16}>
          J1.1
        </Silk>
        <Silk x={196} y={798} size={15} box>
          DIST
        </Silk>
        <Silk x={254} y={798} size={16}>
          GND 12V_IN
        </Silk>
        <Silk x={345} y={712} size={16}>
          FLT_IN
        </Silk>
        <Silk x={345} y={734} size={16}>
          SUPP_FLT
        </Silk>

        {/* front-panel switch footprints */}
        {[355, 568, 770].map((y) => (
          <g key={y}>
            {[520, 580, 640].map((x) => (
              <Slot key={x} x={x} y={y} w={46} h={34} />
            ))}
            {[
              [486, y - 22],
              [676, y - 22],
              [486, y + 22],
              [676, y + 22],
            ].map(([x, yy]) => (
              <Pad key={`${x}${yy}`} x={x} y={yy} r={9} />
            ))}
          </g>
        ))}

        <Header x={565} y={418} n={3} pitch={31} vertical />
        <Silk x={584} y={424} size={15}>
          GND
        </Silk>
        <Silk x={584} y={455} size={12} box>
          BOOT0
        </Silk>
        <Silk x={584} y={486} size={15}>
          3.3V
        </Silk>
        <Header x={748} y={458} n={2} pitch={30} vertical />
        <Silk x={710} y={464} size={16}>
          TX
        </Silk>
        <Silk x={710} y={494} size={16}>
          RX
        </Silk>

        <Part id="mcu">
          <Qfp x={853} y={628} s={118} pins={16} />
          <Silk x={928} y={706} size={18}>
            U4.1
          </Silk>
          <Passives
            at={[
              [805, 530, 0, 'c'],
              [950, 565, 90, 'c'],
              [965, 662, 0, 'c'],
              [740, 665, 0, 'c'],
              [740, 690, 0, 'c'],
              [792, 742, 90, 'c'],
              [852, 742, 90],
              [882, 742, 90, 'c'],
              [910, 742, 90, 'c'],
            ]}
          />
          <rect x={812} y={724} width={20} height={38} rx="5" className="m-conn only-render" />
        </Part>

        <Passives
          at={[
            [520, 465, 90],
            [598, 645, 90],
            [630, 600],
            [650, 652, 0, 'c'],
            [720, 600, 90, 'c'],
            [897, 478, 90, 'c'],
            [1075, 470, 90],
            [1102, 470, 90],
            [1040, 600],
            [768, 828],
            [768, 872],
            [508, 880],
            [605, 880],
            [950, 822, 0, 'c'],
            [950, 846],
            [1078, 712],
            [1078, 735],
            [1078, 760, 0, 'l'],
            [1200, 712],
            [1200, 735],
            [1200, 760, 0, 'l'],
            [1015, 760],
            [1140, 760],
            [1335, 288],
            [1390, 288, 0, 'l'],
            [1455, 305, 90, 'c'],
            [1578, 300, 90, 'c'],
            [1390, 440, 0, 'l'],
            [1390, 477, 0, 'l'],
            [1355, 965],
            [1355, 988, 0, 'l'],
            [1355, 1012],
            [1355, 1035, 0, 'l'],
            [1555, 958, 0, 'c'],
            [1555, 1033, 0, 'c'],
            [545, 1108],
            [410, 1028, 90, 'c'],
            [450, 1028, 0, 'c'],
            [392, 1112, 90, 'c'],
            [420, 1112, 90, 'c'],
            [300, 940],
            [300, 996],
          ]}
        />
        {/* resistor rows under the top connectors */}
        <Passives at={[735, 768, 803, 838, 873, 950, 985, 1020, 1055, 1090].map((x) => [x, 262, 90])} />
        <Passives at={[745, 792, 840, 887, 935, 982, 1030].flatMap((x) => [[x, 355], [x, 398]])} />
        <Silk x={1018} y={330} size={14}>
          R4.13
        </Silk>

        <Header x={930} y={485} n={1} pitch={30} />
        <Silk x={950} y={466} size={16}>
          BRK_IN
        </Silk>
        <Header x={1080} y={557} n={3} pitch={31} vertical />
        <Silk x={1098} y={563} size={15}>
          GND
        </Silk>
        <Silk x={1098} y={594} size={12} box>
          BOOT1
        </Silk>
        <Silk x={1098} y={625} size={15}>
          3.3V
        </Silk>

        <Smd x={1003} y={694} w={18} h={36} />
        <Smd x={1127} y={694} w={18} h={36} />
        <Silk x={1046} y={796} size={12} box>
          DEBUG1
        </Silk>
        <Silk x={1170} y={796} size={12} box>
          DEBUG2
        </Silk>

        <Tact x={877} y={840} s={64} />
        <Silk x={848} y={890} size={13} box>
          RESET
        </Silk>
        <Header x={850} y={918} n={6} pitch={32} first={false} />

        <Pear />
        {['UBC Solar', 'Cascadia', 'DRD Rev 2.1', 'Museok Seo', 'Ethan Wong'].map((t, i) => (
          <Silk key={t} x={1320} y={594 + i * 22} size={19} anchor="middle">
            {t}
          </Silk>
        ))}
        <Gear x={1325} y={746} r={48} />

        {/* LED driver array */}
        <Passives at={[428, 476, 538, 598, 652, 712, 773].flatMap((y) => [[1450, y], [1515, y]])} />
        {[395, 452, 510, 568, 628, 688, 745].map((y) => (
          <Smd key={y} x={1566} y={y - 16} w={18} h={34} />
        ))}
        <Soic x={1474} y={262} w={84} h={40} pins={3} />
        <rect x={1488} y={246} width={56} height={12} className="m-pad" />
        <Silk x={1540} y={340} size={14}>
          U2.2
        </Silk>

        {/* LCD header block */}
        <Shrouded x={410} y={893} w={405} h={112} cols={10} rows={2} pitch={31} />

        {/* power entry */}
        <Pad x={205} y={915} r={16} />
        <Pad x={205} y={975} r={16} sq />
        <g className="only-render">
          <rect x={128} y={886} width={116} height={136} rx="4" fill="#2546c9" stroke="#13245f" strokeWidth="2" />
          {[925, 985].map((y) => (
            <g key={y}>
              <circle cx={186} cy={y} r={22} fill="#c9ced6" stroke="#6f7680" strokeWidth="2" />
              <rect x={172} y={y - 3} width={28} height={6} fill="#5d646d" transform={`rotate(-30 186 ${y})`} />
            </g>
          ))}
        </g>
        <rect x={140} y={878} width={110} height={134} className="m-sline only-layout" />
        <Silk x={140} y={870} size={16}>
          J1.2
        </Silk>
        <Smd x={262} y={830} w={104} h={70} band="left" />
        <Silk x={380} y={836} size={16}>
          D1.1
        </Silk>
        <Smd x={292} y={958} w={18} h={22} />
        <Silk x={322} y={946} size={14}>
          Q1.1
        </Silk>

        <SilkRect x={268} y={1015} w={108} h={146} />
        <Pad x={350} y={1053} r={13} sq />
        <Pad x={350} y={1088} r={13} />
        <Pad x={350} y={1118} r={13} />
        <Silk x={270} y={1180} size={16}>
          U2.1
        </Silk>
        <Soic x={460} y={1062} w={30} h={24} pins={3} />
        <Pad x={528} y={1053} r={18} />
        <Pad x={650} y={1053} r={18} />
        {[560, 590, 620].map((x) => (
          <Pad key={x} x={x} y={1138} r={10} />
        ))}

        {/* backup camera */}
        <Slot x={162} y={1100} w={56} h={26} r={90} />
        <Slot x={235} y={1100} w={56} h={26} r={90} />
        <Slot x={200} y={1158} w={56} h={22} />
        <g className="only-render">
          <rect x={0} y={1074} width={240} height={64} rx="18" className="m-cable-dark" />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={12 + i * 22} y={1078} width={6} height={56} fill="#3a3c40" />
          ))}
          <path d="M222 1036 H318 L372 1084 V1196 H222 Z" fill="#0d0e10" stroke="#000" strokeWidth="2" />
        </g>
        <rect x={70} y={1045} width={185} height={110} className="m-sline only-layout" />
        <Silk x={205} y={1036} size={16}>
          J1.7
        </Silk>
        <Silk x={140} y={1188} size={14} box>
          BACKUP CAM
        </Silk>

        {/* test points */}
        {[
          [730, 1167, '5V', 1146],
          [730, 1237, '12V', 1216],
          [865, 1237, 'GND', 1216],
          [950, 968, 'GND', 1004],
          [1088, 968, '3.3V', 1004],
          [1230, 968, '3V', 1004],
        ].map(([x, y, t, ly]) => (
          <g key={`${x}${y}`}>
            <Header x={x} y={y} n={2} pitch={32} first={false} />
            <Silk x={x + 16} y={ly} size={14} anchor="middle" box>
              {t}
            </Silk>
          </g>
        ))}

        {/* status LED resistors along the bottom */}
        {[
          ['R6.25', 895],
          ['R6.3', 1040],
          ['R6.28', 1205],
          ['R6.17', 1355],
          ['R6.13', 1512],
          ['R6.20', 1665],
        ].map(([t, x]) => (
          <g key={t}>
            <SilkRect x={x - 38} y={1084} w={76} h={50} />
            <Passives at={[[x, 1110]]} />
            <Silk x={x} y={1080} size={15} anchor="middle">
              {t}
            </Silk>
          </g>
        ))}
      </Board>
    </Pcb>
  )
}
