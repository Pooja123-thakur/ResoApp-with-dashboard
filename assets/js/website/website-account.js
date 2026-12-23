/* "Notifications & privacy" in the guest account menu (blueprint 17.1, 23.3).
   Guests choose how they hear about orders, agree to offers per channel, download their data or ask to delete it.
   Choices are kept on this device; a delete request also appears in the restaurant's dashboard (Customers → Privacy Requests). */
(() => {
  const KEY = 'palace-guest-prefs';
  const REQUESTS = 'palace-privacy-requests';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const read = () => { try { return { updates: 'sms', marketing: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { updates: 'sms', marketing: {} }; } };
  const write = prefs => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* This visit only. */ } };
  const when = iso => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const CHANNELS = [['email', 'Email'], ['sms', 'Text message'], ['whatsapp', 'WhatsApp'], ['push', 'App notifications']];
  let dialog;

  const style = document.createElement('style');
  style.textContent = `.pv-dialog .order-dialog-inner{max-width:560px}
.pv-dialog fieldset{border:1px solid var(--line,#d8cfc2);border-radius:var(--surface-radius,10px);padding:12px 14px;margin:0 0 14px}
.pv-dialog legend{font-weight:700;padding:0 6px}
.pv-dialog .pv-opt{display:flex;align-items:center;gap:10px;padding:6px 0;font-size:15px}
.pv-dialog .pv-opt input{width:18px;height:18px;accent-color:var(--action-bg,#7a2135)}
.pv-dialog .pv-opt small{margin-left:auto;opacity:.75;font-size:13px}
.pv-dialog .pv-note{font-size:13.5px;opacity:.85;margin:6px 0 0}
.pv-dialog .pv-danger{border-color:color-mix(in srgb,#a4132a 45%,transparent)}
.pv-dialog .pv-done{padding:10px 12px;border-radius:8px;background:color-mix(in srgb,#137a2b 14%,transparent);margin:0 0 12px}
.pv-dialog .rp-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}`;
  document.head.append(style);

  function body(state = '') {
    const prefs = read();
    const consent = id => prefs.marketing[id];
    return `<button type="button" class="order-close" data-pv-close aria-label="Close notifications and privacy"><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>
      <h2 id="pvTitle">Notifications & privacy</h2>
      <p>Choose how we contact you. You can change this any time.</p>
      ${state === 'saved' ? '<p class="pv-done" role="status">Saved.</p>' : ''}
      ${state === 'deleted' ? '<p class="pv-done" role="status"><strong>Request received.</strong> We’ll delete your account and confirm by email within 30 days. Receipts are kept for tax records, without your name.</p>' : ''}
      <form id="pvForm">
        <fieldset><legend>Order updates</legend>
          ${[['sms', 'Text message'], ['email', 'Email'], ['whatsapp', 'WhatsApp'], ['push', 'App notification'], ['none', 'Only on the tracking page']].map(([id, name]) =>
            `<label class="pv-opt"><input type="radio" name="updates" value="${id}"${prefs.updates === id ? ' checked' : ''}> ${name}</label>`).join('')}
          <p class="pv-note">Only about orders you place. Never offers.</p>
        </fieldset>
        <fieldset><legend>Offers & news</legend>
          ${CHANNELS.map(([id, name]) => `<label class="pv-opt"><input type="checkbox" name="mk-${id}"${consent(id) ? ' checked' : ''}> ${name}<small>${consent(id) ? 'Agreed ' + esc(when(consent(id))) : 'Off'}</small></label>`).join('')}
          <p class="pv-note">We only send offers where you’ve agreed. Reply STOP to any text to stop texts.</p>
        </fieldset>
        <div class="rp-actions"><button class="rp-btn rp-primary" type="submit">Save choices</button></div>
      </form>
      <fieldset style="margin-top:16px"><legend>Your data</legend>
        <p class="pv-note">Get a copy of what we keep about you: profile, orders, bookings, points and your choices above.</p>
        <div class="rp-actions"><button type="button" class="rp-btn" data-pv-export>Download my data</button></div>
      </fieldset>
      <fieldset class="pv-danger"><legend>Delete my account</legend>
        ${state === 'confirm' ? `<p>This deletes your profile, saved addresses, favorites, points and marketing choices. It can’t be undone. Receipts stay for tax records, without your name.</p>
          <div class="rp-actions"><button type="button" class="rp-btn rp-primary" data-pv-delete-yes>Yes, delete my account</button><button type="button" class="rp-btn" data-pv-cancel>Keep my account</button></div>`
          : `<p class="pv-note">Removes your account and personal details from Royal India Palace.</p><div class="rp-actions"><button type="button" class="rp-btn" data-pv-delete>Delete my account…</button></div>`}
      </fieldset>`;
  }
  function open(state = '') {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'rp-dialog order-dialog pv-dialog';
      dialog.setAttribute('aria-labelledby', 'pvTitle');
      dialog.innerHTML = '<div class="order-dialog-inner"></div>';
      document.body.append(dialog);
      dialog.addEventListener('click', click);
      dialog.addEventListener('submit', submit);
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    }
    dialog.querySelector('.order-dialog-inner').innerHTML = body(state);
    if (!dialog.open) dialog.showModal();
    (dialog.querySelector('.pv-done,[data-pv-delete-yes]') || dialog.querySelector('input'))?.focus?.();
  }
  function submit(event) {
    if (event.target.id !== 'pvForm') return;
    event.preventDefault();
    const data = new FormData(event.target), prefs = read();
    prefs.updates = String(data.get('updates') || 'sms');
    for (const [id] of CHANNELS) prefs.marketing[id] = data.get('mk-' + id) ? (prefs.marketing[id] || new Date().toISOString()) : null;
    write(prefs);
    open('saved');
  }
  function click(event) {
    if (event.target.closest('[data-pv-close]')) dialog.close();
    if (event.target.closest('[data-pv-delete]')) open('confirm');
    if (event.target.closest('[data-pv-cancel]')) open();
    if (event.target.closest('[data-pv-export]')) {
      let orders = [];
      try { orders = (JSON.parse(localStorage.getItem('palace-order-layout') || '{}').orders || []).map(order => ({ id: order.id, method: order.method, total: order.cost?.total / 100, placed: new Date(order.createdAt).toISOString(), items: order.lines?.map(line => `${line.quantity}× ${line.name}`) })); } catch { orders = []; }
      const file = { restaurant: 'Royal India Palace', exported: new Date().toISOString(), choices: read(), orders, language: localStorage.getItem('palace-lang') || 'en' };
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
      link.download = 'royal-india-palace-my-data.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    }
    if (event.target.closest('[data-pv-delete-yes]')) {
      try {
        const list = JSON.parse(localStorage.getItem(REQUESTS) || '[]');
        list.push({ id: 'PR-W' + String(Date.now()).slice(-4), kind: 'delete', via: 'Website', guest: window.RestaurantCustomer?.firstName || 'Website guest', contact: '—', received: new Date().toISOString().slice(0, 10) });
        localStorage.setItem(REQUESTS, JSON.stringify(list.slice(-20)));
      } catch { /* The confirmation still shows. */ }
      write({ updates: 'none', marketing: {} });
      open('deleted');
    }
  }
  // The account menu is redrawn by restaurant-ordering.js; keep the entry in it, just above Sign Out.
  function addEntry() {
    const menu = document.querySelector('#customerAccountMenu');
    if (!menu || menu.querySelector('[data-pv-open]')) return;
    const signOut = menu.querySelector('[data-account-sign-out]');
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.pvOpen = ''; button.setAttribute('aria-haspopup', 'dialog'); button.innerHTML = (document.getElementById('gd-bell') ? '<svg class="ico" aria-hidden="true"><use href="#gd-bell"/></svg>' : '') + '<span>Notifications & privacy</span>';
    menu.insertBefore(button, signOut || null);
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-pv-open]')) return;
    document.querySelector('#customerAccount')?.removeAttribute('open');
    open();
  });
  const start = () => {
    addEntry();
    const menu = document.querySelector('#customerAccountMenu');
    if (menu) new MutationObserver(addEntry).observe(menu, { childList: true });
    else new MutationObserver((_, observer) => { if (document.querySelector('#customerAccountMenu')) { observer.disconnect(); start(); } }).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PalaceAccountPrivacy = { open };
})();
