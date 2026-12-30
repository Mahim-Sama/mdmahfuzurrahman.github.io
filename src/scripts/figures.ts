/**
 * Animated research figures — one small, looping canvas illustration per paper or model.
 *
 * Every figure is a pure function of time `t` (seconds) drawn in a fixed
 * 320×200 design space, so it scales to any size and a "still" frame can be
 * rendered for people who prefer reduced motion. Figures only animate while
 * they are on screen.
 *
 * These are explanatory sketches of each paper's idea, not plots of real data
 * (except where a number is quoted from the abstract, e.g. Uddessho's accuracies).
 */
import type { FigureKind } from '../data/site';

type G = CanvasRenderingContext2D;
type Pal = {
  accent: string;
  ink: string;
  mute: string;
  c2: string;
  c3: string;
  c4: string;
  bad: string;
  bg: string;
};
type Figure = { period: number; still: number; draw: (g: G, t: number, p: Pal) => void };

const W = 320;
const H = 200;
const MONO = '"JetBrains Mono Variable", ui-monospace, Consolas, monospace';
const SANS = '"Inter Variable", system-ui, sans-serif';
const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const eio = (x: number) => {
  x = cl(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** fade in at the start of a loop and out at the end */
const env = (t: number, P: number, fin = 0.35, fout = 0.45) => seg(t, 0, fin) * (1 - seg(t, P - fout, P));

function hex(h: string): [number, number, number] {
  const s = h.trim().replace('#', '');
  const n = parseInt(s.length === 3 ? s.replace(/./g, (c) => c + c) : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (h: string, a: number) => {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${cl(a).toFixed(3)})`;
};
const mix = (h1: string, h2: string, u: number, a = 1) => {
  const x = hex(h1), y = hex(h2);
  return `rgba(${Math.round(lerp(x[0], y[0], u))},${Math.round(lerp(x[1], y[1], u))},${Math.round(lerp(x[2], y[2], u))},${cl(a).toFixed(3)})`;
};

function rr(g: G, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  if (typeof g.roundRect === 'function') g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  else g.rect(x, y, w, h);
}
function line(g: G, x1: number, y1: number, x2: number, y2: number) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}
function circle(g: G, x: number, y: number, r: number) {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, TAU);
}
function txt(
  g: G,
  s: string,
  x: number,
  y: number,
  color: string,
  size = 7,
  o: { align?: CanvasTextAlign; font?: 'mono' | 'sans'; weight?: number } = {},
) {
  g.font = `${o.weight ?? 500} ${size}px ${o.font === 'sans' ? SANS : MONO}`;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  g.fillText(s, x, y);
}
/** small filled label, e.g. a detection tag */
function tag(g: G, s: string, x: number, y: number, bg: string, fg: string, size = 6.5) {
  g.font = `600 ${size}px ${MONO}`;
  const w = g.measureText(s).width + 6;
  rr(g, x, y - size - 2, w, size + 4, 2);
  g.fillStyle = bg;
  g.fill();
  txt(g, s, x + 3, y, fg, size, { weight: 600 });
  return w;
}
function check(g: G, x: number, y: number, ok: boolean, color: string, s = 1) {
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.lineCap = 'round';
  g.beginPath();
  if (ok) {
    g.moveTo(x - 2.5 * s, y);
    g.lineTo(x - 0.5 * s, y + 2 * s);
    g.lineTo(x + 3 * s, y - 2.5 * s);
  } else {
    g.moveTo(x - 2.2 * s, y - 2.2 * s);
    g.lineTo(x + 2.2 * s, y + 2.2 * s);
    g.moveTo(x + 2.2 * s, y - 2.2 * s);
    g.lineTo(x - 2.2 * s, y + 2.2 * s);
  }
  g.stroke();
  g.lineCap = 'butt';
}
/** Types `text` word-wrapped, revealing `n` characters. Highlighted words use `hi`. */
function typeWrap(
  g: G,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lh: number,
  n: number,
  color: string,
  size = 8,
  hi?: { color: string; words: Set<string> },
) {
  g.font = `500 ${size}px ${SANS}`;
  g.textAlign = 'left';
  const space = g.measureText(' ').width;
  let cx = x, cy = y, used = 0;
  for (const w of text.split(' ')) {
    const ww = g.measureText(w).width;
    if (cx > x && cx + ww > x + maxW) {
      cx = x;
      cy += lh;
    }
    if (used >= n) break;
    const key = w.toLowerCase().replace(/[^a-z]/g, '');
    g.fillStyle = hi && hi.words.has(key) ? hi.color : color;
    g.fillText(w.slice(0, n - used), cx, cy);
    used += w.length + 1;
    cx += ww + space;
  }
  return { x: cx, y: cy };
}
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* 0a. Beyond the Camera / TriCosmos — tri-modal driving world model   */
/* ------------------------------------------------------------------ */
const WEATHER = ['RAIN', 'FOG', 'SNOW', 'NIGHT'] as const;
type Weather = (typeof WEATHER)[number];
type Mode = 'rgb' | 'thermal' | 'lidar';

function roadTile(g: G, x: number, y: number, w: number, h: number, mode: Mode, t: number, wx: Weather, p: Pal, pred: boolean) {
  g.save();
  rr(g, x, y, w, h, 4);
  g.clip();
  const vpx = x + w * 0.5;
  const vpy = y + h * 0.36;
  const at = (d: number) => ({ y: vpy + (y + h - vpy) * d, hw: w * 0.52 * d });
  const night = wx === 'NIGHT';
  const fog = wx === 'FOG';

  // car ahead and pedestrian (shared geometry)
  const dc = 0.5 + 0.06 * Math.sin(t * 0.9);
  const car = at(dc);
  const cw = car.hw * 0.62;
  const ch = cw * 0.62;
  const cx = vpx + car.hw * 0.36;
  const dp = 0.72;
  const ped = at(dp);
  const px = vpx - ped.hw * 1.02 + Math.sin(t * 0.7) * 2;
  const ph = h * 0.3 * dp;

  if (mode === 'lidar') {
    g.fillStyle = '#04070a';
    g.fillRect(x, y, w, h);
    const r = rng(5 + Math.floor(t * 10));
    const depthCol = (d: number, a: number) => (d > 0.6 ? mix('#3fe3c2', '#fff1a8', (d - 0.6) / 0.4, a) : mix('#2b6cd9', '#3fe3c2', d / 0.6, a));
    const minD = fog ? 0.32 : 0.1; // fog shortens range
    for (let k = 0; k < 16; k++) {
      const d = 0.1 + k * 0.06;
      if (d < minD) continue;
      const row = at(d);
      for (let xx = x; xx < x + w; xx += 2.2) {
        if (r() < 0.25) continue;
        const off = Math.abs(xx - vpx) / (row.hw * 1.6 + 1);
        const yy = row.y - Math.max(0, off - 1) * 6 * d; // walls curve up beyond the road
        g.fillStyle = depthCol(d, 0.9);
        g.fillRect(xx, yy, 1.1, 1.1);
      }
    }
    // returns from the car and the pedestrian
    for (let i = 0; i < 40; i++) {
      g.fillStyle = depthCol(dc, 1);
      g.fillRect(cx - cw / 2 + r() * cw, car.y - ch + r() * ch, 1.2, 1.2);
    }
    for (let i = 0; i < 16; i++) {
      g.fillStyle = depthCol(dp, 1);
      g.fillRect(px - 1.5 + r() * 3, ped.y - ph + r() * ph, 1.2, 1.2);
    }
    if (wx === 'SNOW' || wx === 'RAIN') {
      // precipitation clutter near the sensor
      for (let i = 0; i < (wx === 'SNOW' ? 40 : 18); i++) {
        g.fillStyle = 'rgba(255,241,168,0.8)';
        g.fillRect(x + r() * w, y + h * 0.45 + r() * h * 0.55, 1.1, 1.1);
      }
    }
  } else {
    const th = mode === 'thermal';
    // sky / ground / road
    g.fillStyle = th ? '#10082a' : night ? '#0a0f1c' : fog ? '#8f989d' : '#5f7685';
    g.fillRect(x, y, w, vpy - y);
    g.fillStyle = th ? '#1b0d3d' : night ? '#141a1e' : '#3a4a3c';
    g.fillRect(x, vpy, w, y + h - vpy);
    g.fillStyle = th ? '#2c1352' : night ? '#101315' : '#262b2f';
    g.beginPath();
    g.moveTo(vpx - 1.5, vpy);
    g.lineTo(vpx + 1.5, vpy);
    g.lineTo(x + w * 1.02, y + h);
    g.lineTo(x - w * 0.02, y + h);
    g.closePath();
    g.fill();
    // lane dashes moving towards us
    const off = (t * 1.3) % 1;
    g.fillStyle = th ? 'rgba(120,70,170,0.6)' : 'rgba(240,240,230,0.85)';
    for (let k = 0; k < 7; k++) {
      const d0 = Math.pow((k + off) / 7, 2);
      const d1 = Math.pow((k + off + 0.45) / 7, 2);
      if (d0 < 0.04) continue;
      const a0 = at(d0), a1 = at(Math.min(1, d1));
      g.beginPath();
      g.moveTo(vpx - 0.3 * d0 * 3, a0.y);
      g.lineTo(vpx + 0.3 * d0 * 3, a0.y);
      g.lineTo(vpx + 0.9 * d1 * 3, a1.y);
      g.lineTo(vpx - 0.9 * d1 * 3, a1.y);
      g.closePath();
      g.fill();
    }
    // roadside poles
    for (let k = 0; k < 3; k++) {
      const d = 0.2 + 0.8 * Math.pow((k / 3 + t * 0.28) % 1, 2);
      const a = at(d);
      g.fillStyle = th ? 'rgba(90,50,140,0.9)' : 'rgba(200,210,215,0.7)';
      g.fillRect(vpx - a.hw * 1.25, a.y - h * 0.4 * d, 1 + d, h * 0.4 * d);
      g.fillRect(vpx + a.hw * 1.25, a.y - h * 0.4 * d, 1 + d, h * 0.4 * d);
    }
    // car ahead
    rr(g, cx - cw / 2, car.y - ch, cw, ch, 2);
    g.fillStyle = th ? '#c2386b' : '#4d7fb8';
    g.fill();
    if (th) {
      g.fillStyle = '#f9b234'; // warm tyres & exhaust
      g.fillRect(cx - cw / 2, car.y - ch * 0.25, cw * 0.22, ch * 0.25);
      g.fillRect(cx + cw / 2 - cw * 0.22, car.y - ch * 0.25, cw * 0.22, ch * 0.25);
      g.fillStyle = '#fff2c4';
      g.fillRect(cx - cw * 0.1, car.y - ch * 0.18, cw * 0.2, ch * 0.12);
    } else {
      g.fillStyle = night ? '#ff4a3a' : '#c0392b';
      g.fillRect(cx - cw / 2 + 1, car.y - ch * 0.5, 2.2, 1.6);
      g.fillRect(cx + cw / 2 - 3.2, car.y - ch * 0.5, 2.2, 1.6);
    }
    // pedestrian
    g.fillStyle = th ? '#ffd166' : night ? '#2a2f33' : '#d19a62';
    g.fillRect(px - 1.6, ped.y - ph * 0.82, 3.2, ph * 0.82);
    g.fillStyle = th ? '#fff6d5' : night ? '#2a2f33' : '#e9c29a';
    circle(g, px, ped.y - ph * 0.9, 2);
    g.fill();

    // weather. Thermal sees through darkness and most fog.
    const r = rng(9);
    if (wx === 'RAIN') {
      g.strokeStyle = th ? 'rgba(80,40,140,0.5)' : 'rgba(210,225,235,0.55)';
      g.lineWidth = 0.7;
      for (let i = 0; i < 26; i++) {
        const rx = x + ((r() * w + t * 30) % w);
        const ry = y + ((r() * h + t * 90) % h);
        line(g, rx, ry, rx - 2, ry + 6);
      }
      g.lineWidth = 1;
    } else if (wx === 'SNOW') {
      g.fillStyle = th ? 'rgba(90,60,150,0.6)' : 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 30; i++) {
        const sx = x + ((r() * w + Math.sin(t + i) * 3) % w);
        const sy = y + ((r() * h + t * 14) % h);
        circle(g, sx, sy, 0.9);
        g.fill();
      }
    } else if (fog) {
      const grd = g.createLinearGradient(0, y, 0, y + h);
      const a = th ? 0.12 : 0.75;
      grd.addColorStop(0, `rgba(200,206,210,${a})`);
      grd.addColorStop(0.45, `rgba(200,206,210,${a * 0.85})`);
      grd.addColorStop(1, `rgba(200,206,210,${a * 0.25})`);
      g.fillStyle = grd;
      g.fillRect(x, y, w, h);
    } else if (night && !th) {
      g.fillStyle = 'rgba(255,236,170,0.16)';
      g.beginPath();
      g.moveTo(vpx - w * 0.3, y + h);
      g.lineTo(vpx - 4, vpy + (y + h - vpy) * 0.45);
      g.lineTo(vpx + 10, vpy + (y + h - vpy) * 0.45);
      g.lineTo(vpx + w * 0.4, y + h);
      g.closePath();
      g.fill();
    }
  }

  // forecast frames get a faint scan texture
  if (pred) {
    g.fillStyle = 'rgba(63,227,194,0.07)';
    for (let yy = y; yy < y + h; yy += 3) g.fillRect(x, yy, w, 1);
  }
  g.restore();
  rr(g, x, y, w, h, 4);
  g.strokeStyle = pred ? rgba(p.accent, 0.7) : rgba(p.mute, 0.6);
  g.stroke();
  const label = mode === 'rgb' ? 'RGB' : mode === 'thermal' ? 'THERMAL' : 'LIDAR DEPTH';
  tag(g, label, x + 3, y + 9, 'rgba(0,0,0,0.6)', '#e9eeec', 5.5);
}

const tricosmos: Figure = {
  period: 9,
  still: 6.5,
  draw(g, t, p) {
    const P = 9;
    const T = t % P;
    const wx = WEATHER[Math.floor(t / P) % WEATHER.length];
    const a = env(T, P, 0.3, 0.4);
    g.globalAlpha = a;
    const frame = Math.min(24, Math.floor((T / P) * 25));
    const pred = frame >= 5;
    const sec = -0.5 + (frame + 1) * 0.1;

    const TW = 100, TH = 64;
    roadTile(g, 10, 14, TW, TH, 'rgb', t, wx, p, pred);
    roadTile(g, 114, 14, TW, TH, 'thermal', t, wx, p, pred);
    roadTile(g, 10, 82, TW, TH, 'lidar', t, wx, p, pred);

    // fourth tile: left black in the paper's 2×2 grid
    rr(g, 114, 82, TW, TH, 4);
    g.fillStyle = '#000';
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.4);
    g.stroke();
    txt(g, 'unused tile (black)', 164, 117, 'rgba(255,255,255,0.35)', 5.5, { align: 'center' });

    // weather and lighting reach the model through the text caption, not a tile
    txt(g, `caption: “${wx.toLowerCase()}”`, 222, 83, p.c2, 6, { weight: 600 });
    txt(g, `${pred ? 'FORECAST' : 'OBSERVED'} · t ${sec >= 0 ? '+' : '−'}${Math.abs(sec).toFixed(1)} s`, 310, 150, pred ? p.accent : p.ink, 6, { align: 'right', weight: 600 });

    // side notes
    txt(g, 'ONE VIDEO', 222, 20, p.mute, 6);
    txt(g, '2×2 sensor tiles', 222, 30, rgba(p.ink, 0.85), 7, { font: 'sans' });
    const rows: [string, string][] = [
      ['RGB camera', p.c4],
      ['thermal camera', p.c2],
      ['LiDAR as depth', p.accent],
    ];
    rows.forEach(([n, c], i) => {
      g.fillStyle = c;
      rr(g, 222, 40 + i * 13, 6, 6, 1.5);
      g.fill();
      txt(g, n, 232, 46 + i * 13, rgba(p.ink, 0.8), 6.5, { font: 'sans' });
    });
    rr(g, 220, 88, 90, 56, 5);
    g.fillStyle = rgba(p.accent, 0.08);
    g.fill();
    g.strokeStyle = rgba(p.accent, 0.4);
    g.stroke();
    txt(g, 'JOINT TRAINING', 226, 99, p.accent, 5.5, { weight: 600 });
    txt(g, '−2.1 m', 226, 117, p.ink, 13, { font: 'sans', weight: 700 });
    txt(g, 'LiDAR error at 2 s', 226, 129, p.mute, 6, { font: 'sans' });
    txt(g, 'vs. LiDAR-only model', 226, 138, p.mute, 6, { font: 'sans' });

    // timeline: 5 observed + 20 forecast frames
    const x0 = 10, x1 = 310, cw = (x1 - x0) / 25;
    for (let i = 0; i < 25; i++) {
      const cx = x0 + i * cw + (i >= 5 ? 3 : 0);
      rr(g, cx + 0.6, 160, cw - 1.8, 10, 1.5);
      if (i < 5) {
        g.fillStyle = i <= frame ? p.ink : rgba(p.ink, 0.25);
        g.fill();
      } else {
        g.fillStyle = i <= frame ? rgba(p.accent, i === frame ? 1 : 0.55) : rgba(p.accent, 0.08);
        g.fill();
        g.strokeStyle = rgba(p.accent, 0.5);
        g.stroke();
      }
    }
    txt(g, 'observed · 0.5 s', x0, 182, p.mute, 6);
    txt(g, 'forecast · 2.0 s', x1, 182, p.accent, 6, { align: 'right' });
    const hx = x0 + (frame + 0.5) * cw + (frame >= 5 ? 3 : 0);
    g.fillStyle = p.ink;
    g.beginPath();
    g.moveTo(hx, 157);
    g.lineTo(hx - 3, 152);
    g.lineTo(hx + 3, 152);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 0b. WALDO — one-shot, exemplar-conditioned instance detection       */
/*     A "find the one" search through three kinds of scene:            */
/*     a cluttered shelf of look-alike products (InsDet; the exemplar   */
/*     is one photo from another angle), and the aerial car-park and    */
/*     aircraft-bay benchmark (the exemplar is cropped from the scene). */
/*     The head compares every scene patch with the exemplar, boxes the */
/*     best match, and a separate presence head decides whether the     */
/*     object is there at all.                                          */
/* ------------------------------------------------------------------ */
type ItemKind = 'can' | 'jar' | 'bottle';
type ItemMark = 'band' | 'dot' | undefined;
type ShelfItem = { x: number; base: number; kind: ItemKind; col: 'c2' | 'c3' | 'c4' | 'accent' | 'mute'; mark?: ItemMark };

const SHELF_TOP = 88;
const SHELF_BOT = 166;
const shelfItems: ShelfItem[] = [
  { x: 110, base: SHELF_TOP, kind: 'can', col: 'c2' }, // 0 look-alike of the can (no band)
  { x: 136, base: SHELF_TOP, kind: 'bottle', col: 'c4' },
  { x: 162, base: SHELF_TOP, kind: 'can', col: 'c2', mark: 'band' }, // 2 the queried can
  { x: 190, base: SHELF_TOP, kind: 'jar', col: 'c3' },
  { x: 220, base: SHELF_TOP, kind: 'can', col: 'mute' },
  { x: 248, base: SHELF_TOP, kind: 'bottle', col: 'c4', mark: 'dot' },
  { x: 278, base: SHELF_TOP, kind: 'can', col: 'c2', mark: 'dot' }, // 6 look-alike of the can
  { x: 112, base: SHELF_BOT, kind: 'jar', col: 'c3', mark: 'dot' },
  { x: 140, base: SHELF_BOT, kind: 'can', col: 'accent' },
  { x: 168, base: SHELF_BOT, kind: 'bottle', col: 'c2' },
  { x: 198, base: SHELF_BOT, kind: 'jar', col: 'c3', mark: 'band' },
  { x: 228, base: SHELF_BOT, kind: 'can', col: 'mute' },
  { x: 256, base: SHELF_BOT, kind: 'bottle', col: 'accent', mark: 'band' }, // 12 look-alike of the absent bottle
  { x: 286, base: SHELF_BOT, kind: 'can', col: 'c4' },
];

function itemBox(it: ShelfItem, s = 1): [number, number, number, number] {
  const w = (it.kind === 'jar' ? 20 : it.kind === 'can' ? 14 : 10) * s;
  const h = (it.kind === 'jar' ? 24 : it.kind === 'can' ? 30 : 42) * s;
  return [it.x - w / 2, it.base - h, w, h];
}

/** Draws a product. `tilt` > 0 shows it from above and turned, as in a separate studio photo. */
function drawItem(g: G, it: ShelfItem, x: number, base: number, s: number, p: Pal, tilt = 0) {
  const c = p[it.col];
  const [, , w, h] = itemBox(it, s);
  const top = base - h;
  g.fillStyle = rgba(c, 0.85);
  if (it.kind === 'bottle') {
    rr(g, x - w / 2, top + h * 0.3, w, h * 0.7, 2.5 * s);
    g.fill();
    rr(g, x - w * 0.2, top + h * 0.08, w * 0.4, h * 0.24, 1 * s); // neck
    g.fill();
    g.fillStyle = rgba(p.ink, 0.7);
    rr(g, x - w * 0.24, top, w * 0.48, h * 0.09, 1 * s); // cap
    g.fill();
  } else {
    rr(g, x - w / 2, top, w, h, (it.kind === 'jar' ? 3 : 2) * s);
    g.fill();
    if (it.kind === 'jar') {
      g.fillStyle = rgba(p.ink, 0.6);
      rr(g, x - w / 2 - 1 * s, top - 3 * s, w + 2 * s, 4 * s, 1.5 * s); // lid
      g.fill();
    }
  }
  // the lid seen from above (only in the angled exemplar view)
  if (tilt > 0) {
    g.fillStyle = rgba(p.ink, 0.25);
    g.beginPath();
    const ty = it.kind === 'bottle' ? top + 1 * s : top - (it.kind === 'jar' ? 1 : 0) * s;
    g.ellipse(x, ty, (it.kind === 'bottle' ? w * 0.24 : w / 2) + 0.5, tilt * s, 0, 0, TAU);
    g.fill();
  }
  // marks that tell look-alikes apart
  const midY = it.kind === 'bottle' ? top + h * 0.62 : top + h * 0.5;
  if (it.mark === 'band') {
    g.fillStyle = rgba(p.bg, 0.85);
    g.fillRect(x - w / 2, midY - 2.2 * s, w, 4.4 * s);
  } else if (it.mark === 'dot') {
    g.fillStyle = rgba(p.bg, 0.85);
    circle(g, x, midY, 2.6 * s);
    g.fill();
  }
}

/* aerial scenes: cars seen from above, aircraft in their bays */
type CarCol = 'c2' | 'c3' | 'c4' | 'mute' | 'ink';
type CarSpec = { x: number; y: number; col: CarCol; mark?: 'stripes' | 'rack' };
type PlaneSpec = { x: number; y: number; tail: 'c2' | 'c4' | 'accent'; stripe?: boolean };

const carColor = (c: CarCol, p: Pal) => (c === 'ink' ? rgba(p.ink, 0.75) : c === 'mute' ? p.mute : p[c]);

function drawCar(g: G, x: number, y: number, s: number, color: string, mark: CarSpec['mark'], p: Pal) {
  rr(g, x - 5.5 * s, y - 10 * s, 11 * s, 20 * s, 3 * s);
  g.fillStyle = color;
  g.fill();
  g.fillStyle = rgba(p.bg, 0.75);
  rr(g, x - 4.3 * s, y - 6.5 * s, 8.6 * s, 3.6 * s, 1 * s); // windscreen
  g.fill();
  rr(g, x - 4.3 * s, y + 4.6 * s, 8.6 * s, 2.6 * s, 1 * s); // rear window
  g.fill();
  if (mark === 'stripes') {
    g.fillStyle = p.accent;
    g.fillRect(x - 2.4 * s, y - 10 * s, 1.5 * s, 20 * s);
    g.fillRect(x + 0.9 * s, y - 10 * s, 1.5 * s, 20 * s);
  } else if (mark === 'rack') {
    g.fillStyle = rgba(p.ink, 0.8);
    rr(g, x - 3.5 * s, y - 2.5 * s, 7 * s, 6 * s, 1 * s);
    g.fill();
  }
}

function drawPlane(g: G, x: number, y: number, s: number, tail: string, stripe: boolean, p: Pal) {
  g.fillStyle = rgba(p.ink, 0.78);
  // wings
  g.beginPath();
  g.moveTo(x - 2.5 * s, y - 4 * s);
  g.lineTo(x - 22 * s, y + 5 * s);
  g.lineTo(x - 22 * s, y + 8 * s);
  g.lineTo(x - 2.5 * s, y + 4 * s);
  g.lineTo(x + 2.5 * s, y + 4 * s);
  g.lineTo(x + 22 * s, y + 8 * s);
  g.lineTo(x + 22 * s, y + 5 * s);
  g.lineTo(x + 2.5 * s, y - 4 * s);
  g.closePath();
  g.fill();
  // tailplane
  g.beginPath();
  g.moveTo(x - 1.5 * s, y + 14 * s);
  g.lineTo(x - 9 * s, y + 19 * s);
  g.lineTo(x + 9 * s, y + 19 * s);
  g.lineTo(x + 1.5 * s, y + 14 * s);
  g.closePath();
  g.fill();
  // fuselage
  rr(g, x - 3 * s, y - 20 * s, 6 * s, 41 * s, 3 * s);
  g.fill();
  // engines
  g.fillStyle = rgba(p.mute, 0.9);
  rr(g, x - 12 * s, y + 1 * s, 3.5 * s, 6 * s, 1.5 * s);
  g.fill();
  rr(g, x + 8.5 * s, y + 1 * s, 3.5 * s, 6 * s, 1.5 * s);
  g.fill();
  // livery
  g.fillStyle = tail;
  rr(g, x - 3 * s, y + 13 * s, 6 * s, 8 * s, 2 * s);
  g.fill();
  if (stripe) {
    g.fillStyle = p.c2;
    g.fillRect(x - 3 * s, y - 8 * s, 6 * s, 2.5 * s);
  }
}

// a dense car park: 3 rows of 8 bays; car 13 (striped) is the one in the crop
const PARK_ROWS = [42, 84, 140];
const parkCars: CarSpec[] = (() => {
  const cols: CarCol[] = ['c4', 'c2', 'mute', 'c4', 'c2', 'ink', 'c4', 'mute', 'mute', 'c3', 'c4', 'c2', 'ink', 'c2', 'c4', 'mute', 'c2', 'ink', 'c4', 'c2', 'mute', 'c3', 'c2', 'c4'];
  return cols.map((col, i) => ({ x: 106 + (i % 8) * 26, y: PARK_ROWS[Math.floor(i / 8)], col }));
})();
parkCars[13].mark = 'stripes';
parkCars[19].mark = 'rack';

const PLANE_S = 0.9;
const bayPlanes: PlaneSpec[] = [
  { x: 130, y: 58, tail: 'c4' },
  { x: 202, y: 58, tail: 'accent' }, // look-alike: same livery, no stripe
  { x: 274, y: 58, tail: 'c2' },
  { x: 130, y: 132, tail: 'accent' }, // look-alike: same livery, no stripe
  { x: 202, y: 132, tail: 'c4' },
  { x: 274, y: 132, tail: 'accent', stripe: true }, // the aircraft in the crop
];

type Box = [number, number, number, number];
type WaldoScene = {
  name: string; // dataset label shown on the scene
  exHead: string;
  exNote: string;
  boxes: Box[]; // candidate objects, used for the patch-similarity map and the top box
  sims: Record<number, number>; // similarity of each object to the exemplar (others ~ background)
  top: number; // index of the best-matching object
  absent: boolean;
  p: number; // presence score
  foot: string;
  drawBg: (g: G, p: Pal) => void;
  drawEx: (g: G, p: Pal) => void;
};

const shelfBg = (g: G, p: Pal) => {
  g.fillStyle = rgba(p.ink, 0.16);
  g.fillRect(92, SHELF_TOP, 220, 4);
  g.fillRect(92, SHELF_BOT, 220, 4);
  shelfItems.forEach((it) => drawItem(g, it, it.x, it.base, 1, p));
};
const shelfEx = (it: ShelfItem) => (g: G, p: Pal) => {
  g.save();
  g.translate(45, 57);
  g.rotate(-0.28);
  const exS = it.kind === 'bottle' ? 1.05 : it.kind === 'jar' ? 1.6 : 1.45;
  const [, , , exH] = itemBox(it, exS);
  drawItem(g, it, 0, exH / 2, exS, p, 3.5);
  g.restore();
};
const shelfBoxes = shelfItems.map((it) => itemBox(it));

const waldoScenes: WaldoScene[] = [
  {
    name: 'INSDET · SHELF',
    exHead: 'EXEMPLAR · 1 PHOTO',
    exNote: 'another angle',
    boxes: shelfBoxes,
    sims: { 2: 0.95, 0: 0.55, 6: 0.5, 9: 0.22 },
    top: 2,
    absent: false,
    p: 0.93,
    foot: 'look-alike products score lower than the exact item',
    drawBg: shelfBg,
    drawEx: shelfEx(shelfItems[2]),
  },
  {
    name: 'AERIAL · CAR PARK',
    exHead: 'EXEMPLAR · 1 CROP',
    exNote: 'cut from the scene',
    boxes: parkCars.map((c) => [c.x - 6, c.y - 11, 12, 22] as Box),
    sims: Object.fromEntries(parkCars.map((c, i) => [i, i === 13 ? 0.93 : c.col === 'c2' ? 0.55 : 0.3])),
    top: 13,
    absent: false,
    p: 0.9,
    foot: 'from above, every car looks alike; the crop picks one',
    drawBg: (g, p) => {
      g.fillStyle = rgba(p.ink, 0.03);
      g.fillRect(92, 108, 220, 12); // driving lane
      g.strokeStyle = rgba(p.ink, 0.28);
      PARK_ROWS.forEach((y) => {
        for (let i = 0; i <= 8; i++) line(g, 93 + i * 26, y - 13, 93 + i * 26, y + 13);
      });
      g.strokeStyle = rgba(p.c2, 0.5);
      g.setLineDash([4, 3]);
      line(g, 92, 114, 312, 114);
      g.setLineDash([]);
      parkCars.forEach((c) => drawCar(g, c.x, c.y, 1, carColor(c.col, p), c.mark, p));
    },
    drawEx: (g, p) => drawCar(g, 45, 57, 2.6, p.c2, 'stripes', p),
  },
  {
    name: 'AERIAL · AIRCRAFT BAYS',
    exHead: 'EXEMPLAR · 1 CROP',
    exNote: 'cut from the scene',
    boxes: bayPlanes.map((pl) => [pl.x - 21, pl.y - 19, 42, 38] as Box),
    sims: { 5: 0.92, 1: 0.6, 3: 0.58, 0: 0.32, 2: 0.3, 4: 0.33 },
    top: 5,
    absent: false,
    p: 0.86,
    foot: 'three aircraft share a livery; only one has the stripe',
    drawBg: (g, p) => {
      g.fillStyle = rgba(p.ink, 0.04);
      g.fillRect(92, 12, 220, 162);
      g.strokeStyle = rgba(p.ink, 0.25);
      g.setLineDash([3, 2.5]);
      bayPlanes.forEach((pl) => g.strokeRect(pl.x - 30, pl.y - 26, 60, 52));
      g.setLineDash([]);
      g.strokeStyle = rgba(p.c2, 0.6);
      g.setLineDash([4, 3]);
      line(g, 92, 95, 312, 95); // taxi line
      g.setLineDash([]);
      bayPlanes.forEach((pl) => drawPlane(g, pl.x, pl.y, PLANE_S, p[pl.tail], !!pl.stripe, p));
    },
    drawEx: (g, p) => drawPlane(g, 45, 56, 1.25, p.accent, true, p),
  },
  {
    name: 'INSDET · SHELF',
    exHead: 'EXEMPLAR · 1 PHOTO',
    exNote: 'another angle',
    boxes: shelfBoxes,
    sims: { 12: 0.5, 8: 0.2, 5: 0.24 },
    top: 12,
    absent: true,
    p: 0.11,
    foot: 'a look-alike scores high, but the presence head says absent',
    drawBg: shelfBg,
    drawEx: shelfEx({ x: 0, base: 0, kind: 'bottle', col: 'accent', mark: 'dot' }),
  },
];

const WALDO_Q = 6;
const waldo: Figure = {
  period: WALDO_Q * waldoScenes.length,
  still: 4.8,
  draw(g, t, p) {
    const P = WALDO_Q * waldoScenes.length;
    const T = t % P;
    const qi = Math.floor(T / WALDO_Q);
    const q = waldoScenes[qi];
    const s = T % WALDO_Q;
    const a = env(s, WALDO_Q, 0.3, 0.4);
    g.globalAlpha = a;
    const absent = q.absent;

    // exemplar
    txt(g, q.exHead, 10, 16, p.mute, 6);
    rr(g, 10, 22, 70, 70, 6);
    g.fillStyle = rgba(p.ink, 0.04);
    g.fill();
    g.strokeStyle = rgba(p.accent, 0.7);
    g.stroke();
    q.drawEx(g, p);
    txt(g, q.exNote, 45, 88, p.mute, 5.5, { align: 'center' });

    txt(g, 'frozen features', 10, 105, p.mute, 6);
    tag(g, 'DINOv3', 10, 117, rgba(p.c4, 0.85), p.bg, 6);
    tag(g, 'V-JEPA 2.1', 10, 130, rgba(p.c3, 0.85), p.bg, 6);
    txt(g, '+ 3.3M-param head', 10, 142, p.mute, 5.5);

    // scene
    const SX = 92, SY = 12, SW = 220, SH = 162;
    g.save();
    rr(g, SX, SY, SW, SH, 6);
    g.clip();
    g.fillStyle = rgba(p.ink, 0.04);
    g.fillRect(SX, SY, SW, SH);
    q.drawBg(g, p);

    // 1 · dense correlation: every patch of the scene compared with the exemplar
    const COLS = 20, ROWS = 15, cw = SW / COLS, ch = SH / ROWS;
    const heatU = seg(s, 0.5, 2.2);
    const noise = rng(7 + qi);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cx = SX + (c + 0.5) * cw, cy = SY + (r + 0.5) * ch;
        let h = 0.03 + noise() * 0.07;
        q.boxes.forEach(([bx, by, bw, bh], k) => {
          if (q.sims[k] && cx > bx - 2 && cx < bx + bw + 2 && cy > by - 2 && cy < by + bh + 2) h = Math.max(h, q.sims[k]);
        });
        const wipe = cl(heatU * (COLS + 4) - c);
        if (wipe <= 0) continue;
        g.fillStyle = rgba(p.accent, Math.pow(h, 1.6) * 0.8 * wipe);
        g.fillRect(SX + c * cw + 0.4, SY + r * ch + 0.4, cw - 0.8, ch - 0.8);
      }
    }
    g.restore();
    g.strokeStyle = rgba(p.mute, 0.45);
    rr(g, SX, SY, SW, SH, 6);
    g.stroke();

    // stage label (top left) and dataset label (top right)
    const stage = (s < 2.3 ? '1 · every patch vs. the exemplar' : s < 3.5 ? '2 · box from the best patches' : '3 · presence head').toUpperCase();
    g.font = `600 5.5px ${MONO}`;
    rr(g, SX + 4, SY + 3, g.measureText(stage).width + 8, 11, 3);
    g.fillStyle = rgba(p.bg, 0.85);
    g.fill();
    txt(g, stage, SX + 8, SY + 11, p.mute, 5.5, { weight: 600 });
    g.font = `600 5.5px ${MONO}`;
    const nw = g.measureText(q.name).width + 8;
    rr(g, SX + SW - 4 - nw, SY + 3, nw, 11, 3);
    g.fillStyle = rgba(p.bg, 0.85);
    g.fill();
    txt(g, q.name, SX + SW - 8, SY + 11, p.ink, 5.5, { align: 'right', weight: 600 });

    // 2 · top box (on the target, or on the look-alike when the object is absent)
    const bu = seg(s, 2.4, 2.9);
    const decided = seg(s, 4.4, 4.8);
    if (bu > 0) {
      const [bx, by, bw, bh] = q.boxes[q.top];
      g.globalAlpha = a * bu * (absent ? 1 - decided : 1);
      g.strokeStyle = absent ? p.c2 : p.accent;
      g.lineWidth = 1.6;
      if (absent) g.setLineDash([2.5, 2]);
      g.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
      g.setLineDash([]);
      g.lineWidth = 1;
      tag(g, absent ? 'top box: look-alike' : 'top box', bx - 3, by - 5, absent ? p.c2 : p.accent, p.bg, 5.5);
      g.globalAlpha = a;
    }

    // 3 · presence: a trained output, not a similarity threshold
    txt(g, 'PRESENCE p', 10, 156, p.mute, 6);
    const pu = eo(seg(s, 3.6, 4.4));
    g.fillStyle = rgba(p.mute, 0.25);
    rr(g, 10, 160, 70, 5, 2.5);
    g.fill();
    g.fillStyle = absent ? p.c2 : p.accent;
    rr(g, 10, 160, Math.max(0.1, 70 * q.p * pu), 5, 2.5);
    g.fill();
    if (pu > 0) txt(g, (q.p * pu).toFixed(2), 80, 156, absent ? p.c2 : p.accent, 6, { align: 'right', weight: 600 });

    // verdict
    if (decided > 0) {
      g.globalAlpha = a * decided;
      rr(g, 10, 170, 70, 14, 7);
      g.fillStyle = absent ? rgba(p.c2, 0.2) : rgba(p.accent, 0.2);
      g.fill();
      txt(g, absent ? 'NOT IN SCENE' : 'FOUND', 45, 179.5, absent ? p.c2 : p.accent, 6.5, { align: 'center', weight: 700 });
      txt(g, q.foot, SX, 189, p.mute, 6);
    }
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 1. BanglaMemeEvidence — relevance scoring of context sentences      */
/* ------------------------------------------------------------------ */
const meme: Figure = {
  period: 8,
  still: 6.2,
  draw(g, t, p) {
    const T = t % 8;
    g.globalAlpha = env(T, 8);

    // meme card
    rr(g, 14, 22, 108, 158, 8);
    g.fillStyle = rgba(p.ink, 0.04);
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.5);
    g.lineWidth = 1;
    g.stroke();
    rr(g, 22, 30, 92, 78, 5);
    g.fillStyle = rgba(p.c3, 0.18);
    g.fill();
    // a cheeky face
    g.fillStyle = rgba(p.c2, 0.9);
    circle(g, 68, 68, 21);
    g.fill();
    g.fillStyle = p.bg;
    circle(g, 60, 63, 2.6);
    g.fill();
    circle(g, 76, 63, 2.6);
    g.fill();
    g.strokeStyle = p.bg;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(68, 69, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    // OCR lines
    [84, 70, 52].forEach((w, i) => {
      g.fillStyle = rgba(p.ink, 0.32);
      rr(g, 22, 118 + i * 10, w, 4, 2);
      g.fill();
    });
    txt(g, 'MEME · OCR', 22, 170, p.mute, 6.5);
    // scanning line
    const sc = seg(T, 0.3, 1.4);
    if (sc > 0 && sc < 1) {
      g.fillStyle = rgba(p.accent, 0.6);
      g.fillRect(18, 28 + sc * 120, 100, 1.5);
    }

    // context sentences with relevance scores
    txt(g, 'CONTEXT SENTENCES', 140, 18, p.mute, 6.5);
    // the paper's scale: 0 = not relevant, 1 = partially relevant, 2 = relevant (evidence)
    const scores = [2, 0, 1, 0, 2];
    const levels = ['0 · not relevant', '1 · partial', '2 · relevant'];
    const lens = [96, 78, 104, 64, 88];
    const decided = eo(seg(T, 4.6, 5.3));
    scores.forEach((s, i) => {
      const y = 26 + i * 31;
      const t0 = 1.4 + i * 0.55;
      const u = eo(seg(T, t0, t0 + 0.6));
      const ev = s === 2;
      const dim = 1 - decided * (ev ? 0 : 0.6);

      if (u > 0 && u < 1) {
        g.strokeStyle = rgba(p.accent, 0.7 * (1 - u));
        g.lineWidth = 1;
        line(g, 122, 100, 140, y + 12);
      }
      rr(g, 140, y, 168, 25, 5);
      g.fillStyle = ev ? rgba(p.accent, 0.12 * decided) : rgba(p.ink, 0.03);
      g.fill();
      g.strokeStyle = ev ? rgba(p.accent, 0.25 + 0.65 * decided) : rgba(p.mute, 0.35 * dim);
      g.stroke();

      g.fillStyle = rgba(p.ink, 0.45 * dim);
      rr(g, 148, y + 6, lens[i], 4, 2);
      g.fill();
      g.fillStyle = rgba(p.mute, 0.25);
      rr(g, 148, y + 15, 90, 3.5, 2);
      g.fill();
      g.fillStyle = ev ? rgba(p.accent, 0.95) : rgba(p.c4, 0.75 * dim);
      rr(g, 148, y + 15, Math.max(0.1, 90 * (s / 2) * u), 3.5, 2);
      g.fill();
      if (u > 0) txt(g, levels[s], 302, y + 21.5, ev && decided > 0.5 ? p.accent : rgba(p.ink, 0.7 * dim), 5.5, { align: 'right' });
      if (ev && decided > 0) {
        g.globalAlpha = env(T, 8) * decided;
        g.font = `600 5.5px ${MONO}`;
        tag(g, 'EVIDENCE', 302 - g.measureText('EVIDENCE').width - 6, y + 10, p.accent, p.bg, 5.5);
        g.globalAlpha = env(T, 8);
      }
    });
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 2. KMSWC — two-stage, six-layer composting kinetics                 */
/* ------------------------------------------------------------------ */
// Stage 1 (28 days) reaches thermophilic heat; stage 2, after re-wetting, stays in a narrow, cooler band
// and settles within 4–5 days. Volatile solids drop about 10% in stage 1 and 2% in stage 2 (paper, Sec. 3.3).
// The chart's second half shows stage 2's shape, not a fixed number of days.
const heatAt = (d: number) => (d < 28 ? Math.exp(-(((d - 7) / 6.5) ** 2)) : 0.3 + 0.12 * Math.exp(-(d - 28) / 2.5));
const VS28 = 1 - 0.1 * (1 - Math.exp(-4));
const vsAt = (d: number) => (d < 28 ? 1 - 0.1 * (1 - Math.exp(-d / 7)) : VS28 - 0.02 * (1 - Math.exp(-(d - 28) / 5)));

const compost: Figure = {
  period: 10,
  still: 3.6,
  draw(g, t, p) {
    const P = 10;
    const T = t % P;
    const day = (T / P) * 56;
    g.globalAlpha = env(T, P, 0.3, 0.5);

    const heatColor = (h: number, a: number) => (h < 0.5 ? mix(p.c4, p.c2, h * 2, a) : mix(p.c2, p.bad, (h - 0.5) * 2, a));

    // pile: six layers
    const px = 22, py = 28, pw = 116, lh = 24;
    for (let i = 0; i < 6; i++) {
      const f = 0.45 + 0.55 * ((5 - i) / 5); // fresh air enters at the bottom, so the bottom layer is coolest
      const h = cl(heatAt(day) * f);
      rr(g, px, py + i * lh, pw, lh - 2, 3);
      g.fillStyle = heatColor(h, 0.22 + 0.6 * h);
      g.fill();
      txt(g, `L${i + 1}`, px + 5, py + i * lh + 14, rgba(p.ink, 0.6), 6.5);
    }
    g.strokeStyle = rgba(p.mute, 0.6);
    g.lineWidth = 1;
    rr(g, px - 1, py - 1, pw + 2, 6 * lh, 4);
    g.stroke();
    // rising air
    const r = rng(11);
    for (let k = 0; k < 16; k++) {
      const x = px + 14 + r() * (pw - 22);
      const speed = 18 + r() * 14;
      const y = py + 6 * lh - ((t * speed + r() * 150) % (6 * lh));
      g.fillStyle = rgba(p.ink, 0.55);
      g.beginPath();
      g.moveTo(x, y - 3);
      g.lineTo(x - 2, y);
      g.lineTo(x + 2, y);
      g.closePath();
      g.fill();
    }
    txt(g, 'AIR ↑', px, 190, p.mute, 6.5);
    txt(g, day < 28 ? `STAGE 1 · DAY ${Math.floor(day) + 1}` : 'STAGE 2 · RE-WETTED', px + pw, 190, p.accent, 6.5, { align: 'right' });

    // chart
    const x0 = 160, x1 = 306, y0 = 26, y1 = 164;
    const X = (d: number) => x0 + (d / 56) * (x1 - x0);
    g.strokeStyle = rgba(p.mute, 0.6);
    line(g, x0, y0, x0, y1);
    line(g, x0, y1, x1, y1);
    g.setLineDash([3, 3]);
    line(g, X(28), y0, X(28), y1);
    g.setLineDash([]);
    txt(g, 'STAGE 1', x0 + 4, y0 + 7, p.mute, 6);
    txt(g, 'STAGE 2', X(28) + 4, y0 + 7, p.mute, 6);

    const plot = (fn: (d: number) => number, color: string) => {
      g.strokeStyle = color;
      g.lineWidth = 1.6;
      g.beginPath();
      for (let d = 0; d <= day; d += 0.5) {
        const y = y1 - fn(d) * (y1 - y0 - 14);
        d === 0 ? g.moveTo(X(d), y) : g.lineTo(X(d), y);
      }
      g.stroke();
    };
    plot((d) => 0.12 + 0.78 * heatAt(d) * 0.93, p.c2);
    // zoomed axis so the 10% and 2% drops are visible
    const vsY = (d: number) => 0.15 + ((vsAt(d) - 0.85) / 0.15) * 0.75;
    plot(vsY, p.accent);
    const yOf = (v: number) => y1 - v * (y1 - y0 - 14);
    if (day >= 27) txt(g, '−10% VS', X(28) - 3, yOf(vsY(28)) - 5, p.accent, 5.5, { align: 'right', weight: 600 });
    if (day >= 50) txt(g, '−2%', x1, yOf(vsY(56)) - 5, p.accent, 5.5, { align: 'right', weight: 600 });
    g.strokeStyle = rgba(p.ink, 0.35);
    g.lineWidth = 1;
    line(g, X(day), y0 + 10, X(day), y1);

    g.lineWidth = 2;
    g.strokeStyle = p.c2;
    line(g, x0, 182, x0 + 10, 182);
    txt(g, 'temperature', x0 + 14, 184.5, p.mute, 6.5);
    g.strokeStyle = p.accent;
    line(g, x0 + 74, 182, x0 + 84, 182);
    txt(g, 'volatile solids', x0 + 88, 184.5, p.mute, 6.5);
    g.lineWidth = 1;
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 3. PCMDE — detect components, check physics rules, score            */
/* ------------------------------------------------------------------ */
const pcmde: Figure = {
  period: 10,
  still: 8.7,
  draw(g, t, p) {
    const T = t % 10;
    const bad = T >= 5;
    const s = T % 5;
    const a = env(s, 5, 0.3, 0.35);
    g.globalAlpha = a;

    txt(g, bad ? 'SYNTHETIC IMAGE B' : 'SYNTHETIC IMAGE A', 16, 18, p.mute, 6.5);

    // aircraft, side view
    const eng = bad ? { x: 98, y: 64 } : { x: 98, y: 126 };
    g.lineWidth = 1;
    g.fillStyle = rgba(p.ink, 0.16);
    g.strokeStyle = rgba(p.ink, 0.6);
    g.beginPath(); // tail fin
    g.moveTo(36, 100);
    g.lineTo(52, 100);
    g.lineTo(42, 68);
    g.lineTo(31, 68);
    g.closePath();
    g.fill();
    g.stroke();
    rr(g, 30, 96, 152, 22, 11); // fuselage
    g.fill();
    g.stroke();
    g.fillStyle = rgba(p.c4, 0.7);
    rr(g, 160, 100, 11, 5, 2);
    g.fill();
    g.fillStyle = rgba(p.ink, 0.38); // wing
    rr(g, 82, 108, 60, 5, 2);
    g.fill();
    if (!bad) {
      g.strokeStyle = rgba(p.ink, 0.5);
      line(g, 112, 113, 112, 126);
    }
    g.fillStyle = rgba(p.ink, 0.22); // engine
    g.strokeStyle = rgba(p.ink, 0.65);
    rr(g, eng.x, eng.y, 34, 12, 6);
    g.fill();
    g.stroke();

    // detection boxes
    const engBad = bad && s > 2.0;
    const pulse = engBad ? 0.6 + 0.4 * Math.sin(t * 8) : 1;
    const boxes: [number, number, number, number, string, boolean][] = [
      [150, 93, 35, 28, 'head', false],
      [79, 104, 66, 12, 'wing', false],
      [eng.x - 3, eng.y - 3, 40, 18, 'engine', engBad],
      [28, 64, 27, 38, 'tail', false],
    ];
    boxes.forEach(([x, y, w, h, l, isBad], k) => {
      const u = seg(s, 0.4 + k * 0.3, 0.6 + k * 0.3);
      if (u <= 0) return;
      g.globalAlpha = a * u * (isBad ? pulse : 1);
      const c = isBad ? p.bad : p.c4;
      g.strokeStyle = c;
      g.lineWidth = 1.2;
      g.strokeRect(x, y, w, h);
      tag(g, l, x, y - 1, c, p.bg, 5.5);
    });
    g.globalAlpha = a;
    g.lineWidth = 1;

    // rules
    txt(g, 'PHYSICS RULES + LLM CHECK', 204, 34, p.mute, 6.5);
    const rules: [string, boolean][] = [
      ['one head, one tail', true],
      ['engine below wing', !bad],
      ['engine has a wing', true],
    ];
    rules.forEach(([r, ok], k) => {
      const u = seg(s, 2.0 + k * 0.4, 2.3 + k * 0.4);
      if (u <= 0) return;
      g.globalAlpha = a * u;
      const y = 50 + k * 20;
      const c = ok ? p.accent : p.bad;
      circle(g, 210, y - 2.5, 6);
      g.fillStyle = rgba(c, 0.18);
      g.fill();
      check(g, 210, y - 2.5, ok, c, 0.9);
      txt(g, r, 221, y, ok ? rgba(p.ink, 0.85) : p.bad, 7.5, { font: 'sans' });
    });
    g.globalAlpha = a;

    // score
    const su = eo(seg(s, 3.3, 4.2));
    txt(g, 'PLAUSIBILITY', 204, 126, p.mute, 6.5);
    rr(g, 204, 132, 102, 7, 3.5);
    g.fillStyle = rgba(p.mute, 0.25);
    g.fill();
    rr(g, 204, 132, Math.max(0.1, 102 * (bad ? 0.5 : 0.88) * su), 7, 3.5);
    g.fillStyle = bad ? p.bad : p.accent;
    g.fill();
    g.globalAlpha = a * seg(s, 3.9, 4.2);
    txt(g, bad ? 'FAIL' : 'PASS', 204, 158, bad ? p.bad : p.accent, 10, { weight: 700 });
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 4. VLCE — knowledge-enhanced captions of disaster imagery           */
/* ------------------------------------------------------------------ */
const vlceBuildings: [number, number, number, number, boolean][] = [
  [24, 32, 30, 24, false],
  [64, 28, 28, 30, true],
  [104, 36, 32, 22, false],
  [22, 92, 28, 26, true],
  [106, 98, 30, 28, false],
  [62, 124, 30, 24, false],
];
const BASE = 'Several buildings near a road in an outdoor area.';
const RICH = 'Two buildings with collapsed roofs; a debris field blocks the road; major structural damage.';
const RICH_HI = new Set(['collapsed', 'roofs', 'debris', 'field', 'major', 'structural', 'damage']);

const vlce: Figure = {
  period: 11,
  still: 9,
  draw(g, t, p) {
    const T = t % 11;
    const a = env(T, 11);
    g.globalAlpha = a;

    // aerial tile
    rr(g, 12, 20, 134, 140, 6);
    g.fillStyle = rgba(p.c4, 0.07);
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.5);
    g.stroke();
    g.save();
    rr(g, 12, 20, 134, 140, 6);
    g.clip();
    g.fillStyle = rgba(p.ink, 0.09);
    g.beginPath();
    g.moveTo(12, 78);
    g.lineTo(146, 64);
    g.lineTo(146, 80);
    g.lineTo(12, 94);
    g.closePath();
    g.fill();
    vlceBuildings.forEach(([x, y, w, h, dmg]) => {
      rr(g, x, y, w, h, 2);
      g.fillStyle = dmg ? rgba(p.c2, 0.25) : rgba(p.ink, 0.2);
      g.fill();
      g.strokeStyle = dmg ? rgba(p.c2, 0.7) : rgba(p.ink, 0.4);
      g.stroke();
      if (dmg) {
        g.strokeStyle = rgba(p.bad, 0.85);
        g.beginPath();
        g.moveTo(x + 4, y + 4);
        g.lineTo(x + w * 0.4, y + h * 0.5);
        g.lineTo(x + w * 0.3, y + h * 0.7);
        g.lineTo(x + w - 4, y + h - 3);
        g.stroke();
        g.fillStyle = rgba(p.c2, 0.6);
        for (let k = 0; k < 6; k++) g.fillRect(x + w + 2 + ((k * 7) % 9), y + 4 + k * 3.5, 2.2, 2.2);
      }
    });
    g.restore();
    txt(g, 'UAV / SATELLITE', 12, 172, p.mute, 6.5);

    // YOLO detections
    vlceBuildings.forEach(([x, y, w, h, dmg], k) => {
      const u = seg(T, 0.3 + k * 0.2, 0.5 + k * 0.2);
      if (u <= 0) return;
      g.globalAlpha = a * u;
      g.strokeStyle = dmg ? p.c2 : p.c4;
      g.lineWidth = 1.1;
      g.strokeRect(x - 2, y - 2, w + 4, h + 4);
      tag(g, dmg ? 'damage' : 'bldg', x - 2, y - 3, dmg ? p.c2 : p.c4, p.bg, 5.5);
    });
    g.globalAlpha = a;
    g.lineWidth = 1;

    // baseline VLM caption
    const X0 = 158;
    txt(g, 'VLM CAPTION', X0, 26, p.mute, 6.5);
    typeWrap(g, BASE, X0, 39, 150, 10.5, Math.floor(BASE.length * seg(T, 1.6, 3.2)), rgba(p.ink, 0.55), 7.6);

    // knowledge graphs
    const ku = seg(T, 3.4, 4.0);
    if (ku > 0) {
      g.globalAlpha = a * ku;
      const src: [string, number][] = [['ConceptNet', X0], ['WordNet', X0 + 70]];
      src.forEach(([s, x]) => {
        g.font = `600 6.5px ${MONO}`;
        const w = g.measureText(s).width + 10;
        rr(g, x, 70, w, 13, 6.5);
        g.strokeStyle = p.c3;
        g.stroke();
        txt(g, s, x + 5, 79, p.c3, 6.5, { weight: 600 });
      });
      const terms: [string, number][] = [['collapsed', X0], ['debris', X0 + 52], ['major damage', X0 + 92]];
      terms.forEach(([s, x], k) => {
        const u = seg(T, 4.0 + k * 0.25, 4.3 + k * 0.25);
        if (u <= 0) return;
        g.globalAlpha = a * u;
        g.strokeStyle = rgba(p.c3, 0.5);
        g.setLineDash([2, 2]);
        line(g, k === 2 ? X0 + 100 : X0 + 25, 83, x + 14, 94);
        g.setLineDash([]);
        tag(g, s, x, 102, rgba(p.c3, 0.85), p.bg, 6);
      });
      g.globalAlpha = a;
    }

    // enhanced caption
    const eu = seg(T, 5.2, 8.4);
    if (T > 5) {
      txt(g, 'VLCE CAPTION', X0, 124, p.accent, 6.5, { weight: 600 });
      typeWrap(g, RICH, X0, 137, 150, 10.5, Math.floor(RICH.length * eu), rgba(p.ink, 0.9), 7.6, { color: p.accent, words: RICH_HI });
    }
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 5. DARTVAE — rule-guided clustering                                 */
/* ------------------------------------------------------------------ */
type Pt = { cls: number; ax: number; ay: number; bx: number; by: number; d: number };
const dartPts: Pt[] = (() => {
  const r = rng(42);
  const pts: Pt[] = [];
  const centersB = [
    [66, 64],
    [66, 150],
    [254, 64],
    [254, 150],
  ];
  for (let cls = 0; cls < 4; cls++) {
    for (let k = 0; k < 9; k++) {
      const aircraft = cls < 2;
      const ang = r() * TAU, rad = Math.sqrt(r()) * 46;
      const angB = r() * TAU, radB = Math.sqrt(r()) * 17;
      pts.push({
        cls,
        ax: (aircraft ? 92 : 228) + Math.cos(ang) * rad,
        ay: 108 + Math.sin(ang) * rad * 0.9,
        bx: centersB[cls][0] + Math.cos(angB) * radB,
        by: centersB[cls][1] + Math.sin(angB) * radB,
        d: r() * 0.6,
      });
    }
  }
  return pts;
})();

function shape(g: G, cls: number, x: number, y: number, s: number) {
  g.beginPath();
  if (cls === 0) {
    g.moveTo(x, y - s);
    g.lineTo(x + s, y + s * 0.8);
    g.lineTo(x - s, y + s * 0.8);
  } else if (cls === 1) {
    g.moveTo(x, y - s);
    g.lineTo(x + s, y);
    g.lineTo(x, y + s);
    g.lineTo(x - s, y);
  } else if (cls === 2) {
    g.rect(x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7);
  } else {
    g.arc(x, y, s * 0.9, 0, TAU);
  }
  g.closePath();
}

const dartvae: Figure = {
  period: 10,
  still: 8,
  draw(g, t, p) {
    const T = t % 10;
    const a = env(T, 10);
    g.globalAlpha = a;
    const classColor = [p.accent, p.c3, p.c2, p.c4];
    const names = ['UAV', 'STEALTH', 'SUV', 'SEDAN'];
    const move = seg(T, 3.9, 6.2);

    txt(g, move < 0.5 ? 'VISUAL SIMILARITY ONLY' : 'RULE-GUIDED · DARTVAE', 12, 16, move < 0.5 ? p.mute : p.accent, 6.5, { weight: 600 });

    // phase A hulls
    const hullA = 1 - seg(T, 3.6, 4.4);
    if (hullA > 0) {
      g.globalAlpha = a * hullA;
      g.setLineDash([3, 3]);
      g.strokeStyle = rgba(p.mute, 0.7);
      [92, 228].forEach((cx, i) => {
        g.beginPath();
        g.ellipse(cx, 108, 54, 50, 0, 0, TAU);
        g.stroke();
        txt(g, `cluster ${i + 1}`, cx, 172, p.mute, 6.5, { align: 'center' });
      });
      g.setLineDash([]);
      g.globalAlpha = a;
    }

    // rule chips
    // functional rules from the paper (UAV operational separation, stealth technology consistency,
    // dimensional proportionality, body style coherence), not visual cues
    const rules = ['uncrewed ⇒ apart from crewed', 'stealth tech ⇒ one cluster', 'high clearance ⇒ SUV', 'body style ⇒ sedan'];
    rules.forEach((r, k) => {
      const u = seg(T, 2.6 + k * 0.3, 2.9 + k * 0.3) * (1 - seg(T, 9.3, 10));
      if (u <= 0) return;
      g.globalAlpha = a * u;
      g.font = `600 6px ${MONO}`;
      const w = g.measureText(r).width + 10;
      const y = 50 + k * 30;
      rr(g, 160 - w / 2, y - 8, w, 12, 6);
      g.fillStyle = rgba(classColor[k], 0.14);
      g.fill();
      g.strokeStyle = rgba(classColor[k], 0.8);
      g.stroke();
      txt(g, r, 160, y + 1.5, classColor[k], 6, { align: 'center', weight: 600 });
    });
    g.globalAlpha = a;

    // points
    dartPts.forEach((pt) => {
      const u = eio(seg(move, pt.d * 0.5, pt.d * 0.5 + 0.5));
      const x = lerp(pt.ax, pt.bx, u);
      const y = lerp(pt.ay, pt.by, u);
      const colA = pt.cls < 2 ? p.c4 : p.c2;
      const col = mix(colA, classColor[pt.cls], u);
      shape(g, pt.cls, x, y, 3.6);
      g.fillStyle = col;
      g.fill();
    });

    // phase B hulls
    const hullB = seg(T, 6.0, 6.6);
    if (hullB > 0) {
      g.globalAlpha = a * hullB;
      const cs = [
        [66, 64],
        [66, 150],
        [254, 64],
        [254, 150],
      ];
      cs.forEach(([cx, cy], k) => {
        g.setLineDash([3, 3]);
        g.strokeStyle = rgba(classColor[k], 0.8);
        circle(g, cx, cy, 25);
        g.stroke();
        g.setLineDash([]);
        txt(g, names[k], cx, cy + (cy < 100 ? -30 : 36), classColor[k], 6.5, { align: 'center', weight: 600 });
      });
    }
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 6. FREA — fuzzy-rule-enhanced autoencoder for news clustering       */
/* ------------------------------------------------------------------ */
const freaCenters: [number, number][] = [
  [222, 66],
  [284, 104],
  [230, 148],
];
const freaPts = (() => {
  const r = rng(7);
  return Array.from({ length: 30 }, (_, i) => {
    const main = i % 3;
    const w = [r() * 0.3, r() * 0.3, r() * 0.3];
    w[main] += 0.75;
    const s = w[0] + w[1] + w[2];
    const m = w.map((v) => v / s);
    const x = m[0] * freaCenters[0][0] + m[1] * freaCenters[1][0] + m[2] * freaCenters[2][0] + (r() - 0.5) * 16;
    const y = m[0] * freaCenters[0][1] + m[1] * freaCenters[1][1] + m[2] * freaCenters[2][1] + (r() - 0.5) * 16;
    return { m, x, y, jy: (r() - 0.5) * 50 };
  });
})();

const frea: Figure = {
  period: 10,
  still: 8.6,
  draw(g, t, p) {
    const T = t % 10;
    const a = env(T, 10, 0.3, 0.6);
    g.globalAlpha = a;
    const cc = [p.accent, p.c2, p.c3];
    const blend = (m: number[], al: number) => {
      const c = cc.map(hex);
      const r = m[0] * c[0][0] + m[1] * c[1][0] + m[2] * c[2][0];
      const gg = m[0] * c[0][1] + m[1] * c[1][1] + m[2] * c[2][1];
      const b = m[0] * c[0][2] + m[1] * c[1][2] + m[2] * c[2][2];
      return `rgba(${r | 0},${gg | 0},${b | 0},${al})`;
    };

    // documents
    for (let k = 2; k >= 0; k--) {
      const x = 12 + k * 4, y = 74 + k * 5;
      rr(g, x, y, 30, 38, 3);
      g.fillStyle = p.bg;
      g.fill();
      g.strokeStyle = rgba(p.ink, 0.5);
      g.stroke();
      for (let l = 0; l < 4; l++) {
        g.fillStyle = rgba(p.ink, 0.3);
        g.fillRect(x + 5, y + 7 + l * 7, l === 3 ? 12 : 20, 2.5);
      }
    }
    txt(g, 'NEWS', 14, 136, p.mute, 6.5);

    // encoder / latent / decoder
    g.fillStyle = rgba(p.c4, 0.12);
    g.strokeStyle = rgba(p.c4, 0.65);
    g.beginPath();
    g.moveTo(58, 56);
    g.lineTo(104, 84);
    g.lineTo(104, 120);
    g.lineTo(58, 148);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = rgba(p.mute, 0.08);
    g.strokeStyle = rgba(p.mute, 0.45);
    g.beginPath();
    g.moveTo(122, 84);
    g.lineTo(162, 60);
    g.lineTo(162, 144);
    g.lineTo(122, 120);
    g.closePath();
    g.fill();
    g.stroke();
    const glow = 0.35 + 0.25 * Math.sin(t * 3);
    rr(g, 107, 84, 12, 36, 3);
    g.fillStyle = rgba(p.accent, glow);
    g.fill();
    txt(g, 'encoder', 81, 162, p.mute, 6, { align: 'center' });
    txt(g, 'decoder', 142, 162, p.mute, 6, { align: 'center' });
    txt(g, 'z', 113, 132, p.accent, 7, { align: 'center', weight: 700 });

    // fuzzy rule layer (LLM-weighted terms)
    txt(g, 'FUZZY RULES · LLM TERMS', 58, 16, p.mute, 6);
    const chips: [string, number][] = [['vote .9', 58], ['goal .8', 100], ['stock .7', 142]];
    chips.forEach(([s, x], k) => {
      const w = tag(g, s, x, 34, rgba(cc[k], 0.85), p.bg, 6);
      g.strokeStyle = rgba(cc[k], 0.45);
      g.setLineDash([2, 2]);
      line(g, x + w / 2, 36, 113, 84);
      g.setLineDash([]);
    });

    // latent space with fuzzy halos
    const hal = 0.6 + 0.4 * Math.sin(t * 1.6);
    freaCenters.forEach(([x, y], k) => {
      const grd = g.createRadialGradient(x, y, 0, x, y, 36);
      grd.addColorStop(0, rgba(cc[k], 0.28 * hal));
      grd.addColorStop(1, rgba(cc[k], 0));
      g.fillStyle = grd;
      circle(g, x, y, 36);
      g.fill();
    });
    ['politics', 'sports', 'business'].forEach((s, k) => {
      const [x, y] = freaCenters[k];
      txt(g, s, x, y + (k === 0 ? -28 : k === 1 ? -26 : 34), cc[k], 6.5, { align: 'center', weight: 600 });
    });

    // flowing articles
    freaPts.forEach((pt, i) => {
      const s0 = i * 0.24;
      const mid = s0 + 0.9;
      const arr = mid + 0.7;
      if (T < s0) return;
      if (T < mid) {
        const u = eio(seg(T, s0, mid));
        const x = lerp(44, 113, u);
        const y = lerp(100 + pt.jy * 0.5, 102, u);
        g.fillStyle = rgba(p.ink, 0.75);
        circle(g, x, y, 1.8);
        g.fill();
      } else if (T < arr) {
        const u = eio(seg(T, mid, arr));
        g.fillStyle = blend(pt.m, 0.9);
        circle(g, lerp(119, pt.x, u), lerp(102, pt.y, u), 2);
        g.fill();
      } else {
        g.fillStyle = blend(pt.m, 0.95);
        circle(g, pt.x, pt.y, 2.6);
        g.fill();
      }
    });
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 7. SoK — risks in AI-assisted code                                  */
/* ------------------------------------------------------------------ */
const sokLines: { code: string; flag?: [string, 'c3' | 'bad'] }[] = [
  { code: 'def load_config(path):' },
  { code: '    import yamlsafe', flag: ['hallucinated package', 'c3'] },
  { code: '    with open(path) as f:' },
  { code: '        cfg = yaml.load(f)', flag: ['unsafe deserialise', 'bad'] },
  { code: '    cfg["key"] = "sk-9f2c…"', flag: ['leaked secret', 'bad'] },
  { code: '    return cfg' },
];
const sokTotal = sokLines.reduce((n, l) => n + l.code.length, 0);

const sok: Figure = {
  period: 10,
  still: 8.4,
  draw(g, t, p) {
    const T = t % 10;
    const a = env(T, 10);
    g.globalAlpha = a;

    rr(g, 10, 10, 300, 180, 8);
    g.fillStyle = rgba(p.ink, 0.035);
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.5);
    g.stroke();
    [22, 31, 40].forEach((x) => {
      g.fillStyle = rgba(p.mute, 0.7);
      circle(g, x, 22, 2.6);
      g.fill();
    });
    txt(g, 'suggestion.py', 52, 25, p.mute, 6.5);
    txt(g, 'AI ASSISTANT', 300, 25, p.c4, 6.5, { align: 'right', weight: 600 });
    g.strokeStyle = rgba(p.mute, 0.35);
    line(g, 10, 33, 310, 33);

    const typed = Math.floor(sokTotal * seg(T, 0.3, 4.8));
    const scan = seg(T, 5.0, 7.0);
    const scanY = lerp(36, 178, scan);
    let used = 0;
    let caret: [number, number] | null = null;
    g.font = `500 7.5px ${MONO}`;
    const cw = g.measureText('m').width;

    sokLines.forEach((l, i) => {
      const y = 52 + i * 21;
      const n = Math.max(0, Math.min(l.code.length, typed - used));
      const done = n === l.code.length;
      const reviewed = scan > 0 && scanY > y - 4;
      if (reviewed && l.flag) {
        const c = l.flag[1] === 'c3' ? p.c3 : p.bad;
        rr(g, 30, y - 10, 276, 15, 3);
        g.fillStyle = rgba(c, 0.13);
        g.fill();
        g.font = `600 6px ${MONO}`;
        const w = g.measureText(l.flag[0]).width + 6;
        tag(g, l.flag[0], 302 - w, y + 0.5, c, p.bg, 6);
      }
      if (reviewed && !l.flag) check(g, 20, y - 2.5, true, p.accent, 0.8);
      else txt(g, String(i + 1), 20, y, rgba(p.mute, 0.8), 6.5, { align: 'center' });
      txt(g, l.code.slice(0, n), 36, y, done ? rgba(p.ink, 0.85) : rgba(p.mute, 0.95), 7.5);
      if (!caret && !done && n >= 0 && typed - used >= 0 && typed < sokTotal) caret = [36 + n * cw, y];
      used += l.code.length;
    });
    if (caret && Math.sin(t * 9) > -0.2) {
      g.fillStyle = p.c4;
      g.fillRect(caret[0] + 1, caret[1] - 7, 4, 9);
    }
    if (scan > 0 && scan < 1) {
      const grd = g.createLinearGradient(0, scanY - 8, 0, scanY);
      grd.addColorStop(0, rgba(p.accent, 0));
      grd.addColorStop(1, rgba(p.accent, 0.35));
      g.fillStyle = grd;
      g.fillRect(12, scanY - 8, 296, 8);
      g.fillStyle = p.accent;
      g.fillRect(12, scanY, 296, 1);
    }
    const su = seg(T, 7.1, 7.5);
    if (su > 0) {
      g.globalAlpha = a * su;
      txt(g, '3 findings · 1 hallucination · 2 security', 20, 182, p.bad, 6.5, { weight: 600 });
    }
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 8. UAV survey — segmentation, detection, tracking, classification   */
/* ------------------------------------------------------------------ */
const uavBuildings: [number, number, number, number][] = [
  [22, 46, 48, 40],
  [84, 44, 40, 46],
  [232, 44, 66, 44],
  [226, 150, 56, 30],
  [26, 150, 46, 30],
  [118, 152, 48, 28],
];
const uavTrees: [number, number, number][] = [
  [150, 56, 10],
  [170, 80, 8],
  [140, 86, 7],
  [298, 144, 6],
];
const uavCars = [
  { lane: 0, speed: 34, off: 10 },
  { lane: 0, speed: 34, off: 150 },
  { lane: 1, speed: -28, off: 60 },
  { lane: 1, speed: -28, off: 230 },
];
const carPos = (c: (typeof uavCars)[number], t: number) => {
  const x = ((((c.speed * t + c.off) % 340) + 340) % 340) - 10;
  return { x, y: c.lane === 0 ? 116 : 128 };
};

const uav: Figure = {
  period: 12,
  still: 4.6,
  draw(g, t, p) {
    const T = t % 12;
    const k = Math.floor(T / 3);
    const s = T % 3;
    const la = seg(s, 0, 0.35) * (1 - seg(s, 2.65, 3));

    g.save();
    rr(g, 8, 8, 304, 184, 8);
    g.clip();
    g.fillStyle = rgba(p.ink, 0.03);
    g.fillRect(8, 8, 304, 184);
    // roads
    g.fillStyle = rgba(p.ink, 0.1);
    g.fillRect(8, 108, 304, 30);
    g.fillRect(190, 8, 22, 184);
    g.strokeStyle = rgba(p.ink, 0.25);
    g.setLineDash([6, 6]);
    line(g, 8, 123, 312, 123);
    g.setLineDash([]);
    uavBuildings.forEach(([x, y, w, h]) => {
      rr(g, x, y, w, h, 2);
      g.fillStyle = rgba(p.ink, 0.17);
      g.fill();
      g.strokeStyle = rgba(p.ink, 0.35);
      g.stroke();
    });
    uavTrees.forEach(([x, y, r]) => {
      g.fillStyle = rgba(p.accent, 0.28);
      circle(g, x, y, r);
      g.fill();
    });
    const cars = uavCars.map((c) => carPos(c, t));
    cars.forEach(({ x, y }) => {
      rr(g, x - 7, y - 3.5, 14, 7, 2);
      g.fillStyle = rgba(p.ink, 0.65);
      g.fill();
    });

    g.globalAlpha = la;
    if (k === 0) {
      // segmentation masks, wiped in
      const wx = 8 + 304 * eo(seg(s, 0.1, 1.2));
      g.save();
      g.beginPath();
      g.rect(8, 8, wx - 8, 184);
      g.clip();
      g.fillStyle = rgba(p.c4, 0.4);
      g.fillRect(8, 108, 304, 30);
      g.fillRect(190, 8, 22, 184);
      uavBuildings.forEach(([x, y, w, h]) => {
        g.fillStyle = rgba(p.c2, 0.55);
        g.fillRect(x, y, w, h);
      });
      uavTrees.forEach(([x, y, r]) => {
        g.fillStyle = rgba(p.accent, 0.6);
        circle(g, x, y, r + 1);
        g.fill();
      });
      g.restore();
      g.strokeStyle = p.ink;
      if (wx < 310) line(g, wx, 8, wx, 192);
    } else if (k === 1) {
      uavBuildings.forEach(([x, y, w, h], i) => {
        if (s < 0.3 + i * 0.12) return;
        g.strokeStyle = p.c2;
        g.lineWidth = 1.2;
        g.strokeRect(x - 2, y - 2, w + 4, h + 4);
        tag(g, 'bldg', x - 2, y - 3, p.c2, p.bg, 5.5);
      });
      cars.forEach(({ x, y }) => {
        g.strokeStyle = p.c4;
        g.lineWidth = 1.2;
        g.strokeRect(x - 9, y - 5.5, 18, 11);
      });
      g.lineWidth = 1;
    } else if (k === 2) {
      uavCars.forEach((c, i) => {
        g.strokeStyle = rgba(p.accent, 0.8);
        g.lineWidth = 1.4;
        g.beginPath();
        for (let d = 0; d <= 1.4; d += 0.1) {
          const q = carPos(c, t - d);
          if (Math.abs(q.x - carPos(c, t).x) > 60) break;
          d === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y);
        }
        g.stroke();
        const { x, y } = carPos(c, t);
        tag(g, `#${i + 1}`, x - 6, y - 6, p.accent, p.bg, 5.5);
      });
      g.lineWidth = 1;
    } else {
      g.fillStyle = rgba(p.bg, 0.6);
      g.fillRect(8, 8, 304, 184);
      rr(g, 90, 56, 140, 88, 8);
      g.fillStyle = p.bg;
      g.fill();
      g.strokeStyle = rgba(p.mute, 0.6);
      g.stroke();
      txt(g, 'SCENE CLASS', 102, 74, p.mute, 6.5);
      const cls: [string, number][] = [['urban residential', 0.82], ['industrial', 0.12], ['rural', 0.06]];
      cls.forEach(([n, v], i) => {
        const y = 92 + i * 18;
        const u = eo(seg(s, 0.3 + i * 0.15, 1.1 + i * 0.15));
        txt(g, n, 102, y, rgba(p.ink, 0.85), 7, { font: 'sans' });
        txt(g, v.toFixed(2), 218, y, i === 0 ? p.accent : p.mute, 6.5, { align: 'right' });
        g.fillStyle = rgba(p.mute, 0.25);
        g.fillRect(102, y + 3, 116, 3);
        g.fillStyle = i === 0 ? p.accent : p.c4;
        g.fillRect(102, y + 3, 116 * v * u, 3);
      });
    }
    g.globalAlpha = 1;
    g.restore();

    // task header
    const names = ['SEGMENTATION', 'DETECTION', 'TRACKING', 'CLASSIFICATION'];
    rr(g, 14, 14, 92, 15, 7.5);
    g.fillStyle = rgba(p.bg, 0.88);
    g.fill();
    txt(g, names[k], 60, 24.5, p.accent, 6.5, { align: 'center', weight: 600 });
    names.forEach((_, i) => {
      g.fillStyle = i === k ? p.accent : rgba(p.mute, 0.6);
      circle(g, 268 + i * 10, 21, i === k ? 3 : 2.2);
      g.fill();
    });
  },
};

