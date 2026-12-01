/**
 * Animated research figures — one small, looping canvas illustration per paper.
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

    // fourth tile: state
    rr(g, 114, 82, TW, TH, 4);
    g.fillStyle = rgba(p.ink, 0.03);
    g.fill();
    g.strokeStyle = rgba(p.mute, 0.4);
    g.setLineDash([2, 2]);
    g.stroke();
    g.setLineDash([]);
    txt(g, 'CONDITION', 120, 94, p.mute, 5.5);
    txt(g, wx, 120, 108, p.c2, 9.5, { weight: 700 });
    txt(g, pred ? 'FORECAST' : 'OBSERVED', 120, 124, pred ? p.accent : p.ink, 7, { weight: 700 });
    txt(g, `t ${sec >= 0 ? '+' : '−'}${Math.abs(sec).toFixed(1)} s`, 120, 136, p.mute, 6.5);

    // side notes
    txt(g, 'ONE VIDEO', 222, 20, p.mute, 6);
    txt(g, '2×2 sensor tiles', 222, 30, rgba(p.ink, 0.85), 7, { font: 'sans' });
    const rows: [string, string][] = [
      ['RGB camera', p.c4],
      ['thermal (LWIR)', p.c2],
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
/*     Aerial view of a car park and an aircraft apron.                 */
/* ------------------------------------------------------------------ */
type CarSpec = { x: number; y: number; col: 'c2' | 'c3' | 'c4' | 'mute' | 'ink'; mark?: 'stripes' | 'rack' };
type PlaneSpec = { x: number; y: number; tail: 'c2' | 'c4' | 'accent'; stripe?: boolean };

const waldoCars: CarSpec[] = [
  { x: 104, y: 44, col: 'c4' },
  { x: 130, y: 44, col: 'c2' },
  { x: 156, y: 44, col: 'mute' },
  { x: 182, y: 44, col: 'c4' },
  { x: 208, y: 44, col: 'c2' },
  { x: 234, y: 44, col: 'ink' },
  { x: 260, y: 44, col: 'c4' },
  { x: 286, y: 44, col: 'mute' },
  { x: 104, y: 79, col: 'mute' },
  { x: 130, y: 79, col: 'c3' },
  { x: 156, y: 79, col: 'c4' },
  { x: 182, y: 79, col: 'c2', mark: 'stripes' }, // the car in the exemplar
  { x: 208, y: 79, col: 'ink' },
  { x: 234, y: 79, col: 'c2' },
  { x: 260, y: 79, col: 'c4' },
  { x: 286, y: 79, col: 'mute' },
];
const waldoPlanes: PlaneSpec[] = [
  { x: 122, y: 140, tail: 'c4' },
  { x: 178, y: 134, tail: 'accent' }, // look-alike: same tail, no stripe
  { x: 234, y: 140, tail: 'accent', stripe: true }, // the aircraft in the exemplar
  { x: 288, y: 134, tail: 'c2' },
];

/** Three queries: a car that is present, an aircraft that is present, a car that is not. */
const waldoQueries = [
  { kind: 'car' as const, label: 'car', found: true, scores: [0.12, 0.58, 0.08, 0.15, 0.61, 0.1, 0.13, 0.07, 0.09, 0.22, 0.14, 0.94, 0.11, 0.55, 0.12, 0.08] },
  { kind: 'plane' as const, label: 'aircraft', found: true, scores: [0.21, 0.6, 0.91, 0.27] },
  { kind: 'car' as const, label: 'car', found: false, scores: [0.1, 0.2, 0.07, 0.11, 0.19, 0.09, 0.12, 0.08, 0.1, 0.56, 0.12, 0.31, 0.1, 0.18, 0.11, 0.07] },
];

function carColor(c: CarSpec['col'], p: Pal) {
  return c === 'ink' ? rgba(p.ink, 0.75) : c === 'mute' ? p.mute : p[c];
}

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
    g.fillStyle = p.ink;
    rr(g, x - 3.5 * s, y - 2.5 * s, 7 * s, 6 * s, 1 * s);
    g.fill();
  }
}

