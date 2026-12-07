# UBC Solar page: board map. Design

Date: 2026-11-25 · Owner: Shlok Lande · Status: draft for review. **Do not commit.**

## 1. Intent

The `/solar/` page today is one long write-up. Shlok wants recruiters to *see* his work. The new page shows the car's
boards laid out on the site's green cutting mat, wired together by the CAN bus. Clicking one of his boards zooms in on
it and opens a panel with what he did on that board, his photos, and highlights on the parts he worked on (for example,
the IMU on TEL).

This is a draft so Shlok can see how it looks and works before deciding to keep it. Nothing is committed.

## 2. Goals, non-goals, anti-goals

**Goals**
- A recruiter gets the team and Shlok's role from a short summary at the top, in under 30 seconds.
- The board map is the main thing on the page. You can see which boards are clickable without hovering.
- Every bullet comes from Shlok's Monday updates or the V4 architecture doc. Nothing is made up.
- Works with a mouse, a keyboard and touch, at 1440px and 390px wide, with no sideways scroll.

**Non-goals**
- Real 3D (three.js). We only have screenshots of the boards, not 3D models.
- Clickable pages for boards Shlok didn't work on.
- Unfinished work: cruise control, IMU timestamps, MC_LED interrupt, brake debouncing.

**Anti-goals**
- A flashy animation that hides the content or makes the page slow to read.
- Claims the updates don't support. Watchdogs are on **4** boards, not 5.

## 3. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Boards on the mat: the four board renders lie on the green mat, joined by drawn CAN wires, with the other boards faded | Fits the existing site; the boards are big enough to read; layout is a simplified diagram, not where boards really sit in the car | **Picked by Shlok** |
| B. Car top-down: boards placed where they sit in the car (architecture doc, page 1) | Shows the real layout, but boards come out tiny and the car outline adds clutter | Not picked |
| C. Real 3D scene | Heavy; boards would be flat cards in 3D, since we only have screenshots | Not picked |

## 4. Page layout (decided)

1. **Header** on the paper sheet, kept as it is today: kicker, "UBC Solar", one-line summary, fact strip.
2. **Quick summary** on the same paper sheet:
   - *The team:* 2–3 sentences (student team since 1997, 70+ students, building Cascadia for FSGP 2027). Team photo.
   - *My work:* 4–5 short bullets across all boards. One of them is the shared watchdog file on 4 boards.
3. **The boards:** a full-width section on the green mat, below the paper sheet, with a short heading and one line
   telling the reader to click a board.
4. Skills tags and the "Next: My projects" card at the end.

The old long sections (IMU, keeping the boards alive, dashboards) and the "What I've worked on" jump list are removed.
Their content moves into the board panels.

## 5. The board map

**Boards and wiring.** This follows the architecture doc. The CAN bus runs from the BMS boards, through DIST, to the
PAS boards and TEL. STR has the split termination resistor, and DRD connects to STR.

```
   [BMS boards]┄┄[ DIST ]════[ TEL ]════[ MDI ]════[ DRD ]════[ STR ]⊣120Ω
     faded        faded        ┊ radio / cellular
                            (( pit: InfluxDB → Grafana ))  faded label
```

- **Clickable:** TEL, STR, DRD, MDI. Each board is **redrawn as SVG from its Altium layout and 3D render** (no
  screenshots anywhere on the map or in the panel). Each has a "paper tag" label with the board name, what it is
  ("Telemetry board") and a count such as "5 things I did".
- **How the boards are redrawn.** Each board is one React SVG component in board units, traced from the screenshots
  at the same proportions:
  - the outline, with rounded corners and mounting holes
  - the solder mask colour (the same blue on all four boards)
  - the main parts as simple shapes: STM32 QFP, pin headers, Molex/Micro-Fit connectors, the J-Link connector, the
    breakout boards (GPS, IMU, radio, RTD), the hex display, the LCD and the buttons
  - small passives as tiny rectangles
  - real silkscreen labels from the board, such as "UBC Solar Cascadia" and the part names
  - a light top-left highlight with a drop shadow, to give it depth

  The same geometry has two looks, picked with a toggle in the panel:
  - **Render:** filled parts, like the 3D view.
  - **Layout:** a red copper pour, yellow silkscreen outlines and teal pads, like Altium's 2D view.
- **Faded and not clickable:** DIST and a single "BMS boards" block, drawn as outlines. They are there so the bus makes
  sense.
- The CAN harness is drawn as two thin twisted lines (CANH and CANL) in the paper palette. TEL has a dashed radio link
  to a faded "pit" label.
- On first load, the clickable boards get a slow pulse ring and a "click a board" hint. Both go away once a board has
  been opened, and they respect `prefers-reduced-motion`.

**Zoom in.** Clicking a board (or Enter/Space on it) moves the camera:
- The map scales and moves so the board fills the left part of the stage (about 600ms, eased).
- The other boards and the wires dim.
- A panel slides in from the right on desktop, or up from the bottom on phones.
- The URL hash becomes `#tel`, so each board can be linked to directly.
- Escape, the ✕ button, or clicking the mat closes the panel and zooms back out. Focus returns to the board you
  opened. With reduced motion, the zoom snaps instead of animating.

