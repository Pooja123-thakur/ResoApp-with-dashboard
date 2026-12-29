/* Local rehearsal records. Orders and events stay in the existing guest/staff stores. */
globalThis.PalaceDemo = (() => {
  const key = 'palace-rehearsal-v1';
  const board = 'palace-owner-review-session', inbox = 'palace-restaurant-inbox';
  const read = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; }
  };
  const fresh = () => ({
    menu:{}, tables:[], staff:{}, recipes:{'butter-chicken':['Chicken',1], 'garlic-naan':['Flour',1], 'paneer-tikka':['Paneer',1]},
    stock:{Chicken:24, Flour:40, Paneer:8}, suppliers:{Chicken:'Queens Market', Flour:'Mill House', Paneer:'Queens Dairy'},
    purchases:[], tickets:{}, events:{}, log:[], closings:[], offset:0
  });
  const get = () => read(key,null) || fresh();
  const now = () => Date.now() + get().offset;
  const day = (ms=now()) => new Date(ms).toLocaleDateString('sv-SE',{timeZone:'America/New_York'});
  const id = () => crypto.randomUUID().slice(0,8).toUpperCase();
  function change(label,fn) {
    const s=get();
    fn(s);
    s.log.unshift({at:Date.now()+s.offset,label});
    s.log.length=Math.min(200,s.log.length);
    localStorage.setItem(key,JSON.stringify(s));
    return s;
  }
  function menu(rows) {
    const s=get();
    return rows.map(d=>{
      const recipe=s.recipes[d.id], override=s.menu[d.id] || {};
      const spice = ['veg','curries','biryani','indochinese'].includes(d.category) && !d.modifiers?.length && !d.sample;
      const options = spice ? { spiceChoice:true, modifiers:['Medium','Mild','Hot'].map(label=>({id:'heat-'+label.toLowerCase(),label,price:0})) } : {};
      return {...d,...options,...override,available:d.available!==false && override.available!==false && (!recipe || s.stock[recipe[0]]>=recipe[1])};
    });
  }
  function requirements(s,lines) {
    const amounts={};
    for (const line of lines) {
      const recipe=s.recipes[line.dishId];
      if (recipe) amounts[recipe[0]]=(amounts[recipe[0]]||0)+recipe[1]*line.quantity;
    }
    return amounts;
  }
  function check(lines) {
    const s=get();
    for (const [ingredient,qty] of Object.entries(requirements(s,lines))) {
      if (s.stock[ingredient]<qty) return 'Insufficient '+ingredient.toLowerCase()+' portions. Reduce the quantity or choose a different dish.';
    }
    for (const line of lines) {
      if (!line.dishId) continue;
      const override=s.menu[line.dishId];
      if (override?.available===false) return line.name+' is sold out. Remove it from your bag.';
      if (override?.price!=null && (!line.options?.length || line.options.every(x=>['Mild','Medium','Hot'].includes(x))) && override.price!==line.unit) return line.name+' changed price. Remove and add it again to review the new total.';
    }
    return '';
  }
  function record(order) {
    if (get().tickets[order.id]) return;
    change('Order '+order.id+' received',s=>{
      const used=requirements(s,order.lines);
      for (const [name,n] of Object.entries(used)) s.stock[name]-=n;
      s.tickets[order.id]={generated:!!order.generated,lines:order.lines,used,packed:[],created:Date.now()+s.offset};
    });
  }
  const orders = () => [...(read(board,null)?.checkout?.orders||[]),...read(inbox,[]).map(o=>({...o,status:'received'}))];
  const route = method => ['received','confirmed','preparing','ready',...(method==='delivery'?['out','delivered']:method==='curbside'?['arrived','bringing','collected']:['collected'])];
  function move(ref,action,value) {
    const snapshot=read(board,null), order=snapshot?.checkout?.orders?.find(x=>x.id===ref);
    if (!order) throw Error('Open Live orders to receive this ticket first.');
    const s=get(), t=s.tickets[ref] || {packed:[]};
    const path=route(order.method), pos=path.indexOf(order.status);
    if (action==='next') {
      if (pos<0 || !path[pos+1]) throw Error('This ticket has already closed.');
      if (order.status==='confirmed') order.ticketReleased=true;
      if (order.status==='preparing' && Object.keys(order.items).some(k=>!t.packed.includes(k))) throw Error('Check every dish before marking ready.');
      if (order.method==='delivery' && order.status==='ready' && !order.driver) throw Error('Assign a driver first.');
      if (order.status==='out' && !value?.trim()) throw Error('Enter handoff details.');
      if (order.status==='out') t.proof=value.trim();
      order.status=path[pos+1];
      if (order.status==='ready') { order.readyAt=snapshot.checkout.now||0; order.packed=true; }
      if (order.status==='collected' && order.payment==='Pay at pickup') order.payment='Paid';
    } else if (action==='driver') order.driver=value;
    else if (action==='pack') t.packed=t.packed.includes(value)?t.packed.filter(x=>x!==value):[...t.packed,value];
    else if (action==='delay') { order.promise+=10; t.delay=(t.delay||0)+10; }
    else if (action==='cancel') {
      if (pos<0 || pos>1) throw Error('Preparation has started. Use support instead.');
      order.status='cancelled';
      if (order.payment==='Paid') { order.payment='Refunded'; t.refund=order.cost.total; }
    } else if (action==='refund') {
      if (!Number.isInteger(value)||value<=0||value>order.cost.total-(t.refund||0)||order.payment==='Pay at pickup') throw Error('Check the refundable amount.');
      t.refund=(t.refund||0)+value;
      order.payment=t.refund===order.cost.total?'Refunded':'Partially refunded';
    } else throw Error('Unknown ticket action.');
    const label=ref+' · '+action+' · '+order.status;
    (order.events ||= []).unshift(label);
    change(label,d=>{
      d.tickets[ref]=t;
      if (action==='cancel') for (const [name,n] of Object.entries(t.used||{})) d.stock[name]+=n;
    });
    localStorage.setItem(board,JSON.stringify(snapshot));
  }
  const seats=[2,2,4,4,6,8,10,12];
  function reserve(details) {
    const ref='T-'+id();
    change('New reservation '+ref,s=>s.tables.unshift({...details,ref,status:'Requested'}));
    return ref;
  }
  function seat(ref,stage,table) {
    change(ref+' · '+stage,s=>{
      const row=s.tables.find(x=>x.ref===ref);
      if (!row) throw Error('Reservation no longer exists.');
      if (stage==='Reserved') {
        if (!(seats[table]>=row.people)) throw Error('Choose a larger table.');
        if (s.tables.some(x=>x!==row && x.table===table && x.date===row.date && Math.abs(x.minute-row.minute)<90 && !['Cancelled','Released','No show'].includes(x.status))) throw Error('This table already has a reservation within 90 minutes.');
        row.table=table;
      }
      if (['Arrived','Seated'].includes(stage) && s.tables.some(x=>x!==row && x.table===row.table && ['Seated','Cleaning','Arrived'].includes(x.status))) throw Error('Wait until this table is released.');
      row.status=stage;
    });
  }
  return {key,board,inbox,get,change,now,day,id,menu,check,record,orders,move,route,reserve,seat,seats};
})();
