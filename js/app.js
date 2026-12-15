(function () {
  "use strict";

  const DATA = window.MONITOR_DATA;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollEl = document.getElementById("screen-scroll");

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  // =========================================================================
  // 1. 0.9s 显像管横线点亮开机动画
  // =========================================================================
  const bootEl = document.getElementById("crt-boot");
  if (bootEl) {
    if (reducedMotion) {
      bootEl.classList.add("is-done");
    } else {
      const finishBoot = () => bootEl.classList.add("is-done");
      setTimeout(finishBoot, 900);
      bootEl.addEventListener("click", finishBoot, { once: true });
    }
  }

  // =========================================================================
  // 2. 顶部计时码与底部武汉实时时钟
  // =========================================================================
  const timecodeEl = document.getElementById("osd-timecode");
  const clockEl = document.getElementById("osd-clock");
  const startAt = Date.now();

  function tickClocks() {
    const sec = Math.floor((Date.now() - startAt) / 1000);
    if (timecodeEl) {
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      timecodeEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    }
    if (clockEl) {
      try {
        const fmt = new Intl.DateTimeFormat("zh-CN", {
          timeZone: "Asia/Shanghai",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        });
        clockEl.textContent = `武汉 · ${fmt.format(new Date())} CST`;
      } catch (_) {
        const d = new Date();
        clockEl.textContent = `武汉 · ${pad(d.getHours())}:${pad(d.getMinutes())} CST`;
      }
    }
  }
  tickClocks();
  setInterval(tickClocks, 1000);

  // =========================================================================
  // 3. 硬件开关：黑白监视器滤镜 + 严格默认静音平滑原声
  // =========================================================================
  const bwBtn = document.getElementById("bw-toggle");
  const bwState = document.getElementById("bw-state");
  if (bwBtn) {
    bwBtn.addEventListener("click", () => {
      const next = !document.documentElement.classList.contains("is-bw");
      document.documentElement.classList.toggle("is-bw", next);
      bwBtn.setAttribute("aria-pressed", String(next));
      if (bwState) bwState.textContent = next ? "开" : "关";
    });
  }

  const audioBtn = document.getElementById("audio-toggle");
  const audioState = document.getElementById("audio-state");
  const bgm = document.getElementById("bgm-audio");
  let audioWanted = false;
  let fadeTimer = null;

  function fadeVolume(targetVol, ms, onDone) {
    if (!bgm) return;
    clearInterval(fadeTimer);
    const start = bgm.volume;
    const steps = 12;
    let i = 0;
    fadeTimer = setInterval(() => {
      i += 1;
      const t = Math.min(1, i / steps);
      bgm.volume = Math.max(0, Math.min(1, start + (targetVol - start) * t));
      if (t >= 1) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        if (onDone) onDone();
      }
    }, Math.max(16, Math.round(ms / steps)));
  }

  if (audioBtn && bgm) {
    bgm.volume = 0;
    audioBtn.addEventListener("click", () => {
      if (!audioWanted) {
        audioWanted = true;
        audioBtn.setAttribute("aria-pressed", "true");
        if (audioState) audioState.textContent = "开启";
        const p = bgm.play();
        if (p && typeof p.then === "function") {
          p.then(() => fadeVolume(0.30, 420)).catch(() => {
            audioWanted = false;
            audioBtn.setAttribute("aria-pressed", "false");
            if (audioState) audioState.textContent = "静音";
          });
        } else {
          fadeVolume(0.30, 420);
        }
      } else {
        audioWanted = false;
        audioBtn.setAttribute("aria-pressed", "false");
        if (audioState) audioState.textContent = "静音";
        fadeVolume(0, 220, () => bgm.pause());
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (!audioWanted) return;
      if (document.hidden) {
        bgm.pause();
      } else {
        const p = bgm.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    });
  }

  // =========================================================================
  // 4. 顶部走带进度条 + 章节高亮同步 + 一键平滑跳章（配 0.22s 轻信号微闪）
  // =========================================================================
  const progressBar = document.getElementById("osd-progress-bar");
  const channelCodeEl = document.getElementById("osd-channel-code");
  const switchOverlay = document.getElementById("vhs-switch");
  const sections = Array.from(document.querySelectorAll(".act[id]"));
  const navLinks = Array.from(document.querySelectorAll(".osd-link[data-section]"));

  function triggerJumpBlip() {
    if (reducedMotion || !switchOverlay) return;
    switchOverlay.classList.remove("is-switching");
    void switchOverlay.offsetWidth;
    switchOverlay.classList.add("is-switching");
  }

  function scrollToTarget(selector, instant = false) {
    if (!scrollEl) return;
    const target = document.querySelector(selector);
    if (!target) return;
    if (!instant) triggerJumpBlip();
    const top = Math.max(0, target.offsetTop);
    scrollEl.scrollTo({
      top,
      behavior: instant || reducedMotion ? "auto" : "smooth"
    });
  }

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      scrollToTarget(btn.dataset.jump, false);
    });
  });

  let scrollRaf = null;
  function syncScrollHud() {
    scrollRaf = null;
    if (!scrollEl) return;

    const maxScroll = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
    const ratio = Math.max(0, Math.min(1, scrollEl.scrollTop / maxScroll));
    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }

    // 依据视口上方 35% 线判断当前所处章节
    const probeY = scrollEl.scrollTop + scrollEl.clientHeight * 0.35;
    let activeSec = sections[0];
    for (let i = 0; i < sections.length; i += 1) {
      if (sections[i].offsetTop <= probeY) {
        activeSec = sections[i];
      }
    }
    if (scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 24) {
      activeSec = sections[sections.length - 1];
    }

    if (activeSec) {
      navLinks.forEach((link) => {
        const isCurrent = link.dataset.section === activeSec.id;
        link.classList.toggle("is-active", isCurrent);
        if (isCurrent) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
      if (channelCodeEl && activeSec.dataset.label) {
        channelCodeEl.textContent = activeSec.dataset.label;
      }
    }
  }

  if (scrollEl) {
    scrollEl.addEventListener("scroll", () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScrollHud);
    }, { passive: true });
    window.addEventListener("resize", () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScrollHud);
    });
    syncScrollHud();
  }

  // 供验收脚本快速定位
  window.__scrollToSection = (selector) => {
    scrollToTarget(selector, true);
    syncScrollHud();
  };

  // =========================================================================
  // 5. ACT 01: 四段实片预览切换 + 点击大银幕放大播放
  // =========================================================================
  const reelVideo = document.getElementById("reel-video");
  const reelCaption = document.getElementById("reel-caption");
  const reelStageBtn = document.getElementById("reel-stage-btn");
  const reelStageBadge = document.getElementById("reel-stage-badge");
  const reelTabs = Array.from(document.querySelectorAll("#reel-tabs .reel-card"));
  let activeClipIdx = 1; // 默认粒子对撞截断

  function selectClip(idx) {
    const clip = DATA.sophonClips[idx];
    if (!clip || !reelVideo) return;
    activeClipIdx = idx;
    reelTabs.forEach((tab, i) => tab.setAttribute("aria-selected", String(i === idx)));
    reelVideo.poster = clip.poster;
    reelVideo.src = clip.src;
    reelVideo.load();
    const p = reelVideo.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    if (reelCaption) reelCaption.textContent = clip.caption;
    if (reelStageBadge) {
      reelStageBadge.textContent = `${clip.tc} · ${clip.title} · 点击放大`;
    }
  }

  reelTabs.forEach((tab) => {
    tab.addEventListener("click", () => selectClip(Number(tab.dataset.clip)));
  });

  if (reelStageBtn) {
    reelStageBtn.addEventListener("click", () => {
      const clip = DATA.sophonClips[activeClipIdx];
      openLightbox({
        type: "video",
        src: clip.src,
        poster: clip.poster,
        title: `《三体·智子》${clip.tc} · ${clip.title}`,
        caption: clip.caption
      });
    });
  }

  // =========================================================================
  // 6. ACT 01: V6 → V7 留存重剪自动演出（滚入自动从 215s 剪到 166s）
  // =========================================================================
  const cutRange = document.getElementById("cut-range");
  const cutV6Btn = document.getElementById("cut-v6-btn");
  const cutV7Btn = document.getElementById("cut-v7-btn");
  const cutReplayBtn = document.getElementById("cut-replay-btn");
  const tbKeep = document.getElementById("tb-keep");
  const tbCut = document.getElementById("tb-cut");
  const cutMetaLeft = document.getElementById("cut-meta-left");
  const cutMetaRight = document.getElementById("cut-meta-right");
  const cutNote = document.getElementById("cut-note");
  const mBounce = document.getElementById("m-bounce");
  const dBounce = document.getElementById("d-bounce");
  const mStay = document.getElementById("m-stay");
  const dStay = document.getElementById("d-stay");
  const m5s = document.getElementById("m-5s");
  const d5s = document.getElementById("d-5s");
  const mAll = document.getElementById("m-all");
  const dAll = document.getElementById("d-all");

  let cutAnimRaf = null;
  let cutAnimDelay = null;
  let cutUserTouched = false;
  let cutAutoPlayed = false;

  function cancelCutAnim() {
    if (cutAnimDelay) {
      clearTimeout(cutAnimDelay);
      cutAnimDelay = null;
    }
    if (cutAnimRaf) {
      cancelAnimationFrame(cutAnimRaf);
      cutAnimRaf = null;
    }
  }

  function renderCut(t) {
    const v6 = DATA.cutCompare.v6;
    const v7 = DATA.cutCompare.v7;
    const clamped = Math.max(0, Math.min(1, t));

    const dur = Math.round(v6.duration + (v7.duration - v6.duration) * clamped);
    const bounce = v6.bounce2s + (v7.bounce2s - v6.bounce2s) * clamped;
    const stay = Math.round(v6.avgStay + (v7.avgStay - v6.avgStay) * clamped);
    const c5 = v6.complete5s + (v7.complete5s - v6.complete5s) * clamped;
    const cAll = v6.completeAll + (v7.completeAll - v6.completeAll) * clamped;

    const keepPct = (dur / v6.duration) * 100;
    const cutPct = 100 - keepPct;
    const cutSec = v6.duration - dur;

    if (tbKeep) {
      tbKeep.style.width = `${keepPct.toFixed(1)}%`;
      tbKeep.textContent = cutSec === 0
        ? `初版全长 · ${dur}s（含 49s 慢铺垫）`
        : `保留高密度正片 · ${dur}s`;
    }
    if (tbCut) {
      tbCut.style.width = `${cutPct.toFixed(1)}%`;
      tbCut.textContent = cutSec >= 12 ? `已删 ${cutSec}s 铺垫` : "";
    }

    if (mBounce) mBounce.textContent = `${bounce.toFixed(1)}%`;
    if (mStay) mStay.textContent = `${stay}s`;
    if (m5s) m5s.textContent = `${c5.toFixed(2)}%`;
    if (mAll) mAll.textContent = `${cAll.toFixed(1)}%`;

    const isFinal = clamped >= 0.5;
    if (cutV6Btn) cutV6Btn.setAttribute("aria-pressed", String(!isFinal));
    if (cutV7Btn) cutV7Btn.setAttribute("aria-pressed", String(isFinal));
    if (cutRange) cutRange.value = String(Math.round(clamped * 100));

    if (cutMetaLeft) {
      cutMetaLeft.textContent = isFinal ? "V7 终版 · 17:00 发布" : "V6 初版 · 12:00 发布";
    }
    if (cutMetaRight) {
      cutMetaRight.textContent = isFinal ? v7.views : v6.views;
    }
    if (dBounce) dBounce.textContent = isFinal ? "下降 29.4 个百分点" : "超半数 2 秒划走";
    if (dStay) dStay.textContent = isFinal ? "提升至 4.4 倍" : "前戏冗长难留人";
    if (d5s) d5s.textContent = isFinal ? "由 28.0% 翻倍" : "初版基线 28.0%";
    if (dAll) dAll.textContent = isFinal ? "提升至 13.2 倍" : "初版基线 1.5%";
    if (cutNote) cutNote.textContent = isFinal ? v7.note : v6.note;
  }

  function playCutDemo() {
    cancelCutAnim();
    if (reducedMotion) {
      renderCut(1);
      return;
    }
    renderCut(0);
    cutAnimDelay = setTimeout(() => {
      const startTime = performance.now();
      const durationMs = 1350;
      function step(now) {
        const p = Math.min(1, (now - startTime) / durationMs);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - p, 3);
        renderCut(eased);
        if (p < 1) {
          cutAnimRaf = requestAnimationFrame(step);
        } else {
          cutAnimRaf = null;
        }
      }
      cutAnimRaf = requestAnimationFrame(step);
    }, 420);
  }

  if (cutRange) {
    cutRange.addEventListener("input", () => {
      cutUserTouched = true;
      cancelCutAnim();
      renderCut(Number(cutRange.value) / 100);
    });
  }
  if (cutV6Btn) {
    cutV6Btn.addEventListener("click", () => {
      cutUserTouched = true;
      cancelCutAnim();
      renderCut(0);
    });
  }
  if (cutV7Btn) {
    cutV7Btn.addEventListener("click", () => {
      cutUserTouched = true;
      cancelCutAnim();
      renderCut(1);
    });
  }
  if (cutReplayBtn) {
    cutReplayBtn.addEventListener("click", () => {
      cutUserTouched = false;
      playCutDemo();
    });
  }

  renderCut(1);

  // =========================================================================
  // 7. ACT 02: 22 个关键日曝光示波柱阵（滚入自动波浪升起 + 悬停扫频）
  // =========================================================================
  const xBarsGroup = document.getElementById("x-scope-bars");
  const xSvg = document.getElementById("svg-x-scope");
  const xCrosshair = document.getElementById("x-scope-crosshair");
  const xDot = document.getElementById("x-scope-dot");
  const xReadout = document.getElementById("x-scope-readout");
  const X_DEFAULT_READOUT = "两处广播红柱为爆款峰值日 · 移上柱阵可看当天记录，点红柱看原图";

  if (xBarsGroup && DATA.xDailyBars) {
    const ns = "http://www.w3.org/2000/svg";
    DATA.xDailyBars.forEach((bar, idx) => {
      const rect = document.createElementNS(ns, "rect");
      const w = bar.peak ? 18 : 14;
      rect.setAttribute("x", String(bar.cx - w / 2));
      rect.setAttribute("y", String(210 - bar.h));
      rect.setAttribute("width", String(w));
      rect.setAttribute("height", String(bar.h));
      rect.setAttribute("fill", bar.peak ? "#ff3131" : "#ece9e1");
      rect.setAttribute("fill-opacity", bar.peak ? "0.94" : "0.34");
      rect.setAttribute("class", "scope-bar");
      rect.style.transitionDelay = `${idx * 24}ms`;
      if (bar.proofKey) {
        rect.style.cursor = "pointer";
        rect.addEventListener("click", () => openProofByKey(bar.proofKey));
      }
      xBarsGroup.appendChild(rect);
    });
  }

  if (xSvg && DATA.xDailyBars) {
    xSvg.addEventListener("mousemove", (e) => {
      const rect = xSvg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 1060;
      let nearest = DATA.xDailyBars[0];
      let bestDist = Infinity;
      DATA.xDailyBars.forEach((b) => {
        const d = Math.abs(b.cx - svgX);
        if (d < bestDist) {
          bestDist = d;
          nearest = b;
        }
      });
      if (xCrosshair) {
        xCrosshair.setAttribute("x1", String(nearest.cx));
        xCrosshair.setAttribute("x2", String(nearest.cx));
      }
      if (xDot) {
        xDot.setAttribute("cx", String(nearest.cx));
        xDot.setAttribute("cy", String(210 - nearest.h));
      }
      if (xReadout) {
        xReadout.textContent = `${nearest.date} · ${nearest.note}`;
      }
    });

    xSvg.addEventListener("mouseleave", () => {
      if (xReadout) xReadout.textContent = X_DEFAULT_READOUT;
    });
  }

  // =========================================================================
  // 8. ACT 03: Gemini 3 Pro 16 小时流速曲线扫频读数
  // =========================================================================
  const gSvg = document.getElementById("svg-g-scope");
  const gPath = document.getElementById("g-scope-path");
  const gCrosshair = document.getElementById("g-scope-crosshair");
  const gHalo = document.getElementById("g-scope-halo");
  const gDot = document.getElementById("g-scope-dot");
  const gReadout = document.getElementById("g-scope-readout");
  const G_DEFAULT_READOUT = "鼠标横扫曲线，查看上线后每小时播放走势";

  if (gSvg && gPath && typeof gPath.getTotalLength === "function") {
    const totalLen = gPath.getTotalLength();
    gSvg.addEventListener("mousemove", (e) => {
      const rect = gSvg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 1060;
      const clampedX = Math.max(74, Math.min(1024, svgX));

      let lo = 0;
      let hi = totalLen;
      for (let i = 0; i < 14; i += 1) {
        const mid = (lo + hi) / 2;
        if (gPath.getPointAtLength(mid).x < clampedX) lo = mid;
        else hi = mid;
      }
      const pt = gPath.getPointAtLength((lo + hi) / 2);

      if (gCrosshair) {
        gCrosshair.setAttribute("x1", pt.x.toFixed(1));
        gCrosshair.setAttribute("x2", pt.x.toFixed(1));
      }
      if (gHalo) {
        gHalo.setAttribute("cx", pt.x.toFixed(1));
        gHalo.setAttribute("cy", pt.y.toFixed(1));
      }
      if (gDot) {
        gDot.setAttribute("cx", pt.x.toFixed(1));
        gDot.setAttribute("cy", pt.y.toFixed(1));
      }

      const ratio = (pt.x - 74) / (1024 - 74);
      const hour = Math.round(3 + ratio * 17);
      const valW = Math.max(0.4, ((194 - pt.y) / (194 - 24)) * 11.6);
      if (gReadout) {
        gReadout.textContent = `${pad(hour)}:00 · 约 ${valW.toFixed(1)} 万播放 / 小时（峰值 11.6 万）`;
      }
    });

    gSvg.addEventListener("mouseleave", () => {
      if (gReadout) gReadout.textContent = G_DEFAULT_READOUT;
    });
  }

  // =========================================================================
  // 9. 滚入视口自动显露与自动演出触发器（绑定在 #screen-scroll 内部）
  // =========================================================================
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const cutDeckEl = document.getElementById("beat-cut-deck");
  const xScopeEl = document.getElementById("beat-x-scope");
  const gScopeEl = document.getElementById("beat-g-scope");

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
    if (xScopeEl) xScopeEl.classList.add("is-animated");
    if (gScopeEl) gScopeEl.classList.add("is-animated");
  } else {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObs.unobserve(entry.target);
        }
      });
    }, {
      root: scrollEl,
      threshold: 0.08,
      rootMargin: "0px 0px -24px 0px"
    });
    revealEls.forEach((el) => revealObs.observe(el));

    const stageObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el === cutDeckEl && !cutAutoPlayed && !cutUserTouched) {
          cutAutoPlayed = true;
          playCutDemo();
          stageObs.unobserve(el);
        } else if (el === xScopeEl || el === gScopeEl) {
          el.classList.add("is-animated");
          stageObs.unobserve(el);
        }
      });
    }, {
      root: scrollEl,
      threshold: 0.25
    });

    if (cutDeckEl) stageObs.observe(cutDeckEl);
    if (xScopeEl) stageObs.observe(xScopeEl);
    if (gScopeEl) stageObs.observe(gScopeEl);
  }

  // =========================================================================
  // 10. 显像管玻璃内部高清证据 Lightbox（支持多证据翻页与 ESC 返回）
  // =========================================================================
  const lightboxEl = document.getElementById("tv-lightbox");
  const lbStage = document.getElementById("lb-stage");
  const lbTitle = document.getElementById("lb-title");
  const lbDesc = document.getElementById("lb-desc");
  const lbClose = document.getElementById("lb-close");
  const lbNav = document.getElementById("lb-nav");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const lbCounter = document.getElementById("lb-counter");
  let activeProofIdx = -1;

  function openLightbox(item) {
    if (!lightboxEl || !lbStage) return;
    lbStage.innerHTML = "";
    if (item.type === "video") {
      const v = document.createElement("video");
      v.src = item.src;
      if (item.poster) v.poster = item.poster;
      v.controls = true;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      lbStage.appendChild(v);
      activeProofIdx = -1;
      if (lbNav) lbNav.classList.add("is-hidden");
    } else {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title || "";
      lbStage.appendChild(img);
      if (lbNav) lbNav.classList.toggle("is-hidden", activeProofIdx < 0);
      if (lbCounter && activeProofIdx >= 0) {
        lbCounter.textContent = `${pad(activeProofIdx + 1)} / ${pad(DATA.proofGalleryOrder.length)}`;
      }
    }
    if (lbTitle) lbTitle.textContent = item.title || "";
    if (lbDesc) lbDesc.textContent = item.caption || "";
    lightboxEl.classList.add("is-open");
    lightboxEl.setAttribute("aria-hidden", "false");
    if (lbClose) lbClose.focus();
  }

  function openProofByKey(key) {
    const idx = DATA.proofGalleryOrder.indexOf(key);
    const info = DATA.proofs[key];
    if (!info) return;
    activeProofIdx = idx;
    openLightbox({
      type: "image",
      src: info.src,
      title: info.title,
      caption: info.caption
    });
  }

  function stepProof(dir) {
    if (activeProofIdx < 0) return;
    const len = DATA.proofGalleryOrder.length;
    const nextIdx = (activeProofIdx + dir + len) % len;
    openProofByKey(DATA.proofGalleryOrder[nextIdx]);
  }

  function closeLightbox() {
    if (!lightboxEl || !lbStage) return;
    lightboxEl.classList.remove("is-open");
    lightboxEl.setAttribute("aria-hidden", "true");
    lbStage.innerHTML = "";
    activeProofIdx = -1;
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => stepProof(-1));
  if (lbNext) lbNext.addEventListener("click", () => stepProof(1));
  if (lightboxEl) {
    lightboxEl.addEventListener("click", (e) => {
      if (e.target === lightboxEl || e.target === lbStage) closeLightbox();
    });
  }

  document.querySelectorAll("[data-proof]").forEach((btn) => {
    btn.addEventListener("click", () => openProofByKey(btn.dataset.proof));
  });

  document.addEventListener("keydown", (e) => {
    if (!lightboxEl || !lightboxEl.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft" && activeProofIdx >= 0) stepProof(-1);
    else if (e.key === "ArrowRight" && activeProofIdx >= 0) stepProof(1);
  });

  // =========================================================================
  // 11. 一键复制联系方式与轻提示
  // =========================================================================
  const toastEl = document.getElementById("tv-toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 1800);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.copy;
      if (!val) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val)
          .then(() => showToast(`已复制：${val}`))
          .catch(() => showToast(`请手动复制：${val}`));
      } else {
        showToast(`请手动复制：${val}`);
      }
    });
  });
})();
