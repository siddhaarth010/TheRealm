# REALM — Hearthlight Design System
**Version:** 1.0 | **Status:** Canonical | **Audience:** Design, Engineering, AI design tools

---

## 0. How to use this document

Every visual decision in REALM — color, type, spacing, shadow, motion — is derived from the tokens defined here. If a value isn't in this document, it shouldn't be in the product. When prompting any AI design tool to build a REALM screen, paste the relevant sections of this document as your style context before describing the screen.

The system is named **Hearthlight** after the design's governing mood: a cozy tavern at night, lit by a single fire. Everything in the product should feel like it was made by candlelight, handled by human hands, and slightly worn at the edges — never clinically flat, never generically "dark mode."

---

## 1. Design Philosophy

### 1.1 Core principles

**Warmth over neutrality.** REALM's users are not analysts or developers. They are people who want to feel like the main character of a story. Every surface, color, and motion should serve that aspiration. Neutral grey dark modes are for productivity tools. REALM is a firelit table.

**Density matched to role.** The DM and the player are doing completely different jobs. The DM's screens are dense — a control room with everything visible at once. The player's screens are calm — one character, one map, one big dice button. This contrast is the product's signature and should never be flattened into a uniform density for both views.

**Tactile, not digital.** Cards should look like physical cards. The battle map should look like paper on a table. Dice should tumble like real dice. Resist the urge to make things sleek and frictionless — a little texture and weight is what makes the product feel real.

**One deliberate moment per screen.** Every screen gets exactly one "signature moment" — the character card's ornate border, the dice tray's amber glow on a critical hit, the initiative strip's reorder animation. Everything else is quiet and disciplined. Avoid scattered decoration.

**Automation handles the math; humans handle the story.** The interface should make the accounting invisible so the storytelling takes center stage. Never let tool complexity eclipse narrative flow.

### 1.2 What this is not

- ❌ Not a generic dark-mode SaaS dashboard
- ❌ Not a near-black background with one bright neon accent
- ❌ Not a uniform grid of identical rounded-rectangle cards
- ❌ Not gradient-mesh or glassmorphism as a primary surface treatment
- ❌ Not a spreadsheet with character data
- ❌ Not Roll20 (cluttered toolbars, grey everything, 2012-era UI)

---

## 2. Brand Voice

Write as a knowledgeable friend at the table, not a product manager or a dungeon rules lawyer.

| Situation | Write this | Not this |
|-----------|-----------|----------|
| Onboarding | "Think of the DM as the narrator. We'll guide you step by step." | "Initialize your Dungeon Master configuration." |
| Empty state | "No sessions yet. Schedule your first one and the story begins here." | "No sessions found." |
| Error | "Couldn't save your changes — check your connection and try again." | "Error 422: Unprocessable Entity." |
| Feature label | "Roll dice" | "Execute dice resolution module" |
| Tooltip | "AC — how hard you are to hit. Higher is better." | "Armor Class (AC): A derived stat representing..." |

Rules: sentence case everywhere. Active voice. Name things by what the user controls, not what the system does. Never use "unlock," "supercharge," "level up your experience," or any gaming metaphor in UI chrome — save metaphor for actual game content.

---

## 3. Color System

### 3.1 Surface palette

The surface system uses five layers. Each layer is progressively lighter but all remain visibly warm brown-black — never neutral grey.

| Token | Hex | Usage |
|-------|-----|-------|
| `surface-base` | `#17130E` | True background. The "floor" of the app. Applied to `<body>` and full-bleed page backgrounds. |
| `surface-0` | `#1E1912` | Primary content background. Main panel backgrounds, sidebar fills. |
| `surface-1` | `#252015` | Card surfaces. The default resting surface for any card or panel. |
| `surface-2` | `#2D2718` | Elevated cards. Cards that sit on top of `surface-1` — nested content, hover states. |
| `surface-3` | `#352E1C` | Modal and overlay backgrounds. Drawers, dialogs, floating panels. |
| `surface-glass` | `rgba(37, 32, 21, 0.82)` | Glassmorphism panels only. DM notes panel, NPC quick-access drawer, contextual tooltips. Use `backdrop-filter: blur(12px)` alongside. Never use as a primary surface. |

### 3.2 Text palette

| Token | Hex | Usage |
|-------|-----|-------|
| `text-primary` | `#F0E8D8` | Body copy, labels, card headings. Default for all readable text. |
| `text-secondary` | `#B8A88A` | Supporting text, metadata, subtitles, placeholder text. |
| `text-tertiary` | `#7A6A58` | Captions, disabled-adjacent context, decorative labels. |
| `text-disabled` | `#4A4035` | Text on disabled elements. Meets no contrast requirement — pair with a "disabled" visual state. |
| `text-on-amber` | `#1A1208` | Text placed directly on amber/gold interactive elements. Near-black warm. |
| `text-link` | `#D4952A` | Inline hyperlinks. Underlined on hover. |

