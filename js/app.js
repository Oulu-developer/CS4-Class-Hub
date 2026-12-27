/* =========================================================
   25计科四班班务管理 - 交互逻辑
   数据存储在浏览器 localStorage，可导出/导入备份
   ========================================================= */

/* ---------- 图标库 ---------- */
const ICONS = {
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h6M7 12h10M7 16h10"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2V5z"/><path d="M8 7h7M8 11h7"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/><path d="M8 11h8M8 15h5"/></svg>',
  message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.4 8.4 0 0 1-8.4 8.4H8L4 22V11.5a8.4 8.4 0 0 1 8.4-8.4h.2A8.4 8.4 0 0 1 21 11.5z"/><circle cx="8.5" cy="11.5" r="1"/><circle cx="12.5" cy="11.5" r="1"/><circle cx="16.5" cy="11.5" r="1"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.6 9.1l5.8-.8L12 3z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.5 2.1c0 5.8-7.5 10.4-7.5 10.4z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M7.5 14h2.2M14.3 14h2.2M7.5 17.4h2.2M14.3 17.4h2.2"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.6"/><circle cx="12" cy="9.4" r="2.4"/><path d="M8 17c.8-1.7 2.2-2.6 4-2.6s3.2.9 4 2.6"/><path d="M8.2 6.2h3.2"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.4"/><path d="M3.5 7 12 13.2 20.5 7"/><path d="M12 18.2c-2.2-1.4-3-2.3-3-3.2 0-.7.5-1.2 1.2-1.2.7 0 1.3.4 1.8 1.1.5-.7 1.1-1.1 1.8-1.1.7 0 1.2.5 1.2 1.2 0 .9-.8 1.8-3 3.2z"/></svg>',
  idphoto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="9.6" r="3"/><path d="M6.6 18.6c.9-2.6 2.9-4 5.4-4s4.5 1.4 5.4 4"/></svg>',
  database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 17V5M7 10l5-5 5 5M4 21h16"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h16v13H4zM4 7l2-3h12l2 3M9 11v6M15 11v6"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h2.6l1.4-2h8l1.4 2H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.1"/></svg>'
};

function renderIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(el => {
    const name = el.getAttribute('data-icon');
    if (ICONS[name]) el.innerHTML = ICONS[name];
  });
  root.querySelectorAll('[data-icon-big]').forEach(el => {
    const name = el.getAttribute('data-icon-big');
    if (ICONS[name]) el.innerHTML = ICONS[name];
  });
}
renderIcons();

/* ---------- 工具函数 ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmtDate(d) {
  if (!d) return '';
  const p = d.split('-');
  return p.length === 3 ? `${p[0]}年${Number(p[1])}月${Number(p[2])}日` : d;
}
function nowDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// 按“最新发布”排序：优先用实际发布时间 createdAt，旧数据回退到发布日期；
// 时间相同时保留后来发布的排在前面（数组靠前的项）。
function newestFirst(list) {
  const stamp = (item) => {
    if (!item) return 0;
    const ts = Number(item.createdAt);
    if (Number.isFinite(ts) && ts > 0) return ts;
    if (item.date) {
      const parsed = new Date(`${item.date}T00:00:00`).getTime();
      if (Number.isFinite(parsed)) return parsed;
    }
    return 0;
  };
  return list
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (stamp(b.item) - stamp(a.item)) || (b.index - a.index))
    .map(({ item }) => item);
}

// 班级新闻按“发布日期”倒序排列：日期最新的在最顶部；同一天发布的再按发布时间倒序
function newsDateValue(n) {
  const raw = n && n.date;
  if (!raw) return null;
  const t = new Date(`${raw}T00:00:00`).getTime();
  return Number.isFinite(t) ? t : null;
}
function newsNewestFirst(list) {
  return (list || [])
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const da = newsDateValue(a.item);
      const db = newsDateValue(b.item);
      if (da !== null && db !== null && da !== db) return db - da;
      if (da !== null && db === null) return -1;
      if (da === null && db !== null) return 1;
      const ca = Number(a.item.createdAt) || 0;
      const cb = Number(b.item.createdAt) || 0;
      return (cb - ca) || (b.index - a.index);
    })
    .map(({ item }) => item);
}

// 重置表单后恢复默认状态：日期填今天、发布方式回到实名、姓名框恢复必填
function resetForm(f) {
  f.reset();
  $$('input[type="date"]', f).forEach(i => { i.value = nowDate(); });
  const nameRow = f.querySelector('[data-name-row], #talkNameRow');
  if (nameRow) {
    nameRow.style.display = '';
    const ni = nameRow.querySelector('input');
    if (ni) ni.required = true;
  }
  if (window.CS4Video && typeof CS4Video.resetForm === 'function') CS4Video.resetForm(f);
}

let toastTimer;
function toast(msg, type = 'ok') {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast show' + (type === 'error' ? ' error' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), type === 'error' ? 5200 : 2600);
}

/* ---------- 本机作者标识（每台设备自动生成，仅用于区分本设备发布内容） ---------- */
const AUTHOR_KEY = 'cs4_author_v1';
function getAuthor() {
  try {
    const raw = localStorage.getItem(AUTHOR_KEY);
    if (raw) {
      const a = JSON.parse(raw);
      if (a && a.id) return { id: a.id, name: '本机' };
    }
  } catch (e) { /* ignore */ }
  const author = { id: uid(), name: '本机' };
  try { localStorage.setItem(AUTHOR_KEY, JSON.stringify(author)); } catch (e) { /* ignore */ }
  return author;
}
const AUTHOR = getAuthor();
// 是否本机发布：新数据用 authorId 精确匹配；旧数据（无 authorId）视为本机发布
function isMine(item) {
  if (!item) return false;
  if (!item.authorId) return true;               // 历史数据兼容：本机产生，可管理
  return item.authorId === AUTHOR.id;
}

/* ---------- 管理员模式（输入数据备份密码后，仅在本次打开网页期间生效） ----------
   刷新当前页面时保持管理员；关闭标签页/退出网页后再次进入，必须重新输入密码。 */
const ADMIN_KEY = 'cs4_admin_v1';
const ADMIN_WIN_PREFIX = 'cs4_admin_session:';
let adminMemory = false;
let adminToken = '';

// 仅当本次加载是“刷新当前页面”，且会话记录与当前窗口标记匹配时，才恢复管理员状态
function restoreAdminSession() {
  let navType = 'navigate';
  try {
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    navType = (nav && nav.type) || 'navigate';
  } catch (_) {}
  if (navType === 'navigate') {
    try {
      if (performance.navigation && performance.navigation.type === 1) navType = 'reload';
    } catch (_) {}
  }
  let stored = '';
  try { stored = sessionStorage.getItem(ADMIN_KEY) || ''; } catch (_) {}
  const tokenOk = !!stored && stored !== '1' && window.name === ADMIN_WIN_PREFIX + stored;
  if (navType === 'reload' && tokenOk) {
    adminToken = stored;
    adminMemory = true;
  } else {
    adminMemory = false;
    adminToken = '';
    try { sessionStorage.removeItem(ADMIN_KEY); } catch (_) {}
    if (window.name.indexOf(ADMIN_WIN_PREFIX) === 0) window.name = '';
  }
}
restoreAdminSession();

function isAdmin() {
  return adminMemory === true;
}
function updateAdminUI() {
  const bar = $('#adminBar');
  if (bar) bar.hidden = !isAdmin();
  $$('[data-admin-tip]').forEach(el => { el.hidden = !isAdmin(); });
}
function unlockAdmin() {
  adminMemory = true;
  adminToken = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  try { sessionStorage.setItem(ADMIN_KEY, adminToken); } catch (_) {}
  try { window.name = ADMIN_WIN_PREFIX + adminToken; } catch (_) {}
  updateAdminUI();
  renderAll();
}
function lockAdmin() {
  adminMemory = false;
  adminToken = '';
  try { sessionStorage.removeItem(ADMIN_KEY); } catch (_) {}
  try { if (window.name.indexOf(ADMIN_WIN_PREFIX) === 0) window.name = ''; } catch (_) {}
  updateAdminUI();
  renderAll();
}
// 通过浏览器前进/后退或从缓存页恢复时，视为“重新进入网页”，需重新输入密码
window.addEventListener('pageshow', e => {
  if (e.persisted && adminMemory) lockAdmin();
});
// 可管理：管理员可管理所有内容；普通访问仅可管理本机发布的内容
function canManage(item) {
  return isAdmin() || isMine(item);
}

/* ---------- 数据存储 ---------- */
const KEY = 'cs4_classdata_v1';
const DEFAULT = { news: [], competitions: [], talks: [], teams: [], study: [], feedback: [], strengths: [], life: [], calendar: [], chat: [] };
let DB = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const data = JSON.parse(raw);
    return { ...structuredClone(DEFAULT), ...data };
  } catch (e) {
    console.warn('读取本地数据失败', e);
    return structuredClone(DEFAULT);
  }
}

/* ---------- 云服务：跨设备共享班级内容 ---------- */
const CLOUD_CONFIG = {
  endpoint: 'https://cs4-class-hub.app.workbuddy.host',
  oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey: 'wbpk_JQahbnaz5a4CJlQlCkkZb3_MpJp6OSLTqA8FMy5H6614fyHJ5l6Ilxv'
};
const SYNC_MODULES = ['news', 'competitions', 'talks', 'teams', 'study', 'feedback', 'strengths', 'life', 'calendar'];
let cloudClient = null;
try {
  if (window.WorkBuddyCloud && typeof window.WorkBuddyCloud.createWorkBuddyCloud === 'function') {
    cloudClient = window.WorkBuddyCloud.createWorkBuddyCloud({
      endpoint: CLOUD_CONFIG.endpoint,
      oauthRelayBaseUrl: CLOUD_CONFIG.oauthRelayBaseUrl,
      publishableKey: CLOUD_CONFIG.publishableKey
    });
  } else {
    console.warn('云服务 SDK 未加载');
  }
} catch (e) { console.warn('云服务初始化失败', e); }

let cloudClassReady = false;
let cloudSyncing = false;
let cloudPushQueued = false;
let cloudLastErrorToast = 0;
let cloudLocalMode = false;
let cloudClassSigMap = null; // { 'module\u0001item_id': updated_at } 云端轻量指纹，无变化时不重复下载附件
let chatCloudSig = null;     // 聊天记录的轻量指纹（id/时间/撤回状态），无变化时不重复下载聊天图片文件
function classSigMapOfRows(rows) {
  const m = {};
  for (const r of rows || []) m[r.module + '\u0001' + r.item_id] = r.updated_at || '';
  return m;
}
function classSigEqual(a, b) {
  if (!a || !b) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (a[k] !== b[k]) return false;
  return true;
}
function chatSigOfRows(rows) {
  return (rows || []).map(r => `${r.client_id}\u0001${r.created_at || ''}\u0001${r.revoked ? 1 : 0}\u0001${r.revoked_at || ''}`).sort().join('\u0002');
}
function cloudErrToast(msg) {
  const now = Date.now();
  if (now - cloudLastErrorToast < 8000) return;
  cloudLastErrorToast = now;
  toast(msg || '云端同步失败，请检查网络后重试', 'error');
}
/* 云数据库只允许本项目绑定的线上域名访问；部署到 Netlify / 本地打开时会返回来源被拒绝，此时自动降级为本机模式 */
function isCloudOriginBlocked(err) {
  if (!err) return false;
  const status = Number(err.status) || 0;
  const inner = err.error && typeof err.error === 'object' ? err.error : {};
  const text = [err.error_description, err.message, typeof err.error === 'string' ? err.error : '', inner.error_description, inner.message, inner.error].filter(Boolean).join(' ');
  if (status === 401 || status === 403) return true;
  return /origin is not allowed|invalid or revoked|invalid_client|access_denied/i.test(text);
}
function enterLocalMode(err) {
  if (cloudLocalMode) return;
  cloudLocalMode = true;
  cloudClient = null; // 停用所有云端请求，改为纯本机保存
  console.warn('云端不可用，已切换为本机模式：', err);
  const notice = $('#localModeNotice');
  if (notice) notice.hidden = false;
  const tip = $('#chatTip');
  if (tip) tip.textContent = '🌿 友善聊天、互相尊重；当前为本机模式，聊天记录只保存在这台设备；一个设备固定一个匿名头像与昵称。点击其他同学的头像可以发起私聊。';
  dmLoadLocal();
  if (dmModalOpen() && dmPeer) renderDmModal(true);
  toast('未连接云数据库，当前为本机模式（数据仅保存在本设备）', 'error');
}
/* 本机缓存：localStorage 容量有限（约 5MB），附件变大后完整写入可能超限，
   超限时改为只缓存文字内容与占位（附件仍完整保存在云端），避免缓存写入报错 */
function persistLocalQuiet() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); return; }
  catch (e) { console.warn('本地缓存写入失败，尝试精简缓存（云端数据不受影响）', e); }
  try {
    const lite = {};
    for (const k of Object.keys(DB)) {
      const v = DB[k];
      if (!Array.isArray(v)) { lite[k] = v; continue; }
      lite[k] = v.map(it => {
        if (!it || typeof it !== 'object') return it;
        if (k === 'chat' || 'images' in it || 'files' in it) return { ...it, images: [], files: [] };
        return it;
      });
    }
    localStorage.setItem(KEY, JSON.stringify(lite));
  } catch (_) { /* 忽略：内存与云端数据仍然完整 */ }
}
function buildClassSnapshot(src) {
  const map = {};
  for (const m of SYNC_MODULES) {
    for (const it of (src && src[m]) || []) {
      if (it && it.id) map[m + '::' + it.id] = JSON.stringify(it);
    }
  }
  return map;
}
let cloudClassSnapshot = buildClassSnapshot(DB);
function sameSnapshot(a, b) {
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (a[k] !== b[k]) return false;
  return true;
}
function hasLocalClassChanges() {
  return !sameSnapshot(buildClassSnapshot(DB), cloudClassSnapshot);
}
function cloudRowFromItem(module, id, payload) {
  return {
    module,
    item_id: id,
    author_id: payload.authorId || '',
    author_name: payload.authorName || payload.publisher || '',
    payload,
    updated_at: new Date().toISOString()
  };
}
function applyCloudClassRows(rows) {
  // 下载期间本地又有新发布/修改：不能用旧的云端数据覆盖，改为把本地改动上传
  if (hasLocalClassChanges()) { scheduleClassPush(); return false; }
  const next = {};
  SYNC_MODULES.forEach(m => { next[m] = []; });
  for (const r of rows || []) {
    if (next[r.module] && r.payload) next[r.module].push(r.payload);
  }
  const before = JSON.stringify(SYNC_MODULES.map(m => DB[m] || []));
  const after = JSON.stringify(SYNC_MODULES.map(m => next[m]));
  if (before === after) { cloudClassSnapshot = buildClassSnapshot(DB); return false; }
  for (const m of SYNC_MODULES) DB[m] = next[m];
  cloudClassSnapshot = buildClassSnapshot(DB);
  persistLocalQuiet();
  renderAll();
  return true;
}
function save() {
  persistLocalQuiet();
  scheduleClassPush();
  return true;
}
function scheduleClassPush() {
  if (cloudPushQueued) return;
  cloudPushQueued = true;
  setTimeout(() => { cloudPushQueued = false; pushClassChanges(); }, 30);
}
async function pushClassChanges() {
  if (!cloudClient || !cloudClassReady || cloudSyncing) return;
  const current = buildClassSnapshot(DB);
  if (sameSnapshot(current, cloudClassSnapshot)) return;
  const upserts = [];
  const delByModule = {};
  for (const key of Object.keys(current)) {
    if (current[key] === cloudClassSnapshot[key]) continue;
    const idx = key.indexOf('::');
    const module = key.slice(0, idx);
    const id = key.slice(idx + 2);
    upserts.push(cloudRowFromItem(module, id, JSON.parse(current[key])));
  }
  for (const key of Object.keys(cloudClassSnapshot)) {
    if (key in current) continue;
    const idx = key.indexOf('::');
    const module = key.slice(0, idx);
    const id = key.slice(idx + 2);
    (delByModule[module] = delByModule[module] || []).push(id);
  }
  cloudSyncing = true;
  try {
    if (upserts.length) {
      const { error } = await cloudClient.database.from('class_items').upsert(upserts, { onConflict: 'module,item_id' });
      if (error) throw error;
    }
    for (const m of Object.keys(delByModule)) {
      const { error } = await cloudClient.database.from('class_items').delete().eq('module', m).in('item_id', delByModule[m]);
      if (error) throw error;
    }
    cloudClassSnapshot = current;
    // 同步更新轻量指纹：只刷新本次推送的行，避免下一次轮询把刚上传的大附件再下载一遍
    if (cloudClassSigMap) {
      for (const m of Object.keys(delByModule)) {
        for (const id of delByModule[m]) delete cloudClassSigMap[m + '\u0001' + id];
      }
      if (upserts.length) {
        const ids = upserts.map(u => u.item_id);
        try {
          const { data: sigRows, error: sigErr } = await cloudClient.database
            .from('class_items').select('module,item_id,updated_at').neq('module', 'dm').in('item_id', ids);
          if (!sigErr && sigRows) {
            for (const r of sigRows) cloudClassSigMap[r.module + '\u0001' + r.item_id] = r.updated_at || '';
          }
        } catch (_) { /* 指纹刷新失败只影响下次是否多拉一次，不影响数据 */ }
      }
    }
  } catch (err) {
    console.warn('云端同步失败', err);
    cloudErrToast('云端同步失败，请检查网络后重试');
  } finally {
    cloudSyncing = false;
    if (hasLocalClassChanges()) scheduleClassPush();
  }
}
async function pullClassFromCloud() {
  if (!cloudClient || !cloudClassReady || cloudSyncing) return;
  if (hasLocalClassChanges()) { scheduleClassPush(); return; }
  // 下载期间同样加锁：避免“拉取还在路上时有人发布，旧数据把新内容覆盖”
  cloudSyncing = true;
  try {
    // 先只拉轻量的更新指纹：云端内容没有变化时不重复下载大图片/大文件
    const light = await cloudClient.database
      .from('class_items')
      .select('module,item_id,updated_at')
      .neq('module', 'dm');
    if (light.error) throw light.error;
    const nextSig = classSigMapOfRows(light.data);
    if (classSigEqual(nextSig, cloudClassSigMap)) return;
    const { data, error } = await cloudClient.database
      .from('class_items')
      .select('module,item_id,payload,created_at,updated_at')
      .neq('module', 'dm')
      .order('created_at', { ascending: true });
    if (error) throw error;
    cloudClassSigMap = classSigMapOfRows(data);
    applyCloudClassRows(data || []);
  } finally {
    cloudSyncing = false;
    if (hasLocalClassChanges()) scheduleClassPush();
  }
}
async function initClassCloud() {
  if (!cloudClient) return;
  const first = await cloudClient.database
    .from('class_items')
    .select('module,item_id,payload,created_at,updated_at')
    .neq('module', 'dm')
    .order('created_at', { ascending: true });
  if (first.error) throw first.error;
  let rows = first.data || [];
  const hasSeed = rows.some(r => r.module === '__meta__' && r.item_id === 'class_seeded');
  if (!hasSeed) {
    // 仅首次接入云端时，把本机旧数据合并上传；之后云端为准，避免已删除内容被旧缓存重新上传
    const existing = new Set(rows.map(r => r.module + '::' + r.item_id));
    const localSnap = buildClassSnapshot(DB);
    const inserts = [];
    for (const key of Object.keys(localSnap)) {
      if (existing.has(key)) continue;
      const idx = key.indexOf('::');
      inserts.push(cloudRowFromItem(key.slice(0, idx), key.slice(idx + 2), JSON.parse(localSnap[key])));
    }
    if (inserts.length) {
      const ins = await cloudClient.database.from('class_items').insert(inserts);
      if (ins.error) throw ins.error;
      // 只有真正迁移过本机旧数据才写入“已初始化”标记，避免新访客的空设备提前占用首次迁移机会
      const meta = await cloudClient.database.from('class_items').insert({
        module: '__meta__',
        item_id: 'class_seeded',
        payload: { seededAt: new Date().toISOString() }
      });
      if (meta.error && meta.error.code !== '23505') throw meta.error;
      const again = await cloudClient.database
        .from('class_items')
        .select('module,item_id,payload,created_at,updated_at')
        .neq('module', 'dm')
        .order('created_at', { ascending: true });
      if (again.error) throw again.error;
      rows = again.data || [];
    }
  }
  const next = {};
  SYNC_MODULES.forEach(m => { next[m] = []; });
  for (const r of rows) if (next[r.module] && r.payload) next[r.module].push(r.payload);
  for (const m of SYNC_MODULES) DB[m] = next[m];
  cloudClassSnapshot = buildClassSnapshot(DB);
  cloudClassSigMap = classSigMapOfRows(rows);
  persistLocalQuiet();
  cloudClassReady = true;
  renderAll();
}

/* ---------- 文件处理 ---------- */
const MAX_IMG_DIM = 1920;              // 压缩后图片最大边长（清晰度更高）
const MAX_IMG_CHARS = 1.2 * 1024 * 1024; // 单张压缩后 data URL 长度上限（约 0.9MB 图片）
const MAX_BYTES = 8 * 1024 * 1024;     // 单个非图片附件（文档等）大小上限 8MB
const MAX_ATTACH_CHARS = 11 * 1024 * 1024; // 单条内容全部附件（图片+文件，data URL 合计）上限，约 8MB

function attachCharsOf(images, docs) {
  const a = (images || []).reduce((n, s) => n + String(s || '').length, 0);
  const b = (docs || []).reduce((n, d) => n + String((d && d.data) || '').length, 0);
  return a + b;
}
function attachTotalError(chars) {
  if (chars <= MAX_ATTACH_CHARS) return '';
  const mb = (chars * 0.75 / 1024 / 1024).toFixed(1);
  return `本次全部附件合计约 ${mb}MB（图片按压缩后大小计算），超过每条内容约 8MB 的附件总量上限，请减少附件数量或换小一些的文件`;
}

function isImageFile(f) {
  return /^image\//i.test(f.type || '') || /\.(jpe?g|png|gif|webp|bmp|avif|heic|heif)$/i.test(f.name || '');
}
function isVideoLikeFile(f) {
  if (!f) return false;
  return /^video\//i.test(f.type || '') || /\.(mp4|m4v|webm|mov|avi|mkv|3gp|ogv)$/i.test(f.name || '');
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('无法识别这张图片的格式（如 iPhone 的 HEIC 原图），请在相册里改为 JPG/PNG 后重试'));
    };
    img.src = url;
  });
}

/* 任意大小的图片都会先压缩再保存，不会因为原图超过 1.8MB 被丢弃 */
async function readImage(file) {
  const { img, url } = await loadImageElement(file);
  try {
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    if (!nw || !nh) throw new Error('图片尺寸异常，无法读取');
    let maxDim = MAX_IMG_DIM;
    let quality = 0.86;
    let dataUrl = '';
    for (let i = 0; i < 10; i++) {
      const scale = Math.min(1, maxDim / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);          // 透明 PNG 转 JPG 时避免出现黑底
      ctx.drawImage(img, 0, 0, w, h);
      dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= MAX_IMG_CHARS) return dataUrl;
      // 仍然偏大：先降质量，再降分辨率
      if (quality > 0.64) quality = Math.max(0.6, quality - 0.1);
      else if (maxDim > 640) maxDim = Math.max(640, Math.round(maxDim * 0.75));
      else break;
    }
    if (dataUrl.length <= MAX_IMG_CHARS * 1.25) return dataUrl;
    throw new Error('图片压缩后仍然过大，请换一张图片');
  } finally {
    URL.revokeObjectURL(url);
  }
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve({ name: file.name, data: e.target.result });
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

/* 处理一个上传控件里的全部文件；出错时返回 errors，由调用方中止发布并提示 */
async function processUploads(input) {
  const kind = input.getAttribute('data-upload'); // images / files / ...
  const files = inputFilesOf(input);
  const images = [];
  const docs = [];
  const errors = [];
  for (const f of files) {
    if (isVideoLikeFile(f)) {
      errors.push(`「${f.name}」是视频，请点表单里的「选择视频」上传（5MB 以内直接发布；较长视频登录后原画质上传到云存储）`);
      continue;
    }
    if (isImageFile(f)) {
      try { images.push(await readImage(f)); }
      catch (err) { errors.push(`「${f.name}」${err.message || '图片读取失败'}`); }
    } else if (f.size > MAX_BYTES) {
      errors.push(`「${f.name}」超过 8MB，无法上传`);
    } else {
      try { docs.push(await readFileAsDataURL(f)); }
      catch (err) { errors.push(`「${f.name}」文件读取失败`); }
    }
  }
  return { kind, images, docs, errors };
}

/* 处理表单内全部上传控件 */
async function runUploads(form) {
  const images = [], docs = [], errors = [];
  for (const input of $$('input[data-upload]', form)) {
    const r = await processUploads(input);
    images.push(...r.images); docs.push(...r.docs); errors.push(...r.errors);
  }
  // 视频附件：由表单里的视频选择器提前处理并暂存，这里合并进附件列表（与图片/文件共用同一套上限）
  if (window.CS4Video && typeof CS4Video.collectForForm === 'function') {
    const vr = CS4Video.collectForForm(form);
    if (vr && vr.error) errors.push(vr.error);
    else if (vr && vr.entry) docs.push(vr.entry);
  }
  const totalErr = attachTotalError(attachCharsOf(images, docs));
  if (totalErr) errors.push(totalErr);
  return { images, docs, errors };
}

/* 附件处理失败时：在表单里留下醒目提示并中止发布，避免图片被悄悄丢掉 */
function uploadFailed(form, errors) {
  const preview = form.querySelector('.upload-preview');
  if (preview) {
    let box = preview.querySelector('.upload-error');
    if (!box) {
      box = document.createElement('div');
      box.className = 'upload-error';
      preview.appendChild(box);
    }
    box.innerHTML = '⚠️ 附件没有处理成功，这条内容还没有发布：<br>' + errors.map(esc).join('<br>');
    if (box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  toast(errors[0] || '附件处理失败，请重新选择', 'error');
}

/* ---------- 导航 ---------- */
const PAGE_TITLES = {
  dashboard: ['首页概览', '欢迎回到班务管理系统'],
  news: ['班级新闻', '班级动态与重要事项'],
  competition: ['竞赛管理', '竞赛资讯 · 言论 · 组队'],
  chat: ['日常聊天群', '匿名畅聊 · 分享日常'],
  study: ['学习交流区', '资料共享与学习互助'],
  feedback: ['班级反馈', '倾听每一位同学的声音'],
  strength: ['优势展示区', '发现彼此的闪光点'],
  life: ['生活分享区', '记录并分享每一天的生活'],
  calendar: ['日历提醒帮手', '班级重要日期 · 个人日程倒计时'],
  resume: ['简历制作', '填写信息 · 一键生成可长按保存的简历图片'],
  card: ['写贺卡', '选模板 · 写祝福 · 一键生成可长按保存的贺卡'],
  idphoto: ['证件照', '上传头像照 · 本机自动抠图换蓝底 / 红底 · 一键生成可长按保存'],
  data: ['数据备份', '导出与恢复班级数据']
};

/* ---------- 密码验证（数据备份） ---------- */
const DATA_PASSWORD = '061229';
let pwdSuccess = null;
function requestPassword(onSuccess, title, desc) {
  if (isAdmin()) { if (onSuccess) onSuccess(); return; }   // 管理员本次会话内已通过验证
  $('#pwdModalTitle').textContent = title || '请输入访问密码';
  $('#pwdDesc').textContent = desc || '数据备份为敏感功能，请输入密码后继续。';
  $('#pwdError').textContent = '';
  $('#pwdInput').value = '';
  pwdSuccess = onSuccess || null;
  $('#pwdModal').classList.add('show');
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('#pwdInput').focus(), 60);
}
function closePwdModal() {
  $('#pwdModal').classList.remove('show');
  document.body.style.overflow = '';
  pwdSuccess = null;
}
$('#pwdForm').addEventListener('submit', e => {
  e.preventDefault();
  if ($('#pwdInput').value === DATA_PASSWORD) {
    const cb = pwdSuccess;
    const firstUnlock = !isAdmin();
    closePwdModal();
    unlockAdmin();
    if (firstUnlock) toast('管理员模式已开启：可编辑或删除所有内容');
    if (cb) cb();
  } else {
    $('#pwdError').textContent = '密码错误，请重新输入';
    $('#pwdInput').select();
  }
});
$('#adminExitBtn')?.addEventListener('click', () => { lockAdmin(); toast('已退出管理员模式'); });
$('#pwdModalClose').addEventListener('click', closePwdModal);
$('#pwdModalMask').addEventListener('click', closePwdModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePwdModal(); });

/* 进入数据备份页前先验证密码 */
function goto(page) {
  if (page === 'data') {
    if (isAdmin()) { doGoto('data'); return; }   // 本次会话已解锁管理员，无需重复验证
    requestPassword(() => doGoto('data'), '访问验证', '数据备份包含全部班级数据，请输入密码后查看。');
    return;
  }
  doGoto(page);
}
function doGoto(page) {
  pauseAllVideos();
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
  $$('.nav__item').forEach(n => n.classList.toggle('active', n.getAttribute('data-page') === page));
  // 首页概览专属深紫背景、日常聊天群专属深夜极光背景、班级新闻专属秋日枫景背景、个人优势专属乘风破浪海景背景、
  // 生活分享专属米黄星空流星雨背景、日历提醒专属红色背景、简历制作专属橙色渐变背景，其他页面保持浅色
  document.body.classList.toggle('dash-purple', page === 'dashboard');
  document.body.classList.toggle('chat-ambient', page === 'chat');
  document.body.classList.toggle('news-autumn', page === 'news');
  document.body.classList.toggle('strength-voyage', page === 'strength');
  document.body.classList.toggle('life-cream', page === 'life');
  document.body.classList.toggle('calendar-red', page === 'calendar');
  document.body.classList.toggle('resume-orange', page === 'resume');
  const [t, s] = PAGE_TITLES[page] || ['', ''];
  $('#pageTitle').textContent = t;
  $('#pageSubtitle').textContent = s;
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (page === 'data') renderDataStat();
  if (page === 'dashboard') { renderDashboard(); renderHomeCalTicker(true); }
  if (page === 'chat') { renderChat(true); if (cloudClient && !cloudLocalMode) { loadChatFromCloud(); loadDmFromCloud(); } }
  if (page === 'calendar') renderCalendarPage();
  if (page === 'card' && window.CS4Card) { try { CS4Card.refresh(); } catch (e) {} }
  if (page === 'idphoto' && window.CS4IdPhoto) { try { CS4IdPhoto.refresh(); } catch (e) {} }
}

