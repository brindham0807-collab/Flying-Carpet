/* global window */
(function (global) {
  'use strict';

  function SoundEngine() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.enabled = true;
    this.ambienceEnabled = true;
    this.ambienceActive = false;
    this.chordTimer = null;
    this.chordIndex = 0;
    this.lastBoostTime = 0;
  }

  SoundEngine.prototype.unlock = function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return true;
    }
    try {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.35 : 0;
      this.masterGain.connect(this.ctx.destination);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0;
      this.ambienceGain.connect(this.masterGain);
      return true;
    } catch (_err) {
      return false;
    }
  };

  SoundEngine.prototype.setPreferences = function (soundEnabled, ambienceEnabled) {
    this.enabled = !!soundEnabled;
    this.ambienceEnabled = !!ambienceEnabled;
    if (this.ctx && this.masterGain) {
      var now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.35 : 0, now, 0.08);
    }
    this.updateAmbience();
  };

  SoundEngine.prototype.setAmbienceActive = function (active) {
    this.ambienceActive = !!active;
    this.updateAmbience();
  };

  SoundEngine.prototype.updateAmbience = function () {
    var shouldPlay = this.enabled && this.ambienceEnabled && this.ambienceActive && this.ctx;
    if (this.ctx && this.ambienceGain) {
      var now = this.ctx.currentTime;
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setTargetAtTime(shouldPlay ? 0.24 : 0, now, 0.35);
    }
    if (shouldPlay && !this.chordTimer) {
      this._playAmbientChord();
      var self = this;
      this.chordTimer = global.setInterval(function () {
        if (self.enabled && self.ambienceEnabled && self.ambienceActive) {
          self._playAmbientChord();
        }
      }, 4200);
    } else if (!shouldPlay && this.chordTimer) {
      global.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
  };

  SoundEngine.prototype._playAmbientChord = function () {
    if (!this.ctx || !this.ambienceGain || this.ctx.state !== 'running') return;
    // Dreamy Lydian-inspired sky chords
    var chords = [
      [261.63, 329.63, 392.0, 493.88],
      [293.66, 369.99, 440.0, 523.25],
      [220.0, 261.63, 329.63, 392.0],
      [246.94, 329.63, 392.0, 493.88]
    ];
    var notes = chords[this.chordIndex % chords.length];
    this.chordIndex += 1;
    var now = this.ctx.currentTime;

    for (var i = 0; i < notes.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var filter = this.ctx.createBiquadFilter();
      var noteGain = this.ctx.createGain();

      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(notes[i], now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);

      var delay = i * 0.09;
      noteGain.gain.setValueAtTime(0.0001, now + delay);
      noteGain.gain.linearRampToValueAtTime(0.085, now + delay + 1.1);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + delay + 4.3);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.ambienceGain);

      osc.start(now + delay);
      osc.stop(now + delay + 4.45);
    }
  };

  SoundEngine.prototype.playClick = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.075);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  };

  SoundEngine.prototype.playStart = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.07;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[i], t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.48);
    }
  };

  SoundEngine.prototype.playBoost = function () {
    if (!this.enabled || !this.unlock()) return;
    var nowMs = Date.now();
    if (nowMs - this.lastBoostTime < 280) return;
    this.lastBoostTime = nowMs;

    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.22);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  };

  SoundEngine.prototype.playHit = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;

    // Low cushioned thump
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.24);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);

    // Subtle glass-like warning chime
    var chime = this.ctx.createOscillator();
    var chimeGain = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(520, now);
    chime.frequency.exponentialRampToValueAtTime(240, now + 0.18);
    chimeGain.gain.setValueAtTime(0.0001, now);
    chimeGain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    chime.connect(chimeGain);
    chimeGain.connect(this.masterGain);
    chime.start(now);
    chime.stop(now + 0.22);
  };

  SoundEngine.prototype.playGameOver = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var notes = [392.0, 349.23, 293.66, 220.0];
    for (var i = 0; i < notes.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.14;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.58);
    }
  };

  SoundEngine.prototype.playStar = function (collectedCount) {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    // Ascending pentatonic sparkle that rises slightly with each star (1..5)
    var baseFreqs = [587.33, 659.25, 783.99, 880.0, 1046.5];
    var idx = Math.max(0, Math.min(baseFreqs.length - 1, (collectedCount || 1) - 1));
    var f1 = baseFreqs[idx];
    var f2 = f1 * 1.5;

    var tones = [
      { freq: f1, delay: 0, dur: 0.34, vol: 0.18, type: 'triangle' },
      { freq: f2, delay: 0.055, dur: 0.42, vol: 0.14, type: 'sine' },
      { freq: f1 * 2, delay: 0.1, dur: 0.38, vol: 0.09, type: 'sine' }
    ];
    for (var i = 0; i < tones.length; i += 1) {
      var tn = tones[i];
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + tn.delay;
      osc.type = tn.type;
      osc.frequency.setValueAtTime(tn.freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(tn.vol, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + tn.dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + tn.dur + 0.04);
    }
  };

  SoundEngine.prototype.playPortalOpen = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var chord = [392.0, 493.88, 587.33, 783.99, 987.77];
    for (var i = 0; i < chord.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.065;
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(chord[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.0);
    }
  };

  SoundEngine.prototype.playVictory = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < fanfare.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.095;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fanfare[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.76);
    }
  };

  SoundEngine.prototype.playLocked = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  };

  SoundEngine.prototype.playCoin = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var pings = [
      { freq: 987.77, delay: 0, dur: 0.11, vol: 0.15 },
      { freq: 1318.51, delay: 0.055, dur: 0.22, vol: 0.14 }
    ];
    for (var i = 0; i < pings.length; i += 1) {
      var p = pings[i];
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + p.delay;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(p.vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + p.dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + p.dur + 0.03);
    }
  };

  SoundEngine.prototype.playCrystal = function (crystalType) {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var freqMap = {
      blue: [659.25, 987.77, 1318.51],
      purple: [783.99, 1174.66, 1567.98],
      gold: [880.0, 1318.51, 1760.0]
    };
    var notes = freqMap[crystalType] || freqMap.blue;
    for (var i = 0; i < notes.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.04;
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(notes[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.13 - i * 0.02, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.4);
    }
  };

  SoundEngine.prototype.playCrystalBonus = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    for (var i = 0; i < notes.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.055;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    }
  };

  SoundEngine.prototype.playEnergyPickup = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var freqs = [587.33, 880.0, 1174.66];
    for (var i = 0; i < freqs.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.035;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[i], t);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 1.18, t + 0.22);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.32);
    }
  };

  SoundEngine.prototype.playShieldOn = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var freqs = [392.0, 587.33, 783.99];
    for (var i = 0; i < freqs.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[i], t);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 1.12, t + 0.28);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.45);
    }
  };

  SoundEngine.prototype.playShieldBreak = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var freqs = [1174.66, 880.0, 659.25, 1567.98];
    for (var i = 0; i < freqs.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.028;
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freqs[i], t);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.72, t + 0.26);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.34);
    }
  };

  SoundEngine.prototype.playLightningHit = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var freqs = [880, 440, 220];
    for (var i = 0; i < freqs.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.03;
      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i], t);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.35, t + 0.22);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14 - i * 0.03, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.28);
    }
  };

  SoundEngine.prototype.playSwitchOn = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    var notes = [523.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + i * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.46);
    }
  };

  SoundEngine.prototype.playGateOpen = function () {
    if (!this.enabled || !this.unlock()) return;
    var now = this.ctx.currentTime;
    // Deep stone seal release + radiant golden chord
    var bass = this.ctx.createOscillator();
    var bassGain = this.ctx.createGain();
    bass.type = 'triangle';
    bass.frequency.setValueAtTime(160, now);
    bass.frequency.exponentialRampToValueAtTime(92, now + 0.45);
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.2, now + 0.03);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    bass.connect(bassGain);
    bassGain.connect(this.masterGain);
    bass.start(now);
    bass.stop(now + 0.54);

    var chord = [392.0, 493.88, 587.33, 783.99];
    for (var i = 0; i < chord.length; i += 1) {
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      var t = now + 0.08 + i * 0.06;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(chord[i], t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    }
  };

  SoundEngine.prototype.dispose = function () {
    if (this.chordTimer) {
      global.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.ctx && this.ctx.close) {
      this.ctx.close().catch(function () {});
    }
  };

  global.G0437 = global.G0437 || {};
  global.G0437.SoundEngine = SoundEngine;
})(window);
