/**
 * Live diagrams for the Experience highlights. Each canvas replays what the
 * work actually does, and a few of them really compute it:
 *   forecast   RGB / thermal / LiDAR frames -> world model -> next two seconds
 *   retrieval  one query photo; detector boxes everything in a crowded scene, CLIP/SigLIP2 drop
 *              the wrong categories, DINOv2 the lookalikes, the ReAct agent picks the exact one
 *   graph      region features -> knowledge-graph lookup -> context flows back (GraphRAG)
 *   eval       fine-tuning loss falls, then each generated image is checked
 *   cluster    real fuzzy c-means (m = 2) on a feature cloud, live objective J
 *   rag        vector search with true nearest neighbours; hover to move the query
 * One shared animation loop runs only the canvases that are on screen.
 */

type RGB = [number, number, number];
type Pal = { acc: RGB; c2: RGB; c3: RGB; bad: RGB; text: RGB; t2: RGB; t3: RGB; mono: string };
type Env = { g: CanvasRenderingContext2D; w: number; h: number; t: number; dt: number; p: Pal; hover: { x: number; y: number } | null; clicks: number };
type Draw = (e: Env) => void;

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
}

function txt(e: Env, s: string, x: number, y: number, color: string, size: number, align: CanvasTextAlign = 'left') {
  e.g.font = `${size}px ${e.p.mono}`;
  e.g.textAlign = align;
  e.g.textBaseline = 'middle';
  e.g.fillStyle = color;
  e.g.fillText(s, x, y);
}
const fsOf = (w: number) => Math.max(8, Math.min(10, w / 48));

/* ------------------------------------------------------------------ */
/* 1 · TriCosmos: past RGB / thermal / LiDAR -> world model -> future  */
/* ------------------------------------------------------------------ */
function frame(g: CanvasRenderingContext2D, c: RGB, kind: number, x: number, y: number, s: number, a: number, id: number) {
  if (a <= 0.01) return;
  rr(g, x, y, s, s, 3);
  g.fillStyle = rgba(c, 0.12 * a);
  g.fill();
  g.lineWidth = 1;
  g.strokeStyle = rgba(c, 0.7 * a);
  g.stroke();
  const o = Math.sin(id * 1.7) * s * 0.18;
  g.fillStyle = rgba(c, 0.85 * a);
  if (kind === 0) {
    g.fillRect(x + s * 0.15, y + s * 0.62, s * 0.7, 1);
    g.fillRect(x + s * 0.3 + o, y + s * 0.4, s * 0.26, s * 0.22);
  } else if (kind === 1) {
    g.beginPath();
    g.arc(x + s * 0.5 + o * 0.7, y + s * 0.5, s * 0.2, 0, TAU);
    g.fill();
  } else {
    for (let k = 0; k < 5; k++) {
      const an = -Math.PI * (0.15 + (0.7 * k) / 4);
      g.fillRect(x + s * 0.5 + Math.cos(an) * s * 0.32 + o * 0.5 - 0.8, y + s * 0.82 + Math.sin(an) * s * 0.5 - 0.8, 1.7, 1.7);
    }
  }
}

const forecast = (): Draw => (e) => {
  const { g, w, h, p, t } = e;
  const T = 6.4;
  const u = (t % T) / T;
  const fs = fsOf(w);
  const cols = [p.acc, p.c2, p.c3];
  const names = ['RGB', 'THERMAL', 'LiDAR'];
  const ys = [0.27, 0.54, 0.81].map((v) => v * h);
  const sq = Math.min(h * 0.16, 22);
  const sp = w * 0.085;
  const bx = w * 0.4, bw = w * 0.2, by = h * 0.1, bh = h * 0.82;
  const shift = (t * 0.55) % 1;
  const pul = 0.5 + 0.5 * Math.sin(t * 3.2);

  rr(g, bx, by, bw, bh, 8);
  g.fillStyle = rgba(p.acc, 0.05 + 0.05 * pul);
  g.fill();
  g.strokeStyle = rgba(p.acc, 0.35 + 0.35 * pul);
  g.lineWidth = 1;
  g.stroke();
  txt(e, 'Cosmos', bx + bw / 2, h * 0.5 - fs - 4, rgba(p.text, 0.9), fs, 'center');
  txt(e, 'Predict2.5', bx + bw / 2, h * 0.5, rgba(p.text, 0.9), fs, 'center');
  txt(e, '2B · LoRA', bx + bw / 2, h * 0.5 + fs + 4, rgba(p.acc, 0.95), fs, 'center');
  txt(e, '→ next 2 s', w * 0.66, h * 0.07, rgba(p.t2, 0.9), fs);

  for (let r = 0; r < 3; r++) {
    const y = ys[r];
    txt(e, names[r], w * 0.04, y - sq / 2 - 5, rgba(cols[r], 0.85), fs - 1);
    for (let i = 0; i < 6; i++) {
      const x = w * 0.04 + (i + shift) * sp;
      if (x + sq > bx - 8) break;
      const a = Math.min(clamp((bx - 8 - x - sq) / sp), clamp((i + shift) / 0.8));
      frame(g, cols[r], r, x, y - sq / 2, sq, a, i - Math.floor(t * 0.55));
    }
    // packets going in and out of the model
    const q = (t * 0.9 + r * 0.33) % 1;
    g.fillStyle = rgba(cols[r], Math.sin(q * Math.PI) * 0.9);
    g.fillRect(lerp(bx - sp * 0.5, bx - 2, q), y - 1, 3, 3);
    g.fillRect(lerp(bx + bw + 2, w * 0.66 - 8, q), y - 1, 3, 3);
    // forecast slots appear one after another, then fade for the next loop
    for (let j = 0; j < 3; j++) {
      const x = w * 0.66 + j * sp * 1.15;
      const rev = ease(clamp((u - (0.3 + 0.1 * j + r * 0.02)) * 7)) * (1 - clamp((u - 0.9) * 10));
      g.setLineDash([2, 3]);
      rr(g, x, y - sq / 2, sq, sq, 3);
      g.strokeStyle = rgba(cols[r], 0.28);
      g.stroke();
      g.setLineDash([]);
      frame(g, cols[r], r, x, y - sq / 2, sq, rev, j + 3);
    }
  }
};