$('#nav').addEventListener('click', e => {
  const item = e.target.closest('.nav__item');
  if (!item) return;
  e.preventDefault();
  goto(item.getAttribute('data-page'));
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-goto]');
  if (el) { e.preventDefault(); goto(el.getAttribute('data-goto')); }
});
/* 统计卡片点击 / 键盘打开对应内容 */
$('#statsGrid').addEventListener('click', e => {
  const card = e.target.closest('.stat-card[data-stat]');
  if (card) openStat(card.getAttribute('data-stat'));
});
$('#statsGrid').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('.stat-card[data-stat]');
  if (card) { e.preventDefault(); openStat(card.getAttribute('data-stat')); }
});
$('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

/* ---------- 选项卡 ---------- */
$$('#compTabs .tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('#compTabs .tab').forEach(t => t.classList.remove('active'));
    $$('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    $('#tab-' + tab.getAttribute('data-tab')).classList.add('active');
  });
});

/* ---------- 发布方式切换（姓名必填联动） ---------- */
$$('select[name="identity"]').forEach(sel => {
  sel.addEventListener('change', () => {
    const form = sel.closest('form');
    const nameRow = form.querySelector('[data-name-row], #talkNameRow');
    const nameInput = nameRow && nameRow.querySelector('input');
    if (!nameRow) return;
    if (sel.value === 'anon') {
      nameRow.style.display = 'none';
      if (nameInput) nameInput.required = false;
    } else {
      nameRow.style.display = '';
      if (nameInput) nameInput.required = true;
    }
  });
});

/* ---------- 上传预览（支持真正移除文件） ---------- */
// 每个上传控件自己维护文件队列（纯 JS 数组，不依赖 DataTransfer 回写 input.files）。
// 部分手机浏览器/微信内置浏览器里 DataTransfer 不可用、或 change 事件里读不到 files，
// 因此提交时既读队列，也直接读取控件原生 files，二者合并去重，避免“选了图却没发布出去”。
const FILE_KEY_OF = f => `${f.name}|${f.size}|${f.lastModified || 0}`;
// 把控件原生 files 里还没进队列的文件补进 _queue（同时清空控件，方便重复选择同一张）
function queueNativeFiles(input) {
  if (!input) return false;
  if (!Array.isArray(input._queue)) input._queue = [];
  let native = [];
  try { native = Array.from(input.files || []); } catch (e) { native = []; }
  if (!native.length) return false;
  const seen = new Set(input._queue.map(FILE_KEY_OF));
  let added = false;
  native.forEach(f => {
    const k = FILE_KEY_OF(f);
    if (seen.has(k)) return;
    input._queue.push(f); seen.add(k); added = true;
  });
  try { input.value = ''; } catch (e) { /* ignore */ }
  return added;
}
function inputFilesOf(input) {
  if (!input) return [];
  queueNativeFiles(input);
  return (Array.isArray(input._queue) ? input._queue : []).slice();
}
/* ---------- 安卓微信内置浏览器兼容 ----------
   已知问题：<input type="file" multiple> 在部分安卓微信版本里选完图后可能不触发 change 事件，
   但控件自身通常已经拿到文件。因此保留 multiple（所有设备都可以一次选多张），
   并在点击选择后短时间轮询、以及回到页面时兜底收集控件里的文件。 */
const IS_WECHAT_ANDROID = /MicroMessenger/i.test(navigator.userAgent || '') && /Android/i.test(navigator.userAgent || '');
const HARVEST_TIMERS = new WeakMap();
function stopHarvestPolling(input) {
  const t = input && HARVEST_TIMERS.get(input);
  if (t) { clearInterval(t); HARVEST_TIMERS.delete(input); }
}
function startHarvestPolling(input) {
  if (!input) return;
  stopHarvestPolling(input);
  let tries = 0;
  const timer = setInterval(() => {
    tries++;
    if (queueNativeFiles(input)) {
      stopHarvestPolling(input);
      if (input.hasAttribute('data-edit-upload')) {
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      const form = input.closest('.form');
      if (form) renderFormPreview(form);
      toast('已读取到所选图片/文件');
      return;
    }
    if (tries >= 120) stopHarvestPolling(input); // 最多约 60 秒
  }, 500);
  HARVEST_TIMERS.set(input, timer);
}
function applyWeChatAndroidUploadFix() {
  // 确保上传控件保留 multiple，一次可以选多张图片/多个文件
  $$('input[type="file"][multiple]').forEach(input => {
    try { if (!input.hasAttribute('multiple')) input.setAttribute('multiple', ''); } catch (e) { /* ignore */ }
  });
  if (!IS_WECHAT_ANDROID) return;
  $$('input[data-upload]').forEach(input => {
    input.addEventListener('click', () => startHarvestPolling(input));
  });
  // 编辑弹窗里的图片/文件控件是动态生成的，用事件委托挂上同一套兜底
  document.addEventListener('click', e => {
    const inp = e.target && e.target.closest ? e.target.closest('input[data-edit-upload]') : null;
    if (inp) startHarvestPolling(inp);
  });
  // 聊天区的选图/选文件输入框同样做兜底：change 没触发时主动检查并补发 change
  ['#chatImageInput', '#chatFileInput'].forEach(sel => {
    const input = $(sel);
    if (!input) return;
    input.addEventListener('click', () => {
      stopHarvestPolling(input);
      let tries = 0;
      const timer = setInterval(() => {
        tries++;
        let has = false;
        try { has = !!(input.files && input.files.length); } catch (e) { /* ignore */ }
        if (has) {
          stopHarvestPolling(input);
          input.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }
        if (tries >= 120) stopHarvestPolling(input);
      }, 500);
      HARVEST_TIMERS.set(input, timer);
    });
  });
}
function harvestPendingUploads() {
  let changed = false, editChanged = false;
  $$('input[data-upload], input[data-edit-upload]').forEach(input => {
    if (queueNativeFiles(input)) {
      changed = true;
      if (input.hasAttribute('data-edit-upload')) {
        editChanged = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
      const form = input.closest('.form');
      if (form) renderFormPreview(form);
    }
  });
  if (changed && !editChanged) toast('已读取到所选图片/文件');
}
window.addEventListener('focus', () => setTimeout(harvestPendingUploads, 200));
window.addEventListener('pageshow', () => setTimeout(harvestPendingUploads, 200));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') setTimeout(harvestPendingUploads, 200);
});
function renderFormPreview(form) {
  const preview = form.querySelector('.upload-preview');
  if (!preview) return;
  if (Array.isArray(preview._urls)) {
    preview._urls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) { /* ignore */ } });
  }
  preview._urls = [];
  preview.innerHTML = '';
  let imgCount = 0, fileCount = 0;
  $$('input[data-upload]', form).forEach(input => {
    inputFilesOf(input).forEach((f, idx) => {
      const isImg = isImageFile(f);
      if (isImg) imgCount++; else fileCount++;
      const chip = document.createElement('div');
      chip.className = 'preview-chip' + (isImg ? ' preview-chip--img' : '');
      chip.innerHTML = `<span class="preview-chip__name">${isImg ? '🖼 ' : '📎 '}${esc(f.name)}</span><b title="移除">&times;</b>`;
      if (isImg) {
        // 选完图片立刻显示缩略图，用户能一眼确认图片真的添加进去了
        try {
          const u = URL.createObjectURL(f);
          preview._urls.push(u);
          const im = document.createElement('img');
          im.className = 'preview-chip__thumb';
          im.alt = '';
          im.src = u;
          chip.insertBefore(im, chip.firstChild);
        } catch (e) { /* ignore */ }
      }
      chip.querySelector('b').addEventListener('click', () => {
        const keep = inputFilesOf(input).filter((_, i) => i !== idx);
        input._queue = keep;
        try { input.value = ''; } catch (e) { /* ignore */ }
        renderFormPreview(form);
      });
      preview.appendChild(chip);
    });
  });
  if (imgCount || fileCount) {
    const tip = document.createElement('div');
    tip.className = 'upload-count';
    const parts = [];
    if (imgCount) parts.push(`${imgCount} 张图片`);
    if (fileCount) parts.push(`${fileCount} 个文件`);
    tip.textContent = `✅ 已添加 ${parts.join('、')}，点击发布时会一起上传`;
    preview.appendChild(tip);
  }
}

$$('input[data-upload]').forEach(input => {
  input._queue = [];
  input.addEventListener('change', () => {
    stopHarvestPolling(input);
    queueNativeFiles(input);
    renderFormPreview(input.closest('.form'));
  });
});

function clearPreview(id) {
  const p = $(id);
  if (!p) return;
  if (Array.isArray(p._urls)) {
    p._urls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) { /* ignore */ } });
    p._urls = [];
  }
  p.innerHTML = '';
  // 同步清空对应表单内所有上传控件的文件队列
  $$('input[data-upload]', p.closest('.form')).forEach(input => {
    input._queue = [];
    try { input.value = ''; } catch (e) { /* ignore */ }
  });
}

/* ---------- 表单：班级新闻 ---------- */
$('#newsForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布新闻'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  // 只填了标题、既没正文也没附件时再确认一次，避免“图片其实没选上却直接发出去”
  if (!f.content.value.trim() && !up.images.length && !up.docs.length) {
    const ok = confirm('没有检测到图片/文件，也没有填写正文。确定只发布标题吗？\n\n如果刚才选了图片却没显示缩略图，请点「取消」，再重新点「添加图片」选一次。');
    if (!ok) return;
  }
  DB.news.unshift({
    id: uid(),
    authorId: AUTHOR.id, authorName: AUTHOR.name,
    title: f.title.value.trim(),
    publisher: f.publisher.value.trim(),
    position: f.position.value.trim(),
    date: f.date.value,
    content: f.content.value.trim(),
    images: up.images, files: up.docs,
    likes: [], comments: [],
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#newsPreview');
    renderNews(); renderDashboard();
    const parts = [];
    if (up.images.length) parts.push(`${up.images.length} 张图片`);
    if (up.docs.length) parts.push(`${up.docs.length} 个文件`);
    toast(parts.length ? `班级新闻已发布（含 ${parts.join('、')}）` : '班级新闻已发布（未添加图片或文件）');
  }
});

/* ---------- 表单：竞赛资讯 ---------- */
$('#compForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  DB.competitions.unshift({
    id: uid(),
    authorId: AUTHOR.id, authorName: AUTHOR.name,
    title: f.title.value.trim(),
    publisher: f.publisher.value.trim(),
    date: f.date.value,
    link: f.link.value.trim(),
    content: f.content.value.trim(),
    images: up.images, files: up.docs,
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#compPreview');
    renderComp(); renderDashboard();
    toast((up.images.length || up.docs.length) ? '竞赛消息已发布（含附件）' : '竞赛消息已发布（未添加图片或文件）');
  }
});

/* ---------- 表单：言论广场 ---------- */
$('#talkForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布言论'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  const anon = f.identity.value === 'anon';
  const name = anon ? '匿名用户' : (f.name.value.trim() || '同学');
  DB.talks.unshift({ id: uid(), authorId: AUTHOR.id, authorName: AUTHOR.name, name, anon, content: f.content.value.trim(), images: up.images, files: up.docs, createdAt: Date.now() });
  if (save()) {
    resetForm(f); clearPreview('#talkPreview'); $('#talkNameRow').style.display = '';
    f.name.required = true;
    renderTalks();
    const parts = [];
    if (up.images.length) parts.push(`${up.images.length} 张图片`);
    if (up.docs.length) parts.push(`${up.docs.length} 个文件`);
    toast(parts.length ? `言论已发布（含 ${parts.join('、')}）` : '言论已发布');
  }
});

/* ---------- 表单：组队广场 ---------- */
$('#teamForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布组队消息'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  const members = f.members.value.split(/[,，\s、;；\n]+/).map(s => s.trim()).filter(Boolean);
  DB.teams.unshift({
    id: uid(),
    authorId: AUTHOR.id, authorName: AUTHOR.name,
    competition: f.competition.value.trim(),
    members,
    count: Number(f.count.value),
    date: f.date.value,
    note: f.note.value.trim(),
    images: up.images, files: up.docs,
    publisher: '同学',
    comments: [],
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#teamPreview'); renderTeams();
    const parts = [];
    if (up.images.length) parts.push(`${up.images.length} 张图片`);
    if (up.docs.length) parts.push(`${up.docs.length} 个文件`);
    toast(parts.length ? `组队消息已发布（含 ${parts.join('、')}）` : '组队消息已发布');
  }
});

/* ---------- 表单：学习交流 ---------- */
$('#studyForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const anon = f.identity.value === 'anon';
  const name = anon ? '匿名用户' : (f.name.value.trim() || '同学');
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  const imageCount = up.images.length;
  const fileCount = up.docs.length;
  DB.study.unshift({
    id: uid(), authorId: AUTHOR.id, authorName: AUTHOR.name, name, anon,
    title: f.title.value.trim(),
    content: f.content.value.trim(),
    images: up.images,
    files: up.docs,
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#studyPreview');
    const nameRow = f.querySelector('[data-name-row]'); if (nameRow) nameRow.style.display = '';
    f.name.required = true;
    renderStudy(); renderDashboard();
    const parts = [];
    if (imageCount) parts.push(`${imageCount} 张图片`);
    if (fileCount) parts.push(`${fileCount} 个文件`);
    toast(parts.length ? `学习资料已发布（含 ${parts.join('、')}）` : '学习资料已发布（未添加附件）');
  }
});

/* ---------- 表单：生活分享 ---------- */
$('#lifeForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布分享'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  // 只填了标题、既没正文也没附件时再确认一次，避免“图片其实没选上却直接发出去”
  if (!f.content.value.trim() && !up.images.length && !up.docs.length) {
    const ok = confirm('没有检测到图片/文件，也没有填写内容。确定只发布标题吗？\n\n如果刚才选了图片却没显示缩略图，请点「取消」，再重新点「添加图片」选一次。');
    if (!ok) return;
  }
  DB.life.unshift({
    id: uid(),
    authorId: AUTHOR.id, authorName: AUTHOR.name,
    title: f.title.value.trim(),
    publisher: f.publisher.value.trim(),
    date: f.date.value,
    content: f.content.value.trim(),
    images: up.images, files: up.docs,
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#lifePreview');
    renderLife(); renderDashboard();
    const parts = [];
    if (up.images.length) parts.push(`${up.images.length} 张图片`);
    if (up.docs.length) parts.push(`${up.docs.length} 个文件`);
    toast(parts.length ? `生活分享已发布（含 ${parts.join('、')}）` : '生活分享已发布（未添加图片或文件）');
  }
});

/* ---------- 日历提醒：班级提醒（管理员设置，云端同步）+ 我的提醒（个人，仅存本机） ---------- */
// 隐私约定：MY_CALENDAR 只写入本机 localStorage，不放进 DB、不上传云端 class_items、不进导出备份，管理员面板只能读写 DB.calendar（班级提醒）
const MY_CAL_KEY = 'cs4_calendar_mine_v1';
function loadMyCalendar() {
  try {
    const arr = JSON.parse(localStorage.getItem(MY_CAL_KEY) || '[]');
    return Array.isArray(arr) ? arr.filter(x => x && x.id && x.date) : [];
  } catch (e) { return []; }
}
let MY_CALENDAR = loadMyCalendar();
function saveMyCalendar() {
  try { localStorage.setItem(MY_CAL_KEY, JSON.stringify(MY_CALENDAR)); }
  catch (e) { toast('本机存储空间不足，我的提醒未能保存', 'error'); }
}
const CAL_WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const CAL_STATE = (() => {
  const d = new Date();
  return { y: d.getFullYear(), m: d.getMonth(), selected: nowDate() };
})();

function calDateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function calDateParts(dateStr) {
  const p = String(dateStr || '').split('-').map(Number);
  if (p.length !== 3 || !p[0] || !p[1] || !p[2]) return null;
  return { y: p[0], m: p[1], d: p[2] };
}
function calDateLabel(dateStr) {
  const p = calDateParts(dateStr);
  return p ? `${p.y}年${p.m}月${p.d}日` : String(dateStr || '');
}
function calShortDate(dateStr) {
  const p = calDateParts(dateStr);
  return p ? `${p.m}月${p.d}日` : String(dateStr || '');
}
function calWeekdayLabel(dateStr) {
  const p = calDateParts(dateStr);
  if (!p) return '';
  return '周' + CAL_WEEK[new Date(p.y, p.m - 1, p.d).getDay()];
}
// 目标日期与今天相差的天数：0 就是今天，>0 还有几天，<0 已过几天
function calDayDiff(dateStr) {
  const p = calDateParts(dateStr);
  if (!p) return null;
  const target = new Date(p.y, p.m - 1, p.d);
  const now = new Date();
  const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today0.getTime()) / 86400000);
}
// 倒计时排序：今天和未来的按日期从近到远；已过去的按刚过去的在前，排在后面
function calOrderKey(dateStr) {
  const d = calDayDiff(dateStr);
  if (d === null) return Number.MAX_SAFE_INTEGER;
  return d >= 0 ? d : 100000 - d;
}
function calOrdered(list) {
  return (list || []).slice().sort((a, b) =>
    (calOrderKey(a.date) - calOrderKey(b.date)) || ((a.createdAt || 0) - (b.createdAt || 0)));
}
function calClassOf(dateStr) {
  return (DB.calendar || []).filter(x => x && x.date === dateStr)
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}
function calMineOf(dateStr) {
  return MY_CALENDAR.filter(x => x && x.date === dateStr)
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

/* 日历网格：有提醒的日期显示小圆点，今天高亮，点击日期弹出当天事务详情 */
function renderCalGrid() {
  const grid = $('#calGrid');
  if (!grid) return;
  const { y, m, selected } = CAL_STATE;
  const titleEl = $('#calTitle');
  if (titleEl) titleEl.textContent = `${y}年${m + 1}月`;
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = nowDate();
  // 先按日期归类，避免每个格子重复扫描
  const classByDate = {}, mineByDate = {};
  (DB.calendar || []).forEach(x => { if (x && x.date) (classByDate[x.date] = classByDate[x.date] || []).push(x); });
  MY_CALENDAR.forEach(x => { if (x && x.date) (mineByDate[x.date] = mineByDate[x.date] || []).push(x); });

  let html = '';
  for (let i = 0; i < firstDay; i++) html += '<div class="cal-cell cal-cell--blank" aria-hidden="true"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = calDateStr(y, m, d);
    const clsN = (classByDate[ds] || []).length;
    const mineN = (mineByDate[ds] || []).length;
    const has = clsN + mineN > 0;
    const week = new Date(y, m, d).getDay();
    const classes = ['cal-cell'];
    if (has) classes.push('cal-cell--has');
    if (ds === today) classes.push('is-today');
    if (ds === selected) classes.push('is-selected');
    if (week === 0 || week === 6) classes.push('is-weekend');
    const dots = (clsN ? '<i class="cal-dot cal-dot--class"></i>' : '') + (mineN ? '<i class="cal-dot cal-dot--mine"></i>' : '');
    const label = `${m + 1}月${d}日${has ? `，有 ${clsN + mineN} 项提醒` : ''}`;
    html += `<button type="button" class="${classes.join(' ')}" data-cal-date="${ds}" aria-label="${label}">
      <span class="cal-cell__num">${d}</span>
      <span class="cal-cell__dots">${dots}</span>
    </button>`;
  }
  grid.innerHTML = html;
}

function calCdItemHTML(it) {
  const d = calDayDiff(it.date);
  const today = d === 0;
  const past = d !== null && d < 0;
  const cls = ['cal-cd-item'];
  if (today) cls.push('cal-cd-item--today');
  if (past) cls.push('cal-cd-item--past');
  // 5 天之内（含第 5 天）到期的倒计时卡片标红提示
  if (d !== null && d >= 0 && d <= 5) cls.push('cal-cd-item--soon');
  let daysHtml;
  if (d === null) daysHtml = '';
  else if (today) daysHtml = '<div class="cal-cd-days cal-cd-days--today"><b>今天</b><span>就是今天</span></div>';
  else if (past) daysHtml = `<div class="cal-cd-days"><b>${-d}</b><span>天前</span></div>`;
  else daysHtml = `<div class="cal-cd-days"><b>${d}</b><span>天后</span></div>`;
  const note = it.note ? ` · ${esc(it.note.slice(0, 36))}${it.note.length > 36 ? '…' : ''}` : '';
  return `
    <div class="${cls.join(' ')}">
      <div class="cal-cd-main">
        <div class="cal-cd-title">${today ? '🔔 ' : ''}${esc(it.title)}</div>
        <div class="cal-cd-meta">${calDateLabel(it.date)} · ${calWeekdayLabel(it.date)}${note}</div>
      </div>
      ${daysHtml}
    </div>`;
}

// 倒计时面板：班级提醒（管理员设置）在上，我的提醒（个人）在下
function renderCalCountdowns() {
  const clsBox = $('#calClassCountdown');
  const myBox = $('#calMyCountdown');
  // 倒计时只提示今天及未来的提醒；已过去的日期事务不再提示（仍可在下方列表、日历格子和弹窗中查看）
  const upcoming = list => calOrdered((list || []).filter(x => {
    const d = calDayDiff(x && x.date);
    return d !== null && d >= 0;
  }));
  if (clsBox) {
    const all = DB.calendar || [];
    const list = upcoming(all);
    clsBox.innerHTML = list.length
      ? list.map(calCdItemHTML).join('')
      : `<div class="cal-cd-empty">${all.length ? '暂无即将到来的班级提醒（已过去的请到下方列表查看）' : '管理员暂未设置班级提醒'}</div>`;
  }
  if (myBox) {
    const list = upcoming(MY_CALENDAR);
    myBox.innerHTML = list.length
      ? list.map(calCdItemHTML).join('')
      : `<div class="cal-cd-empty">${MY_CALENDAR.length ? '暂无即将到来的提醒（已过去的请到下方列表查看）' : '你还没有设置个人提醒，可在下方添加'}</div>`;
  }
}

// 今天有提醒时：在页面顶部醒目提示（日期一到就提醒）
function renderCalTodayBanner() {
  const box = $('#calTodayBanner');
  if (!box) return;
  const today = nowDate();
  const cls = calClassOf(today);
  const mine = calMineOf(today);
  if (!cls.length && !mine.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  const parts = [];
  if (cls.length) parts.push(`<b>班级提醒：</b>${cls.map(x => `「${esc(x.title)}」`).join('、')}`);
  if (mine.length) parts.push(`<b>我的提醒：</b>${mine.map(x => `「${esc(x.title)}」`).join('、')}`);
  box.innerHTML = `<span class="cal-today-banner__bell">🔔</span>
    <div class="cal-today-banner__text">
      <b>今天是 ${calDateLabel(today)}（${calWeekdayLabel(today)}）</b>
      <span>${parts.join('　')}</span>
    </div>`;
}

function calRowHTML(it, kind) {
  const d = calDayDiff(it.date);
  const status = d === null ? '' : (d === 0 ? '就是今天' : (d > 0 ? `还有 ${d} 天` : `已过 ${-d} 天`));
  const delAttr = kind === 'class' ? `data-cal-del-class="${esc(it.id)}"` : `data-cal-del-mine="${esc(it.id)}"`;
  return `
    <div class="cal-row">
      <div class="cal-row__main">
        <div class="cal-row__title">${esc(it.title)}${status ? ` <span class="cal-row__status${d === 0 ? ' is-today' : ''}">${status}</span>` : ''}</div>
        <div class="cal-row__meta">📅 ${calDateLabel(it.date)}（${calWeekdayLabel(it.date)}）${it.note ? ' · ' + esc(it.note) : ''}</div>
      </div>
      <button type="button" class="item__del" ${delAttr}>删除</button>
    </div>`;
}

function renderCalMineList() {
  const box = $('#calMineList');
  const cnt = $('#calMineCount');
  if (cnt) cnt.textContent = MY_CALENDAR.length;
  if (!box) return;
  const list = calOrdered(MY_CALENDAR);
  box.innerHTML = list.length ? list.map(it => calRowHTML(it, 'mine')).join('') : '<div class="cal-row-empty">暂无个人提醒</div>';
}

function renderCalAdmin() {
  const locked = $('#calAdminLocked');
  const panel = $('#calAdminPanel');
  if (locked) locked.hidden = isAdmin();
  if (panel) panel.hidden = !isAdmin();
  const box = $('#calClassList');
  if (!box) return;
  const list = calOrdered(DB.calendar || []);
  box.innerHTML = list.length ? list.map(it => calRowHTML(it, 'class')).join('') : '<div class="cal-row-empty">还没有设置班级提醒</div>';
}

/* 点击日期弹窗：查看当天事务的具体内容 */
let calModalDate = '';
function calDayItemHTML(it, kind, dayDiff) {
  const status = dayDiff === null ? '' : (dayDiff === 0 ? '就是今天' : (dayDiff > 0 ? `还有 ${dayDiff} 天` : `已过 ${-dayDiff} 天`));
  return `
    <div class="cal-day-item cal-day-item--${kind}">
      <div class="cal-day-item__head">
        <span class="cal-day-item__badge">${kind === 'class' ? '班级提醒' : '我的提醒'}</span>
        <span class="cal-day-item__title">${esc(it.title)}</span>
      </div>
      ${it.note ? `<div class="cal-day-item__note">${esc(it.note)}</div>` : ''}
      <div class="cal-day-item__meta">📅 ${calDateLabel(it.date)}（${calWeekdayLabel(it.date)}）${status ? ' · ' + status : ''}</div>
    </div>`;
}
function openCalDayModal(dateStr) {
  const modal = $('#calDayModal');
  const title = $('#calDayModalTitle');
  const body = $('#calDayModalBody');
  if (!modal || !title || !body || !dateStr) return;
  calModalDate = dateStr;
  CAL_STATE.selected = dateStr;
  title.textContent = `${calDateLabel(dateStr)} · ${calWeekdayLabel(dateStr)}`;
  const d = calDayDiff(dateStr);
  const cls = calClassOf(dateStr);
  const mine = calMineOf(dateStr);
  const statusText = d === null ? '' : (d === 0 ? '🔔 就是今天' : (d > 0 ? `距离今天还有 ${d} 天` : `已经过去 ${-d} 天`));
  let html = statusText ? `<div class="cal-day-status${d === 0 ? ' is-today' : ''}">${statusText}</div>` : '';
  if (!cls.length && !mine.length) {
    html += '<div class="cal-day-empty">这一天暂无提醒事务<br><span>可以关闭后在下方「我的日历提醒」中添加</span></div>';
  } else {
    html += '<div class="cal-day-list">';
    cls.forEach(it => { html += calDayItemHTML(it, 'class', d); });
    mine.forEach(it => { html += calDayItemHTML(it, 'mine', d); });
    html += '</div>';
  }
  body.innerHTML = html;
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
  renderCalGrid();
}
function closeCalDayModal() {
  const modal = $('#calDayModal');
  if (!modal) return;
  modal.classList.remove('show');
  document.body.style.overflow = '';
}

function renderCalendarPage() {
  renderCalGrid();
  renderCalCountdowns();
  renderCalTodayBanner();
  renderCalMineList();
  renderCalAdmin();
  renderHomeCalTicker();
}

/* 首页顶部日历提醒浮窗：只推送未来 15 天内的提醒（班级 + 我的），从右往左滚动显示实时倒计时；
   当天到期的提醒以醒目动态浮窗提示；15 天内没有提醒时，推送每日励志寄语（面向大学生） */
const CAL_TICKER_DAYS = 15;
const CAL_QUOTES = [
  '别在最该奋斗的年纪，选择了安逸。',
  '你现在的努力，是为了以后有更多的选择。',
  '星光不问赶路人，时光不负有心人。',
  '每一个不曾起舞的日子，都是对生命的辜负。—— 尼采',
  '与其临渊羡鱼，不如退而结网。',
  '你只管努力，剩下的交给时间。',
  '道阻且长，行则将至；行而不辍，未来可期。',
  '图书馆的灯，会记住你每一次认真。',
  '种一棵树最好的时间是十年前，其次是现在。',
  '将来的你，一定会感谢现在拼命努力的自己。',
  '学如逆水行舟，不进则退。',
  '天行健，君子以自强不息。',
  '所有的惊艳，都来自长久的努力；所有的幸运，都源自不懈的坚持。',
  '愿你在最好的年华里，不辜负最好的自己。',
  '今天的你多学一点，明天的你就多一份底气。',
  '路虽远，行则将至；事虽难，做则必成。',
  '保持热爱，奔赴山海。',
  '别让未来的你，讨厌现在不努力的自己。',
  '天赋决定上限，努力决定下限，而努力的人从不设限。',
  '有志者事竟成，破釜沉舟，百二秦关终属楚。',
  '越努力，越幸运。',
  '只要方向是对的，就不怕路远。',
  '青春由磨砺而出彩，人生因奋斗而升华。',
  '读书，是为了成为一个有温度、懂情趣、会思考的人。',
  '海阔凭鱼跃，天高任鸟飞。',
  '自律给我自由，坚持给我底气。',
  '别把最好的时光，浪费在无谓的等待与犹豫不决中。',
  '哪怕走得慢，也绝不后退。',
  '每天进步一点点，四年后就是另一个自己。',
  '书山有路勤为径，学海无涯苦作舟。'
];
function calDayNumber() {
  const d = new Date();
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
}
// 每天按日期做种子随机挑 8 条寄语，同一天内保持不变，第二天自动换一批
function calQuotesOfToday() {
  let s = calDayNumber() % 2147483647;
  if (s <= 0) s += 2147483646;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const arr = CAL_QUOTES.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, 8);
}
function calTickerList() {
  const items = [];
  (DB.calendar || []).forEach(x => {
    const d = calDayDiff(x && x.date);
    if (x && d !== null && d >= 0 && d <= CAL_TICKER_DAYS) items.push({ kind: 'class', id: x.id, title: x.title, date: x.date, d });
  });
  MY_CALENDAR.forEach(x => {
    const d = calDayDiff(x && x.date);
    if (x && d !== null && d >= 0 && d <= CAL_TICKER_DAYS) items.push({ kind: 'mine', id: x.id, title: x.title, date: x.date, d });
  });
  items.sort((a, b) => (a.d - b.d) || (a.kind === b.kind ? 0 : (a.kind === 'class' ? -1 : 1)));
  return items;
}
function tickerItemHTML(it) {
  const badge = it.kind === 'class'
    ? '<span class="cal-ticker__badge cal-ticker__badge--class">班级</span>'
    : '<span class="cal-ticker__badge cal-ticker__badge--mine">我的</span>';
  if (it.d === 0) {
    return `<span class="cal-ticker__item">${badge}<span class="cal-ticker__text cal-ticker__text--today">🎉 今天（${calShortDate(it.date)} ${calWeekdayLabel(it.date)}）就是「${esc(it.title)}」！倒计时 0 天</span></span>`;
  }
  return `<span class="cal-ticker__item">${badge}<span class="cal-ticker__text">「${esc(it.title)}」<b>还有 ${it.d} 天</b><em>${calShortDate(it.date)} ${calWeekdayLabel(it.date)}</em></span></span>`;
}
function renderHomeCalTicker(force) {
  const box = $('#calTicker');
  const track = $('#calTickerTrack');
  if (!box || !track) return;
  const items = calTickerList();
  const hasToday = items.some(it => it.d === 0);
  const quotes = items.length ? [] : calQuotesOfToday();
  const mode = items.length ? (hasToday ? 'today' : 'normal') : 'quote';
  const sig = items.length
    ? items.map(it => `${it.kind}:${it.id}:${it.date}:${it.d}:${it.title}`).join('|')
    : `quote:${calDayNumber()}:${quotes.length}`;
  if (!force && !box.hidden && box.dataset.sig === sig && box.dataset.mode === mode) return; // 内容未变时不重绘，滚动动画保持连续
  box.hidden = false;
  box.dataset.sig = sig;
  box.dataset.mode = mode;
  box.classList.toggle('cal-ticker--today', mode === 'today');
  box.classList.toggle('cal-ticker--quote', mode === 'quote');
  const label = $('#calTickerLabel');
  if (label) {
    label.innerHTML = mode === 'today'
      ? '<span class="cal-ticker__bell">🎉</span> 今日提醒'
      : (mode === 'quote' ? '<span class="cal-ticker__bell">✨</span> 每日寄语' : '<span class="cal-ticker__bell">🔔</span> 日历提醒');
  }
  const sep = '<span class="cal-ticker__sep" aria-hidden="true">✦</span>';
  const inner = mode === 'quote'
    ? quotes.map(q => `<span class="cal-ticker__item"><span class="cal-ticker__quote">✨ ${esc(q)}</span></span>`).join(sep)
    : items.map(tickerItemHTML).join(sep);
  track.innerHTML = `<div class="cal-ticker__group">${inner}</div><div class="cal-ticker__group" aria-hidden="true"></div>`;
  const first = track.children[0];
  const second = track.children[1];
  const vpW = Math.max((track.parentElement && track.parentElement.clientWidth) || 0, 0);
  // 内容不足一屏时重复铺满，避免滚动时出现大片空白（浮窗所在页面不可见时先不铺，等切回首页强制重绘）
  if (vpW > 0) {
    let guard = 0;
    while (first.scrollWidth < vpW && guard < 10) {
      first.insertAdjacentHTML('beforeend', sep + inner);
      guard++;
    }
  }
  second.innerHTML = first.innerHTML;
  const w = first.offsetWidth || 600;
  const dur = Math.max(12, Math.min(85, w / 65));
  track.style.setProperty('--cal-marquee-dur', dur.toFixed(1) + 's');
  track.style.animation = 'none';
  void track.offsetWidth; // 强制重排，确保动画从头开始
  track.style.animation = '';
}
// 窗口尺寸变化后重新铺满浮窗内容（防抖）
let calTickerResizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(calTickerResizeTimer);
  calTickerResizeTimer = setTimeout(() => renderHomeCalTicker(true), 300);
});
// 从后台回到页面时立即刷新：跨天后及时撤下已过期（过去日期）的提醒，只保留今天和未来的提醒
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  renderHomeCalTicker();
  renderCalCountdowns();
  renderCalTodayBanner();
});

