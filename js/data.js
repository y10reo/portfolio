window.PORTFOLIO_DATA = {
  reels: [
    {
      id: 'fleet',
      index: '01',
      label: '01 水滴击穿舰队',
      caption: '《三体·智子》全代码程序化渲染画面 · 零 AI 生图 · 抖音 30.5 万播放',
      video: 'assets/media/clip-01-fleet.mp4',
      poster: 'assets/media/poster-01-fleet.webp'
    },
    {
      id: 'collider',
      index: '02',
      label: '02 对撞干扰',
      caption: '《三体·智子》全代码程序化渲染画面 · 粒子对撞机干扰 · 零 AI 生图',
      video: 'assets/media/clip-02-collider.mp4',
      poster: 'assets/media/poster-02-collider.webp'
    }
  ],

  proofGallery: [
    {
      id: 'x-analytics',
      tab: '01 X 90天后台',
      title: 'X 账号 @y10reo · 90 天官方后台数据原图',
      sub: '累计 140 万曝光 · 5,900 粉丝中 4,200 蓝 V 认证（占比超 70%）· 4,500 近 24 小时活跃粉',
      src: 'assets/proofs/x-analytics-140w.webp',
      alt: 'X 账号 @y10reo 90 天后台真实数据截图：140 万曝光、4,200 蓝 V 认证粉丝'
    },
    {
      id: 'x-post',
      tab: '02 X 25万爆款帖',
      title: '单条工具实测爆款原帖 · 25.09 万自然浏览',
      sub: '源于抖音 Personal Agent 横评评论区追问 · Meta Muse 虚拟机参数一手实测 · 551 收藏 / 202 评论',
      src: 'assets/proofs/x-post-250k.webp',
      alt: 'X 平台单条虚拟机参数一手实测原帖截图：25.09 万浏览'
    },
    {
      id: 'gemini-16h',
      tab: '03 抖音 16h 曲线',
      title: 'Gemini 3 Pro 发布当日首测 · 抖音 16 小时流量趋势原图',
      sub: '登上抖音社会榜第 37 · 单平台 16 小时 76.2 万播放、3.47 万点赞，单小时峰值 11.6 万，全网累计播放超 100 万',
      src: 'assets/proofs/gemini3-16h-76w.webp',
      alt: 'Gemini 3 Pro 首测视频发布 16 小时抖音官方后台曲线原图：76.2 万播放'
    }
  ],

  sophonVersions: {
    v6: {
      meta: '第六版初发基准 · 215 秒（6,465 帧）· 响度 -13.5 LUFS · 12 小时约 8,000 播',
      attribution: '初发后台诊断结论：前 22 秒仅有静默台灯推进镜头且无核心字幕，信息流极易滑走；暗场偏沉且响度偏低（-13.5 LUFS），尾声留白段过长拖累整体完播。',
      metrics: [
        {
          label: '2 秒跳出率',
          prev: 'V6 初发基准',
          value: '53.2%',
          accent: false,
          delta: '半数观众开场即划走',
          deltaMuted: true,
          note: '开头近 30 秒慢铺垫，前 22 秒无核心字幕钩子'
        },
        {
          label: '人均播放时长',
          prev: 'V6 初发基准',
          value: '8秒',
          accent: false,
          delta: '停留在开场桌面镜头',
          deltaMuted: true,
          note: '观众尚未进入质子展开与对撞机核心悬疑'
        },
        {
          label: '5 秒完播率',
          prev: 'V6 初发基准',
          value: '28.0%',
          accent: false,
          delta: '暗场与低响度吃亏',
          deltaMuted: true,
          note: '信息流快划时画面反差不足，难以留住视线'
        },
        {
          label: '整体完播率',
          prev: 'V6 初发基准',
          value: '1.5%',
          accent: false,
          delta: '215 秒尾声拖长',
          deltaMuted: true,
          note: '评论区反馈高质但节奏偏慢，需精准手术式重剪'
        }
      ]
    },
    v7: {
      meta: '第七版终版改版 · 166 秒（4,995 帧）· 响度 -10.4 LUFS · 抖音 30.5 万播 / 1.3 万赞',
      attribution: '改版归因说明：砍掉开头约 30 秒慢铺垫并移植狂风与对撞轰鸣作开场钩子，整体响度拉升至 -10.4 LUFS（真峰值 -1.4 dBTP）、暗场局部提亮 11%–19%；如实注明终版发布时间由 12:00 调整至 17:00，2 秒跳出率腰斩属于纯内容钩子信号。',
      metrics: [
        {
          label: '2 秒跳出率',
          prev: 'V6 53.2% →',
          value: '23.8%',
          accent: true,
          delta: '直降 29.4pp · 纯内容钩子信号',
          deltaMuted: false,
          note: '从「全世界的加速器都疯了」前 1 秒强切入'
        },
        {
          label: '人均播放时长',
          prev: 'V6 8秒 →',
          value: '35秒',
          accent: false,
          delta: '提升 4.4 倍',
          deltaMuted: false,
          note: '观众完整进入质子展开与科技锁死主叙事'
        },
        {
          label: '5 秒完播率',
          prev: 'V6 28.0% →',
          value: '58.08%',
          accent: false,
          delta: '翻倍以上跃升',
          deltaMuted: false,
          note: '暗场提亮与 -10.4 LUFS 响度稳住前五秒'
        },
        {
          label: '整体完播率',
          prev: 'V6 1.5% →',
          value: '19.8%',
          accent: true,
          delta: '提升 13.2 倍 · 30.5 万播放',
          deltaMuted: false,
          note: '收束于两千艘战舰覆灭高潮，果断砍掉拖沓尾声'
        }
      ]
    }
  }
};
