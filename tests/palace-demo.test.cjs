const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');

function setup() {
  const data=new Map();
  const ctx=vm.createContext({crypto,Intl,URLSearchParams,location:{search:''},
    document:{dispatchEvent(){}},CustomEvent:class {},
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}});
  ctx.window=ctx;
  for(const name of ['shared/palace-demo','shared/restaurant-data','shared/restaurant-core','shared/restaurant-review',
    'website/restaurant-event-catalog','shared/palace-pricing','shared/palace-events','website/restaurant-event-cart']){
    vm.runInContext(fs.readFileSync(__dirname+'/../assets/js/'+name+'.js','utf8'),ctx);
  }
  return ctx;
}

test('staff holds block individual and combined hall slots until released',()=>{
  const {PalaceEvents:E,RestaurantEventCart:c}=setup();
  const date=c.shift(c.today(),75);
  const open=hall=>c.openSlots(hall,date).includes('evening');
  assert.ok(open('combined'));
  const hold=E.add({service:'ballroom',hall:'galaxy',date,slot:'evening',guests:40});
  assert.ok(!open('galaxy')&&!open('combined')&&open('skylark')&&open('cellar'));
  assert.ok(c.openSlots('galaxy',date,undefined,hold.id).includes('evening'));
  E.update(hold.id,{status:'Cancelled'});
  assert.ok(open('combined'));
  E.add({service:'ballroom',hall:'combined',date,slot:'evening',guests:260});
  assert.ok(!open('galaxy')&&!open('skylark')&&open('cellar'));
});

test('a new hold during review prevents a stale booking and preserves the draft',()=>{
  const {PalaceEvents:E,RestaurantEventCart:c}=setup();
  const date=c.shift(c.today(),60);
  c.set({occasion:'Birthday',place:'hall',date,hall:'galaxy',slot:'evening',guests:50,food:'own'});
  assert.equal(c.issues(c.plan).length,0);
  const hold=E.add({service:'ballroom',hall:'combined',date,slot:'evening'});
  assert.equal(c.book(),null);
  assert.equal(c.plan.date,date);
  E.update(hold.id,{status:'Cancelled'});
  const booked=c.book();
  E.update(booked.ref,{paid:booked.total,status:'Confirmed'});
  assert.equal(c.bookings()[0].paid,booked.total);
  E.update(booked.ref,{status:'Cancelled'});
  assert.ok(c.openSlots('galaxy',date).includes('evening'));
});

test('menu prices, modifiers, quantities and recipe inventory are shared',()=>{
  const {PalaceDemo:d,Restaurant:r}=setup();
  const dishId='butter-chicken';
  d.change('Price',s=>s.menu[dishId]={price:1500});
  assert.ok(r.add(dishId,2,['heat-hot']));
  assert.equal(r.bag[0].unit,1500);
  assert.equal(r.bag[0].options[0],'Hot');
  assert.match(d.check([{...r.bag[0],unit:1400}]),/price/);
  assert.match(d.check([{dishId,quantity:25}]),/Insufficient/);
  const order={id:'RH-111111',lines:[{dishId,quantity:24}]};
  d.record(order);d.record(order);
  assert.equal(d.get().stock.Chicken,0);
  assert.ok(!r.add(dishId,1));
});

test('pack, dispatch and handoff gates plus refund ceiling',()=>{
  const {PalaceDemo:d,localStorage:store,RestaurantReview:review}=setup();
  const id='WEB-123456';
  store.setItem(d.inbox,JSON.stringify([{id,method:'delivery',items:{butter:1},cost:{total:500}}]));
  review.takeInbox();review.takeInbox();
  assert.equal(d.orders().length,1);
  const advance=()=>d.move(id,'next');
  advance();advance();assert.throws(advance,/dish/);
  d.move(id,'pack','butter');advance();assert.throws(advance,/driver/);
  d.move(id,'driver','Driver');advance();assert.throws(advance,/handoff/);
  d.move(id,'next','Guest received it');
  assert.equal(d.orders()[0].status,'delivered');
  d.move(id,'refund',200);
  assert.throws(()=>d.move(id,'refund',301),/amount/);
  d.move(id,'refund',300);
  assert.equal(d.orders()[0].payment,'Refunded');
});

test('host stand checks capacity, time and cleaning before arrival',()=>{
  const {PalaceDemo:d}=setup();
  const guest={name:'Guest',date:d.day(),minute:720,people:4};
  const a=d.reserve(guest),b=d.reserve(guest);
  assert.throws(()=>d.seat(a,'Reserved',0),/larger/);
  d.seat(a,'Reserved',2);
  assert.throws(()=>d.seat(b,'Reserved',2),/90/);
  d.seat(a,'Arrived');d.seat(a,'Seated');d.seat(a,'Cleaning');
  const c=d.reserve({...guest,minute:840});
  d.seat(c,'Reserved',2);
  assert.throws(()=>d.seat(c,'Arrived'),/released/);
  d.seat(a,'Released');d.seat(c,'Arrived');
});

test('studio holds expire on the demo clock while quoted dates stay blocked',()=>{
  const {PalaceDemo:d,PalaceEvents:e,RestaurantEventCart:c}=setup();
  const date=c.shift(c.today(),60);
  const hold={date,hall:'galaxy',slot:'midday',expires:d.now()+900000};
  e.add(hold);
  const quote=e.add({...hold,slot:'evening'});
  e.update(quote.id,{status:'Quote sent'});
  assert.equal(c.openSlots('combined',date).length,0);
  d.change('Advance',x=>x.offset+=900000);
  assert.ok(c.openSlots('combined',date).includes('midday'));
  assert.ok(!c.openSlots('combined',date).includes('evening'));
});

test('cancel restores ingredients once, even after reopening the board',()=>{
  const {PalaceDemo:d,localStorage:store,RestaurantReview:review}=setup();
  const id='WEB-123456';
  store.setItem(d.inbox,JSON.stringify([{id,method:'delivery',items:{butter:1},cost:{total:500}}]));
  review.takeInbox();
  d.record({id,lines:[{dishId:'butter-chicken',quantity:1}]});
  assert.equal(d.get().stock.Chicken,23);
  d.move(id,'cancel');
  assert.throws(()=>d.move(id,'cancel'));
  assert.equal(d.get().stock.Chicken,24);
  assert.equal(d.get().tickets[id].refund,500);
});
