/* After the order and after the quote: guest updates reaching the restaurant board (palace-guest-updates.js),
   and the agreement, payment schedule and final guest count of an event (palace-event-plan.js). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const file = name => fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', name), 'utf8');
function page(saved = {}) {
  const data = new Map(Object.entries(saved).map(([key, value]) => [key, JSON.stringify(value)]));
  const localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) };
  const ctx = vm.createContext({ localStorage, structuredClone, Date, Math, JSON, Intl, document: { querySelector: () => null }, addEventListener() {}, setTimeout });
  ctx.globalThis = ctx;
  return { ctx, read: key => JSON.parse(data.get(key) ?? 'null') };
}
const iso = offset => { const at = new Date(Date.now() + offset * 86400000); return [at.getFullYear(), String(at.getMonth() + 1).padStart(2, '0'), String(at.getDate()).padStart(2, '0')].join('-'); };

test('a cancel before acceptance refunds the order; after the kitchen starts it is refused', () => {
  const board = { checkout: { now: 10, feed: [], orders: [
    { id: 'RH-1001', method: 'pickup', status: 'received', payment: 'Paid', cost: { total: 2500 } },
    { id: 'RH-1002', method: 'pickup', status: 'preparing', payment: 'Paid', cost: { total: 1800 } }] } };
  const { ctx, read } = page({ 'palace-owner-review-session': board });
  vm.runInContext(file('shared/palace-guest-updates.js'), ctx);
  const U = ctx.PalaceGuestUpdates;
  U.send('RH-1001', 'cancel'); U.send('RH-1002', 'cancel');
  U.apply();
  const orders = read('palace-owner-review-session').checkout.orders;
  assert.equal(orders[0].status, 'cancelled');
  assert.equal(orders[0].payment, 'Refunded');
  assert.equal(orders[1].status, 'preparing');
  assert.equal(U.result('RH-1002').cancel, 'too-late');
});

test('curbside arrival, a problem report and a rating land on the board once', () => {
  const board = { checkout: { now: 0, feed: [], orders: [
    { id: 'RH-2001', method: 'curbside', status: 'ready', payment: 'Paid', cost: { total: 3000 } },
    { id: 'RH-2002', method: 'delivery', status: 'delivered', payment: 'Paid', cost: { total: 4000 }, name: 'Asha' }] } };
  const { ctx, read } = page({ 'palace-owner-review-session': board });
  vm.runInContext(file('shared/palace-guest-updates.js'), ctx);
  const U = ctx.PalaceGuestUpdates;
  U.send('RH-2001', 'arrive', { spot: '3' });
  U.send('RH-2002', 'issue', { kind: 'cold', items: ['Butter Chicken'], want: 'refund' });
  U.send('RH-2002', 'rating', { stars: 2, tags: ['Cold'], note: 'Lukewarm' });
  U.apply(); U.apply();
  const [a, b] = read('palace-owner-review-session').checkout.orders;
  assert.equal(a.status, 'arrived');
  assert.equal(a.arrivedAt, 0);
  assert.match(b.exceptionType, /Guest report/);
  assert.equal(b.rating.stars, 2);
  assert.equal(U.ratings().length, 1);
  assert.equal(read('palace-owner-review-session').checkout.feed.filter(row => row.orderId === 'RH-2002').length, 2);
});

function events(saved = {}) {
  const p = page(saved);
  vm.runInContext(file('website/restaurant-event-catalog.js'), p.ctx);
  vm.runInContext(file('shared/palace-events.js'), p.ctx);
  vm.runInContext(file('shared/palace-event-plan.js'), p.ctx);
  return p;
}

test('signing needs a full name; the schedule lays payments against the deposit and balance', () => {
  const { ctx } = events(), E = ctx.PalaceEvents, P = ctx.PalaceEventPlan;
  const row = E.add({ service: 'catering', title: 'Lunch', date: iso(10), guests: 40, guest: { name: 'Priya Mehta', email: 'p@example.com' } });
  E.update(row.id, { total: 120000, status: 'Quote sent' });
  assert.ok(P.sign(row.id, 'Priya').error);
  assert.ok(P.sign(row.id, 'Priya Mehta').ok);
  E.update(row.id, { status: 'Deposit paid', paid: 60000 });
  const plan = P.schedule(E.get(row.id));
  assert.deepEqual(JSON.parse(JSON.stringify(plan.map(item => [item.id, item.amount, item.state]))), [['deposit', 60000, 'paid'], ['balance', 60000, 'due']]);
  assert.equal(plan[1].due, P.shift(iso(10), -2));
});

test('a final count changes a per-guest price, keeps the deposit, respects the hall and locks after the deadline', () => {
  const { ctx } = events(), E = ctx.PalaceEvents, P = ctx.PalaceEventPlan;
  const lunch = E.add({ service: 'catering', title: 'Lunch', date: iso(10), guests: 40, guest: { name: 'A B' } });
  E.update(lunch.id, { total: 120000, status: 'Deposit paid', paid: 60000 });
  assert.equal(P.confirmCount(lunch.id, 44, 'A B').total, 132000);
  assert.equal(E.get(lunch.id).guests, 44);
  assert.equal(P.schedule(E.get(lunch.id))[0].amount, 60000);
  const party = E.add({ service: 'banquet', title: 'Party', date: iso(20), guests: 90, hall: 'cellar', guest: { name: 'C D' } });
  E.update(party.id, { total: 500000, status: 'Deposit paid', paid: 100000 });
  assert.match(P.confirmCount(party.id, 150, 'C D').error, /holds up to/);
  const soon = E.add({ service: 'banquet', title: 'Soon', date: iso(3), guests: 50, hall: 'cellar', guest: { name: 'E F' } });
  E.update(soon.id, { total: 300000, status: 'Confirmed', paid: 300000 });
  assert.match(P.confirmCount(soon.id, 55, 'E F').error, /locked/);
  assert.ok(P.confirmCount(soon.id, 55, 'Sofia', 'team').ok); // the team can still change it
});
