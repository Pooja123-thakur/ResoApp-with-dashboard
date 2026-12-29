/* After the order, on the guest's tracking page (order-flow.html?view=track):
   - cancel while the restaurant hasn't accepted yet, with the full amount back;
   - "I'm here" at the curb reaches the runner (order-flow.js shows the check-in; this sends it on);
   - once the food is collected or delivered: rate it, report a problem (missing, wrong, cold, late), and order it again.
   Everything goes to the restaurant through PalaceGuestUpdates (palace-guest-updates.js), and what the restaurant does
   (a refund, a resolved case) shows here. order-flow.js is left alone: this panel sits under its status card. */
(() => {
  const U = globalThis.PalaceGuestUpdates, main = document.getElementById('main');
  if (!U || !main) return;
  const LAYOUT = 'palace-order-layout';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = cents => '$' + (Number(cents || 0) / 100).toFixed(2);
  const layout = () => { try { return JSON.parse(localStorage.getItem(LAYOUT) || '{}'); } catch { return {}; } };
  const phone = () => window.Restaurant?.branch?.phoneLabel || '(718) 846-1800';
  const ui = {}; // what is open on the panel: cancel, stars, tags, issue

  // The order on screen: its number leads the status card
  function current() {
    const kicker = main.querySelector('.status-hero .kicker');
    if (!kicker) return null;
    const id = kicker.textContent.split('·')[0].trim();
    return (layout().orders || []).find(order => order.id === id) || null;
  }
  const total = order => order.cost?.total ?? (order.lines || []).reduce((sum, line) => sum + line.unit * line.quantity, 0);
  const GOOD = ['Tasty', 'Hot and fresh', 'On time', 'Well packed', 'Generous portions'], BAD = ['Cold', 'Late', 'Missing item', 'Too spicy', 'Not spicy enough', 'Spilled'];

  function cancelPart(order) {
    const sent = U.sent(order.id).cancel, result = U.result(order.id).cancel, live = U.boardOrder(order.id);
    if (order.status === 'cancelled' || live?.status === 'cancelled') return `<p class="notice good ac-note"><strong>Order cancelled.</strong> ${live?.payment === 'Not charged' || order.payAtCounter ? 'Nothing was charged.' : `The full ${money(total(order))} goes back to your card in 5–10 business days.`} <small>In this preview nothing is charged.</small></p>`;
    if (sent && result === 'too-late') return `<p class="notice warn ac-note"><strong>The kitchen had already started</strong>, so the order can’t be cancelled online. Please call ${esc(phone())} and we’ll sort it out.</p>`;
    if (sent) return `<p class="notice ac-note"><strong>Cancellation sent.</strong> If the restaurant hasn’t accepted the order yet, it’s cancelled and you get the full ${money(total(order))} back. This page updates when they see it.</p>`;
    if (order.status !== 'received') return '';
    return `<section class="panel ac-card"><div><h2 class="sec">Changed your mind?</h2><p class="muted">You can cancel until the restaurant accepts the order, and get the full ${money(total(order))} back.</p></div>
      ${ui.cancel ? `<div class="row"><button type="button" class="btn primary" data-ac="cancel">Yes, cancel my order</button><button type="button" class="btn" data-ac="cancel-no">Keep my order</button></div>`
        : `<button type="button" class="btn" data-ac="cancel-ask">Cancel order</button>`}</section>`;
  }
  function ratePart(order) {
    const rated = U.sent(order.id).rating;
    if (rated) return `<section class="panel ac-card ac-done"><h2 class="sec">Thanks for rating</h2><p><span class="ac-stars-show" aria-label="${rated.stars} out of 5 stars">${'★'.repeat(rated.stars)}${'☆'.repeat(5 - rated.stars)}</span>${rated.tags.length ? ' · ' + esc(rated.tags.join(', ')) : ''}</p>${rated.note ? `<p class="muted">“${esc(rated.note)}”</p>` : ''}</section>`;
    const stars = ui.stars || 0, tags = stars ? (stars >= 4 ? GOOD : BAD) : [];
    return `<form class="panel ac-card" id="acRate"><div><h2 class="sec">How was your order?</h2><p class="muted">The kitchen reads every rating.</p></div>
      <div class="ac-stars" role="radiogroup" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${n === stars}" aria-label="${n} star${n > 1 ? 's' : ''}" data-ac="star" data-n="${n}" class="${n <= stars ? 'on' : ''}">★</button>`).join('')}<span class="muted">${['', 'Poor', 'Not great', 'Okay', 'Good', 'Excellent'][stars]}</span></div>
      ${stars ? `<div class="ac-tags" role="group" aria-label="What stood out">${tags.map(tag => `<label class="ac-tag"><input type="checkbox" name="tag" value="${esc(tag)}"><span>${esc(tag)}</span></label>`).join('')}</div>
        <label class="field">Anything else? (optional)<textarea name="note" rows="2" maxlength="400" placeholder="${stars >= 4 ? 'What did you love?' : 'What should we fix?'}"></textarea></label>
        <div class="row"><button type="submit" class="btn brass">Send rating</button></div>` : ''}</form>`;
  }
  function issuePart(order) {
    const sent = U.sent(order.id).issue, live = U.boardOrder(order.id);
    if (sent) {
      const refunded = live && (live.payment === 'Refunded' || live.refundAmount != null && live.payment !== 'Refund pending');
      const word = U.ISSUES[sent.kind].toLowerCase();
      return `<section class="panel ac-card ac-done"><h2 class="sec">Your report</h2>
        ${refunded ? `<p class="notice good"><strong>Refunded ${money(live.refundAmount ?? total(order))}.</strong> It reaches your card in 5–10 business days. Sorry about the ${esc(word)}.</p>`
          : live?.payment === 'Refund pending' ? `<p class="notice"><strong>Refund approved</strong> and on its way.</p>`
          : live?.exceptionResolvedAt != null && live?.guestIssue ? `<p class="notice good"><strong>Resolved by the restaurant.</strong> ${sent.want === 'credit' ? 'Your credit is on your account for the next order.' : 'Thank you for telling us.'}</p>`
          : `<p class="notice"><strong>Sent: ${esc(U.ISSUES[sent.kind])}</strong>${sent.items.length ? ' · ' + esc(sent.items.join(', ')) : ''}. The manager replies within 24 hours, usually much sooner.</p>`}</section>`;
    }
    if (!ui.issue) return `<section class="panel ac-card"><div><h2 class="sec">Something wrong with the order?</h2><p class="muted">Tell us what happened and we’ll put it right.</p></div><button type="button" class="btn" data-ac="issue-open">Report a problem</button></section>`;
    return `<form class="panel ac-card" id="acIssue"><h2 class="sec">Report a problem</h2>
      <fieldset class="ac-set"><legend>What went wrong?</legend>${Object.entries(U.ISSUES).map(([id, name], i) => `<label class="ac-opt"><input type="radio" name="kind" value="${id}"${i === 0 ? ' checked' : ''}><span>${esc(name)}</span></label>`).join('')}</fieldset>
      <fieldset class="ac-set"><legend>Which items? (optional)</legend>${(order.lines || []).map(line => `<label class="ac-opt"><input type="checkbox" name="item" value="${esc(line.name)}"><span>${esc(line.name)} × ${line.quantity}</span></label>`).join('')}</fieldset>
      <fieldset class="ac-set"><legend>What would help?</legend>${Object.entries(U.WANTS).map(([id, name], i) => `<label class="ac-opt"><input type="radio" name="want" value="${id}"${i === 0 ? ' checked' : ''}><span>${esc(name)}</span></label>`).join('')}</fieldset>
      <label class="field">Tell us more (optional)<textarea name="note" rows="2" maxlength="400"></textarea></label>
      <div class="row"><button type="submit" class="btn brass">Send to the restaurant</button><button type="button" class="btn" data-ac="issue-close">Cancel</button></div></form>`;
  }
  function againPart(order) {
    const web = (order.lines || []).some(line => line.dishId) && window.Restaurant?.add;
    return `<section class="panel ac-card ac-again"><div><h2 class="sec">Loved it?</h2><p class="muted">${web ? 'Put the same dishes in your bag in one tap.' : 'Keep the receipt for your records.'}</p></div>
      <div class="row">${web ? '<button type="button" class="btn brass" data-ac="again">Order this again</button>' : ''}<button type="button" class="btn" data-print>Print receipt</button></div></section>`;
  }
  function html(order) {
    const done = ['collected', 'delivered'].includes(order.status);
    return cancelPart(order) + (done ? `<div class="ac-grid">${ratePart(order)}${issuePart(order)}${againPart(order)}</div>` : '');
  }
  function mount(force = false) {
    const hero = main.querySelector('.status-hero');
    if (!hero) return;
    const order = current();
    if (!order) return;
    let box = main.querySelector('#aftercare');
    if (!box) { hero.insertAdjacentHTML('afterend', '<div id="aftercare" class="ac"></div>'); box = main.querySelector('#aftercare'); force = true; }
    if (force || box.dataset.order !== order.id) { box.dataset.order = order.id; box.innerHTML = html(order); }
  }
  new MutationObserver(() => { if (!main.querySelector('#aftercare') && main.querySelector('.status-hero')) mount(true); }).observe(main, { childList: true });
  mount(true);
  // The restaurant acted in another tab: show the refund or the resolved case
  addEventListener('storage', event => { if (['palace-owner-review-session', U.RESULTS].includes(event.key)) mount(true); });

  main.addEventListener('click', event => {
    const button = event.target.closest('#aftercare [data-ac]');
    if (!button) return;
    const order = current(), act = button.dataset.ac;
    if (!order) return;
    if (act === 'cancel-ask') ui.cancel = true;
    if (act === 'cancel-no') ui.cancel = false;
    if (act === 'cancel') { U.send(order.id, 'cancel'); ui.cancel = false; }
    if (act === 'star') ui.stars = Number(button.dataset.n);
    if (act === 'issue-open') ui.issue = true;
    if (act === 'issue-close') ui.issue = false;
    if (act === 'again') {
      let added = 0;
      for (const line of order.lines || []) if (line.dishId) { try { if (window.Restaurant.add(line.dishId, line.quantity) !== false) added++; } catch { /* A dish no longer on the menu is skipped. */ } }
      if (added) { location.href = 'final-pages.html?view=bag'; return; }
      button.textContent = 'These dishes aren’t on today’s menu';
      return;
    }
    mount(true);
    main.querySelector(act === 'star' ? '#acRate textarea, #acRate [data-ac="star"].on' : act === 'issue-open' ? '#acIssue input' : '#aftercare .btn, #aftercare .notice')?.focus?.({ preventScroll: true });
  });
  // Sent before order-flow.js sees the submit; its own forms carry on as before
  main.addEventListener('submit', event => {
    const form = event.target, order = current();
    if (form.id === 'arriveForm' && order) { U.send(order.id, 'arrive', { spot: form.elements.spot?.value }); return; }
    if (!['acRate', 'acIssue'].includes(form.id) || !order) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const data = new FormData(form);
    if (form.id === 'acRate') {
      U.send(order.id, 'rating', { stars: ui.stars, tags: data.getAll('tag'), note: data.get('note') });
      if (ui.stars <= 3 && !U.sent(order.id).issue) ui.issue = true; // a low rating is offered the report straight away
    } else { U.send(order.id, 'issue', { kind: data.get('kind'), items: data.getAll('item'), want: data.get('want'), note: data.get('note') }); ui.issue = false; }
    mount(true);
    main.querySelector('#aftercare .ac-done, #acIssue')?.scrollIntoView?.({ block: 'nearest' });
  }, true);
})();
