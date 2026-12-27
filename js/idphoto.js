/* =========================================================
   25计科四班 · 证件照（20261227d）
   上传头像照 → 本机自动抠图（MediaPipe 自拍分割模型，资源内置在 assets/idphoto）
   → 边缘精修（颜色引导滤波 + 去色溢）→ 换标准蓝 / 红 / 白底
   → 可拖动 / 缩放 / 修补画笔（擦除、恢复）→ 一键生成高清 PNG（手机长按保存）
   说明：照片全程只在本机浏览器内存中处理，不上传、不写入本地存储、不进班级数据
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  /* ---------- 常量 ---------- */
  const scriptEl = document.currentScript;
  const ASSET_BASE = scriptEl && scriptEl.src
    ? new URL('../assets/idphoto/', scriptEl.src).href
    : 'assets/idphoto/';
  const PREF_KEY = 'cs4_idphoto_pref_v1';   // 只存底色 / 规格 / 画笔偏好，绝不存照片
  const WORK_MAX = 1000;                     // 工作画布长边上限
  const PREVIEW_W = 540;                     // 预览画布宽度
  const PREVIEW_H = 756;                     // 预览画布高度（5:7）
  const HEAD_W_RATIO = 0.62;                 // 头部宽度占证件照宽度比例
  const TOP_RATIO = 0.09;                    // 头顶到画面上边距离比例
  const ZOOM_MIN = 1, ZOOM_MAX = 2.2;
  const MAX_FILE = 25 * 1024 * 1024;
  const MAX_STROKES = 60;

  const BGS = [
    { id: 'blue', name: '蓝底', color: '#438EDB', top: '#4F9AE6', bottom: '#3B84D1', desc: '标准蓝底 #438EDB' },
    { id: 'red', name: '红底', color: '#D9001B', top: '#E31C35', bottom: '#C60017', desc: '标准红底 #D9001B' },
    { id: 'white', name: '白底', color: '#FFFFFF', top: '#FFFFFF', bottom: '#F2F3F5', desc: '纯白底 #FFFFFF' }
  ];
  const BG_MAP = {};
  BGS.forEach(b => { BG_MAP[b.id] = b; });
  const SIZES = [
    { id: 'one', name: '一寸', dim: '25 × 35 mm', px: '295 × 413', outW: 590, outH: 826, desc: '学生证 / 简历 / 报名表' },
    { id: 'two', name: '二寸', dim: '35 × 49 mm', px: '413 × 578', outW: 826, outH: 1158, desc: '证书 / 求职 / 档案' }
  ];
  const SIZE_MAP = {};
  SIZES.forEach(s => { SIZE_MAP[s.id] = s; });

  /* ---------- 状态 ---------- */
  const state = {
    bg: 'blue',
    size: 'one',
    status: 'none',
    hasPhoto: false,
    busy: false,
    busyLabel: '',
    generated: false,
    imgUrl: '',
    fileName: '',
    naturalW: 0,
    naturalH: 0,
    workW: 0, workH: 0,
    srcCanvas: null,
    srcData: null,
    baseAlpha: null,
    alphaData: null,
    fgCanvas: null,
    fgCtx: null,
    fgImage: null,
    fgDirty: null,
    frame: null,
    zoom: 1, dx: 0, dy: 0,
    mode: 'move',          // move | erase | restore
    brushPct: 6,           // 画笔直径（占画面宽度百分比）
    strokes: [],
    currentStroke: null,
    thumbUrl: '',
    usedFallback: false,
    model: 'idle',         // idle | loading | ready | failed
    job: 0
  };

  /* ============================================================
     基础工具
     ============================================================ */
  function toast(msg, type) {
    if (typeof window.toast === 'function') window.toast(msg, type);
  }
  function currentBg() { return BG_MAP[state.bg] || BGS[0]; }
  function currentSize() { return SIZE_MAP[state.size] || SIZES[0]; }
  function clampIdx(v, max) { return v < 0 ? 0 : v > max ? max : v; }

  /* 可分离盒式均值（边缘复制），O(N) */
  function boxAvg(src, w, h, r) {
    if (r <= 0) return new Float32Array(src);
    const win = 2 * r + 1;
    const inv = 1 / win;
    const tmp = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const off = y * w;
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += src[off + clampIdx(k, w - 1)];
      for (let x = 0; x < w; x++) {
        tmp[off + x] = sum * inv;
        sum += src[off + clampIdx(x + r + 1, w - 1)] - src[off + clampIdx(x - r, w - 1)];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += tmp[clampIdx(k, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum * inv;
        sum += tmp[clampIdx(y + r + 1, h - 1) * w + x] - tmp[clampIdx(y - r, h - 1) * w + x];
      }
    }
    return out;
  }
  function mulArr(a, b) {
    const n = a.length;
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) o[i] = a[i] * b[i];
    return o;
  }
  function alphaCoverage(a) {
    let c = 0;
    for (let i = 0; i < a.length; i++) if (a[i] > 0.5) c++;
    return c / a.length;
  }

  /* ============================================================
     抠图精修管线
     ============================================================ */

  /* 颜色引导滤波：guide = 原图 RGBA(0..255)，p = 粗 mask(0..1)，输出 0..1 */
  function guidedFilterColor(srcRGBA, p, w, h, rad, eps) {
    const n = w * h;
    const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const o = i * 4;
      R[i] = srcRGBA[o] / 255; G[i] = srcRGBA[o + 1] / 255; B[i] = srcRGBA[o + 2] / 255;
    }
    const meanR = boxAvg(R, w, h, rad), meanG = boxAvg(G, w, h, rad), meanB = boxAvg(B, w, h, rad);
    const meanP = boxAvg(p, w, h, rad);
    const mRR = boxAvg(mulArr(R, R), w, h, rad);
    const mRG = boxAvg(mulArr(R, G), w, h, rad);
    const mRB = boxAvg(mulArr(R, B), w, h, rad);
    const mGG = boxAvg(mulArr(G, G), w, h, rad);
    const mGB = boxAvg(mulArr(G, B), w, h, rad);
    const mBB = boxAvg(mulArr(B, B), w, h, rad);
    const mRP = boxAvg(mulArr(R, p), w, h, rad);
    const mGP = boxAvg(mulArr(G, p), w, h, rad);
    const mBP = boxAvg(mulArr(B, p), w, h, rad);

    const aR = new Float32Array(n), aG = new Float32Array(n), aB = new Float32Array(n), b0 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const mr = meanR[i], mg = meanG[i], mb = meanB[i], mp = meanP[i];
      const srr = mRR[i] - mr * mr + eps;
      const srg = mRG[i] - mr * mg;
      const srb = mRB[i] - mr * mb;
      const sgg = mGG[i] - mg * mg + eps;
      const sgb = mGB[i] - mg * mb;
      const sbb = mBB[i] - mb * mb + eps;
      const crp = mRP[i] - mr * mp;
      const cgp = mGP[i] - mg * mp;
      const cbp = mBP[i] - mb * mp;
      const det = srr * (sgg * sbb - sgb * sgb) - srg * (srg * sbb - sgb * srb) + srb * (srg * sgb - sgg * srb);
      if (Math.abs(det) < 1e-12) { aR[i] = 0; aG[i] = 0; aB[i] = 0; b0[i] = mp; continue; }
      const inv = 1 / det;
      const ar = (crp * (sgg * sbb - sgb * sgb) - srg * (cgp * sbb - sgb * cbp) + srb * (cgp * sgb - sgg * cbp)) * inv;
      const ag = (srr * (cgp * sbb - sgb * cbp) - crp * (srg * sbb - sgb * srb) + srb * (srg * cbp - cgp * srb)) * inv;
      const ab = (srr * (sgg * cbp - cgp * sgb) - srg * (srg * cbp - cgp * srb) + crp * (srg * sgb - sgg * srb)) * inv;
      aR[i] = ar; aG[i] = ag; aB[i] = ab;
      b0[i] = mp - (ar * mr + ag * mg + ab * mb);
    }
    const maR = boxAvg(aR, w, h, rad), maG = boxAvg(aG, w, h, rad), maB = boxAvg(aB, w, h, rad), mb0 = boxAvg(b0, w, h, rad);
    const q = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const v = maR[i] * R[i] + maG[i] * G[i] + maB[i] * B[i] + mb0[i];
      q[i] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
    return q;
  }

  /* 精修 alpha：引导滤波把边缘贴合发丝 / 耳廓 / 衣领，核心区强制 0/1 去噪 */
  function refineAlpha(srcData, raw, w, h, opt) {
    opt = opt || {};
    const rad = opt.rad != null ? opt.rad : Math.max(4, Math.round(Math.min(w, h) * 0.014));
    const eps = opt.eps != null ? opt.eps : 0.0012;
    const q = guidedFilterColor(srcData, raw, w, h, rad, eps);
    const n = w * h;
    const fgCore = new Float32Array(n), bgCore = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      fgCore[i] = raw[i] > 0.94 ? 1 : 0;
      bgCore[i] = raw[i] < 0.05 ? 1 : 0;
    }
    const fgB = boxAvg(fgCore, w, h, 2), bgB = boxAvg(bgCore, w, h, 2);
    const lo = opt.lo != null ? opt.lo : 0.06, hi = opt.hi != null ? opt.hi : 0.94;
    const span = 1 / (hi - lo);
    const hardCore = opt.hardCore !== false;
    for (let i = 0; i < n; i++) {
      let v = (q[i] - lo) * span;
      v = v <= 0 ? 0 : v >= 1 ? 1 : v;
      v = v * v * (3 - 2 * v);
      if (hardCore) {
        if (fgB[i] > 0.97) v = 1;
        else if (bgB[i] > 0.97) v = 0;
      }
      q[i] = v;
    }
    return q;
  }

  /* 合成前景 RGBA：alpha 取精修结果，边缘像素去掉原背景色溢（halo） */
  function composeRGBA(srcData, a, w, h) {
    const n = w * h;
    const out = new Uint8ClampedArray(n * 4);
    const strength = 0.9;
    const wB = new Float32Array(n), wF = new Float32Array(n);
    const sB1 = new Float32Array(n), sB2 = new Float32Array(n), sB3 = new Float32Array(n);
    const sF1 = new Float32Array(n), sF2 = new Float32Array(n), sF3 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const o = i * 4, ai = a[i];
      if (ai < 0.10) {
        const wb = 1 - ai / 0.10;
        wB[i] = wb;
        sB1[i] = srcData[o] * wb; sB2[i] = srcData[o + 1] * wb; sB3[i] = srcData[o + 2] * wb;
      }
      if (ai > 0.90) {
        const wf = (ai - 0.90) / 0.10;
        wF[i] = wf;
        sF1[i] = srcData[o] * wf; sF2[i] = srcData[o + 1] * wf; sF3[i] = srcData[o + 2] * wf;
      }
    }
    const radB = Math.max(6, Math.round(Math.min(w, h) * 0.02));
    const Bw = boxAvg(wB, w, h, radB), B1 = boxAvg(sB1, w, h, radB), B2 = boxAvg(sB2, w, h, radB), B3 = boxAvg(sB3, w, h, radB);
    const Fw = boxAvg(wF, w, h, radB), F1 = boxAvg(sF1, w, h, radB), F2 = boxAvg(sF2, w, h, radB), F3 = boxAvg(sF3, w, h, radB);
    for (let i = 0; i < n; i++) {
      const o = i * 4, ai = a[i];
      let r = srcData[o], g = srcData[o + 1], b = srcData[o + 2];
      if (ai > 0.015 && ai < 0.985 && Bw[i] > 1e-3) {
        const b1 = B1[i] / Bw[i], b2 = B2[i] / Bw[i], b3 = B3[i] / Bw[i];
        const denom = Math.max(ai, 0.22);
        let fr = (r - (1 - ai) * b1) / denom;
        let fg = (g - (1 - ai) * b2) / denom;
        let fb = (b - (1 - ai) * b3) / denom;
        if (Fw[i] > 1e-3 && ai < 0.45) {
          const k = (0.45 - ai) / 0.45;
          fr = fr * (1 - k) + (F1[i] / Fw[i]) * k;
          fg = fg * (1 - k) + (F2[i] / Fw[i]) * k;
          fb = fb * (1 - k) + (F3[i] / Fw[i]) * k;
        }
        fr = fr < 0 ? 0 : fr > 255 ? 255 : fr;
        fg = fg < 0 ? 0 : fg > 255 ? 255 : fg;
        fb = fb < 0 ? 0 : fb > 255 ? 255 : fb;
        r = r * (1 - strength) + fr * strength;
        g = g * (1 - strength) + fg * strength;
        b = b * (1 - strength) + fb * strength;
      }
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = Math.round(ai * 255);
    }
    return out;
  }

  /* 从分割模型遮罩图读取 alpha（白=人物） */
  function alphaFromMask(maskImg, w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(maskImg, 0, 0, w, h);
    const d = cx.getImageData(0, 0, w, h).data;
    const a = new Float32Array(w * h);
    for (let i = 0, n = w * h; i < n; i++) a[i] = d[i * 4] / 255;
    return a;
  }

  /* 备用简易抠图（模型加载失败时）：边缘相连同色区域近似背景 */
  function heuristicAlpha(data, w, h) {
    const n = w * h;
    const reps = [];
    const step = Math.max(1, Math.round(Math.min(w, h) / 48));
    const addRep = di => {
      const r = data[di], g = data[di + 1], b = data[di + 2];
      for (let i = 0; i < reps.length; i++) {
        const q = reps[i];
        if (Math.abs(q[0] - r) + Math.abs(q[1] - g) + Math.abs(q[2] - b) < 46) return;
      }
      reps.push([r, g, b]);
    };
    for (let x = 0; x < w; x += step) { addRep(x * 4); addRep(((h - 1) * w + x) * 4); }
    for (let y = 0; y < h; y += step) { addRep((y * w) * 4); addRep((y * w + w - 1) * 4); }
    const a = new Float32Array(n);
    if (!reps.length) return a;
    const thr2 = 58 * 58;
    const label = new Uint8Array(n);
    const queue = new Int32Array(n);
    let head = 0, tail = 0;
    const push = i => { if (!label[i]) { label[i] = 1; queue[tail++] = i; } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    const nx = [1, -1, 0, 0], ny = [0, 0, 1, -1];
    while (head < tail) {
      const idx = queue[head++];
      const x = idx % w, y = (idx / w) | 0;
      for (let k = 0; k < 4; k++) {
        const xx = x + nx[k], yy = y + ny[k];
        if (xx < 0 || xx >= w || yy < 0 || yy >= h) continue;
        const ni = yy * w + xx;
        if (label[ni]) continue;
        const o = ni * 4, r = data[o], g = data[o + 1], b = data[o + 2];
        let isBg = false;
        for (let s = 0; s < reps.length; s++) {
          const q = reps[s];
          const dr = q[0] - r, dg = q[1] - g, db = q[2] - b;
          if (dr * dr + dg * dg + db * db <= thr2) { isBg = true; break; }
        }
        if (isBg) { label[ni] = 1; queue[tail++] = ni; }
        else label[ni] = 2;
      }
    }
    for (let i = 0; i < n; i++) a[i] = label[i] === 1 ? 0 : 1;
    return a;
  }

  /* 连通域清理：去掉远离主体的游离碎屑、填掉人物内部的小孔 */
  function cleanupMask(raw, w, h) {
    const n = w * h;
    const a = new Float32Array(raw);
    const lab = new Int32Array(n);
    const stack = new Int32Array(n);
    const minKeep = Math.max(24, Math.round(n * 0.0008));
    // 前景连通域
    let cid = 0, bigId = 0, bigSize = 0;
    const sizes = [0];
    for (let i = 0; i < n; i++) {
      if (a[i] <= 0.5 || lab[i]) continue;
      cid++;
      let sp = 0, cnt = 0;
      stack[sp++] = i; lab[i] = cid;
      while (sp > 0) {
        const k = stack[--sp]; cnt++;
        const x = k % w, y = (k / w) | 0;
        if (x + 1 < w && a[k + 1] > 0.5 && !lab[k + 1]) { lab[k + 1] = cid; stack[sp++] = k + 1; }
        if (x > 0 && a[k - 1] > 0.5 && !lab[k - 1]) { lab[k - 1] = cid; stack[sp++] = k - 1; }
        if (y + 1 < h && a[k + w] > 0.5 && !lab[k + w]) { lab[k + w] = cid; stack[sp++] = k + w; }
        if (y > 0 && a[k - w] > 0.5 && !lab[k - w]) { lab[k - w] = cid; stack[sp++] = k - w; }
      }
      sizes.push(cnt);
      if (cnt > bigSize) { bigSize = cnt; bigId = cid; }
    }
    if (bigId && cid > 1) {
      for (let i = 0; i < n; i++) {
        const l = lab[i];
        if (l && l !== bigId && sizes[l] < minKeep) a[i] = 0;
      }
    }
    // 背景小孔
    lab.fill(0);
    const holeMax = Math.max(12, Math.round(n * 0.0006));
    const fill = new Uint8Array(cid + 2);
    cid = 0;
    for (let i = 0; i < n; i++) {
      if (a[i] > 0.5 || lab[i]) continue;
      cid++;
      let sp = 0, cnt = 0, touch = false;
      stack[sp++] = i; lab[i] = cid;
      while (sp > 0) {
        const k = stack[--sp]; cnt++;
        const x = k % w, y = (k / w) | 0;
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touch = true;
        if (x + 1 < w && a[k + 1] <= 0.5 && !lab[k + 1]) { lab[k + 1] = cid; stack[sp++] = k + 1; }
        if (x > 0 && a[k - 1] <= 0.5 && !lab[k - 1]) { lab[k - 1] = cid; stack[sp++] = k - 1; }
        if (y + 1 < h && a[k + w] <= 0.5 && !lab[k + w]) { lab[k + w] = cid; stack[sp++] = k + w; }
        if (y > 0 && a[k - w] <= 0.5 && !lab[k - w]) { lab[k - w] = cid; stack[sp++] = k - w; }
      }
      if (!touch && cnt < holeMax) fill[cid] = 1;
    }
    for (let i = 0; i < n; i++) {
      const l = lab[i];
      if (l && fill[l]) a[i] = 1;
    }
    return a;
  }

  /* 自动构图：从 alpha 估算头顶、头宽、头部中心 */
  function computeFrame(a, w, h) {
    const minCount = Math.max(2, Math.round(w * 0.004));
    const TH = 0.5;
    let top = -1, bottom = -1, count = 0;
    for (let y = 0; y < h; y++) {
      let c = 0;
      const off = y * w;
      for (let x = 0; x < w; x++) if (a[off + x] > TH) { c++; count++; }
      if (c >= minCount) { if (top < 0) top = y; bottom = y; }
    }
    if (top < 0) return null;
    const coverage = count / (w * h);
    const personH = bottom - top + 1;
    const y0 = Math.max(0, Math.floor(top + personH * 0.03));
    const y1 = Math.min(bottom, Math.ceil(top + personH * 0.24));
    const rows = [];
    let maxSpan = 0;
    for (let y = y0; y <= y1; y++) {
      const off = y * w;
      let first = -1, last = -1, c = 0;
      for (let x = 0; x < w; x++) if (a[off + x] > 0.55) { if (first < 0) first = x; last = x; c++; }
      if (c >= minCount) {
        const span = last - first + 1;
        if (span > maxSpan) maxSpan = span;
        if (span > 12) rows.push({ span: span, cx: (first + last) / 2 });
      }
    }
    let headW = maxSpan, headCx = w / 2;
    if (rows.length && maxSpan > 0) {
      const sel = rows.filter(r => r.span >= maxSpan * 0.93);
      let sw = 0, sx = 0;
      sel.forEach(r => { sw += r.span; sx += r.cx * r.span; });
      if (sw > 0) { headW = sw / sel.length; headCx = sx / sw; }
    }
    if (!(headW > 8)) { headW = Math.max(w * 0.3, 10); headCx = w / 2; }
    return { top: top, bottom: bottom, personH: personH, headW: headW, headCx: headCx, coverage: coverage };
  }

  /* 构图布局：始终保证照片铺满输出画面（不露原图边缘） */
  function autoLayout(frame, fgW, fgH, outW, outH, zoom, dx, dy) {
    const bottomEff = frame.bottom >= fgH - 2 ? fgH : frame.bottom;
    const sHead = HEAD_W_RATIO * outW / frame.headW;
    const sCover = Math.max(
      outW / fgW,
      outH / fgH,
      outH * (1 - TOP_RATIO) / Math.max(1, bottomEff - frame.top)
    );
    const s0 = Math.max(sHead, sCover);
    const s = s0 * (zoom || 1);
    let x = outW / 2 - frame.headCx * s + (dx || 0) * outW;
    let y = TOP_RATIO * outH - frame.top * s + (dy || 0) * outW;
    if (fgW * s < outW - 0.5) x = (outW - fgW * s) / 2;
    else if (x > 0) x = 0;
    else if (x < outW - fgW * s) x = outW - fgW * s;
    if (fgH * s < outH - 0.5) y = (outH - fgH * s) / 2;
    else {
      const yMin = outH - fgH * s;
      if (y < yMin) y = yMin;
      if (y > outH * 0.2) y = outH * 0.2;
    }
    return { s: s, s0: s0, x: x, y: y };
  }

  /* 合成：底色（带极轻微竖向明暗过渡，像照相馆背景纸）+ 前景 */
  function drawComposite(ctx, outW, outH, fgCanvas, frame, bg, zoom, dx, dy) {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, outH);
    g.addColorStop(0, bg.top);
    g.addColorStop(0.55, bg.color);
    g.addColorStop(1, bg.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, outW, outH);
    if (fgCanvas && frame) {
      const L = autoLayout(frame, fgCanvas.width, fgCanvas.height, outW, outH, zoom, dx, dy);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(fgCanvas, L.x, L.y, fgCanvas.width * L.s, fgCanvas.height * L.s);
    }
    ctx.restore();
  }

  /* ============================================================
     本机抠图模型（懒加载：首次上传照片时才加载）
     ============================================================ */
  let segInstance = null, segPromise = null;

  function loadModelScript() {
    return new Promise((resolve, reject) => {
      if (window.SelfieSegmentation) { resolve(); return; }
      const s = document.createElement('script');
      s.src = ASSET_BASE + 'selfie_segmentation.js';
      s.async = true;
      s.onload = () => { window.SelfieSegmentation ? resolve() : reject(new Error('no SelfieSegmentation')); };
      s.onerror = () => reject(new Error('model script load failed'));
      document.head.appendChild(s);
    });
  }
  function getSegmenter() {
    if (segInstance) return Promise.resolve(segInstance);
    if (segPromise) return segPromise;
    state.model = 'loading';
    segPromise = loadModelScript().then(() => new Promise((resolve, reject) => {
      if (!window.SelfieSegmentation) { reject(new Error('no SelfieSegmentation')); return; }
      const ss = new window.SelfieSegmentation({ locateFile: f => ASSET_BASE + f });
      ss.setOptions({ modelSelection: 0, selfieMode: false });
      const p = typeof ss.initialize === 'function' ? ss.initialize() : Promise.resolve();
      Promise.resolve(p).then(() => { segInstance = ss; resolve(ss); }).catch(reject);
    })).catch(err => { segPromise = null; state.model = 'failed'; throw err; });
    return segPromise;
  }
  function runSegmentation(ss, canvas) {
    return new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => {
        if (!done) { done = true; reject(new Error('segment timeout')); }
      }, 30000);
      ss.onResults(res => {
        if (done) return;
        done = true; clearTimeout(timer);
        if (res && res.segmentationMask) resolve(res.segmentationMask);
        else reject(new Error('no mask'));
      });
      try {
        const p = ss.send({ image: canvas });
        if (p && typeof p.catch === 'function') p.catch(err => {
          if (!done) { done = true; clearTimeout(timer); reject(err); }
        });
      } catch (err) {
        done = true; clearTimeout(timer); reject(err);
      }
    });
  }

  /* ============================================================
     上传与处理
     ============================================================ */
  function isImageFile(file) {
    if (!file) return false;
    if (file.type && /^image\//i.test(file.type)) return true;
    return /\.(jpe?g|png|webp|bmp|gif|avif|heic|heif)$/i.test(file.name || '');
  }
  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        const e = new Error('decode'); e.code = 'decode'; reject(e);
      };
      img.src = url;
    });
  }

  async function handleFile(file) {
    if (!file) return;
    if (!isImageFile(file)) { toast('请选择 JPG / PNG / WebP 等图片文件', 'error'); return; }
    if (file.size > MAX_FILE) { toast('照片太大了（超过 25MB），请换一张小一点的', 'error'); return; }
    const job = ++state.job;
    setBusy(true, state.model === 'ready' ? '正在智能抠图，请稍候…' : '正在加载本地抠图模型并抠图（首次约需几秒）…');
    try {
      const img = await loadImageFile(file);
      if (job !== state.job) return;
      await processImage(img, file.name || '照片', job);
    } catch (err) {
      if (job !== state.job) return;
      console.error('[证件照] 处理失败', err);
      const code = err && err.code;
      if (code === 'noperson') toast('没有识别到人像，请换一张清晰的正面照片', 'error');
      else if (code === 'decode') toast('这张图片无法读取，请换一张 JPG / PNG 照片', 'error');
      else toast('照片处理失败，请重试或换一张照片', 'error');
    } finally {
      if (job === state.job) setBusy(false);
    }
  }

  async function processImage(img, fileName, job) {
    const nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    if (!nw || !nh) { const e = new Error('decode'); e.code = 'decode'; throw e; }
    const k = Math.min(1, WORK_MAX / Math.max(nw, nh));
    const w = Math.max(2, Math.round(nw * k)), h = Math.max(2, Math.round(nh * k));
    const src = document.createElement('canvas');
    src.width = w; src.height = h;
    const sctx = src.getContext('2d', { willReadFrequently: true });
    sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(img, 0, 0, w, h);
    const srcData = sctx.getImageData(0, 0, w, h).data;

    let raw = null, fallback = false;
    if (state.model !== 'failed') {
      try {
        const ss = await getSegmenter();
        if (job !== state.job) return;
        state.model = 'ready';
        setBusyLabel('正在智能抠图，请稍候…');
        const maskImg = await runSegmentation(ss, src);
        if (job !== state.job) return;
        raw = alphaFromMask(maskImg, w, h);
      } catch (err) {
        console.warn('[证件照] 智能抠图失败，改用简易抠图', err);
        state.model = 'failed';
        fallback = true;
      }
    } else {
      fallback = true;
    }
    if (job !== state.job) return;

    if (!fallback) {
      /* 模型正常工作但没找到人像：直接提示，不要退回到简易抠图 */
      if (!raw || alphaCoverage(raw) < 0.015) { const e = new Error('noperson'); e.code = 'noperson'; throw e; }
    } else if (!raw) {
      raw = heuristicAlpha(srcData, w, h);
    }
    if (alphaCoverage(raw) < 0.015) { const e = new Error('noperson'); e.code = 'noperson'; throw e; }
    if (!fallback) raw = cleanupMask(raw, w, h);

    setBusyLabel('正在精修边缘…');
    let refined;
    if (fallback) {
      const soft = boxAvg(raw, w, h, Math.max(2, Math.round(Math.min(w, h) * 0.004)));
      refined = refineAlpha(srcData, soft, w, h, { hardCore: false, lo: 0.18, hi: 0.82 });
    } else {
      refined = refineAlpha(srcData, raw, w, h, {});
    }
    const frame = computeFrame(refined, w, h);
    if (!frame || frame.coverage < 0.015) { const e = new Error('noperson'); e.code = 'noperson'; throw e; }
    if (job !== state.job) return;

    applyProcessed({ src, srcData, w, h, baseAlpha: refined, frame, fileName, naturalW: nw, naturalH: nh, fallback });
    if (fallback) toast('智能抠图未能加载，已使用简易抠图；建议换一张背景简洁的正面照', 'error');
  }

  function applyProcessed(o) {
    state.hasPhoto = true;
    state.usedFallback = !!o.fallback;
    state.workW = o.w; state.workH = o.h;
    state.srcCanvas = o.src;
    state.srcData = o.srcData;
    state.baseAlpha = o.baseAlpha;
    state.alphaData = new Float32Array(o.baseAlpha);
    state.frame = o.frame;
    state.fileName = o.fileName;
    state.naturalW = o.naturalW; state.naturalH = o.naturalH;
    state.strokes = [];
    state.currentStroke = null;
    state.zoom = 1; state.dx = 0; state.dy = 0;
    state.mode = 'move';
    state.generated = false;
    state.imgUrl = '';
    buildFgFromAlpha();
    try {
      const tc = document.createElement('canvas');
      const tw = 160, th = Math.max(1, Math.round(tw * o.h / o.w));
      tc.width = tw; tc.height = th;
      tc.getContext('2d').drawImage(o.src, 0, 0, tw, th);
      state.thumbUrl = tc.toDataURL('image/jpeg', 0.85);
    } catch (e) { state.thumbUrl = ''; }
    updatePhotoInfo();
    updateControls();
    paintPreview();
    if (window.matchMedia && window.matchMedia('(max-width: 960px)').matches) scrollToStage(90);
  }

  /* ============================================================
     前景画布与修补
     ============================================================ */
  function buildFgFromAlpha() {
    const w = state.workW, h = state.workH;
    if (!w || !h) return;
    const rgba = composeRGBA(state.srcData, state.alphaData, w, h);
    let fg = state.fgCanvas;
    if (!fg) { fg = document.createElement('canvas'); state.fgCanvas = fg; }
    fg.width = w; fg.height = h;
    const ctx = fg.getContext('2d');
    const img = new ImageData(rgba, w, h);
    ctx.putImageData(img, 0, 0);
    state.fgCtx = ctx;
    state.fgImage = img;
    state.fgDirty = null;
  }

  /* 实时画笔（同时更新 alphaData 与前景 ImageData 像素） */
  function stampBrush(cx, cy, r, mode) {
    const w = state.workW, h = state.workH;
    const a = state.alphaData, src = state.srcData, fg = state.fgImage.data;
    const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(w - 1, Math.ceil(cx + r + 1));
    const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(h - 1, Math.ceil(cy + r + 1));
    if (x1 < x0 || y1 < y0) return;
    const inner = r * 0.55, soft = Math.max(0.001, r - inner);
    const r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const d = Math.sqrt(d2);
        let f = d <= inner ? 1 : (r - d) / soft;
        if (f <= 0) continue;
        f = f * f * (3 - 2 * f);
        const i = y * w + x, o = i * 4;
        const av = a[i];
        const nv = mode === 'erase' ? av * (1 - f) : av + (1 - av) * f;
        if (nv === av) continue;
        a[i] = nv;
        fg[o + 3] = Math.round(nv * 255);
        if (mode === 'restore' && f > 0.02) {
          fg[o] = src[o]; fg[o + 1] = src[o + 1]; fg[o + 2] = src[o + 2];
        }
      }
    }
    const D = state.fgDirty || (state.fgDirty = { x0: w, y0: h, x1: -1, y1: -1 });
    if (x0 < D.x0) D.x0 = x0;
    if (y0 < D.y0) D.y0 = y0;
    if (x1 > D.x1) D.x1 = x1;
    if (y1 > D.y1) D.y1 = y1;
  }
  function flushFgDirty() {
    const D = state.fgDirty;
    if (!D || D.x1 < D.x0 || !state.fgCtx) return;
    state.fgCtx.putImageData(state.fgImage, 0, 0, D.x0, D.y0, D.x1 - D.x0 + 1, D.y1 - D.y0 + 1);
    state.fgDirty = null;
  }
  function paintSegment(from, to, r, mode) {
    const dx = to.x - from.x, dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = Math.max(1.5, r * 0.28);
    const n = Math.max(1, Math.ceil(dist / step));
    for (let i = 1; i <= n; i++) stampBrush(from.x + dx * i / n, from.y + dy * i / n, r, mode);
  }

  /* 回放修补笔画（撤销 / 清除修补时）：只对 alpha 计算，再整幅重新合成 */
  function stampAlphaOnly(cx, cy, r, mode) {
    const w = state.workW, h = state.workH;
    const a = state.alphaData;
    const x0 = Math.max(0, Math.floor(cx - r - 1)), x1 = Math.min(w - 1, Math.ceil(cx + r + 1));
    const y0 = Math.max(0, Math.floor(cy - r - 1)), y1 = Math.min(h - 1, Math.ceil(cy + r + 1));
    const inner = r * 0.55, soft = Math.max(0.001, r - inner), r2 = r * r;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const d = Math.sqrt(d2);
        let f = d <= inner ? 1 : (r - d) / soft;
        if (f <= 0) continue;
        f = f * f * (3 - 2 * f);
        const i = y * w + x;
        const av = a[i];
        a[i] = mode === 'erase' ? av * (1 - f) : av + (1 - av) * f;
      }
    }
  }
  function replayStrokes() {
    const w = state.workW, h = state.workH;
    if (!w || !h || !state.baseAlpha) return;
    state.alphaData.set(state.baseAlpha);
    for (const s of state.strokes) {
      const r = s.r, pts = s.pts;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (i === 0) { stampAlphaOnly(p.x, p.y, r, s.mode); continue; }
        const prev = pts[i - 1];
        const dx = p.x - prev.x, dy = p.y - prev.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const step = Math.max(1.5, r * 0.28);
        const n = Math.max(1, Math.ceil(dist / step));
        for (let k = 1; k <= n; k++) stampAlphaOnly(prev.x + dx * k / n, prev.y + dy * k / n, r, s.mode);
      }
    }
    buildFgFromAlpha();
  }

  function undoStroke() {
    if (!state.strokes.length) return;
    state.strokes.pop();
    replayStrokes();
    updateTools();
    paintPreview();
    toast('已撤销上一步修补');
  }
  function clearRetouch() {
    if (!state.strokes.length) return;
    state.strokes = [];
    replayStrokes();
    updateTools();
    paintPreview();
    toast('已清除全部修补');
  }

  /* ============================================================
     预览与界面同步
     ============================================================ */
  function previewLayout() {
    return autoLayout(state.frame, state.workW, state.workH, PREVIEW_W, PREVIEW_H, state.zoom, state.dx, state.dy);
  }
  function clampOffsets() {
    if (!state.frame || !state.fgCanvas) return;
    const L = previewLayout();
    state.dx = (L.x - (PREVIEW_W / 2 - state.frame.headCx * L.s)) / PREVIEW_W;
    state.dy = (L.y - (TOP_RATIO * PREVIEW_H - state.frame.top * L.s)) / PREVIEW_W;
  }

  function drawPlaceholder() {
    const cv = $('#idpPreview');
    if (!cv) return;
    cv.width = PREVIEW_W; cv.height = PREVIEW_H;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, PREVIEW_W, PREVIEW_H);
    ctx.fillStyle = '#f2f6fb';
    ctx.fillRect(0, 0, PREVIEW_W, PREVIEW_H);
    // 虚线相框
    ctx.save();
    ctx.strokeStyle = '#cdd9e8';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.strokeRect(18, 18, PREVIEW_W - 36, PREVIEW_H - 36);
    ctx.restore();
    // 人物剪影
    ctx.fillStyle = '#dde6f1';
    const cx = PREVIEW_W / 2, hy = PREVIEW_H * 0.40, hr = PREVIEW_W * 0.135;
    ctx.beginPath();
    ctx.arc(cx, hy, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, PREVIEW_H * 1.0, PREVIEW_W * 0.31, PREVIEW_H * 0.32, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  function paintPreview() {
    const cv = $('#idpPreview');
    if (!cv) return;
    if (!state.hasPhoto || !state.fgCanvas || !state.frame) { drawPlaceholder(); return; }
    if (cv.width !== PREVIEW_W || cv.height !== PREVIEW_H) { cv.width = PREVIEW_W; cv.height = PREVIEW_H; }
    const ctx = cv.getContext('2d');
    drawComposite(ctx, PREVIEW_W, PREVIEW_H, state.fgCanvas, state.frame, currentBg(), state.zoom, state.dx, state.dy);
  }

  function setStatus(kind) {
    const el = $('#idpStatus');
    state.status = kind;
    if (!el) return;
    const map = { none: '等待上传', busy: '处理中…', preview: '实时预览', ready: '已生成' };
    el.textContent = map[kind] || map.none;
    el.classList.toggle('is-ready', kind === 'ready');
    el.classList.toggle('is-busy', kind === 'busy');
  }

  function syncStage() {
    const cv = $('#idpPreview'), guide = $('#idpGuide'), shot = $('#idpShot'), empty = $('#idpEmpty');
    const edit = $('#idpEdit'), re = $('#idpReadjust'), tip = $('#idpSavedTip'), sb = $('#idpStageBusy');
    const live = state.hasPhoto && !state.generated;
    const stage = $('#idpStage');
    if (stage) stage.classList.toggle('is-live', live);
    if (cv) {
      cv.hidden = !live;
      cv.style.touchAction = live ? 'none' : 'pan-y';
    }
    if (guide) guide.hidden = !live || state.mode !== 'move';
    if (shot) shot.hidden = !state.generated;
    if (empty) empty.hidden = state.hasPhoto || state.busy;
    if (edit) edit.hidden = !live;
    if (re) re.hidden = !state.generated;
    if (tip) tip.hidden = !state.generated;
    if (sb) sb.hidden = !state.busy;
  }

  function updatePhotoInfo() {
    const thumb = $('#idpThumb'), name = $('#idpFileName'), meta = $('#idpFileMeta');
    if (thumb) { if (state.thumbUrl) thumb.src = state.thumbUrl; else thumb.removeAttribute('src'); }
    if (name) name.textContent = state.fileName || '照片';
    if (meta) meta.textContent = state.naturalW + ' × ' + state.naturalH + ' · ' + (state.usedFallback ? '简易抠图' : '智能抠图');
  }

  function updatePicks() {
    $$('.idp-bg').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-bg') === state.bg));
    $$('.idp-size').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-size') === state.size));
    const bgCur = $('#idpBgCur'), sizeCur = $('#idpSizeCur'), hint = $('#idpGenHint');
    const bg = currentBg(), size = currentSize();
    if (bgCur) bgCur.textContent = bg.desc;
    if (sizeCur) sizeCur.textContent = size.name + ' · ' + size.dim;
    if (hint) hint.textContent = '生成高清 PNG：' + size.name + ' ' + size.outW + ' × ' + size.outH + '（' + size.dim + '，2 倍高清输出）；手机长按图片即可保存。生成效果可能有瑕疵，不满意可生成后点「← 返回继续调整」。';
  }

  function updateTools() {
    $$('.idp-mode').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-mode') === state.mode));
    const TIPS = {
      move: '在预览图上按住拖动可移动人物；拖不动时先用「人物大小」放大一点，或点「恢复默认构图」。',
      erase: '在预览图上涂抹，擦掉多余的背景残留（如耳边、头发边、肩边的杂物）。',
      restore: '在预览图上涂抹，补回被误抠掉的部分（如头发、耳朵、肩膀边缘）。'
    };
    const tip = $('#idpEditTip');
    if (tip) tip.textContent = TIPS[state.mode] || TIPS.move;
    const moveRow = $('#idpMoveRow'), brushRow = $('#idpBrushRow');
    if (moveRow) moveRow.hidden = state.mode !== 'move';
    if (brushRow) brushRow.hidden = state.mode === 'move';
    const undo = $('#idpUndoBtn'), clear = $('#idpClearRetouchBtn');
    if (undo) undo.disabled = !state.strokes.length;
    if (clear) clear.disabled = !state.strokes.length;
    const cv = $('#idpPreview');
    if (cv) cv.classList.toggle('is-brush', state.mode !== 'move');
  }

  function updateControls() {
    const gen = $('#idpGenerateBtn'); if (gen) gen.disabled = state.busy;
    const pick = $('#idpPickBtn'); if (pick) pick.disabled = state.busy;
    const rep = $('#idpReplaceBtn'); if (rep) rep.disabled = state.busy;
    const dl = $('#idpDownloadBtn'); if (dl) dl.disabled = !(state.hasPhoto && state.fgCanvas) || state.busy;
    const empty = $('#idpUploadEmpty'), done = $('#idpUploadDone');
    if (empty) empty.hidden = state.hasPhoto || state.busy;
    if (done) done.hidden = !state.hasPhoto;
    const zoom = $('#idpZoom'); if (zoom) zoom.value = Math.round(state.zoom * 100);
    const zv = $('#idpZoomVal'); if (zv) zv.textContent = Math.round(state.zoom * 100) + '%';
    const br = $('#idpBrush'); if (br) br.value = state.brushPct;
    const bv = $('#idpBrushVal'); if (bv) bv.textContent = state.brushPct + '%';
    updatePicks();
    updateTools();
    syncStage();
  }

  function setBusy(on, text) {
    state.busy = !!on;
    if (on) state.busyLabel = text || '正在处理…';
    if (on) setStatus('busy');
    else if (!state.generated) setStatus(state.hasPhoto ? 'preview' : 'none');
    const b = $('#idpBusy'), bt = $('#idpBusyText'), sb = $('#idpStageBusy'), sbt = $('#idpStageBusyText');
    if (b) b.hidden = !on;
    if (bt && on) bt.textContent = state.busyLabel;
    if (sb) sb.hidden = !on;
    if (sbt && on) sbt.textContent = state.busyLabel;
    updateControls();
  }
  function setBusyLabel(text) {
    state.busyLabel = text;
    const bt = $('#idpBusyText'), sbt = $('#idpStageBusyText');
    if (bt) bt.textContent = text;
    if (sbt) sbt.textContent = text;
  }

  function scrollToStage(delay) {
    setTimeout(() => {
      const st = $('#idpStage');
      if (!st) return;
      const y = st.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }, delay == null ? 80 : delay);
  }

  /* 用户改了底色 / 规格 / 构图 / 修补：已生成的结果失效，回到实时预览 */
  function backToCanvas() {
    state.generated = false;
    state.imgUrl = '';
    const img = $('#idpImg');
    if (img) img.removeAttribute('src');
    setStatus(state.hasPhoto ? 'preview' : 'none');
    syncStage();
    paintPreview();
    updateControls();
  }
  function invalidateResult() {
    if (state.generated) backToCanvas();
  }

  /* ============================================================
     设置项：底色 / 规格 / 缩放 / 模式 / 画笔
     ============================================================ */
  function savePrefs() {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({ bg: state.bg, size: state.size, brush: state.brushPct }));
    } catch (e) { /* ignore */ }
  }
  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && BG_MAP[d.bg]) state.bg = d.bg;
      if (d && SIZE_MAP[d.size]) state.size = d.size;
      if (d && typeof d.brush === 'number' && d.brush >= 2 && d.brush <= 16) state.brushPct = Math.round(d.brush);
    } catch (e) { /* ignore */ }
  }

  function setBg(id) {
    if (!BG_MAP[id]) return;
    state.bg = id;
    savePrefs();
    updatePicks();
    if (state.generated) backToCanvas();
    else { paintPreview(); updateControls(); }
  }
  function setSize(id) {
    if (!SIZE_MAP[id]) return;
    state.size = id;
    savePrefs();
    updatePicks();
    if (state.generated) backToCanvas();
    else { paintPreview(); updateControls(); }
  }
  function setZoom(v) {
    v = Math.round(v * 100) / 100;
    if (!(v >= ZOOM_MIN)) v = ZOOM_MIN;
    if (v > ZOOM_MAX) v = ZOOM_MAX;
    if (v === state.zoom) return;
    state.zoom = v;
    clampOffsets();
    const z = $('#idpZoom'), zv = $('#idpZoomVal');
    if (z) z.value = Math.round(v * 100);
    if (zv) zv.textContent = Math.round(v * 100) + '%';
    if (state.generated) backToCanvas();
    else paintPreview();
  }
  function resetLayout() {
    state.zoom = 1; state.dx = 0; state.dy = 0;
    if (state.generated) backToCanvas();
    else { paintPreview(); updateControls(); }
  }
  function setMode(mode) {
    if (['move', 'erase', 'restore'].indexOf(mode) < 0) return;
    if (!state.hasPhoto || state.generated || state.busy) return;
    state.mode = mode;
    updateTools();
    syncStage();
  }
  function setBrush(pct) {
    pct = Math.round(Number(pct));
    if (!(pct >= 2)) pct = 2;
    if (pct > 16) pct = 16;
    state.brushPct = pct;
    savePrefs();
    const bv = $('#idpBrushVal');
    if (bv) bv.textContent = pct + '%';
  }

  /* ============================================================
     生成与下载
     ============================================================ */
  function renderOutput() {
    const size = currentSize(), bg = currentBg();
    const out = document.createElement('canvas');
    out.width = size.outW; out.height = size.outH;
    drawComposite(out.getContext('2d'), size.outW, size.outH, state.fgCanvas, state.frame, bg, state.zoom, state.dx, state.dy);
    return out;
  }

  function generate() {
    if (state.busy) return false;
    if (!state.hasPhoto || !state.fgCanvas || !state.frame) { toast('请先上传一张头像照片', 'error'); return false; }
    try {
      const size = currentSize(), bg = currentBg();
      const out = renderOutput();
      const url = out.toDataURL('image/png');
      if (!url) throw new Error('empty');
      const img = $('#idpImg');
      state.imgUrl = url;
      state.generated = true;
      if (img) {
        img.src = url;
        img.alt = '生成的' + size.name + '证件照（' + bg.name + '）';
      }
      setStatus('ready');
      syncStage();
      updateControls();
      return true;
    } catch (err) {
      console.error('[证件照] 生成失败', err);
      setStatus('preview');
      toast('生成证件照失败，请重试', 'error');
      return false;
    }
  }

  function generateAndScroll() {
    if (!generate()) return;
    const stage = $('#idpStage');
    if (stage) {
      stage.classList.remove('is-pulse');
      void stage.offsetWidth;
      stage.classList.add('is-pulse');
    }
    if (window.matchMedia && window.matchMedia('(max-width: 960px)').matches) scrollToStage(70);
    toast('证件照已生成，长按图片即可保存到相册');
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
    const ua = navigator.userAgent || '';
    return /micromessenger/i.test(ua) && /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  }

  function exportPng() {
    if (state.busy) return;
    if (!state.hasPhoto || !state.fgCanvas || !state.frame) { toast('请先上传一张头像照片', 'error'); return; }
    const size = currentSize(), bg = currentBg();
    const fname = '证件照-' + size.name + '-' + bg.name + '.png';
    try {
      const out = renderOutput();
      if (isWeChatMobile()) {
        const url = out.toDataURL('image/png');
        state.imgUrl = url;
        state.generated = true;
        const img = $('#idpImg');
        if (img) { img.src = url; img.alt = '生成的' + size.name + '证件照（' + bg.name + '）'; }
        setStatus('ready');
        syncStage();
        updateControls();
        toast('长按上方证件照图片，选择「保存图片」即可保存到相册');
        return;
      }
      if (out.toBlob) {
        out.toBlob(blob => {
          if (blob) triggerDownload(blob, fname);
          else triggerDownload(dataUrlToBlob(out.toDataURL('image/png')), fname);
          toast('已开始下载：' + fname);
        }, 'image/png');
      } else {
        triggerDownload(dataUrlToBlob(out.toDataURL('image/png')), fname);
        toast('已开始下载：' + fname);
      }
    } catch (err) {
      console.error('[证件照] 导出失败', err);
      toast('下载失败，请长按预览图保存或重试', 'error');
    }
  }

  /* ============================================================
     指针交互（拖动 / 画笔）
     ============================================================ */
  let dragState = null, paintState = null;

  function eventToCanvasPx(e) {
    const cv = $('#idpPreview');
    const rect = cv.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (cv.width / rect.width),
      y: (e.clientY - rect.top) * (cv.height / rect.height),
      rect: rect
    };
  }
  function canvasToWork(px, py) {
    const L = previewLayout();
    return { x: (px - L.x) / L.s, y: (py - L.y) / L.s };
  }

  function onPointerDown(e) {
    if (!state.hasPhoto || state.busy || state.generated || !state.fgCanvas) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const cv = $('#idpPreview');
    if (state.mode === 'move') {
      dragState = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY };
      cv.classList.add('is-dragging');
    } else {
      const p = eventToCanvasPx(e);
      const wp = canvasToWork(p.x, p.y);
      const r = Math.max(4, state.brushPct / 100 * state.workW / 2);
      paintState = { id: e.pointerId, last: wp, r: r, mode: state.mode };
      state.currentStroke = { mode: state.mode, r: r, pts: [wp] };
      stampBrush(wp.x, wp.y, r, state.mode);
      flushFgDirty();
      paintPreview();
    }
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (dragState && e.pointerId === dragState.id) {
      const dxPx = e.clientX - dragState.lastX, dyPx = e.clientY - dragState.lastY;
      if (!dxPx && !dyPx) return;
      dragState.lastX = e.clientX; dragState.lastY = e.clientY;
      const rect = $('#idpPreview').getBoundingClientRect();
      if (!rect.width) return;
      state.dx += dxPx / rect.width;
      state.dy += dyPx / rect.width;
      clampOffsets();
      paintPreview();
      e.preventDefault();
      return;
    }
    if (paintState && e.pointerId === paintState.id) {
      const p = eventToCanvasPx(e);
      const wp = canvasToWork(p.x, p.y);
      paintSegment(paintState.last, wp, paintState.r, paintState.mode);
      paintState.last = wp;
      if (state.currentStroke) state.currentStroke.pts.push(wp);
      flushFgDirty();
      paintPreview();
      e.preventDefault();
    }
  }

  function onPointerUp(e) {
    const cv = $('#idpPreview');
    if (dragState && e.pointerId === dragState.id) {
      dragState = null;
      cv.classList.remove('is-dragging');
    }
    if (paintState && e.pointerId === paintState.id) {
      const st = state.currentStroke;
      state.currentStroke = null;
      paintState = null;
      if (st && st.pts.length) {
        state.strokes.push(st);
        if (state.strokes.length > MAX_STROKES) state.strokes.shift();
        updateTools();
        paintPreview();
      }
    }
    try { cv.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  }

  function onWheel(e) {
    if (!state.hasPhoto || state.busy || state.generated || state.mode !== 'move') return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.06 : 0.06;
    setZoom(state.zoom + delta);
  }

  /* ============================================================
     事件绑定 / 初始化
     ============================================================ */
  function bindUi() {
    const file = $('#idpFile');
    const pick = $('#idpPickBtn');
    const rep = $('#idpReplaceBtn');
    const drop = $('#idpDrop');
    if (pick && file) pick.addEventListener('click', () => file.click());
    if (rep && file) rep.addEventListener('click', () => file.click());
    if (file) file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      file.value = '';
      if (f) handleFile(f);
    });
    if (drop) {
      const hasFiles = e => {
        const dt = e.dataTransfer;
        if (!dt) return false;
        if (dt.types) {
          for (let i = 0; i < dt.types.length; i++) if (dt.types[i] === 'Files') return true;
        }
        return !!(dt.files && dt.files.length);
      };
      ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        drop.classList.add('is-over');
      }));
      ['dragleave', 'dragend'].forEach(ev => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
      drop.addEventListener('drop', e => {
        e.preventDefault();
        drop.classList.remove('is-over');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) handleFile(f);
      });
    }
    // 粘贴图片（Ctrl / ⌘ + V）
    document.addEventListener('paste', e => {
      const page = $('#page-idphoto');
      if (!page || !page.classList.contains('active')) return;
      const cd = e.clipboardData;
      if (!cd) return;
      let f = null;
      if (cd.items) {
        for (let i = 0; i < cd.items.length; i++) {
          const it = cd.items[i];
          if (it.kind === 'file' && /^image\//i.test(it.type)) { f = it.getAsFile(); if (f) break; }
        }
      }
      if (!f && cd.files && cd.files[0]) f = cd.files[0];
      if (f) { e.preventDefault(); handleFile(f); }
    });

    $$('.idp-bg').forEach(b => b.addEventListener('click', () => setBg(b.getAttribute('data-bg'))));
    $$('.idp-size').forEach(b => b.addEventListener('click', () => setSize(b.getAttribute('data-size'))));
    $$('.idp-mode').forEach(b => b.addEventListener('click', () => setMode(b.getAttribute('data-mode'))));

    const zoom = $('#idpZoom');
    if (zoom) zoom.addEventListener('input', () => setZoom((Number(zoom.value) || 100) / 100));
    const brush = $('#idpBrush');
    if (brush) brush.addEventListener('input', () => setBrush(brush.value));
    const resetFrame = $('#idpResetFrameBtn');
    if (resetFrame) resetFrame.addEventListener('click', () => {
      resetLayout();
      toast('已恢复默认构图');
    });
    const undo = $('#idpUndoBtn');
    if (undo) undo.addEventListener('click', undoStroke);
    const clearR = $('#idpClearRetouchBtn');
    if (clearR) clearR.addEventListener('click', clearRetouch);
    const gen = $('#idpGenerateBtn');
    if (gen) gen.addEventListener('click', generateAndScroll);
    const dl = $('#idpDownloadBtn');
    if (dl) dl.addEventListener('click', exportPng);
    const re = $('#idpReadjust');
    if (re) re.addEventListener('click', () => { backToCanvas(); toast('可以继续调整了'); });

    const cv = $('#idpPreview');
    if (cv) {
      cv.addEventListener('pointerdown', onPointerDown);
      cv.addEventListener('pointermove', onPointerMove);
      cv.addEventListener('pointerup', onPointerUp);
      cv.addEventListener('pointercancel', onPointerUp);
      cv.addEventListener('wheel', onWheel, { passive: false });
      cv.addEventListener('dblclick', () => {
        if (state.hasPhoto && !state.generated && state.mode === 'move') resetLayout();
      });
    }
  }

  function refresh() {
    if (!$('#page-idphoto')) return;
    syncStage();
    if (!state.hasPhoto) drawPlaceholder();
    else if (!state.generated) paintPreview();
    updateControls();
  }

  function init() {
    if (!$('#page-idphoto')) return;
    loadPrefs();
    bindUi();
    updateControls();
    paintPreview();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.CS4IdPhoto = {
    state: state,
    BGS: BGS,
    SIZES: SIZES,
    setBg: setBg,
    setSize: setSize,
    setZoom: setZoom,
    setMode: setMode,
    setBrush: setBrush,
    resetLayout: resetLayout,
    generate: generate,
    generateAndScroll: generateAndScroll,
    exportPng: exportPng,
    refresh: refresh,
    loadFile: handleFile,
    undo: undoStroke,
    clearRetouch: clearRetouch,
    backToCanvas: backToCanvas,
    _previewLayout: previewLayout
  };
})();
