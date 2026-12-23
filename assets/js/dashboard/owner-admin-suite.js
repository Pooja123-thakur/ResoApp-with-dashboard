/* Owner workspaces for spaces, locations, team, app, integrations, automations, settings, setup, account and help.
   Every record is sample data kept in this browser for the selected location. */
(() => {
  const S = window.OwnerSuite;
  const {esc,icon,uid,sum,amount,field,checkbox,form,action,submit,link,pill,panel,page,tabs,metrics,list,image,avatar,empty,filters,matches,table,open,choose,tab,ui,store,save,log,history,modal,close,csv,locationUrl} = S;
  const env = () => S.env();
  const rich = () => env().branchId() === 'richmond';
  const split = (left,right,style='') => `<div class="suite-split ${style}"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const grid = (items,cls='') => `<div class="adm-grid ${cls}">${items.join('')}</div>`;
  const toggle = (cmd,value,on,label) => `<button type="button" class="os-switch" role="switch" aria-checked="${Boolean(on)}" aria-label="${esc(label)}" data-suite-action="${cmd}" data-value="${esc(value)}"><i></i></button>`;
  const meter = (label,used,total,unit='') => {
    const share = Math.min(100,Math.round(used/total*100));
    return `<div class="adm-meter"><div><span>${esc(label)}</span><b>${esc(used.toLocaleString()+unit)} of ${esc(total.toLocaleString()+unit)}</b></div><span class="adm-progress" role="img" aria-label="${share}% used"><span style="width:${share}%"></span></span></div>`;
  };
  const fmtDay = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  const fmtDate = date => new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const time12 = value => {
    const [h,m] = String(value||'0:0').split(':').map(Number);
    return new Date(Date.UTC(2000,0,1,h,m)).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'UTC'});
  };
  const detailGrid = items => `<div class="suite-info-grid">${items.map(([key,value])=>`<div><small>${esc(key)}</small><strong>${esc(value)}</strong></div>`).join('')}</div>`;
  const chips = (items,tone='slate') => `<div class="adm-chips">${items.map(item=>pill(item,tone)).join('')}</div>`;

  /* ---------------------------------------------------------------- Event spaces */
  const venueSeed = () => rich() ? {
    spaces:[
      {id:'galaxy',name:'Galaxy Hall',photo:'galaxy1',seated:250,standing:350,from:4500,features:['Stage & dance floor','DJ booth','Bridal suite','Valet parking']},
      {id:'skylark',name:'Skylark Room',photo:'skylark1',seated:80,standing:120,from:1800,features:['Private bar','Projector & screen','Own entrance']},
      {id:'mural',name:'Mural Dining Room',photo:'tables-mural',seated:40,standing:60,from:650,features:['Semi-private','Set menus','Birthdays & showers']}
    ],
    bookings:[
      {id:'VB-306',date:S.day(1),event:'Community Association Dinner',space:'skylark',guests:70,contact:'Leela Kapoor',phone:'718-555-0147',status:'Confirmed',total:3150,deposit:1000},
      {id:'VB-301',date:S.day(2),event:'Sharma Engagement Party',space:'galaxy',guests:180,contact:'Neha Sharma',phone:'718-555-0143',status:'Confirmed',total:9800,deposit:3000},
      {id:'VB-302',date:S.day(3),event:'Office Holiday Lunch',space:'skylark',guests:45,contact:'Tom Byrne · Apex Realty',phone:'718-555-0177',status:'Deposit due',total:2250,deposit:0},
      {id:'VB-303',date:S.day(5),event:'Gupta Family Birthday Dinner',space:'mural',guests:28,contact:'Karan Gupta',phone:'718-555-0144',status:'Confirmed',total:1260,deposit:300},
      {id:'VB-304',date:S.day(9),event:'Year-End Gala Night',space:'galaxy',guests:240,contact:'Royal India Palace',phone:'(718) 846-1800',status:'Confirmed',total:16800,deposit:16800},
      {id:'VB-305',date:S.day(18),event:'Patel Wedding Reception',space:'galaxy',guests:160,contact:'Amit Patel',phone:'718-555-0150',status:'On hold',total:14400,deposit:0},
      {id:'VB-307',date:S.day(24),event:'Product Launch Evening',space:'skylark',guests:90,contact:'Daniel Ortiz',phone:'718-555-0146',status:'Inquiry',total:4050,deposit:0}
    ]
  } : {
    spaces:[{id:'astoria-room',name:'Private Dining Room',photo:'dining-booths',seated:30,standing:40,from:500,features:['Private room','Set menus','TV screen']}],
    bookings:[
      {id:'VB-401',date:S.day(4),event:'Team Dinner · Steinway Dental',space:'astoria-room',guests:22,contact:'Maria Lopez',phone:'718-555-0161',status:'Confirmed',total:990,deposit:250},
      {id:'VB-402',date:S.day(11),event:'Ortiz Baby Shower',space:'astoria-room',guests:30,contact:'Sofia Ortiz',phone:'718-555-0162',status:'Deposit due',total:1350,deposit:0}
    ]
  };
  const bookingTone = status => ({Confirmed:'green','Deposit due':'gold','On hold':'blue',Inquiry:'purple',Cancelled:'red'})[status]||'slate';
  function venues(){
    const d = store('venues',venueSeed), group = tab('overview');
    const spaceName = id => d.spaces.find(space=>space.id===id)?.name || id;
    const upcoming = d.bookings.filter(row=>row.status!=='Cancelled').sort((a,b)=>a.date.localeCompare(b.date));
    const rows = (group==='bookings'?d.bookings:upcoming).filter(row=>matches(row.id,row.event,row.contact,spaceName(row.space))&&(!ui().status||row.status===ui().status));
    const row = choose(rows);
    const days = Array.from({length:7},(_,i)=>S.day(i));
    const cards = grid(d.spaces.map(space=>{
      const next = upcoming.find(item=>item.space===space.id);
      return `<article class="adm-card">${image(space.photo,space.name)}<div class="adm-card-body">
        <div class="adm-row"><h3>${esc(space.name)}</h3>${pill(next&&next.date===S.day()?'Booked today':'Open today',next&&next.date===S.day()?'gold':'green')}</div>
        <p class="adm-muted">${icon('people')} Seats ${space.seated} · Standing ${space.standing}</p>${chips(space.features)}
        <div class="adm-row adm-foot"><span><small>Starting from</small><b>${amount(space.from)}</b></span>${action('venue-new','Book this space','os-primary',{'data-value':space.id})}</div>
        ${next?`<small class="adm-muted">Next booking: ${esc(fmtDay(next.date))} · ${esc(next.event)}</small>`:''}
      </div></article>`;
    }));
    const week = panel('Availability · Next 7 Days',`<div class="os-table-wrap"><table class="os-table adm-week"><thead><tr><th scope="col">Space</th>${days.map(date=>`<th scope="col">${esc(fmtDay(date))}</th>`).join('')}</tr></thead><tbody>${d.spaces.map(space=>`<tr><th scope="row">${esc(space.name)}</th>${days.map(date=>{
        const booking = upcoming.find(item=>item.space===space.id&&item.date===date);
        return `<td>${booking?`<button type="button" class="adm-slot tone-${booking.status==='Confirmed'?'purple':bookingTone(booking.status)}" data-suite-action="select" data-value="${esc(booking.id)}" title="${esc(booking.event)}">${esc(booking.status==='Confirmed'?'Booked':booking.status)}</button>`:`<button type="button" class="adm-slot adm-free" data-suite-action="venue-new" data-value="${esc(space.id)}" data-date="${date}">Open</button>`}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>`,`<span class="adm-legend">${pill('Open','green')}${pill('Booked','purple')}${pill('Deposit due','gold')}${pill('On hold','blue')}</span>`);
    const listPanel = panel((group==='bookings'?'All Bookings':'Upcoming Bookings')+' ('+rows.length+')',filters('Search event, contact or booking #…',[['status','All Status',['Confirmed','Deposit due','On hold','Inquiry','Cancelled']]])+
      table(['Date','Event','Space','Guests','Status','Total'],rows.map(item=>({id:item.id,cells:[esc(fmtDay(item.date)),open(item.id,item.event),esc(spaceName(item.space)),item.guests,pill(item.status,bookingTone(item.status)),amount(item.total)]})),{limit:6}),action('export','Export'));
    const detail = row ? panel('Booking '+row.id,`<div class="suite-profile">${avatar(row.contact)}<div><h3>${esc(row.event)}</h3><p>${esc(row.contact)} · ${esc(row.phone)}</p></div></div>`+
      detailGrid([['Date',fmtDay(row.date)],['Space',spaceName(row.space)],['Guests',row.guests+' guests'],['Status',row.status],['Event total',amount(row.total)],['Deposit paid',amount(row.deposit)],['Balance due',amount(row.total-row.deposit)],['Price per guest',amount(row.total/row.guests)]])+
      `<div class="suite-actions">${row.status!=='Confirmed'&&row.status!=='Cancelled'?action('booking-confirm','Mark Confirmed','os-primary',{'data-value':row.id}):''}${row.deposit<row.total&&row.status!=='Cancelled'?action('booking-deposit','Record Deposit','',{'data-value':row.id}):''}${row.status!=='Cancelled'?action('booking-cancel','Cancel Booking','',{'data-value':row.id}):''}${link(locationUrl('events'),'Open Catering')}</div>`+
      `<h3 class="adm-sub">History</h3>${history(row)}`,pill(row.status,bookingTone(row.status))+action('close-detail','×','',{'aria-label':'Close details'})) : '';
    const confirmed = upcoming.filter(item=>item.status==='Confirmed');
    return page('Event Spaces','See which rooms are free, book private events and track deposits.','cloche',
      action('venue-new','+ New Booking','os-primary')+link(locationUrl('events'),'Catering Inquiries')+action('export','Export'),
      tabs([['overview','Overview','home'],['spaces','Spaces','building'],['bookings','All Bookings','calendar']],group)+
      metrics([['Event spaces',d.spaces.length,'building','purple'],['Upcoming bookings',upcoming.length,'calendar','blue'],['Awaiting deposit',upcoming.filter(item=>item.status==='Deposit due').length,'clock','gold'],
        ['Deposits collected',amount(sum(upcoming,item=>item.deposit)),'coin','green'],['Booked revenue',amount(sum(confirmed,item=>item.total)),'report','orange']])+
      (group==='spaces'?cards:group==='bookings'?split(listPanel,detail):cards+week+split(listPanel,detail)));
  }
  S.register('venues',{title:'Event Spaces',render:venues,act(cmd,value,control){
    const d = store('venues',venueSeed), row = d.bookings.find(item=>item.id===value);
    if(cmd==='venue-new') modal('New Event Booking',form('venue-booking',field('event','Event name','','text',{required:true,maxlength:80,placeholder:'e.g. Wedding reception'})+field('space','Space',value||d.spaces[0].id,d.spaces.map(space=>[space.id,space.name]))+
      field('date','Date',control?.dataset.date||S.day(7),'date',{required:true,min:S.day()})+field('guests','Number of guests',50,'number',{required:true,min:1,max:500})+field('contact','Contact name','','text',{required:true,maxlength:60})+field('phone','Phone','','tel',{maxlength:24}),submit('Save Booking')));
    if(cmd==='booking-confirm'&&row){row.status='Confirmed';log(row,'Marked confirmed');save('Booking confirmed.');}
    if(cmd==='booking-deposit'&&row) modal('Record Deposit · '+row.id,form('venue-deposit',field('deposit','Deposit amount ($)',Math.round((row.total-row.deposit)*.3),'number',{required:true,min:1,max:row.total-row.deposit}),submit('Record Deposit'),row.id));
    if(cmd==='booking-cancel'&&row){row.status='Cancelled';log(row,'Booking cancelled');save('Booking cancelled.');}
    if(cmd==='export') csv('event-bookings',['Booking','Date','Event','Space','Guests','Status','Total','Deposit'],d.bookings.map(item=>[item.id,item.date,item.event,d.spaces.find(space=>space.id===item.space)?.name,item.guests,item.status,item.total,item.deposit]));
  },submit(name,data,mode,element){
    const d = store('venues',venueSeed), values = Object.fromEntries(data);
    if(name==='venue-booking'){
      if(d.bookings.some(item=>item.space===values.space&&item.date===values.date&&item.status!=='Cancelled')) return env().error('That space is already booked on this date. Choose another date or space.');
      const booking = {id:'VB-'+(500+d.bookings.length),date:values.date,event:values.event,space:values.space,guests:Number(values.guests),contact:values.contact,phone:values.phone||'—',status:'Inquiry',total:Number(values.guests)*45,deposit:0};
      log(booking,'Booking created');d.bookings.push(booking);ui().selected=booking.id;
    }
    if(name==='venue-deposit'){const row=d.bookings.find(item=>item.id===element.dataset.id);if(row){row.deposit=Math.min(row.total,row.deposit+Number(values.deposit));if(row.status==='Deposit due')row.status='Confirmed';log(row,'Deposit recorded: '+amount(values.deposit));}}
    close();save('Event booking saved.');
  }});

  /* ---------------------------------------------------------------- Locations & hours */
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const locationInfo = {
    richmond:{name:'Richmond Hill',address:'118-06 Atlantic Ave, South Richmond Hill, NY 11419',phone:'(718) 846-1800',photo:'entrance',manager:'Anita Desai',rating:4.8,reviews:1248,services:['Dine-in','Pickup','Curbside','Delivery','Catering','Events'],tables:20},
    astoria:{name:'Astoria',address:'31-05 Steinway St, Astoria, NY 11103',phone:'(718) 555-0199',photo:'dining-booths',manager:'Marcus Bell',rating:4.6,reviews:412,services:['Dine-in','Pickup','Delivery'],tables:12}
  };
  const hoursSeed = () => {
    const state = env().state(), open = state.hoursOpen||'11:30', closeAt = state.hoursClose||'23:00';
    return {week:days.map(name=>({day:name,open:name==='Sunday'?'12:00':open,close:['Friday','Saturday'].includes(name)?'23:30':closeAt,closed:false})),
      special:[{id:'SH-1',date:'2026-12-24',label:'Christmas Eve',open:'11:30',close:'20:00',closed:false},{id:'SH-2',date:'2026-12-25',label:'Christmas Day buffet',open:'12:00',close:'21:00',closed:false},
        {id:'SH-3',date:'2026-12-31',label:'New Year’s Eve',open:'11:30',close:'01:00',closed:false},{id:'SH-4',date:'2027-01-01',label:'New Year’s Day',open:'13:00',close:'22:00',closed:false}],
      service:{prep:20,radius:4,fee:3.99,minimum:15,curbsideMinimum:25}};
  };
  function locations(){
    const hours = store('hours',hoursSeed), here = env().branchId(), info = locationInfo[here], sample = window.OwnerOverview.sample;
    const today = days[(new Date().getDay()+6)%7], row = hours.week.find(item=>item.day===today);
    const cards = grid(Object.entries(locationInfo).map(([id,loc])=>`<article class="adm-card${id===here?' adm-current':''}">${image(loc.photo,loc.name)}<div class="adm-card-body">
      <div class="adm-row"><h3>${esc(loc.name)}</h3>${pill(id===here?'You are here':'Open now',id===here?'purple':'green')}</div>
      <p class="adm-muted">${icon('pin')} ${esc(loc.address)}</p><p class="adm-muted">${icon('headset')} ${esc(loc.phone)} · Manager: ${esc(loc.manager)}</p>
      ${chips(loc.services)}
      <div class="adm-mini">${[['Today’s sales',amount(sample[id].sales/100)],['Orders',sample[id].orders],['Rating','★ '+loc.rating]].map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
      <div class="adm-row adm-foot">${id===here?'<span class="adm-muted">Currently managing this location</span>':`<button class="btn os-primary" type="button" data-branch-select="${id}">Switch to ${esc(loc.name)}</button>`}</div>
    </div></article>`),'adm-two');
    const week = panel('Opening Hours · '+info.name,`<div class="os-table-wrap"><table class="os-table adm-hours"><thead><tr><th scope="col">Day</th><th scope="col">Opens</th><th scope="col">Closes</th><th scope="col">Status</th></tr></thead><tbody>${hours.week.map(item=>`<tr${item.day===today?' class="selected"':''}><th scope="row">${esc(item.day)}${item.day===today?' '+pill('Today','purple'):''}</th><td>${item.closed?'—':esc(time12(item.open))}</td><td>${item.closed?'—':esc(time12(item.close))}</td><td>${pill(item.closed?'Closed':'Open',item.closed?'red':'green')}</td></tr>`).join('')}</tbody></table></div>`,action('hours-edit','Edit Hours','os-primary'));
    const special = panel('Holiday & Special Hours',table(['Date','Occasion','Hours',''],hours.special.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(item=>({id:item.id,cells:[esc(fmtDate(item.date)),esc(item.label),item.closed?pill('Closed','red'):esc(time12(item.open)+' – '+time12(item.close)),action('special-remove','Remove','',{'data-value':item.id,'aria-label':'Remove '+item.label})]})),{paginate:false}),action('special-new','+ Add Special Hours'));
    const service = panel('Ordering Rules · '+info.name,list([['Kitchen prep time',hours.service.prep+' minutes','clock'],['Delivery distance','Up to '+hours.service.radius+' miles','truck'],['Delivery fee',amount(hours.service.fee),'coin'],
      ['Minimum online order',amount(hours.service.minimum),'bag'],['Minimum for curbside',amount(hours.service.curbsideMinimum),'car'],['Tables',info.tables+' tables','table'],
      ['Time zone',(TZ.find(([id])=>id===(hours.service.tz||'America/New_York'))||TZ[0])[1],'clock'],['Most orders per 15 minutes',(store('business',businessSeed).ordering?.throttle||20)+' (then later times are offered)','monitor']]),action('service-edit','Edit Rules'));
    return page('Locations & Hours','Manage each restaurant’s address, opening hours and ordering rules.','building',
      action('hours-edit','Edit Hours','os-primary')+action('special-new','Add Holiday Hours')+link(locationUrl('settings'),'Business Settings'),
      metrics([['Locations',Object.keys(locationInfo).length,'building','purple'],['Open right now',Object.keys(locationInfo).length,'clock','green'],[row?.closed?'Closed today':'Open today until',row?.closed?'—':time12(row?.close),'calendar','blue'],
        ['Sales today (all)',amount(sum(Object.values(sample),item=>item.sales)/100),'coin','orange'],['Average rating','★ '+((locationInfo.richmond.rating+locationInfo.astoria.rating)/2).toFixed(1),'star','gold']])+
      cards+split(week,special+service));
  }
  S.register('locations',{title:'Locations & Hours',render:locations,act(cmd,value){
    const hours = store('hours',hoursSeed);
    if(cmd==='hours-edit') modal('Edit Opening Hours · '+env().branchName(),`<form data-suite-form="hours" class="suite-form"><div class="adm-hours-form"><span></span><b>Opens</b><b>Closes</b><b>Closed</b>${hours.week.map((item,i)=>`<strong>${esc(item.day)}</strong>
      <label><span class="os-sr">${esc(item.day)} opens</span><input type="time" name="open${i}" value="${esc(item.open)}" required></label>
      <label><span class="os-sr">${esc(item.day)} closes</span><input type="time" name="close${i}" value="${esc(item.close)}" required></label>
      <label class="os-check"><input type="checkbox" name="closed${i}"${item.closed?' checked':''}><span class="os-sr">${esc(item.day)} closed</span></label>`).join('')}</div><div class="suite-actions">${submit('Save Hours')}</div></form>`);
    if(cmd==='special-new') modal('Add Holiday or Special Hours',form('special',field('label','Occasion','','text',{required:true,maxlength:60,placeholder:'e.g. Thanksgiving'})+field('date','Date',S.day(14),'date',{required:true})+field('open','Opens','12:00','time')+field('close','Closes','21:00','time')+checkbox('closed','Closed all day',false),submit('Save Special Hours')));
    if(cmd==='special-remove'){hours.special=hours.special.filter(item=>item.id!==value);save('Special hours removed.');}
    if(cmd==='service-edit') modal('Ordering Rules · '+env().branchName(),form('service',field('prep','Kitchen prep time (minutes)',hours.service.prep,'number',{required:true,min:5,max:120})+field('radius','Delivery distance (miles)',hours.service.radius,'number',{required:true,min:1,max:25})+
      field('fee','Delivery fee ($)',hours.service.fee,'number',{required:true,min:0,max:50,step:'.01'})+field('minimum','Minimum online order ($)',hours.service.minimum,'number',{required:true,min:0,max:500})+field('curbsideMinimum','Minimum for curbside ($)',hours.service.curbsideMinimum,'number',{required:true,min:0,max:500})+
      field('tz','Time zone (order times, hours and reports)',hours.service.tz||'America/New_York',TZ),submit('Save Rules')));
  },submit(name,data){
    const hours = store('hours',hoursSeed), values = Object.fromEntries(data);
    if(name==='hours'){
      hours.week = hours.week.map((item,i)=>({...item,open:values['open'+i],close:values['close'+i],closed:data.has('closed'+i)}));
      const today = hours.week[(new Date().getDay()+6)%7];
      if(!today.closed) Object.assign(env().state(),{hoursOpen:today.open,hoursClose:today.close});
    }
    if(name==='special') hours.special.push({id:uid('SH'),date:values.date,label:values.label,open:values.open,close:values.close,closed:data.has('closed')});
    if(name==='service') hours.service = Object.fromEntries(Object.entries(values).map(([key,value])=>[key,key==='tz'?value:Number(value)]));
    close();save('Location hours saved.');
  }});

  // Each branch keeps its own time zone, so hours, order times and reports are read in local time (blueprint 8.2).
  const TZ = [['America/New_York','Eastern Time (New York)'],['America/Chicago','Central Time (Chicago)'],['America/Denver','Mountain Time (Denver)'],['America/Los_Angeles','Pacific Time (Los Angeles)'],['America/Phoenix','Arizona (no daylight saving)'],['Pacific/Honolulu','Hawaii Time']];

  /* ---------------------------------------------------------------- Team */
  const access = {
    'Owner':['Everything, including payouts, billing and team',['Orders','Kitchen','Menu','Reservations','Reports','Payments & refunds','Team','Settings']],
    'General Manager':['Runs the restaurant day to day',['Orders','Kitchen','Menu','Reservations','Reports','Payments & refunds','Team']],
    'Shift Manager':['Runs a shift and approves refunds up to $50',['Orders','Kitchen','Menu','Reservations','Payments & refunds']],
    'Head Chef':['Runs the kitchen, the menu and sold-out items',['Orders','Kitchen','Menu']],
    'Kitchen':['Line cooks and expo: kitchen tickets and packing',['Kitchen']],
    'Front of House':['Hosts, servers and cashiers',['Orders','Reservations']],
    'Catering & Events':['Inquiries, quotes, banquets and event spaces',['Reservations','Reports']],
    'Marketing':['Offers, campaigns, reviews and the website',['Menu','Reports']],
    'Finance':['Payments, payouts, refunds and the ledger',['Reports','Payments & refunds']],
    'Driver':['Sees the deliveries assigned to them',['Orders']]
  };
  const areas = ['Orders','Kitchen','Menu','Reservations','Reports','Payments & refunds','Team','Settings'];
  const jobs = [['Owner','Owner'],['General Manager','General Manager'],['Shift Manager','Shift Manager'],['Head Chef','Head Chef'],['Tandoor Chef','Kitchen'],['Line Cook','Kitchen'],['Server','Front of House'],['Host','Front of House'],['Cashier','Front of House'],['Runner','Front of House'],['Expo','Kitchen'],['Dispatcher','Front of House'],['Delivery Driver','Driver'],
    ['Catering & Events Manager','Catering & Events'],['Marketing Manager','Marketing'],['Accountant','Finance']];
  const teamSeed = () => {
    const people = rich() ? [
      ['Ravi Malhotra','Owner','Active','MTWTFSS','All day'],['Anita Desai','General Manager','Active','MTWTF..','10:00 AM – 6:00 PM'],['Alex Rivera','Shift Manager','Active','..WTFSS','4:00 PM – 11:30 PM'],
      ['Suresh Kumar','Head Chef','Active','MTW.FSS','11:00 AM – 9:00 PM'],['Mohan Das','Tandoor Chef','Active','.TWTFS.','3:00 PM – 11:00 PM'],['Priya Nair','Line Cook','Active','MT..FSS','11:00 AM – 7:00 PM'],
      ['Kevin Brooks','Server','Active','..WTFSS','5:00 PM – 11:00 PM'],['Fatima Ali','Server','Active','MTW..SS','11:30 AM – 5:30 PM'],['Daniel Kim','Host','Active','...TFSS','5:00 PM – 10:30 PM'],
      ['Marco Silva','Delivery Driver','Active','.TWTFS.','5:00 PM – 11:00 PM'],['Jasmine Torres','Cashier','Invited','.......',''],['Omar Haddad','Runner','Inactive','.......','']
    ] : [
      ['Ravi Malhotra','Owner','Active','MTWTFSS','All day'],['Marcus Bell','General Manager','Active','MTWTF..','11:00 AM – 7:00 PM'],['Lina Park','Head Chef','Active','.TWTFSS','12:00 PM – 9:30 PM'],
      ['Arjun Mehta','Line Cook','Active','MTW.FS.','12:00 PM – 8:00 PM'],['Grace Chen','Server','Active','..WTFSS','5:00 PM – 9:30 PM'],['Tyler Ross','Delivery Driver','Invited','.......','']
    ];
    return {members:people.map(([name,job,status,week,shift],i)=>({id:'TM-'+(101+i),name,job,access:jobs.find(([title])=>title===job)[1],status,week,shift,
      phone:'718-555-0'+String(110+i),email:name.toLowerCase().replace(/[^a-z]+/g,'.')+'@royalindiapalace.example',hours:[...week].filter(char=>char!=='.').length*(job==='Owner'?6:7.5),since:['2019-04','2020-08','2021-02','2022-06','2023-01','2024-03'][i%6]}))};
  };
  const staffTone = status => ({Active:'green',Invited:'gold',Inactive:'slate'})[status]||'slate';
  function team(){
    const d = store('team',teamSeed), group = tab('members'), dayIndex = (new Date().getDay()+6)%7;
    const onShift = d.members.filter(m=>m.status==='Active'&&m.week[dayIndex]!=='.');
    const rows = d.members.filter(m=>matches(m.name,m.job,m.access,m.phone)&&(!ui().role||m.access===ui().role)&&(!ui().status||m.status===ui().status));
    const member = choose(rows);
    const people = panel('Team Members ('+rows.length+')',filters('Search name, job or phone…',[['role','All Access Levels',Object.keys(access)],['status','All Status',['Active','Invited','Inactive']]])+
      table(['Name','Job','Access level','Today','Status'],rows.map(m=>({id:m.id,cells:[avatar(m.name)+open(m.id,m.name),esc(m.job),pill(m.access,'purple'),m.status==='Active'&&m.week[dayIndex]!=='.'?esc(m.shift):'<span class="adm-muted">Off</span>',pill(m.status,staffTone(m.status))]})),{limit:8}),action('export','Export'));
    const detail = member ? panel(member.name,`<div class="suite-profile">${avatar(member.name)}<div><h3>${esc(member.job)}</h3><p>${esc(member.phone)} · ${esc(member.email)}</p><small>Team member since ${esc(member.since)}</small></div></div>`+
      detailGrid([['Access level',member.access],['Status',member.status],['Working today',member.status==='Active'&&member.week[dayIndex]!=='.'?member.shift:'Off today'],['Hours this week',member.hours+' hrs']])+
      `<h3 class="adm-sub">Can use</h3>${chips(access[member.access][1],'purple')}<p class="adm-muted">${esc(access[member.access][0])}</p>`+
      `<div class="suite-actions">${action('member-access','Change Access','os-primary',{'data-value':member.id})}${member.status==='Invited'?action('member-resend','Resend Invite','',{'data-value':member.id}):''}${member.access!=='Owner'?action('member-status',member.status==='Inactive'?'Reactivate':'Deactivate','',{'data-value':member.id}):''}</div>`,
      pill(member.status,staffTone(member.status))+action('close-detail','×','',{'aria-label':'Close details'})) : '';
    const roles = panel('Access Levels · Who Can Do What',`<div class="os-table-wrap"><table class="os-table adm-matrix"><thead><tr><th scope="col">Access level</th>${areas.map(area=>`<th scope="col">${esc(area)}</th>`).join('')}<th scope="col">People</th></tr></thead><tbody>${Object.entries(access).map(([name,[about,can]])=>`<tr><th scope="row">${esc(name)}<small>${esc(about)}</small></th>${areas.map(area=>`<td>${can.includes(area)?'<span class="adm-yes" aria-label="Yes">✓</span>':'<span class="adm-no" aria-label="No">—</span>'}</td>`).join('')}<td>${d.members.filter(m=>m.access===name&&m.status!=='Inactive').length}</td></tr>`).join('')}</tbody></table></div>`);
    const letters = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const schedule = panel('This Week’s Schedule',`<div class="os-table-wrap"><table class="os-table adm-schedule"><thead><tr><th scope="col">Team member</th>${letters.map((name,i)=>`<th scope="col"${i===dayIndex?' class="adm-today"':''}>${name}</th>`).join('')}<th scope="col">Hours</th></tr></thead><tbody>${d.members.filter(m=>m.status==='Active').map(m=>`<tr><th scope="row">${avatar(m.name)}${esc(m.name)}<small>${esc(m.job)}</small></th>${letters.map((_,i)=>`<td${i===dayIndex?' class="adm-today"':''}>${m.week[i]==='.'?'<span class="adm-off">Off</span>':`<span class="adm-shift">${esc(m.shift.replace(/:00/g,'').replace(/ /g,''))}</span>`}</td>`).join('')}<td><b>${m.hours}</b></td></tr>`).join('')}</tbody></table></div>`,action('export','Export'));
    return page('Team & Permissions','Add staff, choose what each person can see, and check who is working.','people',
      action('member-invite','+ Add Team Member','os-primary')+action('export','Export'),
      tabs([['members','Team Members','people'],['roles','Access Levels','gear'],['schedule','Schedule','calendar']],group)+
      metrics([['Team members',d.members.filter(m=>m.status!=='Inactive').length,'people','purple'],['Working today',onShift.length,'clock','green'],['Invites waiting',d.members.filter(m=>m.status==='Invited').length,'bell','gold'],
        ['Scheduled hours (week)',sum(d.members.filter(m=>m.status==='Active'),m=>m.hours),'calendar','blue'],['Est. labor cost (week)',amount(sum(d.members.filter(m=>m.status==='Active'&&m.access!=='Owner'),m=>m.hours*19.5)),'coin','orange']])+
      (group==='roles'?roles:group==='schedule'?schedule:split(people,detail)));
  }
  S.register('team',{title:'Team & Permissions',render:team,act(cmd,value){
    const d = store('team',teamSeed), member = d.members.find(m=>m.id===value);
    if(cmd==='member-invite') modal('Add a Team Member',`<p class="adm-muted">They will get a text with a link to set up their login.</p>`+form('member-invite',field('name','Full name','','text',{required:true,maxlength:60})+field('phone','Mobile number','','tel',{required:true,maxlength:24})+
      field('email','Email (optional)','','email',{maxlength:100})+field('job','Job',jobs[6][0],jobs.map(([title])=>title)),submit('Send Invite')));
    if(cmd==='member-access'&&member) modal('Change Access · '+member.name,form('member-access',field('access','Access level',member.access,Object.keys(access))+`<p class="adm-muted suite-span">Each level only shows the screens that person needs.</p>`,submit('Save Access'),member.id));
    if(cmd==='member-resend'&&member){log(member,'Invite resent');save('Invite resent to '+member.name+'.');}
    if(cmd==='member-status'&&member){member.status=member.status==='Inactive'?'Active':'Inactive';if(member.status==='Active'&&member.week==='.......')member.week='MTWTF..';save(member.name+' is now '+member.status.toLowerCase()+'.');}
    if(cmd==='export') csv('team',['Name','Job','Access level','Phone','Status','Hours this week'],d.members.map(m=>[m.name,m.job,m.access,m.phone,m.status,m.hours]));
  },submit(name,data,mode,element){
    const d = store('team',teamSeed), values = Object.fromEntries(data);
    if(name==='member-invite'){
      const member = {id:'TM-'+(200+d.members.length),name:values.name,job:values.job,access:jobs.find(([title])=>title===values.job)[1],status:'Invited',week:'.......',shift:'',phone:values.phone,email:values.email||'—',hours:0,since:S.day().slice(0,7)};
      d.members.unshift(member);ui().selected=member.id;
    }
    if(name==='member-access'){const member=d.members.find(m=>m.id===element.dataset.id);if(member){member.access=values.access;log(member,'Access changed to '+values.access);}}
    close();save('Team updated.');
  }});

  /* ---------------------------------------------------------------- Mobile app */
  const appSeed = () => ({features:{ordering:true,reservations:true,rewards:true,gifts:true,catering:false},pushes:[
    {id:'PN-7',title:'Weekend Feast is back 🍛',audience:'All app users',sent:S.day(-2),reach:1184,opened:31},
    {id:'PN-6',title:'Your rewards are waiting',audience:'Loyalty members',sent:S.day(-6),reach:640,opened:38},
    {id:'PN-5',title:'Christmas buffet — book now',audience:'All app users',sent:S.day(-9),reach:1150,opened:27},
    {id:'PN-4',title:'Free dessert on your birthday',audience:'Birthdays this week',sent:S.day(-13),reach:42,opened:64}
  ]});
  function app(){
    const d = store('app',appSeed);
    const featureNames = [['ordering','Online ordering','bag'],['reservations','Table reservations','calendar'],['rewards','Rewards & points','star'],['gifts','Gift cards','card'],['catering','Catering requests','cloche']];
    const phone = `<div class="adm-phone" aria-label="App home screen preview"><div class="adm-phone-screen">
      <header><img src="resimages/rip/logo.webp" alt=""><b>Royal India Palace</b><small>${esc(env().branchName())}</small></header>
      <div class="adm-phone-hero"><img src="resimages/rip/sample-butter-chicken.webp" alt=""><div><small>Good evening, Jordan</small><strong>Hungry? Your favorites are ready.</strong></div></div>
      <div class="adm-phone-actions">${featureNames.filter(([id])=>d.features[id]).slice(0,4).map(([,name,glyph])=>`<span>${icon(glyph)}${esc(name.split(' ')[0]==='Online'?'Order':name.split(' ')[0]==='Table'?'Reserve':name.split(' ')[0])}</span>`).join('')}</div>
      <p class="adm-phone-label">Popular right now</p>
      ${[['Butter Chicken','sample-butter-chicken','$16.95'],['Garlic Naan','sample-garlic-naan','$4.50'],['Mango Lassi','sample-mango-lassi','$5.95']].map(([name,photo,price])=>`<div class="adm-phone-item"><img src="resimages/rip/${photo}.webp" alt=""><span>${name}</span><b>${price}</b></div>`).join('')}
      ${d.features.rewards?'<div class="adm-phone-reward">★ 5,480 points · Free Garlic Naan unlocked</div>':''}
      <nav><span class="on">${icon('home')}Home</span><span>${icon('food')}Menu</span><span>${icon('bag')}Orders</span><span>${icon('star')}Rewards</span></nav>
    </div></div>`;
    const features = panel('What Guests Can Do in the App',`<ul class="adm-toggles">${featureNames.map(([id,name,glyph])=>`<li>${icon(glyph)}<span>${esc(name)}</span>${toggle('app-feature',id,d.features[id],name)}</li>`).join('')}</ul>`);
    const release = panel('App Store Status',list([['iPhone · App Store','Live · version 2.3','monitor'],['Android · Google Play','Live · version 2.3','monitor'],['Next update (menu & photos)','In review · version 2.4','clock'],['Last menu sync','Today, 9:14 AM','link']]),link('index.html','Preview Website'));
    const pushes = panel('Push Notifications',table(['Message','Audience','Sent','Reached','Opened'],d.pushes.map(item=>({id:item.id,cells:[esc(item.title),esc(item.audience),item.status==='Scheduled'?pill('Scheduled','blue'):esc(fmtDate(item.sent)),item.reach.toLocaleString(),item.status==='Scheduled'?'—':item.opened+'%']})),{limit:5}),action('push-new','+ Send Notification','os-primary'));
    return page('Mobile App','Your branded app for iPhone and Android: what guests see and how it is performing.','monitor',
      action('push-new','+ Send Notification','os-primary')+link('index.html','Preview Website'),
      metrics([['App downloads','1,284','monitor','purple'],['Active users (30 days)','612','people','blue'],['App orders (30 days)','341','bag','green'],['App sales (30 days)',amount(11906.4),'coin','orange'],['Store rating','★ 4.7','star','gold']])+
      `<div class="adm-app">${panel('Live Preview',phone,pill('Updates instantly','green'))}<div class="suite-stack">${features}${release}</div><div class="suite-stack">${pushes}</div></div>`);
  }
  S.register('app',{title:'Mobile App',render:app,act(cmd,value){
    const d = store('app',appSeed);
    if(cmd==='app-feature'){d.features[value]=!d.features[value];save('App feature updated.');}
    if(cmd==='push-new') modal('Send a Push Notification',form('push',field('title','Headline','','text',{required:true,maxlength:60,placeholder:'e.g. Free naan with every order tonight'})+field('message','Message','','textarea',{required:true,maxlength:180})+
      field('audience','Send to','All app users',['All app users','Loyalty members','Guests who ordered in the last 30 days','Guests who haven’t ordered in 30 days'])+field('when','When','Now',['Now','Tonight at 5:00 PM','Tomorrow at 11:00 AM']),submit('Send Notification')));
  },submit(name,data){
    const values = Object.fromEntries(data), d = store('app',appSeed);
    if(name==='push') d.pushes.unshift({id:uid('PN'),title:values.title,audience:values.audience,sent:S.day(),reach:values.audience==='All app users'?1200:480,opened:0,status:values.when==='Now'?'':'Scheduled'});
    close();save(values.when==='Now'?'Notification sent (demo).':'Notification scheduled (demo).');
  }});

  /* ---------------------------------------------------------------- Integrations */
  const integrationList = [
    ['stripe','Stripe','payments','Card, Apple Pay and Google Pay for online orders','#635bff','connected'],
    ['square','Square Terminal','payments','In-store card readers at the counter','#1f1f1f','available'],
    ['doordash','DoorDash Drive','delivery','Drivers deliver your own website orders','#eb1700','connected'],
    ['ubereats','Uber Eats','delivery','Receive Uber Eats orders on this dashboard','#06c167','attention'],
    ['grubhub','Grubhub','delivery','Receive Grubhub orders on this dashboard','#ff8000','available'],
    ['quickbooks','QuickBooks Online','accounting','Daily sales and fees sent to your books','#2ca01c','connected'],
    ['xero','Xero','accounting','Daily sales and fees sent to your books','#13b5ea','available'],
    ['mailchimp','Mailchimp','marketing','Sync guests who agreed to emails','#d9a400','connected'],
    ['google','Google Business Profile','marketing','Hours, menu and “Order online” button on Google','#4285f4','connected'],
    ['meta','Facebook & Instagram','marketing','“Order” and “Reserve” buttons on your pages','#1877f2','connected'],
    ['opentable','OpenTable','reservations','Bring OpenTable bookings into your floor plan','#da3743','available'],
    ['7shifts','7shifts','team','Staff scheduling and time clock','#2b2d42','available'],
    ['gusto','Gusto','team','Send hours to payroll','#f45d48','available']
  ];
  const integrationSeed = () => ({status:Object.fromEntries(integrationList.map(([id,,,,,status])=>[id,rich()||!['doordash','ubereats'].includes(id)?status:'available'])),log:[
    {id:'IL-4',at:'Today 9:14 AM',name:'Google Business Profile',event:'Menu and hours updated'},{id:'IL-3',at:'Today 8:02 AM',name:'Uber Eats',event:'Menu sync failed: 2 dishes missing prices'},
    {id:'IL-2',at:'Today 2:00 AM',name:'QuickBooks Online',event:'Yesterday’s sales sent ($2,312.40)'},{id:'IL-1',at:'Yesterday 11:58 PM',name:'Stripe',event:'Payout of $2,104.12 sent to bank'}
  ]});
  const integrationTone = {connected:['Connected','green'],attention:['Needs attention','red'],available:['Not connected','slate']};
  function integrations(){
    const d = store('integrations',integrationSeed), group = tab('all');
    const shown = integrationList.filter(([id,name,cat,about])=>(group==='all'||cat===group||(group==='connected'&&d.status[id]!=='available'))&&matches(name,about,cat));
    const count = kind => integrationList.filter(([id])=>d.status[id]===kind).length;
    const cards = grid(shown.map(([id,name,cat,about,color])=>{
      const [label,tone] = integrationTone[d.status[id]];
      return `<article class="adm-card adm-integration"><div class="adm-card-body"><div class="adm-row"><span class="adm-logo" style="background:${color}" aria-hidden="true">${esc(name[0])}</span><div class="adm-grow"><h3>${esc(name)}</h3><small class="adm-muted">${esc(cat[0].toUpperCase()+cat.slice(1))}</small></div>${pill(label,tone)}</div>
        <p>${esc(about)}</p><div class="adm-row adm-foot"><small class="adm-muted">${d.status[id]==='connected'?'Synced a few minutes ago':d.status[id]==='attention'?'Last sync failed this morning':'Takes about 2 minutes'}</small>
        ${d.status[id]==='connected'?action('int-manage','Manage','',{'data-value':id}):d.status[id]==='attention'?action('int-fix','Fix Now','os-primary',{'data-value':id}):action('int-connect','Connect','os-primary',{'data-value':id})}</div></div></article>`;
    }));
    return page('Connected Apps','Connect payments, delivery apps, accounting and marketing tools. No technical setup needed.','link',
      link(locationUrl('finance'),'Payment Activity'),
      metrics([['Connected',count('connected'),'link','green'],['Needs attention',count('attention'),'warning','red'],['Available to add',count('available'),'plus','purple'],['Last sync','2 min ago','clock','blue']])+
      (count('attention')?`<p class="notice adm-alert">${icon('warning')} <span><strong>Uber Eats needs attention.</strong> Two dishes are missing prices, so they are hidden on Uber Eats. Fix it in one click.</span> ${action('int-fix','Fix Now','os-primary',{'data-value':'ubereats'})}</p>`:'')+
      tabs([['all','All'],['connected','My Connections'],['payments','Payments'],['delivery','Delivery'],['marketing','Marketing'],['accounting','Accounting'],['reservations','Reservations'],['team','Staff & Payroll']],group)+
      filters('Search integrations…')+(shown.length?cards:empty('No integrations match this search.'))+
      panel('Recent Sync Activity',table(['When','Service','What happened'],d.log.map(row=>({id:row.id,cells:[esc(row.at),esc(row.name),esc(row.event)]})),{paginate:false})));
  }
  S.register('integrations',{title:'Connected Apps',render:integrations,act(cmd,value){
    const d = store('integrations',integrationSeed), item = integrationList.find(([id])=>id===value);
    if(!item) return;
    const [id,name,,about] = item;
    if(cmd==='int-connect') modal('Connect '+name,`<p>${esc(about)}.</p><p class="adm-muted">In the live product you would sign in to ${esc(name)} in a secure window. This demo simply marks it connected.</p>`+form('int-connect','',submit('Connect '+name),id));
    if(cmd==='int-fix') modal('Fix '+name,list([['Problem','2 dishes have no price','warning'],['Dishes affected','Lamb Chops (5 pcs), Chef’s Special Thali','food'],['Fix','Use your menu prices and sync again','link']])+form('int-connect','',submit('Use Menu Prices & Sync'),id));
    if(cmd==='int-manage') modal(name,list([['Status','Connected','link'],['Account','Royal India Palace · '+env().branchName(),'building'],['Last sync','A few minutes ago','clock']])+`<div class="suite-actions">${action('int-sync','Sync Now','os-primary',{'data-value':id})}${action('int-disconnect','Disconnect','',{'data-value':id})}</div>`);
    if(cmd==='int-sync'){d.log.unshift({id:uid('IL'),at:'Just now',name,event:'Manual sync completed'});close();save(name+' synced.');}
    if(cmd==='int-disconnect'){d.status[id]='available';d.log.unshift({id:uid('IL'),at:'Just now',name,event:'Disconnected'});close();save(name+' disconnected.');}
  },submit(name,data,mode,element){
    const d = store('integrations',integrationSeed), id = element.dataset.id, item = integrationList.find(([key])=>key===id);
    if(item){d.status[id]='connected';d.log.unshift({id:uid('IL'),at:'Just now',name:item[1],event:'Connected and synced'});}
    close();save((item?.[1]||'Service')+' connected.');
  }});

  /* ---------------------------------------------------------------- Automations */
  const automationSeed = () => ({rules:[
    {id:'late',name:'Late order alert',when:'An order waits more than 5 minutes to be accepted',then:'Text the manager on duty',on:true,runs:14,glyph:'bell'},
    {id:'soldout',name:'Sold-out sync',when:'A dish is marked sold out',then:'Hide it on the website, app and delivery apps',on:true,runs:6,glyph:'food'},
    {id:'thanks',name:'Thank 5-star reviews',when:'A guest leaves a 5-star review',then:'Draft a thank-you reply for you to approve',on:true,runs:22,glyph:'star'},
    {id:'birthday',name:'Birthday treat',when:'A rewards member has a birthday this week',then:'Send a free dessert offer',on:true,runs:9,glyph:'tag'},
    {id:'unhappy',name:'Unhappy guest follow-up',when:'A guest leaves a 1 or 2-star review',then:'Open a complaint case and alert the manager',on:true,runs:2,glyph:'warning'},
    {id:'daily',name:'Nightly sales summary',when:'Every night at 11:30 PM',then:'Email today’s sales and top dishes to the owner',on:true,runs:7,glyph:'report'},
    {id:'winback',name:'We miss you',when:'A regular guest hasn’t ordered in 30 days',then:'Email a 10% off code',on:false,runs:0,glyph:'megaphone'}
  ],approvals:[
    {id:'AP-1',title:'Reply to Karan Gupta’s 4-star review',detail:'“Thank you, Karan! We’re glad you enjoyed the biryani — we’ll pass your kind words to Chef Suresh.”',kind:'Review reply'},
    {id:'AP-2',title:'Mark Lamb Chops sold out on Uber Eats',detail:'Lamb Chops was marked sold out in the kitchen at 6:12 PM.',kind:'Menu change'}
  ],activity:[
    {id:'AA-5',at:'6:14 PM',rule:'Late order alert',result:'Texted Alex Rivera about order #SHIFT-226'},{id:'AA-4',at:'6:12 PM',rule:'Sold-out sync',result:'Lamb Chops hidden on website and app'},
    {id:'AA-3',at:'2:40 PM',rule:'Thank 5-star reviews',result:'Reply drafted for Neha Sharma'},{id:'AA-2',at:'9:00 AM',rule:'Birthday treat',result:'3 dessert offers sent'},{id:'AA-1',at:'Yesterday 11:30 PM',rule:'Nightly sales summary',result:'Emailed to owner'}
  ],assistant:{drafts:true,prices:true,hours:true,refunds:false}});
  function agents(){
    const d = store('automations',automationSeed);
    const rules = panel('Your Automations',`<ul class="adm-rules">${d.rules.map(rule=>`<li class="${rule.on?'':'adm-off-rule'}">${icon(rule.glyph)}<div><strong>${esc(rule.name)}</strong><p><span class="adm-when">When</span> ${esc(rule.when)}<br><span class="adm-then">Then</span> ${esc(rule.then)}</p><small class="adm-muted">${rule.on?'Ran '+rule.runs+' times this week':'Turned off'}</small></div>${toggle('rule-toggle',rule.id,rule.on,rule.name)}</li>`).join('')}</ul>`,action('rule-new','+ New Automation','os-primary'));
    const approvals = panel('Waiting for Your OK ('+d.approvals.length+')',d.approvals.length?`<ul class="adm-approvals">${d.approvals.map(item=>`<li>${pill(item.kind,'purple')}<strong>${esc(item.title)}</strong><p>${esc(item.detail)}</p><div class="suite-actions">${action('approve','Approve','os-primary',{'data-value':item.id})}${action('dismiss','Dismiss','',{'data-value':item.id})}</div></li>`).join('')}</ul>`:empty('Nothing waiting. You’re all caught up.'));
    const assistant = panel('AI Assistant Permissions',`<p class="adm-muted">The assistant always asks before changing anything.</p><ul class="adm-toggles">${[['drafts','Draft review replies and marketing messages'],['prices','Suggest menu price changes'],['hours','Suggest opening-hours changes'],['refunds','Issue refunds on its own']].map(([id,name])=>`<li><span>${esc(name)}</span>${toggle('assistant-toggle',id,d.assistant[id],name)}</li>`).join('')}</ul>`);
    const activity = panel('Recent Activity',table(['Time','Automation','What happened'],d.activity.map(row=>({id:row.id,cells:[esc(row.at),esc(row.rule),esc(row.result)]})),{paginate:false}));
    return page('Automations','Simple “when this happens, do that” rules that save your team time.','spark',
      action('rule-new','+ New Automation','os-primary'),
      metrics([['Automations on',d.rules.filter(rule=>rule.on).length,'spark','purple'],['Ran this week',sum(d.rules,rule=>rule.runs),'clock','blue'],['Time saved (est.)',(sum(d.rules,rule=>rule.runs)*5/60).toFixed(1)+' hrs','sun','green'],['Waiting for your OK',d.approvals.length,'bell','gold']])+
      split(rules,approvals+assistant)+activity);
  }
  S.register('agents',{title:'Automations',render:agents,act(cmd,value){
    const d = store('automations',automationSeed), rule = d.rules.find(item=>item.id===value), item = d.approvals.find(entry=>entry.id===value);
    if(cmd==='rule-toggle'&&rule){rule.on=!rule.on;save(rule.name+(rule.on?' turned on.':' turned off.'));}
    if(cmd==='assistant-toggle'){d.assistant[value]=!d.assistant[value];save('Assistant permission updated.');}
    if((cmd==='approve'||cmd==='dismiss')&&item){d.approvals=d.approvals.filter(entry=>entry.id!==value);d.activity.unshift({id:uid('AA'),at:'Just now',rule:item.kind,result:(cmd==='approve'?'Approved: ':'Dismissed: ')+item.title});save(cmd==='approve'?'Approved.':'Dismissed.');}
    if(cmd==='rule-new') modal('New Automation',form('rule',field('name','Name','','text',{required:true,maxlength:50,placeholder:'e.g. Big order heads-up'})+
      field('when','When…','A new order is over $150',['A new order is over $150','A catering inquiry arrives','A reservation is for 8 or more guests','A dish is marked sold out','Every Monday at 9:00 AM'])+
      field('then','Then…','Text the manager on duty',['Text the manager on duty','Email the owner','Send the guest a thank-you text','Add a note to the kitchen ticket']),submit('Create Automation')));
  },submit(name,data){
    const values = Object.fromEntries(data), d = store('automations',automationSeed);
    if(name==='rule') d.rules.unshift({id:uid('AR'),name:values.name,when:values.when,then:values.then,on:true,runs:0,glyph:'spark'});
    close();save('Automation created.');
  }});

  /* ---------------------------------------------------------------- Business settings */
  const businessSeed = () => ({
    general:{name:'Royal India Palace',legal:'Royal India Palace Restaurant LLC',phone:locationInfo[env().branchId()].phone,email:'hello@royalindiapalace.example',cuisine:'North Indian & Indo-Chinese',timezone:'Eastern Time (New York)'},
    ordering:{autoAccept:false,scheduled:true,printTickets:true,throttle:20,scheduleDays:3},
    payments:{tax:8.875,serviceFee:0,tips:'15, 18, 20',defaultTip:18,methods:['Card','Apple Pay','Google Pay','Gift card','Cash at pickup'],payout:'Daily'},
    notify:{'New online order':['App','SMS'],'Order waiting 5+ minutes':['SMS'],'New reservation':['App','Email'],'Catering inquiry':['Email','SMS'],'1 or 2-star review':['Email','SMS'],'Nightly sales summary':['Email']},
    receipt:{header:'Thank you for dining with us!',footer:'Follow us @royalindiapalace · Rate your meal for 50 bonus points',logo:true,qr:true}
  });
  function settings(){
    const d = store('business',businessSeed), group = tab('general'), st = env().state(), saved = msg => `<p class="adm-muted">${esc(msg)}</p>`;
    const general = panel('Business Details',form('general',field('name','Restaurant name',d.general.name,'text',{required:true,maxlength:60})+field('legal','Legal business name',d.general.legal,'text',{maxlength:80})+field('phone','Main phone',d.general.phone,'tel',{maxlength:24})+
      field('email','Contact email',d.general.email,'email',{maxlength:100})+field('cuisine','Cuisine',d.general.cuisine,'text',{maxlength:60})+field('timezone','Time zone',d.general.timezone,['Eastern Time (New York)','Central Time (Chicago)','Mountain Time (Denver)','Pacific Time (Los Angeles)'])+
      `<p class="adm-muted suite-span">${icon('pin')} ${esc(locationInfo[env().branchId()].address)} · <a href="${locationUrl('locations')}">Change address & hours</a></p>`,submit('Save Changes')));
    const switches = [['pickupPaused','Pickup orders','Guests collect inside','bag'],['deliveryPaused','Delivery orders','Drivers bring the food to guests','truck']];
    const orderTypes = panel('Order Types · '+env().branchName(),`<ul class="adm-toggles adm-big">${switches.map(([key,name,about,glyph])=>`<li>${icon(glyph)}<span><strong>${esc(name)}</strong><small>${esc(about)}</small></span>${pill(st[key]?'Paused':'Accepting',st[key]?'red':'green')}<label class="adm-switch"><input type="checkbox" data-accepting="${key}"${st[key]?'':' checked'}><span class="os-sr">Accept ${esc(name.toLowerCase())}</span></label></li>`).join('')}
      <li>${icon('pause')}<span><strong>All online ordering</strong><small>Pause everything during a rush or emergency</small></span>${pill(st.orderPause?'Paused':'Accepting',st.orderPause?'red':'green')}${action('pause-all',st.orderPause?'Resume':'Pause','')}</li></ul>`);
    const handling = panel('Order Handling',form('ordering',`<ul class="adm-toggles suite-span">${[['autoAccept','Accept new orders automatically'],['scheduled','Let guests order ahead for later'],['printTickets','Print kitchen tickets automatically']].map(([key,name])=>`<li><span>${esc(name)}</span><label class="adm-switch"><input type="checkbox" name="${key}"${d.ordering[key]?' checked':''}><span class="os-sr">${esc(name)}</span></label></li>`).join('')}</ul>`+
        field('throttle','Most orders per 15 minutes',d.ordering.throttle,'number',{min:5,max:100,required:true})+field('scheduleDays','Order ahead up to (days)',d.ordering.scheduleDays,'number',{min:1,max:14,required:true}),submit('Save Changes')),link(locationUrl('locations'),'Prep Time & Delivery Rules'));
    const payments = panel('Taxes, Tips & Payment Methods',form('payments',field('tax','Sales tax (%)',d.payments.tax,'number',{step:'.001',min:0,max:20,required:true})+field('serviceFee','Service fee (%)',d.payments.serviceFee,'number',{step:'.1',min:0,max:25})+
      field('tips','Tip choices shown to guests (%)',d.payments.tips,'text',{maxlength:20})+field('defaultTip','Pre-selected tip (%)',d.payments.defaultTip,'number',{min:0,max:30})+
      `<fieldset class="suite-span adm-fieldset"><legend>Accepted payment methods</legend>${['Card','Apple Pay','Google Pay','Gift card','Cash at pickup'].map(name=>checkbox('methods',name,d.payments.methods.includes(name),name)).join('')}</fieldset>`+
      field('payout','Payout schedule',d.payments.payout,['Daily','Weekly (Mondays)']),submit('Save Changes')))+
      panel('How You Get Paid',`<div class="adm-paymodel" role="radiogroup" aria-label="Payment account">${[
        ['own','Your own Stripe account','You hold the merchant account. Payouts go straight from Stripe to your bank. Connected.','green'],
        ['managed','Restaurant OS Payments','We set up the account for you (identity and bank check, about 2 days). Same card fees, one monthly statement.','purple']
      ].map(([id,name,copy,tone])=>`<button type="button" role="radio" class="adm-paychoice" aria-checked="${(d.payments.model||'own')===id}" data-suite-action="pay-model" data-value="${id}"><span><strong>${esc(name)}</strong>${(d.payments.model||'own')===id?pill('In use',tone):''}</span><small>${esc(copy)}</small></button>`).join('')}</div>
        ${(d.payments.model||'own')==='managed'?`<p class="adm-note">${icon('warning')} <span><strong>Identity check pending.</strong> Upload the owner’s ID and a bank letter to switch. Your Stripe account keeps working until then.</span></p>`:''}`)+
      panel('Where Your Money Goes',list([['Payout account','Business checking •••• 6789','building'],['Next payout','Tomorrow morning','calendar'],['Card processing','2.9% + 30¢ per online order','card']]),link(locationUrl('finance','settlements'),'View Payouts'));
    const notifyEvents = Object.keys(d.notify);
    const notify = panel('Who Gets Alerted, and How',`<form data-suite-form="notify" class="suite-form"><div class="os-table-wrap"><table class="os-table adm-matrix"><thead><tr><th scope="col">When this happens</th>${['App','SMS','Email'].map(ch=>`<th scope="col">${ch}</th>`).join('')}</tr></thead><tbody>${notifyEvents.map((name,i)=>`<tr><th scope="row">${esc(name)}</th>${['App','SMS','Email'].map(ch=>`<td><label class="os-check"><input type="checkbox" name="n${i}" value="${ch}"${d.notify[name].includes(ch)?' checked':''}><span class="os-sr">${esc(name)} by ${ch}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="suite-actions">${submit('Save Alerts')}</div></form>`)+
      panel('Alert Contacts',list([['Owner','ravi.malhotra@royalindiapalace.example','people'],['Manager on duty','718-555-0112 (text)','headset']]));
    const receiptPreview = `<div class="adm-receipt">${d.receipt.logo?'<img src="resimages/rip/logo.webp" alt="">':''}<b>Royal India Palace</b><small>${esc(locationInfo[env().branchId()].address)}</small><small>${esc(d.receipt.header)}</small><hr>
      ${[['1 × Butter Chicken','16.95'],['2 × Garlic Naan','9.00'],['1 × Mango Lassi','5.95']].map(([a,b])=>`<p><span>${a}</span><span>$${b}</span></p>`).join('')}<hr><p><span>Subtotal</span><span>$31.90</span></p><p><span>Tax (${d.payments.tax}%)</span><span>${amount(31.9*d.payments.tax/100)}</span></p><p><span>Tip</span><span>$5.74</span></p><p class="adm-receipt-total"><span>Total</span><span>${amount(31.9+31.9*d.payments.tax/100+5.74)}</span></p><hr>
      ${d.receipt.qr?'<img class="adm-qr" src="resimages/rip/richmond-hill-order-qr.svg" alt="QR code">':''}<small>${esc(d.receipt.footer)}</small></div>`;
    const receipts = split(panel('Receipt Wording',form('receipt',field('header','Top message',d.receipt.header,'text',{maxlength:80})+field('footer','Bottom message',d.receipt.footer,'textarea',{maxlength:160})+
      `<div class="suite-span">${checkbox('logo','Show logo',d.receipt.logo)}${checkbox('qr','Show “rate your meal” QR code',d.receipt.qr)}</div>`,submit('Save Receipt'))),panel('Receipt Preview',receiptPreview));
    const views = {general:split(general,panel('Brand & Website',list([['Logo & colors','Royal burgundy & brass','star'],['Website','royalindiapalace.example','monitor']]),link(locationUrl('branding'),'Edit Branding'))),ordering:split(orderTypes,handling),payments,notifications:notify,receipts};
    return page('Business Settings','Your restaurant details, ordering rules, taxes, alerts and receipts in one place.','gear',
      saved('Changes save to this location only'),
      tabs([['general','Business Details','building'],['ordering','Online Ordering','bag'],['payments','Payments & Taxes','card'],['notifications','Alerts','bell'],['receipts','Receipts','box']],group)+
      (views[group]||views.general));
  }
  S.register('settings',{title:'Business Settings',render:settings,act(cmd,value){
    if(cmd==='pause-all') document.querySelector('#acceptingBtn')?.click();
    if(cmd==='pay-model'){const d=store('business',businessSeed);d.payments.model=value;save(value==='managed'?'Restaurant OS Payments chosen. Finish the identity check to switch.':'Payments stay on your own Stripe account.');}
  },change(target){
    if(!target.matches('[data-accepting]')) return;
    const key = target.dataset.accepting;
    if(!['pickupPaused','deliveryPaused'].includes(key)) return;
    env().state()[key] = !target.checked;
    save((key==='pickupPaused'?'Pickup':'Delivery')+(target.checked?' orders are on.':' orders are paused.'));
    env().root.querySelector(`[data-accepting="${key}"]`)?.focus();
  },submit(name,data){
    const d = store('business',businessSeed), values = Object.fromEntries(data);
    if(name==='general') Object.assign(d.general,values);
    if(name==='ordering') Object.assign(d.ordering,{autoAccept:data.has('autoAccept'),scheduled:data.has('scheduled'),printTickets:data.has('printTickets'),throttle:Number(values.throttle),scheduleDays:Number(values.scheduleDays)});
    if(name==='payments') Object.assign(d.payments,{tax:Number(values.tax),serviceFee:Number(values.serviceFee||0),tips:values.tips,defaultTip:Number(values.defaultTip),methods:data.getAll('methods'),payout:values.payout});
    if(name==='notify') Object.keys(d.notify).forEach((key,i)=>{d.notify[key]=data.getAll('n'+i);});
    if(name==='receipt') Object.assign(d.receipt,{header:values.header,footer:values.footer,logo:data.has('logo'),qr:data.has('qr')});
    save('Settings saved.');
  }});

  /* ---------------------------------------------------------------- Restaurant setup */
  const setupSteps = [
    ['details','Business details','Name, phone, address and logo','settings','building'],['hours','Opening hours','When you are open for dining and orders','locations','clock'],
    ['menu','Menu','Dishes, prices, photos and categories','menu','food'],['payments','Get paid','Connect card payments and your bank','integrations','card'],
    ['ordering','Online ordering','Pickup, curbside and delivery rules','settings','bag'],['reservations','Reservations','Tables and booking rules','reservations','calendar'],
    ['website','Website','Choose a design and publish','website','monitor'],['team','Invite your team','Give each person their own login','team','people'],['app','Mobile app','Launch your branded app','app','monitor']
  ];
  const setupSeed = () => ({done:{details:true,hours:true,menu:true,payments:true,ordering:true,reservations:true,website:rich(),team:false,app:false}});
  function setup(){
    const d = store('setupSteps',setupSeed), st = env().state(), draft = st.setup || {}, data = window.RestaurantData || {};
    const done = setupSteps.filter(([id])=>d.done[id]).length, pct = Math.round(done/setupSteps.length*100);
    const next = setupSteps.find(([id])=>!d.done[id]);
    const steps = panel('Setup Checklist',`<div class="adm-setup-progress"><div><strong>${done} of ${setupSteps.length} steps done</strong><span>${pct}%</span></div><span class="adm-progress"><span style="width:${pct}%"></span></span></div>
      <ol class="adm-steps">${setupSteps.map(([id,name,about,target,glyph],i)=>`<li class="${d.done[id]?'done':''}${next?.[0]===id?' next':''}"><span class="adm-step-mark" aria-hidden="true">${d.done[id]?'✓':i+1}</span>${icon(glyph)}<div><strong>${esc(name)}</strong><small>${esc(about)}</small></div>
        ${d.done[id]?pill('Done','green'):next?.[0]===id?pill('Up next','purple'):pill('To do','slate')}<a class="btn${next?.[0]===id?' os-primary':''}" href="${locationUrl(target)}">${d.done[id]?'Review':'Start'}</a>${toggle('step-toggle',id,d.done[id],'Mark '+name+' done')}</li>`).join('')}</ol>`);
    const importer = panel('Import Your Menu',`<p class="adm-muted">Upload your menu PDF or photos, or paste dishes below. We’ll build a preview you can check before anything goes live.</p>
      <form class="suite-form" id="setupForm"><div class="suite-fields">
        <label class="field">Restaurant name<input name="restaurant" required maxlength="200" value="${esc(draft.restaurant||data.name||'Royal India Palace')}"></label>
        <label class="field">Current website<input name="website" type="url" maxlength="200" value="${esc(draft.website||data.site||'')}"></label>
        <label class="field">Menu PDF or photo<input name="menuFile" type="file" accept="application/pdf,image/*"></label>
        <label class="field">Logo<input name="logoFile" type="file" accept="image/*"></label>
        <label class="field suite-span">Restaurant or dish photos<input name="photos" type="file" accept="image/*" multiple></label>
        <label class="field suite-span">Paste dishes, one per line: Dish | Price | Category<textarea name="menuText" rows="4" maxlength="800" placeholder="Butter Chicken | 16.95 | Curries&#10;Garlic Naan | 4.50 | Breads">${esc(draft.menuText||'')}</textarea></label>
      </div><div class="suite-actions"><button class="btn os-primary" type="submit">Build Menu Preview</button></div></form>
      ${st.setup?`<p class="notice">Preview ready${draft.files?.length?' · Files: '+esc(draft.files.join(', ')):''}. Files stay on this device.</p>${draft.items?.length?table(['Dish','Category','Price'],draft.items.map((item,i)=>({id:i,cells:[esc(item.name),esc(item.category),env().money(item.price)]})),{paginate:false}):'<p class="adm-muted">Paste lines like “Butter Chicken | 16.95 | Curries” to see dishes here.</p>'}`:''}`);
    const help = panel('Need a Hand?',`<p>Our team can set everything up with you on a free 30-minute call.</p>`+list([['Phone','1-800-555-0123 (7 days, 8 AM – 11 PM)','headset'],['Typical setup time','1–2 days','clock']]),link(locationUrl('help'),'Help Center'));
    return page('Setup Guide','Follow these steps to get your restaurant fully online. You can come back any time.','chef',
      next?`<a class="btn os-primary" href="${locationUrl(next[3])}">Continue: ${esc(next[1])}</a>`:pill('All set up!','green'),
      split(steps,importer+help));
  }
  S.register('setup',{title:'Setup Guide',render:setup,act(cmd,value){
    const d = store('setupSteps',setupSeed);
    if(cmd==='step-toggle'&&Object.hasOwn(d.done,value)){d.done[value]=!d.done[value];save('Checklist updated.');}
  }});

  /* ---------------------------------------------------------------- Account & billing */
  const accountSeed = () => ({support:false,twoStep:true,invoices:Array.from({length:6},(_,i)=>{
    const date = new Date(Date.UTC(2026,11-i,15));
    return {id:'INV-2026-'+String(12-i).padStart(2,'0'),date:date.toISOString().slice(0,10),amount:i===0?249+18.2:249+[12.4,9.8,14.1,11.0,7.6][i-1],status:'Paid'};
  })});
  function platform(){
    const d = store('account',accountSeed);
    const plan = panel('Your Plan',`<div class="adm-plan"><div>${pill('Current plan','purple')}<h3>Growth</h3><p><b>${amount(249)}</b> per month · renews ${esc(fmtDate('2027-01-15'))}</p></div>${action('plan-change','Change Plan')}</div>`+
      chips(['Online ordering','Website & app','Reservations','Loyalty & gift cards','Marketing','Up to 3 locations'],'green')+
      `<div class="adm-meters">${meter('Locations',2,3)}${meter('Staff logins',14,25)}${meter('Text messages this month',1820,2500)}${meter('Marketing emails this month',6400,10000)}${meter('AI assistant actions this month',3420,10000)}</div>`+
      `<p class="adm-note good">${icon('spark')} <span><strong>0% commission on your direct orders.</strong> You pay the plan and card processing only. Website, app and QR orders are commission-free.</span></p>`);
    const billing = panel('Billing History',table(['Invoice','Date','Amount','Status',''],d.invoices.map(row=>({id:row.id,cells:[esc(row.id),esc(fmtDate(row.date)),amount(row.amount),pill(row.status,'green'),action('invoice','View','',{'data-value':row.id})]})),{limit:6}),action('export','Download All'));
    const card = panel('Payment Method',`<div class="adm-paycard"><span class="adm-logo" style="background:#1a1f71" aria-hidden="true">V</span><div><strong>Visa ending in 4242</strong><small>Expires 08/2028 · Billing email ravi.malhotra@royalindiapalace.example</small></div>${action('card-update','Update')}</div>`);
    const security = panel('Login & Security',`<ul class="adm-toggles"><li>${icon('gear')}<span><strong>Two-step sign-in</strong><small>A code is texted to you when you sign in on a new device</small></span>${toggle('two-step','1',d.twoStep,'Two-step sign-in')}</li>
      <li>${icon('headset')}<span><strong>Let support view my account</strong><small>Turns off automatically after 24 hours</small></span>${toggle('support','1',d.support,'Allow support access')}</li></ul>`+
      `<h3 class="adm-sub">Signed-in devices</h3>`+list([['MacBook · Chrome · Richmond Hill','Active now','monitor'],['Kitchen iPad · Richmond Hill','Active now','monitor'],['iPhone · Ravi','2 hours ago','monitor'],['Front desk PC · Astoria','Yesterday','monitor']])+
      `<div class="suite-actions">${action('signout-all','Sign Out All Other Devices')}</div>`);
    const data = panel('Your Data',`<p class="adm-muted">Download your orders, customers and menu at any time. Your data belongs to you.</p><div class="suite-actions">${action('export','Download Invoices (CSV)')}${link(locationUrl('reports'),'Open Reports')}</div>`);
    return page('Account & Billing','Your plan, invoices, payment card and login security.','card',
      action('plan-change','Change Plan','os-primary')+link(locationUrl('help'),'Contact Support'),
      metrics([['Current plan','Growth','star','purple'],['Monthly price',amount(249),'coin','orange'],['Next bill',fmtDate('2027-01-15'),'calendar','blue'],['Paid this year',amount(sum(d.invoices,row=>row.amount)),'report','green']])+
      split(plan+billing,card+security+data));
  }
  S.register('platform',{title:'Account & Billing',render:platform,act(cmd,value){
    const d = store('account',accountSeed), row = d.invoices.find(item=>item.id===value);
    if(cmd==='two-step'){d.twoStep=!d.twoStep;save('Two-step sign-in '+(d.twoStep?'on.':'off.'));}
    if(cmd==='support'){d.support=!d.support;save(d.support?'Support can view your account for 24 hours.':'Support access turned off.');}
    if(cmd==='signout-all') save('Other devices signed out (demo).');
    if(cmd==='invoice'&&row) modal('Invoice '+row.id,list([['Date',fmtDate(row.date),'calendar'],['Growth plan',amount(249),'star'],['Extra text messages',amount(row.amount-249),'send'],['Total paid',amount(row.amount),'coin'],['Paid with','Visa •••• 4242','card']])+action('print','Print Invoice'));
    if(cmd==='print') window.print();
    if(cmd==='plan-change') modal('Choose a Plan',`<div class="adm-plans">${[['Starter',99,['1 location','Online ordering','Website']],['Growth',249,['Up to 3 locations','Everything in Starter','App, loyalty & marketing']],['Pro',449,['Unlimited locations','Everything in Growth','Priority phone support']]].map(([name,price,items])=>`<article class="${name==='Growth'?'on':''}"><h3>${name}</h3><p><b>${amount(price)}</b>/month</p><ul>${items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>${name==='Growth'?pill('Your plan','purple'):action('plan-pick','Choose '+name,'',{'data-value':name})}</article>`).join('')}</div>`);
    if(cmd==='plan-pick'){close();save('Plan change requested (demo). Our team will confirm by email.');}
    if(cmd==='card-update') modal('Update Payment Card',`<p class="adm-muted">In the live product this opens a secure card form from the payment provider. No card details are stored in this demo.</p>`+action('close-modal','OK','os-primary'));
    if(cmd==='close-modal') close();
    if(cmd==='export') csv('invoices',['Invoice','Date','Amount','Status'],d.invoices.map(item=>[item.id,item.date,item.amount.toFixed(2),item.status]));
  }});

  /* ---------------------------------------------------------------- Help & support */
  const faqs = [
    ['How do I pause online orders during a rush?','Click the green “Accepting orders” button at the top of any screen and choose Pause. Turn it back on the same way.','orders'],
    ['How do I mark a dish as sold out?','Go to Menu Items, find the dish and switch off “Available”. It disappears from your website, app and delivery apps within a minute.','menu'],
    ['How do I refund an order?','Open the order from Live Orders, choose “Issue Refund”, pick full or partial, and confirm. The guest gets an email automatically.','orders'],
    ['When do I get paid?','Card sales are sent to your bank every morning for the previous day. See Payments → Settlements for each payout.','finance'],
    ['How do I change my opening hours or holiday hours?','Open Locations & Hours, then “Edit Hours” or “Add Holiday Hours”. Your website and Google listing update automatically.','locations'],
    ['How do I add a new staff member?','Go to Team & Permissions and click “Add Team Member”. They get a text with a link to set up their login.','team'],
    ['How do I reply to a review?','Open Reviews & Complaints, pick the review and type your reply, or use a saved template.','reviews'],
    ['How do I print the QR code for tables?','Open Website & App → Pages, or download the QR card from your menu page and print it at any size.','website']
  ];
  const helpSeed = () => ({tickets:[
    {id:'T-1047',subject:'Uber Eats menu is out of sync',opened:S.day(-1),status:'Open',reply:'We’re looking into it — usually fixed within 4 hours.'},
    {id:'T-1042',subject:'Kitchen printer not printing tickets',opened:S.day(-8),status:'Resolved',reply:'Printer reconnected over Wi-Fi.'},
    {id:'T-1031',subject:'Add Astoria to my account',opened:S.day(-30),status:'Resolved',reply:'Astoria location added.'}
  ]});
  function help(){
    const d = store('help',helpSeed);
    const guides = grid([['Getting started','Finish setup and go live','setup','chef'],['Taking orders','Accept, prepare and hand off orders','orders','cart'],['Updating your menu','Prices, photos and sold-out dishes','menu','food'],
      ['Payments & payouts','When and how you get paid','finance','card'],['Reservations','Bookings, tables and the waitlist','reservations','calendar'],['Your website','Change photos, text and colors','website','monitor']].map(([name,about,target,glyph])=>
      `<a class="adm-guide" href="${target==='orders'?env().queueUrl():locationUrl(target)}">${icon(glyph)}<span><strong>${esc(name)}</strong><small>${esc(about)}</small></span>${icon('next')}</a>`),'adm-guides');
    const shown = faqs.filter(([q,a])=>matches(q,a));
    const faq = panel('Common Questions',filters('Search questions, e.g. “refund”…')+(shown.length?`<div class="adm-faq">${shown.map(([q,a,target],i)=>`<details${i===0&&!ui().query?' open':''}><summary>${esc(q)}</summary><p>${esc(a)}</p><a href="${target==='orders'?env().queueUrl():locationUrl(target)}">Take me there →</a></details>`).join('')}</div>`:empty('No answers match. Try another word or contact us below.')));
    const contact = panel('Talk to a Person',`<div class="adm-contact">${[['headset','Call us','1-800-555-0123','7 days · 8 AM – 11 PM'],['send','Live chat','Average reply: 2 minutes','Start a chat below'],['bell','Email','support@restaurantos.example','Reply within 4 hours']].map(([glyph,name,value,note])=>`<div>${icon(glyph)}<strong>${esc(name)}</strong><span>${esc(value)}</span><small>${esc(note)}</small></div>`).join('')}</div><div class="suite-actions">${action('chat','Start Live Chat','os-primary')}${action('ticket-new','Send a Request')}</div>`);
    const tickets = panel('Your Support Requests',table(['#','Subject','Opened','Status'],d.tickets.map(row=>({id:row.id,cells:[esc(row.id),open(row.id,row.subject),esc(fmtDate(row.opened)),pill(row.status,row.status==='Open'?'gold':'green')]})),{paginate:false}),action('ticket-new','+ New Request'));
    const videos = panel('Short Video Guides',list([['Your first day with Restaurant OS','4:12','monitor'],['Taking and preparing an order','2:48','cart'],['Changing prices and sold-out dishes','1:55','food'],['Reading your daily sales','3:05','report']])+
      `<div class="suite-actions">${link('work/restaurant-ordering-mockups.html?view=flow','Watch the Order Walkthrough')}${link('order-flow.html?view=guest','Try the Guest Checkout')}</div>`);
    return page('Help & Support','Answers, guides and real people — whenever you need them.','headset',
      action('chat','Start Live Chat','os-primary')+action('ticket-new','Send a Request'),
      `<div class="adm-help-hero"><div><h2>Hi! How can we help today?</h2><p>Most answers take less than a minute to find.</p></div>${pill('Support is online','green')}</div>`+guides+split(faq+videos,contact+tickets));
  }
  S.register('help',{title:'Help & Support',render:help,act(cmd,value){
    if(cmd==='chat') modal('Live Chat',`<div class="adm-chat"><p class="them"><b>Priya · Support</b>Hi Ravi! 👋 How can I help with Royal India Palace today?</p><p class="adm-muted">This is a demo chat window.</p></div>`+form('ticket',field('subject','Your message','','textarea',{required:true,maxlength:400,placeholder:'Type your question…'}),submit('Send')));
    if(cmd==='ticket-new') modal('Send a Support Request',form('ticket',field('subject','What do you need help with?','','text',{required:true,maxlength:100})+field('detail','Details (optional)','','textarea',{maxlength:600}),submit('Send Request')));
  },submit(name,data){
    const d = store('help',helpSeed), values = Object.fromEntries(data);
    if(name==='ticket') d.tickets.unshift({id:'T-'+(1048+d.tickets.length),subject:String(values.subject).slice(0,100),opened:S.day(),status:'Open',reply:''});
    close();save('Request sent. We usually reply within 4 hours.');
  }});
})();
