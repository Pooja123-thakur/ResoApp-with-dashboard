const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { join } = require('node:path');
const scriptPath = require('./support/script-path.cjs');
const source = file => fs.readFileSync(scriptPath(file), 'utf8');

function load() {
  const stored = new Map();
  const context = vm.createContext({ Intl, Date, localStorage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) }, sessionStorage: { getItem: () => null, setItem() {} } });
  context.window = context;
  vm.runInContext(source('website-looks.js'), context);
  vm.runInContext(source('festivals.js'), context);
  return context;
}
const at = iso => new Date(iso + 'T17:00:00Z'); // midday in New York
const weekday = iso => new Date(iso + 'T12:00:00Z').getUTCDay();

test('festivals run in date order, end on or after they start, and wear colors that exist', () => {
  const { PalaceFestivals: F, WebsiteLooks } = load();
  F.list.forEach((item, i) => {
    assert.match(item.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(item.end >= item.date, item.id);
    assert.ok(Object.hasOwn(WebsiteLooks, item.look), item.id + ' look ' + item.look);
    assert.ok(['india', 'usa'].includes(item.kind), item.id);
    assert.ok(item.cta[0] && item.cta[1] && item.plan.prep.length, item.id);
    if (i) assert.ok(item.date >= F.list[i - 1].date, item.id + ' is out of order');
  });
});

test('American holidays fall on the right weekday', () => {
  const { PalaceFestivals: F } = load();
  const day = id => F.list.find(item => item.id === id).date;
  assert.equal(weekday(day('mothers-day-2027')), 0);
  assert.equal(weekday(day('fathers-day-2027')), 0);
  assert.equal(weekday(day('memorial-day-2027')), 1);
  assert.equal(weekday(day('labor-day-2027')), 1);
  assert.equal(weekday(day('thanksgiving-2027')), 4);
});

test('the site keeps its house colors unless the owner turns festival colors on, and then only in the festival’s week', () => {
  const { PalaceFestivals: F } = load();
  assert.equal(F.current(at('2026-12-20'))?.name, 'Christmas');
  assert.equal(F.current(at('2027-10-25'))?.name, 'Diwali');
  assert.equal(F.current(at('2027-02-02')), null);
  assert.equal(F.followsFestivals(), false);
  assert.equal(F.lookFor('navy', at('2027-10-25')), 'navy');
  F.setFollows(true);
  assert.equal(F.lookFor('navy', at('2027-10-25')), 'saffron');
  assert.equal(F.lookFor('navy', at('2027-02-02')), 'navy');
  F.setFollows(false);
  assert.equal(F.lookFor('navy', at('2027-10-25')), 'navy');
});

test('upcoming drops past festivals and filters by kind', () => {
  const { PalaceFestivals: F } = load();
  const list = F.upcoming(at('2027-03-11'));
  assert.ok(list.every(item => item.end >= '2027-03-11'));
  assert.equal(list[0].name, 'Holi');
  assert.ok(F.upcoming(at('2027-03-11'), 'usa').every(item => item.kind === 'usa'));
  assert.equal(F.label(F.list.find(item => item.id === 'eid-al-fitr-2027')), 'Expected Mar 10');
});

test('snow falls over Christmas and New Year only, and the owner can switch it off', () => {
  const { PalaceFestivals: F } = load();
  assert.equal(F.decorFor(at('2026-12-23')), 'snow');
  assert.equal(F.decorFor(at('2027-01-01')), 'snow');
  assert.equal(F.decorFor(at('2027-01-05')), '');
  assert.equal(F.decorFor(at('2027-10-25')), '');
  F.setDecor(false);
  assert.equal(F.decorFor(at('2026-12-23')), '');
});
