/**
 * Pipeline: six stepped isometric terrace slabs representing the club's
 * Learn → Explore → Research → Develop → Validate → Deploy cycle.
 * Hovering any stage lifts it smoothly on the 700ms lift curve while the
 * remaining stages respond staggered outwards by distance. Rest holds a
 * composed climbing silhouette with stage 03 (research) marked bright.
 */
const {
  Cam, clamp, facing, fit, open, prism, proj, rings, seg,
  tdone, tset, tval, tween, disposer, flatDot, mk, place, pointer, put, reflect, register, solid,
} = HL;

const STAGES = ["learn", "explore", "research", "develop", "validate", "deploy"];
const N = STAGES.length, W = 24, D = 84, GAP = 4.5, LIFT = 22;
const BASE_H = [12, 18, 28, 34, 42, 50];
const REST_HI = 2;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;
  const xEnd = N * W + (N - 1) * GAP;
  const C = Cam(45, 0.5, 1.56);
  fit(C, [[-8, -8, -6], [xEnd + 8, D + 8, -6], [xEnd + 8, -8, -6], [-8, D + 8, -6], [xEnd, 0, 50 + LIFT]], 200, 170);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-8, -8, xEnd + 8, D + 8, 8, 2.2);
  reflect(svg, g, P, front, pr, -5, 12);
  put(solid(g), prism(P, front, pr, pi, -5, 0));

  const guidePath = mk("path", { class: "nf dash lo" }, g);
  const guides = [];
  const items = [];

  for (let i = 0; i < N; i++) {
    const x0 = i * (W + GAP), x1 = x0 + W;
    const [ring, inner] = rings(x0, 0, x1, D, 4.2, 1.3);
    const el = solid(g);
    const track = mk("path", { class: "nf lo" }, el.g);
    const dots = [];
    for (let k = 0; k < N; k++) dots.push(flatDot(el.g, C, 0.72, k === i ? "dot" : "dot off"));
    guides.push([x0 + W / 2, D / 2]);
    items.push({
      i, x0, x1, ring, inner, el, track, dots,
      h0: BASE_H[i], h: tween(BASE_H[i]), drawn: NaN,
    });
  }
  guidePath.setAttribute("d", open(guides.map((pt) => P(pt[0], pt[1], 1))));

  // Static rest centres along screen x so picking never flickers when a slab moves.
  const restCx = items.map((it) => P((it.x0 + it.x1) / 2, D / 2, it.h0)[0]);
  const spanMin = restCx[0] - 28, spanMax = restCx[N - 1] + 28;

  function drawItem(it, h, isHi) {
    if (h !== it.drawn) {
      it.drawn = h;
      put(it.el, prism(P, front, it.ring, it.inner, 0, h));
      const cx = (it.x0 + it.x1) / 2;
      it.track.setAttribute("d", seg(P(cx, 12, h), P(cx, D - 24, h)));
      it.dots.forEach((d, k) => place(d, P(cx, D - 18 + (k - (N - 1) / 2) * 3.1, h)));
    }
    it.el.sil.classList.toggle("hi", isHi);
    it.track.classList.toggle("hi", isHi);
    it.dots.forEach((d, k) => {
      d.setAttribute("class", "dot" + (k === it.i ? (isHi ? "" : " m") : " off"));
    });
  }

  let act = -1;
  items.forEach((it) => drawItem(it, it.h0, it.i === REST_HI));

  const B = register(stage, (_dt, now) => {
    let moving = false;
    const hiIdx = act < 0 ? REST_HI : act;
    for (const it of items) {
      const h = Math.max(4, tval(it.h, now));
      drawItem(it, h, it.i === hiIdx);
      if (!tdone(it.h, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    const hiIdx = a < 0 ? REST_HI : a;
    for (const it of items) {
      const dist = Math.abs(it.i - from);
      const lift = a < 0 ? 0 : it.i === a ? LIFT : dist === 1 ? 8 : dist === 2 ? -4 : -7;
      tset(it.h, it.h0 + lift, now, dist * stag);
      it.el.sil.classList.toggle("hi", it.i === hiIdx);
      it.track.classList.toggle("hi", it.i === hiIdx);
    }
    read.textContent = a < 0 ? "rest" : `0${a + 1} ${STAGES[a]}`;
    B.wake();
  }

  function pick([sx, sy]) {
    if (sy < 62 || sy > 268 || sx < spanMin || sx > spanMax) return -1;
    let best = -1, bd = 1e9;
    for (let i = 0; i < N; i++) {
      const d = Math.abs(sx - restCx[i]);
      if (d < bd) { bd = d; best = i; }
    }
    return bd <= 28 ? clamp(best, 0, N - 1) : -1;
  }

  bag.add(pointer(stage, { move: (p) => setActive(pick(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "pipeline",
  means: "Six stepped terrace stages rise under the pointer from learn to deploy, cascading outwards.",
  rules: [1, 2, 5, 8, 9],
  range: [0, 42, 88],
  tour: [[148, 178], [218, 152], [292, 134], null],
  mount,
});
