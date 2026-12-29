# g0437 Flying Carpet

A 2D fantasy game built with **HTML5**, **CSS3**, and **JavaScript (Canvas 2D)**.

## Features (Phases 1–18)
- **Magical Switches & Locked Gates Puzzle in Level 4 (Phase 18)**:
  - **2 linked switch-and-gate puzzles** (`GATE I` & `GATE II`) in **Level 4: Storm Kingdom** (**Levels 1–3 remain unaffected**).
  - Fly near glowing proximity **Magical Switches** (`I` / `II`) to light up their runes (blazing emerald-gold halo, orbiting sparkles, dashed tether beam toward the linked gate, `+15` Magic Energy, `playSwitchOn()` SFX).
  - Activating both required switches slides the heavy ornate **Locked Storm Gate** smoothly apart (`+150` bonus pts, `playGateOpen()` SFX, burst VFX); unactivated switches loop ahead and locked gates wait cleanly on the right so players are never soft-locked.
  - Clear puzzle instructions in the Level 4 Intro Screen and live **`Gates 0 / 2`** HUD indicator.
- **Lightning Obstacles in Level 4 (Phase 17)**, **Level 4: Storm Kingdom Environment & Intro Screen (Phase 16)**, **Level 3 Completion, Crystal Exit Portal & Level 4 Unlock (Phase 15)**, **Magic Shield Ability (Phase 14)**, **Crystal Collection System (Phase 13)**, **Rotating Gates & Narrow Paths (Phase 12)**, **Level 3: Crystal Cave (Phase 11)**, **Level 2 Completion & Level 3 Unlock (Phase 10)**, **Coins & Energy Boost (Phase 9)**, **Wind Mechanics (Phase 8)**, **Moving Obstacles (Phase 7)**, **Level 2: Windy Valley (Phase 6)**, **Level 1 Completion & Level 2 Unlock (Phase 5)**, **Stars, Scoring & Finish Portal (Phase 4)**, **Obstacles & 3 Lives (Phase 3)**, **Smooth Movement & Multi-Touch Controls (Phase 2)**, and **Menu/Settings/Audio (Phase 1)**.

## Project Structure
```text
Flying Carpet/
├── index.html        # App shell, 2x2 level selector, L2/L3/L4 intros, HUD & modals
├── css/
│   └── styles.css    # Responsive fantasy UI, storm & puzzle styling, shield & wind HUD
└── js/
    ├── config.js     # Themes (Sky Garden, Windy Valley, Crystal Cave, Storm Kingdom) & locks
    ├── audio.js      # Procedural Web Audio chimes, switch, gate, lightning, shield & star SFX
    ├── world.js      # Sky clouds, alpine mountains, waterfalls, crystal cave, castles & rain
    ├── level1.js     # Levels 1–4 engine (switches, locked gates, lightning, wind & collectibles)
    ├── carpet.js     # Flying carpet physics, Magic Shield, Energy/Boost, wind push & VFX
    └── game.js       # Main loop, puzzle/victory/unlock logic & HUD bindings
```

## Controls
- **Laptop / Desktop**: `Arrow Keys` or `W/A/S/D` to steer, `Space` / `Shift` to Boost (Energy), **`E` / `Q`** for **Magic Shield** (Magic Energy), Mouse Drag to follow pointer, `P` / `Esc` to Pause (`Enter` / `Space` begins from Intro screens).
- **Mobile / Touch**: Circular Touch Pad, **Boost** button, **Shield** button, or direct drag on the sky canvas.

## How to Run
Open `index.html` directly in any modern browser (uses classic script tags so it works via `file://` as well as any local static HTTP server with zero build steps).