/* ------------------------------------------------------------------ */
/* 2 · Agentic one-shot retrieval: find this exact car from one photo  */
/* ------------------------------------------------------------------ */
function car(g: CanvasRenderingContext2D, x: number, y: number, s: number, stripe: number, c: RGB, a: number, mark: RGB) {
  g.lineWidth = 1;
  rr(g, x - s * 0.5, y - s * 0.95, s, s * 0.5, 2);
  g.fillStyle = rgba(c, 0.25 * a);
  g.fill();
  rr(g, x - s, y - s * 0.45, s * 2, s * 0.9, 2);
  g.fillStyle = rgba(c, 0.35 * a);
  g.fill();
  g.strokeStyle = rgba(c, 0.9 * a);
  g.stroke();
  g.fillStyle = rgba(mark, 0.95 * a);
  g.fillRect(x - s + s * 2 * stripe - 1, y - s * 0.45, 2.2, s * 0.9);
  g.fillStyle = rgba(c, 0.9 * a);
  for (const dx of [-0.55, 0.55]) {
    g.beginPath();
    g.arc(x + dx * s, y + s * 0.5, s * 0.2, 0, TAU);
    g.fill();
  }
}
function plane(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: RGB, a: number) {
  g.strokeStyle = rgba(c, 0.85 * a);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x - s, y); g.lineTo(x + s, y);
  g.moveTo(x + s * 0.05, y - s * 0.85); g.lineTo(x - s * 0.2, y + s * 0.85);
  g.moveTo(x - s * 0.8, y - s * 0.35); g.lineTo(x - s * 0.9, y + s * 0.35);
  g.stroke();
}

