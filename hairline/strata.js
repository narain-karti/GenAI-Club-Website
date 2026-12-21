/**
 * Strata: four floating isometric plates representing the annual roadmap
 * quarters (Q1 Establishment → Q2 Development → Q3 Expansion → Q4 Recognition).
 * Horizontal pointer position scrubs the vertical gap on a spring; vertical
 * pointer position picks a quarter and highlights its rim and bay dots.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, ringAt, rings, rrect, seg,
  disposer, flatDot, mk, place, pointer, put, reflect, register, solid,
} = HL;

const QUARTERS = ["q1 establish", "q2 develop", "q3 expand", "q4 summit"];
const N = QUARTERS.length, W = 112, D = 88, TH = 7.2, BASE_GAP = 16;
const REST_HI = 1;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let maxGap = value;
  const C = Cam(45, 0.5, 1.54);
  fit(C, [[-4, -4, -6], [W + 4, D + 4, -6], [W + 4, -4, -6], [-4, D + 4, -6], [W / 2, D / 2, (N - 1) * 34 + TH]], 200, 174);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [outer, inner] = rings(0, 0, W, D, 9, 2.2);
  reflect(svg, g, P, front, outer, -4, 12);

  // Dashed alignment guides behind the floating plates so occlusion stays honest.
  const guideEl = mk("path", { class: "nf dash lo" }, g);
  const corners = [[12, 12], [W - 12, 12], [W - 12, D - 12], [12, D - 12]];

  const plates = [];
  for (let i = 0; i < N; i++) {
    const grp = solid(g);
    const bay = mk("path", { class: "nf lo" }, grp.g);
    const rail = mk("path", { class: "nf lo" }, grp.g);
    const dots = [];
    for (let k = 0; k < 4; k++) dots.push(flatDot(grp.g, C, 0.85, k <= i ? "dot m" : "dot off"));
    plates.push({ i, grp, bay, rail, dots, bayR: rrect(16, 16, W - 16, D - 16, 4.5, 5), drawn: NaN });
  }

  const gapSp = { x: BASE_GAP, v: 0, t: BASE_GAP, k: 100, c: 18, m: 1, eps: 0.04 };
  let active = -1;

  function draw(gap) {
    const topZ = (N - 1) * (TH + gap) + TH;
    guideEl.setAttribute("d", corners.map((c) => seg(P(c[0], c[1], 0), P(c[0], c[1], topZ))).join(""));
    const hiIdx = active < 0 ? REST_HI : active;
    for (const pl of plates) {
      const z0 = pl.i * (TH + gap), z1 = z0 + TH;
      const isHi = pl.i === hiIdx;
      if (z0 !== pl.drawn) {
        pl.drawn = z0;
        put(pl.grp, prism(P, front, outer, inner, z0, z1));
        pl.bay.setAttribute("d", poly(ringAt(P, pl.bayR, z1)));
        pl.rail.setAttribute("d", seg(P(24, D / 2, z1), P(W - 24, D / 2, z1)));
        pl.dots.forEach((d, k) => place(d, P(26 + k * 8.5, D - 24, z1)));
      }
      pl.grp.sil.classList.toggle("hi", isHi);
      pl.bay.classList.toggle("hi", isHi);
      pl.dots.forEach((d, k) => d.setAttribute("class", "dot" + (k <= pl.i ? (isHi ? "" : " m") : " off")));
    }
  }

  draw(BASE_GAP);

  const B = register(stage, (dt) => {
    const moving = HL.stepS(gapSp, dt);
    draw(clamp(gapSp.x, 7, 36));
    return moving;
  });
  bag.add(B.unregister);

  function setPointer(p) {
    if (!p) {
      active = -1;
      gapSp.t = BASE_GAP;
      read.textContent = "rest";
      draw(clamp(gapSp.x, 7, 36));
      B.wake();
      return;
    }
    const nx = clamp((p[0] - 70) / 260, 0, 1);
    const ny = clamp((p[1] - 58) / 206, 0, 1);
    gapSp.t = 9 + nx * maxGap;
    active = clamp(N - 1 - Math.floor(ny * N), 0, N - 1);
    read.textContent = QUARTERS[active];
    draw(clamp(gapSp.x, 7, 36));
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setPointer(p), leave: () => setPointer(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { maxGap = v; if (active >= 0) B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "strata",
  means: "Four annual roadmap layers part horizontally and highlight vertically under the pointer.",
  rules: [1, 3, 4, 6, 8, 9],
  range: [12, 22, 32],
  tour: [[140, 210], [218, 152], [308, 108], null],
  mount,
});
