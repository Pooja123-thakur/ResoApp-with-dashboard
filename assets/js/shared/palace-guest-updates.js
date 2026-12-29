/* What a guest does after ordering, carried to the restaurant: "I'm here" at the curb, cancelling before the restaurant
   accepts, reporting a problem with the food, and rating the order.

   The guest's page (order-aftercare.js on order-flow.html) adds each update to 'palace-guest-updates'. The dashboard
   applies them to the restaurant's order board (restaurant-review.js keeps it under 'palace-owner-review-session') when
   it opens and whenever a new update arrives, then reloads the live orders so the runner, the manager and Issues & refunds
   see them. What happened (cancelled, too late to cancel) is written to 'palace-guest-update-results' for the guest's page.
   A server replaces both keys later; the shapes stay the same. */
globalThis.PalaceGuestUpdates = (() => {
  const KEY = 'palace-guest-updates', RESULTS = 'palace-guest-update-results', SENT = 'palace-guest-sent', BOARD = 'palace-owner-review-session';
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* This visit only. */ } };
  const clip = (value, n) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
  const TYPES = ['arrive', 'cancel', 'issue', 'rating'];
  const ISSUES = { missing: 'Missing item', wrong: 'Wrong item', cold: 'Cold or spilled', late: 'Late', other: 'Something else' };
  const WANTS = { refund: 'Refund for those items', credit: 'Credit toward the next order', none: 'Just letting the restaurant know' };

  /* ---------- the guest's side ---------- */
  function send(id, type, data = {}) {
    if (!/^(?:RH|WEB|SHIFT)-\d{3,6}$/.test(String(id)) || !TYPES.includes(type)) return null;
    const update = { id, type, at: Date.now(), key: type + ':' + id + (type === 'issue' ? ':' + Date.now().toString(36) : ''), ...clean(type, data) };
    const queue = read(KEY, []).filter(item => type === 'issue' || item.key !== update.key);
    write(KEY, [...queue, update].slice(-50));
    const sent = read(SENT, {});
    (sent[id] ||= {})[type] = update;
    write(SENT, sent);
    return update;
  }
  function clean(type, data) {
    if (type === 'arrive') return { spot: clip(data.spot, 12) };
    if (type === 'cancel') return { reason: clip(data.reason, 120) };
    if (type === 'issue') return { kind: ISSUES[data.kind] ? data.kind : 'other', items: (data.items || []).map(item => clip(item, 80)).slice(0, 20), want: WANTS[data.want] ? data.want : 'none', note: clip(data.note, 400) };
    if (type === 'rating') return { stars: Math.max(1, Math.min(5, Math.round(Number(data.stars)) || 5)), tags: (data.tags || []).map(tag => clip(tag, 30)).slice(0, 8), note: clip(data.note, 400) };
    return {};
  }
  const sent = id => read(SENT, {})[id] || {};
  const result = id => read(RESULTS, {})[id] || {};
  // The restaurant's copy of an order, for the guest's page to show what came of a report
  const boardOrder = id => (read(BOARD, null)?.checkout?.orders || []).find(order => order.id === id) || null;

  /* ---------- the restaurant's side ---------- */
  function applyOne(checkout, update, results) {
    const order = (checkout.orders || []).find(item => item.id === update.id);
    if (!order) return false;
    const now = Number(checkout.now) || 0, feed = checkout.feed ||= [], seen = (order.guestUpdates ||= []);
    if (seen.includes(update.key)) return true; // already applied
    const note = (title, detail) => feed.unshift({ audience: 'Staff', title, detail: order.id + ' · ' + order.name + (detail ? ' · ' + detail : ''), at: now, orderId: order.id });
    const done = ['collected', 'delivered', 'cancelled'].includes(order.status);
    if (update.type === 'arrive') {
      if (order.method !== 'curbside' || order.arrivedAt != null || done) { seen.push(update.key); return true; }
      order.arrivedAt = now;
      order.spot = update.spot || order.spot || '';
      if (order.status === 'ready') order.status = 'arrived';
      note('Guest is here · curbside', [order.spot && 'Spot ' + order.spot, [order.vehicle?.color, order.vehicle?.make, order.vehicle?.model].filter(Boolean).join(' ')].filter(Boolean).join(' · ') + (order.readyAt == null ? ' · food not ready yet' : ''));
    }
    if (update.type === 'cancel') {
      if (order.status === 'received') {
        order.status = 'cancelled';
        order.cancelledAt = now;
        order.payment = order.payment === 'Pay at pickup' ? 'Not charged' : 'Refunded';
        order.refundAmount = order.payment === 'Refunded' ? order.cost?.total ?? null : null;
        order.delay = 'Cancelled by the guest before the restaurant accepted' + (update.reason ? ': ' + update.reason : '.');
        order.exceptionResolvedAt = now;
        note('Guest cancelled before acceptance', order.payment === 'Refunded' ? 'refunded in full' : 'not charged');
        results[order.id] = { ...(results[order.id] || {}), cancel: 'done' };
      } else results[order.id] = { ...(results[order.id] || {}), cancel: 'too-late', status: order.status };
    }
    if (update.type === 'issue') {
      order.exceptionType = 'Guest report · ' + ISSUES[update.kind];
      order.delay = [ISSUES[update.kind] + (update.items.length ? ': ' + update.items.join(', ') : ''), 'Guest asks for: ' + WANTS[update.want].toLowerCase(), update.note && '“' + update.note + '”'].filter(Boolean).join('. ');
      order.exceptionResolvedAt = null;
      order.guestIssue = { kind: update.kind, items: update.items, want: update.want, note: update.note, at: update.at };
      note('Guest reported a problem', ISSUES[update.kind] + ' · wants ' + WANTS[update.want].toLowerCase());
    }
    if (update.type === 'rating') {
      order.rating = { stars: update.stars, tags: update.tags, note: update.note, at: update.at };
      note((update.stars <= 3 ? 'Low rating · ' : 'Rating · ') + '★'.repeat(update.stars) + '☆'.repeat(5 - update.stars), update.tags.join(', ') + (update.note ? ' · “' + update.note + '”' : ''));
    }
    seen.push(update.key);
    return true;
  }
  // Applies waiting updates to the order board. Returns how many it applied; those for orders the board doesn't have yet wait (a day at most).
  function apply() {
    const queue = read(KEY, []);
    if (!Array.isArray(queue) || !queue.length) return 0;
    const saved = read(BOARD, null);
    if (!saved?.checkout) return 0;
    const results = read(RESULTS, {}), waiting = [];
    let applied = 0;
    for (const update of queue) {
      if (applyOne(saved.checkout, update, results)) applied++;
      else if (Date.now() - update.at < 86400000) waiting.push(update);
    }
    write(BOARD, saved);
    write(RESULTS, results);
    write(KEY, waiting);
    return applied;
  }
  // Every rating guests left on orders, newest first, for Reviews & complaints
  const ratings = () => (read(BOARD, null)?.checkout?.orders || []).filter(order => order.rating).map(order => ({ id: order.id, name: order.name, method: order.method, total: order.cost?.total, ...order.rating })).sort((a, b) => b.at - a.at);

  // On the dashboard: apply at once, and again when a guest sends something from another tab, then reload the live orders
  if (globalThis.document?.querySelector('script[src*="owner-dashboard.js"]')) {
    const refresh = () => {
      const frame = document.querySelector('iframe[src*="restaurant-ordering-mockups"]');
      if (frame) { const url = new URL(frame.src, location.href); url.searchParams.set('resume', '1'); frame.src = url.href; }
      document.dispatchEvent(new CustomEvent('palace:guest-updates'));
    };
    const run = () => { if (apply()) refresh(); };
    apply(); // before owner-dashboard.js reads the board (load this file before it, both deferred)
    globalThis.addEventListener?.('storage', event => { if (event.key === KEY && event.newValue) setTimeout(run, 50); });
  }
  return { KEY, RESULTS, ISSUES, WANTS, send, sent, result, boardOrder, apply, ratings };
})();
