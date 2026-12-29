/* The banquet seating chart (palace-seating.js): the guest list, seating parties together and the meal counts. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'shared', 'palace-seating.js'), 'utf8');
function load() {
  const data = new Map();
  const localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) };
  const ctx = vm.createContext({ localStorage, Date, Math, JSON, String, Number, Object, Array, Map });
  ctx.globalThis = ctx;
  vm.runInContext(source, ctx);
  return ctx.PalaceSeating;
}
const plain = value => JSON.parse(JSON.stringify(value));

test('a guest list reads names, parties, meals and dietary notes', () => {
  const S = load();
  const list = plain(S.parse('Asha Rao, Rao family, vegetarian, nut allergy\nBen Cole, Cole family, Vegan\nCara Diaz (kids)\nDan Wu (no shellfish)\n\n , , chicken'));
  assert.equal(list.length, 4);
  assert.deepEqual(list.map(g => g.meal), ['veg', 'vegan', 'kids', '']);
  assert.equal(list[0].party, 'Rao family');
  assert.equal(list[0].diet, 'nut allergy');
  assert.equal(list[3].diet, 'no shellfish');
});

test('the sample wedding starts with 96 of 150 seated and seats for everyone', () => {
  const S = load();
  const s = plain(S.summary({ id: 'EVR-1048', guests: 150 }));
  assert.equal(s.guests, 150);
  assert.equal(s.seated, 96);
  assert.equal(s.seats, 150);
  assert.equal(s.over.length, 0);
  assert.ok(s.meals.Vegetarian > 0 && s.meals.Chicken > 0);
});

test('seat everyone keeps each family together and fills every seat', () => {
  const S = load(), row = { id: 'EVR-1048', guests: 150 };
  const plan = S.autoSeat(row);
  const s = S.summary(row);
  assert.equal(s.seated, 150);
  assert.equal(s.over.length, 0);
  // Each family of ten that started unseated now sits at one table
  for (const party of ['Bose family', 'Khanna family', 'Malhotra family', 'Rao family', 'Desai family']) {
    const tables = new Set(plan.guests.filter(g => g.party === party).map(g => g.table));
    assert.equal(tables.size, 1, party + ' is split across ' + [...tables].join(', '));
  }
});

test('a new list keeps the tables of guests already seated', () => {
  const S = load(), row = { id: 'EVR-2000', guests: 40 };
  S.setGuests(row, 'Asha Rao, Rao family\nBen Cole, Cole family');
  const first = S.get(row).guests[0];
  S.assign(row, first.id, 'T2');
  const plan = S.setGuests(row, 'Ben Cole, Cole family\nasha rao, Rao family, veg\nNew Guest');
  assert.equal(plan.guests.find(g => g.name === 'asha rao').table, 'T2');
  assert.equal(plan.guests.find(g => g.name === 'New Guest').table, '');
});

test('removing a table unseats its guests; seats stay between 2 and 20', () => {
  const S = load(), row = { id: 'EVR-2001', guests: 30 };
  S.setGuests(row, 'A, x\nB, x\nC, y');
  S.autoSeat(row);
  const table = S.get(row).guests[0].table;
  const plan = S.removeTable(row, table);
  assert.ok(plan.guests.filter(g => g.party === 'x').every(g => g.table !== table));
  assert.equal(S.editTable(row, 'T0', { seats: 99 }).tables.find(t => t.id === 'T0').seats, 20);
  assert.equal(S.editTable(row, 'T0', { seats: 0 }).tables.find(t => t.id === 'T0').seats, 2);
  const moved = S.move(row, 'T0', -50, 5000).tables.find(t => t.id === 'T0');
  assert.deepEqual([moved.x, moved.y], [40, S.H - 40]);
});
