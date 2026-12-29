# g0437 Flying Carpet

A 2D fantasy game built with **HTML5**, **CSS3**, and **JavaScript (Canvas 2D)**.

## Features (Phases 1–19)
- **Energy & Health Management (Phase 19)**:
  - Live **Health Bar** (`#hud-health-fill`, green → amber → coral-red) synced beside the **3 glowing hearts** (`#hud-lives`).
  - **Limited Magic Energy Mode in Level 4**: passive Magic recharge drops from `12/s` (Levels 1–3) to **`3.5/s`** in **Storm Kingdom**, making tactical resource collection rewarding.
  - **5 glowing Energy Refill Orbs** in Level 4: restore **`+35` Boost Energy** & **`+35` Magic Energy** + **`+75` pts** (plus **`+50` Full-Reserve Bonus** when both meters are `>= 85%`, and **`+200` Energy Mastery Bonus** upon grabbing all `5 / 5`!).
  - Bonus coins in Level 4 restore **`+15` Boost Energy** AND **`+10` Magic Energy**; strict unique-ID duplicate protection.
- **Magical Switches & Locked Gates (Phase 18)**, **Lightning Obstacles (Phase 17)**, **Level 4: Storm Kingdom Environment & Intro Screen (Phase 16)**, **Level 3 Completion, Crystal Exit Portal & Level 4 Unlock (Phase 15)**, **Magic Shield Ability (Phase 14)**, **Crystal Collection System (Phase 13)**, **Rotating Gates & Narrow Paths (Phase 12)**, **Level 3: Crystal Cave (Phase 11)**, **Level 2 Completion & Level 3 Unlock (Phase 10)**, **Coins & Energy Boost (Phase 9)**, **Wind Mechanics (Phase 8)**, **Moving Obstacles (Phase 7)**, **Level 2: Windy Valley (Phase 6)**, **Level 1 Completion & Level 2 Unlock (Phase 5)**, **Stars, Scoring & Finish Portal (Phase 4)**, **Obstacles & 3 Lives (Phase 3)**, **Smooth Movement & Multi-Touch Controls (Phase 2)**, and **Menu/Settings/Audio (Phase 1)**.

## Project Structure
```text
Flying Carpet/
├── index.html        # App shell, 2x2 level selector, L2/L3/L4 intros, HUD & modals
├── css/
│   └── styles.css    # Responsive fantasy UI, health/energy/magic bars, storm & puzzle styling
└── js/
    ├── config.js     # Themes (Sky Garden, Windy Valley, Crystal Cave, Storm Kingdom) & locks
    ├── audio.js      # Procedural Web Audio chimes, energy, switch, gate, lightning & shield SFX
    ├── world.js      # Sky clouds, alpine mountains, waterfalls, crystal cave, castles & rain
    ├── level1.js     # Levels 1–4 engine (orbs, switches, locked gates, lightning, wind & collectibles)
    ├── carpet.js     # Flying carpet physics, limited magic mode, Shield, Energy/Boost & VFX
    └── game.js       # Main loop, health/energy/magic/puzzle HUD & sequential unlock guards
```

## Controls
- **Laptop / Desktop**: `Arrow Keys` or `W/A/S/D` to steer, `Space` / `Shift` to Boost (Energy), **`E` / `Q`** for **Magic Shield** (Magic Energy), Mouse Drag to follow pointer, `P` / `Esc` to Pause (`Enter` / `Space` begins from Intro screens).
- **Mobile / Touch**: Circular Touch Pad, **Boost** button, **Shield** button, or direct drag on the sky canvas.

## How to Run
Open `index.html` directly in any modern browser (uses classic script tags so it works via `file://` as well as any local static HTTP server with zero build steps).
