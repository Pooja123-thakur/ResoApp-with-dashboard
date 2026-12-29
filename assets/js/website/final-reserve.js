/* Reserve a table, for final-pages.html: the page guests plan their table on.
   It opens like Catering and Banquets: a photograph, then the table as one sentence. Below it the days, the times and
   the part of the dining room, and beside them a card that fills in as they choose.
   Times come from the opening hours in restaurant-data.js. The restaurant takes reservations by phone, so the page ends
   in a call, and nothing here books a table. What a guest tells the ask bar is filled in as well.
   Each day and time shows whether a table for the party is free, nearly gone or fully booked, and each part of the dining room
   says whether it has room. SAMPLE AVAILABILITY: there is no live table system yet, so `free` below works it out from the
   dining room's tables and how busy each day and hour usually is (Friday and Saturday dinners fill up, Sunday lunch is busy,
   New Year's Eve is full). It gives the same answer every time for the same day, time and party. A booking system replaces
   `free` later and nothing else on the page changes. */
(() => {
  const R = window.Restaurant, Planner = window.RestaurantPlanner, KEPT = 'royal-india-final-table';
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const SEATS = [['skyline', 'Skyline booths', 'booths-skyline'], ['falls', 'Waterfall booths', 'dining-booths'], ['long', 'Long tables', 'tables-mural']];
  const OCCASIONS = ['Birthday', 'Anniversary', 'Engagement', 'Graduation', 'Business dinner', 'Family dinner'];
  const PARTS = [['Lunch', 0, 900], ['Afternoon', 900, 1020], ['Dinner', 1020, 2880]]; // minutes after midnight
  const COUNTS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
  const DAYS = 14, STEP = 30, MANY = 20;

  /* ---------- sample availability ---------- */
  // The dining room's tables: how many of each, and the party sizes each one seats.
  const TABLES = [{ id: 'two', seats: [1, 2], count: 12 }, { id: 'four', seats: [3, 4], count: 12 }, { id: 'six', seats: [5, 6], count: 5 }, { id: 'long', seats: [7, 12], count: 3 }];
  const ONLINE_MAX = 12; // larger parties call, or take a hall
  const AREAS = { skyline: [1, 4], falls: [2, 6], long: [5, 12] }; // party sizes each part of the room seats
  const tableFor = people => TABLES.find(item => people >= item.seats[0] && people <= item.seats[1]);
  // A steady number between 0 and 1 for the same words, so the page never flickers between visits
  const hash = text => { let h = 2166136261; for (const char of text) { h ^= char.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  // How full the dining room usually is, 0 to 1, by weekday, hour and the dates people book ahead for
  function demand(date, minute, today) {
    const day = new Date(date + 'T12:00:00Z').getUTCDay(), hour = minute / 60, md = date.slice(5);
    let level = hour < 12 ? .25 : hour < 14.5 ? .5 : hour < 17 ? .3 : hour < 18.5 ? .6 : hour < 21 ? .75 : .4;
    if ((day === 5 || day === 6) && hour >= 18.5 && hour < 21) level = 1;            // Friday and Saturday prime time
    else if ((day === 5 || day === 6) && hour >= 17.5 && hour < 22) level = Math.max(level, .88);
    if (day === 0 && hour >= 12 && hour < 15) level = .9;                             // Sunday lunch
    if (md === '12-31') level = hour >= 16.5 ? 1.2 : Math.max(level, .85);          // New Year's Eve: the gala dinner sold out
    if (['12-24', '12-25', '02-14'].includes(md) && hour >= 18 && hour < 21.5) level = Math.max(level, .95);
    if (md === '01-01' && hour >= 12 && hour < 16) level = Math.max(level, .9);
    const ahead = Math.round((Date.parse(date) - Date.parse(today)) / 86400000);
    if (ahead === 0) level += .12; else if (ahead > 9 && level < 1) level -= .12;      // tonight is busiest; far dates have room, but weekend prime time is gone early
    return Math.max(0, Math.min(1.2, level));
  }
  // Tables still free for this party on this day and time
  function free(date, minute, people, today) {
    const kind = tableFor(people);
    if (!kind) return 0;
    const studio = globalThis.PalaceDemo;
    if (studio) {
      const used = studio.get().tables.filter(row=>row.date===date && ['Reserved','Arrived','Seated','Cleaning'].includes(row.status) && Math.abs(row.minute-minute)<90);
      if (!studio.seats.some((capacity,table)=>capacity>=people && !used.some(row=>row.table===table))) return 0;
    }
    const level = demand(date, minute, today), wobble = hash(date + kind.id + minute);
    if (level > 1) return 0;
    if (level === 1) return wobble < .12 ? 1 : 0;
    const booked = Math.round(kind.count * level * (.72 + .5 * wobble));
    return Math.max(0, kind.count - booked);
  }
  // free (some), few (one or two tables left) or booked
  const stateOf = left => left <= 0 ? 'booked' : left <= 2 ? 'few' : 'free';
  // Whether a part of the dining room has room for the party at that time
  function areaState(area, date, minute, people, today) {
    const [low, high] = AREAS[area];
    if (people < low || people > high) return 'size';
    if (minute == null) return 'open';
    const left = free(date, minute, people, today);
    return !left || hash(area + date + minute) < .3 / Math.max(1, left - 1) ? 'booked' : 'open';
  }

  const nowThere = branch => { const [date, time] = new Intl.DateTimeFormat('en-CA', { timeZone: branch.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(', '); return { date, minute: Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) }; };
  const show = (date, how) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...how }).format(new Date(date + 'T12:00:00Z'));
  const clock = minute => { const hour = Math.floor(minute / 60) % 24; return `${hour % 12 || 12}:${String(minute % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`; };
  // Every half hour the dining room is open, the last one half an hour before it closes, and nothing already past
  function timesOn(branch, date, now = nowThere(branch)) {
    return (R.intervals(branch, date) || []).flatMap(([from, to]) => { const list = []; for (let at = Math.ceil(from / STEP) * STEP; at <= to - STEP; at += STEP) if (date > now.date || date === now.date && at > now.minute) list.push(at); return list; });
  }
  // What a typed sentence says about the table
  function read(text, branch) {
    const now = nowThere(branch), found = Planner.understand(text, { today: now.date }), said = {};
    const people = text.match(/\b(\d{1,3})\s*(?:people|persons?|guests|adults|of us)\b/i) || text.match(/\b(?:table|party|for|of)\s+(?:for\s+|of\s+)?(\d{1,3})\b(?!\s*(?::|am\b|pm\b|[ap]\.m))/i);
    const word = text.match(new RegExp(`\\b(?:for|of|are)\\s+(${Object.keys(COUNTS).join('|')})\\b`, 'i'));
    if (people) said.people = Number(people[1]); else if (word) said.people = COUNTS[word[1].toLowerCase()];
    if (/\b(?:tonight|today)\b/i.test(text)) said.date = now.date; else if (found.date) said.date = found.date;
    const loose = text.match(/\b(?:at|around|by)\s+(1[0-2]|[1-9])(?::([0-5]\d))?\b(?!\s*(?:people|guests|[ap]\.?m))/i); // "at 7" for a table means the evening
    if (found.time) said.minute = Number(found.time.slice(0, 2)) * 60 + Number(found.time.slice(3)); else if (loose) said.minute = (Number(loose[1]) % 12 + 12) * 60 + Number(loose[2] || 0);
    if (said.people === 0 || said.people > 400) delete said.people;
    return said;
  }

  function reservations(main) {
    const branch = R.branch, data = R.data;
    let now = nowThere(branch);
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(KEPT)) || {}; } catch { /* Start with an empty table. */ }
    const firstDay = () => timesOn(branch, now.date, now).length ? now.date : Planner.addDays(now.date, 1);
    const big = () => table.people > ONLINE_MAX;
    const left = at => free(table.date, at, table.people, now.date);
    const openTimes = date => timesOn(branch, date, now).filter(at => free(date, at, table.people, now.date) > 0);
    // How a day looks for this party: closed, booked (no dinner left), few (dinner is filling up) or free
    function dayState(date) {
      const all = timesOn(branch, date, now);
      if (!all.length) return 'closed';
      if (big()) return 'call';
      const open = all.filter(at => free(date, at, table.people, now.date) > 0), dinner = all.filter(at => at >= 1020), dinnerOpen = open.filter(at => at >= 1020);
      if (!open.length || dinner.length && !dinnerOpen.length) return 'booked';
      return open.length <= 4 || dinnerOpen.length < dinner.length * .7 ? 'few' : 'free';
    }
    const DAY_WORD = { closed: 'Closed', booked: 'Fully booked', few: 'Few times left', free: 'Available', call: 'Call us' };
    const DAY_TAG = { closed: 'Closed', booked: 'Full', few: 'Few left', free: 'Open', call: 'Call' }; // fits a day tile
    // The free times closest to one that is taken, earlier and later
    const nearest = (date, at, n = 3) => openTimes(date).sort((a, b) => Math.abs(a - at) - Math.abs(b - at) || a - b).slice(0, n).sort((a, b) => a - b);
    const nextDays = (from, n = 3) => Array.from({ length: 21 }, (_, i) => Planner.addDays(from, i + 1)).filter(date => ['free', 'few'].includes(dayState(date))).slice(0, n);
    let tried = null; // a booked time the guest tapped, to offer the nearest free ones
    const table = { people: 2, date: firstDay(), minute: null, seat: '', occasion: '', ...saved };
    if (!timesOn(branch, table.date, now).length) Object.assign(table, { date: firstDay(), minute: null });
    if (table.minute != null && (big() || !left(table.minute))) table.minute = null;
    const person = { name: '', phone: '', email: '', notes: '', agree: false };
    let ready = false;

    const dayWord = date => date === now.date ? (now.minute < 960 ? 'today' : 'tonight') : date === Planner.addDays(now.date, 1) ? 'tomorrow' : show(date, { weekday: 'long', month: 'short', day: 'numeric' });
    const seatName = () => SEATS.find(([id]) => id === table.seat)?.[1] || '';
    const peopleWord = () => `${table.people} ${table.people === 1 ? 'person' : 'people'}`;

    main.className = 'sx ev rv3';
    main.innerHTML = `<section class="sx-hero" data-service="reservations" aria-labelledby="rv3Title">
        <div class="sx-hero-photo"><img src="resimages/rip/booths-skyline.webp" alt="Booths beside the painted New York skyline at Royal India Palace" fetchpriority="high"></div>
        <div class="sx-hero-copy"><h1 id="rv3Title">Make time for the table</h1><p>The restaurant takes reservations by phone. Plan your table here, then make one short call.</p>
          <div class="sx-row"><a class="sx-btn sx-gold" href="#rv3Plan">Choose a time</a><a class="sx-btn" href="${e(branch.reservationUrl)}">Call to reserve</a></div></div>
        <div class="sx-invite"><h2>Your table</h2><p class="ev-ask" data-part="sentence"></p></div></section>
      <section class="sx-band sx-wrap rv3-plan" id="rv3Plan" aria-label="Plan your table"><div class="rv3-steps">
          <section aria-labelledby="rv3Days"><h2 id="rv3Days">Pick a day</h2><div class="rv3-days" role="group" aria-labelledby="rv3Days" data-part="days"></div><p class="rv3-legend" aria-hidden="true"><span class="is-free">Available</span><span class="is-few">Only a few left</span><span class="is-booked">Fully booked</span></p></section>
          <section aria-labelledby="rv3Times" id="rv3Time"><h2 id="rv3Times">Pick a time</h2><div data-part="times"></div></section>
          <section aria-labelledby="rv3Seats"><h2 id="rv3Seats">Where would you like to sit?</h2><p class="rv3-note">We can’t promise a spot. Ask for it when you call.</p><div class="rv3-seats" role="group" aria-labelledby="rv3Seats" data-part="seats"></div></section>
        </div>
        <aside class="rv3-card" aria-labelledby="rv3Card"><h2 id="rv3Card">Your table</h2><dl data-part="summary"></dl><div data-part="finish"></div></aside></section>
      <section class="sx-band sx-wrap rv3-more" aria-labelledby="rv3More"><header class="sx-head"><h2 id="rv3More">Before you come</h2><p>${e(R.address(branch).replace(/, United States$/, ''))}<br>${e(R.status(branch).label)}</p></header>
        <ul>${[['entrance', 'Find the door', 'Directions to ' + branch.street, R.mapUrl(branch, true), ' target="_blank" rel="noopener"'],
          ['dishes-wine', 'Know what you’ll order', 'See the whole menu first', 'restaurant.html?view=menu', ''],
          ['hall-banquet', 'Bigger than a table?', 'Halls for 100 to 400 guests', 'restaurant.html?view=banquets', '']]
          .map(([photo, title, line, url, attrs]) => `<li><a href="${e(url)}"${attrs}><span class="rv3-photo"><img src="resimages/rip/${photo}.webp" alt="" loading="lazy"></span><b>${title}</b><span>${e(line)}</span></a></li>`).join('')}</ul></section>`;

    const part = name => main.querySelector(`[data-part="${name}"]`);
    const keep = () => { try { sessionStorage.setItem(KEPT, JSON.stringify(table)); } catch { /* Lasts for this page. */ } };
    function drawSentence() {
      const times = timesOn(branch, table.date, now), days = Array.from({ length: DAYS }, (_, i) => Planner.addDays(now.date, i)).filter(date => timesOn(branch, date, now).length);
      if (!days.includes(table.date)) days.push(table.date);
      part('sentence').innerHTML = `<span>A table for</span> <span class="ev-keep"><span class="ev-num"><button type="button" data-people="-1" aria-label="Fewer people"${table.people < 2 ? ' disabled' : ''}>−</button><input type="number" inputmode="numeric" min="1" max="400" value="${table.people}" data-set="people" aria-label="People"><button type="button" data-people="1" aria-label="More people">+</button></span></span>
        <select class="ev-blank is-set" data-set="date" aria-label="Day">${days.map(date => { const state = dayState(date); return `<option value="${date}"${date === table.date ? ' selected' : ''}>${e(dayWord(date))}${state === 'booked' ? ' · fully booked' : state === 'few' ? ' · few times left' : ''}</option>`; }).join('')}</select>
        <span class="ev-keep"><span>at</span> <select class="ev-blank${table.minute == null ? '' : ' is-set'}" data-set="minute" aria-label="Time"><option value="">a time</option>${times.map(at => { const n = big() ? 0 : left(at); return `<option value="${at}"${at === table.minute ? ' selected' : ''}${n ? '' : ' disabled'}>${clock(at)}${big() ? '' : !n ? ' · booked' : n === 1 ? ' · last table' : n === 2 ? ' · 2 tables left' : ''}</option>`; }).join('')}</select></span>
        <span class="ev-keep"><span>for</span> <select class="ev-blank${table.occasion ? ' is-set' : ''}" data-set="occasion" aria-label="Occasion (optional)"><option value="">no occasion</option>${OCCASIONS.map(name => `<option value="${name}"${name === table.occasion ? ' selected' : ''}>${/^[AE]/.test(name) ? 'an' : 'a'} ${name.toLowerCase()}</option>`).join('')}</select></span>`;
    }
    function drawDays() {
      const last = Planner.addDays(now.date, DAYS - 1), later = table.date > last;
      part('days').innerHTML = Array.from({ length: DAYS }, (_, i) => Planner.addDays(now.date, i)).map((date, i) => {
        const state = dayState(date), open = state !== 'closed';
        return `<button type="button" class="is-${state}" data-day="${date}" aria-pressed="${date === table.date}"${open ? '' : ' disabled'} aria-label="${e(show(date, { weekday: 'long', month: 'long', day: 'numeric' }))}, ${e(DAY_WORD[state].toLowerCase())}"><span>${i ? show(date, { weekday: 'short' }) : 'Today'}</span><b>${Number(date.slice(8))}</b><small>${show(date, { month: 'short' })}</small><em class="rv3-avail" aria-hidden="true">${DAY_TAG[state]}</em></button>`;
      }).join('') + `<label class="rv3-later${later ? ' is-set' : ''}"><span>${later ? e(show(table.date, { weekday: 'long', month: 'long', day: 'numeric' })) : 'A later date'}</span>${icon('nav-events')}<input type="date" min="${now.date}" value="${later ? table.date : ''}" data-set="date" aria-label="A later date"></label>`;
    }
    function drawTimes() {
      const times = timesOn(branch, table.date, now), state = dayState(table.date);
      const dayLink = date => `<button type="button" class="rv3-chip" data-day="${date}">${e(show(date, { weekday: 'short', month: 'short', day: 'numeric' }))}</button>`;
      if (big()) {
        part('times').innerHTML = `<div class="rv3-full" role="status"><p><b>Tables online seat up to ${ONLINE_MAX}.</b> For ${table.people}, call us and we’ll put tables together, or take one of the halls for your group.</p>
          <div class="rv3-two"><a class="sx-btn sx-solid" href="${e(branch.reservationUrl)}">${icon('phone')}Call ${e(branch.phoneLabel)}</a><a class="sx-btn" href="restaurant.html?view=banquets">See the halls</a></div></div>`;
        return;
      }
      if (!times.length) { part('times').innerHTML = '<p class="rv3-note">No times are left on this day. Please pick another one.</p>'; return; }
      const counts = times.map(left), freeCount = counts.filter(Boolean).length;
      const head = `<div class="rv3-status is-${state}" role="status">${state === 'booked' ? `<span><b>Fully booked for ${e(peopleWord())} ${table.date === now.date ? '' : 'on '}${e(dayWord(table.date))}.</b> Call to join the waitlist, or try another day:</span><span class="rv3-alt">${nextDays(table.date).map(dayLink).join('')}</span>`
        : `<span><b>${freeCount} of ${times.length} times available</b> for ${e(peopleWord())}${state === 'few' ? '. Dinner is filling up.' : '.'}</span>`}<small>Updated ${clock(now.minute)} · sample availability in this preview</small></div>`;
      const offer = tried != null && !left(tried) ? `<div class="rv3-near" role="status"><p><b>${clock(tried)} is fully booked.</b> ${nearest(table.date, tried).length ? 'The nearest free times:' : 'Nothing else is free that day.'}</p><div>${nearest(table.date, tried).map(at => `<button type="button" class="rv3-chip" data-minute="${at}">${clock(at)}</button>`).join('')}${nearest(table.date, tried).length ? '' : nextDays(table.date).map(dayLink).join('')}</div>
          <a href="${e(branch.reservationUrl)}">${icon('phone')}Join the waitlist for ${clock(tried)}</a></div>` : '';
      part('times').innerHTML = head + offer + PARTS.map(([name, from, to]) => [name, times.filter(at => at >= from && at < to)]).filter(([, list]) => list.length)
        .map(([name, list]) => `<div class="rv3-part" role="group" aria-label="${name}"><h3>${name}</h3><div>${list.map(at => {
          const n = left(at), kind = stateOf(n);
          return `<button type="button" class="is-${kind}" data-minute="${at}" aria-pressed="${at === table.minute}"${kind === 'booked' ? ' aria-disabled="true"' : ''} aria-label="${clock(at)}, ${kind === 'booked' ? 'fully booked' : n === 1 ? 'last table' : kind === 'few' ? n + ' tables left' : 'available'}">${clock(at)}${kind === 'booked' ? '<small>Booked</small>' : kind === 'few' ? `<small>${n === 1 ? 'Last table' : n + ' left'}</small>` : ''}</button>`;
        }).join('')}</div></div>`).join('');
    }
    function drawSeats() {
      part('seats').innerHTML = SEATS.map(([id, name, photo]) => {
        const state = big() ? 'size' : areaState(id, table.date, table.minute, table.people, now.date), [low, high] = AREAS[id];
        const line = { size: `Seats ${low}–${high}`, booked: `Taken at ${clock(table.minute ?? 0)}`, open: table.minute == null ? `Seats ${low}–${high}` : `Free at ${clock(table.minute)}` }[state];
        return `<button type="button" class="is-${state}" data-seat="${id}" aria-pressed="${id === table.seat}"${state === 'open' ? '' : ' aria-disabled="true"'}><span class="rv3-photo"><img src="resimages/rip/${photo}.webp" alt="" loading="lazy"></span><b>${name}</b><small>${e(line)}</small></button>`;
      }).join('');
    }
    function drawSummary() {
      const row = (name, value, empty) => `<div${value ? '' : ' class="is-empty"'}><dt>${name}</dt><dd>${e(value || empty)}</dd></div>`;
      const n = table.minute == null || big() ? 0 : left(table.minute);
      const avail = table.minute == null ? '' : `<p class="rv3-ok is-${stateOf(n)}">${n ? (n === 1 ? 'The last table' : n + ' tables') + ` for ${e(peopleWord())} ${n === 1 ? 'is' : 'are'} free at this time.` : 'This time has just filled up. Pick another.'}</p>`;
      part('summary').innerHTML = row('For', peopleWord()) + row('On', show(table.date, { weekday: 'long', month: 'long', day: 'numeric' })) + row('At', table.minute == null ? '' : clock(table.minute), 'Pick a time') + avail + (table.seat ? row('In', seatName()) : '') + (table.occasion ? row('Occasion', table.occasion) : '')
        + (table.people >= MANY ? `<p>For ${table.people}, a private hall may suit you better. <a href="restaurant.html?view=banquets">See the halls</a></p>` : '');
    }
    const details = () => [['Location', branch.name], ['Full name', person.name], ['Phone', person.phone], ['Email', person.email], ['Guest count', table.people], ['Preferred date', show(table.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })], ['Preferred start time', clock(table.minute)], ['Seating', seatName()], ['Occasion', table.occasion], ['Requests', person.notes]].filter(([, value]) => value).map(([name, value]) => `${name}: ${value}`).join('\n');
    // The booking rules the restaurant sets in its dashboard (Reservations → Booking & Deposit Rules).
    function policy() {
      let rules = { hold: 15, depositFrom: 8, deposit: 10, freeCancel: 2 };
      try { rules = { ...rules, ...(JSON.parse(localStorage.getItem('palace-booking-rules') || 'null')?.tables || {}) }; } catch { /* Defaults. */ }
      const deposit = table.people >= rules.depositFrom;
      return `<div class="rv3-policy"><strong>Good to know</strong><ul>
        <li>We hold your table for ${e(rules.hold)} minutes after your booking time.</li>
        ${deposit ? `<li>Parties of ${e(rules.depositFrom)} or more pay a $${e(rules.deposit)} per guest deposit ($${e(rules.deposit * table.people)} for ${e(table.people)}), taken off your bill.</li>` : `<li>No deposit for parties under ${e(rules.depositFrom)}.</li>`}
        <li>Free cancellation until ${e(rules.freeCancel)} hours before.${deposit ? ' After that, or if nobody comes, the deposit is kept.' : ''}</li></ul></div>`;
    }
    function drawFinish() {
      const status = R.status(branch);
      part('finish').innerHTML = ready
        ? `<div class="rv3-ready" tabindex="-1" role="status"><p class="rv3-say">“Hello, I’d like a table for ${table.people} on ${e(show(table.date, { weekday: 'long', month: 'long', day: 'numeric' }))} at ${clock(table.minute)}${table.seat ? ', in the ' + e(seatName().toLowerCase()) + ' if you can' : ''}. The name is ${e(person.name)}.”</p>
            ${person.notes ? `<p>Also mention: ${e(person.notes)}</p>` : ''}<a class="sx-btn sx-solid" href="${e(branch.reservationUrl)}">${icon('phone')}Call ${e(branch.phoneLabel)}</a>
            <div class="rv3-two"><button type="button" class="sx-btn" data-copy>Copy the details</button><button type="button" class="sx-btn" data-change>Change something</button></div>
            <button type="button" class="sx-btn" data-rehearse>Send to demo host</button>
            <p>Your request is ready to discuss by phone. No table has been booked.${status.state === 'closed' ? ' ' + e(status.label) + '.' : ''}</p></div>`
        : `<form class="rv3-form" novalidate><div class="rv3-two"><label><span>Full name</span><input name="name" autocomplete="name" maxlength="100" required value="${e(person.name)}"></label>
            <label><span>Phone</span><input name="phone" type="tel" autocomplete="tel" maxlength="30" required value="${e(person.phone)}"></label></div>
            <label><span>Email</span><input name="email" type="email" autocomplete="email" maxlength="150" required value="${e(person.email)}"></label>
            <label><span>Accessibility and other requests</span><input name="notes" maxlength="1200" placeholder="Optional" value="${e(person.notes)}"></label>
            <label class="rv3-agree"><input type="checkbox" name="agree"${person.agree ? ' checked' : ''} required><span>I agree to be contacted about this request.</span></label>
            <p class="rv3-missing" role="alert"></p>
            ${policy()}
            <button type="submit" class="sx-btn sx-solid">Review request</button><p>Availability is confirmed directly by the restaurant.</p></form>`;
    }
    function draw(changed = true) { // the drawn parts follow the table; the form keeps what was typed
      const held = main.contains(document.activeElement) ? document.activeElement : null, again = held && ['day', 'minute', 'seat', 'people', 'set'].find(key => held.dataset[key] !== undefined), box = held?.closest('[data-part]')?.dataset.part;
      const value = again && held.dataset[again];
      drawSentence(); drawDays(); drawTimes(); drawSeats(); drawSummary();
      if (ready && changed) { ready = false; drawFinish(); }
      if (again) part(box)?.querySelector(`[data-${again}="${value}"]`)?.focus({ preventScroll: true });
      keep();
    }
    function change(next) { // a time that's taken is not kept: the times list offers the nearest free ones instead
      Object.assign(table, next);
      tried = null;
      table.people = Math.min(400, Math.max(1, Math.round(table.people) || 1));
      if (next.date && table.minute != null && !timesOn(branch, table.date, now).includes(table.minute)) table.minute = null;
      if (table.minute != null && (big() || !left(table.minute))) { tried = table.minute; table.minute = null; }
      if (table.seat && !['open'].includes(areaState(table.seat, table.date, table.minute, table.people, now.date))) table.seat = '';
      draw();
    }
    drawFinish(); draw(false);

    main.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const { day, minute, seat, people } = button.dataset;
      if (day) { tried = null; change({ date: day }); }
      else if (minute && button.getAttribute('aria-disabled') === 'true') { tried = Number(minute); draw(false); part('times').querySelector('.rv3-near button, .rv3-near a')?.focus({ preventScroll: true }); }
      else if (minute) change({ minute: Number(minute) });
      else if (seat && button.getAttribute('aria-disabled') === 'true') return;
      else if (seat) change({ seat: table.seat === seat ? '' : seat });
      else if (people) change({ people: table.people + Number(people) });
      else if (button.hasAttribute('data-change')) { ready = false; drawFinish(); main.querySelector('.rv3-form input').focus(); }
      else if (button.hasAttribute('data-copy')) {
        const done = text => { button.textContent = text; setTimeout(() => { button.textContent = 'Copy the details'; }, 2200); };
        (navigator.clipboard?.writeText(details()) || Promise.reject()).then(() => done('Copied'), () => done('Copying is blocked here'));
      }
    });
    main.addEventListener('change', event => {
      const name = event.target.dataset.set, value = event.target.value;
      if (name === 'people') change({ people: Number(value) });
      else if (name === 'date' && value) { if (value >= now.date) change({ date: value }); else draw(false); }
      else if (name === 'minute') change({ minute: value === '' ? null : Number(value) });
      else if (name === 'occasion') change({ occasion: value });
    });
    main.addEventListener('input', event => { const { name, value, type, checked } = event.target; if (event.target.closest('.rv3-form') && name in person) person[name] = type === 'checkbox' ? checked : value.trimStart(); });
    main.addEventListener('click', event => {
      const button = event.target.closest('[data-rehearse]');
      if (!button) return;
      const ref = window.PalaceDemo.reserve({ ...table, name:person.name, notes:person.notes });
      button.outerHTML = `<a class="sx-btn" href="demo.html#tables">View ${ref} at the demo host stand</a>`;
    });
    main.addEventListener('submit', event => {
      event.preventDefault();
      const form = event.target, missing = form.querySelector('.rv3-missing');
      if (table.minute == null) { missing.textContent = 'Pick a time first.'; document.querySelector('#rv3Time').scrollIntoView({ block: 'center' }); part('times').querySelector('button')?.focus({ preventScroll: true }); return; }
      const wrong = [...form.elements].find(field => field.willValidate && (!field.validity.valid || field.required && field.type !== 'checkbox' && !field.value.trim()));
      if (wrong) { missing.textContent = { name: 'Please add your full name.', phone: 'Please add a phone number.', email: 'Please add a valid email address.', agree: 'Please agree to be contacted about this request.' }[wrong.name] || 'Please check this answer.'; wrong.focus(); return; }
      ready = true;
      drawFinish();
      main.querySelector('.rv3-ready').focus({ preventScroll: true });
    });
    // "Table for 6 on Saturday at 8" in the ask bar or the chat fills the page in too
    const heard = text => { const said = read(text, branch), next = {}; if (said.people) next.people = said.people; if (said.date >= now.date) next.date = said.date; if (said.minute != null && timesOn(branch, next.date || table.date, now).includes(said.minute)) next.minute = said.minute; if (Object.keys(next).length) change(next); };
    document.addEventListener('final:said', event => heard(event.detail));
    document.addEventListener('submit', event => { if (event.target.matches?.('#palaceChat .sx-say')) heard(event.target.elements.message?.value || ''); }, true);
    document.addEventListener('click', event => { const say = event.target.closest?.('#palaceChat [data-chat-say]'); if (say) heard(say.dataset.chatSay); }, true);
    // A page left open overnight offers only what is still ahead
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; const then = nowThere(branch); if (then.date === now.date && then.minute - now.minute < STEP) return; now = then; if (!timesOn(branch, table.date, now).length) table.date = firstDay(); if (!timesOn(branch, table.date, now).includes(table.minute) || !left(table.minute)) table.minute = null; draw(false); });
  }

  window.RestaurantViews = { ...window.RestaurantViews, reservations };
  window.finalTable = { timesOn, read, clock, free, demand, stateOf };

  /* palace.js runs on these pages too, and would draw the older table block over the combo section on Offers */
  const offers = window.RestaurantOffers;
  window.final?.continueChat?.(); // a conversation begun on another page goes on here: final.js
  if (offers) {
    const { mountTables } = offers;
    offers.mountTables = (host, options) => { if (!host.classList.contains('sx-meals')) mountTables(host, options); };
  }
})();
