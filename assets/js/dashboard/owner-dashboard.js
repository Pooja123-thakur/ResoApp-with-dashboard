(() => {
  const KEY = 'palace-owner-dashboard';
  const main = document.querySelector('#ownerContent');
  const dashboard = document.querySelector('.od-app');
  const overviewUI = window.OwnerOverview;
  const searchDialog = document.querySelector('#searchDialog');
  const assistantDialog = document.querySelector('#assistantDialog');
  const orderingDialog = document.querySelector('#orderingDialog');
  const itemDialog = document.querySelector('#itemDialog');
  const assistantBar = document.querySelector('#ownerAssistantBar');
  const scopePicker = document.querySelector('#ownerBranch');
  const sidebar = document.querySelector('#ownerSidebar');
  const suite = window.OwnerSuite;
  const nav = document.querySelector('#ownerNav');
  const acceptButton0 = document.querySelector('#acceptingBtn');
  const moneyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  for (const slot of document.querySelectorAll('[data-icon]')) slot.innerHTML = overviewUI.icon(slot.dataset.icon);
  const live = document.querySelector('#live');
  const workspace = document.querySelector('#ownerWorkspace');
  const workspaceTitle = document.querySelector('#workspaceTitle');
  const workspaceContent = document.querySelector('#workspaceContent');
  const alertsBtn = document.querySelector('#alertsBtn');
  const alertsDialog = document.querySelector('#alertsDialog');
  const queueSection = document.querySelector('#owner-orders');
  const queueFrame = document.querySelector('#ownerQueue');
  const queueUrl = (params = '') => 'owner-dashboard.html?panel=orders' + params + '#owner-orders';
  const orderBoard = queueUrl();
  const attentionBoard = queueUrl('&status=attention');
  const localFile = location.protocol === 'file:';
  const queueOrigin = localFile ? '*' : location.origin;
  /* Orders paid in guest checkout (order-flow.html) wait in an inbox until the restaurant queue opens. */
  const INBOX = 'palace-restaurant-inbox';
  function takeInbox() {
    let incoming = [];
    try { incoming = JSON.parse(localStorage.getItem(INBOX) || '[]'); } catch { incoming = []; }
    if (!Array.isArray(incoming) || !incoming.length || !window.RestaurantReview) return false;
    try { localStorage.removeItem(INBOX); } catch { /* Read again next time. */ }
    const saved = window.RestaurantReview.readOwnerSession() || { checkout: { orders: [], feed: [], sampleShiftLoaded: true } };
    const checkout = saved.checkout;
    checkout.feed = Array.isArray(checkout.feed) ? checkout.feed : [];
    const now = Number(checkout.now) || 0;
    checkout.extraDishes = Array.isArray(checkout.extraDishes) ? checkout.extraDishes : [];
    const stationNames = ['Tandoor', 'Curry', 'Wok', 'Appetizers', 'Packing'];
    for (const raw of incoming) for (const dish of Array.isArray(raw?.dishes) ? raw.dishes : []) {
      if (!dish || !/^web-[a-z0-9-]{1,80}$/.test(dish.id) || checkout.extraDishes.some(item => item.id === dish.id)) continue;
      checkout.extraDishes.push({
        id: dish.id, name: String(dish.name || 'Menu item').slice(0, 90), description: '', price: Number.isInteger(dish.price) && dish.price >= 0 && dish.price < 100000 ? dish.price : 0,
        photo: /^[a-z0-9/_-]{0,120}$/i.test(dish.photo || '') ? dish.photo || '' : '', station: 'Kitchen', kds: stationNames.includes(dish.kds) ? dish.kds : 'Packing', extra: true
      });
    }
    const known = new Set([...(window.RestaurantReview.demoDishes || []), ...checkout.extraDishes].map(dish => dish.id));
    let added = 0;
    for (const raw of incoming) {
      if (!raw || typeof raw.id !== 'string' || !/^(?:RH|WEB)-\d{3,6}$/.test(raw.id) || checkout.orders.some(order => order.id === raw.id)) continue;
      const items = Object.fromEntries(Object.entries(raw.items || {}).filter(([id, qty]) => known.has(id) && Number.isInteger(qty) && qty > 0));
      const eta = now + Math.max(10, Math.min(240, Number(raw.etaMinutes) || 25));
      checkout.orders.unshift({
        id: raw.id, branchId: raw.branchId === 'astoria' ? 'astoria' : 'richmond', method: ['pickup', 'curbside', 'delivery'].includes(raw.method) ? raw.method : 'pickup',
        payment: raw.payment === 'Pay at pickup' ? 'Pay at pickup' : 'Paid', status: 'received', name: String(raw.name || 'Guest'), phone: String(raw.phone || ''), email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email || '') ? String(raw.email).slice(0, 100) : '',
        channel: raw.channel === 'Email' ? 'Email' : 'SMS', address: String(raw.address || ''), vehicle: raw.vehicle || {}, items, spice: String(raw.spice || 'Medium'),
        cost: raw.cost, eta, promise: eta, createdAt: now, releaseAt: Number.isFinite(raw.scheduledMinutes) ? now + raw.scheduledMinutes : null, events: ['Website order']
      });
      checkout.feed.unshift({ audience: 'Staff', title: 'New website order · acceptance timer started', detail: raw.id + ' · ' + (raw.payment || 'Paid'), at: now, orderId: raw.id });
      added++;
    }
    if (added) window.RestaurantReview.saveOwnerSession(saved);
    return added > 0;
  }
  takeInbox();
  let orderSession = window.RestaurantReview?.readOwnerSession()?.checkout;
  const data = window.RestaurantData || {};
  const branch = (data.branches || [])[0] || { name: 'Richmond Hill' };
  const money = cents => moneyFormatter.format((cents || 0) / 100);
  const scopes = { richmond: 'Richmond Hill', astoria: 'Astoria' };
  let branchId = 'richmond';
  try {
    const savedBranch = localStorage.getItem(KEY + '-location');
    if (Object.hasOwn(scopes, savedBranch)) branchId = savedBranch;
  } catch { /* Use the pilot location. */ }
  const branchName = () => scopes[branchId];
  scopePicker.innerHTML = `<optgroup label="Royal India Palace (brand)">${Object.entries(scopes).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</optgroup>`;
  scopePicker.value = branchId;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const pages = [
    ['overview','Overview'], ['orders','Live orders'], ['kitchen','Kitchen display'], ['reservations','Reservations'],
    ['events','Event requests'], ['venues','Ballroom & halls'], ['event-packages','Packages & pricing'], ['offers','Create offer'], ['menu','Menu catalog'],
    ['website','Website builder'], ['branding','Theme & Branding'], ['site-settings','Pages, languages & domains'], ['app','Mobile app'],
    ['customers','Customer Management'], ['loyalty','Loyalty & Rewards'], ['gifts','Gift Cards & Meal Plans'], ['reviews','Reviews & complaints'],
    ['marketing','Campaigns'], ['festivals','Festival planner'], ['social','Social Posts'], ['reports','Reports'], ['finance','Payments & reconciliation'],
    ['locations','Locations & hours'], ['team','Team & permissions'], ['integrations','Integrations'],
    ['setup','Restaurant setup'], ['settings','Business settings'], ['agents','Automations'],
    ['platform','Account & billing'], ['help','Help & support'],
    ['pos','POS & kitchen connection'], ['qr','Tables & QR ordering'], ['booking-rules','Booking & deposit rules'], ['menu-versions','Menu versions'],
    ['privacy','Privacy requests'], ['forecast','Forecast & staffing'], ['ledger','Ledger'], ['ai-activity','AI activity log'],
    ['agent-access','AI agents & API'], ['redeem','Counter redemption'], ['closeout','Close the day'], ['inventory','Inventory & food cost'], ['schedule','Schedule & time clock'],
    ['tenants','Restaurants'], ['plans','Plans & billing'], ['usage','Usage & cost'], ['health','System health'], ['support','Support access'],
    ['security','Security & audit'], ['flags','Features & maintenance'], ['agent-registry','AI agent registry']
  ];
  const platformOnly = ['tenants','plans','usage','health','support','security','flags','agent-registry'];
  const clock = value => {
    if (!Number.isFinite(value)) return '';
    return new Date(Date.UTC(2000, 0, 1, 18, value)).toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit', timeZone:'UTC' });
  };
  const orderRows = session => (session?.orders || []).filter(item => item.branchId === branchId).map(order => {
    const labels = { received:'Awaiting acceptance', confirmed:'Confirmed', preparing:'Preparing', ready:'Ready', arrived:'Checked in', acknowledged:'Acknowledged', bringing:'Runner on the way', out:'Out for delivery', delivered:'Delivered', collected:'Collected', cancelled:'Cancelled' };
    const waiting = order.status === 'received';
    const elapsed = Math.max(0, (session.now || 0) - (order.prepAt ?? order.createdAt ?? 0));
    return {
      id:order.id, guest:order.name, method:{ pickup:'Pickup', curbside:'Curbside', delivery:'Delivery' }[order.method],
      status:labels[order.status] || order.status, tone:waiting || order.payment === 'Refund pending' ? 'warn' : '',
      raw:order, amount:order.cost.total, created:clock(order.createdAt), promise:clock(order.promise),
      timer:waiting || order.status === 'preparing' ? elapsed + ' min' : '',
      scheduled:Number.isFinite(order.releaseAt) && order.releaseAt > session.now
    };
  }).sort((a, b) => (b.raw.createdAt ?? 0) - (a.raw.createdAt ?? 0)); // newest first, so a website order that just arrived leads
  let orders = orderRows(orderSession);
  const activeOrders = () => orders.filter(order => !['Collected','Delivered','Cancelled'].includes(order.status));
  const stations = () => {
    const counts = {};
    for (const { raw } of activeOrders()) {
      if (raw.status === 'out') continue;
      if (raw.readyAt != null || raw.kdsPacking) { counts.Packing = (counts.Packing || 0) + 1; continue; }
      if (!raw.ticketReleased) continue;
      for (const dish of [...(window.RestaurantReview?.demoDishes || []), ...(orderSession?.extraDishes || [])]) {
        if (!raw.items[dish.id]) continue;
        const station = dish.kds || {butter:'Curry',tikka:'Curry',samosa:'Appetizers',panipuri:'Appetizers',tikki:'Appetizers',tandoor:'Tandoor',naan:'Tandoor',noodles:'Wok',paneer:'Wok'}[dish.id] || 'Packing';
        counts[station] = (counts[station] || 0) + raw.items[dish.id];
      }
    }
    return counts;
  };
  const reservations = [
    { id: 'RS-204', name: 'Leela Kapoor', party: 4, time: '7:00 PM', note: 'Window table if available', status: 'Callback needed', phone:'718-555-0136', source:'Website' },
    { id: 'RS-207', name: 'Jordan Lee', party: 4, time: '6:45 PM', note: 'High chair requested', status: 'Seated', table:'T12', phone:'718-555-0142', source:'Website' },
    { id: 'RS-208', name: 'Priya Sharma', party: 6, time: '7:00 PM', note: 'Window seating preferred', status: 'Confirmed', table:'T08', phone:'718-555-0190', source:'Online' },
    { id: 'RS-209', name: 'Sarah Mitchell', party: 4, time: '7:15 PM', note: 'Patio if available', status: 'Waitlist', source:'Walk-in' },
    { id: 'RS-205', name: 'Daniel Ortiz', party: 2, time: '7:30 PM', note: 'Anniversary dinner', status: 'Confirmed', table:'T05', phone:'718-555-0148', source:'Phone' },
    { id: 'RS-206', name: 'Meera Shah', party: 6, time: '8:15 PM', note: 'High chair requested', status: 'Callback needed' }
  ];
  const inquiries = [
    { id: 'EV-11', kind: 'Catering', name: 'Office lunch · Half pan', when: 'Dec 23', guests: '24 guests', status: 'New inquiry' },
    { id: 'EV-12', kind: 'Banquet', name: 'Galaxy Hall 1 · Wedding reception', when: 'Jan 9', guests: '160 guests', status: 'Follow up' },
    { id: 'EV-13', kind: 'Event', name: 'Christmas at the Palace', when: 'Dec 25', guests: 'Dining room', status: 'Published' }
  ];
  const blank = () => ({
    unavailable: branchId === 'richmond' ? ['lamb-chops-5'] : [],
    hoursOpen: branchId === 'richmond' ? '11:30' : '12:00',
    hoursClose: branchId === 'richmond' ? '23:00' : '21:30',
    pickupPaused: false,
    deliveryPaused: false,
    replies: {}, prices: {}, drafts: [], reservationStatus: {}, tomorrowHours: null, setup: null, website: {}, catalog: {}, extraReservations: [], orderPause: false, websiteVersions: [], reservationTables:{}, reservationHistory:{}, blockedTables:{}, mergedTables:[]
  });
  const locationKey = () => window.RestaurantReview.ownerLocationKey(branchId);
  const load = () => {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(locationKey()) || 'null') }; }
    catch { return blank(); }
  };
  let state = load();
  const save = () => { try { localStorage.setItem(locationKey(), JSON.stringify(state)); } catch { /* The current view still works. */ } };
  const say = text => { live.textContent = text; };
  const paramsNow = () => new URLSearchParams(location.search);
  const page = () => {
    const params = paramsNow();
    const id = params.get('panel') === 'orders' ? 'orders' : params.get('page') || 'overview';
    return pages.some(([key]) => key === id) ? id : 'overview';
  };
  const pageUrl = id => id === 'orders' ? orderBoard : 'owner-dashboard.html?page=' + id;
  const allReservations = () => [
    ...(branchId === 'richmond' ? reservations.filter(record=>!state.extraReservations.some(edited=>edited.id===record.id)) : []),
    ...state.extraReservations
  ];
  const currentReviews = () => branchId === 'richmond' ? reviews : [];
  const waiting = () => orders.filter(order => order.status === 'Awaiting acceptance');
  const statusFor = item => state.reservationStatus[item.id] || item.status;
  const callbacks = () => allReservations().filter(item => statusFor(item) === 'Callback needed');
  const openInquiries = () => window.PalaceEvents ? window.PalaceEvents.all().filter(item => item.status === 'New request') : (branchId === 'richmond' ? inquiries : []).filter(item=>['New Inquiry','New inquiry','Follow-up','Follow up'].includes(item.status));
  const unreadPayments = () => orders.filter(({ raw }) => ['Refund pending', 'Verification pending'].includes(raw.payment));
  const orderAlerts = () => (orderSession?.feed || []).filter(event => event.audience === 'Staff' && orders.some(order => order.id === event.orderId))
    .slice(0, 12).map(event => ({href:queueUrl('&order='+encodeURIComponent(event.orderId)), label:event.title, detail:event.orderId, icon:'cart'}));
  const actionsNeeded = () => [
    waiting().length && { href:queueUrl('&status=new'), label:`${waiting().length} ${waiting().length===1?'order':'orders'} waiting to be accepted`, detail:'Review orders', icon:'cart' },
    callbacks().length && { href:pageUrl('reservations')+'&view=requests', label:`${callbacks().length} reservation requests`, detail:'Review requests', icon:'calendar' },
    unreadPayments().length && { href:pageUrl('finance'), label:`${unreadPayments().length} payment to review`, detail:'Reconcile payment', icon:'card' },
    openInquiries().length && { href:pageUrl('events'), label:`${openInquiries().length} new event ${openInquiries().length===1?'request':'requests'}`, detail:'Send a quote', icon:'people' },
    state.unavailable.length && { href:pageUrl('menu')+'&availability=sold-out', label:`${state.unavailable.length} ${state.unavailable.length===1?'dish':'dishes'} sold out`, detail:'Review availability', icon:'box' },
    ...orderAlerts().slice(0, 3)
  ].filter(item => item && allowedHref(item.href));
  const notificationItems = items => items.map(item => `<li><a href="${esc(item.href)}">${overviewUI.icon(item.icon || 'bell')}<span><strong>${esc(item.label)}</strong><small>${esc(item.detail)}</small></span>${overviewUI.icon('next')}</a></li>`).join('');
  const isPaused = () => state.orderPause;
  function head(title) {
    workspaceTitle.textContent = title;
    document.title = `${title} · Royal India Palace`;
  }

  /* The sidebar, in the order an owner's day runs: service first, then menu and guests, then the business.
     Each area opens in place to show its pages, so there is one place to navigate and no second tab bar.
     Views a page already offers itself (Waitlist, floor plan, categories, sales, tax, SEO, tiers, packages,
     calendar) are not repeated here; search and Ask AI still find them by name (navTargets). Per-dish
     sections (modifiers, allergens, nutrition, translations) open from each dish. */
  const navGroups = [
    ['cart','Orders',[['Live orders',orderBoard],['Kitchen display',pageUrl('kitchen')],['Pickup & curbside',queueUrl('&queue=curbside')],['Delivery',queueUrl('&queue=delivery')],['Scheduled',queueUrl('&queue=scheduled')],['Issues & refunds',attentionBoard]]],
    ['calendar','Reservations',[['Reservations',pageUrl('reservations')],['Booking rules',pageUrl('booking-rules')],['Table QR ordering',pageUrl('qr')]]],
    ['food','Menu',[['Menu items',pageUrl('menu')],['Menu versions',pageUrl('menu-versions')],['Inventory & food cost',pageUrl('inventory')]]],
    ['people','Guests',[['Guests',pageUrl('customers')],['Loyalty & rewards',pageUrl('loyalty')],['Gift cards & meal plans',pageUrl('gifts')],['Counter redemption',pageUrl('redeem')],['Reviews & complaints',pageUrl('reviews')]]],
    ['cloche','Events',[['Event requests',pageUrl('events')],['Ballroom & halls',pageUrl('venues')],['Packages & pricing',pageUrl('event-packages')]]],
    ['megaphone','Marketing',[['Offers & promotions',pageUrl('offers')],['Campaigns',pageUrl('marketing')],['Festival planner',pageUrl('festivals')],['Social posts',pageUrl('social')]]],
    ['report','Reports',[['Reports',pageUrl('reports')],['Close the day',pageUrl('closeout')],['Payments & payouts',pageUrl('finance')],['Ledger',pageUrl('ledger')],['Forecast & staffing',pageUrl('forecast')]]],
    ['people','Team & shifts',[['Schedule & time clock',pageUrl('schedule')],['Team & permissions',pageUrl('team')]]],
    ['monitor','Website',[['Website builder',pageUrl('website')],['Theme & branding',pageUrl('branding')],['Pages & SEO',pageUrl('site-settings')],['Mobile app',pageUrl('app')]]],
    ['building','Settings',[['Locations & hours',pageUrl('locations')],['Business settings',pageUrl('settings')],['Setup guide',pageUrl('setup')],['Account & billing',pageUrl('platform')],['Privacy requests',pageUrl('privacy')]]],
    ['link','Integrations',[['Connected apps',pageUrl('integrations')],['POS & kitchen',pageUrl('pos')],['Automations',pageUrl('agents')],['AI agents & API',pageUrl('agent-access')],['AI activity',pageUrl('ai-activity')]]]
  ];

  /* Role workspaces: one shell and theme for everyone; each role sees only the modules for its job. */
  const stationUrl = name => pageUrl('kitchen') + (name ? '&station=' + encodeURIComponent(name) : '');
  const roles = {
    owner:{ group:'Management', short:'Owner', label:'Owner', person:'Raj Patel', initials:'RP', title:'Restaurant OS', subtitle:'Owner workspace', home:pageUrl('overview'), homeLabel:'Overview', pages:null, ordering:true, assistant:true,
      mobile:[['Home',pageUrl('overview'),'home'],['Orders',orderBoard,'cart']] },
    gm:{ group:'Management', short:'GM', label:'General manager', person:'Marcus Bell', initials:'MB', title:'Restaurant OS', subtitle:'General manager workspace', home:pageUrl('overview'), homeLabel:'Overview', ordering:true, assistant:true,
      pages:['overview','orders','kitchen','menu','menu-versions','reservations','booking-rules','qr','events','venues','event-packages','customers','loyalty','gifts','redeem','reviews','offers','marketing','festivals','social','reports','closeout','finance','ledger','forecast','website','branding','site-settings','app','locations','team','settings','setup','privacy','integrations','pos','agents','ai-activity','help','schedule','inventory'],
      mobile:[['Home',pageUrl('overview'),'home'],['Orders',orderBoard,'cart']] },
    manager:{ group:'Management', short:'Manager', label:'Branch manager', person:'Alex Rivera', initials:'AR', title:'Restaurant OS', subtitle:'Manager workspace', home:pageUrl('overview'), homeLabel:'Overview', ordering:true, assistant:true,
      pages:['overview','orders','kitchen','menu','reservations','events','venues','event-packages','customers','reviews','offers','festivals','reports','closeout','locations','team','help','qr','booking-rules','forecast','redeem','schedule','inventory'],
      mobile:[['Home',pageUrl('overview'),'home'],['Orders',orderBoard,'cart']] },
    shiftlead:{ group:'Management', short:'Shift lead', label:'Shift lead (floor manager)', person:'Nora Ahmed', initials:'NA', title:'Restaurant OS', subtitle:'Shift lead workspace', home:pageUrl('overview'), homeLabel:'Overview', ordering:true, assistant:true,
      pages:['overview','orders','kitchen','menu','reservations','qr','customers','redeem','reviews','reports','closeout','forecast','team','help','schedule','inventory'],
      mobile:[['Home',pageUrl('overview'),'home'],['Orders',orderBoard,'cart']] },
    host:{ group:'Front of house', short:'Front desk', label:'Front desk / host', person:'Daniel Kim', initials:'DK', title:'Front Desk', subtitle:'Front desk workspace', home:pageUrl('reservations'), homeLabel:'Reservations', assistant:true,
      pages:['reservations','qr','customers','redeem','events','venues','event-packages','help','schedule'],
      mobile:[['Bookings',pageUrl('reservations'),'calendar'],['Tables',pageUrl('qr'),'table']] },
    server:{ group:'Front of house', short:'Server', label:'Server', person:'Grace Chen', initials:'GC', title:'Tables & Orders', subtitle:'Server workspace', home:pageUrl('qr'), homeLabel:'Tables',
      pages:['qr','orders','menu','redeem','help','schedule'],
      mobile:[['Tables',pageUrl('qr'),'table'],['Orders',orderBoard,'cart']] },
    cashier:{ group:'Front of house', short:'Cashier', label:'Cashier', person:'Jasmine Torres', initials:'JT', title:'Counter', subtitle:'Cashier workspace', home:orderBoard, homeLabel:'Live orders',
      pages:['orders','redeem','gifts','help','schedule'],
      mobile:[['Orders',orderBoard,'cart'],['Redeem',pageUrl('redeem'),'star']] },
    headchef:{ group:'Kitchen', short:'Head chef', label:'Head chef / kitchen manager', person:'Vikram Rao', initials:'VR', title:'Kitchen', subtitle:'Head chef workspace', home:pageUrl('kitchen'), homeLabel:'Kitchen display', assistant:true,
      pages:['kitchen','orders','menu','menu-versions','events','event-packages','forecast','reviews','help','schedule','inventory'],
      mobile:[['Kitchen',stationUrl(''),'monitor'],['Menu',pageUrl('menu'),'food']] },
    kitchen:{ group:'Kitchen', short:'Line cook', label:'Line cook (kitchen staff)', person:'Suresh Kumar', initials:'SK', title:'Kitchen Display', subtitle:'Kitchen workspace', home:pageUrl('kitchen'), homeLabel:'Kitchen display',
      pages:['kitchen','menu','help','schedule'],
      nav:[['monitor','All stations',stationUrl('')],['heat','Tandoor',stationUrl('Tandoor')],['cloche','Curry',stationUrl('Curry')],['bowl','Wok',stationUrl('Wok')],['food','Appetizers',stationUrl('Appetizers')],['box','Packing',stationUrl('Packing')],['warning','Sold-out items',pageUrl('menu')+'&availability=sold-out'],['calendar','My shifts',pageUrl('schedule')]],
      mobile:[['Queue',stationUrl(''),'monitor'],['Packing',stationUrl('Packing'),'box']] },
    expo:{ group:'Kitchen', short:'Expo', label:'Expo & packing', person:'Omar Haddad', initials:'OH', title:'Expo & Packing', subtitle:'Expo workspace', home:stationUrl('Packing'), homeLabel:'Packing',
      pages:['kitchen','orders','help','schedule'],
      nav:[['box','Packing',stationUrl('Packing')],['monitor','All stations',stationUrl('')],['car','Pickup & curbside',queueUrl('&queue=curbside')],['truck','Delivery',queueUrl('&queue=delivery')],['calendar','My shifts',pageUrl('schedule')]],
      mobile:[['Packing',stationUrl('Packing'),'box'],['Handoff',queueUrl('&queue=curbside'),'car']] },
    runner:{ group:'Pickup & delivery', short:'Runner', label:'Counter & curbside runner', person:'Kevin Brooks', initials:'KB', title:'Pickup & Curbside', subtitle:'Runner workspace', home:queueUrl('&queue=curbside'), homeLabel:'Pickup & curbside',
      pages:['orders','help','schedule'],
      nav:[['car','Pickup & Curbside',queueUrl('&queue=curbside')],['clock','Scheduled pickups',queueUrl('&queue=scheduled')],['calendar','My shifts',pageUrl('schedule')]],
      mobile:[['Handoff',queueUrl('&queue=curbside'),'car'],['Scheduled',queueUrl('&queue=scheduled'),'clock']] },
    dispatcher:{ group:'Pickup & delivery', short:'Dispatcher', label:'Delivery dispatcher', person:'Fatima Ali', initials:'FA', title:'Delivery', subtitle:'Dispatch workspace', home:queueUrl('&queue=delivery'), homeLabel:'Delivery',
      pages:['orders','events','help','schedule'],
      nav:[['truck','Delivery dispatch',queueUrl('&queue=delivery')],['clock','Scheduled orders',queueUrl('&queue=scheduled')],['cloche','Catering deliveries',pageUrl('events')+'&view=catering'],['warning','Delivery issues',attentionBoard],['calendar','My shifts',pageUrl('schedule')]],
      mobile:[['Delivery',queueUrl('&queue=delivery'),'truck'],['Issues',attentionBoard,'warning']] },
    driver:{ group:'Pickup & delivery', short:'Driver', label:'Delivery driver', person:'Marco Silva', initials:'MS', title:'Deliveries', subtitle:'Driver workspace', home:queueUrl('&queue=delivery'), homeLabel:'My deliveries',
      pages:['orders','help','schedule'],
      nav:[['truck','My deliveries',queueUrl('&queue=delivery')],['warning','Delivery issues',attentionBoard],['calendar','My shifts',pageUrl('schedule')]],
      mobile:[['Deliveries',queueUrl('&queue=delivery'),'truck'],['Issues',attentionBoard,'warning']] },
    events:{ group:'Events & catering', short:'Events', label:'Catering & events manager', person:'Sofia Martinez', initials:'SM', title:'Catering & Events', subtitle:'Events workspace', home:pageUrl('events'), homeLabel:'Event requests', assistant:true,
      pages:['events','venues','event-packages','booking-rules','reservations','customers','festivals','reports','help','schedule'],
      mobile:[['Requests',pageUrl('events'),'cloche'],['Halls',pageUrl('venues'),'building']] },
    banquet:{ group:'Events & catering', short:'Banquets', label:'Banquet & ballroom manager', person:'Rohan Kapoor', initials:'RK', title:'Ballroom & Halls', subtitle:'Ballroom workspace', home:pageUrl('venues'), homeLabel:'Ballroom & halls', assistant:true,
      pages:['venues','events','event-packages','booking-rules','reservations','customers','help','schedule'],
      mobile:[['Halls',pageUrl('venues'),'building'],['Requests',pageUrl('events')+'&view=ballroom','cloche']] },
    decor:{ group:'Events & catering', short:'Décor', label:'Décor coordinator', person:'Ayesha Khan', initials:'AK', title:'Décor', subtitle:'Décor workspace', home:pageUrl('events')+'&view=decor', homeLabel:'Décor requests', assistant:true,
      pages:['events','venues','event-packages','help','schedule'],
      nav:[['star','Décor requests',pageUrl('events')+'&view=decor'],['people','Banquets',pageUrl('events')+'&view=banquet'],['building','Hall availability',pageUrl('venues')],['box','Décor looks & pieces',pageUrl('event-packages')+'&view=decor'],['calendar','Event calendar',pageUrl('events')+'&view=calendar'],['calendar','My shifts',pageUrl('schedule')]],
      mobile:[['Décor',pageUrl('events')+'&view=decor','star'],['Halls',pageUrl('venues'),'building']] },
    marketing:{ group:'Office', short:'Marketing', label:'Marketing manager', person:'Hannah Lee', initials:'HL', title:'Marketing', subtitle:'Marketing workspace', home:pageUrl('offers'), homeLabel:'Offers & promotions', assistant:true,
      pages:['offers','marketing','festivals','social','reviews','customers','loyalty','gifts','website','branding','site-settings','app','reports','help','schedule'],
      mobile:[['Offers',pageUrl('offers'),'tag'],['Campaigns',pageUrl('marketing'),'megaphone']] },
    finance:{ group:'Office', short:'Finance', label:'Finance & accounts', person:'Anita Desai', initials:'AD', title:'Finance', subtitle:'Finance workspace', home:pageUrl('finance'), homeLabel:'Payments',
      pages:['finance','reports','orders','help','ledger','closeout','schedule','inventory'],
      nav:[['card','Payments & reconciliation',pageUrl('finance')],['coin','Tax & payouts',pageUrl('finance')+'&view=settlements'],['report','Ledger',pageUrl('ledger')],['coin','Close the day',pageUrl('closeout')],['box','Food cost',pageUrl('inventory')+'&view=recipes'],['calendar','Timesheets',pageUrl('schedule')+'&view=timesheets'],['warning','Issues & refunds',attentionBoard],['report','Reports',[['Reports & Analytics',pageUrl('reports')],['Sales Reports',pageUrl('reports')+'&view=sales'],['Order Reports',pageUrl('reports')+'&view=orders']]]],
      mobile:[['Payments',pageUrl('finance'),'card'],['Refunds',attentionBoard,'warning']] },
    superadmin:{ group:'Platform', short:'Super Admin', label:'Restaurant OS team (Super Admin)', person:'Platform Admin', initials:'PA', title:'Restaurant OS', subtitle:'Platform admin', home:pageUrl('tenants'), homeLabel:'Restaurants',
      pages:[...platformOnly,'help'],
      nav:[['building','Restaurants',pageUrl('tenants')],['coin','Plans & billing',pageUrl('plans')],['report','Usage & cost',pageUrl('usage')],['monitor','System health',pageUrl('health')],['headset','Support access',pageUrl('support')],['warning','Security & audit',pageUrl('security')],['gear','Features & maintenance',pageUrl('flags')],['link','AI agent registry',pageUrl('agent-registry')]],
      mobile:[['Restaurants',pageUrl('tenants'),'building'],['Health',pageUrl('health'),'monitor']] }
  };
  const ROLE_KEY = 'palace-role';
  let roleId = 'owner';
  try { const saved = localStorage.getItem(ROLE_KEY); if (Object.hasOwn(roles, saved)) roleId = saved; } catch { /* Owner preview. */ }
  {
    const startUrl = new URL(location.href);
    const requested = startUrl.searchParams.get('role');
    if (requested !== null) {
      if (Object.hasOwn(roles, requested)) {
        roleId = requested;
        try { localStorage.setItem(ROLE_KEY, roleId); } catch { /* Role applies to this page. */ }
      }
      startUrl.searchParams.delete('role');
      const target = startUrl.searchParams.has('page') || startUrl.searchParams.has('panel') ? startUrl : new URL(roles[roleId].home, location.href);
      history.replaceState(null, '', target.href);
    } else if (!startUrl.searchParams.has('page') && !startUrl.searchParams.has('panel') && roleId !== 'owner') {
      history.replaceState(null, '', new URL(roles[roleId].home, location.href).href);
    }
  }
  const role = roles[roleId];
  document.documentElement.dataset.role = roleId;
  const allowedPage = id => role.pages ? role.pages.includes(id) : !platformOnly.includes(id);
  const allowedHref = href => {
    const url = new URL(href, location.href);
    if (url.pathname !== location.pathname) return true;
    return allowedPage(url.searchParams.get('panel') === 'orders' ? 'orders' : url.searchParams.get('page') || 'overview');
  };
  const navLink = (label, href, glyph = '', area = '') => `<a href="${esc(href)}"${area !== '' ? ` data-area="${area}"` : ''}>${glyph ? overviewUI.icon(glyph) : ''}<span>${esc(label)}</span></a>`;
  // The areas this role may open, each with only the pages it may open.
  const navAreas = role.nav ? [] : navGroups.map(([glyph,label,links])=>[glyph,label,links.filter(([,href])=>allowedHref(href))]).filter(([,,links])=>links.length);
  const navGroup = ([glyph,label,links]) => `<details><summary>${overviewUI.icon(glyph)}<span>${label}</span>${overviewUI.icon('chevron')}</summary><div>${links.map(([label,href])=>navLink(label,href)).join('')}</div></details>`;
  nav.innerHTML = role.nav
    ? role.nav.map(entry=>Array.isArray(entry[2]) ? navGroup(entry) : navLink(entry[1],entry[2],entry[0])).join('')
    : (allowedPage('overview') ? navLink('Overview',pageUrl('overview'),'home') : '') + navAreas.map(([glyph,label,links],i)=>`<div class="od-area">${navLink(label,links[0][1],glyph,i).replace('</span></a>',`</span>${links.length>1?overviewUI.icon('chevron'):''}</a>`)}${
        links.length>1?`<div class="od-area-pages">${links.map(([name,href],j)=>`<a href="${esc(href)}" data-area-page="${i}:${j}">${esc(name)}</a>`).join('')}</div>`:''}</div>`).join('');
  nav.classList.toggle('od-nav-flat', !role.nav || role.nav.every(entry=>!Array.isArray(entry[2])));
  {
    const brand = document.querySelector('.od-brand');
    brand.href = role.home;
    brand.querySelector('strong').textContent = role.title;
    brand.querySelector('small').textContent = role.subtitle;
    document.querySelector('.od-identity').href = role.home;
    document.querySelector('#scopeRole').textContent = role.short;
    document.querySelector('#scopeBranch').textContent = branchName();
    if (roleId === 'superadmin') {
      document.querySelector('.od-scope strong').textContent = 'Restaurant OS';
      document.querySelector('#scopeBranch').textContent = 'All restaurants';
      scopePicker.closest('.od-context').hidden = true;
    }
    const account = document.querySelector('.od-account');
    account.querySelector('summary').setAttribute('aria-label', role.label + ' account');
    account.querySelector('summary span').textContent = role.initials;
    const ownerLinks = !role.pages ? `<a href="owner-dashboard.html?page=settings">Business settings</a><a href="owner-dashboard.html?page=team">Team &amp; permissions</a>` : '';
    account.querySelector('div').innerHTML = `<p class="od-account-who"><strong>${esc(role.person)}</strong><small>${esc(role.label)}</small></p>
      <a href="index.html">View website</a>${ownerLinks}<a href="owner-dashboard.html?page=help">Help &amp; support</a>
      <p class="od-account-head">Switch role <small>(demo)</small></p>
      <div class="od-role-list">${Object.entries(roles).map(([id,item],index,all)=>(index===0||all[index-1][1].group!==item.group?`<p class="od-role-group">${esc(item.group)}</p>`:'')+`<button type="button" data-switch-role="${id}" aria-pressed="${id===roleId}">${esc(item.label)}</button>`).join('')}</div>`;
    acceptButton0.hidden = !role.ordering;
    document.querySelector('#assistantBtn').hidden = !role.assistant;
    document.querySelector('#viewSite').hidden = Boolean(role.pages) && !role.ordering;
    const mobileNav = document.querySelector('.od-mobile-nav');
    mobileNav.querySelectorAll('a').forEach(link=>link.remove());
    mobileNav.insertAdjacentHTML('afterbegin', role.mobile.map(([label,href,glyph])=>`<a href="${esc(href)}">${overviewUI.icon(glyph)}${esc(label)}</a>`).join(''));
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-switch-role]');
    if (!button || !Object.hasOwn(roles, button.dataset.switchRole)) return;
    try { localStorage.setItem(ROLE_KEY, button.dataset.switchRole); } catch { /* The URL carries the role. */ }
    location.href = 'owner-dashboard.html?role=' + encodeURIComponent(button.dataset.switchRole);
  });

  let proposal = null;
  let promptText = '';
  let range = 'Last 7 days';
  let insightsOpen = false; // "More insights" on the overview stays as the owner left it when the numbers refresh
  let locations = 'All branches';

  // Today's bookings for the Overview: everyone still expected, soonest first.
  const minutesOf = value => {
    const match = String(value||'').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return 9999;
    let hour = Number(match[1]) % 12;
    if (!match[3] ? Number(match[1]) >= 12 : /pm/i.test(match[3])) hour += 12;
    return hour * 60 + Number(match[2]);
  };
  const todayBookings = () => allReservations().filter(record=>resDate(record)===reservationToday()&&!['Cancelled','No Show','Waitlist'].includes(statusFor(record)));
  const nextReservations = () => todayBookings().filter(record=>!['Completed','Seated'].includes(statusFor(record)))
    .sort((a,b)=>minutesOf(resTime(a))-minutesOf(resTime(b))).slice(0,4)
    .map(record=>{ const table = resTable(record); return { id:record.id, time:resTime(record), name:record.name, party:record.party, table:table ? 'Table '+table.replace(/^T0?/,'') : '', status:statusFor(record)==='Callback needed'?'To confirm':statusFor(record), tone:resTone(statusFor(record)) }; });
  function overview() {
    const fmt = value => clock((Number(value?.slice(0,2)) - 18)*60 + Number(value?.slice(3)));
    return overviewUI.render({
      branchId, branchName:branchName(), person:role.person, orders:activeOrders(), alerts:actionsNeeded(), festivalTicks:id=>(state.suite?.festivals?.ticks?.[id]||[]).length, festivals:allowedPage('festivals'),
      sampleMode:!orderSession?.orders.some(order=>!order.id.startsWith('SHIFT-')),
      stages:stations(), locations, range, pending:callbacks().length, insightsOpen,
      bookings:todayBookings(), nextReservations:nextReservations(),
      openingHours:`${fmt(state.hoursOpen)} – ${fmt(state.hoursClose)}`, paused:isPaused(),
      money, pageUrl, queueUrl, allowed:allowedPage
    });
  }

  const field = (name, label, type = 'text', value = '', required = false) => {
    const attrs = ` name="${name}"${required ? ' required' : ''}`;
    if (Array.isArray(type)) return `<label class="field">${label}<select${attrs}>${type.map(option => `<option${option === value ? ' selected' : ''}>${esc(option)}</option>`).join('')}</select></label>`;
    if (type === 'textarea') return `<label class="field">${label}<textarea${attrs} rows="3" maxlength="800">${esc(value)}</textarea></label>`;
    return `<label class="field">${label}<input${attrs} type="${type}" value="${esc(value)}"${type === 'number' ? ' min="1" max="10000"' : ' maxlength="200"'}></label>`;
  };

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

  const F_label = fest => window.PalaceFestivals.label(fest, { weekday: 'short' });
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
      return { kind: 'prices', page: 'menu', message: 'Review these price changes for ' + branchName() + '.', rows: prices.map(dish => `${dish.name} · ${money(dish.before)} → ${money(dish.after)}`), prices };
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
        return { kind: 'tomorrow', page: 'website', date: day, opens, closes, message: 'Review a one-day hours exception for ' + branchName() + '.', rows: [`${day} · ${opens}–${closes}`] };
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
      // A festival campaign takes its words from the festival calendar the website shows.
      const fest = window.PalaceFestivals?.upcoming().find(item => text.includes(item.name.toLowerCase()));
      if (fest) return { kind: 'draft', page: 'marketing', draft: { kind: 'marketing', title: `${fest.name} at Royal India Palace`, channel: /sms|text/.test(text) ? 'SMS' : 'Email', audience: 'Guests who opted in', copy: `${fest.greet}! ${fest.line} ${fest.cta[0]} on our website.` }, message: `Review this ${fest.name} campaign draft. Send it about ${fest.lead >= 10 ? 'three weeks' : 'ten days'} before ${F_label(fest)}.` };
      return { kind: 'draft', page: 'marketing', draft: { kind: 'marketing', title: 'Restaurant update', channel: /sms|text/.test(text) ? 'SMS' : 'Email', audience: 'Guests who opted in', copy: 'Make plans at Royal India Palace. Explore the menu and upcoming events.' }, message: 'Review a sample campaign draft.' };
    }
    if (/kitchen|preparation times/.test(text)) {
      const work = stations();
      return {page:'kitchen',message:'Current demo station workload for '+branchName()+'.',rows:Object.entries(work).map(([station,count])=>station+' · '+count)};
    }
    if (/curbside|arrived guests/.test(text)) return {page:'orders',href:queueUrl('&queue=curbside'),message:'Review pickups, arrivals and handoff in this branch.'};
    if (/\bdelivery|courier\b/.test(text)) return {page:'orders',href:queueUrl('&queue=delivery'),message:'Review the delivery queue and demo driver assignments.'};
    if (/payment status|refund/.test(text)) return {page:'finance',message:'Review the payment state and demo refund trace in this branch.'};
    const suiteRoute=[
      [/theme|branding|website colors/,'branding'],[/seo|website pages/,'site-settings'],
      [/gift cards|meal plans|subscriptions/,'gifts'],[/loyalty|membership tiers/,'loyalty'],
      [/customer management|customer segments/,'customers'],[/social media calendar/,'social'],[/complaint|reviews inbox/,'reviews'],
      [/reconciliation|settlement/,'finance'],[/close (the |out the )?day|end of (the )?day|z report|cash ?up|count the drawer|closeout/,'closeout'],[/inventory|stock|food cost|recipe cost|purchase order|supplier|waste/,'inventory'],[/schedule|rota|shifts?|time ?clock|clock (in|out)|timesheets?|payroll|time off/,'schedule'],[/event availability/,'events']
    ].find(([match])=>match.test(text));
    if(suiteRoute) return {page:suiteRoute[1],message:'Open this workspace for '+branchName()+'.'};
    const route = [
      [/\b(reservations?|tables?)\b/, 'reservations'], [/\b(orders?|curbside|delivery|tracking)\b/, 'orders'],
      [/\b(reviews?|feedback)\b/, 'reviews'], [/\b(reports?|sales|metrics)\b/, 'reports'],
      [/\b(import|pdf|onboarding|setup)\b/, 'setup'], [/\b(menu|dishes|dish)\b/, 'menu'], [/\b(website|seo)\b/, 'website']
    ].find(([match]) => match.test(text));
    return route ? { page: route[1], ...(route[1] === 'orders' && /\b(attention|overdue|late)\b/.test(text) ? { href: attentionBoard } : {}), message: 'Open the matching workspace to review the details.' } : {
      message: 'Try changing tomorrow’s hours, increasing biryani prices, drafting a family meal offer, or checking orders.'
    };
  }

  /* ---------- What the assistant can just do ----------
     Like MenuAssist on the website, the assistant moves the user around and works the controls. Opening a page happens
     straight away; anything that changes the restaurant still asks first (pause ordering opens its confirm, drafts and
     price changes go through the proposal below). Only pages this role may see are offered. */
  const SYNONYMS = [
    [/\b(kds|kitchen|tickets?|stations?)\b/, 'kitchen display'], [/\b(86|eighty.?six|sold.?out|out of stock|unavailable)\b/, 'sold-out items'],
    [/\b(live orders?|order board|orders? queue)\b/, 'live orders'], [/\b(late|overdue|problems?|exceptions?|refunds?)\b/, 'exceptions'],
    [/\b(curbside|arriv(?:ed|als?)|handoff)\b/, 'pickup & curbside'], [/\b(drivers?|couriers?|dispatch)\b/, 'delivery'],
    [/\b(bookings?|tables?)\b/, 'reservations'], [/\bwait ?list\b/, 'waitlist'], [/\b(banquets?|halls?|parties)\b/, 'catering'],
    [/\b(colou?rs?|theme|branding|logo)\b/, 'theme & branding'], [/\b(website|site builder|homepage)\b/, 'website builder'],
    [/\b(payouts?|tax(?:es)?)\b/, 'tax & payouts'], [/\b(reconcil\w*|payments?)\b/, 'payments'], [/\b(sales|revenue)\b/, 'sales reports'],
    [/\b(staff|schedule|shifts?)\b/, 'team'], [/\b(hours|locations?)\b/, 'locations'], [/\b(guests?|crm)\b/, 'customer'],
    [/\b(coupons?|promos?|deals?)\b/, 'offers'], [/\b(emails?|sms|campaigns?)\b/, 'campaigns'], [/\b(dashboard|home|overview)\b/, 'overview']
  ];
  // Everything in this role's sidebar, plus a few places people ask for by name that live inside other pages.
  // Every page in the sidebar and its areas, plus views people ask for by name that are tabs inside a page.
  const navTargets = () => [...[...document.querySelectorAll('#ownerNav a')].map(a => ({ label: a.textContent.trim(), href: a.getAttribute('href') })),
    ...navAreas.flatMap(([,,links]) => links.map(([label, href]) => ({ label, href }))),
    { label: 'Sold-out items', href: pageUrl('menu') + '&availability=sold-out' }, { label: 'Overview', href: pageUrl('overview') },
    { label: 'Waitlist', href: pageUrl('reservations') + '&view=waitlist' }, { label: 'Sales reports', href: pageUrl('reports') + '&view=sales' },
    { label: 'Tax & payouts', href: pageUrl('finance') + '&view=settlements' }, { label: 'Membership tiers', href: pageUrl('loyalty') + '&view=tiers' },
    { label: 'Event calendar', href: pageUrl('events') + '&view=calendar' }, { label: 'SEO & languages', href: pageUrl('site-settings') + '&view=seo' },
    { label: 'Categories', href: pageUrl('menu') + '&setting=categories' }, { label: 'Menus', href: pageUrl('menu') + '&setting=menus' },
    { label: 'Floor & tables', href: pageUrl('reservations') + '&view=tables' }, { label: 'Reservation settings', href: pageUrl('reservations') + '&view=settings' },
    { label: 'Import & export', href: pageUrl('setup') + '&view=import' }, { label: 'Customers', href: pageUrl('customers') },
    { label: 'Festival planner', href: pageUrl('festivals') }, { label: 'Help & support', href: pageUrl('help') }]
    .filter((item, i, all) => item.href && allowedHref(item.href) && all.findIndex(other => other.href === item.href) === i);
  function findPage(text) {
    const words = text.replace(/[^a-z0-9& -]/g, ' ').replace(/\b(please|can you|could you|i want to|i'd like to|open|go|to|take me|show( me)?|view|see|the|my|our|page|screen|tab|list|all|for|on)\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (!words) return null;
    const targets = navTargets(), plain = label => label.toLowerCase();
    const exact = targets.find(item => plain(item.label) === words) || targets.find(item => plain(item.label).includes(words));
    if (exact) return exact;
    const alias = SYNONYMS.find(([match]) => match.test(text))?.[1];
    if (alias) { const hit = targets.find(item => plain(item.label).includes(alias)); if (hit) return hit; }
    const list = words.split(' ').filter(word => word.length > 2);
    const scored = targets.map(item => ({ item, score: list.filter(word => plain(item.label).includes(word.replace(/s$/, ''))).length })).sort((a, b) => b.score - a.score);
    return scored[0]?.score ? scored[0].item : null;
  }
  function brief() {
    const needed = actionsNeeded(), fest = window.PalaceFestivals?.upcoming()[0];
    const days = fest ? window.PalaceFestivals.daysUntil(fest.date) : 0;
    return { page: 'overview', message: `Here’s ${branchName()} right now.`, rows: [
      `${activeOrders().length} orders in progress${waiting().length ? ` · ${waiting().length} waiting for you to accept` : ''}`,
      ...(needed.length ? needed.slice(0, 4).map(item => item.label + ' · ' + item.detail) : ['Nothing needs your attention. You’re all caught up.']),
      state.orderPause ? 'Online ordering is paused.' : 'Online ordering is open.',
      ...(fest && allowedPage('festivals') ? [`${fest.name} ${days <= 0 ? 'is today' : days === 1 ? 'is tomorrow' : `is in ${days} days`} · ${fest.plan.lift}`] : [])
    ] };
  }
  // Every assistant action is written to the AI activity log (owner-operations-plus.js, page=ai-activity).
  const aiLog = (requestText, did, approval, tool) => {
    try {
      const log = JSON.parse(localStorage.getItem('palace-ai-log') || '[]');
      log.unshift({ at: new Date().toISOString(), who: role.person, role: role.short, request: String(requestText).slice(0, 160), did, approval, tool });
      localStorage.setItem('palace-ai-log', JSON.stringify(log.slice(0, 60)));
    } catch { /* The action still runs. */ }
  };
  function runCommand(request) {
    const before = location.href;
    const done = runCommandInner(request);
    // Order steps are logged when the board answers (palace-voice-done), with what it actually did.
    if (done && !isOrderStep(request.toLowerCase().trim())) aiLog(request, document.querySelector('#assistantResult') && location.href === before ? 'Answered with a summary' : 'Opened a page or control', 'Automatic · no change made', 'navigate');
    return done;
  }
  function runCommandInner(request) {
    const text = request.toLowerCase().trim();
    if (!text) return false;
    const go = (href, label) => { say('Opening ' + label + '…'); assistantDialog.open && assistantDialog.close(); location.href = href; return true; };
    if (isOrderStep(text)) { assistantDialog.open && assistantDialog.close(); sendOrderStep(request); return true; }
    if (/^(?:daily )?brief\b|what needs (?:my )?attention|how are we doing|what'?s (?:going on|happening)|summar(?:y|ise|ize)|catch me up/.test(text)) {
      promptText = request; proposal = brief(); openAssistant('', '#assistantResult'); return true;
    }
    if (role.ordering && /\b(pause|stop|resume|restart|turn (?:off|on)|start)\b.*\b(ordering|online orders?|orders|delivery)\b|\bbusy mode\b/.test(text)) { openOrdering(); return true; }
    const orderId = text.match(/\b(?:rh|web)-?\d{3,6}\b/);
    if (orderId) { openSearch(orderId[0].toUpperCase().replace(/^(RH|WEB)-?/, '$1-')); return true; }
    const making = /^(?:create|draft|make|write|change|increase|raise|lower|add|set|update|send|reply)\b/.test(text);
    const F = window.PalaceFestivals;
    if (F && !making && allowedPage('festivals')) {
      const fest = F.upcoming().find(item => text.includes(item.name.toLowerCase().split(/[ (&]/)[0].replace(/’s$/, '')));
      if (fest || /\bfestivals?\b|\bholidays?\b|\bnext (?:big )?(?:day|event)\b/.test(text)) return go(pageUrl('festivals') + (fest ? '&fest=' + fest.id : ''), fest ? fest.name + ' plan' : 'the festival planner');
    }
    if (!making && (/^(?:open|go to|show|take me to|view|see|find)\b|\b(page|screen)\b/.test(text) || text.split(' ').length <= 3)) {
      const hit = findPage(text);
      if (hit && allowedHref(hit.href)) return go(hit.href, hit.label);
    }
    return false;
  }
  window.OwnerAssistant = Object.freeze({ open: prompt => openAssistant(prompt || ''), run: runCommand });

  function assistantPanel() {
    const prompts = ['Change tomorrow’s opening hours to 12 PM to 9 PM', 'Increase all biryani prices by $1', 'Create a weekend family meal offer', 'Show orders needing attention'];
    const draft = proposal?.draft;
    return `<section class="assistant-panel" aria-labelledby="assistantTitle">
      <h2 id="assistantTitle">${overviewUI.icon('spark')} AI Restaurant Assistant</h2>
      <form id="assistantForm">
        <label class="sr-only" for="assistantPrompt">Ask the restaurant assistant</label>
        <textarea id="assistantPrompt" name="prompt" maxlength="400" rows="2" required placeholder="What would you like to change in your restaurant today?">${esc(promptText)}</textarea>
        <div class="assistant-actions"><span>Guided preview · Changes stay in this demo</span>${window.StaffVoice?.supported ? `<button class="btn od-dialog-mic" type="button" id="assistantDialogMic" aria-pressed="false">${overviewUI.icon('mic')}Speak</button>` : ''}<button class="btn brass" type="submit">Try AI Assistant</button></div>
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
    head('Start with what you have');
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

  const reservationToday = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const areas = ['Main Hall','Window','Private','Patio'];
  const resStatuses = ['Callback needed','Confirmed','Arriving Soon','Seated','Waitlist','Completed','Cancelled','No Show'];
  const numberOf = id => Number(id.slice(1));
  const floorTables = Array.from({length:16},(_,i)=>{
    const n=i+1;
    return { id:'T'+String(n).padStart(2,'0'),area:[4,8].includes(n)?'Window':n>=15?'Private':n===9?'Patio':'Main Hall',type:n%3===0?'Booth':'Standard',capacity:n>=15?8:n%3===0?6:4 };
  });
  const resDefaults = () => ({query:'',status:'',area:'',type:'',party:''});
  let reservationDate = reservationToday();
  let reservationView = 'today';
  let reservationSelection = '';
  let reservationTab = 'Details';
  let reservationsFilter = resDefaults();
  let floorArea = 'All Areas';
  let floorSelection = [];
  let reservationPage = 1;
  const resTable = record => state.reservationTables?.[record.id] ?? record.table ?? '';
  const resDate = record => record.date || reservationToday();
  const resTime = record => {
    if (!record.time) return '—';
    if (!/^\d{2}:\d{2}$/.test(record.time)) return record.time;
    const [hour,minute]=record.time.split(':').map(Number);
    return (hour%12||12)+':'+String(minute).padStart(2,'0')+(hour<12?' AM':' PM');
  };
  const resTone = status => ({Seated:'green',Confirmed:'blue','Arriving Soon':'gold','Callback needed':'orange',Waitlist:'purple','No Show':'red',Cancelled:'red',Completed:'green'})[status]||'slate';
  const occupancy = id => allReservations().find(record=>resDate(record)===reservationDate&&resTable(record)===id&&['Confirmed','Seated','Arriving Soon'].includes(statusFor(record)));
  let askedReservation = '';
  function reservationsPage() {
    head('Reservations');
    // A link such as the Overview's "Next reservations" opens that booking once (× still closes it).
    const asked = paramsNow().get('res') || '';
    if (asked !== askedReservation) { askedReservation = asked; if (asked) reservationSelection = asked; }
    const requested = paramsNow().get('view');
    const view = ['requests','waitlist','tables','settings'].includes(requested) ? requested : reservationView;
    const records = allReservations();
    const day = records.filter(record=>resDate(record)===reservationDate);
    const future = records.filter(record=>resDate(record)>reservationDate&&!['Cancelled','No Show','Completed'].includes(statusFor(record)));
    const waitingList = records.filter(record=>statusFor(record)==='Waitlist');
    const completed = day.filter(record=>['Completed','No Show','Cancelled'].includes(statusFor(record)));
    const requests = records.filter(record=>statusFor(record)==='Callback needed');
    const tabs = [['today',"Today's Reservations",day.length],['upcoming','Upcoming',future.length],['waitlist','Waitlist',waitingList.length],['completed','Completed',completed.length],['requests','Requests',requests.length]];
    const visible = ({today:day,upcoming:future,waitlist:waitingList,completed,requests,settings:day,tables:day})[view]
      .filter(record=>{
        const table = floorTables.find(table=>table.id===resTable(record));
        return (!reservationsFilter.query || [record.name,record.id,record.phone].join(' ').toLowerCase().includes(reservationsFilter.query.toLowerCase())) &&
          (!reservationsFilter.status||statusFor(record)===reservationsFilter.status) && (!reservationsFilter.area||table?.area===reservationsFilter.area) &&
          (!reservationsFilter.type||table?.type===reservationsFilter.type) && (!reservationsFilter.party||Number(record.party)>=Number(reservationsFilter.party));
      });
    const pages = Math.max(1,Math.ceil(visible.length/5));
    reservationPage = Math.min(reservationPage,pages);
    const index = (reservationPage-1)*5;
    const pageRecords = visible.slice(index,index+5);
    const current = visible.find(record=>record.id===reservationSelection) || null;
    const sections = ['Details','Guest Info','Notes','History'];
    const seat = current && floorTables.find(table=>table.id===resTable(current));
    const filters = `<div class="os-toolbar" id="resFilters">
      <label class="os-search">${osIcon('search')}<span class="os-sr">Search reservations</span><input type="search" name="query" placeholder="Search by name, phone or reservation #" value="${esc(reservationsFilter.query)}"></label>
      ${[['status','All Status',resStatuses],['area','All Areas',areas],['type','All Table Types',['Standard','Booth']],['party','All Party Sizes',['2','4','6','8']]].map(([id,label,choices])=>`<label class="field"><span class="os-sr">${label}</span><select name="${id}">${selectOptions([['',label],...choices.map(item=>[item,id==='party'?item+'+ guests':item])],reservationsFilter[id])}</select></label>`).join('')}
      <label class="field os-res-date"><span class="os-sr">Reservation date</span><input type="date" id="reservationDate" value="${reservationDate}"></label>
    </div>`;
    const table = `<section class="os-sheet"><table class="os-table os-res-table"><thead><tr><th>Select</th><th>Reservation #</th><th>Customer</th><th>Party Size</th><th>Table / Area</th><th>Time</th><th>Status</th><th>Source</th><th>Actions</th></tr></thead>
      <tbody>${pageRecords.map(record=>{
        const seat = floorTables.find(table=>table.id===resTable(record));
        return `<tr${record===current?' class="selected"':''}><td data-label="Select"><input type="checkbox" name="booking" value="${esc(record.id)}" aria-label="Select reservation ${esc(record.id)}"></td>
          <td data-label="Reservation"><button type="button" class="btn os-inline-action" data-select-res="${esc(record.id)}">#${esc(record.id)}</button></td><td data-label="Customer"><button type="button" class="od-table-dish" data-select-res="${esc(record.id)}">${esc(record.name)}</button><small>${esc(record.phone||'')}</small></td><td data-label="Party size">${esc(record.party)}</td>
          <td data-label="Table">${seat?esc(seat.id+' · '+seat.area):'Unassigned'}</td><td data-label="Time">${esc(resTime(record))}</td><td data-label="Status">${osBadge(statusFor(record),resTone(statusFor(record)))}</td><td data-label="Source">${esc(record.source||'Phone')}</td>
          <td data-label="Actions"><button type="button" class="btn" data-edit-res="${esc(record.id)}">Modify</button></td></tr>`;
      }).join('')}</tbody></table><footer class="os-pager"><span>${visible.length?`Showing ${index+1}–${index+pageRecords.length} of ${visible.length} reservations`:'No reservations in this view.'}</span>
       <button type="button" class="btn" data-res-page="${reservationPage-1}" ${reservationPage===1?'disabled':''} aria-label="Previous page">‹</button><strong>${reservationPage} / ${pages}</strong><button type="button" class="btn" data-res-page="${reservationPage+1}" ${reservationPage===pages?'disabled':''} aria-label="Next page">›</button></footer></section>`;
    const blocked = state.blockedTables[reservationDate] || [];
    const floor = `<section class="panel os-floor"><header><h2>Table & Floor Status</h2><label class="field"><span class="os-sr">Floor area</span><select id="floorArea">${selectOptions([['All Areas','All Areas'],...areas.map(area=>[area,area])],floorArea)}</select></label></header>
      <div class="os-floor-layout"><ul class="os-legend">${[['Available','green'],['Reserved','purple'],['Seated','gold'],['Blocked','red']].map(([text,tone])=>`<li>${osBadge(text,tone)}</li>`).join('')}</ul>
        <div class="os-floor-grid">${floorTables.filter(table=>floorArea==='All Areas'||table.area===floorArea).map(table=>{
          const record = occupancy(table.id), occupied = record&&statusFor(record)==='Seated';
          const tone = blocked.includes(table.id)?'red':occupied?'gold':record?'purple':'green';
          const status = blocked.includes(table.id)?'Blocked':occupied?'Seated':record?'Reserved':'Available';
          const group = state.mergedTables.find(ids=>ids.includes(table.id));
          return `<button class="tone-${tone}" type="button" data-floor-table="${table.id}" aria-pressed="${floorSelection.includes(table.id)}" aria-label="${table.id} ${status}, ${table.capacity} seats">${osIcon(record?'people':'table')}<strong>${table.id}</strong><small>${group?'Merged':status}</small></button>`;
        }).join('')}</div>
        <div class="os-quick-stack"><h3>Quick Actions</h3><button class="btn" type="button" data-floor-action="block">Block / Unblock Table</button><button class="btn" type="button" data-floor-action="merge">Merge Tables</button><button class="btn" type="button" data-floor-action="split">Split Table</button><button class="btn" type="button" data-floor-action="print">Print Bookings</button></div>
      </div></section>`;
    const details = !current ? '' : `<aside class="panel os-res-record"><header class="section-head"><h2>Reservation #${esc(current.id)}</h2>${osBadge(statusFor(current),resTone(statusFor(current)))}<button type="button" class="btn" data-close-res aria-label="Close reservation details">×</button></header>
      ${osTableTabs(sections.map(name=>[name,name]),reservationTab,'data-res-detail')}
      ${reservationTab==='History'?`<ul class="list">${(state.reservationHistory[current.id]||[]).map(entry=>`<li><span>${esc(entry.label)}</span><small>${esc(entry.at)}</small></li>`).join('')||'<li>No local changes recorded.</li>'}</ul>`
        :reservationTab==='Notes'?`<p class="notice">${esc(current.note||'No special requests.')}</p>`
        :`<div class="os-res-contact"><strong>${esc(current.name)}</strong><span>${esc(current.phone||'Phone unavailable')}</span>${current.email?`<span>${esc(current.email)}</span>`:''}</div>
          ${reservationTab==='Guest Info'?'':`<dl class="os-detail-data"><div><dt>Date</dt><dd>${esc(resDate(current))}</dd></div><div><dt>Time</dt><dd>${esc(resTime(current))}</dd></div>
          <div><dt>Party size</dt><dd>${esc(current.party)} guests</dd></div><div><dt>Table</dt><dd>${seat?esc(seat.id+' · '+seat.area):'Unassigned'}</dd></div></dl><p class="notice"><strong>Special Requests</strong><br>${esc(current.note||'None recorded')}</p>`}`}
      <div class="os-res-actions"><button class="btn" type="button" data-edit-res="${esc(current.id)}">Modify</button>
        <button class="btn" type="button" data-move-res="${esc(current.id)}">Move Table</button><label class="field">Status<select data-reservation="${esc(current.id)}">${selectOptions(resStatuses.map(status=>[status,status]),statusFor(current))}</select></label>
        <button class="btn" type="button" data-res-status="Cancelled">Cancel</button><button class="btn" type="button" data-res-status="No Show">No Show</button></div></aside>`;
    return `<div class="os-workspace">${osHead('Reservations','Manage dine-in reservations, table availability, waitlist and special requests.','calendar',
      `<button class="btn os-primary" type="button" data-new-res="request">+ New Reservation</button><button class="btn" type="button" data-new-res="walk-in">Walk-in</button><button class="btn" type="button" data-res-view="waitlist">Waitlist</button><details class="os-action-menu"><summary class="btn">Bulk Actions</summary><div><button class="btn" type="button" data-res-bulk>Confirm selected requests</button></div></details>`)}
      ${osKpis([["Today's Reservations",day.length,'calendar','purple'],['Total Guests',day.reduce((sum,record)=>sum+Number(record.party),0),'people','blue'],['Seated',day.filter(record=>statusFor(record)==='Seated').length,'plus','green'],['On Waitlist',waitingList.length,'clock','gold'],['No Show',day.filter(record=>statusFor(record)==='No Show').length,'warning','red'],['Upcoming Reservations',future.length,'calendar','purple']])}
      ${osTableTabs(tabs.map(([id,label,count])=>[id,`${label} (${count})`]),view,'data-res-view')}
      ${filters}<div class="os-layout os-res-layout${current?'':' is-solo'}"><div class="stack">${table}${floor}
        ${view==='settings'?'<section class="panel"><h2>Reservation Settings</h2><p>Customer requests are confirmed by staff. Live deposits and capacity services are disconnected.</p></section>':''}</div>${details}</div></div>`;
  }
  function openReservation(kind, id='') {
    const current = allReservations().find(record=>record.id===id) || {};
    const moving = kind==='move';
    const choices = [['','Unassigned'],...floorTables.map(table=>[table.id,table.id+' · '+table.area+' · '+table.capacity+' seats'])];
    itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">${moving?'Move Table':id?'Modify Reservation':kind==='walk-in'?'Add Walk-in':'New Reservation'}</h2>${close('Cancel')}</div>
      <form class="owner-form" id="reservationEditor"><input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="kind" value="${esc(kind)}">
        ${moving?'':`${field('guest','Guest name','text',current.name,true)}${field('party','Party size','number',current.party,true)}${field('date','Date','date',current.date||reservationDate,true)}${field('time','Time','time',/^\d{2}:\d{2}$/.test(current.time||'')?current.time:'',true)}
        ${field('phone','Contact number','tel',current.phone)}${field('email','Email','email',current.email)}${field('note','Special requests','textarea',current.note)}`}
        <label class="field">Table<select name="table">${selectOptions(choices,resTable(current))}</select></label>
        ${moving?'':`<label class="field">Status<select name="status">${selectOptions(resStatuses.map(status=>[status,status]),id?statusFor(current):kind==='walk-in'?'Seated':'Callback needed')}</select></label>`}
        <p class="notice" id="reservationError" role="alert" hidden></p><div><button class="btn brass" type="submit">${moving?'Move Table':'Save Reservation'}</button></div>
      </form>`;
    showModal(itemDialog);
  }
  function logReservation(id,label) {
    state.reservationHistory[id] ||= [];
    state.reservationHistory[id].unshift({label,at:new Date().toLocaleString()});
  }
  function updateReservationStatus(record,status) {
    const error=validateSeats({id:record.id,table:resTable(record),date:resDate(record),party:record.party,status,time:record.time});
    if (error) { say(error); return false; }
    state.reservationStatus[record.id]=status;
    logReservation(record.id,'Status updated to '+status);
    save();
    say('Reservation status updated.');
    return true;
  }
  function validateSeats(changes) {
    const {id,table,date,party,status,time} = changes;
    if (!table || !['Confirmed','Seated','Arriving Soon'].includes(status)) return '';
    if ((state.blockedTables[date]||[]).includes(table)) return 'This table is blocked for the selected date.';
    const config = floorTables.find(entry=>entry.id===table);
    const group = state.mergedTables.find(ids=>ids.includes(table)) || [table];
    const capacity = group.reduce((sum,id)=>sum+(floorTables.find(item=>item.id===id)?.capacity||0),0);
    if (!config || Number(party)>capacity) return 'Choose a table with enough seats for this party.';
    const minutes = value => {
      const match=String(value).match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);
      if (!match) return NaN;
      const hour=Number(match[1]);
      return (match[3]?hour%12+(match[3]==='PM'?12:0):hour)*60+Number(match[2]);
    };
    const start = minutes(time);
    if (allReservations().some(record=>record.id!==id && resDate(record)===date && group.includes(resTable(record)) &&
        ['Confirmed','Seated','Arriving Soon'].includes(statusFor(record)) && Math.abs(minutes(record.time)-start)<120)) return 'This table already has an overlapping reservation.';
    return '';
  }
  itemDialog.addEventListener('submit',event=>{
    const form = event.target;
    if (form.getAttribute('id')!=='reservationEditor') return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const existing = allReservations().find(item=>item.id===values.id);
    const moving = values.kind==='move';
    const id = values.id || 'RS-'+Date.now();
    const effectiveStatus = moving?statusFor(existing):values.status;
    const error = validateSeats({id,table:values.table,date:moving?resDate(existing):values.date,party:moving?existing.party:values.party,status:effectiveStatus,time:moving?existing.time:values.time});
    if (error) {
      const target = form.querySelector('#reservationError');
      target.hidden = false;
      target.textContent = error;
      return;
    }
    state.reservationTables[id] = values.table;
    if (!moving) {
      state.extraReservations = state.extraReservations.filter(record=>record.id!==id);
      state.extraReservations.push({id,name:values.guest,party:values.party,date:values.date,time:values.time,phone:values.phone,email:values.email,
        note:values.note,status:effectiveStatus,source:existing?.source||(values.kind==='walk-in'?'Walk-in':'Staff')});
      state.reservationStatus[id] = effectiveStatus;
      reservationDate = values.date;
    }
    logReservation(id,moving?'Table changed to '+(values.table||'unassigned'):existing?'Reservation updated':'Reservation created');
    reservationSelection = id;
    reservationTab = 'Details';
    save();
    itemDialog.close();
    render();
    say(moving?'Table assignment saved.':'Reservation saved.');
  });

  const categoryLabel = id => data.categories?.[id]?.[0] || id || 'Uncategorized';
  const cuisineLabel = id => data.cuisines?.[id]?.name || 'Unassigned';
  const selectOptions = (entries,selected) => entries.map(([id,label]) => `<option value="${esc(id)}"${id===selected?' selected':''}>${esc(label)}</option>`).join('');
  const catalogItems = () => {
    const master = (data.dishes || []).filter(item=>!item.sample);
    return [...master.map(item=>({...item,...state.catalog[item.id],price:state.prices[item.id] ?? state.catalog[item.id]?.price ?? item.price})),
      ...Object.values(state.catalog).filter(item=>!master.some(source=>source.id===item.id))];
  };
  const osIcon = overviewUI.icon;
  const osBadge = (label,tone='slate') => `<span class="os-badge tone-${tone}">${esc(label)}</span>`;
  const osLink = (href,label,style='') => `<a class="btn ${style}" href="${esc(href)}">${label}</a>`;
  const osKpis = (rows) => `<div class="os-metrics" style="--os-cols:${rows.length}">${rows.map(([label,value,icon,tone])=>`<div class="os-kpi tone-${tone}"><i>${osIcon(icon)}</i><span><strong>${esc(value)}</strong><small>${esc(label)}</small></span></div>`).join('')}</div>`;
  const osHead = (title,description,icon,actions='') => `<header class="os-page-head"><div>${osIcon(icon)}<div><h1>${title}</h1><p>${description}</p></div></div><div class="os-page-actions">${actions}</div></header>`;
  const osTableTabs = (items,active,attr) => `<div class="os-tabs">${items.map(([id,label])=>`<button type="button" ${attr}="${esc(id)}" aria-pressed="${id===active}">${esc(label)}</button>`).join('')}</div>`;
  const dayparts = [['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner']];
  const sampleFeatured = ['butter-chicken','chicken-biryani','garlic-naan','vegetable-samosa-2','veg-hakka-noodles','tandoori-chicken','mango-lassi','lamb-chops-5'];
  const catalogDiet = item => item.itemType || item.dietary?.[0] || '';
  const imageOf = item => {
    const path = item.image || (item.dishPhoto ? item.image : item.samplePhoto);
    const effective = item.dishPhoto || !item.samplePhoto ? path : item.samplePhoto;
    return /^[a-z0-9/_-]+$/i.test(effective || '') ? 'resimages/'+effective+'.webp' : '';
  };
  const menusOf = item => Array.isArray(item.menus) ? item.menus : (data.dayPlan?.stops || []).filter(stop=>stop.groups.some(group=>group.dishIds.includes(item.id))).map(stop=>stop.id);
  let catalogScope = 'all';
  let catalogPage = 1;
  let catalogSize = 8;
  let catalogSort = 'featured';
  let itemPreviewUrls = [];
  const chartPhoto = item => imageOf(item) ? `<img src="${esc(imageOf(item))}" alt="" loading="lazy">` : '';
  const itemHref = id => pageUrl('menu') + (id ? '&item=' + encodeURIComponent(id) : '&new=1');
  const openMenuItem = id => {
    const url = new URL(itemHref(id),location.href);
    history.pushState(null,'',url.href);
    render();
    window.scrollTo(0,0);
    workspaceTitle.focus({preventScroll:true});
  };
  const itemEditorOpen = () => paramsNow().has('item') || paramsNow().has('new');

  function menuPage() {
    if (itemEditorOpen()) return itemEditor(paramsNow().get('item')||'');
    head('Menu');
    const items = catalogItems();
    const cuisines = Object.entries(data.cuisines||{});
    const settings = paramsNow().get('setting');
    const grouping = settings === 'categories' ? ['Categories',Object.entries(data.categories||{}).map(([id,value])=>[id,value[0]]),'category']
      : settings === 'menus' ? ['Menus',dayparts,'menu'] : null;
    const tabs = [['all','All Items',items.length],['signature','Signature',items.filter(item=>item.featured>=0||item.signature).length],
      ['popular','Popular',items.filter(item=>sampleFeatured.includes(item.id)).length],['new','New Drafts',items.filter(item=>item.id.startsWith('draft-')).length],
      ['sold-out','Out of Stock',items.filter(item=>state.unavailable.includes(item.id)).length]];
    return `<div class="os-workspace">${osHead('Menu','Manage cuisines, items, pricing, availability and menu settings.','food',
      `<details class="os-action-menu"><summary class="btn os-primary">Bulk Actions</summary><div><button class="btn" form="catalogBulk" type="submit" value="sold-out">Review sold out</button><button class="btn" form="catalogBulk" type="submit" value="available">Review availability</button></div></details>`+
      osLink(pageUrl('setup'),'Import menu')+`<button class="btn" type="button" data-export-menu>Export CSV</button>`+osLink(itemHref(''),'+ Add Menu Item','os-gold'))}
      ${osKpis([['Menu Items',items.length,'cloche','green'],['Categories',Object.keys(data.categories||{}).length,'box','purple'],['Cuisines',cuisines.length,'food','red'],['Menus',dayparts.length,'calendar','purple'],['Languages',1+new Set(items.map(item=>item.translationLanguage).filter(Boolean)).size,'link','purple'],['Vegetarian labels',items.filter(item=>catalogDiet(item)==='Vegetarian').length,'plus','green'],['Out of Stock',tabs.at(-1)[2],'warning','gold']])}
      ${grouping?`<section class="panel os-grouping"><h2>${grouping[0]}</h2><div class="os-tabs">${grouping[1].map(([id,label])=>`<button type="button" data-catalog-group="${grouping[2]}" data-group-id="${esc(id)}">${esc(label)} (${items.filter(item=>grouping[2]==='category'?item.category===id:menusOf(item).includes(id)).length})</button>`).join('')}</div></section>`:''}
      <div class="os-layout os-catalog-layout">
        <div class="stack">
          ${osTableTabs(tabs.map(([id,label,count])=>[id,`${label} (${count})`]),catalogScope,'data-catalog-tab')}
          <div class="os-toolbar" id="catalogFilters">
            <label class="os-search">${osIcon('search')}<span class="os-sr">Search items</span><input name="catalogSearch" type="search" placeholder="Search by item name, SKU or keyword…" value="${esc(paramsNow().get('q')||'')}"></label>
            <label class="field"><span class="os-sr">Cuisine</span><select name="catalogCuisine">${selectOptions([['','All cuisines'],...cuisines.map(([id,item])=>[id,item.name])],'')}</select></label>
            <label class="field"><span class="os-sr">Category</span><select name="catalogCategory">${selectOptions([['','All categories'],...Object.entries(data.categories||{}).map(([id,item])=>[id,item[0]])],'')}</select></label>
            <label class="field"><span class="os-sr">Menu</span><select name="catalogMenu">${selectOptions([['','All menus'],...dayparts],'')}</select></label>
            <details class="os-action-menu"><summary class="btn">More Filters</summary><div>
              <label class="field">Availability<select name="catalogStatus">${selectOptions([['','All items'],['available','Available'],['sold-out','Sold out'],['draft','Has draft']],paramsNow().get('availability')||'')}</select></label>
              <label class="field">Dietary label<select name="catalogDiet">${selectOptions([['','Any diet'],['Vegetarian','Vegetarian'],['Non-vegetarian','Non-vegetarian'],['Vegan','Vegan'],['Jain','Jain']],'')}</select></label>
              <label class="field">Sort<select name="catalogSort">${selectOptions([['featured','Featured first'],['name','Item name'],['price','Price'],['cuisine','Cuisine']],catalogSort)}</select></label></div></details>
          </div>
          <form id="catalogBulk" class="os-sheet"><div id="catalogResults"></div>
            <footer class="os-pager"><span id="catalogCount" role="status"></span><label>Rows per page <select id="catalogSize">${selectOptions([[8,'8'],[16,'16'],[24,'24']],catalogSize)}</select></label><span id="catalogPager"></span></footer>
          </form>
        </div>
        <aside class="stack os-catalog-aside" id="catalogAside">${catalogAside()}</aside>
      </div></div>`;
  }
  /* Right column of the catalog: cuisines and menu settings until a dish is clicked, then that dish's details.
     Click the dish again, or ×, to close them. */
  let dishOpen = '';
  function catalogAside() {
    const item = dishOpen && catalogItems().find(entry=>entry.id===dishOpen);
    if (item) return dishDetails(item);
    const cuisines = Object.entries(data.cuisines||{});
    return `<section class="panel os-cuisine-panel"><div class="section-head"><h2>Cuisines (${cuisines.length})</h2><button class="btn" type="button" data-cuisine-pick="">All cuisines</button></div>
        <div class="os-cuisine-grid">${cuisines.map(([id,entry],index)=>`<button type="button" data-cuisine-pick="${esc(id)}" aria-pressed="false">${osIcon(index===0?'bowl':index===1?'heat':'food')}<strong>${esc(entry.name)}</strong></button>`).join('')}</div></section>
      <section class="panel os-settings-list"><h2>Menu Settings</h2>
        <a href="${pageUrl('menu')}&setting=menus">${osIcon('calendar')} Manage Menus ${osIcon('next')}</a>
        <a href="${pageUrl('menu')}&setting=categories">${osIcon('box')} Categories ${osIcon('next')}</a>
        ${[['Modifiers & Add-ons','modifiers'],['Dietary, Allergens & Nutrition','dietary'],['Pricing','pricing'],['Item Availability & Scheduling','availability'],['Multilingual Content','translations']].map(([label,id])=>`<a href="${itemHref('butter-chicken')}&section=${id}">${osIcon('gear')} ${label} ${osIcon('next')}</a>`).join('')}
        ${branch.menuPdf?`<a href="${esc(branch.menuPdf)}" target="_blank" rel="noopener">${osIcon('link')} Menu Print / QR ${osIcon('next')}</a>`:''}
      </section>
      <p class="os-catalog-hint">${osIcon('food')} Click a dish to see its details here.</p>`;
  }
  function dishDetails(item) {
    const off = state.unavailable.includes(item.id), diet = catalogDiet(item), photo = imageOf(item);
    const nutrition = ['Calories','Protein','Carbs','Fat'].map(name=>[name,item['nutrition'+name]]).filter(([,value])=>value);
    const ingredients = Array.isArray(item.ingredients) ? item.ingredients.join(', ') : item.ingredients;
    const menus = menusOf(item).map(id=>dayparts.find(([key])=>key===id)?.[1]).filter(Boolean);
    const missing = [];
    const row = (label,value,section) => value ? `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>` : (missing.push([label,section]), '');
    const facts = `<dl class="os-dish-facts">
        <div><dt>Cuisine</dt><dd>${esc(cuisineLabel(item.cuisine))}</dd></div><div><dt>Category</dt><dd>${esc(categoryLabel(item.category))}</dd></div>
        ${row('Menus',menus.join(', '),'availability')}${row('Prep time',item.prepTime?item.prepTime+' min':'','availability')}
        ${row('Ingredients',ingredients,'dietary')}${row('Allergens',(item.contains||[]).join(', '),'dietary')}
        ${row('Modifiers',item.modifiersNote,'modifiers')}${row('Nutrition',nutrition.map(([name,value])=>name+' '+value).join(' · '),'nutrition')}
        ${row('Translation',item.translationLanguage?item.translationLanguage+(item.translationName?' · '+item.translationName:''):'','translations')}
      </dl>`;
    const todo = missing.length ? `<p class="os-dish-todo">Not added yet: ${missing.map(([label,section])=>`<a href="${esc(itemHref(item.id)+'&section='+section)}">${label}</a>`).join(', ')}</p>` : '';
    return `<section class="panel os-dish-details" aria-labelledby="dishDetailsTitle" tabindex="-1">
      <header><h2 id="dishDetailsTitle">${esc(item.name)}</h2><button type="button" class="os-close" data-dish-close aria-label="Close dish details">×</button></header>
      ${photo?`<img src="${esc(photo)}" alt="${esc(item.imageAlt||item.name)}" width="360" height="200">`:''}
      <p class="os-dish-badges">${diet?osBadge(diet,diet==='Non-vegetarian'?'red':'green'):''}${item.featured>=0||item.signature?osBadge('Signature','gold'):''}${item.spice&&item.spice!=='Unspecified'?osBadge(item.spice+' spice','orange'):''}${off?osBadge('Out of stock','red'):osBadge('Available','green')}</p>
      <p class="os-dish-price">${item.price==null?'Ask for price':money(item.price)}${(item.variants||[]).length?` <small>· ${item.variants.map(variant=>esc(variant.name)+' '+money(variant.price)).join(' · ')}</small>`:''}</p>
      ${item.description?`<p class="os-dish-desc">${esc(item.description)}</p>`:''}
      ${facts}${todo}
      <div class="os-dish-stock"><span>Available to order</span><button type="button" role="switch" class="os-switch" aria-checked="${!off}" aria-label="${esc(item.name)} available" data-dish="${esc(item.id)}"><i></i></button></div>
      <div class="os-dish-actions">${osLink(itemHref(item.id),'Edit dish','os-gold')}<button type="button" class="btn" data-copy-item="${esc(item.id)}">Duplicate</button></div>
    </section>`;
  }
  function showCatalogAside(focus) {
    const aside = workspaceContent.querySelector('#catalogAside');
    if (!aside) return;
    aside.innerHTML = catalogAside();
    workspaceContent.querySelectorAll('[data-dish-open]').forEach(button=>{
      const on = button.dataset.dishOpen===dishOpen;
      button.setAttribute('aria-expanded',String(on));
      button.closest('tr')?.classList.toggle('selected',on);
    });
    if (focus && dishOpen) {
      const card = aside.querySelector('.os-dish-details');
      card.focus({preventScroll:true});
      if (matchMedia('(max-width:900px)').matches) card.scrollIntoView({block:'start'});
    }
  }
  function filterCatalog() {
    const filters = workspaceContent.querySelector('#catalogFilters');
    if (!filters) return;
    const input = name => filters.querySelector(`[name="${name}"]`).value;
    const search = input('catalogSearch').trim().toLowerCase(), cuisine = input('catalogCuisine'), category = input('catalogCategory'),
      status = input('catalogStatus'), menu = input('catalogMenu'), diet = input('catalogDiet');
    catalogSort = input('catalogSort');
    const items = catalogItems().filter(item => {
      const off = state.unavailable.includes(item.id);
      const tab = {signature:item.featured>=0||item.signature,popular:sampleFeatured.includes(item.id),new:item.id.startsWith('draft-'),'sold-out':off}[catalogScope];
      return tab!==false && (!search || [item.id,item.name,item.description,categoryLabel(item.category),cuisineLabel(item.cuisine)].join(' ').toLowerCase().includes(search)) &&
        (!cuisine || item.cuisine===cuisine) && (!category || item.category===category) && (!menu || menusOf(item).includes(menu)) && (!diet||catalogDiet(item)===diet) &&
        (!status || (status==='sold-out'&&off) || (status==='available'&&!off) || (status==='draft'&&state.catalog[item.id]&&item.revisionStatus!=='published'));
    });
    const rank = id => sampleFeatured.includes(id) ? sampleFeatured.indexOf(id) : sampleFeatured.length;
    const sorter = {featured:(a,b)=>rank(a.id)-rank(b.id),name:(a,b)=>a.name.localeCompare(b.name),price:(a,b)=>(a.price??Infinity)-(b.price??Infinity),cuisine:(a,b)=>cuisineLabel(a.cuisine).localeCompare(cuisineLabel(b.cuisine))};
    items.sort(sorter[catalogSort] || sorter.featured);
    const last = Math.max(1,Math.ceil(items.length/catalogSize));
    catalogPage = Math.min(catalogPage,last);
    const offset = (catalogPage-1)*catalogSize;
    const visible = items.slice(offset,offset+catalogSize);
    workspaceContent.querySelector('#catalogCount').textContent = items.length ? `Showing ${offset+1}–${offset+visible.length} of ${items.length} items` : '0 items';
    workspaceContent.querySelector('#catalogPager').innerHTML = `<button class="btn" type="button" data-catalog-page="${catalogPage-1}" ${catalogPage===1?'disabled':''} aria-label="Previous page">‹</button>
      <strong>Page ${catalogPage} of ${last}</strong><button class="btn" type="button" data-catalog-page="${catalogPage+1}" ${catalogPage===last?'disabled':''} aria-label="Next page">›</button>`;
    workspaceContent.querySelectorAll('[data-cuisine-pick]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cuisinePick===cuisine)));
    workspaceContent.querySelector('#catalogResults').innerHTML = visible.length ? `<table class="os-table os-catalog-table"><thead><tr><th><input type="checkbox" id="catalogSelectPage" aria-label="Select visible items"></th><th>Menu Item</th><th>Cuisine</th><th>Category</th><th>Price</th><th>Dietary</th><th>Availability</th></tr></thead><tbody>${visible.map(item=>{
      const off = state.unavailable.includes(item.id), diet = catalogDiet(item);
      return `<tr${item.id===dishOpen?' class="selected"':''}><td data-label="Select"><input type="checkbox" name="item" value="${esc(item.id)}" aria-label="Select ${esc(item.name)}"></td><td data-label="Menu item"><button type="button" class="od-table-dish" data-dish-open="${esc(item.id)}" aria-expanded="${item.id===dishOpen}" aria-controls="catalogAside">${chartPhoto(item)}<div><strong>${esc(item.name)}</strong>${item.featured>=0||item.signature?osBadge('Signature','gold'):''}${state.catalog[item.id]?osBadge(item.revisionStatus==='published'?'Demo published':'Draft','purple'):''}</div></button></td>
        <td data-label="Cuisine">${esc(cuisineLabel(item.cuisine))}</td><td data-label="Category">${esc(categoryLabel(item.category))}</td><td data-label="Price">${item.price==null?'Ask for price':money(item.price)}</td>
        <td data-label="Dietary">${diet?osBadge(diet,diet==='Non-vegetarian'?'red':'green'):'—'}</td>
        <td data-label="Availability"><button type="button" role="switch" class="os-switch" aria-checked="${!off}" aria-label="${esc(item.name)} available" data-dish="${esc(item.id)}"><i></i></button>${off?osBadge('Out of stock','red'):''}</td></tr>`;
    }).join('')}</tbody></table>` : '<p class="os-empty">No items match your filters.</p>';
  }
  const itemSections = [['basic','Basic Details'],['pricing','Pricing & Variants'],['modifiers','Modifiers & Add-ons'],['dietary','Dietary & Allergens'],['nutrition','Nutrition'],['availability','Availability'],['translations','Translations']];
  const variantRow = (name='',price='') => `<div class="os-variant-row"><label class="os-sr">Variant name</label><input name="variantName" aria-label="Variant name" value="${esc(name)}" placeholder="Portion"><input name="variantPrice" type="number" aria-label="Variant price" min="0" max="10000" step=".01" value="${esc(price)}" placeholder="USD"><button type="button" class="btn" data-remove-variant aria-label="Remove variant">×</button></div>`;
  const checkbox = (name,label,checked,value='1') => `<label class="os-check"><input type="checkbox" name="${name}" value="${esc(value)}"${checked?' checked':''}> ${label}</label>`;
  function itemEditor(id) {
    const item = catalogItems().find(entry=>entry.id===id) || {};
    const photo = imageOf(item);
    const ingredients = Array.isArray(item.ingredients) ? item.ingredients.join(', ') : item.ingredients;
    const shown = itemSections.some(([key])=>key===paramsNow().get('section')) ? paramsNow().get('section') : 'basic';
    const aside = ['preview','pricing','quick'];
    const panel = (key,title,html) => `<section class="panel os-edit-panel${key==='pricing'&&shown==='pricing'?' is-current':''}" id="item-${key}"${aside.includes(key)||key===shown||(shown==='pricing'&&key==='basic')?'':' hidden'}><h2>${title}</h2>${html}</section>`;
    head('Menu Item – Add / Edit');
    return `<div class="os-workspace">${osHead('Menu Item – Add / Edit','Create or update pricing, modifiers, dietary, nutrition and availability.','food',
      osLink(pageUrl('menu'),'‹ Back to Catalog')+
      '<button class="btn" form="catalogItem" type="submit" value="draft">Save Draft</button><button class="btn" type="button" data-item-preview>Preview</button><button class="btn os-gold" form="catalogItem" type="submit" value="publish">Publish Demo</button>')}
      ${osTableTabs(itemSections,shown,'data-item-section')}
      <form class="os-layout os-editor-layout" id="catalogItem"><input type="hidden" name="id" value="${esc(id)}">
        <div class="stack">
          ${panel('basic','Basic Details',`<div class="os-basic-fields"><div class="owner-form">
            ${field('name','Item name','text',item.name,true)}
            <label class="field">Cuisine<select name="cuisine">${selectOptions([['','Unassigned'],...Object.entries(data.cuisines||{}).map(([key,cuisine])=>[key,cuisine.name])],item.cuisine)}</select></label>
            <label class="field">Category<select name="category" required>${selectOptions([['','Choose category'],...Object.entries(data.categories||{}).map(([key,value])=>[key,value[0]])],item.category)}</select></label>
            ${field('description','Short description','textarea',item.description,true)}
          </div><div class="os-photo-editor">
            <div id="editorThumbnails">${photo?`<img src="${esc(photo)}" alt="${esc(item.imageAlt||'')}" width="340" height="180">`:'<div class="os-no-photo">No item photo yet</div>'}</div>
            <label class="field">Add Images <small>Up to five JPG, PNG or WebP files · 5 MB each</small><input id="itemImages" type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple></label>
            ${field('imageAlt','Image alt text','text',item.imageAlt)}
          </div></div><div class="owner-form">${field('itemType','Item Type',['Unspecified','Vegetarian','Non-vegetarian','Vegan','Jain'],item.itemType||catalogDiet(item)||'Unspecified')}${field('spice','Spice Level',['Unspecified','Mild','Medium','Hot','Extra Hot'],item.spice||'Unspecified')}${field('portion','Portion / Serving','text',item.portion)}</div>`)}
          ${panel('modifiers','Modifiers & Add-ons',`<div class="owner-form">
            ${field('modifiersNote','Modifier groups, options and selection rules','textarea',item.modifiersNote)}
            ${field('modifierMin','Minimum selections','text',item.modifierMin)}${field('modifierMax','Maximum selections','text',item.modifierMax)}</div>`)}
          ${panel('dietary','Dietary & Allergens',`<div class="owner-form">${field('ingredients','Ingredients','textarea',ingredients)}
            ${field('allergenSource','Allergen evidence/source','text',item.allergenSource)}${field('allergenDate','Verification date','date',item.allergenDate)}</div>
            <div class="os-checkbox-row">${['Milk / Dairy','Tree nuts','Peanuts','Soy','Egg','Wheat / Gluten','Shellfish'].map(label=>checkbox('contains',label,item.contains?.includes(label),label)).join('')}</div>
            <p class="muted">An unchecked allergen means unverified unless the kitchen has documented the assessment.</p>`)}
          ${panel('nutrition','Nutrition Information · Per serving',`<div class="os-nutrition-fields">${['Calories','Protein','Carbs','Fat','Fiber','Sugar','Sodium'].map(name=>field('nutrition'+name,name,'text',item['nutrition'+name])).join('')}</div>`)}
          ${panel('availability','Availability & Fulfilment',`<div class="os-availability-fields">
            <div><h3>Item Availability</h3>${checkbox('online','Available for online ordering',item.online!==false)}${checkbox('showOnSite','Show on website & app',item.showOnSite!==false)}${checkbox('signature','Mark as signature dish',item.signature||item.featured>=0)}</div>
            <div><h3>Available At</h3>${checkbox('location',esc(branchName()),true,branchId)}<small>Current branch draft</small></div>
            <div><h3>Menu Assignment</h3>${dayparts.map(([key,label])=>checkbox('menus',label,menusOf(item).includes(key),key)).join('')}</div>
            <div><h3>Preparation & Fulfilment</h3>${field('prepTime','Prep time (minutes)','text',item.prepTime)}${[['pickup','Pickup'],['curbside','Curbside'],['delivery','Delivery']].map(([key,label])=>checkbox('fulfillment',label,!item.fulfillment||item.fulfillment.includes(key),key)).join('')}</div></div>`)}
          ${panel('translations','Translations',`<div class="owner-form">${field('translationLanguage','Language',['','Hindi','French','Spanish','Punjabi'],item.translationLanguage)}${field('translationName','Translated item name','text',item.translationName)}${field('translationDescription','Translated description','textarea',item.translationDescription)}</div>`)}
        </div>
        <aside class="stack os-item-aside">
          ${panel('preview','Menu Preview',`<div id="itemLivePreview">${photo?`<img src="${esc(photo)}" alt="${esc(item.imageAlt||'')}">`:''}<h3>${esc(item.name||'New menu item')}</h3><p>${esc(item.description||'Add a description to preview it.')}</p><b>${item.price==null?'Price pending':money(item.price)}</b></div>`)}
          ${panel('pricing','Pricing',`<label class="field">Base price (USD)<input type="number" name="price" min="0" max="10000" step=".01" value="${item.price==null?'':item.price/100}" required></label>
            <h3>Variants / Portions</h3><div id="itemVariants">${(item.variants||[]).map(variant=>variantRow(variant.name,variant.price/100)).join('')}</div><button type="button" class="btn" data-add-variant>+ Add Variant</button>`)}
          ${panel('quick','Quick Actions',`<div class="os-quick-stack">${id?`<button type="button" class="btn" data-copy-item="${esc(id)}">Duplicate Item</button><button type="button" class="btn" data-copy-location="${esc(id)}">Copy to Other Location</button><button type="button" class="btn" data-item-stock="${esc(id)}">${state.unavailable.includes(id)?'Restore Availability':'Set as Out of Stock'}</button><button type="button" class="btn" data-item-history="${esc(id)}">View Item History</button>`:'<p class="muted">Save a draft to enable item actions.</p>'}</div>`)}
        </aside>
      </form></div>`;
  }
  // Show one section of the dish editor (its tab); the preview, price and quick actions stay beside it.
  function showItemSection(key) {
    const form = workspaceContent.querySelector('#catalogItem');
    if (!form || !itemSections.some(([id])=>id===key)) return;
    form.querySelectorAll(':scope > .stack:first-child > .os-edit-panel').forEach(panel=>{ panel.hidden = !(panel.id==='item-'+key || (key==='pricing'&&panel.id==='item-basic')); });
    form.querySelector('#item-pricing')?.classList.toggle('is-current',key==='pricing');
    workspaceContent.querySelectorAll('[data-item-section]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.itemSection===key)));
    const url = new URL(location.href); url.searchParams.set('section',key); history.replaceState(null,'',url.href);
  }
  function updateItemPreview() {
    const form = workspaceContent.querySelector('#catalogItem');
    if (!form) return;
    const item = catalogItems().find(item=>item.id===form.elements.id.value) || {};
    const photo = itemPreviewUrls[0] || imageOf(item), preview = form.querySelector('#itemLivePreview');
    preview.innerHTML = `${photo?`<img src="${esc(photo)}" alt="${esc(form.elements.imageAlt.value)}">`:''}<h3>${esc(form.elements.name.value||'New menu item')}</h3><p>${esc(form.elements.description.value||'Add a description to preview it.')}</p><b>${form.elements.price.value?money(Number(form.elements.price.value)*100):'Price pending'}</b>`;
  }
  function itemValues(form) {
    const fields = new FormData(form);
    const values = Object.fromEntries([...fields].filter(([name])=>!['photos','variantName','variantPrice'].includes(name)));
    const prices = fields.getAll('variantPrice');
    return {...values,id:values.id||'draft-'+Date.now(),price:Math.round(Number(values.price)*100),
      menus:fields.getAll('menus'),contains:fields.getAll('contains'),fulfillment:fields.getAll('fulfillment'),
      online:fields.has('online'),showOnSite:fields.has('showOnSite'),signature:fields.has('signature'),
      imageNames:fields.getAll('photos').map(file=>file.name).filter(Boolean),
      variants:fields.getAll('variantName').flatMap((name,i)=>name.trim()&&prices[i]!==''?[{name:name.trim(),price:Math.round(Number(prices[i])*100)}]:[])};
  }
  function saveMenuItem(item,publish=false) {
    const prior = state.catalog[item.id];
    const previous = prior?.revisions || [];
    state.catalog[item.id] = {...item,revisionStatus:publish?'published':'draft',revisions:[{action:publish?'Published to demo catalog':'Draft saved',when:new Date().toISOString()},...previous].slice(0,10)};
    delete state.prices[item.id];
    const url = new URL(itemHref(item.id),location.href);
    history.replaceState(null,'',url.href);
    save();
    render();
    workspaceTitle.focus({preventScroll:true});
    say(publish?'Published to the demo catalog.':'Menu item draft saved.');
  }
  itemDialog.addEventListener('submit',event=>{
    const form = event.target;
    if (form.method === 'dialog' || form.getAttribute('id') === 'reservationEditor') return;
    event.preventDefault();
    if (form.getAttribute('id') === 'confirmBulk') {
      const {action} = form.dataset;
      for (const id of new FormData(form).getAll('item')) {
        state.unavailable = state.unavailable.filter(item=>item!==id);
        if (action==='sold-out') state.unavailable.push(id);
      }
      say('Availability updated for ' + branchName() + '.');
      save();
      filterCatalog();
      renderOverview();
    }
    itemDialog.close();
  });

  function settingsPage() {
    head('Business settings');
    return `<p class="lead">Pause controls here are for the dashboard layout.</p>
      <section class="panel stack" style="margin-top:16px">
        <p><strong>${esc(branchName())}</strong><br>${branchId === 'richmond' ? '118-06 Atlantic Ave, South Richmond Hill, NY 11419' : 'Sample location · Queens'}</p>
        <label class="row"><input type="checkbox" data-pause="pickupPaused" ${state.pickupPaused ? 'checked' : ''}> Pause pickup in this preview</label>
        <label class="row"><input type="checkbox" data-pause="deliveryPaused" ${state.deliveryPaused ? 'checked' : ''}> Pause delivery in this preview</label>
        <p class="notice">${state.pickupPaused || state.deliveryPaused ? 'A preview pause is on.' : 'Pickup and delivery are open in this preview.'}</p>
      </section>`;
  }

  function kitchenPage() {
    head('Kitchen display');
    const work = stations();
    return `<p class="lead">Released tickets for ${esc(branchName())}. Review packing and readiness in the linked order.</p>
      <div class="stats">${['Tandoor','Curry','Wok','Appetizers','Packing'].map(station=>`<div class="stat"><strong>${work[station]||0}</strong><span>${station}</span></div>`).join('')}</div>
      <section class="panel"><h2>Released orders</h2><ul class="list">${activeOrders().filter(order=>order.raw.ticketReleased).map(order=>`<li><div><strong>${esc(order.id)}</strong> · ${esc(order.method)}<br><small>${esc(order.status)} · Promised ${esc(order.promise)}${order.timer?' · '+esc(order.timer):''}</small></div><a class="btn" href="${queueUrl('&order='+encodeURIComponent(order.id))}">Open ticket</a></li>`).join('')||'<li>No released tickets for this branch.</li>'}</ul></section>`;
  }
  function locationsPage() {
    head('Locations & service configuration');
    return `<div class="stack"><p class="lead">Royal India Palace is the brand. Choose a location to review its operational settings and local drafts.</p>
      <div class="event-grid">${Object.entries(scopes).map(([id,name])=>`<article class="panel stack"><h2>${name}</h2><span class="chip">${id==='richmond'?'Commerce pilot':'Sample location'}</span><p>${id==='richmond'?esc(branch.street):'Queens · review fixture'}</p><div><button class="btn ${id===branchId?'brass':''}" type="button" data-branch-select="${id}">${id===branchId?'Current location':'Switch to '+name}</button></div></article>`).join('')}</div>
      <section class="panel stack"><h2>${esc(branchName())} settings</h2><p>Brand defaults apply unless overridden locally in the review workspace.</p><div class="row"><a class="btn" href="${pageUrl('settings')}">Service modes</a><a class="btn" href="${pageUrl('website')}">Hours and branding</a></div></section></div>`;
  }
  function venuesPage() {
    head('Venue availability');
    return `<div class="stack"><p class="lead">Review event dates and prepare an inquiry for a venue. Live capacity and holds require venue scheduling.</p>
      ${branchId==='richmond'?`<div class="event-grid">${[['Galaxy Hall','galaxy1'],['Skylark Room','skylark1']].map(([name,photo])=>`<article class="panel stack"><img src="resimages/rip/${photo}.webp" alt="${name}" width="500" height="220"><h2>${name}</h2><a class="btn" href="${pageUrl('events')}">Prepare an inquiry</a></article>`).join('')}</div>`:'<p class="notice">No venues are listed for Astoria.</p>'}</div>`;
  }
  function availabilityPage(title, summary, records, action = '') {
    head(title);
    return `<div class="stack"><p class="lead">${esc(summary)}</p><section class="panel"><ul class="list">${records.map(([name,status,detail])=>`<li><span><strong>${esc(name)}</strong><br><small>${esc(detail)}</small></span><span class="chip">${esc(status)}</span></li>`).join('')}</ul></section>${action}</div>`;
  }
  const readinessViews = {
    'site-settings': () => availabilityPage('Pages, languages & domains','Review the customer website’s current configuration and supported publish surfaces.',[
      ['Storefront pages','Available','Homepage, dining menu, reservations, catering and events'],
      ['Primary language','English','Other languages require approved translations'],
      ['Domain configuration','Review only','Domain verification, TLS and rollout require deployment access']
    ], `<div><a class="btn" href="${pageUrl('website')}">Open website editor</a></div>`),
    app: () => availabilityPage('App readiness','Review the website and checkout surfaces that an app release would use.',[
      ['Public site','Available for review','Open the responsive restaurant website'],
      ['App store release','Pending','Signing, store ownership and deployment approval required'],
      ['Catalog and checkout','Demo only','App and website must share canonical order and ticket IDs']
    ], '<div><a class="btn" href="index.html">Preview customer site</a></div>'),
    loyalty: () => availabilityPage('Loyalty & gift cards','Review the customer entry points and planned ledger controls.',[
      ['Rewards','Public information','Open the rewards page to review guest copy'],
      ['Gift cards','Public information','Purchase and redemption depend on provider setup'],
      ['Balance ledger and QR redemption','Pending','Requires verified balances and atomic redemption']
    ], '<div class="row"><a class="btn" href="restaurant.html?view=rewards">View rewards</a><a class="btn" href="restaurant.html?view=gift-cards">View gift cards</a></div>'),
    team: () => availabilityPage('Team & permissions','Review role responsibilities before using this workspace with staff.',[
      ['Owner / branch manager','Design role','Scope changes, acceptance, availability and approvals'],
      ['Kitchen / packer','Design role','Station tickets, item checks and readiness'],
      ['Runner / dispatcher','Design role','Check-in, courier assignment and verified handoff'],
      ['Host / event staff','Design role','Requests, venue holds and quotes'],
      ['Staff invitations','Requires account service','Invitations and role grants require authentication']
    ]),
    integrations: () => availabilityPage('Integrations & health','Connection status for this review environment.',[
      ['Payment','Simulated','The demo provides approved, pending and declined outcomes'],
      ['Kitchen and ticket delivery','Demo session','Acceptance and readiness are reviewed in the order queue'],
      ['Notifications','Preview','Customer and staff events are available inside an order'],
      ['Courier and reservations','Disconnected','Live providers require approved credentials and sandbox evidence']
    ], `<div><a class="btn" href="${pageUrl('finance')}">Review demo transactions</a></div>`),
    agents: () => availabilityPage('Agents & automation','Review the available assistant capability and the boundary for external tasks.',[
      ['Restaurant Assistant','Guided demo','Suggests changes and requires confirmation before saving a local draft'],
      ['External agents','Disabled','Verified identity, task permissions and approval are required'],
      ['Scheduled tasks','Disabled','No external execution is connected to this workspace']
    ]),
    platform: () => availabilityPage('Platform administration','Platform access is a separate administrative scope.',[
      ['Tenant access','Restricted','Owner preview is scoped to the restaurant group'],
      ['Entitlements and support elevation','Requires platform account','Production access requires authenticated roles and an audited support grant']
    ]),
    help: () => availabilityPage('Help & support','Find the demo walkthrough and restaurant setup.',[
      ['Order controls','Demo walkthrough','Test a guest payment, kitchen update, curbside arrival or order exception'],
      ['Catalog & website','Owner workspace','Save drafts and preview changes for the selected location']
    ], `<div class="row"><a class="btn" href="work/restaurant-ordering-mockups.html?view=flow">Review order flow</a><a class="btn" href="${pageUrl('setup')}">Open setup</a></div>`)
  };

  const views = {
    reservations:reservationsPage, menu:menuPage, settings:settingsPage, setup:setupPage, kitchen:kitchenPage,
    locations:locationsPage, venues:venuesPage, ...readinessViews
  };

  const trayButtons = [document.querySelector('#openNav'), document.querySelector('#mobileMore')];
  const mobile = matchMedia('(max-width:920px)');
  const alertsCount = document.querySelector('#alertsCount');
  const acceptButton = document.querySelector('#acceptingBtn');
  const setTray = open => {
    sidebar.classList.toggle('open', open);
    trayButtons.forEach(button => button.setAttribute('aria-expanded', String(open)));
    if (mobile.matches) {
      document.querySelector('.od-main').inert = open;
      assistantBar.inert = open;
    } else {
      document.querySelector('.od-main').inert = false;
      assistantBar.inert = false;
    }
    if (open) sidebar.querySelector('a').focus();
  };
  trayButtons.forEach(button => button.addEventListener('click', () => setTray(!sidebar.classList.contains('open'))));
  document.querySelector('#closeNav').addEventListener('click', () => {
    setTray(false);
    trayButtons[0].focus();
  });
  mobile.addEventListener('change', () => setTray(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && sidebar.classList.contains('open')) {
      setTray(false);
      trayButtons[0].focus();
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (mobile.matches) openSearch('');
      else document.querySelector('#ownerSearchInput').focus();
    }
  });
  // Which area, and which of its pages, the address shows: the page must match, and the more of its view
  // settings match as well, the better (Exceptions is the order board with status=attention).
  const PLACE_KEYS = ['queue','status','view','setting','availability'];
  function areaPlace() {
    const params = paramsNow(), id = page();
    let best = null;
    navAreas.forEach(([,,links],area) => links.forEach(([,href],index) => {
      const target = new URL(href, location.href);
      if ((target.searchParams.get('panel') === 'orders' ? 'orders' : target.searchParams.get('page')) !== id) return;
      const score = PLACE_KEYS.filter(key => (params.get(key)||'') === (target.searchParams.get(key)||'')).length;
      if (!best || score > best.score) best = { area, index, score };
    }));
    return best;
  }
  function highlightModule() {
    const params = paramsNow();
    const id = page();
    const place = navAreas.length ? areaPlace() : null;
    // The open area shows its pages; the page you are on is marked. A one-page area marks its own link.
    nav.querySelectorAll('.od-area').forEach((block, area) => {
      const here = place?.area === area, head = block.querySelector('a[data-area]');
      block.classList.toggle('is-open', here);
      block.querySelectorAll('a[data-area-page]').forEach((link, index) => {
        if (here && index === place.index) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
      });
      if (here && !block.querySelector('a[data-area-page]')) head.setAttribute('aria-current','page'); else head.removeAttribute('aria-current');
    });
    const links = [...nav.querySelectorAll('a:not([data-area]):not([data-area-page])'), ...document.querySelectorAll('.od-mobile-nav a')];
    for (const link of links) {
      const target = new URL(link.href);
      const orders = target.searchParams.get('panel') === 'orders';
      const sectionMatch = ['view','setting','station','availability'].every(key => (params.get(key)||'') === (target.searchParams.get(key)||''));
      const selected = orders ? id === 'orders' &&
        (link.closest('.od-mobile-nav') || ['status','queue'].every(key => (params.get(key) || '') === (target.searchParams.get(key) || '')))
        : target.searchParams.get('page') === id && sectionMatch;
      if (selected) {
        link.setAttribute('aria-current','page');
        const parent = link.closest('details');
        if (parent) parent.open = true;
      } else link.removeAttribute('aria-current');
    }
  }

  function renderOverview() {
    const show = page() === 'overview';
    if (allowedPage(page())) {
      main.hidden = !show;
      if (show) main.innerHTML = overview();
    }
    const count = actionsNeeded().length;
    alertsCount.textContent = count;
    alertsCount.hidden = !count;
    alertsBtn.setAttribute('aria-label', `Notifications (${count})`);
    const paused = isPaused();
    acceptButton.firstElementChild.toggleAttribute('data-paused', paused);
    acceptButton.querySelector('strong').textContent = paused ? 'Ordering paused' : 'Accepting Orders';
    acceptButton.setAttribute('aria-label', paused ? 'Ordering paused' : 'Accepting orders');
  }

  function renderWorkspace() {
    for (const url of itemPreviewUrls) URL.revokeObjectURL(url);
    itemPreviewUrls = [];
    const id = page();
    queueSection.hidden = !['orders','kitchen'].includes(id);
    workspace.hidden = ['overview','orders','kitchen'].includes(id);
    workspace.classList.toggle('os-clean',['menu','reservations'].includes(id)||suite.has(id));
    if (!suite.has(id)) suite.leave();
    if (id === 'overview') document.title = (roleId === 'owner' ? 'Owner dashboard' : role.subtitle) + ' · Royal India Palace';
    if (id === 'orders' || id === 'kitchen') {
      const params = paramsNow();
      document.querySelector('#orderWorkspaceTitle').textContent = id === 'kitchen' ? 'Kitchen Display' : params.get('status') === 'attention' ? 'Issues & Refunds'
        : {curbside:'Pickup & Curbside',delivery:'Delivery',scheduled:'Scheduled Orders',pickup:'Pickup & Curbside'}[params.get('queue')] || 'Live Orders';
    }
    if (!workspace.hidden) {
      document.querySelector('#workspaceScope').textContent = branchName() + ' · Demo';
      workspaceContent.innerHTML = suite.has(id) ? suite.render(id) : views[id]();
      if (id === 'menu') filterCatalog();
    }
    highlightModule();
    updateAssistantBar();
  }

  function renderDenied() {
    renderOverview();
    queueSection.hidden = true;
    workspace.hidden = true;
    suite.leave();
    main.hidden = false;
    main.innerHTML = `<section class="od-denied" aria-labelledby="deniedTitle">${overviewUI.icon('warning')}
      <h1 id="deniedTitle" tabindex="-1">This area isn’t part of your workspace</h1>
      <p>You’re signed in as <strong>${esc(role.label)}</strong>. Ask the owner to change your access in Team &amp; Permissions if you need it.</p>
      <a class="btn brass" href="${esc(role.home)}">Go to ${esc(role.homeLabel)}</a></section>`;
    document.title = 'No access · Royal India Palace';
    highlightModule();
  }

  function render() {
    if (!allowedPage(page())) return renderDenied();
    renderOverview();
    renderWorkspace();
  }

  const close = label => `<form method="dialog"><button class="btn" type="submit">${label || 'Close'}</button></form>`;
  function showModal(dialog) { if (!dialog.open) dialog.showModal(); }
  function openAlerts() {
    alertsDialog.innerHTML = `<div class="section-head"><h2 id="alertsTitle">Notifications</h2>${close()}</div>
      <ul class="notification-list">${notificationItems(actionsNeeded())}</ul>${!actionsNeeded().length?'<p class="muted">You’re all caught up.</p>':''}`;
    showModal(alertsDialog);
  }
  alertsBtn.addEventListener('click', openAlerts);

  let pendingQueue = ['orders','kitchen'].includes(page()) ? paramsNow() : null;
  let queueReady = false;
  function revealQueue(params, focus = true) {
    if (!queueReady) { pendingQueue = params; return; }
    queueFrame.contentWindow.postMessage({
      type:'palace-open-queue', status:params.get('status'), queue:params.get('page') === 'kitchen' ? 'kds' : params.get('queue'), station:params.get('station'), order:params.get('order'), branch:branchId
    }, queueOrigin);
    if (focus) document.querySelector('#orderWorkspaceTitle').focus();
  }

  function changeBranch(id) {
    if (!Object.hasOwn(scopes,id) || id === branchId) return;
    save();
    branchId = id;
    scopePicker.value = id;
    document.querySelector('#scopeBranch').textContent = scopes[id];
    try { localStorage.setItem(KEY + '-location', id); } catch { /* Scope applies until reload. */ }
    state = load();
    orders = orderRows(orderSession);
    proposal = null;
    promptText = '';
    catalogScope = 'all';
    catalogPage = 1;
    dishOpen = '';
    reservationSelection = '';
    reservationsFilter = resDefaults();
    floorSelection = [];
    const url = new URL(location.href);
    url.searchParams.delete('order');
    history.replaceState(null,'',url.href);
    render();
    if (['orders','kitchen'].includes(page())) revealQueue(paramsNow(),false);
    say('Location changed to ' + branchName() + '.');
  }
  scopePicker.addEventListener('change', () => changeBranch(scopePicker.value));

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.target || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const ordersLink = url.searchParams.get('panel') === 'orders' || url.searchParams.get('page') === 'orders';
    const module = url.searchParams.get('page');
    if (!ordersLink && module !== 'overview' && !Object.hasOwn(views,module) && !suite.has(module)) return;
    event.preventDefault();
    [alertsDialog, searchDialog, assistantDialog, itemDialog,document.querySelector('#suiteDialog')].forEach(dialog=>{ if(dialog.open) dialog.close(); });
    setTray(false);
    document.querySelector('.od-account').open = false;
    if (url.href !== location.href) history.pushState(null,'',url.href);
    pendingQueue = null;
    render();
    window.scrollTo(0,0);
    if (ordersLink || module === 'kitchen') revealQueue(url.searchParams);
    else if (!allowedPage(page())) document.querySelector('#deniedTitle')?.focus({preventScroll:true});
    else if (module === 'overview') document.querySelector('#main').focus({preventScroll:true});
    else if (module === 'menu' && url.searchParams.has('section')) {
      const section = url.searchParams.get('section');
      if (itemSections.some(([key])=>key===section)) showItemSection(section);
      workspaceTitle.focus({preventScroll:true});
    }
    else {
      workspaceTitle.focus({preventScroll:true});
      if (module === 'reservations' && url.searchParams.has('new')) openReservation('request');
    }
  });

  window.addEventListener('popstate', () => {
    pendingQueue = null;
    render();
    if (['orders','kitchen'].includes(page())) revealQueue(paramsNow(),false);
  });
  window.addEventListener('message', event => {
    if (event.source !== queueFrame.contentWindow || (!localFile && event.origin !== location.origin)) return;
    const message = event.data;
    if (message?.type === 'palace-queue-height' && Number.isFinite(message.height) && message.height > 0) {
      queueFrame.height = Math.min(30000,message.height);
    } else if (message?.type === 'palace-queue-focus' && !queueSection.hidden) {
      queueSection.scrollIntoView({block:'start'});
    } else if (message?.type === 'palace-owner-route' && message.page === 'kitchen') {
      const url = new URL(pageUrl('kitchen'),location.href);
      if (typeof message.order === 'string' && orders.some(item=>item.id===message.order)) url.searchParams.set('order',message.order);
      if (url.href!==location.href) history.pushState(null,'',url.href);
      render();
      window.scrollTo(0,0);
      revealQueue(url.searchParams);
    } else if (message?.type === 'palace-voice-done' && typeof message.reply === 'string') {
      const reply = message.reply.slice(0, 240);
      if (message.from === 'assistant') { showReply(reply); window.StaffVoice?.speak(reply.replace(' Say undo if that was wrong.', '')); }
      aiLog(String(message.heard || ''), reply, message.ok ? 'Order step · staff can say undo' : 'Answered · no change made', message.from === 'board' ? 'voice-kitchen' : 'order-status');
    } else if (message?.type === 'palace-queue-updated') {
      const firstLoad = !orderSession?.orders.length;
      orderSession = window.RestaurantReview?.readOwnerSession()?.checkout;
      orders = orderRows(orderSession);
      renderOverview();
      if (firstLoad && orders.length && ['finance','customers'].includes(page())) renderWorkspace();
    }
  });

  queueFrame.addEventListener('load', () => {
    queueReady = true;
    try {
      const firstLoad = !orderSession?.orders.length;
      orderSession = window.RestaurantReview?.readOwnerSession()?.checkout;
      orders = orderRows(orderSession);
      renderOverview();
      if (firstLoad && orders.length && ['finance','customers'].includes(page())) renderWorkspace();
    } catch { /* The queue still opens independently. */ }
    if (pendingQueue) {
      revealQueue(pendingQueue,false);
      pendingQueue = null;
    }
  });

  // Ask AI bar: type or speak. The microphone (staff-voice.js) fills the box with what it heard and sends it.
  assistantBar.innerHTML = `<button class="od-assistant-open" type="button" data-ask>${overviewUI.icon('spark')}<span><b>Ask AI</b></span></button>
    <form id="assistantBarForm" class="od-assistant-prompt"><label class="sr-only" for="assistantBarInput">Ask the assistant</label><input type="text" id="assistantBarInput" name="prompt" maxlength="400" placeholder="Ask me to help with your restaurant…"></form>
    ${window.StaffVoice?.supported ? `<button class="od-assistant-mic" type="button" id="assistantMic" aria-pressed="false" aria-label="Speak to the assistant" title="Speak instead of typing">${overviewUI.icon('mic')}</button>` : ''}
    <button class="od-assistant-send" type="submit" form="assistantBarForm" aria-label="Send assistant request">${overviewUI.icon('send')}</button>`;
  // What the board did with a spoken or typed order step; sits above the Ask AI bar (or the phone tab bar).
  const replyToast = Object.assign(document.createElement('p'), { className:'od-voice-toast', id:'assistantToast', hidden:true });
  replyToast.setAttribute('role','status');
  document.body.append(replyToast);
  if (roleId === 'superadmin') { assistantBar.hidden = true; document.documentElement.classList.add('od-no-dock'); }
  function updateAssistantBar() {
    const id = page();
    const queue = paramsNow().get('queue');
    const type = paramsNow().get('status')==='attention'?'exceptions':id==='orders'&&queue?queue:id;
    const prompts = {
      orders:['Say or type “accept 226”, “228 ready”, or ask about orders…','Show orders needing attention','Check order status'],
      kitchen:['Say or type “228 ready”, “start 229”, “butter chicken done”…','Show kitchen workload','Check preparation times'],
      menu:[itemEditorOpen()?'Ask about menu items, modifiers or pricing…':'Ask anything about your menu…','Suggest new menu items','Increase all biryani prices by $1'],
      reservations:['Ask about reservations, seating, or tables…','Show today’s reservations','Check table availability'],
      curbside:['Ask about pickup, curbside, or handoff…','Show curbside orders','Check arrived guests'],
      delivery:['Ask about a delivery, driver, or ETA…','Show delivery orders','Check courier status'],
      exceptions:['Ask about refunds or exceptions…','Show orders needing attention','Check payment status'],
      website:['Ask about website design or publishing…','Open website builder','Draft website content'],
      branding:['Ask about branding, colors or theme setup…','Open Theme & Branding','Review website colors'],
      'site-settings':['Ask about pages, SEO, domains or languages…','Review SEO settings','Open website pages'],
      events:['Ask about catering, bookings or menus…','Check event availability','Create catering draft'],
      customers:['Ask about customers, loyalty or segments…','Open customer management','Review customer segments'],
      loyalty:['Ask about rewards, tiers or points…','Open loyalty program','Review membership tiers'],
      gifts:['Ask about gift cards, meal plans or subscriptions…','Open gift cards and meal plans','Review subscription plans'],
      reviews:['Ask about reviews, complaints or responses…','Open reviews inbox','Review complaint cases'],
      offers:['Ask about offers, coupons or promotions…','Create a weekend offer','Review offer performance'],
      marketing:['Ask about campaigns, audience or performance…','Draft a campaign','Open campaign reports'],
      social:['Ask about social posts or content ideas…','Open social media calendar','Draft a social campaign'],
      reports:['Ask about sales, orders or customer trends…','Open reports','Check sales trends'],
      finance:['Ask about settlement, refunds or reconciliation…','Check payment status','Open reconciliation']
    }[type];
    const input = assistantBar.querySelector('#assistantBarInput');
    if (!input) return;
    input.placeholder = prompts?.[0] || 'Ask me to help with your restaurant…';
  }
  /* Order steps said or typed in the bar ("accept 226", "228 ready", "butter chicken done", "undo") go to the order
     board, which takes the same step as its buttons and answers; the answer shows above the bar and is spoken. */
  const ORDER_STEP = /\b(accept|approve|reject|decline|start|begin|fire|prepared|cooked|done|finished|ready|packed|acknowledge|arrived|collected|picked up|handed|dispatch(ed)?|courier|out for delivery|delivered)\b/;
  const SPOKEN_NUMBER = /\b\d{2,6}\b|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/;
  const isOrderStep = raw => { const text = raw.replace(/['’]/g, ''); return !/\b(reservation|booking|table|event|catering|offer|campaign|menu item|price|hours|website)\b/.test(text) &&
    (/^(undo|undo that|go back)$/.test(text) || ((ORDER_STEP.test(text) || /\b(status of|where is|wheres|how long)\b/.test(text)) && (SPOKEN_NUMBER.test(text) || (['kitchen','orders'].includes(page()) && /\b(done|prepared|cooked|finished)\b/.test(text)))) ||
     (['kitchen','orders'].includes(page()) && /\b(whats next|how many tickets|whats pending)\b/.test(text))); };
  let toastTimer = 0;
  function showReply(text) {
    replyToast.textContent = text;
    replyToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { replyToast.hidden = true; }, 7000);
  }
  function sendOrderStep(request) {
    if (!queueReady) { showReply('The order board is still loading. Try again in a moment.'); return; }
    queueFrame.contentWindow.postMessage({ type:'palace-voice', text:request }, queueOrigin);
  }
  // Tap the microphone, speak, and what was heard is sent like typed text. Tap again to stop early.
  function listenInto(input, form, mic) {
    const voice = window.StaffVoice;
    if (voice.listening) { voice.stop(); return; }
    const before = input.placeholder;
    voice.listen({
      onHeard: words => { input.value = words.slice(0, 400); },
      onState: status => {
        const on = status === 'listening';
        mic.setAttribute('aria-pressed', String(on));
        mic.classList.toggle('is-on', on);
        if (on) { input.value = ''; input.placeholder = 'Listening… say “228 ready” or ask anything'; return; }
        input.placeholder = before;
        if (status === 'blocked') showReply('The microphone is blocked. Allow it in the browser’s address bar, then try again.');
        else if (status === 'missed') showReply('I didn’t hear anything. Tap the microphone and try again.');
        else if (input.value.trim()) form.requestSubmit();
      }
    });
  }
  assistantBar.addEventListener('click', event => {
    const mic = event.target.closest('#assistantMic');
    if (!mic) return;
    event.stopImmediatePropagation();
    listenInto(assistantBar.querySelector('#assistantBarInput'), assistantBar.querySelector('#assistantBarForm'), mic);
  }, true);
  assistantDialog.addEventListener('click', event => {
    const mic = event.target.closest('#assistantDialogMic');
    if (!mic) return;
    event.stopImmediatePropagation();
    listenInto(assistantDialog.querySelector('#assistantPrompt'), assistantDialog.querySelector('#assistantForm'), mic);
  }, true);
  document.querySelector('#assistantBtn').addEventListener('click', () => openAssistant(''));
  document.querySelector('#mobileAsk')?.addEventListener('click', () => openAssistant(''));
  function openAssistant(prompt, focus = '#assistantPrompt') {
    if (prompt) { promptText = prompt; proposal = null; }
    assistantDialog.innerHTML = `<div class="section-head"><span class="chip">${esc(branchName())} · Guided preview</span>${close()}</div>${assistantPanel()}`;
    showModal(assistantDialog);
    assistantDialog.querySelector(focus)?.focus();
  }
  assistantBar.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.type !== 'button') return;
    if (button.dataset.startPrompt && runCommand(button.dataset.startPrompt)) return;
    if (role.assistant) openAssistant(button.dataset.startPrompt); else document.querySelector('#assistantBarInput')?.focus();
  });
  assistantBar.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.querySelector('#assistantBarInput');
    const request = input.value.trim();
    if (request && runCommand(request)) { input.value = ''; return; }
    if (request && !role.assistant) {
      // Staff workspaces: the assistant finds pages and does the controls this role has. Say so, and show where it can go.
      promptText = request; input.value = '';
      proposal = { message: `I can’t do that from the ${role.title} workspace. I can open any of these for you:`, rows: navTargets().map(item => item.label) };
      openAssistant('', '#assistantResult');
      return;
    }
    if (request) {
      promptText = request;
      proposal = suggest(request);
      input.value = '';
    }
    openAssistant('', request ? '#assistantResult' : '#assistantPrompt');
  });
  assistantDialog.addEventListener('submit', event => {
    if (event.target.id !== 'assistantForm') return;
    event.preventDefault();
    promptText = new FormData(event.target).get('prompt').trim();
    if (runCommand(promptText)) return;
    proposal = suggest(promptText);
    openAssistant('', '#assistantResult');
  });
  assistantDialog.addEventListener('click', event => {
    const example = event.target.closest('[data-prompt]');
    if (example) {
      const input = assistantDialog.querySelector('#assistantPrompt');
      input.value = example.dataset.prompt;
      input.focus();
      return;
    }
    if (event.target.closest('[data-apply-proposal]') && proposal?.kind) {
      aiLog(promptText || proposal.message, proposal.kind === 'draft' ? 'Saved a draft' : 'Applied a change to the preview', 'Approved by ' + role.person, proposal.kind);
      // An event draft becomes a request in Event requests (PalaceEvents), handed to whoever runs that service.
      if (proposal.kind === 'draft' && proposal.draft.kind === 'events' && window.PalaceEvents) {
        const made = window.PalaceEvents.add({ service: proposal.draft.type === 'Catering' ? 'catering' : 'banquet', title: proposal.draft.title, message: proposal.draft.notes, source: 'Ask AI', guest: { name: 'Guest to be added' } });
        window.PalaceEvents.update(made.id, {}, { by: role.person, text: 'Started from Ask AI. ' + proposal.draft.notes, guest: false });
        proposal.page = 'events'; proposal.request = made.id;
      } else if (proposal.kind === 'draft') state.drafts.push(proposal.draft);
      if (proposal.kind === 'prices') proposal.prices.forEach(item => { state.prices[item.id] = item.after; });
      if (proposal.kind === 'tomorrow') {
        const {date,opens,closes} = proposal;
        state.tomorrowHours = {date,opens,closes};
      }
      proposal = proposal.request ? {page:'events',message:`Saved as ${proposal.request} in Event requests. Add the guest and the date, then send a quote.`} : {page:proposal.page,message:'Saved in this location’s review workspace.'};
      save();
      render();
      openAssistant('', '#assistantResult');
      say('Preview change saved.');
    }
    if (event.target.closest('[data-dismiss-proposal]')) {
      proposal = null;
      openAssistant();
    }
  });
  function openOrdering() {
    orderingDialog.innerHTML = `<div class="section-head"><h2 id="orderingTitle">${state.orderPause?'Resume':'Pause'} ordering</h2>${close('Cancel')}</div>
      <p>Change ordering status for <strong>${esc(branchName())}</strong> in this demo. Existing orders keep their current state.</p><div class="row" style="margin-top:12px"><button class="btn brass" type="button" data-confirm-ordering>${state.orderPause?'Resume ordering':'Pause ordering'}</button></div>`;
    showModal(orderingDialog);
  }
  acceptButton.addEventListener('click',openOrdering);
  orderingDialog.addEventListener('click', event => {
    if (!event.target.closest('[data-confirm-ordering]')) return;
    state.orderPause = !state.orderPause;
    save();
    orderingDialog.close();
    renderOverview();
    say(state.orderPause ? 'Ordering paused in this demo.' : 'Ordering resumed in this demo.');
  });
  function openSearch(query) {
    const records = [
      ...orders.map(order=>({label:order.id+' · '+order.guest,detail:order.status,href:queueUrl('&order='+encodeURIComponent(order.id)),icon:'cart'})),
      ...catalogItems().map(item=>({label:item.name,detail:'Menu item',href:pageUrl('menu')+'&q='+encodeURIComponent(item.name),icon:'food'})),
      ...allReservations().map(item=>({label:item.name,detail:item.id+' · Reservation',href:pageUrl('reservations'),icon:'calendar'})),
      ...pages.map(([id,label])=>({label,detail:'Workspace',href:pageUrl(id),icon:'next'}))
    ];
    const text = query.toLowerCase().trim();
    const results = text ? records.filter(item=>allowedHref(item.href)&&(item.label+' '+item.detail).toLowerCase().includes(text)).slice(0, 12) : [];
    searchDialog.innerHTML = `<div class="section-head"><h2 id="searchTitle">Search ${esc(branchName())}</h2>${close()}</div>
      <form id="drawerSearch" class="row"><label class="field">Search workspace<input type="search" name="query" value="${esc(query)}" required></label><button class="btn" type="submit">Search</button></form>
      ${results.length ? `<ul class="notification-list">${notificationItems(results)}</ul>` : `<p class="muted" style="margin-top:10px">${text?'No records match your search.':'Search orders, reservations, menu items or a workspace.'}</p>`}`;
    showModal(searchDialog);
    searchDialog.querySelector('input').focus();
  }
  document.querySelector('#mobileSearch').addEventListener('click',()=>openSearch(''));
  for (const root of [document.querySelector('#ownerSearch'),searchDialog]) root.addEventListener('submit',event=>{
    if (event.target.method === 'dialog') return;
    event.preventDefault();
    openSearch(new FormData(event.target).get('query'));
  });

  dashboard.addEventListener('invalid', event => {
    const panel = event.target.closest?.('#catalogItem .os-edit-panel[hidden]');
    if (panel) showItemSection(panel.id.slice(5));
  }, true);
  dashboard.addEventListener('toggle', event => { if (event.target.id === 'odInsights') insightsOpen = event.target.open; }, true);
  dashboard.addEventListener('click', event => {
    if (event.target.closest('[data-open-alerts]')) {
      openAlerts();
      return;
    }
    const branchButton = event.target.closest('[data-branch-select]');
    if (branchButton) { changeBranch(branchButton.dataset.branchSelect); scopePicker.focus(); return; }
    if (event.target.closest('[data-ordering]')) { openOrdering(); return; }
    const previewSize = event.target.closest('#websitePreviewSize');
    if (previewSize) {
      const preview = workspaceContent.querySelector('.od-website-preview');
      if (preview) {
        const narrow = preview.classList.toggle('narrow');
        previewSize.setAttribute('aria-pressed',String(narrow));
        previewSize.textContent = narrow ? 'Desktop preview' : 'Mobile preview';
      }
      return;
    }
    const restore = event.target.closest('[data-restore-site]');
    if (restore) {
      const version = state.websiteVersions[Number(restore.dataset.restoreSite)];
      if (version) {
        const current = {website:state.website,opens:state.hoursOpen,closes:state.hoursClose,at:new Date().toISOString()};
        state.websiteVersions = [current,...state.websiteVersions].slice(0,8);
        state.website = version.website;
        state.hoursOpen = version.opens;
        state.hoursClose = version.closes;
        save();
        render();
        workspaceTitle.focus();
        say('Draft version restored.');
      }
      return;
    }
    const reservationControl = event.target.closest('button');
    if (reservationControl && page()==='reservations') {
      const d = reservationControl.dataset;
      if (d.resView) {
        reservationView = d.resView;
        reservationPage = 1;
        reservationSelection = '';
        history.replaceState(null,'',pageUrl('reservations'));
        renderWorkspace();
        return;
      }
      if (d.resPage) { reservationPage=Number(d.resPage); renderWorkspace(); return; }
      if (d.selectRes) {
        reservationSelection=d.selectRes;
        reservationTab='Details';
        renderWorkspace();
        if (matchMedia('(max-width:760px)').matches) workspaceContent.querySelector('.os-res-record')?.scrollIntoView();
        return;
      }
      if (Object.hasOwn(d,'closeRes')) { reservationSelection='closed'; renderWorkspace(); return; }
      if (d.resDetail) { reservationTab=d.resDetail; renderWorkspace(); return; }
      if (d.newRes) { openReservation(d.newRes); return; }
      if (d.editRes) { openReservation('edit',d.editRes); return; }
      if (d.moveRes) { openReservation('move',d.moveRes); return; }
      if (d.resStatus) {
        const record = allReservations().find(record=>record.id===reservationSelection);
        if (!record) return;
        itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Confirm ${esc(d.resStatus)}</h2>${close('Back')}</div><p>Update reservation ${esc(record.id)} for ${esc(record.name)}.</p><button class="btn brass" type="button" id="confirmReservationStatus">Confirm</button>`;
        showModal(itemDialog);
        itemDialog.querySelector('#confirmReservationStatus').addEventListener('click',()=>{
          updateReservationStatus(record,d.resStatus);
          itemDialog.close();
          render();
        },{once:true});
        return;
      }
      if (Object.hasOwn(d,'resBulk')) {
        const records = [...workspaceContent.querySelectorAll('[name=booking]:checked')].map(input=>allReservations().find(record=>record.id===input.value));
        if (!records.length) { say('Select at least one reservation.'); return; }
        itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Confirm selected requests</h2>${close('Cancel')}</div><p>Review ${records.length} reservation records for ${esc(branchName())}.</p><button class="btn brass" type="button" id="confirmReservationBulk">Apply</button>`;
        showModal(itemDialog);
        itemDialog.querySelector('#confirmReservationBulk').addEventListener('click',()=>{
          const changed = records.filter(record=>statusFor(record)==='Callback needed'&&updateReservationStatus(record,'Confirmed')).length;
          itemDialog.close();
          render();
          say(changed+' requests confirmed.');
        },{once:true});
        return;
      }
      if (d.floorTable) {
        floorSelection = floorSelection.includes(d.floorTable) ? floorSelection.filter(id=>id!==d.floorTable) : [...floorSelection.slice(-1),d.floorTable];
        renderWorkspace();
        workspaceContent.querySelector(`[data-floor-table="${d.floorTable}"]`)?.focus({preventScroll:true});
        return;
      }
      if (d.floorAction) {
        if (d.floorAction==='print') { window.print(); return; }
        const selected = [...floorSelection];
        if (!selected.length) { say('Select a table first.'); return; }
        if (d.floorAction==='block') {
          const blocked = state.blockedTables[reservationDate] || [];
          if (selected.some(id=>occupancy(id)&&!blocked.includes(id))) { say('Occupied or reserved tables cannot be blocked.'); return; }
          state.blockedTables[reservationDate] = [...blocked.filter(id=>!selected.includes(id)),...selected.filter(id=>!blocked.includes(id))];
        } else if (d.floorAction==='merge') {
          if (selected.length!==2 || selected.some(id=>occupancy(id)||(state.blockedTables[reservationDate]||[]).includes(id)||state.mergedTables.some(group=>group.includes(id)))) {
            say('Select two available, unmerged tables.'); return;
          }
          state.mergedTables.push(selected);
        } else {
          const groups = state.mergedTables.filter(group=>group.some(id=>selected.includes(id)));
          if (groups.some(group=>group.some(id=>occupancy(id)))) { say('A table group in use cannot be split.'); return; }
          state.mergedTables = state.mergedTables.filter(group=>!groups.includes(group));
        }
        save();
        renderWorkspace();
        say('Floor plan updated for '+branchName()+'.');
        return;
      }
    }
    const catalogControl = event.target.closest('button');
    if (catalogControl && page()==='menu') {
      const d = catalogControl.dataset;
      if (d.dishOpen) { dishOpen = dishOpen===d.dishOpen ? '' : d.dishOpen; showCatalogAside(true); return; }
      if (Object.hasOwn(d,'dishClose')) {
        const id = dishOpen; dishOpen = ''; showCatalogAside();
        workspaceContent.querySelector(`[data-dish-open="${CSS.escape(id)}"]`)?.focus();
        return;
      }
      if (Object.hasOwn(d,'catalogTab')) {
        catalogScope = d.catalogTab;
        catalogPage = 1;
        workspaceContent.querySelectorAll('[data-catalog-tab]').forEach(node=>node.setAttribute('aria-pressed',String(node===catalogControl)));
        filterCatalog();
        return;
      }
      if (d.catalogPage) {
        catalogPage = Number(d.catalogPage);
        filterCatalog();
        return;
      }
      if (d.catalogGroup) {
        const name = d.catalogGroup==='category'?'catalogCategory':'catalogMenu';
        workspaceContent.querySelector(`[name="${name}"]`).value = d.groupId;
        catalogPage = 1;
        filterCatalog();
        return;
      }
      if (Object.hasOwn(d,'cuisinePick')) {
        workspaceContent.querySelector('[name=catalogCuisine]').value = d.cuisinePick;
        catalogPage = 1;
        filterCatalog();
        return;
      }
      if (d.itemSection) { showItemSection(d.itemSection); return; }
      if (Object.hasOwn(d,'addVariant')) {
        workspaceContent.querySelector('#itemVariants').insertAdjacentHTML('beforeend',variantRow());
        workspaceContent.querySelector('.os-variant-row:last-child input').focus();
        return;
      }
      if (Object.hasOwn(d,'removeVariant')) { catalogControl.closest('.os-variant-row').remove(); return; }
      if (Object.hasOwn(d,'itemPreview')) {
        updateItemPreview();
        itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Menu Preview</h2>${close()}</div><div class="os-live-preview">${workspaceContent.querySelector('#itemLivePreview').innerHTML}</div>`;
        showModal(itemDialog);
        return;
      }
      const clone = (item, name=item.name) => ({...item,id:'draft-'+Date.now(),name,revisionStatus:'draft',revisions:[]});
      if (d.copyItem) {
        const item = catalogItems().find(item=>item.id===d.copyItem);
        if (!item) return;
        const copy = clone(item,item.name+' (copy)');
        state.catalog[copy.id] = copy;
        save();
        openMenuItem(copy.id);
        return;
      }
      if (d.copyLocation) {
        const item = catalogItems().find(item=>item.id===d.copyLocation);
        if (!item) return;
        const destination = Object.keys(scopes).find(id=>id!==branchId);
        itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Copy to ${esc(scopes[destination])}</h2>${close('Cancel')}</div><p>Copy ${esc(item.name)} as a local draft.</p><button type="button" class="btn brass" id="confirmCatalogCopy">Copy Draft</button>`;
        showModal(itemDialog);
        itemDialog.querySelector('#confirmCatalogCopy').addEventListener('click',()=>{
          try {
            const key = window.RestaurantReview.ownerLocationKey(destination);
            const target = JSON.parse(localStorage.getItem(key)||'{}') || {};
            const copy = {...clone(item),location:destination};
            target.catalog = {...target.catalog,[copy.id]:copy};
            localStorage.setItem(key,JSON.stringify(target));
            itemDialog.close();
            say('Draft copied to '+scopes[destination]+'.');
          } catch { say('Could not save the draft for that location.'); }
        },{once:true});
        return;
      }
      if (d.itemStock) {
        const off = state.unavailable.includes(d.itemStock);
        state.unavailable = off ? state.unavailable.filter(id=>id!==d.itemStock) : [...state.unavailable,d.itemStock];
        save();
        catalogControl.textContent = off?'Set as Out of Stock':'Restore Availability';
        say(off?'Availability restored.':'Item marked sold out.');
        return;
      }
      if (d.itemHistory) {
        const history = state.catalog[d.itemHistory]?.revisions || [];
        itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Item History</h2>${close()}</div><ul class="list">${history.map(entry=>`<li>${esc(entry.action)} <time>${esc(entry.when)}</time></li>`).join('')||'<li>No local changes yet.</li>'}</ul>`;
        showModal(itemDialog);
        return;
      }
      if (Object.hasOwn(d,'exportMenu')) {
        const cell = value => '"'+String(value).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
        const records = [['ID','Name','Cuisine','Category','Price'],...catalogItems().map(item=>[item.id,item.name,cuisineLabel(item.cuisine),categoryLabel(item.category),item.price==null?'':item.price/100])];
        const url = URL.createObjectURL(new Blob([records.map(record=>record.map(cell).join(',')).join('\n')],{type:'text/csv'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'demo-menu.csv';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),10000);
        return;
      }
    }
    const dish = event.target.closest('[data-dish]');
    if (!dish) return;
    const id = dish.dataset.dish;
    const fromDetails = Boolean(dish.closest('#catalogAside'));
    state.unavailable = state.unavailable.includes(id) ? state.unavailable.filter(item => item !== id) : [...state.unavailable, id];
    save();
    say(state.unavailable.includes(id) ? 'Dish marked unavailable in this preview.' : 'Dish marked available in this preview.');
    filterCatalog();
    showCatalogAside();
    renderOverview();
    workspaceContent.querySelector(fromDetails ? '#catalogAside [data-dish]' : `#catalogResults [data-dish="${CSS.escape(id)}"]`)?.focus();
  });

  dashboard.addEventListener('change', event => {
    if (event.target.id === 'salesRange') { range = event.target.value; renderOverview(); main.querySelector('#salesRange').focus(); return; }
    if (event.target.id === 'performanceRange') { locations = event.target.value; renderOverview(); main.querySelector('#performanceRange').focus(); return; }
    if (event.target.closest('#catalogFilters')) { catalogPage=1; filterCatalog(); return; }
    if (event.target.id === 'catalogSize') { catalogSize=Number(event.target.value); catalogPage=1; filterCatalog(); return; }
    if (event.target.id === 'catalogSelectPage') {
      workspaceContent.querySelectorAll('[name="item"]').forEach(input=>{ input.checked=event.target.checked; });
      return;
    }
    if (event.target.id === 'itemImages') {
      for (const url of itemPreviewUrls) URL.revokeObjectURL(url);
      itemPreviewUrls = [];
      const files = [...event.target.files];
      if (files.length>5||files.some(file=>file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))) {
        event.target.value='';
        say('Choose up to five supported images, 5 MB or smaller.');
        return;
      }
      itemPreviewUrls = files.map(file=>URL.createObjectURL(file));
      workspaceContent.querySelector('#editorThumbnails').innerHTML = itemPreviewUrls.map((url,index)=>`<img src="${url}" alt="Selected image ${index+1}">`).join('');
      updateItemPreview();
      return;
    }
    if (event.target.id === 'floorArea') { floorArea=event.target.value; renderWorkspace(); return; }
    if (event.target.id === 'reservationDate') {
      reservationDate=event.target.value||reservationToday();
      reservationSelection='';
      reservationPage=1;
      renderWorkspace();
      return;
    }
    if (event.target.closest('#resFilters')) {
      reservationsFilter[event.target.name]=event.target.value;
      reservationPage=1;
      renderWorkspace();
      return;
    }
    const reservation = event.target.dataset.reservation;
    if (reservation) {
      const record=allReservations().find(record=>record.id===reservation);
      if (record) updateReservationStatus(record,event.target.value);
      render();
      workspaceContent.querySelector(`[data-reservation="${reservation}"]`)?.focus();
      return;
    }
    if (!event.target.matches('[data-pause]')) return;
    state[event.target.dataset.pause] = event.target.checked;
    save();
    render();
  });

  dashboard.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    if (form.getAttribute('id') === 'catalogItem') {
      const item = itemValues(form);
      if (event.submitter?.value === 'publish') {
        itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Publish menu item to demo</h2>${close('Cancel')}</div>
          <p>Publish <strong>${esc(item.name)}</strong> at ${esc(branchName())} for ${money(item.price)}. This updates the local review catalog.</p>
          <button class="btn brass" type="button" id="confirmItemPublish">Confirm Demo Publish</button>`;
        showModal(itemDialog);
        itemDialog.querySelector('#confirmItemPublish').addEventListener('click',()=>{ itemDialog.close(); saveMenuItem(item,true); },{once:true});
      } else saveMenuItem(item);
      return;
    }
    if (form.getAttribute('id') === 'catalogBulk') {
      const ids = new FormData(form).getAll('item');
      if (!ids.length) { say('Select at least one item.'); workspaceContent.querySelector('#catalogCount').textContent = 'Select at least one item.'; return; }
      const items = catalogItems().filter(item=>ids.includes(item.id));
      const action = event.submitter?.value || 'sold-out';
      itemDialog.innerHTML = `<div class="section-head"><h2 id="itemTitle">Review local availability</h2>${close('Cancel')}</div>
        <p>Mark ${items.length} ${items.length===1?'item':'items'} ${action==='sold-out'?'sold out':'available'} at <strong>${esc(branchName())}</strong>.</p>
        <ul>${items.map(item=>`<li>${esc(item.name)}</li>`).join('')}</ul>
        <form id="confirmBulk" data-action="${action}">${items.map(item=>`<input type="hidden" name="item" value="${esc(item.id)}">`).join('')}<button class="btn brass" type="submit">Confirm availability</button></form>`;
      showModal(itemDialog);
      return;
    }
    if (form.getAttribute('id') === 'setupForm') {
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
  });

  dashboard.addEventListener('input',event=>{
    if (event.target.matches('[name="catalogSearch"]')) { catalogPage=1; filterCatalog(); }
    if (event.target.closest('#catalogItem') && ['name','description','price','imageAlt'].includes(event.target.name)) updateItemPreview();
  });
  suite.configure({
    root:workspaceContent,dialog:document.querySelector('#suiteDialog'),state:()=>state,branchId:()=>branchId,branchName,branches:scopes,
    params:paramsNow,head,save,say,money,clock,role:()=>({id:roleId,...role}),orders:()=>orders,session:()=>orderSession,reservations:allReservations,queueUrl,
    refresh:renderWorkspace,error:message=>{
      const dialog=document.querySelector('#suiteDialog');
      const container=dialog.open?dialog.querySelector('.suite-modal'):workspaceContent.querySelector('.owner-suite');
      if(container){
        container.querySelector('.suite-error')?.remove();
        const notice=document.createElement('p');
        notice.className='notice suite-error';notice.setAttribute('role','alert');notice.textContent=message;
        container.prepend(notice);
      }
      say(message);
    }
  });
  render();
  if(page()==='reservations'&&paramsNow().has('new')) openReservation('request');
  queueFrame.src = 'work/restaurant-ordering-mockups.html?view=dashboard&resume=1&embed=owner&branch=' + encodeURIComponent(branchId);
  // Another tab (a kitchen screen, the dispatcher) moved an order on: refresh the numbers and lists here.
  window.addEventListener('storage', event => {
    if (event.key !== window.RestaurantReview?.sessionKey) return;
    orderSession = window.RestaurantReview.readOwnerSession()?.checkout;
    orders = orderRows(orderSession);
    renderOverview();
  });
  window.addEventListener('storage', event => {
    if (event.key !== INBOX || !event.newValue || !takeInbox()) return;
    orderSession = window.RestaurantReview.readOwnerSession()?.checkout;
    orders = orderRows(orderSession);
    renderOverview();
    queueFrame.src = 'work/restaurant-ordering-mockups.html?view=dashboard&resume=1&embed=owner&branch=' + encodeURIComponent(branchId);
    say('A new website order arrived.');
  });
})();
