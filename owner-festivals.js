/* Festival planner: the Indian festivals and American holidays that move this restaurant's year, from the same list the
   website shows (festivals.js). For each one the owner sees what usually changes, ticks off what to get ready, starts the
   campaign through the assistant, and decides whether the website changes into the festival's colors (off by default:
   the website keeps its house colors; Christmas and New Year get a light snowfall instead).

   Market note: Toast, Square and Owner.com plan around generic US holidays; none of them knows Diwali from Navratri or
   that Eid moves with the moon. This page is where Restaurant OS is meant to be better for an Indian restaurant. */
(() => {
  const S = window.OwnerSuite, F = window.PalaceFestivals, LOOKS = window.WebsiteLooks || {};
  if (!S || !F) return;
  const { esc, icon, action, link, pill, panel, page, empty, ui, store, save } = S;
  const KIND = { india: 'Indian festival', usa: 'American holiday' };
  // Ticked prep items, per festival: { [festivalId]: [index, …] }
  const done = () => store('festivals', () => ({ ticks: {}, confirmed: {} }));
  const ticks = id => done().ticks[id] || [];
  const steps = item => [...item.plan.prep, 'Staffing: ' + item.plan.staff, 'Campaign: ' + item.plan.promo];
  const part = (iso, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(iso + 'T12:00:00Z'));
  const colors = item => { const c = LOOKS[item.look] || {}; return `--fest-deep:${c.deep};--fest-gold:${c.gold};--fest-tint:${c.tint || c.band};--fest-accent:${c.accent}`; };
  const away = item => { const d = F.daysUntil(item.date), last = F.daysUntil(item.end); return d <= 0 && last >= 0 ? 'Happening now' : d === 1 ? 'Tomorrow' : `In ${d} days`; };
  const tone = item => { const d = F.daysUntil(item.date); return d <= 7 ? 'red' : d <= 21 ? 'amber' : 'slate'; };

  function selected(list) {
    const asked = new URLSearchParams(location.search).get('fest');
    const id = ui().fest || asked;
    return list.find(item => item.id === id) || list[0];
  }
  function detail(item) {
    const list = steps(item), ticked = ticks(item.id), d = F.daysUntil(item.date);
    const look = LOOKS[item.look];
    return `<article class="fp-detail" style="${colors(item)}" aria-labelledby="fpTitle">
      <header class="fp-hero">
        <div class="fp-date" aria-hidden="true"><b>${part(item.date, { month: 'short' })}</b><span>${part(item.date, { day: 'numeric' })}</span></div>
        <div><p class="fp-when">${pill(away(item), d <= 7 ? 'red' : 'teal')} ${esc(F.label(item, { weekday: 'short' }))} · ${KIND[item.kind]}</p>
          <h2 id="fpTitle">${esc(item.name)}</h2><p>${esc(item.plan.lift)}</p></div>
      </header>
      ${item.expected || item.check ? `<p class="fp-check">${icon('warning')}<span>${item.expected ? 'Eid follows the moon sighting. Keep the day before and after flexible.' : 'Calendars disagree on this date by a day. Confirm with your temple or community before you advertise it.'}</span>
        ${done().confirmed[item.id] ? pill('Date confirmed', 'green') : action('confirm', 'Mark date confirmed', 'os-small', { 'data-value': item.id })}</p>` : ''}
      <div class="fp-cols">
        <section><h3>Get ready <small>${ticked.length} of ${list.length} done</small></h3>
          <div class="fp-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${ticked.length}" aria-label="Prep done"><i style="width:${Math.round(ticked.length / list.length * 100)}%"></i></div>
          <ul class="fp-steps">${list.map((step, i) => `<li><label><input type="checkbox" data-fp-tick="${esc(item.id)}:${i}"${ticked.includes(i) ? ' checked' : ''}><span>${esc(step)}</span></label></li>`).join('')}</ul></section>
        <section><h3>What guests see</h3>
          <ul class="fp-guest">
            <li>${icon('monitor')}<span><strong>Website calendar</strong><small>“${esc(item.line)}”</small></span></li>
            <li>${icon('spark')}<span><strong>Website colors</strong><small>${F.followsFestivals() ? `${esc(look?.name || item.look)} from ${esc(part(F.shift(item.date, -(item.lead ?? 7)), { month: 'short', day: 'numeric' }))} to ${esc(part(item.end, { month: 'short', day: 'numeric' }))}` : 'Your house colors (festival colors are off)'}</small></span><i class="fp-swatch" aria-hidden="true"></i></li>
            ${item.decor === 'snow' ? `<li>${icon('spark')}<span><strong>Snowfall</strong><small>${F.showsDecor() ? `Gold and silver flakes from ${esc(part(F.shift(item.date, -(item.lead ?? 7)), { month: 'short', day: 'numeric' }))} to ${esc(part(item.end, { month: 'short', day: 'numeric' }))}` : 'Off'}</small></span></li>` : ''}
            <li>${icon('arrow')}<span><strong>Button on the website</strong><small>${esc(item.cta[0])}</small></span></li>
          </ul>
          <div class="fp-actions">${action('campaign', 'Draft the campaign with AI', 'os-primary', { 'data-value': item.id })}
            ${link(F.followsFestivals() ? 'index.html?look=' + encodeURIComponent(item.look) + '#festivals' : 'index.html#festivals', 'Preview the website')}</div></section>
      </div>
    </article>`;
  }
  function timeline(list, chosen) {
    let month = '';
    return `<ol class="fp-list">${list.map(item => {
      const head = part(item.date, { month: 'long', year: 'numeric' }), show = head !== month;
      month = head;
      const t = ticks(item.id).length, all = steps(item).length;
      return `${show ? `<li class="fp-month" aria-hidden="true">${esc(head)}</li>` : ''}<li class="fp-row${item === chosen ? ' on' : ''}" style="${colors(item)}">
        <button type="button" data-suite-action="pick" data-value="${esc(item.id)}" aria-pressed="${item === chosen}">
          <span class="fp-tile"><b>${part(item.date, { month: 'short' })}</b><span>${part(item.date, { day: 'numeric' })}</span></span>
          <span class="fp-name"><strong>${esc(item.name)}</strong><small>${KIND[item.kind]}${item.expected ? ' · expected' : ''}${item.check && !done().confirmed[item.id] ? ' · confirm date' : ''}</small></span>
          <span class="fp-meta">${pill(away(item), tone(item))}<small>${t}/${all} ready</small></span>
        </button></li>`;
    }).join('')}</ol>`;
  }
  function render() {
    const show = ui().tab || '';
    const list = F.upcoming(undefined, show), chosen = selected(list), now = F.current();
    const filter = [['', 'All'], ['india', 'Indian festivals'], ['usa', 'American holidays']];
    const actions = `<label class="fp-follow"><button type="button" class="os-switch" role="switch" aria-checked="${F.followsFestivals()}" data-suite-action="follow"><i></i></button><span><strong>Festival colors on the website</strong><small>${now && F.followsFestivals() ? `Now: ${esc(now.name)} (${esc(LOOKS[now.look]?.name || now.look)})` : 'Off: your house colors stay all year'}</small></span></label>`;
    return page('Festival planner', 'Indian festivals and American holidays for the next 12 months: what to expect, what to get ready, and what guests see.', 'calendar', actions,
      `<div class="fp-bar"><div class="os-tabs suite-tabs" role="group" aria-label="Show">${filter.map(([id, name]) => `<button type="button" data-suite-action="tab" data-value="${id}" aria-pressed="${show === id}">${name}</button>`).join('')}</div>
        <p class="os-subtle">${list.length} coming up · the same dates as your website’s festival calendar</p></div>
      ${chosen ? `<div class="fp-grid">${panel('Coming up', timeline(list, chosen), '', 'fp-side')}${detail(chosen)}</div>` : empty('No festivals coming up.')}`);
  }
  function act(cmd, value) {
    if (cmd === 'tab') { ui().tab = value; ui().fest = ''; S.env().refresh(); return; }
    if (cmd === 'pick') { ui().fest = value; S.env().refresh(); document.querySelector('.fp-detail')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (cmd === 'follow') { F.setFollows(!F.followsFestivals()); save(F.followsFestivals() ? 'The website will wear each festival’s colors in its week.' : 'Festival colors are off. The website keeps your house colors.'); return; }
    if (cmd === 'confirm') { done().confirmed[value] = true; save('Date marked as confirmed.'); return; }
    if (cmd === 'campaign') {
      const item = F.list.find(entry => entry.id === value);
      if (item) window.OwnerAssistant?.open(`Create a ${item.name} campaign: ${item.plan.promo}`);
    }
  }
  function change(control) {
    const tick = control.dataset.fpTick;
    if (!tick) return;
    const [id, index] = [tick.slice(0, tick.lastIndexOf(':')), Number(tick.slice(tick.lastIndexOf(':') + 1))];
    const set = new Set(ticks(id));
    control.checked ? set.add(index) : set.delete(index);
    done().ticks[id] = [...set].sort((a, b) => a - b);
    save(control.checked ? 'Marked as ready.' : 'Marked as not ready.');
  }
  S.register('festivals', { title: 'Festival planner', render, act, change });
})();
