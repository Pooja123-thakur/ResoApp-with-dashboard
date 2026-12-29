/* Staff schedule & time clock (page=schedule), as 7shifts, Homebase or Toast Scheduling run it:
   Managers (owner, GM, branch manager, shift lead):
   - Schedule: the week by person, shifts added and edited in place, coverage against the forecast, labour cost and
     labour % of forecast sales, warnings (overtime, clopens under 10 hours, time off, open shifts), copy last week, publish.
   - Time clock: who is in, on break, late or not in yet, with clock in / break / clock out on their behalf.
   - Timesheets: scheduled against worked hours, overtime at 1.5×, wage cost, punch edits, approve the week, payroll CSV.
   - Requests: time off and shift swaps to approve or decline, with the shifts they touch.
   Everyone else gets My shifts: clock in and out, breaks, their week, open shifts to pick up, time off and swaps.
   Sample data in this browser; the team comes from Team & permissions plus the people behind each dashboard profile. */
(() => {
  const S = window.OwnerSuite;
  if (!S) return;
  const { esc, icon, day, field, form, submit, action, pill, panel, page, tabs, metrics, table, list, empty, ui, store, save, modal, close, csv } = S;
  const env = () => S.env();
  const money = cents => env().money(Math.round(cents));
  const MANAGERS = ['owner', 'gm', 'manager', 'shiftlead', 'finance', 'superadmin'];
  const isManager = () => MANAGERS.includes(env().role().id);
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const RATE = { 'Shift Manager': 2400, 'Head Chef': 2800, 'Tandoor Chef': 2200, 'Line Cook': 1900, Server: 1065, Bartender: 1065, Host: 1700, Cashier: 1700, Runner: 1600, Expo: 1800, Dispatcher: 1800, 'Delivery Driver': 1600,
    'Catering & Events Manager': 2700, 'Banquet & Ballroom Manager': 2700, 'Décor Coordinator': 2200, 'Marketing Manager': 2600, Accountant: 3000, 'General Manager': 0, Owner: 0 };
  const DEPT = job => /Chef|Cook|Expo/.test(job) ? 'Kitchen' : /Server|Bartender|Host|Cashier|Runner|Shift/.test(job) ? 'Floor' : /Driver|Dispatch/.test(job) ? 'Delivery' : /Events|Banquet|Décor/.test(job) ? 'Events' : 'Office';
  const TONE = { Kitchen: 'orange', Floor: 'blue', Delivery: 'purple', Events: 'green', Office: 'slate' };
  // The people behind each dashboard profile, so My shifts finds whoever is signed in
  const PROFILES = [['Marcus Bell', 'General Manager', 'MTWTF..', '11:00', '19:00'], ['Alex Rivera', 'Shift Manager', '..WTFSS', '16:00', '23:30'], ['Nora Ahmed', 'Shift Manager', 'MT..FSS', '11:00', '19:30'],
    ['Daniel Kim', 'Host', '...TFSS', '17:00', '22:30'], ['Grace Chen', 'Server', '..WTFSS', '17:00', '23:00'], ['Jasmine Torres', 'Cashier', 'MTW.F.S', '11:00', '19:00'], ['Vikram Rao', 'Head Chef', 'MTW.FS.', '11:00', '20:00'],
    ['Suresh Kumar', 'Line Cook', '.TWTFS.', '15:00', '23:00'], ['Omar Haddad', 'Expo', '..WTFSS', '16:00', '23:00'], ['Kevin Brooks', 'Runner', '..WTFSS', '17:00', '23:00'], ['Fatima Ali', 'Dispatcher', 'MTW..SS', '11:30', '19:30'],
    ['Marco Silva', 'Delivery Driver', '.TWTFS.', '17:00', '23:00'], ['Sofia Martinez', 'Catering & Events Manager', 'MTWTF..', '10:00', '18:00'], ['Rohan Kapoor', 'Banquet & Ballroom Manager', '...TFSS', '14:00', '23:30'],
    ['Ayesha Khan', 'Décor Coordinator', '..WTFS.', '10:00', '19:00'], ['Hannah Lee', 'Marketing Manager', 'MTWTF..', '09:30', '17:30'], ['Anita Desai', 'Accountant', 'MTWTF..', '09:00', '17:00'],
    ['Mohan Das', 'Tandoor Chef', '.TWTFS.', '15:00', '23:00'], ['Priya Nair', 'Line Cook', 'MT..FSS', '11:00', '19:00'],
    ['Anil Joshi', 'Line Cook', 'MTW...S', '16:00', '23:00'], ['Meena Iyer', 'Line Cook', 'MT.T.S.', '11:00', '17:00'], ['Leo Martins', 'Server', 'MT..FS.', '17:00', '22:30'],
    ['Isha Nair', 'Server', 'MTW..S.', '11:30', '16:30'], ['Tom Reyes', 'Bartender', '...TFSS', '17:00', '23:30'], ['Ravi Kumar', 'Delivery Driver', 'MT..FSS', '17:00', '22:00'], ['Sam Ortiz', 'Delivery Driver', 'MTW...S', '11:30', '16:30']];

  const toMin = hhmm => { const [h, m] = String(hhmm).split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const hhmm = min => String(Math.floor(((min % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((min % 60) + 60) % 60).padStart(2, '0');
  const clock12 = min => { const h = Math.floor(((min % 1440) + 1440) % 1440 / 60), m = ((min % 60) + 60) % 60; return ((h % 12) || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
  const length = sh => { let d = toMin(sh.end) - toMin(sh.start); if (d <= 0) d += 1440; return d; };
  const hours = min => (Math.round(min / 6) / 10).toFixed(1);
  const iso = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  const monday = (offset = 0) => { const at = new Date(); at.setHours(12, 0, 0, 0); at.setDate(at.getDate() - ((at.getDay() + 6) % 7) + offset * 7); return iso(at); };
  const addDays = (date, n) => { const at = new Date(date + 'T12:00:00'); at.setDate(at.getDate() + n); return iso(at); };
  const label = date => new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const nowMin = () => { const at = new Date(); return at.getHours() * 60 + at.getMinutes(); };
  const hash = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };

  /* ---------- people ---------- */
  function people() {
    const team = env().state().suite?.team?.members || [];
    const parse = shift => { const m = String(shift).match(/(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/); if (!m) return null; const t = (h, mm, ap) => hhmm((Number(h) % 12 + (ap === 'PM' ? 12 : 0)) * 60 + Number(mm)); return [t(m[1], m[2], m[3]), t(m[4], m[5], m[6])]; };
    const list = [];
    for (const m of team) if (m.status === 'Active' && m.job !== 'Owner') { const times = parse(m.shift); list.push({ id: m.id, name: m.name, job: m.job, week: m.week, start: times?.[0] || '11:00', end: times?.[1] || '19:00' }); }
    for (const [name, job, week, start, end] of PROFILES) if (!list.some(p => p.name === name)) list.push({ id: 'PF-' + name.toLowerCase().replace(/[^a-z]+/g, '-'), name, job, week, start, end });
    return list.map(p => ({ ...p, dept: DEPT(p.job), rate: RATE[p.job] ?? 1800 }));
  }
  const person = id => people().find(p => p.id === id) || { id, name: 'Open shift', job: '', dept: 'Floor', rate: 0 };
  const me = () => people().find(p => p.name === env().role().person) || null;

  /* ---------- the store ---------- */
  function weekShifts(start, pattern = true) {
    return people().flatMap(p => [...p.week].map((c, i) => c === '.' ? null : { id: 'SH-' + p.id + '-' + addDays(start, i), who: p.id, date: addDays(start, i), start: p.start, end: p.end, role: p.job })).filter(Boolean)
      .concat(pattern ? [{ id: 'SH-open-' + addDays(start, 5), who: '', date: addDays(start, 5), start: '17:00', end: '23:00', role: 'Server', note: 'Saturday rush' }] : []);
  }
  const data = () => store('staffing-' + env().branchId(), () => ({ weeks: {}, punches: {}, requests: [], approved: {}, seq: 1 }));
  function week(start) {
    const d = data();
    if (!d.weeks[start]) {
      d.weeks[start] = { published: start <= monday(0), publishedAt: start <= monday(0) ? addDays(start, -14) : '', shifts: weekShifts(start) };
      if (start === monday(0)) seedPunches(d.weeks[start]);
    }
    if (!d.requests.length && start === monday(0)) seedRequests(d.weeks[start]);
    return d.weeks[start];
  }
  function seedPunches(w) {
    const d = data(), today = iso(new Date()), now = nowMin();
    // The last person due in today hasn't arrived yet, so the time clock shows someone late
    const lateOne = w.shifts.filter(s => s.who && s.date === today && toMin(s.start) + 5 < now).sort((a, b) => b.start.localeCompare(a.start))[0];
    for (const sh of w.shifts) {
      if (!sh.who || sh.date > today || sh === lateOne) continue;
      const r = hash(sh.id), late = r > .9 ? 14 : Math.round(r * 6) - 3, s = toMin(sh.start) + late, e = toMin(sh.start) + length(sh) + Math.round(hash(sh.id + 'o') * 30) - 6;
      if (sh.date === today && s > now) continue;
      const rec = { in: hhmm(s), out: sh.date < today || e <= now ? hhmm(e) : '', breaks: length(sh) > 360 ? [[hhmm(s + 240), sh.date < today || s + 270 <= now ? hhmm(s + 270) : '']] : [] };
      if (rec.breaks[0] && sh.date === today && s + 240 > now) rec.breaks = [];
      (d.punches[sh.date] ||= {})[sh.who] = rec;
    }
  }
  function seedRequests(w) {
    const d = data(), find = name => people().find(p => p.name === name);
    const a = find('Grace Chen'), b = find('Kevin Brooks'), c = find('Priya Nair');
    if (a) d.requests.push({ id: 'RQ-' + d.seq++, who: a.id, kind: 'Time off', from: addDays(monday(1), 4), to: addDays(monday(1), 5), note: 'Cousin’s wedding', status: 'Pending', made: day(-1) });
    const swap = w.shifts.find(s => s.who === b?.id && s.date > iso(new Date()));
    if (b && swap) d.requests.push({ id: 'RQ-' + d.seq++, who: b.id, kind: 'Swap', shift: swap.id, to: a?.id || '', from: swap.date, note: 'Exam that evening', status: 'Pending', made: day(-2) });
    if (c) d.requests.push({ id: 'RQ-' + d.seq++, who: c.id, kind: 'Time off', from: addDays(monday(0), -3), to: addDays(monday(0), -3), note: 'Doctor', status: 'Approved', made: day(-10) });
  }
  const offOn = (who, date) => data().requests.some(r => r.kind === 'Time off' && r.status === 'Approved' && r.who === who && date >= r.from && date <= r.to);

  /* ---------- the forecast each day is staffed against ---------- */
  function forecast(date) {
    const dow = new Date(date + 'T12:00:00').getDay(), weekend = dow === 5 || dow === 6, sunday = dow === 0;
    const fest = window.PalaceFestivals?.list?.find(f => date >= f.date && date <= f.end), lift = fest ? 1.25 : 1;
    const orders = Math.round((weekend ? 112 : sunday ? 96 : 78) * lift), covers = Math.round((weekend ? 164 : sunday ? 140 : 92) * lift);
    return { sales: orders * 3200 + covers * 2800, need: { Kitchen: orders > 120 ? 6 : orders > 95 ? 5 : 4, Floor: covers > 170 ? 7 : covers > 120 ? 6 : 4, Delivery: orders > 120 ? 4 : 3 } };
  }

  function worked(rec, upTo = nowMin()) {
    if (!rec?.in) return 0;
    let total = (rec.out ? toMin(rec.out) : upTo) - toMin(rec.in); if (total < 0) total += 1440;
    for (const [s, e] of rec.breaks || []) { let b = (e ? toMin(e) : upTo) - toMin(s); if (b < 0) b += 1440; total -= b; }
    return Math.max(0, total);
  }
  function weekNumbers(start) {
    const w = week(start), dates = DAYS.map((_, i) => addDays(start, i)), all = people();
    const byPerson = Object.fromEntries(all.map(p => [p.id, 0]));
    for (const sh of w.shifts) if (sh.who) byPerson[sh.who] = (byPerson[sh.who] || 0) + length(sh);
    const cost = w.shifts.reduce((t, sh) => t + (sh.who && ['Kitchen', 'Floor', 'Delivery'].includes(person(sh.who).dept) ? person(sh.who).rate * length(sh) / 60 : 0), 0);
    const sales = dates.reduce((t, date) => t + forecast(date).sales, 0);
    const warnings = [];
    for (const p of all) if ((byPerson[p.id] || 0) > 40 * 60) warnings.push(['red', p.name + ' is scheduled ' + hours(byPerson[p.id]) + ' hours: ' + hours(byPerson[p.id] - 2400) + ' hours of overtime.']);
    for (const p of all) {
      const mine = w.shifts.filter(s => s.who === p.id).sort((a, b) => a.date.localeCompare(b.date));
      for (let i = 1; i < mine.length; i++) { const a = mine[i - 1], b = mine[i]; if (addDays(a.date, 1) !== b.date) continue; let rest = 1440 - toMin(a.end) + toMin(b.start); if (toMin(a.end) < toMin(a.start)) rest -= 1440; if (rest < 600) warnings.push(['orange', p.name + ' closes ' + label(a.date) + ' and opens ' + label(b.date) + ': only ' + hours(rest) + ' hours’ rest (a “clopen”).']); }
      for (const s of mine) if (offOn(p.id, s.date)) warnings.push(['red', p.name + ' has approved time off on ' + label(s.date) + ' but is on the schedule.']);
    }
    const open = w.shifts.filter(s => !s.who);
    if (open.length) warnings.push(['gold', open.length + ' open shift' + (open.length > 1 ? 's' : '') + ' nobody has picked up yet.']);
    const cover = dates.map(date => { const f = forecast(date), have = {}; for (const s of w.shifts) if (s.date === date && s.who) { const dpt = person(s.who).dept; have[dpt] = (have[dpt] || 0) + 1; } return { date, f, have }; });
    for (const c of cover) { const short = ['Kitchen', 'Floor', 'Delivery'].filter(dpt => (c.have[dpt] || 0) < c.f.need[dpt]).map(dpt => (c.f.need[dpt] - (c.have[dpt] || 0)) + ' ' + dpt.toLowerCase()); if (short.length) warnings.push(['gold', label(c.date) + ': short ' + short.join(', ') + ' against the forecast.']); }
    const total = Object.values(byPerson).reduce((t, v) => t + v, 0);
    return { w, dates, byPerson, cost, sales, labour: sales ? Math.round(cost / sales * 1000) / 10 : 0, warnings, cover, total, open };
  }

  /* ---------- Schedule ---------- */
  function scheduleTab(start) {
    const n = weekNumbers(start), today = iso(new Date()), all = people().sort((a, b) => a.dept.localeCompare(b.dept) || a.name.localeCompare(b.name));
    const cell = (who, date) => {
      const mine = n.w.shifts.filter(s => s.who === who && s.date === date);
      return mine.map(s => `<button type="button" class="st-shift tone-${TONE[person(s.who).dept]}${offOn(who, date) ? ' is-off' : ''}" data-suite-action="st-edit" data-value="${esc(s.id)}">${esc(clock12(toMin(s.start)) + '–' + clock12(toMin(s.end)))}<small>${esc(s.role)}${s.note ? ' · ' + esc(s.note) : ''}</small></button>`).join('') +
        (mine.length ? '' : `<button type="button" class="st-add" data-suite-action="st-new" data-value="${esc(who + '|' + date)}" aria-label="Add a shift for ${esc(person(who).name)} on ${esc(label(date))}">+</button>`);
    };
    const rows = all.map(p => `<tr><th scope="row">${esc(p.name)}<small>${esc(p.job)} · ${hours(n.byPerson[p.id] || 0)} h</small></th>${n.dates.map(date => `<td>${cell(p.id, date)}</td>`).join('')}</tr>`).join('');
    const openRow = `<tr><th scope="row">Open shifts<small>Anyone can pick these up</small></th>${n.dates.map(date => `<td>${n.w.shifts.filter(s => !s.who && s.date === date).map(s => `<button type="button" class="st-shift tone-gold" data-suite-action="st-edit" data-value="${esc(s.id)}">${esc(clock12(toMin(s.start)) + '–' + clock12(toMin(s.end)))}<small>${esc(s.role)}</small></button>`).join('')}<button type="button" class="st-add" data-suite-action="st-new" data-value="${esc('|' + date)}" aria-label="Add an open shift on ${esc(label(date))}">+</button></td>`).join('')}</tr>`;
    const foot = `<tfoot><tr><th scope="row">Forecast cover</th>${n.cover.map(c => `<td class="st-cover">${['Kitchen', 'Floor', 'Delivery'].map(dpt => `<b class="${(c.have[dpt] || 0) < c.f.need[dpt] ? 'is-short' : ''}">${dpt[0]} ${(c.have[dpt] || 0)}/${c.f.need[dpt]}</b>`).join('')}<small>${money(c.f.sales).replace(/\.\d\d$/, '')} sales</small></td>`).join('')}</tr></tfoot>`;
    const grid = `<div class="os-table-wrap"><table class="st-grid"><thead><tr><th scope="col">Team member</th>${n.dates.map(date => `<th scope="col" class="${date === today ? 'is-today' : ''}">${esc(label(date))}</th>`).join('')}</tr></thead><tbody>${rows}${openRow}</tbody>${foot}</table></div>`;
    const warnings = n.warnings.length ? `<ul class="st-warn">${n.warnings.slice(0, 8).map(([tone, text]) => `<li class="tone-${tone}">${icon('warning')}<span>${esc(text)}</span></li>`).join('')}</ul>` : `<p class="adm-muted">${icon('check')} No overtime, clopens, time-off clashes or gaps.</p>`;
    return `<div class="st-week">${action('st-week', '‹', '', { 'data-value': -1, 'aria-label': 'Previous week' })}<strong>Week of ${esc(label(start))}</strong>${action('st-week', '›', '', { 'data-value': 1, 'aria-label': 'Next week' })}
        ${n.w.published ? pill('Published' + (n.w.publishedAt ? ' ' + n.w.publishedAt : ''), 'green') : pill('Draft: staff can’t see it yet', 'gold')}
        ${action('st-copy', 'Copy last week', '')}${n.w.published ? '' : action('st-publish', 'Publish and notify staff', 'os-primary')}</div>` +
      metrics([['Scheduled hours', hours(n.total), 'clock', 'blue'], ['Labour cost', money(n.cost), 'coin', 'purple'], ['Forecast sales', money(n.sales), 'report', 'green'],
        ['Labour % of sales', n.labour + '%', 'people', n.labour <= 30 ? 'green' : n.labour <= 34 ? 'gold' : 'red'], ['Open shifts', String(n.open.length), 'tag', n.open.length ? 'gold' : 'green']]) +
      panel('Schedule', grid + `<p class="adm-muted">Click a shift to change it, or + to add one. Cover shows kitchen, floor and delivery staff against what the forecast needs. Labour cost counts kitchen, floor and delivery hours; managers are salaried, and events and office staff are charged to events and overheads.</p>`) +
      panel('Check before you publish', warnings);
  }

  /* ---------- Time clock ---------- */
  function clockState(p, rec, sh) {
    if (rec?.out) return ['done', 'Clocked out', 'slate'];
    if (rec?.in) return rec.breaks?.some(([, e]) => !e) ? ['break', 'On break', 'gold'] : ['in', 'Clocked in', 'green'];
    if (sh && toMin(sh.start) + 5 < nowMin()) return ['late', 'Late', 'red'];
    return ['due', 'Not in yet', 'blue'];
  }
  function clockTab() {
    const today = iso(new Date()), w = week(monday(0)), punches = data().punches[today] || {};
    const shifts = w.shifts.filter(s => s.date === today && s.who).sort((a, b) => a.start.localeCompare(b.start));
    const extra = Object.keys(punches).filter(id => !shifts.some(s => s.who === id));
    const cards = [...shifts.map(sh => [person(sh.who), sh]), ...extra.map(id => [person(id), null])].map(([p, sh]) => {
      const rec = punches[p.id], [st, word, tone] = clockState(p, rec, sh);
      const btns = st === 'in' ? action('st-break', 'Start break', '', { 'data-value': p.id }) + action('st-out', 'Clock out', 'os-primary', { 'data-value': p.id })
        : st === 'break' ? action('st-back', 'End break', 'os-primary', { 'data-value': p.id }) : st === 'done' ? action('st-reopen', 'Undo clock-out', '', { 'data-value': p.id }) : action('st-in', 'Clock in', 'os-primary', { 'data-value': p.id });
      return `<article class="st-person tone-${tone}"><header><span class="suite-avatar" aria-hidden="true">${esc(p.name.split(' ').map(x => x[0]).join('').slice(0, 2))}</span><span><b>${esc(p.name)}</b><small>${esc(p.job)}</small></span></header>
        <p>${sh ? 'Scheduled ' + esc(clock12(toMin(sh.start)) + '–' + clock12(toMin(sh.end))) : 'Not on today’s schedule'}</p>
        <p>${pill(word, tone)} ${rec?.in ? 'In at ' + esc(clock12(toMin(rec.in))) + (rec.out ? ' · out ' + esc(clock12(toMin(rec.out))) : '') + ' · ' + hours(worked(rec)) + ' h' : ''}</p>
        <div class="suite-actions">${btns}</div></article>`;
    }).join('');
    const counts = shifts.reduce((t, sh) => { const s = clockState(person(sh.who), punches[sh.who], sh)[0]; t[s] = (t[s] || 0) + 1; return t; }, {});
    return metrics([['Clocked in', String((counts.in || 0) + (counts.break || 0)), 'clock', 'green'], ['On break', String(counts.break || 0), 'pause', 'gold'], ['Late', String(counts.late || 0), 'warning', counts.late ? 'red' : 'green'], ['Still to come', String(counts.due || 0), 'people', 'blue']]) +
      panel('Today · ' + label(today), cards ? `<div class="st-clock">${cards}</div>` : empty('Nobody is scheduled today.'), action('st-in-other', 'Clock in someone not scheduled', '')) +
      `<p class="adm-muted">Staff clock themselves in from My shifts on their own profile. Managers can punch for them here; every manager punch is marked as edited on the timesheet.</p>`;
  }

  /* ---------- Timesheets ---------- */
  function sheet(start) {
    const w = week(start), dates = DAYS.map((_, i) => addDays(start, i)), today = iso(new Date());
    return people().map(p => {
      const sched = w.shifts.filter(s => s.who === p.id).reduce((t, s) => t + length(s), 0);
      let work = 0, late = 0, edited = false;
      for (const date of dates) { const rec = data().punches[date]?.[p.id]; if (!rec) continue; work += date === today ? worked(rec) : worked(rec, toMin(rec.out || rec.in)); edited ||= !!rec.edited; const sh = w.shifts.find(s => s.who === p.id && s.date === date); if (sh && rec.in && toMin(rec.in) > toMin(sh.start) + 5) late++; }
      const ot = Math.max(0, work - 2400), pay = p.rate * ((work - ot) + ot * 1.5) / 60;
      return { p, sched, work, ot, pay, late, edited };
    }).filter(r => r.sched || r.work);
  }
  function timesheetTab(start) {
    const rows = sheet(start), approved = data().approved[start], pick = rows.find(r => r.p.id === ui().selected);
    const total = rows.reduce((t, r) => t + r.pay, 0);
    const tbl = panel('Timesheets · week of ' + label(start), table(['Team member', 'Scheduled', 'Worked', 'Overtime', 'Late', 'Wages'], rows.map(r => ({ id: r.p.id, cells: [
      action('select', r.p.name, 'suite-row-link', { 'data-value': r.p.id }) + (r.edited ? ' ' + pill('Edited', 'slate') : ''), hours(r.sched) + ' h', hours(r.work) + ' h', r.ot ? pill(hours(r.ot) + ' h', 'red') : '—', r.late ? pill(r.late + '×', 'orange') : '—', r.p.rate ? money(r.pay) : '<small class="adm-muted">Salaried</small>'] })), { limit: 12 }) +
      `<p class="adm-muted">Overtime is paid at 1.5× after 40 hours. Server wages are the tipped minimum; tips are paid out on Close the day.</p>`,
      `<span class="os-subtle">Wages ${money(total)}</span>` + action('st-week', '‹', '', { 'data-value': -1, 'aria-label': 'Previous week' }) + action('st-week', '›', '', { 'data-value': 1, 'aria-label': 'Next week' }) + action('st-payroll', 'Export for payroll') + (approved ? pill('Approved', 'green') : action('st-approve', 'Approve week', 'os-primary')));
    const dates = DAYS.map((_, i) => addDays(start, i));
    const detail = pick ? panel(pick.p.name, `<table class="os-table"><thead><tr><th>Day</th><th>In</th><th>Out</th><th>Break</th><th>Hours</th><th></th></tr></thead><tbody>${dates.map(date => { const rec = data().punches[date]?.[pick.p.id]; return `<tr><td>${esc(label(date))}</td><td>${rec?.in ? esc(clock12(toMin(rec.in))) : '—'}</td><td>${rec?.out ? esc(clock12(toMin(rec.out))) : rec?.in ? 'Still in' : '—'}</td><td>${rec ? (rec.breaks || []).reduce((t, [s, e]) => t + (e ? toMin(e) - toMin(s) : 0), 0) + ' min' : '—'}</td><td>${rec ? hours(worked(rec, toMin(rec.out || hhmm(nowMin())))) : '—'}</td><td>${approved ? '' : action('st-punch-edit', 'Edit', 'os-small', { 'data-value': pick.p.id + '|' + date })}</td></tr>`; }).join('')}</tbody></table>`,
      action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail') : '';
    return `<div class="suite-split"><div class="suite-stack">${tbl}</div><div class="suite-stack">${detail || panel('Before payroll', list([['Edited punches', String(rows.filter(r => r.edited).length), 'warning'], ['People with overtime', String(rows.filter(r => r.ot).length), 'clock'], ['Late arrivals', String(rows.reduce((t, r) => t + r.late, 0)), 'people']]) + '<p class="adm-muted">Check edited punches and overtime, then approve the week and export it for payroll.</p>')}</div></div>`;
  }

  /* ---------- Requests ---------- */
  function requestsTab() {
    const d = data(), tone = { Pending: 'gold', Approved: 'green', Declined: 'slate' };
    const rows = d.requests.slice().sort((a, b) => (a.status === 'Pending' ? 0 : 1) - (b.status === 'Pending' ? 0 : 1) || b.made.localeCompare(a.made));
    return panel('Time off and swaps', table(['Who', 'Request', 'When', 'Note', 'Touches', 'Status', ''], rows.map(r => {
      const touches = r.kind === 'Swap' ? 'Gives ' + label(r.from) + ' to ' + (r.to ? person(r.to).name : 'anyone') : Object.values(d.weeks).flatMap(w => w.shifts).filter(s => s.who === r.who && s.date >= r.from && s.date <= r.to).length + ' shift(s)';
      return { id: r.id, cells: [esc(person(r.who).name), esc(r.kind), esc(r.from === r.to || !r.to || r.kind === 'Swap' ? label(r.from) : label(r.from) + ' – ' + label(r.to)), esc(r.note || ''), esc(touches), pill(r.status, tone[r.status]),
        r.status === 'Pending' ? action('st-req', 'Approve', 'os-small os-primary', { 'data-value': r.id + '|Approved' }) + action('st-req', 'Decline', 'os-small', { 'data-value': r.id + '|Declined' }) : ''] };
    }), { limit: 10 }) + '<p class="adm-muted">Approving time off takes the person off those shifts and leaves them open; approving a swap moves the shift.</p>');
  }

  /* ---------- My shifts (everyone who isn't a manager, and managers on their own) ---------- */
  function myTab() {
    const mine = me(), today = iso(new Date());
    if (!mine) return panel('My shifts', empty('Your profile isn’t on the team list yet. Ask a manager to add you on Team & permissions.'));
    week(monday(0)); week(monday(1));
    const rec = data().punches[today]?.[mine.id], sh = data().weeks[monday(0)].shifts.find(s => s.who === mine.id && s.date === today);
    const [st, word] = clockState(mine, rec, sh);
    const btn = st === 'in' ? action('st-break', 'Start break', '', { 'data-value': mine.id }) + action('st-out', 'Clock out', 'os-primary', { 'data-value': mine.id })
      : st === 'break' ? action('st-back', 'End break', 'os-primary', { 'data-value': mine.id }) : st === 'done' ? '' : action('st-in', 'Clock in', 'os-primary', { 'data-value': mine.id });
    const punch = `<div class="st-punch"><span class="st-now" data-st-now>${esc(clock12(nowMin()))}</span><p>${sh ? 'Your shift today: ' + esc(clock12(toMin(sh.start)) + '–' + clock12(toMin(sh.end))) + ' · ' + esc(sh.role) : 'You aren’t scheduled today.'}</p><p>${pill(word, st === 'late' ? 'red' : st === 'in' ? 'green' : st === 'break' ? 'gold' : 'slate')} ${rec?.in ? hours(worked(rec)) + ' hours so far' : ''}</p><div class="suite-actions">${btn}</div></div>`;
    const weeks = [monday(0), monday(1)].filter(start => data().weeks[start].published);
    const shifts = weeks.flatMap(start => data().weeks[start].shifts.filter(s => s.who === mine.id && s.date >= today)).sort((a, b) => a.date.localeCompare(b.date));
    const myList = shifts.length ? `<ul class="st-mine">${shifts.map(s => `<li class="${s.date === today ? 'is-today' : ''}"><b>${esc(label(s.date))}</b><span>${esc(clock12(toMin(s.start)) + '–' + clock12(toMin(s.end)))} <small>${esc(s.role)} · ${hours(length(s))} h</small></span>${s.date > today ? action('st-offer', 'Offer swap', 'os-small', { 'data-value': s.id }) : ''}</li>`).join('')}</ul>` : empty('No upcoming shifts published yet.');
    const open = weeks.flatMap(start => data().weeks[start].shifts.filter(s => !s.who && s.date >= today));
    const reqs = data().requests.filter(r => r.who === mine.id);
    const wk = sheet(monday(0)).find(r => r.p.id === mine.id);
    return `<div class="st-me"><div class="suite-stack">${panel('Clock in', punch)}${panel('This week', list([['Scheduled', hours(wk?.sched || 0) + ' h', 'calendar'], ['Worked so far', hours(wk?.work || 0) + ' h', 'clock'], ['Estimated pay', mine.rate ? money(wk?.pay || 0) : 'Salaried', 'coin']]))}
      ${panel('Ask for time off', form('st-timeoff', field('from', 'From', addDays(today, 7), 'date', { required: true, min: today }) + field('to', 'To', addDays(today, 7), 'date', { required: true, min: today }) + field('note', 'Reason (optional)', '', 'text', { maxlength: 80 }), submit('Send request')))}</div>
      <div class="suite-stack">${panel('My upcoming shifts', myList)}${panel('Open shifts', open.length ? `<ul class="st-mine">${open.map(s => `<li><b>${esc(label(s.date))}</b><span>${esc(clock12(toMin(s.start)) + '–' + clock12(toMin(s.end)))} <small>${esc(s.role)}${s.note ? ' · ' + esc(s.note) : ''}</small></span>${action('st-pickup', 'Pick up', 'os-small os-primary', { 'data-value': s.id })}</li>`).join('')}</ul>` : empty('No open shifts right now.'))}
      ${panel('My requests', reqs.length ? list(reqs.map(r => [r.kind + ' · ' + label(r.from), r.status, r.status === 'Approved' ? 'check' : 'clock'])) : empty('No requests yet.'))}</div></div>`;
  }

  function render() {
    const manager = isManager(), group = S.tab(manager ? 'week' : 'mine'), start = monday(ui().weekOffset || 0);
    week(monday(0));
    const pending = data().requests.filter(r => r.status === 'Pending').length;
    const body = !manager || group === 'mine' ? myTab() : group === 'clock' ? clockTab() : group === 'timesheets' ? timesheetTab(start) : group === 'requests' ? requestsTab() : scheduleTab(start);
    return page(manager ? 'Schedule & time clock' : 'My shifts', manager ? 'Build the week against the forecast, see who is in, approve timesheets and requests.' : 'Clock in and out, see your shifts, pick up open shifts and ask for time off.', 'calendar',
      manager ? action('st-new', '+ Add shift', 'os-primary', { 'data-value': '|' + iso(new Date()) }) : '',
      (manager ? tabs([['week', 'Schedule', 'calendar'], ['clock', 'Time clock', 'clock'], ['timesheets', 'Timesheets', 'report'], ['requests', 'Requests' + (pending ? ' (' + pending + ')' : ''), 'people'], ['mine', 'My shifts', 'star']], group) : '') + body);
  }

  function punchFor(who) { const today = iso(new Date()), d = data(); return ((d.punches[today] ||= {})[who] ||= { in: '', out: '', breaks: [] }); }
  function act(cmd, value) {
    const d = data(), now = hhmm(nowMin()), manager = isManager(), mine = me();
    const self = id => mine && id === mine.id;
    if (['st-in', 'st-out', 'st-break', 'st-back', 'st-reopen'].includes(cmd) && !manager && !self(value)) return;
    const mark = rec => { if (manager && !self(value)) rec.edited = true; };
    if (cmd === 'st-week') { ui().weekOffset = (ui().weekOffset || 0) + Number(value); return env().refresh(); }
    if (cmd === 'st-in') { const rec = punchFor(value); Object.assign(rec, { in: now, out: '', breaks: [] }); mark(rec); return save(person(value).name + ' clocked in at ' + clock12(nowMin()) + '.'); }
    if (cmd === 'st-break') { const rec = punchFor(value); rec.breaks.push([now, '']); mark(rec); return save('Break started.'); }
    if (cmd === 'st-back') { const rec = punchFor(value); const b = rec.breaks.find(([, e]) => !e); if (b) b[1] = now; mark(rec); return save('Back from break.'); }
    if (cmd === 'st-out') { const rec = punchFor(value); rec.breaks.forEach(b => { if (!b[1]) b[1] = now; }); rec.out = now; mark(rec); return save(person(value).name + ' clocked out: ' + hours(worked(rec)) + ' hours today.'); }
    if (cmd === 'st-reopen') { const rec = punchFor(value); rec.out = ''; mark(rec); return save('Clock-out undone.'); }
    if (cmd === 'st-in-other') return modal('Clock someone in', form('st-in-other', field('who', 'Team member', people()[0].id, people().map(p => [p.id, p.name + ' · ' + p.job])), submit('Clock in')));
    if (cmd === 'st-pickup') { const sh = Object.values(d.weeks).flatMap(w => w.shifts).find(s => s.id === value); if (sh && !sh.who && mine) { sh.who = mine.id; return save('The ' + label(sh.date) + ' shift is yours.'); } return; }
    if (cmd === 'st-offer') { const sh = Object.values(d.weeks).flatMap(w => w.shifts).find(s => s.id === value); if (!sh || !mine) return; if (d.requests.some(r => r.shift === sh.id && r.status === 'Pending')) return env().say('You already offered this shift.'); d.requests.push({ id: 'RQ-' + d.seq++, who: mine.id, kind: 'Swap', shift: sh.id, to: '', from: sh.date, note: 'Offered to anyone', status: 'Pending', made: day() }); return save('Swap offered. A manager approves it when someone takes it.'); }
    if (!manager) return;
    const start = monday(ui().weekOffset || 0), w = week(start);
    if (cmd === 'st-new' || cmd === 'st-edit') {
      const sh = cmd === 'st-edit' ? Object.values(d.weeks).flatMap(x => x.shifts).find(s => s.id === value) : null;
      const [who, date] = sh ? [sh.who, sh.date] : value.split('|');
      const base = sh ? week(Object.keys(d.weeks).find(k => d.weeks[k].shifts.includes(sh))) : w;
      const dates = DAYS.map((_, i) => addDays(Object.keys(d.weeks).find(k => d.weeks[k] === base) || start, i));
      const p = people().find(x => x.id === who);
      return modal(sh ? 'Edit shift' : 'Add a shift', form('st-shift', field('who', 'Who', who || '', [['', 'Open shift (anyone can pick it up)'], ...people().map(x => [x.id, x.name + ' · ' + x.job])]) +
        field('date', 'Day', date || dates[0], dates.map(x => [x, label(x)])) + field('start', 'Starts', sh?.start || p?.start || '17:00', 'time', { required: true }) + field('end', 'Ends', sh?.end || p?.end || '23:00', 'time', { required: true }) +
        field('role', 'Working as', sh?.role || p?.job || 'Server', [...new Set(Object.keys(RATE).filter(j => j !== 'Owner'))]) + field('note', 'Note (optional)', sh?.note || '', 'text', { maxlength: 60 }),
        submit(sh ? 'Save shift' : 'Add shift') + (sh ? action('st-del', 'Delete shift', '', { 'data-value': sh.id }) : ''), sh?.id || ''));
    }
    if (cmd === 'st-del') { for (const x of Object.values(d.weeks)) x.shifts = x.shifts.filter(s => s.id !== value); close(); return save('Shift deleted.'); }
    if (cmd === 'st-copy') { const prev = week(addDays(start, -7)); w.shifts = prev.shifts.map(s => ({ ...s, id: 'SH-' + d.seq++, date: addDays(s.date, 7) })); w.published = false; return save('Last week copied. Check it, then publish.'); }
    if (cmd === 'st-publish') { w.published = true; w.publishedAt = day(); const ahead = Math.round((new Date(start + 'T12:00:00') - Date.now()) / 86400000); return save('Published. ' + new Set(w.shifts.filter(s => s.who).map(s => s.who)).size + ' people notified by text' + (ahead < 14 && ahead > -7 ? ' (less than 14 days’ notice: changes may owe predictability pay)' : '') + '.'); }
    if (cmd === 'st-approve') { d.approved[start] = true; return save('Timesheets approved for the week of ' + label(start) + '.'); }
    if (cmd === 'st-payroll') return csv('payroll-' + start, ['Name', 'Job', 'Rate', 'Regular hours', 'Overtime hours', 'Wages'], sheet(start).map(r => [r.p.name, r.p.job, (r.p.rate / 100).toFixed(2), hours(r.work - r.ot), hours(r.ot), (r.pay / 100).toFixed(2)]));
    if (cmd === 'st-punch-edit') {
      const [who, date] = value.split('|'), rec = d.punches[date]?.[who] || {};
      return modal('Edit punch · ' + person(who).name + ' · ' + label(date), form('st-punch', field('in', 'Clocked in', rec.in || '', 'time') + field('out', 'Clocked out', rec.out || '', 'time') + field('break', 'Break (minutes)', (rec.breaks || []).reduce((t, [s, e]) => t + (e ? toMin(e) - toMin(s) : 0), 0), 'number', { min: 0, max: 180 }) + field('why', 'Why it changed', '', 'text', { required: true, maxlength: 80 }), submit('Save punch'), value));
    }
    if (cmd === 'st-req') {
      const [id, status] = value.split('|'), r = d.requests.find(x => x.id === id); if (!r) return;
      r.status = status;
      if (status === 'Approved' && r.kind === 'Time off') for (const x of Object.values(d.weeks)) for (const s of x.shifts) if (s.who === r.who && s.date >= r.from && s.date <= r.to) { s.who = ''; s.note = 'Was ' + person(r.who).name.split(' ')[0] + '’s'; }
      if (status === 'Approved' && r.kind === 'Swap') { const s = Object.values(d.weeks).flatMap(x => x.shifts).find(x => x.id === r.shift); if (s) { s.who = r.to || ''; if (!r.to) s.note = 'Swap offered by ' + person(r.who).name.split(' ')[0]; } }
      return save(person(r.who).name + '’s ' + r.kind.toLowerCase() + ' ' + status.toLowerCase() + '.');
    }
  }
  function submitForm(name, values, mode, element) {
    const d = data(), v = Object.fromEntries(values), id = element.dataset.id;
    if (name === 'st-timeoff') { const mine = me(); if (!mine) return; if (v.to < v.from) return env().error('The end date is before the start.'); d.requests.push({ id: 'RQ-' + d.seq++, who: mine.id, kind: 'Time off', from: v.from, to: v.to, note: String(v.note || '').slice(0, 80), status: 'Pending', made: day() }); return save('Time off requested. Your manager sees it on Requests.'); }
    if (!isManager()) return;
    if (name === 'st-shift') {
      if (!/^\d{2}:\d{2}$/.test(v.start) || !/^\d{2}:\d{2}$/.test(v.end) || v.start === v.end) return env().error('Give the shift a start and an end time.');
      const start = Object.keys(d.weeks).find(k => v.date >= k && v.date <= addDays(k, 6)) || monday(ui().weekOffset || 0), w = week(start);
      if (v.who && w.shifts.some(s => s.id !== id && s.who === v.who && s.date === v.date && toMin(v.start) < toMin(s.end) && toMin(s.start) < toMin(v.end))) return env().error(person(v.who).name + ' already has a shift then.');
      if (v.who && offOn(v.who, v.date)) return env().error(person(v.who).name + ' has approved time off that day.');
      const row = { who: v.who || '', date: v.date, start: v.start, end: v.end, role: v.role, note: String(v.note || '').slice(0, 60) };
      const have = id && Object.values(d.weeks).flatMap(x => x.shifts).find(s => s.id === id);
      if (have) { for (const x of Object.values(d.weeks)) x.shifts = x.shifts.filter(s => s !== have); w.shifts.push({ ...have, ...row }); } else w.shifts.push({ id: 'SH-' + d.seq++, ...row });
      if (w.published) w.changed = true;
      close(); return save(have ? 'Shift updated.' + (w.published ? ' The person is told about the change.' : '') : 'Shift added.');
    }
    if (name === 'st-in-other') { const rec = punchFor(v.who); Object.assign(rec, { in: hhmm(nowMin()), out: '', breaks: [], edited: true }); close(); return save(person(v.who).name + ' clocked in.'); }
    if (name === 'st-punch') {
      const [who, date] = id.split('|'), rec = ((d.punches[date] ||= {})[who] ||= { breaks: [] });
      rec.in = v.in || ''; rec.out = v.out || ''; const b = Math.max(0, Number(v.break) || 0);
      rec.breaks = b && rec.in ? [[rec.in, hhmm(toMin(rec.in) + b)]] : []; rec.edited = String(v.why || '').slice(0, 80) || 'Edited';
      close(); return save('Punch saved and marked as edited.');
    }
  }
  S.register('schedule', { title: 'Schedule & time clock', render, act, submit: submitForm });
  /* Today at a glance, for Close the day: who is still on the clock and who worked (for the tip-out). */
  function today() {
    week(monday(0));
    const punches = data().punches[iso(new Date())] || {};
    const rows = Object.entries(punches).filter(([, rec]) => rec?.in).map(([id, rec]) => ({ ...person(id), minutes: worked(rec), in: !rec.out, onBreak: (rec.breaks || []).some(b => !b[1]) }));
    return { stillIn: rows.filter(r => r.in), worked: rows };
  }
  globalThis.PalaceStaffing = { people, weekNumbers, sheet, monday, worked, today };
})();
