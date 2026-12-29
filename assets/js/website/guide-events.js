// Keep the complete agenda readable when scripts are disabled.
(() => {
  const agenda = document.querySelector('#agenda');
  const events = Array.from(agenda.children);
  const month = document.querySelector('#month');
  const view = document.querySelector('#event-view');
  const calendar = document.querySelector('#calendar');
  const date = row => row.querySelector('time').dateTime;
  const months = [...new Set(events.map(row => date(row).slice(0, 7)))];
  const label = key => new Date(key + '-01T12:00Z').toLocaleString('en-US', {month:'long', year:'numeric', timeZone:'UTC'});
  months.forEach(key => month.add(new Option(label(key), key)));
  function render() {
    const grid = view.value === 'calendar';
    agenda.hidden = grid;
    agenda.classList.toggle('pinboard', view.value === 'pinboard');
    events.forEach(row => { row.hidden = !!month.value && !date(row).startsWith(month.value); });
    calendar.replaceChildren();
    if (!grid) return;
    for (const key of month.value ? [month.value] : months) {
      const heading = document.createElement('h2');
      heading.textContent = label(key);
      const days = document.createElement('div');
      days.className = 'days';
      const first = new Date(key + '-01T12:00Z');
      for (const day of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']) {
        const name = document.createElement('b');
        name.textContent = day;
        days.append(name);
      }
      for (let n = 1; n <= 31; n++) {
        const current = new Date(first);
        current.setUTCDate(n);
        if (current.getUTCMonth() !== first.getUTCMonth()) break;
        const rows = events.filter(row => date(row) === current.toISOString().slice(0,10));
        const cell = document.createElement(rows.length ? 'a' : 'span');
        if (n === 1) cell.style.gridColumnStart = first.getUTCDay()+1;
        cell.textContent = n;
        if (rows.length) {
          cell.href = '#date-' + date(rows[0]);
          cell.setAttribute('aria-label', rows[0].querySelector('h3').textContent);
        }
        days.append(cell);
      }
      calendar.append(heading,days);
      events.filter(row => date(row).startsWith(key)).forEach(row => {
        const copy = row.cloneNode(true);
        copy.id = 'date-' + date(row);
        calendar.append(copy);
      });
    }
  }
  month.onchange = view.onchange = render;
  document.querySelector('#filters').hidden = false;
  render();
})();
