/* Restaurant OS screens added after the blueprint review (work/restaurant-os-blueprint-frontend-coverage.md).
   Each page is the restaurant-facing UI for a blueprint requirement whose server side comes later:

     pos            POS & kitchen connection: native, external or hybrid; which system is in charge; missed-order fallback (13)
     qr             Tables & QR ordering: table sessions, one QR per table, revoke and regenerate (15.3)
     booking-rules  Holds, deposits and cancellation rules for tables, halls and catering quotes (16)
     menu-versions  Published menu versions, the unpublished draft, compare and restore (15.1)
     privacy        Guest data requests: export, delete, correct (17.1, 23.3)
     forecast       Expected orders and covers for the next 7 days, with staffing and prep (18.2)
     ledger         Double-entry ledger for every payment, tip, tax, fee and refund (14)
     ai-activity    What the assistant did, for whom, and who approved it (18.5)
     agent-access   Outside AI agents and API keys: scopes, limits, approvals, revocation, audit (19)
     redeem         Counter redemption of rewards by QR or code, with a points ledger (17.2)

   Everything here is demo data kept in the dashboard's local state. */
(() => {
  const S = window.OwnerSuite;
  if (!S) return;
  const { esc, icon, day, uid, amount, field, checkbox, form, action, submit, link, pill, panel, page, tabs, metrics, list, empty, table, ui, store, save, log, modal, close, csv, locationUrl, tab } = S;
  const env = () => S.env();
  const split = (left, right, style = '') => `<div class="suite-split ${style}"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const toggle = (cmd, value, on, label) => `<button type="button" class="os-switch" role="switch" aria-checked="${Boolean(on)}" aria-label="${esc(label)}" data-suite-action="${cmd}" data-value="${esc(value)}"><i></i></button>`;
  const note = (text, tone = '') => `<p class="adm-note ${tone}">${icon(tone === 'good' ? 'spark' : 'warning')} <span>${text}</span></p>`;
  const clock = iso => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const dateLabel = iso => new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const minutesAgo = n => new Date(Date.now() - n * 60000).toISOString();
  const params = () => new URLSearchParams(location.search);
  const person = () => document.querySelector('.od-user strong, .od-profile strong')?.textContent?.trim() || 'Raj Patel';

  /* ------------------------------------------------------------------ POS & kitchen connection (blueprint 13) */
  const posSeed = () => ({
    mode: 'native',
    providers: [
      ['toast', 'Toast', 'Orders into Toast, menu and sold-out sync', 'Not connected'],
      ['square', 'Square for Restaurants', 'Orders into Square, menu and sold-out sync', 'Not connected'],
      ['clover', 'Clover', 'Orders into Clover; menu sync one way', 'Not connected'],
      ['lightspeed', 'Lightspeed Restaurant', 'Orders into Lightspeed', 'Not connected']
    ].map(([id, name, does, status]) => ({ id, name, does, status })),
    owner: { menu: 'Restaurant OS', instore: 'POS', tickets: 'Restaurant OS', soldout: 'Restaurant OS', payments: 'Stripe', guests: 'Restaurant OS', inventory: 'POS' },
    missed: [],
    log: [
      [minutesAgo(3), 'Order RH-1851 sent to the kitchen', 'Delivered'],
      [minutesAgo(9), 'Sold-out: Lamb Chops sent to website, app and delivery apps', 'Delivered'],
      [minutesAgo(26), 'Menu prices checked against the POS', 'Conflict: Mango Lassi $4.95 in POS, $5.95 online'],
      [minutesAgo(64), 'Morning menu sync', 'Delivered']
    ].map(([at, what, result], i) => ({ id: 'SY-' + (40 - i), at, what, result }))
  });
  const OWNERS = [['menu', 'Online menu & prices'], ['instore', 'In-store orders'], ['tickets', 'Kitchen tickets'], ['soldout', 'Sold-out items'], ['payments', 'Payment status'], ['guests', 'Guests & loyalty'], ['inventory', 'Stock counts']];
  function pos() {
    const d = store('pos', posSeed);
    const modes = [
      ['native', 'Restaurant OS kitchen', 'Orders go to the kitchen screens and printers built into Restaurant OS. No other system needed.'],
      ['external', 'Your POS', 'Orders go into your POS (Toast, Square, Clover…). The POS prints tickets and keeps in-store sales.'],
      ['hybrid', 'Both', 'Online, app and QR orders use the Restaurant OS kitchen. Your POS keeps dine-in and counter sales. Menu and sold-out stay in sync.']
    ];
    const conflict = d.log.find(row => row.result.startsWith('Conflict'));
    return page('POS & Kitchen Connection', 'Choose how orders reach the kitchen, which system is in charge of what, and what happens if an order doesn’t arrive.', 'chef',
      link(locationUrl('integrations'), 'All integrations'),
      metrics([['Kitchen setup', modes.find(([id]) => id === d.mode)[1], 'chef', 'purple'], ['Orders sent today', '86', 'send', 'blue'], ['Reached the kitchen', '100%', 'spark', 'green'], ['Paid but not in kitchen', String(d.missed.length), 'warning', d.missed.length ? 'red' : 'green']]) +
      panel('How Orders Reach the Kitchen', `<div class="plus-cards" role="radiogroup" aria-label="Kitchen setup">${modes.map(([id, name, copy]) => `<button type="button" role="radio" class="plus-card" aria-checked="${d.mode === id}" data-suite-action="pos-mode" data-value="${id}"><strong>${esc(name)}</strong>${d.mode === id ? pill('In use', 'green') : ''}<small>${esc(copy)}</small></button>`).join('')}</div>
        ${d.mode !== 'native' && !d.providers.some(p => p.status === 'Connected') ? note('<strong>Connect a POS below.</strong> Until then orders keep going to the Restaurant OS kitchen, so nothing is lost.') : ''}`) +
      split(
        panel('Point-of-Sale Systems', table(['POS', 'What it does', 'Status', ''], d.providers.map(p => ({ id: p.id, cells: [`<strong>${esc(p.name)}</strong>`, esc(p.does), pill(p.status, p.status === 'Connected' ? 'green' : p.status === 'Testing' ? 'gold' : 'slate'), p.status === 'Not connected' ? action('pos-connect', 'Connect', 'os-small', { 'data-value': p.id }) : action('pos-disconnect', 'Disconnect', 'os-small', { 'data-value': p.id })] })), { paginate: false }) +
          `<p class="adm-muted">Each POS offers different features. We show only what yours supports.</p>`) +
        panel('If an Order Doesn’t Reach the Kitchen', list([['Try again', '3 times over 2 minutes', 'clock'], ['Alert the manager', 'Text and dashboard alert after 2 minutes', 'bell'], ['Backup', 'Print the ticket at the counter printer', 'box']]) +
          (d.missed.length ? table(['Order', 'Paid', 'Problem', ''], d.missed.map(m => ({ id: m.id, cells: [`<strong>${esc(m.id)}</strong>`, amount(m.total), esc(m.problem), action('missed-resend', 'Send Again', 'os-small os-primary', { 'data-value': m.id }) + action('missed-print', 'Print', 'os-small', { 'data-value': m.id })] })), { paginate: false })
            : `<p class="os-empty">Every paid order reached the kitchen.</p>`), action('missed-demo', 'Show a missed order')),
        panel('Which System Is in Charge', `<form data-suite-form="pos-owner" class="suite-form"><div class="os-table-wrap"><table class="os-table"><thead><tr><th scope="col">Information</th><th scope="col">In charge</th></tr></thead><tbody>
          ${OWNERS.map(([key, name]) => `<tr><th scope="row">${esc(name)}</th><td><label class="field"><span class="os-sr">${esc(name)} is kept by</span><select name="${key}">${(key === 'payments' ? ['Stripe'] : ['Restaurant OS', 'POS']).map(v => `<option${d.owner[key] === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label></td></tr>`).join('')}
          </tbody></table></div><p class="adm-muted">One system owns each item, so two systems never overwrite each other.</p><div class="suite-actions">${submit('Save')}</div></form>`) +
        panel('Sync Log', `${conflict ? note(`<strong>Price conflict.</strong> ${esc(conflict.result.replace('Conflict: ', ''))}. Choose which price is right.`) + `<div class="suite-actions">${action('conflict', 'Keep $5.95 (online)', 'os-small', { 'data-value': 'online' })}${action('conflict', 'Use $4.95 (POS)', 'os-small', { 'data-value': 'pos' })}</div>` : ''}` +
          table(['Time', 'What', 'Result'], d.log.map(row => ({ id: row.id, cells: [esc(clock(row.at)), esc(row.what), pill(row.result.startsWith('Conflict') ? 'Conflict' : row.result, row.result.startsWith('Conflict') ? 'red' : 'green')] })), { limit: 5 }))
      ));
  }
  function posAct(cmd, value) {
    const d = store('pos', posSeed);
    if (cmd === 'pos-mode') { d.mode = value; save(value === 'native' ? 'Orders go to the Restaurant OS kitchen.' : value === 'external' ? 'Orders will go into your POS once it is connected.' : 'Online orders use the Restaurant OS kitchen; your POS keeps in-store sales.'); }
    if (cmd === 'pos-connect') {
      const p = d.providers.find(item => item.id === value);
      modal('Connect ' + p.name, `<ol class="plus-steps"><li><strong>Sign in to ${esc(p.name)}</strong><small>You approve Restaurant OS in ${esc(p.name)}’s own window.</small></li><li><strong>Choose the location</strong><small>Richmond Hill</small></li><li><strong>Match your menu</strong><small>We match dishes by name and price, and show any we can’t.</small></li><li><strong>Send a test order</strong><small>It prints in your kitchen marked TEST.</small></li></ol>
        ${form('pos-connect', `<input type="hidden" name="id" value="${esc(p.id)}">` + checkbox('agree', 'I have admin access to this POS', false), submit('Start Connection'))}`);
    }
    if (cmd === 'pos-disconnect') { d.providers.find(item => item.id === value).status = 'Not connected'; save('POS disconnected. Orders go to the Restaurant OS kitchen.'); }
    if (cmd === 'missed-demo') { d.missed = [{ id: 'RH-' + (1900 + d.missed.length), total: 42.6, problem: 'Kitchen printer offline' }, ...d.missed]; save('Sample: a paid order did not reach the kitchen.'); }
    if (cmd === 'missed-resend') { d.missed = d.missed.filter(m => m.id !== value); d.log.unshift({ id: uid('SY'), at: new Date().toISOString(), what: `Order ${value} sent again`, result: 'Delivered' }); save(`${value} reached the kitchen.`); }
    if (cmd === 'missed-print') { d.missed = d.missed.filter(m => m.id !== value); d.log.unshift({ id: uid('SY'), at: new Date().toISOString(), what: `Order ${value} printed at the counter`, result: 'Delivered' }); save(`${value} printed at the counter.`); }
    if (cmd === 'conflict') { const row = d.log.find(r => r.result.startsWith('Conflict')); if (row) row.result = value === 'online' ? 'Resolved: kept $5.95' : 'Resolved: now $4.95 online'; save('Price conflict resolved.'); }
  }
  function posSubmit(name, data) {
    const d = store('pos', posSeed);
    if (name === 'pos-owner') { Object.assign(d.owner, Object.fromEntries(data)); save('Saved who is in charge of what.'); }
    if (name === 'pos-connect') {
      if (!data.get('agree')) { env().error('Tick the box to confirm you have admin access.'); return; }
      const p = d.providers.find(item => item.id === data.get('id'));
      p.status = 'Testing';
      d.log.unshift({ id: uid('SY'), at: new Date().toISOString(), what: `${p.name}: test order sent`, result: 'Delivered' });
      close(); save(`${p.name} is connected in test mode. Check the TEST ticket in your kitchen.`);
    }
  }
  S.register('pos', { title: 'POS & Kitchen Connection', render: pos, act: posAct, submit: posSubmit });

  /* ------------------------------------------------------------------ Tables & QR ordering (blueprint 15.3) */
  const STATES = { free: ['Free', 'slate'], seated: ['Seated', 'blue'], ordering: ['Ordering', 'purple'], served: ['Food served', 'green'], bill: ['Bill requested', 'gold'], help: ['Needs a server', 'red'] };
  const AREAS = ['Main Hall', 'Window', 'Patio', 'Private'];
  const MEAL = 90; // minutes a table usually takes; past it the time bar turns amber
  const STEPS = [['seated', 'Seated'], ['ordering', 'Ordered'], ['served', 'Food served'], ['bill', 'Bill']];
  const FLOOR = [['all', 'All tables'], ['attention', 'Needs you'], ['dining', 'Dining'], ['free', 'Free']];
  const asking = t => t.state === 'help' || t.state === 'bill' && !t.brought; // waiting on a person
  const labelOf = t => t.state === 'bill' && t.brought ? ['Bill on table', 'gold'] : STATES[t.state];
  const since = iso => Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  const duration = min => min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ' ' + (min % 60) + ' min' : ''}`;
  const qrSeed = () => ({
    tables: Array.from({ length: 20 }, (_, i) => {
      const n = i + 1, pattern = ['free', 'served', 'ordering', 'free', 'bill', 'seated', 'free', 'help', 'served', 'free', 'free', 'ordering', 'free', 'served', 'free', 'free', 'seated', 'free', 'free', 'free'][i];
      return { n, area: n <= 8 ? 'Main Hall' : n <= 12 ? 'Window' : n <= 16 ? 'Patio' : 'Private', seats: n % 5 === 0 ? 6 : n % 3 === 0 ? 2 : 4, state: pattern,
        guests: pattern === 'free' ? 0 : Math.min(n % 5 === 0 ? 6 : n % 3 === 0 ? 2 : 4, 2 + (n % 4)), since: pattern === 'free' ? null : minutesAgo(12 + n * 3), asked: ['help', 'bill'].includes(pattern) ? minutesAgo(2 + n % 5) : null, sample: true, total: pattern === 'free' || pattern === 'seated' ? 0 : 38 + n * 7.35,
        rounds: pattern === 'free' || pattern === 'seated' ? [] : [['Butter Chicken', 'Garlic Naan ×2', 'Mango Lassi'], ...(n % 2 ? [['Gulab Jamun ×2']] : [])],
        code: 'T' + String(n).padStart(2, '0') + '-' + (4200 + n * 37).toString(36).toUpperCase(), scans: 30 + ((n * 17) % 60), codeStatus: 'Active', created: '2026-11-02' };
    }),
    other: [
      { id: 'pickup', name: 'Counter pickup', for: 'Order ahead for pickup', code: 'PICK-RH', scans: 412, status: 'Active' },
      { id: 'window', name: 'Front window menu', for: 'Opens the menu', code: 'MENU-RH', scans: 238, status: 'Active' },
      { id: 'flyer', name: 'Diwali flyer', for: 'Campaign: Diwali sweets pre-order', code: 'DIWALI26', scans: 96, status: 'Ended' }
    ],
    settings: { order: true, pay: true, call: true, bill: true, auto: false, idle: true }
  });
  // A print-ready QR picture for the preview. The pattern is drawn from the code; the live server prints the scannable one.
  function qrArt(code, size = 84) {
    let seed = [...code].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
    const cells = [], N = 21, finder = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rnd() > .52) cells.push(`M${x} ${y}h1v1h-1z`);
    const eye = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
    return `<svg class="plus-qr" viewBox="-1 -1 23 23" width="${size}" height="${size}" role="img" aria-label="QR code ${esc(code)}"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><path fill-rule="evenodd" fill="#13284b" d="${eye(0, 0)}${eye(14, 0)}${eye(0, 14)}${cells.join('')}"/></svg>`;
  }
  // Sample tables seated days ago in a saved preview are seated again, so times stay believable; nobody sits at more seats than the table has
  function fresh(d) {
    for (const t of d.tables) {
      if (t.state === 'free') continue;
      t.guests = Math.max(1, Math.min(t.seats, t.guests || 1));
      if (!t.since || since(t.since) > 300) t.since = minutesAgo(12 + t.n * 3);
      if (asking(t) && (!t.asked || since(t.asked) > 60)) t.asked = minutesAgo(2 + t.n % 5);
    }
    return d;
  }
  const inGroup = (t, group) => group === 'all' || (group === 'attention' ? asking(t) : group === 'free' ? t.state === 'free' : t.state !== 'free');
  function tableCard(t, picked) {
    const [label, tone] = labelOf(t), busy = t.state !== 'free', min = busy ? since(t.since) : 0;
    const seats = Array.from({ length: t.seats }, (_, i) => `<i${i < t.guests ? ' class="on"' : ''}></i>`).join('');
    return `<button type="button" class="plus-table state-${t.state}${min > MEAL ? ' is-long' : ''}" data-suite-action="select" data-value="T${t.n}" aria-pressed="${picked}"
        aria-label="Table ${t.n}, ${esc(label)}, ${busy ? `${t.guests} of ${t.seats} seats, ${duration(min)}${t.total ? ', bill ' + esc(amount(t.total)) : ''}` : t.seats + ' seats'}">
        <span class="plus-t-head"><span class="plus-t-num"><small>Table</small>${t.n}</span><span class="plus-t-state tone-${tone}">${esc(label)}</span></span>
        <span class="plus-t-seats" aria-hidden="true">${seats}<small>${busy ? `${t.guests}/${t.seats}` : t.seats + ' seats'}</small></span>
        ${busy ? `<span class="plus-t-meta"><span>${icon('clock')}${duration(min)}</span>${t.total ? `<strong>${esc(amount(t.total))}</strong>` : '<em>No order yet</em>'}</span>
        <span class="plus-t-bar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(min / MEAL * 100))}%"></i></span>`
        : `<span class="plus-t-meta"><em>Ready for guests</em></span>`}
      </button>`;
  }
  function tableDetail(t) {
    const [label, tone] = labelOf(t), busy = t.state !== 'free', step = STEPS.findIndex(([id]) => id === (t.state === 'help' ? 'served' : t.state));
    const head = pill(label, tone) + action('close-detail', '×', '', { 'aria-label': 'Close table details' });
    if (!busy) return panel(`Table ${t.n} · ${t.area}`, `<p class="plus-free-line">Free · ${t.seats} seats · code ${esc(t.code)}</p>` +
      form('table-seat', `<input type="hidden" name="n" value="${t.n}">` + field('guests', 'Guests', String(Math.min(2, t.seats)), Array.from({ length: t.seats }, (_, i) => [String(i + 1), `${i + 1} ${i ? 'guests' : 'guest'}`])), submit('Seat guests')) +
      `<div class="suite-actions">${action('qr-print', 'Print table code', '', { 'data-value': 'T' + t.n })}<a class="btn" href="order-flow.html?table=${t.n}" target="_blank" rel="noopener">Try it as a guest</a></div>`, head, 'suite-detail plus-detail');
    const next = { seated: ['table-step', 'Order taken', 'ordering'], ordering: ['table-step', 'Food served', 'served'], served: ['table-step', 'Bring the bill', 'bill'], bill: t.brought ? ['table-close', 'Paid · close table', ''] : ['table-clear', 'Bill brought', ''], help: ['table-clear', 'Server is on the way', ''] }[t.state];
    const ask = asking(t) ? `<p class="plus-ask tone-${tone}">${icon('bell')}<span><strong>${t.state === 'help' ? 'Asked for a server' : 'Asked for the bill'}</strong> ${duration(since(t.asked))} ago</span></p>` : '';
    return panel(`Table ${t.n} · ${t.area}`, ask +
      `<ol class="plus-steps-line" aria-label="Where this table is">${STEPS.map(([, name], i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}"${i === step ? ' aria-current="step"' : ''}>${esc(name)}</li>`).join('')}</ol>` +
      `<dl class="plus-facts"><div><dt>Guests</dt><dd>${t.guests} of ${t.seats} seats</dd></div><div><dt>Seated</dt><dd>${esc(clock(t.since))} · ${duration(since(t.since))}</dd></div><div><dt>Bill so far</dt><dd>${esc(amount(t.total))}</dd></div><div><dt>Table code</dt><dd>${esc(t.code)}</dd></div></dl>` +
      `<h3 class="adm-sub">Orders from the table</h3>${t.rounds.length ? `<ol class="plus-rounds">${t.rounds.map((r, i) => `<li><strong>Round ${i + 1}</strong> ${esc(r.join(', '))}</li>`).join('')}</ol>` : empty('No orders yet.')}` +
      `<div class="suite-actions">${action(next[0], next[1], 'os-primary', { 'data-value': t.n + (next[2] ? ':' + next[2] : '') })}${t.state === 'bill' && t.brought ? '' : action('table-close', 'Close table', '', { 'data-value': t.n })}</div>`, head, 'suite-detail plus-detail');
  }
  function qr() {
    const d = fresh(store('qr', qrSeed)), group = tab('sessions');
    const open = d.tables.filter(t => t.state !== 'free'), asks = d.tables.filter(asking).sort((a, b) => Date.parse(a.asked) - Date.parse(b.asked));
    const floor = FLOOR.some(([id]) => id === ui().floor) ? ui().floor : 'all';
    const picked = d.tables.find(t => 'T' + t.n === ui().selected) || null;
    const count = id => d.tables.filter(t => inGroup(t, id)).length;
    const chips = `<div class="plus-chips" role="group" aria-label="Show tables">${FLOOR.map(([id, name]) => `<button type="button" class="plus-chip chip-${id}" data-suite-action="qr-floor" data-value="${id}" aria-pressed="${floor === id}">${esc(name)} <b>${count(id)}</b></button>`).join('')}
      <span class="plus-legend" aria-hidden="true">${['seated', 'ordering', 'served', 'bill', 'help'].map(id => `<span class="tone-${STATES[id][1]}">${id === 'bill' ? 'Bill' : STATES[id][0]}</span>`).join('')}</span></div>`;
    const now = asks.length ? `<section class="plus-now" aria-label="Tables that need you now"><h3>${icon('bell')} Needs you now</h3><ul>${asks.map(t => `<li class="state-${t.state}">
        <button type="button" class="plus-now-what" data-suite-action="select" data-value="T${t.n}"><strong>Table ${t.n} <small>· ${t.area}</small></strong><span>${t.state === 'help' ? 'Needs a server' : 'Wants the bill'} · waiting ${duration(since(t.asked))}</span></button>
        ${action('table-clear', t.state === 'help' ? 'On my way' : 'Bill brought', 'os-small os-primary', { 'data-value': t.n })}</li>`).join('')}</ul></section>` : '';
    const areas = AREAS.map(area => {
      const all = d.tables.filter(t => t.area === area), shown = all.filter(t => inGroup(t, floor));
      if (!shown.length) return '';
      const guests = all.reduce((n, t) => n + (t.state === 'free' ? 0 : t.guests), 0), free = all.filter(t => t.state === 'free').length;
      return `<section class="plus-area" aria-label="${esc(area)}"><header><h3>${esc(area)}</h3><span>${free} of ${all.length} free · ${guests} ${guests === 1 ? 'guest' : 'guests'}</span></header>
        <div class="plus-floor">${shown.map(t => tableCard(t, picked === t)).join('')}</div></section>`;
    }).join('') || empty(floor === 'attention' ? 'No table needs you right now.' : 'No tables in this view.');
    const sessions = split(panel('Live Tables', chips + now + areas + `<p class="adm-muted">Tap a table to see its orders and move it along.</p>`), picked ? tableDetail(picked) : '', 'plus-floor-split');
    const codes = table(['QR code', 'Opens', 'Scans (30 days)', 'Status', ''], d.tables.map(t => ({ id: 'T' + t.n, cells: [`<span class="plus-code">${qrArt(t.code, 40)}<span><strong>Table ${t.n}</strong><small>${esc(t.code)}</small></span></span>`, `Table ${t.n} ordering`, String(t.scans), pill(t.codeStatus, t.codeStatus === 'Active' ? 'green' : 'red'),
      `<a class="btn os-small" href="order-flow.html?table=${t.n}" target="_blank" rel="noopener">Try it</a>${action('qr-print', 'Print', 'os-small', { 'data-value': 'T' + t.n })}${action('qr-regenerate', 'New Code', 'os-small', { 'data-value': 'T' + t.n })}${t.codeStatus === 'Active' ? action('qr-revoke', 'Turn Off', 'os-small', { 'data-value': 'T' + t.n }) : action('qr-restore', 'Turn On', 'os-small', { 'data-value': 'T' + t.n })}`] })), { limit: 8 }) +
      panel('Other QR Codes', table(['QR code', 'Opens', 'Scans', 'Status', ''], d.other.map(o => ({ id: o.id, cells: [`<span class="plus-code">${qrArt(o.code, 40)}<span><strong>${esc(o.name)}</strong><small>${esc(o.code)}</small></span></span>`, esc(o.for), String(o.scans), pill(o.status, o.status === 'Active' ? 'green' : 'slate'), action('qr-print', 'Print', 'os-small', { 'data-value': o.id })] })), { paginate: false }), action('qr-new', '+ New QR Code'));
    const S_ = d.settings;
    const settings = panel('Table Ordering Settings', `<ul class="adm-toggles">${[['order', 'Guests can order from their table', 'Scanning the table code opens the menu with the table already chosen'], ['pay', 'Guests can pay at the table', 'Card, Apple Pay or Google Pay from their phone, or pay the server'], ['call', 'Show a “Call a server” button', 'Alerts the floor on this screen and on the manager’s phone'], ['bill', 'Show an “Ask for the bill” button', ''], ['auto', 'Send table orders to the kitchen without a server checking', 'Off: a server confirms the first order at each table'], ['idle', 'Close a table after 3 hours with no orders', 'The code keeps working for the next guests']].map(([key, name, sub]) => `<li><span><strong>${esc(name)}</strong>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${toggle('qr-setting', key, S_[key], name)}</li>`).join('')}</ul>`) +
      note('A code that is turned off shows guests “Please ask a server” instead of the menu. Making a new code turns the old one off at once.');
    const guests = open.reduce((n, t) => n + t.guests, 0), seats = d.tables.reduce((n, t) => n + t.seats, 0);
    return page('Table QR Ordering', 'Guests scan the code on their table to see the menu, order and pay. Watch every table here.', 'table',
      action('qr-new', '+ New QR Code', 'os-primary') + `<a class="btn" href="order-flow.html?table=12" target="_blank" rel="noopener">Try table 12 as a guest</a>`,
      metrics([['Tables in use', `${open.length} of ${d.tables.length}`, 'table', 'blue'], ['Asking for help', String(asks.length), 'bell', asks.length ? 'red' : 'green'], ['Guests seated', `${guests} of ${seats} seats`, 'people', 'purple'], ['Open bills', amount(open.reduce((n, t) => n + t.total, 0)), 'coin', 'orange'], ['Codes turned off', String(d.tables.filter(t => t.codeStatus !== 'Active').length), 'warning', 'slate']]) +
      tabs([['sessions', 'Live Tables', 'table'], ['codes', 'QR Codes', 'menu'], ['settings', 'Settings', 'gear']], group) +
      (group === 'codes' ? panel('Table QR Codes', codes) : group === 'settings' ? settings : sessions));
  }
  function qrAct(cmd, value) {
    const d = store('qr', qrSeed);
    const [key, to] = String(value ?? '').split(':');
    const t = d.tables.find(item => 'T' + item.n === key || String(item.n) === key);
    if (cmd === 'qr-floor') { ui().floor = value; env().refresh(); return; }
    if (cmd === 'table-open' && t) { ui().selected = 'T' + t.n; env().refresh(); return; }
    if (cmd === 'table-step' && t && STATES[to]) {
      t.state = to;
      if (to === 'ordering' && !t.rounds.length) { t.rounds = [['Order taken by the server']]; t.total ||= 24 + t.guests * 14.5; }
      if (to === 'bill') Object.assign(t, { brought: true, asked: null }); // the server brought it without being asked
      save(`Table ${t.n}: ${STATES[to][0].toLowerCase()}.`);
    }
    if (cmd === 'table-clear' && t) { const bill = t.state === 'bill'; Object.assign(t, bill ? { brought: true } : { state: 'served' }, { asked: null }); save(bill ? `Table ${t.n}: the bill is on the table.` : `Table ${t.n}: a server is on the way.`); }
    if (cmd === 'table-close' && t) { Object.assign(t, { state: 'free', guests: 0, since: null, asked: null, total: 0, rounds: [], brought: false }); if (ui().selected === 'T' + t.n) ui().selected = 'none'; save(`Table ${t.n} closed and free for the next guests.`); }
    if (cmd === 'qr-revoke' && t) { t.codeStatus = 'Off'; save(`Table ${t.n} code turned off. Guests see “Please ask a server”.`); }
    if (cmd === 'qr-restore' && t) { t.codeStatus = 'Active'; save(`Table ${t.n} code turned on.`); }
    if (cmd === 'qr-regenerate' && t) { t.code = 'T' + String(t.n).padStart(2, '0') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); t.codeStatus = 'Active'; t.scans = 0; save(`New code for table ${t.n}. The old code stopped working. Print the new one.`); }
    if (cmd === 'qr-print') {
      const o = t || d.other.find(item => item.id === value);
      modal('Print QR Code', `<div class="plus-print"><div class="plus-print-card">${qrArt(t ? t.code : o.code, 180)}<strong>${t ? 'Table ' + t.n : esc(o.name)}</strong><small>Scan to see the menu and order</small><small>Royal India Palace</small></div><div class="suite-actions"><button class="btn os-primary" type="button" onclick="window.print()">Print</button></div></div>`);
    }
    if (cmd === 'qr-new') modal('New QR Code', form('qr-new', field('name', 'Name', '', 'text', { required: true, maxlength: 40, placeholder: 'e.g. Holiday flyer' }) + field('kind', 'Opens', 'menu', [['menu', 'The menu'], ['pickup', 'Order ahead for pickup'], ['campaign', 'A campaign or offer']]), submit('Create Code')));
    if (cmd === 'qr-setting') { d.settings[value] = !d.settings[value]; save('Table ordering setting saved.'); }
  }
  function qrSubmit(name, data) {
    const d = store('qr', qrSeed);
    if (name === 'table-seat') {
      const t = d.tables.find(item => String(item.n) === data.get('n'));
      if (t) { Object.assign(t, { state: 'seated', guests: Math.max(1, Math.min(t.seats, Number(data.get('guests')) || 1)), since: new Date().toISOString(), asked: null, total: 0, rounds: [] }); save(`Table ${t.n} seated with ${t.guests} ${t.guests === 1 ? 'guest' : 'guests'}.`); }
    }
    if (name === 'qr-new') { const v = Object.fromEntries(data); d.other.unshift({ id: uid('QR'), name: v.name, for: { menu: 'Opens the menu', pickup: 'Order ahead for pickup', campaign: 'Campaign: ' + v.name }[v.kind], code: v.name.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase() || 'NEW', scans: 0, status: 'Active' }); ui().tab = 'codes'; close(); save('QR code created.'); }
  }
  S.register('qr', { title: 'Table QR Ordering', render: qr, act: qrAct, submit: qrSubmit });

  /* ------------------------------------------------------------------ Booking & deposit rules (blueprint 16) */
  const rulesSeed = () => ({
    tables: { hold: 15, online: 10, depositFrom: 8, deposit: 10, freeCancel: 2, noShow: 10 },
    halls: { hold: 3, depositPct: 30, balanceDays: 7, tiers: '30+ days: full refund less $100 · 14–29 days: half refunded · under 14 days: no refund' },
    catering: { valid: 14, revisions: 3, voteDays: 3 },
    holds: [
      { id: 'H-1', what: 'Table for 8 · Fri 7:30 PM', who: 'Meera Joshi (website)', kind: 'table', expires: new Date(Date.now() + 9 * 60000).toISOString() },
      { id: 'H-2', what: 'Galaxy Hall · Sun, Jan 10', who: 'Patel Wedding Reception', kind: 'hall', expires: new Date(Date.now() + 2 * 86400000).toISOString() },
      { id: 'H-3', what: 'Skylark Room · Sat, Jan 2', who: 'Priya Mehta (Corporate)', kind: 'hall', expires: new Date(Date.now() + 5 * 3600000).toISOString() }
    ]
  });
  const left = iso => { const m = Math.round((Date.parse(iso) - Date.now()) / 60000); return m <= 0 ? 'Expired' : m < 60 ? m + ' min left' : m < 1440 ? Math.round(m / 60) + ' h left' : Math.round(m / 1440) + ' days left'; };
  function rules() {
    const d = store('booking-rules', rulesSeed), t = d.tables, h = d.halls, c = d.catering;
    const guestText = `Tables are held ${t.hold} minutes after the booking time. Parties of ${t.depositFrom} or more pay a $${t.deposit} per guest deposit, taken off the bill. Cancel free up to ${t.freeCancel} hours before; after that, or if nobody comes, the deposit is kept.`;
    return page('Booking Rules', 'How long tables and halls are held, when a deposit is needed, and what happens if a guest cancels.', 'calendar',
      link(locationUrl('reservations'), 'Reservations') + link(locationUrl('ballroom', 'calendar'), 'Hall availability'),
      metrics([['Holds right now', String(d.holds.length), 'clock', 'blue'], ['Ending within an hour', String(d.holds.filter(x => Date.parse(x.expires) - Date.now() < 3600000).length), 'warning', 'orange'], ['Table deposit from', t.depositFrom + ' guests', 'people', 'purple'], ['Quotes valid for', c.valid + ' days', 'box', 'green']]) +
      panel('Active Holds', table(['Held', 'For', 'Time left', ''], d.holds.map(x => ({ id: x.id, cells: [`<strong>${esc(x.what)}</strong>`, esc(x.who), pill(left(x.expires), Date.parse(x.expires) - Date.now() < 3600000 ? 'red' : 'blue'), action('hold-extend', 'Extend', 'os-small', { 'data-value': x.id }) + action('hold-confirm', 'Confirm Booking', 'os-small os-primary', { 'data-value': x.id }) + action('hold-release', 'Release', 'os-small', { 'data-value': x.id })] })), { paginate: false }) + `<p class="adm-muted">A hold ends by itself when time runs out, and the table or hall is free again.</p>`) +
      split(
        panel('Tables', form('rules-tables', field('hold', 'Hold the table after the booking time (minutes)', t.hold, 'number', { min: 0, max: 60, required: true }) + field('online', 'Hold a table while a guest finishes booking online (minutes)', t.online, 'number', { min: 2, max: 30, required: true }) +
          field('depositFrom', 'Ask for a deposit from party size', t.depositFrom, 'number', { min: 2, max: 40, required: true }) + field('deposit', 'Deposit per guest ($)', t.deposit, 'number', { min: 0, max: 100, required: true }) +
          field('freeCancel', 'Free cancellation until (hours before)', t.freeCancel, 'number', { min: 0, max: 72, required: true }) + field('noShow', 'No-show fee per guest ($)', t.noShow, 'number', { min: 0, max: 100, required: true }), submit('Save Table Rules'))) +
        panel('What Guests See', `<blockquote class="plus-quote">${esc(guestText)}</blockquote><p class="adm-muted">Shown on the website booking form and in the confirmation text.</p>`),
        panel('Halls & Private Events', form('rules-halls', field('hold', 'Hold a hall for (days) before a deposit', h.hold, 'number', { min: 1, max: 14, required: true }) + field('depositPct', 'Deposit (% of quote)', h.depositPct, 'number', { min: 0, max: 100, required: true }) +
          field('balanceDays', 'Balance due (days before the event)', h.balanceDays, 'number', { min: 0, max: 60, required: true }) + field('tiers', 'Cancellation & refunds', h.tiers, 'textarea', { maxlength: 240 }), submit('Save Hall Rules'))) +
        panel('Catering Quotes', form('rules-catering', field('valid', 'Quotes are valid for (days)', c.valid, 'number', { min: 1, max: 60, required: true }) + field('revisions', 'Revised versions allowed', c.revisions, 'number', { min: 0, max: 10, required: true }) + field('voteDays', 'Close group votes (days before the quote)', c.voteDays, 'number', { min: 1, max: 14, required: true }), submit('Save Quote Rules')))
      ));
  }
  function rulesAct(cmd, value) {
    const d = store('booking-rules', rulesSeed), hold = d.holds.find(x => x.id === value);
    if (!hold) return;
    if (cmd === 'hold-extend') { hold.expires = new Date(Date.parse(hold.expires) + (hold.kind === 'table' ? 15 * 60000 : 86400000)).toISOString(); save('Hold extended.'); }
    if (cmd === 'hold-release') { d.holds = d.holds.filter(x => x !== hold); save('Hold released. The time is free again.'); }
    if (cmd === 'hold-confirm') { d.holds = d.holds.filter(x => x !== hold); save('Booking confirmed. The guest gets a confirmation text.'); }
  }
  function rulesSubmit(name, data) {
    const d = store('booking-rules', rulesSeed), v = Object.fromEntries(data), num = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, k === 'tiers' ? x : Number(x)]));
    if (name === 'rules-tables') Object.assign(d.tables, num(v));
    if (name === 'rules-halls') Object.assign(d.halls, num(v));
    if (name === 'rules-catering') Object.assign(d.catering, num(v));
    try { localStorage.setItem('palace-booking-rules', JSON.stringify({ tables: d.tables, halls: d.halls, catering: d.catering })); } catch { /* The page still shows them. */ }
    save('Rules saved. The website shows the new wording.');
  }
  S.register('booking-rules', { title: 'Booking Rules', render: rules, act: rulesAct, submit: rulesSubmit });

  /* ------------------------------------------------------------------ Menu versions (blueprint 15.1) */
  const versionsSeed = () => ({
    live: 14,
    draft: ['Lamb Chops (5): $40.00 → $42.00', 'New: Gajar Halwa, $6.95 (Desserts)', 'Hidden: Soup of the Day'],
    list: [
      [14, '2026-12-20', 'Raj Patel', 'Christmas buffet items added; Mango Lassi $5.95'],
      [13, '2026-12-09', 'Alex Rivera', 'Winter specials; Sarson da Saag back'],
      [12, '2026-11-24', 'Raj Patel', 'Thanksgiving platters; spice levels on all curries'],
      [11, '2026-11-01', 'Raj Patel', 'Diwali sweets box; allergen notes checked by the kitchen'],
      [10, '2026-10-12', 'Alex Rivera', 'Prices updated (+3% on mains)'],
      [9, '2026-09-20', 'Raj Patel', 'Hindi and Spanish dish names added'],
      [8, '2026-08-30', 'Alex Rivera', 'Lunch menu 11:30 AM – 3 PM']
    ].map(([v, date, by, what]) => ({ v, date, by, what }))
  });
  function versions() {
    const d = store('menu-versions', versionsSeed);
    return page('Menu Versions', 'Every published menu is kept. Compare any two, or put an older one back with one click.', 'food',
      link(locationUrl('menu'), 'Menu Catalog') + `<a class="btn" href="index.html#menu-book" target="_blank" rel="noopener">View live menu</a>`,
      metrics([['Live version', 'v' + d.live, 'spark', 'green'], ['Unpublished changes', String(d.draft.length), 'warning', d.draft.length ? 'orange' : 'green'], ['Versions kept', String(d.list.length), 'box', 'blue'], ['Last published', dateLabel(d.list[0].date), 'calendar', 'purple']]) +
      split(
        panel('Published Versions', table(['Version', 'Published', 'By', 'What changed', ''], d.list.map(row => ({ id: 'v' + row.v, cells: [`<strong>v${row.v}</strong> ${row.v === d.live ? pill('Live', 'green') : ''}`, esc(dateLabel(row.date)), esc(row.by), esc(row.what), action('version-compare', 'Compare', 'os-small', { 'data-value': row.v }) + (row.v === d.live ? '' : action('version-restore', 'Restore', 'os-small', { 'data-value': row.v }))] })), { limit: 7 })),
        panel('Draft (Not Live Yet)', d.draft.length ? list(d.draft.map(text => [text, 'Draft', 'tag'])) + `<div class="suite-actions">${action('draft-publish', 'Publish as v' + (d.list[0].v + 1), 'os-primary')}${action('draft-discard', 'Discard Draft')}</div>` : empty('No unpublished changes. Edits in the Menu Catalog appear here until you publish.')) +
        note('Old orders keep the dish names and prices they were placed with, whatever version is live now.', 'good')
      ));
  }
  function versionsAct(cmd, value) {
    const d = store('menu-versions', versionsSeed), v = Number(value), row = d.list.find(r => r.v === v);
    if (cmd === 'version-compare' && row) modal(`v${row.v} compared with the live v${d.live}`, list([[row.what, 'Changed in v' + row.v, 'tag'], ...d.list.filter(r => r.v > row.v && r.v <= d.live).map(r => [r.what, 'Added later in v' + r.v, 'plus'])]) + `<div class="suite-actions">${row.v === d.live ? '' : action('version-restore', 'Restore v' + row.v, 'os-primary', { 'data-value': row.v })}</div>`);
    if (cmd === 'version-restore' && row) { close(); const next = d.list[0].v + 1; d.list.unshift({ v: next, date: day(), by: person(), what: `Restored v${row.v}` }); d.live = next; save(`v${row.v} restored and published as v${next}.`); }
    if (cmd === 'draft-publish') { const next = d.list[0].v + 1; d.list.unshift({ v: next, date: day(), by: person(), what: d.draft.join('; ') }); d.live = next; d.draft = []; save(`Published v${next}. The website, app and QR menus update now.`); }
    if (cmd === 'draft-discard') { d.draft = []; save('Draft discarded. The live menu is unchanged.'); }
  }
  S.register('menu-versions', { title: 'Menu Versions', render: versions, act: versionsAct });

  /* ------------------------------------------------------------------ Privacy requests (blueprint 17.1, 23.3) */
  const KINDS = { export: 'Copy of their data', delete: 'Delete their data', correct: 'Correct their details', optout: 'Stop all marketing' };
  const privacySeed = () => ({ list: [
    { id: 'PR-108', guest: 'Neha Kapoor', contact: 'neha.k@example.com', kind: 'export', via: 'Email', received: day(-3), status: 'Open' },
    { id: 'PR-107', guest: 'Daniel Ortiz', contact: '718-555-0177', kind: 'optout', via: 'Phone', received: day(-6), status: 'Done' },
    { id: 'PR-106', guest: 'Sam Taylor', contact: 'sam.t@example.com', kind: 'delete', via: 'Website', received: day(-12), status: 'Open' }
  ] });
  const due = r => { const dt = new Date(r.received + 'T12:00:00'); dt.setDate(dt.getDate() + 30); return dt.toISOString().slice(0, 10); };
  function privacy() {
    const d = store('privacy', privacySeed), p = params();
    try { for (const r of JSON.parse(localStorage.getItem('palace-privacy-requests') || '[]')) if (r?.id && !d.list.some(x => x.id === r.id)) d.list.unshift({ id: String(r.id), guest: String(r.guest || 'Website guest'), contact: String(r.contact || '—'), kind: KINDS[r.kind] ? r.kind : 'delete', via: 'Website', received: String(r.received || day()), status: 'Open' }); } catch { /* Sample requests only. */ }
    const ask = p.get('request') && p.get('guest') && !ui().asked ? { kind: p.get('request'), guest: p.get('guest') } : null;
    const open = d.list.filter(r => r.status === 'Open');
    return page('Privacy Requests', 'When a guest asks for their data, or to be removed, log it here and finish it within 30 days.', 'people',
      action('privacy-new', '+ Log a Request', 'os-primary') + link(locationUrl('customers'), 'Customers'),
      metrics([['Open requests', String(open.length), 'clock', open.length ? 'orange' : 'green'], ['Due this week', String(open.filter(r => (Date.parse(due(r)) - Date.now()) < 7 * 86400000).length), 'warning', 'red'], ['Finished (90 days)', String(d.list.filter(r => r.status === 'Done').length), 'spark', 'green']]) +
      (ask ? panel('New Request', form('privacy', field('guest', 'Guest', ask.guest, 'text', { required: true, maxlength: 60 }) + field('contact', 'Email or phone', '', 'text', { maxlength: 80 }) + field('kind', 'They asked for', ask.kind, Object.entries(KINDS)) + field('via', 'Received by', 'In person', ['In person', 'Phone', 'Email', 'Website']), submit('Log Request'))) : '') +
      split(
        panel('Requests', table(['Request', 'Guest', 'Asked for', 'Due', 'Status', ''], d.list.map(r => ({ id: r.id, cells: [`<strong>${esc(r.id)}</strong><small class="adm-muted"> · ${esc(r.via)}</small>`, esc(r.guest), esc(KINDS[r.kind]), esc(dateLabel(due(r))), pill(r.status, r.status === 'Done' ? 'green' : 'orange'),
          r.status === 'Done' ? '' : r.kind === 'export' ? action('privacy-export', 'Download Copy', 'os-small os-primary', { 'data-value': r.id }) : r.kind === 'delete' ? action('privacy-delete', 'Delete Data', 'os-small os-primary', { 'data-value': r.id }) : action('privacy-done', 'Mark Done', 'os-small os-primary', { 'data-value': r.id })] })), { limit: 8 })),
        panel('What Each Request Does', list([['Copy of their data', 'Profile, orders, bookings, points and consent, as a file', 'box'], ['Delete their data', 'Removes name, contact, addresses, notes and consent. Receipts stay 7 years for tax, without the name', 'warning'], ['Stop all marketing', 'Turns off email, text, WhatsApp and push at once', 'bell'], ['Correct their details', 'Edit the profile, then mark done', 'gear']]))
      ));
  }
  function privacyAct(cmd, value) {
    const d = store('privacy', privacySeed), r = d.list.find(x => x.id === value);
    if (cmd === 'privacy-new') modal('Log a Privacy Request', form('privacy', field('guest', 'Guest', '', 'text', { required: true, maxlength: 60 }) + field('contact', 'Email or phone', '', 'text', { maxlength: 80 }) + field('kind', 'They asked for', 'export', Object.entries(KINDS)) + field('via', 'Received by', 'Email', ['In person', 'Phone', 'Email', 'Website']), submit('Log Request')));
    if (cmd === 'privacy-export' && r) {
      const blob = new Blob([JSON.stringify({ guest: r.guest, contact: r.contact, restaurant: 'Royal India Palace', exported: new Date().toISOString(), orders: [{ id: 'RH-1842', total: 58.8 }], reservations: [], loyalty: { points: 5480 }, consent: { email: true, sms: false } }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${r.id}-${r.guest.replace(/\s+/g, '-').toLowerCase()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      r.status = 'Done'; save('Copy downloaded. Send it to the guest from your email.');
    }
    if (cmd === 'privacy-delete' && r) modal('Delete ' + r.guest + '’s data?', `<p>This removes their name, contact details, saved addresses, notes, points and marketing consent. Receipts stay for tax records, without their name. It can’t be undone.</p><div class="suite-actions">${action('privacy-delete-yes', 'Delete Data', 'os-danger', { 'data-value': r.id })}</div>`);
    if (cmd === 'privacy-delete-yes' && r) { r.status = 'Done'; r.guest = 'Deleted guest'; r.contact = '—'; close(); save('Guest data deleted. Receipts kept without the name.'); }
    if (cmd === 'privacy-done' && r) { r.status = 'Done'; save('Request marked as done.'); }
  }
  function privacySubmit(name, data) {
    const d = store('privacy', privacySeed), v = Object.fromEntries(data);
    d.list.unshift({ id: 'PR-' + (109 + d.list.length), guest: v.guest, contact: v.contact || '—', kind: v.kind, via: v.via, received: day(), status: 'Open' });
    ui().asked = true; close(); save('Request logged. Due in 30 days.');
  }
  S.register('privacy', { title: 'Privacy Requests', render: privacy, act: privacyAct, submit: privacySubmit });

  /* ------------------------------------------------------------------ Forecast & staffing (blueprint 18.2) */
  function forecastDays() {
    const F = window.PalaceFestivals;
    return Array.from({ length: 7 }, (_, i) => {
      const date = day(i), dow = new Date(date + 'T12:00:00').getDay(), weekend = dow === 5 || dow === 6, sunday = dow === 0;
      const fest = F?.list.find(f => date >= f.date && date <= f.end);
      const lift = fest ? (/christmas|new year|diwali|thanksgiving/i.test(fest.name) ? 1.35 : 1.15) : 1;
      const orders = Math.round((weekend ? 112 : sunday ? 96 : 78) * lift), covers = Math.round((weekend ? 164 : sunday ? 140 : 92) * lift);
      return { date, orders, covers, low: Math.round(orders * .88), high: Math.round(orders * 1.12), why: [fest && fest.name, weekend && 'Weekend', sunday && 'Sunday family dinners', i === 1 && 'Cold evening forecast'].filter(Boolean),
        kitchen: orders > 120 ? 6 : orders > 95 ? 5 : 4, floor: covers > 170 ? 7 : covers > 120 ? 6 : 4, drivers: orders > 120 ? 4 : 3, prep: orders > 120 ? 'Biryani ×8 trays, naan dough ×3' : orders > 95 ? 'Biryani ×6 trays, naan dough ×2' : 'Biryani ×4 trays, naan dough ×2' };
    });
  }
  function forecast() {
    const days = forecastDays(), top = Math.max(...days.map(x => x.high));
    return page('Forecast & Staffing', 'How busy the next 7 days are likely to be, with suggested staff and prep. It learns from your own sales.', 'report',
      action('forecast-ask', 'Ask AI to plan the rota', 'os-primary') + link(locationUrl('team', 'schedule'), 'Team schedule'),
      metrics([['Expected orders (7 days)', String(days.reduce((n, x) => n + x.orders, 0)), 'cart', 'blue'], ['Expected dine-in guests', String(days.reduce((n, x) => n + x.covers, 0)), 'people', 'purple'], ['Busiest day', dateLabel(days.reduce((a, b) => b.orders > a.orders ? b : a).date), 'calendar', 'orange'], ['Last week’s accuracy', '±8%', 'spark', 'green']]) +
      panel('Online Orders, Next 7 Days', `<div class="plus-chart" role="img" aria-label="Expected online orders for the next 7 days">${days.map(x => `<div class="plus-col"><span class="plus-range" style="--lo:${(x.low / top * 100).toFixed(1)}%;--hi:${(x.high / top * 100).toFixed(1)}%"></span><span class="plus-bar" style="--h:${(x.orders / top * 100).toFixed(1)}%"><b>${x.orders}</b></span><small>${esc(dateLabel(x.date).split(',')[0])}<br>${esc(dateLabel(x.date).split(', ')[1] || '')}</small></div>`).join('')}</div><p class="adm-muted">The bar is the expected count; the shaded band is the likely range.</p>`) +
      panel('Suggested Staffing & Prep', table(['Day', 'Orders', 'Dine-in guests', 'Kitchen', 'Floor', 'Drivers', 'Prep', 'Why'], days.map(x => ({ id: x.date, cells: [`<strong>${esc(dateLabel(x.date))}</strong>`, `${x.orders} <small class="adm-muted">(${x.low}–${x.high})</small>`, String(x.covers), String(x.kitchen), String(x.floor), String(x.drivers), esc(x.prep), x.why.map(w => pill(w, /Christmas|New Year|Diwali/.test(w) ? 'red' : 'slate')).join(' ') || '—'] })), { paginate: false }) +
        note('A guide, not a promise. Weather, festivals and your last 8 weeks of sales go into it.')));
  }
  S.register('forecast', { title: 'Forecast & Staffing', render: forecast, act(cmd) { if (cmd === 'forecast-ask') window.OwnerAssistant?.open('Plan next week’s staff rota from the forecast'); } });

  /* ------------------------------------------------------------------ Ledger (blueprint 14) */
  function ledgerRows() {
    const orders = [['RH-1842', 58.8, 5.22, 10.58, 0], ['RH-1846', 36.54, 3.24, 5.48, 3.99], ['RH-1849', 27.71, 2.46, 4.16, 0], ['RH-1851', 50.15, 4.45, 7.52, 3.99], ['RH-1832', 27.07, 2.4, 0, 3.99]];
    const rows = []; let n = 5001;
    orders.forEach(([id, sub, tax, tip, fee], i) => {
      const total = +(sub + tax + tip + fee).toFixed(2), proc = +(total * .029 + .3).toFixed(2), at = minutesAgo(200 - i * 35);
      rows.push(['Card clearing', total, 0, id, at], ['Food sales', 0, sub, id, at], ['Sales tax owed', 0, tax, id, at]);
      if (tip) rows.push(['Tips owed to staff', 0, tip, id, at]);
      if (fee) rows.push(['Delivery fees', 0, fee, id, at]);
      rows.push(['Card processing fees', proc, 0, id + ' fee', at], ['Card clearing', 0, proc, id + ' fee', at]);
      if (id === 'RH-1832') rows.push(['Refunds', total, 0, id + ' refund', minutesAgo(30)], ['Card clearing', 0, total, id + ' refund', minutesAgo(30)]);
    });
    return rows.map(([account, debit, credit, ref, at]) => ({ id: 'LE-' + n++, account, debit, credit, ref, at }));
  }
  function ledger() {
    const rows = ledgerRows(), acct = ui().account || '', shown = rows.filter(r => !acct || r.account === acct);
    const dr = rows.reduce((n, r) => n + r.debit, 0), cr = rows.reduce((n, r) => n + r.credit, 0), accounts = [...new Set(rows.map(r => r.account))];
    return page('Ledger', 'Every payment, tip, tax, fee and refund as a pair of entries that always balance. Entries are never edited; a mistake is fixed with a new entry.', 'coin',
      action('ledger-export', 'Export CSV') + link(locationUrl('finance', 'reconciliation'), 'Reconciliation'),
      metrics([['Entries today', String(rows.length), 'report', 'blue'], ['Debits', amount(dr), 'arrow', 'purple'], ['Credits', amount(cr), 'arrow', 'purple'], ['Balanced', Math.abs(dr - cr) < .005 ? 'Yes' : 'No', 'spark', Math.abs(dr - cr) < .005 ? 'green' : 'red']]) +
      panel('Entries', `<div class="os-toolbar suite-filters"><label class="field"><span class="os-sr">Account</span><select data-suite-filter="account">${[['', 'All accounts'], ...accounts.map(a => [a, a])].map(([v, l]) => `<option value="${esc(v)}"${v === acct ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label></div>` +
        table(['Entry', 'Time', 'Account', 'Debit', 'Credit', 'Reference'], shown.map(r => ({ id: r.id, cells: [`<span class="plus-lock" title="Locked">${icon('box')}</span> ${esc(r.id)}`, esc(clock(r.at)), esc(r.account), r.debit ? amount(r.debit) : '', r.credit ? amount(r.credit) : '', esc(r.ref)] })), { limit: 12 })) +
      note('Locked entries can’t be changed. A refund or correction is added as new entries, so the history always adds up.', 'good'));
  }
  S.register('ledger', { title: 'Ledger', render: ledger, act(cmd) { if (cmd === 'ledger-export') csv('ledger', ['Entry', 'Time', 'Account', 'Debit', 'Credit', 'Reference'], ledgerRows().map(r => [r.id, r.at, r.account, r.debit.toFixed(2), r.credit.toFixed(2), r.ref])); } });

  /* ------------------------------------------------------------------ AI activity log (blueprint 18.5) */
  const aiSample = [
    [minutesAgo(8), 'Guest (MenuAssist)', 'Guest', 'Vegetarian dinner for 2 under $40', 'Suggested 3 dishes from the published menu; noted allergens to check with staff', 'Automatic · read only', 'search_menu'],
    [minutesAgo(21), 'Guest (MenuAssist)', 'Guest', 'Order butter chicken for pickup at 7', 'Filled in checkout; guest confirmed and paid', 'Confirmed by the guest', 'create_draft_order'],
    [minutesAgo(46), 'Alex Rivera', 'Manager', 'Draft a reply to Karan’s 4-star review', 'Drafted a reply', 'Waiting for approval', 'draft_review_reply'],
    [minutesAgo(95), 'Raj Patel', 'Owner', 'Increase all biryani prices by $1', 'Proposed 4 price changes', 'Approved by Raj Patel', 'propose_price_change'],
    [minutesAgo(180), 'Automation', 'System', 'Lamb Chops sold out', 'Asked to hide Lamb Chops on Uber Eats', 'Waiting for approval', 'update_availability'],
    [minutesAgo(240), 'Alex Rivera', 'Manager', 'Refund order RH-1832', 'Declined: refunds need a person', 'Blocked by policy', 'refund']
  ].map(([at, who, roleName, request, did, approval, tool]) => ({ at, who, role: roleName, request, did, approval, tool }));
  function aiActivity() {
    let real = []; try { real = JSON.parse(localStorage.getItem('palace-ai-log') || '[]'); } catch { /* Sample only. */ }
    const rows = [...real, ...aiSample].sort((a, b) => b.at.localeCompare(a.at)), who = ui().who || '';
    const shown = rows.filter(r => !who || r.role === who);
    const tone = a => /Blocked|Denied/.test(a) ? 'red' : /Waiting/.test(a) ? 'gold' : /Approved|Confirmed/.test(a) ? 'green' : 'slate';
    return page('AI Activity', 'Everything the assistant did, who asked, and who approved it. Nothing that changes prices, refunds or spends money happens without a person.', 'spark',
      link(locationUrl('agents'), 'Assistant permissions') + action('ai-export', 'Export CSV'),
      metrics([['Actions logged', String(rows.length), 'report', 'blue'], ['Waiting for approval', String(rows.filter(r => /Waiting/.test(r.approval)).length), 'clock', 'gold'], ['Blocked by policy', String(rows.filter(r => /Blocked/.test(r.approval)).length), 'warning', 'red'], ['Guest conversations', String(rows.filter(r => r.role === 'Guest').length), 'people', 'purple']]) +
      panel('Activity', `<div class="os-toolbar suite-filters"><label class="field"><span class="os-sr">Who</span><select data-suite-filter="who">${[['', 'Everyone'], ['Owner', 'Owner'], ['Manager', 'Manager'], ['Guest', 'Guests'], ['System', 'Automations']].map(([v, l]) => `<option value="${v}"${v === who ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>` +
        table(['Time', 'Asked by', 'Request', 'What the AI did', 'Approval', 'Tool'], shown.map((r, i) => ({ id: 'ai' + i, cells: [esc(clock(r.at)), `<strong>${esc(r.who)}</strong><small class="adm-muted"> · ${esc(r.role)}</small>`, esc(r.request), esc(r.did), pill(r.approval, tone(r.approval)), `<code>${esc(r.tool)}</code>`] })), { limit: 10 })));
  }
  S.register('ai-activity', { title: 'AI Activity', render: aiActivity, act(cmd) {
    if (cmd !== 'ai-export') return;
    let real = []; try { real = JSON.parse(localStorage.getItem('palace-ai-log') || '[]'); } catch { /* Sample only. */ }
    csv('ai-activity', ['Time', 'Asked by', 'Role', 'Request', 'Did', 'Approval', 'Tool'], [...real, ...aiSample].map(r => [r.at, r.who, r.role, r.request, r.did, r.approval, r.tool]));
  } });

  /* ------------------------------------------------------------------ Outside AI agents & API access (blueprint 19) */
  const SCOPES = [['menu', 'Read the menu & hours'], ['availability', 'Check table availability'], ['reserve', 'Request a booking'], ['quote', 'Request a catering quote'], ['draft', 'Prepare an order (guest pays)'], ['status', 'Check an order’s status']];
  const agentsSeed = () => ({
    agents: [
      { id: 'AG-1', name: 'City concierge assistant (sample)', owner: 'Hotel concierge service', status: 'Verified', scopes: ['menu', 'availability', 'reserve'], calls: 214, last: minutesAgo(12), limit: 300 },
      { id: 'AG-2', name: 'Travel booking agent (sample)', owner: 'Travel app partner', status: 'Verified', scopes: ['menu', 'availability', 'reserve', 'status'], calls: 88, last: minutesAgo(55), limit: 200 },
      { id: 'AG-3', name: 'Office catering buyer (sample)', owner: 'Corporate purchasing tool', status: 'Waiting for review', scopes: ['menu', 'quote'], calls: 0, last: null, limit: 50 },
      { id: 'AG-4', name: 'Unknown scraper', owner: 'Not verified', status: 'Blocked', scopes: [], calls: 1204, last: minutesAgo(300), limit: 0 }
    ],
    requests: [{ id: 'RQ-1', agent: 'Travel booking agent (sample)', what: 'Confirm a table for 6 on Thu, Dec 31 at 9:00 PM for “M. Rossi”', value: 'Deposit $60' }],
    rules: { reserve: true, draft: true, quote: 500, budget: 0 },
    keys: [{ id: 'key_live_…8f2a', name: 'Website widget', created: '2026-10-02', last: minutesAgo(2) }, { id: 'key_live_…31c9', name: 'Delivery partner menu feed', created: '2026-11-18', last: minutesAgo(40) }],
    audit: [[minutesAgo(12), 'City concierge assistant', 'Checked availability · 4 guests, 8 PM', 'Allowed'], [minutesAgo(55), 'Travel booking agent', 'Requested booking · 6 guests, Dec 31', 'Waiting for you'], [minutesAgo(300), 'Unknown scraper', 'Read menu 1,204 times', 'Blocked · not verified']]
  });
  function agentAccess() {
    const d = store('agent-access', agentsSeed), tone = s => s === 'Verified' ? 'green' : s === 'Blocked' || s === 'Revoked' ? 'red' : 'gold';
    return page('AI Agents & API', 'Let trusted outside AI assistants find your menu, check tables and request bookings, within limits you set.', 'link',
      action('key-new', '+ Create API Key', 'os-primary') + link(locationUrl('ai-activity'), 'AI activity log'),
      metrics([['Verified agents', String(d.agents.filter(a => a.status === 'Verified').length), 'spark', 'green'], ['Calls this week', String(d.agents.reduce((n, a) => n + (a.status === 'Verified' ? a.calls : 0), 0)), 'report', 'blue'], ['Waiting for you', String(d.requests.length), 'clock', d.requests.length ? 'orange' : 'green'], ['Blocked', String(d.agents.filter(a => /Blocked|Revoked/.test(a.status)).length), 'warning', 'red']]) +
      (d.requests.length ? panel('Waiting for Your OK', d.requests.map(r => `<div class="plus-request"><div><strong>${esc(r.agent)}</strong><p>${esc(r.what)}</p><small class="adm-muted">${esc(r.value)}</small></div><div class="suite-actions">${action('agent-approve', 'Approve', 'os-primary', { 'data-value': r.id })}${action('agent-decline', 'Decline', '', { 'data-value': r.id })}</div></div>`).join('')) : '') +
      split(
        panel('Agents', table(['Agent', 'Allowed to', 'Calls (7 days)', 'Status', ''], d.agents.map(a => ({ id: a.id, cells: [`<strong>${esc(a.name)}</strong><small class="adm-muted"> · ${esc(a.owner)}</small>`, a.scopes.length ? a.scopes.map(s => pill(SCOPES.find(([id]) => id === s)[1], 'slate')).join(' ') : '—', `${a.calls}${a.limit ? ` <small class="adm-muted">/ ${a.limit} a day max</small>` : ''}`, pill(a.status, tone(a.status)),
          a.status === 'Waiting for review' ? action('agent-verify', 'Review', 'os-small os-primary', { 'data-value': a.id }) : a.status === 'Verified' ? action('agent-pause', 'Pause', 'os-small', { 'data-value': a.id }) + action('agent-revoke', 'Revoke', 'os-small os-danger', { 'data-value': a.id }) : a.status === 'Paused' ? action('agent-resume', 'Resume', 'os-small', { 'data-value': a.id }) : ''] })), { paginate: false })) +
        panel('Agent Calls', table(['Time', 'Agent', 'Asked for', 'Result'], d.audit.map((r, i) => ({ id: 'au' + i, cells: [esc(clock(r[0])), esc(r[1]), esc(r[2]), pill(r[3], /Blocked/.test(r[3]) ? 'red' : /Waiting/.test(r[3]) ? 'gold' : 'green')] })), { limit: 6 })),
        panel('Always Ask Me Before an Agent…', `<ul class="adm-toggles"><li><span><strong>Confirms a booking</strong><small>Agents can ask; you or a manager confirm</small></span>${toggle('agent-rule', 'reserve', d.rules.reserve, 'Ask before an agent confirms a booking')}</li><li><span><strong>Prepares an order</strong><small>The guest still pays at your checkout</small></span>${toggle('agent-rule', 'draft', d.rules.draft, 'Ask before an agent prepares an order')}</li></ul>
          ${form('agent-limits', field('quote', 'Ask me about catering quotes over ($)', d.rules.quote, 'number', { min: 0, max: 100000 }) + field('budget', 'Agents may spend on ads ($ a month)', d.rules.budget, 'number', { min: 0, max: 10000 }), submit('Save Limits'))}`) +
        panel('API Keys', table(['Key', 'Used by', 'Created', 'Last used', ''], d.keys.map(k => ({ id: k.id, cells: [`<code>${esc(k.id)}</code>`, esc(k.name), esc(k.created), esc(k.last ? clock(k.last) : 'Never'), action('key-rotate', 'Rotate', 'os-small', { 'data-value': k.id }) + action('key-revoke', 'Revoke', 'os-small os-danger', { 'data-value': k.id })] })), { paginate: false }) + `<p class="adm-muted">A key is shown once when it’s made. Revoking stops it at once.</p>`)
      ));
  }
  function agentAct(cmd, value) {
    const d = store('agent-access', agentsSeed), a = d.agents.find(x => x.id === value);
    if (cmd === 'agent-approve' || cmd === 'agent-decline') { const r = d.requests.find(x => x.id === value); d.requests = d.requests.filter(x => x !== r); d.audit.unshift([new Date().toISOString(), r.agent.replace(' (sample)', ''), r.what, cmd === 'agent-approve' ? 'Approved by ' + person() : 'Declined']); save(cmd === 'agent-approve' ? 'Booking confirmed. The agent and the guest are told.' : 'Request declined. The agent is told.'); }
    if (cmd === 'agent-verify' && a) modal('Review ' + a.name, `${list([['Run by', a.owner, 'building'], ['Wants to', a.scopes.map(s => SCOPES.find(([id]) => id === s)[1]).join(', '), 'link'], ['Daily limit', a.limit + ' calls', 'clock']])}<div class="suite-actions">${action('agent-accept', 'Allow This Agent', 'os-primary', { 'data-value': a.id })}${action('agent-revoke', 'Block', 'os-danger', { 'data-value': a.id })}</div>`);
    if (cmd === 'agent-accept' && a) { a.status = 'Verified'; close(); save(a.name + ' can now use what you allowed.'); }
    if (cmd === 'agent-pause' && a) { a.status = 'Paused'; save(a.name + ' paused.'); }
    if (cmd === 'agent-resume' && a) { a.status = 'Verified'; save(a.name + ' resumed.'); }
    if (cmd === 'agent-revoke' && a) { a.status = 'Revoked'; a.scopes = []; close(); save(a.name + ' revoked. Its access stopped at once.'); }
    if (cmd === 'agent-rule') { d.rules[value] = !d.rules[value]; save('Saved.'); }
    if (cmd === 'key-new') modal('Create API Key', form('key-new', field('name', 'What will use it?', '', 'text', { required: true, maxlength: 50, placeholder: 'e.g. Catering partner' }), submit('Create Key')));
    if (cmd === 'key-revoke') { d.keys = d.keys.filter(k => k.id !== value); save('Key revoked. Anything using it stops working now.'); }
    if (cmd === 'key-rotate') { const k = d.keys.find(x => x.id === value); const fresh = 'key_live_' + Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10); k.id = 'key_live_…' + fresh.slice(-4); k.created = day(); modal('New Key for ' + k.name, `<p>Copy it now. It won’t be shown again. The old key stops working in 24 hours.</p><p><code class="plus-key">${esc(fresh)}</code></p>`); env().save(); }
  }
  function agentSubmit(name, data) {
    const d = store('agent-access', agentsSeed);
    if (name === 'agent-limits') { d.rules.quote = Number(data.get('quote')); d.rules.budget = Number(data.get('budget')); save('Limits saved.'); }
    if (name === 'key-new') { const fresh = 'key_live_' + Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10); d.keys.unshift({ id: 'key_live_…' + fresh.slice(-4), name: String(data.get('name')), created: day(), last: null }); env().save(); env().refresh(); modal('Your New API Key', `<p>Copy it now. It won’t be shown again.</p><p><code class="plus-key">${esc(fresh)}</code></p>`); }
  }
  S.register('agent-access', { title: 'AI Agents & API', render: agentAccess, act: agentAct, submit: agentSubmit });

  /* ------------------------------------------------------------------ Counter redemption (blueprint 17.2) */
  const redeemSeed = () => ({
    guests: { 'RIP-4821': { name: 'Jordan Lee', tier: 'Gold', points: 5480 }, 'RIP-1190': { name: 'Priya Sharma', tier: 'Silver', points: 1260 }, 'RIP-7734': { name: 'Daniel Ortiz', tier: 'Member', points: 340 } },
    rewards: [['naan', 'Free Garlic Naan', 500], ['dessert', 'Free dessert', 800], ['ten', '$10 off the bill', 1000], ['feast', 'Family feast for 4', 6000]],
    ledger: [[minutesAgo(30), 'Priya Sharma', -500, 'Free Garlic Naan', 'Alex Rivera'], [minutesAgo(90), 'Jordan Lee', +168, 'Order RH-1842', 'Automatic'], [minutesAgo(400), 'Daniel Ortiz', +40, 'Birthday bonus', 'Automatic']],
    recent: {}
  });
  function redeem() {
    const d = store('redeem', redeemSeed), code = ui().code || '', g = d.guests[code], M = window.PalaceMembers, m = !g && code ? M?.find(code) : null;
    // A My Palace member: their ready rewards and gift cards, from the website account (owner-palace-members.js).
    const member = m ? `<div class="plus-guest"><strong>${esc(m.name)}</strong>${pill('My Palace', 'gold')}<p>Member no. <b>${esc(m.member)}</b> · ${esc(m.phone || m.email)}</p>
        <p class="adm-muted">${M.cash(m.rewards.counted)} of ${M.cash(m.rewards.spend)} toward the next ${M.cash(m.rewards.back)} reward</p></div>
      <h3 class="adm-sub">Rewards ready</h3>${m.rewards.ready.length ? `<ul class="plus-rewards">${m.rewards.ready.map(item => `<li><span><strong>${M.cash(item.amount)} off the bill</strong><small>Use by ${esc(item.expires)}${item.applied ? ' · the guest saved it for this visit' : ''}</small></span>${action('palace-reward', 'Redeem', 'os-small os-primary', { 'data-value': item.id })}</li>`).join('')}</ul>` : '<p class="adm-muted">No reward ready yet.</p>'}
      <h3 class="adm-sub">Gift cards</h3>${m.cards.length ? `<ul class="plus-rewards">${m.cards.map(card => `<li><span><strong>•••• ${esc(card.last4)} · ${M.cash(card.balance)} left</strong><small>${card.from ? 'From ' + esc(card.from) + ' · ' : ''}${M.cash(card.amount)} card</small></span>${card.balance > 0 ? form('palace-card', field('amount', 'Take off ($)', '', 'number', { required: true, min: .01, max: card.balance / 100, step: '.01' }), submit('Charge', 'save', 'os-small'), card.id) : pill('Used up', 'slate')}</li>`).join('')}</ul>` : '<p class="adm-muted">No gift cards in My Palace.</p>'}` : '';
    return page('Counter Redemption', 'Scan the guest’s rewards QR in their app or type their code, then redeem a reward. Each reward is used once.', 'star',
      link(locationUrl('loyalty'), 'Loyalty program'),
      split(
        panel('Find the Guest', form('redeem-find', field('code', 'Rewards code, member no., phone or email', code, 'text', { required: true, maxlength: 60, placeholder: 'e.g. RIP-4821 or (917) 555-0142', autocomplete: 'off' }), submit('Look Up')) + `<p class="adm-muted">Sample codes: RIP-4821, RIP-1190, RIP-7734. My Palace members: their member number, phone or email. A camera scan fills this in on the counter tablet.</p>` +
          (code && !g && !m ? note('No guest has that code. Check it with the guest.') : '') + member +
          (g ? `<div class="plus-guest"><strong>${esc(g.name)}</strong>${pill(g.tier, 'gold')}<p><b>${g.points.toLocaleString()}</b> points</p></div>
            <ul class="plus-rewards">${d.rewards.map(([id, name, cost]) => `<li><span><strong>${esc(name)}</strong><small>${cost.toLocaleString()} points</small></span>${g.points >= cost ? action('redeem', 'Redeem', 'os-small os-primary', { 'data-value': id }) : pill('Needs ' + (cost - g.points).toLocaleString() + ' more', 'slate')}</li>`).join('')}</ul>` : '')),
        panel('Points Ledger', table(['Time', 'Guest', 'Points', 'For', 'By'], d.ledger.map((r, i) => ({ id: 'pl' + i, cells: [esc(clock(r[0])), esc(r[1]), (r[2] === 0 ? '<span class="adm-muted">—</span>' : `<strong class="${r[2] < 0 ? 'plus-minus' : 'plus-plus'}">${r[2] > 0 ? '+' : ''}${r[2]}</strong>`), esc(r[3]), esc(r[4])] })), { limit: 8 }) + `<p class="adm-muted">Points are never edited. A mistake is fixed with a new line.</p>`)
      ));
  }
  function redeemAct(cmd, value) {
    const d = store('redeem', redeemSeed), code = ui().code, g = d.guests[code], reward = d.rewards.find(([id]) => id === value);
    if (cmd === 'palace-reward') {
      const M = window.PalaceMembers, m = M?.find(code), done = m && M.redeemReward(m, value, person());
      if (!done) { env().error('That reward was already used. It was not taken off twice.'); return; }
      d.ledger.unshift([new Date().toISOString(), m.name, 0, M.cash(done.amount) + ' My Palace reward', person()]);
      save(`${M.cash(done.amount)} reward redeemed for ${m.name}. It is gone from their My Palace too.`); return;
    }
    if (cmd !== 'redeem' || !g || !reward) return;
    const key = code + ':' + value, last = d.recent[key];
    if (last && Date.now() - last < 120000) { env().error('Already redeemed a moment ago. It was not used twice.'); return; }
    g.points -= reward[2]; d.recent[key] = Date.now();
    d.ledger.unshift([new Date().toISOString(), g.name, -reward[2], reward[1], person()]);
    save(`${reward[1]} redeemed for ${g.name}. ${g.points.toLocaleString()} points left.`);
  }
  S.register('redeem', { title: 'Counter Redemption', render: redeem, act: redeemAct, submit(name, data, mode, element) {
    if (name === 'redeem-find') { const typed = String(data.get('code') || '').trim(); ui().code = /@/.test(typed) ? typed.toLowerCase() : typed.toUpperCase(); env().refresh(); }
    if (name === 'palace-card') {
      const M = window.PalaceMembers, m = M?.find(ui().code), cents = Math.round(Number(data.get('amount')) * 100), card = m && M.chargeCard(m, element.dataset.id, cents, person());
      if (!card) { env().error('Check the amount: it can’t be more than the card’s balance.'); return; }
      store('redeem', redeemSeed).ledger.unshift([new Date().toISOString(), m.name, 0, M.cash(cents) + ' off gift card •••• ' + card.last4, person()]);
      save(`${M.cash(cents)} taken off card •••• ${card.last4}. ${M.cash(card.balance)} left.`);
    } } });
})();
