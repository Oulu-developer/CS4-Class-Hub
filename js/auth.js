/* =========================================================
   25计科四班班务管理 · 账号登录 + 云存储长视频（20261226c）
   - 登录方式：WorkBuddy 账号登录 / 邮箱验证码登录（WorkBuddy Cloud Auth）
   - 登录后：手机相册里的长视频（10～20 分钟等）原画质上传到云存储，
     其他同学登录后点开卡片封面即可在线播放；
     5MB 以内的短视频（MP4 / WebM）无需登录，直接随内容保存并播放
   - 依赖 app.js 顶层的 cloudClient（WorkBuddy Cloud SDK）
   ========================================================= */
(function () {
  'use strict';

  const CLOUD_VIDEO_MAX_BYTES = 2 * 1024 * 1024 * 1024; // 单个长视频上限 2GB
  const SIGN_TTL = 3600;                                 // 播放地址有效期（秒，平台上限 1 小时）
  const SIGN_REFRESH_MARGIN = 120 * 1000;                // 播放地址剩余不足 2 分钟时重新签名
  const EMAIL_KEY = 'cs4_login_email_v1';
  const RESEND_SECONDS = 60;

  const signedCache = new Map(); // path -> { url, exp }
  let session = null;
  let initPromise = null;
  let loginPromise = null;
  let loginResolve = null;
  let pendingOtp = null;   // { email, verificationId, isExistingUser }
  let resendTimer = 0;
  let resendLeft = 0;
  let busySend = false;
  let busyVerify = false;
  let modalBuilt = false;
  let chipBuilt = false;
  let globalBound = false;

  /* ---------- 基础工具 ---------- */
  function cloudReady() {
    try { return typeof cloudClient !== 'undefined' && !!cloudClient && !!cloudClient.auth; }
    catch (e) { return false; }
  }
  function cloudStorageReady() {
    try {
      return !!cloudClient && !!cloudClient.storage &&
        typeof cloudClient.storage.upload === 'function' &&
        typeof cloudClient.storage.createSignedUrl === 'function';
    } catch (e) { return false; }
  }
  /* 可用于云存储上传 / 播放：云端可用，且不是本机（离线）模式 */
  function cloudUsable() {
    try {
      const local = typeof cloudLocalMode !== 'undefined' && cloudLocalMode;
      return cloudReady() && cloudStorageReady() && !local;
    } catch (e) { return false; }
  }
  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
  }
  function $(id) { return document.getElementById(id); }
  function safe(fn, fallback) { try { return fn(); } catch (e) { return fallback; } }

  /* =========================================================
     顶栏账号按钮
     ========================================================= */
  function ensureChip() {
    if (chipBuilt) return;
    const actions = document.querySelector('.topbar__actions');
    if (!actions) return;
    const bar = document.createElement('div');
    bar.className = 'accbar';
    bar.id = 'accBar';
    bar.innerHTML = `<button type="button" class="accchip" id="accChip" aria-haspopup="true" aria-expanded="false"></button>
      <div class="accmenu" id="accMenu" hidden>
        <div class="accmenu__info" id="accMenuInfo"></div>
        <button type="button" class="accmenu__out" id="accOut">退出登录</button>
      </div>`;
    actions.insertBefore(bar, actions.firstChild);
    chipBuilt = true;
    if (!globalBound) {
      globalBound = true;
      document.addEventListener('click', e => {
        if (!e.target || !e.target.closest) return;
        if (e.target.closest('#accChip')) {
          if (session) toggleMenu();
          else openLoginModal();
          return;
        }
        if (e.target.closest('#accOut')) { doSignOut(); return; }
        if (!e.target.closest('#accBar')) closeMenu();
      });
    }
    renderAccount();
  }
  function toggleMenu() {
    const m = $('accMenu'), c = $('accChip');
    if (!m) return;
    m.hidden = !m.hidden;
    if (c) c.setAttribute('aria-expanded', m.hidden ? 'false' : 'true');
  }
  function closeMenu() {
    const m = $('accMenu'), c = $('accChip');
    if (m) m.hidden = true;
    if (c) c.setAttribute('aria-expanded', 'false');
  }
  function userNameOf() {
    const u = session && session.user;
    if (!u) return '';
    const nm = u.name || u.nickname || u.nickName || '';
    if (nm && String(nm).trim()) return String(nm).trim();
    if (u.email) return String(u.email).split('@')[0];
    return '已登录';
  }
  function renderAccount() {
    const chip = $('accChip');
    const info = $('accMenuInfo');
    if (!chip) return;
    const u = session && session.user;
    if (u) {
      const name = userNameOf();
      const initial = (name || '我').slice(0, 1).toUpperCase();
      const av = u.avatarUrl
        ? `<span class="accchip__av"><img src="${esc(u.avatarUrl)}" alt="" referrerpolicy="no-referrer" /></span>`
        : `<span class="accchip__av">${esc(initial)}</span>`;
      chip.innerHTML = `${av}<span class="accchip__txt">${esc(name)}</span>`;
      chip.classList.add('is-on');
      chip.title = `已登录：${name}（点击可退出登录）`;
      chip.setAttribute('aria-label', `已登录：${name}，点击展开账号菜单`);
      if (info) info.innerHTML = `<b>${esc(name)}</b>已登录，可上传 / 观看长视频`;
    } else {
      chip.innerHTML = `<span class="accchip__av accchip__av--guest">👤</span><span class="accchip__txt">登录</span>`;
      chip.classList.remove('is-on');
      chip.title = '登录后可上传 / 观看长视频';
      chip.setAttribute('aria-label', '登录');
      if (info) info.textContent = '';
      closeMenu();
    }
  }
  async function doSignOut() {
    closeMenu();
    if (!cloudReady()) { session = null; renderAccount(); return; }
    try { await cloudClient.auth.signOut(); } catch (e) { /* ignore */ }
    session = null;
    signedCache.clear();
    stripCloudVideoSrc();
    renderAccount();
    toast('已退出登录');
  }
  function stripCloudVideoSrc() {
    try {
      document.querySelectorAll('video.vstage__video[data-vcloud]').forEach(v => {
        if (!v.getAttribute('src')) return;
        try { v.pause(); } catch (e) { /* ignore */ }
        v.removeAttribute('src');
        try { v.load(); } catch (e) { /* ignore */ }
        const stage = v.closest('[data-vstage]');
        if (stage) stage.classList.remove('is-started', 'is-playing', 'is-ended', 'is-loading');
      });
    } catch (e) { /* ignore */ }
  }

  /* =========================================================
     登录弹窗
     ========================================================= */
  function ensureModal() {
    if (modalBuilt) return;
    const el = document.createElement('div');
    el.className = 'lgmodal';
    el.id = 'lgModal';
    el.innerHTML = `<div class="lgmodal__mask" data-lg-close></div>
      <div class="lgmodal__panel" role="dialog" aria-modal="true" aria-labelledby="lgTitle">
        <button type="button" class="lgmodal__close" data-lg-close aria-label="关闭">✕</button>
        <div class="lgmodal__head">
          <span class="lgmodal__ico" aria-hidden="true">🎬</span>
          <div>
            <h3 id="lgTitle">登录后上传 / 观看长视频</h3>
            <p>10～20 分钟等较长视频会原画质保存到云存储：登录一次即可上传；其他同学登录后点开封面就能播放。5MB 以内的短视频不用登录也能直接看。</p>
          </div>
        </div>
        <button type="button" class="lgbtn lgbtn--wb" id="lgWbBtn">使用 WorkBuddy 登录</button>
        <div class="lgdivider"><span>或使用邮箱验证码</span></div>
        <form class="lgform" id="lgForm" novalidate>
          <label class="lgfield"><span>邮箱</span><input type="email" id="lgEmail" name="email" placeholder="name@example.com" autocomplete="email" inputmode="email" /></label>
          <div class="lgrow">
            <label class="lgfield"><span>验证码</span><input type="text" id="lgCode" name="code" placeholder="邮箱里收到的验证码" autocomplete="one-time-code" inputmode="numeric" maxlength="8" /></label>
            <button type="button" class="lgbtn lgbtn--ghost" id="lgSendBtn">获取验证码</button>
          </div>
          <button type="submit" class="lgbtn lgbtn--primary" id="lgSubmitBtn">登录 / 注册</button>
        </form>
        <p class="lgmsg" id="lgMsg" hidden></p>
        <p class="lgnote">首次登录会自动注册，无需设置密码；登录只用于长视频的上传与播放，不影响其他板块的匿名发布。</p>
      </div>`;
    document.body.appendChild(el);
    modalBuilt = true;
    const form = $('lgForm');
    if (form) form.addEventListener('submit', submitOtp);
    const wb = $('lgWbBtn');
    if (wb) wb.addEventListener('click', startWorkBuddyLogin);
    const send = $('lgSendBtn');
    if (send) send.addEventListener('click', sendEmailCode);
    const email = $('lgEmail');
    if (email) email.addEventListener('input', () => { setMsg(''); });
    el.addEventListener('click', e => {
      if (e.target && e.target.closest && e.target.closest('[data-lg-close]')) closeLoginModal(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isModalOpen()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeLoginModal(false);
      }
    }, true);
  }
  function isModalOpen() {
    const el = $('lgModal');
    return !!(el && el.classList.contains('show'));
  }
  function setMsg(text, type) {
    const el = $('lgMsg');
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; el.className = 'lgmsg'; return; }
    el.hidden = false;
    el.textContent = text;
    el.className = 'lgmsg ' + (type === 'ok' ? 'is-ok' : 'is-err');
  }
  function stopResend() {
    if (resendTimer) { clearInterval(resendTimer); resendTimer = 0; }
    resendLeft = 0;
  }
  function paintSendBtn() {
    const btn = $('lgSendBtn');
    if (!btn) return;
    if (busySend) { btn.disabled = true; btn.textContent = '发送中…'; return; }
    if (resendLeft > 0) { btn.disabled = true; btn.textContent = '重新获取(' + resendLeft + 's)'; return; }
    btn.disabled = false;
    btn.textContent = pendingOtp ? '重新获取验证码' : '获取验证码';
  }
  function startResend() {
    resendLeft = RESEND_SECONDS;
    paintSendBtn();
    if (resendTimer) clearInterval(resendTimer);
    resendTimer = setInterval(() => {
      if (!isModalOpen()) { stopResend(); paintSendBtn(); return; }
      resendLeft = Math.max(0, resendLeft - 1);
      paintSendBtn();
      if (resendLeft <= 0) { clearInterval(resendTimer); resendTimer = 0; }
    }, 1000);
  }

  function openLoginModal() {
    if (!cloudUsable()) {
      toast('当前未连接云端（本机模式），暂时不能登录，请联网后再试', 'error');
      return Promise.resolve(false);
    }
    ensureModal();
    const el = $('lgModal');
    if (!el) return Promise.resolve(false);
    const wasOpen = el.classList.contains('show');
    el.classList.add('show');
    document.body.style.overflow = 'hidden';
    if (!wasOpen) {
      setMsg('');
      stopResend();
      paintSendBtn();
      const emailInput = $('lgEmail');
      if (emailInput && !emailInput.value) {
        try { emailInput.value = localStorage.getItem(EMAIL_KEY) || ''; } catch (e) { /* ignore */ }
      }
      const codeInput = $('lgCode');
      if (codeInput) codeInput.value = '';
      if (emailInput) { try { emailInput.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    }
    if (!loginPromise) {
      loginPromise = new Promise(res => { loginResolve = res; });
    }
    return loginPromise;
  }
  function closeLoginModal(success) {
    const el = $('lgModal');
    if (el) el.classList.remove('show');
    stopResend();
    resetBusyButtons();
    document.body.style.overflow = document.querySelector('.modal.show') ? 'hidden' : '';
    if (loginResolve) {
      const r = loginResolve;
      loginResolve = null;
      loginPromise = null;
      r(!!success);
    }
  }
  function resetBusyButtons() {
    busySend = false;
    busyVerify = false;
    paintSendBtn();
    const sub = $('lgSubmitBtn');
    if (sub) { sub.disabled = false; sub.textContent = '登录 / 注册'; }
    const wb = $('lgWbBtn');
    if (wb) { wb.disabled = false; wb.textContent = '使用 WorkBuddy 登录'; }
  }

  function oauthRedirectTarget() {
    const cur = new URL(location.href);
    const root = new URL('/', cur.origin);
    cur.searchParams.forEach((v, k) => {
      if (['code', 'state', 'provider', '_from_login', 'login_error', '_v'].indexOf(k) !== -1) return;
      root.searchParams.append(k, v);
    });
    return root.toString();
  }

  async function startWorkBuddyLogin() {
    if (!cloudReady()) { setMsg('当前无法连接云端，暂时不能登录', 'err'); return; }
    const btn = $('lgWbBtn');
    if (btn && btn.disabled) return;
    setMsg('');
    if (btn) { btn.disabled = true; btn.textContent = '正在前往 WorkBuddy 授权…'; }
    try {
      const r = await cloudClient.auth.signInWithOAuth({ provider: 'workbuddy', redirectTo: oauthRedirectTarget() });
      if (r && r.error) {
        setMsg((r.error && r.error.message) || 'WorkBuddy 登录暂时不可用，请改用邮箱验证码登录', 'err');
        if (btn) { btn.disabled = false; btn.textContent = '使用 WorkBuddy 登录'; }
        return;
      }
      const url = r && r.data && r.data.url;
      if (!url) {
        setMsg('登录地址生成失败，请改用邮箱验证码登录', 'err');
        if (btn) { btn.disabled = false; btn.textContent = '使用 WorkBuddy 登录'; }
        return;
      }
      location.assign(url);
    } catch (err) {
      setMsg('WorkBuddy 登录暂时不可用，请改用邮箱验证码登录', 'err');
      if (btn) { btn.disabled = false; btn.textContent = '使用 WorkBuddy 登录'; }
    }
  }

  async function sendEmailCode() {
    if (busySend || resendLeft > 0) return;
    if (!cloudReady()) { setMsg('当前无法连接云端，暂时不能登录', 'err'); return; }
    const emailInput = $('lgEmail');
    const email = (emailInput && emailInput.value ? emailInput.value : '').trim().toLowerCase();
    if (!isValidEmail(email)) { setMsg('请输入正确的邮箱地址，例如 name@example.com', 'err'); return; }
    busySend = true;
    paintSendBtn();
    setMsg('');
    let sent = false;
    try {
      const r = await cloudClient.auth.sendOtp({ email });
      if (r && r.error) {
        setMsg((r.error && r.error.message) || '验证码发送失败，请稍后重试', 'err');
        return;
      }
      const d = (r && r.data) || {};
      pendingOtp = { email, verificationId: d.verificationId, isExistingUser: !!d.isExistingUser };
      sent = true;
      try { localStorage.setItem(EMAIL_KEY, email); } catch (e) { /* ignore */ }
      setMsg('验证码已发送到 ' + email + '，请查收邮箱（也看一下垃圾邮件箱），填在「验证码」里再点「登录 / 注册」。', 'ok');
      const codeInput = $('lgCode');
      if (codeInput) { try { codeInput.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
    } catch (err) {
      setMsg('验证码发送失败，请检查网络后重试', 'err');
    } finally {
      busySend = false;
      if (sent) startResend();
      else paintSendBtn();
    }
  }

  async function submitOtp(e) {
    if (e) e.preventDefault();
    if (busyVerify || !cloudReady()) return;
    const email = ($('lgEmail') && $('lgEmail').value || '').trim().toLowerCase();
    const code = ($('lgCode') && $('lgCode').value || '').trim();
    if (!isValidEmail(email)) { setMsg('请输入正确的邮箱地址，例如 name@example.com', 'err'); return; }
    if (!pendingOtp || pendingOtp.email !== email || !pendingOtp.verificationId) {
      if (!busySend && resendLeft <= 0) { sendEmailCode(); return; }
      setMsg('请先点「获取验证码」，把邮箱收到的验证码填进来后再点登录。', 'err');
      return;
    }
    if (!/^\d{4,8}$/.test(code)) { setMsg('请输入邮箱里收到的数字验证码', 'err'); return; }
    busyVerify = true;
    const btn = $('lgSubmitBtn');
    if (btn) { btn.disabled = true; btn.textContent = '登录中…'; }
    try {
      const r = await cloudClient.auth.verifyOtp({
        email: pendingOtp.email,
        verificationId: pendingOtp.verificationId,
        isExistingUser: pendingOtp.isExistingUser,
        token: code
      });
      if (r && r.error) {
        setMsg((r.error && r.error.message) || '验证码不正确或已过期，请重新获取', 'err');
        return;
      }
      pendingOtp = null;
      signedCache.clear();
      let s = null;
      try { const g = await cloudClient.auth.getSession(); s = (g && g.data) || null; } catch (err2) { s = null; }
      session = s || (r && r.data) || null;
      busyVerify = false;
      if (btn) { btn.disabled = false; btn.textContent = '登录 / 注册'; }
      renderAccount();
      closeLoginModal(true);
      toast('登录成功，现在可以上传或观看长视频了');
    } catch (err) {
      setMsg('登录失败，请检查网络后重试', 'err');
    } finally {
      busyVerify = false;
      if (btn) { btn.disabled = false; btn.textContent = '登录 / 注册'; }
    }
  }

  /* =========================================================
     登录态初始化（含 WorkBuddy OAuth 回调兜底处理）
     ========================================================= */
  function initAuth() {
    if (initPromise) return initPromise;
    ensureChip();
    ensureModal();
    initPromise = (async () => {
      try {
        const u = new URL(location.href);
        const provider = u.searchParams.get('provider');
        if ((provider === 'workbuddy' || !provider) && (u.searchParams.has('code') || u.searchParams.has('error')) && cloudReady()) {
          try {
            const r = await cloudClient.auth.handleWorkBuddyCallback();
            if (r && r.error) toast('登录失败：' + ((r.error && r.error.message) || '请重新登录'), 'error');
            ['code', 'state', 'provider'].forEach(k => u.searchParams.delete(k));
            history.replaceState(null, '', u.pathname + u.search + u.hash);
          } catch (e) { /* ignore */ }
        }
        if (cloudReady()) {
          try { const r = await cloudClient.auth.getSession(); session = (r && r.data) || null; } catch (e) { session = null; }
          try {
            cloudClient.auth.onAuthStateChange((event, s) => {
              const ev = String(event || '');
              if (s) session = s;
              else if (/SIGNED_OUT|USER_DELETED/i.test(ev)) session = null;
              if (session && /SIGNED_IN|TOKEN_REFRESHED/i.test(ev)) signedCache.clear();
              if (/SIGNED_OUT/i.test(ev)) { signedCache.clear(); stripCloudVideoSrc(); }
              renderAccount();
              if (session && isModalOpen()) {
                closeLoginModal(true);
                toast('登录成功，现在可以上传或观看长视频了');
              }
            });
          } catch (e) { /* ignore */ }
        }
        const u2 = new URL(location.href);
        let dirty = false;
        if (u2.searchParams.get('_from_login') === '1') {
          u2.searchParams.delete('_from_login');
          dirty = true;
          if (session) toast('登录成功，现在可以上传或观看长视频了');
          else toast('登录未完成或已过期，请重新登录后再试', 'error');
        }
        const lerr = u2.searchParams.get('login_error');
        if (lerr) {
          u2.searchParams.delete('login_error');
          dirty = true;
          toast('登录失败：' + lerr, 'error');
        }
        if (dirty) history.replaceState(null, '', u2.pathname + u2.search + u2.hash);
      } catch (e) { /* ignore */ }
      renderAccount();
    })();
    return initPromise;
  }

  /* =========================================================
     对外能力：登录态 / 长视频签名地址 / 上传 / 删除
     ========================================================= */
  async function ensureLoggedIn() {
    if (!cloudUsable()) {
      toast('当前未连接云端（本机模式），暂时不能登录，请联网后再试', 'error');
      return false;
    }
    if (!initPromise) initAuth();
    try { await initPromise; } catch (e) { /* ignore */ }
    if (!session) {
      try { const r = await cloudClient.auth.getSession(); session = (r && r.data) || null; } catch (e) { session = null; }
      renderAccount();
    }
    if (session) return true;
    return openLoginModal();
  }

  async function ensureVideoUrl(path) {
    const p = String(path || '');
    if (!p) throw new Error('视频地址无效');
    if (!cloudUsable()) throw new Error('当前未连接云端，暂时无法播放云存储视频');
    const hit = signedCache.get(p);
    if (hit && hit.exp - Date.now() > SIGN_REFRESH_MARGIN) return hit.url;
    const ok = await ensureLoggedIn();
    if (!ok) throw new Error('登录后才能播放这段长视频');
    let r;
    try { r = await cloudClient.storage.createSignedUrl(p, SIGN_TTL); }
    catch (e) { r = { error: e }; }
    if (!r || r.error || !r.data || !r.data.signedUrl) {
      const e = (r && r.error) || {};
      const tag = String(e.status || e.statusCode || e.code || '') + ' ' + String(e.message || '');
      if (/401|403|credential|unauthor/i.test(tag)) throw new Error('登录状态已失效，请重新登录后再播放');
      if (/404|not found/i.test(tag)) throw new Error('视频文件不存在或已被删除');
      throw new Error('视频加载失败，请稍后重试');
    }
    const url = r.data.signedUrl;
    signedCache.set(p, { url, exp: Date.now() + SIGN_TTL * 1000 });
    return url;
  }
  function forgetVideoUrl(path) {
    if (path) signedCache.delete(String(path));
  }

  async function uploadVideo(file) {
    if (!cloudUsable()) throw new Error('当前未连接云端（本机模式），较大视频需要联网后再上传');
    if (!file) throw new Error('没有选择视频文件');
    if (file.size > CLOUD_VIDEO_MAX_BYTES) throw new Error('视频文件超过 2GB，请先剪辑短一些再上传');
    const ok = await ensureLoggedIn();
    if (!ok) throw new Error('已取消登录：较大或较长的视频需要登录后上传到云存储（5MB 以内的小视频可直接发布，无需登录）');
    const uid = session && session.user && session.user.id;
    if (!uid) throw new Error('登录状态异常，请刷新页面后重新登录');
    const name = String(file.name || 'video.mp4');
    const rawExt = (name.split('.').pop() || '').toLowerCase();
    let ext = /^(mp4|m4v|mov|webm|3gp|mkv|avi|ogv)$/.test(rawExt) ? rawExt : '';
    if (ext === 'm4v') ext = 'mp4';
    if (!ext) ext = /webm/i.test(file.type || '') ? 'webm' : (/quicktime/i.test(file.type || '') ? 'mov' : 'mp4');
    const mime = /webm/i.test(ext) ? 'video/webm' : (/mov|quicktime/i.test(ext) ? 'video/quicktime' : (/ogg/i.test(ext) ? 'video/ogg' : 'video/mp4'));
    const rid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
    const path = cloudClient.storage.sharedPath(uid, 'videos/' + rid + '.' + ext);
    let r;
    try {
      r = await cloudClient.storage.upload(path, file, { contentType: file.type || mime, cacheControl: '3600', upsert: false });
    } catch (e) { r = { error: e }; }
    if (r && r.error) {
      const e = r.error || {};
      const tag = String(e.status || e.statusCode || e.code || '') + ' ' + String(e.message || '');
      console.warn('长视频上传到云存储失败:', String(e.status || e.code || ''), String(e.message || ''));
      if (/401|403|credential|permission|denied|not allowed|row-level/i.test(tag)) throw new Error('上传失败：登录已过期或没有权限，请重新登录后再试');
      if (/413|too large|payload|exceed|size/i.test(tag)) throw new Error('视频文件太大，上传被服务器拒绝，请剪辑短一些或换小一点的视频');
      throw new Error('视频上传失败，请检查网络后重试');
    }
    return { path, mime, ext, size: file.size };
  }

  function deleteVideos(paths) {
    const list = (paths || []).map(p => String(p || '')).filter(p => /^shared\//.test(p));
    if (!list.length) return;
    list.forEach(p => signedCache.delete(p));
    if (!cloudUsable() || !session) return;
    try {
      const r = cloudClient.storage.remove(list);
      if (r && typeof r.catch === 'function') r.catch(() => {});
    } catch (e) { /* ignore */ }
  }

  window.CS4Auth = {
    ensureLoggedIn,
    isLoggedIn: () => !!session,
    ensureVideoUrl,
    forgetVideoUrl,
    uploadVideo,
    deleteVideos,
    isCloudReady: cloudUsable,
    maxBytes: CLOUD_VIDEO_MAX_BYTES,
    openLoginModal
  };

  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    if (!cloudReady()) return;
    cloudClient.auth.getSession().then(r => {
      session = (r && r.data) || null;
      renderAccount();
    }).catch(() => {});
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAuth);
  else initAuth();
})();