function calShiftMonth(delta) {
  let y = CAL_STATE.y, m = CAL_STATE.m + delta;
  if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
  CAL_STATE.y = y; CAL_STATE.m = m; CAL_STATE.selected = '';
  renderCalGrid();
}

// 当天有提醒时，每次打开页面（每种提醒类型）提示一次
function maybeNotifyTodayReminders() {
  const today = nowDate();
  const cls = calClassOf(today);
  const mine = calMineOf(today);
  if (!cls.length && !mine.length) return;
  const key = 'cs4_cal_notified_' + today;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { /* ignore */ }
  const parts = [];
  if (cls.length) parts.push(`班级提醒「${cls[0].title}」${cls.length > 1 ? `等 ${cls.length} 项` : ''}`);
  if (mine.length) parts.push(`你的提醒「${mine[0].title}」${mine.length > 1 ? `等 ${mine.length} 项` : ''}`);
  setTimeout(() => toast(`🔔 今天（${calShortDate(today)}）有${parts.join('，')}`), 1200);
}

/* 日历提醒交互绑定 */
$('#calGrid')?.addEventListener('click', e => {
  const cell = e.target.closest('[data-cal-date]');
  if (cell) openCalDayModal(cell.getAttribute('data-cal-date'));
});
$('#calPrev')?.addEventListener('click', () => calShiftMonth(-1));
$('#calNext')?.addEventListener('click', () => calShiftMonth(1));
$('#calTodayBtn')?.addEventListener('click', () => {
  const d = new Date();
  CAL_STATE.y = d.getFullYear(); CAL_STATE.m = d.getMonth(); CAL_STATE.selected = nowDate();
  renderCalGrid();
});
$('#calDayModalClose')?.addEventListener('click', closeCalDayModal);
$('#calDayModalMask')?.addEventListener('click', closeCalDayModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCalDayModal(); });

$('#calAdminUnlock')?.addEventListener('click', () => {
  requestPassword(() => {
    renderCalendarPage();
    toast('管理员模式已开启，可以设置班级提醒了');
    setTimeout(() => {
      const target = $('#calAdminPanel');
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  }, '管理员验证', '设置和删除班级提醒需要验证管理员密码。');
});

// 管理员发布班级提醒（云端同步，所有人可见）
$('#calendarClassForm')?.addEventListener('submit', e => {
  e.preventDefault();
  if (!isAdmin()) { toast('只有管理员可以设置班级提醒', 'error'); return; }
  const f = e.target;
  const title = f.title.value.trim();
  const date = f.date.value;
  if (!title) { toast('请填写事务内容', 'error'); return; }
  if (!date) { toast('请选择提醒日期', 'error'); return; }
  DB.calendar = DB.calendar || [];
  DB.calendar.unshift({
    id: uid(), authorId: AUTHOR.id, authorName: '管理员',
    title, date, note: f.note.value.trim(), createdAt: Date.now()
  });
  if (save()) {
    f.reset();
    f.date.value = nowDate();
    renderCalendarPage();
    renderDashboard();
    const d = calDayDiff(date);
    toast(d === 0 ? '班级提醒已发布：就是今天！' : (d > 0 ? `班级提醒已发布（还有 ${d} 天）` : '班级提醒已发布'));
  }
});

// 个人添加自己的日历提醒（保存在本机）
$('#calendarMineForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const title = f.title.value.trim();
  const date = f.date.value;
  if (!title) { toast('请填写事务内容', 'error'); return; }
  if (!date) { toast('请选择提醒日期', 'error'); return; }
  MY_CALENDAR.unshift({
    id: uid(), title, date, note: f.note.value.trim(), createdAt: Date.now()
  });
  saveMyCalendar();
  f.reset();
  f.date.value = nowDate();
  renderCalendarPage();
  renderDashboard();
  const d = calDayDiff(date);
  toast(d === 0 ? '我的提醒已添加：就是今天！' : (d > 0 ? `我的提醒已添加（还有 ${d} 天）` : '我的提醒已添加'));
});

// 删除班级提醒（仅管理员）/ 删除我的提醒（本机）
document.addEventListener('click', e => {
  const bClass = e.target.closest('[data-cal-del-class]');
  if (bClass) {
    if (!isAdmin()) { toast('只有管理员可以删除班级提醒', 'error'); return; }
    const id = bClass.getAttribute('data-cal-del-class');
    const it = (DB.calendar || []).find(x => x.id === id);
    if (!it) return;
    if (!confirm(`确定删除班级提醒「${it.title}」吗？删除后所有同学都将看不到这条提醒。`)) return;
    DB.calendar = DB.calendar.filter(x => x.id !== id);
    if (save()) { renderCalendarPage(); renderDashboard(); toast('已删除班级提醒'); }
    return;
  }
  const bMine = e.target.closest('[data-cal-del-mine]');
  if (bMine) {
    const id = bMine.getAttribute('data-cal-del-mine');
    const it = MY_CALENDAR.find(x => x.id === id);
    if (!it) return;
    if (!confirm(`确定删除提醒「${it.title}」吗？`)) return;
    MY_CALENDAR = MY_CALENDAR.filter(x => x.id !== id);
    saveMyCalendar();
    renderCalendarPage();
    renderDashboard();
    toast('已删除提醒');
  }
});

/* ---------- 表单：班级反馈 ---------- */
$('#feedbackForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '提交反馈'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  const anon = f.identity.value === 'anon';
  const name = anon ? '匿名用户' : (f.name.value.trim() || '同学');
  DB.feedback.unshift({
    id: uid(), authorId: AUTHOR.id, authorName: AUTHOR.name, name, anon,
    type: f.type.value,
    content: f.content.value.trim(),
    images: up.images, files: up.docs,
    likes: [], comments: [],
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#feedbackPreview');
    const nameRow = f.querySelector('[data-name-row]'); if (nameRow) nameRow.style.display = '';
    f.name.required = true;
    renderFeedback();
    const parts = [];
    if (up.images.length) parts.push(`${up.images.length} 张图片`);
    if (up.docs.length) parts.push(`${up.docs.length} 个文件`);
    toast(parts.length ? `反馈已提交（含 ${parts.join('、')}）` : '反馈已提交');
  }
});

/* ---------- 表单：优势展示 ---------- */
$('#strengthForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('button[type="submit"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.dataset.idleLabel = btn.textContent; btn.textContent = '处理图片中…'; }
  let up;
  try { up = await runUploads(f); } finally { if (btn) { btn.disabled = false; btn.textContent = btn.dataset.idleLabel || '发布展示'; } }
  if (up.errors.length) { uploadFailed(f, up.errors); return; }
  const anon = f.identity.value === 'anon';
  const name = anon ? '匿名用户' : (f.name.value.trim() || '同学');
  DB.strengths.unshift({
    id: uid(), authorId: AUTHOR.id, authorName: AUTHOR.name, name, anon,
    title: f.title.value.trim(),
    content: f.content.value.trim(),
    images: up.images, files: up.docs,
    createdAt: Date.now()
  });
  if (save()) {
    resetForm(f); clearPreview('#strengthPreview');
    const nameRow = f.querySelector('[data-name-row]'); if (nameRow) nameRow.style.display = '';
    f.name.required = true;
    renderStrength();
    const parts = [];
    if (up.images.length) parts.push(`${up.images.length} 张图片`);
    if (up.docs.length) parts.push(`${up.docs.length} 个文件`);
    toast(parts.length ? `优势展示已发布（含 ${parts.join('、')}）` : '优势展示已发布');
  }
});

/* ---------- 删除（仅本人内容） ---------- */
function deleteItem(store, id, renderFn) {
  const item = (DB[store] || []).find(x => x.id === id);
  if (!canManage(item)) { toast('无权删除这条内容', 'error'); return; }
  if (!confirm('确定要删除这条内容吗？此操作不可恢复。')) return;
  const oldCloudPaths = cloudVideoPathsOf(item && item.files);
  DB[store] = DB[store].filter(x => x.id !== id);
  if (save()) { deleteCloudVideosQuiet(oldCloudPaths); renderFn(); renderDashboard(); toast('已删除'); }
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-del]');
  if (!btn) return;
  e.stopPropagation();
  const { store, id } = btn.dataset;
  const map = {
    news: renderNews, competitions: renderComp, talks: renderTalks,
    teams: renderTeams, study: renderStudy, feedback: renderFeedback, strengths: renderStrength, life: renderLife
  };
  deleteItem(store, id, map[store]);
});

/* ---------- 编辑弹窗（仅本人内容） ---------- */
// 每种内容可编辑的字段定义：key -> {label, type}
const EDIT_FIELDS = {
  news: { title: '编辑新闻', media: true, render: [
    ['title', '新闻标题', 'text'], ['publisher', '发布者', 'text'],
    ['position', '发布者职位', 'text'], ['date', '发布时间', 'date'], ['content', '新闻内容', 'textarea']
  ]},
  competitions: { title: '编辑竞赛消息', media: true, render: [
    ['title', '竞赛名称', 'text'], ['publisher', '发布者', 'text'],
    ['date', '发布时间', 'date'], ['link', '竞赛官网链接', 'url'], ['content', '竞赛简介', 'textarea']
  ]},
  talks: { title: '编辑言论', media: true, render: [
    ['content', '言论内容', 'textarea']
  ]},
  teams: { title: '编辑组队消息', media: true, render: [
    ['competition', '竞赛名称', 'text'], ['membersText', '全队成员姓名（逗号分隔）', 'text'],
    ['count', '组队人数', 'number'], ['date', '组队时间', 'date'], ['note', '备注', 'text']
  ]},
  study: { title: '编辑学习资料', media: true, render: [
    ['title', '资料标题', 'text'], ['content', '内容说明', 'textarea']
  ]},
  feedback: { title: '编辑班级反馈', media: true, render: [
    ['type', '反馈类型', 'text'], ['content', '反馈内容', 'textarea']
  ]},
  strengths: { title: '编辑优势展示', media: true, render: [
    ['title', '优势标题', 'text'], ['content', '详细说明', 'textarea']
  ]},
  life: { title: '编辑生活分享', media: true, render: [
    ['title', '分享标题', 'text'], ['publisher', '发布者', 'text'],
    ['date', '分享日期', 'date'], ['content', '分享内容', 'textarea']
  ]}
};
let editing = null; // { store, id, busy, media: { images, files } }

function fieldHTML(def, item) {
  const [key, label, type] = def;
  let value = item[key];
  if (key === 'membersText') value = (item.members || []).join('，');
  const v = esc(value ?? '');
  if (type === 'textarea') {
    return `<label class="field"><span>${label}</span><textarea name="${key}" rows="5">${v}</textarea></label>`;
  }
  return `<label class="field"><span>${label}</span><input type="${type}" name="${key}" value="${v}" ${type === 'number' ? 'min="1"' : ''} /></label>`;
}

/* 编辑弹窗里的图片 / 文件管理：可逐张删除、继续添加、点图片放大；保存后与云端同步。
   所有带「编辑」按钮的板块都可以编辑图片；新闻/竞赛/资料/生活分享还可管理附件文件，
   新闻与生活分享的第一张图片同时作为卡片封面。 */
const EDIT_MEDIA_STORES = {
  news: { files: 1, cover: 1 }, competitions: { files: 1 }, study: { files: 1 }, life: { files: 1, cover: 1 },
  talks: {}, teams: {}, feedback: {}, strengths: {}
};

function editMediaOf(store, item) {
  const images = (Array.isArray(item.images) ? item.images : []).filter(Boolean).slice();
  let files = (Array.isArray(item.files) ? item.files : []).filter(Boolean).slice();
  if (store === 'study') {
    // 旧资料里图片混在 files 中：编辑时自动拆出来放进图片区，保存后数据更规整
    const docs = [];
    files.forEach(f => {
      if (isImageRef(f)) { const u = fileInfoOf(f).url; if (u) images.push(u); }
      else docs.push(f);
    });
    files = docs;
  }
  return { images, files };
}

function editMediaHTML(store) {
  if (!editing || !editing.media) return '';
  const { images, files } = editing.media;
  const cfg = EDIT_MEDIA_STORES[store] || {};
  const isStudy = store === 'study';
  const imgTitle = isStudy ? '资料图片' : '图片';
  const fileTitle = isStudy ? '资料文件' : '附件文件';
  const busyCls = editing.busy ? ' is-busy' : '';
  const coverNote = cfg.cover ? '点图片可放大 · 第一张作为封面' : '点图片可放大 · 可左右滑动切换';
  const thumbs = images.map((src, i) => `
      <div class="edit-media__thumb">
        <img src="${esc(src)}" data-lightbox="${esc(src)}" alt="图片 ${i + 1}" draggable="false" />
        <button type="button" class="edit-media__x" data-media-del="images" data-media-idx="${i}" aria-label="删除第 ${i + 1} 张图片" title="删除这张图片">×</button>
        ${cfg.cover && i === 0 ? '<span class="edit-media__cover">封面</span>' : ''}
      </div>`).join('');
  const filesHtml = files.map((f, i) => {
    const info = fileInfoOf(f);
    const isVid = isVideoRef(f);
    return `
      <div class="edit-media__file">
        <span class="edit-media__fname" title="${esc(info.name)}">${isVid ? (f.cloud ? '☁' : '🎬') : '📎'} ${esc(info.name)}</span>
        <button type="button" class="edit-media__fdel" data-media-del="files" data-media-idx="${i}" title="移除这个文件">移除</button>
      </div>`;
  }).join('');
  return `
    <div class="edit-media" data-edit-media="images">
      <div class="edit-media__head"><span>${imgTitle}（${images.length} 张）</span><small>${coverNote}</small></div>
      <div class="edit-media__grid" data-gallery="edit-images">${thumbs || '<div class="edit-media__empty">还没有图片，点下方「添加图片」上传</div>'}</div>
      <label class="edit-media__add${busyCls}"><span>＋ 添加图片</span><input type="file" accept="image/*" multiple data-edit-upload="images" aria-label="添加图片" /></label>
    </div>
    ${cfg.files ? `
    <div class="edit-media" data-edit-media="files">
      <div class="edit-media__head"><span>${fileTitle}（${files.length} 个）</span><small>图片请点上方「添加图片」</small></div>
      ${filesHtml ? `<div class="edit-media__files">${filesHtml}</div>` : '<div class="edit-media__empty">还没有文件</div>'}
      <label class="edit-media__add${busyCls}"><span>＋ 添加文件</span><input type="file" multiple data-edit-upload="files" aria-label="添加文件" /></label>
      ${editing.busy ? '<div class="edit-media__busy">正在处理所选图片/文件，请稍候…</div>' : ''}
    </div>` : (editing.busy ? '<div class="edit-media__busy">正在处理所选图片，请稍候…</div>' : '')}`;
}

function renderEditMedia() {
  const wrap = $('#editMediaWrap');
  if (!wrap || !editing) return;
  wrap.innerHTML = editMediaHTML(editing.store);
  if (window.CS4Video && typeof CS4Video.mountEditPicker === 'function') CS4Video.mountEditPicker(editing);
}

async function handleEditMediaPick(input) {
  const cur = editing;
  if (!cur || !cur.media) return;
  const picked = inputFilesOf(input);
  if (!picked.length) return;
  cur.busy = true;
  renderEditMedia();
  const errors = [];
  const newImages = [], newDocs = [];
  for (const f of picked) {
    if (isVideoLikeFile(f)) {
      errors.push(`「${f.name}」是视频，请用编辑框底部的「视频」一栏添加或更换`);
      continue;
    }
    if (isImageFile(f)) {
      try { newImages.push(await readImage(f)); }
      catch (err) { errors.push(`「${f.name}」${err.message || '图片读取失败'}`); }
    } else if (f.size > MAX_BYTES) {
      errors.push(`「${f.name}」超过 8MB，无法上传`);
    } else {
      try { newDocs.push(await readFileAsDataURL(f)); }
      catch (err) { errors.push(`「${f.name}」文件读取失败`); }
    }
  }
  input._queue = [];
  if (errors.length) toast(errors[0], 'error');
  if (editing !== cur) return;   // 处理期间弹窗被关闭或切换，不再写回
  cur.media.images.push(...newImages);
  cur.media.files.push(...newDocs);
  cur.busy = false;
  renderEditMedia();
  if (!errors.length) {
    const parts = [];
    if (newImages.length) parts.push(`${newImages.length} 张图片`);
    if (newDocs.length) parts.push(`${newDocs.length} 个文件`);
    if (parts.length) toast(`已添加 ${parts.join('、')}，点「保存修改」后生效`);
  }
}

function openEditModal(store, id) {
  const item = (DB[store] || []).find(x => x.id === id);
  if (!canManage(item)) { toast('无权修改这条内容', 'error'); return; }
  const cfg = EDIT_FIELDS[store];
  if (!cfg) return;
  editing = { store, id, busy: false, media: (cfg.media && EDIT_MEDIA_STORES[store]) ? editMediaOf(store, item) : null };
  $('#editModalTitle').textContent = cfg.title;
  $('#editModalBody').innerHTML = cfg.render.map(def => fieldHTML(def, item)).join('') +
    (editing.media ? `<div id="editMediaWrap">${editMediaHTML(store)}</div>` : '');
  $('#editModal').classList.add('show');
  document.body.style.overflow = 'hidden';
  if (window.CS4Video && typeof CS4Video.mountEditPicker === 'function') CS4Video.mountEditPicker(editing);
}
function closeEditModal() {
  // 取消编辑时：本次刚上传、还没保存的云端视频直接清理掉（保存成功时 _keepNew 为 true）
  if (editing && !editing._keepNew && Array.isArray(editing._newCloudPaths) && editing._newCloudPaths.length) {
    deleteCloudVideosQuiet(editing._newCloudPaths.slice());
  }
  $('#editModal').classList.remove('show');
  document.body.style.overflow = '';
  editing = null;
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-edit]');
  if (!btn) return;
  e.stopPropagation();
  openEditModal(btn.getAttribute('data-store'), btn.getAttribute('data-id'));
});
$('#editModalBody').addEventListener('click', e => {
  const del = e.target.closest('[data-media-del]');
  if (!del || !editing || !editing.media) return;
  e.preventDefault();
  e.stopPropagation();
  const kind = del.getAttribute('data-media-del');
  const idx = Number(del.getAttribute('data-media-idx'));
  const arr = editing.media[kind];
  if (!arr || !(idx >= 0 && idx < arr.length)) return;
  const removed = arr[idx];
  arr.splice(idx, 1);
  if (kind === 'files' && isCloudVideo(removed) && Array.isArray(editing._newCloudPaths) && editing._newCloudPaths.indexOf(removed.path) !== -1) {
    editing._newCloudPaths = editing._newCloudPaths.filter(p => p !== removed.path);
    deleteCloudVideosQuiet([removed.path]);
  }
  renderEditMedia();
});
$('#editModalBody').addEventListener('change', e => {
  const input = e.target.closest('input[data-edit-upload]');
  if (!input) return;
  stopHarvestPolling(input);
  handleEditMediaPick(input);
});
$('#editModalClose').addEventListener('click', closeEditModal);
$('#editModalMask').addEventListener('click', closeEditModal);
$('#editCancel').addEventListener('click', closeEditModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeEditModal(); });

$('#editForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!editing) return;
  const { store, id } = editing;
  const item = (DB[store] || []).find(x => x.id === id);
  if (!canManage(item)) { toast('无权修改这条内容', 'error'); closeEditModal(); return; }
  const f = e.target;
  const cfg = EDIT_FIELDS[store];
  cfg.render.forEach(([key]) => {
    const el = f.elements[key];
    if (!el) return;
    if (key === 'membersText') {
      item.members = el.value.split(/[,，\s、;；\n]+/).map(s => s.trim()).filter(Boolean);
      item.count = item.members.length;
    } else if (key === 'count') {
      item.count = Number(el.value);
    } else {
      item[key] = el.value.trim();
    }
  });
  let staleCloudPaths = [];
  if (cfg.media && editing.media) {
    if (editing.busy || editing._videoBusy) { toast('图片 / 文件 / 视频还在处理中，请稍候再保存', 'error'); return; }
    const images = editing.media.images.slice();
    const docs = editing.media.files.slice();
    const totalErr = attachTotalError(attachCharsOf(images, docs));
    if (totalErr) { toast(totalErr, 'error'); return; }
    const oldPaths = cloudVideoPathsOf(item.files);
    const newSet = new Set(cloudVideoPathsOf(docs));
    staleCloudPaths = oldPaths.filter(p => !newSet.has(p));
    item.images = images;
    item.files = docs;
  }
  item.editedAt = Date.now();
  const map = {
    news: renderNews, competitions: renderComp, talks: renderTalks,
    teams: renderTeams, study: renderStudy, feedback: renderFeedback, strengths: renderStrength, life: renderLife
  };
  if (save()) {
    if (editing) editing._keepNew = true;
    closeEditModal();
    deleteCloudVideosQuiet(staleCloudPaths);
    map[store]();
    if (store === 'news') renderRecentNews();
    renderDashboard();
    toast('修改已保存');
  }
});

/* ---------- 日常聊天群（每设备固定匿名头像与昵称） ---------- */
const CHAT_PROFILE_KEY = 'cs4_chat_anon_v1';
const CHAT_ANON_POOL = [
  { emoji: '🦊', name: '匿名狐狸' }, { emoji: '🐼', name: '匿名熊猫' },
  { emoji: '🐨', name: '匿名考拉' }, { emoji: '🐯', name: '匿名小虎' },
  { emoji: '🐸', name: '匿名青蛙' }, { emoji: '🐙', name: '匿名章鱼' },
  { emoji: '🦄', name: '匿名独角兽' }, { emoji: '🐳', name: '匿名鲸鱼' },
  { emoji: '🦉', name: '匿名猫头鹰' }, { emoji: '🐝', name: '匿名蜜蜂' },
  { emoji: '🦋', name: '匿名蝴蝶' }, { emoji: '🐹', name: '匿名仓鼠' }
];
const CHAT_AVATAR_COLORS = [
  'linear-gradient(135deg,#1b5fa8,#4a9ae8)',
  'linear-gradient(135deg,#c8a24a,#edcf82)',
  'linear-gradient(135deg,#62429f,#a586e6)',
  'linear-gradient(135deg,#16796f,#4fc7b6)',
  'linear-gradient(135deg,#b23b70,#ee86ae)',
  'linear-gradient(135deg,#a2761c,#e6bd5a)'
];
let chatPending = { images: [], files: [] };
let chatProfileCache = null;
let chatCloudLoading = false;

function mapChatRow(r) {
  const revoked = r.revoked === true;
  return {
    id: r.client_id,
    authorId: r.device_id,
    authorName: r.author_name || '',
    name: r.anon_name || '匿名同学',
    avatar: r.avatar || '🙂',
    avatarColor: r.avatar_color || 'linear-gradient(135deg,#1b5fa8,#489ae8)',
    // 被管理员撤回的消息只保留占位信息，不再保留原内容与附件
    content: revoked ? '' : (r.content || ''),
    images: revoked ? [] : (Array.isArray(r.images) ? r.images : []),
    files: revoked ? [] : (Array.isArray(r.files) ? r.files : []),
    revoked,
    revokedAt: r.revoked_at ? (Date.parse(r.revoked_at) || null) : null,
    createdAt: Date.parse(r.created_at) || Date.now()
  };
}
async function loadChatFromCloud(forceScroll) {
  if (!cloudClient || chatCloudLoading) return false;
  chatCloudLoading = true;
  try {
    // 先只取轻量的消息指纹（id/时间/撤回状态）：聊天记录没变化时不重复下载聊天图片和文件
    const light = await cloudClient.database
      .from('chat_messages')
      .select('client_id,created_at,revoked,revoked_at')
      .order('created_at', { ascending: false })
      .limit(300);
    if (light.error) throw light.error;
    const lightSig = chatSigOfRows((light.data || []).slice().reverse());
    if (chatCloudSig !== null && lightSig === chatCloudSig) return false;
    const { data, error } = await cloudClient.database
      .from('chat_messages')
      .select('client_id,device_id,author_name,anon_name,avatar,avatar_color,content,images,files,created_at,revoked,revoked_at')
      .order('created_at', { ascending: false })
      .limit(300);
    if (error) throw error;
    const rows = (data || []).slice().reverse(); // 取最新 300 条，再按时间正序展示
    chatCloudSig = chatSigOfRows(rows);
    const msgs = rows.map(mapChatRow);
    const sig = arr => JSON.stringify((arr || []).map(m => [m.id, m.content, (m.images || []).length, (m.files || []).length, m.createdAt, m.revoked ? 1 : 0]));
    if (sig(DB.chat) === sig(msgs)) return false;
    const box = $('#chatList');
    const keep = box ? box.scrollTop : 0;
    const nearBottom = box ? (box.scrollHeight - box.scrollTop - box.clientHeight < 90) : true;
    const shouldScroll = forceScroll === true || (forceScroll === undefined && nearBottom);
    DB.chat = msgs;
    persistLocalQuiet();
    renderChat(shouldScroll);
    if (!shouldScroll && box) requestAnimationFrame(() => { box.scrollTop = keep; });
    renderDataStat();
    return true;
  } catch (err) {
    console.warn('聊天记录加载失败', err);
    if (forceScroll === true) toast('聊天记录加载失败，请检查网络后重试', 'error');
    return false;
  } finally {
    chatCloudLoading = false;
  }
}
async function initChatCloud() {
  if (!cloudClient) return;
  try {
    const metaProbe = await cloudClient.database
      .from('class_items')
      .select('item_id')
      .eq('module', '__meta__')
      .eq('item_id', 'chat_seeded')
      .limit(1);
    if (metaProbe.error) throw metaProbe.error;
    const chatSeeded = !!(metaProbe.data && metaProbe.data.length);
    if (!chatSeeded) {
      if (Array.isArray(DB.chat) && DB.chat.length) {
        const rows = DB.chat.filter(m => m && m.id).map(m => ({
        client_id: m.id,
        device_id: m.authorId || 'legacy-device',
        author_name: m.authorName || '',
        anon_name: m.name || '匿名同学',
        avatar: m.avatar || '🙂',
        avatar_color: m.avatarColor || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)',
        content: m.content || '',
        images: Array.isArray(m.images) ? m.images : [],
        files: Array.isArray(m.files) ? m.files : [],
        created_at: new Date(Number(m.createdAt) || Date.now()).toISOString()
      }));
        if (rows.length) {
          const ins = await cloudClient.database.from('chat_messages').insert(rows);
          if (ins.error && ins.error.code !== '23505') throw ins.error;
          const metaIns = await cloudClient.database.from('class_items').insert({
            module: '__meta__',
            item_id: 'chat_seeded',
            payload: { seededAt: new Date().toISOString() }
          });
          if (metaIns.error && metaIns.error.code !== '23505') throw metaIns.error;
        }
      }
    }
  } catch (err) { console.warn('旧聊天记录迁移失败', err); }
  await loadChatFromCloud(true);
}
async function clearCloudChat() {
  if (!cloudClient) return;
  try {
    const { error } = await cloudClient.database.from('chat_messages').delete().neq('client_id', '');
    if (error) throw error;
    DB.chat = [];
    persistLocalQuiet();
  } catch (err) { console.warn('清空云端聊天失败', err); cloudErrToast('聊天记录云端清空失败，请稍后重试'); }
}

// 每台设备一个固定匿名身份（首次进入生成后保存，不随刷新变化）
function getChatProfile() {
  if (chatProfileCache) return chatProfileCache;
  try {
    const raw = localStorage.getItem(CHAT_PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.name && p.emoji && p.color) { chatProfileCache = p; return p; }
    }
  } catch (_) {}
  const pick = CHAT_ANON_POOL[Math.floor(Math.random() * CHAT_ANON_POOL.length)];
  const profile = {
    emoji: pick.emoji,
    name: `${pick.name}·${Math.floor(10 + Math.random() * 90)}`,
    color: CHAT_AVATAR_COLORS[Math.floor(Math.random() * CHAT_AVATAR_COLORS.length)]
  };
  try { localStorage.setItem(CHAT_PROFILE_KEY, JSON.stringify(profile)); } catch (_) {}
  chatProfileCache = profile;
  return profile;
}

