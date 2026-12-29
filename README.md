# g0437 Flying Carpet

A 2D fantasy game built with **HTML5**, **CSS3**, and **JavaScript (Canvas 2D)**.

## Features (Phases 1–20)
- **Level 4 Completion, Final Storm Escape & Level 5 Unlock (Phase 20)**:
  - **Final Storm Escape** challenge in **Level 4: Storm Kingdom**: unlocking **`FINAL EXIT`** strictly requires **all `10 / 10` stars**, **all `6 / 6` crystals**, AND **all `2 / 2` locked storm gates opened** (all **`4` magical switches** activated!).
  - Opening the final locked gate triggers the dramatic **`FINAL STORM ESCAPE!`** surge and clears obstacles, wind zones, and lightning zones along the portal approach.
  - **Victory Screen** with rotating rainbow aurora halo, **56 confetti/star pieces**, floating crown, **Final Score**, **Coins Collected**, **Stars**, **Crystals**, **Remaining Lives**, **Life Bonus**, **Time**, and **`Level 5: Sky Temple Unlocked!`** notice.
  - **Level 5: Sky Temple** is strictly **locked** until Level 4 is completed (`localStorage` persisted), featuring a radiant sunlit marble-and-gold sky realm with `12` stars, `10` coins, `6` crystals, and **`TEMPLE PORTAL`**.
- **Energy & Health Management (Phase 19)**: Health bar beside 3 hearts, limited magic mode (`3.5/s`) in Level 4, **5 glowing Energy Refill Orbs**, Full-Reserve & Mastery bonuses, and bonus coins restoring Energy + Magic.
- **Magical Switches & Locked Gates (Phase 18)**, **Lightning Obstacles (Phase 17)**, **Level 4: Storm Kingdom (Phase 16)**, **Level 3 Completion & Level 4 Unlock (Phase 15)**, **Magic Shield Ability (Phase 14)**, **Crystal Collection System (Phase 13)**, **Rotating Gates & Narrow Paths (Phase 12)**, **Level 3: Crystal Cave (Phase 11)**, **Level 2 Completion & Level 3 Unlock (Phase 10)**, **Coins & Energy Boost (Phase 9)**, **Wind Mechanics (Phase 8)**, **Moving Obstacles (Phase 7)**, **Level 2: Windy Valley (Phase 6)**, **Level 1 Completion & Level 2 Unlock (Phase 5)**, **Stars, Scoring & Finish Portal (Phase 4)**, **Obstacles & 3 Lives (Phase 3)**, **Smooth Carpet Movement & Multi-Touch Controls (Phase 2)**, and **Menu/Settings/Audio (Phase 1)**.

## Project Structure
```text
Flying Carpet/
├── index.html        # App shell, 5-level selector, L2/L3/L4 intros, HUD & victory modal
├── css/
│   └── styles.css    # Responsive fantasy UI, health/energy/magic bars, aurora & confetti
└── js/
    ├── config.js     # Themes (Sky Garden, Windy Valley, Crystal Cave, Storm Kingdom, Sky Temple)
    ├── audio.js      # Procedural Web Audio chimes, energy, switch, gate, lightning & shield SFX
    ├── world.js      # Clouds, alpine mountains, waterfalls, crystal cave, castles & rain
    ├── level1.js     # Reusable Levels 1–5 engine (orbs, switches, gates, lightning & portals)
    ├── carpet.js     # Flying carpet physics, limited magic mode, Shield, Energy/Boost & VFX
    └── game.js       # Main loop, Storm Escape, victory FX, sequential unlock guards & HUD
```

## Controls
- **Laptop / Desktop**: `Arrow Keys` or `W/A/S/D` to steer, `Space` / `Shift` to Boost (Energy), **`E` / `Q`** for **Magic Shield** (Magic Energy), Mouse Drag to follow pointer, `P` / `Esc` to Pause (`Enter` / `Space` begins from Intro screens).
- **Mobile / Touch**: Circular Touch Pad, **Boost** button, **Shield** button, or direct drag on the sky canvas.

## How to Run
Open `index.html` directly in any modern browser (uses classic script tags so it works via `file://` as well as any local static HTTP server with zero build steps).
