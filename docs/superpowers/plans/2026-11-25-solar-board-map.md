# Solar Board Map Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/solar/` as a quick summary on paper plus an interactive map of redrawn SVG boards on the green mat. Clicking a board zooms in and opens a panel with Shlok's finished work on that board.

**Architecture:** Board drawings are React SVG components built from shared part primitives. Each one supports two looks, Render and Layout, switched by a CSS class. `BoardMap` lays out the boards and the CAN wires in one SVG viewBox and zooms by animating a CSS transform on the stage. `BoardPanel` renders a board's content from the `boards` data in `src/content/solar.jsx`.

**Tech Stack:** React 18, Vite 6 multi-page, plain CSS. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-25-solar-board-map-design.md`

## Global Constraints

- **Do not commit anything.** This is a draft. There are no `git commit` steps in this plan.
- No screenshots of the boards appear on the page. Boards are SVG drawn from the screenshots in
  `/private/tmp/claude-501/-Users-shlok-Desktop-Personal-web/c74b04fb-140f-4d19-9074-e40e72c8d7c9/images/{1..9}.webp`.
  Mapping: 1–2 TEL (layout, render), 3–4 STR, 5–6 MDI, 7–9 DRD.
- No "where it sits in the car" view.
- Only finished work: no cruise control, IMU timestamps, MC_LED interrupt or brake debouncing. Watchdogs are on **4**
  boards.
- Colours come from the tokens in `src/styles/base.css`. Fonts are the existing ones: Fraunces, Figtree, JetBrains Mono.
- 1440px and 390px wide with no sideways scroll. Respect `prefers-reduced-motion`.
- The project has no unit-test runner. Verification is `npm run build` plus a check in the browser.

## Review Focus

- **Opening `/solar/#tel` directly:** the page loads with TEL already open and zoomed in. An unknown hash like `#foo` is
  ignored. → Task 3 browser check.
- **Keyboard only:** Tab reaches each clickable board. Enter or Space opens it, Escape closes it, and focus returns to
  that board. → Task 3 browser check.
- **Phone width (390px):** tapping a board opens a full-height sheet that scrolls inside itself, with no sideways
  scroll. → Task 4 check.
- **Browser back after opening a board:** closes the panel instead of leaving the page, because the hash is pushed. →
  Task 3 browser check.
- **Faded boards (DIST, BMS):** these are not focusable and not clickable, and have `aria-hidden`. → Task 3 browser
  check.

---

### Task 1: Board part primitives and the four drawn boards

**Files:**
- Create: `src/boards/parts.jsx` (primitives), `src/boards/Tel.jsx`, `src/boards/Str.jsx`, `src/boards/Mdi.jsx`,
  `src/boards/Drd.jsx`, `src/boards/index.js`
- Create: `src/styles/boards.css`

**Interfaces:**
- Produces: `parts.jsx` exports
  - `Board({ w, h, mask, children })`: the outline with rounded corners, the mask fill, a highlight gradient and
    corner mounting holes
  - `Qfp({ x, y, s, pins })`, `Header({ x, y, n, rows, pitch, vertical })`, `Molex({ x, y, w, h, pins })`,
    `Passive({ x, y, r })`, `Silk({ x, y, size, children, anchor, rotate })`, `Breakout({ x, y, w, h, color, children })`,
    `Part({ id, children })`. `Part` wraps a group with `data-part={id}` so it can be highlighted.
- Produces: each board component has the signature `({ look = 'render', active = [] }) => <svg>`. It renders a full
  `<svg viewBox="0 0 W H">`. Parts whose id is in `active` get the class `is-on`, and when `active` is not empty the
  root gets `has-active`.
- Produces: `src/boards/index.js` exports `BOARDS = { tel: { Comp: Tel, w, h }, str: {…}, mdi: {…}, drd: {…} }` in board
  units: TEL 1396×1326, STR 1418×1266, MDI 2000×1153, DRD 1854×1324.