function fmtChatTime(ts) {
  const d = new Date(Number(ts) || Date.now());
  if (Number.isNaN(d.getTime())) return '';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

function chatFilesHTML(files) {
  const list = (files || []).filter(Boolean);
  if (!list.length) return '';
  const videos = list.filter(isVideoRef);
  const docs = list.filter(f => !isVideoRef(f));
  let html = '';
  if (videos.length) html += videos.map(v => videoStageHTML(v, 'vstage--chat')).join('');
  if (docs.length) html += '<div class="item__files chat-files chat-files--docs">' + docs.map(f => fileRowHTML(f)).join('') + '</div>';
  return html;
}

function chatMediaHTML(m) {
  let html = '';
  const imgs = (m.images || []).filter(Boolean);
  if (imgs.length) {
    html += '<div class="chat-media" data-gallery="chat">' + imgs.map(src =>
      `<button type="button" class="chat-img-btn" title="点击放大查看"><img src="${src}" data-lightbox="${src}" alt="聊天图片" /></button>`).join('') + '</div>';
  }
  html += chatFilesHTML(m.files);
  return html;
}

function renderChat(scrollToEnd) {
  const list = $('#chatList');
  if (!list) return;
  const keepScroll = list.scrollTop;
  const profile = getChatProfile();
  const me = $('#chatMe');
  if (me) {
    me.innerHTML = `<span class="chat-me__avatar" style="background:${profile.color}">${esc(profile.emoji)}</span>
      <span class="chat-me__text"><b>${esc(profile.name)}</b><small>本机匿名身份</small></span>`;
  }
  const countEl = $('#chatCount');
  if (countEl) countEl.textContent = (DB.chat || []).filter(m => !m.revoked).length;
  // 被管理员撤回的消息：仅发布者本人能看到撤回提示，其他人看不到这条记录
  const msgs = [...(DB.chat || [])]
    .filter(m => !(m.revoked && !isMine(m)))
    .sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
  if (!msgs.length) {
    list.innerHTML = `<div class="chat-empty">
      <div class="chat-empty__icon">💬</div>
      <div><b>还没有人说话</b><p>发一条消息，和四班的同学们打个招呼吧～</p></div>
    </div>`;
    return;
  }
  list.innerHTML = msgs.map(m => {
    const mine = isMine(m);
    if (m.revoked) {
      return `<div class="chat-msg chat-msg--revoked${mine ? ' chat-msg--mine' : ''}" data-chat-id="${m.id}">
      <div class="chat-msg__avatar" style="background:${m.avatarColor || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)'}">${esc(m.avatar || '🙂')}</div>
      <div class="chat-msg__main">
        <div class="chat-msg__meta">
          <b>${esc(m.name || '匿名同学')}</b>
          ${mine ? '<span class="chat-msg__me">我</span>' : ''}
          <span class="chat-msg__time">${fmtChatTime(m.createdAt)}</span>
        </div>
        <div class="chat-msg__bubble chat-msg__bubble--revoked">⚠️ 该消息被管理员撤回了，请注意内容合理性</div>
      </div>
    </div>`;
    }
    const action = mine
      ? `<button type="button" class="chat-msg__del" data-del-chat="${m.id}" title="删除我的消息">删除</button>`
      : '';
    const avatarColor = esc(m.avatarColor || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)');
    const avatarEmoji = esc(m.avatar || '🙂');
    const peerName = esc(m.name || '匿名同学');
    const avatarHtml = (mine || !m.authorId || m.authorId === AUTHOR.id)
      ? `<div class="chat-msg__avatar" style="background:${avatarColor}">${avatarEmoji}</div>`
      : `<button type="button" class="chat-msg__avatar chat-msg__avatar--dm" style="background:${avatarColor}" data-dm-peer="${esc(m.authorId)}" data-dm-name="${peerName}" data-dm-avatar="${avatarEmoji}" data-dm-color="${avatarColor}" title="点击头像，和 TA 私聊" aria-label="和 ${peerName} 私聊">${avatarEmoji}</button>`;
    return `<div class="chat-msg${mine ? ' chat-msg--mine' : ''}" data-chat-id="${m.id}">
      ${avatarHtml}
      <div class="chat-msg__main">
        <div class="chat-msg__meta">
          <b>${esc(m.name || '匿名同学')}</b>
          ${mine ? '<span class="chat-msg__me">我</span>' : ''}
          <span class="chat-msg__time">${fmtChatTime(m.createdAt)}</span>
          ${action}
        </div>
        <div class="chat-msg__bubble">
          ${m.content ? `<div class="chat-msg__text">${esc(m.content)}</div>` : ''}
          ${chatMediaHTML(m)}
        </div>
      </div>
    </div>`;
  }).join('');
  if (scrollToEnd !== false) {
    requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; });
  } else {
    requestAnimationFrame(() => { list.scrollTop = keepScroll; });
  }
}

function renderChatPending() {
  const box = $('#chatPending');
  if (!box) return;
  let html = '';
  chatPending.images.forEach((src, i) => {
    html += `<div class="chat-pending__thumb"><img src="${src}" alt="待发送图片" /><button type="button" data-remove-chat-img="${i}" title="移除图片">×</button></div>`;
  });
  chatPending.files.forEach((f, i) => {
    const isVid = !!(f && typeof f === 'object' && f.kind === 'video');
    const ico = isVid ? (f.cloud ? '☁' : '🎬') : '📎';
    const kindTxt = isVid ? (f.cloud ? '长视频' : '视频') : '文件';
    html += `<div class="preview-chip chat-pending__file${isVid ? ' is-video' : ''}"><span>${ico} ${esc(f.name)}</span><b data-remove-chat-file="${i}" title="移除${kindTxt}">×</b></div>`;
  });
  box.innerHTML = html;
  box.hidden = !html;
}

$('#chatImgBtn')?.addEventListener('click', () => $('#chatImageInput').click());
$('#chatFileBtn')?.addEventListener('click', () => $('#chatFileInput').click());

/* 个别手机浏览器 change 触发时 files 尚未就绪，稍等再读一次 */
function filesFromInput(input, retryMs = 350) {
  return new Promise(resolve => {
    const first = Array.from(input.files || []);
    if (first.length) return resolve(first);
    setTimeout(() => resolve(Array.from(input.files || [])), retryMs);
  });
}

$('#chatImageInput')?.addEventListener('change', async e => {
  const input = e.target;
  stopHarvestPolling(input);
  const files = await filesFromInput(input);
  try { input.value = ''; } catch (err) { /* ignore */ }
  if (!files.length) return;
  let added = 0;
  const errs = [];
  for (const f of files) {
    try {
      const dataUrl = await readImage(f);
      const totalErr = attachTotalError(attachCharsOf(chatPending.images.concat([dataUrl]), chatPending.files));
      if (totalErr) { errs.push(`「${f.name}」未添加：${totalErr}`); continue; }
      chatPending.images.push(dataUrl); added++;
    } catch (err) { errs.push(`「${f.name}」${err.message || '图片读取失败'}`); }
  }
  if (added) renderChatPending();
  if (errs.length) toast(errs[0], 'error');
  else if (added) toast(`已添加 ${added} 张图片（已自动压缩）`);
});

$('#chatFileInput')?.addEventListener('change', async e => {
  const input = e.target;
  stopHarvestPolling(input);
  const files = await filesFromInput(input);
  try { input.value = ''; } catch (err) { /* ignore */ }
  if (!files.length) return;
  let added = 0;
  const errs = [];
  for (const f of files) {
    if (isImageFile(f)) {
      try {
        const dataUrl = await readImage(f);
        const totalErr = attachTotalError(attachCharsOf(chatPending.images.concat([dataUrl]), chatPending.files));
        if (totalErr) { errs.push(`「${f.name}」未添加：${totalErr}`); continue; }
        chatPending.images.push(dataUrl); added++;
      } catch (err) { errs.push(`「${f.name}」${err.message || '图片读取失败'}`); }
      continue;
    }
    if (isVideoLikeFile(f)) { errs.push(`「${f.name}」是视频，请点「🎬 视频」按钮添加（5MB 以内直接播放；较长视频登录后上传到云存储）`); continue; }
    if (f.size > MAX_BYTES) { errs.push(`「${f.name}」超过 8MB，无法上传`); continue; }
    try {
      const doc = await readFileAsDataURL(f);
      const totalErr = attachTotalError(attachCharsOf(chatPending.images, chatPending.files.concat([doc])));
      if (totalErr) { errs.push(`「${f.name}」未添加：${totalErr}`); continue; }
      chatPending.files.push(doc); added++;
    } catch (err) { errs.push(`「${f.name}」文件读取失败`); }
  }
  if (added) renderChatPending();
  if (errs.length) toast(errs[0], 'error');
  else if (added) toast(`已添加 ${added} 个附件`);
});

$('#chatPending')?.addEventListener('click', e => {
  const imgBtn = e.target.closest('[data-remove-chat-img]');
  if (imgBtn) {
    chatPending.images.splice(Number(imgBtn.getAttribute('data-remove-chat-img')), 1);
    renderChatPending();
    return;
  }
  const fileBtn = e.target.closest('[data-remove-chat-file]');
  if (fileBtn) {
    const removed = chatPending.files.splice(Number(fileBtn.getAttribute('data-remove-chat-file')), 1)[0];
    if (isCloudVideo(removed)) deleteCloudVideosQuiet([removed.path]);
    renderChatPending();
  }
});

$('#chatInput')?.addEventListener('input', e => {
  const t = e.target;
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight, 120) + 'px';
});
$('#chatInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('#chatForm').requestSubmit();
  }
});

$('#chatForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('#chatInput');
  const content = input.value.trim();
  if (!content && !chatPending.images.length && !chatPending.files.length) {
    toast('请输入消息内容，或添加图片/文件', 'error');
    input.focus();
    return;
  }
  const chatTotalErr = attachTotalError(attachCharsOf(chatPending.images, chatPending.files));
  if (chatTotalErr) { toast(chatTotalErr, 'error'); return; }
  const profile = getChatProfile();
  const msg = {
    id: uid(),
    authorId: AUTHOR.id,
    authorName: AUTHOR.name,
    name: profile.name,
    avatar: profile.emoji,
    avatarColor: profile.color,
    content,
    images: chatPending.images.slice(),
    files: chatPending.files.slice(),
    createdAt: Date.now()
  };
  if (cloudLocalMode || !cloudClient) {
    // 本机模式（部署在 Netlify / 本地打开）：聊天记录只保存在当前设备
    DB.chat = Array.isArray(DB.chat) ? DB.chat : [];
    DB.chat.push(msg);
    persistLocalQuiet();
    input.value = '';
    input.style.height = 'auto';
    chatPending = { images: [], files: [] };
    renderChatPending();
    renderChat(true);
    renderDataStat();
    toast(cloudLocalMode ? '消息已发送（本机模式，仅本设备可见）' : '消息已发送（仅本设备可见）');
    return;
  }
  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '发送中…'; }
  try {
    const { error } = await cloudClient.database.from('chat_messages').insert({
      client_id: msg.id,
      device_id: msg.authorId,
      author_name: msg.authorName,
      anon_name: msg.name,
      avatar: msg.avatar,
      avatar_color: msg.avatarColor,
      content: msg.content,
      images: msg.images,
      files: msg.files
    });
    if (error) throw error;
    input.value = '';
    input.style.height = 'auto';
    chatPending = { images: [], files: [] };
    renderChatPending();
    await loadChatFromCloud(true);
    renderDataStat();
    toast('消息已发送');
  } catch (err) {
    console.warn('发送聊天消息失败', err);
    toast('消息发送失败，请检查网络或附件是否过大后重试', 'error');
  } finally {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '发送'; }
  }
});

async function removeChatMessage(id) {
  const msg = (DB.chat || []).find(x => x.id === id);
  if (!msg) return;
  if (!canManage(msg)) { toast('无权撤回这条消息', 'error'); return; }
  if (msg.revoked) { toast('这条消息已被撤回', 'error'); return; }
  const mine = isMine(msg);
  const adminRevoke = isAdmin() && !mine;
  if (!confirm(adminRevoke
    ? '确定撤回这条聊天消息吗？撤回后消息内容对所有人隐藏，发布者的设备上会显示「该消息被管理员撤回了，请注意内容合理性」。'
    : '确定删除这条消息吗？此操作不可恢复。')) return;
  if (cloudLocalMode || !cloudClient) {
    // 本机模式：管理员撤回他人消息时保留占位提示，本人删除则直接移除
    DB.chat = (DB.chat || []).map(x => {
      if (x.id !== id) return x;
      return adminRevoke
        ? { ...x, revoked: true, revokedAt: Date.now(), content: '', images: [], files: [] }
        : null;
    }).filter(Boolean);
    persistLocalQuiet();
    renderChat(false);
    renderDataStat();
    toast(adminRevoke ? '已撤回该消息' : '消息已删除');
    return;
  }
  const box = $('#chatList');
  const keep = box ? box.scrollTop : 0;
  try {
    let res;
    if (adminRevoke) {
      // 管理员撤回他人消息：保留记录并清空内容 + 标记 revoked，发布者设备据此显示撤回提示
      res = await cloudClient.database.from('chat_messages')
        .update({ revoked: true, revoked_at: new Date().toISOString(), content: '', images: [], files: [] })
        .eq('client_id', id).select('client_id');
    } else {
      res = await cloudClient.database.from('chat_messages').delete().eq('client_id', id).select('client_id');
    }
    const { data, error } = res;
    if (error) throw error;
    if (!data || !data.length) { toast('这条消息不存在或已被撤回', 'error'); await loadChatFromCloud(); return; }
    await loadChatFromCloud(false);
    if (box) box.scrollTop = keep;
    renderDataStat();
    toast(adminRevoke ? '已撤回该消息' : '消息已删除');
  } catch (err) {
    console.warn('撤回消息失败', err);
    toast('撤回失败，请检查网络后重试', 'error');
  }
}

$('#chatList')?.addEventListener('click', e => {
  const dmBtn = e.target.closest('[data-dm-peer]');
  if (dmBtn) {
    openDm({
      id: dmBtn.getAttribute('data-dm-peer'),
      name: dmBtn.getAttribute('data-dm-name') || '匿名同学',
      avatar: dmBtn.getAttribute('data-dm-avatar') || '🙂',
      color: dmBtn.getAttribute('data-dm-color') || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)'
    });
    return;
  }
  const btn = e.target.closest('[data-del-chat]');
  if (!btn) return;
  removeChatMessage(btn.getAttribute('data-del-chat'));
});

/* 长按消息：管理员长按他人消息点「撤回」，本人长按可删除；普通用户长按他人消息无操作 */
let chatPressTimer = null;
let chatPressStart = null;
let chatPressMsgId = null;
let chatLongFired = false;
let chatMenuMsgId = null;
let longPressAction = null;   // 长按菜单当前执行的动作（聊天撤回/删除、新闻与反馈撤回共用同一个菜单）
let menuClosedAt = 0;

function cancelChatPress() {
  if (chatPressTimer) clearTimeout(chatPressTimer);
  chatPressTimer = null;
  chatPressStart = null;
  chatPressMsgId = null;
}
function closeChatMenu() {
  const menu = $('#chatMenu');
  if (menu && !menu.hidden) menuClosedAt = Date.now();
  if (menu) menu.hidden = true;
  chatMenuMsgId = null;
  longPressAction = null;
}
function openActionMenu(label, x, y, action) {
  const menu = $('#chatMenu');
  const btn = $('#chatWithdrawBtn');
  if (!menu || !btn) return;
  longPressAction = action;
  btn.textContent = label;
  menu.hidden = false;
  const rect = menu.getBoundingClientRect();
  const left = Math.min(Math.max(10, x - rect.width / 2), window.innerWidth - rect.width - 10);
  let top = y + 12;
  if (top + rect.height > window.innerHeight - 10) top = y - rect.height - 12;
  menu.style.left = Math.round(left) + 'px';
  menu.style.top = Math.round(Math.max(10, top)) + 'px';
  try { if (navigator.vibrate) navigator.vibrate(12); } catch (_) {}
}
function openChatMenu(msgId, x, y) {
  const msg = (DB.chat || []).find(m => m.id === msgId);
  if (!msg || !canManage(msg) || msg.revoked) return;
  const mine = isMine(msg);
  const adminRevoke = isAdmin() && !mine;
  chatMenuMsgId = msgId;
  openActionMenu(adminRevoke ? '撤回该消息' : '删除该消息', x, y, () => removeChatMessage(msgId));
}

$('#chatList')?.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target.closest('a, .chat-msg__del, .file-row__act')) return;
  const msgEl = e.target.closest('.chat-msg');
  if (!msgEl) return;
  closeChatMenu();
  cancelChatPress();
  chatLongFired = false;
  const px = e.clientX, py = e.clientY;
  chatPressStart = { x: px, y: py };
  chatPressMsgId = msgEl.getAttribute('data-chat-id');
  chatPressTimer = setTimeout(() => {
    const id = chatPressMsgId;
    chatPressTimer = null;
    chatPressStart = null;
    const msg = (DB.chat || []).find(m => m.id === id);
    if (!msg || !canManage(msg) || msg.revoked) return;   // 普通用户长按他人消息、或已撤回消息不弹菜单
    chatLongFired = true;
    openChatMenu(id, px, py);
  }, 520);
});
$('#chatList')?.addEventListener('pointermove', e => {
  if (!chatPressTimer || !chatPressStart) return;
  if (Math.abs(e.clientX - chatPressStart.x) > 8 || Math.abs(e.clientY - chatPressStart.y) > 8) cancelChatPress();
});
$('#chatList')?.addEventListener('pointerup', cancelChatPress);
$('#chatList')?.addEventListener('pointercancel', cancelChatPress);
$('#chatList')?.addEventListener('pointerleave', cancelChatPress);
$('#chatList')?.addEventListener('contextmenu', e => { if (e.target.closest('.chat-msg')) e.preventDefault(); });
// 长按触发后拦截紧随其后的 click（避免同时触发删除或图片预览）
$('#chatList')?.addEventListener('click', e => {
  if (!chatLongFired) return;
  e.preventDefault();
  e.stopPropagation();
  chatLongFired = false;
}, true);

$('#chatWithdrawBtn')?.addEventListener('click', () => {
  const action = longPressAction;
  closeChatMenu();
  if (action) action();
});
$('#chatMenuCancel')?.addEventListener('click', closeChatMenu);
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#chatMenu') && !e.target.closest('.chat-msg')) closeChatMenu();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeChatMenu(); });
window.addEventListener('scroll', closeChatMenu, true);

// 同一浏览器多标签聊天同步
window.addEventListener('storage', e => {
  if (e.key !== KEY) return;
  DB = load();
  renderAll();
  renderChat(true);
});


/* ---------- 日常聊天群 · 私聊（点击他人匿名头像发起，仅双方会话可见） ---------- */
const DM_LOCAL_KEY = 'cs4_dm_mine_v1';
const DM_BOOT_AT = Date.now();
let DM_MESSAGES = [];            // 只保存与我有关的私聊（fromId/toId 至少一个是我）
let dmCloudSig = null;
let dmCloudLoading = false;
let dmCloudQueued = false;
let dmReady = false;
let dmFirstLoaded = false;
let dmPeer = null;               // 当前私聊对象 { id, name, avatar, color }
let dmPending = { images: [], files: [] };
const dmNotified = new Set();

function dmModalOpen() {
  const modal = $('#dmModal');
  return !!(modal && modal.classList.contains('show'));
}
function dmPeerMessages(peerId, myId) {
  const meId = myId || AUTHOR.id;
  return (DM_MESSAGES || [])
    .filter(m => m && ((m.fromId === meId && m.toId === peerId) || (m.fromId === peerId && m.toId === meId)))
    .sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0) || String(a.id || '').localeCompare(String(b.id || '')));
}
function dmMessagesSig(list) {
  return (list || []).map(m => `${m.id}\u0001${m.createdAt}\u0001${m.fromId}\u0001${m.toId}\u0001${String(m.content || '').length}\u0001${(m.images || []).length}\u0001${(m.files || []).length}`).join('\u0002');
}
function dmLoadLocal() {
  try {
    const arr = JSON.parse(localStorage.getItem(DM_LOCAL_KEY) || '[]');
    DM_MESSAGES = Array.isArray(arr)
      ? arr.filter(m => m && m.id && (m.fromId === AUTHOR.id || m.toId === AUTHOR.id))
      : [];
  } catch (_) { DM_MESSAGES = []; }
  DM_MESSAGES.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
  dmReady = true;
  dmFirstLoaded = true;
  DM_MESSAGES.forEach(m => { if (m.toId === AUTHOR.id) dmNotified.add(m.id); });
}
function dmSaveLocal() {
  try { localStorage.setItem(DM_LOCAL_KEY, JSON.stringify(DM_MESSAGES)); } catch (_) { /* 忽略容量异常 */ }
}
function dmPreviewForToast(m) {
  const c = String((m && m.content) || '').trim();
  if (c) return c.length > 26 ? c.slice(0, 26) + '…' : c;
  if (m && (m.images || []).length) return '[图片]';
  if (m && (m.files || []).length) return m.files.some(f => f && typeof f === 'object' && f.kind === 'video') ? '[视频]' : '[文件]';
  return '新消息';
}
function dmMarkRead(peerId) {
  if (!peerId) return;
  try {
    const map = JSON.parse(localStorage.getItem('cs4_dm_read_v1') || '{}') || {};
    map[peerId] = Date.now();
    localStorage.setItem('cs4_dm_read_v1', JSON.stringify(map));
  } catch (_) { /* ignore */ }
}
function dmNotifyIncoming(list) {
  const myId = AUTHOR.id;
  const incoming = (list || []).filter(m => m && m.toId === myId && !dmNotified.has(m.id));
  incoming.forEach(m => dmNotified.add(m.id));
  if (!dmFirstLoaded || !incoming.length) return;
  // 只提示本次打开网页后收到的新私聊，避免刷新页面时把历史消息全部弹出来
  const fresh = incoming
    .filter(m => (Number(m.createdAt) || 0) >= DM_BOOT_AT - 5000)
    .sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
  if (!fresh.length) return;
  const openPeer = dmModalOpen() && dmPeer ? dmPeer.id : '';
  const rest = fresh.filter(m => m.fromId !== openPeer);
  if (!rest.length) return;
  const last = rest[rest.length - 1];
  toast(`💬 ${last.fromName || '匿名同学'} 给你发来私聊：${dmPreviewForToast(last)}`);
}
function dmShowLoading() {
  const body = $('#dmBody');
  if (!body) return;
  body.innerHTML = '<div class="dm-empty"><div class="dm-empty__icon">💌</div><b>正在加载悄悄话…</b>稍等片刻</div>';
}
function renderDmModal(scrollToEnd) {
  if (!dmPeer) return;
  const { id: peerId, name, avatar, color } = dmPeer;
  const av = $('#dmPeerAvatar');
  if (av) { av.textContent = avatar || '🙂'; av.style.background = color || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)'; }
  const title = $('#dmTitle');
  if (title) title.textContent = name || '匿名同学';
  const body = $('#dmBody');
  if (!body) return;
  const keep = body.scrollTop;
  const myId = AUTHOR.id;
  const list = dmPeerMessages(peerId, myId);
  if (!list.length) {
    body.innerHTML = `<div class="dm-empty"><div class="dm-empty__icon">💌</div><b>还没有悄悄话</b>这里只有你和 ${esc(name || '对方')} 能看到，<br>发一条私聊打个招呼吧～</div>`;
    return;
  }
  const meP = getChatProfile();
  body.innerHTML = list.map(m => {
    const mine = m.fromId === myId;
    const who = mine
      ? { emoji: meP.emoji, color: meP.color }
      : { emoji: m.fromEmoji || avatar || '🙂', color: m.fromColor || color || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)' };
    return `<div class="dm-msg${mine ? ' dm-msg--mine' : ''}" data-dm-id="${esc(m.id)}">
      <div class="dm-msg__avatar" style="background:${esc(who.color)}">${esc(who.emoji)}</div>
      <div class="dm-msg__main">
        <div class="dm-msg__meta">${mine ? '' : `<b>${esc(m.fromName || name || '匿名同学')}</b>`}<span>${fmtChatTime(m.createdAt)}</span></div>
        <div class="dm-msg__bubble">
          ${m.content ? `<div class="dm-msg__text">${esc(m.content)}</div>` : ''}
          ${chatMediaHTML(m)}
        </div>
      </div>
    </div>`;
  }).join('');
  if (scrollToEnd !== false) {
    requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
  } else {
    requestAnimationFrame(() => { body.scrollTop = keep; });
  }
}
function renderDmPending() {
  const box = $('#dmPending');
  if (!box) return;
  let html = '';
  dmPending.images.forEach((src, i) => {
    html += `<div class="chat-pending__thumb"><img src="${src}" alt="待发送图片" /><button type="button" data-remove-dm-img="${i}" title="移除图片">×</button></div>`;
  });
  dmPending.files.forEach((f, i) => {
    const isVid = !!(f && typeof f === 'object' && f.kind === 'video');
    const ico = isVid ? (f.cloud ? '☁' : '🎬') : '📎';
    const kindTxt = isVid ? (f.cloud ? '长视频' : '视频') : '文件';
    html += `<div class="preview-chip chat-pending__file${isVid ? ' is-video' : ''}"><span>${ico} ${esc(f.name)}</span><b data-remove-dm-file="${i}" title="移除${kindTxt}">×</b></div>`;
  });
  box.innerHTML = html;
  box.hidden = !html;
}
function handleDmMessagesChanged(scroll) {
  dmNotifyIncoming(DM_MESSAGES);
  if (dmModalOpen() && dmPeer) {
    const peerId = dmPeer.id;
    const list = dmPeerMessages(peerId);
    const latestFromPeer = [...list].reverse().find(m => m.fromId === peerId);
    if (latestFromPeer) {
      dmPeer.name = latestFromPeer.fromName || dmPeer.name;
      dmPeer.avatar = latestFromPeer.fromEmoji || dmPeer.avatar;
      dmPeer.color = latestFromPeer.fromColor || dmPeer.color;
    }
    dmMarkRead(peerId);
    renderDmModal(scroll !== false);
  }
}
async function loadDmFromCloud(force) {
  if (!cloudClient) return false;
  if (dmCloudLoading) { if (force) dmCloudQueued = true; return false; }
  dmCloudLoading = true;
  const bodyBefore = $('#dmBody');
  const nearBottom = bodyBefore ? (bodyBefore.scrollHeight - bodyBefore.scrollTop - bodyBefore.clientHeight < 80) : true;
  const countBefore = DM_MESSAGES.length;
  try {
    const light = await cloudClient.database
      .from('class_items')
      .select('item_id,updated_at')
      .eq('module', 'dm');
    if (light.error) throw light.error;
    const lightSig = (light.data || []).map(r => `${r.item_id}\u0001${r.updated_at || ''}`).sort().join('\u0002');
    if (!force && dmCloudSig !== null && lightSig === dmCloudSig) return false;
    const { data, error } = await cloudClient.database
      .from('class_items')
      .select('item_id,payload,created_at,updated_at')
      .eq('module', 'dm')
      .order('created_at', { ascending: true });
    if (error) throw error;
    const myId = AUTHOR.id;
    const fetched = (data || []).map(r => r && r.payload).filter(m => m && m.id && (m.fromId === myId || m.toId === myId));
    // 刚发出的消息可能还在并发拉取返回之前，保留 20 秒内的本地副本避免闪退
    const seen = new Set(fetched.map(m => m.id));
    for (const m of DM_MESSAGES) {
      if (m && m.id && !seen.has(m.id) && (Number(m.createdAt) || 0) > Date.now() - 20000) fetched.push(m);
    }
    fetched.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
    const prevSig = dmMessagesSig(DM_MESSAGES);
    const firstLoad = !dmFirstLoaded;
    if (firstLoad) {
      fetched.forEach(m => { if (m.toId === myId) dmNotified.add(m.id); });
      dmFirstLoaded = true;
    }
    DM_MESSAGES = fetched;
    dmCloudSig = lightSig;
    dmReady = true;
    if (firstLoad) {
      if (dmModalOpen() && dmPeer) renderDmModal(true);
      return true;
    }
    if (prevSig !== dmMessagesSig(DM_MESSAGES)) {
      handleDmMessagesChanged(nearBottom || DM_MESSAGES.length > countBefore);
      return true;
    }
    return false;
  } catch (err) {
    console.warn('私聊记录加载失败', err);
    return false;
  } finally {
    dmCloudLoading = false;
    if (dmCloudQueued) { dmCloudQueued = false; loadDmFromCloud(true); }
  }
}
async function initDmCloud() {
  if (!cloudClient) { dmLoadLocal(); return; }
  await loadDmFromCloud(true);
}
async function openDm(peer) {
  if (!peer || !peer.id) return;
  if (peer.id === AUTHOR.id) { toast('这是你自己的匿名头像哦'); return; }
  closeChatMenu();
  dmPeer = {
    id: peer.id,
    name: peer.name || '匿名同学',
    avatar: peer.avatar || '🙂',
    color: peer.color || 'linear-gradient(135deg,#1b5fa8,#4a9ae8)'
  };
  dmPending = { images: [], files: [] };
  const input = $('#dmInput');
  if (input) { input.value = ''; input.style.height = 'auto'; }
  renderDmPending();
  dmMarkRead(peer.id);
  const modal = $('#dmModal');
  if (modal) modal.classList.add('show');
  document.body.classList.add('dm-open');
  document.body.style.overflow = 'hidden';
  if (!dmFirstLoaded) dmShowLoading();
  renderDmModal(true);
  if (cloudClient && !cloudLocalMode) await loadDmFromCloud(true);
  if (dmModalOpen() && dmPeer && dmPeer.id === peer.id) renderDmModal(true);
  if (input && window.matchMedia && window.matchMedia('(min-width: 700px)').matches) {
    setTimeout(() => { try { input.focus(); } catch (_) {} }, 80);
  }
}
function closeDm() {
  const modal = $('#dmModal');
  if (modal) modal.classList.remove('show');
  document.body.classList.remove('dm-open');
  document.body.style.overflow = '';
  dmPeer = null;
  dmPending = { images: [], files: [] };
  renderDmPending();
}
async function sendDmMessage() {
  if (!dmPeer) return;
  const input = $('#dmInput');
  const content = (input && input.value.trim()) || '';
  if (!content && !dmPending.images.length && !dmPending.files.length) {
    toast('请输入私聊内容，或添加图片/文件', 'error');
    if (input) input.focus();
    return;
  }
  const totalErr = attachTotalError(attachCharsOf(dmPending.images, dmPending.files));
  if (totalErr) { toast(totalErr, 'error'); return; }
  const p = getChatProfile();
  const peer = dmPeer;
  const msg = {
    id: uid(),
    fromId: AUTHOR.id,
    toId: peer.id,
    fromName: p.name,
    fromEmoji: p.emoji,
    fromColor: p.color,
    toName: peer.name,
    toEmoji: peer.avatar,
    toColor: peer.color,
    content,
    images: dmPending.images.slice(),
    files: dmPending.files.slice(),
    createdAt: Date.now()
  };
  const form = $('#dmForm');
  const btn = form ? form.querySelector('button[type="submit"]') : null;
  if (btn) { btn.disabled = true; btn.textContent = '发送中…'; }
  try {
    if (cloudLocalMode || !cloudClient) {
      DM_MESSAGES.push(msg);
      DM_MESSAGES.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
      dmSaveLocal();
      if (input) { input.value = ''; input.style.height = 'auto'; }
      dmPending = { images: [], files: [] };
      renderDmPending();
      renderDmModal(true);
      toast('私聊消息已发送（本机模式）');
      return;
    }
    const { error } = await cloudClient.database.from('class_items').insert({
      module: 'dm',
      item_id: msg.id,
      author_id: msg.fromId,
      author_name: msg.fromName,
      payload: msg
    });
    if (error) throw error;
    DM_MESSAGES.push(msg);
    DM_MESSAGES.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0));
    if (input) { input.value = ''; input.style.height = 'auto'; }
    dmPending = { images: [], files: [] };
    renderDmPending();
    renderDmModal(true);
    dmCloudSig = null;
    loadDmFromCloud(true);
    toast('私聊消息已发送');
  } catch (err) {
    console.warn('发送私聊消息失败', err);
    toast('私聊发送失败，请检查网络或附件是否过大后重试', 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '发送'; }
  }
}