### 3.3 Primary accent — Amber Gold

The single primary interactive color. Used for primary buttons, active states, focus rings, links, and the single glow that marks critical moments (critical hits, character reveal, session start).

| Token | Hex | Usage |
|-------|-----|-------|
| `amber-100` | `#FDF3E0` | Very light amber for inverse text or illustration tinting |
| `amber-300` | `#F0C060` | Lighter tint — use for hover states on amber elements |
| `amber-500` | `#D4952A` | **Primary amber.** Buttons, active nav, focus rings, interactive highlights |
| `amber-700` | `#A8711A` | Pressed state on amber buttons, accent borders |
| `amber-900` | `#6B430A` | Dark amber for subtle decorative details, dividers |
| `amber-glow` | `rgba(212, 149, 42, 0.25)` | Soft glow behind dice on crits, character card reveal, session start |
| `amber-glow-strong` | `rgba(212, 149, 42, 0.50)` | Stronger glow for critical-hit moment — use briefly and sparingly |

### 3.4 Jewel tones — class and element theming

These three colors appear only on small details: class badges, token borders, condition chips, stat bars. Never as a large fill or background color. Each is assigned to a cluster of D&D 5e classes for thematic consistency.

| Token | Hex | Class cluster | Use on |
|-------|-----|--------------|--------|
| `jewel-emerald` | `#3A6E4F` | Druid, Ranger, Barbarian | Class badge background, stat bar fill, token ring |
| `jewel-sapphire` | `#2F5490` | Wizard, Sorcerer, Artificer | Class badge background, spell slot pips, token ring |
| `jewel-ruby` | `#8A2D3C` | Fighter, Paladin, Blood Hunter | Class badge background, HP bar at low health, token ring |
| `jewel-amethyst` | `#5E3575` | Warlock, Bard, Monk | Class badge background, resource counter, token ring |
| `jewel-onyx` | `#303240` | Rogue, Ranger (shadow) | Class badge background, stealth/hide state, token ring |

Jewel-tone usage rules:
- Badge background opacity: 100% jewel color, text is `text-primary`
- Token ring: 2px solid jewel color, no fill
- Stat bar fill: 70% opacity jewel color on `surface-1` background
- If a class doesn't map obviously, default to `jewel-sapphire`

### 3.5 Semantic colors

| Token | Hex | Usage |
|-------|-----|-------|
| `semantic-success` | `#4A8C5C` | Successful actions, HP full indicator, confirmed events |
| `semantic-warning` | `#C88A2A` | Caution states, HP mid-range (30–60%), scheduled reminders |
| `semantic-danger` | `#A03040` | Destructive actions, HP critical (<30%), error states |
| `semantic-info` | `#3A6080` | Informational callouts, rules tooltips, neutral notifications |

**Rule:** semantic colors are never used alone. Every semantic state must also communicate through an icon, label, or shape change. Color-blind users must receive the same information.

### 3.6 HP bar color ramp

HP bars shift across three states based on percentage. The bar always shows a numerical value alongside the color.

| HP % | Fill color | Meaning |
|------|-----------|---------|
| 61–100% | `semantic-success` | Healthy |
| 31–60% | `semantic-warning` | Bloodied |
| 1–30% | `semantic-danger` | Critical |
| 0% | `text-disabled` + skull icon | Down/Dead |

---

## 4. Typography

### 4.1 Typefaces

REALM uses three typefaces in strictly defined roles. Never substitute one for another or use a typeface outside its role.

**Fraunces** — Display & Headline
The personality font. Used for character names, campaign titles, section headers, and any text that should feel like it was set by a bookmaker in a fantasy world. Use the "Optical" axis at smaller sizes (below 24px) for better legibility. Bold (700) and Semibold (600) weights only. Italics permitted on flavor text and pull-quotes only.

**Outfit** — UI & Body
The workhorse. All interface labels, navigation, body copy, tooltips, buttons, form fields, and descriptive text. Quiet and readable. Regular (400) and Medium (500) weights for most use; SemiBold (600) only for emphasis within body text. Never use in headings where Fraunces is available.

**Space Mono** — Data & Numbers
Anything that is a game number: HP, AC, dice results, spell slot counts, CR values, ability scores, initiative order, XP values. The monospace rendering makes game numbers look like game numbers rather than prose. Bold (700) for primary values (the roll total, current HP), Regular (400) for supporting values (modifier, max HP).

### 4.2 Type scale

