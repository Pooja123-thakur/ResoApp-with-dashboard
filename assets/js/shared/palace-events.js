/* Event requests and bookings: catering, banquets, ballroom (hall rental and bar) and décor.
   One record per event, read by three places:
   - the website, which adds a request (a "send a request" form) or a booking (the celebration builder);
   - the restaurant dashboard (Events → Event requests, Ballroom & halls), where the team quotes, assigns and confirms;
   - My Palace (Events tab), where the guest follows it, reads the team's messages and accepts a quote.
   PREVIEW: there is no server yet, so everything is kept in this browser (localStorage). Bookings made in the celebration
   builder stay where the website keeps them; the team's changes to them (status, who handles it, messages) sit beside them
   here. A server keeps the same shape later. Amounts are in minor units: 10000 is $100. */
(() => {
  const KEY = 'palace-event-requests';
  const BOOKINGS = 'restaurant:' + (globalThis.RestaurantData?.id || 'royal-india-palace') + ':celebration-bookings';
  const C = () => globalThis.RestaurantEventCatalog;
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Kept for this visit only. */ } };
  const iso = (offset = 0) => { const at = new Date(Date.now() + offset * 86400000); return [at.getFullYear(), String(at.getMonth() + 1).padStart(2, '0'), String(at.getDate()).padStart(2, '0')].join('-'); };
  const now = () => new Date().toISOString().slice(0, 16);
  const text = (value, max = 120) => String(value ?? '').trim().slice(0, max);

  /* Who handles what. Each service has one lead the guest deals with, and the people who help on the day. */
  const TEAM = {
    sofia: { name: 'Sofia Martinez', job: 'Catering & events manager', profile: 'events' },
    rohan: { name: 'Rohan Kapoor', job: 'Banquet & ballroom manager', profile: 'banquet' },
    ayesha: { name: 'Ayesha Khan', job: 'Décor coordinator', profile: 'decor' },
    vikram: { name: 'Vikram Rao', job: 'Head chef', profile: 'headchef' },
    fatima: { name: 'Fatima Ali', job: 'Delivery dispatcher', profile: 'dispatcher' }
  };
  const SERVICES = {
    catering: { name: 'Catering', line: 'Trays, ready-made feasts and per-guest menus, for pickup, delivery or a hall.', lead: 'sofia', helpers: ['vikram', 'fatima'], page: 'catering', icon: 'truck',
      checklist: ['Menu and tray counts confirmed', 'Kitchen prep booked with the head chef', 'Pickup time or delivery driver set', 'Allergens checked with the guest', 'Invoice sent'] },
    banquet: { name: 'Banquets', line: 'Ready-made celebrations: the hall, the food and the décor in one package.', lead: 'sofia', helpers: ['rohan', 'ayesha', 'vikram'], page: 'banquets', icon: 'people',
      checklist: ['Package and guest count confirmed', 'Hall and time held', 'Menu confirmed with the head chef', 'Décor look and colors confirmed', 'Floor plan and seating', 'Staff scheduled', 'Balance collected'] },
    ballroom: { name: 'Ballroom', line: 'Hall rental, the open bar and running the event day.', lead: 'rohan', helpers: ['sofia'], page: 'ballroom', icon: 'building',
      checklist: ['Hall and time held', 'Layout chosen', 'Bar package confirmed', 'Bartenders and servers scheduled', 'Outside food or caterer details received', 'Security deposit collected'] },
    decor: { name: 'Décor', line: 'Décor looks, single pieces and one-off designs, in the guest’s colors.', lead: 'ayesha', helpers: ['rohan'], page: 'decor', icon: 'star',
      checklist: ['Look and colors confirmed', 'Rental pieces reserved', 'Personalized signs ordered', 'Setup time agreed with the hall', 'Teardown planned'] }
  };
  const STAGES = ['New request', 'Quote sent', 'Deposit paid', 'Confirmed', 'Completed', 'Cancelled'];
  // What the guest reads for each stage, and how far along the tracker it is.
  const GUEST = { 'New request': 'Request received', 'Quote sent': 'Quote ready', 'Deposit paid': 'Deposit paid', Confirmed: 'Confirmed', Completed: 'Done', Cancelled: 'Cancelled' };
  const STEPS = ['Request received', 'Quote ready', 'Deposit paid', 'Confirmed', 'Done'];
  const FALLBACK_HALLS = [{ id: 'cellar', name: 'Royal Cellar', capacity: 100 }, { id: 'skylark', name: 'Skylark Hall 2', capacity: 200 }, { id: 'galaxy', name: 'Galaxy Hall 1', capacity: 200 }, { id: 'combined', name: 'Galaxy + Skylark', capacity: 400, rooms: ['galaxy', 'skylark'] }];
  const halls = () => C()?.halls || FALLBACK_HALLS;
  const hallName = id => halls().find(hall => hall.id === id)?.name || '';
  const roomsOf = id => halls().find(hall => hall.id === id)?.rooms || (id ? [id] : []);
  const slotName = id => (C()?.slots || [{ id: 'midday', name: 'Midday', label: '11:30 AM to 4:30 PM' }, { id: 'evening', name: 'Evening', label: '6:00 PM to 11:00 PM' }]).find(slot => slot.id === id);

  /* ---------- sample requests, so the dashboard and the sample guest (Priya Mehta) have something to look at ---------- */
  const PRIYA = { name: 'Priya Mehta', email: 'priya.mehta@example.com', phone: '(917) 555-0142' };
  function samples() {
    const person = (name, n) => ({ name, email: name.toLowerCase().replace(/\s+/g, '.') + '@example.test', phone: '718-555-01' + n });
    const note = (offset, by, words, guest = true) => ({ at: iso(offset) + 'T10:' + String(10 + Math.abs(offset) % 40).padStart(2, '0'), by, text: words, guest });
    return [
      { id: 'EVR-1048', service: 'banquet', title: 'Sharma wedding reception', occasion: 'Wedding', date: iso(12), slot: 'evening', guests: 150, hall: 'galaxy', package: 'Royal Reception',
        details: [['Menu', 'Royal Palace menu'], ['Décor', 'Royal look · Wine and gold'], ['Extras', 'DJ and dance lights, four servers']], total: 1150000, paid: 115000, status: 'Deposit paid', lead: 'sofia',
        guest: person('Amit Sharma', '50'), source: 'Phone', created: iso(-9), tasks: { 'Package and guest count confirmed': true, 'Hall and time held': true },
        updates: [note(-9, 'Sofia Martinez', 'Thank you for choosing the Palace. Your hall is held for 15 days.'), note(-7, 'Amit Sharma', 'Deposit paid.')] },
      { id: 'EVR-1047', service: 'catering', title: 'Office holiday lunch', occasion: 'Holiday party', date: iso(5), time: '12:00', guests: 40, fulfil: 'pickup', package: 'Holiday Feast × 2',
        details: [['Food', 'Two Holiday Feasts (serves 40)'], ['Pickup', '12:00 PM at Richmond Hill'], ['Notes', 'Two guests are vegan']], total: 120000, paid: 0, status: 'Quote sent', valid: iso(4), lead: 'sofia',
        guest: PRIYA, source: 'Website request', created: iso(-2),
        updates: [note(-2, 'Priya Mehta', 'Lunch for about 40 at our office. Two people are vegan.'), note(-1, 'Sofia Martinez', 'Two Holiday Feasts serve 40. We will add a chana masala tray for your vegan guests at no charge. Accept the quote to lock in your pickup.')] },
      { id: 'EVR-1046', service: 'ballroom', title: 'Annual team night', occasion: 'Corporate event', date: iso(18), slot: 'evening', guests: 120, hall: 'skylark',
        details: [['Bar', 'Premium bar, 4 hours'], ['Food', 'Bringing a caterer'], ['Layout', 'Round tables']], total: 0, paid: 0, status: 'New request', lead: 'rohan',
        guest: person('Karan Singh', '52'), source: 'Website request', created: iso(-1), updates: [note(-1, 'Karan Singh', 'About 120 people. Can our caterer use your buffet area?')] },
      { id: 'EVR-1045', service: 'decor', title: 'Kapoor 25th anniversary décor', occasion: 'Anniversary', date: iso(16), slot: 'evening', guests: 60, hall: 'cellar', package: 'Royal décor',
        details: [['Colors', 'Wine and gold'], ['Pieces', 'Pair of throne chairs, welcome sign']], total: 133500, paid: 133500, status: 'Confirmed', lead: 'ayesha',
        guest: person('Neha Kapoor', '53'), source: 'Website booking', created: iso(-12), tasks: { 'Look and colors confirmed': true, 'Rental pieces reserved': true },
        updates: [note(-11, 'Ayesha Khan', 'The throne chairs are reserved. I will send a mock-up of the stage next week.')] },
      { id: 'EVR-1044', service: 'banquet', title: 'Aarav’s 8th birthday', occasion: 'Kids’ birthday', date: iso(40), slot: 'midday', guests: 30, hall: 'cellar', package: 'Maharaja Birthday',
        details: [['Menu', 'Classic Palace menu'], ['Décor', 'Balloon backdrop, cake table'], ['Extras', 'One server']], total: 179900, paid: 19900, status: 'Confirmed', lead: 'sofia',
        guest: PRIYA, source: 'Website booking', created: iso(-20), tasks: { 'Package and guest count confirmed': true, 'Hall and time held': true },
        updates: [note(-20, 'Sofia Martinez', 'Your birthday is booked. The balance is due two weeks before the party.')] },
      { id: 'EVR-1043', service: 'catering', title: 'Patel family dinner', occasion: 'Family reunion', date: iso(3), time: '18:30', guests: 25, fulfil: 'delivery', package: 'Office Lunch',
        details: [['Food', 'Office Lunch feast, one half pan of butter chicken'], ['Delivery', 'Near the Palace']], total: 52500, paid: 52500, status: 'Confirmed', lead: 'sofia',
        guest: person('Sarah Patel', '54'), source: 'Website booking', created: iso(-4), tasks: { 'Menu and tray counts confirmed': true }, updates: [] },
      { id: 'EVR-1042', service: 'decor', title: 'Custom floral backdrop', occasion: 'Engagement', date: iso(25), slot: 'evening', guests: 90, hall: 'skylark',
        details: [['Idea', 'Photo of a white and blush floral wall'], ['Colors', 'Blush and ivory']], total: 0, paid: 0, status: 'New request', lead: 'ayesha',
        guest: person('Daniel Ortiz', '55'), source: 'Website request', created: iso(0), updates: [note(0, 'Daniel Ortiz', 'Can you make a floral wall like this picture?')] },
      { id: 'EVR-1041', service: 'ballroom', title: 'Kapoor family reunion', occasion: 'Family reunion', date: iso(-6), slot: 'midday', guests: 70, hall: 'cellar',
        details: [['Food', 'Bring your own food'], ['Layout', 'Long tables']], total: 274900, paid: 274900, status: 'Completed', lead: 'rohan',
        guest: person('Leela Kapoor', '56'), source: 'Phone', created: iso(-30), updates: [note(-5, 'Rohan Kapoor', 'Thank you for celebrating with us!')] }
    ];
  }
  const store = () => {
    let kept = read(KEY, null);
    if (!kept || !Array.isArray(kept.requests)) { kept = { requests: samples(), changes: {}, next: 1049 }; write(KEY, kept); }
    kept.changes ||= {};
    return kept;
  };

  /* ---------- website bookings (celebration builder) as event records ---------- */
  function serviceOf(plan) {
    if (plan.place === 'hall') return plan.pack ? 'banquet' : 'ballroom';
    const food = plan.menu || Object.keys(plan.trays || {}).length || Object.keys(plan.feasts || {}).length;
    return food ? 'catering' : plan.decor || Object.keys(plan.items || {}).length ? 'decor' : 'catering';
  }
  function fromBooking(booking) {
    const plan = booking.plan || {}, catalog = C(), service = serviceOf(plan);
    const find = (list, id) => (list || []).find(item => item.id === id);
    const pack = catalog?.packageSets?.flatMap(set => set.items).find(item => item.id === plan.pack);
    const details = [
      plan.menu && ['Menu', (find(catalog?.menus, plan.menu)?.name || plan.menu) + ' Palace menu'],
      plan.food && plan.place === 'hall' && ['Food', find(catalog?.food, plan.food)?.name || plan.food],
      Object.keys(plan.feasts || {}).length && ['Feasts', Object.entries(plan.feasts).map(([id, n]) => n + ' × ' + (find(catalog?.feasts, id)?.name || id)).join(', ')],
      Object.keys(plan.trays || {}).length && ['Trays', Object.keys(plan.trays).length + ' dishes by the tray'],
      plan.decor && ['Décor', (find(catalog?.decor, plan.decor)?.name || plan.decor) + ' look' + (plan.color ? ' · ' + plan.color : '')],
      Object.keys(plan.items || {}).length && ['Décor pieces', Object.keys(plan.items).length + ' chosen'],
      plan.bar && ['Bar', (find(catalog?.bars, plan.bar)?.name || plan.bar) + ' bar'],
      plan.place === 'hall' && plan.layout && ['Layout', plan.layout],
      plan.place !== 'hall' && ['Getting it there', plan.fulfil === 'delivery' ? 'Delivery' + (plan.zip ? ' to ' + plan.zip : '') : 'Pickup']
    ].filter(Boolean);
    const paidAll = booking.paid >= booking.total;
    const status = booking.status === 'cancelled' ? 'Cancelled' : paidAll ? 'Confirmed' : 'Deposit paid';
    return {
      id: booking.ref, service, title: (plan.occasion || 'Celebration') + (plan.hall ? ' · ' + hallName(plan.hall) : ''), occasion: plan.occasion || '', date: plan.date || '', slot: plan.slot || '',
      time: plan.time || '', guests: plan.guests || 0, hall: plan.place === 'hall' ? plan.hall : '', package: pack?.name || '', fulfil: plan.place === 'hall' ? '' : plan.fulfil,
      details, total: booking.total || 0, paid: booking.paid || 0, status, lead: SERVICES[service].lead,
      guest: booking.guest || { name: 'Website guest', email: '', phone: '' }, source: 'Website booking', created: booking.made || iso(0), updates: [], website: true
    };
  }
  const websiteBookings = () => { const list = read(BOOKINGS, []); return Array.isArray(list) ? list.filter(item => item?.ref && item.plan) : []; };

  /* ---------- reading ---------- */
  function all() {
    const kept = store();
    const booked = websiteBookings().map(booking => {
      const base = fromBooking(booking), change = kept.changes[booking.ref] || {};
      return { ...base, ...change, paid:base.paid, total:base.total, date:base.date, slot:base.slot, hall:base.hall, guests:base.guests,
        status:base.status==='Cancelled' ? base.status : change.status==='Completed' ? change.status : base.status, updates: [...(change.updates || [])], tasks: { ...(change.tasks || {}) } };
    });
    // Each message says who wrote it (guest or team) and whether the guest sees it (guest: false is a team-only note).
    const who = row => note => ({ ...note, from: note.from || (note.by === row.guest?.name ? 'guest' : 'team') });
    return [...booked, ...kept.requests].map(row => ({ ...row,
      ...(row.status==='New request' && row.expires && row.expires <= (globalThis.PalaceDemo?.now() ?? Date.now()) ? {status:'Cancelled'} : {}),
      lead: row.lead || SERVICES[row.service]?.lead, tasks: row.tasks || {}, updates: (row.updates || []).map(who(row)) }))
      .sort((a, b) => (b.created || '').localeCompare(a.created || '') || b.id.localeCompare(a.id));
  }
  const get = id => all().find(row => row.id === id) || null;
  const digits = value => String(value || '').replace(/\D/g, '').slice(-10);
  // A guest's own requests: matched by email or phone. In this preview, bookings made on this device with nobody
  // signed in belong to whoever signs in here next.
  function forGuest(guest) {
    if (!guest) return [];
    const email = String(guest.email || '').toLowerCase(), phone = digits(guest.phone);
    return all().filter(row => (email && String(row.guest?.email || '').toLowerCase() === email) || (phone && digits(row.guest?.phone) === phone)
      || (row.website && !row.guest?.email && !digits(row.guest?.phone)));
  }

  /* ---------- writing ---------- */
  function add(input) {
    const kept = store(), service = SERVICES[input.service] ? input.service : 'catering';
    const guest = { name: text(input.guest?.name, 80) || 'Website guest', email: text(input.guest?.email, 100).toLowerCase(), phone: text(input.guest?.phone, 24) };
    const row = {
      ...(Number.isFinite(input.expires) ? { expires:input.expires } : {}),
      id: 'EVR-' + kept.next++, service, title: text(input.title, 80) || (text(input.occasion, 40) || SERVICES[service].name) + ' request', occasion: text(input.occasion, 40),
      date: /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : '', slot: ['midday', 'evening'].includes(input.slot) ? input.slot : '', time: /^\d{2}:\d{2}$/.test(input.time || '') ? input.time : '',
      guests: Math.max(0, Math.min(2000, Math.round(Number(input.guests)) || 0)), hall: halls().some(hall => hall.id === input.hall) ? input.hall : '',
      package: text(input.package, 80), fulfil: ['pickup', 'delivery'].includes(input.fulfil) ? input.fulfil : '',
      details: (Array.isArray(input.details) ? input.details : []).filter(pair => Array.isArray(pair) && pair[1]).map(([label, value]) => [text(label, 40), text(value, 300)]).slice(0, 8),
      total: 0, paid: 0, status: 'New request', lead: SERVICES[service].lead, guest, source: text(input.source, 40) || 'Website request', created: iso(0), tasks: {},
      updates: input.message ? [{ at: now(), by: guest.name, text: text(input.message, 600), guest: true, from: 'guest' }] : []
    };
    kept.requests.unshift(row);
    write(KEY, kept);
    return row;
  }
  // Changes from the team or the guest. `note` adds a line to the conversation (guest: true shows it to the guest).
  function update(id, change = {}, note = null) {
    const kept = store(), row = kept.requests.find(item => item.id === id), booking = websiteBookings().some(item => item.ref === id);
    if (!row && !booking) return null;
    const target = row || (kept.changes[id] ||= {});
    if (row && change.status && change.status!=='New request') delete row.expires;
    if (booking) {
      const list = websiteBookings();
      const record = list.find(x => x.ref === id);
      if ('paid' in change) record.paid = change.paid;
      if ('total' in change) record.total = change.total;
      if (change.status === 'Cancelled') record.status = 'cancelled';
      for (const prop of ['hall','date','slot','guests']) if (prop in change) record.plan[prop] = change[prop];
      write(BOOKINGS,list);
    }
    const allowed = ['status', 'lead', 'total', 'paid', 'valid', 'deposit', 'tasks', 'date', 'slot', 'hall', 'guests', 'title', 'revisions'];
    for (const key of allowed) if (key in change) target[key] = change[key];
    if (note?.text) { target.updates ||= []; target.updates.push({ at: now(), by: text(note.by, 60) || 'Royal India Palace', text: text(note.text, 600), guest: note.guest !== false, from: note.from === 'guest' ? 'guest' : 'team' }); }
    write(KEY, kept);
    return get(id);
  }

  /* ---------- the halls' calendar: which hall is taken on a date and time of day ---------- */
  function taken(hallId, date, slot, ignore = '') {
    const rooms = roomsOf(hallId);
    return all().find(row => row.id !== ignore && row.hall && row.date === date && (!slot || !row.slot || row.slot === slot) && !['Cancelled'].includes(row.status)
      && roomsOf(row.hall).some(room => rooms.includes(room))) || null;
  }

  globalThis.PalaceEvents = { KEY, BOOKINGS, TEAM, SERVICES, STAGES, GUEST, STEPS, halls, hallName, slotName, roomsOf, all, get, forGuest, add, update, taken, serviceOf, iso,
    open: row => !['Completed', 'Cancelled'].includes(row.status), step: row => STEPS.indexOf(GUEST[row.status]) };
})();
