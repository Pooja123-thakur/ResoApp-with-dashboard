/* Event prices as the restaurant sets them: halls, banquet packages, catering, décor, the bar and extras.

   restaurant-event-catalog.js holds the starting price list. The team changes prices, adds or hides items and sets
   how much the kitchen and the décor team can take on each day in the dashboard (Events → Packages & pricing).
   Those changes are kept here under 'palace-event-pricing' and laid over the catalog as soon as this file loads, so
   the website, the celebration planner, My Palace and the dashboard all show the same prices.
   Load it straight after restaurant-event-catalog.js and before anything that reads the catalog.

   A price the team sets counts as the restaurant's own, so it no longer shows as a sample.
   Amounts are in cents, as in the catalog. Everything stays in this browser's storage until a server keeps it. */
globalThis.PalacePricing = (() => {
  const KEY = 'palace-event-pricing';
  const C = () => globalThis.RestaurantEventCatalog;
  const store = globalThis.localStorage;
  const CAPACITY = { cateringGuests: 600, cateringOrders: 5, decorSetups: 2 }; // sample limits per day until the team sets them
  const RATES = { weekend: 0, midday: 0, peak: 0, peakMonths: [] };           // hall rate rules, off until the team turns them on
  const read = () => { try { return JSON.parse(store?.getItem(KEY) || 'null') || {}; } catch { return {}; } };
  const write = data => { try { store?.setItem(KEY, JSON.stringify(data)); } catch { /* Kept for this page only. */ } };
  const copy = value => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
  let base = null; // the catalog as it shipped, before any of the team's changes

  /* ---------- every price the team can change, by one key: kind:id:field ---------- */
  // Tuples in the catalog: décor pieces are [id, name, price, type, deposit]; extras are [id, name, price, unit, where, per].
  const groupItem = (groups, id) => { for (const group of groups || []) { const item = group.items.find(row => row[0] === id); if (item) return item; } return null; };
  const packageOf = (c, id) => { for (const set of c.packageSets || []) { const item = set.items.find(row => row.id === id); if (item) return item; } return null; };
  function slot(c, key) {
    const [kind, id, field] = key.split(':');
    const byId = list => (list || []).find(row => row.id === id);
    switch (kind) {
      case 'hall': return { obj: byId(c.halls), field: 'rental' };
      case 'menu': return { obj: byId(c.menus), field: 'price' };
      case 'feast': return { obj: byId(c.feasts), field: 'price' };
      case 'look': return { obj: byId(c.decor), field: 'price' };
      case 'bar': return { obj: byId(c.bars), field: 'rate' };
      case 'pkg': return { obj: packageOf(c, id), field: field || 'price' };
      case 'offer': return { obj: byId(c.offers), field };
      case 'tray': return { obj: c.trayPrices?.[id], field: Number(field) };
      case 'piece': return { obj: groupItem(c.decorGroups, id), field: field === 'deposit' ? 4 : 2 };
      case 'extra': return { obj: groupItem(c.extras, id), field: 2 };
      case 'delivery': return { obj: c.delivery?.[Number(id)], field: 'price' };
      case 'outside': return { obj: c.outsideFee?.[Number(id)], field: 1 };
      case 'pay': return { obj: c.payment, field: id };
      case 'privilege': return { obj: c.privilege, field: 'price' };
      default: return { obj: null };
    }
  }
  const get = (c, key) => { const { obj, field } = slot(c, key); return obj ? obj[field] : undefined; };
  function set(c, key, value) {
    const { obj, field } = slot(c, key);
    if (!obj) return false;
    obj[field] = value;
    if (!Array.isArray(obj) && typeof obj === 'object' && 'name' in obj) Object.assign(obj, { published: true, setBy: 'restaurant' });
    return true;
  }

  /* ---------- items the team adds or hides ---------- */
  const LISTS = { package: 'packageSets', feast: 'feasts', look: 'decor', menu: 'menus', piece: 'decorGroups', extra: 'extras', bar: 'bars' };
  function addTo(c, entry) {
    const { kind, group, item } = entry;
    if (kind === 'package') { const set = c.packageSets.find(row => row.id === group) || c.packageSets[0]; if (!set.items.some(row => row.id === item.id)) set.items.push({ image: set.items[0]?.image || '', ...item }); return; }
    if (kind === 'piece' || kind === 'extra') { const groups = c[LISTS[kind]], into = groups.find(row => row.name === group) || groups[0]; if (!into.items.some(row => row[0] === item[0])) into.items.push(item); return; }
    const list = c[LISTS[kind]];
    if (list && !list.some(row => row.id === item.id)) list.push(item);
  }
  // The key that hides a whole item
  const itemKey = (kind, id) => ({ package: 'pkg', feast: 'feast', look: 'look', menu: 'menu', piece: 'piece', extra: 'extra', bar: 'bar' })[kind] + ':' + id;
  function dropHidden(c, hidden) {
    const off = key => hidden[key];
    for (const set of c.packageSets || []) set.items = set.items.filter(row => !off('pkg:' + row.id));
    for (const [kind, list] of [['feast', 'feasts'], ['look', 'decor'], ['menu', 'menus'], ['bar', 'bars']]) if (Array.isArray(c[list])) c[list] = c[list].filter(row => !off(kind + ':' + row.id));
    for (const group of c.decorGroups || []) group.items = group.items.filter(row => !off('piece:' + row[0]));
    for (const group of c.extras || []) group.items = group.items.filter(row => !off('extra:' + row[0]));
  }

  // The catalog with the team's changes. keepHidden leaves hidden items in, for the dashboard to show and bring back.
  function compose(data = read(), { keepHidden = false } = {}) {
    if (!base) return C();
    const c = copy(base);
    for (const entry of data.added || []) addTo(c, entry);
    for (const [key, value] of Object.entries(data.prices || {})) set(c, key, value);
    if (!keepHidden) dropHidden(c, data.hidden || {});
    return c;
  }
  // Lays the changes over the global catalog in place, so code that already holds it sees them too
  function apply() {
    const catalog = C();
    if (!catalog) return null;
    base ||= copy(catalog);
    const next = compose(read());
    for (const key of Object.keys(catalog)) if (!(key in next)) delete catalog[key];
    Object.assign(catalog, next);
    return catalog;
  }

  /* ---------- changes ---------- */
  const isNumber = value => Number.isFinite(value) && value >= 0 && value <= 100000000;
  // prices: { key: cents }. Returns the keys that changed.
  function setPrices(prices, by = 'Restaurant team') {
    const data = read(), current = compose(data, { keepHidden: true }), changed = [];
    data.prices ||= {}; data.log ||= [];
    for (const [key, raw] of Object.entries(prices)) {
      const value = Math.round(Number(raw));
      const was = get(current, key);
      if (!isNumber(value) || was === undefined || value === was) continue;
      data.prices[key] = value;
      data.log.unshift({ at: new Date().toISOString(), by, key, name: label(current, key), from: was, to: value });
      changed.push(key);
    }
    data.log = data.log.slice(0, 200);
    if (changed.length) { write(data); apply(); }
    return changed;
  }
  function add(kind, group, item, by = 'Restaurant team') {
    const data = read();
    const id = 'custom-' + Date.now().toString(36);
    const entry = { kind, group, item: Array.isArray(item) ? [id, ...item.slice(1)] : { ...item, id, published: true, custom: true, setBy: 'restaurant' } };
    (data.added ||= []).push(entry);
    (data.log ||= []).unshift({ at: new Date().toISOString(), by, key: itemKey(kind, id), name: Array.isArray(item) ? item[1] : item.name, added: true, to: Array.isArray(item) ? item[2] : item.price ?? item.rate });
    write(data); apply();
    return id;
  }
  function remove(kind, id, by = 'Restaurant team') {
    const data = read(), entry = (data.added || []).find(row => (Array.isArray(row.item) ? row.item[0] : row.item.id) === id);
    if (!entry) return false;
    data.added = data.added.filter(row => row !== entry);
    data.log ||= []; data.log.unshift({ at: new Date().toISOString(), by, key: itemKey(kind, id), name: Array.isArray(entry.item) ? entry.item[1] : entry.item.name, removed: true });
    write(data); apply();
    return true;
  }
  function hide(kind, id, hidden, by = 'Restaurant team') {
    const data = read(), key = itemKey(kind, id), current = compose(data, { keepHidden: true });
    data.hidden ||= {};
    if (hidden) data.hidden[key] = true; else delete data.hidden[key];
    (data.log ||= []).unshift({ at: new Date().toISOString(), by, key, name: label(current, key), hidden: Boolean(hidden) });
    write(data); apply();
  }
  function setRules(part, values, by = 'Restaurant team') {
    const data = read();
    data[part] = { ...(part === 'rates' ? RATES : CAPACITY), ...(data[part] || {}), ...values };
    (data.log ||= []).unshift({ at: new Date().toISOString(), by, key: part, name: part === 'rates' ? 'Hall rate rules' : 'Daily capacity', rule: true });
    write(data);
  }
  function reset(by = 'Restaurant team') { write({ log: [{ at: new Date().toISOString(), by, key: 'all', name: 'Every price back to the original list', reset: true }, ...(read().log || [])].slice(0, 200) }); apply(); }

  /* ---------- reading ---------- */
  function label(c, key) {
    const [kind, id, field] = key.split(':'), { obj } = slot(c, key);
    if (!obj) return key;
    const extra = { perGuest: ' · each extra guest', deposit: ' · deposit', percent: ' · percent off', amount: ' · amount off', cap: ' · most off', minimum: ' · minimum spend' }[field] || '';
    if (kind === 'tray') return id[0].toUpperCase() + id.slice(1) + ' · ' + (field === '0' ? 'half pan' : 'full pan');
    if (kind === 'piece' || kind === 'extra') return obj[1] + (field === 'deposit' ? ' · refundable deposit' : '');
    if (kind === 'delivery') return 'Delivery · ' + obj.name;
    if (kind === 'outside') return 'Outside food · up to ' + obj[0] + ' guests';
    if (kind === 'pay') return { hallPercent: 'Hall deposit (percent)', security: 'Security deposit', balanceDays: 'Balance due (days before)', refundDays: 'Free cancellation (days before)', refundDaysNoHall: 'Free cancellation without a hall (days)' }[id] || id;
    return (obj.name || key) + extra;
  }
  const original = key => base ? get(base, key) : undefined;
  const changed = key => key in (read().prices || {});
  const hidden = (kind, id) => Boolean(read().hidden?.[itemKey(kind, id)]);
  const custom = (kind, id) => (read().added || []).some(row => row.kind === kind && (Array.isArray(row.item) ? row.item[0] : row.item.id) === id);
  const rates = () => ({ ...RATES, ...(read().rates || {}) });
  const capacity = () => ({ ...CAPACITY, ...(read().capacity || {}) });
  const log = () => read().log || [];

  // The hall's rental on a date and time of day, with the team's rate rules
  function hallRate(hallId, date, slotId) {
    const hall = C()?.halls?.find(row => row.id === hallId);
    if (!hall) return null;
    const rule = rates(), day = date ? new Date(date + 'T12:00:00Z').getUTCDay() : -1, month = date ? Number(date.slice(5, 7)) : 0, parts = [];
    let percent = 0;
    if (rule.weekend && [5, 6].includes(day) && slotId !== 'midday') { percent += rule.weekend; parts.push(`Friday or Saturday evening +${rule.weekend}%`); }
    if (rule.peak && rule.peakMonths?.includes(month)) { percent += rule.peak; parts.push(`busy season +${rule.peak}%`); }
    if (rule.midday && slotId === 'midday') { percent -= rule.midday; parts.push(`midday −${rule.midday}%`); }
    return { base: hall.rental, total: Math.round(hall.rental * (100 + percent) / 100), percent, parts };
  }
  // A starting quote from the price list for an event request
  function suggest(row) {
    const c = C();
    if (!c || !row) return null;
    const lines = [], guests = Number(row.guests) || 0;
    const pack = (c.packageSets || []).flatMap(set => set.items).find(item => item.name === row.package);
    if (pack) {
      lines.push([pack.name + ' · ' + pack.guests + ' guests', pack.price]);
      if (guests > pack.guests && pack.perGuest) lines.push([(guests - pack.guests) + ' more guests × ' + money(pack.perGuest), (guests - pack.guests) * pack.perGuest]);
    } else {
      if (row.hall) { const rate = hallRate(row.hall, row.date, row.slot); if (rate) lines.push(['Hall · ' + (c.halls.find(hall => hall.id === row.hall)?.name || '') + (rate.parts.length ? ' (' + rate.parts.join(', ') + ')' : ''), rate.total]); }
      if (['catering', 'banquet'].includes(row.service) && guests) { const menu = c.menus.find(item => item.popular) || c.menus[0]; lines.push([menu.name + ' menu · ' + Math.max(guests, c.menuMinimum || 0) + ' guests × ' + money(menu.price), Math.max(guests, c.menuMinimum || 0) * menu.price]); }
      if (row.service === 'decor') { const look = c.decor.find(item => item.popular) || c.decor[0]; lines.push([look.name + ' décor look', look.price]); }
    }
    if (!lines.length) return null;
    return { lines, total: lines.reduce((sum, [, cents]) => sum + cents, 0) };
  }
  const money = cents => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });

  // SAMPLE tray orders from online catering, the same every visit for a date: weekends are busier. A server replaces this.
  const steady = text => { let h = 2166136261; for (const char of text) { h ^= char.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
  function trayOrders(date) {
    const day = new Date(date + 'T12:00:00Z').getUTCDay(), weekend = [0, 5, 6].includes(day), n = Math.floor(steady(date + 'trays') * (weekend ? 4 : 2.4)) + (weekend ? 1 : 0);
    return { orders: n, guests: Array.from({ length: n }, (_, i) => 25 + Math.round(steady(date + i) * 70)).reduce((a, b) => a + b, 0) };
  }
  // How much of a day's catering or décor capacity is taken: catering by guests and orders, décor by setups
  function dayLoad(service, date, ignore = '') {
    const cap = capacity(), events = (globalThis.PalaceEvents?.all() || []).filter(row => row.id !== ignore && row.date === date && row.status !== 'Cancelled' && row.status !== 'Completed');
    if (service === 'catering') {
      const rows = events.filter(row => row.service === 'catering' || row.service === 'banquet' && row.food !== 'own');
      const trays = trayOrders(date);
      const guests = trays.guests + rows.reduce((sum, row) => sum + (Number(row.guests) || 0), 0), orders = trays.orders + events.filter(row => row.service === 'catering').length;
      const share = Math.max(guests / cap.cateringGuests, orders / cap.cateringOrders);
      return { guests, orders, trays: trays.orders, cap, share, state: share >= 1 ? 'full' : share >= .7 ? 'busy' : 'open', rows };
    }
    if (service === 'decor') {
      const rows = events.filter(row => row.service === 'decor' || /décor|decor/i.test(JSON.stringify(row.details || [])) || row.service === 'banquet' && /royal|maharaja|imperial/i.test(row.package || ''));
      const share = rows.length / cap.decorSetups;
      return { setups: rows.length, cap, share, state: share >= 1 ? 'full' : share >= .5 ? 'busy' : 'open', rows };
    }
    return null;
  }

  apply();
  if (globalThis.addEventListener) globalThis.addEventListener('storage', event => { if (event.key === KEY) apply(); });
  return { KEY, apply, compose, get, label, original, changed, hidden, custom, setPrices, add, remove, hide, setRules, reset, rates, capacity, log, hallRate, suggest, dayLoad, money };
})();
