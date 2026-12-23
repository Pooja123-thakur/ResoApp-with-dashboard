/* Offers & festivals on the homepage (#upcoming), the festival greeting in the top strip, the Christmas and New Year
   snowfall, and Santa's sleigh carrying the Christmas offer. Data: festivals.js. Everything wears the website's own published colors (navy, gold, wine and ivory through
   the site's CSS variables): festivals decorate the page, they never change its colors.

   The homepage section: a spotlight on the next festival with a live countdown and today's specials (filled by
   restaurant-home.js into #offersToday, which is moved in here), then a link to the offers page. The offers page
   (restaurant-offers.js) holds #festivalCalendar[data-fest-full]: every festival offer coming up, which guests can
   narrow to one month. Festivals are one list, never grouped by country. */
(() => {
  const F = window.PalaceFestivals;
  let box = document.getElementById('festivalCalendar');
  if (!F) return;
  const full = () => box?.hasAttribute('data-fest-full');
  const ALL = 'final-pages.html?view=offers#festival-offers';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const part = (iso, options) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(iso + 'T12:00:00Z'));
  const key = item => item.id.replace(/-\d{4}$/, '');
  // Website names: the same festival list, worded for guests without saying which country it comes from.
  const NAMES = { 'republic-day': 'Republic Day', 'india-day': 'Independence Day', 'july-4': 'Fourth of July' };
  const nameOf = item => NAMES[key(item)] || item.name;
  // The offer each festival brings to the table (from its line in festivals.js), and a dish to show with it.
  const OFFERS = {
    christmas: ['Family feast & tandoori platters', 'tandoor-table'], 'new-year': ['Late dinner & a midnight toast', 'menu-platters'],
    lohri: ['Saag, makki roti, gajak & rewri', 'combo-paratha-chai'], sankranti: ['Sweet pongal & a festive thali', 'garden-table'],
    'republic-day': ['Tricolor desserts & community lunches', 'chaat-table'], valentines: ['Candlelit dinner for two', 'rewards-dish'],
    'eid-al-fitr': ['Biryani, kebabs & sheer khurma', 'menu-signature'], holi: ['Thandai, gujiya & chaat', 'chaat-table'],
    vaisakhi: ['Chole bhature, lassi & a thali', 'chole-bhature'], 'mothers-day': ['Family brunch & dinner', 'garden-table'],
    'eid-al-adha': ['Goat biryani, nihari & kebabs', 'menu-platters'], 'memorial-day': ['Long-weekend cookout platters', 'tandoor-table'],
    'fathers-day': ['The mixed grill for Dad', 'menu-platters'], 'july-4': ['Cookout party trays', 'combo-samosa-chai'],
    'india-day': ['Tricolor sweets & a festive thali', 'garden-table'], 'raksha-bandhan': ['Mithai boxes & a family thali', 'combo-pani-puri-chai'],
    janmashtami: ['Makhan mishri, panjiri & kheer', 'menu-daypart'], ganesh: ['Modak by the box', 'garden-table'],
    'labor-day': ['Last-cookout party trays', 'tandoor-table'], onam: ['Kerala sadya with payasam', 'garden-table'],
    navratri: ['Vrat menu & garba nights', 'chaat-table'], 'karva-chauth': ['Dinner after moonrise', 'rewards-dish'],
    diwali: ['Thalis, mithai boxes & party halls', 'menu-offers'], 'guru-nanak': ['Langar-style thali & kada prasad', 'combo-chole-lassi'],
    thanksgiving: ['Tandoori turkey & all the sides', 'tandoor-table']
  };
  const offerOf = item => OFFERS[key(item)]?.[0] || item.cta[0];
  const plateOf = item => `resimages/plates/${OFFERS[key(item)]?.[1] || 'tandoor-table'}.webp`;
  const tagOf = item => /reservations/.test(item.cta[1]) ? 'Reserve early' : /banquets/.test(item.cta[1]) ? 'Party halls' : /catering/.test(item.cta[1]) ? 'Order ahead' : 'Festive menu';
  const when = item => {
    const days = F.daysUntil(item.date), last = F.daysUntil(item.end);
    if (days <= 0 && last >= 0) return 'Celebrating now';
    if (days === 1) return 'Tomorrow';
    if (days < 7) return `In ${days} days`;
    if (days < 14) return 'Next week';
    if (days < 60) return `In ${Math.round(days / 7)} weeks`;
    return `In ${Math.round(days / 30)} months`;
  };
  // An all-day event the guest can add to their own calendar.
  const ics = item => {
    const stamp = iso => iso.replace(/-/g, ''), after = F.shift(item.end, 1);
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Royal India Palace//Festivals//EN', 'BEGIN:VEVENT', `UID:${item.id}@royalindiapalace`,
      `DTSTAMP:${stamp(F.today())}T120000Z`, `DTSTART;VALUE=DATE:${stamp(item.date)}`, `DTEND;VALUE=DATE:${stamp(after)}`,
      `SUMMARY:${nameOf(item)} at Royal India Palace`, `DESCRIPTION:${item.line.replace(/[,;]/g, '\\$&')}`, 'LOCATION:118-06 Atlantic Ave\\, South Richmond Hill\\, NY 11419', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text);
  };
  // Midnight at the start of a day in New York, where the restaurant is.
  const nyMidnight = iso => {
    const zone = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).formatToParts(new Date(iso + 'T12:00:00Z')).find(p => p.type === 'timeZoneName')?.value || 'GMT-5';
    return Date.parse(iso + 'T00:00:00Z') - Number(zone.replace('GMT', '') || 0) * 3600000;
  };
  const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.motion !== 'off';
  /* Christmas dress for the spotlight and the sleigh's sign: a pine garland with fairy lights and bows, baubles on
     ribbons, holly, a little snowfall and a snow drift. They decorate the navy card; the website's colors stay. */
  const holly = cls => `<svg class="${cls}" viewBox="0 0 48 30" aria-hidden="true" focusable="false">
      <path d="M24 15C19 11 16 13 13 9C12 13 9 13 6 12C8 15 6 17 3 18C7 19 7 22 6 25C10 23 12 25 14 26C15 22 19 20 24 15Z" fill="#256b45"/>
      <path d="M24 15C29 11 32 13 35 9C36 13 39 13 42 12C40 15 42 17 45 18C41 19 41 22 42 25C38 23 36 25 34 26C33 22 29 20 24 15Z" fill="#1f5a3a"/>
      <path d="M24 15C19 16 13 18 8 21M24 15C29 16 35 18 40 21" fill="none" stroke="#123d27" stroke-width=".9" opacity=".7"/>
      <circle cx="24" cy="13" r="3.4" fill="#c8283c"/><circle cx="20.4" cy="17" r="3.1" fill="#b3203a"/><circle cx="27.6" cy="17" r="3.1" fill="#d23246"/>
      <circle cx="23" cy="12" r="1" fill="#fff" opacity=".7"/><circle cx="19.6" cy="16.1" r=".9" fill="#fff" opacity=".6"/><circle cx="26.8" cy="16.1" r=".9" fill="#fff" opacity=".6"/>
    </svg>`;
  function garland() {
    const bulbs = [], bows = [], hues = ['var(--spark)', '#fff3c4', '#e0435a', 'var(--champagne)'];
    for (let x = 0; x < 1400; x += 200) {
      [.18, .36, .5, .64, .82].forEach((t, i) => {
        const bx = x + 200 * t, by = (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 100 + t * t * 8;
        bulbs.push(`<g class="fo-bulb" style="--d:${((x / 200 + i) % 5) * .4}s"><rect x="${bx - 2}" y="${by + 4}" width="4" height="4" rx="1" fill="#3b3b3b"/><ellipse cx="${bx}" cy="${by + 12}" rx="4.2" ry="5.6" fill="${hues[(x / 200 + i) % 4]}"/></g>`);
      });
      bows.push(`<g transform="translate(${x} 8)"><path d="M0 0C-12-9-17 3-8 5ZM0 0C12-9 17 3 8 5Z" fill="#9b1c31"/><path d="M-1 1-7 16M1 1 7 15" stroke="#9b1c31" stroke-width="3.4" stroke-linecap="round"/><circle r="3" fill="#7a1527"/></g>`);
    }
    const swag = Array.from({ length: 7 }, (_, n) => `M${n * 200} 8Q${n * 200 + 100} 100 ${n * 200 + 200} 8`).join('');
    return `<svg class="fo-garland" viewBox="0 0 1400 90" preserveAspectRatio="xMinYMin slice" aria-hidden="true" focusable="false">
        <path d="${swag}" fill="none" stroke="#173f2b" stroke-width="17" stroke-linecap="round"/>
        <path d="${swag}" fill="none" stroke="#2a6a46" stroke-width="13" stroke-dasharray="1.5 4.5" stroke-linecap="round"/>
        <path d="${swag}" fill="none" stroke="#4b9466" stroke-width="7" stroke-dasharray="1 8" stroke-linecap="round"/>
        ${bulbs.join('')}${bows.join('')}${bows.length ? `<g transform="translate(1400 8)"><path d="M0 0C-12-9-17 3-8 5Z" fill="#9b1c31"/></g>` : ''}
      </svg>`;
  }
  const bauble = (left, drop, size, fill, delay) => `<span class="fo-bauble" style="--l:${left}%;--drop:${drop}px;--b:${size}px;--d:${delay}s">
      <svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><rect x="15" y="0" width="10" height="7" rx="2" fill="var(--champagne)"/><circle cx="20" cy="26" r="19" fill="${fill}"/>
        <path d="M3 24C12 29 28 29 37 24" fill="none" stroke="#fff8ec" stroke-width="1.4" stroke-dasharray="2 3" opacity=".7"/><ellipse cx="13" cy="18" rx="5" ry="7" fill="#fff" opacity=".35" transform="rotate(30 13 18)"/></svg></span>`;
  const xmasDecor = () => `<div class="fo-xmas" aria-hidden="true">
      ${garland()}
      ${bauble(58, 34, 34, 'url(#foBaubleGold)', 0)}${bauble(70, 64, 42, 'url(#foBaubleWine)', .6)}${bauble(84, 26, 30, 'url(#foBaubleGold)', 1.2)}${bauble(94, 52, 26, 'url(#foBaubleWine)', .3)}
      <svg width="0" height="0" style="position:absolute"><defs>
        <radialGradient id="foBaubleGold" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2c8"/><stop offset=".45" stop-color="var(--champagne)"/><stop offset="1" stop-color="#8a6424"/></radialGradient>
        <radialGradient id="foBaubleWine" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8c9c"/><stop offset=".45" stop-color="#b3203a"/><stop offset="1" stop-color="#4a0d1c"/></radialGradient>
      </defs></svg>
      ${holly('fo-holly')}
      ${Array.from({ length: 16 }, (_, i) => `<i class="fo-flake" style="--x:${(i * 61) % 100}%;--s:${3 + (i % 4)}px;--t:${7 + (i % 5) * 1.7}s;--w:-${(i * 1.3) % 9}s"></i>`).join('')}
      <svg class="fo-drift" viewBox="0 0 1400 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 34C90 14 170 40 260 26S430 8 520 28 700 44 790 24 960 6 1060 26 1250 42 1400 22V60H0Z" fill="#fffdf8"/>
        <path d="M0 44C120 30 230 50 350 40S600 30 720 44 960 52 1100 40 1300 34 1400 42V60H0Z" fill="#e7eef7"/>
      </svg>
    </div>`;
  const spark = (x, y, size, delay) => `<i class="fo-spark" style="--x:${x}%;--y:${y}%;--s:${size}px;--d:${delay}s"></i>`;
  const arrow = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
  const calendarIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 13v5M9.5 15.5h5"/></svg>';

  let month = '';
  const months = list => [...new Map(list.map(item => [item.date.slice(0, 7), item])).keys()];
  const monthLabel = (ym, list) => {
    const name = part(ym + '-15', { month: 'short' });
    return months(list).filter(other => other.slice(5) === ym.slice(5)).length > 1 ? `${name} ’${ym.slice(2, 4)}` : name;
  };

  function card(item, index) {
    return `<li class="fo-card" style="--i:${Math.min(index, 6)}">
      <div class="fo-card-top">
        <time class="fo-date" datetime="${item.date}"><b>${part(item.date, { month: 'short' })}</b><span>${part(item.date, { day: 'numeric' })}</span></time>
        <span class="fo-soon">${esc(when(item))}</span>
        <img class="fo-card-plate" src="${plateOf(item)}" alt="" loading="lazy" decoding="async" width="300" height="300">
      </div>
      <div class="fo-card-body">
        <span class="fo-tag">${esc(tagOf(item))}</span>
        <h4>${esc(nameOf(item))}${item.expected ? ' <small>date expected</small>' : ''}</h4>
        <p class="fo-offer">${esc(offerOf(item))}</p>
        <p class="fo-line">${esc(item.line)}</p>
        <div class="fo-card-foot">
          <a class="fo-go" href="${esc(item.cta[1])}" data-rpx-pass><span>${esc(item.cta[0])}</span>${arrow}</a>
          <a class="fo-ics" href="${ics(item)}" download="${esc(item.id)}.ics" aria-label="Add ${esc(nameOf(item))} to my calendar" title="Add to my calendar">${calendarIcon}</a>
        </div>
      </div>
    </li>`;
  }

  function railMarkup(rest) {
    const shown = month ? rest.filter(item => item.date.startsWith(month)) : rest;
    return shown.length ? shown.map(card).join('') : '<li class="fo-none">No festival offers that month yet.</li>';
  }

  let lead = null, rest = [];
  function paint() {
    if (!box) return;
    const now = F.current(), all = F.upcoming();
    lead = now && F.daysUntil(now.end) >= 0 ? now : all[0];
    rest = all.filter(item => item !== lead);
    if (full()) return paintAll(lead && !all.includes(lead) ? [lead, ...all] : all);
    const today = document.getElementById('offersToday');
    today?.remove();
    box.innerHTML = `<header class="fo-head" data-fx>
        <div>
          <p class="fo-kicker"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z"/></svg>Offers &amp; festivals</p>
          <h2 class="display" id="festTitle">Every festival tastes better at the <span class="palace-script">Palace</span></h2>
          <p>Today’s specials, festive menus, sweet boxes and party bookings for every celebration of the year. Save a date and we’ll keep a table ready.</p>
        </div>
      </header>
      <div class="fo-top">
      ${lead ? `<article class="fo-spot${key(lead) === 'christmas' ? ' is-xmas' : ''}" data-fx aria-labelledby="festNext">
        ${key(lead) === 'christmas' ? xmasDecor() : ''}
        <div class="fo-spot-copy">
          <p class="fo-ribbon"><span>${key(lead) === 'christmas' ? 'Christmas offer' : 'Festival offer'}</span></p>
          <p class="fo-when"><span class="fo-pulse" aria-hidden="true"></span>${esc(when(lead))} · ${esc(F.label(lead, { weekday: 'short' }))}</p>
          <h3 id="festNext">${esc(nameOf(lead))}</h3>
          <p class="fo-spot-offer">${esc(offerOf(lead))}</p>
          <p class="fo-spot-line">${esc(lead.line)}</p>
          <div class="fo-count" aria-hidden="true"></div>
          <p class="fo-count-sr rp-sr-only"></p>
          <div class="fo-actions"><a class="btn btn-solid fo-cta" href="${esc(lead.cta[1])}" data-rpx-pass>${esc(lead.cta[0])} ${arrow}</a>
            <a class="fo-ics-link" href="${ics(lead)}" download="${esc(lead.id)}.ics">${calendarIcon}<span>Add to my calendar</span></a></div>
        </div>
        <div class="fo-stage" aria-hidden="true">
          <span class="fo-halo"></span><span class="fo-ring"></span><span class="fo-ring fo-ring-2"></span>
          <img class="fo-plate" src="${plateOf(lead)}" alt="" width="520" height="520" decoding="async">
          ${spark(12, 18, 14, 0)}${spark(86, 12, 10, 1.2)}${spark(92, 70, 16, .6)}${spark(8, 78, 9, 1.8)}${spark(50, 4, 8, 2.4)}${spark(70, 92, 11, .9)}
        </div>
      </article>` : '<p class="fest-empty">New festival offers are on their way.</p>'}
      <div data-fo-today></div>
      </div>
      <div class="fo-next" data-fx>
        ${rest.length ? `<p class="fo-next-list"><span>Coming up</span>${rest.slice(0, 3).map(item => `<b>${esc(nameOf(item))} <small>${esc(part(item.date, { month: 'short', day: 'numeric' }))}</small></b>`).join('')}</p>` : ''}
        <a class="btn btn-solid fo-all" href="${ALL}" data-rpx-pass>View all festival offers ${arrow}</a>
      </div>`;
    const slot = box.querySelector('[data-fo-today]');
    if (today) { today.classList.remove('wrap'); today.dataset.fx = ''; slot.replaceWith(today); } else slot.remove();
    reveal();
    tick();
    arrows();
  }

  /* The offers page: every festival offer coming up, as a grid guests can narrow to one month. */
  function paintAll(list) {
    rest = list;
    const chips = [['', 'All'], ...months(list).slice(0, 12).map(ym => [ym, monthLabel(ym, list)])];
    box.innerHTML = `<header class="fo-head" data-fx>
        <div>
          <p class="fo-kicker"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.6 4.8 2.2 6.4 7 7-4.8.6-6.4 2.2-7 7-.6-4.8-2.2-6.4-7-7 4.8-.6 6.4-2.2 7-7Z"/></svg>Festival offers</p>
          <h2 class="display" id="festAllTitle">Every festival of the year at the <span class="palace-script">Palace</span></h2>
          <p>Festive menus, sweet boxes and party bookings for each celebration. Pick a month, save a date, and we’ll keep a table ready.</p>
        </div>
      </header>
      <div class="fo-more fo-all-list" data-fx>
        <div class="fo-months" role="group" aria-label="Show festival offers for">${chips.map(([id, name]) => `<button type="button" data-fest-month="${id}" aria-pressed="${month === id}">${esc(name)}</button>`).join('')}</div>
        <ol class="fo-rail fo-grid" aria-label="Festival offers coming up">${railMarkup(list)}</ol>
      </div>
      <p class="fest-foot">Some festival dates follow the moon and can move by a day. Planning a party? Call us and we’ll help.</p>`;
    reveal();
  }

  /* The countdown to the spotlight festival, or to the end of it while it's on. It ticks only while the section is on screen. */
  let timer = 0, onScreen = false, last = {};
  function tick() {
    const count = box?.querySelector('.fo-count');
    if (!count || !lead) return;
    const start = nyMidnight(lead.date), stop = nyMidnight(F.shift(lead.end, 1)), now = Date.now();
    const live = now >= start, target = live ? stop : start;
    let left = Math.max(0, Math.floor((target - now) / 1000));
    const units = [['d', 'Days', Math.floor(left / 86400)], ['h', 'Hours', Math.floor(left / 3600) % 24], ['m', 'Minutes', Math.floor(left / 60) % 60], ['s', 'Seconds', left % 60]];
    if (!count.children.length || count.dataset.live !== String(live)) {
      count.dataset.live = String(live);
      count.innerHTML = `<p>${live ? 'Offer ends in' : 'Starts in'}</p>` + units.map(([id, name]) => `<span class="fo-unit"><b data-u="${id}">00</b><small>${name}</small></span>`).join('');
      last = {};
      box.querySelector('.fo-count-sr').textContent = live ? `On now, until ${part(lead.end, { weekday: 'long', month: 'long', day: 'numeric' })}.` : `Starts ${part(lead.date, { weekday: 'long', month: 'long', day: 'numeric' })}.`;
    }
    for (const [id, , value] of units) {
      const text = String(value).padStart(2, '0'), cell = count.querySelector(`[data-u="${id}"]`);
      if (last[id] === text) continue;
      cell.textContent = text;
      if (last[id] !== undefined && motion()) { cell.classList.remove('flip'); void cell.offsetWidth; cell.classList.add('flip'); }
      last[id] = text;
    }
    clearTimeout(timer);
    if (onScreen) timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  }

  /* Sections slide up as they come into view, cards one after another. */
  let seen;
  function reveal() {
    const parts = box.querySelectorAll('[data-fx]');
    if (!motion() || !('IntersectionObserver' in window)) { parts.forEach(el => el.classList.add('fx-in')); return; }
    seen?.disconnect();
    seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('fx-in');
      seen.unobserve(entry.target);
    }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    parts.forEach(el => seen.observe(el));
  }
  function arrows() {
    const rail = box?.querySelector('.fo-rail');
    if (!rail || !box.querySelector('[data-fest-step]')) return;
    const at = rail.scrollLeft, max = rail.scrollWidth - rail.clientWidth - 2;
    box.querySelector('[data-fest-step="-1"]').disabled = at <= 2;
    box.querySelector('[data-fest-step="1"]').disabled = at >= max;
    rail.classList.toggle('fo-at-start', at <= 2);
    rail.classList.toggle('fo-at-end', at >= max);
  }

  /* The homepage paints at load; the offers page calls mount() once it has drawn its #festivalCalendar. */
  function mount(host) {
    if (!host || host.dataset.festMounted) return;
    box = host;
    box.dataset.festMounted = '1';
    month = '';
    paint();
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) tick(); else clearTimeout(timer); }).observe(box);
    box.addEventListener('scroll', event => { if (event.target.matches?.('.fo-rail')) arrows(); }, true);
    box.addEventListener('click', event => {
      const step = event.target.closest('[data-fest-step]');
      if (step) {
        const rail = box.querySelector('.fo-rail'), width = rail.querySelector('.fo-card')?.getBoundingClientRect().width || 300;
        rail.scrollBy({ left: Number(step.dataset.festStep) * (width + 18) * Math.max(1, Math.floor(rail.clientWidth / (width + 18))), behavior: motion() ? 'smooth' : 'auto' });
        return;
      }
      const pick = event.target.closest('[data-fest-month]');
      if (!pick) return;
      month = pick.dataset.festMonth;
      box.querySelectorAll('[data-fest-month]').forEach(button => button.setAttribute('aria-pressed', String(button === pick)));
      const rail = box.querySelector('.fo-rail');
      rail.innerHTML = railMarkup(rest);
      rail.scrollLeft = 0;
      arrows();
      if (full()) reveal();
    });
  }
  addEventListener('resize', arrows, { passive: true });
  window.PalaceFestivalOffers = { mount };
  mount(box);

  /* The greeting in the top strip, in the festival's week. */
  function greet() {
    const now = F.current(), strip = document.querySelector('#hdr .hdr-l');
    if (!now || !strip || strip.querySelector('.hdr-fest')) return Boolean(strip);
    const link = document.createElement('a');
    link.className = 'hdr-fest';
    link.href = document.getElementById('upcoming') ? '#upcoming' : 'index.html#upcoming';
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

  /* Christmas: Santa's sleigh flies in above the bottom bar carrying the Christmas offer, holds still (on the right on a
     wide screen, in the middle on a phone) long enough to be read and tapped (and while a pointer or keyboard focus is on it), then flies on. It comes twice a visit at most, in
     the three weeks up to Christmas, and stays away for guests who turn motion off, while the menu book or the chat is
     open. The art is the animated sleigh in resimages/festive/christmas-sleigh.webp: Santa, his reindeer and the
     Christmas offer sign in one picture, with the white cut away so the page shows through. */
  function sleigh() {
    const xmas = [F.current(), ...F.upcoming()].find(item => item && key(item) === 'christmas' && F.daysUntil(item.end) >= 0 && F.daysUntil(item.date) <= 21);
    if (!xmas || !motion() || document.querySelector('.sleigh')) return;
    const ride = document.createElement('aside');
    ride.className = 'sleigh';
    ride.setAttribute('aria-label', `${nameOf(xmas)} offer`);
    const label = `${nameOf(xmas)} offer: ${offerOf(xmas)}. ${xmas.cta[0]}`;
    ride.innerHTML = `<div class="sleigh-fly">
        <a class="sleigh-ride" href="${esc(xmas.cta[1])}" aria-label="${esc(label)}" data-rpx-pass>
          <img src="resimages/festive/christmas-sleigh.webp?v=2" alt="" width="616" height="247" decoding="async">
        </a>
      </div>`;
    document.body.append(ride);
    // Fly just above the bottom bar and the menu button that rises out of it.
    const place = () => {
      // On a phone the sleigh holds in the middle, so it also rises above the Join the Palace card when that is open.
      const below = '.restaurant-connect, #menuTab' + (matchMedia('(max-width: 700px)').matches ? ', .join.is-on' : '');
      const tops = [...document.querySelectorAll(below)].map(el => el.getBoundingClientRect()).filter(box => box.height && box.top > innerHeight / 2).map(box => box.top);
      ride.style.setProperty('--sleigh-lift', Math.max(14, innerHeight - Math.min(innerHeight, ...tops) + 12) + 'px');
    };
    let passes = 0, watch = 0;
    const fly = () => {
      if (!ride.isConnected) return;
      place();
      clearInterval(watch);
      watch = setInterval(place, 700);
      ride.classList.remove('is-flying');
      void ride.offsetWidth;
      ride.classList.add('is-flying');
      passes += 1;
    };
    ride.addEventListener('animationend', event => {
      if (!event.target.classList.contains('sleigh-fly')) return;
      ride.classList.remove('is-flying');
      clearInterval(watch);
      if (passes < 2) setTimeout(fly, 45000);
    });
    addEventListener('resize', place, { passive: true });
    setTimeout(fly, new URLSearchParams(location.search).has('sleigh') ? 300 : 2600);
  }
  const decorate = () => { snow(); sleigh(); };
  if (document.body) decorate(); else document.addEventListener('DOMContentLoaded', decorate, { once: true });
})();
