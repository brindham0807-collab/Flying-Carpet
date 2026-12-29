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
    this.sound = new G.SoundEngine();
    this.sound.setPreferences(this.settings.sound, this.settings.ambience);

    this.mode = 'menu'; // 'menu' | 'playing' | 'paused'
    this.openModal = null; // null | 'instructions' | 'settings' | 'pause'
    this.viewWidth = global.innerWidth || 1280;
    this.viewHeight = global.innerHeight || 720;

    this.world = new G.World(this.viewWidth, this.viewHeight);
    this.carpet = new G.FlyingCarpet(this.viewWidth * 0.27, this.viewHeight * 0.52);

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false,
      boost: false,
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
    this.elHud = document.getElementById('hud');
    this.elAltitude = document.getElementById('hud-altitude');
    this.elSpeed = document.getElementById('hud-speed');
    this.elHint = document.getElementById('flight-hint');
    this.elTouchControls = document.getElementById('touch-controls');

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

    // Main menu buttons
    this._onClick('btn-start', function () {
      self.sound.playStart();
      self.startFlight();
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

    // Pause modal buttons
    this._onClick('btn-resume', function () {
      self.sound.playClick();
      self.resumeFlight();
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

    // Visibility change safety (avoid huge delta jumps & mute smoothly)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        self._clearInputs();
        self.sound.setAmbienceActive(false);
      } else {
        self.lastFrameTime = global.performance ? global.performance.now() : Date.now();
        self.sound.setAmbienceActive(self.mode === 'playing');
      }
    });

    // Canvas pointer drag steering (mouse or touch)
    this.canvas.addEventListener('pointerdown', function (e) {
      if (self.mode !== 'playing') return;
      self.sound.unlock();
      self.input.pointerActive = true;
      self.input.pointerId = e.pointerId;
      self.input.pointerX = e.clientX;
      self.input.pointerY = e.clientY;
    });
    global.addEventListener('pointermove', function (e) {
      if (!self.input.pointerActive || e.pointerId !== self.input.pointerId) return;
      self.input.pointerX = e.clientX;
      self.input.pointerY = e.clientY;
    });
    var endPointer = function (e) {
      if (e.pointerId === self.input.pointerId) {
        self.input.pointerActive = false;
        self.input.pointerId = null;
      }
    };
    global.addEventListener('pointerup', endPointer);
    global.addEventListener('pointercancel', endPointer);

    // Mobile on-screen controls
    this._bindTouchButton('touch-up', 'up');
    this._bindTouchButton('touch-down', 'down');
    this._bindTouchButton('touch-left', 'left');
    this._bindTouchButton('touch-right', 'right');
    this._bindTouchButton('touch-boost', 'boost', function () {
      self.sound.playBoost();
    });
  };

  GameApp.prototype._onClick = function (id, handler) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', handler);
    }
  };

  GameApp.prototype._bindTouchButton = function (id, field, onPress) {
    var el = document.getElementById(id);
    if (!el) return;
    var self = this;

    var activate = function (e) {
      e.preventDefault();
      e.stopPropagation();
      self.sound.unlock();
      self.input[field] = true;
      el.classList.add('active');
      if (onPress) onPress();
    };
    var deactivate = function (e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      self.input[field] = false;
      el.classList.remove('active');
    };

    el.addEventListener('pointerdown', activate);
    el.addEventListener('pointerup', deactivate);
    el.addEventListener('pointercancel', deactivate);
    el.addEventListener('pointerleave', deactivate);
  };

  GameApp.prototype._handleKey = function (e, isDown) {
    var code = e.code || '';
    var key = (e.key || '').toLowerCase();

    if (isDown && (code === 'Escape' || key === 'escape')) {
      if (this.openModal === 'instructions' || this.openModal === 'settings') {
        this.sound.playClick();
        this.closeSubModal();
      } else if (this.mode === 'playing') {
        this.sound.playClick();
        this.pauseFlight();
      } else if (this.mode === 'paused') {
        this.sound.playClick();
        this.resumeFlight();
      }
      return;
    }

    if (isDown && (code === 'KeyP' || key === 'p') && !this.openModal) {
      if (this.mode === 'playing') {
        this.sound.playClick();
        this.pauseFlight();
      } else if (this.mode === 'paused') {
        this.sound.playClick();
        this.resumeFlight();
      }
      return;
    }

    if (this.mode !== 'playing') return;

    var handled = false;
    if (code === 'ArrowUp' || code === 'KeyW' || key === 'w') {
      this.input.up = isDown;
      handled = true;
    } else if (code === 'ArrowDown' || code === 'KeyS' || key === 's') {
      this.input.down = isDown;
      handled = true;
    } else if (code === 'ArrowLeft' || code === 'KeyA' || key === 'a') {
      this.input.left = isDown;
      handled = true;
    } else if (code === 'ArrowRight' || code === 'KeyD' || key === 'd') {
      this.input.right = isDown;
      handled = true;
    } else if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
      if (isDown && !this.input.boost) {
        this.sound.playBoost();
      }
      this.input.boost = isDown;
      handled = true;
    }

    if (handled) {
      e.preventDefault();
    }
  };

  GameApp.prototype._clearInputs = function () {
    this.input.up = false;
    this.input.down = false;
    this.input.left = false;
    this.input.right = false;
    this.input.boost = false;
    this.input.pointerActive = false;
    this.input.pointerId = null;

    var activeBtns = document.querySelectorAll('.touch-btn.active, .touch-boost.active');
    for (var i = 0; i < activeBtns.length; i += 1) {
      activeBtns[i].classList.remove('active');
    }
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

  GameApp.prototype.startFlight = function () {
    this._clearInputs();
    this.mode = 'playing';
    this.openModal = null;
    this._hideAllModals();
    this.elMenu.classList.add('hidden');
    this.elHud.classList.remove('hidden');
    this.carpet.resetPosition(this.viewWidth * 0.34, this.viewHeight * 0.5);
    this.sound.setAmbienceActive(true);
    this._updateTouchVisibility();

    // Show brief gentle control hint on non-touch screens
    if (!this.isTouchDevice && this.settings.touch !== 'on') {
      this.elHint.classList.remove('hidden');
      if (this.hintTimer) global.clearTimeout(this.hintTimer);
      var self = this;
      this.hintTimer = global.setTimeout(function () {
        self.elHint.classList.add('hidden');
      }, 5500);
    } else {
      this.elHint.classList.add('hidden');
    }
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
    this.mode = 'menu';
    this.openModal = null;
    this._hideAllModals();
    this.elHud.classList.add('hidden');
    this.elHint.classList.add('hidden');
    this.elMenu.classList.remove('hidden');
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
  };

  GameApp.prototype._updateHud = function () {
    if (this.mode !== 'playing') return;
    // Express carpet Y position as charming sky altitude (meters)
    var altRatio = 1 - Math.max(0, Math.min(1, this.carpet.y / Math.max(1, this.viewHeight)));
    var altitude = Math.round(180 + altRatio * 680);
    var baseKnots = 12 + this.carpet.boostAmount * 14 + Math.hypot(this.carpet.vx, this.carpet.vy) * 0.035;
    this.elAltitude.textContent = altitude + ' m';
    this.elSpeed.textContent = Math.round(baseKnots) + ' kt';
  };

  GameApp.prototype._loop = function (now) {
    var self = this;
    var dt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    // Clamp delta to keep physics smooth across tab switches or slow frames
    if (!isFinite(dt) || dt < 0) dt = 0.016;
    if (dt > 0.05) dt = 0.05;

    var theme = cfg.SKY_THEMES[this.settings.sky] || cfg.SKY_THEMES.dawn;
    var carpetStyle = cfg.CARPET_STYLES[this.settings.carpet] || cfg.CARPET_STYLES.royal;
    var quality = cfg.QUALITY_PRESETS[this.settings.quality] || cfg.QUALITY_PRESETS.high;

    // Update world & carpet when not paused
    if (this.mode !== 'paused') {
      var speedFactor = this.mode === 'playing' ? 1.15 + this.carpet.boostAmount * 1.45 : 0.72;
      this.world.update(dt, speedFactor);
      this.carpet.update(
        dt,
        { width: this.viewWidth, height: this.viewHeight },
        this.input,
        this.mode,
        this.settings.sensitivity,
        quality,
        carpetStyle
      );
      this._updateHud();
    }

    // Draw scene
    this.ctx.clearRect(0, 0, this.viewWidth, this.viewHeight);
    this.world.drawBackground(this.ctx, theme, quality);
    this.carpet.draw(this.ctx, carpetStyle);
    this.world.drawForeground(this.ctx, theme, quality);

    this.rafId = global.requestAnimationFrame(function (ts) {
      self._loop(ts);
    });
  };

  // Boot safely once DOM is ready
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
