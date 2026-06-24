# REALM — Product Requirements Document

**Version:** 1.0  
**Date:** June 16, 2026  
**Status:** Draft — Pending Founder Approval  
**Audience:** Engineering, Design, Product Leadership

---

## 1. EXECUTIVE SUMMARY

### Product Vision

REALM is a unified, mobile-first platform that collapses the entire beginner TTRPG experience — from "I want to try D&D" to "we just finished our first session" — into a single application requiring zero external tools, zero rulebook reading, and zero prior experience. It targets the massive gap between TTRPG cultural enthusiasm (100M+ D&D Beyond accounts, 25% of Americans engaging with RPGs [Research §1.3]) and actual play conversion, which is bottlenecked by cognitive overload, tool fragmentation, and the chronic DM shortage.

REALM's secondary mission is to become the operating system for homebrew Dungeon Masters — replacing the fragmented stack of Notion, Google Docs, Obsidian, and whiteboard notes with a single campaign management suite that makes DMs look better with less effort. By solving both the demand side (new players can't start) and the supply side (DMs burn out from prep), REALM attacks the structural bottleneck that caps the entire TTRPG industry's growth: the ratio of willing Game Masters to willing players.

### Problem Statement

- **Cognitive cliff:** D&D 5e's core rules span ~1,000 pages across three volumes. Even the Starter Set demands 96 pages of reading before play begins. Players who must serve as the "physics engine" experience gameplay paralysis when they don't understand the rules [Research §1.1].
- **Tool fragmentation:** A standard online session requires 4–6 separate apps (Discord + VTT + D&D Beyond + Spotify + PDF rulebook). The cognitive load of managing software frequently eclipses managing the game itself [Research §1.4].
- **DM shortage:** An estimated 60–70% of potential new groups disband because no one will accept the DM role, which demands 2–5 hours of prep per 4-hour session [Research §1.2].

### Solution Summary

- **One-app experience:** Campaign hub, character creation, live session play, maps, dice, chat, rules reference, and session notes — all in a single mobile-first application. No Discord. No Roll20. No tab-switching.
- **Zero-to-session in ≤2 hours:** Guided character creation via personality quiz, structured Session Zero checklist, and a tutorial encounter get a group of complete beginners playing within two hours of signup.
- **Homebrew as a first-class citizen:** Form-based creation of custom races, classes, monsters, items, and spells with rule-based CR estimation and balance guidance — making DM prep feel like filling out a Google Form, not managing a wiki.

### Success Metrics

| Timeframe | Metric | Target |
|-----------|--------|--------|
| **30 days** | Completed signups (DM + ≥2 players in same campaign) | 500 groups |
| **30 days** | % of groups that complete character creation for all members | ≥ 70% |
| **30 days** | % of groups that start at least one live session | ≥ 50% |
| **90 days** | Median time from DM signup → first live session start | ≤ 2 hours |
| **90 days** | Session 2 return rate (groups that play a second session) | ≥ 60% |
| **90 days** | DM Net Promoter Score | ≥ 40 |
| **6 months** | Monthly active campaigns (≥1 session/month) | 2,000 |
| **6 months** | Homebrew items created by DMs | 10,000 |
| **6 months** | Conversion to paid DM tier | ≥ 8% of active DMs |
| **6 months** | 3-session arc completion rate | ≥ 40% of started campaigns |

---

## 2. USER PERSONAS

### Persona 1: Mia — The Curious Normie (Primary)

| Attribute | Detail |
|-----------|--------|
| **Age** | 23 |
| **Background** | Marketing coordinator. Uses Instagram, TikTok, and Discord daily. Owns an iPhone and a Chromebook. |
| **TTRPG Relationship** | Has watched 40+ hours of Dimension 20 and TTRPG TikTok. Has never played. Tried to organize a game with three friends last year — the plan collapsed when nobody could figure out what apps to download or who would DM. |
| **Goals** | Play a fun first session with her friend group without anyone needing to become an expert. Create a character that feels like *her* — not a spreadsheet. Share a cool character card on social media. |
| **Frustrations** | The D&D Starter Set rulebook felt like homework. Roll20 looked like tax software. Nobody in her group will volunteer to DM because it looks terrifying. Every guide assumes she already knows what "AC" means. |
| **Quote** | *"I just want to feel like the main character of a cool story with my friends. Why does that require a 300-page textbook?"* |

**Research validation:** Mia embodies the "Mercer Effect" audience — motivated by character aesthetics, romance, and dramatic beats but intimidated by mechanics and pacing [Research §1.6]. The research confirms new audiences from TikTok are highly motivated but deeply intimidated by mathematics [Research §1.6]. Her group collapse mirrors the 60–70% disband rate cited in community data [Research §1.2].

---

### Persona 2: Raj — The Overburdened Homebrew DM (Secondary)

| Attribute | Detail |
|-----------|--------|
| **Age** | 28 |
| **Background** | Software developer. Runs a weekly homebrew campaign for 4 friends over Discord + Foundry VTT. Owns a desktop PC and an Android phone. Based in Bangalore. |
| **TTRPG Relationship** | Has DMed for 3 years. Runs an original world he's built across Notion (lore), Google Docs (session notes), Obsidian (NPC database), Dungeondraft (maps), and Foundry (VTT). Spends 4–6 hours prepping each 3-hour session. |
| **Goals** | Consolidate his entire campaign into one tool. Reduce prep time to under 2 hours. Make his players think he's an even better DM. Stop debugging Foundry modules at midnight. |
| **Frustrations** | Foundry breaks every time a module updates. His Notion database is 200+ pages and unsearchable during live play. His players can't access Foundry on their phones. Converting a Dungeondraft map to Foundry walls takes 45 minutes per map. Regional pricing means every D&D Beyond book costs him a week's discretionary budget. |
| **Quote** | *"I spend more time fighting my tools than telling my story. I love building worlds — I hate managing databases."* |

**Research validation:** Raj's workflow matches the fragmented homebrew creator pipeline documented in §3.1 — drafting in text editors, sourcing art, formatting in separate tools, then manually converting to VTT assets [Research §3.1, §3.6]. His Foundry frustrations (module breakage, port-forwarding, steep learning curve) are the platform's most-cited weaknesses [Research §2.1]. The regional pricing pain is validated by community complaints about D&D Beyond's USD-only pricing in non-Western markets [Research §5.6].

---

### Persona 3: Jake — The Experienced Player (Tertiary)

| Attribute | Detail |
|-----------|--------|
| **Age** | 31 |
| **Background** | High school teacher. Plays in two weekly campaigns — one in-person, one online. Owns a laptop, an iPad, and an iPhone. |
| **TTRPG Relationship** | Has played D&D for 6 years. Knows the rules cold. Uses D&D Beyond for character sheets and Roll20 for online games. Occasionally DMs one-shots for friends. |
| **Goals** | A character sheet that works beautifully on his phone at the physical table. Faster combat pacing in online sessions. A single place to track his characters across multiple campaigns. Smooth in-app dice rolling with satisfying feedback. |
| **Frustrations** | Roll20's UI is slow and ugly. D&D Beyond's mobile app desyncs constantly. He hates being the "tech support guy" who troubleshoots Roll20 for new players in his group. The current stack requires explaining 4 different apps to every new player he invites. |
| **Quote** | *"I don't need a new system — I need my current system to not suck. And I need to stop being IT support for my friends."* |

**Research validation:** Jake represents the "experienced player as evangelist" — the person who recruits new players but is hampered by tool friction [Research §5.7]. His Roll20 complaints (aging UI, resource-intensive, clunky) echo the platform's most-cited weaknesses [Research §2.1]. His desire for mobile character sheets at physical tables is a validated, high-demand use case [Research §5.4].

---

## 3. USER JOURNEY MAPS

### Journey A: Mia's Group — Four Curious Normies from Discovery to 3-Session Arc

| Stage | Actions | Emotional State | Pain Points | REALM Opportunity |
|-------|---------|----------------|-------------|-------------------|
| **1. Discovery** | Mia sees a TikTok ad showing a character card and dice animation. Taps link. Lands on REALM landing page. | Curious, excited | Doesn't know what a VTT is. Assumes D&D requires buying books. | Landing page shows "Play D&D with friends in 2 hours. No books. No experience. Free." — zero jargon. |
| **2. Signup & Campaign Creation** | Mia creates an account (email or Discord OAuth). App asks: "Are you the DM or a player?" Mia hesitates — selects "I'll be the DM (we'll help you)." Creates a campaign with a name. Gets a shareable invite link. | Nervous but committed | "DM" sounds scary. Doesn't know what a campaign is. | The app says "The DM is like the narrator. We'll guide you step-by-step." Campaign creation is 3 fields: name, tone (funny/serious/epic), and group size. |
| **3. Inviting Friends** | Mia texts the link to 3 friends. They tap it, create accounts, and land in the Campaign Hub. | Socially excited | Friends might bail if it looks complicated. | Invite link opens directly to a warm, visual lobby — not a settings page. Friends see the campaign name, a mood illustration, and a "Create Your Character" button. |
| **4. Character Creation** | Each player takes the personality quiz. "Are you bold and reckless? Wise and cautious?" The quiz suggests a class/race. Players pick flavor prompts ("I talk first, think later"). A visual character card is generated. | Delighted, invested | Traditional character creation takes 1–3 hours and requires rulebook comprehension [Research §1.1]. | 15–20 minutes per player. Every option has a plain-English explanation. No jargon without definition. Character card is beautiful and shareable. |
| **5. Session Zero** | The app presents a structured checklist: tone vote (serious vs. silly), safety topics (anonymous toggles for sensitive themes), scheduling poll. All players complete asynchronously. | Comfortable, aligned | Beginners lack the vocabulary to run Session Zero themselves [Research §1.5]. | Systematized, vote-based Session Zero replaces the unstructured conversation that typically fails for all-beginner groups. |
| **6. First Session (Tutorial)** | Mia (as DM) opens Live Session Mode. The app loads a pre-built tutorial encounter (a tavern brawl). The UI guides Mia through each phase: "Ask your players to roll initiative. Tap here to start the tracker." Players see their character sheet, a simplified map, and glowing action buttons. | Thrilled → slightly overwhelmed → proud | DM doesn't know how to run combat. Players don't know what "initiative" means. | Progressive disclosure: only relevant buttons are highlighted per phase. DM receives inline prompts ("Player rolled a 15 — that hits! Describe what happens."). Rules tooltips appear contextually. |
| **7. Post-Session** | The app assembles a session recap from the event log (dice rolls, HP changes, map pins visited). Mia fills in 3 fields: "What happened," "Cliffhanger," "MVP moment." A formatted recap is sent to all players. | Satisfied, nostalgic, eager for next session | Most groups have zero record of what happened. Memories fade. | The shareable recap reinforces the experience, builds anticipation, and gives players something to share on social media. |
| **8. Sessions 2–3** | Mia gains confidence. She creates a simple homebrew NPC using a template. The group's inside jokes accumulate in chat. The campaign timeline fills in. | Growing mastery, ownership, attachment | The "second session slump" — the tutorial is over and the DM must improvise [Research §1.7]. | Pre-written adventure hooks in the Campaign Hub. NPC archetype templates reduce improvisation anxiety. The campaign feels *alive* between sessions. |

