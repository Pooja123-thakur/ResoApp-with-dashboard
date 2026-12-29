(() => {
  const S=window.OwnerSuite;
  const {esc,icon,day,uid,sum,amount,field,checkbox,form,action,submit,link,pill,panel,page,tabs,metrics,list,image,avatar,empty,filters,matches,table,open,choose,tab,sub,ui,store,save,log,history,modal,close,csv,calendar,locationUrl}=S;
  const split=(left,right,style='')=>`<div class="suite-split ${style}"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const badge=status=>pill(status,['Active','Responded','Resolved','Published','Sent','Approved'].includes(status)?'green':['Draft','Pending','Paused','Follow-up','In Review'].includes(status)?'gold':['High','Critical','Open','Failed','Expired','Inactive'].includes(status)?'red':'purple');
  const detail=(name,body,tools='')=>panel(name,body,tools+action('close-detail','×','',{'aria-label':'Close details'}),'suite-detail');
  const shades=['purple','blue','green','gold','orange','red','purple'];
  const kpis=(values)=>metrics(values.map(([name,value,icon],i)=>[name,value,icon,shades[i%shades.length]]));
  const samplePhoto='sample-butter-chicken';
  // Ratings guests leave on the tracking page after collection or delivery arrive here as 'Online order' reviews.
  const withOrders=data=>{
    const rated=globalThis.PalaceGuestUpdates?.ratings?.()||[];
    rated.forEach(r=>{
      if(data.reviews.some(row=>row.orderId===r.id))return;
      const text=[r.note,(r.tags||[]).join(', ')].filter(Boolean).join(' — ')||'Rated the order '+r.stars+' of 5.';
      data.reviews.unshift({id:'RV-'+r.id,orderId:r.id,name:r.name||'Online guest',rating:Math.max(1,Math.min(5,Number(r.stars)||0)),text,source:'Online order',status:r.stars<=3?'Needs Action':'Pending',date:day(),response:''});
    });
    return data;
  };
  const reviewData=()=>withOrders(feedbackData());
  const feedbackData=()=>store('feedback',()=>({
    reviews:(S.env().branchId()==='richmond'?[
      ['Amit Sharma',5,'Amazing food and great service. The butter chicken and garlic naan were delicious.','Google','Responded'],
      ['Priya Mehta',5,'Our family loved the buffet and the warm welcome.','Google','Pending'],
      ['Karan Gupta',4,'Good food, but we waited a bit longer than expected.','Google','Pending'],
      ['Neha Kapoor',5,'Authentic Indian flavors and a lovely dining room.','Website','Responded'],
      ['Daniel Ortiz',3,'Food was good, but a portion was missing.','Google','Needs Action']
    ]:[['Robin Chen',4,'Friendly service and easy pickup.','Website','Pending']]).map(([name,rating,text,source,status],i)=>({id:'RV-'+(200+i),name,rating,text,source,status,date:day(-i),response:status==='Responded'?'Thank you for dining with us. We look forward to welcoming you back.':''})),
    cases:(S.env().branchId()==='richmond'?[
      ['Ravi Verma','Order was incomplete (missing item)','High','Meera Desai','Open'],
      ['Sonia Patel','Food was cold on delivery','Medium','Arjun Rao','In Progress'],
      ['Michael Lee','Refund question for cancelled order','High','Meera Desai','Open'],
      ['Aisha Khan','Billing discrepancy','Medium','Arjun Rao','In Progress'],
      ['Rohit Singh','Guest requested allergen clarification','Critical','Meera Desai','Open']
    ]:[]).map(([name,issue,severity,owner,status],i)=>({id:'CMP-'+(1048-i),name,issue,severity,owner,status,date:day(-i),due:day(i+1)})),
    templates:['Thank you for dining with us. We hope to welcome you back soon.','Thank you for the feedback. Please contact the restaurant so we can look into your experience.']}));
  const sources=['Google','Website','Online order','Tripadvisor','Yelp','Internal'];
  function reviews(){
    const data=reviewData(),group=tab(),records=data.reviews.filter(row=>matches(row.name,row.text,row.id)&&(!ui().source||row.source===ui().source)&&(!ui().status||row.status===ui().status));
    const selected=choose(records),cases=data.cases.filter(row=>matches(row.name,row.issue,row.id)&&(!ui().severity||row.severity===ui().severity)&&(!ui().caseStatus||row.status===ui().caseStatus));
    const incident=cases.find(row=>row.id===ui().case);
    const showCase=incident?panel('Case Details – '+incident.id,
      list([['Customer',incident.name,'people'],['Issue',incident.issue,'warning'],['Severity',incident.severity,'tag'],['Assigned To',incident.owner,'people'],['Target Date',incident.due||'—','clock']])+
      tabs([['history','Activity & Audit History'],['notes','Internal Notes'],['communication','Customer Communication']],ui().caseTab||'history','case-tab')+
      (ui().caseTab==='notes'?form('case-note',field('note','Internal Note','','textarea',{required:true}),submit('Save Note'),incident.id):ui().caseTab==='communication'?form('case-message',field('message','Message Draft',incident.message||'','textarea',{required:true}),submit('Save Draft'),incident.id):history(incident))+
      action('case-edit','Update Case')+action('case-select','×','',{'data-value':'','aria-label':'Close details'}),badge(incident.status)):'';
    const caseTable=panel('Complaints & Cases ('+cases.length+')',filters('Search by case ID, customer or issue…',[['severity','All Severity',['Low','Medium','High','Critical']],['caseStatus','All Cases',['Open','In Progress','Resolved']]])+
      table(['Case ID','Customer','Issue / Complaint','Severity','Assigned To','SLA','Status'],cases.map(row=>({id:row.id,cells:[action('case-select',row.id,'suite-row-link',{'data-value':row.id}),esc(row.name),esc(row.issue),badge(row.severity),esc(row.owner),esc(row.due||'—'),badge(row.status)]})),{limit:5}),action('case-new','+ Create Case','os-primary'));
    const integrations=panel('Integrations Status',list(sources.filter(source=>!['Internal','Online order'].includes(source)).map(source=>[source+' Reviews','Disconnected','link']))+'<p class="os-subtle">Sources on sample reviews are labels for design review.</p>');
    const inbox=panel('Reviews Inbox ('+records.length+')',filters('Search reviews by customer, keyword…',[['source','All Sources',sources],['status','All Status',['Responded','Pending','Needs Action','Resolved']]])+
      table(['Customer','Rating','Review (Preview)','Source','Date','Status'],records.map(row=>({id:row.id,cells:[avatar(row.name)+open(row.id,row.name),`<span class="suite-stars" aria-label="${row.rating} out of 5">${'★'.repeat(row.rating)}${'☆'.repeat(5-row.rating)}</span>`,esc(row.text.slice(0,65)),esc(row.source),esc(row.date),badge(row.status)]})),{limit:5}));
    const selectedPanel=selected?detail('Review Details – '+selected.name,
      `<div class="suite-profile">${avatar(selected.name)}<div><strong>${esc(selected.name)}</strong><p class="suite-stars">${'★'.repeat(selected.rating)}</p><small>${esc(selected.source+' · '+selected.date+' · '+S.env().branchName())}</small></div></div><blockquote>${esc(selected.text)}</blockquote>`+
      form('response',field('response','Your Response',selected.response,'textarea',{maxlength:250})+
        field('template','Use Template','',[['','Select a response template'],...data.templates.map((text,i)=>[i,text])],{'data-response-template':true}),
        submit('Save Draft')+submit('Approve Demo Response','approve','os-success')+action('resolve-review','Mark as Resolved'),selected.id),badge(selected.status)):'';
    const avg=data.reviews.length?(sum(data.reviews,row=>row.rating)/data.reviews.length).toFixed(1)+' / 5':'—';
    return page('Reviews & Complaints','Monitor reviews, manage complaints and prepare responses.','star',
      action('review-new','+ Add Review (Internal)','os-primary')+action('export','Export')+action('review-settings','Settings'),
      tabs([['overview','Overview','menu'],['inbox','Reviews Inbox','people'],['cases','Complaints & Cases','warning'],['templates','Response Templates','box'],['insights','Insights & Reports','report'],['integrations','Integrations','link']],group)+
      kpis([['Overall Rating',avg,'star'],['Total Reviews',data.reviews.length,'people'],['Positive',data.reviews.filter(row=>row.rating>=4).length,'plus'],
        ['Neutral',data.reviews.filter(row=>row.rating===3).length,'clock'],['Negative',data.reviews.filter(row=>row.rating<3).length,'warning'],['Open Complaints',data.cases.filter(row=>row.status!=='Resolved').length,'tag'],['Resolved',data.cases.filter(row=>row.status==='Resolved').length,'cloche']])+
      (group==='templates'?panel('Response Templates',list(data.templates.map((text,i)=>['Template '+(i+1),text,'box']))+form('template',field('text','New Template','','textarea',{required:true}),submit('Add Template')))
        :group==='integrations'?integrations:group==='cases'?split(caseTable,showCase+integrations):group==='insights'?panel('Review Insights',list([['Average rating',avg,'star'],['Feedback recorded',data.reviews.length,'people']]))
        :split(inbox,selectedPanel)+(group==='overview'? `<div class="suite-split suite-complaints">${caseTable}<div class="suite-split equal">${showCase}${integrations}</div></div>`:'')));
  }
  function reviewAct(cmd,value){
    const data=reviewData(),row=data.reviews.find(row=>row.id===ui().selected),incident=data.cases.find(row=>row.id===ui().case)||data.cases[0];
    if(cmd==='review-new')modal('Add Internal Review',form('review',field('name','Customer','','text',{required:true})+field('rating','Rating',5,[1,2,3,4,5])+field('text','Review','','textarea',{required:true,maxlength:800}),submit('Save Internal Review')));
    if(cmd==='case-select'){ui().case=value;S.env().refresh();}
    if(cmd==='case-tab'){ui().caseTab=value;S.env().refresh();}
    if(cmd==='case-new'||cmd==='case-edit'){
      const item=cmd==='case-edit'&&incident?incident:{};
      modal('Complaint Case',form('case',field('name','Customer',item.name,'text',{required:true})+field('issue','Issue',item.issue,'textarea',{required:true})+
        field('severity','Severity',item.severity||'Medium',['Low','Medium','High','Critical'])+field('owner','Assigned To',item.owner||'Meera Desai')+
        field('status','Status',item.status||'Open',['Open','In Progress','Resolved'])+field('due','Target Date',item.due||day(1),'date'),submit('Save Case'),item.id));
    }
    if(cmd==='resolve-review'&&row){row.status='Resolved';log(row,'Review resolved');save('Review marked resolved.');}
    if(cmd==='review-settings'){ui().tab='integrations';S.env().refresh();}
    if(cmd==='export')csv('demo-reviews',['Customer','Rating','Source','Status','Date'],data.reviews.map(row=>[row.name,row.rating,row.source,row.status,row.date]));
  }
  function reviewSubmit(name,data,mode,element){
    const values=Object.fromEntries(data),state=reviewData(),id=element.dataset.id;
    if(name==='review'){const row={...values,id:uid('RV'),rating:Number(values.rating),source:'Internal',status:'Pending',date:day()};state.reviews.unshift(row);ui().selected=row.id;}
    if(name==='response'){const row=state.reviews.find(row=>row.id===id);if(!row)return;if(mode==='approve'&&!values.response.trim()){S.env().error('Write a response before approving it.');return;}row.response=values.response;if(mode==='approve')row.status='Responded';log(row,mode==='approve'?'Demo response approved':'Response draft saved');}
    if(name==='template')state.templates.push(values.text);
    if(name==='case'){
      const row=state.cases.find(row=>row.id===id)||{id:uid('CMP'),date:day()};
      Object.assign(row,values);if(!id)state.cases.unshift(row);ui().case=row.id;log(row,'Case updated');
    }
    if(name==='case-note'||name==='case-message'){
      const row=state.cases.find(row=>row.id===id);if(!row)return;
      if(name==='case-message')row.message=values.message;log(row,(values.note||'Message draft: '+values.message));
    }
    close();save('Feedback workspace updated.');
  }
  S.register('reviews',{title:'Reviews & Complaints',render:reviews,act:reviewAct,submit:reviewSubmit,change:control=>{
    if(control.matches('[data-response-template]')&&control.value!=='')control.form.elements.response.value=reviewData().templates[Number(control.value)];
  }});

  const offerTypes=['Coupon','BOGO','Bundle','Discount'];
  const offerStatuses=['Active','Draft','Scheduled','Paused','Expired'];
  const channels=['Online & In-Store','Online Only','In-Store','Catering'];
  const offerData=()=>store('offers',()=>({rows:[
    ['Weekend Feast – 20% Off','Coupon','Percentage',20,'WEEKEND20','Active',126,'sample-butter-chicken'],
    ['Buy 1 Get 1 – Tandoori','BOGO','BOGO',1,'TANDOORI2','Active',76,'tandoori-chicken'],
    ['Family Meal Deal','Bundle','Fixed',15,'FAMILY','Scheduled',42,'sample-mixed-grill'],
    ['Lunch Special – 10% Off','Coupon','Percentage',10,'LUNCH10','Active',210,'dishes-wine'],
    ['First Order – 15% Off','Coupon','Percentage',15,'FIRST15','Active',105,'sample-butter-chicken'],
    ['Dessert Combo','Bundle','Fixed',9.99,'DESSERT','Expired',34,'dishes-wine'],
    ['Catering Offer','Discount','Percentage',10,'CATER10','Draft',0,'buffet'],
    ['Birthday Special','Discount','Complimentary',0,'BIRTHDAY','Active',69,'sample-garlic-naan']
  ].map(([title,type,discount,value,code,status,count,photo],i)=>({id:'offer-'+i,title,type,discount,value,code,status,count,photo,description:'Enjoy a Palace favorite with this demo promotion.',channel:channels[i%channels.length],minimum:i?0:30,maximum:i?0:50,start:day(i===2?3:-4),end:day(i===5?-1:24),cap:2500,stacking:'Not Stackable',items:'All Menu Items',audience:'All Customers'})),approval:true}));
  const benefit=row=>row.discount==='Percentage'?row.value+'% off':row.discount==='BOGO'?'Buy 1 Get 1':row.discount==='Complimentary'?'Complimentary item':amount(row.value);
  function offerFields(row){
    return field('title','Offer Name',row.title,'text',{required:true})+field('description','Description',row.description,'textarea')+
      field('type','Offer Type',row.type||'Coupon',offerTypes)+field('discount','Discount Type',row.discount||'Percentage',['Percentage','Fixed','BOGO','Complimentary'])+
      field('value','Discount Value',row.value,'number',{required:true,min:0,step:'.01'})+field('code','Coupon Code',row.code,'text',{required:true,maxlength:32})+
      field('minimum','Minimum Spend',row.minimum||0,'number',{min:0,step:'.01'})+field('maximum','Max Discount',row.maximum||0,'number',{min:0,step:'.01'})+
      field('items','Eligible Items',row.items||'All Menu Items')+field('audience','Eligible Customers',row.audience||'All Customers')+
      field('scope','Branch Scope',row.scope||'branch',[['branch',S.env().branchName()],['brand','All Branches (demo)']])+field('channel','Channel Scope',row.channel||channels[0],channels)+
      field('start','Start Date',row.start||day(),'date',{required:true})+field('end','End Date',row.end||day(30),'date',{required:true})+
      field('cap','Usage Limit',row.cap||2500,'number',{min:1,required:true})+field('stacking','Stacking Rules',row.stacking||'Not Stackable',['Not Stackable','Stack With Loyalty']);
  }
  function offers(){
    const data=offerData(),group=tab(),rows=[...data.rows,...S.env().state().drafts.filter(row=>row.kind==='offers').map((row,i)=>({...row,id:'legacy-offer-'+i,discount:'Fixed',value:0,code:'',status:'Draft',count:0,photo:samplePhoto}))];
    const filtered=rows.filter(row=>matches(row.title,row.code,row.description)&&(!ui().type||row.type===ui().type)&&(!ui().channel||row.channel===ui().channel)&&(!ui().status||row.status===ui().status)&&
      ({coupons:row.type==='Coupon',bundles:row.type==='Bundle',bogo:row.type==='BOGO',scheduled:row.status==='Scheduled'}[group]??true));
    const row=choose(filtered);
    const offerStats=panel('Offer Performance',list([['Total Redemptions',sum(rows,row=>row.count),'tag'],['Active Offers',rows.filter(row=>row.status==='Active').length,'plus'],['Performance Source','Sample reporting','report']]));
    return page('Offers & Promotions','Create, schedule and manage discounts, special offers and meal deals.','tag',
      action('offer-new','+ Create Offer','os-primary')+action('offer-bulk','Bulk Actions')+action('export','Export')+action('offer-settings','Settings'),
      tabs([['overview','Overview','menu'],['all','All Offers','tag'],['coupons','Coupons','tag'],['bundles','Meal Bundles','box'],['bogo','BOGO','bag'],['scheduled','Scheduled','calendar'],['performance','Performance','report']],group)+
      kpis([['Total Offers',rows.length,'tag'],['Total Redemptions',sum(rows,row=>row.count),'card'],['Active Offers',rows.filter(row=>row.status==='Active').length,'people'],['Scheduled Offers',rows.filter(row=>row.status==='Scheduled').length,'calendar'],['Draft Offers',rows.filter(row=>row.status==='Draft').length,'box'],['Paused Offers',rows.filter(row=>row.status==='Paused').length,'pause']])+
      (group==='performance'?offerStats:split(panel('All Offers ('+filtered.length+')',filters('Search by offer name, code or description…',[['type','All Types',offerTypes],['channel','All Channels',channels],['status','All Status',offerStatuses]])+
       table(['Offer Name','Type','Discount / Benefit','Branch','Channel','Validity','Redemptions','Status'],filtered.map(item=>({id:item.id,cells:[image(item.photo)+open(item.id,item.title),badge(item.type),esc(benefit(item)),item.scope==='brand'?'All Branches':esc(S.env().branchName()),esc(item.channel||'—'),
         esc((item.start||'—')+' → '+(item.end||'—')),esc(item.count),badge(item.status)]})),{limit:8}),action('offer-performance','View Analytics')),
       row?detail('Edit Offer – '+row.title,`<div class="suite-profile">${image(row.photo)}<div><b>${esc(row.title)}</b><p>${esc(row.description||row.terms||'')}</p></div></div>`+
         form('offer',offerFields(row),submit('Preview Offer','preview','')+submit('Save as Draft','save','')+submit('Approve & Publish Demo','publish'),row.id),badge(row.status))+panel('Offer Activity / Audit History',history(row)):offerStats)));
  }
  function offerAct(cmd){
    const data=offerData();
    if(cmd==='offer-new')modal('Create Offer',form('offer',offerFields({}),submit('Save as Draft')+submit('Approve & Publish Demo','publish')));
    if(cmd==='offer-settings')modal('Offer Settings',list([['Publication','Explicit demo approval required','gear'],['Duplicate Codes','Checked per location','tag'],['Redemption Limits','Local setup only','warning']]));
    if(cmd==='offer-bulk')modal('Bulk Actions',form('offer-bulk',data.rows.filter(row=>['Active','Scheduled'].includes(row.status)).map(row=>checkbox('offers',esc(row.title),false,row.id)).join(''),submit('Pause Selected Demo Offers')));
    if(cmd==='offer-performance'){ui().tab='performance';S.env().refresh();}
    if(cmd==='export')csv('demo-offers',['Offer','Code','Type','Status','Redemptions'],data.rows.map(row=>[row.title,row.code,row.type,row.status,row.count]));
  }
  function offerSubmit(name,fields,mode,element){
    const data=offerData(),values=Object.fromEntries(fields),id=element.dataset.id;
    if(name==='offer-bulk'){data.rows.filter(row=>fields.getAll('offers').includes(row.id)).forEach(row=>{row.status='Paused';log(row,'Paused in demo');});close();save('Selected demo offers paused.');return;}
    if(values.end<values.start||Number(values.value)<0||(values.discount==='Percentage'&&Number(values.value)>100)){S.env().error('Check the offer validity dates and discount amount.');return;}
    values.code=values.code.trim().toUpperCase();
    if(mode==='preview'){modal('Offer Preview',panel(values.title,`<p>${esc(values.description)}</p>${badge(benefit(values))}${list([['Code',values.code,'tag'],['Valid Through',values.end,'calendar'],['Eligibility',values.audience,'people']])}`));return;}
    if(data.rows.some(row=>row.id!==id&&!row.id.startsWith('legacy-')&&row.code===values.code)){S.env().error('An offer with that code already exists.');return;}
    const row=data.rows.find(row=>row.id===id)||{id:uid('offer'),photo:samplePhoto,count:0};
    if(!data.rows.includes(row))data.rows.unshift(row);
    Object.assign(row,values,{status:mode==='publish'?(values.start>day()?'Scheduled':values.end<day()?'Expired':'Active'):'Draft'});
    log(row,mode==='publish'?'Published to demo':'Draft saved');ui().selected=row.id;close();save('Offer updated.');
  }
  S.register('offers',{title:'Offers & Promotions',render:offers,act:offerAct,submit:offerSubmit});

  const campaignChannels=['Email','SMS','WhatsApp','Push','In-app'];
  const campaignData=()=>store('marketing',()=>({campaigns:[
    ['Weekend Feast – 20% Off','Email',12480,'Sent',32.4,7.1,5.6,2480],['Family Meal Deal','SMS',8920,'Scheduled',0,0,0,0],
    ['New Menu Launch','Push',18500,'Draft',0,0,0,0],['Birthday Special','Email',6210,'Sent',28.1,6.3,4.9,1760],
    ['Catering & Events','Email',4860,'Sent',24.7,5.5,6.1,1930],
    ['Diwali Sweets Pre-order','WhatsApp',2140,'Scheduled',0,0,0,0],['Rewards Wallet Reminder','In-app',3900,'Sent',41.2,12.8,7.4,1210]
  ].map(([title,channel,audience,status,opened,clicked,conversion,revenue],i)=>({id:'campaign-'+i,title,channel,audience,status,opened,clicked,conversion,revenue,date:day(i===1?4:-i),time:'10:00',zone:'ET',subject:title,copy:'Make plans at Royal India Palace. Explore your favorite dishes, dining options and upcoming events.',segment:'Opted-in Guests',unsubscribe:true,consent:true})),
    templates:['Palace dining update','Weekend family meal','Private events at the Palace']}));
  function campaignFields(row){
    return field('title','Campaign Name',row.title,'text',{required:true})+field('channel','Channel',row.channel||'Email',campaignChannels)+
      field('subject','Subject Line',row.subject,'text',{required:true,maxlength:100})+field('copy','Message Preview',row.copy,'textarea',{required:true,maxlength:250})+
      field('segment','Audience Segment',row.segment||'Opted-in Guests',['Opted-in Guests','Loyalty Members','VIP','Inactive / opted-in'])+
      field('scope','Branch Scope',row.scope||'branch',[['branch',S.env().branchName()],['brand','All Branches (demo)']])+
      field('date','Schedule Date',row.date||day(),'date',{required:true})+field('time','Schedule Time',row.time||'10:00','time',{required:true})+field('zone','Timezone',row.zone||'ET',['ET','CT','MT','PT'])+
      checkbox('unsubscribe','Include unsubscribe option',row.unsubscribe!==false)+checkbox('consent','Respect channel consent and do-not-contact list',row.consent!==false);
  }
  function trend(values,previous=[]){
    const max=Math.max(1,...values,...previous);
    const pts=points=>points.map((value,i)=>[32+i*516/Math.max(1,points.length-1),122-value/max*105]);
    const coords=pts(values),compare=pts(previous);
    return `<svg class="suite-line-chart" viewBox="0 0 565 145" role="img" aria-label="Sample trend chart"><g class="suite-chart-grid">${[17,43,69,95,122].map(y=>`<path d="M32 ${y}H549"/>`).join('')}</g>
      <polygon points="32,122 ${coords.map(point=>point.join(',')).join(' ')} 548,122"/>${compare.length?`<polyline class="compare" points="${compare.map(point=>point.join(',')).join(' ')}"/>`:''}<polyline points="${coords.map(point=>point.join(',')).join(' ')}"/>${coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</svg>`;
  }
  function marketing(){
    const data=campaignData(),group=tab(),extra=S.env().state().drafts.filter(row=>row.kind==='marketing').map((row,i)=>({...row,id:'campaign-draft-'+i,subject:row.title,status:'Draft',audience:0}));
    const all=[...data.campaigns,...extra],rows=all.filter(row=>matches(row.title,row.subject,row.copy)&&(!ui().channel||row.channel===ui().channel)&&(!ui().status||row.status===ui().status)&&
      (!campaignChannels.map(name=>name.toLowerCase()).includes(group)||row.channel.toLowerCase()===group));
    const row=choose(rows),sent=all.filter(item=>item.status==='Sent'),avg=key=>sent.length?(sum(sent,item=>item[key])/sent.length).toFixed(1)+'%':'—';
    const performance=panel('Campaign Performance (Selected Campaign)',row?kpis([['Open Rate',(row.opened||0)+'%','report'],['Click Rate',(row.clicked||0)+'%','tag'],['Conversion',(row.conversion||0)+'%','cart'],['Revenue',amount(row.revenue),'coin']])+trend([18,22,row.opened||26,25,22,27,row.opened||26]):empty());
    const audience=panel('Audience & Segmentation',list(['Opted-in Guests','Loyalty Members','VIP','Inactive / opted-in'].map((name,i)=>[name,S.service().customers().records.filter(row=>i===0?row.consent.length:i===1?row.tier:i===2?row.segment==='VIP':row.segment==='Inactive'&&row.consent.length).length,'people'])));
    return page('Campaigns','Create and review email, SMS and push campaign drafts and schedules.','megaphone',
      action('campaign-new','+ Create Campaign','os-primary')+action('campaign-templates','Templates')+action('export','Export')+action('campaign-settings','Settings'),
      tabs([['overview','Overview','menu'],['email','Email Campaigns','link'],['sms','SMS Campaigns','people'],['whatsapp','WhatsApp','send'],['push','Push Notifications','bell'],['in-app','In-app Messages','monitor'],['automations','Automations','gear'],['reports','Reports & Analytics','report']],group)+
      kpis([['Total Campaigns',all.length,'link'],['Messages Sent (Sample)',sum(sent,row=>row.audience),'send'],['Recipients Reached (Sample)',sum(sent,row=>row.audience),'people'],['Open Rate',avg('opened'),'report'],['Click-Through Rate',avg('clicked'),'tag'],
        ['Conversion Rate',avg('conversion'),'cart'],['Revenue Generated',amount(sum(sent,row=>row.revenue)),'coin']])+
      (group==='reports'?performance:group==='automations'?panel('Automations & Journeys',empty('No live automation provider is connected. Schedule campaign drafts for review.'),link(locationUrl('social'),'Open Social Calendar')):
      split(panel('Campaigns ('+rows.length+')',filters('Search campaign by name, subject or tag…',[['channel','All Channels',campaignChannels],['status','All Status',['Draft','Scheduled','Sent']]])+
      table(['Campaign Name','Channel','Audience','Schedule / Sent','Status','Performance'],rows.map(item=>({id:item.id,cells:[open(item.id,item.title),badge(item.channel),esc(item.audience||'—'),esc((item.date||'—')+' '+(item.time||'')),badge(item.status),item.status==='Sent'?esc(item.opened+'% open · '+item.conversion+'% conv.'):'—']})),{limit:5}),link(locationUrl('social'),'View Calendar'))+
      `<div class="suite-split equal">${audience}${performance}</div>`,
      row?detail('Edit Campaign – '+row.title,tabs([['details','Campaign Details'],['audience','Audience'],['content','Content'],['analytics','Analytics']],sub(),'sub')+
        (sub()==='analytics'?performance:sub()==='audience'?audience:form('campaign',campaignFields(row),submit('Preview','preview','')+submit('Simulate Test','test','')+submit('Save Draft','save','')+submit('Schedule Demo','publish'),row.id)),badge(row.status))+
        panel('Unsubscribe & Consent',list([['Unsubscribe option',row.unsubscribe?'Enabled':'Needs review','link'],['Opt-in channels only',row.consent?'Enabled':'Needs review','people'],['Do-not-contact list','Excluded from the demo audience','warning']])):'')));
  }
  function campaignAct(cmd){
    const data=campaignData();
    if(cmd==='campaign-new')modal('Create Campaign',form('campaign',campaignFields({}),submit('Save Draft')+submit('Schedule Demo','publish')));
    if(cmd==='campaign-templates')modal('Message Templates',list(data.templates.map(name=>[name,'Local example','box'])));
    if(cmd==='campaign-settings')modal('Campaign Settings',list([['Delivery','Simulation only','send'],['Consent','Opted-in profiles only','people'],['Opt-out','Required for demo scheduling','link']]));
    if(cmd==='export')csv('demo-campaigns',['Campaign','Channel','Date','Status'],data.campaigns.map(row=>[row.title,row.channel,row.date,row.status]));
  }
  function campaignSubmit(name,fields,mode,element){
    const data=campaignData(),values=Object.fromEntries(fields);
    if(mode==='preview'||mode==='test'){modal(mode==='test'?'Simulated Test Preview':'Campaign Preview',panel(values.subject,`<p>${esc(values.copy)}</p>`+list([['Channel',values.channel,'link'],['Audience',values.segment,'people']])));return;}
    if(mode==='publish'&&(!fields.has('unsubscribe')||!fields.has('consent')||values.date<day())){S.env().error('Scheduling requires consent safeguards and a current or future date.');return;}
    const row=data.campaigns.find(row=>row.id===element.dataset.id)||{id:uid('campaign'),opened:0,clicked:0,conversion:0,revenue:0};
    if(!data.campaigns.includes(row))data.campaigns.unshift(row);
    const contacts=S.service().customers().records.filter(row=>row.segment!=='Inactive'&&row.consent.includes(values.channel));
    const audience=contacts.filter(row=>values.segment==='VIP'?row.segment==='VIP':values.segment==='Loyalty Members'?Boolean(row.tier):values.segment==='Inactive / opted-in'?false:true).length;
    Object.assign(row,values,{audience,unsubscribe:fields.has('unsubscribe'),consent:fields.has('consent'),status:mode==='publish'?'Scheduled':'Draft'});
    ui().selected=row.id;log(row,'Campaign saved in demo');close();save('Campaign updated.');
  }
  S.register('marketing',{title:'Campaigns',render:marketing,act:campaignAct,submit:campaignSubmit});

  const platforms=['Facebook','Instagram','TikTok'];
  const socialData=()=>store('social',()=>({posts:['Weekend Buffet','Kitchen Behind the Scenes','Chef’s Special Butter Chicken','Friday Dinner Offer','Lunch Combo Launch','Catering & Events','Our Signature Biryani'].map((title,i)=>({
    id:'post-'+i,title,caption:title+' at Royal India Palace.',date:day(i*3-5),time:i%2?'15:00':'12:00',zone:'ET',platforms:[platforms[i%3]],photo:i%2?'sample-mixed-grill':samplePhoto,status:i<2?'Published':i===2?'Failed':i===3?'Approval':'Scheduled',
    engagements:i<2?180+i*20:0,followers:i<2?12+i:0})),accounts:platforms}));
  function postFields(row={},date=''){
    return field('title','Post Title',row.title,'text',{required:true})+field('caption','Caption',row.caption,'textarea',{required:true,maxlength:280})+
      field('photo','Media Library',row.photo||samplePhoto,[['sample-butter-chicken','Butter Chicken'],['sample-mixed-grill','Mixed Grill'],['tables-mural','Dining Room'],['galaxy2','Galaxy Hall']])+
      field('date','Schedule Date',row.date||date||day(),'date',{required:true})+field('time','Schedule Time',row.time||'15:00','time',{required:true})+field('zone','Timezone',row.zone||'ET',['ET','CT','MT','PT'])+
      `<div class="suite-span suite-actions"><strong>Platforms</strong>${platforms.map(name=>checkbox('platforms',name,row.platforms?.includes(name)||false,name)).join('')}</div>`;
  }
  function social(){
    const data=socialData(),group=tab('calendar'),rows=data.posts.filter(row=>(!ui().platform||row.platforms.includes(ui().platform))&&matches(row.title,row.caption)&&
      (group!=='approvals'||row.status==='Approval')&&(group!=='published'||row.status==='Published'));
    const current=choose(rows);
    const month=ui().month||day().slice(0,7);
    const summary=panel('Engagement Summary (Sample)',list([['Engagements',sum(data.posts,row=>row.engagements),'star'],['New Followers',sum(data.posts,row=>row.followers),'people'],['Published Posts',data.posts.filter(row=>row.status==='Published').length,'send']]));
    const calendarBody=group==='library'?panel('Content Library',`<div class="suite-media-grid">${data.posts.map(row=>`<figure>${image(row.photo)}<figcaption>${open(row.id,row.title)}</figcaption></figure>`).join('')}</div>`):
      panel('Social Schedule',filters('Search posts…',[['platform','All Platforms',platforms]])+tabs([['month','Month'],['week','Week'],['list','List']],ui().calendarMode||'month','calendar-mode')+
        (group==='calendar'&&(!ui().calendarMode||ui().calendarMode==='month')?calendar(month,rows):
          table(['Post','Platforms','Date & Time','Status'],rows.filter(row=>ui().calendarMode!=='week'||(row.date>=day()&&row.date<=day(6))).map(row=>({id:row.id,cells:[open(row.id,row.title),esc(row.platforms.join(', ')),esc(row.date+' '+row.time),badge(row.status)]})),{limit:8})));
    return page('Social Posts','Plan, draft, approve and schedule restaurant social posts for review.','calendar',
      action('post-new','+ Create Post','os-primary')+action('social-bulk','Bulk Schedule')+action('export','Export')+action('social-settings','Settings'),
      tabs([['calendar','Calendar','calendar'],['library','Content Library','box'],['approvals','Post Approvals','plus'],['published','Published Posts','send'],['analytics','Analytics','report']],group)+
      kpis([['Scheduled Posts',data.posts.filter(row=>row.status==='Scheduled').length,'calendar'],['Published Posts',data.posts.filter(row=>row.status==='Published').length,'send'],['Total Engagements',sum(data.posts,row=>row.engagements),'star'],
        ['New Followers',sum(data.posts,row=>row.followers),'people'],['Platforms',platforms.length,'report']])+
      (group==='analytics'?summary:split(calendarBody,panel(current?'Edit Post – '+current.title:'Create & Schedule Post',form('social',postFields(current||{}),submit('Save Draft','save','')+submit('Submit for Approval','approval','')+submit('Schedule Demo Post','schedule'),current?.id),
        action('caption','Suggest Caption')+action('social-settings','Accounts')+(current?action('close-detail','×','',{'aria-label':'Close details'}):''))+
        panel('Post Preview',current?`<div class="suite-profile">${image(current.photo)}<div><strong>Royal India Palace – ${esc(S.env().branchName())}</strong><small>${esc(current.date+' · '+current.time+' · '+current.platforms.join(', '))}</small><p>${esc(current.caption)}</p></div></div>`:empty('Select or create a post.'))+
        `<div class="suite-split equal">${panel('Recent Publishing Activity',list(data.posts.slice(0,4).map(row=>[row.date+' · '+row.title,row.status,'clock'])))}${summary}</div>`)));
  }
  function socialAct(cmd,value,control){
    const data=socialData();
    if(cmd==='post-new'||cmd==='date-new')modal('Create Social Post',form('social',postFields({},cmd==='date-new'?value:''),submit('Save Draft','save','')+submit('Submit for Approval','approval')+submit('Schedule Demo Post','schedule')));
    if(cmd==='calendar-mode'){ui().calendarMode=value;S.env().refresh();}
    if(cmd==='caption'){const target=control.closest('.suite-panel').querySelector('[name=caption]');if(target)target.value='Join us at Royal India Palace for Palace favorites, dining and celebrations.';}
    if(cmd==='social-settings')modal('Social Account Status',list(platforms.map(name=>[name,'Disconnected · demo calendar','link'])));
    if(cmd==='social-bulk')modal('Bulk Schedule Demo Posts',form('social-bulk',data.posts.filter(row=>['Approval','Draft'].includes(row.status)).map(row=>checkbox('posts',esc(row.title),false,row.id)).join('')+
      field('date','Schedule Date',day(1),'date',{required:true}),submit('Schedule Selected')));
    if(cmd==='export')csv('demo-social-calendar',['Title','Date','Platforms','Status'],data.posts.map(row=>[row.title,row.date,row.platforms.join(', '),row.status]));
  }
  function socialSubmit(name,fields,mode,element){
    const values=Object.fromEntries(fields),data=socialData(),selected=fields.getAll('platforms');
    if(name==='social-bulk'){
      if(values.date<day()){S.env().error('Select a current or future schedule date.');return;}
      data.posts.filter(row=>fields.getAll('posts').includes(row.id)&&row.platforms.length).forEach(row=>Object.assign(row,{date:values.date,status:'Scheduled'}));
    }else{
      if((mode==='schedule'||mode==='approval')&&!selected.length){S.env().error('Select a platform first.');return;}
      if(mode==='schedule'&&values.date<day()){S.env().error('Select a current or future schedule date.');return;}
      const row=data.posts.find(row=>row.id===element.dataset.id)||{id:uid('post'),engagements:0,followers:0};
      if(!data.posts.includes(row))data.posts.push(row);
      Object.assign(row,values,{platforms:selected,status:mode==='schedule'?'Scheduled':mode==='approval'?'Approval':'Draft'});
      ui().selected=row.id;ui().month=row.date.slice(0,7);log(row,'Demo post updated');
    }
    close();save('Social calendar updated.');
  }
  S.register('social',{title:'Social Posts',render:social,act:socialAct,submit:socialSubmit});
  window.OwnerGrowth={trend};
})();
