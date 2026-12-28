/* The prices the team sets on the dashboard are laid over the event catalog for every page (palace-pricing.js). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const file = name => fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', name), 'utf8');
function load(saved = {}) {
  const data = new Map(Object.entries(saved).map(([key, value]) => [key, JSON.stringify(value)]));
  const localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) };
  const page = vm.createContext({ localStorage, structuredClone, Date, Math, JSON, Intl });
  page.globalThis = page;
  vm.runInContext(file('website/restaurant-event-catalog.js'), page);
  vm.runInContext(file('shared/palace-pricing.js'), page);
  return page;
}

test('a price set on the dashboard reaches the catalog every page reads, and counts as the restaurant’s own', () => {
  const page = load({ 'palace-event-pricing': { prices: { 'pkg:birthday-feast:price': 139900, 'tray:curries:1': 18500 } } });
  const c = page.RestaurantEventCatalog, feast = c.packageSets[0].items.find(item => item.id === 'birthday-feast');
  assert.equal(feast.price, 139900);
  assert.equal(feast.published, true);
  assert.equal(c.trayPrices.curries[1], 18500);
  assert.equal(page.PalacePricing.original('pkg:birthday-feast:price'), 129900);
});

test('changing, adding, hiding and resetting prices', () => {
  const page = load(), P = page.PalacePricing, c = page.RestaurantEventCatalog;
  assert.deepEqual([...P.setPrices({ 'hall:galaxy:rental': 475000, 'hall:cellar:rental': 200000, 'hall:nowhere:rental': 5 }, 'Rohan')], ['hall:galaxy:rental']); // unchanged and unknown keys are skipped
  assert.equal(c.halls.find(hall => hall.id === 'galaxy').rental, 475000);
  const id = P.add('feast', '', { name: 'Diwali Thali Box', price: 45000, serves: 15, items: [] }, 'Sofia');
  assert.ok(c.feasts.some(feast => feast.id === id && feast.custom));
  P.hide('package', 'garden-shower', true, 'Sofia');
  assert.ok(!c.packageSets.find(set => set.id === 'shower').items.some(item => item.id === 'garden-shower'));
  assert.ok(P.compose(undefined, { keepHidden: true }).packageSets.find(set => set.id === 'shower').items.some(item => item.id === 'garden-shower'));
  assert.equal(P.log().length, 3);
  P.reset('Raj');
  assert.equal(c.halls.find(hall => hall.id === 'galaxy').rental, 450000);
  assert.ok(!c.feasts.some(feast => feast.id === id));
  assert.equal(P.log()[0].reset, true);
});

test('hall rate rules and the price guide for quotes', () => {
  const page = load({ 'palace-event-pricing': { rates: { weekend: 15, midday: 20, peak: 10, peakMonths: [12] } } }), P = page.PalacePricing;
  assert.equal(P.hallRate('galaxy', '2027-01-02', 'evening').total, 517500);            // Saturday evening +15%
  assert.equal(P.hallRate('galaxy', '2027-01-02', 'midday').total, 360000);             // midday −20%
  assert.equal(P.hallRate('galaxy', '2026-12-29', 'evening').total, 495000);            // December +10%
  const guide = P.suggest({ package: 'Royal Birthday Feast', guests: 40 });
  assert.equal(guide.total, 129900 + 10 * 3500);
});
