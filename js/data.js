window.MONITOR_DATA = {
  tapes: [
    {
      id: "ch-02",
      code: "CH 02",
      title: "海外 X 自动增长",
      subtitle: "20 天运营期跑出 140 万曝光，4,200 位蓝V粉丝",
      meta: "海外 X（推特）· @y10reo · 每日自动产出 20 条",
      cover: "assets/tapes/tape-02-x.webp",
      slot: "left"
    },
    {
      id: "ch-01",
      code: "CH 01",
      title: "《三体·智子》全代码三维科普短片",
      subtitle: "零 AI 生图，8 天代码渲染，30.5 万抖音播放与 13.2 倍完播跃升",
      meta: "全代码三维 · 2.39:1 宽银幕 · 02:46",
      cover: "assets/tapes/tape-01-sophon.webp",
      slot: "center"
    },
    {
      id: "ch-03",
      code: "CH 03",
      title: "国内 AI 新品首日实测",
      subtitle: "三支新品发布当日实测，全网累计 170 万以上播放",
      meta: "Gemini 3 Pro · AntiGravity · Personal Agent",
      cover: "assets/tapes/tape-03-reviews.webp",
      slot: "right"
    }
  ],

  sophonClips: [
    {
      index: "01",
      tc: "01:05 - 01:11",
      title: "智子抵近",
      caption: "两枚高维质子穿过星海抵近太阳系，全部星场与光学拖尾由代码实时渲染。",
      src: "assets/media/clip-01-sophon.mp4",
      poster: "assets/media/poster-01-sophon.webp"
    },
    {
      index: "02",
      tc: "01:16 - 01:27",
      title: "粒子对撞截断",
      caption: "撞击瞬间直接切入高能粒子轨迹散射，把核心物理设定压缩在 11 秒内讲清。",
      src: "assets/media/clip-02-collider.mp4",
      poster: "assets/media/poster-02-collider.webp"
    },
    {
      index: "03",
      tc: "01:34 - 01:46",
      title: "科技树锁死",
      caption: "人类基础物理分支被两道冷蓝光束横向截断，用画面代替大段旁白解释。",
      src: "assets/media/clip-03-techtree.mp4",
      poster: "assets/media/poster-03-techtree.webp"
    },
    {
      index: "04",
      tc: "02:31 - 02:44",
      title: "末日两千战舰",
      caption: "两千艘恒星级战舰列阵收尾，单枚镜面水滴在镜头纵深中显露尺度反差。",
      src: "assets/media/clip-04-doomsday.mp4",
      poster: "assets/media/poster-04-doomsday.webp"
    }
  ],

  cutCompare: {
    v6: {
      label: "V6 初版",
      duration: 215,
      publishTime: "12:00 发布",
      views: "约 8,000 播放",
      bounce2s: 53.2,
      avgStay: 8,
      complete5s: 28.0,
      completeAll: 1.5,
      note: "前 49 秒铺垫过长，开头慢镜头缺少冲突，过半观众在 2 秒内划走，整体完播压在 1.5%。"
    },
    v7: {
      label: "V7 终版",
      duration: 166,
      publishTime: "17:00 发布",
      views: "30.5 万播放 · 1.3 万赞",
      bounce2s: 23.8,
      avgStay: 35,
      complete5s: 58.08,
      completeAll: 19.8,
      note: "删掉 49 秒前戏直接丢出核心冲突，重做眼眸凝视地球封面并改在 17 点发布，完播率升至 13.2 倍。"
    }
  },

  xPipelineSteps: [
    {
      num: "01",
      time: "每日 11:00",
      shortTitle: "抓 40+ 一手动态",
      detailTitle: "多路抓取海外一手信源，先筛掉二手水帖",
      detailBody: "每天固定从海外 AI 官方发布、开源动态和一线实测里拉取 40 多条新动态，剔除重复转发和标题党，只留 20 个最值得写的话题。",
      whyLabel: "核心原因",
      whyBody: "海外科技圈只认首发和干货，消息晚半天或全是二手搬运，蓝V基本不会互动。"
    },
    {
      num: "02",
      time: "个人模板",
      shortTitle: "自动写 20 条草稿",
      detailTitle: "按 50 篇历史高赞拆出写作模板，保住真人口感",
      detailBody: "把之前互动最好的 50 篇原稿整理成句式与节奏模板，让 AI 按我的口吻写出次日 20 条草稿，读起来像真人随手记下的实测判断。",
      whyLabel: "跑出效果",
      whyBody: "既稳定保持每天 20 条日更，又保住个人辨识度，最终攒下 4,200 名付费蓝V粉丝。"
    },
    {
      num: "03",
      time: "自动验图",
      shortTitle: "抓官方原图并查链",
      detailTitle: "只配无水印高清原图，发前逐张验证链接可用",
      detailBody: "每条推文自动抓取对应官方高清图或实测截屏，发出前先自动检查图片能否正常打开，杜绝裂图、空白占位和第三方水印。",
      whyLabel: "避坑细节",
      whyBody: "信息流里大家先看图再看字，一张糊图或裂图就能把整条推文的点击率拖垮。"
    },
    {
      num: "04",
      time: "错峰定时",
      shortTitle: "早晚两批定时发出",
      detailTitle: "00:05 与 14:35 两批错峰发，控制外链占比防降权",
      detailBody: "写稿与发布拆开运行，卡住海外活跃时段分两批发出。每天 20 条严格限制最多 6 条带外链、14 条纯原生图文，避开平台限流规则。",
      whyLabel: "最终结果",
      whyBody: "20 天运营期累计 140 万曝光，单条 Meta Muse 硬件实测冲到 25.09 万浏览。"
    }
  ],

  xDailyBars: [
    { cx: 68, h: 12, date: "10/17", note: "刚开始跑自动发帖流程" },
    { cx: 112, h: 16, date: "10/19", note: "第一周校准写作模板" },
    { cx: 156, h: 22, date: "10/22", note: "蓝V评论与转发开始变多" },
    { cx: 200, h: 28, date: "10/24", note: "固定为早晚两批定时发布" },
    { cx: 244, h: 20, date: "10/25", note: "按日稳定产出 20 条" },
    { cx: 288, h: 48, date: "10/27", note: "蓝V涨粉速度明显加快" },
    { cx: 332, h: 34, date: "10/29", note: "压低外链比例，提高纯图文占比" },
    { cx: 376, h: 26, date: "10/31", note: "稳定在 6 条外链配 14 条纯图文" },
    { cx: 420, h: 68, date: "11/02", note: "工具实测帖进入首页推荐" },
    { cx: 464, h: 26, date: "11/04", note: "保持每天 20 条稳定日更" },
    { cx: 508, h: 22, date: "11/05", note: "多路核对海外 AI 一手动态" },
    { cx: 552, h: 30, date: "11/07", note: "日常基础曝光抬上高位" },
    { cx: 596, h: 146, date: "11/08", note: "单条实测 25.09 万浏览（点击看原帖）", peak: true, proofKey: "xPost250k" },
    { cx: 640, h: 26, date: "11/11", note: "爆款带动连续多天长尾转发" },
    { cx: 684, h: 32, date: "11/13", note: "蓝V粉丝持续净增" },
    { cx: 728, h: 42, date: "11/15", note: "账号进入高活跃期" },
    { cx: 772, h: 62, date: "11/18", note: "连续首发一手消息拉起一波流量" },
    { cx: 816, h: 40, date: "11/21", note: "高活跃期稳定日更" },
    { cx: 860, h: 186, date: "11/25", note: "单日最高超 30 万曝光（点击看后台）", peak: true, proofKey: "xAnalytics" },
    { cx: 904, h: 42, date: "11/28", note: "峰值后回落至日常高水位" },
    { cx: 948, h: 26, date: "12/03", note: "20 天运营期累计 140 万曝光" },
    { cx: 992, h: 16, date: "12/11", note: "统计截止日，24 小时活粉 4,500" }
  ],

  proofGalleryOrder: ["sophonCover", "xAnalytics", "xPost250k", "gemini16h"],

  proofs: {
    sophonCover: {
      title: "《三体·智子》重制版封面原画",
      caption: "放弃初版复杂元素，收敛成单一巨型机械眼眸注视地球，手机小图半秒抓住视线。",
      src: "assets/proofs/sophon-eye-cover.webp"
    },
    xAnalytics: {
      title: "海外 X（推特）后台真实数据截图",
      caption: "20 天运营期 140 万曝光、4,200 蓝V粉丝（占 5,900 总粉 70% 以上）、24 小时活粉 4,500、单日峰值超 30 万。",
      src: "assets/proofs/x-analytics-140w.webp"
    },
    xPost250k: {
      title: "单条 Meta Muse 硬件实测原帖截图",
      caption: "实测虚拟机配置并与同档云主机比价，单条斩获 25.09 万浏览、551 次收藏与 202 条评论。",
      src: "assets/proofs/x-post-250k.webp"
    },
    gemini16h: {
      title: "Gemini 3 Pro 发布当日实测抖音后台截图",
      caption: "上线 16 小时单平台 76.2 万播放、3.47 万点赞，单小时峰值 11.6 万，登上抖音社会榜第 37 位。",
      src: "assets/proofs/gemini3-16h-76w.webp"
    }
  }
};