const retrieval = (): Draw => {
  const r = rng(11);
  // T = the target car, L = lookalike cars, P = aircraft, C = other clutter
  const kinds = ['T', 'L', 'L', 'L', 'P', 'P', 'P', 'C', 'C', 'C', 'C', 'C', 'C', 'C'];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  let nLook = 0;
  const objs = kinds.map((k, i) => ({
    k,
    cx: (i % 7 + 0.5) / 7 + (r() - 0.5) * 0.05,
    cy: (Math.floor(i / 7) + 0.5) / 2 + (r() - 0.5) * 0.16,
    stripe: k === 'T' ? 0.28 : 0.5 + r() * 0.3,
    // the stage that removes it: 1 = category check, 2 = fine-grained check, 4 = survives to the agent
    drop: k === 'T' ? 4 : k === 'L' ? (nLook++ === 0 ? 2 : 4) : 1,
    round: r() < 0.5,
  }));
  const stages = ['OWLv2·GDINO', 'SigLIP2·CLIP', 'DINOv2', 'ReAct agent'];
  const dropAt = [0, 0.33, 0.49];

  return (e) => {
    const { g, w, h, p, t } = e;
    const T = 8;
    const u = (t % T) / T;
    const fs = fsOf(w);
    g.globalAlpha = 1 - clamp((u - 0.95) * 20);
    const s = Math.max(5, Math.min(7, w * 0.015));
    const stage = u < 0.33 ? 0 : u < 0.49 ? 1 : u < 0.63 ? 2 : u < 0.84 ? 3 : -1;

    // the one query photo
    const ex = w * 0.035, ey = h * 0.3, ew = w * 0.13, eh = h * 0.42;
    const exA = ease(clamp(u / 0.08));
    txt(e, '1 photo', ex, h * 0.2, rgba(p.c2, exA), fs - 1);
    rr(g, ex, ey, ew, eh, 5);
    g.strokeStyle = rgba(p.c2, 0.8 * exA);
    g.lineWidth = 1;
    g.stroke();
    car(g, ex + ew / 2, ey + eh / 2 + s * 0.2, s * 1.25, 0.28, p.c2, exA, p.text);

    // the crowded scene
    const sx = w * 0.2, sy = h * 0.2, sw = w * 0.77, sh = h * 0.6;
    txt(e, 'crowded scene · training-free', sx, h * 0.09, rgba(p.t2, 0.9), fs - 1);
    rr(g, sx, sy, sw, sh, 6);
    g.fillStyle = rgba(p.t3, 0.05);
    g.fill();
    g.strokeStyle = rgba(p.t3, 0.3);
    g.stroke();

    const survivors = objs.filter((o) => o.drop === 4);
    const inspect = stage === 3 ? survivors[Math.floor(((u - 0.63) / 0.21) * survivors.length * 2) % survivors.length] : null;
    let target = { x: 0, y: 0 };
    objs.forEach((o, i) => {
      const x = sx + o.cx * sw, y = sy + o.cy * sh;
      const gone = o.drop < 4 ? clamp((u - dropAt[o.drop]) * 8) : 0;
      const dim = 1 - gone * 0.6;
      if (o.k === 'T' || o.k === 'L') car(g, x, y, s, o.stripe, p.c2, dim, o.k === 'T' ? p.text : p.t3);
      else if (o.k === 'P') plane(g, x, y, s, p.c3, dim);
      else {
        g.fillStyle = rgba(p.t3, 0.5 * dim);
        g.beginPath();
        if (o.round) g.arc(x, y, s * 0.55, 0, TAU);
        else g.rect(x - s * 0.5, y - s * 0.5, s, s);
        g.fill();
      }
      if (o.k === 'T') target = { x, y };

      // detector proposal box
      const det = clamp((u - 0.1 - i * 0.012) * 12);
      let a = det * (1 - gone);
      if (o.drop === 4 && o.k !== 'T') a *= 1 - clamp((u - 0.84) * 10);
      if (a <= 0.02) return;
      const won = o.k === 'T' && u > 0.84;
      const hot = o === inspect || won;
      const bw = s * 3.1, bh = s * 2.7;
      g.setLineDash(stage === 0 ? [3, 2] : []);
      g.strokeStyle = rgba(hot ? p.acc : p.t2, (hot ? 1 : 0.7) * a);
      g.lineWidth = won ? 2 : 1;
      g.strokeRect(x - bw / 2, y - bh / 2 - s * 0.1, bw, bh);
      g.setLineDash([]);
      if (won) txt(e, 'match', x, y - bh / 2 - 8, rgba(p.acc, clamp((u - 0.84) * 10)), fs, 'center');
    });

    // query photo -> match
    const link = clamp((u - 0.86) * 8);
    if (link > 0) {
      g.setLineDash([3, 3]);
      g.strokeStyle = rgba(p.acc, 0.7);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(ex + ew, ey + eh / 2);
      g.lineTo(lerp(ex + ew, target.x - s * 1.6, link), lerp(ey + eh / 2, target.y, link));
      g.stroke();
      g.setLineDash([]);
    }

    // the cascade, with the active stage lit; the agent hops across its seven tools
    let x = sx;
    g.font = `${fs - 1}px ${p.mono}`;
    stages.forEach((name, k) => {
      const on = k === stage;
      txt(e, name, x, h * 0.91, rgba(on ? p.acc : p.t3, on ? 1 : 0.8), fs - 1);
      x += g.measureText(name).width + 4;
      if (k < stages.length - 1) {
        txt(e, '→', x, h * 0.91, rgba(p.t3, 0.7), fs - 1);
        x += g.measureText('→').width + 4;
      }
    });
    const hop = Math.floor(t * 7) % 7;
    for (let i = 0; i < 7; i++) {
      const lit = stage === 3 && i === hop;
      g.beginPath();
      g.arc(w * 0.97 - (6 - i) * 7, h * 0.09, lit ? 2.6 : 1.7, 0, TAU);
      g.fillStyle = lit ? rgba(p.acc, 1) : rgba(p.t3, 0.55);
      g.fill();
    }
    g.globalAlpha = 1;
  };
};

