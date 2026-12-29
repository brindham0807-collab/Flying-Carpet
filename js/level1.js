/* global window */
(function (global) {
  'use strict';

  // Curated Level 1: Sky Garden obstacle course blueprint.
  // Each obstacle stays stationary at its fixed sky altitude (yRatio) as the carpet flies past.
  // Guaranteed fair flight corridors exist around every obstacle on both desktop and mobile!
  var LEVEL1_PATTERN = [
    { gapX: 0, type: 'cloud', yRatio: 0.30, size: 1.0 },
    { gapX: 330, type: 'rock', yRatio: 0.68, size: 1.05 },
    { gapX: 340, type: 'island', yRatio: 0.38, size: 0.96 },
    { gapX: 370, type: 'cloud', yRatio: 0.74, size: 1.08 },
    { gapX: 340, type: 'rock', yRatio: 0.28, size: 1.0 },
    { gapX: 360, type: 'island', yRatio: 0.66, size: 1.05 },
    { gapX: 380, type: 'cloud', yRatio: 0.48, size: 1.02 },
    { gapX: 350, type: 'rock', yRatio: 0.22, size: 0.96 },
    { gapX: 330, type: 'island', yRatio: 0.72, size: 0.98 },
    { gapX: 360, type: 'cloud', yRatio: 0.24, size: 0.98 },
    { gapX: 360, type: 'rock', yRatio: 0.56, size: 1.1 },
    { gapX: 380, type: 'island', yRatio: 0.30, size: 1.0 }
  ];

  function Level1SkyGarden(width, height, insets) {
    this.width = Math.max(320, width || 1280);
    this.height = Math.max(240, height || 720);
    this.insets = insets || { top: 68, right: 8, bottom: 18, left: 8 };
    this.obstacles = [];
    this.nextId = 1;
    this.patternIndex = 0;
    this.avoidedCount = 0;
    this.distance = 0;
    this.baseScrollSpeed = 148;
    this.reset(this.width, this.height, this.insets);
  }

  Level1SkyGarden.prototype._getScale = function () {
    return Math.max(0.68, Math.min(1.08, Math.min(this.width, this.height) / 680));
  };

  Level1SkyGarden.prototype._getPlayableSpan = function () {
    var top = Math.max(68, (this.insets.top || 68) + 28);
    var bottom = Math.max(top + 180, this.height - Math.max(46, (this.insets.bottom || 18) + 32));
    return { top: top, bottom: bottom, span: Math.max(180, bottom - top) };
  };

  Level1SkyGarden.prototype._createObstacle = function (def, x) {
    var baseScale = this._getScale() * def.size;
    var play = this._getPlayableSpan();
    var y = play.top + play.span * def.yRatio;
    var id = this.nextId;
    this.nextId += 1;

    var obs = {
      id: id,
      type: def.type,
      x: x,
      y: y,
      yRatio: def.yRatio,
      size: def.size,
      scale: baseScale,
      hit: false,
      passed: false,
      hitFlash: 0,
      seed: (id * 1.37) % 10,
      colliders: []
    };

    this._buildColliders(obs);
    return obs;
  };

  Level1SkyGarden.prototype._buildColliders = function (obs) {
    var s = obs.scale;
    // Forgiving inner hitboxes aligned directly to the drawn obstacle shapes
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
    } else {
      // 'island' — lush Sky Garden floating islet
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

  Level1SkyGarden.prototype.reset = function (width, height, insets) {
    this.width = Math.max(320, width || this.width);
    this.height = Math.max(240, height || this.height);
    if (insets) this.insets = insets;
    this.obstacles = [];
    this.nextId = 1;
    this.patternIndex = 0;
    this.avoidedCount = 0;
    this.distance = 0;

    // Give the player a comfortable clear runway before the first obstacle enters
    var spawnX = Math.max(this.width * 0.96, this.width + 80);
    var spacingMul = this.width < 640 ? 0.88 : 1.04;
    for (var i = 0; i < 6; i += 1) {
      var def = LEVEL1_PATTERN[this.patternIndex % LEVEL1_PATTERN.length];
      this.patternIndex += 1;
      if (i > 0) spawnX += def.gapX * spacingMul;
      this.obstacles.push(this._createObstacle(def, spawnX));
    }
  };

  Level1SkyGarden.prototype.resize = function (width, height, insets) {
    var prevW = this.width || width;
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    if (insets) this.insets = insets;
    var sx = this.width / prevW;
    var play = this._getPlayableSpan();
    for (var i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      obs.x *= sx;
      obs.y = play.top + play.span * obs.yRatio;
      obs.scale = this._getScale() * obs.size;
      this._buildColliders(obs);
    }
  };

  Level1SkyGarden.prototype.update = function (dt, speedFactor, carpetX) {
    var speed = this.baseScrollSpeed * (speedFactor || 1);
    this.distance += speed * dt;
    var spacingMul = this.width < 640 ? 0.88 : 1.04;
    var rightmostX = this.width;
    var i, obs;

    for (i = 0; i < this.obstacles.length; i += 1) {
      obs = this.obstacles[i];
      obs.x -= speed * dt;
      if (obs.hitFlash > 0) {
        obs.hitFlash = Math.max(0, obs.hitFlash - dt * 2.4);
      }
      if (!obs.passed && !obs.hit && typeof carpetX === 'number' && obs.x + obs.width * 0.5 < carpetX - 40) {
        obs.passed = true;
        this.avoidedCount += 1;
      }
      if (obs.x > rightmostX) {
        rightmostX = obs.x;
      }
    }

    // Recycle scrolled-off obstacles seamlessly into the next Sky Garden wave
    for (i = this.obstacles.length - 1; i >= 0; i -= 1) {
      obs = this.obstacles[i];
      if (obs.x < -obs.width * 1.2) {
        this.obstacles.splice(i, 1);
        var def = LEVEL1_PATTERN[this.patternIndex % LEVEL1_PATTERN.length];
        this.patternIndex += 1;
        var nextX = Math.max(this.width + 120, rightmostX + Math.max(300, def.gapX) * spacingMul);
        this.obstacles.push(this._createObstacle(def, nextX));
        rightmostX = nextX;
      }
    }
  };

  // Circle-vs-circle forgiving collision check between carpet core hitbox and obstacle shapes
  Level1SkyGarden.prototype.checkCollision = function (carpetHitbox) {
    if (!carpetHitbox) return null;
    var cx = carpetHitbox.x;
    var cy = carpetHitbox.y;
    var cr = carpetHitbox.r;

    for (var i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      if (obs.hit) continue;
      // Fast horizontal broad-phase rejection
      if (Math.abs(obs.x - cx) > obs.width * 0.65 + cr) continue;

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

  Level1SkyGarden.prototype.markHit = function (obs) {
    if (!obs) return;
    obs.hit = true;
    obs.hitFlash = 1;
  };

  Level1SkyGarden.prototype.draw = function (ctx, time) {
    for (var i = 0; i < this.obstacles.length; i += 1) {
      var obs = this.obstacles[i];
      if (obs.x < -obs.width || obs.x > this.width + obs.width) continue;
      ctx.save();
      ctx.translate(obs.x, obs.y);
      if (obs.type === 'cloud') {
        this._drawStormCloud(ctx, obs, time);
      } else if (obs.type === 'rock') {
        this._drawSkyRock(ctx, obs, time);
      } else {
        this._drawGardenIsland(ctx, obs, time);
      }
      ctx.restore();
    }
  };

  Level1SkyGarden.prototype._drawStormCloud = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Subtle warning mist halo so players spot hazard cloud immediately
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

    // Dark thunderhead underside
    ctx.fillStyle = flash > 0 ? '#9c4355' : '#3a3b61';
    ctx.beginPath();
    for (var i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r, puffs[i].y + 5 * s);
      ctx.arc(puffs[i].x, puffs[i].y + 5 * s, puffs[i].r, 0, Math.PI * 2);
    }
    ctx.fill();

    // Stormy mid slate-purple cloud body
    ctx.fillStyle = flash > 0 ? '#d96973' : '#585c8a';
    ctx.beginPath();
    for (i = 0; i < puffs.length; i += 1) {
      ctx.moveTo(puffs[i].x + puffs[i].r * 0.94, puffs[i].y);
      ctx.arc(puffs[i].x, puffs[i].y, puffs[i].r * 0.94, 0, Math.PI * 2);
    }
    ctx.fill();

    // Crisp rim highlight for clear silhouette readability
    ctx.fillStyle = flash > 0 ? '#ffd0c7' : '#8d92bd';
    ctx.beginPath();
    ctx.arc(-16 * s, -17 * s, 21 * s, 0, Math.PI * 2);
    ctx.arc(14 * s, -15 * s, 20 * s, 0, Math.PI * 2);
    ctx.fill();

    // Gentle crackling amber spark inside the storm cloud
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

  Level1SkyGarden.prototype._drawSkyRock = function (ctx, obs, time) {
    var s = obs.scale;
    var flash = obs.hitFlash;

    // Grounded soft shadow aura
    var aura = ctx.createRadialGradient(0, 0, 8 * s, 0, 0, 56 * s);
    aura.addColorStop(0, flash > 0 ? 'rgba(255, 110, 90, 0.45)' : 'rgba(54, 42, 64, 0.25)');
    aura.addColorStop(1, 'rgba(54, 42, 64, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 4 * s, 56 * s, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted jagged boulder body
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

    // Sharp sunlit edge outline
    ctx.strokeStyle = flash > 0 ? '#ffe6dc' : '#423344';
    ctx.lineWidth = Math.max(1.4, 2.2 * s);
    ctx.stroke();

    // Faceted rock highlight plane
    ctx.fillStyle = 'rgba(255, 240, 220, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-34 * s, -14 * s);
    ctx.lineTo(-14 * s, -36 * s);
    ctx.lineTo(6 * s, -8 * s);
    ctx.lineTo(-20 * s, 8 * s);
    ctx.closePath();
    ctx.fill();

    // Lush mossy Sky Garden cap on top
    ctx.fillStyle = '#53b868';
    ctx.beginPath();
    ctx.ellipse(-2 * s, -28 * s, 24 * s, 9 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#90e68c';
    ctx.beginPath();
    ctx.ellipse(-8 * s, -31 * s, 14 * s, 4.5 * s, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Tiny pulsing amber garden rune on the stone face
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

    // Soft contrasting shadow behind hazard island so it pops cleanly from distant scenery
    var halo = ctx.createRadialGradient(0, 10 * s, 16 * s, 0, 10 * s, 88 * s);
    halo.addColorStop(0, flash > 0 ? 'rgba(255, 115, 95, 0.48)' : 'rgba(32, 34, 62, 0.24)');
    halo.addColorStop(1, 'rgba(32, 34, 62, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 12 * s, 88 * s, 54 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted rocky underside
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

    // Delicate hanging ivy vines (decorative, non-colliding)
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

    // Lush emerald garden grass cap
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

    // Ornate white garden pillar lantern
    ctx.fillStyle = '#ece6db';
    ctx.fillRect(18 * s, -32 * s, 10 * s, 28 * s);
    ctx.fillStyle = '#ffe182';
    ctx.beginPath();
    ctx.arc(23 * s, -35 * s, 5.5 * s, 0, Math.PI * 2);
    ctx.fill();

    // Blossoming Sky Garden cherry tree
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

  global.G0437 = global.G0437 || {};
  global.G0437.Level1SkyGarden = Level1SkyGarden;
})(window);