All sizes in px. Line heights ensure comfortable reading at each size. Do not use intermediate sizes outside this scale.

| Token | Size | Line height | Typeface | Weight | Usage |
|-------|------|-------------|----------|--------|-------|
| `display-2xl` | 56px | 64px | Fraunces | 700 | Campaign title on Hub hero, landing page headline |
| `display-xl` | 44px | 52px | Fraunces | 700 | Character name on card reveal |
| `display-lg` | 36px | 44px | Fraunces | 700 | Page-level section headings |
| `display-md` | 28px | 36px | Fraunces | 600 | Panel headings, card titles for large cards |
| `display-sm` | 22px | 30px | Fraunces | 600 | Sub-section headings, NPC names, map pin labels |
| `body-xl` | 20px | 32px | Outfit | 400 | Lead paragraph, feature description cards |
| `body-lg` | 18px | 28px | Outfit | 400 | Primary body copy, rules text |
| `body-md` | 16px | 24px | Outfit | 400 | Secondary body copy, form labels, chat messages |
| `body-sm` | 14px | 20px | Outfit | 400 | Captions, metadata, timestamps, helper text |
| `body-xs` | 12px | 16px | Outfit | 500 | Badges, condition chips, map pin icon labels |
| `data-xl` | 40px | 48px | Space Mono | 700 | Primary dice result (the big roll number) |
| `data-lg` | 28px | 36px | Space Mono | 700 | HP current value on character sheet header |
| `data-md` | 20px | 28px | Space Mono | 500 | Ability scores, AC badge, initiative numbers |
| `data-sm` | 16px | 24px | Space Mono | 500 | Supporting numbers (modifier display, max HP) |
| `data-xs` | 13px | 20px | Space Mono | 400 | Stat grid detail values, CR decimals |

### 4.3 Typography rules

- Minimum body text: 16px (`body-md`) everywhere. No exceptions for supplementary text — use `body-sm` at 14px for metadata only.
- Fraunces is used with restraint. No more than two Fraunces styles on a single screen. If a screen already has a `display-xl` heading, sub-sections use `display-sm` not `display-md`.
- Data values never appear in Outfit or Fraunces. If a number represents a game mechanic, it's in Space Mono.
- Letter-spacing: Outfit labels at `body-xs` may use `letter-spacing: 0.06em` for a small-caps treatment on category labels. No other letter-spacing adjustments.
- Text is never centered in body copy or lists. Center-aligned text is permitted only for character card names, large data values, and empty-state headlines.

---

## 5. Spacing System

All spacing is derived from a 4px base unit. Use only these values.

| Token | Value | Common usage |
|-------|-------|--------------|
| `space-1` | 4px | Icon-to-label gap, inline padding for smallest chips |
| `space-2` | 8px | Internal chip padding, tight list gaps |
| `space-3` | 12px | Default gap between sibling labels, icon padding in buttons |
| `space-4` | 16px | Default card internal padding (compact), list item height |
| `space-5` | 20px | Button horizontal padding, form field internal padding |
| `space-6` | 24px | Standard card internal padding, gap between card-row items |
| `space-8` | 32px | Section internal spacing, gap between major UI blocks |
| `space-10` | 40px | Panel padding, gap between page sections (short) |
| `space-12` | 48px | Gap between major page sections |
| `space-16` | 64px | Large section gaps on landing page |
| `space-20` | 80px | Hero section vertical padding |
| `space-24` | 96px | Between major landing page blocks |
| `space-32` | 128px | Hero section top padding |

---

## 6. Shape & Border Radius

Radius values are deliberately varied by component type to reinforce that different cards hold different things. Avoid making every surface share the same radius.

| Token | Value | Used on |
|-------|-------|---------|
| `radius-sharp` | 4px | Inline code, stat badge, condition chip, die face corners |
| `radius-sm` | 8px | Buttons, input fields, small functional cards, tooltip corners |
| `radius-md` | 12px | Standard functional cards, panel sections, dropdowns |
| `radius-lg` | 16px | Major content panels, modal containers, initiative strip |
| `radius-xl` | 24px | Character card, NPC portrait card, campaign hub banner |
| `radius-full` | 9999px | Avatar chips, HP bar fill, toggle pill, map pin dot |

**Character card exception:** The character card does not use a standard radius. It uses an ornate SVG or CSS border frame with decorative corner flourishes — tarot-style. The inner content area uses `radius-xl` but the outer border is not rounded rectangles — it is a custom illustrated frame. See Section 11.3.

---

## 7. Shadows & Elevation

Shadows are always warm-tinted (slightly amber-brown, not neutral grey) to stay consistent with the surface palette.

