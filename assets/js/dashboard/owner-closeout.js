/* Close the day (end-of-day / Z report), as Toast and Square run it, for one branch:
   1. Before you close: orders still open, refunds waiting, guest reports not answered.
   2. Sales: by channel and by tender, with discounts, refunds, tax, tips and fees.
   3. Count the drawer: notes and coins, expected cash, over or short, the deposit.
   4. Closing duties, notes for the morning team, and sign-off. A signed day is kept in History and can be printed.
   Online orders are the live board (palace-owner-review-session). Dine-in, bar and delivery-app figures are sample POS
   numbers, labelled as such, because this preview has no POS behind it. */
(() => {
  const S = window.OwnerSuite;
  if (!S) return;
  const { esc, icon, day, field, checkbox, form, submit, action, pill, panel, page, tabs, metrics, table, ui, store, save, csv } = S;
  const env = () => S.env();
  const money = cents => env().money(Math.round(cents));
  const DENOMS = [[10000, '$100'], [5000, '$50'], [2000, '$20'], [1000, '$10'], [500, '$5'], [100, '$1'], [25, 'Quarters'], [10, 'Dimes'], [5, 'Nickels'], [1, 'Pennies']];
  const FLOAT = 30000, TOLERANCE = 500;
  const TASKS = [
    ['Kitchen', [['fryers', 'Fryers off, filtered and covered'], ['tandoor', 'Tandoor banked and hood off'], ['walkin', 'Walk-in and reach-ins at 41°F or below, logged'], ['waste', 'Waste and comps logged'], ['prep', 'Prep list for tomorrow on the board']]],
    ['Front of house', [['tables', 'Tables reset and floor swept'], ['bar', 'Bar restocked and taps cleaned'], ['batch', 'Card batch settled on the POS']]],
    ['Office', [['deposit', 'Deposit bagged and in the safe'], ['float', 'Float of $300 left in the drawer'], ['clockout', 'Everyone clocked out'], ['alarm', 'Alarm set and doors locked']]]
  ];
  const ALL_TASKS = TASKS.flatMap(([, items]) => items.map(([id]) => id));
  const STAFF = [['Grace Chen', 'Server', .26], ['Leo Martins', 'Server', .23], ['Isha Nair', 'Server', .21], ['Tom Reyes', 'Bartender', .18], ['Kevin Brooks', 'Runner', .12]];
  /* Tonight's tip pool: the front-of-house people who actually clocked in, weighted by hours and points (server 1, bartender 0.8, runner or busser 0.5). */
  const POINTS = { Server: 1, Bartender: .8, Runner: .5, Busser: .5, Host: .3 };
  function tipPool() {
    const worked = (globalThis.PalaceStaffing?.today().worked || []).filter(p => POINTS[p.job] && p.minutes > 0);
    const total = worked.reduce((t, p) => t + p.minutes * POINTS[p.job], 0);
    if (!total) return { real: false, rows: STAFF };
    return { real: true, rows: worked.map(p => [p.name, p.job + ' · ' + (p.minutes / 60).toFixed(1) + ' h', p.minutes * POINTS[p.job] / total]).sort((a, b) => b[2] - a[2]) };
  }

  // A steady sample number for a date, so the history and today's POS figures don't jump on every render
  const seed = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
  const branchSample = () => window.OwnerOverview?.sample?.[env().branchId()] || { sales: 200000, orders: 70 };
  const data = () => store('closeout-' + env().branchId(), () => ({ today: { date: day(), count: {}, tasks: {}, temp: '', note: '', carry: false }, days: [] }));
  function today() {
    const all = data();
    if (all.today.date !== day()) all.today = { date: day(), count: {}, tasks: {}, temp: '', note: '', carry: false };
    return all.today;
  }
  const closed = () => data().days.find(row => row.date === day());

  function numbers() {
    const rows = env().orders(), raw = rows.map(row => row.raw);
    const done = raw.filter(o => ['delivered', 'collected'].includes(o.status));
    const cancelled = raw.filter(o => o.status === 'cancelled');
    const open = raw.filter(o => !['delivered', 'collected', 'cancelled'].includes(o.status));
    const cost = (o, key) => Number(o.cost?.[key]) || 0;
    const refunds = raw.reduce((total, o) => total + (o.payment === 'Refunded' ? Number(o.refundAmount ?? o.cost?.total) || 0 : 0), 0);
    // Online orders are paid when placed, so every order not cancelled counts toward today's sales
    const sold = raw.filter(o => o.status !== 'cancelled' && o.payment !== 'Not charged');
    const online = {
      orders: sold.length, gross: sold.reduce((t, o) => t + cost(o, 'subtotal'), 0), tax: sold.reduce((t, o) => t + cost(o, 'tax'), 0),
      tips: sold.reduce((t, o) => t + cost(o, 'tip'), 0), fees: sold.reduce((t, o) => t + cost(o, 'fee'), 0),
      atCounter: done.filter(o => o.payment === 'Pay at pickup').reduce((t, o) => t + cost(o, 'total'), 0)
    };
    // Sample POS: dine-in, bar and delivery apps for this branch today
    const base = branchSample().sales, wobble = .92 + seed(day() + env().branchId()) * .16;
    const pos = [['Dine-in', .5, 2.1, 'table'], ['Bar', .11, 1.4, 'cloche'], ['Delivery apps', .09, 1, 'truck']].map(([name, share, size, glyph]) => {
      const gross = Math.round(base * share * wobble);
      return { name, glyph, gross, orders: Math.max(1, Math.round(gross / (2600 * size))), sample: true };
    });
    const channels = [{ name: 'Online orders (website)', glyph: 'cart', gross: online.gross, orders: online.orders }, ...pos];
    const inHouse = pos[0].gross + pos[1].gross, apps = pos[2].gross;
    const discounts = Math.round(inHouse * .021);
    const gross = channels.reduce((t, c) => t + c.gross, 0);
    const net = gross - discounts - refunds;
    const tax = online.tax + Math.round(inHouse * .08875);
    const posTips = Math.round(inHouse * .17);
    const tips = online.tips + posTips;
    const cashSales = Math.round((inHouse - discounts) * 1.08875 * .21) + online.atCounter;
    const giftCards = Math.round(inHouse * .04);
    const cardSales = Math.round((inHouse - discounts) * 1.08875) - cashSales + online.atCounter - giftCards + (online.gross + online.tax + online.fees - online.atCounter) + tips;
    const tenders = [['Card (in person and online)', cardSales, 'coin'], ['Cash', cashSales, 'coin'], ['Gift cards', giftCards, 'tag'], ['Delivery-app payouts', apps, 'truck']];
    const paidOuts = [['Ice delivery', 4000], ['Herbs from the market', 2350]];
    const cashTips = Math.round(posTips * .12);
    const expected = FLOAT + cashSales - paidOuts.reduce((t, [, v]) => t + v, 0) - cashTips;
    const reports = raw.filter(o => o.guestIssue && o.exceptionResolvedAt == null);
    const pendingRefunds = raw.filter(o => o.payment === 'Refund pending');
    return { channels, gross, discounts, refunds, net, tax, tips, posTips, fees: online.fees, tenders, paidOuts, cashTips, cashSales, expected, open, cancelled, reports, pendingRefunds, orders: channels.reduce((t, c) => t + c.orders, 0) };
  }
  const counted = count => DENOMS.reduce((total, [value]) => total + value * (Number(count[value]) || 0), 0);
  const hasCount = count => DENOMS.some(([value]) => Number(count[value]) > 0);

  function history() {
    const all = data(), base = branchSample().sales;
    const samples = Array.from({ length: 6 }, (_, i) => {
      const date = day(-(i + 1)), r = seed(date + env().branchId()), net = Math.round(base * (.86 + r * .32) * (new Date(date + 'T12:00').getDay() % 6 === 5 ? 1.25 : 1));
      const diff = [0, -125, 0, 240, 0, -510][i];
      return { date, net, orders: Math.round(net / 2900), tips: Math.round(net * .16), diff, by: ['Alex Rivera', 'Nora Ahmed', 'Alex Rivera', 'Marcus Bell', 'Nora Ahmed', 'Alex Rivera'][i], note: diff < -TOLERANCE ? 'Short by a refund given in cash; receipt in the safe.' : '', sample: true };
    });
    return [...all.days, ...samples.filter(row => !all.days.some(day => day.date === row.date))].sort((a, b) => b.date.localeCompare(a.date));
  }

  function ready(n, t) {
    const items = [
      ['open', 'Open items handled', !n.open.length && !n.pendingRefunds.length && !n.reports.length || t.carry],
      ['cash', 'Drawer counted', hasCount(t.count) && (Math.abs(counted(t.count) - n.expected) <= TOLERANCE || Boolean(t.note.trim()))],
      ['tasks', 'Closing duties done', ALL_TASKS.every(id => t.tasks[id])]
    ];
    return items;
  }

  function openPart(n, t, lock) {
    const row = (glyph, tone, title, detail, href, label) => `<li class="cx-item tone-${tone}"><i>${icon(glyph)}</i><span><b>${esc(title)}</b><small>${esc(detail)}</small></span>${href ? `<a class="btn" href="${esc(href)}">${esc(label)}</a>` : ''}</li>`;
    const ids = list => list.slice(0, 4).map(o => o.id).join(', ') + (list.length > 4 ? ' and ' + (list.length - 4) + ' more' : '');
    const items = [
      n.open.length && row('cart', 'orange', n.open.length + ' order' + (n.open.length > 1 ? 's' : '') + ' still open', ids(n.open) + '. Finish, hand off or cancel them.', env().queueUrl(), 'Live orders'),
      n.pendingRefunds.length && row('coin', 'red', n.pendingRefunds.length + ' refund' + (n.pendingRefunds.length > 1 ? 's' : '') + ' waiting', ids(n.pendingRefunds) + '. Approve or decline before the batch settles.', env().queueUrl('&status=attention'), 'Issues & refunds'),
      n.reports.length && row('warning', 'gold', n.reports.length + ' guest report' + (n.reports.length > 1 ? 's' : '') + ' not answered', ids(n.reports) + '. Guests were promised a reply within 24 hours.', env().queueUrl('&status=attention'), 'Answer'),
    ].filter(Boolean);
    const onClock = globalThis.PalaceStaffing?.today().stillIn || [];
    const names = onClock.slice(0, 4).map(p => p.name).join(', ') + (onClock.length > 4 ? ' and ' + (onClock.length - 4) + ' more' : '');
    const clockRow = onClock.length ? `<ul class="cx-items">${row('people', 'blue', onClock.length + (onClock.length > 1 ? ' people are' : ' person is') + ' still clocked in', names + '. Clock out everyone except the closer, so tonight’s hours are right for payroll.', 'owner-dashboard.html?' + new URLSearchParams({ role: env().role().id, page: 'schedule', view: 'clock' }), 'Time clock')}</ul>` : '';
    const body = (items.length
      ? `<ul class="cx-items">${items.join('')}</ul>${lock ? '' : form('carry', checkbox('carry', 'Close anyway and carry these to tomorrow’s opening list', t.carry), '')}`
      : `<p class="cx-clear">${icon('check')} No open orders, refunds or guest reports. ${n.cancelled.length ? n.cancelled.length + ' cancelled today, all settled.' : ''}</p>`) + clockRow;
    return panel('1 · Before you close', body, pill(items.length ? items.length + ' to check' : 'All clear', items.length ? (t.carry ? 'gold' : 'orange') : 'green'), 'cx-open');
  }

  function salesPart(n) {
    const pct = value => n.gross ? Math.round(value / n.gross * 100) : 0;
    const channels = `<ul class="cx-bars">${n.channels.map(c => `<li><span>${icon(c.glyph)}${esc(c.name)}${c.sample ? ' <em>sample</em>' : ''}</span><b>${money(c.gross)}</b><small>${c.orders} order${c.orders === 1 ? '' : 's'} · ${pct(c.gross)}%</small><i style="--w:${pct(c.gross)}%"></i></li>`).join('')}</ul>`;
    const line = (label, value, cls = '') => `<div class="cx-line ${cls}"><span>${esc(label)}</span><b>${value}</b></div>`;
    const summary = `<div class="cx-sum">${line('Gross sales', money(n.gross))}${line('Discounts and comps', '−' + money(n.discounts))}${line('Refunds', '−' + money(n.refunds))}${line('Net sales', money(n.net), 'is-total')}${line('Tax collected', money(n.tax))}${line('Tips', money(n.tips))}${line('Delivery fees', money(n.fees))}</div>`;
    const tenders = `<ul class="cx-tenders">${n.tenders.map(([name, value, glyph]) => `<li>${icon(glyph)}<span>${esc(name)}</span><b>${money(value)}</b></li>`).join('')}</ul>`;
    return panel('2 · Sales today', `<div class="cx-sales"><div><h3>By channel</h3>${channels}</div><div><h3>Totals</h3>${summary}</div><div><h3>By tender</h3>${tenders}</div></div>
      <p class="os-subtle">Online orders come from the live order board. Dine-in, bar and delivery-app figures are sample POS numbers for this preview.</p>`, '', 'cx-salespanel');
  }

  function cashPart(n, t, lock) {
    const got = counted(t.count), any = hasCount(t.count), diff = got - n.expected;
    const tone = !any ? 'slate' : Math.abs(diff) <= TOLERANCE ? 'green' : 'red';
    const word = !any ? 'Not counted' : diff === 0 ? 'Balanced' : (diff > 0 ? 'Over ' : 'Short ') + money(Math.abs(diff));
    const inputs = DENOMS.map(([value, label]) => `<label class="cx-den"><span>${esc(label)}</span><input name="d${value}" type="number" min="0" max="9999" step="1" inputmode="numeric" value="${esc(t.count[value] || '')}" placeholder="0"${lock ? ' disabled' : ''}><output data-cx-line="${value}">${money(value * (Number(t.count[value]) || 0))}</output></label>`).join('');
    const expected = `<div class="cx-sum">
      <div class="cx-line"><span>Opening float</span><b>${money(FLOAT)}</b></div>
      <div class="cx-line"><span>Cash sales</span><b>+${money(n.cashSales)}</b></div>
      ${n.paidOuts.map(([name, v]) => `<div class="cx-line"><span>Paid out · ${esc(name)}</span><b>−${money(v)}</b></div>`).join('')}
      <div class="cx-line"><span>Cash tips paid out</span><b>−${money(n.cashTips)}</b></div>
      <div class="cx-line is-total"><span>Expected in drawer</span><b>${money(n.expected)}</b></div>
      <div class="cx-line"><span>Counted</span><b data-cx-counted>${money(got)}</b></div>
      <div class="cx-line cx-diff tone-${tone}" data-cx-diff><span>Over / short</span><b>${esc(word)}</b></div>
      <div class="cx-line"><span>Deposit (counted less $300 float)</span><b data-cx-deposit>${money(Math.max(0, got - FLOAT))}</b></div></div>`;
    const body = form('cash', `<div class="cx-cash"><fieldset class="cx-dens"><legend>Count the drawer</legend>${inputs}</fieldset>${expected}</div>
      ${any && Math.abs(diff) > TOLERANCE ? `<p class="notice warn cx-why">More than ${money(TOLERANCE)} out. Count again, or say why in the notes before signing off.</p>` : ''}`,
      lock ? '' : submit('Save count', 'save') + action('cx-clear-count', 'Clear'));
    return panel('3 · Count the drawer', body, pill(word, tone), 'cx-cashpanel');
  }

  function tasksPart(n, t, lock) {
    const done = ALL_TASKS.filter(id => t.tasks[id]).length;
    const groups = TASKS.map(([name, items]) => `<fieldset class="cx-tasks"><legend>${esc(name)}</legend>${items.map(([id, label]) => `<label class="os-check"><input type="checkbox" name="task" value="${id}"${t.tasks[id] ? ' checked' : ''}${lock ? ' disabled' : ''}> ${esc(label)}</label>`).join('')}</fieldset>`).join('');
    const tips = `<div class="cx-tipout"><h3>Tip-out ${tipPool().real ? '<em>by hours worked</em>' : '<em>sample</em>'}</h3><ul>${tipPool().rows.map(([name, role, share]) => `<li><span>${esc(name)}<small>${esc(role)}</small></span><b>${money(n.posTips * share)}</b></li>`).join('')}</ul></div>`;
    return panel('4 · Closing duties', form('tasks', `<div class="cx-taskgrid">${groups}</div>
      <div class="cx-notes">${field('temp', 'Walk-in temperature (°F)', t.temp, 'number', { min: 20, max: 60, step: '0.1', disabled: lock || false })}${field('note', 'Notes for the morning team', t.note, 'textarea', { maxlength: 500, placeholder: 'Low on paneer; table 12 wobbles; refund RH-… paid in cash', disabled: lock || false })}</div>${tips}`,
      lock ? '' : submit('Save duties', 'save')), pill(done + ' of ' + ALL_TASKS.length, done === ALL_TASKS.length ? 'green' : 'gold'), 'cx-taskpanel');
  }

  function signPart(n, t) {
    const day0 = closed(), who = env().role();
    if (day0) return panel('Day closed', `<p class="cx-closed">${icon('check')} Closed by <b>${esc(day0.by)}</b> at ${esc(day0.at)}. Net sales ${money(day0.net)} · ${day0.diff === 0 ? 'drawer balanced' : (day0.diff > 0 ? 'over ' : 'short ') + money(Math.abs(day0.diff))}.</p>
      <div class="suite-actions">${action('cx-print', 'Print Z report', 'os-primary', { 'data-value': day0.date })}${['owner', 'gm', 'manager'].includes(who.id) ? action('cx-reopen', 'Reopen the day') : ''}</div>`, pill('Closed', 'green'), 'cx-sign');
    const checks = ready(n, t), ok = checks.every(([, , good]) => good);
    return panel('Sign off', `<ol class="cx-steps">${checks.map(([id, label, good]) => `<li class="${good ? 'is-done' : ''}">${icon(good ? 'check' : 'pause')}<span>${esc(label)}</span></li>`).join('')}</ol>
      ${form('sign', field('by', 'Closing manager', who.person || 'Manager', 'text', { required: true, maxlength: 60, autocomplete: 'name' }),
        `<button class="btn os-primary" type="submit" value="sign"${ok ? '' : ' disabled aria-disabled="true"'}>Close the day</button>${ok ? '' : '<small class="os-subtle">Finish the steps above to close.</small>'}`)}`, pill(checks.filter(([, , g]) => g).length + ' of 3 ready', ok ? 'green' : 'gold'), 'cx-sign');
  }

  function historyPart() {
    const rows = history(), pick = rows.find(row => row.date === ui().selected);
    const list = table(['Date', 'Net sales', 'Orders', 'Tips', 'Drawer', 'Closed by'], rows.map(row => ({ id: row.date, cells: [
      action('select', new Date(row.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), 'suite-row-link', { 'data-value': row.date }),
      money(row.net), String(row.orders), money(row.tips), pill(row.diff === 0 ? 'Balanced' : (row.diff > 0 ? 'Over ' : 'Short ') + money(Math.abs(row.diff)), Math.abs(row.diff) <= TOLERANCE ? 'green' : 'red'), esc(row.by) + (row.sample ? ' <small class="os-subtle">sample</small>' : '')] })), { limit: 7 });
    const detail = pick ? panel('Closed ' + pick.date, `<ul class="suite-list"><li>${icon('coin')}<span>Net sales</span><b>${money(pick.net)}</b></li><li>${icon('cart')}<span>Orders</span><b>${pick.orders}</b></li><li>${icon('star')}<span>Tips</span><b>${money(pick.tips)}</b></li><li>${icon('people')}<span>Closed by</span><b>${esc(pick.by)}</b></li></ul>${pick.note ? `<blockquote>${esc(pick.note)}</blockquote>` : ''}
      <div class="suite-actions">${action('cx-print', 'Print Z report', '', { 'data-value': pick.date })}</div>`, action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail') : '';
    return `<div class="suite-split"><div class="suite-stack">${panel('Closed days', list, action('cx-export', 'Export CSV'))}</div><div class="suite-stack">${detail || panel('About History', '<p class="os-subtle">Each signed close is kept here with its sales, drawer result and notes. Pick a day to see or print it.</p>')}</div></div>`;
  }

  function render() {
    const n = numbers(), t = today(), lock = Boolean(closed()), group = S.tab('close');
    const got = counted(t.count), diff = hasCount(t.count) ? got - n.expected : null;
    const head = metrics([
      ['Net sales', money(n.net), 'coin', 'green'], ['Orders', String(n.orders), 'cart', 'blue'], ['Tips', money(n.tips), 'star', 'gold'],
      ['Drawer', diff == null ? 'Not counted' : diff === 0 ? 'Balanced' : (diff > 0 ? '+' : '−') + money(Math.abs(diff)), 'coin', diff == null ? 'slate' : Math.abs(diff) <= TOLERANCE ? 'green' : 'red']
    ]);
    const body = group === 'history' ? historyPart()
      : `${head}<div class="cx-grid"><div class="suite-stack">${openPart(n, t, lock)}${salesPart(n)}${tasksPart(n, t, lock)}</div><div class="suite-stack">${cashPart(n, t, lock)}${signPart(n, t)}</div></div>`;
    const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    return page('Close the day', dateLabel + ' · ' + env().branchName() + (lock ? ' · closed' : ''), 'report',
      action('cx-print', 'Print Z report', '', { 'data-value': day() }),
      tabs([['close', 'Today'], ['history', 'History']], group) + body);
  }

  function zReport(date) {
    const isToday = date === day(), n = numbers(), t = today(), row = isToday ? closed() : history().find(r => r.date === date);
    const line = (a, b) => `<tr><td>${esc(a)}</td><td>${b}</td></tr>`;
    const body = isToday
      ? `${n.channels.map(c => line(c.name + (c.sample ? ' (sample)' : ''), money(c.gross))).join('')}${line('Gross sales', money(n.gross))}${line('Discounts', '−' + money(n.discounts))}${line('Refunds', '−' + money(n.refunds))}${line('<b>Net sales</b>', '<b>' + money(n.net) + '</b>')}${line('Tax', money(n.tax))}${line('Tips', money(n.tips))}
        ${n.tenders.map(([name, v]) => line(name, money(v))).join('')}${line('Expected cash', money(n.expected))}${line('Counted cash', money(counted(t.count)))}${line('Over / short', money(counted(t.count) - n.expected))}`
      : row ? `${line('Net sales', money(row.net))}${line('Orders', row.orders)}${line('Tips', money(row.tips))}${line('Over / short', money(row.diff))}` : '';
    const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Z report ${esc(date)}</title><style>body{font:14px/1.45 ui-monospace,Menlo,monospace;max-width:380px;margin:24px auto;color:#111}h1{font-size:18px;text-align:center;margin:0}p{text-align:center;margin:4px 0 14px}table{width:100%;border-collapse:collapse}td{padding:3px 0;border-bottom:1px dashed #bbb}td+td{text-align:right}footer{margin-top:14px;text-align:center;font-size:12px}</style></head>
      <body><h1>Royal India Palace</h1><p>${esc(env().branchName())} · Z report · ${esc(date)}</p><table>${body}</table><footer>${row ? 'Closed by ' + esc(row.by) + (row.at ? ' at ' + esc(row.at) : '') : 'Not closed yet'}${row?.note ? '<br>' + esc(row.note) : ''}</footer></body></html>`;
    const win = window.open('', '_blank', 'width=460,height=720');
    if (!win) { env().say('Allow pop-ups to print the Z report.'); return; }
    win.document.write(doc); win.document.close(); win.focus(); setTimeout(() => win.print(), 250);
  }

  function act(cmd, value) {
    const t = today();
    if (cmd === 'cx-print') return zReport(value || day());
    if (cmd === 'cx-clear-count') { t.count = {}; save('Count cleared'); }
    if (cmd === 'cx-reopen') { data().days = data().days.filter(row => row.date !== day()); save('Day reopened. Close it again when you are done.'); }
    if (cmd === 'cx-export') csv('closed-days', ['Date', 'Net sales', 'Orders', 'Tips', 'Over/short', 'Closed by', 'Note'], history().map(row => [row.date, (row.net / 100).toFixed(2), row.orders, (row.tips / 100).toFixed(2), (row.diff / 100).toFixed(2), row.by, row.note || '']));
  }
  function submitForm(name, values) {
    const t = today();
    if (closed() && name !== 'sign') return;
    if (name === 'cash') { t.count = Object.fromEntries(DENOMS.map(([value]) => [value, Math.max(0, Math.min(9999, parseInt(values.get('d' + value), 10) || 0))]).filter(([, v]) => v)); save('Drawer count saved'); }
    if (name === 'tasks') { t.tasks = Object.fromEntries(values.getAll('task').filter(id => ALL_TASKS.includes(id)).map(id => [id, true])); t.temp = String(values.get('temp') || '').slice(0, 6); t.note = String(values.get('note') || '').slice(0, 500); save('Closing duties saved'); }
    if (name === 'sign') {
      const n = numbers();
      if (!ready(n, t).every(([, , good]) => good)) { env().error('Finish the steps above before closing the day.'); return; }
      const by = String(values.get('by') || '').trim().slice(0, 60);
      if (!by) { env().error('Add the closing manager’s name.'); return; }
      data().days.unshift({ date: day(), net: n.net, orders: n.orders, tips: n.tips, diff: counted(t.count) - n.expected, by, at: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), note: [t.note, t.carry ? 'Carried to tomorrow: ' + [...n.open, ...n.pendingRefunds, ...n.reports].map(o => o.id).join(', ') : ''].filter(Boolean).join(' · ') });
      data().days.splice(60);
      save('Day closed. The Z report is ready to print.');
    }
  }
  // Live totals while counting, without redrawing the page (so the cursor stays in the box)
  function input(control) {
    const formEl = control.closest('[data-suite-form="cash"]');
    if (!formEl) return;
    const n = numbers(), count = Object.fromEntries(DENOMS.map(([value]) => [value, Math.max(0, parseInt(formEl.elements['d' + value].value, 10) || 0)]));
    for (const [value] of DENOMS) { const out = formEl.querySelector(`[data-cx-line="${value}"]`); if (out) out.textContent = money(value * count[value]); }
    const got = counted(count), diff = got - n.expected, any = hasCount(count);
    formEl.querySelector('[data-cx-counted]').textContent = money(got);
    formEl.querySelector('[data-cx-deposit]').textContent = money(Math.max(0, got - FLOAT));
    const box = formEl.querySelector('[data-cx-diff]');
    box.className = 'cx-line cx-diff tone-' + (!any ? 'slate' : Math.abs(diff) <= TOLERANCE ? 'green' : 'red');
    box.querySelector('b').textContent = !any ? 'Not counted' : diff === 0 ? 'Balanced' : (diff > 0 ? 'Over ' : 'Short ') + money(Math.abs(diff));
  }
  function change(control) {
    if (control.name === 'carry') { today().carry = control.checked; save(control.checked ? 'Open items will carry to tomorrow' : 'Open items must be handled first'); }
    if (control.name === 'task' && !closed()) {
      const t = today(); if (control.checked) t.tasks[control.value] = true; else delete t.tasks[control.value];
      const name = control.value; save('Saved');
      env().root.querySelector(`input[name="task"][value="${name}"]`)?.focus();
    }
  }
  S.register('closeout', { title: 'Close the day', render, act, submit: submitForm, input, change });
  globalThis.PalaceCloseout = { numbers, counted, history };
})();
