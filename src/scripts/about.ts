/**
 * Motion for the About section:
 *  - "papers" decodes out of noise (and again on hover)
 *  - TOEFL score counts up
 *  - cursor spotlight on the facts card and skill cells
 *  - hovering a research interest lights up its neighbours in "embedding space"
 *  - live local time for Dhaka
 * The CSS-only parts (meters, loss curve, attention highlight, skill stagger)
 * are triggered by the `is-in` class added by the shared reveal observer.
 */

const GLYPHS = '01{}[]<>/\\#=+*';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function scramble(el: HTMLElement, final: string, ms = 900) {
  const start = performance.now();
  const frame = (now: number) => {
    const u = Math.min(1, (now - start) / ms);
    const settled = Math.floor(u * final.length * 1.15);
    el.textContent = [...final]
      .map((ch, i) => (i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
      .join('');
    if (u < 1) requestAnimationFrame(frame);
    else el.textContent = final;
  };
  requestAnimationFrame(frame);
}

function countUp(el: HTMLElement, to: number, ms = 1300) {
  const start = performance.now() + 250;
  el.textContent = '0';
  const frame = (now: number) => {
    const u = Math.min(1, Math.max(0, (now - start) / ms));
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - u, 3))));
    if (u < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function initAbout() {
  const root = document.getElementById('about');
  if (!root) return;
  const motion = !reduced();

  // ---- decode heading ----
  const dec = root.querySelector<HTMLElement>('[data-scramble]');
  if (dec) {
    const word = dec.dataset.scramble!;
    if (motion) {
      dec.textContent = [...word].map(() => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('');
      dec.parentElement?.addEventListener('pointerenter', () => scramble(dec, word, 600));
    }
  }

  // ---- count-up (once, when the card scrolls into view) ----
  const nums = [...root.querySelectorAll<HTMLElement>('[data-num]')];

  // ---- run one-shot effects when their block first becomes visible ----
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        if (!motion) continue;
        if (e.target.classList.contains('section-head') && dec) setTimeout(() => scramble(dec, dec.dataset.scramble!), 250);
        if (e.target.classList.contains('facts')) nums.forEach((n) => countUp(n, Number(n.dataset.num)));
      }
    },
    { threshold: 0.35 },
  );
  root.querySelectorAll('.section-head, .facts').forEach((el) => io.observe(el));

  // ---- cursor spotlight ----
  root.querySelectorAll<HTMLElement>('.facts, .skill').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // ---- interests: neighbours in embedding space ----
  const list = root.querySelector<HTMLElement>('[data-interests]');
  const probe = root.querySelector<HTMLElement>('[data-probe]');
  if (list) {
    const tags = [...list.querySelectorAll<HTMLElement>('.tag')];
    const groups = (t: HTMLElement) => (t.dataset.groups ?? '').split(' ').filter(Boolean);
    const idle = probe?.textContent ?? '';
    const set = (self: HTMLElement | null) => {
      list.classList.toggle('is-probing', !!self);
      const mine = self ? groups(self) : [];
      const near: string[] = [];
      tags.forEach((t) => {
        const isSelf = t === self;
        const isNear = !!self && !isSelf && groups(t).some((g) => mine.includes(g));
        t.classList.toggle('is-self', isSelf);
        t.classList.toggle('is-near', isSelf || isNear);
        if (isNear) near.push(t.textContent!.trim());
      });
      if (probe) {
        probe.classList.toggle('is-live', !!self);
        probe.textContent = self ? (near.length ? `↳ nearest: ${near.join(' · ')}` : '↳ no close neighbours') : idle;
      }
    };
    tags.forEach((t) => {
      t.addEventListener('pointerenter', () => set(t));
      t.addEventListener('pointerleave', () => set(null));
      t.addEventListener('focus', () => set(t));
      t.addEventListener('blur', () => set(null));
    });
  }

  // ---- Dhaka local time ----
  const clock = root.querySelector<HTMLElement>('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Dhaka' });
    const tick = () => (clock.textContent = `${fmt.format(new Date())} local`);
    tick();
    clock.hidden = false;
    setInterval(() => !document.hidden && tick(), 15000);
  }
}
