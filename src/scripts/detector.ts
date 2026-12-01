/**
 * Object-detector cycle for a tracking box around one of the hero's profile links.
 * The box appears off target and searching (dashed, "scanning…"), hops closer
 * and shrinks a few times, snaps onto the icon with a flash and its label, holds
 * the lock for a while, then loses it and starts searching again.
 * Hovering the link forces and keeps the lock.
 */

type State = 'search' | 'lock' | 'lost';

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function initDetector(box: HTMLElement, index: number) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const obj = box.closest('.obj');
  const icon = obj?.querySelector<HTMLElement>('.obj-icon');

  const set = (state: State, tx = 0, ty = 0, s = 1) => {
    box.dataset.state = state;
    box.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    box.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    box.style.setProperty('--s', s.toFixed(2));
  };

  if (reduced) {
    set('lock');
    return;
  }

  let timer = 0;
  let held = false;
  const after = (ms: number, fn: () => void) => {
    clearTimeout(timer);
    timer = window.setTimeout(fn, ms);
  };

  // a few hops that close in on the target: far & big → near & tight
  const search = (step = 0) => {
    if (held) return lock();
    const hops = [
      [34, 1.75],
      [18, 1.4],
      [7, 1.15],
    ];
    if (step >= hops.length) return lock();
    const [r, s] = hops[step];
    const a = rand(0, Math.PI * 2);
    set('search', Math.cos(a) * r, Math.sin(a) * r, s);
    after(rand(240, 380), () => search(step + 1));
  };

  const lock = () => {
    set('lock');
    if (!held) after(rand(4500, 8500), lost);
  };

  const lost = () => {
    if (held) return;
    const a = rand(0, Math.PI * 2);
    set('lost', Math.cos(a) * 14, Math.sin(a) * 14, 1.3);
    after(rand(500, 1400), () => search());
  };

  const hold = () => {
    held = true;
    clearTimeout(timer);
    lock();
  };
  const release = () => {
    held = false;
    after(rand(2500, 4500), lost);
  };
  icon?.addEventListener('pointerenter', hold);
  icon?.addEventListener('pointerleave', release);
  icon?.addEventListener('focus', hold);
  icon?.addEventListener('blur', release);

  // first sweep: detect the six one after another once the hero has settled
  after(1500 + index * 420, () => search());
}
