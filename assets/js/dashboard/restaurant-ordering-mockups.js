(() => {
  'use strict';

  const screen = document.querySelector('#screen');
  const modal = document.querySelector('#modal');
  const announcement = document.querySelector('#announcement');
  const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const methodNames = { pickup: 'Pickup', curbside: 'Curbside Pickup', delivery: 'Delivery' };
  const statuses = {
    received: 'Order received', confirmed: 'Order confirmed', preparing: 'Preparing your food',
    ready: 'Ready for pickup', arrived: 'Customer arrived', acknowledged: 'Arrival acknowledged',
    bringing: 'Bringing your order to your car', out: 'Out for delivery', delivered: 'Delivered',
    collected: 'Order collected', cancelled: 'Order cancelled'
  };
  const review = window.RestaurantReview;
  const entry = new URLSearchParams(location.search);
  const embedded = entry.get('embed') === 'owner' && window.parent !== window;
  const localFile = location.protocol === 'file:';
  const targetOrigin = localFile ? '*' : location.origin;
  if (embedded) document.body.classList.add('owner-embedded');
  const resumed = entry.get('resume') === '1' ? review.readOwnerSession() : null;
  const transfer = entry.get('bag') === '1' ? review.takeBag() : resumed?.bagTransfer || null;
  const websiteDishes = (transfer?.lines || []).map((line, index) => ({
    id: 'website-' + index, name: line.name, price: line.price, station: 'Kitchen',
    description: Array.isArray(line.options) && line.options.length ? line.options.join(', ') : 'From your website bag',
    photo: /^[a-z0-9/_-]+$/i.test(line.photo || '') ? line.photo : ''
  }));
  /* Dishes from guest checkout orders (any website menu item), kept with the queue session. */
  const checkoutDishes = (Array.isArray(resumed?.checkout?.extraDishes) ? resumed.checkout.extraDishes : [])
    .filter(dish => dish && /^web-[a-z0-9-]{1,80}$/.test(dish.id) && typeof dish.name === 'string' && Number.isInteger(dish.price))
    .map(dish => ({ ...dish, photo: /^[a-z0-9/_-]*$/i.test(dish.photo || '') ? dish.photo : '', extra: true }));
  const dishes = [...websiteDishes, ...review.demoDishes, ...checkoutDishes];
  const icons = {
    pickup: '<path d="M4 8h16l-1 13H5L4 8ZM8 8V6a4 4 0 0 1 8 0v2"/>',
    curbside: '<path d="m5 11 2-5h10l2 5m-15 0h16v6H4zm1 6v2m14-2v2M7 14h1m8 0h1"/>',
    delivery: '<path d="M2 6h12v11H2zm12 5h4l4 4v2h-8"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'
  };
  const field = (label, name, value = '', attrs = '') => `<label class="field">${label}<input name="${name}" value="${safe(value)}" ${attrs}></label>`;
  const button = (label, action, kind = '', value = '', disabled = false) => `<button class="btn ${kind}" type="button" data-action="${action}"${value ? ` data-value="${safe(value)}"` : ''}${disabled ? ' disabled' : ''}>${label}</button>`;
  const submit = label => `<button class="btn primary" type="submit">${label}</button>`;
  const chip = (label, kind = '') => `<span class="chip ${kind}">${safe(label)}</span>`;
  const header = (title, description = '', tag = '') => `<div class="heading">${tag ? `<p class="meta">${tag}</p>` : ''}<h1>${title}</h1>${description ? `<p class="muted">${description}</p>` : ''}</div>`;
  const options = (items, selected) => items.map(([value, label]) => `<option value="${safe(value)}"${value === selected ? ' selected' : ''}>${safe(label)}</option>`).join('');
  const select = (label, name, items, selected, attrs = '') => `<label class="field">${label}<select name="${name}" ${attrs}>${options(items, selected)}</select></label>`;
  const detail = (label, value) => `<div><dt>${label}</dt><dd>${safe(value)}</dd></div>`;
  const clock = minute => {
    const time = 18 * 60 + minute;
    const hour = Math.floor(time / 60) % 24;
    return `${hour % 12 || 12}:${String(time % 60).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
  };
  const branchList = () => Object.values(state.branches).map(branch => [branch.id, branch.name]);
  const active = order => !['collected', 'delivered', 'cancelled'].includes(order.status);
  const selectedBranch = () => state.branches[state.branchId];
  const customerOrder = () => state.orders.find(order => order.id === state.customerId);
  const selectedOrder = () => state.orders.find(order => order.id === state.selectedId);
  const vehicleText = vehicle => [vehicle.color, vehicle.make, vehicle.model].filter(Boolean).join(' ');
  const statusLabel = order => {
    if (order.status === 'ready' && order.method === 'curbside') return 'Ready for curbside pickup';
    if (order.status === 'ready' && order.method === 'delivery') return 'Ready for courier pickup';
    return statuses[order.status];
  };

  function initialState() {
    const branches = {
      richmond: {
        id: 'richmond', name: 'Richmond Hill', address: '118-06 Atlantic Ave, South Richmond Hill, NY 11419',
        curbside: true, paused: false, delivery: true, open: '11:30', close: '23:00', parking: 'Curbside spaces by the entrance.',
        spots: '1, 2, 3', handoff: 4, capacity: 4, minimum: 0, arrivalAlerts: true, escalation: 6, busy: 0
      },
      astoria: {
        id: 'astoria', name: 'Astoria · Demo location', address: 'Astoria, Queens · Sample location',
        curbside: false, paused: false, delivery: false, open: '12:00', close: '21:30', parking: '',
        spots: '', handoff: 4, capacity: 3, minimum: 0, arrivalAlerts: true, escalation: 6, busy: 0
      }
    };
    const initialBag = Object.fromEntries(websiteDishes.map((dish, i) => [dish.id, transfer.lines[i].quantity]));
    if (entry.get('sample') === '1') Object.assign(initialBag, { butter: 1, samosa: 1, naan: 2, lassi: 1 });
    const requestedDish = review.demoDishes.find(dish => dish.id === entry.get('dish'));
    if (requestedDish) initialBag[requestedDish.id] = 1;
    const websiteBranch = transfer?.branch;
    const hasCustomBranch = typeof websiteBranch?.name === 'string' && websiteBranch.id !== 'richmond-hill';
    if (hasCustomBranch) branches.website = {
      ...branches.astoria, id: 'website', name: websiteBranch.name, address: String(websiteBranch.address || '')
    };
    return {
      branches, view: 'customer', step: 'start', branchId: hasCustomBranch ? 'website' : 'richmond', method: 'curbside', time: 'asap',
      bag: initialBag, spice: 'Medium', draft: {
        name: 'Jordan Lee', phone: '718-555-0142', email: 'jordan@example.com', channel: 'SMS',
        make: 'Toyota', model: 'Camry', color: 'Silver', plate: '', instructions: '', address: '', save: ''
      },
      signedIn: false, savedVehicle: null, payment: 'none', paymentScenario: 'approved', orders: [], customerId: '', selectedId: '',
      dashboardMode: 'orders', dashboardBranch: 'all', queueFilter: 'all', orderSearch: '',
      settingsBranch: 'richmond', feed: [], feedAudience: 'all', inspectedId: '', previewGuestId: '',
      flowMethod: 'curbside', sampleShiftLoaded: false, now: 0,
      nextId: 1048, feedback: entry.get('bag') === '1' && !transfer ? 'The website bag could not be loaded. You can still choose sample dishes.' : ''
    };
  }
  let state = initialState();
  if (resumed) {
    state = { ...state, ...resumed.checkout };
    state.orders.forEach(order => { order.events = new Set(order.events); });
  }

  function addEvent(audience, title, detailText, order = null, key = title) {
    if (order) {
      if (order.events.has(key)) return;
      order.events.add(key);
    }
    state.feed.unshift({ audience, title, detail: detailText, at: state.now, orderId: order?.id || '' });
  }

  function customerMessage(order, title, content, key = title) {
    addEvent('Customer', title, `${order.channel} · ${content}`, order, key);
  }

  function go(view, step) {
    state.view = view;
    if (step) state.step = step;
    render();
    screen.focus({ preventScroll: true });
    if (embedded) window.parent.postMessage({ type: 'palace-queue-focus' }, targetOrigin);
    else window.scrollTo(0, 0);
  }

  function rememberOwnerSession() {
    review.saveOwnerSession({
      bagTransfer: transfer,
      checkout: { ...state, orders: state.orders.map(order => ({ ...order, events: [...order.events] })) }
    });
  }

  function visibleMethods(branch) {
    const policy = review.ownerOrderingPolicy(branch.id);
    if (policy.paused) return [];
    const [hour, min] = [18 + Math.floor(state.now / 60), state.now % 60];
    const localTime = `${String(hour % 24).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    const within = branch.open <= branch.close
      ? localTime >= branch.open && localTime < branch.close
      : localTime >= branch.open || localTime < branch.close;
    return [
      ...(!policy.pickupPaused ? [['pickup', 'Collect your order inside.']] : []),
      ...(branch.curbside && !branch.paused && !policy.pickupPaused && within ? [['curbside', 'Stay in your car. We’ll bring it out.']] : []),
      ...(branch.delivery && !policy.deliveryPaused ? [['delivery', 'Send your order to an address.']] : [])
    ];
  }

  function totals(lines = state.bag, method = state.method) {
    const subtotal = dishes.reduce((sum, dish) => sum + dish.price * (lines[dish.id] || 0), 0);
    const tax = Math.round(subtotal * .08875);
    const fee = method === 'delivery' ? 399 : 0;
    return { subtotal, tax, fee, total: subtotal + tax + fee };
  }

  function summary(order) {
    const lines = order?.items || state.bag;
    const method = order?.method || state.method;
    const branch = order ? state.branches[order.branchId] : selectedBranch();
    const cost = order?.cost || totals();
    return `<aside class="panel summary stack" aria-label="Order summary">
      <h2>Your Order</h2>
      <div><strong>${safe(branch.name)}</strong><p class="sub muted">${methodNames[method]}${order ? ` · ${safe(order.id)}` : ''}</p></div>
      <hr class="line">
      <ul class="items">${dishes.filter(dish => lines[dish.id]).map(dish => `<li class="between"><span>${lines[dish.id]} × ${safe(dish.name)}${dish.id.startsWith('website-') ? `<br><small>${safe(dish.description)}</small>` : ''}</span><strong>${money(lines[dish.id] * dish.price)}</strong></li>`).join('') || '<li class="muted">Your bag is empty.</li>'}</ul>
      <dl>${detail('Subtotal', money(cost.subtotal))}${detail('Sample tax', money(cost.tax))}${cost.fee ? detail('Delivery fee', money(cost.fee)) : ''}${cost.tip ? detail('Tip', money(cost.tip)) : ''}</dl>
      <hr class="line">
      <dl>${detail('<strong>Total</strong>', money(cost.total))}</dl>
    </aside>`;
  }

  function startScreen() {
    const branch = selectedBranch();
    const methods = visibleMethods(branch);
    if (!methods.some(([id]) => id === state.method)) state.method = methods[0]?.[0] || 'pickup';
    return `<div class="stack-lg">
      <div class="hero">${header('Order online', 'Choose a location and how you’d like to receive your order.')}<img src="../resimages/rip/tables-mural.webp" alt="Dining room at Royal India Palace"></div>
      ${state.feedback ? `<p class="notice warn" role="status">${safe(state.feedback)}</p>` : ''}
      <div class="layout">
        <form class="panel stack-lg" data-form="start">
          ${select('Restaurant location', 'branch', branchList(), branch.id, 'data-change="branch"')}
          <fieldset><legend>How would you like your order?</legend><div class="choices">${methods.map(([id, copy]) => `<label class="choice">
            <input type="radio" name="method" value="${id}" data-change="method"${id === state.method ? ' checked' : ''}>
            <svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg><strong>${methodNames[id]}</strong><span class="muted">${copy}</span>
          </label>`).join('')}</div></fieldset>
          ${select('When?', 'time', [['asap', 'As soon as possible'], ['scheduled', 'Schedule for 7:00 PM today']], state.time, 'data-change="time"')}
          ${methods.length ? `<div>${submit(totals().subtotal ? 'Review selected dishes' : 'Browse menu')}</div>`
            : '<p class="notice warn" role="status">Online ordering is paused for this location. Choose another location to continue.</p>'}
        </form>
        <div class="stack"><aside class="panel stack"><h2>${safe(branch.name)}</h2><p class="muted">${safe(branch.address)}</p>
          ${branch.curbside && !branch.paused ? `<p class="sub">${safe(branch.parking)}</p>` : ''}
        </aside>${totals().subtotal ? summary() : ''}</div>
      </div>
    </div>`;
  }

  function menuScreen() {
    return `${header('Choose your dishes', `${safe(selectedBranch().name)} · ${methodNames[state.method]}`)}
      <div class="layout"><section class="panel stack" aria-label="Demo menu">
        <ul class="items">${dishes.filter(dish => !dish.extra).map(dish => `<li class="dish">
          ${dish.photo ? `<img src="../resimages/${safe(dish.photo)}.webp" alt="">` : '<span></span>'}
          <div><p class="meta">${dish.id.startsWith('website-') ? 'From website bag' : 'Demo dish'}</p><h3>${safe(dish.name)}</h3><p class="muted sub">${safe(dish.description)}</p><strong>${money(dish.price)}</strong></div>
          <div class="counter" aria-label="${safe(dish.name)} quantity">
            ${button('<span aria-hidden="true">−</span><span class="sr-only">Remove ' + safe(dish.name) + '</span>', 'remove', '', dish.id, !state.bag[dish.id])}
            <span>${state.bag[dish.id] || 0}</span>
            ${button('<span aria-hidden="true">+</span><span class="sr-only">Add ' + safe(dish.name) + '</span>', 'add', '', dish.id)}
          </div>
        </li>`).join('')}</ul>
        ${(state.bag.butter || state.bag.tandoor) ? select('Spice level for main dishes', 'spice', ['Mild', 'Medium', 'Hot'].map(value => [value, value]), state.spice, 'data-change="spice"') : ''}
        <div class="between">${button('Change fulfillment', 'start')}${button('Review your bag', 'bag', 'primary', '', !totals().subtotal)}</div>
      </section>${summary()}</div>`;
  }

  function bagScreen() {
    const minimum = state.method === 'curbside' ? selectedBranch().minimum * 100 : 0;
    return `${header('Review your bag', 'Review your order and choose how you want to check out.')}
      <div class="layout"><section class="panel stack">
        <h2>Contact and checkout</h2>
        <p class="muted">${state.signedIn ? 'Sample account selected.' : 'Use guest checkout or try the sample signed-in experience.'}</p>
        ${(state.bag.butter || state.bag.tandoor) ? `<p class="sub">Spice level · ${safe(state.spice)}</p>` : ''}
        ${minimum > totals().subtotal ? `<p class="notice warn">Curbside requires a ${money(minimum)} food subtotal at this location.</p>` : ''}
        <div class="row">
          ${button('Continue as guest', 'guest', 'primary', '', minimum > totals().subtotal)}
          ${button('Use sample account', 'sign-in', '', '', minimum > totals().subtotal)}
        </div>
        <div>${button('Edit bag', 'menu')}</div>
      </section>${summary()}</div>`;
  }

  function vehicleFields(vehicle) {
    return `<div class="cols">
      ${field('Vehicle make', 'make', vehicle.make, 'required maxlength="45"')}
      ${field('Vehicle model', 'model', vehicle.model, 'required maxlength="45"')}
      ${field('Vehicle color', 'color', vehicle.color, 'required maxlength="35"')}
      ${field('License plate (optional)', 'plate', vehicle.plate, 'maxlength="16"')}
    </div>
    <label class="field">Pickup instructions (optional)<textarea name="instructions" maxlength="180">${safe(vehicle.instructions)}</textarea></label>`;
  }

  function checkoutScreen() {
    const draft = state.draft;
    return `${header(state.signedIn ? 'Account checkout' : 'Guest checkout', 'Confirm your contact details before continuing to payment.')}
      <div class="layout"><form class="panel stack-lg" data-form="checkout">
        <div class="cols">${field('Name', 'name', draft.name, 'required maxlength="60" autocomplete="off"')}${field('Mobile number', 'phone', draft.phone, 'required type="tel" autocomplete="off" maxlength="24"')}</div>
        ${select('Send order updates by', 'channel', [['SMS', 'Text message'], ['Email', 'Email'], ['Web', 'Tracking page only']], draft.channel, 'data-change="channel"')}
        ${draft.channel === 'Email' ? field('Email address', 'email', draft.email, 'required type="email" autocomplete="off" maxlength="100"') : ''}
        ${draft.channel === 'SMS' ? '<label class="check"><input name="smsConsent" type="checkbox" required><span>I agree to receive texts about this order.</span></label>' : ''}
        ${state.method === 'curbside' ? `<fieldset class="stack"><legend>Vehicle information</legend>${vehicleFields(draft)}
          ${state.signedIn ? '<label class="check"><input type="checkbox" name="save"><span>Save this vehicle for my next order in this demo.</span></label>' : ''}
        </fieldset>` : ''}
        ${state.method === 'delivery' ? field('Delivery address', 'address', draft.address, 'required maxlength="140" autocomplete="off"') : ''}
        <div class="between">${button('Back to bag', 'bag')}${submit('Continue to payment')}</div>
      </form>${summary()}</div>`;
  }

  function paymentScreen() {
    const pending = state.payment === 'pending';
    const declined = state.payment === 'declined';
    return `${header(pending ? 'Checking your payment' : 'Payment')}
      <div class="layout"><section class="panel stack">
        ${pending ? '<p class="notice" role="status">Your payment is being verified. Your order will appear here once it’s confirmed.</p>' : `
          <h2>Review and pay</h2>
          ${declined ? '<p class="notice warn" role="status">Payment declined. Your bag has been saved.</p>' : ''}
          <p class="muted">This is a demo payment. No card is needed.</p>
          <div class="row">${button((declined ? 'Retry payment · ' : 'Pay ') + money(totals().total), 'pay-success', 'primary')}
            ${button('Back to checkout', 'checkout')}</div>`}
      </section>${summary()}</div>`;
  }

  function trackingScreen(order = customerOrder(), staffPreview = false) {
    if (!order) return startScreen();
    const branch = state.branches[order.branchId];
    const curbside = order.method === 'curbside';
    const steps = ['received', 'confirmed', 'preparing', 'ready', ...(curbside ? ['arrived', 'bringing', 'collected'] : order.method === 'delivery' ? ['out', 'delivered'] : ['collected'])];
    const progress = steps.indexOf(order.status === 'acknowledged' ? 'arrived' : order.status);
    const arrivedEarly = order.arrivedAt != null && order.readyAt == null;
    const arrived = order.arrivedAt != null && active(order);
    const target = order.method === 'delivery' ? 'Estimated delivery' : 'Estimated ready time';
    const addressQuery = encodeURIComponent(branch.address);
    return `${header('Track your order', `${order.id} · ${safe(branch.name)} · ${methodNames[order.method]}`, staffPreview ? 'Customer view of this demo order' : '')}
      <div class="layout"><section class="panel stack-lg">
        <div class="between"><h2>${statusLabel(order)}</h2>${chip(order.payment, order.payment === 'Paid' ? 'good' : 'warn')}</div>
        ${active(order) ? `<div class="notice"><strong>${target} · ${clock(order.eta)} ET</strong>${order.delay ? `<p>${safe(order.delay)}. The restaurant updated your estimate.</p>` : ''}</div>` : ''}
        ${order.compensation ? `<p class="notice good">${safe(order.compensation)}</p>` : ''}
        ${order.status === 'cancelled' ? '<p class="notice warn">This order was cancelled. Check the payment status above for the refund update.</p>' : `<ol class="timeline" aria-label="Order progress">${steps.map((key, i) => {
          const current = i === progress;
          const label = key === 'ready' ? statusLabel({ ...order, status: 'ready' }) : statuses[key];
          return `<li${current ? ' aria-current="step"' : i < progress ? ' class="done"' : ''}><span class="dot" aria-hidden="true"></span><span>${label}</span></li>`;
        }).join('')}</ol>`}
        <hr class="line">
        <div class="stack"><h3>${safe(branch.name)}</h3><p class="muted">${safe(branch.address)}</p>
          <div class="row">${branch.id === 'richmond' ? `<a href="https://www.google.com/maps/search/?api=1&amp;query=${addressQuery}" target="_blank" rel="noopener">Get directions</a>` : ''}
            ${branch.id === 'richmond' ? '<a href="tel:+17188461800">Contact restaurant</a>' : ''}</div>
        </div>
        ${curbside ? `<div class="stack"><h3>Curbside parking</h3><p>${safe(branch.parking)}${branch.spots ? ' Spots ' + safe(branch.spots) + '.' : ''}</p>
          <p class="sub">Vehicle · ${safe(vehicleText(order.vehicle))}${order.spot ? ' · ' + safe(order.spot) : ''}</p>
          ${arrived ? `<p class="notice good"><strong>You’re checked in!</strong><br>${arrivedEarly ? 'Your food is still being prepared. ' : ''}Please stay in your vehicle. Our team will bring your order to you.</p>` : ''}
          ${active(order) && !staffPreview ? `<div class="row">${!arrived && order.status !== 'received' ? button(order.readyAt != null ? 'I’m here' : 'Notify restaurant of early arrival', 'arrival', 'primary') : ''}${button('Edit vehicle', 'edit-vehicle')}</div>` : ''}
        </div>` : ''}
      </section><div class="stack">${summary(order)}<div>${staffPreview ? button(embedded ? 'Back to order queue' : 'Back to owner dashboard', 'dashboard-return') : button('Start another demo order', 'new-order')}</div></div></div>`;
  }

  function flowActions(order) {
    const actions = [];
    if (order.status === 'received') actions.push(['Accept order', 'accept']);
    if (order.method === 'curbside' && order.arrivedAt != null && order.ackAt == null && active(order)) {
      actions.push(['Acknowledge arrival', 'acknowledge']);
    }
    if (order.status === 'confirmed') actions.push([order.releaseAt > state.now ? 'Release scheduled ticket early' : 'Start preparing', 'prepare']);
    if (order.status === 'preparing') actions.push(['Mark packed and ready', 'ready']);
    if (order.method === 'curbside' && order.readyAt != null && order.ackAt != null && order.status !== 'bringing' && active(order)) {
      actions.push(['Bringing order to customer', 'bring']);
    }
    if ((order.method === 'pickup' && order.status === 'ready') || order.status === 'bringing') actions.push(['Confirm handoff · Mark collected', 'collect']);
    if (order.method === 'delivery' && order.status === 'ready') actions.push(['Simulate courier pickup', 'out']);
    if (order.status === 'out') actions.push(['Simulate delivered', 'delivered']);
    return actions;
  }

  function waiting(order) {
    return order.arrivedAt == null ? null : (order.handoffAt ?? order.cancelledAt ?? state.now) - order.arrivedAt;
  }

  function priority(order) {
    if (order.payment === 'Refund pending') return 'Refund pending';
    if (!active(order)) return '';
    if (order.status === 'received' && state.now - order.createdAt >= 2) return 'Acceptance overdue';
    const branch = state.branches[order.branchId];
    if (order.arrivedAt != null && order.ackAt == null && waiting(order) >= branch.handoff) return 'Arrival needs acknowledgement';
    if (order.arrivedAt != null && order.readyAt != null && state.now - Math.max(order.arrivedAt, order.readyAt) >= branch.handoff) return 'Handoff overdue';
    if (state.now > order.eta) return 'Past current ETA';
    return '';
  }

  const queueStages = {
    all: 'All statuses', new: 'New', kitchen: 'Kitchen', handoff: 'Handoff', attention: 'Needs attention', closed: 'Closed'
  };

  function queueStage(order) {
    if (!active(order)) return 'closed';
    if (order.status === 'received') return 'new';
    if (['confirmed', 'preparing'].includes(order.status)) return 'kitchen';
    return 'handoff';
  }

  function orderDetail(order) {
    if (!order) return '<section class="panel stack"><h2>Order details</h2><p class="muted">Place a sample order under Customer to populate the live queue.</p></section>';
    const branch = state.branches[order.branchId];
    const wait = waiting(order);
    const events = state.feed.filter(entry => entry.orderId === order.id);
    const actions = flowActions(order);
    const stages = [
      ['Payment', order.payment], ['Order progress', statusLabel(order)],
      ['Next action', actions[0]?.[0] || (order.payment === 'Refund pending' ? 'Verify refund' : active(order) ? 'Awaiting ' + (order.method === 'curbside' ? 'guest arrival' : 'handoff') : 'Closed')]
    ];
    return `<article class="panel stack-lg order-detail" id="dashboard-order" tabindex="-1">
      <div class="between"><div><p class="meta">${safe(order.id)} · ${methodNames[order.method]}</p><h2>${safe(order.name)}</h2><p class="muted sub">${safe(branch.name)}</p></div>${chip(statusLabel(order), priority(order) ? 'warn' : 'good')}</div>
      <dl class="order-stages">${stages.map(([label, value]) => detail(label, value)).join('')}</dl>
      ${priority(order) ? `<p class="notice warn">${safe(priority(order))}${wait != null ? ' · Waiting ' + wait + ' min' : ''}</p>` : ''}
      <div class="row">
        ${actions.map(([label, action], index) => button(label, action, index === 0 ? 'primary' : '')).join('')}
        ${active(order) ? button('Report an issue', 'issue') : ''}
        ${order.payment === 'Refund pending' ? button('Simulate refund confirmation', 'refund', 'primary') : ''}
      </div>
      <div class="row order-links">
        ${button('Customer view', 'inspect-guest', 'quiet')}${button('Order notifications', 'inspect-notifications', 'quiet')}${button('Payment trace', 'inspect-payment', 'quiet')}
      </div>
      <hr class="line">
      <dl class="details">
        ${detail('Contact', order.phone)}${detail('Total', money(order.cost.total))}
        ${detail('Original promise', clock(order.promise) + ' ET')}${detail('Current ETA', clock(order.eta) + ' ET')}
        ${order.status === 'received' ? detail('Awaiting acceptance', (state.now - order.createdAt) + ' min') : ''}
        ${order.prepAt != null ? detail('Prep elapsed', ((order.readyAt ?? order.cancelledAt ?? state.now) - order.prepAt) + ' min') : ''}
        ${order.releaseAt != null ? detail('Scheduled release', clock(order.releaseAt) + ' ET') : ''}
        ${order.method === 'delivery' ? detail('Address', order.address) : ''}
        ${order.method === 'curbside' ? detail('Vehicle', vehicleText(order.vehicle)) + detail('Parking', order.spot || 'Not checked in')
          + (order.vehicle.plate ? detail('License plate', order.vehicle.plate) : '')
          + (wait != null ? detail('Arrival time', clock(order.arrivedAt) + ' ET') + detail('Waiting time', wait + ' min') : '')
          + (order.vehicle.instructions ? detail('Instructions', order.vehicle.instructions) : '') : ''}
      </dl>
      ${order.delay ? `<p class="notice warn">${safe(order.delay)}</p>` : ''}
      <section class="stack"><h3>Kitchen ticket</h3><ul class="items">
        ${dishes.filter(dish => order.items[dish.id]).map(dish => `<li>${order.items[dish.id]} × ${safe(dish.name)} · ${dish.station}${dish.id.startsWith('website-') ? ' · ' + safe(dish.description) : ['butter', 'tandoor'].includes(dish.id) ? ' · ' + safe(order.spice) : ''}</li>`).join('')}
      </ul></section>
      <div class="row">
        ${active(order) && order.method === 'curbside' && order.status !== 'bringing' ? button('Switch to inside pickup', 'switch-pickup') : ''}
        ${active(order) ? `<a href="tel:${safe(order.phone.replace(/[^+\d]/g, ''))}">Contact customer</a>` : ''}
      </div>
      <section class="stack"><h3>Order activity</h3><ul class="events">${events.slice(0, 7).map(entry => `<li><strong>${safe(entry.title)}</strong><p class="muted sub">${clock(entry.at)} · ${safe(entry.audience)}</p></li>`).join('')}</ul></section>
    </article>`;
  }

  function settingsScreen() {
    const branch = state.branches[state.settingsBranch];
    return `<form class="panel stack-lg" data-form="settings">
      ${select('Configure location', 'settingsBranch', branchList(), branch.id, 'data-change="settingsBranch"')}
      <div class="row">
        <label class="check"><input type="checkbox" name="curbside"${branch.curbside ? ' checked' : ''}> Enable curbside</label>
        <label class="check"><input type="checkbox" name="paused"${branch.paused ? ' checked' : ''}> Pause new curbside orders</label>
        <label class="check"><input type="checkbox" name="arrivalAlerts"${branch.arrivalAlerts ? ' checked' : ''}> Alert staff on arrival</label>
      </div>
      <div class="cols">
        ${field('Curbside opens (ET)', 'open', branch.open, 'type="time" required')}
        ${field('Curbside closes (ET)', 'close', branch.close, 'type="time" required')}
        ${field('Target handoff (minutes)', 'handoff', branch.handoff, 'type="number" min="1" max="60" required')}
        ${field('Escalate wait after (minutes)', 'escalation', branch.escalation, 'type="number" min="1" max="120" required')}
        ${field('Maximum simultaneous curbside orders', 'capacity', branch.capacity, 'type="number" min="1" max="50" required')}
        ${field('Minimum order (USD)', 'minimum', branch.minimum, 'type="number" min="0" max="500" step=".01" required')}
        ${field('Busy mode buffer (minutes)', 'busy', branch.busy, 'type="number" min="0" max="90" required')}
        ${field('Designated parking spots', 'spots', branch.spots, 'maxlength="50" placeholder="1, 2, 3"')}
      </div>
      <label class="field">Arrival and parking instructions<textarea name="parking" maxlength="180">${safe(branch.parking)}</textarea></label>
      <div>${submit('Save demo settings')}</div>
    </form>`;
  }

  function dashboardScreen() {
    if (embedded && window.OwnerOperations && state.dashboardMode !== 'settings') {
      const staffActions = order => flowActions(order).filter(([,action])=>action!=='ready');
      return window.OwnerOperations.render({state,dishes,safe,clock,money,active,priority,statusLabel,flowActions:staffActions,button,select,queueStage});
    }
    const scoped = state.orders.filter(order => state.dashboardBranch === 'all' || order.branchId === state.dashboardBranch);
    const modeOrders = scoped.filter(order => !Object.hasOwn(methodNames, state.dashboardMode) || order.method === state.dashboardMode);
    const search = state.orderSearch.trim().toLowerCase();
    const queue = modeOrders.filter(order => {
      const stageMatches = state.queueFilter === 'all' ||
        (state.queueFilter === 'attention' ? Boolean(priority(order)) : queueStage(order) === state.queueFilter);
      return stageMatches && (order.id + ' ' + order.name).toLowerCase().includes(search);
    }).sort((a, b) => Number(Boolean(priority(b))) - Number(Boolean(priority(a))) || Number(active(b)) - Number(active(a)));
    const current = queue.find(order => order.id === state.selectedId) || queue[0];
    state.selectedId = current?.id || '';
    const stats = [
      ['new', 'Awaiting acceptance', modeOrders.filter(order => queueStage(order) === 'new').length],
      ['kitchen', 'In kitchen', modeOrders.filter(order => queueStage(order) === 'kitchen').length],
      ['handoff', 'In handoff', modeOrders.filter(order => queueStage(order) === 'handoff').length],
      ['attention', 'Needs attention', modeOrders.filter(order => priority(order)).length]
    ];
    const filters = Object.entries(queueStages);
    const title = Object.hasOwn(methodNames, state.dashboardMode) ? methodNames[state.dashboardMode] + ' orders' : 'Order queue';
    return `<div class="operations-hero">
        <div>${embedded ? '' : '<p class="meta">Restaurant operations</p>'}<h1>${embedded ? 'Order queue' : 'Owner dashboard'}</h1>
          <p>${state.dashboardBranch === 'all' ? 'All locations' : safe(state.branches[state.dashboardBranch].name)} · Demo clock ${clock(state.now)} ET</p></div>
        <div class="row">
          ${!state.sampleShiftLoaded ? button('Load sample shift', 'sample-shift') : ''}
          <div class="row clock" role="group" aria-label="Advance demo clock">
            ${button('+1 min', 'advance', '', '1')}${button('+5 min', 'advance', '', '5')}
          </div>
        </div>
      </div>
      <div class="stack-lg desk">
        <div class="between">
          <div class="row" role="group" aria-label="Dashboard views">
            ${embedded && state.dashboardMode === 'settings' ? button('Back to workspace','os-location-back') : ''}
            ${button('All orders', 'dashboard-mode', state.dashboardMode === 'orders' ? 'primary' : '', 'orders')}
            ${button('Curbside queue', 'dashboard-mode', state.dashboardMode === 'curbside' ? 'primary' : '', 'curbside')}
            ${embedded ? '' : button('Location settings', 'dashboard-mode', state.dashboardMode === 'settings' ? 'primary' : '', 'settings')}
          </div>
          ${!embedded && state.dashboardMode !== 'settings' ? select('Location scope', 'dashboardBranch', [['all', 'All locations'], ...branchList()], state.dashboardBranch, 'data-change="dashboardBranch"') : ''}
        </div>
        ${state.feedback ? `<p class="notice good" role="status">${safe(state.feedback)}</p>` : ''}
        ${state.dashboardMode === 'settings' ? settingsScreen() : `
          <div class="desk-stats" role="group" aria-label="Filter by order status">
            ${stats.map(([key, label, count]) => `<button type="button" class="desk-stat ${key}" data-action="queue-filter" data-value="${key}" aria-pressed="${state.queueFilter === key}">
              <span>${label}</span><strong>${count}</strong></button>`).join('')}
          </div>
          <div class="layout staff-layout">
            <section class="panel stack queue-panel">
              <div class="between"><h2>${embedded && state.dashboardMode !== 'curbside' ? 'Orders' : title}</h2>${chip(queue.length + (queue.length === 1 ? ' order' : ' orders'))}</div>
              <form class="stack" data-form="order-search">
                <div class="search-row">
                  ${field('Find by name or order #', 'orderSearch', state.orderSearch, 'type="search"')}
                  ${submit('Find')}
                </div>
                ${select('Status filter', 'queueFilter', filters, state.queueFilter, 'data-change="queueFilter"')}
                ${search ? `<div>${button('Clear search', 'clear-search', 'quiet')}</div>` : ''}
              </form>
              ${queue.length ? `<ul class="queue">${queue.map(order => {
                const reason = priority(order);
                const wait = waiting(order);
                return `<li><button type="button" data-action="select-order" data-value="${order.id}"${order === current ? ' aria-current="true"' : ''}>
                  <span class="between"><strong>${safe(order.name)}</strong><span class="sub">${order.id}</span></span>
                  <span class="sub muted">${safe(state.branches[order.branchId].name)} · ${methodNames[order.method]}</span>
                  <span class="row queue-status">${chip(statusLabel(order))}${wait != null ? `<span class="sub">${active(order) ? 'Waiting' : 'Waited'} ${wait} min</span>` : ''}</span>
                  ${reason ? `<span class="queue-reason">${safe(reason)}</span>` : ''}
                </button></li>`;
              }).join('')}</ul>` : '<p class="muted">No orders in this view.</p>'}
            </section>
            ${orderDetail(current)}
          </div>`}
      </div>`;
  }

  function inspectedOrder() {
    return state.orders.find(order => order.id === state.inspectedId);
  }

  function notificationScreen() {
    const target = inspectedOrder();
    const shown = state.feed.filter(event => (!target || event.orderId === target.id) &&
      (state.feedAudience === 'all' || event.audience === state.feedAudience));
    return `${header('Notification history', target ? `${target.id} · ${safe(target.name)} · ${safe(state.branches[target.branchId].name)}` : 'Review simulated updates for customers, restaurant staff, and demo payments.')}
      <section class="panel stack">
        ${target ? `<div class="row">${button(embedded ? 'Back to order queue' : 'Back to owner dashboard', 'dashboard-return')}${button('Show all orders', 'clear-inspection', 'quiet')}</div>` : ''}
        ${select('Show updates for', 'feedAudience', [['all', 'Everyone'], ['Customer', 'Customer'], ['Staff', 'Restaurant staff'], ['Payment', 'Demo payments']], state.feedAudience, 'data-change="feedAudience"')}
        ${shown.length ? `<ol class="events">${shown.map(event => `<li>
          <div class="between"><strong>${safe(event.title)}</strong>${chip(event.audience)}</div>
          <p class="sub muted">${clock(event.at)} ET${event.orderId ? ' · ' + safe(event.orderId) : ''} · ${safe(event.detail)}</p>
        </li>`).join('')}</ol>` : '<p class="muted">No updates for this selection.</p>'}
      </section>`;
  }

  function integrationScreen() {
    const order = inspectedOrder() || customerOrder();
    const events = state.feed.filter(event => event.audience === 'Payment' && event.orderId === order?.id);
    return `${header('Payment review', 'Trace the checkout session, payment result and kitchen handoff for the current demo order.')}
      <div class="layout">
        <section class="panel stack"><h2>Payment and ticket status</h2>
          <dl class="details">
            ${detail('Payment mode', 'Simulation')}
            ${detail('Restaurant location', order ? state.branches[order.branchId].name : selectedBranch().name)}
            ${detail('Payment verification', order?.payment || ({ none: 'Not started', pending: 'Verification pending', declined: 'Declined' })[state.payment] || state.payment)}
            ${detail('Order reference', order?.id || 'Awaiting a verified payment')}
            ${order ? detail('Demo payment reference', order.id + '-PAY') : ''}
            ${detail('Kitchen ticket', order?.ticketReleased ? 'Released to kitchen' : 'Awaiting prep release')}
          </dl>
          <ol class="timeline"><li${order || state.step === 'payment' ? ' class="done"' : ''}><span class="dot"></span><span>Create the quote from the bag</span></li>
            <li${order || state.payment === 'pending' ? ' class="done"' : ''}><span class="dot"></span><span>Open the merchant’s hosted payment session</span></li>
            <li${order ? ' class="done"' : ''}><span class="dot"></span><span>Verify and match the provider event</span></li>
            <li${order ? ' class="done"' : ''}><span class="dot"></span><span>Queue one order for the correct location</span></li>
          </ol>
          ${events.length ? `<h3>Provider events for ${order.id}</h3><ul class="events">${events.map(event => `<li><strong>${safe(event.title)}</strong><p class="sub">${clock(event.at)} ET · ${safe(event.detail)}</p></li>`).join('')}</ul>` : ''}
          ${inspectedOrder() ? `<div>${button(embedded ? 'Back to order queue' : 'Back to owner dashboard', 'dashboard-return')}</div>` : ''}
        </section>
        <section class="panel stack"><h2>Payment simulation</h2>
          ${state.payment === 'pending' ? `<p>Resolve the current pending payment to test what the guest sees next.</p>
            <div class="row">${button('Approve pending payment', 'resolve-payment', 'primary', 'approved')}${button('Decline pending payment', 'resolve-payment', '', 'declined')}</div>` : `
            ${select('Result of next demo payment', 'paymentScenario', [['approved', 'Approved'], ['pending', 'Pending verification'], ['declined', 'Declined']], state.paymentScenario, 'data-change="paymentScenario"')}`}
          <hr class="line">
          <h3>Integration decisions</h3>
          <p>Live payment setup requires an approved provider. The demo uses an internal payment simulator.</p>
          <a href="restaurant-ordering-jira-playbook.md">Read the integration playbook</a>
        </section>
      </div>`;
  }

  const handoffFlows = {
    pickup: ['Inside pickup', 'Staff mark the packed order ready and collect the order reference at the counter.', 'The guest receives Ready for pickup, then sees Order collected.'],
    curbside: ['Curbside handoff', 'The guest checks in with vehicle and spot. Staff acknowledge, wait until packed, bring out the order, and confirm collection.', 'A ready message and check-in confirmation keep the guest informed. An overdue car appears in Needs attention.'],
    delivery: ['Courier handoff', 'The kitchen finishes packing. Courier pickup and delivery events update fulfillment separately from prep.', 'The guest sees Out for delivery and Delivered. A missing or late update is reviewed by staff.']
  };

  function flowScreen() {
    const [handoff, handoffCopy, handoffUpdate] = handoffFlows[state.flowMethod];
    const stages = [
      ['Customer', 'Choose and review', 'Select location, method, and time. Review the bag, continue as guest, and confirm the total.', 'Start a demo order', 'begin-order', ''],
      ['Payment and order service', 'Verify payment', 'The payment result is matched to the order and branch. A verified payment creates one queue entry.', 'Open payment trace', 'flow-view', 'integration'],
      ['Owner and kitchen', 'Accept, prepare, and pack', 'The branch receives an alert. Staff accept, release station tickets, and mark the full order ready.', 'Open owner dashboard', 'flow-view', 'dashboard'],
      ['Guest and fulfillment team', handoff, handoffCopy, '', '', ''],
      ['Guest and restaurant', 'Confirm completion', handoffUpdate, 'Open notifications', 'flow-view', 'notifications']
    ];
    return `${header('Order flow', 'Follow a single order across checkout, payment, the restaurant queue, and guest tracking.')}
      <div class="layout flow-layout">
        <section class="stack" aria-label="Order stages">
          ${select('Fulfillment path', 'flowMethod', Object.entries(methodNames), state.flowMethod, 'data-change="flowMethod"')}
          <ol class="journey">
            ${stages.map(([role, title, copy, label, action, value], i) => `<li class="journey-step">
              <span class="journey-number" aria-hidden="true">${i + 1}</span>
              <div class="panel stack"><p class="meta">${role}</p><h2>${title}</h2>
                <p class="muted">${copy}</p>${label ? `<div>${button(label, action, 'quiet', value)}</div>` : ''}
              </div></li>`).join('')}
          </ol>
        </section>
        <aside class="panel stack exception-rail"><h2>Exception paths</h2>
          <dl>
            <div><dt>Payment pending or declined</dt><dd>Keep the bag and wait for verification or offer a retry. Keep the kitchen queue clear.</dd></div>
            <div><dt>Restaurant misses acceptance</dt><dd>Remind staff, escalate to the manager, then cancel and reconcile payment at the cutoff.</dd></div>
            <div><dt>Order or handoff is delayed</dt><dd>Keep the original promise, share the revised ETA, and log any credit or refund.</dd></div>
          </dl>
        </aside>
      </div>`;
  }

  const customerSteps = [['start', 'Fulfillment'], ['menu', 'Menu'], ['bag', 'Bag'], ['checkout', 'Checkout'], ['payment', 'Payment'], ['tracking', 'Tracking']];

  const customerScreens = {
    start: startScreen, menu: menuScreen, bag: bagScreen, checkout: checkoutScreen,
    payment: paymentScreen, tracking: trackingScreen
  };

  function render() {
    const screens = {
      customer: customerScreens[state.step], dashboard: dashboardScreen,
      notifications: notificationScreen, integration: integrationScreen, flow: flowScreen,
      guestPreview: () => trackingScreen(state.orders.find(order => order.id === state.previewGuestId), true)
    };
    document.querySelectorAll('[data-view]').forEach(link => {
      if (link.dataset.view === (state.view === 'guestPreview' ? 'dashboard' : state.view)) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const selected = customerSteps.findIndex(([key]) => key === state.step);
    const progress = state.view === 'customer' && state.step !== 'start' ? `<ol class="checkout-steps" aria-label="Checkout progress">
      ${customerSteps.map(([, label], index) => `<li${index === selected ? ' aria-current="step"' : index < selected ? ' class="done"' : ''}>${label}</li>`).join('')}
    </ol>` : '';
    screen.innerHTML = progress + screens[state.view]();
    if (embedded) {
      rememberOwnerSession();
      window.parent.postMessage({ type: 'palace-queue-updated' }, targetOrigin);
    }
  }

  function placeOrder() {
    if (customerOrder()) return go('customer', 'tracking');
    if (!totals().subtotal) return go('customer', 'menu');
    const branch = selectedBranch();
    if (!visibleMethods(branch).some(([id]) => id === state.method)
        || (state.method === 'curbside' && state.orders.filter(order =>
          active(order) && order.branchId === branch.id && order.method === 'curbside').length >= branch.capacity)) {
      state.payment = 'none';
      state.feedback = 'This fulfillment option is unavailable. Please choose another option.';
      return go('customer', 'start');
    }
    const { make, model, color, plate, instructions } = state.draft;
    const order = {
      id: 'RIP-' + state.nextId++, branchId: branch.id, method: state.method, payment: 'Paid', status: 'received',
      name: state.draft.name, phone: state.draft.phone, channel: state.draft.channel, address: state.draft.address,
      vehicle: { make, model, color, plate, instructions }, items: { ...state.bag }, spice: state.spice, cost: totals(),
      eta: state.time === 'asap' ? state.now + (state.method === 'delivery' ? 40 : 25) + branch.busy : 60,
      createdAt: state.now, releaseAt: state.time === 'scheduled' ? 35 : null, events: new Set()
    };
    order.promise = order.eta;
    state.orders.unshift(order);
    state.customerId = order.id;
    state.selectedId = order.id;
    state.dashboardBranch = 'all';
    state.dashboardMode = 'orders';
    state.queueFilter = 'all';
    state.orderSearch = '';
    state.payment = 'verified';
    addEvent('Payment', 'Payment verified', `${money(order.cost.total)} · ${branch.name}`, order);
    addEvent('Staff', 'New order · acceptance timer started', methodNames[order.method], order);
    customerMessage(order, 'Order received', `${order.id} · Tracking link available · Awaiting restaurant acceptance.`);
    go('customer', 'tracking');
  }

  function loadSampleShift() {
    if (state.sampleShiftVersion === 2) return;
    const existing = new Set(state.orders.map(order=>order.id));
    const now = state.now;
    const samples = [
      { id: 'SHIFT-221', name: 'Maya Patel', branchId: 'richmond', method: 'curbside', status: 'arrived',
        createdAt: now - 29, prepAt: now - 26, readyAt: now - 7, arrivedAt: now - 6,
        spot: 'Spot 2', vehicle: { make: 'Honda', model: 'CR-V', color: 'Blue', instructions: 'Parked near the front entrance.' }, eta: now - 5 },
      { id: 'SHIFT-222', name: 'Ellis Reed', branchId: 'astoria', method: 'pickup', status: 'received',
        createdAt: now - 2, eta: now + 23 },
      { id: 'SHIFT-223', name: 'Nina Shah', branchId: 'richmond', method: 'pickup', status: 'preparing',
        createdAt: now - 11, prepAt: now - 9, eta: now + 14 },
      { id: 'SHIFT-224', name: 'Luis Rivera', branchId: 'richmond', method: 'delivery', status: 'out',
        createdAt: now - 30, prepAt: now - 27, readyAt: now - 9, handoffAt: now - 7, eta: now + 10, address: '123 Example Avenue' },
      { id: 'SHIFT-226', name: 'Jordan Lee', branchId: 'richmond', method: 'pickup', status: 'received',
        createdAt: now - 1, eta: now + 23, items: { butter: 1, naan: 2 } },
      { id: 'SHIFT-227', name: 'Priya Sharma', branchId: 'richmond', method: 'delivery', status: 'preparing',
        createdAt: now - 13, prepAt: now - 10, eta: now + 12, address: '28 Sample Street', items: { noodles: 1, paneer: 1 } },
      { id: 'SHIFT-228', name: 'Daniel Ortiz', branchId: 'richmond', method: 'pickup', status: 'preparing',
        createdAt: now - 14, prepAt: now - 9, eta: now + 8, items: { butter: 1, samosa: 2 } },
      { id: 'SHIFT-229', name: 'Leela Kapoor', branchId: 'richmond', method: 'pickup', status: 'preparing',
        createdAt: now - 17, prepAt: now - 14, eta: now + 6, kdsPacking: true, preparedStations: ['Tandoor'], items: { tandoor: 1, lassi: 2 } },
      { id: 'SHIFT-230', name: 'Amit Patel', branchId: 'richmond', method: 'delivery', status: 'ready',
        createdAt: now - 19, prepAt: now - 16, readyAt: now - 2, eta: now + 11, address: '17 Example Lane', items: { butter: 2, naan: 2 } },
      { id: 'SHIFT-231', name: 'Neha Rao', branchId: 'richmond', method: 'pickup', status: 'confirmed',
        createdAt: now - 2, releaseAt: now + 20, eta: now + 41, items: { samosa: 3, lassi: 2 } },
      { id: 'SHIFT-232', name: 'Sam Taylor', branchId: 'richmond', method: 'delivery', status: 'cancelled', payment: 'Refund pending',
        createdAt: now - 28, cancelledAt: now - 10, eta: now - 1, delay: 'Guest reported a missing item', items: { butter: 1, naan: 1 } },
      { id: 'SHIFT-225', name: 'Robin Chen', branchId: 'astoria', method: 'pickup', status: 'cancelled', payment: 'Refund pending',
        createdAt: now - 18, cancelledAt: now - 13, eta: now + 7, delay: 'The restaurant did not accept before the demo cutoff' }
    ];
    samples.forEach((sample, index) => {
      if (existing.has(sample.id)) return;
      const items = sample.items || (index % 2 ? { tandoor: 2 } : { butter: 1, lassi: 1 });
      const order = {
        payment: 'Paid', channel: index % 2 ? 'Email' : 'SMS', phone: '718-555-014' + index, spice: 'Medium',
        items, cost: totals(items, sample.method), promise: sample.eta, ticketReleased: sample.prepAt != null,
        events: new Set(), ...sample
      };
      state.orders.push(order);
      addEvent('Payment', 'Payment verified', money(order.cost.total) + ' · Demo checkout', order);
      if (order.payment === 'Refund pending') addEvent('Payment', 'Refund requested', money(order.cost.total), order);
      if (priority(order)) addEvent('Staff', priority(order), state.branches[order.branchId].name, order);
      if (order.status === 'arrived') customerMessage(order, 'You’re checked in', 'Please stay in your vehicle.');
      else customerMessage(order, statusLabel(order), 'Status shown on the order tracking page.');
    });
    state.sampleShiftLoaded = true;
    state.sampleShiftVersion = 2;
    if (!state.selectedId) state.selectedId = samples[0].id;
    state.dashboardMode = 'orders';
    if (!embedded) state.dashboardBranch = 'all';
    state.orderSearch = '';
    state.queueFilter = 'all';
  }

  function cancel(order, reason) {
    if (!active(order)) return;
    order.status = 'cancelled';
    order.cancelledAt = state.now;
    order.delay = reason;
    if (order.payment === 'Paid') {
      order.payment = 'Refund pending';
      order.refundAmount = order.cost.total;
      addEvent('Payment', 'Refund requested', money(order.cost.total), order);
    }
    customerMessage(order, 'Order cancelled', reason + (order.payment === 'Refund pending' ? '. Refund pending.' : '.'));
    addEvent('Staff', 'Order cancelled', reason, order, 'staff-cancel');
  }

  function advance(minutes) {
    state.now += minutes;
    state.orders.filter(active).forEach(order => {
      const branch = state.branches[order.branchId];
      if (order.status === 'received') {
        const age = state.now - order.createdAt;
        if (age >= 1) addEvent('Staff', 'Acceptance reminder', 'Order still awaiting acceptance.', order);
        if (age >= 2) addEvent('Staff', 'Acceptance escalated', 'On-duty manager notified.', order);
        if (age >= 5) cancel(order, 'The restaurant did not accept before the demo cutoff');
      }
      if (order.status === 'confirmed' && order.releaseAt != null && state.now >= order.releaseAt) transition(order, 'prepare');
      if (!active(order)) return;
      if (state.now > order.eta) addEvent('Staff', 'Order past current ETA', 'Review timing and message the guest.', order);
      const wait = waiting(order);
      if (wait >= branch.handoff && order.method === 'curbside' && order.ackAt == null) {
        addEvent('Staff', 'Arrival acknowledgement overdue', 'Open the curbside queue to acknowledge the guest.', order);
      }
      if (wait >= branch.escalation && order.method === 'curbside') {
        addEvent('Staff', 'Curbside wait escalated', 'On-duty manager notified about the extended wait.', order);
      }
    });
  }

  function transition(order, action) {
    switch (action) {
      case 'accept':
        order.status = 'confirmed';
        customerMessage(order, 'Order confirmed', `Estimated time ${clock(order.eta)} ET.`);
        break;
      case 'prepare':
        order.status = 'preparing';
        order.ticketReleased = true;
        order.prepAt = state.now;
        addEvent('Staff', 'Kitchen ticket released', 'Items are assigned to their prep stations.', order);
        break;
      case 'ready':
        order.readyAt = state.now;
        order.status = order.ackAt != null ? 'acknowledged' : order.arrivedAt != null ? 'arrived' : 'ready';
        if (order.method === 'delivery') addEvent('Staff', 'Ready for courier pickup', 'The order is packed.', order);
        else customerMessage(order, order.method === 'curbside' ? 'Ready for curbside pickup' : 'Ready for pickup',
          order.arrivedAt == null ? 'Follow the directions in your tracking page.' : 'Your order is packed. Please stay in your vehicle.');
        break;
      case 'acknowledge':
        order.ackAt = state.now;
        if (order.readyAt != null) order.status = 'acknowledged';
        customerMessage(order, 'Arrival acknowledged', order.readyAt == null ? 'We see you’re here. Your food is still being prepared.' : 'We’ll bring your order out shortly.');
        break;
      case 'bring':
        order.status = 'bringing';
        customerMessage(order, 'Bringing your order to your car', 'Please stay in your vehicle.');
        break;
      case 'collect':
        order.status = 'collected';
        order.handoffAt = state.now;
        customerMessage(order, 'Order collected', 'Your receipt remains available on the tracking page.');
        break;
      case 'out':
        order.status = 'out';
        order.handoffAt = state.now;
        customerMessage(order, 'Out for delivery', 'The sample courier has collected the order.');
        break;
      case 'delivered':
        order.status = 'delivered';
        order.deliveredAt = state.now;
        customerMessage(order, 'Delivered', 'Your receipt remains available on the tracking page.');
        break;
    }
  }

  function openModal(type, order) {
    const branch = state.branches[order.branchId];
    const title = { arrival: 'Confirm your arrival', 'edit-vehicle': 'Edit vehicle details', issue: 'Report an order issue' }[type];
    const spots = branch.spots.split(',').map(value => value.trim()).filter(Boolean);
    const isIssue = type === 'issue';
    modal.innerHTML = `<form class="stack-lg" data-form="${type}">
      <h2 id="modal-title">${title}</h2>
      ${isIssue ? `
        ${select('Reason', 'reason', ['Kitchen delay', 'Parking unavailable', 'Wrong location', 'Customer no-show', 'Incorrect handoff', 'Item unavailable', 'Courier delayed', 'Guest requested cancellation'].map(reason => [reason, reason]), '')}
        ${field('Add to current ETA (minutes)', 'minutes', 10, 'type="number" min="1" max="180" required')}
        ${select('Resolution', 'resolution', [['delay', 'Notify guest of revised ETA'], ['credit', 'Issue demo service credit and update ETA'], ['cancel', 'Cancel and request refund']], 'delay')}
      ` : `
        ${type === 'arrival' ? `<p class="muted">${safe(branch.address)}. ${safe(branch.parking)}</p>` : ''}
        ${vehicleFields(order.vehicle)}
        ${type === 'arrival' ? select('Parking spot', 'spot', [['', 'Choose a spot (if applicable)'], ...spots.map(value => [value, 'Spot ' + value]), ['Other', 'Designated spaces unavailable']], '') : ''}
      `}
      <div class="between">${button('Back', 'close-modal')}${submit(isIssue ? 'Apply resolution' : type === 'arrival' ? 'Confirm arrival' : 'Save vehicle')}</div>
    </form>`;
    modal.showModal();
  }

  function scopedOrder(id) {
    return state.orders.find(order => order.id === id && (state.dashboardBranch === 'all' || order.branchId === state.dashboardBranch));
  }
  function openStaffAction(action, order) {
    if (!order) return;
    const fields = {
      note: '<label class="field">Internal note<textarea name="note" required maxlength="500"></textarea></label>',
      reject: '<label class="field">Reason for rejection<textarea name="reason" required maxlength="240"></textarea></label>',
      driver: select('Driver','driver',[['','Choose a demo driver'],...window.OwnerOperations.driverNames.map(name=>[name,name])],order.driver || '', 'required'),
      refund: field('Amount (USD)','amount',(order.cost.total/100).toFixed(2),`type="number" step="0.01" min="0.01" max="${order.cost.total/100}" required`) + '<label class="field">Reason<textarea name="note" required maxlength="240"></textarea></label>'
    };
    const title = {note:'Add internal note',reject:'Reject order',driver:'Assign demo driver',refund:'Review demo refund'}[action];
    modal.innerHTML = `<form class="stack" data-form="os-staff"><h2 id="modal-title">${title}</h2><p class="muted">Order ${safe(order.id)} · ${safe(state.branches[order.branchId].name)}</p>
      <input type="hidden" name="action" value="${action}"><input type="hidden" name="orderId" value="${safe(order.id)}">${fields[action]}
      <div class="between">${button('Cancel','close-modal')}${submit(action==='refund'?'Request refund':title)}</div></form>`;
    modal.showModal();
  }
  function csvExport() {
    const orders = state.orders.filter(order => (state.dashboardBranch === 'all' || order.branchId === state.dashboardBranch) &&
      (priority(order) || order.delay || order.status === 'cancelled' || order.payment === 'Refunded'));
    const cell = value => '"' + String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""') + '"';
    const rows = [['Order','Location','Status','Payment','Issue'],...orders.map(order=>[order.id,state.branches[order.branchId].name,order.status,order.payment,order.delay || priority(order)])];
    const url = URL.createObjectURL(new Blob([rows.map(row=>row.map(cell).join(',')).join('\n')],{type:'text/csv'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'demo-exceptions.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  }

  /* ---------- Voice: "228 ready", "start 229", "butter chicken done for 228", "undo" ----------
     Cooks speak instead of tapping. Each command takes the same step the buttons take (flowActions, the station
     and dish ticks), writes it to the order's history, and can be undone once. */
  const numberWords = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12,
    thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };
  // "two twenty eight", "two two eight", "two hundred twenty eight" and "2 2 8" all become 228.
  function spokenDigits(text) {
    const tokens = text.toLowerCase().replace(/['’]/g, '').replace(/[-–]/g, ' ').replace(/[^a-z0-9#\s]/g, ' ').split(/\s+/).filter(Boolean);
    const out = [];
    let run = [];
    const flush = () => {
      if (run.length) {
        let digits = '', hundreds = null, part = null;
        for (const word of run) {
          if (word === 'hundred') { hundreds = (part ?? 1) * 100; part = null; continue; }
          if (/^\d+$/.test(word)) { if (part != null) digits += part; part = null; digits += word; continue; }
          const value = numberWords[word];
          if (value >= 20 && value % 10 === 0) { if (part != null) digits += part; part = value; }
          else if (part != null && part >= 20 && part % 10 === 0 && value < 10) { part += value; }
          else { if (part != null) digits += part; part = value; }
        }
        if (hundreds != null) digits += String(hundreds + (part ?? 0));
        else if (part != null) digits += part;
        out.push(digits);
      }
      run = [];
    };
    for (const word of tokens) {
      if (/^\d+$/.test(word) || Object.hasOwn(numberWords, word) || (word === 'hundred' && run.length)) run.push(word);
      else { flush(); out.push(word); }
    }
    flush();
    return out.join(' ');
  }
  const stationWords = [['Tandoor', /\btandoor\w*|\bgrill\b/], ['Curry', /\bcurr(y|ies)\b|\bgrav(y|ies)\b/], ['Wok', /\bwok\b|\bstir fry\b/], ['Appetizers', /\bappeti[sz]ers?\b|\bstarters?\b/]];
  let voiceUndo = null;
  function voiceCommand(heard) {
    const text = spokenDigits(heard);
    const scope = state.orders.filter(order => state.dashboardBranch === 'all' || order.branchId === state.dashboardBranch);
    const kitchenTickets = scope.filter(order => order.ticketReleased && order.readyAt == null && active(order));
    const say = (reply, ok = false) => ({ reply, ok });
    const name = order => 'Order ' + order.id.replace(/^[A-Z]+-/, '');

    if (/\b(undo|go back|cancel that|wrong order|my mistake)\b/.test(text)) {
      if (!voiceUndo) return say('There is nothing to undo.');
      const index = state.orders.findIndex(order => order.id === voiceUndo.order.id);
      if (index < 0) return say('That order is no longer on the board.');
      state.orders[index] = voiceUndo.order;
      state.feed = voiceUndo.feed;
      const reply = name(voiceUndo.order) + ' is back to ' + statusLabel(voiceUndo.order).toLowerCase() + '.';
      voiceUndo = null;
      return say(reply, true);
    }

    const number = text.match(/\b\d{2,6}\b/)?.[0];
    const station = stationWords.find(([, match]) => match.test(text))?.[0] || '';
    const dish = dishes.find(item => text.includes(item.name.toLowerCase()))
      || dishes.find(item => item.name.toLowerCase().split(/\s+/).some(word => word.length > 3 && !['chicken', 'paneer', 'vegetable', 'masala', 'special'].includes(word) && new RegExp('\\b' + word + 's?\\b').test(text)));
    let order = null;
    if (number) {
      const matches = scope.filter(item => item.id.replace(/\D/g, '').endsWith(number)).sort((a, b) => Number(active(b)) - Number(active(a)) || b.createdAt - a.createdAt);
      order = matches[0];
      if (!order) return say(`I couldn’t find order ${number}.`);
    }

    // "What's next?" "How many tickets?" A short list the cook can hear.
    if (!order && /\b(what'?s next|next order|what('?s| is) (cooking|pending|left)|how many|tickets?|what do (we|i) have|anything (left|pending)|pending)\b/.test(text)) {
      if (!kitchenTickets.length) return say('No tickets in the kitchen right now.');
      const oldest = [...kitchenTickets].sort((a, b) => (a.prepAt ?? a.createdAt) - (b.prepAt ?? b.createdAt));
      return say(`${kitchenTickets.length} ticket${kitchenTickets.length === 1 ? '' : 's'} in the kitchen. Oldest is ${name(oldest[0]).toLowerCase()}, ${Math.max(0, state.now - (oldest[0].prepAt ?? oldest[0].createdAt))} minutes.`);
    }
    if (order && /\b(status|where is|where'?s|what about|how long|check)\b/.test(text)) {
      const age = Math.max(0, state.now - (order.prepAt ?? order.createdAt));
      return say(`${name(order)} is ${statusLabel(order).toLowerCase()}${active(order) ? `, ${age} minutes` : ''}.`);
    }

    const intent = /\bdelivered\b/.test(text) ? 'delivered'
      : /\b(out for delivery|dispatch(ed)?|courier|driver)\b/.test(text) ? 'out'
        : /\b(collected|picked up|handed (over|off)|hand ?off|given)\b/.test(text) ? 'collect'
          : /\b(acknowledge|arrived|is here|are here)\b/.test(text) ? 'acknowledge'
            : /\bbring(ing)?\b/.test(text) ? 'bring'
              : /\b(accept|approve)\b/.test(text) ? 'accept'
                : /\b(reject|decline)\b/.test(text) ? 'reject'
                  : /\b(ready|packed|pack it|bag it)\b/.test(text) ? 'ready'
                    : /\b(prepared|cooked|done|finished|complete|completed)\b/.test(text) ? 'done'
                      : /\b(start|begin|fire|cook|cooking|preparing|make)\b/.test(text) ? 'start' : '';
    if (!intent) return say(number ? `What should I do with ${name(order).toLowerCase()}? Say ready, done, or start.` : 'Say an order number and what happened, like “228 ready”.');

    // "Butter chicken done" with no number: the oldest ticket still waiting for that dish.
    if (!order && intent === 'done' && (dish || station)) {
      order = [...kitchenTickets].sort((a, b) => (a.prepAt ?? a.createdAt) - (b.prepAt ?? b.createdAt)).find(item => dish
        ? item.items[dish.id] && !item.dishesDone?.includes(dish.id) && !item.preparedStations?.includes(window.OwnerOperations.stationFor(dish))
        : dishes.some(d => item.items[d.id] && window.OwnerOperations.stationFor(d) === station) && !item.preparedStations?.includes(station));
      if (!order) return say(`No open ticket is waiting for ${dish ? dish.name.toLowerCase() : station.toLowerCase()}.`);
    }
    if (!order) return say('Which order? Say the number, like “228 ' + (intent === 'start' ? 'start' : intent === 'accept' ? 'accept' : 'ready') + '”.');

    if (!active(order)) return say(`${name(order)} is already ${statusLabel(order).toLowerCase()}.`);
    if (intent === 'reject') { state.selectedId = order.id; state.osNoSelection = false; openStaffAction('reject', order); return say(`Give a reason to reject ${name(order).toLowerCase()}.`); }

    const snapshot = { order: structuredClone(order), feed: structuredClone(state.feed) };
    const can = key => flowActions(order).some(([, step]) => step === key);
    const orderStations = () => dishes.filter(item => order.items[item.id]).map(window.OwnerOperations.stationFor).filter(name => name !== 'Packing');
    const finishStation = name => {
      order.preparedStations ||= [];
      if (!order.preparedStations.includes(name)) { order.preparedStations.push(name); addEvent('Staff', name + ' prepared', 'Marked by voice.', order); }
      if (orderStations().every(item => order.preparedStations.includes(item))) order.kdsPacking = true;
    };
    const startIfNeeded = () => {
      if (order.status === 'received') return false;
      if (order.status === 'confirmed') transition(order, 'prepare');
      return true;
    };
    let reply = '';
    switch (intent) {
      case 'accept':
        if (!can('accept')) return say(`${name(order)} is already ${statusLabel(order).toLowerCase()}.`);
        transition(order, 'accept'); reply = `${name(order)} accepted.`; break;
      case 'start':
        if (order.status === 'received') return say(`${name(order)} still needs to be accepted.`);
        if (order.status !== 'confirmed') return say(`${name(order)} is already ${statusLabel(order).toLowerCase()}.`);
        transition(order, 'prepare'); reply = `Started ${name(order).toLowerCase()}.`; break;
      case 'done': {
        if (order.readyAt != null) return say(`${name(order)} is already ${statusLabel(order).toLowerCase()}.`);
        if (!startIfNeeded()) return say(`${name(order)} still needs to be accepted.`);
        if (dish && order.items[dish.id]) {
          order.dishesDone ||= [];
          if (!order.dishesDone.includes(dish.id)) order.dishesDone.push(dish.id);
          const home = window.OwnerOperations.stationFor(dish);
          const mine = dishes.filter(item => order.items[item.id] && window.OwnerOperations.stationFor(item) === home).map(item => item.id);
          if (mine.every(id => order.dishesDone.includes(id))) finishStation(home);
          reply = `${dish.name} done for ${name(order).toLowerCase()}.`;
        } else if (station) {
          if (!orderStations().includes(station)) return say(`${name(order)} has nothing from ${station.toLowerCase()}.`);
          finishStation(station); reply = `${station} done for ${name(order).toLowerCase()}.`;
        } else {
          if (order.kdsPacking) return say(`${name(order)} is already in packing. Say “${order.id.replace(/\D/g, '')} packed” when it’s bagged.`);
          orderStations().forEach(finishStation); order.kdsPacking = true;
          reply = `${name(order)} prepared. It’s in packing.`;
        }
        if (order.kdsPacking && !reply.includes('packing')) reply += ' Everything is cooked, so it moved to packing.';
        break;
      }
      case 'ready':
        if (order.readyAt != null) return say(`${name(order)} is already ${statusLabel(order).toLowerCase()}.`);
        if (!startIfNeeded()) return say(`${name(order)} still needs to be accepted.`);
        orderStations().forEach(finishStation); order.kdsPacking = true;
        transition(order, 'ready');
        reply = `${name(order)} is packed and ${order.method === 'delivery' ? 'waiting for the courier' : order.method === 'curbside' ? 'ready for curbside' : 'ready for pickup'}.`;
        break;
      default: {
        const key = intent === 'collect' && order.method === 'delivery' ? 'out' : intent;
        if (!can(key)) return say(`${name(order)} is ${statusLabel(order).toLowerCase()}, so I can’t mark it ${{ out: 'out for delivery', delivered: 'delivered', collect: 'collected', acknowledge: 'arrived', bring: 'on its way out' }[key]} yet.`);
        transition(order, key);
        reply = `${name(order)} ${{ out: 'is out for delivery', delivered: 'is delivered', collect: 'is collected', acknowledge: 'arrival acknowledged', bring: 'is on its way to the car' }[key]}.`;
      }
    }
    addEvent('Staff', 'Voice update', `“${String(heard).slice(0, 80)}” · ${reply}`, order, 'voice-' + state.feed.length);
    voiceUndo = snapshot;
    return say(reply + ' Say undo if that was wrong.', true);
  }
  // Tap to talk, or hands-free (keeps listening) on the kitchen screen.
  function startVoice(continuous) {
    const voice = window.StaffVoice;
    if (!voice?.supported) { state.feedback = 'Voice needs Chrome, Edge or Safari.'; return render(); }
    if (voice.listening) { voice.stop(); state.voiceMode = ''; return render(); }
    state.voiceMode = continuous ? 'hands-free' : 'once';
    state.voiceHeard = '';
    voice.listen({
      continuous,
      onHeard: words => { const line = screen.querySelector('.os-voice-heard'); if (line) line.textContent = '“' + words + '”'; },
      onPhrase: words => {
        const result = voiceCommand(words);
        state.feedback = result.reply;
        state.voiceHeard = words;
        render();
        voice.speak(result.reply.replace(' Say undo if that was wrong.', ''));
        if (embedded) window.parent.postMessage({ type: 'palace-voice-done', from: 'board', heard: words, reply: result.reply, ok: result.ok }, targetOrigin);
      },
      onState: status => {
        if (status === 'listening') return render();
        if (status === 'blocked') state.feedback = 'The microphone is blocked. Allow it in the browser’s address bar, then try again.';
        if (status === 'missed' && state.voiceMode === 'once') state.feedback = 'I didn’t hear anything. Tap Speak and try again.';
        state.voiceMode = '';
        render();
      }
    });
  }

  const navigation = new Set(['start', 'menu', 'bag', 'checkout']);
  // Escape closes the order panel (an open "More" menu closes first).
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest?.('details[open]')) return;
    document.querySelector('#dashboard-order [data-action="os-close-detail"]')?.click();
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-owner-home]')) {
      rememberOwnerSession();
      return;
    }
    const control = event.target.closest('button');
    if (!control) return;
    if (control.dataset.view) {
      state.feedback = '';
      state.inspectedId = '';
      state.feedAudience = 'all';
      return go(control.dataset.view);
    }
    const { action, value } = control.dataset;
    if (!action) return;
    const order = selectedOrder();
    state.feedback = '';
    if (navigation.has(action)) return go('customer', action);
    if (flowActions(order || {}).some(([, key]) => key === action)) {
      if (embedded && action === 'ready') return;
      transition(order, action);
    } else switch (action) {
      case 'reset':
        review.saveOwnerSession(null);
        state = initialState();
        return go('customer', 'start');
      case 'new-order':
        state.customerId = '';
        state.bag = {};
        state.payment = 'none';
        return go('customer', 'start');
      case 'begin-order':
        if (customerOrder()) return go('customer', 'tracking');
        state.method = state.flowMethod;
        return go('customer', 'start');
      case 'flow-view':
        state.inspectedId = '';
        if (!embedded && value === 'dashboard') {
          rememberOwnerSession();
          location.assign('../owner-dashboard.html?panel=orders#owner-orders');
          return;
        }
        return go(value);
      case 'sample-shift': loadSampleShift(); break;
      case 'queue-filter': state.queueFilter = state.queueFilter === value ? 'all' : value; break;
      case 'clear-search': state.orderSearch = ''; break;
      case 'inspect-guest':
        state.previewGuestId = order.id;
        return go('guestPreview');
      case 'inspect-notifications':
      case 'inspect-payment':
        state.inspectedId = order.id;
        state.feedAudience = 'all';
        return go(action === 'inspect-payment' ? 'integration' : 'notifications');
      case 'clear-inspection': state.inspectedId = ''; break;
      case 'dashboard-return': return go('dashboard');
      case 'add':
      case 'remove': {
        const next = (state.bag[value] || 0) + (action === 'add' ? 1 : -1);
        if (next > 0) state.bag[value] = Math.min(99, next);
        else delete state.bag[value];
        render();
        const target = [...screen.querySelectorAll('[data-action]')].find(node =>
          node.dataset.action === (next === 0 ? 'add' : action) && node.dataset.value === value);
        target?.focus({ preventScroll: true });
        announcement.textContent = 'Bag updated.';
        return;
      }
      case 'guest':
      case 'sign-in':
        state.signedIn = action === 'sign-in';
        if (state.signedIn && state.savedVehicle) Object.assign(state.draft, state.savedVehicle);
        return go('customer', 'checkout');
      case 'pay-success': {
        if (state.step !== 'payment' || state.payment === 'pending') return;
        const result = state.paymentScenario;
        state.paymentScenario = 'approved';
        if (result === 'approved') return placeOrder();
        state.payment = result;
        break;
      }
      case 'resolve-payment':
        if (state.payment !== 'pending') return;
        if (value === 'approved') return placeOrder();
        state.payment = 'declined';
        break;
      case 'dashboard-mode':
        state.dashboardMode = value;
        state.queueFilter = 'all';
        state.orderSearch = '';
        break;
      case 'os-tab':
        state.osTab = value;
        state.queueFilter = 'all';
        state.osPages = {};
        state.osNoSelection = true;
        state.osDetail = '';
        break;
      case 'os-detail': state.osDetail = value; break;
      // Kitchen order view: the status strip filters the slides; pressing the pressed step shows all again.
      case 'os-flow': state.osFlow = state.osFlow === value ? 'all' : value; break;
      // One tap for the whole order: every station prepared, so it moves to Packing (like saying "228 done").
      case 'os-prepare-all': {
        const target = scopedOrder(value);
        if (!target || !target.ticketReleased || !active(target) || target.readyAt != null || target.kdsPacking) return;
        const stations = [...new Set(dishes.filter(dish=>target.items[dish.id]).map(window.OwnerOperations.stationFor).filter(name=>name!=='Packing'))];
        target.preparedStations ||= [];
        stations.forEach(name => { if (!target.preparedStations.includes(name)) target.preparedStations.push(name); });
        target.kdsPacking = true;
        addEvent('Staff','All dishes prepared','Every station checked off; moved to packing.',target);
        state.selectedId = value;
        break;
      }
      case 'os-expand-lane':
        state.osExpandedLanes ||= [];
        state.osExpandedLanes = state.osExpandedLanes.includes(value)
          ? state.osExpandedLanes.filter(key=>key!==value) : [...state.osExpandedLanes,value];
        break;
      case 'os-page': {
        const [key,page] = value.split('|');
        state.osPages ||= {};
        state.osPages[key] = Math.max(1,Number(page)||1);
        break;
      }
      case 'os-close-detail': state.osNoSelection = true; break;
      case 'os-refresh': break;
      case 'os-kitchen':
        if (embedded) window.parent.postMessage({type:'palace-owner-route',page:'kitchen',order:value},targetOrigin);
        return;
      case 'os-create-order':
        state.branchId = state.branches[state.dashboardBranch] ? state.dashboardBranch : 'richmond';
        state.customerId = '';
        state.bag = {};
        state.time = 'asap';
        state.payment = 'none';
        return go('customer','start');
      case 'os-print': window.print(); return;
      case 'os-export': csvExport(); return;
      case 'os-fullscreen':
        if (document.fullscreenElement) document.exitFullscreen?.();
        else screen.requestFullscreen?.().catch(()=>{});
        return;
      case 'os-timers': state.osTimers = state.osTimers === false; break;
      case 'os-voice': return startVoice(false);
      case 'os-voice-handsfree': return startVoice(true);
      case 'os-location':
        state.settingsBranch = state.dashboardBranch;
        state.osPreviousMode = state.dashboardMode;
        state.dashboardMode = 'settings';
        break;
      case 'os-location-back': state.dashboardMode = state.osPreviousMode || 'orders'; break;
      case 'os-delivery-zones': {
        const branch = state.branches[state.dashboardBranch];
        if (!branch) return;
        modal.innerHTML = `<form class="stack" data-form="os-delivery-zone"><h2 id="modal-title">Delivery Zones</h2><p class="muted">${safe(branch.name)} · Demo configuration</p>
          ${field('Zone name','name',branch.demoZone || 'Local demo zone','required maxlength="80"')}
          ${field('Dispatch instructions','notes',branch.demoZoneNotes || '','maxlength="160"')}
          <label class="check"><input name="enabled" type="checkbox"${branch.delivery?' checked':''}> Accept delivery orders in this demo session</label>
          <div class="between">${button('Cancel','close-modal')}${submit('Save Zone')}</div></form>`;
        modal.showModal();
        return;
      }
      case 'os-refund-policy':
        modal.innerHTML = `<section class="stack"><h2 id="modal-title">Demo Refund Policy</h2><p>Review the captured total, enter a full or partial refund amount and add a reason. The simulated payment stays pending until confirmation.</p><p>Live provider refund permissions and reconciliation are disconnected.</p>${button('Close','close-modal')}</section>`;
        modal.showModal();
        return;
      case 'os-case': {
        const eligible = state.orders.filter(order=>scopedOrder(order.id));
        modal.innerHTML = `<form class="stack" data-form="os-case"><h2 id="modal-title">Create Exception</h2>
          ${select('Order','orderId',[['','Select an order'],...eligible.map(order=>[order.id,order.id+' · '+order.name])],order?.id || '','required')}
          ${select('Issue type','type',[['Item issue','Item issue'],['Dispute','Dispute'],['Order modification','Order modification'],['Delivery issue','Delivery issue']],'Item issue')}
          <label class="field">Issue details<textarea name="reason" required maxlength="300"></textarea></label>
          <div class="between">${button('Cancel','close-modal')}${submit('Create Exception')}</div></form>`;
        modal.showModal();
        return;
      }
      case 'os-resolve-case':
        if (!order || order.payment==='Refund pending' || order.exceptionResolvedAt!=null) return;
        order.exceptionResolvedAt = state.now;
        addEvent('Staff','Exception resolved','Case closed in the demo workspace.',order);
        break;
      case 'os-order-action': {
        const [id,key] = value.split('|');
        const target = scopedOrder(id);
        if (!target || key === 'ready' || (key!=='reject' && !flowActions(target).some(([,candidate])=>candidate===key))) return;
        state.selectedId = id;
        if (key === 'reject') { if (target.status==='received') openStaffAction('reject',target); return; }
        transition(target,key);
        break;
      }
      // One dish at a time: the cook taps each dish as it's done; the last one marks the station prepared.
      case 'os-dish-done': {
        const [id,dishId,station] = value.split('|');
        const target = scopedOrder(id);
        if (!target || !target.ticketReleased || !active(target) || target.readyAt != null || !target.items[dishId]) return;
        target.dishesDone ||= [];
        target.dishesDone = target.dishesDone.includes(dishId) ? target.dishesDone.filter(item=>item!==dishId) : [...target.dishesDone, dishId];
        const mine = dishes.filter(dish=>target.items[dish.id]&&window.OwnerOperations.stationFor(dish)===station).map(dish=>dish.id);
        if (mine.length && mine.every(item=>target.dishesDone.includes(item))) {
          target.preparedStations ||= [];
          if (!target.preparedStations.includes(station)) { target.preparedStations.push(station); addEvent('Staff',station+' prepared','Every dish at this station checked off.',target); }
          const stations = dishes.filter(dish=>target.items[dish.id]).map(window.OwnerOperations.stationFor).filter(name=>name!=='Packing');
          if (stations.every(name=>target.preparedStations.includes(name))) target.kdsPacking = true;
        }
        state.selectedId = id;
        break;
      }
      case 'os-prepare-station': {
        const [id,station] = value.split('|');
        const target = scopedOrder(id);
        if (!target || !target.ticketReleased || !active(target) || target.readyAt != null ||
            !dishes.some(dish=>target.items[dish.id]&&window.OwnerOperations.stationFor(dish)===station)) return;
        target.preparedStations ||= [];
        if (!target.preparedStations.includes(station)) {
          target.preparedStations.push(station);
          addEvent('Staff',station+' prepared','Station items checked off.',target);
        }
        const stations = dishes.filter(dish=>target.items[dish.id]).map(window.OwnerOperations.stationFor).filter(name=>name!=='Packing');
        if (stations.every(name=>target.preparedStations.includes(name))) target.kdsPacking = true;
        state.selectedId = id;
        break;
      }
      case 'os-move-packing': {
        if (!order?.ticketReleased || order.readyAt != null || !active(order)) return;
        const stations = dishes.filter(dish=>order.items[dish.id]).map(window.OwnerOperations.stationFor).filter(name=>name!=='Packing');
        if (!stations.every(name=>order.preparedStations?.includes(name))) return;
        order.kdsPacking = true;
        addEvent('Staff','Moved to packing','All station items prepared.',order);
        break;
      }
      case 'os-note':
      case 'os-driver':
      case 'os-refund': return openStaffAction(action.slice(3),order);
      case 'select-order':
        // The detail panel opens only when an order is clicked; clicking the open order again closes it.
        if (state.selectedId === value && !state.osNoSelection) { state.osNoSelection = true; break; }
        state.selectedId = value; state.osNoSelection = false; state.osDetail = ''; break;
      case 'advance': advance(Number(value)); break;
      case 'arrival':
      case 'edit-vehicle': return openModal(action, customerOrder());
      case 'issue': if (order && active(order)) return openModal(action,order); return;
      case 'close-modal': return modal.close();
      case 'switch-pickup': {
        if (!active(order)) return;
        order.method = 'pickup';
        order.arrivedAt = null;
        order.ackAt = null;
        if (order.readyAt != null) order.status = 'ready';
        customerMessage(order, 'Switched to inside pickup', 'Collect your order inside the restaurant.');
        break;
      }
      case 'refund':
        if (!order || order.payment !== 'Refund pending') return;
        const refundedAmount = order.refundAmount ?? order.cost.total;
        order.payment = 'Refunded';
        addEvent('Payment', 'Refund verified', money(refundedAmount), order);
        customerMessage(order, 'Refund confirmed', 'The refund was issued to the original payment method.');
        break;
    }
    render();
    if (action === 'select-order' && matchMedia('(max-width: 700px)').matches) {
      screen.querySelector('#dashboard-order')?.focus();
      return;
    }
    const replacement = [...screen.querySelectorAll('button[data-action]')].find(node =>
      node.dataset.action === action && node.dataset.value === value && !node.disabled);
    (replacement || screen.querySelector('article .primary') || screen).focus({ preventScroll: true });
  });

  document.addEventListener('change', event => {
    const control = event.target;
    const key = control.dataset.change;
    if (!key) return;
    switch (key) {
      case 'branch': state.branchId = control.value; break;
      case 'channel': Object.assign(state.draft, Object.fromEntries(new FormData(control.form))); break;
      default: state[key] = control.value;
    }
    if (key === 'method' || key === 'spice' || key === 'time') return;
    render();
    screen.querySelector(`[data-change="${key}"]`)?.focus({ preventScroll: true });
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    const type = form.dataset.form;
    if (!type) return;
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    switch (type) {
      case 'start': return go('customer', 'menu');
      case 'order-search':
        state.orderSearch = fields.orderSearch;
        render();
        screen.querySelector('[name="orderSearch"]').focus({ preventScroll: true });
        return;
      case 'os-pack': {
        const target = scopedOrder(fields.orderId);
        if (!target?.kdsPacking || target.readyAt != null || !flowActions(target).some(([,action])=>action==='ready')) return;
        transition(target,'ready');
        addEvent('Staff','Packing checklist complete','Items, modifiers, packaging and quality checked.',target);
        state.selectedId = target.id;
        break;
      }
      case 'os-case': {
        const target = scopedOrder(fields.orderId);
        if (!target || !fields.reason.trim()) return;
        target.exceptionType = fields.type;
        target.delay = fields.reason.trim();
        target.exceptionResolvedAt = null;
        state.osTab = 'all';
        state.selectedId = target.id;
        state.osNoSelection = false;
        addEvent('Staff','Exception created',target.delay,target,'case-'+state.now+'-'+target.delay);
        modal.close();
        break;
      }
      case 'os-delivery-zone': {
        const zone = state.branches[state.dashboardBranch];
        if (!zone || !fields.name.trim()) return;
        zone.demoZone = fields.name.trim();
        zone.demoZoneNotes = fields.notes.trim();
        zone.delivery = fields.enabled === 'on';
        modal.close();
        break;
      }
      case 'os-staff': {
        const target = scopedOrder(fields.orderId);
        if (!target) return;
        if (fields.action === 'note' && fields.note.trim()) {
          target.ownerNotes ||= [];
          target.ownerNotes.push({text:fields.note.trim(),at:state.now});
        }
        if (fields.action === 'reject' && target.status === 'received' && fields.reason.trim()) cancel(target,fields.reason.trim());
        if (fields.action === 'driver' && active(target) && target.method === 'delivery' && window.OwnerOperations.driverNames.includes(fields.driver)) {
          target.driver = fields.driver;
          addEvent('Staff','Demo driver assigned',fields.driver,target,'driver-'+fields.driver);
        }
        if (fields.action === 'refund' && target.payment === 'Paid' && fields.note.trim()) {
          const amount = Math.round(Number(fields.amount)*100);
          if (!(amount > 0 && amount <= target.cost.total)) return;
          target.refundAmount = amount;
          target.payment = 'Refund pending';
          target.delay ||= fields.note.trim();
          addEvent('Payment','Refund requested',money(amount)+' · '+fields.note.trim(),target);
        }
        modal.close();
        break;
      }
      case 'checkout':
        Object.assign(state.draft, fields);
        if (fields.save && state.signedIn) {
          const { make, model, color, plate, instructions } = fields;
          state.savedVehicle = { make, model, color, plate, instructions };
        }
        state.payment = 'none';
        return go('customer', 'payment');
      case 'settings': {
        const branch = state.branches[state.settingsBranch];
        Object.assign(branch, {
          curbside: fields.curbside === 'on', paused: fields.paused === 'on', arrivalAlerts: fields.arrivalAlerts === 'on',
          open: fields.open, close: fields.close, parking: fields.parking, spots: fields.spots, handoff: Number(fields.handoff),
          escalation: Number(fields.escalation), capacity: Number(fields.capacity), minimum: Number(fields.minimum), busy: Number(fields.busy)
        });
        state.feedback = `Settings saved for ${branch.name} in this demo.`;
        break;
      }
      case 'arrival':
      case 'edit-vehicle': {
        const order = customerOrder();
        if (!order || !active(order)) break;
        const { make, model, color, plate, instructions } = fields;
        order.vehicle = { make, model, color, plate, instructions };
        if (type === 'arrival' && order.arrivedAt == null) {
          order.arrivedAt = state.now;
          order.spot = fields.spot ? fields.spot === 'Other' ? 'Other parking area' : 'Spot ' + fields.spot : '';
          if (order.readyAt != null) order.status = 'arrived';
          const branch = state.branches[order.branchId];
          addEvent('Staff', branch.arrivalAlerts ? 'Curbside arrival · alert' : 'Curbside arrival · queue only',
            `${vehicleText(order.vehicle)} · ${order.spot || 'No spot entered'}`, order);
          customerMessage(order, 'You’re checked in', 'Please stay in your vehicle.');
        } else addEvent('Staff', 'Vehicle details updated', vehicleText(order.vehicle), order, 'vehicle-' + state.now);
        modal.close();
        break;
      }
      case 'issue': {
        const order = selectedOrder();
        if (!order || !active(order)) break;
        if (fields.resolution === 'cancel') cancel(order, fields.reason);
        else {
          order.delay = fields.reason;
          order.eta += Number(fields.minutes);
          customerMessage(order, 'Updated estimated time', `${fields.reason} · ${clock(order.eta)} ET.`, 'eta-' + order.eta);
          if (fields.resolution === 'credit' && !order.compensation) {
            order.compensation = 'Demo service credit issued.';
            customerMessage(order, 'Service credit issued', 'A manager applied a sample credit to this order.');
          }
        }
        modal.close();
        break;
      }
    }
    render();
  });

  function openQueue({ status, queue, station, order, branch }) {
    state.view = 'dashboard';
    const surface = status === 'attention' ? 'exceptions' : queue === 'curbside' ? 'pickup-handoff' : queue;
    state.dashboardMode = embedded && Object.hasOwn(window.OwnerOperations.views,surface) ? surface
      : Object.hasOwn(methodNames,queue) ? queue : 'orders';
    state.queueFilter = embedded && status === 'attention' ? 'all' : Object.hasOwn(queueStages, status) ? status : 'all';
    state.osTab = queue === 'pickup' ? 'pickup' : 'all';
    state.osPages = {};
    state.osExpandedLanes = [];
    state.osDetail = '';
    state.osNoSelection = true;
    state.osMethod = 'all';
    state.osSource = 'all';
    state.osDriver = 'all';
    state.osDay = 'today';
    state.osZone = 'all';
    state.osStation = ['Tandoor', 'Curry', 'Wok', 'Appetizers', 'Packing'].includes(station) ? station : 'all';
    state.osPriority = 'all';
    state.orderSearch = '';
    if (branch === 'all' || Object.hasOwn(state.branches, branch)) state.dashboardBranch = branch;
    const selected = state.orders.find(item => item.id === order && (state.dashboardBranch === 'all' || item.branchId === state.dashboardBranch));
    if (selected) {
      state.selectedId = selected.id;
      state.osNoSelection = false; // opened from a link to this order, so show it
      if (!embedded) state.dashboardMode = 'orders';
      if (embedded && state.dashboardMode==='orders' && !active(selected)) state.osTab = selected.status==='cancelled'?'cancelled':'completed';
      state.queueFilter = 'all';
    } else state.selectedId = '';
  }

  if (entry.get('view') === 'dashboard') {
    state.view = 'dashboard';
    if (!resumed || !state.orders.length || state.sampleShiftLoaded) loadSampleShift();
    openQueue(Object.fromEntries(entry));
  } else if (entry.get('view') === 'flow') state.view = 'flow';
  if (embedded) {
    addEventListener('message', event => {
      if (event.source !== window.parent || (!localFile && event.origin !== location.origin)) return;
      // Spoken or typed in the Ask AI bar ("accept 226"): the board takes the step and says what it did.
      if (event.data?.type === 'palace-voice' && typeof event.data.text === 'string') {
        const heard = event.data.text.slice(0, 200);
        const result = voiceCommand(heard);
        state.feedback = result.reply;
        render();
        window.parent.postMessage({ type: 'palace-voice-done', from: 'assistant', heard, reply: result.reply, ok: result.ok }, targetOrigin);
        return;
      }
      if (event.data?.type !== 'palace-open-queue') return;
      openQueue(event.data);
      render();
      screen.focus({ preventScroll: true });
    });
    new ResizeObserver(() => {
      window.parent.postMessage({ type: 'palace-queue-height', height: Math.ceil(document.body.getBoundingClientRect().height) }, targetOrigin);
    }).observe(document.body);
  }
  render();
})();
