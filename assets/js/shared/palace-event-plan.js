/* What happens between "quote accepted" and the event day, for catering, banquets, ballroom and décor:
   - the agreement: the terms the guest reads and signs (typed name) when they accept the quote;
   - the payment schedule: deposit, a second payment for events booked far ahead, and the balance before the day;
   - the final guest count: the guest confirms it in My Palace until the deadline, then it is locked;
   - the event sheet (BEO): timeline, menu, room, bar, staffing, dietary notes and billing, printed for the team.
   Shared by the dashboard (Event requests → Event sheet) and My Palace (Events). It sits beside PalaceEvents
   (palace-events.js) and keeps only its own facts here; the count and money go through PalaceEvents.update.
   PREVIEW: kept in this browser (localStorage). Amounts are in minor units: 10000 is $100. */
(() => {
  const KEY = 'palace-event-plan';
  const E = () => globalThis.PalaceEvents;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const write = all => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* Kept for this visit only. */ } };
  const text = (value, max = 200) => String(value ?? '').trim().slice(0, max);
  const iso = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const shift = (day, days) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) return ''; const at = new Date(day + 'T12:00:00'); at.setDate(at.getDate() + days); return iso(at); };
  const today = () => iso(new Date());
  const between = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);

  /* House rules by service: when the count is due, when the balance is due, and whether the price follows the count */
  const RULES = {
    catering: { countDays: 3, balanceDays: 2, perGuest: true, deposit: .5 },
    banquet: { countDays: 7, balanceDays: 7, perGuest: true, deposit: .2 },
    ballroom: { countDays: 7, balanceDays: 7, perGuest: false, deposit: .2 },
    decor: { countDays: 7, balanceDays: 5, perGuest: false, deposit: .5 }
  };
  const rule = row => RULES[row?.service] || RULES.catering;
  const VERSION = '2026-12';
  const TERMS = row => [
    ['Your date is held', 'Paying the deposit holds your date, hall and team. The quote is valid until the date shown on it.'],
    ['Payments', `The deposit is due today. ${row.date && between(today(), row.date) > 45 ? 'Half of the total is due 30 days before the event. ' : ''}The balance is due ${rule(row).balanceDays} days before the event.`],
    ['Final guest count', `Confirm your final guest count ${rule(row).countDays} days before the event. After that it is locked, and you are billed for the final count or the guests who attend, whichever is higher.`],
    ['Changing or cancelling', 'More than 60 days before: the deposit is refunded less a $100 fee. 30 to 60 days: the deposit is kept. Under 30 days: half of the total is due. Under 7 days: the full total is due.'],
    ['Food and drink', 'All food and drink is from our kitchen and bar, unless the ballroom quote allows an outside caterer. Alcohol is served to guests 21 and over with ID, and service ends 30 minutes before the event ends.'],
    ['Service charge and tax', 'Prices include setup and cleanup. A 20% service charge and sales tax are added to food and drink.'],
    ['The hall', 'Décor, music and timings follow the hall’s rules. Damage beyond normal use is charged against the security deposit.']
  ];

  const get = id => read()[id] || {};
  function set(id, change) { const all = read(); all[id] = { ...(all[id] || {}), ...change }; write(all); return all[id]; }

  // The deposit is set when the quote is accepted; a later change to the count moves the balance, not the deposit
  const deposit = row => { const base = row.deposit ? 0 : get(row.id).terms?.total || row.total; return row.deposit || (base ? Math.round(base * (row.hall ? .2 : rule(row).deposit)) : 0); };
  /* The payment schedule, with what is paid so far laid against it in order */
  function schedule(row) {
    if (!row?.total) return [];
    const accepted = get(row.id).terms?.at?.slice(0, 10) || row.created || today();
    const dep = Math.min(row.total, deposit(row));
    const items = [{ id: 'deposit', label: 'Deposit to hold the date', amount: dep, due: accepted }];
    if (row.date && between(accepted, row.date) > 45 && row.total - dep > 0) {
      const half = Math.max(0, Math.round(row.total * .5) - dep);
      if (half) items.push({ id: 'second', label: 'Second payment (half of the total)', amount: half, due: shift(row.date, -30) });
    }
    const rest = row.total - items.reduce((t, item) => t + item.amount, 0);
    if (rest > 0) items.push({ id: 'balance', label: 'Balance', amount: rest, due: row.date ? shift(row.date, -rule(row).balanceDays) : '' });
    let left = row.paid || 0;
    return items.map(item => {
      const paid = Math.min(item.amount, left); left -= paid;
      const state = paid >= item.amount ? 'paid' : item.due && item.due < today() ? 'late' : 'due';
      return { ...item, paid, owed: item.amount - paid, state };
    });
  }
  const nextDue = row => schedule(row).find(item => item.state !== 'paid') || null;

  /* The final guest count */
  function countInfo(row) {
    const plan = get(row.id), due = row.date ? shift(row.date, -rule(row).countDays) : '';
    const open = !['Cancelled', 'Completed'].includes(row.status) && !!due && today() <= due;
    const cap = row.hall ? (E()?.halls().find(h => h.id === row.hall)?.capacity || 0) : 0;
    return { due, open, locked: !!due && today() > due, final: plan.count?.final ?? null, at: plan.count?.at || '', by: plan.count?.by || '', from: plan.count?.from ?? row.guests, cap, perGuest: rule(row).perGuest };
  }
  // What the total becomes for a new count: food is priced per guest; a hall, bar or décor price stays.
  const totalFor = (row, guests) => !row.total || !row.guests || !rule(row).perGuest ? row.total : Math.round(row.total / row.guests * guests);
  function confirmCount(id, guests, by, from = 'guest') {
    const row = E()?.get(id);
    if (!row) return { error: 'This event is no longer here.' };
    const info = countInfo(row), n = Math.round(Number(guests));
    if (!Number.isFinite(n) || n < 1 || n > 2000) return { error: 'Enter a guest count between 1 and 2,000.' };
    if (from === 'guest' && !info.open) return { error: info.locked ? 'The final count was due on ' + info.due + ' and is now locked. Call us to change it.' : 'The final count can’t be changed now.' };
    if (info.cap && n > info.cap) return { error: (E().hallName(row.hall) || 'The hall') + ' holds up to ' + info.cap + ' guests.' };
    const total = totalFor(row, n), before = row.guests;
    set(id, { count: { final: n, at: new Date().toISOString().slice(0, 16), by: text(by, 60), from: get(id).count?.from ?? before } });
    const money = cents => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    E().update(id, { guests: n, ...(total !== row.total ? { total, deposit: deposit(row) } : {}) }, {
      by: text(by, 60) || 'Royal India Palace', from, guest: true,
      text: `Final guest count: ${n}${n !== before ? ' (was ' + before + ')' : ''}.${total !== row.total ? ' New total ' + money(total) + '.' : ''}`
    });
    return { ok: true, total, guests: n };
  }

  /* The agreement */
  function sign(id, name) {
    const row = E()?.get(id), who = text(name, 80);
    if (!row) return { error: 'This event is no longer here.' };
    if (who.split(/\s+/).filter(Boolean).length < 2) return { error: 'Type your full name (first and last) to sign.' };
    set(id, { terms: { name: who, at: new Date().toISOString().slice(0, 16), version: VERSION, total: row.total } });
    return { ok: true };
  }
  const signed = id => get(id).terms || null;

  /* The event sheet (BEO) */
  const DEFAULT_RUN = {
    banquet: [['16:30', 'Décor and floor set; kitchen line check'], ['17:30', 'Staff briefing'], ['18:00', 'Doors open, welcome drinks'], ['18:30', 'Passed appetizers'], ['19:30', 'Dinner buffet opens'], ['20:30', 'Cake and toasts'], ['21:00', 'Dance floor opens'], ['22:30', 'Last call at the bar'], ['23:00', 'Guests leave; teardown']],
    ballroom: [['16:00', 'Hall set to the chosen layout'], ['17:30', 'Bar set and staff briefing'], ['18:00', 'Doors open'], ['18:15', 'Bar opens'], ['22:30', 'Last call'], ['23:00', 'Event ends; teardown by 23:45']],
    catering: [['08:30', 'Prep starts (head chef)'], ['10:45', 'Trays packed and labelled; allergens checked'], ['11:15', 'Driver loads or guest pickup ready'], ['12:00', 'Food served']],
    decor: [['13:00', 'Load-in at the hall'], ['16:00', 'Setup finished'], ['16:30', 'Walk-through with the host'], ['23:15', 'Teardown starts']]
  };
  function sheet(row) {
    const plan = get(row.id), n = row.guests || 0;
    const staff = row.service === 'decor' ? [['Décor crew', Math.max(2, Math.ceil(n / 80))]]
      : row.service === 'catering' ? [['Cooks', Math.max(1, Math.ceil(n / 60))], ['Packers', 1], row.fulfil === 'delivery' ? ['Drivers', Math.max(1, Math.ceil(n / 120))] : null].filter(Boolean)
      : [['Event captain', 1], ['Servers', Math.max(2, Math.ceil(n / 20))], ['Bartenders', Math.max(1, Math.ceil(n / 75))], ['Bussers', Math.max(1, Math.ceil(n / 50))], row.service === 'banquet' ? ['Cooks on the line', Math.max(2, Math.ceil(n / 50))] : null].filter(Boolean);
    return {
      run: plan.run?.length ? plan.run : DEFAULT_RUN[row.service] || DEFAULT_RUN.banquet,
      dietary: plan.dietary ?? (row.updates || []).filter(u => /vegan|vegetarian|allerg|nut|gluten|jain|halal|dairy/i.test(u.text)).map(u => u.text).join(' ').slice(0, 300),
      room: plan.room ?? '', kitchen: plan.kitchen ?? '', staff, sentAt: plan.sentAt || ''
    };
  }
  function saveSheet(id, values) {
    const run = (values.run || []).map(([time, what]) => [/^\d{2}:\d{2}$/.test(time) ? time : '', text(what, 120)]).filter(([time, what]) => time && what).sort((a, b) => a[0].localeCompare(b[0])).slice(0, 20);
    return set(id, { run, dietary: text(values.dietary, 400), room: text(values.room, 400), kitchen: text(values.kitchen, 400) });
  }
  const markSent = id => set(id, { sentAt: new Date().toISOString().slice(0, 16) });

  /* A printable sheet, used by the dashboard's Print button */
  function printable(row, { money, day, hall, slot, lead }) {
    const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const s = sheet(row), c = countInfo(row), pay = schedule(row), t = signed(row.id);
    const time12 = v => { const [h, m] = v.split(':').map(Number); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
    const sec = (title, body) => body ? `<section><h2>${esc(title)}</h2>${body}</section>` : '';
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Event sheet ${esc(row.id)}</title><style>
      body{font:13px/1.45 -apple-system,Segoe UI,Roboto,sans-serif;color:#111;max-width:820px;margin:24px auto;padding:0 18px}
      header{display:flex;justify-content:space-between;gap:16px;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:12px}
      h1{font-size:20px;margin:0}h2{font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin:16px 0 6px;border-bottom:1px solid #ccc;padding-bottom:3px}
      .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.grid div{border:1px solid #ddd;border-radius:6px;padding:6px 8px}.grid small{display:block;color:#555;font-size:11px}
      table{width:100%;border-collapse:collapse}td,th{padding:4px 6px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}td.r,th.r{text-align:right}
      .sig{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:28px}.sig div{border-top:1px solid #111;padding-top:4px;font-size:12px}
      @media print{body{margin:0}}</style></head><body>
      <header><div><h1>${esc(row.title)}</h1><div>${esc(row.id)} · Banquet event order · Royal India Palace</div></div><div style="text-align:right">${esc(day(row.date))}<br>${esc(slot)}</div></header>
      <div class="grid"><div><small>Guests (final)</small><b>${esc(c.final ?? row.guests)}</b>${c.final == null ? ' (not final yet)' : ''}</div><div><small>Where</small><b>${esc(hall || (row.fulfil === 'delivery' ? 'Delivery' : 'Pickup'))}</b></div>
        <div><small>Host</small><b>${esc(row.guest?.name)}</b><br>${esc(row.guest?.phone || '')}</div><div><small>Coordinator</small><b>${esc(lead)}</b></div></div>
      ${sec('Timeline', `<table>${s.run.map(([time, what]) => `<tr><td style="width:90px">${esc(time12(time))}</td><td>${esc(what)}</td></tr>`).join('')}</table>`)}
      ${sec('Menu, décor and bar', (row.details || []).length ? `<table>${row.details.map(([k, v]) => `<tr><th style="width:140px">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>` : '')}
      ${sec('Dietary and allergens', s.dietary ? `<p>${esc(s.dietary)}</p>` : '<p>None given.</p>')}
      ${sec('Room setup', s.room ? `<p>${esc(s.room)}</p>` : '')}
      ${sec('Kitchen notes', s.kitchen ? `<p>${esc(s.kitchen)}</p>` : '')}
      ${(() => { const seat = globalThis.PalaceSeating && row.hall ? globalThis.PalaceSeating.summary(row) : null; return seat && seat.guests ? sec('Meals and seating', `<p>${seat.seated} of ${seat.guests} guests seated at ${seat.tables} tables.</p><table>${Object.entries(seat.meals).map(([m, n]) => `<tr><td>${esc(m)}</td><td class="r">${n}</td></tr>`).join('')}</table>${seat.diets.length ? `<p>${seat.diets.map(esc).join('; ')}</p>` : ''}`) : ''; })()}
      ${sec('Staffing', `<table>${s.staff.map(([role, count]) => `<tr><td>${esc(role)}</td><td class="r">${count}</td></tr>`).join('')}</table>`)}
      ${sec('Billing', `<table>${pay.map(p => `<tr><td>${esc(p.label)}</td><td>${esc(p.due ? day(p.due) : '')}</td><td class="r">${esc(money(p.amount))}</td><td class="r">${p.state === 'paid' ? 'Paid' : p.state === 'late' ? 'Late' : 'Due'}</td></tr>`).join('')}<tr><th>Total</th><td></td><th class="r">${esc(money(row.total))}</th><th class="r">Balance ${esc(money(Math.max(0, row.total - row.paid)))}</th></tr></table>
        <p>${t ? 'Agreement signed by ' + esc(t.name) + ' on ' + esc(t.at.replace('T', ' at ')) + '.' : 'Agreement not signed yet.'}</p>`)}
      <div class="sig"><div>Host</div><div>Royal India Palace</div></div></body></html>`;
  }

  globalThis.PalaceEventPlan = { KEY, RULES, VERSION, TERMS, get, schedule, nextDue, deposit, countInfo, totalFor, confirmCount, sign, signed, sheet, saveSheet, markSent, printable, shift };
})();