/* ------------------------------------------------------------------ */
/* 3 · GraphRAG: detection asks the knowledge graph for context        */
/* ------------------------------------------------------------------ */
const graph = (): Draw => {
  // illustrative entities: the graph tells the detector what a "car" relates to
  const nodes = [
    { x: 0.6, y: 0.5, l: 'car' },
    { x: 0.77, y: 0.2, l: 'vehicle' },
    { x: 0.93, y: 0.42, l: 'truck' },
    { x: 0.83, y: 0.72, l: 'wheel' },
    { x: 0.46, y: 0.22, l: 'road' },
    { x: 0.47, y: 0.8, l: 'lane' },
    { x: 0.66, y: 0.86, l: 'sign' },
  ];
  const edges = [[0, 1], [2, 1], [0, 3], [2, 3], [0, 4], [4, 5], [4, 6], [5, 6]];
  // breadth-first depth from the node the detector asks about
  const depth = nodes.map(() => Infinity);
  depth[0] = 0;
  for (let n = 0; n < nodes.length; n++)
    for (const [a, b] of edges) {
      if (depth[a] + 1 < depth[b]) depth[b] = depth[a] + 1;
      if (depth[b] + 1 < depth[a]) depth[a] = depth[b] + 1;
    }
  return (e) => {
    const { g, w, h, p, t } = e;
    const T = 7;
    const u = (t % T) / T;
    const fs = fsOf(w);
    const fade = 1 - clamp((u - 0.94) * 16);
    g.globalAlpha = fade;
    const pos = nodes.map((n, i) => ({ x: w * n.x + Math.sin(t * 0.9 + i * 2) * w * 0.006, y: h * n.y + Math.cos(t * 0.7 + i * 3) * h * 0.02 }));
    const lit = nodes.map((_, i) => ease(clamp((u - (0.3 + 0.13 * depth[i])) * 7)));

    // image panel with the detection box
    const ix = w * 0.04, iy = h * 0.2, iw = w * 0.26, ih = h * 0.62;
    rr(g, ix, iy, iw, ih, 6);
    g.strokeStyle = rgba(p.t3, 0.4);
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = rgba(p.t3, 0.4);
    g.fillRect(ix + 6, iy + ih * 0.7, iw - 12, 1);
    const appear = ease(clamp(u / 0.12));
    const locked = clamp((u - 0.78) * 12);
    const bx = ix + iw * 0.22, by = iy + ih * 0.3, bw = iw * 0.56, bh = ih * 0.4;
    g.setLineDash(locked > 0.5 ? [] : [3, 3]);
    g.strokeStyle = rgba(locked > 0.5 ? p.acc : p.text, 0.9 * appear);
    g.lineWidth = 1.5;
    g.strokeRect(bx, by, bw * appear, bh * appear);
    g.setLineDash([]);
    txt(e, locked > 0.5 ? 'car · +context' : 'obj ?', ix, iy - 8, rgba(locked > 0.5 ? p.acc : p.t2, 0.95 * appear), fs - 1);

    // graph edges and nodes
    for (const [a, b] of edges) {
      const on = Math.min(lit[a], lit[b]);
      g.beginPath();
      g.moveTo(pos[a].x, pos[a].y);
      g.lineTo(pos[b].x, pos[b].y);
      g.strokeStyle = rgba(on > 0.05 ? p.acc : p.t3, on > 0.05 ? 0.25 + 0.5 * on : 0.22);
      g.lineWidth = 1;
      g.stroke();
      // a pulse runs along each edge as the lookup spreads
      const t0 = 0.3 + 0.13 * Math.max(depth[a], depth[b]);
      const f = clamp((u - t0 + 0.12) * 7);
      if (f > 0 && f < 1) {
        const from = depth[a] <= depth[b] ? a : b, to = from === a ? b : a;
        g.beginPath();
        g.arc(lerp(pos[from].x, pos[to].x, f), lerp(pos[from].y, pos[to].y, f), 2, 0, TAU);
        g.fillStyle = rgba(p.acc, 0.9);
        g.fill();
      }
    }
    nodes.forEach((n, i) => {
      g.beginPath();
      g.arc(pos[i].x, pos[i].y, i === 0 ? 5 : 3.6, 0, TAU);
      g.fillStyle = rgba(lit[i] > 0.05 ? p.acc : p.t3, lit[i] > 0.05 ? 0.4 + 0.6 * lit[i] : 0.5);
      g.fill();
      txt(e, n.l, pos[i].x, pos[i].y + (i === 0 ? 13 : 11), rgba(p.t2, 0.5 + 0.5 * lit[i]), fs - 1, 'center');
    });

    // query going out, context package coming back
    const out = clamp((u - 0.15) / 0.15);
    if (out > 0 && out < 1) {
      // the region's image features travel as a little vector
      const fx = lerp(bx + bw, pos[0].x, ease(out)), fy = lerp(by + bh / 2, pos[0].y, ease(out));
      for (let k = 0; k < 5; k++) {
        g.fillStyle = rgba(p.c2, 0.35 + 0.6 * Math.abs(Math.sin(k * 2.3)));
        g.fillRect(fx - 10 + k * 4, fy - 2, 3, 4);
      }
    }
    if (u > 0.08 && u < 0.32) txt(e, 'features', bx + bw / 2, by + bh + 9, rgba(p.c2, 0.9), fs - 1, 'center');
    const back = clamp((u - 0.62) / 0.16);
    if (back > 0 && back < 1) {
      const k = ease(back);
      rr(g, lerp(pos[0].x, bx + bw, k) - 4, lerp(pos[0].y, by + bh / 2, k) - 4, 8, 8, 2);
      g.fillStyle = rgba(p.acc, 1);
      g.fill();
    }
    g.globalAlpha = 1;
    txt(e, 'FalkorDB · Docker', w * 0.97, h * 0.07, rgba(p.t3, 0.9), fs - 1, 'right');
  };
};

