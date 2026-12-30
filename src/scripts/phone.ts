/**
 * Phone-only helpers. The controls are hidden on wider screens by global.css.
 *  - [data-rail="name"]: a sideways row (on every screen size with class="rail-wide"); adds a "2 / 10" counter, progress bar and previous / next buttons.
 *  - [data-more="3"]: a long list; shows the first 3 items and a "Show all" button.
 */
function initRail(rail: HTMLElement) {
  const name = rail.dataset.rail || 'items';
  const nav = document.createElement('div');
  nav.className = 'rail-nav mono';
  nav.innerHTML =
    '<span class="rail-bar" aria-hidden="true"><i></i></span><span data-pos></span>' +
    `<button type="button" aria-label="Previous, ${name}">←</button><button type="button" aria-label="Next, ${name}">→</button>`;
  rail.after(nav);
  const bar = nav.querySelector<HTMLElement>('.rail-bar i')!;
  const pos = nav.querySelector<HTMLElement>('[data-pos]')!;
  const [prev, next] = nav.querySelectorAll('button');

  const cards = () => [...rail.children].filter((c): c is HTMLElement => c instanceof HTMLElement && !c.hidden);
  const current = (list: HTMLElement[]) => {
    // the last card can't reach the left edge, so the end of the row counts as the last card
    if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4) return list.length - 1;
    const x = rail.scrollLeft + list[0].offsetLeft;
    return list.reduce((best, c, i) => (Math.abs(c.offsetLeft - x) < Math.abs(list[best].offsetLeft - x) ? i : best), 0);
  };
  const update = () => {
    const list = cards();
    const max = rail.scrollWidth - rail.clientWidth;
    nav.hidden = list.length < 2 || max <= 4;
    if (nav.hidden) return;
    const i = current(list);
    pos.textContent = `${i + 1} / ${list.length}`;
    bar.style.transform = `scaleX(${(i + 1) / list.length})`;
    prev.disabled = rail.scrollLeft <= 4;
    next.disabled = rail.scrollLeft >= max - 4;
  };
  const go = (step: number) => {
    const list = cards();
    // several cards can be in view at once, so step from the scroll position rather than the counter
    const at = (c: HTMLElement) => c.offsetLeft - list[0].offsetLeft;
    const to =
      step > 0
        ? list.find((c) => at(c) > rail.scrollLeft + 4)
        : list.filter((c) => at(c) < rail.scrollLeft - 4).pop();
    if (!to) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({ left: at(to), behavior: reduced ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  let raf = 0;
  rail.addEventListener('scroll', () => (raf ||= requestAnimationFrame(() => ((raf = 0), update()))), { passive: true });
  window.addEventListener('resize', update);
  // a filter hid or showed cards: start again from the first one
  new MutationObserver(() => {
    rail.scrollLeft = 0;
    update();
  }).observe(rail, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  update();
}

function initMore(list: HTMLElement) {
  const keep = Number(list.dataset.more);
  const extra = [...list.children].slice(keep);
  if (!extra.length) return;
  extra.forEach((li) => li.setAttribute('data-extra', ''));
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-sm more-btn';
  const set = (open: boolean) => {
    list.classList.toggle('is-clipped', !open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Show less' : `Show all ${list.children.length} ${list.dataset.moreLabel ?? ''}`.trim();
  };
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    set(open);
    if (!open) btn.scrollIntoView({ block: 'center' });
  });
  set(false);
  list.after(btn);
}

export function initPhone() {
  document.querySelectorAll<HTMLElement>('[data-rail]').forEach(initRail);
  document.querySelectorAll<HTMLElement>('[data-more]').forEach(initMore);
}
