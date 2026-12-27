/* Embedded staff views. Mutations stay in the ordering demo's order model. */
(() => {
  const icons = window.OwnerOverview.icon;
  const views = {
    orders:['Live Orders','Manage orders from placement to handoff.','cart'],
    kds:['Kitchen Display','Manage preparation, packing and handoff by station.','monitor'],
    'pickup-handoff':['Pickup & Curbside','Track arrivals, packing and handoff.','car'],
    delivery:['Delivery','Review dispatch, driver assignment and delivery milestones.','truck'],
    exceptions:['Issues & Refunds','Review order issues, customer updates and simulated refunds.','warning'],
    scheduled:['Scheduled Orders','Review scheduled pickup and release times.','calendar']
  };
  const driverNames = ['Ravi Kumar','Anita Desai','Mohit Rao'];
  const stationDefinitions = [
    ['Tandoor','Grill & tandoori items','heat','red'],['Curry','Curries & gravies','cloche','gold'],
    ['Wok','Indo-Chinese & stir fry','bowl','blue'],['Appetizers','Starters & sides','food','green'],['Packing','Assembly & quality checks','box','purple']
  ];
  const formatMode = order => ({pickup:'Pickup',curbside:'Curbside',delivery:'Delivery'})[order.method];
  const orderCount = order => Object.values(order.items).reduce((sum,count)=>sum+count,0);
  const stationFor = dish => ({butter:'Curry',tikka:'Curry',tandoor:'Tandoor',naan:'Tandoor',samosa:'Appetizers',panipuri:'Appetizers',tikki:'Appetizers',noodles:'Wok',paneer:'Wok',lassi:'Packing',chai:'Packing',jamun:'Packing'})[dish.id] || (['Tandoor','Curry','Wok','Appetizers','Packing'].includes(dish.kds) ? dish.kds : 'Packing');
  function render(context) {
    const { state, dishes, safe:e, clock, money, active, priority, statusLabel, flowActions, button, select, queueStage } = context;
    const mode = Object.hasOwn(views,state.dashboardMode) ? state.dashboardMode : 'orders';
    const [title,lead,icon] = views[mode];
    const scope = state.orders.filter(order=>state.dashboardBranch==='all' || order.branchId===state.dashboardBranch);
    const cases = order => order.payment==='Refund pending' || order.payment==='Refunded' || order.status==='cancelled' || order.delay || priority(order);
    const scheduled = order => order.releaseAt != null && order.readyAt == null && active(order);
    const packed = order => order.readyAt != null && active(order) && order.status!=='out';
    const kitchen = order => order.ticketReleased && order.readyAt==null && active(order);
    const prepping = order => queueStage(order)==='kitchen';
    const out = order => order.status==='out';
    const awaiting = order => order.status==='received';
    const complete = order => ['collected','delivered'].includes(order.status);
    const rows = scope.filter(order => ({
      kds: kitchen(order), delivery:order.method==='delivery', 'pickup-handoff':order.method!=='delivery',
      exceptions:cases(order), scheduled:scheduled(order)
    })[mode] ?? true);
    const tabs = {
      orders:[['all','All Orders',active],['pickup','Pickup',o=>active(o)&&o.method==='pickup'],['curbside','Curbside',o=>active(o)&&o.method==='curbside'],['delivery','Delivery',o=>active(o)&&o.method==='delivery'],['scheduled','Scheduled',scheduled],['completed','Completed',complete],['cancelled','Cancelled',o=>o.status==='cancelled']],
      kds:[['slides','Order View',()=>true],['stations','Station View',()=>true],['list','List View',()=>true],['performance','Performance',()=>true]],
      'pickup-handoff':[['all','All Orders',()=>true],['pickup','Pickup',o=>o.method==='pickup'],['curbside','Curbside',o=>o.method==='curbside'],['ready','Ready',packed],['progress','In Progress',prepping],['completed','Completed',complete]],
      delivery:[['all','All Deliveries',()=>true],['progress','Preparing',prepping],['ready','Ready',packed],['out','Out for Delivery',out],['completed','Delivered',complete],['cancelled','Failed / Returned',o=>o.status==='cancelled']],
      exceptions:[['all','All Issues',()=>true],['refunds','Refund Requests',o=>o.payment==='Refund pending'],['cancelled','Cancelled Orders',o=>o.status==='cancelled'],['modified','Modifications',o=>Boolean(o.delay)],['disputes','Disputes',o=>o.exceptionType==='Dispute'],['resolved','Resolved',o=>o.payment==='Refunded'||o.exceptionResolvedAt!=null]],
      scheduled:[['all','Scheduled Orders',()=>true],['new','Awaiting Acceptance',awaiting],['progress','Confirmed',prepping]]
    }[mode];
    const tab = tabs.find(([id])=>id===state.osTab) || tabs[0];
    const pendingRefund = order => order.payment==='Refund pending';
    const age = order => Math.max(0,state.now-(order.prepAt??order.createdAt));
    const urgent = order => Boolean(priority(order)) || state.now>=order.eta-3;
    const stage = order => packed(order) ? 'handoff' : out(order) ? 'out' : queueStage(order);
    const status = order => order.status==='received'?'Awaiting Acceptance':order.status==='preparing'?'In Preparation':packed(order)&&order.status==='ready'?'Ready for Handoff':statusLabel(order);
    const stageColors = {new:'gold',kitchen:'blue',handoff:'green',out:'purple',closed:'slate'};
    const badge = (label,tone='slate') => `<span class="os-badge tone-${tone}">${e(label)}</span>`;
    const itemLines = order => dishes.filter(dish=>order.items[dish.id]);
    const count = test => rows.filter(test).length;
    const mean = numbers => numbers.length ? Math.round(numbers.reduce((sum,value)=>sum+value,0)/numbers.length)+' min' : '—';
    const prepTimes = scope.filter(order=>order.prepAt!=null&&order.readyAt!=null).map(order=>order.readyAt-order.prepAt);
    const onTimeOrders = scope.filter(order=>order.handoffAt!=null);
    const onTime = onTimeOrders.length ? Math.round(onTimeOrders.filter(order=>order.handoffAt<=order.promise).length/onTimeOrders.length*100)+'%' : '—';
    const metrics = {
      orders:[['Active Orders',count(active),'cart','gold'],['Awaiting Acceptance',count(awaiting),'clock','blue'],['In Preparation',count(prepping),'chef','purple'],['Ready for Handoff',count(packed),'box','orange'],['Out for Delivery',count(out),'truck','purple'],['Scheduled',count(scheduled),'calendar','purple'],['Issues',count(cases),'warning','red']],
      kds:[['Active Tickets',rows.length,'clock','gold'],['Avg. Prep Time',mean(prepTimes),'clock','purple'],['On-time Fulfilment',onTime,'report','red'],['In Preparation',count(o=>!o.kdsPacking),'cloche','purple'],['Packing',count(o=>o.kdsPacking),'box','orange'],['Completed',scope.filter(complete).length,'plus','green']],
      'pickup-handoff':[['Total Orders',rows.length,'bag','purple'],['Pickup Orders',count(o=>o.method==='pickup'),'bag','blue'],['Curbside Orders',count(o=>o.method==='curbside'),'car','purple'],['Ready for Handoff',count(packed),'box','green'],['In Progress',count(prepping),'clock','orange'],['At Curbside',count(o=>active(o)&&o.arrivedAt!=null),'car','blue'],['Completed',count(complete),'plus','green']],
      delivery:[['Delivery Orders',rows.length,'truck','purple'],['Preparing',count(prepping),'clock','blue'],['Ready for Pickup',count(packed),'chef','orange'],['Out for Delivery',count(out),'truck','purple'],['Delivered',count(complete),'plus','green'],['Failed / Returned',count(o=>o.status==='cancelled'),'warning','red'],['Avg. Delivery Time',mean(rows.filter(o=>o.deliveredAt!=null&&o.handoffAt!=null).map(o=>o.deliveredAt-o.handoffAt)),'clock','purple']],
      exceptions:[['Total Issues',rows.length,'warning','red'],['Refund Requests',count(pendingRefund),'card','blue'],['Refunds Processed',count(o=>o.payment==='Refunded'),'coin','green'],['Cancelled Orders',count(o=>o.status==='cancelled'),'warning','red'],['Order Modifications',count(o=>Boolean(o.delay)),'link','purple'],['Disputes (Open)',count(o=>o.exceptionType==='Dispute'&&o.exceptionResolvedAt==null),'tag','gold']],
      scheduled:[['Scheduled',rows.length,'calendar','purple'],['Awaiting Acceptance',count(awaiting),'clock','gold'],['In Preparation',count(prepping),'chef','blue']]
    }[mode];
    // The four numbers that matter on each screen come first; the others sit behind "+N more" (simple-view.js).
    const keyNumbers = {orders:['Active Orders','Awaiting Acceptance','Scheduled','Issues'],kds:['Active Tickets','Avg. Prep Time','On-time Fulfilment','Completed'],
      'pickup-handoff':['Ready for Handoff','At Curbside','In Progress','Completed'],delivery:['Out for Delivery','Ready for Pickup','Preparing','Avg. Delivery Time'],
      exceptions:['Total Issues','Refund Requests','Disputes (Open)','Cancelled Orders'],scheduled:[]}[mode];
    const rank = name => { const at = keyNumbers.indexOf(name); return at < 0 ? keyNumbers.length : at; };
    metrics.sort((a,b)=>rank(a[0])-rank(b[0]));
    const query = state.orderSearch.trim().toLowerCase();
    const method = state.osMethod || 'all';
    const statusFilter = state.queueFilter || 'all';
    const source = state.osSource || 'all';
    const driver = state.osDriver || 'all';
    const zone = state.osZone || 'all';
    const day = state.osDay || 'today';
    const matchStatus = order => ({
      attention:cases(order), closed:!active(order), active:active(order), scheduled:scheduled(order),
      refunds:pendingRefund(order), modified:Boolean(order.delay), ready:packed(order), out:out(order)
    })[statusFilter] ?? (statusFilter==='all'||queueStage(order)===statusFilter);
    const matches = order => {
      const searchable = [order.id,order.name,order.phone,order.address,order.delay,...itemLines(order).map(item=>item.name)].join(' ').toLowerCase();
      const orderSource = order.id.startsWith('SHIFT-') ? 'sample' : 'online';
      return matchStatus(order) && (method==='all'||order.method===method) &&
        (source==='all'||orderSource===source) && (driver==='all'||(order.driver||'unassigned')===driver) &&
        (zone==='all'||Boolean(order.address)) && (day!=='scheduled'||scheduled(order)) && searchable.includes(query) &&
        (mode!=='kds'||!state.osPriority||state.osPriority==='all'||urgent(order)===(state.osPriority==='high'));
    };
    const byTime = (a,b)=>state.osSort==='newest'?b.createdAt-a.createdAt:a.createdAt-b.createdAt;
    const visible = rows.filter(order=>tab[2](order)&&matches(order)).sort(byTime);
    // On one station's screen the detail panel opens a ticket from that lane, not an order the cook cannot see.
    const lane = mode==='kds' && state.osStation && state.osStation!=='all' ? state.osStation : '';
    const inLane = order => !lane || (lane==='Packing' ? order.kdsPacking : !order.kdsPacking && itemLines(order).some(dish=>stationFor(dish)===lane));
    // Order view: one slide per order, so the kitchen sees each whole order and where it is.
    // Up next (accepted, not started) → Cooking → Packing → Ready (waiting for the guest or courier).
    const flowStage = order => !active(order) ? '' : order.status==='confirmed' && !order.ticketReleased ? 'next'
      : kitchen(order) ? (order.kdsPacking ? 'packing' : 'cooking') : packed(order) ? 'ready' : '';
    const flowStages = lane==='Packing' ? ['cooking','packing'] : lane ? ['next','cooking'] : ['next','cooking','packing','ready'];
    const atLane = order => !lane || lane==='Packing' || itemLines(order).some(dish=>stationFor(dish)===lane);
    const slideMode = mode==='kds' && tab[0]==='slides';
    const flowPool = slideMode ? scope.filter(order=>flowStages.includes(flowStage(order)) && atLane(order) && matches(order)) : [];
    const flow = flowStages.includes(state.osFlow) ? state.osFlow : 'all';
    const stageRank = lane==='Packing' ? {packing:0,cooking:1} : {cooking:0,packing:0,next:1,ready:2};
    const slides = flowPool.filter(order=>flow==='all' ? flowStage(order)!=='ready' : flowStage(order)===flow)
      .sort((a,b)=>stageRank[flowStage(a)]-stageRank[flowStage(b)] || byTime(a,b));
    // No order is picked for the staff member: the detail panel shows only the order they click.
    const pool = slideMode ? flowPool : visible;
    const current = state.osNoSelection ? null : pool.find(item=>item.id===state.selectedId&&inLane(item)) || pool.find(item=>item.id===state.selectedId) || null;
    state.selectedId = current?.id || '';
    const fieldSelect = (caption,key,options,value) => select(caption,key,options,value,`data-change="${key}"`);
    const tabButtons = (items,selected,action) => `<div class="os-tabs" aria-label="View filters">${items.map(([id,name])=>`<button type="button" data-action="${action}" data-value="${e(id)}" aria-pressed="${id===selected}">${e(name)}</button>`).join('')}</div>`;
    const search = `<form class="os-search" data-form="order-search">${icons('search')}<label class="os-sr" for="osOrderSearch">Search orders</label><input id="osOrderSearch" type="search" name="orderSearch" placeholder="Search order #, customer, phone…" value="${e(state.orderSearch)}"><button type="submit">Search</button></form>`;
    const orderLink = (label,id,kind='') => button(label,'select-order',kind,id);
    const tabbar = tabButtons(tabs.map(([id,name,test])=>[id,mode==='kds'?name:`${name} (${count(test)})`]),tab[0],'os-tab');
    const stageOptions = [['all','All statuses'],['active','Active'],['new','Awaiting acceptance'],['kitchen','In preparation'],['ready','Ready for handoff'],['out','Out for delivery'],['closed','Closed']];
    const tools = mode==='kds' ? `${search}${fieldSelect('Station','osStation',[['all','All stations'],...stationDefinitions.map(([name])=>[name,name])],state.osStation||'all')}
      ${fieldSelect('Order type','osMethod',[['all','All order types'],['pickup','Pickup'],['curbside','Curbside'],['delivery','Delivery']],method)}
      ${fieldSelect('Priority','osPriority',[['all','All priorities'],['high','High priority'],['standard','Standard']],state.osPriority||'all')}
      ${fieldSelect('Sort','osSort',[['oldest','Oldest first'],['newest','Newest first']],state.osSort||'oldest')}`
      : `${search}${fieldSelect('Status','queueFilter',mode==='exceptions'?[['all','All statuses'],['refunds','Refund pending'],['closed','Closed'],['active','Active'],['modified','Modified']]:stageOptions,statusFilter)}
      ${fieldSelect('Date','osDay',[['today','Demo shift'],['scheduled','Scheduled']],day)}
      ${fieldSelect('Channel','osSource',[['all','All channels'],['online','Online'],['sample','Sample shift']],source)}
      ${mode==='delivery'?fieldSelect('Driver','osDriver',[['all','All drivers'],['unassigned','Unassigned'],...driverNames.map(name=>[name,name])],driver)+fieldSelect('Zone','osZone',[['all','All zones'],['local','Local demo zone']],zone):''}`;
    // Secondary buttons fold into one "More" menu, so each screen shows one main action.
    const more = (items,label='More') => (items=items.filter(Boolean)).length ? `<details class="os-more"><summary class="btn">${label}</summary><div class="os-more-menu">${items.join('')}</div></details>` : '';
    // Voice for busy hands (staff-voice.js): "Speak" once, or hands-free on the kitchen screen.
    const voice = window.StaffVoice?.supported && ['kds','orders'].includes(mode);
    const listening = voice && window.StaffVoice.listening;
    const handsFree = listening && state.voiceMode==='hands-free';
    const voiceButtons = voice ? `<button class="btn os-voice-btn${listening&&!handsFree?' is-on':''}" type="button" data-action="os-voice" aria-pressed="${Boolean(listening&&!handsFree)}" title="Say an order and what happened, like “228 ready”">${icons('mic')}${listening&&!handsFree?'Listening…':'Speak'}</button>`
      + (mode==='kds'?`<button class="btn os-voice-btn${handsFree?' is-on':''}" type="button" data-action="os-voice-handsfree" aria-pressed="${Boolean(handsFree)}" title="Keep listening while you cook">${handsFree?'Hands-free on':'Hands-free'}</button>`:'') : '';
    const voiceBar = !voice ? '' : listening ? `<div class="os-voice-bar is-on" role="status"><strong>${handsFree?'Hands-free · listening':'Listening…'}</strong><span class="os-voice-heard">Say an order number and what happened</span></div>`
      : mode==='kds' ? `<p class="os-voice-bar">Hands busy? Tap <b>Speak</b> and say <b>“228 ready”</b>, <b>“start 229”</b>, <b>“butter chicken done”</b> or <b>“undo”</b>.</p>` : '';
    // Accepted and due now (a scheduled order waits for its time and is not pushed forward).
    const startNow = order => order.status==='confirmed' && !(order.releaseAt > state.now);
    const rowAction = order => {
      const actions = flowActions(order);
      if (order.status==='received') return `<div class="os-card-actions">${button('Accept','os-order-action','primary',order.id+'|accept')}${button('Reject','os-order-action','',order.id+'|reject')}</div>`;
      // An accepted order's next step sits on its card, so staff need not open the detail panel to move it on.
      if (startNow(order)) { const step = actions.find(([,key])=>key==='prepare'); if (step) return `<div class="os-card-actions">${button(step[0],'os-order-action','primary',order.id+'|prepare')}</div>`; }
      if (out(order)) return orderLink('Track delivery',order.id);
      if (packed(order) && actions.length) return `<div class="os-card-actions">${button(actions[0][0],'os-order-action','os-success',order.id+'|'+actions[0][1])}</div>`;
      return prepping(order) ? `<progress value="${Math.min(age(order),20)}" max="20" aria-label="Minutes preparing"></progress>` : '';
    };
    const orderCard = order => `<article class="os-ticket ${current===order?'selected':''}"><button class="os-ticket-main" type="button" data-action="select-order" data-value="${e(order.id)}"${current===order?' aria-current="true"':''}><span><strong>#${e(order.id)}</strong>${badge(awaiting(order)?age(order)+' min waiting':packed(order)?'Ready '+Math.max(0,state.now-order.readyAt)+' min':out(order)?'In Transit':age(order)+' min',awaiting(order)?'red':stageColors[stage(order)])}</span>
      <span>${e(order.name)}</span><span>${badge(formatMode(order),'slate')}<b>${money(order.cost.total)}</b></span><small>${orderCount(order)} items</small></button>${rowAction(order)}</article>`;
    const board = () => {
      const columns = [['new','Awaiting Acceptance','clock','gold'],['kitchen','In Preparation','chef','blue'],['handoff','Ready for Handoff','box','green'],['out','Out for Delivery','truck','purple']];
      if (['completed','cancelled','scheduled'].includes(tab[0])) return table(visible,'orders');
      return `<div class="os-board">${columns.map(([key,label,glyph,tone])=>{
        // Orders waiting for a staff step (an accepted order not yet started) come first, so they are never under "+ more".
        const items = visible.filter(order=>stage(order)===key).sort((x,y)=>Number(startNow(y))-Number(startNow(x)));
        const expanded = state.osExpandedLanes?.includes(key);
        const shown = expanded ? items : items.slice(0,3);
        if (!expanded && items.includes(current) && !shown.includes(current)) shown[shown.length-1] = current;
        return `<section class="os-lane tone-${tone}"><h3>${icons(glyph)}${label} (${items.length})</h3><div>${shown.map(orderCard).join('')||'<p class="os-empty">No orders</p>'}
          ${items.length>3?button(expanded?'Show fewer orders':'+ '+(items.length-3)+' more orders','os-expand-lane','',key):''}</div></section>`;
      }).join('')}</div>`;
    };
    function table(items, kind, heading = '') {
      const column = { pickup:'Ready time',curbside:'Vehicle / arrival',delivery:'Placed',exceptions:'Issue type',scheduled:'Release time',orders:'Promise',kds:'Elapsed' }[kind];
      const pages = Math.max(1, Math.ceil(items.length/5));
      const page = Math.min(pages, state.osPages?.[kind] || 1);
      const index = (page-1)*5;
      const shown = items.slice(index,index+5);
      return `<section class="os-sheet">${heading?`<h3 class="os-sheet-title">${heading} (${items.length})</h3>`:''}
        <div class="os-table-wrap"><table class="os-table"><thead><tr><th>Order #</th><th>Customer</th><th>${kind==='pickup'||kind==='curbside'?'Items':'Amount'}</th><th>${column}</th><th>Status</th></tr></thead>
        <tbody>${shown.map(order=>{
          const timing = kind==='curbside' ? [order.vehicle?.plate || order.vehicle?.color, order.spot].filter(Boolean).join(' · ') || 'Awaiting arrival'
            : kind==='exceptions'? priority(order)||order.exceptionType||order.delay||(order.status==='cancelled'?'Cancelled order':'Refund review')
            : kind==='kds'?age(order)+' min':clock(kind==='scheduled'?order.releaseAt:kind==='delivery'?order.createdAt:kind==='pickup'?order.eta:order.promise);
          return `<tr${current===order?' class="selected"':''}><td data-label="Order">${orderLink('#'+e(order.id),order.id,'os-open-row')}<small>${e(formatMode(order))}</small></td><td data-label="Customer">${e(order.name)}</td><td data-label="${kind==='pickup'||kind==='curbside'?'Items':'Amount'}">${kind==='pickup'||kind==='curbside'?orderCount(order):money(order.cost.total)}</td><td data-label="${column}">${e(timing)}</td><td data-label="Status">${badge(kind==='exceptions'?(order.payment==='Refunded'||order.exceptionResolvedAt!=null?'Resolved':pendingRefund(order)?'Refund pending':'Needs review'):status(order),stageColors[stage(order)])}</td></tr>`;
        }).join('')}</tbody></table></div><footer class="os-pager"><span>${items.length ? `Showing ${index+1}–${index+shown.length} of ${items.length} orders` : 'No orders match this view.'}</span>
        ${pages>1?button('‹','os-page','',kind+'|'+(page-1),page===1)+`<strong>${page} / ${pages}</strong>`+button('›','os-page','',kind+'|'+(page+1),page===pages):''}</footer></section>`;
    }
    const kdsBoard = () => {
      if(tab[0]==='performance') return `<section class="os-sheet os-kds-performance"><h3>Kitchen performance · Demo shift</h3><dl><div><dt>Average preparation time</dt><dd>${mean(prepTimes)}</dd></div><div><dt>On-time handoffs</dt><dd>${onTime}</dd></div><div><dt>Completed orders</dt><dd>${scope.filter(complete).length}</dd></div></dl></section>`;
      if(tab[0]==='list') return table(visible,'kds','Kitchen tickets');
      if(tab[0]==='slides') return slideBoard();
      return `<div class="os-board os-board-kds">${stationDefinitions.filter(([name])=>!state.osStation||state.osStation==='all'||state.osStation===name).map(([name,description,glyph,tone])=>{
        const tickets = visible.filter(order=>name==='Packing'?order.kdsPacking:!order.kdsPacking&&itemLines(order).some(dish=>stationFor(dish)===name));
        return `<section class="os-lane tone-${tone}"><h3>${icons(glyph)}<span>${name} (${tickets.length})<small>${description}</small></span></h3><div>${tickets.map(order=>{
          const done = order.preparedStations?.includes(name);
          return `<article class="os-ticket ${current===order?'selected':''}"><div class="os-ticket-main"><span>${orderLink('#'+e(order.id),order.id,'os-open-row')}${badge(urgent(order)?'High':'Standard',urgent(order)?'red':'blue')}</span><span>${badge(formatMode(order))}${state.osTimers===false?'':badge(age(order)+' min','orange')}</span>
            ${name==='Packing'? `<form class="os-pack" data-form="os-pack"><input type="hidden" name="orderId" value="${e(order.id)}">${['Items received','Modifiers verified','Packaging','Quality check'].map(text=>`<label><input type="checkbox" required> ${text}</label>`).join('')}<button class="btn primary" type="submit">Mark Packed</button></form>`
            : `<ul class="os-dish-list">${itemLines(order).filter(dish=>stationFor(dish)===name).map(dish=>{const ok=done||order.dishesDone?.includes(dish.id);return `<li><button type="button" class="os-dish${ok?' done':''}" data-action="os-dish-done" data-value="${e(order.id+'|'+dish.id+'|'+name)}" aria-pressed="${Boolean(ok)}"${done?' disabled':''}><i aria-hidden="true"></i>${order.items[dish.id]} × ${e(dish.name)}</button></li>`;}).join('')}</ul>${button(done?'Prepared':'Mark Prepared','os-prepare-station','',order.id+'|'+name,done)}`}</div></article>`;
        }).join('')||'<p class="os-empty">No tickets</p>'}</div></section>`;
      }).join('')}</div>`;
    };
    // Order view: a slideshow of whole orders (kds-rail.js moves it: arrows, dots, swipe, Slideshow).
    const flowNames = {all:'All',next:'Up next',cooking:lane==='Packing'?'Coming':'Cooking',packing:'Packing',ready:'Ready'};
    const stationIcon = name => (stationDefinitions.find(([station])=>station===name)||[])[2] || 'food';
    const slide = (order,index) => {
      const at = flowStage(order);
      const step = {next:0,cooking:1,packing:2,ready:3}[at];
      const cook = itemLines(order).filter(dish=>stationFor(dish)!=='Packing');
      const extras = itemLines(order).filter(dish=>stationFor(dish)==='Packing');
      const stations = [...new Set(cook.map(stationFor))];
      const stationDone = name => at==='packing' || at==='ready' || order.preparedStations?.includes(name);
      const dishDone = dish => stationDone(stationFor(dish)) || order.dishesDone?.includes(dish.id);
      const ready = cook.filter(dishDone).length;
      const mins = at==='ready' ? Math.max(0,state.now-order.readyAt) : age(order);
      const later = at==='next' && order.releaseAt > state.now;
      const late = urgent(order);
      const heat = late ? 'late' : mins>=10 ? 'warm' : 'calm';
      const timer = later ? 'Starts '+clock(order.releaseAt) : at==='next' ? 'Waiting '+mins+' min' : at==='ready' ? 'Ready '+mins+' min' : mins+' min';
      const cooking = at==='cooking' && lane!=='Packing';
      const dishList = name => `<ul class="os-dish-list">${cook.filter(dish=>stationFor(dish)===name).map(dish=>{
        const ok = dishDone(dish);
        return `<li>${cooking ? `<button type="button" class="os-dish${ok?' done':''}" data-action="os-dish-done" data-value="${e(order.id+'|'+dish.id+'|'+name)}" aria-pressed="${Boolean(ok)}"${stationDone(name)?' disabled':''}><i aria-hidden="true"></i>${order.items[dish.id]} × ${e(dish.name)}</button>`
          : `<span class="os-dish${ok?' done':''} is-static"><i aria-hidden="true"></i>${order.items[dish.id]} × ${e(dish.name)}</span>`}</li>`;
      }).join('')}</ul>`;
      const shown = lane && lane!=='Packing' ? stations.filter(name=>name===lane) : stations;
      const others = stations.filter(name=>!shown.includes(name));
      const groups = shown.map(name=>`<section class="os-slide-station${stationDone(name)?' is-done':''}"><header><span>${icons(stationIcon(name))}${e(name)}</span>
        ${stationDone(name) ? '<em>✓ Prepared</em>' : cooking && (lane || stations.length>1) ? button('Mark Prepared','os-prepare-station','',order.id+'|'+name) : ''}</header>${dishList(name)}</section>`).join('');
      const also = [others.length ? 'Also on this order: '+others.map(name=>name+(stationDone(name)?' ✓':' '+cook.filter(dish=>stationFor(dish)===name&&dishDone(dish)).length+'/'+cook.filter(dish=>stationFor(dish)===name).length)).join(' · ') : '',
        extras.length ? 'Add at packing: '+extras.map(dish=>order.items[dish.id]+' × '+dish.name).join(', ') : ''].filter(Boolean);
      const startStep = flowActions(order).find(([,key])=>key==='prepare');
      const handoff = order.method==='delivery' ? (order.driver ? 'Waiting for '+order.driver : 'Waiting for a driver')
        : order.method==='curbside' ? (order.arrivedAt!=null ? 'Guest has arrived'+(order.spot?' · '+order.spot:'') : 'Waiting for the guest’s car') : 'Waiting at the counter';
      const foot = at==='next' ? (startStep && !later ? button('Start cooking','os-order-action','primary',order.id+'|prepare') : `<p class="os-slide-note">${later?'Released to the kitchen at '+clock(order.releaseAt):'Accepted · waiting to start'}</p>`)
        : at==='packing' ? `<form class="os-pack" data-form="os-pack"><input type="hidden" name="orderId" value="${e(order.id)}"><fieldset><legend>Before it leaves</legend>${['Items received','Modifiers verified','Packaging','Quality check'].map(text=>`<label><input type="checkbox" required> ${text}</label>`).join('')}</fieldset><button class="btn primary" type="submit">Mark Packed</button></form>`
        : at==='ready' ? `<p class="os-slide-note is-ready">✓ ${e(handoff)}</p>`
        : lane==='Packing' ? `<p class="os-slide-note">Coming to packing once every station is done</p>`
        : !lane && stations.length ? button('All dishes prepared','os-prepare-all','',order.id) : '';
      return `<article class="os-slide is-${at} heat-${heat}${current===order?' selected':''}" aria-roledescription="slide" aria-label="${index+1} of ${slides.length}: order ${e(order.id)}, ${flowNames[at]}" data-slide="${index}">
        <header class="os-slide-head"><div>${orderLink('#'+e(order.id),order.id,'os-open-row')}<small>${e(order.name)} · ${orderCount(order)} item${orderCount(order)===1?'':'s'}</small></div>
          ${state.osTimers===false?'':`<span class="os-slide-timer">${icons('clock')}${e(timer)}</span>`}</header>
        <div class="os-slide-tags">${badge(formatMode(order),'slate')}${late?badge('High priority','red'):''}${order.spice?badge('Spice: '+order.spice,'gold'):''}<small>Due ${clock(order.eta)}</small></div>
        <ol class="os-steps" aria-label="Status: ${flowNames[at]}">${['Up next','Cooking','Packing','Ready'].map((label,i)=>`<li class="${i<step?'done':i===step?'now':''}"${i===step?' aria-current="step"':''}><i aria-hidden="true"></i><span>${label}</span></li>`).join('')}</ol>
        ${cook.length && (at==='cooking'||at==='next') ? `<div class="os-slide-progress"><progress value="${ready}" max="${cook.length}" aria-label="Dishes ready"></progress><small>${ready} of ${cook.length} dishes ready</small></div>` : ''}
        <div class="os-slide-body">${groups}${also.map(text=>`<p class="os-slide-also">${e(text)}</p>`).join('')}</div>
        <footer class="os-slide-foot">${foot}</footer></article>`;
    };
    const slideBoard = () => {
      const counts = Object.fromEntries(flowStages.map(stage=>[stage,flowPool.filter(order=>flowStage(order)===stage).length]));
      const everything = flowStages.filter(stage=>stage!=='ready').reduce((sum,stage)=>sum+counts[stage],0);
      const chip = (id,count) => `<button type="button" class="os-flow-step is-${id}" data-action="os-flow" data-value="${id}" aria-pressed="${flow===id}"><strong>${count}</strong><span>${flowNames[id]}</span></button>`;
      const empty = flow==='ready' ? 'Nothing is waiting for handoff.' : lane ? `No ${lane==='Packing'?'orders to pack':lane+' dishes'} right now.` : 'The kitchen is clear.';
      return `<section class="os-flow-board" aria-label="Orders in the kitchen">
        <div class="os-flow-bar"><div class="os-flow-steps" role="group" aria-label="Show orders by status">${chip('all',everything)}<span class="os-flow-line" aria-hidden="true"></span>
          ${flowStages.map(stage=>chip(stage,counts[stage])).join('<i class="os-flow-arrow" aria-hidden="true">›</i>')}</div>
          <div class="os-rail-tools"><span class="os-rail-count" aria-live="polite">${slides.length?'1 of '+slides.length:''}</span>
            <button type="button" class="btn" data-rail="prev" aria-label="Previous order">‹</button><button type="button" class="btn" data-rail="next" aria-label="Next order">›</button>
            <button type="button" class="btn os-rail-play" data-rail="play" aria-pressed="false" title="Moves to the next order every few seconds, for a wall screen">${icons('play')}<span>Slideshow</span></button></div></div>
        <div class="os-rail" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Orders, ${e(flowNames[flow])}" data-rail-key="${e(flow+'|'+lane+'|'+state.dashboardBranch)}">
          ${slides.map(slide).join('') || `<div class="os-rail-empty">${icons('chef')}<strong>${e(empty)}</strong><span>New orders slide in here as soon as they are accepted.</span></div>`}</div>
        ${slides.length>1?`<div class="os-rail-dots" role="group" aria-label="Go to an order">${slides.map((order,index)=>`<button type="button" class="is-${flowStage(order)}${urgent(order)?' is-late':''}" data-rail-go="${index}" aria-label="Order ${e(order.id)}, ${flowNames[flowStage(order)]}"></button>`).join('')}</div>`:''}
      </section>`;
    };
    const itemMarkup = order => `<ul class="os-items">${itemLines(order).map(dish=>`<li>${dish.photo?`<img src="../resimages/${e(dish.photo)}.webp" alt="" width="44" height="36">`:''}<span><strong>${order.items[dish.id]} × ${e(dish.name)}</strong><small>${e(stationFor(dish))}</small></span><b>${money(dish.price*order.items[dish.id])}</b></li>`).join('')}</ul>`;
    function details(order) {
      // Slide in only when a different order opens, not on every redraw of the board.
      const fresh = !!order && order.id !== window.__osDrawerOrder;
      window.__osDrawerOrder = order ? order.id : '';
      if (!order) return '<aside class="os-record os-sheet"><h3>Order details</h3><p class="os-empty">Select an order to see its details.</p></aside>';
      const sections = mode==='kds'?['Items','Details','Notes','Timeline']:mode==='exceptions'?['Details','Resolution','Customer History','Notes','Activity Log']:mode==='delivery'?['Details','Items','Delivery','Timeline','Notes']:mode==='pickup-handoff'?['Details','Items','Notes','Activity']:['Details','Timeline','Notes'];
      const view = sections.includes(state.osDetail) ? state.osDetail : sections[0];
      const payment = `<section><h4>Payment</h4><div class="os-inline"><strong>${badge(order.payment,order.payment==='Paid'?'green':'gold')}</strong><b>${money(order.cost.total)}</b></div><p class="os-subtle">Demo checkout · ${e(order.id)}-PAY</p>${button('View payment trace','inspect-payment','os-text-action')}</section>`;
      const fulfil = `<section><h4>${mode==='delivery'?'Delivery':'Fulfilment'}</h4><div class="os-inline"><strong>${badge(formatMode(order),'blue')}</strong><span>Promise: <b>${clock(order.promise)}</b><br>Current ETA: <b>${clock(order.eta)}</b></span></div>
        ${order.method==='curbside'? `<dl class="os-detail-data"><div><dt>Vehicle</dt><dd>${e([order.vehicle?.color,order.vehicle?.make,order.vehicle?.model,order.vehicle?.plate].filter(Boolean).join(' ')||'Not supplied')}</dd></div><div><dt>Pickup spot</dt><dd>${e(order.spot||'Awaiting check-in')}</dd></div><div><dt>Arrival</dt><dd>${order.arrivedAt!=null?clock(order.arrivedAt):'Not checked in'}</dd></div><div><dt>Ready</dt><dd>${order.readyAt!=null?clock(order.readyAt):'Packing pending'}</dd></div></dl>`:''}
        ${order.method==='delivery'? `<dl class="os-detail-data"><div><dt>Address</dt><dd>${e(order.address||'Sample address pending')}</dd></div><div><dt>Assigned driver</dt><dd>${e(order.driver||'Unassigned')}</dd></div></dl>`:''}</section>`;
      const contact = `<section class="os-contact"><strong>${e(order.name)}</strong>${order.phone?`<small>${e(order.phone)}</small>`:''}${order.email?`<small>${e(order.email)}</small>`:''}</section>`;
      const history = `<ul class="os-history">${state.feed.filter(entry=>entry.orderId===order.id).map(entry=>`<li><strong>${e(entry.title)}</strong><small>${clock(entry.at)} · ${e(entry.audience)}</small><p>${e(entry.detail)}</p></li>`).join('')||'<li>No history yet.</li>'}</ul>`;
      const resolution = `<section><h4>Issue details</h4><p>${e(order.delay||priority(order)||'Review this order before resolving the case.')}</p></section>${payment}<section><h4>Refund / Resolution</h4>
        <p class="os-subtle">Refunds stay in the demo. The payment state changes only after simulation confirms it.</p>
        ${order.payment==='Paid'?button('Review full or partial refund','os-refund','primary'):pendingRefund(order)?button('Simulate refund confirmation','refund','primary'):''}
        ${order.refundAmount!=null?`<p>Refund amount: <strong>${money(order.refundAmount)}</strong></p>`:''}
        ${pendingRefund(order)||order.exceptionResolvedAt!=null?'':button('Resolve & Close','os-resolve-case','primary')}</section>`;
      const content = view==='Notes'? `<section><h4>Internal notes</h4><ul class="os-history">${(order.ownerNotes||[]).map(note=>`<li>${e(note.text)} <small>${clock(note.at)}</small></li>`).join('')||'<li>No internal notes yet.</li>'}</ul></section>`
        : ['Timeline','Activity','Activity Log'].includes(view)?history
        : view==='Customer History'?contact+history
        : view==='Resolution'?resolution
        : view==='Delivery'?fulfil+payment
        : view==='Items'? `<section><h4>Order Items (${orderCount(order)})</h4>${itemMarkup(order)}</section>`
        : contact+(mode==='exceptions'?resolution:fulfil+(mode==='delivery'?'':`<section><h4>Order Items (${orderCount(order)}) <span>${money(order.cost.total)}</span></h4>${itemMarkup(order)}</section>`)+payment);
      const actions = flowActions(order);
      const prepActions = mode==='kds' ? button('Move to Packing','os-move-packing','primary','',order.kdsPacking || itemLines(order).some(dish=>stationFor(dish)!=='Packing'&&!order.preparedStations?.includes(stationFor(dish)))) : '';
      return `<aside class="os-record os-sheet${fresh?' is-fresh':''}" id="dashboard-order" tabindex="-1" aria-label="Order ${e(order.id)} details">
        <header><div><h3>Order #${e(order.id)}</h3>${badge(mode==='exceptions'?priority(order)||order.payment:status(order),stageColors[stage(order)])}</div>${button('×','os-close-detail','os-close')}</header>
        <p class="os-subtle">Placed ${clock(order.createdAt)} · ${order.id.startsWith('SHIFT-')?'Sample shift':'Online'}</p>
        <section class="os-next-step" aria-label="Next step"><div class="os-record-actions">${prepActions}
          ${mode==='kds'?'':actions.map(([label,key],index)=>button(label,key,index===0?'primary':'')).join('')}
          ${mode==='delivery'&&active(order)?button(order.driver?'Reassign Driver':'Assign Driver','os-driver'):''}
          ${mode==='exceptions'&&order.payment==='Refund pending'&&view!=='Resolution'?button('Confirm demo refund','refund'):''}
          ${more([mode!=='kds'&&kitchen(order)?button('Open Packing Checklist','os-kitchen','',order.id):'',
            active(order)?button(mode==='orders'?'Update ETA':'Report Issue','issue'):'',
            button('Add Note','os-note'), mode==='orders'&&order.payment==='Paid'?button('Issue Refund','os-refund'):'',
            mode==='pickup-handoff'?button('Customer view','inspect-guest'):'', button(mode==='pickup-handoff'?'Customer updates':'Notifications','inspect-notifications')],'More actions')}
        </div></section>
        ${tabButtons(sections.map(name=>[name,name]),view,'os-detail')}${content}
        ${mode==='kds'? `<section><h4>Kitchen Progress</h4><ol class="os-progress">${['Received','Preparing','Packing','Ready'].map((label,i)=>`<li${i<=(order.kdsPacking?2:1)?' class="done"':''}>${label}</li>`).join('')}</ol></section>`:''}
      </aside>`;
    }
    const map = () => `<div class="os-dispatch-map"><section class="os-sheet"><h3>Delivery Map</h3><div class="os-map" role="img" aria-label="Sample route diagram from restaurant to delivery address"><svg viewBox="0 0 320 125" aria-hidden="true"><path d="M24 88 87 69 123 47 167 60 204 77 250 58 294 30"/></svg><span class="origin">Kitchen</span><span class="destination">Drop-off</span><span class="courier">${icons('truck')}</span></div><p class="os-subtle">Demo route diagram · live GPS disconnected</p></section>
      <section class="os-sheet"><h3>Demo Drivers</h3><ul class="os-driver-list">${driverNames.map(name=>`<li>${icons('people')}<span><strong>${name}</strong><small>${rows.filter(order=>order.driver===name&&active(order)).length} active deliveries</small></span></li>`).join('')}</ul></section></div>`;
    const panels = mode==='orders'?board():mode==='kds'?kdsBoard():mode==='pickup-handoff'? `<div class="os-handoff-tables">${table(visible.filter(order=>order.method==='pickup'),'pickup','Pickup Orders')}${table(visible.filter(order=>order.method==='curbside'),'curbside','Curbside Orders')}</div>`
      : mode==='delivery'?`<div class="os-delivery-tables">${table(visible,'delivery')}${map()}</div>`:table(visible,mode);
    // Delivery's dispatch and driver steps live on the order card and in its detail panel, so the header keeps only settings.
    const pageActions = mode==='kds' ? voiceButtons+tabButtons([['slides','Orders'],['stations','Stations'],['list','List']],tab[0],'os-tab')
        +more([button('Performance','os-tab','','performance'),button(state.osTimers===false?'Show timers':'Hide timers','os-timers'),button('Full Screen','os-fullscreen')])
      : mode==='orders'? voiceButtons+button('+ Create Order','os-create-order','os-gold')+more([button('Kitchen Display','os-kitchen'),button('Print Queue','os-print')])
      : mode==='pickup-handoff'?more([button('Arrival Alert Settings','os-location'),button('Curbside Zones','os-location'),button('Print Queue','os-print')])
      : mode==='delivery'?more([button('Delivery Zones','os-delivery-zones'),button('Print Queue','os-print')])
      : mode==='exceptions'?button('Create Exception','os-case','primary')+more([button('Refund Settings','os-refund-policy'),button('Dispute Queue','os-tab','','disputes'),button('Export','os-export')])
      : more([button('Print Queue','os-print')]);
    return `<div class="os-ops os-mode-${mode}"><header class="os-page-head"><div>${icons(icon)}<div><h1>${title}</h1><p>${lead}</p></div></div><div class="os-page-actions">${pageActions}</div></header>
      <div class="os-metrics">${metrics.map(([name,value,glyph,tone])=>`<div class="os-kpi tone-${tone}"><i>${icons(glyph)}</i><span><strong>${value}</strong><small>${name}</small></span></div>`).join('')}</div>
      ${voiceBar}${mode==='kds'?'':tabbar}<div class="os-toolbar">${tools}</div>
      ${state.feedback?`<p class="notice good" role="status">${e(state.feedback)}</p>`:''}
      <div class="os-ops-grid"><div class="os-main-panel">${panels}</div>${details(current)}</div>
      <footer class="os-summary"><span>Demo clock ${clock(state.now)} ET</span>${button('+1 min','advance','','1')}${button('+5 min','advance','','5')}</footer></div>`;
  }
  window.OwnerOperations = { render, views, driverNames, stationFor };
})();
