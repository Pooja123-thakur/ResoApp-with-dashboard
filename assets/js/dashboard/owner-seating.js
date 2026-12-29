/* The seating chart on the dashboard (Event requests → Event sheet → Seating chart), drawn from PalaceSeating:
   drag tables on the hall plan (or move them with the arrow keys), add and resize tables, seat guests by hand or
   automatically (parties kept together), see meals and dietary notes, and print the chart for the floor team.
   It opens in the suite dialog; the Event requests page passes its seat-* actions and form here. */
(() => {
  const S = window.OwnerSuite, P = () => window.PalaceSeating, E = () => window.PalaceEvents;
  if (!S) return;
  const { esc, field, form, submit, action, pill, modal } = S;
  const view = { picked: '', show: 'unseated', id: '' };
  const say = text => S.env().say(text);

  function body(row) {
    const plan = P().get(row), sum = P().summary(row), t = plan.tables.find(x => x.id === view.picked);
    const guests = plan.guests.filter(g => view.show === 'all' || (view.show === 'unseated' ? !g.table : g.table === view.picked));
    const options = g => `<select data-seat-guest="${esc(g.id)}" aria-label="Table for ${esc(g.name)}"><option value="">Not seated</option>${plan.tables.map(x => `<option value="${esc(x.id)}"${g.table === x.id ? ' selected' : ''}>${x.shape === 'head' ? 'Head table' : 'Table ' + esc(x.n)} (${P().seated(plan, x.id).length}/${x.seats})</option>`).join('')}</select>`;
    const tools = `<div class="se-tools">${action('seat-auto', 'Seat everyone', 'os-primary')}${action('seat-add', '+ Round table', '', { 'data-value': 'round' })}${action('seat-add', '+ Long table', '', { 'data-value': 'long' })}${action('seat-reset', 'Reset layout')}${action('seat-print', 'Print chart')}</div>`;
    const picked = t ? `<section><h3>${t.shape === 'head' ? 'Head table' : 'Table ' + esc(t.n)} · ${P().seated(plan, t.id).length} of ${t.seats}</h3>
      ${form('seat-table', field('n', 'Name or number', t.n, 'text', { maxlength: 12 }) + field('seats', 'Seats', t.seats, 'number', { min: 2, max: 20 }), submit('Save table', 'save', '') + action('seat-remove', 'Remove table', '', { 'data-value': t.id }), t.id)}</section>` : '<p class="adm-muted">Click a table to rename it, change its seats or see who sits there.</p>';
    const meals = Object.entries(sum.meals).map(([m, n]) => pill(m + ' ' + n, 'slate')).join(' ');
    return `${tools}<div class="se-wrap"><div><div class="se-plan" data-seat-plan>${P().svg(row, { picked: view.picked, interactive: true })}</div>
        <p class="se-legend"><span>● seated</span><span>○ free seat</span><span>Green table: full</span><span>Red: too many</span><span>Drag tables, or focus one and use the arrow keys.</span></p></div>
      <aside class="se-side"><section><h3>${sum.seated} of ${sum.guests} guests seated · ${sum.seats} seats at ${sum.tables} tables</h3>${meals ? `<p>${meals}</p>` : ''}${sum.over.length ? `<p class="notice warn">Too many at ${sum.over.map(x => 'table ' + esc(x.n)).join(', ')}.</p>` : ''}${sum.diets.length ? `<p class="adm-muted">${sum.diets.slice(0, 4).map(esc).join(' · ')}${sum.diets.length > 4 ? ' …' : ''}</p>` : ''}</section>
        ${picked}
        <section><h3>Guests</h3><label class="field">Show<select data-seat-show><option value="unseated"${view.show === 'unseated' ? ' selected' : ''}>Not seated yet</option><option value="all"${view.show === 'all' ? ' selected' : ''}>Everyone</option>${t ? `<option value="table"${view.show === 'table' ? ' selected' : ''}>At this table</option>` : ''}</select></label>
          ${guests.length ? `<ul class="se-guests">${guests.slice(0, 200).map(g => `<li><span>${esc(g.name)}<small>${esc([g.party, g.meal ? P().MEALS[g.meal] : '', g.diet].filter(Boolean).join(' · '))}</small></span>${options(g)}</li>`).join('')}</ul>` : `<p class="adm-muted">${plan.guests.length ? 'Nobody here.' : 'No guest list yet. The host can add it in My Palace, or paste it below.'}</p>`}</section>
        <details${plan.guests.length ? '' : ' open'}><summary>${plan.guests.length ? 'Edit the guest list' : 'Paste the guest list'}</summary>${form('seat-guests', field('list', 'One guest per line: name, family or group, meal, dietary note', P().listText(plan), 'textarea', { rows: 8, maxlength: 40000 }), submit('Save guest list', 'save', ''))}</details>
      </aside></div>`;
  }
  function open(row) {
    view.id = row.id;
    modal('Seating chart · ' + row.title, body(row));
    const dialog = S.env().dialog; dialog.classList.add('se-dialog'); dialog.querySelector('.suite-modal')?.classList.add('is-wide');
    dialog.addEventListener('close', () => dialog.classList.remove('se-dialog'), { once: true });
  }
  const refresh = row => { const focus = document.activeElement?.closest?.('[data-seat-table]')?.dataset.seatTable; open(row); if (focus) S.env().dialog.querySelector(`[data-seat-table="${CSS.escape(focus)}"]`)?.focus(); };

  function printChart(row) {
    const plan = P().get(row), sum = P().summary(row), win = window.open('', '_blank', 'width=1000,height=900');
    if (!win) return say('Allow pop-ups to print the seating chart.');
    const byTable = plan.tables.map(t => `<section><h3>${t.shape === 'head' ? 'Head table' : 'Table ' + esc(t.n)} <small>${P().seated(plan, t.id).length}/${t.seats}</small></h3><ol>${P().seated(plan, t.id).map(g => `<li>${esc(g.name)}${g.meal ? ' <em>' + esc(P().MEALS[g.meal]) + '</em>' : ''}${g.diet ? ' <b>' + esc(g.diet) + '</b>' : ''}</li>`).join('')}</ol></section>`).join('');
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Seating ${esc(row.id)}</title><style>body{font:12px/1.4 -apple-system,Segoe UI,sans-serif;margin:20px;color:#111}h1{font-size:18px;margin:0 0 4px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}section{border:1px solid #ccc;border-radius:6px;padding:6px 8px;break-inside:avoid}h3{margin:0 0 4px;font-size:13px}ol{margin:0;padding-left:18px}em{color:#555;font-style:normal}b{color:#b42318;font-weight:600}svg{width:100%;max-height:520px}</style></head><body>
      <h1>${esc(row.title)} · seating</h1><div>${esc(row.id)} · ${sum.seated} of ${sum.guests} seated · ${Object.entries(sum.meals).map(([m, n]) => esc(m) + ' ' + n).join(' · ')}</div>${P().svg(row)}<div class="grid">${byTable}</div></body></html>`);
    win.document.close(); win.focus(); setTimeout(() => win.print(), 250);
  }

  function act(cmd, value, control, row) {
    if (!row || !P()) return;
    if (cmd === 'seat-open') { view.picked = ''; view.show = 'unseated'; return open(row); }
    if (cmd === 'seat-auto') { const before = P().summary(row).seated; P().autoSeat(row); const after = P().summary(row); say((after.seated - before) + ' guests seated' + (after.seated < after.guests ? '; ' + (after.guests - after.seated) + ' still need a table — add tables first.' : '. Everyone has a seat.')); return refresh(row); }
    if (cmd === 'seat-add') { P().addTable(row, value); say('Table added at the bottom of the plan. Drag it into place.'); return refresh(row); }
    if (cmd === 'seat-remove') { P().removeTable(row, value); view.picked = ''; say('Table removed; its guests need new seats.'); return refresh(row); }
    if (cmd === 'seat-reset') { P().reset(row); view.picked = ''; say('Layout reset and seats cleared.'); return refresh(row); }
    if (cmd === 'seat-print') return printChart(row);
  }
  function submitForm(name, values, row, element) {
    if (!row || !P()) return;
    if (name === 'seat-guests') { const plan = P().setGuests(row, values.get('list')); say(plan.guests.length + ' guests on the list.'); return refresh(row); }
    if (name === 'seat-table') { P().editTable(row, element.dataset.id, { n: values.get('n'), seats: Number(values.get('seats')) }); say('Table saved.'); return refresh(row); }
  }
  function change(control, row) {
    if (!row || !P()) return;
    if (control.matches('[data-seat-guest]')) { P().assign(row, control.dataset.seatGuest, control.value); return refresh(row); }
    if (control.matches('[data-seat-show]')) { view.show = control.value; return refresh(row); }
  }

  /* Dragging and keyboard moves on the plan */
  let drag = null;
  const point = (svgEl, event) => { const pt = svgEl.createSVGPoint(); pt.x = event.clientX; pt.y = event.clientY; return pt.matrixTransform(svgEl.getScreenCTM().inverse()); };
  const current = () => E()?.get(view.id);
  document.addEventListener('pointerdown', event => {
    const g = event.target.closest?.('.se-dialog [data-seat-table]'); if (!g) return;
    const svgEl = g.ownerSVGElement, start = point(svgEl, event), plan = P().get(current()), t = plan.tables.find(x => x.id === g.dataset.seatTable);
    drag = { g, svgEl, id: t.id, ox: t.x - start.x, oy: t.y - start.y, x: t.x, y: t.y, moved: false };
    g.setPointerCapture?.(event.pointerId); g.classList.add('is-drag'); event.preventDefault();
  });
  document.addEventListener('pointermove', event => {
    if (!drag) return;
    const at = point(drag.svgEl, event), x = at.x + drag.ox, y = at.y + drag.oy;
    if (Math.abs(x - drag.x) + Math.abs(y - drag.y) > 3) drag.moved = true;
    drag.nx = x; drag.ny = y; drag.g.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
  });
  document.addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag, row = current(); drag = null;
    if (!row) return;
    if (d.moved) P().move(row, d.id, d.nx, d.ny); else { view.picked = view.picked === d.id ? '' : d.id; if (view.picked && view.show === 'table') view.show = 'table'; }
    refresh(row);
  });
  document.addEventListener('keydown', event => {
    const g = event.target.closest?.('.se-dialog [data-seat-table]'); if (!g) return;
    const step = event.shiftKey ? 40 : 10, dx = { ArrowLeft: -step, ArrowRight: step }[event.key] || 0, dy = { ArrowUp: -step, ArrowDown: step }[event.key] || 0;
    const row = current(); if (!row) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); view.picked = view.picked === g.dataset.seatTable ? '' : g.dataset.seatTable; return refresh(row); }
    if (!dx && !dy) return;
    event.preventDefault();
    const t = P().get(row).tables.find(x => x.id === g.dataset.seatTable); P().move(row, t.id, t.x + dx, t.y + dy); refresh(row);
  });

  window.OwnerSeating = { open, act, submit: submitForm, change };
})();
