/* =========================================================
   卡通问答助手 · 喜庆小羊「开泰」
   - 点击小羊打开问答面板，支持打字 / 语音提问，可点击「收起」
   - 问答内容全部围绕 25计科四班班务管理系统（本地预设问答，无需联网 AI）
   ========================================================= */
(function () {
  'use strict';

  const widget = document.getElementById('qaWidget');
  if (!widget) return;

  const launcher = document.getElementById('qaLauncher');
  const panel = document.getElementById('qaPanel');
  const collapseBtn = document.getElementById('qaCollapse');
  const bodyEl = document.getElementById('qaBody');
  const chipsEl = document.getElementById('qaChips');
  const form = document.getElementById('qaForm');
  const input = document.getElementById('qaInput');
  const micBtn = document.getElementById('qaMic');
  const statusText = document.getElementById('qaStatusText');
  const stage = document.getElementById('qaStage');
  const stageTitle = document.getElementById('qaStageTitle');
  const stageScene = document.getElementById('qaStageScene');
  const stageClose = document.getElementById('qaStageClose');

  /* 外部知识库（js/qa-kb.js，可选）：大学成长问答 + 表演动作 + 快捷问题 */
  const KB = (window && window.QA_CAMPUS_KB) || null;
  const KB_ITEMS = KB && Array.isArray(KB.items) ? KB.items.map(function (it) {
    return {
      keys: (Array.isArray(it.keys) ? it.keys : []).concat([it.q]).filter(Boolean),
      a: it.a
    };
  }) : [];
  const ACTIONS = KB && Array.isArray(KB.actions) ? KB.actions : [];
  const QUICK = KB && Array.isArray(KB.quick) ? KB.quick : [];

  const STATUS_IDLE = '在线 · 打字 / 语音都能问';
  const STATUS_LISTEN = '正在听你说话…说完自动发送';
  const PLACEHOLDER_IDLE = '问我班级的事，或说「跳个舞」「写福字」…';
  const PLACEHOLDER_LISTEN = '请说话，识别完成后自动发送…';
  const AVATAR_SRC = 'assets/cs4-sheep-mascot.webp';

  /* ---------- 问答知识库（按站点真实功能整理） ---------- */
  const QA = [
    {
      keys: ['私聊', '悄悄话', '单独聊', '匿名头像', '点击头像', '和同学聊', '单独发'],
      q: '怎么私聊同学？',
      a: '在「日常聊天群」里，点一下别人消息旁的匿名头像，就能打开和 TA 的私聊窗口～ 私聊只有你和对方能看到，其他同学和管理员都看不到，还支持发图片和文件，单个文件不超过 8MB。'
    },
    {
      keys: ['为什么变红', '变红', '红色卡片', '倒计时卡片', '红卡', '卡片红', '为什么红'],
      q: '倒计时为什么变红？',
      a: '这是「5 天内要处理」的醒目提示～ 距离今天 0～5 天（含第 5 天）的倒计时卡片会变成红色，当天到期的颜色更深、带白边；超过 5 天的还是原来的紫色。'
    },
    {
      keys: ['文件最大', '传多大', '文件大小', '上传限制', '大小限制', '8m', '附件限制', '最大能传', '能传多大', '文件限制', '附件多大'],
      q: '文件最大能传多大？',
      a: '图片会自动压缩，原图再大也可以；单个文档或文件不超过 8MB，同一条内容的所有附件合计也建议控制在 8MB 左右，超出的话压缩一下或分几条发～'
    },
    {
      keys: ['别人看不到', '看不到我', '看不到', '没同步', '不同步', '别人看不见', '显示旧内容', '看不到消息'],
      q: '发的内容别人看不到？',
      a: '先确认对方打开的是同一个班级分享链接，并且页面顶部没有橙色「本机模式」提示条；然后在页面里等几秒或刷新一下。云同步一般 1～3 秒，聊天约 3 秒自动拉取新消息～'
    },
    {
      keys: ['进班级系统', '加入班级', '进入系统', '怎么进入', '怎么进班', '入口', '进班务', '怎么打开', '返回入口', '返回首页'],
      q: '怎么进班级系统？',
      a: '打开班级分享链接先进入欢迎入口页，点「加入班级」就能进入班务系统啦～ 进入后，侧边栏最底部的「← 返回班级首页」可以回到入口页。'
    },
    {
      keys: ['快捷发布', '快速发布', '首页快捷', '快捷按钮', '一键发布', '首页发布', '快捷入口'],
      q: '首页快捷发布怎么用？',
      a: '首页概览的「快捷发布」有 6 个按钮：发布班级新闻、发布竞赛消息、分享学习资料、提交班级反馈、展示个人优势、分享生活日常～ 点一下就会跳到对应板块，往下看就是发布表单啦。'
    },
    {
      keys: ['首页概览', '首页统计', '统计卡片', '卡片数字', '概览', '首页数据', '首页卡片', '首页'],
      q: '首页概览都有什么？',
      a: '首页概览会汇总最新班级新闻、近期竞赛动态和快捷发布入口；底部 6 个统计卡片分别是班级新闻、竞赛消息、组队信息、学习资料、互动内容、日历提醒帮手，点任意一张卡片都能直接跳到对应板块～'
    },
    {
      keys: ['发布班级新闻', '发布新闻', '发新闻', '班级新闻', '新闻怎么发', '怎么写新闻', '新闻'],
      q: '怎么发布班级新闻？',
      a: '进入「班级新闻」，填好新闻标题、发布者、发布时间，内容和图片/文件是选填的，点「发布新闻」就行～ 发错了可以请管理员长按撤回。'
    },
    {
      keys: ['竞赛管理', '竞赛资讯', '组队', '组队广场', '言论广场', '竞赛怎么', '找队友', '竞赛消息', '竞赛'],
      q: '竞赛管理怎么用？',
      a: '「竞赛管理」里有三个板块：「竞赛资讯」发布竞赛消息，「言论广场」可以实名或匿名聊竞赛话题，「组队广场」填写竞赛名称、队员、人数和时间来找队友～'
    },
    {
      keys: ['日常聊天群', '聊天群', '怎么聊天', '群聊', '聊天怎么', '怎么发消息', '发消息'],
      q: '日常聊天群怎么用？',
      a: '在「日常聊天群」里直接输入文字按 Enter 发送，Shift+Enter 换行；每台设备会固定一个匿名头像和昵称，还能发图片和文件，点别人头像还能私聊哦～'
    },
    {
      keys: ['学习交流区', '学习资料', '学习交流', '分享资料', '复习资料', '笔记', '学习'],
      q: '学习交流区怎么分享资料？',
      a: '「学习交流区」可以实名或匿名分享学习资料、笔记和复习材料，全班同学都能预览和下载～'
    },
    {
      keys: ['班级反馈', '反馈', '提意见', '建议', '意见'],
      q: '怎么提交班级反馈？',
      a: '在「班级反馈」里选择实名或匿名，写下你的想法和建议后提交即可，请理性友善地表达哦～'
    },
    {
      keys: ['优势展示', '优势区', '个人优势', '展示优势', '特长', '闪光点', '优势'],
      q: '优势展示区怎么用？',
      a: '「个人优势展示区」可以用实名或匿名展示你的特长、技能、获奖经历和闪光点，让同学们更好地认识你～'
    },
    {
      keys: ['生活分享', '生活区', '分享生活', '日常分享', '生活', '分享日常'],
      q: '生活分享区怎么用？',
      a: '「生活分享区」可以分享日常照片、校园生活和心情，图片和文件选填，发布者只显示姓名、不需要职位～'
    },
    {
      keys: ['日历提醒怎么', '日历提醒', '提醒怎么用', '怎么设提醒', '添加提醒', '班级提醒', '日历怎么', '日历', '提醒'],
      q: '日历提醒怎么用？',
      a: '「日历提醒帮手」里，管理员可以发布班级提醒给全班看；你也可以在「我的日历提醒」添加自己的提醒。点日历上的日期能看当天的事务详情～'
    },
    {
      keys: ['我的提醒', '个人提醒', '别人能看到我的提醒', '我的日历', '提醒隐私'],
      q: '我的提醒别人能看到吗？',
      a: '看不到～「我的日历提醒」只保存在当前这台设备上，其他同学和管理员都看不到。'
    },
    {
      keys: ['过去', '已经过去', '过期', '以前的提醒', '过去提醒', '过去的提醒'],
      q: '过去的提醒去哪了？',
      a: '已经过去的提醒不会在首页浮窗和倒计时里出现啦，不过还能在日历格子、点日期弹窗和下方列表里查看或删除～'
    },
    {
      keys: ['顶部滚动', '滚动浮窗', '首页浮窗', '浮窗', '每日寄语', '励志', '日历浮窗', '顶部的浮窗', '顶部提示'],
      q: '首页顶部的浮窗是什么？',
      a: '那是日历提醒浮窗～只推送今天和未来 15 天内的班级提醒和我的提醒，当天有事务会特别醒目；没有近期提醒时，会显示每日励志寄语。'
    },
    {
      keys: ['顶部日期', '日期不对', '星期', '顶栏日期', '年月日', '日期显示'],
      q: '顶部日期不对怎么办？',
      a: '顶栏班徽左边的年月日和星期是实时获取的，跨天会自动更新；如果显示不对，刷新一下页面就能校准啦～'
    },
    {
      keys: ['右下角', '悬浮按钮', '官网', '创业网', '音乐按钮', '播放音乐', '音频', '创业', '学校官网', '背景音乐'],
      q: '右下角按钮是干什么的？',
      a: '右下角最下面是音乐按钮，点一下播放《一个人走到终点》；上面的橙色「创业」打开学校创业网 https://cxcy.ccsut.edu.cn/#，蓝色「官网」打开长沙工业学院官网 https://www.ccsut.edu.cn/ ～'
    },
    {
      keys: ['背景', '小哪吒', '生活分享背景', '新闻背景', '红色小羊'],
      q: '班级页面背景是什么样的？',
      a: '「班级新闻」是正式深蓝金的整页背景，还有红色小哪吒吉祥物；「生活分享区」是暖色治愈风背景，更轻松温馨～ 我小羊「开泰」则是来陪大家问答的新朋友！'
    },
    {
      keys: ['预览', '支持什么文件', '能看什么文件', 'pdf', 'word', 'excel', '打开文件', '怎么看文件'],
      q: '哪些文件可以直接预览？',
      a: 'PDF、Word（.docx）、Excel（.xls/.xlsx）、图片、TXT/MD/CSV/JSON 以及常见音视频都可以直接预览～ 点文件行的「预览」就能在页面里看。'
    },
    {
      keys: ['微信下载', '微信里下载', '下载不了', '不能下载', '保存文件', '在浏览器打开', '下载文件'],
      q: '微信里下载不了文件？',
      a: '微信内置浏览器不支持直接保存文件：点右上角「···」→「在浏览器打开」，再回来点「下载」；只想看内容的话直接点「预览」就好～'
    },
    {
      keys: ['图片发不出去', '图片上传', '发不了图片', '图片失败', '格式无法识别', '图片传不上', '图片发不了'],
      q: '图片发不出去怎么办？',
      a: '先等网络稳定再试一次；如果提示无法识别格式，把图片另存为 JPG 或 PNG 再上传就可以啦～'
    },
    {
      keys: ['本机模式', '橙色提示', '只保存在', '换手机', '数据在哪', '保存到哪里', '云端', '同步'],
      q: '本机模式是什么意思？',
      a: '正常情况下内容会自动保存到班级云端，跨设备同步；如果顶部出现橙色「本机模式」提示，说明当前网址连不上云数据库，内容只保存在当前设备，请换成官方班级分享链接访问～'
    },
    {
      keys: ['数据备份', '备份', '导出', '导入', '清空', '恢复数据'],
      q: '数据怎么备份和恢复？',
      a: '「数据备份」页可以导出备份文件保存一份 JSON，也能导入恢复。注意：导入会覆盖班级内容，但不会影响聊天记录；换设备前记得先导出哦～'
    },
    {
      keys: ['密码是什么', '密码多少', '访问密码', '管理密码', '管理员密码', '告诉我密码', '密码', '验证密码'],
      q: '管理员密码是什么？',
      a: '管理员的信息不能很好回答你哦，需要向管理员请教'
    },
    {
      keys: ['管理员', '怎么管理', '管理员模式', '编辑别人', '删除别人', '管理员权限', '成为管理员'],
      q: '管理员模式怎么开？',
      a: '管理员的信息不能很好回答你哦，需要向管理员请教'
    },
    {
      keys: ['隐私', '泄露', '泄漏', '数据泄露', '信息泄露', '隐私安全', '数据安全', '个人信息', '私密信息', '个人信息安全', '会不会泄露'],
      q: '数据会泄露吗？隐私安全吗？',
      a: '个人数据上传至本地浏览器，公开数据上传至云数据库，你的私密信息也不会被管理员和其他同学看见。'
    },
    {
      keys: ['撤回', '删除消息', '发错了', '删消息', '删除', '长按'],
      q: '发错了怎么撤回？',
      a: '聊天群里长按自己发的消息可以删除；管理员长按任意消息可以选择撤回～ 新闻、反馈、生活分享由管理员长按撤回，撤回后其他人只会看到占位提示。'
    },
    {
      keys: ['改昵称', '修改昵称', '换头像', '匿名昵称', '匿名头像', '改名字', '换昵称'],
      q: '为什么不能改昵称头像？',
      a: '每台设备的匿名头像和昵称是系统自动分配、固定绑定这台设备的，不能自己修改哦～'
    },
    {
      keys: ['语音怎么', '语音输入', '麦克风', '说话', '怎么语音', '语音提问', '听不到', '识别不了', '语音用不了', '语音', '录音'],
      q: '怎么用语音提问？',
      a: '点输入框左边的麦克风，允许麦克风权限后直接说话，识别完成会自动发送～ 推荐用 Chrome 或 Edge；如果浏览器不支持或识别失败，直接打字问我就可以啦。'
    },
    {
      keys: ['简历', '简历制作', '做简历', '写简历', '简历模板', '生成简历', '简历导出', '导出word', '简历图片', '简历怎么', '个人简历'],
      q: '简历制作怎么用？',
      a: '「简历制作」有两种模板（藏青经典·单栏、深蓝侧栏·双栏），基本信息、教育背景、专业技能、项目/实习经历、校园经历、荣誉奖项、自我评价都是选填，还能上传证件照显示在右上角～ 填完点「生成简历」得到 A4 简历图片（手机长按保存、电脑下载 PNG），点「导出 Word（可编辑）」还能拿到 .docx 文件继续修改。内容只保存在这台设备的浏览器里，不上传云端，换设备前先导出备份哦。'
    },
    {
      keys: ['贺卡', '写贺卡', '做贺卡', '电子贺卡', '祝福卡', '贺卡模板', '生成贺卡', '贺卡怎么', '贺卡保存', '发贺卡'],
      q: '写贺卡怎么用？',
      a: '「写贺卡」先选送给谁（亲人、同学、老师、朋友、闺蜜、兄弟、情人），会自动推荐合适的模板；模板共 15 款（图片同款 9 款 + 更多风格 6 款）。再填称呼、署名和祝福语（120 字以内，可点「换一句祝福语」参考），点「一键生成贺卡」得到 1800 × 2400 高清图：手机长按保存或转发，电脑点「下载图片 PNG」。称呼和草稿只保存在当前浏览器，不会上传云端，也不进备份～'
    },
    {
      keys: ['证件照', '一寸', '二寸', '换底色', '证件照底色', '蓝底', '红底', '白底', '抠图', '证件照尺寸', '证件照怎么', '照相馆'],
      q: '证件照怎么换底色？',
      a: '「证件照」点「选择照片」（也可以拖进去或直接 Ctrl / ⌘ + V 粘贴），支持 JPG / PNG / WebP、不超过 25MB；本机自动抠图后可以换标准蓝底、红底、白底，选一寸（25 × 35 mm，590 × 826）或二寸（35 × 49 mm，826 × 1158），还能拖动、缩放人物并用「擦除 / 恢复」画笔修补边缘，点「一键生成证件照」后长按保存或下载 PNG。照片全程只在本机浏览器处理，不上传，也不保存～'
    },
    {
      keys: ['视频', '发视频', '上传视频', '长视频', '看视频', '播放视频', '视频怎么', '添加视频', '视频打不开', '视频上传'],
      q: '怎么发布视频？',
      a: '发新闻、竞赛、学习资料、反馈、优势、生活分享时都能点「添加视频」，聊天和私聊里点「🎬 视频」也能发：5MB 以内的 MP4 / WebM 直接随内容保存，不用登录就能播放；更长更大的视频（如手机里 10～20 分钟的长视频，单个最大 2GB）登录后会原画质上传到云存储，其他同学登录后点封面就能在线播放～ 离线 / 本机模式下会自动压缩成 720P（75 秒以内）。'
    },
    {
      keys: ['登录', '注册', '账号登录', '怎么登录', 'workbuddy', '邮箱验证码', '验证码', '登录失败', '退出登录', '登录账号', '登录不上'],
      q: '怎么登录账号？',
      a: '页面右上角的「登录 / 注册」支持 WorkBuddy 账号登录或邮箱验证码登录：填邮箱 → 点「获取验证码」→ 把邮箱收到的数字验证码填进来 → 登录。登录主要用来上传和播放长视频；看新闻、聊天、查资料这些日常功能不登录也能用～ 想换账号或退出，在同一位置点「退出登录」就行。'
    },
    {
      keys: ['访问人数', '访客', '浏览人数', '本期访问', '本站访问', '访问量', '多少人访问', '每6天', '人数统计', '访问统计'],
      q: '访问人数怎么统计的？',
      a: '页脚旁的「本站访问人数」是累计打开过页面的设备数，「本期访问人数」以 6 天为一期、每期从 0 重新累计（下面会显示本期第几天）。同一台设备只计一次，只统计次数、不记录你是谁～ 数字是联网实时统计的，网络不好时可能显示上一次的结果。'
    },
    {
      keys: ['节日', '节日祝福', '节日浮窗', '烟花', '跨年', '新年', '元旦', '除夕', '春节', '中秋', '端午', '生日', '蛋糕雨', '吹蜡烛', '许愿', '彩蛋'],
      q: '节日有哪些彩蛋？',
      a: '每逢节日进入页面会弹出节日祝福浮窗，点右上角关闭就好～ 特殊日子还有彩蛋：2026-12-29 是 20 岁生日专题（蛋糕雨 + 蛋糕浮窗吹蜡烛许愿）；2026-12-31 跨年夜和 2027-01-01 元旦有 2026 → 2027 翻年动画和全屏烟花；2027-02-05、02-06 除夕春节全站会变成红色主题并放烟花。这些都只是氛围彩蛋，不影响正常使用～'
    },
    {
      keys: ['小钱钱', '小翎翎', '吉祥物', '点我聊聊天', '首页吉祥物', '首页小人', '公仔', '玩偶', '首页两只', '小码同学'],
      q: '首页的吉祥物是什么？',
      a: '入口页首屏有两只班级吉祥物「小钱钱」和「小翎翎」，点它们会冒出一句问候或语录，还会喷纸屑、放小烟花；多戳几下能看到不同的话哦～「班级新闻」的整页背景里还有吉祥物「小码同学」！'
    },
    {
      keys: ['分享链接', '分享给同学', '分享码', 'sharecode', '发给同学', '邀请同学', '链接怎么', '复制链接', '链接发给', '怎么分享'],
      q: '怎么把链接分享给同学？',
      a: '把班级的分享链接（带 sharecode 的那串网址）发给同学，对方用浏览器打开后点「加入班级」就能进入同一个班级空间，看到大家发的新闻、聊天和学习资料啦～ 微信里打开时，建议点右上角「···」→「在浏览器打开」体验更完整。'
    },
    {
      keys: ['浏览器', 'chrome', 'edge', 'safari', '兼容', '用什么打开', '电脑打开', '手机打开', '卡顿', '白屏', '打不开网页'],
      q: '用什么浏览器打开最好？',
      a: '推荐用电脑或手机上的 Chrome / Edge 浏览器打开，预览、下载、语音输入、视频播放都最顺畅；微信内置浏览器对文件保存限制较多，点右上角「···」→「在浏览器打开」即可～ 如果页面卡住或显示旧内容，刷新一下通常就好了。'
    },
    {
      keys: ['你是谁', '你叫什么', '自我介绍', '什么羊', '三羊开泰', '开泰', '小羊', '羊'],
      q: '你是谁呀？',
      a: '我是四班的喜庆小羊「开泰」🐑 耳朵上挂着两串小鞭炮，手里的「三羊开泰」牌子还会抛起来再接住～ 有班务系统的问题都可以问我！'
    },
    {
      keys: ['你能做什么', '你会什么', '能干嘛', '怎么用你', '帮助', '能帮我', '你可以做什么'],
      q: '你能做什么？',
      a: '我可以告诉你新闻、竞赛、聊天私聊、学习资料、反馈、优势展示、生活分享、日历提醒、简历制作、写贺卡、证件照、数据备份、账号登录和视频发布怎么用～ 也能回答 30 条大学成长问题（寒假安排、迷茫、考研、竞赛、实习…），还会表演 12 个动作：跳舞、写福字、堆雪人、踢球、闪身步、放烟花、拜年、转圈圈、敬礼、挥手、亲吻、比心，直接说「敬个礼」「比个心」或者点面板里的按钮就行！'
    },
    {
      keys: ['这是哪个班', '哪个学校', '四班', '25计科', '班级介绍', '这是哪里'],
      q: '这是哪个班的系统？',
      a: '这里是长沙工业学院 25 级计算机科学与技术四班（25计科四班）的班务管理平台，有班级新闻、聊天群、学习资料、日历提醒等好多功能～'
    },
    {
      keys: ['你好', '您好', '嗨', '哈喽', 'hello', 'hi', '在吗', '在不在', '早上好', '晚上好'],
      q: '你好呀',
      a: '嗨～我是四班的喜庆小羊「开泰」，很高兴见到你！想了解班级系统怎么用，还是遇到什么问题啦？'
    },
    {
      keys: ['谢谢', '感谢', '多谢', '麻烦了', '太好了'],
      q: '谢谢你',
      a: '不客气呀～能帮到你就好！还有班级上的问题随时来找我哦 🐑'
    },
    {
      keys: ['再见', '拜拜', '走了', '下次聊', '晚安'],
      q: '下次见',
      a: '好的，下次见～ 记得常来四班班务系统看看班级新鲜事呀！'
    }
  ];

  const FALLBACK = '这个问题我还没学会呢～ 你可以换个说法问我，比如：怎么发布班级新闻、怎么私聊同学、日历提醒怎么用、文件最大能传多大、简历怎么做、证件照怎么换底色、数据怎么备份；也可以问「寒假怎么安排」「大学很迷茫怎么办」「怎么准备竞赛」；或者找班委帮忙看看～';

  const QA_ALL = QA.concat(KB_ITEMS);

  /* ---------- 快捷提问：原班务问答的提问语（可左右滑动查看）+ 外部知识库补充 ---------- */
  const CHIPS = QA.map(function (it) { return it.q; }).filter(Boolean).concat(KB && Array.isArray(KB.chips) ? KB.chips : []);

  /* ---------- 问答匹配 ---------- */
  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\s\u3000，。！？、,.!?~～…：:；;'"“”‘’（）()【】\[\]《》<>〈〉·\-—_/\\|]/g, '');
  }

  function answerFor(raw) {
    const n = normalize(raw);
    if (!n) return FALLBACK;
    let best = null;
    let bestScore = 0;
    for (let i = 0; i < QA_ALL.length; i++) {
      const item = QA_ALL[i];
      let score = 0;
      let hit = false;
      const keys = (item.keys || []).concat(item.q ? [item.q] : []);
      for (let j = 0; j < keys.length; j++) {
        const k = normalize(keys[j]);
        if (!k) continue;
        if (n === k) {
          score += k.length * 4 + 6;
          hit = true;
        } else if (n.indexOf(k) !== -1) {
          score += k.length * 2 + (k.length >= 3 ? 2 : 0);
          hit = true;
        }
      }
      if (hit && score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    return best ? best.a : FALLBACK;
  }

  /* ---------- 消息气泡 ---------- */
  function scrollToBottom() {
    requestAnimationFrame(function () {
      bodyEl.scrollTop = bodyEl.scrollHeight;
    });
  }

  function addMessage(role, text) {
    const msg = document.createElement('div');
    msg.className = 'qa-msg ' + (role === 'me' ? 'qa-msg--me' : 'qa-msg--bot');
    if (role !== 'me') {
      const avatar = document.createElement('span');
      avatar.className = 'qa-msg__avatar';
      avatar.setAttribute('aria-hidden', 'true');
      const img = document.createElement('img');
      img.src = AVATAR_SRC;
      img.alt = '';
      img.draggable = false;
      avatar.appendChild(img);
      msg.appendChild(avatar);
    }
    const bubble = document.createElement('div');
    bubble.className = 'qa-msg__bubble';
    bubble.textContent = text;
    msg.appendChild(bubble);
    bodyEl.appendChild(msg);
    scrollToBottom();
    return msg;
  }

  function showTyping() {
    const msg = document.createElement('div');
    msg.className = 'qa-msg qa-msg--bot qa-msg--typing';
    msg.setAttribute('aria-label', '小羊正在思考');
    const avatar = document.createElement('span');
    avatar.className = 'qa-msg__avatar';
    avatar.setAttribute('aria-hidden', 'true');
    const img = document.createElement('img');
    img.src = AVATAR_SRC;
    img.alt = '';
    img.draggable = false;
    avatar.appendChild(img);
    const bubble = document.createElement('div');
    bubble.className = 'qa-msg__bubble';
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('span');
      dot.className = 'qa-typing-dot';
      bubble.appendChild(dot);
    }
    msg.appendChild(avatar);
    msg.appendChild(bubble);
    bodyEl.appendChild(msg);
    scrollToBottom();
    return msg;
  }

  /* ---------- 提示（优先复用站点 toast） ---------- */
  function notify(msg) {
    if (typeof window.toast === 'function') {
      try { window.toast(msg, 'error'); return; } catch (e) {}
    }
    const old = widget.querySelector('.qa-toast');
    if (old) old.remove();
    const tip = document.createElement('div');
    tip.className = 'qa-toast';
    tip.setAttribute('role', 'status');
    tip.textContent = msg;
    widget.appendChild(tip);
    setTimeout(function () { tip.remove(); }, 3200);
  }

  /* ---------- 面板开关 ---------- */
  let isOpen = false;

  function openPanel(autoFocus) {
    if (isOpen) return;
    isOpen = true;
    widget.classList.add('is-open', 'is-chatted');
    panel.hidden = false;
    updateChipsEdge();
    launcher.setAttribute('aria-expanded', 'true');
    document.body.classList.add('qa-open');
    roamPauseHome();
    scrollToBottom();
    const desktop = !window.matchMedia || window.matchMedia('(min-width: 641px)').matches;
    if (autoFocus !== false && desktop) {
      setTimeout(function () {
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      }, 80);
    }
  }

  function closePanel(returnFocus) {
    if (!isOpen) return;
    cancelVoice();
    isOpen = false;
    panel.hidden = true;
    widget.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('qa-open');
    roamResumeSoon();
    if (returnFocus) {
      try { launcher.focus({ preventScroll: true }); } catch (e) { launcher.focus(); }
    }
  }

  /* ---------- 发送问题 & 生成回答 ---------- */
  const pending = [];
  let answering = false;

  function submitQuestion(raw) {
    const q = String(raw || '').trim();
    if (!q) return;
    if (!isOpen) openPanel(false);
    widget.classList.add('is-chatted');
    if (bodyEl.querySelector('.qa-msg--welcome-placeholder')) {
      const ph = bodyEl.querySelector('.qa-msg--welcome-placeholder');
      if (ph) ph.remove();
    }
    addMessage('me', q);
    const typing = showTyping();
    pending.push({ q: q, typing: typing });
    if (!answering) processNext();
  }

  function processNext() {
    if (!pending.length) { answering = false; return; }
    answering = true;
    const job = pending[0];
    const delay = pending.length > 1 ? 360 : 560;
    setTimeout(function () {
      if (job.typing && job.typing.parentNode) job.typing.parentNode.removeChild(job.typing);
      const res = resolveAnswer(job.q);
      addMessage('bot', res.text);
      if (res.action) playAction(res.action);
      pending.shift();
      processNext();
    }, delay);
  }

  /* ---------- 表演动作：识别提示词 + 舞台动画 ---------- */
  function matchAction(raw) {
    const n = normalize(raw);
    if (!n || !ACTIONS.length) return null;
    let best = null;
    let bestScore = 0;
    for (let i = 0; i < ACTIONS.length; i++) {
      const keys = ACTIONS[i].keys || [];
      for (let j = 0; j < keys.length; j++) {
        const k = normalize(keys[j]);
        if (!k) continue;
        let s = 0;
        if (n === k) s = k.length * 4 + 6;
        else if (n.indexOf(k) !== -1) s = k.length * 2 + (k.length >= 3 ? 2 : 0);
        if (s > bestScore) { bestScore = s; best = ACTIONS[i]; }
      }
    }
    return best;
  }

  const ADMIN_FIXED = '管理员的信息不能很好回答你哦，需要向管理员请教';
  const PRIVACY_FIXED = '个人数据上传至本地浏览器，公开数据上传至云数据库，你的私密信息也不会被管理员和其他同学看见。';

  function resolveAnswer(raw) {
    const n = normalize(raw);
    // 管理员相关信息（尤其密码）一律不回答，统一引导找管理员
    if (n && /(管理员|管理密码|管理权限|管理后台|管理入口|管理页面|管理账号|管理身份|管理功能|管理按钮|密码|admin|password)/.test(n)) {
      return { text: ADMIN_FIXED, action: null };
    }
    // 隐私 / 数据安全类问题统一固定答复
    if (n && /(泄露|泄漏|隐私|数据安全|信息安全|个人数据|公开数据|私密信息|敏感信息)/.test(n)) {
      return { text: PRIVACY_FIXED, action: null };
    }
    const act = matchAction(raw);
    if (act) return { text: act.say || ('好嘞～看开泰表演「' + act.label + '」！'), action: act.id };
    if (n && ACTIONS.length && /(表演|才艺|会什么动作|会哪些动作|会做什么动作|动作列表|随便来个动作|来一个动作|来个动作|露一手)/.test(n)) {
      const list = ACTIONS.map(function (a) { return a.label; }).join('、');
      const pick = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      return { text: '开泰会的可多啦：' + list + '～ 这次先给你来一段「' + pick.label + '」！', action: pick.id };
    }
    return { text: answerFor(raw), action: null };
  }

  const SHEEP_IMG = 'assets/cs4-sheep-mascot.webp';
  function sheepHTML() {
    return '<div class="qa-sheep"><img src="' + SHEEP_IMG + '" alt="" draggable="false"></div>';
  }

  function burstSVG() {
    function ring(from, to, offset) {
      let out = '';
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI / 6) * i + offset;
        out += '<line x1="' + (60 + Math.cos(a) * from).toFixed(1) + '" y1="' + (60 + Math.sin(a) * from).toFixed(1) + '" x2="' + (60 + Math.cos(a) * to).toFixed(1) + '" y2="' + (60 + Math.sin(a) * to).toFixed(1) + '"/>';
      }
      return out;
    }
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="qa-fw__ring">' + ring(26, 54, 0) + '</g><g class="qa-fw__ring qa-fw__ring--inner">' + ring(14, 30, Math.PI / 12) + '</g><circle class="qa-fw__core" cx="60" cy="60" r="5"/></svg>';
  }

  const BALL_SVG = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="#fff" stroke="#1f2937" stroke-width="2.4"/><polygon points="22,12.5 30,18 27,27.5 17,27.5 14,18" fill="#1f2937"/><path d="M22 2.5v10M41.5 15.5l-8 2.8M35.2 38.5l-7.6-9.8M8.8 38.5l7.6-9.8M2.5 15.5l8 2.8" fill="none" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round"/></svg>';

  /* 小羊的白手套（敬礼 / 挥手 / 比心共用） */
  const GLOVE_SVG = '<svg viewBox="0 0 46 40" aria-hidden="true"><rect x="12" y="27" width="22" height="12" rx="6" fill="#c91c26"/><path d="M8 20c0-8 6-14 15-14 10 0 17 6 17 15 0 7-6 11-15 11h-4c-7 0-13-4-13-12z" fill="#fff8ee" stroke="#e6b98f" stroke-width="2.2"/><path d="M15 12v9M22 10v11M29 11v10" stroke="#ecd3b5" stroke-width="2" stroke-linecap="round"/></svg>';
  const HEART_SVG = '<svg viewBox="0 0 64 58" aria-hidden="true"><path d="M32 54C12 40 3 28 5 16 7 6 20 4 32 16 44 4 57 6 59 16c2 12-7 24-27 38z" fill="#ff4d6d"/><path d="M18 15c-4 1-6 5-6 9" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';

  const ACT_HTML = {
    dance: function () {
      return '<div class="qa-fx qa-fx--dance">'
        + '<span class="qa-dance__disco" aria-hidden="true"></span>'
        + '<span class="qa-dance__halo qa-dance__halo--a" aria-hidden="true"></span>'
        + '<span class="qa-dance__halo qa-dance__halo--b" aria-hidden="true"></span>'
        + '<span class="qa-note qa-note--1">♪</span><span class="qa-note qa-note--2">♫</span><span class="qa-note qa-note--3">♬</span><span class="qa-note qa-note--4">♪</span><span class="qa-note qa-note--5">♫</span>'
        + sheepHTML()
        + '<span class="qa-bubble qa-bubble--tl">看开泰跳一段～</span>'
        + '</div>';
    },
    fu: function () {
      return '<div class="qa-fx qa-fx--fu">'
        + '<span class="qa-fu__lantern" aria-hidden="true"></span>'
        + '<span class="qa-fu__lantern qa-fu__lantern--b" aria-hidden="true"></span>'
        + '<div class="qa-fu__paper" aria-hidden="true">'
          + '<div class="qa-fu__grid"></div>'
          + '<div class="qa-fu__glyph">福</div>'
          + '<span class="qa-fu__shine"></span>'
          + '<span class="qa-fu__stamp">开泰</span>'
          + '<div class="qa-fu__brush"><svg viewBox="0 0 24 84"><rect x="9" y="2" width="6" height="40" rx="3" fill="#8a5a2b"/><rect x="8" y="40" width="8" height="9" rx="2" fill="#e8c25b"/><path d="M8 49h8c0 12-3 22-4 31-1-9-4-19-4-31z" fill="#1c1210"/></svg></div>'
        + '</div>'
        + sheepHTML()
        + '<span class="qa-bubble qa-bubble--tl">写个大大的福字！</span>'
        + '</div>';
    },
    snowman: function () {
      let snow = '';
      for (let i = 1; i <= 8; i++) snow += '<span class="qa-snow qa-snow--' + i + '"></span>';
      return '<div class="qa-fx qa-fx--snow">' + snow
        + '<div class="qa-snowman" aria-hidden="true">'
          + '<span class="qa-sm__roll"></span>'
          + '<span class="qa-sm__arm qa-sm__arm--l"></span><span class="qa-sm__arm qa-sm__arm--r"></span>'
          + '<span class="qa-sm__base"></span>'
          + '<span class="qa-sm__mid"></span>'
          + '<i class="qa-sm__btn qa-sm__btn--1"></i><i class="qa-sm__btn qa-sm__btn--2"></i>'
          + '<span class="qa-sm__head">'
            + '<i class="qa-sm__eye qa-sm__eye--l"></i><i class="qa-sm__eye qa-sm__eye--r"></i>'
            + '<span class="qa-sm__nose"></span>'
            + '<span class="qa-sm__scarf"></span>'
            + '<span class="qa-sm__hat"></span>'
          + '</span>'
        + '</div>'
        + sheepHTML()
        + '<span class="qa-bubble qa-bubble--tl">堆个胖雪人～</span>'
        + '</div>';
    },
    ball: function () {
      return '<div class="qa-fx qa-fx--ball">'
        + '<div class="qa-goal" aria-hidden="true"><svg viewBox="0 0 84 84"><path d="M6 14 L78 22 L74 74 M6 14 L8 78 L74 74" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 34h66M8 52h64M26 16l-2 64M46 18l-2 64M64 20l-2 60" fill="none" stroke="rgba(255,255,255,.68)" stroke-width="1.4"/></svg><span class="qa-goal__txt">好球！</span></div>'
        + sheepHTML()
        + '<div class="qa-ball" aria-hidden="true">' + BALL_SVG + '</div>'
        + '<span class="qa-bubble qa-bubble--tl">看我一脚射门！</span>'
        + '</div>';
    },
    dash: function () {
      let lines = '';
      for (let i = 1; i <= 6; i++) lines += '<span class="qa-dash__line qa-dash__line--' + i + '"></span>';
      return '<div class="qa-fx qa-fx--dash">' + lines
        + '<img class="qa-ghost qa-ghost--l1" src="' + SHEEP_IMG + '" alt="" draggable="false">'
        + '<img class="qa-ghost qa-ghost--r1" src="' + SHEEP_IMG + '" alt="" draggable="false">'
        + '<img class="qa-ghost qa-ghost--l2" src="' + SHEEP_IMG + '" alt="" draggable="false">'
        + '<img class="qa-ghost qa-ghost--r2" src="' + SHEEP_IMG + '" alt="" draggable="false">'
        + '<span class="qa-puff qa-puff--1" aria-hidden="true"></span><span class="qa-puff qa-puff--2" aria-hidden="true"></span><span class="qa-puff qa-puff--3" aria-hidden="true"></span><span class="qa-puff qa-puff--4" aria-hidden="true"></span>'
        + sheepHTML()
        + '<span class="qa-dash__tag qa-dash__tag--1">嗖！</span><span class="qa-dash__tag qa-dash__tag--2">闪！</span><span class="qa-dash__tag qa-dash__tag--3">嗖！</span>'
        + '<span class="qa-bubble qa-bubble--tl">看我的闪身步！</span>'
        + '</div>';
    },
    fireworks: function () {
      let stars = '';
      for (let i = 1; i <= 7; i++) stars += '<span class="qa-fw__star qa-fw__star--' + i + '"></span>';
      return '<div class="qa-fx qa-fx--fw">' + stars
        + '<div class="qa-fw__burst qa-fw__burst--1" aria-hidden="true">' + burstSVG() + '</div>'
        + '<div class="qa-fw__burst qa-fw__burst--2" aria-hidden="true">' + burstSVG() + '</div>'
        + '<div class="qa-fw__burst qa-fw__burst--3" aria-hidden="true">' + burstSVG() + '</div>'
        + '<span class="qa-fw__shout">砰！</span>'
        + sheepHTML()
        + '<span class="qa-bubble qa-bubble--tl">放烟花啦～</span>'
        + '</div>';
    },
    newyear: function () {
      return '<div class="qa-fx qa-fx--ny">'
        + '<span class="qa-ny__lantern qa-ny__lantern--l" aria-hidden="true"></span><span class="qa-ny__lantern qa-ny__lantern--r" aria-hidden="true"></span>'
        + '<span class="qa-ny__coin qa-ny__coin--1" aria-hidden="true">¥</span><span class="qa-ny__coin qa-ny__coin--2" aria-hidden="true">¥</span><span class="qa-ny__coin qa-ny__coin--3" aria-hidden="true">¥</span><span class="qa-ny__coin qa-ny__coin--4" aria-hidden="true">¥</span>'
        + sheepHTML()
        + '<div class="qa-ny__env" aria-hidden="true"><span>福</span></div>'
        + '<span class="qa-bubble qa-bubble--tl">恭喜发财，新年快乐！</span>'
        + '</div>';
    },
    spin: function () {
      let stars = '';
      for (let i = 1; i <= 4; i++) stars += '<span class="qa-spin__star qa-spin__star--' + i + '">★</span>';
      return '<div class="qa-fx qa-fx--spin">'
        + '<span class="qa-spin__ring" aria-hidden="true"></span>'
        + stars
        + sheepHTML()
        + '<span class="qa-bubble qa-bubble--tl">转圈圈～</span>'
        + '</div>';
    },
    salute: function () {
      return '<div class="qa-fx qa-fx--salute">'
        + '<span class="qa-sl__star qa-sl__star--1">★</span><span class="qa-sl__star qa-sl__star--2">★</span><span class="qa-sl__star qa-sl__star--3">★</span>'
        + sheepHTML()
        + '<span class="qa-sl__cap" aria-hidden="true"><svg viewBox="0 0 60 30"><path d="M6 22C10 8 20 3 30 3s20 5 24 19c-8 2-16 3-24 3s-16-1-24-3z" fill="#3f6b4a"/><path d="M2 22h56c1 3-1 6-5 6H7c-4 0-6-3-5-6z" fill="#2c4d35"/><path d="M30 8l2.6 5.4 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.2 6-.8z" fill="#ffd35c"/></svg></span>'
        + '<span class="qa-sl__hand" aria-hidden="true">' + GLOVE_SVG + '</span>'
        + '<span class="qa-sl__flash qa-sl__flash--1" aria-hidden="true"></span><span class="qa-sl__flash qa-sl__flash--2" aria-hidden="true"></span>'
        + '<span class="qa-sl__tag">敬礼！</span>'
        + '<span class="qa-bubble qa-bubble--tr">立正——敬礼！</span>'
        + '</div>';
    },
    wave: function () {
      return '<div class="qa-fx qa-fx--wave">'
        + '<span class="qa-cloud qa-cloud--1" aria-hidden="true"></span><span class="qa-cloud qa-cloud--2" aria-hidden="true"></span>'
        + '<div class="qa-sheep">' + '<img src="' + SHEEP_IMG + '" alt="" draggable="false">' + '<span class="qa-blush qa-blush--l" aria-hidden="true"></span><span class="qa-blush qa-blush--r" aria-hidden="true"></span>' + '</div>'
        + '<div class="qa-wave__hand" aria-hidden="true">' + GLOVE_SVG + '</div>'
        + '<svg class="qa-wave__arc qa-wave__arc--1" viewBox="0 0 30 40" aria-hidden="true"><path d="M6 6c9 6 9 22 0 28" fill="none" stroke="#ff9a6b" stroke-width="3.4" stroke-linecap="round"/></svg>'
        + '<svg class="qa-wave__arc qa-wave__arc--2" viewBox="0 0 30 40" aria-hidden="true"><path d="M6 6c9 6 9 22 0 28" fill="none" stroke="#ff9a6b" stroke-width="3.4" stroke-linecap="round"/></svg>'
        + '<span class="qa-bubble qa-bubble--tl">嗨～开泰挥挥手！</span>'
        + '</div>';
    },
    kiss: function () {
      const hearts = [[1, '-12px', '-62px', '15deg'], [2, '8px', '-74px', '-12deg'], [3, '22px', '-56px', '18deg'], [4, '34px', '-80px', '-8deg'], [5, '46px', '-50px', '12deg']];
      let hs = '';
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        hs += '<span class="qa-kiss__heart qa-kiss__heart--' + h[0] + '" style="--tx:' + h[1] + ';--ty:' + h[2] + ';--rot:' + h[3] + '">♥</span>';
      }
      return '<div class="qa-fx qa-fx--kiss">'
        + '<span class="qa-bokeh qa-bokeh--1" aria-hidden="true"></span><span class="qa-bokeh qa-bokeh--2" aria-hidden="true"></span><span class="qa-bokeh qa-bokeh--3" aria-hidden="true"></span><span class="qa-bokeh qa-bokeh--4" aria-hidden="true"></span>'
        + '<div class="qa-sheep">' + '<img src="' + SHEEP_IMG + '" alt="" draggable="false">' + '<span class="qa-blush qa-blush--l" aria-hidden="true"></span><span class="qa-blush qa-blush--r" aria-hidden="true"></span>' + '</div>'
        + '<div class="qa-kiss__lip" aria-hidden="true"><svg viewBox="0 0 40 32"><path d="M20 6C14 6 8 9 4 14c4 5 9 9 16 11 7-2 12-6 16-11-4-5-10-8-16-8z" fill="#ff3f6c"/><path d="M6 14.6h28" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/></svg></div>'
        + hs
        + '<span class="qa-bubble qa-bubble--tl">Mua～送你一个飞吻！</span>'
        + '</div>';
    },
    heart: function () {
      return '<div class="qa-fx qa-fx--heart">'
        + '<span class="qa-heart__ring qa-heart__ring--a" aria-hidden="true"></span><span class="qa-heart__ring qa-heart__ring--b" aria-hidden="true"></span>'
        + '<div class="qa-sheep">' + '<img src="' + SHEEP_IMG + '" alt="" draggable="false">' + '<span class="qa-blush qa-blush--l" aria-hidden="true"></span><span class="qa-blush qa-blush--r" aria-hidden="true"></span>' + '</div>'
        + '<div class="qa-heart__make" aria-hidden="true">'
          + '<span class="qa-heart__glove qa-heart__glove--l">' + GLOVE_SVG + '</span>'
          + '<span class="qa-heart__big">' + HEART_SVG + '</span>'
          + '<span class="qa-heart__glove qa-heart__glove--r">' + GLOVE_SVG + '</span>'
        + '</div>'
        + '<span class="qa-heart__spark qa-heart__spark--1">✦</span><span class="qa-heart__spark qa-heart__spark--2">✦</span><span class="qa-heart__spark qa-heart__spark--3">✦</span><span class="qa-heart__spark qa-heart__spark--4">♥</span>'
        + '<span class="qa-bubble qa-bubble--tl">比心～爱你们哟！</span>'
        + '</div>';
    }
  };

  const ACT_META = {
    dance: { dur: 4300, title: '跳舞中' },
    fu: { dur: 4700, title: '写福字' },
    snowman: { dur: 5400, title: '堆雪人' },
    ball: { dur: 3400, title: '踢球' },
    dash: { dur: 3000, title: '闪身步' },
    fireworks: { dur: 4000, title: '放烟花' },
    newyear: { dur: 3700, title: '拜年中' },
    spin: { dur: 3300, title: '转圈圈' },
    salute: { dur: 3400, title: '敬礼' },
    wave: { dur: 3200, title: '挥手' },
    kiss: { dur: 3500, title: '亲吻' },
    heart: { dur: 3400, title: '比心' }
  };

  let stageTimer = 0;
  function hideStage() {
    if (stageTimer) { clearTimeout(stageTimer); stageTimer = 0; }
    if (!stage) return;
    stage.hidden = true;
    stage.classList.remove('is-on');
    if (stageScene) {
      stageScene.innerHTML = '';
      stageScene.removeAttribute('data-act');
    }
    widget.classList.remove('is-acting');
  }

  function playAction(id) {
    if (!stage || !stageScene) return;
    let act = null;
    for (let i = 0; i < ACTIONS.length; i++) {
      if (ACTIONS[i].id === id) { act = ACTIONS[i]; break; }
    }
    const meta = ACT_META[id] || { dur: 3600, title: '表演中' };
    const emoji = act ? (act.emoji || '✨') : '🐑';
    const label = act ? act.label : '表演';
    if (stageTimer) { clearTimeout(stageTimer); stageTimer = 0; }
    if (stageTitle) stageTitle.textContent = '开泰 · ' + (meta.title || (label + '中'));
    if (reduceMotion || !ACT_HTML[id]) {
      stageScene.removeAttribute('data-act');
      stageScene.innerHTML = '<div class="qa-stage__still"><span class="qa-stage__emoji" aria-hidden="true">' + emoji + '</span><p class="qa-stage__cap">' + label + '～（已开启“减少动态效果”，开泰就摆个造型啦）</p></div>';
    } else {
      stageScene.setAttribute('data-act', id);
      stageScene.innerHTML = ACT_HTML[id]();
    }
    stage.hidden = false;
    stage.classList.remove('is-on');
    void stage.offsetWidth; /* 重新触发入场动画 */
    stage.classList.add('is-on');
    widget.classList.add('is-acting');
    stageTimer = setTimeout(hideStage, reduceMotion ? 3200 : meta.dur);
  }

  /* ---------- 面板里的动作菜单 / 快捷问题 ---------- */
  function buildDeck() {
    if (!bodyEl) return;
    const old = bodyEl.querySelector('.qa-deck');
    if (old) old.remove();
    if (!ACTIONS.length && !QUICK.length) return;
    const deck = document.createElement('div');
    deck.className = 'qa-deck';

    if (ACTIONS.length) {
      const head = document.createElement('p');
      head.className = 'qa-deck__title';
      head.innerHTML = '<span>🎭 点一下，开泰就表演</span><span class="qa-deck__hint">也可以打字说「跳个舞」</span>';
      deck.appendChild(head);
      const grid = document.createElement('div');
      grid.className = 'qa-deck__acts';
      ACTIONS.forEach(function (a) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'qa-act';
        b.setAttribute('data-action', a.id);
        b.title = '让开泰表演：' + a.label;
        b.innerHTML = '<span class="qa-act__emoji" aria-hidden="true">' + (a.emoji || '✨') + '</span><span class="qa-act__label">' + a.label + '</span>';
        b.addEventListener('click', function () {
          submitQuestion(a.prompt || a.label);
          input.value = '';
          if (window.matchMedia && window.matchMedia('(min-width: 641px)').matches) {
            try { input.focus({ preventScroll: true }); } catch (e) {}
          }
        });
        grid.appendChild(b);
      });
      deck.appendChild(grid);
    }

    /* 大学成长问答目录：8 个分组、30 条问题全部摆在面板里，点一下就提问 */
    const KB_RAW = KB && Array.isArray(KB.items) ? KB.items : [];
    const TOPICS = KB && Array.isArray(KB.topics) ? KB.topics : [];
    if (KB_RAW.length && TOPICS.length) {
      const wraps = document.createElement('div');
      wraps.className = 'qa-deck__grids';
      const sub = document.createElement('p');
      sub.className = 'qa-deck__title qa-deck__title--sub';
      sub.innerHTML = '<span>📚 大学成长问答 · 点一下我就答</span><span class="qa-deck__hint">共 ' + KB_RAW.length + ' 问</span>';
      wraps.appendChild(sub);
      const list = document.createElement('div');
      list.className = 'qa-kb';
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', '大学成长问答目录');
      TOPICS.forEach(function (tp) {
        const group = KB_RAW.filter(function (it) { return it.topic === tp.id; });
        if (!group.length) return;
        const head = document.createElement('p');
        head.className = 'qa-kb__topic';
        head.textContent = (tp.emoji || '•') + ' ' + (tp.label || tp.id);
        list.appendChild(head);
        const box = document.createElement('div');
        box.className = 'qa-kb__qs';
        group.forEach(function (it) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'qa-kb__q';
          b.title = '点一下，问开泰：' + it.q;
          b.textContent = it.q;
          b.addEventListener('click', function () {
            submitQuestion(it.q);
            input.value = '';
            if (window.matchMedia && window.matchMedia('(min-width: 641px)').matches) {
              try { input.focus({ preventScroll: true }); } catch (e) {}
            }
          });
          box.appendChild(b);
        });
        list.appendChild(box);
      });
      wraps.appendChild(list);
      deck.appendChild(wraps);
      const fold = document.createElement('button');
      fold.type = 'button';
      fold.className = 'qa-deck__fold';
      fold.textContent = '收起问答目录 ▴';
      fold.setAttribute('aria-expanded', 'true');
      fold.addEventListener('click', function () {
        const folded = deck.classList.toggle('is-folded');
        fold.textContent = folded ? '展开问答目录 ▾（' + KB_RAW.length + ' 问）' : '收起问答目录 ▴';
        fold.setAttribute('aria-expanded', folded ? 'false' : 'true');
        if (!folded) scrollToBottom();
      });
      deck.appendChild(fold);
    } else if (QUICK.length) {
      const wraps = document.createElement('div');
      wraps.className = 'qa-deck__grids';
      const sub = document.createElement('p');
      sub.className = 'qa-deck__title qa-deck__title--sub';
      sub.innerHTML = '<span>💡 大学成长问答 · 点一下我就答</span>';
      wraps.appendChild(sub);
      const asks = document.createElement('div');
      asks.className = 'qa-deck__asks';
      QUICK.forEach(function (q) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'qa-ask';
        b.title = q.prompt;
        b.innerHTML = '<span class="qa-ask__emoji" aria-hidden="true">' + (q.emoji || '💬') + '</span><span class="qa-ask__label">' + q.label + '</span>';
        b.addEventListener('click', function () {
          submitQuestion(q.prompt || q.label);
          input.value = '';
          if (window.matchMedia && window.matchMedia('(min-width: 641px)').matches) {
            try { input.focus({ preventScroll: true }); } catch (e) {}
          }
        });
        asks.appendChild(b);
      });
      wraps.appendChild(asks);
      deck.appendChild(wraps);
    }
    bodyEl.appendChild(deck);
  }

  /* ---------- 语音输入 ---------- */
  let recog = null;
  let listening = false;
  let voiceBase = '';
  let voiceFinal = '';
  let voiceHadError = false;
  let voiceManualStop = false;

  function getSR() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function setVoiceUi(on) {
    listening = !!on;
    widget.classList.toggle('is-listening', listening);
    micBtn.classList.toggle('is-listening', listening);
    micBtn.setAttribute('aria-pressed', listening ? 'true' : 'false');
    micBtn.setAttribute('aria-label', listening ? '点击停止语音输入' : '语音输入');
    micBtn.title = listening ? '点一下停止聆听' : '点一下开始说话';
    if (statusText) statusText.textContent = listening ? STATUS_LISTEN : STATUS_IDLE;
    input.placeholder = listening ? PLACEHOLDER_LISTEN : PLACEHOLDER_IDLE;
  }

  function cancelVoice() {
    voiceManualStop = true;
    if (recog) {
      const r = recog;
      recog = null;
      try { r.abort ? r.abort() : r.stop(); } catch (e) {}
    }
    if (listening) setVoiceUi(false);
  }

  function startVoice() {
    const SR = getSR();
    if (!SR) {
      notify('当前浏览器不支持语音输入，直接用打字问我吧～');
      return;
    }
    if (window.isSecureContext === false) {
      notify('语音输入需要在 https 页面使用，直接打字也可以哦～');
      return;
    }
    if (listening || recog) return;

    let r;
    try {
      r = new SR();
    } catch (e) {
      notify('语音输入暂时不可用，直接打字问我也可以～');
      return;
    }
    recog = r;
    voiceBase = input.value.trim();
    voiceFinal = '';
    voiceHadError = false;
    voiceManualStop = false;

    try {
      r.lang = 'zh-CN';
      r.interimResults = true;
      r.continuous = false;
      r.maxAlternatives = 1;
    } catch (e) {}

    r.onstart = function () {
      if (recog === r) setVoiceUi(true);
    };

    r.onresult = function (e) {
      if (recog !== r) return;
      let interim = '';
      try {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (!res) continue;
          const txt = res[0] && res[0].transcript ? res[0].transcript : '';
          if (res.isFinal) voiceFinal += txt;
          else interim += txt;
        }
      } catch (err) {}
      const tail = (voiceFinal + interim).replace(/\s+/g, ' ').trim();
      const next = voiceBase ? (tail ? voiceBase + ' ' + tail : voiceBase) : tail;
      input.value = next;
    };

    r.onerror = function (e) {
      if (recog !== r) return;
      const code = e && e.error ? e.error : 'error';
      if (code === 'aborted') return;
      voiceHadError = true;
      let msg = '语音识别出了点问题，请再试一次或直接打字～';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        msg = '没有麦克风权限，请在浏览器里允许使用麦克风后再试～';
      } else if (code === 'no-speech') {
        msg = '没有听到声音，再点一下麦克风说一次吧～';
      } else if (code === 'audio-capture') {
        msg = '没有检测到麦克风，请检查设备后再试～';
      } else if (code === 'network') {
        msg = '语音识别需要联网，请检查网络或直接打字～';
      } else if (code === 'language-not-supported') {
        msg = '当前浏览器暂时不支持中文语音识别，直接打字问我吧～';
      }
      notify(msg);
    };

    r.onend = function () {
      if (recog !== r) return;
      recog = null;
      const hadError = voiceHadError;
      const wasManual = voiceManualStop;
      const draft = input.value.trim();
      const usable = !hadError && draft && draft !== voiceBase;
      if (hadError) input.value = voiceBase;
      setVoiceUi(false);
      if (usable) {
        input.value = '';
        submitQuestion(draft);
      } else if (!hadError && !wasManual) {
        notify('没有听清，再点麦克风试一次，或者直接打字问我～');
      }
    };

    setVoiceUi(true);
    try {
      r.start();
    } catch (err) {
      recog = null;
      voiceHadError = true;
      input.value = voiceBase;
      setVoiceUi(false);
      notify('语音输入启动失败，直接打字问我吧～');
    }
  }

  function toggleVoice() {
    if (listening || recog) {
      voiceManualStop = true;
      if (recog) {
        try { recog.stop(); } catch (e) {
          recog = null;
          setVoiceUi(false);
        }
      } else {
        setVoiceUi(false);
      }
    } else {
      startVoice();
    }
  }

  /* ---------- 初始化界面 ---------- */
  function initChips() {
    if (!chipsEl) return;
    const frag = document.createDocumentFragment();
    CHIPS.forEach(function (q) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'qa-chip';
      b.textContent = q;
      b.addEventListener('click', function () {
        submitQuestion(q);
        input.value = '';
        if (window.matchMedia && window.matchMedia('(min-width: 641px)').matches) {
          try { input.focus({ preventScroll: true }); } catch (e) {}
        }
      });
      frag.appendChild(b);
    });
    chipsEl.appendChild(frag);
  }

  /* ---------- 快捷提问条：鼠标拖动 / 滚轮左右滑 / 两端渐隐 ---------- */
  function updateChipsEdge() {
    if (!chipsEl) return;
    const max = chipsEl.scrollWidth - chipsEl.clientWidth;
    chipsEl.classList.toggle('is-draggable', max > 2);
    chipsEl.classList.toggle('has-left', chipsEl.scrollLeft > 2);
    chipsEl.classList.toggle('has-right', max - chipsEl.scrollLeft > 2);
  }

  function initChipsScroll() {
    if (!chipsEl) return;
    let down = false;
    let moved = false;
    let justDragged = false;
    let startX = 0;
    let startScroll = 0;
    let pointerId = null;

    chipsEl.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return; // 触屏交给浏览器原生惯性滑动
      if (e.button !== undefined && e.button !== 0) return;
      if (chipsEl.scrollWidth <= chipsEl.clientWidth + 2) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startScroll = chipsEl.scrollLeft;
      pointerId = e.pointerId;
      /* 这里不能立刻 setPointerCapture：捕获后 pointerup / click 会被改派到容器，
         按钮自身的 click 就不会触发，点提示词会“无响应”。等真的拖动超过阈值再捕获。 */
    });
    chipsEl.addEventListener('pointermove', function (e) {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 4) return;
      if (!moved) {
        moved = true;
        try { chipsEl.setPointerCapture(pointerId); } catch (err) {}
      }
      chipsEl.classList.add('is-dragging');
      chipsEl.scrollLeft = startScroll - dx;
      e.preventDefault();
    });
    function endDrag() {
      if (!down) return;
      down = false;
      chipsEl.classList.remove('is-dragging');
      if (pointerId !== null) {
        try { chipsEl.releasePointerCapture(pointerId); } catch (err) {}
        pointerId = null;
      }
      if (moved) {
        justDragged = true;
        setTimeout(function () { justDragged = false; }, 80);
      }
    }
    chipsEl.addEventListener('pointerup', endDrag);
    chipsEl.addEventListener('pointercancel', endDrag);
    chipsEl.addEventListener('click', function (e) {
      if (justDragged) {
        justDragged = false;
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    chipsEl.addEventListener('wheel', function (e) {
      if (chipsEl.scrollWidth <= chipsEl.clientWidth + 2) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!d) return;
      const before = chipsEl.scrollLeft;
      chipsEl.scrollLeft = before + d;
      if (chipsEl.scrollLeft !== before) e.preventDefault();
    }, { passive: false });
    chipsEl.addEventListener('scroll', updateChipsEdge, { passive: true });
    window.addEventListener('resize', updateChipsEdge);
    if (window.ResizeObserver) {
      try { new ResizeObserver(updateChipsEdge).observe(chipsEl); } catch (err) {}
    }
    updateChipsEdge();
  }

  function addWelcome() {
    addMessage('bot', '嗨，我是四班的喜庆小羊「开泰」🐑 既能回答班级功能和大学成长问题（寒假规划、考研、竞赛、简历、迷茫……），还会表演小才艺——点下面的动作按钮，或直接打字说「跳个舞」「写福字」「堆雪人」「踢球」「闪身步」，我就动起来给你看～');
  }

  launcher.addEventListener('click', function () {
    if (isOpen) closePanel(false);
    else openPanel(true);
  });
  collapseBtn.addEventListener('click', function () { closePanel(true); });
  if (stageClose) stageClose.addEventListener('click', hideStage);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) {
      input.focus();
      return;
    }
    input.value = '';
    submitQuestion(q);
    if (window.matchMedia && window.matchMedia('(min-width: 641px)').matches) {
      try { input.focus({ preventScroll: true }); } catch (err) {}
    }
  });
  micBtn.addEventListener('click', toggleVoice);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (stage && !stage.hidden) {
        hideStage();
        return;
      }
      if (listening) {
        cancelVoice();
        return;
      }
      if (isOpen && !document.querySelector('.modal.show')) {
        closePanel(true);
      }
    }
  });


  /* ---------- 小羊自行走动（在页面底部安全区域内随机漫步） ---------- */
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ROAM_SPEED = 64;      // 像素 / 秒
  const ROAM_RESERVE_RIGHT = 92; // 给右下角悬浮按钮留出的宽度
  const roam = {
    enabled: !reduceMotion,
    baseX: 0, baseY: 0,
    x: 0, y: 0, tx: 0, ty: 0,
    maxDx: 0, maxDy: 0,
    raf: 0, homeRaf: 0, timer: 0, last: 0,
    walking: false, hovering: false, focused: false
  };

  function pxNum(v) {
    const n = parseFloat(v);
    return isFinite(n) ? n : 0;
  }

  function readRoamBase() {
    const prevL = widget.style.left;
    const prevB = widget.style.bottom;
    widget.style.left = '';
    widget.style.bottom = '';
    const cs = window.getComputedStyle(widget);
    roam.baseX = pxNum(cs.left);
    roam.baseY = pxNum(cs.bottom);
    widget.style.left = prevL;
    widget.style.bottom = prevB;
  }

  function computeRoamBounds() {
    const w = launcher.offsetWidth || 92;
    const h = launcher.offsetHeight || 108;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    const vh = window.innerHeight || document.documentElement.clientHeight || 768;
    const hint = widget.querySelector('.qa-launcher__hint');
    const hintW = hint ? hint.offsetWidth : 0;
    const reserveRight = Math.max(ROAM_RESERVE_RIGHT, hintW > 0 ? hintW + 12 : 0);
    const rawDx = vw - roam.baseX - w - reserveRight;
    const rawDy = Math.min(150, vh * 0.22, vh - roam.baseY - h - 96);
    roam.maxDx = Math.max(0, Math.min(rawDx, 360));
    roam.maxDy = Math.max(0, rawDy);
    roam.x = Math.min(Math.max(0, roam.x), roam.maxDx);
    roam.y = Math.min(Math.max(0, roam.y), roam.maxDy);
    roam.tx = Math.min(Math.max(0, roam.tx), roam.maxDx);
    roam.ty = Math.min(Math.max(0, roam.ty), roam.maxDy);
  }

  function applyRoamPos() {
    widget.style.left = (roam.baseX + roam.x).toFixed(1) + 'px';
    widget.style.bottom = (roam.baseY + roam.y).toFixed(1) + 'px';
  }

  function roamResetHome() {
    roam.x = 0; roam.y = 0; roam.tx = 0; roam.ty = 0;
    widget.style.left = '';
    widget.style.bottom = '';
  }

  function canRoam() {
    if (!roam.enabled) return false;
    if (isOpen) return false;
    if (roam.hovering || roam.focused) return false;
    if (document.hidden) return false;
    if (document.body.classList.contains('dm-open')) return false;
    if (document.querySelector('.modal.show')) return false;
    return true;
  }

  function stopWalk() {
    if (roam.raf) { cancelAnimationFrame(roam.raf); roam.raf = 0; }
    if (roam.walking) {
      roam.walking = false;
      widget.classList.remove('is-walk');
    }
  }

  function scheduleWander(delay) {
    clearTimeout(roam.timer);
    if (!roam.enabled) return;
    roam.timer = setTimeout(function () {
      if (!canRoam()) { scheduleWander(1500); return; }
      pickRoamTarget();
    }, delay == null ? 1400 + Math.random() * 1600 : delay);
  }

  function pickRoamTarget() {
    computeRoamBounds();
    if (roam.maxDx < 4 && roam.maxDy < 4) { scheduleWander(2400); return; }
    let tx, ty;
    if (roam.maxDx > 24 && Math.random() < 0.72) {
      /* 大多数时候走到另一侧，像在散步 */
      const goRight = roam.x < roam.maxDx / 2;
      tx = goRight
        ? roam.maxDx * (0.62 + Math.random() * 0.38)
        : roam.maxDx * Math.random() * 0.32;
    } else {
      tx = roam.x + (Math.random() * 2 - 1) * Math.min(110, roam.maxDx);
    }
    ty = Math.random() < 0.68 ? Math.random() * Math.min(34, roam.maxDy) : Math.random() * roam.maxDy;
    tx = Math.min(Math.max(0, tx), roam.maxDx);
    ty = Math.min(Math.max(0, ty), roam.maxDy);
    if (Math.hypot(tx - roam.x, ty - roam.y) < 14) {
      /* 目标太近时换一个稍远的落点 */
      tx = roam.x < roam.maxDx / 2 ? roam.maxDx * 0.86 : roam.maxDx * 0.12;
      ty = roam.maxDy > 16 ? Math.random() * Math.min(30, roam.maxDy) : 0;
      tx = Math.min(Math.max(0, tx), roam.maxDx);
    }
    roam.tx = tx;
    roam.ty = ty;
    roam.walking = true;
    widget.classList.add('is-walk');
    roam.last = 0;
    roam.raf = requestAnimationFrame(stepWalk);
  }

  function stepWalk(ts) {
    roam.raf = 0;
    if (!roam.walking) return;
    if (!canRoam()) {
      stopWalk();
      scheduleWander(1000);
      return;
    }
    if (!roam.last) roam.last = ts;
    const dt = Math.min(0.05, (ts - roam.last) / 1000 || 0.016);
    roam.last = ts;
    const dx = roam.tx - roam.x;
    const dy = roam.ty - roam.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.6) {
      roam.x = roam.tx;
      roam.y = roam.ty;
      applyRoamPos();
      stopWalk();
      scheduleWander(1100 + Math.random() * 2400);
      return;
    }
    const slow = dist < 30 ? 0.4 + 0.6 * (dist / 30) : 1;
    const move = Math.min(dist, ROAM_SPEED * dt * slow);
    roam.x += dx / dist * move;
    roam.y += dy / dist * move;
    applyRoamPos();
    roam.raf = requestAnimationFrame(stepWalk);
  }

  /* 打开问答面板时滑回原位，避免面板和小羊分得太远 */
  function roamPauseHome() {
    if (!roam.enabled) return;
    clearTimeout(roam.timer);
    stopWalk();
    if (roam.homeRaf) { cancelAnimationFrame(roam.homeRaf); roam.homeRaf = 0; }
    if (roam.x < 0.5 && roam.y < 0.5) { roamResetHome(); return; }
    const sx = roam.x;
    const sy = roam.y;
    const t0 = performance.now();
    const dur = 320;
    function tick(now) {
      roam.homeRaf = 0;
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      roam.x = sx * (1 - e);
      roam.y = sy * (1 - e);
      applyRoamPos();
      if (p < 1) {
        roam.homeRaf = requestAnimationFrame(tick);
      } else {
        roamResetHome();
      }
    }
    roam.homeRaf = requestAnimationFrame(tick);
  }

  function roamResumeSoon() {
    if (!roam.enabled) return;
    clearTimeout(roam.timer);
    scheduleWander(1400);
  }

  function initRoam() {
    if (!roam.enabled) return;
    readRoamBase();
    computeRoamBounds();
    scheduleWander(1800);

    launcher.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      roam.hovering = true;
      if (roam.walking) { stopWalk(); scheduleWander(800); }
    });
    launcher.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'touch') return;
      roam.hovering = false;
      if (roam.enabled && !isOpen) scheduleWander(1000);
    });
    launcher.addEventListener('pointerdown', function () {
      if (roam.walking) { stopWalk(); scheduleWander(1600); }
    });
    launcher.addEventListener('focus', function () {
      roam.focused = true;
    });
    launcher.addEventListener('blur', function () {
      roam.focused = false;
      if (roam.enabled && !isOpen) scheduleWander(1000);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        clearTimeout(roam.timer);
        stopWalk();
      } else if (roam.enabled && !isOpen) {
        scheduleWander(1200);
      }
    });
    window.addEventListener('resize', function () {
      if (!roam.enabled) return;
      if (roam.walking) stopWalk();
      if (roam.x < 0.5 && roam.y < 0.5) {
        roamResetHome();
      }
      readRoamBase();
      computeRoamBounds();
      if (roam.x < 0.5 && roam.y < 0.5) {
        roamResetHome();
      } else {
        applyRoamPos();
      }
      if (!isOpen) scheduleWander(1600);
    });
  }

  initChips();
  initChipsScroll();
  addWelcome();
  buildDeck();
  initRoam();
})();