- Part ids (used by Task 2's data): TEL `mcu`, `imu`, `gps`, `radio`, `can`, `jlink`. STR `mcu`, `hex`, `buttons`.
  MDI `mcu`, `gpio`, `rtd`, `mc-conn`. DRD `mcu`, `lcd`.

- [ ] **Step 1:** Write `parts.jsx`. In Layout look (`.look-layout` on the root svg), CSS turns the mask fill to
  `#e8261c`, part bodies to fill none with a `#f2e33a` stroke, pads to `#0f8f8a`, and silkscreen to yellow. Render look
  keeps the filled colours: blue mask `#1f4a6b`, green mask `#2f6b3a`, gold pads `#d9b45a`, black ICs `#1b1d20`,
  white/grey connectors.
- [ ] **Step 2:** Trace each board from its two screenshots. Positions are in screenshot pixels so the proportions
  match. Include the real silkscreen text (for example "UBC Solar / Cascadia / TEL", the "J-LINK CONNECTOR" label,
  "RADIO", "IMU BREAKOUT"). Show the STR hex display reading "88". DRD is drawn from render 8 (the back) because the
  CAN and MCU parts are there; its LCD comes from 9.
- [ ] **Step 3:** Mount the four boards temporarily on the existing solar page, then run `npm run build`.
  Expected: build succeeds. Check in the preview that each board reads as its screenshot at a glance, in both looks.

### Task 2: Board content data

**Files:**
- Modify: `src/content/solar.jsx`. Replace `work` and `page.sections`. Keep `meta` unchanged; the home card uses it.

**Interfaces:**
- Produces: `export const boards = [{ id, name, role, blurb, pos: { x, y, scale }, items: [{ text, parts: [] }], photos: [{ path, alt }], extra }]`
  for `tel`, `str`, `mdi`, `drd`. `extra` is optional JSX; TEL uses it for `<ShtpPacket />`.
- Produces: `export const context = [{ id: 'dist', label: 'DIST', pos }, { id: 'bms', label: 'BMS boards', pos }]`
  and `export const wires = [[fromId, toId], …]` following spec §5: bms–dist, dist–tel, tel–mdi, mdi–drd, drd–str.
- Produces: `page.summary` as `{ team: JSX, work: [JSX…] }`. It keeps the Grafana screenshot and the `<Watchdogs />`
  diagram.

- [ ] **Step 1:** Write the bullets exactly as in spec §6. Each bullet links to part ids from Task 1, for example the
  TEL IMU driver → `['imu']`, the startup fix → `['imu','mcu']`, bus load → `['can']`.
- [ ] **Step 2:** Photo paths are `solar/<id>/1.jpg` and `solar/<id>/2.jpg` with descriptive alt text.
- [ ] **Step 3:** Run `npm run build`. Expected: success.

### Task 3: Map, zoom, panel and page

**Files:**
- Create: `src/components/BoardMap.jsx`, `src/components/BoardPanel.jsx`, `src/styles/boardmap.css`
- Modify: `src/pages/SolarPage.jsx`

**Interfaces:**
- Consumes: `BOARDS` (Task 1), `boards`, `context`, `wires`, `page.summary` (Task 2), and the existing `Figure`,
  `PaperSheet`, `FactStrip` and `Layout`.
- Produces: `BoardMap({ boards, context, wires })` manages `openId` state, which it syncs with `location.hash` using
  `pushState` and `popstate`. It renders `BoardPanel({ board, look, onLook, onClose, activeParts, onHoverItem })`.

- [ ] **Step 1:** Build the stage: one `<svg viewBox="0 0 1600 900">` holding the wire paths (two offset strokes for
  CANH and CANL, plus a dashed radio arc from TEL to a faded "pit · InfluxDB → Grafana" label) and the faded context
  boxes. Over it sits an absolutely positioned layer of `<button class="bm-board">` elements, placed by percentage from
  `pos`. Each button contains the board SVG and a paper tag (name, role, "N things I did").
- [ ] **Step 2:** Zoom: when opened, set `transform: translate(...) scale(...)` on the stage wrapper so the board's
  centre lands at 30% of the width (desktop) or the top 40% (≤ 720px). Use a 600ms `cubic-bezier(.2,.7,.2,1)`
  transition, and none under reduced motion. Other boards and the wires get the class `is-dim`.
- [ ] **Step 3:** Panel: a right-side sheet 440px wide on desktop, full height from the bottom on ≤ 720px. It holds the
  title, role, a Render/Layout segmented toggle, a large board SVG with `active` parts driven by the hovered or focused
  bullet, the bullet list, `extra`, the photo row (using the existing `Figure` placeholder) and a ✕ button. Escape
  closes it, focus goes into the panel when it opens, and focus returns to the board button when it closes.
- [ ] **Step 4:** First-visit hint: a pulse ring on the clickable boards and a "Click a board" chip. Hide both after the
  first open; remember that in `sessionStorage`, wrapped in try/catch.
- [ ] **Step 5:** Rework `SolarPage.jsx`: paper sheet (header, summary with "The team" and "My work"), then a
  `<section class="bm">` on the mat with the heading "The boards", then the skills and the Next card.
- [ ] **Step 6:** Run `npm run build`, then the preview. Check each Review Focus line marked Task 3. Expected: all pass
  and no console errors.

### Task 4: Responsive pass and final check

**Files:**
- Modify: `src/styles/boardmap.css`, `src/styles/boards.css`

- [ ] **Step 1:** At 390px, the stage keeps its 16:9 shape at full width and the tags shrink to just the board name.
  Tap targets are at least 44px.
- [ ] **Step 2:** In the preview at 1440 and 390 wide, check for sideways scroll with
  `document.documentElement.scrollWidth <= innerWidth`. Expected: true at both widths. Take screenshots of the map,
  each open board, and Layout look on TEL.
- [ ] **Step 3:** Run `npm run build`. Expected: success, with `dist/solar/index.html` emitted.
- [ ] **Step 4:** Run `git status`. Expected: changes in the working tree only, nothing committed.
