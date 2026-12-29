/* global window */
(function (global) {
  'use strict';

  var STAR_COUNT = 5;
  var STAR_POINTS = 100;

  // Curated Level 1: Sky Garden obstacle course blueprint.
  // Each obstacle stays stationary at its fixed sky altitude (yRatio) as the carpet flies past.
  var LEVEL1_PATTERN = [
    { gapX: 0, type: 'cloud', yRatio: 0.30, size: 1.0 },
    { gapX: 340, type: 'rock', yRatio: 0.68, size: 1.04 },
    { gapX: 350, type: 'island', yRatio: 0.36, size: 0.95 },
    { gapX: 380, type: 'cloud', yRatio: 0.74, size: 1.06 },
    { gapX: 350, type: 'rock', yRatio: 0.28, size: 1.0 },
    { gapX: 370, type: 'island', yRatio: 0.68, size: 1.04 },
    { gapX: 390, type: 'cloud', yRatio: 0.46, size: 1.0 },
    { gapX: 350, type: 'rock', yRatio: 0.22, size: 0.95 },
    { gapX: 340, type: 'island', yRatio: 0.72, size: 0.98 },
    { gapX: 360, type: 'cloud', yRatio: 0.24, size: 0.98 },
    { gapX: 360, type: 'rock', yRatio: 0.56, size: 1.08 },
    { gapX: 380, type: 'island', yRatio: 0.30, size: 1.0 }
  ];

  // Level 2: Windy Valley moving obstacle blueprint.
  // Each obstacle has a distinct movement speed and smooth, predictable motion axis.
  var LEVEL2_PATTERN = [
    { gapX: 0, type: 'cloud', yRatio: 0.34, size: 1.0, moveAxis: 'y', moveSpeed: 1.05, moveAmp: 34 },
    { gapX: 340, type: 'platform', yRatio: 0.66, size: 1.0, moveAxis: 'x', moveSpeed: 0.92, moveRangeX: 62 },
    { gapX: 360, type: 'rock', yRatio: 0.30, size: 1.02, moveAxis: 'y', moveSpeed: 1.48, moveAmp: 38 },
    { gapX: 370, type: 'island', yRatio: 0.70, size: 0.96, moveAxis: 'y', moveSpeed: 0.72, moveAmp: 20 },
    { gapX: 350, type: 'platform', yRatio: 0.36, size: 1.05, moveAxis: 'x', moveSpeed: 1.24, moveRangeX: 74 },
    { gapX: 360, type: 'cloud', yRatio: 0.64, size: 1.04, moveAxis: 'y', moveSpeed: 1.38, moveAmp: 40 },
    { gapX: 370, type: 'rock', yRatio: 0.44, size: 0.98, moveAxis: 'y', moveSpeed: 1.82, moveAmp: 44 },
    { gapX: 360, type: 'platform', yRatio: 0.74, size: 0.98, moveAxis: 'x', moveSpeed: 1.42, moveRangeX: 68 },
    { gapX: 360, type: 'island', yRatio: 0.28, size: 0.98, moveAxis: 'y', moveSpeed: 0.84, moveAmp: 24 },
    { gapX: 340, type: 'cloud', yRatio: 0.48, size: 1.0, moveAxis: 'y', moveSpeed: 1.22, moveAmp: 36 },
    { gapX: 370, type: 'rock', yRatio: 0.68, size: 1.06, moveAxis: 'y', moveSpeed: 1.64, moveAmp: 42 },
    { gapX: 380, type: 'platform', yRatio: 0.28, size: 1.0, moveAxis: 'x', moveSpeed: 1.12, moveRangeX: 78 }
  ];

  // Level 5: Sky Temple — Ultimate Staged Obstacle Course (4 escalating stages)
  // Combines moving clouds, floating temples, rocks, platforms, wind zones,
  // rotating gates, crystal barriers, narrow flying paths & cycling lightning
  // while keeping generous gaps and reaction time so every stage stays fair.
  var LEVEL5_STAGE_INFO = {
    1: { number: 1, name: 'Sunlit Approach', distance: 0, speedMul: 0.94, rotMul: 0.88 },
    2: { number: 2, name: 'Wind & Blades', distance: 2000, speedMul: 1.00, rotMul: 0.98 },
    3: { number: 3, name: 'Storm Gauntlet', distance: 4400, speedMul: 1.06, rotMul: 1.06 },
    4: { number: 4, name: 'Celestial Trial', distance: 7200, speedMul: 1.12, rotMul: 1.12 }
  };

  var LEVEL5_STAGES = {
    // Stage 1: Warm-up rhythm — gentle moving clouds, temple shrine, moving platform & wide narrow path
    1: [
      { gapX: 0, stage: 1, type: 'cloud', yRatio: 0.34, size: 1.0, moveAxis: 'y', moveSpeed: 1.02, moveAmp: 30 },
      { gapX: 410, stage: 1, type: 'island', yRatio: 0.68, size: 0.96, moveAxis: 'y', moveSpeed: 0.72, moveAmp: 20 },
      { gapX: 420, stage: 1, type: 'platform', yRatio: 0.36, size: 1.0, moveAxis: 'x', moveSpeed: 1.06, moveRangeX: 64 },
      { gapX: 430, stage: 1, type: 'barrier', yRatio: 0.52, gapRatio: 0.48, size: 1.0, moveAxis: 'none' }
    ],
    // Stage 2: Wind & Blades — adds smooth rotating gates & varied moving speeds
    2: [
      { gapX: 400, stage: 2, type: 'cloud', yRatio: 0.66, size: 1.02, moveAxis: 'y', moveSpeed: 1.28, moveAmp: 36 },
      { gapX: 420, stage: 2, type: 'gate', yRatio: 0.46, size: 1.0, rotSpeed: 0.82, armLen: 82, moveAxis: 'none' },
      { gapX: 410, stage: 2, type: 'rock', yRatio: 0.32, size: 1.0, moveAxis: 'y', moveSpeed: 1.38, moveAmp: 34 },
      { gapX: 420, stage: 2, type: 'barrier', yRatio: 0.40, gapRatio: 0.44, size: 1.0, moveAxis: 'none' },
      { gapX: 410, stage: 2, type: 'platform', yRatio: 0.68, size: 1.0, moveAxis: 'x', moveSpeed: 1.24, moveRangeX: 70 }
    ],
    // Stage 3: Storm Gauntlet — tighter narrow paths, counter-rotating gate & moving sky hazards
    3: [
      { gapX: 395, stage: 3, type: 'cloud', yRatio: 0.30, size: 1.04, moveAxis: 'y', moveSpeed: 1.48, moveAmp: 40 },
      { gapX: 420, stage: 3, type: 'barrier', yRatio: 0.58, gapRatio: 0.41, size: 1.0, moveAxis: 'none' },
      { gapX: 425, stage: 3, type: 'gate', yRatio: 0.48, size: 1.02, rotSpeed: -1.04, armLen: 86, moveAxis: 'none' },
      { gapX: 400, stage: 3, type: 'island', yRatio: 0.70, size: 0.98, moveAxis: 'y', moveSpeed: 0.94, moveAmp: 26 },
      { gapX: 410, stage: 3, type: 'rock', yRatio: 0.34, size: 1.02, moveAxis: 'y', moveSpeed: 1.62, moveAmp: 38 }
    ],
    // Stage 4: Celestial Trial — full synthesis with generous fair spacing between elements
    4: [
      { gapX: 405, stage: 4, type: 'barrier', yRatio: 0.42, gapRatio: 0.39, size: 1.0, moveAxis: 'none' },
      { gapX: 435, stage: 4, type: 'gate', yRatio: 0.52, size: 1.04, rotSpeed: 1.18, armLen: 86, moveAxis: 'none' },
      { gapX: 410, stage: 4, type: 'cloud', yRatio: 0.32, size: 1.04, moveAxis: 'y', moveSpeed: 1.60, moveAmp: 42 },
      { gapX: 415, stage: 4, type: 'platform', yRatio: 0.66, size: 1.02, moveAxis: 'x', moveSpeed: 1.42, moveRangeX: 74 },
      { gapX: 435, stage: 4, type: 'gate', yRatio: 0.44, size: 1.02, rotSpeed: -1.16, armLen: 84, moveAxis: 'none' },
      { gapX: 410, stage: 4, type: 'island', yRatio: 0.68, size: 1.0, moveAxis: 'y', moveSpeed: 1.0, moveAmp: 26 }
    ]
  };

  var LEVEL5_PATTERN = []
    .concat(LEVEL5_STAGES[1])
    .concat(LEVEL5_STAGES[2])
    .concat(LEVEL5_STAGES[3])
    .concat(LEVEL5_STAGES[4]);

  var LIGHTNING_ZONE_BLUEPRINT_L5 = [
    { offsetIdx: 0, phaseOffset: 0.25 },
    { offsetIdx: 1, phaseOffset: 1.95 },
    { offsetIdx: 2, phaseOffset: 3.40 }
  ];

  var WIND_ZONE_BLUEPRINT_L5 = [
    { offsetX: 1.0, yRatio: 0.48, w: 230, h: 185, dir: 'right' },
    { offsetX: 2.0, yRatio: 0.52, w: 215, h: 210, dir: 'up' },
    { offsetX: 3.0, yRatio: 0.48, w: 220, h: 205, dir: 'down' },
    { offsetX: 4.0, yRatio: 0.50, w: 230, h: 180, dir: 'left' }
  ];

  // Level 4: Storm Kingdom moving storm clouds, floating keeps, rocks, platforms, gates & barriers.
  var LEVEL4_PATTERN = [
    { gapX: 0, type: 'cloud', yRatio: 0.32, size: 1.04, moveAxis: 'y', moveSpeed: 1.32, moveAmp: 38 },
    { gapX: 350, type: 'island', yRatio: 0.66, size: 1.0, moveAxis: 'y', moveSpeed: 0.88, moveAmp: 26 },
    { gapX: 360, type: 'rock', yRatio: 0.30, size: 1.04, moveAxis: 'y', moveSpeed: 1.68, moveAmp: 42 },
    { gapX: 370, type: 'platform', yRatio: 0.62, size: 1.02, moveAxis: 'x', moveSpeed: 1.34, moveRangeX: 72 },
    { gapX: 390, type: 'gate', yRatio: 0.48, size: 1.04, rotSpeed: 1.02, armLen: 86, moveAxis: 'none' },
    { gapX: 370, type: 'cloud', yRatio: 0.68, size: 1.06, moveAxis: 'y', moveSpeed: 1.54, moveAmp: 44 },
    { gapX: 380, type: 'barrier', yRatio: 0.44, gapRatio: 0.40, size: 1.0, moveAxis: 'none' },
    { gapX: 360, type: 'rock', yRatio: 0.54, size: 1.0, moveAxis: 'y', moveSpeed: 1.86, moveAmp: 40 }
  ];

  // Energy Refill Orbs for Level 4: Storm Kingdom (restores Boost Energy & Magic Energy!)
  var ENERGY_ORB_COUNT_L4 = 5;
  var ENERGY_ORB_POINTS = 75;
  var ENERGY_ORB_FULL_BONUS = 50;
  var ENERGY_ORB_MASTERY_BONUS = 200;
  var ENERGY_ORB_BLUEPRINT_L4 = [
    { yRatio: 0.42 },
    { yRatio: 0.68 },
    { yRatio: 0.30 },
    { yRatio: 0.58 },
    { yRatio: 0.44 }
  ];

  // Level 5: Sky Temple — Magical Guardian protecting the Temple Portal
  var GUARDIAN_TOTAL_WAVES = 6;
  var GUARDIAN_WAVE_POINTS = 100;
  var GUARDIAN_VICTORY_BONUS = 500;
  var GUARDIAN_CHARGE_DUR = 0.68;
  var GUARDIAN_COOLDOWN_DUR = 1.45;

  // Level 5: Sky Temple — Final Magical Switch Challenge (3 switches + 1 Golden Gate + fair 15s timer)
  var GOLDEN_GATE_TIMER_SEC = 15.0;
  var GOLDEN_GATE_CLEAR_POINTS = 250;
  var PUZZLE_BLUEPRINT_L5 = [
    {
      gateId: 1,
      roman: '★',
      isGolden: true,
      timerDuration: GOLDEN_GATE_TIMER_SEC,
      gateOffsetX: 2050,
      switches: [
        { offsetX: 540, yRatio: 0.34 },
        { offsetX: 1020, yRatio: 0.66 },
        { offsetX: 1500, yRatio: 0.44 }
      ]
    }
  ];

  // Magical Switches & Locked Gate puzzles for Level 4: Storm Kingdom ONLY.
  // Each locked gate requires activating its 2 linked proximity switches.
  var PUZZLE_BLUEPRINT_L4 = [
    {
      gateId: 1,
      roman: 'I',
      gateOffsetX: 1120,
      switches: [
        { offsetX: 520, yRatio: 0.34 },
        { offsetX: 810, yRatio: 0.66 }
      ]
    },
    {
      gateId: 2,
      roman: 'II',
      gateOffsetX: 2220,
      switches: [
        { offsetX: 1620, yRatio: 0.64 },
        { offsetX: 1920, yRatio: 0.32 }
      ]
    }
  ];

  // Dangerous cycling Lightning Zones for Level 4: Storm Kingdom ONLY.
  // Fair timing: 2.2s idle (safe) -> 1.25s clear warning (safe) -> 0.85s active strike (1 life hit)
  var LIGHTNING_IDLE_DUR = 2.2;
  var LIGHTNING_WARN_DUR = 1.25;
  var LIGHTNING_ACTIVE_DUR = 0.85;
  var LIGHTNING_CYCLE_DUR = LIGHTNING_IDLE_DUR + LIGHTNING_WARN_DUR + LIGHTNING_ACTIVE_DUR;

  var LIGHTNING_ZONE_BLUEPRINT_L4 = [
    { offsetIdx: 0, phaseOffset: 0.4 },
    { offsetIdx: 1, phaseOffset: 1.85 },
    { offsetIdx: 2, phaseOffset: 3.15 }
  ];

  // Level 3: Crystal Cave gradual difficulty blueprint.
  // Begins with open crystal rocks/clouds, introduces narrow flying paths (crystal barriers),
  // then adds rotating magical gates while keeping every gap strictly playable.
  var LEVEL3_PATTERN = [
    { gapX: 0, type: 'rock', yRatio: 0.34, size: 1.0, moveAxis: 'y', moveSpeed: 1.15, moveAmp: 24 },
    { gapX: 350, type: 'barrier', yRatio: 0.56, gapRatio: 0.44, size: 1.0, moveAxis: 'none' },
    { gapX: 390, type: 'gate', yRatio: 0.46, size: 1.0, rotSpeed: 0.78, armLen: 82, moveAxis: 'none' },
    { gapX: 380, type: 'cloud', yRatio: 0.68, size: 1.0, moveAxis: 'y', moveSpeed: 1.28, moveAmp: 30 },
    { gapX: 370, type: 'barrier', yRatio: 0.38, gapRatio: 0.40, size: 1.0, moveAxis: 'none' },
    { gapX: 400, type: 'platform', yRatio: 0.62, size: 1.0, moveAxis: 'x', moveSpeed: 1.22, moveRangeX: 66 },
    { gapX: 390, type: 'gate', yRatio: 0.52, size: 1.05, rotSpeed: -0.96, armLen: 88, moveAxis: 'none' },
    { gapX: 390, type: 'island', yRatio: 0.28, size: 0.96, moveAxis: 'y', moveSpeed: 0.8, moveAmp: 20 },
    { gapX: 380, type: 'barrier', yRatio: 0.60, gapRatio: 0.37, size: 1.0, moveAxis: 'none' },
    { gapX: 400, type: 'gate', yRatio: 0.42, size: 1.02, rotSpeed: 1.14, armLen: 86, moveAxis: 'none' }
  ];

  // Exact geometry helpers for accurate rotating-gate & narrow-barrier collisions
  function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
    var abx = bx - ax;
    var aby = by - ay;
    var apx = px - ax;
    var apy = py - ay;
    var lenSq = abx * abx + aby * aby;
    var t = lenSq > 0.0001 ? Math.max(0, Math.min(1, (apx * abx + apy * aby) / lenSq)) : 0;
    var cx = ax + abx * t;
    var cy = ay + aby * t;
    var dx = px - cx;
    var dy = py - cy;
    return dx * dx + dy * dy;
  }

  function circleRectIntersect(cx, cy, cr, rx, ry, rw, rh) {
    var nearX = Math.max(rx, Math.min(cx, rx + rw));
    var nearY = Math.max(ry, Math.min(cy, ry + rh));
    var dx = cx - nearX;
    var dy = cy - nearY;
    return dx * dx + dy * dy <= cr * cr;
  }

  // Special Wind Zones for Level 2: Windy Valley.
  // Balanced forces (~145-170 px/s) so players ALWAYS retain strong control (320 px/s base, 470 boost).
  var WIND_ZONE_STYLES = {
    up: {
      label: 'Updraft',
      vx: 0,
      vy: -165,
      fill: 'rgba(116, 240, 232, 0.16)',
      border: 'rgba(152, 252, 245, 0.56)',
      streak: 'rgba(220, 255, 252, 0.72)',
      particle: '#a8fff6',
      angle: -Math.PI * 0.5
    },
    down: {
      label: 'Downdraft',
      vx: 0,
      vy: 160,
      fill: 'rgba(148, 138, 255, 0.16)',
      border: 'rgba(182, 174, 255, 0.56)',
      streak: 'rgba(232, 228, 255, 0.7)',
      particle: '#cbc4ff',
      angle: Math.PI * 0.5
    },
    right: {
      label: 'Tailwind',
      vx: 170,
      vy: 0,
      fill: 'rgba(255, 214, 102, 0.16)',
      border: 'rgba(255, 228, 146, 0.58)',
      streak: 'rgba(255, 246, 200, 0.76)',
      particle: '#ffe896',
      angle: 0
    },
    left: {
      label: 'Headwind',
      vx: -145,
      vy: 0,
      fill: 'rgba(255, 142, 128, 0.16)',
      border: 'rgba(255, 174, 162, 0.56)',
      streak: 'rgba(255, 226, 218, 0.72)',
      particle: '#ffb7a8',
      angle: Math.PI
    }
  };

  var WIND_ZONE_BLUEPRINT = [
    { offsetX: 1.0, yRatio: 0.50, w: 220, h: 210, dir: 'up' },
    { offsetX: 2.0, yRatio: 0.52, w: 250, h: 175, dir: 'right' },
    { offsetX: 3.0, yRatio: 0.48, w: 220, h: 215, dir: 'down' },
    { offsetX: 4.0, yRatio: 0.50, w: 240, h: 175, dir: 'left' }
  ];

  // 8 Golden Collectible Coins for Level 2: Windy Valley
  var COIN_COUNT_L2 = 8;
  var COIN_POINTS = 50;
  var COIN_ENERGY_RESTORE = 15;
  var COIN_BLUEPRINT_L2 = [
    { yRatio: 0.56 },
    { yRatio: 0.34 },
    { yRatio: 0.72 },
    { yRatio: 0.42 },
    { yRatio: 0.64 },
    { yRatio: 0.28 },
    { yRatio: 0.58 },
    { yRatio: 0.36 }
  ];

  // Collectible Crystals for Level 3: Crystal Cave (3 distinct tiers & point values)
  var CRYSTAL_BONUS_POINTS = 300;
  var COLLECTIBLE_CRYSTAL_STYLES = {
    blue: { label: 'Blue Crystal', points: 100, core: '#62e8ff', light: '#e0fdff', dark: '#1a6899', glow: 'rgba(98, 232, 255, 0.75)', text: '#a8f8ff' },
    purple: { label: 'Purple Crystal', points: 150, core: '#b47aff', light: '#f2e0ff', dark: '#54229e', glow: 'rgba(180, 122, 255, 0.75)', text: '#e2c4ff' },
    gold: { label: 'Golden Crystal', points: 250, core: '#ffd84d', light: '#fff9d6', dark: '#b87612', glow: 'rgba(255, 216, 77, 0.85)', text: '#fff1a6' }
  };

  var CRYSTAL_BLUEPRINT_L3 = [
    { kind: 'blue', yRatio: 0.36 },
    { kind: 'purple', yRatio: 0.64 },
    { kind: 'gold', yRatio: 0.28 },
    { kind: 'blue', yRatio: 0.70 },
    { kind: 'purple', yRatio: 0.42 },
    { kind: 'gold', yRatio: 0.56 }
  ];

  // Safe corridor placements for glowing collectible stars
  var STAR_BLUEPRINT_L1 = [
    { offsetX: 0.65, yRatio: 0.68 },
    { offsetX: 1.25, yRatio: 0.30 },
    { offsetX: 1.85, yRatio: 0.72 },
    { offsetX: 2.50, yRatio: 0.30 },
    { offsetX: 3.15, yRatio: 0.66 }
  ];

  var STAR_BLUEPRINT_L2 = [
    { offsetX: 0.65, yRatio: 0.28 },
    { offsetX: 1.20, yRatio: 0.72 },
    { offsetX: 1.75, yRatio: 0.26 },
    { offsetX: 2.30, yRatio: 0.68 },
    { offsetX: 2.85, yRatio: 0.32 },
    { offsetX: 3.40, yRatio: 0.70 },
    { offsetX: 3.95, yRatio: 0.44 }
  ];

  var STAR_BLUEPRINT_L3 = [
    { offsetX: 0.65, yRatio: 0.30 },
    { offsetX: 1.15, yRatio: 0.70 },
    { offsetX: 1.65, yRatio: 0.24 },
    { offsetX: 2.15, yRatio: 0.66 },
    { offsetX: 2.65, yRatio: 0.34 },
    { offsetX: 3.15, yRatio: 0.72 },
    { offsetX: 3.65, yRatio: 0.28 },
    { offsetX: 4.15, yRatio: 0.56 },
    { offsetX: 4.65, yRatio: 0.42 }
  ];

  var LEVEL_CONFIGS = {
    1: {
      number: 1,
      name: 'Sky Garden',
      theme: 'garden',
      starCount: 5,
      starPoints: 100,
      coinCount: 0,
      scrollSpeed: 148,
      gapMultiplier: 1.0,
      pattern: LEVEL1_PATTERN,
      starBlueprint: STAR_BLUEPRINT_L1
    },
    2: {
      number: 2,
      name: 'Windy Valley',
      theme: 'valley',
      starCount: 7,
      starPoints: 120,
      coinCount: COIN_COUNT_L2,
      scrollSpeed: 186,
      gapMultiplier: 0.86,
      pattern: LEVEL2_PATTERN,
      starBlueprint: STAR_BLUEPRINT_L2
    },
    3: {
      number: 3,
      name: 'Crystal Cave',
      theme: 'crystal',
      starCount: 9,
      starPoints: 140,
      coinCount: 10,
      crystalCount: CRYSTAL_BLUEPRINT_L3.length,
      requiresAllCrystals: true,
      scrollSpeed: 196,
      gapMultiplier: 0.94,
      pattern: LEVEL3_PATTERN,
      starBlueprint: STAR_BLUEPRINT_L3
    },
    4: {
      number: 4,
      name: 'Storm Kingdom',
      theme: 'storm',
      starCount: 10,
      starPoints: 160,
      coinCount: 10,
      crystalCount: CRYSTAL_BLUEPRINT_L3.length,
      requiresAllCrystals: true,
      requiresAllGates: true,
      scrollSpeed: 212,
      gapMultiplier: 0.88,
      pattern: LEVEL4_PATTERN,
      starBlueprint: STAR_BLUEPRINT_L3
    },
    5: {
      number: 5,
      name: 'Sky Temple',
      theme: 'temple',
      starCount: 12,
      starPoints: 180,
      coinCount: 10,
      crystalCount: CRYSTAL_BLUEPRINT_L3.length,
      requiresAllCrystals: true,
      requiresAllGates: true,
      scrollSpeed: 196,
      gapMultiplier: 1.02,
      pattern: LEVEL5_PATTERN,
      starBlueprint: STAR_BLUEPRINT_L3
    }
  };

  function Level1SkyGarden(width, height, insets, levelNumber) {
    this.width = Math.max(320, width || 1280);
    this.height = Math.max(240, height || 720);
    this.insets = insets || { top: 68, right: 8, bottom: 18, left: 8 };
    this.levelNumber = (levelNumber >= 2 && levelNumber <= 5) ? levelNumber : 1;
    var lc = LEVEL_CONFIGS[this.levelNumber];
    this.levelName = lc.name;
    this.totalStars = lc.starCount;
    this.starPoints = lc.starPoints;
    this.totalCoins = lc.coinCount || 0;
    this.coinPoints = COIN_POINTS;
    this.coinEnergyRestore = COIN_ENERGY_RESTORE;
    this.totalCrystals = lc.crystalCount || 0;
    this.crystalBonusPoints = CRYSTAL_BONUS_POINTS;
    this.obstacles = [];
    this.windZones = [];
    this.lightningZones = [];
    this.switches = [];
    this.lockedGates = [];
    this.energyOrbs = [];
    this.collectedEnergyOrbIds = {};
    this.collectedEnergyOrbs = 0;
    this.totalEnergyOrbs = 0;
    this.energyOrbPoints = ENERGY_ORB_POINTS;
    this.energyOrbFullBonus = ENERGY_ORB_FULL_BONUS;
    this.energyMasteryBonus = ENERGY_ORB_MASTERY_BONUS;
    this.energyBonusAwarded = false;
    this.openedGatesCount = 0;
    this.totalLockedGates = 0;
    this.stars = [];
    this.coins = [];
    this.crystals = [];
    this.collectedCrystalIds = {};
    this.crystalBonusAwarded = false;
    this.starBursts = [];
    this.floatingTexts = [];
    this.portal = null;
    this.portalOpened = false;
    this.guardian = null;
    this.guardianWaves = [];
    this.guardianSpawned = false;
    this.guardianDefeated = false;
    this.guardianWavesFired = 0;
    this.guardianWavesDodged = 0;
    this.guardianWavesResolved = 0;
    this.guardianTotalWaves = GUARDIAN_TOTAL_WAVES;
    this.guardianWavePoints = GUARDIAN_WAVE_POINTS;
    this.guardianVictoryBonus = GUARDIAN_VICTORY_BONUS;
    this.guardianJustSpawned = false;
    this.guardianWaveDodgedNow = 0;
    this.guardianDefeatedNow = false;
    this.guardianCelebration = [];
    this.nextId = 1;
    this.patternIndex = 0;
    this.avoidedCount = 0;
    this.collectedStars = 0;
    this.collectedCoins = 0;
    this.collectedCrystals = 0;
    this.currentStage = 1;
    this.totalStages = this.levelNumber === 5 ? 4 : 1;
    this.stagePatternIndex = 0;
    this.stageTransition = false;
    this.distance = 0;
    this.time = 0;
    this.baseScrollSpeed = lc.scrollSpeed;
    this.reset(this.width, this.height, this.insets, this.levelNumber);
  }

  Level1SkyGarden.prototype._getScale = function () {
    return Math.max(0.68, Math.min(1.08, Math.min(this.width, this.height) / 680));
  };

  Level1SkyGarden.prototype._getPlayableSpan = function () {
    var top = Math.max(72, (this.insets.top || 68) + 30);
    var bottom = Math.max(top + 180, this.height - Math.max(46, (this.insets.bottom || 18) + 34));
    return { top: top, bottom: bottom, span: Math.max(180, bottom - top) };
  };

  Level1SkyGarden.prototype._createObstacle = function (def, x) {
    var baseScale = this._getScale() * def.size;
    var play = this._getPlayableSpan();
    var baseY = play.top + play.span * def.yRatio;
    var id = this.nextId;
    this.nextId += 1;

    var moveAxis = def.moveAxis || 'none';
    var moveSpeed = typeof def.moveSpeed === 'number' ? def.moveSpeed : 0;
    var moveAmp = (typeof def.moveAmp === 'number' ? def.moveAmp : 0) * baseScale;
    var moveRangeX = (typeof def.moveRangeX === 'number' ? def.moveRangeX : 0) * baseScale;
    var movePhase = (id * 1.61) % (Math.PI * 2);

    var obs = {
      id: id,
      type: def.type,
      baseX: x,
      baseY: baseY,
      x: x,
      y: baseY,
      yRatio: def.yRatio,
      gapRatio: typeof def.gapRatio === 'number' ? def.gapRatio : 0.42,
      rotSpeed: typeof def.rotSpeed === 'number' ? def.rotSpeed : 0.85,
      rawArmLen: typeof def.armLen === 'number' ? def.armLen : 84,
      armLen: (typeof def.armLen === 'number' ? def.armLen : 84) * baseScale,
      angle: (id * 0.95) % (Math.PI * 2),
      size: def.size,
      scale: baseScale,
      moveAxis: moveAxis,
      moveSpeed: moveSpeed,
      rawMoveAmp: def.moveAmp || 0,
      rawMoveRangeX: def.moveRangeX || 0,
      moveAmp: moveAmp,
      moveRangeX: moveRangeX,
      movePhase: movePhase,
      hit: false,
      passed: false,
      hitFlash: 0,
      seed: (id * 1.37) % 10,
      stage: def.stage || 1,
      colliders: []
    };

    this._buildColliders(obs);
    this._applyObstacleMotion(obs);
    return obs;
  };

  Level1SkyGarden.prototype._applyObstacleMotion = function (obs) {
    var play = this._getPlayableSpan();
    obs.x = obs.baseX;
    obs.y = obs.baseY;

    if (obs.moveAxis === 'y' && obs.moveSpeed > 0 && obs.moveAmp > 0) {
      var targetY = obs.baseY + Math.sin(this.time * obs.moveSpeed + obs.movePhase) * obs.moveAmp;
      var padY = obs.height * 0.42;
      var minY = play.top - 6 + padY * 0.35;
      var maxY = play.bottom + 6 - padY * 0.35;
      obs.y = Math.max(minY, Math.min(maxY, targetY));
    } else if (obs.moveAxis === 'x' && obs.moveSpeed > 0 && obs.moveRangeX > 0) {
      obs.x = obs.baseX + Math.sin(this.time * obs.moveSpeed + obs.movePhase) * obs.moveRangeX;
    }
  };

  Level1SkyGarden.prototype._buildColliders = function (obs) {
    var s = obs.scale;
    if (obs.type === 'cloud') {
      obs.width = 142 * s;
      obs.height = 76 * s;
      obs.colliders = [
        { ox: -34 * s, oy: 6 * s, r: 24 * s },
        { ox: 0, oy: -8 * s, r: 30 * s },
        { ox: 34 * s, oy: 6 * s, r: 24 * s }
      ];
    } else if (obs.type === 'rock') {
      obs.width = 96 * s;
      obs.height = 104 * s;
      obs.colliders = [
        { ox: 0, oy: -4 * s, r: 31 * s },
        { ox: 0, oy: 24 * s, r: 19 * s }
      ];
    } else if (obs.type === 'platform') {
      obs.width = 152 * s;
      obs.height = 42 * s;
      obs.colliders = [
        { ox: -52 * s, oy: 0, r: 18 * s },
        { ox: -18 * s, oy: 0, r: 19 * s },
        { ox: 18 * s, oy: 0, r: 19 * s },
        { ox: 52 * s, oy: 0, r: 18 * s }
      ];
    } else if (obs.type === 'barrier') {
      var play = this._getPlayableSpan();
      // Guarantee every narrow path gap remains strictly playable (>= 142px; >= 148px in Level 5!)
      var minPlayableGap = this.levelNumber === 5
        ? Math.max(148, 172 * this._getScale())
        : Math.max(142, 165 * this._getScale());
      var gapH = Math.max(minPlayableGap, play.span * (obs.gapRatio || 0.42));
      obs.width = 66 * s;
      obs.height = play.span;
      obs.gapH = gapH;
      obs.gapTop = Math.max(play.top - 10, obs.baseY - gapH * 0.5);
      obs.gapBottom = Math.min(play.bottom + 10, obs.baseY + gapH * 0.5);
      obs.colliders = [];
    } else if (obs.type === 'gate') {
      obs.armLen = (obs.rawArmLen || 84) * s;
      obs.bladeThick = 11 * s;
      obs.hubR = 13 * s;
      obs.width = obs.armLen * 2 + 24 * s;
      obs.height = obs.armLen * 2 + 24 * s;
      obs.colliders = [];
    } else {
      obs.width = 166 * s;
      obs.height = 106 * s;
      obs.colliders = [
        { ox: -38 * s, oy: 2 * s, r: 22 * s },
        { ox: 0, oy: 6 * s, r: 28 * s },
        { ox: 38 * s, oy: 2 * s, r: 22 * s },
        { ox: 0, oy: 34 * s, r: 20 * s }
      ];
    }
  };

  Level1SkyGarden.prototype._buildEnergyOrbs = function () {
    this.energyOrbs = [];
    this.collectedEnergyOrbIds = {};
    this.collectedEnergyOrbs = 0;
    this.totalEnergyOrbs = 0;
    this.energyBonusAwarded = false;
    if (this.levelNumber !== 4) return;

    var play = this._getPlayableSpan();
    var s = this._getScale();
    var firstX = Math.max(this.width * 0.72, 480);
    var spacing = this.width < 640 ? 340 : 480;

    for (var i = 0; i < ENERGY_ORB_COUNT_L4; i += 1) {
      var bp = ENERGY_ORB_BLUEPRINT_L4[i];
      this.energyOrbs.push({
        id: i + 1,
        x: firstX + i * spacing,
        y: play.top + play.span * bp.yRatio,
        yRatio: bp.yRatio,
        r: 22 * s,
        scale: s,
        collected: false,
        phase: i * 1.4
      });
    }
    this.totalEnergyOrbs = this.energyOrbs.length;
  };

  Level1SkyGarden.prototype._buildPuzzles = function () {
    this.switches = [];
    this.lockedGates = [];
    this.energyOrbs = [];
    this.collectedEnergyOrbIds = {};
    this.collectedEnergyOrbs = 0;
    this.totalEnergyOrbs = 0;
    this.energyOrbPoints = ENERGY_ORB_POINTS;
    this.energyOrbFullBonus = ENERGY_ORB_FULL_BONUS;
    this.energyMasteryBonus = ENERGY_ORB_MASTERY_BONUS;
    this.energyBonusAwarded = false;
    this.openedGatesCount = 0;
    this.totalLockedGates = 0;
    this.activatedSwitchesCount = 0;
    this.totalSwitches = 0;
    this.goldenGateClearPoints = GOLDEN_GATE_CLEAR_POINTS;
    this.gateTimerExpired = false;
    this.goldenGateClearedNow = false;
    if (this.levelNumber !== 4 && this.levelNumber !== 5) return;

    var play = this._getPlayableSpan();
    var s = this._getScale();
    var blueprint = this.levelNumber === 5 ? PUZZLE_BLUEPRINT_L5 : PUZZLE_BLUEPRINT_L4;
    var baseX = this.levelNumber === 5
      ? Math.max(this.width * 0.56, 420)
      : Math.max(this.width * 0.45, 320);

    for (var i = 0; i < blueprint.length; i += 1) {
      var pz = blueprint[i];
      var required = pz.switches.length;
      this.lockedGates.push({
        id: pz.gateId,
        type: 'lockedGate',
        roman: pz.roman,
        isGolden: !!pz.isGolden,
        timerDuration: pz.timerDuration || 0,
        timerRemaining: 0,
        timerActive: false,
        passed: false,
        relockCount: 0,
        x: baseX + pz.gateOffsetX,
        width: (pz.isGolden ? 50 : 44) * s,
        scale: s,
        required: required,
        activatedCount: 0,
        open: false,
        openProgress: 0,
        hit: false,
        hitFlash: 0
      });

      for (var j = 0; j < pz.switches.length; j += 1) {
        var sw = pz.switches[j];
        this.switches.push({
          id: pz.gateId + '-' + (j + 1),
          gateId: pz.gateId,
          roman: pz.roman,
          isGolden: !!pz.isGolden,
          orderIndex: j + 1,
          x: baseX + sw.offsetX,
          y: play.top + play.span * sw.yRatio,
          yRatio: sw.yRatio,
          r: (pz.isGolden ? 26 : 24) * s,
          scale: s,
          activated: false,
          glowPulse: 0,
          phase: (i * 2 + j) * 1.15
        });
      }
    }
    this.totalLockedGates = this.lockedGates.length;
    this.totalSwitches = this.switches.length;
  };

  Level1SkyGarden.prototype._buildLightningZones = function () {
    this.lightningZones = [];
    if (this.levelNumber !== 4 && this.levelNumber !== 5) return;
    var s = this._getScale();
    var isL5 = this.levelNumber === 5;
    var blueprint = isL5 ? LIGHTNING_ZONE_BLUEPRINT_L5 : LIGHTNING_ZONE_BLUEPRINT_L4;
    var firstX = isL5 ? Math.max(this.width * 1.05, 860) : Math.max(this.width * 0.88, 640);
    var spacing = isL5
      ? (this.width < 640 ? 580 : 790)
      : (this.width < 640 ? 480 : 680);

    for (var i = 0; i < blueprint.length; i += 1) {
      var bp = blueprint[i];
      var lx = firstX + i * spacing;
      if (isL5) {
        lx = this._nudgeAwayFromBarriers(lx);
      }
      var z = {
        id: i + 1,
        type: 'lightning',
        x: lx,
        halfW: (isL5 ? 22 : 24) * s,
        scale: s,
        cycleTime: bp.phaseOffset % LIGHTNING_CYCLE_DUR,
        state: 'idle', // 'idle' | 'warning' | 'active'
        warnProgress: 0,
        hit: false,
        hitThisCycle: false,
        boltSeed: (i + 1) * 2.13
      };
      this._syncLightningState(z);
      this.lightningZones.push(z);
    }
  };

  Level1SkyGarden.prototype._nudgeAwayFromBarriers = function (x) {
    // Prevent lightning columns from overlapping narrow barrier passages so players never get trapped unfairly
    var adjusted = x;
    for (var pass = 0; pass < 2; pass += 1) {
      for (var i = 0; i < this.obstacles.length; i += 1) {
        var obs = this.obstacles[i];
        if (obs.type !== 'barrier') continue;
        if (Math.abs(adjusted - obs.x) < 165) {
          adjusted = obs.x + 195;
        }
      }
    }
    return adjusted;
  };

  Level1SkyGarden.prototype._syncLightningState = function (z) {
    var t = z.cycleTime % LIGHTNING_CYCLE_DUR;
    if (t < LIGHTNING_IDLE_DUR) {
      z.state = 'idle';
      z.warnProgress = 0;
      z.hitThisCycle = false;
      z.hit = false;
    } else if (t < LIGHTNING_IDLE_DUR + LIGHTNING_WARN_DUR) {
      z.state = 'warning';
      z.warnProgress = (t - LIGHTNING_IDLE_DUR) / LIGHTNING_WARN_DUR;
    } else {
      z.state = 'active';
      z.warnProgress = 1;
    }
  };

  Level1SkyGarden.prototype._buildWindZones = function () {
    this.windZones = [];
    if (this.levelNumber !== 2 && this.levelNumber !== 4 && this.levelNumber !== 5) return;
    var play = this._getPlayableSpan();
    var s = this._getScale();
    var isL5 = this.levelNumber === 5;
    var bpList = isL5 ? WIND_ZONE_BLUEPRINT_L5 : WIND_ZONE_BLUEPRINT;
    var firstX = isL5 ? Math.max(this.width * 0.92, 680) : Math.max(this.width * 0.78, 520);
    var spacing = isL5
      ? (this.width < 640 ? 540 : 730)
      : (this.width < 640 ? 440 : 620);

    for (var i = 0; i < bpList.length; i += 1) {
      var bp = bpList[i];
      this.windZones.push(this._createWindZone(bp, firstX + i * spacing, play, s, i + 1));
    }
  };

  Level1SkyGarden.prototype._createWindZone = function (bp, x, play, s, id) {
    var w = bp.w * s;
    var h = Math.min(play.span * 0.78, bp.h * s);
    var particles = [];
    for (var p = 0; p < 12; p += 1) {
      particles.push({
        u: Math.random(),
        v: Math.random(),
        size: (2.0 + Math.random() * 2.8) * s,
        speed: 0.55 + Math.random() * 0.75,
        leaf: Math.random() < 0.4
      });
    }
    return {
      id: id,
      dir: bp.dir,
      x: x,
      y: play.top + play.span * bp.yRatio,
      yRatio: bp.yRatio,
      rawW: bp.w,
      rawH: bp.h,
      w: w,
      h: h,
      scale: s,
      particles: particles,
      phase: id * 1.1
    };
  };

  Level1SkyGarden.prototype.getWindForceAt = function (cx, cy) {
    if ((this.levelNumber !== 2 && this.levelNumber !== 4 && this.levelNumber !== 5) || this.windZones.length === 0) {
      return { x: 0, y: 0, dir: 'calm', label: 'Calm', strength: 0, active: false };
    }

    var totalX = 0;
    var totalY = 0;
    var bestStrength = 0;
    var bestDir = 'calm';
    var bestLabel = 'Calm';

    for (var i = 0; i < this.windZones.length; i += 1) {
      var z = this.windZones[i];
      var halfW = z.w * 0.5;
      var halfH = z.h * 0.5;
      var dx = cx - z.x;
      var dy = cy - z.y;
      if (Math.abs(dx) > halfW || Math.abs(dy) > halfH) continue;

      // Smooth ramp-in across outer 22% edges so wind never snaps abruptly
      var nx = 1 - Math.abs(dx) / halfW;
      var ny = 1 - Math.abs(dy) / halfH;
      var edgeFactor = Math.min(1, Math.min(nx, ny) / 0.28);
      // Smoothstep curve for velvety transitions
      var strength = edgeFactor * edgeFactor * (3 - 2 * edgeFactor);
      var style = WIND_ZONE_STYLES[z.dir] || WIND_ZONE_STYLES.right;

      totalX += style.vx * strength;
      totalY += style.vy * strength;
      if (strength > bestStrength) {
        bestStrength = strength;
        bestDir = z.dir;
        bestLabel = style.label;
      }
    }

    return {
      x: totalX,
      y: totalY,
      dir: bestDir,
      label: bestLabel,
      strength: Math.min(1, bestStrength),
      active: bestStrength > 0.04
    };
  };

  Level1SkyGarden.prototype._buildCoins = function () {
    this.coins = [];
    var lc = LEVEL_CONFIGS[this.levelNumber] || LEVEL_CONFIGS[1];
    var count = lc.coinCount || 0;
    if (count <= 0) return;
    var play = this._getPlayableSpan();
    var s = this._getScale();
    var firstX = Math.max(this.width * 0.7, 460);
    var spacing = this.width < 640 ? 235 : 310;

    for (var i = 0; i < count; i += 1) {
      var bp = COIN_BLUEPRINT_L2[i % COIN_BLUEPRINT_L2.length];
      this.coins.push({
        id: i + 1,
        x: firstX + i * spacing,
        y: play.top + play.span * bp.yRatio,
        yRatio: bp.yRatio,
        r: 20 * s,
        scale: s,
        collected: false,
        phase: i * 0.85
      });
    }
  };

  Level1SkyGarden.prototype._buildCrystals = function () {
    this.crystals = [];
    this.collectedCrystalIds = {};
    this.collectedCrystals = 0;
    this.crystalBonusAwarded = false;
    var lc = LEVEL_CONFIGS[this.levelNumber] || LEVEL_CONFIGS[1];
    var count = lc.crystalCount || 0;
    if (count <= 0) return;
    var play = this._getPlayableSpan();
    var s = this._getScale();
    var firstX = Math.max(this.width * 0.78, 500);
    var spacing = this.width < 640 ? 295 : 420;

    for (var i = 0; i < count; i += 1) {
      var bp = CRYSTAL_BLUEPRINT_L3[i % CRYSTAL_BLUEPRINT_L3.length];
      var style = COLLECTIBLE_CRYSTAL_STYLES[bp.kind];
      this.crystals.push({
        id: i + 1,
        kind: bp.kind,
        points: style.points,
        x: firstX + i * spacing,
        y: play.top + play.span * bp.yRatio,
        yRatio: bp.yRatio,
        r: 24 * s,
        scale: s,
        collected: false,
        phase: i * 1.25
      });
    }
  };

  Level1SkyGarden.prototype._buildStars = function () {
    this.stars = [];
    var lc = LEVEL_CONFIGS[this.levelNumber] || LEVEL_CONFIGS[1];
    var bpList = lc.starBlueprint;
    var play = this._getPlayableSpan();
    var s = this._getScale();
    var firstX = Math.max(this.width * 0.84, 520);
    var spacing = this.width < 640 ? 290 : 410;

    for (var i = 0; i < lc.starCount; i += 1) {
      var bp = bpList[i % bpList.length];
      this.stars.push({
        id: i + 1,
        x: firstX + i * spacing,
        y: play.top + play.span * bp.yRatio,
        yRatio: bp.yRatio,
        r: 28 * s,
        scale: s,
        collected: false,
        phase: i * 1.15
      });
    }
  };

  Level1SkyGarden.prototype.reset = function (width, height, insets, levelNumber) {
    this.width = Math.max(320, width || this.width);
    this.height = Math.max(240, height || this.height);
    if (insets) this.insets = insets;
    if (levelNumber >= 1 && levelNumber <= 5) {
      this.levelNumber = levelNumber;
    }
    var lc = LEVEL_CONFIGS[this.levelNumber] || LEVEL_CONFIGS[1];
    this.levelName = lc.name;
    this.totalStars = lc.starCount;
    this.starPoints = lc.starPoints;
    this.totalCoins = lc.coinCount || 0;
    this.totalCrystals = lc.crystalCount || 0;
    this.requiresAllCrystals = !!lc.requiresAllCrystals;
    this.requiresAllGates = !!lc.requiresAllGates;
    this.stormEscapeActive = false;
    this.baseScrollSpeed = lc.scrollSpeed;

    this.obstacles = [];
    this.starBursts = [];
    this.floatingTexts = [];
    this.portal = null;
    this.portalOpened = false;
    this.guardian = null;
    this.guardianWaves = [];
    this.guardianSpawned = false;
    this.guardianDefeated = false;
    this.guardianWavesFired = 0;
    this.guardianWavesDodged = 0;
    this.guardianWavesResolved = 0;
    this.guardianTotalWaves = GUARDIAN_TOTAL_WAVES;
    this.guardianWavePoints = GUARDIAN_WAVE_POINTS;
    this.guardianVictoryBonus = GUARDIAN_VICTORY_BONUS;
    this.guardianJustSpawned = false;
    this.guardianWaveDodgedNow = 0;
    this.guardianDefeatedNow = false;
    this.guardianCelebration = [];
    this.nextId = 1;
    this.patternIndex = this.levelNumber === 2 ? 3 : 0;
    this.avoidedCount = 0;
    this.collectedStars = 0;
    this.collectedCoins = 0;
    this.collectedCrystals = 0;
    this.collectedCrystalIds = {};
    this.crystalBonusAwarded = false;
    this.currentStage = 1;
    this.totalStages = this.levelNumber === 5 ? 4 : 1;
    this.stagePatternIndex = 0;
    this.stageTransition = false;
    this.distance = 0;
    this.time = 0;

    var pattern = this.levelNumber === 5 ? LEVEL5_STAGES[1] : (lc.pattern || LEVEL1_PATTERN);
    var spawnX = Math.max(this.width * 0.96, this.width + 80);
    var spacingMul = (this.width < 640 ? 0.88 : 1.04) * (lc.gapMultiplier || 1.0);
    for (var i = 0; i < 6; i += 1) {
      var def = pattern[this.patternIndex % pattern.length];
      this.patternIndex += 1;
      if (i > 0) spawnX += Math.max(310, def.gapX || 390) * spacingMul;
      this.obstacles.push(this._createObstacle(def, spawnX));
    }

    this._buildStars();
    this._buildCoins();
    this._buildCrystals();
    this._buildWindZones();
    this._buildLightningZones();
    this._buildPuzzles();
    this._buildEnergyOrbs();
  };

  Level1SkyGarden.prototype.resize = function (width, height, insets) {
    var prevW = this.width || width;
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    if (insets) this.insets = insets;
    var sx = this.width / prevW;
    var play = this._getPlayableSpan();
    var s = this._getScale();
    var i;

    for (i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      obs.baseX *= sx;
      obs.baseY = play.top + play.span * obs.yRatio;
      obs.scale = s * obs.size;
      obs.moveAmp = (obs.rawMoveAmp || 0) * obs.scale;
      obs.moveRangeX = (obs.rawMoveRangeX || 0) * obs.scale;
      this._buildColliders(obs);
      this._applyObstacleMotion(obs);
    }

    for (i = 0; i < this.stars.length; i += 1) {
      var st = this.stars[i];
      st.x *= sx;
      st.y = play.top + play.span * st.yRatio;
      st.scale = s;
      st.r = 28 * s;
    }

    for (i = 0; i < this.coins.length; i += 1) {
      var cn = this.coins[i];
      cn.x *= sx;
      cn.y = play.top + play.span * cn.yRatio;
      cn.scale = s;
      cn.r = 20 * s;
    }

    for (i = 0; i < this.crystals.length; i += 1) {
      var cr = this.crystals[i];
      cr.x *= sx;
      cr.y = play.top + play.span * cr.yRatio;
      cr.scale = s;
      cr.r = 24 * s;
    }

    if (this.portal) {
      this.portal.x *= sx;
      this.portal.y = play.top + play.span * 0.5;
      this.portal.scale = s;
      this.portal.r = 56 * s;
    }

    if (this.guardian) {
      this.guardian.x = this.width * 0.78;
      this.guardian.targetX = this.width * 0.78;
      this.guardian.baseY = play.top + play.span * 0.5;
      this.guardian.scale = s;
    }

    for (i = 0; i < this.windZones.length; i += 1) {
      var wz = this.windZones[i];
      wz.x *= sx;
      wz.y = play.top + play.span * wz.yRatio;
      wz.scale = s;
      wz.w = wz.rawW * s;
      wz.h = Math.min(play.span * 0.78, wz.rawH * s);
    }

    for (i = 0; i < this.lightningZones.length; i += 1) {
      var lz = this.lightningZones[i];
      lz.x *= sx;
      lz.scale = s;
      lz.halfW = 24 * s;
    }

    for (i = 0; i < this.switches.length; i += 1) {
      var sw = this.switches[i];
      sw.x *= sx;
      sw.y = play.top + play.span * sw.yRatio;
      sw.scale = s;
      sw.r = 24 * s;
    }

    for (i = 0; i < this.lockedGates.length; i += 1) {
      var lg = this.lockedGates[i];
      lg.x *= sx;
      lg.scale = s;
      lg.width = 44 * s;
    }

    for (i = 0; i < this.energyOrbs.length; i += 1) {
      var eo = this.energyOrbs[i];
      eo.x *= sx;
      eo.y = play.top + play.span * eo.yRatio;
      eo.scale = s;
      eo.r = 22 * s;
    }
  };

  Level1SkyGarden.prototype._tryTriggerFinalPhase = function () {
    if (!this.canUnlockPortal() || this.portalOpened) return;
    if (this.levelNumber === 5 && !this.guardianDefeated) {
      if (!this.guardianSpawned) {
        this.spawnGuardian();
      }
      return;
    }
    this.spawnPortal();
  };

  Level1SkyGarden.prototype.spawnGuardian = function () {
    if (this.guardianSpawned || this.guardianDefeated) return;
    this.guardianSpawned = true;
    this.guardianJustSpawned = true;
    var play = this._getPlayableSpan();
    var s = this._getScale();

    this.guardian = {
      x: this.width + 160 * s,
      targetX: this.width * 0.78,
      baseY: play.top + play.span * 0.5,
      y: play.top + play.span * 0.5,
      scale: s,
      state: 'enter', // 'enter' | 'cooldown' | 'charge' | 'victory' | 'gone'
      stateTimer: 0,
      chargeProgress: 0,
      wingPhase: 0,
      victoryTimer: 0,
      auraPulse: 0,
      alpha: 1,
      nextPattern: 0
    };
    this.guardianWaves = [];
    this.guardianWavesFired = 0;
    this.guardianWavesDodged = 0;
    this.guardianWavesResolved = 0;
    this.guardianCelebration = [];

    // Clear arena hazards so the final Guardian duel is crisp, fair & dramatic!
    this.obstacles = [];
    this.windZones = [];
    this.lightningZones = [];
    this.switches = [];
    this.lockedGates = [];
  };

  Level1SkyGarden.prototype._launchGuardianWave = function (targetY) {
    if (!this.guardian) return;
    var g = this.guardian;
    var s = g.scale;
    var play = this._getPlayableSpan();
    var waveNum = this.guardianWavesFired + 1;
    var spdBase = (290 + Math.min(60, waveNum * 11)) * Math.max(0.85, s);
    var safeTarget = Math.max(play.top + 38, Math.min(play.bottom - 38, typeof targetY === 'number' ? targetY : g.y));

    // Rotate 3 fair, visually distinct energy wave patterns so players actively dodge
    var pattern = g.nextPattern % 3;
    g.nextPattern += 1;

    var makeWave = function (id, wy, vx, vy, r, kind) {
      return {
        id: id,
        type: 'energyWave',
        waveGroup: waveNum,
        kind: kind || 'crescent',
        x: g.x - 42 * s,
        y: wy,
        vx: -vx,
        vy: vy,
        r: r * s,
        scale: s,
        hit: false,
        resolved: false,
        phase: id * 1.17,
        pulse: 0
      };
    };

    if (pattern === 0) {
      var dy = (safeTarget - g.y) * 0.48;
      this.guardianWaves.push(makeWave(this.nextId++, g.y, spdBase + 16, Math.max(-75, Math.min(75, dy)), 26, 'crescent'));
    } else if (pattern === 1) {
      var halfGap = Math.max(82 * s, play.span * 0.24);
      var mid = Math.max(play.top + halfGap + 18, Math.min(play.bottom - halfGap - 18, safeTarget));
      this.guardianWaves.push(makeWave(this.nextId++, mid - halfGap, spdBase, -8, 22, 'crescent'));
      this.guardianWaves.push(makeWave(this.nextId++, mid + halfGap, spdBase, 8, 22, 'crescent'));
    } else {
      this.guardianWaves.push(makeWave(this.nextId++, play.top + play.span * 0.24, spdBase - 12, 12, 22, 'orb'));
      this.guardianWaves.push(makeWave(this.nextId++, play.top + play.span * 0.52, spdBase + 22, 0, 23, 'crescent'));
      this.guardianWaves.push(makeWave(this.nextId++, play.top + play.span * 0.80, spdBase - 12, -12, 22, 'orb'));
    }

    this.guardianWavesFired += 1;
    this._spawnCrystalBurst(g.x - 28 * s, g.y, s * 1.15, {
      light: '#fffbe0',
      core: '#70f5ff',
      dark: '#1c6d99'
    });
  };

  Level1SkyGarden.prototype.checkGuardianWaveCollision = function (carpetHitbox) {
    if (!carpetHitbox || this.guardianWaves.length === 0) return null;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.guardianWaves.length; i += 1) {
      var w = this.guardianWaves[i];
      if (w.hit || w.resolved) continue;
      var dx = w.x - cx;
      var dy = w.y - cy;
      var minDist = w.r + cr * 0.78;
      if (dx * dx + dy * dy <= minDist * minDist) {
        return w;
      }
    }
    return null;
  };

  Level1SkyGarden.prototype.spawnPortal = function () {
    if (this.portalOpened) return;
    this.portalOpened = true;
    if (this.levelNumber === 4) {
      this.stormEscapeActive = true;
    }
    var play = this._getPlayableSpan();
    var s = this._getScale();
    var px = this.width + 130 * s;

    this.portal = {
      x: px,
      y: play.top + play.span * 0.5,
      scale: s,
      r: 56 * s,
      entered: false,
      pulse: 0
    };

    // Clear any obstacle, wind zone, or lightning zone near the portal zone for a triumphant unobstructed finish!
    for (var i = this.obstacles.length - 1; i >= 0; i -= 1) {
      if (this.obstacles[i].x > this.width * 0.48) {
        this.obstacles.splice(i, 1);
      }
    }
    this.windZones = [];
    this.lightningZones = [];
    this.switches = [];
    this.lockedGates = [];
  };

  Level1SkyGarden.prototype.canUnlockPortal = function () {
    if (this.collectedStars < this.totalStars) return false;
    if (this.requiresAllCrystals && this.collectedCrystals < this.totalCrystals) return false;
    if (this.requiresAllGates && this.openedGatesCount < this.totalLockedGates) return false;
    return true;
  };

  Level1SkyGarden.prototype.getStageInfo = function () {
    if (this.levelNumber !== 5) {
      return { number: 1, total: 1, name: this.levelName, speedMul: 1.0, rotMul: 1.0 };
    }
    var info = LEVEL5_STAGE_INFO[this.currentStage] || LEVEL5_STAGE_INFO[1];
    return {
      number: info.number,
      total: 4,
      name: info.name,
      speedMul: info.speedMul,
      rotMul: info.rotMul
    };
  };

  Level1SkyGarden.prototype._computeStageForDistance = function (dist) {
    if (dist >= LEVEL5_STAGE_INFO[4].distance) return 4;
    if (dist >= LEVEL5_STAGE_INFO[3].distance) return 3;
    if (dist >= LEVEL5_STAGE_INFO[2].distance) return 2;
    return 1;
  };

  Level1SkyGarden.prototype.getDifficultyRamp = function () {
    // Level 5 uses its 4 curated stages for smooth escalating challenge; L3 & L4 ramp gently over 14,000px.
    if (this.levelNumber < 3) return 1.0;
    if (this.levelNumber === 5) return this.getStageInfo().speedMul;
    return 1 + Math.min(0.18, (this.distance / 14000) * 0.18);
  };

  Level1SkyGarden.prototype.update = function (dt, speedFactor, carpetX) {
    var lc = LEVEL_CONFIGS[this.levelNumber] || LEVEL_CONFIGS[1];
    var ramp = this.getDifficultyRamp();
    var rotRamp = this.levelNumber === 5 ? this.getStageInfo().rotMul : ramp;
    var speed = this.baseScrollSpeed * (speedFactor || 1) * ramp;
    this.time += dt;
    this.distance += speed * dt;
    this.stageTransition = false;
    this.guardianJustSpawned = false;
    this.guardianWaveDodgedNow = 0;
    this.guardianDefeatedNow = false;
    if (this.levelNumber === 5 && !this.portalOpened && !this.guardianSpawned) {
      var nextStage = this._computeStageForDistance(this.distance);
      if (nextStage > this.currentStage) {
        this.currentStage = nextStage;
        this.stagePatternIndex = 0;
        this.stageTransition = true;
      }
    }
    var pattern = this.levelNumber === 5
      ? (LEVEL5_STAGES[this.currentStage] || LEVEL5_STAGES[1])
      : (lc.pattern || LEVEL1_PATTERN);
    var spacingMul = (this.width < 640 ? 0.88 : 1.04) * (lc.gapMultiplier || 1.0);
    var rightmostX = this.width;
    var play = this._getPlayableSpan();
    var i, obs, st;

    // 1. Update obstacles (Level 1 stays stationary; L2 moves smoothly; L3+ adds rotating gates & staged ramp!)
    for (i = 0; i < this.obstacles.length; i += 1) {
      obs = this.obstacles[i];
      obs.baseX -= speed * dt;
      if (obs.type === 'gate') {
        obs.angle += (obs.rotSpeed || 0.85) * rotRamp * dt;
      }
      this._applyObstacleMotion(obs);
      if (obs.hitFlash > 0) {
        obs.hitFlash = Math.max(0, obs.hitFlash - dt * 2.4);
      }
      if (!obs.passed && !obs.hit && typeof carpetX === 'number' && obs.x + obs.width * 0.5 < carpetX - 40) {
        obs.passed = true;
        this.avoidedCount += 1;
      }
      if (obs.baseX > rightmostX) {
        rightmostX = obs.baseX;
      }
    }

    // Recycle obstacles only while portal is NOT active so the Finish Portal stays grand and fair
    for (i = this.obstacles.length - 1; i >= 0; i -= 1) {
      obs = this.obstacles[i];
      var offLeftEdge = obs.baseX + (obs.moveRangeX || 0) < -obs.width * 1.25;
      if (offLeftEdge) {
        this.obstacles.splice(i, 1);
        if (!this.portalOpened && !this.guardianSpawned) {
          var def;
          if (this.levelNumber === 5) {
            def = pattern[this.stagePatternIndex % pattern.length];
            this.stagePatternIndex += 1;
          } else {
            def = pattern[this.patternIndex % pattern.length];
            this.patternIndex += 1;
          }
          var minGap = this.levelNumber === 5 ? 385 : 310;
          var nextX = Math.max(this.width + 130, rightmostX + Math.max(minGap, def.gapX || minGap) * spacingMul);
          this.obstacles.push(this._createObstacle(def, nextX));
          rightmostX = nextX;
        }
      }
    }

    // 2. Update Level 2 special wind zones & internal flying particles
    var rightmostZoneX = this.width + 80;
    for (i = 0; i < this.windZones.length; i += 1) {
      if (this.windZones[i].x > rightmostZoneX) {
        rightmostZoneX = this.windZones[i].x;
      }
    }
    for (i = this.windZones.length - 1; i >= 0; i -= 1) {
      var wz = this.windZones[i];
      wz.x -= speed * dt;
      for (var wp = 0; wp < wz.particles.length; wp += 1) {
        var pt = wz.particles[wp];
        if (wz.dir === 'up') {
          pt.v -= pt.speed * dt * 0.9;
          if (pt.v < 0) { pt.v += 1; pt.u = Math.random(); }
        } else if (wz.dir === 'down') {
          pt.v += pt.speed * dt * 0.9;
          if (pt.v > 1) { pt.v -= 1; pt.u = Math.random(); }
        } else if (wz.dir === 'right') {
          pt.u += pt.speed * dt * 0.95;
          if (pt.u > 1) { pt.u -= 1; pt.v = Math.random(); }
        } else {
          pt.u -= pt.speed * dt * 0.95;
          if (pt.u < 0) { pt.u += 1; pt.v = Math.random(); }
        }
      }
      if (wz.x + wz.w * 0.5 < -80) {
        if (!this.portalOpened) {
          var spacingZ = this.width < 640 ? 460 : 640;
          wz.x = Math.max(this.width + wz.w * 0.8, rightmostZoneX + spacingZ);
          wz.y = play.top + play.span * wz.yRatio;
          rightmostZoneX = wz.x;
        } else {
          this.windZones.splice(i, 1);
        }
      }
    }

    // 2b. Update Level 4 cycling Lightning Zones (pause-safe interval timing)
    var rightmostLzX = this.width + 120;
    for (i = 0; i < this.lightningZones.length; i += 1) {
      if (this.lightningZones[i].x > rightmostLzX) {
        rightmostLzX = this.lightningZones[i].x;
      }
    }
    for (i = this.lightningZones.length - 1; i >= 0; i -= 1) {
      var lz = this.lightningZones[i];
      lz.x -= speed * dt;
      lz.cycleTime = (lz.cycleTime + dt) % LIGHTNING_CYCLE_DUR;
      this._syncLightningState(lz);
      if (lz.x + lz.halfW < -90) {
        if (!this.portalOpened) {
          var lzSpacing = this.levelNumber === 5
            ? (this.width < 640 ? 580 : 790)
            : (this.width < 640 ? 490 : 690);
          var nextLzX = Math.max(this.width + 150, rightmostLzX + lzSpacing);
          if (this.levelNumber === 5) {
            nextLzX = this._nudgeAwayFromBarriers(nextLzX);
          }
          lz.x = nextLzX;
          rightmostLzX = lz.x;
        } else {
          this.lightningZones.splice(i, 1);
        }
      }
    }

    // 2c. Update Level 4 & 5 Magical Switches, Locked/Golden Gates & Countdown Timer
    this.gateTimerExpired = false;
    this.goldenGateClearedNow = false;
    var rightmostSwX = this.width + 60;
    for (i = 0; i < this.switches.length; i += 1) {
      if (!this.switches[i].activated && this.switches[i].x > rightmostSwX) {
        rightmostSwX = this.switches[i].x;
      }
    }
    for (i = 0; i < this.switches.length; i += 1) {
      var sw = this.switches[i];
      sw.x -= speed * dt;
      if (sw.activated) {
        sw.glowPulse = Math.min(1, sw.glowPulse + dt * 3.0);
      } else if (sw.x < -70) {
        // Never soft-lock: unactivated switches loop cleanly back ahead of their locked gate!
        sw.x = Math.max(this.width + 130, rightmostSwX + (sw.isGolden ? 300 : 260));
        sw.y = play.top + play.span * sw.yRatio;
        rightmostSwX = sw.x;
      }
    }

    for (i = 0; i < this.lockedGates.length; i += 1) {
      var lg = this.lockedGates[i];
      if (lg.hitFlash > 0) lg.hitFlash = Math.max(0, lg.hitFlash - dt * 2.5);
      if (lg.open) {
        lg.openProgress = Math.min(1, lg.openProgress + dt * 2.1);
        lg.x -= speed * dt;
        // Level 5 Golden Gate fair countdown timer (pause-safe, never kills player on timeout)
        if (lg.isGolden && lg.timerActive && !lg.passed) {
          lg.timerRemaining = Math.max(0, lg.timerRemaining - dt);
          if (lg.timerRemaining <= 0) {
            // Timeout resets gate & switches fairly ahead so player can retry without losing a life!
            lg.open = false;
            lg.timerActive = false;
            lg.timerRemaining = 0;
            lg.openProgress = 0;
            lg.activatedCount = 0;
            lg.hit = false;
            lg.relockCount = (lg.relockCount || 0) + 1;
            lg.x = Math.max(this.width * 0.80, this.width + 1350);
            var resetIdx = 0;
            for (var rIdx = 0; rIdx < this.switches.length; rIdx += 1) {
              var rSw = this.switches[rIdx];
              if (rSw.gateId !== lg.id) continue;
              rSw.activated = false;
              rSw.glowPulse = 0;
              rSw.x = this.width + 260 + resetIdx * 420;
              rSw.y = play.top + play.span * rSw.yRatio;
              resetIdx += 1;
            }
            this.activatedSwitchesCount = 0;
            this.gateTimerExpired = true;
            this.floatingTexts.push({
              x: this.width * 0.5,
              y: this.height * 0.36,
              text: 'GATE CLOSED! RETRY SWITCHES',
              life: 1.6,
              color: '#ffd08a'
            });
          } else if (typeof carpetX === 'number' && lg.x <= carpetX + 10 && lg.openProgress >= 0.35) {
            lg.passed = true;
            lg.timerActive = false;
            this.openedGatesCount += 1;
            this.goldenGateClearedNow = true;
            this._spawnCrystalBurst(Math.max(90, lg.x), this.height * 0.5, lg.scale * 1.55, {
              light: '#fffbe0',
              core: '#ffd84d',
              dark: '#a86b10'
            });
            this.floatingTexts.push({
              x: Math.max(120, Math.min(this.width - 120, lg.x)),
              y: this.height * 0.42,
              text: 'GATE CLEARED! +' + this.goldenGateClearPoints,
              life: 1.5,
              color: '#fff19a'
            });
            if (this.canUnlockPortal() && !this.portalOpened) {
              this._tryTriggerFinalPhase();
            }
          }
        }
      } else {
        lg.x -= speed * dt;
        // Wait patiently on the right side if its required switches aren't lit yet (zero unfair dead-end!)
        var holdX = this.width * 0.80;
        if (lg.x < holdX) {
          lg.x = holdX;
        }
      }
    }

    // 2d. Update Level 4 Energy Refill Orbs (loop ahead if missed so player never runs dry)
    var rightmostEoX = this.width + 80;
    for (i = 0; i < this.energyOrbs.length; i += 1) {
      if (!this.energyOrbs[i].collected && this.energyOrbs[i].x > rightmostEoX) {
        rightmostEoX = this.energyOrbs[i].x;
      }
    }
    for (i = 0; i < this.energyOrbs.length; i += 1) {
      var eo = this.energyOrbs[i];
      if (eo.collected) continue;
      eo.x -= speed * dt;
      if (eo.x < -64) {
        eo.x = Math.max(this.width + 150, rightmostEoX + 420);
        eo.y = play.top + play.span * eo.yRatio;
        rightmostEoX = eo.x;
      }
    }

    // 3. Update glowing collectible stars (recycle missed stars ahead so player can always get 5/5)
    var rightmostStarX = this.width + 60;
    for (i = 0; i < this.stars.length; i += 1) {
      st = this.stars[i];
      if (!st.collected && st.x > rightmostStarX) {
        rightmostStarX = st.x;
      }
    }

    for (i = 0; i < this.stars.length; i += 1) {
      st = this.stars[i];
      if (st.collected) continue;
      st.x -= speed * dt;
      if (st.x < -64) {
        st.x = Math.max(this.width + 140, rightmostStarX + 340);
        st.y = play.top + play.span * st.yRatio;
        rightmostStarX = st.x;
      }
    }

    // 3b. Update Level 2 golden coins (missed coins loop ahead gently)
    var rightmostCoinX = this.width + 50;
    for (i = 0; i < this.coins.length; i += 1) {
      if (!this.coins[i].collected && this.coins[i].x > rightmostCoinX) {
        rightmostCoinX = this.coins[i].x;
      }
    }
    for (i = 0; i < this.coins.length; i += 1) {
      var cn = this.coins[i];
      if (cn.collected) continue;
      cn.x -= speed * dt;
      if (cn.x < -56) {
        cn.x = Math.max(this.width + 120, rightmostCoinX + 290);
        cn.y = play.top + play.span * cn.yRatio;
        rightmostCoinX = cn.x;
      }
    }

    // 3c. Update Level 3 collectible crystals (missed crystals loop ahead cleanly)
    var rightmostCrystalX = this.width + 70;
    for (i = 0; i < this.crystals.length; i += 1) {
      if (!this.crystals[i].collected && this.crystals[i].x > rightmostCrystalX) {
        rightmostCrystalX = this.crystals[i].x;
      }
    }
    for (i = 0; i < this.crystals.length; i += 1) {
      var cr = this.crystals[i];
      if (cr.collected) continue;
      cr.x -= speed * dt;
      if (cr.x < -64) {
        cr.x = Math.max(this.width + 150, rightmostCrystalX + 380);
        cr.y = play.top + play.span * cr.yRatio;
        rightmostCrystalX = cr.x;
      }
    }

    // 3. Update Finish Portal once unlocked
    if (this.portal && !this.portal.entered) {
      this.portal.pulse += dt * 3.2;
      this.portal.x -= speed * 0.92 * dt;
      // Gently hover near center-right if player wants to fly right into it (never lost off-screen!)
      var targetStopX = this.width * 0.78;
      if (this.portal.x < targetStopX) {
        this.portal.x = targetStopX;
      }
    }

    // 3d. Update Level 5 Celestial Sky Guardian & Energy Waves
    if (this.guardian && this.guardian.state !== 'gone') {
      var gd = this.guardian;
      gd.wingPhase += dt * (gd.state === 'charge' ? 5.6 : gd.state === 'victory' ? 4.2 : 3.2);
      gd.auraPulse += dt * 3.8;
      if (gd.state === 'enter') {
        gd.x += (gd.targetX - gd.x) * Math.min(1, dt * 3.4);
        gd.y = gd.baseY + Math.sin(this.time * 1.9) * Math.min(62, play.span * 0.16);
        if (Math.abs(gd.x - gd.targetX) < 6) {
          gd.x = gd.targetX;
          gd.state = 'cooldown';
          gd.stateTimer = 0.85;
        }
      } else if (gd.state === 'cooldown') {
        gd.y = gd.baseY + Math.sin(this.time * 2.1) * Math.min(90, play.span * 0.25);
        gd.stateTimer -= dt;
        if (gd.stateTimer <= 0 && this.guardianWavesFired < this.guardianTotalWaves) {
          gd.state = 'charge';
          gd.stateTimer = 0;
          gd.chargeProgress = 0;
        }
      } else if (gd.state === 'charge') {
        // Gentle tracking toward carpet altitude during wind-up so player reads & dodges cleanly
        var aimY = gd.baseY + Math.sin(this.time * 2.1) * Math.min(90, play.span * 0.25);
        gd.y += (aimY - gd.y) * Math.min(1, dt * 4);
        gd.stateTimer += dt;
        gd.chargeProgress = Math.min(1, gd.stateTimer / GUARDIAN_CHARGE_DUR);
        if (gd.stateTimer >= GUARDIAN_CHARGE_DUR) {
          this._launchGuardianWave(typeof carpetX === 'number' ? (this._lastCarpetY || gd.y) : gd.y);
          gd.state = 'cooldown';
          gd.chargeProgress = 0;
          gd.stateTimer = Math.max(0.95, GUARDIAN_COOLDOWN_DUR - this.guardianWavesFired * 0.06);
        }
      } else if (gd.state === 'victory') {
        gd.victoryTimer += dt;
        gd.y -= 28 * dt;
        gd.alpha = Math.max(0, 1 - gd.victoryTimer / 1.5);
        if (gd.victoryTimer >= 0.45 && !this.portalOpened) {
          this.spawnPortal();
        }
        if (gd.victoryTimer >= 1.55) {
          gd.state = 'gone';
        }
      }

      // Move active energy waves & count dodged/resolved waves cleanly
      var resolvedGroups = {};
      for (i = this.guardianWaves.length - 1; i >= 0; i -= 1) {
        var gw = this.guardianWaves[i];
        gw.x += gw.vx * dt;
        gw.y += gw.vy * dt;
        gw.pulse += dt * 7;
        // Gently bounce vertically inside playable sky band so waves remain visible & fair
        if (gw.y < play.top + gw.r) {
          gw.y = play.top + gw.r;
          gw.vy = Math.abs(gw.vy);
        } else if (gw.y > play.bottom - gw.r) {
          gw.y = play.bottom - gw.r;
          gw.vy = -Math.abs(gw.vy);
        }
        if (gw.hit || gw.x < -70) {
          if (!gw.hit && !gw.resolved) {
            gw.resolved = true;
            this.guardianWavesDodged += 1;
            this.guardianWaveDodgedNow += 1;
            this.floatingTexts.push({
              x: 92,
              y: Math.max(96, Math.min(this.height - 64, gw.y)),
              text: 'DODGED! +' + this.guardianWavePoints,
              life: 0.95,
              color: '#9efff0'
            });
          }
          resolvedGroups[gw.waveGroup] = true;
          this.guardianWaves.splice(i, 1);
        }
      }

      // Check how many complete fired wave groups have cleared off-screen or dissipated
      if (this.guardianWavesFired > 0 && gd.state !== 'victory' && gd.state !== 'gone') {
        var activeGroups = {};
        for (i = 0; i < this.guardianWaves.length; i += 1) {
          activeGroups[this.guardianWaves[i].waveGroup] = true;
        }
        var doneCount = 0;
        for (var gNum = 1; gNum <= this.guardianWavesFired; gNum += 1) {
          if (!activeGroups[gNum]) doneCount += 1;
        }
        this.guardianWavesResolved = doneCount;
        if (this.guardianWavesResolved >= this.guardianTotalWaves) {
          gd.state = 'victory';
          gd.victoryTimer = 0;
          this.guardianDefeated = true;
          this.guardianDefeatedNow = true;
          this.guardianWaves = [];
          // Grand multi-ring golden supernova celebration bursts!
          this._spawnCrystalBurst(gd.x, gd.y, gd.scale * 2.1, { light: '#fffbe0', core: '#ffd84d', dark: '#a86b10' });
          this._spawnCrystalBurst(gd.x - 40, gd.y - 40, gd.scale * 1.4, { light: '#e8fdff', core: '#6ef5ff', dark: '#1a6899' });
          this._spawnCrystalBurst(gd.x + 30, gd.y + 38, gd.scale * 1.4, { light: '#fff2fa', core: '#ff8fd6', dark: '#8c2262' });
          this.floatingTexts.push({
            x: Math.min(this.width - 140, gd.x),
            y: Math.max(100, gd.y - 54),
            text: 'GUARDIAN BLESSED! +' + this.guardianVictoryBonus,
            life: 1.9,
            color: '#fff4a8'
          });
        }
      }
    }

    // 4. Update star collection burst VFX & floating +100 popups
    for (i = this.starBursts.length - 1; i >= 0; i -= 1) {
      var b = this.starBursts[i];
      b.life -= b.decay * dt;
      b.ringR += 135 * b.scale * dt;
      for (var pIdx = 0; pIdx < b.shards.length; pIdx += 1) {
        var sh = b.shards[pIdx];
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vx *= Math.exp(-3.0 * dt);
        sh.vy *= Math.exp(-3.0 * dt);
        sh.spin += dt * 4.5;
      }
      if (b.life <= 0) {
        this.starBursts.splice(i, 1);
      }
    }

    for (i = this.floatingTexts.length - 1; i >= 0; i -= 1) {
      var ft = this.floatingTexts[i];
      ft.y -= 58 * dt;
      ft.life -= dt * 1.15;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  };

  Level1SkyGarden.prototype.checkEnergyOrbCollection = function (carpetHitbox, time) {
    if (!carpetHitbox || this.energyOrbs.length === 0) return { items: [], masteryBonus: false };
    var items = [];
    var masteryBonus = false;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.energyOrbs.length; i += 1) {
      var eo = this.energyOrbs[i];
      if (eo.collected || this.collectedEnergyOrbIds[eo.id]) continue;
      var bobY = eo.y + Math.sin((time || 0) * 3.6 + eo.phase) * 6 * eo.scale;
      var dx = eo.x - cx;
      var dy = bobY - cy;
      var pickR = eo.r + cr + 10;
      if (dx * dx + dy * dy <= pickR * pickR) {
        eo.collected = true;
        this.collectedEnergyOrbIds[eo.id] = true;
        this.collectedEnergyOrbs = Object.keys(this.collectedEnergyOrbIds).length;
        this._spawnCrystalBurst(eo.x, bobY, eo.scale * 1.05, {
          light: '#e8fffb',
          core: '#52ffe8',
          dark: '#0e6e7a'
        });
        items.push({ orb: eo, x: eo.x, y: bobY });
      }
    }

    if (this.totalEnergyOrbs > 0 && this.collectedEnergyOrbs >= this.totalEnergyOrbs && !this.energyBonusAwarded) {
      this.energyBonusAwarded = true;
      masteryBonus = true;
      this.floatingTexts.push({
        x: cx,
        y: Math.max(84, cy - 42),
        text: '+' + this.energyMasteryBonus + ' ENERGY BONUS!',
        life: 1.3,
        color: '#9efff0'
      });
    }

    return { items: items, masteryBonus: masteryBonus };
  };

  Level1SkyGarden.prototype.checkSwitchActivation = function (carpetHitbox, time) {
    if (!carpetHitbox || this.switches.length === 0) return { activated: [], openedGates: [] };
    var activated = [];
    var openedGates = [];
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.switches.length; i += 1) {
      var sw = this.switches[i];
      if (sw.activated) continue;
      var bobY = sw.y + Math.sin((time || 0) * 3.0 + sw.phase) * 5 * sw.scale;
      var dx = sw.x - cx;
      var dy = bobY - cy;
      // Generous magical proximity aura so flying near activates cleanly!
      var extraR = sw.isGolden ? 38 : 34;
      var triggerR = sw.r + cr + extraR * sw.scale;
      if (dx * dx + dy * dy <= triggerR * triggerR) {
        sw.activated = true;
        sw.glowPulse = 0.25;
        this._spawnCrystalBurst(sw.x, bobY, sw.scale * (sw.isGolden ? 1.25 : 1.1), sw.isGolden ? {
          light: '#fffbe0',
          core: '#ffd85c',
          dark: '#a86b14'
        } : {
          light: '#e8fffb',
          core: '#62ffe0',
          dark: '#147a70'
        });

        var totalActive = 0;
        for (var aIdx = 0; aIdx < this.switches.length; aIdx += 1) {
          if (this.switches[aIdx].activated) totalActive += 1;
        }
        this.activatedSwitchesCount = totalActive;

        this.floatingTexts.push({
          x: sw.x,
          y: bobY - 18,
          text: sw.isGolden ? ('SWITCH ' + totalActive + '/' + this.totalSwitches + ' LIT!') : ('RUNE ' + sw.roman + ' LIT!'),
          life: 1.2,
          color: sw.isGolden ? '#ffe885' : '#9effe8'
        });
        activated.push(sw);

        // Update linked Locked / Golden Gate progress
        for (var g = 0; g < this.lockedGates.length; g += 1) {
          var lg = this.lockedGates[g];
          if (lg.id !== sw.gateId) continue;
          var count = 0;
          for (var sIdx = 0; sIdx < this.switches.length; sIdx += 1) {
            if (this.switches[sIdx].gateId === lg.id && this.switches[sIdx].activated) {
              count += 1;
            }
          }
          lg.activatedCount = count;
          if (!lg.open && count >= lg.required) {
            lg.open = true;
            if (lg.isGolden) {
              // Start fair countdown timer; counts as cleared when player passes through the gate!
              lg.timerActive = true;
              lg.timerRemaining = lg.timerDuration || GOLDEN_GATE_TIMER_SEC;
              this._spawnCrystalBurst(Math.min(this.width - 60, lg.x), this.height * 0.5, lg.scale * 1.6, {
                light: '#fffbe0',
                core: '#ffd84d',
                dark: '#a86b14'
              });
              this.floatingTexts.push({
                x: Math.min(this.width - 110, Math.max(140, lg.x)),
                y: this.height * 0.40,
                text: 'GOLDEN GATE OPEN! ' + Math.round(lg.timerRemaining) + 's',
                life: 1.6,
                color: '#fff19a'
              });
            } else {
              this.openedGatesCount += 1;
              this._spawnCrystalBurst(Math.min(this.width - 60, lg.x), this.height * 0.5, lg.scale * 1.45, {
                light: '#fff9d6',
                core: '#ffd966',
                dark: '#9e6814'
              });
              this.floatingTexts.push({
                x: Math.min(this.width - 90, Math.max(120, lg.x)),
                y: this.height * 0.42,
                text: 'GATE ' + lg.roman + ' OPEN!',
                life: 1.4,
                color: '#ffe885'
              });
            }
            openedGates.push(lg);
          }
        }
      }
    }

    // Unlock Final Storm Exit Portal (or Guardian Duel on Level 5!)
    if (this.canUnlockPortal() && !this.portalOpened) {
      this._tryTriggerFinalPhase();
    }

    return { activated: activated, openedGates: openedGates };
  };

  Level1SkyGarden.prototype.checkLockedGateCollision = function (carpetHitbox) {
    if (!carpetHitbox || this.lockedGates.length === 0) return null;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.lockedGates.length; i += 1) {
      var lg = this.lockedGates[i];
      if (lg.hit || lg.openProgress >= 0.72) continue;
      var halfW = lg.width * 0.5;
      var halfScreenH = this.height * 0.5;
      var slideOffset = lg.openProgress * halfScreenH;
      // Upper gate door
      if (circleRectIntersect(cx, cy, cr, lg.x - halfW, 0, lg.width, Math.max(0, halfScreenH - slideOffset))) {
        return lg;
      }
      // Lower gate door
      if (circleRectIntersect(cx, cy, cr, lg.x - halfW, halfScreenH + slideOffset, lg.width, Math.max(0, halfScreenH - slideOffset))) {
        return lg;
      }
    }
    return null;
  };

  Level1SkyGarden.prototype.checkLightningCollision = function (carpetHitbox) {
    if (!carpetHitbox || this.lightningZones.length === 0) return null;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.lightningZones.length; i += 1) {
      var lz = this.lightningZones[i];
      if (lz.state !== 'active' || lz.hitThisCycle || lz.hit) continue;
      if (Math.abs(cx - lz.x) <= lz.halfW + cr * 0.72) {
        return {
          id: lz.id,
          type: 'lightning',
          x: lz.x,
          y: cy,
          zone: lz
        };
      }
    }
    return null;
  };

  Level1SkyGarden.prototype.checkCollision = function (carpetHitbox) {
    if (!carpetHitbox) return null;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      if (obs.hit) continue;
      if (Math.abs(obs.x - cx) > obs.width * 0.65 + cr) continue;

      if (obs.type === 'barrier') {
        // Accurate AABB-vs-circle check against upper & lower crystal pillars
        var halfW = obs.width * 0.44;
        var rx = obs.x - halfW;
        var rw = halfW * 2;
        if (obs.gapTop > 0 && circleRectIntersect(cx, cy, cr, rx, 0, rw, obs.gapTop)) {
          return obs;
        }
        if (obs.gapBottom < this.height && circleRectIntersect(cx, cy, cr, rx, obs.gapBottom, rw, this.height - obs.gapBottom)) {
          return obs;
        }
        continue;
      }

      if (obs.type === 'gate') {
        // Accurate hub check + segment-vs-circle check for each rotating crystal blade!
        var hubDistSq = (obs.x - cx) * (obs.x - cx) + (obs.y - cy) * (obs.y - cy);
        var hubMin = (obs.hubR || 13) + cr;
        if (hubDistSq <= hubMin * hubMin) return obs;

        var ax = Math.cos(obs.angle) * obs.armLen;
        var ay = Math.sin(obs.angle) * obs.armLen;
        var segDistSq = pointToSegmentDistSq(cx, cy, obs.x - ax, obs.y - ay, obs.x + ax, obs.y + ay);
        var bladeMin = (obs.bladeThick || 11) + cr;
        if (segDistSq <= bladeMin * bladeMin) return obs;
        continue;
      }

      for (var j = 0; j < obs.colliders.length; j += 1) {
        var col = obs.colliders[j];
        var dx = (obs.x + col.ox) - cx;
        var dy = (obs.y + col.oy) - cy;
        var minDist = col.r + cr;
        if (dx * dx + dy * dy <= minDist * minDist) {
          return obs;
        }
      }
    }
    return null;
  };

  Level1SkyGarden.prototype.checkStarCollection = function (carpetHitbox, time) {
    if (!carpetHitbox) return [];
    var collectedNow = [];
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.stars.length; i += 1) {
      var st = this.stars[i];
      if (st.collected) continue;
      var bobY = st.y + Math.sin((time || 0) * 3.1 + st.phase) * 7 * st.scale;
      var dx = st.x - cx;
      var dy = bobY - cy;
      var pickR = st.r + cr + 10;
      if (dx * dx + dy * dy <= pickR * pickR) {
        st.collected = true;
        this.collectedStars += 1;
        this._spawnStarBurst(st.x, bobY, st.scale);
        this.floatingTexts.push({
          x: st.x,
          y: bobY - 12,
          text: '+' + this.starPoints,
          life: 1
        });
        collectedNow.push(st);
      }
    }

    if (this.canUnlockPortal() && !this.portalOpened) {
      this._tryTriggerFinalPhase();
    }

    return collectedNow;
  };

  Level1SkyGarden.prototype.checkCrystalCollection = function (carpetHitbox, time) {
    if (!carpetHitbox || this.crystals.length === 0) return { items: [], bonusAwarded: false };
    var items = [];
    var bonusAwarded = false;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.crystals.length; i += 1) {
      var crystal = this.crystals[i];
      // Strict duplicate protection using both flag and unique ID map
      if (crystal.collected || this.collectedCrystalIds[crystal.id]) continue;
      var bobY = crystal.y + Math.sin((time || 0) * 3.4 + crystal.phase) * 6 * crystal.scale;
      var dx = crystal.x - cx;
      var dy = bobY - cy;
      var pickR = crystal.r + cr + 10;
      if (dx * dx + dy * dy <= pickR * pickR) {
        crystal.collected = true;
        this.collectedCrystalIds[crystal.id] = true;
        this.collectedCrystals = Object.keys(this.collectedCrystalIds).length;
        var style = COLLECTIBLE_CRYSTAL_STYLES[crystal.kind] || COLLECTIBLE_CRYSTAL_STYLES.blue;
        this._spawnCrystalBurst(crystal.x, bobY, crystal.scale, style);
        this.floatingTexts.push({
          x: crystal.x,
          y: bobY - 12,
          text: '+' + crystal.points,
          life: 1,
          color: style.text
        });
        items.push(crystal);
      }
    }

    // Trigger all-crystals bonus strictly once per run
    if (this.totalCrystals > 0 && this.collectedCrystals >= this.totalCrystals && !this.crystalBonusAwarded) {
      this.crystalBonusAwarded = true;
      bonusAwarded = true;
      this.floatingTexts.push({
        x: cx,
        y: Math.max(84, cy - 38),
        text: '+' + this.crystalBonusPoints + ' BONUS!',
        life: 1.25,
        color: '#fff2a6'
      });
    }

    // Unlock Crystal Exit Portal (or Guardian Duel on Level 5!) when ALL requirements are gathered!
    if (this.canUnlockPortal() && !this.portalOpened) {
      this._tryTriggerFinalPhase();
    }

    return { items: items, bonusAwarded: bonusAwarded };
  };

  Level1SkyGarden.prototype._spawnCrystalBurst = function (x, y, scale, style) {
    var s = scale || 1;
    var shards = [];
    var colors = [style.light, style.core, '#ffffff', style.core];
    for (var i = 0; i < 16; i += 1) {
      var angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.2;
      var spd = (80 + Math.random() * 155) * s;
      shards.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: (4.2 + Math.random() * 3.8) * s,
        color: colors[i % colors.length],
        spin: Math.random() * Math.PI * 2
      });
    }
    this.starBursts.push({
      x: x,
      y: y,
      scale: s * 1.15,
      ringR: 12 * s,
      life: 1,
      decay: 1.45,
      color: style.core,
      shards: shards
    });
  };

  Level1SkyGarden.prototype.checkCoinCollection = function (carpetHitbox, time) {
    if (!carpetHitbox || this.coins.length === 0) return [];
    var collectedNow = [];
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.coins.length; i += 1) {
      var cn = this.coins[i];
      if (cn.collected) continue;
      var bobY = cn.y + Math.sin((time || 0) * 3.8 + cn.phase) * 5 * cn.scale;
      var dx = cn.x - cx;
      var dy = bobY - cy;
      var pickR = cn.r + cr + 10;
      if (dx * dx + dy * dy <= pickR * pickR) {
        cn.collected = true;
        this.collectedCoins += 1;
        this._spawnCoinBurst(cn.x, bobY, cn.scale);
        this.floatingTexts.push({
          x: cn.x,
          y: bobY - 10,
          text: '+' + this.coinPoints,
          life: 1,
          color: '#ffe57a'
        });
        collectedNow.push(cn);
      }
    }
    return collectedNow;
  };

  Level1SkyGarden.prototype._spawnCoinBurst = function (x, y, scale) {
    var s = scale || 1;
    var shards = [];
    var colors = ['#fff6c4', '#ffd34d', '#f5a623', '#ffffff'];
    for (var i = 0; i < 10; i += 1) {
      var angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
      var spd = (60 + Math.random() * 115) * s;
      shards.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: (3 + Math.random() * 2.5) * s,
        color: colors[i % colors.length],
        spin: Math.random() * Math.PI * 2
      });
    }
    this.starBursts.push({
      x: x,
      y: y,
      scale: s * 0.85,
      ringR: 10 * s,
      life: 1,
      decay: 1.9,
      shards: shards
    });
  };

  Level1SkyGarden.prototype.checkPortalEntry = function (carpetHitbox) {
    if (!this.portal || this.portal.entered || !carpetHitbox) return false;
    var dx = this.portal.x - carpetHitbox.x;
    var dy = this.portal.y - carpetHitbox.y;
    var entryR = this.portal.r + carpetHitbox.r * 0.65;
    if (dx * dx + dy * dy <= entryR * entryR) {
      this.portal.entered = true;
      this._spawnStarBurst(this.portal.x, this.portal.y, this.portal.scale * 1.4);
      return true;
    }
    return false;
  };

  Level1SkyGarden.prototype._spawnStarBurst = function (x, y, scale) {
    var s = scale || 1;
    var shards = [];
    var colors = ['#fff9d1', '#ffd65c', '#ffae3d', '#9efcff'];
    for (var i = 0; i < 14; i += 1) {
      var angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.2;
      var spd = (75 + Math.random() * 145) * s;
      shards.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: (4 + Math.random() * 3.5) * s,
        color: colors[i % colors.length],
        spin: Math.random() * Math.PI * 2
      });
    }
    this.starBursts.push({
      x: x,
      y: y,
      scale: s,
      ringR: 12 * s,
      life: 1,
      decay: 1.55,
      shards: shards
    });
  };

  Level1SkyGarden.prototype.markHit = function (obs) {
    if (!obs) return;
    if (obs.type === 'lightning' && obs.zone) {
      obs.zone.hitThisCycle = true;
      obs.zone.hit = true;
      return;
    }
    if (obs.type === 'energyWave') {
      obs.hit = true;
      obs.resolved = true;
      this._spawnCrystalBurst(obs.x, obs.y, obs.scale || 1, {
        light: '#fffbe0',
        core: '#68f2ff',
        dark: '#186292'
      });
      return;
    }
    obs.hit = true;
    obs.hitFlash = 1;
  };

  Level1SkyGarden.prototype.draw = function (ctx, time) {
    var i;
    // Draw Level 2 & 4 special wind zones behind obstacles & stars for crystal-clear depth
    for (i = 0; i < this.windZones.length; i += 1) {
      var wz = this.windZones[i];
      if (wz.x + wz.w * 0.5 < -40 || wz.x - wz.w * 0.5 > this.width + 40) continue;
      this._drawWindZone(ctx, wz, time);
    }

    // Draw glowing tether beams linking activated switches toward their locked gates
    for (i = 0; i < this.switches.length; i += 1) {
      var tSw = this.switches[i];
      if (!tSw.activated || tSw.x < -80 || tSw.x > this.width + 80) continue;
      for (var tg = 0; tg < this.lockedGates.length; tg += 1) {
        var tGate = this.lockedGates[tg];
        if (tGate.id !== tSw.gateId || tGate.openProgress >= 1) continue;
        if (tGate.x < -80 || tGate.x > this.width + 180) continue;
        ctx.save();
        ctx.strokeStyle = 'rgba(110, 255, 224, 0.38)';
        ctx.lineWidth = Math.max(1.6, 2.6 * tSw.scale);
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -time * 52;
        ctx.beginPath();
        ctx.moveTo(tSw.x, tSw.y);
        ctx.lineTo(tGate.x, this.height * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Draw Level 4 Magical Switches
    for (i = 0; i < this.switches.length; i += 1) {
      var sw = this.switches[i];
      if (sw.x < -80 || sw.x > this.width + 80) continue;
      this._drawMagicalSwitch(ctx, sw, time);
    }

    // Draw Level 4 Locked Storm Gates
    for (i = 0; i < this.lockedGates.length; i += 1) {
      var lg = this.lockedGates[i];
      if (lg.x < -80 || lg.x > this.width + 100 || lg.openProgress >= 1) continue;
      this._drawLockedGate(ctx, lg, time);
    }

    // Draw Level 4 dangerous cycling Lightning Zones
    for (i = 0; i < this.lightningZones.length; i += 1) {
      var lz = this.lightningZones[i];
      if (lz.x + lz.halfW < -60 || lz.x - lz.halfW > this.width + 60) continue;
      this._drawLightningZone(ctx, lz, time);
    }

    // Draw subtle glide track guides behind horizontally moving platforms for predictable reading
    for (i = 0; i < this.obstacles.length; i += 1) {
      var pObs = this.obstacles[i];
      if (pObs.type === 'platform' && pObs.moveRangeX > 0) {
        var trLeft = pObs.baseX - pObs.moveRangeX;
        var trRight = pObs.baseX + pObs.moveRangeX;
        if (trRight < -100 || trLeft > this.width + 100) continue;
        ctx.save();
        ctx.strokeStyle = 'rgba(170, 244, 255, 0.36)';
        ctx.lineWidth = Math.max(1.5, 2.2 * pObs.scale);
        ctx.setLineDash([8 * pObs.scale, 8 * pObs.scale]);
        ctx.beginPath();
        ctx.moveTo(trLeft, pObs.baseY);
        ctx.lineTo(trRight, pObs.baseY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255, 226, 138, 0.65)';
        ctx.beginPath();
        ctx.arc(trLeft, pObs.baseY, 3.8 * pObs.scale, 0, Math.PI * 2);
        ctx.arc(trRight, pObs.baseY, 3.8 * pObs.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw obstacles (stationary in Level 1, smoothly moving in Level 2)
    for (i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      if (obs.x < -obs.width - 20 || obs.x > this.width + obs.width + 20) continue;
      ctx.save();
      ctx.translate(obs.x, obs.y);
      if (obs.type === 'cloud') {
        if (this.levelNumber === 3) this._drawCaveMistCloud(ctx, obs, time);
        else if (this.levelNumber === 5) this._drawGoldenTempestCloud(ctx, obs, time);
        else this._drawStormCloud(ctx, obs, time);
      } else if (obs.type === 'rock') {
        if (this.levelNumber === 3) this._drawCrystalRockObstacle(ctx, obs, time);
        else this._drawSkyRock(ctx, obs, time);
      } else if (obs.type === 'platform') {
        this._drawMovingPlatform(ctx, obs, time);
      } else if (obs.type === 'barrier') {
        this._drawCrystalBarrier(ctx, obs, time);
      } else if (obs.type === 'gate') {
        this._drawRotatingGate(ctx, obs, time);
      } else if (this.levelNumber === 3) {
        this._drawCrystalShelfObstacle(ctx, obs, time);
      } else if (this.levelNumber === 4) {
        this._drawStormKeepObstacle(ctx, obs, time);
      } else if (this.levelNumber === 5) {
        this._drawGoldenTempleObstacle(ctx, obs, time);
      } else if (this.levelNumber === 2) {
        this._drawValleyMountainObstacle(ctx, obs, time);
      } else {
        this._drawGardenIsland(ctx, obs, time);
      }
      ctx.restore();
    }

    // Draw approaching danger warning indicators along right edge for Level 3+ gates & narrow barriers
    if (this.levelNumber >= 3) {
      this._drawWarningIndicators(ctx, time);
    }

    // Draw Level 4 Energy Refill Orbs
    for (i = 0; i < this.energyOrbs.length; i += 1) {
      var eoItem = this.energyOrbs[i];
      if (eoItem.collected || eoItem.x < -70 || eoItem.x > this.width + 70) continue;
      this._drawEnergyOrb(ctx, eoItem, time);
    }

    // Draw collectible crystals (Level 3: blue, purple & golden)
    for (i = 0; i < this.crystals.length; i += 1) {
      var crItem = this.crystals[i];
      if (crItem.collected || crItem.x < -80 || crItem.x > this.width + 80) continue;
      this._drawCollectibleCrystal(ctx, crItem, time);
    }

    // Draw golden collectible coins (Level 2 & 3)
    for (i = 0; i < this.coins.length; i += 1) {
      var cn = this.coins[i];
      if (cn.collected || cn.x < -64 || cn.x > this.width + 64) continue;
      this._drawCoin(ctx, cn, time);
    }

    // Draw glowing collectible stars
    for (i = 0; i < this.stars.length; i += 1) {
      var st = this.stars[i];
      if (st.collected || st.x < -80 || st.x > this.width + 80) continue;
      this._drawStar(ctx, st, time);
    }

    // Draw swirling Finish Portal once unlocked (upgraded grand Windy Valley portal for Level 2+)
    if (this.portal) {
      if (this.levelNumber >= 2) {
        this._drawGrandValleyPortal(ctx, this.portal, time);
      } else {
        this._drawPortal(ctx, this.portal, time);
      }
    }

    // Draw Level 5 Celestial Sky Guardian & magical energy waves
    if (this.guardian && this.guardian.state !== 'gone') {
      this._drawGuardian(ctx, this.guardian, time);
    }
    for (i = 0; i < this.guardianWaves.length; i += 1) {
      this._drawGuardianWave(ctx, this.guardianWaves[i], time);
    }

    // Draw star collection burst VFX
    for (i = 0; i < this.starBursts.length; i += 1) {
      var b = this.starBursts[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.strokeStyle = b.color || '#ffe582';
      ctx.lineWidth = Math.max(1.5, 4.5 * b.life * b.scale);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary luminous inner echo ring on crystal bursts
      if (b.color) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = Math.max(1, 2.2 * b.life * b.scale);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.ringR * 0.65, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (var p = 0; p < b.shards.length; p += 1) {
        var sh = b.shards[p];
        ctx.fillStyle = sh.color;
        this._drawFourPointStar(ctx, sh.x, sh.y, sh.size * b.life, sh.spin);
      }
      ctx.restore();
    }

    // Draw floating +100 score popups
    for (i = 0; i < this.floatingTexts.length; i += 1) {
      var ft = this.floatingTexts[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(42, 22, 6, 0.72)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color || '#fff3b0';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  };

  Level1SkyGarden.prototype._drawCoin = function (ctx, cn, time) {
    var s = cn.scale;
    var bobY = cn.y + Math.sin(time * 3.8 + cn.phase) * 5 * s;
    var spinCos = Math.cos(time * 4.2 + cn.phase);
    var coinRx = Math.max(4.5 * s, Math.abs(spinCos) * 15 * s);
    var coinRy = 15 * s;

    ctx.save();
    ctx.translate(cn.x, bobY);

    // Warm radiant golden glow halo
    var halo = ctx.createRadialGradient(0, 0, 3 * s, 0, 0, 34 * s);
    halo.addColorStop(0, 'rgba(255, 232, 130, 0.78)');
    halo.addColorStop(0.5, 'rgba(255, 192, 56, 0.32)');
    halo.addColorStop(1, 'rgba(255, 180, 40, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 34 * s, 0, Math.PI * 2);
    ctx.fill();

    // Thick metallic edge rim behind coin face
    ctx.fillStyle = '#c47b10';
    ctx.beginPath();
    ctx.ellipse(spinCos >= 0 ? -2.2 * s : 2.2 * s, 0, coinRx, coinRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spinning golden coin face
    var faceGrad = ctx.createLinearGradient(-coinRx, -coinRy, coinRx, coinRy);
    faceGrad.addColorStop(0, '#fff7c2');
    faceGrad.addColorStop(0.45, '#ffd447');
    faceGrad.addColorStop(1, '#d98a16');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, coinRx, coinRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fff5cb';
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    ctx.stroke();

    // Inner embossed ring & diamond emblem when facing forward
    if (coinRx > 7 * s) {
      ctx.strokeStyle = 'rgba(168, 102, 10, 0.55)';
      ctx.lineWidth = Math.max(1, 1.4 * s);
      ctx.beginPath();
      ctx.ellipse(0, 0, coinRx * 0.68, coinRy * 0.68, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fff8d4';
      ctx.beginPath();
      ctx.moveTo(0, -6 * s);
      ctx.lineTo(coinRx * 0.34, 0);
      ctx.lineTo(0, 6 * s);
      ctx.lineTo(-coinRx * 0.34, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Occasional top-right glint sparkle
    if (Math.sin(time * 5 + cn.phase) > 0.65) {
      ctx.fillStyle = '#ffffff';
      this._drawFourPointStar(ctx, 8 * s, -10 * s, 4.5 * s, time * 3);
    }

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawCollectibleCrystal = function (ctx, cr, time) {
    var style = COLLECTIBLE_CRYSTAL_STYLES[cr.kind] || COLLECTIBLE_CRYSTAL_STYLES.blue;
    var s = cr.scale;
    var bobY = cr.y + Math.sin(time * 3.4 + cr.phase) * 6 * s;
    var pulse = 0.9 + 0.1 * Math.sin(time * 5.2 + cr.phase);

    ctx.save();
    ctx.translate(cr.x, bobY);

    // Radiant colored outer aura halo
    var haloR = (cr.kind === 'gold' ? 54 : 46) * s * pulse;
    var halo = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, haloR);
    halo.addColorStop(0, style.glow);
    halo.addColorStop(0.55, cr.kind === 'gold' ? 'rgba(255, 216, 77, 0.26)' : cr.kind === 'purple' ? 'rgba(180, 122, 255, 0.26)' : 'rgba(98, 232, 255, 0.26)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Soft rotating crystal light rays (extra radiant on golden rare crystals)
    ctx.save();
    ctx.rotate(time * 0.9 + cr.phase);
    ctx.strokeStyle = style.light;
    ctx.globalAlpha = cr.kind === 'gold' ? 0.65 : 0.42;
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    ctx.lineCap = 'round';
    var rayCount = cr.kind === 'gold' ? 6 : 4;
    for (var r = 0; r < rayCount; r += 1) {
      ctx.rotate((Math.PI * 2) / rayCount);
      ctx.beginPath();
      ctx.moveTo(0, -24 * s * pulse);
      ctx.lineTo(0, -32 * s * pulse);
      ctx.stroke();
    }
    ctx.restore();

    // Faceted tall crystal gem body
    var w = 13 * s * pulse;
    var hTop = 23 * s * pulse;
    var hBot = 19 * s * pulse;
    ctx.beginPath();
    ctx.moveTo(0, -hTop);
    ctx.lineTo(w, -3 * s);
    ctx.lineTo(w * 0.72, 6 * s);
    ctx.lineTo(0, hBot);
    ctx.lineTo(-w * 0.72, 6 * s);
    ctx.lineTo(-w, -3 * s);
    ctx.closePath();

    var cg = ctx.createLinearGradient(-w, -hTop, w, hBot);
    cg.addColorStop(0, style.light);
    cg.addColorStop(0.45, style.core);
    cg.addColorStop(1, style.dark);
    ctx.fillStyle = cg;
    ctx.fill();

    // Bright specular left facet
    ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
    ctx.beginPath();
    ctx.moveTo(0, -hTop);
    ctx.lineTo(-w, -3 * s);
    ctx.lineTo(-w * 0.15, 2 * s);
    ctx.lineTo(0, -hTop * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = style.light;
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Tiny orbiting sparkle star
    var oa = time * 3.0 + cr.phase;
    ctx.fillStyle = '#ffffff';
    this._drawFourPointStar(ctx, Math.cos(oa) * 20 * s, Math.sin(oa) * 14 * s, 4.8 * s, time * 2);

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawEnergyOrb = function (ctx, eo, time) {
    var s = eo.scale;
    var bobY = eo.y + Math.sin(time * 3.6 + eo.phase) * 6 * s;
    var pulse = 0.9 + 0.1 * Math.sin(time * 5.4 + eo.phase);

    ctx.save();
    ctx.translate(eo.x, bobY);

    // Radiant cyan-emerald aura halo
    var halo = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, 42 * s * pulse);
    halo.addColorStop(0, 'rgba(98, 255, 232, 0.85)');
    halo.addColorStop(0.5, 'rgba(255, 226, 110, 0.34)');
    halo.addColorStop(1, 'rgba(98, 255, 232, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 42 * s * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting gold energy ring
    ctx.save();
    ctx.rotate(time * 2.1 + eo.phase);
    ctx.strokeStyle = '#ffe585';
    ctx.lineWidth = Math.max(1.4, 2.2 * s);
    ctx.beginPath();
    ctx.ellipse(0, 0, 21 * s * pulse, 9 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Glowing translucent energy sphere
    var orbR = 14 * s * pulse;
    var og = ctx.createRadialGradient(-orbR * 0.3, -orbR * 0.3, 2, 0, 0, orbR);
    og.addColorStop(0, '#ffffff');
    og.addColorStop(0.45, '#78ffe8');
    og.addColorStop(1, '#128a9c');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(0, 0, orbR, 0, Math.PI * 2);
    ctx.fill();

    // Lightning bolt emblem inside orb
    ctx.fillStyle = '#ffe878';
    ctx.beginPath();
    ctx.moveTo(2 * s, -8 * s);
    ctx.lineTo(-4.5 * s, 1 * s);
    ctx.lineTo(0.5 * s, 1 * s);
    ctx.lineTo(-2 * s, 8 * s);
    ctx.lineTo(5 * s, -1 * s);
    ctx.lineTo(0, -1 * s);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawStar = function (ctx, st, time) {
    var s = st.scale;
    var bobY = st.y + Math.sin(time * 3.1 + st.phase) * 7 * s;
    var pulse = 0.88 + 0.12 * Math.sin(time * 5 + st.phase);
    var rOuter = 20 * s * pulse;
    var rInner = rOuter * 0.46;

    ctx.save();
    ctx.translate(st.x, bobY);

    // Warm radiant golden outer halo
    var halo = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, 52 * s * pulse);
    halo.addColorStop(0, 'rgba(255, 244, 175, 0.85)');
    halo.addColorStop(0.45, 'rgba(255, 204, 72, 0.42)');
    halo.addColorStop(1, 'rgba(255, 196, 60, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 52 * s * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Soft rotating sparkle rays
    ctx.save();
    ctx.rotate(time * 0.85 + st.phase);
    ctx.strokeStyle = 'rgba(255, 246, 196, 0.52)';
    ctx.lineWidth = Math.max(1.2, 2.2 * s);
    ctx.lineCap = 'round';
    for (var ray = 0; ray < 4; ray += 1) {
      ctx.rotate(Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -30 * s * pulse);
      ctx.lineTo(0, -20 * s * pulse);
      ctx.stroke();
    }
    ctx.restore();

    // Main glowing 5-point star silhouette
    ctx.save();
    ctx.rotate(Math.sin(time * 2.1 + st.phase) * 0.16);
    ctx.beginPath();
    for (var i = 0; i < 10; i += 1) {
      var rad = i % 2 === 0 ? rOuter : rInner;
      var angle = -Math.PI * 0.5 + (i * Math.PI) / 5;
      var px = Math.cos(angle) * rad;
      var py = Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    var grad = ctx.createLinearGradient(0, -rOuter, 0, rOuter);
    grad.addColorStop(0, '#fffdf0');
    grad.addColorStop(0.45, '#ffe066');
    grad.addColorStop(1, '#e8961c');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = '#fff5cf';
    ctx.lineWidth = Math.max(1.2, 2 * s);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Orbiting tiny sparkle dot
    var orbAngle = time * 2.8 + st.phase;
    ctx.fillStyle = '#ffffff';
    this._drawFourPointStar(ctx, Math.cos(orbAngle) * 26 * s, Math.sin(orbAngle) * 14 * s, 5 * s, time * 2);

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawGuardian = function (ctx, gd, time) {
    var s = gd.scale;
    var charge = gd.chargeProgress || 0;
    var victory = gd.state === 'victory';

    ctx.save();
    ctx.translate(gd.x, gd.y);
    ctx.globalAlpha = Math.max(0, Math.min(1, gd.alpha));

    // Grand celestial aura behind the Guardian
    var auraR = (victory ? 168 : 118 + charge * 26) * s;
    var aura = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, auraR);
    aura.addColorStop(0, victory ? 'rgba(255, 248, 196, 0.92)' : (charge > 0 ? 'rgba(130, 248, 255, 0.8)' : 'rgba(255, 232, 148, 0.65)'));
    aura.addColorStop(0.5, victory ? 'rgba(255, 212, 92, 0.52)' : 'rgba(132, 196, 255, 0.28)');
    aura.addColorStop(1, 'rgba(120, 180, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Rotating sacred golden rune halo behind back
    ctx.save();
    ctx.rotate(time * (charge > 0 ? 1.9 : 0.7));
    ctx.strokeStyle = victory ? 'rgba(255, 246, 178, 0.92)' : 'rgba(255, 224, 122, 0.68)';
    ctx.lineWidth = Math.max(1.8, 2.8 * s);
    ctx.beginPath();
    ctx.arc(0, 0, 56 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([7 * s, 7 * s]);
    ctx.beginPath();
    ctx.arc(0, 0, 68 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (var rk = 0; rk < 8; rk += 1) {
      var ra = (rk * Math.PI * 2) / 8;
      ctx.fillStyle = rk % 2 === 0 ? '#fff6c2' : '#7ef8ff';
      this._drawFourPointStar(ctx, Math.cos(ra) * 62 * s, Math.sin(ra) * 62 * s, 6 * s, time * 2);
    }
    ctx.restore();

    // 6 sweeping animated celestial light wings (3 left, 3 right)
    var wingDefs = [
      { angle: -0.58, len: 92, width: 22, speedOff: 0.0 },
      { angle: -0.18, len: 82, width: 20, speedOff: 0.6 },
      { angle: 0.24, len: 68, width: 17, speedOff: 1.2 }
    ];
    for (var side = -1; side <= 1; side += 2) {
      for (var w = 0; w < wingDefs.length; w += 1) {
        var wd = wingDefs[w];
        var flap = Math.sin(gd.wingPhase + wd.speedOff) * 0.2;
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(wd.angle + flap);
        var wg = ctx.createLinearGradient(0, 0, wd.len * s, 0);
        wg.addColorStop(0, 'rgba(255, 248, 214, 0.96)');
        wg.addColorStop(0.55, w === 1 ? 'rgba(130, 244, 255, 0.85)' : 'rgba(255, 224, 118, 0.85)');
        wg.addColorStop(1, 'rgba(255, 248, 214, 0.08)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(8 * s, 0);
        ctx.quadraticCurveTo(wd.len * 0.5 * s, -wd.width * s, wd.len * s, -4 * s);
        ctx.quadraticCurveTo(wd.len * 0.58 * s, wd.width * 0.65 * s, 8 * s, 4 * s);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Flowing ivory-and-gold celestial robe torso
    var robeGrad = ctx.createLinearGradient(0, -34 * s, 0, 62 * s);
    robeGrad.addColorStop(0, '#fffdf5');
    robeGrad.addColorStop(0.45, '#f2dfb0');
    robeGrad.addColorStop(1, '#5882c4');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(-22 * s, -10 * s);
    ctx.quadraticCurveTo(0, -28 * s, 22 * s, -10 * s);
    ctx.lineTo(30 * s + Math.sin(time * 3.5) * 4 * s, 54 * s);
    ctx.quadraticCurveTo(0, 66 * s, -30 * s + Math.sin(time * 3.5) * 4 * s, 54 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffd970';
    ctx.lineWidth = Math.max(1.6, 2.4 * s);
    ctx.stroke();

    // Glowing cyan-gold heart crystal core on chest
    var corePulse = 1 + 0.16 * Math.sin(gd.auraPulse) + charge * 0.35;
    ctx.fillStyle = charge > 0 ? '#a8ffff' : '#6ef2ff';
    ctx.beginPath();
    ctx.moveTo(0, -14 * s * corePulse);
    ctx.lineTo(10 * s * corePulse, 2 * s);
    ctx.lineTo(0, 18 * s * corePulse);
    ctx.lineTo(-10 * s * corePulse, 2 * s);
    ctx.closePath();
    ctx.fill();

    // Serene glowing head & gilded sun crown
    ctx.fillStyle = '#fff9ec';
    ctx.beginPath();
    ctx.arc(0, -32 * s, 16 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd970';
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.stroke();

    // Luminous calm eyes
    ctx.fillStyle = charge > 0 ? '#32e8ff' : '#2a689e';
    ctx.beginPath();
    ctx.ellipse(-6 * s, -33 * s, 2.8 * s, 3.6 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(4 * s, -33 * s, 2.8 * s, 3.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Floating golden crown halo above head
    ctx.strokeStyle = '#ffe582';
    ctx.lineWidth = Math.max(2, 3.2 * s);
    ctx.beginPath();
    ctx.ellipse(0, -54 * s, 19 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Clear telegraph charge orb in front of Guardian before launching each wave!
    if (gd.state === 'charge' && charge > 0) {
      var orbR = (10 + charge * 26) * s;
      var og = ctx.createRadialGradient(-44 * s, 0, 2, -44 * s, 0, orbR * 1.4);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.5, '#7af7ff');
      og.addColorStop(1, 'rgba(122, 247, 255, 0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(-44 * s, 0, orbR * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Subtle dashed aim warning line
      ctx.strokeStyle = 'rgba(130, 248, 255, ' + (0.28 + charge * 0.42).toFixed(2) + ')';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(-44 * s, 0);
      ctx.lineTo(-220 * s, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Progress pill beneath the Guardian showing remaining waves to survive
    if (!victory) {
      var barW = 92 * s;
      var barY = 82 * s;
      var doneFrac = Math.max(0, Math.min(1, this.guardianWavesResolved / Math.max(1, this.guardianTotalWaves)));
      ctx.fillStyle = 'rgba(22, 18, 48, 0.86)';
      ctx.strokeStyle = '#ffd970';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-barW * 0.5, barY - 12 * s, barW, 24 * s, 9 * s);
      } else {
        ctx.rect(-barW * 0.5, barY - 12 * s, barW, 24 * s);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold ' + Math.round(10 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WAVE ' + this.guardianWavesResolved + '/' + this.guardianTotalWaves, 0, barY - 1 * s);

      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(-barW * 0.42, barY + 4 * s, barW * 0.84, 4 * s);
      ctx.fillStyle = '#6ef5ff';
      ctx.fillRect(-barW * 0.42, barY + 4 * s, barW * 0.84 * doneFrac, 4 * s);
    }

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawGuardianWave = function (ctx, wave, time) {
    var s = wave.scale || 1;
    var r = wave.r;
    var pulse = 0.92 + 0.08 * Math.sin(wave.pulse + time * 4);

    ctx.save();
    ctx.translate(wave.x, wave.y);

    // Glowing halo trail behind every magical energy wave
    var trail = ctx.createRadialGradient(12 * s, 0, 2, 12 * s, 0, r * 2.2);
    trail.addColorStop(0, wave.kind === 'orb' ? 'rgba(255, 224, 118, 0.72)' : 'rgba(116, 246, 255, 0.78)');
    trail.addColorStop(1, 'rgba(116, 246, 255, 0)');
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.arc(8 * s, 0, r * 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (wave.kind === 'orb') {
      // Radiant golden-cyan star orb
      var og = ctx.createRadialGradient(-4 * s, -4 * s, 2, 0, 0, r * pulse);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, '#ffe878');
      og.addColorStop(1, '#2296cc');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    } else {
      // Sweeping left-facing crescent energy slash!
      ctx.strokeStyle = 'rgba(122, 248, 255, 0.92)';
      ctx.lineWidth = Math.max(8, 12 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(r * 0.45, 0, r * 1.15 * pulse, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();

      ctx.strokeStyle = '#fffdf0';
      ctx.lineWidth = Math.max(3, 5 * s);
      ctx.beginPath();
      ctx.arc(r * 0.45, 0, r * 1.15 * pulse, Math.PI * 0.66, Math.PI * 1.34);
      ctx.stroke();

      ctx.fillStyle = '#ffe878';
      this._drawFourPointStar(ctx, -r * 0.68, 0, 8 * s, time * 5);
    }

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawPortal = function (ctx, portal, time) {
    var s = portal.scale;
    var rx = 44 * s;
    var ry = 74 * s;
    var pulse = 1 + 0.05 * Math.sin(time * 4.5);

    ctx.save();
    ctx.translate(portal.x, portal.y);

    // Radiant celestial outer aura
    var aura = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, 120 * s * pulse);
    aura.addColorStop(0, 'rgba(130, 248, 255, 0.72)');
    aura.addColorStop(0.45, 'rgba(168, 120, 255, 0.36)');
    aura.addColorStop(1, 'rgba(168, 120, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 0, 96 * s * pulse, 122 * s * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swirling inner vortex ellipse
    var vortex = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, ry);
    vortex.addColorStop(0, '#ffffff');
    vortex.addColorStop(0.32, '#8ef7ff');
    vortex.addColorStop(0.68, '#7a52ff');
    vortex.addColorStop(1, '#311a7a');
    ctx.fillStyle = vortex;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.88, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated inner swirl arcs
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 252, 230, 0.55)';
    ctx.lineWidth = Math.max(1.8, 3 * s);
    ctx.lineCap = 'round';
    for (var ring = 0; ring < 3; ring += 1) {
      var aStart = time * (2.6 - ring * 0.5) + ring * 2.1;
      var rr = (14 + ring * 16) * s;
      ctx.beginPath();
      ctx.ellipse(0, 0, rr * 0.62, rr, 0, aStart, aStart + Math.PI * 1.15);
      ctx.stroke();
    }
    ctx.restore();

    // Ornate golden celestial archway ring
    ctx.strokeStyle = '#ffd970';
    ctx.lineWidth = Math.max(4, 7.5 * s);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fff5cc';
    ctx.lineWidth = Math.max(1.4, 2.2 * s);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 5 * s, ry + 5 * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting starlight runes around the portal arch
    for (var g = 0; g < 6; g += 1) {
      var ga = time * 1.8 + (g * Math.PI * 2) / 6;
      var gx = Math.cos(ga) * (rx + 12 * s);
      var gy = Math.sin(ga) * (ry + 10 * s);
      ctx.fillStyle = g % 2 === 0 ? '#fff6c2' : '#9efcff';
      this._drawFourPointStar(ctx, gx, gy, 7.5 * s, time * 2 + g);
    }

    // Floating badge label above portal
    ctx.font = 'bold ' + Math.round(13 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff7c7';
    ctx.strokeStyle = 'rgba(26, 20, 56, 0.8)';
    ctx.lineWidth = 3.5;
    ctx.strokeText('FINISH PORTAL', 0, -ry - 18 * s);
    ctx.fillText('FINISH PORTAL', 0, -ry - 18 * s);

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawGrandValleyPortal = function (ctx, portal, time) {
    var s = portal.scale;
    var rx = 50 * s;
    var ry = 82 * s;
    var pulse = 1 + 0.055 * Math.sin(time * 4.2);
    var isCave = this.levelNumber === 3;
    var isStorm = this.levelNumber === 4;
    var isTemple = this.levelNumber === 5;

    ctx.save();
    ctx.translate(portal.x, portal.y);

    // Towering vertical beacon light pillar
    var beamGrad = ctx.createLinearGradient(0, -ry * 2.1, 0, ry * 2.1);
    beamGrad.addColorStop(0, 'rgba(255, 240, 180, 0)');
    beamGrad.addColorStop(0.5, isCave ? 'rgba(138, 224, 255, 0.24)' : 'rgba(255, 228, 138, 0.28)');
    beamGrad.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(-rx * 0.65, -ry * 2.1, rx * 1.3, ry * 4.2);

    // Grand radiant outer halo
    var aura = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, 138 * s * pulse);
    aura.addColorStop(0, isCave ? 'rgba(150, 246, 255, 0.78)' : 'rgba(255, 232, 132, 0.8)');
    aura.addColorStop(0.45, isCave ? 'rgba(176, 118, 255, 0.38)' : 'rgba(92, 236, 212, 0.42)');
    aura.addColorStop(1, 'rgba(120, 90, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 0, 112 * s * pulse, 136 * s * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluttering golden-emerald wind ribbon streamers trailing from the portal arch
    ctx.save();
    ctx.lineCap = 'round';
    var ribbonY = [-ry * 0.55, 0, ry * 0.55];
    for (var rb = 0; rb < ribbonY.length; rb += 1) {
      var sy = ribbonY[rb];
      var wave = Math.sin(time * 4.6 + rb * 1.5) * 10 * s;
      ctx.strokeStyle = rb === 1 ? 'rgba(255, 236, 152, 0.62)' : 'rgba(130, 248, 238, 0.56)';
      ctx.lineWidth = Math.max(2, 4.2 * s);
      ctx.beginPath();
      ctx.moveTo(rx * 0.92, sy);
      ctx.quadraticCurveTo(rx + 36 * s, sy + wave, rx + 76 * s, sy - wave * 0.8);
      ctx.stroke();
    }
    ctx.restore();

    // Deep swirling aurora vortex interior
    var vortex = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, ry);
    vortex.addColorStop(0, '#fffef2');
    vortex.addColorStop(0.28, isCave ? '#9efcff' : '#8efce8');
    vortex.addColorStop(0.65, isCave ? '#7b4dff' : '#2a9ab0');
    vortex.addColorStop(1, isCave ? '#1d124d' : '#2a2258');
    ctx.fillStyle = vortex;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.88, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Counter-rotating swirling energy rings
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.clip();
    for (var ring = 0; ring < 4; ring += 1) {
      var dir = ring % 2 === 0 ? 1 : -1;
      var aStart = time * dir * (2.8 - ring * 0.4) + ring * 1.5;
      var rr = (12 + ring * 15) * s;
      ctx.strokeStyle = ring % 2 === 0 ? 'rgba(255, 248, 210, 0.65)' : 'rgba(130, 252, 242, 0.6)';
      ctx.lineWidth = Math.max(1.8, 3.2 * s);
      ctx.beginPath();
      ctx.ellipse(0, 0, rr * 0.6, rr, 0, aStart, aStart + Math.PI * 1.15);
      ctx.stroke();
    }
    ctx.restore();

    // Double ornate golden + turquoise archway rings
    ctx.strokeStyle = '#ffd970';
    ctx.lineWidth = Math.max(4.5, 8 * s);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = isCave ? '#b89eff' : '#7ef7e8';
    ctx.lineWidth = Math.max(2, 3.5 * s);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + 8 * s, ry + 8 * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 8 orbiting celestial crystals & golden stars around the arch
    for (var g = 0; g < 8; g += 1) {
      var ga = time * 1.9 + (g * Math.PI * 2) / 8;
      var gx = Math.cos(ga) * (rx + 15 * s);
      var gy = Math.sin(ga) * (ry + 14 * s);
      ctx.fillStyle = g % 2 === 0 ? '#fff5bd' : (isCave ? '#c8a8ff' : '#8affef');
      this._drawFourPointStar(ctx, gx, gy, 8 * s, time * 2.2 + g);
    }

    // Crisp crown label pill
    ctx.font = 'bold ' + Math.round(13.5 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(20, 18, 48, 0.86)';
    ctx.lineWidth = 4;
    var label = isTemple ? 'TEMPLE PORTAL' : isStorm ? 'FINAL EXIT' : isCave ? 'CRYSTAL EXIT' : 'VALLEY PORTAL';
    ctx.strokeText(label, 0, -ry - 22 * s);
    ctx.fillStyle = '#fff8cf';
    ctx.fillText(label, 0, -ry - 22 * s);

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawFourPointStar = function (ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    ctx.beginPath();
    var inner = r * 0.34;
    for (var i = 0; i < 8; i += 1) {
      var rad = i % 2 === 0 ? r : inner;
      var a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  Level1SkyGarden.prototype._drawStormCloud = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    var glow = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, 74 * s);
    glow.addColorStop(0, flash > 0 ? 'rgba(255, 115, 95, 0.45)' : 'rgba(62, 58, 108, 0.28)');
    glow.addColorStop(1, 'rgba(62, 58, 108, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 76 * s, 46 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    var puffs = [
      { x: -38 * s, y: 8 * s, r: 28 * s },
      { x: -16 * s, y: -12 * s, r: 32 * s },
      { x: 14 * s, y: -10 * s, r: 31 * s },
      { x: 38 * s, y: 8 * s, r: 27 * s },
      { x: 0, y: 12 * s, r: 29 * s }
    ];

    ctx.fillStyle = flash > 0 ? '#9c4355' : '#3a3b61';
    ctx.beginPath();
    for (var i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r, puffs[i].y + 5 * s);
      ctx.arc(puffs[i].x, puffs[i].y + 5 * s, puffs[i].r, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = flash > 0 ? '#d96973' : '#585c8a';
    ctx.beginPath();
    for (i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r * 0.94, puffs[i].y);
      ctx.arc(puffs[i].x, puffs[i].y, puffs[i].r * 0.94, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = flash > 0 ? '#ffd0c7' : '#8d92bd';
    ctx.beginPath();
    ctx.arc(-16 * s, -17 * s, 21 * s, 0, Math.PI * 2);
    ctx.arc(14 * s, -15 * s, 20 * s, 0, Math.PI * 2);
    ctx.fill();

    var sparkPulse = Math.sin(time * 5.2 + obs.seed);
    if (sparkPulse > 0.35 || flash > 0.2) {
      ctx.strokeStyle = '#ffd966';
      ctx.lineWidth = Math.max(1.5, 2.8 * s);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4 * s, 2 * s);
      ctx.lineTo(6 * s, 14 * s);
      ctx.lineTo(-2 * s, 18 * s);
      ctx.lineTo(7 * s, 32 * s);
      ctx.stroke();
    }
  };

  Level1SkyGarden.prototype._drawGoldenTempestCloud = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    var glow = ctx.createRadialGradient(0, 0, 10 * s, 0, 0, 80 * s);
    glow.addColorStop(0, flash > 0 ? 'rgba(255, 115, 95, 0.52)' : 'rgba(255, 224, 130, 0.38)');
    glow.addColorStop(1, 'rgba(255, 200, 96, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 80 * s, 48 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    var puffs = [
      { x: -38 * s, y: 8 * s, r: 28 * s },
      { x: -16 * s, y: -12 * s, r: 32 * s },
      { x: 14 * s, y: -10 * s, r: 31 * s },
      { x: 38 * s, y: 8 * s, r: 27 * s },
      { x: 0, y: 12 * s, r: 29 * s }
    ];

    // Deep royal-slate underbelly for crisp contrast against golden sky
    ctx.fillStyle = flash > 0 ? '#a84255' : '#434a78';
    ctx.beginPath();
    for (var i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r, puffs[i].y + 5 * s);
      ctx.arc(puffs[i].x, puffs[i].y + 5 * s, puffs[i].r, 0, Math.PI * 2);
    }
    ctx.fill();

    // Warm sunlit ivory-gold midtone puffs
    ctx.fillStyle = flash > 0 ? '#e36978' : '#7b78a8';
    ctx.beginPath();
    for (i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r * 0.94, puffs[i].y);
      ctx.arc(puffs[i].x, puffs[i].y, puffs[i].r * 0.94, 0, Math.PI * 2);
    }
    ctx.fill();

    // Radiant champagne-gold cloud crowns
    ctx.fillStyle = flash > 0 ? '#ffd0c7' : '#ffe8a8';
    ctx.beginPath();
    ctx.arc(-16 * s, -17 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(14 * s, -15 * s, 19 * s, 0, Math.PI * 2);
    ctx.fill();

    // Subtle animated gold-cyan celestial spark beneath the cloud
    var sparkPulse = Math.sin(time * 5.0 + obs.seed);
    if (sparkPulse > 0.25 || flash > 0.2) {
      ctx.strokeStyle = sparkPulse > 0.65 ? '#9cf8ff' : '#ffe066';
      ctx.lineWidth = Math.max(1.5, 2.6 * s);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4 * s, 4 * s);
      ctx.lineTo(6 * s, 15 * s);
      ctx.lineTo(-2 * s, 20 * s);
      ctx.lineTo(6 * s, 32 * s);
      ctx.stroke();
    }
  };

  Level1SkyGarden.prototype._drawSkyRock = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    var aura = ctx.createRadialGradient(0, 0, 8 * s, 0, 0, 56 * s);
    aura.addColorStop(0, flash > 0 ? 'rgba(255, 110, 90, 0.45)' : 'rgba(54, 42, 64, 0.25)');
    aura.addColorStop(1, 'rgba(54, 42, 64, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 4 * s, 56 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-34 * s, -14 * s);
    ctx.lineTo(-14 * s, -36 * s);
    ctx.lineTo(18 * s, -30 * s);
    ctx.lineTo(38 * s, -8 * s);
    ctx.lineTo(30 * s, 24 * s);
    ctx.lineTo(4 * s, 44 * s);
    ctx.lineTo(-24 * s, 32 * s);
    ctx.lineTo(-40 * s, 6 * s);
    ctx.closePath();

    var rockGrad = ctx.createLinearGradient(-32 * s, -32 * s, 32 * s, 40 * s);
    rockGrad.addColorStop(0, flash > 0 ? '#ffc4b8' : '#a88f7e');
    rockGrad.addColorStop(0.5, flash > 0 ? '#cf5b5b' : '#6e5a63');
    rockGrad.addColorStop(1, flash > 0 ? '#782b34' : '#3e3345');
    ctx.fillStyle = rockGrad;
    ctx.fill();

    ctx.strokeStyle = flash > 0 ? '#ffe6dc' : '#423344';
    ctx.lineWidth = Math.max(1.4, 2.2 * s);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 240, 220, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-34 * s, -14 * s);
    ctx.lineTo(-14 * s, -36 * s);
    ctx.lineTo(6 * s, -8 * s);
    ctx.lineTo(-20 * s, 8 * s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#53b868';
    ctx.beginPath();
    ctx.ellipse(-2 * s, -28 * s, 24 * s, 9 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#90e68c';
    ctx.beginPath();
    ctx.ellipse(-8 * s, -31 * s, 14 * s, 4.5 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();

    var runeAlpha = 0.55 + 0.35 * Math.sin(time * 3 + obs.seed);
    ctx.strokeStyle = 'rgba(255, 220, 128, ' + runeAlpha.toFixed(2) + ')';
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    ctx.beginPath();
    ctx.moveTo(0, -10 * s);
    ctx.lineTo(9 * s, 2 * s);
    ctx.lineTo(0, 14 * s);
    ctx.lineTo(-9 * s, 2 * s);
    ctx.closePath();
    ctx.stroke();
  };

  Level1SkyGarden.prototype._drawGardenIsland = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    var halo = ctx.createRadialGradient(0, 10 * s, 16 * s, 0, 10 * s, 88 * s);
    halo.addColorStop(0, flash > 0 ? 'rgba(255, 115, 95, 0.48)' : 'rgba(32, 34, 62, 0.24)');
    halo.addColorStop(1, 'rgba(32, 34, 62, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 12 * s, 88 * s, 54 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-66 * s, 0);
    ctx.lineTo(-56 * s, 22 * s);
    ctx.lineTo(-30 * s, 38 * s);
    ctx.lineTo(-4 * s, 58 * s);
    ctx.lineTo(28 * s, 40 * s);
    ctx.lineTo(54 * s, 24 * s);
    ctx.lineTo(66 * s, 0);
    ctx.closePath();
    var rockGrad = ctx.createLinearGradient(0, 0, 0, 58 * s);
    rockGrad.addColorStop(0, flash > 0 ? '#f0948d' : '#9c786c');
    rockGrad.addColorStop(0.55, flash > 0 ? '#bd4e54' : '#6c5157');
    rockGrad.addColorStop(1, flash > 0 ? '#732934' : '#3d2d3d');
    ctx.fillStyle = rockGrad;
    ctx.fill();
    ctx.strokeStyle = flash > 0 ? '#ffe0d9' : '#3f2e3a';
    ctx.lineWidth = Math.max(1.4, 2.1 * s);
    ctx.stroke();

    ctx.strokeStyle = '#337d4e';
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    ctx.lineCap = 'round';
    var vineOffsets = [-42, 36];
    for (var v = 0; v < vineOffsets.length; v += 1) {
      var vx = vineOffsets[v] * s;
      var sway = Math.sin(time * 2.2 + obs.seed + v) * 4 * s;
      ctx.beginPath();
      ctx.moveTo(vx, 10 * s);
      ctx.quadraticCurveTo(vx + sway * 0.5, 32 * s, vx + sway, 52 * s);
      ctx.stroke();
    }

    ctx.fillStyle = '#2d7a4a';
    ctx.beginPath();
    ctx.ellipse(0, 5 * s, 68 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#53bf68';
    ctx.beginPath();
    ctx.ellipse(0, -1 * s, 66 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8ee687';
    ctx.beginPath();
    ctx.ellipse(-6 * s, -5 * s, 54 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ece6db';
    ctx.fillRect(18 * s, -32 * s, 10 * s, 28 * s);
    ctx.fillStyle = '#ffe182';
    ctx.beginPath();
    ctx.arc(23 * s, -35 * s, 5.5 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6b4738';
    ctx.fillRect(-28 * s, -30 * s, 8 * s, 28 * s);
    ctx.fillStyle = '#ec98bc';
    ctx.beginPath();
    ctx.arc(-24 * s, -36 * s, 19 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc7df';
    ctx.beginPath();
    ctx.arc(-30 * s, -42 * s, 13 * s, 0, Math.PI * 2);
    ctx.arc(-14 * s, -39 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
  };

  Level1SkyGarden.prototype._drawValleyMountainObstacle = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Warm alpine shadow halo so obstacle mountains stand out vividly
    var halo = ctx.createRadialGradient(0, 8 * s, 14 * s, 0, 8 * s, 90 * s);
    halo.addColorStop(0, flash > 0 ? 'rgba(255, 115, 95, 0.5)' : 'rgba(32, 36, 68, 0.28)');
    halo.addColorStop(1, 'rgba(32, 36, 68, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 10 * s, 90 * s, 56 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cascading mountain waterfall streaming off the right ledge (decorative, non-colliding)
    var wfX = 24 * s;
    var wfW = 12 * s;
    var wfLen = 96 * s;
    var wfGrad = ctx.createLinearGradient(0, 0, 0, wfLen);
    wfGrad.addColorStop(0, 'rgba(182, 246, 255, 0.85)');
    wfGrad.addColorStop(0.65, 'rgba(164, 232, 255, 0.65)');
    wfGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(wfX - wfW * 0.5, 2 * s, wfW, wfLen);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(1.0, 1.8 * s);
    for (var st = 0; st < 2; st += 1) {
      var off = (time * 130 + st * 42) % (wfLen * 0.8);
      ctx.beginPath();
      ctx.moveTo(wfX + (st === 0 ? -2.4 : 2.4) * s, off);
      ctx.lineTo(wfX + (st === 0 ? -2.4 : 2.4) * s, off + 18 * s);
      ctx.stroke();
    }

    // Floating rocky underside
    ctx.beginPath();
    ctx.moveTo(-66 * s, 0);
    ctx.lineTo(-52 * s, 26 * s);
    ctx.lineTo(-22 * s, 44 * s);
    ctx.lineTo(0, 58 * s);
    ctx.lineTo(28 * s, 42 * s);
    ctx.lineTo(54 * s, 24 * s);
    ctx.lineTo(66 * s, 0);
    ctx.closePath();
    var rockGrad = ctx.createLinearGradient(0, 0, 0, 58 * s);
    rockGrad.addColorStop(0, flash > 0 ? '#f0948d' : '#95a2b8');
    rockGrad.addColorStop(0.55, flash > 0 ? '#bd4e54' : '#5e6b87');
    rockGrad.addColorStop(1, flash > 0 ? '#732934' : '#323a52');
    ctx.fillStyle = rockGrad;
    ctx.fill();
    ctx.strokeStyle = flash > 0 ? '#ffe0d9' : '#2d354d';
    ctx.lineWidth = Math.max(1.4, 2.2 * s);
    ctx.stroke();

    // Snow-capped mini peak rising on the floating mountain
    ctx.fillStyle = '#475570';
    ctx.beginPath();
    ctx.moveTo(-46 * s, 0);
    ctx.lineTo(-10 * s, -48 * s);
    ctx.lineTo(22 * s, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8b9cb5';
    ctx.beginPath();
    ctx.moveTo(-46 * s, 0);
    ctx.lineTo(-10 * s, -48 * s);
    ctx.lineTo(-6 * s, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff6ea';
    ctx.beginPath();
    ctx.moveTo(-24 * s, -26 * s);
    ctx.lineTo(-10 * s, -48 * s);
    ctx.lineTo(4 * s, -24 * s);
    ctx.lineTo(-5 * s, -28 * s);
    ctx.lineTo(-14 * s, -22 * s);
    ctx.closePath();
    ctx.fill();

    // Alpine emerald-teal cliff shelf
    ctx.fillStyle = '#2d6858';
    ctx.beginPath();
    ctx.ellipse(0, 5 * s, 68 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#53a688';
    ctx.beginPath();
    ctx.ellipse(0, -1 * s, 65 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8fd4af';
    ctx.beginPath();
    ctx.ellipse(-6 * s, -4 * s, 48 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  Level1SkyGarden.prototype._drawMovingPlatform = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;
    var halfW = 72 * s;
    var halfH = 17 * s;

    // Soft cyan levitation glow beneath the moving stone platform
    var glow = ctx.createRadialGradient(0, halfH * 0.7, 6 * s, 0, halfH * 0.7, 78 * s);
    glow.addColorStop(0, flash > 0 ? 'rgba(255, 110, 95, 0.55)' : 'rgba(110, 236, 255, 0.42)');
    glow.addColorStop(1, 'rgba(110, 236, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, halfH * 0.7, 82 * s, 32 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing propulsion crystals underneath
    var crystalPulse = 0.78 + 0.22 * Math.sin(time * 5.2 + obs.seed);
    var cOffsets = [-42, 0, 42];
    for (var c = 0; c < cOffsets.length; c += 1) {
      var cx = cOffsets[c] * s;
      ctx.fillStyle = flash > 0 ? '#ffc4b8' : '#96f6ff';
      ctx.globalAlpha = crystalPulse;
      ctx.beginPath();
      ctx.moveTo(cx - 7 * s, halfH - 2 * s);
      ctx.lineTo(cx, halfH + 14 * s * crystalPulse);
      ctx.lineTo(cx + 7 * s, halfH - 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Carved floating stone platform deck
    var deckGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
    deckGrad.addColorStop(0, flash > 0 ? '#ffbbb0' : '#a8b5cc');
    deckGrad.addColorStop(0.5, flash > 0 ? '#cf5c5f' : '#65728f');
    deckGrad.addColorStop(1, flash > 0 ? '#7a2b38' : '#38415c');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-halfW, -halfH, halfW * 2, halfH * 2, 10 * s);
    } else {
      ctx.rect(-halfW, -halfH, halfW * 2, halfH * 2);
    }
    ctx.fill();

    // Ornate golden brass border trim
    ctx.strokeStyle = flash > 0 ? '#ffe5de' : '#ffd878';
    ctx.lineWidth = Math.max(1.8, 2.8 * s);
    ctx.stroke();

    // Carved stone panel seams + directional glowing chevron accents
    ctx.fillStyle = flash > 0 ? '#ffe8e0' : '#ffd97a';
    ctx.beginPath();
    ctx.moveTo(-halfW + 18 * s, 0);
    ctx.lineTo(-halfW + 28 * s, -6 * s);
    ctx.lineTo(-halfW + 28 * s, 6 * s);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(halfW - 18 * s, 0);
    ctx.lineTo(halfW - 28 * s, -6 * s);
    ctx.lineTo(halfW - 28 * s, 6 * s);
    ctx.closePath();
    ctx.fill();

    // Center glowing rune diamond
    ctx.fillStyle = flash > 0 ? '#fff0ec' : '#9cf8ff';
    this._drawFourPointStar(ctx, 0, 0, 8.5 * s, time * 1.6);

    // Top sunlit grassy/snow rim
    ctx.fillStyle = flash > 0 ? '#ffd6cf' : '#e6f5ff';
    ctx.fillRect(-halfW + 12 * s, -halfH + 2 * s, (halfW - 12 * s) * 2, 4.5 * s);
  };

  Level1SkyGarden.prototype._drawWindZone = function (ctx, z, time) {
    var style = WIND_ZONE_STYLES[z.dir] || WIND_ZONE_STYLES.right;
    var s = z.scale;
    var halfW = z.w * 0.5;
    var halfH = z.h * 0.5;
    var rad = Math.min(28 * s, Math.min(halfW, halfH) * 0.35);

    ctx.save();
    ctx.translate(z.x, z.y);

    // Translucent rounded wind zone corridor
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-halfW, -halfH, z.w, z.h, rad);
    } else {
      ctx.rect(-halfW, -halfH, z.w, z.h);
    }
    ctx.fillStyle = style.fill;
    ctx.fill();

    // Soft dashed animated border outline
    ctx.strokeStyle = style.border;
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.setLineDash([10 * s, 8 * s]);
    ctx.lineDashOffset = -time * 36 * (z.dir === 'left' || z.dir === 'up' ? -1 : 1);
    ctx.stroke();
    ctx.setLineDash([]);

    // Clip interior for flowing chevron streamlines and flying particles
    ctx.save();
    ctx.clip();

    // Animated directional wind chevron bands
    ctx.strokeStyle = style.streak;
    ctx.lineWidth = Math.max(1.6, 2.6 * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var chevCount = 3;
    var travelSpan = z.dir === 'up' || z.dir === 'down' ? z.h : z.w;
    for (var c = 0; c < chevCount; c += 1) {
      var frac = ((time * 0.65 + c / chevCount + z.phase * 0.1) % 1);
      ctx.save();
      if (z.dir === 'up') {
        ctx.translate(0, halfH - frac * travelSpan);
      } else if (z.dir === 'down') {
        ctx.translate(0, -halfH + frac * travelSpan);
      } else if (z.dir === 'right') {
        ctx.translate(-halfW + frac * travelSpan, 0);
      } else {
        ctx.translate(halfW - frac * travelSpan, 0);
      }
      ctx.rotate(style.angle);
      var edgeFade = Math.sin(frac * Math.PI);
      ctx.globalAlpha = 0.25 + 0.6 * edgeFade;
      var cw = 14 * s;
      var ch = 22 * s;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.5, -ch);
      ctx.lineTo(cw * 0.6, 0);
      ctx.lineTo(-cw * 0.5, ch);
      ctx.stroke();
      ctx.restore();
    }

    // Flying wind particles & fluttering valley leaves inside the zone
    for (var p = 0; p < z.particles.length; p += 1) {
      var pt = z.particles[p];
      var px = -halfW + pt.u * z.w;
      var py = -halfH + pt.v * z.h;
      ctx.fillStyle = style.particle;
      ctx.globalAlpha = 0.68;
      if (pt.leaf) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(style.angle + Math.sin(time * 4 + p) * 0.45);
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size * 1.9, pt.size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, pt.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Small readable label badge near top rim of the wind zone
    ctx.font = 'bold ' + Math.round(11 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = style.streak;
    ctx.fillText(style.label.toUpperCase(), 0, -halfH + 16 * s);

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawLightningZone = function (ctx, lz, time) {
    var s = lz.scale;
    var hw = lz.halfW;
    var h = this.height;

    ctx.save();
    ctx.translate(lz.x, 0);

    if (lz.state === 'idle') {
      // Subtle brooding storm marker so player anticipates the zone cleanly
      ctx.fillStyle = 'rgba(72, 112, 182, 0.08)';
      ctx.fillRect(-hw, 0, hw * 2, h);
    } else if (lz.state === 'warning') {
      // Unmistakable amber-cyan telegraph before strike!
      var blink = 0.5 + 0.5 * Math.sin(time * 22 + lz.boltSeed);
      ctx.fillStyle = 'rgba(255, 214, 102, ' + (0.09 + 0.12 * blink).toFixed(3) + ')';
      ctx.fillRect(-hw, 0, hw * 2, h);

      ctx.strokeStyle = 'rgba(255, 224, 110, ' + (0.55 + 0.4 * blink).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.6, 2.2 * s);
      ctx.setLineDash([10 * s, 9 * s]);
      ctx.beginPath();
      ctx.moveTo(-hw, 0);
      ctx.lineTo(-hw, h);
      ctx.moveTo(hw, 0);
      ctx.lineTo(hw, h);
      ctx.stroke();
      ctx.setLineDash([]);

      // Charge indicator badge near top of the warning corridor
      var badgeY = Math.max(92, 108 * s);
      ctx.fillStyle = 'rgba(26, 22, 54, 0.88)';
      ctx.strokeStyle = '#ffd966';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-34, badgeY - 14, 68, 28, 10);
      } else {
        ctx.rect(-34, badgeY - 14, 68, 28);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffe582';
      ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STRIKE!', 0, badgeY + 1);

      // Filling charge bar beneath STRIKE label
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(-24, badgeY + 6, 48, 3.5);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(-24, badgeY + 6, 48 * lz.warnProgress, 3.5);
    } else {
      // ACTIVE DANGEROUS LIGHTNING STRIKE COLUMN
      var isTempleBolt = this.levelNumber === 5;
      var flashPulse = 0.72 + 0.28 * Math.sin(time * 42 + lz.boltSeed);
      var aura = ctx.createLinearGradient(-hw * 1.9, 0, hw * 1.9, 0);
      aura.addColorStop(0, isTempleBolt ? 'rgba(255, 224, 110, 0)' : 'rgba(98, 212, 255, 0)');
      aura.addColorStop(
        0.5,
        isTempleBolt
          ? 'rgba(255, 232, 130, ' + (0.66 * flashPulse).toFixed(3) + ')'
          : 'rgba(138, 232, 255, ' + (0.62 * flashPulse).toFixed(3) + ')'
      );
      aura.addColorStop(1, isTempleBolt ? 'rgba(255, 224, 110, 0)' : 'rgba(98, 212, 255, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(-hw * 1.9, 0, hw * 3.8, h);

      // Jagged multi-segment white-cyan/gold lightning bolt spine
      var segs = 12;
      ctx.strokeStyle = isTempleBolt ? 'rgba(116, 240, 255, 0.92)' : 'rgba(120, 226, 255, 0.9)';
      ctx.lineWidth = Math.max(8, 14 * s);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      var pts = [{ x: 0, y: 0 }];
      for (var i = 1; i < segs; i += 1) {
        var py = (h * i) / segs;
        var px = Math.sin(time * 55 + i * 2.4 + lz.boltSeed) * (hw * 0.65);
        pts.push({ x: px, y: py });
        ctx.lineTo(px, py);
      }
      pts.push({ x: 0, y: h });
      ctx.lineTo(0, h);
      ctx.stroke();

      // Blinding white inner bolt core
      ctx.strokeStyle = isTempleBolt ? '#fffef0' : '#ffffff';
      ctx.lineWidth = Math.max(3, 5.2 * s);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (i = 1; i < pts.length; i += 1) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    }

    // Overhead storm generator cloud cap grounding every lightning zone
    if (this.levelNumber === 5) {
      ctx.fillStyle = lz.state === 'active' ? '#ffe594' : lz.state === 'warning' ? '#b89fd4' : '#4d588a';
    } else {
      ctx.fillStyle = lz.state === 'active' ? '#6ca8e8' : lz.state === 'warning' ? '#585a8c' : '#2a3052';
    }
    ctx.beginPath();
    ctx.arc(-hw * 0.75, 18 * s, 26 * s, 0, Math.PI * 2);
    ctx.arc(0, 12 * s, 32 * s, 0, Math.PI * 2);
    ctx.arc(hw * 0.75, 18 * s, 26 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawMagicalSwitch = function (ctx, sw, time) {
    var s = sw.scale;
    var bobY = sw.y + Math.sin(time * 3.0 + sw.phase) * 5 * s;
    var active = sw.activated;
    var isGold = !!sw.isGolden;
    var pulse = 0.88 + 0.12 * Math.sin(time * (active ? 6.5 : 3.2) + sw.phase);

    ctx.save();
    ctx.translate(sw.x, bobY);

    // Outer proximity activation ring (clearly signals "fly near me!")
    var haloR = (active ? 68 : 56) * s * pulse;
    var halo = ctx.createRadialGradient(0, 0, 6 * s, 0, 0, haloR);
    if (active) {
      if (isGold) {
        halo.addColorStop(0, 'rgba(255, 240, 142, 0.92)');
        halo.addColorStop(0.5, 'rgba(255, 198, 66, 0.42)');
        halo.addColorStop(1, 'rgba(255, 198, 66, 0)');
      } else {
        halo.addColorStop(0, 'rgba(116, 255, 224, 0.85)');
        halo.addColorStop(0.5, 'rgba(255, 224, 110, 0.36)');
        halo.addColorStop(1, 'rgba(116, 255, 224, 0)');
      }
    } else if (isGold) {
      halo.addColorStop(0, 'rgba(255, 228, 132, 0.55)');
      halo.addColorStop(0.6, 'rgba(130, 226, 255, 0.24)');
      halo.addColorStop(1, 'rgba(255, 228, 132, 0)');
    } else {
      halo.addColorStop(0, 'rgba(130, 192, 255, 0.45)');
      halo.addColorStop(0.6, 'rgba(98, 150, 255, 0.18)');
      halo.addColorStop(1, 'rgba(98, 150, 255, 0)');
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Dashed aura ring hinting proximity activation
    ctx.strokeStyle = active ? (isGold ? '#ffe878' : '#7cffe2') : (isGold ? 'rgba(255, 230, 138, 0.78)' : 'rgba(150, 224, 255, 0.65)');
    ctx.lineWidth = Math.max(1.4, 2.1 * s);
    ctx.setLineDash([6 * s, 6 * s]);
    ctx.lineDashOffset = active ? -time * 38 : -time * 14;
    ctx.beginPath();
    ctx.arc(0, 0, (isGold ? 38 : 34) * s * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ornate octagonal rune switch housing
    ctx.fillStyle = active ? (isGold ? '#7d5612' : '#1e5e5e') : (isGold ? '#40345e' : '#252c4e');
    ctx.strokeStyle = active ? (isGold ? '#fff5be' : '#ffe885') : (isGold ? '#ffd870' : '#96c8ff');
    ctx.lineWidth = Math.max(2, 2.8 * s);
    ctx.beginPath();
    ctx.moveTo(0, -24 * s);
    ctx.lineTo(24 * s, 0);
    ctx.lineTo(0, 24 * s);
    ctx.lineTo(-24 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing inner crystal gem
    ctx.fillStyle = active ? (isGold ? '#ffe56e' : '#7affdf') : (isGold ? '#8fa8d4' : '#6c8ac4');
    ctx.beginPath();
    ctx.moveTo(0, -13 * s);
    ctx.lineTo(13 * s, 0);
    ctx.lineTo(0, 13 * s);
    ctx.lineTo(-13 * s, 0);
    ctx.closePath();
    ctx.fill();

    // Gate link label inside switch (1/2/3 on golden switches, I/II on storm switches)
    ctx.fillStyle = active ? (isGold ? '#3b2404' : '#0c2e2b') : '#eef6ff';
    ctx.font = 'bold ' + Math.round(12 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isGold ? String(sw.orderIndex || '★') : sw.roman, 0, 1);

    // Extra orbiting sparkles when activated
    if (active) {
      for (var k = 0; k < (isGold ? 4 : 3); k += 1) {
        var a = time * 3.8 + (k * Math.PI * 2) / (isGold ? 4 : 3);
        ctx.fillStyle = k % 2 === 0 ? '#fff7cc' : (isGold ? '#ffd85c' : '#7affdf');
        this._drawFourPointStar(ctx, Math.cos(a) * (isGold ? 36 : 32) * s, Math.sin(a) * (isGold ? 36 : 32) * s, 6.5 * s, time * 2);
      }
    }

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawLockedGate = function (ctx, lg, time) {
    var s = lg.scale;
    var hw = lg.width * 0.5;
    var h = this.height;
    var halfH = h * 0.5;
    var slideOffset = lg.openProgress * halfH;
    var upperH = Math.max(0, halfH - slideOffset);
    var lowerY = halfH + slideOffset;
    var lowerH = Math.max(0, h - lowerY);
    var flash = lg.hitFlash;
    var isGold = !!lg.isGolden;

    ctx.save();
    ctx.translate(lg.x, 0);

    // Soft glowing seam aura along locked door (or radiant open corridor in Level 5!)
    if (!lg.open || (isGold && lg.timerActive)) {
      var seam = ctx.createLinearGradient(-hw * 2.4, 0, hw * 2.4, 0);
      seam.addColorStop(0, 'rgba(255, 224, 110, 0)');
      seam.addColorStop(0.5, isGold && lg.open ? 'rgba(130, 252, 232, 0.32)' : 'rgba(255, 212, 92, 0.34)');
      seam.addColorStop(1, 'rgba(255, 224, 110, 0)');
      ctx.fillStyle = seam;
      ctx.fillRect(-hw * 2.4, 0, hw * 4.8, h);
    }

    var drawDoor = function (y, dh) {
      if (dh <= 2) return;
      var dg = ctx.createLinearGradient(-hw, 0, hw, 0);
      if (isGold) {
        dg.addColorStop(0, flash > 0 ? '#ffc4c8' : '#ffe89c');
        dg.addColorStop(0.5, flash > 0 ? '#c44b5c' : '#d6992c');
        dg.addColorStop(1, flash > 0 ? '#6e2230' : '#7a4e12');
      } else {
        dg.addColorStop(0, flash > 0 ? '#ffc4c8' : '#3a345c');
        dg.addColorStop(0.5, flash > 0 ? '#c44b5c' : '#211c3d');
        dg.addColorStop(1, flash > 0 ? '#6e2230' : '#120e26');
      }
      ctx.fillStyle = dg;
      ctx.fillRect(-hw, y, hw * 2, dh);

      ctx.strokeStyle = lg.open ? (isGold ? '#fff8cc' : '#7affdf') : (flash > 0 ? '#ffe0e4' : '#ffd870');
      ctx.lineWidth = Math.max(2, 3.2 * s);
      ctx.strokeRect(-hw, y, hw * 2, dh);

      // Decorative vertical ornate bars
      ctx.strokeStyle = isGold ? 'rgba(255, 248, 200, 0.72)' : (lg.open ? 'rgba(122, 255, 223, 0.55)' : 'rgba(255, 216, 112, 0.45)');
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.4, y + 6);
      ctx.lineTo(-hw * 0.4, y + dh - 6);
      ctx.moveTo(hw * 0.4, y + 6);
      ctx.lineTo(hw * 0.4, y + dh - 6);
      ctx.stroke();
    };

    drawDoor(0, upperH);
    drawDoor(lowerY, lowerH);

    // Central lock medallion showing Gate label & switch progress
    if (lg.openProgress < 0.35) {
      ctx.globalAlpha = 1 - lg.openProgress / 0.35;
      ctx.fillStyle = lg.open ? '#18544e' : (isGold ? '#402c10' : '#1f1a3d');
      ctx.strokeStyle = lg.open ? '#7affdf' : '#ffd966';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, halfH, (isGold ? 32 : 28) * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lg.open ? '#9effe8' : '#ffe896';
      ctx.font = 'bold ' + Math.round(10.5 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isGold ? 'GOLD GATE' : 'GATE ' + lg.roman, 0, halfH - 5 * s);
      ctx.font = 'bold ' + Math.round(12.5 * Math.max(0.85, s)) + 'px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(lg.open ? 'OPEN' : lg.activatedCount + '/' + lg.required, 0, halfH + 11 * s);
    }

    // Live floating countdown badge above the open Golden Gate!
    if (isGold && lg.open && lg.timerActive && !lg.passed) {
      var secs = Math.max(0, lg.timerRemaining);
      var urgent = secs <= 4.0;
      var badgeY = Math.max(104, 118 * s);
      ctx.globalAlpha = urgent ? (0.7 + 0.3 * Math.sin(time * 16)) : 1;
      ctx.fillStyle = urgent ? 'rgba(92, 24, 34, 0.92)' : 'rgba(42, 30, 12, 0.92)';
      ctx.strokeStyle = urgent ? '#ff9885' : '#ffe066';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-48, badgeY - 18, 96, 36, 12);
      } else {
        ctx.rect(-48, badgeY - 18, 96, 36);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = urgent ? '#ffd6cc' : '#fff5c2';
      ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PASS THROUGH', 0, badgeY - 4);
      ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(secs.toFixed(1) + 's', 0, badgeY + 11);
    }

    ctx.restore();
  };

  Level1SkyGarden.prototype._drawMiniCrystal = function (ctx, x, y, w, h, angle, baseColor, lightColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.42, -h * 0.72);
    ctx.lineTo(0, -h);
    ctx.lineTo(w * 0.42, -h * 0.72);
    ctx.lineTo(w * 0.5, 0);
    ctx.closePath();
    ctx.fillStyle = baseColor;
    ctx.fill();
    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h * 0.72);
    ctx.lineTo(0, -h);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  Level1SkyGarden.prototype._drawCaveMistCloud = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Glowing pink-purple bioluminescent fog halo
    var glow = ctx.createRadialGradient(0, 0, 10 * s, 0, 0, 78 * s);
    glow.addColorStop(0, flash > 0 ? 'rgba(255, 110, 110, 0.52)' : 'rgba(180, 108, 255, 0.36)');
    glow.addColorStop(1, 'rgba(98, 232, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 78 * s, 48 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    var puffs = [
      { x: -38 * s, y: 8 * s, r: 28 * s },
      { x: -16 * s, y: -12 * s, r: 32 * s },
      { x: 14 * s, y: -10 * s, r: 31 * s },
      { x: 38 * s, y: 8 * s, r: 27 * s },
      { x: 0, y: 12 * s, r: 29 * s }
    ];

    ctx.fillStyle = flash > 0 ? '#a83c5c' : '#2c1f5c';
    ctx.beginPath();
    for (var i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r, puffs[i].y + 5 * s);
      ctx.arc(puffs[i].x, puffs[i].y + 5 * s, puffs[i].r, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.fillStyle = flash > 0 ? '#e36486' : '#583b9e';
    ctx.beginPath();
    for (i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r * 0.92, puffs[i].y);
      ctx.arc(puffs[i].x, puffs[i].y, puffs[i].r * 0.92, 0, Math.PI * 2);
    }
    ctx.fill();

    // Glowing pink & blue crystal spore highlight crowns
    ctx.fillStyle = flash > 0 ? '#ffd0dc' : '#b47aff';
    ctx.beginPath();
    ctx.arc(-16 * s, -16 * s, 19 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flash > 0 ? '#ffe0e8' : '#62e8ff';
    ctx.beginPath();
    ctx.arc(14 * s, -14 * s, 18 * s, 0, Math.PI * 2);
    ctx.fill();

    // Crackling pink-cyan cave lightning spark
    if (Math.sin(time * 5.6 + obs.seed) > 0.3 || flash > 0.2) {
      ctx.strokeStyle = '#ff9ee0';
      ctx.lineWidth = Math.max(1.5, 2.8 * s);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-4 * s, 2 * s);
      ctx.lineTo(7 * s, 14 * s);
      ctx.lineTo(-2 * s, 18 * s);
      ctx.lineTo(8 * s, 32 * s);
      ctx.stroke();
    }
  };

  Level1SkyGarden.prototype._drawCrystalRockObstacle = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Glowing multicolor crystal aura
    var aura = ctx.createRadialGradient(0, 0, 8 * s, 0, 0, 62 * s);
    aura.addColorStop(0, flash > 0 ? 'rgba(255, 110, 110, 0.52)' : 'rgba(98, 232, 255, 0.34)');
    aura.addColorStop(0.55, 'rgba(255, 115, 200, 0.2)');
    aura.addColorStop(1, 'rgba(98, 232, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 62 * s, 0, Math.PI * 2);
    ctx.fill();

    // Sprouting blue, purple, and pink crystal spikes around the dark obsidian boulder
    this._drawMiniCrystal(ctx, -18 * s, -14 * s, 16 * s, 36 * s, -0.45, '#62e8ff', 'rgba(255,255,255,0.55)');
    this._drawMiniCrystal(ctx, 2 * s, -22 * s, 18 * s, 44 * s, 0.06, '#b47aff', 'rgba(255,255,255,0.55)');
    this._drawMiniCrystal(ctx, 20 * s, -10 * s, 15 * s, 34 * s, 0.5, '#ff73c8', 'rgba(255,255,255,0.55)');

    // Faceted dark violet obsidian stone core
    ctx.beginPath();
    ctx.moveTo(-34 * s, -12 * s);
    ctx.lineTo(-14 * s, -30 * s);
    ctx.lineTo(18 * s, -26 * s);
    ctx.lineTo(38 * s, -6 * s);
    ctx.lineTo(30 * s, 24 * s);
    ctx.lineTo(4 * s, 42 * s);
    ctx.lineTo(-24 * s, 30 * s);
    ctx.lineTo(-40 * s, 6 * s);
    ctx.closePath();

    var rg = ctx.createLinearGradient(-30 * s, -30 * s, 30 * s, 40 * s);
    rg.addColorStop(0, flash > 0 ? '#ffc4d0' : '#574a87');
    rg.addColorStop(0.55, flash > 0 ? '#c94f6d' : '#2d2354');
    rg.addColorStop(1, flash > 0 ? '#702138' : '#161130');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = flash > 0 ? '#ffe0e8' : '#94aaff';
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.stroke();

    // Pulsing glowing rune core
    var rp = 0.65 + 0.35 * Math.sin(time * 3.8 + obs.seed);
    ctx.fillStyle = 'rgba(255, 130, 212, ' + rp.toFixed(2) + ')';
    this._drawFourPointStar(ctx, 0, 4 * s, 11 * s, time * 1.4);
  };

  Level1SkyGarden.prototype._drawCrystalShelfObstacle = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Soft glowing cavern halo behind the floating shelf
    var halo = ctx.createRadialGradient(0, 8 * s, 16 * s, 0, 8 * s, 96 * s);
    halo.addColorStop(0, flash > 0 ? 'rgba(255, 110, 110, 0.5)' : 'rgba(180, 122, 255, 0.34)');
    halo.addColorStop(0.55, 'rgba(98, 232, 255, 0.16)');
    halo.addColorStop(1, 'rgba(20, 14, 52, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 10 * s, 96 * s, 58 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing blue, purple & pink crystal spires standing on the shelf
    this._drawMiniCrystal(ctx, -38 * s, -2 * s, 16 * s, 42 * s, -0.22, '#62e8ff', 'rgba(255,255,255,0.55)');
    this._drawMiniCrystal(ctx, -10 * s, -4 * s, 20 * s, 56 * s, 0.04, '#b47aff', 'rgba(255,255,255,0.55)');
    this._drawMiniCrystal(ctx, 22 * s, -2 * s, 17 * s, 46 * s, 0.2, '#ff73c8', 'rgba(255,255,255,0.55)');
    this._drawMiniCrystal(ctx, 44 * s, 0, 13 * s, 30 * s, 0.36, '#62e8ff', 'rgba(255,255,255,0.5)');

    // Sculpted dark obsidian rock shelf underside
    ctx.beginPath();
    ctx.moveTo(-66 * s, 0);
    ctx.lineTo(-54 * s, 24 * s);
    ctx.lineTo(-26 * s, 42 * s);
    ctx.lineTo(0, 58 * s);
    ctx.lineTo(30 * s, 40 * s);
    ctx.lineTo(54 * s, 24 * s);
    ctx.lineTo(66 * s, 0);
    ctx.closePath();
    var rg = ctx.createLinearGradient(0, 0, 0, 58 * s);
    rg.addColorStop(0, flash > 0 ? '#f094a8' : '#584b8c');
    rg.addColorStop(0.55, flash > 0 ? '#bd4e6c' : '#2d2357');
    rg.addColorStop(1, flash > 0 ? '#6e223a' : '#161030');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = flash > 0 ? '#ffe0e8' : '#85f0ff';
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.stroke();

    // Glowing cyan-violet rim ridge
    ctx.fillStyle = '#334e8c';
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 67 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7cdfff';
    ctx.beginPath();
    ctx.ellipse(-4 * s, -2 * s, 52 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny pulsing specular shimmer
    if (Math.sin(time * 4.5 + obs.seed) > 0.25) {
      ctx.fillStyle = '#ffffff';
      this._drawFourPointStar(ctx, -10 * s, -48 * s, 7 * s, time * 2);
    }
  };

  Level1SkyGarden.prototype._drawStormKeepObstacle = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Bright icy-blue rim halo so the floating bastion pops clearly against the dark storm sky
    var halo = ctx.createRadialGradient(0, 4 * s, 14 * s, 0, 4 * s, 92 * s);
    halo.addColorStop(0, flash > 0 ? 'rgba(255, 110, 110, 0.56)' : 'rgba(130, 206, 255, 0.34)');
    halo.addColorStop(1, 'rgba(32, 42, 82, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 8 * s, 92 * s, 58 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jagged floating stone base
    ctx.beginPath();
    ctx.moveTo(-66 * s, 0);
    ctx.lineTo(-52 * s, 26 * s);
    ctx.lineTo(-22 * s, 44 * s);
    ctx.lineTo(0, 56 * s);
    ctx.lineTo(28 * s, 42 * s);
    ctx.lineTo(54 * s, 24 * s);
    ctx.lineTo(66 * s, 0);
    ctx.closePath();
    var rg = ctx.createLinearGradient(0, 0, 0, 56 * s);
    rg.addColorStop(0, flash > 0 ? '#ffc4c8' : '#7a87ad');
    rg.addColorStop(0.55, flash > 0 ? '#c44b5c' : '#3f486b');
    rg.addColorStop(1, flash > 0 ? '#6e2230' : '#1e233a');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = flash > 0 ? '#ffe0e4' : '#9ed4ff';
    ctx.lineWidth = Math.max(1.5, 2.3 * s);
    ctx.stroke();

    // Stone bastion tower with glowing amber beacon window
    ctx.fillStyle = flash > 0 ? '#b84255' : '#2a3254';
    ctx.fillRect(-30 * s, -44 * s, 60 * s, 46 * s);
    ctx.strokeStyle = '#8cc8ff';
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.strokeRect(-30 * s, -44 * s, 60 * s, 46 * s);

    // Battlements
    ctx.fillStyle = '#1b213b';
    ctx.fillRect(-32 * s, -52 * s, 14 * s, 10 * s);
    ctx.fillRect(-7 * s, -52 * s, 14 * s, 10 * s);
    ctx.fillRect(18 * s, -52 * s, 14 * s, 10 * s);

    // Glowing golden beacon window
    var glowPulse = 0.78 + 0.22 * Math.sin(time * 5 + obs.seed);
    ctx.fillStyle = 'rgba(255, 212, 92, ' + glowPulse.toFixed(2) + ')';
    ctx.fillRect(-8 * s, -30 * s, 16 * s, 20 * s);

    // Crisp shelf top edge highlight
    ctx.fillStyle = '#8fbfff';
    ctx.fillRect(-62 * s, -2 * s, 124 * s, 4 * s);
  };

  Level1SkyGarden.prototype._drawGoldenTempleObstacle = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Radiant golden aura behind floating temple shrine obstacle
    var halo = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, 92 * s);
    halo.addColorStop(0, flash > 0 ? 'rgba(255, 110, 110, 0.56)' : 'rgba(255, 224, 120, 0.42)');
    halo.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 92 * s, 58 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mini magical waterfall plunging off left corner (decorative)
    var wfGrad = ctx.createLinearGradient(0, 0, 0, 88 * s);
    wfGrad.addColorStop(0, 'rgba(180, 250, 255, 0.85)');
    wfGrad.addColorStop(1, 'rgba(255, 248, 210, 0)');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(-44 * s, 2 * s, 10 * s, 88 * s);

    // Ivory marble floating base
    ctx.beginPath();
    ctx.moveTo(-66 * s, 0);
    ctx.lineTo(-50 * s, 26 * s);
    ctx.lineTo(-22 * s, 44 * s);
    ctx.lineTo(0, 56 * s);
    ctx.lineTo(28 * s, 42 * s);
    ctx.lineTo(54 * s, 24 * s);
    ctx.lineTo(66 * s, 0);
    ctx.closePath();
    var rg = ctx.createLinearGradient(0, 0, 0, 56 * s);
    rg.addColorStop(0, flash > 0 ? '#ffc4c8' : '#f2e8d5');
    rg.addColorStop(0.55, flash > 0 ? '#c44b5c' : '#b8a89c');
    rg.addColorStop(1, flash > 0 ? '#6e2230' : '#6e5e66');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = flash > 0 ? '#ffe0e4' : '#ffd970';
    ctx.lineWidth = Math.max(1.5, 2.3 * s);
    ctx.stroke();

    // Twin golden sanctuary pillars
    ctx.fillStyle = '#f5c249';
    ctx.fillRect(-30 * s, -42 * s, 10 * s, 42 * s);
    ctx.fillRect(20 * s, -42 * s, 10 * s, 42 * s);
    ctx.strokeStyle = '#fff5cf';
    ctx.lineWidth = Math.max(1.1, 1.6 * s);
    ctx.strokeRect(-30 * s, -42 * s, 10 * s, 42 * s);
    ctx.strokeRect(20 * s, -42 * s, 10 * s, 42 * s);

    // Glowing cyan lotus orb inside shrine
    var lp = 0.8 + 0.2 * Math.sin(time * 5 + obs.seed);
    ctx.fillStyle = 'rgba(130, 248, 255, ' + lp.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(0, -22 * s, 9 * s * lp, 0, Math.PI * 2);
    ctx.fill();

    // Golden pagoda roof crown
    ctx.fillStyle = flash > 0 ? '#e36478' : '#f2b83e';
    ctx.beginPath();
    ctx.moveTo(-44 * s, -40 * s);
    ctx.quadraticCurveTo(0, -76 * s, 44 * s, -40 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff7d6';
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.stroke();

    // Top golden marble lip
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(-62 * s, -2 * s, 124 * s, 4 * s);
  };

  Level1SkyGarden.prototype._drawCrystalBarrier = function (ctx, obs, time) {
    // Drawn in local coords translated to (obs.x, obs.y)
    var s = obs.scale;
    var flash = obs.hitFlash;
    var isTemple = this.levelNumber === 5;
    var halfW = obs.width * 0.44;
    var topBottomLocal = obs.gapTop - obs.y;
    var botTopLocal = obs.gapBottom - obs.y;
    var topH = obs.gapTop;
    var botH = this.height - obs.gapBottom;

    // 1. Subtle glowing safe-corridor indicator through the narrow gap
    var gapMidY = (topBottomLocal + botTopLocal) * 0.5;
    var gapPulse = 0.25 + 0.14 * Math.sin(time * 4.2 + obs.seed);
    var safeGrad = ctx.createLinearGradient(-halfW * 2, gapMidY, halfW * 2, gapMidY);
    safeGrad.addColorStop(0, isTemple ? 'rgba(255, 228, 128, 0)' : 'rgba(98, 232, 255, 0)');
    safeGrad.addColorStop(
      0.5,
      (isTemple ? 'rgba(255, 228, 128, ' : 'rgba(98, 232, 255, ') + gapPulse.toFixed(3) + ')'
    );
    safeGrad.addColorStop(1, isTemple ? 'rgba(255, 228, 128, 0)' : 'rgba(98, 232, 255, 0)');
    ctx.fillStyle = safeGrad;
    ctx.fillRect(-halfW * 1.4, topBottomLocal, halfW * 2.8, botTopLocal - topBottomLocal);

    // 2. Upper barrier pillar (gold-marble in Sky Temple, obsidian-crystal in Cave)
    if (topH > 0) {
      var uGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
      if (isTemple) {
        uGrad.addColorStop(0, flash > 0 ? '#ffc4d4' : '#f2e8d2');
        uGrad.addColorStop(0.5, flash > 0 ? '#d94c6f' : '#9c8c9c');
        uGrad.addColorStop(1, flash > 0 ? '#78223a' : '#4a3d5e');
      } else {
        uGrad.addColorStop(0, flash > 0 ? '#ffc4d4' : '#3d2c70');
        uGrad.addColorStop(0.5, flash > 0 ? '#d94c6f' : '#251a4c');
        uGrad.addColorStop(1, flash > 0 ? '#78223a' : '#120c29');
      }
      ctx.fillStyle = uGrad;
      ctx.fillRect(-halfW, topBottomLocal - topH, halfW * 2, topH);

      ctx.strokeStyle = flash > 0 ? '#ffe0e8' : (isTemple ? '#ffd870' : '#b47aff');
      ctx.lineWidth = Math.max(1.6, 2.4 * s);
      ctx.strokeRect(-halfW, topBottomLocal - topH, halfW * 2, topH);

      // Glowing crystal teeth framing the top edge of the narrow gap
      this._drawMiniCrystal(ctx, -halfW * 0.55, topBottomLocal, 14 * s, 26 * s, Math.PI - 0.12, isTemple ? '#ffd866' : '#ff73c8', 'rgba(255,255,255,0.55)');
      this._drawMiniCrystal(ctx, 0, topBottomLocal, 18 * s, 32 * s, Math.PI, '#62e8ff', 'rgba(255,255,255,0.55)');
      this._drawMiniCrystal(ctx, halfW * 0.55, topBottomLocal, 14 * s, 24 * s, Math.PI + 0.12, isTemple ? '#ffd866' : '#b47aff', 'rgba(255,255,255,0.5)');
    }

    // 3. Lower barrier pillar
    if (botH > 0) {
      var lGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
      if (isTemple) {
        lGrad.addColorStop(0, flash > 0 ? '#ffc4d4' : '#f2e8d2');
        lGrad.addColorStop(0.5, flash > 0 ? '#d94c6f' : '#9c8c9c');
        lGrad.addColorStop(1, flash > 0 ? '#78223a' : '#4a3d5e');
      } else {
        lGrad.addColorStop(0, flash > 0 ? '#ffc4d4' : '#3d2c70');
        lGrad.addColorStop(0.5, flash > 0 ? '#d94c6f' : '#251a4c');
        lGrad.addColorStop(1, flash > 0 ? '#78223a' : '#120c29');
      }
      ctx.fillStyle = lGrad;
      ctx.fillRect(-halfW, botTopLocal, halfW * 2, botH);

      ctx.strokeStyle = flash > 0 ? '#ffe0e8' : (isTemple ? '#ffd870' : '#62e8ff');
      ctx.lineWidth = Math.max(1.6, 2.4 * s);
      ctx.strokeRect(-halfW, botTopLocal, halfW * 2, botH);

      this._drawMiniCrystal(ctx, -halfW * 0.55, botTopLocal, 14 * s, 24 * s, -0.1, isTemple ? '#ffd866' : '#b47aff', 'rgba(255,255,255,0.5)');
      this._drawMiniCrystal(ctx, 0, botTopLocal, 18 * s, 32 * s, 0, isTemple ? '#62e8ff' : '#ff73c8', 'rgba(255,255,255,0.55)');
      this._drawMiniCrystal(ctx, halfW * 0.55, botTopLocal, 14 * s, 24 * s, 0.12, isTemple ? '#ffd866' : '#62e8ff', 'rgba(255,255,255,0.55)');
    }

    // Subtle animated chevron hint right inside the safe passage
    var chevDrift = Math.sin(time * 4.5 + obs.seed) * 4 * s;
    ctx.strokeStyle = isTemple ? 'rgba(255, 244, 178, 0.85)' : 'rgba(170, 250, 255, 0.72)';
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(6 * s + chevDrift, gapMidY - 8 * s);
    ctx.lineTo(-4 * s + chevDrift, gapMidY);
    ctx.lineTo(6 * s + chevDrift, gapMidY + 8 * s);
    ctx.stroke();
  };

  Level1SkyGarden.prototype._drawRotatingGate = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;
    var isTemple = this.levelNumber === 5;
    var r = obs.armLen;

    // Subtle dashed outer rotation path ring so players read the hazard envelope immediately
    ctx.save();
    ctx.strokeStyle = flash > 0
      ? 'rgba(255, 118, 128, 0.6)'
      : (isTemple ? 'rgba(255, 224, 120, 0.48)' : 'rgba(180, 122, 255, 0.36)');
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.setLineDash([8 * s, 10 * s]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotate the twin crystal blade gate smoothly at exact collision angle!
    ctx.rotate(obs.angle);

    // Smooth angular motion trail arcs in Sky Temple so rotation direction reads instantaneously
    if (isTemple && flash <= 0) {
      var trailDir = (obs.rotSpeed || 1) >= 0 ? -1 : 1;
      ctx.strokeStyle = 'rgba(255, 232, 130, 0.32)';
      ctx.lineWidth = Math.max(2, 5.5 * s);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, trailDir > 0 ? 0 : -0.48, trailDir > 0 ? 0.48 : 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, Math.PI + (trailDir > 0 ? 0 : -0.48), Math.PI + (trailDir > 0 ? 0.48 : 0));
      ctx.stroke();
    }

    // Glowing blade aura behind both opposing crystal arms
    var bladeGrad = ctx.createLinearGradient(-r, 0, r, 0);
    if (isTemple) {
      bladeGrad.addColorStop(0, flash > 0 ? '#ffd6de' : '#62f5ff');
      bladeGrad.addColorStop(0.5, flash > 0 ? '#ff647d' : '#ffd85c');
      bladeGrad.addColorStop(1, flash > 0 ? '#ffd6de' : '#62f5ff');
    } else {
      bladeGrad.addColorStop(0, flash > 0 ? '#ffd6de' : '#62e8ff');
      bladeGrad.addColorStop(0.5, flash > 0 ? '#ff647d' : '#b47aff');
      bladeGrad.addColorStop(1, flash > 0 ? '#ffd6de' : '#ff73c8');
    }

    ctx.strokeStyle = bladeGrad;
    ctx.lineWidth = (obs.bladeThick || 11) * 1.9;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();

    // Solid glowing rotating crystal bar
    ctx.globalAlpha = 1;
    ctx.lineWidth = (obs.bladeThick || 11) * 1.45;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();

    // Crisp bright inner core line
    ctx.strokeStyle = '#fff5fe';
    ctx.lineWidth = Math.max(2, 3.6 * s);
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, 0);
    ctx.lineTo(r * 0.96, 0);
    ctx.stroke();

    // Glowing crystal end caps on both blade tips
    ctx.fillStyle = '#62e8ff';
    this._drawFourPointStar(ctx, -r, 0, 14 * s, time * 2.5);
    ctx.fillStyle = '#ff73c8';
    this._drawFourPointStar(ctx, r, 0, 14 * s, -time * 2.5);

    ctx.restore();

    // Ornate central hub core
    var hubR = obs.hubR || 13 * s;
    ctx.fillStyle = flash > 0 ? '#ff7a92' : '#2a1d57';
    ctx.beginPath();
    ctx.arc(0, 0, hubR + 3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd87a';
    ctx.lineWidth = Math.max(1.8, 2.8 * s);
    ctx.stroke();

    ctx.fillStyle = '#ffe8a8';
    this._drawFourPointStar(ctx, 0, 0, 8 * s, time * 2);
  };

  Level1SkyGarden.prototype._drawWarningIndicators = function (ctx, time) {
    for (var i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      if (obs.hit || (obs.type !== 'gate' && obs.type !== 'barrier')) continue;
      if (obs.x < this.width - 28 || obs.x > this.width + 380) continue;

      var pulse = 0.65 + 0.35 * Math.sin(time * 9 + obs.seed);
      var wy = Math.max(92, Math.min(this.height - 64, obs.y));
      var wx = this.width - 42;
      var label = obs.type === 'gate' ? 'GATE' : 'PATH';
      var accent = obs.type === 'gate' ? '#ff73c8' : '#62e8ff';

      ctx.save();
      ctx.translate(wx, wy);
      ctx.globalAlpha = pulse;

      // Soft pulsing danger pill
      ctx.fillStyle = 'rgba(26, 14, 52, 0.84)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-24, -22, 48, 44, 12);
      } else {
        ctx.rect(-24, -22, 48, 44);
      }
      ctx.fill();
      ctx.stroke();

      // Warning triangle icon
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(10, 3);
      ctx.lineTo(-10, 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#180d33';
      ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, 1);

      ctx.fillStyle = '#fff5fe';
      ctx.font = 'bold 9px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(label, 0, 16);

      ctx.restore();
    }

    // Also warn for approaching lightning zones in Level 4 & 5 when telegraphing off/near right edge
    if (this.levelNumber >= 4) {
      for (var li = 0; li < this.lightningZones.length; li += 1) {
        var lz = this.lightningZones[li];
        if (lz.state === 'idle' || lz.x < this.width - 28 || lz.x > this.width + 380) continue;
        var lPulse = 0.68 + 0.32 * Math.sin(time * 13 + lz.boltSeed);
        ctx.save();
        ctx.translate(this.width - 42, Math.max(104, 122));
        ctx.globalAlpha = lPulse;
        ctx.fillStyle = 'rgba(26, 20, 52, 0.88)';
        ctx.strokeStyle = lz.state === 'active' ? '#9efcff' : '#ffd966';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(-24, -22, 48, 44, 12);
        } else {
          ctx.rect(-24, -22, 48, 44);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = lz.state === 'active' ? '#9efcff' : '#ffd966';
        ctx.beginPath();
        ctx.moveTo(2, -13);
        ctx.lineTo(-5, 0);
        ctx.lineTo(1, 0);
        ctx.lineTo(-2, 11);
        ctx.lineTo(6, -2);
        ctx.lineTo(0, -2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff8dc';
        ctx.font = 'bold 9px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BOLT', 0, 18);
        ctx.restore();
      }
    }
  };

  global.G0437 = global.G0437 || {};
  global.G0437.Level1SkyGarden = Level1SkyGarden;
})(window);
