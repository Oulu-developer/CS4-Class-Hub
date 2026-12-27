/* =========================================================
   25计科四班班务管理 · 视频附件能力（全站发布板块通用）
   - 所有发布表单自动注入「添加视频」选择器（新闻 / 竞赛 / 言论 / 组队 / 学习 /
     反馈 / 优势 / 生活分享）
   - 聊天、私聊支持发送视频（点击 🎬 视频 按钮）
   - 编辑弹窗支持查看 / 更换 / 移除视频
   - 5MB 以内（MP4 / WebM）：直接内嵌保存（files 中 data URL），无需登录，
     所有同学打开页面就能看到封面并点击播放
   - 较大或较长的视频（如手机相册里 10～20 分钟的视频）：登录后原画质上传到
     云存储（js/auth.js），files 中只保存云端路径与封面，其他同学登录后点击即可
     在线播放（不压缩、不等待转码，几百 MB 的长视频也能正常发布）
   - 离线 / 本机模式：退回浏览器内自动压缩为 720P（≤ 75 秒）
   ========================================================= */
(function () {
  'use strict';

  /* 单段视频 data URL 目标上限（字符数，约 5.2MB 二进制；与全站 11MB 附件总上限兼容） */
  const VIDEO_TARGET_CHARS = 7.0 * 1024 * 1024;
  /* 原文件不超过该大小且格式可直接播放时，不重新编码，直接保存 */
  const VIDEO_RAW_MAX_BYTES = 5.2 * 1024 * 1024;
  /* 需要压缩时允许的最长时长（秒）；实时压缩约等于视频时长 */
  const VIDEO_MAX_DURATION = 75;
  /* 原文件绝对上限 */
  const VIDEO_MAX_ABS_BYTES = 400 * 1024 * 1024;
  const MAX_OUT_DIM = 720;
  const FPS = 24;

  const FILM_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3.2"/><path d="M10 9.3l4.6 2.7-4.6 2.7z" fill="currentColor" stroke="none"/></svg>';

  const FORM_STATE = new WeakMap();

  function extOf(name) {
    return String(name || '').split('.').pop().toLowerCase();
  }
  function isVideoFile(file) {
    if (!file) return false;
    if (/^video\//i.test(file.type || '')) return true;
    return /\.(mp4|m4v|webm|mov|avi|mkv|3gp|ogv)$/i.test(file.name || '');
  }
  function fmtSize(bytes) {
    const n = Number(bytes) || 0;
    if (!n) return '';
    if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(n >= 10 * 1024 * 1024 ? 0 : 1) + 'MB';
    return Math.max(1, Math.round(n / 1024)) + 'KB';
  }
  function fmtDur(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function normalizeDataUrl(dataUrl, mime) {
    const s = String(dataUrl || '');
    if (!/^data:/.test(s)) throw new Error('视频数据处理失败，请重试');
    return s.replace(/^data:[^;,]*/, 'data:' + mime);
  }
  function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(new Error('读取视频数据失败'));
      r.readAsDataURL(blob);
    });
  }

  /* ---------- 录制格式：优先 MP4（微信 / iOS 兼容最好），不支持时退回 WebM ---------- */
  function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const list = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1.4D401E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    for (const m of list) {
      try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) { /* ignore */ }
    }
    return '';
  }

  /* ---------- 读取视频基本信息（尺寸 / 时长） ---------- */
  function createVideoEl(file) {
    return new Promise((resolve, reject) => {
      let url = '';
      try { url = URL.createObjectURL(file); } catch (e) { reject(new Error('无法读取视频文件')); return; }
      const video = document.createElement('video');
      video.preload = 'auto';
      video.muted = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      let done = false;
      let timer = 0;
      const release = () => {
        try { video.removeAttribute('src'); video.load(); } catch (e) { /* ignore */ }
        try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
      };
      const fail = msg => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        release();
        reject(new Error(msg));
      };
      const ok = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve({
          video,
          url,
          duration: isFinite(video.duration) && video.duration > 0 ? video.duration : 0,
          w: video.videoWidth || 0,
          h: video.videoHeight || 0,
          release
        });
      };
      timer = setTimeout(() => fail('读取视频超时，请换一段视频试试'), 15000);
      video.onloadedmetadata = () => {
        if (isFinite(video.duration) && video.duration > 0) { ok(); return; }
        // 部分 WebM 的时长要稍等才就绪
        setTimeout(() => {
          if (done) return;
          if (video.videoWidth) ok();
          else fail('无法读取视频画面，请转为 MP4（H.264）后重试');
        }, 700);
      };
      video.onerror = () => fail('无法识别这个视频格式，请转为 MP4（H.264）后重试');
      video.src = url;
    });
  }

  function seekTo(video, t) {
    return new Promise(resolve => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        video.removeEventListener('seeked', finish);
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, 1500);
      if (Math.abs((video.currentTime || 0) - t) < 0.02 && video.readyState >= 2) { finish(); return; }
      video.addEventListener('seeked', finish);
      try { video.currentTime = t; } catch (e) { finish(); }
    });
  }

  /* 截取一帧作为封面（JPEG），失败不影响上传 */
  async function capturePoster(video, duration) {
    try {
      const w = video.videoWidth, h = video.videoHeight;
      if (!w || !h) return '';
      const dur = Number(duration) || 0;
      let t = dur > 1.2 ? Math.min(1.0, dur * 0.12) : 0.1;
      if (dur && t > dur - 0.08) t = Math.max(0, dur * 0.5);
      try { video.muted = true; } catch (e) { /* ignore */ }
      await seekTo(video, t);
      const maxW = 560;
      const scale = Math.min(1, maxW / w);
      const cv = document.createElement('canvas');
      cv.width = Math.max(2, Math.round(w * scale));
      cv.height = Math.max(2, Math.round(h * scale));
      const ctx = cv.getContext('2d');
      ctx.drawImage(video, 0, 0, cv.width, cv.height);
      let d = cv.toDataURL('image/jpeg', 0.72);
      if (d.length > 140000) d = cv.toDataURL('image/jpeg', 0.55);
      return d;
    } catch (e) {
      return '';
    }
  }

  /* ---------- 浏览器内转码压缩：画布逐帧绘制 + MediaRecorder 录制为 720P ---------- */
  async function transcodeVideo(file, info, hooks) {
    const onProgress = hooks.onProgress || function () {};
    const shouldCancel = hooks.shouldCancel || function () { return false; };
    const video = info.video;
    const duration = info.duration || 0;
    const mime = pickRecorderMime();
    if (!mime) throw new Error('当前浏览器不支持视频压缩，请剪短到 5MB 以内或换用系统浏览器后再上传');
    const srcW = info.w || video.videoWidth;
    const srcH = info.h || video.videoHeight;
    if (!srcW || !srcH) throw new Error('无法读取视频画面，请换一段视频试试');
    const scale = Math.min(1, MAX_OUT_DIM / Math.max(srcW, srcH));
    const outW = Math.max(2, Math.round(srcW * scale / 2) * 2);
    const outH = Math.max(2, Math.round(srcH * scale / 2) * 2);
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');

    let stream = null;
    try { stream = canvas.captureStream(FPS); } catch (e) { /* ignore */ }
    if (!stream || !stream.getVideoTracks().length) {
      throw new Error('当前浏览器不支持视频压缩，请剪短到 5MB 以内或换用系统浏览器后再上传');
    }

    /* 音频：通过 WebAudio 从 video 抽取音轨接入录制流；图里不接扬声器，压缩时不会外放声音 */
    let audioCtx = null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const actx = new AC();
        if (actx.state === 'suspended') { try { await actx.resume(); } catch (e) { /* ignore */ } }
        const srcNode = actx.createMediaElementSource(video);
        const dest = actx.createMediaStreamDestination();
        srcNode.connect(dest);
        const at = dest.stream.getAudioTracks();
        if (at.length) {
          at.forEach(t => stream.addTrack(t));
          audioCtx = actx;
        } else {
          try { actx.close(); } catch (e) { /* ignore */ }
        }
      }
    } catch (e) {
      console.warn('视频音频轨道不可用，将录制为无声视频', e);
      audioCtx = null;
    }

    /* 码率：按目标体积与时长计算，画面最高 2.4Mbps、最低 260kbps */
    const budgetBits = VIDEO_TARGET_CHARS * 0.75 * 8 * 0.92;
    const durForRate = Math.max(1, duration || 1);
    const totalBps = Math.floor(budgetBits / durForRate);
    const audioBps = 96000;
    const videoBps = Math.min(2400000, Math.max(260000, totalBps - audioBps));

    let rec = null;
    try {
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: videoBps, audioBitsPerSecond: audioBps });
    } catch (e) {
      try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: videoBps }); }
      catch (e2) {
        try { stream.getTracks().forEach(t => t.stop()); } catch (_) {}
        if (audioCtx) { try { audioCtx.close(); } catch (_) {} }
        throw new Error('当前浏览器不支持视频压缩，请剪短到 5MB 以内或换用系统浏览器后再上传');
      }
    }

    const chunks = [];
    rec.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    const stopped = new Promise((resolve, reject) => {
      rec.onstop = () => resolve();
      rec.onerror = () => reject(new Error('视频压缩失败，请重试'));
    });

    let finished = false;
    let cancelled = false;
    let frameTimer = 0;
    let rvfcHandle = 0;
    let lastReport = 0;
    let watchdog = 0;

    const drawFrame = () => { try { ctx.drawImage(video, 0, 0, outW, outH); } catch (e) { /* ignore */ } };
    const reportProgress = cur => {
      const now = Date.now();
      const pct = duration ? Math.max(0, Math.min(1, cur / duration)) : 0;
      if (pct >= 1 || now - lastReport > 160) {
        lastReport = now;
        try { onProgress(pct); } catch (e) { /* ignore */ }
      }
    };
    const stopRecorder = immediate => {
      if (!rec) return;
      const doStop = () => { try { if (rec.state !== 'inactive') rec.stop(); } catch (e) { /* ignore */ } };
      if (immediate) doStop();
      else setTimeout(doStop, 120);
    };
    const cleanup = () => {
      if (frameTimer) { clearInterval(frameTimer); frameTimer = 0; }
      if (watchdog) { clearTimeout(watchdog); watchdog = 0; }
      if (rvfcHandle && typeof video.cancelVideoFrameCallback === 'function') {
        try { video.cancelVideoFrameCallback(rvfcHandle); } catch (e) { /* ignore */ }
        rvfcHandle = 0;
      }
      try { video.onended = null; } catch (e) { /* ignore */ }
      try { video.pause(); } catch (e) { /* ignore */ }
      try { stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { /* ignore */ } }); } catch (e) { /* ignore */ }
      if (audioCtx) { try { audioCtx.close(); } catch (e) { /* ignore */ } audioCtx = null; }
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      drawFrame();
      try { onProgress(1); } catch (e) { /* ignore */ }
      stopRecorder(false);
    };
    const cancelNow = () => {
      if (finished) return;
      cancelled = true;
      finished = true;
      stopRecorder(true);
    };

    try {
      // 录制带声音的原始流；若浏览器拦截带声音的自动播放，则退回静音录制（画面仍可压缩）
      video.muted = false;
      video.volume = 1;
      try { video.currentTime = 0; } catch (e) { /* ignore */ }
      await seekTo(video, 0);
      if (shouldCancel()) { cancelled = true; return Promise.reject(new Error('已取消视频处理')); }
      video.onended = () => finish();
      rec.start();
      try {
        await video.play();
      } catch (err) {
        try {
          video.muted = true;
          await video.play();
        } catch (err2) {
          cancelNow();
          await stopped.catch(() => {});
          throw new Error('浏览器阻止了视频处理，请重试或换用系统浏览器');
        }
      }
      const tick = () => {
        if (finished) return;
        if (shouldCancel()) { cancelNow(); return; }
        drawFrame();
        reportProgress(video.currentTime || 0);
        if (video.ended) finish();
      };
      if (typeof video.requestVideoFrameCallback === 'function') {
        let lastFrameTs = 0;
        const onFrame = now => {
          if (finished) return;
          tick();
          if (finished) return;
          // 后台标签页里 rVFC 可能暂停触发，靠定时器兜底
          if (now - lastFrameTs > 0) lastFrameTs = now;
          rvfcHandle = video.requestVideoFrameCallback(onFrame);
        };
        rvfcHandle = video.requestVideoFrameCallback(onFrame);
      }
      // 定时器兜底：逐帧绘制 + 进度上报 + 结束检测
      frameTimer = setInterval(tick, Math.round(1000 / FPS));
      watchdog = setTimeout(() => { if (!finished) finish(); }, Math.max(4000, ((duration || 10) + 12) * 1000));

      await stopped;
      if (cancelled || shouldCancel()) throw new Error('已取消视频处理');
      const baseMime = /mp4/i.test(rec.mimeType || mime) ? 'video/mp4' : 'video/webm';
      const blob = new Blob(chunks, { type: baseMime });
      if (!blob.size) throw new Error('视频压缩失败，请重试');
      let dataUrl = await blobToDataURL(blob);
      dataUrl = normalizeDataUrl(dataUrl, baseMime);
      return {
        dataUrl,
        mime: baseMime,
        size: blob.size,
        w: outW,
        h: outH,
        ext: baseMime === 'video/mp4' ? 'mp4' : 'webm'
      };
    } finally {
      cleanup();
    }
  }

  /* ---------- 统一处理一个视频文件 → 附件条目 { kind:'video', ... } ---------- */
  async function processVideoFile(file, opts) {
    opts = opts || {};
    const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};
    const onStage = typeof opts.onStage === 'function' ? opts.onStage : function () {};
    const shouldCancel = typeof opts.shouldCancel === 'function' ? opts.shouldCancel : function () { return false; };
    if (!file) throw new Error('没有选择视频文件');
    if (!isVideoFile(file)) throw new Error('请选择视频文件（MP4 / MOV / WebM 等）');

    onStage('reading');
    onProgress(-1);
    const info = await createVideoEl(file);
    try {
      if (!info.w || !info.h) throw new Error('无法读取视频画面，请转为 MP4（H.264）后重试');
      const duration = info.duration || 0;

      onStage('poster');
      const poster = await capturePoster(info.video, duration);

      const rawExt = extOf(file.name);
      const rawType = String(file.type || '').toLowerCase();
      const isMp4Like = rawExt === 'mp4' || rawExt === 'm4v' || rawType === 'video/mp4';
      const isWebmLike = rawExt === 'webm' || rawType === 'video/webm';
      const directExt = isMp4Like ? 'mp4' : (isWebmLike ? 'webm' : '');
      const baseName = String(file.name || '视频').replace(/\.[^.]+$/, '').slice(0, 48) || '视频';
      const meta = {
        kind: 'video',
        poster: poster || '',
        duration: Math.round((duration || 0) * 10) / 10,
        w: info.w,
        h: info.h
      };

      // 1) 5MB 以内且是通用格式（MP4 / WebM）：原样内嵌保存，无需登录，所有同学点开就能播放
      if (directExt && file.size <= VIDEO_RAW_MAX_BYTES) {
        onStage('reading');
        const mime = directExt === 'webm' ? 'video/webm' : 'video/mp4';
        const dataUrl = normalizeDataUrl(await blobToDataURL(file), mime);
        if (dataUrl.length > VIDEO_TARGET_CHARS * 1.06) {
          throw new Error('视频数据过大，请剪短后再上传');
        }
        return Object.assign({}, meta, {
          name: baseName + '.' + directExt,
          data: dataUrl,
          mime: mime,
          size: file.size
        });
      }

      // 2) 较大 / 较长的视频（手机相册里 10～20 分钟的视频都走这里）：登录后原画质上传到云存储
      const canCloud = !!(window.CS4Auth && typeof CS4Auth.isCloudReady === 'function' && CS4Auth.isCloudReady() && typeof CS4Auth.uploadVideo === 'function');
      if (canCloud) {
        const maxBytes = Number(CS4Auth.maxBytes) || (2 * 1024 * 1024 * 1024);
        if (file.size > maxBytes) {
          throw new Error('视频文件超过 ' + Math.round(maxBytes / 1024 / 1024 / 1024) + 'GB，请先剪辑短一些再上传');
        }
        onStage('login');
        const logged = await CS4Auth.ensureLoggedIn();
        if (!logged) throw new Error('已取消登录：较大或较长的视频需要登录后上传到云存储（5MB 以内的小视频可直接发布，无需登录）');
        if (shouldCancel()) throw new Error('已取消视频处理');
        onStage('uploading');
        const up = await CS4Auth.uploadVideo(file);
        if (shouldCancel()) throw new Error('已取消视频处理');
        return Object.assign({}, meta, {
          name: baseName + '.' + (up.ext || 'mp4'),
          cloud: true,
          path: up.path,
          mime: up.mime || file.type || ('video/' + (up.ext || 'mp4')),
          size: up.size || file.size
        });
      }

      // 3) 离线 / 本机模式：退回浏览器内实时压缩（最长 75 秒）
      if (file.size > VIDEO_MAX_ABS_BYTES) throw new Error('视频文件过大（超过 400MB），请先剪辑后再上传');
      if (duration && duration > VIDEO_MAX_DURATION) {
        throw new Error('当前未连接云端：' + Math.round(duration) + ' 秒的视频需要联网并登录后上传到云存储；离线时仅支持 ' + VIDEO_MAX_DURATION + ' 秒以内的短视频');
      }
      onStage('compressing');
      onProgress(0);
      const tr = await transcodeVideo(file, info, { onProgress, shouldCancel });
      const totalChars = tr.dataUrl.length + (poster ? poster.length : 0);
      if (totalChars > VIDEO_TARGET_CHARS * 1.12) {
        throw new Error('视频压缩后仍然偏大，请剪短到 30 秒以内再上传');
      }
      return Object.assign({}, meta, {
        name: baseName + '.' + tr.ext,
        data: tr.dataUrl,
        mime: tr.mime,
        size: tr.size || 0,
        w: tr.w || info.w,
        h: tr.h || info.h
      });
    } finally {
      try { info.release(); } catch (e) { /* ignore */ }
    }
  }

  /* =========================================================
     发布表单：自动注入视频选择器
     ========================================================= */
  function revokePreview(st) {
    if (st && st.previewUrl) {
      try { URL.revokeObjectURL(st.previewUrl); } catch (e) { /* ignore */ }
      st.previewUrl = '';
    }
  }

  function renderFormVideo(form, opt) {
    const st = FORM_STATE.get(form);
    if (!st) return;
    const box = st.box;
    const drop = box.querySelector('[data-video-drop]');
    const busy = box.querySelector('[data-video-busy]');
    const stage = box.querySelector('[data-video-stage]');
    const preview = box.querySelector('[data-video-prev]');
    const meta = box.querySelector('[data-video-meta]');
    if (!drop || !busy || !stage || !preview || !meta) return;

    if (st.status === 'busy') {
      drop.hidden = true;
      stage.hidden = true;
      busy.hidden = false;
      const title = busy.querySelector('[data-video-busy-title]');
      const bar = busy.querySelector('[data-video-bar]');
      const pct = busy.querySelector('[data-video-pct]');
      if (title && opt && opt.title) title.textContent = opt.title;
      if (bar) {
        if (opt && typeof opt.pct === 'number') {
          bar.style.opacity = '1';
          bar.style.width = Math.round(Math.max(0, Math.min(1, opt.pct)) * 100) + '%';
          if (pct) pct.textContent = Math.round(Math.max(0, Math.min(1, opt.pct)) * 100) + '%';
        } else {
          bar.style.opacity = '.55';
          bar.style.width = '30%';
          if (pct) pct.textContent = '处理中';
        }
      }
      return;
    }

    busy.hidden = true;
    if (st.status === 'ready' && st.entry) {
      drop.hidden = true;
      stage.hidden = false;
      revokePreview(st);
      const e = st.entry;
      const isCloud = !!e.cloud;
      try { preview.pause(); } catch (err) { /* ignore */ }
      if (isCloud) {
        // 云端视频：预览区只显示封面（真正的播放走发布后的视频舞台，播放时再签名取地址）
        preview.removeAttribute('src');
        if (e.poster) preview.setAttribute('poster', e.poster);
        else preview.removeAttribute('poster');
        preview.controls = false;
        try { preview.load(); } catch (err2) { /* ignore */ }
      } else {
        try {
          const blob = dataUrlToBlob(e.data);
          st.previewUrl = URL.createObjectURL(blob);
          preview.src = st.previewUrl;
          preview.controls = true;
          if (e.poster) preview.poster = e.poster;
          else preview.removeAttribute('poster');
        } catch (err3) {
          preview.removeAttribute('src');
          preview.removeAttribute('poster');
        }
      }
      const chips = [];
      if (isCloud) chips.push('☁ 云存储原画质');
      if (e.duration) chips.push('时长 ' + fmtDur(e.duration));
      if (e.w && e.h) chips.push(e.w + '×' + e.h);
      if (e.size) chips.push(fmtSize(e.size));
      chips.push(isCloud ? '发布后同学们登录即可点击播放' : '发布后所有同学点击即可播放');
      meta.innerHTML = `<b>🎬 ${esc(e.name)}</b>` + chips.map(x => `<span>${esc(x)}</span>`).join('');
      return;
    }

    // 空状态
    drop.hidden = false;
    stage.hidden = true;
    try { preview.pause(); } catch (e) { /* ignore */ }
    preview.removeAttribute('src');
    preview.removeAttribute('poster');
    revokePreview(st);
  }

  function setFormBusyText(form, stageName) {
    const st = FORM_STATE.get(form);
    if (!st) return;
    const busy = st.box.querySelector('[data-video-busy]');
    const title = busy && busy.querySelector('[data-video-busy-title]');
    if (!title) return;
    if (stageName === 'compressing') title.textContent = '正在压缩视频为 720P…';
    else if (stageName === 'poster') title.textContent = '正在截取视频封面…';
    else if (stageName === 'login') title.textContent = '较大视频需要登录后上传到云存储…';
    else if (stageName === 'uploading') title.textContent = '正在上传视频到云存储（原画质）…';
    else title.textContent = '正在读取视频…';
  }

  async function startFormVideo(form, file) {
    const st = FORM_STATE.get(form);
    if (!st) return;
    if (st.status === 'busy') { toast('上一段视频还在处理中，请稍候', 'error'); return; }
    const token = ++st.token;
    const prevPath = st.entry && st.entry.cloud && st.entry.path ? st.entry.path : '';
    revokePreview(st);
    st.status = 'busy';
    st.entry = null;
    if (prevPath && window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
      try { CS4Auth.deleteVideos([prevPath]); } catch (e) { /* ignore */ }
    }
    renderFormVideo(form, { title: '正在读取视频…' });
    let tick = 0;
    const stopTick = () => { if (tick) { clearInterval(tick); tick = 0; } };
    const startTick = () => {
      stopTick();
      const startedAt = Date.now();
      const busy = st.box.querySelector('[data-video-busy]');
      const pctEl = busy && busy.querySelector('[data-video-pct]');
      if (pctEl) pctEl.textContent = '上传中';
      tick = setInterval(() => {
        if (st.token !== token) { stopTick(); return; }
        const b = st.box.querySelector('[data-video-busy]');
        const el = b && b.querySelector('[data-video-pct]');
        if (el) el.textContent = '已用 ' + Math.max(1, Math.round((Date.now() - startedAt) / 1000)) + 's';
      }, 1000);
    };
    const dropUploaded = e => {
      if (e && e.cloud && e.path && window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
        try { CS4Auth.deleteVideos([e.path]); } catch (err) { /* ignore */ }
      }
    };
    try {
      const entry = await processVideoFile(file, {
        onStage: name => {
          if (st.token !== token) return;
          setFormBusyText(form, name);
          const busy = st.box.querySelector('[data-video-busy]');
          if (busy) busy.classList.toggle('is-uploading', name === 'uploading');
          if (name === 'uploading') startTick(); else stopTick();
        },
        onProgress: pct => {
          if (st.token !== token) return;
          if (pct < 0) { renderFormVideo(form, { title: '正在读取视频…' }); return; }
          const busy = st.box.querySelector('[data-video-busy]');
          if (!busy) return;
          const bar = busy.querySelector('[data-video-bar]');
          const pctEl = busy.querySelector('[data-video-pct]');
          const title = busy.querySelector('[data-video-busy-title]');
          if (title && pct > 0) title.textContent = '正在压缩视频为 720P…';
          if (bar) { bar.style.opacity = '1'; bar.style.width = Math.round(pct * 100) + '%'; }
          if (pctEl) pctEl.textContent = Math.round(pct * 100) + '%';
        },
        shouldCancel: () => st.token !== token
      });
      stopTick();
      if (st.token !== token) { dropUploaded(entry); return; }
      const totalErr = attachTotalError(attachCharsOf([], [entry]));
      if (totalErr) { dropUploaded(entry); throw new Error(totalErr); }
      st.status = 'ready';
      st.entry = entry;
      renderFormVideo(form, {});
      toast(entry.cloud ? '视频已上传到云存储，发布后同学们登录即可点击播放' : '视频已添加，发布后所有同学都能点击播放');
    } catch (err) {
      stopTick();
      if (st.token !== token) return;
      st.status = 'empty';
      st.entry = null;
      renderFormVideo(form, {});
      toast((err && err.message) || '视频处理失败，请重试', 'error');
    }
  }

  function clearFormVideo(form, notifyUser) {
    const st = FORM_STATE.get(form);
    if (!st) return;
    if (st.status === 'empty') return;
    const dropped = st.entry && st.entry.cloud && st.entry.path ? st.entry.path : '';
    st.token++;
    st.status = 'empty';
    st.entry = null;
    renderFormVideo(form, {});
    if (dropped && window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
      try { CS4Auth.deleteVideos([dropped]); } catch (e) { /* ignore */ }
    }
    if (notifyUser) toast(st.cancelMsg || '已移除视频');
  }

  function bindFormPicker(form, box) {
    const input = box.querySelector('[data-video-input]');
    const drop = box.querySelector('[data-video-drop]');
    const choose = box.querySelector('[data-video-choose]');
    const rm = box.querySelector('[data-video-rm]');
    if (!input || !drop || !choose) return;
    choose.addEventListener('click', () => {
      const st = FORM_STATE.get(form);
      if (st && st.status === 'busy') { toast('视频正在处理中，请稍候', 'error'); return; }
      try { input.value = ''; } catch (e) { /* ignore */ }
      input.click();
    });
    input.addEventListener('change', () => {
      let f = null;
      try { f = input.files && input.files[0]; } catch (e) { f = null; }
      try { input.value = ''; } catch (e) { /* ignore */ }
      if (f) startFormVideo(form, f);
    });
    ['dragenter', 'dragover'].forEach(ev => {
      drop.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); drop.classList.add('is-drag'); });
    });
    ['dragleave', 'dragend'].forEach(ev => {
      drop.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); drop.classList.remove('is-drag'); });
    });
    drop.addEventListener('drop', e => {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove('is-drag');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) startFormVideo(form, f);
    });
    if (rm) {
      rm.addEventListener('click', () => {
        const st = FORM_STATE.get(form);
        if (st && st.status === 'busy') {
          st.cancelMsg = '已取消并移除视频';
          clearFormVideo(form, true);
          return;
        }
        clearFormVideo(form, true);
      });
    }
  }

  function mountFormPickers() {
    const forms = document.querySelectorAll('form.form');
    forms.forEach(form => {
      if (!form.querySelector('input[data-upload]')) return;
      if (form.querySelector('[data-video-upload]')) return;
      const rows = Array.from(form.querySelectorAll('.form__row')).filter(r => r.querySelector('input[data-upload]'));
      if (!rows.length) return;
      const lastRow = rows[rows.length - 1];
      const box = document.createElement('div');
      box.className = 'form__row video-upload';
      box.setAttribute('data-video-upload', '');
      box.innerHTML = `
        <div class="video-upload__head">
          <span class="video-upload__label">添加视频（选填）</span>
          <span class="video-upload__tip">单条最多 1 段 · 5MB 以内直接发布 · 较大 / 较长视频登录后原画质存云端</span>
        </div>
        <div class="video-upload__drop" data-video-drop>
          <input type="file" accept="video/*" data-video-input hidden />
          <button type="button" class="video-upload__choose" data-video-choose>${FILM_SVG}选择视频</button>
          <span class="video-upload__hint">点击选择或把视频拖到这里 · 手机相册里的长视频（10～20 分钟）也可直接选</span>
        </div>
        <div class="video-upload__busy" data-video-busy hidden>
          <span class="video-upload__busy-ico">🎬</span>
          <strong data-video-busy-title>正在读取视频…</strong>
          <span class="video-upload__busy-sub">5MB 以内直接发布；更大的视频上传到云存储，请保持页面打开</span>
          <div class="video-upload__progress"><i data-video-bar></i></div>
          <em data-video-pct>0%</em>
        </div>
        <div class="video-upload__stage" data-video-stage hidden>
          <video data-video-prev playsinline controls preload="metadata"></video>
          <button type="button" class="video-upload__rm" data-video-rm>✕ 移除视频</button>
          <div class="video-upload__meta" data-video-meta></div>
        </div>`;
      lastRow.insertAdjacentElement('afterend', box);
      FORM_STATE.set(form, { status: 'empty', entry: null, previewUrl: '', token: 0, box, cancelMsg: '' });
      bindFormPicker(form, box);
    });
  }

  /* 供 app.js 调用：发布成功后由 resetForm 触发 */
  function resetFormVideo(form) {
    const st = FORM_STATE.get(form);
    if (!st) return;
    st.token++;
    st.status = 'empty';
    st.entry = null;
    renderFormVideo(form, {});
  }

  /* 供 app.js 的 runUploads 调用：取出待发布的视频条目 */
  function collectForForm(form) {
    const st = FORM_STATE.get(form);
    if (!st || st.status === 'empty') return null;
    if (st.status === 'busy') return { error: '视频还在上传 / 压缩处理中，请等进度完成后再发布' };
    if (st.status === 'ready' && st.entry) return { entry: st.entry };
    return null;
  }

  /* =========================================================
     聊天 / 私聊：发送视频
     ========================================================= */
  function bindChatVideo() {
    const configs = [
      {
        btnSel: '#chatVideoBtn', inputSel: '#chatVideoInput',
        pending: () => chatPending, render: () => renderChatPending(),
        okMsg: '视频已添加，点击发送即可在群里播放',
        cloudOkMsg: '长视频已上传到云存储，点击发送后同学们登录即可在群里观看'
      },
      {
        btnSel: '#dmVideoBtn', inputSel: '#dmVideoInput',
        pending: () => dmPending, render: () => renderDmPending(),
        okMsg: '视频已添加，点击发送即可在私聊里播放',
        cloudOkMsg: '长视频已上传到云存储，点击发送后对方登录即可在私聊里观看'
      }
    ];
    configs.forEach(cfg => {
      const btn = document.querySelector(cfg.btnSel);
      const input = document.querySelector(cfg.inputSel);
      if (!btn || !input) return;
      const labelEl = btn.querySelector('span');
      const idleLabel = labelEl ? labelEl.textContent : '视频';
      btn.addEventListener('click', () => {
        if (btn.dataset.busy === '1') return;
        try { input.value = ''; } catch (e) { /* ignore */ }
        input.click();
      });
      input.addEventListener('change', async () => {
        const file = input.files && input.files[0];
        try { input.value = ''; } catch (e) { /* ignore */ }
        if (!file || btn.dataset.busy === '1') return;
        btn.dataset.busy = '1';
        btn.classList.add('is-busy');
        const setLabel = txt => { if (labelEl) labelEl.textContent = txt; };
        setLabel('处理中');
        try {
          const entry = await processVideoFile(file, {
            onStage: name => setLabel(name === 'compressing' ? '压缩中' : (name === 'login' ? '待登录' : (name === 'uploading' ? '上传中' : '处理中'))),
            onProgress: pct => { if (pct >= 0) setLabel('压缩 ' + Math.round(pct * 100) + '%'); }
          });
          const pending = cfg.pending();
          const totalErr = attachTotalError(attachCharsOf(pending.images, pending.files.concat([entry])));
          if (totalErr) {
            if (entry && entry.cloud && entry.path && window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
              try { CS4Auth.deleteVideos([entry.path]); } catch (e) { /* ignore */ }
            }
            throw new Error(totalErr);
          }
          pending.files.push(entry);
          cfg.render();
          toast(entry.cloud ? (cfg.cloudOkMsg || cfg.okMsg) : cfg.okMsg);
        } catch (err) {
          toast((err && err.message) || '视频处理失败，请重试', 'error');
        } finally {
          btn.dataset.busy = '';
          btn.classList.remove('is-busy');
          setLabel(idleLabel);
        }
      });
    });
  }

  /* =========================================================
     编辑弹窗：查看 / 更换 / 移除视频
     ========================================================= */
  function videoEntriesOf(editing) {
    const files = editing && editing.media && Array.isArray(editing.media.files) ? editing.media.files : [];
    return files.filter(f => f && typeof f === 'object' && f.kind === 'video');
  }

  function renderEditPicker(box, editing) {
    const current = videoEntriesOf(editing)[0] || null;
    const busy = !!editing._videoBusy;
    const stageHtml = current && !busy && typeof videoStageHTML === 'function' ? videoStageHTML(current) : '';
    const infoChips = current ? [
      current.cloud ? '☁ 云存储' : '',
      current.duration ? '时长 ' + fmtDur(current.duration) : '',
      (current.w && current.h) ? current.w + '×' + current.h : '',
      current.size ? fmtSize(current.size) : ''
    ].filter(Boolean).join(' · ') : '';
    box.innerHTML = `
      <div class="edit-video__head">
        <span>🎬 视频${current ? '（1 段）' : ''}</span>
        <small>${busy ? '正在处理视频，请稍候…' : '5MB 以内直接播放；较长视频登录后播放'}</small>
      </div>
      ${busy ? `
        <div class="edit-video__busy" data-edit-video-busy>正在处理视频… <b data-edit-video-pct>0%</b></div>
        <div class="edit-video__bar"><i data-edit-video-bar></i></div>
      ` : (current ? `
        ${stageHtml}
        <div class="edit-video__empty" style="margin-bottom:8px">${esc(current.name || '视频')}${infoChips ? ' · ' + esc(infoChips) : ''}</div>
        <div class="edit-video__acts">
          <button type="button" class="edit-video__btn" data-edit-video-change>更换视频</button>
          <button type="button" class="edit-video__btn edit-video__btn--rm" data-edit-video-rm>移除视频</button>
        </div>
      ` : `
        <div class="edit-video__empty">还没有添加视频，可上传一段视频让同学们点击播放</div>
        <div class="edit-video__acts">
          <button type="button" class="edit-video__btn" data-edit-video-change>＋ 添加视频</button>
        </div>
      `)}
      <input type="file" accept="video/*" data-edit-video-input hidden />`;
  }

  function mountEditPicker(editing) {
    if (!editing || !editing.media) return;
    const wrap = document.getElementById('editMediaWrap');
    if (!wrap) return;
    let box = wrap.querySelector('[data-edit-video]');
    if (!box) {
      box = document.createElement('div');
      box.className = 'edit-video';
      box.setAttribute('data-edit-video', '');
      wrap.appendChild(box);
    }
    box._editing = editing;
    renderEditPicker(box, editing);
    if (box._bound) return;
    box._bound = true;
    box.addEventListener('click', e => {
      const ed = box._editing;
      if (!ed) return;
      if (e.target.closest('[data-edit-video-change]')) {
        if (ed._videoBusy) { toast('视频还在处理中，请稍候', 'error'); return; }
        const inp = box.querySelector('[data-edit-video-input]');
        if (inp) { try { inp.value = ''; } catch (err) { /* ignore */ } inp.click(); }
        return;
      }
      if (e.target.closest('[data-edit-video-rm]')) {
        if (ed._videoBusy) { toast('视频还在处理中，请稍候', 'error'); return; }
        const removed = (ed.media.files || []).filter(f => f && typeof f === 'object' && f.kind === 'video');
        ed.media.files = (ed.media.files || []).filter(f => !(f && typeof f === 'object' && f.kind === 'video'));
        // 本次编辑中刚上传、还没保存的云端视频：直接删掉，避免留下无用文件
        const newList = Array.isArray(ed._newCloudPaths) ? ed._newCloudPaths : [];
        const dropNow = removed.filter(v => v.cloud && v.path && newList.indexOf(v.path) !== -1).map(v => v.path);
        if (dropNow.length) {
          ed._newCloudPaths = newList.filter(p => dropNow.indexOf(p) === -1);
          if (window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
            try { CS4Auth.deleteVideos(dropNow); } catch (err) { /* ignore */ }
          }
        }
        renderEditPicker(box, ed);
        toast('已移除视频，点「保存修改」后生效');
      }
    });
    box.addEventListener('change', async e => {
      const input = e.target.closest('[data-edit-video-input]');
      if (!input) return;
      const ed = box._editing;
      if (!ed) return;
      const file = input.files && input.files[0];
      try { input.value = ''; } catch (err) { /* ignore */ }
      if (!file || ed._videoBusy) return;
      ed._videoBusy = true;
      ed.busy = true;
      renderEditPicker(box, ed);
      const setProgress = pct => {
        const bar = box.querySelector('[data-edit-video-bar]');
        const pctEl = box.querySelector('[data-edit-video-pct]');
        if (bar) bar.style.width = Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%';
        if (pctEl) pctEl.textContent = Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%';
      };
      const setStageText = name => {
        const txt = box.querySelector('[data-edit-video-busy]');
        const pctEl = box.querySelector('[data-edit-video-pct]');
        if (txt) {
          const label = name === 'compressing' ? '正在压缩视频… ' : (name === 'login' ? '请先登录后上传长视频… ' : (name === 'uploading' ? '正在上传视频到云存储… ' : '正在读取视频… '));
          try { txt.firstChild.nodeValue = label; } catch (err) { txt.textContent = label; }
        }
        if (pctEl && name === 'uploading') pctEl.textContent = '上传中';
        if (pctEl && name === 'login') pctEl.textContent = '待登录';
      };
      const dropUploaded = entry => {
        if (entry && entry.cloud && entry.path && window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
          try { CS4Auth.deleteVideos([entry.path]); } catch (err) { /* ignore */ }
        }
      };
      try {
        const entry = await processVideoFile(file, {
          onStage: name => setStageText(name),
          onProgress: pct => { if (pct >= 0) setProgress(pct); }
        });
        if (box._editing !== ed) { dropUploaded(entry); return; }
        ed.media.files = (ed.media.files || []).filter(f => !(f && typeof f === 'object' && f.kind === 'video'));
        ed.media.files.push(entry);
        ed._videoBusy = false;
        ed.busy = false;
        const newList = Array.isArray(ed._newCloudPaths) ? ed._newCloudPaths.slice() : [];
        if (entry.cloud && entry.path) newList.push(entry.path);
        // 本次编辑中上传过、但已被后来更换掉的云端视频：清理掉
        const usedNow = new Set((ed.media.files || []).filter(f => f && f.cloud && f.path).map(f => f.path));
        const dropped = newList.filter(p => !usedNow.has(p));
        ed._newCloudPaths = newList.filter(p => usedNow.has(p));
        if (dropped.length && window.CS4Auth && typeof CS4Auth.deleteVideos === 'function') {
          try { CS4Auth.deleteVideos(dropped); } catch (err) { /* ignore */ }
        }
        renderEditPicker(box, ed);
        toast(entry.cloud ? '长视频已上传到云存储，点「保存修改」后生效' : '视频已更新，点「保存修改」后生效');
      } catch (err) {
        ed._videoBusy = false;
        ed.busy = false;
        renderEditPicker(box, ed);
        toast((err && err.message) || '视频处理失败，请重试', 'error');
      }
    });
  }

  function init() {
    mountFormPickers();
    bindChatVideo();
  }

  window.CS4Video = {
    processFile: processVideoFile,
    mountEditPicker,
    resetForm: resetFormVideo,
    collectForForm,
    formatSize: fmtSize,
    formatDur: fmtDur
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
