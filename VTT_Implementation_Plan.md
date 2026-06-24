# REALM — Implementation Plan

This document translates the product blueprint into concrete engineering phases. Each phase ends with a testable milestone. Phases are roughly ordered by dependency — you cannot skip Phase 0 and jump to radial menus.

---

## REALM-Specific Constraints

The original blueprint was written as a system-agnostic VTT. REALM is not that. REALM targets complete beginners playing D&D 5e SRD specifically, on desktop at 1440px. This changes the scope significantly.

**Dropped entirely:**

- **Block-based sheet builder** — REALM uses a fixed 5e character sheet. The fields are already known (STR, DEX, CON, INT, WIS, CHA, HP, AC, spell slots, proficiency bonus, etc.). There is nothing to dynamically configure. Build the sheet as a purpose-built Svelte component, not a generic form builder.
- **Mobile companion app** — REALM is desktop-only. The blueprint's mobile controller concept assumes a shared TV setup. That's out of scope for V1.
- **"System-agnostic" architecture** — Any place the original blueprint says "the engine doesn't know what Armor Class is," REALM does know. You can hardcode 5e concepts directly. This removes a whole layer of abstraction.

**Simplified:**

- **Formula engine** — You don't need a fully generic AST parser capable of handling Cyberpunk or Blades in the Dark rules. 5e formulas are predictable: `XdY + modifier`, compared against a DC or AC. A narrower parser handles 95% of cases with a fraction of the complexity. `mathjs` extended with a dice function is still the right tool, but you're not building something that needs to be general-purpose.
- **ECS data model** — Still a good architecture choice, but your component types are just 5e character components. You know what they are upfront. No need to design for unknown future systems.

**Open question — Runtime:**
The blueprint assumes a browser app. If REALM ships as a desktop app (Electron or Tauri), the storage and networking story changes: you can read/write to the actual filesystem instead of IndexedDB, and WebRTC signaling can potentially be handled differently. This should be decided before Phase 0. See the note at the end of this document.

---

## Quick Reference: Tech Stack

| Concern | Library / Approach |
|---|---|
| UI Framework | Svelte + Vite |
| Map Rendering | PixiJS (WebGL) + pixi-viewport |
| Real-Time Sync | Yjs + y-webrtc (WebRTC) |
| Local Storage | IndexedDB via `idb` wrapper |
| 3D Dice | `@3d-dice/dice-box` (Three.js + Cannon.js) |
| Formula Parsing | Custom AST parser (or `mathjs` extended) |
| PDF Rendering | PDF.js |
| Signaling Server | A tiny always-on server (free Fly.io or Railway) for WebRTC handshake only |

---

## Phase 0: Foundation
**Goal: Blank canvas on screen. One token. Data persists across refresh.**

### 1. Project Scaffolding

```
npm create vite@latest vtt -- --template svelte
```

Add:
- `pixi.js` — the rendering engine
- `pixi-viewport` — pan/zoom the map canvas
- `idb` — a clean promise-based wrapper around IndexedDB

Structure:
```
/src
  /engine       ← ECS core, formula parser
  /renderer     ← PixiJS layer
  /sync         ← Yjs + WebRTC
  /ui           ← Svelte components
  /stores       ← Svelte stores (reactive state)
/public
```

### 2. ECS Data Model

Everything in REALM is an **Entity** (a UUID) with attached **Components** (plain JSON objects). A monster and a door are both entities — they just have different components.

Because REALM is 5e-only, you know the component types upfront. Define them all now rather than designing for unknown future systems:

```json
// PositionComponent
{ "type": "position", "x": 320, "y": 480, "grid_x": 4, "grid_y": 6 }

// StatsComponent — 5e fields, hardcoded, no abstraction needed
{
  "type": "stats",
  "hp": 45, "max_hp": 45, "ac": 15, "speed": 30,
  "str": 18, "str_mod": 4,
  "dex": 14, "dex_mod": 2,
  "con": 16, "con_mod": 3,
  "int": 10, "int_mod": 0,
  "wis": 12, "wis_mod": 1,
  "cha": 8,  "cha_mod": -1,
  "prof_bonus": 3,
  "initiative": 2
}

// SpellSlotsComponent — 5e specific
{
  "type": "spell_slots",
  "slots": { "1": { "max": 4, "used": 1 }, "2": { "max": 3, "used": 0 } }
}

// ConditionsComponent — 5e condition list
{ "type": "conditions", "active": ["prone", "poisoned"] }

// InventoryComponent
{ "type": "inventory", "slots": { "main_hand": "item_abc", "head": null }, "bag": ["item_xyz"] }

// ActionComponent
{ "type": "actions", "list": [{ "label": "Longsword", "formula": "1d8 + @{str_mod}", "target": "hp" }] }
```

