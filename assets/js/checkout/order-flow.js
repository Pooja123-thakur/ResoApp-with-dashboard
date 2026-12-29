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
    { key: 'sample-naan', name: 'Garlic Naan', options: [], quantity: 2, unit: 425, station: 'Tandoor' },
    { key: 'sample-samosa', name: 'Vegetable Samosa (2)', options: [], quantity: 1, unit: 550, station: 'Hot kitchen' },
    { key: 'sample-lassi', name: 'Mango Lassi', options: [], quantity: 1, unit: 495, station: 'Drinks' },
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
    qty: {},
    tip: '18',
    tipCustom: '',
    promo: '',
    promoTry: '',
    promoError: '',
    payMethod: 'card',
    instructions: '',
    utensils: false,
    lastOrder: '',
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
  if (state.placing) { state.placing=false; state.payment='checking'; }
  const requested = new URLSearchParams(location.search).get('view');
  state.view = requested === 'track' || requested === 'staff' ? requested : 'guest';
  {
    const from = new URLSearchParams(location.search).get('from'), fromWebsite = from === 'website' || from === 'assist';
    if (fromWebsite || R?.bag.some(line => line.dishId)) {
      if (fromWebsite || state.source !== 'website') Object.assign(state, { step: 'fulfill', payment: 'none', promo: '', promoTry: '', promoError: '', slotDate: '', slotDay: '' });
      state.source = 'website';
      if (fromWebsite && R) state.instructions = R.note.slice(0, 200);
      else if (!state.instructions && R?.note) state.instructions = R.note.slice(0, 200);
      if (from === 'assist') fromAssist();
      if (fromWebsite) history.replaceState(null, '', location.pathname + '?view=guest');
    } else if (!state.source) state.source = 'sample';
  }
  /* MenuAssist already asked how, when, who and about allergies (restaurant-order-agent.js handoff()).
     Its answers fill the checkout, so the guest lands on payment, or on their details when curbside still needs the car. */
  function fromAssist() {
    let hand = null;
    try { hand = JSON.parse(sessionStorage.getItem('palace-checkout-handoff') || 'null'); sessionStorage.removeItem('palace-checkout-handoff'); } catch { hand = null; }
    if (!hand || typeof hand !== 'object' || !(Date.now() - Number(hand.at) < 30 * 60000)) return;
    const text = (value, max) => String(value ?? '').trim().slice(0, max);
    if (['pickup', 'curbside', 'delivery'].includes(hand.method)) state.method = hand.method;
    const when = hand.when;
    if (when?.asap) Object.assign(state, { when: 'asap', slotDate: '', slotDay: '' });
    else if (when && /^\d{4}-\d{2}-\d{2}$/.test(when.date) && Number.isInteger(when.minutes) && when.minutes >= 0 && when.minutes < 1440) {
      const slot = String(Math.floor(when.minutes / 60)).padStart(2, '0') + ':' + String(when.minutes % 60).padStart(2, '0');
      const today = new Date(), iso = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
      Object.assign(state, { when: 'later', slot, slotDate: when.date, slotDay: when.date === iso ? '' : text(String(when.label || '').replace(/ at .*$/, ''), 30) });
    }
    const phone = text(hand.phone, 24).replace(/\D/g, '');
    state.guest = { ...state.guest, name: text(hand.name, 60) || state.guest.name, phone: phone || state.guest.phone, email: '', channel: 'web', consent: false };
    if (state.method === 'delivery' && hand.address) state.guest = { ...state.guest, address: text(hand.address, 140), apt: '', notes: '' };
    if (state.method === 'curbside') state.guest = { ...state.guest, make: '', model: '', color: '', plate: '', notes: '' };
    if (hand.notes) state.instructions = text(hand.notes, 200);
    state.step = state.method === 'curbside' ? 'checkout' : 'pay';
    state.assisted = true;
  }
  /* Table QR codes open order-flow.html?table=N: a dine-in order that goes to that table, with no pickup time to choose. */
  {
    const table = new URLSearchParams(location.search).get('table');
    if (table !== null) {
      const n = Number(table);
      if (Number.isInteger(n) && n >= 1 && n <= 60) Object.assign(state, { table: n, method: 'pickup', when: 'asap', step: 'fulfill', payment: 'none', priceBump: null, soldOut: null });
      history.replaceState(null, '', location.pathname + '?view=guest');
    }
  }
  const roleParam = new URLSearchParams(location.search).get('role');
  if (['owner', 'manager', 'kitchen', 'runner', 'dispatcher', 'finance'].includes(roleParam)) state.role = roleParam;
  if (state.view === 'staff') {
    location.replace('owner-dashboard.html?role=' + encodeURIComponent(roleParam || state.role || 'manager'));
    return;
  }
  if (state.view === 'guest' && state.step === 'track') state.step = 'fulfill';
  state.placing = false;
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const say = text => { live.textContent = text; };
  const orders = () => state.orders || [];
  const orderBy = id => orders().find(item => item.id === id) || null;
  const selected = () => orderBy(state.selected) || orders()[0] || null;
  const tracked = () => orderBy(state.trackId) || selected();
  const active = order => order && !['collected', 'delivered', 'cancelled'].includes(order.status);
  /* The restaurant's side of each order: the dashboard and kitchen screens keep their board under this key
     (restaurant-review.js), and what they mark (accepted, preparing, ready, out, delivered) is what the guest sees. */
  const RESTAURANT_BOARD = 'palace-owner-review-session';
  function syncFromRestaurant() {
    let board;
    try { board = JSON.parse(localStorage.getItem(RESTAURANT_BOARD) || 'null')?.checkout?.orders; } catch { board = null; }
    if (!Array.isArray(board)) return false;
    let changed = false;
    for (const order of orders()) {
      const live = board.find(item => item.id === order.id);
      if (!live) continue;
      const status = { acknowledged: 'arrived' }[live.status] || live.status;
      if (status && status !== order.status) {
        order.status = status;
        if (['ready', 'out', 'delivered', 'collected', 'arrived', 'bringing'].includes(status) && live.readyAt != null) order.readyAt ??= Date.now();
        if (status === 'delivered' || status === 'collected') order.doneAt ??= Date.now();
        if (status !== 'received') order.paymentLabel = String(order.paymentLabel || '').replace(/ · awaiting restaurant acceptance$/, '');
        changed = true;
      }
      if (/refund/i.test(live.payment||'') && order.paymentLabel!==live.payment) { order.paymentLabel=live.payment; changed=true; }
      if (live.driver && order.driver !== live.driver) { order.driver = live.driver; changed = true; }
    }
    if (changed) save();
    return changed;
  }

  const addons = [
    { key: 'addon-panipuri', name: 'Pani Puri (6)', options: [], quantity: 0, unit: 695, station: 'Chaat counter' },
    { key: 'addon-tikki', name: 'Aloo Tikki', options: [], quantity: 0, unit: 595, station: 'Hot kitchen' },
    { key: 'addon-chai', name: 'Masala Chai', options: [], quantity: 0, unit: 350, station: 'Drinks' }
  ];
  const catalog = [...sample, ...addons];
  const photos = {
    'sample-butter': 'rip/sample-butter-chicken', 'sample-tikka': 'rip/tandoori-chicken', 'sample-naan': 'rip/sample-garlic-naan',
    'sample-samosa': 'rip/samosa', 'sample-lassi': 'rip/sample-mango-lassi', 'addon-panipuri': 'plates/pani-puri',
    'addon-tikki': 'rip/aloo-tikki', 'addon-chai': 'plates/combo-samosa-chai-small'
  };
  const TAX_RATE = 0.08875;
  const DELIVERY_FEE = 399;
  const promos = {
    WELCOME10: { label: '10% off your order', off: sub => Math.round(sub * 0.1) },
    PALACE5: { label: '$5 off orders of $40 or more', min: 4000, off: () => 500 }
  };
  const tipChoices = ['15', '18', '20'];
  const payMethods = { card: ['Credit or debit card', 'Visa •••• 4242'], apple: ['Apple Pay', 'Apple Pay'], google: ['Google Pay', 'Google Pay'], counter: ['Pay at pickup', 'pay at pickup'] };
  const readyIn = { pickup: [25, 35], curbside: [30, 40], delivery: [45, 55] };
  const slots = ['18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
  const paths = {
    bag: 'M5 8h14l2 13H3zM8 11V7a4 4 0 1 1 8 0v4', car: 'm5 11 2-5h10l2 5m-15 0h16v6H4zm1 6v2m14-2v2M7 14h1m8 0h1',
    truck: 'M2 5h12v12H2zm12 5h4l4 4v3h-8M8 18a2 2 0 1 1-4 0m14 0a2 2 0 1 1-4 0', pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    clock: 'M12 7v5l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0', lock: 'M6 11h12v10H6zm3 0V7a3 3 0 0 1 6 0v4', card: 'M3 5h18v14H3zm0 5h18M7 15h4',
    phone: 'M7 2h10v20H7zm4 17h2', check: 'm5 12 5 5 9-10', store: 'M3 9h18l-2-5H5zm1 0v11h16V9M9 20v-6h6v6', apple: 'M15 4c-1 1-2 2-2 3 1 0 2-1 2-3zM12 8c-2-1-6 0-6 5 0 4 3 8 5 7 1 0 1-1 2-1s1 1 2 1c2 1 4-3 4-4-2-1-3-3-1-5-1-2-3-2-4-1-1 0-1-2-2-2z',
    google: 'M20 12h-8v3h5a5 5 0 1 1-1-6l2-2a8 8 0 1 0 2 5z',
    star: 'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z', gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7zm0 0c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7z',
    repeat: 'M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3'
  };
  const svg = id => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
  const slotLabel = value => { const [h, m] = value.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  // Evening slots use the restaurant's offset on that date, including DST.
  const slotTime = (value, day) => {
    const date = day || PalaceDemo.day(Date.now());
    const utc = Date.parse(date+'T'+value+':00Z');
    const local = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',hourCycle:'h23'}).format(utc);
    return utc + (Number(value.slice(0,2))-Number(local))*3600000;
  };
  const firstName = name => String(name || 'there').trim().split(/\s+/)[0];

  /* Palace Rewards. A guest signed in on the website (website-guest.js keeps it on this device) has each order counted
     straight away; anyone else is invited to join or sign in from the thank-you page, which counts the order on My Palace. */
  const REWARDS = window.Restaurant?.data?.rewards || { name: 'Palace Rewards', spend: 10000, back: 1000 };
  const short = cents => money(cents).replace(/\.00$/, '');
  const member = () => { try { const kept = JSON.parse(localStorage.getItem('palace-guest-session') || 'null'); return kept?.firstName ? kept : null; } catch { return null; } };
  const earns = cost => Math.max(0, (cost.subtotal || 0) - (cost.discount || 0));
  const myPalace = (tab, extra = '') => 'final-pages.html?view=account' + (tab ? '&tab=' + tab : '') + extra;
  function countForMember(order) {
    const who = member();
    if (!who) return '';
    try {
      const kept = JSON.parse(localStorage.getItem('palace-guest-data') || '{}');
      if (kept.owner != null && kept.owner !== (who.email || '')) return '';
      const claims = Array.isArray(kept.claims) ? kept.claims : [];
      const now = new Date(), day = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
      if (!claims.some(item => item.order === order.id)) claims.push({ order: order.id, amount: earns(order.cost), date: day, method: order.table ? 'Dine-in' : methods[order.method][0] });
      localStorage.setItem('palace-guest-data', JSON.stringify({ ...kept, owner: who.email || '', claims }));
      return who.email || who.firstName;
    } catch { return ''; }
  }
  // A ring for how much of the next reward this order covers
  const ring = share => `<span class="rw-ring" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="on" cx="60" cy="60" r="50" pathLength="100" style="stroke-dasharray:${(Math.min(1, share) * 100).toFixed(1)} 100"/></svg>${svg('star')}</span>`;
  function rewardsPanel(order) {
    const amount = earns(orderCost(order)), who = member(), counted = who && order.rewardsFor && order.rewardsFor === (who.email || who.firstName);
    if (counted) return `<section class="panel rw-pitch is-member" aria-labelledby="rwTitle">${ring(amount / REWARDS.spend)}
        <div class="stack"><p class="kicker">${esc(REWARDS.name)}</p><h2 id="rwTitle">+${money(amount)} added to your rewards</h2>
          <p>Nice one, ${esc(who.firstName)}. Order ${esc(order.id)} now counts toward your next ${short(REWARDS.back)} off. See your progress, gift cards and past orders on your dashboard.</p>
          <div class="row"><a class="btn brass" href="${myPalace('rewards')}">${svg('star')} Track my rewards</a><a class="btn" href="${myPalace('')}">Open My Palace</a></div></div></section>`;
    const claim = '&claim=' + encodeURIComponent(order.id);
    return `<section class="panel rw-pitch" aria-labelledby="rwTitle">${ring(amount / REWARDS.spend)}
      <div class="stack"><p class="kicker">${esc(REWARDS.name)} · free to join</p>
        <h2 id="rwTitle">This order can earn you <em>${money(amount)}</em> toward ${short(REWARDS.back)} off</h2>
        <p>${who ? `Signed in as ${esc(who.firstName)}? Claim order ${esc(order.id)} on your dashboard and it counts.` : `Create a free account or sign in, and we’ll count order ${esc(order.id)} for you. Every ${short(REWARDS.spend)} you spend brings ${short(REWARDS.back)} back.`}</p>
        <ul class="rw-perks"><li>${svg('star')}<span><b>Track your rewards</b> on your own dashboard</span></li><li>${svg('repeat')}<span><b>Reorder this meal</b> in one tap next time</span></li><li>${svg('gift')}<span><b>Gift cards &amp; saved addresses</b> in one place</span></li></ul>
        <div class="row">${who ? `<a class="btn brass" href="${myPalace('rewards', claim)}">${svg('star')} Claim my rewards</a>`
          : `<a class="btn brass" href="${myPalace('rewards', claim + '&signin=join')}">${svg('star')} Join free &amp; claim ${money(amount)}</a><a class="btn" href="${myPalace('rewards', claim + '&signin=in')}">I have an account</a>`}</div>
        <p class="muted small">Takes under a minute. Only food counts toward rewards, not tax, fees or tip.</p></div></section>`;
  }

  /* Website mode: the bag is the customer's own website bag (window.Restaurant), so menu and checkout never disagree.
     Sample mode keeps the fixed demo dishes for walkthroughs that start on this page. */
  const webMode = () => state.source === 'website' && Boolean(R);
  const webDish = id => (R?.menuFor?.() || R?.data?.dishes || []).find(dish => dish.id === id);
  const webAddonIds = ['pani-puri', 'aloo-tikki', 'masala-chai'];
  const webAddons = () => webAddonIds.map(webDish).filter(dish => dish && dish.price != null)
    .map(dish => ({ key: 'add:' + dish.id, dishId: dish.id, name: dish.name, options: [], unit: dish.price, image: dish.image }));
  const kdsStation = dishId => ({ tandoor: 'Tandoor', breads: 'Tandoor', curries: 'Curry', veg: 'Curry', biryani: 'Curry', indochinese: 'Wok', appetizers: 'Appetizers', chaat: 'Appetizers', soups: 'Appetizers' })[webDish(dishId)?.category] || 'Packing';
  // A price that changed after the guest added the dish is shown at the new price, and they confirm it before paying.
  function quoted(bag) {
    const bump = state.priceBump;
    if (bump) bag.lines = bag.lines.map(item => item.key === bump.key ? { ...item, unit: bump.to } : item);
    return bag;
  }
  function bagLines() { return quoted(rawBag()); }
  function rawBag() {
    if (webMode()) {
      const lines = R.bag.filter(line => line.dishId).map(line => ({ key: 'web:' + line.key, ref: line.key, dishId: line.dishId, name: line.name, options: line.options || [], unit: line.unit, quantity: line.quantity, image: line.image }));
      return { sample: false, lines, tables: R.bag.some(line => line.feastId) };
    }
    const qty = state.qty || {};
    return { sample: true, lines: catalog.map(item => ({ ...item, quantity: qty[item.key] ?? item.quantity })).filter(item => item.quantity > 0) };
  }
  const menuHref = 'index.html#menu-book'; // the Explore Menu book, the website's one menu
  const subtotal = lines => lines.reduce((sum, item) => sum + item.unit * item.quantity, 0);
  const branch = () => R?.branch || { name: 'Richmond Hill', street: '118-06 Atlantic Ave', city: 'South Richmond Hill', phoneLabel: '(718) 846-1800' };
  const address = () => [branch().street, branch().city, branch().state, branch().postalCode].filter(Boolean).join(', ');
  const clock = value => new Date(value).toLocaleTimeString('en-US', { timeZone:'America/New_York', hour: 'numeric', minute: '2-digit' });
  const elapsed = value => Math.max(0, Math.round((Date.now() - value) / 60000));

  function pricing(lines, method = state.method, choices = state) {
    const sub = subtotal(lines);
    const promo = promos[choices.promo];
    const discount = promo && sub >= (promo.min || 0) ? Math.min(sub, promo.off(sub)) : 0;
    const fee = method === 'delivery' ? DELIVERY_FEE : 0;
    const tax = Math.round((sub - discount) * TAX_RATE);
    const tip = choices.tip === 'custom' ? Math.max(0, Math.round(Number(choices.tipCustom || 0) * 100)) : Math.round(sub * Number(choices.tip || 0) / 100);
    return { subtotal: sub, discount, promo: discount ? choices.promo : '', fee, tax, tip, total: sub - discount + fee + tax + tip };
  }
  const orderCost = order => order.cost || pricing(order.lines, order.method, {});
  function timing(method = state.method) {
    if (state.table) return 'To your table in 15–25 min';
    if (state.when === 'later') return 'Scheduled for ' + (state.slotDay ? state.slotDay + ', ' : '') + slotLabel(state.slot);
    const [low, high] = readyIn[method];
    return (method === 'delivery' ? 'Arrives in ' : 'Ready in ') + low + '–' + high + ' min';
  }

  function thumb(item) {
    const photo = photos[item.key] || (/^[a-z0-9/_-]+$/i.test(item.image || '') ? item.image : '');
    return photo ? `<img class="thumb" src="resimages/${photo}.webp" alt="" width="56" height="56" loading="lazy">` : `<span class="thumb ph" aria-hidden="true">${esc(item.name[0])}</span>`;
  }
  function itemRow(item, detail) {
    const note = detail || (item.options?.length ? esc(item.options.join(', ')) : '');
    return `<li><span class="line">${thumb(item)}<span><span class="qty">${item.quantity}×</span>${esc(item.name)}${note ? `<br><small>${note}</small>` : ''}</span></span><strong>${money(item.unit * item.quantity)}</strong></li>`;
  }
  function totals(cost, withTip = true) {
    const row = (label, value, cls = '') => `<div${cls ? ` class="${cls}"` : ''}><dt>${label}</dt><dd>${value}</dd></div>`;
    return `<dl class="totals">
      ${row('Subtotal', money(cost.subtotal))}
      ${cost.discount ? row('Promo · ' + esc(cost.promo), '−' + money(cost.discount), 'save') : ''}
      ${cost.fee ? row('Delivery fee', money(cost.fee)) : ''}
      ${row('Tax (8.875%)', money(cost.tax))}
      ${withTip ? row('Tip', money(cost.tip)) : ''}
      ${row('Total', money(withTip ? cost.total : cost.total - cost.tip), 'grand')}
    </dl>`;
  }

  function summary(lines, order, footer = '') {
    const method = order?.method || state.method;
    const cost = order ? orderCost(order) : pricing(lines);
    const withTip = Boolean(order) || ['pay', 'done'].includes(state.step);
    return `<aside class="summary" aria-label="Order summary">
      <div class="summary-head"><h2>${order ? 'Order ' + esc(order.id) : 'Your order'}</h2><p>${esc(branch().name)} · ${esc((order ? order.table : state.table) ? 'Dine-in · Table ' + (order ? order.table : state.table) : methods[method][0])}${order ? '' : ' · ' + esc(timing())}</p></div>
      <div class="summary-body">
        ${lines.length ? `<ul class="items sum-items">${lines.map(item => itemRow(item)).join('')}</ul>` : '<p class="muted">Your bag is empty.</p>'}
        ${totals(cost, withTip)}
        ${!withTip ? '<p class="muted small">You can add a tip on the payment step.</p>' : ''}
        ${!order && lines.length ? `<p class="rw-earn">${svg('star')}<span>This order earns <b>${money(earns(cost))}</b> toward ${esc(REWARDS.name)}.${member() ? ` Counted for you, ${esc(member().firstName)}.` : ' Join free after checkout to claim it.'}</span></p>` : ''}
        ${footer}
      </div>
    </aside>`;
  }

  function pageHead(kicker, title, lead) {
    return `<div class="page-head"><div><p class="kicker">${kicker}</p><h1>${title}</h1><p class="lead">${lead}</p></div>
      ${webMode() && state.view === 'guest' ? '' : '<button type="button" class="text-btn" data-reset-demo>Start over with sample data</button>'}</div>`;
  }

  function checkoutSteps() {
    const list = [['fulfill', 'Order type'], ['bag', 'Your bag'], ['checkout', 'Your details'], ['pay', 'Payment']];
    const current = state.step === 'done' ? list.length : Math.max(0, list.findIndex(([id]) => id === state.step));
    return `<ol class="steps" aria-label="Checkout steps">${list.map(([id, label], index) => {
      const inner = `<span class="num" aria-hidden="true">${index < current ? '✓' : index + 1}</span>${label}`;
      const back = index < current && state.step !== 'done';
      return `<li class="${index < current ? 'done' : ''}" ${index === current ? 'aria-current="step"' : ''}>${back ? `<button type="button" data-go="${id}" aria-label="Back to ${label}">${inner}</button>` : `<span class="step-in">${inner}</span>`}</li>`;
    }).join('')}</ol>`;
  }

  function guest() {
    const bag = bagLines();
    if (state.step === 'done') return done();
    if (state.step === 'fulfill') return fulfill();
    if (state.step === 'bag') return bagStep(bag);
    if (state.step === 'checkout') return checkout(bag);
    if (state.step === 'pay') return pay(bag);
    return track();
  }

  function fulfill() {
    const bag = bagLines();
    const icon = { pickup: 'bag', curbside: 'car', delivery: 'truck' };
    const [low] = readyIn[state.method];
    if (state.table) return `${pageHead('Order at your table · ' + esc(branch().name), `You’re at Table ${state.table}`, 'Order from your phone. Your food comes to your table, and you can order more any time.')}
      ${checkoutSteps()}
      <div class="layout"><div class="stack">
        <section class="panel stack table-here">
          <h2 class="sec">${svg('store')} Dine-in · Table ${state.table}</h2>
          <p>We’ll bring everything to <strong>Table ${state.table}</strong>. A server checks your first order with you.</p>
          <p class="muted small">Need a hand? Wave to your server, or ask for the bill from the tracking page.</p>
          <div class="row"><a class="btn" href="${menuHref}">Browse the menu</a><button type="button" class="text-btn" data-leave-table>Not at Table ${state.table}? Order for pickup or delivery</button></div>
        </section>
        <div class="cta-row"><span></span><button type="button" class="btn brass lg" data-go="bag">Continue to your bag →</button></div>
      </div>${summary(bag.lines)}</div>`;
    return `${pageHead('Order online · ' + esc(branch().name), 'How would you like your order?', 'Choose how you’d like to get your food, then pick a time.')}
      ${checkoutSteps()}
      <div class="layout"><div class="stack">
        <section class="panel stack">
          <h2 class="sec"><span>1</span>Order type</h2>
          <div class="choices">${Object.entries(methods).map(([id, [name, copy]]) =>
            `<button type="button" class="choice" data-method="${id}" aria-pressed="${state.method === id}">${svg(icon[id])}<strong>${name}</strong><small>${copy}</small><em>${id === 'delivery' ? `${readyIn[id][0]}–${readyIn[id][1]} min · ${money(DELIVERY_FEE)} fee` : `Ready in ${readyIn[id][0]}–${readyIn[id][1]} min`}</em></button>`).join('')}</div>
        </section>
        <section class="panel stack">
          <h2 class="sec"><span>2</span>When?</h2>
          <div class="when">
            <button type="button" class="choice" data-when="asap" aria-pressed="${state.when === 'asap'}">${svg('clock')}<strong>As soon as possible</strong><small>About ${clock(Date.now() + low * 60000)}</small></button>
            <button type="button" class="choice" data-when="later" aria-pressed="${state.when === 'later'}">${svg('clock')}<strong>Schedule for later</strong><small>Pick a time today</small></button>
          </div>
          ${state.when === 'later' ? `<label class="field">Service date · New York<input type="date" id="serviceDay" min="${PalaceDemo.day(Date.now())}" value="${esc(state.slotDate || PalaceDemo.day(Date.now()))}"></label><div class="slots" role="group" aria-label="Choose a time">${[...new Set([...slots, state.slot])].sort().map(value => `<button type="button" class="slot" data-slot-pick="${value}" aria-pressed="${state.slot === value}">${slotLabel(value)}</button>`).join('')}</div>` : ''}
        </section>
        <section class="panel loc">
          ${svg('store')}
          <div><strong>${esc(branch().name)}</strong><p>${esc(address())}</p><p class="loc-meta"><span class="chip">${esc(R.status(branch()).label)}</span> · <a href="tel:+17188461800">${esc(branch().phoneLabel || '(718) 846-1800')}</a></p></div>
          <a class="text-btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address())}">Directions</a>
        </section>
        <div class="cta-row"><span></span><button type="button" class="btn brass lg" data-go="bag">Continue to your bag →</button></div>
      </div>${summary(bag.lines)}</div>`;
  }

  function bagStep(bag) {
    const web = webMode();
    const sides = web ? webAddons() : addons;
    const qty = key => web ? R.bag.filter(line => line.dishId === key.slice(4) && !line.options?.length).reduce((n, line) => n + line.quantity, 0)
      : (state.qty || {})[key] ?? catalog.find(item => item.key === key).quantity;
    return `${pageHead('Your bag', 'Review your bag', 'Change quantities, add a side or leave a note for the kitchen.')}
      ${checkoutSteps()}
      <div class="layout"><div class="stack">
        <section class="panel stack">
          <div class="sec-row"><h2 class="sec">Items (${bag.lines.reduce((n, item) => n + item.quantity, 0)})</h2><a class="text-btn" href="${menuHref}">+ Add more from the menu</a></div>
          ${bag.tables ? '<p class="notice">Sharing tables in your website bag are ordered by phone, so they are not included here.</p>' : ''}
          ${bag.lines.length ? `<ul class="bag">${bag.lines.map(item => `<li>
            ${thumb(item)}
            <div class="bag-info"><strong>${esc(item.name)}</strong><small>${item.options?.length ? esc(item.options.join(', ')) + ' · ' : ''}${money(item.unit)} each</small>
              <button type="button" class="link-btn" data-qty="${esc(item.key)}" data-delta="${-item.quantity}">Remove</button></div>
            <div class="stepper" role="group" aria-label="${esc(item.name)} quantity">
              <button type="button" data-qty="${esc(item.key)}" data-delta="-1" aria-label="One less ${esc(item.name)}">−</button><output aria-live="polite">${item.quantity}</output><button type="button" data-qty="${esc(item.key)}" data-delta="1" aria-label="One more ${esc(item.name)}"${item.quantity >= 20 ? ' disabled' : ''}>+</button>
            </div>
            <strong class="bag-price">${money(item.unit * item.quantity)}</strong>
          </li>`).join('')}</ul>` : web ? `<div class="empty"><p>Your bag is empty.</p><a class="btn brass" href="${menuHref}">Browse the menu</a></div>`
            : `<div class="empty"><p>Your bag is empty.</p><button type="button" class="btn" data-reset-bag>Put the sample dishes back</button></div>`}
        </section>
        <section class="panel stack">
          <h2 class="sec">Goes well with</h2>
          <div class="addons">${sides.map(item => `<div class="addon">${thumb(item)}<span><strong>${esc(item.name)}</strong><small>${money(item.unit)}</small></span>
            ${qty(item.key) ? `<span class="chip good">${qty(item.key)} in bag</span>` : ''}<button type="button" class="btn" data-qty="${esc(item.key)}" data-delta="1" aria-label="Add ${esc(item.name)}">+ Add</button></div>`).join('')}</div>
        </section>
        <section class="panel stack">
          <h2 class="sec">Notes for the kitchen</h2>
          <label class="field">Special requests (optional)<textarea data-note maxlength="200" placeholder="e.g. Extra spicy, no onions, allergy information">${esc(state.instructions || '')}</textarea></label>
          <label class="check"><input type="checkbox" data-utensils${state.utensils ? ' checked' : ''}><span>Include cutlery and napkins</span></label>
        </section>
        <div class="cta-row"><button type="button" class="btn" data-go="fulfill">← Back</button><button type="button" class="btn brass lg" data-go="checkout"${bag.lines.length ? '' : ' disabled'}>Continue to your details →</button></div>
      </div>${summary(bag.lines)}</div>`;
  }

  function checkout(bag) {
    const g = state.guest;
    return `${pageHead('Your details', 'Who is this order for?', 'We only use these details for this order. No account needed.')}
      ${checkoutSteps()}
      <div class="layout"><form class="stack" id="checkoutForm">
        ${member() ? `<p class="notice rw-note">${svg('star')} <span>Signed in as <strong>${esc(member().firstName)}</strong>. This order counts toward your ${esc(REWARDS.name)}. <a href="${myPalace('')}">My Palace</a></span></p>` : ''}
        <section class="panel stack">
          <h2 class="sec">Contact info</h2>
          <div class="cols">
            <label class="field">Full name<input name="name" required maxlength="60" value="${esc(g.name)}" autocomplete="name"></label>
            <label class="field">Mobile number${state.table ? ' (optional)' : ''}<input name="phone" type="tel"${state.table ? '' : ' required'} maxlength="24" value="${esc(g.phone)}" autocomplete="tel"></label>
          </div>
          <div class="cols">
            <label class="field">Email (for your receipt)<input name="email" type="email" maxlength="100" value="${esc(g.email)}" autocomplete="email"></label>
            <label class="field">Send order updates by<select name="channel">
              <option value="sms"${g.channel === 'sms' ? ' selected' : ''}>Text message</option>
              <option value="email"${g.channel === 'email' ? ' selected' : ''}>Email</option>
              <option value="web"${g.channel === 'web' ? ' selected' : ''}>Tracking page only</option>
            </select></label>
          </div>
          ${g.channel === 'sms' ? `<label class="check"><input name="consent" type="checkbox" required ${g.consent ? 'checked' : ''}><span>Text me updates about this order. No marketing messages.</span></label>` : ''}
        </section>
        ${state.method === 'curbside' ? `<section class="panel stack">
          <h2 class="sec">${svg('car')} Your car</h2><p class="muted">So our team can find you. When you arrive, tap “I’m here” on the tracking page.</p>
          <div class="cols">
            <label class="field">Make<input name="make" required maxlength="40" value="${esc(g.make)}" placeholder="e.g. Toyota"></label>
            <label class="field">Model<input name="model" required maxlength="40" value="${esc(g.model)}" placeholder="e.g. Camry"></label>
            <label class="field">Color<input name="color" required maxlength="30" value="${esc(g.color)}"></label>
            <label class="field">License plate (optional)<input name="plate" maxlength="16" value="${esc(g.plate)}"></label>
          </div>
          <label class="field">Parking notes (optional)<textarea name="notes" maxlength="180">${esc(g.notes)}</textarea></label>
        </section>` : ''}
        ${state.method === 'delivery' ? `<section class="panel stack">
          <h2 class="sec">${svg('truck')} Delivery address</h2>
          <label class="field">Street address<input name="address" required maxlength="140" value="${esc(g.address)}" autocomplete="street-address"></label>
          <label class="field">Delivery ZIP · Queens preview<input name="zip" required inputmode="numeric" pattern="(111|113|114|116)[0-9]{2}" title="Demo delivery covers ZIP codes beginning 111, 113, 114 or 116" maxlength="5" autocomplete="postal-code" value="${esc(g.zip || g.address?.match(/\b\d{5}\b/)?.[0] || '')}"></label>
          <div class="cols"><label class="field">Apartment, floor or suite (optional)<input name="apt" maxlength="40" value="${esc(g.apt || '')}"></label>
          <label class="field">Instructions for the driver (optional)<input name="notes" maxlength="180" value="${esc(g.notes)}" placeholder="e.g. Ring the bell, side door"></label></div>
        </section>` : ''}
        ${state.table ? `<section class="panel loc">${svg('store')}<div><strong>Dine-in at Table ${state.table}</strong><p>We’ll bring your food to your table.</p></div></section>` : ''}
        ${state.method === 'pickup' && !state.table ? `<section class="panel loc">${svg('store')}<div><strong>Pick up inside at ${esc(branch().name)}</strong><p>${esc(address())}</p><p class="muted">Give your name or order number at the counter.</p></div></section>` : ''}
        <div class="cta-row"><button type="button" class="btn" data-go="bag">← Back</button><button class="btn brass lg" type="submit">Continue to payment →</button></div>
      </form>${summary(bag.lines)}</div>`;
  }

  // Everything the guest chose, one last time before paying, each with a way back to change it.
  function reviewPanel() {
    const g = state.guest, how = state.table ? 'Dine-in' : { pickup: 'Pickup inside', curbside: 'Curbside pickup', delivery: 'Delivery' }[state.method];
    const row = (label, value, go) => `<div><dt>${label}</dt><dd>${value}</dd><dd><button type="button" class="text-btn" data-go="${go}">Change</button></dd></div>`;
    const phone = String(g.phone || '').replace(/\D/g, '').replace(/^(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
    return `<section class="panel stack review-box"><h2 class="sec">Your order</h2><dl class="review-list">
      ${row('How', `${esc(how)} · ${esc(timing())}`, 'fulfill')}
      ${row(state.method === 'delivery' ? 'Deliver to' : 'Where', esc(state.table ? `Table ${state.table}, ${branch().name}` : state.method === 'delivery' ? [g.address, g.apt].filter(Boolean).join(', ') : address()), state.method === 'delivery' ? 'checkout' : 'fulfill')}
      ${state.method === 'curbside' ? row('Car', esc([g.color, g.make, g.model].filter(Boolean).join(' ') || 'Not added yet'), 'checkout') : ''}
      ${row('Name', esc([g.name, phone].filter(Boolean).join(' · ')), 'checkout')}
      ${state.instructions ? row('Kitchen note', esc(state.instructions), 'bag') : ''}
    </dl></section>`;
  }

  function pay(bag) {
    const cost = pricing(bag.lines);
    const counterOk = state.method !== 'delivery';
    if (!counterOk && state.payMethod === 'counter') state.payMethod = 'card';
    const method = payMethods[state.payMethod] ? state.payMethod : 'card';
    if (state.payment === 'checking') return `${pageHead('Payment', 'Confirming your payment…', 'This usually takes a few seconds. You can safely leave this page — we’ll text you once it’s confirmed.')}
      ${checkoutSteps()}
      <div class="layout"><section class="panel stack checking"><span class="spinner" aria-hidden="true"></span><p role="status"><strong>We’re checking with your bank.</strong> Your order will be sent to the kitchen as soon as the payment is confirmed. You won’t be charged twice.</p>
        <div class="row"><button type="button" class="btn brass" data-pay="received">Show confirmed result</button><button type="button" class="btn" data-pay="none">Back to payment</button></div></section>${summary(bag.lines)}</div>`;
    const bump = state.priceBump, sold = state.soldOut, offline = !navigator.onLine;
    const blocked = (bump && !bump.ok) || (sold && !sold.ok) || offline || !bag.lines.length;
    const changes = `${bump && !bump.ok ? `<div class="notice warn change-box" role="alert"><p><strong>A price changed.</strong> ${esc(bump.name)} is now ${money(bump.to)} (was ${money(bump.from)}). Your new total is <strong>${money(cost.total)}</strong>.</p>
          <div class="row"><button type="button" class="btn brass" data-price-ok>Accept new price</button><button type="button" class="btn" data-price-remove>Remove ${esc(bump.name)}</button></div></div>` : ''}
        ${sold && !sold.ok ? `<div class="notice warn change-box" role="alert"><p><strong>Sorry, ${esc(sold.name)} just sold out.</strong> We took it out of your order, so you won’t pay for it.</p>
          <div class="row"><button type="button" class="btn brass" data-soldout-ok${bag.lines.length ? '' : ' disabled'}>Continue without it</button><button type="button" class="btn" data-go="bag">Choose a replacement</button></div></div>` : ''}
        ${offline ? '<p class="notice warn" role="alert"><strong>You’re offline.</strong> Your bag is saved. Reconnect to pay, so you’re never charged without the restaurant getting your order.</p>' : ''}`;
    const payLabel = state.placing ? 'Placing your order…' : method === 'counter' ? (state.table ? 'Place order · pay your server' : 'Place order · pay at pickup') : method === 'card' ? 'Pay ' + money(cost.total) : 'Pay ' + money(cost.total) + ' with ' + payMethods[method][0];
    const promo = promos[state.promo];
    return `${pageHead('Payment', 'Review and pay', 'Add a tip, use a promo code and choose how you’d like to pay.')}
      ${checkoutSteps()}
      <div class="layout"><div class="stack">
        ${state.assisted ? `<p class="notice assist-note">${svg('check')} <span><strong>MenuAssist filled this in from your chat.</strong> Check the details, then pay.</span></p>` : ''}
        ${changes}
        ${reviewPanel()}
        ${state.payment === 'declined' ? '<p class="notice warn" role="alert"><strong>Your card was declined.</strong> Nothing was charged and your bag is saved. Try again or choose another way to pay.</p>' : ''}
        <section class="panel stack">
          <div class="sec-row"><h2 class="sec">Add a tip</h2><small class="muted">100% goes to the kitchen and service team</small></div>
          <div class="tips" role="group" aria-label="Tip">
            ${tipChoices.map(value => `<button type="button" class="tip" data-tip="${value}" aria-pressed="${state.tip === value}"><strong>${value}%</strong><small>${money(Math.round(cost.subtotal * Number(value) / 100))}</small></button>`).join('')}
            <button type="button" class="tip" data-tip="custom" aria-pressed="${state.tip === 'custom'}"><strong>Other</strong><small>${state.tip === 'custom' ? money(cost.tip) : 'Your amount'}</small></button>
            <button type="button" class="tip" data-tip="0" aria-pressed="${state.tip === '0'}"><strong>No tip</strong><small>${money(0)}</small></button>
          </div>
          ${state.tip === 'custom' ? `<label class="field tip-custom">Tip amount in dollars<input type="number" min="0" max="500" step="0.5" inputmode="decimal" data-tip-custom value="${esc(state.tipCustom || '')}" placeholder="0.00"></label>` : ''}
        </section>
        <section class="panel stack">
          <h2 class="sec">Promo code</h2>
          ${promo ? `<div class="promo-on"><span>${svg('check')}<strong>${esc(state.promo)}</strong> · ${esc(promo.label)}${cost.discount ? ` · you save ${money(cost.discount)}` : ' · add more items to use this code'}</span><button type="button" class="text-btn" data-promo-remove>Remove</button></div>`
            : `<form class="promo" id="promoForm"><label class="field">Have a code?<input name="code" maxlength="20" autocomplete="off" placeholder="Enter code" value="${esc(state.promoTry || '')}"></label><button class="btn" type="submit">Apply</button></form>
            ${state.promoError ? `<p class="err" role="alert">${esc(state.promoError)}</p>` : '<p class="muted small">Sample codes: WELCOME10 (10% off) or PALACE5 ($5 off $40+).</p>'}`}
        </section>
        <section class="panel stack">
          <h2 class="sec">How would you like to pay?</h2>
          <div class="paymethods" role="radiogroup" aria-label="Payment method">${Object.entries(payMethods).filter(([id]) => id !== 'counter' || counterOk).map(([id, [label]]) =>
            `<button type="button" role="radio" class="paym" data-paym="${id}" aria-checked="${method === id}">${svg({ card: 'card', apple: 'apple', google: 'google', counter: 'store' }[id])}<span>${id === 'counter' && state.table ? 'Pay your server' : label}</span></button>`).join('')}</div>
          ${method === 'card' ? `<div class="card-form">
            <div class="card-visual" aria-hidden="true"><span class="cv-top"><span class="cv-chip"></span><span class="cv-brand">VISA</span></span>
              <span class="cv-num">4242 4242 4242 4242</span><span class="cv-foot"><span><small>Card holder</small>${esc(state.guest.name || 'Your name')}</span><span><small>Expires</small>08/28</span></span></div>
            <div class="cols"><label class="field">Name on card<input value="${esc(state.guest.name)}" readonly autocomplete="off"></label><label class="field">Card number<input value="4242 4242 4242 4242" readonly autocomplete="off"></label></div>
            <div class="cols3"><label class="field">Expiry<input value="08 / 28" readonly autocomplete="off"></label><label class="field">Security code<input value="•••" readonly autocomplete="off"></label><label class="field">ZIP code<input value="11419" readonly autocomplete="off"></label></div>
            <p class="muted small">A sample card is filled in. No real card is charged in this preview.</p></div>`
            : method === 'counter' && state.table ? `<p class="notice">Pay your server by card or cash when you’re ready. Total so far <strong>${money(cost.total)}</strong>.</p>`
            : method === 'counter' ? `<p class="notice">Pay by card or cash when you collect. Please have <strong>${money(cost.total)}</strong> ready.</p>`
            : `<p class="notice">You’ll confirm the payment with ${payMethods[method][0]} on your phone.</p>`}
        </section>
        <section class="panel paybox">
          <div class="pay-total"><span>Total</span><strong>${money(cost.total)}</strong></div>
          <button type="button" class="btn brass lg block" data-pay="received"${blocked || state.placing ? ' disabled aria-disabled="true"' : ''}${state.placing ? ' aria-busy="true"' : ''}>${svg('lock')} ${payLabel}</button>
          ${blocked && !offline && bag.lines.length ? '<p class="muted small">Check the change above to continue.</p>' : ''}
          <p class="secure">${svg('lock')} Secure checkout. Card details go straight to the payment provider. We never see or store them.</p>
          <p class="demo-out">Preview other results: <button type="button" class="text-btn" data-pay="declined">Card declined</button> · <button type="button" class="text-btn" data-pay="checking">Payment still checking</button> · <button type="button" class="text-btn" data-demo-change="price">Price changed</button> · <button type="button" class="text-btn" data-demo-change="soldout">Item sold out</button></p>
        </section>
        <div class="cta-row"><button type="button" class="btn" data-go="checkout">← Back to your details</button><span></span></div>
      </div>${summary(bag.lines)}</div>`;
  }

  function done() {
    const order = orderBy(state.lastOrder);
    if (!order) { state.step = 'fulfill'; return fulfill(); }
    const cost = orderCost(order);
    const method = order.method;
    const phone = String(order.guest.phone || '').replace(/^(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
    const how = { sms: 'by text to ' + phone, email: 'to ' + (order.guest.email || 'your email'), web: 'on your tracking page' }[order.guest.channel] || 'by text';
    const paid = order.payAtCounter ? `<p class="paid due">${svg('store')} Pay <strong>${money(cost.total)}</strong> when you pick up</p>` : `<p class="paid">${svg('check')} Paid <strong>${money(cost.total)}</strong> with ${esc(payMethods[order.payMethod || 'card'][1])}</p>`;
    return `${checkoutSteps()}
      <section class="confirm-hero">
        <span class="big-check" aria-hidden="true">${svg('check')}</span>
        <div><p class="kicker">Order ${esc(order.id)} · ${esc(order.table ? 'Dine-in · Table ' + order.table : methods[method][0])}</p><h1>Thank you, ${esc(firstName(order.guest.name))}! Your order is in.</h1>
        <p class="lead">Demo updates ${esc(how)}. Follow the order here as staff accept it. No messages are sent.</p></div>
      </section>
      <div class="layout"><div class="stack">
        <section class="panel stack">
          <div class="eta-row"><div><small>${order.table ? 'At your table around' : method === 'delivery' ? 'Estimated arrival' : 'Ready around'}</small><strong>${esc(clock(order.promise))}</strong></div><span class="chip warn">Waiting for the restaurant</span></div>
          <ol class="mini-track"><li class="done"><span></span>Order placed</li><li><span></span>Accepted</li><li><span></span>Preparing</li><li><span></span>${method === 'delivery' ? 'On the way' : 'Ready'}</li></ol>
          <div class="row"><button type="button" class="btn brass" data-track-open="${esc(order.id)}">Track my order</button><button type="button" class="btn" data-print>Print receipt</button><button type="button" class="btn" data-new-order>Start a new order</button></div>
          <p class="muted small demo-link">Demo: <a href="demo.html#orders">Run this order</a> · <a href="owner-dashboard.html?role=manager&amp;panel=orders&amp;order=${esc(queueId(order))}#owner-orders">see this order arrive in the restaurant’s live orders</a></p>
        </section>
        ${rewardsPanel(order)}
        <section class="panel stack">
          <h2 class="sec">${svg(method === 'delivery' ? 'truck' : method === 'curbside' ? 'car' : 'store')} ${order.table ? 'Dine-in' : method === 'delivery' ? 'Delivering to' : 'Pick up at'}</h2>
          ${order.table ? `<p class="notice">We’ll bring it to <strong>Table ${order.table}</strong>. Want something else? <a href="${menuHref}">Order more from the menu</a>.</p>`
            : method === 'delivery' ? `<p><strong>${esc(order.guest.address)}</strong>${order.guest.apt ? ', ' + esc(order.guest.apt) : ''}</p>${order.guest.notes ? `<p class="muted">Driver note: ${esc(order.guest.notes)}</p>` : ''}`
            : `<p><strong>${esc(branch().name)}</strong><br>${esc(address())}</p>
            ${method === 'curbside' ? `<p class="notice">Park by the side entrance and tap <strong>“I’m here”</strong> on the tracking page. We’ll bring it to your ${esc([order.guest.color, order.guest.make, order.guest.model].filter(Boolean).join(' '))}.</p>` : '<p class="notice">Head to the counter and give your name or order number.</p>'}
            <div class="row"><a class="text-btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address())}">Get directions</a><a class="text-btn" href="tel:+17188461800">Call the restaurant</a></div>`}
        </section>
      </div>${summary(order.lines, order, paid)}</div>`;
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
    return `${pageHead('Tracking', 'Follow your order', 'Choose an order to follow its progress.')}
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
        ${order.method === 'delivery' ? `<div class="stack"><h2>Delivery</h2><p>${esc(order.guest.address || 'Address missing')}</p>${order.guest.notes ? `<p class="muted">${esc(order.guest.notes)}</p>` : ''}${order.driver ? `<p class="notice${order.status === 'delivered' ? ' good' : ''}">${order.status === 'delivered' ? 'Delivered by' : 'Your driver:'} <strong>${esc(order.driver)}</strong></p>` : ''}</div>` : ''}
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

  /* The restaurant queue (owner-dashboard.html) picks paid orders up from this inbox. */
  const queueDish = { 'sample-butter': 'butter', 'sample-tikka': 'tikka', 'sample-naan': 'naan', 'sample-samosa': 'samosa', 'sample-lassi': 'lassi', 'sample-jamun': 'jamun', 'addon-panipuri': 'panipuri', 'addon-tikki': 'tikki', 'addon-chai': 'chai' };
  const queueId = order => order.id; // the guest and the restaurant quote the same order number
  function sendToRestaurant(order) {
    const items = {};
    const dishes = [];
    for (const line of order.lines) {
      let id = queueDish[line.key];
      if (!id && line.dishId) {
        id = ('web-' + line.key.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase()).slice(0, 80);
        dishes.push({ id, name: line.name + (line.options?.length ? ' (' + line.options.join(', ') + ')' : ''), price: line.unit, photo: line.image || '', kds: kdsStation(line.dishId) });
      }
      if (id) items[id] = (items[id] || 0) + line.quantity;
    }
    const minutes = Math.max(10, Math.round((order.promise - Date.now()) / 60000));
    const guest = order.guest;
    const spice = order.lines.find(line => line.options && line.options.length)?.options[0] || 'Medium';
    const ticket = {
      id: queueId(order), branchId: 'richmond', method: order.method, payment: order.payAtCounter ? 'Pay at pickup' : 'Paid',
      name: guest.name + (order.table ? ' · Table ' + order.table : ''), email: String(guest.email || '').slice(0, 100), table: order.table || null, phone: String(guest.phone || '').replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3'), channel: guest.channel === 'email' ? 'Email' : 'SMS',
      address: order.method==='delivery' ? [guest.address,guest.apt,!guest.address.includes(guest.zip) && guest.zip].filter(Boolean).join(', ') : '',
      vehicle: { make: guest.make || '', model: guest.model || '', color: guest.color || '', plate: guest.plate || '', instructions: order.table ? 'Dine-in Table ' + order.table : order.method==='pickup' ? '' : guest.notes || '' },
      items, dishes, spice, cost: { subtotal: order.cost.subtotal - order.cost.discount, tax: order.cost.tax, fee: order.cost.fee, tip: order.cost.tip, total: order.cost.total },
      etaMinutes: minutes, scheduledMinutes: order.when === 'later' ? Math.max(0, minutes - 30) : null
    };
    try {
      const inbox = JSON.parse(localStorage.getItem('palace-restaurant-inbox') || '[]');
      localStorage.setItem('palace-restaurant-inbox', JSON.stringify([...(Array.isArray(inbox) ? inbox : []).filter(item => item.id !== ticket.id), ticket].slice(-20)));
    } catch { /* The guest confirmation still shows. */ }
  }

  main.addEventListener('change',ev=>{
    if(ev.target.id==='serviceDay'){
      state.slotDate=ev.target.value;
      state.slotDay=state.slotDate;
      save();render();
    }
  });
  function place() {
    const bag = bagLines();
    if (!bag.lines.length) { state.step = 'bag'; save(); render(); return; }
    const schedule = state.when==='later' && slotTime(state.slot,state.slotDate)<Date.now()+readyIn[state.method][1]*60000;
    const zip=state.guest.zip || state.guest.address?.match(/\b\d{5}\b/)?.[0];
    if(state.method==='delivery' && !/^(111|113|114|116)\d{2}$/.test(zip||'')){
      state.placing=false;state.payment='none';state.step='checkout';save();render();
      main.querySelector('[name=zip]')?.focus();say('Enter a supported Queens ZIP code.');return;
    }
    const problem = schedule ? 'Please select a later time in New York.' : window.PalaceDemo.check(bag.lines);
    if (problem || !navigator.onLine) {
      state.placing = false; state.payment = 'none'; state.step = schedule ? 'fulfill' : 'bag'; save(); render();
      alert(problem || 'Reconnect before placing the order. Your bag is saved.');
      return;
    }
    const cost = pricing(bag.lines);
    const counter = state.payMethod === 'counter' && state.method !== 'delivery';
    const promise = state.table ? Date.now() + 25 * 60000 : state.when === 'later' ? slotTime(state.slot, state.slotDate) : Date.now() + readyIn[state.method][1] * 60000;
    const ids=new Set([...orders(),...PalaceDemo.orders()].map(x=>x.id));
    let id;
    do { id='RH-'+(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000); } while(ids.has(id));
    const created = {
      id,
      method: state.method,
      when: state.when,
      table: state.table || 0,
      guest: { ...state.guest },
      lines: bag.lines.map(item => ({ ...item, packed: false })),
      cost,
      payMethod: counter ? 'counter' : state.payMethod,
      payAtCounter: counter,
      kitchenNote: [state.table ? 'Dine-in Table ' + state.table : '', state.instructions || ''].filter(Boolean).join(' · '),
      utensils: Boolean(state.utensils),
      status: 'received',
      paymentLabel: counter ? 'Pay at pickup · awaiting restaurant acceptance' : 'Payment received · awaiting restaurant acceptance',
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
    created.rewardsFor = countForMember(created);
    state.orders = [created, ...orders().filter(item => item.id !== created.id)];
    window.PalaceDemo.record(created);
    sendToRestaurant(created);
    if (webMode()) {
      for (const line of R.bag.filter(entry => entry.dishId)) R.update(line.key, 0);
      R.setNote?.('');
    }
    state.selected = created.id;
    state.trackId = created.id;
    state.lastOrder = created.id;
    state.payment = 'received';
    state.step = 'done';
    state.assisted = false;
    state.placing = false;
    state.priceBump = null;
    state.soldOut = null;
    save();
    say('Order ' + created.id + ' placed. Waiting for the restaurant to accept it.');
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    document.querySelectorAll('[data-nav]').forEach(link => {
      const on = link.dataset.nav === (state.view === 'guest' ? 'guest' : state.view);
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (state.view === 'track') syncFromRestaurant();
    main.innerHTML = state.view === 'staff' ? staff() : state.view === 'track' ? track() : guest();
    const ticket = window.PalaceDemo.get().tickets[state.trackId];
    if (ticket && state.view === 'track') main.insertAdjacentHTML('afterbegin',
      `<p class="notice" role="status">Demo · ${esc(state.trackId)} ${ticket.delay ? ' · Delayed '+ticket.delay+' min' : ''}${ticket.refund ? ' · Refunded '+money(ticket.refund) : ''} <a href="demo.html#guest">Support &amp; feedback</a></p>`);
  }
  // A kitchen or dashboard tab moved the order on: show it straight away.
  addEventListener('storage', event => {
    if (event.key === window.PalaceDemo.key && state.view === 'track') render();
    if (event.key === RESTAURANT_BOARD && state.view === 'track' && syncFromRestaurant()) render();
  });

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
    if (method) {
      if (state.method !== method.dataset.method) state.guest.notes = '';
      state.method = method.dataset.method; save(); render(); }
    if (when) { state.when = when.dataset.when; save(); render(); }
    if (go) { state.step = go.dataset.go; save(); render(); window.scrollTo(0, 0); }
    if (pay) {
      if (pay.disabled || state.placing) return;
      if (pay.dataset.pay === 'received') {
        // One tap places one order: the button locks at once and the order is sent once.
        state.placing = true; state.payment = 'received'; save(); render(); say('Placing your order…');
        setTimeout(place, 700);
        return;
      }
      state.payment = pay.dataset.pay;
      if (state.payment === 'received') place();
      else { save(); render(); say(state.payment === 'declined' ? 'Card declined. Nothing was charged and your bag is saved.' : state.payment === 'checking' ? 'Confirming your payment.' : 'Back to payment.'); }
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
    const qty = event.target.closest('[data-qty]');
    if (qty && webMode()) {
      const key = qty.dataset.qty;
      const delta = Number(qty.dataset.delta);
      if (key.startsWith('add:') && delta > 0) {
        const dish = webDish(key.slice(4));
        if (dish && R.add(dish.id, 1)) say(dish.name + ' added to your bag.');
      } else if (key.startsWith('web:')) {
        const line = R.bag.find(entry => 'web:' + entry.key === key);
        if (line) {
          const next = Math.max(0, Math.min(20, line.quantity + delta));
          R.update(line.key, next);
          say(`${line.name}: ${next} in your bag.`);
        }
      }
      save(); render();
    } else if (qty) {
      const item = catalog.find(entry => entry.key === qty.dataset.qty);
      if (item) {
        state.qty = { ...state.qty };
        const now = state.qty[item.key] ?? item.quantity;
        state.qty[item.key] = Math.max(0, Math.min(20, now + Number(qty.dataset.delta)));
        save(); render();
        say(`${item.name}: ${state.qty[item.key]} in your bag.`);
      }
    }
    const tip = event.target.closest('[data-tip]');
    if (tip) { state.tip = tip.dataset.tip; save(); render(); if (state.tip === 'custom') main.querySelector('[data-tip-custom]')?.focus(); }
    const paym = event.target.closest('[data-paym]');
    if (paym && payMethods[paym.dataset.paym]) { state.payMethod = paym.dataset.paym; save(); render(); main.querySelector(`[data-paym="${state.payMethod}"]`)?.focus(); }
    const slot = event.target.closest('[data-slot-pick]');
    if (slot) { Object.assign(state, { slot: slot.dataset.slotPick }); save(); render(); }
    if (event.target.closest('[data-promo-remove]')) { state.promo = ''; state.promoTry = ''; state.promoError = ''; save(); render(); say('Promo code removed.'); }
    if (event.target.closest('[data-reset-bag]')) { state.qty = {}; save(); render(); }
    const trackOpen = event.target.closest('[data-track-open]');
    if (trackOpen) { state.trackId = trackOpen.dataset.trackOpen; state.view = 'track'; save(); history.pushState(null, '', 'order-flow.html?view=track'); render(); window.scrollTo(0, 0); }
    if (event.target.closest('[data-new-order]') && webMode()) { location.href = menuHref; return; }
    if (event.target.closest('[data-new-order]')) { Object.assign(state, { step: 'fulfill', qty: {}, promo: '', promoTry: '', promoError: '', payment: 'none', instructions: '', utensils: false, lastOrder: '' }); save(); render(); window.scrollTo(0, 0); }
    if (event.target.closest('[data-print]')) window.print();
    if (event.target.closest('[data-leave-table]')) { state.table = 0; save(); render(); say('Choose pickup, curbside or delivery.'); }
    const demoChange = event.target.closest('[data-demo-change]');
    if (demoChange) {
      const lines = bagLines().lines;
      if (!lines.length) return;
      if (demoChange.dataset.demoChange === 'price') {
        const item = lines[0];
        state.priceBump = { key: item.key, name: item.name, from: item.unit, to: item.unit + 100, ok: false };
        say(`${item.name} now costs ${money(item.unit + 100)}. Confirm the new price to pay.`);
      } else {
        const item = lines[lines.length - 1];
        removeLine(item.key);
        state.soldOut = { name: item.name, ok: false };
        say(`${item.name} sold out and was taken out of your order.`);
      }
      state.payment = 'none'; save(); render();
      main.querySelector('.change-box')?.scrollIntoView({ block: 'center' });
    }
    if (event.target.closest('[data-price-ok]') && state.priceBump) { state.priceBump.ok = true; save(); render(); say('New price accepted.'); }
    if (event.target.closest('[data-price-remove]') && state.priceBump) { removeLine(state.priceBump.key); const name = state.priceBump.name; state.priceBump = null; save(); render(); say(name + ' removed.'); }
    if (event.target.closest('[data-soldout-ok]') && state.soldOut) { state.soldOut.ok = true; save(); render(); say('Continuing without it.'); }
  });
  function removeLine(key) {
    if (webMode()) { const line = R.bag.find(entry => 'web:' + entry.key === key); if (line) R.update(line.key, 0); }
    else { state.qty = { ...state.qty, [key]: 0 }; }
  }
  addEventListener('online', () => { if (state.step === 'pay') render(); });
  addEventListener('offline', () => { if (state.step === 'pay') render(); });

  main.addEventListener('change', event => {
    if (event.target.matches('[data-note]')) { state.instructions = event.target.value.slice(0, 200); save(); }
    if (event.target.matches('[data-utensils]')) { state.utensils = event.target.checked; save(); }
    if (event.target.matches('[data-tip-custom]')) {
      const value = Math.max(0, Math.min(500, Number(event.target.value) || 0));
      state.tipCustom = value ? String(value) : ''; save(); render(); say('Tip updated.');
    }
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
    if (form.id === 'promoForm') {
      const code = String(new FormData(form).get('code') || '').trim().toUpperCase();
      state.promoTry = code;
      if (promos[code]) { state.promo = code; state.promoError = ''; say('Promo code applied.'); }
      else state.promoError = code ? `“${code}” isn’t a valid code. Check the spelling and try again.` : 'Enter a promo code first.';
      save(); render();
      if (state.promoError) main.querySelector('#promoForm input')?.focus();
      return;
    }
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
    if (action === 'accept' && (order.paymentLabel.startsWith('Payment received') || order.payAtCounter)) { order.status = 'confirmed'; order.paymentLabel = order.payAtCounter ? 'Pay at pickup' : 'Payment received'; }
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
