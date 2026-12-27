/* Simple view for every dashboard screen: the main numbers and search first, the rest one tap away.
   - A row of more than four number tiles becomes a slider: four at a time, with arrows, dots, swipe and the arrow keys.
   - Two or more dropdown filters fold behind a "Filters" button (left open while a filter is in use).
   - A row of more than six tabs shows five (plus the one you are on); "More" shows the rest.
   - An open "More" menu closes when you click elsewhere.
   It works on each page's own markup after the page draws, so every workspace, the order board and the
   kitchen display behave the same way. What a person opened stays open when the page redraws. */
(() => {
  const SHOW = 4;
  const opened = new Set();
  const pageName = () => (document.querySelector('main h1:not([hidden]), #screen h1, h1')?.textContent || '').trim();
  const keyFor = (element, kind, list) => kind + '|' + location.search + '|' + pageName() + '|' + list.indexOf(element);

  /* Number tiles: four at a time on a slider. Swipe or scroll sideways, use the arrows, the dots or the ← → keys.
     It never moves on its own: numbers stay still while someone reads them. Where you slid to is kept when the page redraws. */
  const slidTo = new Map();
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ARROW = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function slideTiles(row, list) {
    row.dataset.simple = '1';
    const tiles = [...row.children].filter(child => child.classList.contains('os-kpi'));
    if (tiles.length <= SHOW) return;
    const id = keyFor(row, 'tiles', list);
    const frame = document.createElement('div');
    frame.className = 'os-metric-slider';
    row.before(frame);
    frame.append(row);
    row.classList.add('is-slide');
    row.tabIndex = 0;
    row.setAttribute('role', 'region');
    row.setAttribute('aria-roledescription', 'slider');
    row.setAttribute('aria-label', `Key numbers, ${tiles.length} in all. Use the arrow keys to see more.`);
    const prev = document.createElement('button'), next = document.createElement('button');
    prev.type = next.type = 'button';
    prev.className = 'os-metric-arrow is-prev'; next.className = 'os-metric-arrow is-next';
    prev.innerHTML = ARROW('m15 5-7 7 7 7'); next.innerHTML = ARROW('m9 5 7 7-7 7');
    prev.setAttribute('aria-label', 'Previous numbers'); next.setAttribute('aria-label', 'Next numbers');
    const foot = document.createElement('div');
    foot.className = 'os-metric-foot';
    foot.innerHTML = '<span class="os-metric-dots"></span><span class="os-metric-count" aria-live="polite"></span>';
    const dots = foot.firstChild, count = foot.lastChild;
    foot.prepend(prev);
    foot.append(next);
    frame.append(foot);
    const gap = () => parseFloat(getComputedStyle(row).columnGap) || 8;
    const stepPx = () => tiles[0].getBoundingClientRect().width + gap();
    const perView = () => Math.max(1, Math.round((row.clientWidth + gap()) / stepPx()));
    const firstShown = () => Math.round(row.scrollLeft / stepPx());
    const toTile = index => row.scrollTo({ left: Math.max(0, Math.min(index, tiles.length - perView())) * stepPx(), behavior: calm() ? 'auto' : 'smooth' });
    let shownPages = -1;
    function update() {
      const per = perView(), first = firstShown(), n = tiles.length, pages = Math.ceil(n / per), last = first + per >= n;
      const page = last ? pages - 1 : Math.round(first / per);
      frame.classList.toggle('is-static', per >= n);
      if (pages !== shownPages) {
        shownPages = pages;
        dots.innerHTML = Array.from({ length: pages }, (_, i) => `<button type="button" data-page="${i}" aria-label="Numbers ${i * per + 1} to ${Math.min(n, i * per + per)}"></button>`).join('');
      }
      [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === page)));
      prev.disabled = first <= 0;
      next.disabled = last;
      frame.classList.toggle('more-left', first > 0);
      frame.classList.toggle('more-right', !last);
      count.textContent = `${first + 1}–${Math.min(n, first + per)} of ${n}`;
      slidTo.set(id, first);
    }
    let frameId = 0;
    row.addEventListener('scroll', () => { cancelAnimationFrame(frameId); frameId = requestAnimationFrame(update); }, { passive: true });
    prev.addEventListener('click', () => toTile(firstShown() - perView()));
    next.addEventListener('click', () => toTile(firstShown() + perView()));
    dots.addEventListener('click', event => { const dot = event.target.closest('[data-page]'); if (dot) toTile(Number(dot.dataset.page) * perView()); });
    row.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const first = firstShown();
      toTile(event.key === 'Home' ? 0 : event.key === 'End' ? tiles.length : first + (event.key === 'ArrowRight' ? 1 : -1));
    });
    new ResizeObserver(() => { shownPages = -1; update(); }).observe(row);
    row.scrollLeft = (slidTo.get(id) || 0) * stepPx();
    update();
  }

  function foldFilters(bar, list) {
    bar.dataset.simple = '1';
    const fields = [...bar.children].filter(child => child.matches('label.field') && child.querySelector('select'));
    if (fields.length < 2) return;
    const id = keyFor(bar, 'filters', list);
    const inUse = fields.filter(field => field.querySelector('select').selectedIndex > 0).length;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'btn os-filter-toggle';
    const set = open => {
      bar.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = (open ? 'Hide filters' : 'Filters') + (inUse ? ` (${inUse})` : '');
    };
    toggle.addEventListener('click', () => {
      const open = !bar.classList.contains('is-open');
      if (open) opened.add(id); else opened.delete(id);
      set(open);
      if (open) fields[0].querySelector('select').focus();
    });
    const search = bar.querySelector(':scope > .os-search');
    if (search) search.after(toggle); else bar.prepend(toggle);
    bar.classList.add('is-trim');
    set(opened.has(id) || inUse > 0);
  }

  const TABS = 5;
  function trimTabs(bar, list) {
    bar.dataset.simple = '1';
    const items = [...bar.children].filter(child => child.matches('button, a'));
    if (items.length <= TABS + 1) return;
    const id = keyFor(bar, 'tabs', list);
    items.forEach((item, index) => { if (index >= TABS) item.classList.add('os-tab-extra'); });
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'os-tabs-more';
    const set = open => {
      bar.classList.toggle('is-open', open);
      toggle.textContent = open ? 'Less' : `More (${items.length - TABS})`;
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => {
      const open = !bar.classList.contains('is-open');
      if (open) opened.add(id); else opened.delete(id);
      set(open);
    });
    bar.classList.add('is-trim');
    bar.append(toggle);
    set(opened.has(id));
  }

  function apply() {
    const tabRows = [...document.querySelectorAll('.os-tabs')];
    tabRows.filter(bar => !bar.dataset.simple).forEach(bar => trimTabs(bar, tabRows));
    const rows = [...document.querySelectorAll('.os-metrics')];
    rows.filter(row => !row.dataset.simple).forEach(row => slideTiles(row, rows));
    const bars = [...document.querySelectorAll('.os-toolbar')];
    bars.filter(bar => !bar.dataset.simple).forEach(bar => foldFilters(bar, bars));
  }

  document.addEventListener('click', event => {
    document.querySelectorAll('details.os-more[open]').forEach(menu => { if (!menu.contains(event.target)) menu.open = false; });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = event.target.closest?.('details.os-more[open]');
    if (menu) { menu.open = false; menu.querySelector('summary')?.focus(); }
  });
  const start = () => { apply(); new MutationObserver(apply).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
