/* =========================================================
   25计科四班 · 2026 → 2027 跨年特别企划
   - 仅在 2026-12-31（跨年夜）+ 2027-01-01（元旦）两天生效（按访问者本地日期）
   - 两天全站红色主题由 festival.js 负责（已加入 RED_DATES），本文件负责：
     1) 跨年动画：只保留一个「2026 → 2027」数字翻年动画——
        旧年份 2026 向上翻转淡出，新年份 2027 从下方翻开，金色金属字 + 流光扫过；
        两天每次进入页面都会播放；00:00:00 跨年瞬间自动再播一次并配合烟花齐放
     2) 全屏烟花：牡丹 / 菊花 / 垂柳金瀑 / 圆环 / 双环 / 棕榈 / 电光 / 爱心，
        自下而上发射 + 二次爆闪；跨年夜晚上、元旦全天都有
     3) 底部胶囊：实时倒计时（12-31）/「2027 新年快乐」（01-01），
        点击胶囊或页面空白处可放烟花
   - 减弱动态偏好：不创建烟花画布与翻年动画，只保留底部胶囊
   ========================================================= */
(function () {
  'use strict';

  var NY_DATES = { '2026-12-31': 'eve', '2027-01-01': 'day' };
  var MIDNIGHT = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
  var TAU = Math.PI * 2;
  var WISH_TEXT = '希望计科四班的每一位你们，都能在新的一年里有新的创造，新的认识，新的运气，新的情绪。祝愿我们大家每一天都健健康康，开开心心的，幸福且充实！';
  var WISH_STEP = 40;

  /* ---------------- 颜色板（红金喜庆 + 玫瑰 + 少量冷色点缀） ---------------- */
  var GOLD = [255, 214, 107], CREAM = [255, 245, 220], AMBER = [255, 173, 72], CORAL = [255, 138, 101],
      ROSE = [255, 156, 178], PINK = [255, 122, 168], RED = [255, 104, 96], MINT = [168, 240, 224],
      SKY = [160, 220, 255], VIOLET = [196, 170, 255], WHITE = [255, 252, 240];
  var PALETTE = [GOLD, GOLD, GOLD, AMBER, AMBER, CREAM, CREAM, CORAL, CORAL, ROSE, ROSE, PINK, RED, RED, MINT, SKY, VIOLET];
  var HEART_PALETTE = [ROSE, PINK, ROSE, CORAL, GOLD];

  var state = {
    active: false, built: false, reduce: false, mode: null, key: '',
    skew: 0, tickT: 0, resizeT: 0, introTimer: 0,
    stage: null, dock: null, pill: null, pillTxt: null,
    lanternEl: null, lastMobile: false,
    wishEl: null, wishTxt: null, wishT: 0,
    stageOn: false, flipPlaying: false, lastPill: '', stageT: [], intensity: 'eve'
  };

  var fw = {
    canvas: null, ctx: null, w: 0, h: 0, dpr: 1, scale: 1,
    running: false, raf: 0, last: 0, next: 0, ema: 0, quality: 1,
    rockets: [], sparks: [], flashes: [], pending: []
  };

  /* ---------------- 工具 ---------------- */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  }
  function nowMs() { return Date.now() + state.skew; }
  function remainText(remain) {
    var s = Math.max(0, Math.floor(remain / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(ss);
  }
  function later(fn, ms) {
    var id = setTimeout(function () {
      if (!state.active) return;
      fn();
    }, ms);
    state.stageT.push(id);
    return id;
  }
  function clearStageTimers() {
    for (var i = 0; i < state.stageT.length; i++) clearTimeout(state.stageT[i]);
    state.stageT = [];
  }

  /* =========================================================
     一、烟花引擎（Canvas 2D）
     ========================================================= */
  function maxSparks() { return fw.w < 560 ? 640 : 1180; }

  function resizeCanvas() {
    if (!fw.canvas || !fw.ctx) return;
    fw.w = window.innerWidth || document.documentElement.clientWidth || 390;
    fw.h = window.innerHeight || document.documentElement.clientHeight || 844;
    fw.dpr = Math.min(window.devicePixelRatio || 1, 2);
    fw.canvas.width = Math.max(1, Math.round(fw.w * fw.dpr));
    fw.canvas.height = Math.max(1, Math.round(fw.h * fw.dpr));
    fw.canvas.style.width = fw.w + 'px';
    fw.canvas.style.height = fw.h + 'px';
    fw.ctx.setTransform(fw.dpr, 0, 0, fw.dpr, 0, 0);
    fw.scale = clamp(Math.min(fw.w, fw.h) / 760, 0.62, 1.12);
  }

  function onResize() {
    if (!state.active) return;
    clearTimeout(state.resizeT);
    state.resizeT = setTimeout(function () {
      if (!state.active) return;
      resizeCanvas();
      var mobile = window.innerWidth <= 820;
      if (state.lanternEl && mobile !== state.lastMobile) {
        state.lastMobile = mobile;
        spawnLanterns();
      }
    }, 200);
  }

  function pickType() {
    var r = Math.random();
    if (r < 0.21) return 'peony';
    if (r < 0.41) return 'chrysanthemum';
    if (r < 0.53) return 'willow';
    if (r < 0.66) return 'ring';
    if (r < 0.78) return 'double';
    if (r < 0.86) return 'palm';
    if (r < 0.92) return 'crackle';
    return 'heart';
  }

  function makeRocket(opts) {
    opts = opts || {};
    var g = 560;
    var x, vx, vy, scale;
    if (typeof opts.x === 'number' && typeof opts.y === 'number') {
      /* 点哪放哪：从底部飞向点击处 */
      var sx = clamp(opts.x + rand(-80, 80), fw.w * 0.06, fw.w * 0.94);
      var ty = clamp(opts.y, fw.h * 0.08, fw.h * 0.72);
      var dy = Math.max(60, fw.h - ty);
      vy = -Math.sqrt(2 * g * dy);
      var t = -vy / g;
      x = sx;
      vx = (opts.x - sx) / Math.max(0.2, t);
      scale = opts.scale || rand(0.85, 1.1);
    } else {
      x = fw.w * rand(0.1, 0.9);
      var ty2 = fw.h * rand(0.13, 0.46);
      vy = -Math.sqrt(2 * g * (fw.h - ty2));
      vx = rand(-24, 24);
      scale = opts.scale || rand(0.85, 1.15);
    }
    var type = opts.type || pickType();
    if (type === 'heart' && state.intensity === 'eve' && Math.random() < 0.55) type = 'peony';
    var c1, c2;
    if (type === 'heart') {
      c1 = pick(HEART_PALETTE); c2 = pick([GOLD, ROSE, PINK, CREAM]);
    } else if (type === 'willow') {
      c1 = GOLD; c2 = AMBER;
    } else {
      c1 = pick(PALETTE); c2 = pick(PALETTE);
      if (c1 === c2) c2 = GOLD;
    }
    return { x: x, y: fw.h + 8, vx: vx, vy: vy, g: g, startAt: 0, type: type, c1: c1, c2: c2, scale: scale };
  }

  function addSpark(x, y, vx, vy, o) {
    if (fw.sparks.length >= maxSparks()) return;
    fw.sparks.push({
      x: x, y: y, vx: vx, vy: vy,
      g: o.g || 60, drag: o.drag || 0.972,
      life: o.life, maxLife: o.life,
      size: o.size || 1.8, color: o.color || CREAM,
      tw: o.tw || 0, tail: o.tail || 0.045
    });
  }

  function explode(r, now) {
    if (fw.sparks.length >= maxSparks() - 28) return;
    var mobile = fw.w < 560;
    var k = fw.scale * (r.scale || 1);
    var q = fw.quality;
    var sz = r.scale || 1;
    var base = (mobile ? 56 : 80) * q;
    var speed = (mobile ? 126 : 156) * k;
    var type = r.type;
    var i, n, ang, sp, c;

    fw.flashes.push({ x: r.x, y: r.y, life: 0.42, maxLife: 0.42, color: r.c1, size: sz });

    function count(unit) { return Math.max(8, Math.round(base * unit * (0.84 + 0.18 * sz))); }

    if (type === 'willow') {
      n = count(0.95);
      for (i = 0; i < n; i++) {
        ang = TAU * i / n + rand(-0.1, 0.1);
        sp = speed * rand(0.55, 1.02);
        c = i % 3 === 0 ? AMBER : (i % 5 === 0 ? CREAM : GOLD);
        addSpark(r.x, r.y, Math.cos(ang) * sp + r.vx * 0.12, Math.sin(ang) * sp * 0.9 + r.vy * 0.12, {
          g: 96, drag: 0.986, life: rand(1.9, 2.8), size: rand(1.25, 2.3), color: c,
          tw: Math.random() < 0.45 ? rand(0, 6.28) : 0, tail: 0.052
        });
      }
      return;
    }

    if (type === 'chrysanthemum') {
      n = count(1.24);
      for (i = 0; i < n; i++) {
        ang = TAU * i / n + rand(-0.1, 0.1);
        sp = speed * (0.8 + Math.pow(Math.random(), 0.45) * 0.3);
        c = i % 9 === 0 ? CREAM : (i % 2 ? r.c1 : r.c2);
        addSpark(r.x, r.y, Math.cos(ang) * sp + r.vx * 0.2, Math.sin(ang) * sp + r.vy * 0.18, {
          g: 82, drag: 0.966, life: rand(1.05, 1.75), size: rand(1.05, 2.05), color: c,
          tw: i % 5 === 0 ? rand(0, 6.28) : 0, tail: 0.056
        });
      }
    } else if (type === 'ring' || type === 'double') {
      n = mobile ? Math.round(48 * q) : Math.round(64 * q);
      for (i = 0; i < n; i++) {
        ang = TAU * i / n + rand(-0.03, 0.03);
        sp = speed * rand(0.94, 1.03);
        c = i % 4 === 0 ? r.c2 : r.c1;
        addSpark(r.x, r.y, Math.cos(ang) * sp + r.vx * 0.18, Math.sin(ang) * sp + r.vy * 0.16, {
          g: 58, drag: 0.974, life: rand(0.85, 1.3), size: rand(1.2, 2.2), color: c, tail: 0.03
        });
      }
      if (type === 'double') {
        var n2 = Math.round(n * 0.56);
        for (i = 0; i < n2; i++) {
          ang = TAU * i / n2 + rand(-0.04, 0.04);
          sp = speed * rand(0.5, 0.58);
          addSpark(r.x, r.y, Math.cos(ang) * sp + r.vx * 0.15, Math.sin(ang) * sp + r.vy * 0.14, {
            g: 54, drag: 0.972, life: rand(0.72, 1.1), size: rand(1.15, 2.05), color: i % 3 === 0 ? CREAM : r.c2, tail: 0.028
          });
        }
      } else {
        var n3 = count(0.42);
        for (i = 0; i < n3; i++) {
          ang = rand(0, TAU);
          sp = speed * rand(0.12, 0.46);
          addSpark(r.x, r.y, Math.cos(ang) * sp, Math.sin(ang) * sp, {
            g: 46, drag: 0.964, life: rand(0.55, 0.95), size: rand(1.0, 1.9),
            color: i % 2 ? r.c2 : CREAM, tw: rand(0, 6.28), tail: 0.03
          });
        }
      }
    } else if (type === 'palm') {
      var strands = mobile ? 7 : 11;
      var per = mobile ? 5 : 8;
      for (var s = 0; s < strands; s++) {
        ang = TAU * s / strands + rand(-0.07, 0.07);
        sp = speed * rand(0.85, 1.12);
        for (var j = 0; j < per; j++) {
          var ft = j / per;
          c = j === 0 ? WHITE : (Math.random() < 0.5 ? r.c1 : GOLD);
          addSpark(r.x, r.y,
            Math.cos(ang) * sp * (1 - ft * 0.12) + rand(-10, 10),
            Math.sin(ang) * sp * (1 - ft * 0.12) + rand(-10, 10), {
              g: 86, drag: 0.974, life: rand(1.15, 2.05) * (1 - ft * 0.25) + 0.25,
              size: rand(1.3, 2.6), color: c, tail: 0.05,
              tw: ft > 0.7 ? rand(0, 6.28) : 0
            });
        }
      }
    } else if (type === 'crackle') {
      n = count(0.64);
      for (i = 0; i < n; i++) {
        ang = TAU * i / n + rand(-0.2, 0.2);
        sp = speed * rand(0.55, 0.92);
        c = i % 3 === 0 ? r.c2 : WHITE;
        addSpark(r.x, r.y, Math.cos(ang) * sp + r.vx * 0.14, Math.sin(ang) * sp + r.vy * 0.12, {
          g: 38, drag: 0.958, life: rand(0.55, 0.95), size: rand(1.1, 2.2), color: c,
          tw: rand(0, 6.28), tail: 0.02
        });
      }
    } else if (type === 'heart') {
      /* 爱心：按心形参数方程取点，沿轮廓炸开 */
      n = mobile ? Math.round(54 * q) : Math.round(72 * q);
      var hs = speed * rand(0.82, 0.96);
      for (i = 0; i < n; i++) {
        var tt = TAU * i / n;
        var hx = 16 * Math.pow(Math.sin(tt), 3);
        var hy = -(13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt));
        var hnorm = Math.sqrt(hx * hx + hy * hy) || 1;
        var rr = (0.55 + Math.random() * 0.45) * (0.86 + 0.14 * Math.sin(i * 1.7));
        addSpark(r.x, r.y,
          (hx / hnorm) * hs * rr + rand(-8, 8) + r.vx * 0.16,
          (hy / hnorm) * hs * rr + rand(-8, 8) + r.vy * 0.14, {
            g: 44, drag: 0.972, life: rand(1.05, 1.6), size: rand(1.3, 2.5),
            color: i % 5 === 0 ? WHITE : (i % 3 === 0 ? r.c2 : r.c1),
            tw: i % 4 === 0 ? rand(0, 6.28) : 0, tail: 0.036
          });
      }
      var hc = count(0.34);
      for (i = 0; i < hc; i++) {
        ang = rand(0, TAU);
        sp = speed * rand(0.08, 0.4);
        addSpark(r.x, r.y, Math.cos(ang) * sp, Math.sin(ang) * sp, {
          g: 34, drag: 0.964, life: rand(0.65, 1.15), size: rand(1.0, 1.9),
          color: i % 2 ? PINK : CREAM, tw: rand(0, 6.28), tail: 0.03
        });
      }
    } else {
      /* peony 牡丹 */
      n = count(1.0);
      for (i = 0; i < n; i++) {
        ang = TAU * i / n + rand(-0.12, 0.12);
        sp = speed * (0.72 + Math.pow(Math.random(), 0.5) * 0.34);
        c = i % 7 === 0 ? WHITE : (i % 3 === 0 ? r.c2 : r.c1);
        addSpark(r.x, r.y, Math.cos(ang) * sp + r.vx * 0.18, Math.sin(ang) * sp + r.vy * 0.16, {
          g: 64, drag: 0.972, life: rand(0.95, 1.55), size: rand(1.15, 2.25), color: c,
          tw: i % 4 === 0 ? rand(0, 6.28) : 0, tail: 0.045
        });
      }
    }

    /* 二次电光爆闪（部分烟花在 0.3–0.5 秒后再闪一层白色星点） */
    if (type === 'crackle' || (type !== 'willow' && Math.random() < (mobile ? 0.1 : 0.2))) {
      if (fw.pending.length < 16) {
        fw.pending.push({
          at: now + rand(320, 520), x: r.x + rand(-8, 8), y: r.y + rand(-6, 10),
          color: r.c2, big: sz > 1.15
        });
      }
    }
  }

  function updateFireworks(now, dt) {
    var i, k, r, p;

    /* 按当前强度定时发射 */
    var cfg = SPAWN[state.intensity] || SPAWN.day;
    if (now >= fw.next) {
      if (fw.rockets.length < cfg.maxR) {
        var r0 = makeRocket({ scale: state.intensity === 'finale' ? rand(1.05, 1.38) : (state.intensity === 'eve' ? rand(0.85, 1.06) : rand(0.9, 1.22)) });
        r0.startAt = now;
        fw.rockets.push(r0);
        if (Math.random() < cfg.double && fw.rockets.length < cfg.maxR) {
          var r1 = makeRocket({ scale: rand(0.85, 1.18) });
          r1.startAt = now + rand(140, 320);
          fw.rockets.push(r1);
        }
      }
      fw.next = now + rand(cfg.min, cfg.max);
    }

    /* 升空的烟花弹 + 尾迹 */
    for (i = fw.rockets.length - 1; i >= 0; i--) {
      r = fw.rockets[i];
      if (now < r.startAt) continue;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += r.g * dt;

      if (fw.sparks.length < maxSparks() - 24) {
        var emit = Math.max(1, Math.min(3, Math.round(dt * 64)));
        for (k = 0; k < emit; k++) {
          if (fw.sparks.length >= maxSparks()) break;
          fw.sparks.push({
            x: r.x + rand(-1.4, 1.4), y: r.y + rand(0, 5),
            vx: rand(-13, 13) - r.vx * 0.05, vy: rand(22, 52) - r.vy * 0.035,
            g: 24, drag: 0.965, life: rand(0.28, 0.52), maxLife: 0.52,
            size: rand(0.9, 1.8), color: k === 0 ? CREAM : GOLD, tw: 0, tail: 0.04
          });
        }
      }

      if (r.vy >= 0 || r.y < fw.h * 0.06) {
        explode(r, now);
        fw.rockets.splice(i, 1);
      }
    }

    /* 延迟二次爆闪 */
    for (i = fw.pending.length - 1; i >= 0; i--) {
      p = fw.pending[i];
      if (now < p.at) continue;
      var m = Math.round((fw.w < 560 ? 16 : 26) * (p.big ? 1.4 : 1));
      for (k = 0; k < m; k++) {
        var pa = rand(0, TAU), pv = rand(26, 112) * fw.scale;
        addSpark(p.x, p.y, Math.cos(pa) * pv, Math.sin(pa) * pv, {
          g: 46, drag: 0.95, life: rand(0.45, 0.9), size: rand(0.95, 1.8),
          color: k % 3 === 0 ? p.color : WHITE, tw: rand(0, 6.28), tail: 0.02
        });
      }
      fw.flashes.push({ x: p.x, y: p.y, life: 0.24, maxLife: 0.24, color: p.color, size: (p.big ? 1.2 : 0.8) });
      fw.pending.splice(i, 1);
    }

    /* 火花物理 */
    for (i = fw.sparks.length - 1; i >= 0; i--) {
      p = fw.sparks[i];
      p.life -= dt;
      if (p.life <= 0) { fw.sparks.splice(i, 1); continue; }
      var d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy = p.vy * d + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    /* 爆炸亮光 */
    for (i = fw.flashes.length - 1; i >= 0; i--) {
      fw.flashes[i].life -= dt;
      if (fw.flashes[i].life <= 0) fw.flashes.splice(i, 1);
    }
  }

  function drawFireworks(dt) {
    var ctx = fw.ctx;
    if (!ctx) return;
    ctx.setTransform(fw.dpr, 0, 0, fw.dpr, 0, 0);

    /* 用透明擦除留下烟花余晖拖尾 */
    ctx.globalCompositeOperation = 'destination-out';
    var fade = 1 - Math.pow(0.8, Math.min(dt, 0.05) * 60);
    ctx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(3) + ')';
    ctx.fillRect(0, 0, fw.w, fw.h);

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    var i, j;
    for (i = 0; i < fw.flashes.length; i++) {
      var f = fw.flashes[i];
      var fr = Math.max(0, f.life / f.maxLife);
      var rad = ((fw.w < 560 ? 48 : 70) + (1 - fr) * 46) * (f.size || 1);
      var grd = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
      grd.addColorStop(0, rgba(f.color, 0.55 * fr));
      grd.addColorStop(0.45, rgba(f.color, 0.22 * fr));
      grd.addColorStop(1, rgba(f.color, 0));
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(f.x, f.y, rad, 0, TAU);
      ctx.fill();
    }

    for (i = 0; i < fw.rockets.length; i++) {
      var r = fw.rockets[i];
      if (r.y > fw.h + 6) continue;
      ctx.fillStyle = rgba(CREAM, 0.92);
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.1 * (0.8 + 0.3 * (r.scale || 1)), 0, TAU);
      ctx.fill();
    }

    for (j = 0; j < fw.sparks.length; j++) {
      var p = fw.sparks[j];
      var lr = Math.max(0, p.life / p.maxLife);
      var alpha = Math.min(1, lr * 1.55);
      if (p.tw) alpha *= 0.66 + 0.34 * Math.sin((p.maxLife - p.life) * 30 + p.tw);
      if (p.y < -30 || p.y > fw.h + 30 || p.x < -40 || p.x > fw.w + 40) continue;
      var tail = p.tail || 0.045;
      ctx.strokeStyle = rgba(p.color, alpha);
      ctx.lineWidth = p.size * (0.42 + 0.58 * lr);
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * tail, p.y - p.vy * tail);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function frame(now) {
    if (!fw.running) return;
    fw.raf = requestAnimationFrame(frame);
    if (document.hidden) { fw.last = 0; return; }
    if (!fw.last) fw.last = now;
    var dt = Math.min(Math.max((now - fw.last) / 1000, 0), 0.05);
    fw.last = now;

    /* 自适应质量：帧时间偏长时减少单次爆炸星点，手机端保持流畅 */
    fw.ema = fw.ema ? fw.ema * 0.93 + dt * 0.07 : dt;
    if (fw.ema > 0.034) fw.quality = Math.max(0.55, fw.quality - 0.03);
    else if (fw.ema < 0.022) fw.quality = Math.min(1, fw.quality + 0.01);

    updateFireworks(now, dt);
    drawFireworks(dt);
  }

  function startFireworks() {
    if (state.reduce || fw.running || !fw.canvas || !fw.ctx) return;
    fw.running = true;
    fw.rockets = []; fw.sparks = []; fw.flashes = []; fw.pending = [];
    fw.quality = 1; fw.ema = 0; fw.last = 0;
    fw.next = performance.now() + 380;
    fw.raf = requestAnimationFrame(frame);
  }

  function stopFireworks() {
    if (!fw.running && !fw.raf) return;
    fw.running = false;
    if (fw.raf) { cancelAnimationFrame(fw.raf); fw.raf = 0; }
    fw.rockets = []; fw.sparks = []; fw.flashes = []; fw.pending = [];
    fw.last = 0;
  }

  function onVisibility() {
    if (!state.active || !fw.running) return;
    if (!document.hidden) {
      fw.last = 0;
      fw.next = performance.now() + 300;
    }
  }

  var SPAWN = {
    eve:    { min: 2100, max: 3600, maxR: 3, double: 0.1 },
    intro:  { min: 520, max: 900, maxR: 4, double: 0.3 },
    finale: { min: 140, max: 290, maxR: 12, double: 0.55 },
    day:    { min: 1000, max: 1900, maxR: 5, double: 0.34 }
  };

  function setIntensity(name) {
    state.intensity = name;
    if (fw.running && name === 'finale') fw.next = Math.min(fw.next, performance.now() + 60);
  }

  function launch(x, y, opts) {
    if (!state.active || state.reduce || !fw.running) return false;
    opts = opts || {};
    var r = makeRocket(typeof x === 'number' && typeof y === 'number' ? { x: x, y: y, scale: opts.scale } : { scale: opts.scale });
    r.startAt = performance.now();
    fw.rockets.push(r);
    return true;
  }

  function volley(count, scaleRange) {
    if (!fw.running) return;
    var base = performance.now();
    for (var i = 0; i < count; i++) {
      var sc = scaleRange ? rand(scaleRange[0], scaleRange[1]) : undefined;
      var r = makeRocket({ scale: sc });
      r.startAt = base + i * rand(70, 150);
      fw.rockets.push(r);
    }
  }

  /* =========================================================
     二、舞台（只有 2026 → 2027 数字翻年动画）与底部胶囊
     ========================================================= */
  function pillIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4M5.2 5.2l2.8 2.8M16 16l2.8 2.8M18.8 5.2 16 8M8 16l-2.8 2.8"/>' +
      '<circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>';
  }

  /* ---------------- 放灯笼（孔明灯缓缓升空） ---------------- */
  function lanternSVG() {
    return '<svg viewBox="0 0 60 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="30" cy="40" rx="26" ry="30" fill="rgba(255,170,80,.22)"/>' +
      '<path d="M22 9 h16 l-2.5 5 h-11 z" fill="#8a4a2a"/>' +
      '<path d="M12 24 C12 13 48 13 48 24 C55 34 55 50 48 60 C44 67 16 67 12 60 C5 50 5 34 12 24 Z" fill="#ff9540"/>' +
      '<path d="M16 26 C16 19 44 19 44 26 C49 35 49 49 44 57 C40 62 20 62 16 57 C11 49 11 35 16 26 Z" fill="#ffc46b"/>' +
      '<ellipse cx="30" cy="41" rx="9" ry="13" fill="#fff0bc" opacity=".95"/>' +
      '<ellipse cx="30" cy="42" rx="4" ry="6.5" fill="#fffdf0"/>' +
      '<path d="M12 24 C12 13 48 13 48 24" fill="none" stroke="#ffeec0" stroke-width="2"/>' +
      '<path d="M19 64 h22" stroke="#b8642e" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 65 v21 M26 66 l-2 14 M34 66 l2 14" stroke="#ffd27e" stroke-width="2" stroke-linecap="round" opacity=".88"/>' +
      '</svg>';
  }

  function spawnLanterns() {
    if (!state.lanternEl) return;
    var mobile = window.innerWidth <= 820;
    var count = mobile ? 5 : 8;
    var html = '';
    for (var i = 0; i < count; i++) {
      var size = mobile ? rand(26, 40) : rand(34, 58);
      var dur = rand(16, 28);
      html += '<span class="ny-lantern" style="--x:' + rand(4, 94).toFixed(1) + '%;--s:' + size.toFixed(0) + 'px;--dur:' + dur.toFixed(1) + 's;--dl:' + (-rand(0, dur)).toFixed(1) + 's;--dx:' + rand(-70, 70).toFixed(0) + 'px;--sway:' + rand(10, 26).toFixed(0) + 'px;--sw:' + rand(3, 5.5).toFixed(1) + 's;--o:' + rand(0.72, 0.94).toFixed(2) + '">' +
        '<span class="ny-lantern__in">' + lanternSVG() + '</span></span>';
    }
    state.lanternEl.innerHTML = html;
  }

  function buildLanterns() {
    var layer = document.createElement('div');
    layer.className = 'ny-lanterns';
    layer.id = 'nyLanterns';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    state.lanternEl = layer;
    state.lastMobile = window.innerWidth <= 820;
    spawnLanterns();
  }

  function buildUI() {
    var stage = document.createElement('div');
    stage.className = 'ny-stage';
    stage.id = 'nyStage';
    stage.setAttribute('aria-hidden', 'true');
    /* 翻年瞬间四散的金色星屑（绕数字中心向外飞散） */
    var sparkColors = ['#ffe9a8', '#ffd166', '#fff6de', '#ffb1c1', '#ffc45c', '#ffe9a8', '#ff9d7a', '#ffd166'];
    var sparksHtml = '';
    var reach = Math.min(window.innerWidth * 0.46, 430);
    for (var i = 0; i < 18; i++) {
      var ang = (Math.PI * 2 * i) / 18 + rand(-0.16, 0.16);
      var dist = reach * rand(0.42, 1);
      sparksHtml += '<i style="--dx:' + (Math.cos(ang) * dist).toFixed(0) + 'px;--dy:' + (Math.sin(ang) * dist * 0.62).toFixed(0) + 'px;--s:' + rand(6, 15).toFixed(0) + 'px;--dl:' + rand(40, 300).toFixed(0) + 'ms;--dur:' + rand(0.85, 1.4).toFixed(2) + 's;--c:' + sparkColors[i % sparkColors.length] + '"></i>';
    }
    stage.innerHTML =
      '<div class="ny-veil"></div>' +
      '<div class="ny-flip">' +
        '<span class="ny-flip__aura"></span>' +
        '<span class="ny-flip__flare"></span>' +
        '<span class="ny-flip__ring"></span>' +
        '<span class="ny-flip__ring ny-flip__ring--r"></span>' +
        '<span class="ny-flip__old">2026</span>' +
        '<span class="ny-flip__new">2027</span>' +
        '<span class="ny-flip__shine"></span>' +
        '<span class="ny-flip__sparks" aria-hidden="true">' + sparksHtml + '</span>' +
        '<span class="ny-flip__tag"><i></i><span>2026 → 2027 · 跨年</span><i></i></span>' +
      '</div>' +
      '<p class="ny-wish" id="nyWish"><span class="ny-wish__txt" id="nyWishTxt"></span><i class="ny-wish__caret" aria-hidden="true"></i></p>';
    document.body.appendChild(stage);
    state.stage = stage;
    state.wishEl = stage.querySelector('#nyWish');
    state.wishTxt = stage.querySelector('#nyWishTxt');

    var dock = document.createElement('div');
    dock.className = 'ny-dock';
    dock.id = 'nyDock';
    dock.innerHTML =
      '<button class="ny-pill" id="nyPill" type="button" aria-label="放烟花">' +
        '<span class="ny-pill__ico" aria-hidden="true">' + pillIcon() + '</span>' +
        '<span class="ny-pill__txt" id="nyPillTxt"></span>' +
        '<span class="ny-pill__ico ny-pill__ico--r" aria-hidden="true">' + pillIcon() + '</span>' +
      '</button>';
    document.body.appendChild(dock);
    state.dock = dock;
    state.pill = dock.querySelector('#nyPill');
    state.pillTxt = dock.querySelector('#nyPillTxt');
    state.pill.addEventListener('click', onPillClick);

    if (!state.reduce) buildLanterns();
  }

  function setupCanvas() {
    var canvas = document.createElement('canvas');
    canvas.className = 'ny-fireworks';
    canvas.id = 'nyFireworks';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    fw.canvas = canvas;
    try { fw.ctx = canvas.getContext('2d'); } catch (e) { fw.ctx = null; }
    if (!fw.ctx) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      fw.canvas = null;
      return;
    }
    resizeCanvas();
  }

  /* ---------------- 翻年动画控制 ---------------- */
  function hideStage() {
    state.stageOn = false;
    if (state.stage) state.stage.className = 'ny-stage';
    if (document.body) document.body.classList.remove('ny-show');
  }

  /* ---------------- 寄语打字机 ---------------- */
  function stopWishTyping() {
    if (state.wishT) { clearInterval(state.wishT); state.wishT = 0; }
    if (state.wishEl) state.wishEl.classList.remove('is-done');
    if (state.wishTxt) state.wishTxt.textContent = '';
  }

  function startWishTyping() {
    if (!state.wishEl || !state.wishTxt) return;
    stopWishTyping();
    var chars = WISH_TEXT.split('');
    var i = 0;
    state.wishT = setInterval(function () {
      if (!state.active) { clearInterval(state.wishT); state.wishT = 0; return; }
      i++;
      state.wishTxt.textContent = chars.slice(0, i).join('');
      if (i >= chars.length) {
        clearInterval(state.wishT);
        state.wishT = 0;
        if (state.wishEl) state.wishEl.classList.add('is-done');
      }
    }, WISH_STEP);
  }

  /* 重置为初始帧后一次性切到目标状态，保证每次播放都从头开始 */
  function stageStart(cls) {
    if (!state.stage) return;
    stopWishTyping();
    state.stage.className = 'ny-stage is-reset';
    void state.stage.offsetWidth;
    state.stage.className = 'ny-stage ' + cls;
    state.stageOn = true;
    if (document.body) document.body.classList.add('ny-show');
  }

  /* kind: 'eve'（跨年夜进入）/ 'day'（元旦进入）/ 'finale'（零点跨年瞬间） */
  function playFlip(kind) {
    if (!state.active || state.reduce || !state.stage) return;
    if (state.flipPlaying) return;
    var finale = kind === 'finale';
    state.flipPlaying = true;
    clearStageTimers();
    clearTimeout(state.introTimer);
    stageStart('is-on is-flip');
    setIntensity(finale ? 'finale' : 'intro');
    /* 先让「2026」停留约半秒，再翻转成「2027」，两个年份都看得清；随后数字下方逐字打出寄语 */
    var turnAt = finale ? 600 : 520;
    var typeAt = turnAt + 300;
    var typeMs = WISH_TEXT.length * WISH_STEP;
    var outAt = typeAt + typeMs + 1500;
    volley(finale ? 6 : 4, finale ? [1.1, 1.4] : [0.95, 1.2]);
    later(function () { if (state.stage) state.stage.classList.add('is-turn'); }, turnAt);
    later(function () { volley(finale ? 5 : 3, finale ? [1.05, 1.32] : [0.9, 1.15]); }, turnAt + (finale ? 640 : 600));
    later(function () {
      if (state.stage) state.stage.classList.add('is-wish');
      startWishTyping();
    }, typeAt);
    later(function () { volley(finale ? 4 : 2, [0.9, 1.18]); }, typeAt + Math.round(typeMs * 0.45));
    later(function () { volley(finale ? 3 : 2, [0.92, 1.16]); }, typeAt + typeMs - 300);
    later(function () {
      setIntensity(state.mode === 'day' ? 'day' : 'eve');
      if (state.stage) state.stage.classList.add('is-out');
    }, outAt);
    later(function () {
      state.flipPlaying = false;
      hideStage();
      stopWishTyping();
      if (state.mode === 'day') updateDayPill();
    }, outAt + 720);
  }

  /* ---------------- 胶囊文案与点击 ---------------- */
  function setPill(txt, label) {
    if (!state.pillTxt) return;
    if (state.lastPill !== txt) {
      state.lastPill = txt;
      state.pillTxt.textContent = txt;
    }
    if (state.pill) state.pill.setAttribute('aria-label', label || txt);
  }

  function setEvePill(remain) {
    var t = remainText(remain);
    setPill('距离 2027 还有 ' + t, '距离 2027 还有 ' + t + '，点我放烟花');
  }

  function updateDayPill() {
    setPill('2027 新年快乐 · 点我放烟花', '2027 新年快乐，点我放烟花');
  }

  function onPillClick() {
    if (!state.active || state.reduce || !fw.running) return;
    if (fw.w && fw.h) {
      for (var i = 0; i < 3; i++) {
        var r = makeRocket({
          x: fw.w * rand(0.28, 0.72), y: fw.h * rand(0.16, 0.4),
          scale: rand(0.95, 1.25)
        });
        r.startAt = performance.now() + i * 130;
        fw.rockets.push(r);
      }
    }
  }

  function onDocClick(e) {
    if (!state.active || state.reduce || !fw.running) return;
    if (e.button != null && e.button !== 0) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('a,button,input,textarea,select,label,option,summary,[contenteditable="true"],[role="button"],[role="link"],[role="dialog"],.modal,.lightbox,.fest-modal,.bday-modal,.site-nav,.sidebar,.topbar,.qa-widget,.ny-dock')) return;
    try {
      if (window.getSelection && String(window.getSelection()).length > 0) return;
    } catch (err) {}
    launch(e.clientX, e.clientY);
  }

  /* =========================================================
     三、日期判定 / 倒计时心跳 / 进入页面自动播放
     ========================================================= */
  function waitForBlessing(cb) {
    (function check() {
      if (!state.active || state.mode !== 'day') return;
      var fm = document.getElementById('festivalModal');
      var open = !!(fm && !fm.hidden && fm.classList.contains('is-open'));
      if (!open) { cb(); return; }
      state.introTimer = setTimeout(check, 250);
    })();
  }

  function scheduleIntro() {
    clearTimeout(state.introTimer);
    if (state.reduce || !state.active) return;
    if (state.mode === 'eve') {
      var remain = MIDNIGHT - nowMs();
      if (remain <= 5000) return; /* 马上跨年，直接交给零点跨年瞬间 */
      state.introTimer = setTimeout(function () {
        if (state.active && state.mode === 'eve' && !state.flipPlaying) playFlip('eve');
      }, 520);
    } else if (state.mode === 'day') {
      /* 元旦当天每次进入：等节日祝福浮窗关闭后播放，避免被浮窗挡住 */
      waitForBlessing(function () {
        state.introTimer = setTimeout(function () {
          if (state.active && state.mode === 'day' && !state.flipPlaying) playFlip('day');
        }, 480);
      });
    }
  }

  function tick() {
    if (!state.active) return;
    var remain = MIDNIGHT - nowMs();

    if (state.mode === 'eve') {
      if (remain <= 0) {
        state.mode = 'day';
        if (state.reduce) { updateDayPill(); return; }
        playFlip('finale');
        return;
      }
      setEvePill(remain);
      return;
    }

    if (state.mode === 'day') {
      if (!state.flipPlaying) updateDayPill();
    }
  }

  /* ---------------- 激活 / 停用 ---------------- */
  function resetRuntime() {
    clearStageTimers();
    clearTimeout(state.introTimer);
    clearTimeout(state.resizeT);
    stopWishTyping();
    state.flipPlaying = false;
    hideStage();
  }

  function activate() {
    if (!state.active) {
      state.active = true;
      try { state.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { state.reduce = false; }
      if (!state.built) {
        state.built = true;
        buildUI();
        if (!state.reduce) setupCanvas();
      }
      document.documentElement.classList.add('fest-newyear');
      if (document.body) document.body.classList.add('fest-newyear');
      if (document.body) document.body.classList.add('ny-active');
      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', onVisibility);
      document.addEventListener('click', onDocClick, true);
      state.tickT = setInterval(tick, 250);
    } else {
      resetRuntime();
    }

    if (!state.reduce) startFireworks();
    if (state.mode === 'eve') {
      setEvePill(Math.max(0, MIDNIGHT - nowMs()));
      setIntensity('eve');
    } else {
      updateDayPill();
      setIntensity('day');
    }
    tick();
    scheduleIntro();
  }

  function deactivate() {
    if (!state.active) return;
    resetRuntime();
    state.active = false;
    clearInterval(state.tickT);
    state.tickT = 0;
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('click', onDocClick, true);
    stopFireworks();
    document.documentElement.classList.remove('fest-newyear');
    if (document.body) document.body.classList.remove('fest-newyear', 'ny-active', 'ny-show');
    if (state.stage && state.stage.parentNode) state.stage.parentNode.removeChild(state.stage);
    if (state.dock && state.dock.parentNode) state.dock.parentNode.removeChild(state.dock);
    if (state.lanternEl && state.lanternEl.parentNode) state.lanternEl.parentNode.removeChild(state.lanternEl);
    if (fw.canvas && fw.canvas.parentNode) fw.canvas.parentNode.removeChild(fw.canvas);
    state.stage = null;
    state.dock = null; state.pill = null; state.pillTxt = null;
    state.lanternEl = null;
    state.wishEl = null; state.wishTxt = null;
    state.built = false; state.mode = null; state.key = '';
    state.lastPill = '';
    fw.canvas = null; fw.ctx = null; fw.w = 0; fw.h = 0; fw.dpr = 1; fw.scale = 1;
    fw.running = false; fw.raf = 0; fw.last = 0; fw.next = 0;
  }

  function applyForDate(date) {
    var d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
    state.skew = d.getTime() - Date.now();
    var key = dateKey(d);
    var mode = NY_DATES[key] || null;
    state.key = key;
    if (!mode) {
      deactivate();
      return { key: key, mode: null, active: false };
    }
    state.mode = mode;
    activate();
    return { key: key, mode: mode, active: true };
  }

  window.CS4NewYear = {
    dates: Object.keys(NY_DATES),
    applyForDate: applyForDate,
    launch: launch,
    playFlip: function (kind) { playFlip(kind === 'finale' ? 'finale' : (kind === 'day' ? 'day' : 'eve')); },
    getState: function () {
      var dockVis = false;
      if (state.dock) {
        var cs = window.getComputedStyle(state.dock);
        dockVis = cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0.05;
      }
      return {
        active: state.active, mode: state.mode, key: state.key, reduce: state.reduce,
        intensity: state.intensity, flipPlaying: state.flipPlaying, stageOn: state.stageOn,
        stageClass: state.stage ? state.stage.className : '',
        pillText: state.pillTxt ? state.pillTxt.textContent : '',
        wishText: state.wishTxt ? state.wishTxt.textContent : '',
        dockVisible: dockVis,
        canvas: !!fw.canvas, running: fw.running,
        lanterns: state.lanternEl ? state.lanternEl.children.length : 0,
        rockets: fw.rockets.length, sparks: fw.sparks.length, flashes: fw.flashes.length
      };
    }
  };

  function boot() {
    try { applyForDate(new Date()); } catch (e) { /* 跨年装饰失败不影响页面使用 */ }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
