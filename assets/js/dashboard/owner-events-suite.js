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
      body = `<dl class="es-money"><div><dt>Event total</dt><dd>${row.total ? cash(row.total) : 'Not quoted'}</dd></div><div><dt>Deposit</dt><dd>${row.total ? cash(deposit(row)) : '—'}</dd></div><div><dt>Paid</dt><dd>${cash(row.paid)}</dd></div><div class="due"><dt>Balance</dt><dd>${cash(balance)}</dd></div></dl>` +
        (['Completed', 'Cancelled'].includes(row.status) ? '' :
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
    return panel(row.id + ' · ' + row.title, tabs([['details', 'Details'], ['quote', 'Quote & payment'], ['team', 'Team & tasks'], ['messages', 'Messages' + (row.updates.length ? ' (' + row.updates.length + ')' : '')]], section, 'sub') + body + actions,
      badge(row.status) + action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail es-detail');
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
      : owners(service) + split(listPanel, detail);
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
    if (cmd === 'ev-stage') { ui().stage = value; ui().page = 1; env().refresh(); }
    if (cmd === 'ev-mine') { ui().mine = control.checked; ui().page = 1; env().refresh(); }
    if (cmd === 'ev-new') newRequest();
    if (cmd === 'date-new') newRequest({ date: value });
    if (cmd === 'ev-export') csv('event-requests', ['Request', 'Service', 'Event', 'Date', 'Time', 'Guests', 'Hall', 'Guest', 'Phone', 'Email', 'Handled by', 'Status', 'Total', 'Paid'],
      E().all().map(item => [item.id, E().SERVICES[item.service].name, item.title, item.date, when(item), item.guests, E().hallName(item.hall), item.guest.name, item.guest.phone, item.guest.email, person(item.lead).name, item.status, (item.total / 100).toFixed(2), (item.paid / 100).toFixed(2)]));
    if (!row) return;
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
    const values = Object.fromEntries(data), id = element.dataset.id, row = id ? E().get(id) : null;
    if (name === 'ev-new') {
      if (values.hall && values.slot) {
        const clash = E().taken(values.hall, values.date, values.slot);
        if (clash) return env().error(E().hallName(values.hall) + ' is already held for ' + clash.title + ' on that date and time. Choose another hall or time.');
      }
      const hall = E().halls().find(item => item.id === values.hall);
      if (hall && Number(values.guests) > hall.capacity) return env().error(hall.name + ' holds up to ' + hall.capacity + ' guests.');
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
  S.register('events', { title: 'Event requests', render: requests, act: requestAct, submit: requestSubmit });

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
  function packages() {
    const group = tab('banquet'), catalog = C();
    if (!catalog) return page('Packages & pricing', 'The event catalog did not load.', 'box', '', empty('Reload the page to see the packages.'));
    const by = id => { const lead = person(E().SERVICES[id].lead); return `<p class="es-by">${avatar(lead.name)}<span>Handled by <b>${esc(lead.name)}</b>, ${esc(lead.job.toLowerCase())}</span></p>`; };
    const rows = (items, columns) => `<div class="os-table-wrap"><table class="os-table"><thead><tr>${columns.map(name => `<th scope="col">${esc(name)}</th>`).join('')}</tr></thead><tbody>${items.join('')}</tbody></table></div>`;
    let body = '';
    if (group === 'banquet') body = by('banquet') + catalog.packageSets.map(set => panel(set.name, `<div class="es-packs">${set.items.map(item => `<article class="es-pack">
        ${item.image ? `<img src="${esc(item.image)}" alt="" loading="lazy">` : ''}<div><div class="adm-row"><h3>${esc(item.name)}</h3>${sample(item)}</div>
        <p class="es-price">${cash(item.price)}<small>${item.guests} guests${item.perGuest ? ' · ' + cash(item.perGuest) + ' each extra guest' : ''} · ${item.hours || 4} hours · ${esc(E().hallName(item.hall))}</small></p>
        <p>${esc(item.line || '')}</p><ul>${(item.includes || []).slice(0, 5).map(line => `<li>${esc(line)}</li>`).join('')}</ul>
        <small class="adm-muted">${cash(item.deposit || Math.round(item.price * .2))} to book · ${esc(E().all().filter(row => row.package === item.name && E().open(row)).length + ' open')}</small></div></article>`).join('')}</div>`)).join('');
    if (group === 'catering') body = by('catering') +
      panel('Per-guest menus · minimum ' + (catalog.menuMinimum || 25) + ' guests', rows(catalog.menus.map(menu => `<tr><th scope="row">${esc(menu.name)} Palace menu ${sample(menu)}</th><td>${esc(menu.line)}</td><td>${esc(Object.entries(menu.courses).map(([id, n]) => n + ' ' + (catalog.courses.find(course => course.id === id)?.name || id).toLowerCase()).join(', '))}</td><td><b>${cash(menu.price)}</b> per guest</td></tr>`), ['Menu', 'What it is', 'Courses', 'Price'])) +
      panel('Ready-made feasts', rows(catalog.feasts.map(feast => `<tr><th scope="row">${esc(feast.name)} ${sample(feast)}</th><td>${esc(feast.items.join(', '))}</td><td>Serves ${feast.serves}</td><td><b>${cash(feast.price)}</b></td></tr>`), ['Feast', 'Dishes', 'Serves', 'Price'])) +
      panel('By the tray', rows(Object.entries(catalog.trayPrices).map(([id, [half, full]]) => `<tr><th scope="row">${esc(id[0].toUpperCase() + id.slice(1))}</th><td>${cash(half)}</td><td>${cash(full)}</td></tr>`), ['Category', catalog.traySizes.half.name + ' · ' + catalog.traySizes.half.serves, catalog.traySizes.full.name + ' · ' + catalog.traySizes.full.serves]) +
        `<p class="adm-muted">${pill('Sample price', 'slate')} Delivery: ${esc(catalog.delivery.map(zone => zone.name + ' ' + cash(zone.price)).join(' · '))}. Pickup is free.</p>`);
    if (group === 'decor') body = by('decor') +
      `<div class="es-packs">${catalog.decor.map(look => `<article class="es-pack">${look.image ? `<img src="${esc(look.image)}" alt="" loading="lazy">` : ''}<div><div class="adm-row"><h3>${esc(look.name)} look</h3>${sample(look)}</div><p class="es-price">${cash(look.price)}</p><p>${esc(look.line)}</p><ul>${look.includes.map(line => `<li>${esc(line)}</li>`).join('')}</ul></div></article>`).join('')}</div>` +
      catalog.decorGroups.map(set => panel(set.name, rows(set.items.map(([, name, price, kind, refundable]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(kind)}</td><td><b>${cash(price)}</b>${refundable ? `<small class="es-sub">+ ${cash(refundable)} refundable deposit</small>` : ''}</td></tr>`), ['Piece', 'Type', 'Price']))).join('') +
      `<p class="adm-muted">Colors guests can pick: ${esc(catalog.colors.map(color => color[0]).join(', '))}.</p>`;
    if (group === 'bar') body = by('ballroom') +
      panel('Bar packages · in the halls only', rows(catalog.bars.map(bar => `<tr><th scope="row">${esc(bar.name)} ${sample(bar)}</th><td>${esc(bar.line)}</td><td><b>${cash(bar.rate)}</b> per guest, 4 hours</td></tr>`), ['Bar', 'What’s poured', 'Price'])) +
      catalog.extras.map(set => panel(set.name, rows(set.items.map(([, name, price, unit, where]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(unit)}</td><td>${esc({ both: 'Hall or the guest’s place', hall: 'In the halls', away: 'At the guest’s place' }[where] || '')}</td><td><b>${cash(price)}</b></td></tr>`), ['Extra', 'Charged', 'Where', 'Price']))).join('') +
      panel('Bringing outside food', rows(catalog.outsideFee.map(([guests, fee]) => `<tr><th scope="row">Up to ${guests} guests</th><td><b>${cash(fee)}</b></td></tr>`), ['Party size', 'Service fee']));
    if (group === 'offers') body = panel('Package offers', list(catalog.offers.map(offer => [offer.name, offer.line, 'tag']))) +
      panel(catalog.privilege.name + ' · ' + cash(catalog.privilege.price) + ' a year', list(catalog.privilege.perks.map(perk => [perk, '', 'star'])));
    return page('Packages & pricing', 'The banquet packages, catering menus, décor and bar prices guests see on the website, and who looks after each.', 'box',
      link('final-pages.html?view=celebrate', 'Open the celebration planner') + link(locationUrl('website'), 'Edit on the website'),
      tabs([['banquet', 'Banquet packages', 'people'], ['catering', 'Catering', 'truck'], ['decor', 'Décor', 'star'], ['bar', 'Bar & extras', 'glass'], ['offers', 'Offers', 'tag']], group) + body);
  }
  S.register('event-packages', { title: 'Packages & pricing', render: packages });
})();