| Token | Value | Used on |
|-------|-------|---------|
| `shadow-sm` | `0 1px 3px rgba(10, 8, 4, 0.45)` | Subtle lift on interactive inline elements |
| `shadow-md` | `0 4px 12px rgba(10, 8, 4, 0.55)` | Standard card elevation above `surface-0` |
| `shadow-lg` | `0 8px 24px rgba(10, 8, 4, 0.65)` | Elevated panels, popovers, opened dropdowns |
| `shadow-xl` | `0 16px 48px rgba(10, 8, 4, 0.75)` | Modals, full-screen drawers |
| `shadow-token` | `0 3px 8px rgba(10, 8, 4, 0.8)` | Map tokens — heavier because they float above a map image |
| `glow-amber` | `0 0 16px rgba(212, 149, 42, 0.28)` | Hovered amber buttons, active nav items, selected tokens |
| `glow-amber-strong` | `0 0 32px rgba(212, 149, 42, 0.55)` | Critical hit moment on dice, character card reveal — brief animation only |
| `glow-crit` | `0 0 40px rgba(212, 149, 42, 0.70), 0 0 80px rgba(212, 149, 42, 0.30)` | The critical hit flash — applied for 600ms then fades. Only on dice result display. |

Elevation rules:
- Components that sit above the map canvas (`surface-base`) use `shadow-token`
- Floating panels that overlay content (DM notes, NPC drawer) use `shadow-xl` + `surface-glass`
- Regular cards on a page use `shadow-md`
- Never stack two `shadow-xl` elements — a modal over a panel creates depth confusion

---

## 8. Texture & Material System

Texture is what separates Hearthlight from a generic dark mode. Apply texture at the CSS level (SVG noise filter, background-image with a noise asset, or CSS `filter`) — never bake texture into component screenshots.

| Surface | Texture treatment |
|---------|-------------------|
| `surface-base` / `surface-0` | Subtle film grain at 2.5% opacity. Use an SVG `feTurbulence` filter or a tiled PNG noise overlay at `opacity: 0.025`. |
| `surface-1` (standard card) | Very faint linen weave texture at 4% opacity. Gives cards the feeling of physical card stock. |
| Character card specifically | Light parchment paper texture at 8–10% opacity. Worn edge effect using a radial gradient darkening the card corners slightly. |
| Map canvas | Aged paper / vellum texture at 6% opacity. The grid lines are `rgba(240, 232, 216, 0.15)` on top of this. |
| DM notes panel | No additional texture — the glassmorphism blur provides material character. |

Texture implementation note: textures must not degrade text legibility. Run WCAG AA contrast checks against the textured surface value, not the flat hex. Assume the texture adds approximately 3–5% effective luminance noise.

---

## 9. Motion & Animation

Motion in REALM is used to reinforce the physical/tactile feeling of the product. It is never decorative. Every animation serves one of: feedback (you did something), reveal (something changed), or delight (a signature moment).

### 9.1 Duration tokens

| Token | Value | Used for |
|-------|-------|----------|
| `duration-instant` | 80ms | Hover color changes, focus rings appearing |
| `duration-fast` | 150ms | Button press, chip toggle, checkbox check |
| `duration-default` | 250ms | Panel state changes, dropdown open/close, card expand |
| `duration-slow` | 400ms | Sidebar open/close, modal appear, page transition |
| `duration-story` | 600ms | Character card reveal, session start animation |
| `duration-dice` | 800ms–1200ms | 3D dice tumble — variable per roll for natural feel |

### 9.2 Easing tokens

