/* Super Admin screens for the Restaurant OS team (blueprint 2.1, 6, 20–23).
   These belong to the people who run the platform, not to a restaurant. They open with ?role=platform.
   Every tenant except Royal India Palace is a clearly marked sample. All data is demo data in local state. */
(() => {
  const S = window.OwnerSuite;
  if (!S) return;
  const { esc, icon, day, uid, amount, field, checkbox, form, action, submit, pill, panel, page, tabs, metrics, list, empty, table, ui, store, save, modal, close, csv, locationUrl, tab, filters, matches, link } = S;
  const env = () => S.env();
  const split = (left, right) => `<div class="suite-split"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const toggle = (cmd, value, on, label) => `<button type="button" class="os-switch" role="switch" aria-checked="${Boolean(on)}" aria-label="${esc(label)}" data-suite-action="${cmd}" data-value="${esc(value)}"><i></i></button>`;
  const meter = (label, used, limit, unit = '') => { const pct = Math.min(100, Math.round(used / limit * 100)); return `<div class="plus-meter${pct >= 90 ? ' hot' : pct >= 75 ? ' warm' : ''}"><span><strong>${esc(label)}</strong><small>${used.toLocaleString()}${unit} of ${limit.toLocaleString()}${unit} · ${pct}%</small></span><i style="--w:${pct}%"></i></div>`; };
  const ago = minutes => minutes < 60 ? minutes + ' min ago' : minutes < 1440 ? Math.round(minutes / 60) + ' h ago' : Math.round(minutes / 1440) + ' days ago';
  const PLANS = [
    { id: 'starter', name: 'Starter', price: 79, includes: 'Website, online ordering, 1 location, 500 AI actions, 1,000 texts' },
    { id: 'growth', name: 'Growth', price: 189, includes: 'Everything in Starter, loyalty, campaigns, 3 locations, 5,000 AI actions, 5,000 texts' },
    { id: 'pro', name: 'Pro', price: 349, includes: 'Everything in Growth, catering & halls, POS sync, 10 locations, 10,000 AI actions' },
    { id: 'enterprise', name: 'Enterprise', price: 0, includes: 'Custom: unlimited locations, dedicated support, agent API, SSO' }
  ];
  const tenantSeed = () => ({ list: [
    { id: 'tn_rip', name: 'Royal India Palace', brands: ['Royal India Palace'], branches: ['Richmond Hill', 'Astoria'], domain: 'royalindiapalace.com', plan: 'pro', status: 'Active', since: '2025-03-14', owner: 'Raj Patel', mrr: 349, ai: 3420, aiLimit: 10000, sms: 2810, smsLimit: 10000, storage: 4.2, storageLimit: 25, pay: 'Paid', access: { on: true, until: Date.now() + 18 * 3600000, why: 'Help with POS menu matching' } },
    { id: 'tn_s1', name: 'Harbor Noodle House (sample)', brands: ['Harbor Noodle House'], branches: ['Downtown'], domain: 'harbornoodle.example', plan: 'starter', status: 'Active', since: '2026-06-02', owner: 'Sample owner', mrr: 79, ai: 470, aiLimit: 500, sms: 640, smsLimit: 1000, storage: .8, storageLimit: 5, pay: 'Paid', access: { on: false } },
    { id: 'tn_s2', name: 'Casa Verde Taqueria (sample)', brands: ['Casa Verde', 'Verde Express'], branches: ['Main St', 'Airport', 'Mall'], domain: 'casaverde.example', plan: 'growth', status: 'Active', since: '2025-11-20', owner: 'Sample owner', mrr: 189, ai: 2100, aiLimit: 5000, sms: 4820, smsLimit: 5000, storage: 3.1, storageLimit: 15, pay: 'Payment failed', access: { on: false } },
    { id: 'tn_s3', name: 'Saffron & Sage (sample)', brands: ['Saffron & Sage'], branches: ['Uptown'], domain: '—', plan: 'growth', status: 'Setting up', since: day(-4), owner: 'Sample owner', mrr: 0, ai: 12, aiLimit: 5000, sms: 0, smsLimit: 5000, storage: .1, storageLimit: 15, pay: 'Trial', access: { on: true, until: Date.now() + 40 * 3600000, why: 'Onboarding help' } },
    { id: 'tn_s4', name: 'Northside Pizza Co. (sample)', brands: ['Northside Pizza'], branches: ['North', 'East'], domain: 'northsidepizza.example', plan: 'starter', status: 'Suspended', since: '2025-08-09', owner: 'Sample owner', mrr: 0, ai: 0, aiLimit: 500, sms: 0, smsLimit: 1000, storage: 1.4, storageLimit: 5, pay: '3 failed payments', access: { on: false } }
  ] });
  const tenants = () => store('platform-tenants', tenantSeed).list;
  const planName = id => PLANS.find(p => p.id === id)?.name || id;
  const tone = s => ({ Active: 'green', 'Setting up': 'blue', Suspended: 'red', Paid: 'green', Trial: 'blue' }[s] || (/fail/i.test(s) ? 'red' : 'slate'));

  /* ------------------------------------------------------------------ Tenants */
  function tenantsPage() {
    const all = tenants(), shown = all.filter(t => matches(t.name, t.domain, t.status) && (!ui().status || t.status === ui().status));
    const t = all.find(x => x.id === ui().selected);
    return page('Restaurants on Restaurant OS', 'Every restaurant account: its brands, locations, domain, plan and status. Open one to manage it.', 'building',
      action('tenant-new', '+ Add a Restaurant', 'os-primary') + action('tenant-export', 'Export CSV'),
      metrics([['Restaurants', String(all.length), 'building', 'blue'], ['Active', String(all.filter(x => x.status === 'Active').length), 'spark', 'green'], ['Setting up', String(all.filter(x => x.status === 'Setting up').length), 'clock', 'purple'], ['Suspended', String(all.filter(x => x.status === 'Suspended').length), 'warning', 'red']]) +
      panel('Restaurants', filters('Search restaurants or domains', [['status', 'All statuses', ['Active', 'Setting up', 'Suspended']]]) +
        table(['Restaurant', 'Brands & locations', 'Domain', 'Plan', 'Status', ''], shown.map(x => ({ id: x.id, cells: [`<strong>${esc(x.name)}</strong><small class="adm-muted"> · since ${esc(x.since)}</small>`, `${x.brands.length} brand${x.brands.length > 1 ? 's' : ''} · ${x.branches.length} location${x.branches.length > 1 ? 's' : ''}`, esc(x.domain), planName(x.plan), pill(x.status, tone(x.status)), action('select', 'Open', 'os-small', { 'data-value': x.id })] })), { limit: 8 })) +
      (t ? panel(t.name, split(
        list([['Owner', t.owner, 'people'], ['Plan', planName(t.plan) + (t.mrr ? ` · ${amount(t.mrr)}/month` : ''), 'coin'], ['Billing', t.pay, 'card'], ['Domain', t.domain, 'link']]) +
          `<div class="suite-actions">${t.status === 'Suspended' ? action('tenant-reactivate', 'Reactivate', 'os-primary', { 'data-value': t.id }) : action('tenant-suspend', 'Suspend', 'os-danger', { 'data-value': t.id })}${action('tenant-plan', 'Change Plan', '', { 'data-value': t.id })}</div>`,
        `<h3 class="adm-sub">Brands</h3>${list(t.brands.map(b => [b, 'Brand', 'star']))}<h3 class="adm-sub">Locations</h3>${list(t.branches.map(b => [b, 'Location', 'pin']))}<div class="suite-actions">${action('tenant-branch', '+ Add Location', 'os-small', { 'data-value': t.id })}${action('tenant-brand', '+ Add Brand', 'os-small', { 'data-value': t.id })}</div>`
      ), action('close-detail', 'Close', 'os-small')) : ''));
  }
  function tenantAct(cmd, value) {
    const t = tenants().find(x => x.id === value);
    if (cmd === 'tenant-new') modal('Add a Restaurant', `<ol class="plus-steps"><li><strong>Restaurant & owner</strong><small>The owner gets an invite to set a password and two-step sign-in.</small></li><li><strong>Plan</strong><small>Starts with a 14-day trial.</small></li><li><strong>First location</strong><small>Address, time zone and hours.</small></li><li><strong>Website address</strong><small>A free address now; their own domain later.</small></li></ol>` +
      form('tenant-new', field('name', 'Restaurant name', '', 'text', { required: true, maxlength: 60 }) + field('owner', 'Owner’s name', '', 'text', { required: true, maxlength: 60 }) + field('email', 'Owner’s email', '', 'email', { required: true }) + field('plan', 'Plan', 'growth', PLANS.map(p => [p.id, p.name])) + field('branch', 'First location', '', 'text', { required: true, maxlength: 40 }) + field('tz', 'Time zone', 'America/New_York', [['America/New_York', 'Eastern'], ['America/Chicago', 'Central'], ['America/Denver', 'Mountain'], ['America/Los_Angeles', 'Pacific']]), submit('Create & Send Invite')));
    if (cmd === 'tenant-export') csv('restaurants', ['Restaurant', 'Brands', 'Locations', 'Domain', 'Plan', 'Status', 'Monthly'], tenants().map(x => [x.name, x.brands.join('; '), x.branches.join('; '), x.domain, planName(x.plan), x.status, x.mrr]));
    if (!t) return;
    if (cmd === 'tenant-suspend') modal('Suspend ' + t.name + '?', `<p>Their website shows “Ordering is paused”, staff can still sign in to see reports and pay the bill, and no data is deleted.</p>${form('tenant-suspend', `<input type="hidden" name="id" value="${t.id}">` + field('why', 'Reason (the owner sees this)', 'Unpaid invoices', 'text', { required: true, maxlength: 120 }), submit('Suspend', 'save', 'os-danger'))}`);
    if (cmd === 'tenant-reactivate') { t.status = 'Active'; t.pay = 'Paid'; t.mrr = PLANS.find(p => p.id === t.plan).price; save(t.name + ' reactivated. Ordering is back on.'); }
    if (cmd === 'tenant-plan') modal('Change plan · ' + t.name, form('tenant-plan', `<input type="hidden" name="id" value="${t.id}">` + field('plan', 'Plan', t.plan, PLANS.map(p => [p.id, `${p.name}${p.price ? ' · $' + p.price + '/month' : ''}`])), submit('Change Plan')));
    if (cmd === 'tenant-branch' || cmd === 'tenant-brand') modal(cmd === 'tenant-branch' ? 'Add a location' : 'Add a brand', form(cmd, `<input type="hidden" name="id" value="${t.id}">` + field('name', 'Name', '', 'text', { required: true, maxlength: 40 }), submit('Add')));
  }
  function tenantSubmit(name, data) {
    const v = Object.fromEntries(data), t = tenants().find(x => x.id === v.id);
    if (name === 'tenant-new') { tenants().push({ id: uid('tn'), name: v.name, brands: [v.name], branches: [v.branch], domain: v.name.toLowerCase().replace(/[^a-z0-9]+/g, '') + '.restaurantos.site', plan: v.plan, status: 'Setting up', since: day(), owner: v.owner, mrr: 0, ai: 0, aiLimit: 5000, sms: 0, smsLimit: 5000, storage: 0, storageLimit: 15, pay: 'Trial', access: { on: false } }); close(); save(`${v.name} created. Invite sent to the owner.`); }
    if (!t) return;
    if (name === 'tenant-suspend') { t.status = 'Suspended'; t.mrr = 0; close(); save(t.name + ' suspended. Nothing was deleted.'); }
    if (name === 'tenant-plan') { t.plan = v.plan; if (t.status === 'Active') t.mrr = PLANS.find(p => p.id === v.plan).price; close(); save(`${t.name} moved to ${planName(v.plan)}.`); }
    if (name === 'tenant-branch') { t.branches.push(v.name); close(); save('Location added.'); }
    if (name === 'tenant-brand') { t.brands.push(v.name); close(); save('Brand added.'); }
  }
  S.register('tenants', { title: 'Restaurants', render: tenantsPage, act: tenantAct, submit: tenantSubmit });

  /* ------------------------------------------------------------------ Plans & billing */
  function plans() {
    const all = tenants(), mrr = all.reduce((n, t) => n + t.mrr, 0), failed = all.filter(t => /fail/i.test(t.pay));
    return page('Plans & Billing', 'What each plan includes, monthly revenue, and restaurants whose payment failed.', 'coin', '',
      metrics([['Monthly revenue', amount(mrr), 'coin', 'green'], ['Paying restaurants', String(all.filter(t => t.mrr > 0).length), 'building', 'blue'], ['On trial', String(all.filter(t => t.pay === 'Trial').length), 'clock', 'purple'], ['Failed payments', String(failed.length), 'warning', failed.length ? 'red' : 'green']]) +
      panel('Plans', `<div class="plus-cards">${PLANS.map(p => `<div class="plus-card"><strong>${esc(p.name)}</strong><b>${p.price ? '$' + p.price + '<small>/month</small>' : 'Custom'}</b><small>${esc(p.includes)}</small><small class="adm-muted">${all.filter(t => t.plan === p.id).length} restaurants</small></div>`).join('')}</div>` +
        `<p class="adm-note good">${icon('spark')} <span>No commission on any plan. Card fees are passed through at cost.</span></p>`) +
      panel('Failed Payments', failed.length ? table(['Restaurant', 'Plan', 'Problem', ''], failed.map(t => ({ id: t.id, cells: [`<strong>${esc(t.name)}</strong>`, planName(t.plan), pill(t.pay, 'red'), action('billing-retry', 'Retry Charge', 'os-small os-primary', { 'data-value': t.id }) + action('billing-remind', 'Email Owner', 'os-small', { 'data-value': t.id })] })), { paginate: false }) : empty('No failed payments.')));
  }
  S.register('plans', { title: 'Plans & Billing', render: plans, act(cmd, value) {
    const t = tenants().find(x => x.id === value); if (!t) return;
    if (cmd === 'billing-retry') { if (t.status === 'Suspended') { env().error('Reactivate the restaurant first.'); return; } t.pay = 'Paid'; save(`Charge succeeded for ${t.name}.`); }
    if (cmd === 'billing-remind') save(`Reminder emailed to ${t.name}’s owner to update their card.`);
  } });

  /* ------------------------------------------------------------------ Usage & cost */
  function usage() {
    const all = tenants().filter(t => t.status !== 'Suspended');
    const cost = t => t.ai * .004 + t.sms * .0079 + t.storage * .023;
    return page('Usage & Cost', 'What each restaurant uses against its plan, and what it costs us to run.', 'report', action('usage-export', 'Export CSV'),
      metrics([['AI actions this month', all.reduce((n, t) => n + t.ai, 0).toLocaleString(), 'spark', 'purple'], ['Texts sent', all.reduce((n, t) => n + t.sms, 0).toLocaleString(), 'send', 'blue'], ['Storage', all.reduce((n, t) => n + t.storage, 0).toFixed(1) + ' GB', 'box', 'slate'], ['Our running cost', amount(all.reduce((n, t) => n + cost(t), 0)), 'coin', 'orange']]) +
      `<div class="plus-usage">${all.map(t => panel(t.name, meter('AI actions', t.ai, t.aiLimit) + meter('Texts', t.sms, t.smsLimit) + meter('Storage', t.storage, t.storageLimit, ' GB') + `<p class="adm-muted">Running cost ${amount(cost(t))} · plan ${planName(t.plan)}</p>` + (t.ai / t.aiLimit >= .9 || t.sms / t.smsLimit >= .9 ? `<div class="suite-actions">${action('usage-warn', 'Tell the Owner', 'os-small', { 'data-value': t.id })}</div>` : ''))).join('')}</div>`);
  }
  S.register('usage', { title: 'Usage & Cost', render: usage, act(cmd, value) {
    if (cmd === 'usage-export') csv('usage', ['Restaurant', 'AI actions', 'AI limit', 'Texts', 'Text limit', 'Storage GB'], tenants().map(t => [t.name, t.ai, t.aiLimit, t.sms, t.smsLimit, t.storage]));
    if (cmd === 'usage-warn') save('Owner told they are close to the plan limit, with an upgrade link.');
  } });

  /* ------------------------------------------------------------------ System health */
  const healthSeed = () => ({
    services: [['Website & ordering', 'Working', '99.98%'], ['Payments', 'Working', '99.99%'], ['Kitchen screens & printers', 'Working', '99.95%'], ['AI assistant', 'Slow', '99.40%'], ['Texts & email', 'Working', '99.97%'], ['Reports', 'Working', '99.90%']],
    queues: [['Orders to kitchen', 0, 'Healthy'], ['Texts waiting', 14, 'Healthy'], ['Emails waiting', 220, 'Busy'], ['Menu syncs', 3, 'Healthy'], ['Failed jobs to retry', 2, 'Check']],
    webhooks: [['Stripe', 'Working', 2], ['Uber Eats', 'Working', 6], ['DoorDash', 'Retrying', 41], ['Toast', 'Working', 11], ['Twilio', 'Working', 3]],
    incidents: [{ id: 'INC-31', title: 'AI assistant replies slow (8–12 s)', status: 'Investigating', since: 35, affects: 'All restaurants' }, { id: 'INC-30', title: 'DoorDash order updates delayed', status: 'Fixed', since: 1440 * 2, affects: '4 restaurants' }]
  });
  function health() {
    const d = store('platform-health', healthSeed), open = d.incidents.filter(i => i.status !== 'Fixed');
    const st = s => ({ Working: 'green', Healthy: 'green', Slow: 'gold', Busy: 'gold', Retrying: 'gold', Check: 'orange', Down: 'red' }[s] || 'slate');
    return page('System Health', 'Is everything working right now? Services, queues, connections to other apps, and incidents.', 'monitor', action('incident-new', '+ Report an Incident', 'os-primary'),
      metrics([['Services working', `${d.services.filter(s => s[1] === 'Working').length} of ${d.services.length}`, 'spark', open.length ? 'gold' : 'green'], ['Open incidents', String(open.length), 'warning', open.length ? 'red' : 'green'], ['Jobs to retry', String(d.queues.find(q => q[0].startsWith('Failed'))[1]), 'clock', 'orange'], ['Uptime (30 days)', '99.96%', 'report', 'blue']]) +
      (open.length ? panel('Open Incidents', table(['Incident', 'Affects', 'Started', 'Status', ''], open.map(i => ({ id: i.id, cells: [`<strong>${esc(i.title)}</strong>`, esc(i.affects), ago(i.since), pill(i.status, 'red'), action('incident-fix', 'Mark Fixed', 'os-small os-primary', { 'data-value': i.id })] })), { paginate: false }) + `<p class="adm-muted">Restaurants see a banner on their dashboard while an incident affecting them is open.</p>`) : '') +
      split(
        panel('Services', table(['Service', 'Now', '30 days'], d.services.map(s => ({ id: s[0], cells: [esc(s[0]), pill(s[1], st(s[1])), esc(s[2])] })), { paginate: false })) +
        panel('Queues', table(['Queue', 'Waiting', 'Status'], d.queues.map(q => ({ id: q[0], cells: [esc(q[0]), String(q[1]), pill(q[2], st(q[2]))] })), { paginate: false }) + action('queue-retry', 'Retry Failed Jobs', 'os-small')),
        panel('Connections to Other Apps', table(['App', 'Messages in', 'Failures (24 h)'], d.webhooks.map(w => ({ id: w[0], cells: [`<strong>${esc(w[0])}</strong>`, pill(w[1], st(w[1])), String(w[2])] })), { paginate: false })) +
        panel('Past Incidents', table(['Incident', 'When', 'Status'], d.incidents.filter(i => i.status === 'Fixed').map(i => ({ id: i.id, cells: [esc(i.title), ago(i.since), pill('Fixed', 'green')] })), { paginate: false }))
      ));
  }
  S.register('health', { title: 'System Health', render: health, act(cmd, value) {
    const d = store('platform-health', healthSeed);
    if (cmd === 'incident-fix') { d.incidents.find(i => i.id === value).status = 'Fixed'; d.services.forEach(s => { if (s[1] !== 'Working') s[1] = 'Working'; }); save('Incident closed. Restaurants no longer see the banner.'); }
    if (cmd === 'queue-retry') { d.queues.find(q => q[0].startsWith('Failed'))[1] = 0; d.queues.find(q => q[0].startsWith('Failed'))[2] = 'Healthy'; save('Failed jobs sent again.'); }
    if (cmd === 'incident-new') modal('Report an Incident', form('incident', field('title', 'What is wrong?', '', 'text', { required: true, maxlength: 100 }) + field('affects', 'Who is affected?', 'All restaurants', 'text', { maxlength: 60 }), submit('Open Incident')));
  }, submit(name, data) { if (name === 'incident') { store('platform-health', healthSeed).incidents.unshift({ id: uid('INC'), title: String(data.get('title')), affects: String(data.get('affects')), status: 'Investigating', since: 0 }); close(); save('Incident opened.'); } } });

  /* ------------------------------------------------------------------ Support access */
  const supportSeed = () => ({ log: [[120, 'Maya (support)', 'Royal India Palace', 'Viewed POS menu matching', 'Granted by Raj Patel'], [2880, 'Jon (support)', 'Saffron & Sage (sample)', 'Imported menu from PDF', 'Granted by owner']] });
  function support() {
    const d = store('platform-support', supportSeed), all = tenants();
    return page('Support Access', 'Support staff can open a restaurant’s dashboard only while its owner has turned on support access. Every visit is recorded.', 'headset', '',
      panel('Restaurants', table(['Restaurant', 'Support access', 'Reason', ''], all.map(t => { const on = t.access?.on && t.access.until > Date.now(); return { id: t.id, cells: [`<strong>${esc(t.name)}</strong>`, on ? pill(`On · ${Math.round((t.access.until - Date.now()) / 3600000)} h left`, 'green') : pill('Off', 'slate'), esc(on ? t.access.why : '—'), on ? action('support-open', 'Open Their Dashboard', 'os-small os-primary', { 'data-value': t.id }) : `<small class="adm-muted">Ask the owner to turn it on in Settings → Security</small>`] }; }), { paginate: false })) +
      panel('Support Visits', table(['When', 'Who', 'Restaurant', 'What they did', 'Access'], d.log.map((r, i) => ({ id: 'sv' + i, cells: [ago(r[0]), esc(r[1]), esc(r[2]), esc(r[3]), esc(r[4])] })), { limit: 8 }) + `<p class="adm-muted">Owners see this same list in their own Settings.</p>`));
  }
  S.register('support', { title: 'Support Access', render: support, act(cmd, value) {
    if (cmd !== 'support-open') return;
    const t = tenants().find(x => x.id === value);
    store('platform-support', supportSeed).log.unshift([0, 'You (support)', t.name, 'Opened the dashboard', 'Granted by ' + t.owner]);
    env().save();
    if (t.id === 'tn_rip') { window.open('owner-dashboard.html?role=owner', '_blank', 'noopener'); env().refresh(); } else save(`Opened ${t.name} in support mode (sample restaurant: no dashboard to show).`);
  } });

  /* ------------------------------------------------------------------ Security & audit */
  function security() {
    const events = [[6, 'Sign-in from a new device', 'Royal India Palace · Alex Rivera', 'Two-step code passed', 'green'], [44, '5 wrong passwords', 'Casa Verde Taqueria (sample)', 'Account locked 15 min', 'orange'], [130, 'API key revoked', 'Royal India Palace', 'Unknown scraper blocked', 'green'], [300, 'Payout bank account changed', 'Harbor Noodle House (sample)', 'Held 48 h, owner emailed', 'gold'], [1500, 'Super admin signed in', 'Restaurant OS team', 'Hardware key', 'green'], [2900, 'Many menu reads from one address', 'Royal India Palace', 'Rate limited', 'orange']];
    const audit = [[3, 'You', 'Opened System Health'], [52, 'Maya (support)', 'Viewed Royal India Palace with owner access'], [400, 'You', 'Changed Casa Verde Taqueria plan to Growth'], [1440, 'Jon (support)', 'Suspended Northside Pizza Co.']];
    return page('Security & Audit', 'Unusual sign-ins, locked accounts, risky changes, and everything the Restaurant OS team did.', 'warning', action('security-export', 'Export Audit Log'),
      metrics([['Security events (7 days)', String(events.length), 'warning', 'orange'], ['Accounts locked', '1', 'people', 'gold'], ['Team members with two-step sign-in', '100%', 'spark', 'green'], ['Restaurants with two-step sign-in', '72%', 'building', 'blue']]) +
      split(panel('Security Events', table(['When', 'What', 'Where', 'Result'], events.map((e, i) => ({ id: 'se' + i, cells: [ago(e[0]), `<strong>${esc(e[1])}</strong>`, esc(e[2]), pill(e[3], e[4])] })), { limit: 8 })),
        panel('Team Audit Log', table(['When', 'Who', 'What'], audit.map((a, i) => ({ id: 'al' + i, cells: [ago(a[0]), esc(a[1]), esc(a[2])] })), { limit: 8 }) + `<p class="adm-muted">This log can’t be edited or deleted, even by a super admin.</p>`)));
  }
  S.register('security', { title: 'Security & Audit', render: security, act(cmd) { if (cmd === 'security-export') save('Audit log export started. It downloads when ready.'); } });

  /* ------------------------------------------------------------------ Feature flags & maintenance */
  const flagSeed = () => ({
    flags: [['agent-api', 'Outside AI agents (API)', 'Enterprise', true], ['qr-pay', 'Pay at the table', 'Growth and up', true], ['voice-order', 'Voice ordering in MenuAssist', 'Beta restaurants', false], ['consumer-app', 'Shared guest app listing', 'All plans', false], ['forecast', 'Forecast & staffing', 'Pro and up', true], ['whatsapp', 'WhatsApp campaigns', 'Growth and up', true]].map(([id, name, who, on]) => ({ id, name, who, on })),
    maintenance: { on: false, message: 'Restaurant OS is being updated. Ordering keeps working; the dashboard is read-only for 10 minutes.', when: day(3) + 'T03:00' }
  });
  function flags() {
    const d = store('platform-flags', flagSeed);
    return page('Features & Maintenance', 'Turn features on for some plans or restaurants first, and plan maintenance windows.', 'gear', '',
      split(panel('Features', `<ul class="adm-toggles">${d.flags.map(f => `<li><span><strong>${esc(f.name)}</strong><small>${esc(f.who)}</small></span>${toggle('flag', f.id, f.on, f.name)}</li>`).join('')}</ul>`),
        panel('Maintenance', `${d.maintenance.on ? `<p class="adm-note">${icon('warning')} <span><strong>Maintenance banner is showing</strong> on every dashboard.</span></p>` : ''}` + form('maintenance', field('when', 'Start', d.maintenance.when, 'datetime-local') + field('message', 'What restaurants see', d.maintenance.message, 'textarea', { maxlength: 200 }) + checkbox('on', 'Show the banner now', d.maintenance.on), submit('Save')))));
  }
  S.register('flags', { title: 'Features & Maintenance', render: flags, act(cmd, value) { if (cmd === 'flag') { const f = store('platform-flags', flagSeed).flags.find(x => x.id === value); f.on = !f.on; save(`${f.name} turned ${f.on ? 'on' : 'off'}.`); } },
    submit(name, data) { if (name === 'maintenance') { Object.assign(store('platform-flags', flagSeed).maintenance, { when: String(data.get('when')), message: String(data.get('message')), on: Boolean(data.get('on')) }); save('Maintenance saved.'); } } });

  /* ------------------------------------------------------------------ Agent registry */
  function registry() {
    const rows = [['City concierge assistant (sample)', 'Hotel concierge service', 'Verified', 'menu, availability, reserve', 3, 1840], ['Travel booking agent (sample)', 'Travel app partner', 'Verified', 'menu, availability, reserve, status', 2, 920], ['Office catering buyer (sample)', 'Corporate purchasing tool', 'Under review', 'menu, quote', 0, 0], ['Unknown scraper', 'Not verified', 'Blocked', '—', 0, 12400]];
    const st = s => s === 'Verified' ? 'green' : s === 'Blocked' ? 'red' : 'gold';
    return page('AI Agent Registry', 'Outside AI agents that may talk to restaurants on Restaurant OS. Restaurants then choose which ones they allow.', 'link', link(locationUrl('agent-access'), 'A restaurant’s view'),
      metrics([['Verified agents', String(rows.filter(r => r[2] === 'Verified').length), 'spark', 'green'], ['Under review', String(rows.filter(r => r[2] === 'Under review').length), 'clock', 'gold'], ['Blocked', String(rows.filter(r => r[2] === 'Blocked').length), 'warning', 'red'], ['Calls (7 days)', rows.reduce((n, r) => n + r[5], 0).toLocaleString(), 'report', 'blue']]) +
      panel('Agents', table(['Agent', 'Run by', 'Can ask for', 'Restaurants allowing', 'Calls (7 days)', 'Status'], rows.map((r, i) => ({ id: 'ag' + i, cells: [`<strong>${esc(r[0])}</strong>`, esc(r[1]), esc(r[3]), String(r[4]), r[5].toLocaleString(), pill(r[2], st(r[2]))] })), { paginate: false }) +
        `<p class="adm-muted">An agent must prove who runs it, accept the rules, and stay within its daily limit. Bookings, orders and payments always go through the restaurant’s own approval and checkout.</p>`));
  }
  S.register('agent-registry', { title: 'AI Agent Registry', render: registry });
})();
