/* =========================================================
   25计科四班 · 写贺卡（20261227a）
   纯前端：选择关系 + 模板 → 填写祝福语 → 一键生成贺卡图片
   手机长按图片保存到相册，电脑可下载 PNG
   所有文字与草稿只保存在当前浏览器 localStorage，不上传云端
   ========================================================= */
(function () {
  'use strict';

  const W = 900, H = 1200;            // 设计稿：3:4 竖版贺卡
  const TAU = Math.PI * 2;
  const FONT_SANS = '"Microsoft YaHei","PingFang SC","Noto Sans SC","Hiragino Sans GB",sans-serif';
  const FONT_KAI = '"KaiTi","楷体","STKaiti","Kaiti SC","FangSong","STSong","SimSun",serif';
  const FONT_SONG = '"Songti SC","STSong","SimSun","宋体","Noto Serif SC","STKaiti",serif';
  const FONT_BRUSH = '"STXingkai","华文行楷","STKaiti","KaiTi","FangSong","STSong",serif';
  const FONT_LATIN = '"Times New Roman","Georgia","Songti SC",serif';
  const DRAFT_KEY = 'cs4_card_draft_v1';
  const MAX_MSG = 120;

  /* ---------------- 基础工具 ---------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function fontStr(size, family, weight, italic) {
    return (italic ? 'italic ' : '') + (weight ? weight + ' ' : '') + size + 'px ' + (family || FONT_SANS);
  }
  function rgba(hex, a) {
    const h = String(hex || '#000').replace('#', '');
    const v = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const n = parseInt(v, 16) || 0;
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function seeded(seed) {
    let s = (seed || 1) >>> 0;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r == null ? 14 : r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function goldGrad(ctx, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#fff7dd');
    g.addColorStop(0.28, '#f9e3a8');
    g.addColorStop(0.6, '#ecc36c');
    g.addColorStop(1, '#c8943f');
    return g;
  }
  function roseGrad(ctx, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#fff5fb');
    g.addColorStop(0.35, '#ffd0e6');
    g.addColorStop(0.7, '#f79bc6');
    g.addColorStop(1, '#d9649c');
    return g;
  }
  function candleGrad(ctx, y0, y1) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#8b3a2b');
    g.addColorStop(0.5, '#c9583f');
    g.addColorStop(1, '#7d2a22');
    return g;
  }

  /* 文字：居中或左对齐 */
  function text(ctx, str, x, y, size, family, color, weight, opt) {
    opt = opt || {};
    ctx.save();
    ctx.font = fontStr(size, family, weight || '', opt.italic);
    ctx.fillStyle = color || '#fff';
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    if (opt.shadow) { ctx.shadowColor = opt.shadow; ctx.shadowBlur = opt.shadowBlur || size * 0.5; ctx.shadowOffsetY = opt.shadowY || 0; }
    if (opt.maxW) {
      let fs = size;
      while (fs > (opt.minSize || 16) && ctx.measureText(str).width > opt.maxW) { fs -= 1; ctx.font = fontStr(fs, family, weight || '', opt.italic); }
    }
    ctx.fillText(str, x, y);
    ctx.restore();
  }
  function trackWidth(ctx, str, spacing) {
    const chars = Array.from(String(str || ''));
    let w = 0;
    chars.forEach(c => { w += ctx.measureText(c).width; });
    return w + spacing * Math.max(0, chars.length - 1);
  }
  function trackText(ctx, str, cx, y, spacing, opt) {
    opt = opt || {};
    const chars = Array.from(String(str || ''));
    ctx.save();
    ctx.font = fontStr(opt.size || 24, opt.family || FONT_SONG, opt.weight || '', opt.italic);
    ctx.fillStyle = opt.color || '#fff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    if (opt.shadow) { ctx.shadowColor = opt.shadow; ctx.shadowBlur = opt.shadowBlur || 12; }
    let total = 0;
    const ws = chars.map(c => { const w = ctx.measureText(c).width; total += w; return w; });
    total += spacing * Math.max(0, chars.length - 1);
    let x = opt.align === 'left' ? cx : (opt.align === 'right' ? cx - total : cx - total / 2);
    chars.forEach((c, i) => { ctx.fillText(c, x, y); x += ws[i] + spacing; });
    ctx.restore();
    return total;
  }
  function wrapLines(ctx, str, maxW) {
    const out = [];
    const noStart = /^[，。！？；：、）》」』”’…,.!?;:)\]]$/;
    String(str == null ? '' : str).replace(/\r/g, '').split('\n').forEach(par => {
      if (!par) { out.push(''); return; }
      const chars = Array.from(par);
      let line = '';
      for (const ch of chars) {
        const test = line + ch;
        if (line && ctx.measureText(test).width > maxW) {
          if (noStart.test(ch)) { line = test; out.push(line); line = ''; }
          else { out.push(line); line = ch; }
        } else line = test;
      }
      if (line) out.push(line);
    });
    return out;
  }
  // 祝福语自动换行 + 自适应字号；align: center | left
  function drawMsg(ctx, str, box, opt) {
    opt = opt || {};
    const maxW = box.w, maxH = box.h;
    const min = opt.min || 18;
    const ratio = opt.ratio || 1.72;
    const family = opt.family || FONT_KAI;
    const weight = opt.weight || '';
    const align = opt.align || 'center';
    let size = opt.size || 32;
    let lines;
    while (true) {
      ctx.font = fontStr(size, family, weight);
      lines = wrapLines(ctx, str || '', maxW);
      if (lines.length === 0) lines = [''];
      if (lines.length * size * ratio <= maxH || size <= min) break;
      size -= 1;
    }
    const lineH = size * ratio;
    const total = lines.length * lineH;
    const top = box.y + Math.max(0, (maxH - total) / 2);
    const x = align === 'left' ? box.x : box.x + maxW / 2;
    ctx.save();
    ctx.font = fontStr(size, family, weight);
    ctx.fillStyle = opt.color || '#fff';
    ctx.textAlign = align === 'left' ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    if (opt.shadow) { ctx.shadowColor = opt.shadow; ctx.shadowBlur = opt.shadowBlur || 10; }
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    lines.forEach((ln, i) => ctx.fillText(ln, x, top + lineH / 2 + i * lineH));
    ctx.restore();
    return { size, lineH, lines: lines.length, top, bottom: top + total };
  }
  function sideLines(ctx, cx, y, halfW, len, color, lw) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw || 1.6;
    [-1, 1].forEach(s => {
      const x0 = cx + s * halfW, x1 = cx + s * (halfW + len);
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0, y - 4.5); ctx.lineTo(x0 + 4.5, y); ctx.lineTo(x0, y + 4.5); ctx.lineTo(x0 - 4.5, y); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }

  /* ---------------- 装饰绘制 ---------------- */
  function frame(ctx, x, y, w, h, color, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5; ctx.strokeRect(x, y, w, h); ctx.restore();
  }
  function cornerOrnaments(ctx, x, y, w, h, size, color, lw) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw || 2; ctx.lineJoin = 'miter';
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(p => {
      const px = p[0], py = p[1], sx = p[2], sy = p[3];
      ctx.beginPath();
      ctx.moveTo(px + sx * size, py);
      ctx.lineTo(px + sx * size * 0.34, py);
      ctx.lineTo(px + sx * size * 0.34, py + sy * size * 0.34);
      ctx.lineTo(px, py + sy * size * 0.34);
      ctx.lineTo(px, py + sy * size);
      ctx.stroke();
      const dx = px + sx * size * 0.62, dy = py + sy * size * 0.62, r = size * 0.085;
      ctx.beginPath(); ctx.moveTo(dx, dy - r); ctx.lineTo(dx + r, dy); ctx.lineTo(dx, dy + r); ctx.lineTo(dx - r, dy); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }
  function star4(ctx, x, y, r, color, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }
  function stars(ctx, seed, count, x0, y0, x1, y1, color, maxR) {
    const rnd = seeded(seed);
    ctx.save(); ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      const r = 0.6 + rnd() * (maxR || 2.4), a = 0.22 + rnd() * 0.62;
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      if (rnd() > 0.86) { ctx.globalAlpha = a * 0.9; star4(ctx, x, y, r * 3.2, color, rnd() * TAU); }
    }
    ctx.restore();
  }
  function heartPath(ctx, cx, cy, w) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + w * 0.42);
    ctx.bezierCurveTo(cx - w * 0.9, cy - w * 0.1, cx - w * 0.52, cy - w * 0.64, cx, cy - w * 0.24);
    ctx.bezierCurveTo(cx + w * 0.52, cy - w * 0.64, cx + w * 0.9, cy - w * 0.1, cx, cy + w * 0.42);
    ctx.closePath();
  }
  function swirl(ctx, cx, cy, r, color, lw, alpha) {
    ctx.save(); ctx.strokeStyle = rgba(color, alpha == null ? 0.3 : alpha); ctx.lineWidth = lw || 2; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const t = i / 70, a = t * TAU * 1.65, rr2 = r * (0.12 + 0.88 * t);
      const x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2 * 0.82;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.restore();
  }

  /* 烟花：放射状菊花 */
  function burst(ctx, cx, cy, R, colors, opt) {
    opt = opt || {};
    const rnd = seeded(opt.seed || 11);
    const n = opt.count || 54;
    const lw = opt.lw || 2;
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.62);
    g.addColorStop(0, 'rgba(255,255,255,.85)');
    g.addColorStop(0.2, rgba(colors[0], 0.5));
    g.addColorStop(1, rgba(colors[0], 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 0.62, 0, TAU); ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (rnd() - 0.5) * 0.13;
      const len = R * (0.68 + rnd() * 0.34);
      const ca = Math.cos(a), sa = Math.sin(a);
      const x0 = cx + ca * R * 0.07, y0 = cy + sa * R * 0.07;
      const x1 = cx + ca * len, y1 = cy + sa * len;
      const col = colors[i % colors.length];
      ctx.strokeStyle = rgba(col, 0.82); ctx.lineWidth = lw * (0.65 + rnd() * 0.7);
      ctx.beginPath(); ctx.moveTo(x0, y0);
      if (opt.willow) ctx.quadraticCurveTo(cx + ca * len * 0.72, cy + sa * len * 0.72, x1, y1 + R * 0.14);
      else ctx.lineTo(x1, y1);
      ctx.stroke();
      const ex = x1, ey = opt.willow ? y1 + R * 0.14 : y1;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(ex, ey, lw * (1.05 + rnd() * 0.85), 0, TAU); ctx.fill();
      for (let k = 0; k < 2; k++) {
        const t = 0.42 + rnd() * 0.5;
        const px = cx + ca * len * t + (rnd() - 0.5) * 12, py = cy + sa * len * t + (rnd() - 0.5) * 12 + (opt.willow ? (1 - t) * R * 0.1 : 0);
        ctx.fillStyle = rgba(rnd() > 0.4 ? col : '#fff3c4', 0.75);
        ctx.beginPath(); ctx.arc(px, py, lw * 0.62, 0, TAU); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.beginPath(); ctx.arc(cx, cy, lw * 1.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function heartPoint(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x: x / 17, y: y / 17 };
  }
  /* 烟花：心形 */
  function heartBurst(ctx, cx, cy, R, colors, opt) {
    opt = opt || {};
    const rnd = seeded(opt.seed || 23);
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.95);
    g.addColorStop(0, 'rgba(255,255,255,.32)');
    g.addColorStop(0.55, rgba(colors[0], 0.2));
    g.addColorStop(1, rgba(colors[0], 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 0.95, 0, TAU); ctx.fill();
    ctx.lineCap = 'round';
    const pts = opt.outline || 76;
    for (let i = 0; i < pts; i++) {
      const t = (i / pts) * TAU + (rnd() - 0.5) * 0.045;
      const p = heartPoint(t);
      const len = 0.86 + rnd() * 0.14;
      const x1 = cx + p.x * R * len, y1 = cy + p.y * R * len;
      const col = colors[i % colors.length];
      ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 1.3 + rnd() * 1.3;
      ctx.beginPath(); ctx.moveTo(cx + p.x * R * 0.12, cy + p.y * R * 0.12); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.beginPath(); ctx.arc(x1, y1, 1.7 + rnd() * 2.1, 0, TAU); ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = rgba(col, 0.78);
        ctx.beginPath(); ctx.arc(cx + p.x * R * (0.5 + rnd() * 0.32), cy + p.y * R * (0.5 + rnd() * 0.32), 1.3 + rnd() * 1.2, 0, TAU); ctx.fill();
      }
    }
    for (let i = 0; i < (opt.inner || 34); i++) {
      const t = rnd() * TAU, rr3 = 0.14 + rnd() * 0.62, p = heartPoint(t);
      const col = colors[(i + 1) % colors.length];
      ctx.fillStyle = rgba(col, 0.5 + rnd() * 0.4);
      ctx.beginPath(); ctx.arc(cx + p.x * R * rr3, cy + p.y * R * rr3, 1.1 + rnd() * 2, 0, TAU); ctx.fill();
    }
    ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
  }

  /* 灯笼 */
  function lantern(ctx, cx, top, size, pal) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,220,150,.72)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, top - size * 1.25); ctx.lineTo(cx, top - size * 0.56); ctx.stroke();
    const gl = ctx.createRadialGradient(cx, top, size * 0.1, cx, top, size * 1.45);
    gl.addColorStop(0, rgba(pal[0], 0.45)); gl.addColorStop(1, rgba(pal[0], 0));
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, top, size * 1.45, 0, TAU); ctx.fill();
    const bg = ctx.createRadialGradient(cx - size * 0.12, top - size * 0.18, size * 0.06, cx, top, size * 0.62);
    bg.addColorStop(0, pal[1] || '#ffe9a8'); bg.addColorStop(0.45, pal[0] || '#ff8a3c'); bg.addColorStop(1, pal[2] || '#b62316');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(cx, top, size * 0.43, size * 0.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(110,25,10,.32)'; ctx.lineWidth = 1.4;
    for (let k = -2; k <= 2; k++) {
      const t = k / 2;
      ctx.beginPath(); ctx.ellipse(cx, top, Math.max(1, Math.abs(t) * size * 0.43), size * 0.5, 0, 0, TAU); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx - size * 0.42, top); ctx.lineTo(cx + size * 0.42, top); ctx.stroke();
    ctx.fillStyle = '#e0b055';
    rr(ctx, cx - size * 0.2, top - size * 0.59, size * 0.4, size * 0.1, 3); ctx.fill();
    rr(ctx, cx - size * 0.16, top + size * 0.48, size * 0.32, size * 0.09, 3); ctx.fill();
    ctx.strokeStyle = pal[2] || '#b62316'; ctx.lineWidth = 2.2;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 2.4, top + size * 0.57); ctx.lineTo(cx + k * 3.9, top + size * 0.98); ctx.stroke(); }
    ctx.restore();
  }

  /* 城市天际线（含东方明珠与摩天轮） */
  function skyline(ctx, x0, x1, baseY, h, color, light, seed) {
    const rnd = seeded(seed || 9);
    const span = x1 - x0;
    ctx.save();
    const arr = [
      [0.0, 0.07, 0.38], [0.07, 0.05, 0.56], [0.12, 0.06, 0.43], [0.18, 0.045, 0.7], [0.225, 0.06, 0.5],
      [0.285, 0.05, 0.82], [0.335, 0.05, 0.58], [0.385, 0.045, 0.47], [0.43, 0.04, 0.62], [0.66, 0.05, 0.62],
      [0.71, 0.055, 0.78], [0.765, 0.045, 0.52], [0.81, 0.055, 0.66], [0.865, 0.05, 0.46], [0.915, 0.04, 0.58], [0.955, 0.045, 0.44]
    ];
    arr.forEach(b => {
      const bw = span * b[1], bh = h * b[2], bx = x0 + span * b[0], by = baseY - bh;
      ctx.fillStyle = color; ctx.fillRect(bx, by, bw, bh);
      if (b[2] > 0.66) {
        ctx.fillRect(bx + bw * 0.2, by - h * 0.055, bw * 0.6, h * 0.055);
        ctx.fillRect(bx + bw * 0.38, by - h * 0.1, bw * 0.24, h * 0.045);
      }
      if (light) {
        const cols = Math.max(1, Math.floor(bw / 10));
        const rows = Math.max(1, Math.floor(bh / 13));
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          if (rnd() > 0.62) {
            ctx.fillStyle = rgba(light, 0.3 + rnd() * 0.55);
            ctx.fillRect(bx + 3 + c * (bw / cols), by + 6 + (r + 1) * 11, 2.4, 4.2);
          }
        }
      }
    });
    // 东方明珠
    const px = x0 + span * 0.555, ph = h * 1.25;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(px - 13, baseY); ctx.lineTo(px - 2.5, baseY - ph * 0.34); ctx.lineTo(px + 2.5, baseY - ph * 0.34); ctx.lineTo(px + 13, baseY); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(px, baseY - ph * 0.42, 15, 0, TAU); ctx.fill();
    ctx.fillRect(px - 4.5, baseY - ph * 0.78, 9, ph * 0.38);
    ctx.beginPath(); ctx.arc(px, baseY - ph * 0.8, 10, 0, TAU); ctx.fill();
    ctx.fillRect(px - 2.2, baseY - ph * 0.96, 4.4, ph * 0.17);
    ctx.beginPath(); ctx.moveTo(px, baseY - ph * 1.08); ctx.lineTo(px - 2.4, baseY - ph * 0.95); ctx.lineTo(px + 2.4, baseY - ph * 0.95); ctx.closePath(); ctx.fill();
    if (light) {
      ctx.fillStyle = rgba(light, 0.9);
      ctx.beginPath(); ctx.arc(px, baseY - ph * 0.42, 5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(px, baseY - ph * 0.8, 3.4, 0, TAU); ctx.fill();
    }
    // 摩天轮
    const fx = x0 + span * 0.86, fy = baseY - h * 0.64, fr = h * 0.36;
    ctx.strokeStyle = color; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); ctx.stroke(); }
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - fr * 0.55, baseY); ctx.moveTo(fx, fy); ctx.lineTo(fx + fr * 0.55, baseY); ctx.stroke();
    if (light) {
      ctx.fillStyle = rgba(light, 0.9);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 2.6, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }
  function waterShimmer(ctx, x0, x1, y0, y1, color, seed, count) {
    const rnd = seeded(seed || 17);
    ctx.save();
    for (let i = 0; i < (count || 26); i++) {
      const y = y0 + rnd() * (y1 - y0);
      const len = (x1 - x0) * (0.06 + rnd() * 0.22);
      const x = x0 + rnd() * (x1 - x0 - len);
      ctx.strokeStyle = rgba(color, 0.18 + rnd() * 0.4);
      ctx.lineWidth = 1.2 + rnd() * 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
    ctx.restore();
  }

  /* 古塔 */
  function pagoda(ctx, cx, baseY, h, tiers, color, light) {
    ctx.save(); ctx.fillStyle = color;
    const bodyW = h * 0.3;
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers;
      const w = bodyW * (1 - t * 0.5), u = h / tiers, y = baseY - (i + 1) * u;
      ctx.fillRect(cx - w / 2, y + u * 0.34, w, u * 0.62);
      const rw = w * 1.75;
      ctx.beginPath();
      ctx.moveTo(cx - rw / 2, y + u * 0.42);
      ctx.quadraticCurveTo(cx - rw * 0.28, y + u * 0.28, cx, y + u * 0.08);
      ctx.quadraticCurveTo(cx + rw * 0.28, y + u * 0.28, cx + rw / 2, y + u * 0.42);
      ctx.lineTo(cx + rw * 0.42, y + u * 0.5);
      ctx.lineTo(cx - rw * 0.42, y + u * 0.5);
      ctx.closePath(); ctx.fill();
      if (light && i % 2 === 0) { ctx.fillStyle = rgba(light, 0.7); ctx.fillRect(cx - 3, y + u * 0.55, 6, u * 0.34); ctx.fillStyle = color; }
    }
    ctx.fillRect(cx - 2.2, baseY - h - h * 0.1, 4.4, h * 0.1);
    ctx.beginPath(); ctx.arc(cx, baseY - h - h * 0.11, 4.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* 剪纸风 / 线描风 羊（可作主视觉、水印或印章装饰） */
  function ram(ctx, cx, cy, s, opt) {
    opt = opt || {};
    const main = opt.color || '#e8c06a';
    const line = opt.style === 'line';
    const cut = opt.cut || null;
    const lw = opt.lw || 0.045;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const puffs = [
      [-0.28, 0.12, 0.33], [-0.1, -0.12, 0.36], [0.22, -0.2, 0.38], [0.5, -0.02, 0.35],
      [0.62, 0.28, 0.33], [0.44, 0.52, 0.34], [0.16, 0.6, 0.35], [-0.14, 0.52, 0.34], [-0.38, 0.34, 0.32]
    ];
    const legs = [[-0.08, 0.78, -0.06, 1.1], [0.12, 0.82, 0.14, 1.12], [0.42, 0.8, 0.4, 1.1], [0.58, 0.74, 0.62, 1.06]];
    if (line) {
      ctx.strokeStyle = main; ctx.lineWidth = lw;
      legs.forEach(l => {
        ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(l[2] - 0.05, l[3]); ctx.lineTo(l[2] + 0.055, l[3]); ctx.stroke();
      });
      if (!opt.quiet) {
        puffs.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.stroke(); });
        [[0.04, 0.1, 0.16], [0.34, 0.06, 0.2], [0.22, 0.36, 0.17], [0.48, 0.34, 0.14], [-0.12, 0.38, 0.13]].forEach(c => {
          ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0.4, 4.4); ctx.stroke();
        });
      } else {
        ctx.beginPath(); ctx.ellipse(0.16, 0.2, 0.64, 0.5, -0.08, 0, TAU); ctx.stroke();
      }
    } else {
      ctx.fillStyle = main;
      legs.forEach(l => {
        ctx.beginPath();
        ctx.moveTo(l[0] - 0.055, l[1]); ctx.lineTo(l[0] + 0.055, l[1]);
        ctx.lineTo(l[2] + 0.045, l[3]); ctx.lineTo(l[2] - 0.045, l[3]); ctx.closePath(); ctx.fill();
      });
      puffs.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); });
      ctx.beginPath(); ctx.ellipse(0.18, 0.22, 0.62, 0.46, -0.08, 0, TAU); ctx.fill();
      ctx.strokeStyle = cut || opt.emboss || 'rgba(120,60,10,.35)'; ctx.lineWidth = 0.032;
      [[0.02, 0.1, 0.15], [0.3, 0.04, 0.18], [0.2, 0.36, 0.16], [0.46, 0.32, 0.13], [-0.13, 0.36, 0.12], [0.5, 0.52, 0.12]].forEach(c => {
        ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0.5, 4.5); ctx.stroke();
      });
    }
    // 尾巴
    ctx.strokeStyle = main; ctx.lineWidth = line ? lw : 0.12;
    ctx.beginPath(); ctx.arc(0.8, 0.06, 0.12, -1.2, 2.1); ctx.stroke();
    // 颈胸
    if (line) { ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(-0.36, -0.08, 0.24, 1.2, 4.4); ctx.stroke(); }
    else { ctx.fillStyle = main; ctx.beginPath(); ctx.arc(-0.38, -0.06, 0.26, 0, TAU); ctx.fill(); }
    // 头
    ctx.beginPath();
    ctx.moveTo(-0.4, -0.56);
    ctx.bezierCurveTo(-0.62, -0.62, -0.84, -0.52, -0.93, -0.32);
    ctx.bezierCurveTo(-1.0, -0.16, -0.96, 0.0, -0.82, 0.05);
    ctx.bezierCurveTo(-0.68, 0.1, -0.52, 0.02, -0.42, -0.12);
    ctx.bezierCurveTo(-0.34, -0.24, -0.32, -0.44, -0.4, -0.56);
    ctx.closePath();
    if (line) { ctx.strokeStyle = main; ctx.lineWidth = lw * 1.1; ctx.stroke(); }
    else { ctx.fillStyle = main; ctx.fill(); }
    // 耳
    ctx.beginPath(); ctx.moveTo(-0.3, -0.44); ctx.quadraticCurveTo(-0.08, -0.52, -0.02, -0.34); ctx.quadraticCurveTo(-0.16, -0.24, -0.3, -0.32); ctx.closePath();
    if (line) { ctx.strokeStyle = main; ctx.lineWidth = lw; ctx.stroke(); } else { ctx.fillStyle = main; ctx.fill(); }
    // 胡须
    ctx.beginPath(); ctx.moveTo(-0.78, 0.06); ctx.quadraticCurveTo(-0.82, 0.3, -0.7, 0.42); ctx.quadraticCurveTo(-0.66, 0.22, -0.62, 0.07); ctx.closePath();
    if (line) { ctx.strokeStyle = main; ctx.lineWidth = lw * 0.9; ctx.stroke(); } else { ctx.fillStyle = main; ctx.fill(); }
    // 眼鼻
    ctx.fillStyle = opt.eye || (line ? main : (cut || 'rgba(90,40,10,.85)'));
    ctx.beginPath(); ctx.arc(-0.63, -0.3, 0.04, 0, TAU); ctx.fill();
    if (!line) { ctx.beginPath(); ctx.arc(-0.93, -0.08, 0.024, 0, TAU); ctx.fill(); }
    // 羊角（螺旋 + 纹理）
    const hcx = -0.12, hcy = -0.8, r0 = 0.46, r1 = 0.12, a0 = -2.32, da = 4.6;
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30, a = a0 + da * t, r = r0 + (r1 - r0) * t;
      pts.push([hcx + Math.cos(a) * r, hcy + Math.sin(a) * r, a, t]);
    }
    ctx.save();
    if (line) {
      ctx.strokeStyle = main; ctx.lineWidth = lw * 1.25;
      ctx.beginPath();
      pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
      ctx.stroke();
    } else {
      ctx.fillStyle = main;
      pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 0.062 * (1 - p[3] * 0.6), 0, TAU); ctx.fill(); });
    }
    ctx.strokeStyle = line ? main : (cut || opt.emboss || 'rgba(120,60,10,.38)'); ctx.lineWidth = 0.024;
    for (let i = 3; i < pts.length; i += 3) {
      const p = pts[i], nx = Math.cos(p[2]), ny = Math.sin(p[2]);
      const tx = -ny, ty = nx, off = 0.055 * (1 - (i / pts.length) * 0.55);
      ctx.beginPath(); ctx.moveTo(p[0] - tx * off, p[1] - ty * off); ctx.lineTo(p[0] + tx * off, p[1] + ty * off); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  /* 印章 */
  function seal(ctx, cx, cy, size, str, opt) {
    opt = opt || {};
    const col = opt.color || '#c1271f', fg = opt.fg || '#fff6e6';
    ctx.save(); ctx.translate(cx, cy); if (opt.rot) ctx.rotate(opt.rot);
    rr(ctx, -size / 2, -size / 2, size, size, size * 0.16); ctx.fillStyle = col; ctx.fill();
    rr(ctx, -size / 2 + size * 0.08, -size / 2 + size * 0.08, size * 0.84, size * 0.84, size * 0.11);
    ctx.strokeStyle = rgba(fg, 0.6); ctx.lineWidth = Math.max(1, size * 0.035); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = Array.from(str);
    if (chars.length === 2) {
      ctx.font = fontStr(size * 0.36, FONT_BRUSH, '700');
      ctx.fillText(chars[0], 0, -size * 0.18); ctx.fillText(chars[1], 0, size * 0.2);
    } else {
      ctx.font = fontStr(size * 0.56, FONT_BRUSH, '700');
      ctx.fillText(str, 0, size * 0.02);
    }
    ctx.restore();
  }

  /* 樱花 / 桃花 */
  function blossom(ctx, x, y, r, petal, core, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.rotate(i * TAU / 5);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.56, r * 0.34, r * 0.55, 0, 0, TAU);
      ctx.fillStyle = petal; ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, TAU); ctx.fillStyle = core; ctx.fill();
    ctx.strokeStyle = core; ctx.lineWidth = Math.max(1, r * 0.045);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.34, Math.sin(a) * r * 0.34); ctx.stroke();
    }
    ctx.restore();
  }
  function leaf(ctx, x, y, len, wid, rot, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -wid, len, 0); ctx.quadraticCurveTo(len * 0.5, wid, 0, 0); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }

  /* 热气球与心形气球 */
  function hotBalloon(ctx, cx, cy, r, cols, stripe) {
    ctx.save();
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2] || cols[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 1.08);
    ctx.bezierCurveTo(cx + r * 0.95, cy - r * 0.95, cx + r * 1.02, cy - r * 0.05, cx + r * 0.36, cy + r * 0.62);
    ctx.lineTo(cx - r * 0.36, cy + r * 0.62);
    ctx.bezierCurveTo(cx - r * 1.02, cy - r * 0.05, cx - r * 0.95, cy - r * 0.95, cx, cy - r * 1.08);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = stripe || '#fff'; ctx.lineWidth = Math.max(1, r * 0.06);
    [-0.5, 0, 0.5].forEach(k => {
      ctx.beginPath(); ctx.moveTo(cx + k * r * 0.72, cy - r * 1.0);
      ctx.quadraticCurveTo(cx + k * r * 0.4, cy - r * 0.2, cx + k * r * 0.3, cy + r * 0.6); ctx.stroke();
    });
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,235,230,.7)'; ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.beginPath(); ctx.moveTo(cx - r * 0.26, cy + r * 0.64); ctx.lineTo(cx - r * 0.16, cy + r * 0.96);
    ctx.moveTo(cx + r * 0.26, cy + r * 0.64); ctx.lineTo(cx + r * 0.16, cy + r * 0.96); ctx.stroke();
    ctx.fillStyle = '#8a5433'; rr(ctx, cx - r * 0.2, cy + r * 0.95, r * 0.4, r * 0.26, r * 0.07); ctx.fill();
    ctx.restore();
  }
  function heartBalloon(ctx, cx, cy, r, cols) {
    ctx.save();
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2] || cols[1]);
    ctx.fillStyle = g; heartPath(ctx, cx, cy, r * 1.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = Math.max(1, r * 0.045);
    ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy - r * 0.3); ctx.quadraticCurveTo(cx - r * 0.25, cy - r * 0.58, cx + r * 0.02, cy - r * 0.36); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,225,235,.6)'; ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.beginPath(); ctx.moveTo(cx - r * 0.32, cy + r * 0.58); ctx.lineTo(cx - r * 0.14, cy + r * 1.24);
    ctx.moveTo(cx + r * 0.32, cy + r * 0.58); ctx.lineTo(cx + r * 0.14, cy + r * 1.24); ctx.stroke();
    ctx.fillStyle = '#8a4a5a'; rr(ctx, cx - r * 0.17, cy + r * 1.22, r * 0.34, r * 0.24, 5); ctx.fill();
    ctx.restore();
  }
  function crescent(ctx, x, y, r, color) {
    ctx.save(); ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.quadraticCurveTo(x + r * 0.22, y, x + Math.cos(Math.PI * 0.32) * r, y + Math.sin(Math.PI * 0.32) * r);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function confetti(ctx, seed, count, x0, y0, w, h, colors) {
    const rnd = seeded(seed);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const x = x0 + rnd() * w, y = y0 + rnd() * h, a = rnd() * TAU, sz = 9 + rnd() * 13;
      const col = colors[Math.floor(rnd() * colors.length)];
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = rgba(col, 0.5 + rnd() * 0.42);
      const type = Math.floor(rnd() * 3);
      if (type === 0) ctx.fillRect(-sz * 0.5, -sz * 0.22, sz, sz * 0.44);
      else if (type === 1) { ctx.beginPath(); ctx.moveTo(0, -sz * 0.5); ctx.lineTo(sz * 0.45, sz * 0.4); ctx.lineTo(-sz * 0.45, sz * 0.4); ctx.closePath(); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(0, 0, sz * 0.3, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function birthdayCake(ctx, cx, baseY, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(180,120,120,.16)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 2, s * 0.92, s * 0.12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f3c1c8';
    ctx.beginPath(); ctx.ellipse(cx, baseY, s * 0.86, s * 0.1, 0, 0, TAU); ctx.fill();
    // 下层
    ctx.fillStyle = '#ffe9d8'; rr(ctx, cx - s * 0.62, baseY - s * 0.52, s * 1.24, s * 0.46, 14); ctx.fill();
    ctx.fillStyle = '#f7aebc'; rr(ctx, cx - s * 0.62, baseY - s * 0.54, s * 1.24, s * 0.13, 9); ctx.fill();
    // 上层
    ctx.fillStyle = '#fff5ea'; rr(ctx, cx - s * 0.4, baseY - s * 0.86, s * 0.8, s * 0.35, 12); ctx.fill();
    ctx.fillStyle = '#fbc5d0'; rr(ctx, cx - s * 0.4, baseY - s * 0.88, s * 0.8, s * 0.11, 8); ctx.fill();
    // 装饰
    ctx.fillStyle = '#f59a8f';
    [-0.46, -0.2, 0.06, 0.3, 0.48].forEach(k => { ctx.beginPath(); ctx.arc(cx + k * s, baseY - s * 0.44, s * 0.032, 0, TAU); ctx.fill(); });
    ctx.fillStyle = '#f9d56e';
    [-0.26, 0, 0.26].forEach(k => { ctx.beginPath(); ctx.arc(cx + k * s, baseY - s * 0.8, s * 0.034, 0, TAU); ctx.fill(); });
    // 蜡烛
    [-0.2, 0, 0.2].forEach((k, idx) => {
      const x = cx + k * s, top = baseY - s * 1.08;
      ctx.fillStyle = ['#f48fb1', '#8fd3e8', '#ffd27a'][idx];
      rr(ctx, x - s * 0.022, top, s * 0.044, s * 0.22, 3); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.ellipse(x, top - s * 0.06, s * 0.036, s * 0.06, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.ellipse(x, top - s * 0.045, s * 0.018, s * 0.032, 0, 0, TAU); ctx.fill();
    });
    ctx.restore();
  }

  // 米白信纸面板
  function paperPanel(ctx, x, y, w, h, opt) {
    opt = opt || {};
    const r = opt.r == null ? 16 : opt.r;
    ctx.save();
    rr(ctx, x, y, w, h, r);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, opt.c0 || '#fffdf6'); g.addColorStop(1, opt.c1 || '#f6ead4');
    ctx.fillStyle = g; ctx.fill();
    if (opt.texture !== false) {
      ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
      const vg = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.28, x + w / 2, y + h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, opt.vignette || 'rgba(170,125,70,.16)');
      ctx.fillStyle = vg; ctx.fillRect(x, y, w, h);
      ctx.restore();
    }
    if (opt.border !== false) {
      ctx.strokeStyle = opt.border || 'rgba(190,150,92,.6)'; ctx.lineWidth = opt.lw || 2;
      rr(ctx, x, y, w, h, r); ctx.stroke();
    }
    if (opt.innerBorder) {
      const gap = opt.innerGap || 12;
      ctx.strokeStyle = opt.innerBorder; ctx.lineWidth = opt.innerLw || 1.4;
      rr(ctx, x + gap, y + gap, w - gap * 2, h - gap * 2, Math.max(4, r - gap * 0.6)); ctx.stroke();
    }
    ctx.restore();
  }


  /* ============================================================
     模板绘制：图片同款 9 款
     ============================================================ */
  function tplNewYearFireworks(ctx, d) {
    // 01 点亮跨年烟花 · 深蓝夜空 + 金色 2027
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05142e'); g.addColorStop(0.46, '#0a2852'); g.addColorStop(1, '#123f74');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(450, 430, 40, 450, 430, 520);
    rg.addColorStop(0, 'rgba(70,136,224,.34)'); rg.addColorStop(1, 'rgba(8,28,62,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    stars(ctx, 5, 150, 30, 30, 870, 900, 'rgba(214,232,255,.75)', 2.4);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(228,198,134,.55)', 1.6);
    // 外框顶部标题
    trackText(ctx, '01 / NEW YEAR · 2027', 450, 78, 5, { size: 23, family: FONT_SONG, weight: '600', color: '#ecd9ae' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(90, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 102, 196);
    ctx.shadowColor = 'rgba(255,210,120,.42)'; ctx.shadowBlur = 24;
    ctx.fillText('点亮跨年烟花', 450, 152);
    ctx.restore();
    trackText(ctx, '点亮烟花 · 一起倒数迎新年', 450, 222, 4, { size: 26, family: FONT_SANS, weight: '500', color: 'rgba(255,239,212,.92)' });

    // 内卡
    const cx = 64, cy = 258, cw = W - 128, ch = 900;
    rr(ctx, cx, cy, cw, ch, 22);
    let cg = ctx.createLinearGradient(0, cy, 0, cy + ch);
    cg.addColorStop(0, 'rgba(7,26,58,.93)'); cg.addColorStop(1, 'rgba(13,46,90,.97)');
    ctx.fillStyle = cg; ctx.fill();
    ctx.save(); rr(ctx, cx, cy, cw, ch, 22); ctx.strokeStyle = 'rgba(228,198,134,.72)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    cornerOrnaments(ctx, cx + 14, cy + 14, cw - 28, ch - 28, 44, 'rgba(236,210,152,.8)', 2);

    trackText(ctx, '2027 . 01 . 01', 450, 322, 6, { size: 24, family: FONT_SONG, weight: '600', color: '#f1dfb6' });

    // 烟花
    burst(ctx, 232, 492, 108, ['#6cb9ff', '#b9ddff', '#f4d58d'], { seed: 3, count: 46, lw: 2 });
    burst(ctx, 668, 478, 114, ['#f6c56a', '#ffe4a8', '#ffefc8'], { seed: 8, count: 50, lw: 2 });
    burst(ctx, 450, 430, 142, ['#ffd98a', '#fff1c9', '#8cc8ff'], { seed: 5, count: 64, lw: 2.3 });
    burst(ctx, 566, 540, 58, ['#ffffff', '#ffe7b0'], { seed: 11, count: 32, lw: 1.7 });
    burst(ctx, 330, 556, 42, ['#9fd0ff', '#ffffff'], { seed: 14, count: 26, lw: 1.5 });

    // 2027
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(164, FONT_LATIN, '700');
    ctx.fillStyle = goldGrad(ctx, 648, 776);
    ctx.shadowColor = 'rgba(255,196,96,.42)'; ctx.shadowBlur = 28;
    ctx.fillText('2027', 450, 706);
    ctx.restore();

    text(ctx, '新年快乐', 450, 796, 38, FONT_SONG, '#f8e9c8', '600');
    sideLines(ctx, 450, 797, 116, 96, 'rgba(240,214,160,.72)', 1.6);

    const to = d.to || '亲爱的你';
    text(ctx, '致 ' + to, 450, 846, 32, FONT_KAI, '#f6e2b6', '600', { maxW: 560, minSize: 22 });
    const box = { x: 180, y: 872, w: 540, h: 126 };
    const m = drawMsg(ctx, d.msg, box, { size: 32, family: FONT_KAI, color: '#fcf5e8', ratio: 1.58, min: 17, shadow: 'rgba(5,20,46,.85)' });
    text(ctx, '— ' + (d.from || '你的朋友') + ' —', 450, 1014, 27, FONT_KAI, 'rgba(246,230,196,.9)', '', { maxW: 520, minSize: 20 });
    // 底部城市夜景
    skyline(ctx, 100, 800, 1116, 82, '#071b3c', '#ffd88a', 9);
    waterShimmer(ctx, 100, 800, 1118, 1140, '#9cc8ff', 3, 24);
    // 日期小牌
    ctx.save();
    rr(ctx, 300, 1064, 300, 40, 20); ctx.fillStyle = 'rgba(7,24,52,.86)'; ctx.fill();
    ctx.strokeStyle = 'rgba(228,198,134,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
    trackText(ctx, '2027.01.01 · 元旦快乐', 450, 1085, 2.2, { size: 19, family: FONT_SANS, weight: '600', color: '#f2ddb0' });
  }

  function tplSpringFireworks(ctx, d) {
    // 02 给家人的烟花贺卡 · 红金灯笼 + 羊年大吉
    let g = ctx.createRadialGradient(450, 460, 60, 450, 560, 760);
    g.addColorStop(0, '#c62b27'); g.addColorStop(0.52, '#981116'); g.addColorStop(1, '#5c070c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 8, 70, 20, 20, 880, 880, 'rgba(255,224,170,.6)', 2);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.6)', 1.6);
    trackText(ctx, '02 / SPRING FESTIVAL · 2027', 450, 78, 5, { size: 23, family: FONT_SONG, weight: '600', color: '#f4d9a0' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(88, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 102, 196);
    ctx.shadowColor = 'rgba(255,188,96,.45)'; ctx.shadowBlur = 24;
    ctx.fillText('给家人的烟花贺卡', 450, 152);
    ctx.restore();
    trackText(ctx, '丁未羊年 · 正月初一', 450, 222, 5, { size: 27, family: FONT_KAI, weight: '600', color: 'rgba(255,232,196,.94)' });

    const cx = 64, cy = 258, cw = W - 128, ch = 900;
    rr(ctx, cx, cy, cw, ch, 22);
    let cg = ctx.createLinearGradient(0, cy, 0, cy + ch);
    cg.addColorStop(0, 'rgba(122,10,15,.92)'); cg.addColorStop(1, 'rgba(160,22,24,.94)');
    ctx.fillStyle = cg; ctx.fill();
    ctx.save(); rr(ctx, cx, cy, cw, ch, 22); ctx.strokeStyle = 'rgba(242,212,150,.75)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    cornerOrnaments(ctx, cx + 14, cy + 14, cw - 28, ch - 28, 44, 'rgba(242,214,156,.82)', 2);

    // 灯笼
    lantern(ctx, 150, 336, 74, ['#ff8a3c', '#ffe6a6', '#c22a1a']);
    lantern(ctx, 246, 312, 46, ['#ff9e4a', '#ffe9b6', '#c22a1a']);
    lantern(ctx, 750, 336, 74, ['#ff8a3c', '#ffe6a6', '#c22a1a']);
    lantern(ctx, 654, 312, 46, ['#ff9e4a', '#ffe9b6', '#c22a1a']);

    // 烟花（红金）
    burst(ctx, 252, 494, 104, ['#ffb347', '#ffe3a3', '#ff7a59'], { seed: 21, count: 48, lw: 2 });
    burst(ctx, 664, 476, 112, ['#ffd27a', '#fff0c4', '#ff8f5e'], { seed: 25, count: 52, lw: 2 });
    burst(ctx, 456, 438, 140, ['#ffd98a', '#ffefc2', '#ff8a5c'], { seed: 19, count: 64, lw: 2.3 });
    burst(ctx, 574, 540, 56, ['#ffffff', '#ffe2a6'], { seed: 27, count: 30, lw: 1.7 });

    // 羊年大吉
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(126, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 652, 764);
    ctx.shadowColor = 'rgba(90,4,8,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    ctx.fillText('羊年大吉', 450, 704);
    ctx.restore();
    trackText(ctx, '丁未 · 新春', 450, 786, 8, { size: 28, family: FONT_SONG, weight: '600', color: '#f8dfae' });
    sideLines(ctx, 450, 787, 122, 96, 'rgba(242,212,150,.7)', 1.6);

    const to = d.to || '爸爸妈妈';
    text(ctx, '致 ' + to, 450, 832, 32, FONT_KAI, '#ffe8c2', '600', { maxW: 560, minSize: 22 });
    const m = drawMsg(ctx, d.msg, { x: 174, y: 858, w: 552, h: 124 }, { size: 32, family: FONT_KAI, color: '#fff3df', ratio: 1.58, min: 17, shadow: 'rgba(70,4,8,.7)' });
    text(ctx, '— ' + (d.from || '你的家人') + ' —', 450, 998, 27, FONT_KAI, 'rgba(255,231,196,.92)', '', { maxW: 520, minSize: 20 });
    // 底部古塔与古镇
    pagoda(ctx, 176, 1118, 128, 5, '#4f050a', '#ffd27a');
    // 远处屋顶
    ctx.fillStyle = '#4f050a';
    [[268, 30, 30], [300, 36, 22], [338, 28, 26], [372, 40, 18]].forEach(b => {
      ctx.fillRect(b[0], 1118 - b[2], b[1], b[2]);
      ctx.beginPath(); ctx.moveTo(b[0] - 6, 1118 - b[2]); ctx.lineTo(b[0] + b[1] / 2, 1118 - b[2] - 10); ctx.lineTo(b[0] + b[1] + 6, 1118 - b[2]); ctx.closePath(); ctx.fill();
    });
    // 桥
    ctx.strokeStyle = '#4f050a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(610, 1118); ctx.quadraticCurveTo(720, 1058, 830, 1118); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const x = 624 + i * 22; const y = 1118 - Math.sin((i + 1) / 10 * Math.PI) * 36; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16); ctx.stroke(); }
    // 桥边灯笼光点
    ctx.fillStyle = '#ffc55a';
    [[132, 1100, 5], [206, 1088, 4], [250, 1102, 4], [596, 1098, 4], [680, 1076, 4], [778, 1084, 5], [812, 1100, 4]].forEach(pt => { ctx.beginPath(); ctx.arc(pt[0], pt[1], pt[2], 0, TAU); ctx.fill(); });
    waterShimmer(ctx, 110, 800, 1120, 1138, '#ffb37a', 6, 22);
    // 日期小牌
    ctx.save(); rr(ctx, 292, 1056, 316, 40, 20); ctx.fillStyle = 'rgba(72,5,9,.88)'; ctx.fill(); ctx.strokeStyle = 'rgba(242,212,150,.65)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    trackText(ctx, '2027.02.06 · 正月初一', 450, 1077, 2.2, { size: 19, family: FONT_SANS, weight: '600', color: '#f6dfb2' });
  }

  function tplValentine(ctx, d) {
    // 03 情人节 · 紫粉夜空 + 心形烟花
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2b0a2f'); g.addColorStop(0.42, '#5c1a50'); g.addColorStop(0.78, '#a13c6f'); g.addColorStop(1, '#d87493');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(450, 420, 30, 450, 420, 520);
    rg.addColorStop(0, 'rgba(255,140,190,.26)'); rg.addColorStop(1, 'rgba(50,10,50,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    stars(ctx, 12, 100, 30, 30, 870, 860, 'rgba(255,214,236,.7)', 2.2);
    // 小爱心点缀
    const rnd = seeded(44);
    for (let i = 0; i < 16; i++) {
      const hx = 50 + rnd() * 800, hy = 60 + rnd() * 880, hs = 8 + rnd() * 16;
      ctx.save(); ctx.globalAlpha = 0.12 + rnd() * 0.16; heartPath(ctx, hx, hy, hs); ctx.fillStyle = '#ffc2dc'; ctx.fill(); ctx.restore();
    }
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(255,206,228,.55)', 1.6);
    trackText(ctx, '03 / 02 · 14', 450, 78, 5, { size: 23, family: FONT_SONG, weight: '600', color: '#ffd6e6' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(88, FONT_BRUSH, '700');
    ctx.fillStyle = roseGrad(ctx, 100, 196);
    ctx.shadowColor = 'rgba(255,150,200,.42)'; ctx.shadowBlur = 24;
    ctx.fillText('送你一场心形烟花', 450, 152);
    ctx.restore();
    trackText(ctx, '把想说的话，藏进情人节贺卡里', 450, 222, 4, { size: 26, family: FONT_KAI, weight: '600', color: 'rgba(255,232,242,.92)' });

    const cx = 64, cy = 258, cw = W - 128, ch = 900;
    rr(ctx, cx, cy, cw, ch, 22);
    let cg = ctx.createLinearGradient(0, cy, 0, cy + ch);
    cg.addColorStop(0, 'rgba(40,8,46,.62)'); cg.addColorStop(1, 'rgba(78,20,68,.72)');
    ctx.fillStyle = cg; ctx.fill();
    ctx.save(); rr(ctx, cx, cy, cw, ch, 22); ctx.strokeStyle = 'rgba(255,206,228,.74)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    cornerOrnaments(ctx, cx + 14, cy + 14, cw - 28, ch - 28, 44, 'rgba(255,214,232,.82)', 2);

    trackText(ctx, '2027 . 02 . 14', 450, 318, 6, { size: 24, family: FONT_SONG, weight: '600', color: '#ffd9e8' });

    // 心形烟花
    burst(ctx, 218, 492, 84, ['#f2a7e6', '#c9a8ff', '#ffd7ea'], { seed: 31, count: 40, lw: 1.8 });
    burst(ctx, 688, 470, 88, ['#ff9fc4', '#ffd3e2', '#d8a6ff'], { seed: 37, count: 42, lw: 1.8 });
    heartBurst(ctx, 450, 470, 190, ['#ff9bc4', '#ffd0e3', '#e3a6ff', '#ffffff'], { seed: 23, outline: 84, inner: 40 });
    heartBurst(ctx, 606, 548, 58, ['#ffd0e3', '#ff9bc4', '#fff'], { seed: 29, outline: 44, inner: 14 });

    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(82, FONT_BRUSH, '700');
    ctx.fillStyle = roseGrad(ctx, 650, 728);
    ctx.shadowColor = 'rgba(255,150,200,.5)'; ctx.shadowBlur = 22;
    ctx.fillText('情人节快乐', 450, 686);
    ctx.restore();
    trackText(ctx, 'MY VALENTINE', 450, 742, 7, { size: 24, family: FONT_LATIN, weight: '600', color: '#ffe0ec' });
    sideLines(ctx, 450, 743, 130, 80, 'rgba(255,214,232,.72)', 1.5);

    const to = d.to || '亲爱的你';
    text(ctx, '致 ' + to, 450, 788, 32, FONT_KAI, '#ffe6f0', '600', { maxW: 560, minSize: 22 });
    drawMsg(ctx, d.msg, { x: 170, y: 814, w: 560, h: 122 }, { size: 32, family: FONT_KAI, color: '#fff6fa', ratio: 1.58, min: 17, shadow: 'rgba(40,8,46,.7)' });
    text(ctx, '— ' + (d.from || '爱你的我') + ' —', 450, 954, 27, FONT_KAI, 'rgba(255,226,238,.94)', '', { maxW: 520, minSize: 20 });

    // 底部远山、村庄与气球
    ctx.save();
    ctx.fillStyle = '#3d1436';
    ctx.beginPath(); ctx.moveTo(70, 1118);
    ctx.quadraticCurveTo(190, 1030, 320, 1086); ctx.quadraticCurveTo(470, 1130, 610, 1062); ctx.quadraticCurveTo(740, 1006, 836, 1074);
    ctx.lineTo(836, 1146); ctx.lineTo(70, 1146); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c0e2a';
    // 村庄剪影
    [[190, 50, 24], [246, 42, 18], [560, 56, 26], [628, 40, 20], [694, 46, 22]].forEach(b => {
      ctx.fillRect(b[0], 1120 - b[2], b[1], b[2]);
      ctx.beginPath(); ctx.moveTo(b[0] - 5, 1120 - b[2]); ctx.lineTo(b[0] + b[1] / 2, 1120 - b[2] - 11); ctx.lineTo(b[0] + b[1] + 5, 1120 - b[2]); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#ffcf8a';
    [[205, 1108], [262, 1106], [580, 1106], [644, 1104], [708, 1106], [132, 1076], [782, 1072]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, TAU); ctx.fill(); });
    ctx.restore();
    waterShimmer(ctx, 100, 800, 1128, 1140, '#ffb8d4', 7, 22);
    heartBalloon(ctx, 146, 926, 36, ['#ffc4dc', '#ff7fb2', '#d8457e']);
    heartBalloon(ctx, 762, 884, 27, ['#ffd1e2', '#ff94bf', '#e05a90']);
    // 小牌
    ctx.save(); rr(ctx, 292, 1050, 316, 40, 20); ctx.fillStyle = 'rgba(42,10,40,.86)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,206,228,.6)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    trackText(ctx, '2027.02.14 · 情人节', 450, 1071, 2.4, { size: 19, family: FONT_SANS, weight: '600', color: '#ffe2ee' });
  }

  function tplFuGoat(ctx, d) {
    // 04 福羊直上 · 红底金字 + 米白信纸
    let g = ctx.createRadialGradient(450, 280, 80, 450, 520, 780);
    g.addColorStop(0, '#c82824'); g.addColorStop(0.55, '#961116'); g.addColorStop(1, '#670a0e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 51, 50, 30, 30, 870, 1180, 'rgba(255,216,150,.5)', 1.8);
    swirl(ctx, 108, 250, 120, '#f4c56a', 2.4, 0.16);
    swirl(ctx, 790, 120, 96, '#f4c56a', 2.2, 0.16);
    swirl(ctx, 808, 1110, 120, '#f4c56a', 2.4, 0.12);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.58)', 1.6);
    text(ctx, '2027 · CHINESE NEW YEAR', 78, 78, 21, FONT_SONG, 'rgba(246,220,168,.9)', '600', { align: 'left' });
    text(ctx, '丁未羊年 · 新春', 822, 78, 22, FONT_KAI, 'rgba(246,220,168,.9)', '600', { align: 'right' });
    // 大标题
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(168, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 106, 304);
    ctx.shadowColor = 'rgba(70,4,6,.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 5;
    ctx.fillText('福羊直上', 450, 206);
    ctx.restore();
    sideLines(ctx, 450, 306, 190, 110, 'rgba(244,214,152,.62)', 1.8);
    text(ctx, 'HAPPY NEW YEAR · 万事顺遂', 450, 306, 19, FONT_LATIN, 'rgba(250,226,176,.88)', '600');

    // 信纸
    const px = 60, py = 350, pw = 780, ph = 796;
    paperPanel(ctx, px, py, pw, ph, { r: 18, c0: '#fffaf0', c1: '#f4e4c8', border: 'rgba(198,152,86,.8)', lw: 2.4, innerBorder: 'rgba(198,152,86,.42)', innerGap: 12 });
    // 纸面浅云纹
    ctx.save(); rr(ctx, px + 12, py + 12, pw - 24, ph - 24, 12); ctx.clip();
    swirl(ctx, 762, 440, 120, '#b9905a', 2.4, 0.14);
    swirl(ctx, 120, 1060, 130, '#b9905a', 2.4, 0.13);
    ctx.restore();
    // 收件人
    text(ctx, '亲爱的 ' + (d.to || '家人') + '：', 128, 438, 34, FONT_KAI, '#5a3316', '700', { align: 'left', maxW: 640, minSize: 24 });
    // 正文
    const m = drawMsg(ctx, d.msg, { x: 128, y: 486, w: 644, h: 390 }, { size: 33, family: FONT_KAI, color: '#4c311c', align: 'left', ratio: 1.78, min: 21 });
    // 落款
    const signY = Math.min(1010, Math.max(m.bottom + 70, 900));
    text(ctx, '—— ' + (d.from || '小禾'), 762, signY, 30, FONT_KAI, '#5a3316', '600', { align: 'right', maxW: 420, minSize: 22 });
    text(ctx, '2027 年 2 月 6 日', 762, signY + 44, 23, FONT_SONG, 'rgba(110,72,38,.82)', '600', { align: 'right' });
    seal(ctx, 158, 1022, 78, '福', { color: '#c3271f', fg: '#fff4e0', rot: -0.04 });
  }

  function tplXingyun(ctx, d) {
    // 05 羊年行大运 · 红底金字 + 米白红线信笺
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8f1015'); g.addColorStop(0.45, '#b51e22'); g.addColorStop(1, '#7c0c11');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 55, 60, 30, 30, 870, 900, 'rgba(255,220,160,.55)', 2);
    // 背景大 2027
    ctx.save();
    ctx.font = fontStr(250, FONT_LATIN, '700');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(255,212,140,.13)'; ctx.lineWidth = 3;
    ctx.strokeText('2027', 450, 210);
    ctx.restore();
    swirl(ctx, 100, 120, 130, '#f4c56a', 2.4, 0.2);
    swirl(ctx, 800, 300, 120, '#f4c56a', 2.4, 0.18);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.58)', 1.6);
    text(ctx, '2027 CHINESE NEW YEAR', 78, 78, 21, FONT_LATIN, 'rgba(246,220,168,.9)', '600', { align: 'left' });
    text(ctx, '丁未羊年 · 新春', 822, 78, 22, FONT_KAI, 'rgba(246,220,168,.9)', '600', { align: 'right' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(142, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 108, 276);
    ctx.shadowColor = 'rgba(60,4,6,.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
    ctx.fillText('羊年行大运', 450, 192);
    ctx.restore();
    sideLines(ctx, 450, 286, 170, 100, 'rgba(244,214,152,.62)', 1.6);

    // 米白信笺
    const px = 60, py = 326, pw = 780, ph = 820;
    paperPanel(ctx, px, py, pw, ph, { r: 16, c0: '#fffdf6', c1: '#f5e9d3', border: '#b62620', lw: 2.6, innerBorder: 'rgba(182,38,32,.62)', innerGap: 13, innerLw: 1.4 });
    cornerOrnaments(ctx, px + 22, py + 22, pw - 44, ph - 44, 34, 'rgba(182,38,32,.62)', 1.8);
    // 顶部徽标
    const hy = 406;
    text(ctx, '灵羊献瑞', 310, hy, 28, FONT_SONG, '#a51c1a', '700');
    text(ctx, '鸿运当头', 590, hy, 28, FONT_SONG, '#a51c1a', '700');
    ctx.save(); ctx.fillStyle = '#b62620'; ctx.beginPath(); ctx.arc(450, hy, 29, 0, TAU); ctx.fill(); ctx.restore();
    ram(ctx, 450, hy + 1, 13, { color: '#ffe9c2', cut: '#b62620', eye: '#b62620' });
    sideLines(ctx, 450, hy + 44, 44, 120, 'rgba(182,38,32,.5)', 1.4);
    text(ctx, '亲爱的 ' + (d.to || '家人') + '：', 150, 494, 32, FONT_KAI, '#8f1d17', '700', { align: 'left', maxW: 600, minSize: 22 });

    const m = drawMsg(ctx, d.msg, { x: 150, y: 522, w: 600, h: 360 }, { size: 34, family: FONT_KAI, color: '#4b2a15', ratio: 1.82, min: 21 });
    const signY = Math.min(968, Math.max(m.bottom + 58, 880));
    text(ctx, '—— ' + (d.from || '你的朋友'), 450, signY, 29, FONT_KAI, '#8f1d17', '600', { maxW: 520, minSize: 22 });

    // 底部：2027 + 小羊徽章
    const emY = 1052;
    ctx.save();
    ctx.strokeStyle = 'rgba(182,38,32,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(450, emY, 40, 0, TAU); ctx.stroke();
    ctx.restore();
    ram(ctx, 450, emY + 1, 17, { color: '#c1873a', cut: '#fff8e8', eye: '#8a5520' });
    text(ctx, '2027 · 丁未羊年', 450, emY + 66, 20, FONT_SONG, 'rgba(140,44,30,.88)', '600');
    seal(ctx, 736, 408, 56, '羊', { color: '#b62620', fg: '#fff4e0', rot: 0.05 });
  }

  function tplLingYang(ctx, d) {
    // 06 灵羊献瑞 · 红底金羊线描 + 米白信笺
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#a1171c'); g.addColorStop(0.3, '#851218'); g.addColorStop(1, '#5f080d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 61, 80, 30, 30, 870, 380, 'rgba(255,224,170,.65)', 2.4);
    swirl(ctx, 100, 180, 130, '#f4c56a', 2.4, 0.16);
    swirl(ctx, 810, 150, 110, '#f4c56a', 2.4, 0.16);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.55)', 1.6);
    trackText(ctx, 'CHINESE NEW YEAR · 2027', 450, 72, 5, { size: 21, family: FONT_LATIN, weight: '600', color: '#f1d9a8' });
    // 金羊线描水印
    ram(ctx, 640, 208, 62, { style: 'line', color: 'rgba(248,212,140,.4)', lw: 0.045 });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(138, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 110, 262);
    ctx.shadowColor = 'rgba(50,4,6,.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
    ctx.fillText('灵羊献瑞', 410, 178);
    ctx.restore();
    text(ctx, '丁未羊年 · 新春', 410, 262, 24, FONT_KAI, 'rgba(255,228,180,.9)', '600');
    trackText(ctx, '羊沐嘉年 · 诸事皆安', 450, 328, 6, { size: 30, family: FONT_SONG, weight: '600', color: '#f7dfae' });
    sideLines(ctx, 450, 329, 158, 80, 'rgba(242,212,150,.62)', 1.5);

    // 信纸
    const px = 56, py = 370, pw = 788, ph = 780;
    paperPanel(ctx, px, py, pw, ph, { r: 18, c0: '#fffdf6', c1: '#f6ecd8', border: 'rgba(200,158,96,.82)', lw: 2.2, innerBorder: 'rgba(200,158,96,.45)', innerGap: 11 });
    trackText(ctx, 'HAPPY CHINESE NEW YEAR', 450, 432, 4, { size: 21, family: FONT_LATIN, weight: '600', color: '#a2574a' });
    text(ctx, '羊沐嘉年 · 诸事皆安', 450, 482, 36, FONT_SONG, '#a02320', '700');
    text(ctx, '致 ' + (d.to || '亲爱的你') + '：', 450, 528, 31, FONT_KAI, '#8f2c1f', '700', { maxW: 600, minSize: 22 });

    const m = drawMsg(ctx, d.msg, { x: 154, y: 554, w: 592, h: 316 }, { size: 34, family: FONT_KAI, color: '#4c2e19', ratio: 1.8, min: 21 });
    const signY = Math.min(936, Math.max(m.bottom + 56, 860));
    text(ctx, '—— ' + (d.from || '你的朋友'), 450, signY, 29, FONT_KAI, '#6d4320', '600', { maxW: 520, minSize: 22 });

    // 底部金色羊徽 + 2027
    const ey = 1036;
    ctx.save();
    ctx.strokeStyle = 'rgba(190,140,70,.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(450, ey, 42, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,140,70,.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(450, ey, 48, 0, TAU); ctx.stroke();
    ctx.restore();
    ram(ctx, 450, ey + 1, 18, { color: '#bc8a45', cut: '#fdf6e6', eye: '#7c4a1c' });
    text(ctx, '2027 · 丁未羊年', 450, 1108, 20, FONT_SONG, 'rgba(140,82,42,.9)', '600');
    seal(ctx, 742, 1066, 54, '羊', { color: '#b62620', fg: '#fff4e0', rot: 0.04 });
  }

  function tplYangYang(ctx, d) {
    // 07 羊羊得意 · 红底金羊 + 白色信笺
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#9a1519'); g.addColorStop(0.5, '#b82024'); g.addColorStop(1, '#8a1014');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 67, 70, 30, 30, 870, 300, 'rgba(255,220,160,.6)', 2.2);
    burst(ctx, 160, 200, 110, ['#ffcf7a', '#ffe9b8', '#ff9a66'], { seed: 71, count: 40, lw: 1.8 });
    burst(ctx, 745, 180, 95, ['#ffcf7a', '#ffe9b8'], { seed: 73, count: 36, lw: 1.8 });
    ram(ctx, 700, 220, 40, { style: 'line', color: 'rgba(255,220,160,.42)', lw: 0.045 });
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.58)', 1.6);
    trackText(ctx, 'HAPPY NEW YEAR · 2027', 450, 70, 5, { size: 21, family: FONT_LATIN, weight: '600', color: '#f3d9a4' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(132, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 100, 236);
    ctx.shadowColor = 'rgba(50,4,6,.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
    ctx.fillText('羊羊得意', 450, 168);
    ctx.restore();
    text(ctx, '喜气洋洋 · 万事顺心', 450, 250, 25, FONT_KAI, 'rgba(255,230,190,.92)', '600');

    // 白色信笺
    const px = 56, py = 296, pw = 788, ph = 850;
    paperPanel(ctx, px, py, pw, ph, { r: 16, c0: '#fffef9', c1: '#f7efdf', border: 'rgba(238,204,150,.95)', lw: 2.4, innerBorder: 'rgba(182,38,32,.5)', innerGap: 12, innerLw: 1.4 });
    cornerOrnaments(ctx, px + 22, py + 22, pw - 44, ph - 44, 34, 'rgba(182,38,32,.58)', 1.8);
    trackText(ctx, 'HAPPY NEW YEAR', 450, 366, 5, { size: 21, family: FONT_LATIN, weight: '600', color: '#a8262a' });
    // 顶部红色小字
    text(ctx, '致 ' + (d.to || '亲爱的你') + '：', 450, 414, 31, FONT_KAI, '#7a2a22', '700', { maxW: 600, minSize: 22 });

    const m = drawMsg(ctx, d.msg, { x: 150, y: 448, w: 600, h: 400 }, { size: 34, family: FONT_KAI, color: '#42281a', ratio: 1.8, min: 21 });
    const signY = Math.min(1000, Math.max(m.bottom + 60, 890));
    text(ctx, '—— ' + (d.from || '你的朋友'), 450, signY, 29, FONT_KAI, '#7a2a22', '600', { maxW: 520, minSize: 22 });
    seal(ctx, 160, 1042, 64, '羊', { color: '#b82722', fg: '#fff4e0', rot: -0.05 });
    ram(ctx, 742, 1034, 38, { style: 'line', color: 'rgba(186,134,66,.85)', lw: 0.045 });
    text(ctx, '2027 · 丁未羊年', 450, 1094, 20, FONT_SONG, 'rgba(150,82,52,.88)', '600');
  }

  function tplNewYear2027(ctx, d) {
    // 08 新年快乐 2027 · 浮雕红羊 + 米黄信笺
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8e1418'); g.addColorStop(0.42, '#a81b1f'); g.addColorStop(1, '#7a1014');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 暗纹云纹
    ctx.save(); ctx.globalAlpha = 1;
    for (let gy = 80; gy < 560; gy += 120) for (let gx = 60; gx < 900; gx += 140) swirl(ctx, gx, gy, 44, '#ffcf8a', 1.6, 0.07);
    ctx.restore();
    stars(ctx, 81, 40, 30, 30, 870, 520, 'rgba(255,224,170,.45)', 1.8);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.52)', 1.6);
    text(ctx, 'HAPPY NEW YEAR', 78, 76, 20, FONT_LATIN, 'rgba(246,220,168,.86)', '600', { align: 'left' });
    text(ctx, '丁未羊年', 822, 76, 22, FONT_KAI, 'rgba(246,220,168,.86)', '600', { align: 'right' });
    // 背景 2027 描边
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(190, FONT_LATIN, '700');
    ctx.strokeStyle = 'rgba(255,206,130,.22)'; ctx.lineWidth = 2.4;
    ctx.strokeText('2027', 450, 318);
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(96, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 96, 190);
    ctx.shadowColor = 'rgba(50,4,6,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
    ctx.fillText('新年快乐', 450, 148);
    ctx.restore();
    // 浮雕羊
    ctx.save();
    ctx.shadowColor = 'rgba(40,2,4,.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ram(ctx, 450, 344, 96, { color: '#b62328', cut: 'rgba(78,8,12,.75)', eye: '#ffd9a0' });
    ctx.restore();
    // 羊角高光
    ram(ctx, 450, 344, 96, { style: 'line', color: 'rgba(255,200,132,.35)', lw: 0.03, quiet: true });
    trackText(ctx, '羊启新岁 · 共赴新程', 450, 478, 6, { size: 26, family: FONT_SONG, weight: '600', color: '#f5dbaa' });

    // 米黄信笺
    const px = 56, py = 502, pw = 788, ph = 648;
    paperPanel(ctx, px, py, pw, ph, { r: 16, c0: '#fdf7e8', c1: '#f3e4c8', border: 'rgba(200,160,100,.8)', lw: 2.2, innerBorder: 'rgba(200,160,100,.42)', innerGap: 11 });
    trackText(ctx, 'HAPPY CHINESE NEW YEAR', 450, 562, 4, { size: 20, family: FONT_LATIN, weight: '600', color: '#8d5a3a' });
    // 小徽章
    ctx.save(); ctx.fillStyle = 'rgba(200,150,80,.16)'; ctx.beginPath(); ctx.arc(450, 610, 27, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(170,120,60,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(450, 610, 27, 0, TAU); ctx.stroke(); ctx.restore();
    ram(ctx, 450, 611, 11, { color: '#a97a3d', cut: '#f8efdc', eye: '#7c4a1c' });
    text(ctx, '致 ' + (d.to || '亲爱的你') + '：', 450, 666, 31, FONT_KAI, '#7d4a28', '700', { maxW: 584, minSize: 22 });

    const m = drawMsg(ctx, d.msg, { x: 158, y: 686, w: 584, h: 256 }, { size: 32, family: FONT_KAI, color: '#4b311d', ratio: 1.76, min: 20 });
    const signY = Math.min(1010, Math.max(m.bottom + 46, 930));
    text(ctx, '—— ' + (d.from || '你的朋友'), 450, signY, 28, FONT_KAI, '#7d4a28', '600', { maxW: 520, minSize: 21 });
    text(ctx, '2027 · 丁未羊年', 450, 1100, 20, FONT_SONG, 'rgba(146,86,52,.9)', '600');
  }

  function tplYangnianDaji(ctx, d) {
    // 09 羊年大吉 · 红底金线羊 + 白色信笺
    let g = ctx.createRadialGradient(450, 300, 40, 450, 500, 760);
    g.addColorStop(0, '#b81f23'); g.addColorStop(0.55, '#981318'); g.addColorStop(1, '#720b10');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 91, 60, 30, 30, 870, 320, 'rgba(255,220,160,.55)', 2.2);
    // 顶部金线羊水印
    ram(ctx, 700, 200, 62, { style: 'line', color: 'rgba(250,214,142,.34)', lw: 0.045 });
    burst(ctx, 170, 130, 70, ['#ffcf7a', '#ffe9b8', '#ff9a66'], { seed: 93, count: 28, lw: 1.5 });
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(242,212,150,.56)', 1.6);
    trackText(ctx, 'HAPPY NEW YEAR · 2027', 450, 70, 5, { size: 21, family: FONT_LATIN, weight: '600', color: '#f3d9a4' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(140, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 104, 246);
    ctx.shadowColor = 'rgba(50,4,6,.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 5;
    ctx.fillText('羊年大吉', 450, 176);
    ctx.restore();
    text(ctx, '恭贺新春 · 恭迎新年', 450, 258, 25, FONT_KAI, 'rgba(255,230,190,.92)', '600');

    // 白色信笺
    const px = 56, py = 304, pw = 788, ph = 842;
    paperPanel(ctx, px, py, pw, ph, { r: 12, c0: '#fffef9', c1: '#f8f1e2', border: '#b62420', lw: 2.6, innerBorder: 'rgba(182,38,32,.62)', innerGap: 12, innerLw: 1.3 });
    cornerOrnaments(ctx, px + 20, py + 20, pw - 40, ph - 40, 30, 'rgba(182,38,32,.56)', 1.6);
    // 红色小标题
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(58, FONT_BRUSH, '700');
    ctx.fillStyle = '#b72622';
    ctx.fillText('羊年大吉', 450, 372);
    ctx.restore();
    trackText(ctx, 'HAPPY NEW YEAR', 450, 422, 4, { size: 19, family: FONT_LATIN, weight: '600', color: '#b72622' });

    text(ctx, '致 ' + (d.to || '敬爱的您') + '：', 154, 478, 31, FONT_KAI, '#6d2a1f', '700', { align: 'left', maxW: 600, minSize: 22 });
    const m = drawMsg(ctx, d.msg, { x: 154, y: 512, w: 592, h: 380 }, { size: 33, family: FONT_KAI, color: '#3f2819', align: 'left', ratio: 1.8, min: 21 });
    const signY = Math.min(1000, Math.max(m.bottom + 52, 890));
    text(ctx, '—— ' + (d.from || '您的朋友'), 746, signY, 29, FONT_KAI, '#6d2a1f', '600', { align: 'right', maxW: 460, minSize: 22 });
    seal(ctx, 168, 1036, 60, '吉', { color: '#b72622', fg: '#fff4e0', rot: -0.04 });
    ram(ctx, 742, 1036, 36, { style: 'line', color: 'rgba(190,136,64,.9)', lw: 0.045 });
    trackText(ctx, '恭贺新春 · 恭迎新年', 450, 1102, 5, { size: 22, family: FONT_SONG, weight: '600', color: '#a82420' });
  }

  /* ============================================================
     额外新增模板 6 款（桃李师恩 / 星河长信 / 兄弟情深 / 生日快乐 / 春日花笺 / 落日告白）
     ============================================================ */
  function tplPeachBlossom(ctx, d) {
    // 10 桃李师恩 · 暖桃色桃花信笺
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fffbf4'); g.addColorStop(0.5, '#fdeee3'); g.addColorStop(1, '#f8e2d5');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(770, 140, 20, 770, 140, 380);
    rg.addColorStop(0, 'rgba(255,196,186,.4)'); rg.addColorStop(1, 'rgba(255,220,205,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    rg = ctx.createRadialGradient(80, 1080, 20, 80, 1080, 360);
    rg.addColorStop(0, 'rgba(247,183,190,.34)'); rg.addColorStop(1, 'rgba(255,225,210,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

    // 桃花枝：左上
    ctx.save();
    ctx.strokeStyle = '#8a5a4c'; ctx.lineCap = 'round';
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-10, 96); ctx.quadraticCurveTo(120, 88, 250, 52); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(104, 86); ctx.quadraticCurveTo(150, 130, 156, 178); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(196, 68); ctx.quadraticCurveTo(228, 44, 276, 42); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(70, 92); ctx.quadraticCurveTo(46, 128, 34, 156); ctx.stroke();
    // 叶片
    leaf(ctx, 108, 96, 46, 14, 0.5, '#9fb98d');
    leaf(ctx, 200, 66, 42, 13, -0.35, '#8fb080');
    leaf(ctx, 256, 56, 40, 12, -0.9, '#a9c197');
    leaf(ctx, 150, 150, 36, 11, 1.1, '#a3bc92');
    // 花朵
    [[46, 108, 26, 0.3], [128, 112, 30, 1.2], [162, 172, 24, 2.1], [236, 44, 27, 0.8], [286, 72, 22, 1.7], [86, 58, 22, 2.6]].forEach(f => {
      blossom(ctx, f[0], f[1], f[2], '#f8b3be', '#f9d27c', f[3]);
    });
    [[112, 72, 16, '#fbd0d6'], [268, 34, 15, '#fbd0d6']].forEach(f => {
      blossom(ctx, f[0], f[1], f[2], '#fcd3d9', '#f7cd7f', 0.6);
    });
    ctx.restore();

    // 花枝：右下
    ctx.save();
    ctx.strokeStyle = '#8a5a4c'; ctx.lineCap = 'round';
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(910, 1112); ctx.quadraticCurveTo(800, 1104, 700, 1138); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(806, 1100); ctx.quadraticCurveTo(772, 1060, 760, 1028); ctx.stroke();
    leaf(ctx, 790, 1102, 46, 14, 0.4, '#9fb98d');
    leaf(ctx, 762, 1058, 36, 11, -1.2, '#a3bc92');
    leaf(ctx, 722, 1130, 40, 12, 0.3, '#8fb080');
    [[836, 1082, 28, 0.4], [764, 1022, 23, 1.4], [718, 1124, 20, 2.2], [790, 1132, 18, 0.9]].forEach(f => {
      blossom(ctx, f[0], f[1], f[2], '#f8b3be', '#f9d27c', f[3]);
    });
    ctx.restore();
    // 右上小枝
    leaf(ctx, 872, 210, 34, 10, 2.4, '#a9c197');
    blossom(ctx, 852, 232, 20, '#fbd0d6', '#f7cd7f', 0.5);

    frame(ctx, 26, 26, W - 52, H - 52, 'rgba(206,154,142,.45)', 1.5);

    trackText(ctx, 'THANK YOU · 师恩难忘', 450, 92, 5, { size: 21, family: FONT_SONG, weight: '600', color: '#b98178' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(102, FONT_BRUSH, '700');
    ctx.fillStyle = '#8e3d42';
    ctx.shadowColor = 'rgba(255,240,230,.9)'; ctx.shadowBlur = 10;
    ctx.fillText('桃李师恩', 450, 170);
    ctx.restore();
    text(ctx, '一支粉笔，两袖清风；三尺讲台，四季晴雨', 450, 246, 25, FONT_KAI, '#a4726a', '600');

    const px = 76, py = 300, pw = 748, ph = 820;
    paperPanel(ctx, px, py, pw, ph, { r: 20, c0: 'rgba(255,253,248,.92)', c1: 'rgba(253,245,236,.92)', border: 'rgba(214,164,152,.8)', lw: 2, innerBorder: 'rgba(214,164,152,.42)', innerGap: 12, texture: true, vignette: 'rgba(200,140,120,.10)' });
    cornerOrnaments(ctx, px + 22, py + 22, pw - 44, ph - 44, 32, 'rgba(206,140,130,.58)', 1.6);

    text(ctx, '敬爱的 ' + (d.to || '老师') + '：', 146, 398, 34, FONT_KAI, '#70373b', '700', { align: 'left', maxW: 620, minSize: 24 });
    const m = drawMsg(ctx, d.msg, { x: 146, y: 444, w: 608, h: 390 }, { size: 32, family: FONT_KAI, color: '#4d3535', align: 'left', ratio: 1.86, min: 21 });
    const signY = Math.min(950, Math.max(m.bottom + 62, 850));
    text(ctx, '—— ' + (d.from || '您的学生'), 744, signY, 30, FONT_KAI, '#70373b', '600', { align: 'right', maxW: 500, minSize: 22 });
    text(ctx, '2027 · 春', 744, signY + 42, 22, FONT_SONG, 'rgba(140,88,80,.78)', '600', { align: 'right' });
    seal(ctx, 168, 1028, 58, '谢', { color: '#c66a70', fg: '#fff6ee', rot: -0.04 });
    trackText(ctx, '桃李满天下 · 春晖遍四方', 450, 1092, 4, { size: 21, family: FONT_SONG, weight: '600', color: 'rgba(170,112,100,.85)' });
  }

  function tplStarLetter(ctx, d) {
    // 11 星河长信 · 靛蓝星空 + 弯月星辰
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#060c22'); g.addColorStop(0.45, '#111e48'); g.addColorStop(0.8, '#252a66'); g.addColorStop(1, '#161b46');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(690, 190, 10, 690, 190, 320);
    rg.addColorStop(0, 'rgba(255,232,184,.28)'); rg.addColorStop(1, 'rgba(20,30,80,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    rg = ctx.createRadialGradient(170, 780, 10, 170, 780, 420);
    rg.addColorStop(0, 'rgba(120,136,255,.22)'); rg.addColorStop(1, 'rgba(15,24,60,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    stars(ctx, 101, 240, 24, 24, 876, 1000, 'rgba(222,232,255,.9)', 2.2);

    // 弯月与光晕
    ctx.save();
    ctx.fillStyle = 'rgba(255,236,190,.9)';
    crescent(ctx, 742, 166, 58, '#ffe9b8');
    ctx.restore();
    star4(ctx, 806, 222, 9, 'rgba(255,240,200,.9)', 0.2);
    star4(ctx, 690, 108, 6, 'rgba(255,240,200,.8)', 0.5);

    // 流星
    ctx.save();
    const sg = ctx.createLinearGradient(120, 100, 250, 160);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(210,226,255,.85)');
    ctx.strokeStyle = sg; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(120, 100); ctx.lineTo(250, 160); ctx.stroke();
    ctx.restore();
    star4(ctx, 252, 161, 7, '#ffffff', 0.4);
    ctx.save();
    const sg2 = ctx.createLinearGradient(560, 92, 650, 128);
    sg2.addColorStop(0, 'rgba(255,255,255,0)'); sg2.addColorStop(1, 'rgba(210,226,255,.7)');
    ctx.strokeStyle = sg2; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(560, 92); ctx.lineTo(650, 128); ctx.stroke();
    ctx.restore();

    // 远山
    ctx.save();
    ctx.fillStyle = '#121a42';
    ctx.beginPath(); ctx.moveTo(0, 1010); ctx.quadraticCurveTo(160, 930, 330, 986); ctx.quadraticCurveTo(520, 1046, 690, 964); ctx.quadraticCurveTo(800, 918, 900, 980); ctx.lineTo(900, 1200); ctx.lineTo(0, 1200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#080e26';
    ctx.beginPath(); ctx.moveTo(0, 1090); ctx.quadraticCurveTo(180, 1024, 380, 1076); ctx.quadraticCurveTo(600, 1132, 760, 1058); ctx.quadraticCurveTo(840, 1026, 900, 1052); ctx.lineTo(900, 1200); ctx.lineTo(0, 1200); ctx.closePath(); ctx.fill();
    ctx.restore();

    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(174,192,255,.42)', 1.5);
    trackText(ctx, 'LETTER FROM THE STARS', 450, 82, 5, { size: 20, family: FONT_LATIN, weight: '600', color: '#aebbff' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(102, FONT_BRUSH, '700');
    const tg = ctx.createLinearGradient(0, 118, 0, 214);
    tg.addColorStop(0, '#f2f6ff'); tg.addColorStop(0.55, '#c3d2ff'); tg.addColorStop(1, '#8ea7ff');
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(140,168,255,.55)'; ctx.shadowBlur = 24;
    ctx.fillText('星河长信', 450, 166);
    ctx.restore();
    text(ctx, '见字如面，展信舒颜', 450, 242, 27, FONT_KAI, '#c6d2f8', '600');

    // 信纸面板
    const px = 64, py = 286, pw = 772, ph = 852;
    rr(ctx, px, py, pw, ph, 24); ctx.fillStyle = 'rgba(7,13,38,.52)'; ctx.fill();
    ctx.save(); rr(ctx, px, py, pw, ph, 24); ctx.strokeStyle = 'rgba(176,194,255,.42)'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
    ctx.save(); rr(ctx, px + 12, py + 12, pw - 24, ph - 24, 18); ctx.strokeStyle = 'rgba(176,194,255,.2)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    star4(ctx, px + 34, py + 34, 9, 'rgba(200,216,255,.85)', 0.2);
    star4(ctx, px + pw - 34, py + 34, 9, 'rgba(200,216,255,.85)', 0.4);
    star4(ctx, px + 34, py + ph - 34, 8, 'rgba(200,216,255,.7)', 0.3);
    star4(ctx, px + pw - 34, py + ph - 34, 8, 'rgba(200,216,255,.7)', 0.6);

    text(ctx, '致 ' + (d.to || '远方的你'), 450, 384, 34, FONT_KAI, '#e8eeff', '600', { maxW: 580, minSize: 24 });
    const m = drawMsg(ctx, d.msg, { x: 160, y: 420, w: 580, h: 380 }, { size: 34, family: FONT_KAI, color: '#f4f7ff', ratio: 1.84, min: 21, shadow: 'rgba(6,12,36,.85)', shadowBlur: 12 });
    const signY = Math.min(960, Math.max(m.bottom + 62, 870));
    text(ctx, '—— ' + (d.from || '你的朋友'), 450, signY, 29, FONT_KAI, 'rgba(226,234,255,.94)', '600', { maxW: 520, minSize: 22 });

    // 底部星座线 + 寄语
    ctx.save();
    ctx.strokeStyle = 'rgba(190,208,255,.42)'; ctx.lineWidth = 1.4;
    const pts = [[250, 1090], [304, 1064], [352, 1092], [418, 1074], [468, 1098], [540, 1070], [598, 1094], [650, 1076]];
    ctx.beginPath(); pts.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }); ctx.stroke();
    ctx.fillStyle = 'rgba(232,240,255,.95)';
    pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, TAU); ctx.fill(); });
    ctx.restore();
    trackText(ctx, '愿所有星光 · 都奔向你而来', 450, 1052, 4, { size: 22, family: FONT_KAI, weight: '600', color: 'rgba(208,220,255,.88)' });
  }

  function tplBrother(ctx, d) {
    // 12 兄弟情深 · 墨青群山 + 金色落日
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#07161b'); g.addColorStop(0.5, '#0d2629'); g.addColorStop(1, '#123434');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 金色落日
    let sg = ctx.createRadialGradient(690, 228, 8, 690, 228, 210);
    sg.addColorStop(0, 'rgba(255,214,140,.95)'); sg.addColorStop(0.42, 'rgba(236,170,86,.55)'); sg.addColorStop(1, 'rgba(236,170,86,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(690, 228, 210, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(244,196,116,.86)'; ctx.beginPath(); ctx.arc(690, 228, 76, 0, TAU); ctx.fill();

    // 群山（底部）
    ctx.save();
    ctx.fillStyle = '#1b4745';
    ctx.beginPath(); ctx.moveTo(0, 960); ctx.quadraticCurveTo(120, 900, 240, 944); ctx.quadraticCurveTo(360, 886, 500, 942); ctx.quadraticCurveTo(640, 888, 760, 934); ctx.quadraticCurveTo(840, 908, 900, 930); ctx.lineTo(900, 1200); ctx.lineTo(0, 1200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#123332';
    ctx.beginPath(); ctx.moveTo(0, 1040); ctx.quadraticCurveTo(150, 976, 300, 1022); ctx.quadraticCurveTo(470, 1070, 600, 1002); ctx.quadraticCurveTo(750, 960, 900, 1012); ctx.lineTo(900, 1200); ctx.lineTo(0, 1200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0a2224';
    ctx.beginPath(); ctx.moveTo(0, 1132); ctx.quadraticCurveTo(180, 1070, 360, 1108); ctx.quadraticCurveTo(560, 1150, 720, 1096); ctx.quadraticCurveTo(820, 1066, 900, 1088); ctx.lineTo(900, 1200); ctx.lineTo(0, 1200); ctx.closePath(); ctx.fill();
    // 山脊金线
    ctx.strokeStyle = 'rgba(226,186,116,.42)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 1040); ctx.quadraticCurveTo(150, 976, 300, 1022); ctx.quadraticCurveTo(470, 1070, 600, 1002); ctx.quadraticCurveTo(750, 960, 900, 1012); ctx.stroke();
    ctx.strokeStyle = 'rgba(226,186,116,.25)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 1132); ctx.quadraticCurveTo(180, 1070, 360, 1108); ctx.quadraticCurveTo(560, 1150, 720, 1096); ctx.quadraticCurveTo(820, 1066, 900, 1088); ctx.stroke();
    ctx.restore();
    stars(ctx, 121, 60, 30, 30, 870, 700, 'rgba(244,220,170,.4)', 1.8);

    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(218,184,112,.5)', 1.6);
    text(ctx, 'BROTHERS · 2027', 76, 76, 20, FONT_LATIN, 'rgba(240,214,160,.85)', '600', { align: 'left' });
    text(ctx, '义气相照', 824, 76, 22, FONT_KAI, 'rgba(240,214,160,.85)', '600', { align: 'right' });

    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(128, FONT_BRUSH, '700');
    ctx.fillStyle = goldGrad(ctx, 106, 238);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
    ctx.fillText('兄弟情深', 450, 176);
    ctx.restore();
    trackText(ctx, '有福同享 · 有难同当', 450, 254, 6, { size: 27, family: FONT_KAI, weight: '600', color: '#f0dfb8' });

    text(ctx, '致 ' + (d.to || '好兄弟'), 450, 356, 36, FONT_KAI, '#f6e7c8', '600', { maxW: 580, minSize: 24 });
    const m = drawMsg(ctx, d.msg, { x: 160, y: 396, w: 580, h: 356 }, { size: 34, family: FONT_KAI, color: '#f8efd9', ratio: 1.8, min: 21, shadow: 'rgba(4,16,18,.8)' });
    const signY = Math.min(900, Math.max(m.bottom + 56, 800));
    text(ctx, '—— ' + (d.from || '你的兄弟'), 450, signY, 29, FONT_KAI, 'rgba(244,226,188,.94)', '600', { maxW: 520, minSize: 22 });
    seal(ctx, 736, 872, 62, '义', { color: '#9c2a24', fg: '#f7e3ba', rot: 0.04 });
    trackText(ctx, '义气相照 · 风雨同路', 450, 1102, 6, { size: 24, family: FONT_SONG, weight: '600', color: 'rgba(236,210,158,.9)' });
  }

  function balloonSimple(ctx, cx, topY, rx, ry, cols, stringY) {
    ctx.save();
    ctx.strokeStyle = 'rgba(160,110,130,.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx, topY + ry); ctx.quadraticCurveTo(cx - 10, (topY + ry + stringY) / 2, cx + 4, stringY); ctx.stroke();
    const g = ctx.createLinearGradient(cx - rx, topY - ry, cx + rx, topY + ry);
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, topY, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - 5, topY + ry - 2); ctx.lineTo(cx + 5, topY + ry - 2); ctx.lineTo(cx, topY + ry + 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(cx - rx * 0.36, topY - ry * 0.34, rx * 0.34, Math.PI * 0.9, Math.PI * 1.5); ctx.stroke();
    ctx.restore();
  }
  function tplBirthday(ctx, d) {
    // 13 生日快乐 · 奶油彩带蛋糕气球
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fff8ef'); g.addColorStop(0.5, '#ffeade'); g.addColorStop(1, '#ffdcd0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(90, 70, 10, 90, 70, 300);
    rg.addColorStop(0, 'rgba(255,190,205,.45)'); rg.addColorStop(1, 'rgba(255,230,220,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    rg = ctx.createRadialGradient(830, 930, 10, 830, 930, 320);
    rg.addColorStop(0, 'rgba(160,220,225,.4)'); rg.addColorStop(1, 'rgba(255,230,220,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    confetti(ctx, 131, 52, 20, 20, 860, 1180, ['#ff8fb1', '#ffc46b', '#8fd3e8', '#a78bfa', '#86d7a8', '#f79b7c']);
    // 气球
    balloonSimple(ctx, 86, 150, 34, 42, ['#ffb3c8', '#f2729b'], 270);
    balloonSimple(ctx, 146, 118, 28, 35, ['#ffe1a3', '#f7b955'], 236);
    balloonSimple(ctx, 40, 198, 24, 30, ['#a9dfe8', '#64bccf'], 288);
    balloonSimple(ctx, 806, 132, 32, 40, ['#c7b6ff', '#9478e8'], 252);
    balloonSimple(ctx, 852, 184, 24, 30, ['#ffc0cf', '#f285a4'], 280);

    trackText(ctx, 'HAPPY BIRTHDAY', 450, 86, 6, { size: 23, family: FONT_LATIN, weight: '700', color: '#d16a8a' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(124, FONT_BRUSH, '700');
    const tg = ctx.createLinearGradient(200, 0, 700, 0);
    tg.addColorStop(0, '#ff7eb3'); tg.addColorStop(0.5, '#ff9a6c'); tg.addColorStop(1, '#9b7bf0');
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(255,255,255,.95)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    ctx.fillText('生日快乐', 450, 182);
    ctx.restore();
    text(ctx, '愿你所愿皆成真，所行化坦途', 450, 258, 26, FONT_KAI, '#9c6478', '600');

    // 信纸
    const px = 86, py = 300, pw = 728, ph = 690;
    rr(ctx, px, py, pw, ph, 26);
    const pg = ctx.createLinearGradient(0, py, 0, py + ph);
    pg.addColorStop(0, 'rgba(255,255,255,.86)'); pg.addColorStop(1, 'rgba(255,250,246,.8)');
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); rr(ctx, px + 12, py + 12, pw - 24, ph - 24, 18); ctx.strokeStyle = 'rgba(244,166,184,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.restore();

    text(ctx, '致 ' + (d.to || '亲爱的你'), 450, 390, 34, FONT_KAI, '#7a3f58', '700', { maxW: 580, minSize: 24 });
    const m = drawMsg(ctx, d.msg, { x: 162, y: 426, w: 576, h: 350 }, { size: 34, family: FONT_KAI, color: '#5b3448', ratio: 1.82, min: 21 });
    const signY = Math.min(930, Math.max(m.bottom + 56, 840));
    text(ctx, '—— ' + (d.from || '你的朋友'), 450, signY, 29, FONT_KAI, '#7a3f58', '600', { maxW: 520, minSize: 22 });
    seal(ctx, 176, 930, 54, '乐', { color: '#e57e9c', fg: '#fff7f2', rot: -0.05 });

    // 蛋糕
    birthdayCake(ctx, 450, 1138, 112);
    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(240,166,184,.5)', 1.6);
  }

  function daisy(ctx, x, y, r, petal, core, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    for (let i = 0; i < 9; i++) {
      ctx.save(); ctx.rotate(i * TAU / 9);
      ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.24, r * 0.42, 0, 0, TAU);
      ctx.fillStyle = petal; ctx.fill(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, TAU); ctx.fillStyle = core; ctx.fill();
    ctx.restore();
  }
  function tplGarden(ctx, d) {
    // 14 春日花笺 · 鼠尾草绿植物信笺
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f7faf0'); g.addColorStop(0.5, '#ebf2e3'); g.addColorStop(1, '#f8f5e7');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(830, 120, 10, 830, 120, 340);
    rg.addColorStop(0, 'rgba(190,214,168,.45)'); rg.addColorStop(1, 'rgba(235,242,227,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    rg = ctx.createRadialGradient(60, 1080, 10, 60, 1080, 340);
    rg.addColorStop(0, 'rgba(214,226,178,.45)'); rg.addColorStop(1, 'rgba(245,245,230,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

    // 左上植物
    ctx.save();
    ctx.strokeStyle = '#7c9870'; ctx.lineCap = 'round';
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, 210); ctx.quadraticCurveTo(64, 140, 108, 56); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(640, 40); ctx.quadraticCurveTo(740, 70, 868, 130); ctx.stroke();
    ctx.restore();
    [[56, 166, 46, 13, -0.9, '#8fae82'], [76, 116, 44, 13, -0.4, '#7f9f73'], [92, 80, 38, 11, -0.8, '#a2bc92'], [42, 196, 38, 12, 0.4, '#9bb78c']].forEach(l => leaf(ctx, l[0], l[1], l[2], l[3], l[4], l[5]));
    [[694, 56, 36, 11, 0.9, '#93b086'], [760, 82, 40, 12, 0.3, '#a2bc92'], [820, 110, 34, 10, 0.6, '#84a57a']].forEach(l => leaf(ctx, l[0], l[1], l[2], l[3], l[4], l[5]));
    daisy(ctx, 118, 72, 30, '#ffffff', '#f4c95d', 0.2);
    daisy(ctx, 64, 146, 20, '#fffdf4', '#f2c355', 0.6);
    daisy(ctx, 662, 44, 24, '#ffffff', '#f4c95d', 0.1);
    daisy(ctx, 844, 152, 19, '#fffdf4', '#f2c355', 1.0);

    // 右下植物
    ctx.save();
    ctx.strokeStyle = '#7c9870'; ctx.lineCap = 'round';
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(880, 1010); ctx.quadraticCurveTo(820, 1076, 748, 1146); ctx.stroke();
    ctx.restore();
    [[842, 1042, 42, 13, 2.2, '#8fae82'], [812, 1080, 42, 12, 2.7, '#a2bc92'], [772, 1116, 36, 11, 2.3, '#7f9f73'], [858, 1006, 34, 10, 1.4, '#9bb78c']].forEach(l => leaf(ctx, l[0], l[1], l[2], l[3], l[4], l[5]));
    daisy(ctx, 760, 1100, 28, '#ffffff', '#f4c95d', 0.5);
    daisy(ctx, 824, 1146, 20, '#fffdf4', '#f2c355', 0.9);
    daisy(ctx, 882, 1060, 17, '#ffffff', '#f4c95d', 0.3);

    frame(ctx, 26, 26, W - 52, H - 52, 'rgba(142,166,128,.55)', 1.5);
    trackText(ctx, 'A LETTER FOR YOU', 450, 90, 5, { size: 21, family: FONT_LATIN, weight: '600', color: '#7d9470' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(98, FONT_BRUSH, '700');
    ctx.fillStyle = '#3f593c';
    ctx.shadowColor = 'rgba(250,252,242,.9)'; ctx.shadowBlur = 10;
    ctx.fillText('见字如面', 450, 172);
    ctx.restore();
    text(ctx, '纸短情长，愿君安好', 450, 246, 26, FONT_KAI, '#6f8864', '600');

    const px = 76, py = 300, pw = 748, ph = 820;
    paperPanel(ctx, px, py, pw, ph, { r: 20, c0: '#fffef8', c1: '#f2f4e4', border: 'rgba(150,174,132,.8)', lw: 2, innerBorder: 'rgba(150,174,132,.42)', innerGap: 12, vignette: 'rgba(150,170,120,.12)' });
    cornerOrnaments(ctx, px + 22, py + 22, pw - 44, ph - 44, 32, 'rgba(140,166,122,.62)', 1.6);

    text(ctx, '亲爱的 ' + (d.to || '朋友') + '：', 146, 398, 34, FONT_KAI, '#3f5238', '700', { align: 'left', maxW: 620, minSize: 24 });
    const m = drawMsg(ctx, d.msg, { x: 146, y: 444, w: 608, h: 390 }, { size: 32, family: FONT_KAI, color: '#3e4a37', align: 'left', ratio: 1.86, min: 21 });
    const signY = Math.min(950, Math.max(m.bottom + 62, 850));
    text(ctx, '—— ' + (d.from || '你的朋友'), 744, signY, 30, FONT_KAI, '#3f5238', '600', { align: 'right', maxW: 480, minSize: 22 });
    daisy(ctx, 174, 1030, 28, '#ffffff', '#f4c95d', 0.3);
    leaf(ctx, 196, 1042, 34, 10, 0.6, '#93b086');
    trackText(ctx, '愿日子清透 · 抬头遇见的都是温柔', 450, 1092, 3.5, { size: 21, family: FONT_SONG, weight: '600', color: 'rgba(122,146,108,.9)' });
  }

  function tplSunset(ctx, d) {
    // 15 落日告白 · 落日余晖 + 海面波光
    const HZ = 800;
    let g = ctx.createLinearGradient(0, 0, 0, HZ);
    g.addColorStop(0, '#2a1b4a'); g.addColorStop(0.3, '#5a2b5f'); g.addColorStop(0.52, '#a1466b'); g.addColorStop(0.68, '#e07a68'); g.addColorStop(0.84, '#f7b078'); g.addColorStop(1, '#ffd39a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ);
    stars(ctx, 151, 80, 20, 20, 880, 470, 'rgba(255,232,214,.7)', 2);
    // 太阳光晕
    let sg = ctx.createRadialGradient(450, 760, 10, 450, 760, 300);
    sg.addColorStop(0, 'rgba(255,244,210,.95)'); sg.addColorStop(0.32, 'rgba(255,206,140,.62)'); sg.addColorStop(1, 'rgba(255,170,120,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(450, 760, 300, 0, TAU); ctx.fill();
    let dg = ctx.createRadialGradient(430, 730, 10, 450, 760, 120);
    dg.addColorStop(0, '#fffbe8'); dg.addColorStop(0.6, '#ffe2a6'); dg.addColorStop(1, '#ffc07a');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(450, 760, 112, 0, TAU); ctx.fill();
    // 云霞
    ctx.save();
    const clouds = [[170, 610, 120, 16, 'rgba(255,186,168,.35)'], [690, 648, 150, 18, 'rgba(255,198,170,.32)'], [320, 690, 100, 13, 'rgba(255,214,186,.36)'], [600, 566, 90, 12, 'rgba(255,170,170,.28)'], [790, 726, 90, 12, 'rgba(255,210,170,.3)']];
    clouds.forEach(c => {
      ctx.fillStyle = c[4]; ctx.beginPath(); ctx.ellipse(c[0], c[1], c[2], c[3], 0, 0, TAU); ctx.fill();
    });
    ctx.restore();
    // 海面
    let wg = ctx.createLinearGradient(0, HZ, 0, H);
    wg.addColorStop(0, '#d17b78'); wg.addColorStop(0.35, '#96506f'); wg.addColorStop(1, '#311c48');
    ctx.fillStyle = wg; ctx.fillRect(0, HZ, W, H - HZ);
    // 海面金色倒影
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const y = HZ + 10 + t * (H - HZ - 30);
      const w = 190 * (1 - t * 0.62) * (0.55 + ((i * 37) % 10) / 18);
      ctx.fillStyle = 'rgba(255,226,172,' + (0.5 - t * 0.32) + ')';
      rr(ctx, 450 - w / 2 + (((i * 53) % 20) - 10), y, w, 3.4 + t * 2, 2); ctx.fill();
    }
    ctx.restore();
    waterShimmer(ctx, 0, 900, HZ + 20, H - 20, '#ffd0a8', 153, 34);
    // 海鸟
    ctx.save();
    ctx.strokeStyle = 'rgba(60,30,60,.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [[300, 556, 16], [336, 536, 12], [646, 522, 15], [682, 542, 11], [560, 488, 10]].forEach(b => {
      ctx.beginPath(); ctx.moveTo(b[0] - b[2], b[1]); ctx.quadraticCurveTo(b[0] - b[2] * 0.4, b[1] - b[2] * 0.7, b[0], b[1]);
      ctx.quadraticCurveTo(b[0] + b[2] * 0.4, b[1] - b[2] * 0.7, b[0] + b[2], b[1]); ctx.stroke();
    });
    ctx.restore();

    frame(ctx, 24, 24, W - 48, H - 48, 'rgba(255,214,180,.5)', 1.6);
    trackText(ctx, 'SUNSET CONFESSION', 450, 84, 5, { size: 20, family: FONT_LATIN, weight: '600', color: '#ffd9c2' });
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = fontStr(102, FONT_BRUSH, '700');
    ctx.fillStyle = '#fff4e6';
    ctx.shadowColor = 'rgba(80,24,70,.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 4;
    ctx.fillText('落日告白', 450, 174);
    ctx.restore();
    text(ctx, '落日归山海，陪伴成告白', 450, 240, 26, FONT_KAI, '#ffe6d4', '600', { shadow: 'rgba(70,24,64,.55)' });

    text(ctx, '致 ' + (d.to || '心上的你'), 450, 330, 34, FONT_KAI, '#fff0e2', '600', { maxW: 580, minSize: 24, shadow: 'rgba(60,20,60,.55)' });
    const m = drawMsg(ctx, d.msg, { x: 160, y: 356, w: 580, h: 256 }, { size: 34, family: FONT_KAI, color: '#fff8ef', ratio: 1.74, min: 21, shadow: 'rgba(60,20,60,.72)', shadowBlur: 12 });
    const signY = Math.min(632, m.bottom + 42);
    text(ctx, '—— ' + (d.from || '爱你的我'), 450, signY, 29, FONT_KAI, 'rgba(255,238,224,.96)', '600', { maxW: 520, minSize: 22, shadow: 'rgba(60,20,60,.6)' });
    trackText(ctx, '想和你一起 · 看很多很多次日落', 450, 1108, 4, { size: 24, family: FONT_KAI, weight: '600', color: 'rgba(255,238,226,.92)' });
  }


  /* ============================================================
     模板元数据 & 关系文案
     ============================================================ */
  const TEMPLATES = [
    { id: 'newyear-fireworks', name: '跨年烟花', sub: '深蓝夜空 · 金色 2027', group: 'ref', rec: ['同学', '朋友'], draw: tplNewYearFireworks },
    { id: 'spring-fireworks', name: '给家人的烟花贺卡', sub: '红金灯笼 · 羊年大吉', group: 'ref', rec: ['亲人'], draw: tplSpringFireworks },
    { id: 'valentine-fireworks', name: '情人节心形烟花', sub: '紫粉夜空 · 心形烟花', group: 'ref', rec: ['情人'], draw: tplValentine },
    { id: 'fu-goat', name: '福羊直上', sub: '红底金字 · 米白信纸', group: 'ref', rec: ['亲人', '朋友'], draw: tplFuGoat },
    { id: 'xingyun', name: '羊年行大运', sub: '红金信笺 · 灵羊献瑞', group: 'ref', rec: ['亲人', '兄弟'], draw: tplXingyun },
    { id: 'ling-yang', name: '灵羊献瑞', sub: '红底金羊 · 诸事皆安', group: 'ref', rec: ['亲人', '老师'], draw: tplLingYang },
    { id: 'yangyang', name: '羊羊得意', sub: '红底金羊 · 白色信笺', group: 'ref', rec: ['同学', '兄弟'], draw: tplYangYang },
    { id: 'newyear-2027', name: '新年快乐 2027', sub: '浮雕红羊 · 米黄信笺', group: 'ref', rec: ['亲人', '老师'], draw: tplNewYear2027 },
    { id: 'yangnian-daji', name: '羊年大吉', sub: '金线羊 · 红框信笺', group: 'ref', rec: ['老师', '亲人'], draw: tplYangnianDaji },
    { id: 'peach-blossom', name: '桃李师恩', sub: '暖桃色 · 桃花信笺', group: 'extra', rec: ['老师'], draw: tplPeachBlossom },
    { id: 'star-letter', name: '星河长信', sub: '靛蓝星空 · 弯月星辰', group: 'extra', rec: ['朋友', '闺蜜', '同学'], draw: tplStarLetter },
    { id: 'brother-gold', name: '兄弟情深', sub: '墨青金日 · 群山', group: 'extra', rec: ['兄弟'], draw: tplBrother },
    { id: 'birthday', name: '生日快乐', sub: '奶油彩带 · 蛋糕气球', group: 'extra', rec: ['同学', '朋友', '闺蜜', '兄弟'], draw: tplBirthday },
    { id: 'garden-letter', name: '春日花笺', sub: '鼠尾草绿 · 见字如面', group: 'extra', rec: ['闺蜜', '朋友'], draw: tplGarden },
    { id: 'sunset-love', name: '落日告白', sub: '落日余晖 · 海面波光', group: 'extra', rec: ['情人', '闺蜜'], draw: tplSunset }
  ];
  const TPL_MAP = {};
  TEMPLATES.forEach(t => { TPL_MAP[t.id] = t; });

  const RELS = [
    { key: '亲人', icon: '🏠', to: '爸爸妈妈', from: '小禾', tip: '家人闲坐，灯火可亲', samples: [
      '愿新岁三餐四季，皆有欢喜。\n今年的第一碗汤圆，留给我呀。',
      '这一年辛苦了，愿你们平安喜乐、万事顺遂。\n新的一年，换我多陪陪你们。',
      '灯火可亲，团圆正好。\n愿家人闲坐，岁岁常欢愉。'
    ] },
    { key: '同学', icon: '🎓', to: '同桌的你', from: '你的同学', tip: '一起赶过的早八，都算数', samples: [
      '很幸运在最好的年纪遇见你。\n愿我们各自努力，顶峰相见。',
      '愿你期末全会、flag 不倒，\n每一天都有小小的进步和开心。',
      '谢谢一起赶过的早八和熬过的夜。\n新的一年，继续并肩向前吧！'
    ] },
    { key: '老师', icon: '🌷', to: '王老师', from: '您的学生', tip: '桃李不言，下自成蹊', samples: [
      '谢谢您的耐心与鼓励，\n让我在迷茫时依然愿意向前多走一步。',
      '桃李不言，下自成蹊。\n愿您工作顺心、身体安康、笑容常在。',
      '您教会我的不只是知识，\n还有认真对待每一件事的态度。'
    ] },
    { key: '朋友', icon: '🌟', to: '老朋友', from: '你的朋友', tip: '山河远阔，有你真好', samples: [
      '认识你真好。\n愿我们常联系、常相见，快乐都有人分享。',
      '愿你所有的努力都有回响，\n所有的期待都如期而至。',
      '不管隔多远，有事随时喊我。\n新的一年，继续一起去看更大的世界。'
    ] },
    { key: '闺蜜', icon: '👭', to: '最好的你', from: '你的闺蜜', tip: '世界那么大，还好有你在', samples: [
      '世界那么大，还好有你在。\n愿我们一直都是彼此最安心的存在。',
      '愿你被这个世界温柔以待，\n想买就买、想笑就笑，永远做自己。',
      '分享秘密，也分享好运气。\n以后的每一次开心，都想第一个告诉你。'
    ] },
    { key: '兄弟', icon: '🤝', to: '好兄弟', from: '你的兄弟', tip: '话不多说，都在心里', samples: [
      '话不多说，都在心里。\n有福同享，有难我第一个到。',
      '愿你前程似锦，遇事有担当，\n身边有兄弟，心里有远方。',
      '少熬夜，多赚钱，\n有事招呼一声，随叫随到！'
    ] },
    { key: '情人', icon: '💕', to: '亲爱的你', from: '爱你的我', tip: '不止今天，还有往后每一天', samples: [
      '想和你一起看很多场日落，\n也想和你把平凡的日子过得闪闪发光。',
      '喜欢你，是我做过最坚定的事。\n不止今天，还有往后的每一天。',
      '谢谢你来到我身边。\n愿以岁月为聘，余生请多指教。'
    ] }
  ];
  const REL_MAP = {};
  RELS.forEach(r => { REL_MAP[r.key] = r; });

  /* ============================================================
     页面交互
     ============================================================ */
  const state = {
    rel: '亲人',
    tpl: 'spring-fireworks',
    autoText: true,
    sampleIdx: 0,
    generated: false,
    imgUrl: '',
    renderTimer: null,
    busy: false
  };
  const prevCanvas = document.createElement('canvas');

  function currentData(forExport) {
    const rel = REL_MAP[state.rel] || RELS[0];
    const toEl = $('#cardTo'), fromEl = $('#cardFrom'), msgEl = $('#cardMsg');
    const to = toEl ? toEl.value.trim() : '';
    const from = fromEl ? fromEl.value.trim() : '';
    const msg = msgEl ? msgEl.value.trim() : '';
    return {
      rel: state.rel,
      to: to || (forExport ? '' : '亲爱的你'),
      from: from || (forExport ? '' : '你的朋友'),
      msg: msg || (forExport ? '' : '在这里写下想说的话……')
    };
  }

  function drawToCanvas(canvas, tpl, data, scale) {
    const s = scale || 1;
    canvas.width = Math.round(W * s);
    canvas.height = Math.round(H * s);
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, W, H);
    try { tpl.draw(ctx, data); } catch (err) { console.error('绘制贺卡失败', err); }
    ctx.restore();
    return canvas;
  }

  function paintPreview() {
    const tpl = TPL_MAP[state.tpl] || TEMPLATES[0];
    drawToCanvas(prevCanvas, tpl, currentData(false), 0.8);
    const img = $('#cardImg');
    if (img) {
      const url = prevCanvas.toDataURL('image/png');
      state.imgUrl = url;
      img.src = url;
    }
    state.generated = false;
    setStatus('preview');
  }

  function setStatus(kind) {
    const badge = $('#cardStatus');
    if (!badge) return;
    const txt = { preview: '实时预览', ready: '已生成', busy: '生成中…' }[kind] || '实时预览';
    badge.textContent = txt;
    badge.classList.toggle('is-ready', kind === 'ready');
    badge.classList.toggle('is-busy', kind === 'busy');
  }

  function schedulePreview(delay) {
    clearTimeout(state.renderTimer);
    state.renderTimer = setTimeout(() => {
      clearTimeout(state.renderTimer);
      state.renderTimer = null;
      paintPreview();
    }, delay == null ? 140 : delay);
  }

  function updateCount() {
    const el = $('#cardMsg');
    const cnt = $('#cardMsgCount');
    if (!el || !cnt) return;
    cnt.textContent = el.value.length + ' / ' + MAX_MSG;
  }

  function saveDraft() {
    try {
      const toEl = $('#cardTo'), fromEl = $('#cardFrom'), msgEl = $('#cardMsg');
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        rel: state.rel, tpl: state.tpl, autoText: state.autoText, sampleIdx: state.sampleIdx,
        to: toEl ? toEl.value : '', from: fromEl ? fromEl.value : '', msg: msgEl ? msgEl.value : ''
      }));
    } catch (e) { /* ignore */ }
  }
  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return false;
      if (REL_MAP[d.rel]) state.rel = d.rel;
      if (TPL_MAP[d.tpl]) state.tpl = d.tpl;
      state.autoText = d.autoText !== false;
      state.sampleIdx = Number(d.sampleIdx) || 0;
      const toEl = $('#cardTo'), fromEl = $('#cardFrom'), msgEl = $('#cardMsg');
      if (toEl) toEl.value = typeof d.to === 'string' ? d.to : '';
      if (fromEl) fromEl.value = typeof d.from === 'string' ? d.from : '';
      if (msgEl) msgEl.value = typeof d.msg === 'string' ? d.msg : '';
      return true;
    } catch (e) { return false; }
  }

  function fillSample(idx) {
    const rel = REL_MAP[state.rel] || RELS[0];
    const list = rel.samples;
    const i = ((idx == null ? state.sampleIdx : idx) % list.length + list.length) % list.length;
    state.sampleIdx = i;
    const toEl = $('#cardTo'), fromEl = $('#cardFrom'), msgEl = $('#cardMsg');
    if (toEl) toEl.value = rel.to;
    if (fromEl) fromEl.value = rel.from;
    if (msgEl) msgEl.value = list[i];
    state.autoText = true;
    updateCount();
    renderSuggestions();
  }

  function renderSuggestions() {
    const box = $('#cardSuggest');
    if (!box) return;
    const rel = REL_MAP[state.rel] || RELS[0];
    const msgEl = $('#cardMsg');
    const cur = msgEl ? msgEl.value.trim() : '';
    box.innerHTML = rel.samples.map((s, i) => {
      const active = s.trim() === cur;
      return '<button type="button" class="card-suggest__item' + (active ? ' is-active' : '') + '" data-sample="' + i + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<span class="card-suggest__idx">' + (i + 1) + '</span><span>' + escapeHtml(s).replace(/\n/g, '<br>') + '</span></button>';
    }).join('');
    const tip = $('#cardRelTip');
    if (tip) tip.textContent = rel.tip;
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function updateRelButtons() {
    $$('.card-rel').forEach(b => {
      const on = b.getAttribute('data-rel') === state.rel;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function updateTplButtons() {
    $$('.card-tpl').forEach(b => {
      const id = b.getAttribute('data-tpl');
      const on = id === state.tpl;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const badge = b.querySelector('.card-tpl__rec');
      const tpl = TPL_MAP[id];
      if (badge && tpl) badge.hidden = tpl.rec.indexOf(state.rel) < 0;
    });
    const cur = $('#cardTplCur');
    const tpl = TPL_MAP[state.tpl];
    if (cur && tpl) cur.textContent = '当前：' + tpl.name;
  }

  function setRel(relKey, silent) {
    if (!REL_MAP[relKey]) return;
    state.rel = relKey;
    const rel = REL_MAP[relKey];
    // 选关系后推荐对应模板
    const recTpl = TEMPLATES.find(t => t.rec.indexOf(relKey) >= 0 && t.rec[0] === relKey) || TEMPLATES.find(t => t.rec.indexOf(relKey) >= 0);
    if (recTpl) state.tpl = recTpl.id;
    state.sampleIdx = 0;
    if (state.autoText) {
      const toEl = $('#cardTo'), fromEl = $('#cardFrom'), msgEl = $('#cardMsg');
      if (toEl) toEl.value = rel.to;
      if (fromEl) fromEl.value = rel.from;
      if (msgEl) msgEl.value = rel.samples[0];
    }
    const toEl = $('#cardTo'), msgEl = $('#cardMsg');
    if (toEl) toEl.placeholder = '如：' + rel.to;
    if (msgEl) msgEl.placeholder = '写下想对' + rel.key + '说的话…';
    updateRelButtons(); updateTplButtons(); updateCount(); renderSuggestions(); saveDraft();
    if (!silent) schedulePreview(0);
  }

  function setTpl(tplId, silent) {
    if (!TPL_MAP[tplId]) return;
    state.tpl = tplId;
    updateTplButtons(); saveDraft();
    if (!silent) schedulePreview(0);
  }

  function buildRels() {
    const box = $('#cardRels');
    if (!box) return;
    box.innerHTML = RELS.map(r =>
      '<button type="button" class="card-rel" data-rel="' + r.key + '" aria-pressed="false">' +
        '<span class="card-rel__icon" aria-hidden="true">' + r.icon + '</span>' +
        '<span class="card-rel__name">' + r.key + '</span>' +
      '</button>'
    ).join('');
  }

  function buildTemplates() {
    const thumbData = id => {
      const tpl = TPL_MAP[id];
      const relKey = tpl.rec[0] || '亲人';
      const rel = REL_MAP[relKey];
      return { rel: relKey, to: rel.to, from: rel.from, msg: rel.samples[0] };
    };
    ['ref', 'extra'].forEach(group => {
      const box = $(group === 'ref' ? '#cardTplRef' : '#cardTplExtra');
      if (!box) return;
      const list = TEMPLATES.filter(t => t.group === group);
      box.innerHTML = list.map(t =>
        '<button type="button" class="card-tpl" data-tpl="' + t.id + '" aria-pressed="false" title="' + escapeHtml(t.name + ' · ' + t.sub) + '">' +
          '<span class="card-tpl__canvas"><canvas width="270" height="360" aria-hidden="true"></canvas><span class="card-tpl__rec" hidden>推荐</span></span>' +
          '<span class="card-tpl__name">' + escapeHtml(t.name) + '</span>' +
        '</button>'
      ).join('');
      // 分帧绘制缩略图，避免一次阻塞首屏
      list.forEach((t, i) => {
        setTimeout(() => {
          const btn = box.querySelector('.card-tpl[data-tpl="' + t.id + '"]');
          const cvs = btn && btn.querySelector('canvas');
          if (!cvs) return;
          drawToCanvas(cvs, t, thumbData(t.id), 0.3);
        }, 30 + i * 30);
      });
    });
  }

  function bindUi() {
    const relsBox = $('#cardRels');
    if (relsBox) relsBox.addEventListener('click', e => {
      const btn = e.target.closest('.card-rel');
      if (!btn) return;
      const key = btn.getAttribute('data-rel');
      if (!key || key === state.rel) return;
      setRel(key);
    });
    ['#cardTplRef', '#cardTplExtra'].forEach(sel => {
      const box = $(sel);
      if (!box) return;
      box.addEventListener('click', e => {
        const btn = e.target.closest('.card-tpl');
        if (!btn) return;
        const id = btn.getAttribute('data-tpl');
        if (!id || id === state.tpl) return;
        setTpl(id);
        // 切换模板后在小屏上平滑滚到预览
        if (window.matchMedia && window.matchMedia('(max-width: 960px)').matches) {
          const pv = $('#cardPreview');
          if (pv) setTimeout(() => { const y = pv.getBoundingClientRect().top + window.pageYOffset - 70; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }, 60);
        }
      });
    });
    const suggest = $('#cardSuggest');
    if (suggest) suggest.addEventListener('click', e => {
      const btn = e.target.closest('.card-suggest__item');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-sample'));
      const rel = REL_MAP[state.rel] || RELS[0];
      const msgEl = $('#cardMsg');
      if (msgEl && rel.samples[idx]) {
        msgEl.value = rel.samples[idx];
        state.sampleIdx = idx; state.autoText = true;
        updateCount(); renderSuggestions(); saveDraft(); schedulePreview(0);
        try { msgEl.focus(); } catch (err) {}
      }
    });
    const shuffle = $('#cardShuffleBtn');
    if (shuffle) shuffle.addEventListener('click', () => {
      fillSample(state.sampleIdx + 1);
      saveDraft(); schedulePreview(0);
      if (typeof window.toast === 'function') window.toast('已换一句祝福语，可继续修改成自己的话');
    });
    const clear = $('#cardClearBtn');
    if (clear) clear.addEventListener('click', () => {
      const toEl = $('#cardTo'), fromEl = $('#cardFrom'), msgEl = $('#cardMsg');
      const has = [toEl, fromEl, msgEl].some(el => el && el.value.trim());
      if (has) {
        let ok = true;
        try { ok = window.confirm('确定清空已填写的贺卡内容吗？清空后需要重新填写。'); } catch (err) { ok = true; }
        if (!ok) return;
      }
      if (toEl) toEl.value = '';
      if (fromEl) fromEl.value = '';
      if (msgEl) msgEl.value = '';
      state.autoText = false; state.sampleIdx = 0;
      try { localStorage.removeItem(DRAFT_KEY); } catch (err) {}
      updateCount(); renderSuggestions(); schedulePreview(0);
      if (msgEl) { try { msgEl.focus(); } catch (err) {} }
      if (typeof window.toast === 'function') window.toast('已清空，可以重新写一张贺卡了');
    });
    const form = $('#cardForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      generateAndScroll();
    });
    ['cardTo', 'cardFrom', 'cardMsg'].forEach(id => {
      const el = $('#' + id);
      if (!el) return;
      el.addEventListener('input', () => {
        if (id !== 'cardMsg' && state.autoText) state.autoText = false;
        if (id === 'cardMsg') {
          state.autoText = false;
          const wrap = $('.card-msg-field');
          if (wrap) wrap.classList.remove('is-over');
          updateCount();
          renderSuggestions();
        }
        saveDraft();
        schedulePreview();
      });
    });
    const dl = $('#cardDownloadBtn');
    if (dl) dl.addEventListener('click', exportPng);
  }

  function validate() {
    const toEl = $('#cardTo'), msgEl = $('#cardMsg');
    if (toEl && !toEl.value.trim()) {
      if (typeof window.toast === 'function') window.toast('请先填写收卡人称呼', 'error');
      try { toEl.focus(); } catch (e) {}
      return false;
    }
    if (msgEl && !msgEl.value.trim()) {
      if (typeof window.toast === 'function') window.toast('请先写下想说的祝福语', 'error');
      try { msgEl.focus(); } catch (e) {}
      return false;
    }
    return true;
  }

  function generate() {
    if (state.busy) return false;
    if (!validate()) return false;
    state.busy = true;
    setStatus('busy');
    try {
      const tpl = TPL_MAP[state.tpl] || TEMPLATES[0];
      const out = document.createElement('canvas');
      drawToCanvas(out, tpl, currentData(true), 2);
      let url = '';
      try { url = out.toDataURL('image/png'); } catch (err) { url = ''; }
      if (!url) { setStatus('preview'); state.busy = false; if (typeof window.toast === 'function') window.toast('生成贺卡失败，请重试', 'error'); return false; }
      const img = $('#cardImg');
      if (img) { img.src = url; img.alt = '生成的贺卡图片：' + tpl.name; }
      state.imgUrl = url;
      state.generated = true;
      setStatus('ready');
      saveDraft();
      const tip = $('#cardSavedTip');
      if (tip) tip.hidden = false;
      return true;
    } catch (err) {
      console.error('生成贺卡失败', err);
      setStatus('preview');
      if (typeof window.toast === 'function') window.toast('生成贺卡失败，请重试', 'error');
      return false;
    } finally {
      state.busy = false;
    }
  }

  function generateAndScroll() {
    if (!generate()) return;
    const shot = $('#cardShot');
    if (shot) {
      shot.classList.remove('is-pulse');
      void shot.offsetWidth;
      shot.classList.add('is-pulse');
    }
    if (window.matchMedia && window.matchMedia('(max-width: 960px)').matches) {
      setTimeout(() => {
        const pv = $('#cardShot');
        if (!pv) return;
        const y = pv.getBoundingClientRect().top + window.pageYOffset - 78;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }, 80);
    }
    if (typeof window.toast === 'function') window.toast('贺卡已生成，长按图片即可保存到相册');
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) {}
    try { a.remove(); } catch (e) {}
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 6000);
  }
  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(',');
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/png';
    const bin = atob(parts[1] || '');
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: mime });
  }
  function isWeChatMobile() {
    return /micromessenger/i.test(navigator.userAgent || '') && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }
  function safeFileName(s) {
    return String(s || '我的').replace(/[\\/:*?"<>|\s]+/g, '') || '我的';
  }

  function exportPng() {
    if (!validate()) return;
    const tpl = TPL_MAP[state.tpl] || TEMPLATES[0];
    const toName = ($('#cardTo') && $('#cardTo').value.trim()) || '贺卡';
    const fname = safeFileName('贺卡-' + toName + '-' + tpl.name) + '.png';
    const out = document.createElement('canvas');
    drawToCanvas(out, tpl, currentData(true), 2);
    if (isWeChatMobile()) {
      const img = $('#cardImg');
      if (img) img.src = out.toDataURL('image/png');
      state.imgUrl = img ? img.src : state.imgUrl;
      state.generated = true; setStatus('ready');
      if (typeof window.toast === 'function') window.toast('长按上方贺卡图片，选择「保存图片」即可保存到相册');
      const tip = $('#cardSavedTip'); if (tip) tip.hidden = false;
      return;
    }
    if (out.toBlob) {
      out.toBlob(blob => {
        if (blob) triggerDownload(blob, fname);
        else triggerDownload(dataUrlToBlob(out.toDataURL('image/png')), fname);
        if (typeof window.toast === 'function') window.toast('已开始下载：' + fname);
      }, 'image/png');
    } else {
      triggerDownload(dataUrlToBlob(out.toDataURL('image/png')), fname);
      if (typeof window.toast === 'function') window.toast('已开始下载：' + fname);
    }
  }

  function refresh() {
    if (!$('#page-card')) return;
    paintPreview();
  }

  function init() {
    if (!$('#page-card')) return;
    buildRels();
    buildTemplates();
    const hasDraft = loadDraft();
    if (!hasDraft) {
      state.rel = '亲人'; state.tpl = 'spring-fireworks'; state.autoText = true; state.sampleIdx = 0;
      fillSample(0);
    } else {
      const rel = REL_MAP[state.rel] || RELS[0];
      const toEl = $('#cardTo'), msgEl = $('#cardMsg');
      if (toEl) toEl.placeholder = '如：' + rel.to;
      if (msgEl) msgEl.placeholder = '写下想对' + rel.key + '说的话…';
    }
    updateRelButtons();
    updateTplButtons();
    updateCount();
    renderSuggestions();
    bindUi();
    // 等待字体就绪后绘制预览，避免首次字体回退
    const start = () => { schedulePreview(0); };
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => setTimeout(start, 30)).catch(() => start());
    } else setTimeout(start, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.CS4Card = {
    TEMPLATES: TEMPLATES,
    RELS: RELS,
    state: state,
    setRel: setRel,
    setTemplate: setTpl,
    generate: generate,
    exportPng: exportPng,
    refresh: refresh,
    getData: function () { return currentData(true); },
    renderTo: function (canvas, tplId, data, scale) {
      const tpl = TPL_MAP[tplId] || TEMPLATES[0];
      return drawToCanvas(canvas, tpl, data || currentData(false), scale || 1);
    }
  };
})();
