/* Browser-side chooser for a restaurant's configured, provider-hosted ordering. */
(() => {
  const R = window.Restaurant;
  const review = window.RestaurantReview;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const label = { delivery: 'Delivery', pickup: 'Pickup' };
  const description = { delivery: 'Delivered to your doorstep.', pickup: 'Collect from your preferred restaurant location.' };
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const webUrl = value => {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  };
  const methodsFor = branch => Object.fromEntries(Object.entries(R.orderingMethods(branch)).filter(([,method]) => webUrl(method.url)));
  const orderTrigger = $('#orderOnline');
  if (!orderTrigger) return;
  const orderDialog = $('#orderDialog');
  const orderForm = $('#orderForm');
  const orderMethods = $('#orderMethods');
  const orderDetails = $('#orderDetails');
  const orderNotice = $('#orderNotice');
  const orderContinue = $('#orderContinue');
  /* Without a provider-hosted ordering link, ordering happens on this site: menu → bag → checkout. */
  orderContinue.insertAdjacentHTML('afterend', '<span class="order-local" hidden></span>');
  const orderLocal = orderForm.querySelector('.order-local');
  function paintLocal(show) {
    orderLocal.hidden = !show;
    if (!show) return;
    const items = R.bag.filter(line => line.dishId).reduce((sum, line) => sum + line.quantity, 0);
    orderLocal.innerHTML = items
      ? `<a class="rp-btn rp-primary" href="order-flow.html?from=website" data-rpx-pass>Go to checkout · ${items} ${items === 1 ? 'item' : 'items'}</a><a class="rp-btn" href="restaurant.html?view=menu" data-rpx-pass>Add more dishes</a>`
      : `<a class="rp-btn rp-primary" href="restaurant.html?view=menu" data-rpx-pass>Start your order</a>`;
  }
  let branch = null;
  let method = '';

  function showMethods() {
    const available = methodsFor(branch);
    const hasMethods = Object.keys(available).length > 0;
    orderMethods.closest('fieldset').hidden = !hasMethods;
    orderContinue.hidden = !hasMethods;
    orderMethods.innerHTML = Object.keys(available).map(key =>
      `<label class="order-method">
        <input class="sr-only" type="radio" name="method" value="${key}" ${method === key ? 'checked' : ''}>
        <span><span class="order-method-top">${icon(key === 'delivery' ? 'delivery' : 'bag')}<i aria-hidden="true"></i></span><strong>${label[key]}</strong><small>${description[key]}</small></span>
      </label>`).join('');
    showDetails(available[method]);
  }

  function showDetails(settings) {
    orderContinue.disabled = !settings;
    orderNotice.textContent = settings ? ''
      : Object.keys(methodsFor(branch)).length ? '' : 'Pick your dishes from the menu, then check out for pickup, curbside or delivery.';
    paintLocal(!Object.keys(methodsFor(branch)).length);
    if (!settings) { orderDetails.replaceChildren(); return; }
    const pickup = method === 'pickup';
    const hours = settings.schedule.state === 'unknown'
      ? 'Restaurant hours today · ' + R.status(branch).today
      : (pickup ? 'Pickup' : 'Delivery') + ' hours today · ' + settings.schedule.today;
    orderDetails.innerHTML = `<div class="order-location"><strong>${escape(branch.name)}</strong>
      <address>${escape(R.address(branch))}</address><span>${escape(hours)}</span></div>` +
      (!pickup && settings.postalCodes?.length ? `<div class="order-postal">
        <label>Delivery ZIP or postal code<input name="deliveryPostal" autocomplete="postal-code" maxlength="16" required></label>
        <button class="rp-btn" type="button" data-check-delivery>Check availability</button></div>` : '');
    orderNotice.textContent = pickup
      ? 'Choose a pickup time on the ordering page.'
      : 'Enter your delivery address on the ordering page to confirm availability.';
  }

  orderTrigger.addEventListener('click', () => {
    branch = R.branch || R.branches[0];
    method = '';
    orderForm.querySelector('.order-branch-field')?.remove();
    if (R.branches.length > 1) {
      orderForm.insertAdjacentHTML('afterbegin', `<label class="order-branch-field">Restaurant location
        <select name="orderBranch">${R.branches.map(item =>
          `<option value="${escape(item.id)}" ${item.id === branch?.id ? 'selected' : ''}>${escape(item.name)}</option>`).join('')}</select></label>`);
    }
    showMethods();
    orderDialog.showModal();
  });

  orderForm.addEventListener('change', event => {
    if (event.target.name === 'orderBranch') {
      branch = R.branches.find(item => item.id === event.target.value);
      if (!methodsFor(branch)[method]) method = '';
      showMethods();
    } else if (event.target.name === 'method') {
      method = event.target.value;
      showDetails(methodsFor(branch)[method]);
    }
  });
  const normalizePostal = value => value.trim().toUpperCase().replace(/\s/g, '').replace(/^(\d{5})-\d{4}$/, '$1');
  function screenDelivery(settings) {
    const postal = orderForm.elements.deliveryPostal;
    if (!postal) return true;
    if (!postal.reportValidity()) return false;
    const eligible = settings.postalCodes.some(value => normalizePostal(String(value)) === normalizePostal(postal.value));
    orderNotice.textContent = eligible
      ? 'This postal code is in the listed delivery area. Confirm your exact address on the ordering page.'
      : 'This postal code is outside the listed delivery area. Choose pickup or try another location.';
    return eligible;
  }
  orderForm.addEventListener('click', event => {
    if (event.target.closest('[data-check-delivery]')) {
      const settings = methodsFor(branch)[method];
      if (settings) screenDelivery(settings);
    }
  });
  orderForm.addEventListener('submit', event => {
    event.preventDefault();
    const settings = methodsFor(branch)[method];
    if (!settings) {
      method = '';
      showMethods();
      orderNotice.textContent = 'That ordering method is currently unavailable. Choose another option.';
      return;
    }
    if (method === 'delivery' && !screenDelivery(settings)) return;
    location.assign(webUrl(settings.url));
  });

  const trackingDialog = $('#trackingDialog');
  const account = $('#customerAccount');
  const accountSummary = account.querySelector('summary');
  const accountMenu = $('#customerAccountMenu');
  const pageRoute = 'restaurant.html?view=contact' + (R.preview ? '&preview=1' : '');
  // Dashboard, profile, rewards and gift cards are always listed. Signed out, they lead through sign-in (website-guest.js).
  const accountLinks = [['My Dashboard','dashboard','dashboard'],['My Profile','profile','user'],['Rewards','rewards','nav-rewards'],['Gift Cards','gift-cards','nav-gift-cards'],['My Orders','orders','bag'],['Track Order','tracking','clock']];
  const session = () => {
    const customer = window.RestaurantCustomer;
    return customer?.authenticated === true && customer.tenantId === R.data.id ? customer : null;
  };
  const accountLink = (name, url, glyph) => url ? `<a href="${escape(url)}" data-rpx-pass>${icon(glyph)}<span>${name}</span></a>` : '';

  function paintAccount() {
    const active = R.branch;
    const customer = session();
    const firstName = typeof customer?.firstName === 'string' && customer.firstName.trim();
    $('#customerAccountLabel').textContent = firstName ? 'Hi, ' + firstName : customer ? 'My account' : 'Sign In / Join';
    const guest = window.PalaceGuest;
    const head = customer ? (guest?.menuHead?.() || '')
      : guest ? '<button type="button" class="account-join" data-guest-sign-in="dashboard">Sign In / Join</button>' : '';
    accountMenu.innerHTML = head + accountLinks.map(([name, key, glyph]) => {
      if (key === 'tracking') return `<button type="button" data-track-order ${active?.trackingEnabled === false ? 'disabled' : ''}>${icon(glyph)}<span>${name}</span></button>`;
      return accountLink(name, webUrl(customer?.links?.[key]), glyph)
        || `<button type="button" data-account-access="${key}" aria-haspopup="dialog">${icon(glyph)}<span>${name}</span></button>`;
    }).join('') + (customer || !guest ? `<button type="button" data-account-sign-out ${typeof customer?.signOut === 'function' ? '' : 'disabled'}>${icon('arrow')}<span>Sign Out</span></button>` : '');
  }
  document.addEventListener('palace:guest', paintAccount);

  function showAccountDialog(title, description, links) {
    account.open = false;
    $('#trackingTitle').textContent = title;
    $('#trackingDescription').textContent = description;
    $('#trackingActions').innerHTML = links.map(([name, url], index) =>
      `<a class="rp-btn${index === 0 ? ' rp-primary' : ''}" href="${escape(url)}" data-rpx-pass>${name}</a>`).join('');
    trackingDialog.showModal();
  }

  accountMenu.addEventListener('click', async event => {
    if (event.target.closest('[data-track-order]')) {
      const trackingUrl = webUrl(R.branch?.trackingUrl || session()?.links?.tracking);
      if (trackingUrl) { location.assign(trackingUrl); return; }
      const phone = R.branch?.phone;
      const links = [['Track my order', 'order-flow.html?view=track'], ...(phone ? [['Call for order support', 'tel:' + phone]] : [])];
      showAccountDialog('Track Order', 'For an existing order, use the tracking link in your confirmation. For help, have your order number ready.',
        [...links, ['Contact the restaurant', pageRoute]]);
    } else if (event.target.closest('[data-account-access]')) {
      const access = event.target.closest('[data-account-access]');
      if (window.PalaceGuest && !session()) { account.open = false; window.PalaceGuest.open(access.dataset.accountAccess); return; }
      const signIn = webUrl(R.branch?.accountUrl || R.data.accountUrl);
      const orderingUrl = webUrl(R.branch?.orderUrl);
      const links = signIn ? [['Sign In / Join', signIn]] : orderingUrl ? [['Open online ordering', orderingUrl]] : [];
      const copy = session() ? 'This option is unavailable for your account right now.'
        : signIn ? 'Sign in to access this account option.' : 'Customer accounts are not connected on this site.';
      showAccountDialog(access.textContent, copy, [...links, ['Contact the restaurant', pageRoute]]);
    } else if (event.target.closest('[data-account-sign-out]')) {
      try {
        await session()?.signOut();
        account.open = false;
        paintAccount();
        accountSummary.focus();
      } catch {
        event.target.textContent = 'Retry Sign Out';
      }
    }
  });
  account.addEventListener('toggle', () => { if (account.open) paintAccount(); });
  account.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !account.open) return;
    event.stopPropagation();
    account.open = false;
    accountSummary.focus();
  });
  document.addEventListener('click', event => { if (account.open && !account.contains(event.target)) account.open = false; });
  account.addEventListener('focusout', event => {
    if (event.relatedTarget && !account.contains(event.relatedTarget)) account.open = false;
  });
  [orderDialog, trackingDialog].forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-close-order]')) dialog.close();
    });
  });
  trackingDialog.addEventListener('close', () => accountSummary.focus({ preventScroll:true }));
  document.addEventListener('restaurant:branch', paintAccount);
  document.addEventListener('restaurant:customer', paintAccount);
  paintAccount();
})();
