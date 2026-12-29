/* global window */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'g0437_flying_carpet_settings_v1';
  var PROGRESS_KEY = 'g0437_flying_carpet_progress_v1';

  var DEFAULT_PROGRESS = {
    level1Completed: false,
    level2Unlocked: false,
    level2Completed: false,
    level3Unlocked: false,
    level3Completed: false,
    level4Unlocked: false,
    level4Completed: false,
    level5Unlocked: false,
    level5Completed: false,
    bestScoreL1: 0,
    bestScoreL2: 0,
    bestScoreL3: 0,
    bestScoreL4: 0,
    bestScoreL5: 0,
    totalStarsCollected: 0,
    totalCoinsCollected: 0,
    totalCrystalsCollected: 0,
    totalObstaclesCleared: 0,
    totalFlightSeconds: 0,
    totalGuardianDodges: 0,
    gamesCompleted: 0
  };

  var DEFAULT_SETTINGS = {
    sky: 'garden',
    carpet: 'royal',
    quality: 'high',
    sensitivity: 100,
    sound: true,
    ambience: true,
    touch: 'auto'
  };

  var SKY_THEMES = {
    garden: {
      name: 'Sky Garden',
      skyStops: [
        [0.0, '#1f6e9c'],
        [0.34, '#4ea9cf'],
        [0.68, '#9fd9dd'],
        [0.9, '#f6d8c9'],
        [1.0, '#ffe8b8']
      ],
      sun: { x: 0.78, y: 0.22, radius: 54, core: '#fffdf2', glow: 'rgba(255, 244, 196, 0.62)', outer: 'rgba(255, 224, 160, 0)' },
      rayColor: 'rgba(255, 250, 220, 0.09)',
      starAlpha: 0,
      aurora: false,
      petals: true,
      cloudFar: { top: '#ffffff', mid: '#e8f7f6', bottom: '#bddbd9' },
      cloudMid: { top: '#fffdf9', mid: '#edf8f7', bottom: '#b4d6d9' },
      cloudNear: { top: 'rgba(255, 255, 255, 0.8)', bottom: 'rgba(182, 224, 222, 0.36)' },
      island: {
        grassTop: '#7be07b',
        grassMid: '#4fb865',
        grassDark: '#2f8252',
        rockLight: '#b39784',
        rockMid: '#856b65',
        rockDark: '#574649',
        foliageLight: '#ffd1e3',
        foliageMid: '#63c474',
        foliageDark: '#2d7c52',
        trunk: '#694a3d',
        waterfall: 'rgba(176, 248, 255, 0.78)',
        crystal: '#ffe694',
        crystalGlow: 'rgba(255, 232, 140, 0.5)',
        rim: 'rgba(255, 250, 228, 0.48)'
      },
      haze: 'rgba(232, 248, 242, 0.24)',
      moteColor: '255, 240, 210'
    },
    valley: {
      name: 'Windy Valley',
      skyStops: [
        [0.0, '#203661'],
        [0.28, '#486096'],
        [0.56, '#8f7ba6'],
        [0.8, '#dc9d85'],
        [1.0, '#ffe1a8']
      ],
      sun: { x: 0.28, y: 0.28, radius: 56, core: '#fff8de', glow: 'rgba(255, 214, 134, 0.56)', outer: 'rgba(255, 166, 108, 0)' },
      rayColor: 'rgba(255, 232, 180, 0.085)',
      starAlpha: 0.14,
      aurora: false,
      petals: false,
      windy: true,
      mountains: true,
      cloudFar: { top: '#fff2e2', mid: '#e2ccd6', bottom: '#9b93b8' },
      cloudMid: { top: '#fff8ee', mid: '#efd7cf', bottom: '#9a8eb3' },
      cloudNear: { top: 'rgba(255, 248, 235, 0.84)', bottom: 'rgba(182, 166, 206, 0.4)' },
      island: {
        grassTop: '#7ac79b',
        grassMid: '#4f997a',
        grassDark: '#2e6656',
        rockLight: '#9ca8bd',
        rockMid: '#68748f',
        rockDark: '#3f4961',
        foliageLight: '#9be0b5',
        foliageMid: '#4e9c7a',
        foliageDark: '#29614e',
        trunk: '#52424d',
        waterfall: 'rgba(190, 248, 255, 0.86)',
        crystal: '#9ef2ff',
        crystalGlow: 'rgba(138, 232, 255, 0.52)',
        rim: 'rgba(255, 228, 178, 0.5)'
      },
      haze: 'rgba(255, 208, 164, 0.24)',
      moteColor: '255, 244, 214'
    },
    dawn: {
      name: 'Golden Dawn',
      skyStops: [
        [0.0, '#1f3670'],
        [0.32, '#4e64a8'],
        [0.64, '#b87fa3'],
        [0.86, '#f2a879'],
        [1.0, '#ffd89b']
      ],
      sun: { x: 0.72, y: 0.34, radius: 58, core: '#fff9df', glow: 'rgba(255, 214, 128, 0.55)', outer: 'rgba(255, 166, 102, 0)' },
      rayColor: 'rgba(255, 232, 175, 0.08)',
      starAlpha: 0.25,
      aurora: false,
      cloudFar: { top: '#fde7d8', mid: '#e2bfd0', bottom: '#b797be' },
      cloudMid: { top: '#fff6e8', mid: '#f3d1c9', bottom: '#ba99c0' },
      cloudNear: { top: 'rgba(255, 248, 232, 0.85)', bottom: 'rgba(220, 185, 210, 0.42)' },
      island: {
        grassTop: '#6ec477',
        grassMid: '#489b63',
        grassDark: '#2c6d4f',
        rockLight: '#9c7d83',
        rockMid: '#6f596b',
        rockDark: '#473950',
        foliageLight: '#8be086',
        foliageMid: '#4aa366',
        foliageDark: '#296348',
        trunk: '#5b3f3e',
        waterfall: 'rgba(176, 241, 255, 0.72)',
        crystal: '#ffe285',
        crystalGlow: 'rgba(255, 224, 120, 0.55)',
        rim: 'rgba(255, 219, 155, 0.48)'
      },
      haze: 'rgba(255, 210, 170, 0.22)',
      moteColor: '255, 236, 178'
    },
    day: {
      name: 'Sky Kingdom',
      skyStops: [
        [0.0, '#1e69c4'],
        [0.36, '#4396e6'],
        [0.7, '#82c8f7'],
        [1.0, '#d9f3ff']
      ],
      sun: { x: 0.76, y: 0.22, radius: 52, core: '#ffffff', glow: 'rgba(255, 250, 210, 0.62)', outer: 'rgba(255, 240, 180, 0)' },
      rayColor: 'rgba(255, 255, 235, 0.09)',
      starAlpha: 0,
      aurora: false,
      cloudFar: { top: '#ffffff', mid: '#e3f3ff', bottom: '#b7daf7' },
      cloudMid: { top: '#ffffff', mid: '#e8f5ff', bottom: '#a9cff0' },
      cloudNear: { top: 'rgba(255, 255, 255, 0.88)', bottom: 'rgba(182, 220, 250, 0.42)' },
      island: {
        grassTop: '#76d96a',
        grassMid: '#4cb559',
        grassDark: '#2f8249',
        rockLight: '#b3957f',
        rockMid: '#866b60',
        rockDark: '#594545',
        foliageLight: '#9cf07a',
        foliageMid: '#4db85f',
        foliageDark: '#2a7545',
        trunk: '#694938',
        waterfall: 'rgba(180, 246, 255, 0.78)',
        crystal: '#8cf2ff',
        crystalGlow: 'rgba(120, 238, 255, 0.5)',
        rim: 'rgba(255, 255, 255, 0.52)'
      },
      haze: 'rgba(215, 245, 255, 0.25)',
      moteColor: '255, 252, 225'
    },
    twilight: {
      name: 'Mystic Twilight',
      skyStops: [
        [0.0, '#0c1233'],
        [0.34, '#1f235c'],
        [0.68, '#4d3678'],
        [0.9, '#8b4d8a'],
        [1.0, '#c6718c']
      ],
      sun: { x: 0.74, y: 0.24, radius: 46, core: '#f4f7ff', glow: 'rgba(176, 206, 255, 0.52)', outer: 'rgba(120, 150, 255, 0)' },
      rayColor: 'rgba(165, 210, 255, 0.06)',
      starAlpha: 0.92,
      aurora: true,
      cloudFar: { top: '#b29bd8', mid: '#6f5c9c', bottom: '#43386b' },
      cloudMid: { top: '#c9b4ea', mid: '#7d68ad', bottom: '#473a70' },
      cloudNear: { top: 'rgba(195, 174, 235, 0.55)', bottom: 'rgba(72, 56, 118, 0.35)' },
      island: {
        grassTop: '#56b599',
        grassMid: '#378279',
        grassDark: '#205259',
        rockLight: '#7b6c94',
        rockMid: '#51446b',
        rockDark: '#2f2745',
        foliageLight: '#6edcb8',
        foliageMid: '#32917b',
        foliageDark: '#1b5752',
        trunk: '#3e324a',
        waterfall: 'rgba(155, 235, 255, 0.68)',
        crystal: '#9efcff',
        crystalGlow: 'rgba(120, 240, 255, 0.68)',
        rim: 'rgba(198, 224, 255, 0.38)'
      },
      haze: 'rgba(148, 120, 204, 0.22)',
      moteColor: '185, 238, 255'
    },
    crystal: {
      name: 'Crystal Cave',
      skyStops: [
        [0.0, '#090a22'],
        [0.28, '#171342'],
        [0.58, '#2b1859'],
        [0.82, '#1d2d61'],
        [1.0, '#104c6b']
      ],
      sun: { x: 0.52, y: 0.24, radius: 38, core: '#e6fdff', glow: 'rgba(98, 232, 255, 0.42)', outer: 'rgba(180, 108, 255, 0)' },
      rayColor: 'rgba(148, 224, 255, 0.08)',
      starAlpha: 0.65,
      aurora: false,
      petals: false,
      windy: false,
      mountains: false,
      cave: true,
      crystalColors: {
        blue: { core: '#62e8ff', light: '#d6fbff', dark: '#1a6c9e', glow: 'rgba(98, 232, 255, 0.58)' },
        purple: { core: '#b47aff', light: '#edd9ff', dark: '#522599', glow: 'rgba(180, 122, 255, 0.58)' },
        pink: { core: '#ff73c8', light: '#ffd4ef', dark: '#9e1f6f', glow: 'rgba(255, 115, 200, 0.56)' }
      },
      cloudFar: { top: '#4e5aa6', mid: '#322b6e', bottom: '#1c1845' },
      cloudMid: { top: '#5d4fa8', mid: '#382c75', bottom: '#1e1647' },
      cloudNear: { top: 'rgba(130, 228, 255, 0.26)', bottom: 'rgba(128, 62, 182, 0.22)' },
      island: {
        grassTop: '#6ce8db',
        grassMid: '#37a6ad',
        grassDark: '#1b5f70',
        rockLight: '#5a4e8c',
        rockMid: '#352a61',
        rockDark: '#191338',
        foliageLight: '#9efcff',
        foliageMid: '#4ec4cf',
        foliageDark: '#226b82',
        trunk: '#382a59',
        waterfall: 'rgba(138, 248, 255, 0.78)',
        crystal: '#b89eff',
        crystalGlow: 'rgba(168, 128, 255, 0.72)',
        rim: 'rgba(148, 246, 255, 0.44)'
      },
      haze: 'rgba(116, 78, 214, 0.24)',
      moteColor: '255, 168, 232'
    },
    storm: {
      name: 'Storm Kingdom',
      skyStops: [
        [0.0, '#070b1d'],
        [0.28, '#121b3d'],
        [0.56, '#232e5c'],
        [0.82, '#3a3f6e'],
        [1.0, '#5a5b8c']
      ],
      sun: { x: 0.72, y: 0.22, radius: 44, core: '#ebf5ff', glow: 'rgba(138, 212, 255, 0.5)', outer: 'rgba(110, 148, 255, 0)' },
      rayColor: 'rgba(164, 214, 255, 0.065)',
      starAlpha: 0.22,
      aurora: false,
      petals: false,
      windy: true,
      mountains: false,
      castles: true,
      stormy: true,
      cave: false,
      cloudFar: { top: '#5a6691', mid: '#343c61', bottom: '#1b203d' },
      cloudMid: { top: '#6873a0', mid: '#3a426b', bottom: '#1c2240' },
      cloudNear: { top: 'rgba(128, 148, 198, 0.36)', bottom: 'rgba(26, 32, 62, 0.32)' },
      island: {
        grassTop: '#4c7c8c',
        grassMid: '#315469',
        grassDark: '#1c3347',
        rockLight: '#737da3',
        rockMid: '#434c6e',
        rockDark: '#20263d',
        foliageLight: '#7aaab8',
        foliageMid: '#3e6d80',
        foliageDark: '#1e3c4d',
        trunk: '#2a2b42',
        waterfall: 'rgba(162, 224, 255, 0.7)',
        crystal: '#ffe27a',
        crystalGlow: 'rgba(255, 226, 122, 0.65)',
        rim: 'rgba(176, 222, 255, 0.52)'
      },
      haze: 'rgba(72, 92, 148, 0.28)',
      moteColor: '200, 234, 255'
    },
    temple: {
      name: 'Sky Temple',
      skyStops: [
        [0.0, '#182964'],
        [0.26, '#3c549c'],
        [0.54, '#8b7db8'],
        [0.8, '#e8b08a'],
        [1.0, '#fff1b8']
      ],
      sun: { x: 0.50, y: 0.23, radius: 64, core: '#fffef5', glow: 'rgba(255, 236, 152, 0.78)', outer: 'rgba(255, 200, 120, 0)' },
      rayColor: 'rgba(255, 244, 198, 0.13)',
      starAlpha: 0.22,
      aurora: false,
      petals: true,
      windy: false,
      mountains: false,
      temples: true,
      goldenGlow: true,
      castles: false,
      stormy: false,
      cave: false,
      cloudFar: { top: '#fffaf0', mid: '#f2e4d5', bottom: '#c4b8cc' },
      cloudMid: { top: '#fffdf7', mid: '#f7ead9', bottom: '#c7b4c9' },
      cloudNear: { top: 'rgba(255, 252, 238, 0.88)', bottom: 'rgba(228, 204, 178, 0.36)' },
      island: {
        grassTop: '#9be0a8',
        grassMid: '#68b893',
        grassDark: '#367a6e',
        rockLight: '#ece2cf',
        rockMid: '#b8a99e',
        rockDark: '#75666e',
        foliageLight: '#ffe9a8',
        foliageMid: '#72c99d',
        foliageDark: '#347d6b',
        trunk: '#755c4e',
        waterfall: 'rgba(182, 252, 255, 0.88)',
        crystal: '#ffe57f',
        crystalGlow: 'rgba(255, 228, 122, 0.78)',
        rim: 'rgba(255, 248, 210, 0.65)'
      },
      haze: 'rgba(255, 232, 178, 0.3)',
      moteColor: '255, 244, 186'
    }
  };

  var CARPET_STYLES = {
    royal: {
      name: 'Royal Crimson',
      primary: '#b91f3b',
      deep: '#6e1026',
      border: '#1c4d73',
      gold: '#ffd66b',
      goldDeep: '#c88318',
      medallion: '#1b6d7c',
      aura: 'rgba(255, 210, 98, 0.42)',
      trail: ['#ffe596', '#ffaa47', '#fff6d1']
    },
    sapphire: {
      name: 'Celestial Sapphire',
      primary: '#1f53a6',
      deep: '#10285e',
      border: '#5e2c82',
      gold: '#ffe28a',
      goldDeep: '#c78c24',
      medallion: '#26a9c4',
      aura: 'rgba(130, 210, 255, 0.44)',
      trail: ['#b8f0ff', '#ffe28a', '#ffffff']
    },
    emerald: {
      name: 'Jade Mirage',
      primary: '#167a63',
      deep: '#0b4238',
      border: '#1f495c',
      gold: '#ffe182',
      goldDeep: '#b87d1c',
      medallion: '#d4842f',
      aura: 'rgba(125, 245, 198, 0.4)',
      trail: ['#aaffd9', '#ffe182', '#e8fff5']
    },
    amethyst: {
      name: 'Amethyst Dusk',
      primary: '#6f2f96',
      deep: '#3c1559',
      border: '#992c6a',
      gold: '#ffd984',
      goldDeep: '#bf7c24',
      medallion: '#32a0ad',
      aura: 'rgba(220, 155, 255, 0.44)',
      trail: ['#f1c4ff', '#ffe194', '#fff5ff']
    }
  };

  var QUALITY_PRESETS = {
    high: { maxDpr: 2, particleScale: 1.0, cloudScale: 1.0, moteCount: 38 },
    medium: { maxDpr: 1.5, particleScale: 0.7, cloudScale: 0.8, moteCount: 24 },
    low: { maxDpr: 1.25, particleScale: 0.45, cloudScale: 0.65, moteCount: 14 }
  };

  function sanitizeSettings(raw) {
    var result = Object.assign({}, DEFAULT_SETTINGS);
    if (!raw || typeof raw !== 'object') {
      return result;
    }
    if (SKY_THEMES[raw.sky]) result.sky = raw.sky;
    if (CARPET_STYLES[raw.carpet]) result.carpet = raw.carpet;
    if (QUALITY_PRESETS[raw.quality]) result.quality = raw.quality;
    if (typeof raw.sensitivity === 'number' && isFinite(raw.sensitivity)) {
      result.sensitivity = Math.max(60, Math.min(150, Math.round(raw.sensitivity)));
    }
    if (typeof raw.sound === 'boolean') result.sound = raw.sound;
    if (typeof raw.ambience === 'boolean') result.ambience = raw.ambience;
    if (raw.touch === 'auto' || raw.touch === 'on' || raw.touch === 'off') {
      result.touch = raw.touch;
    }
    return result;
  }

  function loadSettings() {
    try {
      var stored = global.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return sanitizeSettings(JSON.parse(stored));
      }
    } catch (_err) {
      // Ignore storage errors (private browsing, file:// restrictions, etc.)
    }
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(settings) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeSettings(settings)));
    } catch (_err) {
      // Non-fatal
    }
  }

  function sanitizeProgress(raw) {
    var result = Object.assign({}, DEFAULT_PROGRESS);
    if (!raw || typeof raw !== 'object') return result;
    if (typeof raw.level1Completed === 'boolean') result.level1Completed = raw.level1Completed;
    if (typeof raw.level2Unlocked === 'boolean') {
      // Strictly ensure Level 2 can only be unlocked once Level 1 is completed
      result.level2Unlocked = result.level1Completed && raw.level2Unlocked;
    }
    if (typeof raw.level2Completed === 'boolean') {
      result.level2Completed = result.level1Completed && raw.level2Completed;
    }
    if (typeof raw.level3Unlocked === 'boolean') {
      // Strictly ensure Level 3 can only be unlocked once Level 2 is completed
      result.level3Unlocked = result.level2Completed && raw.level3Unlocked;
    }
    if (typeof raw.level3Completed === 'boolean') {
      result.level3Completed = result.level2Completed && raw.level3Completed;
    }
    if (typeof raw.level4Unlocked === 'boolean') {
      // Strictly ensure Level 4 can only be unlocked once Level 3 is completed
      result.level4Unlocked = result.level3Completed && raw.level4Unlocked;
    }
    if (typeof raw.level4Completed === 'boolean') {
      result.level4Completed = result.level3Completed && raw.level4Completed;
    }
    if (typeof raw.level5Unlocked === 'boolean') {
      // Strictly ensure Level 5 can only be unlocked once Level 4 is completed
      result.level5Unlocked = result.level4Completed && raw.level5Unlocked;
    }
    if (typeof raw.level5Completed === 'boolean') {
      result.level5Completed = result.level4Completed && raw.level5Completed;
    }
    var numKeys = [
      'bestScoreL1', 'bestScoreL2', 'bestScoreL3', 'bestScoreL4', 'bestScoreL5',
      'totalStarsCollected', 'totalCoinsCollected', 'totalCrystalsCollected',
      'totalObstaclesCleared', 'totalFlightSeconds', 'totalGuardianDodges', 'gamesCompleted'
    ];
    for (var k = 0; k < numKeys.length; k += 1) {
      var key = numKeys[k];
      if (typeof raw[key] === 'number' && isFinite(raw[key])) {
        result[key] = Math.max(0, Math.round(raw[key]));
      }
    }
    return result;
  }

  function loadProgress() {
    try {
      var stored = global.localStorage.getItem(PROGRESS_KEY);
      if (stored) {
        return sanitizeProgress(JSON.parse(stored));
      }
    } catch (_err) {
      // Ignore storage errors
    }
    return Object.assign({}, DEFAULT_PROGRESS);
  }

  function saveProgress(progress) {
    try {
      global.localStorage.setItem(PROGRESS_KEY, JSON.stringify(sanitizeProgress(progress)));
    } catch (_err) {
      // Non-fatal
    }
  }

  global.G0437 = global.G0437 || {};
  global.G0437.config = {
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    DEFAULT_PROGRESS: DEFAULT_PROGRESS,
    SKY_THEMES: SKY_THEMES,
    CARPET_STYLES: CARPET_STYLES,
    QUALITY_PRESETS: QUALITY_PRESETS,
    sanitizeSettings: sanitizeSettings,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    sanitizeProgress: sanitizeProgress,
    loadProgress: loadProgress,
    saveProgress: saveProgress
  };
})(window);