/* ------------------------------------------------------------------ */
/* 4 · Fine-tune a VLM, then evaluate beyond CLIPScore                 */
/* ------------------------------------------------------------------ */
const evalScene = (): Draw => {
  const r = rng(5);
  const tiles = Array.from({ length: 6 }, () => ({ a: 0.2 + r() * 0.6, b: 0.25 + r() * 0.5, c: r(), ok: true }));
  tiles[3].ok = false;
  const noise = Array.from({ length: 60 }, () => r() - 0.5);
  return (e) => {
    const { g, w, h, p, t } = e;
    const T = 7.5;
    const u = (t % T) / T;
    const fs = fsOf(w);
    const fade = 1 - clamp((u - 0.94) * 16);
    g.globalAlpha = fade;

    // loss curve
    const lx = w * 0.05, ly = h * 0.24, lw = w * 0.38, lh = h * 0.56;
    txt(e, 'fine-tune', lx, h * 0.09, rgba(p.t2, 0.95), fs);
    txt(e, 'loss', lx - 2, ly - 6, rgba(p.t3, 0.8), fs - 2);
    g.strokeStyle = rgba(p.t3, 0.45);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx, ly + lh);
    g.lineTo(lx + lw, ly + lh);
    g.stroke();
    const q = ease(clamp(u / 0.38));
    const n = Math.floor(q * 59);
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const s = i / 59;
      const L = 0.1 + 0.85 * Math.exp(-3.4 * s) + noise[i] * 0.1 * (1 - s) ** 1.2;
      const x = lx + s * lw, y = ly + (1 - clamp(L)) * lh + lh * 0.02;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
      if (i === n) {
        g.strokeStyle = rgba(p.acc, 0.95);
        g.lineWidth = 1.6;
        g.stroke();
        g.beginPath();
        g.arc(x, y, 3, 0, TAU);
        g.fillStyle = rgba(p.acc, 1);
        g.fill();
        g.beginPath();
        g.arc(x, y, 3 + (t * 6) % 6, 0, TAU);
        g.strokeStyle = rgba(p.acc, 0.35 * (1 - ((t * 6) % 6) / 6));
        g.lineWidth = 1;
        g.stroke();
      }
    }

    // generated images get checked, one by one
    const gx = w * 0.52, gy = h * 0.27, gw = w * 0.44, gh = h * 0.62, gap = 6;
    const tw = (gw - gap * 2) / 3, th = (gh - gap) / 2;
    txt(e, 'evaluate · beyond CLIPScore', gx, h * 0.09, rgba(p.t2, 0.95), fs);
    tiles.forEach((tile, i) => {
      const x = gx + (i % 3) * (tw + gap), y = gy + Math.floor(i / 3) * (th + gap);
      const start = 0.46 + 0.075 * i;
      const prog = clamp((u - start) / 0.1);
      const done = prog >= 1;
      rr(g, x, y, tw, th, 4);
      const grd = g.createLinearGradient(x, y, x + tw, y + th);
      grd.addColorStop(0, rgba(p.c2, 0.22));
      grd.addColorStop(1, rgba(p.c3, 0.22));
      g.fillStyle = grd;
      g.fill();
      g.beginPath();
      g.arc(x + tw * tile.a, y + th * tile.b, th * (0.14 + tile.c * 0.1), 0, TAU);
      g.fillStyle = rgba(p.text, 0.18);
      g.fill();
      const bad = done && !tile.ok;
      rr(g, x, y, tw, th, 4);
      g.strokeStyle = rgba(bad ? p.bad : done ? p.acc : p.t3, done ? 0.8 : 0.3);
      g.lineWidth = 1;
      g.stroke();
      if (prog > 0 && prog < 1) {
        g.fillStyle = rgba(p.acc, 0.85);
        g.fillRect(x, y + prog * th - 1, tw, 2);
      }
      if (done) {
        const mx = x + tw - 7, my = y + 7;
        g.strokeStyle = rgba(bad ? p.bad : p.acc, 1);
        g.lineWidth = 1.6;
        g.beginPath();
        if (bad) {
          g.moveTo(mx - 3, my - 3); g.lineTo(mx + 3, my + 3);
          g.moveTo(mx + 3, my - 3); g.lineTo(mx - 3, my + 3);
        } else {
          g.moveTo(mx - 3.5, my); g.lineTo(mx - 1, my + 3); g.lineTo(mx + 3.5, my - 3);
        }
        g.stroke();
      }
    });
    g.globalAlpha = 1;
  };
};

