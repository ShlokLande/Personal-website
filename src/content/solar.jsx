import { Photo, Screenshot, DiagramFigure } from '../components/Figure.jsx'
import { ShtpPacket, Watchdogs } from '../diagrams/index.js'

export const meta = {
  title: 'UBC Solar',
  role: 'Embedded Software Developer',
  when: 'May 2026 to now',
  where: 'Vancouver',
  team: 'A student design team that designs and builds solar-powered race cars. We are building our next-generation car, Cascadia, to compete at FSGP 2027.',
  mine: (
    <>
      I write firmware on the embedded team: <mark>the IMU driver</mark>, its CAN telemetry, watchdogs on 4 boards, and the
      dashboards the pit crew watches during testing.
    </>
  ),
  tags: ['C', 'FreeRTOS', 'CAN', 'Grafana'],
  image: { src: 'solar/car.jpg', alt: 'Photo of the car' },
}

/* The four boards I worked on. pos is on a 1600x900 map: x, y = board centre in % of the stage,
   scale = board width as a fraction of the stage width. */
export const boards = [
  {
    id: 'tel',
    spec: ['STM32', 'FreeRTOS', 'CAN', 'I2C', 'BNO086 IMU', 'IWDG'],
    name: 'TEL',
    role: 'Telemetry board',
    blurb: 'Collects CAN, GPS and IMU data and sends it to the pit over radio or cellular.',
    pos: { x: 34, y: 42, scale: 0.22 },
    items: [
      {
        text: 'I wrote the BNO086 IMU driver from scratch in C: SHTP packet headers, SH-2 set-feature commands, and accelerometer, gyroscope and magnetometer reports. I chose this over the vendor SH-2 library so the team understands every line.',
        parts: ['imu'],
      },
      {
        text: 'I brought it up on a bare Nucleo-F103RB first. I2C hung with HAL_BUSY because the breakout had no pull-ups, and SDA and SCL sat at about 1 V. I added external pull-ups, since the F103 can\u2019t use internal pull-ups in open-drain mode.',
        parts: ['imu', 'mcu'],
      },
      {
        text: 'I sent the IMU data over CAN to Grafana. I moved the message IDs under 0x800 to fit 11-bit IDs, added the missing scale factors to the DBC, and cleared an InfluxDB bucket that mixed integer and float values.',
        parts: ['imu', 'can'],
      },
      {
        text: 'I fixed a startup bug. On 12 V the 5 V rail rises slowly, so the MCU sent the IMU its init command before the IMU had power. The driver now waits up to 20 ms for it to be ready, and the app retries up to 5 times with osDelay so other RTOS tasks never block. I tested it with a bench supply limited to 40 mA.',
        parts: ['imu', 'mcu'],
      },
      {
        text: 'I ported the CAN bus-load metric. It estimates frame bits from the ID type and DLC, keeps a sliding window in a circular buffer, and sends the load as one byte that counts itself.',
        parts: ['can'],
      },
      { text: 'I tested the shared watchdog file here first.', parts: ['mcu'] },
    ],
    photos: [
      { path: 'solar/tel/1.jpg', alt: 'TEL board photo 1' },
      { path: 'solar/tel/2.jpg', alt: 'TEL board photo 2' },
    ],
    extra: (
      <DiagramFigure caption="One SHTP packet: a four-byte header, then the SH-2 report.">
        <ShtpPacket />
      </DiagramFigure>
    ),
  },
  {
    id: 'str',
    spec: ['STM32', 'FreeRTOS', 'CAN', 'IWDG', 'Hex display'],
    name: 'STR',
    role: 'Steering wheel board',
    blurb: 'Reads the steering wheel buttons and shows status on the hex display.',
    pos: { x: 82, y: 33, scale: 0.16 },
    items: [
      {
        text: 'This was my first task. I added the heartbeat (seconds since boot, sent on CAN) and the independent watchdog.',
        parts: ['mcu'],
      },
      {
        text: 'I debugged why a stalled task didn\u2019t trip the watchdog. FreeRTOS kept running the task that refreshes it, so the stall had to go right before that refresh. The hex display shows "10" after a watchdog reset, so I could see it happen.',
        parts: ['hex', 'mcu'],
      },
      { text: 'I built the STR Grafana dashboard and its DBC entries.', parts: [] },
      { text: 'I run the shared watchdog file on this board.', parts: ['mcu'] },
    ],
    photos: [
      { path: 'solar/str/1.jpg', alt: 'STR board photo 1' },
      { path: 'solar/str/2.jpg', alt: 'STR board photo 2' },
    ],
  },
  {
    id: 'mdi',
    spec: ['STM32', 'FreeRTOS', 'CAN', 'GPIO', 'IWDG'],
    name: 'MDI',
    role: 'Motor driver interface',
    blurb: 'Connects the car to the motor controller and drives its status LEDs.',
    pos: { x: 47, y: 78, scale: 0.2 },
    items: [
      {
        text: 'I compared the old and new Altium pinouts and updated the firmware pin setup: FWD and REV, the ACCEL, REGEN and ECO LEDs, ROT_IP, DIR, RTD_LED, MC_LED and the rest.',
        parts: ['mcu', 'gpio'],
      },
      {
        text: 'I found FWD and REV swapped during an integration test. I also moved the HAL calls out of the app files and into MDI driver files.',
        parts: ['mcu', 'gpio'],
      },
      { text: 'I run the shared watchdog file on this board.', parts: ['mcu'] },
    ],
    photos: [
      { path: 'solar/mdi/1.jpg', alt: 'MDI board photo 1' },
      { path: 'solar/mdi/2.jpg', alt: 'MDI board photo 2' },
    ],
  },
  {
    id: 'drd',
    spec: ['STM32', 'FreeRTOS', 'CAN', 'IWDG', 'LCD'],
    name: 'DRD',
    role: 'Dashboard',
    blurb: 'Shows driver information on an LCD and reads the brake input.',
    pos: { x: 69, y: 70, scale: 0.16 },
    items: [
      { text: 'I built the DRD Grafana dashboard and its DBC entries.', parts: [] },
      { text: 'I run the shared watchdog file on this board.', parts: ['mcu'] },
    ],
    photos: [
      { path: 'solar/drd/1.jpg', alt: 'DRD board photo 1' },
      { path: 'solar/drd/2.jpg', alt: 'DRD board photo 2' },
    ],
  },
]