$('#dmClose')?.addEventListener('click', closeDm);
$('#dmMask')?.addEventListener('click', closeDm);
$('#dmForm')?.addEventListener('submit', e => { e.preventDefault(); sendDmMessage(); });
$('#dmInput')?.addEventListener('input', e => {
  const t = e.target;
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight, 120) + 'px';
});
$('#dmInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $('#dmForm').requestSubmit();
  }
});
$('#dmImgBtn')?.addEventListener('click', () => $('#dmImageInput').click());
$('#dmFileBtn')?.addEventListener('click', () => $('#dmFileInput').click());
$('#dmImageInput')?.addEventListener('change', async e => {
  const input = e.target;
  stopHarvestPolling(input);
  const files = await filesFromInput(input);
  try { input.value = ''; } catch (err) { /* ignore */ }
  if (!files.length) return;
  let added = 0;
  const errs = [];
  for (const f of files) {
    try {
      const dataUrl = await readImage(f);
      const totalErr = attachTotalError(attachCharsOf(dmPending.images.concat([dataUrl]), dmPending.files));
      if (totalErr) { errs.push(`「${f.name}」未添加：${totalErr}`); continue; }
      dmPending.images.push(dataUrl); added++;
    } catch (err) { errs.push(`「${f.name}」${err.message || '图片读取失败'}`); }
  }
  if (added) renderDmPending();
  if (errs.length) toast(errs[0], 'error');
  else if (added) toast(`已添加 ${added} 张图片（已自动压缩）`);
});
$('#dmFileInput')?.addEventListener('change', async e => {
  const input = e.target;
  stopHarvestPolling(input);
  const files = await filesFromInput(input);
  try { input.value = ''; } catch (err) { /* ignore */ }
  if (!files.length) return;
  let added = 0;
  const errs = [];
  for (const f of files) {
    if (isImageFile(f)) {
      try {
        const dataUrl = await readImage(f);
        const totalErr = attachTotalError(attachCharsOf(dmPending.images.concat([dataUrl]), dmPending.files));
        if (totalErr) { errs.push(`「${f.name}」未添加：${totalErr}`); continue; }
        dmPending.images.push(dataUrl); added++;
      } catch (err) { errs.push(`「${f.name}」${err.message || '图片读取失败'}`); }
      continue;
    }
    if (isVideoLikeFile(f)) { errs.push(`「${f.name}」是视频，请点「🎬 视频」按钮添加（5MB 以内直接播放；较长视频登录后上传到云存储）`); continue; }
    if (f.size > MAX_BYTES) { errs.push(`「${f.name}」超过 8MB，无法上传`); continue; }
    try {
      const doc = await readFileAsDataURL(f);
      const totalErr = attachTotalError(attachCharsOf(dmPending.images, dmPending.files.concat([doc])));
      if (totalErr) { errs.push(`「${f.name}」未添加：${totalErr}`); continue; }
      dmPending.files.push(doc); added++;
    } catch (err) { errs.push(`「${f.name}」文件读取失败`); }
  }
  if (added) renderDmPending();
  if (errs.length) toast(errs[0], 'error');
  else if (added) toast(`已添加 ${added} 个附件`);
});
$('#dmPending')?.addEventListener('click', e => {
  const imgBtn = e.target.closest('[data-remove-dm-img]');
  if (imgBtn) {
    dmPending.images.splice(Number(imgBtn.getAttribute('data-remove-dm-img')), 1);
    renderDmPending();
    return;
  }
  const fileBtn = e.target.closest('[data-remove-dm-file]');
  if (fileBtn) {
    const removed = dmPending.files.splice(Number(fileBtn.getAttribute('data-remove-dm-file')), 1)[0];
    if (isCloudVideo(removed)) deleteCloudVideosQuiet([removed.path]);
    renderDmPending();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && dmModalOpen()) closeDm();
});


/* ---------- 新闻详情弹窗 ---------- */
function openNewsModal(id) {
  const n = DB.news.find(x => x.id === id);
  if (!n || n.revoked) return;
  $('#newsModalTitle').textContent = n.title;
  const metaHtml = `<div class="news-detail__meta">
      <span>👤 ${esc(n.publisher)}</span>
      ${n.position ? `<span>🏷 ${esc(n.position)}</span>` : ''}
      <span>📅 ${fmtDate(n.date)}</span>
    </div>`;
  const contentHtml = n.content
    ? `<div class="news-detail__content">${esc(n.content)}</div>`
    : '<div class="news-detail__content news-detail__content--empty">（该新闻暂无文字内容）</div>';
  $('#newsModalBody').innerHTML = metaHtml + contentHtml + mediaHTML(n);
  $('#newsModal').classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeNewsModal() {
  $('#newsModal').classList.remove('show');
  document.body.style.overflow = '';
  pauseAllVideos();
}
function bindNewsCards(container) {
  if (!container) return;
  container.addEventListener('click', e => {
    // 卡片里的「查看详情」按钮
    const more = e.target.closest('[data-open-news]');
    if (more) {
      const card = more.closest('[data-news]');
      if (card && !card.classList.contains('scard--revoked')) openNewsModal(card.getAttribute('data-news'));
      return;
    }
    // 收到/评论/输入框/编辑删除/图片（点击封面图片是放大查看）不触发详情弹窗
    if (e.target.closest('a, button, input, textarea, select, form, [data-social-ui], [data-del], [data-edit], [data-lightbox], [data-vstage]')) return;
    const card = e.target.closest('[data-news]');
    if (card && !card.classList.contains('scard--revoked')) openNewsModal(card.getAttribute('data-news'));
  });
  container.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('a, button, input, textarea, select, form, [data-social-ui], [data-lightbox], [data-vstage]')) return;
    const card = e.target.closest('[data-news]');
    if (card && !card.classList.contains('scard--revoked')) { e.preventDefault(); openNewsModal(card.getAttribute('data-news')); }
  });
}
bindNewsCards($('#newsList'));
bindNewsCards($('#recentNews'));

/* ---------- 生活分享详情弹窗 ---------- */
function openLifeModal(id) {
  const n = (DB.life || []).find(x => x.id === id);
  if (!n || n.revoked) return;
  $('#lifeModalTitle').textContent = n.title;
  const metaHtml = `<div class="news-detail__meta">
      <span>👤 ${esc(n.publisher)}</span>
      <span>📅 ${fmtDate(n.date)}</span>
    </div>`;
  const contentHtml = n.content
    ? `<div class="news-detail__content">${esc(n.content)}</div>`
    : '<div class="news-detail__content news-detail__content--empty">（该分享暂无文字内容）</div>';
  $('#lifeModalBody').innerHTML = metaHtml + contentHtml + mediaHTML(n);
  $('#lifeModal').classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeLifeModal() {
  $('#lifeModal').classList.remove('show');
  document.body.style.overflow = '';
  pauseAllVideos();
}
function bindLifeCards(container) {
  if (!container) return;
  container.addEventListener('click', e => {
    // 卡片里的「查看详情」按钮
    const more = e.target.closest('[data-open-life]');
    if (more) {
      const card = more.closest('[data-life]');
      if (card) openLifeModal(card.getAttribute('data-life'));
      return;
    }
    // 点赞/评论/输入框/编辑删除/图片（点击封面图片是放大查看）不触发详情弹窗
    if (e.target.closest('a, button, input, textarea, select, form, [data-social-ui], [data-del], [data-edit], [data-lightbox], [data-vstage]')) return;
    const card = e.target.closest('[data-life]');
    if (card && !card.classList.contains('scard--revoked')) openLifeModal(card.getAttribute('data-life'));
  });
  container.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target.closest('a, button, input, textarea, select, form, [data-social-ui], [data-lightbox], [data-vstage]')) return;
    const card = e.target.closest('[data-life]');
    if (card && !card.classList.contains('scard--revoked')) { e.preventDefault(); openLifeModal(card.getAttribute('data-life')); }
  });
}
bindLifeCards($('#lifeList'));
$('#lifeModalClose')?.addEventListener('click', closeLifeModal);
$('#lifeModalMask')?.addEventListener('click', closeLifeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLifeModal(); });

/* ---------- 管理员长按撤回：班级新闻 / 班级反馈 / 生活分享 ---------- */
function revokeContent(store, id) {
  if (!isAdmin()) { toast('只有管理员可以撤回内容', 'error'); return; }
  if (store !== 'news' && store !== 'feedback' && store !== 'life') return;
  const item = (DB[store] || []).find(x => x.id === id);
  if (!item || item.revoked) return;
  if (isMine(item)) { toast('这是本机发布的内容，请用「删除」按钮处理', 'error'); return; }
  const label = store === 'news' ? '这条班级新闻' : (store === 'life' ? '这条生活分享' : '这条班级反馈');
  if (!confirm(`确定撤回${label}吗？撤回后原内容对所有人隐藏，发布者界面上会显示「该内容被管理员撤回了，请注意内容合理性」。`)) return;
  const oldCloudPaths = cloudVideoPathsOf(item.files);
  // 清空原内容（文字、图片、附件），只保留撤回标记与发布时间等占位信息，随班级数据一起同步到云端
  if (store === 'news' || store === 'life') {
    item.title = ''; item.content = ''; item.images = []; item.files = [];
  } else {
    item.content = ''; item.images = []; item.files = [];
  }
  if (store === 'news' || store === 'life' || store === 'feedback') { item.likes = []; item.comments = []; }
  item.revoked = true;
  item.revokedAt = Date.now();
  item.revokedBy = 'admin';
  if (save()) {
    deleteCloudVideosQuiet(oldCloudPaths);
    renderAll();
    toast('已撤回该内容');
  }
}

function bindAdminLongPress(container, itemSel, getTarget) {
  if (!container) return;
  let timer = null;
  let start = null;
  let info = null;
  const cancel = () => { if (timer) clearTimeout(timer); timer = null; start = null; info = null; };
  container.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('a, button, input, textarea, select, form, [data-lightbox], [data-social-ui], [data-vstage]')) return;
    const el = e.target.closest(itemSel);
    if (!el) return;
    closeChatMenu();
    cancel();
    const target = getTarget(el);
    if (!target) return;
    const px = e.clientX, py = e.clientY;
    start = { x: px, y: py };
    info = target;
    timer = setTimeout(() => {
      timer = null; start = null;
      const targetInfo = info;   // 先取出目标（松手时 cancel 会清空 info）
      if (!targetInfo) return;
      openActionMenu('撤回该内容', px, py, () => revokeContent(targetInfo.store, targetInfo.id));
    }, 520);
  });
  container.addEventListener('pointermove', e => {
    if (!timer || !start) return;
    if (Math.abs(e.clientX - start.x) > 8 || Math.abs(e.clientY - start.y) > 8) cancel();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => container.addEventListener(ev, cancel));
  container.addEventListener('contextmenu', e => { if (isAdmin() && e.target.closest(itemSel)) e.preventDefault(); });
  // 长按菜单打开期间、或菜单刚关闭时，拦截紧随其后的 click（避免误打开新闻详情或触发其他操作）
  container.addEventListener('click', e => {
    const menu = $('#chatMenu');
    if ((menu && !menu.hidden) || Date.now() - menuClosedAt < 350) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}

const newsRevokeTarget = el => {
  const n = (DB.news || []).find(x => x.id === el.getAttribute('data-news'));
  if (!n || n.revoked || !isAdmin() || isMine(n)) return null;
  return { store: 'news', id: n.id };
};
const feedbackRevokeTarget = el => {
  const f = (DB.feedback || []).find(x => x.id === el.getAttribute('data-feedback'));
  if (!f || f.revoked || !isAdmin() || isMine(f)) return null;
  return { store: 'feedback', id: f.id };
};
const lifeRevokeTarget = el => {
  const n = (DB.life || []).find(x => x.id === el.getAttribute('data-life'));
  if (!n || n.revoked || !isAdmin() || isMine(n)) return null;
  return { store: 'life', id: n.id };
};
bindAdminLongPress($('#newsList'), '.scard[data-news]', newsRevokeTarget);
bindAdminLongPress($('#recentNews'), '.scard[data-news]', newsRevokeTarget);
bindAdminLongPress($('#feedbackList'), '.scard[data-feedback]', feedbackRevokeTarget);
bindAdminLongPress($('#lifeList'), '.scard[data-life]', lifeRevokeTarget);

$('#newsModalClose').addEventListener('click', closeNewsModal);
$('#newsModalMask').addEventListener('click', closeNewsModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNewsModal(); });

/* ---------- 渲染辅助 ---------- */
/* ---------- 附件预览 / 下载（兼容手机浏览器，避免 data: 链接在手机上无响应） ---------- */
const FILE_PREVIEW_EXT = ['pdf', 'txt', 'md', 'csv', 'json', 'log', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'mp4', 'webm', 'mov', 'mp3', 'wav', 'ogg', 'm4a', 'aac'];
const fileRegistry = new Map();
const fileStringKeys = new Map();
let fileKeySeq = 0;

function fileInfoOf(f) {
  if (typeof f === 'string') return { name: '附件', url: f };
  if (f && typeof f === 'object') return { name: f.name || '附件', url: f.data || '' };
  return { name: '附件', url: '' };
}
function fileExtOf(name) { return (String(name || '').split('.').pop() || '').toLowerCase(); }

// 给内存中的附件对象分配一个短编号，DOM 里只放编号，避免把几 MB 的 data URL 重复写进属性
function fileKeyOf(f) {
  const info = fileInfoOf(f);
  if (!info.url) return '';
  if (f && typeof f === 'object') {
    let key = f.__cs4FileKey;
    if (!key) {
      key = 'f' + (++fileKeySeq);
      try { Object.defineProperty(f, '__cs4FileKey', { value: key, enumerable: false, configurable: true, writable: true }); }
      catch (e) { return ''; }
    }
    fileRegistry.set(key, info);
    return key;
  }
  if (!fileStringKeys.has(info.url)) {
    const key = 's' + (++fileKeySeq);
    fileStringKeys.set(info.url, key);
    fileRegistry.set(key, info);
  }
  return fileStringKeys.get(info.url);
}

/* ---------- 视频附件：舞台渲染与点击播放（全站发布板块通用） ---------- */
function isVideoRef(f) {
  if (!f || typeof f !== 'object' || f.kind !== 'video') return false;
  if (typeof f.data === 'string' && f.data) return true;
  return !!(f.cloud && typeof f.path === 'string' && f.path);
}
function isCloudVideo(f) {
  return !!(f && typeof f === 'object' && f.kind === 'video' && f.cloud && typeof f.path === 'string' && f.path);
}
function cloudVideoPathsOf(list) {
  return (Array.isArray(list) ? list : []).filter(isCloudVideo).map(f => f.path);
}
function deleteCloudVideosQuiet(paths) {
  const list = (paths || []).filter(Boolean);
  if (!list.length) return;
  if (window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
    try { CS4Auth.deleteVideos(list); } catch (e) { /* ignore */ }
  }
}
function fmtVideoDur(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
/* 每个内嵌视频条目缓存一个 Blob URL，避免把大段 data URL 写进 DOM 字符串（云端视频不需要） */
function videoBlobUrlOf(v) {
  if (!v || isCloudVideo(v)) return '';
  try {
    if (!v.__cs4BlobUrl) {
      Object.defineProperty(v, '__cs4BlobUrl', {
        value: URL.createObjectURL(dataUrlToBlob(v.data)),
        enumerable: false,
        configurable: true,
        writable: true
      });
    }
    return v.__cs4BlobUrl;
  } catch (e) {
    return typeof v.data === 'string' ? v.data : '';
  }
}
function videoStageHTML(v, extraClass) {
  if (!isVideoRef(v)) return '';
  const cloud = isCloudVideo(v);
  const src = cloud ? '' : videoBlobUrlOf(v);
  const poster = v.poster ? ` poster="${esc(v.poster)}"` : '';
  const dur = v.duration ? `<span class="vstage__dur">${fmtVideoDur(v.duration)}</span>` : '';
  const cloudAttrs = cloud ? ` data-vcloud="1" data-vpath="${esc(v.path)}"` : ` src="${esc(src)}"`;
  const preload = cloud ? 'none' : 'metadata';
  const badge = cloud
    ? `<span class="vstage__badge vstage__badge--cloud"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.2 18.5h9.6a4 4 0 0 0 .7-7.94A6 6 0 0 0 6 9.9a4.3 4.3 0 0 0 1.2 8.6z"/><path d="M9.8 13.4l4.8 2.8-4.8 2.8z" fill="currentColor" stroke="none"/></svg>长视频</span>`
    : `<span class="vstage__badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3.2"/><path d="M10 9.3l4.6 2.7-4.6 2.7z" fill="currentColor" stroke="none"/></svg>视频</span>`;
  return `<div class="vstage${cloud ? ' vstage--cloud' : ''}${extraClass ? ' ' + extraClass : ''}" data-vstage${cloud ? ' title="点击播放：长视频首次播放需登录一次，登录后即可观看"' : ''}>
    <video class="vstage__video" preload="${preload}" playsinline webkit-playsinline x5-playsinline${poster}${cloudAttrs}></video>
    <button type="button" class="vstage__play" data-vplay aria-label="播放视频" title="点击播放"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.4v13.2a1 1 0 0 0 1.53.85l10.1-6.6a1 1 0 0 0 0-1.7L9.53 4.55A1 1 0 0 0 8 5.4z" fill="currentColor"/></svg></button>
    ${badge}${dur}
    <span class="vstage__loading" aria-hidden="true"><i></i><b>加载中…</b></span>
  </div>`;
}
function firstVideoOf(item) {
  const files = item && Array.isArray(item.files) ? item.files : [];
  for (const f of files) if (isVideoRef(f)) return f;
  return null;
}
/* 卡片里的视频：仅展示第一条视频 */
function cardVideoHTML(item) {
  const v = firstVideoOf(item);
  return v ? videoStageHTML(v, 'vstage--card') : '';
}
function pauseAllVideos(except) {
  $$('.vstage__video, .file-preview__video').forEach(v => {
    if (v === except) return;
    try { if (!v.paused) v.pause(); } catch (e) { /* ignore */ }
  });
}
function bindStageVideoEvents(stage, video) {
  if (stage._videoBound) return;
  stage._videoBound = true;
  video.addEventListener('play', () => { stage.classList.add('is-started', 'is-playing'); stage.classList.remove('is-ended'); });
  video.addEventListener('playing', () => { stage.classList.add('is-playing'); stage.classList.remove('is-ended'); });
  video.addEventListener('pause', () => {
    stage.classList.remove('is-playing');
    stage.classList.toggle('is-ended', !!video.ended);
  });
  video.addEventListener('ended', () => { stage.classList.remove('is-playing'); stage.classList.add('is-ended'); });
  video.addEventListener('error', () => {
    stage.classList.remove('is-playing');
    if (video.hasAttribute('data-vcloud') && video.getAttribute('src')) {
      // 云端视频播放地址过期或加载失败：清掉地址，下次点击重新签名
      const path = video.getAttribute('data-vpath') || '';
      try { video.pause(); } catch (e) { /* ignore */ }
      video.removeAttribute('src');
      try { video.load(); } catch (e) { /* ignore */ }
      stage.classList.remove('is-started', 'is-ended');
      if (window.CS4Auth && typeof CS4Auth.forgetVideoUrl === 'function') {
        try { CS4Auth.forgetVideoUrl(path); } catch (e) { /* ignore */ }
      }
      toast('视频加载失败：请检查网络，或确认视频为 MP4（H.264）格式', 'error');
    }
  });
}
function startStagePlayback(stage, video) {
  bindStageVideoEvents(stage, video);
  try { video.controls = true; } catch (e) { /* ignore */ }
  stage.classList.add('is-started');
  pauseAllVideos(video);
  const onPlayFail = err => {
    stage.classList.remove('is-playing');
    const name = err && err.name;
    if (name === 'NotAllowedError') {
      // 手机浏览器（尤其 iOS）在异步换取长视频播放地址后不允许自动起播：保留播放按钮，再点一下即可
      toast('视频已加载，请再点一下播放按钮开始播放');
    } else if (name !== 'AbortError') {
      toast('视频播放失败，请稍后重试', 'error');
    }
  };
  try {
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(onPlayFail);
  } catch (e) {
    onPlayFail(e);
  }
}
function playStageVideo(stage) {
  const video = stage.querySelector('video.vstage__video');
  if (!video) return;
  if (stage._videoLoading) return;
  // 云端长视频：首次播放前先登录并换取临时播放地址（登录一次即可，之后直接播放）
  if (video.hasAttribute('data-vcloud') && !video.getAttribute('src')) {
    if (!window.CS4Auth || typeof CS4Auth.ensureVideoUrl !== 'function') {
      toast('登录组件未加载，请刷新页面后重试', 'error');
      return;
    }
    stage._videoLoading = true;
    stage.classList.add('is-loading');
    Promise.resolve()
      .then(() => CS4Auth.ensureVideoUrl(video.getAttribute('data-vpath') || ''))
      .then(url => {
        stage._videoLoading = false;
        stage.classList.remove('is-loading');
        if (!stage.isConnected) return;
        video.src = url;
        startStagePlayback(stage, video);
      })
      .catch(err => {
        stage._videoLoading = false;
        stage.classList.remove('is-loading');
        toast((err && err.message) || '视频加载失败，请稍后重试', 'error');
      });
    return;
  }
  startStagePlayback(stage, video);
}
// 点击任意视频舞台：播放 / 暂停（开始播放后显示浏览器原生控制条，可拖动进度、全屏、调音量）
document.addEventListener('click', e => {
  if (!e.target.closest) return;
  const stage = e.target.closest('[data-vstage]');
  if (!stage) return;
  const video = stage.querySelector('video.vstage__video');
  if (!video) return;
  if (stage._videoLoading) return;
  const playBtn = e.target.closest('[data-vplay]');
  const onVideo = !!e.target.closest('video');
  // 已出现原生控制条时，点击视频画面或控制条交给浏览器本身处理
  if (onVideo && video.controls) return;
  if (video.paused || video.ended) {
    playStageVideo(stage);
  } else if (playBtn || !onVideo) {
    try { video.pause(); } catch (err) { /* ignore */ }
  }
});

function fileRowHTML(f) {
  const info = fileInfoOf(f);
  const key = fileKeyOf(f);
  return `<div class="file-row">
    <span class="file-row__icon">📎</span>
    <span class="file-row__name" title="${esc(info.name)}">${esc(info.name)}</span>
    <button type="button" class="file-row__act" data-file-act="preview" data-file-key="${esc(key)}">预览</button>
    <button type="button" class="file-row__act file-row__act--dl" data-file-act="download" data-file-key="${esc(key)}">下载</button>
  </div>`;
}

// 把 data: URL 还原成二进制 Blob（手机浏览器不允许直接打开 data: 链接）
function dataUrlToBlob(dataUrl) {
  const str = String(dataUrl || '');
  const m = /^data:([^,]*),([\s\S]*)$/.exec(str);
  if (!m) throw new Error('文件数据格式不正确');
  const meta = m[1] || '';
  const isBase64 = /;base64/i.test(meta);
  const mime = meta.replace(/;base64/i, '').split(';')[0] || 'application/octet-stream';
  let bytes;
  if (isBase64) {
    const bin = atob(m[2]);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else {
    bytes = new TextEncoder().encode(decodeURIComponent(m[2]));
  }
  return new Blob([bytes], { type: mime });
}

function readBlobText(blob) {
  if (blob && typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ''));
    r.onerror = () => reject(new Error('读取文本失败'));
    r.readAsText(blob);
  });
}

function isWeChatUA() { return /MicroMessenger/i.test(navigator.userAgent || ''); }

// 逐个加载本地预览组件，超时/失败后由调用方决定是否换源或降级
function loadScriptOnce(src, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    let done = false;
    const timer = setTimeout(() => {
      if (done) return; done = true;
      try { s.remove(); } catch (e) {}
      reject(new Error('加载超时'));
    }, timeoutMs);
    s.src = src;
    s.onload = () => { if (done) return; done = true; clearTimeout(timer); resolve(); };
    s.onerror = () => {
      if (done) return; done = true; clearTimeout(timer);
      try { s.remove(); } catch (e) {}
      reject(new Error('加载失败'));
    };
    document.head.appendChild(s);
  });
}

function readBlobBuffer(blob) {
  if (blob && typeof blob.arrayBuffer === 'function') return blob.arrayBuffer();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('读取文件失败'));
    r.readAsArrayBuffer(blob);
  });
}

/* PDF 组件优先用随站点一起部署的本地文件，避免微信/国内网络加载 CDN 失败导致一直转圈 */
const PDFJS_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
let pdfJsLoader = null;
function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfJsLoader) return pdfJsLoader;
  pdfJsLoader = (async () => {
    try {
      await loadScriptOnce('assets/pdfjs/pdf.min.js?v=20261223s', 9000);
    } catch (e) {
      await loadScriptOnce(PDFJS_CDN + 'pdf.min.js', 18000);
    }
    if (!window.pdfjsLib) throw new Error('PDF 组件加载失败');
    // worker 优先用同源本地文件（本地双击打开时改用 CDN）
    try {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = location.protocol === 'file:'
        ? PDFJS_CDN + 'pdf.worker.min.js'
        : new URL('assets/pdfjs/pdf.worker.min.js', location.href).href;
    } catch (e) { /* ignore */ }
    return window.pdfjsLib;
  })().catch(err => { pdfJsLoader = null; throw err; });
  return pdfJsLoader;
}

let mammothLoader = null;
function loadMammoth() {
  if (window.mammoth) return Promise.resolve(window.mammoth);
  if (!mammothLoader) {
    mammothLoader = loadScriptOnce('assets/vendor/mammoth.browser.min.js?v=20261223s', 15000).then(() => {
      if (!window.mammoth) throw new Error('Word 预览组件加载失败');
      return window.mammoth;
    }).catch(err => { mammothLoader = null; throw err; });
  }
  return mammothLoader;
}

let xlsxLoader = null;
function loadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!xlsxLoader) {
    xlsxLoader = loadScriptOnce('assets/vendor/xlsx.full.min.js?v=20261223s', 15000).then(() => {
      if (!window.XLSX) throw new Error('Excel 预览组件加载失败');
      return window.XLSX;
    }).catch(err => { xlsxLoader = null; throw err; });
  }
  return xlsxLoader;
}

// 去掉 Word 转出来的 HTML 里的脚本与事件属性，只保留排版内容
function sanitizeDocFragment(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html || '';
  tpl.content.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(el => el.remove());
  tpl.content.querySelectorAll('*').forEach(el => {
    Array.from(el.attributes).forEach(attr => {
      if (/^on/i.test(attr.name)) el.removeAttribute(attr.name);
      if ((attr.name === 'href' || attr.name === 'src') && /^\s*javascript:/i.test(attr.value)) el.removeAttribute(attr.name);
    });
  });
  return tpl.content;
}

async function renderDocxPreview(container, blob) {
  const lib = await loadMammoth();
  const buf = await readBlobBuffer(blob);
  const res = await lib.convertToHtml({ arrayBuffer: buf });
  const frag = sanitizeDocFragment((res && res.value) || '');
  const wrap = document.createElement('div');
  wrap.className = 'file-preview__doc';
  if (!frag.textContent.trim() && !frag.querySelector('img,table')) {
    wrap.innerHTML = '<p class="file-preview__note">没有读到可显示的文字内容，可下载后用 Word 打开。</p>';
  } else {
    wrap.appendChild(frag);
  }
  container.innerHTML = '';
  container.appendChild(wrap);
}

async function renderXlsxPreview(container, blob) {
  const lib = await loadXlsx();
  const buf = await readBlobBuffer(blob);
  const wb = lib.read(new Uint8Array(buf), { type: 'array' });
  const names = (wb.SheetNames || []).slice(0, 3);
  container.innerHTML = '';
  if (!names.length) {
    container.innerHTML = '<div class="file-preview__fallback">表格里没有可显示的内容，可下载后查看。</div>';
    return;
  }
  names.forEach(nm => {
    const title = document.createElement('div');
    title.className = 'file-preview__sheet-title';
    title.textContent = nm;
    const wrap = document.createElement('div');
    wrap.className = 'file-preview__sheet';
    try {
      const html = lib.utils.sheet_to_html(wb.Sheets[nm], { editable: false });
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const table = doc.querySelector('table');
      if (table) wrap.appendChild(document.importNode(table, true));
    } catch (e) { /* 单个工作表失败不影响其他 */ }
    container.appendChild(title);
    container.appendChild(wrap);
  });
  if ((wb.SheetNames || []).length > 3) {
    const note = document.createElement('p');
    note.className = 'file-preview__note';
    note.textContent = `共 ${wb.SheetNames.length} 个工作表，在线仅预览前 3 个，完整内容请下载查看。`;
    container.appendChild(note);
  }
}

async function renderPdfPreview(container, blob) {
  const lib = await loadPdfJs();
  const data = new Uint8Array(await readBlobBuffer(blob));
  const pdf = await lib.getDocument({ data }).promise;
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'file-pdf';
  container.appendChild(wrap);
  const total = pdf.numPages;
  const maxPages = Math.min(total, 40);
  for (let n = 1; n <= maxPages; n++) {
    const page = await pdf.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const avail = Math.max(240, Math.min((container.clientWidth || 360) - 20, 740));
    const scale = Math.min(2.2, Math.max(0.5, avail / base.width));
    const vp = page.getViewport({ scale });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.className = 'file-pdf__page';
    canvas.width = Math.floor(vp.width * dpr);
    canvas.height = Math.floor(vp.height * dpr);
    canvas.style.width = Math.floor(vp.width) + 'px';
    canvas.style.height = Math.floor(vp.height) + 'px';
    wrap.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  }
  if (total > maxPages) {
    const note = document.createElement('div');
    note.className = 'file-preview__note';
    note.textContent = `共 ${total} 页，在线仅预览前 ${maxPages} 页，完整内容请下载查看。`;
    wrap.appendChild(note);
  }
}

let filePreviewObjectUrl = '';
function closeFileModal() {
  const modal = $('#fileModal');
  if (modal) modal.classList.remove('show');
  if (document.body.style.overflow === 'hidden') document.body.style.overflow = '';
  const body = $('#fileModalBody');
  if (body) body.innerHTML = '';
  if (filePreviewObjectUrl) {
    try { URL.revokeObjectURL(filePreviewObjectUrl); } catch (e) {}
    filePreviewObjectUrl = '';
  }
}

