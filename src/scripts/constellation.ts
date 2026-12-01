/**
 * Constellation for the Research / Build / Interests rows.
 * All items stay visible as text; each has a star. Thin lines link the stars
 * within a row, faint dashed lines link the rows together, and small pulses of
 * light travel along the links now and then.
 */

// `fromEnd`: the line starts just after the item's text instead of at its star, so it never crosses a word
type Link = { a: HTMLElement; b: HTMLElement; row: number; cross: boolean; fromEnd?: boolean; el?: SVGLineElement };

const SVGNS = 'http://www.w3.org/2000/svg';

export function initConstellation(root: HTMLElement) {
  const svg = root.querySelector<SVGSVGElement>('.const-links')!;
  const rows = [...root.querySelectorAll<HTMLElement>('.const-rows > li')];
  const stars = rows.map((li) => [...li.querySelectorAll<HTMLElement>('.star')]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // links: a chain inside each row, plus first↔first and last↔last between neighbouring rows
  const links: Link[] = [];
  stars.forEach((row, r) => {
    for (let j = 0; j < row.length - 1; j++) links.push({ a: row[j], b: row[j + 1], row: r, cross: false, fromEnd: true });
    const next = stars[r + 1];
    if (next?.length) {
      links.push({ a: row[0], b: next[0], row: r, cross: true });
      if (row.length > 1 && next.length > 1) links.push({ a: row[row.length - 1], b: next[next.length - 1], row: r, cross: true });
    }
  });

  const center = (el: HTMLElement) => {
    const R = root.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - R.left, y: r.top + r.height / 2 - R.top };
  };
  /** point just past the end of the star's item text */
  const after = (star: HTMLElement) => {
    const R = root.getBoundingClientRect();
    const item = star.parentElement!.getBoundingClientRect();
    const c = center(star);
    return { x: item.right - R.left + 7, y: c.y };
  };
  const ends = (l: Link) => {
    const a = center(l.a), b = center(l.b);
    // side by side: start after the text; stacked (mobile): connect the stars directly
    return [l.fromEnd && Math.abs(b.y - a.y) < 8 ? after(l.a) : a, b];
  };

  let drawn = false;
  function layout() {
    const R = root.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    links.forEach((l, k) => {
      if (!l.el) {
        l.el = document.createElementNS(SVGNS, 'line');
        l.el.setAttribute('class', `link r${l.row}${l.cross ? ' cross' : ''}`);
        l.el.setAttribute('pathLength', '1');
        l.el.style.setProperty('--k', String(k));
        svg.append(l.el);
      }
      const [p, q] = ends(l);
      l.el.setAttribute('x1', p.x.toFixed(1));
      l.el.setAttribute('y1', p.y.toFixed(1));
      l.el.setAttribute('x2', q.x.toFixed(1));
      l.el.setAttribute('y2', q.y.toFixed(1));
    });
    if (!drawn) {
      drawn = true;
      root.classList.add('is-drawn');
    }
  }

  // hover: brighten the item's star and its links
  rows.forEach((li) =>
    li.querySelectorAll<HTMLElement>('.const-item').forEach((item) => {
      const star = item.querySelector<HTMLElement>('.star')!;
      const set = (on: boolean) => {
        item.classList.toggle('is-hot', on);
        links.forEach((l) => (l.a === star || l.b === star) && l.el?.classList.toggle('is-hot', on));
      };
      item.addEventListener('pointerenter', () => set(true));
      item.addEventListener('pointerleave', () => set(false));
    }),
  );

  layout();
  new ResizeObserver(() => layout()).observe(root);
  document.fonts?.ready.then(layout);

  if (reduced) return;

  // light pulses travelling along the links
  type Pulse = { link: Link; t: number; dur: number; dot: SVGCircleElement };
  let pulses: Pulse[] = [];
  let last = performance.now();
  let acc = 0;
  let raf = 0;
  let visible = true;
  const loop = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    if (acc > 0.9 && pulses.length < 3) {
      acc = 0;
      const link = links[Math.floor(Math.random() * links.length)];
      const dot = document.createElementNS(SVGNS, 'circle');
      dot.setAttribute('r', '2.6');
      dot.setAttribute('class', `pulse r${link.row}`);
      svg.append(dot);
      pulses.push({ link, t: 0, dur: 1 + Math.random() * 0.6, dot });
    }
    pulses = pulses.filter((p) => {
      p.t += dt / p.dur;
      if (p.t >= 1) {
        p.dot.remove();
        return false;
      }
      const [a, b] = ends(p.link);
      const u = p.t < 0.5 ? 2 * p.t * p.t : 1 - Math.pow(-2 * p.t + 2, 2) / 2;
      p.dot.setAttribute('cx', (a.x + (b.x - a.x) * u).toFixed(1));
      p.dot.setAttribute('cy', (a.y + (b.y - a.y) * u).toFixed(1));
      p.dot.style.opacity = String(Math.sin(p.t * Math.PI));
      return true;
    });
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
  }).observe(root);
  document.addEventListener('visibilitychange', start);
  setTimeout(start, 2800); // after the lines have drawn in
}
