import { Board, Breakout, Gear, Header, Molex, Pad, Part, Passives, Pcb, Qfp, Shrouded, Silk, SilkRect, Smd, Soic, Tact, Trace } from './parts.jsx'

/* MDI: motor driver interface. Traced from its Altium layout (2000 x 1153 px) and 3D render. */
export const MDI_W = 2000
export const MDI_H = 1153

const POWER = [
  [221, 'GND'],
  [347, 'GND'],
  [474, '3.3V'],
  [599, '5V'],
  [725, '12V'],
  [851, '12V_IN'],
]

/* Status LEDs: label, label position, resistor, LED. */
const LEDS = [
  ['ECO', 1036, 280, [975, 296], [1045, 298]],
  ['REGEN', 1176, 280, [1108, 296], [1178, 298]],
  ['REV', 1324, 280, [1255, 296], [1322, 298]],
  ['ACCEL', 1174, 354, [1108, 370], [1178, 372]],
  ['FWD', 1320, 354, [1255, 370], [1322, 372]],
  ['RTD READ', 1440, 310, [1392, 336], [1458, 338]],
  ['DEBUG', 1598, 316, [1528, 336], [1598, 338]],
]

export default function Mdi({ look = 'render', active = [] }) {
  return (
    <Pcb w={MDI_W} h={MDI_H} look={look} active={active} label="MDI motor driver interface board, drawn from its layout">
      <Board
        x={170}
        y={60}
        w={1792}
        h={995}
        r={64}
        mask="#1f4a6b"
        holes={[
          [257, 145],
          [1880, 145],
          [257, 965],
          [1880, 965],
        ]}
        holeR={40}
      >
        <g>
          <Trace d="M1190 520 V420 L1250 360 H1370 V245" />
          <Trace d="M1110 598 H1000 L960 558 V470" />
          <Trace d="M1270 640 H1360 L1397 677" />
          <Trace d="M1190 680 V760 L1237 790" />
          <Trace d="M1150 680 L1110 720 V730" />
          <Trace d="M1110 560 L1040 490 H900 L860 450 V290" />
          <Trace d="M1237 815 L1210 850 V900 L1150 940" />
          <Trace d="M1250 942 L1300 990 H1440 L1465 907" />
          <Trace d="M1595 830 L1530 760 V700" />
          <Trace d="M1862 851 L1800 790 H1700" />
          <Trace d="M548 672 L520 720 V800 L492 830" />
          <Trace d="M928 830 L1000 760 V720" />
          <Trace d="M390 452 L460 520 H520" />
          <Trace d="M390 755 L470 700 H600" />
        </g>

        {/* MAP BITS connector */}
        <Pad x={200} y={390} r={22} />
        <Pad x={200} y={515} r={22} />
        {[390, 452, 515].map((y) => (
          <g key={y}>
            <Pad x={310} y={y} r={16} sq={y === 515} />
            <Pad x={390} y={y} r={16} />
          </g>
        ))}
        <g className="only-render">
          {[390, 452, 515].map((y) => (
            <rect key={y} x={290} y={y - 6} width={100} height={12} rx="6" fill="#d9d9d4" />
          ))}
          <rect x={58} y={338} width={96} height={226} rx="6" className="m-conn2" />
          <rect x={150} y={344} width={144} height={214} rx="6" fill="#1d1f22" stroke="#000" strokeWidth="2" />
          <rect x={150} y={344} width={144} height={18} fill="#34373b" />
          <text x={260} y={370} fontSize="22" fill="#e6e6e0" transform="rotate(90 260 370)" fontWeight="700">
            molex
          </text>
          <path d="M120 432 l22 12 l-22 12 z" fill="#f2f2ee" />
        </g>
        <rect x={100} y={345} width={197} height={218} className="m-sline only-layout" />
        <Silk x={328} y={366} size={20} anchor="middle">
          GND
        </Silk>
        <Silk x={392} y={366} size={20} anchor="middle">
          GND
        </Silk>
        <Silk x={186} y={334} size={15} box>
          MAP BITS Connector
        </Silk>
        <rect x={180} y={207} width={230} height={98} className="m-sline" />
        <Silk x={192} y={246} size={22}>
          0 - BIT is NC
        </Silk>
        <Silk x={192} y={288} size={22}>
          1 - BIT is GND
        </Silk>
        <Silk x={190} y={586} size={20}>
          J5.6
        </Silk>
        {[
          ['BIT2', 306, 556],
          ['BIT3', 306, 584],
          ['BIT0', 372, 556],
          ['BIT1', 372, 584],
        ].map(([t, x, y]) => (
          <Silk key={t} x={x} y={y} size={14} box>
            {t}
          </Silk>
        ))}

        {/* MC ENABLE */}
        <Pad x={200} y={755} r={22} />
        <Pad x={308} y={755} r={17} sq />
        <Pad x={390} y={755} r={17} />
        <g className="only-render">
          <rect x={290} y={749} width={100} height={12} rx="6" fill="#d9d9d4" />
          <rect x={38} y={716} width={256} height={80} rx="6" className="m-conn" />
          <rect x={52} y={728} width={150} height={56} rx="4" className="m-gloss" />
        </g>
        <rect x={98} y={712} width={197} height={93} className="m-sline only-layout" />
        <Silk x={178} y={706} size={20}>
          J5.2
        </Silk>
        <Silk x={270} y={702} size={15} box>
          12V_OFF
        </Silk>
        <Silk x={364} y={714} size={15} box>
          12V_ON
        </Silk>
        <Silk x={180} y={828} size={15} box>
          MC ENABLE
        </Silk>
        <Smd x={326} y={828} w={26} h={30} />
        <Passives
          at={[
            [385, 828, 90],
            [340, 905, 90, 'c'],
            [372, 905, 90, 'c'],
          ]}
        />

        <Part id="rtd">
          <Breakout x={388} y={24} w={402} h={318} color="#2c9a3c">
            <g className="only-render">
              {[80, 128, 176, 224, 272].map((y) => (
                <Pad key={y} x={402} y={y} r={8} />
              ))}
              {[650, 688, 726].map((x) => (
                <Pad key={x} x={x} y={40} r={8} />
              ))}
              {[470, 610, 700, 750].map((x) => (
                <Pad key={x} x={x} y={326} r={8} />
              ))}
              <Soic x={648} y={168} w={108} h={92} pins={11} />
              <Passives
                at={[
                  [720, 92, 0, 'c'],
                  [760, 92, 0, 'c'],
                  [700, 130],
                  [560, 306],
                  [740, 306],
                  [620, 250, 90, 'c'],
                ]}
              />
            </g>
          </Breakout>
          <g className="only-layout">
            <Pad x={455} y={157} r={13} sq />
            {[195, 233, 271].map((y) => (
              <Pad key={y} x={455} y={y} r={13} />
            ))}
            {[670, 708, 746].map((x) => (
              <Pad key={x} x={x} y={97} r={13} />
            ))}
            {[652, 690, 728, 766].map((x) => (
              <Pad key={x} x={x} y={335} r={13} />
            ))}
            <rect x={518} y={178} width={196} height={74} className="m-tag" />
            <text x={616} y={240} textAnchor="middle" fontSize="72" fontStyle="italic" fontWeight="700" className="m-silk m-tag-text">
              RTD
            </text>
          </g>
          <g className="only-render">
            <rect x={424} y={110} width={10} height={130} rx="5" fill="#f2f2ee" />
            <rect x={474} y={110} width={10} height={130} rx="5" fill="#f2f2ee" />
            <Molex x={404} y={2} w={196} h={126} pins={1} rows={1} />
            <rect x={460} y={2} width={60} height={30} rx="3" fill="#dcdcd5" />
          </g>
          <Header x={835} y={137} n={5} pitch={38} vertical />
          {['DRDY', 'CS', 'SCK', 'MISO', 'MOSI'].map((t, i) => (
            <Silk key={t} x={862} y={146 + i * 38} size={22}>
              {t}
            </Silk>
          ))}
          <Silk x={820} y={108} size={15} box>
            RTD
          </Silk>
        </Part>

        {/* board name */}
        {['UBC Solar', 'Cascadia', 'MDI Rev2.1', 'Ethan Wong'].map((t, i) => (
          <Silk key={t} x={928} y={146 + i * 29} size={23}>
            {t}
          </Silk>
        ))}
        <Gear x={1100} y={153} r={36} />

        <Silk x={1220} y={110} size={15} box>
          RESET
        </Silk>
        <Silk x={1240} y={140} size={20}>
          S1.1
        </Silk>
        <Tact x={1250} y={197} s={70} />
        <Passives
          at={[
            [1160, 172, 90],
            [1192, 172, 90, 'c'],
          ]}
        />

        <Shrouded x={1300} y={112} w={490} h={134} cols={10} rows={2} pitch={38} />
        <Silk x={1372} y={274} size={15} box>
          JLINK Connector
        </Silk>
        <Passives
          at={[
            [1683, 270],
            [1740, 270],
          ]}
        />

        {POWER.map(([y, t]) => (
          <g key={y}>
            <Header x={1862} y={y} n={2} pitch={39} vertical bend="right" len={70} />
            <Silk x={1890} y={y + 7} size={17} box>
              {t}
            </Silk>
            <Silk x={1890} y={y + 46} size={17} box>
              {t}
            </Silk>
          </g>
        ))}

        <Part id="gpio">
          <SilkRect x={925} y={258} w={440} h={86} />
          <SilkRect x={1068} y={344} w={580} h={56} />
          {LEDS.map(([t, lx, ly, r, d]) => (
            <g key={t}>
              <Silk x={lx} y={ly} size={15} anchor="middle" box>
                {t}
              </Silk>
              <Passives at={[[r[0], r[1]]]} l={1.25} />
              <Passives at={[[d[0], d[1], 0, 'l']]} l={0.9} />
            </g>
          ))}
        </Part>

        <Part id="gpio">
          <SilkRect x={435} y={368} w={527} h={137} />
          {[
            ['MC_ON', 566],
            ['ROT IP', 742],
            ['PWR', 912],
          ].map(([t, x]) => (
            <Silk key={t} x={x} y={390} size={15} anchor="middle" box>
              {t}
            </Silk>
          ))}
          <Passives
            at={[
              [478, 410, 0, 'r'],
              [455, 458, 90],
              [490, 458, 90],
              [520, 458, 90],
              [660, 410],
              [630, 458, 90],
              [660, 458, 90],
              [690, 458, 90],
              [840, 410],
              [820, 458, 90],
              [855, 458, 90],
              [885, 458, 90],
              [740, 456, 90, 'l'],
              [912, 456, 90, 'l'],
              [566, 412, 0, 'l'],
            ]}
          />
          <Smd x={548} y={440} w={22} h={36} />
          <Smd x={928} y={440} w={22} h={36} />
        </Part>

        {/* MC error LED */}
        <SilkRect x={435} y={505} w={130} h={90} />
        <Silk x={445} y={528} size={15} box>
          MC ERROR
        </Silk>
        <Passives
          at={[
            [470, 556],
            [526, 558, 0, 'l'],
          ]}
        />

        <Header x={548} y={634} n={2} pitch={38} vertical />
        <Silk x={518} y={641} size={20} anchor="end">
          R_SDA
        </Silk>
        <Silk x={518} y={679} size={20} anchor="end">
          R_SCL
        </Silk>

        <Part id="gpio">
          <Header x={668} y={634} n={2} pitch={38} />
          <Header x={758} y={634} n={2} pitch={38} first={false} />
          {[
            ['REGEN', 672],
            ['ACCEL', 712],
            ['A_SCL', 764],
            ['A_SDA', 802],
          ].map(([t, x]) => (
            <Silk key={t} x={x} y={605} size={20} rotate={-90}>
              {t}
            </Silk>
          ))}
        </Part>

        <Passives
          at={[
            [605, 568],
            [605, 592],
            [838, 648, 90],
            [870, 648, 90],
            [660, 682, 0, 'c'],
            [660, 755, 0, 'c'],
            [660, 730, 0, 'c'],
            [785, 682, 0, 'c'],
            [785, 755, 0, 'c'],
            [785, 730, 0, 'c'],
            [968, 610, 90],
            [1008, 610, 90],
            [978, 668],
            [1030, 478],
            [1130, 470, 90, 'c'],
            [1165, 470, 90, 'c'],
            [1225, 470, 90],
            [1300, 520, 0, 'c'],
            [1310, 585, 0, 'c'],
            [1075, 585, 90, 'c'],
            [1075, 665, 90, 'c'],
            [1260, 718, 0, 'c'],
            [1375, 580, 90],
            [1030, 802],
            [1040, 850, 90, 'c'],
            [1075, 850, 90, 'c'],
            [1205, 898],
            [1205, 942],
            [1330, 905, 90, 'c'],
            [1520, 462],
            [1520, 488],
            [1585, 425, 0, 'l'],
            [1585, 495, 0, 'l'],
            [1660, 482, 90, 'c'],
            [1750, 470, 90, 'c'],
            [1790, 550, 0, 'c'],
            [1790, 622, 0, 'c'],
            [1612, 610, 90, 'c'],
            [1648, 610, 90, 'c'],
            [1720, 712, 90, 'c'],
            [1805, 742, 90],
            [1773, 795, 90],
          ]}
        />
        <Soic x={600} y={694} w={30} h={26} pins={3} />
        <Soic x={726} y={694} w={30} h={26} pins={3} />
        <Smd x={920} y={606} w={28} h={34} />
        <Smd x={898} y={688} w={30} h={50} />
        <Smd x={1250} y={455} w={22} h={34} />
        <Soic x={1662} y={452} w={30} h={26} pins={3} />
        <Soic x={1756} y={575} w={36} h={22} pins={3} />
        <Smd x={1695} y={760} w={20} h={20} />

        {/* boot headers */}
        <Header x={985} y={438} n={3} pitch={38} vertical />
        <Silk x={965} y={412} size={15} box>
          BOOT1
        </Silk>
        <Silk x={1006} y={446} size={20}>
          3.3V
        </Silk>
        <Silk x={1006} y={522} size={20}>
          GND
        </Silk>
        <Header x={1455} y={452} n={3} pitch={38} vertical />
        <Silk x={1436} y={460} size={20} anchor="end">
          3.3V
        </Silk>
        <Silk x={1436} y={498} size={15} anchor="end" box>
          BOOT0
        </Silk>
        <Silk x={1436} y={536} size={20} anchor="end">
          GND
        </Silk>
        <SilkRect x={1488} y={395} w={132} h={160} />
        <Silk x={1560} y={466} size={13} box>
          3.3V
        </Silk>
        <Silk x={1566} y={540} size={13} box>
          5V
        </Silk>

        <Part id="mcu">
          <Qfp x={1190} y={598} s={126} pins={16} />
          <Silk x={1290} y={694} size={20}>
            U1.1
          </Silk>
          <rect x={1250} y={456} width={22} height={30} rx="4" className="m-conn only-render" />
        </Part>

        <Header x={1397} y={665} n={2} pitch={40} vertical />
        <Silk x={1380} y={640} size={15} box>
          UART
        </Silk>
        <Silk x={1418} y={672} size={20}>
          RX
        </Silk>
        <Silk x={1418} y={712} size={20}>
          TX
        </Silk>

        <Smd x={1486} y={580} w={148} h={166} />
        <Silk x={1475} y={745} size={18} rotate={-90}>
          U3.1
        </Silk>
        <Smd x={1640} y={680} w={64} h={66} />
        <Silk x={1640} y={672} size={18}>
          L3.1
        </Silk>

        <Header x={970} y={740} n={2} pitch={37} vertical />
        <Silk x={995} y={747} size={20}>
          PIN 5
        </Silk>
        <Silk x={995} y={784} size={20}>
          PIN 6
        </Silk>
        <Smd x={890} y={760} w={40} h={50} />

        <Part id="gpio">
          <Header x={1110} y={730} n={3} pitch={38} />
          {[
            ['PWR', 1116],
            ['DIR', 1154],
            ['ROT_IP', 1192],
          ].map(([t, x]) => (
            <Silk key={t} x={x} y={t === 'ROT_IP' ? 845 : 800} size={20} rotate={-90}>
              {t}
            </Silk>
          ))}
        </Part>

        <Header x={1237} y={778} n={2} pitch={37} vertical />
        <Silk x={1260} y={785} size={20}>
          CAN_RX
        </Silk>
        <Silk x={1260} y={822} size={20}>
          CAN_TX
        </Silk>

        {/* CAN transceiver and termination */}
        <Soic x={1026} y={920} w={66} h={56} pins={4} mark="8SOIC" />
        <Silk x={1015} y={985} size={18} rotate={-90}>
          U2.1
        </Silk>
        <Header x={1150} y={905} n={2} pitch={37} vertical />
        <Silk x={1112} y={878} size={18}>
          CANL
        </Silk>
        <Silk x={1106} y={988} size={18}>
          CANH
        </Silk>
        <Header x={1250} y={900} n={2} rows={2} pitch={40} />
        <Silk x={1205} y={1004} size={15} box>
          120Ω ENABLE
        </Silk>

        {/* CAN debug port */}
        {[
          [1405, 825],
          [1465, 825],
          [1405, 907],
          [1465, 907],
        ].map(([x, y]) => (
          <Pad key={`${x}${y}`} x={x} y={y} r={14} />
        ))}
        <Molex x={1362} y={770} w={150} h={178} pins={2} rows={2} tone="grey" />
        <Silk x={1350} y={1004} size={15} box>
          CAN DEBUG PORT
        </Silk>

        {/* DIST power and CAN */}
        {[
          [1595, 830],
          [1657, 830],
          [1595, 910],
          [1657, 910],
        ].map(([x, y]) => (
          <Pad key={`${x}${y}`} x={x} y={y} r={18} />
        ))}
        <Pad x={1625} y={1020} r={22} />
        <g className="only-render">
          <rect x={1589} y={830} width={12} height={110} fill="#e9e9e4" />
          <rect x={1651} y={830} width={12} height={110} fill="#e9e9e4" />
          <Molex x={1560} y={930} w={175} h={222} pins={2} rows={1} />
          <rect x={1590} y={1040} width={110} height={110} rx="4" fill="#dedcd4" />
        </g>
        <rect x={1555} y={880} width={145} height={240} className="m-sline only-layout" />
        <Silk x={1600} y={876} size={15} box>
          DIST
        </Silk>
        <Silk x={1546} y={1048} size={14} rotate={-90} box>
          PWR and CAN
        </Silk>

        <Smd x={1726} y={870} w={92} h={112} band="top" />
        <Silk x={1745} y={1024} size={20}>
          D3.3
        </Silk>

        <Part id="mc-conn">
          {Array.from({ length: 8 }, (_, i) => {
            const x = 492 + i * 62
            return (
              <g key={i}>
                <Pad x={x} y={830} r={18} />
                <Pad x={x} y={912} r={18} sq={i === 7} />
                <rect x={x - 6} y={830} width={12} height={110} rx="4" fill="#dcdcd6" className="only-render" />
              </g>
            )
          })}
          <g className="only-render">
            <rect x={455} y={936} width={518} height={214} rx="6" className="m-conn" />
            <rect x={455} y={1048} width={518} height={102} className="m-conn2" />
            <rect x={680} y={1040} width={70} height={110} rx="4" className="m-conn2" />
            <rect x={470} y={946} width={488} height={20} rx="4" className="m-gloss" />
          </g>
          <g className="only-layout">
            <rect x={455} y={822} width={518} height={293} className="m-sline" />
            <circle cx={492} cy={1020} r={22} className="m-pad" />
            <circle cx={928} cy={1020} r={22} className="m-pad" />
          </g>
          <Silk x={460} y={800} size={15} box>
            MOTOR CONTROLLER
          </Silk>
          <Silk x={395} y={1042} size={20}>
            J5.1
          </Silk>
        </Part>
      </Board>
    </Pcb>
  )
}
