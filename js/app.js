(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* ========================================================================
     1. 桌面端语境磁性光标（移动端与 reduced-motion 自动跳过）
     ======================================================================== */
  function initCustomCursor() {
    if (!isFinePointer || prefersReduced) return;
    const ring = document.getElementById('cursor-ring');
    const dot = document.getElementById('cursor-dot');
    const label = document.getElementById('cursor-label');
    if (!ring || !dot || !label) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        ring.classList.add('is-visible');
        dot.classList.add('is-visible');
      }

      const target = e.target && e.target.closest ? e.target.closest('[data-cursor]') : null;
      if (target) {
        const text = target.getAttribute('data-cursor') || '';
        label.textContent = text;
        ring.classList.add('is-active');
      } else {
        ring.classList.remove('is-active');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      visible = false;
      ring.classList.remove('is-visible', 'is-active');
      dot.classList.remove('is-visible');
    });

    window.addEventListener('scroll', () => {
      ring.classList.remove('is-active');
    }, { passive: true });

    function tick() {
      if (visible) {
        ringX += (mouseX - ringX) * 0.18;
        ringY += (mouseY - ringY) * 0.18;
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  /* ========================================================================
     2. 序幕 60fps「水滴引力场」星尘 Canvas（离屏自动暂停）
     ======================================================================== */
  function initGravityCanvas() {
    const canvas = document.getElementById('gravity-canvas');
    const hero = document.getElementById('top');
    if (!canvas || !hero || prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let running = true;
    let rafId = 0;

    function buildParticles() {
      const count = width < 768 ? 55 : 135;
      particles = [];
      for (let i = 0; i < count; i += 1) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        particles.push({
          ox: x,
          oy: y,
          x,
          y,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.16,
          r: Math.random() * 1.6 + 0.5,
          a: Math.random() * 0.45 + 0.18,
          warm: Math.random() > 0.72
        });
      }
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    }

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      pointer.active = false;
    });

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      const radius = 190;
      const radiusSq = radius * radius;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.ox += p.vx;
        p.oy += p.vy;
        if (p.ox < 0) p.ox = width;
        if (p.ox > width) p.ox = 0;
        if (p.oy < 0) p.oy = height;
        if (p.oy > height) p.oy = 0;

        let tx = p.ox;
        let ty = p.oy;
        let pull = 0;

        if (pointer.active) {
          const dx = pointer.x - p.ox;
          const dy = pointer.y - p.oy;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 4) {
            const dist = Math.sqrt(distSq);
            pull = 1 - dist / radius;
            // 强相互作用力引力弯折：切向偏转 + 轻微内吸
            const angle = Math.atan2(dy, dx);
            tx = p.ox + Math.cos(angle + 0.55) * pull * 34;
            ty = p.oy + Math.sin(angle + 0.55) * pull * 34;

            if (pull > 0.36) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.strokeStyle = `rgba(255, 85, 34, ${(pull * 0.22).toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }

        p.x += (tx - p.x) * 0.14;
        p.y += (ty - p.y) * 0.14;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + pull * 1.1, 0, Math.PI * 2);
        if (pull > 0.25 || p.warm) {
          ctx.fillStyle = `rgba(255, 168, 118, ${(Math.min(0.95, p.a + pull * 0.5)).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(246, 245, 241, ${(p.a + pull * 0.35).toFixed(3)})`;
        }
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const visible = entries[0] && entries[0].isIntersecting;
        if (visible && !running) {
          running = true;
          rafId = window.requestAnimationFrame(frame);
        } else if (!visible && running) {
          running = false;
          if (rafId) window.cancelAnimationFrame(rafId);
        }
      }, { threshold: 0.02 });
      io.observe(hero);
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    rafId = window.requestAnimationFrame(frame);
  }

  /* ========================================================================
     3. 全局建筑标尺导航（明暗反相 + 实时滚屏百分比 + 章节高亮）
     ======================================================================== */
  const siteNav = document.getElementById('site-nav');
  const themedSections = Array.from(document.querySelectorAll('[data-theme]'));
  const chapterAnchors = Array.from(document.querySelectorAll('.nav-chapters a[data-chapter]'));
  const scrollPctEl = document.getElementById('scroll-pct');
  const navFillEl = document.getElementById('nav-progress-fill');

  let navRaf = false;
  function syncNav() {
    navRaf = false;
    const scrollY = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(100, Math.round((scrollY / maxScroll) * 100)));

    if (scrollPctEl) scrollPctEl.textContent = String(pct).padStart(2, '0') + '%';
    if (navFillEl) navFillEl.style.width = pct + '%';

    const probeY = 58;
    let activeTheme = 'dark';
    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        activeTheme = sec.getAttribute('data-theme') || 'dark';
        break;
      }
    }
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
      const footer = document.getElementById('contact');
      if (footer && footer.getBoundingClientRect().top <= window.innerHeight * 0.45) {
        activeTheme = 'light';
      }
    }
    if (siteNav && siteNav.getAttribute('data-nav-theme') !== activeTheme) {
      siteNav.setAttribute('data-nav-theme', activeTheme);
    }

    const midProbe = Math.min(window.innerHeight * 0.38, 320);
    let activeId = '';
    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= midProbe && rect.bottom > midProbe) {
        activeId = sec.id || '';
        break;
      }
    }
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      activeId = 'contact';
    }
    for (const a of chapterAnchors) {
      a.classList.toggle('is-current', a.getAttribute('data-chapter') === activeId);
    }
  }

  window.addEventListener('scroll', () => {
    if (!navRaf) {
      navRaf = true;
      window.requestAnimationFrame(syncNav);
    }
  }, { passive: true });
  window.addEventListener('resize', syncNav, { passive: true });
  syncNav();

  /* ========================================================================
     4. 《三体·智子》原声配乐（严格默认静音，仅访客主动点击开启）
     ======================================================================== */
  const bgmAudio = document.getElementById('bgm-audio');
  const audioToggleBtn = document.getElementById('audio-toggle');
  const audioLabelEl = document.getElementById('audio-label');
  const TARGET_VOL = 0.34;
  let audioFadeTimer = null;
  let audioWanted = false;

  function setAudioUI(playing) {
    if (!audioToggleBtn) return;
    audioToggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    if (audioLabelEl) {
      audioLabelEl.textContent = playing ? '原声播放中' : '开启《智子》原声';
    }
  }

  function fadeAudio(toVol, durationMs, onDone) {
    if (!bgmAudio) return;
    if (audioFadeTimer) {
      clearInterval(audioFadeTimer);
      audioFadeTimer = null;
    }
    const startVol = bgmAudio.volume;
    const steps = 14;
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

  if (audioToggleBtn && bgmAudio) {
    audioToggleBtn.addEventListener('click', () => {
      if (!bgmAudio.paused) {
        audioWanted = false;
        setAudioUI(false);
        fadeAudio(0, 260, () => bgmAudio.pause());
      } else {
        audioWanted = true;
        bgmAudio.volume = 0;
        const p = bgmAudio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            setAudioUI(true);
            fadeAudio(TARGET_VOL, 500);
          }).catch(() => {
            audioWanted = false;
            setAudioUI(false);
          });
        } else {
          setAudioUI(true);
          fadeAudio(TARGET_VOL, 500);
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (!audioWanted) return;
      if (document.hidden) {
        bgmAudio.pause();
      } else {
        const p = bgmAudio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
  }

  /* ========================================================================
     5. 第一幕 1A：Apple 级 4 片段固定银幕编排（滚屏切换 + 点击直选）
     ======================================================================== */
  function initSophonCinema() {
    const track = document.getElementById('cinema-track');
    const layers = Array.from(document.querySelectorAll('.cinema-layer'));
    const videos = layers.map((l) => l.querySelector('video'));
    const tabs = Array.from(document.querySelectorAll('.reel-btn'));
    const tcEl = document.getElementById('cinema-tc');
    const captionEl = document.getElementById('cinema-scene-caption');
    const scrubFill = document.getElementById('cinema-scrub-fill');
    const reels = DATA.reels || [];
    if (!layers.length || !reels.length) return;

    let currentIdx = -1;
    let manualLockUntil = 0;

    function activateScene(idx) {
      const safeIdx = Math.max(0, Math.min(reels.length - 1, idx));
      if (safeIdx === currentIdx) return;
      currentIdx = safeIdx;

      layers.forEach((layer, i) => {
        const active = i === safeIdx;
        layer.classList.toggle('is-active', active);
        const vid = videos[i];
        if (!vid) return;
        if (active) {
          if (!prefersReduced) {
            const p = vid.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        } else {
          vid.pause();
        }
      });

      tabs.forEach((btn, i) => {
        btn.setAttribute('aria-selected', i === safeIdx ? 'true' : 'false');
      });

      const info = reels[safeIdx];
      if (tcEl) tcEl.textContent = info.timecode;
      if (captionEl) captionEl.textContent = info.caption;
      if (scrubFill) scrubFill.style.width = `${((safeIdx + 1) / reels.length) * 100}%`;
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-reel-idx'));
        if (!Number.isNaN(idx)) {
          manualLockUntil = Date.now() + 2600;
          activateScene(idx);
        }
      });
    });

    activateScene(0);

    // 桌面端滚屏驱动 4 片段平滑编排与轻微 Z 轴推近
    if (!prefersReduced && window.ScrollTrigger && track) {
      window.ScrollTrigger.matchMedia({
        '(min-width: 769px)': function () {
          window.ScrollTrigger.create({
            trigger: track,
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
              const p = self.progress;
              if (scrubFill) {
                scrubFill.style.width = `${Math.max(12, Math.round(p * 100))}%`;
              }
              const zoom = 1.01 + p * 0.06;
              track.style.setProperty('--cinema-zoom', zoom.toFixed(3));
              if (Date.now() > manualLockUntil) {
                const idx = Math.min(reels.length - 1, Math.floor(p * reels.length));
                activateScene(idx);
              }
            }
          });
        }
      });
    }
  }

  /* ========================================================================
     6. 第一幕 1B：物理可拖拽「初版 → 终版」剪辑对比台 + 实时数字插值
     ======================================================================== */
  function initCutDeck() {
    const deck = document.getElementById('cut-deck');
    const rangeInput = document.getElementById('cut-range-input');
    const maskEl = document.getElementById('cut-track-mask');
    const playheadEl = document.getElementById('cut-playhead');
    const badgeEl = document.getElementById('cut-mode-badge');
    const metaEl = document.getElementById('cut-meta-text');
    const attrEl = document.getElementById('cut-attribution');
    const metricsRow = document.getElementById('cut-metrics-row');
    const presetBtns = Array.from(document.querySelectorAll('[data-cut-preset]'));
    const metrics = DATA.sophonCutMetrics || [];
    const meta = DATA.sophonMeta || {};
    if (!deck || !rangeInput || !metricsRow || !metrics.length) return;

    // 渲染骨架一次，拖动时只更新数字文本（零 DOM 重建，60fps 丝滑）
    metricsRow.innerHTML = metrics.map((m) => `
      <div class="cut-metric-cell" data-metric-id="${m.id}">
        <div class="cm-label">${m.label}</div>
        <div class="cm-value din${m.accent ? ' is-accent' : ''}" data-val></div>
        <div class="cm-delta" data-delta></div>
        <div class="cm-prev" data-prev></div>
      </div>
    `).join('');

    const cells = metrics.map((m) => {
      const root = metricsRow.querySelector(`[data-metric-id="${m.id}"]`);
      return {
        m,
        valEl: root.querySelector('[data-val]'),
        deltaEl: root.querySelector('[data-delta]'),
        prevEl: root.querySelector('[data-prev]')
      };
    });

    let currentVal = 100;
    let animRaf = 0;

    function applyProgress(rawPct) {
      const pct = Math.max(0, Math.min(100, rawPct));
      currentVal = pct;
      const t = pct / 100;
      const isV7 = t >= 0.5;

      deck.setAttribute('data-mode', isV7 ? 'v7' : 'v6');
      if (maskEl) maskEl.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
      if (playheadEl) playheadEl.style.left = `${pct.toFixed(2)}%`;

      if (badgeEl) {
        badgeEl.textContent = pct <= 4 ? 'DRAFT · V6' : (pct >= 96 ? 'FINAL · V7' : `MIX · ${Math.round(pct)}%`);
      }
      if (metaEl) metaEl.textContent = isV7 ? meta.v7Header : meta.v6Header;
      if (attrEl) attrEl.textContent = isV7 ? meta.v7Attr : meta.v6Attr;

      presetBtns.forEach((btn) => {
        const target = Number(btn.getAttribute('data-cut-preset'));
        const selected = (target === 0 && !isV7) || (target === 100 && isV7);
        btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      });

      cells.forEach(({ m, valEl, deltaEl, prevEl }) => {
        const interp = m.v6Num + (m.v7Num - m.v6Num) * t;
        const formatted = m.decimals > 0 ? interp.toFixed(m.decimals) : String(Math.round(interp));
        valEl.textContent = `${formatted}${m.unit}`;
        valEl.classList.toggle('is-accent', m.accent && isV7);
        deltaEl.textContent = isV7 ? m.v7Note : m.v6Note;
        deltaEl.classList.toggle('is-muted', !isV7);
        prevEl.textContent = isV7 ? m.v7Sub : m.v6Sub;
      });
    }

    function animateTo(targetPct) {
      if (animRaf) window.cancelAnimationFrame(animRaf);
      if (prefersReduced) {
        rangeInput.value = String(targetPct);
        applyProgress(targetPct);
        return;
      }
      const start = currentVal;
      const diff = targetPct - start;
      const t0 = performance.now();
      const dur = 420;

      function step(now) {
        const u = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - u, 3);
        const next = start + diff * eased;
        rangeInput.value = String(Math.round(next));
        applyProgress(next);
        if (u < 1) {
          animRaf = window.requestAnimationFrame(step);
        } else {
          animRaf = 0;
        }
      }
      animRaf = window.requestAnimationFrame(step);
    }

    rangeInput.addEventListener('input', () => {
      if (animRaf) {
        window.cancelAnimationFrame(animRaf);
        animRaf = 0;
      }
      applyProgress(Number(rangeInput.value));
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.getAttribute('data-cut-preset'));
        if (!Number.isNaN(target)) animateTo(target);
      });
    });

    applyProgress(100);
  }

  /* ========================================================================
     7. 第一幕 1C：封面 3D 微透视跟随
     ======================================================================== */
  function initCoverTilt() {
    if (!isFinePointer || prefersReduced) return;
    const frame = document.getElementById('cover-tilt-frame');
    if (!frame) return;

    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `perspective(1000px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg)`;
    }, { passive: true });

    frame.addEventListener('pointerleave', () => {
      frame.style.transform = '';
    });
  }

  /* ========================================================================
     8. 第二幕：Locomotive 横向滚屏 4 步工作流（移动端自动退化为原生横滑）
     ======================================================================== */
  function initHorizontalPipeline() {
    const pinOuter = document.getElementById('x-pipeline-pin');
    const viewport = document.getElementById('hpipe-viewport');
    const track = document.getElementById('hpipe-track');
    const jumpWrap = document.getElementById('hpipe-jump-tabs');
    const readoutEl = document.getElementById('hpipe-step-readout');
    const railFill = document.getElementById('hpipe-rail-fill');
    const steps = DATA.xPipelineSteps || [];
    if (!pinOuter || !viewport || !track || !steps.length) return;

    track.innerHTML = steps.map((s) => `
      <article class="hpipe-panel" data-step-num="${s.num}">
        <div class="hp-left">
          <div class="hp-watermark din">${s.num}</div>
          <div>
            <div class="hp-time">${s.time}</div>
            <h3 class="hp-title">${s.title}</h3>
            <p class="hp-short">${s.short}</p>
          </div>
        </div>
        <div class="hp-right">
          <div>
            <div class="hp-detail-title">${s.detailTitle}</div>
            <p class="hp-detail-body">${s.detailBody}</p>
          </div>
          <div class="hp-note">
            <b>${s.sampleLabel}</b>
            <span>${s.sampleText}</span>
          </div>
        </div>
      </article>
    `).join('');

    if (jumpWrap) {
      jumpWrap.innerHTML = steps.map((s, i) => `
        <button type="button" class="hpipe-jump-btn din" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-jump-idx="${i}">
          ${s.num}
        </button>
      `).join('');
    }

    const jumpBtns = jumpWrap ? Array.from(jumpWrap.querySelectorAll('.hpipe-jump-btn')) : [];
    let hScrollTrigger = null;

    function setStepUI(idx, progressRatio) {
      const safe = Math.max(0, Math.min(steps.length - 1, idx));
      if (readoutEl) readoutEl.textContent = `${steps[safe].num} / 0${steps.length}`;
      jumpBtns.forEach((b, i) => b.setAttribute('aria-selected', i === safe ? 'true' : 'false'));
      if (railFill) {
        const pct = typeof progressRatio === 'number'
          ? Math.max(12, Math.round(progressRatio * 100))
          : Math.round(((safe + 1) / steps.length) * 100);
        railFill.style.width = pct + '%';
      }
    }

    if (!prefersReduced && window.gsap && window.ScrollTrigger) {
      window.ScrollTrigger.matchMedia({
        '(min-width: 769px)': function () {
          const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
          const tween = window.gsap.to(track, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pinOuter,
              start: 'top top',
              end: () => '+=' + Math.max(600, getDistance()),
              pin: true,
              scrub: 0.45,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
                setStepUI(idx, self.progress);
              }
            }
          });
          hScrollTrigger = tween.scrollTrigger;
          return () => {
            hScrollTrigger = null;
          };
        }
      });
    }

    // 移动端横向原生滑动同步进度指示
    viewport.addEventListener('scroll', () => {
      if (window.innerWidth > 768) return;
      const max = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const ratio = viewport.scrollLeft / max;
      const idx = Math.min(steps.length - 1, Math.round(ratio * (steps.length - 1)));
      setStepUI(idx, ratio);
    }, { passive: true });

    // 点击编号直达对应步骤
    jumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-jump-idx'));
        if (Number.isNaN(idx)) return;
        const frac = steps.length > 1 ? idx / (steps.length - 1) : 0;
        if (hScrollTrigger && window.innerWidth > 768) {
          const targetY = hScrollTrigger.start + (hScrollTrigger.end - hScrollTrigger.start) * frac;
          window.scrollTo({ top: targetY, behavior: prefersReduced ? 'auto' : 'smooth' });
        } else {
          const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
          viewport.scrollTo({ left: max * frac, behavior: 'smooth' });
          setStepUI(idx, frac);
        }
      });
    });

    setStepUI(0, 0.25);
  }

  /* ========================================================================
     9. Stripe 式通栏数据雕塑（滚屏生长 + 实时十字准星扫描）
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

    // 进屏时柱阵错峰生长动画
    if (!prefersReduced && window.gsap && window.ScrollTrigger) {
      window.gsap.from(svg.querySelectorAll('.x-bar'), {
        scaleY: 0.08,
        duration: 0.7,
        stagger: 0.025,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: svg,
          start: 'top 86%',
          once: true
        }
      });
    }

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
      crosshair.setAttribute('x1', '708');
      crosshair.setAttribute('x2', '708');
      dot.setAttribute('cx', '708');
      dot.setAttribute('cy', '72');
      readout.textContent = defaultText;
    }

    svg.addEventListener('pointermove', (e) => {
      const clientX = e.clientX;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const rect = svg.getBoundingClientRect();
        if (rect.width <= 0) return;
        const svgX = ((clientX - rect.left) / rect.width) * 1200;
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
        openGalleryDrawer(Number(activeBar.proofIdx));
      }
    });
  }

  function initGeminiCurveScrubber() {
    const svg = document.getElementById('svg-gemini-curve');
    const path = document.getElementById('g-curve-path');
    const area = document.getElementById('g-area-path');
    const readout = document.getElementById('g-scrubber-readout');
    const crosshair = document.getElementById('g-crosshair');
    const dot = document.getElementById('g-focus-dot');
    const halo = document.getElementById('g-focus-halo');
    if (!svg || !path || !readout || !crosshair || !dot) return;

    const totalLen = path.getTotalLength();

    // 进屏激光实时绘制曲线
    if (!prefersReduced && window.gsap && window.ScrollTrigger) {
      path.style.strokeDasharray = String(totalLen);
      path.style.strokeDashoffset = String(totalLen);
      window.gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.25,
        ease: 'power2.out',
        clearProps: 'strokeDasharray,strokeDashoffset',
        scrollTrigger: {
          trigger: svg,
          start: 'top 86%',
          once: true
        }
      });
      if (area) {
        window.gsap.from(area, {
          opacity: 0,
          duration: 1.1,
          delay: 0.15,
          ease: 'power2.out',
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: svg,
            start: 'top 86%',
            once: true
          }
        });
      }
    }

    const samples = [];
    const N = 140;
    for (let i = 0; i <= N; i += 1) {
      const pt = path.getPointAtLength((i / N) * totalLen);
      samples.push({ x: pt.x, y: pt.y });
    }

    const defaultText = readout.textContent;
    let rafId = 0;

    function describeTime(svgX) {
      const ratio = Math.max(0, Math.min(1, (svgX - 52) / (1160 - 52)));
      const totalMins = Math.round(3 * 60 + ratio * 17 * 60);
      const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
      const mm = String(Math.floor((totalMins % 60) / 10) * 10).padStart(2, '0');
      if (ratio < 0.16) return `${hh}:${mm} · 发布当天刚上线`;
      if (ratio < 0.44) return `${hh}:${mm} · 搜索量快速起来`;
      if (ratio < 0.78) return `${hh}:${mm} · 推荐流量放量，进入热点榜`;
      if (ratio < 0.91) return '19:00 左右 · 单小时最高 11.6 万播放';
      return '20:00 · 16 小时累计 76.2 万播放 / 3.47 万赞（抖音社会榜第 37 位）';
    }

    svg.addEventListener('pointermove', (e) => {
      const clientX = e.clientX;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const rect = svg.getBoundingClientRect();
        if (rect.width <= 0) return;
        const svgX = Math.max(52, Math.min(1160, ((clientX - rect.left) / rect.width) * 1200));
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
      crosshair.setAttribute('x1', '1006');
      crosshair.setAttribute('x2', '1006');
      dot.setAttribute('cx', '1006');
      dot.setAttribute('cy', '24');
      if (halo) {
        halo.setAttribute('cx', '1006');
        halo.setAttribute('cy', '24');
      }
      readout.textContent = defaultText;
    });
  }

  /* ========================================================================
     10. 统一高清后台验真抽屉 Lightbox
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
    drawerTitle.textContent = title || '高清原图预览';
    drawerSub.textContent = sub || '';
    drawerImg.src = src;
    drawerImg.alt = title || '高清原图预览';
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
      renderGalleryItem(Number(btn.getAttribute('data-gallery-idx')));
    });
  }

  document.querySelectorAll('[data-open-proof-gallery]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openGalleryDrawer(Number(btn.getAttribute('data-open-proof-gallery')) || 0);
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

  if (drawerPrevBtn) drawerPrevBtn.addEventListener('click', () => { if (drawerMode === 'gallery') renderGalleryItem(drawerIndex - 1); });
  if (drawerNextBtn) drawerNextBtn.addEventListener('click', () => { if (drawerMode === 'gallery') renderGalleryItem(drawerIndex + 1); });
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer || e.target.classList.contains('drawer-stage')) closeDrawer();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeDrawer();
    else if (e.key === 'ArrowLeft' && drawerMode === 'gallery') renderGalleryItem(drawerIndex - 1);
    else if (e.key === 'ArrowRight' && drawerMode === 'gallery') renderGalleryItem(drawerIndex + 1);
  });

  /* ========================================================================
     11. 一键复制联系方式 + 轻提示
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
     12. 克制进屏阻尼与数字滚动（绝不卡死在 opacity: 0）
     ======================================================================== */
  function initReveals() {
    if (prefersReduced || !window.gsap || !window.ScrollTrigger) return;
    document.querySelectorAll('.reveal').forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 18, opacity: 0.96 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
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

  initCustomCursor();
  initGravityCanvas();
  initSophonCinema();
  initCutDeck();
  initCoverTilt();
  initHorizontalPipeline();
  initXPulseScrubber();
  initGeminiCurveScrubber();
  initReveals();
})();
