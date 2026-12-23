/* Speak to MenuAssist and the Palace host (blueprint 18.1, voice ordering).
   Adds a microphone to every chat box when the browser can turn speech into text (Chrome, Edge, Safari).
   What was heard goes into the box and is sent, so the guest sees exactly what the assistant received. */
(() => {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) return;
  const style = document.createElement('style');
  style.textContent = `.sx-say .sx-mic{display:inline-grid;place-items:center;width:44px;min-width:44px;height:44px;border-radius:50%;border:1px solid var(--line,#ccc);background:transparent;color:inherit;cursor:pointer;flex:none}
.sx-say .sx-mic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
.sx-say .sx-mic[aria-pressed="true"]{background:var(--action-bg,#7a2135);color:var(--on-photo,#fff);border-color:transparent;animation:sxMic 1.2s ease-in-out infinite}
@keyframes sxMic{50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--action-bg,#7a2135) 25%,transparent)}}
@media (prefers-reduced-motion:reduce){.sx-say .sx-mic[aria-pressed="true"]{animation:none}}`;
  document.head.append(style);
  let active = null;
  const lang = () => ({ hi: 'hi-IN', es: 'es-US', pa: 'pa-IN', fr: 'fr-FR' })[window.PalaceLanguage?.get?.()] || 'en-US';
  function add(form) {
    if (form.querySelector('.sx-mic')) return;
    const input = form.querySelector('input[name="message"]');
    if (!input) return;
    const mic = document.createElement('button');
    mic.type = 'button';
    mic.className = 'sx-mic';
    mic.setAttribute('aria-pressed', 'false');
    mic.setAttribute('aria-label', 'Speak instead of typing');
    mic.title = 'Speak instead of typing';
    mic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
    form.insertBefore(mic, form.querySelector('[type="submit"]'));
    mic.addEventListener('click', () => {
      if (active) { active.stop(); return; }
      const listen = new Speech();
      listen.lang = lang();
      listen.interimResults = true;
      listen.maxAlternatives = 1;
      const before = input.placeholder;
      active = listen;
      mic.setAttribute('aria-pressed', 'true');
      mic.setAttribute('aria-label', 'Stop listening');
      input.placeholder = 'Listening…';
      let heard = '';
      listen.onresult = event => {
        heard = Array.from(event.results).map(result => result[0].transcript).join(' ').trim();
        input.value = heard.slice(0, 400);
      };
      listen.onerror = event => {
        input.placeholder = event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'Microphone is blocked. Allow it in your browser, or type.' : 'Didn’t catch that. Try again or type.';
      };
      listen.onend = () => {
        active = null;
        mic.setAttribute('aria-pressed', 'false');
        mic.setAttribute('aria-label', 'Speak instead of typing');
        if (input.placeholder === 'Listening…') input.placeholder = before;
        if (heard) form.requestSubmit();
        input.focus();
      };
      try { listen.start(); } catch { active = null; mic.setAttribute('aria-pressed', 'false'); }
    });
  }
  const scan = () => document.querySelectorAll('form.sx-say').forEach(add);
  const start = () => { scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