/* ------------------------------------------------------------------ */
/* 5 · Fuzzy c-means, actually running                                 */
/* ------------------------------------------------------------------ */
const cluster = (): Draw => {
  const K = 3, M = 2;
  type P = { x: number; y: number };
  let seed = 7, seen = 0;
  let pts: P[] = [], cen: P[] = [], trail: P[][] = [];
  let U: number[][] = [];
  let iter = 0, acc = 0, hold = 0, J = 0, done = false;

  const memberships = () => {
    J = 0;
    U = pts.map((pt) => {
      const d = cen.map((c) => Math.max(1e-9, (pt.x - c.x) ** 2 + (pt.y - c.y) ** 2));
      const u = d.map((dk) => 1 / d.reduce((s, dj) => s + (dk / dj) ** (1 / (M - 1)), 0));
      u.forEach((uk, k) => (J += uk ** M * d[k]));
      return u;
    });
  };
  const reset = () => {
    const r = rng(seed);
    const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
    const blobs = [[0.2, 0.42], [0.52, 0.72], [0.78, 0.3]];
    pts = [];
    blobs.forEach(([bx, by]) => {
      for (let i = 0; i < 20; i++) pts.push({ x: clamp(bx + gauss() * 0.065, 0.02, 0.98), y: clamp(by + gauss() * 0.08, 0.04, 0.96) });
    });
    for (let i = 0; i < 6; i++) {
      const a = blobs[i % 3], b = blobs[(i + 1) % 3], f = 0.3 + r() * 0.4;
      pts.push({ x: lerp(a[0], b[0], f) + gauss() * 0.03, y: lerp(a[1], b[1], f) + gauss() * 0.03 });
    }
    cen = Array.from({ length: K }, () => ({ x: 0.42 + (r() - 0.5) * 0.2, y: 0.5 + (r() - 0.5) * 0.2 }));
    trail = cen.map((c) => [{ ...c }]);
    iter = 0; acc = 0; hold = 0; done = false;
    memberships();
  };
  const step = () => {
    let move = 0;
    cen = cen.map((c, k) => {
      let sx = 0, sy = 0, sw = 0;
      pts.forEach((pt, i) => {
        const wgt = U[i][k] ** M;
        sx += wgt * pt.x; sy += wgt * pt.y; sw += wgt;
      });
      const n = { x: sx / sw, y: sy / sw };
      move = Math.max(move, Math.hypot(n.x - c.x, n.y - c.y));
      return n;
    });
    cen.forEach((c, k) => trail[k].push({ ...c }));
    memberships();
    iter++;
    if (move < 0.002 || iter >= 18) done = true;
  };
  reset();

  return (e) => {
    const { g, w, h, p, dt } = e;
    if (e.clicks !== seen) {
      seen = e.clicks;
      seed += 100;
      reset();
    }
    if (!done) {
      acc += dt;
      if (acc > 0.32) { acc = 0; step(); }
    } else if ((hold += dt) > 2) {
      seed++;
      reset();
    }
    const cols = [p.acc, p.c2, p.c3];
    const px = w * 0.05, py = h * 0.2, pw = w * 0.9, ph = h * 0.7;
    const X = (v: number) => px + v * pw, Y = (v: number) => py + v * ph;
    const fs = fsOf(w);
    txt(e, 'AE features · fuzzy c-means', w * 0.04, h * 0.09, rgba(p.t2, 0.95), fs);
    txt(e, `iter ${String(iter).padStart(2, '0')} · J=${J.toFixed(3)}`, w * 0.96, h * 0.09, rgba(done ? p.acc : p.t2, 0.95), fs, 'right');
    txt(e, 'click to reseed', w * 0.96, h * 0.95, rgba(p.t3, 0.7), fs - 1, 'right');

    pts.forEach((pt, i) => {
      let r = 0, gg = 0, b = 0;
      U[i].forEach((u, k) => { r += u * cols[k][0]; gg += u * cols[k][1]; b += u * cols[k][2]; });
      const jx = Math.sin(e.t * 1.3 + i * 1.9) * 0.9, jy = Math.cos(e.t * 1.1 + i * 2.3) * 0.9;
      g.beginPath();
      g.arc(X(pt.x) + jx, Y(pt.y) + jy, 2.6, 0, TAU);
      g.fillStyle = rgba([r, gg, b], 0.92);
      g.fill();
    });
    cen.forEach((c, k) => {
      g.beginPath();
      trail[k].forEach((q, i) => (i ? g.lineTo(X(q.x), Y(q.y)) : g.moveTo(X(q.x), Y(q.y))));
      g.strokeStyle = rgba(cols[k], 0.4);
      g.lineWidth = 1;
      g.stroke();
      g.beginPath();
      g.arc(X(c.x), Y(c.y), 6.5, 0, TAU);
      g.strokeStyle = rgba(cols[k], 1);
      g.lineWidth = 2;
      g.stroke();
      g.beginPath();
      g.arc(X(c.x), Y(c.y), 1.8, 0, TAU);
      g.fillStyle = rgba(p.text, 1);
      g.fill();
    });
  };
};

