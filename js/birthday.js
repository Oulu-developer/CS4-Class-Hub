/* =========================================================
   25计科四班 · 2026-12-29「20 岁生日」特别企划
   - 仅在 2026-12-29 当天生效（按访问者本地日期）：入口页 + 班务系统全站
   - 粉金生日主题 + 自上而下的蛋糕雨 + 升起的气球 + 彩色纸屑
   - 互动生日浮窗：三层大蛋糕 + 数字「20」蜡烛，吹蜡烛许愿（熄火冒烟 + 彩纸爆发 + 祝福切换）
   - 减弱动态偏好下：不显示雨/气球/彩纸，蜡烛静止，浮窗仍可用
   ========================================================= */
(function () {
  'use strict';

  var BIRTH_DATES = { '2026-12-29': 1 };

  var BLESSINGS = [
    '二十岁，是刚刚好的年纪：褪去一点稚气，还留着满身少年气。愿你眼里有光、心中有火，把热爱走成自己的路。',
    '20 岁生日快乐！愿你的二十年代有说走就走的勇气，也有稳稳接住自己的底气；去爱、去闯、去成为你想成为的人。',
    '从「二」字头开始的新十年，愿你被世界温柔以待，也始终保有不被定义的锋芒。',
    '愿你的 20 岁：熬夜有精神，醒来有期待，所盼皆如愿，所行化坦途，身边常有三两好友，心里常有一束光。'
  ];
  var QUOTES = [
    '二十岁不是终点，而是一张刚展开的地图——别怕走弯路，每一步都算数。',
    '愿你永远对世界好奇，永远有重新出发的勇气，永远相信努力的意义。',
    '把二十岁过成自己喜欢的样子：认真生活，勇敢热爱，慢慢发光。'
  ];
  var BALLOON_COLORS = ['#ff9dbb', '#ffcf7a', '#9ad9ff', '#b9a6ff', '#8fe3c6', '#ff8f8f'];
  var CONFETTI_COLORS = ['#ff7aa8', '#ffd166', '#6ec6ff', '#b79bff', '#7be0c3', '#ff8a7a', '#ffe9a8', '#ff9dc0'];

  var state = {
    active: false, built: false, reduce: false, ambientOn: false, lastMobile: false,
    layer: null, cakesEl: null, balloonsEl: null,
    canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
    parts: [], raf: 0, last: 0, resizeT: 0, openT: 0,
    modal: null, box: null, wishEl: null, blessEl: null, quoteEl: null, subEl: null, blowBtn: null, blowTxt: null,
    lastBless: '', lastQuote: ''
  };

  /* ---------------- 工具 ---------------- */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function pickOther(list, prev) {
    var v = pick(list);
    if (list.length > 1 && v === prev) v = list[(list.indexOf(v) + 1) % list.length];
    return v;
  }

  /* ---------------- 小蛋糕（蛋糕雨，3 种口味，无渐变 id 冲突） ---------------- */
  function miniCakeSVG(idx) {
    var themes = [
      { a: '#ffd9b3', b: '#ffa9c5', c: '#fff7ec', d: '#ff5c78' }, /* 香草草莓 */
      { a: '#c98a5c', b: '#9a6240', c: '#ffe9cf', d: '#ff6f91' }, /* 巧克力 */
      { a: '#c4ecb4', b: '#8fd6a8', c: '#f4fff0', d: '#ff7aa8' }  /* 抹茶 */
    ];
    var t = themes[idx % 3];
    return '<svg viewBox="0 0 120 132" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="60" cy="122" rx="46" ry="6" fill="rgba(150,60,100,.16)"/>' +
      '<ellipse cx="60" cy="113" rx="48" ry="8" fill="#fff8fb" stroke="#ffd0e2" stroke-width="2"/>' +
      '<rect x="18" y="86" width="84" height="26" rx="10" fill="' + t.a + '"/>' +
      '<rect x="18" y="80" width="84" height="14" rx="7" fill="' + t.c + '"/>' +
      '<circle cx="28" cy="95" r="6" fill="' + t.c + '"/><circle cx="52" cy="94" r="5" fill="' + t.c + '"/>' +
      '<circle cx="76" cy="96" r="6" fill="' + t.c + '"/><circle cx="94" cy="94" r="5" fill="' + t.c + '"/>' +
      '<rect x="32" y="58" width="56" height="30" rx="11" fill="' + t.b + '"/>' +
      '<rect x="32" y="52" width="56" height="14" rx="7" fill="' + t.c + '"/>' +
      '<circle cx="42" cy="68" r="6" fill="' + t.c + '"/><circle cx="60" cy="66" r="5" fill="' + t.c + '"/>' +
      '<circle cx="78" cy="69" r="6" fill="' + t.c + '"/>' +
      '<circle cx="42" cy="102" r="2.4" fill="#ff7aa8"/><circle cx="66" cy="104" r="2.4" fill="#6ec6ff"/>' +
      '<circle cx="88" cy="102" r="2.4" fill="#ffd166"/>' +
      '<rect x="57" y="30" width="6" height="24" rx="3" fill="#ff7aa8"/>' +
      '<rect x="57" y="35" width="6" height="2.6" fill="rgba(255,255,255,.78)"/>' +
      '<rect x="57" y="42" width="6" height="2.6" fill="rgba(255,255,255,.78)"/>' +
      '<line x1="60" y1="30" x2="60" y2="26" stroke="#7a5562" stroke-width="1.4"/>' +
      '<circle cx="60" cy="20" r="7" fill="rgba(255,214,120,.45)"/>' +
      '<path d="M60 10 C56 16 55.6 21 60 26 C64.4 21 64 16 60 10 Z" fill="#ffb347"/>' +
      '<path d="M60 16 C57.8 19.4 57.8 22.4 60 24.8 C62.2 22.4 62.2 19.4 60 16 Z" fill="#fff0a8"/>' +
      '<circle cx="46" cy="47" r="5" fill="' + t.d + '"/><circle cx="44.6" cy="45.6" r="1.5" fill="rgba(255,255,255,.62)"/>' +
      '<circle cx="74" cy="48" r="4.2" fill="' + t.d + '"/>' +
      '</svg>';
  }

  /* ---------------- 浮窗大蛋糕（三层 + 数字 20 蜡烛 + 火苗） ---------------- */
  function bigCakeSVG() {
    return '<svg class="bday-cake__svg" viewBox="0 0 260 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="插着数字 20 蜡烛的三层生日蛋糕">' +
      '<ellipse cx="130" cy="222" rx="122" ry="15" fill="rgba(170,80,120,.16)"/>' +
      '<ellipse cx="130" cy="214" rx="118" ry="16" fill="#fff8fb" stroke="#ffc9dc" stroke-width="2.5"/>' +
      /* 底层 */
      '<rect x="34" y="164" width="192" height="46" rx="18" fill="#ffd9b3"/>' +
      '<rect x="34" y="156" width="192" height="22" rx="11" fill="#fff7ec"/>' +
      '<circle cx="58" cy="178" r="10" fill="#fff7ec"/><circle cx="90" cy="176" r="8" fill="#fff7ec"/>' +
      '<circle cx="128" cy="180" r="10" fill="#fff7ec"/><circle cx="164" cy="176" r="8" fill="#fff7ec"/>' +
      '<circle cx="198" cy="179" r="10" fill="#fff7ec"/>' +
      '<circle cx="70" cy="198" r="3" fill="#ff7aa8"/><circle cx="96" cy="203" r="3" fill="#6ec6ff"/>' +
      '<circle cx="124" cy="197" r="3" fill="#ffd166"/><circle cx="152" cy="203" r="3" fill="#b79bff"/>' +
      '<circle cx="180" cy="198" r="3" fill="#7be0c3"/><circle cx="208" cy="201" r="3" fill="#ff8a7a"/>' +
      /* 中层 */
      '<rect x="62" y="122" width="136" height="42" rx="16" fill="#ffa9c5"/>' +
      '<rect x="62" y="114" width="136" height="20" rx="10" fill="#fff7ec"/>' +
      '<circle cx="84" cy="136" r="9" fill="#fff7ec"/><circle cx="112" cy="134" r="7" fill="#fff7ec"/>' +
      '<circle cx="146" cy="137" r="9" fill="#fff7ec"/><circle cx="176" cy="134" r="7" fill="#fff7ec"/>' +
      /* 顶层 */
      '<rect x="88" y="86" width="84" height="34" rx="14" fill="#bfe3ff"/>' +
      '<rect x="88" y="78" width="84" height="18" rx="9" fill="#fff7ec"/>' +
      '<circle cx="104" cy="96" r="8" fill="#fff7ec"/><circle cx="136" cy="95" r="7" fill="#fff7ec"/>' +
      '<circle cx="158" cy="98" r="8" fill="#fff7ec"/>' +
      /* 顶层小草莓 */
      '<path d="M97 82 q-7 8 0 15 q7 -7 0 -15 z" fill="#ff5c78"/>' +
      '<path d="M93 80 l4 3 l4 -3 l-4 6 z" fill="#5fb36f"/>' +
      '<path d="M163 80 q-7 8 0 15 q7 -7 0 -15 z" fill="#ff5c78"/>' +
      '<path d="M159 78 l4 3 l4 -3 l-4 6 z" fill="#5fb36f"/>' +
      /* 数字蜡烛 2 */
      '<g class="bday-candle">' +
        '<rect x="106" y="40" width="22" height="44" rx="11" fill="#ff6f95"/>' +
        '<rect x="111" y="47" width="12" height="4" rx="2" fill="rgba(255,255,255,.55)"/>' +
        '<text x="117" y="74" text-anchor="middle" font-size="27" font-weight="900" font-family="\'Arial Rounded MT Bold\',\'Trebuchet MS\',Arial,sans-serif" fill="#fff7ec">2</text>' +
        '<line x1="117" y1="40" x2="117" y2="34" stroke="#7a5562" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      /* 数字蜡烛 0 */
      '<g class="bday-candle">' +
        '<rect x="132" y="40" width="22" height="44" rx="11" fill="#ffb648"/>' +
        '<rect x="137" y="47" width="12" height="4" rx="2" fill="rgba(255,255,255,.55)"/>' +
        '<text x="143" y="74" text-anchor="middle" font-size="27" font-weight="900" font-family="\'Arial Rounded MT Bold\',\'Trebuchet MS\',Arial,sans-serif" fill="#fff7ec">0</text>' +
        '<line x1="143" y1="40" x2="143" y2="34" stroke="#7a5562" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      /* 火苗 */
      '<g class="bday-flame bday-flame--1">' +
        '<circle cx="117" cy="26" r="13" fill="rgba(255,214,120,.38)"/>' +
        '<path d="M117 10 C111 18 110.5 24 117 30 C123.5 24 123 18 117 10 Z" fill="#ffb347"/>' +
        '<path d="M117 17 C114.2 21.4 114.2 25.4 117 28.4 C119.8 25.4 119.8 21.4 117 17 Z" fill="#fff0a8"/>' +
      '</g>' +
      '<g class="bday-flame bday-flame--2">' +
        '<circle cx="143" cy="26" r="12" fill="rgba(255,214,120,.36)"/>' +
        '<path d="M143 12 C137.6 19.4 137.2 24.4 143 29.6 C148.8 24.4 148.4 19.4 143 12 Z" fill="#ffb347"/>' +
        '<path d="M143 18.4 C140.5 22.4 140.5 25.8 143 28.4 C145.5 25.8 145.5 22.4 143 18.4 Z" fill="#fff0a8"/>' +
      '</g>' +
      /* 星芒 */
      '<g class="bday-cake__sparkles" fill="#ffd166">' +
        '<path d="M40 54 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z"/>' +
        '<path d="M216 44 l2.6 6 l6 2.6 l-6 2.6 l-2.6 6 l-2.6 -6 l-6 -2.6 l6 -2.6 z" fill="#ff9dc0"/>' +
        '<path d="M226 122 l2 4.6 l4.6 2 l-4.6 2 l-2 4.6 l-2 -4.6 l-4.6 -2 l4.6 -2 z" fill="#9ad9ff"/>' +
      '</g>' +
      '</svg>';
  }

  /* ---------------- 构建动画层与浮窗 ---------------- */
  function spawnCakes() {
    if (!state.cakesEl) return;
    var mobile = window.innerWidth <= 820;
    var count = mobile ? 14 : 24;
    var html = '';
    for (var i = 0; i < count; i++) {
      var size = mobile ? rand(40, 68) : rand(48, 88);
      var dur = mobile ? rand(9.5, 15.5) : rand(8, 14.5);
      var sd = rand(3.2, 6.2);
      html += '<span class="cake-drop" style="--x:' + rand(2, 98).toFixed(1) + '%;--s:' + size.toFixed(0) + 'px;--d:' + dur.toFixed(2) + 's;--dl:' + (-rand(0, dur)).toFixed(2) + 's;--sway:' + rand(-58, 58).toFixed(0) + 'px;--sd:' + sd.toFixed(2) + 's;--sdl:' + (-rand(0, sd)).toFixed(2) + 's;--o:' + rand(.76, .96).toFixed(2) + '">' +
        '<span class="cake-drop__spin">' + miniCakeSVG(i) + '</span></span>';
    }
    state.cakesEl.innerHTML = html;
  }

  function spawnBalloons() {
    if (!state.balloonsEl) return;
    var mobile = window.innerWidth <= 820;
    var count = mobile ? 4 : 6;
    var html = '';
    for (var i = 0; i < count; i++) {
      var size = mobile ? rand(34, 50) : rand(44, 70);
      var dur = rand(26, 44);
      html += '<span class="bday-balloon" style="--x:' + rand(2, 90).toFixed(1) + '%;--w:' + size.toFixed(0) + 'px;--c:' + pick(BALLOON_COLORS) + ';--d:' + dur.toFixed(2) + 's;--dl:' + (-rand(0, dur)).toFixed(2) + 's;--sway:' + rand(-42, 42).toFixed(0) + 'px;--o:' + rand(.78, .94).toFixed(2) + '">' +
        '<span class="bday-balloon__body"></span><span class="bday-balloon__str"></span></span>';
    }
    state.balloonsEl.innerHTML = html;
  }

  function buildModal() {
    var modal = document.createElement('div');
    modal.className = 'bday-modal';
    modal.id = 'bdayModal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="bday-modal__mask" data-bday-close></div>' +
      '<section class="bday-modal__box" id="bdayBox" role="dialog" aria-modal="true" aria-labelledby="bdayTitle" aria-describedby="bdayBlessing" tabindex="-1">' +
        '<div class="bday-modal__bar">' +
          '<span class="bday-modal__kicker">🎂 2026.12.29 · 20 岁生日特别企划</span>' +
          '<button class="bday-modal__close" type="button" data-bday-close aria-label="关闭生日祝福" title="关闭">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<h2 class="bday-modal__title" id="bdayTitle"><span class="bday-modal__num">20</span><span>岁，生日快乐！</span></h2>' +
        '<p class="bday-modal__sub" id="bdaySub">把二十岁的第一份祝福，送给今天过生日的你</p>' +
        '<div class="bday-cake" id="bdayCake">' +
          '<div class="bday-cake__glow" aria-hidden="true"></div>' +
          bigCakeSVG() +
          '<div class="bday-smoke" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '</div>' +
        '<div class="bday-modal__wish" id="bdayWish">' +
          '<span class="bday-modal__label"><i aria-hidden="true">✦</i>20 岁生日祝福</span>' +
          '<p id="bdayBlessing"></p>' +
        '</div>' +
        '<p class="bday-modal__quote" id="bdayQuote"></p>' +
        '<div class="bday-modal__actions">' +
          '<button class="bday-modal__blow" type="button" id="bdayBlowBtn"><span class="bday-modal__blow-ico" aria-hidden="true">🕯</span><span id="bdayBlowTxt">吹蜡烛，许个愿</span></button>' +
          '<button class="bday-modal__ok" type="button" data-bday-close>收下祝福 <span aria-hidden="true">→</span></button>' +
        '</div>' +
        '<p class="bday-modal__foot">愿你被这个世界温柔以待 · 25 计科四班</p>' +
      '</section>';
    document.body.appendChild(modal);

    state.modal = modal;
    state.box = modal.querySelector('#bdayBox');
    state.wishEl = modal.querySelector('#bdayWish');
    state.blessEl = modal.querySelector('#bdayBlessing');
    state.quoteEl = modal.querySelector('#bdayQuote');
    state.subEl = modal.querySelector('#bdaySub');
    state.blowBtn = modal.querySelector('#bdayBlowBtn');
    state.blowTxt = modal.querySelector('#bdayBlowTxt');

    modal.addEventListener('click', function (e) {
      var closer = e.target && e.target.closest ? e.target.closest('[data-bday-close]') : null;
      if (closer) { e.preventDefault(); closeModal(); }
    });
    state.blowBtn.addEventListener('click', blow);
  }

  function setupCanvas() {
    if (!state.canvas || !state.ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth, h = window.innerHeight;
    state.dpr = dpr;
    state.w = w;
    state.h = h;
    state.canvas.width = Math.round(w * dpr);
    state.canvas.height = Math.round(h * dpr);
    state.canvas.style.width = w + 'px';
    state.canvas.style.height = h + 'px';
    state.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnAmbient() {
    if (!state.ctx || state.reduce || !state.ambientOn) return;
    var n = state.w <= 820 ? 16 : 30;
    var h = state.h || window.innerHeight;
    for (var i = 0; i < n; i++) {
      var ribbon = Math.random() < .28;
      state.parts.push({
        x: rand(-20, state.w + 20), y: rand(-h, h * 0.9),
        w: ribbon ? rand(4, 6) : rand(5.5, 10.5),
        h: ribbon ? rand(15, 23) : rand(8, 15),
        color: pick(CONFETTI_COLORS),
        vx: rand(-12, 12), vy: rand(30, 64),
        rot: rand(0, Math.PI * 2), vr: rand(-2.6, 2.6),
        sway: rand(12, 34), ph: rand(0, Math.PI * 2), t: rand(0, 6),
        shape: ribbon ? 'ribbon' : (Math.random() < .16 ? 'dot' : 'rect'),
        life: 0, max: 0
      });
    }
  }

  function ensureBuilt() {
    if (state.built) return;
    state.built = true;

    var layer = document.createElement('div');
    layer.className = 'bday-layer';
    layer.id = 'bdayLayer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="bday-cakes" id="bdayCakes"></div><div class="bday-balloons" id="bdayBalloons"></div>';
    document.body.appendChild(layer);
    state.layer = layer;
    state.cakesEl = layer.querySelector('#bdayCakes');
    state.balloonsEl = layer.querySelector('#bdayBalloons');

    var canvas = document.createElement('canvas');
    canvas.className = 'bday-confetti';
    canvas.id = 'bdayConfetti';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    state.canvas = canvas;
    try { state.ctx = canvas.getContext('2d'); } catch (e) { state.ctx = null; }

    buildModal();
    spawnCakes();
    spawnBalloons();
    setupCanvas();
    state.parts = [];
    spawnAmbient();
  }

  /* ---------------- 彩纸（常驻飘落 + 吹蜡烛爆发） ---------------- */
  function burst(x, y) {
    if (!state.ctx || state.reduce) return;
    var n = state.w <= 820 ? 78 : 132;
    for (var i = 0; i < n; i++) {
      var ang = Math.random() < .25 ? rand(0, Math.PI * 2) : rand(-Math.PI * 0.95, -Math.PI * 0.05);
      var sp = rand(170, 600);
      var ribbon = Math.random() < .3;
      state.parts.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 70,
        w: ribbon ? rand(4, 6.5) : rand(6, 11),
        h: ribbon ? rand(15, 24) : rand(8, 14),
        color: pick(CONFETTI_COLORS),
        rot: rand(0, Math.PI * 2), vr: rand(-9, 9),
        sway: 0, ph: rand(0, 6), t: rand(0, 6),
        shape: ribbon ? 'ribbon' : (Math.random() < .18 ? 'dot' : 'rect'),
        life: 0, max: rand(1.5, 2.6)
      });
    }
    ensureLoop();
  }

  function updateConfetti(dt) {
    var w = state.w, h = state.h;
    var parts = state.parts;
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      if (p.max > 0) {
        p.life += dt;
        if (p.life >= p.max) { parts.splice(i, 1); continue; }
        p.vy += 980 * dt;
        p.vx *= Math.max(0, 1 - 1.6 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
      } else {
        p.t += dt;
        p.x += (p.vx + Math.sin(p.t * 2.1 + p.ph) * p.sway) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > h + 26) { p.y = -24; p.x = rand(-20, w + 20); }
        if (p.x < -40) p.x = w + 30;
        else if (p.x > w + 40) p.x = -30;
      }
    }
  }

  function drawConfetti() {
    var ctx = state.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, state.w, state.h);
    var parts = state.parts;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var alpha = 0.95;
      if (p.max > 0) {
        var left = p.max - p.life;
        alpha = left < 0.5 ? Math.max(0, left / 0.5) : 1;
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.shape === 'ribbon') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.8, p.w * 0.42);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-p.h * 0.42, 0);
        ctx.quadraticCurveTo(0, -p.h * 0.34 * Math.sin(p.t * 7 + p.ph), p.h * 0.42, 0);
        ctx.stroke();
      } else if (p.shape === 'dot') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
  }

  function confettiTick(now) {
    state.raf = 0;
    if (!state.active) return;
    var dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 0.016;
    state.last = now;
    updateConfetti(dt);
    drawConfetti();
    var need = (!state.reduce && state.ambientOn) || state.parts.length > 0;
    if (need) state.raf = requestAnimationFrame(confettiTick);
  }

  function ensureLoop() {
    if (!state.ctx || state.raf) return;
    state.last = 0;
    state.raf = requestAnimationFrame(confettiTick);
  }

  /* ---------------- 浮窗交互 ---------------- */
  function resetWish() {
    state.lastBless = pickOther(BLESSINGS, state.lastBless);
    state.lastQuote = pickOther(QUOTES, state.lastQuote);
    if (state.blessEl) state.blessEl.textContent = state.lastBless;
    if (state.quoteEl) state.quoteEl.textContent = state.lastQuote;
    if (state.subEl) state.subEl.textContent = '把二十岁的第一份祝福，送给今天过生日的你';
    if (state.blowTxt) state.blowTxt.textContent = '吹蜡烛，许个愿';
    if (state.wishEl) state.wishEl.classList.remove('is-flash');
  }

  function openModal() {
    if (!state.built || !state.modal) return;
    resetWish();
    if (state.box) state.box.classList.remove('is-blown');
    state.modal.hidden = false;
    void state.modal.offsetWidth;
    state.modal.classList.add('is-open');
    document.documentElement.classList.add('bday-open');
    document.body.classList.add('bday-open');
    setTimeout(function () {
      if (!state.box || !state.modal || state.modal.hidden) return;
      try { state.box.focus({ preventScroll: true }); } catch (e) {}
    }, 60);
  }

  function closeModal() {
    if (!state.modal || state.modal.hidden) return;
    var m = state.modal;
    m.classList.remove('is-open');
    document.documentElement.classList.remove('bday-open');
    document.body.classList.remove('bday-open');
    setTimeout(function () {
      if (m && !m.classList.contains('is-open')) m.hidden = true;
    }, 300);
  }

  function blow() {
    if (!state.box) return;
    if (state.box.classList.contains('is-blown')) {
      /* 重新点亮：再次点击可以重新吹一次 */
      state.box.classList.remove('is-blown');
      resetWish();
      return;
    }
    state.box.classList.add('is-blown');
    if (state.blowTxt) state.blowTxt.textContent = '重新点亮蜡烛';
    if (state.subEl) state.subEl.textContent = '愿望已经收到，蜡烛替你把小心愿记好了 ✨';
    state.lastBless = pickOther(BLESSINGS, state.lastBless);
    state.lastQuote = pickOther(QUOTES, state.lastQuote);
    if (state.blessEl) state.blessEl.textContent = state.lastBless;
    if (state.quoteEl) state.quoteEl.textContent = state.lastQuote;
    if (state.wishEl) {
      state.wishEl.classList.remove('is-flash');
      void state.wishEl.offsetWidth;
      state.wishEl.classList.add('is-flash');
    }
    var cake = document.getElementById('bdayCake');
    if (cake) {
      var r = cake.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.38);
    }
  }

  function onKeydown(e) {
    if (!state.active || !state.modal || state.modal.hidden) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeModal();
    }
  }

  function onResize() {
    if (!state.active) return;
    clearTimeout(state.resizeT);
    state.resizeT = setTimeout(function () {
      if (!state.active) return;
      setupCanvas();
      if (state.reduce) return;
      var mobile = window.innerWidth <= 820;
      if (state.lastMobile !== mobile) {
        state.lastMobile = mobile;
        spawnCakes();
        spawnBalloons();
      }
    }, 280);
  }

  /* ---------------- 激活 / 停用 ---------------- */
  function activate() {
    if (state.active) return;
    state.active = true;
    state.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    state.ambientOn = !state.reduce;
    state.lastMobile = window.innerWidth <= 820;
    document.documentElement.classList.add('fest-birthday');
    document.body.classList.add('fest-birthday');
    ensureBuilt();
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKeydown);
    ensureLoop();
    clearTimeout(state.openT);
    state.openT = setTimeout(function () { if (state.active) openModal(); }, 420);
  }

  function deactivate() {
    if (!state.active) return;
    state.active = false;
    clearTimeout(state.openT);
    clearTimeout(state.resizeT);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKeydown);
    document.documentElement.classList.remove('fest-birthday', 'bday-open');
    if (document.body) document.body.classList.remove('fest-birthday', 'bday-open');
    if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
    state.parts = [];
    state.last = 0;
    if (state.modal && state.modal.parentNode) state.modal.parentNode.removeChild(state.modal);
    if (state.canvas && state.canvas.parentNode) state.canvas.parentNode.removeChild(state.canvas);
    if (state.layer && state.layer.parentNode) state.layer.parentNode.removeChild(state.layer);
    state.built = false;
    state.modal = null; state.box = null; state.wishEl = null; state.blessEl = null;
    state.quoteEl = null; state.subEl = null; state.blowBtn = null; state.blowTxt = null;
    state.canvas = null; state.ctx = null; state.layer = null; state.cakesEl = null; state.balloonsEl = null;
  }

  function applyForDate(date) {
    var d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
    var on = !!BIRTH_DATES[dateKey(d)];
    if (on) activate(); else deactivate();
    return { key: dateKey(d), active: on };
  }

  window.CS4Birthday = {
    dates: Object.keys(BIRTH_DATES),
    applyForDate: applyForDate,
    open: openModal,
    close: closeModal,
    blow: blow,
    getState: function () {
      return {
        active: state.active,
        birthdayClass: !!(document.body && document.body.classList.contains('fest-birthday')),
        cakes: state.cakesEl ? state.cakesEl.children.length : 0,
        balloons: state.balloonsEl ? state.balloonsEl.children.length : 0,
        confettiParts: state.parts.length,
        modalOpen: !!(state.modal && !state.modal.hidden && state.modal.classList.contains('is-open')),
        blown: !!(state.box && state.box.classList.contains('is-blown'))
      };
    }
  };

  function boot() {
    try { applyForDate(new Date()); } catch (e) { /* 生日装饰失败不影响页面使用 */ }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