Entity registry stored in IndexedDB as:
```
entities/{entity_id} → { id, components: { position: {...}, stats: {...} } }
campaign/{campaign_id} → { name, entities: [...ids], map: {...} }
```

Write a simple EntityStore service with `get(id)`, `update(id, patch)`, `delete(id)`, `query(componentType)`.

### 3. PixiJS Canvas Setup

In a Svelte component:
```
MapRenderer.svelte
  → creates PIXI.Application bound to a <canvas>
  → creates pixi-viewport (pan, pinch-zoom, drag)
  → layers from bottom to top:
      [0] TileLayer     ← the map image
      [1] GridLayer     ← grid lines
      [2] WallLayer     ← lighting blockers (lines)
      [3] FogLayer      ← fog of war (masked)
      [4] TokenLayer    ← character/monster tokens
      [5] UILayer       ← HP bars, labels (HTML overlay, not PixiJS)
```

Tokens are `PIXI.Container` objects with a sprite child and a text label child. Position is driven by the ECS `PositionComponent`.

**Phase 0 Milestone:** Load a `.jpg` map image, place a circular token on it, drag the token, close the browser, reopen — token is still there.

---

## Phase 1: Live Sessions (Real-Time Sync)
**Goal: GM and one player can move tokens in the same session.**

### 1. Signaling Server

WebRTC requires a "handshake" before peers can talk directly. You need a tiny server just to exchange connection offers. This is not a game server — it handles no game data.

Use `y-webrtc`'s built-in signaling or self-host a minimal one:
```js
// server.js — ~30 lines of Node.js + ws
const wss = new WebSocketServer({ port: 4444 });
// relay signaling messages between room peers
```

Deploy this on Fly.io free tier. It only forwards small connection strings — no game state ever touches it.

### 2. Yjs Shared Document

Every campaign has a `Y.Doc`. This is the source of truth for the session:

```js
import * as Y from 'yjs'
import { WebrtcProvider } from 'y-webrtc'

const ydoc = new Y.Doc()
const provider = new WebrtcProvider(`campaign-${campaignId}`, ydoc, {
  signaling: ['wss://your-signal-server.fly.dev']
})

// Shared structures
const yTokens = ydoc.getMap('tokens')     // token positions
const yChat   = ydoc.getArray('chat')     // chat log
const yEvents = ydoc.getArray('events')   // Mother-May-I prompts
```

When a token moves, write to `yTokens`. Yjs broadcasts the diff to all peers. PixiJS listens to `yTokens.observe()` and updates the sprite position. That's the entire sync loop.

### 3. Fog of War (Basic)

Two modes to implement in order:

**Mode A — Manual Fog:** GM reveals hexes/squares by clicking. Revealed cells stored as a `Y.Map`. Player clients receive the set and mask the `FogLayer` accordingly using a PixiJS `Graphics` mask.

**Mode B — Dynamic LOS (later):** Raycasting from the token's position against wall segments. This goes in Phase 3 with the wall editor.

### 4. Session Join Flow

```
GM creates session → generates a 6-word passphrase room code
Player gets link: https://vtt.app/join/WOLF-MOON-ANVIL
Player opens link → WebRTC handshake → joins Y.Doc as observer
```

GM's browser holds the campaign data. If the GM closes their tab, the session ends. Peers can still see the map (data is replicated in their local Y.Doc), but no one can make authoritative changes.

**Phase 1 Milestone:** GM shares a link. Player opens it on another device. GM moves a token. Player sees it move in real-time. No server in the data path.

---

## Phase 2: Player UX Layer
**Goal: Players can take actions without knowing what they're doing.**

### 1. Radial Action Wheel

This is an HTML overlay (not a PixiJS object) — use a `<div>` positioned absolutely over the canvas using the token's canvas-to-screen coordinate transform.

