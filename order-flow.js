(() => {
  const KEY = 'palace-order-layout';
  const DEMO = 'layout-dummy-1';
  const main = document.querySelector('#main');
  const live = document.querySelector('#live');
  const R = window.Restaurant;
  const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((cents || 0) / 100);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const methods = {
    pickup: ['Pickup', 'Collect the order inside.'],
    curbside: ['Curbside', 'Stay in the car. The order comes out.'],
    delivery: ['Delivery', 'Send the order to an address.']
  };
  const sample = [
    { key: 'sample-butter', name: 'Butter Chicken', options: ['Medium'], quantity: 1, unit: 1695, station: 'Hot kitchen' },
    { key: 'sample-tikka', name: 'Chicken Tikka Masala', options: ['Mild'], quantity: 1, unit: 1695, station: 'Hot kitchen' },
    { key: 'sample-naan', name: 'Garlic Naan', options: [], quantity: 2, unit: 450, station: 'Tandoor' },
    { key: 'sample-samosa', name: 'Vegetable Samosa (2)', options: [], quantity: 1, unit: 500, station: 'Hot kitchen' },
    { key: 'sample-lassi', name: 'Mango Lassi', options: [], quantity: 1, unit: 595, station: 'Drinks' },
    { key: 'sample-jamun', name: 'Gulab Jamun (2)', options: [], quantity: 1, unit: 595, station: 'Hot kitchen' }
  ];
  const guestDemo = {
    name: 'Jordan Lee', phone: '7185550142', email: 'jordan.lee@example.com', channel: 'sms', consent: true,
    address: '120-14 Liberty Ave, South Richmond Hill, NY 11419', make: 'Toyota', model: 'Camry', color: 'Silver',
    plate: 'NYK 4821', notes: 'Blue Camry near the side entrance.'
  };

  const minutesAgo = minutes => Date.now() - minutes * 60000;
  const minutesFromNow = minutes => Date.now() + minutes * 60000;
  const line = (item, packed = false) => ({ ...item, packed });

  function demoOrders() {
    return [
      {
        id: 'RH-1842', method: 'curbside', when: 'asap',
        guest: { ...guestDemo },
        lines: sample.slice(0, 4).map(item => line(item)),
        status: 'received', paymentLabel: 'Payment received · awaiting restaurant acceptance',
        createdAt: minutesAgo(3), promise: minutesFromNow(37), eta: minutesFromNow(37),
        delay: '', exception: '', arrivedAt: null, ackAt: null, readyAt: null, claimedBy: '', courier: '', spot: ''
      },
      {
        id: 'RH-1847', method: 'pickup', when: 'asap',
        guest: { name: 'Amina Shah', phone: '3475550188', email: 'amina.shah@example.com', channel: 'sms', address: '', make: '', model: '', color: '', plate: '', notes: '' },
        lines: [line(sample[1], true), line(sample[2]), line({ key: 'sample-chai', name: 'Masala Chai', options: [], quantity: 2, unit: 350, station: 'Drinks' })],
        status: 'preparing', paymentLabel: 'Payment received',
        createdAt: minutesAgo(18), promise: minutesFromNow(17), eta: minutesFromNow(17),
        delay: '', exception: '', arrivedAt: null, ackAt: null, readyAt: null, claimedBy: '', courier: '', spot: ''
      },
      {
        id: 'RH-1851', method: 'curbside', when: 'asap',
        guest: { name: 'Marcus Chen', phone: '9175550133', email: 'marcus.chen@example.com', channel: 'sms', address: '', make: 'Honda', model: 'CR-V', color: 'Black', plate: 'NYB 2290', notes: 'Hazards on.' },
        lines: [line(sample[0], true), line(sample[2], true), line(sample[4], true)],
        status: 'arrived', paymentLabel: 'Payment received',
        createdAt: minutesAgo(32), promise: minutesFromNow(8), eta: minutesFromNow(8),
        delay: '', exception: '', arrivedAt: minutesAgo(4), ackAt: null, readyAt: minutesAgo(6), claimedBy: '', courier: '', spot: '4'
      },
      {
        id: 'RH-1856', method: 'delivery', when: 'later',
        guest: { name: 'Priya Nair', phone: '6465550194', email: 'priya.nair@example.com', channel: 'email', address: '88-12 101st Ave, Ozone Park, NY 11416', make: '', model: '', color: '', plate: '', notes: 'Ring the bell twice.' },
        lines: [line(sample[0], true), line(sample[3], true), line(sample[5], true)],
        status: 'ready', paymentLabel: 'Payment received',
        createdAt: minutesAgo(41), promise: minutesFromNow(12), eta: minutesFromNow(12),
        delay: '', exception: '', arrivedAt: null, ackAt: null, readyAt: minutesAgo(3), claimedBy: '', courier: '', spot: ''
      },
      {
        id: 'RH-1860', method: 'pickup', when: 'asap',
        guest: { name: 'Elena Ruiz', phone: '7185550166', email: 'elena.ruiz@example.com', channel: 'web', address: '', make: '', model: '', color: '', plate: '', notes: '' },
        lines: [line(sample[2], true), line(sample[4], true)],
        status: 'collected', paymentLabel: 'Payment received',
        createdAt: minutesAgo(70), promise: minutesAgo(35), eta: minutesAgo(35),
        delay: '', exception: '', arrivedAt: null, ackAt: null, readyAt: minutesAgo(38), claimedBy: '', courier: '', spot: ''
      },
      {
        id: 'RH-1863', method: 'delivery', when: 'asap',
        guest: { name: 'Omar Khan', phone: '9295550117', email: 'omar.khan@example.com', channel: 'sms', address: '104-22 Jamaica Ave, Richmond Hill, NY 11418', make: '', model: '', color: '', plate: '', notes: 'Leave with doorman.' },
        lines: [line(sample[1], true), line(sample[2], true), line(sample[4], true)],
        status: 'out', paymentLabel: 'Payment received',
        createdAt: minutesAgo(48), promise: minutesFromNow(6), eta: minutesFromNow(21),
        delay: 'Kitchen backlog', exception: 'Courier running late. Guest notified of the revised estimate.',
        arrivedAt: null, ackAt: null, readyAt: minutesAgo(11), claimedBy: '', courier: 'Assigned', spot: ''
      }
    ];
  }

  const blank = () => ({
    demo: DEMO,
    view: new URLSearchParams(location.search).get('view') || 'guest',
    step: 'fulfill',
    method: 'curbside',
    when: 'asap',
    slot: '18:30',
    guest: { ...guestDemo },
    payment: 'none',
    orders: demoOrders(),
    selected: 'RH-1842',
    trackId: 'RH-1851',
    role: 'manager',
    staffName: 'Alex Rivera',
    board: 'queue',
    ui: 'ready'
  });

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!saved || saved.demo !== DEMO || !Array.isArray(saved.orders) || !saved.orders.length) return blank();
      return { ...blank(), ...saved, guest: { ...guestDemo, ...saved.guest } };
    } catch { return blank(); }
  };
  let state = load();
  const requested = new URLSearchParams(location.search).get('view');
  state.view = requested === 'track' || requested === 'staff' ? requested : 'guest';
  const roleParam = new URLSearchParams(location.search).get('role');
  if (['owner', 'manager', 'kitchen', 'runner', 'dispatcher', 'finance'].includes(roleParam)) state.role = roleParam;
  if (state.view === 'staff' && state.role === 'owner') {
    location.replace('owner-dashboard.html');
    return;
  }
  if (state.view === 'guest' && state.step === 'track') state.step = 'fulfill';
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const say = text => { live.textContent = text; };
  const orders = () => state.orders || [];
  const orderBy = id => orders().find(item => item.id === id) || null;
  const selected = () => orderBy(state.selected) || orders()[0] || null;
  const tracked = () => orderBy(state.trackId) || selected();
  const active = order => order && !['collected', 'delivered', 'cancelled'].includes(order.status);

  function bagLines() {
    return { sample: true, lines: sample };
  }
  const subtotal = lines => lines.reduce((sum, item) => sum + item.unit * item.quantity, 0);
  const branch = () => R?.branch || { name: 'Richmond Hill', street: '118-06 Atlantic Ave', city: 'South Richmond Hill', phoneLabel: '(718) 846-1800' };
  const address = () => [branch().street, branch().city, branch().state, branch().postalCode].filter(Boolean).join(', ');
  const clock = value => new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const elapsed = value => Math.max(0, Math.round((Date.now() - value) / 60000));

  function itemRow(item, detail) {
    return `<li><span><span class="qty">${item.quantity}</span>${esc(item.name)}${detail ? `<br><small>${detail}</small>` : item.options?.length ? `<br><small>${esc(item.options.join(', '))}</small>` : ''}</span><strong>${money(item.unit * item.quantity)}</strong></li>`;
  }

  function summary(lines, order, compact) {
    const total = subtotal(lines);
    return `<aside class="summary">
      <div class="summary-head"><h2>Your order</h2><p>${esc(branch().name)} · ${esc(methods[order?.method || state.method][0])}</p></div>
      <div class="summary-body">
        ${compact ? `<p class="muted">${lines.length} sample dishes in the bag.</p>` : `<ul class="items">${lines.map(item => itemRow(item)).join('')}</ul>`}
        <p class="total"><span>Subtotal</span><strong>${money(total)}</strong></p>
        <p class="muted">Sample prices for the layout. Tax, fees, and the final total are confirmed on the payment step.</p>
      </div>
    </aside>`;
  }

  function pageHead(kicker, title, lead) {
    return `<div class="page-head"><div><p class="kicker">${kicker}</p><h1>${title}</h1><p class="lead">${lead}</p></div>
      <button type="button" class="text-btn" data-reset-demo>Reload sample orders</button></div>`;
  }

  function checkoutSteps() {
    const list = [['fulfill', 'Handoff'], ['bag', 'Bag'], ['checkout', 'Details'], ['pay', 'Payment']];
    const current = Math.max(0, list.findIndex(([id]) => id === state.step));
    return `<ol class="steps" aria-label="Checkout steps">${list.map(([id, label], index) =>
      `<li class="${index < current ? 'done' : ''}" ${index === current ? 'aria-current="step"' : ''}><span>${index + 1}</span>${label}</li>`).join('')}</ol>`;
  }

  function guest() {
    const bag = bagLines();
    if (state.step === 'fulfill') return fulfill();
    if (state.step === 'bag') return bagStep(bag);
    if (state.step === 'checkout') return checkout(bag);
    if (state.step === 'pay') return pay(bag);
    return track();
  }

  function fulfill() {
    const bag = bagLines();
    return `${pageHead('Guest order', 'How should we hand this over?', 'Choose pickup, curbside, or delivery for Richmond Hill.')}
      ${checkoutSteps()}
      <div class="layout"><div class="stack">
        <div class="choices">${Object.entries(methods).map(([id, [name, copy]]) =>
          `<button type="button" class="choice" data-method="${id}" aria-pressed="${state.method === id}"><strong>${name}</strong><small>${copy}</small></button>`).join('')}</div>
        <div class="panel stack">
          <div class="timing">
            <button type="button" class="btn ${state.when === 'asap' ? 'primary' : ''}" data-when="asap">As soon as possible</button>
            <button type="button" class="btn ${state.when === 'later' ? 'primary' : ''}" data-when="later">Schedule a time</button>
          </div>
          ${state.when === 'later' ? `<label class="field">Ready time<input type="time" data-slot value="${esc(state.slot)}"></label>` : ''}
          <div class="row"><button type="button" class="btn brass" data-go="bag">Review the bag</button></div>
        </div>
      </div>${summary(bag.lines)}</div>`;
  }

  function bagStep(bag) {
    return `${pageHead('Your order', 'Review the bag', 'Sample dishes for the layout. Prices here are preview amounts, not a live quote.')}
      ${checkoutSteps()}
      <div class="layout"><section class="panel stack">
        <ul class="items">${bag.lines.map(item => itemRow(item, esc(item.station) + (item.options?.length ? ' · ' + esc(item.options.join(', ')) : ''))).join('')}</ul>
        <div class="row"><button type="button" class="btn" data-go="fulfill">Back</button><button type="button" class="btn brass" data-go="checkout">Continue as guest</button></div>
      </section>${summary(bag.lines, null, true)}</div>`;
  }

  function checkout(bag) {
    const g = state.guest;
    return `${pageHead('Guest checkout', 'Contact and handoff', 'Sample guest details are filled in so you can see the form. No account is required.')}
      ${checkoutSteps()}
      <div class="layout"><form class="panel stack" id="checkoutForm">
        <div class="cols">
          <label class="field">Name<input name="name" required maxlength="60" value="${esc(g.name)}" autocomplete="name"></label>
          <label class="field">Mobile number<input name="phone" required maxlength="24" value="${esc(g.phone)}" autocomplete="tel"></label>
        </div>
        <label class="field">Order updates<select name="channel">
          <option value="sms"${g.channel === 'sms' ? ' selected' : ''}>Text message</option>
          <option value="email"${g.channel === 'email' ? ' selected' : ''}>Email</option>
          <option value="web"${g.channel === 'web' ? ' selected' : ''}>Tracking page only</option>
        </select></label>
        <label class="field">Email<input name="email" type="email" maxlength="100" value="${esc(g.email)}" autocomplete="email"></label>
        ${g.channel === 'sms' ? `<label class="check"><input name="consent" type="checkbox" required ${g.consent ? 'checked' : ''}><span>I agree to receive texts about this order. Marketing messages stay separate.</span></label>` : ''}
        ${state.method === 'delivery' ? `<label class="field">Delivery address<input name="address" required maxlength="140" value="${esc(g.address)}" autocomplete="street-address"></label>` : ''}
        ${state.method === 'curbside' ? `<div class="cols">
          <label class="field">Make<input name="make" required maxlength="40" value="${esc(g.make)}"></label>
          <label class="field">Model<input name="model" required maxlength="40" value="${esc(g.model)}"></label>
          <label class="field">Color<input name="color" required maxlength="30" value="${esc(g.color)}"></label>
          <label class="field">Plate, optional<input name="plate" maxlength="16" value="${esc(g.plate)}"></label>
        </div><label class="field">Parking notes<textarea name="notes" maxlength="180">${esc(g.notes)}</textarea></label>` : ''}
        <div class="row"><button type="button" class="btn" data-go="bag">Back</button><button class="btn brass" type="submit">Continue to payment</button></div>
      </form>${summary(bag.lines)}</div>`;
  }

  function pay(bag) {
    const checking = state.payment === 'checking';
    const declined = state.payment === 'declined';
    return `${pageHead('Payment', checking ? 'Checking payment' : 'Secure payment', checking ? 'The order stays in checking until payment is verified. A browser return is not treated as payment.' : 'Hosted checkout layout. Card details stay with the payment provider. Use the preview actions to see each outcome.')}
      ${checkoutSteps()}
      <div class="layout"><section class="panel stack">
        ${declined ? '<p class="notice warn">Payment declined. The bag is unchanged and no order was created.</p>' : ''}
        ${checking ? '<p class="notice">Payment is still being checked. The guest can leave this page and return.</p>' : ''}
        <div class="pay-card">
          <div class="pay-amount"><span>Sample subtotal</span><strong>${money(subtotal(bag.lines))}</strong></div>
          <p class="muted">Tax, fees, and the final total are confirmed on the live payment page. No card is charged in this preview.</p>
          <p>${esc(state.guest.name)} · ${esc(methods[state.method][0])}</p>
        </div>
        <div class="row">
          <button type="button" class="btn brass" data-pay="received">Show approved layout</button>
          <button type="button" class="btn" data-pay="checking">Show checking layout</button>
          <button type="button" class="btn" data-pay="declined">Show declined layout</button>
        </div>
        <button type="button" class="btn" data-go="checkout">Back to checkout</button>
      </section>${summary(bag.lines)}</div>`;
  }

  function statusLabel(order) {
    const labels = {
      received: 'Order received', confirmed: 'Order accepted', preparing: 'Preparing your food',
      ready: order.method === 'curbside' ? 'Ready for curbside pickup' : order.method === 'delivery' ? 'Ready for courier pickup' : 'Ready for pickup',
      arrived: 'You’re checked in', bringing: 'Bringing your order out', collected: 'Order collected',
      out: 'Out for delivery', delivered: 'Delivered', cancelled: 'Order cancelled'
    };
    return labels[order.status] || order.status;
  }

  function track() {
    const order = tracked();
    if (!order) return `${pageHead('Tracking', 'No order to track', 'Reload the sample orders to fill this page.')}<div class="empty"><p>No sample order is selected.</p></div>`;
    const steps = ['received', 'confirmed', 'preparing', 'ready', ...(order.method === 'curbside' ? ['arrived', 'bringing', 'collected'] : order.method === 'delivery' ? ['out', 'delivered'] : ['collected'])];
    const current = steps.indexOf(order.status === 'arrived' && order.readyAt == null ? 'preparing' : order.status);
    const early = order.arrivedAt && !order.readyAt;
    return `${pageHead('Tracking', 'Follow your order', 'Choose a sample order to see the matching status layout.')}
      <div class="orderswitch">${orders().map(item => `<button type="button" data-track="${item.id}" aria-pressed="${item.id === order.id}"><strong>${esc(item.id)}</strong><small>${esc(item.guest.name)}</small></button>`).join('')}</div>
      <div class="status-hero"><div><p class="kicker">${esc(order.id)} · ${esc(methods[order.method][0])} · ${esc(order.guest.name)}</p><h2>${esc(statusLabel(order))}</h2><p>${order.status === 'received' ? 'The restaurant has the order and has not accepted it yet.' : 'Follow this page for the latest status.'}</p></div><div><span class="chip ${order.status === 'received' ? 'warn' : 'good'}">${esc(order.paymentLabel)}</span><p>Promised ${esc(clock(order.promise))}</p></div></div>
      <div class="layout"><section class="panel stack">
        ${order.eta !== order.promise ? `<p class="notice warn">Updated estimate ${esc(clock(order.eta))}. ${esc(order.delay || 'The restaurant revised the time.')}. The original promise stays on the receipt.</p>` : ''}
        <ol class="timeline">${steps.map((step, index) => `<li class="${index < current ? 'done' : ''}" ${index === current ? 'aria-current="step"' : ''}><span class="dot" aria-hidden="true"></span><span>${esc(statusLabel({ ...order, status: step }))}</span></li>`).join('')}</ol>
        <div><h2>${esc(branch().name)}</h2><p>${esc(address())}</p>
          <div class="row"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address())}">Directions</a><a href="tel:+17188461800">Call ${esc(branch().phoneLabel || '(718) 846-1800')}</a></div>
        </div>
        ${order.method === 'curbside' ? `<div class="stack"><h2>Curbside</h2>
          <p>Vehicle · ${esc([order.guest.color, order.guest.make, order.guest.model].filter(Boolean).join(' '))}${order.spot ? ' · Spot ' + esc(order.spot) : ''}</p>
          ${order.arrivedAt ? `<p class="notice good"><strong>You’re checked in.</strong> ${early ? 'The kitchen is still preparing the order. ' : ''}Please stay in the vehicle.</p>` : ''}
          ${!order.arrivedAt && order.status !== 'received' && order.status !== 'cancelled' ? `<form class="stack" id="arriveForm">
            <label class="field">Confirm this is Richmond Hill<select name="branch"><option>Richmond Hill</option><option>Another location</option></select></label>
            <label class="field">Parking spot<input name="spot" maxlength="12" placeholder="Spot number"></label>
            <button class="btn brass" type="submit">${order.readyAt ? 'I’m here' : 'Notify the restaurant of early arrival'}</button>
          </form>` : ''}
          ${order.status !== 'collected' && order.status !== 'cancelled' ? '<button type="button" class="btn" data-edit-vehicle>Update vehicle</button>' : ''}
        </div>` : ''}
        ${order.method === 'pickup' && order.status === 'ready' ? `<p class="notice">Show reference <strong>${esc(order.id)}</strong> at the counter.</p>` : ''}
        ${order.method === 'delivery' ? `<div class="stack"><h2>Delivery</h2><p>${esc(order.guest.address || 'Address missing')}</p>${order.guest.notes ? `<p class="muted">${esc(order.guest.notes)}</p>` : ''}</div>` : ''}
      </section>${summary(order.lines, order)}</div>`;
  }

  function staff() {
    if (!state.staffName) return `${pageHead('Staff', 'Dashboard sign-in', 'This preview does not authenticate staff. Enter a name to open the layout.')}
      <form class="panel stack signin" id="staffForm">
        <label class="field">Name<input name="staffName" required maxlength="60" value="Alex Rivera"></label>
        <label class="field">Role<select name="role">
          <option value="owner">Owner</option><option value="manager" selected>Manager</option><option value="kitchen">Kitchen</option>
          <option value="runner">Runner</option><option value="dispatcher">Dispatcher</option><option value="finance">Finance</option>
        </select></label>
        <button class="btn brass" type="submit">Open dashboard</button>
      </form>`;
    const roles = [['owner', 'Owner'], ['manager', 'Manager'], ['kitchen', 'Kitchen'], ['runner', 'Runner'], ['dispatcher', 'Dispatcher'], ['finance', 'Finance']];
    const roleLabel = Object.fromEntries(roles);
    return `<div class="staff-top"><div><p class="kicker">${esc(state.staffName)} · ${esc(roleLabel[state.role] || state.role)}</p><h1>Service board</h1><p class="lead">Richmond Hill · sample orders for this layout.</p></div>
      <div class="row"><button type="button" class="text-btn" data-reset-demo>Reload sample orders</button><button type="button" class="btn" data-signout>Sign out</button></div></div>
      <div class="roles" style="margin-top:18px">${roles.map(([role, label]) => `<button type="button" class="role" data-role="${role}" aria-pressed="${state.role === role}">${label}</button>`).join('')}</div>
      <div class="board-tools">
        <span class="muted">Preview states</span>
        <button type="button" class="btn" data-ui="loading">Loading</button>
        <button type="button" class="btn" data-ui="error">Error</button>
        <button type="button" class="btn" data-ui="ready">Live board</button>
      </div>
      ${state.ui === 'loading' ? '<div class="panel stack" style="margin-top:16px" aria-busy="true"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><p>Loading the queue…</p></div>' : ''}
      ${state.ui === 'error' ? '<div class="panel stack" style="margin-top:16px"><p class="notice warn">The queue could not be refreshed. The last saved layout is still on this device.</p><button type="button" class="btn brass" data-ui="ready">Reconnect</button></div>' : ''}
      ${state.ui === 'ready' ? board() : ''}`;
  }

  function board() {
    if (state.role === 'owner') return owner();
    if (state.role === 'finance') return finance();
    if (state.role === 'kitchen') return kitchen();
    if (state.role === 'runner') return runner();
    if (state.role === 'dispatcher') return dispatcher();
    return manager();
  }

  function owner() {
    const list = orders();
    return `<div class="stats">
      <div class="stat"><strong>${list.length}</strong><span>Sample orders</span></div>
      <div class="stat"><strong>${list.filter(order => order.status === 'received').length}</strong><span>Awaiting acceptance</span></div>
      <div class="stat"><strong>${list.filter(active).length}</strong><span>Active orders</span></div>
      <div class="stat"><strong>${list.filter(order => order.exception).length}</strong><span>Exceptions</span></div>
    </div>
    <section class="panel stack" style="margin-top:16px"><h2>Today’s sample queue</h2>
      <p>Richmond Hill is the pilot location. Sales figures stay off this layout until live payments exist.</p>
      <ul class="items">${list.map(order => `<li><span>${esc(order.id)} · ${esc(order.guest.name)}<br><small>${esc(statusLabel(order))} · ${esc(methods[order.method][0])}</small></span><strong>${money(subtotal(order.lines))}</strong></li>`).join('')}</ul>
      <button type="button" class="btn brass" data-role="manager">Open the live order</button>
    </section>`;
  }

  function manager() {
    const list = orders();
    const order = selected();
    if (!order) return '<div class="empty" style="margin-top:16px"><h2>No orders waiting</h2><p>Reload the sample orders to fill the queue.</p></div>';
    const late = order.status === 'received' && elapsed(order.createdAt) >= 2;
    return `<div class="staff-grid"><section class="panel"><h2>Live queue</h2>
      <ul class="queue">${list.map(item => `<li><button type="button" data-select="${item.id}" ${item.id === order.id ? 'aria-current="true"' : ''}><strong>${esc(item.id)} · ${esc(item.guest.name)}</strong><small>${esc(statusLabel(item))} · ${esc(methods[item.method][0])} · ${elapsed(item.createdAt)} min</small></button></li>`).join('')}</ul>
    </section><article class="panel stack">
      <div class="between"><div><p class="kicker">${esc(order.id)} · ${esc(methods[order.method][0])}</p><h2>${esc(order.guest.name)}</h2></div><span class="chip ${late ? 'warn' : 'good'}">${esc(statusLabel(order))}</span></div>
      <dl class="meta">
        <div><dt>Payment</dt><dd>${esc(order.paymentLabel)}</dd></div>
        <div><dt>Promise</dt><dd>${esc(clock(order.promise))}</dd></div>
        <div><dt>Elapsed</dt><dd>${elapsed(order.createdAt)} min</dd></div>
        <div><dt>Contact</dt><dd>${esc(mask(order.guest.phone))}</dd></div>
        <div><dt>Method</dt><dd>${esc(methods[order.method][0])}</dd></div>
        <div><dt>Reference</dt><dd>${esc(order.id)}</dd></div>
      </dl>
      ${order.status === 'received' && elapsed(order.createdAt) >= 1 ? '<p class="notice warn">Reminder: this order has waited at least a minute. Manager escalation is shown at two minutes. The cancellation cutoff is not set in this layout.</p>' : ''}
      ${late ? '<p class="notice warn">Escalated to the manager. The order is still waiting for acceptance.</p>' : ''}
      <ul class="items">${order.lines.map(item => `<li><span><span class="qty">${item.quantity}</span>${esc(item.name)}</span><span>${esc(item.station)}</span></li>`).join('')}</ul>
      <div class="row">
        ${order.status === 'received' ? '<button type="button" class="btn brass" data-act="accept">Accept order</button><button type="button" class="btn" data-act="reject">Reject order</button>' : ''}
        ${order.status === 'ready' && order.method === 'pickup' ? '<button type="button" class="btn brass" data-act="collect">Confirm pickup</button>' : ''}
        ${active(order) ? '<button type="button" class="btn" data-act="delay">Revise ETA</button><button type="button" class="btn" data-act="issue">Open exception</button>' : ''}
      </div>
      ${order.exception ? `<p class="notice warn">${esc(order.exception)}</p>` : ''}
    </article></div>`;
  }

  function kitchen() {
    const tickets = orders().filter(order => ['confirmed', 'preparing', 'ready'].includes(order.status));
    if (!tickets.length) return '<div class="empty" style="margin-top:16px"><h2>No kitchen tickets</h2><p>Tickets appear after the order is accepted. Payment must already be marked received in this layout.</p></div>';
    return `<div class="ticket-grid">${tickets.map(order => {
      const packed = order.lines.every(item => item.packed);
      return `<section class="panel stack">
        <div class="ticket-head"><div><p class="kicker">${esc(order.id)} · ${esc(methods[order.method][0])}</p><h2>${esc(order.guest.name)}</h2></div><span class="chip">${esc(statusLabel(order))}</span></div>
        <p class="muted">Promise ${esc(clock(order.promise))}. All items must be packed before the order is ready.</p>
        <div class="ticket">${order.lines.map((item, index) => `<label><input type="checkbox" data-order="${order.id}" data-pack="${index}" ${item.packed ? 'checked' : ''} ${order.status === 'confirmed' || order.status === 'preparing' ? '' : 'disabled'}> <span><span class="qty">${item.quantity}</span>${esc(item.name)}${item.options?.length ? ' · ' + esc(item.options.join(', ')) : ''}<br><small>${esc(item.station)}</small></span></label>`).join('')}</div>
        <div class="row">
          ${order.status === 'confirmed' ? `<button type="button" class="btn brass" data-act="prepare" data-id="${order.id}">Release to stations</button>` : ''}
          ${order.status === 'preparing' ? `<button type="button" class="btn brass" data-act="ready" data-id="${order.id}" ${packed ? '' : 'disabled'}>Mark packed and ready</button>` : ''}
        </div>
      </section>`;
    }).join('')}</div>`;
  }

  function runner() {
    const list = orders().filter(order => order.method === 'curbside' && order.status !== 'cancelled');
    if (!list.length) return '<div class="empty" style="margin-top:16px"><h2>No curbside arrivals</h2><p>The runner queue shows curbside orders after the guest checks in.</p></div>';
    return `<div class="ticket-grid">${list.map(order => {
      const canRun = Boolean(order.readyAt && order.ackAt && !order.claimedBy);
      return `<section class="panel stack"><div class="ticket-head"><div><p class="kicker">Curbside · ${esc(order.id)}</p><h2>${esc(order.guest.name)}</h2></div><span class="chip">${esc(statusLabel(order))}</span></div>
        <dl class="meta">
          <div><dt>Phone</dt><dd>${esc(mask(order.guest.phone))}</dd></div>
          <div><dt>Vehicle</dt><dd>${esc([order.guest.color, order.guest.make, order.guest.model].join(' '))}</dd></div>
          <div><dt>Spot</dt><dd>${esc(order.spot || 'Not checked in')}</dd></div>
          <div><dt>Arrival</dt><dd>${order.arrivedAt ? esc(clock(order.arrivedAt)) : 'Not yet'}</dd></div>
          <div><dt>Wait</dt><dd>${order.arrivedAt ? elapsed(order.arrivedAt) + ' min' : '—'}</dd></div>
        </dl>
        ${order.arrivedAt && !order.ackAt ? `<button type="button" class="btn" data-act="ack" data-id="${order.id}">Acknowledge arrival</button>` : ''}
        ${order.status === 'collected' ? '' : `<button type="button" class="btn brass" data-act="claim" data-id="${order.id}" ${canRun ? '' : 'disabled'}>Claim handoff</button>`}
        ${order.status === 'collected' ? '<p class="notice good">Order collected.</p>' : order.claimedBy ? `<p class="notice">Claimed by ${esc(order.claimedBy)}. A second claim stays blocked.</p><button type="button" class="btn brass" data-act="collect" data-id="${order.id}">Confirm collection</button>` : ''}
        ${order.status !== 'collected' && (!order.readyAt || !order.ackAt) ? '<p class="muted">Handoff opens only after the order is packed and the arrival is acknowledged.</p>' : ''}
      </section>`;
    }).join('')}</div>`;
  }

  function dispatcher() {
    const list = orders().filter(order => order.method === 'delivery' && order.status !== 'cancelled');
    if (!list.length) return '<div class="empty" style="margin-top:16px"><h2>No deliveries</h2><p>Delivery orders appear here after acceptance. Courier location is not shown.</p></div>';
    return `<div class="ticket-grid">${list.map(order => `<section class="panel stack"><div class="ticket-head"><div><p class="kicker">Delivery · ${esc(order.id)}</p><h2>${esc(order.guest.name)}</h2></div><span class="chip">${esc(statusLabel(order))}</span></div>
      <dl class="meta">
        <div><dt>Address</dt><dd>${esc(order.guest.address || 'Address missing')}</dd></div>
        <div><dt>Courier</dt><dd>${esc(order.courier || 'Not assigned')}</dd></div>
      </dl>
      ${order.status === 'ready' ? `<button type="button" class="btn brass" data-act="dispatch" data-id="${order.id}">Assign courier</button>` : ''}
      ${order.courier === 'Assigned' && order.status === 'ready' ? `<button type="button" class="btn" data-act="out" data-id="${order.id}">Courier picked up</button>` : ''}
      ${order.status === 'out' ? `<button type="button" class="btn brass" data-act="deliver" data-id="${order.id}">Confirm delivery</button>` : ''}
      <button type="button" class="btn" data-act="issue" data-id="${order.id}">Report delivery failure</button>
    </section>`).join('')}</div>`;
  }

  function finance() {
    const list = orders();
    if (!list.length) return '<div class="empty" style="margin-top:16px"><h2>No payments</h2><p>Payment rows appear after a layout checkout.</p></div>';
    return `<section class="panel stack" style="margin-top:16px"><h2>Reconciliation</h2>
      <table class="ledger"><thead><tr><th>Order</th><th>Guest</th><th>Payment</th><th>Subtotal</th></tr></thead>
      <tbody>${list.map(order => `<tr><td data-label="Order">${esc(order.id)}</td><td data-label="Guest">${esc(order.guest.name)}</td><td data-label="Payment">${esc(order.paymentLabel)}</td><td data-label="Subtotal">${money(subtotal(order.lines))}</td></tr>`).join('')}</tbody></table>
      <p class="muted">Amounts are sample subtotals. Provider reference · Layout preview, no live payment ID. Exports stay unavailable until finance permissions and live provider records exist.</p>
    </section>`;
  }

  const mask = phone => {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length < 4 ? 'Hidden' : '••• ••• ' + digits.slice(-4);
  };

  function place(paymentLabel) {
    const bag = bagLines();
    const minutes = state.method === 'delivery' ? 50 : state.method === 'curbside' ? 40 : 35;
    const promise = Date.now() + minutes * 60000;
    const created = {
      id: 'RH-' + String(Date.now()).slice(-4),
      method: state.method,
      when: state.when,
      guest: { ...state.guest },
      lines: bag.lines.map(item => ({ ...item, packed: false })),
      status: 'received',
      paymentLabel,
      createdAt: Date.now(),
      promise,
      eta: promise,
      delay: '',
      exception: '',
      arrivedAt: null,
      ackAt: null,
      readyAt: null,
      claimedBy: '',
      courier: '',
      spot: ''
    };
    state.orders = [created, ...orders().filter(item => item.id !== created.id)];
    state.selected = created.id;
    state.trackId = created.id;
    state.payment = 'received';
    state.step = 'track';
    state.view = 'track';
    save();
    history.replaceState(null, '', 'order-flow.html?view=track');
    say('Order received. Waiting for the restaurant to accept it.');
    render();
  }

  function render() {
    document.querySelectorAll('[data-nav]').forEach(link => {
      const on = link.dataset.nav === (state.view === 'guest' ? 'guest' : state.view);
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    main.innerHTML = state.view === 'staff' ? staff() : state.view === 'track' ? track() : guest();
  }

  main.addEventListener('click', event => {
    const method = event.target.closest('[data-method]');
    const when = event.target.closest('[data-when]');
    const go = event.target.closest('[data-go]');
    const pay = event.target.closest('[data-pay]');
    const role = event.target.closest('[data-role]');
    const ui = event.target.closest('[data-ui]');
    const act = event.target.closest('[data-act]');
    const pick = event.target.closest('[data-select]');
    const trackPick = event.target.closest('[data-track]');
    if (method) { state.method = method.dataset.method; save(); render(); }
    if (when) { state.when = when.dataset.when; save(); render(); }
    if (go) { state.step = go.dataset.go; save(); render(); }
    if (pay) {
      state.payment = pay.dataset.pay;
      if (state.payment === 'received') place('Payment received · awaiting restaurant acceptance');
      else { save(); render(); say(state.payment === 'declined' ? 'Payment declined. The bag is saved.' : 'Checking payment.'); }
    }
    if (role) {
      if (role.dataset.role === 'owner') { location.href = 'owner-dashboard.html'; return; }
      state.role = role.dataset.role; save(); render();
    }
    if (ui) { state.ui = ui.dataset.ui; save(); render(); }
    if (pick) { state.selected = pick.dataset.select; save(); render(); }
    if (trackPick) { state.trackId = trackPick.dataset.track; save(); render(); }
    if (event.target.closest('[data-reset-demo]')) { state = blank(); state.view = new URLSearchParams(location.search).get('view') === 'staff' ? 'staff' : new URLSearchParams(location.search).get('view') === 'track' ? 'track' : 'guest'; save(); say('Sample orders reloaded.'); render(); }
    if (event.target.closest('[data-signout]')) { state.staffName = ''; save(); render(); }
    if (event.target.closest('[data-edit-vehicle]')) { state.view = 'guest'; state.step = 'checkout'; save(); render(); }
    if (act) actOn(act.dataset.act, act.dataset.id || state.selected);
  });

  main.addEventListener('change', event => {
    if (event.target.matches('[data-slot]')) { state.slot = event.target.value; save(); }
    if (event.target.matches('[data-pack]')) {
      const order = orderBy(event.target.dataset.order) || selected();
      if (!order) return;
      order.lines[Number(event.target.dataset.pack)].packed = event.target.checked;
      save();
      render();
    }
  });

  main.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === 'checkoutForm') {
      const data = new FormData(form);
      state.guest = { ...state.guest, ...Object.fromEntries(data.entries()), consent: data.get('consent') === 'on' };
      state.step = 'pay';
      state.payment = 'none';
      save();
      render();
    }
    if (form.id === 'arriveForm') {
      const order = tracked();
      if (!order) return;
      const data = new FormData(form);
      if (data.get('branch') !== 'Richmond Hill') { say('This order belongs to Richmond Hill.'); order.exception = 'Guest checked in at the wrong branch.'; save(); render(); return; }
      if (!order.arrivedAt) order.arrivedAt = Date.now();
      order.spot = String(data.get('spot') || '');
      if (order.readyAt) order.status = 'arrived';
      save();
      say('You’re checked in.');
      render();
    }
    if (form.id === 'staffForm') {
      const data = new FormData(form);
      state.staffName = String(data.get('staffName') || '').trim();
      state.role = String(data.get('role') || 'manager');
      save();
      if (state.role === 'owner') { location.href = 'owner-dashboard.html'; return; }
      render();
    }
  });

  function actOn(action, id) {
    const order = orderBy(id) || selected();
    if (!order) return;
    state.selected = order.id;
    if (action === 'accept' && order.paymentLabel.startsWith('Payment received')) { order.status = 'confirmed'; order.paymentLabel = 'Payment received'; }
    if (action === 'reject') { order.status = 'cancelled'; order.exception = 'Rejected by the manager. Refund remains pending in this layout.'; }
    if (action === 'prepare' && order.status === 'confirmed') order.status = 'preparing';
    if (action === 'ready' && order.lines.every(item => item.packed)) { order.status = order.arrivedAt ? 'arrived' : 'ready'; order.readyAt = Date.now(); }
    if (action === 'ack' && order.arrivedAt) order.ackAt = Date.now();
    if (action === 'claim' && order.readyAt && order.ackAt && !order.claimedBy) { order.claimedBy = state.staffName; order.status = 'bringing'; }
    if (action === 'collect' && (order.method === 'pickup' ? order.status === 'ready' : order.claimedBy)) order.status = 'collected';
    if (action === 'dispatch' && order.status === 'ready') order.courier = 'Assigned';
    if (action === 'out' && order.courier === 'Assigned') order.status = 'out';
    if (action === 'deliver' && order.status === 'out') order.status = 'delivered';
    if (action === 'delay') { order.eta = order.promise + 15 * 60000; order.delay = 'Kitchen backlog'; }
    if (action === 'issue') order.exception = 'Manager exception opened. Recovery stays pending review.';
    save();
    render();
  }

  save();
  render();
})();