async function openFilePreview(key) {
  const meta = fileRegistry.get(key);
  if (!meta || !meta.url) { toast('找不到文件数据，请刷新后重试', 'error'); return; }
  const name = meta.name || '附件';
  const ext = fileExtOf(name);
  const isRemote = /^https?:\/\//i.test(meta.url);
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
  const modal = $('#fileModal');
  const body = $('#fileModalBody');
  const foot = $('#fileModalFoot');
  if (!modal || !body || !foot) return;
  closeFileModal();
  $('#fileModalTitle').textContent = name;
  foot.innerHTML = `<button type="button" class="btn btn--primary file-modal__dl" data-file-act="download" data-file-key="${esc(key)}">⬇ 保存到本机</button>` +
    (isWeChat ? '<span class="file-modal__tip">微信内若无法保存文件，请点击右上角「···」选择「在浏览器打开」后再下载</span>' : '');
  body.innerHTML = '<div class="file-preview__loading">正在打开…</div>';
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';

  let blob = null;
  let blobUrl = meta.url;
  if (!isRemote) {
    try {
      blob = dataUrlToBlob(meta.url);
      blobUrl = URL.createObjectURL(blob);
      filePreviewObjectUrl = blobUrl;
    } catch (err) {
      body.innerHTML = `<div class="file-preview__fallback">⚠️ 无法读取该文件：${esc(err.message || '数据异常')}</div>`;
      return;
    }
  }
  try {
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) {
      body.innerHTML = `<img class="file-preview__img" alt="${esc(name)}" src="${blobUrl}" />`;
    } else if (ext === 'pdf') {
      try {
        if (!blob) throw new Error('远程 PDF 暂用内嵌预览');
        await renderPdfPreview(body, blob);
      } catch (err) {
        console.warn('PDF 在线渲染失败，改用内嵌预览', err);
        body.innerHTML = `<iframe class="file-preview__frame" src="${blobUrl}#view=FitH" title="${esc(name)}"></iframe>` +
          '<p class="file-preview__note">若上方没有显示，请点击下方「保存到本机」，或在浏览器中打开后查看。</p>';
      }
    } else if (ext === 'docx') {
      try {
        if (!blob) throw new Error('需要完整文件数据');
        await renderDocxPreview(body, blob);
      } catch (err) {
        console.warn('Word 在线预览失败', err);
        body.innerHTML = '<div class="file-preview__fallback">⚠️ 这个 Word 文档无法在线预览（可能是旧版 .doc 或文件较特殊）。<br>请点击下方「保存到本机」下载后用 Word / WPS 打开。</div>';
      }
    } else if (['xlsx', 'xls'].includes(ext)) {
      try {
        if (!blob) throw new Error('需要完整文件数据');
        await renderXlsxPreview(body, blob);
      } catch (err) {
        console.warn('Excel 在线预览失败', err);
        body.innerHTML = '<div class="file-preview__fallback">⚠️ 这个表格无法在线预览（可能是加密文件或格式较特殊）。<br>请点击下方「保存到本机」下载后用 Excel / WPS 打开。</div>';
      }
    } else if (['mp4', 'webm', 'mov'].includes(ext)) {
      body.innerHTML = `<video class="file-preview__video" src="${blobUrl}" controls playsinline preload="metadata"></video>`;
    } else if (['mp3', 'wav', 'ogg', 'm4a', 'aac'].includes(ext)) {
      body.innerHTML = `<div class="file-preview__audio"><div class="file-preview__audio-icon">🎵</div><audio src="${blobUrl}" controls preload="metadata"></audio></div>`;
    } else if (['txt', 'md', 'csv', 'json', 'log'].includes(ext)) {
      let text = '';
      if (blob) text = await readBlobText(blob);
      else text = await fetch(blobUrl).then(r => r.text());
      if (text.length > 200000) text = text.slice(0, 200000) + '\n\n……（内容较长，仅预览前 200000 字，完整内容请下载查看）';
      body.innerHTML = '';
      const pre = document.createElement('pre');
      pre.className = 'file-preview__text';
      pre.textContent = text;
      body.appendChild(pre);
    } else {
      body.innerHTML = '<div class="file-preview__fallback">该格式暂不支持在线预览，请点击下方「保存到本机」下载后查看。</div>';
    }
  } catch (err) {
    console.warn('附件预览失败', err);
    body.innerHTML = `<div class="file-preview__fallback">⚠️ 预览失败：${esc(err.message || '未知错误')}<br>请点击下方「保存到本机」下载后查看。</div>`;
  }
}

// 微信内系统不允许网页直接保存 blob 文件，这里给出清晰的图文操作指引
function showSaveGuide(name) {
  const modal = $('#saveGuideModal');
  if (!modal) { toast('微信内不能直接保存：请点右上角「···」→「在浏览器打开」后再下载', 'error'); return; }
  const nameEl = $('#saveGuideName');
  if (nameEl) nameEl.textContent = name ? `要保存的文件：${name}` : '';
  modal.classList.add('show');
}
function closeSaveGuide() {
  const modal = $('#saveGuideModal');
  if (modal) modal.classList.remove('show');
}

function triggerBlobDownload(url, name) {
  const a = document.createElement('a');
  a.href = url; a.download = name; a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  try { a.click(); } catch (e) { console.warn('触发下载失败', e); }
  try { a.remove(); } catch (e) { /* ignore */ }
}

// 手机系统浏览器：优先尝试系统分享面板（可“保存到文件”或发给好友）
async function tryShareBlob(name, blob) {
  try {
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    const file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
    if (!navigator.canShare({ files: [file] })) return false;
    await navigator.share({ files: [file], title: name });
    return true;
  } catch (err) {
    if (err && err.name === 'AbortError') return true; // 用户主动取消，不再重复走下载
    return false;
  }
}

async function downloadByKey(key) {
  const meta = fileRegistry.get(key);
  if (!meta || !meta.url) { toast('找不到文件数据，请刷新后重试', 'error'); return; }
  const name = meta.name || '附件';
  const weChat = isWeChatUA();
  if (/^https?:\/\//i.test(meta.url)) {
    const a = document.createElement('a');
    a.href = meta.url; a.download = name; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    return;
  }
  let blob;
  try { blob = dataUrlToBlob(meta.url); }
  catch (err) { toast('文件读取失败：' + (err.message || '数据异常'), 'error'); return; }

  // 微信里先试试能否调用系统分享（部分版本的微信/手机支持“存储到文件”）
  if (weChat) {
    const shared = await tryShareBlob(name, blob);
    if (shared) { toast('已打开系统面板，可选择「保存到文件」或发送给好友'); return; }
  }

  const url = URL.createObjectURL(blob);
  triggerBlobDownload(url, name);
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 120000);

  if (weChat) {
    showSaveGuide(name);
  } else {
    toast(`已开始下载：${name}`);
  }
}

function mediaHTML(item) {
  let html = '';
  if (item.images && item.images.length) {
    html += '<div class="item__media" data-gallery="' + esc(item.id || '') + '">' + item.images.map(src =>
      `<div class="item__img-wrap"><img class="item__img" src="${src}" data-lightbox="${src}" alt="图片" /><span class="item__zoom">🔍 点击放大</span></div>`).join('') + '</div>';
  }
  const files = (item.files || []).filter(Boolean);
  const videos = files.filter(isVideoRef);
  const docs = files.filter(f => !isVideoRef(f));
  if (videos.length) {
    html += '<div class="item__videos">' + videos.map(v => videoStageHTML(v)).join('') + '</div>';
  }
  if (docs.length) {
    html += '<div class="item__files">' + docs.map(f => fileRowHTML(f)).join('') + '</div>';
  }
  return html;
}
// 操作按钮：本人内容或管理员显示编辑/删除；其他人内容显示"他人发布"标记
function ownerActions(store, item) {
  if (!canManage(item)) {
    return `<span class="item__owner item__owner--other" title="这是别人发布的内容，只有发布者本人或管理员可以修改或删除">🔒 他人发布</span>`;
  }
  return `<button class="item__edit" data-edit data-store="${store}" data-id="${item.id}" title="编辑">编辑</button>` +
         `<button class="item__del" data-del data-store="${store}" data-id="${item.id}" title="删除">删除</button>`;
}
function delBtn(store, id) {
  return `<button class="item__del" data-del data-store="${store}" data-id="${id}" title="删除">删除</button>`;
}
function emptyHTML(text) {
  return `<div class="empty-state">${ICONS.empty}<p>${text}</p></div>`;
}
function meta(html) { return `<div class="item__meta">${html}</div>`; }

/* ---------- 各列表渲染 ---------- */
/* 班级新闻卡片：报刊票券风格（每张不同配色 + 撕历日期块 + 票根缺口），底部可「收到」/评论 */
function newsDateParts(dateStr) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(dateStr || ''));
  if (m) return { day: String(Number(m[3])).padStart(2, '0'), month: Number(m[2]) + '月' };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return { day: String(d.getDate()).padStart(2, '0'), month: (d.getMonth() + 1) + '月' };
}
function newsCardHTML(n, i, compact) {
  if (n.revoked) {
    if (compact) return '';
    return `
    <article class="scard scard--revoked" data-news="${esc(n.id)}" data-card-key="news:${esc(n.id)}">
      <div class="scard__body">
        <div class="scard__top">
          <span class="scard__pill">⚠️ 已撤回</span>
          ${n.date ? `<span class="scard__pill">📅 ${fmtDate(n.date)}</span>` : ''}
          ${n.createdAt ? `<span class="scard__time">${timeAgo(n.createdAt)}</span>` : ''}
        </div>
        <div class="scard__revoked">该内容被管理员撤回了，请注意内容合理性</div>
        <div class="scard__foot"><span class="scard__author">👤 ${esc(n.publisher || '')}</span></div>
      </div>
    </article>`;
  }
  const theme = socialThemeStyle(i);
  const images = Array.isArray(n.images) ? n.images : [];
  const badge = `<span class="ncard__badge">📰 班级新闻</span>`;
  const cover = images.length
    ? `<div class="scard__cover"><img src="${esc(images[0])}" data-lightbox="${esc(images[0])}" data-cover="news" alt="新闻图片" title="点击放大查看" loading="lazy" />${badge}${images.length > 1 ? `<span class="scard__cover-count">📷 ${images.length}</span>` : ''}</div>`
    : `<div class="scard__cover scard__cover--ph">${badge}${ICONS.news}<span class="ncard__watermark" aria-hidden="true">CLASS NEWS</span></div>`;
  const dp = newsDateParts(n.date);
  const dateBox = dp ? `<div class="ncard__datebox" title="${esc(fmtDate(n.date))}"><b>${dp.day}</b><span>${dp.month}</span></div>` : '';
  const excerpt = n.content
    ? `<p class="scard__text">${esc(n.content.slice(0, 86))}${n.content.length > 86 ? '…' : ''}</p>`
    : '<p class="scard__text scard__text--empty">点击查看详细内容</p>';
  const initial = String(n.publisher || '班').trim().slice(0, 1) || '班';
  if (compact) {
    return `
    <article class="scard scard--news scard--ticket scard--compact" data-news="${esc(n.id)}" data-card-key="news:${esc(n.id)}" role="button" tabindex="0" style="${theme}">
      ${cover}
      <div class="scard__body">
        <div class="ncard__lead">
          ${dateBox}
          <h4 class="scard__title">${esc(n.title)}</h4>
        </div>
        <div class="scard__foot">
          <span class="ncard__avatar" aria-hidden="true">${esc(initial)}</span>
          <span class="scard__author">${esc(n.publisher)}</span>
          <span class="scard__more">详情 →</span>
        </div>
      </div>
      ${socialHTML('news', n)}
    </article>`;
  }
  return `
    <article class="scard scard--news scard--ticket" data-news="${esc(n.id)}" data-card-key="news:${esc(n.id)}" role="button" tabindex="0" style="${theme}">
      ${cover}
      <div class="scard__body">
        <div class="ncard__lead">
          ${dateBox}
          <h4 class="scard__title">${esc(n.title)}</h4>
        </div>
        ${excerpt}
        ${cardVideoHTML(n)}
        <div class="scard__foot">
          <span class="ncard__avatar" aria-hidden="true">${esc(initial)}</span>
          <span class="scard__author">${esc(n.publisher)}${n.position ? ' · ' + esc(n.position) : ''}</span>
          <button type="button" class="scard__more" data-open-news>查看详情 →</button>
        </div>
      </div>
      ${socialHTML('news', n)}
    </article>`;
}

function renderNews() {
  const box = $('#newsList');
  if (!box) return;
  // 被管理员撤回的新闻：仅发布者本人能看到撤回提示，其他人看不到
  const visible = newsNewestFirst(DB.news).filter(n => !n.revoked || isMine(n));
  $('#newsCount').textContent = DB.news.filter(n => !n.revoked).length;
  const focus = captureSocialFocus(box);
  if (!visible.length) { box.innerHTML = emptyHTML('暂无新闻，快来发布第一条吧'); return; }
  box.innerHTML = visible.map((n, i) => newsCardHTML(n, i, false)).join('');
  restoreSocialFocus(box, focus);
}

/* =========================================================
   班级新闻 / 生活分享 / 班级反馈 / 竞赛管理 / 学习交流区：
   彩色卡片 + 收到(点赞) + 评论（可收起）
   ========================================================= */
const SOCIAL_UI = { news: {}, life: {}, feedback: {}, competitions: {}, talks: {}, teams: {}, study: {} };
// 每张卡片一套配色（前 14 套手工配色，超出后按黄金角生成新色，保证每张卡片背景都不一样）
const SOCIAL_THEMES = [
  { bg: 'linear-gradient(145deg,#eef6ff 0%,#d2e5ff 100%)', a: '#1a5fb4', a2: '#4d97e8', ink: '#102a47', muted: '#42586f', line: 'rgba(26,95,180,.20)' },
  { bg: 'linear-gradient(145deg,#fff8e6 0%,#ffe2a3 100%)', a: '#996a0e', a2: '#e0a838', ink: '#3b2a06', muted: '#6f5a2c', line: 'rgba(153,106,14,.22)' },
  { bg: 'linear-gradient(145deg,#fff0f5 0%,#ffd0e1 100%)', a: '#b23b70', a2: '#ec7fa7', ink: '#40142a', muted: '#7a4a5d', line: 'rgba(178,59,112,.20)' },
  { bg: 'linear-gradient(145deg,#eafaf3 0%,#c2eedb 100%)', a: '#11755f', a2: '#46b997', ink: '#0c3028', muted: '#3c655a', line: 'rgba(17,117,95,.20)' },
  { bg: 'linear-gradient(145deg,#f4efff 0%,#dccfff 100%)', a: '#5b3fa8', a2: '#9477e4', ink: '#251545', muted: '#5a4c78', line: 'rgba(91,63,168,.20)' },
  { bg: 'linear-gradient(145deg,#fff3ea 0%,#ffd3b4 100%)', a: '#b4532a', a2: '#f09155', ink: '#401e0c', muted: '#7d543f', line: 'rgba(180,83,42,.20)' },
  { bg: 'linear-gradient(145deg,#e9f9fc 0%,#c0e9f2 100%)', a: '#0e6b83', a2: '#3faec8', ink: '#0a2c37', muted: '#3b626c', line: 'rgba(14,107,131,.20)' },
  { bg: 'linear-gradient(145deg,#f7fbe7 0%,#e0f1b4 100%)', a: '#587a14', a2: '#9cc247', ink: '#26330a', muted: '#59683a', line: 'rgba(88,122,20,.20)' },
  { bg: 'linear-gradient(145deg,#fdeeee 0%,#f8caca 100%)', a: '#a52f2f', a2: '#e06767', ink: '#3f1111', muted: '#7a4848', line: 'rgba(165,47,47,.20)' },
  { bg: 'linear-gradient(145deg,#eff1ff 0%,#cdd6ff 100%)', a: '#3448ad', a2: '#7186e6', ink: '#131b47', muted: '#4a557c', line: 'rgba(52,72,173,.20)' },
  { bg: 'linear-gradient(145deg,#f8f6ec 0%,#e7e0c2 100%)', a: '#6b6120', a2: '#b5a44e', ink: '#2f2b0d', muted: '#67613f', line: 'rgba(107,97,32,.20)' },
  { bg: 'linear-gradient(145deg,#fff1ed 0%,#ffcdb8 100%)', a: '#b0472b', a2: '#f08a64', ink: '#3f180c', muted: '#7c4f40', line: 'rgba(176,71,43,.20)' },
  { bg: 'linear-gradient(145deg,#ecf7f1 0%,#cce8d7 100%)', a: '#2a6e52', a2: '#5fa886', ink: '#10301f', muted: '#476455', line: 'rgba(42,110,82,.20)' },
  { bg: 'linear-gradient(145deg,#f8f1ff 0%,#ead6f6 100%)', a: '#7a3b9a', a2: '#b579d6', ink: '#2c123a', muted: '#654a73', line: 'rgba(122,59,154,.20)' }
];
function socialThemeStyle(i) {
  if (i < SOCIAL_THEMES.length) {
    const t = SOCIAL_THEMES[i];
    return `--sc-bg:${t.bg};--sc-a:${t.a};--sc-a2:${t.a2};--sc-ink:${t.ink};--sc-muted:${t.muted};--sc-line:${t.line};--sc-chip:rgba(255,255,255,.62);`;
  }
  const h = Math.round((i * 137.508 + 205) % 360);
  const h2 = (h + 26) % 360;
  return `--sc-bg:linear-gradient(145deg,hsl(${h},90%,95%) 0%,hsl(${h2},82%,85%) 100%);--sc-a:hsl(${h},58%,38%);--sc-a2:hsl(${h2},62%,52%);--sc-ink:hsl(${h},45%,16%);--sc-muted:hsl(${h},22%,36%);--sc-line:hsla(${h},58%,38%,.22);--sc-chip:rgba(255,255,255,.62);`;
}

/* 竞赛管理 / 学习交流区：炫彩高亮卡片主题（深色饱和渐变 + 白色文字 + 彩色光晕）
   --vc-* 控制卡片本身；--sc-* 同步给卡片内白色评论面板（评论按钮用主题色，抽屉内文字保持深色可读） */
const VIVID_THEMES = [
  { bg: 'linear-gradient(135deg,#102a6b 0%,#1d4ed8 56%,#3b82f6 100%)', glow: 'rgba(37,99,235,.38)', soft: '#dbeafe', a: '#1d4ed8', a2: '#3b82f6', line: 'rgba(29,78,216,.20)', ink: '#0f2557', muted: '#44557a' },
  { bg: 'linear-gradient(135deg,#7c2d12 0%,#c2410c 55%,#f97316 100%)', glow: 'rgba(234,88,12,.38)', soft: '#ffedd5', a: '#c2410c', a2: '#f97316', line: 'rgba(194,65,12,.20)', ink: '#431a06', muted: '#6b4735' },
  { bg: 'linear-gradient(135deg,#831843 0%,#be185d 55%,#ec4899 100%)', glow: 'rgba(219,39,119,.36)', soft: '#fce7f3', a: '#be185d', a2: '#ec4899', line: 'rgba(190,24,93,.20)', ink: '#4a0f2b', muted: '#7a435a' },
  { bg: 'linear-gradient(135deg,#064e3b 0%,#047857 55%,#10b981 100%)', glow: 'rgba(5,150,105,.36)', soft: '#d1fae5', a: '#047857', a2: '#10b981', line: 'rgba(4,120,87,.20)', ink: '#063b2c', muted: '#3f6457' },
  { bg: 'linear-gradient(135deg,#3b0764 0%,#6d28d9 56%,#a855f7 100%)', glow: 'rgba(124,58,237,.38)', soft: '#ede9fe', a: '#6d28d9', a2: '#a855f7', line: 'rgba(109,40,217,.20)', ink: '#2a0c52', muted: '#5a4877' },
  { bg: 'linear-gradient(135deg,#083344 0%,#0e7490 55%,#06b6d4 100%)', glow: 'rgba(8,145,178,.36)', soft: '#cffafe', a: '#0e7490', a2: '#06b6d4', line: 'rgba(14,116,144,.20)', ink: '#083344', muted: '#3f5f6b' },
  { bg: 'linear-gradient(135deg,#713f12 0%,#b45309 55%,#f59e0b 100%)', glow: 'rgba(217,119,6,.36)', soft: '#fef3c7', a: '#b45309', a2: '#f59e0b', line: 'rgba(180,83,9,.20)', ink: '#3f2606', muted: '#6e583a' },
  { bg: 'linear-gradient(135deg,#7f1d1d 0%,#b91c1c 55%,#ef4444 100%)', glow: 'rgba(220,38,38,.36)', soft: '#fee2e2', a: '#b91c1c', a2: '#ef4444', line: 'rgba(185,28,28,.20)', ink: '#450a0a', muted: '#764545' },
  { bg: 'linear-gradient(135deg,#1e1b4b 0%,#3730a3 55%,#6366f1 100%)', glow: 'rgba(79,70,229,.38)', soft: '#e0e7ff', a: '#3730a3', a2: '#6366f1', line: 'rgba(55,48,163,.20)', ink: '#17143f', muted: '#4a4a77' },
  { bg: 'linear-gradient(135deg,#1a2e05 0%,#4d7c0f 55%,#84cc16 100%)', glow: 'rgba(101,163,13,.34)', soft: '#ecfccb', a: '#4d7c0f', a2: '#65a30d', line: 'rgba(77,124,15,.20)', ink: '#1f2f06', muted: '#56613f' },
  { bg: 'linear-gradient(135deg,#4a044e 0%,#a21caf 55%,#d946ef 100%)', glow: 'rgba(192,38,211,.36)', soft: '#fae8ff', a: '#a21caf', a2: '#d946ef', line: 'rgba(162,28,175,.20)', ink: '#3b083e', muted: '#6c4a70' },
  { bg: 'linear-gradient(135deg,#0c4a6e 0%,#0369a1 55%,#0ea5e9 100%)', glow: 'rgba(2,132,199,.36)', soft: '#e0f2fe', a: '#0369a1', a2: '#0ea5e9', line: 'rgba(3,105,161,.20)', ink: '#0a2a40', muted: '#435f72' },
  { bg: 'linear-gradient(135deg,#7f1d1d 0%,#dc2626 45%,#fb923c 100%)', glow: 'rgba(234,88,12,.38)', soft: '#ffedd5', a: '#dc2626', a2: '#fb923c', line: 'rgba(220,38,38,.20)', ink: '#450f0f', muted: '#754b47' },
  { bg: 'linear-gradient(135deg,#052e2b 0%,#0f766e 55%,#14b8a6 100%)', glow: 'rgba(13,148,136,.36)', soft: '#ccfbf1', a: '#0f766e', a2: '#14b8a6', line: 'rgba(15,118,110,.20)', ink: '#042a27', muted: '#3d615d' }
];
function vividThemeStyle(i) {
  if (i < VIVID_THEMES.length) {
    const t = VIVID_THEMES[i];
    return `--vc-bg:${t.bg};--vc-glow:${t.glow};--sc-a:${t.a};--sc-a2:${t.a2};--sc-line:${t.line};--sc-ink:${t.ink};--sc-muted:${t.muted};--sc-chip:rgba(255,255,255,.86);`;
  }
  const h = Math.round((i * 137.508 + 210) % 360);
  const h2 = (h + 18) % 360;
  return `--vc-bg:linear-gradient(135deg,hsl(${h},74%,22%) 0%,hsl(${h},72%,38%) 56%,hsl(${h2},78%,47%) 100%);--vc-glow:hsla(${h},72%,42%,.36);--sc-a:hsl(${h},64%,36%);--sc-a2:hsl(${h2},72%,48%);--sc-line:hsla(${h},55%,36%,.20);--sc-ink:hsl(${h},42%,16%);--sc-muted:hsl(${h},20%,36%);--sc-chip:rgba(255,255,255,.86);`;
}
function socialState(store, id) {
  const m = SOCIAL_UI[store] || (SOCIAL_UI[store] = {});
  if (!m[id]) m[id] = { open: false, draft: '' };
  return m[id];
}
function likesOf(item) { return Array.isArray(item && item.likes) ? item.likes : []; }
function commentsOf(item) { return Array.isArray(item && item.comments) ? item.comments : []; }
function likedByMe(item) { return likesOf(item).indexOf(AUTHOR.id) >= 0; }
function socialKeyOf(store, id) { return store + ':' + id; }

function socialCommentsHTML(item) {
  const comments = commentsOf(item);
  if (!comments.length) return '<div class="scard__cempty">还没有评论，来写下第一条吧～</div>';
  return comments.map(c => {
    const initial = c.anon ? '匿' : String(c.name || '同').slice(0, 1);
    return `
      <div class="scard__comment">
        <span class="scard__avatar${c.anon ? ' is-anon' : ''}" aria-hidden="true">${esc(initial)}</span>
        <div class="scard__cbody">
          <div class="scard__cmeta"><b>${esc(c.name || '匿名同学')}</b><span>${timeAgo(c.createdAt)}</span>${canManage(c) ? `<button type="button" class="scard__cdel" data-del-comment="${esc(c.id)}" title="删除这条评论">删除</button>` : ''}</div>
          <div class="scard__ctext">${esc(c.content)}</div>
        </div>
      </div>`;
  }).join('');
}

// 评论抽屉：全部评论 + 收起按钮 + 发表评论输入框（新闻/生活/反馈 与 竞赛/学习 共用样式）
function commentDrawerHTML(store, item) {
  const comments = commentsOf(item);
  const st = socialState(store, item.id);
  const key = socialKeyOf(store, item.id);
  return `
      <div class="scard__drawer" id="drawer-${esc(key)}"${st.open ? '' : ' hidden'}>
        <div class="scard__drawer-head">
          <span class="scard__drawer-title">全部评论 <b>${comments.length}</b></span>
          <button type="button" class="scard__collapse" data-toggle-comments>收起评论 ▴</button>
        </div>
        <div class="scard__comments" data-comment-list>${socialCommentsHTML(item)}</div>
        <form class="scard__cform" data-comment-form>
          <input type="text" class="scard__cinput" name="content" data-comment-input maxlength="200" placeholder="写评论，和同学聊聊…" value="${esc(st.draft)}" autocomplete="off" aria-label="评论内容" />
          <button type="submit" class="scard__csend">发送</button>
        </form>
      </div>`;
}

// 仅评论的互动条（竞赛 / 言论 / 学习资料）：按钮显示评论数，评论区可展开 / 收起
function commentBarHTML(store, item) {
  const comments = commentsOf(item);
  const st = socialState(store, item.id);
  const key = socialKeyOf(store, item.id);
  return `
    <div class="scard__social item__social" data-social-ui>
      <div class="scard__bar">
        <button type="button" class="scard__act${st.open ? ' is-open' : ''}" data-toggle-comments aria-expanded="${st.open ? 'true' : 'false'}" title="${st.open ? '收起评论' : '展开评论'}" aria-controls="drawer-${esc(key)}">
          ${ICONS.chat}<span>评论</span><b>${comments.length}</b><i class="scard__chev" aria-hidden="true">▾</i>
        </button>
      </div>
      ${commentDrawerHTML(store, item)}
    </div>`;
}

// 卡片底部互动区：点赞(新闻为「收到」) + 评论（可展开/收起）
function socialHTML(store, item) {
  const isAck = store === 'news';
  const likes = likesOf(item), comments = commentsOf(item);
  const st = socialState(store, item.id);
  const liked = likedByMe(item);
  const key = socialKeyOf(store, item.id);
  return `
    <div class="scard__social" data-social-ui>
      <div class="scard__bar">
        <button type="button" class="scard__act scard__act--like${isAck ? ' scard__act--ack' : ''}${liked ? ' is-liked' : ''}" data-like aria-pressed="${liked ? 'true' : 'false'}" title="${liked ? (isAck ? '取消收到标记' : '取消点赞') : (isAck ? '标记已收到' : '点赞')}">
          ${isAck ? ICONS.check : ICONS.heart}<span>${liked ? (isAck ? '已收到' : '已赞') : (isAck ? '收到' : '点赞')}</span><b>${likes.length}</b>
        </button>
        <button type="button" class="scard__act${st.open ? ' is-open' : ''}" data-toggle-comments aria-expanded="${st.open ? 'true' : 'false'}" title="${st.open ? '收起评论' : '展开评论'}" aria-controls="drawer-${esc(key)}">
          ${ICONS.chat}<span>评论</span><b>${comments.length}</b><i class="scard__chev" aria-hidden="true">▾</i>
        </button>
        <span class="scard__owner">${ownerActions(store, item)}</span>
      </div>
      <div class="scard__drawer" id="drawer-${esc(key)}"${st.open ? '' : ' hidden'}>
        <div class="scard__drawer-head">
          <span class="scard__drawer-title">全部评论 <b>${comments.length}</b></span>
          <button type="button" class="scard__collapse" data-toggle-comments>收起评论 ▴</button>
        </div>
        <div class="scard__comments" data-comment-list>${socialCommentsHTML(item)}</div>
        <form class="scard__cform" data-comment-form>
          <input type="text" class="scard__cinput" name="content" data-comment-input maxlength="200" placeholder="写评论，和同学聊聊…" value="${esc(st.draft)}" autocomplete="off" aria-label="评论内容" />
          <button type="submit" class="scard__csend">发送</button>
        </form>
      </div>
    </div>`;
}

/* 生活分享卡片：每张不同配色背景，底部可点赞/评论；点击卡片或「查看详情」看全文 */
function lifeCardHTML(n, i) {
  if (n.revoked) {
    return `
    <article class="scard scard--revoked" data-life="${esc(n.id)}" data-card-key="life:${esc(n.id)}">
      <div class="scard__body">
        <div class="scard__top">
          <span class="scard__pill">⚠️ 已撤回</span>
          ${n.createdAt ? `<span class="scard__time">${timeAgo(n.createdAt)}</span>` : ''}
        </div>
        <div class="scard__revoked">该内容被管理员撤回了，请注意内容合理性</div>
        <div class="scard__foot"><span class="scard__author">👤 ${esc(n.publisher || '')}</span></div>
      </div>
    </article>`;
  }
  const theme = socialThemeStyle(i);
  const images = Array.isArray(n.images) ? n.images : [];
  const cover = images.length
    ? `<div class="scard__cover"><img src="${esc(images[0])}" data-lightbox="${esc(images[0])}" data-cover="life" alt="分享图片" title="点击放大查看" loading="lazy" />${images.length > 1 ? `<span class="scard__cover-count">📷 ${images.length}</span>` : ''}</div>`
    : '';
  const excerpt = n.content
    ? `<p class="scard__text">${esc(n.content.slice(0, 90))}${n.content.length > 90 ? '…' : ''}</p>`
    : '<p class="scard__text scard__text--empty">点击查看详细内容</p>';
  return `
    <article class="scard scard--life" data-life="${esc(n.id)}" data-card-key="life:${esc(n.id)}" style="${theme}">
      ${cover}
      <div class="scard__body">
        <div class="scard__top">
          <span class="scard__date">📅 ${fmtDate(n.date)}</span>
          ${n.createdAt ? `<span class="scard__time">${timeAgo(n.createdAt)}</span>` : ''}
        </div>
        <h4 class="scard__title">${esc(n.title)}</h4>
        ${excerpt}
        ${cardVideoHTML(n)}
        <div class="scard__foot">
          <span class="scard__author">👤 ${esc(n.publisher)}</span>
          <button type="button" class="scard__more" data-open-life>查看详情 →</button>
        </div>
      </div>
      ${socialHTML('life', n)}
    </article>`;
}

