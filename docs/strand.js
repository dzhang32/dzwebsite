// The hero picture. Ten threads take three shapes, from left to right:
//   1. Biology: two strands of five threads twist into a DNA double helix.
//   2. Software: the helix opens and the threads run through the layers of a software stack.
//      Each base leaves the helix and becomes a block on one of the layers.
//   3. AI agents: the threads run through an orchestrator, four subagents, evals and human review.
// Every frame depends only on the time, so the picture never jumps. It does not follow the pointer.
// Narrow screens cut the same picture into three strips, like a line of text that wraps.

const STRAND = (() => {
  const canvas = document.querySelector("#strand"), box = document.querySelector("#story"), list = document.querySelector("#stages");
  const g = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const INK = { oak: "#2a201a", plank: "#382b24", side: "#1f1712", edge: "#7a6557", ash: "#f5ece2", dust: "#c9baad", celadon: "#a5d0ba", straw: "#f0cb7c", sage: "#7f9f90", coral: "#e58f73", dark: "#14211a" };
  const THREADS = ["#c6e6d5", "#a5d0ba", "#8cbca5", "#75a68f", "#5f8f79", "#b8893f", "#cb9f50", "#dcb365", "#f0cb7c", "#f8e0a9"];

  // ---- The software stack: four layers, with tools from the CV ----
  const LAYERS = [["Packages", "Python, R, Rust"], ["Pipelines", "Nextflow"], ["Containers", "Docker, Kubernetes"], ["Cloud", "AWS"]];
  const TEAM = [0, 0, 0, 1, 1, 2, 2, 3, 3, 3];                // the layer, and later the subagent, of each thread
  // Blocks by layer, column and row. Lower layers use the front cells, because the layer above hides the rest.
  // The upper strand fills the first list and the lower strand fills the second.
  const UPPER = [[0, 1, 0], [0, 0, 3], [0, 3, 2], [1, 1, 0], [0, 1, 2], [0, 3, 0], [0, 1, 3], [1, 3, 1], [0, 2, 1], [0, 0, 1], [1, 3, 0], [0, 2, 3]];
  const LOWER = [[2, 1, 0], [3, 3, 0], [1, 2, 0], [3, 1, 0], [2, 3, 2], [3, 3, 2], [2, 2, 0], [1, 3, 2], [3, 2, 0], [2, 3, 0], [3, 3, 1], [2, 3, 1]];
  const HUES = [INK.celadon, INK.straw, INK.ash, INK.celadon, INK.sage, INK.straw, INK.celadon];
  const BLOCKS = UPPER.flatMap((u, m) => [u, LOWER[m]]).map(([layer, i, j], n) => ({ layer, i, j, hue: HUES[(n * 3) % 7], tall: 0.09 + 0.13 * ((n * 7) % 5) / 4 }));

  // ---- The agent run: what happens at each second ----
  const AGENTS = ["check_data", "write_tests", "review_code", "write_docs"];   // independent jobs, so they can run in parallel
  const RUN = 13;
  const HOP = 0.6;                                             // seconds for a signal from one box to the next
  const WORK = [[1.4, 2.0], [1.4, 2.8], [1.4, 2.4], [1.4, 3.2]];   // first start and length of each subagent
  const FAILS = 1, BACK = 5.5, BACK_FOR = 1.2, AGAIN = [7.6, 1.3];  // write_tests fails its evals once, then runs again
  const PASS = AGAIN[0] + AGAIN[1] + HOP, HUMAN = PASS + 0.2 + 0.45, DONE = HUMAN + 0.8, CLEAR = RUN - 0.45;

  const EVERY = 0.9;                                           // seconds between two base pairs
  const CYCLE = (BLOCKS.length / 2) * EVERY;                   // seconds until every block has been replaced once
  const FLY = 1.6, SPEED = 170;                                // flight time of a base, speed of a signal in pixels per second
  const LEVELS = 32;                                           // steps of line strength

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, f) => a + (b - a) * f;
  const smooth = (f) => ((f = clamp(f)), f * f * (3 - 2 * f));
  const mod = (a, b) => ((a % b) + b) % b;
  const mix = (a, b, f) => {
    const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(n(a, i), n(b, i), clamp(f)))).join()})`;
  };
  const mono = (px) => `500 ${px}px "Red Hat Mono",ui-monospace,monospace`;
  const sans = (px, w = 600) => `${w} ${px}px "Mona Sans",system-ui,sans-serif`;
  const wide = (font, text) => { g.font = font; return g.measureText(text).width; };

  let G, dpr = 1;

  // ---- Where everything goes ----
  function agentSizes(fs, tight) {
    const s = { fs, small: fs * 0.9, h: fs * 2.5 };
    s.wo = wide(sans(fs), "Orchestrator") + fs * 1.7;
    s.ws = Math.max(...AGENTS.map((name) => wide(mono(s.small), name))) + fs * 2.7;
    s.we = fs * 4.9; s.he = fs * 4.1;
    s.wh = wide(sans(fs), "Human") + fs * 1.6; s.hh = fs * 3.7;
    s.g1 = fs * (tight ? 1.9 : 3.3); s.g2 = fs * (tight ? 0.9 : 1.7);
    s.total = s.wo + s.g1 + s.ws + s.g1 + s.we + s.g2 + s.wh;
    return s;
  }

  function layout() {
    const w = box.clientWidth, strips = matchMedia("(max-width:900px)").matches;
    const wrap = document.querySelector(".top .wrap"), css = getComputedStyle(wrap), r = wrap.getBoundingClientRect();
    const left = r.left + parseFloat(css.paddingLeft), right = r.right - parseFloat(css.paddingRight);
    const o = { w, strips };
    let A;
    if (strips) {
      const room = Math.min(right - left + 10, 560);
      o.fs = Math.min(15, room / 27); o.a = Math.min(150, room * 0.305);
      o.amp = Math.min(58, w * 0.15); o.wave = Math.min(230, w * 0.52);
      o.tag = wide(sans(o.fs * 0.92, 400), LAYERS[2][1]) + 8;
      o.xc = w + (w - (o.a * 2 + o.tag + 10)) / 2 + o.a;
      A = agentSizes(Math.min(15, (room + 4) / agentSizes(10, true).total * 10), true);
      o.xo = 2 * w + (w - A.total) / 2 + A.wo / 2;
      o.p0 = o.xc - o.a; o.open = w * 0.6; o.off = w * 0.84;
      const label = 92, lane = Math.max(2.6, o.fs * 0.25), step = Math.max(o.a * 0.46, o.fs * 3.4 + lane * 2), hs = [o.amp * 2 + 44, o.a * 1.1 + step * 3 + 52, A.fs * 22];
      let y = 0;
      o.cut = hs.map((h, i) => { const c = { x: i * w, top: y + label, h, label: y }; y += label + h + 14; return c; });
      o.h = y; o.cy = 0; o.tagEnd = 2 * w;
    } else {
      o.h = canvas.clientHeight;
      o.fs = clamp(w * 0.0104, 11, 15);
      o.amp = Math.min(o.h * 0.27, w * 0.083, 124); o.wave = clamp(w * 0.155, 150, 235);
      A = agentSizes(o.fs);
      o.xo = right - A.total + A.wo / 2;
      o.a = Math.min(w * 0.092, o.h * 0.27, 136);
      o.tag = wide(sans(o.fs * 0.92, 400), LAYERS[2][1]) + 8;
      o.tagEnd = o.xo - A.wo / 2 - o.fs * 4;
      o.xc = o.tagEnd - o.tag - 10 - o.a;
      o.p0 = o.xc - o.a; o.open = o.p0 - w * 0.1; o.off = o.p0 - w * 0.045;
      o.cy = o.h / 2; o.cut = [{ x: 0, top: 0, h: o.h }];
    }
    o.A = A; o.b = o.a * 0.5; o.thick = Math.max(4, o.a * 0.055);
    o.k = (Math.PI * 2) / o.wave; o.gap = o.wave / 9.5; o.v = o.gap / EVERY; o.lane = Math.max(2.6, o.fs * 0.25);
    // the two lines of a layer's label always fit between its own threads and the threads of the next layer
    o.label = o.lane + o.fs * 0.35; o.step = Math.max(o.a * 0.46, o.label + o.fs * 2.5 + o.fs * 0.55 + o.lane);
    o.layerY = (k) => o.cy + (k - 1.5) * o.step;
    o.iso = (k, p, q, up = 0) => [o.xc + o.a * (p + q - 1), o.layerY(k) + o.b * (p - q) - up];
    // boxes of the agent system
    o.xs = o.xo + A.wo / 2 + A.g1 + A.ws / 2; o.xe = o.xs + A.ws / 2 + A.g1 + A.we / 2; o.xh = o.xe + A.we / 2 + A.g2 + A.wh / 2;
    o.agentY = (m) => o.cy + (m - 1.5) * A.fs * 4;
    o.backY = o.cy - A.fs * 9.1;

    // each thread after the helix
    o.seat = THREADS.map((_, i) => { const mine = TEAM.map((t, n) => [t, n]).filter(([t]) => t === TEAM[i]).map(([, n]) => n); return (mine.indexOf(i) - (mine.length - 1) / 2) * o.lane; });
    o.rule = (i) => o.layerY(TEAM[i]) + o.seat[i];
    o.paths = THREADS.map((_, i) => {
      const k = TEAM[i], off = o.seat[i], d = (i - 4.5) * o.lane, pts = [];
      const add = (x, y, cut) => { const q = pts.at(-1); pts.push({ x, y, cut, s: q && !cut ? q.s + Math.hypot(x - q.x, y - q.y) : q ? q.s : 0 }); };
      const to = (x, y, n = 6) => { const q = pts.at(-1); for (let j = 1; j <= n; j++) add(lerp(q.x, x, j / n), lerp(q.y, y, j / n)); };
      const bend = (x, y, n = 18) => { const q = pts.at(-1); for (let j = 1; j <= n; j++) add(lerp(q.x, x, j / n), lerp(q.y, y, smooth(j / n))); };
      const e = off / o.b, n = e * 0.9;
      add(o.p0, o.rule(i)); pts.layer = [0];
      const turns = k ? [[0.25 - n + e, 0.25 - n], [0.75 + n, 0.25 - n], [0.75 + n, 0.75 + n - e]] : [[0.25 + n, 0.25 + n - e], [0.25 + n, 0.75 - n], [0.75 - n + e, 0.75 - n]];
      turns.forEach(([p, q]) => to(...o.iso(k, p, q)));
      to(o.xc + o.a, o.rule(i)); pts.layer.push(pts.length - 1);
      to(o.tagEnd, o.rule(i), 3);
      if (strips) { add(2 * w, o.cy + d, true); to(o.xo - A.wo / 2, o.cy + d, 3); } else bend(o.xo - A.wo / 2, o.cy + d);
      pts.hub = pts.at(-1).s;
      to(o.xo + A.wo / 2, o.cy + d, 2); pts.leave = pts.at(-1).s;
      bend(o.xs - A.ws / 2, o.agentY(k) + off); pts.enter = pts.at(-1).s;
      to(o.xs + A.ws / 2, o.agentY(k) + off, 2); pts.exit = pts.at(-1).s;
      bend(o.xe - A.we / 2, o.cy + d); pts.evals = pts.at(-1).s;
      to(o.xe + A.we / 2, o.cy + d, 2); pts.passed = pts.at(-1).s;
      to(o.xh - A.wh / 2, o.cy + d, 2); pts.human = pts.at(-1).s;
      to((strips ? 3 : 1) * w + 10, o.cy + d, 8);
      return pts;
    });
    // the way back from the evals to the orchestrator
    const back = [], R = A.fs * 1.6, push = (x, y) => { const q = back.at(-1); back.push({ x, y, s: q ? q.s + Math.hypot(x - q.x, y - q.y) : 0 }); };
    push(o.xe, o.cy - A.he / 2); push(o.xe, o.backY + R);
    for (let j = 1; j <= 8; j++) push(o.xe - R + R * Math.cos((j / 8) * Math.PI / 2), o.backY + R - R * Math.sin((j / 8) * Math.PI / 2));
    push(o.xo + R, o.backY);
    for (let j = 1; j <= 8; j++) push(o.xo + R - R * Math.sin((j / 8) * Math.PI / 2), o.backY + R - R * Math.cos((j / 8) * Math.PI / 2));
    push(o.xo, o.cy - A.h / 2); o.back = back;

    G = o;
    BLOCKS.forEach((b, n) => {
      const [x, y] = o.iso(b.layer, (b.i + 0.5) / 4, (b.j + 0.5) / 4);
      Object.assign(b, { x, y, up: o.a * b.tall, thread: TEAM.indexOf(b.layer) + (n % (b.layer % 3 ? 2 : 3)) });
      const path = o.paths[b.thread];
      b.s = path.slice(0, path.layer[1] + 1).reduce((best, q) => (Math.hypot(q.x - x, q.y - y) < Math.hypot(best.x - x, best.y - y) ? q : best)).s;
    });

    dpr = 2;                                                   // also on standard screens: slanted edges look jagged at 1
    if (strips) box.style.height = o.h + "px"; else box.style.height = "";
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(o.h * dpr);
    // stage names sit under the picture, or above their own strip
    const second = o.p0, third = o.xo - A.wo / 2;
    list.style.gridTemplateColumns = strips ? "" : `${second}px ${third - second}px 1fr`;
    [...list.children].forEach((li, i) => { li.style.top = strips ? o.cut[i].label + "px" : ""; li.style.paddingLeft = !strips && i === 0 ? left + "px" : ""; });
  }

  const at = (path, s) => {
    let lo = 1, hi = path.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (path[m].s < s) lo = m + 1; else hi = m; }
    const p = path[lo - 1], q = path[lo], f = q.s > p.s ? clamp((s - p.s) / (q.s - p.s)) : 1;
    return q.cut ? [q.x, q.y] : [lerp(p.x, q.x, f), lerp(p.y, q.y, f)];
  };

  // ---- The helix ----
  const turn = (x, t, strand) => G.k * (x - G.v * t) + (strand ? 2.5 : 0);
  const opened = (x) => smooth((x - G.open) / ((G.strips ? G.w * 0.99 : G.p0) - G.open));
  function thread(i, x, t) {
    const strand = i < 5 ? 0 : 1, a = turn(x, t, strand) + ((i % 5) - 2) * 0.17, f = opened(x);
    const line = G.strips ? lerp((i - 4.5) * G.amp * 0.24, G.rule(i), G.p0 - G.w < 60 ? +(x >= G.w) : smooth((x - G.w) / (G.p0 - G.w))) : G.rule(i);
    return { y: lerp(G.cy + G.amp * Math.sin(a), line, f), z: lerp(Math.cos(a), 1, f), a: lerp(0.34 + 0.66 * (0.5 + 0.5 * Math.cos(a)), 1, f) };
  }
  function halves(m, t) {                                      // the two bases of pair m, still on their strands
    const x = G.off - G.v * (m * EVERY - t);
    return [0, 1].map((s) => {
      const me = thread(s ? 7 : 2, x, t), other = thread(s ? 2 : 7, x, t), gap = other.y - me.y;
      return { x, y: me.y, len: Math.sign(gap) * Math.min(Math.abs(gap) / 2, G.amp * 0.86), z: me.z };
    });
  }

  // ---- Drawing helpers ----
  const glow = [1, 1, 1]; let lit = null;
  const stage = (x) => (x < (G.open + G.p0) / 2 ? 0 : x < (G.strips ? 2 * G.w : G.tagEnd + G.fs * 2) ? 1 : 2);
  let shown = 0;                                               // how far the first drawing has reached
  const alpha = (x, a = 1) => clamp(a) * clamp((shown - x) / 150) * glow[stage(x)];
  const solid = (x) => clamp((shown - x) / 150);                // like alpha, but not dimmed: hides what is behind a dimmed shape
  const pill = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const say = (text, x, y, font, color, align = "center") => { g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y); };

  function strokes(runs) {                                     // batches short pieces by strength, so a frame needs few strokes
    runs.forEach((levels, i) => levels.forEach((path, l) => { if (path) { g.globalAlpha = l / LEVELS; g.strokeStyle = THREADS[i]; g.stroke(path); } }));
  }
  function run(levels, a, x0, y0, x1, y1) {
    const l = Math.round(a * LEVELS); if (l < 1) return;
    const p = (levels[l] ||= new Path2D()); p.moveTo(x0, y0); p.lineTo(x1, y1);
  }
  const fine = () => { g.lineCap = "butt"; g.lineJoin = "round"; g.lineWidth = G.strips ? 1.5 : 1.8; };

  // ---- 1. Biology ----
  function helix(t, from) {
    fine();
    const back = THREADS.map(() => []), front = THREADS.map(() => []), wrap = G.strips ? G.w : Infinity;
    for (let i = 0; i < 10; i++) {
      let q = null;
      for (let x = Math.max(-10, from - 10); x < G.p0 + 6; x += 6) {
        if (q && q.x < wrap && x >= wrap) { const e = thread(i, wrap - 0.01, t); run(front[i], alpha(wrap, e.a), q.x, q.y, wrap, e.y); q = null; x = wrap; }
        const X = Math.min(x, G.p0), c = thread(i, X, t);
        if (q) run(c.z < 0 ? back[i] : front[i], alpha(X, c.a), q.x, q.y, X, c.y);
        q = { x: X, y: c.y };
      }
    }
    strokes(back);
    g.lineCap = "round"; g.lineWidth = G.strips ? 4 : 5.5;
    const next = Math.ceil(t / EVERY);
    for (let m = next; m < next + (G.off + 30) / G.gap; m++) halves(m, t).forEach((b, s) => {
      if (Math.abs(b.len) < 4) return;
      g.globalAlpha = alpha(b.x, 0.5 + 0.5 * smooth(0.5 + b.z / 2)); g.strokeStyle = BLOCKS[mod(m * 2 + s, BLOCKS.length)].hue;
      const dir = Math.sign(b.len); g.beginPath(); g.moveTo(b.x, b.y + dir * 3); g.lineTo(b.x, b.y + b.len - dir * 3.5); g.stroke();
    });
    fine(); strokes(front);
  }

  // ---- 2. Software ----
  function blockState(n, t) {                                  // up: how much of the block stands; gone: seconds since it left
    const m = Math.floor(n / 2) * EVERY, age = mod(t - m - FLY * 0.86, CYCLE), life = CYCLE - FLY * 0.86 + 0.35;
    return { up: smooth(age / 0.45) * (1 - smooth((age - life) / 0.4)), gone: mod(t - m - 0.45, CYCLE) };
  }
  function block(b, up, a) {
    const s = 0.035, p0 = b.i / 4 + s, p1 = (b.i + 1) / 4 - s, q0 = b.j / 4 + s, q1 = (b.j + 1) / 4 - s, h = b.up * up, I = (p, q, z) => G.iso(b.layer, p, q, z);
    g.globalAlpha = solid(G.xc) * clamp(up * 3); g.fillStyle = INK.oak;
    poly([I(p0, q0, 0), I(p1, q0, 0), I(p1, q1, 0), I(p1, q1, h), I(p0, q1, h), I(p0, q0, h)]); g.fill();
    g.globalAlpha = a * clamp(up * 3);
    g.fillStyle = mix(b.hue, INK.oak, 0.34); poly([I(p0, q0, 0), I(p1, q0, 0), I(p1, q0, h), I(p0, q0, h)]); g.fill();
    g.fillStyle = mix(b.hue, INK.oak, 0.56); poly([I(p1, q0, 0), I(p1, q1, 0), I(p1, q1, h), I(p1, q0, h)]); g.fill();
    g.fillStyle = b.hue; poly([I(p0, q0, h), I(p1, q0, h), I(p1, q1, h), I(p0, q1, h)]); g.fill();
  }
  function software(t) {
    fine();
    const a = alpha(G.xc), states = BLOCKS.map((_, n) => blockState(n, t));
    for (let k = 3; k >= 0; k--) {
      const L = G.iso(k, 0, 0), F = G.iso(k, 1, 0), R = G.iso(k, 1, 1), B = G.iso(k, 0, 1), z = G.thick, low = ([x, y]) => [x, y + z];
      g.globalAlpha = solid(G.xc); g.fillStyle = INK.oak; poly([L, B, R, low(R), low(F), low(L)]); g.fill();
      g.globalAlpha = a; g.lineWidth = 1.2; g.strokeStyle = INK.edge;
      g.fillStyle = INK.side; poly([L, F, R, low(R), low(F), low(L)]); g.fill(); g.stroke();
      g.globalAlpha = a * 0.94; g.fillStyle = INK.plank; poly([L, F, R, B]); g.fill(); g.globalAlpha = a; g.stroke();
      fine();
      const runs = THREADS.map(() => []);
      G.paths.forEach((pts, i) => { if (TEAM[i] === k) for (let j = pts.layer[0] + 1; j <= pts.layer[1]; j++) run(runs[i], alpha(pts[j].x, 0.95), pts[j - 1].x, pts[j - 1].y, pts[j].x, pts[j].y); });
      strokes(runs);
      BLOCKS.map((b, n) => [b, n]).filter(([b]) => b.layer === k).sort(([c], [d]) => c.i - c.j - d.i + d.j).forEach(([b, n]) => { if (states[n].up > 0.01) block(b, states[n].up, a); });
      const y = G.layerY(k), x = G.xc + G.a + 10;
      g.globalAlpha = alpha(x);
      say(LAYERS[k][0], x, y + G.label + G.fs * 0.65, sans(G.fs), INK.ash, "left");
      say(LAYERS[k][1], x, y + G.label + G.fs * 1.85, sans(G.fs * 0.92, 400), INK.dust, "left");
    }
    // the signal that each block sends to the agents
    BLOCKS.forEach((b, n) => {
      const path = G.paths[b.thread], gone = states[n].gone, s = b.s + SPEED * gone * smooth(gone / 0.8);
      if (s >= path.hub) return;
      const [x, y] = at(path, s);
      g.globalAlpha = alpha(x, clamp(gone / 0.3) * clamp((path.hub - s) / 12)); g.fillStyle = b.hue; dot(x, y, G.strips ? 2.8 : 3.6);
    });
  }
  function flights(t) {                                        // bases on their way from the helix to the stack
    for (let m = Math.floor((t - FLY) / EVERY); m * EVERY <= t; m++) {
      const f = (t - m * EVERY) / FLY; if (f >= 1) continue;
      halves(m, m * EVERY).forEach((b, s) => {
        const goal = BLOCKS[mod(m * 2 + s, BLOCKS.length)], e = smooth(f), u = 1 - e, y0 = b.y + b.len / 2, y1 = goal.y - goal.up, reach = (goal.x - b.x) * 0.45;
        const x = u ** 3 * b.x + 3 * u * u * e * (b.x + reach) + 3 * u * e * e * (goal.x - reach * 0.4) + e ** 3 * goal.x;
        const y = u ** 3 * y0 + 3 * u * u * e * y0 + 3 * u * e * e * (y1 - G.a * 0.3) + e ** 3 * y1;
        const size = G.a * 0.1, thick = lerp(G.strips ? 4 : 5.5, size, smooth(f / 0.4)), long = lerp(Math.abs(b.len) - 6, size * 1.5, smooth(f / 0.42));
        g.save(); g.translate(x, y); g.rotate((Math.PI / 2) * (1 - smooth(f / 0.55)));
        g.globalAlpha = alpha(x, 1 - smooth((f - 0.86) / 0.14)); g.fillStyle = goal.hue; pill(0, 0, Math.max(thick, long), thick, 4); g.fill(); g.restore();
      });
    }
  }

  // ---- 3. AI agents ----
  function agents(t) {
    const A = G.A, T = mod(t, RUN), on = alpha(G.xo + A.wo), clear = 1 - smooth((T - CLEAR) / 0.4), fs = A.fs;
    const between = (a, b) => smooth((T - a) / 0.25) * (1 - smooth((T - b) / 0.25));
    const signal = (path, a, b, start, length) => {
      const f = (T - start) / length; if (f <= 0 || f >= 1) return;
      const [x, y] = at(path, lerp(a, b, smooth(f))); g.globalAlpha = on * clamp(f * 8) * clamp((1 - f) * 8); g.fillStyle = INK.ash; dot(x, y, G.strips ? 3.6 : 4.6);
    };
    const node = (x, y, w, h, heat, done, fill = INK.plank) => {
      pill(x, y, w, h, fs * 0.6); g.globalAlpha = solid(G.xo + A.wo); g.fillStyle = INK.oak; g.fill(); g.globalAlpha = on; g.fillStyle = fill; g.fill();
      g.strokeStyle = heat > 0.02 ? mix(INK.edge, INK.straw, heat) : mix(INK.edge, INK.celadon, done); g.lineWidth = 1.5 + heat * 0.8; g.stroke();
    };

    // the way back
    const retry = between(BACK - 0.1, BACK + BACK_FOR + 0.1);
    g.globalAlpha = on * lerp(0.75, 1, retry); g.strokeStyle = mix(INK.edge, INK.coral, retry); g.lineWidth = 2; g.setLineDash([6, 6]);
    g.beginPath(); G.back.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.stroke(); g.setLineDash([]);
    const word = wide(sans(fs * 0.92, 500), "Retry") + fs * 1.2;
    g.globalAlpha = solid(G.xo + A.wo); g.fillStyle = INK.oak; g.fillRect(G.xs - word / 2, G.backY - fs, word, fs * 2); g.globalAlpha = on;
    say("Retry", G.xs, G.backY + 1, sans(fs * 0.92, 500), mix(INK.dust, INK.coral, retry));

    // signals run under the boxes
    WORK.forEach(([start, length], m) => { const p = G.paths[[1, 3, 5, 8][m]]; signal(p, p.leave, p.enter, start - HOP, HOP); signal(p, p.exit, p.evals, start + length, HOP); });
    const fix = G.paths[3], out = G.paths[5];
    signal(G.back, 0, G.back.at(-1).s, BACK, BACK_FOR); signal(fix, fix.leave, fix.enter, AGAIN[0] - HOP, HOP); signal(fix, fix.exit, fix.evals, AGAIN[0] + AGAIN[1], HOP);
    signal(out, out.passed, out.human, PASS + 0.2, 0.45);

    // orchestrator
    const lead = Math.max(between(0.1, 0.9), between(BACK + BACK_FOR, AGAIN[0] - HOP));
    node(G.xo, G.cy, A.wo, A.h * 1.25, lead, 1, INK.celadon); say("Orchestrator", G.xo, G.cy + 1, sans(fs), INK.dark);

    // subagents: a status light, the name and a progress bar
    AGENTS.forEach((name, m) => {
      const y = G.agentY(m), [start, length] = WORK[m], twice = m === FAILS && T > AGAIN[0] - 0.05;
      const f = clamp((T - (twice ? AGAIN[0] : start)) / (twice ? AGAIN[1] : length)), busy = f > 0 && f < 1 ? 1 : 0;
      const failed = m === FAILS && T > start + length + HOP && !twice, done = f >= 1 ? clear : 0;
      node(G.xs, y, A.ws, A.h, busy, failed ? 0 : done);
      if (failed) { g.strokeStyle = INK.coral; g.lineWidth = 1.8; g.stroke(); }
      const x = G.xs - A.ws / 2 + fs * 0.95;
      g.fillStyle = busy ? INK.straw : failed ? INK.coral : mix(INK.edge, INK.celadon, done); dot(x, y - fs * 0.12, fs * 0.27);
      say(name, x + fs * 0.75, y - fs * 0.1, mono(A.small), f > 0 && clear > 0.5 ? INK.ash : INK.dust, "left");
      if (f > 0) { const W = A.ws - fs * 1.3; g.globalAlpha = on * clear; g.fillStyle = busy ? INK.straw : failed ? INK.coral : INK.celadon; g.beginPath(); g.roundRect(G.xs - W / 2, y + A.h / 2 - fs * 0.5, W * f, Math.max(2, fs * 0.16), 2); g.fill(); }
    });
    g.globalAlpha = on; say("Subagents in parallel", G.xs, G.agentY(3) + A.h / 2 + fs * 1.35, sans(fs * 0.92, 400), INK.dust);

    // evals: one mark for each subagent
    const checking = Math.max(between(WORK[0][0] + WORK[0][1] + HOP, BACK), between(PASS - 0.2, PASS + 0.3));
    node(G.xe, G.cy, A.we, A.he, checking, T > PASS ? clear : 0); say("Evals", G.xe, G.cy - fs * 0.72, sans(fs), INK.ash);
    WORK.forEach(([start, length], m) => {
      const first = start + length + HOP, bad = m === FAILS && T < PASS, seen = smooth((T - (T >= PASS && m === FAILS ? PASS : first)) / 0.2) * clear;
      const x = G.xe + (m - 1.5) * fs * 1.02, y = G.cy + fs * 0.82, r = fs * 0.4;
      g.globalAlpha = on; pill(x, y, r * 2, r * 2, fs * 0.2); g.fillStyle = mix(INK.oak, bad ? INK.coral : INK.celadon, seen); g.fill();
      g.globalAlpha = on * seen; g.strokeStyle = INK.dark; g.lineWidth = Math.max(1.3, fs * 0.12); g.beginPath();
      if (bad) { g.moveTo(x - r * 0.42, y - r * 0.42); g.lineTo(x + r * 0.42, y + r * 0.42); g.moveTo(x + r * 0.42, y - r * 0.42); g.lineTo(x - r * 0.42, y + r * 0.42); }
      else { g.moveTo(x - r * 0.5, y); g.lineTo(x - r * 0.12, y + r * 0.42); g.lineTo(x + r * 0.55, y - r * 0.42); }
      g.stroke();
    });

    // human review
    const agreed = smooth((T - DONE) / 0.3) * clear;
    node(G.xh, G.cy, A.wh, A.hh, between(HUMAN, DONE), agreed, mix(INK.plank, INK.celadon, agreed));
    const ink = agreed > 0.5 ? INK.dark : INK.ash;
    say("Human", G.xh, G.cy - fs * 0.6, sans(fs), ink); say("review", G.xh, G.cy + fs * 0.65, sans(fs), ink);
  }

  // ---- One frame ----
  function draw(t, from, to) {
    g.textBaseline = "middle";
    if (from < G.p0) helix(t, from);
    fine();
    const runs = THREADS.map(() => []);
    G.paths.forEach((pts, i) => { for (let k = pts.layer[1] + 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; if (!b.cut && b.x > from - 40 && a.x < to + 40) run(runs[i], alpha(b.x, 0.9), a.x, a.y, b.x, b.y); } });
    strokes(runs);
    if (to > G.p0 - 20 && from < G.tagEnd) software(t);
    if (to > G.tagEnd && !(G.strips && from < 2 * G.w)) agents(t);
    if (from < G.tagEnd) flights(t);
    g.globalAlpha = 1;
  }

  function frame(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, G.w, G.h);
    if (!G.strips) return draw(t, -10, G.w + 10);
    G.cut.forEach((c, i) => {
      g.save(); g.beginPath(); g.rect(0, c.top, G.w, c.h); g.clip(); g.translate(-c.x, c.top + c.h / 2 + (i === 2 ? G.A.fs * 1.4 : 0));
      draw(t, c.x, c.x + G.w); g.restore();
    });
  }

  // ---- Time ----
  let time = 1, last = null, held = false, seen = true, raf = 0;
  const reach = () => (G.strips ? 3 : 1) * G.w + 200;
  function tick(now) {
    if (still.matches) return wake();
    const dt = last == null ? 0 : Math.min(0.05, (now - last) / 1000); last = now;
    if (!held) time += dt;
    shown = Math.min(reach(), shown + dt * reach() / 1.7);
    let moving = shown < reach();
    glow.forEach((v, i) => { const want = lit == null || lit === i ? 1 : 0.28; glow[i] = Math.abs(want - v) < 0.01 ? want : v + (want - v) * Math.min(1, dt * 9); if (glow[i] !== want) moving = true; });
    frame(time);
    raf = seen && (!held || moving) ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => {
    if (still.matches) { cancelAnimationFrame(raf); raf = 0; time = 4.6; shown = reach(); glow.forEach((_, i) => { glow[i] = lit == null || lit === i ? 1 : 0.28; }); frame(time); return; }
    if (!raf) { last = null; raf = requestAnimationFrame(tick); }
  };

  return {
    start() {
      const again = () => { layout(); if (still.matches || !raf) { frame(time); wake(); } };
      layout(); new ResizeObserver(again).observe(box); new ResizeObserver(again).observe(document.querySelector(".top .wrap"));
      new IntersectionObserver((all) => { seen = all[all.length - 1].isIntersecting; if (seen) wake(); }).observe(canvas);
      still.addEventListener("change", wake);
      Promise.all([document.fonts.load(mono(15)), document.fonts.load(sans(15)), document.fonts.load(sans(15, 400))]).finally(again);
      wake();
    },
    light(i) { lit = i; wake(); },
    hold() { held = !held; wake(); return held; },
    show(t) { time = t; shown = reach(); frame(t); },           // draws one moment, for tests
    tags() {                                                   // free space around the layer labels in pixels, for tests
      const down = G.label + G.fs * 2.35, next = G.step - G.lane - 1;
      return { below: +(next - down).toFixed(1), above: +(G.label + G.fs * 0.2 - G.lane - 1).toFixed(1), right: +(G.tagEnd - (G.xc + G.a + 10 + wide(sans(G.fs * 0.92, 400), LAYERS[2][1]))).toFixed(1), stack: [Math.round(G.layerY(0) - G.b - G.a * 0.22 - (G.strips ? -G.cut[1].h / 2 : 0)), Math.round((G.strips ? G.cut[1].h / 2 : G.h) - G.layerY(3) - G.b - G.thick)] };
    },
    get time() { return time; },
  };
})();
