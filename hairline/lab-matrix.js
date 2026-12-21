/**
 * Lab Matrix: a 6 × 6 array of rounded research nodes on a chamfered plinth
 * representing the six Gen AI Research Lab divisions across six core pillars.
 * The pointer projects onto the ground plane and raises a damped Gaussian wave
 * of pillars on individual springs. Rest holds twin sculptural ridges with a
 * 2 × 2 dot cluster marking the primary active division peak.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS,
  flatDot, mk, place, pointer, put, reflect, register, disposer, solid,
} = HL;

const DIVS = ["llm", "agent", "rag", "multi", "safe", "apply"];
const N = 6, CELL = 21, FOOT = 16.5, HMAX = 60, EXT = N * CELL, PB = 6;

const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.42 ? 1 - (u / 0.42) * 0.68 : u <= 1 ? 0.32 - ((u - 0.42) / 0.58) * 0.22 : 0.10;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.56);
  fit(C, [[-7, -7, -PB], [EXT + 7, EXT + 7, -PB], [EXT + 7, -7, -PB], [-7, EXT + 7, -PB], [0, 0, HMAX * 0.85]], 200, 170);
  const P = proj(C), front = facing(C);
  let R = value * CELL, over = null;

  const g = mk("g", {}, svg), cols = [];
  const [pr, pi] = rings(-7, -7, EXT + 7, EXT + 7, 10, 2.2);
  reflect(svg, g, P, front, pr, -PB, 13);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const u = i / (N - 1), v = j / (N - 1);
    const h0 = 6 + 29 * Math.exp(-((u - 0.24) ** 2 + (v - 0.72) ** 2) / 0.085)
      + 16 * Math.exp(-((u - 0.78) ** 2 + (v - 0.24) ** 2) / 0.05);
    const x0 = i * CELL + (CELL - FOOT) / 2, y0 = j * CELL + (CELL - FOOT) / 2;
    const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 3.6, 1.2);
    cols.push({ i, j, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), el: solid(g), drawn: NaN });
  }

  const mark = mk("g", {}, g), md = [];
  for (let k = 0; k < 4; k++) md.push(flatDot(mark, C, 0.78, k === 0 ? "dot" : "dot m"));
  const peak = cols.reduce((a, b) => (b.h0 > a.h0 ? b : a));
  const byCell = new Map();
  cols.forEach((c) => byCell.set(c.i + "," + c.j, c));
  let mc = null, want = peak;

  function drawMark() {
    if (want !== mc) { mc = want; mc.el.g.after(mark); }
    const cx = (mc.i + 0.5) * CELL, cy = (mc.j + 0.5) * CELL, h = Math.max(0.8, mc.sp.x);
    md.forEach((el, k) => place(el, P(cx + ((k % 2) - 0.5) * 3.8, cy + (Math.floor(k / 2) - 0.5) * 3.8, h)));
  }

  function drawCol(c) {
    const h = Math.max(0.8, c.sp.x);
    if (h === c.drawn) return;
    c.drawn = h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, h));
    c.el.sil.classList.toggle("hi", h > HMAX * 0.5);
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const c of cols) { if (stepS(c.sp, dt)) m = true; drawCol(c); }
    drawMark();
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    for (const c of cols) {
      if (!over) { c.sp.t = c.h0; continue; }
      const dx = (c.i + 0.5) * CELL - over[0], dy = (c.j + 0.5) * CELL - over[1];
      c.sp.t = HMAX * falloff(Math.hypot(dx, dy) / R);
    }
    if (over) {
      const i = clamp(Math.floor(over[0] / CELL), 0, N - 1);
      const j = clamp(Math.floor(over[1] / CELL), 0, N - 1);
      want = byCell.get(i + "," + j);
      read.textContent = `${DIVS[i]} ${i + 1}·${j + 1}`;
    } else {
      want = peak;
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v * CELL; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "lab-matrix",
  means: "Six research divisions rise across a damped field of towers under the pointer.",
  rules: [1, 3, 5, 8, 9],
  range: [1.4, 2.6, 4.2],
  tour: [[142, 162], [258, 152], [202, 212], null],
  mount,
});
