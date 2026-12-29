(() => {
  const paths = {
    chef: 'M6 16a4 4 0 1 1 1-7 5 5 0 0 1 10 0 4 4 0 1 1 1 7v5H6zM9 16v2m3-2v2m3-2v2',
    home: 'm3 10 9-7 9 7m-2-2v13H5V8m5 13v-7h4v7',
    cart: 'M2 3h3l2 13h11l3-10H5m4 14h.01m8 0h.01',
    bag: 'M5 8h14l2 13H3zM8 11V7a4 4 0 1 1 8 0v4',
    food: 'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-4 2-5 7-5 11h5',
    calendar: 'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5',
    table: 'M3 11h18M6 11v9m12-9v9M3 5v3m18-3v3M8 7h8M12 3v4',
    cloche: 'M3 17h18M5 16a7 7 0 0 1 14 0m-7-7V6M3 21h18',
    people: 'M16 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3m20 0v-3a4 4 0 0 0-3-4M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m4-3a3 3 0 0 1 0 6',
    megaphone: 'm3 10 6-1 11-5v16L9 15l-6-1zm5 5 2 6m14-13v8',
    monitor: 'M3 4h18v13H3zm9 13v4m-4 0h8',
    report: 'M4 20v-6m5 6V9m5 11v-8m5 8V4',
    building: 'M3 21h18M5 21V4h10v17m0-11h4v11M8 8h1m2 0h1M8 12h1m2 0h1m-3 9v-5',
    link: 'm10 8 3-3a4 4 0 0 1 6 6l-3 3m-2 2-3 3a4 4 0 0 1-6-6l3-3m1 5 6-6',
    gear: 'm10 3-.6 2.5-2 .9-2.3-1.2-2 2 1.2 2.3-.9 2-2.4.5v3l2.5.6.9 2-1.2 2.3 2 2 2.3-1.2 2 .9.5 2.4h3l.6-2.5 2-.9 2.3 1.2 2-2-1.2-2.3.9-2 2.4-.6v-3l-2.5-.5-.9-2 1.2-2.3-2-2-2.3 1.2-2-.9L13 3zm4 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
    headset: 'M4 14v-3a8 8 0 0 1 16 0v3m-16 0h3v5H4zm13 0h3v5h-3zm3 5c0 2-3 3-6 3',
    menu: 'M3 6h18M3 12h18M3 18h18', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    search: 'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0zm-2 4 6 6', chevron: 'm6 9 6 6 6-6', next: 'm9 6 6 6-6 6',
    arrow: 'M3 12h17m-6-6 6 6-6 6', spark: 'M12 3c0 6-3 9-9 9 6 0 9 3 9 9 0-6 3-9 9-9-6 0-9-3-9-9zM4 3v4M2 5h4',
    coin: 'M21 7c0 2.5-4 4-9 4S3 9.5 3 7s4-4 9-4 9 1.5 9 4zm0 0v5c0 2.5-4 4-9 4s-9-1.5-9-4V7m0 5v5c0 2.5 4 4 9 4s9-1.5 9-4v-5',
    star: 'm12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9z',
    truck: 'M2 5h12v12H2zm12 5h4l4 4v3h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m13 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    car: 'm5 11 2-5h10l2 5m-15 0h16v6H4zm1 6v2m14-2v2M7 14h1m8 0h1',
    heat: 'M12 2c2 5-1 6 1 9 2 0 3-2 3-3 3 3 5 5 5 8a9 9 0 0 1-18 0c0-5 3-7 5-9 0 3 1 4 2 4 1-3 2-5 2-9z',
    bowl: 'M3 11h18a9 9 0 0 1-18 0zm14-1 4-6M8 20h8', box: 'm3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10',
    warning: 'm12 3 10 18H2zM12 9v5m0 3h.01', card: 'M3 5h18v14H3zm0 5h18m-15 5h4',
    tag: 'M3 4h8l9 9-7 7-10-9zm4 4h.01', plus: 'M12 7v10M7 12h10m5 0a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    pause: 'M9 8v8m6-8v8m7-4a10 10 0 1 1-20 0 10 10 0 0 1 20 0', play: 'M10 8.5v7l6-3.5zM22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8',
    send: 'm3 4 19 8-19 8 4-8zm4 8h15', clock: 'M12 7v5l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    sun: 'M12 4V2M5 6 3 4m16 2 2-2M4 12H2m20 0h-2m-4 0a4 4 0 1 0-8 0m10 3a3 3 0 0 0-5-2 4 4 0 1 0-5 6h10a2 2 0 0 0 0-4',
    check: 'm5 12 5 5L20 7', glass: 'M5 4h14l-7 8zm7 8v7m-4 0h8', gift: 'M4 10h16v10H4zm-1-4h18v4H3zm9 0v14M12 6c-1-3-5-3-5 0m5 0c1-3 5-3 5 0'
  };
  const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id] || paths.next}"/></svg>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  /* The next festival, a week or three out, with how ready the team is (Festival planner, festivals.js). */
  function festivalStrip(pageUrl, ticksFor, allowed) {
    const F = window.PalaceFestivals, looks = window.WebsiteLooks || {};
    if (!F || !allowed) return '';
    const next = F.current() || F.upcoming()[0];
    if (!next) return '';
    const ticks = ticksFor ? ticksFor(next.id) : 0;
    const total = next.plan.prep.length + 2, days = F.daysUntil(next.date), c = looks[next.look] || {};
    const when = days <= 0 ? 'is on now' : days === 1 ? 'is tomorrow' : `is in ${days} days`;
    return `<a class="od-fest" href="${esc(pageUrl('festivals') + '&fest=' + next.id)}" style="--fest-deep:${c.deep};--fest-gold:${c.gold}">
      <span class="od-fest-date" aria-hidden="true"><b>${esc(new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short' }).format(new Date(next.date + 'T12:00:00Z')))}</b>${Number(next.date.slice(8))}</span>
      <span class="od-fest-text"><strong>${esc(next.name)} ${when}</strong><small>${esc(next.plan.lift)} · ${ticks} of ${total} ready${F.followsFestivals() && F.current() === next ? ' · website in festival colors' : ''}</small></span>
      <span class="od-fest-go">Plan it ${icon('arrow')}</span></a>`;
  }
  const sample = {
    richmond: { name: 'Richmond Hill', sales: 248000, orders: 86, reservations: 18, events: 6, bookings: 14, waitlist: 3, tables: '6 / 20', temperature: '2°C', series: [1700,1920,2200,2470,2780,3290,2820], ontime: 94 },
    astoria: { name: 'Astoria', sales: 192000, orders: 72, reservations: 10, events: 3, bookings: 8, waitlist: 1, tables: '4 / 12', temperature: '3°C', series: [1300,1450,1630,1790,2100,2670,2210], ontime: 91 }
  };
  const methodIcon = { Pickup: 'bag', Curbside: 'car', Delivery: 'truck' };
  const stations = [['Tandoor','heat','orange'],['Curry','cloche','blue'],['Wok','bowl','purple'],['Appetizers','cloche','green'],['Packing','box','green']];
  function trend(values,labels,money) {
    const ceiling = Math.ceil(Math.max(...values) / 1000) * 1000 || 1000;
    const points = values.map((value, index) => [69 + index * 45, 137 - 123 * value / ceiling]);
    const grid = Array.from({length:5}, (_, index) => {
      const y = 14 + index * 30.75;
      return `<text x="0" y="${y + 4}">${money(ceiling * (1 - index / 4) * 100).split('.')[0]}</text><path d="M51 ${y}H364"/>`;
    }).join('');
    return `<svg class="od-trend-chart" viewBox="0 0 370 161" role="img" aria-label="Sample daily sales, ${values.map(value=>money(value*100)).join(', ')}">
      <g class="chart-grid">${grid}</g><g class="chart-bars">${points.map(([x,y]) => `<rect x="${x-16}" y="${Math.min(y+7,137)}" width="32" height="${Math.max(0,130-y)}" rx="4"/>`).join('')}</g>
      <polyline points="${points.map(point=>point.join(',')).join(' ')}"/>${points.map(([x,y], i)=>`<circle cx="${x}" cy="${y}" r="5"/><text x="${x}" y="155" text-anchor="middle">${labels[i]}</text>`).join('')}</svg>`;
  }
  const link = (url, label) => `<a class="od-card-link" href="${esc(url)}">${esc(label)}${icon('arrow')}</a>`;
  const title = (name, tail = '') => `<h2>${name}${tail ? ` <small>${tail}</small>` : ''}</h2>`;
  const card = (name, head, html) => `<section class="od-card ${name}"><header>${head}</header>${html}</section>`;
  const statusTone = order => order.tone === 'warn' ? 'red' : ['Ready','Checked in','Acknowledged'].includes(order.status) ? 'green' : 'blue';
  // A number links to its page only when this role may open that page.
  const stat = (label,value,detail,glyph,tone,url) => `<${url?'a':'div'} class="od-stat tone-${tone}"${url?` href="${esc(url)}"`:''}><span class="od-stat-icon">${icon(glyph)}</span><span><small>${label}</small><strong>${value}</strong><em>${detail}</em></span></${url?'a':'div'}>`;
  // Events in the next week (today first): what the floor and kitchen must get ready, and what is still missing
  function eventsAhead(pageUrl, can) {
    const E = window.PalaceEvents, P = window.PalaceEventPlan;
    const PAGES = ['banquets', 'ballroom', 'decor', 'catering'];
    if (!E || !PAGES.some(can)) return '';
    // Each event opens on its own service's page; one this role can't open goes to the first events page it can
    const hrefOf = row => can(E.SERVICES[row.service].page) ? pageUrl(E.SERVICES[row.service].page) + '&request=' + encodeURIComponent(row.id) : pageUrl(PAGES.find(can)) + '&view=day';
    const today = E.iso(0), week = E.iso(7);
    const rows = E.all().filter(row => ['Deposit paid', 'Confirmed'].includes(row.status) && row.date >= today && row.date <= week).sort((a, b) => a.date.localeCompare(b.date) || (a.slot || a.time || '').localeCompare(b.slot || b.time || '')).slice(0, 4);
    if (!rows.length) return '';
    const dayName = date => date === today ? 'Today' : date === E.iso(1) ? 'Tomorrow' : new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const tiles = rows.map(row => {
      const c = P?.countInfo(row), next = P?.nextDue(row), sent = P?.sheet(row).sentAt;
      const flags = [
        c && c.final == null && c.due ? [c.locked ? 'red' : 'gold', c.locked ? 'Final count overdue' : 'Final count due ' + dayName(c.due)] : null,
        next ? [next.state === 'late' ? 'red' : 'gold', (next.state === 'late' ? 'Overdue ' : 'Due ') + money0(next.owed)] : ['green', 'Paid in full'],
        P && !sent ? ['slate', 'Event sheet not sent'] : null
      ].filter(Boolean);
      const where = row.hall ? E.hallName(row.hall) : row.fulfil === 'delivery' ? 'Delivery' : 'Pickup';
      return `<li><a href="${esc(hrefOf(row))}"><span class="od-ev-day${row.date === today ? ' is-today' : ''}">${esc(dayName(row.date))}<small>${esc(row.slot ? E.slotName(row.slot)?.name || '' : row.time ? new Date('2000-01-01T' + row.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '')}</small></span>
        <strong>${esc(row.title)}</strong><small>${esc((row.guests || 0) + ' guests · ' + where + ' · ' + (E.TEAM[row.lead]?.name || ''))}</small>
        <span class="od-ev-flags">${flags.map(([tone, label]) => `<em class="tone-${tone}">${esc(label)}</em>`).join('')}</span></a></li>`;
    }).join('');
    return card('od-events-card', title('Events this week') + link(pageUrl(PAGES.find(can)) + '&view=day', 'Event day'), `<ul class="od-ev-list">${tiles}</ul>`);
  }
  let money0 = cents => '$' + Math.round(cents / 100);
  function render(context) {
    const { branchId, branchName, person, orders, alerts, sampleMode, locations, range, pending, money, pageUrl, queueUrl, openingHours, paused, stages, insightsOpen } = context;
    money0 = cents => money(cents).replace(/\.00$/, '');
    const snapshot = sample[branchId];
    const total = snapshot?.sales || 0;
    const count = snapshot?.orders || 0;
    const reservationCount = snapshot?.reservations || 0;
    const stationCounts = Object.fromEntries(stations.map(([name]) => [name, stages[name] || 0]));
    const days = snapshot?.series || [0,0,0,0,0,0,0];
    const labels = range === 'Today' ? ['Noon','2 PM','4 PM','6 PM','8 PM','10 PM','Close']
      : range === 'Last 30 days' ? ['1–4','5–8','9–12','13–16','17–20','21–24','25–30']
        : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const series = range === 'Today' ? [.08,.1,.1,.17,.24,.21,.1].map(share=>total * share / 100)
      : range === 'Last 30 days' ? days.map(value=>Math.round(value * 4.1)) : days;
    const sum = series.reduce((all,value)=>all+value,0);
    const periodOrders = range === 'Today' ? count : snapshot ? Math.round(sum / (total / count / 100)) : 0;
    const now = new Date(), zone = { timeZone: 'America/New_York' };
    const date = new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',...zone}).format(now);
    const weekday = new Intl.DateTimeFormat('en-US',{weekday:'short',...zone}).format(now);
    const hour = Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',...zone}).format(now));
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const first = String(person || 'there').split(' ')[0];
    // Today against the same day last week (sample week in `sample`), the comparison an owner checks first.
    const lastWeek = (days[(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(weekday) + 7) % 7] || 0) * 100;
    const average = count ? total / count : 0;
    const change = (today, before) => {
      if (!before) return '';
      const pct = Math.round((today - before) / before * 100);
      return `<b class="${pct >= 0 ? 'up' : 'down'}">${pct >= 0 ? '▲' : '▼'} ${Math.abs(pct)}%</b> vs last ${weekday}`;
    };
    const booked = context.bookings || [];
    const covers = booked.reduce((all, item) => all + Number(item.party || 0), 0);
    const can = context.allowed || (() => true);
    const overviewMetrics = [
      ['Net sales',money(total),change(total,lastWeek),'coin','teal',can('reports')?pageUrl('reports'):''],
      ['Orders',count,change(count,average ? Math.round(lastWeek / average) : 0),'bag','teal',can('orders')?queueUrl():''],
      ['Guests booked',covers,`${booked.length} reservations${pending ? ` · ${pending} to confirm` : ''}`,'people','teal',can('reservations')?pageUrl('reservations'):''],
      ['Avg. order',money(average),`${snapshot?.ontime || 0}% of orders on time`,'star','teal',can('reports')?pageUrl('reports'):'']
    ];
    const featured = [['Butter Chicken','sample-butter-chicken',128,179200],['Chicken Biryani','dishes-wine',96,134400],['Tandoori Chicken','tandoori-chicken',74,118400],['Vegetable Samosa','samosa',62,31000],['Mango Lassi','sample-mango-lassi',58,8700]];
    // Four everyday actions, as one quiet row under the greeting; everything else is in the sidebar.
    const quick = [['menu','Menu item','plus'],['offers','Offer','tag'],['reservations','Reservation','calendar'],['pause','Pause ordering','pause']].filter(([id])=>id==='pause'||can(id));
    const next = context.nextReservations || [];
    return `<section class="od-welcome" aria-labelledby="welcomeTitle"><div><h1 id="welcomeTitle">${greeting}, ${esc(first)}</h1>
          <p class="od-welcome-details"><time>${date}</time><span>Open ${esc(openingHours)}</span><small class="chip ${paused ? 'warn' : 'good'}">${paused ? 'Ordering paused' : 'Accepting orders'}</small></p>
          <div class="od-quick-grid" aria-label="Quick actions">${quick.map(([id,label,glyph])=>id==='pause' ? `<button type="button" data-ordering>${icon(paused?'play':glyph)}${paused?'Resume ordering':label}</button>` : `<a data-owner-module="${id}" href="${esc(pageUrl(id)+(id==='menu'||id==='reservations'?'&new=1':''))}">${icon(glyph)}${label}</a>`).join('')}</div></div>
        <div class="od-welcome-actions"><a class="btn brass od-primary-action" href="${esc(queueUrl())}">${icon('cart')}View live orders</a></div></section>
      <div class="od-overview">
        <a class="od-mobile-orders" href="${esc(queueUrl())}">${icon('cart')} View live orders</a>
        ${festivalStrip(pageUrl, context.festivalTicks, context.festivals)}
        <h2 class="od-section-title">Today so far</h2>
        <div class="od-metrics">${overviewMetrics.map(row=>stat(...row)).join('')}</div>
        <!-- What needs a decision now, and who is arriving next, before the live boards. -->
        <div class="od-grid-bottom">
          ${card('od-attention',title(`Needs you now`)+(alerts.length?`<span class="od-count">${alerts.length}</span>`:'')+`<button type="button" class="od-card-link" data-open-alerts>All alerts</button>`,alerts.length ? `<ul>${alerts.slice(0,5).map(item=>`<li><a href="${esc(item.href)}">${icon(item.icon||'warning')}<strong>${esc(item.label)}</strong><small>${esc(item.detail)}</small>${icon('next')}</a></li>`).join('')}</ul>` : '<p class="od-empty">All clear. Nothing is waiting for you.</p>')}
          ${card('od-next-card',title('Next reservations')+link(pageUrl('reservations'),'All reservations'),
            next.length ? `<ul class="od-next-list">${next.map(item=>`<li><a href="${esc(pageUrl('reservations')+'&res='+encodeURIComponent(item.id))}"><time>${esc(item.time)}</time><strong>${esc(item.name)}</strong><small>${esc(item.party)} guests${item.table ? ' · ' + esc(item.table) : ''}</small><span class="od-status tone-${esc(item.tone)}">${esc(item.status)}</span></a></li>`).join('')}</ul>` : '<p class="od-empty">No more reservations today.</p>')}
        </div>
        ${eventsAhead(pageUrl, can)}
        <div class="od-grid-primary">
          ${card('od-orders-card',title('Live orders',sampleMode ? '(Demo shift)' : '(Review session)')+link(queueUrl(),'All orders'),
            `${orders.length ? `<ul class="od-board-rows">${orders.slice(0,4).map(order=>`<li><a href="${esc(queueUrl('&order='+encodeURIComponent(order.id)))}"><span><strong>#${esc(order.id)}</strong><small>${esc(order.created)}</small></span><span class="od-order-guest">${icon(methodIcon[order.method])}<b>${esc(order.guest)}</b></span><span class="od-order-method">${esc(order.method)}</span><strong>${money(order.amount)}</strong><span class="od-status tone-${statusTone(order)}">${esc(order.status)}${order.timer ? `<small>${esc(order.timer)}</small>` : ''}</span>${icon('next')}</a></li>`).join('')}</ul>` : '<p class="od-empty">No orders in progress.</p>'}`)}
          ${card('od-kitchen-card',title('Kitchen')+link(pageUrl('kitchen'),'Kitchen display'),
            `<ul class="od-station-list">${stations.map(([name,glyph])=>`<li>${icon(glyph)}<strong>${name}</strong><progress max="${Math.max(4,stationCounts[name])}" value="${stationCounts[name]}" aria-label="${name} workload"></progress><small>${stationCounts[name]} ${name==='Packing'?'ready':'cooking'}</small></li>`).join('')}</ul>`)}
        </div>
        <!-- Sales, top dishes and branch numbers fold away; Reports has the full picture. -->
        <details class="od-insights" id="odInsights"${insightsOpen ? ' open' : ''}><summary>${icon('report')}<span><strong>More insights</strong><small>Sales trend · Top dishes · Branch performance</small></span></summary>
        <div class="od-grid-secondary">
          ${card('od-sales-card',title('Sales Trend')+`<label><span class="sr-only">Sales period</span><select id="salesRange">${['Today','Last 7 days','Last 30 days'].map(name=>`<option${name===range?' selected':''}>${name}</option>`).join('')}</select></label>`,
            `<div class="od-sales-detail">${trend(series,labels,money)}<dl>${[[money(sum*100),'Net sales'],[periodOrders,'Orders'],[money(periodOrders ? sum*100/periodOrders : 0),'Avg. order value'],[(snapshot?.ontime||0)+'%','On-time fulfilment']].map(([value,label])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></div>`)}
          ${card('od-top-dishes',title('Top Menu Items','(by sales)')+link(pageUrl('reports'),'View report'),
            `<ul class="od-compact-list">${snapshot ? featured.map(([name,photo,orders,sales])=>`<li><img src="resimages/rip/${photo}.webp" alt="" width="52" height="35"><strong>${name}</strong><small>${Math.round(orders*(branchId==='richmond'?1:.73))} orders</small><b>${money(sales*(branchId==='richmond'?1:.73)).split('.')[0]}</b></li>`).join('') : ''}</ul>`)}
          ${card('od-branch-card',title('Branch Performance')+`<label><span class="sr-only">Branch performance scope</span><select id="performanceRange"><option>All branches</option><option${locations==='Current branch'?' selected':''}>Current branch</option></select></label>`,
            `<table class="od-branch-table"><thead><tr><th>Location</th><th>Sales</th><th>Orders</th></tr></thead><tbody>${Object.entries(sample).filter(([id])=>locations!=='Current branch'||id===branchId).map(([id,item])=>`<tr${id===branchId?' class="current"':''}><th scope="row"><button type="button" data-branch-select="${id}">${icon('pin')}${item.name}</button></th><td>${money(item.sales).split('.')[0]}</td><td>${item.orders}</td></tr>`).join('')}</tbody></table>`)}
        </div></details>
        <p class="sample-note"><span class="sample-dot"></span> Demo workspace · Sample metrics · No live provider connection</p>
      </div>`;
  }
  Object.assign(window, { OwnerOverview: { icon, sample, render } });
})();