---

### Journey B: Raj — Migrating an Existing Homebrew Campaign

| Stage | Actions | Emotional State | Pain Points | REALM Opportunity |
|-------|---------|----------------|-------------|-------------------|
| **1. Evaluation** | Raj hears about REALM on r/DMAcademy. Checks feature list. Confirms homebrew support, mobile player access, and no port-forwarding. Signs up. | Cautiously optimistic | Has been burned by Foundry module breakage. Skeptical of new tools [Research §2.1]. | Landing page targets DMs explicitly: "Your world. One tool. Zero module debugging." Feature comparison table vs. Foundry/Roll20. |
| **2. Campaign Setup** | Creates campaign. Imports his world map (PNG from Azgaar export). Adds map pins for key locations. Enters campaign-level metadata (name, tone, house rules). | Productive but tedious | Moving 200+ Notion pages of lore is daunting. | Batch import is not V1 — but pin-based map notes provide an immediate lightweight alternative. The map pin system replaces the need for a full wiki on day one. |
| **3. Character Migration** | Asks his 4 players to recreate characters in REALM. Players can skip the quiz and use the full manual builder. Characters are SRD-based but Raj adds homebrew subclass options he created in the Homebrew Manager. | Slightly frustrated at re-entry cost | Players have to rebuild Level 8 characters. No import from D&D Beyond in V1. | The manual builder with DM-created homebrew options makes this a 20-minute task per player. Raj's custom subclasses appear as selectable options alongside SRD defaults. |
| **4. Homebrew Content Creation** | Raj creates 5 custom monsters using the stat block editor. The CR calculator estimates CR and flags one monster as "hits harder than CR 5 — consider reducing damage." He creates 3 custom items and 2 custom spells. | Empowered, impressed | Current CR estimation is "a dark art" with no systematic tool [Research §3.4]. | Form-based creation with instant rule-based feedback. No guesswork. No Reddit posts asking "is this balanced?" |
| **5. First Session on REALM** | Raj runs his weekly session. His players connect from their phones. He controls the battle map on desktop. Initiative, HP, and conditions sync in real-time. He pulls up NPC cards mid-conversation without switching tabs. | Relieved, focused on storytelling | On Foundry, his players couldn't connect from mobile. He spent 45 minutes on map walls [Research §2.1, §5.4]. | Asymmetric architecture: DM on desktop, players on phone. Map is an uploaded image with grid overlay and tokens — no wall-tracing required in V1. |
| **6. Post-Session** | Session recap auto-assembles. Raj pins notes to the map location they explored. Updates NPC relationship status. Checks the campaign timeline. Total post-session admin: 10 minutes. | Satisfied, already planning next session | Post-session admin on Foundry/Notion takes 30+ minutes. | Integrated notes, map pins, and timeline mean Raj never leaves the app for campaign management. |

---

## 4. FEATURE REQUIREMENTS

### Feature 1: Campaign Hub

**Priority:** P0  
**Complexity:** L

**User Stories:**
- As Mia (Curious Normie), I want to invite my friends to a campaign with a single link so that nobody has to figure out complicated setup.
- As Raj (Homebrew DM), I want a central place to post announcements, schedule sessions, and review past session summaries so that my campaign stays organized without external tools.
- As Jake (Experienced Player), I want to see all my active campaigns in one view so that I can quickly switch between groups.

**Acceptance Criteria:**
1. DM can create a campaign by providing: name (required), avatar/banner (optional — default provided), tone selection (Funny / Serious / Epic / Horror — affects default color theme), and group size (3–6 players).
2. Campaign generates a unique shareable invite link and a 6-character alphanumeric join code.
3. Campaign Hub displays: group member list with character portraits, next session date/time, announcement feed (DM-only posting), group chat (all members), and session history (reverse-chronological list of completed sessions with recap links).
4. Session scheduling supports: DM proposes 2–3 time slots → players vote → DM confirms. All times display in each user's local timezone.
5. Campaign Hub loads in ≤2 seconds on a 4G mobile connection.
6. DM can archive (soft-delete) a campaign. Archived campaigns are hidden from active view but recoverable for 90 days.
7. Players see a "My Campaigns" dashboard listing all campaigns they belong to, sorted by most-recent session.

**Dependencies:** Auth system, User profiles  
**Research Validation:** The fragmented tool stack (Discord for chat, Google Calendar for scheduling, Roll20 for play) is the #3-ranked unmet need in the market. Community sentiment reveals deep frustration with context-switching between apps [Research §1.4, Appendix B row 1]. The Campaign Hub directly replaces the "Discord server per campaign" pattern that currently dominates.  
**Open Questions:**
- Should campaigns support co-DMs (two users with DM permissions)? The research does not address this, but community demand exists for "guest DM" one-shots.
- Maximum campaign member count? Brief says 3–5 players; recommend capping at 8 (DM + 7 players) to support larger tables without scaling real-time sync architecture prematurely.

---

### Feature 2: Guided Character Creation

**Priority:** P0  
**Complexity:** XL

**User Stories:**
- As Mia (Curious Normie), I want to answer simple personality questions and get a character suggestion so that I never have to read a rulebook to build a character.
- As Raj (Homebrew DM), I want my custom races and classes to appear as selectable options in character creation so that my players can use my homebrew content natively.
- As Jake (Experienced Player), I want to skip the quiz and manually select class, race, stats, and spells so that I have full control over my build.

**Acceptance Criteria:**
1. **Quiz mode:** A 5–7 question personality quiz presents binary or triple-choice options using plain English and illustrations (e.g., "When danger strikes, do you: charge in headfirst / hang back and plan / find a clever trick?"). Each answer maps to a weighted score across a pre-defined decision tree. The tree maps to a curated set of 6–8 class/race combinations, each with a hand-authored 2-paragraph description written for first-time players.
2. **No jargon:** Every game term (AC, HP, Spell Slot, Saving Throw) is accompanied by a plain-English tooltip on first appearance. Example: "Armor Class (AC) — how hard you are to hit. Higher is better."
3. **Flavor prompts:** At each creation step, the player selects from 4–6 pre-written personality one-liners (e.g., "I talk first, think later" / "I trust no one until they prove themselves"). These are stored as character traits and displayed on the character card.
4. **Character card:** Upon completion, a visual character card is generated showing: character name, portrait (selected from an illustrated library or uploaded), race, class, key stats as visual bars, selected personality traits, and a "share" button that exports a PNG/link suitable for social media.
5. **Manual mode:** An "Advanced Builder" toggle exposes the full SRD creation flow: stat allocation (point buy, standard array, or manual entry), class selection, race selection, background selection, spell selection (for casters), and equipment selection.
6. **Homebrew integration:** If the DM has created custom races, classes, or subclasses via the Homebrew Manager, these appear as selectable options in character creation for that campaign, visually distinguished with a "Homebrew" badge.
7. **All content is static and versioned:** Every description, quiz question, mapping, and tooltip is hand-authored, stored in source control (MDX/JSON), and versioned. Zero AI generation.
8. **Character creation completes in ≤20 minutes** for quiz mode and ≤40 minutes for manual mode (measured by median user in beta testing).

**Dependencies:** SRD content library, Homebrew Manager (for custom options), asset library (portraits)  
**Research Validation:** The research identifies the guided "Duolingo-style" quiz builder as the #4-ranked product opportunity (combined score 8/10) [Research Appendix B]. D&D Beyond's builder, while functional, still requires understanding of game mechanics — it explains *what* options are but not *why a beginner should care* [Research §2.2]. The personality quiz approach directly addresses the finding that new TikTok audiences are motivated by character identity and aesthetics, not mechanical optimization [Research §1.6].  
**Open Questions:**
- How many SRD class/race combinations are included at launch? Recommend: all 12 SRD classes and all 9 SRD races, but the quiz surfaces only 6–8 "beginner-friendly" combinations. Full list available in manual mode.
- Should characters be portable across campaigns (same character in multiple campaigns)? Recommend: no. Characters are scoped to a campaign to avoid level-mismatch confusion.

---

### Feature 3: Live Session Mode

**Priority:** P0  
**Complexity:** XL

**User Stories:**
- As Mia (Curious Normie DM), I want the app to guide me through running combat step-by-step so that I don't freeze up during my first session.
- As a player, I want to roll dice with a satisfying animation and see the result applied to my character automatically so that I feel the excitement without doing mental math.
- As Raj (Homebrew DM), I want a private notes panel visible only to me during the session so that I can reference NPC details and plot points without switching apps.

**Acceptance Criteria:**
1. **Shared map view:** DM uploads a background image (JPEG/PNG/WebP, max 10MB). The app auto-detects or allows manual grid overlay (square or hex, configurable cell size). DM places tokens (draggable, snaps to grid). DM controls fog of war via rectangular or polygon reveal tools — players see only revealed areas.
2. **Dice rolling:** Players tap a die icon or tap an ability/weapon on their character sheet to roll. Dice roll triggers a 3D animated roll (rendered via Three.js or equivalent) visible to all players in a shared dice tray. The numerical result, modifiers, and total are displayed and logged. Rolls resolve in ≤500ms from tap to result display.
3. **Initiative tracker:** DM triggers "Roll Initiative." All players and NPCs roll automatically (d20 + DEX modifier). Turn order displays as a horizontal strip at the top of the screen, visible to all. Active turn is highlighted. DM can manually reorder or add/remove entries.
4. **HP & condition tracker:** Each character and NPC token displays current HP (as a bar and number). DM can deal damage or heal by tapping a token and entering a value. Conditions (Frightened, Stunned, Poisoned, etc.) are applied via a dropdown on the token — a visual icon appears on the token and the condition name appears on the initiative strip.
5. **Spell slot / resource tracker:** Caster characters display spell slots as tappable circles (filled = available, empty = expended). Class resources (Rage uses, Ki points, Channel Divinity, etc.) display as a similar counter. Expending a resource is a single tap.
6. **DM notes panel:** A collapsible side panel (desktop) or bottom sheet (mobile) where the DM can view and edit free-text notes. Notes persist across sessions. Notes are never visible to players.
7. **Session timer:** A visible elapsed-time counter starts when the DM taps "Begin Session." Optional DM-set countdown timer for timed encounters.
8. **Event log:** Every dice roll, HP change, condition applied/removed, and token movement is timestamped and stored in a per-session event log. The log is visible to the DM during the session and serves as the data source for Session Notes (Feature 7). Player chat messages marked as "in-character" are also logged.