/* ------------------------------------------------------------------ */
/* 9. Uddessho — text + image fusion for author intent                 */
/* ------------------------------------------------------------------ */
const uddessho: Figure = {
  period: 9,
  still: 7.6,
  draw(g, t, p) {
    const T = t % 9;
    const a = env(T, 9, 0.3, 0.5);
    g.globalAlpha = a;

    // social post
    rr(g, 12, 34, 82, 132, 7);
    g.fillStyle = rgba(p.ink, 0.04);
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.5);
    g.stroke();
    g.fillStyle = rgba(p.c3, 0.7);
    circle(g, 24, 47, 5);
    g.fill();
    g.fillStyle = rgba(p.ink, 0.4);
    g.fillRect(33, 44, 34, 3.5);
    [64, 56, 48].forEach((w, i) => {
      g.fillStyle = rgba(p.ink, 0.3);
      g.fillRect(19, 62 + i * 8, w, 3.5);
    });
    rr(g, 19, 96, 68, 60, 4);
    g.fillStyle = rgba(p.c4, 0.18);
    g.fill();
    g.fillStyle = rgba(p.c2, 0.8);
    circle(g, 72, 110, 6);
    g.fill();
    g.fillStyle = rgba(p.accent, 0.45);
    g.beginPath();
    g.moveTo(19, 156);
    g.lineTo(42, 124);
    g.lineTo(58, 142);
    g.lineTo(68, 132);
    g.lineTo(87, 156);
    g.closePath();
    g.fill();
    txt(g, 'BANGLA POST', 12, 180, p.mute, 6.5);

    // encoders
    const enc = (label: string, y: number, c: string) => {
      rr(g, 114, y, 58, 22, 5);
      g.fillStyle = rgba(c, 0.12);
      g.fill();
      g.strokeStyle = rgba(c, 0.7);
      g.stroke();
      txt(g, label, 143, y + 14, c, 6.5, { align: 'center', weight: 600 });
    };
    enc('text enc.', 56, p.c3);
    enc('image enc.', 114, p.c4);
    g.strokeStyle = rgba(p.mute, 0.5);
    line(g, 94, 70, 114, 67);
    line(g, 94, 126, 114, 125);
    line(g, 172, 67, 196, 95);
    line(g, 172, 125, 196, 101);

    // particles
    const flow = (x1: number, y1: number, x2: number, y2: number, c: string, from: number, to: number, phase: number) => {
      if (T < from || T > to) return;
      for (let k = 0; k < 4; k++) {
        const u = ((T - from) * 1.6 + k / 4 + phase) % 1;
        g.fillStyle = c;
        circle(g, lerp(x1, x2, u), lerp(y1, y2, u), 1.8);
        g.fill();
      }
    };
    flow(94, 70, 114, 67, p.c3, 0.5, 3.0, 0);
    flow(94, 126, 114, 125, p.c4, 0.5, 3.0, 0.5);
    flow(172, 67, 196, 95, p.c3, 1.8, 4.0, 0.2);
    flow(172, 125, 196, 101, p.c4, 1.8, 4.0, 0.7);

    // fusion node
    const pulse = seg(T, 3.4, 3.7) * (1 - seg(T, 3.7, 4.4));
    circle(g, 204, 98, 10 + pulse * 5);
    g.fillStyle = rgba(p.accent, 0.15 + pulse * 0.4);
    g.fill();
    g.strokeStyle = p.accent;
    g.stroke();
    txt(g, '⊕', 204, 101.5, p.accent, 10, { align: 'center', weight: 700 });
    txt(g, 'fusion', 204, 122, p.mute, 6.5, { align: 'center' });

    // accuracies from the abstract
    txt(g, 'ACCURACY', 228, 50, p.mute, 6.5);
    const bars: [string, number, string, number][] = [
      ['text only', 64.53, p.c3, 4.2],
      ['text + image', 76.19, p.accent, 4.9],
    ];
    bars.forEach(([n, v, c, t0], i) => {
      const y = 72 + i * 38;
      const u = eo(seg(T, t0, t0 + 1.0));
      txt(g, n, 228, y, rgba(p.ink, 0.85), 7, { font: 'sans' });
      txt(g, `${(v * u).toFixed(2)}%`, 306, y + 15, c, 7, { align: 'right', weight: 600 });
      g.fillStyle = rgba(p.mute, 0.25);
      rr(g, 228, y + 4, 78, 4, 2);
      g.fill();
      g.fillStyle = c;
      rr(g, 228, y + 4, Math.max(0.1, (78 * v * u) / 100), 4, 2);
      g.fill();
    });
    const bu = seg(T, 6.1, 6.5);
    if (bu > 0) {
      g.globalAlpha = a * bu;
      tag(g, '+11.66 pts', 228, 156, p.accent, p.bg, 6.5);
    }
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* 10. BanglaCalamityMMD — sorting posts into disaster categories      */
/* ------------------------------------------------------------------ */
const calSeq = [0, 3, 1, 0, 2, 3, 4, 0, 1, 3, 2, 0, 4, 3];

function binIcon(g: G, k: number, x: number, y: number, c: string) {
  g.strokeStyle = c;
  g.lineWidth = 1.4;
  g.beginPath();
  if (k === 0) {
    for (let i = 0; i <= 12; i++) {
      const xx = x - 6 + i;
      const yy = y + Math.sin(i * 0.9) * 2.2;
      i === 0 ? g.moveTo(xx, yy) : g.lineTo(xx, yy);
    }
  } else if (k === 1) {
    g.moveTo(x - 6, y);
    g.lineTo(x - 3, y - 3);
    g.lineTo(x - 1, y + 3);
    g.lineTo(x + 2, y - 4);
    g.lineTo(x + 4, y + 2);
    g.lineTo(x + 6, y);
  } else if (k === 2) {
    g.moveTo(x - 6, y + 4);
    g.lineTo(x + 6, y - 4);
    g.lineTo(x + 6, y + 4);
    g.closePath();
  } else if (k === 3) {
    g.arc(x, y, 4, 0, TAU);
  } else {
    g.moveTo(x - 5, y);
    g.arc(x - 5, y, 0.8, 0, TAU);
    g.moveTo(x, y);
    g.arc(x, y, 0.8, 0, TAU);
    g.moveTo(x + 5, y);
    g.arc(x + 5, y, 0.8, 0, TAU);
  }
  g.stroke();
  g.lineWidth = 1;
}

const calamity: Figure = {
  period: 10,
  still: 7.5,
  draw(g, t, p) {
    const T = t % 10;
    const a = env(T, 10, 0.3, 0.6);
    g.globalAlpha = a;
    const colors = [p.c4, p.c2, p.c3, p.mute, p.accent];
    const names = ['flood', 'earthquake', 'landslide', 'non-disaster', '+4 more'];
    const binY = (k: number) => 22 + k * 34;

    // classifier
    const passing = calSeq.some((_, k) => {
      const s = 0.3 + k * 0.55;
      return T > s + 0.9 && T < s + 1.15;
    });
    rr(g, 128, 78, 44, 44, 8);
    g.fillStyle = rgba(p.accent, passing ? 0.3 : 0.12);
    g.fill();
    g.strokeStyle = p.accent;
    g.stroke();
    txt(g, 'text', 150, 96, p.accent, 6.5, { align: 'center', weight: 600 });
    txt(g, '+ image', 150, 106, p.accent, 6.5, { align: 'center', weight: 600 });
    txt(g, 'MULTIMODAL CLASSIFIER', 150, 138, p.mute, 6, { align: 'center' });
    txt(g, 'NEWS + SOCIAL POSTS', 12, 18, p.mute, 6.5);

    // bins
    const counts = [0, 0, 0, 0, 0];
    const flash = [0, 0, 0, 0, 0];
    calSeq.forEach((c, k) => {
      const arr = 0.3 + k * 0.55 + 1.9;
      if (T > arr) {
        counts[c]++;
        flash[c] = Math.max(flash[c], 1 - seg(T, arr, arr + 0.4));
      }
    });
    names.forEach((n, k) => {
      const y = binY(k);
      rr(g, 208, y, 100, 28, 6);
      g.fillStyle = rgba(colors[k], 0.08 + flash[k] * 0.25);
      g.fill();
      g.strokeStyle = rgba(colors[k], 0.6);
      g.stroke();
      binIcon(g, k, 222, y + 14, colors[k]);
      txt(g, n, 234, y + 17, rgba(p.ink, 0.85), 7, { font: 'sans' });
      txt(g, String(counts[k]), 302, y + 17, colors[k], 7.5, { align: 'right', weight: 700 });
    });

    // posts in flight
    calSeq.forEach((c, k) => {
      const s = 0.3 + k * 0.55;
      const mid = s + 1.0;
      const arr = s + 1.9;
      if (T < s || T > arr) return;
      let x: number, y: number, col: string;
      if (T < mid) {
        const u = eio(seg(T, s, mid));
        x = lerp(-10, 140, u);
        y = lerp(60 + ((k * 37) % 80), 100, u);
        col = rgba(p.ink, 0.7);
      } else {
        const u = eio(seg(T, mid, arr));
        x = lerp(160, 216, u);
        y = lerp(100, binY(c) + 14, u);
        col = colors[c];
      }
      rr(g, x - 9, y - 6, 18, 12, 2);
      g.fillStyle = p.bg;
      g.fill();
      g.strokeStyle = col;
      g.stroke();
      g.fillStyle = col;
      g.fillRect(x - 6, y - 3, 5, 6);
      g.fillRect(x + 1, y - 2, 5, 1.5);
      g.fillRect(x + 1, y + 1, 4, 1.5);
    });
    g.globalAlpha = 1;
  },
};

/* ------------------------------------------------------------------ */
/* engine                                                              */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Hugging Face models: Cosmos3-Edge fine-tunes on DSERT-RoLL          */
/* Layouts and numbers are from the public model cards.                */
/* ------------------------------------------------------------------ */

/** 4D radar tile: top half is distance, bottom half is relative speed. Forecast radar is drawn unsteady, because it is weak. */
function radarTile(g: G, x: number, y: number, w: number, h: number, t: number, p: Pal, pred: boolean) {
  g.save();
  rr(g, x, y, w, h, 4);
  g.clip();
  g.fillStyle = '#04070a';
  g.fillRect(x, y, w, h);
  const hh = h / 2;
  const jit = rng(31 + Math.floor(t * 6));
  const wob = pred ? 9 : 1.2;
  const dot = (u: number, v: number, near: number, still: boolean) => {
    const px = x + u * w + (jit() - 0.5) * wob;
    const py = v * hh + (jit() - 0.5) * wob * 0.4;
    g.fillStyle = mix('#2b6cd9', '#fff1a8', near, 0.95);
    g.fillRect(px, y + py, 3, 3);
    // the car ahead keeps pace (about 0 m/s relative); standing objects come towards us
    g.fillStyle = still ? 'rgba(255,93,143,0.95)' : 'rgba(143,211,255,0.95)';
    g.fillRect(px, y + hh + py, 3, 3);
  };
  for (let k = 0; k < 6; k++) {
    const d = Math.pow((k / 6 + t * 0.14) % 1, 2);
    dot(0.5 - 0.46 * (0.15 + d), 0.45 + 0.4 * d, d, true);
    dot(0.5 + 0.46 * (0.15 + d), 0.45 + 0.4 * d, d, true);
  }
  for (let i = 0; i < 5; i++) dot(0.56 + i * 0.025, 0.58 + (i % 2) * 0.08, 0.5, false);
  g.strokeStyle = 'rgba(255,255,255,0.25)';
  line(g, x, y + hh, x + w, y + hh);
  if (pred) {
    g.fillStyle = 'rgba(63,227,194,0.07)';
    for (let yy = y; yy < y + h; yy += 3) g.fillRect(x, yy, w, 1);
  }
  g.restore();
  rr(g, x, y, w, h, 4);
  g.strokeStyle = pred ? rgba(p.accent, 0.7) : rgba(p.mute, 0.6);
  g.stroke();
  tag(g, '4D RADAR · DISTANCE', x + 3, y + 9, 'rgba(0,0,0,0.6)', '#e9eeec', 5.5);
  tag(g, 'SPEED', x + 3, y + hh + 10, 'rgba(0,0,0,0.6)', '#e9eeec', 5.5);
}

/** a tile with no input: the unused fourth tile, or a sensor blacked out during training */
function blackTile(g: G, x: number, y: number, w: number, h: number, label: string, color: string) {
  rr(g, x, y, w, h, 4);
  g.fillStyle = '#000';
  g.fill();
  g.strokeStyle = color;
  g.stroke();
  txt(g, label, x + w / 2, y + h / 2 + 2, 'rgba(255,255,255,0.5)', 6, { align: 'center' });
}

/** the 5 observed + 20 forecast frames along the bottom */
function frameStrip(g: G, frame: number, p: Pal) {
  const x0 = 10, x1 = 310, cw = (x1 - x0) / 25;
  for (let i = 0; i < 25; i++) {
    rr(g, x0 + i * cw + (i >= 5 ? 3 : 0) + 0.6, 162, cw - 1.8, 9, 1.5);
    const c = i < 5 ? p.ink : p.accent;
    g.fillStyle = rgba(c, i > frame ? 0.12 : i === frame || i < 5 ? 1 : 0.55);
    g.fill();
  }
  txt(g, 'observed · 0.5 s', x0, 184, p.mute, 6.5);
  txt(g, 'forecast · 2.0 s', x1, 184, p.accent, 6.5, { align: 'right' });
}

const cosmosTri: Figure = {
  period: 9,
  still: 7,
  draw(g, t, p) {
    const P = 9, T = t % P;
    const wx = WEATHER[Math.floor(t / P) % WEATHER.length];
    g.globalAlpha = env(T, P, 0.3, 0.4);
    const frame = Math.min(24, Math.floor((T / (P - 1.5)) * 25));
    const pred = frame >= 5;
    roadTile(g, 10, 14, 92, 66, 'rgb', t, wx, p, pred);
    roadTile(g, 106, 14, 92, 66, 'thermal', t, wx, p, pred);
    roadTile(g, 10, 84, 92, 66, 'lidar', t, wx, p, pred);
    blackTile(g, 106, 84, 92, 66, 'left black', rgba(p.mute, 0.4));

    // this model against simply repeating the last observed frame
    txt(g, 'VS. REPEATING THE', 210, 20, p.mute, 6.5);
    txt(g, 'LAST FRAME', 210, 29, p.mute, 6.5);
    const u = eo(seg(T, 2, 4));
    const rows: [string, number, number, string, number, string][] = [
      ['RGB PSNR ↑', 19.26, 21.93, 'dB', 30, p.c4],
      ['Thermal PSNR ↑', 22.9, 25.39, 'dB', 30, p.c2],
      ['LiDAR error ↓', 5.71, 4.26, 'm', 7, p.accent],
    ];
    rows.forEach(([n, base, ours, unit, max, c], i) => {
      const y = 45 + i * 37;
      txt(g, n, 210, y, rgba(p.ink, 0.9), 7, { font: 'sans', weight: 600 });
      const bar = (yy: number, v: number, col: string) => {
        rr(g, 210, yy, (v / max) * 66, 7, 2);
        g.fillStyle = col;
        g.fill();
      };
      bar(y + 4, base, rgba(p.mute, 0.7));
      txt(g, base.toFixed(2), 310, y + 10, p.mute, 6.5, { align: 'right' });
      bar(y + 14, lerp(base, ours, u), c);
      txt(g, `${lerp(base, ours, u).toFixed(2)} ${unit}`, 310, y + 20, p.ink, 6.5, { align: 'right', weight: 700 });
    });
    frameStrip(g, frame, p);
    g.globalAlpha = 1;
  },
};

const cosmosFour: Figure = {
  period: 8,
  still: 6,
  draw(g, t, p) {
    const P = 8, T = t % P;
    const loop = Math.floor(t / P);
    const wx = WEATHER[loop % WEATHER.length];
    // every other loop shows a training clip with one sensor blacked out
    const training = loop % 2 === 1;
    const drop = training ? [1, 3, 0, 2][((loop - 1) / 2) % 4] : -1;
    g.globalAlpha = env(T, P, 0.3, 0.4);
    const frame = Math.min(24, Math.floor((T / (P - 1.2)) * 25));
    const pred = frame >= 5;
    const cells: [number, number][] = [[10, 14], [109, 14], [10, 84], [109, 84]];
    const modes = ['rgb', 'thermal', 'lidar'] as const;
    cells.forEach(([x, y], i) => {
      if (i === drop) blackTile(g, x, y, 95, 66, 'sensor missing', p.bad);
      else if (i === 3) radarTile(g, x, y, 95, 66, t, p, pred);
      else roadTile(g, x, y, 95, 66, modes[i], t, wx, p, pred);
    });

    if (training) {
      txt(g, 'TRAINING CLIP', 216, 21, p.c2, 6.5, { weight: 700 });
      txt(g, '20%', 216, 50, p.ink, 20, { font: 'sans', weight: 700 });
      ['of clips lose one', 'sensor, so the model', 'learns to cope with', 'a missing tile.'].forEach((s, i) =>
        txt(g, s, 216, 66 + i * 11, rgba(p.ink, 0.8), 7.5, { font: 'sans' }),
      );
    } else {
      txt(g, 'VS. REPEATING', 216, 21, p.mute, 6.5);
      txt(g, 'THE LAST FRAME', 216, 30, p.mute, 6.5);
      const rows: [string, string, string][] = [
        ['Camera', 'better', p.accent],
        ['Thermal', 'better', p.accent],
        ['LiDAR', 'mixed', p.c3],
        ['Radar', 'worse', p.bad],
      ];
      rows.forEach(([n, v, c], i) => {
        const a = eo(seg(T, 1.8 + i * 0.45, 2.3 + i * 0.45));
        const y = 40 + i * 27;
        rr(g, 216, y, 94, 21, 4);
        g.fillStyle = rgba(c, 0.12 * a);
        g.fill();
        g.strokeStyle = rgba(c, 0.55 * a);
        g.stroke();
        txt(g, n, 222, y + 13.5, rgba(p.ink, 0.9), 7.5, { font: 'sans', weight: 600 });
        txt(g, v, 304, y + 13.5, rgba(c, a), 7, { align: 'right', weight: 700 });
      });
    }
    frameStrip(g, frame, p);
    g.globalAlpha = 1;
  },
};

/** Commands and the median share of the asked change that shows up in the forecast (model card, "follow changed actions?"). */
const COMMANDS = [
  { name: 'BRAKE', asked: '4 m/s²', share: 0.46, label: '46%', acc: -1, turn: 0 },
  { name: 'SPEED UP', asked: '2 m/s²', share: 0.26, label: '26%', acc: 1, turn: 0 },
  { name: 'TURN LEFT', asked: '0.17 rad/s', share: 0.01, label: '<1%', acc: 0, turn: 1 },
];

const cosmosAction: Figure = {
  period: 7,
  still: 5.5,
  draw(g, t, p) {
    const P = 7, T = t % P;
    const loop = Math.floor(t / P);
    const c = COMMANDS[loop % COMMANDS.length];
    g.globalAlpha = env(T, P, 0.3, 0.4);

    // 1. the plan, seen from above
    txt(g, 'PLANNED MOVEMENT', 10, 16, p.mute, 6.5);
    g.save();
    rr(g, 10, 22, 84, 104, 5);
    g.fillStyle = rgba(p.mute, 0.12);
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.45);
    g.stroke();
    g.clip();
    const grow = eio(seg(T, 0.4, 2));
    const len = c.acc < 0 ? 42 : c.acc > 0 ? 82 : 70;
    const N = 9;
    let end = { x: 56, y: 104, a: 0 };
    for (let i = 1; i <= N; i++) {
      const k = i / N;
      if (k > grow) break;
      // step spacing shows the speed: closing up when braking, opening up when speeding up
      const s = c.acc < 0 ? 1 - (1 - k) * (1 - k) : c.acc > 0 ? k * k * 0.6 + k * 0.4 : k;
      end = { x: 56 - c.turn * 36 * s * s, y: 104 - len * s, a: -c.turn * 0.9 * s };
      circle(g, end.x, end.y, 2);
      g.fillStyle = rgba(p.c4, 0.4 + 0.6 * k);
      g.fill();
    }
    g.save();
    g.translate(56, 110);
    rr(g, -6, -9, 12, 18, 3);
    g.fillStyle = p.c4;
    g.fill();
    g.fillStyle = rgba(p.bg, 0.7);
    g.fillRect(-4, -5, 8, 4);
    g.restore();
    g.restore();
    txt(g, c.name, 10, 139, p.c4, 8, { weight: 700 });
    txt(g, c.asked, 10, 149, rgba(p.ink, 0.8), 7);

    // 2. movements enter the model together with the 5 observed frames
    const pulse = seg(T, 1.6, 2.6);
    rr(g, 112, 50, 58, 48, 6);
    g.fillStyle = rgba(p.accent, 0.08 + 0.14 * Math.sin(Math.PI * pulse));
    g.fill();
    g.strokeStyle = rgba(p.accent, 0.6);
    g.stroke();
    txt(g, 'Cosmos3', 141, 71, p.ink, 8, { align: 'center', font: 'sans', weight: 700 });
    txt(g, 'Edge', 141, 82, p.ink, 8, { align: 'center', font: 'sans', weight: 700 });
    txt(g, '+ 5 real frames', 141, 109, p.mute, 6, { align: 'center' });
    for (let i = 0; i < 4; i++) {
      const u = (T * 0.8 + i / 4) % 1;
      g.fillStyle = rgba(p.c4, Math.sin(Math.PI * u));
      g.fillRect(lerp(95, 109, u), 73, 3, 3);
      g.fillStyle = rgba(p.accent, Math.sin(Math.PI * u) * (T > 2 ? 1 : 0));
      g.fillRect(lerp(171, 185, u), 73, 3, 3);
    }

    // 3. the forecast moves with only the followed share of the command
    const pred = T > 2.2;
    const d = Math.max(0, T - 2.2);
    const move = 1.4 + T + c.acc * c.share * d * d * 0.18;
    txt(g, pred ? 'FORECAST' : 'OBSERVED', 188, 16, pred ? p.accent : p.mute, 6.5, { weight: 600 });
    roadTile(g, 188, 22, 122, 104, 'rgb', move, WEATHER[loop % WEATHER.length], p, pred);

    // 4. asked against visible
    txt(g, 'asked', 112, 139, p.mute, 6.5);
    rr(g, 150, 133, 126, 7, 2);
    g.fillStyle = rgba(p.c4, 0.75);
    g.fill();
    txt(g, '100%', 310, 139, p.mute, 6.5, { align: 'right' });
    txt(g, 'visible', 112, 151, p.ink, 6.5, { weight: 600 });
    rr(g, 150, 145, 126, 7, 2);
    g.fillStyle = rgba(p.mute, 0.2);
    g.fill();
    const col = c.turn ? p.bad : p.accent;
    rr(g, 150, 145, Math.max(1.5, 126 * c.share * eo(seg(T, 2.6, 4.4))), 7, 2);
    g.fillStyle = col;
    g.fill();
    if (T > 3) txt(g, c.label, 310, 151, col, 7, { align: 'right', weight: 700 });

    // the three commands in turn
    COMMANDS.forEach((k, i) => {
      const on = k === c;
      rr(g, 10 + i * 102, 166, 96, 18, 9);
      g.fillStyle = on ? rgba(p.c4, 0.18) : 'transparent';
      g.fill();
      g.strokeStyle = rgba(on ? p.c4 : p.mute, on ? 0.8 : 0.35);
      g.stroke();
      txt(g, k.name.toLowerCase(), 58 + i * 102, 177.5, on ? p.ink : p.mute, 7, { align: 'center' });
    });
    g.globalAlpha = 1;
  },
};

