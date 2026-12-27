/* =========================================================
   25计科四班 · 节日祝福浮窗 + 2027-02-05 / 02-06 全站红色主题与烟花
   - 每个节日当天，每次进入页面都会弹出节日祝福与励志寄语（不记忆、不屏蔽）
   - 仅在 2027-02-05、2027-02-06 两天：全站背景变红 + 从下往上连续放烟花
   - 农历节日使用内置的 2025–2035 年公历对照表（不依赖浏览器/系统农历，避免个别年份偏差）
   ========================================================= */
(function () {
  'use strict';

  /* 全站红色主题 + 烟花的日期（按访问者本地日期）：2026 跨年夜 + 2027 元旦 + 2027 除夕 / 春节
     其中 2026-12-31、2027-01-01 两天烟花由 newyear.js 接管（跨年烟花 + 跨年动画），此处只保留全站红色主题 */
  var RED_DATES = { '2026-12-31': 1, '2027-01-01': 1, '2027-02-05': 1, '2027-02-06': 1 };
  var NEWYEAR_FIREWORKS = { '2026-12-31': 1, '2027-01-01': 1 };

  /* 农历节日公历对照表（2025–2035，按年份 + 月-日 查表）
     除夕 = 春节前一天；2027 年除夕为 2 月 5 日、春节为 2 月 6 日（腊月为小月，无大年三十） */
  var LUNAR_FESTIVALS = {
    '2025': {
      '01-07': 'labai', '01-22': 'xiaonian', '01-28': 'chuxi', '01-29': 'chunjie', '02-12': 'yuanxiao',
      '03-01': 'longtaitou', '05-31': 'duanwu', '08-29': 'qixi', '10-06': 'zhongqiu', '10-29': 'chongyang'
    },
    '2026': {
      '01-26': 'labai', '02-10': 'xiaonian', '02-16': 'chuxi', '02-17': 'chunjie', '03-03': 'yuanxiao',
      '03-20': 'longtaitou', '06-19': 'duanwu', '08-19': 'qixi', '09-25': 'zhongqiu', '10-18': 'chongyang'
    },
    '2027': {
      '01-15': 'labai', '01-30': 'xiaonian', '02-05': 'chuxi', '02-06': 'chunjie', '02-20': 'yuanxiao',
      '03-09': 'longtaitou', '06-09': 'duanwu', '08-08': 'qixi', '09-15': 'zhongqiu', '10-08': 'chongyang'
    },
    '2028': {
      '01-04': 'labai', '01-19': 'xiaonian', '01-25': 'chuxi', '01-26': 'chunjie', '02-09': 'yuanxiao',
      '02-26': 'longtaitou', '05-28': 'duanwu', '08-26': 'qixi', '10-03': 'zhongqiu', '10-26': 'chongyang'
    },
    '2029': {
      '01-22': 'labai', '02-06': 'xiaonian', '02-12': 'chuxi', '02-13': 'chunjie', '02-27': 'yuanxiao',
      '03-16': 'longtaitou', '06-16': 'duanwu', '08-16': 'qixi', '09-22': 'zhongqiu', '10-16': 'chongyang'
    },
    '2030': {
      '01-11': 'labai', '01-26': 'xiaonian', '02-02': 'chuxi', '02-03': 'chunjie', '02-17': 'yuanxiao',
      '03-05': 'longtaitou', '06-05': 'duanwu', '08-05': 'qixi', '09-12': 'zhongqiu', '10-05': 'chongyang'
    },
    '2031': {
      '01-01': 'labai', '01-16': 'xiaonian', '01-22': 'chuxi', '01-23': 'chunjie', '02-06': 'yuanxiao',
      '02-22': 'longtaitou', '06-24': 'duanwu', '08-24': 'qixi', '10-01': 'zhongqiu', '10-24': 'chongyang'
    },
    '2032': {
      '01-20': 'labai', '02-04': 'xiaonian', '02-10': 'chuxi', '02-11': 'chunjie', '02-25': 'yuanxiao',
      '03-13': 'longtaitou', '06-12': 'duanwu', '08-12': 'qixi', '09-19': 'zhongqiu', '10-12': 'chongyang'
    },
    '2033': {
      '01-08': 'labai', '01-23': 'xiaonian', '01-30': 'chuxi', '01-31': 'chunjie', '02-14': 'yuanxiao',
      '03-02': 'longtaitou', '06-01': 'duanwu', '08-01': 'qixi', '09-08': 'zhongqiu', '10-01': 'chongyang'
    },
    '2034': {
      '01-27': 'labai', '02-11': 'xiaonian', '02-18': 'chuxi', '02-19': 'chunjie', '03-05': 'yuanxiao',
      '03-21': 'longtaitou', '06-20': 'duanwu', '08-20': 'qixi', '09-27': 'zhongqiu', '10-20': 'chongyang'
    },
    '2035': {
      '01-16': 'labai', '01-31': 'xiaonian', '02-07': 'chuxi', '02-08': 'chunjie', '02-22': 'yuanxiao',
      '03-11': 'longtaitou', '06-10': 'duanwu', '08-10': 'qixi', '09-16': 'zhongqiu', '10-09': 'chongyang'
    }
  };

  /* 冬至（公历日期，2025–2035） */
  var DONGZHI = {
    '2025': '12-21', '2026': '12-22', '2027': '12-22', '2028': '12-21', '2029': '12-22', '2030': '12-22',
    '2031': '12-22', '2032': '12-21', '2033': '12-21', '2034': '12-22', '2035': '12-22'
  };

  /* 节日文案：seal 为印章字，blessings 为祝福语，quotes 为励志语 */
  var HOLIDAYS = {
    yuandan: {
      name: '元旦', seal: '元', sub: '一元复始，万象更新',
      blessings: [
        '新年快乐！愿你在新的一年里，眼里有光、脚下有路，所想皆有回响，所行皆有收获。',
        '元旦快乐！愿新岁的每一天都有小确幸，每一次努力都算数，和四班一起奔赴更好的自己。'
      ],
      quotes: [
        '新的一年不是空白，而是等你落笔的答卷；从今天起，把想做的事写成计划，把计划变成行动。',
        '所有的重新开始都值得认真对待：先迈出一小步，再让每一步都算数。'
      ]
    },
    labai: {
      name: '腊八节', seal: '腊', sub: '腊八添暖，万事“粥”全',
      blessings: [
        '腊八安康！愿你喝上一碗热乎的腊八粥，身子暖暖的，心里亮亮的，期末顺利、事事周全。',
        '腊八节快乐！愿这一碗香甜把疲惫熬成底气，把寒意挡在门外，把好运留在身边。'
      ],
      quotes: [
        '慢火熬粥，才有一锅香甜；踏实耕耘，才有一路收获。别急，你正在慢慢变好。',
        '天冷的时候更要照顾好自己，好好吃饭、好好复习，稳稳走过这一程。'
      ]
    },
    xiaonian: {
      name: '小年', seal: '小', sub: '小年纳福，辞旧迎新',
      blessings: [
        '小年快乐！愿你扫去一年的疲惫与烦恼，把福气和好心情迎进家门，甜甜蜜蜜奔新年。',
        '小年到，福气到！愿你所求皆如愿，所行化坦途，带着满满的期待迎接团圆。'
      ],
      quotes: [
        '辞旧不是丢掉过去，而是轻装上阵；把遗憾留在身后，把力气用在当下。',
        '把房间整理干净，把计划理清一点，新的开始往往从一件小事做起。'
      ]
    },
    chuxi: {
      name: '除夕', seal: '除', sub: '阖家团圆，辞旧迎新',
      blessings: [
        '除夕快乐！愿你和家人围坐一桌，吃顿热热闹闹的年夜饭，旧岁皆安，新年皆甜。',
        '辞旧迎新又一年，愿你烦恼清零、好运满格，和家人平平安安、开开心心过大年！'
      ],
      quotes: [
        '今夜守岁，也守住心里的热爱；新的一年，愿你把每一份努力都变成看得见的成长。',
        '团圆是年末最好的礼物；带着家人的牵挂出发，前路再远也有底气。'
      ]
    },
    chunjie: {
      name: '春节', seal: '春', sub: '新春大吉，万事顺意',
      blessings: [
        '新春快乐，万事顺意！愿你新的一年精神饱满、学业进步，想做的事都能如愿以偿。',
        '过年好！愿你在新的一年里被好运偏爱，被温暖包围，学业有成、笑容常在，和家人幸福安康。'
      ],
      quotes: [
        '新年新气象，愿你不负春光、不负自己；把目标立在心上，把行动落在脚下。',
        '成长没有捷径，但每一步都算数；新的一年，愿你更勇敢、更专注、更从容。'
      ]
    },
    yuanxiao: {
      name: '元宵节', seal: '宵', sub: '花好月圆，灯火可亲',
      blessings: [
        '元宵节快乐！愿碗里的汤圆甜甜蜜蜜，眼里的灯火亮亮堂堂，新的一年团团圆圆、顺顺利利。',
        '月圆人圆事事圆，愿你在这个灯火通明的夜晚，收获满满的开心与好运。'
      ],
      quotes: [
        '灯火再亮，也要自己迈步；愿你在热闹之后依然记得心中的方向。',
        '生活要像汤圆一样，外柔内韧，包裹热爱，越煮越甜。'
      ]
    },
    longtaitou: {
      name: '龙抬头', seal: '龙', sub: '春龙抬首，鸿运当头',
      blessings: [
        '二月二龙抬头，愿你鸿运当头、精神抖擞，好心情节节高，新学期一路“抬头”向前！',
        '龙抬头的好日子，愿你剪去烦恼、抬起干劲，学业顺利、身体健康、万事有奔头！'
      ],
      quotes: [
        '龙抬头不是等风来，而是蓄足力量、昂首出发；今天多一分认真，明天多一分底气。',
        '春天已经抬头，你也该昂首向前了；把精气神提起来，去赢下属于自己的这一程。'
      ]
    },
    qingren: {
      name: '情人节', seal: '情', sub: '以爱之名，温暖同行',
      blessings: [
        '情人节快乐！愿你被温柔以待，也有人与你分享晨昏与四季；若还在等待，也愿你自在闪亮、被爱包围。',
        '愿你的喜欢有回应，等待有归期；不管是一个人还是两个人，今天都要开开心心，被这个世界好好爱着。'
      ],
      quotes: [
        '好的感情让人成为更好的自己；先学会爱自己，再去爱别人，也去接住别人的爱。',
        '爱不只是浪漫的节日，更是日常里的认真与担当；愿你既心怀柔软，也步履坚定。'
      ]
    },
    laodong: {
      name: '劳动节', seal: '劳', sub: '致敬劳动，不负耕耘',
      blessings: [
        '五一劳动节快乐！愿你在忙碌中收获成长，在休息里收获好心情，劳逸结合、元气满满。',
        '劳动最光荣，休息也理直气壮！愿你趁着假期好好放松，回来继续闪闪发光。'
      ],
      quotes: [
        '所有的游刃有余，背后都是踏实的练习；愿你的每一分耕耘，都在未来开花结果。',
        '认真生活的人最酷；把手头的事做好，把想做的事做成，就是了不起的成长。'
      ]
    },
    qingnian: {
      name: '青年节', seal: '青', sub: '以青春之名，赴时代之约',
      blessings: [
        '五四青年节快乐！愿你永远热泪盈眶、永远朝气蓬勃，敢想敢做、向上生长。',
        '青春正当时！愿你在最好的年纪里，读喜欢的书、做热爱的事、成为想成为的人。'
      ],
      quotes: [
        '青春最大的资本不是年轻，而是敢开始、肯坚持；把热爱落到实处，就是最好的回答。',
        '愿你既有抬头看天的理想，也有低头做事的踏实；以青春之名，赴一场不负自己的约。'
      ]
    },
    ertong: {
      name: '儿童节', seal: '童', sub: '永葆童心，快乐常在',
      blessings: [
        '六一快乐！不管多大，愿你心里永远住着一个相信童话的小孩，简单快乐、眼里有光。',
        '儿童节快乐！愿你被世界温柔以待，偶尔偷个懒、吃颗糖，找回小时候那种纯粹的开心。'
      ],
      quotes: [
        '保持童心不是拒绝长大，而是历尽千帆后依然相信美好、保持好奇。',
        '像孩子一样对世界发问，像大人一样为梦想负责；愿你可爱，也可靠。'
      ]
    },
    duanwu: {
      name: '端午节', seal: '端', sub: '端午安康，一举高“粽”',
      blessings: [
        '端午安康！愿你吃到最香的粽子，收获最真的祝福，百病不侵、万事顺遂、期末高“粽”。',
        '粽叶飘香，端午安康！愿你生活有棱有角又有甜，学习的难题都能迎刃而解。'
      ],
      quotes: [
        '糯米要经得起蒸煮才软糯，人也要经得起打磨才出色；端午安康，继续稳稳向前。',
        '龙舟争渡靠的是齐心与节奏；找到自己的脚步，不慌不忙，也能抵达远方。'
      ]
    },
    qixi: {
      name: '七夕节', seal: '夕', sub: '星河漫漫，爱意长伴',
      blessings: [
        '七夕快乐！愿有人懂你的言外之意，也有人陪你的朝朝暮暮；若暂未遇见，也愿你自在明亮。',
        '星河滚烫，你是人间理想。愿你心中有爱、眼中有光，被世界和你喜欢的人温柔以待。'
      ],
      quotes: [
        '在遇见更好的人之前，先成为更好的自己；你身上的光，会吸引同频的人。',
        '爱不是互相凝望，而是一起望向同一个方向；愿你在热爱里成为更勇敢的人。'
      ]
    },
    jiaoshi: {
      name: '教师节', seal: '师', sub: '桃李不言，师恩难忘',
      blessings: [
        '教师节快乐！感谢每一位耐心教导我们的老师，愿您身体健康、工作顺心、桃李满天下。',
        '师恩如光，照亮前路。祝老师们节日快乐，愿每一份付出都被温柔以待、每一份耕耘都结出硕果。'
      ],
      quotes: [
        '最好的致敬，是把老师教给我们的知识变成解决问题的能力，把叮嘱变成前进的习惯。',
        '遇到好老师是幸运，成为更好的人是回应；愿我们带着这份光，继续向前。'
      ]
    },
    zhongqiu: {
      name: '中秋节', seal: '中', sub: '月满中秋，情满人间',
      blessings: [
        '中秋快乐！愿这轮明月把思念带到在意的人身边，愿你身边有人陪、心里有团圆、日子有回甘。',
        '月圆人团圆，中秋快乐！愿你生活如月光般温柔明亮，所念皆如愿，所行皆坦途。'
      ],
      quotes: [
        '月有阴晴圆缺，人有起落浮沉；不必害怕暂时的缺憾，保持光亮，终会圆满。',
        '走得再远，也别忘了抬头看看月亮；记得给家里打个电话，也记得照顾好在外的自己。'
      ]
    },
    guoqing: {
      name: '国庆节', seal: '国', sub: '盛世华诞，举国同庆',
      blessings: [
        '国庆节快乐！愿祖国繁荣昌盛、国泰民安，也愿你假期轻松愉快，充好电再出发。',
        '金秋十月，举国同庆！愿你与家人朋友共享美好时光，平安喜乐，万事顺遂。'
      ],
      quotes: [
        '把个人的小目标融入时代的大坐标，青春会更有方向；今天认真读的书，是明天建设祖国的底气。',
        '山河壮阔，未来可期；愿我们以吾辈之青春，护盛世之中华，也成就更好的自己。'
      ]
    },
    chongyang: {
      name: '重阳节', seal: '重', sub: '九九重阳，久久安康',
      blessings: [
        '重阳节安康！愿家中长辈身体健康、笑口常开，愿你登高望远、步履从容、岁岁安暖。',
        '九九重阳，久久相伴。记得给家里的长辈打个电话，道一声问候，愿他们平安喜乐、福寿绵长。'
      ],
      quotes: [
        '登高不是为了俯瞰别人，而是为了看清更远的路；常怀感恩之心，常行敬老之事。',
        '时间会带走很多，也会留下最珍贵的东西；趁现在，多陪陪爱你的人。'
      ]
    },
    dongzhi: {
      name: '冬至', seal: '冬', sub: '冬至大如年，人间小团圆',
      blessings: [
        '冬至快乐！愿你吃上一碗热腾腾的饺子或汤圆，耳朵暖暖的，心里甜甜的，整个冬天都不冷。',
        '冬至阳生春又来，愿你三冬暖、春不寒，所有美好都如约而至，所有努力都开花结果。'
      ],
      quotes: [
        '冬至过后，白昼渐长；最难熬的日子往往也是转折的开始，再坚持一下，天就亮了。',
        '天寒心不寒，把日子过得热气腾腾，就是对抗冬天最好的方式。'
      ]
    },
    pingan: {
      name: '平安夜', seal: '安', sub: '平安喜乐，温暖相伴',
      blessings: [
        '平安夜快乐！愿平安的钟声为你送来一整年的顺遂，愿你和在意的人都平安喜乐、温暖过冬。',
        '送你一颗甜甜的平安果，愿你今晚好梦，明天好消息，岁岁常平安，事事皆如意。'
      ],
      quotes: [
        '平安不是万事如意，而是经历风雨后仍有继续前行的勇气；愿你在今夜许下的愿望，都能慢慢实现。',
        '冬天很冷，但人心可以很暖；愿你既能被世界温柔以待，也能成为别人的一束光。'
      ]
    },
    shengdan: {
      name: '圣诞节', seal: '圣', sub: '圣诞欢喜，美好如期',
      blessings: [
        '圣诞快乐！愿你收到满心的欢喜和惊喜，愿所有期盼都如约而至，愿你的每一天都闪闪发光。',
        '圣诞快乐！愿这个冬天有热饮、有好梦、有朋友相伴，有努力的方向，也有看得见的成长。'
      ],
      quotes: [
        '节日的意义不只是礼物，更是提醒我们停下脚步，感谢一路同行的人，然后带着温暖继续出发。',
        '愿你像冬日里的光，不张扬却有力量；把今天过好，就是给未来最好的礼物。'
      ]
    },
    muqin: {
      name: '母亲节', seal: '母', sub: '岁月温柔，母爱长伴',
      blessings: [
        '母亲节快乐！愿妈妈岁岁安康、笑口常开，愿时光慢一点、温柔多一点，让她被世界好好对待。',
        '别忘了给妈妈打个电话，说一句“我爱您”。愿所有母亲身体健康、心情明朗，被爱包围。'
      ],
      quotes: [
        '妈妈的碎碎念，是世界上最温暖的牵挂；趁现在，多一点耐心、多一点陪伴。',
        '努力的意义，是让自己成长的速度，赶上父母老去的速度；今天也要好好加油。'
      ]
    },
    fuqin: {
      name: '父亲节', seal: '父', sub: '父爱如山，沉默深情',
      blessings: [
        '父亲节快乐！愿爸爸身体健康、少些操劳，愿他的肩膀不再那么辛苦，愿他也能被温柔照顾。',
        '父爱无声却厚重。记得给爸爸发句祝福、打个电话，愿所有父亲平安顺遂、喜乐无忧。'
      ],
      quotes: [
        '他把最好的都给了你，却很少说自己想要什么；趁现在，多陪陪他，别让爱只留在心里。',
        '长大以后才懂，那个不善言辞的人，一直在用自己的方式为你遮风挡雨。'
      ]
    },
    jiandang: {
      name: '建党节', seal: '党', sub: '不忘初心，砥砺前行',
      blessings: [
        '七一建党节，愿伟大的党青春永驻，愿祖国繁荣昌盛、人民幸福安康！',
        '今天是党的生日，愿我们铭记来路、心怀热忱，在各自的岗位上发光发热，祝党生日快乐！'
      ],
      quotes: [
        '初心易得，始终难守；愿你把理想落在行动里，把责任扛在肩膀上。',
        '青春向党，不负韶华；把小事做好，把难事做成，就是对时代最好的回应。'
      ]
    }
  };

  /* ---------------- 日期识别 ---------------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  /* 某月第 n 个星期几（weekday: 0=周日）是几号 */
  function nthWeekday(year, monthIndex, weekday, nth) {
    var first = new Date(year, monthIndex, 1, 12).getDay();
    return 1 + ((weekday - first + 7) % 7) + (nth - 1) * 7;
  }

  function holidayIdFor(date) {
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();

    /* 公历固定节日 */
    if (m === 1 && d === 1) return 'yuandan';
    if (m === 2 && d === 14) return 'qingren';
    if (m === 5 && d === 1) return 'laodong';
    if (m === 5 && d === 4) return 'qingnian';
    if (m === 6 && d === 1) return 'ertong';
    if (m === 7 && d === 1) return 'jiandang';
    if (m === 9 && d === 10) return 'jiaoshi';
    if (m === 10 && d === 1) return 'guoqing';
    if (m === 12 && d === 24) return 'pingan';
    if (m === 12 && d === 25) return 'shengdan';

    /* 母亲节：5 月第 2 个星期日；父亲节：6 月第 3 个星期日 */
    if (m === 5 && d === nthWeekday(y, 4, 0, 2)) return 'muqin';
    if (m === 6 && d === nthWeekday(y, 5, 0, 3)) return 'fuqin';

    /* 冬至 */
    if (m === 12 && DONGZHI[String(y)] === '12-' + pad2(d)) return 'dongzhi';

    /* 农历节日（查内置对照表，2025–2035） */
    var yearMap = LUNAR_FESTIVALS[String(y)];
    if (yearMap) {
      var lid = yearMap[pad2(m) + '-' + pad2(d)];
      if (lid) return lid;
    }
    return null;
  }

  function infoFor(date) {
    var d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
    var id = holidayIdFor(d);
    return {
      date: d,
      key: dateKey(d),
      holidayId: id,
      holiday: id ? HOLIDAYS[id] : null,
      isRed: !!RED_DATES[dateKey(d)]
    };
  }

  function pick(list) {
    if (!list || !list.length) return '';
    return list[Math.floor(Math.random() * list.length)];
  }

  function cnDate(d) {
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }

  /* ---------------- 祝福浮窗 ---------------- */
  var modal = null;
  var modalBuilt = false;
  var lastFocus = null;
  var FOCUSABLE = [];

  function ensureModal() {
    if (modalBuilt) return;
    modalBuilt = true;
    modal = document.createElement('div');
    modal.className = 'fest-modal';
    modal.id = 'festivalModal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="fest-modal__mask" data-fest-close></div>' +
      '<section class="fest-modal__box" id="festivalBox" role="dialog" aria-modal="true" aria-labelledby="festivalTitle" aria-describedby="festivalBlessing festivalQuote" tabindex="-1">' +
        '<div class="fest-modal__glow" aria-hidden="true"></div>' +
        '<div class="fest-modal__bar">' +
          '<span class="fest-modal__kicker" id="festivalKicker">节日祝福</span>' +
          '<button class="fest-modal__close" type="button" data-fest-close aria-label="关闭祝福浮窗" title="关闭">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="fest-modal__seal" aria-hidden="true"><span id="festivalSeal">福</span></div>' +
        '<h2 class="fest-modal__title" id="festivalTitle">节日快乐</h2>' +
        '<p class="fest-modal__sub" id="festivalSub"></p>' +
        '<div class="fest-modal__card fest-modal__card--bless">' +
          '<span class="fest-modal__label"><i aria-hidden="true">✦</i>节日祝福</span>' +
          '<p id="festivalBlessing"></p>' +
        '</div>' +
        '<div class="fest-modal__card fest-modal__card--quote">' +
          '<span class="fest-modal__label"><i aria-hidden="true">✧</i>励志寄语</span>' +
          '<p id="festivalQuote"></p>' +
        '</div>' +
        '<div class="fest-modal__actions">' +
          '<button class="fest-modal__ok" type="button" data-fest-close>收下祝福 <span aria-hidden="true">→</span></button>' +
        '</div>' +
        '<p class="fest-modal__foot">愿每一份努力，都在四班被看见 · 25计科四班</p>' +
      '</section>';
    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
      var closer = e.target && e.target.closest ? e.target.closest('[data-fest-close]') : null;
      if (closer) {
        e.preventDefault();
        closeBlessing();
      }
    });
    FOCUSABLE = Array.prototype.slice.call(modal.querySelectorAll('button'));
  }

  function onModalKeydown(e) {
    if (!modal || modal.hidden) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeBlessing();
      return;
    }
    if (e.key === 'Tab') {
      var list = FOCUSABLE.filter(function (el) { return el.offsetParent !== null; });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  }

  function openBlessing(info) {
    if (!info || !info.holiday) return;
    ensureModal();
    var h = info.holiday;
    var elKicker = document.getElementById('festivalKicker');
    var elSeal = document.getElementById('festivalSeal');
    var elTitle = document.getElementById('festivalTitle');
    var elSub = document.getElementById('festivalSub');
    var elBless = document.getElementById('festivalBlessing');
    var elQuote = document.getElementById('festivalQuote');
    if (elKicker) elKicker.textContent = '节日祝福 · ' + cnDate(info.date);
    if (elSeal) elSeal.textContent = h.seal;
    if (elTitle) elTitle.textContent = h.name;
    if (elSub) elSub.textContent = h.sub;
    if (elBless) elBless.textContent = pick(h.blessings);
    if (elQuote) elQuote.textContent = pick(h.quotes);

    lastFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    modal.hidden = false;
    /* 强制重排，让每次打开都重新播放入场动画 */
    void modal.offsetWidth;
    modal.classList.add('is-open');
    document.documentElement.classList.add('fest-modal-open');
    document.body.classList.add('fest-modal-open');
    document.addEventListener('keydown', onModalKeydown, true);
    var ok = modal.querySelector('.fest-modal__ok');
    if (ok) {
      setTimeout(function () {
        if (modal && !modal.hidden) { try { ok.focus({ preventScroll: true }); } catch (e) { ok.focus(); } }
      }, 60);
    }
  }

  function closeBlessing() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.documentElement.classList.remove('fest-modal-open');
    document.body.classList.remove('fest-modal-open');
    document.removeEventListener('keydown', onModalKeydown, true);
    if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { try { lastFocus.focus(); } catch (e2) {} }
    }
    lastFocus = null;
  }

  /* ---------------- 烟花（canvas，自下而上） ---------------- */
  var MAX_SPARKS = 1100;
  var GOLD = [255, 214, 107], CREAM = [255, 245, 220], AMBER = [255, 173, 72], CORAL = [255, 138, 101],
      ROSE = [255, 156, 178], MINT = [168, 240, 224], SKY = [160, 220, 255], WHITE = [255, 252, 240];

  var fw = {
    running: false, canvas: null, ctx: null,
    w: 0, h: 0, dpr: 1,
    raf: 0, last: 0, next: 0,
    rockets: [], sparks: [], flashes: [],
    reduce: false
  };

  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resizeFireworks() {
    if (!fw.canvas || !fw.ctx) return;
    fw.w = window.innerWidth || document.documentElement.clientWidth || 390;
    fw.h = window.innerHeight || document.documentElement.clientHeight || 844;
    fw.dpr = Math.min(window.devicePixelRatio || 1, 2);
    fw.canvas.width = Math.max(1, Math.round(fw.w * fw.dpr));
    fw.canvas.height = Math.max(1, Math.round(fw.h * fw.dpr));
    fw.canvas.style.width = fw.w + 'px';
    fw.canvas.style.height = fw.h + 'px';
    fw.ctx.setTransform(fw.dpr, 0, 0, fw.dpr, 0, 0);
  }

  function makeRocket(startAt) {
    var targetH = fw.h * rand(0.34, 0.68);
    var g = 520;
    var palette = [GOLD, CREAM, AMBER, CORAL, ROSE, MINT, SKY];
    var color = pick(palette);
    var color2 = pick(palette);
    if (color === color2) color2 = GOLD;
    return {
      x: fw.w * rand(0.1, 0.9),
      y: fw.h + 10,
      vx: rand(-34, 34),
      vy: -Math.sqrt(2 * g * targetH),
      g: g,
      startAt: startAt,
      color: color,
      color2: color2,
      ring: Math.random() < 0.36
    };
  }

  function explode(r) {
    if (fw.sparks.length > 920) return;
    var baseN = fw.w < 560 ? 58 : 82;
    if (fw.reduce) baseN = Math.round(baseN * 0.6);
    var n = Math.round(baseN + Math.random() * 18);
    var speed = (fw.w < 560 ? 118 : 160) + Math.random() * 70;
    var colors = [r.color, r.color2, CREAM, GOLD];
    fw.flashes.push({ x: r.x, y: r.y, life: 0.34, maxLife: 0.34, color: r.color });
    for (var i = 0; i < n; i++) {
      var ang = (Math.PI * 2 * i) / n + rand(-0.14, 0.14);
      var sp = r.ring ? speed * rand(0.86, 1.03) : speed * (0.16 + Math.pow(Math.random(), 0.55) * 0.9);
      var c = (i % 6 === 0) ? WHITE : (i % 3 === 0 ? r.color2 : colors[i % colors.length]);
      fw.sparks.push({
        x: r.x, y: r.y,
        vx: Math.cos(ang) * sp + r.vx * 0.25,
        vy: Math.sin(ang) * sp + r.vy * 0.16,
        g: 64, drag: 0.975,
        life: rand(0.85, 1.65), maxLife: 1.65,
        size: rand(1.3, 2.7),
        color: c, tw: Math.random() * 6.28
      });
    }
  }

  function onVisibility() {
    if (!fw.running) return;
    if (!document.hidden) {
      fw.last = 0;
      fw.next = performance.now() + 200;
    }
  }

  function updateFireworks(now, dt) {
    var i, k, r, p;

    /* 定时从底部发射新的烟花 */
    if (now >= fw.next) {
      if (fw.rockets.length < 7) {
        fw.rockets.push(makeRocket(now));
        if (Math.random() < 0.28 && fw.rockets.length < 7) {
          fw.rockets.push(makeRocket(now + rand(160, 360)));
        }
      }
      fw.next = now + (fw.reduce ? 1500 : 640) + Math.random() * (fw.reduce ? 500 : 520);
    }

    /* 升空的烟花弹 + 尾迹 */
    for (i = fw.rockets.length - 1; i >= 0; i--) {
      r = fw.rockets[i];
      if (now < r.startAt) continue;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += r.g * dt;

      if (fw.sparks.length < MAX_SPARKS) {
        var emit = Math.max(1, Math.min(3, Math.round(dt * 72)));
        for (k = 0; k < emit; k++) {
          if (fw.sparks.length >= MAX_SPARKS) break;
          fw.sparks.push({
            x: r.x + rand(-1.6, 1.6), y: r.y + rand(0, 5),
            vx: rand(-14, 14) - r.vx * 0.05,
            vy: rand(26, 62) - r.vy * 0.035,
            g: 22, drag: 0.968,
            life: rand(0.32, 0.58), maxLife: 0.58,
            size: rand(1.0, 2.0),
            color: k === 0 ? CREAM : r.color, tw: 0
          });
        }
      }

      /* 到达最高点：炸开 */
      if (r.vy >= 0 || r.y < fw.h * 0.1) {
        explode(r);
        fw.rockets.splice(i, 1);
      }
    }

    /* 爆炸后的火花 */
    for (i = fw.sparks.length - 1; i >= 0; i--) {
      p = fw.sparks[i];
      p.life -= dt;
      if (p.life <= 0) { fw.sparks.splice(i, 1); continue; }
      var d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy = p.vy * d + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    /* 爆炸瞬间的亮光 */
    for (i = fw.flashes.length - 1; i >= 0; i--) {
      fw.flashes[i].life -= dt;
      if (fw.flashes[i].life <= 0) fw.flashes.splice(i, 1);
    }
  }

  function drawFireworks(dt) {
    var ctx = fw.ctx;
    if (!ctx) return;
    ctx.setTransform(fw.dpr, 0, 0, fw.dpr, 0, 0);

    /* 透明清屏：擦掉一部分旧像素，留下烟花拖尾 */
    ctx.globalCompositeOperation = 'destination-out';
    var fade = 1 - Math.pow(0.80, Math.min(dt, 0.05) * 60);
    ctx.fillStyle = 'rgba(0,0,0,' + fade.toFixed(3) + ')';
    ctx.fillRect(0, 0, fw.w, fw.h);

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    var i;
    /* 爆炸亮光 */
    for (i = 0; i < fw.flashes.length; i++) {
      var f = fw.flashes[i];
      var fr = Math.max(0, f.life / f.maxLife);
      var rad = (fw.w < 560 ? 46 : 66) + (1 - fr) * 42;
      var grd = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rad);
      grd.addColorStop(0, rgba(f.color, 0.55 * fr));
      grd.addColorStop(0.45, rgba(f.color, 0.22 * fr));
      grd.addColorStop(1, rgba(f.color, 0));
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(f.x, f.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 正在升空的烟花弹头部 */
    for (i = 0; i < fw.rockets.length; i++) {
      var r = fw.rockets[i];
      if (r.y > fw.h + 4) continue;
      ctx.fillStyle = rgba(CREAM, 0.92);
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 火花：从上一帧位置画到尾部的短线，带拖尾和闪烁 */
    for (i = 0; i < fw.sparks.length; i++) {
      var p = fw.sparks[i];
      var lr = Math.max(0, p.life / p.maxLife);
      var alpha = Math.min(1, lr * 1.55);
      if (p.tw) alpha *= 0.72 + 0.28 * Math.sin(p.life * 26 + p.tw);
      if (p.y < -30 || p.y > fw.h + 30) continue;
      var tail = 0.045;
      ctx.strokeStyle = rgba(p.color, alpha);
      ctx.lineWidth = p.size * (0.42 + 0.58 * lr);
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * tail, p.y - p.vy * tail);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function frame(now) {
    if (!fw.running) return;
    fw.raf = requestAnimationFrame(frame);
    if (document.hidden) { fw.last = 0; return; }
    if (!fw.last) fw.last = now;
    var dt = Math.min(Math.max((now - fw.last) / 1000, 0), 0.05);
    fw.last = now;
    updateFireworks(now, dt);
    drawFireworks(dt);
  }

  function startFireworks() {
    if (fw.running) return;
    if (!document.body) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'festivalFireworks';
    canvas.className = 'festival-fireworks';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = null;
    try { ctx = canvas.getContext('2d'); } catch (e) { ctx = null; }
    if (!ctx) { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); return; }

    fw.canvas = canvas;
    fw.ctx = ctx;
    fw.running = true;
    fw.rockets = [];
    fw.sparks = [];
    fw.flashes = [];
    fw.last = 0;
    try { fw.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { fw.reduce = false; }
    resizeFireworks();
    window.addEventListener('resize', resizeFireworks);
    document.addEventListener('visibilitychange', onVisibility);

    var t0 = performance.now();
    fw.rockets.push(makeRocket(t0));
    fw.rockets.push(makeRocket(t0 + 260));
    fw.rockets.push(makeRocket(t0 + 620));
    fw.next = t0 + 1300;
    fw.raf = requestAnimationFrame(frame);
  }

  function stopFireworks() {
    if (!fw.running) return;
    fw.running = false;
    if (fw.raf) { cancelAnimationFrame(fw.raf); fw.raf = 0; }
    window.removeEventListener('resize', resizeFireworks);
    document.removeEventListener('visibilitychange', onVisibility);
    if (fw.canvas && fw.canvas.parentNode) fw.canvas.parentNode.removeChild(fw.canvas);
    fw.canvas = null; fw.ctx = null;
    fw.rockets = []; fw.sparks = []; fw.flashes = [];
    fw.w = 0; fw.h = 0; fw.last = 0;
  }

  function setRed(on, skipFireworks) {
    var root = document.documentElement, body = document.body;
    if (on) {
      if (root) root.classList.add('fest-red');
      if (body) body.classList.add('fest-red');
      if (!skipFireworks) startFireworks();
    } else {
      if (root) root.classList.remove('fest-red');
      if (body) body.classList.remove('fest-red');
      stopFireworks();
    }
  }

  /* ---------------- 对外入口与自动执行 ---------------- */
  var lastInfo = null;

  function applyForDate(date) {
    var d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
    closeBlessing();
    var info = infoFor(d);
    lastInfo = info;
    setRed(info.isRed, !!NEWYEAR_FIREWORKS[info.key]);
    if (info.holiday) openBlessing(info);
    return {
      key: info.key, holidayId: info.holidayId, holidayName: info.holiday ? info.holiday.name : '',
      isRed: info.isRed
    };
  }

  window.CS4Festival = {
    infoFor: infoFor,
    applyForDate: applyForDate,
    closeBlessing: closeBlessing,
    redDates: Object.keys(RED_DATES),
    getState: function () {
      return {
        red: !!(document.body && document.body.classList.contains('fest-red')),
        fireworks: fw.running,
        canvas: !!fw.canvas,
        rockets: fw.rockets.length,
        sparks: fw.sparks.length,
        holidayId: lastInfo ? lastInfo.holidayId : null,
        modalOpen: !!(modal && !modal.hidden)
      };
    }
  };

  function boot() {
    try { applyForDate(new Date()); } catch (e) { /* 节日装饰失败不影响班务系统使用 */ }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
