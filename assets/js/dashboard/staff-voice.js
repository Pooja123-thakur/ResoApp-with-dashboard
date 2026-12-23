/* Speak instead of typing, for the dashboard: chefs with busy hands say "228 ready" and the order moves on.
   Used by the Ask AI bar (owner-dashboard.js) and by the kitchen display and order board (restaurant-ordering-mockups.js).
   Works where the browser turns speech into text (Chrome, Edge, Safari). Replies are spoken back so the cook
   hears what changed without looking up; while a reply plays the microphone ignores what it hears, so the
   reply itself is never taken as a new command. */
(() => {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  let session = null;
  let quietUntil = 0;
  const talking = () => Date.now() < quietUntil || Boolean(window.speechSynthesis?.speaking);

  /* One phrase (tap to talk), or keep listening (hands-free) until stop() is called.
     onHeard gets the words as they come in; onPhrase gets each finished phrase; onState gets
     'listening' | 'idle' | 'blocked' | 'missed'. */
  function listen({ continuous = false, onHeard = () => {}, onPhrase = () => {}, onState = () => {} } = {}) {
    if (!Speech) { onState('unsupported'); return false; }
    stop();
    const rec = new Speech();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = continuous;
    rec.maxAlternatives = 1;
    const mine = { rec, continuous, heardAny: false, onState };
    session = mine;
    rec.onresult = event => {
      if (talking()) return;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const words = event.results[i][0].transcript.trim();
        if (!words) continue;
        mine.heardAny = true;
        onHeard(words);
        if (event.results[i].isFinal) onPhrase(words);
      }
    };
    rec.onerror = event => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') { mine.blocked = true; onState('blocked'); }
    };
    rec.onend = () => {
      if (session !== mine) return;
      // Hands-free: the browser stops after a pause, so start again until the cook turns it off.
      if (mine.continuous && !mine.blocked) { try { rec.start(); return; } catch { /* fall through and stop */ } }
      session = null;
      onState(mine.blocked ? 'blocked' : mine.heardAny ? 'idle' : 'missed');
    };
    try { rec.start(); } catch { session = null; onState('idle'); return false; }
    onState('listening');
    return true;
  }

  function stop() {
    const current = session;
    if (!current) return;
    session = null;
    try { current.rec.stop(); } catch { /* already stopped */ }
    current.onState('idle');
  }

  function speak(text) {
    if (!text || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      window.speechSynthesis.cancel();
      const line = new SpeechSynthesisUtterance(String(text).slice(0, 220));
      line.lang = 'en-US';
      line.rate = 1.05;
      // Rough length of the reply, plus a moment, so the microphone does not hear it.
      quietUntil = Date.now() + 900 + String(text).length * 70;
      line.onend = () => { quietUntil = Date.now() + 400; };
      window.speechSynthesis.speak(line);
    } catch { /* Speaking back is a nicety; the screen still shows the reply. */ }
  }

  window.StaffVoice = Object.freeze({ supported: Boolean(Speech), listen, stop, speak, get listening() { return Boolean(session); } });
})();