const FIGURES: Record<FigureKind, Figure> = { cosmosTri, cosmosFour, cosmosAction, tricosmos, waldo, meme, compost, pcmde, vlce, dartvae, frea, sok, uav, uddessho, calamity };

function palette(): Pal {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string, fb: string) => cs.getPropertyValue(n).trim() || fb;
  return {
    accent: v('--accent', '#3fe3c2'),
    ink: v('--fig-ink', '#e9eeec'),
    mute: v('--fig-mute', '#6f7b77'),
    c2: v('--fig-2', '#f5b84a'),
    c3: v('--fig-3', '#a58bff'),
    c4: v('--fig-4', '#5aa7ff'),
    bad: v('--fig-bad', '#ff6b5b'),
    bg: v('--fig-bg', '#070909'),
  };
}

type Live = { el: HTMLCanvasElement; g: G; fig: Figure; start: number; seen: boolean };

export function initFigures(root: ParentNode = document) {
  const canvases = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-figure]')];
  if (!canvases.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pal = palette();

  const items: Live[] = canvases.flatMap((el) => {
    const fig = FIGURES[el.dataset.figure as FigureKind];
    const g = el.getContext('2d');
    return fig && g ? [{ el, g, fig, start: 0, seen: false }] : [];
  });

  const size = (it: Live) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(it.el.clientWidth * dpr);
    const h = Math.round(it.el.clientHeight * dpr);
    if (w && h && (it.el.width !== w || it.el.height !== h)) {
      it.el.width = w;
      it.el.height = h;
    }
  };
  const render = (it: Live, t: number) => {
    const { el, g } = it;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, el.width, el.height);
    g.setTransform(el.width / W, 0, 0, el.height / H, 0, 0);
    g.globalAlpha = 1;
    it.fig.draw(g, t, pal);
  };
  const renderStill = (it: Live) => {
    size(it);
    render(it, it.fig.still);
  };

  const visible = new Set<Live>();
  let raf = 0;
  const loop = (now: number) => {
    raf = 0;
    if (!visible.size) return;
    // a frame's timestamp can be slightly earlier than `start`; negative time would crash a figure and stop them all
    visible.forEach((it) => render(it, Math.max(0, now - it.start) / 1000));
    raf = requestAnimationFrame(loop);
  };

  if (reduced) {
    items.forEach(renderStill);
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const it = items.find((i) => i.el === e.target);
          if (!it) return;
          if (e.isIntersecting) {
            size(it);
            if (!it.seen) {
              it.seen = true;
              it.start = performance.now();
            }
            visible.add(it);
          } else {
            visible.delete(it);
          }
        });
        if (visible.size && !raf) raf = requestAnimationFrame(loop);
      },
      { rootMargin: '80px 0px' },
    );
    items.forEach((it) => {
      size(it);
      io.observe(it.el);
    });
  }

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => items.forEach((it) => (reduced ? renderStill(it) : size(it))), 150);
  });
  new MutationObserver(() => {
    pal = palette();
    if (reduced) items.forEach(renderStill);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // Fonts may finish loading after the first paint.
  if (reduced) document.fonts?.ready.then(() => items.forEach(renderStill));
}

