/* My Palace: the guest's own dashboard, at restaurant.html?view=account (&tab=profile, rewards, gift-cards, orders).
   Reached from the account menu after signing in (website-guest.js). It wears the website's colours (website-looks.js).
   SAMPLE DATA: the sample account's orders, rewards and gift cards below are made up for the preview. A new account starts empty.
   Edits (profile, addresses, cards added, a reward saved for the next order) are kept on this device by PalaceGuest.save. */
(() => {
  const R = window.Restaurant, G = window.PalaceGuest;
  if (!R || !G) return;
  const data = R.data, rewards = data.rewards || { name: 'Palace Rewards', spend: 10000, back: 1000 };
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const cents = minor => R.money(minor);
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#${name.startsWith('gd-') ? name : 'i-' + name}"/></svg>`;
  const day = (iso, options = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('en-US', options);
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const TABS = [['dashboard', 'Dashboard', 'dashboard'], ['profile', 'Profile', 'user'], ['rewards', 'Rewards', 'nav-rewards'], ['gift-cards', 'Gift Cards', 'nav-gift-cards'], ['orders', 'Orders', 'bag']];
  // The Explore Menu book's sections (palace.js), with their plates
  const BOOK = [['signature', 'Signature Dishes'], ['regular', 'Regular Menu'], ['offers', 'Combos & Offers'], ['platters', 'Platters'], ['daypart', 'Sunrise to Supper'], ['kids', 'Kids Menu'], ['bar', 'Bar Menu']];
  const designs = data.giftCards?.designs || [{ id: 'table', name: 'The dining room', image: 'resimages/rip/tables-mural.webp' }];
  const design = id => designs.find(item => item.id === id) || designs[0];

  // A few glyphs the site's sprite doesn't have
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="gd-repeat" viewBox="0 0 24 24"><path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3"/></symbol>
    <symbol id="gd-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></symbol>
    <symbol id="gd-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></symbol>
    <symbol id="gd-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
    <symbol id="gd-out" viewBox="0 0 24 24"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h10"/></symbol>
    <symbol id="gd-spark" viewBox="0 0 24 24"><path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7zM19 16c.3 1.8 1 2.6 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.2 2.5-1 2.8-2.8z"/></symbol>
  </svg>`);

  /* ---------- the account's details: seeded for the sample account ---------- */
  const dishes = () => new Map(R.menuFor().map(dish => [dish.id, dish]));
  function seed(guest) {
    if (!guest.sample) return { rewards: { counted: 0, ready: [], used: [] }, cards: [], sent: [], orders: [], favorites: [], addresses: [], prefs: { spice: 'Medium', diet: [] } };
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
  function account() {
    const guest = G.current();
    const kept = G.read();
    const base = seed(guest);
    return { guest: { ...guest, ...(kept.profile || {}) }, ...base, ...Object.fromEntries(Object.entries(kept).filter(([key]) => key in base)) };
  }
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
  function deviceOrders() {
    try {
      return (JSON.parse(localStorage.getItem('palace-order-layout') || '{}').orders || []).filter(order => order.cost && order.lines?.some(line => line.dishId))
        .map(order => ({ id: order.id, placed: new Date(order.createdAt).toISOString(), method: { pickup: 'Pickup', delivery: 'Delivery', curbside: 'Curbside', dinein: 'Dine-in' }[order.method] || 'Order',
          status: ['collected', 'delivered', 'completed'].includes(order.status) ? 'Completed' : 'In progress', lines: order.lines, total: order.cost.total, here: true }));
    } catch { return []; }
  }
  const allOrders = acct => [...deviceOrders(), ...acct.orders].map(priced).filter(order => order.lines.length);

  /* ---------- pieces ---------- */
  const thumb = (src, alt = '') => `<img src="${e(src)}" alt="${e(alt)}" loading="lazy" decoding="async" width="96" height="96">`;
  const dishImage = dish => dish ? 'resimages/' + (dish.samplePhoto || dish.image) + '.webp' : 'resimages/plates/plate.webp';
  const lineImage = line => line.dish ? dishImage(line.dish) : line.image ? (line.image.startsWith('resimages') ? line.image : 'resimages/' + line.image + '.webp') : 'resimages/plates/plate.webp';
  const progress = acct => Math.min(1, acct.rewards.counted / rewards.spend);
  const balance = acct => acct.cards.reduce((sum, card) => sum + card.balance, 0);

  function rewardCard(acct, { big = false } = {}) {
    const ready = acct.rewards.ready, left = rewards.spend - acct.rewards.counted, saved = ready.find(item => item.applied);
    return `<article class="gd-reward${big ? ' is-big' : ''}" aria-labelledby="gdRewardTitle">
      <img class="brand-mark gd-reward-crest" src="resimages/rip/logo.webp" width="1400" height="1008" alt="">
      <p class="gd-reward-count" aria-hidden="true">${ready.length}</p>
      <h2 id="gdRewardTitle">${ready.length ? `${ready.length === 1 ? 'Reward' : 'Rewards'} available` : 'Your first reward is on its way'}</h2>
      <p class="gd-reward-worth">${ready.length ? `${money(ready.reduce((sum, item) => sum + item.amount, 0))} off ${saved ? '· saved for your next order' : 'your next meal'}` : `${money(rewards.back)} back on every ${money(rewards.spend)}`}</p>
      <div class="gd-meter" role="meter" aria-valuemin="0" aria-valuemax="${rewards.spend / 100}" aria-valuenow="${acct.rewards.counted / 100}" aria-label="Toward your next reward"><i style="--p:${progress(acct)}"></i></div>
      <p class="gd-reward-next"><b>${cents(acct.rewards.counted)}</b> of ${money(rewards.spend)} · ${cents(left)} more to your next ${money(rewards.back)}</p>
      ${big ? '' : `<a class="gd-btn gd-gold" href="${G.page('rewards')}" data-gd-tab="rewards">View rewards</a>`}
    </article>`;
  }
  function giftCard(card, { full = false } = {}) {
    const look = design(card.design), used = 1 - card.balance / card.amount;
    return `<article class="gd-card${full ? ' is-full' : ''}" aria-label="${e(money(card.amount))} gift card ending ${e(card.number.slice(-4))}">
      <div class="gd-card-face"><img src="${e(look.image)}" alt="" loading="lazy" decoding="async">
        <img class="brand-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="">
        <span class="gd-card-num">•••• ${e(card.number.slice(-4))}</span></div>
      <div class="gd-card-text"><p class="gd-card-bal"><b>${cents(card.balance)}</b> left</p>
        <div class="gd-meter is-thin" aria-hidden="true"><i style="--p:${1 - used}"></i></div>
        <p class="gd-muted">${money(card.amount)} card${card.from ? ' from ' + e(card.from) : ''}${full ? ` · added ${day(card.added)}` : ''}</p>
        ${full && card.note ? `<p class="gd-card-note">“${e(card.note)}”</p>` : ''}
        ${full ? `<p class="gd-card-full" hidden>Card number <b>${e(card.number.replace(/(\d{4})(?=\d)/g, '$1 '))}</b></p>
          <div class="gd-row"><button type="button" class="gd-btn gd-small" data-gd-show-card aria-expanded="false">Show card number</button></div>` : ''}
      </div></article>`;
  }
  const empty = (title, text, action = '') => `<div class="gd-empty"><p class="gd-empty-title">${title}</p><p>${text}</p>${action}</div>`;
  const section = (id, title, glyph, body, side = '') => `<section class="gd-sec" aria-labelledby="${id}"><header class="gd-sec-head"><h2 id="${id}">${icon(glyph)}${title}</h2>${side}</header>${body}</section>`;
  function orderCard(order, { compact = false } = {}) {
    const names = order.lines.map(line => `${line.quantity} × ${e(line.name)}`);
    return `<article class="gd-order${compact ? ' is-compact' : ''}">
      <div class="gd-order-pics" aria-hidden="true">${order.lines.slice(0, 3).map(line => thumb(lineImage(line))).join('')}${order.lines.length > 3 ? `<span>+${order.lines.length - 3}</span>` : ''}</div>
      <div class="gd-order-text"><p class="gd-order-top"><b>${day(order.placed, { weekday: 'short', month: 'short', day: 'numeric' })}</b> · ${e(order.method)} · <span class="gd-badge${order.status === 'Completed' ? '' : ' is-live'}">${e(order.status)}</span></p>
        <p class="gd-order-items">${compact ? names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : '') : names.join(' · ')}</p>
        <p class="gd-muted">${e(order.id)} · ${order.count} ${order.count === 1 ? 'item' : 'items'} · ${cents(order.total)}${order.here ? ' · placed on this device' : ''}</p></div>
      <div class="gd-order-do">${order.status === 'Completed' ? '' : `<a class="gd-btn gd-small" href="order-flow.html?view=track" data-rpx-pass>Track</a>`}
        <button type="button" class="gd-btn gd-small gd-solid" data-gd-reorder="${e(order.id)}">${icon('gd-repeat')}Reorder</button></div>
    </article>`;
  }

  /* ---------- the tabs ---------- */
  function dashboard(acct) {
    const orders = allOrders(acct), last = orders[0], total = balance(acct);
    const reorder = last ? `<button type="button" class="gd-tile gd-tile-reorder" data-gd-reorder="${e(last.id)}">
        <span class="gd-tile-pics" aria-hidden="true">${last.lines.slice(0, 3).map(line => thumb(lineImage(line))).join('')}</span>
        <span class="gd-tile-name"><small>Quick</small>Reorder</span>
        <span class="gd-tile-sub">${e(day(last.placed, { weekday: 'long' }))}’s ${e(last.method.toLowerCase())} · ${last.count} items · ${cents(last.total)}</span>
        <span class="gd-tile-go">${icon('arrow')}</span></button>`
      : `<a class="gd-tile gd-tile-reorder" href="${G.page('orders')}" data-gd-tab="orders"><span class="gd-tile-name"><small>Your</small>Orders</span><span class="gd-tile-sub">Your past orders will be here to reorder in a tap.</span><span class="gd-tile-go">${icon('arrow')}</span></a>`;
    const wallet = acct.cards.length ? `<div class="gd-wallet">${acct.cards.map(card => giftCard(card)).join('')}
        <a class="gd-card gd-card-add" href="${route('gift-cards')}" data-rpx-pass><span>${icon('gd-plus')}</span><b>Send a gift card</b><small>Pick a picture, an amount and a note</small></a></div>`
      : empty('No gift cards yet', 'Add a card you were given, or send one to someone.', `<div class="gd-row"><a class="gd-btn" href="${G.page('gift-cards')}" data-gd-tab="gift-cards">Add a gift card</a><a class="gd-btn" href="${route('gift-cards')}" data-rpx-pass>Send a gift card</a></div>`);
    return `<div class="gd-hero">
        ${rewardCard(acct)}
        <div class="gd-side">
          <div class="gd-tiles">
            <button type="button" class="gd-tile gd-tile-menu" data-open-menu aria-haspopup="dialog" aria-controls="bookStage">
              <img src="resimages/plates/menu-regular.webp" alt="" width="960" height="960" decoding="async">
              <span class="gd-tile-name"><small>Explore</small>Menu</span><span class="gd-tile-go">${icon('arrow')}</span></button>
            ${reorder}
          </div>
          <nav class="gd-quick" aria-label="Shortcuts">
            <a href="${G.page('orders')}" data-gd-tab="orders">${icon('gd-spark')}<span>Order History</span></a>
            <a href="${G.page('profile')}" data-gd-tab="profile">${icon('user')}<span>Update Profile</span></a>
            <a href="${G.page('gift-cards')}" data-gd-tab="gift-cards">${icon('nav-gift-cards')}<span>Gift Cards${total ? ` · ${cents(total)}` : ''}</span></a>
          </nav>
        </div>
      </div>
      ${section('gdWalletTitle', 'Your gift cards', 'nav-gift-cards', wallet, acct.cards.length ? `<a class="gd-btn gd-small" href="${G.page('gift-cards')}" data-gd-tab="gift-cards">Manage</a>` : '')}
      ${section('gdStartTitle', 'Start a new order', 'gd-spark', `<div class="gd-start">
          <nav class="gd-start-list" aria-label="Menu sections">
            <button type="button" data-gd-search>${icon('search')}<span>Search</span></button>
            ${last ? `<button type="button" data-gd-reorder="${e(last.id)}">${icon('gd-repeat')}<span>Reorder</span></button>` : ''}
            <hr>${BOOK.map(([id, name]) => `<button type="button" data-open-menu data-cat="${id}" aria-haspopup="dialog">${e(name)}</button>`).join('')}
          </nav>
          <div class="gd-start-grid">${BOOK.slice(0, 6).map(([id, name]) => `<button type="button" class="gd-plate" data-open-menu data-cat="${id}" aria-haspopup="dialog">
            <img src="resimages/plates/menu-${id}.webp" alt="" width="960" height="960" loading="lazy" decoding="async"><span>${e(name)}</span></button>`).join('')}</div>
        </div>`, '<button type="button" class="gd-btn gd-solid gd-small" data-open-menu aria-haspopup="dialog">Menu</button>')}
      ${orders.length ? section('gdRecentTitle', 'Recent orders', 'bag', orders.slice(0, 2).map(order => orderCard(order, { compact: true })).join(''), `<a class="gd-btn gd-small" href="${G.page('orders')}" data-gd-tab="orders">All orders</a>`) : ''}`;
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
    return `<div class="gd-hero is-rewards">${rewardCard(acct, { big: true })}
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
        <li><b>Every ${money(rewards.spend)} counts</b><span>What you spend adds up here, order after order.</span></li>
        <li><b>Take ${money(rewards.back)} off</b><span>Each reward comes off a later meal. Use it within 3 months.</span></li></ol>`)}`;
  }

  function giftCardsTab(acct, message = '') {
    const total = balance(acct);
    return `<div class="gd-hero is-gifts"><div class="gd-total"><p class="gd-eyebrow">Gift card balance</p><p class="gd-total-amt">${cents(total)}</p>
        <p class="gd-muted">${acct.cards.length} ${acct.cards.length === 1 ? 'card' : 'cards'} · use ${acct.cards.length === 1 ? 'it' : 'them'} for dine-in, pickup or delivery</p>
        <div class="gd-row"><a class="gd-btn gd-solid" href="${route('gift-cards')}" data-rpx-pass>Send a gift card</a><a class="gd-btn" href="#gdAddCard">Add a card</a></div></div>
        <form class="gd-add" id="gdAddCard" novalidate aria-labelledby="gdAddTitle">
          <h2 id="gdAddTitle">Add a gift card</h2><p class="gd-muted">Enter the number and PIN printed on the back of the card or in the email.</p>
          <label>Card number<input name="number" inputmode="numeric" autocomplete="off" placeholder="6044 2210 0000 0000" maxlength="23" required></label>
          <label>PIN<input name="pin" inputmode="numeric" autocomplete="off" placeholder="4 digits" maxlength="4" required></label>
          <p class="gd-error" role="alert">${message.startsWith('!') ? e(message.slice(1)) : ''}</p>
          ${message && !message.startsWith('!') ? `<p class="gd-ok" role="status">${icon('check')} ${e(message)}</p>` : ''}
          <button class="gd-btn gd-solid" type="submit">Add card</button>
          <p class="gd-fine">Preview: any 16-digit number and 4-digit PIN adds a sample ${money(2500)} card.</p></form></div>
      ${section('gdCardsTitle', 'Your cards', 'nav-gift-cards', acct.cards.length ? `<div class="gd-cards">${acct.cards.map(card => giftCard(card, { full: true })).join('')}</div>` : empty('No cards yet', 'Cards you add show up here with their balance.'))}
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
      ${section('gdHistTitle', 'Order history', 'clock', orders.length ? orders.map(order => orderCard(order)).join('')
        : empty('No orders yet', 'When you order pickup or delivery, it shows up here to track and reorder.', '<button type="button" class="gd-btn gd-solid" data-open-menu aria-haspopup="dialog">Explore the menu</button>'))}`;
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
      ${section('gdPrefTitle', 'Food preferences', 'chili', `<fieldset class="gd-chips"><legend>How hot do you like it?</legend>${['Mild', 'Medium', 'Hot', 'Extra hot'].map(level => `<label><input type="radio" name="spice" value="${level}"${prefs.spice === level ? ' checked' : ''}><span>${level}</span></label>`).join('')}</fieldset>
        <fieldset class="gd-chips"><legend>Good to know</legend>${DIETS.map(diet => `<label><input type="checkbox" name="diet" value="${e(diet)}"${prefs.diet?.includes(diet) ? ' checked' : ''}><span>${e(diet)}</span></label>`).join('')}</fieldset>
        <p class="gd-fine">The kitchen sees these on your orders. For a serious allergy, please also tell the team when you order.</p>`)}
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

  // Signed out: what an account gives, and the way in
  function gate() {
    return `<section class="gd-gate" aria-labelledby="gdGateTitle">
      <img class="brand-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="">
      <h1 id="gdGateTitle">My <span class="palace-script">Palace</span></h1>
      <p>Sign in to see your rewards, gift cards and orders, and to reorder in a tap.</p>
      <ul><li>${icon('nav-rewards')}<span><b>${money(rewards.back)} back</b> on every ${money(rewards.spend)}</span></li><li>${icon('nav-gift-cards')}<span><b>Gift cards</b> and their balances in one place</span></li><li>${icon('gd-repeat')}<span><b>Reorder</b> a favourite meal in one tap</span></li></ul>
      <div class="gd-row"><button type="button" class="gd-btn gd-solid" data-gd-open="in">Sign in</button><button type="button" class="gd-btn" data-gd-open="join">Create account</button></div>
    </section>`;
  }

  /* ---------- the page ---------- */
  let main, tab = 'dashboard';
  const greeting = () => { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'; };
  function render(message = '') {
    const guest = G.current();
    main.className = 'gd';
    if (!guest) { main.innerHTML = gate(); document.title = 'My Palace | ' + data.name; return; }
    const acct = account();
    const bodies = { dashboard, profile: profileTab, rewards: rewardsTab, 'gift-cards': giftCardsTab, orders: ordersTab };
    const titles = { dashboard: 'My dashboard', profile: 'My profile', rewards: 'My rewards', 'gift-cards': 'My gift cards', orders: 'My orders' };
    main.innerHTML = `<header class="gd-top"><div class="gd-hello">
        <p class="gd-eyebrow">My Palace${acct.guest.sample ? ' <span class="gd-sample">Sample account · preview data</span>' : ''}</p>
        <h1 id="gdTitle">${greeting()}, <span class="palace-script">${e(acct.guest.firstName)}</span></h1>
        <p class="gd-muted">Member since ${day(acct.guest.since, { month: 'long', year: 'numeric' })} · ${e(R.branch?.name || data.name)}</p></div>
        <nav class="gd-tabs" aria-label="My account">${TABS.map(([id, name, glyph]) => `<a href="${G.page(id)}" data-gd-tab="${id}"${id === tab ? ' aria-current="page"' : ''}>${icon(glyph)}<span>${name}</span></a>`).join('')}
          <button type="button" data-gd-sign-out>${icon('gd-out')}<span>Sign out</span></button></nav></header>
      <div class="gd-body" id="gdBody" tabindex="-1" aria-label="${e(titles[tab])}">${bodies[tab](acct, message)}</div>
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

  function click(event) {
    const target = event.target;
    const tabLink = target.closest('[data-gd-tab]');
    if (tabLink && !event.metaKey && !event.ctrlKey) { event.preventDefault(); show(tabLink.dataset.gdTab); return; }
    const again = target.closest('[data-gd-reorder]');
    if (again) { reorder(again.dataset.gdReorder); return; }
    const one = target.closest('[data-gd-add]');
    if (one) { const dish = dishes().get(one.dataset.gdAdd); if (dish && R.add(dish.id, 1)) toast(`${icon('check')}<span>${e(dish.name)} added to your order</span><a href="restaurant.html?view=bag" data-bag-link data-rpx-pass>Review order</a>`); return; }
    if (target.closest('[data-gd-search]')) {
      (document.querySelector('#menuTab') || main.querySelector('.gd-plate'))?.click();
      setTimeout(() => document.querySelector('#bookSearch')?.focus(), 700);
      return;
    }
    const apply = target.closest('[data-gd-apply]');
    if (apply) {
      const acct = account();
      const ready = acct.rewards.ready.map(item => item.id === apply.dataset.gdApply ? { ...item, applied: !item.applied } : item);
      save({ rewards: { ...acct.rewards, ready } });
      render();
      main.querySelector(`[data-gd-apply="${apply.dataset.gdApply}"]`)?.focus();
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
    const drop = target.closest('[data-gd-drop-address]');
    if (drop) { const acct = account(); save({ addresses: acct.addresses.filter((_, i) => i !== Number(drop.dataset.gdDropAddress)) }); render('Address removed.'); return; }
    if (target.closest('[data-gd-sign-out]')) { G.signOut(); tab = 'dashboard'; history.replaceState(null, '', G.page()); render(); window.scrollTo({ top: 0 }); return; }
    const opener = target.closest('[data-gd-open]');
    if (opener) G.open(tab, { join: opener.dataset.gdOpen === 'join', here: true });
  }
  function submit(event) {
    const form = event.target;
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
      const card = { id: 'gc-' + number.slice(-4), design: designs[acct.cards.length % designs.length].id, number, amount: 2500, balance: 2500, from: '', note: '', added: new Date().toISOString().slice(0, 10) };
      save({ cards: [...acct.cards, card] });
      main.querySelector('#gdBody').innerHTML = giftCardsTab(account(), `Card ending ${number.slice(-4)} added: ${money(2500)}.`);
      main.querySelector('#gdAddCard .gd-ok')?.focus?.();
    }
  }

  function page(host, context) {
    main = host;
    tab = G.TABS.includes(context?.query?.get?.('tab')) ? context.query.get('tab') : 'dashboard';
    render();
    main.addEventListener('click', click);
    main.addEventListener('submit', submit);
    main.addEventListener('input', event => event.target.removeAttribute?.('aria-invalid'));
    window.addEventListener('popstate', () => show(new URLSearchParams(location.search).get('tab') || 'dashboard', { push: false, focus: false }));
    document.addEventListener('palace:guest', () => { if (!main.contains(document.activeElement) || !G.current()) render(); });
  }

  window.RestaurantViews = { ...window.RestaurantViews, account: page };
  // The account menu's own line: who is signed in and what's waiting (restaurant-ordering.js)
  G.menuHead = () => {
    const acct = account(), ready = acct.rewards.ready.length, total = balance(acct);
    return `<p class="account-who"><b>${e([acct.guest.firstName, acct.guest.lastName].filter(Boolean).join(' '))}</b>
      <span>${ready ? `${ready} ${ready === 1 ? 'reward' : 'rewards'} ready` : 'Palace Rewards member'}${total ? ' · ' + cents(total) + ' in gift cards' : ''}</span></p>`;
  };
})();
