/* Website Builder and Theme & Branding.
   The preview is the real website (index.html) in a frame, so the owner always sees exactly what guests see.
   The owner changes only what the website really supports:
   - the color set: one of the website's ten sets (website-looks.js), the same list the website and checkout use;
   - the homepage sections: order and show/hide for the six sections the homepage can rearrange.
   Drafts are shown with index.html?preview=1&look=…; Publish makes them live for every visitor of this browser demo. */
(() => {
  const S = window.OwnerSuite;
  const LOOKS = window.WebsiteLooks || {};
  const { esc, icon, action, link, pill, panel, page, tabs, empty, ui, modal, close } = S;
  const SITE = 'restaurant:' + (window.RestaurantData?.id || 'royal-india-palace') + ':';
  const LOOK_KEY = 'royal-india-final-colors';
  const STORE = 'palace-website-builder';
  const HOUSE = 'navy';
  // The homepage sections restaurant-home.js can reorder or hide, with where their content is edited.
  const SECTIONS = [
    ['signature', 'Signature dishes', 'A carousel of the dishes the kitchen is proudest of.', 'food', ['menu', 'Edit dishes in Menu']],
    ['rooms', 'Dining rooms & experiences', 'Dining rooms, cuisines and the photo strip.', 'building', ['venues', 'Edit in Event spaces']],
    ['upcoming', 'Offers & events', 'Current offers, combo meals, rewards and gift cards.', 'tag', ['offers', 'Edit in Offers']],
    ['festivals', 'Festival calendar', 'Indian festivals and American holidays, with dates guests can add to their calendar.', 'calendar', ['festivals', 'Plan in Festival planner']],
    ['plan-events', 'Plan an event', 'Catering, banquets and the event planner.', 'cloche', ['events', 'Edit in Catering & events']],
    ['palace-gallery', 'Photo gallery', 'Photos of the restaurant and the food.', 'card', ['', '']],
    ['reviews', 'Guest reviews', 'Ratings and quotes from guests.', 'star', ['reviews', 'Edit in Reviews']]
  ];
  const sectionInfo = id => SECTIONS.find(row => row[0] === id);
  const PAGES = [['home', 'Home', 'index.html'], ['menu', 'Menu', 'restaurant.html?view=menu'], ['catering', 'Catering', 'restaurant.html?view=catering'],
    ['reservations', 'Reservations', 'restaurant.html?view=reservations'], ['locations', 'Locations & hours', 'restaurant.html?view=locations'], ['contact', 'Contact', 'restaurant.html?view=contact']];
  const DEVICES = { desktop: [1280, 'Desktop'], tablet: [820, 'Tablet'], mobile: [390, 'Phone'] };

  const readJson = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const liveLook = () => { let saved = ''; try { saved = localStorage.getItem(LOOK_KEY) || ''; } catch { /* House set. */ } return Object.hasOwn(LOOKS, saved) ? saved : HOUSE; };
  const liveSections = () => {
    const data = window.RestaurantData || {};
    const published = readJson(SITE + 'published', {}) || {};
    const order = (Array.isArray(published.sections) ? published.sections : data.sections || []).filter(id => sectionInfo(id));
    const hidden = Array.isArray(published.excludedSections) ? published.excludedSections : data.excludedSections || [];
    return [...new Set([...order, ...SECTIONS.map(row => row[0])])].map(id => ({ id, visible: !hidden.includes(id) }));
  };
  const snapshot = () => ({ look: liveLook(), sections: liveSections() });
  function model() {
    const saved = readJson(STORE, null);
    const live = snapshot();
    const valid = value => value && Object.hasOwn(LOOKS, value.look) && Array.isArray(value.sections) && value.sections.every(row => sectionInfo(row?.id));
    // A draft saved before a section existed gets the new section at its live place.
    const fill = draft => ({ ...draft, sections: [...draft.sections, ...live.sections.filter(row => !draft.sections.some(item => item.id === row.id))] });
    return { draft: valid(saved?.draft) ? fill(saved.draft) : live, live, versions: Array.isArray(saved?.versions) ? saved.versions.slice(0, 8) : [] };
  }
  let state = model();
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const changed = () => !same(state.draft, state.live);
  function persist() {
    writeJson(STORE, { draft: state.draft, versions: state.versions });
    // The website shows this draft only with ?preview=1 (restaurant-core.js). Other draft fields are kept.
    const draft = readJson(SITE + 'draft', {}) || {};
    draft.sections = state.draft.sections.map(row => row.id);
    draft.excludedSections = state.draft.sections.filter(row => !row.visible).map(row => row.id);
    writeJson(SITE + 'draft', draft);
  }
  const ensureDraft = () => {
    const draft = readJson(SITE + 'draft', null);
    if (!draft || !same(draft.sections, state.draft.sections.map(row => row.id))) persist();
  };

  const swatch = (c, size = '') => `<span class="wb-swatch ${size}" aria-hidden="true"><i style="background:${c.deep}"></i><i style="background:${c.bg}"></i><i style="background:${c.cta}"></i><i style="background:${c.gold}"></i></span>`;
  const previewSrc = () => {
    const target = PAGES.find(row => row[0] === (ui().sitePage || 'home')) || PAGES[0];
    const url = new URL(target[2], location.href);
    url.searchParams.set('preview', '1');
    url.searchParams.set('look', state.draft.look);
    return url.pathname.split('/').pop() + url.search;
  };
  function previewPanel() {
    const device = Object.hasOwn(DEVICES, ui().device) ? ui().device : 'desktop';
    const [width] = DEVICES[device];
    const tools = `<div class="wb-preview-tools">${tabs(Object.entries(DEVICES).map(([id, [, label]]) => [id, label, 'monitor']), device, 'device')}
      <label class="field wb-page-pick"><span class="os-sr">Page to preview</span><select data-wb-page>${PAGES.map(([id, label]) => `<option value="${id}"${id === (ui().sitePage || 'home') ? ' selected' : ''}>${label}</option>`).join('')}</select></label></div>`;
    setTimeout(fitPreview);
    return panel('Live preview', `<p class="wb-preview-note">${icon('monitor')}This is your real website${changed() ? ' with your unpublished changes' : ''}. Click around it like a guest would.</p>
      <div class="wb-frame ${device}" data-width="${width}"><iframe title="Website preview" src="${esc(previewSrc())}" loading="lazy" tabindex="0"></iframe></div>`, tools, 'wb-preview');
  }
  function fitPreview() {
    for (const frame of document.querySelectorAll('.wb-frame')) {
      const width = Number(frame.dataset.width) || 1280;
      const scale = Math.min(1, frame.clientWidth / width);
      const iframe = frame.querySelector('iframe');
      const height = Math.round(Math.max(560, Math.min(920, window.innerHeight - 220)) / scale);
      Object.assign(iframe.style, { width: width + 'px', height: height + 'px', transform: `scale(${scale})` });
      frame.style.height = Math.round(height * scale) + 'px';
    }
  }
  addEventListener('resize', () => requestAnimationFrame(fitPreview));

  function headerActions() {
    return pill(changed() ? 'Unpublished changes' : 'Live on your website', changed() ? 'gold' : 'green') +
      action('discard', 'Discard changes', '', { disabled: !changed() }) + link('index.html', 'Open live site') +
      action('publish', 'Publish', 'os-primary', { disabled: !changed() });
  }
  function colorsPanel(large = false) {
    return panel('Website colors', `<p class="os-subtle">Pick one of your website’s color sets. Buttons, headers and checkout change together, and every set is checked for easy reading.</p>
      <div class="wb-looks${large ? ' large' : ''}" role="radiogroup" aria-label="Website color set">${Object.entries(LOOKS).map(([id, c]) => `<button type="button" role="radio" class="wb-look" data-suite-action="look" data-value="${id}" aria-checked="${id === state.draft.look}">
        ${swatch(c, large ? 'lg' : '')}<span><strong>${esc(c.name)}</strong>${id === state.live.look ? '<small>Live now</small>' : id === HOUSE ? '<small>House colors</small>' : ''}</span></button>`).join('')}</div>`);
  }
  function sectionsPanel() {
    const rows = state.draft.sections;
    return panel('Homepage sections', `<p class="os-subtle">Choose the order of your homepage and hide what you don’t need. The welcome banner, menu and footer always stay.</p>
      <ol class="wb-sections">${rows.map((row, i) => {
        const [id, name, about, glyph, [target, label]] = sectionInfo(row.id);
        return `<li class="${row.visible ? '' : 'off'}"><span class="wb-order">${action('move', '↑', '', { 'data-value': id + ':-1', disabled: i === 0, 'aria-label': 'Move ' + name + ' up' })}${action('move', '↓', '', { 'data-value': id + ':1', disabled: i === rows.length - 1, 'aria-label': 'Move ' + name + ' down' })}</span>
          ${icon(glyph)}<span class="wb-section-text"><strong>${esc(name)}</strong><small>${esc(about)}</small>${target ? `<a href="owner-dashboard.html?page=${target}">${esc(label)} →</a>` : ''}</span>
          <button type="button" class="os-switch" role="switch" aria-checked="${row.visible}" aria-label="Show ${esc(name)} on the homepage" data-suite-action="toggle" data-value="${id}"><i></i></button></li>`;
      }).join('')}</ol>`);
  }
  // Festival touches (festivals.js): the website keeps your published colors; at Christmas and New Year a light snowfall
  // can drift over the pages. Festival colors are an option, off unless the owner turns them on. Dates: Festival planner.
  function festivalPanel() {
    const F = window.PalaceFestivals;
    if (!F) return '';
    const now = F.current(), next = F.upcoming().find(item => item !== now), on = F.followsFestivals(), snow = F.showsDecor();
    const toggle = (cmd, checked, label, title, note) => `<div class="wb-fest"><button type="button" class="os-switch" role="switch" aria-checked="${checked}" aria-label="${label}" data-suite-action="${cmd}"><i></i></button>
      <span><strong>${title}</strong><small>${note}</small></span></div>`;
    return panel('Festival touches', toggle('snow', snow, 'Show snowfall at Christmas and New Year', 'Snowfall at Christmas and New Year', snow ? 'On. A few slow gold and silver flakes from mid-December to January 1. Your colors stay the same.' : 'Off. No snowfall.')
      + toggle('festivals', on, 'Dress the website in each festival’s colors', 'Change the website colors for festivals', on ? 'On. In each festival’s week the website and checkout wear its colors, then go back to yours.' : 'Off. The website always wears the colors you publish.')
      + `<ul class="wb-fest-list">${[now, next].filter(Boolean).map(item => `<li><i style="background:${LOOKS[item.look]?.deep}"></i><span><strong>${esc(item.name)}</strong><small>${item === now ? 'Now' : 'Next'} · ${esc(F.label(item))}${item.decor === 'snow' ? ' · snowfall' : ''}</small></span></li>`).join('')}</ul>
      <a href="owner-dashboard.html?page=festivals">Open the Festival planner →</a>`);
  }
  function detailsPanel() {
    const data = window.RestaurantData || {};
    const branch = data.branches?.[0] || {};
    return panel('Shown on every page', `<ul class="wb-facts">
      <li>${icon('chef')}<span><small>Restaurant name</small><strong>${esc(data.name)}</strong></span></li>
      <li>${icon('pin')}<span><small>Address</small><strong>${esc([branch.street, branch.city].filter(Boolean).join(', '))}</strong></span><a href="owner-dashboard.html?page=locations">Edit</a></li>
      <li>${icon('clock')}<span><small>Hours</small><strong>Set in Locations &amp; hours</strong></span><a href="owner-dashboard.html?page=locations">Edit</a></li>
      <li>${icon('headset')}<span><small>Phone</small><strong>${esc(branch.phoneLabel || branch.phone || '')}</strong></span></li>
      <li>${icon('food')}<span><small>Menu &amp; prices</small><strong>${(data.dishes || []).length} dishes</strong></span><a href="owner-dashboard.html?page=menu">Edit</a></li></ul>`);
  }
  function versionsPanel() {
    return panel('Published versions', state.versions.length ? `<ul class="wb-versions">${state.versions.map((entry, i) => `<li><span><strong>${esc(LOOKS[entry.look]?.name || entry.look)}</strong><small>${esc(entry.at.slice(0, 16).replace('T', ' '))} · ${entry.sections.filter(row => row.visible).length} sections shown</small></span>${action('restore', 'Use again', '', { 'data-value': i })}</li>`).join('')}</ul>`
      : empty('Each time you publish, a copy is kept here so you can go back.'));
  }
  const steps = () => `<ol class="wb-steps"><li><b>1</b>Pick colors or arrange sections</li><li><b>2</b>Check the preview on desktop and phone</li><li><b>3</b>Press Publish</li></ol>`;
  const siteTabs = id => `<nav class="os-tabs suite-tabs" aria-label="Website">${[['website', 'Website builder', 'monitor'], ['branding', 'Theme & branding', 'spark'], ['site-settings', 'Pages & SEO', 'box'], ['app', 'Mobile app', 'monitor']]
    .map(([key, label, glyph]) => `<a href="owner-dashboard.html?page=${key}"${key === id ? ' aria-current="page"' : ''}>${icon(glyph)}${label}</a>`).join('')}</nav>`;

  function builder() {
    ensureDraft();
    return page('Website Builder', 'Change how your website looks. The preview on the right is your real website.', 'monitor', headerActions(),
      siteTabs('website') + steps() + `<div class="wb-grid"><div class="wb-controls">${sectionsPanel()}${colorsPanel()}${festivalPanel()}</div>${previewPanel()}</div>
      <div class="wb-grid-bottom">${detailsPanel()}${versionsPanel()}</div>`);
  }
  function branding() {
    ensureDraft();
    const c = LOOKS[state.draft.look] || LOOKS[HOUSE];
    const roles = [['deep', 'Header, footer & highlighted cards'], ['cta', 'Main buttons (Order, Book)'], ['gold', 'Second buttons & trim'], ['accent', 'Headings & links'], ['bg', 'Page background'], ['text', 'Text']];
    return page('Theme & Branding', 'Your website, checkout and emails share these colors and your logo.', 'spark', headerActions(),
      siteTabs('branding') + `<div class="wb-grid"><div class="wb-controls">${colorsPanel(true)}
        ${panel('Where each color is used', `<ul class="wb-roles">${roles.map(([key, label]) => `<li><i style="background:${c[key]}"></i><span><strong>${esc(label)}</strong><small>${esc(c[key])}</small></span></li>`).join('')}</ul>`)}
        ${panel('Logo & fonts', `<div class="wb-brand"><span class="wb-logo"><img src="resimages/rip/logo.webp" alt="Royal India Palace logo" width="120" height="86"></span><p>Your logo appears in the website header, checkout and receipts.</p></div>
          <p class="os-subtle">Fonts are part of the website template, so menus, prices and buttons stay easy to read on every phone.</p>`)}</div>${previewPanel()}</div>`);
  }

  function act(cmd, value) {
    if (cmd === 'device') { ui().device = value; S.env().refresh(); return; }
    if (cmd === 'snow' && window.PalaceFestivals) {
      const F = window.PalaceFestivals;
      F.setDecor(!F.showsDecor());
      S.env().say(F.showsDecor() ? 'Snowfall is on for Christmas and New Year.' : 'Snowfall is off.');
      S.env().refresh();
      return;
    }
    if (cmd === 'festivals' && window.PalaceFestivals) {
      const F = window.PalaceFestivals;
      F.setFollows(!F.followsFestivals());
      S.env().say(F.followsFestivals() ? 'The website will wear each festival’s colors in its week.' : 'Festival colors are off. The website keeps your colors.');
    }
    if (cmd === 'look' && Object.hasOwn(LOOKS, value)) { state.draft = { ...state.draft, look: value }; persist(); S.env().say(LOOKS[value].name + ' shown in the preview. Publish to make it live.'); }
    if (cmd === 'toggle') { state.draft.sections = state.draft.sections.map(row => row.id === value ? { ...row, visible: !row.visible } : row); persist(); }
    if (cmd === 'move') {
      const [id, step] = String(value).split(':');
      const rows = [...state.draft.sections], from = rows.findIndex(row => row.id === id), to = from + Number(step);
      if (from >= 0 && to >= 0 && to < rows.length) { const [row] = rows.splice(from, 1); rows.splice(to, 0, row); state.draft.sections = rows; persist(); }
    }
    if (cmd === 'discard') { state.draft = snapshot(); persist(); S.env().say('Changes discarded. The preview shows your live website.'); }
    if (cmd === 'restore') {
      const entry = state.versions[Number(value)];
      if (entry) { state.draft = { look: entry.look, sections: structuredClone(entry.sections) }; persist(); S.env().say('Version loaded into the preview. Publish to make it live.'); }
    }
    if (cmd === 'publish') {
      const before = state.live, after = state.draft;
      const moved = !same(before.sections.map(row => row.id), after.sections.map(row => row.id));
      const shown = after.sections.filter(row => row.visible).map(row => sectionInfo(row.id)[1]);
      const lines = [before.look !== after.look && `Colors: ${LOOKS[before.look].name} → ${LOOKS[after.look].name}`,
        moved && 'Homepage section order changes', !same(before.sections.map(r => r.visible), after.sections.map(r => r.visible)) && `Homepage shows: ${shown.join(', ') || 'no optional sections'}`].filter(Boolean);
      modal('Publish your website', `<p>Guests will see these changes straight away.</p><ul class="wb-publish-list">${lines.map(line => `<li>${esc(line)}</li>`).join('')}</ul>
        <form data-suite-form="wb-publish"><div class="row"><button class="btn os-primary" type="submit">Publish now</button></div></form>`);
      return;
    }
    S.env().refresh();
  }
  function submit(name) {
    if (name !== 'wb-publish') return;
    try { localStorage.setItem(LOOK_KEY, state.draft.look); } catch { S.env().error('This browser could not save the website colors.'); return; }
    writeJson(SITE + 'published', { sections: state.draft.sections.map(row => row.id), excludedSections: state.draft.sections.filter(row => !row.visible).map(row => row.id) });
    state.versions = [{ ...structuredClone(state.draft), at: new Date().toISOString() }, ...state.versions].slice(0, 8);
    state.live = snapshot();
    persist();
    close();
    S.env().say('Your website is published.');
    S.env().refresh();
  }
  function change(control) {
    if (control.matches('[data-wb-page]')) { ui().sitePage = control.value; S.env().refresh(); }
  }
  // Another tab (the website's own color picker) may change the live look.
  addEventListener('storage', event => { if (event.key === LOOK_KEY || event.key === SITE + 'published') { state.live = snapshot(); } });

  S.register('website', { title: 'Website Builder', render: builder, act, submit, change });
  S.register('branding', { title: 'Theme & Branding', render: branding, act, submit, change });
})();
