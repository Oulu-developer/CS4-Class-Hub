/* 班级入口页交互：保留分享参数进入班务系统、移动端导航 */
(function () {
  // ===== 首屏小字：逐字打字机效果（循环：打字 → 停留 → 逐字回删 → 重新打字） =====
  var desc = document.querySelector('.hero__desc[data-typewriter]');
  if (desc) {
    var full = desc.textContent.replace(/\s+/g, ' ').trim();
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (full && !reduceMotion) {
      // 先按完整文案占位，避免逐字出现时按钮跟着跳动
      var reserveH = desc.offsetHeight;
      if (reserveH) desc.style.minHeight = reserveH + 'px';
      desc.classList.add('is-typing');
      desc.textContent = '';
      var textNode = document.createTextNode('');
      var caret = document.createElement('span');
      caret.className = 'hero__caret';
      caret.setAttribute('aria-hidden', 'true');
      desc.appendChild(textNode);
      desc.appendChild(caret);
      desc.setAttribute('aria-label', full);
      var chars = Array.from(full);
      var idx = 0;
      var phase = 'type';
      var typeDelay = function (ch) {
        var delay = 44;
        if (ch === '，' || ch === '；' || ch === '、') delay = 230;
        else if (ch === '。' || ch === '！' || ch === '？') delay = 320;
        else if (ch === '一') delay = 100;
        return delay + Math.random() * 26;
      };
      var step = function () {
        if (phase === 'type') {
          if (idx < chars.length) {
            var ch = chars[idx++];
            textNode.nodeValue = chars.slice(0, idx).join('');
            window.setTimeout(step, typeDelay(ch));
          } else {
            // 打完整段后停留片刻，再逐字回删（与格言淡出错开节奏）
            phase = 'erase';
            window.setTimeout(step, 4600);
          }
        } else if (phase === 'erase') {
          if (idx > 0) {
            idx--;
            textNode.nodeValue = chars.slice(0, idx).join('');
            window.setTimeout(step, 20 + Math.random() * 10);
          } else {
            // 清空后稍作停顿，重新开始下一轮
            phase = 'type';
            window.setTimeout(step, 520);
          }
        }
      };
      window.setTimeout(step, 560);
    }
  }
})();
(function () {
  // ===== 首屏班级格言：从右向左逐字浮现 → 停留 → 整行柔和淡出 → 循环 =====
  var motto = document.querySelector('.hero__motto');
  if (motto) {
    var reduceMotto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotto) {
      // 减弱动态偏好：直接展示静态完成态
      motto.classList.remove('is-playing');
    } else {
      var PLAY_MS = 8300;   // 逐字浮现 + 停留
      var FADE_MS = 840;    // 整行淡出（与 CSS transition 时长一致）
      var GAP_MS = 520;     // 复位后短暂空白，再开始下一轮
      var scheduleMotto = function () {
        window.setTimeout(function () {
          motto.classList.add('is-loop-out');
          window.setTimeout(function () {
            // 复位：先禁用过渡并移除淡出/播放类，强制回流重置所有逐字动画，再加回播放类
            motto.classList.add('is-reset');
            motto.classList.remove('is-loop-out');
            motto.classList.remove('is-playing');
            void motto.offsetWidth;
            motto.classList.add('is-playing');
            void motto.offsetWidth;
            window.setTimeout(function () {
              motto.classList.remove('is-reset');
              scheduleMotto();
            }, GAP_MS);
          }, FADE_MS);
        }, PLAY_MS);
      };
      scheduleMotto();
    }
  }
})();
(function () {
  // 「加入班级」进入 app.html，并携带当前网址的分享/版本参数（去掉临时 _v）
  var params = new URLSearchParams(location.search);
  params.delete('_v');
  var qs = params.toString();
  var joinHref = 'app.html' + (qs ? '?' + qs : '');
  document.querySelectorAll('[data-join]').forEach(function (a) {
    a.setAttribute('href', joinHref);
  });

  var nav = document.getElementById('siteNav');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (!nav || !toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle('is-open', open);
    toggle.classList.toggle('is-active', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  }
  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!links.classList.contains('is-open'));
  });
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });

  var onScroll = function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();
