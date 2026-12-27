/* =========================================================
   25计科四班 · 首页吉祥物互动（小钱钱 / 小翎翎）
   - 每次打开网页后首次点击某只吉祥物：显示它的欢迎问候语
   - 之后每点击一次：依次显示一句语录（显示完从头循环）
   - 每点击一次：爪尖喷出纸屑 / 花瓣 / 小花 / 彩带，彗星升到首屏顶部绽放（五种新式烟花轮换：牡丹 / 星河 / 柳瀑 / 星冕 / 星绒），随后撒下一阵花雨
   ========================================================= */
(function () {
  'use strict';
  var HERO = document.querySelector('.hero');
  if (!HERO) return;

  /* ---------------- 语录数据 ---------------- */
  var MASCOTS = {
    qianqian: {
      name: '小钱钱',
      icon: '🐶',
      label: '班级吉祥物小钱钱',
      greeting: '我是班级吉祥物小钱钱，有什么可以帮助你的吗？',
      quotes: [
        '黑夜给了我黑色的眼睛，我却用它来寻找光明',
        '留得青山在，不怕没柴烧',
        '悟已往之不谏，知来者之可追',
        '一个人可以走得快，但一群人才走得远',
        '请接受自己的不完美',
        '请爱护身体，呵护自己',
        '优秀，注定是一场孤独的修行',
        '追光而遇，目光而行；愿你所想，皆你所愿。',
        'lotus！请做好自己，保持莲花清醒。',
        '请扣好人生的第一粒扣子',
        '成长最快的方式就是硬着头皮上',
        '只有自信才能驾驭强大，只有自信才能挑战所有的不可能',
        '人生很短，还有多少个十年',
        '对自己再适当狠一点',
        '温故知新！！！',
        '宜未雨而绸缪，毋临渴而掘井',
        '请扎实扣好大学的第一粒扣子',
        '扎根才能发芽开花',
        '人这一生真正的稳，不是等风浪来了才掌舵，而是风平浪静时，就把锚扎进最深的地方。',
        '万病由心生！',
        '有时候希望自己所做的事能被更多的人看见，这就需要放大自己的能力',
        '允许一切事情的发生，学会接受一切已经发生无法挽回的事情',
        '工人没有祖国',
        '实践是检验真理的唯一标准',
        '你的能力提现是需要被放大，可以是产品，可以是经验，也可以是证明…',
        '请放眼未来，去谋定谋划，最重要是行动！',
        'Stay persistent even in face of failures !!!',
        '20+就是试错成本最低的年纪，请再大胆一些',
        'College is the best time to build a solid foundation!',
        '真正的勇气，不是无所畏惧；而是怀揣恐惧，我却依然坚持前行',
        '愿每一个你都能被这个世界善待',
        '机会来了要善于抉择并抓住机遇!!',
        '没实力，却幻想什么都想得到，可能吗？',
        '期待你的出现',
        '办法总比困难多，出了问题多想想办法就好了',
        '过不去的坎，就交给时间吧',
        '有一个强者即将登上舞台中央，你听见了吗？'
      ]
    },
    lingling: {
      name: '小翎翎',
      icon: '🦊',
      label: '班级吉祥物小翎翎',
      greeting: '我是班级吉祥物小翎翎，有什么可以跟你交流交流的吗？',
      quotes: [
        /* 欢迎问候语 */
        '你好呀，欢迎来到25计科四班！',
        '很高兴在这里遇见你，愿你今天也被温柔以待～',
        '欢迎回家，这里永远有你的位置。',
        '今天也要元气满满，带着好心情出发呀！',
        '常来坐坐，我们都在这里等你。',
        '欢迎你的每一次到来，也期待你的每一次分享。',
        /* 平台寄语 */
        '如果你有创造创新点，请联系班级创新就业委员吧',
        '如果你想竞赛并能稳定持续发力，可以与班级创新就业委员聊聊',
        '这个平台，是每一个你我的交心互动见证',
        '在这个平台，期待你的激情和热情',
        '如果你有学习上进心，却管不住自己，也可以与班级创新就业委员聊聊',
        '如果你有班级活动，场地搭建，平台优化的点子，请大胆在这个平台展示出来，当然也可以同创新就业委员聊聊哦~',
        '一个梦，请走出去，引进来，谢谢共同的努力'
      ]
    }
  };

  var state = {
    qianqian: { greeted: false, next: 0 },
    lingling: { greeted: false, next: 0 }
  };

  /* ---------------- 对话气泡 ---------------- */
  var speech = null;
  var currentBtn = null;
  var hideTimer = 0;

  function ensureSpeech() {
    if (speech) return speech;
    speech = document.createElement('div');
    speech.className = 'hero__speech';
    speech.id = 'mascotSpeech';
    speech.setAttribute('role', 'status');
    speech.setAttribute('aria-live', 'polite');
    speech.innerHTML =
      '<div class="hero__speech__top">' +
        '<span class="hero__speech__tag"><i aria-hidden="true"></i><b data-speech-name></b></span>' +
        '<button type="button" class="hero__speech__close" aria-label="关闭吉祥物的话">×</button>' +
      '</div>' +
      '<p class="hero__speech__text" data-speech-text></p>' +
      '<span class="hero__speech__hint">再点一下，还有下一句话哦 ✨</span>';
    document.body.appendChild(speech);
    speech.querySelector('.hero__speech__close').addEventListener('click', function () { hideSpeech(); });
    return speech;
  }

  function placeSpeech(btn) {
    if (!speech || !btn) return;
    var r = btn.getBoundingClientRect();
    if (r.bottom < -20 || r.top > window.innerHeight + 20) { hideSpeech(); return; }
    var bw = speech.offsetWidth;
    var bh = speech.offsetHeight;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var who = btn.getAttribute('data-mascot');
    var cx = r.left + r.width / 2;
    var side = '';
    var left, top, arrowX;
    // 宽屏：气泡放在吉祥物靠画面中间的一侧（小钱钱在左、气泡在右；小翎翎在右、气泡在左），上方留给烟花
    if (vw > 880) {
      if (who === 'qianqian' && r.right + 16 + bw <= vw - 12) {
        side = 'is-side-right';
        left = r.right + 16;
        top = clamp(r.top - 18, 86, vh - bh - 12);
        arrowX = 34;
      } else if (who === 'lingling' && r.left - 16 - bw >= 12) {
        side = 'is-side-left';
        left = r.left - 16 - bw;
        top = clamp(r.top - 18, 86, vh - bh - 12);
        arrowX = bw - 34;
      }
    }
    var below = false;
    if (!side) {
      left = Math.max(10, Math.min(vw - bw - 10, cx - bw / 2));
      top = r.top - bh - 14;
      if (top < 78) {
        below = true;
        top = Math.min(vh - bh - 12, r.bottom + 14);
      }
      if (top < 10) top = 10;
      arrowX = Math.max(24, Math.min(bw - 24, cx - left));
    }
    speech.classList.toggle('is-below', below);
    speech.classList.toggle('is-side-right', side === 'is-side-right');
    speech.classList.toggle('is-side-left', side === 'is-side-left');
    speech.style.left = Math.round(left) + 'px';
    speech.style.top = Math.round(top) + 'px';
    speech.style.setProperty('--arrow-x', Math.round(arrowX) + 'px');
  }

  function showSpeech(who, btn, text, isGreeting) {
    var data = MASCOTS[who];
    ensureSpeech();
    var prevWho = speech.getAttribute('data-who');
    speech.setAttribute('data-who', who === 'qianqian' ? 'qianqian' : 'lingling');
    speech.querySelector('[data-speech-name]').textContent = data.name;
    speech.querySelector('.hero__speech__tag i').textContent = data.icon;
    var textEl = speech.querySelector('[data-speech-text]');
    textEl.textContent = text;
    // 重新触发文字切换动画（连续点击时也能看到一句一句切换）
    textEl.classList.remove('is-swap');
    void textEl.offsetWidth;
    textEl.classList.add('is-swap');
    if (prevWho && prevWho !== speech.getAttribute('data-who')) {
      speech.classList.remove('is-open');
      void speech.offsetWidth;
    }
    speech.classList.add('is-open');
    currentBtn = btn;
    placeSpeech(btn);
    // 气泡打开后再量一次（字体 / 换行稳定后修正位置）
    window.requestAnimationFrame(function () { if (currentBtn) placeSpeech(currentBtn); });
    HERO.classList.add('has-mascot-talk');
    window.clearTimeout(hideTimer);
    var readMs = Math.max(6800, Math.min(14000, 5200 + text.length * 190));
    if (!isGreeting) readMs = Math.max(6200, Math.min(13000, 4800 + text.length * 190));
    hideTimer = window.setTimeout(function () { hideSpeech(); }, readMs);
  }

  function hideSpeech() {
    window.clearTimeout(hideTimer);
    hideTimer = 0;
    currentBtn = null;
    if (speech) speech.classList.remove('is-open');
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && speech && speech.classList.contains('is-open')) hideSpeech();
  });
  document.addEventListener('click', function (e) {
    if (!speech || !speech.classList.contains('is-open')) return;
    if (e.target.closest && (e.target.closest('.hero__speech') || e.target.closest('[data-mascot]'))) return;
    hideSpeech();
  });
  window.addEventListener('resize', function () { if (currentBtn) placeSpeech(currentBtn); });
  window.addEventListener('scroll', function () { if (currentBtn) placeSpeech(currentBtn); }, { passive: true });

  /* =========================================================
     星耀花雨：烟花 + 撒花引擎（Canvas 2D）
     - 烟花：从吉祥物爪尖升起一颗流光彗星，沿弧线升空后绽放
       「金蕊星环」——外暖内冷的双层菊花焰 + 四角星芒 + 星环 + 金粉
     - 撒花：点击瞬间从爪尖喷出纸屑、花瓣、小花朵、彩带与星星，
       绽放时再从空中撒下一阵花雨，旋转翻飞、缓缓飘落
     - 画布铺在首屏背景之上、文字与吉祥物之下，不会挡住标题和气泡
     ========================================================= */
  var canvas = null;
  var ctx = null;
  var cw = 0;
  var ch = 0;
  var dpr = 1;
  var rockets = [];
  var rays = [];
  var glitters = [];
  var sparkles = [];
  var flashes = [];
  var rings = [];
  var confetti = [];
  var running = false;
  var rafId = 0;
  var lastTs = 0;
  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TAU = Math.PI * 2;

  /* 两套配色：小钱钱 · 星蓝鎏金；小翎翎 · 霞紫鎏金 */
  var THEME_SRC = {
    qianqian: {
      fire: ['#ff9d00', '#ffb81f', '#ff7a00', '#ffd75e', '#ffe9a8'],
      cool: ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa'],
      spark: ['#fff8dc', '#ffd75e', '#bfdbfe', '#ffffff'],
      confetti: ['#ffb703', '#ff7b2f', '#2563eb', '#0ea5e9', '#ff5d9e', '#8b5cf6', '#10b981', '#ffffff'],
      petals: ['#ffb3c8', '#ff8fb1', '#ffd9bd', '#fff0f5'],
      blossom: ['#ffa8c0', '#ffc9d9', '#ffbd9c', '#f79acb'],
      ribbons: ['#ffb703', '#2563eb', '#ff5d9e', '#0ea5e9', '#8b5cf6', '#ffb703']
    },
    lingling: {
      fire: ['#ff3d8b', '#ff5fa2', '#ff85b8', '#ffc857', '#ffe08a'],
      cool: ['#6d28d9', '#7c3aed', '#9333ea', '#c084fc'],
      spark: ['#fff0fa', '#ffe08a', '#e9d5ff', '#ffffff'],
      confetti: ['#ff5d9e', '#ffc857', '#8b5cf6', '#e879f9', '#ffd98a', '#22d3ee', '#fb7185', '#ffffff'],
      petals: ['#ffb3c8', '#ffc9d9', '#ff9fb8', '#fff0f5'],
      blossom: ['#ffa8c0', '#f79acb', '#ffc9d9', '#ffbd9c'],
      ribbons: ['#ff5d9e', '#8b5cf6', '#ffc857', '#22d3ee', '#ffb3c8']
    }
  };

  function hexRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function css(a, alpha) { return 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + alpha + ')'; }
  function mix(a, b, t) {
    return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function isMobile() { return (window.innerWidth || 0) < 760; }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  var THEMES = {};
  (function () {
    for (var k in THEME_SRC) {
      if (!Object.prototype.hasOwnProperty.call(THEME_SRC, k)) continue;
      var src = THEME_SRC[k], out = {};
      for (var group in src) {
        if (!Object.prototype.hasOwnProperty.call(src, group)) continue;
        out[group] = src[group].map(hexRgb);
      }
      THEMES[k] = out;
    }
  })();

  /* ---------------- 预渲染精灵（软光点 / 彗尾 / 星芒 / 纸屑 / 花瓣 / 小花） ---------------- */
  var SPRITES = {};
  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function dotSprite(rgb) {
    var key = 'd' + rgb.join(',');
    if (SPRITES[key]) return SPRITES[key];
    var s = 64, c = makeCanvas(s, s), g = c.getContext('2d');
    var grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, 'rgba(255,255,255,0.98)');
    grd.addColorStop(0.16, css(rgb, 1));
    grd.addColorStop(0.4, css(rgb, 0.58));
    grd.addColorStop(0.72, css(rgb, 0.15));
    grd.addColorStop(1, css(rgb, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    SPRITES[key] = c;
    return c;
  }
  function streakSprite(rgb) {
    var key = 's' + rgb.join(',');
    if (SPRITES[key]) return SPRITES[key];
    var W = 160, H = 64, cy = H / 2;
    var c = makeCanvas(W, H), g = c.getContext('2d');
    function shape() {
      g.beginPath();
      g.moveTo(2, cy);
      g.bezierCurveTo(W * 0.32, cy - 4, W * 0.62, cy - 7, W - 24, cy - 8);
      g.quadraticCurveTo(W - 6, cy - 8, W - 6, cy);
      g.quadraticCurveTo(W - 6, cy + 8, W - 24, cy + 8);
      g.bezierCurveTo(W * 0.62, cy + 7, W * 0.32, cy + 4, 2, cy);
      g.closePath();
    }
    g.save();
    g.shadowColor = css(rgb, 0.9);
    g.shadowBlur = 12;
    g.fillStyle = css(rgb, 0.56);
    shape();
    g.fill();
    g.restore();
    var grd = g.createLinearGradient(0, 0, W, 0);
    grd.addColorStop(0, css(rgb, 0));
    grd.addColorStop(0.26, css(rgb, 0.3));
    grd.addColorStop(0.58, css(rgb, 0.84));
    grd.addColorStop(0.86, css(rgb, 1));
    grd.addColorStop(0.95, css(mix(rgb, [255, 255, 255], 0.55), 1));
    grd.addColorStop(1, 'rgba(255,255,255,0.98)');
    g.fillStyle = grd;
    shape();
    g.fill();
    var grd2 = g.createRadialGradient(W - 22, cy, 0, W - 22, cy, 16);
    grd2.addColorStop(0, 'rgba(255,255,255,0.98)');
    grd2.addColorStop(0.42, css(rgb, 0.9));
    grd2.addColorStop(1, css(rgb, 0));
    g.fillStyle = grd2;
    g.beginPath();
    g.arc(W - 22, cy, 16, 0, TAU);
    g.fill();
    SPRITES[key] = c;
    return c;
  }
  function starSprite(rgb) {
    var key = 'k' + rgb.join(',');
    if (SPRITES[key]) return SPRITES[key];
    var S = 72, m = S / 2, c = makeCanvas(S, S), g = c.getContext('2d');
    var halo = g.createRadialGradient(m, m, 0, m, m, m);
    halo.addColorStop(0, 'rgba(255,255,255,0.96)');
    halo.addColorStop(0.2, css(rgb, 0.78));
    halo.addColorStop(0.5, css(rgb, 0.22));
    halo.addColorStop(1, css(rgb, 0));
    g.fillStyle = halo;
    g.fillRect(0, 0, S, S);
    g.save();
    g.shadowColor = css(rgb, 0.95);
    g.shadowBlur = 7;
    g.fillStyle = 'rgba(255,255,255,0.99)';
    g.beginPath();
    var R = m - 3, r = 4.4;
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 - Math.PI / 2;
      var rad = i % 2 === 0 ? R : r;
      var x = m + Math.cos(a) * rad, y = m + Math.sin(a) * rad;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
    g.restore();
    SPRITES[key] = c;
    return c;
  }
  function paperSprite(rgb) {
    var key = 'p' + rgb.join(',');
    if (SPRITES[key]) return SPRITES[key];
    var W = 28, H = 44, c = makeCanvas(W, H), g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, css(mix(rgb, [255, 255, 255], 0.5), 1));
    grd.addColorStop(0.34, css(rgb, 1));
    grd.addColorStop(0.5, css(mix(rgb, [255, 255, 255], 0.68), 1));
    grd.addColorStop(0.66, css(rgb, 1));
    grd.addColorStop(1, css(mix(rgb, [70, 50, 90], 0.22), 1));
    g.fillStyle = grd;
    var x = 3, y = 3, w = W - 6, h = H - 6, rr = 4;
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
    g.fill();
    SPRITES[key] = c;
    return c;
  }
  function petalSprite(rgb) {
    var key = 't' + rgb.join(',');
    if (SPRITES[key]) return SPRITES[key];
    var S = 48, W = 28, H = 38, c = makeCanvas(S, S), g = c.getContext('2d');
    g.translate(S / 2, S / 2);
    var grd = g.createLinearGradient(-W * 0.4, -H / 2, W * 0.4, H / 2);
    grd.addColorStop(0, css(mix(rgb, [255, 255, 255], 0.6), 1));
    grd.addColorStop(0.55, css(rgb, 1));
    grd.addColorStop(1, css(mix(rgb, [196, 66, 116], 0.24), 1));
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, -H / 2 + 2);
    g.bezierCurveTo(W * 0.62, -H * 0.32, W * 0.62, H * 0.22, 0, H / 2 - 2);
    g.bezierCurveTo(-W * 0.62, H * 0.22, -W * 0.62, -H * 0.32, 0, -H / 2 + 2);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, -H / 2 + 6);
    g.quadraticCurveTo(-2.4, 0, 0, H / 2 - 6);
    g.stroke();
    SPRITES[key] = c;
    return c;
  }
  function blossomSprite(rgb) {
    var key = 'b' + rgb.join(',');
    if (SPRITES[key]) return SPRITES[key];
    var S = 68, c = makeCanvas(S, S), g = c.getContext('2d');
    g.translate(S / 2, S / 2);
    for (var i = 0; i < 5; i++) {
      g.save();
      g.rotate(i * TAU / 5);
      var grd = g.createLinearGradient(0, -4, 0, -26);
      grd.addColorStop(0, css(rgb, 0.98));
      grd.addColorStop(0.55, css(mix(rgb, [255, 255, 255], 0.3), 1));
      grd.addColorStop(1, css(mix(rgb, [255, 255, 255], 0.62), 1));
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(0, -4);
      g.bezierCurveTo(-11, -9, -13, -21, -4, -25);
      g.quadraticCurveTo(0, -27, 4, -25);
      g.bezierCurveTo(13, -21, 11, -9, 0, -4);
      g.closePath();
      g.fill();
      g.restore();
    }
    var cg = g.createRadialGradient(0, 0, 0, 0, 0, 6.5);
    cg.addColorStop(0, '#fff6cf');
    cg.addColorStop(0.55, '#ffd166');
    cg.addColorStop(1, 'rgba(255,166,46,0.95)');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(0, 0, 5.4, 0, TAU);
    g.fill();
    SPRITES[key] = c;
    return c;
  }

  /* ---------------- 画布（首屏内，位于文字与吉祥物下层） ---------------- */
  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'mascotFireworks';
    canvas.className = 'mascot-fireworks';
    canvas.setAttribute('aria-hidden', 'true');
    HERO.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', resizeCanvas);
  }
  function resizeCanvas() {
    if (!canvas) return;
    cw = Math.max(1, HERO.clientWidth);
    ch = Math.max(1, HERO.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, isMobile() ? 1.75 : 2);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function ensureLoop() {
    if (running) return;
    ensureCanvas();
    running = true;
    lastTs = 0;
    rafId = window.requestAnimationFrame(frame);
  }
  function caps() {
    return isMobile()
      ? { rays: 480, glitters: 280, confetti: 340, ribbons: 12 }
      : { rays: 1100, glitters: 620, confetti: 860, ribbons: 26 };
  }
  function trimList(list, cap) {
    if (list.length > cap) list.splice(0, list.length - cap);
  }

  /* ---------------- 粒子工厂 ---------------- */
  function pushRay(x, y, ang, speed, opt) {
    rays.push({
      x: x, y: y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      size: opt.size,
      life: opt.life,
      age: 0,
      gravity: opt.gravity,
      drag: opt.drag,
      swirl: opt.swirl || 0,
      trail: opt.trail,
      maxLen: opt.maxLen || 120,
      twinkle: opt.twinkle || 0,
      phase: Math.random() * TAU,
      streak: streakSprite(opt.rgb),
      dot: dotSprite(opt.rgb)
    });
  }
  function pushGlitter(x, y, vx, vy, rgb, opt) {
    opt = opt || {};
    glitters.push({
      x: x, y: y, vx: vx, vy: vy,
      size: opt.size || (1.2 + Math.random() * 1.2),
      life: opt.life || (1.4 + Math.random() * 1.2),
      age: 0,
      gravity: opt.gravity == null ? 36 : opt.gravity,
      drag: opt.drag == null ? 1.9 : opt.drag,
      twinkle: opt.twinkle == null ? 0.55 : opt.twinkle,
      phase: Math.random() * TAU,
      rgb: rgb,
      dot: dotSprite(rgb)
    });
  }
  function pushSparkle(x, y, vx, vy, rgb, size, life) {
    sparkles.push({
      x: x, y: y, vx: vx, vy: vy,
      size: size,
      life: life,
      age: 0,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 2.4,
      phase: Math.random() * TAU,
      spr: starSprite(rgb)
    });
  }
  function pushPaper(theme, x, y, vx, vy, opt) {
    opt = opt || {};
    var rgb = pick(theme.confetti);
    confetti.push({
      kind: 'paper', x: x, y: y, vx: vx, vy: vy,
      w: opt.w || (8.5 + Math.random() * 5),
      h: opt.h || (13 + Math.random() * 7),
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12,
      spin: 1.6 + Math.random() * 2.4, spinP: Math.random() * TAU,
      gravity: opt.gravity == null ? 140 : opt.gravity,
      drag: opt.drag == null ? 1.45 : opt.drag,
      sway: opt.sway == null ? 14 + Math.random() * 26 : opt.sway,
      swayF: 1.3 + Math.random() * 1.7, swayP: Math.random() * TAU,
      life: opt.life || (4.6 + Math.random() * 2.2), age: 0,
      spr: paperSprite(rgb)
    });
  }
  function pushDot(theme, x, y, vx, vy, opt) {
    opt = opt || {};
    var rgb = pick(theme.confetti);
    confetti.push({
      kind: 'dot', x: x, y: y, vx: vx, vy: vy,
      size: 2.8 + Math.random() * 2.2,
      gravity: opt.gravity == null ? 150 : opt.gravity,
      drag: opt.drag == null ? 1.5 : opt.drag,
      sway: 10 + Math.random() * 18, swayF: 1.6 + Math.random() * 1.6, swayP: Math.random() * TAU,
      life: opt.life || (3.8 + Math.random() * 1.8), age: 0,
      rgb: rgb, dot: dotSprite(rgb)
    });
  }
  function pushPetal(theme, x, y, vx, vy, opt) {
    opt = opt || {};
    var rgb = pick(theme.petals);
    confetti.push({
      kind: 'petal', x: x, y: y, vx: vx, vy: vy,
      w: opt.w || (14 + Math.random() * 8),
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 3.4,
      spin: 1.2 + Math.random() * 1.8, spinP: Math.random() * TAU,
      gravity: opt.gravity == null ? 52 : opt.gravity,
      drag: opt.drag == null ? 1.55 : opt.drag,
      sway: opt.sway == null ? 28 + Math.random() * 44 : opt.sway,
      swayF: 1.4 + Math.random() * 1.4, swayP: Math.random() * TAU,
      life: opt.life || (5.4 + Math.random() * 2.4), age: 0,
      spr: petalSprite(rgb)
    });
  }
  function pushBlossom(theme, x, y, vx, vy, opt) {
    opt = opt || {};
    var rgb = pick(theme.blossom);
    confetti.push({
      kind: 'blossom', x: x, y: y, vx: vx, vy: vy,
      w: opt.w || (20 + Math.random() * 9),
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 1.9,
      spin: 0.9 + Math.random() * 1.2, spinP: Math.random() * TAU,
      gravity: opt.gravity == null ? 40 : opt.gravity,
      drag: opt.drag == null ? 1.55 : opt.drag,
      sway: opt.sway == null ? 34 + Math.random() * 40 : opt.sway,
      swayF: 1.1 + Math.random() * 1.1, swayP: Math.random() * TAU,
      life: opt.life || (5.8 + Math.random() * 2.2), age: 0,
      spr: blossomSprite(rgb)
    });
  }
  function pushStar(theme, x, y, vx, vy, opt) {
    opt = opt || {};
    var rgb = Math.random() < 0.7 ? theme.fire[1] : pick(theme.spark);
    confetti.push({
      kind: 'star', x: x, y: y, vx: vx, vy: vy,
      w: opt.w || (15 + Math.random() * 11),
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 3.2,
      gravity: opt.gravity == null ? 78 : opt.gravity,
      drag: opt.drag == null ? 1.8 : opt.drag,
      sway: opt.sway == null ? 14 + Math.random() * 20 : opt.sway,
      swayF: 1.3 + Math.random() * 1.4, swayP: Math.random() * TAU,
      life: opt.life || (3.4 + Math.random() * 1.8), age: 0,
      phase: Math.random() * TAU,
      spr: starSprite(rgb)
    });
  }
  function pushRibbon(theme, x, y, vx, vy, opt) {
    opt = opt || {};
    var rgb = pick(theme.ribbons);
    confetti.push({
      kind: 'ribbon', x: x, y: y, vx: vx, vy: vy,
      pts: [{ x: x, y: y }],
      w: 4.2 + Math.random() * 2.6,
      rgb: rgb,
      gravity: opt.gravity == null ? 210 : opt.gravity,
      drag: opt.drag == null ? 1.1 : opt.drag,
      curl: (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2.6),
      sway: 70 + Math.random() * 90, swayF: 3.4 + Math.random() * 2.4, swayP: Math.random() * TAU,
      life: opt.life || (3.2 + Math.random() * 1.6), age: 0,
      maxPts: 34
    });
  }

  /* ---------------- 撒花 ---------------- */
  /* 爪尖礼花：纸屑 + 花瓣 + 小花朵 + 星星 + 彩带朝内上方喷出 */
  function pawPopper(px, py, dir, theme, scale) {
    if (REDUCE) return;
    var m = (isMobile() ? 0.62 : 1) * (scale || 1);
    var i, ang, sp;
    var n = Math.round(46 * m);
    for (i = 0; i < n; i++) {
      ang = -Math.PI / 2 + dir * (0.26 + Math.random() * 0.5) + (Math.random() - 0.5) * 1.05;
      sp = 340 + Math.random() * 460;
      if (i % 4 === 3) pushDot(theme, px, py, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
      else pushPaper(theme, px, py, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    n = Math.round(12 * m);
    for (i = 0; i < n; i++) {
      ang = -Math.PI / 2 + dir * (0.34 + Math.random() * 0.46) + (Math.random() - 0.5) * 1.2;
      sp = 260 + Math.random() * 360;
      pushPetal(theme, px, py, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    n = Math.round(5 * m);
    for (i = 0; i < n; i++) {
      ang = -Math.PI / 2 + dir * (0.3 + Math.random() * 0.5) + (Math.random() - 0.5) * 0.8;
      sp = 260 + Math.random() * 300;
      pushBlossom(theme, px, py, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    n = Math.round(5 * m);
    for (i = 0; i < n; i++) {
      ang = -Math.PI / 2 + dir * (0.2 + Math.random() * 0.6) + (Math.random() - 0.5) * 1.1;
      sp = 300 + Math.random() * 380;
      pushStar(theme, px, py, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    n = Math.max(2, Math.round(6 * m));
    for (i = 0; i < n; i++) {
      ang = -Math.PI / 2 + dir * (0.18 + Math.random() * 0.64) + (Math.random() - 0.5) * 0.5;
      sp = 430 + Math.random() * 320;
      pushRibbon(theme, px + (Math.random() - 0.5) * 10, py + (Math.random() - 0.5) * 8,
        Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    trimList(confetti, caps().confetti);
  }
  /* 绽放瞬间：花雨从空中撒下 */
  function sprinkleRain(cx, R, theme) {
    if (REDUCE) return;
    var m = isMobile() ? 0.58 : 1;
    var i, x;
    var n = Math.round(34 * m);
    for (i = 0; i < n; i++) {
      x = Math.random() * cw;
      pushPaper(theme, x, -20 - Math.random() * 130,
        (cx - x) * 0.06 + (Math.random() - 0.5) * 46, 30 + Math.random() * 90,
        { gravity: 128, drag: 1.55, life: 5 + Math.random() * 2.2 });
    }
    n = Math.round(14 * m);
    for (i = 0; i < n; i++) {
      x = Math.random() * cw;
      pushPetal(theme, x, -18 - Math.random() * 100,
        (Math.random() - 0.5) * 40, 26 + Math.random() * 50,
        { gravity: 48, drag: 1.6, life: 6 + Math.random() * 2.4 });
    }
    n = Math.round(4 * m);
    for (i = 0; i < n; i++) {
      x = cw * (0.08 + Math.random() * 0.84);
      pushBlossom(theme, x, -22 - Math.random() * 70,
        (Math.random() - 0.5) * 30, 24 + Math.random() * 40,
        { gravity: 38, drag: 1.6, life: 6.4 + Math.random() * 2.2 });
    }
    n = Math.round(5 * m);
    for (i = 0; i < n; i++) {
      x = cw * (0.06 + Math.random() * 0.88);
      pushStar(theme, x, -16 - Math.random() * 60,
        (Math.random() - 0.5) * 24, 30 + Math.random() * 40,
        { gravity: 58, drag: 1.9, life: 4 + Math.random() * 1.6, w: 15 + Math.random() * 10 });
    }
    trimList(confetti, caps().confetti);
  }
  /* 绽放瞬间从花心飞散的花瓣与彩纸 */
  function burstPetals(cx, cy, R, theme) {
    if (REDUCE) return;
    var m = isMobile() ? 0.6 : 1;
    var i, ang, sp;
    var n = Math.round(16 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = 150 + Math.random() * 250;
      pushPetal(theme, cx + Math.cos(ang) * R * 0.2, cy + Math.sin(ang) * R * 0.2,
        Math.cos(ang) * sp, Math.sin(ang) * sp - 40, { life: 4.6 + Math.random() * 2.2 });
    }
    n = Math.round(10 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = 180 + Math.random() * 280;
      pushPaper(theme, cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    n = Math.round(4 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = 120 + Math.random() * 180;
      pushBlossom(theme, cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
    n = Math.round(5 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = 90 + Math.random() * 160;
      pushStar(theme, cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, {});
    }
  }

  /* ---------------- 烟花 ---------------- */
  /* ---------------- 烟花：五种新式绽放效果 ---------------- */
  var TYPE_SEQ = (function () {
    var list = ['peony', 'galaxy', 'willow', 'halo', 'puff'];
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  })();
  var typeCursor = 0;
  var lastType = null;
  function nextType() {
    var t = TYPE_SEQ[typeCursor % TYPE_SEQ.length];
    typeCursor++;
    if (t === lastType) {
      t = TYPE_SEQ[typeCursor % TYPE_SEQ.length];
      typeCursor++;
    }
    lastType = t;
    return t;
  }

  /* ① 金蕊牡丹：外暖内冷的双层菊花焰 + 星环 + 金粉 */
  function burstPeony(cx, cy, theme, R, m) {
    rings.push({ x: cx, y: cy, r0: R * 0.12, r1: R * 1.18, age: 0, life: 0.66, rgb: theme.fire[2], w: 2.4, delay: 0 });
    rings.push({ x: cx, y: cy, r0: R * 0.06, r1: R * 0.68, age: 0, life: 0.52, rgb: theme.spark[1], w: 1.8, delay: 0.06 });
    var i, ang, sp, rgb;
    var n = Math.round(80 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + (Math.random() - 0.5) * 0.09;
      sp = R * 2.5 * (0.9 + Math.random() * 0.16);
      rgb = i % 8 === 0 ? theme.spark[1] : theme.fire[i % theme.fire.length];
      pushRay(cx, cy, ang, sp, {
        size: 2.9 + Math.random() * 1.7,
        life: 1.55 + Math.random() * 0.65,
        gravity: 42, drag: 2.5,
        swirl: (Math.random() - 0.5) * 1.8,
        trail: 0.2 + Math.random() * 0.09,
        maxLen: R * 0.7,
        twinkle: 0.2 + Math.random() * 0.22,
        rgb: rgb
      });
    }
    n = Math.round(48 * m);
    var off = Math.random() * TAU;
    for (i = 0; i < n; i++) {
      ang = off + (i / n) * TAU + (Math.random() - 0.5) * 0.11;
      sp = R * 1.72 * (0.86 + Math.random() * 0.2);
      rgb = i % 6 === 0 ? [255, 255, 255] : theme.cool[i % theme.cool.length];
      pushRay(cx, cy, ang, sp, {
        size: 2.6 + Math.random() * 1.3,
        life: 1.3 + Math.random() * 0.55,
        gravity: 30, drag: 2.5,
        swirl: (Math.random() - 0.5) * 1.3,
        trail: 0.18 + Math.random() * 0.07,
        maxLen: R * 0.56,
        twinkle: 0.3 + Math.random() * 0.24,
        rgb: rgb
      });
    }
    n = Math.round(26 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * 1.05 * (0.6 + Math.random() * 0.5);
      rgb = pick(theme.spark);
      pushRay(cx, cy, ang, sp, {
        size: 2.2 + Math.random() * 1.1,
        life: 0.9 + Math.random() * 0.45,
        gravity: 16, drag: 2.7,
        swirl: 0,
        trail: 0.15 + Math.random() * 0.05,
        maxLen: R * 0.4,
        twinkle: 0.25,
        rgb: rgb
      });
    }
    n = Math.round(18 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + Math.random() * 0.34;
      var rr = R * (0.32 + Math.random() * 0.12);
      rgb = i % 3 === 0 ? [255, 255, 255] : theme.spark[i % theme.spark.length];
      pushSparkle(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr,
        Math.cos(ang) * R * 1.05, Math.sin(ang) * R * 1.05,
        rgb, R * (0.15 + Math.random() * 0.12), 1.15 + Math.random() * 0.7);
    }
    n = Math.round(54 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.45 + Math.random() * 1.35);
      rgb = pick(i % 3 === 0 ? theme.spark : theme.fire);
      pushGlitter(cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, rgb, {
        size: 1.4 + Math.random() * 1.5,
        life: 1.6 + Math.random() * 1.4,
        gravity: 46, drag: 2.1, twinkle: 0.5 + Math.random() * 0.3
      });
    }
  }

  /* ② 星河旋涡：三条旋转的螺旋星臂，外臂拖长、末端闪星 */
  function burstGalaxy(cx, cy, theme, R, m) {
    rings.push({ x: cx, y: cy, r0: R * 0.08, r1: R * 1.08, age: 0, life: 0.6, rgb: theme.cool[1], w: 2.2, delay: 0 });
    rings.push({ x: cx, y: cy, r0: R * 0.05, r1: R * 0.58, age: 0, life: 0.48, rgb: theme.fire[1], w: 1.6, delay: 0.05 });
    var i, a, j, ang, sp, rgb;
    var arms = 3;
    var sign = Math.random() < 0.5 ? 1 : -1;
    for (a = 0; a < arms; a++) {
      var base = (a / arms) * TAU + Math.random() * 0.5;
      var per = Math.round(27 * m);
      for (j = 0; j < per; j++) {
        var tt = (j + Math.random() * 0.85) / per;
        ang = base + sign * tt * 1.95;
        sp = R * 2.5 * (0.26 + tt * 0.76) * (0.94 + Math.random() * 0.12);
        if (tt < 0.48) rgb = theme.fire[j % theme.fire.length];
        else if (j % 4 === 0) rgb = theme.spark[1];
        else rgb = theme.cool[j % theme.cool.length];
        pushRay(cx, cy, ang, sp, {
          size: 2.4 + tt * 1.5 + Math.random() * 0.5,
          life: 1.4 + tt * 0.55 + Math.random() * 0.2,
          gravity: 24, drag: 2.5,
          swirl: sign * (0.9 + tt * 0.9),
          trail: 0.19 + Math.random() * 0.08,
          maxLen: R * 0.68,
          twinkle: 0.2 + Math.random() * 0.25,
          rgb: rgb
        });
      }
      // 臂端的大星芒
      var tipA = base + sign * 1.95;
      pushSparkle(cx + Math.cos(tipA) * R * 0.66, cy + Math.sin(tipA) * R * 0.66,
        Math.cos(tipA) * R * 0.72, Math.sin(tipA) * R * 0.72,
        theme.spark[0], R * 0.2, 1.35);
    }
    var n = Math.round(18 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.45 + Math.random() * 0.6);
      rgb = pick(theme.spark);
      pushRay(cx, cy, ang, sp, {
        size: 2.1 + Math.random() * 1.1,
        life: 0.85 + Math.random() * 0.45,
        gravity: 14, drag: 2.7,
        swirl: 0,
        trail: 0.14 + Math.random() * 0.05,
        maxLen: R * 0.36,
        twinkle: 0.3,
        rgb: rgb
      });
    }
    n = Math.round(12 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      var rr = R * (0.16 + Math.random() * 0.5);
      rgb = i % 3 === 0 ? [255, 255, 255] : theme.spark[i % theme.spark.length];
      pushSparkle(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr,
        Math.cos(ang) * R * 0.8, Math.sin(ang) * R * 0.8,
        rgb, R * (0.1 + Math.random() * 0.1), 1.1 + Math.random() * 0.6);
    }
    n = Math.round(56 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.5 + Math.random() * 1.4);
      rgb = pick(i % 3 === 0 ? theme.spark : (i % 2 ? theme.fire : theme.cool));
      pushGlitter(cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, rgb, {
        size: 1.3 + Math.random() * 1.4,
        life: 1.6 + Math.random() * 1.3,
        gravity: 38, drag: 2.0, twinkle: 0.55 + Math.random() * 0.3
      });
    }
  }

  /* ③ 鎏金柳瀑：花瓣先向外舒展，再被重力拉成垂落的金色光瀑 */
  function burstWillow(cx, cy, theme, R, m) {
    rings.push({ x: cx, y: cy, r0: R * 0.1, r1: R * 0.98, age: 0, life: 0.58, rgb: theme.fire[2], w: 2.1, delay: 0 });
    rings.push({ x: cx, y: cy, r0: R * 0.05, r1: R * 0.48, age: 0, life: 0.44, rgb: theme.spark[1], w: 1.5, delay: 0.05 });
    var i, ang, sp, rgb;
    var n = Math.round(76 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + (Math.random() - 0.5) * 0.12;
      sp = R * 2.28 * (0.82 + Math.random() * 0.26);
      rgb = i % 6 === 0 ? theme.spark[1] : (i % 3 === 0 ? theme.fire[2] : theme.fire[i % theme.fire.length]);
      pushRay(cx, cy, ang, sp, {
        size: 2.7 + Math.random() * 1.4,
        life: 2.35 + Math.random() * 0.65,
        gravity: 155 + Math.random() * 38,
        drag: 2.05,
        swirl: (Math.random() - 0.5) * 0.5,
        trail: 0.31 + Math.random() * 0.1,
        maxLen: R * 0.92,
        twinkle: 0.24 + Math.random() * 0.22,
        rgb: rgb
      });
    }
    n = Math.round(22 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * 0.95 * (0.6 + Math.random() * 0.5);
      rgb = pick(theme.spark);
      pushRay(cx, cy, ang, sp, {
        size: 2.1 + Math.random() * 1,
        life: 0.85 + Math.random() * 0.4,
        gravity: 20, drag: 2.7,
        swirl: 0,
        trail: 0.15 + Math.random() * 0.05,
        maxLen: R * 0.38,
        twinkle: 0.25,
        rgb: rgb
      });
    }
    n = Math.round(14 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + Math.random() * 0.3;
      var rr = R * (0.3 + Math.random() * 0.35);
      rgb = i % 3 === 0 ? [255, 255, 255] : theme.spark[i % theme.spark.length];
      pushSparkle(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr,
        Math.cos(ang) * R * 0.85, Math.sin(ang) * R * 0.85,
        rgb, R * (0.13 + Math.random() * 0.1), 1.2 + Math.random() * 0.7);
    }
    n = Math.round(70 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.4 + Math.random() * 1.3);
      rgb = pick(i % 4 === 0 ? theme.spark : theme.fire);
      pushGlitter(cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, rgb, {
        size: 1.4 + Math.random() * 1.5,
        life: 2.1 + Math.random() * 1.4,
        gravity: 58, drag: 1.8, twinkle: 0.5 + Math.random() * 0.3
      });
    }
  }

  /* ④ 星冕双环：内外两圈流光星环 + 环绕一圈的星芒王冠 */
  function burstHalo(cx, cy, theme, R, m) {
    rings.push({ x: cx, y: cy, r0: R * 0.1, r1: R * 1.12, age: 0, life: 0.7, rgb: theme.fire[1], w: 2.6, delay: 0 });
    rings.push({ x: cx, y: cy, r0: R * 0.08, r1: R * 0.68, age: 0, life: 0.56, rgb: theme.cool[1], w: 2, delay: 0.05 });
    rings.push({ x: cx, y: cy, r0: R * 0.04, r1: R * 0.34, age: 0, life: 0.42, rgb: theme.spark[1], w: 1.4, delay: 0.1 });
    var i, ang, sp, rgb;
    var n = Math.round(66 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + (Math.random() - 0.5) * 0.04;
      sp = R * 2.35 * (0.97 + Math.random() * 0.05);
      rgb = i % 2 === 0 ? theme.fire[1] : theme.fire[3];
      pushRay(cx, cy, ang, sp, {
        size: 2 + Math.random() * 1.1,
        life: 1.1 + Math.random() * 0.45,
        gravity: 16, drag: 2.35,
        swirl: (Math.random() - 0.5) * 0.4,
        trail: 0.085 + Math.random() * 0.05,
        maxLen: R * 0.34,
        twinkle: 0.35 + Math.random() * 0.2,
        rgb: rgb
      });
    }
    n = Math.round(44 * m);
    var off = Math.random() * TAU;
    for (i = 0; i < n; i++) {
      ang = off + (i / n) * TAU + (Math.random() - 0.5) * 0.05;
      sp = R * 1.5 * (0.95 + Math.random() * 0.09);
      rgb = i % 4 === 0 ? [255, 255, 255] : theme.cool[i % theme.cool.length];
      pushRay(cx, cy, ang, sp, {
        size: 1.9 + Math.random() * 1,
        life: 1.0 + Math.random() * 0.42,
        gravity: 14, drag: 2.3,
        swirl: (Math.random() - 0.5) * 0.4,
        trail: 0.085 + Math.random() * 0.045,
        maxLen: R * 0.28,
        twinkle: 0.35,
        rgb: rgb
      });
    }
    n = Math.round(24 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + (Math.random() - 0.5) * 0.08;
      rgb = i % 3 === 0 ? [255, 255, 255] : theme.spark[i % theme.spark.length];
      pushSparkle(cx + Math.cos(ang) * R * 0.78, cy + Math.sin(ang) * R * 0.78,
        Math.cos(ang) * R * 0.5, Math.sin(ang) * R * 0.5,
        rgb, R * (0.15 + Math.random() * 0.1), 1.25 + Math.random() * 0.65);
    }
    // 中心大星芒
    sparkles.push({
      x: cx, y: cy, vx: 0, vy: 0, size: R * 0.44, life: 1.05, age: 0,
      rot: 0, vr: 0.6, phase: 0, spr: starSprite(theme.spark[0])
    });
    n = Math.round(14 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * 0.72 * (0.55 + Math.random() * 0.5);
      rgb = pick(theme.spark);
      pushRay(cx, cy, ang, sp, {
        size: 1.9 + Math.random() * 0.9,
        life: 0.8 + Math.random() * 0.4,
        gravity: 12, drag: 2.7,
        swirl: 0,
        trail: 0.13 + Math.random() * 0.04,
        maxLen: R * 0.32,
        twinkle: 0.3,
        rgb: rgb
      });
    }
    n = Math.round(44 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.45 + Math.random() * 1.3);
      rgb = pick(i % 2 ? theme.spark : theme.fire);
      pushGlitter(cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, rgb, {
        size: 1.2 + Math.random() * 1.3,
        life: 1.5 + Math.random() * 1.3,
        gravity: 40, drag: 2.1, twinkle: 0.6 + Math.random() * 0.3
      });
    }
  }

  /* ⑤ 星绒蒲公英：细密绒光 + 大量随风飘散的星种 */
  function burstPuff(cx, cy, theme, R, m) {
    rings.push({ x: cx, y: cy, r0: R * 0.08, r1: R * 0.92, age: 0, life: 0.5, rgb: theme.spark[1], w: 1.7, delay: 0 });
    var i, ang, sp, rgb;
    var n = Math.round(108 * m);
    for (i = 0; i < n; i++) {
      ang = (i / n) * TAU + (Math.random() - 0.5) * 0.26;
      sp = R * 1.95 * (0.6 + Math.random() * 0.46);
      rgb = i % 4 === 0 ? theme.fire[i % theme.fire.length] : (i % 3 === 0 ? theme.spark[1] : theme.cool[i % theme.cool.length]);
      pushRay(cx, cy, ang, sp, {
        size: 1.7 + Math.random() * 1.1,
        life: 1.55 + Math.random() * 0.7,
        gravity: 20, drag: 2.15,
        swirl: (Math.random() - 0.5) * 2.6,
        trail: 0.12 + Math.random() * 0.07,
        maxLen: R * 0.44,
        twinkle: 0.4 + Math.random() * 0.25,
        rgb: rgb
      });
    }
    n = Math.round(22 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.95 + Math.random() * 0.7);
      rgb = i % 3 === 0 ? [255, 255, 255] : theme.spark[i % theme.spark.length];
      pushSparkle(cx + Math.cos(ang) * R * 0.12, cy + Math.sin(ang) * R * 0.12,
        Math.cos(ang) * sp, Math.sin(ang) * sp,
        rgb, R * (0.11 + Math.random() * 0.1), 1.55 + Math.random() * 0.8);
    }
    n = Math.round(18 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * 0.8 * (0.55 + Math.random() * 0.5);
      rgb = pick(theme.spark);
      pushRay(cx, cy, ang, sp, {
        size: 1.9 + Math.random() * 1,
        life: 0.8 + Math.random() * 0.4,
        gravity: 12, drag: 2.7,
        swirl: 0,
        trail: 0.13 + Math.random() * 0.04,
        maxLen: R * 0.32,
        twinkle: 0.3,
        rgb: rgb
      });
    }
    n = Math.round(82 * m);
    for (i = 0; i < n; i++) {
      ang = Math.random() * TAU;
      sp = R * (0.35 + Math.random() * 1.2);
      rgb = pick(i % 3 === 0 ? theme.spark : theme.fire);
      pushGlitter(cx, cy, Math.cos(ang) * sp, Math.sin(ang) * sp, rgb, {
        size: 1.2 + Math.random() * 1.3,
        life: 1.8 + Math.random() * 1.4,
        gravity: 34, drag: 1.9, twinkle: 0.55 + Math.random() * 0.3
      });
    }
  }

  function burst(cx, cy, theme, R, who, isEcho, type) {
    flashes.push({ x: cx, y: cy, r: R * 1.55, age: 0, life: 0.46, rgb: theme.fire[1] });
    flashes.push({ x: cx, y: cy, r: R * 0.72, age: 0, life: 0.3, rgb: [255, 255, 255] });
    var m = isMobile() ? 0.62 : 1;
    if (type === 'galaxy') burstGalaxy(cx, cy, theme, R, m);
    else if (type === 'willow') burstWillow(cx, cy, theme, R, m);
    else if (type === 'halo') burstHalo(cx, cy, theme, R, m);
    else if (type === 'puff') burstPuff(cx, cy, theme, R, m);
    else burstPeony(cx, cy, theme, R, m);
    trimList(rays, caps().rays);
    trimList(glitters, caps().glitters);
    if (!isEcho) {
      burstPetals(cx, cy, R, theme);
      sprinkleRain(cx, R, theme);
    }
  }
  function launchRocket(x0, y0, tx, ty, theme, who, R, type) {
    var dx = tx - x0, dy = ty - y0;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var arc = (who === 'qianqian' ? -1 : 1) * Math.min(84, len * 0.24);
    rockets.push({
      x0: x0, y0: y0, x: x0, y: y0,
      cx: (x0 + tx) / 2 + nx * arc,
      cy: (y0 + ty) / 2 + ny * arc,
      tx: tx, ty: ty, R: R, theme: theme, who: who, type: type,
      t: 0, dur: clamp(len / 760, 0.5, 0.86), emit: 0
    });
    ensureLoop();
  }

  /* ---------------- 渲染 ---------------- */
  function drawRibbon(cf, alpha) {
    var pts = cf.pts;
    if (pts.length < 2) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = clamp(alpha * 0.22, 0, 1);
    ctx.strokeStyle = css(cf.rgb, 1);
    ctx.lineWidth = cf.w * 2.4;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    var n = pts.length;
    ctx.strokeStyle = css(cf.rgb, 1);
    for (var j = 0; j < n - 1; j++) {
      var t = 1 - j / (n - 1);
      ctx.globalAlpha = clamp(alpha * (0.25 + 0.75 * t), 0, 1);
      ctx.lineWidth = cf.w * (0.3 + 0.7 * t);
      ctx.beginPath();
      ctx.moveTo(pts[j].x, pts[j].y);
      ctx.lineTo(pts[j + 1].x, pts[j + 1].y);
      ctx.stroke();
    }
    ctx.globalAlpha = clamp(alpha * 0.5, 0, 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = Math.max(0.8, cf.w * 0.26);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var k = 1; k < n; k++) ctx.lineTo(pts[k].x, pts[k].y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function frame(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var dt = clamp((ts - lastTs) / 1000, 0.008, 0.04);
    lastTs = ts;

    ctx.clearRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 1;

    var i, k;

    /* 星环 */
    for (i = rings.length - 1; i >= 0; i--) {
      var rg = rings[i];
      rg.age += dt;
      if (rg.age >= rg.life) { rings.splice(i, 1); continue; }
      if (rg.age < rg.delay) continue;
      var rk = (rg.age - rg.delay) / (rg.life - rg.delay);
      var re = 1 - Math.pow(1 - rk, 2.4);
      var rad = rg.r0 + (rg.r1 - rg.r0) * re;
      var ra = Math.pow(1 - rk, 1.9);
      ctx.strokeStyle = css(rg.rgb, ra * 0.16);
      ctx.lineWidth = rg.w * 4;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rad, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = css(rg.rgb, ra * 0.72);
      ctx.lineWidth = rg.w;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rad, 0, TAU);
      ctx.stroke();
    }

    /* 爆闪 */
    for (i = flashes.length - 1; i >= 0; i--) {
      var fl = flashes[i];
      fl.age += dt;
      if (fl.age >= fl.life) { flashes.splice(i, 1); continue; }
      var fk = 1 - fl.age / fl.life;
      var frad = fl.r * (0.45 + 0.55 * (1 - fk * fk));
      var fg = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, frad);
      fg.addColorStop(0, 'rgba(255,255,255,' + (0.78 * fk) + ')');
      fg.addColorStop(0.18, css(fl.rgb, 0.6 * fk));
      fg.addColorStop(0.48, css(fl.rgb, 0.2 * fk));
      fg.addColorStop(1, css(fl.rgb, 0));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, frad, 0, TAU);
      ctx.fill();
    }

    /* 升空的彗星 */
    for (i = rockets.length - 1; i >= 0; i--) {
      var rkt = rockets[i];
      rkt.t += dt;
      var p = Math.min(1, rkt.t / rkt.dur);
      var u = 1 - p;
      rkt.x = u * u * rkt.x0 + 2 * u * p * rkt.cx + p * p * rkt.tx;
      rkt.y = u * u * rkt.y0 + 2 * u * p * rkt.cy + p * p * rkt.ty;
      var dvx = 2 * u * (rkt.cx - rkt.x0) + 2 * p * (rkt.tx - rkt.cx);
      var dvy = 2 * u * (rkt.cy - rkt.y0) + 2 * p * (rkt.ty - rkt.cy);
      var rang = Math.atan2(dvy, dvx);
      var rspd = Math.hypot(dvx, dvy) / rkt.dur;
      rkt.emit += dt;
      while (rkt.emit > 0.012) {
        rkt.emit -= 0.012;
        pushGlitter(rkt.x + (Math.random() - 0.5) * 4, rkt.y + (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 26, 18 + Math.random() * 38,
          pick(rkt.theme.fire), { size: 0.9 + Math.random() * 0.9, life: 0.32 + Math.random() * 0.4, gravity: 26, drag: 1.6, twinkle: 0.5 });
      }
      var rlen = clamp(rspd * 0.2, 34, 96);
      ctx.save();
      ctx.translate(rkt.x, rkt.y);
      ctx.rotate(rang);
      ctx.globalAlpha = 0.96;
      ctx.drawImage(streakSprite(rkt.theme.fire[1]), -rlen, -rlen * 0.2, rlen, rlen * 0.4);
      ctx.globalAlpha = 1;
      var hs = isMobile() ? 30 : 38;
      ctx.drawImage(dotSprite(rkt.theme.spark[0]), -hs / 2 + 4, -hs / 2, hs, hs);
      ctx.restore();
      if (p >= 1) {
        burst(rkt.tx, rkt.ty, rkt.theme, rkt.R, rkt.who, false, rkt.type);
        rockets.splice(i, 1);
      }
    }

    /* 烟花花瓣（拖尾流光） */
    for (i = rays.length - 1; i >= 0; i--) {
      var pt = rays[i];
      pt.age += dt;
      if (pt.age >= pt.life) { rays.splice(i, 1); continue; }
      if (pt.swirl) {
        var sw = pt.swirl * dt;
        var cs = Math.cos(sw), sn = Math.sin(sw);
        var vx0 = pt.vx, vy0 = pt.vy;
        pt.vx = vx0 * cs - vy0 * sn;
        pt.vy = vx0 * sn + vy0 * cs;
      }
      pt.vy += pt.gravity * dt;
      var dk = Math.exp(-pt.drag * dt);
      pt.vx *= dk;
      pt.vy *= dk;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.y > ch + 60) { pt.age = pt.life; continue; }
      var pk = 1 - pt.age / pt.life;
      var pa = Math.min(1, pt.age / 0.05) * Math.pow(pk, 0.55);
      if (pt.twinkle && pt.age > pt.life * 0.5) {
        pa *= 1 - pt.twinkle * 0.5 + pt.twinkle * 0.5 * Math.sin(pt.phase + pt.age * 24);
      }
      if (pa <= 0.02) continue;
      var pspd = Math.hypot(pt.vx, pt.vy);
      var plen = clamp(pspd * pt.trail + pt.size * 2.2, 8, pt.maxLen);
      var ph = pt.size * 6.4;
      var pang = Math.atan2(pt.vy, pt.vx);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pang);
      ctx.globalAlpha = clamp(pa, 0, 1);
      ctx.drawImage(pt.streak, -plen, -ph / 2, plen, ph);
      var pds = pt.size * 6;
      ctx.drawImage(pt.dot, -pds / 2, -pds / 2, pds, pds);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /* 金粉 */
    for (i = glitters.length - 1; i >= 0; i--) {
      var gl = glitters[i];
      gl.age += dt;
      if (gl.age >= gl.life) { glitters.splice(i, 1); continue; }
      gl.vy += gl.gravity * dt;
      var gd = Math.exp(-gl.drag * dt);
      gl.vx *= gd;
      gl.vy *= gd;
      gl.x += gl.vx * dt;
      gl.y += gl.vy * dt;
      if (gl.y > ch + 40 || gl.x < -30 || gl.x > cw + 30) { gl.age = gl.life; continue; }
      var gk = 1 - gl.age / gl.life;
      var ga = Math.min(1, gl.age / 0.06) * Math.pow(gk, 0.6);
      ga *= 1 - gl.twinkle * 0.6 + gl.twinkle * 0.6 * Math.abs(Math.sin(gl.phase + gl.age * 9));
      if (ga <= 0.02) continue;
      var gs = gl.size * 8;
      ctx.globalAlpha = clamp(ga, 0, 1);
      ctx.drawImage(gl.dot, gl.x - gs / 2, gl.y - gs / 2, gs, gs);
      ctx.fillStyle = 'rgba(255,255,255,' + clamp(ga * 0.9, 0, 1) + ')';
      ctx.beginPath();
      ctx.arc(gl.x, gl.y, Math.max(0.7, gl.size * 0.42), 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    /* 四角星芒 */
    for (i = sparkles.length - 1; i >= 0; i--) {
      var sk = sparkles[i];
      sk.age += dt;
      if (sk.age >= sk.life) { sparkles.splice(i, 1); continue; }
      sk.vy += 12 * dt;
      var sd = Math.exp(-1.7 * dt);
      sk.vx *= sd;
      sk.vy *= sd;
      sk.x += sk.vx * dt;
      sk.y += sk.vy * dt;
      sk.rot += sk.vr * dt;
      var skk = 1 - sk.age / sk.life;
      var ska = Math.min(1, sk.age / 0.08) * Math.pow(skk, 0.7);
      if (!REDUCE) ska *= 0.62 + 0.38 * Math.sin(sk.phase + sk.age * 11);
      if (ska <= 0.02) continue;
      ctx.globalAlpha = clamp(ska, 0, 1);
      ctx.save();
      ctx.translate(sk.x, sk.y);
      ctx.rotate(sk.rot);
      ctx.drawImage(sk.spr, -sk.size / 2, -sk.size / 2, sk.size, sk.size);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /* 撒花：纸屑 / 花瓣 / 小花朵 / 星星 / 彩带 */
    for (i = confetti.length - 1; i >= 0; i--) {
      var cf = confetti[i];
      cf.age += dt;
      if (cf.age >= cf.life) { confetti.splice(i, 1); continue; }
      if (cf.kind === 'ribbon') {
        cf.vy += cf.gravity * dt;
        var rd = Math.exp(-cf.drag * dt);
        cf.vx *= rd;
        cf.vy *= rd;
        var ca = cf.curl * dt;
        var ccs = Math.cos(ca), csn = Math.sin(ca);
        var rvx = cf.vx * ccs - cf.vy * csn;
        var rvy = cf.vx * csn + cf.vy * ccs;
        cf.vx = rvx + Math.sin(cf.age * cf.swayF + cf.swayP) * cf.sway * dt;
        cf.vy = rvy;
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.pts.unshift({ x: cf.x, y: cf.y });
        if (cf.pts.length > cf.maxPts) cf.pts.pop();
        if (cf.y > ch + 80 || cf.x < -120 || cf.x > cw + 120) { cf.age = cf.life; continue; }
        var ck = 1 - cf.age / cf.life;
        drawRibbon(cf, Math.min(1, cf.age / 0.05) * Math.min(1, ck / 0.25));
        continue;
      }
      cf.vy += cf.gravity * dt;
      var cd = Math.exp(-cf.drag * dt);
      cf.vx *= cd;
      cf.vy *= cd;
      var sway = Math.sin(cf.age * cf.swayF + cf.swayP) * cf.sway;
      cf.x += (cf.vx + sway) * dt;
      cf.y += cf.vy * dt;
      if (cf.rot !== undefined) cf.rot += (cf.vr || 0) * dt;
      if (cf.y > ch + 40 || cf.x < -50 || cf.x > cw + 50) { cf.age = cf.life; continue; }
      var lk = 1 - cf.age / cf.life;
      var alpha = Math.min(1, cf.age / 0.06) * Math.min(1, lk / 0.22);
      if (alpha <= 0.01) continue;
      if (cf.kind === 'paper') {
        var pf = 0.34 + 0.66 * Math.abs(Math.cos(cf.age * cf.spin + cf.spinP));
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.scale(1, pf);
        ctx.drawImage(cf.spr, -cf.w / 2, -cf.h / 2, cf.w, cf.h);
        ctx.restore();
      } else if (cf.kind === 'dot') {
        var dsz = cf.size * 6;
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.drawImage(cf.dot, cf.x - dsz / 2, cf.y - dsz / 2, dsz, dsz);
        ctx.fillStyle = css(cf.rgb, 0.95);
        ctx.beginPath();
        ctx.arc(cf.x, cf.y, cf.size, 0, TAU);
        ctx.fill();
      } else if (cf.kind === 'petal') {
        var tf = 0.3 + 0.7 * Math.abs(Math.cos(cf.age * cf.spin + cf.spinP));
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot + Math.sin(cf.age * cf.swayF + cf.swayP) * 0.35);
        ctx.scale(tf, 1);
        ctx.drawImage(cf.spr, -cf.w / 2, -cf.w / 2, cf.w, cf.w);
        ctx.restore();
      } else if (cf.kind === 'blossom') {
        var bf = 0.45 + 0.55 * Math.abs(Math.cos(cf.age * cf.spin + cf.spinP));
        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.scale(bf, 1);
        ctx.drawImage(cf.spr, -cf.w / 2, -cf.w / 2, cf.w, cf.w);
        ctx.restore();
      } else if (cf.kind === 'star') {
        var sa = alpha * (0.62 + 0.38 * Math.sin(cf.phase + cf.age * 8));
        ctx.globalAlpha = clamp(sa, 0, 1);
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.drawImage(cf.spr, -cf.w / 2, -cf.w / 2, cf.w, cf.w);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    if (!rockets.length && !rays.length && !glitters.length && !sparkles.length && !flashes.length && !rings.length && !confetti.length) {
      running = false;
      ctx.clearRect(0, 0, cw, ch);
      return;
    }
    rafId = window.requestAnimationFrame(frame);
  }

  /* 点击吉祥物：爪尖礼花 + 升空彗星，抵达后绽放金蕊星环并撒下花雨 */
  function launchFireworks(btn) {
    ensureCanvas();
    if (!cw || !ch) resizeCanvas();
    var who = btn.getAttribute('data-mascot') === 'lingling' ? 'lingling' : 'qianqian';
    var theme = THEMES[who];
    var hr = HERO.getBoundingClientRect();
    var rect = btn.getBoundingClientRect();
    var px = clamp(rect.left - hr.left + rect.width * (who === 'lingling' ? 0.84 : 0.8), 20, cw - 20);
    var py = clamp(rect.top - hr.top + rect.height * (who === 'lingling' ? 0.42 : 0.44), 40, ch - 30);
    var dir = who === 'qianqian' ? 1 : -1;
    var R = clamp(Math.min(cw * 0.15, ch * 0.26), 92, 168);
    var type = nextType();
    // 回到首屏上方绽放：小钱钱偏左上，小翎翎偏右上，都落在顶部天空区域
    var tx, ty;
    if (who === 'qianqian') {
      tx = cw * 0.42;
      ty = ch * 0.25;
    } else {
      tx = cw * 0.76;
      ty = ch * 0.26;
    }
    tx = clamp(tx, R, cw - R);
    ty = clamp(ty, R + 58, ch - R * 0.5 - 20);

    flashes.push({ x: px, y: py, r: 46, age: 0, life: 0.3, rgb: theme.fire[1] });
    pawPopper(px, py, dir, theme, 1);

    if (REDUCE) {
      flashes.push({ x: tx, y: ty, r: R * 1.1, age: 0, life: 0.85, rgb: theme.fire[1] });
      rings.push({ x: tx, y: ty, r0: R * 0.4, r1: R * 0.72, age: 0, life: 0.95, rgb: theme.fire[2], w: 1.8, delay: 0.05 });
      for (var s = 0; s < 6; s++) {
        var a = (s / 6) * TAU + 0.4;
        sparkles.push({
          x: tx + Math.cos(a) * R * 0.52, y: ty + Math.sin(a) * R * 0.52,
          vx: 0, vy: 0, size: 16 + (s % 3) * 5, life: 0.9, age: 0,
          rot: a, vr: 0, phase: s, spr: starSprite(theme.spark[s % theme.spark.length])
        });
      }
      ensureLoop();
      return;
    }

    if (rockets.length >= 4) {
      burst(tx, ty, theme, R, who, false, type);
      ensureLoop();
      return;
    }
    launchRocket(px, py, tx, ty, theme, who, R, type);
  }

  /* ---------------- 交互绑定 ---------------- */
  function cheer(btn) {
    btn.classList.remove('is-cheer');
    void btn.offsetWidth;
    btn.classList.add('is-cheer');
    window.clearTimeout(btn._cheerTimer);
    btn._cheerTimer = window.setTimeout(function () { btn.classList.remove('is-cheer'); }, 700);
  }

  function nextLine(who) {
    var data = MASCOTS[who];
    var st = state[who];
    if (!st.greeted) {
      st.greeted = true;
      return { text: data.greeting, greeting: true };
    }
    var list = data.quotes;
    var text = list[st.next % list.length];
    st.next = (st.next + 1) % list.length;
    return { text: text, greeting: false };
  }

  function activate(btn) {
    var who = btn.getAttribute('data-mascot');
    if (!MASCOTS[who]) return;
    cheer(btn);
    var line = nextLine(who);
    showSpeech(who, btn, line.text, line.greeting);
    launchFireworks(btn);
  }

  var buttons = Array.prototype.slice.call(document.querySelectorAll('.hero__mascot[data-mascot]'));
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      activate(btn);
    });
  });

  /* 供调试 / 自动化验证使用 */
  window.CS4Mascot = {
    trigger: function (who) {
      var btn = document.querySelector('.hero__mascot[data-mascot="' + who + '"]');
      if (btn) btn.click();
    },
    state: function () {
      return {
        qianqian: { greeted: state.qianqian.greeted, next: state.qianqian.next, total: MASCOTS.qianqian.quotes.length },
        lingling: { greeted: state.lingling.greeted, next: state.lingling.next, total: MASCOTS.lingling.quotes.length },
        speechOpen: !!(speech && speech.classList.contains('is-open')),
        speechWho: speech ? speech.getAttribute('data-who') : null,
        speechText: speech ? (speech.querySelector('[data-speech-text]') || {}).textContent || '' : '',
        rockets: rockets.length,
        rays: rays.length,
        glitters: glitters.length,
        sparkles: sparkles.length,
        confetti: confetti.length,
        ribbons: confetti.filter(function (c) { return c.kind === 'ribbon'; }).length,
        petals: confetti.filter(function (c) { return c.kind === 'petal' || c.kind === 'blossom'; }).length,
        canvasInHero: !!(canvas && canvas.parentNode === HERO),
        running: running,
        lastType: lastType,
        types: TYPE_SEQ.slice()
      };
    }
  };
})();