| Token | Value | Used for |
|-------|-------|----------|
| `ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | General state changes |
| `ease-enter` | `cubic-bezier(0.0, 0, 0.2, 1)` | Things appearing / opening |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Things disappearing / closing |
| `ease-spring` | `cubic-bezier(0.175, 0.885, 0.32, 1.275)` | Dice bounce, character card flip, token snap-to-grid |
| `ease-linear` | `linear` | Timer countdowns, progress bar fills |

### 9.3 Signature animation moments

These are the moments the product is remembered by. Invest engineering time here disproportionately.

**Critical hit glow** — when a dice roll is a natural 20:
1. Dice result number appears in `data-xl` Space Mono, amber
2. `glow-crit` shadow fires at 0ms, full opacity
3. From 0–300ms: number scales from 100% to 115% using `ease-spring`
4. From 300–900ms: `glow-crit` fades to zero
5. A brief warm-light flash spreads across the dice tray background (amber overlay, 8% opacity, fading over 500ms)

**Character card reveal** — end of character creation quiz:
1. The left pane (quiz choices) slides out left using `ease-exit` / `duration-slow`
2. The character card scales in from 90% to 100%, opacity 0 to 1, over `duration-story` using `ease-enter`
3. `glow-amber` pulses once gently behind the card
4. The ornate border draws in using a CSS stroke animation over 400ms

**Dice tumble** — every roll:
1. 3D dice rendered via Three.js (or equivalent WebGL), physics simulation
2. Tumble duration: randomized between `duration-dice` min/max for each roll so no two rolls feel identical
3. On land: camera pulls slightly toward the top face, snap to face using `ease-spring`
4. Result number fades in below the tray as the dice settles

**Session start** — DM taps "Begin Session":
1. All present players' portrait chips animate in one by one with a 60ms stagger, using `ease-spring`
2. The session timer starts counting with a subtle amber pulse on the first tick
3. The map canvas fades from `surface-0` to the uploaded image with fog-of-war applied — `duration-slow`

### 9.4 Reduced motion

All animations must respect `prefers-reduced-motion: reduce`. When reduced motion is active:
- Durations collapse to `duration-instant`
- Scale/slide transforms are removed; opacity changes only
- The dice tumble becomes a 2D CSS flip showing the result face directly
- The `glow-crit` shadow appears instantly rather than pulsing

---

## 10. Layout System

### 10.1 Grid

| Token | Value |
|-------|-------|
| `grid-columns` | 12 |
| `grid-gutter` | 24px |
| `grid-margin` | 40px (sides) |
| `max-width-content` | 1440px |
| `max-width-fullbleed` | 100% (landing page hero, map canvas only) |

### 10.2 Fixed panel widths

These widths are used consistently across the app and should not vary screen to screen.

| Element | Width | Notes |
|---------|-------|-------|
| Left navigation rail (collapsed) | 64px | Icon only — no labels. Used during live session. |
| Left navigation rail (expanded) | 240px | Icon + label. Used everywhere except live session. |
| Right DM panel (notes / NPCs) | 320px | Fixed. Collapsible to 0 via toggle. |
| Right player panel (character reference) | 280px | Fixed. Collapsible on smaller desktop windows. |
| Modal max width | 600px | Center of screen, with scrim behind |
| Floating tooltip / popover max width | 280px | Appears on hover or tap of `?` icons and game terms |

### 10.3 View asymmetry (critical)

The distinction between Player view and DM view is a core product behavior, not a visual preference. These are the rules:

| Attribute | Player screens | DM screens |
|-----------|---------------|------------|
| Navigation | Minimal tab-style nav at top | Full left rail with all campaign tools |
| Information density | Low — one primary content area at a time | High — multiple panels visible simultaneously |
| Typography | Larger display text, generous whitespace | Tighter body text, compact data labels |
| Right panel | Character quick-reference (collapsible) | NPCs, private notes, event log |
| Map controls | View only — pan, zoom, see own token | Full edit — fog reveal, token placement, grid control |
| Initiative strip | Visible, read-only | Visible, interactive (reorder, add/remove, damage) |

---

## 11. Component Patterns

### 11.1 Buttons

All buttons have a minimum height of 44px and minimum width of 88px to meet tap target requirements even on smaller desktop windows.

| Variant | Background | Text | Border | Hover | Use for |
|---------|-----------|------|--------|-------|---------|
| **Primary** | `amber-500` | `text-on-amber` | None | bg → `amber-300`, `glow-amber` | Main CTA per screen, one per view |
| **Secondary** | `surface-2` | `text-primary` | 1px `amber-700` | bg → `surface-3` | Supportive actions alongside primary |
| **Ghost** | Transparent | `amber-500` | 1px `amber-700` | bg → `rgba(212,149,42,0.1)` | Tertiary actions, less prominent |
| **Danger** | `surface-2` | `semantic-danger` | 1px `semantic-danger` | bg → `rgba(160,48,64,0.15)` | Destructive actions (archive, delete, remove player) |
| **Icon only** | `surface-2` | — | None | bg → `surface-3` | Toolbar actions, compact control panels |
| **Disabled** (all variants) | `surface-1` | `text-disabled` | None | No change | Any unavailable action |

Button border radius: `radius-sm` (8px). Button font: `body-md` Outfit Medium (500). Icon buttons: 44×44px, icon centered at 20px.

### 11.2 Input fields

| State | Background | Border | Text |
|-------|-----------|--------|------|
| Default | `surface-1` | 1px `rgba(240,232,216,0.15)` | `text-primary` |
| Focused | `surface-2` | 1px `amber-500` + `glow-amber` | `text-primary` |
| Filled | `surface-2` | 1px `rgba(240,232,216,0.25)` | `text-primary` |
| Error | `surface-1` | 1px `semantic-danger` | `text-primary` |
| Disabled | `surface-0` | 1px `rgba(240,232,216,0.08)` | `text-disabled` |

Input radius: `radius-sm`. Label sits above the field in `body-sm` Outfit, `text-secondary`. Placeholder text in `text-tertiary`. Helper/error text below the field in `body-xs`.

**Number inputs for game stats** (HP, ability scores): use `data-sm` Space Mono inside the field. Add +/− stepper buttons as icon-only controls flanking the field.

**Search inputs**: prefix with a magnifying glass icon (20px, `text-tertiary`). On focus, icon color transitions to `amber-500` over `duration-instant`.

### 11.3 Cards

Cards are the primary content surfaces. There are four distinct card archetypes — they must not look identical.

---

**Functional Card** — the default. Most lists, panels, and data containers.
```
background:   surface-1
border:       1px solid rgba(240, 232, 216, 0.10)
border-radius: radius-md (12px)
shadow:       shadow-md
padding:      space-6 (24px)
texture:      linen weave at 4% opacity
```

**Character Card** — the product's signature component. Used on the creation result screen, campaign roster, and character sharing.
```
background:   surface-1 with parchment texture at 8%
border:       Ornate SVG frame — decorative corner flourishes at each 
              corner, thin double-rule along each edge. Frame color: amber-900 
              with amber-500 highlights on the flourish tips. Not a CSS 
              border-radius rectangle.