/* ------------------------------------------------------------------ */
/* 6 · RAG: embed the query, find the nearest chunks, feed an LLM      */
/* ------------------------------------------------------------------ */
const rag = (): Draw => {
  const r = rng(21);
  const centres = [[0.25, 0.3], [0.7, 0.35], [0.45, 0.75]];
  const chunks = Array.from({ length: 32 }, (_, i) => {
    const c = centres[i % 3];
    return { x: clamp(c[0] + (r() - 0.5) * 0.36, 0.04, 0.96), y: clamp(c[1] + (r() - 0.5) * 0.36, 0.06, 0.94) };
  });
  const answer = Array.from({ length: 4 }, () => Array.from({ length: 6 }, () => 0.1 + r() * 0.12));
  let loop = -1;
  let q = { x: 0.4, y: 0.4 };
  const K = 4;

  return (e) => {
    const { g, w, h, p, t, hover } = e;
    const T = 9;
    const u = (t % T) / T;
    const lp = Math.floor(t / T);
    if (lp !== loop) {
      loop = lp;
      const rn = rng(100 + lp);
      const c = centres[Math.floor(rn() * 3)];
      q = { x: clamp(c[0] + (rn() - 0.5) * 0.2, 0.08, 0.92), y: clamp(c[1] + (rn() - 0.5) * 0.2, 0.1, 0.9) };
    }
    const fs = fsOf(w);
    const px = w * 0.03, py = h * 0.2, pw = w * 0.49, ph = h * 0.72;
    let uu = u, hovering = false, qx = q.x, qy = q.y;
    if (hover && hover.x >= px && hover.x <= px + pw && hover.y >= py && hover.y <= py + ph) {
      qx = (hover.x - px) / pw;
      qy = (hover.y - py) / ph;
      uu = 0.36;
      hovering = true;
    }
    const fade = hovering ? 1 : 1 - clamp((uu - 0.95) * 20);
    g.globalAlpha = fade;
    const X = (v: number) => px + v * pw, Y = (v: number) => py + v * ph;

    // the API call wrapping it all
    txt(e, 'POST /query · FastAPI · on-prem', px, h * 0.09, rgba(p.t2, 0.95), fs);
    if (uu > 0.9) txt(e, '200 OK', w * 0.97, h * 0.09, rgba(p.acc, 1), fs, 'right');

    // vector space with true nearest neighbours
    rr(g, px, py, pw, ph, 8);
    g.fillStyle = rgba(p.t3, 0.05);
    g.fill();
    g.strokeStyle = rgba(p.t3, 0.3);
    g.lineWidth = 1;
    g.stroke();
    const order = chunks
      .map((c, i) => ({ i, d: (c.x - qx) ** 2 + (c.y - qy) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, K)
      .map((o) => o.i);
    const qShow = ease(clamp((uu - 0.08) * 10));

    chunks.forEach((c, i) => {
      const j = order.indexOf(i);
      const on = j >= 0 ? ease(clamp((uu - 0.2 - 0.04 * j) * 8)) : 0;
      g.beginPath();
      g.arc(X(c.x), Y(c.y), 2.2 + on * 1.6, 0, TAU);
      g.fillStyle = on > 0 ? rgba(p.acc, 0.4 + 0.6 * on) : rgba(p.t3, 0.5);
      g.fill();
      if (on > 0 && qShow > 0) {
        g.beginPath();
        g.moveTo(X(qx), Y(qy));
        g.lineTo(lerp(X(qx), X(c.x), on), lerp(Y(qy), Y(c.y), on));
        g.strokeStyle = rgba(p.acc, 0.55);
        g.stroke();
      }
    });
    if (qShow > 0) {
      const ring = clamp((uu - 0.1) * 4);
      if (ring < 1) {
        g.beginPath();
        g.arc(X(qx), Y(qy), ring * pw * 0.3, 0, TAU);
        g.strokeStyle = rgba(p.c2, 0.6 * (1 - ring));
        g.stroke();
      }
      g.beginPath();
      g.moveTo(X(qx), Y(qy) - 5 * qShow);
      g.lineTo(X(qx) + 5 * qShow, Y(qy));
      g.lineTo(X(qx), Y(qy) + 5 * qShow);
      g.lineTo(X(qx) - 5 * qShow, Y(qy));
      g.closePath();
      g.fillStyle = rgba(p.c2, 1);
      g.fill();
    }
    if (!hovering) txt(e, 'hover to move the query', px + 7, py + ph - 8, rgba(p.t3, 0.7), fs - 1);

    // retrieved chunks fly to the LLM
    const lx = w * 0.585, ly = h * 0.34, lw = w * 0.13, lh = h * 0.3;
    order.forEach((ci, j) => {
      const f = clamp((uu - 0.4 - 0.025 * j) * 7);
      if (f <= 0 || f >= 1) return;
      const k = ease(f);
      const sx = X(chunks[ci].x), sy = Y(chunks[ci].y);
      const ex = lx, ey = ly + lh / 2;
      const cx = lerp(sx, ex, 0.5), cy = Math.min(sy, ey) - 14;
      const x = (1 - k) ** 2 * sx + 2 * (1 - k) * k * cx + k * k * ex;
      const y = (1 - k) ** 2 * sy + 2 * (1 - k) * k * cy + k * k * ey;
      g.fillStyle = rgba(p.acc, 1);
      g.fillRect(x - 2.5, y - 2.5, 5, 5);
    });
    const busy = uu > 0.5 && uu < 0.92 ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
    rr(g, lx, ly, lw, lh, 6);
    g.fillStyle = rgba(p.acc, 0.06 + 0.12 * busy);
    g.fill();
    g.strokeStyle = rgba(p.acc, uu > 0.5 ? 0.85 : 0.4);
    g.stroke();
    txt(e, 'LLM', lx + lw / 2, ly + lh / 2, rgba(p.text, 0.95), fs, 'center');

    // the answer streams out token by token
    const ax = w * 0.77, aw = w * 0.2;
    const total = answer.reduce((s, l) => s + l.length, 0);
    const shown = clamp((uu - 0.55) / 0.33) * total;
    let n = 0, lastX = ax, lastY = h * 0.28;
    answer.forEach((line, li) => {
      let x = ax;
      const y = h * (0.28 + 0.14 * li);
      line.forEach((tw) => {
        const tokW = tw * aw * 2;
        if (n < shown && x + tokW <= ax + aw + 1) {
          rr(g, x, y - 3, tokW - 2, 6, 2);
          g.fillStyle = rgba(p.text, 0.5);
          g.fill();
          lastX = x + tokW; lastY = y;
        }
        x += tokW;
        n++;
      });
    });
    if (uu > 0.55 && uu < 0.9 && Math.floor(t * 3) % 2 === 0) {
      g.fillStyle = rgba(p.acc, 1);
      g.fillRect(lastX, lastY - 5, 2, 10);
    }
    txt(e, 'answer', ax, h * 0.86, rgba(p.t3, 0.8), fs - 1);
    g.globalAlpha = 1;
  };
};

const SCENES: Record<string, { make: () => Draw; still: number }> = {
  forecast: { make: forecast, still: 6.4 * 0.8 },
  retrieval: { make: retrieval, still: 8 * 0.9 },
  graph: { make: graph, still: 7 * 0.88 },
  eval: { make: evalScene, still: 7.5 * 0.88 },
  cluster: { make: cluster, still: 3.5 },
  rag: { make: rag, still: 9 * 0.92 },
};

/* ------------------------------------------------------------------ */
/* runner                                                              */
/* ------------------------------------------------------------------ */
function readPalette(): Pal {
  const cs = getComputedStyle(document.documentElement);
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const pg = probe.getContext('2d', { willReadFrequently: true })!;
  const col = (name: string, fallback: string): RGB => {
    pg.clearRect(0, 0, 1, 1);
    pg.fillStyle = '#000';
    pg.fillStyle = cs.getPropertyValue(name).trim() || fallback;
    pg.fillRect(0, 0, 1, 1);
    const d = pg.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  };
  return {
    acc: col('--accent', '#3fe3c2'),
    c2: col('--fig-2', '#f5b84a'),
    c3: col('--fig-3', '#a58bff'),
    bad: col('--fig-bad', '#ff6b5b'),
    text: col('--text', '#e9eeec'),
    t2: col('--text-2', '#a3aeaa'),
    t3: col('--text-3', '#6f7b77'),
    mono: cs.getPropertyValue('--font-mono').trim() || 'ui-monospace, monospace',
  };
}

type Inst = { el: HTMLCanvasElement; g: CanvasRenderingContext2D; draw: Draw; env: Env; vis: boolean; still: number; dpr: number };

export function initExperience() {
  const root = document.getElementById('experience');
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pal = readPalette();
  new MutationObserver(() => {
    pal = readPalette();
    insts.forEach((i) => (i.env.p = pal));
    if (reduced) insts.forEach(renderStill);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

  const insts: Inst[] = [];
  const paint = (i: Inst) => {
    i.g.setTransform(i.dpr, 0, 0, i.dpr, 0, 0);
    i.g.clearRect(0, 0, i.env.w, i.env.h);
    i.draw(i.env);
  };
  // reduced motion: run the scene forward silently, then show its settled frame once
  const renderStill = (i: Inst) => {
    const make = SCENES[i.el.dataset.viz!];
    i.draw = make.make();
    i.env.t = 0;
    i.env.dt = 0.1;
    while (i.env.t < i.still) {
      i.g.setTransform(i.dpr, 0, 0, i.dpr, 0, 0);
      i.g.clearRect(0, 0, i.env.w, i.env.h);
      i.draw(i.env);
      i.env.t += 0.1;
    }
    paint(i);
  };

  root.querySelectorAll<HTMLCanvasElement>('canvas[data-viz]').forEach((el) => {
    const scene = SCENES[el.dataset.viz!];
    const g = el.getContext('2d');
    if (!scene || !g) return;
    const env: Env = { g, w: 1, h: 1, t: 0, dt: 0, p: pal, hover: null, clicks: 0 };
    const inst: Inst = { el, g, draw: scene.make(), env, vis: false, still: scene.still, dpr: 1 };
    insts.push(inst);

    new ResizeObserver(() => {
      inst.dpr = Math.min(2, window.devicePixelRatio || 1);
      env.w = el.clientWidth;
      env.h = el.clientHeight;
      el.width = Math.round(env.w * inst.dpr);
      el.height = Math.round(env.h * inst.dpr);
      if (reduced) renderStill(inst);
      else if (!inst.vis) paint(inst);
    }).observe(el);

    el.addEventListener('pointermove', (ev) => {
      const r = el.getBoundingClientRect();
      env.hover = { x: ev.clientX - r.left, y: ev.clientY - r.top };
    });
    el.addEventListener('pointerleave', () => (env.hover = null));
    el.addEventListener('pointerdown', () => env.clicks++);
  });

  // one shared loop that only advances canvases currently on screen
  let raf = 0, last = 0;
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let any = false;
    for (const i of insts) {
      if (!i.vis) continue;
      any = true;
      i.env.t += dt;
      i.env.dt = dt;
      i.env.p = pal;
      paint(i);
    }
    if (any && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!raf && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  if (!reduced) {
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        const i = insts.find((x) => x.el === en.target);
        if (i) i.vis = en.isIntersecting;
      }
      kick();
    }, { threshold: 0.15 });
    insts.forEach((i) => io.observe(i.el));
    document.addEventListener('visibilitychange', kick);
  }

  // cursor spotlight on the cards
  root.querySelectorAll<HTMLElement>('.hl').forEach((el) =>
    el.addEventListener('pointermove', (ev) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${ev.clientX - r.left}px`);
      el.style.setProperty('--my', `${ev.clientY - r.top}px`);
    }),
  );

  // stack tags: light up the highlights that used them
  const list = root.querySelector<HTMLElement>('[data-highlights]');
  const cards = list ? [...list.querySelectorAll<HTMLElement>('.hl')] : [];
  root.querySelectorAll<HTMLElement>('[data-stack] .tag').forEach((tag) => {
    const hits = (tag.dataset.hits ?? '').split(' ').filter(Boolean).map(Number);
    const on = () => {
      if (!hits.length) return;
      list?.classList.add('is-filter');
      cards.forEach((c, i) => c.classList.toggle('is-hit', hits.includes(i)));
    };
    const off = () => {
      list?.classList.remove('is-filter');
      cards.forEach((c) => c.classList.remove('is-hit'));
    };
    tag.addEventListener('pointerenter', on);
    tag.addEventListener('pointerleave', off);
    tag.addEventListener('focus', on);
    tag.addEventListener('blur', off);
  });

  // time in role
  root.querySelectorAll<HTMLElement>('[data-since]').forEach((el) => {
    const [y, m] = el.dataset.since!.split('-').map(Number);
    const now = new Date();
    const months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
    el.textContent = `${Math.floor(months / 12)}y ${months % 12}m in role`;
    el.hidden = false;
  });
}
