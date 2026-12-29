/* The seating chart for a banquet or ballroom event: the guest list (from the host in My Palace, or typed by the team),
   the tables on the hall's floor plan, and who sits where. Shared by the dashboard (Event requests → Event sheet →
   Seating chart) and My Palace (Events). Meal choices and dietary notes from the list feed the event sheet.
   PREVIEW: kept in this browser (localStorage). The floor plan is 1000 × 640 units. */
(() => {
  const KEY = 'palace-event-seating';
  const W = 1000, H = 640;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
  const write = all => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* Kept for this visit only. */ } };
  const text = (v, max = 80) => String(v ?? '').trim().slice(0, max);
  const MEALS = { chicken: 'Chicken', lamb: 'Lamb', veg: 'Vegetarian', vegan: 'Vegan', jain: 'Jain', kids: 'Kids', fish: 'Fish' };
  // A meal word at the start of a word ("Veg", "vegetarian", "Kids"); "no shellfish" or "nut allergy" is a dietary note, not a meal
  const mealOf = word => { const w = String(word || '').toLowerCase(); if (/\bno\b|free\b|allerg/.test(w)) return ''; return Object.keys(MEALS).sort((a, b) => b.length - a.length).find(k => new RegExp('\\b' + k).test(w)) || ''; };

  // A sample guest list for the sample wedding, so the chart has something on it
  function sampleGuests(n) {
    const families = ['Sharma', 'Verma', 'Gupta', 'Kapoor', 'Mehta', 'Iyer', 'Reddy', 'Singh', 'Patel', 'Joshi', 'Bose', 'Khanna', 'Malhotra', 'Rao', 'Desai'];
    const first = ['Aarav', 'Diya', 'Kabir', 'Anaya', 'Rohan', 'Isha', 'Vikram', 'Meera', 'Arjun', 'Kavya', 'Nikhil', 'Pooja', 'Rahul', 'Sana', 'Dev', 'Tara', 'Neel', 'Riya', 'Aditya', 'Leela'];
    const meals = ['chicken', 'chicken', 'veg', 'lamb', 'veg', 'chicken', 'kids', 'jain', 'veg', 'lamb'];
    return Array.from({ length: n }, (_, i) => ({ id: 'G' + (i + 1), name: first[(i * 7) % first.length] + ' ' + families[Math.floor(i / 10) % families.length], party: families[Math.floor(i / 10) % families.length] + ' family', meal: meals[i % meals.length], diet: i % 23 === 5 ? 'Nut allergy' : '', table: '' }));
  }
  // Rounds of ten (or long tables for a ballroom), a head table, a dance floor, the bar and the buffet
  function layout(row) {
    const guests = Math.max(10, row.guests || 50), rounds = Math.ceil(Math.max(0, guests - 10) / 10);
    const fixtures = [{ id: 'dance', kind: 'Dance floor', x: 380, y: 230, w: 240, h: 170 }, { id: 'bar', kind: 'Bar', x: 8, y: 220, w: 56, h: 200 }, { id: 'buffet', kind: 'Buffet', x: 936, y: 220, w: 56, h: 200 }, { id: 'stage', kind: 'Stage', x: 380, y: 20, w: 240, h: 50 }];
    const tables = [{ id: 'T0', n: 'Head', shape: 'head', seats: 10, x: 500, y: 140 }];
    const spots = [];
    for (let y = 130; y <= 530; y += 100) for (let x = 130; x <= 870; x += 105) { if (x > 330 && x < 670 && y < 450) continue; spots.push([x, y]); }
    for (let i = 0; i < rounds; i++) { const [x, y] = spots[i] || [130 + ((i - spots.length) * 105) % 740, 600]; tables.push({ id: 'T' + (i + 1), n: String(i + 1), shape: 'round', seats: 10, x, y }); }
    return { tables, fixtures };
  }
  function get(row) {
    const all = read();
    if (!all[row.id]) {
      const base = layout(row);
      all[row.id] = { ...base, guests: row.id === 'EVR-1048' ? sampleGuests(Math.min(row.guests || 150, 150)) : [], updated: '' };
      if (row.id === 'EVR-1048') { all[row.id].guests.forEach((g, i) => { if (i < 96) g.table = all[row.id].tables[Math.floor(i / 10)]?.id || ''; }); }
      write(all);
    }
    return all[row.id];
  }
  function put(id, plan) { const all = read(); all[id] = { ...plan, updated: new Date().toISOString().slice(0, 16) }; write(all); return all[id]; }

  // "Name, party, meal, diet" per line; a line can also be just a name, or "Name (veg)"
  function parse(input) {
    return String(input || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(0, 1000).map((line, i) => {
      const paren = line.match(/\(([^)]+)\)\s*$/); const parts = line.replace(/\([^)]*\)\s*$/, '').split(',').map(p => p.trim());
      const meal = mealOf(parts[2] || paren?.[1] || ''), diet = text(parts[3] || (paren && !mealOf(paren[1]) ? paren[1] : ''), 60);
      return { id: 'G' + (i + 1), name: text(parts[0], 60), party: text(parts[1], 40), meal, diet, table: '' };
    }).filter(g => g.name);
  }
  // A new list keeps the tables of guests already seated under the same name
  function setGuests(row, input) {
    const plan = get(row), before = new Map(plan.guests.map(g => [g.name.toLowerCase(), g.table]));
    const guests = parse(input).map(g => ({ ...g, table: before.get(g.name.toLowerCase()) || '' }));
    return put(row.id, { ...plan, guests });
  }
  const listText = plan => plan.guests.map(g => [g.name, g.party, g.meal ? MEALS[g.meal] : '', g.diet].join(', ').replace(/(, )+$/, '')).join('\n');
  const seated = (plan, tableId) => plan.guests.filter(g => g.table === tableId);

  // Seat everyone not yet seated, keeping each party together where it fits (a party bigger than a table fills the emptiest tables)
  function autoSeat(row) {
    const plan = get(row), free = t => t.seats - seated(plan, t.id).length;
    const parties = {};
    for (const g of plan.guests.filter(g => !g.table || !plan.tables.some(t => t.id === g.table))) (parties[g.party || g.id] ||= []).push(g);
    const groups = Object.values(parties).sort((a, b) => b.length - a.length);
    for (const group of groups) {
      let rest = group.slice();
      while (rest.length) {
        // Rounds and long tables first; the head table only when nothing else is left
        const open = plan.tables.filter(t => free(t) > 0), rounds = open.filter(t => t.shape !== 'head');
        const tables = (rounds.length ? rounds : open).sort((a, b) => free(b) - free(a));
        const fit = tables.find(t => free(t) >= rest.length) || tables[0];
        if (!fit) break;
        const take = rest.splice(0, free(fit)); take.forEach(g => { g.table = fit.id; });
      }
    }
    return put(row.id, plan);
  }
  function assign(row, guestId, tableId) { const plan = get(row), g = plan.guests.find(x => x.id === guestId); if (g) g.table = plan.tables.some(t => t.id === tableId) ? tableId : ''; return put(row.id, plan); }
  function move(row, tableId, x, y) { const plan = get(row), t = plan.tables.find(x2 => x2.id === tableId); if (t) { t.x = Math.max(40, Math.min(W - 40, Math.round(x))); t.y = Math.max(40, Math.min(H - 40, Math.round(y))); } return put(row.id, plan); }
  function addTable(row, shape = 'round') {
    const plan = get(row), n = Math.max(0, ...plan.tables.map(t => Number(t.n) || 0)) + 1;
    plan.tables.push({ id: 'T' + Date.now().toString(36), n: String(n), shape, seats: shape === 'long' ? 12 : 10, x: 140 + (n * 37) % 700, y: 480 });
    return put(row.id, plan);
  }
  function editTable(row, tableId, change) { const plan = get(row), t = plan.tables.find(x => x.id === tableId); if (!t) return plan; if (change.seats != null) t.seats = Math.max(2, Math.min(20, Math.round(change.seats))); if (change.n != null) t.n = text(change.n, 12) || t.n; return put(row.id, plan); }
  function removeTable(row, tableId) { const plan = get(row); plan.tables = plan.tables.filter(t => t.id !== tableId); plan.guests.forEach(g => { if (g.table === tableId) g.table = ''; }); return put(row.id, plan); }
  function reset(row) { const plan = get(row), base = layout(row); plan.guests.forEach(g => { g.table = ''; }); return put(row.id, { ...plan, ...base }); }
  function summary(row) {
    const plan = get(row), meals = {};
    for (const g of plan.guests) if (g.meal) meals[MEALS[g.meal]] = (meals[MEALS[g.meal]] || 0) + 1;
    const seats = plan.tables.reduce((t, x) => t + x.seats, 0), over = plan.tables.filter(t => seated(plan, t.id).length > t.seats);
    return { guests: plan.guests.length, seated: plan.guests.filter(g => g.table).length, seats, tables: plan.tables.length, meals, diets: plan.guests.filter(g => g.diet).map(g => g.name + ': ' + g.diet), over };
  }
  // The floor plan as SVG; the dashboard makes tables draggable, My Palace shows it read-only
  function svg(row, { picked = '', interactive = false } = {}) {
    const plan = get(row), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fx = plan.fixtures.map(f => `<g><rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="8" fill="${f.kind === 'Dance floor' ? '#efe7d6' : '#e8edf1'}" stroke="#c9b98f" stroke-dasharray="${f.kind === 'Dance floor' ? '6 5' : '0'}"/><text x="${f.x + f.w / 2}" y="${f.y + f.h / 2 + 5}" text-anchor="middle" font-size="15" fill="#6b5a35">${esc(f.kind)}</text></g>`).join('');
    const tables = plan.tables.map(t => {
      const n = seated(plan, t.id).length, cls = ['se-table', n > t.seats ? 'is-over' : n === t.seats ? 'is-full' : '', t.id === picked ? 'is-picked' : ''].join(' ');
      const shape = t.shape === 'round' ? `<circle r="31" fill="#fff" stroke="#8a7a52" stroke-width="2"/>` : `<rect x="${t.shape === 'head' ? -110 : -70}" y="-22" width="${t.shape === 'head' ? 220 : 140}" height="44" rx="8" fill="#fff" stroke="#8a7a52" stroke-width="2"/>`;
      const chairs = Array.from({ length: t.seats }, (_, i) => { if (t.shape === 'round') { const a = i / t.seats * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 40).toFixed(1)}" cy="${(Math.sin(a) * 40).toFixed(1)}" r="5.5" fill="${i < n ? '#1f7064' : '#d9dee3'}"/>`; } const half = Math.ceil(t.seats / 2), w = t.shape === 'head' ? 200 : 120, x = -w / 2 + (i % half + .5) * w / half; return `<circle cx="${x.toFixed(1)}" cy="${i < half ? -32 : 32}" r="6" fill="${i < n ? '#1f7064' : '#d9dee3'}"/>`; }).join('');
      return `<g class="${cls}" transform="translate(${t.x} ${t.y})" data-seat-table="${esc(t.id)}"${interactive ? ` tabindex="0" role="button" aria-label="Table ${esc(t.n)}, ${n} of ${t.seats} seated. Drag or use the arrow keys to move it."` : ''}>${chairs}${shape}<text y="-2" text-anchor="middle" font-size="15" font-weight="700" fill="#2a2a2a">${t.shape === 'head' ? 'Head' : esc(t.n)}</text><text y="15" text-anchor="middle" font-size="11" fill="#667">${n}/${t.seats}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Floor plan with ${plan.tables.length} tables"><rect width="${W}" height="${H}" fill="#fbfaf6"/>${fx}${tables}</svg>`;
  }
  globalThis.PalaceSeating = { KEY, W, H, MEALS, get, parse, setGuests, listText, seated, autoSeat, assign, move, addTable, editTable, removeTable, reset, summary, svg, layout };
})();