shadow:       shadow-xl
padding:      space-8 (32px) inside the frame inset
dimensions:   Fixed aspect ratio 2:3 (portrait orientation, like a tarot card)
corner worn:  Radial gradient darkening at each corner, 20% opacity
```

**NPC / Archetype Card** — used in compendium and quick-access panel.
```
background:   surface-2
border:       1px solid rgba(212, 149, 42, 0.20) (faint amber, warmer than functional card)
border-radius: radius-xl (24px) on portrait, radius-md (12px) on content section
shadow:       shadow-md
layout:       Portrait image occupying top 45% of card, content section below
```

**Rules / Reference Card** — used in rules reference, tooltip popovers, combat action cards.
```
background:   surface-1
border:       Left border only: 3px solid amber-700 (left-border callout style)
border-radius: radius-sm (8px)
shadow:       shadow-sm
padding:      space-4 left (20px from border), space-4 top/bottom, space-4 right
texture:      None — rules text needs maximum legibility
```

**Session Recap Cliffhanger Card** — one per session recap, used for the cliffhanger callout.
```
background:   surface-2
border:       1px solid amber-500 (full border, slightly glowing)
border-radius: radius-md
shadow:       shadow-md + glow-amber (gentle, always-on for this component)
header:       Small wax-seal SVG stamp in amber-900/amber-500 in upper-right corner
```

### 11.4 Badges and chips

| Type | Background | Text | Border | Radius |
|------|-----------|------|--------|--------|
| **Class badge** | Jewel tone (mapped to class) at 100% | `text-primary` | None | `radius-sharp` (4px) |
| **Rarity badge** | Varies by rarity (see below) | `text-primary` | None | `radius-sharp` |
| **Condition chip** | `surface-3` | `text-secondary` | 1px `rgba(240,232,216,0.2)` | `radius-full` |
| **Action cost badge** | `surface-2` | `text-secondary` | None | `radius-sharp` |
| **Homebrew badge** | `amber-900` | `amber-300` | 1px `amber-700` | `radius-sharp` |
| **Session number chip** | Transparent | `text-tertiary` | 1px `rgba(240,232,216,0.15)` | `radius-full` |

Rarity badge colors (item rarity system):
| Rarity | Background | Text |
|--------|-----------|------|
| Common | `rgba(120,110,90,0.4)` | `text-secondary` |
| Uncommon | `rgba(58,110,79,0.5)` | `#7ECC9A` |
| Rare | `rgba(47,84,144,0.5)` | `#8AAEED` |
| Very Rare | `rgba(94,53,117,0.5)` | `#C49AE0` |
| Legendary | `rgba(168,113,26,0.5)` | `amber-300` |
| Artifact | `rgba(160,48,64,0.5)` | `#D98090` |

### 11.5 Navigation

**Left navigation rail (expanded, 240px)**
```
background:     surface-0
border-right:   1px solid rgba(240, 232, 216, 0.08)
items:          48px tall, icon (24px) + label body-md Outfit
active item:    background surface-2, amber-500 left border 3px, text amber-500
hover item:     background surface-1, text text-primary
inactive item:  text text-secondary
separator:      1px horizontal rule rgba(240,232,216,0.08), space-4 vertical margin
```

**Left navigation rail (collapsed, 64px)**
```
Same as above but labels hidden, icon centered, tooltip on hover (popover)
Active item: amber-500 left border 3px, icon color amber-500
```

