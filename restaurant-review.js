/* Review catalog and same-tab transfer. Demo checkout never writes to the storefront bag. */
window.RestaurantReview = (() => {
  const key = 'palace-order-review-bag';
  const sessionKey = 'palace-owner-review-session';
  const menuUrl = 'final-pages.html?view=review-menu';
  const checkoutUrl = 'work/restaurant-ordering-mockups.html?from=website';
  const demoDishes = [
    { id: 'butter', name: 'Butter Chicken', description: 'Chicken in a tomato cream sauce.', price: 1695, photo: 'rip/sample-butter-chicken', station: 'Hot kitchen' },
    { id: 'tandoor', name: 'Tandoori Chicken', description: 'Marinated chicken roasted in the tandoor.', price: 1495, photo: 'rip/tandoori-chicken', station: 'Tandoor' },
    { id: 'samosa', name: 'Vegetable Samosas', description: 'Two crisp pastries with potato and peas.', price: 550, photo: 'rip/samosa', station: 'Hot kitchen' },
    { id: 'naan', name: 'Garlic Naan', description: 'Tandoor-baked bread with garlic.', price: 425, photo: 'rip/sample-garlic-naan', station: 'Tandoor' },
    { id: 'noodles', name: 'Veg Hakka Noodles', description: 'Wok-tossed noodles with vegetables.', price: 1200, photo: 'plates/indo-chinese-table-small', station: 'Wok' },
    { id: 'paneer', name: 'Chili Paneer', description: 'Paneer tossed with peppers and onions.', price: 1400, photo: 'plates/indo-chinese-table-small', station: 'Wok' },
    { id: 'lassi', name: 'Mango Lassi', description: 'Chilled mango and yogurt.', price: 495, photo: 'rip/sample-mango-lassi', station: 'Drinks' },
    /* Checkout-only dishes: shown on tickets that arrive from guest checkout, never offered as demo menu cards. */
    { id: 'tikka', name: 'Chicken Tikka Masala', description: 'Grilled chicken in a spiced tomato sauce.', price: 1695, photo: 'rip/tandoori-chicken', station: 'Hot kitchen', extra: true },
    { id: 'jamun', name: 'Gulab Jamun (2)', description: 'Warm milk dumplings in syrup.', price: 595, photo: '', station: 'Desserts', extra: true },
    { id: 'panipuri', name: 'Pani Puri (6)', description: 'Crisp puris with spiced water.', price: 695, photo: '', station: 'Chaat counter', extra: true },
    { id: 'tikki', name: 'Aloo Tikki', description: 'Spiced potato patties.', price: 595, photo: '', station: 'Hot kitchen', extra: true },
    { id: 'chai', name: 'Masala Chai', description: 'Spiced milk tea.', price: 350, photo: '', station: 'Drinks', extra: true }
  ];

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

  function passBag(R) {
    const lines = R.bag.filter(line => line.dishId).map(line => ({
      name: line.name, photo: line.image, options: line.options || [], quantity: line.quantity, price: line.unit
    }));
    if (!lines.length) return false;
    try {
      sessionStorage.setItem(key, JSON.stringify({
        branch: { id: R.branch.id, name: R.branch.name, address: R.address(R.branch) },
        lines
      }));
      return true;
    } catch {
      return false;
    }
  }

  function takeBag() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (!Array.isArray(saved?.lines)) return null;
      const lines = saved.lines.filter(line => typeof line?.name === 'string' && Number.isInteger(line.price)
        && line.price >= 0 && Number.isInteger(line.quantity) && line.quantity >= 1 && line.quantity <= 99);
      return lines.length ? { lines, branch: saved.branch } : null;
    } catch {
      return null;
    }
  }

  /* The restaurant's order board (live orders, kitchen stations, packing, drivers). It is kept in localStorage so every
     tab in this browser shares it: the owner's dashboard, a kitchen screen and the guest's tracking page see the same
     orders, and each updates when another changes them (until a real backend replaces this). */
  function saveOwnerSession(snapshot) {
    try {
      if (snapshot) localStorage.setItem(sessionKey, JSON.stringify(snapshot));
      else localStorage.removeItem(sessionKey);
    } catch { /* The standalone review is still available. */ }
  }

  function readOwnerSession() {
    try {
      const saved = JSON.parse(localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey));
      return Array.isArray(saved?.checkout?.orders) ? saved : null;
    } catch { return null; }
  }

  const ownerLocationKey = branch => branch === 'richmond' ? 'palace-owner-dashboard' : 'palace-owner-dashboard-' + branch;
  function ownerOrderingPolicy(branch) {
    try {
      const saved = JSON.parse(localStorage.getItem(ownerLocationKey(branch)) || 'null');
      return { paused: saved?.orderPause === true, pickupPaused: saved?.pickupPaused === true, deliveryPaused: saved?.deliveryPaused === true };
    } catch {
      return {};
    }
  }

  function mount(main) {
    const R = window.Restaurant;
    main.innerHTML = `<header class="rp-lead"><p>Ordering review</p><h1>Try a demo order</h1>
        <p>Choose sample dishes and review checkout, tracking, and the restaurant dashboard. The review uses simulated payments and messages.</p>
      </header>
      <div class="rp-tools"><div class="rp-actions">
        <a class="rp-btn rp-primary" href="${checkoutUrl}&amp;sample=1" data-rpx-pass>Start with a sample bag</a>
        <a class="rp-btn" href="owner-dashboard.html" data-rpx-pass>Review owner dashboard</a>
        <a class="rp-btn" href="${checkoutUrl}&amp;view=flow" data-rpx-pass>Review order flow</a>
        <a class="rp-btn" href="final-pages.html?view=menu" data-rpx-pass>Restaurant menu</a>
      </div></div>
      <section class="rp-cols" aria-label="Demo dishes">${demoDishes.filter(dish => !dish.extra).map(dish => `<article class="rp-card">
        <img src="resimages/${dish.photo}.webp" alt="" loading="lazy" width="800" height="800">
        <p class="rp-kicker">Demo dish</p><h2>${dish.name}</h2><p>${dish.description}</p>
        <div class="rp-actions"><strong>${escape(R.money(dish.price))}</strong>
          <a class="rp-btn" href="${checkoutUrl}&amp;dish=${dish.id}" data-rpx-pass>Try ${dish.name}</a>
        </div>
      </article>`).join('')}</section>`;
  }

  return { menuUrl, checkoutUrl, demoDishes, passBag, takeBag, saveOwnerSession, readOwnerSession, ownerLocationKey, ownerOrderingPolicy, mount, sessionKey };
})();
