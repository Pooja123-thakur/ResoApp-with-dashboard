/* Tells people when the connection drops, on the website, checkout and dashboard.
   Pages that must not send anything while offline (checkout) also listen for the 'online' and 'offline' events. */
(() => {
  if (window.__offlineBanner) return;
  window.__offlineBanner = true;
  const style = document.createElement('style');
  style.textContent = `.offline-banner{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:10px 16px;border-radius:999px;background:#14263a;color:#fff;font:500 14px/1.3 "Mukta",system-ui,sans-serif;box-shadow:0 6px 20px #0004}
.offline-banner[hidden]{display:none}.offline-banner::before{content:"";width:9px;height:9px;border-radius:50%;background:#f5a524;flex:none}.offline-banner.back::before{background:#38c172}`;
  document.head.append(style);
  const bar = document.createElement('div');
  bar.className = 'offline-banner';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');
  bar.hidden = true;
  let timer;
  const offlineText = () => document.documentElement.dataset.offlineText || 'You’re offline. You can keep looking; anything you send waits until you’re back online.';
  const show = (text, back) => {
    clearTimeout(timer);
    bar.textContent = text;
    bar.classList.toggle('back', back);
    bar.hidden = false;
    if (back) timer = setTimeout(() => { bar.hidden = true; }, 3500);
  };
  const ready = () => {
    document.body.append(bar);
    if (!navigator.onLine) show(offlineText(), false);
  };
  addEventListener('offline', () => show(offlineText(), false));
  addEventListener('online', () => show('Back online.', true));
  if (document.body) ready(); else document.addEventListener('DOMContentLoaded', ready);
})();
