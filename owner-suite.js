/* Shared UI and local state for the extended owner workspaces. */
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
  const icon = window.OwnerOverview.icon;
  const registry = {};
  const view = {};
  let env, current;
  const day = (offset=0) => new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
  const uid = prefix => prefix+'-'+(globalThis.crypto?.randomUUID?.().slice(0,8)||Date.now().toString(36));
  const sum = (items,fn) => items.reduce((total,item)=>total+(Number(fn(item))||0),0);
  const locationUrl = (id,tab='') => 'owner-dashboard.html?page='+id+(tab?'&view='+encodeURIComponent(tab):'');
  const attrs = attributes => Object.entries(attributes).map(([key,value])=>value===false||value==null?'':value===true?' '+key:` ${key}="${esc(value)}"`).join('');
  const action = (name,label,style='',other={}) => `<button type="button" class="btn ${style}"${attrs({'data-suite-action':name,...other})}>${esc(label)}</button>`;
  const submit = (label,value='save',style='os-primary') => `<button class="btn ${style}" type="submit" value="${esc(value)}">${esc(label)}</button>`;
  const link = (href,label,style='') => `<a class="btn ${style}" href="${esc(href)}">${esc(label)}</a>`;
  const pill = (text,tone='slate') => `<span class="os-badge tone-${tone}">${esc(text)}</span>`;
  const options = (values,selected) => values.map(value=>{
    const [id,label]=Array.isArray(value)?value:[value,value];
    return `<option value="${esc(id)}"${String(id)===String(selected)?' selected':''}>${esc(label)}</option>`;
  }).join('');
  const field = (name,label,value='',type='text',extra={}) => `<label class="field">${esc(label)}${Array.isArray(type)?`<select name="${name}"${attrs(extra)}>${options(type,value)}</select>`:type==='textarea'?`<textarea name="${name}" rows="3"${attrs(extra)}>${esc(value)}</textarea>`:`<input name="${name}" type="${type}" value="${esc(value)}"${attrs(extra)}>`}</label>`;
  const checkbox = (name,label,on,value='yes')=>`<label class="os-check"><input type="checkbox" name="${name}" value="${esc(value)}"${on?' checked':''}> ${esc(label)}</label>`;
  const form = (name,contents,buttons='',id='')=>`<form data-suite-form="${name}"${id?` data-id="${esc(id)}"`:''} class="suite-form"><div class="suite-fields">${contents}</div>${buttons?`<div class="suite-actions">${buttons}</div>`:''}</form>`;
  const panel = (title,body,tools='',cls='')=>`<section class="os-sheet suite-panel ${cls}"><header><h2>${esc(title)}</h2>${tools}</header>${body}</section>`;
  const page = (title,label,glyph,actions,content)=>`<div class="os-workspace owner-suite"><header class="os-page-head"><div>${icon(glyph)}<div><h1>${esc(title)}</h1><p>${esc(label)}</p></div></div><div class="os-page-actions">${actions}</div></header>${content}</div>`;
  const tabs = (items,selected,group='tab')=>`<div class="os-tabs suite-tabs">${items.map(([id,name,glyph])=>`<button type="button" data-suite-action="${group}" data-value="${esc(id)}" aria-pressed="${id===selected}">${glyph?icon(glyph):''}${esc(name)}</button>`).join('')}</div>`;
  const metrics = items=>`<div class="os-metrics suite-metrics" style="--os-cols:${items.length}">${items.map(([label,value,glyph,tone])=>`<div class="os-kpi tone-${tone}"><i>${icon(glyph)}</i><span><strong>${esc(value)}</strong><small>${esc(label)}</small></span></div>`).join('')}</div>`;
  const list = items=>`<ul class="suite-list">${items.map(([name,value,glyph])=>`<li>${glyph?icon(glyph):''}<span>${esc(name)}</span><b>${esc(value)}</b></li>`).join('')}</ul>`;
  const image = (photo,alt='')=>photo?`<img src="resimages/rip/${encodeURIComponent(photo)}.webp" alt="${esc(alt)}">`:'';
  const avatar = name => `<span class="suite-avatar" aria-hidden="true">${esc(String(name).split(/\s+/).slice(0,2).map(part=>part[0]||'').join(''))}</span>`;
  const empty = message=>`<p class="os-empty">${esc(message || 'No records match this view.')}</p>`;
  const filters = (search,choices=[])=>`<div class="os-toolbar suite-filters"><label class="os-search">${icon('search')}<span class="os-sr">Search records</span><input data-suite-filter="query" type="search" placeholder="${esc(search)}" value="${esc(ui().query||'')}"></label>${choices.map(([name,label,values])=>`<label class="field"><span class="os-sr">${esc(label)}</span><select data-suite-filter="${esc(name)}">${options([['',label],...values],ui()[name]||'')}</select></label>`).join('')}</div>`;
  const matches = (...terms)=>terms.join(' ').toLowerCase().includes((ui().query||'').trim().toLowerCase());
  const table = (columns,rows,{limit=6,paginate=true}={})=>{
    const pages=Math.max(1,Math.ceil(rows.length/limit));
    const index=paginate?(Math.min(ui().page||1,pages)-1)*limit:0;
    const showing=paginate?rows.slice(index,index+limit):rows;
    return `<div class="os-table-wrap"><table class="os-table"><thead><tr>${columns.map(col=>`<th scope="col">${esc(col)}</th>`).join('')}</tr></thead>
      <tbody>${showing.map(row=>`<tr${row.id===ui().selected?' class="selected"':''}>${row.cells.map((cell,i)=>`<td data-label="${esc(columns[i])}">${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${!showing.length?empty():paginate?`<footer class="os-pager"><span>Showing ${index+1}–${index+showing.length} of ${rows.length}</span>${action('page','‹','',{'data-value':index/limit,disabled:index===0,'aria-label':'Previous page'})}<strong>${index/limit+1} / ${pages}</strong>${action('page','›','',{'data-value':index/limit+2,disabled:index/limit+1>=pages,'aria-label':'Next page'})}</footer>`:''}`;
  };
  const open = (id,label)=>action('select',label,'suite-row-link',{'data-value':id});
  const tab = (fallback='overview')=>ui().tab||fallback;
  const choose = rows=>{
    if(ui().selected==='none') return null;
    const record=rows.find(row=>row.id===ui().selected)||rows[0];
    ui().selected=record?.id||'';
    return record;
  };
  const sub = (fallback='details')=>ui().sub||fallback;
  const ui = () => view[current] ||= {tab:env.params().get('view')||''};
  const state = () => env.state().suite ||= {};
  const store = (id,seed)=>state()[id] ||= seed();
  const save = text=>{env.save();env.say(text);env.refresh();};
  const at = () => new Date().toISOString();
  const log = (record,message)=>{record.history ||= [];record.history.unshift({message,at:at()});record.history.splice(20);};
  const history = record => record?.history?.length ? list(record.history.map(item=>[item.message,item.at.slice(0,16).replace('T',' '),'clock'])) : empty('No local changes yet.');
  const amount = value => env.money(Math.round(Number(value||0)*100));
  const modal = (title,body)=>{
    env.dialog.innerHTML=`<div class="owner-suite suite-modal"><div class="section-head"><h2 id="suiteDialogTitle">${esc(title)}</h2><form method="dialog"><button class="btn" type="submit">Close</button></form></div>${body}</div>`;
    if(!env.dialog.open)env.dialog.showModal();
  };
  const close = ()=>{if(env.dialog.open) env.dialog.close();};
  const csv = (name,headers,rows)=>{
    const safe=value=>'"'+String(value??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
    const url=URL.createObjectURL(new Blob([[headers,...rows].map(row=>row.map(safe).join(',')).join('\n')],{type:'text/csv'}));
    const a=document.createElement('a');a.href=url;a.download=name+'.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
  };
  function calendar(month,items,dateKey='date'){
    const [year,m]=month.split('-').map(Number);
    const start=new Date(Date.UTC(year,m-1,1)).getUTCDay();
    const end=new Date(Date.UTC(year,m,0)).getUTCDate();
    const last=Math.ceil((start+end)/7)*7;
    const weeks=Array.from({length:last},(_,i)=>{
      const n=i-start+1;
      if(n<1||n>end)return '<div class="suite-day outside"></div>';
      const date=month+'-'+String(n).padStart(2,'0');
      const events=items.filter(item=>item[dateKey]===date);
      return `<div class="suite-day"><button type="button" data-suite-action="date-new" data-value="${date}" aria-label="Add record for ${date}">${n}</button>${events.map(row=>open(row.id,row.title||row.name)).join('')}</div>`;
    });
    return `<div class="suite-calendar-head">${action('month','‹','',{'data-value':-1,'aria-label':'Previous month'})}<strong>${new Date(Date.UTC(year,m-1,1)).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})}</strong>${action('month','›','',{'data-value':1,'aria-label':'Next month'})}</div>
      <div class="suite-calendar">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(label=>`<strong>${label}</strong>`).join('')}${weeks.join('')}</div>`;
  }
  function configure(context){
    env=context;
    const click=event=>{
      const control=event.target.closest('[data-suite-action]');
      if(!control||control.disabled||!registry[current])return;
      const {suiteAction:cmd,value}=control.dataset;
      const prefs=ui();
      if(cmd==='tab')Object.assign(prefs,{tab:value,page:1,sub:''});
      else if(cmd==='sub')prefs.sub=value;
      else if(cmd==='select')Object.assign(prefs,{selected:value,sub:''});
      else if(cmd==='close-detail')prefs.selected='none';
      else if(cmd==='page')prefs.page=Number(value);
      else if(cmd==='month'){
        const [year,m]=(prefs.month||day().slice(0,7)).split('-').map(Number);
        prefs.month=new Date(Date.UTC(year,m-1+Number(value),1)).toISOString().slice(0,7);
      }
      else {registry[current].act?.(cmd,value,control);return;}
      env.refresh();
    };
    const filter=event=>{
      const control=event.target.closest('[data-suite-filter]');
      if(!control||!registry[current])return;
      const key=control.dataset.suiteFilter;
      const selection=control.selectionStart;
      ui()[key]=control.value;ui().page=1;
      env.refresh();
      const replacement=env.root.querySelector(`[data-suite-filter="${key}"]`);
      replacement?.focus();
      if(selection!=null)replacement?.setSelectionRange(selection,selection);
    };
    for(const root of [env.root,env.dialog]){
      root.addEventListener('click',click);
      root.addEventListener('input',event=>{
        if(event.target.matches('input[data-suite-filter]'))filter(event);
        else if(registry[current])registry[current].input?.(event.target);
      });
      root.addEventListener('change',event=>{
        if(event.target.matches('select[data-suite-filter]'))filter(event);
        else if(registry[current])registry[current].change?.(event.target);
      });
      root.addEventListener('submit',event=>{
        if(!event.target.dataset.suiteForm||!registry[current])return;
        event.preventDefault();event.stopPropagation();
        registry[current].submit?.(event.target.dataset.suiteForm,new FormData(event.target),event.submitter?.value||'save',event.target);
      });
    }
  }
  function render(id){
    if(!registry[id])return '';
    if(current!==id||view[id]?.branch!==env.branchId()){
      current=id;
      view[id]={tab:env.params().get('view')||'',branch:env.branchId()};
    } else if ((env.params().get('view')||'')!==view[id].urlTab) view[id].tab=env.params().get('view');
    view[id].urlTab=env.params().get('view')||'';
    env.head(registry[id].title);
    return registry[id].render();
  }
  window.OwnerSuite={register:(id,handlers)=>{registry[id]=handlers;},configure,render,service:()=>window.OwnerService,has:id=>Boolean(registry[id]),leave:()=>{current=null;},env:()=>env,
    esc,icon,day,uid,sum,amount,field,checkbox,form,action,submit,link,pill,panel,page,tabs,metrics,list,image,avatar,empty,filters,matches,table,open,choose,tab,sub,ui,store,save,log,history,modal,close,csv,calendar,locationUrl};
})();
