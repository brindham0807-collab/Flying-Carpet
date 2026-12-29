/* global window */
(function (global) {
  'use strict';

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function World(width, height) {
    this.width = width || 1280;
    this.height = height || 720;
    this.time = 0;
    this.scrollSpeed = 48;
    this.stars = [];
    this.cloudsFar = [];
    this.cloudsMid = [];
    this.cloudsNear = [];
    this.islandsFar = [];
    this.islandsMid = [];
    this.birds = [];
    this.motes = [];
    this.petals = [];
    this.windStreaks = [];
    this.caveClustersFar = [];
    this.caveClustersMid = [];
    this.raindrops = [];
    this.lightningTimer = 2.8;
    this.lightningFlash = 0;
    this.lightningBolt = null;
    this.skyLanterns = [];
    this._initEntities();
  }

  World.prototype._initEntities = function () {
    var i;
    this.stars = [];
    for (i = 0; i < 65; i += 1) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.62,
        r: rand(0.7, 2.1),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.1, 2.9)
      });
    }

    this.cloudsFar = [];
    for (i = 0; i < 7; i += 1) {
      this.cloudsFar.push(this._makeCloud('far', rand(0, this.width * 1.2)));
    }

    this.cloudsMid = [];
    for (i = 0; i < 6; i += 1) {
      this.cloudsMid.push(this._makeCloud('mid', rand(0, this.width * 1.25)));
    }

    this.cloudsNear = [];
    for (i = 0; i < 3; i += 1) {
      this.cloudsNear.push(this._makeCloud('near', rand(0, this.width * 1.3)));
    }

    this.islandsFar = [
      this._makeIsland('far', this.width * 0.22, this.height * 0.34, 0.56),
      this._makeIsland('far', this.width * 0.72, this.height * 0.28, 0.48),
      this._makeIsland('far', this.width * 1.08, this.height * 0.44, 0.52)
    ];

    this.islandsMid = [
      this._makeIsland('mid', this.width * 0.16, this.height * 0.62, 0.88),
      this._makeIsland('mid', this.width * 0.62, this.height * 0.68, 1.05),
      this._makeIsland('mid', this.width * 1.06, this.height * 0.55, 0.78)
    ];

    this.birds = [];
    for (i = 0; i < 5; i += 1) {
      this.birds.push({
        x: rand(0, this.width),
        y: rand(this.height * 0.14, this.height * 0.48),
        scale: rand(0.55, 1.0),
        speed: rand(24, 46),
        phase: rand(0, Math.PI * 2)
      });
    }

    this.motes = [];
    for (i = 0; i < 40; i += 1) {
      this.motes.push({
        x: rand(0, this.width),
        y: rand(0, this.height),
        r: rand(1.0, 2.8),
        speedX: rand(12, 34),
        speedY: rand(-14, -4),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.28, 0.82)
      });
    }

    this.petals = [];
    for (i = 0; i < 22; i += 1) {
      this.petals.push({
        x: rand(0, this.width),
        y: rand(0, this.height),
        size: rand(3.2, 6.2),
        speedX: rand(26, 56),
        speedY: rand(12, 26),
        spin: rand(0, Math.PI * 2),
        spinSpeed: rand(-2.2, 2.2),
        swayPhase: rand(0, Math.PI * 2)
      });
    }

    this.windStreaks = [];
    for (i = 0; i < 14; i += 1) {
      this.windStreaks.push({
        x: rand(0, this.width * 1.2),
        y: rand(this.height * 0.1, this.height * 0.88),
        len: rand(75, 165),
        speed: rand(210, 360),
        alpha: rand(0.14, 0.34),
        phase: rand(0, Math.PI * 2),
        amp: rand(4, 11)
      });
    }

    // Parallax glowing blue, purple, and pink crystal formations for Level 3: Crystal Cave
    var colorKeys = ['blue', 'purple', 'pink'];
    this.caveClustersFar = [];
    for (i = 0; i < 9; i += 1) {
      this.caveClustersFar.push({
        x: (this.width / 7.5) * i,
        top: i % 2 === 0,
        scale: rand(0.68, 1.05),
        color: colorKeys[i % 3],
        phase: rand(0, Math.PI * 2),
        speed: 18
      });
    }
    this.caveClustersMid = [];
    for (i = 0; i < 8; i += 1) {
      this.caveClustersMid.push({
        x: (this.width / 6.5) * i + 60,
        top: i % 2 === 1,
        scale: rand(0.85, 1.28),
        color: colorKeys[(i + 1) % 3],
        phase: rand(0, Math.PI * 2),
        speed: 38
      });
    }

    // Animated slanted raindrop streaks for Level 4: Storm Kingdom
    this.raindrops = [];
    for (i = 0; i < 75; i += 1) {
      this.raindrops.push({
        x: rand(0, this.width),
        y: rand(0, this.height),
        len: rand(14, 26),
        speed: rand(520, 760),
        alpha: rand(0.18, 0.42)
      });
    }

    // Glowing floating sky lanterns for Level 5: Sky Temple
    this.skyLanterns = [];
    for (i = 0; i < 16; i += 1) {
      this.skyLanterns.push({
        x: rand(0, this.width),
        y: rand(this.height * 0.14, this.height * 0.92),
        size: rand(5.5, 11),
        speedX: rand(14, 30),
        speedY: rand(10, 22),
        phase: rand(0, Math.PI * 2)
      });
    }
  };

  World.prototype._makeCloud = function (layer, x) {
    var scale = layer === 'far' ? rand(0.75, 1.25) : layer === 'mid' ? rand(0.9, 1.45) : rand(1.15, 1.65);
    var puffs = [];
    var puffCount = layer === 'near' ? 4 : Math.floor(rand(4, 7));
    var span = 120 * scale;
    for (var i = 0; i < puffCount; i += 1) {
      var t = puffCount === 1 ? 0.5 : i / (puffCount - 1);
      var arch = 1 - Math.pow((t - 0.5) * 2, 2);
      puffs.push({
        ox: (t - 0.5) * span + rand(-14, 14) * scale,
        oy: -arch * rand(12, 30) * scale + rand(-4, 6) * scale,
        r: (24 + arch * rand(18, 34)) * scale
      });
    }

    var y;
    if (layer === 'far') {
      y = rand(this.height * 0.14, this.height * 0.56);
    } else if (layer === 'mid') {
      y = rand(this.height * 0.34, this.height * 0.82);
    } else {
      y = rand(this.height * 0.72, this.height * 0.96);
    }

    return {
      layer: layer,
      x: x,
      y: y,
      width: span + 90 * scale,
      speed: layer === 'far' ? rand(10, 18) : layer === 'mid' ? rand(24, 38) : rand(62, 88),
      puffs: puffs,
      bobPhase: rand(0, Math.PI * 2)
    };
  };

  World.prototype._makeIsland = function (layer, x, y, scale) {
    var baseWidth = (layer === 'far' ? 165 : 210) * scale;
    var rockDepth = (layer === 'far' ? 112 : 148) * scale;

    // Generate sculpted rock underside vertices
    var rockPoints = [];
    var leftEdge = -baseWidth * 0.5;
    var rightEdge = baseWidth * 0.5;
    rockPoints.push({ x: leftEdge, y: 0 });
    rockPoints.push({ x: leftEdge * 0.86, y: rockDepth * 0.34 });
    rockPoints.push({ x: leftEdge * 0.62, y: rockDepth * 0.52 });
    rockPoints.push({ x: leftEdge * 0.34, y: rockDepth * 0.82 });
    rockPoints.push({ x: rand(-baseWidth * 0.08, baseWidth * 0.08), y: rockDepth });
    rockPoints.push({ x: rightEdge * 0.32, y: rockDepth * 0.78 });
    rockPoints.push({ x: rightEdge * 0.62, y: rockDepth * 0.5 });
    rockPoints.push({ x: rightEdge * 0.88, y: rockDepth * 0.32 });
    rockPoints.push({ x: rightEdge, y: 0 });

    // Trees on top
    var trees = [];
    var treeCount = Math.floor(rand(2, layer === 'far' ? 4 : 5));
    for (var i = 0; i < treeCount; i += 1) {
      trees.push({
        ox: rand(-baseWidth * 0.36, baseWidth * 0.36),
        height: rand(26, 52) * scale,
        radius: rand(14, 24) * scale,
        hueShift: rand(-0.08, 0.08)
      });
    }

    // Hanging vines
    var vines = [];
    var vineCount = layer === 'far' ? 2 : Math.floor(rand(3, 6));
    for (var v = 0; v < vineCount; v += 1) {
      vines.push({
        ox: rand(-baseWidth * 0.38, baseWidth * 0.38),
        len: rand(26, 62) * scale,
        phase: rand(0, Math.PI * 2)
      });
    }

    // Crystal spire or arch decoration
    var hasCrystal = Math.random() < 0.72;
    var hasWaterfall = layer === 'mid' ? Math.random() < 0.68 : Math.random() < 0.4;
    var hasArch = layer === 'mid' && Math.random() < 0.45;

    return {
      layer: layer,
      x: x,
      y: y,
      scale: scale,
      width: baseWidth,
      rockDepth: rockDepth,
      rockPoints: rockPoints,
      trees: trees,
      vines: vines,
      hasCrystal: hasCrystal,
      crystalOx: rand(-baseWidth * 0.25, baseWidth * 0.25),
      hasWaterfall: hasWaterfall,
      waterfallOx: rand(-baseWidth * 0.2, baseWidth * 0.22),
      hasArch: hasArch,
      archOx: rand(-baseWidth * 0.14, baseWidth * 0.14),
      bobPhase: rand(0, Math.PI * 2),
      bobAmp: layer === 'far' ? rand(4, 8) : rand(6, 12),
      speed: layer === 'far' ? rand(14, 22) : rand(32, 46)
    };
  };

  World.prototype.resize = function (width, height) {
    var prevW = this.width || width;
    var prevH = this.height || height;
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    var sx = this.width / prevW;
    var sy = this.height / prevH;

    var scaleList = function (list) {
      for (var i = 0; i < list.length; i += 1) {
        list[i].x *= sx;
        list[i].y *= sy;
      }
    };
    scaleList(this.cloudsFar);
    scaleList(this.cloudsMid);
    scaleList(this.cloudsNear);
    scaleList(this.islandsFar);
    scaleList(this.islandsMid);
    scaleList(this.birds);
    scaleList(this.motes);
    scaleList(this.petals);
    scaleList(this.windStreaks);
    scaleList(this.caveClustersFar);
    scaleList(this.caveClustersMid);
    scaleList(this.raindrops);
    scaleList(this.skyLanterns);
  };

  World.prototype.update = function (dt, speedFactor) {
    this.time += dt;
    var speedMul = speedFactor || 1;
    var i, c, isl, b, m;

    // Far clouds
    for (i = 0; i < this.cloudsFar.length; i += 1) {
      c = this.cloudsFar[i];
      c.x -= c.speed * speedMul * dt;
      if (c.x < -c.width) {
        this.cloudsFar[i] = this._makeCloud('far', this.width + c.width * 0.65);
      }
    }

    // Mid clouds
    for (i = 0; i < this.cloudsMid.length; i += 1) {
      c = this.cloudsMid[i];
      c.x -= c.speed * speedMul * dt;
      if (c.x < -c.width) {
        this.cloudsMid[i] = this._makeCloud('mid', this.width + c.width * 0.7);
      }
    }

    // Near foreground wisps
    for (i = 0; i < this.cloudsNear.length; i += 1) {
      c = this.cloudsNear[i];
      c.x -= c.speed * speedMul * dt;
      if (c.x < -c.width) {
        this.cloudsNear[i] = this._makeCloud('near', this.width + c.width * 0.75 + rand(80, 260));
      }
    }

    // Far islands
    for (i = 0; i < this.islandsFar.length; i += 1) {
      isl = this.islandsFar[i];
      isl.x -= isl.speed * speedMul * dt;
      if (isl.x < -isl.width * 0.9) {
        this.islandsFar[i] = this._makeIsland(
          'far',
          this.width + rand(120, 280),
          rand(this.height * 0.24, this.height * 0.48),
          rand(0.42, 0.62)
        );
      }
    }

    // Mid islands
    for (i = 0; i < this.islandsMid.length; i += 1) {
      isl = this.islandsMid[i];
      isl.x -= isl.speed * speedMul * dt;
      if (isl.x < -isl.width * 0.9) {
        this.islandsMid[i] = this._makeIsland(
          'mid',
          this.width + rand(140, 340),
          rand(this.height * 0.48, this.height * 0.74),
          rand(0.74, 1.08)
        );
      }
    }

    // Gliding distant birds
    for (i = 0; i < this.birds.length; i += 1) {
      b = this.birds[i];
      b.x -= b.speed * speedMul * dt;
      b.y += Math.sin(this.time * 1.4 + b.phase) * 6 * dt;
      if (b.x < -40) {
        b.x = this.width + rand(40, 200);
        b.y = rand(this.height * 0.14, this.height * 0.46);
      }
    }

    // Floating magic motes
    for (i = 0; i < this.motes.length; i += 1) {
      m = this.motes[i];
      m.x -= m.speedX * speedMul * dt;
      m.y += (m.speedY + Math.sin(this.time * 1.6 + m.phase) * 5) * dt;
      if (m.x < -12) m.x = this.width + 12;
      if (m.y < -12) {
        m.y = this.height + 12;
        m.x = rand(0, this.width);
      }
    }

    // Floating garden blossom petals
    for (i = 0; i < this.petals.length; i += 1) {
      var pt = this.petals[i];
      pt.x -= pt.speedX * speedMul * dt;
      pt.y += (pt.speedY + Math.sin(this.time * 1.8 + pt.swayPhase) * 9) * dt;
      pt.spin += pt.spinSpeed * dt;
      if (pt.x < -16) {
        pt.x = this.width + rand(12, 60);
        pt.y = rand(-20, this.height * 0.85);
      }
      if (pt.y > this.height + 16) {
        pt.y = -16;
        pt.x = rand(0, this.width * 1.2);
      }
    }

    // Flowing wind gust ribbons for Windy Valley
    for (i = 0; i < this.windStreaks.length; i += 1) {
      var ws = this.windStreaks[i];
      ws.x -= ws.speed * speedMul * dt;
      if (ws.x < -ws.len - 40) {
        ws.x = this.width + rand(20, 180);
        ws.y = rand(this.height * 0.1, this.height * 0.88);
      }
    }

    // Scroll Crystal Cave parallax crystal clusters
    var scrollClusters = function (list, width) {
      for (var k = 0; k < list.length; k += 1) {
        var cc = list[k];
        cc.x -= cc.speed * speedMul * dt;
        if (cc.x < -140) {
          cc.x = width + rand(80, 190);
        }
      }
    };
    scrollClusters(this.caveClustersFar, this.width);
    scrollClusters(this.caveClustersMid, this.width);

    // Update animated slanted rain & periodic branching lightning bolts (used in Storm Kingdom)
    for (i = 0; i < this.raindrops.length; i += 1) {
      var rd = this.raindrops[i];
      rd.x -= 160 * dt;
      rd.y += rd.speed * dt;
      if (rd.y > this.height + 28) {
        rd.y = -28;
        rd.x = rand(0, this.width + 180);
      }
      if (rd.x < -30) {
        rd.x = this.width + rand(10, 120);
      }
    }

    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    }
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = rand(3.2, 6.2);
      this.lightningFlash = 0.72;
      this.lightningBolt = this._buildLightningBolt();
    }
    if (this.lightningBolt) {
      this.lightningBolt.life -= dt * 3.8;
      if (this.lightningBolt.life <= 0) {
        this.lightningBolt = null;
      }
    }

    // Drift glowing Sky Temple lanterns softly upward
    for (i = 0; i < this.skyLanterns.length; i += 1) {
      var lt = this.skyLanterns[i];
      lt.x -= lt.speedX * speedMul * dt;
      lt.y -= (lt.speedY + Math.sin(this.time * 1.4 + lt.phase) * 4) * dt;
      if (lt.y < -28 || lt.x < -28) {
        lt.y = this.height + rand(16, 64);
        lt.x = rand(this.width * 0.1, this.width + 120);
      }
    }
  };

  World.prototype.drawBackground = function (ctx, theme, quality) {
    var w = this.width;
    var h = this.height;
    var i;

    // 1. Sky / cavern gradient
    var skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    for (i = 0; i < theme.skyStops.length; i += 1) {
      skyGrad.addColorStop(theme.skyStops[i][0], theme.skyStops[i][1]);
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Special subterranean magical cavern environment for Level 3: Crystal Cave
    if (theme.cave) {
      this._drawCrystalCaveBackground(ctx, w, h, theme, quality);
      return;
    }

    // 2. Twinkling stars
    if (theme.starAlpha > 0) {
      ctx.save();
      for (i = 0; i < this.stars.length; i += 1) {
        var st = this.stars[i];
        var twinkle = 0.55 + 0.45 * Math.sin(this.time * st.speed + st.phase);
        ctx.fillStyle = 'rgba(255, 252, 235, ' + (theme.starAlpha * twinkle).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Soft aurora ribbon for Mystic Twilight
    if (theme.aurora) {
      this._drawAurora(ctx, w, h);
    }

    // 4. Sun or Moon with atmospheric rays (+ sacred golden halo rings in Sky Temple!)
    this._drawCelestialBody(ctx, w, h, theme);
    if (theme.goldenGlow) {
      this._drawSacredSunRings(ctx, w, h, theme);
    }

    // 5. Distant gliding birds
    this._drawBirds(ctx, theme);

    // 6. Far cloud layer
    var farLimit = Math.max(3, Math.round(this.cloudsFar.length * quality.cloudScale));
    for (i = 0; i < farLimit; i += 1) {
      this._drawCloud(ctx, this.cloudsFar[i], theme.cloudFar, 0.72);
    }

    // 7. Far floating islands / alpine mountains / dark fantasy castles / golden Sky Temples
    for (i = 0; i < this.islandsFar.length; i += 1) {
      if (theme.temples) {
        this._drawFloatingTemple(ctx, this.islandsFar[i], theme, 0.8);
      } else if (theme.castles) {
        this._drawFloatingCastle(ctx, this.islandsFar[i], theme, 0.78);
      } else if (theme.mountains) {
        this._drawFloatingMountain(ctx, this.islandsFar[i], theme, 0.78);
      } else {
        this._drawIsland(ctx, this.islandsFar[i], theme, 0.78);
      }
    }

    // 8. Mid atmospheric haze
    var hazeGrad = ctx.createLinearGradient(0, h * 0.45, 0, h);
    hazeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    hazeGrad.addColorStop(1, theme.haze);
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, h * 0.45, w, h * 0.55);

    // Subtle dramatic lightning flash & branching bolt across the Storm Kingdom sky
    if (theme.stormy) {
      if (this.lightningFlash > 0) {
        ctx.fillStyle = 'rgba(196, 228, 255, ' + (this.lightningFlash * 0.24).toFixed(3) + ')';
        ctx.fillRect(0, 0, w, h);
      }
      if (this.lightningBolt) {
        this._drawLightningBolt(ctx, this.lightningBolt);
      }
    }

    // 9. Mid cloud layer
    var midLimit = Math.max(3, Math.round(this.cloudsMid.length * quality.cloudScale));
    for (i = 0; i < midLimit; i += 1) {
      this._drawCloud(ctx, this.cloudsMid[i], theme.cloudMid, 0.88);
    }

    // 10. Hero mid floating islands / alpine mountains / floating castles / golden Sky Temples
    for (i = 0; i < this.islandsMid.length; i += 1) {
      if (theme.temples) {
        this._drawFloatingTemple(ctx, this.islandsMid[i], theme, 0.98);
      } else if (theme.castles) {
        this._drawFloatingCastle(ctx, this.islandsMid[i], theme, 0.96);
      } else if (theme.mountains) {
        this._drawFloatingMountain(ctx, this.islandsMid[i], theme, 0.96);
      } else {
        this._drawIsland(ctx, this.islandsMid[i], theme, 1.0);
      }
    }
  };

  World.prototype.drawForeground = function (ctx, theme, quality) {
    var i;
    // Soft foreground drifting cloud wisps
    var nearLimit = Math.max(1, Math.round(this.cloudsNear.length * quality.cloudScale));
    for (i = 0; i < nearLimit; i += 1) {
      var c = this.cloudsNear[i];
      ctx.save();
      ctx.globalAlpha = 0.46;
      this._drawCloud(ctx, c, theme.cloudNear, 0.55);
      ctx.restore();
    }

    // Ambient floating golden magic motes (or multicolored blue/purple/pink crystal spores in cave!)
    var moteLimit = Math.min(this.motes.length, quality.moteCount);
    ctx.save();
    var caveSporeRGB = ['98, 232, 255', '180, 122, 255', '255, 115, 200'];
    for (i = 0; i < moteLimit; i += 1) {
      var m = this.motes[i];
      var pulse = 0.55 + 0.45 * Math.sin(this.time * 2.4 + m.phase);
      var rgb = theme.cave ? caveSporeRGB[i % 3] : theme.moteColor;
      ctx.fillStyle = 'rgba(' + rgb + ', ' + (m.alpha * pulse).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(m.x, m.y, theme.cave ? m.r * 1.25 : m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Soft blossom petals drifting in the Sky Garden theme
    if (theme.petals) {
      var petalLimit = Math.max(8, Math.round(this.petals.length * quality.particleScale));
      ctx.save();
      for (i = 0; i < petalLimit; i += 1) {
        var pt = this.petals[i];
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.spin);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 206, 226, 0.78)' : 'rgba(255, 232, 240, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Sweeping translucent wind gust ribbons in Windy Valley
    if (theme.windy) {
      var wsLimit = Math.max(5, Math.round(this.windStreaks.length * quality.particleScale));
      ctx.save();
      ctx.lineCap = 'round';
      for (i = 0; i < wsLimit; i += 1) {
        var ws = this.windStreaks[i];
        var wy = ws.y + Math.sin(this.time * 2.2 + ws.phase) * ws.amp;
        var wg = ctx.createLinearGradient(ws.x, wy, ws.x + ws.len, wy);
        wg.addColorStop(0, 'rgba(255, 250, 238, 0)');
        wg.addColorStop(0.5, 'rgba(255, 250, 238, ' + ws.alpha.toFixed(3) + ')');
        wg.addColorStop(1, 'rgba(255, 250, 238, 0)');
        ctx.strokeStyle = wg;
        ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.moveTo(ws.x, wy);
        ctx.quadraticCurveTo(
          ws.x + ws.len * 0.5,
          wy + Math.sin(this.time * 3.4 + ws.phase) * 9,
          ws.x + ws.len,
          wy
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // Animated diagonal rain sheets for Level 4: Storm Kingdom
    if (theme.stormy) {
      var rainLimit = Math.max(25, Math.round(this.raindrops.length * quality.particleScale));
      ctx.save();
      ctx.strokeStyle = 'rgba(196, 228, 255, 0.48)';
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      for (i = 0; i < rainLimit; i += 1) {
        var rd = this.raindrops[i];
        ctx.globalAlpha = rd.alpha;
        ctx.beginPath();
        ctx.moveTo(rd.x, rd.y);
        ctx.lineTo(rd.x - rd.len * 0.28, rd.y + rd.len);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  World.prototype._drawAurora = function (ctx, w, h) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var grad = ctx.createLinearGradient(0, h * 0.06, w, h * 0.34);
    grad.addColorStop(0, 'rgba(92, 232, 198, 0)');
    grad.addColorStop(0.32, 'rgba(92, 232, 198, 0.14)');
    grad.addColorStop(0.6, 'rgba(138, 130, 255, 0.16)');
    grad.addColorStop(1, 'rgba(195, 118, 255, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.18);
    for (var x = 0; x <= w; x += 64) {
      var wave = Math.sin(x * 0.005 + this.time * 0.35) * 26 + Math.cos(x * 0.009 - this.time * 0.2) * 14;
      ctx.lineTo(x, h * 0.16 + wave);
    }
    for (var x2 = w; x2 >= 0; x2 -= 64) {
      var wave2 = Math.sin(x2 * 0.005 + this.time * 0.35 + 0.8) * 32;
      ctx.lineTo(x2, h * 0.3 + wave2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  World.prototype._drawCelestialBody = function (ctx, w, h, theme) {
    var cx = theme.sun.x * w;
    var cy = theme.sun.y * h;
    var r = theme.sun.radius * Math.max(0.75, Math.min(1.25, Math.min(w, h) / 720));

    // Soft rotating sunbeams
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.025);
    ctx.fillStyle = theme.rayColor;
    var rays = 10;
    var rayLen = Math.max(w, h) * 0.52;
    for (var i = 0; i < rays; i += 1) {
      ctx.rotate((Math.PI * 2) / rays);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-rayLen * 0.08, -rayLen);
      ctx.lineTo(rayLen * 0.08, -rayLen);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Outer halo
    var halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 4.4);
    halo.addColorStop(0, theme.sun.glow);
    halo.addColorStop(1, theme.sun.outer);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Core disc
    ctx.fillStyle = theme.sun.core;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Crescent crater touch on Twilight moon
    if (theme.aurora) {
      ctx.save();
      ctx.fillStyle = 'rgba(130, 152, 210, 0.24)';
      ctx.beginPath();
      ctx.arc(cx - r * 0.26, cy - r * 0.14, r * 0.22, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.22, cy + r * 0.2, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  World.prototype._drawBirds = function (ctx, theme) {
    ctx.save();
    ctx.strokeStyle = theme.aurora ? 'rgba(220, 232, 255, 0.45)' : 'rgba(56, 42, 74, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (var i = 0; i < this.birds.length; i += 1) {
      var b = this.birds[i];
      var flap = Math.sin(this.time * 5.2 + b.phase) * 5 * b.scale;
      var wing = 9 * b.scale;
      ctx.beginPath();
      ctx.moveTo(b.x - wing, b.y + flap);
      ctx.quadraticCurveTo(b.x - wing * 0.45, b.y - 5 * b.scale, b.x, b.y);
      ctx.quadraticCurveTo(b.x + wing * 0.45, b.y - 5 * b.scale, b.x + wing, b.y + flap);
      ctx.stroke();
    }
    ctx.restore();
  };

  World.prototype._drawCloud = function (ctx, cloud, palette, opacity) {
    var bobY = Math.sin(this.time * 0.65 + cloud.bobPhase) * 3.5;
    var x = cloud.x;
    var y = cloud.y + bobY;
    var i, p;

    ctx.save();
    ctx.globalAlpha *= opacity;

    // Soft underside shadow puff
    ctx.fillStyle = palette.bottom;
    ctx.beginPath();
    for (i = 0; i < cloud.puffs.length; i += 1) {
      p = cloud.puffs[i];
      ctx.moveTo(x + p.ox + p.r, y + p.oy + p.r * 0.16);
      ctx.arc(x + p.ox, y + p.oy + p.r * 0.16, p.r * 0.96, 0, Math.PI * 2);
    }
    ctx.fill();

    // Mid tone body
    if (palette.mid) {
      ctx.fillStyle = palette.mid;
      ctx.beginPath();
      for (i = 0; i < cloud.puffs.length; i += 1) {
        p = cloud.puffs[i];
        ctx.moveTo(x + p.ox + p.r, y + p.oy);
        ctx.arc(x + p.ox, y + p.oy, p.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Sunlit crown highlight
    ctx.fillStyle = palette.top;
    ctx.beginPath();
    for (i = 0; i < cloud.puffs.length; i += 1) {
      p = cloud.puffs[i];
      ctx.moveTo(x + p.ox + p.r * 0.84, y + p.oy - p.r * 0.18);
      ctx.arc(x + p.ox, y + p.oy - p.r * 0.18, p.r * 0.84, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.restore();
  };

  World.prototype._drawIsland = function (ctx, isl, theme, opacity) {
    var pal = theme.island;
    var s = isl.scale;
    var x = isl.x;
    var y = isl.y + Math.sin(this.time * 0.9 + isl.bobPhase) * isl.bobAmp;
    var w = isl.width;
    var i;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);

    // 1. Waterfall behind lower crags
    if (isl.hasWaterfall) {
      var wfX = isl.waterfallOx;
      var wfW = 14 * s;
      var wfLen = isl.rockDepth * 1.48;
      var wfGrad = ctx.createLinearGradient(0, 0, 0, wfLen);
      wfGrad.addColorStop(0, pal.waterfall);
      wfGrad.addColorStop(0.7, pal.waterfall);
      wfGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(wfX - wfW * 0.5, 4 * s, wfW, wfLen, wfW * 0.45);
      } else {
        ctx.rect(wfX - wfW * 0.5, 4 * s, wfW, wfLen);
      }
      ctx.fill();

      // Animated shimmering water streaks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.lineWidth = Math.max(1, 1.8 * s);
      for (var st = 0; st < 2; st += 1) {
        var offset = ((this.time * 90 + st * 42) % (wfLen * 0.85));
        ctx.beginPath();
        ctx.moveTo(wfX + (st === 0 ? -2.4 : 2.6) * s, offset);
        ctx.lineTo(wfX + (st === 0 ? -2.4 : 2.6) * s, offset + 18 * s);
        ctx.stroke();
      }
    }

    // 2. Hanging swaying vines
    ctx.strokeStyle = pal.grassDark;
    ctx.lineWidth = Math.max(1.2, 2.2 * s);
    ctx.lineCap = 'round';
    for (i = 0; i < isl.vines.length; i += 1) {
      var v = isl.vines[i];
      var sway = Math.sin(this.time * 1.6 + v.phase) * 7 * s;
      ctx.beginPath();
      ctx.moveTo(v.ox, 4 * s);
      ctx.quadraticCurveTo(v.ox + sway * 0.6, v.len * 0.5, v.ox + sway, v.len);
      ctx.stroke();
    }

    // 3. Sculpted rocky underside
    var rockGrad = ctx.createLinearGradient(-w * 0.4, 0, w * 0.4, isl.rockDepth);
    rockGrad.addColorStop(0, pal.rockLight);
    rockGrad.addColorStop(0.55, pal.rockMid);
    rockGrad.addColorStop(1, pal.rockDark);
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(isl.rockPoints[0].x, isl.rockPoints[0].y);
    for (i = 1; i < isl.rockPoints.length; i += 1) {
      ctx.lineTo(isl.rockPoints[i].x, isl.rockPoints[i].y);
    }
    ctx.closePath();
    ctx.fill();

    // Faceted rock highlight plane
    ctx.fillStyle = pal.rim;
    ctx.beginPath();
    ctx.moveTo(isl.rockPoints[0].x, 0);
    ctx.lineTo(isl.rockPoints[1].x, isl.rockPoints[1].y);
    ctx.lineTo(-w * 0.08, isl.rockDepth * 0.72);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Ancient stone arch ruin (on selected mid islands)
    if (isl.hasArch) {
      var ax = isl.archOx;
      ctx.fillStyle = pal.rockLight;
      ctx.fillRect(ax - 22 * s, -44 * s, 9 * s, 44 * s);
      ctx.fillRect(ax + 13 * s, -44 * s, 9 * s, 44 * s);
      ctx.beginPath();
      ctx.arc(ax, -44 * s, 22 * s, Math.PI, 0);
      ctx.lineWidth = 8 * s;
      ctx.strokeStyle = pal.rockLight;
      ctx.stroke();
    }

    // 4. Stylized fantasy trees
    for (i = 0; i < isl.trees.length; i += 1) {
      var tr = isl.trees[i];
      ctx.fillStyle = pal.trunk;
      ctx.fillRect(tr.ox - 3.5 * s, -tr.height * 0.65, 7 * s, tr.height * 0.75);

      ctx.fillStyle = pal.foliageDark;
      ctx.beginPath();
      ctx.arc(tr.ox + 2 * s, -tr.height * 0.72, tr.radius * 0.92, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.foliageMid;
      ctx.beginPath();
      ctx.arc(tr.ox, -tr.height * 0.84, tr.radius * 0.96, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.foliageLight;
      ctx.beginPath();
      ctx.arc(tr.ox - tr.radius * 0.25, -tr.height * 0.94, tr.radius * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Glowing magic crystal spire
    if (isl.hasCrystal) {
      var crX = isl.crystalOx;
      var crH = 38 * s;
      var glowR = 34 * s;
      var glow = ctx.createRadialGradient(crX, -crH * 0.55, 2, crX, -crH * 0.55, glowR);
      glow.addColorStop(0, pal.crystalGlow);
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(crX, -crH * 0.55, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.crystal;
      ctx.beginPath();
      ctx.moveTo(crX, -crH);
      ctx.lineTo(crX + 10 * s, -crH * 0.4);
      ctx.lineTo(crX + 6 * s, 2 * s);
      ctx.lineTo(crX - 6 * s, 2 * s);
      ctx.lineTo(crX - 10 * s, -crH * 0.4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(crX, -crH);
      ctx.lineTo(crX - 10 * s, -crH * 0.4);
      ctx.lineTo(crX - 1 * s, -crH * 0.3);
      ctx.closePath();
      ctx.fill();
    }

    // 6. Lush grassy rounded crown cap
    ctx.fillStyle = pal.grassDark;
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, w * 0.53, 18 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.grassMid;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.52, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.grassTop;
    ctx.beginPath();
    ctx.ellipse(-w * 0.04, -5 * s, w * 0.46, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  World.prototype._drawFloatingMountain = function (ctx, isl, theme, opacity) {
    var pal = theme.island;
    var s = isl.scale;
    var x = isl.x;
    var y = isl.y + Math.sin(this.time * 0.75 + isl.bobPhase) * (isl.bobAmp * 0.85);
    var w = isl.width * 1.12;
    var peakH = 108 * s;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);

    // 1. Dramatic long cascading waterfall plunging into valley mist
    var wfX = isl.waterfallOx * 0.65;
    var wfW = 16 * s;
    var wfLen = isl.rockDepth * 1.85;
    var wfGrad = ctx.createLinearGradient(0, 0, 0, wfLen);
    wfGrad.addColorStop(0, pal.waterfall);
    wfGrad.addColorStop(0.62, pal.waterfall);
    wfGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = wfGrad;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(wfX - wfW * 0.5, -2 * s, wfW, wfLen, wfW * 0.45);
    } else {
      ctx.rect(wfX - wfW * 0.5, -2 * s, wfW, wfLen);
    }
    ctx.fill();

    // Animated rushing waterfall sheen streaks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = Math.max(1.1, 2.0 * s);
    for (var st = 0; st < 3; st += 1) {
      var offset = (this.time * 135 + st * 38) % (wfLen * 0.82);
      ctx.beginPath();
      ctx.moveTo(wfX + (st - 1) * 3.8 * s, offset);
      ctx.lineTo(wfX + (st - 1) * 3.8 * s, offset + 22 * s);
      ctx.stroke();
    }

    // Soft mist puff where waterfall spills off the cliff rim
    ctx.fillStyle = 'rgba(240, 252, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(wfX, 4 * s, wfW * 1.15, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Jagged floating canyon underside
    var rockGrad = ctx.createLinearGradient(-w * 0.4, 0, w * 0.4, isl.rockDepth * 1.1);
    rockGrad.addColorStop(0, pal.rockLight);
    rockGrad.addColorStop(0.5, pal.rockMid);
    rockGrad.addColorStop(1, pal.rockDark);
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.4, isl.rockDepth * 0.42);
    ctx.lineTo(-w * 0.22, isl.rockDepth * 0.72);
    ctx.lineTo(-w * 0.04, isl.rockDepth * 1.12);
    ctx.lineTo(w * 0.16, isl.rockDepth * 0.82);
    ctx.lineTo(w * 0.36, isl.rockDepth * 0.48);
    ctx.lineTo(w * 0.5, 0);
    ctx.closePath();
    ctx.fill();

    // Warm sunlit left underside cliff facet
    ctx.fillStyle = pal.rim;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.4, isl.rockDepth * 0.42);
    ctx.lineTo(-w * 0.06, isl.rockDepth * 0.9);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // 3. Towering twin alpine mountain peaks rising above the floating ridge
    // Back secondary peak
    ctx.fillStyle = pal.rockMid;
    ctx.beginPath();
    ctx.moveTo(-w * 0.02, 2 * s);
    ctx.lineTo(w * 0.24, -peakH * 0.72);
    ctx.lineTo(w * 0.48, 2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3e8';
    ctx.beginPath();
    ctx.moveTo(w * 0.13, -peakH * 0.38);
    ctx.lineTo(w * 0.24, -peakH * 0.72);
    ctx.lineTo(w * 0.35, -peakH * 0.36);
    ctx.lineTo(w * 0.25, -peakH * 0.44);
    ctx.closePath();
    ctx.fill();

    // Primary hero peak
    ctx.fillStyle = pal.rockDark;
    ctx.beginPath();
    ctx.moveTo(-w * 0.46, 2 * s);
    ctx.lineTo(-w * 0.1, -peakH);
    ctx.lineTo(w * 0.26, 2 * s);
    ctx.closePath();
    ctx.fill();

    // Sunlit warm face of main peak
    ctx.fillStyle = pal.rockLight;
    ctx.beginPath();
    ctx.moveTo(-w * 0.46, 2 * s);
    ctx.lineTo(-w * 0.1, -peakH);
    ctx.lineTo(-w * 0.04, 2 * s);
    ctx.closePath();
    ctx.fill();

    // Snow-dusted sunlit peak crown
    ctx.fillStyle = '#fff8ef';
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, -peakH * 0.62);
    ctx.lineTo(-w * 0.1, -peakH);
    ctx.lineTo(w * 0.05, -peakH * 0.6);
    ctx.lineTo(-w * 0.06, -peakH * 0.68);
    ctx.lineTo(-w * 0.15, -peakH * 0.56);
    ctx.closePath();
    ctx.fill();

    // 4. Piney alpine ridge shelf
    ctx.fillStyle = pal.grassDark;
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, w * 0.52, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.grassMid;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.5, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.grassTop;
    ctx.beginPath();
    ctx.ellipse(-w * 0.08, -4 * s, w * 0.36, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  World.prototype._drawCrystalCaveBackground = function (ctx, w, h, theme) {
    var i;
    var pal = theme.crystalColors;

    // 1. Soft atmospheric radial cave glows (blue, purple, pink pools of magical light)
    var pools = [
      { x: w * 0.22, y: h * 0.42, r: Math.max(w, h) * 0.34, color: 'rgba(98, 232, 255, 0.16)' },
      { x: w * 0.56, y: h * 0.35, r: Math.max(w, h) * 0.38, color: 'rgba(180, 122, 255, 0.18)' },
      { x: w * 0.84, y: h * 0.62, r: Math.max(w, h) * 0.32, color: 'rgba(255, 115, 200, 0.16)' }
    ];
    for (i = 0; i < pools.length; i += 1) {
      var pl = pools[i];
      var pg = ctx.createRadialGradient(pl.x, pl.y, 12, pl.x, pl.y, pl.r);
      pg.addColorStop(0, pl.color);
      pg.addColorStop(1, 'rgba(20, 14, 52, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Volumetric slanted light shafts piercing down through cave fissures
    ctx.save();
    for (i = 0; i < 4; i += 1) {
      var bx = w * (0.14 + i * 0.24) + Math.sin(this.time * 0.3 + i) * 18;
      var bw = 85 + (i % 2) * 38;
      var bg = ctx.createLinearGradient(bx, 0, bx + 90, h * 0.85);
      var tint = i % 3 === 0 ? '98, 232, 255' : i % 3 === 1 ? '180, 122, 255' : '255, 115, 200';
      bg.addColorStop(0, 'rgba(' + tint + ', 0.15)');
      bg.addColorStop(0.55, 'rgba(' + tint + ', 0.05)');
      bg.addColorStop(1, 'rgba(' + tint + ', 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.35, 0);
      ctx.lineTo(bx + bw * 0.35, 0);
      ctx.lineTo(bx + bw * 1.15 + 90, h * 0.88);
      ctx.lineTo(bx - bw * 0.15 + 90, h * 0.88);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Distant glowing ceiling stalactites & cavern arch ridge
    ctx.fillStyle = '#141036';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    var stepX = 64;
    for (var x = 0; x <= w + stepX; x += stepX) {
      var scrollF = x + this.time * 14;
      var drop = 48 + Math.abs(Math.sin(scrollF * 0.011)) * 68 + Math.abs(Math.cos(scrollF * 0.023)) * 28;
      ctx.lineTo(x, drop);
    }
    ctx.lineTo(w, 0);
    ctx.closePath();
    ctx.fill();

    // Distant floor stalagmite ridge
    ctx.fillStyle = '#110d30';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (x = 0; x <= w + stepX; x += stepX) {
      var scrollB = x + this.time * 16;
      var rise = 52 + Math.abs(Math.cos(scrollB * 0.012)) * 62 + Math.abs(Math.sin(scrollB * 0.021)) * 26;
      ctx.lineTo(x, h - rise);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // 4. Far glowing blue, purple & pink crystal clusters
    for (i = 0; i < this.caveClustersFar.length; i += 1) {
      var cf = this.caveClustersFar[i];
      this._drawCrystalCluster(ctx, cf.x, cf.top ? 26 : h - 22, cf.scale * 0.8, cf.top ? 1 : -1, pal[cf.color], cf.phase, 0.72);
    }

    // 5. Shimmering lower subterranean mist reflection
    var floorMist = ctx.createLinearGradient(0, h * 0.76, 0, h);
    floorMist.addColorStop(0, 'rgba(30, 120, 165, 0)');
    floorMist.addColorStop(1, 'rgba(84, 210, 255, 0.22)');
    ctx.fillStyle = floorMist;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);

    // 6. Mid glowing blue, purple & pink hero crystal clusters
    for (i = 0; i < this.caveClustersMid.length; i += 1) {
      var cm = this.caveClustersMid[i];
      this._drawCrystalCluster(ctx, cm.x, cm.top ? 18 : h - 14, cm.scale, cm.top ? 1 : -1, pal[cm.color], cm.phase, 0.96);
    }
  };

  World.prototype._drawCrystalCluster = function (ctx, x, y, scale, dirY, colors, phase, opacity) {
    // dirY: +1 hangs down from ceiling, -1 rises up from cavern floor
    var pulse = 0.84 + 0.16 * Math.sin(this.time * 2.4 + phase);
    var s = scale;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);

    // Soft bioluminescent halo behind the crystal cluster
    var glowR = 72 * s * pulse;
    var glow = ctx.createRadialGradient(0, dirY * 36 * s, 6, 0, dirY * 36 * s, glowR);
    glow.addColorStop(0, colors.glow);
    glow.addColorStop(1, 'rgba(20, 14, 52, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, dirY * 36 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Draw 3 faceted crystal spikes at charming fan angles
    var spikes = [
      { ox: -18 * s, angle: -0.32 * dirY, w: 14 * s, h: 66 * s },
      { ox: 0, angle: 0.04 * dirY, w: 19 * s, h: 98 * s },
      { ox: 20 * s, angle: 0.36 * dirY, w: 13 * s, h: 60 * s }
    ];
    for (var i = 0; i < spikes.length; i += 1) {
      var sp = spikes[i];
      ctx.save();
      ctx.translate(sp.ox, 0);
      ctx.rotate(sp.angle);

      // Crystal main faceted silhouette
      ctx.beginPath();
      ctx.moveTo(-sp.w * 0.5, 0);
      ctx.lineTo(-sp.w * 0.42, dirY * sp.h * 0.72);
      ctx.lineTo(0, dirY * sp.h);
      ctx.lineTo(sp.w * 0.42, dirY * sp.h * 0.72);
      ctx.lineTo(sp.w * 0.5, 0);
      ctx.closePath();

      var cg = ctx.createLinearGradient(-sp.w * 0.5, 0, sp.w * 0.5, dirY * sp.h);
      cg.addColorStop(0, colors.dark);
      cg.addColorStop(0.55, colors.core);
      cg.addColorStop(1, colors.light);
      ctx.fillStyle = cg;
      ctx.fill();

      // Bright specular left facet
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.moveTo(-sp.w * 0.42, dirY * sp.h * 0.72);
      ctx.lineTo(0, dirY * sp.h);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      // Sharp luminous crystal edge
      ctx.strokeStyle = colors.light;
      ctx.globalAlpha = opacity * 0.72;
      ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.stroke();

      ctx.restore();
    }

    // Glowing floating golden sky lanterns for Level 5: Sky Temple
    if (theme.goldenGlow) {
      var ltLimit = Math.max(8, Math.round(this.skyLanterns.length * quality.particleScale));
      ctx.save();
      for (i = 0; i < ltLimit; i += 1) {
        var lt = this.skyLanterns[i];
        var swayX = lt.x + Math.sin(this.time * 1.8 + lt.phase) * 5;
        var pulse = 0.8 + 0.2 * Math.sin(this.time * 3.5 + lt.phase);
        var lg = ctx.createRadialGradient(swayX, lt.y, 1, swayX, lt.y, lt.size * 3.2 * pulse);
        lg.addColorStop(0, 'rgba(255, 240, 152, 0.72)');
        lg.addColorStop(0.5, 'rgba(255, 198, 72, 0.26)');
        lg.addColorStop(1, 'rgba(255, 180, 60, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(swayX, lt.y, lt.size * 3.2 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff5bf';
        ctx.beginPath();
        ctx.ellipse(swayX, lt.y, lt.size * 0.58, lt.size * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  };

  World.prototype._drawSacredSunRings = function (ctx, w, h, theme) {
    var cx = theme.sun.x * w;
    var cy = theme.sun.y * h;
    var r = theme.sun.radius * Math.max(0.75, Math.min(1.25, Math.min(w, h) / 720));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 242, 180, 0.34)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(this.time * 0.08);
    ctx.strokeStyle = 'rgba(255, 248, 210, 0.42)';
    ctx.setLineDash([12, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };

  World.prototype._drawFloatingTemple = function (ctx, isl, theme, opacity) {
    var pal = theme.island;
    var s = isl.scale;
    var x = isl.x;
    var y = isl.y + Math.sin(this.time * 0.68 + isl.bobPhase) * (isl.bobAmp * 0.75);
    var w = isl.width * 1.15;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);

    // 1. Magical twin cascading waterfalls pouring symmetrically off the marble terrace
    var wfOffsets = [-w * 0.3, w * 0.3];
    for (var wf = 0; wf < wfOffsets.length; wf += 1) {
      var wfX = wfOffsets[wf];
      var wfW = 14 * s;
      var wfLen = isl.rockDepth * 1.7;
      var wfGrad = ctx.createLinearGradient(0, 0, 0, wfLen);
      wfGrad.addColorStop(0, pal.waterfall);
      wfGrad.addColorStop(0.65, 'rgba(182, 248, 255, 0.65)');
      wfGrad.addColorStop(1, 'rgba(255, 248, 210, 0)');
      ctx.fillStyle = wfGrad;
      ctx.fillRect(wfX - wfW * 0.5, 2 * s, wfW, wfLen);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = Math.max(1.2, 1.9 * s);
      for (var st = 0; st < 2; st += 1) {
        var off = (this.time * 115 + st * 38 + wf * 20) % (wfLen * 0.82);
        ctx.beginPath();
        ctx.moveTo(wfX + (st === 0 ? -2.5 : 2.5) * s, off);
        ctx.lineTo(wfX + (st === 0 ? -2.5 : 2.5) * s, off + 20 * s);
        ctx.stroke();
      }
    }

    // 2. Sculpted ivory-marble floating island underside
    var rockGrad = ctx.createLinearGradient(-w * 0.4, 0, w * 0.4, isl.rockDepth);
    rockGrad.addColorStop(0, pal.rockLight);
    rockGrad.addColorStop(0.55, pal.rockMid);
    rockGrad.addColorStop(1, pal.rockDark);
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.4, isl.rockDepth * 0.4);
    ctx.lineTo(-w * 0.16, isl.rockDepth * 0.78);
    ctx.lineTo(0, isl.rockDepth * 1.05);
    ctx.lineTo(w * 0.2, isl.rockDepth * 0.76);
    ctx.lineTo(w * 0.42, isl.rockDepth * 0.38);
    ctx.lineTo(w * 0.5, 0);
    ctx.closePath();
    ctx.fill();

    // Soft golden underside glow aura
    var goldAura = ctx.createRadialGradient(0, -34 * s, 10 * s, 0, -34 * s, 96 * s);
    goldAura.addColorStop(0, 'rgba(255, 232, 140, 0.36)');
    goldAura.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = goldAura;
    ctx.beginPath();
    ctx.arc(0, -34 * s, 96 * s, 0, Math.PI * 2);
    ctx.fill();

    // 3. Stepped ivory-and-gold marble terrace base
    ctx.fillStyle = '#f5ecd8';
    ctx.fillRect(-w * 0.46, -8 * s, w * 0.92, 12 * s);
    ctx.fillStyle = '#ffd66b';
    ctx.fillRect(-w * 0.46, -11 * s, w * 0.92, 3.5 * s);
    ctx.fillStyle = '#e8dac2';
    ctx.fillRect(-w * 0.36, -18 * s, w * 0.72, 8 * s);

    // 4. Gleaming fluted golden pillars
    var pillarXs = [-w * 0.28, -w * 0.12, w * 0.12, w * 0.28];
    for (var p = 0; p < pillarXs.length; p += 1) {
      var px = pillarXs[p];
      var pg = ctx.createLinearGradient(px - 6 * s, 0, px + 6 * s, 0);
      pg.addColorStop(0, '#c8861e');
      pg.addColorStop(0.45, '#fff0ad');
      pg.addColorStop(1, '#b87414');
      ctx.fillStyle = pg;
      ctx.fillRect(px - 5 * s, -66 * s, 10 * s, 49 * s);
      // Ornate gold capital & base
      ctx.fillStyle = '#ffe585';
      ctx.fillRect(px - 7.5 * s, -69 * s, 15 * s, 4 * s);
      ctx.fillRect(px - 7.5 * s, -20 * s, 15 * s, 4 * s);
    }

    // Glowing sanctuary core gem suspended between center pillars
    var corePulse = 0.8 + 0.2 * Math.sin(this.time * 4.5 + isl.bobPhase);
    ctx.fillStyle = 'rgba(130, 248, 255, ' + corePulse.toFixed(2) + ')';
    ctx.beginPath();
    ctx.arc(0, -44 * s, 10 * s * corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -44 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();

    // 5. Sweeping ornate golden pagoda/dome roof + celestial lotus spire
    var roofGrad = ctx.createLinearGradient(0, -108 * s, 0, -64 * s);
    roofGrad.addColorStop(0, '#fff2b0');
    roofGrad.addColorStop(0.5, '#f2b83e');
    roofGrad.addColorStop(1, '#ba7616');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -66 * s);
    ctx.quadraticCurveTo(-w * 0.2, -74 * s, -w * 0.16, -86 * s);
    ctx.quadraticCurveTo(0, -112 * s, w * 0.16, -86 * s);
    ctx.quadraticCurveTo(w * 0.2, -74 * s, w * 0.42, -66 * s);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#fff5cf';
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    ctx.stroke();

    // Glowing celestial sun spire crowning the temple
    ctx.fillStyle = '#ffe682';
    ctx.fillRect(-2.5 * s, -124 * s, 5 * s, 24 * s);
    ctx.fillStyle = '#fffef0';
    ctx.beginPath();
    ctx.arc(0, -128 * s, 7 * s * corePulse, 0, Math.PI * 2);
    ctx.fill();

    // Hanging glowing golden lanterns beneath temple eaves
    ctx.fillStyle = '#ffe585';
    ctx.beginPath();
    ctx.arc(-w * 0.36, -54 * s, 4.5 * s * corePulse, 0, Math.PI * 2);
    ctx.arc(w * 0.36, -54 * s, 4.5 * s * corePulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  World.prototype._buildLightningBolt = function () {
    var startX = rand(this.width * 0.16, this.width * 0.84);
    var segs = [];
    var x = startX;
    var y = 0;
    var targetY = rand(this.height * 0.44, this.height * 0.68);
    while (y < targetY) {
      var nx = x + rand(-28, 28);
      var ny = y + rand(28, 52);
      segs.push({ x1: x, y1: y, x2: nx, y2: ny, main: true });
      if (Math.random() < 0.34) {
        var bx = nx + rand(-42, 42);
        var by = ny + rand(22, 48);
        segs.push({ x1: nx, y1: ny, x2: bx, y2: by, main: false });
      }
      x = nx;
      y = ny;
    }
    return { segs: segs, life: 1 };
  };

  World.prototype._drawLightningBolt = function (ctx, bolt) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, bolt.life);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Wide electric blue glow
    ctx.strokeStyle = 'rgba(130, 224, 255, 0.58)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (var i = 0; i < bolt.segs.length; i += 1) {
      var s = bolt.segs[i];
      if (!s.main) continue;
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
    }
    ctx.stroke();

    // Crisp bright white-cyan core
    ctx.strokeStyle = '#f2fbff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (i = 0; i < bolt.segs.length; i += 1) {
      var sb = bolt.segs[i];
      ctx.moveTo(sb.x1, sb.y1);
      ctx.lineTo(sb.x2, sb.y2);
    }
    ctx.stroke();
    ctx.restore();
  };

  World.prototype._drawFloatingCastle = function (ctx, isl, theme, opacity) {
    var pal = theme.island;
    var s = isl.scale;
    var x = isl.x;
    var y = isl.y + Math.sin(this.time * 0.72 + isl.bobPhase) * (isl.bobAmp * 0.75);
    var w = isl.width * 1.08;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);

    // 1. Jagged dark floating rock pedestal beneath the castle
    var rockGrad = ctx.createLinearGradient(-w * 0.4, 0, w * 0.4, isl.rockDepth);
    rockGrad.addColorStop(0, pal.rockLight);
    rockGrad.addColorStop(0.55, pal.rockMid);
    rockGrad.addColorStop(1, pal.rockDark);
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.42, isl.rockDepth * 0.36);
    ctx.lineTo(-w * 0.18, isl.rockDepth * 0.74);
    ctx.lineTo(0, isl.rockDepth * 1.04);
    ctx.lineTo(w * 0.24, isl.rockDepth * 0.72);
    ctx.lineTo(w * 0.44, isl.rockDepth * 0.34);
    ctx.lineTo(w * 0.5, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle cool moonlit left rim
    ctx.strokeStyle = 'rgba(176, 222, 255, 0.38)';
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.42, isl.rockDepth * 0.36);
    ctx.lineTo(-w * 0.18, isl.rockDepth * 0.74);
    ctx.stroke();

    // 2. Gothic floating castle silhouette & towers
    ctx.fillStyle = '#252c4a';
    // Central keep body
    ctx.fillRect(-34 * s, -48 * s, 68 * s, 50 * s);
    // Left turret
    ctx.fillRect(-62 * s, -68 * s, 26 * s, 70 * s);
    // Right turret
    ctx.fillRect(36 * s, -62 * s, 26 * s, 64 * s);
    // Tall central spire
    ctx.fillRect(-14 * s, -92 * s, 28 * s, 50 * s);

    // Pointed slate roofs
    ctx.fillStyle = '#141930';
    // Center roof spire
    ctx.beginPath();
    ctx.moveTo(-20 * s, -90 * s);
    ctx.lineTo(0, -134 * s);
    ctx.lineTo(20 * s, -90 * s);
    ctx.closePath();
    ctx.fill();
    // Left spire
    ctx.beginPath();
    ctx.moveTo(-66 * s, -66 * s);
    ctx.lineTo(-49 * s, -102 * s);
    ctx.lineTo(-32 * s, -66 * s);
    ctx.closePath();
    ctx.fill();
    // Right spire
    ctx.beginPath();
    ctx.moveTo(32 * s, -60 * s);
    ctx.lineTo(49 * s, -94 * s);
    ctx.lineTo(66 * s, -60 * s);
    ctx.closePath();
    ctx.fill();

    // Subtle moonlit edge highlights on castle towers for crisp dark-fantasy depth
    ctx.strokeStyle = 'rgba(164, 214, 255, 0.42)';
    ctx.lineWidth = Math.max(1, 1.5 * s);
    ctx.beginPath();
    ctx.moveTo(-62 * s, 0);
    ctx.lineTo(-62 * s, -68 * s);
    ctx.lineTo(-49 * s, -102 * s);
    ctx.moveTo(-14 * s, -48 * s);
    ctx.lineTo(-14 * s, -92 * s);
    ctx.lineTo(0, -134 * s);
    ctx.stroke();

    // Warm glowing amber Gothic windows (vivid figure-ground contrast!)
    var flicker = 0.8 + 0.2 * Math.sin(this.time * 4.2 + isl.bobPhase);
    ctx.fillStyle = 'rgba(255, 208, 102, ' + flicker.toFixed(2) + ')';
    var wins = [
      { wx: -53, wy: -54, ww: 8, wh: 13 },
      { wx: 45, wy: -48, ww: 8, wh: 13 },
      { wx: -5, wy: -78, ww: 10, wh: 15 },
      { wx: -18, wy: -32, ww: 9, wh: 14 },
      { wx: 9, wy: -32, ww: 9, wh: 14 }
    ];
    for (var i = 0; i < wins.length; i += 1) {
      var wn = wins[i];
      ctx.fillRect(wn.wx * s, wn.wy * s, wn.ww * s, wn.wh * s);
    }

    // Fluttering storm banner off central spire
    var bWave = Math.sin(this.time * 6.5 + isl.bobPhase) * 4 * s;
    ctx.strokeStyle = '#ff6b98';
    ctx.lineWidth = Math.max(1.8, 3.2 * s);
    ctx.beginPath();
    ctx.moveTo(0, -130 * s);
    ctx.quadraticCurveTo(14 * s, -132 * s + bWave, 26 * s, -126 * s - bWave * 0.5);
    ctx.stroke();

    // Dark mossy cliff ledge cap
    ctx.fillStyle = pal.grassDark;
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, w * 0.52, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.grassMid;
    ctx.beginPath();
    ctx.ellipse(-w * 0.05, -2 * s, w * 0.44, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  global.G0437 = global.G0437 || {};
  global.G0437.World = World;
})(window);
