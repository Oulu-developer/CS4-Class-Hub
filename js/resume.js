/* =========================================================
   25计科四班 · 简历制作（20261226a）
   纯前端：表单 → canvas 绘制 A4 简历 → 图片可长按保存 / 下载 PNG
   另可导出真正的 .docx（标准 OOXML + 纯 JS ZIP），在 Word / WPS 中可继续编辑
   数据只存在当前浏览器 localStorage，不上传云端
   ========================================================= */
(function () {
  'use strict';

  const DRAFT_KEY = 'cs4_resume_draft_v2';
  const FONT = '"Microsoft YaHei","PingFang SC","Noto Sans SC","Hiragino Sans GB","Source Han Sans SC",sans-serif';
  const DESIGN_W = 900;
  const A4_H = 1273;          // 900 × 1.4142，A4 竖版比例
  const SCALE = 2;            // 导出 1800px 宽，手机放大看依然清晰
  const TAU = Math.PI * 2;
  // 证件照（一寸 5:7 竖版）在两种模板中的位置与尺寸（设计坐标：900 宽基准）
  const PHOTO_BOX = {
    classic: { x: DESIGN_W - 64 - 110, y: 54, w: 110, h: 154 },
    sidebar: { x: DESIGN_W - 58 - 96, y: 56, w: 96, h: 134 }
  };

  const THEME = {
    classic: {
      navy: '#14304f', accent: '#b48433', accentDark: '#946a24',
      ink: '#33414f', muted: '#6f7d8c', line: '#e3e9ef', bullet: '#c49a4a',
      titleSize: 20, titleText: '#14304f'
    },
    sidebar: {
      navy: '#173a5e', accent: '#b48433', accentDark: '#946a24',
      ink: '#33414f', muted: '#6f7d8c', line: '#e3e9ef', bullet: '#c49a4a',
      titleSize: 19, titleText: '#14304f'
    }
  };

  const SAMPLE = {
    name: '张明',
    target: '前端开发实习生',
    phone: '138 0000 1234',
    email: 'zhangming@example.com',
    city: '湖南 · 长沙',
    grad: '2029 届 · 2029 年 6 月毕业',
    age: '20',
    political: '共青团员',
    link: 'github.com/zhangming',
    photo: '',
    showPhoto: true,
    school: '长沙工业学院',
    major: '计算机科学与技术',
    degree: '本科',
    eduTime: '2025.09 – 2029.06',
    gpa: 'GPA 3.7/4.0 · 专业前 15%',
    eduHonors: '校级三好学生、优秀学生干部',
    courses: '数据结构、计算机网络、操作系统、数据库原理、Web 前端开发',
    skills: [
      { cat: '编程语言', name: 'Java', level: '熟练' },
      { cat: '编程语言', name: 'Python', level: '熟悉' },
      { cat: '前端开发', name: 'Vue 3 / HTML / CSS', level: '熟练' },
      { cat: '数据库', name: 'MySQL', level: '熟悉' },
      { cat: '开发工具', name: 'Git / Linux', level: '熟悉' },
      { cat: '英语能力', name: '技术文档阅读与日常交流', level: '熟练' }
    ],
    projects: [
      {
        name: '班级学风建设线上平台', role: '前端开发', time: '2025.10 – 2025.12',
        stack: 'Vue 3、Vite、Element Plus · 5 人团队',
        desc: '负责学习资料共享页与通知模块开发，使用 Vue 3 + Vite 搭建前端工程；\n把资料列表接口耗时从 800ms 降到 120ms，首屏加载由 2.1s 优化到 1.2s。'
      },
      {
        name: '校园二手交易小程序', role: '后端开发', time: '2026.03 – 2026.05',
        stack: 'Spring Boot、MySQL、Redis · 4 人团队',
        desc: '负责商品发布与站内信模块，设计 6 张核心数据表并完成接口开发；\n引入 Redis 缓存热门商品列表，接口平均响应时间从 230ms 降到 65ms。'
      }
    ],
    campuses: [
      {
        name: '25计科四班班委会', role: '学习委员', time: '2025.09 – 至今',
        desc: '负责班级学习资料整理与作业提醒，建立共享资料库，累计整理课程笔记 40+ 份；\n组织 6 次考前互助复习，班级期末平均成绩较上学期提升 8.6 分。'
      },
      {
        name: '校计算机协会', role: '技术部干事', time: '2025.10 – 2026.06',
        desc: '参与组织 3 场编程入门分享会，独立完成课件整理与现场签到；\n负责协会公众号技术专栏排版，累计发布 12 篇推文，最高阅读量 800+。'
      }
    ],
    honors: [
      { name: '校级一等奖学金', level: '校级', time: '2025.10' },
      { name: '全国大学生数学建模竞赛校级二等奖', level: '校级', time: '2026.04' },
      { name: '大学英语四级 CET-4（580 分）', level: '国家级', time: '2025.12' }
    ],
    about: '具备扎实的计算机基础与前端开发实践，习惯用文档和测试保证交付质量；乐于沟通协作，希望在实习一线持续打磨工程能力。'
  };

  const ABOUT_TPL = '具备____基础与____实践，习惯____；乐于____，能____，希望在____持续成长。';

  const state = {
    template: 'classic',
    generated: false,
    stale: false,
    busy: false,
    image: null,
    data: null,
    saveT: 0,
    photo: '',
    showPhoto: true
  };

  /* ---------------- 小工具 ---------------- */
  const q = (sel, root) => (root || document).querySelector(sel);
  const qa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function notify(msg, type) {
    if (typeof window.toast === 'function') window.toast(msg, type);
  }

  function stripTarget(text) {
    return String(text || '').replace(/^\s*求职意向\s*[：:]\s*/, '').trim();
  }
  function normLinesField(s) {
    return String(s == null ? '' : s).replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').trim();
  }
  function cleanBulletLines(text) {
    return String(text || '').replace(/\r/g, '').split('\n')
      .map(l => l.replace(/^[\s\-–—•·*●▪]+/, '').trim())
      .filter(Boolean);
  }
  function ageText(age) {
    const a = String(age || '').trim();
    if (!a) return '';
    return /^\d+$/.test(a) ? a + ' 岁' : a;
  }
  function safeFileName(name) {
    const s = String(name || '').replace(/[\\/:*?"<>|\r\n\t]/g, '').trim();
    return s || '我的';
  }
  function isWeChatMobile() {
    return /MicroMessenger/i.test(navigator.userAgent || '');
  }
  function hasReducedMotion() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  /* ---------------- Canvas 测量与字体 ---------------- */
  const mcv = document.createElement('canvas');
  const mctx = mcv.getContext('2d');

  function fontStr(size, weight) {
    return (weight || 400) + ' ' + size + 'px ' + FONT;
  }
  function measure(text, size, weight) {
    mctx.font = fontStr(size, weight);
    return mctx.measureText(String(text == null ? '' : text)).width;
  }
  function drawText(ctx, text, x, y, size, weight, color, align) {
    ctx.font = fontStr(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(text == null ? '' : text), x, y);
    ctx.textAlign = 'left';
  }
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
  function drawDot(ctx, cx, cy, r, color) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // 中英文混排断行：连续的英文/数字当作一个词，中文与全角标点逐字可断
  function tokenize(text) {
    const out = [];
    let buf = '';
    const flush = () => {
      if (!buf) return;
      if (buf.length > 16) { for (const ch of buf) out.push(ch); }
      else out.push(buf);
      buf = '';
    };
    for (const ch of String(text)) {
      if (ch === '\n') { flush(); out.push('\n'); continue; }
      if (/\s/.test(ch)) { flush(); out.push(ch); continue; }
      if (/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f]/.test(ch)) {
        flush(); out.push(ch);
      } else {
        buf += ch;
      }
    }
    flush();
    return out;
  }

  function wrapLines(text, size, weight, maxW, firstMaxW) {
    mctx.font = fontStr(size, weight);
    const raw = String(text == null ? '' : text).replace(/\r/g, '');
    const res = [];
    let consumedFirst = false;
    raw.split('\n').forEach(para => {
      const trimmed = para.trim();
      if (!trimmed) { res.push(''); consumedFirst = true; return; }
      const tokens = tokenize(trimmed);
      let line = '';
      const limit = () => ((!consumedFirst && firstMaxW != null) ? firstMaxW : maxW);
      const push = () => {
        res.push(line.replace(/\s+$/, ''));
        line = '';
        consumedFirst = true;
      };
      tokens.forEach(tk => {
        if (tk === '\n') { push(); return; }
        if (!line && /^\s+$/.test(tk)) return;
        const lim = limit();
        if (line && mctx.measureText(line + tk).width > lim) push();
        if (!line && mctx.measureText(tk).width > lim && tk.length > 1) {
          for (const ch of tk) {
            if (line && mctx.measureText(line + ch).width > limit()) push();
            line += ch;
          }
        } else {
          line += tk;
        }
      });
      if (line || !res.length) push();
    });
    while (res.length && res[res.length - 1] === '') res.pop();
    return res;
  }

  function fitSize(text, size, weight, maxW) {
    const w = measure(text, size, weight);
    return w > maxW && w > 0 ? Math.max(11, size * maxW / w) : size;
  }

  /* ---------------- 数据规整 ---------------- */
  function parseSkillGroups(data) {
    const rows = (Array.isArray(data.skills) ? data.skills : [])
      .map(r => ({ cat: String((r && r.cat) || '').trim(), name: String((r && r.name) || '').trim(), level: String((r && r.level) || '').trim() }))
      .filter(r => r.name || r.cat);
    const groups = [];
    const map = new Map();
    rows.forEach(r => {
      if (!r.name) return;
      const cat = r.cat || '其他技能';
      let g = map.get(cat);
      if (!g) { g = { label: cat, items: [] }; map.set(cat, g); groups.push(g); }
      g.items.push(r.name + (r.level ? '（' + r.level + '）' : ''));
    });
    return groups;
  }

  function normProjects(data) {
    return (Array.isArray(data.projects) ? data.projects : [])
      .filter(e => e && (e.name || e.role || e.time || e.stack || e.desc));
  }
  function normCampuses(data) {
    return (Array.isArray(data.campuses) ? data.campuses : [])
      .filter(e => e && (e.name || e.role || e.time || e.desc));
  }
  function normHonors(data) {
    return (Array.isArray(data.honors) ? data.honors : [])
      .filter(h => h && (h.name || h.time))
      .map(h => ({ name: String(h.name || '').trim(), level: String(h.level || '').trim(), time: String(h.time || '').trim() }));
  }
  function honorLine(h) {
    const meta = [h.level, h.time].filter(Boolean).join(' · ');
    return h.name + (meta ? '（' + meta + '）' : '');
  }
  function contactParts(data) {
    const parts = [];
    if (data.phone) parts.push('手机 ' + data.phone);
    if (data.email) parts.push('邮箱 ' + data.email);
    if (data.city) parts.push('城市 ' + data.city);
    if (data.grad) parts.push(data.grad);
    if (data.age) parts.push(ageText(data.age));
    if (data.political) parts.push(data.political);
    if (data.link) parts.push('主页 ' + data.link);
    return parts;
  }
  function hasEdu(d) {
    return !!(d.school || d.major || d.degree || d.eduTime || d.gpa || d.courses || d.eduHonors);
  }

  /* ---------------- 头像 / 照片 ---------------- */
  function pushAvatar(ops, cx, cy, r, name, photoImg, kind) {
    ops.push(ctx => {
      ctx.save();
      if (kind === 'classic') {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 9, 0, TAU);
        ctx.strokeStyle = 'rgba(180,132,51,.34)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 6, 0, TAU);
        ctx.strokeStyle = 'rgba(255,232,190,.34)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.closePath();
      ctx.clip();
      if (photoImg) {
        ctx.drawImage(photoImg, cx - r, cy - r, r * 2, r * 2);
      } else {
        const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        if (kind === 'classic') {
          g.addColorStop(0, '#2a5f92'); g.addColorStop(.55, '#173a5e'); g.addColorStop(1, '#0c2540');
        } else {
          g.addColorStop(0, '#f7e3bd'); g.addColorStop(1, '#d2a154');
        }
        ctx.fillStyle = g;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
      ctx.restore();

      if (photoImg) {
        ctx.beginPath();
        ctx.arc(cx, cy, r - 1.2, 0, TAU);
        ctx.strokeStyle = kind === 'classic' ? 'rgba(255,255,255,.86)' : 'rgba(255,236,190,.92)';
        ctx.lineWidth = kind === 'classic' ? 2 : 2.4;
        ctx.stroke();
      } else if (kind === 'classic') {
        ctx.beginPath();
        ctx.arc(cx, cy, r - 5, -0.55, 1.05);
        ctx.strokeStyle = 'rgba(240,207,141,.9)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
        const initial = (Array.from(String(name || '').trim())[0] || '简').toUpperCase();
        drawText(ctx, initial, cx, cy + 15, 42, 700, '#ffffff', 'center');
      } else {
        const initial = (Array.from(String(name || '').trim())[0] || '简').toUpperCase();
        drawText(ctx, initial, cx, cy + 15, 41, 700, '#173a5e', 'center');
      }
      ctx.restore();
    });
  }

  /* 证件照：白边相纸 + 柔和投影，按封面方式裁入 5:7 竖版相框 */
  function pushIdPhoto(ops, x, y, w, h, img, shadowColor) {
    ops.push(ctx => {
      ctx.save();
      ctx.shadowColor = shadowColor || 'rgba(10, 30, 55, .24)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 5);
      ctx.fill();
      ctx.restore();

      const nw = img.naturalWidth || w, nh = img.naturalHeight || h;
      const dstRatio = w / h, srcRatio = nw / nh;
      let sx = 0, sy = 0, sw = nw, sh = nh;
      if (srcRatio > dstRatio) { sw = nh * dstRatio; sx = (nw - sw) / 2; }
      else if (srcRatio < dstRatio) { sh = nw / dstRatio; sy = (nh - sh) / 2; }
      ctx.save();
      roundRect(ctx, x, y, w, h, 2.5);
      ctx.clip();
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      ctx.restore();

      ctx.strokeStyle = 'rgba(20, 48, 79, .16)';
      ctx.lineWidth = 1;
      roundRect(ctx, x, y, w, h, 2.5);
      ctx.stroke();
    });
  }

  /* ---------------- 两个模板的通用区块 ---------------- */
  function pushSectionTitle(ops, y, title, x0, x1, T) {
    const size = T.titleSize || 21;
    const tw = measure(title, size, 700);
    const textX = x0 + size * 0.78;
    const lineX = textX + tw + size * 0.75;
    ops.push(ctx => {
      ctx.fillStyle = T.accent;
      roundRect(ctx, x0, y - size * 0.76, size * 0.25, size * 0.88, size * 0.12);
      ctx.fill();
      drawText(ctx, title, textX, y, size, 700, T.titleText);
      if (lineX < x1 - 22) {
        ctx.strokeStyle = T.line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lineX, y - size * 0.33);
        ctx.lineTo(x1, y - size * 0.33);
        ctx.stroke();
      }
    });
  }

  function pushLabeled(ops, y, x0, x1, T, label, content, opts) {
    opts = opts || {};
    const size = opts.size || 16.5;
    const lh = opts.lh || 25;
    const labelTxt = label + '：';
    const lw = measure(labelTxt, size, 700);
    const lines = wrapLines(content, size, 500, Math.max(80, (x1 - x0) - lw));
    const yy = y;
    ops.push(ctx => {
      drawText(ctx, labelTxt, x0, yy, size, 700, opts.labelColor || T.navy);
      lines.forEach((ln, i) => drawText(ctx, ln, x0 + lw, yy + i * lh, size, 500, opts.color || T.ink));
    });
    return y + Math.max(1, lines.length) * lh;
  }

  function layoutEdu(ops, titleY, x0, x1, T, data) {
    const W = x1 - x0;
    const school = data.school || '';
    const sub = [data.major, data.degree].filter(Boolean).join(' · ');
    const time = data.eduTime || '';
    pushSectionTitle(ops, titleY, '教育背景', x0, x1, T);
    let y = titleY + (T.titleSize || 21) + 9;

    if (school || sub || time) {
      const sep = '　·　';
      const schoolW = school ? measure(school, 18.5, 700) : 0;
      const sepW = measure(sep, 17, 500);
      const subW = sub ? measure(sub, 17, 500) : 0;
      const leftW = schoolW + (sub ? sepW + subW : 0);
      const timeW = time ? measure(time, 15, 500) : 0;
      const yy = y;
      if (!time || leftW + timeW + 18 <= W) {
        ops.push(ctx => {
          let cx = x0;
          if (school) { drawText(ctx, school, cx, yy, 18.5, 700, T.navy); cx += schoolW; }
          if (sub) {
            drawText(ctx, sep, cx, yy, 17, 500, T.muted); cx += sepW;
            drawText(ctx, sub, cx, yy, 17, 500, T.ink);
          }
          if (time) drawText(ctx, time, x1, yy, 15, 500, T.muted, 'right');
        });
        y += 28;
      } else {
        const avail = W - timeW - 18;
        const sSize = schoolW > avail ? Math.max(13.5, 18.5 * avail / Math.max(1, schoolW)) : 18.5;
        ops.push(ctx => {
          if (school) drawText(ctx, school, x0, yy, sSize, 700, T.navy);
          if (time) drawText(ctx, time, x1, yy, 15, 500, T.muted, 'right');
        });
        y += 28;
        if (sub) {
          const lines = wrapLines(sub, 17, 500, W);
          const y2 = y;
          ops.push(ctx => lines.forEach((ln, i) => drawText(ctx, ln, x0, y2 + i * 25, 17, 500, T.ink)));
          y += lines.length * 25;
        }
      }
    }
    if (data.gpa) y = pushLabeled(ops, y, x0, x1, T, 'GPA / 排名', data.gpa);
    if (data.courses) y = pushLabeled(ops, y, x0, x1, T, '主修课程', data.courses);
    if (data.eduHonors) y = pushLabeled(ops, y, x0, x1, T, '相关荣誉', data.eduHonors);
    return y;
  }

  function layoutSkills(ops, titleY, x0, x1, T, data) {
    const groups = parseSkillGroups(data);
    if (!groups.length) return titleY;
    const W = x1 - x0;
    pushSectionTitle(ops, titleY, '专业技能', x0, x1, T);
    let y = titleY + (T.titleSize || 21) + 9;
    const indent = 17;
    groups.forEach(g => {
      const yy = y;
      const labelTxt = g.label + '：';
      const lw = measure(labelTxt, 16.5, 700);
      const content = g.items.join('、');
      const lines = wrapLines(content, 16.5, 500, Math.max(90, W - indent - lw));
      ops.push(ctx => {
        drawDot(ctx, x0 + 6, yy - 5.5, 2.8, T.bullet);
        drawText(ctx, labelTxt, x0 + indent, yy, 16.5, 700, T.navy);
        lines.forEach((ln, i) => drawText(ctx, ln, x0 + indent + lw, yy + i * 25, 16.5, 500, T.ink));
      });
      y += Math.max(1, lines.length) * 25 + 3;
    });
    return y;
  }

  // 项目 / 实习 与 校园经历 共用
  function layoutEntries(ops, titleY, x0, x1, T, title, entries) {
    if (!entries.length) return titleY;
    const W = x1 - x0;
    pushSectionTitle(ops, titleY, title, x0, x1, T);
    let y = titleY + (T.titleSize || 21) + 9;

    entries.forEach(ex => {
      const name = ex.name || '实践经历';
      const role = ex.role || '';
      const time = ex.time || '';
      const timeW = time ? measure(time, 15, 500) : 0;
      const firstMax = W - (time ? timeW + 18 : 0);
      const titleW = measure(name, 18, 700);
      const roleTxt = role ? '　·　' + role : '';
      const roleW = roleTxt ? measure(roleTxt, 16.5, 600) : 0;
      let advance;

      if (titleW + roleW <= firstMax) {
        const yy = y;
        ops.push(ctx => {
          drawText(ctx, name, x0, yy, 18, 700, T.navy);
          if (role) drawText(ctx, roleTxt, x0 + titleW, yy, 16.5, 600, T.accentDark);
          if (time) drawText(ctx, time, x1, yy, 15, 500, T.muted, 'right');
        });
        advance = 26;
      } else {
        const lines = wrapLines(name + roleTxt, 18, 700, W, firstMax);
        const yy = y;
        ops.push(ctx => {
          lines.forEach((ln, i) => drawText(ctx, ln, x0, yy + i * 26, 18, 700, T.navy));
          if (time) drawText(ctx, time, x1, yy, 15, 500, T.muted, 'right');
        });
        advance = lines.length * 26;
      }
      y += advance + 2;

      if (ex.stack) {
        const label = '技术栈 / 规模：';
        const lw = measure(label, 15, 700);
        const lines = wrapLines(ex.stack, 15, 500, Math.max(100, W - lw));
        const yy = y;
        ops.push(ctx => {
          drawText(ctx, label, x0, yy, 15, 700, '#566a80');
          lines.forEach((ln, i) => drawText(ctx, ln, x0 + lw, yy + i * 22, 15, 500, '#4f6176'));
        });
        y += lines.length * 22 + 2;
      }

      cleanBulletLines(ex.desc).forEach(b => {
        const indent = 17;
        const bl = wrapLines(b, 16.5, 500, W - indent);
        const by = y;
        ops.push(ctx => {
          drawDot(ctx, x0 + 6, by - 5.5, 2.7, T.bullet);
          bl.forEach((ln, i) => drawText(ctx, ln, x0 + indent, by + i * 25, 16.5, 500, T.ink));
        });
        y += bl.length * 25 + 2;
      });
      y += 6;
    });
    return y;
  }

  function layoutHonors(ops, titleY, x0, x1, T, data) {
    const items = normHonors(data).map(honorLine);
    if (!items.length) return titleY;
    const W = x1 - x0;
    pushSectionTitle(ops, titleY, '荣誉奖项与证书', x0, x1, T);
    let y = titleY + (T.titleSize || 21) + 9;
    items.forEach(h => {
      const indent = 17;
      const lines = wrapLines(h, 16.5, 500, W - indent);
      const yy = y;
      ops.push(ctx => {
        drawDot(ctx, x0 + 6, yy - 5.5, 2.7, T.bullet);
        lines.forEach((ln, i) => drawText(ctx, ln, x0 + indent, yy + i * 25, 16.5, 500, T.ink));
      });
      y += lines.length * 25 + 2;
    });
    return y;
  }

  function layoutAbout(ops, titleY, x0, x1, T, data) {
    const text = String(data.about || '').trim();
    if (!text) return titleY;
    const W = x1 - x0;
    pushSectionTitle(ops, titleY, '自我评价', x0, x1, T);
    let y = titleY + (T.titleSize || 21) + 9;
    const lines = wrapLines(text, 16.5, 500, W);
    const yy = y;
    ops.push(ctx => lines.forEach((ln, i) => drawText(ctx, ln, x0, yy + i * 25, 16.5, 500, T.ink)));
    y += lines.length * 25;
    return y;
  }

  /* ---------------- 模板一：藏青经典 · 单栏 ---------------- */
  function buildClassic(data, photoImg) {
    const T = THEME.classic;
    const M = 64;
    const x0 = M, x1 = DESIGN_W - M, W = x1 - x0;
    const ops = [];
    const name = data.name || '我的简历';
    const target = stripTarget(data.target);
    const hasTarget = !!target;
    const monoCx = x1 - 46, monoCy = 88, monoR = 46;
    const hasPhoto = !!photoImg;
    const pb = PHOTO_BOX.classic;
    const nameAvail = W - (hasPhoto ? pb.w + 22 : 140);

    const nameSize = fitSize(name, 42, 700, nameAvail);
    ops.push(ctx => { drawText(ctx, name, x0, 92, nameSize, 700, T.navy); });

    if (hasTarget) {
      const tSize = fitSize(target, 16.5, 600, nameAvail - 30);
      const tw = measure(target, tSize, 600);
      ops.push(ctx => {
        ctx.fillStyle = 'rgba(180,132,51,.12)';
        roundRect(ctx, x0, 108, tw + 28, 32, 16); ctx.fill();
        ctx.strokeStyle = 'rgba(180,132,51,.36)'; ctx.lineWidth = 1;
        roundRect(ctx, x0, 108, tw + 28, 32, 16); ctx.stroke();
        drawText(ctx, target, x0 + 14, 129.5, tSize, 600, '#885d1c');
      });
    }

    // 联系方式 + 届别 / 年龄 / 政治面貌（自动折行）
    const parts = contactParts(data);
    const sep = '　·　';
    const cSize = 15.5, cWeight = 500;
    const sepW = measure(sep, cSize, cWeight);
    const cMaxW = hasPhoto ? W - pb.w - 20 : W;
    const cLines = [];
    {
      let line = '';
      parts.forEach(p => {
        const pw = measure(p, cSize, cWeight);
        if (pw > cMaxW) {
          if (line) { cLines.push(line); line = ''; }
          const wl = wrapLines(p, cSize, cWeight, cMaxW);
          wl.forEach((w, i) => { if (i < wl.length - 1) cLines.push(w); else line = w; });
          return;
        }
        if (!line) { line = p; return; }
        if (measure(line, cSize, cWeight) + sepW + pw <= cMaxW) line += sep + p;
        else { cLines.push(line); line = p; }
      });
      if (line) cLines.push(line);
    }
    const contactY = hasTarget ? 174 : 140;
    if (cLines.length) {
      ops.push(ctx => {
        cLines.forEach((ln, i) => drawText(ctx, ln, x0, contactY + i * 24, cSize, cWeight, '#4d5f72'));
      });
    }

    if (hasPhoto) pushIdPhoto(ops, pb.x, pb.y, pb.w, pb.h, photoImg, 'rgba(10, 30, 55, .24)');
    else pushAvatar(ops, monoCx, monoCy, monoR, name, null, 'classic');

    const lastBaseline = (cLines.length ? contactY + (cLines.length - 1) * 24 : (hasTarget ? 140 : 92));
    const divY = lastBaseline + 19;
    const divEnd = hasPhoto ? pb.x - 16 : x1;
    ops.push(ctx => {
      ctx.fillStyle = T.navy;
      roundRect(ctx, x0, divY - 2, 54, 4, 2); ctx.fill();
      ctx.fillStyle = T.accent;
      roundRect(ctx, x0 + 60, divY - 2, 20, 4, 2); ctx.fill();
      ctx.strokeStyle = '#dfe6ee';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0 + 92, divY);
      ctx.lineTo(divEnd, divY);
      ctx.stroke();
    });

    let y = divY + 28;
    if (hasEdu(data)) y = layoutEdu(ops, y, x0, x1, T, data) + 9;
    if (parseSkillGroups(data).length) y = layoutSkills(ops, y, x0, x1, T, data) + 9;
    if (normProjects(data).length) y = layoutEntries(ops, y, x0, x1, T, '项目经历 / 实习经历', normProjects(data)) + 9;
    if (normCampuses(data).length) y = layoutEntries(ops, y, x0, x1, T, '校园经历', normCampuses(data)) + 9;
    if (normHonors(data).length) y = layoutHonors(ops, y, x0, x1, T, data) + 9;
    if (String(data.about || '').trim()) y = layoutAbout(ops, y, x0, x1, T, data) + 9;

    const height = Math.max(A4_H, Math.ceil(y + 18));
    ops.unshift((ctx, H) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, DESIGN_W, H);
      const g = ctx.createRadialGradient(monoCx, monoCy, 12, monoCx, monoCy, 210);
      g.addColorStop(0, 'rgba(200,162,74,.13)');
      g.addColorStop(1, 'rgba(200,162,74,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, DESIGN_W, 300);
      ctx.fillStyle = 'rgba(20,48,79,.92)';
      ctx.fillRect(0, 0, DESIGN_W, 6);
    });

    return { ops, height };
  }

  /* ---------------- 模板二：深蓝侧栏 · 双栏 ---------------- */
  function buildSidebar(data, photoImg) {
    const T = THEME.sidebar;
    const SIDE_W = 258;
    const SPAD = 28;
    const sx0 = SPAD, sx1 = SIDE_W - SPAD, SW = sx1 - sx0;
    const rx0 = 294, rx1 = DESIGN_W - 58, RW = rx1 - rx0;
    const ops = [];
    const mcx = SIDE_W / 2;
    const name = data.name || '我的简历';
    const hasPhoto = !!photoImg;

    // ---- 左侧：未上传证件照时显示首字圆徽；姓名 + 联系方式 + 技能 / 荣誉 ----
    let ly = 56;
    if (!hasPhoto) {
      const mcy = ly + 46;
      pushAvatar(ops, mcx, mcy, 46, name, null, 'sidebar');
      ly = mcy + 46 + 44;
    } else {
      ly = 78;
    }

    const nameLines = wrapLines(name, 28, 700, SW);
    const nameY = ly;
    ops.push(ctx => {
      nameLines.forEach((ln, i) => drawText(ctx, ln, mcx, nameY + i * 37, 28, 700, '#ffffff', 'center'));
    });
    ly = nameY + nameLines.length * 37 - 4;

    const div1 = ly + 6;
    ops.push(ctx => {
      ctx.strokeStyle = 'rgba(240, 207, 141, .85)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mcx - 20, div1);
      ctx.lineTo(mcx + 20, div1);
      ctx.stroke();
    });
    ly = div1 + 28;

    const contacts = [];
    if (data.phone) contacts.push({ label: '手机', value: data.phone });
    if (data.email) contacts.push({ label: '邮箱', value: data.email });
    if (data.city) contacts.push({ label: '城市', value: data.city });
    if (data.grad) contacts.push({ label: '届别', value: data.grad });
    if (data.age) contacts.push({ label: '年龄', value: ageText(data.age) });
    if (data.political) contacts.push({ label: '政治面貌', value: data.political });
    if (data.link) contacts.push({ label: '主页', value: data.link });
    if (contacts.length) {
      const cTitleY = ly;
      ops.push(ctx => drawText(ctx, '联系方式', sx0, cTitleY, 12.5, 700, '#f0cf8d'));
      ly = cTitleY + 23;
      contacts.forEach(c => {
        const labelY = ly;
        const labelTxt = c.label + '：';
        const labelW = measure(labelTxt, 11.5, 600);
        const valW = measure(c.value, 14, 500);
        if (labelW + valW + 6 <= SW) {
          ops.push(ctx => {
            drawText(ctx, labelTxt, sx0, labelY + 1, 11.5, 600, 'rgba(226,236,247,.62)');
            drawText(ctx, c.value, sx0 + labelW + 3, labelY + 1, 14, 500, '#f3f8fd');
          });
          ly += 26;
        } else {
          ops.push(ctx => drawText(ctx, labelTxt, sx0, labelY + 1, 11.5, 600, 'rgba(226,236,247,.62)'));
          const lines = wrapLines(c.value, 14, 500, SW);
          const vy = labelY + 21;
          ops.push(ctx => lines.forEach((ln, i) => drawText(ctx, ln, sx0, vy + i * 22, 14, 500, '#f3f8fd')));
          ly = vy + lines.length * 22 + 7;
        }
      });
      ly += 4;
    }

    function pushSideTitle(y, title) {
      const size = 18;
      ops.push(ctx => {
        ctx.fillStyle = '#f0cf8d';
        roundRect(ctx, sx0, y - size * 0.78, 4.5, size * 0.9, 2.2); ctx.fill();
        drawText(ctx, title, sx0 + 14, y, size, 700, '#ffffff');
        const tw = measure(title, size, 700);
        const lx = sx0 + 14 + tw + 14;
        if (lx < sx1 - 16) {
          ctx.strokeStyle = 'rgba(255,255,255,.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lx, y - 6);
          ctx.lineTo(sx1, y - 6);
          ctx.stroke();
        }
      });
      return y + size + 13;
    }

    const skillGroups = parseSkillGroups(data);
    if (skillGroups.length) {
      ly = pushSideTitle(ly + 8, '专业技能');
      const indent = 12;
      skillGroups.forEach(g => {
        const labelY = ly;
        ops.push(ctx => {
          drawDot(ctx, sx0 + 3, labelY - 4.5, 2.2, '#f0cf8d');
          drawText(ctx, g.label, sx0 + indent, labelY, 14.5, 700, '#f5d99f');
        });
        ly = labelY + 21;
        const lines = wrapLines(g.items.join('、'), 13.8, 400, SW - indent);
        const y2 = ly;
        ops.push(ctx => lines.forEach((ln, i) => drawText(ctx, ln, sx0 + indent, y2 + i * 22, 13.8, 400, '#e6eef7')));
        ly = y2 + lines.length * 22 + 8;
      });
      ly += 4;
    }

    const honors = normHonors(data).map(honorLine);
    if (honors.length) {
      ly = pushSideTitle(ly + 6, '荣誉奖项与证书');
      const indent = 12;
      honors.forEach(h => {
        const lines = wrapLines(h, 13.8, 400, SW - indent);
        const yy = ly;
        ops.push(ctx => {
          drawDot(ctx, sx0 + 3, yy - 4.5, 2.2, '#f0cf8d');
          lines.forEach((ln, i) => drawText(ctx, ln, sx0 + indent, yy + i * 22, 13.8, 400, '#e6eef7'));
        });
        ly += lines.length * 22 + 7;
      });
      ly += 4;
    }

    // ---- 右侧：求职意向 + 证件照（右上角）+ 教育 / 项目实习 / 校园 / 自我评价 ----
    const target = stripTarget(data.target);
    const pb = PHOTO_BOX.sidebar;
    if (hasPhoto) pushIdPhoto(ops, pb.x, pb.y, pb.w, pb.h, photoImg, 'rgba(6, 22, 42, .28)');
    const kicker = target ? '求职意向' : '个人简历';
    ops.push(ctx => {
      ctx.fillStyle = T.accent;
      roundRect(ctx, rx0, 74, 26, 3, 1.5); ctx.fill();
      drawText(ctx, kicker, rx0, 92, 12.5, 700, '#8f6522');
    });
    const heading = target || (name + ' · 个人简历');
    const headLines = wrapLines(heading, 26, 700, hasPhoto ? RW - pb.w - 18 : RW);
    const headY = 124;
    ops.push(ctx => headLines.forEach((ln, i) => drawText(ctx, ln, rx0, headY + i * 36, 26, 700, T.navy)));
    let ry = headY + headLines.length * 36 - 6;

    const div2 = ry + 12;
    const div2End = hasPhoto ? pb.x - 14 : rx1;
    ops.push(ctx => {
      ctx.fillStyle = T.navy;
      roundRect(ctx, rx0, div2 - 2, 46, 4, 2); ctx.fill();
      ctx.fillStyle = T.accent;
      roundRect(ctx, rx0 + 52, div2 - 2, 16, 4, 2); ctx.fill();
      ctx.strokeStyle = '#dfe6ee';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx0 + 78, div2);
      ctx.lineTo(div2End, div2);
      ctx.stroke();
    });
    ry = div2 + 34;

    if (hasEdu(data)) ry = layoutEdu(ops, ry, rx0, rx1, T, data) + 16;
    if (normProjects(data).length) ry = layoutEntries(ops, ry, rx0, rx1, T, '项目经历 / 实习经历', normProjects(data)) + 16;
    if (normCampuses(data).length) ry = layoutEntries(ops, ry, rx0, rx1, T, '校园经历', normCampuses(data)) + 16;
    if (String(data.about || '').trim()) ry = layoutAbout(ops, ry, rx0, rx1, T, data) + 16;

    const height = Math.max(A4_H, Math.ceil(Math.max(ly, ry) + 20));

    ops.unshift((ctx, H) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, DESIGN_W, H);
      const g = ctx.createLinearGradient(0, 0, SIDE_W, H);
      g.addColorStop(0, '#1a4269');
      g.addColorStop(.5, '#12304f');
      g.addColorStop(1, '#0b2137');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, SIDE_W, H);
      const rg = ctx.createRadialGradient(40, 46, 6, 40, 46, 300);
      rg.addColorStop(0, 'rgba(240, 207, 141, .18)');
      rg.addColorStop(1, 'rgba(240, 207, 141, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, SIDE_W, Math.min(H, 420));
      ctx.fillStyle = 'rgba(240, 207, 141, .55)';
      ctx.fillRect(SIDE_W, 0, 3, H);
      const rg2 = ctx.createRadialGradient(DESIGN_W, 40, 10, DESIGN_W, 40, 320);
      rg2.addColorStop(0, 'rgba(200,162,74,.12)');
      rg2.addColorStop(1, 'rgba(200,162,74,0)');
      ctx.fillStyle = rg2;
      ctx.fillRect(SIDE_W, 0, DESIGN_W - SIDE_W, 340);
    });

    return { ops, height };
  }

  /* ---------------- 照片加载与渲染 ---------------- */
  function loadPhotoImage(data) {
    return new Promise(resolve => {
      if (!data || !data.photo || data.showPhoto === false) { resolve(null); return; }
      let done = false;
      const finish = img => { if (done) return; done = true; resolve(img || null); };
      const img = new Image();
      img.onload = () => finish(img);
      img.onerror = () => finish(null);
      img.src = data.photo;
      // 保险：3 秒仍未完成则按无照片渲染
      setTimeout(() => finish(null), 3000);
    });
  }

  async function renderResume(data, tpl) {
    const photoImg = await loadPhotoImage(data);
    const built = tpl === 'sidebar' ? buildSidebar(data, photoImg) : buildClassic(data, photoImg);
    const cssH = Math.max(A4_H, built.height);
    const cv = document.createElement('canvas');
    cv.width = DESIGN_W * SCALE;
    cv.height = Math.round(cssH) * SCALE;
    const ctx = cv.getContext('2d');
    ctx.save();
    ctx.scale(SCALE, SCALE);
    built.ops.forEach(fn => fn(ctx, cssH));
    ctx.restore();
    const dataUrl = cv.toDataURL('image/png');
    return {
      canvas: cv,
      dataUrl,
      width: cv.width,
      height: cv.height,
      cssHeight: cssH,
      overflow: cssH > A4_H + 2,
      hasPhoto: !!photoImg,
      template: tpl === 'sidebar' ? 'sidebar' : 'classic'
    };
  }

  /* =========================================================
     Word（.docx）导出：纯 JS 生成标准 OOXML 包（ZIP store）
     文字、标题、要点均为可编辑段落，可在 Word / WPS 继续修改
     ========================================================= */
  function xmlEsc(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }

  const DOC_FONT = 'Microsoft YaHei';
  function wRun(text, o) {
    o = o || {};
    const sz = Math.max(12, Math.round((o.size || 10.5) * 2));
    let rPr = `<w:rFonts w:ascii="${DOC_FONT}" w:hAnsi="${DOC_FONT}" w:eastAsia="${DOC_FONT}" w:cs="${DOC_FONT}"/>`;
    if (o.bold) rPr += '<w:b/><w:bCs/>';
    if (o.color) rPr += `<w:color w:val="${o.color}"/>`;
    rPr += `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;
    return `<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r>`;
  }

  function wPara(runs, o) {
    o = o || {};
    let pPr = '';
    if (o.borderBottom) {
      pPr += `<w:pBdr><w:bottom w:val="single" w:sz="${o.borderBottom.sz || 6}" w:space="${o.borderBottom.space == null ? 4 : o.borderBottom.space}" w:color="${o.borderBottom.color || 'DCE4EC'}"/></w:pBdr>`;
    }
    if (o.tabs) pPr += o.tabs;
    let attrs = '';
    if (o.before != null) attrs += ` w:before="${o.before}"`;
    if (o.after != null) attrs += ` w:after="${o.after}"`;
    if (o.line != null) attrs += ` w:line="${o.line}" w:lineRule="auto"`;
    if (attrs) pPr += `<w:spacing${attrs}/>`;
    if (o.indent) pPr += `<w:ind w:left="${o.indent.left}"${o.indent.hanging ? ` w:hanging="${o.indent.hanging}"` : ''}/>`;
    if (o.align) pPr += `<w:jc w:val="${o.align}"/>`;
    return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${runs || ''}</w:p>`;
  }

  function docxSection(title) {
    return wPara(
      wRun('▍', { size: 12, bold: true, color: 'B48433' }) + wRun(title, { size: 12, bold: true, color: '14304F' }),
      { before: 270, after: 100, line: 260, borderBottom: { sz: 6, color: 'DCE4EC', space: 4 } }
    );
  }

  const DOC_TABS = '<w:tabs><w:tab w:val="right" w:pos="9864"/></w:tabs>';
  function docxEntryHead(leftRuns, time) {
    let runs = leftRuns;
    if (time) runs += '<w:r><w:tab/></w:r>' + wRun(time, { size: 9, color: '6F7D8C' });
    return wPara(runs, { tabs: DOC_TABS, before: 100, after: 35, line: 290 });
  }

  function docxBullet(text) {
    return wPara(
      wRun('•  ', { size: 10.5, bold: true, color: 'B48433' }) + wRun(text, { size: 10.5, color: '33414F' }),
      { indent: { left: 300, hanging: 230 }, after: 35, line: 300 }
    );
  }

  function buildDocumentXml(data) {
    const parts = [];
    const name = String(data.name || '我的简历').trim();
    const target = stripTarget(data.target);

    parts.push(wPara(wRun(name, { size: 21, bold: true, color: '14304F' }), { after: 55, line: 280 }));
    if (target) {
      parts.push(wPara(wRun('求职意向：' + target, { size: 11, bold: true, color: '8F6520' }), { after: 55, line: 280 }));
    }
    const contacts = [];
    if (data.phone) contacts.push('手机：' + data.phone);
    if (data.email) contacts.push('邮箱：' + data.email);
    if (data.city) contacts.push('城市：' + data.city);
    if (data.grad) contacts.push(data.grad);
    if (data.age) contacts.push(ageText(data.age));
    if (data.political) contacts.push(data.political);
    if (data.link) contacts.push('主页：' + data.link);
    const hr = { sz: 12, color: '14304F', space: 8 };
    if (contacts.length) {
      parts.push(wPara(wRun(contacts.join('　·　'), { size: 9.5, color: '51606F' }), { after: 170, line: 280, borderBottom: hr }));
    } else {
      parts.push(wPara('', { after: 120, line: 140, borderBottom: hr }));
    }

    if (hasEdu(data)) {
      parts.push(docxSection('教育背景'));
      const left = [data.school, [data.major, data.degree].filter(Boolean).join(' · ')].filter(Boolean).join('　·　');
      if (left || data.eduTime) {
        parts.push(docxEntryHead(wRun(left, { size: 11.5, bold: true, color: '14304F' }), data.eduTime || ''));
      }
      if (data.gpa) parts.push(wPara(wRun('GPA / 排名：', { size: 10.5, bold: true, color: '14304F' }) + wRun(data.gpa, { size: 10.5, color: '33414F' }), { after: 35, line: 300 }));
      if (data.courses) parts.push(wPara(wRun('主修课程：', { size: 10.5, bold: true, color: '14304F' }) + wRun(data.courses, { size: 10.5, color: '33414F' }), { after: 35, line: 300 }));
      if (data.eduHonors) parts.push(wPara(wRun('相关荣誉：', { size: 10.5, bold: true, color: '14304F' }) + wRun(data.eduHonors, { size: 10.5, color: '33414F' }), { after: 35, line: 300 }));
    }

    const skillGroups = parseSkillGroups(data);
    if (skillGroups.length) {
      parts.push(docxSection('专业技能'));
      skillGroups.forEach(g => {
        parts.push(wPara(
          wRun('•  ', { size: 10.5, bold: true, color: 'B48433' }) +
          wRun(g.label + '：', { size: 10.5, bold: true, color: '14304F' }) +
          wRun(g.items.join('、'), { size: 10.5, color: '33414F' }),
          { indent: { left: 300, hanging: 230 }, after: 40, line: 300 }
        ));
      });
    }

    function addDocxEntries(title, entries) {
      if (!entries.length) return;
      parts.push(docxSection(title));
      entries.forEach(ex => {
        let runs = wRun(ex.name || '实践经历', { size: 11.5, bold: true, color: '14304F' });
        if (ex.role) runs += wRun('　·　' + ex.role, { size: 10, bold: true, color: '946A24' });
        parts.push(docxEntryHead(runs, ex.time || ''));
        if (ex.stack) {
          parts.push(wPara(
            wRun('技术栈 / 规模：', { size: 9.5, bold: true, color: '566A80' }) + wRun(ex.stack, { size: 9.5, color: '4F6176' }),
            { indent: { left: 300, hanging: 230 }, after: 35, line: 290 }
          ));
        }
        cleanBulletLines(ex.desc).forEach(b => parts.push(docxBullet(b)));
      });
    }
    addDocxEntries('项目经历 / 实习经历', normProjects(data));
    addDocxEntries('校园经历', normCampuses(data));

    const honors = normHonors(data);
    if (honors.length) {
      parts.push(docxSection('荣誉奖项与证书'));
      honors.forEach(h => parts.push(docxBullet(honorLine(h))));
    }

    if (String(data.about || '').trim()) {
      parts.push(docxSection('自我评价'));
      parts.push(wPara(wRun(String(data.about).trim(), { size: 10.5, color: '33414F' }), { after: 60, line: 320, align: 'both' }));
    }

    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<w:body>' + parts.join('') +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1134" w:right="1021" w:bottom="1134" w:left="1021" w:header="680" w:footer="680" w:gutter="0"/>' +
      '</w:sectPr></w:body></w:document>';
  }

  function buildStylesXml() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr>' +
      `<w:rFonts w:ascii="${DOC_FONT}" w:hAnsi="${DOC_FONT}" w:eastAsia="${DOC_FONT}" w:cs="${DOC_FONT}"/>` +
      '<w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/>' +
      '</w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="320" w:lineRule="auto"/></w:pPr></w:pPrDefault>' +
      '</w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '</w:styles>';
  }

  function buildDocxParts(data) {
    const title = xmlEsc(String(data.name || '我的').trim() + ' 个人简历');
    const author = xmlEsc(String(data.name || '').trim());
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    return [
      {
        name: '[Content_Types].xml',
        text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
          '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
          '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
          '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
          '</Types>'
      },
      {
        name: '_rels/.rels',
        text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
          '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
          '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
          '</Relationships>'
      },
      { name: 'word/document.xml', text: buildDocumentXml(data) },
      { name: 'word/styles.xml', text: buildStylesXml() },
      {
        name: 'word/_rels/document.xml.rels',
        text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
          '</Relationships>'
      },
      {
        name: 'docProps/core.xml',
        text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
          `<dc:title>${title}</dc:title><dc:creator>${author}</dc:creator><cp:lastModifiedBy>${author}</cp:lastModifiedBy>` +
          `<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>` +
          `<dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>` +
          '</cp:coreProperties>'
      },
      {
        name: 'docProps/app.xml',
        text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
          '<Application>25计科四班 · 简历制作</Application></Properties>'
      }
    ];
  }

  /* ---- 纯 JS ZIP（store 存储，无需第三方库） ---- */
  let crcTable = null;
  function getCrcTable() {
    if (crcTable) return crcTable;
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
    return crcTable;
  }
  function crc32(bytes) {
    const t = getCrcTable();
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = t[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(str) {
    return new TextEncoder().encode(str);
  }
  function makeZip(files) {
    const chunks = [];
    const central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);

    files.forEach(f => {
      const nameBytes = utf8(f.name);
      const data = utf8(f.text);
      const crc = crc32(data);
      const local = new Uint8Array(30 + nameBytes.length);
      const dv = new DataView(local.buffer);
      dv.setUint32(0, 0x04034b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true);
      dv.setUint16(10, dosTime, true);
      dv.setUint16(12, dosDate, true);
      dv.setUint32(14, crc, true);
      dv.setUint32(18, data.length, true);
      dv.setUint32(22, data.length, true);
      dv.setUint16(26, nameBytes.length, true);
      dv.setUint16(28, 0, true);
      local.set(nameBytes, 30);
      chunks.push(local, data);

      const cd = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(cd.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      cd.set(nameBytes, 46);
      central.push(cd);

      offset += local.length + data.length;
    });

    let cdSize = 0;
    central.forEach(c => { cdSize += c.length; });
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const total = offset + cdSize + end.length;
    const out = new Uint8Array(total);
    let pos = 0;
    chunks.forEach(c => { out.set(c, pos); pos += c.length; });
    central.forEach(c => { out.set(c, pos); pos += c.length; });
    out.set(end, pos);
    return out;
  }

  function buildDocxBytes(data) {
    return makeZip(buildDocxParts(data));
  }

  /* ---------------- 表单读写 ---------------- */
  const FIELD_MAP = {
    name: 'rsName', target: 'rsTarget', phone: 'rsPhone', email: 'rsEmail', city: 'rsCity', grad: 'rsGrad',
    age: 'rsAge', link: 'rsLink', school: 'rsSchool', major: 'rsMajor', eduTime: 'rsEduTime',
    gpa: 'rsGpa', eduHonors: 'rsEduHonors', courses: 'rsCourses', about: 'rsAbout'
  };

  function inputVal(id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }
  function selectVal(id) {
    const el = document.getElementById(id);
    return el ? String(el.value || '') : '';
  }
  function setSelect(id, value, fallback) {
    const el = document.getElementById(id);
    if (!el) return;
    const opts = qa('option', el);
    el.value = opts.some(o => o.value === value) ? value : fallback;
  }

  function readEntries(listSel) {
    return qa(listSel + ' .resume-exp').map(box => {
      const get = k => {
        const el = box.querySelector('[data-k="' + k + '"]');
        return el ? el.value : '';
      };
      return {
        name: get('name').trim(),
        role: get('role').trim(),
        time: get('time').trim(),
        stack: get('stack').trim(),
        desc: normLinesField(get('desc'))
      };
    }).filter(e => e.name || e.role || e.time || e.stack || e.desc);
  }

  function readSkillRows() {
    return qa('#resumeSkillList .resume-skill-row').map(row => {
      const get = k => {
        const el = row.querySelector('[data-k="' + k + '"]');
        return el ? String(el.value || '').trim() : '';
      };
      return { cat: get('cat'), name: get('name'), level: get('level') || '熟悉' };
    }).filter(s => s.cat || s.name);
  }

  function readHonorRows() {
    return qa('#resumeHonorList .resume-honor-row').map(row => {
      const get = k => {
        const el = row.querySelector('[data-k="' + k + '"]');
        return el ? String(el.value || '').trim() : '';
      };
      return { name: get('name'), level: get('level') || '校级', time: get('time') };
    }).filter(h => h.name);
  }

  function collect() {
    const data = {};
    Object.keys(FIELD_MAP).forEach(key => { data[key] = inputVal(FIELD_MAP[key]); });
    data.degree = selectVal('rsDegree') || '本科';
    data.political = selectVal('rsPolitical');
    data.photo = state.photo || '';
    const chk = q('#rsShowPhoto');
    data.showPhoto = chk ? !!chk.checked : state.showPhoto;
    data.skills = readSkillRows();
    data.projects = readEntries('#resumeProjList');
    data.campuses = readEntries('#resumeCampusList');
    data.honors = readHonorRows();
    return data;
  }

  function addEntry(listSel, tplId, data) {
    const list = q(listSel);
    const tpl = document.getElementById(tplId);
    if (!list || !tpl) return null;
    const node = tpl.content.firstElementChild.cloneNode(true);
    list.appendChild(node);
    if (data) {
      ['name', 'role', 'time', 'stack', 'desc'].forEach(k => {
        const el = node.querySelector('[data-k="' + k + '"]');
        if (el && data[k] != null) el.value = data[k];
      });
    }
    return node;
  }

  function renumberList(listSel) {
    qa(listSel + ' .resume-exp').forEach((box, i) => {
      const b = box.querySelector('.resume-exp__idx b');
      if (b) b.textContent = String(i + 1);
      const up = box.querySelector('.resume-exp__up');
      const down = box.querySelector('.resume-exp__down');
      if (up) up.disabled = i === 0;
      if (down) down.disabled = i === box.parentNode.querySelectorAll('.resume-exp').length - 1;
    });
  }

  function addSkillRow(data) {
    const list = q('#resumeSkillList');
    const tpl = document.getElementById('resumeSkillTpl');
    if (!list || !tpl) return null;
    const node = tpl.content.firstElementChild.cloneNode(true);
    list.appendChild(node);
    if (data) {
      const c = node.querySelector('[data-k="cat"]');
      const n = node.querySelector('[data-k="name"]');
      const l = node.querySelector('[data-k="level"]');
      if (c) c.value = data.cat || '';
      if (n) n.value = data.name || '';
      if (l) l.value = data.level || '熟悉';
    }
    return node;
  }

  function addHonorRow(data) {
    const list = q('#resumeHonorList');
    const tpl = document.getElementById('resumeHonorTpl');
    if (!list || !tpl) return null;
    const node = tpl.content.firstElementChild.cloneNode(true);
    list.appendChild(node);
    if (data) {
      const n = node.querySelector('[data-k="name"]');
      const l = node.querySelector('[data-k="level"]');
      const t = node.querySelector('[data-k="time"]');
      if (n) n.value = data.name || '';
      if (l) l.value = data.level || '校级';
      if (t) t.value = data.time || '';
    }
    return node;
  }

  function fillForm(data) {
    data = data || {};
    Object.keys(FIELD_MAP).forEach(key => {
      const el = document.getElementById(FIELD_MAP[key]);
      if (el) el.value = data[key] == null ? '' : String(data[key]);
    });
    setSelect('rsDegree', data.degree || '本科', '本科');
    setSelect('rsPolitical', data.political || '', '');

    state.photo = data.photo || '';
    state.showPhoto = data.showPhoto !== false;
    const chk = q('#rsShowPhoto');
    if (chk) chk.checked = state.showPhoto;
    const pi = q('#rsPhotoInput');
    if (pi) pi.value = '';
    updatePhotoUI();

    const skillList = q('#resumeSkillList');
    if (skillList) {
      skillList.innerHTML = '';
      const arr = Array.isArray(data.skills) && data.skills.length ? data.skills : [{}, {}];
      arr.forEach(s => addSkillRow(s || {}));
    }
    const projList = q('#resumeProjList');
    if (projList) {
      projList.innerHTML = '';
      const arr = Array.isArray(data.projects) && data.projects.length ? data.projects : [{}];
      arr.forEach(e => addEntry('#resumeProjList', 'resumeProjTpl', e || {}));
      renumberList('#resumeProjList');
    }
    const campusList = q('#resumeCampusList');
    if (campusList) {
      campusList.innerHTML = '';
      const arr = Array.isArray(data.campuses) && data.campuses.length ? data.campuses : [{}];
      arr.forEach(e => addEntry('#resumeCampusList', 'resumeCampusTpl', e || {}));
      renumberList('#resumeCampusList');
    }
    const honorList = q('#resumeHonorList');
    if (honorList) {
      honorList.innerHTML = '';
      const arr = Array.isArray(data.honors) && data.honors.length ? data.honors : [{}];
      arr.forEach(h => addHonorRow(h || {}));
    }
    updateCounts();
  }

  function updateAboutCount() {
    const ta = q('#rsAbout');
    const box = q('#rsAboutCount');
    if (ta && box) box.textContent = ta.value.length + ' / 240';
  }

  function updateCounts() {
    const filled = sel => qa(sel).filter(el => {
      if (el.matches('input, textarea, select')) return String(el.value || '').trim() !== '';
      return qa('input, textarea, select', el).some(x => String(x.value || '').trim() !== '');
    }).length;
    const set = (id, n, unit) => { const el = q('#' + id); if (el) el.textContent = n + ' ' + unit; };
    set('resumeProjCount', filled('#resumeProjList .resume-exp'), '段');
    set('resumeCampusCount', filled('#resumeCampusList .resume-exp'), '段');
    set('resumeSkillCount', filled('#resumeSkillList .resume-skill-row [data-k="name"]'), '项');
    set('resumeHonorCount', filled('#resumeHonorList .resume-honor-row [data-k="name"]'), '项');
  }

  function scheduleSave() {
    clearTimeout(state.saveT);
    state.saveT = setTimeout(saveDraft, 260);
  }
  function saveDraft() {
    const data = collect();
    data._tpl = state.template;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch (e) {
      // 存储空间不足（例如照片较大）时，先去掉照片再存
      try {
        const slim = Object.assign({}, data, { photo: '' });
        localStorage.setItem(DRAFT_KEY, JSON.stringify(slim));
      } catch (e2) { /* 忽略存储失败 */ }
    }
  }
  function restoreDraft() {
    let raw = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) { raw = null; }
    if (!raw) return false;
    try {
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return false;
      if (d._tpl === 'sidebar' || d._tpl === 'classic') state.template = d._tpl;
      fillForm(d);
      return true;
    } catch (e) { return false; }
  }

  /* ---------------- 预览与状态 ---------------- */
  function setStatus(kind, text) {
    const el = q('#resumeStatus');
    if (!el) return;
    el.textContent = text;
    el.className = 'resume-result__badge' + (kind === 'ready' ? ' is-ready' : kind === 'stale' ? ' is-stale' : kind === 'busy' ? ' is-busy' : '');
  }

  function markStale() {
    updateAboutCount();
    updateCounts();
    if (!state.generated) return;
    if (!state.stale) {
      state.stale = true;
      const stale = q('#resumeStale');
      if (stale) stale.hidden = false;
      setStatus('stale', '内容有更新');
    }
  }

  function clearOutput() {
    state.generated = false;
    state.stale = false;
    state.image = null;
    state.data = null;
    const out = q('#resumeOutput');
    const empty = q('#resumeEmpty');
    const foot = q('#resumeFoot');
    const img = q('#resumeImg');
    if (img) img.removeAttribute('src');
    if (out) out.hidden = true;
    if (empty) empty.hidden = false;
    if (foot) foot.hidden = true;
    const stale = q('#resumeStale');
    if (stale) stale.hidden = true;
    const warn = q('#resumeWarn');
    if (warn) { warn.hidden = true; warn.textContent = ''; }
    setStatus('idle', '待生成');
  }

  function syncTemplateButtons() {
    qa('.resume-tpl__btn').forEach(btn => {
      const on = btn.getAttribute('data-tpl') === state.template;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ---------------- 照片 UI ---------------- */
  /* 预览右上角头像（藏青经典）/ 左上角头像（侧栏双栏）上的「添加照片」入口 */
  function updateShotAvatarBtn(res) {
    const shot = q('#resumeShot');
    const btn = q('#resumeShotAvatarBtn');
    if (!shot || !btn) return;
    const img = state.image;
    const tpl = (res && res.template) || (img && img.template) || state.template;
    const cssH = (res && res.cssHeight) || (img && img.cssHeight) || A4_H;
    const hasPhoto = !!(img && img.hasPhoto);
    let box;
    if (hasPhoto) {
      // 证件照矩形位置（右上角）
      const pb = tpl === 'sidebar' ? PHOTO_BOX.sidebar : PHOTO_BOX.classic;
      box = { cx: pb.x + pb.w / 2, cy: pb.y + pb.h / 2, w: pb.w + 12, h: pb.h + 12, r: 8 };
    } else if (tpl === 'sidebar') {
      box = { cx: 129, cy: 102, w: 106, h: 106, r: 53 };
    } else {
      box = { cx: DESIGN_W - 64 - 46, cy: 88, w: 106, h: 106, r: 53 };
    }
    shot.style.setProperty('--avx', (box.cx / DESIGN_W).toFixed(4));
    shot.style.setProperty('--avy', (box.cy / cssH).toFixed(4));
    shot.style.setProperty('--avw', (box.w / DESIGN_W).toFixed(4));
    shot.style.setProperty('--avh', (box.h / cssH).toFixed(4));
    shot.style.setProperty('--avr', box.r + 'px');
    btn.classList.toggle('is-empty', !hasPhoto);
    btn.classList.toggle('is-rect', hasPhoto);
    const label = hasPhoto ? '点击更换证件照' : '点击添加证件照';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function refreshAfterPhoto(msg) {
    updatePhotoUI();
    if (state.generated) {
      if (msg) notify(msg);
      generate({ silent: true });
    } else {
      markStale();
      if (msg) notify(msg + '，点击「生成简历」查看效果');
    }
  }

  function updatePhotoUI() {
    const img = q('#rsPhotoImg');
    const ph = q('#rsPhotoPlaceholder');
    const rm = q('#rsPhotoRemove');
    const chk = q('#rsShowPhoto');
    if (img) {
      if (state.photo) { img.src = state.photo; img.hidden = false; }
      else { img.removeAttribute('src'); img.hidden = true; }
    }
    if (ph) ph.hidden = !!state.photo;
    if (rm) rm.hidden = !state.photo;
    if (chk) chk.checked = state.showPhoto;
  }

  function handlePhotoFile(file) {
    if (!file) return;
    if (!/^image\//i.test(file.type || '')) { notify('请选择图片文件（JPG / PNG）', 'error'); return; }
    if (file.size > 8 * 1024 * 1024) { notify('证件照太大（超过 8MB），请换一张小一点的', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          // 一寸证件照比例 5:7（300 × 420），居中裁切，蓝底 / 红底 / 白底照片都适用
          const outW = 300, outH = 420;
          const cv = document.createElement('canvas');
          cv.width = outW; cv.height = outH;
          const ctx = cv.getContext('2d');
          const nw = img.naturalWidth || outW, nh = img.naturalHeight || outH;
          const dstRatio = outW / outH, srcRatio = nw / nh;
          let sx = 0, sy = 0, sw = nw, sh = nh;
          if (srcRatio > dstRatio) { sw = nh * dstRatio; sx = (nw - sw) / 2; }
          else if (srcRatio < dstRatio) { sh = nw / dstRatio; sy = (nh - sh) / 2; }
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, outW, outH);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
          state.photo = cv.toDataURL('image/jpeg', 0.88);
          state.showPhoto = true;
          saveDraft();
          refreshAfterPhoto('证件照已添加，简历图片已更新');
        } catch (err) {
          notify('证件照处理失败，请换一张试试', 'error');
        }
      };
      img.onerror = () => notify('证件照读取失败，请换一张试试', 'error');
      img.src = reader.result;
    };
    reader.onerror = () => notify('证件照读取失败，请重试', 'error');
    reader.readAsDataURL(file);
  }

  /* ---------------- 生成 / 下载 / 导出 ---------------- */
  async function generate(opts) {
    opts = opts || {};
    const data = collect();
    // 所有内容均为选填：不校验必填项，留空的版块会自动省略，未填姓名时以「我的简历」作为标题
    if (state.busy) return false;
    state.busy = true;
    const btn = q('#resumeGenerateBtn');
    const txt = q('#resumeGenerateTxt');
    if (btn) btn.disabled = true;
    if (txt) txt.textContent = '生成中…';
    setStatus('busy', '生成中…');
    try {
      if (document.fonts && document.fonts.ready) {
        try { await document.fonts.ready; } catch (e) {}
      }
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 20)));
      const res = await renderResume(data, state.template);
      state.generated = true;
      state.stale = false;
      state.data = data;
      state.image = res;
      updateShotAvatarBtn(res);

      const img = q('#resumeImg');
      if (img) img.src = res.dataUrl;
      const out = q('#resumeOutput');
      const empty = q('#resumeEmpty');
      const foot = q('#resumeFoot');
      const stale = q('#resumeStale');
      if (out) out.hidden = false;
      if (empty) empty.hidden = true;
      if (foot) foot.hidden = false;
      if (stale) stale.hidden = true;

      const meta = q('#resumeMeta');
      if (meta) {
        meta.textContent = res.width + ' × ' + res.height + ' px · A4 竖版' + (res.overflow ? ' · 约 ' + (res.height / (A4_H * SCALE)).toFixed(2) + ' 页' : ' · 单页');
      }
      const warn = q('#resumeWarn');
      if (warn) {
        if (res.overflow) {
          warn.hidden = false;
          warn.textContent = '内容超过一页 A4，建议精简到一页；也可以导出 Word 后自行调整字号与间距。';
        } else {
          warn.hidden = true;
          warn.textContent = '';
        }
      }
      setStatus('ready', '已生成');
      saveDraft();

      if (opts.scroll && window.matchMedia('(max-width: 1080px)').matches) {
        setTimeout(() => {
          const el = q('#resumePreview');
          if (!el) return;
          const top = el.getBoundingClientRect().top + window.pageYOffset - 74;
          window.scrollTo({ top: Math.max(0, top), behavior: hasReducedMotion() ? 'auto' : 'smooth' });
        }, 80);
      }
      if (!opts.silent) notify(res.template === 'sidebar' ? '已生成双栏简历，长按图片即可保存' : '已生成简历，长按图片即可保存');
      return true;
    } catch (err) {
      console.error('生成简历失败', err);
      notify('生成简历失败，请重试或精简内容', 'error');
      if (state.generated) setStatus(state.stale ? 'stale' : 'ready', state.stale ? '内容有更新' : '已生成');
      else setStatus('idle', '待生成');
      return false;
    } finally {
      state.busy = false;
      if (btn) btn.disabled = false;
      if (txt) txt.textContent = '生成简历';
    }
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) { console.warn('触发下载失败', e); }
    try { a.remove(); } catch (e) {}
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 6000);
  }

  function pulsePreview() {
    const shot = q('#resumeShot');
    if (!shot) return;
    shot.style.transition = 'box-shadow .25s ease';
    shot.style.boxShadow = '0 0 0 3px rgba(33,105,184,.34)';
    setTimeout(() => { shot.style.boxShadow = ''; }, 900);
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl).split(',');
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/png';
    const bin = atob(parts[1] || '');
    const len = bin.length;
    const buf = new Uint8Array(len);
    for (let i = 0; i < len; i++) buf[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: mime });
  }

  function exportPng() {
    if (!state.generated || !state.image) { notify('请先生成简历，再下载图片', 'error'); return; }
    const data = state.data || collect();
    if (state.stale) { notify('内容有改动，建议先点击「生成简历」更新后再下载', 'error'); return; }
    const fname = safeFileName(data.name || '我的') + '-简历.png';
    if (isWeChatMobile()) {
      notify('长按上方简历图片，选择「保存图片」即可保存到相册');
      pulsePreview();
      return;
    }
    const cv = state.image.canvas;
    if (cv.toBlob) {
      cv.toBlob(blob => {
        if (blob) triggerDownload(blob, fname);
        else triggerDownload(dataUrlToBlob(state.image.dataUrl), fname);
        notify('已开始下载：' + fname);
      }, 'image/png');
    } else {
      triggerDownload(dataUrlToBlob(state.image.dataUrl), fname);
      notify('已开始下载：' + fname);
    }
  }

  async function exportWord() {
    if (!state.generated || !state.data) { notify('请先生成简历，再导出 Word', 'error'); return; }
    if (state.stale) { notify('内容有改动，请先点击「生成简历」更新后再导出', 'error'); return; }
    let bytes;
    try {
      bytes = buildDocxBytes(state.data);
    } catch (err) {
      console.error('生成 Word 失败', err);
      notify('生成 Word 文件失败，请重试', 'error');
      return;
    }
    const fname = safeFileName(state.data.name || '我的') + '-简历.docx';
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

    if (isWeChatMobile()) {
      let shared = false;
      if (typeof window.tryShareBlob === 'function') {
        try { shared = await window.tryShareBlob(fname, blob); } catch (e) { shared = false; }
      }
      if (shared) { notify('已打开系统面板，可保存或转发 Word 文件'); return; }
      if (typeof window.showSaveGuide === 'function') { window.showSaveGuide(fname); return; }
      notify('微信内请点右上角「···」→「在浏览器打开」后再下载 Word', 'error');
      return;
    }
    triggerDownload(blob, fname);
    notify('已导出可编辑 Word：' + fname);
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindEntryList(listSel, tplId, addSel, focusKey) {
    const list = q(listSel);
    const addBtn = q(addSel);
    if (addBtn && list) {
      addBtn.addEventListener('click', () => {
        const node = addEntry(listSel, tplId, {});
        renumberList(listSel);
        markStale();
        scheduleSave();
        if (node) {
          const first = node.querySelector('[data-k="' + focusKey + '"]');
          if (first) {
            try {
              first.focus({ preventScroll: true });
              node.scrollIntoView({ behavior: hasReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            } catch (e) {}
          }
        }
      });
    }
    if (!list) return;
    list.addEventListener('click', e => {
      const card = e.target.closest('.resume-exp');
      if (!card) return;
      if (e.target.closest('.resume-exp__del')) {
        card.remove();
      } else if (e.target.closest('.resume-exp__up')) {
        if (card.previousElementSibling) card.parentNode.insertBefore(card, card.previousElementSibling);
        else return;
      } else if (e.target.closest('.resume-exp__down')) {
        if (card.nextElementSibling) card.parentNode.insertBefore(card.nextElementSibling, card);
        else return;
      } else {
        return;
      }
      renumberList(listSel);
      markStale();
      scheduleSave();
    });
  }

  function bindEvents() {
    const form = q('#resumeForm');
    if (!form) return;

    qa('.resume-tpl__btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tpl = btn.getAttribute('data-tpl');
        if (!tpl || tpl === state.template) return;
        state.template = tpl;
        syncTemplateButtons();
        saveDraft();
        if (state.generated) {
          state.stale = true;
          generate({ scroll: false, silent: true });
        } else {
          notify(tpl === 'sidebar' ? '已选择「深蓝侧栏 · 双栏」模板' : '已选择「藏青经典 · 单栏」模板');
        }
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      generate({ scroll: true });
    });

    form.addEventListener('input', () => {
      markStale();
      scheduleSave();
    });
    ['rsDegree', 'rsPolitical'].forEach(id => {
      const el = q('#' + id);
      if (el) el.addEventListener('change', () => { markStale(); scheduleSave(); });
    });

    const about = q('#rsAbout');
    if (about) about.addEventListener('input', updateAboutCount);

    const aboutTplBtn = q('#rsAboutTplBtn');
    if (aboutTplBtn && about) {
      aboutTplBtn.addEventListener('click', () => {
        about.value = ABOUT_TPL;
        updateAboutCount();
        markStale();
        scheduleSave();
        try { about.focus(); } catch (e) {}
        notify('已套用句式，把空格替换成你的真实经历即可');
      });
    }

    // 照片
    const photoInput = q('#rsPhotoInput');
    if (photoInput) {
      photoInput.addEventListener('change', () => {
        const file = photoInput.files && photoInput.files[0];
        handlePhotoFile(file);
        photoInput.value = '';
      });
    }
    const shotAvatarBtn = q('#resumeShotAvatarBtn');
    if (shotAvatarBtn) {
      shotAvatarBtn.addEventListener('click', () => {
        const inp = q('#rsPhotoInput');
        if (inp) {
          try { inp.value = ''; } catch (e) {}
          inp.click();
        }
      });
    }
    const photoRemove = q('#rsPhotoRemove');
    if (photoRemove) {
      photoRemove.addEventListener('click', () => {
        state.photo = '';
        state.showPhoto = true;
        saveDraft();
        refreshAfterPhoto('已移除证件照，简历将显示姓名首字圆徽');
      });
    }
    const showPhoto = q('#rsShowPhoto');
    if (showPhoto) {
      showPhoto.addEventListener('change', () => {
        state.showPhoto = !!showPhoto.checked;
        saveDraft();
        refreshAfterPhoto('');
      });
    }

    // 项目 / 实习 与 校园经历（可多条、可上下调整顺序）
    bindEntryList('#resumeProjList', 'resumeProjTpl', '#resumeAddProjBtn', 'name');
    bindEntryList('#resumeCampusList', 'resumeCampusTpl', '#resumeAddCampusBtn', 'name');

    // 技能行
    const addSkillBtn = q('#resumeAddSkillBtn');
    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', () => {
        const row = addSkillRow({});
        markStale();
        scheduleSave();
        if (row) {
          const first = row.querySelector('[data-k="cat"]');
          if (first) {
            try {
              first.focus({ preventScroll: true });
              row.scrollIntoView({ behavior: hasReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            } catch (e) {}
          }
        }
      });
    }
    const skillList = q('#resumeSkillList');
    if (skillList) {
      skillList.addEventListener('click', e => {
        const del = e.target.closest('.resume-skill-del');
        if (!del) return;
        const row = del.closest('.resume-skill-row');
        if (row) row.remove();
        markStale();
        scheduleSave();
      });
    }

    // 荣誉行
    const addHonorBtn = q('#resumeAddHonorBtn');
    if (addHonorBtn) {
      addHonorBtn.addEventListener('click', () => {
        const row = addHonorRow({});
        markStale();
        scheduleSave();
        if (row) {
          const first = row.querySelector('[data-k="name"]');
          if (first) {
            try {
              first.focus({ preventScroll: true });
              row.scrollIntoView({ behavior: hasReducedMotion() ? 'auto' : 'smooth', block: 'center' });
            } catch (e) {}
          }
        }
      });
    }
    const honorList = q('#resumeHonorList');
    if (honorList) {
      honorList.addEventListener('click', e => {
        const del = e.target.closest('.resume-honor-del');
        if (!del) return;
        const row = del.closest('.resume-honor-row');
        if (row) row.remove();
        markStale();
        scheduleSave();
      });
    }

    const sampleBtn = q('#resumeSampleBtn');
    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        fillForm(SAMPLE);
        markStale();
        saveDraft();
        generate({ scroll: true, silent: false });
      });
    }

    const clearBtn = q('#resumeClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        let ok = true;
        try { ok = window.confirm('确定清空已填写的简历内容吗？清空后无法恢复。'); } catch (e) { ok = true; }
        if (!ok) return;
        fillForm({ skills: [], projects: [], campuses: [], honors: [], photo: '', showPhoto: true });
        try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
        clearOutput();
        markStale();
        saveDraft();
        notify('已清空，可以重新填写');
        const nm = q('#rsName');
        if (nm) { try { nm.focus(); } catch (e) {} }
      });
    }

    const pngBtn = q('#resumeDownloadBtn');
    if (pngBtn) pngBtn.addEventListener('click', exportPng);
    const wordBtn = q('#resumeWordBtn');
    if (wordBtn) wordBtn.addEventListener('click', exportWord);
  }

  function init() {
    if (!q('#page-resume')) return;
    syncTemplateButtons();
    const restored = restoreDraft();
    syncTemplateButtons();
    const skillList = q('#resumeSkillList');
    if (skillList && !skillList.children.length) { addSkillRow({}); addSkillRow({}); }
    const projList = q('#resumeProjList');
    if (projList && !projList.children.length) { addEntry('#resumeProjList', 'resumeProjTpl', {}); renumberList('#resumeProjList'); }
    const campusList = q('#resumeCampusList');
    if (campusList && !campusList.children.length) { addEntry('#resumeCampusList', 'resumeCampusTpl', {}); renumberList('#resumeCampusList'); }
    const honorList = q('#resumeHonorList');
    if (honorList && !honorList.children.length) addHonorRow({});
    updateCounts();
    updateAboutCount();
    updatePhotoUI();
    clearOutput();
    bindEvents();
    if (restored) { /* 草稿已恢复，等待点击生成 */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 对外暴露：便于自检与后续扩展 */
  window.CS4Resume = {
    SAMPLE: SAMPLE,
    getState: function () {
      return {
        template: state.template,
        generated: state.generated,
        stale: state.stale,
        busy: state.busy,
        width: state.image ? state.image.width : 0,
        height: state.image ? state.image.height : 0,
        overflow: state.image ? state.image.overflow : false,
        hasPhoto: state.image ? state.image.hasPhoto : false,
        dataUrlLength: state.image ? state.image.dataUrl.length : 0,
        data: state.data
      };
    },
    collect: collect,
    generate: generate,
    render: renderResume,
    buildDocxBytes: buildDocxBytes,
    exportPng: exportPng,
    exportWord: exportWord,
    fillSample: function () { fillForm(SAMPLE); saveDraft(); },
    addEntry: addEntry
  };
})();
