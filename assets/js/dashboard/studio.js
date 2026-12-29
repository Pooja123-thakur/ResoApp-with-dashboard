(() => {
  'use strict';
  const D=PalaceDemo, E=PalaceEvents, P=PalacePricing, C=RestaurantEventCatalog;
  const $=s=>document.querySelector(s), root=$('#workspace'), dialog=$('dialog');
  const roles={home:'Service overview',guest:'Guest activity',orders:'Live orders',kitchen:'Kitchen & packing',drivers:'Delivery',tables:'Host stand',events:'Event sales',catering:'Catering',decor:'Décor & vendors',stock:'Menu & stock',team:'Staff shifts',finance:'Finance'};
  const route=()=>Object.hasOwn(roles,location.hash.slice(1))?location.hash.slice(1):'home';
  const e=text=>String(text??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const usd=n=>((n||0)/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
  const time=n=>new Date(n).toLocaleString('en-US',{timeZone:'America/New_York',dateStyle:'short',timeStyle:'short'});
  const sum=(rows,fn)=>rows.reduce((n,x)=>n+(fn(x)||0),0);
  const tag=(text,warn=false)=>`<span class="tag ${warn?'warn':''}">${e(text)}</span>`;
  const row=(a,b)=>`<div class="row">${a}${b}</div>`;
  const tools=(...list)=>'<div class="actions">'+list.join('')+'</div>';
  const link=(href,label)=>`<a href="${e(href)}">${e(label)}</a>`;
  const btn=(action,label,id='',value='',primary=false)=>`<button type="button" class="${primary?'primary':''}" data-action="${action}" data-id="${e(id)}" data-value="${e(value)}">${e(label)}</button>`;
  const form=(action,id,body,label)=>`<form data-do="${action}" data-id="${e(id)}">${body}<button class="primary">${e(label)}</button></form>`;
  const input=(name,label,value='',attrs='')=>`<label>${e(label)}<input name="${name}" value="${e(value)}" required ${attrs}></label>`;
  const number=(name,label,value,min=1,max=10000)=>input(name,label,value,`type="number" min="${min}" max="${max}"`);
  const select=(name,label,options,current)=>`<label>${label}<select name="${name}" required>${options.map(([key,title])=>`<option value="${e(key)}" ${key===current?'selected':''}>${e(title)}</option>`).join('')}</select></label>`;
  const panel=(title,body)=>`<section><h2>${e(title)}</h2>${body||'<p>No activity yet.</p>'}</section>`;
  const stats=entries=>'<div class="stats">'+entries.map(([label,val])=>`<section><small>${e(label)}</small><strong class="metric">${e(val)}</strong></section>`).join('')+'</div>';
  const line=(label,text)=>row('<strong>'+e(label)+'</strong>','<p>'+e(text)+'</p>');
  const details=(title,body)=>`<details><summary>${e(title)}</summary>${body}</details>`;
  const names=['Asha · Host','Dev · Kitchen','Maya · Events','Ravi · Driver','Priya · Manager'];
  const vendors=['POParazzi Balloons','Magical Events Decorations','TLC Entertainment & Event Group','Blue Elephant Decor','DJ Krish Entertainment'];
  const nextDay=()=>D.day(D.now()+86400000*14);
  const closed=o=>['collected','delivered','cancelled'].includes(o.status);
  const dishes=RestaurantData.dishes.filter(x=>!x.sample && x.price!=null);
  const catalog=id=>dishes.find(x=>x.id===id);
  let s,orders,events,focusId='',noticeTimer;
  function notice(msg) {
    $('#notice').textContent=msg;
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>$('#notice').textContent='',5000);
  }
  const ticket=o=>s.tickets[o.id]||{};
  const paid=o=>o.payment==='Pay at pickup'||o.payment==='Refunded'?0:Math.max(0,o.cost.total-(ticket(o).refund||0));
  const activeEvents=()=>events.filter(x=>!['Cancelled','Completed'].includes(x.status));
  function home() {
    const active=orders.filter(o=>!closed(o));
    return stats([['Food receipts',usd(sum(orders,paid))],['Active tickets',active.length],['Open events',activeEvents().length],['On shift',Object.values(s.staff).filter(x=>x.state==='Working').length]])+
      panel('Run a service',tools(btn('seed','Start a delivery','','',true),link('index.html#menu-book','Order from menu'),link('final-pages.html?view=reservations','Reserve a table'),link('final-pages.html?view=celebrate','Plan a celebration'),btn('lead','New inquiry'))+
      '<p>Follow the same ticket through Live orders, Kitchen, Delivery and Guest activity. Open a second tab to watch changes as they happen.</p>')+
      '<div class="grid">'+panel('Needs attention',[
        ['orders','Awaiting acceptance',active.filter(x=>x.status==='received').length],
        ['orders','Open support cases',orders.filter(x=>ticket(x).issue&&!ticket(x).resolved).length],
        ['tables','New table requests',s.tables.filter(x=>x.status==='Requested').length],
        ['events','Unquoted inquiries',events.filter(x=>x.status==='New request').length],
        ['stock','Low stock',Object.values(s.stock).filter(n=>n<6).length]
      ].map(([hash,label,n])=>row(link('#'+hash,label),tag(n,n>0))).join(''))+
      panel('Shift activity',s.log.slice(0,7).map(x=>line(x.label,time(x.at))).join(''))+'</div>';
  }
  function service(role) {
    const guest=role==='guest', kitchen=role==='kitchen', driver=role==='drivers';
    const pool=orders.filter(o=>driver?o.method==='delivery'&&!closed(o):kitchen?['confirmed','preparing','ready'].includes(o.status):true);
    const intro={guest:'This browser’s demo history across customers.',kitchen:'Check individual dishes, then release the whole order.',drivers:'Assign a driver, dispatch and record the handoff.',orders:'Accept the order, then send it to the kitchen.'};
    const kitchenDishes=[...RestaurantReview.demoDishes,...(RestaurantReview.readOwnerSession()?.checkout?.extraDishes||[])];
    return tools(link(guest?'index.html#menu-book':kitchen?'owner-dashboard.html?page=kitchen':driver?'owner-dashboard.html?panel=orders&queue=delivery#owner-orders':'owner-dashboard.html?page=orders',guest?'Browse menu':'Open full workspace'),btn('seed','New delivery'),btn('rush','Simulate rush'))+
      '<p>'+intro[role]+'</p><div class="grid">'+(pool.map(o=>{
        const t=ticket(o),path=D.route(o.method),i=path.indexOf(o.status),next=path[i+1];
        const actions=[];
        if (!guest&&!closed(o)) {
          if (o.method==='delivery'&& !kitchen) actions.push(form('driver',o.id,select('name','Driver',['Ravi Kumar','Anita Desai','Mohit Rao'].map(x=>[x,x]),o.driver),'Assign'));
          if (next && i>=0 && (!driver||['ready','out'].includes(o.status)) && !(kitchen&&o.status==='ready'))
            actions.push(o.status==='out'?form('next',o.id,input('proof','Handoff note'),'Mark delivered'):btn('next',({confirmed:'Accept',preparing:'Start prep',ready:'Mark ready',out:'Dispatch',arrived:'Customer arrived',bringing:'Take to car',collected:'Confirm pickup'})[next],o.id,o.status,true));
          actions.push(btn('delay','+10 min',o.id));
        }
        if (i===0||i===1) actions.push(btn('cancel','Cancel order',o.id));
        if (guest && closed(o) && o.status!=='cancelled' && t.lines?.every(x=>x.dishId)) actions.push(btn('repeat','Reorder',o.id));
        if (guest && closed(o) && o.status!=='cancelled') actions.push(form('rate',o.id,number('stars','Rating / 5',t.stars||5,1,5),'Save rating'));
        if (guest && !t.issue) actions.push(form('issue',o.id,input('text','Report an issue'),'Send'));
        if (t.issue&&!guest&&!t.resolved) actions.push(btn('resolve','Resolve issue',o.id));
        if (!guest&&!driver&&!kitchen&&paid(o)>0) actions.push(details('Simulate refund',form('refund',o.id,input('amount','Amount ($)',(paid(o)/100).toFixed(2),'type="number" step=".01" min=".01"'),'Refund')));
        const items=Object.entries(o.items).map(([id,n])=>{
          const d=kitchenDishes.find(x=>x.id===id);
          return row('<div><small>'+e(d?.kds||d?.station||'Packing')+'</small>'+e(n+' × '+(d?.name||id))+'</div>',o.status==='preparing'&&!guest&&!driver?btn('pack',t.packed?.includes(id)?'✓ Packed':'Pack',o.id,id):'');
        }).join('');
        return panel(o.id+' · '+o.method,row(tag(o.status),'<strong>'+usd(o.cost.total)+'</strong>')+
          '<progress aria-label="Order progress" max="'+path.length+'" value="'+(i+1)+'"></progress>'+line(o.name,o.driver||o.payment)+
          (o.address?'<p>'+e(o.address)+'</p>':'')+
          (o.vehicle?.instructions?line('Notes',o.vehicle.instructions):'')+items+
          details('Receipt breakdown', [['Subtotal','subtotal'],['Delivery','fee'],['Tax','tax'],['Tip','tip'],['Total','total']].map(([label,k])=>line(label,usd(o.cost[k]))).join(''))+
          (t.stars?line('Guest rating',t.stars+' / 5'):'')+
          (t.proof?line('Handoff',t.proof):'')+(t.delay?tag('Delayed '+t.delay+' min',true):'')+(t.issue?line(t.resolved?'Resolved':'Support',t.issue):'')+
          (t.refund?line('Refund',usd(t.refund)):'')+tools(...actions)+btn('print','Print receipt',o.id));
      }).join('')||panel('No tickets here','<p>Start a delivery and accept it in Live orders.</p>'))+'</div>'+
      (guest?tables(true)+eventView(true):'');
  }
  function tables(guest=false) {
    const steps={Requested:['Waitlisted','Cancelled'],Waitlisted:['Cancelled'],Reserved:['Arrived','No show','Cancelled'],Arrived:['Seated'],Seated:['Cleaning'],Cleaning:['Released']};
    const floor=D.seats.map((n,i)=>{
      const current=s.tables.find(x=>x.table===i&&['Seated','Cleaning','Arrived'].includes(x.status));
      const reserved=s.tables.filter(x=>x.table===i&&x.status==='Reserved').length;
      return ['T'+(i+1)+' · '+n+' seats',current?.status|| (reserved?reserved+' booked':'Free')];
    });
    return (guest?'':stats(floor)+panel('Walk-in or reservation',form('table','',input('name','Guest')+input('date','Date',D.day(),'type="date"')+input('time','Time','18:30','type="time"')+number('people','Guests',2,1,100),'Add party')))+
      panel('Table requests',s.tables.map(x=>{
        const n=x.minute;
        const assign=!guest&&['Requested','Waitlisted'].includes(x.status)&&x.people<=12?form('seat',x.ref,select('table','90-minute table',D.seats.flatMap((count,i)=>count>=x.people?[[i,'T'+(i+1)+' · '+count+' seats']]:[])),'Reserve'):'';
        return '<article>'+row('<h3>'+e(x.name)+' · '+x.people+' guests</h3>',tag(x.status))+line(x.date+' · '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0'),x.table!=null?'Table '+(x.table+1):x.ref)+
          '<p>'+e(x.notes)+'</p>'+assign+tools(...(steps[x.status]||[]).filter(v=>!guest||['Cancelled','Arrived'].includes(v)).map(v=>btn('seat',v,x.ref,v)))+'</article>';
      }).join(''));
  }
  function eventView(guest=false) {
    return (guest?'':panel('Temporary hall hold',form('hold','',select('hall','Room',C.halls.map(x=>[x.id,x.name]))+
      input('date','Date',nextDay(),'type="date" min="'+D.day()+'"')+select('slot','Time',[['midday','Midday'],['evening','Evening']])+number('guests','Guests',50,1,400),'Hold 15 minutes')))+
      tools(link('owner-dashboard.html?page=ballroom&view=calendar','Hall calendar'),link('final-pages.html?view=celebrate','Planner'),link('owner-dashboard.html?page=banquets','Team inbox'),btn('lead','New inquiry'))+
      panel(guest?'Events & quotations':'Event pipeline',events.map(x=>{
        const t=s.events[x.id]||{},work=[];
        const signed=t.signature && t.signedAmount===x.total;
        const deposit=x.deposit||Math.round(x.total*(x.hall?.length ? .2 : .5));
        const due=Math.max(0,x.total-x.paid);
        if (!guest&&['New request','Quote sent'].includes(x.status)) work.push(form('quote',x.id,input('amount','Quote total ($)',((x.total||P.suggest(x)?.total||100000)/100).toFixed(2),'type="number" step=".01" min="1"'),'Send quote'));
        if (x.status==='Quote sent' && !x.website) {
          if (!signed) work.push(form('sign',x.id,input('signature','Type name to approve this demo agreement'),'Sign'));
          else work.push(btn('deposit','Pay '+usd(Math.min(due,deposit))+' deposit',x.id));
          work.push(btn('revise','Request revision',x.id));
        }
        if (due && ['Confirmed','Deposit paid'].includes(x.status)) work.push(btn('balance','Pay balance '+usd(due),x.id));
        if (!guest&&x.status==='Confirmed'&&!due) work.push(btn('finish','Complete event',x.id));
        if (!['Completed','Cancelled'].includes(x.status)) work.push(btn('cancelEvent','Cancel event',x.id));
        return '<article>'+row('<h3>'+e(x.title)+'</h3>',tag(x.status))+line(x.id+' · '+x.date+' · '+(x.slot||x.time||''),x.guests+' guests · '+(x.hall?E.hallName(x.hall):x.service))+
          (x.expires&&x.status==='New request'?line('Hold expires',time(x.expires)):'')+
          line('Quote '+usd(x.total),'Paid '+usd(x.paid))+
          details('Event order & agreement', (x.details||[]).map(pair=>line(...pair)).join('')+line('Approved by',signed?t.signature:'Awaiting approval')+line('Deposit',usd(deposit))+line('Vendor',t.vendor||'Unassigned')+line('Design',t.design||'Pending')+
          '<p>Demo terms · The quoted deposit reserves the date. Balance due before completion. Cancellation releases the date and simulates return of payments.</p>'+
          (t.quotes||[]).map((v,i)=>line('Revision '+(i+1),usd(v))).join('')+btn('print','Print event order',x.id))+
          tools(...work)+'</article>';
      }).join(''));
  }
  function production(decor) {
    const list=activeEvents().filter(x=>decor?['decor','banquet','ballroom'].includes(x.service):['catering','banquet'].includes(x.service));
    const trays=dishes.filter(x=>C.trayPrices[x.category]);
    const totals={};
    const rows=list.map(x=>{
      const t=s.events[x.id]||{};
      const load=P.dayLoad(decor?'decor':'catering',x.date);
      const label=decor?load.setups+' / '+load.cap.decorSetups+' setups':load.guests+' / '+load.cap.cateringGuests+' guests';
      const options=decor?select('vendor','Preferred vendor',vendors.map(v=>[v,v]),t.vendor)+input('design','Design brief',t.design||'Ivory linens, gold accents'):
        select('dish','Dish',trays.map(d=>[d.id,d.name]))+number('count','Guests',x.guests||25,1,2000)+number('yield','Servings per half pan',25);
      const stages=decor?['Design approved','Installed','Removed']:['Prepared','Packed','Handed over'];
      const planned=E.BOOKINGS && JSON.parse(localStorage.getItem(E.BOOKINGS)||'[]').find(b=>b.ref===x.id)?.plan?.trays||{};
      const preset=Object.entries(planned).map(([key,size])=>({dish:catalog(key)?.name||key,qty:size.half+size.full*2,cost:size.half*(C.trayPrices[catalog(key)?.category]?.[0]||0)+size.full*(C.trayPrices[catalog(key)?.category]?.[1]||0)}));
      const traysForEvent=[...preset,...(t.trays||[])];
      const ready=decor?t.vendor:traysForEvent.length;
      const lines=traysForEvent.map(a=>{
        const k=x.date+' · '+a.dish;
        totals[k]=(totals[k]||0)+a.qty;
        return line(a.dish,a.qty+' half pans · '+usd(a.cost));
      }).join('');
      return '<article>'+line(x.title,x.date+' · '+x.guests+' guests')+row('Day capacity',tag(label,load.state!=='open'))+form(decor?'vendor':'tray',x.id,options,decor?'Save brief':'Add trays')+
        (decor?(t.vendor?line(t.vendor,t.design):''):lines+(t.trays?.length?btn('removeTray','Undo last addition',x.id):''))+
        (ready?tools(tag(t[decor?'setup':'prep']||'Planned'),...stages.filter((_,i)=>i===stages.indexOf(t[decor?'setup':'prep'])+1).map(v=>btn(decor?'setup':'prep',v,x.id,v,true))):'')+'</article>';
    }).join('');
    return tools(link(decor?'menus/':'final-pages.html?view=catering',decor?'Vendor contacts':'Catering planner'),link('#events','Event sales'))+
      (!decor?panel('Production by day',Object.entries(totals).map(([k,n])=>line(k,n+' half pans')).join('')||'<p>Add trays to see combined production. Sample yields are editable. Two half pans count as one full pan in production. Estimates do not change a signed quote.</p>'):'')+panel(decor?'Design approvals':'Tray estimates',rows);
  }
  function stock() {
    const items=Object.keys(s.stock);
    const selected=catalog(focusId)||catalog('butter-chicken')||dishes[0],item=s.menu[selected.id]||{};
    return stats(items.map(k=>[k+' · portions',s.stock[k]]))+
      panel('Publish menu changes',form('publish',selected.id,select('item','Dish',dishes.map(d=>[d.id,d.name]),selected.id)+
        input('amount','Price ($)',((item.price??selected.price)/100).toFixed(2),'type="number" min=".01" max="999" step=".01"')+
        select('status','Availability',[['yes','Available'],['no','Sold out']],item.available===false?'no':'yes'),'Publish')+
        '<p>Open the interactive menu to see changes. Stock limits apply to mapped dishes. Printed and static menus use the base catalog.</p>'+
        form('recipe',selected.id,select('ingredient','Ingredient',items.map(x=>[x,x]),s.recipes[selected.id]?.[0])+number('qty','Portions per serving',s.recipes[selected.id]?.[1]||1),'Map dish'))+
      panel('Stock & suppliers',items.map(k=>'<article>'+row('<h3>'+e(k)+'</h3>',tag(s.stock[k]+' left',s.stock[k]<6))+
        form('purchase',k,input('supplier','Supplier',s.suppliers[k])+number('qty','Portions',20),'Order')+
        form('waste',k,number('qty','Waste',1),'Record waste')+'</article>').join(''))+
      panel('Purchase orders',s.purchases.map(p=>row(e(p.name+' · '+p.qty+' from '+p.supplier),p.received?tag('Received'):btn('receive','Receive',p.id))).join(''));
  }
  function team() {
    return panel('Shift roster',names.map(n=>{
      const x=s.staff[n]||{};
      return '<article>'+row('<h3>'+e(n)+'</h3>',tag(x.state||'Off duty'))+
        form('task',n,input('task','Assignment',x.task||''),'Assign')+
        tools(...(x.state==='Working'?['Break','Off duty']:['Working']).map(v=>btn('shift',v==='Working'?'Start work':v,n,v)),x.task?btn('done','Finish task',n):'')+
        '<small>'+e(x.last||'')+'</small></article>';
    }).join(''))+panel('Explore a staff role',tools(...Object.entries({owner:'Owner',manager:'Manager',headchef:'Head chef',events:'Events',dispatcher:'Dispatcher'}).map(([role,label])=>link('owner-dashboard.html?role='+role,label))));
  }
  function finance() {
    const receipts=sum(orders,paid), deposits=sum(events,x=>x.paid), refunds=sum(orders,x=>ticket(x).refund);
    return stats([['Food, net',usd(receipts)],['Food refunds',usd(refunds)],['Event payments',usd(deposits)],['Event balance',usd(sum(activeEvents(),x=>x.total-x.paid))]])+
      panel('Activity across this demo',orders.map(o=>line(o.id+' · '+o.payment,usd(paid(o)))).join('')+events.filter(x=>x.paid).map(x=>line(x.id+' · '+x.title,usd(x.paid))).join('')+
        tools(btn('csv','Export CSV'),btn('closeDay','Save closing snapshot','','',true)))+
      panel('Closing history',s.closings.map(x=>line(time(x.at),usd(x.total))).join(''));
  }
  function render() {
    RestaurantReview.takeInbox();
    s=D.get();orders=D.orders().filter(o=>o.cost && o.items);events=E.all();
    const role=route();
    $('h1').textContent=roles[role];
    $('#mobile-role').replaceChildren(...Object.entries(roles).map(([k,v])=>new Option(v,k,false,k===role)));
    $('nav').innerHTML=Object.entries(roles).map(([k,v])=>`<a href="#${k}" ${role===k?'aria-current="page"':''}>${v}</a>`).join('');
    root.innerHTML=({home,tables,events:eventView,stock,team,finance,decor:()=>production(true),catering:()=>production(false)})[role]?.()??service(role);
  }
  function generate(method) {
    let id;
    do { id='WEB-'+(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000); } while(D.orders().some(x=>x.id===id));
    const lines=['butter-chicken','garlic-naan'].map(key=>{
      const d=catalog(key);return {dishId:key,quantity:1,name:d.name,unit:s.menu[key]?.price??d.price};
    });
    const problem=D.check(lines);if(problem)throw Error(problem);
    const subtotal=sum(lines,x=>x.unit),tax=Math.round(subtotal*.08875),fee=method==='delivery'?399:0;
    const order={id,method,branchId:'richmond',payment:'Paid',name:'Simran · Demo',phone:'718-555-0101',
      address:fee?'120-14 Liberty Ave, Queens, NY 11419':'',items:{butter:1,naan:1},spice:'Medium',
      cost:{subtotal,tax,fee,tip:0,total:subtotal+tax+fee},etaMinutes:30};
    RestaurantReview.takeInbox();
    localStorage.setItem(D.inbox,JSON.stringify([order]));
    RestaurantReview.takeInbox();
    D.record({id,lines,generated:true});
  }
  function action(a,id,v,f,el) {
    if (Object.values(f).some(value=>typeof value==='string'&&!value.trim())) throw Error('Fill in the required details.');
    const update=(label,fn)=>D.change(label,fn);
    const event=E.get(id);
    if (event && ['deposit','sign','revise','balance','quote','finish'].includes(a)) {
      const old=events.find(x=>x.id===id);
      if(!old || old.total!==event.total || old.paid!==event.paid || old.status!==event.status) throw Error('Event changed in another tab. Refresh and review before continuing.');
    }
    const info=(label,fn)=>update(id+' · '+label,d=>fn(d.events[id]||={}));
    const change=(status,props={})=>E.update(id,{status,...props},{text:status,guest:true});
    const cents=Math.round(Number(f.amount)*100);
    switch(a){
      case 'repeat':{
        const lines=s.tickets[id].lines;
        const menu=Restaurant.menuFor();
        const next=lines.map(line=>{
          const dish=menu.find(x=>x.id===line.dishId);
          if(!dish)throw Error(line.name+' is unavailable.');
          const opts=line.options||[];
          const modifiers=(dish.modifiers||[]).filter(m=>opts.includes(m.label));
          if(modifiers.length!==opts.length)throw Error('Options changed. Select the dish again.');
          return {...line,unit:dish.price,ids:modifiers.map(m=>m.id)};
        });
        const issue=D.check([...Restaurant.bag,...next]);if(issue)throw Error(issue);
        next.forEach(line=>Restaurant.add(line.dishId,line.quantity,line.ids));
        location.href='order-flow.html?from=website';return;
      }
      case 'seed':case 'rush':{
        const qty=a==='rush'?3:1;
        const issue=D.check(['butter-chicken','garlic-naan'].map(dishId=>({dishId,unit:s.menu[dishId]?.price??catalog(dishId).price,quantity:qty})));
        if(issue)throw Error(issue);
        generate('delivery');
        if(a==='rush'){generate('pickup');generate('curbside');}
        location.hash='orders';break; }
      case 'next':case 'pack':case 'driver':case 'delay':case 'cancel':case 'refund':
        if(a==='next'&&v&&D.orders().find(o=>o.id===id)?.status!==v)throw Error('Ticket changed. Refresh before continuing.');
        if(a==='cancel'&&!confirm('Cancel this demo order?'))return;
        D.move(id,a,f.proof||f.name||(a==='refund'?cents:v));break;
      case 'issue':case 'rate':case 'resolve':
        update(id+' · '+a,d=>Object.assign(d.tickets[id]||={packed:[]},a==='issue'?{issue:f.text}:a==='rate'?{stars:f.stars}:{resolved:true}));break;
      case 'table':{
        const [h,m]=f.time.split(':').map(Number);
        D.reserve({...f,people:Number(f.people),minute:h*60+m});break;
      }
      case 'seat':D.seat(id,v||'Reserved',Number(f.table));break;
      case 'hold':{
        if(Number(f.guests)>C.halls.find(h=>h.id===f.hall).capacity)throw Error('Guest count exceeds the room capacity.');
        if(E.taken(f.hall,f.date,f.slot))throw Error('That room is already held.');
        const hold=E.add({...f,service:'ballroom',source:'Studio',title:'Venue hold',expires:D.now()+900000});
        update('Hall held · '+hold.id,()=>{});break;
      }
      case 'lead':{
        let date=nextDay();
        while(E.taken('galaxy',date,'evening')) date=D.day(Date.parse(date+'T12:00Z')+86400000);
        const lead=E.add({title:'Wedding reception',service:'banquet',date,hall:'galaxy',slot:'evening',guests:120,guest:{name:'Maya · Demo'},source:'Studio'});
        D.change('New event '+lead.id,()=>{});location.hash='events';break;
      }
      case 'quote':
        info('Quote sent',t=>{(t.quotes||=[]).push(cents);delete t.signature;});
        change('Quote sent',{total:cents,deposit:Math.round(cents*.2),valid:nextDay()});break;
      case 'sign':
        if(event.valid && event.valid<D.day()) throw Error('Quote expired. Ask for a revision.');
        info('Agreement signed',t=>{t.signature=f.signature;t.signedAmount=event.total;});break;
      case 'revise':info('Revision requested',t=>delete t.signature);change('New request');break;
      case 'deposit':
        if(s.events[id]?.signedAmount!==event.total || !s.events[id].signature || event.valid && event.valid<D.day()) throw Error('Review and sign the current quote first.');
        if(event.hall && E.taken(event.hall,event.date,event.slot,id)) throw Error('This hall is no longer free.');
        change('Deposit paid',{paid:Math.min(event.total,event.deposit||Math.round(event.total*(event.hall?.length ? .2 : .5)))});break;
      case 'balance':change('Confirmed',{paid:event.total});break;
      case 'finish':change('Completed');break;
      case 'cancelEvent':
        if(!confirm('Cancel this event and simulate a refund?'))return;
        change('Cancelled',{paid:0});break;
      case 'removeTray':info('Tray removed',t=>{t.trays.pop();delete t.prep;});break;
      case 'tray':info('Tray plan updated',t=>{
        const dish=catalog(f.dish),qty=Math.ceil(Number(f.count)/Number(f.yield));
        (t.trays||=[]).push({dish:dish.name,qty,cost:qty*C.trayPrices[dish.category][0]});delete t.prep;
      });break;
      case 'vendor':info('Design submitted',t=>{Object.assign(t,f);delete t.setup;});break;
      case 'setup':case 'prep':info(v,t=>t[a]=v);break;
      case 'publish':update(catalog(id).name+' updated',d=>d.menu[id]={price:cents,available:f.status==='yes'});break;
      case 'recipe':update('Recipe saved',d=>d.recipes[id]=[f.ingredient,Number(f.qty)]);break;
      case 'purchase':update(id+' ordered',d=>{
        d.suppliers[id]=f.supplier;
        d.purchases.unshift({id:D.id(),name:id,qty:Number(f.qty),supplier:f.supplier});
      });break;
      case 'receive':update('Stock received',d=>{
        const po=d.purchases.find(x=>x.id===id);
        if(po.received)throw Error('Already received.');
        d.stock[po.name]+=po.qty;po.received=true;
      });break;
      case 'waste':update(id+' waste',d=>{
        if(d.stock[id]<Number(f.qty)) throw Error('Waste exceeds stock.');
        d.stock[id]-=Number(f.qty);
      });break;
      case 'task':case 'shift':case 'done':update(id+' · '+(v||a),d=>{
        const staff=d.staff[id]||={};
        if(a==='shift')staff.state=v;else staff.task=f.task||'';
        staff.last=time(D.now())+' · '+(v||a);
      });break;
      case 'closeDay':update('Closing snapshot',d=>d.closings.unshift({at:D.now(),total:sum(orders,paid)+sum(events,x=>x.paid)}));break;
      case 'csv':{
        const csv=['Reference,Net receipts USD',...orders.map(o=>o.id+','+(paid(o)/100).toFixed(2)),...events.map(x=>x.id+','+(x.paid/100).toFixed(2))];
        const file=document.createElement('a');file.href=URL.createObjectURL(new Blob([csv.join('\n')],{type:'text/csv'}));
        file.download='royal-receipts.csv';file.click();setTimeout(()=>URL.revokeObjectURL(file.href),1000);break;
      }
      case 'advance':update('Clock advanced',d=>d.offset+=900000);break;
      case 'reset':{
        if(!confirm('Clear studio menu overrides, shifts, table requests, inventory, custom notes and generated demo records? Existing website orders and other event requests will remain.'))return;
        const snapshot=RestaurantReview.readOwnerSession();
        if(snapshot){
          snapshot.checkout.orders=snapshot.checkout.orders.filter(o=>!s.tickets[o.id]?.generated);
          RestaurantReview.saveOwnerSession(snapshot);
        }
        const kept=JSON.parse(localStorage.getItem(E.KEY)||'null');
        if(kept?.requests){kept.requests=kept.requests.filter(x=>x.source!=='Studio');localStorage.setItem(E.KEY,JSON.stringify(kept));}
        localStorage.removeItem(D.key);location.hash='home';break;
      }
      case 'print':{
        const area=el.closest('article,section');
        area.classList.add('print-this');
        const opened=area.querySelector('details:not([open])');
        if(opened)opened.open=true;
        window.print();
        if(opened)opened.open=false;
        area.classList.remove('print-this');return;
      }
    }
    if(dialog.open)dialog.close();
    render();notice('Demo updated · '+time(D.now()));
  }

  function run(el,fields={}) {
    try { action(el.dataset.action||el.dataset.do,el.dataset.id,el.dataset.value,fields,el); }
    catch(err){dialog.close();notice(err.message);}
  }
  document.addEventListener('click',ev=>{const b=ev.target.closest('[data-action]');if(b)run(b);});
  root.addEventListener('submit',ev=>{ev.preventDefault();run(ev.target,Object.fromEntries(new FormData(ev.target)));});
  root.addEventListener('change',ev=>{if(ev.target.name==='item'){focusId=ev.target.value;render();}});
  $('#mobile-role').onchange=ev=>location.hash=ev.target.value;
  $('#controls').onclick=()=>dialog.showModal();
  $('#close').onclick=()=>dialog.close();
  setInterval(()=>{
    if(events.some(x=>x.status==='New request'&&x.expires&&x.expires<=D.now())&&!document.activeElement.closest('form'))render();
  },10000);
  addEventListener('hashchange',()=>{render();scrollTo(0,0);$('nav [aria-current]').scrollIntoView({block:'nearest',inline:'nearest'});});
  addEventListener('storage',ev=>{
    if(![D.key,D.inbox,D.board,E.KEY,E.BOOKINGS,P.KEY].includes(ev.key))return;
    if(document.activeElement.closest('form')) notice('Changes in another tab. Finish editing or refresh.');
    else render();
  });
  render();
})();
