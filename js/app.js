(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  /* ========================================================================
     1. 自适应吸顶导航（暗影 / 象牙主题实时切换 + 当前章节高亮）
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

  let currentReelIdx = 0; // 默认 01 水滴击穿舰队起播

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
      if (!Number.isNaN(idx)) activateReel(idx, true);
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
     3. 智子原声背景配乐控制器（03:06 校准循环轨 · 平滑淡入淡出）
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

  /* 默认起播；如遇浏览器冷启动拦截，则在页面首次交互或微信桥就绪时无缝起播 */
  startAudio(true);
  document.addEventListener('WeixinJSBridgeReady', () => {
    if (!userMutedManually) startAudio(true);
  }, false);

  /* ========================================================================
     4. 第二幕：《三体·智子》V6 / V7 巨幅点阵留存跃迁切换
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
        <div class="ret-metric-prev px">${m.prev}</div>
        <div class="ret-metric-val px${m.accent ? ' is-accent' : ''}">${m.value}</div>
        <div class="ret-metric-delta px${m.deltaMuted ? ' is-muted' : ''}">${m.delta}</div>
        <p class="ret-metric-note">${m.note}</p>
      </div>
    `).join('');
  }

  verButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const ver = btn.getAttribute('data-sophon-ver');
      if (ver) renderSophonVersion(ver);
    });
  });

  renderSophonVersion('v7');

  /* ========================================================================
     5. 多图可切换高清证据抽屉（支持第一幕 3 图连切 + 单图高清剧照放大）
     ======================================================================== */
  const drawer = document.getElementById('proof-drawer');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSub = document.getElementById('drawer-sub');
  const drawerTabsWrap = document.getElementById('drawer-tabs');
  const drawerImg = document.getElementById('drawer-img');
  const drawerPrevBtn = document.getElementById('drawer-prev');
  const drawerNextBtn = document.getElementById('drawer-next');
  const drawerCloseBtn = document.getElementById('drawer-close');

  let drawerMode = 'gallery'; // 'gallery' | 'single'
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
      <button type="button" class="drawer-tab px" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-gallery-idx="${i}">
        ${item.tab}
      </button>
    `).join('');

    drawerTabsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gallery-idx]');
      if (!btn) return;
      renderGalleryItem(Number(btn.getAttribute('data-gallery-idx')));
    });
  }

  document.querySelectorAll('[data-open-proof-gallery]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const start = Number(btn.getAttribute('data-open-proof-gallery')) || 0;
      openGalleryDrawer(start);
    });
  });

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openSingleDrawer(
        btn.getAttribute('data-lightbox-src'),
        btn.getAttribute('data-lightbox-title'),
        btn.getAttribute('data-lightbox-sub')
      );
    });
  });

  if (drawerPrevBtn) {
    drawerPrevBtn.addEventListener('click', () => {
      if (drawerMode === 'gallery') renderGalleryItem(drawerIndex - 1);
    });
  }
  if (drawerNextBtn) {
    drawerNextBtn.addEventListener('click', () => {
      if (drawerMode === 'gallery') renderGalleryItem(drawerIndex + 1);
    });
  }
  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener('click', closeDrawer);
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

  /* ========================================================================
     6. 一键复制联络信息 + 轻提示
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
     7. 克制 GSAP 滚屏浮现（严格保护可见性，绝不卡死在 opacity: 0）
     ======================================================================== */
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll('.reveal').forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 22, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          ease: 'power2.out',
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
