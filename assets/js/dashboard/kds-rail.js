/* Kitchen order view: moves the slideshow of orders (os-operations.js draws it).
   Arrows and ← → keys page through the orders, dots jump to one, and Slideshow moves on by itself
   for a wall screen. The board redraws on every change, so the place in the rail is kept across redraws. */
(() => {
  const memory = window.__osRail ||= { key: '', left: 0, play: false };
  const SLIDESHOW_MS = 6000;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let rail = null, frame = 0, held = false, touched = 0;
  const PAUSE_AFTER_TOUCH_MS = 12000;

  const slidesOf = r => [...r.querySelectorAll('.os-slide')];
  const gap = r => parseFloat(getComputedStyle(r).columnGap) || 0;
  const stride = r => { const first = r.querySelector('.os-slide'); return first ? first.getBoundingClientRect().width + gap(r) : r.clientWidth; };
  const perView = r => Math.max(1, Math.floor((r.clientWidth + gap(r) + 2) / stride(r)));
  const firstShown = r => Math.round(r.scrollLeft / stride(r));
  const atEnd = r => r.scrollLeft + r.clientWidth >= r.scrollWidth - 4;
  const move = (r, left) => r.scrollTo({ left, behavior: calm.matches ? 'auto' : 'smooth' });

  function update() {
    frame = 0;
    if (!rail?.isConnected) return;
    const total = slidesOf(rail).length, from = firstShown(rail), to = Math.min(total, from + perView(rail));
    const board = rail.closest('.os-flow-board');
    const count = board?.querySelector('.os-rail-count');
    if (count) count.textContent = !total ? '' : to - from > 1 ? `${from + 1}–${to} of ${total}` : `${from + 1} of ${total}`;
    board?.querySelector('[data-rail="prev"]')?.toggleAttribute('disabled', rail.scrollLeft <= 2);
    board?.querySelector('[data-rail="next"]')?.toggleAttribute('disabled', atEnd(rail));
    board?.querySelectorAll('[data-rail-go]').forEach((dot, i) => dot.toggleAttribute('aria-current', i >= from && i < to));
    const play = board?.querySelector('[data-rail="play"]');
    if (play) {
      play.setAttribute('aria-pressed', String(memory.play));
      play.querySelector('span').textContent = memory.play ? 'Pause' : 'Slideshow';
      play.disabled = total <= perView(rail);
    }
  }
  const later = () => { if (!frame) frame = requestAnimationFrame(update); };

  function attach(next) {
    rail = next;
    if (!rail) return;
    const key = rail.dataset.railKey || '';
    // A new filter or branch starts at the first order; a redraw of the same view stays where it was.
    if (key !== memory.key) { memory.key = key; memory.left = 0; }
    rail.scrollLeft = memory.left;
    // A redraw under a resting pointer never sends pointerleave, so read the hover state afresh.
    held = rail.matches(':hover');
    rail.addEventListener('scroll', () => { memory.left = rail.scrollLeft; later(); }, { passive: true });
    rail.addEventListener('pointerenter', () => { held = true; });
    rail.addEventListener('pointerleave', () => { held = false; });
    ['pointerdown', 'keydown', 'focusin'].forEach(type => rail.addEventListener(type, () => { touched = Date.now(); }));
    rail.addEventListener('keydown', event => {
      if (event.target !== rail || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      page(event.key === 'ArrowRight' ? 1 : -1);
    });
    update();
  }

  function page(direction) {
    if (!rail) return;
    move(rail, Math.max(0, (firstShown(rail) + direction * perView(rail)) * stride(rail)));
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('[data-rail],[data-rail-go]');
    if (!control || !rail) return;
    if (control.dataset.railGo != null) {
      const index = Number(control.dataset.railGo);
      // Bring the chosen order into view without scrolling past the end.
      move(rail, Math.min(index * stride(rail), rail.scrollWidth - rail.clientWidth));
      return;
    }
    const what = control.dataset.rail;
    if (what === 'prev' || what === 'next') page(what === 'next' ? 1 : -1);
    if (what === 'play') { memory.play = !memory.play; update(); }
  });

  // Slideshow: one order at a time, back to the first after the last. It waits while someone points at
  // or has just worked in the slides (or has an order open), so it never moves a ticket out from under them.
  setInterval(() => {
    if (!memory.play || !rail?.isConnected || document.hidden || held) return;
    if (Date.now() - touched < PAUSE_AFTER_TOUCH_MS) return;
    if (document.getElementById('dashboard-order') || document.querySelector('dialog[open]')) return;
    if (slidesOf(rail).length <= perView(rail)) return;
    move(rail, atEnd(rail) ? 0 : (firstShown(rail) + 1) * stride(rail));
  }, SLIDESHOW_MS);

  new MutationObserver(() => {
    const found = document.querySelector('.os-rail');
    if (found !== rail) attach(found);
  }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', later);
})();
