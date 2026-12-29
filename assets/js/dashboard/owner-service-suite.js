(() => {
  const S=window.OwnerSuite;
  const {esc,icon,day,uid,sum,amount,field,checkbox,form,action,submit,link,pill,panel,page,tabs,metrics,list,image,avatar,empty,filters,matches,table,open,choose,tab,sub,ui,store,save,log,history,modal,close,csv,calendar,locationUrl}=S;
  const closeDetail=()=>action('close-detail','×','',{'aria-label':'Close details'});
  const titleDetail=(name,body,status='')=>panel(name,body,status+closeDetail(),'suite-detail');
  const split=(left,right)=>`<div class="suite-split"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const badge=status=>pill(status,['Confirmed','Active','Approved','Responded','Resolved','Paid','Published','Seated'].includes(status)?'green':['Draft','New','New Inquiry','Pending','Deposit Pending','Paused','Waitlist','Medium'].includes(status)?'gold':['Cancelled','Inactive','Expired','Critical','High','Rejected'].includes(status)?'red':'purple');
  /* Events (catering, banquets, ballroom, décor) live in owner-events-suite.js, on the shared PalaceEvents record. */

  /* A guest who orders on the website joins the customer list with that first order (name, phone, email, how they
     want updates), and each later order adds to their count and spend. */
  function addWebsiteGuests(data){
    const branch=S.env().branchId();
    for(const order of (S.env().session()?.orders||[]).filter(item=>/^(?:RH|WEB)-\d/.test(item.id)&&item.name&&(branch==='all'||item.branchId===branch))){
      const name=String(order.name).replace(/ · Table \d+$/,''), key='WEB-'+(String(order.phone||'').replace(/\D/g,'').slice(-10)||name.toLowerCase().replace(/[^a-z]+/g,'-'));
      let row=data.records.find(item=>item.id===key);
      if(!row){
        row={id:key,name,email:order.email||'',phone:order.phone||'',segment:'New',tier:'Member',since:day(),visit:day(),orders:0,spend:0,cuisine:'',spice:order.spice||'',
          diet:'Preferences to confirm',favorites:'',consent:order.channel?[order.channel]:[],consentDate:day(),tags:['Website order'],seen:[]};
        data.records.unshift(row);
      }
      row.seen||=[];
      if(!row.seen.includes(order.id)){row.seen.push(order.id);row.orders+=1;row.spend=Math.round((row.spend+(order.cost?.total||0)/100)*100)/100;row.visit=day();}
    }
    return data;
  }
  const peopleData=()=>addWebsiteGuests(store('customers',()=>({records:(S.env().branchId()==='richmond'?['Jordan Lee','Neha Sharma','Karan Gupta','Priya Singh','Daniel Ortiz','Leela Kapoor','Amit Verma','Sarah Patel']:['Ellis Reed','Robin Chen'])
    .map((name,i)=>({id:'CUST-'+(10048-i),name,email:name.toLowerCase().replace(' ','.')+'@example.test',phone:'718-555-01'+String(42+i),
      segment:['VIP','Returning','VIP','New','Returning','VIP','Returning','New'][i],tier:['Gold','Silver','Gold','Member','Silver','Platinum','Silver','Member'][i],
      since:day(-80-i*30),visit:day(-i),orders:[24,12,18,3,9,28,11,2][i],spend:[1248.60,642,1120,118.50,436.75,1876,598.40,86][i],
      cuisine:i%2?'Indo-Chinese':'Indian, Tandoor',spice:i%2?'Mild':'Medium',diet:'Preferences to confirm',
      favorites:'Butter Chicken, Garlic Naan',consent:i%3===0?['Email']:i%3===1?['Email','SMS']:[],consentDate:day(-90),
      tags:i%3===0?['Frequent Diner','Catering Interest']:['Returning Guest']})),segments:['VIP','Returning','New','Inactive']})));
  const customer=()=>peopleData().records.find(row=>row.id===ui().selected);
  const memberTier=record=>{const p=balance(record);return p>=7500?'Platinum':p>=5000?'Gold':p>=1000?'Silver':'Member';};
  function customers(){
    const people=peopleData(),rows=people.records,group=tab('all');
    const filtered=rows.filter(row=>matches(row.id,row.name,row.email,row.phone)&& (group==='all'||row.segment===group)&&(!ui().segment||row.segment===ui().segment)&&(!ui().consent||(ui().consent==='yes')===Boolean(row.consent.length)));
    const row=choose(filtered);
    const orderCount=sum(rows,r=>r.orders), repeat=rows.filter(r=>r.orders>1).length;
    const detail=row?titleDetail(row.name+' · '+row.id,
      `<div class="suite-profile">${avatar(row.name)}<div><h3>${esc(row.name)}</h3><p>${esc(row.email||'Email unavailable')} · ${esc(row.phone||'Phone unavailable')}</p><small>${esc(S.env().branchName())} · Customer since ${esc(row.since)}</small></div>${badge(memberTier(row))}</div>`+
      tabs([['details','Overview'],['orders','Orders'],['reservations','Reservations'],['catering','Catering'],['loyalty','Loyalty'],['notes','Notes']],sub(),'sub')+
      (sub()==='orders'?list(S.env().orders().filter(order=>order.guest.toLowerCase()===row.name.toLowerCase()).map(order=>[order.id,order.status,'bag']))||empty()
      :sub()==='reservations'?list(S.env().reservations().filter(item=>item.name===row.name).map(item=>[item.id,item.time,'calendar']))+link(locationUrl('reservations'),'View Reservations')
      :sub()==='catering'?((rows=>rows.length?list(rows.map(item=>[item.id+' · '+item.title,item.status,'cloche'])):empty('No catering or event requests from this guest yet.'))(window.PalaceEvents?window.PalaceEvents.all().filter(item=>item.guest.name===row.name||(row.email&&item.guest.email===row.email)):[]))+link(locationUrl('banquets'),'Events & Catering')
      :sub()==='notes'?history(row)+form('customer-note',field('note','Internal Note','','textarea',{required:true}),submit('Add Note'),row.id)
      :sub()==='loyalty'?list([['Points Balance',balance(row),'coin'],['Tier',memberTier(row),'star']])+link(locationUrl('loyalty','members'),'Manage Loyalty')
      :`<div class="suite-split equal">${panel('Customer Preferences',list([['Favorite Cuisine',row.cuisine||'—','food'],['Spice Level',row.spice||'—','heat'],['Dietary',row.diet||'—','cloche'],['Favorites',row.favorites||'—','star']]),action('customer-edit','Edit Preferences'))}
       ${panel('Loyalty & Rewards',list([['Membership',memberTier(row),'star'],['Points Balance',balance(row),'coin'],['Total Orders',row.orders,'bag'],['Total Spend',amount(row.spend),'card']]))}
       ${panel('Communication & Consent',form('consent',['Email','SMS','WhatsApp'].map(name=>checkbox('consent',name,row.consent.includes(name),name)).join(''),submit('Save Consent'),row.id)+`<small>${row.consent.length?'Demo opt-in recorded '+esc(row.consentDate):'No marketing consent recorded.'}</small>`)}
       ${panel('Quick Actions',`<div class="os-quick-stack">${link(locationUrl('offers'),'Create Offer for Customer')}${link(locationUrl('loyalty','adjustments'),'Adjust Loyalty Points')}${action('customer-message','Draft Message')}${action('customer-inactive',row.segment==='Inactive'?'Reactivate':'Mark Inactive')}</div>`)}
       ${panel('Privacy Requests',`<p class="adm-muted">When a guest asks for a copy of their data, or to be deleted, log it here. Receipts stay for tax records.</p><div class="os-quick-stack">${link(locationUrl('privacy')+'&request=export&guest='+encodeURIComponent(row.name),'Export Guest Data')}${link(locationUrl('privacy')+'&request=delete&guest='+encodeURIComponent(row.name),'Delete Guest Data')}</div>`)}</div>
       ${panel('Customer Tags / Segments',`<div class="suite-actions">${row.tags.map(name=>action('tag-remove',name+' ×','',{'data-value':name})).join('')}${action('tag-add','+ Add Tag')}</div>`)}`),action('customer-edit','Edit')):'';
    return page('Guests','Manage customer profiles, order history, preferences and loyalty by location.','people',
      action('customer-new','+ Add Customer','os-primary')+action('customer-import','Import Customers')+action('segments','Manage Segments')+action('merge','Merge Duplicates'),
      metrics([['Total Customers',rows.length,'people','purple'],['New Customers',rows.filter(row=>row.segment==='New').length,'plus','blue'],['Returning Customers',repeat,'clock','purple'],
        ['VIP Members',rows.filter(row=>row.segment==='VIP').length,'star','gold'],['Avg. Customer Spend',amount(rows.length?sum(rows,row=>row.spend)/rows.length:0),'coin','orange'],
        ['Repeat Order Rate',rows.length?Math.round(repeat/rows.length*100)+'%':'—','report','purple']])+
      tabs([['all','All Customers ('+rows.length+')'],...people.segments.map(name=>[name,name])],group)+split(panel('Customers',filters('Search by name, phone, email or customer ID…',
        [['segment','All Segments',people.segments],['consent','Consent: All',[['yes','Opted in'],['no','No opt-in']]]])+
        table(['Customer','Contact','Segment','Last Visit','Orders','Spend','Loyalty'],filtered.map(item=>({id:item.id,cells:[avatar(item.name)+open(item.id,item.name)+'<small>'+esc(item.id)+'</small>',esc(item.phone||'')+'<small>'+esc(item.email||'')+'</small>',
          badge(item.segment),esc(item.visit||'—'),esc(item.orders),amount(item.spend),pill(memberTier(item),'gold')]})),{limit:8})),detail));
  }
  function customerAct(cmd,value){
    const row=customer(),state=peopleData();
    if(cmd==='customer-new'||cmd==='customer-edit'){
      const item=cmd==='customer-edit'&&row?row:{};
      modal('Customer Profile',form('customer',field('name','Customer Name',item.name,'text',{required:true})+field('email','Email',item.email,'email')+field('phone','Phone',item.phone,'tel')+
        field('segment','Segment',item.segment||'New',state.segments)+field('cuisine','Favorite Cuisine',item.cuisine)+field('spice','Spice Level',item.spice,['','Mild','Medium','Hot'])+
        field('diet','Dietary Preferences',item.diet)+field('favorites','Favorites',item.favorites),submit('Save Profile'),item.id));
    }
    if(cmd==='customer-import')modal('Import Customers',form('customer-import',field('rows','Paste name | email | phone, one profile per line','','textarea',{required:true}),submit('Import Demo Profiles')));
    if(cmd==='segments')modal('Manage Segments',list(state.segments.map(name=>[name,state.records.filter(row=>row.segment===name).length,'people']))+form('segment',field('name','New Segment','','text',{required:true}),submit('Add Segment')));
    if(cmd==='merge'){
      const pair=state.records.find(row=>row.email&&state.records.some(item=>item.id!==row.id&&item.email.toLowerCase()===row.email.toLowerCase()));
      modal('Merge Duplicates',pair?form('merge',field('email','Matching Email',pair.email,'email',{required:true}),submit('Merge Matching Profiles')):empty('No duplicate email addresses in this location.'));
    }
    if(cmd==='customer-message'&&row)modal('Draft Customer Message',form('customer-message',field('message','Message',row.message||'','textarea',{required:true}),submit('Save Message Draft'),row.id));
    if(cmd==='customer-inactive'&&row){row.segment=row.segment==='Inactive'?'Returning':'Inactive';log(row,'Profile marked '+row.segment);save('Customer status updated.');}
    if(cmd==='tag-add'&&row)modal('Add Customer Tag',form('tag',field('tag','Tag','','text',{required:true}),submit('Add Tag'),row.id));
    if(cmd==='tag-remove'&&row){row.tags=row.tags.filter(name=>name!==value);save('Customer tag removed.');}
  }
  function customerSubmit(name,data,mode,element){
    const values=Object.fromEntries(data),state=peopleData();
    let row=state.records.find(row=>row.id===element.dataset.id);
    if(name==='customer'){
      if(!row){row={id:uid('CUST'),since:day(),orders:0,spend:0,consent:[],tags:[],visit:''};state.records.unshift(row);}
      Object.assign(row,values);log(row,'Profile updated');ui().selected=row.id;
    }else if(name==='customer-import'){
      const entries=values.rows.split(/\r?\n/).map(line=>line.split('|').map(part=>part.trim())).filter(([name,email])=>name&&(!email||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)));
      if(!entries.length){S.env().error('Enter at least one valid profile.');return;}
      entries.forEach(([name,email='',phone=''])=>{if(!email||!state.records.some(row=>row.email.toLowerCase()===email.toLowerCase()))state.records.push({id:uid('CUST'),name,email,phone,segment:'New',since:day(),orders:0,spend:0,consent:[],tags:[]});});
    }else if(name==='segment'){
      if(values.name.trim()&&!state.segments.includes(values.name.trim()))state.segments.push(values.name.trim());
    }else if(name==='merge'){
      const matches=state.records.filter(item=>item.email&&item.email.toLowerCase()===values.email.toLowerCase());
      if(matches.length<2){S.env().error('No matching duplicate profiles remain.');return;}
      const [keep,...remove]=matches;
      if(remove.some(item=>loyaltyData().ledger.some(entry=>entry.member===item.id)||loyaltyData().requests.some(entry=>entry.member===item.id&&entry.status==='Pending'))){S.env().error('Resolve loyalty balances and requests before merging these profiles.');return;}
      keep.tags=[...new Set(matches.flatMap(item=>item.tags))];keep.consent=keep.consent.filter(channel=>matches.every(item=>item.consent.includes(channel)));
      keep.orders=sum(matches,item=>item.orders);keep.spend=sum(matches,item=>item.spend);
      state.records=state.records.filter(item=>!remove.includes(item));log(keep,'Merged '+remove.length+' demo profiles');ui().selected=keep.id;
    }else if(row){
      if(name==='consent'){row.consent=data.getAll('consent');row.consentDate=day();log(row,'Demo communication consent saved');}
      if(name==='tag'&&values.tag.trim()&&!row.tags.includes(values.tag.trim()))row.tags.push(values.tag.trim());
      if(name==='customer-note')log(row,values.note);
      if(name==='customer-message'){row.message=values.message;log(row,'Message draft saved');}
    }
    close();save('Customer workspace updated.');
  }
  S.register('customers',{title:'Guests',render:customers,act:customerAct,submit:customerSubmit});

  const loyaltyData=()=>store('loyalty',()=>({active:true,earn:10,redeem:100,min:500,expiry:12,notify:7,autoExpiry:true,branches:[S.env().branchId()],
    rewards:[['Free Garlic Naan',500,'sample-garlic-naan'],['Free Dessert (Gulab Jamun)',750,'dishes-wine'],['$10 Off Next Order',1000,'sample-butter-chicken']].map(([name,points,photo],i)=>({id:'reward-'+i,name,points,photo,status:'Active'})),
    tiers:[['Gold',5000,'Premium rewards'],['Silver',1000,'Exclusive offers'],['Member',0,'Earn points on orders']].map(([name,threshold,benefit])=>({id:name,name,threshold,benefit})),
    ledger:peopleData().records.map((person,i)=>({id:'loyalty-start-'+i,member:person.id,points:[5480,1620,5050,350,910,7600,1360,240][i]??0,reason:'Opening demo balance',date:day(-i)})),
    requests:peopleData().records.slice(4,6).map((person,i)=>({id:'ADJ-'+(1002-i),member:person.id,points:i?-100:250,reason:i?'Order cancellation correction':'Missing points review',date:day(),status:'Pending'}))}));
  const balance=record=>sum(loyaltyData().ledger.filter(item=>item.member===record.id),item=>item.points);
  const memberName=id=>peopleData().records.find(record=>record.id===id)?.name||'Former member';
  function loyalty(){
    const data=loyaltyData(),members=peopleData().records,group=tab(),pending=data.requests.filter(row=>row.status==='Pending');
    const standings=panel('Membership Tiers',`<ul class="suite-list suite-tiers">${[...data.tiers].sort((a,b)=>b.threshold-a.threshold).map(row=>`<li>${icon('star')}<span><strong>${esc(row.name)}</strong><small>${esc(row.benefit)}</small></span><b>${esc(row.threshold)}+ pts</b>${action('tier-edit','Edit','',{'data-value':row.id})}</li>`).join('')}</ul>`,action('tier-add','Add Tier'));
    const rewards=panel('Reward Catalog ('+data.rewards.filter(row=>row.status==='Active').length+' Active)',`<ul class="suite-list suite-rewards">${data.rewards.map(row=>`<li>${image(row.photo)}<span><strong>${esc(row.name)}</strong><small>Redeem ${esc(row.points)} points</small></span>${badge(row.status)}${action('reward-edit','Edit','',{'data-value':row.id})}</li>`).join('')}</ul>`);
    const ledger=panel('Recent Loyalty Activity',table(['Date','Member','Activity','Points'],data.ledger.slice().reverse().map(row=>({id:row.id,cells:[esc(row.date),esc(memberName(row.member)),esc(row.reason),pill((row.points>0?'+':'')+row.points,row.points>=0?'green':'red')]})),{limit:5}),action('ledger','View Full History'));
    const adjust=panel('Manual Point Adjustment Requests ('+pending.length+')',table(['Request #','Member','Points','Reason','Requested On','Actions'],(group==='adjustments'?data.requests:pending).map(row=>({id:row.id,cells:[esc(row.id),esc(memberName(row.member)),pill(row.points,row.points>0?'green':'red'),esc(row.reason),esc(row.date),
      row.status==='Pending'?action('adjust-approve','Approve','',{'data-value':row.id})+action('adjust-reject','Reject','',{'data-value':row.id}):badge(row.status)]})),{paginate:false}));
    const rules=panel('Points Earning & Redemption Rules',list([['Earn Points',data.earn+' per $1 spent','coin'],['Redeem Points',data.redeem+' points = $1 preview value','card'],['Minimum Redemption',data.min+' points','tag']]));
    const program=panel('Program Status',`<div class="suite-actions"><button class="os-switch" role="switch" type="button" aria-label="Demo loyalty program active" aria-checked="${data.active}" data-suite-action="toggle"><i></i></button>${badge(data.active?'Active':'Paused')}</div>`+list([['Brand Scope','Royal India Palace','building'],['Applicable Branch',S.env().branchName(),'pin']]),action('program','Edit Program'));
    const expiry=panel('Points Expiry & Policy',list([['Points Validity',data.expiry+' months','calendar'],['Expiry Notification',data.notify+' days before expiry','clock'],['Auto-Expiry',data.autoExpiry?'Enabled in demo rules':'Disabled','gear']]));
    const participation=panel('Branch Participation',list(Object.entries(S.env().branches).map(([id,name])=>[name,data.branches.includes(id)?'Participates':'Review branch configuration','pin'])));
    const alternate={palace:window.PalaceMembers?.rewardsPanel({limit:10})||'',members:panel('Loyalty Members',table(['Member','Tier','Point Balance'],members.map(row=>({id:row.id,cells:[esc(row.name),badge(memberTier(row)),esc(balance(row))]})))),rewards,tiers:standings,rules,activity:ledger,adjustments:adjust,settings:program+expiry,campaigns:panel('Loyalty Campaigns',link(locationUrl('marketing'),'Open Campaign Workspace'))};
    return page('Loyalty & Rewards','Manage customer points, tiers, benefits and review adjustments.','star',
      action('reward-add','+ Create Reward','os-primary')+action('adjust','Adjust Points')+action('export','Export')+action('program','Edit Program','os-gold'),
      metrics([['Loyalty Members',members.length,'people','purple'],['Total Points Issued',sum(data.ledger.filter(row=>row.points>0),row=>row.points),'coin','orange'],['Rewards Redeemed',data.ledger.filter(row=>row.reason.startsWith('Reward redeemed')).length,'bag','purple'],['Active Members',members.filter(row=>row.segment!=='Inactive').length,'report','green'],['Point Adjustments',data.requests.length,'tag','orange'],['Avg. Visit Frequency',members.length?(sum(members,row=>row.orders)/members.length).toFixed(1)+'×':'—','star','red']])+
      tabs([['overview','Overview'],['members','Members'],['palace','My Palace members'],['rewards','Rewards'],['rules','Earn & Redeem Rules'],['tiers','Tiers & Benefits'],['campaigns','Campaigns'],['activity','Activity & History'],['adjustments','Adjustments'],['settings','Program Settings']],group)+
      (group==='overview'?(window.PalaceMembers?.rewardsPanel({limit:3})||'')+`<div class="suite-three suite-loyalty"><div class="suite-stack">${standings}${rules}</div><div class="suite-stack">${rewards}${ledger}${adjust}</div><div class="suite-stack">${program}${expiry}${participation}</div></div>`:alternate[group]||program));
  }
  function loyaltyAct(cmd,value){
    const data=loyaltyData();
    if(cmd==='reward-add'||cmd==='reward-edit'){
      const row=data.rewards.find(item=>item.id===value)||{};
      modal('Reward Details',form('reward',field('name','Reward Name',row.name,'text',{required:true})+field('points','Required Points',row.points,'number',{required:true,min:1})+
        field('photo','Reward Image',row.photo||'sample-garlic-naan',[['sample-garlic-naan','Garlic Naan'],['sample-butter-chicken','Butter Chicken'],['dishes-wine','Palace Spread']])+
        field('status','Status',row.status||'Active',['Active','Inactive']),submit('Save Reward'),row.id));
    }
    if(cmd==='tier-add'||cmd==='tier-edit'){
      const row=data.tiers.find(item=>item.id===value)||{};
      modal('Membership Tier',form('tier',field('name','Name',row.name,'text',{required:true})+field('threshold','Points Threshold',row.threshold,'number',{required:true,min:0})+field('benefit','Member Benefits',row.benefit),submit('Save Tier'),row.id));
    }
    if(cmd==='program')modal('Edit Program',form('program',field('earn','Points per $1',data.earn,'number',{min:1,required:true})+field('redeem','Points for $1 Redemption',data.redeem,'number',{min:1,required:true})+
      field('min','Minimum Redemption',data.min,'number',{min:1,required:true})+field('expiry','Validity (Months)',data.expiry,'number',{min:1,required:true})+field('notify','Expiry Notice (Days)',data.notify,'number',{min:0,required:true})+
      checkbox('autoExpiry','Enable demo auto-expiry policy',data.autoExpiry)+Object.entries(S.env().branches).map(([id,label])=>checkbox('branches',label,data.branches.includes(id),id)).join(''),submit('Save Program')));
    if(cmd==='toggle'){data.active=!data.active;save('Demo loyalty program updated.');}
    if(cmd==='adjust')modal('Request Point Adjustment',form('adjust',field('member','Member','',peopleData().records.map(row=>[row.id,row.name]),{required:true})+
      field('points','Points (positive or negative)','','number',{required:true,min:-100000,max:100000})+field('reason','Reason','','textarea',{required:true}),submit('Request Adjustment')));
    if(cmd==='adjust-approve'||cmd==='adjust-reject'){
      const request=data.requests.find(row=>row.id===value);
      if(!request||request.status!=='Pending')return;
      modal(cmd==='adjust-approve'?'Approve Point Adjustment':'Reject Point Adjustment',
        list([['Member',memberName(request.member),'people'],['Point Change',request.points,'coin'],['Reason',request.reason,'tag']])+
        form('adjust-decision', '',submit('Confirm',cmd==='adjust-approve'?'Approved':'Rejected'),request.id));
    }
    if(cmd==='ledger'){ui().tab='activity';S.env().refresh();}
    if(cmd==='export')csv('demo-loyalty-activity',['Date','Member','Reason','Points'],data.ledger.map(row=>[row.date,memberName(row.member),row.reason,row.points]));
  }
  function loyaltySubmit(name,fields,mode,element){
    const values=Object.fromEntries(fields),data=loyaltyData(),id=element.dataset.id;
    if(name==='reward'||name==='tier'){
      const shelf=name==='reward'?data.rewards:data.tiers;
      const record=shelf.find(row=>row.id===id);
      if(record)Object.assign(record,values);else shelf.push({...values,id:uid(name)});
    }
    if(name==='program')Object.assign(data,values,{branches:fields.getAll('branches'),autoExpiry:fields.has('autoExpiry')});
    if(name==='adjust'){
      if(!Number.isSafeInteger(Number(values.points))||!Number(values.points)||!peopleData().records.some(row=>row.id===values.member)){S.env().error('Choose a member and a nonzero whole point amount.');return;}
      data.requests.unshift({...values,id:uid('ADJ'),points:Number(values.points),date:day(),status:'Pending'});
    }
    if(name==='adjust-decision'){
      const row=data.requests.find(row=>row.id===id&&row.status==='Pending');
      if(!row)return;
      const member=peopleData().records.find(person=>person.id===row.member);
      if(mode==='Approved'&&(!member||balance(member)+Number(row.points)<0)){S.env().error('This adjustment would leave an invalid point balance.');return;}
      row.status=mode;
      if(mode==='Approved')data.ledger.push({id:row.id,member:row.member,points:row.points,reason:row.reason,date:day()});
    }
    close();save('Loyalty workspace updated.');
  }
  S.register('loyalty',{title:'Loyalty & Rewards',render:loyalty,act:loyaltyAct,submit:loyaltySubmit});

  const giftData=()=>store('gifts',()=>({cards:[['GC-8F3D','Amit Sharma',100,60,180],['GC-4K9M','Priya Mehta',50,0,100],['GC-2P7H','Karan Singh',200,125,220],['GC-9N6Z','Neha Kapoor',75,75,77],['GC-5D8Q','Daniel Ortiz',100,0,-5]].map(([id,name,value,balance,expiry])=>({id,name,value,balance,expiry:day(expiry)})),
    plans:[['Weekly Lunch Plan',89,5,'Weekly','Veg / Non-Veg',12],['Monthly Family Plan',299,20,'Monthly','Veg / Non-Veg',8],['Corporate Meal Plan',499,40,'Monthly','Custom',6],['Student Value Plan',149,10,'Monthly','Veg / Non-Veg',5],['Healthy Meal Plan',199,15,'Monthly','Veg / Vegan',4]].map(([name,price,meals,cycle,diet,subscribers],i)=>({id:'plan-'+i,name,price,meals,cycle,diet,subscribers,status:i===3?'Paused':'Active',renewal:i!==3,next:day(7+i),rules:'One meal per day; validate diet and availability with the restaurant.'})),
    activity:[{name:'Plan Updated',date:day(),detail:'Weekly Lunch Plan',actor:'Demo owner'},{name:'Card Redeemed',date:day(-1),detail:'Sample gift card balance updated',actor:'Demo cashier'}],expiryMonths:12}));
  const cardStatus=row=>row.expiry<day()?'Expired':Number(row.balance)===0?'Redeemed':'Active';
  function gifts(){
    const state=giftData(),group=tab(),plan=choose(state.plans),cards=state.cards.filter(row=>matches(row.id,row.name)&&(!ui().status||cardStatus(row)===ui().status));
    const cardTable=panel('Gift Cards ('+cards.length+')',filters('Search by card code, customer or phone…',[['status','All Status',['Active','Redeemed','Expired']]])+
      table(['Gift Card Code','Customer','Issued Value','Balance','Expiry','Status'],cards.map(row=>({id:row.id,cells:[action('card-view',row.id.slice(0,8)+'****','suite-row-link',{'data-value':row.id}),esc(row.name),amount(row.value),amount(row.balance),esc(row.expiry),badge(cardStatus(row))]}))));
    const planTable=panel('Meal Plans (Subscription Programs)',table(['Plan Name','Price','Meals / Cycle','Dietary Options','Subscribers','Status'],state.plans.map(row=>({id:row.id,cells:[open(row.id,row.name),amount(row.price),esc(row.meals+' / '+row.cycle),esc(row.diet),esc(row.subscribers),badge(row.status)]})),{paginate:false}),action('plan-new','+ Create Meal Plan'));
    const activity=panel('Recent Activity (Audit History)',table(['Date','Activity','By','Details'],state.activity.map((row,i)=>({id:'activity-'+i,cells:[esc(row.date),esc(row.name),esc(row.actor),esc(row.detail)]})),{limit:5}));
    const detail=plan?titleDetail('Meal Plan Details – '+plan.name,`<div class="suite-profile">${image('sample-butter-chicken')}<div><h3>${esc(plan.name)}</h3><p>${esc(plan.meals+' meals per '+plan.cycle.toLowerCase())} · ${amount(plan.price)}</p><small>${esc(plan.diet)} · ${esc(S.env().branchName())}</small></div></div>
      <div class="suite-split equal">${panel('Subscription & Billing',list([['Active Subscribers',plan.subscribers,'people'],['Next Billing Date',plan.next,'calendar'],['Billing Cycle',plan.cycle,'clock'],['Auto-Renewal',plan.renewal?'On':'Off','gear']]))}
      ${panel('Redemption Rules',`<p>${esc(plan.rules)}</p>`+list([['Redemption Scope',S.env().branchName(),'pin'],['Payment Mode','Demo only','card']]))}</div>`+
      `<div class="suite-actions">${action('plan-edit','Edit Plan')}${action('plan-toggle',plan.status==='Paused'?'Resume Plan':'Pause Plan','os-primary')}${action('plan-cancel','Cancel Plan')}${action('plan-renew','Renew Demo')}${action('plan-message','Draft Notification')}</div>`,badge(plan.status)):'';
    return page('Gift Cards & Meal Plans','Create, manage and review gift cards and subscription dining plans.','bag',
      action('issue','+ Issue Gift Card','os-primary')+action('plan-new','+ Create Meal Plan')+action('export','Export')+action('settings','Settings','os-gold'),
      tabs([['overview','Overview'],['cards','Gift Cards'],['palace','In My Palace'],['plans','Meal Plans'],['activity','Transactions'],['settings','Settings']],group)+metrics([
        ['Gift Cards Issued',state.cards.length,'bag','purple'],['Gift Cards Redeemed',state.cards.filter(row=>cardStatus(row)==='Redeemed').length,'card','orange'],
        ['Outstanding Liability',amount(sum(state.cards.filter(row=>cardStatus(row)==='Active'),row=>row.balance)),'coin','gold'],
        ['Active Plan Subscribers',sum(state.plans.filter(row=>row.status==='Active'),row=>row.subscribers),'calendar','blue'],['Renewals This Month',state.activity.filter(row=>row.name==='Plan Renewed'&&row.date.slice(0,7)===day().slice(0,7)).length,'clock','purple']])+
      (group==='palace'?(window.PalaceMembers?.cardsPanel({limit:10})||''):group==='cards'?cardTable+(window.PalaceMembers?.cardsPanel({limit:4})||''):group==='plans'?split(planTable,detail):group==='activity'?activity:group==='settings'?panel('Gift Card & Meal Plan Settings',form('gift-settings',field('months','Default Expiry (Months)',state.expiryMonths,'number',{required:true,min:1,max:60}),submit('Save Settings'))):split(cardTable+planTable,detail+activity)));
  }
  const giftEvent=(state,name,detail)=>state.activity.unshift({name,detail,date:day(),actor:'Demo owner'});
  function giftAct(cmd,value){
    const state=giftData(),plan=state.plans.find(row=>row.id===ui().selected);
    if(cmd==='issue')modal('Issue Demo Gift Card',form('issue',field('name','Customer','','text',{required:true})+field('value','Issued Value (USD)','','number',{required:true,min:1,max:5000,step:'.01'})+field('expiry','Expiry',day(Number(state.expiryMonths)*30),'date',{required:true}),submit('Issue Demo Gift Card')));
    if(cmd==='card-view'){
      const row=state.cards.find(row=>row.id===value);
      if(row)modal('Gift Card Details',list([['Card',row.id.slice(0,8)+'****','card'],['Customer',row.name,'people'],['Balance',amount(row.balance),'coin'],['Status',cardStatus(row),'tag']])+
        (cardStatus(row)==='Active'?form('card-redeem',field('amount','Redeem Amount (USD)','','number',{required:true,min:.01,max:row.balance,step:'.01'}),submit('Redeem Demo Balance'),row.id):''));
    }
    if(cmd==='plan-new'||cmd==='plan-edit'){
      const row=cmd==='plan-edit'&&plan?plan:{};
      modal('Meal Plan Details',form('meal-plan',field('name','Plan Name',row.name,'text',{required:true})+field('price','Price (USD)',row.price,'number',{required:true,min:0,step:'.01'})+field('meals','Meals per Cycle',row.meals||5,'number',{required:true,min:1})+
        field('cycle','Billing Cycle',row.cycle||'Weekly',['Weekly','Monthly'])+field('diet','Dietary Options',row.diet)+field('next','Next Billing Date',row.next||day(7),'date')+field('rules','Redemption Rules',row.rules,'textarea')+
        checkbox('renewal','Auto-Renewal',row.renewal!==false),submit('Save Meal Plan'),row.id));
    }
    if(cmd==='plan-toggle'&&plan&&plan.status!=='Cancelled'){plan.status=plan.status==='Paused'?'Active':'Paused';giftEvent(state,'Plan '+plan.status,plan.name);save('Demo meal plan status updated.');}
    if(cmd==='plan-cancel'&&plan)modal('Cancel Demo Plan',form('meal-cancel','<p>Cancel this local review plan.</p>',submit('Confirm Cancellation'),plan.id));
    if(cmd==='plan-renew'&&plan&&plan.status==='Active')modal('Renew Demo Plan',form('meal-renew','<p>Record a simulated renewal without billing.</p>',submit('Confirm Demo Renewal'),plan.id));
    if(cmd==='plan-message'&&plan)modal('Draft Plan Notification',form('meal-message',field('note','Message Draft',plan.message||'','textarea',{required:true}),submit('Save Message Draft'),plan.id));
    if(cmd==='settings'){ui().tab='settings';S.env().refresh();}
    if(cmd==='export')csv('demo-gift-cards',['Code','Customer','Issued Value','Balance','Expiry','Status'],state.cards.map(row=>[row.id.slice(0,8)+'****',row.name,row.value,row.balance,row.expiry,cardStatus(row)]));
  }
  function giftSubmit(name,data,mode,element){
    const values=Object.fromEntries(data),state=giftData(),id=element.dataset.id,plan=state.plans.find(row=>row.id===id);
    if(name==='issue'){
      if(values.expiry<day()||!Number(values.value)){S.env().error('Enter a positive amount and a valid expiry date.');return;}
      state.cards.unshift({...values,id:uid('GC'),balance:Number(values.value)});giftEvent(state,'Demo Card Issued',values.name);
    }
    if(name==='card-redeem'){
      const row=state.cards.find(row=>row.id===id), cents=Math.round(Number(values.amount)*100);
      if(!row||cardStatus(row)!=='Active'||!(cents>0&&cents<=Math.round(Number(row.balance)*100))){S.env().error('The redemption must be within the active card balance.');return;}
      row.balance=(Math.round(Number(row.balance)*100)-cents)/100;giftEvent(state,'Demo Card Redeemed',row.name+' · '+amount(values.amount));
    }
    if(name==='meal-plan'){
      const row=plan||{id:uid('plan'),subscribers:0,status:'Active'};
      if(!plan)state.plans.unshift(row);
      Object.assign(row,values,{renewal:data.has('renewal')});ui().selected=row.id;giftEvent(state,'Plan Updated',row.name);
    }
    if(name==='meal-cancel'&&plan){plan.status='Cancelled';plan.renewal=false;giftEvent(state,'Plan Cancelled',plan.name);}
    if(name==='meal-renew'&&plan?.status==='Active'){plan.next=day(plan.cycle==='Weekly'?7:30);giftEvent(state,'Plan Renewed',plan.name);}
    if(name==='meal-message'&&plan){plan.message=values.note;giftEvent(state,'Plan Notification Draft',plan.name);}
    if(name==='gift-settings')state.expiryMonths=Number(values.months);
    close();save('Gift cards and meal plans updated in this demo.');
  }
  S.register('gifts',{title:'Gift Cards & Meal Plans',render:gifts,act:giftAct,submit:giftSubmit});
  window.OwnerService={customers:peopleData,events:()=>({records:window.PalaceEvents?.all()||[]}),loyalty:loyaltyData,gifts:giftData,memberTier,balance};
})();
