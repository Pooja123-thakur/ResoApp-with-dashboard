/* The guest checkout wears the website's published color set (website-looks.js), so menu and checkout always match. */
(() => {
  const looks = window.WebsiteLooks || {};
  let id = new URLSearchParams(location.search).get('look');
  if (!Object.hasOwn(looks, id)) {
    try { id = localStorage.getItem('royal-india-final-colors'); } catch { id = ''; }
    id = window.PalaceFestivals?.lookFor(id) ?? id; // house colors, unless the owner turned festival colors on
  }
  const c = looks[Object.hasOwn(looks, id) ? id : 'navy'];
  if (!c) return;
  const root = document.documentElement;
  root.dataset.look = Object.hasOwn(looks, id) ? id : 'navy';
  Object.entries({
    '--navy': c.deep, '--navy-2': c.ink, '--navy-3': c.accent, '--brass': c.gold, '--brass-2': c.mark,
    '--ivory': c.bg, '--card': c.card, '--ink': c.ink, '--text': c.text, '--cta': c.cta, '--cta-hover': c.hover, '--accent': c.accent
  }).forEach(([name, value]) => root.style.setProperty(name, value));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.deep);
})();
