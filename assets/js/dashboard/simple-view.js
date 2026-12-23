/* Simple view for every dashboard screen: the main numbers and search first, the rest one tap away.
   - A row of number tiles shows its first four; "+N more" shows the others.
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

  function trimTiles(row, list) {
    row.dataset.simple = '1';
    const tiles = [...row.children].filter(child => child.classList.contains('os-kpi'));
    if (tiles.length <= SHOW) return;
    const id = keyFor(row, 'tiles', list);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'os-more-numbers';
    const set = open => {
      row.classList.toggle('is-open', open);
      toggle.textContent = open ? 'Show fewer' : `+${tiles.length - SHOW} more`;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Show fewer numbers' : `Show ${tiles.length - SHOW} more numbers`);
    };
    toggle.addEventListener('click', () => {
      const open = !row.classList.contains('is-open');
      if (open) opened.add(id); else opened.delete(id);
      set(open);
    });
    row.classList.add('is-trim');
    row.append(toggle);
    set(opened.has(id));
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
    rows.filter(row => !row.dataset.simple).forEach(row => trimTiles(row, rows));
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