**Architecture:**
```
Player clicks token
  → read token's ActionComponent + StatsComponent
  → determine available action categories
  → if hp <= 0: all slices disabled
  → if no spell slots: "Cast" slice disabled
  → render <ActionWheel> Svelte component at (screen_x, screen_y)
```

The wheel has 4–6 slices as SVG arcs. Each category slice expands on hover to reveal child actions (sub-arcs). Disabled slices are grayed with pointer-events: none.

Clicking a leaf action fires it to the formula engine (Phase 4).

### 2. Paper Doll Inventory

A Svelte component, not on the map canvas. Lives in the sidebar/panel.

```
PaperDoll.svelte
  → SVG character silhouette
  → defined <rect> slot zones: head, chest, main_hand, off_hand, feet, ring_l, ring_r
  → ItemCard.svelte: draggable card with item name + icon
```

Use HTML5 Drag and Drop API. When an ItemCard is dropped onto a slot:
1. Check the slot accepts that item type (tag-based, e.g. `"slot": "head"`)
2. Update `InventoryComponent.slots.head = item_id` via EntityStore
3. Yjs broadcasts the change
4. If the item has an `"attack_formula"` field, inject it into `ActionComponent.list`

The last step is what makes equipping a weapon "automatically add it to the Action Wheel."

### 3. Mother-May-I Prompts

The GM side:

```
GM panel → "Push Event" button
  → modal: pick event type (Saving Throw, Ability Check, Contest)
  → fill: "DEX save, DC 15, 'A boulder is falling!'"
  → fires to yEvents Y.Array as: { type: "save", stat: "dex", dc: 15, label: "A boulder is falling!", targets: "all" }
```

The player side:

```
yEvents.observe → new event detected
  → render <MotherMayI> full-screen overlay
  → giant button: "A boulder is falling! [CLICK TO DODGE]"
  → player clicks
  → system auto-rolls: 1d20 + @{dex_mod} vs DC 15
  → result sent to yEvents as a response
  → GM's panel shows: "Grog: 19 — SUCCESS | Thalia: 8 — FAIL"
```

### 4. 3D Dice

Install `@3d-dice/dice-box`. It runs in its own `<canvas>` layered on top of everything with `pointer-events: none`.

```js
const diceBox = new DiceBox('#dice-canvas', { theme: 'smooth', gravity: 3 })
await diceBox.init()

// Roll and get result
const results = await diceBox.roll('2d6+4')
// results = [{ qty: 2, sides: 6, rolls: [3, 5], total: 8, modifier: 4, value: 12 }]
```

Dice only show when something is actually being rolled. After the physics animation settles, the final total is displayed as a large number overlay (a Svelte component with a CSS fly-in animation), then auto-dismisses after 2 seconds.

**Phase 2 Milestone:** Player clicks their token, sees a wheel, clicks "Attack," giant dice roll on screen, result pops up, GM sees it in the event log.

---

## Phase 3: GM Tools
**Goal: A GM can import a map and build an encounter in under 5 minutes.**

### 1. Smart Importers

All importers follow the same flow: drag file onto canvas → VTT reads format → builds the scene.

#### Dungeon Scrawl / SVG maps

Dungeon Scrawl exports clean SVGs with `<path>` elements for walls and rooms.

```js
// svg-importer.js
function parseDungeonScrawlSVG(svgText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(svgText, 'image/svg+xml')
  const paths = doc.querySelectorAll('path[class*="wall"]')
  
  return paths.map(path => {
    const d = path.getAttribute('d')
    return svgPathToSegments(d) // converts SVG path commands to [x1,y1,x2,y2] wall segments
  })
}
```

The output is an array of line segments that get written to the `WallLayer` as PixiJS `Graphics` lines and stored in IndexedDB.

#### Watabou / JSON maps

Watabou's generators export JSON with named regions and connection graphs. Map the coordinates to PixiJS sprites and infer wall segments from the room boundary polygons.

#### For raw `.jpg/.png` maps — Edge Detection

This is for maps that have no metadata at all.

1. Draw the uploaded image to an offscreen `<canvas>`
2. Read pixel data via `ctx.getImageData()`
3. Run a Sobel filter (~50 lines of JS) to find high-contrast edges
4. Threshold the output to get binary wall/not-wall
5. Trace contours using a simple border-following algorithm
6. Simplify resulting polylines using Ramer-Douglas-Peucker to reduce point count
7. Show GM a preview overlay of detected walls with "Accept / Edit / Redo" options

