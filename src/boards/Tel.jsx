import { Board, Breakout, Gear, Header, Molex, Pad, Part, Passives, Pcb, Qfp, Shrouded, Silk, SilkRect, Smd, Soic, Tact, Trace } from './parts.jsx'

/* TEL: telemetry board. Traced from its Altium layout (1396 x 1326 px) and 3D render. */
export const TEL_W = 1396
export const TEL_H = 1326

const INPUTS = [
  ['J9.5', 212, 'ADC12'],
  ['J9.7', 415, 'ADC12'],
  ['J9.9', 616, 'ADC123'],
  ['J9.3', 819, 'ADC123'],
  ['J9.1', 1022, 'ADC123'],
]

function Input({ x, name, adc }) {
  return (
    <g>
      <Pad x={x + 33} y={130} r={17} />
      <Pad x={x + 115} y={130} r={17} />
      <Molex x={x} y={38} w={145} h={150} pins={2} rows={2} tone="grey" />
      <Silk x={x - 8} y={186} size={15} rotate={-90}>
        {name}
      </Silk>
      <Header x={x + 33} y={202} n={3} pitch={41} />
      <Header x={x + 33} y={255} n={3} pitch={41} first={false} />
      <Silk x={x - 18} y={268} size={13} rotate={-90}>
        {adc}
      </Silk>
      <Header x={x + 12} y={287} n={6} pitch={24.5} bend="up" len={0} />
      <SilkRect x={x - 4} y={272} w={153} h={30} />
    </g>
  )
}