function renderLife() {
  const box = $('#lifeList');
  if (!box) return;
  // 被管理员撤回的生活分享：仅发布者本人能看到撤回提示，其他人看不到
  const visible = newsNewestFirst(DB.life).filter(n => !n.revoked || isMine(n));
  $('#lifeCount').textContent = DB.life.filter(n => !n.revoked).length;
  const focus = captureSocialFocus(box);
  if (!visible.length) { box.innerHTML = emptyHTML('暂无生活分享，快来记录今天的生活吧'); return; }
  box.innerHTML = visible.map((n, i) => lifeCardHTML(n, i)).join('');
  restoreSocialFocus(box, focus);
}

function renderComp() {
  const box = $('#compList');
  $('#compCount').textContent = DB.competitions.length;
  const focus = captureSocialFocus(box);
  if (!DB.competitions.length) { box.innerHTML = emptyHTML('暂无竞赛消息'); return; }
  box.innerHTML = newestFirst(DB.competitions).map((c, i) => {
    const link = c.link ? `<a class="item__link" href="${esc(c.link)}" target="_blank" rel="noopener">🌐 访问竞赛官网</a>` : '';
    return `
    <div class="item item--vivid" data-card-key="competitions:${esc(c.id)}" style="${vividThemeStyle(i)}">
      <div class="item__top">
        <div class="item__title">${esc(c.title)}</div>
        <span class="item__badge">${fmtDate(c.date)}</span>
      </div>
      ${meta(c.publisher ? `<span>发布者 <b>${esc(c.publisher)}</b></span>` : '')}
      ${c.content ? `<div class="item__content">${esc(c.content)}</div>` : ''}
      ${mediaHTML(c)}
      <div class="item__footer">${link}${ownerActions('competitions', c)}</div>
      ${commentBarHTML('competitions', c)}
    </div>`;
  }).join('');
  restoreSocialFocus(box, focus);
}

function renderTalks() {
  const box = $('#talkList');
  $('#talkCount').textContent = DB.talks.length;
  const focus = captureSocialFocus(box);
  if (!DB.talks.length) { box.innerHTML = emptyHTML('暂无言论，来发表第一条吧'); return; }
  box.innerHTML = DB.talks.map((t, i) => `
    <div class="item item--vivid" data-card-key="talks:${esc(t.id)}" style="${vividThemeStyle(i + 4)}">
      <div class="item__top">
        <div class="item__title" style="font-size:13px">
          <span class="item__badge ${t.anon ? 'item__badge--gold' : ''}">${esc(t.name)}</span>
        </div>
        <span class="talk-time">${timeAgo(t.createdAt)}</span>
      </div>
      <div class="item__content">${esc(t.content)}</div>
      ${mediaHTML(t)}
      <div class="item__footer">${ownerActions('talks', t)}</div>
      ${commentBarHTML('talks', t)}
    </div>`).join('');
  restoreSocialFocus(box, focus);
}

// 组队卡片配色（按序循环）：与竞赛 / 学习卡片共用炫彩高亮主题
const TEAM_COLORS = VIVID_THEMES;

function renderTeams() {
  const box = $('#teamList');
  $('#teamCount').textContent = DB.teams.length;
  const focus = captureSocialFocus(box);
  if (!DB.teams.length) { box.innerHTML = emptyHTML('暂无组队消息'); return; }
  box.innerHTML = DB.teams.map((t, i) => {
    const color = TEAM_COLORS[i % TEAM_COLORS.length];
    const comments = commentsOf(t);
    const st = socialState('teams', t.id);
    const key = socialKeyOf('teams', t.id);
    return `
    <div class="team-item" data-card-key="${esc(key)}">
      <div class="team-card" data-team="${esc(t.id)}" style="--team-bg:${color.bg};--team-soft:${color.soft};--team-glow:${color.glow}">
        <div class="team-card__head">
          <div class="team-card__title">${esc(t.competition)}</div>
          <span class="team-card__count">${t.count} 人</span>
        </div>
        <div class="team-card__date">🗓 ${fmtDate(t.date)}</div>
        <div class="team-card__members">${t.members.map(m => `<span>${esc(m)}</span>`).join('')}</div>
        ${t.note ? `<div class="team-card__note">${esc(t.note)}</div>` : ''}
        ${mediaHTML(t)}
        <div class="team-card__foot">
          <button type="button" class="team-card__chat${st.open ? ' is-open' : ''}" data-toggle-comments aria-expanded="${st.open ? 'true' : 'false'}" title="${st.open ? '收起评论' : '展开评论'}" aria-controls="drawer-${esc(key)}">💬 评论 <span class="team-card__cc">${comments.length}</span><i class="scard__chev" aria-hidden="true">▾</i></button>
          <span class="team-card__tip">点击『评论』展开 / 收起评论区</span>
          ${ownerActions('teams', t)}
        </div>
      </div>
      ${commentDrawerHTML('teams', t)}
    </div>`;
  }).join('');
  restoreSocialFocus(box, focus);
}

// 资料图片：新数据在 images 字段；旧数据把图片混在 files 里，这里自动拆出来直接展示
function isImageRef(f) {
  const info = fileInfoOf(f);
  const url = String(info.url || '');
  if (/^data:image\//i.test(url)) return true;
  if (/\.(png|jpe?g|gif|webp|bmp|svg|avif)(\?|#|$)/i.test(info.name || '')) return !!url;
  return false;
}
function studyMediaHTML(s) {
  const docs = [];
  const legacyImages = [];
  (Array.isArray(s.files) ? s.files : []).forEach(f => {
    if (isImageRef(f)) legacyImages.push(fileInfoOf(f).url);
    else docs.push(f);
  });
  const images = (Array.isArray(s.images) ? s.images : []).filter(Boolean).concat(legacyImages.filter(Boolean));
  return mediaHTML({ id: s.id, images, files: docs });
}
function renderStudy() {
  const box = $('#studyList');
  $('#studyCount').textContent = DB.study.length;
  const focus = captureSocialFocus(box);
  if (!DB.study.length) { box.innerHTML = emptyHTML('暂无资料，欢迎分享'); return; }
  box.innerHTML = DB.study.map((s, i) => `
    <div class="item item--vivid" data-card-key="study:${esc(s.id)}" style="${vividThemeStyle(i + 2)}">
      <div class="item__top">
        <div class="item__title">${esc(s.title)}</div>
        <span class="item__badge ${s.anon ? 'item__badge--gold' : ''}">${esc(s.name)}</span>
      </div>
      ${s.content ? `<div class="item__content">${esc(s.content)}</div>` : ''}
      ${studyMediaHTML(s)}
      <div class="item__footer">${ownerActions('study', s)}</div>
      ${commentBarHTML('study', s)}
    </div>`).join('');
  restoreSocialFocus(box, focus);
}

/* 班级反馈卡片：每张不同配色背景，底部可点赞/评论 */
function feedbackCardHTML(v, i) {
  if (v.revoked) {
    return `
    <article class="scard scard--revoked" data-feedback="${esc(v.id)}" data-card-key="feedback:${esc(v.id)}">
      <div class="scard__body">
        <div class="scard__top">
          <span class="scard__pill">${esc(v.type || '反馈')}</span>
          <span class="scard__pill scard__pill--who">${esc(v.name || '同学')}</span>
          <span class="scard__time">${timeAgo(v.createdAt)}</span>
        </div>
        <div class="scard__revoked">⚠️ 该内容被管理员撤回了，请注意内容合理性</div>
      </div>
    </article>`;
  }
  const theme = socialThemeStyle(i);
  return `
    <article class="scard scard--feedback" data-feedback="${esc(v.id)}" data-card-key="feedback:${esc(v.id)}" style="${theme}">
      <div class="scard__body">
        <div class="scard__top">
          <span class="scard__pill">${esc(v.type || '反馈')}</span>
          <span class="scard__pill scard__pill--who">${v.anon ? '🕶 ' : ''}${esc(v.name || '同学')}</span>
          <span class="scard__time">${timeAgo(v.createdAt)}</span>
        </div>
        <p class="scard__text scard__text--full">${esc(v.content)}</p>
        ${mediaHTML(v)}
      </div>
      ${socialHTML('feedback', v)}
    </article>`;
}

function renderFeedback() {
  const box = $('#feedbackList');
  if (!box) return;
  // 被管理员撤回的反馈：仅发布者本人能看到撤回提示，其他人看不到
  const visible = DB.feedback.filter(v => !v.revoked || isMine(v));
  $('#feedbackCount').textContent = DB.feedback.filter(v => !v.revoked).length;
  const focus = captureSocialFocus(box);
  if (!visible.length) { box.innerHTML = emptyHTML('暂无反馈'); return; }
  box.innerHTML = visible.map((v, i) => feedbackCardHTML(v, i)).join('');
  restoreSocialFocus(box, focus);
}

/* ---------- 点赞 / 评论（展开收起）交互 ---------- */
// 重绘列表时保留正在输入的评论框焦点与光标（云端同步刷新也不打断输入）
function captureSocialFocus(box) {
  const active = document.activeElement;
  if (!active || !active.matches || !active.matches('[data-comment-input]') || !box.contains(active)) return null;
  const card = active.closest('[data-card-key]');
  let start = null, end = null;
  try { start = active.selectionStart; end = active.selectionEnd; } catch (_) {}
  return { key: card ? card.getAttribute('data-card-key') : '', start, end };
}
function restoreSocialFocus(box, snap) {
  if (!snap || !snap.key) return;
  const input = box.querySelector(`[data-card-key="${snap.key}"] [data-comment-input]`);
  if (!input) return;
  try { input.focus({ preventScroll: true }); } catch (_) { input.focus(); }
  if (snap.start !== null) { try { input.setSelectionRange(snap.start, snap.end); } catch (_) {} }
}
function applyCommentOpen(card, open) {
  const drawer = card.querySelector('.scard__drawer');
  if (drawer) drawer.hidden = !open;
  const barBtn = card.querySelector('[data-toggle-comments][aria-controls]');
  if (barBtn) {
    barBtn.classList.toggle('is-open', open);
    barBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    barBtn.title = open ? '收起评论' : '展开评论';
  }
}

function renderSocialStore(store) {
  if (store === 'news') { renderNews(); renderRecentNews(); return; }
  const map = {
    life: renderLife, feedback: renderFeedback,
    competitions: renderComp, talks: renderTalks, teams: renderTeams, study: renderStudy
  };
  if (map[store]) map[store]();
}

function bindSocialList(box, store) {
  if (!box) return;
  const isAck = store === 'news';
  const findCard = el => el.closest('[data-card-key]');
  const idOf = card => {
    if (!card) return '';
    const key = card.getAttribute('data-card-key') || '';
    return key.indexOf(store + ':') === 0 ? key.slice(store.length + 1) : '';
  };
  const findItem = id => (DB[store] || []).find(x => x.id === id);

  // 输入评论草稿：云端刷新重绘卡片时保留已输入内容
  box.addEventListener('input', e => {
    const input = e.target.closest('[data-comment-input]');
    if (!input) return;
    const id = idOf(findCard(input));
    if (id) socialState(store, id).draft = input.value;
  });

  box.addEventListener('click', e => {
    const card = findCard(e.target);
    if (!card) return;
    const id = idOf(card);
    const item = findItem(id);
    if (!item || item.revoked) return;

    // 点赞 / 取消点赞（同一浏览器每张卡片一票，所有同学都能点）
    const likeBtn = e.target.closest('[data-like]');
    if (likeBtn) {
      e.stopPropagation();
      item.likes = likesOf(item).slice();
      const idx = item.likes.indexOf(AUTHOR.id);
      const liked = idx < 0;
      if (liked) item.likes.push(AUTHOR.id); else item.likes.splice(idx, 1);
      if (save()) {
        likeBtn.classList.toggle('is-liked', liked);
        likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
        likeBtn.title = liked ? (isAck ? '取消收到标记' : '取消点赞') : (isAck ? '标记已收到' : '点赞');
        const label = likeBtn.querySelector('span');
        if (label) label.textContent = liked ? (isAck ? '已收到' : '已赞') : (isAck ? '收到' : '点赞');
        const num = likeBtn.querySelector('b');
        if (num) num.textContent = String(item.likes.length);
        likeBtn.classList.remove('is-pop'); void likeBtn.offsetWidth; likeBtn.classList.add('is-pop');
      }
      return;
    }

    // 展开 / 收起评论
    const toggleBtn = e.target.closest('[data-toggle-comments]');
    if (toggleBtn) {
      e.stopPropagation();
      const st = socialState(store, id);
      st.open = !st.open;
      applyCommentOpen(card, st.open);
      return;
    }

    // 删除本人或管理员删除评论
    const delBtn = e.target.closest('[data-del-comment]');
    if (delBtn) {
      e.stopPropagation();
      const cid = delBtn.getAttribute('data-del-comment');
      const c = commentsOf(item).find(x => x.id === cid);
      if (!c) return;
      if (!canManage(c)) { toast('无权删除这条评论', 'error'); return; }
      if (!confirm('删除这条评论？')) return;
      item.comments = commentsOf(item).filter(x => x.id !== cid);
      if (save()) { renderSocialStore(store); toast('评论已删除'); }
      return;
    }
  });

  // 发表评论
  box.addEventListener('submit', e => {
    const form = e.target.closest('[data-comment-form]');
    if (!form) return;
    e.preventDefault();
    e.stopPropagation();
    const card = form.closest('[data-card-key]');
    const id = idOf(card);
    const item = findItem(id);
    if (!item || item.revoked) return;
    const input = form.querySelector('[data-comment-input]');
    const content = (input && input.value ? input.value : '').trim();
    if (!content) {
      if (input) input.focus();
      toast('先写点评论内容吧', 'error');
      return;
    }
    item.comments = commentsOf(item).slice();
    item.comments.unshift({ id: uid(), authorId: AUTHOR.id, authorName: AUTHOR.name, name: '匿名同学', anon: true, content, createdAt: Date.now() });
    const st = socialState(store, id);
    st.open = true;
    st.draft = '';
    if (save()) {
      renderSocialStore(store);
      const newInput = box.querySelector(`[data-card-key="${socialKeyOf(store, id)}"] [data-comment-input]`);
      if (newInput) { try { newInput.focus({ preventScroll: true }); } catch (_) { newInput.focus(); } }
      toast('评论已发送');
    }
  });
}
bindSocialList($('#newsList'), 'news');
bindSocialList($('#recentNews'), 'news');
bindSocialList($('#lifeList'), 'life');
bindSocialList($('#feedbackList'), 'feedback');
// 竞赛管理（竞赛资讯 / 言论广场 / 组队广场）与学习交流区：所有发布内容均可评论，评论区可收起
bindSocialList($('#compList'), 'competitions');
bindSocialList($('#talkList'), 'talks');
bindSocialList($('#teamList'), 'teams');
bindSocialList($('#studyList'), 'study');

function renderStrength() {
  const box = $('#strengthList');
  $('#strengthCount').textContent = DB.strengths.length;
  if (!DB.strengths.length) { box.innerHTML = emptyHTML('暂无展示，快来秀出你自己'); return; }
  box.innerHTML = DB.strengths.map(s => `
    <div class="item">
      <div class="item__top">
        <div class="item__title">${esc(s.title)}</div>
        <span class="item__badge ${s.anon ? 'item__badge--gold' : ''}">${esc(s.name)}</span>
      </div>
      ${s.content ? `<div class="item__content">${esc(s.content)}</div>` : ''}
      ${mediaHTML(s)}
      <div class="item__footer">${ownerActions('strengths', s)}</div>
    </div>`).join('');
}

function timeAgo(ts) {
  const diff = Date.now() - (ts || Date.now());
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return m + ' 分钟前';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' 小时前';
  const d = Math.floor(h / 24);
  if (d < 30) return d + ' 天前';
  return new Date(ts).toLocaleDateString('zh-CN');
}

/* ---------- 首页 ---------- */
/* 统计卡片点击目标：page 为页面，tab 为竞赛页内的选项卡 */
const STAT_TARGETS = {
  news:        { page: 'news' },
  competition: { page: 'competition', tab: 'comp-info' },
  teams:       { page: 'competition', tab: 'comp-team' },
  study:       { page: 'study' },
  interaction: { page: 'feedback' },
  calendar:    { page: 'calendar' }
};
function openStat(key) {
  const t = STAT_TARGETS[key];
  if (!t) return;
  goto(t.page);
  if (t.tab) {
    const tab = $(`#compTabs .tab[data-tab="${t.tab}"]`);
    if (tab) tab.click();
  }
}
/* 首页「最近班级新闻」紧凑票券卡（同样带收到/评论互动） */
function renderRecentNews() {
  const box = $('#recentNews');
  if (!box) return;
  const recentNews = newsNewestFirst(DB.news.filter(n => !n.revoked));
  const focus = captureSocialFocus(box);
  box.innerHTML = recentNews.length
    ? recentNews.slice(0, 4).map((n, i) => newsCardHTML(n, i, true)).join('')
    : '<div class="empty-mini">暂无新闻</div>';
  restoreSocialFocus(box, focus);
}

function renderDashboard() {
  const activeNews = DB.news.filter(n => !n.revoked);
  const activeFeedback = DB.feedback.filter(v => !v.revoked);
  const stats = [
    { key: 'news', n: activeNews.length, label: '班级新闻', icon: 'news', cls: 'si-blue' },
    { key: 'competition', n: DB.competitions.length, label: '竞赛消息', icon: 'trophy', cls: 'si-gold' },
    { key: 'teams', n: DB.teams.length, label: '组队信息', icon: 'grid', cls: 'si-green' },
    { key: 'study', n: DB.study.length, label: '学习资料', icon: 'book', cls: 'si-purple' },
    { key: 'interaction', n: activeFeedback.length + DB.strengths.length + DB.talks.length, label: '互动内容', icon: 'chat', cls: 'si-red' },
    { key: 'calendar', n: (DB.calendar || []).length, label: '日历提醒帮手', icon: 'calendar', cls: 'si-cyan' }
  ];
  $('#statsGrid').innerHTML = stats.map(s => `
    <div class="stat-card" role="button" tabindex="0" data-stat="${s.key}" title="查看${s.label}">
      <div class="stat-card__icon ${s.cls}">${ICONS[s.icon]}</div>
      <div><div class="stat-card__num">${s.n}</div><div class="stat-card__label">${s.label}</div></div>
    </div>`).join('');

  const recentComp = newestFirst(DB.competitions);
  renderRecentNews();
  $('#recentComp').innerHTML = recentComp.length
    ? recentComp.slice(0, 4).map((c, i) => `<div class="mini-item" style="${recentCompThemeStyle(i)}"><span class="mini-item__tag">竞赛</span><span class="mini-item__title">${esc(c.title)}</span><span class="mini-item__date">${fmtDate(c.date)}</span></div>`).join('')
    : '<div class="empty-mini">暂无竞赛动态</div>';
}

/* 首页「近期竞赛动态」每项不同渐变背景：以红、橙、绿为主，辅以蓝紫等其他配色 */
const RECENT_COMP_THEMES = [
  { bg: 'linear-gradient(135deg,#ff7a6b 0%,#c9182b 100%)', a: '#a3111f', sub: 'rgba(255,255,255,.88)' }, /* 红 */
  { bg: 'linear-gradient(135deg,#ffbe55 0%,#e8650a 100%)', a: '#b34a00', sub: 'rgba(255,255,255,.90)' }, /* 橙 */
  { bg: 'linear-gradient(135deg,#43d99a 0%,#047857 100%)', a: '#036046', sub: 'rgba(255,255,255,.88)' }, /* 绿 */
  { bg: 'linear-gradient(135deg,#7f9cff 0%,#4338ca 100%)', a: '#31279c', sub: 'rgba(255,255,255,.88)' }, /* 蓝紫 */
  { bg: 'linear-gradient(135deg,#fb923c 0%,#cf2e1f 100%)', a: '#a82617', sub: 'rgba(255,255,255,.88)' }, /* 橙红 */
  { bg: 'linear-gradient(135deg,#34d399 0%,#0e7490 100%)', a: '#0b5a70', sub: 'rgba(255,255,255,.88)' }, /* 青绿 */
  { bg: 'linear-gradient(135deg,#f472b6 0%,#be185d 100%)', a: '#961147', sub: 'rgba(255,255,255,.88)' }, /* 玫红 */
  { bg: 'linear-gradient(135deg,#a3e635 0%,#4d7c0f 100%)', a: '#3a5e0b', sub: 'rgba(255,255,255,.90)' }, /* 草绿 */
  { bg: 'linear-gradient(135deg,#fbbf24 0%,#d97706 100%)', a: '#a85704', sub: 'rgba(255,255,255,.90)' }, /* 金橙 */
  { bg: 'linear-gradient(135deg,#f87171 0%,#9f1239 100%)', a: '#7f0e2d', sub: 'rgba(255,255,255,.88)' }, /* 深红 */
  { bg: 'linear-gradient(135deg,#6ee7b7 0%,#059669 100%)', a: '#047453', sub: 'rgba(255,255,255,.88)' }, /* 薄荷绿 */
  { bg: 'linear-gradient(135deg,#a78bfa 0%,#6d28d9 100%)', a: '#541dac', sub: 'rgba(255,255,255,.88)' }  /* 紫 */
];
function recentCompThemeStyle(i) {
  if (i < RECENT_COMP_THEMES.length) {
    const t = RECENT_COMP_THEMES[i];
    return `--sc-bg:${t.bg};--sc-a:${t.a};--sc-sub:${t.sub};`;
  }
  const h = Math.round((i * 137.508 + 8) % 360);
  const h2 = (h + 24) % 360;
  return `--sc-bg:linear-gradient(135deg,hsl(${h},82%,64%) 0%,hsl(${h2},72%,40%) 100%);--sc-a:hsl(${h2},68%,28%);--sc-sub:rgba(255,255,255,.88);`;
}

/* ---------- 数据备份 ---------- */
function renderDataStat() {
  const labels = { news: '班级新闻', competitions: '竞赛消息', talks: '言论', teams: '组队信息', study: '学习资料', feedback: '班级反馈', strengths: '优势展示', life: '生活分享', calendar: '班级提醒', chat: '聊天消息' };
  // 被管理员撤回的内容只是占位提示，不计入条数
  const countOf = k => {
    if (k === 'chat') return (DB.chat || []).filter(m => !m.revoked).length;
    if (k === 'news' || k === 'feedback' || k === 'life') return (DB[k] || []).filter(x => !x.revoked).length;
    return (DB[k] || []).length;
  };
  const total = Object.keys(labels).reduce((sum, k) => sum + countOf(k), 0);
  $('#dataStat').innerHTML = `当前共保存 <b>${total}</b> 条内容：<br>` +
    Object.keys(labels).map(k => `${labels[k]} <b>${countOf(k)}</b> 条`).join(' &nbsp;·&nbsp; ');
}
$('#exportBtn').addEventListener('click', () => {
  requestPassword(() => {
    const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `25计科四班班务数据_${nowDate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('备份文件已导出');
  }, '操作验证', '导出备份文件需要验证密码。');
});
$('#importFile').addEventListener('change', e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  requestPassword(() => {
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!confirm('导入备份会覆盖当前全部数据，确定继续吗？')) return;
        DB = { ...structuredClone(DEFAULT), ...data };
        if (save()) {
          renderAll(); toast('数据已恢复');
        }
      } catch (err) { toast('文件格式错误，导入失败', 'error'); }
    };
    reader.readAsText(file);
  }, '操作验证', '导入备份文件需要验证密码。');
});
$('#clearBtn').addEventListener('click', () => {
  requestPassword(() => {
    if (!confirm('确定清空所有数据吗？此操作不可恢复，建议先导出备份。')) return;
    if (!confirm('再次确认：真的要删除全部班级数据？')) return;
    DB = structuredClone(DEFAULT);
    if (save()) { renderAll(); clearCloudChat(); toast('数据已清空'); }
  }, '操作验证', '清空所有数据需要验证密码。此操作不可恢复。');
});

/* ---------- 图片灯箱（同一内容的全部图片可左右滑动 / 键盘切换 / 放大查看） ---------- */
const LIGHTBOX = { list: [], idx: 0, open: false, lockOverflow: null, swipeGuard: false, scale: 1, tx: 0, ty: 0 };
const LB_ZOOM = { max: 4, dbl: 2.5 };

function lightboxDots() {
  const dots = $('#lightboxDots');
  if (!dots) return;
  const n = LIGHTBOX.list.length;
  if (n < 2 || n > 24) { dots.innerHTML = ''; return; }
  dots.innerHTML = LIGHTBOX.list.map((_, i) => `<span class="lightbox__dot${i === LIGHTBOX.idx ? ' is-active' : ''}"></span>`).join('');
}

function lightboxSyncZoomUI() {
  const lb = $('#lightbox');
  if (lb) lb.classList.toggle('is-zoomed', LIGHTBOX.scale > 1.001);
}

function lightboxClampZoom() {
  const img = $('#lightboxImg');
  if (!img) return;
  if (LIGHTBOX.scale <= 1.001) {
    LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0;
    return;
  }
  // 放大后可拖动范围为原图外扩的部分，保证图片边缘不会被拖进原图范围以内
  const maxX = (LIGHTBOX.scale - 1) * img.offsetWidth / 2;
  const maxY = (LIGHTBOX.scale - 1) * img.offsetHeight / 2;
  LIGHTBOX.tx = Math.max(-maxX, Math.min(maxX, LIGHTBOX.tx));
  LIGHTBOX.ty = Math.max(-maxY, Math.min(maxY, LIGHTBOX.ty));
}

function lightboxApplyZoom(animate) {
  const img = $('#lightboxImg');
  if (!img) return;
  lightboxClampZoom();
  if (animate) img.style.transition = 'transform .2s ease, opacity .2s ease';
  const zoomed = LIGHTBOX.scale > 1.001;
  img.style.opacity = '1';
  img.style.transform = (zoomed || LIGHTBOX.tx || LIGHTBOX.ty)
    ? `translate(${LIGHTBOX.tx.toFixed(1)}px, ${LIGHTBOX.ty.toFixed(1)}px) scale(${LIGHTBOX.scale.toFixed(3)})`
    : '';
  lightboxSyncZoomUI();
}

// 以屏幕坐标 (clientX, clientY) 为锚点缩放到 nextScale；不传坐标时以图片中心为锚点
function lightboxZoomAt(clientX, clientY, nextScale, animate) {
  const img = $('#lightboxImg');
  if (!img || !LIGHTBOX.open) return;
  const s1 = LIGHTBOX.scale;
  const s2 = Math.max(1, Math.min(LB_ZOOM.max, nextScale));
  if (Math.abs(s2 - s1) < 0.001) return;
  const rect = img.getBoundingClientRect();
  // 围绕中心缩放不改变中心，位移只叠加 tx/ty：由当前包围盒反推未变换时的中心
  const cx = rect.left + rect.width / 2 - LIGHTBOX.tx;
  const cy = rect.top + rect.height / 2 - LIGHTBOX.ty;
  if (s2 <= 1.001) {
    LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0;
  } else {
    const px = clientX == null ? cx : clientX;
    const py = clientY == null ? cy : clientY;
    const ratio = s2 / s1;
    LIGHTBOX.tx = px - cx - ratio * (px - cx - LIGHTBOX.tx);
    LIGHTBOX.ty = py - cy - ratio * (py - cy - LIGHTBOX.ty);
    LIGHTBOX.scale = s2;
  }
  lightboxApplyZoom(animate);
}

function lightboxResetZoom(animate) {
  LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0;
  lightboxApplyZoom(animate);
}

function lightboxRender() {
  const lb = $('#lightbox');
  const img = $('#lightboxImg');
  const list = LIGHTBOX.list;
  if (!lb || !img || !list.length) return;
  const n = list.length;
  LIGHTBOX.idx = ((LIGHTBOX.idx % n) + n) % n;
  img.src = list[LIGHTBOX.idx];
  img.alt = `图片 ${LIGHTBOX.idx + 1}`;
  lb.classList.toggle('is-single', n < 2);
  const counter = $('#lightboxCounter');
  if (counter) counter.textContent = n > 1 ? `${LIGHTBOX.idx + 1} / ${n}` : '';
  const hint = $('#lightboxHint');
  if (hint) {
    const coarse = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    hint.textContent = coarse
      ? (n > 1 ? '双指捏合放大 / 缩小 · 左右滑动切换 · 点空白关闭' : '双指捏合放大 / 缩小 · 双击放大 · 点空白关闭')
      : (n > 1 ? '双击 / 滚轮放大 · 拖动或 ← → 切换 · 点空白关闭' : '双击 / 滚轮放大查看 · 点空白关闭');
  }
  lightboxDots();
  // 预加载前后两张，滑动切换更跟手
  if (n > 1) {
    [-1, 1].forEach(d => { const pre = new Image(); pre.src = list[(LIGHTBOX.idx + d + n) % n]; });
  }
}

function lightboxGo(step, dir) {
  if (!LIGHTBOX.open || LIGHTBOX.list.length < 2) return;
  const img = $('#lightboxImg');
  LIGHTBOX.idx = ((LIGHTBOX.idx + step) % LIGHTBOX.list.length + LIGHTBOX.list.length) % LIGHTBOX.list.length;
  // 切换图片时还原缩放
  LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0;
  lightboxSyncZoomUI();
  if (img) {
    img.style.transition = 'none';
    img.style.transform = `translateX(${(dir || (step > 0 ? 1 : -1)) * 28}px)`;
    img.style.opacity = '0.25';
  }
  lightboxRender();
  requestAnimationFrame(() => {
    if (!img) return;
    img.style.transition = 'transform .2s ease, opacity .2s ease';
    img.style.transform = '';
    img.style.opacity = '1';
  });
}

function openLightbox(list, idx) {
  const lb = $('#lightbox');
  if (!lb || !list || !list.length) return;
  LIGHTBOX.list = list.slice();
  LIGHTBOX.idx = Math.max(0, Math.min(list.length - 1, idx || 0));
  if (!LIGHTBOX.open) {
    LIGHTBOX.lockOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    LIGHTBOX.open = true;
  }
  LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0;
  const img = $('#lightboxImg');
  if (img) { img.style.transition = 'none'; img.style.transform = ''; img.style.opacity = '1'; }
  lb.classList.add('show');
  lightboxRender();
  lightboxSyncZoomUI();
  requestAnimationFrame(() => { if (img) img.style.transition = 'transform .2s ease, opacity .2s ease'; });
}

function closeLightbox() {
  const lb = $('#lightbox');
  if (!lb || !LIGHTBOX.open) return;
  LIGHTBOX.open = false;
  LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0;
  lb.classList.remove('show');
  lightboxSyncZoomUI();
  document.body.style.overflow = LIGHTBOX.lockOverflow == null ? '' : LIGHTBOX.lockOverflow;
  LIGHTBOX.lockOverflow = null;
  LIGHTBOX.list = [];
  LIGHTBOX.idx = 0;
  const img = $('#lightboxImg');
  if (img) { img.style.transition = 'none'; img.style.transform = ''; img.style.opacity = '1'; }
}

// 点击任一带 data-lightbox 的图片：把同一图库（同一内容的全部图片）一起打开，可左右滑动查看
document.addEventListener('click', e => {
  const img = e.target.closest ? e.target.closest('[data-lightbox]') : null;
  if (!img) return;
  // 新闻 / 生活分享卡片封面：打开这条内容随消息一起发布的全部图片
  const coverStore = img.getAttribute('data-cover');
  if (coverStore) {
    const attr = coverStore === 'news' ? 'data-news' : 'data-life';
    const card = img.closest(`[${attr}]`);
    const rec = card && (DB[coverStore] || []).find(x => x.id === card.getAttribute(attr));
    const all = rec && Array.isArray(rec.images) ? rec.images.filter(Boolean) : [];
    openLightbox(all.length ? all : [img.getAttribute('data-lightbox')], 0);
    return;
  }
  const scope = img.closest('[data-gallery]') || img.closest('.item__media, .chat-media') || img.parentElement;
  const nodes = scope ? Array.from(scope.querySelectorAll('[data-lightbox]')) : [img];
  let list = nodes.map(el => el.getAttribute('data-lightbox')).filter(Boolean);
  let idx = nodes.indexOf(img);
  if (!list.length) { list = [img.getAttribute('data-lightbox')].filter(Boolean); idx = 0; }
  if (idx < 0) idx = 0;
  openLightbox(list, idx);
});
$('#lightboxClose').addEventListener('click', closeLightbox);
$('#lightboxPrev').addEventListener('click', () => lightboxGo(-1, -1));
$('#lightboxNext').addEventListener('click', () => lightboxGo(1, 1));
$('#lightbox').addEventListener('click', e => {
  if (LIGHTBOX.swipeGuard) { LIGHTBOX.swipeGuard = false; return; }
  if (e.target.id === 'lightbox' || e.target.id === 'lightboxStage') closeLightbox();
});

// 手势：100% 时左右滑动切换；双击（连续两次轻点）放大 / 还原；双指捏合缩放；放大后拖动平移
(() => {
  const lb = $('#lightbox');
  const img = $('#lightboxImg');
  if (!lb || !img) return;
  const pts = new Map();
  let sx = 0, sy = 0, dx = 0, axis = '', moved = false, t0 = 0;
  let pan = { x: 0, y: 0 };
  let pinch = null; // { dist, midX, midY, scale, tx, ty }
  let lastTap = { t: 0, x: 0, y: 0 };
  const multi = () => LIGHTBOX.list.length > 1;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  lb.addEventListener('pointerdown', e => {
    if (!LIGHTBOX.open) return;
    if (e.target.closest && e.target.closest('button')) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const arr = Array.from(pts.values());
      const m = mid(arr[0], arr[1]);
      pinch = { dist: Math.max(1, dist(arr[0], arr[1])), midX: m.x, midY: m.y, scale: LIGHTBOX.scale, tx: LIGHTBOX.tx, ty: LIGHTBOX.ty };
      axis = 'pinch'; moved = true; dx = 0;
      img.classList.add('is-dragging');
      img.style.transition = 'none';
      return;
    }
    if (pts.size > 2) return;
    sx = e.clientX; sy = e.clientY; dx = 0; axis = ''; moved = false; t0 = performance.now();
    pan = { x: LIGHTBOX.tx, y: LIGHTBOX.ty };
    img.classList.add('is-dragging');
    img.style.transition = 'none';
  });
  window.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const arr = Array.from(pts.values());
      const m = mid(arr[0], arr[1]);
      const s2 = Math.max(1, Math.min(LB_ZOOM.max, pinch.scale * (dist(arr[0], arr[1]) / pinch.dist)));
      const rect = img.getBoundingClientRect();
      const cx = rect.left + rect.width / 2 - LIGHTBOX.tx;
      const cy = rect.top + rect.height / 2 - LIGHTBOX.ty;
      const ratio = s2 / pinch.scale;
      // 以双指中点为锚点缩放，同时跟随中点移动平移
      LIGHTBOX.scale = s2;
      LIGHTBOX.tx = m.x - cx - ratio * (pinch.midX - cx - pinch.tx);
      LIGHTBOX.ty = m.y - cy - ratio * (pinch.midY - cy - pinch.ty);
      lightboxApplyZoom(false);
      return;
    }
    if (pts.size !== 1 || pinch) return;
    const mx = e.clientX - sx, my = e.clientY - sy;
    if (LIGHTBOX.scale > 1.001) {
      // 放大状态：任意方向拖动查看细节，不触发切换
      if (Math.abs(mx) + Math.abs(my) > 3) moved = true;
      LIGHTBOX.tx = pan.x + mx;
      LIGHTBOX.ty = pan.y + my;
      lightboxApplyZoom(false);
      return;
    }
    if (!axis) {
      if (Math.abs(mx) > 8 && Math.abs(mx) >= Math.abs(my)) axis = 'x';
      else if (Math.abs(my) > 8 && Math.abs(my) > Math.abs(mx)) axis = 'y';
    }
    if (axis !== 'x') return;
    dx = mx; moved = true;
    if (multi()) {
      img.style.transition = 'none';
      img.style.transform = `translateX(${dx * 0.62}px)`;
      img.style.opacity = String(Math.max(0.35, 1 - Math.abs(dx) / 520));
    }
  });
  const finish = e => {
    if (e && e.pointerId !== undefined) {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
    } else {
      pts.clear();
    }
    if (pinch) {
      if (pts.size >= 2) return;
      if (pts.size === 1) {
        // 松开一根手指后，剩下那根继续当单指拖动
        const rest = Array.from(pts.values())[0];
        pinch = null; sx = rest.x; sy = rest.y; dx = 0; axis = ''; moved = false; t0 = performance.now();
        pan = { x: LIGHTBOX.tx, y: LIGHTBOX.ty };
        return;
      }
      pinch = null;
      img.classList.remove('is-dragging');
      LIGHTBOX.swipeGuard = true;
      setTimeout(() => { LIGHTBOX.swipeGuard = false; }, 260);
      if (LIGHTBOX.scale <= 1.02) { LIGHTBOX.scale = 1; LIGHTBOX.tx = 0; LIGHTBOX.ty = 0; }
      lightboxApplyZoom(true);
      return;
    }
    if (pts.size > 0) return;
    const wasX = axis === 'x';
    const wasPan = LIGHTBOX.scale > 1.001;
    const distX = dx;
    const px = e && typeof e.clientX === 'number' ? e.clientX : sx;
    const py = e && typeof e.clientY === 'number' ? e.clientY : sy;
    dx = 0; axis = '';
    img.classList.remove('is-dragging');
    // 连续两次轻点（时间 340ms 内、位置相距 44px 内）= 双击：放大 / 还原
    const tap = !moved && !wasX;
    if (tap) {
      const now = performance.now();
      const isDouble = now - lastTap.t < 340 && Math.hypot(px - lastTap.x, py - lastTap.y) < 44;
      if (isDouble) {
        lastTap = { t: 0, x: 0, y: 0 };
        if (LIGHTBOX.scale > 1.001) lightboxResetZoom(true);
        else lightboxZoomAt(px, py, LB_ZOOM.dbl, true);
        return;
      }
      lastTap = { t: now, x: px, y: py };
    }
    if (wasPan) {
      LIGHTBOX.swipeGuard = true;
      setTimeout(() => { LIGHTBOX.swipeGuard = false; }, 220);
      lightboxApplyZoom(true);
      return;
    }
    if (wasX && moved) {
      LIGHTBOX.swipeGuard = true;
      setTimeout(() => { LIGHTBOX.swipeGuard = false; }, 320);
    }
    if (wasX && multi() && Math.abs(distX) >= 46) {
      lightboxGo(distX < 0 ? 1 : -1, distX < 0 ? 1 : -1);
      return;
    }
    img.style.transition = 'transform .2s ease, opacity .2s ease';
    img.style.transform = '';
    img.style.opacity = '1';
  };
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
})();

// 鼠标滚轮 / 触控板捏合缩放（以指针位置为锚点）
(() => {
  const lb = $('#lightbox');
  if (!lb) return;
  lb.addEventListener('wheel', e => {
    if (!LIGHTBOX.open) return;
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.0018));
    lightboxZoomAt(e.clientX, e.clientY, LIGHTBOX.scale * factor, true);
  }, { passive: false });
})();


window.addEventListener('resize', () => { if (LIGHTBOX.open && LIGHTBOX.scale > 1.001) lightboxApplyZoom(false); });

// 键盘：← → 切换（放大时为平移查看），+ / − 缩放，0 还原，Esc 只关闭灯箱（不误关下层的详情 / 编辑弹窗）
document.addEventListener('keydown', e => {
  if (!LIGHTBOX.open) return;
  if (e.key === 'Escape' || e.key === 'Esc') {
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    closeLightbox();
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault(); e.stopPropagation();
    if (LIGHTBOX.scale > 1.001) {
      LIGHTBOX.tx += e.key === 'ArrowLeft' ? 90 : -90;
      lightboxApplyZoom(true);
    } else {
      lightboxGo(e.key === 'ArrowLeft' ? -1 : 1, e.key === 'ArrowLeft' ? -1 : 1);
    }
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault(); e.stopPropagation();
    lightboxZoomAt(null, null, LIGHTBOX.scale * 1.5, true);
  } else if (e.key === '-' || e.key === '_') {
    e.preventDefault(); e.stopPropagation();
    lightboxZoomAt(null, null, LIGHTBOX.scale / 1.5, true);
  } else if (e.key === '0') {
    e.preventDefault(); e.stopPropagation();
    lightboxResetZoom(true);
  }
}, true);

/* ---------- 附件预览 / 下载交互 ---------- */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-file-act]');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  const key = btn.getAttribute('data-file-key') || '';
  const act = btn.getAttribute('data-file-act');
  if (act === 'preview') openFilePreview(key);
  else if (act === 'download') downloadByKey(key);
});
$('#fileModalClose').addEventListener('click', closeFileModal);
$('#fileModalMask').addEventListener('click', closeFileModal);
$('#saveGuideClose')?.addEventListener('click', closeSaveGuide);
$('#saveGuideOk')?.addEventListener('click', closeSaveGuide);
$('#saveGuideMask')?.addEventListener('click', closeSaveGuide);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#saveGuideModal')?.classList.contains('show')) closeSaveGuide();
  if (e.key === 'Escape' && $('#fileModal')?.classList.contains('show')) closeFileModal();
});

/* ---------- 访问人数（公共计数器，纯静态部署即可生效，无需后端和数据库） ---------- */
const VISITOR_COUNTER = {
  api: 'https://abacus.jasoncameron.dev',
  ns: 'cs4_25_banwu_9f3a',
  key: 'visitors'
};
// 右侧「本期访问人数」：以 2026-01-01 00:00（本地时间）为起点，每 6 天为一期；
// 每一期使用独立的计数 key（visitors_6d_<期号>），新一期自然从 0 重新开始累计。
const VISITOR_CYCLE = {
  prefix: 'visitors_6d_',
  days: 6,
  anchor: new Date(2026, 0, 1).getTime()
};
const VISITOR_FLAG_KEY = 'cs4_visitor_counted_v1';
const VISITOR_CACHE_KEY = 'cs4_visitor_last_v1';
const VISITOR_CYCLE_FLAG_KEY = 'cs4_visitor_cycle_counted_v1';
const VISITOR_CYCLE_CACHE_KEY = 'cs4_visitor_cycle_last_v1';
const VISITOR_DAY_MS = 86400000;

function visitorCycleInfo(now) {
  const d = new Date(now || Date.now());
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = Math.round((today - VISITOR_CYCLE.anchor) / VISITOR_DAY_MS);
  const index = Math.floor(dayDiff / VISITOR_CYCLE.days);
  const day = ((dayDiff % VISITOR_CYCLE.days) + VISITOR_CYCLE.days) % VISITOR_CYCLE.days + 1;
  return { index: index, day: day, days: VISITOR_CYCLE.days, key: VISITOR_CYCLE.prefix + index };
}

async function requestCounterCount(key, countMe) {
  const action = countMe ? 'hit' : 'get';
  const url = `${VISITOR_COUNTER.api}/${action}/${VISITOR_COUNTER.ns}/${key}`;
  const res = await fetch(url, { method: 'GET', cache: 'no-store' });
  if (res.status === 404 && !countMe) return null;   // 计数记录还不存在
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  const value = Number(data && (data.value !== undefined ? data.value : data.count));
  if (!Number.isFinite(value) || value < 0) throw new Error('bad count');
  return value;
}

async function loadVisitorCount() {
  const numEl = $('#visitorCount');
  const statusEl = $('#visitorStatus');
  if (!numEl || !statusEl) return;

  let alreadyCounted = false;
  try { alreadyCounted = localStorage.getItem(VISITOR_FLAG_KEY) === '1'; } catch (_) {}

  // 新访客先占位再请求，避免同一浏览器多标签同时打开时重复 +1；请求失败会撤销占位以便下次重试
  if (!alreadyCounted) {
    try { localStorage.setItem(VISITOR_FLAG_KEY, '1'); } catch (_) {}
  }

  try {
    let count;
    if (!alreadyCounted) {
      count = await requestCounterCount(VISITOR_COUNTER.key, true);
    } else {
      count = await requestCounterCount(VISITOR_COUNTER.key, false);
      // 计数器记录被重置时，重新建立一条并计数
      if (count === null) count = await requestCounterCount(VISITOR_COUNTER.key, true);
    }
    numEl.textContent = String(count);
    statusEl.textContent = alreadyCounted ? '实时统计中' : '欢迎新访客 ✓';
    try { localStorage.setItem(VISITOR_CACHE_KEY, String(count)); } catch (_) {}
  } catch (err) {
    if (!alreadyCounted) { try { localStorage.removeItem(VISITOR_FLAG_KEY); } catch (_) {} }
    let cached = '';
    try { cached = localStorage.getItem(VISITOR_CACHE_KEY) || ''; } catch (_) {}
    if (/^\d+$/.test(cached)) {
      numEl.textContent = cached;
      statusEl.textContent = '网络波动，显示上次统计';
    } else {
      numEl.textContent = '—';
      statusEl.textContent = '统计服务暂不可用，请稍后刷新';
    }
  }
}

async function loadCycleVisitorCount() {
  const numEl = $('#cycleVisitorCount');
  const statusEl = $('#cycleVisitorStatus');
  if (!numEl || !statusEl) return;

  const info = visitorCycleInfo();
  const dayText = `每 ${info.days} 天从 0 重计 · 第 ${info.day} 天`;
  let countedIdx = '';
  try { countedIdx = localStorage.getItem(VISITOR_CYCLE_FLAG_KEY) || ''; } catch (_) {}
  const alreadyCounted = countedIdx === String(info.index);

  // 同一浏览器每一期只计一次；先占位再请求，失败时撤销
  if (!alreadyCounted) {
    try { localStorage.setItem(VISITOR_CYCLE_FLAG_KEY, String(info.index)); } catch (_) {}
  }

  try {
    let count;
    if (!alreadyCounted) {
      count = await requestCounterCount(info.key, true);
    } else {
      count = await requestCounterCount(info.key, false);
      // 本期还没有任何记录（例如服务端计数丢失）时，建立这一期的计数并计入本次
      if (count === null) count = await requestCounterCount(info.key, true);
    }
    numEl.textContent = String(count);
    statusEl.textContent = dayText;
    try { localStorage.setItem(VISITOR_CYCLE_CACHE_KEY, JSON.stringify({ cycle: info.index, value: count })); } catch (_) {}
  } catch (err) {
    if (!alreadyCounted) { try { localStorage.removeItem(VISITOR_CYCLE_FLAG_KEY); } catch (_) {} }
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(VISITOR_CYCLE_CACHE_KEY) || 'null'); } catch (_) {}
    if (cached && Number(cached.cycle) === info.index && Number.isFinite(Number(cached.value))) {
      numEl.textContent = String(cached.value);
      statusEl.textContent = `网络波动 · 第 ${info.day} 天`;
    } else {
      numEl.textContent = '—';
      statusEl.textContent = '统计服务暂不可用';
    }
  }
}

/* ---------- 初始化 ---------- */
function renderAll() {
  renderNews(); renderComp(); renderTalks(); renderTeams();
  renderStudy(); renderFeedback(); renderStrength(); renderLife(); renderChat(false);
  renderCalendarPage();
  renderDashboard(); renderDataStat();
  maybeNotifyTodayReminders();
}
/* ---------- 玫瑰雨 ---------- */
function initRoseRain() {
  const box = $('#roseRain');
  if (!box) return;
  const stage = box.parentElement;
  const build = () => {
    const h = stage.offsetHeight || 460;
    const fall = h + 60;
    // 手机端减半花瓣数量，降低合成层数量与绘制压力（滚动更顺）
    const COUNT = (window.matchMedia && window.matchMedia('(max-width: 820px)').matches) ? 14 : 26;
    const tints = [
      ['#ffd1de', '#ff8fb1', '#e75480'],
      ['#ffe0e9', '#ff9dc0', '#d64f7e'],
      ['#ffc7d9', '#ff7fa8', '#c9396b'],
      ['#fff0f4', '#ffb3cd', '#e06a94']
    ];
    let html = '';
    for (let i = 0; i < COUNT; i++) {
      const left = (Math.random() * 100).toFixed(1);
      const size = (10 + Math.random() * 12).toFixed(0);
      const dur = (7 + Math.random() * 8).toFixed(1);
      const delay = (-Math.random() * dur).toFixed(1);
      const sway = (10 + Math.random() * 34).toFixed(0);
      const s = (0.7 + Math.random() * 0.7).toFixed(2);
      const o = (0.55 + Math.random() * 0.4).toFixed(2);
      const t = tints[Math.floor(Math.random() * tints.length)];
      html += `<span class="rose-petal" style="left:${left}%;width:${size}px;height:${size}px;--sway:${sway}px;--s:${s};--o:${o};--fall:${fall}px;animation-duration:${dur}s;animation-delay:${delay}s;background:linear-gradient(135deg,${t[0]},${t[1]} 45%,${t[2]})"></span>`;
    }
    box.innerHTML = html;
  };
  build();
  let timer;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(build, 250); });
}

/* ---------- 枫叶雨（仅班级新闻页显示：body.news-autumn 时由 CSS 显示，其他页面 display:none） ---------- */
function initMapleRain() {
  const box = $('#mapleRain');
  if (!box) return;
  const build = () => {
    const small = !!(window.matchMedia && window.matchMedia('(max-width: 820px)').matches);
    const COUNT = small ? 16 : 30;
    const leaf = 'M60 4Q61 18 67 26L78 14Q78 24 75 34L99 21Q97 34 92 43L116 50Q104 58 88 62L102 84Q90 84 76 76L73 94Q66 91 60 84Q54 91 47 94L44 76Q30 84 18 84L32 62Q16 58 4 50L28 43Q23 34 21 21L42 14Q42 24 45 34L53 26Q59 18 60 4Z';
    const veins = 'M60 80V22M60 80L70 34M60 80L88 40M60 80L100 52M60 80L90 72M60 80L50 34M60 80L32 40M60 80L20 52M60 80L30 72';
    const tints = [
      ['#ff8a3c', '#e23c1f', '#93131a'],
      ['#f2582a', '#d3241e', '#8a1216'],
      ['#ee4a24', '#c81f1d', '#801014'],
      ['#e8402a', '#c01b1c', '#780e12'],
      ['#d92b1f', '#a8141a', '#6a0c10'],
      ['#f7a14a', '#e0552a', '#a21a1a'],
      ['#c41e1f', '#8f1015', '#5c0a0e']
    ];
    let html = '';
    for (let i = 0; i < COUNT; i++) {
      const left = (Math.random() * 95).toFixed(1);
      const size = small ? (26 + Math.random() * 24).toFixed(0) : (34 + Math.random() * 30).toFixed(0);
      const dur = (9 + Math.random() * 9).toFixed(1);
      const delay = (-Math.random() * dur * 1.5).toFixed(1);
      const sway = (34 + Math.random() * 72).toFixed(0) * (Math.random() < 0.5 ? -1 : 1);
      const s = (0.72 + Math.random() * 0.5).toFixed(2);
      const o = (0.72 + Math.random() * 0.24).toFixed(2);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const t = tints[i % tints.length];
      const gid = 'mapleG' + i;
      html += `<span class="maple-leaf" style="left:${left}%;width:${size}px;--sway:${sway}px;--s:${s};--o:${o};--dir:${dir};animation-duration:${dur}s;animation-delay:${delay}s">` +
        `<svg viewBox="0 0 120 120" aria-hidden="true">` +
        `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0.85" y2="1">` +
        `<stop offset="0" stop-color="${t[0]}"/><stop offset="0.52" stop-color="${t[1]}"/><stop offset="1" stop-color="${t[2]}"/>` +
        `</linearGradient>` +
        `<linearGradient id="${gid}s" x1="0.1" y1="0" x2="0.7" y2="1">` +
        `<stop offset="0" stop-color="#fff" stop-opacity="0.46"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>` +
        `</linearGradient></defs>` +
        `<path d="${leaf}" fill="url(#${gid})"/>` +
        `<path d="${leaf}" fill="url(#${gid}s)"/>` +
        `<path d="${veins}" fill="none" stroke="#5c0a0e" stroke-opacity="0.46" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M60 86V114" fill="none" stroke="#6b1013" stroke-width="4.2" stroke-linecap="round"/>` +
        `</svg></span>`;
    }
    box.innerHTML = html;
  };
  build();
  let timer;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(build, 300); });
}

/* ---------- 生活分享区：米黄星空 + 流星雨 + 星星雨（仅 body.life-cream 时由 CSS 显示，其他页面整层隐藏） ---------- */
function initLifeSky() {
  const box = $('#lifeMeteor');
  if (!box) return;
  const spark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C12.9 6.7 16.6 10.2 24 12C16.6 13.8 12.9 17.3 12 24C11.1 17.3 7.4 13.8 0 12C7.4 10.2 11.1 6.7 12 0Z"/></svg>';
  const r = (a, b) => a + Math.random() * (b - a);
  const build = () => {
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    box.innerHTML = '';
    if (reduce) return;
    const small = !!(window.matchMedia && window.matchMedia('(max-width: 820px)').matches);
    const tints = ['#ffcf5c', '#ffb23e', '#f59a2b', '#ffe28c', '#ffc044'];
    let html = '';
    // 流星：桌面 9 颗（含 1 颗大流星）/ 手机 5 颗，自右上向左下斜划
    const meteors = small ? 5 : 9;
    for (let i = 0; i < meteors; i++) {
      const big = i === 0;
      const dur = r(5.2, 9.4);
      const len = small ? r(170, 260) : r(220, 380);
      const w = big ? 3.8 : r(2.1, 3.1);
      const top = r(-20, 34);
      const right = r(-8, 48);
      const dx = -r(105, 140);
      const dy = r(95, 128);
      html += `<i class="meteor${big ? ' meteor--big' : ''}" style="--top:${top.toFixed(1)}vh;--right:${right.toFixed(1)}vw;--len:${len.toFixed(0)}px;--w:${w.toFixed(1)}px;--dur:${dur.toFixed(2)}s;--delay:${(-r(0, dur)).toFixed(2)}s;--dx:${dx.toFixed(0)}vw;--dy:${dy.toFixed(0)}vh"></i>`;
    }
    // 星星雨：桌面 30 颗 / 手机 18 颗，自上而下边旋转边摇摆
    const drops = small ? 18 : 30;
    for (let i = 0; i < drops; i++) {
      const size = small ? r(10, 20) : r(12, 28);
      const dur = r(11, 22);
      html += `<span class="star-drop" style="--x:${r(-2, 100).toFixed(1)}vw;--size:${size.toFixed(0)}px;--dur:${dur.toFixed(2)}s;--delay:${(-r(0, dur)).toFixed(2)}s;--drift:${r(-100, 100).toFixed(0)}px;--r:${r(90, 420).toFixed(0)}deg;--c:${tints[i % tints.length]};--o:${r(.72, .98).toFixed(2)}">${spark}</span>`;
    }
    // 原地闪烁星点：桌面 18 颗 / 手机 11 颗
    const twinkles = small ? 11 : 18;
    for (let i = 0; i < twinkles; i++) {
      html += `<span class="star-twinkle" style="--x:${r(2, 97).toFixed(1)}vw;--y:${r(2, 92).toFixed(1)}vh;--size:${r(6, 15).toFixed(0)}px;--d:${r(1.8, 3.8).toFixed(2)}s;--dl:${(-r(0, 3)).toFixed(2)}s;--c:${tints[(i + 1) % tints.length]}">${spark}</span>`;
    }
    box.innerHTML = html;
  };
  build();
  let timer;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(build, 320); });
}

