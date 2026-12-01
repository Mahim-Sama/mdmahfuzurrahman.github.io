/**
 * Hero background: a "perception field".
 *
 *  - Vision / world models: a LiDAR-style sweep rotates around a sensor origin
 *    and lights up the drifting point cloud it passes over.
 *  - Cyber defense: data packets travel along the network's edges. Some are
 *    threats (red); a shield pulse intercepts them before they arrive.
 *  - Robotics / perception: the pointer acts as a sensor. Nearby points get
 *    detection brackets and a reticle tracks the cursor.
 *
 * Pauses when off screen or in a background tab; draws one still frame for
 * visitors who prefer reduced motion.
 */

type Pal = { accent: string; ink: string; mute: string; c4: string; bad: string };
type Node = { x: number; y: number; vx: number; vy: number; lit: number; r: number };
type Packet = { a: number; b: number; t: number; dur: number; threat: boolean; blockedAt: number };
type Pulse = { x: number; y: number; t: number };

const TAU = Math.PI * 2;

function hex(h: string): [number, number, number] {
  const s = h.trim().replace('#', '');
  const n = parseInt(s.length === 3 ? s.replace(/./g, (c) => c + c) : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (h: string, a: number) => {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
};

function palette(): Pal {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string, fb: string) => cs.getPropertyValue(n).trim() || fb;
  return {
    accent: v('--accent', '#3fe3c2'),
    ink: v('--fig-ink', '#e9eeec'),
    mute: v('--fig-mute', '#6f7b77'),
    c4: v('--fig-4', '#5aa7ff'),
    bad: v('--fig-bad', '#ff6b5b'),
  };
}

/** angular distance from a to b going backwards (how long ago the sweep passed) */
const behind = (sweep: number, ang: number) => (((sweep - ang) % TAU) + TAU) % TAU;

export function initHeroField(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement!;
  const g = canvas.getContext('2d');
  if (!g) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  let pal = palette();

  let W = 0, H = 0, dpr = 1;
  let nodes: Node[] = [];
  let packets: Packet[] = [];
  let pulses: Pulse[] = [];
  let linkR = 130;
  const pointer = { x: -1e4, y: -1e4, on: false };

  let seed = 1337;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // the sweep radiates from behind the portrait
  let ox = 0.5, oy = 0.3;
  const measureOrigin = () => {
    const pic = host.querySelector('.portrait img');
    if (!pic) return;
    const h = host.getBoundingClientRect();
    const r = pic.getBoundingClientRect();
    ox = (r.left + r.width / 2 - h.left) / h.width;
    oy = (r.top + r.height / 2 - h.top) / h.height;
  };
  const origin = () => ({ x: W * ox, y: H * oy });

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = host.clientWidth;
    H = host.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    linkR = W < 700 ? 95 : 135;
    measureOrigin();
    const count = Math.round(Math.max(28, Math.min(95, (W * H) / 15000)));
    seed = 1337;
    nodes = Array.from({ length: count }, () => ({
      x: rand() * W,
      y: rand() * H,
      vx: (rand() - 0.5) * 9,
      vy: (rand() - 0.5) * 9,
      lit: 0,
      r: 1 + rand() * 1.4,
    }));
    packets = [];
    pulses = [];
  }

  let spawnAcc = 0;
  function spawnPacket() {
    for (let tries = 0; tries < 12; tries++) {
      const a = Math.floor(Math.random() * nodes.length);
      const b = Math.floor(Math.random() * nodes.length);
      if (a === b) continue;
      const d = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
      if (d < linkR * 0.5 || d > linkR) continue;
      packets.push({ a, b, t: 0, dur: 0.9 + d / 160, threat: Math.random() < 0.22, blockedAt: 0.45 + Math.random() * 0.25 });
      return;
    }
  }

  function step(dt: number, time: number) {
    // drift
    for (const n of nodes) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.x < -20) n.x = W + 20;
      if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20;
      if (n.y > H + 20) n.y = -20;
    }
    // sweep lights up points it passes
    const o = origin();
    const sweep = (time * 0.55) % TAU;
    for (const n of nodes) {
      const ang = Math.atan2(n.y - o.y, n.x - o.x);
      if (behind(sweep, ang) < 0.06) n.lit = 1;
      n.lit = Math.max(0, n.lit - dt * 0.6);
    }
    // packets
    spawnAcc += dt;
    if (spawnAcc > 0.35) {
      spawnAcc = 0;
      if (packets.length < 14) spawnPacket();
    }
    for (const p of packets) p.t += dt / p.dur;
    packets = packets.filter((p) => {
      if (p.threat && p.t >= p.blockedAt) {
        const A = nodes[p.a], B = nodes[p.b];
        pulses.push({ x: A.x + (B.x - A.x) * p.t, y: A.y + (B.y - A.y) * p.t, t: 0 });
        return false;
      }
      return p.t < 1;
    });
    for (const s of pulses) s.t += dt;
    pulses = pulses.filter((s) => s.t < 1.1);
    return sweep;
  }

  function draw(sweep: number) {
    g!.setTransform(dpr, 0, 0, dpr, 0, 0);
    g!.clearRect(0, 0, W, H);
    const o = origin();
    const R = Math.hypot(W, H);

    // range rings (robot / radar)
    g!.lineWidth = 1;
    for (let k = 1; k <= 5; k++) {
      g!.strokeStyle = rgba(pal.mute, 0.11);
      g!.beginPath();
      g!.arc(o.x, o.y, k * 130, 0, TAU);
      g!.stroke();
    }

    // sweep wedge
    if (typeof g!.createConicGradient === 'function') {
      const cg = g!.createConicGradient(sweep - 0.9, o.x, o.y);
      cg.addColorStop(0, rgba(pal.accent, 0));
      cg.addColorStop(0.14, rgba(pal.accent, 0.1));
      cg.addColorStop(0.1433, rgba(pal.accent, 0));
      cg.addColorStop(1, rgba(pal.accent, 0));
      g!.fillStyle = cg;
      g!.beginPath();
      g!.arc(o.x, o.y, R, 0, TAU);
      g!.fill();
    }
    g!.strokeStyle = rgba(pal.accent, 0.35);
    g!.beginPath();
    g!.moveTo(o.x, o.y);
    g!.lineTo(o.x + Math.cos(sweep) * R, o.y + Math.sin(sweep) * R);
    g!.stroke();

    // edges
    const r2 = linkR * linkR;
    for (let i = 0; i < nodes.length; i++) {
      const A = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const B = nodes[j];
        const dx = A.x - B.x, dy = A.y - B.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const k = 1 - d2 / r2;
        const lit = Math.max(A.lit, B.lit);
        g!.strokeStyle = lit > 0.05 ? rgba(pal.accent, 0.08 + 0.3 * k * lit) : rgba(pal.ink, 0.06 * k);
        g!.beginPath();
        g!.moveTo(A.x, A.y);
        g!.lineTo(B.x, B.y);
        g!.stroke();
      }
    }

    // points
    for (const n of nodes) {
      g!.fillStyle = n.lit > 0.05 ? rgba(pal.accent, 0.35 + 0.65 * n.lit) : rgba(pal.ink, 0.35);
      g!.beginPath();
      g!.arc(n.x, n.y, n.r + n.lit * 1.2, 0, TAU);
      g!.fill();
      if (n.lit > 0.6) {
        g!.strokeStyle = rgba(pal.accent, (n.lit - 0.6) * 1.2);
        g!.beginPath();
        g!.arc(n.x, n.y, 4 + (1 - n.lit) * 14, 0, TAU);
        g!.stroke();
      }
    }

    // packets
    for (const p of packets) {
      const A = nodes[p.a], B = nodes[p.b];
      const x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
      const tx = A.x + (B.x - A.x) * Math.max(0, p.t - 0.18), ty = A.y + (B.y - A.y) * Math.max(0, p.t - 0.18);
      const c = p.threat ? pal.bad : pal.c4;
      const grd = g!.createLinearGradient(tx, ty, x, y);
      grd.addColorStop(0, rgba(c, 0));
      grd.addColorStop(1, rgba(c, 0.9));
      g!.strokeStyle = grd;
      g!.lineWidth = 2;
      g!.beginPath();
      g!.moveTo(tx, ty);
      g!.lineTo(x, y);
      g!.stroke();
      g!.lineWidth = 1;
      g!.fillStyle = c;
      g!.beginPath();
      g!.arc(x, y, p.threat ? 2.6 : 2, 0, TAU);
      g!.fill();
    }

    // shield pulses where threats are stopped
    for (const s of pulses) {
      const u = s.t / 1.1;
      const rad = 6 + u * 22;
      g!.strokeStyle = rgba(pal.accent, 0.9 * (1 - u));
      g!.lineWidth = 1.5;
      g!.beginPath();
      for (let k = 0; k <= 6; k++) {
        const ang = (k / 6) * TAU + Math.PI / 6;
        const px = s.x + Math.cos(ang) * rad, py = s.y + Math.sin(ang) * rad;
        k === 0 ? g!.moveTo(px, py) : g!.lineTo(px, py);
      }
      g!.stroke();
      if (u < 0.5) {
        g!.strokeStyle = rgba(pal.bad, 0.9 * (1 - u * 2));
        g!.beginPath();
        g!.moveTo(s.x - 3, s.y - 3);
        g!.lineTo(s.x + 3, s.y + 3);
        g!.moveTo(s.x + 3, s.y - 3);
        g!.lineTo(s.x - 3, s.y + 3);
        g!.stroke();
      }
      g!.lineWidth = 1;
    }

    // pointer as a sensor: detect nearby points
    if (pointer.on) {
      const PR = 120;
      g!.font = '500 9px "JetBrains Mono Variable", ui-monospace, monospace';
      let found = 0;
      for (const n of nodes) {
        const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (d > PR) continue;
        found++;
        const a = 1 - d / PR;
        g!.strokeStyle = rgba(pal.accent, 0.25 * a);
        g!.beginPath();
        g!.moveTo(pointer.x, pointer.y);
        g!.lineTo(n.x, n.y);
        g!.stroke();
        // detection brackets
        const b = 6, l = 3;
        g!.strokeStyle = rgba(pal.accent, 0.4 + 0.6 * a);
        g!.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const cx = n.x + sx * b, cy = n.y + sy * b;
          g!.moveTo(cx, cy - sy * l);
          g!.lineTo(cx, cy);
          g!.lineTo(cx - sx * l, cy);
        }
        g!.stroke();
      }
      // reticle
      g!.strokeStyle = rgba(pal.accent, 0.8);
      g!.beginPath();
      g!.arc(pointer.x, pointer.y, 14, 0, TAU);
      g!.moveTo(pointer.x - 22, pointer.y);
      g!.lineTo(pointer.x - 8, pointer.y);
      g!.moveTo(pointer.x + 8, pointer.y);
      g!.lineTo(pointer.x + 22, pointer.y);
      g!.moveTo(pointer.x, pointer.y - 22);
      g!.lineTo(pointer.x, pointer.y - 8);
      g!.moveTo(pointer.x, pointer.y + 8);
      g!.lineTo(pointer.x, pointer.y + 22);
      g!.stroke();
      g!.fillStyle = rgba(pal.accent, 0.9);
      g!.fillText(`${found} ${found === 1 ? 'point' : 'points'} in range`, pointer.x + 18, pointer.y - 16);
    }

    // sensor origin
    g!.fillStyle = rgba(pal.accent, 0.9);
    g!.beginPath();
    g!.arc(o.x, o.y, 2.5, 0, TAU);
    g!.fill();
  }

  resize();

  if (reduced) {
    for (const n of nodes) n.lit = 0;
    draw(-0.6);
  } else {
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const t0 = last;
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(step(dt, (now - t0) / 1000));
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    }).observe(host);
    document.addEventListener('visibilitychange', start);
    start();

    if (finePointer) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
        // stay out of the way over the photo, links and buttons
        pointer.on = !(e.target as Element).closest('.hero-side, .const, a, button');
      });
      host.addEventListener('pointerleave', () => (pointer.on = false));
    }
  }

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => {
      if (host.clientWidth === W && Math.abs(host.clientHeight - H) < 80) return; // ignore mobile URL-bar jitter
      resize();
      if (reduced) draw(-0.6);
    }, 150);
  });
  new MutationObserver(() => {
    pal = palette();
    if (reduced) draw(-0.6);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
