/* Guest accounts on the website: sign in, join, sign out, and the session the account menu reads.
   PREVIEW: there is no customer server yet. The account is kept on this device (localStorage) and the password is "palace".
   A real sign-in checks the server and sets a secure session; window.RestaurantCustomer keeps the same shape, so
   restaurant-ordering.js (the account menu) and website-guest-dashboard.js (the My Palace pages) need no change then. */
(() => {
  const R = window.Restaurant;
  if (!R) return;
  const SESSION = 'palace-guest-session', DATA = 'palace-guest-data', PASSWORD = 'palace';
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { if (value == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* This visit only. */ } };
  const TABS = ['dashboard', 'profile', 'events', 'rewards', 'gift-cards', 'orders'];
  // Full addresses: the account menu only follows http(s) links.
  const page = (tab = 'dashboard') => new URL('final-pages.html?view=account' + (tab !== 'dashboard' ? '&tab=' + tab : '')
    + (R.preview ? '&preview=1' : ''), location.href).href;
  // The sample account opens with orders, rewards and gift cards to look at (website-guest-dashboard.js seeds them).
  const SAMPLE = { firstName: 'Priya', lastName: 'Mehta', email: 'priya.mehta@example.com', phone: '(917) 555-0142', since: '2023-04-08', sample: true };

  const current = () => { const kept = read(SESSION, null); return kept?.firstName ? kept : null; };
  function apply() {
    const kept = current();
    window.RestaurantCustomer = kept ? {
      authenticated: true, tenantId: R.data.id, palaceGuest: true,
      firstName: kept.firstName, lastName: kept.lastName || '', email: kept.email || '', sample: Boolean(kept.sample),
      links: Object.fromEntries(TABS.map(tab => [tab, page(tab)])),
      signOut: async () => signOut()
    } : null;
  }
  function announce() { apply(); document.dispatchEvent(new CustomEvent('palace:guest', { detail: current() })); }
  function start(profile) {
    const kept = { ...profile, since: profile.since || new Date().toISOString().slice(0, 10) };
    write(SESSION, kept);
    // One account's details stay with it: signing in as someone else starts from their own.
    if (read(DATA, {}).owner !== kept.email) write(DATA, { owner: kept.email });
    announce();
  }
  function signOut() { write(SESSION, null); announce(); }

  /* ---------- the sign-in window ---------- */
  let dialog, mode = 'in', next = 'dashboard', stay = false;
  function draw(message = '') {
    const join = mode === 'join';
    dialog.innerHTML = `<form method="dialog" class="gs-x"><button type="submit" aria-label="Close sign in">${icon('x')}</button></form>
      <header class="gs-head">
        <img class="brand-mark" src="resimages/rip/logo.webp" width="1400" height="1008" alt="Royal India Palace">
        <h2 id="gsTitle">${join ? 'Join the Palace' : 'Welcome back'}</h2>
        <p>${join ? `Earn ${e(money(R.data.rewards?.back))} back on every ${e(money(R.data.rewards?.spend))}, keep your gift cards and reorder in a tap.` : 'Sign in to see your rewards, gift cards and orders.'}</p>
      </header>
      <div class="gs-tabs" role="tablist" aria-label="Sign in or join">
        <button type="button" role="tab" aria-selected="${!join}" data-gs-mode="in">Sign in</button>
        <button type="button" role="tab" aria-selected="${join}" data-gs-mode="join">Create account</button>
      </div>
      <form class="gs-form" novalidate>
        ${join ? `<div class="gs-two"><label>First name<input name="first" autocomplete="given-name" required maxlength="40"></label>
          <label>Last name<input name="last" autocomplete="family-name" maxlength="40"></label></div>` : ''}
        <label>Email or mobile number<input name="who" autocomplete="username" required maxlength="80" inputmode="email"></label>
        <label>Password<input name="pass" type="password" autocomplete="${join ? 'new-password' : 'current-password'}" required maxlength="80"></label>
        <p class="gs-error" role="alert">${e(message)}</p>
        <button class="gs-btn gs-solid" type="submit">${join ? 'Create my account' : 'Sign in'}</button>
        ${join ? '' : '<button class="gs-btn" type="button" data-gs-sample>Use the sample account</button>'}
        <p class="gs-fine"><b>Preview</b> · Nothing is sent anywhere: your account stays on this device.
          ${join ? 'Choose any password of 6 or more characters.' : `Sign in with any email and the password <b>${PASSWORD}</b>.`}</p>
      </form>`;
  }
  const money = minor => minor == null ? '' : R.money(minor).replace(/\.00$/, '');
  function open(tab = 'dashboard', { join = false, here = false } = {}) {
    next = TABS.includes(tab) ? tab : 'dashboard';
    stay = here;
    mode = join ? 'join' : 'in';
    if (current()) { go(); return; }
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'gs-dialog';
      dialog.id = 'guestSignIn';
      dialog.setAttribute('aria-labelledby', 'gsTitle');
      document.body.append(dialog);
      dialog.addEventListener('click', click);
      dialog.addEventListener('submit', submit);
    }
    draw();
    document.querySelector('#customerAccount')?.removeAttribute('open');
    document.querySelectorAll('dialog[open]').forEach(other => { if (other !== dialog) other.close(); });
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('input')?.focus();
  }
  // After signing in: the page that was asked for. On the My Palace page itself it simply redraws.
  function go() {
    if (stay) return;
    location.assign(page(next));
  }
  function click(event) {
    if (event.target === dialog) { dialog.close(); return; }
    const tab = event.target.closest('[data-gs-mode]');
    if (tab) { mode = tab.dataset.gsMode; draw(); dialog.querySelector('input')?.focus(); }
    if (event.target.closest('[data-gs-sample]')) { start(SAMPLE); dialog.close(); go(); }
  }
  function submit(event) {
    if (!event.target.matches('.gs-form')) return;
    event.preventDefault();
    const form = event.target, data = Object.fromEntries(new FormData(form));
    const who = String(data.who || '').trim(), pass = String(data.pass || ''), first = String(data.first || '').trim();
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(who), phone = who.replace(/\D/g, '').length >= 10;
    const wrong = (name, text) => {
      form.querySelector('.gs-error').textContent = text;
      form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
      const field = form.elements[name];
      field.setAttribute('aria-invalid', 'true');
      if (name === 'pass') field.value = '';
      field.focus();
    };
    if (mode === 'join' && !first) return wrong('first', 'Please add your first name.');
    if (!email && !phone) return wrong('who', 'Enter an email address or a 10-digit mobile number.');
    if (mode === 'join' && pass.length < 6) return wrong('pass', 'Choose a password of at least 6 characters.');
    if (mode === 'in' && pass !== PASSWORD) return wrong('pass', `That password doesn’t match. In this preview it is “${PASSWORD}”.`);
    if (mode === 'join') start({ firstName: first, lastName: String(data.last || '').trim(), email: email ? who.toLowerCase() : '', phone: phone && !email ? who : '' });
    // Signing in with the sample address, or any other, opens the sample account under that name.
    else start({ ...SAMPLE, ...(email && who.toLowerCase() !== SAMPLE.email ? { email: who.toLowerCase(), firstName: nameFrom(who) } : {}) });
    dialog.close();
    go();
  }
  const nameFrom = who => { const word = who.split('@')[0].split(/[._\-+\d]/).find(Boolean) || 'Guest'; return word[0].toUpperCase() + word.slice(1, 20); };

  // Anything marked data-guest-sign-in opens the window (or the account, once signed in).
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-guest-sign-in]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    link.closest('dialog[open]')?.close();
    open(link.dataset.guestSignIn || 'dashboard', { join: link.dataset.guestJoin != null });
  });

  // "Show my rewards", "my gift cards", "my orders": the ask bar and the chat take a guest to their account.
  const ASKS = [[/\b(?:my )?gift ?cards? balance\b|\bmy gift ?cards?\b/i, 'gift-cards'], [/\bmy (?:rewards?|points)\b|\brewards? balance\b/i, 'rewards'],
    [/\bmy (?:orders?|order history)\b|\border history\b|\breorder\b/i, 'orders'], [/\bmy (?:profile|details|addresses)\b/i, 'profile'],
    [/\bmy (?:account|dashboard)\b|\bsign ?in\b|\blog ?in\b/i, 'dashboard']];
  function heard(text) {
    const tab = ASKS.find(([is]) => is.test(String(text || '')))?.[1];
    if (!tab) return;
    if (current()) location.assign(page(tab)); else open(tab);
  }
  document.addEventListener('final:said', event => heard(event.detail));
  document.addEventListener('submit', event => { if (event.target.matches?.('#palaceChat .sx-say')) heard(event.target.elements.message?.value || ''); }, true);

  apply();
  window.PalaceGuest = { current, open, signOut, page, sample: SAMPLE, TABS, read: () => read(DATA, {}), save: value => write(DATA, { ...value, owner: current()?.email }) };
})();
