(() => {
  const KEY = 'palace-owner-dashboard';
  const main = document.querySelector('#ownerContent');
  const summaryPanel = document.querySelector('#ownerSummary');
  const live = document.querySelector('#live');
  const nav = document.querySelector('#nav');
  const side = document.querySelector('#side');
  const menuBtn = document.querySelector('#menuBtn');
  const alertsBtn = document.querySelector('#alertsBtn');
  const alertsDialog = document.querySelector('#alertsDialog');
  const queueSection = document.querySelector('#owner-orders');
  const queueFrame = document.querySelector('#ownerQueue');
  const queueUrl = (params = '') => 'owner-dashboard.html?panel=orders' + params + '#owner-orders';
  const orderBoard = queueUrl();
  const attentionBoard = queueUrl('&status=attention');
  const localFile = location.protocol === 'file:';
  const queueOrigin = localFile ? '*' : location.origin;
  let orderSession = window.RestaurantReview?.readOwnerSession()?.checkout;
  const data = window.RestaurantData || {};
  const branch = (data.branches || [])[0] || { name: 'Richmond Hill', hours: [[['11:30', '23:00']]] };
  const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((cents || 0) / 100);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const pages = [
    ['overview', 'Overview'],
    ['orders', 'Orders'],
    ['reservations', 'Reservations'],
    ['events', 'Catering and events'],
    ['offers', 'Offers'],
    ['menu', 'Menu'],
    ['website', 'Website'],
    ['reviews', 'Reviews'],
    ['marketing', 'Marketing'],
    ['reports', 'Reports'],
    ['setup', 'Restaurant setup'],
    ['settings', 'Settings']
  ];
  const sampleOrders = [
    { id: 'RH-1842', guest: 'Jordan Lee', method: 'Curbside', status: 'Awaiting acceptance', tone: 'warn', amount: 4790, promise: '4:50 PM' },
    { id: 'RH-1847', guest: 'Amina Shah', method: 'Pickup', status: 'Preparing', tone: '', amount: 3295, promise: '4:30 PM' },
    { id: 'RH-1851', guest: 'Marcus Chen', method: 'Curbside', status: 'Checked in', tone: 'good', amount: 3190, promise: '4:21 PM' },
    { id: 'RH-1856', guest: 'Priya Nair', method: 'Delivery', status: 'Ready for courier', tone: '', amount: 2790, promise: '4:25 PM' },
    { id: 'RH-1860', guest: 'Elena Ruiz', method: 'Pickup', status: 'Collected', tone: 'good', amount: 1495, promise: '3:40 PM' },
    { id: 'RH-1863', guest: 'Omar Khan', method: 'Delivery', status: 'Out for delivery', tone: 'warn', amount: 3190, promise: '4:19 PM' }
  ];
  const orderRows = session => session?.orders.length ? session.orders.map(order => {
    const labels = { received: 'Awaiting acceptance', confirmed: 'Confirmed', preparing: 'Preparing', ready: 'Ready', arrived: 'Checked in', acknowledged: 'Acknowledged', bringing: 'On the way to the car', out: 'Out for delivery', delivered: 'Delivered', collected: 'Collected', cancelled: 'Cancelled' };
    const time = new Date(Date.UTC(2000, 0, 1, 18, order.promise));
    return {
      id: order.id, guest: order.name, method: { pickup: 'Pickup', curbside: 'Curbside', delivery: 'Delivery' }[order.method],
      status: labels[order.status], tone: order.status === 'received' || order.payment === 'Refund pending' ? 'warn' : '',
      amount: order.cost.total, promise: time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
    };
  }) : sampleOrders;
  let orders = orderRows(orderSession);
  const reservations = [
    { id: 'RS-204', name: 'Leela Kapoor', party: 4, time: '7:00 PM', note: 'Window table if available', status: 'Callback needed' },
    { id: 'RS-205', name: 'Daniel Ortiz', party: 2, time: '7:30 PM', note: 'Anniversary dinner', status: 'Confirmed' },
    { id: 'RS-206', name: 'Meera Shah', party: 6, time: '8:15 PM', note: 'High chair requested', status: 'Callback needed' }
  ];
  const inquiries = [
    { id: 'EV-11', kind: 'Catering', name: 'Office lunch · Half pan', when: 'Dec 23', guests: '24 guests', status: 'New inquiry' },
    { id: 'EV-12', kind: 'Banquet', name: 'Galaxy Hall 1 · Wedding reception', when: 'Jan 9', guests: '160 guests', status: 'Follow up' },
    { id: 'EV-13', kind: 'Event', name: 'Christmas at the Palace', when: 'Dec 25', guests: 'Dining room', status: 'Published' }
  ];
  const reviews = [
    { id: 'RV-1', name: 'Sample guest', rating: '5', text: 'Butter chicken and garlic naan arrived hot.', status: 'Needs reply' },
    { id: 'RV-2', name: 'Sample guest', rating: '4', text: 'Curbside pickup was ready at the promised time.', status: 'Needs reply' },
    { id: 'RV-3', name: 'Sample guest', rating: '3', text: 'The dining room was busy and the wait ran long.', status: 'Needs reply' }
  ];
  const menuItems = [
    ['butter-chicken', 'Butter Chicken', 'Signature Curries'],
    ['chicken-tikka-masala', 'Chicken Tikka Masala', 'Signature Curries'],
    ['garlic-naan', 'Garlic Naan', 'Breads'],
    ['vegetable-samosa-2', 'Vegetable Samosa (2)', 'Appetizers'],
    ['mango-lassi', 'Mango Lassi', 'Drinks'],
    ['gulab-jamun-2', 'Gulab Jamun (2)', 'Desserts'],
    ['tandoori-chicken', 'Tandoori Chicken', 'Tandoori Specialties'],
    ['lamb-chops-5', 'Lamb Chops (5)', 'Tandoori Specialties'],
    ['veg-biryani', 'Veg Biryani', 'Rice and Biryani'],
    ['chicken-biryani', 'Chicken Biryani', 'Rice and Biryani'],
    ['lamb-biryani', 'Lamb Biryani', 'Rice and Biryani']
  ];

  const blank = () => ({
    unavailable: ['lamb-chops-5'],
    hoursOpen: '11:30',
    hoursClose: '23:00',
    pickupPaused: false,
    deliveryPaused: false,
    replies: {}, prices: {}, drafts: [], reservationStatus: {}, tomorrowHours: null, setup: null, website: {}
  });
  const load = () => {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || 'null') }; }
    catch { return blank(); }
  };
  let state = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* The current view still works. */ } };
  const say = text => { live.textContent = text; };
  const page = () => {
    const id = new URLSearchParams(location.search).get('page') || 'overview';
    return id !== 'orders' && pages.some(([key]) => key === id) ? id : 'overview';
  };
  const waiting = () => orders.filter(order => order.status === 'Awaiting acceptance');
  const statusFor = item => state.reservationStatus[item.id] || item.status;
  const callbacks = () => reservations.filter(item => statusFor(item) === 'Callback needed');
  const openInquiries = () => inquiries.filter(item => item.status !== 'Published');
  const unreplied = () => reviews.filter(item => !state.replies[item.id]);
  const orderAlerts = () => orderSession?.orders.length ? orderSession.feed
    .filter(event => event.audience === 'Staff' && event.orderId)
    .map(event => {
      const order = orderSession.orders.find(item => item.id === event.orderId);
      return {
        href: queueUrl('&order=' + encodeURIComponent(event.orderId)),
        label: event.title,
        detail: [event.orderId, orderSession.branches[order?.branchId]?.name].filter(Boolean).join(' · ')
      };
    }) : [
    waiting().length ? { href: queueUrl('&status=new'), label: `${waiting().length} order waiting for acceptance`, detail: 'Review incoming orders' } : null,
    { href: queueUrl('&queue=curbside'), label: 'Curbside guest checked in', detail: 'Review the curbside queue' },
    { href: attentionBoard, label: 'Delivery and refund exceptions', detail: 'Filter by Needs attention' }
  ];
  const actionsNeeded = () => [
    ...orderAlerts(),
    callbacks().length ? { href: 'owner-dashboard.html?page=reservations', label: `${callbacks().length} reservation callbacks`, detail: 'Tonight’s sample requests' } : null,
    openInquiries().length ? { href: 'owner-dashboard.html?page=events', label: `${openInquiries().length} catering or banquet inquiries`, detail: 'Sample requests for this layout' } : null,
    unreplied().length ? { href: 'owner-dashboard.html?page=reviews', label: unreplied().length === 1 ? '1 sample review needs a reply' : `${unreplied().length} sample reviews need a reply`, detail: 'Preview review queue' } : null,
    state.unavailable.length ? { href: 'owner-dashboard.html?page=menu', label: `${state.unavailable.length} ${state.unavailable.length === 1 ? 'dish' : 'dishes'} marked unavailable`, detail: 'Preview menu control' } : null
  ].filter(Boolean);
  const notificationItems = items => items.map(item => `<li><a href="${esc(item.href)}"><span><strong>${esc(item.label)}</strong><br><small>${esc(item.detail)}</small></span><span aria-hidden="true">›</span></a></li>`).join('');

  function renderNav() {
    const current = page();
    const counts = { orders: waiting().length, reservations: callbacks().length, events: openInquiries().length, reviews: unreplied().length };
    nav.innerHTML = pages.map(([id, label]) => `<a href="${esc(pageUrl(id))}" ${id === current ? 'aria-current="page"' : ''}>${label}${counts[id] ? `<small>${counts[id]}</small>` : ''}</a>`).join('');
  }

  function head(kicker, title) {
    document.querySelector('#kicker').textContent = kicker;
    document.querySelector('#title').textContent = title;
    document.title = `${title} · Royal India Palace`;
  }

  const modules = [
    ['menu', 'Update menu', 'M5 3v7a3 3 0 0 0 6 0V3M8 3v18M19 21V3c-3 1-4 6-4 10h4'],
    ['orders', 'Manage orders', 'M4 8h16l-1 13H5L4 8Zm4 0V6a4 4 0 0 1 8 0v2'],
    ['reservations', 'Reservations', 'M5 6h14v14H5zM5 10h14M8 4v4m8-4v4'],
    ['events', 'Manage events', 'm4 20 4-12 8 8-12 4ZM15 4l1 3m4 3-3 1m2-7-3 3'],
    ['offers', 'Create offer', 'M3 4h8l9 9-7 7-10-9zm4 4h.01'],
    ['website', 'Edit website', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a16 16 0 0 1 0 20 16 16 0 0 1 0-20'],
    ['reviews', 'Customer reviews', 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z'],
    ['marketing', 'Marketing', 'M3 10v4h4l10 4V6L7 10zm4 4 2 5m11-9 2-2m-2 6 2 2'],
    ['reports', 'View reports', 'M4 20v-6m5 6v-9m5 9v-6m5 6V9M4 10l5-4 5 3 6-5']
  ];
  const pageUrl = id => id === 'orders' ? orderBoard : 'owner-dashboard.html?page=' + id;
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const sampleSales = () => orders.filter(order => ['Collected', 'Delivered'].includes(order.status)).reduce((sum, order) => sum + order.amount, 0);
  let proposal = null;
  let promptText = '';

  function overview() {
    head('Restaurant management dashboard', data.name || 'Royal India Palace');
    const alerts = actionsNeeded();
    const metrics = [
      ['Today’s sales', money(sampleSales()), 'reports'], ['Orders', orders.length, 'orders'],
      ['Reservations', reservations.length, 'reservations'], ['Event inquiries', openInquiries().length, 'events']
    ];
    summaryPanel.innerHTML = `<div class="home-metrics">${metrics.map(([label, value, id]) => `<a href="${pageUrl(id)}"><span>${label}</span><strong data-owner-metric="${id}">${value}</strong></a>`).join('')}</div>
      <p class="sample-note">Sample activity · Richmond Hill</p>`;
    return `<section class="owner-home">
      <section class="owner-actions" aria-labelledby="owner-actions">
        <h2 id="owner-actions">Quick actions</h2>
        <div class="module-grid">${modules.map(([id, label, path]) => `<a class="module-tile" href="${pageUrl(id)}">${icon(path)}<strong>${label}</strong></a>`).join('')}</div>
      </section>
      <section class="home-notifications" aria-labelledby="homeNotifications">
        <div class="notification-heading"><h2 id="homeNotifications">Notifications</h2><button class="notification-link" type="button" data-open-alerts>View all (${alerts.length})</button></div>
        ${alerts.length ? `<ul class="notification-list">${notificationItems(alerts.slice(0, 3))}</ul>` : '<p class="muted">You’re all caught up.</p>'}
      </section>
      ${assistantPanel()}
      <div class="home-links"><a href="${pageUrl('setup')}">Restaurant setup and menu import</a><a href="work/restaurant-ordering-mockups.html?view=flow">Review order flow</a></div>
    </section>`;
  }

  const draftFields = {
    events: [['title', 'Event or inquiry title'], ['type', 'Type', ['Private dining', 'Banquet', 'Catering', 'Public event', 'Venue tour']], ['date', 'Requested date', 'date'], ['guests', 'Guest count', 'number'], ['venue', 'Hall, package, or service'], ['contact', 'Guest contact'], ['budget', 'Budget or quote'], ['notes', 'Menu and notes', 'textarea']],
    offers: [['title', 'Offer name'], ['type', 'Offer type', ['Meal deal', 'Limited-time special', 'Discount', 'Loyalty reward']], ['start', 'Starts', 'date'], ['end', 'Ends', 'date'], ['terms', 'Price, eligibility, and terms', 'textarea']],
    marketing: [['title', 'Campaign name'], ['channel', 'Channel', ['Email', 'SMS', 'Social', 'Website']], ['audience', 'Audience'], ['date', 'Planned date', 'date'], ['copy', 'Message draft', 'textarea']]
  };
  const field = (name, label, type = 'text', value = '', required = false) => {
    const attrs = ` name="${name}"${required ? ' required' : ''}`;
    if (Array.isArray(type)) return `<label class="field">${label}<select${attrs}>${type.map(option => `<option${option === value ? ' selected' : ''}>${esc(option)}</option>`).join('')}</select></label>`;
    if (type === 'textarea') return `<label class="field">${label}<textarea${attrs} rows="3" maxlength="800">${esc(value)}</textarea></label>`;
    return `<label class="field">${label}<input${attrs} type="${type}" value="${esc(value)}"${type === 'number' ? ' min="1" max="10000"' : ' maxlength="200"'}></label>`;
  };

  function draftEditor(kind, title) {
    const fields = draftFields[kind];
    const drafts = state.drafts.filter(item => item.kind === kind);
    return `<section class="panel stack">
      <h2>${title}</h2><form class="owner-form" data-draft-kind="${kind}">
        ${fields.map(([name, label, type], index) => field(name, label, type, '', index === 0)).join('')}
        <div><button class="btn brass" type="submit">Save draft</button></div>
      </form>
      ${drafts.length ? `<ul class="list">${drafts.map(draft => `<li><div><strong>${esc(draft.title)}</strong>
        ${fields.slice(1).filter(([key]) => draft[key]).map(([key, label]) => `<br><small>${esc(label)} · ${esc(draft[key])}</small>`).join('')}
        </div><span class="chip">Draft</span></li>`).join('')}</ul>` : ''}
    </section>`;
  }

  const priceOf = id => state.prices[id] ?? data.dishes?.find(dish => dish.id === id)?.price;

  function parseTime(value) {
    const time = value.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
    if (!time) return '';
    let hour = Number(time[1]);
    const minute = Number(time[2] || 0);
    if (minute > 59 || (time[3] ? hour < 1 || hour > 12 : hour > 23 || !time[2])) return '';
    if (time[3]) hour = hour % 12 + (time[3].toLowerCase() === 'pm' ? 12 : 0);
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  function suggest(prompt) {
    const text = prompt.toLowerCase();
    if (/\bbiryanis?\b/.test(text) && /\b(increase|raise|add)\b/.test(text)) {
      const amount = prompt.match(/\$(\d{1,3}(?:\.\d{1,2})?)\b/);
      if (!amount) return { message: 'Include the increase in dollars, for example “Increase all biryani prices by $1.”', page: 'menu' };
      const cents = Math.round(Number(amount[1]) * 100);
      const prices = (data.dishes || []).filter(dish => dish.category === 'biryani' || /\bbiryani\b/i.test(dish.name))
        .filter(dish => Number.isSafeInteger(priceOf(dish.id)))
        .map(dish => ({ id: dish.id, name: dish.name, before: priceOf(dish.id), after: priceOf(dish.id) + cents }));
      if (!prices.length || cents === 0) return { message: 'Choose an increase above $0 for menu items with a price.', page: 'menu' };
      return { kind: 'prices', page: 'menu', message: 'Review these price changes for Richmond Hill.', rows: prices.map(dish => `${dish.name} · ${money(dish.before)} → ${money(dish.after)}`), prices };
    }
    if (/\b(hours|opening|closing)\b/.test(text)) {
      const values = prompt.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:to|–|-)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i);
      const opens = values && parseTime(values[1]);
      const closes = values && parseTime(values[2]);
      if (!opens || !closes || opens === closes) return { page: 'website', message: 'Give both times, for example “Change tomorrow’s opening hours to 12 PM to 9 PM.”' };
      if (/\btomorrow\b/.test(text)) {
        const date = new Intl.DateTimeFormat('en-CA', { timeZone: branch.timeZone || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
        const next = new Date(date + 'T12:00:00Z');
        next.setUTCDate(next.getUTCDate() + 1);
        const day = next.toISOString().slice(0, 10);
        return { kind: 'tomorrow', page: 'website', date: day, opens, closes, message: 'Review a one-day hours exception for Richmond Hill.', rows: [`${day} · ${opens}–${closes}`] };
      }
      return { page: 'website', message: 'Open Website to edit regular hours, or include “tomorrow” to prepare a one-day change.' };
    }
    if (/\b(offer|discount|family meal|promotion)\b/.test(text)) {
      return { kind: 'draft', page: 'offers', draft: { kind: 'offers', title: /weekend/.test(text) ? 'Weekend family meal' : 'Restaurant offer', type: 'Meal deal', terms: 'Add the included dishes, dates, price, and eligibility before publishing.' }, message: 'Review an offer draft and fill in the terms.' };
    }
    if (/\b(event|banquet|catering|new year|venue)\b/.test(text)) {
      return { kind: 'draft', page: 'events', draft: { kind: 'events', title: /new year/.test(text) ? 'New Year’s Eve at the Palace' : 'Restaurant event or inquiry', type: /cater/.test(text) ? 'Catering' : 'Public event', notes: 'Add the date, guest count, menu, venue or package, and quote.' }, message: 'Review an event draft. Complete the missing details before publishing or confirming.' };
    }
    if (/\b(campaign|marketing|newsletter|social)\b/.test(text)) {
      return { kind: 'draft', page: 'marketing', draft: { kind: 'marketing', title: 'Restaurant update', channel: /sms|text/.test(text) ? 'SMS' : 'Email', audience: 'Guests who opted in', copy: 'Make plans at Royal India Palace. Explore the menu and upcoming events.' }, message: 'Review a sample campaign draft.' };
    }
    const route = [
      [/\b(reservations?|tables?)\b/, 'reservations'], [/\b(orders?|curbside|delivery|tracking)\b/, 'orders'],
      [/\b(reviews?|feedback)\b/, 'reviews'], [/\b(reports?|sales|metrics)\b/, 'reports'],
      [/\b(import|pdf|onboarding|setup)\b/, 'setup'], [/\b(menu|dishes|dish)\b/, 'menu'], [/\b(website|seo)\b/, 'website']
    ].find(([match]) => match.test(text));
    return route ? { page: route[1], ...(route[1] === 'orders' && /\b(attention|overdue|late)\b/.test(text) ? { href: attentionBoard } : {}), message: 'Open the matching workspace to review the details.' } : {
      message: 'Try changing tomorrow’s hours, increasing biryani prices, drafting a family meal offer, or checking orders.'
    };
  }

  function assistantPanel() {
    const prompts = ['Change tomorrow’s opening hours to 12 PM to 9 PM', 'Increase all biryani prices by $1', 'Create a weekend family meal offer', 'Show orders needing attention'];
    const draft = proposal?.draft;
    return `<section class="assistant-panel" aria-labelledby="assistantTitle">
      <h2 id="assistantTitle">${icon('M12 3c0 6-3 9-9 9 6 0 9 3 9 9 0-6 3-9 9-9-6 0-9-3-9-9z')} AI Restaurant Assistant</h2>
      <form id="assistantForm">
        <label class="sr-only" for="assistantPrompt">Ask the restaurant assistant</label>
        <textarea id="assistantPrompt" name="prompt" maxlength="400" rows="2" required placeholder="What would you like to change in your restaurant today?">${esc(promptText)}</textarea>
        <div class="assistant-actions"><span>Guided preview · Changes stay in this demo</span><button class="btn brass" type="submit">Try AI Assistant</button></div>
      </form>
      <div class="assistant-prompts" aria-label="Example requests">${prompts.map(text => `<button type="button" data-prompt="${esc(text)}">${esc(text)}</button>`).join('')}</div>
      ${proposal ? `<div class="assistant-result" id="assistantResult" tabindex="-1">
        <strong>${esc(proposal.message)}</strong>
        ${proposal.rows ? `<ul>${proposal.rows.map(row => `<li>${esc(row)}</li>`).join('')}</ul>` : ''}
        ${draft ? `<p><strong>${esc(draft.title)}</strong><br>${esc(draft.terms || draft.notes || draft.copy)}</p>` : ''}
        <div class="row">
          ${proposal.kind ? `<button class="btn brass" type="button" data-apply-proposal>${proposal.kind === 'draft' ? 'Save draft' : 'Apply to preview'}</button>` : ''}
          ${proposal.page ? `<a class="btn" href="${proposal.href || pageUrl(proposal.page)}">Open ${esc(pages.find(([id]) => id === proposal.page)[1].toLowerCase())}</a>` : ''}
          <button class="btn" type="button" data-dismiss-proposal>Dismiss</button>
        </div>
      </div>` : ''}
    </section>`;
  }

  function setupPage() {
    head('Restaurant setup', 'Start with what you have');
    const setup = state.setup || {};
    return `<section class="panel stack">
      <p class="lead">Collect the current website, menu, logo, and photos for review.</p>
      <form class="owner-form" id="setupForm">
        ${field('restaurant', 'Restaurant name', 'text', setup.restaurant || data.name, true)}
        ${field('website', 'Existing website URL', 'url', setup.website || data.site)}
        <label class="field">Menu PDF or photo<input name="menuFile" type="file" accept="application/pdf,image/*"></label>
        <label class="field">Logo<input name="logoFile" type="file" accept="image/*"></label>
        <label class="field">Restaurant or dish photos<input name="photos" type="file" accept="image/*" multiple></label>
        ${field('menuText', 'Paste menu lines as Dish | Price | Category', 'textarea', setup.menuText)}
        <div><button class="btn brass" type="submit">Prepare preview</button></div>
      </form>
      ${state.setup ? `<p class="notice">Setup draft saved${setup.files.length ? ' · ' + esc(setup.files.join(', ')) : ''}. Files stay on your device. Menu preview rows come from the pasted text.</p>
        ${setup.items.length ? `<ul class="list">${setup.items.map(item => `<li><span>${esc(item.name)} · ${esc(item.category)}</span><strong>${money(item.price)}</strong></li>`).join('')}</ul>` : ''}` : ''}
    </section>`;
  }

  function reservationsPage() {
    head('Reservations', 'Tonight’s sample requests');
    return `<p class="lead">Reservations on the public site currently go to the restaurant by phone. This page is the owner layout for those requests.</p>
      <section class="panel"><ul class="list">${reservations.map(item => `<li><span><strong>${esc(item.name)} · ${esc(item.id)}</strong><br><small>${item.party} guests · ${esc(item.time)} · ${esc(item.note)}</small></span>
        <label class="field">Status<select data-reservation="${item.id}">${['Callback needed', 'Confirmed', 'Cancelled'].map(status => `<option${status === statusFor(item) ? ' selected' : ''}>${status}</option>`).join('')}</select></label></li>`).join('')}</ul>
      <p class="muted">Status changes are local to the demo.</p></section>`;
  }

  function eventsPage() {
    head('Catering and events', 'Inquiries and Palace dates');
    return `<p class="lead">Sample inquiries sit beside the published Richmond Hill dates and hall names already used on the site.</p>
      <div class="event-grid" style="margin-top:16px">${inquiries.map(item => `<article class="event"><span class="chip ${item.status === 'Published' ? 'good' : 'warn'}">${esc(item.status)}</span><h2>${esc(item.name)}</h2><p class="muted">${esc(item.kind)} · ${esc(item.when)} · ${esc(item.guests)}</p></article>`).join('')}</div>
      <div class="stack" style="margin-top:16px">${draftEditor('events', 'Prepare an event or catering draft')}
        <section class="panel"><h2>Published dates</h2><ul class="list">${(data.events || []).map(event => `<li><span><strong>${esc(event.title)}</strong><br><small>${esc(event.date)}</small></span><span>Richmond Hill</span></li>`).join('')}</ul></section>
      </div>`;
  }

  function menuPage() {
    head('Menu', 'Update menu');
    return `<div class="row"><p class="lead">Review prices and availability for Richmond Hill.</p><a href="${pageUrl('setup')}">Import menu draft</a></div>
      <div class="menu-grid" style="margin-top:16px">${menuItems.map(([id, name, category]) => {
        const off = state.unavailable.includes(id);
        const dish = data.dishes?.find(item => item.id === id);
        const price = priceOf(id);
        return `<article class="dish ${off ? 'off' : ''}"><div><strong>${esc(name)}</strong><br><small>${esc(category)}${price == null ? '' : ' · ' + money(price)}</small></div>
          ${dish ? `<details><summary>Ingredients and dietary details</summary>
            <p class="muted">${esc(dish.ingredients?.join(', ') || 'Ingredient details pending review.')}</p>
            <p class="muted">${esc(dish.dietary?.join(', ') || 'Dietary classification pending review.')}</p>
            <p class="muted">Confirm allergens and nutrition with the kitchen before publishing.</p></details>` : ''}
          <button type="button" class="btn ${off ? '' : 'brass'}" data-dish="${id}">${off ? 'Mark available' : 'Mark unavailable'}</button></article>`;
      }).join('')}</div>`;
  }

  function websitePage() {
    head('Website', 'Hours and public details');
    return `<p class="lead">Preview the hours shown for Richmond Hill. Saving here stays on this device and does not change the public website.</p>
      <form class="panel owner-form" id="hoursForm" style="margin-top:16px">
        ${field('hoursOpen', 'Opens', 'time', state.hoursOpen, true)}
        ${field('hoursClose', 'Closes', 'time', state.hoursClose, true)}
        ${field('headline', 'Homepage headline', 'text', state.website.headline || data.name)}
        ${field('description', 'Search description', 'textarea', state.website.description || data.description)}
        ${state.tomorrowHours ? `<p class="notice">Draft hours exception · ${esc(state.tomorrowHours.date)} · ${esc(state.tomorrowHours.opens)}–${esc(state.tomorrowHours.closes)}</p>` : ''}
        <div><button class="btn brass" type="submit">Save website draft</button></div>
      </form>`;
  }

  function reviewsPage() {
    head('Reviews', 'Sample review queue');
    return `<p class="lead">These notes are sample copy for the layout. They are not live Google reviews.</p>
      <div class="stack" style="margin-top:16px">${reviews.map(item => `<article class="panel stack"><div class="section-head"><h2>${esc(item.name)} · ${esc(item.rating)} / 5</h2><span class="chip ${state.replies[item.id] ? 'good' : 'warn'}">${state.replies[item.id] ? 'Reply saved' : 'Needs reply'}</span></div><p>${esc(item.text)}</p>
        <form class="stack" data-review="${item.id}"><label class="field">Preview reply<textarea name="reply" maxlength="240">${esc(state.replies[item.id] || '')}</textarea></label><button class="btn brass" type="submit">Save preview reply</button></form></article>`).join('')}</div>`;
  }

  function reportsPage() {
    head('Reports', 'Operational counts');
    const late = orders.filter(order => order.tone === 'warn').length;
    return `<p class="lead">Sales and orders below come from the sample shift.</p>
      <div class="stats">
        <div class="stat"><strong>${money(sampleSales())}</strong><span>Sample sales</span></div>
        <div class="stat"><strong>${orders.length}</strong><span>Sample orders today</span><em>Layout only</em></div>
        <div class="stat"><strong>${waiting().length}</strong><span>Still awaiting acceptance</span><em>Layout only</em></div>
        <div class="stat"><strong>${late}</strong><span>Orders needing attention</span><em>Layout only</em></div>
      </div>
      <section class="panel"><h2>Sample orders by method</h2><ul class="list">
        ${['Pickup', 'Curbside', 'Delivery'].map(method => `<li><span>${method}</span><strong>${orders.filter(order => order.method === method).length}</strong></li>`).join('')}
      </ul></section>`;
  }

  function settingsPage() {
    head('Settings', 'Richmond Hill preview');
    return `<p class="lead">Pause controls here are for the dashboard layout.</p>
      <section class="panel stack" style="margin-top:16px">
        <p><strong>${esc(branch.name)}</strong><br>${esc(branch.street || '118-06 Atlantic Ave')}, South Richmond Hill, NY 11419<br>(718) 846-1800</p>
        <label class="row"><input type="checkbox" data-pause="pickupPaused" ${state.pickupPaused ? 'checked' : ''}> Pause pickup in this preview</label>
        <label class="row"><input type="checkbox" data-pause="deliveryPaused" ${state.deliveryPaused ? 'checked' : ''}> Pause delivery in this preview</label>
        <p class="notice">${state.pickupPaused || state.deliveryPaused ? 'A preview pause is on.' : 'Pickup and delivery are open in this preview.'}</p>
      </section>`;
  }

  const views = {
    overview, reservations: reservationsPage, events: eventsPage, menu: menuPage, website: websitePage,
    reviews: reviewsPage, reports: reportsPage, settings: settingsPage, setup: setupPage,
    offers: () => { head('Offers', 'Create an offer'); return draftEditor('offers', 'Offer details'); },
    marketing: () => { head('Marketing', 'Plan a campaign'); return draftEditor('marketing', 'Campaign details'); }
  };

  function render() {
    const overview = page() === 'overview';
    document.body.classList.toggle('owner-overview', overview);
    summaryPanel.hidden = !overview;
    queueSection.hidden = !overview;
    renderNav();
    main.innerHTML = views[page()]();
    document.querySelector('#alertsCount').textContent = actionsNeeded().length;
    side.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', () => {
    const open = !side.classList.contains('open');
    side.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  function openAlerts() {
    alertsDialog.innerHTML = `<div class="section-head"><h2 id="alertsTitle">Notifications</h2>
      <form method="dialog"><button class="btn" type="submit">Close</button></form></div>
      <ul class="notification-list">${notificationItems(actionsNeeded())}</ul>`;
    alertsDialog.showModal();
  }
  alertsBtn.addEventListener('click', openAlerts);

  const ownerQuery = new URLSearchParams(location.search);
  let pendingQueue = ownerQuery.get('panel') === 'orders' || ownerQuery.get('page') === 'orders' ? ownerQuery : null;
  let queueReady = false;

  function revealQueue(params) {
    if (!queueReady) {
      pendingQueue = params;
      return;
    }
    queueFrame.contentWindow.postMessage({
      type: 'palace-open-queue', status: params.get('status'), queue: params.get('queue'), order: params.get('order')
    }, queueOrigin);
    queueSection.scrollIntoView({ block: 'start' });
    queueFrame.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || page() !== 'overview' || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    if (url.pathname !== location.pathname || url.searchParams.get('panel') !== 'orders') return;
    event.preventDefault();
    if (alertsDialog.open) alertsDialog.close();
    revealQueue(url.searchParams);
  });

  window.addEventListener('message', event => {
    if (event.source !== queueFrame.contentWindow || (!localFile && event.origin !== location.origin)) return;
    const message = event.data;
    if (message?.type === 'palace-queue-height' && Number.isFinite(message.height) && message.height > 0) {
      queueFrame.height = Math.min(30000, message.height);
    } else if (message?.type === 'palace-queue-focus') {
      queueSection.scrollIntoView({ block: 'start' });
    } else if (message?.type === 'palace-queue-updated') {
      orderSession = window.RestaurantReview?.readOwnerSession()?.checkout;
      orders = orderRows(orderSession);
      const ordersMetric = summaryPanel.querySelector('[data-owner-metric="orders"]');
      const salesMetric = summaryPanel.querySelector('[data-owner-metric="reports"]');
      if (ordersMetric) ordersMetric.textContent = orders.length;
      if (salesMetric) salesMetric.textContent = money(sampleSales());
      const alerts = actionsNeeded();
      document.querySelector('#alertsCount').textContent = alerts.length;
      const list = main.querySelector('.home-notifications .notification-list');
      if (list) list.innerHTML = notificationItems(alerts.slice(0, 3));
      const all = main.querySelector('[data-open-alerts]');
      if (all) all.textContent = `View all (${alerts.length})`;
    }
  });

  queueFrame.addEventListener('load', () => {
    queueReady = true;
    if (!pendingQueue) return;
    revealQueue(pendingQueue);
    pendingQueue = null;
  });

  main.addEventListener('click', event => {
    if (event.target.closest('[data-open-alerts]')) {
      openAlerts();
      return;
    }
    const example = event.target.closest('[data-prompt]');
    if (example) {
      const input = document.querySelector('#assistantPrompt');
      input.value = example.dataset.prompt;
      input.focus();
      return;
    }
    if (event.target.closest('[data-apply-proposal]') && proposal?.kind) {
      if (proposal.kind === 'draft') state.drafts.push(proposal.draft);
      if (proposal.kind === 'prices') proposal.prices.forEach(item => { state.prices[item.id] = item.after; });
      if (proposal.kind === 'tomorrow') {
        const { date, opens, closes } = proposal;
        state.tomorrowHours = { date, opens, closes };
      }
      proposal = { page: proposal.page, message: 'Saved in the review workspace.' };
      save();
      render();
      document.querySelector('#assistantResult').focus();
      say('Preview change saved.');
      return;
    }
    if (event.target.closest('[data-dismiss-proposal]')) {
      proposal = null;
      render();
      document.querySelector('#assistantPrompt').focus();
      return;
    }
    const dish = event.target.closest('[data-dish]');
    if (!dish) return;
    const id = dish.dataset.dish;
    state.unavailable = state.unavailable.includes(id) ? state.unavailable.filter(item => item !== id) : [...state.unavailable, id];
    save();
    say(state.unavailable.includes(id) ? 'Dish marked unavailable in this preview.' : 'Dish marked available in this preview.');
    render();
  });

  main.addEventListener('change', event => {
    const reservation = event.target.dataset.reservation;
    if (reservation) {
      state.reservationStatus[reservation] = event.target.value;
      save();
      render();
      main.querySelector(`[data-reservation="${reservation}"]`).focus();
      say('Reservation preview status updated.');
      return;
    }
    if (!event.target.matches('[data-pause]')) return;
    state[event.target.dataset.pause] = event.target.checked;
    save();
    render();
  });

  main.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    if (form.id === 'assistantForm') {
      promptText = String(new FormData(form).get('prompt') || '').trim();
      proposal = suggest(promptText);
      render();
      document.querySelector('#assistantResult').focus();
      return;
    }
    if (form.dataset.draftKind) {
      const values = Object.fromEntries(new FormData(form));
      if (values.start && values.end && values.end < values.start) {
        form.elements.end.setCustomValidity('Choose an end date on or after the start date.');
        form.elements.end.reportValidity();
        form.elements.end.setCustomValidity('');
        return;
      }
      state.drafts.push({ ...values, kind: form.dataset.draftKind });
      save();
      render();
      say('Draft saved.');
      return;
    }
    if (form.id === 'setupForm') {
      const values = new FormData(form);
      const files = ['menuFile', 'logoFile', 'photos'].flatMap(name => values.getAll(name)).map(file => file.name).filter(Boolean);
      const menuText = String(values.get('menuText') || '');
      const items = menuText.split(/\r?\n/).map(line => line.split('|').map(part => part.trim())).filter(([name, price]) =>
        name && /^\$?\d{1,4}(?:\.\d{1,2})?$/.test(price || '')).map(([name, price, category]) =>
        ({ name, price: Math.round(Number(price.replace('$', '')) * 100), category: category || 'Uncategorized' }));
      state.setup = { restaurant: values.get('restaurant'), website: values.get('website'), menuText, files, items };
      save();
      render();
      say('Setup preview prepared.');
      return;
    }
    if (form.id === 'hoursForm') {
      const values = new FormData(form);
      state.hoursOpen = String(values.get('hoursOpen') || state.hoursOpen);
      state.hoursClose = String(values.get('hoursClose') || state.hoursClose);
      state.website = { headline: values.get('headline'), description: values.get('description') };
      save();
      say('Website draft saved on this device.');
      render();
    }
    if (form.dataset.review) {
      state.replies[form.dataset.review] = String(new FormData(form).get('reply') || '').trim();
      save();
      say('Preview reply saved.');
      render();
    }
  });

  save();
  render();
  if (page() === 'overview') queueFrame.src = 'work/restaurant-ordering-mockups.html?view=dashboard&resume=1&embed=owner';
})();
