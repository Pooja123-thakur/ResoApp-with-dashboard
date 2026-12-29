/* Events: catering, banquets, ballroom and décor in one place, with who handles each.
   Three pages share one record (PalaceEvents), the same one the website writes and My Palace reads:
   - Event requests (page=events): every request and booking, the person handling it, the quote, the checklist and the guest messages.
   - Ballroom & halls (page=venues): which hall is free on which date and time of day, and what each hall includes.
   - Packages & pricing (page=event-packages): the packages, menus, décor and bar prices guests see on the website.
   Loaded after the older service and admin suites, so these registrations replace their sample Events pages. */
(() => {
  const S = window.OwnerSuite, E = () => window.PalaceEvents, C = () => window.RestaurantEventCatalog;
  if (!S) return;
  const { esc, icon, field, checkbox, form, action, submit, link, pill, panel, page, tabs, metrics, list, avatar, empty, filters, matches, table, open, choose, tab, sub, ui, modal, close, csv, calendar, locationUrl } = S;
  const env = () => S.env();
  const cash = cents => env().money(Math.round(Number(cents) || 0));
  const say = text => { env().say(text); env().refresh(); };
  const fmtDay = date => date ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'Date to be set';
  const time12 = value => { if (!value) return ''; const [h, m] = value.split(':').map(Number); return new Date(Date.UTC(2000, 0, 1, h, m)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }); };
  const when = row => row.slot ? E().slotName(row.slot)?.name + ' · ' + E().slotName(row.slot)?.label : row.time ? time12(row.time) : 'Time to be set';
  const split = (left, right) => right ? `<div class="suite-split"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>` : left;
  const info = items => `<div class="suite-info-grid">${items.filter(Boolean).map(([key, value]) => `<div><small>${esc(key)}</small><strong>${esc(value)}</strong></div>`).join('')}</div>`;
  const tone = status => ({ 'New request': 'gold', 'Quote sent': 'blue', 'Deposit paid': 'purple', Confirmed: 'green', Completed: 'slate', Cancelled: 'red' })[status] || 'slate';
  const badge = status => pill(status, tone(status));
  const SERVICE_TABS = [['all', 'All', 'cloche'], ['catering', 'Catering', 'truck'], ['banquet', 'Banquets', 'people'], ['ballroom', 'Ballroom', 'building'], ['decor', 'Décor', 'star'], ['calendar', 'Calendar', 'calendar']];
  // The person signed in, when they are one of the event team, so "Assigned to me" works for them.
  const ME = { events: 'sofia', banquet: 'rohan', decor: 'ayesha', headchef: 'vikram', dispatcher: 'fatima' };
  const roleId = () => env().role?.().id || 'owner';
  const me = () => ME[roleId()] || '';
  const signer = () => env().role?.().person || 'Royal India Palace';
  const person = id => E().TEAM[id] || { name: 'Unassigned', job: '' };
  const helpsOn = (row, id) => row.lead === id || E().SERVICES[row.service]?.helpers.includes(id);
  // The first tab each event role lands on: the services they handle.
  const homeTab = () => ({ banquet: 'ballroom', decor: 'decor', headchef: 'catering', dispatcher: 'catering' })[roleId()] || 'all';
  const deposit = row => row.deposit || (row.total ? Math.round(row.total * (row.hall ? .2 : .5)) : 0);
  const sample = item => item.published === true ? '' : pill('Sample price', 'slate');
  const EP = () => window.PalaceEventPlan;
  const STATE_TONE = { paid: 'green', due: 'gold', late: 'red' };
  // The payment schedule and the signed agreement, under the money on Quote & payment
  function schedulePart(row) {
    if (!EP() || !row.total) return '';
    const plan = EP().schedule(row), terms = EP().signed(row.id);
    return `<ul class="es-sched">${plan.map(item => `<li><span><b>${esc(item.label)}</b><small>${item.due ? 'Due ' + esc(fmtDay(item.due)) : ''}${item.paid && item.owed ? ' · ' + esc(cash(item.paid)) + ' paid' : ''}</small></span><b>${cash(item.amount)}</b>${pill(item.state === 'paid' ? 'Paid' : item.state === 'late' ? 'Late' : 'Due', STATE_TONE[item.state])}</li>`).join('')}</ul>
      <p class="es-terms">${icon(terms ? 'check' : 'warning')}<span>${terms ? 'Agreement signed by <b>' + esc(terms.name) + '</b> on ' + esc(fmtDay(terms.at.slice(0, 10))) + ' (terms ' + esc(terms.version) + ').' : row.status === 'Quote sent' ? 'The guest signs the agreement when they accept the quote in My Palace.' : 'No signed agreement on file. Ask the guest to sign in My Palace, or keep a paper copy.'}</span></p>`;
  }
  // Seating and meals, for events in a hall (PalaceSeating)
  function seatingPart(row) {
    const Seat = window.PalaceSeating;
    if (!Seat || !row.hall) return '';
    const sum = Seat.summary(row), meals = Object.entries(sum.meals);
    return `<div class="es-seat"><h3 class="adm-sub">Seating and meals</h3>
      <p>${sum.guests ? `<b>${sum.seated} of ${sum.guests}</b> guests seated at ${sum.tables} tables (${sum.seats} seats).` : 'No guest list yet: the host can add it in My Palace, or you can paste it in the seating chart.'}${sum.guests && sum.guests !== row.guests ? ` The list has ${sum.guests} names; the count is ${row.guests}.` : ''}</p>
      ${meals.length ? `<p>${meals.map(([m, n]) => pill(m + ' ' + n, 'slate')).join(' ')}</p>` : ''}
      ${action('seat-open', 'Open seating chart', 'os-primary')}</div>`;
  }
  // The event sheet (BEO): final count, timeline, room, kitchen and dietary notes, staffing; printed for the team
  function sheetPart(row) {
    if (!EP()) return empty('The event sheet needs palace-event-plan.js.');
    const s = EP().sheet(row), c = EP().countInfo(row);
    const countLine = c.final != null ? `Final count <b>${c.final}</b>, confirmed ${esc(fmtDay(c.at.slice(0, 10)))}${c.by ? ' by ' + esc(c.by) : ''}${c.from !== c.final ? ' (first asked for ' + esc(c.from) + ')' : ''}.`
      : c.due ? `Final count due <b>${esc(fmtDay(c.due))}</b>${c.locked ? ' — overdue: call the host' : ''}. The host can confirm it in My Palace until then.` : 'Set the event date to work out when the final count is due.';
    const rows = [...s.run, ['', ''], ['', '']];
    return `<p class="es-count ${c.final != null ? 'is-final' : c.locked ? 'is-late' : ''}">${icon(c.final != null ? 'check' : 'people')}<span>${countLine}</span></p>
      ${['Completed', 'Cancelled'].includes(row.status) ? '' : form('ev-count', field('guests', 'Final guest count', c.final ?? row.guests ?? '', 'number', { required: true, min: 1, max: c.cap || 2000 }) +
        `<p class="adm-muted">${c.perGuest && row.total ? 'Food is priced per guest, so the total follows the count (' + esc(cash(row.total / Math.max(1, row.guests))) + ' a guest).' : 'The price stays the same for this service.'}${c.cap ? ' The hall holds ' + c.cap + '.' : ''}</p>`, submit('Set final count', 'save', ''), row.id)}
      ${form('ev-sheet', `<fieldset class="es-run"><legend>Timeline</legend>${rows.map(([time, what], i) => `<div><input name="t${i}" type="time" value="${esc(time)}" aria-label="Time ${i + 1}"><input name="w${i}" value="${esc(what)}" maxlength="120" placeholder="${i >= s.run.length ? 'Add a step' : ''}" aria-label="What happens ${i + 1}"></div>`).join('')}</fieldset>` +
        field('dietary', 'Dietary and allergens', s.dietary, 'textarea', { maxlength: 400, placeholder: 'Vegan guests, nut allergy at table 4, Jain meals…' }) +
        field('room', 'Room setup', s.room, 'textarea', { maxlength: 400, placeholder: 'Round tables of 10, head table, dance floor, stage left…' }) +
        field('kitchen', 'Kitchen notes', s.kitchen, 'textarea', { maxlength: 400, placeholder: 'Spice level, when the buffet opens, cake from outside…' }),
        submit('Save event sheet', 'save', '') + action('ev-sheet-print', 'Print event sheet', '') + action('ev-sheet-send', s.sentAt ? 'Send again to the team' : 'Send to the kitchen and team', 'os-primary'), row.id)}
      ${seatingPart(row)}
      <h3 class="adm-sub">Staffing for ${esc(row.guests || 0)} guests</h3>${list(s.staff.map(([role, n]) => [role, String(n), 'people']))}
      ${s.sentAt ? `<p class="adm-muted">Sent to the team ${esc(s.sentAt.replace('T', ' at '))}.</p>` : ''}`;
  }

  /* ------------------------------------------------------------ who handles it */
  function owners(only) {
    const rows = E().all().filter(row => E().open(row));
    const ids = only ? [only] : Object.keys(E().SERVICES);
    return `<div class="es-owners${only ? ' is-one' : ''}">${ids.map(id => {
      const service = E().SERVICES[id], lead = person(service.lead), mine = rows.filter(row => row.service === id);
      const fresh = mine.filter(row => row.status === 'New request').length;
      return `<article class="es-owner">
        <header>${icon(service.icon)}<div><h3>${esc(service.name)}</h3><p>${esc(service.line)}</p></div></header>
        <div class="es-lead">${avatar(lead.name)}<span><small>Handled by</small><b>${esc(lead.name)}</b><em>${esc(lead.job)}</em></span></div>
        <p class="es-helpers"><small>With</small> ${service.helpers.map(helper => esc(person(helper).name.split(' ')[0] + ' (' + person(helper).job.toLowerCase() + ')')).join(', ')}</p>
        <footer><span>${mine.length} open</span>${fresh ? pill(fresh + ' new', 'gold') : ''}${only ? '' : action('tab', 'Open ' + service.name, 'es-link', { 'data-value': id })}</footer>
        ${only ? `<details class="es-steps"><summary>What ${esc(lead.name.split(' ')[0])}’s team checks for every ${esc(service.name.toLowerCase().replace(/s$/, ''))}</summary><ol>${service.checklist.map(step => `<li>${esc(step)}</li>`).join('')}</ol></details>` : ''}
      </article>`;
    }).join('')}</div>`;
  }

  /* ------------------------------------------------------------ the guest's tracker, as the guest sees it in My Palace */
  function tracker(row) {
    if (row.status === 'Cancelled') return `<p class="es-cancelled">${icon('warning')} Cancelled. The guest sees this in My Palace.</p>`;
    const at = E().step(row);
    return `<ol class="es-track" aria-label="What the guest sees">${E().STEPS.map((step, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><i></i><span>${esc(step)}</span></li>`).join('')}</ol>`;
  }

  /* ------------------------------------------------------------ Event requests */
  function requestDetail(row) {
    const section = sub('details'), service = E().SERVICES[row.service], lead = person(row.lead);
    const balance = Math.max(0, row.total - row.paid);
    let body = '';
    if (section === 'quote') {
      body = `<dl class="es-money"><div><dt>Event total</dt><dd>${row.total ? cash(row.total) : 'Not quoted'}</dd></div><div><dt>Deposit</dt><dd>${row.total ? cash(deposit(row)) : '—'}</dd></div><div><dt>Paid</dt><dd>${cash(row.paid)}</dd></div><div class="due"><dt>Balance</dt><dd>${cash(balance)}</dd></div></dl>` + schedulePart(row) +
        (['Completed', 'Cancelled'].includes(row.status) ? '' :
          (() => { const guide = window.PalacePricing?.suggest(row); return guide ? `<div class="es-guide"><p><b>From the price list: ${cash(guide.total)}</b>${action('ev-guide', 'Use this', 'os-small', { 'data-value': guide.total })}</p><ul>${guide.lines.map(([label, cents]) => `<li><span>${esc(label)}</span><b>${cash(cents)}</b></li>`).join('')}</ul></div>` : ''; })() +
          form('ev-quote', field('total', 'Event total ($)', row.total ? row.total / 100 : '', 'number', { required: true, min: 1, step: '.01' }) +
            field('deposit', 'Deposit to hold the date ($)', row.total ? deposit(row) / 100 : '', 'number', { min: 0, step: '.01' }) +
            field('valid', 'Quote valid until', row.valid || E().iso(7), 'date', { required: true }) +
            field('message', 'Message to the guest', '', 'textarea', { maxlength: 600, placeholder: 'What the price includes, and anything you changed from the request.' }),
          submit(row.status === 'New request' ? 'Send quote to guest' : 'Send revised quote'), row.id) +
          (row.total && balance ? form('ev-pay', field('amount', 'Payment received ($)', (row.paid < deposit(row) ? deposit(row) - row.paid : balance) / 100, 'number', { required: true, min: .01, max: balance / 100, step: '.01' }) +
            field('method', 'Paid by', 'Card', ['Card', 'Cash', 'Check', 'Bank transfer']), submit('Record payment', 'save', ''), row.id) : '')) +
        `<p class="adm-muted">${row.valid ? 'The quote is valid until ' + esc(fmtDay(row.valid)) + (row.valid < E().iso(0) ? ' (expired: send a revised quote before the guest can accept)' : '') + '. ' : ''}The guest sees the total, the deposit and every payment in My Palace → Events.</p>` +
        `<div class="suite-split equal">${panel('Quote versions', (row.revisions || []).length ? list(row.revisions.slice().reverse().map(item => ['Version ' + item.v + ' · ' + cash(item.total), 'Sent ' + fmtDay(item.at) + ' · valid until ' + fmtDay(item.valid), 'box'])) : empty('No quote sent yet. Each quote you send is kept here as a version.'))}
          ${panel('Group vote', `<p class="adm-muted">Let the host’s guests vote on the package and the date before you quote.</p>`, `<a class="btn" href="group-vote.html?event=${encodeURIComponent(row.id)}" target="_blank" rel="noopener">Open the vote page</a>`)}</div>`;
    } else if (section === 'sheet') {
      body = sheetPart(row);
    } else if (section === 'team') {
      body = `<div class="es-lead big">${avatar(lead.name)}<span><small>Handled by</small><b>${esc(lead.name)}</b><em>${esc(lead.job)}</em></span></div>` +
        form('ev-lead', field('lead', 'Who handles this request', row.lead, Object.entries(E().TEAM).map(([id, member]) => [id, member.name + ' · ' + member.job])), submit('Hand over', 'save', ''), row.id) +
        `<p class="es-helpers"><small>Helping on the day</small> ${service.helpers.map(helper => esc(person(helper).name + ' (' + person(helper).job + ')')).join(', ')}</p>` +
        `<h3 class="adm-sub">Checklist · ${service.checklist.filter(step => row.tasks[step]).length} of ${service.checklist.length} done</h3>
        <ul class="es-tasks">${service.checklist.map((step, i) => `<li><button type="button" data-suite-action="ev-task" data-value="${i}" aria-pressed="${Boolean(row.tasks[step])}">${icon('check')}<span>${esc(step)}</span></button></li>`).join('')}</ul>`;
    } else if (section === 'messages') {
      body = `<ul class="es-thread">${row.updates.length ? row.updates.map(note => `<li class="${note.guest === false ? 'internal' : note.from === 'guest' ? 'from-guest' : 'from-team'}">
          <header><b>${esc(note.by)}</b><small>${esc(String(note.at).replace('T', ' · '))}</small>${note.guest === false ? pill('Team only', 'slate') : ''}</header><p>${esc(note.text)}</p></li>`).join('') : `<li class="none">${empty('No messages yet.')}</li>`}</ul>` +
        form('ev-note', field('text', 'Message', '', 'textarea', { required: true, maxlength: 600 }) + field('to', 'Send to', 'guest', [['guest', 'The guest (shows in My Palace)'], ['team', 'Team only']]), submit('Send'), row.id);
    } else {
      body = `<div class="suite-profile">${avatar(row.guest.name)}<div><h3>${esc(row.guest.name)}</h3><p>${esc([row.guest.phone, row.guest.email].filter(Boolean).join(' · ') || 'No contact details')}</p></div></div>` +
        tracker(row) +
        info([['Service', service.name], ['Occasion', row.occasion || '—'], ['Date', fmtDay(row.date)], ['Time', when(row)], ['Guests', row.guests ? row.guests + ' guests' : 'To be confirmed'],
          row.hall ? ['Hall', E().hallName(row.hall)] : ['Getting it there', row.fulfil === 'delivery' ? 'Delivery' : row.fulfil === 'pickup' ? 'Pickup' : 'To be agreed'],
          ['Package', row.package || 'Custom'], ['From', row.source + ' · ' + fmtDay(row.created)]]) +
        (row.details.length ? list(row.details.map(([label, value]) => [label, value, ''])) : '') +
        (row.hall && row.date ? (() => { const clash = E().taken(row.hall, row.date, row.slot, row.id); return clash ? `<p class="notice">${icon('warning')} ${esc(E().hallName(row.hall))} is also held for ${esc(clash.title)} (${esc(clash.id)}) at this time.</p>` : ''; })() : '');
    }
    const next = {
      'New request': action('sub', 'Send a quote', 'os-primary', { 'data-value': 'quote' }),
      'Quote sent': action('ev-status', 'Mark deposit paid', 'os-primary', { 'data-value': 'Deposit paid' }),
      'Deposit paid': action('ev-status', 'Confirm event', 'os-primary', { 'data-value': 'Confirmed' }),
      Confirmed: action('ev-status', 'Mark completed', 'os-primary', { 'data-value': 'Completed' })
    }[row.status] || '';
    const actions = `<div class="suite-actions">${next}${section === 'messages' ? '' : action('sub', 'Message guest', '', { 'data-value': 'messages' })}${E().open(row) ? action('ev-cancel', 'Cancel request', '') : ''}${row.status === 'Cancelled' ? action('ev-status', 'Reopen', '', { 'data-value': 'New request' }) : ''}</div>`;
    return panel(row.id + ' · ' + row.title, tabs([['details', 'Details'], ['quote', 'Quote & payment'], ['sheet', 'Event sheet'], ['team', 'Team & tasks'], ['messages', 'Messages' + (row.updates.length ? ' (' + row.updates.length + ')' : '')]], section, 'sub') + body + actions,
      badge(row.status) + action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail es-detail');
  }
  // How full the kitchen or the décor team is on each of the next 14 days. A day opens a new request.
  function capacityStrip(service) {
    const P = window.PalacePricing;
    if (!P || !['catering', 'decor'].includes(service)) return '';
    const cells = Array.from({ length: 14 }, (_, i) => E().iso(i)).map(date => {
      const load = P.dayLoad(service, date), words = service === 'catering' ? `${load.orders} of ${load.cap.cateringOrders} orders · ${load.guests} of ${load.cap.cateringGuests} guests` : `${load.setups} of ${load.cap.decorSetups} setups`;
      return `<button type="button" class="es-cap is-${load.state}" data-suite-action="date-new" data-value="${date}" data-service="${service}" aria-label="${esc(fmtDay(date))}: ${esc(words)}. New request on this day">
        <b>${esc(fmtDay(date))}</b><span class="es-cap-bar"><i style="width:${Math.min(100, Math.round(load.share * 100))}%"></i></span><small>${esc(words)}</small><em>${{ open: 'Open', busy: 'Busy', full: 'Full' }[load.state]}</em></button>`;
    }).join('');
    return panel(service === 'catering' ? 'Kitchen capacity · next 14 days' : 'Décor team · next 14 days', `<div class="es-caps">${cells}</div>` + (service === 'catering' ? '<p class="adm-muted">Counts these requests and tray orders from online catering (sample figures in this preview). Tap a day to take a request for it.</p>' : '<p class="adm-muted">Counts décor requests and banquet packages that include décor. Tap a day to take a request for it.</p>'),
      link(locationUrl('event-packages') + '&view=' + service, 'Change the daily limit'), 'es-cap-panel');
  }
  function requests() {
    const all = E().all(), group = tab(homeTab()), wanted = env().params().get('request');
    if (wanted && ui().opened !== wanted) { ui().opened = wanted; ui().selected = wanted; ui().tab = 'all'; return requests(); }
    const service = E().SERVICES[group] ? group : '';
    const scope = all.filter(row => !service || row.service === service);
    const stage = ui().stage ?? 'open', mine = ui().mine && me();
    const rows = scope.filter(row => matches(row.id, row.title, row.occasion, row.guest.name, row.guest.email, row.guest.phone, E().hallName(row.hall))
      && (stage === 'open' ? E().open(row) : !stage || row.status === stage) && (!mine || helpsOn(row, me())) && (!ui().lead || row.lead === ui().lead));
    const current = choose(all);
    const upcoming = scope.filter(row => E().open(row) && row.date && row.date >= E().iso(0) && row.date <= E().iso(30));
    const head = metrics([
      ['New requests', scope.filter(row => row.status === 'New request').length, 'bell', 'gold'],
      ['Waiting on the guest', scope.filter(row => row.status === 'Quote sent').length, 'clock', 'blue'],
      ['Next 30 days', upcoming.length, 'calendar', 'purple'],
      ['Booked value', cash(scope.filter(row => ['Deposit paid', 'Confirmed', 'Completed'].includes(row.status)).reduce((total, row) => total + row.total, 0)), 'coin', 'green'],
      ['Balance to collect', cash(scope.filter(row => E().open(row) && row.status !== 'New request').reduce((total, row) => total + Math.max(0, row.total - row.paid), 0)), 'card', 'orange']
    ]);
    const stageTabs = tabs([['open', 'Open (' + scope.filter(E().open).length + ')'], ...E().STAGES.map(name => [name, name + ' (' + scope.filter(row => row.status === name).length + ')']), ['', 'Everything']], stage, 'ev-stage');
    const people = Object.entries(E().TEAM).filter(([id]) => scope.some(row => row.lead === id)).map(([id, member]) => [id, member.name]);
    const listPanel = panel((service ? E().SERVICES[service].name : 'All requests') + ' (' + rows.length + ')', stageTabs +
      filters('Search guest, event, phone or request #…', [['lead', 'Anyone handling', people]]) +
      (me() ? `<label class="os-check es-mine"><input type="checkbox" data-suite-action="ev-mine"${mine ? ' checked' : ''}> Only requests I handle or help with</label>` : '') +
      table(['Request', 'Event', 'Service', 'Date', 'Guests', 'Handled by', 'Status', 'Total'], rows.map(row => ({ id: row.id, cells: [
        open(row.id, row.id), esc(row.title) + (row.guest.name ? `<small class="es-sub">${esc(row.guest.name)}</small>` : ''), esc(E().SERVICES[row.service].name),
        esc(fmtDay(row.date)) + (row.slot ? `<small class="es-sub">${esc(E().slotName(row.slot)?.name || '')}</small>` : ''), row.guests || '—',
        esc(person(row.lead).name), badge(row.status), row.total ? cash(row.total) : '<span class="adm-muted">Quote</span>'] })), { limit: 8 }));
    const detail = current ? requestDetail(current) : '';
    const month = ui().month || E().iso(0).slice(0, 7);
    const content = group === 'calendar'
      ? split(panel('Event calendar', calendar(month, all.filter(row => row.status !== 'Cancelled' && row.date).map(row => ({ id: row.id, date: row.date, title: E().SERVICES[row.service].name + ' · ' + row.title })))) +
          panel('Coming up', list(all.filter(row => E().open(row) && row.date >= E().iso(0)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8)
            .map(row => [fmtDay(row.date) + ' · ' + row.title, person(row.lead).name.split(' ')[0] + ' · ' + row.status, E().SERVICES[row.service].icon]))), detail)
      : owners(service) + capacityStrip(service) + split(listPanel, detail);
    return page('Event requests', 'Catering, banquets, ballroom and décor: every request from the website, the phone and walk-ins, and who handles it.', 'cloche',
      action('ev-new', '+ New request', 'os-primary') + link(locationUrl('venues'), 'Hall availability') + link(locationUrl('event-packages'), 'Packages & pricing') + action('ev-export', 'Export'),
      tabs(SERVICE_TABS, group) + head + content);
  }
  function newRequest(preset = {}) {
    const halls = [['', 'No hall (pickup, delivery or at the guest’s place)'], ...E().halls().map(hall => [hall.id, hall.name + ' · up to ' + hall.capacity])];
    modal('New event request', form('ev-new',
      field('service', 'Service', preset.service || (E().SERVICES[tab(homeTab())] ? tab(homeTab()) : 'catering'), Object.entries(E().SERVICES).map(([id, item]) => [id, item.name + ' · handled by ' + person(item.lead).name])) +
      field('title', 'Event', preset.title || '', 'text', { required: true, maxlength: 80, placeholder: 'e.g. Sharma engagement party' }) +
      field('occasion', 'Occasion', preset.occasion || 'Birthday', C()?.occasions || ['Birthday', 'Wedding', 'Corporate event', 'Other']) +
      field('date', 'Date', preset.date || E().iso(14), 'date', { required: true, min: E().iso(0) }) +
      field('slot', 'Time of day', preset.slot || 'evening', [['midday', 'Midday · 11:30 AM to 4:30 PM'], ['evening', 'Evening · 6:00 PM to 11:00 PM'], ['', 'A set time (catering)']]) +
      field('guests', 'Guests', preset.guests || 50, 'number', { required: true, min: 1, max: 1000 }) +
      field('hall', 'Hall', preset.hall ?? '', halls) +
      field('name', 'Guest name', '', 'text', { required: true, maxlength: 80 }) + field('phone', 'Phone', '', 'tel', { maxlength: 24 }) + field('email', 'Email', '', 'email', { maxlength: 100 }) +
      field('message', 'What they asked for', '', 'textarea', { maxlength: 600 }) + field('source', 'Came in by', 'Phone', ['Phone', 'Walk-in', 'Email', 'Website request']),
    submit('Save request')));
  }
  function requestAct(cmd, value, control) {
    const row = E().get(ui().selected);
    if (cmd.startsWith('seat-')) return window.OwnerSeating?.act(cmd, value, control, row);
    if (cmd === 'ev-stage') { ui().stage = value; ui().page = 1; env().refresh(); }
    if (cmd === 'ev-mine') { ui().mine = control.checked; ui().page = 1; env().refresh(); }
    if (cmd === 'ev-new') newRequest();
    if (cmd === 'date-new') newRequest({ date: value, service: control?.dataset.service });
    if (cmd === 'ev-guide') { // fills the quote form from the price list
      const box = document.querySelector('[data-suite-form="ev-quote"]'), total = Number(value) / 100;
      if (!box) return;
      box.elements.total.value = total.toFixed(2);
      box.elements.deposit.value = (total * ((row?.hall ? C()?.payment?.hallPercent || 20 : 50) / 100)).toFixed(2);
      box.elements.total.focus();
      return env().say('Filled in from the price list. Adjust it before you send.');
    }
    if (cmd === 'ev-export') csv('event-requests', ['Request', 'Service', 'Event', 'Date', 'Time', 'Guests', 'Hall', 'Guest', 'Phone', 'Email', 'Handled by', 'Status', 'Total', 'Paid'],
      E().all().map(item => [item.id, E().SERVICES[item.service].name, item.title, item.date, when(item), item.guests, E().hallName(item.hall), item.guest.name, item.guest.phone, item.guest.email, person(item.lead).name, item.status, (item.total / 100).toFixed(2), (item.paid / 100).toFixed(2)]));
    if (!row) return;
    if (cmd === 'ev-sheet-print' && EP()) {
      const win = window.open('', '_blank', 'width=900,height=900');
      if (!win) return env().say('Allow pop-ups to print the event sheet.');
      win.document.write(EP().printable(row, { money: cash, day: fmtDay, hall: E().hallName(row.hall), slot: when(row), lead: person(row.lead).name }));
      win.document.close(); win.focus(); setTimeout(() => win.print(), 250);
      return;
    }
    if (cmd === 'ev-sheet-send' && EP()) {
      EP().markSent(row.id);
      const helpers = E().SERVICES[row.service].helpers.map(id => person(id).name.split(' ')[0]).join(', ');
      E().update(row.id, {}, { by: signer(), text: 'Event sheet sent to ' + helpers + ' and the kitchen.', guest: false });
      return say('Event sheet sent to ' + helpers + '.');
    }
    if (cmd === 'ev-task') {
      const step = E().SERVICES[row.service].checklist[Number(value)], tasks = { ...row.tasks, [step]: !row.tasks[step] };
      E().update(row.id, { tasks }, tasks[step] ? { by: signer(), text: 'Done: ' + step, guest: false } : null);
      say(tasks[step] ? 'Checked off: ' + step : 'Unchecked: ' + step);
    }
    if (cmd === 'ev-status') {
      if (value === 'Confirmed' && row.hall && row.date) {
        const clash = E().taken(row.hall, row.date, row.slot, row.id);
        if (clash && ['Deposit paid', 'Confirmed'].includes(clash.status)) return env().error(E().hallName(row.hall) + ' is already booked for ' + clash.title + ' (' + clash.id + '). Move one of them to another hall or time first.');
      }
      const change = { status: value };
      if (value === 'Deposit paid' && row.paid < deposit(row)) change.paid = deposit(row);
      const words = { 'Deposit paid': 'We received your deposit. Your date is held.', Confirmed: 'Your event is confirmed. We look forward to celebrating with you.', Completed: 'Thank you for celebrating with us!', 'New request': 'We reopened your request.' }[value];
      E().update(row.id, change, { by: signer(), text: words, guest: true });
      say(row.id + ' is now ' + value + '.');
    }
    if (cmd === 'ev-cancel') modal('Cancel ' + row.id, form('ev-cancel', `<p>${esc(row.title)} · ${esc(fmtDay(row.date))}. ${row.paid ? 'The guest paid ' + esc(cash(row.paid)) + '. Refund it from Payments if the cancellation policy allows.' : ''}</p>` +
      field('reason', 'Message to the guest', 'We are sorry we can’t host this one. ', 'textarea', { required: true, maxlength: 400 }), submit('Cancel request', 'save', 'os-danger'), row.id));
  }
  function requestSubmit(name, data, mode, element) {
    if (name.startsWith('seat-')) return window.OwnerSeating?.submit(name, data, E().get(ui().selected), element);
    const values = Object.fromEntries(data), id = element.dataset.id, row = id ? E().get(id) : null;
    if (name === 'ev-new') {
      if (values.hall && values.slot) {
        const clash = E().taken(values.hall, values.date, values.slot);
        if (clash) return env().error(E().hallName(values.hall) + ' is already held for ' + clash.title + ' on that date and time. Choose another hall or time.');
      }
      const hall = E().halls().find(item => item.id === values.hall);
      if (hall && Number(values.guests) > hall.capacity) return env().error(hall.name + ' holds up to ' + hall.capacity + ' guests.');
      const load = ['catering', 'decor'].includes(values.service) && window.PalacePricing?.dayLoad(values.service, values.date);
      if (load && values.service === 'catering' && (load.guests + Number(values.guests) > load.cap.cateringGuests || load.orders + 1 > load.cap.cateringOrders))
        return env().error(`The kitchen is full on ${fmtDay(values.date)}: ${load.guests} of ${load.cap.cateringGuests} catering guests and ${load.orders} of ${load.cap.cateringOrders} orders are taken. Pick another day, or raise the limit in Packages & pricing → Catering.`);
      if (load && values.service === 'decor' && load.setups + 1 > load.cap.decorSetups)
        return env().error(`The décor team already has ${load.setups} of ${load.cap.decorSetups} setups on ${fmtDay(values.date)}. Pick another day, or raise the limit in Packages & pricing → Décor.`);
      const made = E().add({ service: values.service, title: values.title, occasion: values.occasion, date: values.date, slot: values.slot, guests: values.guests, hall: values.hall,
        guest: { name: values.name, email: values.email, phone: values.phone }, message: values.message, source: values.source });
      Object.assign(ui(), { selected: made.id, sub: '', stage: 'open', tab: made.service });
      close(); return say(made.id + ' saved and given to ' + person(made.lead).name + '.');
    }
    if (!row) return;
    if (name === 'ev-quote') {
      const total = Math.round(Number(values.total) * 100), dep = Math.round(Number(values.deposit || 0) * 100);
      if (dep > total) return env().error('The deposit can’t be more than the event total.');
      const text = (values.message || '').trim() || 'Your quote is ready: ' + cash(total) + (dep ? ', with ' + cash(dep) + ' to hold the date' : '') + '. Accept it in My Palace → Events.';
      const revisions = [...(row.revisions || []), { v: (row.revisions || []).length + 1, total, valid: values.valid, at: E().iso(0) }];
      E().update(row.id, { total, deposit: dep, valid: values.valid, revisions, status: ['New request', 'Quote sent'].includes(row.status) ? 'Quote sent' : row.status }, { by: signer(), text, guest: true });
      ui().sub = 'quote'; return say('Quote sent to ' + row.guest.name + '. They can accept it in My Palace.');
    }
    if (name === 'ev-pay') {
      const paid = Math.min(row.total, row.paid + Math.round(Number(values.amount) * 100));
      const status = paid >= row.total && ['Deposit paid', 'Confirmed'].includes(row.status) ? 'Confirmed' : paid >= deposit(row) && ['New request', 'Quote sent'].includes(row.status) ? 'Deposit paid' : row.status;
      E().update(row.id, { paid, status }, { by: signer(), text: 'Payment received: ' + cash(paid - row.paid) + ' by ' + values.method.toLowerCase() + '. ' + (paid >= row.total ? 'Paid in full.' : 'Balance ' + cash(row.total - paid) + '.'), guest: true });
      return say('Payment recorded on ' + row.id + '.');
    }
    if (name === 'ev-count' && EP()) {
      const done = EP().confirmCount(row.id, values.guests, signer(), 'team');
      if (done.error) return env().error(done.error);
      ui().sub = 'sheet'; return say('Final count set to ' + done.guests + '.' + (done.total !== row.total ? ' New total ' + cash(done.total) + '.' : ''));
    }
    if (name === 'ev-sheet' && EP()) {
      const run = Array.from({ length: 24 }, (_, i) => [values['t' + i] || '', values['w' + i] || '']).filter(([t, w]) => t || w);
      if (run.some(([t, w]) => !t || !w.trim())) return env().error('Give every timeline step both a time and what happens.');
      EP().saveSheet(row.id, { run, dietary: values.dietary, room: values.room, kitchen: values.kitchen });
      ui().sub = 'sheet'; return say('Event sheet saved.');
    }
    if (name === 'ev-lead') {
      if (values.lead === row.lead) return say('No change.');
      E().update(row.id, { lead: values.lead }, { by: signer(), text: 'Handed over to ' + person(values.lead).name + ' (' + person(values.lead).job + ').', guest: false });
      return say(row.id + ' is now handled by ' + person(values.lead).name + '.');
    }
    if (name === 'ev-note') {
      E().update(row.id, {}, { by: signer(), text: values.text, guest: values.to === 'guest' });
      return say(values.to === 'guest' ? 'Message sent. ' + row.guest.name + ' sees it in My Palace.' : 'Note saved for the team.');
    }
    if (name === 'ev-cancel') {
      E().update(row.id, { status: 'Cancelled' }, { by: signer(), text: values.reason, guest: true });
      close(); return say(row.id + ' cancelled.');
    }
  }
  S.register('events', { title: 'Event requests', render: requests, act: requestAct, submit: requestSubmit, change: control => window.OwnerSeating?.change(control, E().get(ui().selected)) });

  /* ------------------------------------------------------------ Ballroom & halls */
  function halls() {
    const group = tab('availability'), all = E().all(), days = Math.min(28, Number(ui().days) || 14);
    const start = Number(ui().from || 0), dates = Array.from({ length: days }, (_, i) => E().iso(start + i));
    const live = all.filter(row => row.hall && row.status !== 'Cancelled');
    const free = dates.reduce((total, date) => total + E().halls().filter(hall => !hall.rooms || hall.rooms.length === 1).filter(hall => !E().taken(hall.id, date, 'evening')).length, 0);
    const picked = choose(live);
    const head = metrics([
      ['Halls', E().halls().filter(hall => (hall.rooms || [hall.id]).length === 1).length + ' + combined', 'building', 'purple'],
      ['Booked in these days', live.filter(row => dates.includes(row.date) && ['Deposit paid', 'Confirmed'].includes(row.status)).length, 'calendar', 'green'],
      ['Held, not paid', live.filter(row => dates.includes(row.date) && ['New request', 'Quote sent'].includes(row.status)).length, 'clock', 'gold'],
      ['Free evenings', free, 'star', 'blue'],
      ['Hall bookings value', cash(live.filter(row => row.date >= E().iso(0) && ['Deposit paid', 'Confirmed'].includes(row.status)).reduce((total, row) => total + row.total, 0)), 'coin', 'orange']
    ]);
    const cell = (hall, date, slot) => {
      const row = E().taken(hall.id, date, slot.id);
      if (!row) return `<button type="button" class="es-slot free" data-suite-action="hall-hold" data-value="${esc(hall.id)}" data-date="${date}" data-slot="${slot.id}" aria-label="${esc(hall.name)}, ${esc(fmtDay(date))}, ${esc(slot.name)}: free. Hold it">${esc(slot.name)}</button>`;
      const held = ['New request', 'Quote sent'].includes(row.status);
      return `<button type="button" class="es-slot ${held ? 'held' : 'booked'}${row.hall !== hall.id ? ' shared' : ''}" data-suite-action="select" data-value="${esc(row.id)}" title="${esc(row.title + ' · ' + row.status)}">${esc(slot.name)}<small>${esc(held ? 'Held' : row.hall !== hall.id ? 'Combined' : 'Booked')}</small></button>`;
    };
    const grid = panel('Availability', `<div class="es-range">${action('hall-days', '‹ Earlier', '', { 'data-value': -days, disabled: start <= 0 })}<strong>${esc(fmtDay(dates[0]))} – ${esc(fmtDay(dates.at(-1)))}</strong>${action('hall-days', 'Later ›', '', { 'data-value': days })}</div>
      <div class="os-table-wrap"><table class="os-table es-grid"><thead><tr><th scope="col">Hall</th>${dates.map(date => `<th scope="col">${esc(fmtDay(date)).replace(', ', '<br>')}</th>`).join('')}</tr></thead>
      <tbody>${E().halls().map(hall => `<tr><th scope="row">${esc(hall.name)}<small>Up to ${hall.capacity}</small></th>${dates.map(date => `<td>${(C()?.slots || []).map(slot => cell(hall, date, slot)).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      `<span class="adm-legend">${pill('Free', 'green')}${pill('Held', 'gold')}${pill('Booked', 'purple')}</span>`);
    const detail = picked ? panel(picked.id + ' · ' + picked.title, tracker(picked) + info([['Hall', E().hallName(picked.hall)], ['Date', fmtDay(picked.date)], ['Time', when(picked)], ['Guests', picked.guests + ' guests'],
      ['Guest', picked.guest.name], ['Handled by', person(picked.lead).name], ['Total', picked.total ? cash(picked.total) : 'Not quoted'], ['Paid', cash(picked.paid)]]) +
      `<div class="suite-actions">${link(locationUrl('events') + '&request=' + encodeURIComponent(picked.id), 'Open request', 'os-primary')}</div>`, badge(picked.status) + action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail') : '';
    const cards = `<div class="es-halls">${E().halls().map(hall => {
      const next = live.filter(row => E().roomsOf(row.hall).some(room => (hall.rooms || [hall.id]).includes(room)) && row.date >= E().iso(0)).sort((a, b) => a.date.localeCompare(b.date))[0];
      return `<article class="adm-card">${hall.image ? `<img src="${esc(hall.image)}" alt="${esc(hall.name)}" loading="lazy">` : '<div class="es-noimg">' + icon('building') + '</div>'}<div class="adm-card-body">
        <div class="adm-row"><h3>${esc(hall.name)}</h3>${sample(hall)}</div><p class="adm-muted">${icon('people')} Up to ${hall.capacity} guests · ${C()?.hallHours || 5} hours</p>
        <p>${esc(hall.line || '')}</p><div class="adm-chips">${(hall.features || []).map(item => pill(item, 'slate')).join('')}</div>
        <div class="adm-row adm-foot"><span><small>Hall rental</small><b>${cash(hall.rental)}</b></span>${action('hall-hold', 'Hold a date', '', { 'data-value': hall.id })}</div>
        <small class="adm-muted">${next ? 'Next: ' + esc(fmtDay(next.date)) + ' · ' + esc(next.title) : 'Nothing booked yet'}</small></div></article>`;
    }).join('')}</div>`;
    const rules = C()?.payment || {};
    const terms = `<div class="suite-split equal">${panel('Every hall includes', list((C()?.hallIncludes || []).map(item => [item, '', 'check'])))}
      ${panel('Booking terms', list([['To hold the date', (rules.hallPercent || 20) + '% of the total', 'coin'], ['Security deposit', cash(rules.security || 30000) + ', returned after the event', 'card'],
        ['Balance due', (rules.balanceDays || 14) + ' days before the event', 'clock'], ['Free cancellation', 'Up to ' + (rules.refundDays || 30) + ' days before', 'calendar'],
        ['Layouts', (C()?.layouts || []).join(', '), 'table'], ['Times', (C()?.slots || []).map(slot => slot.name + ' ' + slot.label).join(' · '), 'clock']]), link(locationUrl('booking-rules'), 'Booking rules'))}</div>`;
    const lead = person(E().SERVICES.ballroom.lead);
    return page('Ballroom & halls', 'Which hall is free, and when. Hall rentals and the bar are run by ' + lead.name + ', ' + lead.job.toLowerCase() + '.', 'building',
      action('hall-hold', '+ Hold a hall', 'os-primary') + link(locationUrl('events') + '&view=ballroom', 'Ballroom requests') + link(locationUrl('event-packages') + '&view=bar', 'Bar packages'),
      tabs([['availability', 'Availability', 'calendar'], ['halls', 'Halls', 'building'], ['terms', 'What’s included', 'check']], group) + head +
      (group === 'halls' ? cards : group === 'terms' ? terms : split(grid, detail)));
  }
  S.register('venues', { title: 'Ballroom & halls', render: halls,
    act(cmd, value, control) {
      if (cmd === 'hall-days') { ui().from = Math.max(0, Number(ui().from || 0) + Number(value)); env().refresh(); }
      if (cmd === 'hall-hold') {
        const halls = E().halls().map(hall => [hall.id, hall.name + ' · up to ' + hall.capacity]);
        modal('Hold a hall', form('hall-hold', field('hall', 'Hall', value || 'galaxy', halls) + field('date', 'Date', control?.dataset.date || E().iso(14), 'date', { required: true, min: E().iso(0) }) +
          field('slot', 'Time of day', control?.dataset.slot || 'evening', (C()?.slots || []).map(slot => [slot.id, slot.name + ' · ' + slot.label])) +
          field('service', 'What they want', 'ballroom', [['ballroom', 'Hall rental (Ballroom · ' + person('rohan').name + ')'], ['banquet', 'A banquet package (Banquets · ' + person('sofia').name + ')'], ['decor', 'Décor only (Décor · ' + person('ayesha').name + ')']]) +
          field('title', 'Event', '', 'text', { required: true, maxlength: 80 }) + field('occasion', 'Occasion', 'Birthday', C()?.occasions || ['Birthday']) +
          field('guests', 'Guests', 80, 'number', { required: true, min: 1, max: 400 }) + field('name', 'Guest name', '', 'text', { required: true, maxlength: 80 }) + field('phone', 'Phone', '', 'tel', { maxlength: 24 }) + field('email', 'Email', '', 'email', { maxlength: 100 }),
        submit('Hold this hall')));
      }
    },
    submit(name, data) {
      const values = Object.fromEntries(data), hall = E().halls().find(item => item.id === values.hall);
      if (name !== 'hall-hold' || !hall) return;
      const clash = E().taken(hall.id, values.date, values.slot);
      if (clash) return env().error(hall.name + ' is already held for ' + clash.title + ' (' + clash.id + ') then.');
      if (Number(values.guests) > hall.capacity) return env().error(hall.name + ' holds up to ' + hall.capacity + ' guests.');
      const made = E().add({ service: values.service, title: values.title, occasion: values.occasion, date: values.date, slot: values.slot, guests: values.guests, hall: hall.id,
        guest: { name: values.name, email: values.email, phone: values.phone }, source: 'Phone' });
      ui().selected = made.id; close(); say(hall.name + ' held for ' + made.title + ' (' + made.id + '). Send a quote from Event requests.');
    } });

  /* ------------------------------------------------------------ Packages & pricing */
  // Who may change which prices: managers change everything; each lead changes their own service
  const EDITS = { owner: '*', gm: '*', manager: '*', superadmin: '*', events: ['banquet', 'catering', 'offers'], banquet: ['halls', 'bar'], decor: ['decor'], finance: ['halls'] };
  const canEdit = area => EDITS[roleId()] === '*' || (EDITS[roleId()] || []).includes(area);
  const AREA_LEAD = { halls: 'ballroom', banquet: 'banquet', catering: 'catering', decor: 'decor', bar: 'ballroom', offers: 'banquet' };
  const P = () => window.PalacePricing;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function packages() {
    const group = tab(({ banquet: 'halls', decor: 'decor', headchef: 'catering', finance: 'halls' })[roleId()] || 'banquet');
    if (!C() || !P()) return page('Packages & pricing', 'The price list did not load.', 'box', '', empty('Reload the page to see the packages.'));
    const full = P().compose(undefined, { keepHidden: true }), editing = ui().editing === group && canEdit(group);
    // A price: an input while editing, otherwise the amount with a note if it changed or is still a sample
    const was = key => P().changed(key) ? `<span class="os-badge tone-blue pp-was" title="Was ${esc(cash(P().original(key)))}">Was ${cash(P().original(key))}</span>` : '';
    const cents = (key, value, sampleOf) => editing
      ? `<span class="pp-in"><span aria-hidden="true">$</span><input type="number" name="c|${esc(key)}" value="${Number(value || 0) / 100}" min="0" max="1000000" step="0.01" inputmode="decimal" aria-label="${esc(P().label(full, key))}"></span>`
      : `<b>${cash(value)}</b>${was(key) || (sampleOf && sampleOf.published !== true ? ' ' + pill('Sample price', 'slate') : '')}`;
    const num = (key, value, unit, max = 100) => editing
      ? `<span class="pp-in"><input type="number" name="n|${esc(key)}" value="${Number(value) || 0}" min="0" max="${max}" step="1" aria-label="${esc(P().label(full, key))}"><span aria-hidden="true">${esc(unit)}</span></span>`
      : `<b>${esc(String(value ?? 0))}${esc(unit === '%' ? '%' : ' ' + unit)}</b>${P().changed(key) ? ` <span class="os-badge tone-blue pp-was">Was ${esc(String(P().original(key)))}</span>` : ''}`;
    // Shown on the website, or hidden; custom items can be deleted
    const shown = (kind, id) => editing
      ? `<label class="pp-show"><input type="checkbox" name="h|${esc(kind)}:${esc(id)}"${P().hidden(kind, id) ? '' : ' checked'}> On the website</label>${P().custom(kind, id) ? action('pp-remove', 'Delete', 'os-small os-danger', { 'data-value': kind + ':' + id }) : ''}`
      : (P().hidden(kind, id) ? pill('Hidden from website', 'red') : '') + (P().custom(kind, id) ? ' ' + pill('Added by the team', 'purple') : '');
    const off = (kind, id) => P().hidden(kind, id) ? ' class="pp-off"' : '';
    const rows = (items, columns) => `<div class="os-table-wrap"><table class="os-table pp-table"><thead><tr>${columns.map(name => `<th scope="col">${esc(name)}</th>`).join('')}</tr></thead><tbody>${items.join('')}</tbody></table></div>`;
    const lead = person(E().SERVICES[AREA_LEAD[group]]?.lead), adds = { banquet: [['package', '+ Add a package']], catering: [['menu', '+ Add a menu'], ['feast', '+ Add a feast']], decor: [['look', '+ Add a décor look'], ['piece', '+ Add a décor piece']], bar: [['bar', '+ Add a bar package'], ['extra', '+ Add an extra']] }[group] || [];
    const bar = group === 'changes' ? '' : `<div class="pp-bar">${lead ? `<p class="es-by">${avatar(lead.name)}<span>Handled by <b>${esc(lead.name)}</b>, ${esc(lead.job.toLowerCase())}</span></p>` : ''}
      <span class="pp-tools">${!canEdit(group) ? `<span class="adm-muted">Only ${esc(lead?.name || 'the lead')} or a manager can change these prices.</span>`
        : editing ? `${submit('Save prices')}${action('pp-edit', 'Cancel', '', { 'data-value': '' })}`
        : action('pp-edit', 'Edit prices', 'os-primary', { 'data-value': group }) + adds.map(([kind, label]) => action('pp-add', label, '', { 'data-value': kind })).join('')}</span></div>`;
    let body = '';
    if (group === 'halls') {
      const rule = P().rates(), pay = full.payment, sat = (() => { const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); return d.toISOString().slice(0, 10); })();
      body = panel('Hall rental · ' + (full.hallHours || 5) + ' hours', rows(full.halls.map(hall => { const rate = P().hallRate(hall.id, sat, 'evening');
          return `<tr><th scope="row">${esc(hall.name)}<small class="es-sub">Up to ${hall.capacity} guests</small></th><td>${cents('hall:' + hall.id + ':rental', hall.rental, hall)}</td><td>${rate && rate.percent ? cash(rate.total) + `<small class="es-sub">${esc(rate.parts.join(', '))}</small>` : '<span class="adm-muted">Same</span>'}</td><td>${E().all().filter(row => row.hall === hall.id && E().open(row)).length} open</td></tr>`; }),
          ['Hall', 'Rental', 'Next Saturday evening', 'Requests'])) +
        panel('Rate rules', editing ? `<div class="pp-rules">
            <label class="field">Friday & Saturday evenings (+%)<input type="number" name="r|weekend" value="${rule.weekend}" min="0" max="100"></label>
            <label class="field">Midday (−%)<input type="number" name="r|midday" value="${rule.midday}" min="0" max="90"></label>
            <label class="field">Busy season (+%)<input type="number" name="r|peak" value="${rule.peak}" min="0" max="100"></label>
            <fieldset class="pp-months"><legend>Busy season months</legend>${MONTHS.map((name, i) => `<label><input type="checkbox" name="m|${i + 1}"${rule.peakMonths.includes(i + 1) ? ' checked' : ''}> ${name}</label>`).join('')}</fieldset></div>`
          : list([['Friday & Saturday evenings', rule.weekend ? '+' + rule.weekend + '% on the hall rental' : 'Same price as other days', 'calendar'], ['Midday', rule.midday ? '−' + rule.midday + '% on the hall rental' : 'Same price as the evening', 'clock'],
            ['Busy season', rule.peak && rule.peakMonths.length ? '+' + rule.peak + '% in ' + rule.peakMonths.map(m => MONTHS[m - 1]).join(', ') : 'Off', 'star']]) + `<p class="adm-muted">Rate rules go into the price guide when you quote. The website shows the hall’s standard rental.</p>`) +
        panel('Booking terms', rows([
          ['pay:hallPercent', 'To hold a hall date', num('pay:hallPercent', pay.hallPercent, '%')], ['pay:security', 'Security deposit, returned after the event', cents('pay:security', pay.security)],
          ['pay:balanceDays', 'Balance due', num('pay:balanceDays', pay.balanceDays, 'days before', 120)], ['pay:refundDays', 'Free cancellation with a hall', num('pay:refundDays', pay.refundDays, 'days before', 180)],
          ['pay:refundDaysNoHall', 'Free cancellation, catering or décor only', num('pay:refundDaysNoHall', pay.refundDaysNoHall, 'days before', 60)],
          ['privilege', full.privilege.name + ' membership, a year', cents('privilege::price', full.privilege.price)]].map(([, name, input]) => `<tr><th scope="row">${esc(name)}</th><td>${input}</td></tr>`), ['Term', 'Amount']));
    }
    if (group === 'banquet') body = full.packageSets.map(set => panel(set.name, `<div class="es-packs">${set.items.map(item => `<article class="es-pack${P().hidden('package', item.id) ? ' pp-off' : ''}">
        ${item.image ? `<img src="${esc(item.image)}" alt="" loading="lazy">` : ''}<div><div class="adm-row"><h3>${esc(item.name)}</h3>${shown('package', item.id)}</div>
        ${editing ? `<div class="pp-pack-in"><label><small>Price · ${item.guests} guests</small>${cents('pkg:' + item.id + ':price', item.price)}</label><label><small>Each extra guest</small>${cents('pkg:' + item.id + ':perGuest', item.perGuest || 0)}</label><label><small>To book</small>${cents('pkg:' + item.id + ':deposit', item.deposit || Math.round(item.price * .2))}</label></div>`
          : `<p class="es-price">${cash(item.price)} ${was('pkg:' + item.id + ':price') || (item.published === true ? '' : pill('Sample price', 'slate'))}<small>${item.guests} guests${item.perGuest ? ' · ' + cash(item.perGuest) + ' each extra guest' : ''} · ${item.hours || 4} hours · ${esc(E().hallName(item.hall))}</small></p>`}
        <p>${esc(item.line || '')}</p><ul>${(item.includes || []).slice(0, 5).map(line => `<li>${esc(line)}</li>`).join('')}</ul>
        <small class="adm-muted">${cash(item.deposit || Math.round(item.price * .2))} to book · ${esc(E().all().filter(row => row.package === item.name && E().open(row)).length + ' open')}</small></div></article>`).join('')}</div>`)).join('');
    if (group === 'catering') {
      const cap = P().capacity();
      body = panel('Per-guest menus · minimum ' + (full.menuMinimum || 25) + ' guests', rows(full.menus.map(menu => `<tr${off('menu', menu.id)}><th scope="row">${esc(menu.name)} Palace menu ${shown('menu', menu.id)}</th><td>${esc(menu.line)}</td><td>${esc(Object.entries(menu.courses || {}).map(([id, n]) => n + ' ' + (full.courses.find(course => course.id === id)?.name || id).toLowerCase()).join(', '))}</td><td>${cents('menu:' + menu.id + ':price', menu.price, menu)} per guest</td></tr>`), ['Menu', 'What it is', 'Courses', 'Price'])) +
        panel('Ready-made feasts', rows(full.feasts.map(feast => `<tr${off('feast', feast.id)}><th scope="row">${esc(feast.name)} ${shown('feast', feast.id)}</th><td>${esc((feast.items || []).join(', '))}</td><td>Serves ${feast.serves}</td><td>${cents('feast:' + feast.id + ':price', feast.price, feast)}</td></tr>`), ['Feast', 'Dishes', 'Serves', 'Price'])) +
        panel('By the tray', rows(Object.entries(full.trayPrices).map(([id, [half, fullPan]]) => `<tr><th scope="row">${esc(id[0].toUpperCase() + id.slice(1))}</th><td>${cents('tray:' + id + ':0', half, {})}</td><td>${cents('tray:' + id + ':1', fullPan, {})}</td></tr>`), ['Category', full.traySizes.half.name + ' · ' + full.traySizes.half.serves, full.traySizes.full.name + ' · ' + full.traySizes.full.serves])) +
        `<div class="suite-split equal">${panel('Delivery', rows(full.delivery.map((zone, i) => `<tr><th scope="row">${esc(zone.name)}</th><td>${cents('delivery:' + i + ':price', zone.price, {})}</td></tr>`), ['Area', 'Price'])) + `<p class="adm-muted">Pickup is free.</p>`}
          ${panel('Kitchen limit per day', editing ? `<div class="pp-rules"><label class="field">Catering guests a day<input type="number" name="k|cateringGuests" value="${cap.cateringGuests}" min="20" max="5000"></label><label class="field">Catering orders a day<input type="number" name="k|cateringOrders" value="${cap.cateringOrders}" min="1" max="50"></label></div>`
            : list([['Up to ' + cap.cateringGuests + ' catering guests a day', 'Banquets we cook for count too', 'people'], ['Up to ' + cap.cateringOrders + ' catering orders a day', 'Pickups and deliveries', 'truck']]) + `<p class="adm-muted">Days over the limit show as full in Event requests → Catering.</p>`)}</div>`;
    }
    if (group === 'decor') {
      const cap = P().capacity();
      body = `<div class="es-packs">${full.decor.map(look => `<article class="es-pack${P().hidden('look', look.id) ? ' pp-off' : ''}">${look.image ? `<img src="${esc(look.image)}" alt="" loading="lazy">` : ''}<div><div class="adm-row"><h3>${esc(look.name)} look</h3>${shown('look', look.id)}</div><p class="es-price">${cents('look:' + look.id + ':price', look.price, look)}</p><p>${esc(look.line || '')}</p><ul>${(look.includes || []).map(line => `<li>${esc(line)}</li>`).join('')}</ul></div></article>`).join('')}</div>` +
        full.decorGroups.map(set => panel(set.name, rows(set.items.map(([id, name, price, kind, refundable]) => `<tr${off('piece', id)}><th scope="row">${esc(name)} ${shown('piece', id)}</th><td>${esc(kind)}</td><td>${cents('piece:' + id + ':price', price, {})}</td><td>${refundable ? cents('piece:' + id + ':deposit', refundable, {}) : '<span class="adm-muted">—</span>'}</td></tr>`), ['Piece', 'Type', 'Price', 'Refundable deposit']))).join('') +
        panel('Décor team per day', editing ? `<div class="pp-rules"><label class="field">Rooms the team can dress in a day<input type="number" name="k|decorSetups" value="${cap.decorSetups}" min="1" max="20"></label></div>`
          : list([['Up to ' + cap.decorSetups + ' setups a day', 'Days over the limit show as full in Event requests → Décor', 'star']]) + `<p class="adm-muted">Colors guests can pick: ${esc(full.colors.map(color => color[0]).join(', '))}.</p>`);
    }
    if (group === 'bar') body = panel('Bar packages · in the halls only', rows(full.bars.map(item => `<tr${off('bar', item.id)}><th scope="row">${esc(item.name)} ${shown('bar', item.id)}</th><td>${esc(item.line || '')}</td><td>${cents('bar:' + item.id + ':rate', item.rate, item)} per guest, 4 hours</td></tr>`), ['Bar', 'What’s poured', 'Price'])) +
      full.extras.map(set => panel(set.name, rows(set.items.map(([id, name, price, unit, where]) => `<tr${off('extra', id)}><th scope="row">${esc(name)} ${shown('extra', id)}</th><td>${esc(unit)}</td><td>${esc({ both: 'Hall or the guest’s place', hall: 'In the halls', away: 'At the guest’s place' }[where] || '')}</td><td>${cents('extra:' + id + ':price', price, {})}</td></tr>`), ['Extra', 'Charged', 'Where', 'Price']))).join('') +
      panel('Bringing outside food', rows(full.outsideFee.map(([guests, fee], i) => `<tr><th scope="row">Up to ${guests} guests</th><td>${cents('outside:' + i + ':fee', fee, {})}</td></tr>`), ['Party size', 'Service fee']));
    if (group === 'offers') body = panel('Package offers · the best one that fits is applied', rows(full.offers.map(offer => `<tr><th scope="row">${esc(offer.name)}<small class="es-sub">${esc(offer.line)}</small></th>
        <td>${offer.percent != null ? num('offer:' + offer.id + ':percent', offer.percent, '%') : cents('offer:' + offer.id + ':amount', offer.amount)}</td><td>${offer.cap != null ? cents('offer:' + offer.id + ':cap', offer.cap) : '—'}</td><td>${offer.minimum != null ? cents('offer:' + offer.id + ':minimum', offer.minimum) : '—'}</td></tr>`), ['Offer', 'Off', 'At most', 'Minimum spend'])) +
      `<p class="adm-muted">Changing an amount here doesn’t rewrite the offer’s headline. Edit the wording on the website.</p>`;
    if (group === 'changes') {
      const changes = P().log();
      body = panel('Price changes (' + changes.length + ')', changes.length ? table(['When', 'Who', 'What', 'Change'], changes.map((item, i) => ({ id: 'log' + i, cells: [esc(String(item.at).slice(0, 16).replace('T', ' · ')), esc(item.by), esc(item.name),
        item.reset ? 'Back to the original list' : item.rule ? 'Rules updated' : item.added ? 'Added' + (item.to != null ? ' at ' + cash(item.to) : '') : item.removed ? 'Deleted' : item.hidden != null ? (item.hidden ? 'Hidden from the website' : 'Back on the website')
          : /percent|days/i.test(item.key) ? esc(item.from + ' → ' + item.to) : esc(cash(item.from) + ' → ' + cash(item.to))] })), { limit: 10 }) : empty('No prices changed yet. The website shows the original list.'),
        EDITS[roleId()] === '*' && changes.length ? action('pp-reset', 'Back to the original prices', 'os-danger') : '');
    }
    const content = editing ? `<form data-suite-form="pp-save" class="pp-form" novalidate>${bar}${body}<div class="suite-actions pp-foot">${submit('Save prices')}${action('pp-edit', 'Cancel', '', { 'data-value': '' })}</div></form>` : bar + body;
    return page('Packages & pricing', 'The hall, banquet, catering, décor and bar prices guests see on the website, and who looks after each.', 'box',
      link('final-pages.html?view=celebrate', 'Open the celebration planner') + link(locationUrl('venues'), 'Hall availability'),
      tabs([['halls', 'Halls & terms', 'building'], ['banquet', 'Banquet packages', 'people'], ['catering', 'Catering', 'truck'], ['decor', 'Décor', 'star'], ['bar', 'Bar & extras', 'glass'], ['offers', 'Offers', 'tag'], ['changes', 'Price changes', 'clock']], group) + content);
  }
  // What a new item needs, by kind
  function addForm(kind) {
    const full = P().compose(undefined, { keepHidden: true });
    const money = (name, label, value) => field(name, label + ' ($)', value, 'number', { required: true, min: 0, max: 1000000, step: '.01' });
    const fields = {
      package: field('group', 'Kind of celebration', full.packageSets[0].id, full.packageSets.map(set => [set.id, set.name])) + field('name', 'Package name', '', 'text', { required: true, maxlength: 60 }) +
        money('price', 'Price', '') + field('guests', 'Guests included', 30, 'number', { required: true, min: 1, max: 400 }) + money('perGuest', 'Each extra guest', 35) + money('deposit', 'To book', 150) +
        field('hours', 'Hours', 4, 'number', { min: 1, max: 12 }) + field('hall', 'Hall', 'cellar', full.halls.map(hall => [hall.id, hall.name + ' · up to ' + hall.capacity])) +
        field('food', 'Food', 'house', [['house', 'The Palace cooks'], ['own', 'Bring your own food']]) + field('line', 'One line for the website', '', 'text', { maxlength: 90 }) + field('includes', 'What’s included (one per line)', '', 'textarea', { maxlength: 600 }),
      menu: field('name', 'Menu name', '', 'text', { required: true, maxlength: 40 }) + money('price', 'Price per guest', '') + field('line', 'One line for the website', '', 'text', { maxlength: 90 }),
      feast: field('name', 'Feast name', '', 'text', { required: true, maxlength: 60 }) + money('price', 'Price', '') + field('serves', 'Serves', 20, 'number', { required: true, min: 1, max: 500 }) + field('line', 'One line for the website', '', 'text', { maxlength: 90 }) + field('items', 'Dishes (one per line)', '', 'textarea', { maxlength: 600 }),
      look: field('name', 'Look name', '', 'text', { required: true, maxlength: 40 }) + money('price', 'Price', '') + field('line', 'One line for the website', '', 'text', { maxlength: 90 }) + field('includes', 'What’s included (one per line)', '', 'textarea', { maxlength: 600 }),
      piece: field('group', 'Section', full.decorGroups[0].name, full.decorGroups.map(set => [set.name, set.name])) + field('name', 'Piece', '', 'text', { required: true, maxlength: 60 }) + money('price', 'Price', '') + field('type', 'Type', 'Rental', ['Rental', 'Rental, each', 'Made for you', 'Personalized', 'Styled for you', 'Each']),
      bar: field('name', 'Bar package', '', 'text', { required: true, maxlength: 60 }) + money('price', 'Price per guest, 4 hours', '') + field('line', 'What’s poured', '', 'text', { maxlength: 200 }),
      extra: field('group', 'Section', full.extras[0].name, full.extras.map(set => [set.name, set.name])) + field('name', 'Extra', '', 'text', { required: true, maxlength: 60 }) + money('price', 'Price', '') +
        field('per', 'Charged', 'one', [['one', 'For the event'], ['hour', 'Each, per hour'], ['guest', 'Per guest']]) + field('where', 'Where', 'both', [['both', 'Hall or the guest’s place'], ['hall', 'In the halls'], ['away', 'At the guest’s place']])
    }[kind];
    const title = { package: 'Add a banquet package', menu: 'Add a catering menu', feast: 'Add a feast', look: 'Add a décor look', piece: 'Add a décor piece', bar: 'Add a bar package', extra: 'Add an extra' }[kind];
    modal(title, form('pp-add', `<input type="hidden" name="kind" value="${esc(kind)}">` + fields, submit('Add and show on the website')) + `<p class="adm-muted">It shows on the website as soon as you add it. Hide or delete it any time.</p>`);
  }
  S.register('event-packages', { title: 'Packages & pricing', render: packages,
    act(cmd, value) {
      if (cmd === 'pp-edit') { ui().editing = value; env().refresh(); }
      if (cmd === 'pp-add' && canEdit(tab('banquet'))) addForm(value);
      if (cmd === 'pp-remove') { const [kind, id] = value.split(':'); if (P().remove(kind, id, signer())) say('Deleted. It no longer shows on the website.'); }
      if (cmd === 'pp-reset') modal('Back to the original prices?', `<p>Every price, added item and hidden item goes back to the original list. The history stays.</p><div class="suite-actions">${action('pp-reset-yes', 'Reset every price', 'os-danger')}</div>`);
      if (cmd === 'pp-reset-yes') { P().reset(signer()); close(); say('Every price is back to the original list.'); }
    },
    submit(name, data) {
      const values = [...data.entries()];
      if (name === 'pp-save') {
        const group = ui().editing;
        if (!canEdit(group)) return env().error('Only the lead for this service or a manager can change these prices.');
        const prices = {}, rates = {}, capacity = {}, months = [];
        for (const [key, raw] of values) {
          const [type, path] = [key.slice(0, 1), key.slice(2)];
          if (type === 'm') { months.push(Number(path)); continue; }
          if (!'cnrk'.includes(type)) continue; // h|… boxes are read below
          if (raw === '' || !Number.isFinite(Number(raw)) || Number(raw) < 0) return env().error('Prices can’t be empty or below zero. Check ' + (P().label(C(), path) || 'the highlighted field') + '.');
          if (type === 'c') prices[path] = Math.round(Number(raw) * 100);
          if (type === 'n') prices[path] = Math.round(Number(raw));
          if (type === 'r') rates[path] = Math.round(Number(raw));
          if (type === 'k') capacity[path] = Math.max(1, Math.round(Number(raw)));
        }
        if ('pay:hallPercent' in prices && prices['pay:hallPercent'] > 100) return env().error('The hall deposit is a percent, so 100 at most.');
        const changed = P().setPrices(prices, signer());
        if (group === 'halls') P().setRules('rates', { ...rates, peakMonths: months }, signer());
        if (Object.keys(capacity).length) P().setRules('capacity', capacity, signer());
        // Every item listed in this tab is shown unless its box was cleared
        const boxes = [...document.querySelectorAll('.pp-form .pp-show input')].map(box => [box.name.slice(2), box.checked]);
        let toggled = 0;
        for (const [path, on] of boxes) { const [kind, id] = path.split(':'); if (P().hidden(kind, id) === on) { P().hide(kind, id, !on, signer()); toggled++; } }
        ui().editing = '';
        return say(changed.length || toggled ? `Saved: ${changed.length} ${changed.length === 1 ? 'price' : 'prices'} changed${toggled ? ', ' + toggled + ' shown or hidden' : ''}. The website shows them now.` : 'Saved. No prices changed.');
      }
      if (name === 'pp-add') {
        const v = Object.fromEntries(data), kind = v.kind, price = Math.round(Number(v.price) * 100), lines = text => String(text || '').split('\n').map(line => line.trim()).filter(Boolean).slice(0, 12);
        if (!Number.isFinite(price) || price < 0) return env().error('Add a price of zero or more.');
        const name = String(v.name || '').trim();
        if (!name) return env().error('Give it a name.');
        let made;
        if (kind === 'package') made = P().add('package', v.group, { name, price, guests: Number(v.guests) || 30, perGuest: Math.round(Number(v.perGuest || 0) * 100), deposit: Math.round(Number(v.deposit || 0) * 100), hours: Number(v.hours) || 4, hall: v.hall, food: v.food, menu: v.food === 'house' ? 'classic' : undefined, line: v.line, includes: lines(v.includes) }, signer());
        if (kind === 'menu') made = P().add('menu', '', { name, price, line: v.line, courses: { ...(C().menus[0]?.courses || {}) }, adds: [] }, signer());
        if (kind === 'feast') made = P().add('feast', '', { name, price, serves: Number(v.serves) || 20, line: v.line, items: lines(v.items), image: C().feasts[0]?.image || '' }, signer());
        if (kind === 'look') made = P().add('look', '', { name, price, line: v.line, includes: lines(v.includes), image: C().decor[0]?.image || '' }, signer());
        if (kind === 'piece') made = P().add('piece', v.group, ['', name, price, v.type], signer());
        if (kind === 'bar') made = P().add('bar', '', { name, rate: price, line: v.line }, signer());
        if (kind === 'extra') made = P().add('extra', v.group, ['', name, price, { one: 'For the event', hour: 'Each, per hour', guest: 'Per guest' }[v.per], v.where, v.per], signer());
        close(); return say(made ? name + ' added. It shows on the website now.' : 'Could not add it.');
      }
    } });
})();
