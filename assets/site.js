(() => {
  'use strict';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const CLUB_EMAIL = 'studyusage2008@gmail.com';
  const INSTA_URL = 'https://www.instagram.com/niat_gen_ai?avpt=MW1ka3NkZ3lyeXNqNA==';
  const SHEET_URL = window.GENAI_SHEET_URL || `mailto:${CLUB_EMAIL}?subject=${encodeURIComponent('[Project Submission] Student Idea')}`;

  /* =======================================================
     1. TECHY GLITCH WEB AUDIO ENGINE
     ======================================================= */
  let audioCtx = null;
  let noiseBuf = null;
  let sfxOn = localStorage.getItem('genai_sfx') !== 'off';
  const sfxBtn = $('#sfx-btn');

  function ensureAudio() {
    if (!sfxOn) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      // Reusable crisp digital noise buffer for glitch bursts
      const len = audioCtx.sampleRate * 0.12;
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (i % 6 < 3 ? 1 : 0.25);
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function noiseBurst(dur = 0.04, freq = 2400, vol = 0.025) {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running' || !noiseBuf) return;
    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource(); src.buffer = noiseBuf;
      const flt = ctx.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(freq, now);
      flt.Q.setValueAtTime(4.2, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(flt); flt.connect(gain); gain.connect(ctx.destination);
      src.start(now); src.stop(now + dur + 0.01);
    } catch (_) {}
  }

  function fmChirp(f0, f1, dur, type = 'sawtooth', vol = 0.024) {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== 'running') return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      osc.type = type;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(Math.max(f0, f1) * 2.2, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(flt); flt.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + dur + 0.015);
    } catch (_) {}
  }

  const SFX = {
    hover: () => { noiseBurst(0.022, 3600, 0.014); fmChirp(1420, 920, 0.036, 'square', 0.012); },
    click: () => { noiseBurst(0.032, 1800, 0.028); fmChirp(680, 180, 0.068, 'sawtooth', 0.026); },
    glitch: (i = 0) => {
      noiseBurst(0.055, 1900 + i * 320, 0.032);
      fmChirp(260 + i * 95, 110 + i * 40, 0.14, 'sawtooth', 0.028);
      setTimeout(() => fmChirp(520 + i * 110, 780 + i * 140, 0.08, 'square', 0.018), 45);
    },
    node: () => { noiseBurst(0.028, 2800, 0.015); fmChirp(440, 660, 0.06, 'triangle', 0.018); },
    focus: () => { fmChirp(220, 440, 0.16, 'triangle', 0.022); noiseBurst(0.03, 1500, 0.012); },
    mint: () => {
      noiseBurst(0.04, 3200, 0.022);
      fmChirp(380, 760, 0.12, 'sawtooth', 0.022);
      setTimeout(() => fmChirp(760, 1180, 0.18, 'triangle', 0.024), 75);
      setTimeout(() => fmChirp(1180, 1540, 0.22, 'sine', 0.02), 160);
    },
  };

  function syncSfxBtn() {
    if (!sfxBtn) return;
    sfxBtn.querySelector('.sfx-lbl').textContent = sfxOn ? 'SFX ON' : 'SFX OFF';
    sfxBtn.classList.toggle('is-on', sfxOn);
    sfxBtn.setAttribute('aria-pressed', String(sfxOn));
  }
  if (sfxBtn) {
    syncSfxBtn();
    sfxBtn.addEventListener('click', () => {
      sfxOn = !sfxOn;
      localStorage.setItem('genai_sfx', sfxOn ? 'on' : 'off');
      syncSfxBtn();
      if (sfxOn) { ensureAudio(); SFX.glitch(1); }
    });
  }

  window.addEventListener('pointerdown', ensureAudio, { once: true, passive: true });
  window.addEventListener('keydown', ensureAudio, { once: true, passive: true });

  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('.nav-pill, .btn, .plate, .flow-node, .role-card, .tab-btn, .chan-link');
    if (t && (!e.relatedTarget || !e.relatedTarget.closest('.nav-pill, .btn, .plate, .flow-node, .role-card, .tab-btn, .chan-link'))) {
      SFX.hover();
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) SFX.click();
  });

  /* =======================================================
     2. INTRO GATE: LOGO -> RESEARCH -> BUILD -> INNOVATE
     ======================================================= */
  const gate = $('#intro-gate');
  if (gate) {
    const seen = sessionStorage.getItem('genai_intro_v5') === '1';
    if (REDUCED || seen) {
      gate.classList.add('is-hidden'); gate.remove();
    } else {
      const logo = $('.intro-logo', gate);
      const words = $$('.intro-word', gate);
      const timers = [];
      const closeGate = () => {
        timers.forEach(clearTimeout);
        sessionStorage.setItem('genai_intro_v5', '1');
        gate.classList.add('is-hidden');
        document.body.style.overflow = '';
        setTimeout(() => gate.remove(), 750);
      };
      document.body.style.overflow = 'hidden';
      if (logo) timers.push(setTimeout(() => logo.classList.add('is-in'), 120));
      words.forEach((w, i) => {
        timers.push(setTimeout(() => {
          w.classList.add('is-in', 'is-glitch');
          SFX.glitch(i);
          setTimeout(() => w.classList.remove('is-glitch'), 340);
        }, 380 + i * 700));
      });
      timers.push(setTimeout(closeGate, 380 + words.length * 700 + 820));
      const skip = $('#intro-skip');
      if (skip) skip.addEventListener('click', closeGate);
    }
  }

  /* =======================================================
     3. MORPHING NAVBAR (WIDESPREAD -> FLOATING BLUR CAPSULE)
     ======================================================= */
  const navWrap = $('.nav-wrap'), menuBtn = $('#menu-btn');
  const syncNavScroll = () => {
    if (!navWrap) return;
    navWrap.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', syncNavScroll, { passive: true });
  syncNavScroll();

  if (navWrap && menuBtn) {
    const setOpen = (o) => {
      navWrap.dataset.open = o ? 'true' : 'false';
      menuBtn.setAttribute('aria-expanded', String(o));
    };
    setOpen(false);
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(navWrap.dataset.open !== 'true'); });
    document.addEventListener('click', (e) => { if (!navWrap.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    $$('.nav-sheet a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* =======================================================
     4. RETICLE CURSOR + AMBIENT STARFIELD + PROGRESS BAR
     ======================================================= */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !REDUCED) {
    const ring = $('.cursor-ring'), dot = $('.cursor-dot');
    if (ring && dot) {
      let tx = -100, ty = -100, rx = -100, ry = -100, on = false;
      window.addEventListener('pointermove', (e) => {
        tx = e.clientX; ty = e.clientY;
        if (!on) { on = true; ring.style.opacity = '1'; dot.style.opacity = '1'; }
        dot.style.transform = `translate3d(${tx}px,${ty}px,0) translate(-50%,-50%)`;
      }, { passive: true });
      const loop = () => {
        rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
        ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      document.addEventListener('pointerover', (e) => { if (e.target.closest('a,button,input,select,textarea,.card-3d,.flow-node,.role-card')) ring.classList.add('is-on'); });
      document.addEventListener('pointerout', (e) => { if (e.target.closest('a,button,input,select,textarea,.card-3d,.flow-node,.role-card')) ring.classList.remove('is-on'); });
    }
  }

  const starCv = $('#starfield');
  if (starCv && !REDUCED) {
    const ctx = starCv.getContext('2d');
    let W = 0, H = 0, stars = [];
    const fit = () => {
      W = starCv.width = window.innerWidth; H = starCv.height = window.innerHeight;
      stars = Array.from({ length: Math.min(92, Math.floor((W * H) / 16500)) }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: Math.random() > .85 ? 1.8 : 1,
        a: Math.random() * .44 + .12, vy: Math.random() * .16 + .04,
      }));
    };
    fit(); window.addEventListener('resize', fit);
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        s.y -= s.vy; if (s.y < -2) { s.y = H + 2; s.x = Math.random() * W; }
        ctx.fillStyle = `rgba(255,255,255,${s.a.toFixed(2)})`;
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  const progFill = $('.progress-fill');
  const updateProg = () => {
    if (!progFill) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progFill.style.transform = `scaleX(${clamp(window.scrollY / max, 0, 1)})`;
  };
  window.addEventListener('scroll', updateProg, { passive: true });
  updateProg();

  /* Hero video autoplay */
  const vid = $('video.sky, .hero video');
  if (vid) {
    vid.muted = true;
    const play = () => { if (vid.paused) { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } };
    play(); vid.addEventListener('canplay', play);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
    window.addEventListener('pointerdown', play, { once: true, passive: true });
    window.addEventListener('touchstart', play, { once: true, passive: true });
    window.addEventListener('scroll', play, { once: true, passive: true });
  }

  /* =======================================================
     5. BLACK SCROLL WORD-BY-WORD BLUR SEQUENCE
     ======================================================= */
  const stage = $('.story-stage');
  if (stage) {
    const lines = $$('.story-line', stage);
    const wordSets = lines.map((ln) => $$('.w', ln));
    let lastLine = -1;
    const updateStory = () => {
      const r = stage.getBoundingClientRect();
      const travel = Math.max(1, r.height - window.innerHeight);
      const p = clamp(-r.top / travel, 0, 1);
      const n = lines.length;
      const idx = Math.min(n - 1, Math.floor(p * n));
      const local = (p * n) - idx;
      lines.forEach((ln, i) => {
        if (i !== idx) {
          ln.classList.add('is-exit');
          wordSets[i].forEach((w) => w.classList.remove('is-on'));
        } else {
          ln.classList.remove('is-exit');
          const ws = wordSets[i];
          const lit = Math.ceil(clamp(local / 0.72, 0, 1) * ws.length);
          ws.forEach((w, wi) => w.classList.toggle('is-on', wi < lit || p > 0.96));
        }
      });
      if (idx !== lastLine && r.top < 10 && r.bottom > window.innerHeight * 0.4) {
        lastLine = idx;
        SFX.focus();
      }
    };
    window.addEventListener('scroll', updateStory, { passive: true });
    updateStory();
  }

  /* =======================================================
     6. SCROLL REVEALS + FLOWCHART ARROWS & TREE GROWING
     ======================================================= */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        if (en.target.classList.contains('flow-node')) SFX.node();
        revObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -4% 0px' });
  $$('.rv, .flow-node, .tree-rail').forEach((el) => revObs.observe(el));

  /* =======================================================
     6B. INTERACTIVE SVG-WIRED FLOWCHART (#idea-flowchart)
     ======================================================= */
  const fcShell = $('#idea-flowchart');
  if (fcShell) {
    const svg = $('#fc-svg', fcShell);
    const gPaths = $('#fc-paths', fcShell);
    const gLabels = $('#fc-labels', fcShell);
    const gPulses = $('#fc-pulses', fcShell);
    const stLbl = $('#fc-st-lbl', fcShell);
    const stTxt = $('#fc-st-txt', fcShell);
    const items = $$('[data-step]', fcShell);
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs = {}) => {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      return el;
    };
    const rel = (id) => {
      const s = fcShell.getBoundingClientRect();
      const b = $(id, fcShell).getBoundingClientRect();
      return { l: b.left - s.left, r: b.right - s.left, t: b.top - s.top, b: b.bottom - s.top, cx: (b.left + b.right) / 2 - s.left, cy: (b.top + b.bottom) / 2 - s.top };
    };

    let edgeEls = [];
    const buildFlowSvg = () => {
      if (!svg || window.innerWidth <= 960) return;
      const w = fcShell.clientWidth, h = fcShell.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      gPaths.replaceChildren(); gLabels.replaceChildren(); gPulses.replaceChildren(); edgeEls = [];

      const n1 = rel('#fc-n1'), n2 = rel('#fc-n2'), dec = rel('#fc-dec');
      const n3 = rel('#fc-n3'), n4 = rel('#fc-n4'), fb = rel('#fc-fb');
      const n5 = rel('#fc-n5'), n6 = rel('#fc-n6');
      const gy = (Math.max(n1.b, n2.b, dec.b) + Math.min(n3.t, n4.t, fb.t)) / 2;
      const fy = (Math.max(n3.b, n4.b) + Math.min(n5.t, n6.t)) / 2;

      const edges = [
        { d: `M ${n1.r} ${n1.cy} L ${n2.l - 4} ${n2.cy}`, color: '#7ef2c8', mk: 'fc-arr-mint', pulse: true, dur: '2.2s', steps: [0, 1] },
        { d: `M ${n2.r} ${n2.cy} L ${dec.l - 4} ${dec.cy}`, color: '#6fe6ff', mk: 'fc-arr-cyan', pulse: true, dur: '2.2s', delay: '0.4s', steps: [1, 2] },
        { d: `M ${dec.cx} ${dec.b} L ${dec.cx} ${gy} L ${n3.cx} ${gy} L ${n3.cx} ${n3.t - 4}`, color: '#7ef2c8', mk: 'fc-arr-mint', pulse: true, dur: '3.1s', delay: '0.8s', steps: [2, 3], lbl: ['YES', (dec.cx + n3.cx) / 2, gy, '#7ef2c8', 38] },
        { d: `M ${dec.cx} ${gy} L ${fb.cx} ${fb.t - 4}`, color: '#a494ff', mk: 'fc-arr-violet', dash: true, steps: [2, 5], lbl: ['NO', dec.cx + 24, (gy + fb.t) / 2, '#a494ff', 32] },
        { d: `M ${n3.r} ${n3.cy - 14} L ${n4.l - 4} ${n4.cy - 14}`, color: '#6fe6ff', mk: 'fc-arr-cyan', pulse: true, dur: '1.9s', delay: '1.2s', steps: [3, 4] },
        { d: `M ${n4.l} ${n4.cy + 18} L ${n3.r + 4} ${n3.cy + 18}`, color: '#6fe6ff', mk: 'fc-arr-cyan', dash: true, steps: [3, 4], lbl: ['↺', (n3.r + n4.l) / 2, n3.cy + 18, '#6fe6ff', 22] },
        { d: `M ${n4.cx} ${n4.b} L ${n4.cx} ${fy} L ${n5.cx} ${fy} L ${n5.cx} ${n5.t - 4}`, color: '#7ef2c8', mk: 'fc-arr-mint', pulse: true, dur: '2.6s', delay: '1.5s', steps: [4, 6] },
        { d: `M ${n4.cx} ${fy} L ${n6.cx} ${fy} L ${n6.cx} ${n6.t - 4}`, color: '#a494ff', mk: 'fc-arr-violet', pulse: true, dur: '2.6s', delay: '1.8s', steps: [4, 7] },
      ];

      edges.forEach((e, idx) => {
        const p = mk('path', { d: e.d, stroke: e.color, 'marker-end': `url(#${e.mk})`, class: `fc-path ${e.dash ? 'is-dash' : 'is-draw'}` });
        gPaths.appendChild(p);
        if (!e.dash) {
          const len = Math.ceil(p.getTotalLength());
          p.style.setProperty('--len', String(len));
          p.style.transitionDelay = `${idx * 0.08}s`;
        }
        if (e.lbl) {
          const [txt, lx, ly, col, lw] = e.lbl;
          gLabels.appendChild(mk('rect', { x: lx - lw / 2, y: ly - 9, width: lw, height: 18, stroke: col, class: 'fc-lbl-rect' }));
          const t = mk('text', { x: lx, y: ly, fill: col, class: 'fc-lbl-txt' });
          t.textContent = txt;
          gLabels.appendChild(t);
        }
        if (e.pulse && !REDUCED) {
          const dot = mk('circle', { r: 3.6, fill: e.color, filter: 'url(#fc-glow)' });
          const anim = mk('animateMotion', { dur: e.dur, repeatCount: 'indefinite', begin: e.delay || '0s', path: e.d });
          dot.appendChild(anim);
          gPulses.appendChild(dot);
        }
        edgeEls.push({ el: p, steps: e.steps });
      });

      // Tiny junction node dots at orthogonal splits
      [[dec.cx, gy, '#7ef2c8'], [n4.cx, fy, '#6fe6ff']].forEach(([cx, cy, fill]) => {
        gPaths.appendChild(mk('circle', { cx, cy, r: 3.5, fill }));
      });
    };

    const setActive = (step, userTriggered = false) => {
      items.forEach((el) => el.classList.toggle('is-active', Number(el.dataset.step) === step));
      const cur = items.find((el) => Number(el.dataset.step) === step);
      if (cur && stLbl && stTxt) {
        stLbl.textContent = cur.dataset.label;
        stTxt.textContent = cur.dataset.detail;
      }
      edgeEls.forEach(({ el, steps }) => {
        const hit = steps.includes(step);
        el.classList.toggle('is-hot', hit);
        el.classList.toggle('is-dim', !hit);
      });
      if (userTriggered) SFX.node();
    };

    let autoTimer = null, userPinned = false;
    const cycleOrder = [0, 1, 2, 3, 4, 6, 7];
    let ci = 0;
    const startAuto = () => {
      if (REDUCED || autoTimer || userPinned) return;
      autoTimer = setInterval(() => {
        if (userPinned) return;
        ci = (ci + 1) % cycleOrder.length;
        setActive(cycleOrder[ci]);
      }, 2400);
    };

    items.forEach((el) => {
      const s = Number(el.dataset.step);
      el.addEventListener('pointerenter', () => { userPinned = true; setActive(s, true); });
      el.addEventListener('click', () => { userPinned = true; setActive(s, true); });
      el.addEventListener('focus', () => { userPinned = true; setActive(s, false); });
    });
    fcShell.addEventListener('pointerleave', () => { userPinned = false; });

    const fcObs = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        fcShell.classList.add('in');
        buildFlowSvg();
        document.fonts?.ready.then(buildFlowSvg);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          fcShell.classList.add('is-drawn');
          setActive(0);
          startAuto();
        }));
        fcObs.disconnect();
      }
    }, { threshold: 0.14 });
    fcObs.observe(fcShell);

    let rAF = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(() => { buildFlowSvg(); if (fcShell.classList.contains('is-drawn')) fcShell.classList.add('is-drawn'); });
    });
  }

  /* Wire Google Sheet / Form intake links */
  $$('[data-sheet-link]').forEach((a) => {
    a.setAttribute('href', SHEET_URL);
    if (SHEET_URL.startsWith('http')) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
  });

  /* =======================================================
     7. EVENTS CURRICULUM TABS
     ======================================================= */
  const tierWrap = $('#tier-grid');
  if (tierWrap) {
    const T = {
      beginner: ['Intro to Gen AI', 'Prompt Engineering', 'Python for AI', 'AI Tools', 'Intro to ML', 'LLM APIs'],
      intermediate: ['RAG Apps', 'Vector Databases', 'AI Agents', 'Fine-Tuning', 'Computer Vision', 'AI Products'],
      advanced: ['LLM Research', 'Agent Eval', 'Multimodal', 'Research Methods', 'Optimisation', 'AI Safety'],
    };
    const draw = (k) => {
      tierWrap.innerHTML = T[k].map((t, i) => `<div class="plate"><div class="plate-k">0${i + 1} // ${k}</div><h4>${t}</h4></div>`).join('');
    };
    draw('beginner');
    $$('[data-tier]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-tier]').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      draw(b.dataset.tier);
    }));
  }

  /* =======================================================
     8. 3D ID CARD (WITH LOGO) + PDF DOWNLOAD + LINKEDIN
     ======================================================= */
  const card = $('#member-card');
  const joinForm = $('#join-form');
  if (card && joinForm) {
    const fName = $('#j-name'), fEmail = $('#j-email'), fRole = $('#j-role'), fTrack = $('#j-track'), fGoal = $('#j-goal');
    const cName = $('#c-name'), cRole = $('#c-role'), cTrack = $('#c-track'), cEmail = $('#c-email'), cQr = $('#c-qr'), cStatus = $('#j-status');

    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
    const drawQr = (seed) => {
      if (!cQr) return;
      let v = seed || 42, out = '';
      for (let i = 0; i < 25; i++) { v = (v * 1664525 + 1013904223) >>> 0; out += `<i class="${(i === 0 || i === 4 || i === 20 || i === 24 || i === 12 || v % 10 > 4) ? 'on' : ''}"></i>`; }
      cQr.innerHTML = out;
    };
    const sync = () => {
      const nm = (fName.value.trim() || 'YOUR NAME').toUpperCase();
      const em = fEmail.value.trim() || 'member@email.com';
      const rl = fRole.value, tr = fTrack.value;
      cName.textContent = nm;
      cRole.textContent = `${rl.toUpperCase()} // ${tr.toUpperCase()}`;
      if (cTrack) cTrack.textContent = tr.toUpperCase();
      if (cEmail) cEmail.textContent = em;
      drawQr(hash(nm + em + tr));
    };
    [fName, fEmail, fRole, fTrack].forEach((el) => el && el.addEventListener('input', sync));
    sync();

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.transform = `rotateX(${((0.5 - py) * 18).toFixed(2)}deg) rotateY(${((px - 0.5) * 20).toFixed(2)}deg)`;
      card.style.setProperty('--hx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--hy', `${(py * 100).toFixed(1)}%`);
      card.style.setProperty('--ang', `${Math.round(95 + px * 90)}deg`);
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    card.addEventListener('click', () => { card.classList.toggle('is-flipped'); SFX.glitch(2); });

    const flipBtn = $('#btn-flip');
    if (flipBtn) flipBtn.addEventListener('click', () => { card.classList.toggle('is-flipped'); SFX.glitch(2); });

    function renderCardCanvas(cb) {
      const cv = document.createElement('canvas');
      cv.width = 1100; cv.height = 694;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
      g.addColorStop(0, '#0f1419'); g.addColorStop(0.55, '#050608'); g.addColorStop(1, '#120c20');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
      const rg1 = ctx.createRadialGradient(200, 40, 10, 200, 40, 480);
      rg1.addColorStop(0, 'rgba(126,242,200,0.22)'); rg1.addColorStop(1, 'transparent');
      ctx.fillStyle = rg1; ctx.fillRect(0, 0, cv.width, cv.height);
      const rg2 = ctx.createRadialGradient(960, 620, 10, 960, 620, 480);
      rg2.addColorStop(0, 'rgba(164,148,255,0.24)'); rg2.addColorStop(1, 'transparent');
      ctx.fillStyle = rg2; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = 2; ctx.strokeRect(26, 26, cv.width - 52, cv.height - 52);
      ctx.strokeStyle = '#7ef2c8'; ctx.lineWidth = 5;
      [[26,26,1,1],[1074,26,-1,1],[26,668,1,-1],[1074,668,-1,-1]].forEach(([x,y,dx,dy]) => {
        ctx.beginPath(); ctx.moveTo(x, y + dy * 38); ctx.lineTo(x, y); ctx.lineTo(x + dx * 38, y); ctx.stroke();
      });
      const finishDraw = () => {
        ctx.fillStyle = '#fff'; ctx.font = '700 28px "Chakra Petch", sans-serif'; ctx.fillText('GEN AI CLUB · NIAT @ AMET', 132, 108);
        ctx.fillStyle = '#7ef2c8'; ctx.font = '700 18px monospace'; ctx.fillText('2026–2027', 918, 106);
        ctx.fillStyle = '#fff'; ctx.font = '700 62px "Chakra Petch", sans-serif'; ctx.fillText(cName.textContent.slice(0, 26), 74, 340);
        ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.font = '600 20px monospace'; ctx.fillText(cRole.textContent, 74, 396);
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '500 16px monospace'; ctx.fillText('MEMBER CONTACT', 74, 536);
        ctx.fillStyle = '#7ef2c8'; ctx.font = '600 24px monospace'; ctx.fillText((fEmail.value.trim() || CLUB_EMAIL).slice(0, 32), 74, 580);
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '600 18px monospace'; ctx.fillText('RESEARCH · BUILD · INNOVATE', 706, 580);
        cb(cv);
      };
      const img = new Image();
      img.onload = () => { ctx.drawImage(img, 70, 74, 48, 48); finishDraw(); };
      img.onerror = finishDraw;
      img.src = 'assets/images/logo.png';
    }

    const pdfBtn = $('#btn-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        renderCardCanvas((cv) => {
          const imgData = cv.toDataURL('image/png');
          const safe = (fName.value.trim() || 'member').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          if (window.jspdf && window.jspdf.jsPDF) {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85.6, 54] });
            doc.addImage(imgData, 'PNG', 0, 0, 85.6, 54);
            doc.save(`genai-club-id-${safe}.pdf`);
            SFX.mint();
          } else {
            const w = window.open('', '_blank');
            if (w) {
              w.document.write(`<html><head><title>Gen AI Club ID Card</title><style>body{margin:0;background:#000;display:grid;place-items:center;min-height:100vh}img{width:85.6mm;max-width:95vw}@media print{body{background:#fff}}</style></head><body><img src="${imgData}" onload="window.print()"/></body></html>`);
              w.document.close();
            }
          }
        });
      });
    }

    const liBtn = $('#btn-linkedin');
    if (liBtn) {
      liBtn.addEventListener('click', () => {
        const caption = `Excited to join the Gen AI Research Club (NIAT @ AMET University) as a ${fRole.value} in the ${fTrack.value} track.\n\nResearch. Build. Innovate.\n@niat_gen_ai`;
        navigator.clipboard?.writeText(caption).catch(() => {});
        window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(caption)}`, '_blank', 'noopener,noreferrer');
        cStatus.textContent = 'LinkedIn composer opened & caption copied. Attach your downloaded PDF/card.';
        cStatus.classList.add('is-show');
        SFX.mint();
      });
    }

    joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!fName.value.trim() || !fEmail.value.trim()) {
        cStatus.textContent = 'Fill in your name and email/handle to generate your card.';
        cStatus.classList.add('is-show');
        return;
      }
      sync();
      card.classList.remove('is-flipped', 'is-minted');
      void card.offsetWidth;
      card.classList.add('is-minted');
      SFX.mint();
      const nm = fName.value.trim(), em = fEmail.value.trim();
      const subj = `[Club Membership] ${nm}`;
      const body = `Name: ${nm}\nEmail/Handle: ${em}\nRole: ${fRole.value}\nTrack: ${fTrack.value}\nNote: ${fGoal ? fGoal.value.trim() : ''}`;
      const mailto = `mailto:${CLUB_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CLUB_EMAIL)}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      cStatus.replaceChildren();
      cStatus.append('ID ready for ');
      const strong = document.createElement('strong'); strong.textContent = nm; cStatus.append(strong);
      cStatus.append('. Download PDF or share on LinkedIn. ');
      const aMail = document.createElement('a'); aMail.href = mailto; aMail.style.cssText = 'color:var(--mint);text-decoration:underline'; aMail.textContent = 'Send email →';
      const aGmail = document.createElement('a'); aGmail.href = gmail; aGmail.target = '_blank'; aGmail.rel = 'noopener noreferrer'; aGmail.style.cssText = 'color:var(--mint);text-decoration:underline'; aGmail.textContent = 'Gmail ↗';
      cStatus.append(aMail, ' · ', aGmail);
      cStatus.classList.add('is-show');
    });
  }

  /* =======================================================
     9. CONTACT MAILTO FORM + COPY EMAIL
     ======================================================= */
  const copyBtn = $('#btn-copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(CLUB_EMAIL).then(() => {
        copyBtn.textContent = 'Copied!'; setTimeout(() => { copyBtn.textContent = 'Copy Email'; }, 1500);
      }).catch(() => {});
    });
  }

  const cForm = $('#contact-form');
  if (cForm) {
    cForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nm = $('#cf-name').value.trim(), em = $('#cf-email').value.trim(), tp = $('#cf-type').value, ms = $('#cf-msg').value.trim();
      const st = $('#cf-status');
      if (!nm || !ms) { st.textContent = 'Add your name and message first.'; st.classList.add('is-show'); return; }
      const subject = `[${tp}] ${nm}`;
      const body = `Name: ${nm}${em ? `\nEmail: ${em}` : ''}\n\n${ms}`;
      const mailtoUrl = `mailto:${CLUB_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CLUB_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const a = document.createElement('a');
      a.href = mailtoUrl;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      st.innerHTML = `Email draft ready for <strong>${CLUB_EMAIL}</strong>. <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--mint);text-decoration:underline;margin-left:6px">Open in Gmail ↗</a> · <a href="${mailtoUrl}" style="color:var(--mint);text-decoration:underline">Open Mail App</a>`;
      st.classList.add('is-show');
    });
  }

  window.GENAI_INSTA_URL = INSTA_URL;
})();
