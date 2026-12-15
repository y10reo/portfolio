window.PORTFOLIO_DATA = {
  reels: [
    {
      id: 'sophon',
      num: '01',
      timecode: '01:05 - 01:11',
      label: '智子抵近',
      caption: '两颗智子穿越深空抵近地球，全程用代码逐帧渲染。',
      video: 'assets/media/clip-01-sophon.mp4',
      poster: 'assets/media/poster-01-sophon.webp'
    },
    {
      id: 'collider',
      num: '02',
      timecode: '01:16 - 01:27',
      label: '粒子对撞截断',
      caption: '闯入高能对撞机现场，打乱人类基础物理实验结果。',
      video: 'assets/media/clip-02-collider.mp4',
      poster: 'assets/media/poster-02-collider.webp'
    },
    {
      id: 'techtree',
      num: '03',
      timecode: '01:34 - 01:46',
      label: '科技树锁死',
      caption: '基础物理理论分支逐一灰化停滞，人类科技被卡死在原地。',
      video: 'assets/media/clip-03-techtree.mp4',
      poster: 'assets/media/poster-03-techtree.webp'
    },
    {
      id: 'doomsday',
      num: '04',
      timecode: '02:31 - 02:44',
      label: '末日两千战舰',
      caption: '终版收在两千艘战舰迎击水滴的高潮段落，拉住整片完播率。',
      video: 'assets/media/clip-04-doomsday.mp4',
      poster: 'assets/media/poster-04-doomsday.webp'
    }
  ],

  proofGallery: [
    {
      id: 'x-analytics',
      tab: '海外 X 后台',
      title: '海外 X（推特）账号 @y10reo · 运营期后台截图',
      sub: '20 天运营期累计 140 万曝光 · 5,900 粉丝中有 4,200 名蓝 V（占 70% 以上）· 24 小时活跃粉 4,500',
      src: 'assets/proofs/x-analytics-140w.webp',
      alt: '海外 X（推特）账号 @y10reo 运营期后台截图：140 万曝光、4,200 蓝 V 粉丝'
    },
    {
      id: 'x-post',
      tab: '25 万爆款原帖',
      title: '单条工具实测原帖 · 25.09 万浏览',
      sub: '实测 Meta Muse 虚拟机硬件配置并与同档云主机比价 · 25.09 万浏览 · 551 收藏 / 202 评论',
      src: 'assets/proofs/x-post-250k.webp',
      alt: 'X 平台单条虚拟机参数实测原帖截图：25.09 万浏览'
    },
    {
      id: 'gemini-16h',
      tab: '抖音 16 小时曲线',
      title: 'Gemini 3 Pro 发布当日首测 · 抖音 16 小时后台',
      sub: '登上抖音社会榜第 37 位 · 单平台 16 小时 76.2 万播放、3.47 万赞，单小时最高 11.6 万，全网破百万',
      src: 'assets/proofs/gemini3-16h-76w.webp',
      alt: 'Gemini 3 Pro 首测视频上线 16 小时抖音后台曲线截图：76.2 万播放'
    }
  ],

  sophonCutMetrics: [
    {
      id: 'bounce',
      label: '2 秒跳出率',
      v6Num: 53.2,
      v7Num: 23.8,
      unit: '%',
      decimals: 1,
      accent: true,
      v6Note: '超过一半人开场就划走',
      v7Note: '直降 29.4 个百分点',
      v6Sub: '初版基准',
      v7Sub: '初版 53.2%'
    },
    {
      id: 'avg',
      label: '人均播放时长',
      v6Num: 8,
      v7Num: 35,
      unit: ' 秒',
      decimals: 0,
      accent: false,
      v6Note: '大多停在开头慢镜头',
      v7Note: '提高到 4.4 倍',
      v6Sub: '初版基准',
      v7Sub: '初版 8 秒'
    },
    {
      id: 'ret5',
      label: '5 秒完播率',
      v6Num: 28.0,
      v7Num: 58.08,
      unit: '%',
      decimals: 2,
      accent: false,
      v6Note: '画面偏暗、开场太慢',
      v7Note: '翻了一倍多',
      v6Sub: '初版基准',
      v7Sub: '初版 28.0%'
    },
    {
      id: 'complete',
      label: '整体完播率',
      v6Num: 1.5,
      v7Num: 19.8,
      unit: '%',
      decimals: 1,
      accent: true,
      v6Note: '215 秒结尾拖得太长',
      v7Note: '提高到 13.2 倍',
      v6Sub: '初版基准',
      v7Sub: '初版 1.5%'
    }
  ],

  sophonMeta: {
    v6Header: '初版 · 215 秒 · 上线 12 小时约 8,000 播放',
    v7Header: '终版 · 166 秒 · 抖音 30.5 万播放 / 1.3 万赞',
    v6Attr: '初版问题很直接：前 22 秒只有缓慢推进的桌面镜头，没有字幕也没有冲突，观众刷到就划走了；加上整体画面偏暗、结尾太长，完播率被压在 1.5%。',
    v7Attr: '改版只动最致命的三处：砍掉开头 30 秒慢铺垫，第 1 秒直接切进对撞机异常画面和轰鸣声；提亮暗部、拉高开场音量；收在两千战舰覆灭的高潮。终版发布时间从 12:00 调到 17:00，前 2 秒跳出率腰斩主要来自开场改剪。'
  },

  xPipelineSteps: [
    {
      num: '01',
      time: '每日 11:00',
      title: '抓 40+ 一手动态',
      short: '跳过二手搬运，只留官方发布和一手实测消息。',
      detailTitle: '多路同时抓一手信源，先筛掉水帖',
      detailBody: '每天固定时间从海外 AI 官方发布、开源动态和一线实测里筛出 40 多条新消息，去掉重复转发和标题党，挑出 20 个最值得发的话题。',
      sampleLabel: '为什么这样做',
      sampleText: '海外科技圈只认首发和干货，消息晚半天或者全是二手搬运，蓝 V 根本不会互动。'
    },
    {
      num: '02',
      time: '按个人文风',
      title: '自动写 20 条草稿',
      short: '按 50 篇高赞原稿整理出的模板改写，像真人说话。',
      detailTitle: '把高赞历史帖做成模板，去掉机器腔',
      detailBody: '我把之前互动最好的 50 篇原稿拆出句式和节奏，教给 AI 按我的口吻写次日 20 条草稿。读起来像真人随手记下的判断，没有常见 AI 套话。',
      sampleLabel: '实际效果',
      sampleText: '内容既能每天稳定产 20 条，又保住了个人辨识度，最终攒下 4,200 名付费蓝 V 粉丝。'
    },
    {
      num: '03',
      time: '自动配图',
      title: '抓原图并查链接',
      short: '配官方无水印原图，发之前自动检查图片打不打得开。',
      detailTitle: '拒绝糊图和裂图，把点击率守住',
      detailBody: '每条稿子自动找对应的官方高清图或实测截图，并逐张验证图片链接能正常打开，避免出现空白占位图或带别人水印的图。',
      sampleLabel: '避坑细节',
      sampleText: '信息流里大家先看图再看字，一张糊图就会把整条推文的点击率拖垮。'
    },
    {
      num: '04',
      time: '错峰发帖',
      title: '早晚两批定时发',
      short: '00:05 与 14:35 分批发布，6 条外链配 14 条纯图文。',
      detailTitle: '卡住海外活跃时段，同时防平台限流',
      detailBody: '写稿和发布拆开跑，按 00:05 和 14:35 两批定时发完。每天 20 条里严格控制最多 6 条带外链、14 条纯原生图文，防止发太多链接被平台降权。',
      sampleLabel: '跑出的结果',
      sampleText: '20 天运营期累计 140 万曝光，单条虚拟机配置对比实测冲到 25.09 万浏览。'
    }
  ]
};
