/**
 * Rotating drums for the Research / Build / Interests rows.
 * Each row shows one item in its slot; the next item rolls up into place like
 * a 3D drum, with the previous and next items peeking above and below.
 * Rows turn one after another, so the motion rolls down the list.
 */

const STEP_MS = 3200; // time each item stays in front
const ROW_OFFSET_MS = 900; // delay between rows
const TURN_MS = 700; // matches the CSS transition

export function initDrums(rows: HTMLElement[]) {
  rows.forEach((row, r) => {
    const drum = row.querySelector<HTMLElement>('.drum');
    if (!drum) return;
    const faces = [...drum.querySelectorAll<HTMLElement>('.face')];
    const n = faces.length;
    if (n < 2) {
      faces[0]?.setAttribute('data-d', '0');
      return;
    }
    let k = 0;
    let paused = false;

    // steady-state position of face i when face k is in front: 0 front, 1 below (next), -1 above (previous), else hidden
    const slot = (i: number) => {
      const d = (((i - k) % n) + n) % n;
      if (d === 0) return 0;
      if (d === 1) return 1;
      if (d === n - 1) return -1;
      return 2;
    };
    const place = (el: HTMLElement, d: number, animate = true) => {
      if (!animate) el.classList.add('no-anim');
      el.dataset.d = String(d);
      if (!animate) {
        void el.offsetWidth; // apply without transition
        el.classList.remove('no-anim');
      }
    };
    faces.forEach((f, i) => place(f, slot(i), false));

    const turn = () => {
      if (paused || document.hidden) return;
      const leaving = k;
      k = (k + 1) % n;
      faces.forEach((f, i) => {
        const prev = Number(f.dataset.d);
        const next = slot(i);
        if (i === leaving) {
          place(f, -1); // always exit upwards …
          if (next !== -1) setTimeout(() => place(f, next, false), TURN_MS); // … then settle (2 items: back below)
        } else if (Math.abs(next - prev) > 1) {
          place(f, next, false); // wrap-around: jump, don't sweep across the front
        } else {
          place(f, next);
        }
      });
      row.classList.remove('is-turning');
      void row.offsetWidth;
      row.classList.add('is-turning');
    };

    row.addEventListener('pointerenter', () => (paused = true));
    row.addEventListener('pointerleave', () => (paused = false));
    setTimeout(() => {
      turn();
      setInterval(turn, STEP_MS);
    }, 2600 + r * ROW_OFFSET_MS);
  });
}