**Dependencies:** Real-time sync infrastructure (Supabase Realtime), Map rendering (Leaflet.js or Canvas), Character data model, SRD rules data (conditions, spell slots)  
**Research Validation:** The research ranks integrated initiative tracking (#12), click-to-roll (#5 MVP priority), and mobile character sheets (#4 MVP priority) as critical features [Research §5.3]. The finding that VTTs "disrupt the emotional arc most violently during the Climax" through technical glitches [Research §4.2] makes sub-500ms roll latency and minimal UI friction during combat non-negotiable. The asymmetric architecture (DM on desktop, players on phone) is the research's #1 recommended competitive moat [Research Appendix C.1].

> [!IMPORTANT]
> **Tension: No built-in voice/video.** The founder brief explicitly excludes built-in voice/video calling from V1 ("players use Discord alongside the app"). The research ranks "Integrated Video/Voice Chat" as the #1 MVP feature by impact [Research §5.3] and identifies tool fragmentation as the #3 market opportunity [Research Appendix B]. **This creates a direct contradiction with the "one app, zero external tools" product principle.** Recommendation: Accept this gap for V1 but acknowledge it degrades the "zero external apps" promise. The landing page and onboarding should explicitly say "bring your Discord voice call" rather than implying full self-containment. Plan voice/video for V2 with WebRTC.

**Open Questions:**
- Should the battle map support animated backgrounds (MP4/WebM)? Research shows demand but also performance concerns [Research §6.3]. Recommend: defer to V2.
- Token size: should Large/Huge creatures occupy multiple grid squares? Recommend: yes — this is core 5e functionality. Tokens support 1x1, 2x2, 3x3, and 4x4 grid sizes.

---

### Feature 4: World & Map Module

**Priority:** P1  
**Complexity:** XL

**User Stories:**
- As Raj (Homebrew DM), I want to generate a procedural world map and place pins for my locations so that my world feels tangible and my players can explore it visually.
- As a player, I want to see the world map with revealed locations so that I understand the geography of our adventure.
- As a DM, I want to zoom from the world map to a battle map at a specific location so that the transition between exploration and combat feels seamless.

**Acceptance Criteria:**
1. **Map creation:** DM can either (a) generate a procedural world map using Azgaar-derived generation logic or (b) upload a custom image (JPEG/PNG/WebP, max 20MB) as the world map.
2. **Map pins:** DM can place pins on the world map. Each pin has: name, icon (city/dungeon/forest/custom), description (rich text), attached notes (DM-only and player-visible), linked NPCs (cross-reference to NPC Compendium), and session history (auto-populated list of sessions where this location was visited).
3. **Progressive reveal:** In live session, the world map displays to players with only DM-revealed pins visible. The DM can reveal/hide pins in real-time with a toggle.
4. **Zoom hierarchy:** World map → Region view (DM uploads a regional map image, linked to a world map area) → Battle map (DM uploads a battle map image, linked to a map pin). Each zoom level is a separate uploaded image with its own grid and token layer.
5. **Battle map in session:** When a live session enters combat at a pinned location, the DM can load the associated battle map. The battle map supports all Live Session Mode features: grid overlay, tokens, fog of war, and initiative.
6. **Azgaar integration (V1):** Use Azgaar's `.map` export format. The app parses the JSON export and renders a simplified, read-only world map using SVG/Canvas with Leaflet.js. DM generates the map in Azgaar's web tool (linked from REALM), exports the `.map` file, and imports it. REALM renders the geography, political borders, and city markers as interactive pins. This is **Option C** from the founder brief (parse export + rebuild rendering), chosen for V1 because it avoids iframe limitations and fork maintenance burden while leveraging the MIT-licensed export data.

**Dependencies:** Leaflet.js map renderer, file upload/storage (Supabase Storage), Live Session Mode (for battle map features), NPC Compendium (for pin→NPC linking)  
**Research Validation:** The research identifies the "macro-to-micro map zoom" as a high-demand, under-delivered feature (combined score 7/10) [Research Appendix B row 10]. Azgaar FMG is praised as "an unparalleled masterpiece for pre-session macro-worldbuilding" but "completely devoid of VTT functionality" [Research §6.2]. The research explicitly states that connecting procedural world maps to tactical battle maps is "the holy grail of digital TTRPGs" and that "there is no cohesive pipeline" today [Research §6.4]. REALM's pin-based zoom hierarchy provides a pragmatic V1 solution (manual image uploads per zoom level) with a path toward procedural micro-generation in V2.

> [!WARNING]
> **Tension: Azgaar integration complexity.** The founder brief lists three integration options. Option A (iframe) is fastest to ship but provides no control over styling, mobile experience, or data access. Option B (fork) provides maximum control but creates a massive maintenance burden — Azgaar FMG is a complex codebase. **Recommendation: Option C for V1** — parse the `.map` JSON export and render a simplified view in Leaflet.js. This gives REALM full control over the rendering, works on mobile, and avoids maintaining a fork. The MIT license explicitly permits derivative works and commercial use. V2 can embed generation logic directly if demand warrants.

**Open Questions:**
- Should REALM eventually build its own procedural map generation (bypassing Azgaar dependency entirely)? Recommend: evaluate after V1 based on user demand for in-app generation vs. import workflows.
- Maximum number of pins per map? Recommend: 500 for V1 (sufficient for most homebrew campaigns).

---

### Feature 5: Homebrew Manager

**Priority:** P1  
**Complexity:** L

**User Stories:**
- As Raj (Homebrew DM), I want to create a custom monster with a stat block and get an estimated CR so that I can build balanced encounters without guesswork.
- As a DM, I want to create custom races, classes, and items using simple forms so that my homebrew content works natively in character creation and live sessions.

**Acceptance Criteria:**
1. **Custom monsters:** A form-based stat block editor with fields for: name, size, type, alignment, AC, HP (with hit dice formula), speed, ability scores (STR–CHA), saving throw proficiencies, skills, damage vulnerabilities/resistances/immunities, condition immunities, senses, languages, CR (auto-calculated), traits (name + description, repeatable), actions (name + description + attack bonus + damage dice, repeatable), and legendary actions (optional).
2. **CR calculator:** Server-side module that computes estimated CR using the SRD method:
   - **Defensive CR:** Derived from HP (adjusted for resistances/immunities) cross-referenced against the SRD Defensive CR table, then adjusted by AC relative to the expected AC for that CR.
   - **Offensive CR:** Derived from average damage per round (highest 3 rounds) cross-referenced against the SRD Offensive CR table, then adjusted by attack bonus or save DC relative to the expected values for that CR.
   - **Final CR:** Average of Defensive CR and Offensive CR, rounded to nearest standard CR value.
   - **Output:** Estimated CR, suggested XP value (from SRD XP-by-CR table), and a plain-English difficulty note (e.g., "This creature's damage output exceeds typical CR 5 monsters — consider reducing average damage per round from 40 to 33 or lowering HP.").
   - All math is deterministic, server-side, and requires zero external services.
3. **Custom races:** Form fields for: name, size, speed, ability score bonuses, traits (name + description, repeatable), languages.
4. **Custom classes:** Form fields for: name, hit die, primary ability, saving throw proficiencies, armor/weapon proficiencies, and per-level feature table (level + feature name + description). Subclass template with branching features at designated levels.
5. **Custom items:** Form fields for: name, type (weapon/armor/potion/wondrous/etc.), rarity (common–legendary), description, mechanical effect, attunement required (yes/no).
6. **Custom spells:** Form fields for: name, level (cantrip–9th), school, casting time, range, components (V/S/M), duration, description.
7. **Scope:** All homebrew content is scoped to the DM's campaign by default. DM can toggle "Share to Community" to make content publicly browsable (V2 — community library is out of V1 MVP scope).
8. **Balance guidance for encounters:** When the DM builds an encounter (selects monsters and party composition), the tool calculates encounter difficulty using the SRD XP budget method: sum monster XP → apply multiplier by number of monsters → compare to party XP thresholds (Easy/Medium/Hard/Deadly) based on party level. Output: difficulty rating and a plain-English flag ("This encounter is Deadly for a Level 3 party of 4. Consider removing one enemy or lowering a creature's HP.").

**Dependencies:** SRD data (CR tables, XP thresholds), Character Creation (homebrew races/classes must surface there), Live Session Mode (homebrew monsters/items must be usable in session)  
**Research Validation:** The research confirms that CR calculation is currently "treated as a dark art" with "no automated, systemic tool" [Research §3.4]. Creators rely on "intuition, trial-and-error playtesting, and qualitative feedback solicited from community subreddits" [Research §3.4]. The form-based approach directly addresses the finding that creators "spend disproportionate amounts of time adjusting CSS in tools like Homebrewery rather than actually writing game content" [Research §3.6]. The "True Drag-and-Drop Homebrew Balancing" need scores 6/10 in the opportunity matrix [Research Appendix B row 15].  
**Open Questions:**
- Should the CR calculator account for spellcasting (spell save DC + highest-damage spell)? The SRD method is ambiguous here. Recommend: V1 uses the simplified attack-bonus/damage method; V2 adds spellcaster CR adjustments.
- Should homebrew content export to a portable format (JSON, PDF stat block)? Recommend: yes for JSON (enables community sharing in V2). PDF stat block rendering is a P2 nice-to-have.

---

### Feature 6: Simplified Rules Reference

**Priority:** P1  
**Complexity:** M

**User Stories:**
- As Mia (Curious Normie), I want to tap on a condition like "Frightened" on my character sheet and instantly see what it means in plain English so that I never have to leave the app to Google a rule.
- As Jake (Experienced Player), I want a searchable rules reference that loads fast and includes the full SRD text so that I can settle rules disputes during a session.

**Acceptance Criteria:**
1. **Searchable reference:** A full-text search across all rules content. Results display the matching rule summary with the search term highlighted. Search returns results in ≤200ms.
2. **Plain-English summaries:** Every rules page has a hand-authored, beginner-friendly summary written specifically for first-time players. No jargon without inline definition. All content is authored by the product team and stored in source control.
3. **Beginner toggle:** Each rules page has two versions: "Simple" (beginner-friendly, 2–3 sentences, uses analogies) and "Standard" (full SRD text). The player can toggle between them. Both versions are static, pre-authored content. The user's preference persists via local storage.
4. **Context-aware lookup:** When a player taps a condition, ability, spell, or game term anywhere in the app (character sheet, initiative tracker, event log), a bottom sheet or popover displays the relevant rules summary. This is a static key→value lookup from the rules content database — not a generated response.
5. **Quick reference cards:** Pre-formatted reference cards for common combat actions (Attack, Dash, Dodge, Disengage, Help, Hide, Ready, Use an Object) with: action name, action cost (action/bonus action/reaction), plain-English description, and a mechanical summary.
6. **External SRD link:** Each rules page includes a "Read full SRD" link that opens the relevant section of the official SRD in an external browser tab for users who want maximum depth.
7. **Content management:** All rules content is stored as flat Markdown/MDX files in the source repository, organized by category (conditions, actions, spells, classes, etc.). Content updates are deployed via standard CI/CD — no runtime CMS dependency.

**Dependencies:** SRD content library (must be authored and formatted before launch), character sheet integration (for context-aware lookups)  
**Research Validation:** D&D Beyond's rules reference is praised for UX but locked to the Hasbro ecosystem and requires expensive book purchases [Research §2.2]. The research confirms that "the participants serve as the physics engine" and rules confusion causes "immediate gameplay paralysis" [Research §1.1]. Context-aware tooltips directly address the finding that beginners "demand simpler characters or simply refuse to learn their own abilities" [Research §1.1] — by making the rules *available at point of need* rather than requiring pre-study.  
**Open Questions:**
- How many rules pages are needed at launch? Recommend: all SRD conditions (15), all combat actions (9), ability check rules, saving throw rules, death saves, resting, and spellcasting basics. Total: ~60–80 pages of authored content.
- Who on the team authors and maintains rules content? This is a significant editorial lift (see §7.4). Recommend: dedicate 1 content writer for 6–8 weeks pre-launch.

---

### Feature 7: Session Notes & Story Journal

**Priority:** P2  
**Complexity:** M

**User Stories:**
- As Mia (Curious Normie DM), I want the app to automatically generate a session recap from what happened so that I don't have to take notes while running the game.
- As a player, I want to receive a shareable session recap after each session so that I can remember what happened and share highlights with friends.

**Acceptance Criteria:**
1. **Auto-structured recap:** At session end, the platform assembles raw recap data from the event log: dice rolls (with context — "Mia rolled 18 on an attack against Goblin #2"), HP changes (with context — "Raj took 7 damage from Arrow Trap"), conditions applied/removed, map pins visited, and in-character chat highlights (messages flagged as "in-character" by players).
2. **DM structured input:** The DM fills in a short form with 3–4 fields: "Key Events" (bulleted list), "Outcome" (1–2 sentences), "Cliffhanger" (1 sentence), and "MVP Moment" (optional — tags a player and describes their highlight).
3. **Formatted recap:** The platform combines event log data and DM inputs into a formatted, readable session summary using a pre-designed template. The template organizes content into sections: Session Number, Date, Locations Visited, Key Events (from DM input), Notable Rolls (from event log — filtered to crits, kills, and dramatic moments), and Cliffhanger. **No narrative is generated.** The summary is a formatted template populated by real data and DM-authored text.
4. **Distribution:** The formatted recap is sent to all campaign members via in-app notification and is permanently accessible in the Campaign Hub under Session History.
5. **Map pin notes:** DM can pin notes to map locations and NPC profiles from the Session Notes interface. These notes are cross-linked — viewing a map pin shows its attached session notes; viewing a session note shows its linked map pin.
6. **Timeline view:** A chronological timeline of all sessions in a campaign, displaying: session number, date, key event summary (from DM input), and locations visited. The timeline is scrollable and tappable (tapping a session opens its full recap).

**Dependencies:** Event Log (from Live Session Mode), Campaign Hub (for display), Map pins (for cross-linking)  
**Research Validation:** The research identifies that player churn concentrates after sessions 1–2 [Research §1.7]. Session recaps serve as a re-engagement mechanism — reminding players what happened and building anticipation for the next session. The "Wrap-up" phase of the emotional arc (satisfaction, relief, nostalgia) [Research §4.2] is currently unsupported by any VTT.

> [!NOTE]
> **Tension: No AI narrative generation.** Competitors like Shard use LLMs to generate prose-style session recaps. REALM's recap is a structured template populated by logged data and DM inputs — it will read as a formatted log, not a story. **This is an acceptable gap.** The DM's authored input provides narrative color, and the event log provides factual completeness. The result is honest and accurate, unlike AI-generated recaps which hallucinate details. Position this as a feature: "Your recap is real — every dice roll, every hit point, exactly as it happened."

**Open Questions:**
- Should players be able to add their own notes/reactions to the session recap? Recommend: yes — a simple "add a comment" per session builds social engagement.

---

### Feature 8: NPC & Monster Compendium

**Priority:** P2  
**Complexity:** M

**User Stories:**
- As Raj (Homebrew DM), I want to create NPCs with personality templates and pull them up instantly during a session so that I can roleplay consistently without flipping through notebooks.
- As a DM, I want access to all SRD monster stat blocks in a searchable, mobile-friendly format so that I can run encounters without a separate browser tab.

**Acceptance Criteria:**
1. **NPC creation:** DM can create NPCs with: name, portrait (selected from an illustrated library of 50+ diverse fantasy portraits, or uploaded), personality summary (free text), voice/mannerism notes (free text), faction (free text or selected from campaign-defined factions), stat block (optional — uses the monster stat block editor), and linked map locations.
2. **Personality archetype templates:** 30+ pre-written NPC archetypes (e.g., "The Gruff Innkeeper," "The Corrupt Guard," "The Mysterious Scholar," "The Cheerful Merchant," "The Haunted Veteran"). Each archetype includes: personality summary (2–3 sentences), suggested mannerisms (3 bullets), sample dialogue lines (3–4 lines), motivations (2 bullets), and secrets (1–2 bullets). DMs can select an archetype as a starting point and customize all fields. All archetype content is hand-authored and stored in the database as JSON.
3. **Quick-access in session:** During Live Session Mode, the DM can search and pull up any NPC card in ≤2 taps. The NPC card displays as a floating panel that doesn't obscure the map. NPC cards can be "pinned" to a quick-access bar for the current session.
4. **SRD monster compendium:** All SRD monsters are pre-loaded with complete stat blocks, searchable by name, CR, type, and environment. Each stat block displays in a clean, mobile-optimized card format.
5. **NPC-to-map linking:** NPCs can be linked to map pins. Viewing a map pin shows all linked NPCs; viewing an NPC shows their linked location(s).
6. **Archetype template management:** Templates are stored as JSON records in the database, editable by the product team via a simple admin interface or direct database update. Template updates are deployed independently of app releases.

**Dependencies:** Homebrew Manager (monster stat block editor), Map pins (for location linking), Live Session Mode (for quick-access panel), SRD data (monster stat blocks)  
**Research Validation:** The research identifies "One-Click NPC / Statblock Generation" as a combined score 7/10 opportunity [Research Appendix B row 8]. The "Drag-and-Drop Monster Compendium" is ranked #8 in the MVP feature priority list [Research §5.3]. The template-based approach replaces the AI-generation approach used by competitors while maintaining the speed advantage — DMs get a complete NPC scaffold in seconds, then customize.  
**Open Questions:**
- Should NPC portraits be AI-generated on demand or selected from a curated library? The founder brief prohibits AI services. Recommend: curated illustrated library of 50+ portraits at launch, expanded quarterly. Consider commissioning a portrait pack as a future cosmetic monetization item.
- How many SRD monsters are included? The SRD contains ~325 monsters. Recommend: all 325 at launch.

---

## 5. INFORMATION ARCHITECTURE

### Top-Level Navigation

**Player View (mobile-first):**
```
Bottom tab bar:
├── Campaigns (list of joined campaigns)
├── Character (active character sheet for selected campaign)
├── Play (Live Session — only visible when session is active)
├── Journal (session recaps and story timeline)
└── Rules (searchable rules reference)
```

**DM View (desktop-optimized, mobile-functional):**
```
Side navigation rail:
├── Campaigns (list of owned/joined campaigns)
│   └── [Campaign Name]
│       ├── Hub (announcements, chat, scheduling, members)
│       ├── World Map (map view with pins)
│       ├── NPCs (compendium of campaign NPCs)
│       ├── Homebrew (custom monsters, items, spells, races, classes)
│       ├── Sessions (history, notes, timeline)
│       └── Settings (campaign config, invite link, archive)
├── Live Session (DM control panel — map, initiative, tokens, notes)
├── Monsters (SRD compendium + custom monsters)
├── Rules (searchable reference)
└── Profile (account settings, subscription)
```

### Screen/Page Inventory

| Screen | Description | Primary User |
|--------|-------------|-------------|
| Landing Page | Marketing page: value prop, feature highlights, CTA to sign up | Anonymous |
| Sign Up / Login | Email or Discord OAuth authentication | All |
| My Campaigns | Dashboard listing all campaigns (owned and joined) | All |
| Campaign Hub | Group home: announcements, chat, schedule, member list | All |
| Character Creation — Quiz | Guided personality quiz flow | Players (new) |
| Character Creation — Manual | Full SRD builder with stat allocation and spell selection | Players (experienced) |
| Character Sheet | Active character view: stats, abilities, inventory, spell slots | Players |
| World Map Viewer | Zoomable world map with pins (player-visible pins only for players) | All |
| Map Pin Detail | Location page: name, description, notes, linked NPCs, session history | All (DM sees private notes) |
| Battle Map (Live Session) | Grid map with tokens, fog of war, initiative strip, dice tray | All (during session) |
| Live Session — DM Panel | Map controls, initiative manager, NPC quick-access, private notes, event log | DM |
| Live Session — Player View | Simplified map, character sheet, dice roller, initiative strip | Players |
| Homebrew Manager | Form-based creation of custom content (monsters, items, spells, races, classes) | DM |
| CR Calculator | Input form → estimated CR, XP, and difficulty note (integrated into monster editor) | DM |
| NPC Editor | Create/edit NPC with archetype template selection | DM |
| NPC Card (in-session) | Floating quick-reference card during live session | DM |
| Monster Compendium | Searchable SRD monster stat blocks | DM |
| Rules Reference | Searchable rules with beginner toggle and quick reference cards | All |
| Session Recap | Formatted recap with event log data + DM inputs | All |
| Campaign Timeline | Chronological view of all sessions | All |
| Profile / Settings | Account info, notification prefs, subscription management | All |

### Key User Flows

**Flow 1: New player creates account and joins a campaign**
1. Player receives invite link from DM (text message, Discord, etc.)
2. Player taps link → REALM landing page with campaign name and "Join" CTA
3. Player taps "Join" → Sign up modal (email or Discord OAuth)
4. Player creates account (email + password or Discord OAuth)
5. Player lands in Campaign Hub → sees campaign name, DM name, other members
6. Player taps "Create Your Character" → Character creation quiz begins
7. Player completes quiz → character card generated → character saved to campaign
8. Player is now a campaign member with a ready character

**Flow 2: DM creates a new campaign and runs Session Zero**
1. DM signs up and lands on My Campaigns (empty state)
2. DM taps "Create Campaign" → enters campaign name, selects tone, sets group size
3. Campaign Hub created → DM copies invite link → shares with players
4. As players join and create characters, DM sees member list populate
5. DM taps "Session Zero Checklist" → app presents structured checklist:
   - Tone vote (all members vote: Serious / Funny / Epic / Horror)
   - Safety topics (anonymous toggles for sensitive themes)
   - Scheduling poll (DM proposes 2–3 time slots, players vote)
6. Results populate automatically → DM confirms final settings
7. DM optionally uploads a world map and creates initial map pins
8. DM taps "Schedule First Session" → date confirmed, all members notified

**Flow 3: Live session start-to-end**
*DM perspective:*
1. DM opens Campaign Hub → taps "Start Session"
2. Live Session Mode loads: map canvas (with pre-uploaded battle map or world map), initiative panel (empty), NPC quick-access bar, private notes panel, event log
3. DM narrates opening scene (via external Discord voice call in V1)
4. When combat begins: DM taps "Roll Initiative" → all characters + NPC entries roll → initiative strip populates
5. DM manages combat: selects active token → moves on map → resolves attacks (tap token → deal damage → HP updates). Fog of war reveals rooms as players explore
6. DM references NPC card for roleplay scene → pulls up quick-access panel
7. At session end: DM taps "End Session" → Session recap form appears → DM fills in key events, outcome, cliffhanger → recap saved and distributed

*Player perspective:*
1. Player receives "Session Starting" notification → taps to join
2. Live Session loads: their character sheet (left panel on desktop, bottom sheet on mobile), map view (center), dice tray, initiative strip
3. Player sees only revealed map areas. Tokens for other characters and visible enemies are shown.
4. On their turn: player taps an action on their character sheet (e.g., "Longsword Attack") → dice roll animation → result auto-calculated ("18 to hit — Hit!") → DM confirms damage → player taps damage roll → HP of enemy updates
5. Player tracks their HP, spell slots, and conditions on their character sheet throughout
6. At session end: player receives session recap notification

**Flow 4: DM creates a homebrew monster and uses the CR calculator**
1. DM navigates to Homebrew Manager → taps "Create Monster"
2. DM fills in stat block form: name ("Shadow Wyrm"), size (Large), type (Dragon), AC (16), HP (110, 13d10+39), speed (40 ft, fly 80 ft), ability scores, etc.
3. DM adds traits: "Shadow Camouflage — advantage on Stealth in dim light"
4. DM adds actions: "Bite — +8 to hit, 2d10+4 piercing" and "Shadow Breath — 30 ft cone, DC 15 DEX save, 8d6 necrotic, half on save"
5. DM taps "Calculate CR" → server computes:
   - Defensive CR: 110 HP → CR 4 baseline, AC 16 (expected 14 at CR 4) → adjust +1 → Defensive CR 5
   - Offensive CR: Average DPR 35 (bite 15 + breath 28, avg 3 rounds) → CR 5 baseline, attack +8 (expected +6 at CR 5) → adjust +1 → Offensive CR 6
   - Final CR: (5+6)/2 = 5.5 → rounded to CR 6
   - Output: "Estimated CR 6 (XP 2,300). This creature's attack bonus is above average for its CR — consider reducing to +7 if you want a closer CR 5 match."
6. DM adjusts or accepts → saves monster → monster appears in campaign's Homebrew section and is usable in Live Session Mode

---

## 6. UX PRINCIPLES & DESIGN DIRECTION

### Core UX Principles

**1. Progressive Disclosure Over Comprehensive Display**  
Show only what's needed at each moment. A first-time player in combat sees "Move," "Attack," and "End Turn." Spell slots, bonus actions, and reactions appear only when relevant or after the player has completed 2+ sessions. The research documents that cognitive overload — not lack of interest — is the #1 reason new players abandon TTRPGs [Research §1.1]. Every screen should pass the test: "Would a player who has never heard the word 'initiative' understand what to do next?"

**2. Asymmetric Interfaces for Asymmetric Roles**  
The DM and the player are doing fundamentally different jobs. The DM needs data density: monster stats, map controls, private notes, initiative management, all visible simultaneously. The player needs cinematic focus: their character, the map, and a big dice button. Never force both roles through the same UI. The research validates this as the #1 competitive moat opportunity [Research Appendix C.1].

**3. Social Warmth Over Database Precision**  
Every interaction should feel like friends playing a game — not analysts querying a database. Campaign Hubs should feel like Discord servers, not project management dashboards. Character cards should feel like trading cards, not spreadsheets. Session recaps should feel like shared stories, not audit logs. The research confirms that "digital tools frequently fail because they attempt to over-automate the experience, unintentionally transforming a highly collaborative, vocal storytelling event into a silent, solitary math-calculating exercise" [Research §4.1].

**4. Automation as Servant, Never as Master**  
Automate the math (modifier calculation, HP subtraction, initiative ordering). Never automate the *experience* (the DM still narrates, players still describe their actions, the dice roll is still a tactile moment). The physical joy of rolling dice and the DM's narrative authority are sacred — the platform handles the accounting, not the storytelling [Research §5.2].

**5. One Tap, Not Five**  
Every common action in a live session must be completable in ≤2 taps. Rolling an attack: tap the weapon → see the result. Dealing damage: tap the token → enter the number. Applying a condition: tap the token → select from dropdown. The research documents that combat pacing is the #1 reason sessions feel unfun [Research §1.7], and that "the cognitive load of managing software frequently eclipses the cognitive load of managing the game" [Research §1.4].

**6. Delight in the Details**  
Dice should tumble with physics. Critical hits should spark. Character cards should feel like something worth screenshotting. The emotional arc of a session peaks during high-stakes dice rolls [Research §4.2] — the platform must amplify that moment, not flatten it into a text log. The research cites Alchemy RPG's visual excellence as proof that "high-quality soundscapes and motion graphics heavily drive player immersion" [Research §4.5] and Hearthstone's tactile animations as a tonal benchmark [Research §5.5].

### Visual Tone Brief

REALM should feel like **Discord met Hearthstone met Notion** — dark, warm, tactile, and organized.

- **Mood:** A cozy tavern at night, lit by firelight. Not a fluorescent-lit office. Not a neon arcade.
- **Comparable apps (non-TTRPG):** Discord (dark social interface, channel-based navigation), Spotify (dark mode, rich media cards, smooth animations), Arc Browser (clean, modern, opinionated), Hearthstone (tactile card interactions, satisfying feedback)
- **NOT like:** Roll20 (cluttered toolbar, grey everything, 2012-era UI), Foundry VTT (power-user complexity on every surface), World Anvil (wiki bloat, information overload)

### Typography and Color Direction

- **Typography:** Modern, highly readable sans-serif for UI (Inter, Outfit, or equivalent). A warm serif or display font for character names, campaign titles, and narrative text (to evoke "storybook" feeling without being illegible). Body text ≥16px on mobile.
- **Color palette:** Dark mode primary. Rich warm darks (deep charcoal, not pure black) with amber/gold accents for interactive elements. Muted jewel tones (deep emerald, sapphire, ruby) for class/element theming. Avoid pure primary colors (no #FF0000 red, no #0000FF blue). Critical hits and important moments use a brief warm glow animation, not harsh color flashes.
- **Surfaces:** Subtle depth via layered cards with soft shadows. Light glassmorphism for overlay panels (DM notes, NPC cards). No flat, borderless layouts — surfaces should feel like physical cards or parchment resting on a table.

### Anti-Patterns to Avoid

| Anti-Pattern | Where It Exists Today | REALM's Alternative |
|---|---|---|
| Toolbar overload (30+ tiny icons visible at all times) | Roll20 map editor | Context-sensitive toolbars: only show tools relevant to current mode (explore vs. combat) |
| Settings pages as onboarding | Foundry VTT first-run experience | Guided flow that configures settings *through use*, not *before use* |
| "Wall of text" rules presentation | D&D Beyond rules pages (for beginners) | Beginner toggle with 2–3 sentence summaries; full text available but not default |
| Mandatory complex configuration before first use | Foundry VTT (port forwarding, module installation) | Zero configuration: sign up → create campaign → invite → play |
| Stale, unresponsive UI elements | Roll20 dice roller (text output only) | Animated 3D dice with physics, sound, and brief celebration on crits |
| Identical interface for DM and player | Roll20 (same toolbar, same density) | Fully asymmetric: DM gets a command center, player gets a character-focused cinematic view |

### Mobile-First Considerations

| Feature | Mobile Behavior | Desktop Enhancement |
|---------|----------------|---------------------|
| Character Sheet | Full functionality: stats, abilities, inventory, spell slots, dice rolling. This is the primary mobile use case. | Side-by-side with map in Live Session |
| Battle Map (player) | Simplified: zoom/pan on revealed area, tap own token to move, tap enemy to target. No fog-of-war editing. | Larger viewport, hover tooltips on tokens |
| Battle Map (DM) | **Degraded:** Basic token placement and fog reveals work, but this is not the intended DM workflow. Warning displayed: "For the best DM experience, use a tablet or desktop." | Full control: multi-select, measurement tools, notes panel |
| Dice Rolling | Full: tap to roll, 3D animation, result display | Same with larger dice tray |
| Campaign Hub | Full: chat, scheduling, announcements, member list | Same with wider layout |
| Homebrew Manager | **Degraded:** Forms are functional but cramped on phone. Stat block editor is usable but not comfortable. | Multi-column layout, side-by-side preview |
| Rules Reference | Full: searchable, beginner toggle, quick reference cards | Same with wider reading layout |

### Accessibility Baseline

- **WCAG 2.1 AA compliance** for all text content, interactive elements, and navigation
- **Color-blind support:** All information conveyed by color must also be conveyed by shape, icon, or text. HP bars use red→green gradient *and* numerical display. Condition icons use distinct shapes, not just colors. Fog of war uses opacity, not color coding.
- **Screen reader support:** All interactive elements have ARIA labels. Dice roll results are announced via `aria-live` regions. Initiative order is navigable via keyboard.
- **Reduced motion:** Users can disable dice animations and transition effects via a system setting. Results display immediately as text when animations are disabled.
- **Touch targets:** Minimum 44x44px for all tappable elements on mobile (per Apple HIG and WCAG)

---

## 7. TECHNICAL REQUIREMENTS

### 7.1 Real-Time Sync

| Event Type | Must Be Real-Time? | Latency Tolerance | Sync Method |
|------------|--------------------|--------------------|-------------|
| Token position (drag) | Yes | ≤150ms | Supabase Realtime broadcast (fire-and-forget, last-write-wins) |
| Token position (drop/final) | Yes | ≤300ms | Supabase Realtime broadcast + DB persist |
| HP change | Yes | ≤300ms | Supabase Realtime broadcast + DB persist |
| Condition applied/removed | Yes | ≤300ms | Supabase Realtime broadcast + DB persist |
| Dice roll result | Yes | ≤500ms | Supabase Realtime broadcast + DB persist to event log |
| Initiative order | Yes | ≤500ms | Supabase Realtime broadcast + DB persist |
| Fog of war reveal | Yes | ≤500ms | Supabase Realtime broadcast + DB persist |
| Chat message | Yes | ≤500ms | Supabase Realtime broadcast + DB persist |
| Map pin reveal | Yes | ≤1s | Supabase Realtime broadcast + DB persist |
| Session timer | Yes | ≤1s | Client-side timer synced via periodic heartbeat (every 30s) |
| DM notes edit | No | N/A | Standard REST save (auto-save every 5s or on blur) |
| Character sheet edit (out of session) | No | N/A | Standard REST save |

**Conflict resolution:** Last-write-wins for all real-time events. Token position conflicts (two users dragging the same token) are resolved by the DM having override authority — player token moves are requests that the DM client applies. In V1, only the DM can move NPC/enemy tokens; players can move only their own token. CRDT is unnecessary for V1 scope — the data model has clear ownership (DM owns map state, players own their character state).

### 7.2 Data Model Overview

| Entity | Core Fields | Key Relationships |
|--------|-------------|-------------------|
| **User** | id, email, display_name, avatar_url, discord_id (nullable), created_at, subscription_tier | Has many Campaign memberships |
| **Campaign** | id, name, banner_url, tone, status (active/archived), dm_user_id, invite_code, created_at | Belongs to User (DM). Has many Users (members), Sessions, Characters, Maps, NPCs, HomebrewItems |
| **CampaignMember** | id, campaign_id, user_id, role (dm/player), joined_at | Join table: User ↔ Campaign |
| **Character** | id, campaign_id, user_id, name, race, class, subclass, level, hp_current, hp_max, ac, ability_scores (JSON), skills (JSON), spell_slots (JSON), inventory (JSON), traits (JSON), portrait_url, is_homebrew_race, is_homebrew_class | Belongs to Campaign, User |
| **Session** | id, campaign_id, session_number, status (scheduled/active/completed), scheduled_at, started_at, ended_at, recap_key_events, recap_outcome, recap_cliffhanger, recap_mvp_player_id | Belongs to Campaign. Has many EventLogs, DiceRolls |
| **Map** | id, campaign_id, name, type (world/region/battle), image_url, grid_type (square/hex/none), grid_size, parent_map_id (nullable), azgaar_data (JSON, nullable) | Belongs to Campaign. Self-referencing parent (world→region→battle). Has many MapPins |
| **MapPin** | id, map_id, x, y, name, icon, description, dm_notes (private), is_revealed | Belongs to Map. Has many NPCs (via join table), SessionPinVisits |
| **NPC** | id, campaign_id, name, portrait_url, personality, mannerisms, faction, motivations, secrets, stat_block (JSON, nullable), archetype_template_id (nullable) | Belongs to Campaign. Linked to MapPins via join table |
| **NPCTemplate** | id, archetype_name, personality, mannerisms, sample_dialogue, motivations, secrets | Global (not campaign-scoped). Pre-seeded. |
| **Monster** | id, campaign_id (nullable — null for SRD), name, size, type, alignment, ac, hp, hp_formula, speed, ability_scores (JSON), saving_throws (JSON), skills (JSON), resistances, immunities, senses, languages, cr, xp, traits (JSON), actions (JSON), legendary_actions (JSON), is_srd | Belongs to Campaign (homebrew) or global (SRD) |
| **Item** | id, campaign_id, name, type, rarity, description, effect, attunement_required, is_srd | Belongs to Campaign (homebrew) or global (SRD) |
| **Spell** | id, campaign_id (nullable), name, level, school, casting_time, range, components, duration, description, is_srd | Belongs to Campaign (homebrew) or global (SRD) |
| **Message** | id, campaign_id, session_id (nullable), user_id, content, is_in_character, created_at | Belongs to Campaign, optionally to Session |
| **DiceRoll** | id, session_id, user_id, character_id, roll_type (attack/save/check/damage/initiative), dice_expression, raw_rolls (JSON), modifier, total, context (e.g., "Longsword attack vs Goblin"), created_at | Belongs to Session |
| **EventLog** | id, session_id, event_type (hp_change/condition/pin_reveal/token_move/roll), actor_user_id, target_entity_type, target_entity_id, data (JSON), created_at | Belongs to Session |

### 7.3 CR Calculator Implementation

**Inputs:**
- AC (integer)
- HP (integer)
- Number of resistances/immunities (count — used for effective HP adjustment)
- Attack bonus (integer, highest)
- Average damage per round (integer — calculated from actions: sum of (hit probability × average damage) for multiattack, or highest single-round burst averaged over 3 rounds)
- Save DC (integer, highest — used if higher effective offensive CR than attack bonus)
- Number of attacks per round

**Algorithm (SRD Dungeon Master's Guide, pp. 274–279):**

1. **Effective HP:** If the creature has 3+ resistances or immunities, multiply HP by the SRD adjustment factor (×2 for resistances to common damage types, ×1.5 for situational). For V1, use: ≥3 resistances → HP ×1.25; ≥3 immunities → HP ×1.5.
2. **Defensive CR lookup:** Find effective HP in the SRD Defensive CR table → base defensive CR. Compare creature AC to expected AC at that CR. For every 2 points AC differs from expected, adjust CR by ±1.
3. **Offensive CR lookup:** Find average damage per round in the SRD Offensive CR table → base offensive CR. Compare attack bonus (or save DC, whichever yields higher CR) to expected value at that CR. For every 2 points of difference, adjust CR by ±1.
4. **Final CR:** Average defensive and offensive CR. Round to nearest standard CR value (0, 1/8, 1/4, 1/2, 1, 2, 3, ..., 30).
5. **XP lookup:** Map final CR to XP from the SRD XP-by-CR table.

**Output:**
```json
{
  "estimated_cr": 6,
  "xp_value": 2300,
  "defensive_cr": 5,
  "offensive_cr": 7,
  "notes": [
    "This creature's attack bonus (+8) exceeds the expected +6 for CR 6. Consider reducing to +7 for a tighter CR 5 fit.",
    "Effective HP (110) places this creature solidly in CR 4-5 defensive range."
  ]
}
```

**Implementation:** Pure Python function in the FastAPI backend. Deterministic. No ML. ~200 lines of code including the lookup tables. Covered by unit tests with known SRD monsters as validation (e.g., Adult Red Dragon should compute to CR 17).

### 7.4 Content Management Strategy

**Recommendation: Flat Markdown/MDX in source control** (not a headless CMS).

| Criteria | Flat MDX in Repo | Headless CMS (Sanity/Contentful) |
|----------|------------------|----------------------------------|
| Version control | Git — full diff history, PRs, rollback | CMS versioning (less granular) |
| Developer workflow | Edit MDX → PR → review → merge → deploy | Edit in CMS UI → publish |
| Non-dev editing | Requires Git knowledge or a PR assistant | Native WYSIWYG editor |
| Cost | $0 | $0–$99/mo depending on tier |
| Deployment | Part of standard CI/CD | Separate API call or webhook-triggered build |
| Offline development | Full offline editing | Requires internet |

**Decision:** Use flat MDX files in the monorepo for V1. Rationale:
1. The content team at launch is 1–2 people who are comfortable with Git.
2. Rules content changes are infrequent (SRD is stable) and benefit from PR review.
3. NPC archetype templates are structured JSON — better suited to a seeded database table than CMS.
4. No runtime CMS dependency reduces infrastructure complexity and cost.
5. If the team scales to include non-technical content editors, migrate to a headless CMS in V2.

**Content ownership:** Designate 1 team member as "Content Lead" responsible for:
- Authoring all plain-English rules summaries (60–80 pages)
- Writing all "Explain it simply" beginner versions
- Creating 30+ NPC archetype templates
- Authoring all character creation quiz questions, descriptions, and personality prompts
- Reviewing homebrew content submitted to community library (V2)

### 7.5 Azgaar FMG Integration Strategy

**Recommendation: Option C — Parse Azgaar export + rebuild rendering in Leaflet.js**

| Option | Effort | Mobile Support | Styling Control | Maintenance Burden | License Risk |
|--------|--------|---------------|----------------|-------------------|--------------|
| **A: iframe embed** | S | Poor (not responsive) | None | Low (Azgaar maintains) | None (MIT) |
| **B: Fork and strip** | XL | Full | Full | Very High (must track upstream) | None (MIT) |
| **C: Parse export + Leaflet** | L | Full | Full | Low (own rendering code) | None (MIT) |

**Rationale for Option C:**
1. Azgaar FMG exports `.map` files as JSON containing all geographic, political, and cultural data. REALM parses this JSON and renders a simplified, interactive map using Leaflet.js with custom tile/SVG layers.
2. The rendered map is read-only and optimized for live play: no editing UI, no generation controls — just geography, borders, cities, and REALM's pin layer on top.
3. Mobile-optimized: Leaflet.js has excellent touch support and responsive behavior.
4. Full styling control: REALM applies its own visual theme (dark mode, REALM color palette) to the rendered map, ensuring visual consistency.
5. Maintenance: REALM owns 100% of the rendering code. Azgaar FMG updates may change the export format, but `.map` format changes are infrequent and well-documented.
6. **License:** MIT License with an explicit clause: "You can produce, without restrictions, any derivative works from the original software and even reap commercial benefits." Zero licensing risk.

**V1 scope:** Support import of Azgaar `.map` files and render world geography + city markers. DM adds REALM pins on top. V2: evaluate embedding generation logic (using Azgaar's algorithms) for in-app map creation.

### 7.6 API Surface (Key Endpoints)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Create account (email + password) |
| POST | `/api/auth/login` | Authenticate and return JWT |
| GET | `/api/auth/discord` | Initiate Discord OAuth flow |
| POST | `/api/campaigns` | Create a new campaign (DM only) |
| GET | `/api/campaigns` | List campaigns for authenticated user |
| GET | `/api/campaigns/:id` | Get campaign details (hub data) |
| POST | `/api/campaigns/:id/join` | Join a campaign via invite code |
| POST | `/api/campaigns/:id/characters` | Create a character in a campaign |
| GET | `/api/campaigns/:id/characters` | List all characters in a campaign |
| PUT | `/api/characters/:id` | Update character data (stats, inventory, HP) |
| POST | `/api/campaigns/:id/sessions` | Create/schedule a new session |
| PUT | `/api/sessions/:id` | Update session (start, end, add recap) |
| GET | `/api/sessions/:id/events` | Get event log for a session |
| POST | `/api/sessions/:id/rolls` | Record a dice roll |
| POST | `/api/campaigns/:id/maps` | Upload/create a map |
| POST | `/api/maps/:id/pins` | Create a map pin |
| POST | `/api/campaigns/:id/monsters` | Create a homebrew monster |
| POST | `/api/monsters/calculate-cr` | Calculate CR from stat block inputs |
| GET | `/api/monsters/srd` | List/search SRD monsters |
| POST | `/api/campaigns/:id/npcs` | Create an NPC |
| GET | `/api/npcs/templates` | List NPC archetype templates |
| GET | `/api/rules/search?q=:query` | Search rules reference content |
| GET | `/api/rules/:slug` | Get a specific rules page (both versions) |
| POST | `/api/campaigns/:id/messages` | Send a chat message |

### 7.7 Security and Safety

**Authentication:**
- Supabase Auth with email + password and Discord OAuth
- JWT tokens with 1-hour expiry + refresh tokens (7-day expiry)
- All API endpoints require valid JWT except: signup, login, Discord OAuth, and public landing page assets

**Campaign Privacy:**
- All campaigns are **invite-only** by default. Joining requires the invite link (contains campaign ID + secret code) or the 6-character join code entered manually.
- No public campaign directory in V1. Campaigns are not discoverable — only accessible via direct invite.
- DM can regenerate the invite code (invalidating previous links) and can remove members.

**Content Moderation (V2 — community homebrew):**
- When community homebrew sharing launches (V2), implement a report/flag system for inappropriate content (offensive names, descriptions, or uploaded images).
- Flagged content is hidden pending review. Review is manual in V1 (product team reviews reports).
- User-uploaded images (portraits, maps) are scanned for NSFW content using a client-side hash check against a known CSAM hash database (e.g., PhotoDNA integration) before upload completes.

**COPPA / Age Safety:**
- Signup requires users to confirm they are 13+ (date of birth field).
- Users under 13 are blocked from account creation.
- No personal data beyond email and display name is collected in V1.
- Privacy policy and Terms of Service must be drafted and reviewed by legal counsel before launch.

---

## 8. MONETIZATION STRATEGY

### Pricing Model

The research is unambiguous: mandatory subscriptions for basic player access "severely throttle growth" [Research §5.6]. Players deeply resent paywalled character classes and hidden essential functionality [Research §5.6]. The TTRPG's inherent multiplayer network effect (1 DM → 4–5 players) means the platform must be free for players to maximize viral adoption [Research §5.7].

**Free Tier (Players and DMs):**
- Unlimited campaign membership (as player)
- Full character creation (quiz and manual mode, SRD content)
- Full Live Session participation (dice rolling, character sheet, map viewing)
- Campaign Hub access (chat, scheduling, session history)
- Rules Reference (full access)
- 1 campaign as DM
- 3 homebrew items (monsters, items, spells combined)
- 1 map upload per campaign (max 5MB)
- Standard dice skins

**DM License — $7.99/month or $59.99/year (one-time annual option):**
- Unlimited campaigns as DM
- Unlimited homebrew content creation
- CR Calculator with detailed analysis
- Unlimited map uploads (max 20MB each)
- 5GB total cloud storage (maps, portraits, assets)
- NPC archetype template library (30+ templates)
- Session Notes & Story Journal (auto-structured recaps)
- Campaign Timeline view
- Priority support

**Pricing rationale:** $7.99/month sits between Roll20's $5/$10 tiers and below Foundry's effective monthly cost ($50 license + $4–$10/mo hosting) [Research §2.1]. The one-time annual option ($59.99 = $5/mo effective) undercuts Roll20's Pro tier and eliminates the "subscription fatigue" that the research identifies as a growth inhibitor. Foundry's one-time purchase model is beloved [Research §2.1] — the annual option captures some of that sentiment.

**Group Campaign Pack — $4.99/month:**
- Purchased by any campaign member (not just DM)
- Unlocks for the entire campaign: premium dice skins (shared tray), expanded map storage (20GB), animated token borders, session mood music integration (Spotify API — curated playlists)
- Social buying mechanic: any member can "gift" the pack to the campaign. This distributes cost across the group and creates social buy-in.

**Cosmetic Marketplace (V2):**
- Premium dice skin packs ($1.99–$4.99)
- Portrait packs — themed illustration sets ($2.99–$6.99)
- Map theme packs — visual overlays for battle maps ($2.99)
- Character card frames and backgrounds ($0.99–$2.99)
- All cosmetics are purely visual. No gameplay advantage.

**Monetization Anti-Patterns to Avoid:**
- ❌ Paywalling SRD character classes or races behind purchases (D&D Beyond does this with non-SRD content — users resent it deeply [Research §2.2])
- ❌ Taking more than 20% of creator revenue in a future marketplace (DMs Guild's 50% cut is the most-cited creator complaint in the research [Research §3.6])
- ❌ Locking basic dice rolling, character sheets, or campaign joining behind any payment
- ❌ USD-only pricing (implement regional pricing before international launch — the research cites this as critical for non-Western markets [Research §5.6])
- ❌ Subscription-gating fog of war or initiative tracking (these are core gameplay features, not premium add-ons)

**V1 Recommendation:** Launch with Free + DM License tiers only. The Group Campaign Pack requires Spotify API integration and cosmetic asset production — defer to 60 days post-launch. Cosmetic marketplace is V2 (requires creator tools, payment processing, and content moderation infrastructure).

---

## 9. LAUNCH PLAN

### 9.1 MVP Scope (P0 Features — Day 1 Ship)

| Feature | Scope for Day 1 |
|---------|-----------------|
| **Auth** | Email + Discord OAuth signup/login |
| **Campaign Hub** | Create campaign, invite link/code, member list, group chat, session scheduling (manual — propose/vote/confirm) |
| **Guided Character Creation** | Personality quiz (6 questions, 8 outcomes) + manual builder. SRD classes (12) and races (9). Flavor prompts. Visual character card with share button. |
| **Live Session Mode** | Uploaded battle map + grid overlay. Token placement/movement. Fog of war (rectangle reveal). Dice rolling (3D animated). Initiative tracker. HP tracker. Condition tracker. Spell slot tracker. DM notes panel. Event log. Session timer. |
| **Rules Reference** | 60–80 hand-authored pages covering conditions, combat actions, ability checks, saving throws, death saves, resting, and spellcasting basics. Beginner toggle. Context-aware lookups from character sheet. Search. |
| **Character Sheet** | Full SRD character sheet: stats, abilities, spells, inventory, traits. Mobile-optimized. Dice rolling integrated. |

**Explicitly NOT in MVP:** World & Map Module (Azgaar integration, map pins, zoom hierarchy), Homebrew Manager, Session Notes, NPC Compendium, Spotify integration, community homebrew sharing, cosmetic marketplace, Group Campaign Pack.

### 9.2 Beta Plan

**Who to recruit (200–300 users):**
- **Cohort A — Beginner groups (50 groups of 4–5):** Recruit via TikTok TTRPG creator partnerships (2–3 creators with 50K+ followers). Offer creators an exclusive "beta access" to share with their audience. Target: complete beginners who have never played a TTRPG.
- **Cohort B — Experienced DMs (50 DMs):** Recruit from r/DMAcademy and r/FoundryVTT. Target: DMs with 1+ years experience who are frustrated with their current stack. These users will stress-test Live Session Mode and provide comparative feedback.
- **Cohort C — Paid GMs (10 GMs):** Recruit from StartPlaying.games. Professional GMs will provide the harshest, most actionable feedback on session pacing, feature gaps, and reliability requirements.

**What to test:**
1. Time-to-first-session (target: ≤2 hours for Cohort A)
2. Session completion rate (target: ≥80% of started sessions complete without platform-caused interruption)
3. Character creation completion rate (target: ≥90% of started quiz flows complete)
4. Mobile player experience (measure % of players who join from phone vs. desktop)
5. DM satisfaction (post-session survey: NPS + open-ended feedback)
6. Real-time sync reliability (measure latency P95 and error rates during peak concurrent sessions)

**Beta duration:** 6 weeks. Week 1–2: onboarding and first sessions. Week 3–4: feature iteration based on feedback. Week 5–6: stability and performance hardening.

### 9.3 Community Launch Strategy

| Channel | Strategy | Timing |
|---------|----------|--------|
| **Reddit** | Post launch announcement to r/DnD (3.6M members), r/DMAcademy (1M), r/rpg (2.2M), r/FoundryVTT (70K). Position as "the anti-Roll20" — one app, zero config, mobile-first. Include a 90-second video demo. Follow Reddit self-promotion rules (engage in comments, don't spam). | Week of launch |
| **TikTok** | Partner with 5–8 TTRPG creators (10K–200K followers) for sponsored "first session" videos. Creators receive free DM License for life. Video format: "I got my non-gamer friends to play D&D using ONE app — here's what happened." | 1 week pre-launch + launch week |
| **YouTube** | Reach out to mid-tier TTRPG channels (Taking20, Ginny Di, XP to Level 3, Bob World Builder) for honest review/first-look videos. Provide early access 2 weeks before launch. | 2 weeks pre-launch |
| **Discord** | Post in 10–15 large TTRPG Discord servers (Critical Role, D&D Beyond, Foundry VTT community). Offer a "founding member" badge for users who sign up in the first month. | Launch week |
| **StartPlaying.games** | Direct outreach to top 50 paid GMs. Offer free DM License + a "Featured on REALM" badge. Paid GMs who adopt REALM bring their paying player base with them. | 2 weeks pre-launch |
| **Product Hunt** | Launch on Product Hunt with a focus on the "Discord met Among Us met Notion" positioning. Target the "developer tools" and "gaming" categories. | Launch day |

### 9.4 Week 1 Metrics Dashboard

| Metric | Target | Measurement |
|--------|--------|-------------|
| Signups (total) | 2,000 | Auth system |
| Campaigns created | 400 | Database |
| Campaign groups ≥3 members | 200 | Database |
| Character creation started | 1,500 | Analytics event |
| Character creation completed | 1,200 (80%) | Analytics event |
| Quiz mode vs. manual mode split | 70% quiz / 30% manual | Analytics event |
| Live sessions started | 100 | Database |
| Live sessions completed (≥30 min) | 70 (70%) | Database |
| Median session duration | ≥45 min | Database |
| Mobile vs. desktop player split | ≥40% mobile | Analytics |
| Dice rolls per session | ≥50 (median) | Event log |
| Crash/error rate during live session | ≤2% of sessions | Error tracking |
| DM License conversions | 20 (5% of DMs) | Payment system |

---

## 10. RISKS & OPEN QUESTIONS

### 10.1 Top 5 Product Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| **"2-hour" promise is unrealistic for all-beginner groups.** Character creation alone may take 30+ minutes per player (×4 players = 2 hours before play begins). | High | Parallelize character creation (all 4 players create simultaneously). Target 15–20 min per player in quiz mode. The 2-hour clock starts after the DM creates the campaign — character creation happens asynchronously before the scheduled session. |
| **No voice/video breaks the "one app" promise.** Users will immediately notice they still need Discord for voice. | High | Be transparent: V1 marketing says "bring your voice chat." Prominently link to Discord in the Campaign Hub. Plan WebRTC voice integration for V2 (P0 in V2 roadmap). |
| **The "Curious Normie" DM doesn't exist at scale.** Even with guided tools, someone in the group must accept the DM role. If no one does, the group still disbands (the same 60–70% problem the research identifies). | High | Invest heavily in making DM onboarding feel safe and achievable: in-app tutorial encounter with step-by-step DM prompts, pre-built "first session" adventure module (a simple tavern brawl), and messaging that positions DMing as "being the narrator, not the expert." Long-term (V2+): explore a "rotating DM" mode where the app provides structured one-shot adventures that any player can run. |
| **Content authoring is a bottleneck.** 60–80 rules pages, 30+ NPC templates, 12 class descriptions, 9 race descriptions, quiz content — all hand-authored. If content is late, the app ships feeling empty. | Medium | Begin content authoring immediately (parallel to engineering). Hire a dedicated content writer with TTRPG experience. Use community beta testers to review and QA content before launch. |
| **Homebrew DMs won't migrate their existing campaigns.** The friction of re-creating characters, re-uploading maps, and re-entering lore is too high without import tools. | Medium | V1 accepts this: REALM is positioned for *new* campaigns, not migration. V2 adds D&D Beyond character import (if API is available), bulk map upload, and structured lore import from Markdown/JSON. Raj's journey acknowledges re-entry cost but frames it as a 1-time investment. |

### 10.2 Top 5 Technical Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Real-time sync latency under load.** Supabase Realtime may not handle 100+ concurrent sessions with 5 users each broadcasting token moves, dice rolls, and chat. | High | Load test early (beta week 1) with simulated concurrent sessions. Supabase Realtime scales via Postgres replication — monitor connection limits and upgrade plan tiers proactively. Fallback: degrade to polling (500ms interval) if WebSocket connections are exhausted. |
| **3D dice rendering performance on low-end mobile devices.** Three.js or equivalent may stutter on budget Android phones. | Medium | Implement a "lightweight dice" fallback: 2D animated dice with CSS animations instead of WebGL. Auto-detect device capability via GPU profiling or user-selectable setting. Test on budget devices (sub-$200 Android phones) during beta. |
| **Large battle map images cause slow load times on mobile.** A 10MB JPEG over a 4G connection takes 5–10 seconds to load. | Medium | Server-side image processing on upload: auto-generate a progressive JPEG and a low-res thumbnail. Serve the thumbnail immediately, then progressive-load the full image. Implement Leaflet.js tile-based loading for maps >5MB. |
| **Azgaar `.map` file parsing breaks on format changes.** Azgaar FMG is actively developed; export format may change without notice. | Low | Pin to a known working version of the `.map` format. Document supported format version in the import UI. Monitor Azgaar FMG releases for format changes. Since this is a P1 feature (not MVP), there is time to stabilize before launch. |
| **Supabase vendor lock-in.** Auth, Realtime, Storage, and Database are all Supabase. If Supabase has an outage, REALM is fully down. | Medium | Supabase is built on open-source components (Postgres, GoTrue, Realtime). In an extreme scenario, REALM can self-host these components. For V1, accept the vendor dependency — the speed-to-market benefit outweighs the risk. Monitor Supabase status page and implement graceful degradation (cached character sheets, offline DM notes). |

### 10.3 Licensing Risk

| Dependency | License | Risk | Recommendation |
|------------|---------|------|----------------|
| **Azgaar FMG** | MIT License. Explicitly permits derivative works, commercial use, and sale of derivative products. | **Zero.** The MIT license is the most permissive open-source license. The only requirement is including the copyright notice and license text in derivative works. | Include the Azgaar FMG copyright notice in REALM's "Acknowledgments" or "Open Source Licenses" page. No further action needed. |
| **D&D 5e SRD** | OGL 1.0a (for SRD 5.0) or Creative Commons CC-BY-4.0 (for SRD 5.1, released January 2023). | **Low with CC-BY-4.0.** The CC-BY-4.0 SRD 5.1 is irrevocable and requires only attribution. The OGL 1.0a SRD 5.0 carries residual risk from Wizards of the Coast's 2023 OGL controversy — they attempted to revoke it before community backlash. | **Use SRD 5.1 under CC-BY-4.0 exclusively.** It is legally irrevocable, requires only attribution, and includes all core mechanics. Include WotC attribution per CC-BY-4.0 requirements. Do NOT include any content from the PHB, DMG, or Monster Manual that is outside the SRD (e.g., specific subclasses like "Hexblade Warlock" are not in the SRD). |
| **Spotify API** | Spotify Developer Terms of Service. Free for personal/commercial use with attribution. | **Low.** The API allows playback control for Spotify Premium users only. Non-Premium users see the Spotify integration but cannot play music. Spotify can revoke API access at any time per their ToS. | Treat Spotify integration as a "nice-to-have" enhancement, not a core feature. Music plays via the user's own Spotify Premium account. REALM curates playlists but does not host audio. If API access is revoked, the feature degrades gracefully (playlist links open in Spotify app instead). |

### 10.4 Open Questions Requiring Founder Decision

| # | Question | Options | Recommendation |
|---|----------|---------|----------------|
| 1 | **Who owns content authoring?** The product requires 60–80 hand-authored rules pages, 30+ NPC templates, and all character creation quiz content before launch. | (A) Hire a dedicated content writer (B) Founder authors content (C) Contract a freelance TTRPG writer | **(A)** — The volume and quality bar require a dedicated person. Budget 6–8 weeks of full-time work. |
| 2 | **Should V1 include the Session Zero checklist?** It's referenced in the journeys but not listed as a standalone feature in the brief. | (A) Include as part of Campaign Hub (P0) (B) Defer to post-MVP | **(A)** — The research ranks systematized Session Zero as a combined score 8/10 opportunity [Research Appendix B row 7]. It's low-complexity (a structured form with vote tallying) and directly addresses beginner group churn. |
| 3 | **CR calculator scope: account for spellcasting?** The SRD method for spellcasting creatures is complex (evaluate each spell's damage/utility). | (A) V1 uses simplified attack/damage method (B) V1 includes full spellcaster evaluation | **(A)** — Ship the simplified version. It covers 80% of homebrew monsters. Add spellcaster-specific logic in a V1.1 patch based on DM feedback. |
| 4 | **NPC archetype library: how many at launch?** The brief says 30+. | (A) 30 archetypes (B) 50 archetypes (C) 20 archetypes + community submissions | **(A)** — 30 is sufficient for launch. Increase to 50 by month 3 based on DM usage patterns. |
| 5 | **Character portability across campaigns?** | (A) Characters are scoped to one campaign (B) Characters can be cloned to new campaigns (C) Characters are global and join any campaign | **(B)** — Clone gives flexibility without the level-mismatch nightmare of option C. |
| 6 | **Voice/video: when does it become P0?** | (A) V2 (6 months post-launch) (B) V3 (12+ months) (C) Never — Discord integration is sufficient | **(A)** — The research ranks this as the #1 MVP feature by impact. Every month without it undermines the "one app" promise. |
| 7 | **Regional pricing at launch?** | (A) USD-only at launch, regional pricing in 3 months (B) Launch with regional pricing for INR, BRL, and PHP | **(A)** — Implement Stripe's regional pricing after validating the core payment flow. Target INR as the first regional currency within 90 days. |
| 8 | **Animated battle maps (MP4/WebM) support?** | (A) V1 supports static images only (B) V1 supports animated maps | **(A)** — Animated maps cause severe performance issues on mobile and low-end devices [Research §6.3]. Defer to V2 with a performance-gated rollout. |
| 9 | **Maximum campaign size?** The brief says 3–5 players. | (A) Hard cap at DM + 5 players (B) Soft cap at DM + 5, allow up to DM + 7 with warning (C) No cap | **(B)** — Research says >5 players degrades combat pacing [Research §4.6], but some groups play with 6–7. Show a warning but allow it. |
| 10 | **Community homebrew sharing in V1?** | (A) All homebrew is campaign-private in V1 (B) DMs can publish homebrew to a public community library | **(A)** — Community sharing requires content moderation infrastructure that doesn't exist in V1. Defer to V2. |

### 10.5 Tensions Between Research and No-AI Constraint

The founder brief explicitly prohibits all third-party AI/LLM services. The research identifies several areas where AI-powered competitors (Shard, Demiplane, AI Dungeon, Quest Portal) offer capabilities that REALM must address with non-AI alternatives.

| Tension | AI Competitor Capability | REALM's Non-AI Alternative | Gap Severity | Recommendation |
|---------|-------------------------|---------------------------|--------------|----------------|
| **Character creation suggestions** | AI-powered competitors generate personalized class/race recommendations based on free-text personality descriptions. | REALM uses a static decision-tree quiz mapping personality answers to curated outcomes. The quiz is less flexible but more predictable and never hallucinates. | **Low — Acceptable.** The quiz approach is validated by the research's recommendation for a "Duolingo-style visual quiz" [Research §5.1]. Beginners don't want infinite flexibility; they want confident guidance. | Ship as designed. The constraint is actually a feature — curated recommendations feel authoritative, not random. |
| **NPC personality generation** | AI tools generate unique NPC personalities, dialogue, and backstories on demand. | REALM provides 30+ hand-authored archetype templates that DMs customize. Templates are high-quality but finite. | **Medium — Address with volume.** 30 archetypes cover common tropes. DMs who want truly unique NPCs must author from scratch. | Launch with 30. Expand to 50+ within 3 months. Open community submissions in V2 to crowdsource diversity. The quality bar of hand-authored templates exceeds AI-generated content for consistency and tone. |
| **Session recap narrative generation** | AI-powered tools generate prose-style session summaries that read like short stories. | REALM generates structured template recaps from event log data + DM-authored inputs. The result reads as a formatted log, not a narrative. | **Medium — Acceptable with positioning.** | Market this as a feature: "Your recap is real — built from actual dice rolls and real moments, not fabricated by an algorithm." The DM's authored input (key events, cliffhanger) provides narrative color. The event log provides accuracy no AI can match. |
| **Rules explanations / Q&A** | AI chatbots answer natural-language rules questions ("Can I cast Shield as a reaction during my own turn?"). | REALM provides searchable, pre-authored rules summaries with a beginner toggle. Context-aware lookups from the character sheet. No free-form Q&A. | **High — Needs design mitigation.** Users will expect to type a question and get an answer. A search box that returns page-level results (not sentence-level answers) will feel frustrating. | Invest in excellent search UX: full-text search with highlighted keyword matches, "Did you mean...?" suggestions, and high-quality FAQ entries for the 100 most-asked beginner questions (sourced from r/DnD, r/DMAcademy). This closes 80% of the gap without AI. The remaining 20% (complex edge cases) links to the full SRD. |
| **CR/balance estimation for complex homebrew** | AI tools can evaluate multi-ability monsters, synergistic class features, and item interactions holistically. | REALM's CR calculator uses the SRD's arithmetic method, which handles single-creature stat blocks well but cannot evaluate synergies (e.g., "this monster's Frightened aura + high damage creates a death spiral"). | **Low — Acceptable for V1.** The SRD method is the industry standard, used by WotC themselves. No existing tool (including AI-powered ones) reliably evaluates homebrew synergies. | Ship the SRD method. Add plain-English caveats to the output: "This estimate evaluates raw stats only. Abilities that disable or control enemies (stun, fear, charm) can make a creature significantly more dangerous than its CR suggests." |
| **Procedural adventure/encounter generation** | AI DM tools (Quest Portal, Shard) generate encounter descriptions, room layouts, and plot hooks on demand. | REALM provides no adventure generation in V1. DMs author their own content or use pre-built "first session" tutorial modules. | **High — Intentional scope cut.** This is a deep feature that no non-AI system can replicate well. | Acknowledge the gap. Do not attempt a rule-based adventure generator — it will produce bland, formulaic content. Instead, invest in high-quality, hand-authored starter adventures (3–5 one-shot modules) that DMs can run out of the box. Position REALM as the tool that makes *your* story shine, not a tool that tells the story for you. |

---

*End of PRD — Version 1.0*