/* Faded, non-clickable boards that make the bus make sense. */
export const context = [
  { id: 'dist', label: 'DIST', pos: { x: 10, y: 42, scale: 0.09 } },
  { id: 'bms', label: 'BMS boards', pos: { x: 9, y: 80, scale: 0.1 } },
]

/* CAN bus, spec section 5. */
export const wires = [
  ['bms', 'dist'],
  ['dist', 'tel'],
  ['tel', 'mdi'],
  ['mdi', 'drd'],
  ['drd', 'str'],
]

export const page = {
  kicker: 'Experience, May 2026 to now, Vancouver',
  headline: 'Embedded Software Developer, writing firmware for our solar race car.',
  facts: [
    { label: 'Role', value: 'Embedded Software Developer' },
    { label: 'Team', value: '70+ students, 9 subteams; I\u2019m on Embedded' },
    { label: 'Built with', value: 'C, STM32 HAL, FreeRTOS, I2C, CAN, InfluxDB, Grafana, Docker' },
    {
      label: 'Team site',
      value: (
        <a href="https://ubcsolar.com/" target="_blank" rel="noopener">
          ubcsolar.com ↗
        </a>
      ),
    },
  ],
  summary: {
    team: (
      <>
        <Photo n={1} path="solar/team.jpg" alt="Photo of the whole UBC Solar team" caption="The UBC Solar team." />
        <p>
          UBC Solar is a student design team that has been designing and building solar-powered race cars since 1997. More
          than 70 students across nine subteams work on each car.
        </p>
        <p>
          We&apos;re building our next-generation car, Cascadia, to compete at FSGP 2027, the Formula Sun Grand Prix. The
          boards talk to each other over a CAN bus, and telemetry streams to the pit while the car runs.
        </p>
      </>
    ),
    work: [
      <>I wrote the IMU driver for TEL from scratch in C, and its data now reaches Grafana over CAN.</>,
      <>
        I merged each board&apos;s watchdog code into one shared file used on STR, TEL, DRD and MDI. In a test with the kernel
        init commented out, I found that CanAppInit() entered an RTOS critical section with BASEPRI raised. Without the
        kernel, that section never cleared, so the watchdog interrupt never fired.
        <DiagramFigure n={2} caption="A hang stops the refreshes, the watchdog runs out, and the board resets.">
          <Watchdogs />
        </DiagramFigure>
      </>,
      <>I ported the CAN bus-load metric, so the team can see how full the bus is before adding messages.</>,
      <>
        I built the Grafana dashboards and DBC entries for STR and DRD.
        <Screenshot n={3} path="solar/grafana.png" alt="A Grafana telemetry dashboard" caption="One of the dashboards." />
      </>,
      <>I updated the MDI firmware to its new pinout and found FWD and REV swapped at integration test.</>,
    ],
  },
  /* Grouped the way embedded postings list them. */
  skills: [
    { group: 'Languages', items: ['C'] },
    { group: 'Embedded', items: ['STM32 HAL', 'FreeRTOS', 'I2C', 'CAN', 'DBC', 'IWDG'] },
    { group: 'Tools', items: ['Logic analyzer', 'STM32CubeIDE', 'Docker'] },
    { group: 'Data', items: ['InfluxDB', 'Flux', 'Grafana'] },
  ],
}