**Board panel contents**
- The title and a one-line description of the board, taken from the architecture doc.
- A **Render / Layout** toggle that switches the drawn board between its two looks.
- **Highlights:** the parts in the SVG that a bullet is about. Hovering or focusing a bullet outlines and lights up
  those parts, and the rest of the board dims:
  - TEL: the IMU breakout, the CAN transceiver and the MCU.
  - STR: the hex display, which shows "10" after a watchdog reset, and the MCU.
  - MDI: the MCU and its LED/GPIO headers.
  - DRD: the MCU.
- **What I did:** 2–6 bullets with plain wording, real numbers, and a short "why it mattered" where the update gives one.
- **Photos:** a row of photo slots. A missing photo shows the existing striped placeholder with its file path,
  `src/images/solar/<board>/…`.
- TEL also shows the existing SHTP packet diagram.

## 6. Content per board (from Monday; finished work only)

**TEL: Telemetry board**
- Wrote the BNO086 IMU driver from scratch in C: SHTP packet headers, SH-2 set-feature commands, and accelerometer,
  gyroscope and magnetometer reports. Chose this over the vendor SH-2 library so the team understands every line.
- Brought it up on a bare Nucleo-F103RB first. Found that I2C hung (`HAL_BUSY`) because the breakout had no pull-ups,
  with SDA and SCL sitting at about 1 V. Added external pull-ups, since the F103 can't use internal pull-ups in
  open-drain mode.
- Sent IMU data on CAN to Grafana. Moved the message IDs under 0x800 to fit 11-bit IDs, added the missing scale
  factors to the DBC, and cleared an InfluxDB bucket that mixed integer and float values.
- Fixed a startup bug: on 12 V, the 5 V rail rises slowly, so the MCU sent the IMU its init command before the IMU had
  powered up. The fix is a bounded 20 ms ready-wait plus up to 5 retries using `osDelay`, so other RTOS tasks never
  block. Proved it with a bench supply limited to 40 mA.
- Ported the CAN bus-load metric: frame bits estimated from ID type and DLC, a sliding window kept in a circular
  buffer, and the load sent as one byte that counts itself.
- Watchdog (shared file, tested here first).

**STR: Steering wheel board**
- My first task: added the heartbeat (seconds since boot, sent on CAN) and the independent watchdog.
- Debugged why a stalled task didn't trip the watchdog: FreeRTOS kept running the task that refreshes the watchdog, so
  the stall had to go right before that refresh. Used the wheel's hex display to show "10" after a watchdog reset.
- Built the STR's Grafana dashboard and its DBC entries.

**MDI: Motor driver interface**
- Compared the old and new Altium pinouts and updated the firmware pin setup: FWD/REV, ACCEL/REGEN/ECO LEDs, ROT_IP,
  DIR, RTD_LED, MC_LED and others.
- Found that FWD and REV were swapped during an integration test, and moved HAL calls out of the app files into MDI
  driver files.
- Watchdog.

**DRD: Dashboard**
- Built the DRD's Grafana dashboard and its DBC entries.
- Watchdog.

**Shared (in the summary): one watchdog file for 4 boards.** Merged each board's own watchdog code into one
`iwdg_common` file, used on STR, TEL, DRD and MDI. While testing, found that `CanAppInit()` entered an RTOS critical
section (BASEPRI raised) that never cleared when the kernel init was commented out, so the watchdog interrupt never
fired.

## 7. Build

- React and plain CSS in the existing Vite multi-page setup. No new dependencies.
- Data: `src/content/solar.jsx` gains a `boards` array: `id`, name, role, map position, render and layout image paths,
  hotspots (percent boxes), bullets, car position and photo paths.
- New components: `BoardMap.jsx` (stage, wires, boards, zoom logic), `BoardPanel.jsx`, and
  `src/boards/{Tel,Str,Mdi,Drd}.jsx` with the drawn boards, plus shared part primitives in `src/boards/parts.jsx`.
- `SolarPage.jsx` is reworked to the layout in §4. New styles go in `src/styles/boardmap.css`.
- The screenshots are used only as tracing references while drawing. They are not copied into the site.
- The home page Solar card keeps using `meta` and doesn't change.

## 8. Verification

- `npm run build` passes. Previewed at 1440 and 390 wide with no sideways scroll and no console errors.
- Each board opens and closes with a mouse, a keyboard (Tab, Enter, Escape) and a `#hash` deep link.
- Reduced motion turns off the zoom animation and the pulse.

## 9. Calls I made (Shlok to check)

1. DIST and the BMS boards appear faded for context; MPPTs and the horn board are left off.
2. The pit/Grafana link is drawn as a faded label coming off TEL, not as a board.
3. The existing Grafana screenshot moves into the summary, under the dashboards bullet.
4. The existing "Keeping the boards alive" watchdog diagram is reused in the summary next to the watchdog bullet.
5. The existing telemetry pipeline diagram is dropped.
6. On phones, the map scales down to fit the width, and the panel opens as a full-height sheet.
