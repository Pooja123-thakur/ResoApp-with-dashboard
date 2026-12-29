/* Inventory & food cost (page=inventory), as MarketMan, Toast Inventory or Restaurant365 run it for one branch:
   - Stock: what is on hand against par, its value, what is running low, and which dishes go if an item runs out (86).
   - Count: the stock-take by storage area; the variance against what the system expected, in dollars.
   - Recipes & cost: every dish's plate cost, food-cost % and margin, with menu engineering (stars, plowhorses, puzzles, dogs).
   - Waste: what was thrown away and why, at cost.
   - Purchasing: suggested orders per supplier from par, purchase orders from draft to received, and the suppliers.
   Usage today comes from the live order board (online orders × recipes). Stock, costs and suppliers are sample data. */
(() => {
  const S = window.OwnerSuite;
  if (!S) return;
  const { esc, icon, day, field, form, submit, action, pill, panel, page, tabs, metrics, table, list, empty, filters, matches, choose, ui, store, save, modal, close, csv } = S;
  const env = () => S.env();
  const money = cents => env().money(Math.round(cents));
  const qty = (n, unit) => (Math.round(n * 100) / 100).toLocaleString('en-US') + ' ' + unit;
  const split = (left, right) => `<div class="suite-split"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const SUPPLIERS = [
    ['meat', 'Queens Meat Co.', 'Mon, Wed, Fri', 1, '(718) 555-0190'], ['spice', 'Spice Route Wholesale', 'Tue', 2, '(718) 555-0122'],
    ['produce', 'Greenfield Produce', 'Daily except Sun', 1, '(718) 555-0175'], ['dairy', 'Metro Dairy', 'Mon, Thu', 1, '(718) 555-0141'],
    ['bev', 'Liberty Beverage', 'Wed', 3, '(718) 555-0163'], ['pack', 'PackRight Supplies', 'Fri', 4, '(718) 555-0118']
  ];
  // id, name, category, unit, cost per unit (cents), on hand, par, supplier, area, ordered in packs of
  const ITEMS = [
    ['chicken', 'Chicken thigh, boneless', 'Proteins', 'lb', 410, 92, 80, 'meat', 'Walk-in', 10], ['chicken-bone', 'Chicken, bone-in leg', 'Proteins', 'lb', 260, 38, 50, 'meat', 'Walk-in', 10],
    ['lamb', 'Lamb leg, boneless', 'Proteins', 'lb', 950, 12, 25, 'meat', 'Walk-in', 5], ['shrimp', 'Shrimp 21/25', 'Proteins', 'lb', 1150, 17, 15, 'meat', 'Freezer', 5],
    ['paneer', 'Paneer', 'Dairy', 'lb', 650, 5, 20, 'dairy', 'Walk-in', 5], ['yogurt', 'Yogurt, whole milk', 'Dairy', 'gal', 980, 9, 8, 'dairy', 'Walk-in', 1],
    ['cream', 'Heavy cream', 'Dairy', 'qt', 620, 9, 12, 'dairy', 'Walk-in', 1], ['butter', 'Butter, unsalted', 'Dairy', 'lb', 540, 22, 20, 'dairy', 'Walk-in', 5],
    ['ghee', 'Ghee', 'Dairy', 'lb', 980, 9, 8, 'dairy', 'Dry store', 2], ['milk', 'Milk, whole', 'Dairy', 'gal', 480, 7, 6, 'dairy', 'Walk-in', 1],
    ['rice', 'Basmati rice', 'Dry goods', 'lb', 160, 140, 100, 'spice', 'Dry store', 20], ['flour', 'Flour (maida)', 'Dry goods', 'lb', 55, 120, 100, 'spice', 'Dry store', 50],
    ['chickpeas', 'Chickpeas, dried', 'Dry goods', 'lb', 150, 31, 25, 'spice', 'Dry store', 10], ['noodles', 'Hakka noodles', 'Dry goods', 'lb', 240, 0, 15, 'spice', 'Dry store', 10],
    ['semolina', 'Semolina puri shells', 'Dry goods', 'each', 9, 520, 400, 'spice', 'Dry store', 100], ['oil', 'Cooking oil', 'Dry goods', 'gal', 1290, 12, 10, 'spice', 'Dry store', 1],
    ['onion', 'Onions, red', 'Produce', 'lb', 75, 70, 60, 'produce', 'Dry store', 25], ['tomato', 'Tomatoes', 'Produce', 'lb', 165, 26, 40, 'produce', 'Walk-in', 20],
    ['ginger-garlic', 'Ginger-garlic paste', 'Produce', 'lb', 420, 12, 10, 'produce', 'Walk-in', 2], ['cilantro', 'Cilantro', 'Produce', 'bunch', 85, 14, 24, 'produce', 'Walk-in', 12],
    ['potato', 'Potatoes', 'Produce', 'lb', 80, 64, 50, 'produce', 'Dry store', 25], ['peppers', 'Bell peppers', 'Produce', 'lb', 240, 18, 15, 'produce', 'Walk-in', 5],
    ['mango', 'Mango pulp', 'Dry goods', 'can', 460, 14, 12, 'spice', 'Dry store', 6], ['garam', 'Garam masala', 'Spices', 'lb', 1600, 5, 4, 'spice', 'Dry store', 1],
    ['chili', 'Kashmiri chili powder', 'Spices', 'lb', 1080, 4.5, 4, 'spice', 'Dry store', 1], ['tea', 'Assam tea', 'Spices', 'lb', 1300, 3.5, 3, 'spice', 'Dry store', 1],
    ['container', 'Takeout container, 32 oz', 'Packaging', 'each', 21, 380, 600, 'pack', 'Dry store', 150], ['bag', 'Takeout bag', 'Packaging', 'each', 14, 450, 400, 'pack', 'Dry store', 250],
    ['beer', 'Lager, 12 oz bottle', 'Bar', 'each', 150, 160, 144, 'bev', 'Bar', 24], ['wine', 'House red wine', 'Bar', 'bottle', 780, 26, 24, 'bev', 'Bar', 12]
  ];
  // Board dish id → website menu id, price (cents) and recipe [item, quantity in the item's unit]
  const RECIPES = {
    butter: ['butter-chicken', 'Butter Chicken', 1695, [['chicken', .5], ['butter', .06], ['cream', .12], ['tomato', .25], ['onion', .15], ['ginger-garlic', .03], ['garam', .006], ['chili', .004], ['oil', .02], ['ghee', .03], ['rice', .3]]],
    tikka: ['chicken-tikka-masala', 'Chicken Tikka Masala', 1695, [['chicken', .5], ['yogurt', .03], ['cream', .1], ['tomato', .3], ['onion', .2], ['ginger-garlic', .03], ['garam', .008], ['oil', .02], ['ghee', .03], ['rice', .3]]],
    tandoor: ['tandoori-chicken', 'Tandoori Chicken', 1495, [['chicken-bone', 1.1], ['yogurt', .04], ['ginger-garlic', .04], ['chili', .006], ['garam', .004], ['onion', .1]]],
    paneer: ['chili-paneer', 'Chili Paneer', 1400, [['paneer', .4], ['peppers', .2], ['onion', .15], ['ginger-garlic', .03], ['oil', .02]]],
    noodles: ['veg-hakka-noodles', 'Veg Hakka Noodles', 1200, [['noodles', .4], ['peppers', .2], ['onion', .1], ['oil', .03], ['ginger-garlic', .02]]],
    samosa: ['vegetable-samosa-2', 'Vegetable Samosas', 550, [['flour', .15], ['potato', .3], ['oil', .04], ['garam', .003], ['cilantro', .1]]],
    naan: ['garlic-naan', 'Garlic Naan', 425, [['flour', .22], ['yogurt', .01], ['butter', .03], ['ginger-garlic', .01], ['cilantro', .05]]],
    lassi: ['mango-lassi', 'Mango Lassi', 495, [['mango', .25], ['yogurt', .06], ['milk', .03]]],
    jamun: ['', 'Gulab Jamun (2)', 595, [['milk', .1], ['flour', .05], ['ghee', .05], ['oil', .02]]],
    panipuri: ['pani-puri', 'Pani Puri (6)', 695, [['semolina', 6], ['potato', .15], ['chickpeas', .08], ['cilantro', .15]]],
    tikki: ['aloo-tikki', 'Aloo Tikki', 595, [['potato', .4], ['chickpeas', .06], ['oil', .04], ['cilantro', .1]]],
    chai: ['masala-chai', 'Masala Chai', 350, [['tea', .012], ['milk', .08], ['ginger-garlic', .005]]]
  };
  // Sample weekly sales per dish, so menu engineering has a shape before the board has many orders
  const WEEK_SOLD = { butter: 128, tikka: 104, tandoor: 74, paneer: 41, noodles: 38, samosa: 62, naan: 236, lassi: 58, jamun: 22, panipuri: 27, tikki: 19, chai: 66 };
  const REASONS = ['Spoiled', 'Expired', 'Overcooked', 'Dropped', 'Returned by guest', 'Staff meal', 'Over-prepped'];

  const seed = () => {
    const items = ITEMS.map(([id, name, cat, unit, cost, onHand, par, supplier, area, pack]) => ({ id, name, cat, unit, cost, onHand, par, supplier, area, pack, counted: day(-2) }));
    const waste = [['chicken', 3, 'Expired', -1, 'Suresh Kumar'], ['cream', 1, 'Spoiled', -2, 'Priya Nair'], ['naan-dough', 0, '', 0, ''], ['tomato', 4, 'Spoiled', -3, 'Priya Nair'], ['rice', 2.5, 'Over-prepped', -1, 'Mohan Das'], ['samosa', 0, '', 0, '']]
      .filter(([, q]) => q).map(([item, q, reason, d, by], i) => ({ id: 'WS-' + (300 + i), item, qty: q, reason, date: day(d), by }));
    const orders = [
      { id: 'PO-2041', supplier: 'meat', status: 'Sent', made: day(-1), due: day(0), lines: [['chicken', 40, 320], ['lamb', 10, 780]] },
      { id: 'PO-2040', supplier: 'produce', status: 'Received', made: day(-3), due: day(-2), received: day(-2), lines: [['onion', 50, 60], ['tomato', 40, 140], ['cilantro', 24, 75]] },
      { id: 'PO-2039', supplier: 'dairy', status: 'Received', made: day(-5), due: day(-4), received: day(-4), lines: [['paneer', 20, 535], ['cream', 12, 520], ['yogurt', 8, 900]], note: 'Paneer price down from $5.50 to $5.35' }
    ];
    const counts = [{ id: 'CT-' + day(-2), date: day(-2), by: 'Suresh Kumar', variance: -4120, lines: 30 }, { id: 'CT-' + day(-9), date: day(-9), by: 'Suresh Kumar', variance: -2280, lines: 30 }];
    return { items, waste, orders, counts, recipes: {}, nextPo: 2042 };
  };
  const data = () => store('inventory-' + env().branchId(), seed);
  const item = id => data().items.find(row => row.id === id);
  const recipe = id => { const [menuId, name, price, lines] = RECIPES[id]; const own = data().recipes[id] || {}; return { id, menuId, name, price: own.price ?? price, lines: own.lines || lines }; };
  const plateCost = r => r.lines.reduce((t, [id, q]) => t + (item(id)?.cost || 0) * q, 0);
  const supplier = id => { const s = SUPPLIERS.find(row => row[0] === id) || SUPPLIERS[0]; return { id: s[0], name: s[1], days: s[2], lead: s[3], phone: s[4] }; };

  // What today's online orders used, from the board, by item
  function usedToday() {
    const used = {}, sold = {};
    for (const row of env().orders()) {
      if (row.raw.status === 'cancelled') continue;
      for (const [dish, n] of Object.entries(row.raw.items || {})) {
        const key = RECIPES[dish] ? dish : Object.keys(RECIPES).find(k => RECIPES[k][0] && dish.endsWith(RECIPES[k][0]));
        if (!key) continue;
        sold[key] = (sold[key] || 0) + n;
        for (const [id, q] of recipe(key).lines) used[id] = (used[id] || 0) + q * n;
      }
    }
    return { used, sold };
  }
  const daily = it => { // average daily use, from the sample week of sales
    let use = 0; for (const [k, n] of Object.entries(WEEK_SOLD)) { const line = recipe(k).lines.find(([id]) => id === it.id); if (line) use += line[1] * n / 7; }
    return use || it.par / 7;
  };
  const stateOf = it => it.onHand <= 0 ? 'out' : it.onHand < it.par * .35 ? 'low' : it.onHand < it.par ? 'below' : 'ok';
  const STATE = { out: ['Out', 'red'], low: ['Low', 'orange'], below: ['Below par', 'gold'], ok: ['In stock', 'green'] };
  const usesItem = id => Object.keys(RECIPES).filter(k => recipe(k).lines.some(([i]) => i === id));
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;

  function numbers() {
    const d = data(), value = d.items.reduce((t, it) => t + it.cost * Math.max(0, it.onHand), 0);
    const sales = Object.entries(WEEK_SOLD).reduce((t, [k, n]) => t + recipe(k).price * n, 0), cost = Object.entries(WEEK_SOLD).reduce((t, [k, n]) => t + plateCost(recipe(k)) * n, 0);
    const wasteWeek = d.waste.filter(w => w.date >= day(-6)).reduce((t, w) => t + (item(w.item)?.cost || 0) * w.qty, 0);
    return { value, low: d.items.filter(it => ['low', 'out'].includes(stateOf(it))), below: d.items.filter(it => stateOf(it) !== 'ok'), out: d.items.filter(it => stateOf(it) === 'out'), foodPct: pct(cost, sales), sales, cost, wasteWeek };
  }

  /* ---------------- Stock */
  function stockTab(n) {
    const d = data(), { used } = usedToday();
    const rows = d.items.filter(it => matches(it.name, it.cat, it.area) && (!ui().cat || it.cat === ui().cat) && (!ui().area || it.area === ui().area) && (!ui().level || (ui().level === 'reorder' ? stateOf(it) !== 'ok' : stateOf(it) === ui().level)));
    const pick = choose(rows);
    const bar = it => `<span class="iv-bar" style="--w:${Math.min(100, Math.max(0, it.onHand / it.par * 100)).toFixed(0)}%;--c:var(--iv-${stateOf(it)})" aria-hidden="true"><i></i></span>`;
    const out = n.out.length ? `<div class="iv-86">${icon('warning')}<div><b>${n.out.map(it => esc(it.name)).join(', ')} ${n.out.length > 1 ? 'are' : 'is'} out.</b> ${usesItem(n.out[0].id).map(k => esc(recipe(k).name)).join(', ') || 'No dishes'} can’t be made.</div>${action('iv-86', 'Mark those dishes sold out', 'os-primary', { 'data-value': n.out.map(it => it.id).join(',') })}${action('iv-order-now', 'Order now', '', { 'data-value': n.out[0].supplier })}</div>` : '';
    const listPanel = panel('Stock (' + rows.length + ')', filters('Search items, category or area…', [['cat', 'All categories', [...new Set(d.items.map(it => it.cat))]], ['area', 'All areas', ['Walk-in', 'Freezer', 'Dry store', 'Bar']], ['level', 'All levels', [['reorder', 'Needs ordering'], ['out', 'Out'], ['low', 'Low'], ['ok', 'In stock']]]]) +
      table(['Item', 'Area', 'On hand / par', 'Used today', 'Unit cost', 'Value', 'Status'], rows.map(it => ({ id: it.id, cells: [
        action('select', it.name, 'suite-row-link', { 'data-value': it.id }), esc(it.area), `<span class="iv-level">${bar(it)}<small>${esc(qty(it.onHand, it.unit))} / ${esc(qty(it.par, it.unit))}</small></span>`,
        used[it.id] ? esc(qty(used[it.id], it.unit)) : '<span class="adm-muted">—</span>', money(it.cost) + '<small class="adm-muted">/' + esc(it.unit) + '</small>', money(it.cost * Math.max(0, it.onHand)), pill(...STATE[stateOf(it)])] })), { limit: 10 }),
      action('iv-adjust', '+ Add item', '', { 'data-value': '' }) + action('iv-export', 'Export'));
    const detail = pick ? panel(pick.name, `${list([['Supplier', supplier(pick.supplier).name, 'truck'], ['Ordered in', qty(pick.pack, pick.unit) + ' packs', 'box'], ['Last counted', pick.counted, 'calendar'],
        ['Uses a day (about)', qty(daily(pick), pick.unit), 'report'], ['Lasts about', pick.onHand > 0 ? Math.max(0, Math.floor(pick.onHand / daily(pick))) + ' days' : 'Out now', 'clock']])}
      <h3 class="adm-sub">Used in</h3>${usesItem(pick.id).length ? `<ul class="iv-uses">${usesItem(pick.id).map(k => `<li>${esc(recipe(k).name)} <small>${esc(qty(recipe(k).lines.find(([i]) => i === pick.id)[1], pick.unit))} a plate</small></li>`).join('')}</ul>` : empty('Not in any recipe yet.')}
      <div class="suite-actions">${action('iv-adjust', 'Adjust stock', 'os-primary', { 'data-value': pick.id })}${action('iv-waste-new', 'Log waste', '', { 'data-value': pick.id })}${action('iv-add-po', 'Add to order', '', { 'data-value': pick.id })}</div>`,
      pill(...STATE[stateOf(pick)]) + action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail')
      : panel('Running low', n.below.length ? `<ul class="iv-low">${n.below.slice(0, 8).map(it => `<li>${pill(...STATE[stateOf(it)])}<span><b>${esc(it.name)}</b><small>${esc(qty(it.onHand, it.unit))} of ${esc(qty(it.par, it.unit))} · ${esc(supplier(it.supplier).name)}</small></span>${action('iv-add-po', 'Order', 'os-small', { 'data-value': it.id })}</li>`).join('')}</ul>` : empty('Everything is at par.'),
        action('tab', 'Suggested orders', 'es-link', { 'data-value': 'orders' }));
    return out + split(listPanel, detail);
  }

  /* ---------------- Count */
  function countTab() {
    const d = data(), areas = ['Walk-in', 'Freezer', 'Dry store', 'Bar'];
    const groups = areas.map(area => `<fieldset class="iv-count"><legend>${esc(area)}</legend>${d.items.filter(it => it.area === area).map(it => `<label><span>${esc(it.name)}<small>Expected ${esc(qty(it.onHand, it.unit))}</small></span><input name="c-${esc(it.id)}" type="number" min="0" step="0.01" inputmode="decimal" placeholder="${esc(it.onHand)}" aria-label="${esc(it.name)} counted, in ${esc(it.unit)}"><em>${esc(it.unit)}</em></label>`).join('')}</fieldset>`).join('');
    const history = table(['Date', 'Counted by', 'Items', 'Variance'], d.counts.map(c => ({ id: c.id, cells: [esc(c.date), esc(c.by), String(c.lines), `<b class="${c.variance < 0 ? 'iv-neg' : 'iv-pos'}">${c.variance < 0 ? '−' : '+'}${money(Math.abs(c.variance))}</b>`] })), { limit: 6 });
    return split(panel('Stock-take', `<p class="adm-muted">Count each shelf and type what you find. Leave a box empty to keep the expected amount. The variance shows what went missing (or was never logged as waste).</p>` +
      form('iv-count', `<div class="iv-countgrid">${groups}</div>` + field('by', 'Counted by', env().role().person || '', 'text', { required: true, maxlength: 60 }), submit('Save count') ), ''),
      panel('Past counts', history + `<p class="adm-muted">Most kitchens count weekly; a variance under 1% of stock value is good.</p>`));
  }

  /* ---------------- Recipes & cost, with menu engineering */
  function recipesTab() {
    const keys = Object.keys(RECIPES), { sold } = usedToday();
    const rows = keys.map(k => { const r = recipe(k), cost = plateCost(r), n = WEEK_SOLD[k] + (sold[k] || 0); return { k, r, cost, fc: pct(cost, r.price), margin: r.price - cost, n }; });
    const avgN = rows.reduce((t, x) => t + x.n, 0) / rows.length, avgM = rows.reduce((t, x) => t + x.margin * x.n, 0) / rows.reduce((t, x) => t + x.n, 0);
    const quad = x => x.n >= avgN * .7 ? (x.margin >= avgM ? ['Star', 'green', 'Keep it front and centre.'] : ['Plowhorse', 'gold', 'Popular, thin margin: trim the portion or raise the price a little.'])
      : (x.margin >= avgM ? ['Puzzle', 'blue', 'Good margin, few orders: feature it or rename it.'] : ['Dog', 'red', 'Few orders, thin margin: rework it or take it off.']);
    const pick = rows.find(x => x.k === ui().selected);
    const tone = fc => fc <= 28 ? 'green' : fc <= 33 ? 'gold' : 'red';
    const tbl = panel('Plate cost and margin', table(['Dish', 'Price', 'Plate cost', 'Food cost', 'Margin', 'Sold (week)', 'Menu class'], rows.map(x => ({ id: x.k, cells: [
      action('select', x.r.name, 'suite-row-link', { 'data-value': x.k }), money(x.r.price), money(x.cost), pill(x.fc + '%', tone(x.fc)), money(x.margin), String(x.n), pill(quad(x)[0], quad(x)[1])] })), { limit: 12, paginate: false }) +
      `<p class="adm-muted">Target food cost: 28–32% of the price. Sold counts are a sample week plus today’s online orders.</p>`, action('iv-recipe-export', 'Export'));
    const matrix = `<div class="iv-matrix" role="img" aria-label="Menu engineering: popularity across, margin up">${rows.map(x => { const left = Math.min(96, Math.max(4, x.n / (avgN * 2) * 100)), bottom = Math.min(94, Math.max(6, x.margin / (avgM * 2) * 100)); return `<span class="iv-dot tone-${quad(x)[1]}" style="left:${left}%;bottom:${bottom}%" title="${esc(x.r.name)}">${esc(x.r.name.split(' ')[0])}</span>`; }).join('')}<em class="q1">Puzzles</em><em class="q2">Stars</em><em class="q3">Dogs</em><em class="q4">Plowhorses</em></div>`;
    const detail = pick ? panel(pick.r.name, `<p>${pill(quad(pick)[0], quad(pick)[1])} ${esc(quad(pick)[2])}</p>` +
      form('iv-recipe', `<table class="os-table iv-recipe"><thead><tr><th>Ingredient</th><th>Per plate</th><th>Cost</th></tr></thead><tbody>${pick.r.lines.map(([id, q], i) => { const it = item(id); return `<tr><td>${esc(it?.name || id)}</td><td><input name="q${i}" type="number" min="0" step="0.001" value="${q}" aria-label="${esc(it?.name || id)} per plate"> ${esc(it?.unit || '')}</td><td>${money((it?.cost || 0) * q)}</td></tr>`; }).join('')}</tbody></table>` +
        field('price', 'Menu price ($)', (pick.r.price / 100).toFixed(2), 'number', { min: 0, step: '0.01', required: true }) +
        `<p class="adm-muted">At 30% food cost this dish would be ${money(Math.ceil(pick.cost / .3 / 25) * 25)}.</p>`, submit('Save recipe') + action('iv-recipe-reset', 'Reset', '', { 'data-value': pick.k }), pick.k),
      action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail') : panel('Menu engineering', matrix + `<p class="adm-muted">Across: how often it sells. Up: the margin per plate. Pick a dish to see its recipe.</p>`);
    return split(tbl, detail);
  }

  /* ---------------- Waste */
  function wasteTab(n) {
    const d = data(), week = d.waste.filter(w => w.date >= day(-6));
    const byReason = REASONS.map(r => [r, week.filter(w => w.reason === r).reduce((t, w) => t + (item(w.item)?.cost || 0) * w.qty, 0)]).filter(([, v]) => v);
    const top = Math.max(1, ...byReason.map(([, v]) => v));
    return split(panel('Waste log', table(['Date', 'Item', 'Amount', 'Reason', 'Cost', 'By'], d.waste.map(w => { const it = item(w.item); return { id: w.id, cells: [esc(w.date), esc(it?.name || w.item), esc(qty(w.qty, it?.unit || '')), esc(w.reason), money((it?.cost || 0) * w.qty), esc(w.by)] }; }), { limit: 8 }), action('iv-waste-new', '+ Log waste', 'os-primary', { 'data-value': '' })),
      panel('This week', `<p class="iv-big">${money(n.wasteWeek)}<small>${pct(n.wasteWeek, n.cost) || 0}% of food cost</small></p><ul class="iv-reasons">${byReason.map(([r, v]) => `<li><span>${esc(r)}</span><b>${money(v)}</b><i style="--w:${(v / top * 100).toFixed(0)}%"></i></li>`).join('') || '<li>No waste logged this week.</li>'}</ul><p class="adm-muted">Logging waste keeps the stock count honest: what isn’t logged shows up as variance.</p>`));
  }

  /* ---------------- Purchasing */
  function suggestions() {
    const by = {};
    for (const it of data().items) if (stateOf(it) !== 'ok') {
      const need = Math.max(it.pack, Math.ceil((it.par * 1.1 - it.onHand) / it.pack) * it.pack);
      (by[it.supplier] ||= []).push([it.id, need, it.cost]);
    }
    return by;
  }
  function ordersTab() {
    const d = data(), sug = suggestions();
    const sugPanel = panel('Suggested orders', Object.keys(sug).length ? Object.entries(sug).map(([sid, lines]) => { const s = supplier(sid); return `<article class="iv-sug"><header><b>${esc(s.name)}</b><small>Delivers ${esc(s.days)} · ${s.lead} day${s.lead > 1 ? 's' : ''} lead time</small></header>
      <ul>${lines.map(([id, q, c]) => `<li><span>${esc(item(id).name)}</span><small>${esc(qty(item(id).onHand, item(id).unit))} on hand</small><b>${esc(qty(q, item(id).unit))}</b><em>${money(q * c)}</em></li>`).join('')}</ul>
      <footer><b>${money(lines.reduce((t, [, q, c]) => t + q * c, 0))}</b>${action('iv-po-make', 'Create order', 'os-primary', { 'data-value': sid })}</footer></article>`; }).join('') : empty('Everything is at par. Nothing to order.'));
    const tone = { Draft: 'slate', Sent: 'blue', Received: 'green', Short: 'orange' };
    const pick = d.orders.find(o => o.id === ui().selected);
    const poList = panel('Purchase orders', table(['Order', 'Supplier', 'Made', 'Due', 'Total', 'Status'], d.orders.map(o => ({ id: o.id, cells: [action('select', o.id, 'suite-row-link', { 'data-value': o.id }), esc(supplier(o.supplier).name), esc(o.made), esc(o.due), money(o.lines.reduce((t, [, q, c]) => t + q * c, 0)), pill(o.status, tone[o.status] || 'slate')] })), { limit: 6 }));
    const detail = pick ? panel(pick.id + ' · ' + supplier(pick.supplier).name, `<table class="os-table"><thead><tr><th>Item</th><th>Ordered</th><th>Unit cost</th><th>Line</th></tr></thead><tbody>${pick.lines.map(([id, q, c, got]) => `<tr><td>${esc(item(id)?.name || id)}</td><td>${esc(qty(q, item(id)?.unit || ''))}${got != null && got !== q ? ` <small class="iv-neg">got ${esc(got)}</small>` : ''}</td><td>${money(c)}</td><td>${money(q * c)}</td></tr>`).join('')}</tbody></table>${pick.note ? `<p class="adm-muted">${esc(pick.note)}</p>` : ''}
      <div class="suite-actions">${pick.status === 'Draft' ? action('iv-po-send', 'Send to supplier', 'os-primary', { 'data-value': pick.id }) + action('iv-po-delete', 'Delete draft', '', { 'data-value': pick.id }) : ''}${pick.status === 'Sent' ? action('iv-po-receive', 'Receive delivery', 'os-primary', { 'data-value': pick.id }) : ''}</div>`,
      pill(pick.status, tone[pick.status] || 'slate') + action('close-detail', '×', '', { 'aria-label': 'Close details' }), 'suite-detail') : '';
    const sup = panel('Suppliers', table(['Supplier', 'Delivers', 'Lead time', 'Phone'], SUPPLIERS.map(([, name, days, lead, phone]) => ({ id: name, cells: [esc(name), esc(days), lead + ' day' + (lead > 1 ? 's' : ''), esc(phone)] })), { paginate: false }) + '<p class="adm-muted">Sample suppliers for this preview.</p>');
    return split(sugPanel + poList, detail + sup);
  }

  function render() {
    const n = numbers(), group = S.tab('stock');
    const head = metrics([['Stock value', money(n.value), 'box', 'blue'], ['Needs ordering', String(n.below.length), 'truck', n.low.length ? 'orange' : 'green'], ['Out of stock', String(n.out.length), 'warning', n.out.length ? 'red' : 'green'],
      ['Food cost (week)', n.foodPct + '%', 'coin', n.foodPct <= 32 ? 'green' : 'orange'], ['Waste (week)', money(n.wasteWeek), 'tag', 'gold']]);
    const body = group === 'count' ? countTab() : group === 'recipes' ? recipesTab() : group === 'waste' ? wasteTab(n) : group === 'orders' ? ordersTab() : stockTab(n);
    return page('Inventory & food cost', 'Stock on hand, counts, recipe costs, waste and purchasing for ' + env().branchName() + '. Usage today follows the live online orders.', 'box',
      action('iv-waste-new', 'Log waste', '', { 'data-value': '' }) + action('tab', 'Start a count', 'os-primary', { 'data-value': 'count' }),
      tabs([['stock', 'Stock', 'box'], ['count', 'Count', 'report'], ['recipes', 'Recipes & cost', 'food'], ['waste', 'Waste', 'tag'], ['orders', 'Purchasing', 'truck']], group) + head + body);
  }

  function addToDraft(sid, lines) {
    const d = data();
    let po = d.orders.find(o => o.supplier === sid && o.status === 'Draft');
    if (!po) { po = { id: 'PO-' + d.nextPo++, supplier: sid, status: 'Draft', made: day(), due: day(supplier(sid).lead), lines: [] }; d.orders.unshift(po); }
    for (const [id, q, c] of lines) { const have = po.lines.find(l => l[0] === id); if (have) have[1] = Math.max(have[1], q); else po.lines.push([id, q, c]); }
    return po;
  }
  function act(cmd, value) {
    const d = data(), it = item(value);
    if (cmd === 'iv-86') {
      const st = env().state(); st.unavailable ||= [];
      const dishes = value.split(',').flatMap(usesItem).map(k => RECIPES[k][0]).filter(Boolean);
      for (const id of dishes) if (!st.unavailable.includes(id)) st.unavailable.push(id);
      return save(dishes.length + ' dish' + (dishes.length === 1 ? '' : 'es') + ' marked sold out on the website and the menu.');
    }
    if (cmd === 'iv-order-now') { ui().tab = 'orders'; const lines = suggestions()[value]; if (lines) { const po = addToDraft(value, lines); ui().selected = po.id; } return save('Draft order ready to send.'); }
    if (cmd === 'iv-add-po' && it) { const need = Math.max(it.pack, Math.ceil((it.par * 1.1 - it.onHand) / it.pack) * it.pack); const po = addToDraft(it.supplier, [[it.id, need, it.cost]]); return save(it.name + ' added to ' + po.id + ' (draft, ' + supplier(it.supplier).name + ').'); }
    if (cmd === 'iv-po-make') { const po = addToDraft(value, suggestions()[value] || []); Object.assign(ui(), { selected: po.id }); return save(po.id + ' drafted for ' + supplier(value).name + '. Check it, then send.'); }
    const po = d.orders.find(o => o.id === value);
    if (cmd === 'iv-po-send' && po) { po.status = 'Sent'; po.made = day(); return save(po.id + ' sent to ' + supplier(po.supplier).name + '. Due ' + po.due + '.'); }
    if (cmd === 'iv-po-delete' && po) { d.orders = d.orders.filter(o => o !== po); ui().selected = 'none'; return save('Draft deleted.'); }
    if (cmd === 'iv-po-receive' && po) return modal('Receive ' + po.id, form('iv-receive', `<p class="adm-muted">Check each line against the delivery. Change the amount if something is short, and the price if it changed.</p>` +
      po.lines.map(([id, q, c], i) => `<div class="iv-recv"><b>${esc(item(id)?.name || id)}</b>${field('g' + i, 'Received (' + (item(id)?.unit || '') + ')', q, 'number', { min: 0, step: '0.01', required: true })}${field('p' + i, 'Unit cost ($)', (c / 100).toFixed(2), 'number', { min: 0, step: '0.01', required: true })}</div>`).join(''),
      submit('Receive into stock'), po.id));
    if (cmd === 'iv-adjust') return modal(it ? 'Adjust ' + it.name : 'Add an item', form('iv-item', (it ? '' : field('name', 'Item name', '', 'text', { required: true, maxlength: 60 }) + field('cat', 'Category', 'Dry goods', ['Proteins', 'Dairy', 'Produce', 'Dry goods', 'Spices', 'Bar', 'Packaging']) + field('unit', 'Unit', 'lb', ['lb', 'kg', 'each', 'gal', 'qt', 'bunch', 'can', 'bottle', 'case']) + field('area', 'Stored in', 'Dry store', ['Walk-in', 'Freezer', 'Dry store', 'Bar']) + field('supplier', 'Supplier', 'spice', SUPPLIERS.map(([id, name]) => [id, name])) + field('pack', 'Ordered in packs of', 1, 'number', { min: .01, step: '0.01' })) +
      field('onHand', 'On hand' + (it ? ' (' + it.unit + ')' : ''), it ? it.onHand : 0, 'number', { min: 0, step: '0.01', required: true }) + field('par', 'Par level', it ? it.par : 10, 'number', { min: 0, step: '0.01', required: true }) + field('cost', 'Unit cost ($)', it ? (it.cost / 100).toFixed(2) : '1.00', 'number', { min: 0, step: '0.01', required: true }),
      submit(it ? 'Save' : 'Add item'), it?.id || ''));
    if (cmd === 'iv-waste-new') return modal('Log waste', form('iv-waste', field('item', 'Item', value || d.items[0].id, d.items.map(row => [row.id, row.name + ' (' + row.unit + ')'])) + field('qty', 'Amount', '', 'number', { min: .01, step: '0.01', required: true }) + field('reason', 'Reason', REASONS[0], REASONS) + field('by', 'Logged by', env().role().person || '', 'text', { required: true, maxlength: 60 }), submit('Log waste')));
    if (cmd === 'iv-recipe-reset') { delete d.recipes[value]; return save('Recipe reset to the house standard.'); }
    if (cmd === 'iv-export') csv('inventory', ['Item', 'Category', 'Area', 'Unit', 'On hand', 'Par', 'Unit cost', 'Value', 'Supplier'], d.items.map(row => [row.name, row.cat, row.area, row.unit, row.onHand, row.par, (row.cost / 100).toFixed(2), (row.cost * Math.max(0, row.onHand) / 100).toFixed(2), supplier(row.supplier).name]));
    if (cmd === 'iv-recipe-export') csv('recipe-costs', ['Dish', 'Price', 'Plate cost', 'Food cost %'], Object.keys(RECIPES).map(k => { const r = recipe(k), c = plateCost(r); return [r.name, (r.price / 100).toFixed(2), (c / 100).toFixed(2), pct(c, r.price)]; }));
  }
  function submitForm(name, values, mode, element) {
    const d = data(), v = Object.fromEntries(values), id = element.dataset.id, num = key => Math.max(0, Number(v[key]) || 0);
    if (name === 'iv-count') {
      let variance = 0, lines = 0;
      for (const it of d.items) { const raw = v['c-' + it.id]; if (raw === '' || raw == null) continue; const got = num('c-' + it.id); variance += (got - it.onHand) * it.cost; it.onHand = got; it.counted = day(); lines++; }
      if (!lines) return env().error('Type at least one count, or leave the page as it is.');
      d.counts.unshift({ id: 'CT-' + Date.now(), date: day(), by: String(v.by || '').slice(0, 60), variance: Math.round(variance), lines });
      return save('Count saved: ' + lines + ' items, variance ' + (variance < 0 ? '−' : '+') + money(Math.abs(variance)) + '.');
    }
    if (name === 'iv-item') {
      if (id) { const it = item(id); Object.assign(it, { onHand: num('onHand'), par: num('par'), cost: Math.round(num('cost') * 100) }); close(); return save(it.name + ' updated.'); }
      const name2 = String(v.name || '').trim().slice(0, 60); if (!name2) return env().error('Give the item a name.');
      d.items.push({ id: 'x-' + Date.now().toString(36), name: name2, cat: v.cat, unit: v.unit, area: v.area, supplier: v.supplier, pack: num('pack') || 1, onHand: num('onHand'), par: num('par'), cost: Math.round(num('cost') * 100), counted: day() });
      close(); return save(name2 + ' added to stock.');
    }
    if (name === 'iv-waste') {
      const it = item(v.item), q = num('qty'); if (!it || !q) return env().error('Choose an item and an amount.');
      it.onHand = Math.max(0, it.onHand - q);
      d.waste.unshift({ id: 'WS-' + Date.now().toString(36), item: it.id, qty: q, reason: REASONS.includes(v.reason) ? v.reason : 'Spoiled', date: day(), by: String(v.by || '').slice(0, 60) });
      close(); ui().tab = ui().tab || 'stock'; return save('Waste logged: ' + qty(q, it.unit) + ' of ' + it.name + ' (' + money(it.cost * q) + ').');
    }
    if (name === 'iv-receive') {
      const po = d.orders.find(o => o.id === id); if (!po) return;
      let short = false;
      po.lines = po.lines.map(([iid, q, c], i) => { const got = num('g' + i), price = Math.round(num('p' + i) * 100), it = item(iid); if (it) { it.onHand += got; if (price) it.cost = price; } if (got < q) short = true; return [iid, q, price || c, got]; });
      po.status = short ? 'Short' : 'Received'; po.received = day();
      close(); return save(po.id + (short ? ' received short. The missing items are noted on the order.' : ' received into stock.'));
    }
    if (name === 'iv-recipe') {
      const r = recipe(id), lines = r.lines.map(([iid, q], i) => [iid, Math.max(0, Number(v['q' + i]) || 0)]);
      d.recipes[id] = { lines, price: Math.round(num('price') * 100) };
      return save(r.name + ': plate cost ' + money(plateCost({ lines })) + '.');
    }
  }
  S.register('inventory', { title: 'Inventory & food cost', render, act, submit: submitForm });
  globalThis.PalaceInventory = { numbers, recipe, plateCost, usedToday, suggestions };
})();
