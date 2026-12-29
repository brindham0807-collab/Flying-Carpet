/* global window, document */
(function (global) {
  'use strict';

  var G = global.G0437;
  var cfg = G.config;

  function GameApp() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    if (!this.canvas || !this.ctx) {
      return;
    }

    this.settings = cfg.loadSettings();
    this.progress = cfg.loadProgress();
    this.sound = new G.SoundEngine();
    this.sound.setPreferences(this.settings.sound, this.settings.ambience);

    this.mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover' | 'complete'
    this.openModal = null; // null | 'instructions' | 'settings' | 'pause' | 'gameover' | 'complete'
    this.selectedLevel = 1;
    this.currentLevel = 1;
    this.viewWidth = global.innerWidth || 1280;
    this.viewHeight = global.innerHeight || 720;

    this.maxLives = 3;
    this.lives = this.maxLives;
    this.score = 0;
    this.elapsedTime = 0;
    this.shakeTimer = 0;
    this.hitFlashTimer = 0;
    this.portalBannerTimer = null;
    this.lockHintTimer = null;
    this.activeWind = { x: 0, y: 0, dir: 'calm', label: 'Calm', strength: 0, active: false };

    this.world = new G.World(this.viewWidth, this.viewHeight);
    this.level = new G.Level1SkyGarden(this.viewWidth, this.viewHeight, { top: 68, right: 8, bottom: 18, left: 8 }, 1);
    this.carpet = new G.FlyingCarpet(this.viewWidth * 0.27, this.viewHeight * 0.52);

    // Track held keys by physical code/key so simultaneous WASD + Arrow presses never cancel out
    this.keysDown = {};

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false,
      boost: false,
      padActive: false,
      padPointerId: null,
      moveX: 0,
      moveY: 0,
      boostPointerId: null,
      pointerActive: false,
      pointerX: 0,
      pointerY: 0,
      pointerId: null
    };

    this.hintTimer = null;
    this.lastFrameTime = 0;
    this.rafId = null;
    this.isTouchDevice = this._detectTouchDevice();

    this._cacheElements();
    this._syncSettingsUI();
    this._syncLevelSelectorUI();
    this._bindEvents();
    this._resize();
    this._updateSoundIcons();
    this._updateTouchVisibility();

    this.lastFrameTime = global.performance ? global.performance.now() : Date.now();
    this._loop(this.lastFrameTime);
  }

  GameApp.prototype._detectTouchDevice = function () {
    return (
      'ontouchstart' in global ||
      (global.navigator && global.navigator.maxTouchPoints > 0) ||
      (global.matchMedia && global.matchMedia('(pointer: coarse)').matches)
    );
  };

  GameApp.prototype._cacheElements = function () {
    this.elMenu = document.getElementById('menu-overlay');
    this.elBtnSelectL1 = document.getElementById('btn-select-l1');
    this.elBtnSelectL2 = document.getElementById('btn-select-l2');
    this.elBtnSelectL3 = document.getElementById('btn-select-l3');
    this.elBtnSelectL4 = document.getElementById('btn-select-l4');
    this.elBtnSelectL5 = document.getElementById('btn-select-l5');
    this.elIconL2Lock = document.getElementById('icon-l2-lock');
    this.elIconL3Lock = document.getElementById('icon-l3-lock');
    this.elIconL4Lock = document.getElementById('icon-l4-lock');
    this.elIconL5Lock = document.getElementById('icon-l5-lock');
    this.elL2ChipStatus = document.getElementById('l2-chip-status');
    this.elL3ChipStatus = document.getElementById('l3-chip-status');
    this.elL4ChipStatus = document.getElementById('l4-chip-status');
    this.elL5ChipStatus = document.getElementById('l5-chip-status');
    this.elLockHint = document.getElementById('lock-hint');
    this.elHud = document.getElementById('hud');
    this.elLevelText = document.getElementById('hud-level-text');
    this.elStagePill = document.getElementById('hud-stage-pill');
    this.elStage = document.getElementById('hud-stage');
    this.elLives = document.getElementById('hud-lives');
    this.elHealthFill = document.getElementById('hud-health-fill');
    this.elLivesPill = document.querySelector('.hud-lives-pill');
    this.elScore = document.getElementById('hud-score');
    this.elScorePill = document.querySelector('.hud-score-pill');
    this.elStars = document.getElementById('hud-stars');
    this.elProgressPill = document.querySelector('.hud-progress-pill');
    this.elProgressFill = document.getElementById('hud-progress-fill');
    this.elCoinsPill = document.getElementById('hud-coins-pill');
    this.elCoins = document.getElementById('hud-coins');
    this.elCrystalsPill = document.getElementById('hud-crystals-pill');
    this.elCrystals = document.getElementById('hud-crystals');
    this.elPuzzlePill = document.getElementById('hud-puzzle-pill');
    this.elPuzzleLabel = this.elPuzzlePill ? this.elPuzzlePill.querySelector('.hud-label') : null;
    this.elGates = document.getElementById('hud-gates');
    this.elEnergyPill = document.getElementById('hud-energy');
    this.elEnergyFill = document.getElementById('hud-energy-fill');
    this.elEnergyPct = document.getElementById('hud-energy-pct');
    this.elMagicPill = document.getElementById('hud-magic');
    this.elBtnShield = document.getElementById('btn-shield');
    this.elShieldStatus = document.getElementById('shield-status');
    this.elMagicFill = document.getElementById('hud-magic-fill');
    this.elWindPill = document.getElementById('hud-wind');
    this.elWindArrow = document.getElementById('wind-arrow');
    this.elWindCalmDot = document.getElementById('wind-calm-dot');
    this.elWindLabel = document.getElementById('wind-label');
    this.elWindStrengthFill = document.getElementById('wind-strength-fill');
    this.elAvoided = document.getElementById('hud-avoided');
    this.elAltitude = document.getElementById('hud-altitude');
    this.elSpeed = document.getElementById('hud-speed');
    this.elHeading = document.getElementById('hud-heading');
    this.elHitFlash = document.getElementById('hit-flash');
    this.elHint = document.getElementById('flight-hint');
    this.elPortalBanner = document.getElementById('portal-banner');
    this.elTouchControls = document.getElementById('touch-controls');

    this.elModalGameOver = document.getElementById('modal-gameover');
    this.elGoEyebrow = document.getElementById('gameover-eyebrow');
    this.elGoAvoided = document.getElementById('go-avoided');
    this.elGoDistance = document.getElementById('go-distance');
    this.elGoTime = document.getElementById('go-time');

    this.elModalComplete = document.getElementById('modal-complete');
    this.elVictoryPanel = this.elModalComplete ? this.elModalComplete.querySelector('.victory-panel') : null;
    this.elCompleteTitle = document.getElementById('complete-title');
    this.elVictoryFx = document.getElementById('victory-fx');
    this.elCompleteEyebrow = document.getElementById('complete-eyebrow');
    this.elCompleteLead = document.getElementById('complete-lead');
    this.elWinScore = document.getElementById('win-score');
    this.elWinBestBadge = document.getElementById('win-best-badge');
    this.elWinStars = document.getElementById('win-stars');
    this.elWinCoinsBox = document.getElementById('win-coins-box');
    this.elWinCoins = document.getElementById('win-coins');
    this.elWinCrystalsBox = document.getElementById('win-crystals-box');
    this.elWinCrystals = document.getElementById('win-crystals');
    this.elWinLives = document.getElementById('win-lives');
    this.elWinBonus = document.getElementById('win-bonus');
    this.elWinTime = document.getElementById('win-time');
    this.elWinUnlockNote = document.getElementById('win-unlock-note');
    this.elGrandVictorySection = document.getElementById('grand-victory-section');
    this.elGvTotalScore = document.getElementById('gv-total-score');
    this.elGvBestL1 = document.getElementById('gv-best-l1');
    this.elGvBestL2 = document.getElementById('gv-best-l2');
    this.elGvBestL3 = document.getElementById('gv-best-l3');
    this.elGvBestL4 = document.getElementById('gv-best-l4');
    this.elGvBestL5 = document.getElementById('gv-best-l5');
    this.elGvTotalStars = document.getElementById('gv-total-stars');
    this.elGvTotalCoins = document.getElementById('gv-total-coins');
    this.elGvTotalCrystals = document.getElementById('gv-total-crystals');
    this.elGvTotalCleared = document.getElementById('gv-total-cleared');
    this.elGvTotalDodged = document.getElementById('gv-total-dodged');
    this.elGvGamesWon = document.getElementById('gv-games-won');
    this.elBtnNextLevel = document.getElementById('btn-next-level');
    this.elBtnPlayAgain = document.getElementById('btn-play-again');
    this.elBtnPauseSound = document.getElementById('btn-pause-sound');

    this.elModalL2Intro = document.getElementById('modal-level2-intro');
    this.elModalL3Intro = document.getElementById('modal-level3-intro');
    this.elModalL4Intro = document.getElementById('modal-level4-intro');
    this.elModalL5Intro = document.getElementById('modal-level5-intro');

    this.elTouchPad = document.getElementById('touch-pad');
    this.elTouchKnob = document.getElementById('touch-knob');
    this.elTouchUp = document.getElementById('touch-up');
    this.elTouchDown = document.getElementById('touch-down');
    this.elTouchLeft = document.getElementById('touch-left');
    this.elTouchRight = document.getElementById('touch-right');
    this.elTouchBoost = document.getElementById('touch-boost');

    this.elModalPause = document.getElementById('modal-pause');
    this.elModalInstructions = document.getElementById('modal-instructions');
    this.elModalSettings = document.getElementById('modal-settings');

    this.elIconSoundOn = document.getElementById('icon-sound-on');
    this.elIconSoundOff = document.getElementById('icon-sound-off');

    this.elSettingSky = document.getElementById('setting-sky');
    this.elSettingCarpet = document.getElementById('setting-carpet');
    this.elSettingQuality = document.getElementById('setting-quality');
    this.elSettingSensitivity = document.getElementById('setting-sensitivity');
    this.elSensitivityValue = document.getElementById('sensitivity-value');
    this.elSettingSound = document.getElementById('setting-sound');
    this.elSettingAmbience = document.getElementById('setting-ambience');
    this.elSettingTouch = document.getElementById('setting-touch');
  };

  GameApp.prototype._bindEvents = function () {
    var self = this;

    // Resize handling
    global.addEventListener('resize', function () {
      self._resize();
    });
    global.addEventListener('orientationchange', function () {
      global.setTimeout(function () {
        self._resize();
      }, 120);
    });

    // Level selector buttons on main menu
    this._onClick('btn-select-l1', function () {
      self.sound.playClick();
      self.selectLevel(1);
    });
    this._onClick('btn-select-l2', function () {
      if (!self.progress.level2Unlocked) {
        self.sound.playLocked();
        self._showLockHint(2);
        return;
      }
      self.sound.playClick();
      self.selectLevel(2);
    });
    this._onClick('btn-select-l3', function () {
      if (!self.progress.level3Unlocked) {
        self.sound.playLocked();
        self._showLockHint(3);
        return;
      }
      self.sound.playClick();
      self.selectLevel(3);
    });
    this._onClick('btn-select-l4', function () {
      if (!self.progress.level4Unlocked) {
        self.sound.playLocked();
        self._showLockHint(4);
        return;
      }
      self.sound.playClick();
      self.selectLevel(4);
    });
    this._onClick('btn-select-l5', function () {
      if (!self.progress.level5Unlocked) {
        self.sound.playLocked();
        self._showLockHint(5);
        return;
      }
      self.sound.playClick();
      self.selectLevel(5);
    });

    // Main menu buttons
    this._onClick('btn-start', function () {
      if (self.selectedLevel === 2) {
        self.sound.playClick();
        self.showLevel2Intro();
      } else if (self.selectedLevel === 3) {
        self.sound.playClick();
        self.showLevel3Intro();
      } else if (self.selectedLevel === 4) {
        self.sound.playClick();
        self.showLevel4Intro();
      } else if (self.selectedLevel === 5) {
        self.sound.playClick();
        self.showLevel5Intro();
      } else {
        self.sound.playStart();
        self.startFlight(1);
      }
    });
    this._onClick('btn-instructions', function () {
      self.sound.playClick();
      self.showModal('instructions');
    });
    this._onClick('btn-settings', function () {
      self.sound.playClick();
      self.showModal('settings');
    });

    // HUD buttons
    this._onClick('btn-hud-sound', function () {
      self.settings.sound = !self.settings.sound;
      self._applySettings();
      if (self.settings.sound) self.sound.playClick();
    });
    this._onClick('btn-hud-pause', function () {
      self.sound.playClick();
      self.pauseFlight();
    });
    this._onClick('btn-shield', function () {
      self.tryActivateShield();
    });

    // Pause modal buttons
    this._onClick('btn-resume', function () {
      self.sound.playClick();
      self.resumeFlight();
    });
    this._onClick('btn-pause-restart', function () {
      self.sound.playStart();
      self.startFlight(self.currentLevel);
    });
    this._onClick('btn-pause-sound', function () {
      self.settings.sound = !self.settings.sound;
      self._applySettings();
      if (self.settings.sound) self.sound.playClick();
    });
    this._onClick('btn-pause-settings', function () {
      self.sound.playClick();
      self.showModal('settings');
    });
    this._onClick('btn-pause-instructions', function () {
      self.sound.playClick();
      self.showModal('instructions');
    });
    this._onClick('btn-return-menu', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Game Over modal buttons
    this._onClick('btn-retry', function () {
      self.sound.playStart();
      self.startFlight(self.currentLevel);
    });
    this._onClick('btn-gameover-menu', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Level Complete modal buttons
    this._onClick('btn-next-level', function () {
      if (self.currentLevel === 1 && self.progress.level2Unlocked) {
        self.sound.playClick();
        self.selectedLevel = 2;
        self._syncLevelSelectorUI();
        self.showLevel2Intro();
      } else if (self.currentLevel === 2 && self.progress.level3Unlocked) {
        self.sound.playClick();
        self.selectedLevel = 3;
        self._syncLevelSelectorUI();
        self.showLevel3Intro();
      } else if (self.currentLevel === 3 && self.progress.level4Unlocked) {
        self.sound.playClick();
        self.selectedLevel = 4;
        self._syncLevelSelectorUI();
        self.showLevel4Intro();
      } else if (self.currentLevel === 4 && self.progress.level5Unlocked) {
        self.sound.playClick();
        self.selectedLevel = 5;
        self._syncLevelSelectorUI();
        self.showLevel5Intro();
      } else {
        self.sound.playClick();
        self.returnToMenu();
      }
    });
    this._onClick('btn-play-again', function () {
      self.sound.playStart();
      self.startFlight(self.currentLevel);
    });
    this._onClick('btn-complete-menu', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Level 2 Intro screen buttons
    this._onClick('btn-start-l2', function () {
      self.sound.playStart();
      self.startFlight(2);
    });
    this._onClick('btn-l2-back', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Level 3 Intro screen buttons
    this._onClick('btn-start-l3', function () {
      self.sound.playStart();
      self.startFlight(3);
    });
    this._onClick('btn-l3-back', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Level 4 Intro screen buttons
    this._onClick('btn-start-l4', function () {
      self.sound.playStart();
      self.startFlight(4);
    });
    this._onClick('btn-l4-back', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Level 5 Final Intro screen buttons
    this._onClick('btn-start-l5', function () {
      self.sound.playStart();
      self.startFlight(5);
    });
    this._onClick('btn-l5-back', function () {
      self.sound.playClick();
      self.returnToMenu();
    });

    // Close triggers inside modals & backdrops
    var closeNodes = document.querySelectorAll('[data-close]');
    for (var i = 0; i < closeNodes.length; i += 1) {
      closeNodes[i].addEventListener('click', function () {
        var target = this.getAttribute('data-close');
        self.sound.playClick();
        if (target === 'pause') {
          self.resumeFlight();
        } else {
          self.closeSubModal();
        }
      });
    }

    // Settings controls
    this.elSettingSky.addEventListener('change', function () {
      self.settings.sky = this.value;
      self._applySettings();
      self.sound.playClick();
    });
    this.elSettingCarpet.addEventListener('change', function () {
      self.settings.carpet = this.value;
      self._applySettings();
      self.sound.playClick();
    });
    this.elSettingQuality.addEventListener('change', function () {
      self.settings.quality = this.value;
      self._applySettings();
      self._resize();
      self.sound.playClick();
    });
    this.elSettingSensitivity.addEventListener('input', function () {
      self.settings.sensitivity = Number(this.value) || 100;
      self.elSensitivityValue.textContent = self.settings.sensitivity + '%';
      cfg.saveSettings(self.settings);
    });
    this.elSettingSound.addEventListener('change', function () {
      self.settings.sound = this.checked;
      self._applySettings();
      if (self.settings.sound) self.sound.playClick();
    });
    this.elSettingAmbience.addEventListener('change', function () {
      self.settings.ambience = this.checked;
      self._applySettings();
      self.sound.playClick();
    });
    this.elSettingTouch.addEventListener('change', function () {
      self.settings.touch = this.value;
      self._applySettings();
      self.sound.playClick();
    });
    this._onClick('btn-reset-settings', function () {
      self.settings = Object.assign({}, cfg.DEFAULT_SETTINGS);
      self._syncSettingsUI();
      self._applySettings();
      self._resize();
      self.sound.playClick();
    });

    // Keyboard controls
    global.addEventListener('keydown', function (e) {
      self._handleKey(e, true);
    });
    global.addEventListener('keyup', function (e) {
      self._handleKey(e, false);
    });
    global.addEventListener('blur', function () {
      self._clearInputs();
    });

    // Visibility change safety (avoid delta spikes & sticky keys)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        self._clearInputs();
        self.sound.setAmbienceActive(false);
      } else {
        self.lastFrameTime = global.performance ? global.performance.now() : Date.now();
        self.sound.setAmbienceActive(self.mode === 'playing');
      }
    });

    // Canvas direct pointer drag steering (mouse or touch)
    this.canvas.addEventListener('pointerdown', function (e) {
      if (self.mode !== 'playing') return;
      if (self.input.pointerId !== null) return;
      self.sound.unlock();
      self.input.pointerActive = true;
      self.input.pointerId = e.pointerId;
      self.input.pointerX = e.clientX;
      self.input.pointerY = e.clientY;
    });
    global.addEventListener('pointermove', function (e) {
      if (self.input.pointerActive && e.pointerId === self.input.pointerId) {
        self.input.pointerX = e.clientX;
        self.input.pointerY = e.clientY;
      }
    });
    var endCanvasPointer = function (e) {
      if (e.pointerId === self.input.pointerId) {
        self.input.pointerActive = false;
        self.input.pointerId = null;
      }
    };
    global.addEventListener('pointerup', endCanvasPointer);
    global.addEventListener('pointercancel', endCanvasPointer);

    // Unified smooth multi-touch flight pad (tap arrows OR glide thumb 360 deg)
    this._bindTouchPad();
    this._bindBoostButton();
  };

  GameApp.prototype._onClick = function (id, handler) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', handler);
    }
  };

  GameApp.prototype._bindTouchPad = function () {
    var pad = this.elTouchPad;
    if (!pad) return;
    var self = this;

    var updateFromPoint = function (clientX, clientY) {
      var rect = pad.getBoundingClientRect();
      var cx = rect.left + rect.width * 0.5;
      var cy = rect.top + rect.height * 0.5;
      var maxR = Math.max(24, rect.width * 0.36);

      var dx = clientX - cx;
      var dy = clientY - cy;
      var dist = Math.hypot(dx, dy);

      // Gentle deadzone so accidental touches near center keep carpet calm
      if (dist < 6) {
        self.input.moveX = 0;
        self.input.moveY = 0;
        self._updateTouchPadVisuals(0, 0, maxR);
        return;
      }

      var clampedDist = Math.min(maxR, dist);
      var nx = dx / dist;
      var ny = dy / dist;
      // Snappy response even near outer ring for quick directional taps
      var magnitude = Math.min(1, clampedDist / (maxR * 0.68));

      self.input.moveX = nx * magnitude;
      self.input.moveY = ny * magnitude;
      self._updateTouchPadVisuals(nx * clampedDist, ny * clampedDist, maxR);
    };

    var releasePad = function (e) {
      if (e && self.input.padPointerId !== null && e.pointerId !== self.input.padPointerId) {
        return;
      }
      self.input.padActive = false;
      self.input.padPointerId = null;
      self.input.moveX = 0;
      self.input.moveY = 0;
      pad.classList.remove('active');
      self._updateTouchPadVisuals(0, 0, 48);
    };

    pad.addEventListener('pointerdown', function (e) {
      if (self.mode !== 'playing') return;
      e.preventDefault();
      e.stopPropagation();
      self.sound.unlock();
      if (self.input.padPointerId !== null) return;
      self.input.padActive = true;
      self.input.padPointerId = e.pointerId;
      pad.classList.add('active');
      if (typeof pad.setPointerCapture === 'function') {
        try {
          pad.setPointerCapture(e.pointerId);
        } catch (_err) {
          // Safe fallback if pointer capture unavailable
        }
      }
      updateFromPoint(e.clientX, e.clientY);
    });

    pad.addEventListener('pointermove', function (e) {
      if (!self.input.padActive || e.pointerId !== self.input.padPointerId) return;
      e.preventDefault();
      updateFromPoint(e.clientX, e.clientY);
    });

    pad.addEventListener('pointerup', releasePad);
    pad.addEventListener('pointercancel', releasePad);
    pad.addEventListener('lostpointercapture', releasePad);
    global.addEventListener('pointerup', releasePad);
    global.addEventListener('pointercancel', releasePad);
  };

  GameApp.prototype._updateTouchPadVisuals = function (offsetX, offsetY) {
    if (this.elTouchKnob) {
      this.elTouchKnob.style.transform =
        'translate(calc(-50% + ' + offsetX.toFixed(1) + 'px), calc(-50% + ' + offsetY.toFixed(1) + 'px))';
    }
    var mx = this.input.moveX;
    var my = this.input.moveY;
    this.elTouchUp.classList.toggle('active', my < -0.28);
    this.elTouchDown.classList.toggle('active', my > 0.28);
    this.elTouchLeft.classList.toggle('active', mx < -0.28);
    this.elTouchRight.classList.toggle('active', mx > 0.28);
  };

  GameApp.prototype._bindBoostButton = function () {
    var btn = this.elTouchBoost;
    if (!btn) return;
    var self = this;

    var activate = function (e) {
      if (self.mode !== 'playing') return;
      e.preventDefault();
      e.stopPropagation();
      self.sound.unlock();
      if (self.input.boostPointerId !== null) return;
      self.input.boostPointerId = e.pointerId;
      btn.classList.add('active');
      self._syncKeyboardState();
      self.sound.playBoost();
      if (typeof btn.setPointerCapture === 'function') {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (_err) {
          // Ignore
        }
      }
    };

    var deactivate = function (e) {
      if (e && self.input.boostPointerId !== null && e.pointerId !== self.input.boostPointerId) {
        return;
      }
      self.input.boostPointerId = null;
      btn.classList.remove('active');
      self._syncKeyboardState();
    };

    btn.addEventListener('pointerdown', activate);
    btn.addEventListener('pointerup', deactivate);
    btn.addEventListener('pointercancel', deactivate);
    btn.addEventListener('lostpointercapture', deactivate);
    global.addEventListener('pointerup', deactivate);
    global.addEventListener('pointercancel', deactivate);
  };

  GameApp.prototype._normalizeKey = function (e) {
    var code = e.code || '';
    if (
      code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' ||
      code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD' ||
      code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight'
    ) {
      return code;
    }
    var key = (e.key || '').toLowerCase();
    if (key === 'w') return 'KeyW';
    if (key === 'a') return 'KeyA';
    if (key === 's') return 'KeyS';
    if (key === 'd') return 'KeyD';
    if (key === 'arrowup') return 'ArrowUp';
    if (key === 'arrowdown') return 'ArrowDown';
    if (key === 'arrowleft') return 'ArrowLeft';
    if (key === 'arrowright') return 'ArrowRight';
    if (key === ' ') return 'Space';
    if (key === 'shift') return 'ShiftLeft';
    return '';
  };

  GameApp.prototype._syncKeyboardState = function () {
    var k = this.keysDown;
    this.input.up = !!(k.ArrowUp || k.KeyW);
    this.input.down = !!(k.ArrowDown || k.KeyS);
    this.input.left = !!(k.ArrowLeft || k.KeyA);
    this.input.right = !!(k.ArrowRight || k.KeyD);
    this.input.boost = !!(k.Space || k.ShiftLeft || k.ShiftRight || this.input.boostPointerId !== null);
  };

  GameApp.prototype._handleKey = function (e, isDown) {
    var code = e.code || '';
    var key = (e.key || '').toLowerCase();
    var targetTag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    var inFormControl = targetTag === 'INPUT' || targetTag === 'SELECT' || targetTag === 'TEXTAREA';

    if (isDown && (code === 'Escape' || key === 'escape')) {
      if (this.openModal === 'instructions' || this.openModal === 'settings') {
        this.sound.playClick();
        this.closeSubModal();
      } else if (this.mode === 'intro') {
        this.sound.playClick();
        this.returnToMenu();
      } else if (this.mode === 'playing') {
        this.sound.playClick();
        this.pauseFlight();
      } else if (this.mode === 'paused') {
        this.sound.playClick();
        this.resumeFlight();
      }
      return;
    }

    if (isDown && this.mode === 'intro' && (code === 'Enter' || code === 'Space')) {
      e.preventDefault();
      this.sound.playStart();
      this.startFlight(this.currentLevel >= 2 && this.currentLevel <= 5 ? this.currentLevel : 2);
      return;
    }

    if (isDown && (code === 'KeyP' || key === 'p') && !this.openModal && !inFormControl) {
      if (this.mode === 'playing') {
        this.sound.playClick();
        this.pauseFlight();
      } else if (this.mode === 'paused') {
        this.sound.playClick();
        this.resumeFlight();
      }
      return;
    }

    if (isDown && this.mode === 'playing' && !inFormControl && (code === 'KeyE' || code === 'KeyQ' || key === 'e' || key === 'q')) {
      this.tryActivateShield();
      return;
    }

    // Never leave keys stuck if released while paused/menu/in modals
    var norm = this._normalizeKey(e);
    if (!norm) return;

    if (!isDown) {
      delete this.keysDown[norm];
      this._syncKeyboardState();
      return;
    }

    if (this.mode !== 'playing' || inFormControl) return;

    var wasBoosting = this.input.boost;
    this.keysDown[norm] = true;
    this._syncKeyboardState();

    if (!wasBoosting && this.input.boost) {
      this.sound.playBoost();
    }

    e.preventDefault();
  };

  GameApp.prototype._clearInputs = function () {
    this.keysDown = {};
    this.input.up = false;
    this.input.down = false;
    this.input.left = false;
    this.input.right = false;
    this.input.boost = false;
    this.input.padActive = false;
    this.input.padPointerId = null;
    this.input.moveX = 0;
    this.input.moveY = 0;
    this.input.boostPointerId = null;
    this.input.pointerActive = false;
    this.input.pointerId = null;

    if (this.elTouchPad) this.elTouchPad.classList.remove('active');
    if (this.elTouchBoost) this.elTouchBoost.classList.remove('active');
    if (this.elTouchUp) this._updateTouchPadVisuals(0, 0);
  };

  GameApp.prototype._syncSettingsUI = function () {
    this.elSettingSky.value = this.settings.sky;
    this.elSettingCarpet.value = this.settings.carpet;
    this.elSettingQuality.value = this.settings.quality;
    this.elSettingSensitivity.value = String(this.settings.sensitivity);
    this.elSensitivityValue.textContent = this.settings.sensitivity + '%';
    this.elSettingSound.checked = this.settings.sound;
    this.elSettingAmbience.checked = this.settings.ambience;
    this.elSettingTouch.value = this.settings.touch;
  };

  GameApp.prototype._applySettings = function () {
    cfg.saveSettings(this.settings);
    this.sound.setPreferences(this.settings.sound, this.settings.ambience);
    this._syncSettingsUI();
    this._updateSoundIcons();
    this._updateTouchVisibility();
  };

  GameApp.prototype._updateSoundIcons = function () {
    if (this.settings.sound) {
      this.elIconSoundOn.classList.remove('hidden');
      this.elIconSoundOff.classList.add('hidden');
    } else {
      this.elIconSoundOn.classList.add('hidden');
      this.elIconSoundOff.classList.remove('hidden');
    }
    if (this.elBtnPauseSound) {
      this.elBtnPauseSound.textContent = this.settings.sound ? 'Sound: On' : 'Sound: Off';
    }
  };

  GameApp.prototype._updateTouchVisibility = function () {
    var shouldShow = false;
    if (this.mode === 'playing') {
      if (this.settings.touch === 'on') {
        shouldShow = true;
      } else if (this.settings.touch === 'auto') {
        shouldShow = this.isTouchDevice;
      }
    }
    this.elTouchControls.classList.toggle('hidden', !shouldShow);
  };

  GameApp.prototype._getPlayableInsets = function () {
    var topInset = 68;
    var bottomInset = 18;
    if (this.elHud && !this.elHud.classList.contains('hidden')) {
      var hudRect = this.elHud.getBoundingClientRect();
      if (hudRect.height > 0) {
        topInset = Math.max(topInset, hudRect.height + 6);
      }
    }
    return { top: topInset, right: 8, bottom: bottomInset, left: 8 };
  };

  GameApp.prototype._updateLivesUI = function (pulse) {
    if (!this.elLives) return;
    var hearts = this.elLives.querySelectorAll('.heart-icon');
    for (var i = 0; i < hearts.length; i += 1) {
      hearts[i].classList.toggle('lost', i >= this.lives);
    }
    if (this.elLivesPill && pulse) {
      this.elLivesPill.classList.remove('damage-pulse');
      // Force reflow so rapid animation triggers cleanly
      void this.elLivesPill.offsetWidth;
      this.elLivesPill.classList.add('damage-pulse');
    }
    if (this.elHealthFill) {
      var hpPct = Math.max(0, Math.min(100, (this.lives / Math.max(1, this.maxLives)) * 100));
      this.elHealthFill.style.width = hpPct.toFixed(0) + '%';
      this.elHealthFill.classList.toggle('mid', this.lives === 2);
      this.elHealthFill.classList.toggle('low', this.lives <= 1);
    }
  };

  GameApp.prototype.handleObstacleHit = function (obs) {
    if (!obs || this.mode !== 'playing' || this.carpet.isInvulnerable()) return;

    // Magic Shield absorbs 1 full collision cleanly — ZERO lives lost!
    if (this.carpet.shieldActive) {
      this.level.markHit(obs);
      this.carpet.breakShield(obs.x, obs.y);
      this.shakeTimer = 0.22;
      this.sound.playShieldBreak();
      this._updateMagicUI();
      return;
    }

    this.level.markHit(obs);
    this.carpet.triggerHit(obs.x, obs.y);
    this.lives = Math.max(0, this.lives - 1);
    this.shakeTimer = 0.36;
    this.hitFlashTimer = 0.24;

    if (this.elHitFlash) {
      this.elHitFlash.classList.add('active');
    }
    this._updateLivesUI(true);

    if (this.lives <= 0) {
      this.sound.playGameOver();
      this.triggerGameOver();
    } else if (obs.type === 'lightning') {
      this.sound.playLightningHit();
    } else {
      this.sound.playHit();
    }
  };

  GameApp.prototype._updateScoreAndProgressUI = function (pulse) {
    var collected = this.level ? this.level.collectedStars : 0;
    var total = this.level ? this.level.totalStars : 5;
    var pct = Math.max(0, Math.min(100, (collected / Math.max(1, total)) * 100));

    if (this.elScore) this.elScore.textContent = String(this.score);
    if (this.elStars) {
      if (this.level && this.level.portalOpened) {
        this.elStars.textContent = 'Portal!';
      } else if (collected >= total && this.level && this.level.requiresAllCrystals && this.level.collectedCrystals < this.level.totalCrystals) {
        this.elStars.textContent = 'Crystals!';
      } else if (collected >= total && this.level && this.level.requiresAllGates && this.level.openedGatesCount < this.level.totalLockedGates) {
        this.elStars.textContent = 'Gates!';
      } else {
        this.elStars.textContent = collected + ' / ' + total;
      }
    }
    if (this.elProgressFill) {
      this.elProgressFill.style.width = pct.toFixed(0) + '%';
    }
    if (this.elProgressPill) {
      this.elProgressPill.classList.toggle('portal-ready', !!(this.level && this.level.portalOpened));
    }

    if (pulse) {
      if (this.elScorePill) {
        this.elScorePill.classList.remove('score-pulse');
        void this.elScorePill.offsetWidth;
        this.elScorePill.classList.add('score-pulse');
      }
      if (this.elProgressPill) {
        this.elProgressPill.classList.remove('score-pulse');
        void this.elProgressPill.offsetWidth;
        this.elProgressPill.classList.add('score-pulse');
      }
    }
  };

  GameApp.prototype.tryActivateShield = function () {
    if (this.mode !== 'playing') return false;
    if (this.carpet.activateShield()) {
      this.sound.playShieldOn();
      this._updateMagicUI();
      return true;
    }
    this.sound.playLocked();
    return false;
  };

  GameApp.prototype._updateMagicUI = function () {
    if (!this.elMagicFill || !this.elBtnShield || !this.elShieldStatus || !this.elMagicPill) return;
    var pct = Math.max(0, Math.min(100, (this.carpet.magic / Math.max(1, this.carpet.maxMagic)) * 100));
    this.elMagicFill.style.width = pct.toFixed(0) + '%';

    var active = this.carpet.shieldActive;
    var cd = this.carpet.shieldCooldown;
    var ready = this.carpet.canActivateShield();

    this.elMagicPill.classList.toggle('shield-on', active);
    this.elMagicPill.classList.toggle('shield-cooldown', !active && cd > 0);
    this.elBtnShield.disabled = !active && !ready;

    if (active) {
      this.elShieldStatus.textContent = Math.ceil(this.carpet.shieldTimer) + 's';
    } else if (cd > 0) {
      this.elShieldStatus.textContent = Math.ceil(cd) + 's';
    } else if (this.carpet.magic < this.carpet.shieldCost) {
      this.elShieldStatus.textContent = Math.round(pct) + '%';
    } else {
      this.elShieldStatus.textContent = 'Shield';
    }
  };

  GameApp.prototype._updatePuzzleUI = function () {
    if (!this.elPuzzlePill || !this.elGates) return;
    if (this.level.totalLockedGates <= 0) {
      this.elPuzzlePill.classList.add('hidden');
      this.elPuzzlePill.classList.remove('gate-timer-active', 'gate-timer-urgent');
      return;
    }
    this.elPuzzlePill.classList.remove('hidden');
    if (this.currentLevel === 5 && this.level.lockedGates.length > 0) {
      if (this.level.guardianSpawned && !this.level.guardianDefeated) {
        if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Guardian';
        this.elGates.textContent = this.level.guardianWavesResolved + ' / ' + this.level.guardianTotalWaves;
        this.elPuzzlePill.classList.remove('gates-done', 'gate-timer-urgent');
        this.elPuzzlePill.classList.add('gate-timer-active');
        return;
      }
      if (this.level.guardianDefeated) {
        if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Guardian';
        this.elGates.textContent = 'Victory!';
        this.elPuzzlePill.classList.add('gates-done');
        this.elPuzzlePill.classList.remove('gate-timer-active', 'gate-timer-urgent');
        return;
      }
      var gg = this.level.lockedGates[0];
      if (gg.passed || this.level.openedGatesCount >= this.level.totalLockedGates) {
        if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Gate';
        this.elGates.textContent = 'Cleared!';
        this.elPuzzlePill.classList.add('gates-done');
        this.elPuzzlePill.classList.remove('gate-timer-active', 'gate-timer-urgent');
      } else if (gg.open && gg.timerActive) {
        var secsLeft = Math.max(0, gg.timerRemaining);
        if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Gate';
        this.elGates.textContent = secsLeft.toFixed(1) + 's';
        this.elPuzzlePill.classList.remove('gates-done');
        this.elPuzzlePill.classList.add('gate-timer-active');
        this.elPuzzlePill.classList.toggle('gate-timer-urgent', secsLeft <= 4.0);
      } else {
        if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Switches';
        this.elGates.textContent = gg.activatedCount + ' / ' + gg.required;
        this.elPuzzlePill.classList.remove('gates-done', 'gate-timer-active', 'gate-timer-urgent');
      }
      return;
    }
    if (this.currentLevel === 5 && this.level.guardianSpawned && !this.level.guardianDefeated) {
      if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Guardian';
      this.elGates.textContent = this.level.guardianWavesResolved + ' / ' + this.level.guardianTotalWaves;
      this.elPuzzlePill.classList.remove('gates-done', 'gate-timer-urgent');
      this.elPuzzlePill.classList.add('gate-timer-active');
      return;
    }
    if (this.currentLevel === 5 && this.level.guardianDefeated) {
      if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Guardian';
      this.elGates.textContent = 'Victory!';
      this.elPuzzlePill.classList.add('gates-done');
      this.elPuzzlePill.classList.remove('gate-timer-active', 'gate-timer-urgent');
      return;
    }
    if (this.elPuzzleLabel) this.elPuzzleLabel.textContent = 'Gates';
    this.elPuzzlePill.classList.remove('gate-timer-active', 'gate-timer-urgent');
    var opened = this.level.openedGatesCount;
    var total = this.level.totalLockedGates;
    this.elGates.textContent = opened + ' / ' + total;
    this.elPuzzlePill.classList.toggle('gates-done', opened >= total);
  };

  GameApp.prototype.handleSwitchesAndGates = function (result) {
    if (!result) return;
    if (result.activated && result.activated.length > 0) {
      this.sound.playSwitchOn();
      this.carpet.addMagic(result.activated.length * 15);
    }
    if (result.openedGates && result.openedGates.length > 0) {
      this.sound.playGateOpen();
      var gate0 = result.openedGates[0];
      if (gate0 && gate0.isGolden) {
        if (this.elPortalBanner && !this.level.portalOpened) {
          this.elPortalBanner.innerHTML =
            '<strong>Golden Gate OPEN!</strong> Fly through within <strong>' + Math.round(gate0.timerRemaining) + 's</strong>!';
          this.elPortalBanner.classList.remove('hidden');
          if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
          var selfG = this;
          this.portalBannerTimer = global.setTimeout(function () {
            selfG.elPortalBanner.classList.add('hidden');
          }, 4200);
        }
        this._updatePuzzleUI();
        return;
      }
      this.score += result.openedGates.length * 150;
      this._updateScoreAndProgressUI(true);
      if (this.level.portalOpened && this.level.stormEscapeActive) {
        this.sound.playPortalOpen();
        if (this.elPortalBanner) {
          this.elPortalBanner.innerHTML = '<strong>FINAL STORM ESCAPE!</strong> Enter the Exit Portal!';
          this.elPortalBanner.classList.remove('hidden');
          if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
          var selfEsc = this;
          this.portalBannerTimer = global.setTimeout(function () {
            selfEsc.elPortalBanner.classList.add('hidden');
          }, 4800);
        }
      } else if (this.elPortalBanner && !this.level.portalOpened) {
        this.elPortalBanner.innerHTML = '<strong>Locked Gate Opened!</strong> (+150 pts)';
        this.elPortalBanner.classList.remove('hidden');
        if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
        var self = this;
        this.portalBannerTimer = global.setTimeout(function () {
          self.elPortalBanner.classList.add('hidden');
        }, 3200);
      }
    }
    this._updatePuzzleUI();
  };

  GameApp.prototype.handleCrystalsCollected = function (result) {
    if (!result || !result.items || result.items.length === 0) return;
    var gained = 0;
    var lastKind = 'blue';
    for (var i = 0; i < result.items.length; i += 1) {
      gained += result.items[i].points;
      lastKind = result.items[i].kind;
    }
    this.score += gained;
    this.carpet.addMagic(result.items.length * 15);
    this.sound.playCrystal(lastKind);

    if (result.bonusAwarded) {
      this.score += this.level.crystalBonusPoints;
      this.carpet.addEnergy(this.carpet.maxEnergy);
      this.sound.playCrystalBonus();
      this._updateEnergyUI();
      if (this.elPortalBanner && !this.level.portalOpened) {
        this.elPortalBanner.innerHTML = 'All ' + this.level.totalCrystals + ' Crystals Collected! <strong>+' + this.level.crystalBonusPoints + ' Bonus</strong> &amp; Full Energy!';
        this.elPortalBanner.classList.remove('hidden');
        if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
        var self = this;
        this.portalBannerTimer = global.setTimeout(function () {
          self.elPortalBanner.classList.add('hidden');
        }, 4200);
      }
    }

    // If completing the last crystal unlocked the Crystal Exit Portal, announce it!
    if (this.level.portalOpened && this.level.canUnlockPortal() && this.elPortalBanner && this.elStars) {
      this.sound.playPortalOpen();
      this.elPortalBanner.innerHTML = '<strong>Crystal Exit Portal Unlocked!</strong> Fly into the portal to complete Level ' + this.currentLevel + '!';
      this.elPortalBanner.classList.remove('hidden');
      if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
      var selfP = this;
      this.portalBannerTimer = global.setTimeout(function () {
        selfP.elPortalBanner.classList.add('hidden');
      }, 4800);
    }

    this._updateCrystalsUI(true);
    this._updateScoreAndProgressUI(false);
    if (this.elScorePill) {
      this.elScorePill.classList.remove('score-pulse');
      void this.elScorePill.offsetWidth;
      this.elScorePill.classList.add('score-pulse');
    }
  };

  GameApp.prototype._updateCrystalsUI = function (pulse) {
    if (!this.elCrystalsPill || !this.elCrystals) return;
    if (this.level.totalCrystals <= 0) {
      this.elCrystalsPill.classList.add('hidden');
      return;
    }
    this.elCrystalsPill.classList.remove('hidden');
    var col = this.level.collectedCrystals;
    var tot = this.level.totalCrystals;
    this.elCrystals.textContent = col + ' / ' + tot;
    this.elCrystalsPill.classList.toggle('crystal-complete', col >= tot);
    if (pulse) {
      this.elCrystalsPill.classList.remove('crystal-pulse');
      void this.elCrystalsPill.offsetWidth;
      this.elCrystalsPill.classList.add('crystal-pulse');
    }
  };

  GameApp.prototype.handleEnergyOrbsCollected = function (result) {
    if (!result || !result.items || result.items.length === 0) return;
    var bonus = 0;
    for (var i = 0; i < result.items.length; i += 1) {
      var item = result.items[i];
      var highReserve = this.carpet.energy >= 85 && this.carpet.magic >= 85;
      var pts = this.level.energyOrbPoints + (highReserve ? this.level.energyOrbFullBonus : 0);
      bonus += pts;
      this.carpet.addEnergy(35);
      this.carpet.addMagic(35);
      this.level.floatingTexts.push({
        x: item.x,
        y: item.y - 12,
        text: highReserve ? 'FULL +' + pts + '!' : '+' + pts + ' & ENERGY',
        life: 1.1,
        color: '#9efff0'
      });
    }
    this.score += bonus;
    if (result.masteryBonus) {
      this.score += this.level.energyMasteryBonus;
    }
    this.sound.playEnergyPickup();
    this._updateEnergyUI();
    this._updateMagicUI();
    this._updateScoreAndProgressUI(false);
    if (this.elScorePill) {
      this.elScorePill.classList.remove('score-pulse');
      void this.elScorePill.offsetWidth;
      this.elScorePill.classList.add('score-pulse');
    }
  };

  GameApp.prototype.handleCoinsCollected = function (coins) {
    if (!coins || coins.length === 0) return;
    this.score += coins.length * this.level.coinPoints;
    this.carpet.addEnergy(coins.length * this.level.coinEnergyRestore);
    if (this.currentLevel === 4) {
      // Bonus coins restore Magic Energy in Level 4's limited-magic storm!
      this.carpet.addMagic(coins.length * 10);
    }
    this.sound.playCoin();
    this._updateCoinsUI(true);
    this._updateScoreAndProgressUI(false);
    this._updateEnergyUI();
    this._updateMagicUI();

    if (this.elScorePill) {
      this.elScorePill.classList.remove('score-pulse');
      void this.elScorePill.offsetWidth;
      this.elScorePill.classList.add('score-pulse');
    }
  };

  GameApp.prototype._updateCoinsUI = function (pulse) {
    if (!this.elCoinsPill || !this.elCoins) return;
    if (this.currentLevel < 2 || this.level.totalCoins <= 0) {
      this.elCoinsPill.classList.add('hidden');
      return;
    }
    this.elCoinsPill.classList.remove('hidden');
    this.elCoins.textContent = this.level.collectedCoins + ' / ' + this.level.totalCoins;
    if (pulse) {
      this.elCoinsPill.classList.remove('coin-pulse');
      void this.elCoinsPill.offsetWidth;
      this.elCoinsPill.classList.add('coin-pulse');
    }
  };

  GameApp.prototype._updateEnergyUI = function () {
    if (!this.elEnergyFill) return;
    var pct = Math.max(0, Math.min(100, (this.carpet.energy / Math.max(1, this.carpet.maxEnergy)) * 100));
    this.elEnergyFill.style.width = pct.toFixed(0) + '%';
    this.elEnergyFill.classList.toggle('mid', pct <= 45 && pct > 20);
    this.elEnergyFill.classList.toggle('low', pct <= 20 || this.carpet.boostLocked);
    if (this.elEnergyPct) {
      this.elEnergyPct.textContent = Math.round(pct) + '%';
    }
    if (this.elEnergyPill) {
      this.elEnergyPill.classList.toggle('boosting', this.carpet.isBoosting);
      this.elEnergyPill.classList.toggle('depleted', this.carpet.boostLocked);
    }
    if (this.elTouchBoost) {
      this.elTouchBoost.classList.toggle('depleted', this.carpet.boostLocked);
    }
  };

  GameApp.prototype.handleStarsCollected = function (stars) {
    if (!stars || stars.length === 0) return;
    var hadPortal = this.level.portalOpened && this.level.collectedStars - stars.length >= this.level.totalStars;
    this.score += stars.length * this.level.starPoints;
    this.carpet.addMagic(stars.length * 10);
    this.sound.playStar(this.level.collectedStars);
    this._updateScoreAndProgressUI(true);

    if (this.level.portalOpened && !hadPortal && this.level.canUnlockPortal()) {
      this.sound.playPortalOpen();
      if (this.elHint) this.elHint.classList.add('hidden');
      if (this.elPortalBanner) {
        this.elPortalBanner.innerHTML =
          this.currentLevel >= 3 ? '<strong>Crystal Exit Portal Unlocked!</strong> Enter to win!' : 'All ' + this.level.totalStars + ' Stars Collected! Fly into the <strong>Finish Portal</strong>!';
        this.elPortalBanner.classList.remove('hidden');
        if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
        var self = this;
        this.portalBannerTimer = global.setTimeout(function () {
          self.elPortalBanner.classList.add('hidden');
        }, 4800);
      }
    } else if (
      this.level.requiresAllCrystals &&
      this.level.collectedStars >= this.level.totalStars &&
      this.level.collectedCrystals < this.level.totalCrystals &&
      this.elPortalBanner
    ) {
      this.elPortalBanner.innerHTML =
        'Collect all <strong>' + this.level.totalCrystals + ' Crystals</strong> to open the Exit Portal!';
      this.elPortalBanner.classList.remove('hidden');
      if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
      var selfC = this;
      this.portalBannerTimer = global.setTimeout(function () {
        selfC.elPortalBanner.classList.add('hidden');
      }, 4200);
    }
  };

  GameApp.prototype._syncLevelSelectorUI = function () {
    var l2Unlocked = !!(this.progress && this.progress.level2Unlocked);
    var l3Unlocked = !!(this.progress && this.progress.level3Unlocked);
    var l4Unlocked = !!(this.progress && this.progress.level4Unlocked);
    var l5Unlocked = !!(this.progress && this.progress.level5Unlocked);
    if (!l2Unlocked && this.selectedLevel === 2) this.selectedLevel = 1;
    if (!l3Unlocked && this.selectedLevel === 3) this.selectedLevel = l2Unlocked ? 2 : 1;
    if (!l4Unlocked && this.selectedLevel === 4) this.selectedLevel = l3Unlocked ? 3 : (l2Unlocked ? 2 : 1);
    if (!l5Unlocked && this.selectedLevel === 5) this.selectedLevel = l4Unlocked ? 4 : 1;
    if (this.elBtnSelectL1) {
      this.elBtnSelectL1.classList.toggle('active', this.selectedLevel === 1);
      this.elBtnSelectL1.setAttribute('aria-pressed', String(this.selectedLevel === 1));
    }
    if (this.elBtnSelectL2) {
      this.elBtnSelectL2.classList.toggle('locked', !l2Unlocked);
      this.elBtnSelectL2.classList.toggle('active', l2Unlocked && this.selectedLevel === 2);
      this.elBtnSelectL2.setAttribute('aria-pressed', String(l2Unlocked && this.selectedLevel === 2));
      this.elBtnSelectL2.setAttribute('aria-disabled', String(!l2Unlocked));
    }
    if (this.elBtnSelectL3) {
      this.elBtnSelectL3.classList.toggle('locked', !l3Unlocked);
      this.elBtnSelectL3.classList.toggle('active', l3Unlocked && this.selectedLevel === 3);
      this.elBtnSelectL3.setAttribute('aria-pressed', String(l3Unlocked && this.selectedLevel === 3));
      this.elBtnSelectL3.setAttribute('aria-disabled', String(!l3Unlocked));
    }
    if (this.elBtnSelectL4) {
      this.elBtnSelectL4.classList.toggle('locked', !l4Unlocked);
      this.elBtnSelectL4.classList.toggle('active', l4Unlocked && this.selectedLevel === 4);
      this.elBtnSelectL4.setAttribute('aria-pressed', String(l4Unlocked && this.selectedLevel === 4));
      this.elBtnSelectL4.setAttribute('aria-disabled', String(!l4Unlocked));
    }
    if (this.elBtnSelectL5) {
      this.elBtnSelectL5.classList.toggle('locked', !l5Unlocked);
      this.elBtnSelectL5.classList.toggle('active', l5Unlocked && this.selectedLevel === 5);
      this.elBtnSelectL5.setAttribute('aria-pressed', String(l5Unlocked && this.selectedLevel === 5));
      this.elBtnSelectL5.setAttribute('aria-disabled', String(!l5Unlocked));
    }
    if (this.elIconL2Lock) this.elIconL2Lock.classList.toggle('hidden', l2Unlocked);
    if (this.elIconL3Lock) this.elIconL3Lock.classList.toggle('hidden', l3Unlocked);
    if (this.elIconL4Lock) this.elIconL4Lock.classList.toggle('hidden', l4Unlocked);
    if (this.elIconL5Lock) this.elIconL5Lock.classList.toggle('hidden', l5Unlocked);
    if (this.elL2ChipStatus) this.elL2ChipStatus.textContent = l2Unlocked ? 'Windy Valley' : 'Locked';
    if (this.elL3ChipStatus) this.elL3ChipStatus.textContent = l3Unlocked ? 'Crystal Cave' : 'Locked';
    if (this.elL4ChipStatus) this.elL4ChipStatus.textContent = l4Unlocked ? 'Storm Kingdom' : 'Locked';
    if (this.elL5ChipStatus) this.elL5ChipStatus.textContent = l5Unlocked ? 'Sky Temple' : 'Locked';
  };

  GameApp.prototype.selectLevel = function (lvl) {
    if (lvl === 2 && !this.progress.level2Unlocked) { this._showLockHint(2); return false; }
    if (lvl === 3 && !this.progress.level3Unlocked) { this._showLockHint(3); return false; }
    if (lvl === 4 && !this.progress.level4Unlocked) { this._showLockHint(4); return false; }
    if (lvl === 5 && !this.progress.level5Unlocked) { this._showLockHint(5); return false; }
    this.selectedLevel = (lvl >= 2 && lvl <= 5) ? lvl : 1;
    if (this.elLockHint) this.elLockHint.classList.add('hidden');
    this._syncLevelSelectorUI();
    return true;
  };

  GameApp.prototype._showLockHint = function (targetLvl) {
    var chip =
      targetLvl === 5 ? this.elBtnSelectL5 :
      targetLvl === 4 ? this.elBtnSelectL4 :
      targetLvl === 3 ? this.elBtnSelectL3 :
      this.elBtnSelectL2;
    if (chip) {
      chip.classList.remove('shake');
      void chip.offsetWidth;
      chip.classList.add('shake');
    }
    if (this.elLockHint) {
      this.elLockHint.textContent =
        targetLvl === 5 ? 'Complete Level 4 to unlock Level 5!' :
        targetLvl === 4 ? 'Complete Level 3 to unlock Level 4!' :
        targetLvl === 3 ? 'Complete Level 2 to unlock Level 3!' :
        'Complete Level 1 to unlock Level 2!';
      this.elLockHint.classList.remove('hidden');
      if (this.lockHintTimer) global.clearTimeout(this.lockHintTimer);
      var self = this;
      this.lockHintTimer = global.setTimeout(function () {
        self.elLockHint.classList.add('hidden');
      }, 3200);
    }
  };

  GameApp.prototype._spawnVictoryConfetti = function () {
    if (!this.elVictoryFx) return;
    this.elVictoryFx.innerHTML = '';
    var colors = ['#ffe066', '#7ef7e8', '#ff82d0', '#b89eff', '#ffffff', '#62e8ff'];
    var count = this.currentLevel >= 5 ? 80 : this.currentLevel >= 4 ? 56 : this.currentLevel >= 3 ? 44 : 34;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i += 1) {
      var piece = document.createElement('span');
      piece.className = 'confetti-piece' + (i % 3 === 0 ? ' star' : '');
      piece.style.left = Math.round(Math.random() * 100) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = (2.4 + Math.random() * 2.2).toFixed(2) + 's';
      piece.style.animationDelay = (Math.random() * 0.65).toFixed(2) + 's';
      frag.appendChild(piece);
    }
    this.elVictoryFx.appendChild(frag);
  };

  GameApp.prototype._clearVictoryConfetti = function () {
    if (this.elVictoryFx) {
      this.elVictoryFx.innerHTML = '';
    }
  };

  GameApp.prototype._clearTimers = function () {
    if (this.hintTimer) {
      global.clearTimeout(this.hintTimer);
      this.hintTimer = null;
    }
    if (this.portalBannerTimer) {
      global.clearTimeout(this.portalBannerTimer);
      this.portalBannerTimer = null;
    }
    if (this.lockHintTimer) {
      global.clearTimeout(this.lockHintTimer);
      this.lockHintTimer = null;
    }
  };

  GameApp.prototype._getActiveThemeKey = function () {
    // Use level-specific visuals cleanly without overwriting the user's saved Settings theme
    if (
      this.mode === 'intro' || this.mode === 'playing' || this.mode === 'paused' || this.mode === 'gameover' || this.mode === 'complete'
    ) {
      if (this.currentLevel === 2) return 'valley';
      if (this.currentLevel === 3) return 'crystal';
      if (this.currentLevel === 4) return 'storm';
      if (this.currentLevel === 5) return 'temple';
    }
    return this.settings.sky;
  };

  GameApp.prototype.showLevel2Intro = function () {
    if (!this.progress.level2Unlocked) {
      this._showLockHint();
      return false;
    }
    this._clearInputs();
    this._clearTimers();
    this.currentLevel = 2;
    this.selectedLevel = 2;
    this.mode = 'intro';
    this.openModal = 'level2-intro';
    this._hideAllModals();
    this.elMenu.classList.add('hidden');
    this.elHud.classList.add('hidden');
    this.elHint.classList.add('hidden');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();
    if (this.elModalL2Intro) this.elModalL2Intro.classList.remove('hidden');
    return true;
  };

  GameApp.prototype.showLevel3Intro = function () {
    if (!this.progress.level3Unlocked) {
      this._showLockHint(3);
      return false;
    }
    this._clearInputs();
    this._clearTimers();
    this._clearVictoryConfetti();
    this.currentLevel = 3;
    this.selectedLevel = 3;
    this.mode = 'intro';
    this.openModal = 'level3-intro';
    this._hideAllModals();
    this.elMenu.classList.add('hidden');
    this.elHud.classList.add('hidden');
    this.elHint.classList.add('hidden');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();
    if (this.elModalL3Intro) this.elModalL3Intro.classList.remove('hidden');
    return true;
  };

  GameApp.prototype.showLevel4Intro = function () {
    if (!this.progress.level4Unlocked) {
      this._showLockHint(4);
      return false;
    }
    this._clearInputs();
    this._clearTimers();
    this._clearVictoryConfetti();
    this.currentLevel = 4;
    this.selectedLevel = 4;
    this.mode = 'intro';
    this.openModal = 'level4-intro';
    this._hideAllModals();
    this.elMenu.classList.add('hidden');
    this.elHud.classList.add('hidden');
    this.elHint.classList.add('hidden');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();
    if (this.elModalL4Intro) this.elModalL4Intro.classList.remove('hidden');
    return true;
  };

  GameApp.prototype.showLevel5Intro = function () {
    if (!this.progress.level5Unlocked) {
      this._showLockHint(5);
      return false;
    }
    this._clearInputs();
    this._clearTimers();
    this._clearVictoryConfetti();
    this.currentLevel = 5;
    this.selectedLevel = 5;
    this.mode = 'intro';
    this.openModal = 'level5-intro';
    this._hideAllModals();
    this.elMenu.classList.add('hidden');
    this.elHud.classList.add('hidden');
    this.elHint.classList.add('hidden');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();
    if (this.elModalL5Intro) this.elModalL5Intro.classList.remove('hidden');
    return true;
  };

  GameApp.prototype.triggerLevelComplete = function () {
    this._clearInputs();
    this._clearTimers();
    this.mode = 'complete';
    this.openModal = 'complete';
    this._hideAllModals();
    this.elHint.classList.add('hidden');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this.sound.setAmbienceActive(false);
    this.sound.playVictory();
    this._updateTouchVisibility();

    // Calculate Final Score = star points + remaining lives bonus
    var lifeBonus = this.lives * 50;
    var finalScore = this.score + lifeBonus;
    this.score = finalScore;
    if (this.elScore) this.elScore.textContent = String(finalScore);

    // Always accumulate campaign statistics across all completed levels
    this.progress.totalStarsCollected = (this.progress.totalStarsCollected || 0) + (this.level.collectedStars || 0);
    this.progress.totalCoinsCollected = (this.progress.totalCoinsCollected || 0) + (this.level.collectedCoins || 0);
    this.progress.totalCrystalsCollected = (this.progress.totalCrystalsCollected || 0) + (this.level.collectedCrystals || 0);
    this.progress.totalObstaclesCleared = (this.progress.totalObstaclesCleared || 0) + (this.level.avoidedCount || 0);
    this.progress.totalFlightSeconds = (this.progress.totalFlightSeconds || 0) + Math.round(this.elapsedTime || 0);
    this.progress.totalGuardianDodges = (this.progress.totalGuardianDodges || 0) + (this.level.guardianWavesDodged || 0);

    // Update persistent progression: unlock L2 after L1 ... L5 after L4, and mark Grand Finale won!
    var unlockedMsg = '';
    var isNewBest = false;
    var isGrandFinale = this.currentLevel === 5;
    if (this.currentLevel === 1) {
      if (!this.progress.level2Unlocked) unlockedMsg = 'Level 2: Windy Valley Unlocked!';
      this.progress.level1Completed = true;
      this.progress.level2Unlocked = true;
      if (finalScore > this.progress.bestScoreL1) {
        this.progress.bestScoreL1 = finalScore;
        isNewBest = true;
      }
    } else if (this.currentLevel === 2) {
      if (!this.progress.level3Unlocked) unlockedMsg = 'Level 3: Crystal Cave Unlocked!';
      this.progress.level2Completed = true;
      this.progress.level3Unlocked = true;
      if (finalScore > this.progress.bestScoreL2) {
        this.progress.bestScoreL2 = finalScore;
        isNewBest = true;
      }
    } else if (this.currentLevel === 3) {
      if (!this.progress.level4Unlocked) unlockedMsg = 'Level 4: Storm Kingdom Unlocked!';
      this.progress.level3Completed = true;
      this.progress.level4Unlocked = true;
      if (finalScore > this.progress.bestScoreL3) {
        this.progress.bestScoreL3 = finalScore;
        isNewBest = true;
      }
    } else if (this.currentLevel === 4) {
      if (!this.progress.level5Unlocked) unlockedMsg = 'Level 5: Sky Temple Unlocked!';
      this.progress.level4Completed = true;
      this.progress.level5Unlocked = true;
      if (finalScore > this.progress.bestScoreL4) {
        this.progress.bestScoreL4 = finalScore;
        isNewBest = true;
      }
    } else if (this.currentLevel === 5) {
      this.progress.level5Completed = true;
      this.progress.gamesCompleted = (this.progress.gamesCompleted || 0) + 1;
      unlockedMsg = 'All 5 Realms Mastered! Campaign Complete!';
      if (finalScore > this.progress.bestScoreL5) {
        this.progress.bestScoreL5 = finalScore;
        isNewBest = true;
      }
    }
    cfg.saveProgress(this.progress);
    this._syncLevelSelectorUI();

    if (this.elVictoryPanel) {
      this.elVictoryPanel.classList.toggle('grand-finale', isGrandFinale);
    }
    if (this.elCompleteTitle) {
      this.elCompleteTitle.textContent = isGrandFinale ? 'Grand Victory!' : 'Level Completed!';
    }
    if (this.elCompleteEyebrow) {
      this.elCompleteEyebrow.textContent = isGrandFinale
        ? 'g0437 Flying Carpet \u2022 All 5 Realms Complete'
        : 'Level ' + this.currentLevel + ' \u2022 ' + this.level.levelName;
    }
    if (this.elCompleteLead) {
      this.elCompleteLead.textContent = isGrandFinale
        ? 'You cleared every realm, passed the Golden Gate, earned the Sky Guardian\u2019s blessing, and mastered the skies!'
        : this.level.requiresAllCrystals
          ? 'You gathered all ' + this.level.totalStars + ' stars & ' + this.level.totalCrystals + ' crystals and escaped through the Exit Portal!'
          : 'You gathered all ' + this.level.totalStars + ' glowing stars and soared through the Finish Portal!';
    }
    if (this.elGrandVictorySection) {
      this.elGrandVictorySection.classList.toggle('hidden', !isGrandFinale);
      if (isGrandFinale) {
        var totalBest =
          (this.progress.bestScoreL1 || 0) +
          (this.progress.bestScoreL2 || 0) +
          (this.progress.bestScoreL3 || 0) +
          (this.progress.bestScoreL4 || 0) +
          (this.progress.bestScoreL5 || 0);
        if (this.elGvTotalScore) this.elGvTotalScore.textContent = String(totalBest);
        if (this.elGvBestL1) this.elGvBestL1.textContent = String(this.progress.bestScoreL1 || 0);
        if (this.elGvBestL2) this.elGvBestL2.textContent = String(this.progress.bestScoreL2 || 0);
        if (this.elGvBestL3) this.elGvBestL3.textContent = String(this.progress.bestScoreL3 || 0);
        if (this.elGvBestL4) this.elGvBestL4.textContent = String(this.progress.bestScoreL4 || 0);
        if (this.elGvBestL5) this.elGvBestL5.textContent = String(this.progress.bestScoreL5 || 0);
        if (this.elGvTotalStars) this.elGvTotalStars.textContent = String(this.progress.totalStarsCollected || 0);
        if (this.elGvTotalCoins) this.elGvTotalCoins.textContent = String(this.progress.totalCoinsCollected || 0);
        if (this.elGvTotalCrystals) this.elGvTotalCrystals.textContent = String(this.progress.totalCrystalsCollected || 0);
        if (this.elGvTotalCleared) this.elGvTotalCleared.textContent = String(this.progress.totalObstaclesCleared || 0);
        if (this.elGvTotalDodged) this.elGvTotalDodged.textContent = String(this.progress.totalGuardianDodges || 0);
        if (this.elGvGamesWon) this.elGvGamesWon.textContent = String(this.progress.gamesCompleted || 0);
      }
    }
    if (this.elBtnPlayAgain) {
      this.elBtnPlayAgain.textContent = isGrandFinale ? 'Replay Sky Temple' : 'Play Again';
    }
    if (this.elWinScore) this.elWinScore.textContent = String(finalScore);
    if (this.elWinBestBadge) this.elWinBestBadge.classList.toggle('hidden', !isNewBest);
    if (this.elWinStars) this.elWinStars.textContent = this.level.collectedStars + ' / ' + this.level.totalStars;
    if (this.elWinCoinsBox) {
      this.elWinCoinsBox.classList.toggle('hidden', this.level.totalCoins <= 0);
    }
    if (this.elWinCoins) {
      this.elWinCoins.textContent = this.level.collectedCoins + ' / ' + this.level.totalCoins;
    }
    if (this.elWinCrystalsBox) {
      this.elWinCrystalsBox.classList.toggle('hidden', this.level.totalCrystals <= 0);
    }
    if (this.elWinCrystals) {
      this.elWinCrystals.textContent = this.level.collectedCrystals + ' / ' + this.level.totalCrystals;
    }
    if (this.elWinLives) this.elWinLives.textContent = this.lives + ' / ' + this.maxLives;
    if (this.elWinBonus) this.elWinBonus.textContent = '+' + lifeBonus;
    if (this.elWinTime) this.elWinTime.textContent = Math.round(this.elapsedTime) + 's';
    if (this.elWinUnlockNote) {
      this.elWinUnlockNote.textContent = unlockedMsg;
      this.elWinUnlockNote.classList.toggle('hidden', !unlockedMsg);
    }
    if (this.elBtnNextLevel) {
      var hasNext = this.currentLevel >= 1 && this.currentLevel <= 4;
      this.elBtnNextLevel.classList.toggle('hidden', !hasNext);
      this.elBtnNextLevel.textContent =
        this.currentLevel === 1 ? 'Next Level: Windy Valley' :
        this.currentLevel === 2 ? 'Next Level: Crystal Cave' :
        this.currentLevel === 3 ? 'Next Level: Storm Kingdom' :
        'Next Level: Sky Temple';
    }
    this._spawnVictoryConfetti();
    if (this.elModalComplete) this.elModalComplete.classList.remove('hidden');
  };

  GameApp.prototype.triggerGameOver = function () {
    this._clearInputs();
    this._clearTimers();
    this.mode = 'gameover';
    this.openModal = 'gameover';
    this._hideAllModals();
    this.elHint.classList.add('hidden');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();

    if (this.elGoEyebrow) {
      this.elGoEyebrow.textContent = 'Level ' + this.currentLevel + ' \u2022 ' + this.level.levelName;
    }
    if (this.elGoAvoided) this.elGoAvoided.textContent = String(this.level.avoidedCount);
    if (this.elGoDistance) this.elGoDistance.textContent = Math.round(this.level.distance / 18) + ' m';
    if (this.elGoTime) this.elGoTime.textContent = Math.round(this.elapsedTime) + 's';
    if (this.elModalGameOver) this.elModalGameOver.classList.remove('hidden');
  };

  GameApp.prototype.startFlight = function (requestedLevel) {
    var targetLevel = (requestedLevel >= 2 && requestedLevel <= 5) ? requestedLevel : 1;
    // Strictly enforce sequential level unlock guards
    if (targetLevel === 2 && !this.progress.level2Unlocked) { this._showLockHint(2); return false; }
    if (targetLevel === 3 && !this.progress.level3Unlocked) { this._showLockHint(3); return false; }
    if (targetLevel === 4 && !this.progress.level4Unlocked) { this._showLockHint(4); return false; }
    if (targetLevel === 5 && !this.progress.level5Unlocked) { this._showLockHint(5); return false; }

    this._clearInputs();
    this._clearTimers();
    this._clearVictoryConfetti();
    this.currentLevel = targetLevel;
    this.selectedLevel = targetLevel;
    this.mode = 'playing';
    this.openModal = null;
    this.lives = this.maxLives;
    this.score = 0;
    this.elapsedTime = 0;
    this.shakeTimer = 0;
    this.hitFlashTimer = 0;
    this.activeWind = { x: 0, y: 0, dir: 'calm', label: 'Calm', strength: 0, active: false };
    if (this.elHitFlash) this.elHitFlash.classList.remove('active');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    if (this.elLivesPill) this.elLivesPill.classList.remove('damage-pulse');
    if (this.elScorePill) this.elScorePill.classList.remove('score-pulse');
    if (this.elProgressPill) this.elProgressPill.classList.remove('score-pulse');
    if (this.elWindPill) {
      this.elWindPill.classList.toggle('hidden', this.currentLevel !== 2 && this.currentLevel !== 4 && this.currentLevel !== 5);
    }
    if (this.elStagePill) {
      this.elStagePill.classList.toggle('hidden', this.currentLevel !== 5);
    }
    if (this.elCoinsPill) this.elCoinsPill.classList.toggle('hidden', this.currentLevel < 2);
    if (this.elCrystalsPill) this.elCrystalsPill.classList.toggle('hidden', this.currentLevel < 3);
    if (this.elPuzzlePill) this.elPuzzlePill.classList.toggle('hidden', this.currentLevel !== 4 && this.currentLevel !== 5);
    this._hideAllModals();
    this.elMenu.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this._updateLivesUI(false);

    var insets = this._getPlayableInsets();
    this.level.reset(this.viewWidth, this.viewHeight, insets, this.currentLevel);
    if (this.elLevelText) {
      this.elLevelText.textContent = this.currentLevel + ' \u2022 ' + this.level.levelName;
    }
    this._updateScoreAndProgressUI(false);
    this._updateCoinsUI(false);
    this._updateCrystalsUI(false);
    this._updatePuzzleUI();
    this._syncLevelSelectorUI();
    this.carpet.resetPosition(Math.max(120, this.viewWidth * 0.24), this.viewHeight * 0.5);
    this.carpet.setLimitedMagicMode(this.currentLevel === 4);
    this._updateEnergyUI();
    this._updateMagicUI();
    this._updateWindUI();
    this._updateStageUI();
    this.sound.setAmbienceActive(true);
    this._updateTouchVisibility();

    if (!this.isTouchDevice && this.settings.touch !== 'on') {
      this.elHint.innerHTML = this.currentLevel === 5
        ? '<strong>4-Stage Course:</strong> Watch Wind, Gates, Barriers &amp; Lightning &bull; Collect <strong>12 Stars</strong> &amp; <strong>6 Crystals</strong>!'
        : 'Collect <strong>' + this.level.totalStars + ' Glowing Stars</strong> &bull; Dodge Obstacles &bull; Enter the <strong>Finish Portal</strong>';
      this.elHint.classList.remove('hidden');
      var self = this;
      this.hintTimer = global.setTimeout(function () {
        self.elHint.classList.add('hidden');
      }, 6000);
    } else {
      this.elHint.classList.add('hidden');
    }
    return true;
  };

  GameApp.prototype.pauseFlight = function () {
    if (this.mode !== 'playing') return;
    this._clearInputs();
    this.mode = 'paused';
    this.openModal = 'pause';
    this._hideAllModals();
    this.elModalPause.classList.remove('hidden');
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();
  };

  GameApp.prototype.resumeFlight = function () {
    this._clearInputs();
    this.mode = 'playing';
    this.openModal = null;
    this._hideAllModals();
    this.sound.setAmbienceActive(true);
    this._updateTouchVisibility();
    this.lastFrameTime = global.performance ? global.performance.now() : Date.now();
  };

  GameApp.prototype.returnToMenu = function () {
    this._clearInputs();
    this._clearTimers();
    this._clearVictoryConfetti();
    this.mode = 'menu';
    this.openModal = null;
    this.shakeTimer = 0;
    this.hitFlashTimer = 0;
    if (this.elHitFlash) this.elHitFlash.classList.remove('active');
    if (this.elPortalBanner) this.elPortalBanner.classList.add('hidden');
    this._hideAllModals();
    this.elHud.classList.add('hidden');
    this.elHint.classList.add('hidden');
    this.elMenu.classList.remove('hidden');
    this._syncLevelSelectorUI();
    this.sound.setAmbienceActive(false);
    this._updateTouchVisibility();
  };

  GameApp.prototype.showModal = function (name) {
    this._hideAllModals();
    this.openModal = name;
    if (name === 'instructions') {
      this.elModalInstructions.classList.remove('hidden');
    } else if (name === 'settings') {
      this.elModalSettings.classList.remove('hidden');
    } else if (name === 'pause') {
      this.elModalPause.classList.remove('hidden');
    } else if (name === 'gameover' && this.elModalGameOver) {
      this.elModalGameOver.classList.remove('hidden');
    } else if (name === 'complete' && this.elModalComplete) {
      this.elModalComplete.classList.remove('hidden');
    } else if (name === 'level2-intro' && this.elModalL2Intro) {
      this.elModalL2Intro.classList.remove('hidden');
    } else if (name === 'level3-intro' && this.elModalL3Intro) {
      this.elModalL3Intro.classList.remove('hidden');
    } else if (name === 'level4-intro' && this.elModalL4Intro) {
      this.elModalL4Intro.classList.remove('hidden');
    } else if (name === 'level5-intro' && this.elModalL5Intro) {
      this.elModalL5Intro.classList.remove('hidden');
    }
  };

  GameApp.prototype.closeSubModal = function () {
    this._hideAllModals();
    if (this.mode === 'paused') {
      this.openModal = 'pause';
      this.elModalPause.classList.remove('hidden');
    } else {
      this.openModal = null;
    }
  };

  GameApp.prototype._hideAllModals = function () {
    this.elModalPause.classList.add('hidden');
    this.elModalInstructions.classList.add('hidden');
    this.elModalSettings.classList.add('hidden');
    if (this.elModalGameOver) this.elModalGameOver.classList.add('hidden');
    if (this.elModalComplete) this.elModalComplete.classList.add('hidden');
    if (this.elModalL2Intro) this.elModalL2Intro.classList.add('hidden');
    if (this.elModalL3Intro) this.elModalL3Intro.classList.add('hidden');
    if (this.elModalL4Intro) this.elModalL4Intro.classList.add('hidden');
    if (this.elModalL5Intro) this.elModalL5Intro.classList.add('hidden');
  };

  GameApp.prototype._resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var width = Math.max(320, Math.round(rect.width || global.innerWidth || 1280));
    var height = Math.max(240, Math.round(rect.height || global.innerHeight || 720));
    var quality = cfg.QUALITY_PRESETS[this.settings.quality] || cfg.QUALITY_PRESETS.high;
    var dpr = Math.min(global.devicePixelRatio || 1, quality.maxDpr);

    this.viewWidth = width;
    this.viewHeight = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.world.resize(width, height);
    if (this.level) {
      this.level.resize(width, height, this._getPlayableInsets());
    }
    // Keep carpet inside updated viewport bounds immediately after resize/orientation change
    if (this.mode === 'playing') {
      var safe = this.carpet.getSafeBounds({
        width: width,
        height: height,
        insets: this._getPlayableInsets()
      });
      this.carpet.x = Math.max(safe.left, Math.min(safe.right, this.carpet.x));
      this.carpet.y = Math.max(safe.top, Math.min(safe.bottom, this.carpet.y));
    }
  };

  GameApp.prototype._updateStageUI = function () {
    if (!this.elStagePill || !this.elStage) return;
    if (this.currentLevel !== 5 || !this.level) {
      this.elStagePill.classList.add('hidden');
      return;
    }
    this.elStagePill.classList.remove('hidden');
    var st = this.level.getStageInfo();
    this.elStage.textContent = st.number + ' / ' + st.total;
  };

  GameApp.prototype._updateWindUI = function () {
    if (!this.elWindPill) return;
    if (this.currentLevel !== 2 && this.currentLevel !== 4 && this.currentLevel !== 5) {
      this.elWindPill.classList.add('hidden');
      return;
    }
    this.elWindPill.classList.remove('hidden');
    var w = this.activeWind || { dir: 'calm', label: 'Calm', strength: 0, active: false };

    this.elWindPill.classList.remove('wind-up', 'wind-down', 'wind-left', 'wind-right');
    if (w.active && w.dir !== 'calm') {
      this.elWindPill.classList.add('wind-' + w.dir);
      var angleDeg = w.dir === 'up' ? -90 : w.dir === 'down' ? 90 : w.dir === 'left' ? 180 : 0;
      if (this.elWindArrow) {
        this.elWindArrow.classList.remove('hidden');
        this.elWindArrow.style.transform = 'rotate(' + angleDeg + 'deg)';
      }
      if (this.elWindCalmDot) this.elWindCalmDot.classList.add('hidden');
      if (this.elWindLabel) this.elWindLabel.textContent = w.label;
      if (this.elWindStrengthFill) {
        this.elWindStrengthFill.style.width = Math.round(Math.max(12, w.strength * 100)) + '%';
      }
    } else {
      if (this.elWindArrow) this.elWindArrow.classList.add('hidden');
      if (this.elWindCalmDot) this.elWindCalmDot.classList.remove('hidden');
      if (this.elWindLabel) this.elWindLabel.textContent = 'Calm';
      if (this.elWindStrengthFill) this.elWindStrengthFill.style.width = '0%';
    }
  };

  GameApp.prototype._updateHud = function () {
    if (this.mode !== 'playing') return;
    var safe = this.carpet.lastBounds;
    var spanY = Math.max(1, safe.bottom - safe.top);
    var altRatio = 1 - Math.max(0, Math.min(1, (this.carpet.y - safe.top) / spanY));
    var altitude = Math.round(180 + altRatio * 680);
    var baseKnots = 12 + this.carpet.boostAmount * 14 + Math.hypot(this.carpet.vx + this.carpet.windVx, this.carpet.vy + this.carpet.windVy) * 0.04;
    this.elAltitude.textContent = altitude + ' m';
    this.elSpeed.textContent = Math.round(baseKnots) + ' kt';
    if (this.elAvoided) {
      this.elAvoided.textContent = String(this.level.avoidedCount);
    }
    if (this.elHeading) {
      this.elHeading.textContent = this.carpet.getDirectionLabel();
    }
    this._updateEnergyUI();
    this._updateMagicUI();
    this._updateWindUI();
    this._updateStageUI();
    this._updatePuzzleUI();
  };

  GameApp.prototype._loop = function (now) {
    var self = this;
    var dt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    if (!isFinite(dt) || dt < 0) dt = 0.016;
    if (dt > 0.05) dt = 0.05;

    var theme = cfg.SKY_THEMES[this._getActiveThemeKey()] || cfg.SKY_THEMES.garden;
    var carpetStyle = cfg.CARPET_STYLES[this.settings.carpet] || cfg.CARPET_STYLES.royal;
    var quality = cfg.QUALITY_PRESETS[this.settings.quality] || cfg.QUALITY_PRESETS.high;

    if (this.mode !== 'paused') {
      // Subtle responsive parallax speed matching left/right flight direction
      var horizFactor = this.mode === 'playing' ? Math.max(-0.28, Math.min(0.45, this.carpet.vx / 700)) : 0;
      var speedFactor =
        this.mode === 'playing' ? Math.max(0.55, (this.currentLevel === 2 ? 1.28 : 1.15) + horizFactor + this.carpet.boostAmount * 1.15) :
        (this.mode === 'gameover' || this.mode === 'complete') ? 0.25 :
        this.mode === 'intro' ? 1.0 : 0.72;
      this.world.update(dt, speedFactor);

      if (this.mode === 'playing') {
        this.elapsedTime += dt;
        this.level._lastCarpetY = this.carpet.y;
        this.level.update(dt, speedFactor, this.carpet.x);
        if (this.currentLevel === 5 && this.level.guardianJustSpawned && this.elPortalBanner) {
          this.sound.playPortalOpen();
          this.elPortalBanner.innerHTML =
            '<strong>Sky Guardian Awakens!</strong> Dodge <strong>' + this.level.guardianTotalWaves + ' Energy Waves</strong> to unlock the exit!';
          this.elPortalBanner.classList.remove('hidden');
          if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
          var selfGSp = this;
          this.portalBannerTimer = global.setTimeout(function () {
            selfGSp.elPortalBanner.classList.add('hidden');
          }, 4500);
          this._updatePuzzleUI();
        }
        if (this.currentLevel === 5 && this.level.guardianWaveDodgedNow > 0) {
          this.score += this.level.guardianWaveDodgedNow * this.level.guardianWavePoints;
          this.sound.playCoin();
          this._updateScoreAndProgressUI(false);
          this._updatePuzzleUI();
        }
        if (this.currentLevel === 5 && this.level.guardianDefeatedNow) {
          this.score += this.level.guardianVictoryBonus;
          this.sound.playCrystalBonus();
          this.sound.playPortalOpen();
          this._updateScoreAndProgressUI(true);
          this._updatePuzzleUI();
          this.shakeTimer = 0.25;
          if (this.elPortalBanner) {
            this.elPortalBanner.innerHTML =
              '<strong>Guardian Blessed You! +' + this.level.guardianVictoryBonus + '</strong> &mdash; Enter the <strong>Temple Portal</strong>!';
            this.elPortalBanner.classList.remove('hidden');
            if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
            var selfGV = this;
            this.portalBannerTimer = global.setTimeout(function () {
              selfGV.elPortalBanner.classList.add('hidden');
            }, 5200);
          }
        }
        if (this.currentLevel === 5 && this.level.goldenGateClearedNow) {
          this.score += this.level.goldenGateClearPoints;
          this.sound.playGateOpen();
          this._updateScoreAndProgressUI(true);
          this._updatePuzzleUI();
          if (this.elPortalBanner) {
            this.elPortalBanner.innerHTML = this.level.portalOpened
              ? '<strong>Golden Gate Cleared!</strong> Fly into the <strong>Temple Portal</strong>!'
              : '<strong>Golden Gate Cleared!</strong> (+' + this.level.goldenGateClearPoints + ' pts)';
            this.elPortalBanner.classList.remove('hidden');
            if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
            var selfClr = this;
            this.portalBannerTimer = global.setTimeout(function () {
              selfClr.elPortalBanner.classList.add('hidden');
            }, 4200);
          }
        } else if (this.currentLevel === 5 && this.level.gateTimerExpired) {
          this.sound.playLocked();
          this._updatePuzzleUI();
          if (this.elPortalBanner) {
            this.elPortalBanner.innerHTML = '<strong>Gate Closed!</strong> Re-light all 3 switches to reopen!';
            this.elPortalBanner.classList.remove('hidden');
            if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
            var selfExp = this;
            this.portalBannerTimer = global.setTimeout(function () {
              selfExp.elPortalBanner.classList.add('hidden');
            }, 3800);
          }
        }
        if (this.currentLevel === 5 && this.level.stageTransition && this.elPortalBanner && !this.level.portalOpened) {
          var stInfo = this.level.getStageInfo();
          this.sound.playGateOpen();
          this.elPortalBanner.innerHTML =
            '<strong>Stage ' + stInfo.number + ' / ' + stInfo.total + ':</strong> ' + stInfo.name;
          this.elPortalBanner.classList.remove('hidden');
          if (this.portalBannerTimer) global.clearTimeout(this.portalBannerTimer);
          var selfSt = this;
          this.portalBannerTimer = global.setTimeout(function () {
            selfSt.elPortalBanner.classList.add('hidden');
          }, 3400);
        }
      }

      // Sample smooth Wind Zone force in Levels 2, 4 & 5 (returns calm 0,0 in Levels 1 & 3)
      if (this.mode === 'playing' && (this.currentLevel === 2 || this.currentLevel === 4 || this.currentLevel === 5)) {
        this.activeWind = this.level.getWindForceAt(this.carpet.x, this.carpet.y);
      } else {
        this.activeWind = { x: 0, y: 0, dir: 'calm', label: 'Calm', strength: 0, active: false };
      }

      // Gentle swaying ambient valley breeze outside intense zones (kept mild so controls stay effortless)
      if (this.mode === 'playing' && this.currentLevel === 2 && !this.activeWind.active) {
        var breezeY = Math.sin(this.world.time * 1.45) * 14;
        this.carpet.y += breezeY * dt;
      }

      this.carpet.update(
        dt,
        {
          width: this.viewWidth,
          height: this.viewHeight,
          insets: this.mode === 'playing' ? this._getPlayableInsets() : null
        },
        this.input,
        this.mode === 'intro' ? 'menu' : (this.mode === 'gameover' || this.mode === 'complete') ? 'paused' : this.mode,
        this.settings.sensitivity,
        quality,
        carpetStyle,
        this.activeWind
      );

      // Switches, stars, coins & crystals + Finish Portal checks
      if (this.mode === 'playing') {
        var hitbox = this.carpet.getHitbox();
        var swResult = this.level.checkSwitchActivation(hitbox, this.world.time);
        if (swResult.activated.length > 0 || swResult.openedGates.length > 0) {
          this.handleSwitchesAndGates(swResult);
        }
        var pickedCrystals = this.level.checkCrystalCollection(hitbox, this.world.time);
        if (pickedCrystals.items.length > 0) {
          this.handleCrystalsCollected(pickedCrystals);
        }
        var pickedOrbs = this.level.checkEnergyOrbCollection(hitbox, this.world.time);
        if (pickedOrbs.items.length > 0) {
          this.handleEnergyOrbsCollected(pickedOrbs);
        }
        var pickedCoins = this.level.checkCoinCollection(hitbox, this.world.time);
        if (pickedCoins.length > 0) {
          this.handleCoinsCollected(pickedCoins);
        }
        var picked = this.level.checkStarCollection(hitbox, this.world.time);
        if (picked.length > 0) {
          this.handleStarsCollected(picked);
        }
        if (this.level.checkPortalEntry(hitbox)) {
          this.triggerLevelComplete();
        }
      }

      // Collision check against obstacles, locked gates & active Level 4 lightning strikes
      if (this.mode === 'playing' && !this.carpet.isInvulnerable()) {
        var checkHb = this.carpet.getHitbox();
        var hitObs = this.level.checkCollision(checkHb);
        if (!hitObs) {
          hitObs = this.level.checkLockedGateCollision(checkHb);
        }
        if (!hitObs) {
          hitObs = this.level.checkLightningCollision(checkHb);
        }
        if (!hitObs) {
          hitObs = this.level.checkGuardianWaveCollision(checkHb);
        }
        if (hitObs) {
          this.handleObstacleHit(hitObs);
        }
      }

      this._updateHud();
    }

    // Update screen shake & red damage flash timers
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      if (this.hitFlashTimer <= 0 && this.elHitFlash) {
        this.elHitFlash.classList.remove('active');
      }
    }

    // Draw scene with subtle collision shake
    this.ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);
    this.ctx.save();
    if (this.shakeTimer > 0) {
      var mag = 7 * (this.shakeTimer / 0.36);
      this.ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }
    this.world.drawBackground(this.ctx, theme, quality);
    if (this.mode === 'playing' || this.mode === 'paused' || this.mode === 'gameover' || this.mode === 'complete') {
      this.level.draw(this.ctx, this.world.time);
    }
    this.carpet.draw(this.ctx, carpetStyle);
    this.world.drawForeground(this.ctx, theme, quality);
    this.ctx.restore();

    this.rafId = global.requestAnimationFrame(function (ts) {
      self._loop(ts);
    });
  };

  function init() {
    if (!global.G0437.app) {
      global.G0437.app = new GameApp();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
