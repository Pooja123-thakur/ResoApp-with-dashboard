/* My Palace: the guest's own dashboard, at restaurant.html?view=account (&tab=profile, events, rewards, gift-cards, orders).
   Reached from the account menu after signing in (website-guest.js). It wears the website's colours (website-looks.js).
   SAMPLE DATA: the sample account's orders, rewards and gift cards below are made up for the preview. A new account starts empty.
   Edits (profile, addresses, cards added, a reward saved for the next order, orders claimed from checkout) are kept on this
   device by PalaceGuest.save. &claim=RH-1234 counts a checkout order toward rewards (order-flow.js links here from its thank-you page).
   Events (catering, banquets, ballroom, décor) come from PalaceEvents, the record the restaurant's dashboard works from: the guest
   follows each request, reads the team's replies, accepts a quote and writes back. The rewards and gift-card totals are shared
   with the dashboard too (palace-guest-summary), so the team sees them at the counter. */
(() => {
  const R = window.Restaurant, G = window.PalaceGuest;
  if (!R || !G) return;
  const data = R.data, rewards = data.rewards || { name: 'Palace Rewards', spend: 10000, back: 1000 };
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const cents = minor => R.money(minor);
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#${name.startsWith('gd-') ? name : 'i-' + name}"/></svg>`;
  const day = (iso, options = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('en-US', options);
  const today = () => { const now = new Date(); return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'); };
  const months = (iso, n) => { const at = new Date(iso + 'T12:00:00'); at.setMonth(at.getMonth() + n); return at.toISOString().slice(0, 10); };
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const TABS = [['dashboard', 'Overview', 'dashboard'], ['events', 'Events', 'nav-my-events'], ['rewards', 'Rewards', 'nav-rewards'], ['gift-cards', 'Gift Cards', 'nav-gift-cards'], ['orders', 'Orders', 'bag'], ['profile', 'Profile', 'user']];
  // The Explore Menu book's sections (palace.js), with their plates
  const BOOK = [['signature', 'Signature Dishes'], ['regular', 'Regular Menu'], ['offers', 'Combos & Offers'], ['platters', 'Platters'], ['daypart', 'Sunrise to Supper'], ['kids', 'Kids Menu'], ['bar', 'Bar Menu']];
  const designs = data.giftCards?.designs || [{ id: 'table', name: 'The dining room', image: 'resimages/rip/tables-mural.webp' }];
  const design = id => designs.find(item => item.id === id) || designs[0];
  const PENDING = 'palace-guest-claim';

  // A few glyphs the site's sprite doesn't have
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="gd-repeat" viewBox="0 0 24 24"><path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3"/></symbol>
    <symbol id="gd-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></symbol>
    <symbol id="gd-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></symbol>
    <symbol id="gd-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="gd-out" viewBox="0 0 24 24"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h10"/></symbol>
    <symbol id="gd-spark" viewBox="0 0 24 24"><path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7zM19 16c.3 1.8 1 2.6 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.2 2.5-1 2.8-2.8z"/></symbol>
    <symbol id="gd-gift" viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7zm0 0c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7z"/></symbol>
  </svg>`);

  /* ---------- the account's details: seeded for the sample account ---------- */
  const dishes = () => new Map(R.menuFor().map(dish => [dish.id, dish]));
  function seed(guest) {
    if (!guest.sample) return { rewards: { counted: 0, ready: [], used: [], activity: [] }, cards: [], sent: [], orders: [], favorites: [], addresses: [], prefs: { spice: 'Medium', diet: [] } };
    return {
      rewards: {
        counted: 7600, // spent toward the next reward: $48 carried over when the Dec 6 order unlocked a reward, plus Dec 18's $28
        ready: [{ id: 'rw-1206', amount: rewards.back, unlocked: '2026-12-06', expires: '2027-03-06' }],
        used: [{ amount: rewards.back, date: '2026-10-12', order: 'RIP-22710' }],
        activity: [['2026-12-18', 'Order RIP-24817 counted', 'Pickup', 2800], ['2026-12-06', `${money(rewards.back)} reward unlocked`, 'Ready to use', null],
          ['2026-12-06', 'Order RIP-24533 counted', 'Delivery', 6000], ['2026-11-22', 'Order RIP-23990 counted', 'Pickup', 4800],
          ['2026-10-12', `${money(rewards.back)} reward used`, 'Order RIP-22710', -rewards.back]]
      },
      cards: [
        { id: 'gc-4821', design: 'table', number: '6044221099374821', amount: 5000, balance: 3240, from: 'Anita', note: 'Dinner’s on me', added: '2026-11-02' },
        { id: 'gc-7730', design: 'hall', number: '6044221055127730', amount: 10000, balance: 10000, from: 'Rahul & Meera', note: 'Merry Christmas!', added: '2026-12-21' }
      ],
      sent: [{ to: 'Kavya Rao', amount: 7500, design: 'spread', date: '2026-11-30', status: 'Delivered by email' }],
      orders: [
        { id: 'RIP-24817', placed: '2026-12-18T19:42', method: 'Pickup', status: 'Completed', lines: [['butter-chicken', 1], ['garlic-naan', 2], ['vegetable-samosa-2', 1], ['mango-lassi', 2]] },
        { id: 'RIP-24533', placed: '2026-12-06T20:05', method: 'Delivery', status: 'Completed', lines: [['tandoori-chicken', 1], ['samosa-chaat', 1], ['pani-puri', 1], ['chicken-tikka-masala', 1], ['butter-naan', 3], ['gulab-jamun-2', 2]] },
        { id: 'RIP-23990', placed: '2026-11-22T13:15', method: 'Pickup', status: 'Completed', lines: [['mixed-grill', 1], ['punjabi-chole-bhature', 1], ['aloo-tikki', 1], ['masala-chai', 2]] }
      ],
      favorites: ['butter-chicken', 'tandoori-chicken', 'pani-puri', 'mango-lassi'],
      addresses: [{ label: 'Home', line: '104-18 Lefferts Blvd, Apt 3B, Richmond Hill, NY 11419', note: 'Ring the bell twice' },
        { label: 'Work', line: '90-15 Queens Blvd, Elmhurst, NY 11373', note: 'Leave with the front desk' }],
      prefs: { spice: 'Medium', diet: ['Vegetarian options'], birthday: '03-14' }
    };
  }
  // Orders claimed from checkout add to what's counted. Each full spend unlocks a reward on the day it was reached.
  function withClaims(base, claims, applied) {
    const r = { ...base, ready: [...base.ready], activity: [...(base.activity || [])] };
    let counted = r.counted;
    for (const claim of claims) {
      counted += claim.amount;
      r.activity.unshift([claim.date, `Order ${claim.order} counted`, claim.method || 'Online order', claim.amount]);
      for (let n = 1; counted >= rewards.spend; n++) {
        counted -= rewards.spend;
        r.ready.push({ id: `rw-${claim.order}-${n}`, amount: rewards.back, unlocked: claim.date, expires: months(claim.date, 3) });
        r.activity.unshift([claim.date, `${money(rewards.back)} reward unlocked`, 'Ready to use', null]);
      }
    }
    r.counted = counted;
    r.ready = r.ready.map(item => ({ ...item, applied: applied.includes(item.id) }));
    return r;
  }
  function rawAccount() {
    const guest = G.current(), kept = G.read(), base = seed(guest);
    const own = Object.fromEntries(Object.entries(kept).filter(([key]) => key in base && key !== 'rewards'));
    return { guest: { ...guest, ...(kept.profile || {}) }, ...base, ...own, claims: kept.claims || [], rewards: withClaims(base.rewards, kept.claims || [], kept.applied || []) };
  }
  // What the restaurant's counter used (dashboard → Counter redemption): a reward redeemed, money taken off a gift card.
  const memberKey = guest => String(guest.email || guest.phone || guest.firstName || '').toLowerCase();
  function counterUse(acct) {
    let kept; try { kept = JSON.parse(localStorage.getItem('palace-counter-use') || '{}'); } catch { kept = {}; }
    const key = memberKey(acct.guest), mine = ([, line]) => line.member === key;
    const rewardsUsed = Object.entries(kept.rewards || {}).filter(mine);
    if (!rewardsUsed.length && !Object.values(kept.cards || {}).some(lines => lines.some(line => line.member === key))) return acct;
    const usedIds = new Set(rewardsUsed.map(([id]) => id));
    const r = { ...acct.rewards, ready: acct.rewards.ready.filter(item => !usedIds.has(item.id)),
      used: [...acct.rewards.used, ...rewardsUsed.map(([, line]) => ({ amount: line.amount, date: line.date, order: 'At the counter' }))],
      activity: [...rewardsUsed.map(([, line]) => [line.date, `${money(line.amount)} reward used`, 'At the counter', -line.amount]), ...(acct.rewards.activity || [])] };
    const cards = acct.cards.map(card => { const spent = (kept.cards?.[card.id] || []).filter(line => line.member === key).reduce((sum, line) => sum + line.amount, 0); return spent ? { ...card, balance: Math.max(0, card.balance - spent) } : card; });
    return { ...acct, rewards: r, cards };
  }
  const account = () => counterUse(rawAccount());
  const save = changes => { const kept = G.read(); G.save({ ...kept, ...changes }); };

  // An order's lines priced from today's menu; a checkout order placed on this device keeps its own.
  function priced(order) {
    const menu = dishes();
    const lines = order.lines.flatMap(line => {
      if (!Array.isArray(line)) return [{ dish: menu.get(line.dishId), name: line.name, quantity: line.quantity, unit: line.unit, image: line.image }];
      const dish = menu.get(line[0]);
      return dish && dish.price != null ? [{ dish, name: dish.name, quantity: line[1], unit: dish.price }] : [];
    });
    return { ...order, lines, count: lines.reduce((sum, line) => sum + line.quantity, 0), total: order.total ?? lines.reduce((sum, line) => sum + line.unit * line.quantity, 0) };
  }
  // Checkout orders placed in this browser (order-flow.js), newest first. The kitchen's own sample orders carry no cost and stay out.
  function checkoutOrders() {
    try { return (JSON.parse(localStorage.getItem('palace-order-layout') || '{}').orders || []).filter(order => order.cost && order.lines?.some(line => line.dishId)); } catch { return []; }
  }
  // Every order placed through checkout on this device, the sample bag's too: what a claim may count
  function placedOrders() {
    try { return (JSON.parse(localStorage.getItem('palace-order-layout') || '{}').orders || []).filter(order => order.cost); } catch { return []; }
  }
  const METHOD = { pickup: 'Pickup', delivery: 'Delivery', curbside: 'Curbside', dinein: 'Dine-in' };
  const deviceOrders = () => checkoutOrders().map(order => ({ id: order.id, placed: new Date(order.createdAt).toISOString(), method: order.table ? 'Dine-in' : METHOD[order.method] || 'Order',
    status: ['collected', 'delivered', 'completed'].includes(order.status) ? 'Completed' : 'In progress', lines: order.lines, total: order.cost.total, here: true }));
  const allOrders = acct => [...deviceOrders(), ...acct.orders].map(priced).filter(order => order.lines.length);
  // What an order counts toward rewards: the food, after any promo; not tax, fees or tip
  const counts = order => Math.max(0, (order.cost.subtotal || 0) - (order.cost.discount || 0));

  /* Count a checkout order toward this account's rewards. Returns the note to show. */
  function claim(id) {
    const order = placedOrders().find(item => item.id === id);
    if (!order) return `!We couldn’t find order ${id} on this device.`;
    const kept = G.read(), claims = kept.claims || [];
    if (claims.some(item => item.order === id)) return `Order ${id} is already counted in your rewards.`;
    const amount = counts(order);
    save({ claims: [...claims, { order: id, amount, date: today(), method: order.table ? 'Dine-in' : METHOD[order.method] || 'Online order' }] });
    return `Order ${id} counted: +${cents(amount)} toward your next ${money(rewards.back)}.`;
  }

  /* ---------- pieces ---------- */
  const thumb = (src, alt = '') => `<img src="${e(src)}" alt="${e(alt)}" loading="lazy" decoding="async" width="96" height="96">`;
  const dishImage = dish => dish ? 'resimages/' + (dish.samplePhoto || dish.image) + '.webp' : 'resimages/plates/plate.webp';
  const lineImage = line => line.dish ? dishImage(line.dish) : line.image ? (line.image.startsWith('resimages') ? line.image : 'resimages/' + line.image + '.webp') : 'resimages/plates/plate.webp';
  const balance = acct => acct.cards.reduce((sum, card) => sum + card.balance, 0);
  const memberNo = guest => { let hash = 7; for (const char of (guest.email || guest.firstName || '')) hash = (hash * 31 + char.charCodeAt(0)) % 100000; return (guest.since || '').replace(/-/g, '').slice(2, 6) + ' ' + String(hash).padStart(5, '0'); };

  // The Palace Pass: the member card, with a ring for the spend toward the next reward
  function pass(acct, { big = false } = {}) {
    const ready = acct.rewards.ready, counted = acct.rewards.counted, share = Math.min(1, counted / rewards.spend);
    const worth = ready.reduce((sum, item) => sum + item.amount, 0), saved = ready.some(item => item.applied);
    return `<article class="gd-pass${big ? ' is-big' : ''}" aria-labelledby="gdPassTitle">
      <div class="gd-pass-top"><img class="brand-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt=""><span id="gdPassTitle">${e(rewards.name)}</span></div>
      <div class="gd-pass-mid">
        <div class="gd-ring" role="img" aria-label="${cents(counted)} of ${money(rewards.spend)} toward your next ${money(rewards.back)} reward">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="is-on" cx="60" cy="60" r="52" pathLength="100" style="stroke-dasharray:${(share * 100).toFixed(1)} 100"/></svg>
          <p><b>${money(counted)}</b><small>of ${money(rewards.spend)}</small></p>
        </div>
        <div class="gd-pass-text">
          <p class="gd-pass-ready">${ready.length ? `<b>${ready.length}</b> ${ready.length === 1 ? 'reward' : 'rewards'} ready` : 'Your first reward is on its way'}</p>
          <p class="gd-pass-worth">${ready.length ? `${money(worth)} off ${saved ? '· saved for your next order' : 'your next meal'}` : `${money(rewards.back)} back on every ${money(rewards.spend)}`}</p>
          <p class="gd-pass-next">${cents(rewards.spend - counted)} more to your next ${money(rewards.back)}</p>
          ${big ? '' : `<a class="gd-btn gd-gold gd-small" href="${G.page('rewards')}" data-gd-tab="rewards">View rewards</a>`}
        </div>
      </div>
      <p class="gd-pass-name"><b>${e([acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '))}</b><span>Member no. ${e(memberNo(acct.guest))}</span></p>
    </article>`;
  }
  function giftCard(card, { full = false } = {}) {
    const look = design(card.design), used = 1 - card.balance / card.amount;
    return `<article class="gd-card${full ? ' is-full' : ''}" aria-label="${e(money(card.amount))} gift card ending ${e(card.number.slice(-4))}, ${e(cents(card.balance))} left">
      <div class="gd-card-face"><img src="${e(look.image)}" alt="" loading="lazy" decoding="async">
        <img class="brand-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="">
        <span class="gd-card-amt">${cents(card.balance)}</span>
        <span class="gd-card-num">•••• ${e(card.number.slice(-4))}</span></div>
      ${full ? `<div class="gd-card-text"><p class="gd-card-bal"><b>${cents(card.balance)}</b> left of ${money(card.amount)}</p>
        <div class="gd-meter" aria-hidden="true"><i style="--p:${1 - used}"></i></div>
        <p class="gd-muted">${card.from ? 'From ' + e(card.from) + ' · ' : ''}added ${day(card.added)}</p>
        ${card.note ? `<p class="gd-card-note">“${e(card.note)}”</p>` : ''}
        <p class="gd-card-full" hidden>Card number <b>${e(card.number.replace(/(\d{4})(?=\d)/g, '$1 '))}</b></p>
        <div class="gd-row"><button type="button" class="gd-btn gd-small" data-gd-show-card aria-expanded="false">Show card number</button></div>
      </div>` : ''}
    </article>`;
  }
  const empty = (title, text, action = '') => `<div class="gd-empty"><p class="gd-empty-title">${title}</p><p>${text}</p>${action}</div>`;
  const section = (id, title, glyph, body, side = '') => `<section class="gd-sec" aria-labelledby="${id}"><header class="gd-sec-head"><h2 id="${id}">${icon(glyph)}${title}</h2>${side}</header>${body}</section>`;
  function orderCard(order) {
    const names = order.lines.map(line => `${line.quantity} × ${e(line.name)}`);
    return `<article class="gd-order">
      <div class="gd-order-pics" aria-hidden="true">${order.lines.slice(0, 3).map(line => thumb(lineImage(line))).join('')}${order.lines.length > 3 ? `<span>+${order.lines.length - 3}</span>` : ''}</div>
      <div class="gd-order-text"><p class="gd-order-top"><b>${day(order.placed, { weekday: 'short', month: 'short', day: 'numeric' })}</b> · ${e(order.method)} · <span class="gd-badge${order.status === 'Completed' ? '' : ' is-live'}">${e(order.status)}</span></p>
        <p class="gd-order-items">${names.join(' · ')}</p>
        <p class="gd-muted">${e(order.id)} · ${order.count} ${order.count === 1 ? 'item' : 'items'} · ${cents(order.total)}${order.here ? ' · placed on this device' : ''}</p></div>
      <div class="gd-order-do">${order.status === 'Completed' ? '' : `<a class="gd-btn gd-small" href="order-flow.html?view=track" data-rpx-pass>Track</a>`}
        <button type="button" class="gd-btn gd-small gd-solid" data-gd-reorder="${e(order.id)}">${icon('gd-repeat')}Reorder</button></div>
    </article>`;
  }

  /* ---------- the tabs ---------- */
  function overview(acct) {
    const orders = allOrders(acct), last = orders[0], total = balance(acct);
    const live = orders.find(order => order.status !== 'Completed');
    const actions = [
      last ? `<button type="button" data-gd-reorder="${e(last.id)}">${icon('gd-repeat')}<span>Order again</span></button>` : '',
      `<button type="button" data-open-menu aria-haspopup="dialog">${icon('nav-menu')}<span>Explore menu</span></button>`,
      `<a href="order-flow.html?view=track" data-rpx-pass>${icon('clock')}<span>Track order</span></a>`,
      `<a href="${route('reservations')}" data-rpx-pass>${icon('nav-reservations')}<span>Book a table</span></a>`,
      `<a href="${G.page('gift-cards')}" data-gd-tab="gift-cards">${icon('gd-gift')}<span>Gift cards</span></a>`,
      `<a href="${G.page('events')}" data-gd-tab="events">${icon('nav-my-events')}<span>My events</span></a>`
    ].join('');
    const events = myEvents(acct).filter(row => EV().open(row)), quote = events.find(row => row.status === 'Quote sent');
    const next = quote || events.filter(row => row.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0];
    const eventLine = next ? `<a class="gd-live is-event" href="${G.page('events')}" data-gd-tab="events">${icon('nav-my-events')}<span><b>${quote ? 'Your quote for ' + e(quote.title) + ' is ready' : e(next.title)}</b>
        ${quote ? cents(quote.total) + ' · accept it to hold your date' : e(evWhen(next)) + ' · ' + e(EV().GUEST[next.status])}</span><span class="gd-live-go">${quote ? 'Review' : 'View'} ${icon('arrow')}</span></a>` : '';
    const again = last ? `<section class="gd-again" aria-labelledby="gdAgainTitle">
        <div class="gd-fan" aria-hidden="true">${last.lines.slice(0, 4).map((line, i) => `<img src="${e(lineImage(line))}" alt="" style="--i:${i}" loading="lazy" decoding="async">`).join('')}</div>
        <div class="gd-again-text"><p class="gd-eyebrow">Order again</p>
          <h2 id="gdAgainTitle">${e(day(last.placed, { weekday: 'long' }))}’s ${e(last.method.toLowerCase())}</h2>
          <p class="gd-muted">${day(last.placed)} · ${last.count} items · ${cents(last.total)}</p>
          <p class="gd-again-items">${last.lines.map(line => `${line.quantity} × ${e(line.name)}`).join(' · ')}</p>
          <div class="gd-row"><button type="button" class="gd-btn gd-solid" data-gd-reorder="${e(last.id)}">${icon('gd-repeat')}Reorder in one tap</button>
            <a class="gd-btn" href="${G.page('orders')}" data-gd-tab="orders">All orders</a></div></div>
      </section>`
      : `<section class="gd-again is-empty" aria-labelledby="gdAgainTitle"><div class="gd-again-text"><p class="gd-eyebrow">Your orders</p><h2 id="gdAgainTitle">Nothing ordered yet</h2>
          <p class="gd-muted">Your orders will be here to track and reorder in a tap.</p>
          <div class="gd-row"><button type="button" class="gd-btn gd-solid" data-open-menu aria-haspopup="dialog">Explore the menu</button></div></div></section>`;
    const wallet = `<section class="gd-walletbox" aria-labelledby="gdWalletTitle">
        <p class="gd-eyebrow">Gift cards</p><h2 id="gdWalletTitle">${cents(total)}</h2>
        <p class="gd-muted">${acct.cards.length ? `${acct.cards.length} ${acct.cards.length === 1 ? 'card' : 'cards'} to spend at the Palace` : 'No cards yet'}</p>
        ${acct.cards.length ? `<div class="gd-deck">${acct.cards.slice(0, 3).map(card => giftCard(card)).join('')}</div>` : '<div class="gd-deck is-empty" aria-hidden="true"><span>' + icon('gd-gift') + '</span></div>'}
        <div class="gd-row"><a class="gd-btn gd-small" href="${G.page('gift-cards')}" data-gd-tab="gift-cards">${acct.cards.length ? 'Manage cards' : 'Add a card'}</a><a class="gd-btn gd-small" href="${route('gift-cards')}" data-rpx-pass>Send a gift card</a></div>
      </section>`;
    return `${eventLine}${live ? `<a class="gd-live" href="order-flow.html?view=track" data-rpx-pass><span class="gd-pulse" aria-hidden="true"></span><span><b>Order ${e(live.id)} is in progress</b> ${e(live.method)} · ${cents(live.total)}</span><span class="gd-live-go">Track ${icon('arrow')}</span></a>` : ''}
      <nav class="gd-actions" aria-label="Quick actions">${actions}</nav>
      <div class="gd-duo">${again}${wallet}</div>
      ${section('gdStartTitle', 'Start a new order', 'gd-spark', `<form class="gd-find" role="search" aria-label="Search the menu"><label class="sr-only" for="gdFind">Search dishes</label>${icon('search')}<input id="gdFind" name="q" placeholder="Search dishes, e.g. paneer, biryani, lassi" autocomplete="off"><button class="gd-btn gd-solid gd-small" type="submit">Search</button></form>
        <ul class="gd-plates" aria-label="Menus">${BOOK.map(([id, name]) => `<li><button type="button" data-open-menu data-cat="${id}" aria-haspopup="dialog">
          <span class="gd-plate-img"><img src="resimages/plates/menu-${id}.webp" alt="" width="960" height="960" loading="lazy" decoding="async"></span><span>${e(name)}</span></button></li>`).join('')}</ul>`,
        '<button type="button" class="gd-btn gd-small" data-open-menu aria-haspopup="dialog">Full menu</button>')}
      ${orders.length > 1 ? section('gdRecentTitle', 'Recent orders', 'bag', orders.slice(0, 2).map(orderCard).join(''), `<a class="gd-btn gd-small" href="${G.page('orders')}" data-gd-tab="orders">All orders</a>`) : ''}`;
  }

  function rewardsTab(acct) {
    const ready = acct.rewards.ready;
    const tickets = ready.length ? ready.map(item => `<article class="gd-ticket${item.applied ? ' is-saved' : ''}">
        <p class="gd-ticket-amt">${money(item.amount)}<small>off</small></p>
        <div><p><b>${money(item.amount)} off any order</b></p><p class="gd-muted">Unlocked ${day(item.unlocked)} · use by ${day(item.expires)}</p>
          ${item.applied ? `<p class="gd-ok" role="status">${icon('check')} Saved for your next order. Give your number when you pay and it comes off.</p>` : ''}</div>
        <button type="button" class="gd-btn gd-small${item.applied ? '' : ' gd-solid'}" data-gd-apply="${e(item.id)}">${item.applied ? 'Undo' : 'Use on my next order'}</button></article>`).join('')
      : empty('No rewards ready yet', `Every ${money(rewards.spend)} you spend brings ${money(rewards.back)} back. You’re ${cents(rewards.spend - acct.rewards.counted)} away.`);
    const activity = acct.rewards.activity || [];
    const saved = acct.rewards.used.reduce((sum, item) => sum + item.amount, 0);
    return `<div class="gd-hero">${pass(acct, { big: true })}
        <div class="gd-stats">
          <p><b>${cents(saved)}</b><span>saved with ${e(rewards.name)}</span></p>
          <p><b>${ready.length}</b><span>${ready.length === 1 ? 'reward' : 'rewards'} ready</span></p>
          <p><b>${day(acct.guest.since, { month: 'short', year: 'numeric' })}</b><span>member since</span></p>
        </div></div>
      ${section('gdReadyTitle', 'Ready to use', 'nav-rewards', `<div class="gd-tickets">${tickets}</div>`)}
      ${section('gdActTitle', 'Activity', 'clock', activity.length ? `<ul class="gd-activity">${activity.map(([date, what, about, amount]) => `<li><span class="gd-act-day">${day(date, { month: 'short', day: 'numeric' })}</span>
          <span><b>${e(what)}</b><small>${e(about)}</small></span><span class="gd-act-amt${amount < 0 ? ' is-out' : ''}">${amount == null ? icon('nav-rewards') : (amount < 0 ? '−' : '+') + cents(Math.abs(amount))}</span></li>`).join('')}</ul>`
        : empty('Nothing yet', 'Orders you place while signed in count toward your next reward.'))}
      ${section('gdHowTitle', 'How it works', 'gd-spark', `<ol class="gd-steps"><li><b>Order or dine in</b><span>Sign in online, or give your number when you pay.</span></li>
        <li><b>Every ${money(rewards.spend)} counts</b><span>What you spend on food adds up here, order after order.</span></li>
        <li><b>Take ${money(rewards.back)} off</b><span>Each reward comes off a later meal. Use it within 3 months.</span></li></ol>`)}`;
  }

  function giftCardsTab(acct, message = '') {
    const total = balance(acct);
    return `<div class="gd-hero is-gifts"><div class="gd-total"><p class="gd-eyebrow">Gift card balance</p><p class="gd-total-amt">${cents(total)}</p>
        <p class="gd-muted">${acct.cards.length} ${acct.cards.length === 1 ? 'card' : 'cards'} · use ${acct.cards.length === 1 ? 'it' : 'them'} for dine-in, pickup or delivery</p>
        <div class="gd-row"><a class="gd-btn gd-solid" href="${route('gift-cards')}" data-rpx-pass>Send a gift card</a><a class="gd-btn" href="#gdAddCard" data-gd-focus="gdAddCard">Add a card</a></div></div>
        <form class="gd-add" id="gdAddCard" novalidate aria-labelledby="gdAddTitle">
          <h2 id="gdAddTitle">Add a gift card</h2><p class="gd-muted">Enter the number and PIN printed on the back of the card or in the email.</p>
          <label>Card number<input name="number" inputmode="numeric" autocomplete="off" placeholder="6044 2210 0000 0000" maxlength="23" required></label>
          <label>PIN<input name="pin" inputmode="numeric" autocomplete="off" placeholder="4 digits" maxlength="4" required></label>
          <p class="gd-error" role="alert">${message.startsWith('!') ? e(message.slice(1)) : ''}</p>
          ${message && !message.startsWith('!') ? `<p class="gd-ok" role="status">${icon('check')} ${e(message)}</p>` : ''}
          <button class="gd-btn gd-solid" type="submit">Add card</button>
          <p class="gd-fine">Preview: any 16-digit number and 4-digit PIN adds a sample ${money(2500)} card.</p></form></div>
      ${section('gdCardsTitle', 'Your cards', 'gd-gift', acct.cards.length ? `<div class="gd-cards">${acct.cards.map(card => giftCard(card, { full: true })).join('')}</div>` : empty('No cards yet', 'Cards you add show up here with their balance.'))}
      ${section('gdSentTitle', 'Cards you’ve sent', 'gd-heart', acct.sent.length ? `<ul class="gd-activity">${acct.sent.map(item => `<li><span class="gd-act-day">${day(item.date, { month: 'short', day: 'numeric' })}</span>
          <span><b>${money(item.amount)} to ${e(item.to)}</b><small>${e(design(item.design).name)} · ${e(item.status)}</small></span><span class="gd-act-amt">${money(item.amount)}</span></li>`).join('')}</ul>`
        : empty('Nothing sent yet', 'Give someone a night at the Palace.', `<a class="gd-btn" href="${route('gift-cards')}" data-rpx-pass>Send a gift card</a>`))}`;
  }

  function ordersTab(acct) {
    const orders = allOrders(acct), menu = dishes();
    const favorites = acct.favorites.map(id => menu.get(id)).filter(dish => dish?.price != null);
    return `${section('gdFavTitle', 'Your favourites', 'gd-heart', favorites.length ? `<div class="gd-favs">${favorites.map(dish => `<article class="gd-fav">${thumb(dishImage(dish))}
        <p><b>${e(dish.name)}</b><span>${money(dish.price)}</span></p><button type="button" class="gd-btn gd-small" data-gd-add="${e(dish.id)}" aria-label="Add ${e(dish.name)} to your order">${icon('gd-plus')}Add</button></article>`).join('')}</div>`
        : empty('No favourites yet', 'Dishes you order often will be here.'))}
      ${section('gdHistTitle', 'Order history', 'clock', orders.length ? orders.map(orderCard).join('')
        : empty('No orders yet', 'When you order pickup or delivery, it shows up here to track and reorder.', '<button type="button" class="gd-btn gd-solid" data-open-menu aria-haspopup="dialog">Explore the menu</button>'))}`;
  }

  /* ---------- events: what the guest asked for or booked, as the restaurant's team works on it ---------- */
  const EV = () => window.PalaceEvents || { open: () => false, forGuest: () => [], GUEST: {}, STEPS: [], SERVICES: {}, TEAM: {}, step: () => -1, slotName: () => null, hallName: () => '' };
  const myEvents = acct => EV().forGuest({ email: acct.guest.email, phone: acct.guest.phone });
  const evWhen = row => [row.date ? day(row.date, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Date to be agreed',
    row.slot ? EV().slotName(row.slot)?.label : row.time ? new Date('2000-01-01T' + row.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''].filter(Boolean).join(' · ');
  const evDeposit = row => row.deposit || Math.round(row.total * (row.hall ? .2 : .5));
  const initials = name => String(name).split(/\s+/).slice(0, 2).map(part => part[0] || '').join('');
  const EP = () => window.PalaceEventPlan;
  let signing = ''; // the event whose agreement is open
  // Accepting a quote: read the agreement, tick, type your name, pay the deposit
  function agreement(row, lead) {
    const terms = EP().TERMS(row), plan = EP().schedule({ ...row, paid: 0 }), acct = account();
    return `<form class="gd-ev-sign" data-gd-sign="${e(row.id)}" aria-labelledby="sign-${e(row.id)}">
      <h4 id="sign-${e(row.id)}">Your agreement with Royal India Palace</h4>
      <ol class="gd-ev-terms">${terms.map(([title, words]) => `<li><b>${e(title)}</b> ${e(words)}</li>`).join('')}</ol>
      <ul class="gd-ev-sched">${plan.map(item => `<li><span>${e(item.label)}<small>${item.id === 'deposit' ? 'Today' : 'Due ' + e(day(item.due, { month: 'short', day: 'numeric' }))}</small></span><b>${cents(item.amount)}</b></li>`).join('')}</ul>
      <label class="gd-check"><input type="checkbox" name="agree" required> I have read and agree to these terms.</label>
      <label class="gd-field">Type your full name to sign<input name="name" autocomplete="name" maxlength="80" required value="${e([acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '))}"></label>
      <div class="gd-row"><button class="gd-btn gd-solid" type="submit">Sign and pay ${cents(evDeposit(row))}</button><button type="button" class="gd-btn" data-gd-sign-cancel>Not yet</button></div>
      <p class="gd-fine">Preview: no card is charged. A question first? Write to ${e(lead.name.split(' ')[0])} below.</p></form>`;
  }
  // After the deposit: what is paid and due, the next payment, and the final guest count
  function booked(row) {
    if (!EP() || !row.total || !['Deposit paid', 'Confirmed'].includes(row.status)) return '';
    const plan = EP().schedule(row), next = EP().nextDue(row), c = EP().countInfo(row), terms = EP().signed(row.id);
    const sched = `<div class="gd-ev-box"><h4>Payments</h4><ul class="gd-ev-sched">${plan.map(item => `<li class="is-${item.state}"><span>${e(item.label)}<small>${item.state === 'paid' ? 'Paid' : (item.state === 'late' ? 'Overdue since ' : 'Due ') + e(day(item.due, { month: 'short', day: 'numeric' }))}</small></span><b>${cents(item.amount)}</b></li>`).join('')}</ul>
      ${next ? `<button type="button" class="gd-btn gd-small gd-solid" data-gd-pay="${e(row.id)}">Pay ${cents(next.owed)} now</button>` : `<p class="gd-ok-line">${icon('check')} Paid in full. Thank you.</p>`}
      <details class="gd-ev-agree"><summary>${terms ? 'Agreement signed ' + e(day(terms.at.slice(0, 10), { month: 'short', day: 'numeric' })) + ' by ' + e(terms.name) : 'Your agreement'}</summary><ol class="gd-ev-terms">${EP().TERMS(row).map(([title, words]) => `<li><b>${e(title)}</b> ${e(words)}</li>`).join('')}</ol></details></div>`;
    const count = !c.due ? '' : c.open ? `<form class="gd-ev-box gd-ev-count" data-gd-count="${e(row.id)}"><h4>Final guest count</h4>
        <p class="gd-muted">${c.final != null ? `Confirmed: <b>${c.final}</b>. You can still change it` : 'Please confirm it'} until <b>${e(day(c.due, { weekday: 'short', month: 'short', day: 'numeric' }))}</b>.</p>
        <div class="gd-row"><label class="sr-only" for="cnt-${e(row.id)}">Final guest count</label><input id="cnt-${e(row.id)}" name="guests" type="number" min="1" max="${c.cap || 2000}" required value="${c.final ?? row.guests}" inputmode="numeric" data-per="${c.perGuest && row.guests ? Math.round(row.total / row.guests) : 0}"><button class="gd-btn gd-small gd-solid" type="submit">${c.final != null ? 'Update count' : 'Confirm count'}</button></div>
        <p class="gd-fine" data-gd-newtotal>${c.perGuest ? 'Food is priced per guest: ' + cents(Math.round(row.total / Math.max(1, row.guests))) + ' each.' : 'Your price stays the same.'}${c.cap ? ' The hall holds ' + c.cap + '.' : ''}</p></form>`
      : `<div class="gd-ev-box"><h4>Final guest count</h4><p class="gd-muted">${c.final != null ? `<b>${c.final}</b> guests, locked ${e(day(c.due, { month: 'short', day: 'numeric' }))}.` : `It was due ${e(day(c.due, { month: 'short', day: 'numeric' }))}; we planned for <b>${row.guests}</b>.`} To change it, call ${e(R.branch?.phoneLabel || '(718) 846-1800')}.</p></div>`;
    return `<div class="gd-ev-after">${sched}${count}${guestList(row)}</div>`;
  }
  // The host's guest list for a hall event: names, family or group, meal; the team seats them and the host sees where
  function guestList(row) {
    const Seat = window.PalaceSeating;
    if (!Seat || !row.hall) return '';
    const plan = Seat.get(row), sum = Seat.summary(row);
    const seatedAt = plan.tables.filter(t => Seat.seated(plan, t.id).length);
    return `<form class="gd-ev-box gd-ev-guests" data-gd-guests="${e(row.id)}"><h4>Guest list and seating</h4>
      <p class="gd-muted">${sum.guests ? `<b>${sum.guests}</b> on your list${sum.guests !== row.guests ? ` (your count is ${row.guests})` : ''}${Object.keys(sum.meals).length ? ' · ' + Object.entries(sum.meals).map(([m, n]) => e(m) + ' ' + n).join(' · ') : ''}. ${sum.seated ? `${sum.seated} seated by our team.` : 'Our team seats everyone and you’ll see the tables here.'}` : 'Add your guests and we’ll plan the seating with you.'}</p>
      <label class="gd-field gd-wide">One guest per line: name, family or group, meal (chicken, lamb, veg, vegan, jain, kids), any allergy<textarea name="list" rows="5" maxlength="40000" placeholder="Aarav Sharma, Sharma family, chicken&#10;Diya Sharma, Sharma family, veg, nut allergy">${e(Seat.listText(plan))}</textarea></label>
      <div class="gd-row"><button class="gd-btn gd-small gd-solid" type="submit">Save guest list</button></div>
      ${seatedAt.length ? `<details class="gd-ev-agree"><summary>See who sits where (${seatedAt.length} tables)</summary><div class="gd-ev-plan-svg">${Seat.svg(row)}</div><ul class="gd-ev-tables">${seatedAt.map(t => `<li><b>${t.shape === 'head' ? 'Head table' : 'Table ' + e(t.n)}</b> ${Seat.seated(plan, t.id).map(g => e(g.name)).join(', ')}</li>`).join('')}</ul></details>` : ''}</form>`;
  }
  function eventCard(row, { past = false, first = false } = {}) {
    const E = EV(), service = E.SERVICES[row.service] || { name: 'Event' }, lead = E.TEAM[row.lead] || { name: 'Our events team', job: '' };
    const at = E.step(row), notes = row.updates.filter(note => note.guest !== false), balanceDue = Math.max(0, row.total - row.paid);
    const where = row.hall ? E.hallName(row.hall) : row.fulfil === 'delivery' ? 'Delivered to you' : row.fulfil === 'pickup' ? 'Pickup at the Palace' : '';
    const quote = row.status === 'Quote sent' && row.total ? `<div class="gd-ev-quote"><p><b>Your quote is ready: ${cents(row.total)}</b>
        ${row.valid ? `<span>Valid until ${day(row.valid, { month: 'long', day: 'numeric' })}.</span>` : ''} Pay ${cents(evDeposit(row))} now to hold your date; the rest is due before the event.</p>
        ${row.valid && row.valid < today() ? `<p class="gd-error">This quote has expired. Ask ${e(lead.name.split(' ')[0])} below for a fresh one.</p>`
          : signing === row.id && EP() ? agreement(row, lead) : `<button type="button" class="gd-btn gd-solid" data-gd-accept="${e(row.id)}">${EP() ? 'Review and accept' : 'Accept & pay ' + cents(evDeposit(row))}</button>`}
        ${signing === row.id && EP() ? '' : `<p class="gd-fine">Preview: no card is charged. A question first? Write to ${e(lead.name.split(' ')[0])} below.</p>`}</div>` : '';
    return `<article class="gd-ev${past ? ' is-past' : ''}" id="ev-${e(row.id)}" aria-labelledby="ev-${e(row.id)}-t">
      <header class="gd-ev-head"><span class="gd-ev-kind">${e(service.name)}</span><span class="gd-badge${E.open(row) ? ' is-live' : ''}">${e(E.GUEST[row.status] || row.status)}</span><small>${e(row.id)}</small></header>
      <h3 id="ev-${e(row.id)}-t">${e(row.title)}</h3>
      <p class="gd-muted">${[evWhen(row), row.guests ? row.guests + ' guests' : '', where, row.package].filter(Boolean).map(e).join(' · ')}</p>
      ${row.status === 'Cancelled' ? '' : `<ol class="gd-ev-track" aria-label="Progress: ${e(E.GUEST[row.status] || row.status)}">${E.STEPS.map((step, i) => `<li class="${i < at ? 'is-done' : i === at ? 'is-now' : ''}"${i === at ? ' aria-current="step"' : ''}><i></i><span>${e(step)}</span></li>`).join('')}</ol>`}
      <div class="gd-ev-grid">
        <p class="gd-ev-who"><span class="gd-ev-av" aria-hidden="true">${e(initials(lead.name))}</span><span><small>Your coordinator</small><b>${e(lead.name)}</b><em>${e(lead.job)}</em></span></p>
        ${row.total ? `<dl class="gd-ev-money"><div><dt>Total</dt><dd>${cents(row.total)}</dd></div><div><dt>Paid</dt><dd>${cents(row.paid)}</dd></div><div><dt>${balanceDue ? 'Balance' : 'Paid in full'}</dt><dd>${balanceDue ? cents(balanceDue) : icon('check')}</dd></div></dl>`
          : `<p class="gd-muted gd-ev-wait">${E.open(row) ? 'Your quote is on its way, usually within one business day.' : ''}</p>`}
      </div>
      ${quote}
      ${booked(row)}
      ${row.details?.length ? `<ul class="gd-ev-details">${row.details.map(([label, value]) => `<li><span>${e(label)}</span><b>${e(value)}</b></li>`).join('')}</ul>` : ''}
      <details class="gd-ev-msgs"${first && notes.length && notes.at(-1).from === 'team' ? ' open' : ''}><summary>${icon('gd-bell')}Messages${notes.length ? ' (' + notes.length + ')' : ''}</summary>
        ${notes.length ? `<ul>${notes.map(note => `<li class="${note.from === 'guest' ? 'is-me' : ''}"><p><b>${note.from === 'guest' ? 'You' : e(note.by)}</b><small>${e(day(String(note.at).slice(0, 10), { month: 'short', day: 'numeric' }))}</small></p><p>${e(note.text)}</p></li>`).join('')}</ul>` : '<p class="gd-muted">No messages yet.</p>'}
        ${row.status === 'Cancelled' || row.status === 'Completed' ? '' : `<form class="gd-ev-reply" data-gd-ev="${e(row.id)}"><label class="sr-only" for="evMsg-${e(row.id)}">Message to ${e(lead.name)}</label>
          <textarea id="evMsg-${e(row.id)}" name="text" rows="2" maxlength="600" required placeholder="Write to ${e(lead.name.split(' ')[0])}: a question, a change, a new guest count…"></textarea><button class="gd-btn gd-small gd-solid" type="submit">Send</button></form>`}
      </details>
      ${['New request', 'Quote sent'].includes(row.status) ? `<div class="gd-row"><button type="button" class="gd-btn gd-small" data-gd-withdraw="${e(row.id)}">Withdraw request</button></div>`
        : row.website && E.open(row) ? `<div class="gd-row"><a class="gd-btn gd-small" href="${route('my-events')}&booking=${encodeURIComponent(row.id)}" data-rpx-pass>Booking details</a></div>` : ''}
    </article>`;
  }
  function eventsTab(acct) {
    const E = EV(), rows = myEvents(acct), live = rows.filter(row => E.open(row)).sort((a, b) => (a.date || '9').localeCompare(b.date || '9')), done = rows.filter(row => !E.open(row));
    const plan = [['catering', 'catering', 'Catering'], ['banquet', 'banquets', 'Banquets'], ['ballroom', 'ballroom', 'Ballroom'], ['decor', 'decor', 'Décor']].map(([id, view, name]) => {
      const service = E.SERVICES[id], lead = E.TEAM[service?.lead];
      return `<li><a href="${route(view)}" data-rpx-pass><b>${name}</b><span>${e(service?.line || '')}</span>${lead ? `<small>With ${e(lead.name)}, ${e(lead.job.toLowerCase())}</small>` : ''}</a></li>`;
    }).join('');
    return `${section('gdEvTitle', 'Your events', 'nav-my-events', live.length ? `<div class="gd-evs">${live.map((row, i) => eventCard(row, { first: i === 0 })).join('')}</div>`
        : empty('No events yet', 'Ask for catering, a banquet, a hall or décor and you can follow it here: the quote, the deposit and every message from our team.', `<a class="gd-btn gd-solid" href="${route('celebrate')}" data-rpx-pass>Plan a celebration</a>`),
        live.length ? `<a class="gd-btn gd-small" href="${route('celebrate')}" data-rpx-pass>Plan another</a>` : '')}
      ${section('gdEvPlanTitle', 'Plan something new', 'gd-spark', `<ul class="gd-ev-plan">${plan}</ul>`)}
      ${done.length ? section('gdEvPastTitle', 'Past and cancelled', 'clock', `<div class="gd-evs">${done.map(row => eventCard(row, { past: true })).join('')}</div>`) : ''}`;
  }

  function profileTab(acct, message = '') {
    const g = acct.guest, prefs = acct.prefs || {}, [month = '', date = ''] = (prefs.birthday || '').split('-');
    const field = (label, name, value, extra = '') => `<label>${label}<input name="${name}" value="${e(value || '')}" ${extra}></label>`;
    const DIETS = ['Vegetarian options', 'Vegan options', 'Halal', 'No beef', 'Nut allergy', 'Gluten-free options'];
    return `<form class="gd-profile" id="gdProfile" novalidate>
      ${message ? `<p class="gd-ok" role="status">${icon('check')} ${e(message)}</p>` : ''}
      ${section('gdMeTitle', 'Your details', 'user', `<div class="gd-fields">
        ${field('First name', 'firstName', g.firstName, 'autocomplete="given-name" required maxlength="40"')}
        ${field('Last name', 'lastName', g.lastName, 'autocomplete="family-name" maxlength="40"')}
        ${field('Email', 'email', g.email, 'type="email" autocomplete="email" maxlength="80"')}
        ${field('Mobile number', 'phone', g.phone, 'type="tel" autocomplete="tel" maxlength="20"')}
        <fieldset class="gd-bday"><legend>Birthday <small>(for a treat on your day)</small></legend>
          <select name="month" aria-label="Birthday month"><option value="">Month</option>${Array.from({ length: 12 }, (_, i) => `<option value="${String(i + 1).padStart(2, '0')}"${Number(month) === i + 1 ? ' selected' : ''}>${new Date(2026, i, 1).toLocaleDateString('en-US', { month: 'long' })}</option>`).join('')}</select>
          <select name="date" aria-label="Birthday day"><option value="">Day</option>${Array.from({ length: 31 }, (_, i) => `<option${Number(date) === i + 1 ? ' selected' : ''}>${String(i + 1).padStart(2, '0')}</option>`).join('')}</select></fieldset>
        </div>`)}
      ${section('gdPrefTitle', 'Food preferences', 'chili', `<div class="gd-fields is-one"><fieldset class="gd-chips"><legend>How hot do you like it?</legend>${['Mild', 'Medium', 'Hot', 'Extra hot'].map(level => `<label><input type="radio" name="spice" value="${level}"${prefs.spice === level ? ' checked' : ''}><span>${level}</span></label>`).join('')}</fieldset>
        <fieldset class="gd-chips"><legend>Good to know</legend>${DIETS.map(diet => `<label><input type="checkbox" name="diet" value="${e(diet)}"${prefs.diet?.includes(diet) ? ' checked' : ''}><span>${e(diet)}</span></label>`).join('')}</fieldset>
        <p class="gd-fine">The kitchen sees these on your orders. For a serious allergy, please also tell the team when you order.</p></div>`)}
      <div class="gd-row gd-save"><button class="gd-btn gd-solid" type="submit">Save changes</button></div>
    </form>
    ${section('gdAddrTitle', 'Saved addresses', 'pin', `${acct.addresses.length ? `<ul class="gd-addresses">${acct.addresses.map((item, i) => `<li>${icon('pin')}<span><b>${e(item.label)}</b>${e(item.line)}${item.note ? `<small>${e(item.note)}</small>` : ''}</span>
        <button type="button" class="gd-btn gd-small" data-gd-drop-address="${i}" aria-label="Remove the ${e(item.label)} address">Remove</button></li>`).join('')}</ul>` : '<p class="gd-muted">No saved addresses yet.</p>'}
      <form class="gd-addr-new" id="gdAddress" novalidate><label>Name<input name="label" placeholder="Home" maxlength="24"></label>
        <label class="is-wide">Address<input name="line" placeholder="Street, apartment, city, ZIP" autocomplete="street-address" maxlength="120" required></label>
        <label class="is-wide">Note for the driver<input name="note" placeholder="Optional" maxlength="80"></label>
        <button class="gd-btn" type="submit">${icon('gd-plus')}Add address</button></form>`)}
    ${section('gdPrivTitle', 'Sign-in & privacy', 'gd-bell', `<div class="gd-row"><button type="button" class="gd-btn" data-pv-open aria-haspopup="dialog">${icon('gd-bell')}Notifications & privacy</button>
        <button type="button" class="gd-btn" data-gd-sign-out>${icon('gd-out')}Sign out</button></div>
      <p class="gd-fine">${g.sample ? 'This is the sample account: changes stay on this device.' : 'Your account is kept on this device in this preview.'}</p>`)}`;
  }

  // Signed out: what an account gives, and the way in. An order waiting to be claimed is named first.
  function gate() {
    const id = pending(), order = id && placedOrders().find(item => item.id === id);
    return `<section class="gd-gate" aria-labelledby="gdGateTitle">
      <img class="brand-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="">
      <h1 id="gdGateTitle">My <span class="palace-script">Palace</span></h1>
      ${order ? `<p class="gd-claim">${icon('nav-rewards')}<span><b>Order ${e(id)} can count ${cents(counts(order))} toward ${e(rewards.name)}.</b> Sign in or create a free account to claim it.</span></p>` : ''}
      <p>Sign in to see your rewards, gift cards and orders, and to reorder in a tap.</p>
      <ul><li>${icon('nav-rewards')}<span><b>${money(rewards.back)} back</b> on every ${money(rewards.spend)}</span></li><li>${icon('gd-gift')}<span><b>Gift cards</b> and their balances in one place</span></li><li>${icon('gd-repeat')}<span><b>Reorder</b> a favourite meal in one tap</span></li></ul>
      <div class="gd-row"><button type="button" class="gd-btn gd-solid" data-gd-open="${order ? 'join' : 'in'}">${order ? 'Create account & claim' : 'Sign in'}</button><button type="button" class="gd-btn" data-gd-open="${order ? 'in' : 'join'}">${order ? 'I have an account' : 'Create account'}</button></div>
    </section>`;
  }

  /* What the restaurant's dashboard shows for this member (Loyalty, Gift cards, Counter redemption): kept by email.
     PREVIEW: same browser only. A server keeps one customer record that both sides read. */
  const SUMMARY = 'palace-guest-summary';
  function publish(acct) {
    const g = acct.guest, key = memberKey(g);
    if (!key) return;
    try {
      const all = JSON.parse(localStorage.getItem(SUMMARY) || '{}');
      all[key] = { name: [g.firstName, g.lastName].filter(Boolean).join(' '), email: g.email || '', phone: g.phone || '', member: memberNo(g), since: g.since || '', updated: new Date().toISOString().slice(0, 16),
        rewards: { counted: acct.rewards.counted, spend: rewards.spend, back: rewards.back, ready: acct.rewards.ready.map(item => ({ id: item.id, amount: item.amount, expires: item.expires, applied: Boolean(item.applied) })),
          used: acct.rewards.used.reduce((sum, item) => sum + item.amount, 0), activity: (acct.rewards.activity || []).slice(0, 6) },
        cards: acct.cards.map(card => ({ id: card.id, last4: card.number.slice(-4), amount: card.amount, balance: card.balance, from: card.from || '', added: card.added })),
        sent: acct.sent.map(item => ({ to: item.to, amount: item.amount, date: item.date, status: item.status })),
        events: myEvents(acct).map(row => row.id) };
      localStorage.setItem(SUMMARY, JSON.stringify(all));
    } catch { /* The dashboard sees it on the next visit. */ }
  }

  /* ---------- the page ---------- */
  let main, tab = 'dashboard', flash = '';
  const pending = () => { try { return sessionStorage.getItem(PENDING) || ''; } catch { return ''; } };
  const setPending = id => { try { if (id) sessionStorage.setItem(PENDING, id); else sessionStorage.removeItem(PENDING); } catch { /* This visit only. */ } };
  const greeting = () => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'; };
  function render(message = '') {
    const guest = G.current();
    main.className = 'gd';
    if (!guest) { main.innerHTML = gate(); document.title = 'My Palace | ' + data.name; return; }
    const acct = account(), ready = acct.rewards.ready.length, total = balance(acct);
    const bodies = { dashboard: overview, profile: profileTab, events: eventsTab, rewards: rewardsTab, 'gift-cards': giftCardsTab, orders: ordersTab };
    const titles = { dashboard: 'My Palace', profile: 'My profile', events: 'My events', rewards: 'My rewards', 'gift-cards': 'My gift cards', orders: 'My orders' };
    const coming = myEvents(acct).filter(row => EV().open(row)).length;
    publish(rawAccount());
    const note = flash; flash = '';
    main.innerHTML = `<header class="gd-band">
        <div class="gd-band-in">
          <div class="gd-hello">
            <p class="gd-eyebrow">My Palace${acct.guest.sample ? ' <span class="gd-sample">Sample account · preview data</span>' : ''}</p>
            <h1 id="gdTitle">${greeting()}, <span class="palace-script">${e(acct.guest.firstName)}</span></h1>
            <p class="gd-hello-sub">${[ready ? `${ready} ${ready === 1 ? 'reward' : 'rewards'} ready` : '', total ? `${cents(total)} in gift cards` : '', coming ? `${coming} ${coming === 1 ? 'event' : 'events'} in the works` : '', `member since ${day(acct.guest.since, { month: 'long', year: 'numeric' })}`].filter(Boolean).join(' · ')}</p>
          </div>
          ${tab === 'rewards' ? '' : pass(acct)}
        </div>
        <nav class="gd-tabs" aria-label="My account">${TABS.map(([id, name, glyph]) => `<a href="${G.page(id)}" data-gd-tab="${id}"${id === tab ? ' aria-current="page"' : ''}>${icon(glyph)}<span>${name}</span></a>`).join('')}
          <button type="button" data-gd-sign-out>${icon('gd-out')}<span>Sign out</span></button></nav>
      </header>
      <div class="gd-body" id="gdBody" tabindex="-1" aria-label="${e(titles[tab])}">
        ${note ? `<p class="gd-ok${note.startsWith('!') ? ' is-warn' : ''}" role="status">${icon(note.startsWith('!') ? 'alert' : 'check')} ${e(note.replace(/^!/, ''))}</p>` : ''}
        ${bodies[tab](acct, message)}</div>
      <p class="gd-toast" id="gdToast" role="status" aria-live="polite"></p>`;
    document.title = titles[tab] + ' | ' + data.name;
  }
  function show(next, { push = true, focus = true } = {}) {
    tab = G.TABS.includes(next) ? next : 'dashboard';
    if (push) history.pushState({ gd: tab }, '', G.page(tab));
    render();
    if (focus) { main.querySelector('#gdBody')?.focus({ preventScroll: true }); main.scrollIntoView({ block: 'start' }); }
  }
  let toastTimer;
  function toast(html) {
    const box = main.querySelector('#gdToast');
    if (!box) return;
    box.innerHTML = html;
    box.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('is-on'), 6000);
  }
  function reorder(id) {
    const acct = account(), order = allOrders(acct).find(item => item.id === id);
    if (!order) return;
    const added = order.lines.filter(line => line.dish && R.add(line.dish.id, line.quantity)).reduce((sum, line) => sum + line.quantity, 0);
    toast(added ? `${icon('check')}<span>${added} ${added === 1 ? 'item' : 'items'} from ${e(day(order.placed, { month: 'short', day: 'numeric' }))} added to your order</span><a href="restaurant.html?view=bag" data-bag-link data-rpx-pass>Review order</a>`
      : `<span>Those dishes aren’t on today’s menu. <button type="button" data-open-menu>Open the menu</button></span>`);
  }
  // Opens the menu book and searches it for the guest's words
  function find(words) {
    (document.querySelector('#menuTab') || main.querySelector('[data-open-menu]'))?.click();
    setTimeout(() => {
      const box = document.querySelector('#bookSearch');
      if (!box) return;
      box.value = words;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.focus();
    }, 650);
  }

  function click(event) {
    const target = event.target;
    const tabLink = target.closest('[data-gd-tab]');
    if (tabLink && !event.metaKey && !event.ctrlKey) { event.preventDefault(); show(tabLink.dataset.gdTab); return; }
    const again = target.closest('[data-gd-reorder]');
    if (again) { reorder(again.dataset.gdReorder); return; }
    const one = target.closest('[data-gd-add]');
    if (one) { const dish = dishes().get(one.dataset.gdAdd); if (dish && R.add(dish.id, 1)) toast(`${icon('check')}<span>${e(dish.name)} added to your order</span><a href="restaurant.html?view=bag" data-bag-link data-rpx-pass>Review order</a>`); return; }
    const jump = target.closest('[data-gd-focus]');
    if (jump) { event.preventDefault(); const form = main.querySelector('#' + jump.dataset.gdFocus); form?.scrollIntoView({ block: 'center' }); form?.querySelector('input')?.focus({ preventScroll: true }); return; }
    const apply = target.closest('[data-gd-apply]');
    if (apply) {
      const id = apply.dataset.gdApply, kept = G.read(), list = kept.applied || [];
      save({ applied: list.includes(id) ? list.filter(item => item !== id) : [...list, id] });
      render();
      main.querySelector(`[data-gd-apply="${id}"]`)?.focus();
      return;
    }
    const reveal = target.closest('[data-gd-show-card]');
    if (reveal) {
      const box = reveal.closest('.gd-card').querySelector('.gd-card-full'), open = box.hidden;
      box.hidden = !open;
      reveal.setAttribute('aria-expanded', String(open));
      reveal.textContent = open ? 'Hide card number' : 'Show card number';
      return;
    }
    const accept = target.closest('[data-gd-accept]');
    if (accept && EV().get && EP()) {
      signing = accept.dataset.gdAccept; render();
      main.querySelector('.gd-ev-sign')?.scrollIntoView({ block: 'center' }); main.querySelector('.gd-ev-sign input[name="agree"]')?.focus({ preventScroll: true });
      return;
    }
    if (target.closest('[data-gd-sign-cancel]')) { const id = signing; signing = ''; render(); main.querySelector('#ev-' + CSS.escape(id) + ' [data-gd-accept]')?.focus(); return; }
    const pay = target.closest('[data-gd-pay]');
    if (pay && EP()) {
      const row = EV().get(pay.dataset.gdPay), next = row && EP().nextDue(row), acct = account();
      if (!next) return;
      const paid = Math.min(row.total, row.paid + next.owed);
      EV().update(row.id, { paid, ...(paid >= row.total && row.status === 'Deposit paid' ? { status: 'Confirmed' } : {}) }, { by: [acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '), text: `I paid ${cents(next.owed)} (${next.label.toLowerCase()}).` + (paid >= row.total ? ' Paid in full.' : ''), from: 'guest' });
      flash = paid >= row.total ? 'Paid in full. Your event is confirmed.' : `Paid ${cents(next.owed)}. Next: ${cents(row.total - paid)} before the event.`;
      render(); main.querySelector('#ev-' + CSS.escape(row.id))?.scrollIntoView({ block: 'center' });
      return;
    }
    if (accept && EV().get) {
      const row = EV().get(accept.dataset.gdAccept), acct = account();
      if (!row || row.status !== 'Quote sent' || (row.valid && row.valid < today())) return;
      EV().update(row.id, { status: 'Deposit paid', paid: Math.max(row.paid, evDeposit(row)) }, { by: [acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '), text: `I accept the quote and paid the ${cents(evDeposit(row))} deposit.`, from: 'guest' });
      flash = `Quote accepted. Your date is held, and ${(EV().TEAM[row.lead] || { name: 'our team' }).name} will confirm the details with you.`;
      render(); main.querySelector('#ev-' + CSS.escape(row.id))?.scrollIntoView({ block: 'center' });
      return;
    }
    const withdraw = target.closest('[data-gd-withdraw]');
    if (withdraw && EV().get) {
      if (withdraw.dataset.sure !== 'yes') { withdraw.dataset.sure = 'yes'; withdraw.textContent = 'Tap again to withdraw'; withdraw.classList.add('gd-solid'); return; }
      const acct = account();
      EV().update(withdraw.dataset.gdWithdraw, { status: 'Cancelled' }, { by: [acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '), text: 'I withdrew this request.', from: 'guest' });
      flash = 'Request withdrawn. We let the team know.';
      render();
      return;
    }
    const drop = target.closest('[data-gd-drop-address]');
    if (drop) { const acct = account(); save({ addresses: acct.addresses.filter((_, i) => i !== Number(drop.dataset.gdDropAddress)) }); render('Address removed.'); return; }
    if (target.closest('[data-gd-sign-out]')) { G.signOut(); tab = 'dashboard'; history.replaceState(null, '', G.page()); render(); window.scrollTo({ top: 0 }); return; }
    const opener = target.closest('[data-gd-open]');
    if (opener) G.open(tab, { join: opener.dataset.gdOpen === 'join', here: true });
  }
  function submit(event) {
    const form = event.target;
    if (form.matches('.gd-find')) {
      event.preventDefault();
      find(String(new FormData(form).get('q') || '').trim());
      return;
    }
    if (form.id === 'gdProfile') {
      event.preventDefault();
      const values = new FormData(form), first = String(values.get('firstName') || '').trim();
      if (!first) { const field = form.elements.firstName; field.setAttribute('aria-invalid', 'true'); field.focus(); return; }
      const email = String(values.get('email') || '').trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { const field = form.elements.email; field.setAttribute('aria-invalid', 'true'); field.focus(); return; }
      const month = values.get('month'), date = values.get('date');
      save({ profile: { firstName: first, lastName: String(values.get('lastName') || '').trim(), email, phone: String(values.get('phone') || '').trim() },
        prefs: { spice: values.get('spice') || 'Medium', diet: values.getAll('diet'), birthday: month && date ? month + '-' + date : '' } });
      // The name in the header follows
      try { const kept = JSON.parse(localStorage.getItem('palace-guest-session')); localStorage.setItem('palace-guest-session', JSON.stringify({ ...kept, firstName: first })); } catch { /* It shows on the next visit. */ }
      document.dispatchEvent(new CustomEvent('palace:guest', { detail: G.current() }));
      render('Your details are saved.');
      main.querySelector('.gd-ok')?.scrollIntoView({ block: 'center' });
    }
    if (form.matches('.gd-ev-sign') && EP()) {
      event.preventDefault();
      const values = new FormData(form), row = EV().get(form.dataset.gdSign), acct = account();
      if (!row || row.status !== 'Quote sent' || (row.valid && row.valid < today())) { signing = ''; render(); return; }
      if (!values.get('agree')) { form.elements.agree.setAttribute('aria-invalid', 'true'); form.elements.agree.focus(); toast(`<span>Tick the box to agree to the terms.</span>`); return; }
      const done = EP().sign(row.id, values.get('name'));
      if (done.error) { form.elements.name.setAttribute('aria-invalid', 'true'); form.elements.name.focus(); toast(`<span>${e(done.error)}</span>`); return; }
      EV().update(row.id, { status: 'Deposit paid', paid: Math.max(row.paid, evDeposit(row)) }, { by: [acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '), text: `I signed the agreement, accepted the quote and paid the ${cents(evDeposit(row))} deposit.`, from: 'guest' });
      signing = '';
      flash = `Signed and accepted. Your date is held, and ${(EV().TEAM[row.lead] || { name: 'our team' }).name} will confirm the details with you.`;
      render(); main.querySelector('#ev-' + CSS.escape(row.id))?.scrollIntoView({ block: 'center' });
      return;
    }
    if (form.matches('.gd-ev-count') && EP()) {
      event.preventDefault();
      const acct = account(), id = form.dataset.gdCount, done = EP().confirmCount(id, form.elements.guests.value, [acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '), 'guest');
      if (done.error) { form.elements.guests.setAttribute('aria-invalid', 'true'); form.elements.guests.focus(); toast(`<span>${e(done.error)}</span>`); return; }
      flash = `Final count: ${done.guests} guests. Your total is ${cents(done.total)}.`;
      render(); main.querySelector('#ev-' + CSS.escape(id))?.scrollIntoView({ block: 'center' });
      return;
    }
    if (form.matches('.gd-ev-guests') && window.PalaceSeating) {
      event.preventDefault();
      const row = EV().get(form.dataset.gdGuests); if (!row) return;
      const plan = window.PalaceSeating.setGuests(row, form.elements.list.value);
      flash = `${plan.guests.length} guests saved. ${(EV().TEAM[row.lead] || { name: 'Our team' }).name.split(' ')[0]} sees the list and plans the seating.`;
      render(); main.querySelector('#ev-' + CSS.escape(row.id))?.scrollIntoView({ block: 'center' });
      return;
    }
    if (form.matches('.gd-ev-reply')) {
      event.preventDefault();
      const words = String(new FormData(form).get('text') || '').trim(), acct = account(), id = form.dataset.gdEv;
      if (!words) { form.elements.text.setAttribute('aria-invalid', 'true'); form.elements.text.focus(); return; }
      EV().update(id, {}, { by: [acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '), text: words, from: 'guest' });
      render();
      const card = main.querySelector('#ev-' + CSS.escape(id)), box = card?.querySelector('.gd-ev-msgs');
      if (box) { box.open = true; box.querySelector('textarea')?.focus({ preventScroll: true }); card.scrollIntoView({ block: 'center' }); }
      toast(`${icon('check')}<span>Sent. The team sees it on their dashboard.</span>`);
      return;
    }
    if (form.id === 'gdAddress') {
      event.preventDefault();
      const values = new FormData(form), line = String(values.get('line') || '').trim();
      if (line.length < 8) { const field = form.elements.line; field.setAttribute('aria-invalid', 'true'); field.focus(); return; }
      const acct = account();
      save({ addresses: [...acct.addresses, { label: String(values.get('label') || '').trim() || 'Address ' + (acct.addresses.length + 1), line, note: String(values.get('note') || '').trim() }] });
      render('Address added.');
      main.querySelector('#gdAddrTitle')?.scrollIntoView({ block: 'start' });
    }
    if (form.id === 'gdAddCard') {
      event.preventDefault();
      const values = new FormData(form), number = String(values.get('number') || '').replace(/\D/g, ''), pin = String(values.get('pin') || '').replace(/\D/g, '');
      const acct = account();
      const fail = text => { main.querySelector('#gdBody').innerHTML = giftCardsTab(acct, '!' + text); const back = main.querySelector('#gdAddCard'); back.elements.number.value = values.get('number'); const field = back.elements[/PIN/.test(text) ? 'pin' : 'number']; field.setAttribute('aria-invalid', 'true'); field.focus(); };
      if (number.length !== 16) return fail('The card number has 16 digits.');
      if (pin.length !== 4) return fail('The PIN has 4 digits.');
      if (acct.cards.some(card => card.number === number)) return fail('That card is already in your account.');
      const card = { id: 'gc-' + number.slice(-4), design: designs[acct.cards.length % designs.length].id, number, amount: 2500, balance: 2500, from: '', note: '', added: today() };
      save({ cards: [...acct.cards, card] });
      main.querySelector('#gdBody').innerHTML = giftCardsTab(account(), `Card ending ${number.slice(-4)} added: ${money(2500)}.`);
    }
  }
  // A claim waiting from checkout is counted as soon as someone is signed in
  function settle() {
    const id = pending();
    if (!id || !G.current()) return false;
    setPending('');
    flash = claim(id);
    tab = 'rewards';
    history.replaceState({ gd: tab }, '', G.page(tab));
    return true;
  }

  function page(host, context) {
    main = host;
    const query = context?.query;
    tab = G.TABS.includes(query?.get?.('tab')) ? query.get('tab') : 'dashboard';
    const wanted = query?.get?.('claim');
    if (/^[\w-]{2,20}$/.test(wanted || '')) setPending(wanted);
    settle();
    render();
    const ask = query?.get?.('signin');
    if (!G.current() && (ask === 'join' || ask === 'in')) setTimeout(() => G.open(tab, { join: ask === 'join', here: true }), 300);
    main.addEventListener('click', click);
    main.addEventListener('submit', submit);
    main.addEventListener('input', event => {
      event.target.removeAttribute?.('aria-invalid');
      const count = event.target.closest('.gd-ev-count input[name="guests"]'), per = Number(count?.dataset.per);
      if (count && per && Number(count.value) > 0) count.form.querySelector('[data-gd-newtotal]').textContent = `${count.value} guests × ${cents(per)} = ${cents(per * Number(count.value))} new total.`;
    });
    window.addEventListener('popstate', () => show(new URLSearchParams(location.search).get('tab') || 'dashboard', { push: false, focus: false }));
    document.addEventListener('palace:guest', () => { settle(); if (!main.contains(document.activeElement) || !G.current()) render(); });
    // The team replied or confirmed in the dashboard (another tab): show it, unless the guest is typing.
    window.addEventListener('storage', event => { if ([window.PalaceEvents?.KEY, 'palace-counter-use'].includes(event.key) && G.current() && !main.contains(document.activeElement)) render(); });
  }

  window.RestaurantViews = { ...window.RestaurantViews, account: page };
  // The account menu's own line: who is signed in and what's waiting (restaurant-ordering.js)
  G.menuHead = () => {
    const acct = account(), ready = acct.rewards.ready.length, total = balance(acct);
    return `<p class="account-who"><b>${e([acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '))}</b>
      <span>${ready ? `${ready} ${ready === 1 ? 'reward' : 'rewards'} ready` : 'Palace Rewards member'}${total ? ' · ' + cents(total) + ' in gift cards' : ''}</span></p>`;
  };
})();
