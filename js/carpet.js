/* global window */
(function (global) {
  'use strict';

  function expLerp(current, target, rate, dt) {
    var factor = 1 - Math.exp(-rate * dt);
    return current + (target - current) * factor;
  }

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  function FlyingCarpet(x, y) {
    this.x = x || 320;
    this.y = y || 300;
    this.vx = 0;
    this.vy = 0;
    this.windVx = 0;
    this.windVy = 0;
    this.windIntensity = 0;
    this.maxEnergy = 100;
    this.energy = this.maxEnergy;
    this.energyDrainRate = 38;
    this.energyRechargeRate = 16;
    this.boostLocked = false;
    this.isBoosting = false;

    // Special Magic Shield system (separate Magic Energy meter + 5s cooldown)
    this.maxMagic = 100;
    this.magic = this.maxMagic;
    this.magicRechargeRate = 12;
    this.limitedMagicMode = false;
    this.shieldCost = 45;
    this.shieldMaxDuration = 6.5;
    this.shieldMaxCooldown = 5.0;
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;
    this.shieldRing = null;
    this.shieldShards = [];

    this.tilt = 0;
    this.stretchX = 1;
    this.squashY = 1;
    this.wavePhase = 0;
    this.time = 0;
    this.scale = 1;
    this.boostAmount = 0;
    this.speedRatio = 0;
    this.windOffset = 0;
    this.particles = [];
    this.ribbon = [];
    this.hitSparks = [];
    this.hitRing = null;
    this.emitAccum = 0;
    this.invulnTimer = 0;
    this.hitFlashTimer = 0;
    this.hitShakeTimer = 0;
    this.lastBounds = { left: 60, right: 1220, top: 80, bottom: 650 };
    this.boundaryHit = { left: false, right: false, top: false, bottom: false };
    this.slipstreams = [];
    for (var i = 0; i < 6; i += 1) {
      this.slipstreams.push({
        ox: (Math.random() - 0.5) * 140,
        oy: (Math.random() - 0.5) * 68,
        len: 26 + Math.random() * 34,
        speed: 0.7 + Math.random() * 0.7,
        alpha: 0.35 + Math.random() * 0.45
      });
    }
  }

  FlyingCarpet.prototype.resetPosition = function (x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.windVx = 0;
    this.windVy = 0;
    this.windIntensity = 0;
    this.energy = this.maxEnergy;
    this.boostLocked = false;
    this.isBoosting = false;
    this.magic = this.maxMagic;
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;
    this.shieldRing = null;
    this.shieldShards = [];
    this.tilt = 0;
    this.stretchX = 1;
    this.squashY = 1;
    this.boostAmount = 0;
    this.speedRatio = 0;
    this.ribbon = [];
    this.particles = [];
    this.hitSparks = [];
    this.hitRing = null;
    this.invulnTimer = 0;
    this.hitFlashTimer = 0;
    this.hitShakeTimer = 0;
    this.boundaryHit = { left: false, right: false, top: false, bottom: false };
  };

  FlyingCarpet.prototype.getHitbox = function () {
    // Forgiving inner collision circle matching the solid woven carpet core
    return {
      x: this.x,
      y: this.y,
      r: 22 * this.scale
    };
  };

  FlyingCarpet.prototype.isInvulnerable = function () {
    return this.invulnTimer > 0;
  };

  FlyingCarpet.prototype.addEnergy = function (amount) {
    this.energy = clamp(this.energy + (amount || 0), 0, this.maxEnergy);
    if (this.boostLocked && this.energy >= 20) {
      this.boostLocked = false;
    }
  };

  FlyingCarpet.prototype.addMagic = function (amount) {
    this.magic = clamp(this.magic + (amount || 0), 0, this.maxMagic);
  };

  FlyingCarpet.prototype.setLimitedMagicMode = function (enabled) {
    this.limitedMagicMode = !!enabled;
    // Level 4 uses slower passive recharge so Energy Refill Orbs & bonus coins matter!
    this.magicRechargeRate = this.limitedMagicMode ? 3.5 : 12;
  };

  FlyingCarpet.prototype.canActivateShield = function () {
    return !this.shieldActive && this.shieldCooldown <= 0 && this.magic >= this.shieldCost;
  };

  FlyingCarpet.prototype.activateShield = function () {
    if (!this.canActivateShield()) return false;
    this.magic = Math.max(0, this.magic - this.shieldCost);
    this.shieldActive = true;
    this.shieldTimer = this.shieldMaxDuration;
    // Soft activation ripple ring around carpet
    this.shieldRing = { x: this.x, y: this.y, r: 24 * this.scale, life: 0.9, color: '#8efcff' };
    return true;
  };

  FlyingCarpet.prototype.breakShield = function (obsX, obsY) {
    if (!this.shieldActive) return false;
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldown = this.shieldMaxCooldown;
    // Brief protective grace window so clusters never hit immediately after shield shatter
    this.invulnTimer = Math.max(this.invulnTimer, 0.9);

    // Gentle bounce recoil away from deflected obstacle
    var dx = this.x - (typeof obsX === 'number' ? obsX : this.x + 40);
    var dy = this.y - (typeof obsY === 'number' ? obsY : this.y);
    var dist = Math.hypot(dx, dy) || 1;
    this.vx = (dx / dist) * 180;
    this.vy = (dy / dist) * 150;

    // Dramatic turquoise-gold deflection shockwave ring + 20 energy shards
    this.shieldRing = { x: this.x, y: this.y, r: 44 * this.scale, life: 1, color: '#7ef7ff' };
    var colors = ['#9efcff', '#ffe066', '#ffffff', '#62d6ff'];
    for (var i = 0; i < 20; i += 1) {
      var angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.22;
      var spd = 110 + Math.random() * 195;
      this.shieldShards.push({
        x: this.x + Math.cos(angle) * 32 * this.scale,
        y: this.y + Math.sin(angle) * 24 * this.scale,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: 3.6 + Math.random() * 3.4,
        life: 1,
        decay: 1.5 + Math.random() * 0.85,
        color: colors[i % colors.length],
        spin: Math.random() * Math.PI * 2
      });
    }
    return true;
  };

  FlyingCarpet.prototype.triggerHit = function (obsX, obsY) {
    this.invulnTimer = 1.85;
    this.hitFlashTimer = 0.45;
    this.hitShakeTimer = 0.42;

    // Gentle safe knockback away from the obstacle center
    var dx = this.x - (typeof obsX === 'number' ? obsX : this.x + 40);
    var dy = this.y - (typeof obsY === 'number' ? obsY : this.y);
    var dist = Math.hypot(dx, dy) || 1;
    this.vx = (dx / dist) * 240;
    this.vy = (dy / dist) * 210;

    // Expanding shockwave ring at the impact midpoint
    var rx = (this.x + (typeof obsX === 'number' ? obsX : this.x)) * 0.5;
    var ry = (this.y + (typeof obsY === 'number' ? obsY : this.y)) * 0.5;
    this.hitRing = { x: rx, y: ry, r: 14 * this.scale, life: 1 };

    // Burst of crimson, white & golden impact sparks
    var colors = ['#ff6b6b', '#ffe082', '#ffffff', '#ff9e7d'];
    for (var i = 0; i < 18; i += 1) {
      var angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
      var spd = 95 + Math.random() * 190;
      this.hitSparks.push({
        x: rx,
        y: ry,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: 3.5 + Math.random() * 3.5,
        life: 1,
        decay: 1.5 + Math.random() * 0.9,
        color: colors[i % colors.length],
        spin: Math.random() * Math.PI * 2
      });
    }
  };

  FlyingCarpet.prototype.getSafeBounds = function (bounds) {
    var w = Math.max(320, bounds.width || 1280);
    var h = Math.max(240, bounds.height || 720);
    var insets = bounds.insets || { top: 0, right: 0, bottom: 0, left: 0 };

    // Account for half carpet length (64), back tassels (~26), tilt margin, and nose glow
    var halfWidth = 88 * this.scale;
    var halfHeight = 36 * this.scale;

    var minX = Math.max(halfWidth, insets.left + halfWidth * 0.9);
    var maxX = Math.min(w - halfWidth, w - insets.right - halfWidth * 0.9);
    var minY = Math.max(halfHeight + 12, insets.top + halfHeight);
    var maxY = Math.min(h - halfHeight - 12, h - insets.bottom - halfHeight);

    // Ensure valid range even on very tiny viewports
    if (minX > maxX) {
      var midX = w * 0.5;
      minX = midX;
      maxX = midX;
    }
    if (minY > maxY) {
      var midY = h * 0.5;
      minY = midY;
      maxY = midY;
    }

    return { left: minX, right: maxX, top: minY, bottom: maxY };
  };

  FlyingCarpet.prototype.getDirectionLabel = function () {
    var speed = Math.hypot(this.vx, this.vy);
    if (speed < 28) return 'Hover';
    var angle = Math.atan2(this.vy, this.vx) * (180 / Math.PI);
    if (angle >= -22.5 && angle < 22.5) return 'East';
    if (angle >= 22.5 && angle < 67.5) return 'SE';
    if (angle >= 67.5 && angle < 112.5) return 'South';
    if (angle >= 112.5 && angle < 157.5) return 'SW';
    if (angle >= -67.5 && angle < -22.5) return 'NE';
    if (angle >= -112.5 && angle < -67.5) return 'North';
    if (angle >= -157.5 && angle < -112.5) return 'NW';
    return 'West';
  };

  FlyingCarpet.prototype.update = function (dt, bounds, input, mode, sensitivity, quality, style, windForce) {
    this.time += dt;
    var w = Math.max(320, bounds.width || 1280);
    var h = Math.max(240, bounds.height || 720);
    this.scale = clamp(Math.min(w, h) / 680, 0.68, 1.18);

    var safe = this.getSafeBounds(bounds);
    this.lastBounds = safe;

    var wantsBoost = !!(mode === 'playing' && input.boost);
    var boosting = false;
    if (mode === 'playing') {
      if (wantsBoost && !this.boostLocked && this.energy > 0) {
        boosting = true;
        this.energy = Math.max(0, this.energy - this.energyDrainRate * dt);
        if (this.energy <= 0) {
          this.boostLocked = true;
          boosting = false;
        }
      } else {
        this.energy = Math.min(this.maxEnergy, this.energy + this.energyRechargeRate * dt);
        if (this.boostLocked && this.energy >= 20) {
          this.boostLocked = false;
        }
      }
    }
    this.isBoosting = boosting;
    this.boostAmount = expLerp(this.boostAmount, boosting ? 1 : 0, 8.5, dt);

    var sens = clamp((sensitivity || 100) / 100, 0.6, 1.5);
    var maxSpeed = (boosting ? 470 : 320) * sens;
    var isActivelySteering = false;

    this.boundaryHit.left = false;
    this.boundaryHit.right = false;
    this.boundaryHit.top = false;
    this.boundaryHit.bottom = false;

    if (mode === 'menu') {
      // Graceful figure-8 hovering showcase on the title screen
      var anchorX = w < 640 ? w * 0.5 : w * 0.27;
      var anchorY = w < 640 ? h * 0.19 : h * 0.52;
      var targetX = anchorX + Math.sin(this.time * 0.65) * Math.min(36, w * 0.05);
      var targetY = anchorY + Math.sin(this.time * 1.3) * 18;
      this.vx = expLerp(this.vx, (targetX - this.x) * 3.1, 7.0, dt);
      this.vy = expLerp(this.vy, (targetY - this.y) * 3.1, 7.0, dt);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    } else if (mode === 'playing') {
      var dirX = 0;
      var dirY = 0;
      var pullStrength = 1;

      // Priority 1: Keyboard / D-pad / analog thumbstick movement
      if (input.padActive && (Math.abs(input.moveX) > 0.04 || Math.abs(input.moveY) > 0.04)) {
        dirX = input.moveX;
        dirY = input.moveY;
        var padLen = Math.hypot(dirX, dirY);
        if (padLen > 1) {
          dirX /= padLen;
          dirY /= padLen;
          pullStrength = 1;
        } else {
          pullStrength = padLen;
          dirX /= padLen;
          dirY /= padLen;
        }
        isActivelySteering = true;
      } else {
        var ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        var iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
        if (ix !== 0 || iy !== 0) {
          var len = Math.hypot(ix, iy);
          dirX = ix / len;
          dirY = iy / len;
          isActivelySteering = true;
        } else if (input.pointerActive) {
          // Smooth pointer follow when dragging directly on the canvas
          var pdx = input.pointerX - this.x;
          var pdy = input.pointerY - this.y;
          var dist = Math.hypot(pdx, pdy);
          if (dist > 10) {
            dirX = pdx / dist;
            dirY = pdy / dist;
            pullStrength = Math.min(1, dist / 110);
            isActivelySteering = true;
          }
        }
      }

      var targetVx = isActivelySteering ? dirX * maxSpeed * pullStrength : 0;
      var targetVy = isActivelySteering ? dirY * maxSpeed * pullStrength : 0;

      // Snappy acceleration while steering, silky glide decay when coasting
      var responseRate = isActivelySteering ? (boosting ? 9.2 : 7.4) : 4.2;
      this.vx = expLerp(this.vx, targetVx, responseRate, dt);
      this.vy = expLerp(this.vy, targetVy, responseRate, dt);

      // Clean near-zero deadband so carpet settles gracefully
      if (!isActivelySteering) {
        if (Math.abs(this.vx) < 0.8) this.vx = 0;
        if (Math.abs(this.vy) < 0.8) this.vy = 0;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Smooth balanced wind zone push (player steering always stays stronger & responsive!)
      var targetWindX = windForce && windForce.active ? windForce.x : 0;
      var targetWindY = windForce && windForce.active ? windForce.y : 0;
      var targetWindInt = windForce && windForce.active ? windForce.strength : 0;
      this.windVx = expLerp(this.windVx, targetWindX, 6.2, dt);
      this.windVy = expLerp(this.windVy, targetWindY, 6.2, dt);
      this.windIntensity = expLerp(this.windIntensity, targetWindInt, 6.2, dt);
      if (Math.abs(this.windVx) < 0.6) this.windVx = 0;
      if (Math.abs(this.windVy) < 0.6) this.windVy = 0;
      this.x += this.windVx * dt;
      this.y += this.windVy * dt;

      // Gentle buoyant hover wave overlaid without drifting out of bounds
      var hoverDrift = Math.sin(this.time * 2.5) * (isActivelySteering ? 7 : 14);
      this.y += hoverDrift * dt;

      // Strictly keep the carpet inside safe screen boundaries with gentle damping
      if (this.x <= safe.left) {
        this.x = safe.left;
        if (this.vx < 0) this.vx = 0;
        this.boundaryHit.left = true;
      } else if (this.x >= safe.right) {
        this.x = safe.right;
        if (this.vx > 0) this.vx = 0;
        this.boundaryHit.right = true;
      }

      if (this.y <= safe.top) {
        this.y = safe.top;
        if (this.vy < 0) this.vy = 0;
        this.boundaryHit.top = true;
      } else if (this.y >= safe.bottom) {
        this.y = safe.bottom;
        if (this.vy > 0) this.vy = 0;
        this.boundaryHit.bottom = true;
      }
    }

    // Track normalized movement intensity for animations & wind effects
    var currentSpeed = Math.hypot(this.vx, this.vy);
    this.speedRatio = clamp(currentSpeed / 360 + this.windIntensity * 0.25, 0, 1.4);

    // Cloth wave advances smoothly without phase jumps when speed changes
    var waveSpeed = 6.2 + this.speedRatio * 3.8 + this.windIntensity * 3.2 + this.boostAmount * 4.8;
    this.wavePhase += dt * waveSpeed;
    this.windOffset += dt * (110 + this.speedRatio * 140 + this.boostAmount * 190);

    // Expressive pitch (vertical tilt) + subtle lean when gliding left/right
    var horizontalLean = clamp(this.vx / 480, -1, 1) * -0.055;
    var verticalPitch = clamp(this.vy * 0.00092, -0.36, 0.36);
    var hoverPitch = Math.sin(this.time * 2.3) * 0.028;
    var targetTilt = clamp(verticalPitch + horizontalLean + hoverPitch, -0.38, 0.38);
    this.tilt = expLerp(this.tilt, targetTilt, 10, dt);

    // Subtle squash-and-stretch perspective animation for lively flight feel
    var targetStretchX = 1 + clamp(this.vx / 500, -0.08, 0.11) + this.boostAmount * 0.08;
    var targetSquashY = 1 - Math.abs(this.vy / 560) * 0.09 - this.boostAmount * 0.04;
    this.stretchX = expLerp(this.stretchX, targetStretchX, 9, dt);
    this.squashY = expLerp(this.squashY, targetSquashY, 9, dt);

    // Update magic trail ribbon points
    var tailX = this.x - Math.cos(this.tilt) * 58 * this.scale * this.stretchX;
    var tailY = this.y - Math.sin(this.tilt) * 58 * this.scale * this.stretchX;
    var windShift = (145 + Math.max(0, this.vx * 0.25) + this.boostAmount * 155) * dt;
    for (var r = 0; r < this.ribbon.length; r += 1) {
      this.ribbon[r].x -= windShift;
      this.ribbon[r].y += this.vy * 0.01 * dt;
      this.ribbon[r].life -= dt * 2.0;
    }
    this.ribbon.push({ x: tailX, y: tailY, life: 1 });
    while (this.ribbon.length > 28 || (this.ribbon.length > 0 && this.ribbon[0].life <= 0)) {
      this.ribbon.shift();
    }

    // Emit glowing stardust sparkles (more vibrant when moving fast or boosting)
    var emitRate = (14 + this.speedRatio * 12 + this.boostAmount * 28) * (quality.particleScale || 1);
    this.emitAccum = Math.min(8, this.emitAccum + dt * emitRate);
    var maxParticles = Math.round(110 * (quality.particleScale || 1)) + 20;
    while (this.emitAccum >= 1) {
      this.emitAccum -= 1;
      if (this.particles.length >= maxParticles) break;
      var colors = style.trail;
      this.particles.push({
        x: tailX + (Math.random() - 0.5) * 18 * this.scale,
        y: tailY + (Math.random() - 0.5) * 20 * this.scale,
        vx: -80 - Math.max(0, this.vx * 0.22) - Math.random() * (boosting ? 150 : 75),
        vy: -this.vy * 0.14 + (Math.random() - 0.5) * 42,
        size: (boosting ? 3.5 : 2.3) + Math.random() * 3.1,
        life: 1,
        decay: 0.9 + Math.random() * 0.85,
        star: Math.random() < 0.55,
        color: colors[Math.floor(Math.random() * colors.length)],
        spin: Math.random() * Math.PI * 2
      });
    }

    for (var i = this.particles.length - 1; i >= 0; i -= 1) {
      var p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      p.spin += dt * 2.6;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update hit timers & impact VFX
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hitFlashTimer > 0) this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    if (this.hitShakeTimer > 0) this.hitShakeTimer = Math.max(0, this.hitShakeTimer - dt);

    // Update Magic Shield duration, cooldown & passive recharge
    if (mode === 'playing') {
      if (this.shieldActive) {
        this.shieldTimer -= dt;
        if (this.shieldTimer <= 0) {
          this.shieldActive = false;
          this.shieldTimer = 0;
          this.shieldCooldown = this.shieldMaxCooldown;
        }
      } else {
        if (this.shieldCooldown > 0) {
          this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
        }
        this.magic = Math.min(this.maxMagic, this.magic + this.magicRechargeRate * dt);
      }
    }

    if (this.shieldRing) {
      this.shieldRing.x = this.x;
      this.shieldRing.y = this.y;
      this.shieldRing.r += 175 * this.scale * dt;
      this.shieldRing.life -= dt * 2.2;
      if (this.shieldRing.life <= 0) this.shieldRing = null;
    }

    for (var ss = this.shieldShards.length - 1; ss >= 0; ss -= 1) {
      var sh = this.shieldShards[ss];
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vx *= Math.exp(-3.0 * dt);
      sh.vy *= Math.exp(-3.0 * dt);
      sh.life -= sh.decay * dt;
      sh.spin += dt * 4.5;
      if (sh.life <= 0) {
        this.shieldShards.splice(ss, 1);
      }
    }

    if (this.hitRing) {
      this.hitRing.r += 165 * this.scale * dt;
      this.hitRing.life -= dt * 2.4;
      if (this.hitRing.life <= 0) this.hitRing = null;
    }

    for (var hs = this.hitSparks.length - 1; hs >= 0; hs -= 1) {
      var sp = this.hitSparks[hs];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= Math.exp(-3.2 * dt);
      sp.vy *= Math.exp(-3.2 * dt);
      sp.life -= sp.decay * dt;
      sp.spin += dt * 5;
      if (sp.life <= 0) {
        this.hitSparks.splice(hs, 1);
      }
    }
  };

  FlyingCarpet.prototype.draw = function (ctx, style) {
    var s = this.scale;

    // 1. Shimmering ribbon wake behind the carpet
    if (this.ribbon.length > 2) {
      ctx.save();
      ctx.lineCap = 'round';
      for (var r = 1; r < this.ribbon.length; r += 1) {
        var prev = this.ribbon[r - 1];
        var curr = this.ribbon[r];
        var alpha = Math.max(0, curr.life) * (0.26 + this.speedRatio * 0.08 + this.boostAmount * 0.28);
        ctx.strokeStyle = style.trail[0];
        ctx.globalAlpha = Math.min(0.75, alpha);
        ctx.lineWidth = Math.max(1, (13 + this.boostAmount * 11) * curr.life * s);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Sparkle stardust particles
    ctx.save();
    for (var i = 0; i < this.particles.length; i += 1) {
      var p = this.particles[i];
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.star) {
        this._drawFourPointStar(ctx, p.x, p.y, p.size * p.life * 1.4, p.spin);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 3. Carpet body + wind slipstreams + aura + waving weave + tassels
    ctx.save();
    ctx.translate(this.x, this.y);
    var wobble = this.hitShakeTimer > 0 ? Math.sin(this.time * 48) * 0.16 * (this.hitShakeTimer / 0.42) : 0;
    ctx.rotate(this.tilt + wobble);
    ctx.scale(s * this.stretchX, s * this.squashY);
    if (this.invulnTimer > 0) {
      // Crisp blinking transparency during post-hit grace period
      ctx.globalAlpha = Math.sin(this.time * 26) > 0 ? 0.55 : 1.0;
    }

    // Subtle wind slipstream lines during fast cruise or boost
    var streamIntensity = clamp((this.speedRatio - 0.35) * 0.8 + this.boostAmount * 0.9, 0, 1);
    if (streamIntensity > 0.05) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 250, 228, ' + (streamIntensity * 0.42).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (var wIdx = 0; wIdx < this.slipstreams.length; wIdx += 1) {
        var sl = this.slipstreams[wIdx];
        var sx = 72 - ((this.windOffset * sl.speed + wIdx * 47) % 190);
        ctx.globalAlpha = sl.alpha * streamIntensity;
        ctx.beginPath();
        ctx.moveTo(sx, sl.oy);
        ctx.lineTo(sx - sl.len * (0.8 + this.boostAmount * 0.65), sl.oy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Warm enchanted aura glow
    var auraRadius = 92 + this.speedRatio * 12 + this.boostAmount * 30;
    var aura = ctx.createRadialGradient(0, 0, 12, 0, 0, auraRadius);
    aura.addColorStop(0, style.aura);
    aura.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 0, auraRadius * 1.15, auraRadius * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flowing cloth geometry
    var waveAmp = 4.9 + this.speedRatio * 2.2 + this.boostAmount * 2.6;
    var carpetLen = 128; // -64 to +64
    var halfLen = carpetLen * 0.5;
    var halfThick = 15;
    var segs = 16;

    var topPts = [];
    var botPts = [];
    for (var k = 0; k <= segs; k += 1) {
      var t = k / segs;
      var lx = -halfLen + t * carpetLen;
      var wave = Math.sin(t * Math.PI * 2.3 - this.wavePhase) * waveAmp * (1.18 - t * 0.45);
      // Slight billow drag when descending or climbing rapidly
      var vertLag = clamp(-this.vy * 0.018, -8, 8) * (1 - t);
      var noseLift = t > 0.75 ? -Math.pow((t - 0.75) * 4, 2) * 5.8 : 0;
      var taper = 1 - Math.abs(t - 0.5) * 0.24;
      topPts.push({ x: lx, y: wave + vertLag + noseLift - halfThick * taper });
      botPts.push({ x: lx, y: wave + vertLag + noseLift + halfThick * taper });
    }

    // Soft floating drop shadow underneath carpet edge
    ctx.save();
    ctx.translate(0, 9);
    ctx.fillStyle = 'rgba(18, 12, 34, 0.22)';
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (k = 1; k <= segs; k += 1) ctx.lineTo(topPts[k].x, topPts[k].y);
    for (k = segs; k >= 0; k -= 1) ctx.lineTo(botPts[k].x, botPts[k].y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Trailing golden tassels reacting to speed and vertical velocity
    this._drawTassels(ctx, topPts[0].x, topPts[0].y, botPts[0].y, -1, style);
    this._drawTassels(ctx, topPts[segs].x, topPts[segs].y, botPts[segs].y, 1, style);

    // Main cloth silhouette path (clip region for ornate pattern)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (k = 1; k <= segs; k += 1) ctx.lineTo(topPts[k].x, topPts[k].y);
    for (k = segs; k >= 0; k -= 1) ctx.lineTo(botPts[k].x, botPts[k].y);
    ctx.closePath();

    var baseGrad = ctx.createLinearGradient(0, -18, 0, 18);
    baseGrad.addColorStop(0, style.primary);
    baseGrad.addColorStop(0.55, style.primary);
    baseGrad.addColorStop(1, style.deep);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    ctx.clip();

    // Inner contrasting border bands
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    for (k = 0; k <= segs; k += 1) {
      if (k === 0) ctx.moveTo(topPts[k].x, topPts[k].y + 5.5);
      else ctx.lineTo(topPts[k].x, topPts[k].y + 5.5);
    }
    for (k = 0; k <= segs; k += 1) {
      if (k === 0) ctx.moveTo(botPts[k].x, botPts[k].y - 5.5);
      else ctx.lineTo(botPts[k].x, botPts[k].y - 5.5);
    }
    ctx.stroke();

    // Inner gold thread piping
    ctx.strokeStyle = style.gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (k = 0; k <= segs; k += 1) {
      if (k === 0) ctx.moveTo(topPts[k].x, topPts[k].y + 8.6);
      else ctx.lineTo(topPts[k].x, topPts[k].y + 8.6);
    }
    for (k = 0; k <= segs; k += 1) {
      if (k === 0) ctx.moveTo(botPts[k].x, botPts[k].y - 8.6);
      else ctx.lineTo(botPts[k].x, botPts[k].y - 8.6);
    }
    ctx.stroke();

    // Woven center diamond medallion
    var midY = (topPts[8].y + botPts[8].y) * 0.5;
    ctx.fillStyle = style.medallion;
    ctx.strokeStyle = style.gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-26, midY);
    ctx.lineTo(0, midY - 7.5);
    ctx.lineTo(26, midY);
    ctx.lineTo(0, midY + 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing core gem inside center medallion pulsing with flight energy
    var gemSize = 5.4 + Math.sin(this.time * 4.5) * 0.6 + this.speedRatio * 0.9 + this.boostAmount * 1.8;
    ctx.fillStyle = style.gold;
    this._drawFourPointStar(ctx, 0, midY, gemSize, 0);

    // Side diamond accents
    var leftMidY = (topPts[3].y + botPts[3].y) * 0.5;
    var rightMidY = (topPts[13].y + botPts[13].y) * 0.5;
    ctx.fillStyle = style.gold;
    this._drawDiamond(ctx, -38, leftMidY, 5, 3.8);
    this._drawDiamond(ctx, 38, rightMidY, 5, 3.8);

    // Sweeping enchanted silk sheen
    var sheenX = ((this.time * 82) % 240) - 120;
    var sheenGrad = ctx.createLinearGradient(sheenX - 24, -20, sheenX + 24, 20);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.5, 'rgba(255, 250, 220, 0.36)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(-halfLen, -35, carpetLen, 70);

    // Bright crimson/white hit flash overlay on impact
    if (this.hitFlashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 110, 95, ' + (0.68 * (this.hitFlashTimer / 0.45)).toFixed(3) + ')';
      ctx.fillRect(-halfLen, -38, carpetLen, 76);
    }

    ctx.restore();

    // Outer ornate gold braided trim
    ctx.strokeStyle = style.gold;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (k = 1; k <= segs; k += 1) ctx.lineTo(topPts[k].x, topPts[k].y);
    for (k = segs; k >= 0; k -= 1) ctx.lineTo(botPts[k].x, botPts[k].y);
    ctx.closePath();
    ctx.stroke();

    // Leading-edge sparkle star
    var tip = topPts[segs];
    var tipY = (tip.y + botPts[segs].y) * 0.5;
    ctx.fillStyle = '#fff9d6';
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(this.time * 6.5);
    this._drawFourPointStar(ctx, tip.x + 2, tipY, 5 + this.speedRatio * 1.4 + this.boostAmount * 4.5, this.time * 1.4);

    ctx.restore();

    // 3b. Active glowing Magic Shield energy dome + orbiting arcane rune arcs
    if (this.shieldActive) {
      this._drawMagicShield(ctx, s);
    }

    // 4. Shield activation / shatter shockwave ring & sparks
    if (this.shieldRing) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.shieldRing.life);
      ctx.strokeStyle = this.shieldRing.color || '#7ef7ff';
      ctx.lineWidth = Math.max(1.5, 5.5 * this.shieldRing.life * s);
      ctx.beginPath();
      ctx.ellipse(this.shieldRing.x, this.shieldRing.y, this.shieldRing.r * 1.25, this.shieldRing.r * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.shieldShards.length > 0) {
      ctx.save();
      for (var ss = 0; ss < this.shieldShards.length; ss += 1) {
        var sh = this.shieldShards[ss];
        ctx.globalAlpha = Math.max(0, sh.life);
        ctx.fillStyle = sh.color;
        this._drawFourPointStar(ctx, sh.x, sh.y, sh.size * sh.life * 1.5, sh.spin);
      }
      ctx.restore();
    }

    // 5. Impact shockwave ring & sparks drawn in world coordinates above carpet
    if (this.hitRing) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.hitRing.life);
      ctx.strokeStyle = '#ffdf9a';
      ctx.lineWidth = Math.max(1.5, 5.5 * this.hitRing.life * s);
      ctx.beginPath();
      ctx.arc(this.hitRing.x, this.hitRing.y, this.hitRing.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.hitSparks.length > 0) {
      ctx.save();
      for (var hs = 0; hs < this.hitSparks.length; hs += 1) {
        var sp = this.hitSparks[hs];
        ctx.globalAlpha = Math.max(0, sp.life);
        ctx.fillStyle = sp.color;
        this._drawFourPointStar(ctx, sp.x, sp.y, sp.size * sp.life * 1.5, sp.spin);
      }
      ctx.restore();
    }
  };

  FlyingCarpet.prototype._drawMagicShield = function (ctx, s) {
    // Gentle blink fade warning when < 1.5s remain
    var expireBlink = this.shieldTimer < 1.5 ? (0.55 + 0.45 * Math.sin(this.time * 20)) : 1;
    var breathe = 1 + 0.035 * Math.sin(this.time * 4.8);
    var rx = 92 * s * breathe;
    var ry = 46 * s * breathe;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.globalAlpha = expireBlink;

    // Soft outer glowing halo
    var halo = ctx.createRadialGradient(0, 0, ry * 0.45, 0, 0, rx * 1.24);
    halo.addColorStop(0, 'rgba(110, 240, 255, 0.05)');
    halo.addColorStop(0.68, 'rgba(110, 240, 255, 0.28)');
    halo.addColorStop(0.88, 'rgba(255, 224, 128, 0.26)');
    halo.addColorStop(1, 'rgba(110, 240, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.24, ry * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Translucent Fresnel-style protective bubble fill
    var dome = ctx.createRadialGradient(-rx * 0.22, -ry * 0.3, 6 * s, 0, 0, rx);
    dome.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    dome.addColorStop(0.6, 'rgba(98, 232, 255, 0.14)');
    dome.addColorStop(1, 'rgba(180, 122, 255, 0.34)');
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing perimeter rim
    ctx.strokeStyle = '#8efcff';
    ctx.lineWidth = Math.max(2, 3.0 * s);
    ctx.stroke();

    // Rotating arcane dashed rune ring
    ctx.save();
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = Math.max(1.4, 2.1 * s);
    ctx.setLineDash([9 * s, 11 * s]);
    ctx.lineDashOffset = -this.time * 42;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 1.07, ry * 1.12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Two orbiting shield sentinel sparkle stars
    for (var i = 0; i < 2; i += 1) {
      var a = this.time * 2.8 + i * Math.PI;
      ctx.fillStyle = i === 0 ? '#fff5be' : '#9efcff';
      this._drawFourPointStar(ctx, Math.cos(a) * rx, Math.sin(a) * ry, 7 * s, this.time * 3);
    }

    ctx.restore();
  };

  FlyingCarpet.prototype._drawTassels = function (ctx, edgeX, topY, botY, dir, style) {
    var count = dir < 0 ? 5 : 2;
    var baseLen = dir < 0 ? 22 : 12;
    var vertDrag = clamp(-this.vy * 0.022, -9, 9);
    ctx.save();
    ctx.strokeStyle = style.gold;
    ctx.fillStyle = style.goldDeep;
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i += 1) {
      var frac = count === 1 ? 0.5 : i / (count - 1);
      var sy = topY + (botY - topY) * frac;
      var flutter = Math.sin(this.wavePhase * 1.65 + i * 1.25) * (dir < 0 ? 5.8 + this.speedRatio * 2.2 : 3.2);
      var stretch = dir < 0 ? this.speedRatio * 5 + this.boostAmount * 10 : 0;
      var ex = edgeX + dir * (baseLen + stretch);
      var ey = sy + flutter + vertDrag * (dir < 0 ? 1 : 0.45) + (dir < 0 ? 2.5 : 4.5);

      ctx.lineWidth = dir < 0 ? 2.4 : 2.0;
      ctx.beginPath();
      ctx.moveTo(edgeX, sy);
      ctx.quadraticCurveTo(
        edgeX + dir * (baseLen + stretch) * 0.5,
        sy + flutter * 0.35 + vertDrag * 0.35,
        ex,
        ey
      );
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ex, ey, dir < 0 ? 2.5 : 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  FlyingCarpet.prototype._drawDiamond = function (ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(x, y - ry);
    ctx.lineTo(x + rx, y);
    ctx.lineTo(x, y + ry);
    ctx.lineTo(x - rx, y);
    ctx.closePath();
    ctx.fill();
  };

  FlyingCarpet.prototype._drawFourPointStar = function (ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    ctx.beginPath();
    var inner = r * 0.32;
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

  global.G0437 = global.G0437 || {};
  global.G0437.FlyingCarpet = FlyingCarpet;
})(window);
