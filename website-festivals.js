/* The homepage festival calendar (#festivals), the festival greeting in the top strip, and the Christmas and New Year
   snowfall. Data: festivals.js. The website keeps its own house colors; only each festival card wears its festival's
   color set (website-looks.js), so the calendar reads like the year: saffron for Diwali, bougainvillea for Holi. */
(() => {
  const F = window.PalaceFestivals, LOOKS = window.WebsiteLooks || {};
  const box = document.getElementById('festivalCalendar');
  if (!F) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const KIND = { india: 'Indian festival', usa: 'American holiday' };
  const part = (iso, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(iso + 'T12:00:00Z'));
  const colors = item => { const c = LOOKS[item.look] || LOOKS.navy || {}; return `--fest-deep:${c.deep};--fest-accent:${c.accent};--fest-gold:${c.gold};--fest-tint:${c.tint || c.band};--fest-cta:${c.cta}`; };
  const when = item => {
    const days = F.daysUntil(item.date), last = F.daysUntil(item.end);
    if (days <= 0 && last >= 0) return 'Happening now';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `In ${days} days`;
    if (days < 14) return 'Next week';
    return `In ${Math.round(days / 7)} weeks`;
  };
  // An all-day event the guest can add to their own calendar.
  const ics = item => {
    const stamp = iso => iso.replace(/-/g, ''), after = F.shift(item.end, 1);
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Royal India Palace//Festivals//EN', 'BEGIN:VEVENT', `UID:${item.id}@royalindiapalace`,
      `DTSTAMP:${stamp(F.today())}T120000Z`, `DTSTART;VALUE=DATE:${stamp(item.date)}`, `DTEND;VALUE=DATE:${stamp(after)}`,
      `SUMMARY:${item.name} at Royal India Palace`, `DESCRIPTION:${item.line.replace(/[,;]/g, '\\$&')}`, 'LOCATION:118-06 Atlantic Ave\\, South Richmond Hill\\, NY 11419', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text);
  };
  const tile = item => `<time class="fest-date" datetime="${item.date}"><b>${part(item.date, { month: 'short' })}</b><span>${part(item.date, { day: 'numeric' })}</span><small>${part(item.date, { weekday: 'short' })}</small></time>`;

  let show = '', whole = false;
  function paint() {
    if (!box) return;
    const all = F.upcoming(), list = F.upcoming(undefined, show), now = F.current();
    const lead = (now && (!show || now.kind === show) ? now : list[0]);
    const others = list.filter(item => item !== lead), rest = others.slice(0, whole ? others.length : 6);
    const filter = [['', 'All'], ['india', 'Indian festivals'], ['usa', 'American holidays']];
    box.innerHTML = `<header class="fest-head">
        <div><p class="fest-kicker">Festival calendar</p><h2 class="display" id="festTitle">Celebrate with the Palace</h2>
          <p>Indian festivals and American holidays, with festival menus, sweets and party bookings. Add any of them to your own calendar.</p></div>
        <div class="fest-filter" role="group" aria-label="Show festivals">${filter.map(([id, name]) => `<button type="button" data-fest-show="${id}" aria-pressed="${show === id}">${name}</button>`).join('')}</div>
      </header>
      ${lead ? `<div class="fest-body">
        <article class="fest-next" style="${colors(lead)}" aria-labelledby="festNext">
          <div class="fest-next-date" aria-hidden="true"><b>${part(lead.date, { month: 'short' })}</b><span>${part(lead.date, { day: 'numeric' })}</span></div>
          <p class="fest-when"><span>${when(lead)}</span> ${esc(F.label(lead, { weekday: 'short' }))}</p>
          <h3 id="festNext">${esc(lead.name)}</h3>
          <p class="fest-tag-line">${KIND[lead.kind]}</p>
          <p>${esc(lead.line)}</p>
          <div class="fest-actions"><a class="btn btn-solid" href="${esc(lead.cta[1])}" data-rpx-pass>${esc(lead.cta[0])}</a>
            <a class="fest-ics" href="${ics(lead)}" download="${esc(lead.id)}.ics">Add to my calendar</a></div>
        </article>
        <ol class="fest-list" aria-label="Coming up">${rest.map(item => `<li style="${colors(item)}">${tile(item)}
          <div class="fest-copy"><h3>${esc(item.name)}${item.expected ? ' <small>expected</small>' : ''}</h3><p><span class="fest-tag fest-${item.kind}">${KIND[item.kind]}</span>${item.end !== item.date ? ` <span class="fest-span">${esc(F.label(item))}</span>` : ''}</p><p class="fest-line">${esc(item.line)}</p></div>
          <a class="fest-go" href="${esc(item.cta[1])}" data-rpx-pass aria-label="${esc(item.cta[0])}: ${esc(item.name)}"><span>${esc(item.cta[0])}</span><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a></li>`).join('')}</ol>
        ${others.length > 6 ? `<button type="button" class="fest-more" data-fest-whole aria-expanded="${whole}">${whole ? 'Show fewer' : `Show the whole year · ${others.length - 6} more`}</button>` : ''}
      </div>` : '<p class="fest-empty">New festival dates are on their way.</p>'}
      <p class="fest-foot">Festivals that follow the moon can move by a day. ${all.some(item => item.expected) ? 'Eid dates are expected and are confirmed by the moon sighting. ' : ''}Call us to plan a party ahead.</p>`;
  }
  if (box) {
    paint();
    box.addEventListener('click', event => {
      if (event.target.closest('[data-fest-whole]')) { whole = !whole; paint(); box.querySelector('[data-fest-whole]')?.focus(); return; }
      const pick = event.target.closest('[data-fest-show]');
      if (!pick) return;
      show = pick.dataset.festShow;
      paint();
      box.querySelector(`[data-fest-show="${show}"]`)?.focus();
    });
  }

  /* The greeting in the top strip, in the festival's week. */
  function greet() {
    const now = F.current(), strip = document.querySelector('#hdr .hdr-l');
    if (!now || !strip || strip.querySelector('.hdr-fest')) return Boolean(strip);
    const link = document.createElement('a');
    link.className = 'hdr-fest';
    link.href = document.getElementById('festivals') ? '#festivals' : 'index.html#festivals';
    link.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Z"/></svg><span>${esc(now.greet)}</span>`;
    strip.append(link);
    return true;
  }
  if (!greet()) {
    const watch = new MutationObserver(() => { if (greet()) watch.disconnect(); });
    watch.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => watch.disconnect(), 8000);
  }

  /* Snowfall over Christmas and New Year: a few slow gold and silver flakes that never cover a control (no pointer
     events), stop for guests who turn motion off, and step aside while the menu book or the chat is open. */
  function snow() {
    if (F.decorFor() !== 'snow' || document.querySelector('.fest-snow') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const count = matchMedia('(max-width: 700px)').matches ? 12 : 24, layer = document.createElement('div');
    const rand = (min, max) => min + Math.random() * (max - min);
    layer.className = 'fest-snow';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = Array.from({ length: count }, (_, i) => {
      const crystal = i % 3 !== 2, size = crystal ? rand(13, 22) : rand(4, 7), fall = rand(16, 30);
      return `<i style="--x:${rand(0, 100).toFixed(1)}vw;--size:${size.toFixed(1)}px;--fall:${fall.toFixed(1)}s;--wait:-${rand(0, fall).toFixed(1)}s;--sway:${rand(14, 42).toFixed(0)}px;--swing:${rand(4, 7).toFixed(1)}s;--glow:${rand(.5, .85).toFixed(2)}" class="${crystal ? 'fest-flake' : 'fest-dot'}${i % 2 ? ' fest-silver' : ''}"><b></b></i>`;
    }).join('');
    document.body.append(layer);
  }
  if (document.body) snow(); else document.addEventListener('DOMContentLoaded', snow, { once: true });
})();