/* ---------- 右下角歌曲播放按钮 ---------- */
function initAudioFab() {
  const audio = $('#classAudio');
  const fab = $('#audioFab');
  if (!audio || !fab) return;

  const setPlaying = (playing) => {
    fab.classList.toggle('is-playing', playing);
    fab.setAttribute('aria-label', playing ? '停止播放' : '播放歌曲');
    fab.title = playing ? '停止播放' : '播放音乐';
  };

  fab.addEventListener('click', async () => {
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      fab.classList.add('is-loading');
      try {
        await audio.play();
        setPlaying(true);
      } catch (err) {
        setPlaying(false);
        if (err && err.name === 'NotAllowedError') toast('请再点击一次播放按钮', 'error');
        else toast('音乐暂时无法播放，请刷新页面重试', 'error');
      } finally {
        fab.classList.remove('is-loading');
      }
    } else {
      audio.pause();
      audio.currentTime = 0;
      setPlaying(false);
      fab.classList.remove('is-loading');
    }
  });

  audio.addEventListener('ended', () => setPlaying(false));
  audio.addEventListener('error', () => { setPlaying(false); fab.classList.remove('is-loading'); });
}

/* ---------- 页脚艺术字牌匾：仅在滚入视野时播放动画，不在屏外空转 ---------- */
function initSloganMotion() {
  const box = document.querySelector('.footer-slogan');
  if (!box) return;
  if (!('IntersectionObserver' in window)) { box.classList.add('is-live'); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => box.classList.toggle('is-live', en.isIntersecting));
  }, { rootMargin: '140px 0px' });
  io.observe(box);
}

/* ---------- 顶栏实时日期：年月日 + 星期 ---------- */
function renderTodayDate() {
  const d = new Date();
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][d.getDay()];
  const dateStr = `${y}年${String(m).padStart(2, '0')}月${String(day).padStart(2, '0')}日`;
  const box = $('#todayDate');
  if (!box) return;
  const sig = dateStr + week;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.dataset.weekend = (d.getDay() === 0 || d.getDay() === 6) ? '1' : '0';
  $('#todayDateText').textContent = dateStr;
  $('#todayWeekText').textContent = week;
  box.title = `${dateStr} ${week}`;
}

function init() {
  applyWeChatAndroidUploadFix();
  const backHome = document.getElementById('backHomeLink');
  if (backHome) backHome.href = 'index.html' + location.search;
  renderTodayDate();
  // 每 20 秒校准一次，跨零点自动切换到新的一天
  setInterval(renderTodayDate, 20000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') renderTodayDate(); });
  // 默认日期填今天
  $$('input[type="date"]').forEach(i => { if (!i.value) i.value = nowDate(); });
  renderAll();
  loadVisitorCount();
  loadCycleVisitorCount();
  initRoseRain();
  initMapleRain();
  initLifeSky();
  updateAdminUI();
  initAudioFab();
  initSloganMotion();
  // 日历提醒浮窗：每 30 秒检查一次，跨天或日期临近变化时自动更新倒计时（内容未变不重绘，滚动动画保持连续）；
  // 日期一旦过去就不再在浮窗与倒计时中提示
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    renderHomeCalTicker();
    renderCalCountdowns();
    renderCalTodayBanner();
  }, 30000);
}
init();

/* ---------- 云端初始化与定时同步 ---------- */
function startCloudPolling() {
  if (window.__cs4CloudPoll) return;
  window.__cs4CloudPoll = setInterval(async () => {
    if (document.visibilityState === 'hidden' || !cloudClient) return;
    if (cloudClassReady && !cloudSyncing) {
      if (hasLocalClassChanges()) {
        pushClassChanges();
      } else {
        try { await pullClassFromCloud(); }
        catch (err) { console.warn('同步班级内容失败', err); cloudErrToast('云端同步失败，请检查网络后重试'); }
      }
    }
    if (!chatCloudLoading) await loadChatFromCloud();
    if (!dmCloudLoading) await loadDmFromCloud();
  }, 3000);
  // 日常聊天群 / 私聊窗口打开时：聊天刷新加密到约 1.1 秒一次，别人发出的消息基本即时出现
  if (window.__cs4ChatFastPoll) return;
  const chatFastKick = () => {
    if (document.visibilityState === 'hidden' || !cloudClient) return;
    if (!chatCloudLoading) loadChatFromCloud();
    if (dmModalOpen() && !dmCloudLoading) loadDmFromCloud();
  };
  window.__cs4ChatFastPoll = setInterval(() => {
    if (document.visibilityState === 'hidden' || !cloudClient) return;
    const chatPage = document.getElementById('page-chat');
    if (!((chatPage && chatPage.classList.contains('active')) || dmModalOpen())) return;
    if (!chatCloudLoading) loadChatFromCloud();
    if (dmModalOpen() && !dmCloudLoading) loadDmFromCloud();
  }, 1100);
  // 切回页面、窗口重新获得焦点或网络恢复时立即同步一次，不用等下一轮
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chatFastKick(); });
  window.addEventListener('focus', chatFastKick);
  window.addEventListener('online', chatFastKick);
}
async function initCloudAndSync() {
  if (!cloudClient) { enterLocalMode(new Error('云服务 SDK 未加载')); return; }
  try { await initClassCloud(); }
  catch (err) {
    if (isCloudOriginBlocked(err)) { enterLocalMode(err); return; }
    console.warn('班级数据云端初始化失败', err);
    cloudErrToast('云端内容加载失败，请检查网络后刷新重试');
    // 刚打开页面时偶尔会遇到网络抖动或授权尚未就绪：自动延迟重试，不必手动刷新
    clearTimeout(window.__cs4CloudRetry);
    window.__cs4CloudRetry = setTimeout(() => {
      if (!cloudClassReady && cloudClient && !cloudLocalMode && document.visibilityState !== 'hidden') initCloudAndSync();
    }, 4000);
    return;
  }
  if (cloudLocalMode || !cloudClient) return;
  try { await initChatCloud(); }
  catch (err) {
    if (isCloudOriginBlocked(err)) { enterLocalMode(err); return; }
    console.warn('聊天云端初始化失败', err);
  }
  if (cloudLocalMode || !cloudClient) return;
  try { await initDmCloud(); }
  catch (err) { console.warn('私聊云端初始化失败', err); }
  startCloudPolling();
}
initCloudAndSync();
