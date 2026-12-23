(() => {
  'use strict';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const CLUB_EMAIL = 'genaiclubofficial.01@gmail.com';
  const INSTA_URL = 'https://www.instagram.com/niat_gen_ai?avpt=MW1ka3NkZ3lyeXNqNA==';
  const SHEET_URL = window.GENAI_SHEET_URL || 'https://docs.google.com/forms/d/e/1FAIpQLSeBX0Qav-nhesxSX1D1z_5ffAiOWaAWwErXld8pZzHS_EigMg/viewform?usp=header';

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
      if (document.visibilityState === 'visible') {
        ctx.clearRect(0, 0, W, H);
        for (const s of stars) {
          s.y -= s.vy; if (s.y < -2) { s.y = H + 2; s.x = Math.random() * W; }
          ctx.fillStyle = `rgba(255,255,255,${s.a.toFixed(2)})`;
          ctx.fillRect(s.x, s.y, s.r, s.r);
        }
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
     6B. THE IDEA ENGINE — ORBITAL BEZIER CONDUITS & DECK
     ======================================================= */
  const ieShell = $('#idea-engine');
  if (ieShell) {
    const svg = $('#ie-svg', ieShell);
    const gPaths = $('#ie-paths', ieShell);
    const gPulses = $('#ie-pulses', ieShell);
    const coreBtn = $('#ie-core', ieShell);
    const coreNum = $('#ie-core-num', ieShell);
    const shock = $('#ie-shock', ieShell);
    const deckK = $('#ie-deck-k', ieShell);
    const deckT = $('#ie-deck-title', ieShell);
    const deckD = $('#ie-deck-desc', ieShell);
    const chips = $('#ie-chips', ieShell);
    const bars = $$('#ie-bars i', ieShell);
    const nodes = $$('[data-idx]', ieShell);
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs = {}) => {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      return el;
    };
    const rel = (id) => {
      const s = ieShell.getBoundingClientRect();
      const b = $(id, ieShell).getBoundingClientRect();
      return { l: b.left - s.left, r: b.right - s.left, t: b.top - s.top, b: b.bottom - s.top, cx: (b.left + b.right) / 2 - s.left, cy: (b.top + b.bottom) / 2 - s.top };
    };

    const STAGES = [
      { k: 'STAGE 01 // SPARK', code: '01 / 06', tone: 'mint', title: 'Submit Your Idea', desc: 'Fill our intake sheet with your concept, problem statement, and contact info. Solo builders and teams are welcome.', tags: ['Intake Sheet', 'Concept Scope', 'Open to All'], bar: 0 },
      { k: 'STAGE 02 // FILTER', code: '02 / 06', tone: 'mint', title: 'Review & Screening', desc: 'Core members evaluate every submission on clarity, originality, and practical feasibility.', tags: ['Clarity Check', 'Originality', 'Feasibility'], bar: 1 },
      { k: 'DECISION GATE // SHORTLIST', code: 'GATE', tone: 'cyan', title: 'Selected for Support?', desc: 'Strongest ideas enter the GEN AI Engine for full guidance. Not selected yet? You still get feedback to sharpen and resubmit.', tags: ['YES → Engine', 'NO → Feedback Loop'], bar: 2 },
      { k: 'STAGE 03 // GUIDE', code: '03 / 06', tone: 'cyan', title: 'Dedicated Mentorship', desc: 'Shortlisted teams get architecture reviews, milestone scoping, and hands-on direction to unblock engineering.', tags: ['Architecture', 'Milestones', 'Reviews'], bar: 2 },
      { k: 'STAGE 04 // FORGE', code: '04 / 06', tone: 'cyan', title: 'Build & Iterate', desc: 'Go from prototype to working AI product through rapid build cycles, testing, and honest peer reviews.', tags: ['Prototyping', 'Testing', 'Iteration'], bar: 3 },
      { k: 'OUTCOME 05 // SPOTLIGHT', code: '05 / 06', tone: 'mint', title: 'Project of the Week', desc: 'One standout student build each week is spotlighted across @niat_gen_ai and all official club channels.', tags: ['@niat_gen_ai', 'Club Feature', 'Portfolio Proof'], bar: 4 },
      { k: '↺ NOT YET // REFINE', code: 'RETRY', tone: 'violet', title: 'Feedback & Resubmit', desc: 'Every unshortlisted idea receives constructive notes so you can refine the scope and pitch again anytime.', tags: ['Actionable Notes', 'No Dead Ends', 'Resubmit Anytime'], bar: 1 },
      { k: 'OUTCOME 06 // SHIP', code: '06 / 06', tone: 'violet', title: 'Launch or Startup', desc: 'Release your project publicly, open-source your repo, or take it forward toward a real student startup.', tags: ['Public Ship', 'Open Source', 'Startup Path'], bar: 5 },
    ];

    let edges = [];
    const buildSvg = () => {
      if (!svg || window.innerWidth <= 960) return;
      svg.setAttribute('viewBox', `0 0 ${ieShell.clientWidth} ${ieShell.clientHeight}`);
      gPaths.replaceChildren(); gPulses.replaceChildren(); edges = [];

      const n1 = rel('#ie-n1'), n2 = rel('#ie-n2'), n3 = rel('#ie-n3'), fb = rel('#ie-fb');
      const n4 = rel('#ie-n4'), n5 = rel('#ie-n5'), c = rel('#ie-core');
      const n6 = rel('#ie-n6'), n7 = rel('#ie-n7');

      const bez = (x1, y1, x2, y2) => {
        const dx = Math.abs(x2 - x1) * 0.56;
        return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      };
      const defs = [
        { d: bez(n1.r, n1.cy, c.l + 10, c.cy - 22), color: '#7ef2c8', idx: [0], pulse: true, dur: '2.4s' },
        { d: bez(n2.r, n2.cy, c.l + 4, c.cy), color: '#7ef2c8', idx: [1], pulse: true, dur: '2.1s', delay: '0.4s' },
        { d: bez(n3.r, n3.cy, c.l + 12, c.cy + 24), color: '#6fe6ff', idx: [2], pulse: true, dur: '2.2s', delay: '0.8s' },
        { d: `M ${n3.cx} ${n3.b} L ${fb.cx} ${fb.t}`, color: '#a494ff', idx: [2, 6], dash: true },
        { d: `M ${c.cx} ${n4.b} L ${c.cx} ${c.t + 12}`, color: '#6fe6ff', idx: [3], pulse: true, dur: '1.6s', delay: '0.3s' },
        { d: `M ${c.cx} ${c.b - 12} L ${c.cx} ${n5.t}`, color: '#6fe6ff', idx: [4], pulse: true, dur: '1.6s', delay: '0.9s' },
        { d: bez(c.r - 10, c.cy - 18, n6.l, n6.cy), color: '#7ef2c8', idx: [5], pulse: true, dur: '2.3s', delay: '1.1s' },
        { d: bez(c.r - 10, c.cy + 18, n7.l, n7.cy), color: '#a494ff', idx: [7], pulse: true, dur: '2.3s', delay: '1.5s' },
      ];

      defs.forEach((e, i) => {
        const p = mk('path', { d: e.d, stroke: e.color, class: `ie-path ${e.dash ? 'is-dash' : 'is-draw'}` });
        gPaths.appendChild(p);
        if (!e.dash) {
          p.style.setProperty('--len', String(Math.ceil(p.getTotalLength())));
          p.style.transitionDelay = `${i * 0.08}s`;
        }
        if (e.pulse && !REDUCED) {
          const dot = mk('circle', { r: 3.4, fill: e.color, filter: 'url(#ie-glow)' });
          dot.appendChild(mk('animateMotion', { dur: e.dur, repeatCount: 'indefinite', begin: e.delay || '0s', path: e.d }));
          gPulses.appendChild(dot);
        }
        edges.push({ el: p, idx: e.idx });
      });
    };

    const order = [0, 1, 2, 3, 4, 5, 7];
    let cur = 0, pinned = false, timer = null;

    const show = (idx, user = false) => {
      cur = idx;
      const st = STAGES[idx];
      ieShell.dataset.tone = st.tone;
      nodes.forEach((n) => n.classList.toggle('is-active', Number(n.dataset.idx) === idx));
      edges.forEach(({ el, idx: list }) => {
        const hit = list.includes(idx);
        el.classList.toggle('is-hot', hit);
        el.classList.toggle('is-dim', !hit);
      });
      if (coreNum) coreNum.textContent = st.code;
      if (deckK) deckK.textContent = st.k;
      if (deckT) {
        deckT.textContent = st.title;
        if (!REDUCED) { deckT.classList.remove('is-glitch'); void deckT.offsetWidth; deckT.classList.add('is-glitch'); }
      }
      if (deckD) deckD.textContent = st.desc;
      if (chips) chips.replaceChildren(...st.tags.map((t) => { const s = document.createElement('span'); s.textContent = t; return s; }));
      bars.forEach((b, bi) => b.classList.toggle('is-on', bi <= st.bar));
      if (shock && !REDUCED) { shock.classList.remove('is-ping'); void shock.offsetWidth; shock.classList.add('is-ping'); }
      if (user) SFX.node();
    };

    const step = (dir) => {
      pinned = true;
      const pos = Math.max(0, order.indexOf(cur));
      show(order[(pos + dir + order.length) % order.length], true);
    };

    nodes.forEach((n) => {
      const i = Number(n.dataset.idx);
      n.addEventListener('pointerenter', () => { pinned = true; show(i, true); });
      n.addEventListener('click', () => { pinned = true; show(i, true); });
      n.addEventListener('focus', () => { pinned = true; show(i, false); });
    });
    ieShell.addEventListener('pointerleave', () => { pinned = false; });
    if (coreBtn) coreBtn.addEventListener('click', () => step(1));
    const prevBtn = $('#ie-prev', ieShell), nextBtn = $('#ie-next', ieShell);
    if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => step(1));

    const obs = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        ieShell.classList.add('in');
        buildSvg();
        document.fonts?.ready.then(buildSvg);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          ieShell.classList.add('is-drawn');
          show(0);
          if (!REDUCED && !timer) {
            timer = setInterval(() => { if (!pinned && document.visibilityState === 'visible') { const p = Math.max(0, order.indexOf(cur)); show(order[(p + 1) % order.length]); } }, 3000);
          }
        }));
        obs.disconnect();
      }
    }, { threshold: 0.14 });
    obs.observe(ieShell);

    let rAF = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(buildSvg);
    });
  }

  /* =======================================================
     6C. INTERACTIVE HAIRLINE FOLDER ARCHIVE (#hl-archive)
     ======================================================= */
  const arShell = $('#hl-archive');
  if (arShell) {
    const svg = $('#ar-svg', arShell);
    const arBadge = $('#ar-badge', arShell);
    const arStamp = $('#ar-stamp', arShell);
    const arTitle = $('#ar-title', arShell);
    const arDesc = $('#ar-desc', arShell);
    const arChips = $('#ar-chips', arShell);
    const arTabs = $$('.ar-tab', arShell);
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs = {}, parent = null) => {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      if (parent) parent.appendChild(el);
      return el;
    };

    const DOSSIERS = [
      { code: '01', stamp: 'PILLAR // RESEARCH', tone: 'mint', title: 'Research & Exploration', desc: 'Paper discussions, problem framing, and guided inquiry so students move beyond tutorials into real AI questions.', tags: ['Paper Reading', 'Problem Framing', 'Guided Inquiry'] },
      { code: '02', stamp: 'PILLAR // BUILD', tone: 'cyan', title: 'AI Development', desc: 'Hands-on building with LLMs, AI agents, RAG pipelines, APIs, and working prototypes you can actually demo.', tags: ['LLMs & APIs', 'Agentic AI', 'RAG Systems'] },
      { code: '03', stamp: 'PILLAR // NETWORK', tone: 'violet', title: 'Community & Network', desc: 'Connect directly with curious builders across departments at NIAT College, AMET University — beginners welcome.', tags: ['Peer Learning', 'NIAT @ AMET', 'All Levels'] },
      { code: '04', stamp: 'PILLAR // COLLAB', tone: 'mint', title: 'Research Collaborations', desc: 'Form cross-skill teams with peers, faculty advisors, and external mentors on ambitious student problems.', tags: ['Team Builds', 'Faculty Links', 'Mentors'] },
      { code: '05', stamp: 'PILLAR // PIPELINE', tone: 'cyan', title: 'Research-to-Product', desc: 'A clear path from rough idea to scoped prototype, testing loop, showcase feature, and public launch.', tags: ['Structured Flow', 'Milestones', 'Real Shipping'] },
      { code: '06', stamp: 'PILLAR // SUPPORT', tone: 'violet', title: 'Project Support', desc: 'Honest technical reviews, guidance when stuck, and weekly spotlight backing across official club channels.', tags: ['Code Reviews', 'Guidance', 'Weekly Feature'] },
    ];

    // 2:1 isometric projection matching original Hairline Archive tray
    const N = DOSSIERS.length, W = 94, H = 54, G = 16, TW = 25, TH = 8, TK = 1.6;
    const TABS = [6, 34, 62];
    const REST = -12, BACK = -25, FWD = 21, LIFT = 26;
    const X0 = -6, X1 = W + 6, Y0 = -9, Y1 = (N - 1) * G + 9, WH = 21, WT = 2.6;
    const rad = (d) => (d * Math.PI) / 180;
    const cos45 = Math.cos(rad(45)), sin45 = Math.sin(rad(45)), S = 1.92, K = 0.5;
    const raw = (x, y, z) => [(x * cos45 - y * cos45) * S, ((x * sin45 + y * sin45) * K - z) * S];
    // Center bounding box on (220, 178) inside 460x320 viewBox
    const box = [[X0,Y0,0],[X1,Y1,0],[X1,Y0,0],[X0,Y1,0],[X0,Y0,H+TH+LIFT],[X1,Y0,H+TH+LIFT]].map((p) => raw(...p));
    const xs = box.map((p) => p[0]), ys = box.map((p) => p[1]);
    const OX = 220 - (Math.min(...xs) + Math.max(...xs)) / 2;
    const OY = 158 - (Math.min(...ys) + Math.max(...ys)) / 2;
    const P = (x, y, z) => { const p = raw(x, y, z); return [p[0] + OX, p[1] + OY]; };
    const poly = (pts) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + 'Z';
    const seg = (a, b) => `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`;
    const rectPts = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

    const gRoot = mk('g', {}, svg);
    // Tray floor & back wall
    mk('path', { d: poly(rectPts(X0, Y0, X1, Y1).map(([x, y]) => P(x, y, 0))), class: 'tr-back' }, gRoot);
    mk('path', { d: poly([P(X0, Y0, 0), P(X1, Y0, 0), P(X1, Y0, WH), P(X0, Y0, WH)]), class: 'tr-back' }, gRoot);
    mk('path', { d: poly([P(X0, Y0, 0), P(X0, Y1, 0), P(X0, Y1, WH), P(X0, Y0, WH)]), class: 'tr-back' }, gRoot);
    mk('path', { d: seg(P(X0 + WT, Y0 + WT, 3), P(X1 - WT, Y0 + WT, 3)), class: 'tr-lo' }, gRoot);

    const beam = mk('path', { class: 'ar-beam' }, gRoot);

    // Folders (back i=0 -> front i=N-1 so occlusion is exact)
    const cards = DOSSIERS.map((d, i) => {
      const t0 = TABS[i % 3];
      const shape = [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]];
      const grp = mk('g', { class: 'fd-grp' }, gRoot);
      const back = mk('path', { class: 'fd-back' }, grp);
      const face = mk('path', { class: 'fd-face' }, grp);
      const head = mk('path', { class: 'fd-head' }, grp);
      const rules = mk('path', { class: 'fd-rule' }, grp);
      const dots = Array.from({ length: N }, (_, k) => mk('circle', { r: 1.15, class: `fd-dot ${k === i ? 'is-key' : ''}` }, grp));
      const lbl = mk('text', { class: 'fd-lbl' }, grp);
      lbl.textContent = d.code;
      return { i, d, t0, shape, grp, back, face, head, rules, dots, lbl, a: REST, ta: REST, z: 0, tz: 0, va: 0, vz: 0 };
    });

    // Front tray wall & handle slot (occludes bottom of folders)
    const hx = (X0 + X1) / 2;
    mk('path', { d: poly([P(X0, Y1, 0), P(X1, Y1, 0), P(X1, Y1, WH), P(X0, Y1, WH)]), class: 'tr-front' }, gRoot);
    mk('path', { d: poly([P(X1, Y0, 0), P(X1, Y1, 0), P(X1, Y1, WH), P(X1, Y0, WH)]), class: 'tr-front' }, gRoot);
    mk('path', { d: poly([P(hx - 13, Y1, 7.5), P(hx + 13, Y1, 7.5), P(hx + 13, Y1, 14), P(hx - 13, Y1, 14)]), class: 'tr-lo' }, gRoot);
    mk('path', { d: seg(P(X0, Y1, WH), P(X1, Y1, WH)) + seg(P(X1, Y0, WH), P(X1, Y1, WH)), class: 'fd-head' }, gRoot);

    const drawCard = (c) => {
      const yb = c.i * G, s = Math.sin(rad(c.a)), cs = Math.cos(rad(c.a));
      const w = (u, v) => P(u, yb + v * s, v * cs + c.z);
      const wb = (u, v) => P(u, yb + v * s - TK * cs, v * cs + TK * s + c.z);
      c.back.setAttribute('d', poly(c.shape.map((p) => wb(p[0], p[1]))));
      c.face.setAttribute('d', poly(c.shape.map((p) => w(p[0], p[1]))));
      c.head.setAttribute('d', seg(w(7, H - 12), w(W - 7, H - 12)));
      c.rules.setAttribute('d', [H - 22, H - 30, H - 38].map((v) => seg(w(7, v), w(W - 7, v))).join(''));
      c.dots.forEach((el, k) => {
        const pt = w(c.t0 + TW / 2 + (k - (N - 1) / 2) * 3.1, H + TH / 2);
        el.setAttribute('cx', pt[0].toFixed(1));
        el.setAttribute('cy', pt[1].toFixed(1));
      });
      const lp = w(9, H - 5);
      c.lbl.setAttribute('x', lp[0].toFixed(1));
      c.lbl.setAttribute('y', lp[1].toFixed(1));
    };

    let active = 0, pinned = false, rafId = 0, lastT = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastT) / 1000)); lastT = now;
      let moving = false;
      const k = 120, damp = 22;
      cards.forEach((c) => {
        const aa = (c.ta - c.a) * k - c.va * damp; c.va += aa * dt; c.a = clamp(c.a + c.va * dt, -30, 24);
        const az = (c.tz - c.z) * k - c.vz * damp; c.vz += az * dt; c.z = clamp(c.z + c.vz * dt, 0, LIFT + 2);
        if (Math.abs(c.ta - c.a) < 0.08 && Math.abs(c.va) < 0.08) { c.a = c.ta; c.va = 0; } else moving = true;
        if (Math.abs(c.tz - c.z) < 0.08 && Math.abs(c.vz) < 0.08) { c.z = c.tz; c.vz = 0; } else moving = true;
        drawCard(c);
      });
      const ac = cards[active];
      if (ac) {
        const s = Math.sin(rad(ac.a)), cs = Math.cos(rad(ac.a));
        const tip = P(W, ac.i * G + (H - 8) * s, (H - 8) * cs + ac.z);
        beam.setAttribute('d', `M${tip[0].toFixed(1)},${tip[1].toFixed(1)}L460,160`);
      }
      if (moving) rafId = requestAnimationFrame(tick); else rafId = 0;
    };
    const wake = () => { if (!rafId) { lastT = performance.now(); rafId = requestAnimationFrame(tick); } };

    const select = (idx, user = false) => {
      active = clamp(idx, 0, N - 1);
      const d = DOSSIERS[active];
      arShell.dataset.tone = d.tone;
      cards.forEach((c, i) => {
        c.ta = i < active ? BACK : i > active ? FWD : 0;
        c.tz = i === active ? LIFT : 0;
        c.grp.classList.toggle('is-hi', i === active);
      });
      if (arBadge) arBadge.textContent = `DOSSIER ${d.code} / 06`;
      if (arStamp) arStamp.textContent = d.stamp;
      if (arTitle) {
        arTitle.textContent = d.title;
        if (!REDUCED) { arTitle.classList.remove('is-glitch'); void arTitle.offsetWidth; arTitle.classList.add('is-glitch'); }
      }
      if (arDesc) arDesc.textContent = d.desc;
      if (arChips) arChips.replaceChildren(...d.tags.map((t) => { const s = document.createElement('span'); s.textContent = t; return s; }));
      arTabs.forEach((b, i) => { b.classList.toggle('is-active', i === active); b.setAttribute('aria-selected', String(i === active)); });
      if (REDUCED) {
        cards.forEach((c) => { c.a = c.ta; c.z = c.tz; c.va = 0; c.vz = 0; drawCard(c); });
      } else {
        wake();
      }
      if (user) SFX.node();
    };

    // Screen-space folder picking along the tray spine
    const pick = (ev) => {
      const r = svg.getBoundingClientRect();
      const vx = ((ev.clientX - r.left) / r.width) * 460;
      const vy = ((ev.clientY - r.top) / r.height) * 320;
      let best = -1, bd = 1e9;
      cards.forEach((c) => {
        const pt = P(W / 2, c.i * G + H * 0.72 * Math.sin(rad(REST)), H * 0.72 * Math.cos(rad(REST)));
        const d = Math.hypot(vx - pt[0], (vy - pt[1]) * 1.15);
        if (d < bd) { bd = d; best = c.i; }
      });
      return bd < 130 ? best : -1;
    };

    svg.addEventListener('pointermove', (ev) => {
      const hit = pick(ev);
      if (hit >= 0 && hit !== active) { pinned = true; select(hit, true); }
    });
    svg.addEventListener('click', (ev) => {
      const hit = pick(ev);
      if (hit >= 0) { pinned = true; select(hit, true); }
    });
    arTabs.forEach((btn, i) => {
      btn.addEventListener('click', () => { pinned = true; select(i, true); });
      btn.addEventListener('pointerenter', () => { pinned = true; if (active !== i) select(i, true); });
    });
    arShell.addEventListener('pointerleave', () => { pinned = false; });

    cards.forEach(drawCard);
    select(0);
    if (!REDUCED) setInterval(() => { if (!pinned && document.visibilityState === 'visible') select((active + 1) % N); }, 3400);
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
