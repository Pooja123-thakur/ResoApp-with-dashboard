(() => {
  const S=window.OwnerSuite;
  const {esc,icon,day,sum,amount,field,form,action,submit,link,pill,panel,page,tabs,metrics,list,image,empty,filters,matches,table,open,choose,tab,ui,store,save,modal,close,csv,locationUrl}=S;
  const {trend}=window.OwnerGrowth;
  const split=(left,right,style='')=>`<div class="suite-split ${style}"><div class="suite-stack">${left}</div><div class="suite-stack">${right}</div></div>`;
  const colors=['#155b50','#1473d2','#b45b0d','#18743b'];
  const scopes=()=>Object.entries(window.OwnerOverview.sample);
  const typeFields=(values,financial=false)=>field('period','Date Range',values.period||'7 days',['Today','7 days','30 days'])+
    (!financial?field('compare','Compare To',values.compare||'Previous Period',['Previous Period','No Comparison']):'')+
    field('scope','Branch',values.scope||S.env().branchId(),[...scopes().map(([id,row])=>[id,row.name]),['all','All Branches']])+
    field('channel',financial?'Payment Method':'Channel',values.channel||'All Channels',financial?['All Methods','Demo Checkout']:['All Channels','Online','In-Store','Pickup','Delivery'])+
    (financial?field('status','Status',values.status||'All Status',['All Status','Captured','Refund Pending','Refunded','Verification Pending']):'');
  const reportState=()=>store('reportSettings',()=>({period:'7 days',compare:'Previous Period'}));
  const reportFilters=()=>({...reportState(),scope:S.env().branchId(),channel:'All Channels',...ui().report});
  function reportNumbers(){
    const config=reportFilters(),locations=scopes().filter(([id])=>config.scope==='all'||config.scope===id);
    const parts=[['Online',.52],['In-Store',.29],['Pickup',.12],['Delivery',.07]];
    const share=config.channel==='All Channels'?1:parts.find(([name])=>name===config.channel)?.[1]||0;
    const s=config.period==='Today'?1:config.period==='30 days'?4.1:1;
    const detail=locations.map(([id,row])=>{
      const total=(config.period==='Today'?row.sales/100:row.series.reduce((a,b)=>a+b,0))*s*share;
      return {id,name:row.name,total,orders:Math.round((config.period==='Today'?row.orders:total/Math.max(.01,row.sales/100/row.orders))),reservations:Math.round(row.reservations*(config.period==='Today'?1:config.period==='30 days'?17:4)*share),
        events:Math.round(row.events*(config.period==='Today'?1:config.period==='30 days'?9:3)*share),ontime:row.ontime};
    });
    const series=Array.from({length:7},(_,i)=>sum(locations,([,row])=>config.period==='Today'?row.sales/100*[.08,.1,.1,.17,.24,.21,.1][i]:row.series[i]*s)*share);
    return {config,detail,parts,series,sales:sum(detail,row=>row.total),orders:sum(detail,row=>row.orders),reservations:sum(detail,row=>row.reservations),events:sum(detail,row=>row.events),ontime:detail.length?Math.round(sum(detail,row=>row.ontime)/detail.length):0};
  }
  function donut(total,items,label,asMoney=false){
    const sum=items.reduce((total,[,part])=>total+part,0);
    let offset=0;
    const stops=items.map(([,part],i)=>{const from=offset;offset+=sum?part/sum*100:0;return colors[i]+' '+from+'% '+offset+'%';}).join(',');
    return `<div class="suite-donut-wrap"><div class="suite-donut" style="--donut:${sum?'conic-gradient('+stops+')':'#d3e7e3'}"><div><b>${esc(asMoney?amount(total):total.toLocaleString())}</b><small>${esc(label)}</small></div></div>
      <ul class="suite-donut-legend">${items.map(([name,part],i)=>`<li><i style="background:${colors[i]}"></i><span>${esc(name)}</span><b>${sum?(part/sum*100).toFixed(1):0}%</b></li>`).join('')}</ul></div>`;
  }
  function chartLabels(period){
    if(period==='Today') return ['11 AM','1 PM','3 PM','5 PM','7 PM','9 PM','11 PM'];
    const step=period==='30 days'?5:1, start=period==='30 days'?-30:-6;
    return Array.from({length:7},(_,i)=>new Date(day(start+i*step)+'T12:00:00').toLocaleDateString('en-US',period==='30 days'?{month:'short',day:'numeric'}:{weekday:'short'}));
  }
  function reports(){
    const numbers=reportNumbers(), {config,detail,sales,orders,reservations,events,ontime,parts,series}=numbers, group=tab();
    const growth=21.9,compare=config.compare!=='No Comparison';
    const chart=panel('Sales Trend',`<div class="suite-trend-legend">${pill('Current Period','purple')}${compare?pill('Previous Period','slate'):''}</div>`+trend(series,compare?series.map(value=>value/1.219):[])+
      `<div class="suite-date-labels">${chartLabels(config.period).map(label=>`<small>${label}</small>`).join('')}</div>`);
    const channel=panel('Sales by Channel',donut(sales,config.channel==='All Channels'?parts:parts.map(([label,part])=>[label,label===config.channel?part:0]),'Total Sales',true));
    const fulfil=panel('Orders by Fulfillment',donut(orders,[['Dine-In',.364],['Pickup',.281],['Delivery',.237],['Catering',.118]],'Orders'));
    const tops=panel('Top Menu Items (by Revenue)',table(['#','Menu Item','Orders','Revenue','% of Sales'],[['Butter Chicken','sample-butter-chicken',.06],['Chicken Biryani','dishes-wine',.056],
      ['Paneer Tikka','sample-mixed-grill',.044],['Garlic Naan','sample-garlic-naan',.038],['Tandoori Chicken','tandoori-chicken',.037]].map(([name,photo,p],i)=>({id:i,cells:[String(i+1),image(photo)+esc(name),Math.round(orders*p),amount(sales*p),(p*100).toFixed(1)+'%']})),{paginate:false}),action('report-tab','View Full Report','',{'data-value':'menu'}));
    const branch=panel('Branch Comparison (This Period)',table(['Branch','Sales','Orders','AOV','Growth'],detail.map(row=>({id:row.id,cells:[esc(row.name),amount(row.total),row.orders,amount(row.orders?row.total/row.orders:0),compare?'+21.9%':'—']})),{paginate:false}));
    const retention=panel('Customer Retention',metrics([['Total Customers',Math.round(orders*.73),'people','purple'],['Repeat Customers',Math.round(orders*.73*.387),'clock','blue'],['Retention Rate','38.7%','report','green']]));
    const booking=panel('Reservations & Catering',metrics([['Reservations',reservations,'food','purple'],['Catering Orders',events,'cloche','purple']]),link(locationUrl('events'),'View Details'));
    const taxes=panel('Taxes, Tips & Discounts',metrics([['Taxes Collected',amount(sales*.08875),'box','green'],['Tips Received',amount(sales*.052),'coin','orange'],['Discounts Given',amount(sales*.07),'tag','red']]));
    const key=panel('Key Insights',list([['Reporting period',config.period,'calendar'],['Selected locations',detail.length,'pin'],['Avg. order value',amount(orders?sales/orders:0),'card'],['Comparison',compare?'Sample prior period':'No comparison selected','report']]),'','suite-insights');
    const focus={sales:`<div class="suite-report-chart-row">${chart}${channel}${fulfil}</div>`,orders:fulfil,menu:tops,customers:retention,bookings:booking,financials:taxes};
    return page('Reports & Analytics','Track sales, orders, menu performance and customers using sample reporting data.','report',
      action('report-generate','+ Generate Report','os-primary')+action('export','Export')+action('report-settings','Settings'),
      tabs([['overview','Overview','menu'],['sales','Sales & Revenue','coin'],['orders','Orders','bag'],['menu','Menu Performance','food'],['customers','Customers','people'],['bookings','Reservations & Catering','calendar'],['financials','Financials','report']],group)+
      form('report-filter',typeFields(config),submit('Apply'))+
      metrics([['Total Sales',amount(sales),'coin','orange'],['Net Revenue',amount(sales*.899),'report','green'],['Total Orders',orders,'cart','purple'],['Avg. Order Value',amount(orders?sales/orders:0),'card','purple'],
        ['Refunds',Math.round(orders*.026),'clock','red'],['On-Time Fulfilment',ontime+'%','plus','green']])+
      (group==='overview'?`<div class="suite-report-chart-row">${chart}${channel}${fulfil}</div><div class="suite-three">${tops}${branch}${retention}${booking}${taxes}${key}</div>`:focus[group]||chart));
  }
  function reportAct(cmd,value){
    const numbers=reportNumbers();
    if(cmd==='report-tab'){ui().tab=value;S.env().refresh();}
    if(cmd==='report-generate')modal('Generate Demo Report',list([['Period',numbers.config.period,'calendar'],['Branch Scope',numbers.config.scope==='all'?'All branches':S.env().branches[numbers.config.scope],'pin'],['Total Sales',amount(numbers.sales),'coin'],['Orders',numbers.orders,'bag']])+action('export','Download CSV','os-primary'));
    if(cmd==='report-settings')modal('Report Defaults',form('report-settings',field('period','Default Period',reportState().period,['Today','7 days','30 days'])+field('compare','Default Comparison',reportState().compare,['Previous Period','No Comparison']),submit('Save Defaults')));
    if(cmd==='export')csv('demo-branch-report',['Location','Period','Sales','Orders','Reservations','Catering Events'],numbers.detail.map(row=>[row.name,numbers.config.period,row.total.toFixed(2),row.orders,row.reservations,row.events]));
  }
  S.register('reports',{title:'Reports & Analytics',render:reports,act:reportAct,submit:(name,data)=>{
    if(name==='report-filter')ui().report=Object.fromEntries(data);
    if(name==='report-settings'){Object.assign(reportState(),Object.fromEntries(data));delete ui().report;}
    close();save('Demo report settings applied.');
  }});

  const financePrefs=()=>store('finance',()=>({reviewed:{},feeRate:2.5}));
  const financeFilters=()=>({period:'7 days',scope:S.env().branchId(),channel:'All Methods',status:'All Status',...ui().finance});
  const paymentStatus=order=>({'Paid':'Captured','Refund pending':'Refund Pending','Refunded':'Refunded'})[order.payment]||order.payment||'Verification Pending';
  function transactions(){
    const config=financeFilters();
    const session=S.env().session();
    return (session?.orders||[]).filter(order=>config.scope==='all'||order.branchId===config.scope).map(order=>({
      ...order,id:order.id,ref:order.id+'-PAY',name:order.name,status:paymentStatus(order),amount:(order.cost?.total||0)/100,refund:(order.refundAmount??order.cost?.total??0)/100,
      branch:S.env().branches[order.branchId]||order.branchId,date:order.date||day(),source:'Demo Checkout',time:S.env().clock(order.createdAt)
    })).filter(row=>config.period!=='Today'||row.date===day());
  }
  function financial(){
    const data=financePrefs(),config=financeFilters(),all=transactions(),group=tab();
    const captured=all.filter(row=>['Captured','Refunded','Refund Pending'].includes(row.status));
    const refunds=all.filter(row=>row.status==='Refunded'),paid=sum(captured,row=>row.amount),fee=paid*data.feeRate/100,returned=sum(refunds,row=>row.refund);
    const dayRows=[...new Set(captured.map(row=>row.date))].sort().map(date=>{
      const batch=captured.filter(row=>row.date===date),gross=sum(batch,row=>row.amount),fees=gross*data.feeRate/100;
      return {id:'ST-'+date,date,gross,fees,net:gross-fees-sum(batch.filter(row=>row.status==='Refunded'),row=>row.refund),orders:batch.length};
    });
    const exceptions=all.filter(row=>['Refund Pending','Verification Pending'].includes(row.status));
    const rows=all.filter(row=>matches(row.id,row.ref,row.status,row.name)&&(!ui().status||row.status===ui().status)&&(config.status==='All Status'||row.status===config.status)&&
      (group!=='refunds'||row.status.startsWith('Refund')));
    const row=choose(rows);
    const statusColor=text=>text==='Captured'?'green':text==='Refunded'?'purple':'gold';
    const listPanel=panel('Recent Transactions ('+rows.length+')',filters('Search by Order ID or Payment ID…',[['status','All Status',['Captured','Refund Pending','Refunded','Verification Pending']]])+
      table(['Order ID','Payment ID','Method','Amount','Status','Date & Time','Branch'],rows.map(item=>({id:item.id,cells:[open(item.id,item.id),esc(item.ref),pill(item.source,'purple'),amount(item.amount),pill(item.status,statusColor(item.status)),esc(item.date+' '+item.time),esc(item.branch)]})),{limit:5}),action('finance-view','View All Transactions','',{'data-value':'transactions'}));
    const full=row?panel('Transaction Details – '+row.id,`<div class="suite-info-grid suite-payment-summary">${[['Order ID',row.id],['Payment ID',row.ref],['Amount',amount(row.amount)]].map(([key,value])=>`<div><small>${key}</small><strong>${esc(value)}</strong></div>`).join('')}</div>`+
      list([['Payment Method',row.source,'card'],['Date / Time',row.date+' '+row.time,'clock'],['Branch',row.branch,'pin'],['Settlement Batch','Demo '+row.date,'box'],['Refund Eligibility',row.status==='Captured'?'Review in order details':row.status,'warning'],['Payment Source','Internal simulator','link']])+
      `<div class="suite-actions">${link(S.env().queueUrl('&order='+encodeURIComponent(row.id)),'Open Order & Demo Refund')}${action('receipt','View Receipt')}${action('audit','Payment Audit Log')}</div>`,
      pill(row.status,statusColor(row.status))+action('close-detail','×','',{'aria-label':'Close details'})):empty('No transaction selected.');
    const payouts=panel('Payout Schedule (Demo Settlements)',table(['Settlement Date','Orders','Gross Sales','Fees','Net Payout','Status'],dayRows.map(row=>({id:row.id,cells:[esc(row.date),row.orders,amount(row.gross),amount(row.fees),amount(row.net),pill('Sample','blue')]})),{paginate:false}),action('finance-view','View Payouts','',{'data-value':'settlements'}));
    const scale=config.scope==='astoria'?.78:config.scope==='all'?1.78:1;
    const earlier=[[74,2312.40,0],[81,2498.75,27.07],[69,2180.30,0],[92,2955.10,18.50],[88,2741.85,0],[77,2390.60,12.95]].map(([orders,gross,back],i)=>{
      const g=gross*scale,fees=g*data.feeRate/100;
      return {id:'PO-'+day(-i-1),date:day(-i),orders:Math.round(orders*scale),gross:g,fees,refunds:back,net:g-fees-back,status:'Paid'};
    });
    const pending=dayRows.map(row=>({...row,refunds:row.gross-row.fees-row.net,date:day(1),status:'On the way'}));
    const allPayouts=[...pending,...earlier];
    const weekGross=sum(allPayouts,row=>row.gross);
    const settlements=split(panel('Payouts to Your Bank',table(['Arrives','Orders','Card sales','Card fees','Refunds','You receive','Status'],allPayouts.map(row=>({id:row.id,cells:[esc(new Date(row.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})),row.orders,amount(row.gross),'−'+amount(row.fees),row.refunds?'−'+amount(row.refunds):'—','<b>'+amount(row.net)+'</b>',pill(row.status,row.status==='Paid'?'green':'blue')]})),{limit:7}),action('export','Export')),
      panel('Next Payout',`<div class="suite-info-grid suite-payment-summary">${[['Amount',amount(sum(pending,row=>row.net))],['Arrives','Tomorrow morning'],['To','Checking •••• 6789']].map(([key,value])=>`<div><small>${key}</small><strong>${esc(value)}</strong></div>`).join('')}</div><p class="os-subtle">Card sales are sent to your bank every morning for the day before.</p>`)+
      panel('Sales Tax Summary · Last 7 Days',list([['Card sales (incl. tax)',amount(weekGross),'coin'],['Sales tax collected (8.875%)',amount(weekGross-weekGross/1.08875),'box'],['Tips passed to staff',amount(weekGross*.052),'people'],['Card processing fees',amount(sum(allPayouts,row=>row.fees)),'card'],['Next sales-tax filing','Quarterly · due Mar 20, 2027','calendar']]),action('export','Download for Accountant'))+
      panel('Payout Account',list([['Bank account','Business checking •••• 6789','building'],['Schedule','Daily','clock'],['Last payout',amount(earlier[0].net)+' · Paid','coin']]),link(S.locationUrl('settings')+'&view=payments','Change')));
    const discrepancy=panel('Reconciliation Discrepancies ('+exceptions.length+')',table(['Issue','Order','Amount','Status','Action'],exceptions.map(row=>({id:row.id,cells:[esc(row.status),esc(row.id),amount(row.refund),pill(data.reviewed[row.id]?'In Review':'Open',data.reviewed[row.id]?'gold':'red'),action('review','Review','',{'data-value':row.id})]})),{limit:6}),action('finance-view','View All','',{'data-value':'reconciliation'}));
    const audit=panel('Payment Audit Log',table(['Time','Order','Event','Detail'],(S.env().session()?.feed||[]).filter(event=>event.audience==='Payment'&&all.some(row=>row.id===event.orderId)).map((event,index)=>({id:index,cells:[esc(S.env().clock(event.at)),esc(event.orderId),esc(event.title),esc(event.detail)]})),{limit:8}));
    return page('Payments, Settlements & Reconciliation','Track demo payments, review settlements and resolve payment discrepancies.','card',
      action('refund-help','+ Process Refund','os-primary')+action('export','Export')+action('audit','Audit History')+action('finance-settings','Settings'),
      tabs([['overview','Overview','menu'],['transactions','Transactions','card'],['settlements','Settlements','building'],['reconciliation','Reconciliation','plus'],['refunds','Refunds','clock'],['audit','Audit Log','box']],group)+
      `<div class="suite-fin-filter">${form('finance-filter',typeFields(config,true),submit('Apply'))}${panel('Payment Simulator',pill('Demo Mode','green')+'<p class="os-subtle">No payment or POS provider connected.</p>')}</div>`+
      metrics([['Captured Payments',amount(paid),'coin','green'],['Pending Authorizations',amount(sum(all.filter(row=>row.status==='Verification Pending'),row=>row.amount)),'clock','gold'],
        ['Refunds',amount(returned),'warning','red'],['Processing Fees (Sample)',amount(fee),'gear','purple'],['Net Payouts (Sample)',amount(paid-returned-fee),'building','purple'],['Unresolved Transactions',exceptions.filter(row=>!data.reviewed[row.id]).length,'warning','orange']])+
      (group==='settlements'?settlements:group==='reconciliation'?discrepancy:group==='audit'?audit:split(listPanel,full)+(group==='overview'?split(payouts,discrepancy,'equal'):'')));
  }
  function financeAct(cmd,value){
    const row=transactions().find(item=>item.id===ui().selected);
    if(cmd==='finance-view'||cmd==='audit'){ui().tab=cmd==='audit'?'audit':value;S.env().refresh();}
    if(cmd==='refund-help')modal('Review Demo Refund',row?list([['Order',row.id,'bag'],['Payment',row.status,'card'],['Captured Total',amount(row.amount),'coin']])+link(S.env().queueUrl('&order='+encodeURIComponent(row.id)),'Open Order to Review Refund','os-primary'):empty('Select a transaction first.'));
    if(cmd==='receipt'&&row)modal('Demo Payment Receipt',list([['Order',row.id,'bag'],['Payment Reference',row.ref,'card'],['Amount',amount(row.amount),'coin'],['Status',row.status,'tag']])+action('print','Print Receipt'));
    if(cmd==='print')window.print();
    if(cmd==='finance-settings')modal('Finance Preview Settings',form('finance-settings',field('feeRate','Sample Processing Fee (%)',financePrefs().feeRate,'number',{required:true,min:0,max:20,step:'.01'}),submit('Save Demo Fee')));
    if(cmd==='review'){
      const selected=transactions().find(item=>item.id===value);
      if(selected)modal('Review Discrepancy – '+selected.id,list([['Issue',selected.status,'warning'],['Amount',amount(selected.refund),'coin']])+
        form('finance-review',field('note','Reconciliation Note',financePrefs().reviewed[value]?.note||'','textarea',{required:true}),submit('Mark In Review'),value));
    }
    if(cmd==='export')csv('demo-transactions',['Order','Payment ID','Method','Amount','Status','Date','Branch'],transactions().map(row=>[row.id,row.ref,row.source,row.amount,row.status,row.date,row.branch]));
  }
  S.register('finance',{title:'Payments, Settlements & Reconciliation',render:financial,act:financeAct,submit:(name,data,mode,element)=>{
    const values=Object.fromEntries(data);
    if(name==='finance-filter')ui().finance=values;
    if(name==='finance-settings')financePrefs().feeRate=Number(values.feeRate);
    if(name==='finance-review')financePrefs().reviewed[element.dataset.id]={note:values.note,at:new Date().toISOString()};
    close();save('Finance preview updated.');
  }});
})();