Expected result: catches 70–80% of walls on clean dungeon maps. The GM manually adds the remaining 20% with the wall-drawing tool.

### 2. PDF Overlay System

```
GM uploads PDF
  → PDF.js renders each page to a <canvas>
  → Canvas displayed as the map layer
  → GM enters "Zone Drawing" mode
  → GM drags to draw a rectangle over a stat field (e.g., the "HP" box on the sheet)
  → A popup asks: "What is this field?" + "Formula when clicked?"
  → Zone saved: { field: "hp", rect: {x,y,w,h}, formula: "@{hp}" }
```

When any player clicks inside a zone rect, it fires the formula. This lets any custom PDF sheet work as a functional character sheet without rebuilding it in HTML.

### 3. Text-to-Token Parser

The GM pastes a block of text (a monster stat block, a wiki entry, anything). The parser tries to extract stats.

**Regex pass first (fast, no cost):**

```js
const patterns = {
  name:    /^(.+?)\n/,
  hp:      /Hit Points[\s:]+(\d+)/i,
  ac:      /Armor Class[\s:]+(\d+)/i,
  str:     /STR\s+(\d+)/i,
  dex:     /DEX\s+(\d+)/i,
  speed:   /Speed[\s:]+(\d+)/i,
  attacks: /(\w[\w\s]+)\.\s*Melee Weapon Attack.*?(\dd\d[\s+\d]*)/gi,
}
```

If the regex pass extracts at least `hp` and `ac`, it creates the entity and drops a token. If the parse fails or returns too little data, pass it to an LLM API (Anthropic API call) with:

```
"Extract this monster's stats as JSON: { name, hp, ac, str, dex, con, int, wis, cha, attacks: [{name, formula}] }. Respond ONLY with JSON."
```

Parse the JSON response and build the entity from it.

**Phase 3 Milestone:** GM drags a Dungeon Scrawl SVG onto the canvas. Walls auto-generate. They paste a goblin stat block. A token appears with correct HP and a clickable attack macro.

---

## Phase 4: Logic Engine
**Goal: The VTT can run any game system without hardcoding any rules.**

### 1. Abstract Formula Parser (the core brain)

This evaluates strings like `"1d20 + @{str_mod}"` against a context object.

```js
// formula-engine.js

function evaluate(formula, context) {
  // Step 1: resolve @{variable} references against context
  const resolved = formula.replace(/@\{([\w.]+)\}/g, (_, path) => {
    return getPath(context, path) ?? 0
  })
  // "1d20 + 4"

  // Step 2: roll any dice notation
  const withRolls = resolved.replace(/(\d+)d(\d+)/gi, (_, qty, sides) => {
    return rollDice(parseInt(qty), parseInt(sides))
  })
  // "13 + 4"

  // Step 3: evaluate the resulting arithmetic expression
  // Use mathjs or a small AST evaluator
  return math.evaluate(withRolls)
  // 17
}
```

Context is always the attacking entity's components merged with optional target info:
```js
const context = {
  str_mod: 4, dex_mod: 2, hp: 45,
  target: { ac: 14, hp: 20 }
}
```

### 2. Effect Resolution

After evaluation, if the action has a `payload`, resolve it:

```js
// action definition (stored in entity)
{
  "label": "Longsword",
  "formula": "1d20 + @{str_mod}",
  "hit_condition": ">= @{target.ac}",
  "on_hit": { "action": "modify", "target": "hp", "value": "-1d8 - @{str_mod}" }
}

// engine flow
const attackRoll = evaluate("1d20 + @{str_mod}", ctx)
const hitThreshold = evaluate("@{target.ac}", ctx)

if (attackRoll >= hitThreshold) {
  const damage = evaluate("1d8 + @{str_mod}", ctx)
  applyEffect(targetEntity, { field: "hp", delta: -damage })
}
```

`applyEffect` writes to the entity via EntityStore, which broadcasts through Yjs.

### 3. Block-Based Sheet Builder

A drag-and-drop form builder for GMs creating custom system sheets.

**Available blocks:**

