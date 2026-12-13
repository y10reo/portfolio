(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  /* ========================================================================
     0. 极轻机械阻尼微响（纯 Web Audio API 合成，零外部音频，严格跟随原声开关）
     ======================================================================== */
  let audioCtx = null;
  function playTactileClick(soft) {
    const bgm = document.getElementById('bgm-audio');
    if (!bgm || bgm.paused) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(soft ? 620 : 880, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.022);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(soft ? 900 : 1250, now);
      filter.Q.setValueAtTime(1.4, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(soft ? 0.032 : 0.048, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch (_) {}
  }

  /* ========================================================================
     1. 自适应吸顶导航（当前章节高亮）
     ======================================================================== */
  const siteNav = document.getElementById('site-nav');
  const themedSections = Array.from(document.querySelectorAll('[data-theme]'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  let navTicking = false;
  function syncNavTheme() {
    navTicking = false;
    const probeY = 48;
    let activeTheme = 'dark';
    let activeId = '';

    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        activeTheme = sec.getAttribute('data-theme') || 'dark';
        if (sec.id) activeId = sec.id;
        break;
      }
    }

    if (siteNav && siteNav.getAttribute('data-nav-theme') !== activeTheme) {
      siteNav.setAttribute('data-nav-theme', activeTheme);
    }

    for (const link of navLinks) {
      const targetId = link.getAttribute('href').slice(1);
      link.classList.toggle('is-current', targetId === activeId);
    }
  }

  window.addEventListener('scroll', () => {
    if (!navTicking) {
      navTicking = true;
      window.requestAnimationFrame(syncNavTheme);
    }
  }, { passive: true });
  window.addEventListener('resize', syncNavTheme, { passive: true });
  syncNavTheme();

  /* ========================================================================
     2. 首屏双幕电影银幕平滑循环（01 水滴击穿舰队 → 02 对撞干扰）
     ======================================================================== */
  const reelLayers = Array.from(document.querySelectorAll('.cinema-layer'));
  const reelVideos = reelLayers.map((layer) => layer.querySelector('video'));
  const reelTabs = Array.from(document.querySelectorAll('.reel-tab'));
  const reelCaptionEl = document.getElementById('cinema-caption-text');
  const reelProgressBar = document.getElementById('cinema-progress-bar');

  let currentReelIdx = 0;

  function activateReel(idx, shouldPlay) {
    const targetIdx = (idx + reelLayers.length) % reelLayers.length;
    currentReelIdx = targetIdx;

    reelLayers.forEach((layer, i) => {
      const active = i === targetIdx;
      layer.classList.toggle('is-active', active);
      const vid = reelVideos[i];
      if (!vid) return;
      if (active) {
        try { vid.currentTime = 0; } catch (_) {}
        if (shouldPlay) {
          const p = vid.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } else {
        vid.pause();
      }
    });

    reelTabs.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', i === targetIdx ? 'true' : 'false');
    });

    if (reelCaptionEl && DATA.reels[targetIdx]) {
      reelCaptionEl.textContent = DATA.reels[targetIdx].caption;
    }

    if (reelProgressBar) {
      reelProgressBar.style.width = '0%';
    }
  }

  reelTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-reel-idx'));
      if (!Number.isNaN(idx)) {
        playTactileClick(false);
        activateReel(idx, true);
      }
    });
  });

  reelVideos.forEach((vid, i) => {
    if (!vid) return;
    vid.addEventListener('ended', () => {
      if (i === currentReelIdx) {
        activateReel((currentReelIdx + 1) % reelLayers.length, true);
      }
    });
    vid.addEventListener('timeupdate', () => {
      if (i === currentReelIdx && reelProgressBar && vid.duration > 0) {
        const pct = Math.min(100, (vid.currentTime / vid.duration) * 100);
        reelProgressBar.style.width = pct.toFixed(1) + '%';
      }
    });
  });

  activateReel(0, true);

  /* ========================================================================
     3. 智子原声背景配乐控制器（默认起播 + 首次交互无缝解锁）
     ======================================================================== */
  const bgmAudio = document.getElementById('bgm-audio');
  const audioToggleBtn = document.getElementById('audio-toggle');
  const audioLabelEl = document.getElementById('audio-label');
  const TARGET_VOL = 0.34;
  const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'keydown', 'click'];
  let audioFadeTimer = null;
  let userEnabledAudio = false;
  let userMutedManually = false;
  let unlockArmed = false;

  function setAudioUI(playing) {
    if (!audioToggleBtn) return;
    audioToggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    if (audioLabelEl) {
      audioLabelEl.textContent = playing ? '原声播放中' : '智子原声';
    }
  }

  function fadeAudio(toVol, durationMs, onDone) {
    if (!bgmAudio) return;
    if (audioFadeTimer) {
      clearInterval(audioFadeTimer);
      audioFadeTimer = null;
    }
    const startVol = bgmAudio.volume;
    const steps = 16;
    const stepMs = Math.max(16, Math.round(durationMs / steps));
    let step = 0;

    audioFadeTimer = setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      bgmAudio.volume = Math.max(0, Math.min(1, startVol + (toVol - startVol) * t));
      if (t >= 1) {
        clearInterval(audioFadeTimer);
        audioFadeTimer = null;
        if (onDone) onDone();
      }
    }, stepMs);
  }

  function handleFirstInteraction(e) {
    if (userMutedManually || !bgmAudio || !bgmAudio.paused) {
      disarmAutoUnlock();
      return;
    }
    if (audioToggleBtn && e && e.target && audioToggleBtn.contains(e.target)) {
      return;
    }
    startAudio(false);
  }

  function armAutoUnlock() {
    if (unlockArmed || userMutedManually) return;
    unlockArmed = true;
    UNLOCK_EVENTS.forEach((evt) => {
      document.addEventListener(evt, handleFirstInteraction, { capture: true, passive: true });
    });
  }

  function disarmAutoUnlock() {
    if (!unlockArmed) return;
    unlockArmed = false;
    UNLOCK_EVENTS.forEach((evt) => {
      document.removeEventListener(evt, handleFirstInteraction, { capture: true });
    });
  }

  function startAudio(fromAuto) {
    if (!bgmAudio) return;
    if (!bgmAudio.paused) {
      if (bgmAudio.volume > TARGET_VOL) bgmAudio.volume = TARGET_VOL;
      userEnabledAudio = true;
      disarmAutoUnlock();
      setAudioUI(true);
      return;
    }
    bgmAudio.volume = 0;
    const p = bgmAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        userEnabledAudio = true;
        userMutedManually = false;
        disarmAutoUnlock();
        setAudioUI(true);
        fadeAudio(TARGET_VOL, 650);
      }).catch(() => {
        setAudioUI(false);
        if (fromAuto && !userMutedManually) {
          armAutoUnlock();
        }
      });
    } else {
      userEnabledAudio = true;
      userMutedManually = false;
      disarmAutoUnlock();
      setAudioUI(true);
      fadeAudio(TARGET_VOL, 650);
    }
  }

  function stopAudio() {
    if (!bgmAudio) return;
    userEnabledAudio = false;
    userMutedManually = true;
    disarmAutoUnlock();
    setAudioUI(false);
    fadeAudio(0, 320, () => {
      bgmAudio.pause();
    });
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      if (bgmAudio && !bgmAudio.paused) {
        stopAudio();
      } else {
        startAudio(false);
      }
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!bgmAudio || !userEnabledAudio) return;
    if (document.hidden) {
      bgmAudio.pause();
    } else {
      const p = bgmAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  });

  startAudio(true);
  document.addEventListener('WeixinJSBridgeReady', () => {
    if (!userMutedManually) startAudio(true);
  }, false);

  /* ========================================================================
     4. 60fps SVG 示波器跟手扫描游标（轨道 A 柱面磁吸 + 轨道 B 曲线数学求交）
     ======================================================================== */
  function initXPulseScrubber() {
    const svg = document.getElementById('svg-x-pulse');
    const readout = document.getElementById('x-scrubber-readout');
    const crosshair = document.getElementById('x-crosshair');
    const dot = document.getElementById('x-focus-dot');
    if (!svg || !readout || !crosshair || !dot) return;

    const bars = Array.from(svg.querySelectorAll('.x-bar')).map((el) => ({
      el,
      cx: Number(el.getAttribute('data-cx')),
      top: Number(el.getAttribute('data-top')),
      date: el.getAttribute('data-date') || '',
      note: el.getAttribute('data-note') || '',
      proofIdx: el.getAttribute('data-proof-idx')
    }));
    if (!bars.length) return;

    const defaultText = readout.textContent;
    let activeBar = null;
    let rafId = 0;

    function focusBar(bar) {
      if (activeBar === bar) return;
      if (activeBar) activeBar.el.classList.remove('is-hovered');
      activeBar = bar;
      bar.el.classList.add('is-hovered');
      crosshair.setAttribute('x1', String(bar.cx));
      crosshair.setAttribute('x2', String(bar.cx));
      dot.setAttribute('cx', String(bar.cx));
      dot.setAttribute('cy', String(bar.top));
      readout.textContent = `${bar.date} · ${bar.note}`;
    }

    function resetBar() {
      if (activeBar) {
        activeBar.el.classList.remove('is-hovered');
        activeBar = null;
      }
      crosshair.setAttribute('x1', '388');
      crosshair.setAttribute('x2', '388');
      dot.setAttribute('cx', '388');
      dot.setAttribute('cy', '44');
      readout.textContent = defaultText;
    }

    svg.addEventListener('pointermove', (e) => {
      const clientX = e.clientX;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const rect = svg.getBoundingClientRect();
        if (rect.width <= 0) return;
        const svgX = ((clientX - rect.left) / rect.width) * 680;
        let nearest = bars[0];
        let minDist = Math.abs(svgX - nearest.cx);
        for (let i = 1; i < bars.length; i += 1) {
          const d = Math.abs(svgX - bars[i].cx);
          if (d < minDist) {
            minDist = d;
            nearest = bars[i];
          }
        }
        focusBar(nearest);
      });
    }, { passive: true });

    svg.addEventListener('pointerleave', () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resetBar();
    });

    svg.addEventListener('click', () => {
      if (activeBar && activeBar.proofIdx !== null && activeBar.proofIdx !== '') {
        playTactileClick(false);
        openGalleryDrawer(Number(activeBar.proofIdx));
      }
    });
  }

  function initGeminiCurveScrubber() {
    const svg = document.getElementById('svg-gemini-curve');
    const path = document.getElementById('g-curve-path');
    const readout = document.getElementById('g-scrubber-readout');
    const crosshair = document.getElementById('g-crosshair');
    const dot = document.getElementById('g-focus-dot');
    const halo = document.getElementById('g-focus-halo');
    if (!svg || !path || !readout || !crosshair || !dot) return;

    const totalLen = path.getTotalLength();
    const samples = [];
    const N = 120;
    for (let i = 0; i <= N; i += 1) {
      const pt = path.getPointAtLength((i / N) * totalLen);
      samples.push({ x: pt.x, y: pt.y });
    }

    const defaultText = readout.textContent;
    let rafId = 0;

    function describeTime(svgX) {
      const ratio = Math.max(0, Math.min(1, (svgX - 45) / (650 - 45)));
      const totalMins = Math.round(3 * 60 + ratio * 17 * 60);
      const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
      const mm = String(Math.floor((totalMins % 60) / 10) * 10).padStart(2, '0');
      if (ratio < 0.16) return `${hh}:${mm} · 发布当日首测上线起跑`;
      if (ratio < 0.42) return `${hh}:${mm} · 新模型自然搜索流爬坡`;
      if (ratio < 0.78) return `${hh}:${mm} · 推荐流放量，逼近热点榜`;
      if (ratio < 0.91) return `19:00 附近 · 单小时峰值 11.6 万播`;
      return `20:00 · 16h 累计 76.2 万播 / 3.47 万赞（抖音社会榜第 37）`;
    }

    svg.addEventListener('pointermove', (e) => {
      const clientX = e.clientX;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const rect = svg.getBoundingClientRect();
        if (rect.width <= 0) return;
        const svgX = Math.max(45, Math.min(650, ((clientX - rect.left) / rect.width) * 680));
        let nearest = samples[0];
        let minDist = Math.abs(svgX - nearest.x);
        for (let i = 1; i < samples.length; i += 1) {
          const d = Math.abs(svgX - samples[i].x);
          if (d < minDist) {
            minDist = d;
            nearest = samples[i];
          }
        }
        crosshair.setAttribute('x1', nearest.x.toFixed(1));
        crosshair.setAttribute('x2', nearest.x.toFixed(1));
        dot.setAttribute('cx', nearest.x.toFixed(1));
        dot.setAttribute('cy', nearest.y.toFixed(1));
        if (halo) {
          halo.setAttribute('cx', nearest.x.toFixed(1));
          halo.setAttribute('cy', nearest.y.toFixed(1));
        }
        readout.textContent = describeTime(nearest.x);
      });
    }, { passive: true });

    svg.addEventListener('pointerleave', () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      crosshair.setAttribute('x1', '580');
      crosshair.setAttribute('x2', '580');
      dot.setAttribute('cx', '580');
      dot.setAttribute('cy', '24');
      if (halo) {
        halo.setAttribute('cx', '580');
        halo.setAttribute('cy', '24');
      }
      readout.textContent = defaultText;
    });
  }

  /* ========================================================================
     5. 第二幕：《三体·智子》V6 / V7 编辑衬线留存跃迁切换
     ======================================================================== */
  const verButtons = Array.from(document.querySelectorAll('[data-sophon-ver]'));
  const retentionMetaEl = document.getElementById('sophon-ver-meta');
  const retentionGridEl = document.getElementById('sophon-retention-grid');
  const retentionAttrEl = document.getElementById('sophon-attribution');

  function renderSophonVersion(verKey) {
    const pack = DATA.sophonVersions[verKey];
    if (!pack || !retentionGridEl) return;

    verButtons.forEach((btn) => {
      btn.setAttribute('aria-selected', btn.getAttribute('data-sophon-ver') === verKey ? 'true' : 'false');
    });

    if (retentionMetaEl) retentionMetaEl.textContent = pack.meta;
    if (retentionAttrEl) retentionAttrEl.textContent = pack.attribution;

    retentionGridEl.innerHTML = pack.metrics.map((m) => `
      <div class="ret-metric">
        <div class="ret-metric-label">${m.label}</div>
        <div class="ret-metric-prev">${m.prev}</div>
        <div class="ret-metric-val${m.accent ? ' is-accent' : ''}">${m.value}</div>
        <div class="ret-metric-delta${m.deltaMuted ? ' is-muted' : ''}">${m.delta}</div>
        <p class="ret-metric-note">${m.note}</p>
      </div>
    `).join('');
  }

  verButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ver = btn.getAttribute('data-sophon-ver');
      if (ver) {
        playTactileClick(false);
        renderSophonVersion(ver);
      }
    });
  });

  renderSophonVersion('v7');

  /* ========================================================================
     6. 多图可切换高清证据抽屉（支持第一幕 3 图连切 + 单图高清剧照放大）
     ======================================================================== */
  const drawer = document.getElementById('proof-drawer');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSub = document.getElementById('drawer-sub');
  const drawerTabsWrap = document.getElementById('drawer-tabs');
  const drawerImg = document.getElementById('drawer-img');
  const drawerPrevBtn = document.getElementById('drawer-prev');
  const drawerNextBtn = document.getElementById('drawer-next');
  const drawerCloseBtn = document.getElementById('drawer-close');

  let drawerMode = 'gallery';
  let drawerIndex = 0;

  function renderGalleryItem(idx) {
    const list = DATA.proofGallery;
    drawerIndex = (idx + list.length) % list.length;
    const item = list[drawerIndex];
    if (!item) return;

    drawerTitle.textContent = item.title;
    drawerSub.textContent = item.sub;
    drawerImg.src = item.src;
    drawerImg.alt = item.alt;

    Array.from(drawerTabsWrap.querySelectorAll('.drawer-tab')).forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === drawerIndex ? 'true' : 'false');
    });
  }

  function openGalleryDrawer(startIdx) {
    drawerMode = 'gallery';
    drawerTabsWrap.style.display = 'flex';
    drawerPrevBtn.style.display = 'inline-flex';
    drawerNextBtn.style.display = 'inline-flex';
    renderGalleryItem(startIdx || 0);
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function openSingleDrawer(src, title, sub) {
    drawerMode = 'single';
    drawerTabsWrap.style.display = 'none';
    drawerPrevBtn.style.display = 'none';
    drawerNextBtn.style.display = 'none';
    drawerTitle.textContent = title || '高清原帧预览';
    drawerSub.textContent = sub || '';
    drawerImg.src = src;
    drawerImg.alt = title || '高清原帧预览';
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (drawerTabsWrap) {
    drawerTabsWrap.innerHTML = DATA.proofGallery.map((item, i) => `
      <button type="button" class="drawer-tab" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-gallery-idx="${i}">
        ${item.tab}
      </button>
    `).join('');

    drawerTabsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gallery-idx]');
      if (!btn) return;
      playTactileClick(true);
      renderGalleryItem(Number(btn.getAttribute('data-gallery-idx')));
    });
  }

  document.querySelectorAll('[data-open-proof-gallery]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTactileClick(false);
      const start = Number(btn.getAttribute('data-open-proof-gallery')) || 0;
      openGalleryDrawer(start);
    });
  });

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTactileClick(true);
      openSingleDrawer(
        btn.getAttribute('data-lightbox-src'),
        btn.getAttribute('data-lightbox-title'),
        btn.getAttribute('data-lightbox-sub')
      );
    });
  });

  if (drawerPrevBtn) {
    drawerPrevBtn.addEventListener('click', () => {
      playTactileClick(true);
      if (drawerMode === 'gallery') renderGalleryItem(drawerIndex - 1);
    });
  }
  if (drawerNextBtn) {
    drawerNextBtn.addEventListener('click', () => {
      playTactileClick(true);
      if (drawerMode === 'gallery') renderGalleryItem(drawerIndex + 1);
    });
  }
  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', () => {
      playTactileClick(true);
      closeDrawer();
    });
  }
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer || e.target.classList.contains('drawer-stage')) {
        closeDrawer();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeDrawer();
    } else if (e.key === 'ArrowLeft' && drawerMode === 'gallery') {
      renderGalleryItem(drawerIndex - 1);
    } else if (e.key === 'ArrowRight' && drawerMode === 'gallery') {
      renderGalleryItem(drawerIndex + 1);
    }
  });

  initXPulseScrubber();
  initGeminiCurveScrubber();

  /* ========================================================================
     7. 一键复制联络信息 + 轻提示
     ======================================================================== */
  const toastEl = document.getElementById('copy-toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2000);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      playTactileClick(true);
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || '内容';
      try {
        await navigator.clipboard.writeText(value);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(`已复制${label}：${value}`);
    });
  });

  /* ========================================================================
     8. 克制阻尼 GSAP 滚屏浮现（绝不卡死在 opacity: 0）
     ======================================================================== */
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll('.reveal').forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 18, opacity: 0.94 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true
          }
        }
      );
    });
  }
})();
