# g0437 Flying Carpet

A 2D fantasy game built with **HTML5**, **CSS3**, and **JavaScript (Canvas 2D)**.

## Features (Phases 1–25 — Complete Edition)
- **Final Game Completion, Pause Controls & Grand Victory Screen (Phase 25)**:
  - Complete **Pause menu** featuring **Resume**, **Restart Level**, **Sound On/Off**, **Settings**, **Instructions**, and **Return to Title**.
  - Full **`localStorage` progress saving & sequential unlocking** across all 5 realms (`L1 → L2 → L3 → L4 → L5`), per-level best scores, and cumulative campaign statistics (total stars, coins, crystals, obstacles cleared, flight time, Guardian waves dodged, and victories).
  - **Grand Victory Screen** on completing Level 5: Sky Temple with animated golden confetti, campaign total best score, L1–L5 realm score badges, cumulative stats, and **Credits**.
- **Level 5: Magical Guardian Challenge (Phase 24)**:
  - Once all 12 stars, 6 crystals, and the Golden Gate are cleared, the animated **Celestial Sky Guardian** descends to protect the Sky Temple exit (6 sweeping light wings, rotating sacred rune halo, glowing chest crystal, floating sun crown, and telegraph charge orb).
  - Releases **6 waves** across 3 fair alternating patterns (targeted crescent, twin split arcs with safe middle corridor, and high-low fan) that players dodge using carpet controls, Boost, and Magic Shield (`+100 pts` per wave dodged!).
  - Completing the trial triggers a **multi-ring golden supernova completion animation** (`+500 GUARDIAN BONUS!`), Guardian ascension, celebratory HUD update, and opens the **Temple Portal** directly behind it.
- **Level 5: Final Magical Switch Challenge (Phase 23)**:
  - **3 Glowing Golden Magical Switches** (`1`, `2`, `3`) placed fairly across Sky Temple — fly near each one to ignite radiant golden halos, orbiting sparkles, burst VFX, and animated tether beams toward the **Golden Gate**.
  - Opening all 3 switches slides open the ornate **Golden Gate** and starts a fair **15.0s countdown timer** (pause-safe, visible both above the gate and in the live HUD pill).
  - Clearing the gate awards **`+250 pts`** and unlocks the **Temple Portal** (once all 12 stars & 6 crystals are also collected); letting the timer expire **fairly resets** the gate and switches ahead with **zero lives lost**.
- **Level 5: Ultimate Obstacle Course (Phase 22)**:
  - **4 Escalating Stages** inside Level 5 Sky Temple (**Sunlit Approach**, **Wind & Blades**, **Storm Gauntlet**, **Celestial Trial**) with smooth speed/rotation scaling and a live HUD **Stage** indicator (`1 / 4` → `4 / 4`) plus stage transition banners.
  - Combines **moving golden tempest clouds**, **wind zones** (Updraft/Downdraft/Tailwind/Headwind), **rotating celestial gates** with angular glow trails, **gold-marble crystal barriers & narrow flying paths** (guaranteed `>= 148px` playable gap), and **cycling golden-cyan lightning strikes** with anti-overlap protection against narrow gaps.
  - Right-edge warning badges for approaching **GATE**, **PATH**, and **BOLT** hazards, fair obstacle spacing, and full collision/shield verification.
- **Level 5: Sky Temple — Golden Fantasy Finale (Phase 21)**:
  - Radiant sapphire-to-champagne-gold sky with glowing giant sun, **sacred rotating sun halo rings**, and **floating golden sky lanterns**.
  - **Floating Golden Sky Temples** featuring stepped ivory-and-gold marble terraces, **fluted golden pillars**, sweeping gold dome roofs crowned with sun spires, glowing cyan sanctuary cores, hanging eaves lanterns, and **twin magical cascading waterfalls**.
  - High-craft **Golden Temple Sanctuary** obstacles (`_drawGoldenTempleObstacle`), drifting golden blossom petals, and dedicated **Final-Level Introduction Screen** (`#modal-level5-intro`).
  - Keeps ALL flying carpet controls & abilities (**Energy Boost**, **Magic Shield**, **Health Bar & 3 Lives**, **12 stars**, **10 coins**, **6 crystals**, and **`TEMPLE PORTAL`**).
- **Level 4 Completion, Final Storm Escape & Level 5 Unlock (Phase 20)**, **Energy & Health Management (Phase 19)**, **Magical Switches & Locked Gates (Phase 18)**, **Lightning Obstacles (Phase 17)**, **Level 4: Storm Kingdom (Phase 16)**, **Level 3 Completion, Crystal Exit Portal & Level 4 Unlock (Phase 15)**, **Magic Shield Ability (Phase 14)**, **Crystal Collection System (Phase 13)**, **Rotating Gates & Narrow Paths (Phase 12)**, **Level 3: Crystal Cave (Phase 11)**, **Level 2 Completion & Level 3 Unlock (Phase 10)**, **Coins & Energy Boost (Phase 9)**, **Wind Mechanics (Phase 8)**, **Moving Obstacles (Phase 7)**, **Level 2: Windy Valley (Phase 6)**, **Level 1 Completion & Level 2 Unlock (Phase 5)**, **Stars, Scoring & Finish Portal (Phase 4)**, **Obstacles & 3 Lives (Phase 3)**, **Smooth Carpet Movement & Multi-Touch Controls (Phase 2)**, and **Menu/Settings/Audio (Phase 1)**.

## Project Structure
```text
Flying Carpet/
├── index.html        # App shell, 5-level selector, L2–L5 intros, HUD & victory modal
├── css/
│   └── styles.css    # Responsive fantasy UI, golden temple styling, bars, aurora & confetti
└── js/
    ├── config.js     # All 5 realm themes (Sky Garden → Sky Temple) & unlock persistence
    ├── audio.js      # Procedural Web Audio chimes, energy, switch, gate, lightning & shield SFX
    ├── world.js      # Floating temples, castles, mountains, crystal cave, lanterns & rain
    ├── level1.js     # Reusable Levels 1–5 engine (all obstacles, puzzles, orbs & portals)
    ├── carpet.js     # Flying carpet physics, Magic Shield, Energy/Boost, wind push & VFX
    └── game.js       # Main loop, L2–L5 intros, Storm Escape, victory FX & HUD bindings
```

## Controls
- **Laptop / Desktop**: `Arrow Keys` or `W/A/S/D` to steer, `Space` / `Shift` to Boost (Energy), **`E` / `Q`** for **Magic Shield** (Magic Energy), Mouse Drag to follow pointer, `P` / `Esc` to Pause (`Enter` / `Space` begins from Intro screens).
- **Mobile / Touch**: Circular Touch Pad, **Boost** button, **Shield** button, or direct drag on the sky canvas.

## How to Run
Open `index.html` directly in any modern browser (uses classic script tags so it works via `file://` as well as any local static HTTP server with zero build steps).