| Block | What it does |
|---|---|
| `StatBox` | Displays a number. Label = whatever. Links to a stat field. |
| `ResourceBar` | HP bar, Mana bar, Sanity bar — any capped resource. |
| `DiceButton` | A button that fires a formula. Label = "Roll Persuasion". |
| `ToggleBox` | Checkbox for binary states (exhausted, prone, concentrating). |
| `TextNote` | Flavor text, notes, no mechanics. |
| `ListBlock` | An expandable list (inventory, spell list, conditions). |

Each block has a `Properties` panel: set the label, link it to a field name, set a formula.

Sheet layout is stored as JSON:
```json
{
  "template_id": "custom_rpg_v1",
  "blocks": [
    { "type": "StatBox", "label": "Hacking", "field": "hacking", "x": 0, "y": 0 },
    { "type": "ResourceBar", "label": "Sanity", "field": "sanity", "max_field": "max_sanity" },
    { "type": "DiceButton", "label": "Roll Hacking", "formula": "1d100 - @{hacking}" }
  ]
}
```

When the GM assigns this template to an entity, the entity's stats are displayed through these blocks. The blocks are Svelte components that read from the entity's component data.

**Phase 4 Milestone:** GM creates a custom "Cyberpunk" sheet with Hacking and Sanity. Runs a roll. Engine evaluates the formula, shows result, applies damage to target's HP — without a single line of D&D-specific code in the engine.

---

## Phase 5: Mobile Companion + Export
**Goal: Players can use phones as controllers.**

### 1. Mobile Web App

A separate, lightweight Svelte build at `/player` route. Same Yjs connection, but this view strips out the map canvas entirely.

Shows only:
- Stat summary (HP, key resources)
- Action buttons (fires the same wheel actions as desktop)
- Inventory list (no drag-and-drop — tap to equip)
- Roll dice button
- Chat

The Mother-May-I prompt shows as a full-screen takeover on mobile too.

Keep the bundle under 100KB. No PixiJS loaded on mobile.

### 2. Campaign Export

The GM can export their entire campaign as a `.vtt` archive (it's just a renamed `.zip`):

```
campaign-name.vtt (zip)
  ├── campaign.json        ← all entities, components, layout
  ├── maps/
  │   ├── dungeon.jpg
  │   └── tavern.png
  ├── assets/
  │   └── token_grog.png
  └── sheets/
      └── custom_rpg_v1.json
```

Import: drag `.vtt` onto the GM home screen. Unpacks into IndexedDB.

---

## Build Order Summary

```
Phase 0  (2–3 weeks)   Project setup, ECS data model, PixiJS canvas, IndexedDB
Phase 1  (3–4 weeks)   Yjs + WebRTC sync, token movement, basic fog of war
Phase 2  (4–5 weeks)   Action wheel, paper doll, Mother-May-I, 3D dice
Phase 3  (4–6 weeks)   SVG importer, edge detection, PDF overlay, text-to-token
Phase 4  (4–6 weeks)   Formula AST engine, effect resolution, sheet builder
Phase 5  (2–3 weeks)   Mobile companion view, export/import
```

Total estimate to feature-complete: **~5–6 months** for a solo developer moving steadily. Phases 0–2 alone give you a working, usable VTT that most beginner groups would be satisfied with.

---

## Biggest Engineering Risks

**1. WebRTC Reliability**
WebRTC connections drop behind corporate firewalls/NAT. Mitigation: add a TURN server fallback (Metered.ca has a generous free tier). Without TURN, some players simply won't connect.

**2. IndexedDB as Primary Database**
Browser storage limits (usually 1–5GB per origin, sometimes less on iOS Safari). Large maps with many assets will hit this. Mitigation: compress images before storing, support external asset URLs, push Export early so GMs don't lose campaigns.

**3. Edge Detection Quality**
Sobel-based wall detection on hand-drawn or stylized maps will fail badly. Don't ship it as "automatic" — ship it as "assisted" with a clear "preview and edit" step so the GM knows they need to verify it.

**4. Formula Parser Edge Cases**
Complex nested formulas like `max(0, 1d6 - @{con_mod})` or conditional expressions will break a naive evaluator quickly. Use `mathjs` as the arithmetic backend and extend it with custom dice functions rather than writing your own math evaluator from scratch.