function drawPlane(g: G, x: number, y: number, s: number, tail: string, stripe: boolean, p: Pal) {
  const body = rgba(p.ink, 0.78);
  g.fillStyle = body;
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

const waldo: Figure = {
  period: 18,
  still: 4.6,
  draw(g, t, p) {
    const P = 18;
    const T = t % P;
    const qi = Math.floor(T / 6);
    const q = waldoQueries[qi];
    const s = T % 6;
    const a = env(s, 6, 0.3, 0.4);
    g.globalAlpha = a;
    const TH = 0.7;

    // exemplar
    txt(g, 'EXEMPLAR · 1 PHOTO', 10, 18, p.mute, 6);
    rr(g, 10, 24, 70, 74, 6);
    g.fillStyle = rgba(p.ink, 0.04);
    g.fill();
    g.strokeStyle = rgba(p.accent, 0.7);
    g.stroke();
    if (q.kind === 'plane') drawPlane(g, 45, 60, 1.45, p.accent, true, p);
    else if (q.found) drawCar(g, 45, 61, 2.6, p.c2, 'stripes', p);
    else drawCar(g, 45, 61, 2.6, p.c3, 'rack', p);
    txt(g, 'frozen features', 10, 112, p.mute, 6);
    tag(g, 'DINOv3', 10, 125, rgba(p.c4, 0.85), p.bg, 6);
    tag(g, 'V-JEPA 2.1', 10, 139, rgba(p.c3, 0.85), p.bg, 6);
    txt(g, '+ a small trained head;', 10, 152, p.mute, 5.5);
    txt(g, 'no per-object training', 10, 160, p.mute, 5.5);

    // aerial scene: car park above, apron below
    g.save();
    rr(g, 90, 10, 222, 168, 6);
    g.clip();
    g.fillStyle = rgba(p.ink, 0.05);
    g.fillRect(90, 10, 222, 168);
    g.strokeStyle = rgba(p.ink, 0.28);
    for (let i = 0; i <= 8; i++) {
      const bx = 91 + i * 26;
      line(g, bx, 32, bx, 56);
      line(g, bx, 67, bx, 91);
    }
    g.fillStyle = rgba(p.ink, 0.08);
    g.fillRect(90, 100, 222, 78); // apron
    g.strokeStyle = rgba(p.c2, 0.7);
    g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(90, 168);
    g.bezierCurveTo(150, 160, 200, 172, 312, 162);
    g.stroke();
    g.setLineDash([]);
    waldoCars.forEach((c) => drawCar(g, c.x, c.y, 1, carColor(c.col, p), c.mark, p));
    waldoPlanes.forEach((pl) => drawPlane(g, pl.x, pl.y, 1, p[pl.tail], !!pl.stripe, p));
    g.restore();
    g.strokeStyle = rgba(p.mute, 0.45);
    rr(g, 90, 10, 222, 168, 6);
    g.stroke();

    // stage label
    const stage = s < 1.5 ? `category detector: '${q.label}'` : s < 3.4 ? 'instance matching' : q.found ? 'decision: found' : 'decision: absent';
    rr(g, 94, 13, 120, 11, 3);
    g.fillStyle = rgba(p.bg, 0.85);
    g.fill();
    txt(g, stage.toUpperCase(), 97, 21, p.mute, 5.5, { weight: 600 });

    // candidates + similarity scores
    const boxes =
      q.kind === 'car'
        ? waldoCars.map((c) => [c.x - 8, c.y - 13, 16, 26] as const)
        : waldoPlanes.map((pl) => [pl.x - 24, pl.y - 22, 48, 44] as const);
    boxes.forEach(([bx, by, bw, bh], k) => {
      const appear = seg(s, 0.4 + k * 0.05, 0.6 + k * 0.05);
      if (appear <= 0) return;
      const sc = q.scores[k];
      const scoreU = eo(seg(s, 1.6 + k * 0.08, 2.0 + k * 0.08));
      const decided = seg(s, 3.4, 3.9);
      const win = sc >= TH;
      const fade = decided * (win ? 0 : 0.8);
      g.globalAlpha = a * appear * (1 - fade);
      g.strokeStyle = win && decided > 0 ? p.accent : p.c4;
      g.lineWidth = win && decided > 0 ? 1.8 : 0.9;
      if (!(win && decided > 0)) g.setLineDash([2.5, 2]);
      g.strokeRect(bx, by, bw, bh);
      g.setLineDash([]);
      g.lineWidth = 1;
      if (scoreU > 0) {
        g.fillStyle = rgba(p.mute, 0.4);
        g.fillRect(bx, by - 4, bw, 2.2);
        g.fillStyle = sc >= TH ? p.accent : sc > 0.5 ? p.c2 : p.c4;
        g.fillRect(bx, by - 4, bw * sc * scoreU, 2.2);
        g.fillStyle = rgba(p.ink, 0.8);
        g.fillRect(bx + bw * TH, by - 5.2, 0.8, 4.6); // threshold tick
      }
      if (win && decided > 0) {
        g.globalAlpha = a * decided;
        tag(g, `${sc.toFixed(2)} ✓`, bx, by - 6, p.accent, p.bg, 6);
      }
    });
    g.globalAlpha = a;

    // verdict
    const vu = seg(s, 4.0, 4.4);
    if (vu > 0) {
      g.globalAlpha = a * vu;
      rr(g, 10, 166, 70, 16, 8);
      g.fillStyle = q.found ? rgba(p.accent, 0.2) : rgba(p.c2, 0.2);
      g.fill();
      txt(g, q.found ? 'FOUND' : 'NOT IN SCENE', 45, 176.5, q.found ? p.accent : p.c2, 7, { align: 'center', weight: 700 });
      txt(g, q.found ? `look-alike ${q.label === 'car' ? 'cars' : 'aircraft'} are rejected` : 'every match is below the threshold', 96, 192, p.mute, 6);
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
    const scores = [0.84, 0.28, 0.66, 0.15, 0.91];
    const lens = [96, 78, 104, 64, 88];
    const decided = eo(seg(T, 4.6, 5.3));
    scores.forEach((s, i) => {
      const y = 26 + i * 31;
      const t0 = 1.4 + i * 0.55;
      const u = eo(seg(T, t0, t0 + 0.6));
      const ev = s > 0.6;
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
      rr(g, 148, y + 15, 112, 3.5, 2);
      g.fill();
      g.fillStyle = ev ? rgba(p.accent, 0.95) : rgba(p.c4, 0.75 * dim);
      rr(g, 148, y + 15, Math.max(0.1, 112 * s * u), 3.5, 2);
      g.fill();
      if (u > 0) txt(g, s.toFixed(2), 302, y + 19, ev && decided > 0.5 ? p.accent : rgba(p.ink, 0.7 * dim), 7, { align: 'right' });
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
const heatAt = (d: number) => (d < 28 ? Math.exp(-(((d - 7) / 6.5) ** 2)) : 0.5 * Math.exp(-(((d - 36) / 7) ** 2)));
const vsAt = (d: number) => 1 - 0.55 * (1 - Math.exp(-d / 14));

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
      const f = 0.72 + 0.28 * Math.sin((Math.PI * (i + 0.5)) / 6);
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
    txt(g, `DAY ${Math.floor(day % 28) + 1} · STAGE ${day < 28 ? 1 : 2}`, px + pw, 190, p.accent, 6.5, { align: 'right' });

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
    plot((d) => 0.9 * vsAt(d), p.accent);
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
      [27, 93, 158, 28, 'fuselage', false],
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
    txt(g, 'PHYSICS RULES', 204, 34, p.mute, 6.5);
    const rules: [string, boolean][] = [
      ['engine below wing', !bad],
      ['wing meets fuselage', true],
      ['tail at the rear', true],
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
    txt(g, bad ? 'VIOLATION' : 'PLAUSIBLE', 204, 158, bad ? p.bad : p.accent, 10, { weight: 700 });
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
    const rules = ['small + rotors ⇒ UAV', 'faceted + no tail ⇒ stealth', 'tall + cargo ⇒ SUV', 'low + boot ⇒ sedan'];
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
    txt(g, 'SOCIAL FEED', 12, 18, p.mute, 6.5);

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
const FIGURES: Record<FigureKind, Figure> = { tricosmos, waldo, meme, compost, pcmde, vlce, dartvae, frea, sok, uav, uddessho, calamity };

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
    visible.forEach((it) => render(it, (now - it.start) / 1000));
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