### 11.6 Initiative strip

The initiative strip runs horizontally across the top of the live session screen (full width minus nav rail).

```
height:         72px
background:     surface-3
border-bottom:  1px solid rgba(240, 232, 216, 0.10)
item width:     64px per slot, scrollable horizontally if >12 entries
active slot:    background amber-500 at 15% opacity, top border 3px amber-500
item contents:  Portrait (32px circle), name in body-xs below, HP bar below that
HP bar:         Full width of slot, 4px tall, semantic color ramp
dead slot:      Portrait greyed, skull icon overlay, opacity 40%
reorder:        Drag-to-reorder (DM only), shows drag handle icon on hover
```

### 11.7 HP bar

```
track background:  surface-0
track height:      8px (standard) / 4px (initiative strip) / 16px (character sheet header)
track radius:      radius-full
fill color:        semantic color ramp (Section 3.6)
fill transition:   width change over duration-default, ease-standard
value display:     "current / max" in data-sm Space Mono, right of bar
```

### 11.8 Dice tray

The dice tray is a raised rectangular surface in the lower section of the player view and within the DM panel.

```
background:     surface-3 with linen texture at 6%
border:         1px solid rgba(240, 232, 216, 0.15)
border-radius:  radius-lg (16px)
shadow:         shadow-lg (inset from surrounding surface)
inner canvas:   WebGL canvas for 3D dice physics
result display: data-xl Space Mono, amber-500, centered below canvas
modifier line:  data-sm Space Mono, text-secondary: "Roll: 15  +3 STR  =  18 to hit"
```

Critical hit state additions:
- Result number color shifts to `amber-300`
- `glow-crit` shadow applied to result number
- "CRITICAL HIT" label appears in `body-xs` Outfit, `amber-500`, letter-spacing 0.1em, above the result

### 11.9 Map token

```
base shape:       Circle, diameter 48px (1 grid square at default zoom)
portrait fill:    Character or NPC portrait cropped to circle
ring:             3px solid jewel tone (mapped to class/faction)
shadow:           shadow-token
active turn:      Ring pulses — opacity 100% → 60% → 100%, duration-slow loop
selected:         Ring color shifts to amber-500, glow-amber around ring
dead:             Greyscale portrait, ring color text-disabled, opacity 50%
large creatures:  2x2 grid squares (96px), 3x3 (144px) per creature size rules
```

### 11.10 Map pin

```
shape:          Teardrop SVG (pointed down, flat circular top)
size:           32px × 40px at default map zoom
default fill:   surface-3 with category icon (20px) centered in circular top
border:         1.5px amber-700
icon:           Category-specific (city: towers, dungeon: door, forest: tree, custom: star)
revealed state: Fully visible to players
hidden state:   Visible to DM only — shown at 60% opacity with a small eye-slash icon
hover:          Scale to 110%, show name tooltip (popover above)
active/selected: amber-500 fill, glow-amber
```

### 11.11 Tooltip / popover (rules lookup)

```
background:     surface-glass (backdrop-filter blur)
border:         1px solid rgba(240, 232, 216, 0.20)
border-radius:  radius-sm (8px)
shadow:         shadow-lg
max-width:      280px
padding:        space-4 (16px)
header:         body-sm Outfit Medium, text-primary
body:           body-sm Outfit Regular, text-secondary
left border:    3px amber-900 (rules reference callout treatment)
appear:         opacity 0→1 + translateY(4px→0) over duration-fast, ease-enter
dismiss:        opacity 1→0 over duration-instant
```

---

## 12. Iconography

### 12.1 Style

REALM uses a **hand-inked / woodcut** icon style throughout. This is the single most important thing that separates the product from generic AI-generated dark interfaces, which almost universally use thin geometric line icons (Feather, Heroicons, Lucide, etc.).

Characteristics:
- Slightly variable stroke weight — thicker in corners, thinner at tips. Not perfectly uniform.
- Visible ink texture or slight roughness on strokes (SVG path variation, not filter effects).
- Closed forms favored over open wireframe forms — icons read as solid objects, not outlines.
- A slight imperfection or hand-drawn quality is correct. Pixel-perfect geometric icons are incorrect.

If sourcing icons, look for: woodcut illustration packs, linocut-style icon sets, hand-drawn fantasy icon libraries. Custom SVGs drawn with a slight ink quality at 24×24px grid.

### 12.2 Icon sizes

| Size | Usage |
|------|-------|
| 16px | Inline text icons, badges |
| 20px | Standard UI icons (nav labels, button icons, chip icons) |
| 24px | Navigation rail icons, card header icons |
| 32px | Empty state illustrations |
| 40px | Decorative section headers |