export default function Tel({ look = 'render', active = [] }) {
  return (
    <Pcb w={TEL_W} h={TEL_H} look={look} active={active} label="TEL telemetry board, drawn from its layout">
      <Board
        x={108}
        y={103}
        w={1154}
        h={1134}
        r={34}
        mask="#1f4a6b"
        holes={[
          [150, 142],
          [1218, 142],
          [150, 1192],
          [1218, 1192],
        ]}
        holeR={24}
      >
        {/* copper */}
        <g>
          <Trace d="M548 470 V400 H660 V330" />
          <Trace d="M600 548 H700 L760 488 H780" />
          <Trace d="M600 575 L700 675 H782" />
          <Trace d="M520 600 V700 L470 750 V880" />
          <Trace d="M500 548 H440 L400 588 V650" />
          <Trace d="M590 600 L690 700 V790" />
          <Trace d="M600 520 L690 430 H800 V410" />
          <Trace d="M300 880 H360 L420 820 H470" />
          <Trace d="M1140 470 V560 L1100 600" />
          <Trace d="M1230 990 V900 L1180 850" />
          <Trace d="M180 800 L240 740 H300" />
          <Trace d="M465 888 V920" />
        </g>

        {INPUTS.map(([n, x, adc]) => (
          <Input key={n} x={x} name={n} adc={adc} />
        ))}

        <Part id="gps">
          <Breakout x={108} y={340} w={326} h={334} color="#2c9a3c">
            <Header x={150} y={360} n={6} pitch={26} />
            <Header x={126} y={655} n={8} pitch={26} first={false} />
            <rect x={232} y={482} width={168} height={128} rx="4" className="m-glass only-render" />
            <rect x={240} y={490} width={152} height={112} rx="3" className="m-sline only-render" />
            <circle cx={152} cy={570} r={32} className="m-conn only-render" />
            <circle cx={152} cy={570} r={24} className="m-sline only-render" />
            <Header x={318} y={546} n={2} pitch={22} vertical first={false} />
            {[[280, 386], [302, 420], [302, 446], [280, 470]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width={18} height={12} className="m-body only-render" />
            ))}
            <g className="only-render">
              <rect x={24} y={420} width={60} height={54} rx="4" className="m-pad" />
              <rect x={84} y={410} width={60} height={74} rx="3" className="m-pad" />
              <rect x={30} y={430} width={48} height={8} className="m-drill" />
              <rect x={30} y={456} width={48} height={8} className="m-drill" />
            </g>
          </Breakout>
          <rect x={140} y={480} width={180} height={66} className="m-tag only-layout" />
          <text x={230} y={538} textAnchor="middle" fontSize="70" className="m-silk m-tag-text only-layout" fontWeight="700">
            GPS
          </text>
          <Silk x={448} y={350} size={13} rotate={90}>
            GPS BREAKOUT
          </Silk>
        </Part>

        <Part id="mcu">
          <Qfp x={548} y={548} s={92} pins={14} label="U2.1" />
          <Passives
            at={[
              [500, 460, 90, 'c'],
              [522, 460, 90, 'c'],
              [548, 460, 90, 'c'],
              [596, 460, 90, 'c'],
              [460, 507, 0, 'c'],
              [460, 563, 0, 'c'],
              [640, 490, 0, 'c'],
              [640, 512, 0, 'c'],
              [602, 625, 0, 'c'],
            ]}
          />
          <rect x={562} y={447} width={22} height={28} rx="3" className="m-conn only-render" />
          <Silk x={662} y={496} size={15}>
            C2.9
          </Silk>
        </Part>

        <Header x={460} y={620} n={2} pitch={25} vertical />
        <Silk x={478} y={626} size={15}>
          SDA
        </Silk>
        <Silk x={478} y={651} size={15}>
          SCL
        </Silk>
        <Header x={663} y={358} n={3} pitch={26} vertical />
        <Silk x={682} y={360} size={13} box>
          EXTERNAL
        </Silk>
        <Silk x={682} y={386} size={13}>
          GPS
        </Silk>
        <Silk x={682} y={414} size={13}>
          MCU
        </Silk>

        <Part id="jlink">
          <Shrouded x={768} y={352} w={290} h={92} cols={10} rows={2} pitch={24.6} />
          <Silk x={770} y={460} size={14} box>
            J-LINK CONNECTOR
          </Silk>
        </Part>

        {/* boot / uart headers */}
        <Header x={782} y={488} n={3} pitch={24} vertical />
        <Header x={782} y={590} n={3} pitch={24} vertical />
        <Header x={782} y={698} n={2} pitch={24} vertical />
        {[
          ['GND', 494],
          ['BOOT1', 518],
          ['3.3V', 542],
          ['GND', 596],
          ['BOOT0', 620],
          ['3.3V', 644],
          ['RX', 704],
          ['TX', 728],
        ].map(([t, y], i) => (
          <Silk key={i} x={800} y={y} size={15}>
            {t}
          </Silk>
        ))}
        <Passives
          at={[
            [742, 492],
            [742, 594],
            [968, 460],
            [1018, 460],
            [985, 520],
            [985, 548],
            [915, 515, 0, 'c'],
            [915, 548, 0, 'c'],
            [895, 625, 90],
            [870, 680, 90, 'c'],
            [895, 680, 90],
            [1100, 525, 0, 'c'],
            [1100, 572, 0, 'c'],
            [1035, 570, 0, 'c'],
            [1035, 638, 0, 'c'],
            [1035, 612, 90],
            [1088, 625, 90, 'c'],
            [1200, 692, 0, 'c'],
            [1215, 745, 0, 'c'],
          ]}
        />
        <SilkRect x={858} y={492} w={148} h={86} />
        <Silk x={862} y={594} size={12}>
          Power Indication LEDs
        </Silk>
        <Header x={1022} y={510} n={2} pitch={25} vertical />
        <Silk x={1040} y={516} size={14}>
          5V
        </Silk>
        <Silk x={1040} y={541} size={14}>
          5V
        </Silk>
        <Header x={1140} y={440} n={3} pitch={25} vertical />
        <Silk x={1118} y={410} size={13} box>
          CELLULAR
        </Silk>
        <Silk x={1158} y={446} size={14}>
          TX
        </Silk>
        <Silk x={1158} y={471} size={14}>
          RX
        </Silk>
        <Silk x={1158} y={496} size={14}>
          GND
        </Silk>
        <Header x={1140} y={363} n={1} pitch={25} />
        <Silk x={1158} y={360} size={12} box>
          EXTERNAL
        </Silk>
        <Silk x={1158} y={378} size={12}>
          WHEEL TICK
        </Silk>
        <Smd x={1132} y={540} w={70} h={42} />
        <rect x={1146} y={526} width={42} height={14} className="m-pad" />
        <Silk x={1214} y={565} size={13} rotate={-90}>
          U3.2
        </Silk>
        <Smd x={1108} y={610} w={100} h={108} />
        <Silk x={1100} y={720} size={13} rotate={-90}>
          U3.1
        </Silk>
        <Tact x={933} y={700} s={56} />
        <Silk x={895} y={752} size={13} box>
          MCU_RESET
        </Silk>

        {/* USB-PD 12 V power input */}
        <SilkRect x={1072} y={778} w={188} h={108} />
        <Silk x={1088} y={774} size={12}>
          USB-PD PCB 12V Power
        </Silk>
        <Pad x={1105} y={820} r={17} />
        <Pad x={1160} y={820} r={17} />
        <Pad x={1232} y={820} r={17} />
        <g className="only-render">
          <rect x={1168} y={798} width={104} height={44} rx="5" className="m-conn" />
          <rect x={1272} y={801} width={112} height={38} rx="6" className="m-conn2" />
        </g>

        <Part id="radio">
          <Breakout x={698} y={790} w={384} h={448} color="#2c9a3c">
            {Array.from({ length: 9 }, (_, i) => (
              <Pad key={`t${i}`} x={792 + i * 24.5} y={802} r={6} />
            ))}
            {Array.from({ length: 16 }, (_, i) => (
              <g key={`s${i}`}>
                <Pad x={727} y={825 + i * 24.5} r={6} />
                <Pad x={1040} y={825 + i * 24.5} r={6} />
              </g>
            ))}
            <rect x={782} y={872} width={228} height={346} rx="6" className="m-blue only-render" />
            <rect x={792} y={882} width={208} height={262} rx="4" className="m-glass only-render" />
            <circle cx={833} cy={1180} r={18} className="m-conn only-render" />
            <circle cx={833} cy={1180} r={7} className="m-pad only-render" />
          </Breakout>
          <rect x={752} y={944} width={266} height={66} className="m-tag only-layout" />
          <text x={885} y={1003} textAnchor="middle" fontSize="70" className="m-silk m-tag-text only-layout" fontWeight="700">
            RADIO
          </text>
          <Silk x={700} y={776} size={13}>
            RADIO
          </Silk>
        </Part>

        {/* heartbeat / debug LEDs */}
        <SilkRect x={455} y={715} w={180} h={155} />
        <Silk x={494} y={730} size={12} box>
          HEARTBEAT
        </Silk>
        <Silk x={494} y={810} size={12} box>
          MCU_DEBUG
        </Silk>
        <Passives
          at={[
            [475, 765, 90],
            [500, 765, 90],
            [525, 765, 90],
            [590, 765, 90],
            [615, 740],
            [475, 845, 90],
            [500, 845, 90],
            [525, 845, 90],
            [590, 845, 90],
            [615, 822],
          ]}
        />
        <Smd x={548} y={752} w={22} h={28} />
        <Smd x={548} y={832} w={22} h={28} />

        <Part id="can">
          <Soic x={280} y={858} w={34} h={56} pins={4} vertical mark="" />
          <Header x={312} y={815} n={2} pitch={25} vertical />
          <Silk x={330} y={821} size={14}>
            CAN_RX
          </Silk>
          <Silk x={330} y={846} size={14}>
            CAN_TX
          </Silk>
          <Header x={312} y={735} n={2} pitch={25} vertical />
          <Silk x={278} y={716} size={14}>
            CAN_H
          </Silk>
          <Silk x={278} y={790} size={14}>
            CAN_L
          </Silk>
          <Header x={385} y={738} n={2} rows={2} pitch={24} />
          <Silk x={340} y={710} size={11} box>
            120Ω Enable
          </Silk>
          <Passives
            at={[
              [355, 738],
              [355, 772],
              [430, 752, 90, 'c'],
              [345, 878, 0, 'c'],
              [345, 898, 0, 'c'],
            ]}
          />
          <Silk x={366} y={876} size={13}>
            C4.1
          </Silk>
          <Silk x={276} y={928} size={13}>
            U4.1
          </Silk>
        </Part>

        {/* DIST PWR + CAN */}
        <Smd x={128} y={700} w={70} h={42} band="left" />
        <Silk x={140} y={692} size={13}>
          D1.1
        </Silk>
        <Passives
          at={[
            [238, 718],
            [233, 750, 90],
            [260, 750, 90],
            [140, 1112],
            [140, 1132],
          ]}
        />
        <Pad x={130} y={815} r={17} />
        {[
          [205, 795],
          [205, 832],
          [255, 795],
          [255, 832],
        ].map(([x, y], i) => (
          <Pad key={i} x={x} y={y} r={12} />
        ))}
        <g className="only-render">
          <rect x={14} y={786} width={176} height={68} rx="5" className="m-conn" />
          <rect x={30} y={798} width={110} height={44} rx="3" className="m-gloss" />
          <rect x={190} y={800} width={78} height={10} className="m-leg" />
          <rect x={190} y={828} width={78} height={10} className="m-leg" />
        </g>
        <rect x={66} y={768} width={128} height={94} className="m-sline only-layout" />
        <Silk x={118} y={880} size={12} box>
          DIST PWR + CAN
        </Silk>

        {/* CAN_DEBUG */}
        <Pad x={185} y={905} r={13} />
        <Pad x={185} y={1037} r={13} />
        <g className="only-render">
          <Molex x={52} y={930} w={142} h={102} pins={2} rows={2} />
        </g>
        {[
          [142, 950],
          [182, 950],
          [142, 990],
          [182, 990],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={12} className="m-pad only-layout" />
        ))}
        <Silk x={118} y={1064} size={12} box>
          CAN_DEBUG
        </Silk>

        <Header x={280} y={945} n={2} pitch={25} vertical />
        <Header x={350} y={945} n={2} pitch={25} vertical />
        <Silk x={262} y={985} size={13} rotate={-90}>
          12V_IN
        </Silk>
        <Silk x={300} y={951} size={13}>
          GND
        </Silk>
        <Silk x={300} y={976} size={13}>
          GND
        </Silk>

        {/* MEMORATOR */}
        <Silk x={225} y={1012} size={12} box>
          MEMORATOR
        </Silk>
        <Silk x={218} y={1038} size={11} box>
          CAN_H
        </Silk>
        <Silk x={218} y={1066} size={11} box>
          CAN_L
        </Silk>
        {[
          [246, 1088],
          [290, 1088],
          [246, 1140],
          [290, 1140],
        ].map(([x, y], i) => (
          <Pad key={i} x={x} y={y} r={13} />
        ))}
        <Pad x={268} y={1210} r={14} />
        <g className="only-render">
          <rect x={228} y={1080} width={10} height={70} className="m-leg" />
          <rect x={282} y={1080} width={10} height={70} className="m-leg" />
          <Molex x={210} y={1150} w={102} h={150} pins={1} rows={2} />
        </g>
        <SilkRect x={210} y={1018} w={118} h={214} />
        <rect x={220} y={1232} width={98} height={44} className="m-sline only-layout" />

        <Silk x={130} y={1102} size={11}>
          12V
        </Silk>

        <Part id="imu">
          <Header x={463} y={888} n={4} pitch={26} />
          {['SDA', 'SCL', 'RST', 'INT'].map((t, i) => (
            <Silk key={t} x={468 + i * 26} y={905} size={12} rotate={90}>
              {t}
            </Silk>
          ))}
          <Silk x={402} y={918} size={13} box>
            IMU
          </Silk>
          <Breakout x={372} y={945} w={264} h={300} color="#5e9471">
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i}>
                <rect x={386} y={988 + i * 25} width={28} height={13} rx="6.5" className="m-glass only-render" />
                <rect x={600} y={988 + i * 25} width={28} height={13} rx="6.5" className="m-glass only-render" />
                <circle cx={398} cy={995 + i * 25} r={10} className="m-pad only-layout" />
                <circle cx={618} cy={995 + i * 25} r={10} className="m-pad only-layout" />
              </g>
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <circle key={i} cx={447} cy={1018 + i * 25} r={9} className="m-pad only-layout" />
            ))}
            <rect x={470} y={985} width={34} height={22} rx="3" className="m-sline" />
            <Smd x={508} y={1046} w={44} h={44} />
            <path d="M520 1140 q20 -40 50 -20 q-10 10 -30 6 q10 20 -20 14 z" className="m-sfill only-render" />
            <circle cx={392} cy={1220} r={9} className="m-sline" />
          </Breakout>
          <rect x={455} y={1060} width={152} height={66} className="m-tag only-layout" />
          <text x={531} y={1116} textAnchor="middle" fontSize="66" className="m-silk m-tag-text only-layout" fontWeight="700">
            IMU
          </text>
          <Silk x={368} y={1232} size={14} rotate={-90} box>
            IMU BREAKOUT
          </Silk>
        </Part>

        {/* radio switch + passives column */}
        <Header x={667} y={815} n={2} pitch={25} vertical />
        <Silk x={660} y={796} size={11} rotate={-90} box>
          RADIO OFF
        </Silk>
        <Silk x={672} y={712} size={11} rotate={-90}>
          Short When Flashing
        </Silk>
        <Passives
          at={[
            [667, 870],
            [667, 905],
            [667, 945],
            [667, 985],
            [667, 1020],
            [667, 1110],
            [667, 1145],
            [1088, 915],
            [1088, 945, 0, 'c'],
            [1088, 980, 0, 'c'],
            [1088, 1015, 0, 'c'],
            [1088, 1050, 0, 'c'],
            [1088, 1080, 0, 'c'],
            [1088, 1115, 0, 'c'],
            [1185, 1053],
          ]}
        />
        <Smd x={1118} y={1040} w={26} h={22} />
        <Silk x={680} y={1092} size={11} box>
          PAIRED
        </Silk>

        <Header x={1230} y={990} n={2} pitch={25} vertical />
        <Header x={1230} y={1087} n={2} pitch={25} vertical />
        <Silk x={1172} y={996} size={13}>
          (12V)
        </Silk>
        <Silk x={1172} y={1021} size={13}>
          (12V)
        </Silk>
        <Silk x={1180} y={1093} size={13}>
          GND
        </Silk>
        <Silk x={1180} y={1118} size={13}>
          GND
        </Silk>

        {/* board name */}
        <Gear x={1136} y={914} r={20} />
        <Silk x={1162} y={921} size={16}>
          UBC Solar
        </Silk>
        <Silk x={1116} y={950} size={16}>
          Cascadia
        </Silk>
        <Silk x={1116} y={974} size={16}>
          TEL Rev 3.1
        </Silk>
      </Board>
    </Pcb>
  )
}
