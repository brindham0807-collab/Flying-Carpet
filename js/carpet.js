/* global window */
(function (global) {
  'use strict';

  function FlyingCarpet(x, y) {
    this.x = x || 320;
    this.y = y || 300;
    this.vx = 0;
    this.vy = 0;
    this.tilt = 0;
    this.time = 0;
    this.scale = 1;
    this.boostAmount = 0;
    this.particles = [];
    this.ribbon = [];
    this.emitAccum = 0;
  }

  FlyingCarpet.prototype.resetPosition = function (x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.tilt = 0;
    this.ribbon = [];
  };

  FlyingCarpet.prototype.update = function (dt, bounds, input, mode, sensitivity, quality, style) {
    this.time += dt;
    var w = bounds.width;
    var h = bounds.height;
    this.scale = Math.max(0.72, Math.min(1.18, Math.min(w, h) / 680));

    var boosting = !!(mode === 'playing' && input.boost);
    var targetBoost = boosting ? 1 : 0;
    this.boostAmount += (targetBoost - this.boostAmount) * Math.min(1, dt * 8);

    if (mode === 'menu') {
      // Gentle showcase figure-8 hovering above the center-left sky
      var anchorX = w < 640 ? w * 0.5 : w * 0.27;
      var anchorY = w < 640 ? h * 0.2 : h * 0.52;
      var targetX = anchorX + Math.sin(this.time * 0.65) * Math.min(34, w * 0.05);
      var targetY = anchorY + Math.sin(this.time * 1.3) * 18;
      var dx = targetX - this.x;
      var dy = targetY - this.y;
      this.vx = dx * 3.0;
      this.vy = dy * 3.0;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    } else if (mode === 'playing') {
      var sens = (sensitivity || 100) / 100;
      var maxSpeed = (boosting ? 470 : 300) * sens;
      var targetVx = 0;
      var targetVy = 0;

      if (input.pointerActive) {
        var pdx = input.pointerX - this.x;
        var pdy = input.pointerY - this.y;
        var dist = Math.hypot(pdx, pdy);
        if (dist > 8) {
          var pull = Math.min(1, dist / 95);
          targetVx = (pdx / dist) * maxSpeed * pull;
          targetVy = (pdy / dist) * maxSpeed * pull;
        }
      } else {
        var ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        var iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
        if (ix !== 0 || iy !== 0) {
          var len = Math.hypot(ix, iy);
          targetVx = (ix / len) * maxSpeed;
          targetVy = (iy / len) * maxSpeed;
        }
      }

      // Smooth magical momentum
      var accel = Math.min(1, dt * (boosting ? 7.5 : 5.8));
      this.vx += (targetVx - this.vx) * accel;
      this.vy += (targetVy - this.vy) * accel;

      this.x += this.vx * dt;
      this.y += this.vy * dt;

      // Soft hovering wave while cruising
      this.y += Math.sin(this.time * 2.6) * 12 * dt;

      // Comfortable safe sky bounds
      var marginX = 68 * this.scale;
      var marginYTop = Math.max(84, 72 * this.scale);
      var marginYBottom = 74 * this.scale;
      if (this.x < marginX) {
        this.x = marginX;
        this.vx = Math.max(0, this.vx);
      } else if (this.x > w - marginX) {
        this.x = w - marginX;
        this.vx = Math.min(0, this.vx);
      }
      if (this.y < marginYTop) {
        this.y = marginYTop;
        this.vy = Math.max(0, this.vy);
      } else if (this.y > h - marginYBottom) {
        this.y = h - marginYBottom;
        this.vy = Math.min(0, this.vy);
      }
    }

    // Dynamic nose tilt matching vertical velocity
    var targetTilt = Math.max(-0.34, Math.min(0.34, this.vy * 0.00095 + Math.sin(this.time * 2.2) * 0.03));
    this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 8);

    // Update magic trail ribbon points
    var tailX = this.x - Math.cos(this.tilt) * 58 * this.scale;
    var tailY = this.y - Math.sin(this.tilt) * 58 * this.scale;
    var windShift = (145 + this.boostAmount * 140) * dt;
    for (var r = 0; r < this.ribbon.length; r += 1) {
      this.ribbon[r].x -= windShift;
      this.ribbon[r].life -= dt * 1.9;
    }
    this.ribbon.push({ x: tailX, y: tailY, life: 1 });
    while (this.ribbon.length > 26 || (this.ribbon.length > 0 && this.ribbon[0].life <= 0)) {
      this.ribbon.shift();
    }

    // Emit glowing stardust sparkles
    var emitRate = (boosting ? 36 : 16) * (quality.particleScale || 1);
    this.emitAccum += dt * emitRate;
    while (this.emitAccum >= 1) {
      this.emitAccum -= 1;
      var colors = style.trail;
      this.particles.push({
        x: tailX + (Math.random() - 0.5) * 16 * this.scale,
        y: tailY + (Math.random() - 0.5) * 20 * this.scale,
        vx: -85 - Math.random() * (boosting ? 150 : 75),
        vy: (Math.random() - 0.5) * 44,
        size: (boosting ? 3.5 : 2.5) + Math.random() * 3.2,
        life: 1,
        decay: 0.9 + Math.random() * 0.85,
        star: Math.random() < 0.55,
        color: colors[Math.floor(Math.random() * colors.length)],
        spin: Math.random() * Math.PI * 2
      });
    }

    // Update particles
    for (var i = this.particles.length - 1; i >= 0; i -= 1) {
      var p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      p.spin += dt * 2.5;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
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
        var alpha = Math.max(0, curr.life) * (0.28 + this.boostAmount * 0.28);
        ctx.strokeStyle = style.trail[0];
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(1, (14 + this.boostAmount * 10) * curr.life * s);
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

    // 3. Carpet body + aura + waving weave + fluttering tassels
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt);
    ctx.scale(s, s);

    // Warm enchanted aura glow
    var auraRadius = 92 + this.boostAmount * 28;
    var aura = ctx.createRadialGradient(0, 0, 12, 0, 0, auraRadius);
    aura.addColorStop(0, style.aura);
    aura.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 0, auraRadius * 1.15, auraRadius * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wave profile for magical cloth physics
    var waveSpeed = 6.2 + this.boostAmount * 5.2;
    var waveAmp = 5.4 + this.boostAmount * 2.8;
    var carpetLen = 128; // -64 to +64
    var halfLen = carpetLen * 0.5;
    var halfThick = 15;
    var segs = 16;

    var topPts = [];
    var botPts = [];
    for (var k = 0; k <= segs; k += 1) {
      var t = k / segs;
      var lx = -halfLen + t * carpetLen;
      var wave = Math.sin(t * Math.PI * 2.3 - this.time * waveSpeed) * waveAmp * (1.15 - t * 0.45);
      // Slight upward curve at front nose for classic silhouette
      var noseLift = t > 0.75 ? -Math.pow((t - 0.75) * 4, 2) * 5.5 : 0;
      var taper = 1 - Math.abs(t - 0.5) * 0.24;
      topPts.push({ x: lx, y: wave + noseLift - halfThick * taper });
      botPts.push({ x: lx, y: wave + noseLift + halfThick * taper });
    }

    // Soft drop shadow underneath carpet edge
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

    // Trailing golden tassels at the back edge
    this._drawTassels(ctx, topPts[0].x, topPts[0].y, botPts[0].y, -1, style);
    // Shorter decorative front corner tassels
    this._drawTassels(ctx, topPts[segs].x, topPts[segs].y, botPts[segs].y, 1, style);

    // Main cloth silhouette path (clip region for ornate pattern)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (k = 1; k <= segs; k += 1) ctx.lineTo(topPts[k].x, topPts[k].y);
    for (k = segs; k >= 0; k -= 1) ctx.lineTo(botPts[k].x, botPts[k].y);
    ctx.closePath();

    // Deep woven base gradient
    var baseGrad = ctx.createLinearGradient(0, -18, 0, 18);
    baseGrad.addColorStop(0, style.primary);
    baseGrad.addColorStop(0.55, style.primary);
    baseGrad.addColorStop(1, style.deep);
    ctx.fillStyle = baseGrad;
    ctx.fill();

    // Clip to paint ornate borders, medallion, and shimmer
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

    // Woven center diamond medallions along the wave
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

    // Glowing core gem inside center medallion
    ctx.fillStyle = style.gold;
    this._drawFourPointStar(ctx, 0, midY, 5.8 + this.boostAmount * 1.5, 0);

    // Side diamond accents
    var leftMidY = (topPts[3].y + botPts[3].y) * 0.5;
    var rightMidY = (topPts[13].y + botPts[13].y) * 0.5;
    ctx.fillStyle = style.gold;
    this._drawDiamond(ctx, -38, leftMidY, 5, 3.8);
    this._drawDiamond(ctx, 38, rightMidY, 5, 3.8);

    // Sweeping enchanted silk sheen
    var sheenX = ((this.time * 75) % 240) - 120;
    var sheenGrad = ctx.createLinearGradient(sheenX - 24, -20, sheenX + 24, 20);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.5, 'rgba(255, 250, 220, 0.34)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(-halfLen, -35, carpetLen, 70);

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

    // Sparkling crown shimmer at the front leading tip
    var tip = topPts[segs];
    var tipY = (tip.y + botPts[segs].y) * 0.5;
    ctx.fillStyle = '#fff9d6';
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(this.time * 6);
    this._drawFourPointStar(ctx, tip.x + 2, tipY, 5 + this.boostAmount * 4.5, this.time * 1.4);

    ctx.restore();
  };

  FlyingCarpet.prototype._drawTassels = function (ctx, edgeX, topY, botY, dir, style) {
    var count = dir < 0 ? 5 : 2;
    var baseLen = dir < 0 ? 22 : 12;
    ctx.save();
    ctx.strokeStyle = style.gold;
    ctx.fillStyle = style.goldDeep;
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i += 1) {
      var frac = count === 1 ? 0.5 : i / (count - 1);
      var sy = topY + (botY - topY) * frac;
      var flutter = Math.sin(this.time * 10 + i * 1.25) * (dir < 0 ? 6.5 : 3.5);
      var ex = edgeX + dir * (baseLen + (dir < 0 ? this.boostAmount * 9 : 0));
      var ey = sy + flutter + (dir < 0 ? 3 : 5);

      ctx.lineWidth = dir < 0 ? 2.4 : 2.0;
      ctx.beginPath();
      ctx.moveTo(edgeX, sy);
      ctx.quadraticCurveTo(edgeX + dir * baseLen * 0.5, sy + flutter * 0.35, ex, ey);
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