### 12.3 Icon color

- Default: `text-secondary` (`#B8A88A`)
- Active / hovered alongside amber interactive element: `amber-500`
- Within a jewel-tone badge: `text-primary`
- On dark map surface: `text-primary` at 80% opacity
- Disabled: `text-disabled`

---

## 13. Accessibility Baseline

All REALM screens must meet these standards:

| Requirement | Standard |
|-------------|---------|
| Text contrast (body) | WCAG AA — minimum 4.5:1 ratio against background |
| Text contrast (large text, ≥18px bold or ≥24px regular) | WCAG AA — minimum 3:1 |
| Interactive element contrast | 3:1 against adjacent background |
| Touch / click target size | Minimum 44×44px for all interactive elements |
| Focus indicator | `glow-amber` ring (2px offset, 2px width) on all keyboard-focusable elements |
| Color independence | Every state communicated by color must also communicate via icon, label, or shape |
| Screen reader | All interactive elements have ARIA labels. Dice roll results announced via `aria-live="polite"`. Initiative order navigable via keyboard. |
| Reduced motion | Respect `prefers-reduced-motion: reduce` — see Section 9.4 |

---

## 14. Anti-Patterns — Do Not Do These

These are the most common ways Hearthlight is violated. Review any generated screen against this list before accepting it.

| Anti-pattern | Why it violates Hearthlight | Correct alternative |
|---|---|---|
| Near-black background with a single bright neon or acid-green/blue accent | The single most recognizable "AI-generated design" signature right now | `surface-base` warm brown-black + amber-gold primary + muted jewel trio |
| Uniform grid of identical rounded-rectangle cards | Makes the interface feel generated and interchangeable | Differentiate card types by border treatment, texture intensity, and radius — see Section 11.3 |
| Smooth, textureless dark backgrounds | Reads as generic dark mode | Film grain at 2.5% on all background surfaces — Section 8 |
| Thin geometric line icons (Feather, Heroicons, Lucide) | Generic default set used in thousands of apps | Hand-inked / woodcut icon style — Section 12 |
| Symmetric, dead-center hero layouts | The "AI landing page" template | Asymmetric hero — content left, visual element right, slightly off-axis |
| Using Outfit (the UI font) for display headings | Erases the display/UI contrast that gives Hearthlight its character | Fraunces for all headings, Outfit only for UI chrome and body |
| Gradient-mesh or glassmorphism as the primary background | Aesthetic that peaked around 2021–2022 | Glassmorphism only for `surface-glass` floating panels; grain texture for backgrounds |
| Putting game numbers (HP, dice) in the body typeface | Numbers blend into text, lose game-data feel | Space Mono for all game numeric values, without exception |
| Making DM and player screens the same density | Undermines the core product design principle | DM = dense / multi-panel; Player = calm / single-focus |
| Amber glow on every element | The signature moment loses meaning | `glow-amber` only on: active nav item, hovered primary button, active token, critical hit flash |
| Center-aligned body copy | Hurts readability beyond 2–3 lines | Left-aligned for all body copy, lists, and form content |

---

## 15. Sample Token Reference (Quick Copy)

When prompting an AI design tool, paste this block as the style context:

```
// REALM Hearthlight Design System — Token Reference

// Surfaces
--surface-base:    #17130E
--surface-0:       #1E1912
--surface-1:       #252015
--surface-2:       #2D2718
--surface-3:       #352E1C

// Text
--text-primary:    #F0E8D8
--text-secondary:  #B8A88A
--text-tertiary:   #7A6A58
--text-on-amber:   #1A1208

// Amber (primary accent)
--amber-300:       #F0C060
--amber-500:       #D4952A
--amber-700:       #A8711A
--amber-900:       #6B430A

// Jewel tones
--jewel-emerald:   #3A6E4F
--jewel-sapphire:  #2F5490
--jewel-ruby:      #8A2D3C
--jewel-amethyst:  #5E3575
--jewel-onyx:      #303240

// Semantic
--success:         #4A8C5C
--warning:         #C88A2A
--danger:          #A03040
--info:            #3A6080

// Typefaces
--font-display:    'Fraunces', serif
--font-body:       'Outfit', sans-serif
--font-data:       'Space Mono', monospace

// Spacing base: 4px
// Border radius: sharp 4px / sm 8px / md 12px / lg 16px / xl 24px / full 9999px
// Shadows: warm-tinted (rgba(10, 8, 4, x))
// Textures: 2.5% film grain on backgrounds, 4% linen on cards, 8% parchment on character card
// Icons: hand-inked / woodcut style — NOT thin geometric line icons
```
