(() => {
  const S=window.OwnerSuite;
  const {esc,icon,field,checkbox,form,action,submit,link,pill,panel,page,tabs,metrics,list,image,empty,filters,matches,table,open,choose,ui,store,save,log,history,modal,close,locationUrl}=S;
  const assets=[['sample-butter-chicken','Butter Chicken'],['sample-mixed-grill','Palace Mixed Grill'],['tandoori-chicken','Tandoori Chicken'],['tables-mural','Palace Dining Room'],['galaxy2','Galaxy Hall'],['dishes-wine','Catering Spread']];
  const templates=['Fine Dining – Classic','Palace Dining – Editorial','Catering – Events'];
  const sectionNames=['Hero Banner','About Us','Signature Dishes','Menu Overview','Catering & Events','Locations','Reviews','Offers & Promotions','Gallery','Contact Us'];
  const fonts=['Marcellus','Georgia','System'], bodies=['Mukta','Arial','System'];
  const destinations=[['menu','Menu Page'],['ordering','Online Ordering Demo'],['reservations','Reservations'],['catering','Catering'],['locations','Locations'],['contact','Contact']];
  const links={menu:'restaurant.html?view=menu',ordering:'work/restaurant-ordering-mockups.html?sample=1',reservations:'restaurant.html?view=reservations',catering:'restaurant.html?view=catering',locations:'restaurant.html?view=locations',contact:'restaurant.html?view=contact'};
  const defaultTheme=()=>({primary:'#531026',secondary:'#e7b84d',accent:'#712cc0',background:'#fff9f3',text:'#1a1a1a',heading:'Marcellus',body:'Mukta',size:'16',button:'Filled',radius:'8',spacing:'Standard',header:'Richmond Hill',footer:'Visit the Palace',logo:'Palace Crest',darkLogo:'Palace Crest',favicon:'Palace Crest'});
  const initialSections=()=>sectionNames.map((name,i)=>({id:'section-'+i,name,heading:i===0?'A Royal Dining Experience':name,
    description:i===0?'Traditional Indian flavors, fresh ingredients and warm hospitality at Royal India Palace.':'',image:i===0?'sample-butter-chicken':'',
    visible:name!=='Gallery',primary:i===0?'Order Online':'',primaryLink:'ordering',secondary:i===0?'View Menu':'',secondaryLink:'menu',scope:'all',layout:'Split',align:'left',overlay:'48',alt:'Butter chicken served at Royal India Palace'}));
  const initialPages=()=>[
    ['Home','/','index.html','home'],['Menu','/menu',links.menu,'food'],['Locations','/locations',links.locations,'pin'],
    ['Reservations','/reservations',links.reservations,'calendar'],['Catering & Events','/catering-events',links.catering,'cloche'],
    ['About Us','/about-us','restaurant.html?view=about','people'],['Contact Us','/contact-us',links.contact,'headset'],
    ['Offers & Promotions','/offers','restaurant.html?view=offers','tag'],['Private Events','/private-events','restaurant.html?view=events','people'],
    ['Gift Cards','/gift-cards','restaurant.html?view=gift-cards','card'],['Privacy Policy','/privacy-policy','','link']
  ].map(([name,slug,href,glyph],index)=>({id:'page-'+index,name,slug,href,glyph,status:href?'Published':'Draft',scope:'all',language:'EN',indexing:Boolean(href),nav:index<7,
    seo:name==='Home'?'Royal India Palace | Indian Cuisine in Richmond Hill':name+' | Royal India Palace',
    description:name==='Home'?'Enjoy Indian and Indo-Chinese cuisine in Richmond Hill. Explore dining, takeout, delivery and private events.':'',image:'sample-butter-chicken',canonical:''}));
  const site=()=>store('website',()=>{
    const legacy=S.env().state().website||{};
    const sections=initialSections();
    if(legacy.headline)sections[0].heading=legacy.headline;
    if(legacy.description)sections[0].description=legacy.description;
    return {sections,template:templates[0],theme:defaultTheme(),override:false,pages:initialPages(),languages:['EN'],domain:'royalindiany.com',versions:[]};
  });
  const brandTheme=()=>{
    try { const theme=JSON.parse(localStorage.getItem('palace-owner-brand-theme')); return theme?{...defaultTheme(),...theme}:null; }
    catch{return null;}
  };
  const work=new Map();
  function edit(){
    const id=S.env().branchId();
    if(!work.has(id))work.set(id,{draft:structuredClone(site()),past:[],future:[],changed:false});
    return work.get(id);
  }
  const draft=()=>edit().draft;
  const heroOf = model => model.sections.find(row=>row.id==='section-0');
  const visibleSections=()=>draft().sections.filter(section=>section.visible&&(section.scope!=='specific'||section.locations?.includes(S.env().branchId())));
  const theme=()=>draft().override?draft().theme:edit().themeScope==='brand'?draft().theme:brandTheme()||draft().theme;
  function change(fn,refresh=true){
    const item=edit(),before=structuredClone(item.draft);
    fn(item.draft);
    if(JSON.stringify(item.draft)!==JSON.stringify(before)){
      item.past.push(before);item.future=[];item.changed=true;
      if(item.past.length>25)item.past.shift();
    }
    if(refresh)S.env().refresh();
  }
  const tabsAcross=[['website','Website Builder','monitor'],['branding','Theme & Branding','spark'],['site-settings','Pages & Content','box'],['site-settings','SEO & Meta','search','seo'],['site-settings','Domain & Hosting','link','domains'],['site-settings','Languages','people','languages'],['app','Mobile App','monitor']];
  const siteNav=(id)=>`<nav class="os-tabs suite-tabs" aria-label="Website & App">${tabsAcross.map(([key,label,glyph,view])=>`<a href="${locationUrl(key,view)}"${key===id&&(view||'')===(S.env().params().get('view')||'')?' aria-current="page"':''}>${icon(glyph)}${label}</a>`).join('')}</nav>`;
  const hex=(value,fallback)=>/^#[a-f0-9]{6}$/i.test(value)?value:fallback;
  function preview(){
    const t=theme(), hero=heroOf(draft())||initialSections()[0];
    const visible=visibleSections();
    const active=site().pages.find(item=>item.id===ui().previewPage)||site().pages[0];
    const colors=['primary','secondary','accent','background','text'].map(key=>`--site-${key}:${hex(t[key],defaultTheme()[key])}`).join(';');
    const titleFont=fonts.includes(t.heading)&&t.heading!=='System'?t.heading:'system-ui';
    const bodyFont=bodies.includes(t.body)&&t.body!=='System'?t.body:'system-ui';
    const size=Math.max(14,Math.min(20,Number(t.size)||16));
    const radius=Math.max(0,Math.min(24,Number(t.radius)||0));
    return `<div class="suite-site-surface ${esc(ui().device||'desktop')}" data-spacing="${esc(t.spacing)}" style="${colors};--site-heading:${titleFont};--site-body:${bodyFont};--site-size:${size}px;--site-radius:${radius}px">
      <header><div>${t.logo==='Palace Crest'?image('logo',''):''}<span><b>Royal India Palace</b><small>${esc(t.header||'Indian Cuisine')}</small></span></div><nav><span>Home</span><span>Menu</span><span>Catering &amp; Events</span><span>Locations</span></nav><span class="suite-preview-cta">Order Online</span></header>
      ${active?.id!=='page-0'? `<article class="suite-preview-inner"><h2>${esc(active?.name)}</h2><p>${esc(active?.body||active?.description||'Page preview')}</p>${image(active?.image)}</article>`
      : visible.map(section=>{
        if(section.id===hero.id)return `<article class="suite-hero" data-layout="${esc(section.layout)}" data-align="${esc(section.align)}">${image(section.image,section.alt)}
          <div class="suite-hero-shade" style="opacity:${Math.max(10,Math.min(78,Number(section.overlay)||48))/100}"></div><div><small>AUTHENTIC INDIAN CUISINE</small><h2>${esc(section.heading)}</h2><p>${esc(section.description)}</p><div class="suite-site-buttons">
            ${section.primary?`<a class="suite-preview-cta" href="${links[section.primaryLink]||links.menu}" target="_blank" rel="noopener" data-button="${esc(t.button)}">${esc(section.primary)} →</a>`:''}
            ${section.secondary?`<a href="${links[section.secondaryLink]||links.menu}" target="_blank" rel="noopener">${esc(section.secondary)}</a>`:''}</div></div></article>`;
        if(section.name==='Signature Dishes')return `<section class="suite-signatures"><h2>${esc(section.heading)}</h2><div>${[['Butter Chicken','sample-butter-chicken','$14.00'],['Palace Mixed Grill','sample-mixed-grill',''],['Tandoori Chicken','tandoori-chicken','$16.00']].map(([name,photo,price])=>`<article>${image(photo)}<b>${name}</b><small>${price}</small></article>`).join('')}</div></section>`;
        if(section.name==='About Us')return `<section class="suite-visit-options">${[['food','Dine-In'],['bag','Takeout'],['car','Delivery'],['calendar','Catering & Events']].map(([glyph,label])=>`<span>${icon(glyph)}<b>${label}</b></span>`).join('')}${section.description?`<p>${esc(section.description)}</p>`:''}</section>`;
        return `<section class="suite-preview-inner"><h2>${esc(section.heading)}</h2>${section.description?`<p>${esc(section.description)}</p>`:''}</section>`;
      }).join('')}
      <footer>${esc(t.footer||'Royal India Palace')}</footer></div>`;
  }
  const previewPanel=()=>panel('Website Preview',`<div id="suiteSitePreview">${preview()}</div>`,
    tabs([['desktop','Desktop','monitor'],['tablet','Tablet','monitor'],['mobile','Mobile','monitor']],ui().device||'desktop','device')+
    `<label class="field"><span class="os-sr">View Page</span><select data-site-preview-page><option value="page-0">Home</option>${site().pages.slice(1).map(item=>`<option value="${esc(item.id)}"${item.id===ui().previewPage?' selected':''}>${esc(item.name)}</option>`).join('')}</select></label>`,'suite-preview-panel');
  const section=()=>draft().sections.find(item=>item.id===ui().selected)||draft().sections[0];
  function builder(){
    const item=edit(), selected=section();
    const current=S.sub('content');
    const fields=current==='design'?field('layout','Layout',selected.layout,['Split','Banner','Text Only'])+field('align','Alignment',selected.align,[['left','Left'],['center','Center']])
      : current==='background'?field('image','Hero Image',selected.image,[['','No image'],...assets])+field('overlay','Image Shade (%)',selected.overlay,'number',{min:10,max:78})+field('alt','Image Description',selected.alt)
      : current==='advanced'?field('scope','Show For Locations',selected.scope,[['all','All Locations'],['specific','Specific Locations']])+Object.entries(S.env().branches).map(([id,label])=>checkbox('locations',label,selected.locations?.includes(id),id)).join('')
      : field('heading','Headline',selected.heading,'text',{required:true,maxlength:100})+field('description','Description',selected.description,'textarea',{maxlength:160})+
        `<div class="suite-span suite-image-setting">${image(selected.image)}${field('image','Hero Image',selected.image,[['','No image'],...assets])}</div>`+
        field('primary','Primary CTA',selected.primary)+field('primaryLink','Link To',selected.primaryLink,destinations)+field('secondary','Secondary CTA',selected.secondary)+field('secondaryLink','Link To',selected.secondaryLink,destinations)+field('scope','Show For Locations',selected.scope,[['all','All Locations'],['specific','Specific Locations']]);
    const sections=panel('Website Sections',`<p class="os-subtle">Reorder, show or hide website sections.</p><ul class="suite-section-list">${draft().sections.map((row,i)=>`<li${row.id===selected.id?' class="selected"':''}><span class="suite-order-buttons">${action('move','↑','',{'data-value':row.id+':-1',disabled:i===0,'aria-label':'Move '+row.name+' earlier'})}${action('move','↓','',{'data-value':row.id+':1',disabled:i===draft().sections.length-1,'aria-label':'Move '+row.name+' later'})}</span>${icon(i===0?'monitor':'box')}${open(row.id,row.name)}<button type="button" class="os-switch" role="switch" aria-label="Show ${esc(row.name)}" aria-checked="${row.visible}" data-suite-action="section-toggle" data-value="${esc(row.id)}"><i></i></button></li>`).join('')}</ul>${action('section-new','+ Add Section')}`);
    const editor=panel('Edit Section – '+selected.name,tabs([['content','Content'],['design','Design'],['background','Background'],['advanced','Advanced']],current,'sub')+
      form('site-section',fields,submit('Apply Section'),selected.id)+`<footer class="suite-editor-footer">${action('versions','Version History')}${action('hours','Hours')}<small>${item.draft.savedAt?'Last saved '+esc(item.draft.savedAt.slice(0,16).replace('T',' ')):'Demo draft'}</small></footer>`);
    return page('Website Template Builder','Build and manage your restaurant website with ready-to-use templates.','monitor',siteActions(),
      siteNav('website')+`<div class="suite-template-bar">${panel('Selected Template',`<label class="suite-template">${image('sample-butter-chicken')}<span><span class="os-sr">Selected template</span><select data-site-template>${templates.map(name=>`<option${name===draft().template?' selected':''}>${name}</option>`).join('')}</select>${pill('Active in preview','green')}</span></label>`)}
      ${panel('Customize', '<p>Personalize your website content, sections and design.</p><div class="suite-feature-badges">'+['Responsive Preview','SEO Settings','No Code Required'].map(label=>pill(label,'green')).join('')+'</div>')}</div><div class="suite-site-grid">${sections}${previewPanel()}${editor}</div>`);
  }
  function siteActions(){
    const item=edit();
    return pill(item.changed?'Unsaved Changes':'Saved',item.changed?'gold':'green')+action('undo','↶','',{disabled:!item.past.length,'aria-label':'Undo'})+action('redo','↷','',{disabled:!item.future.length,'aria-label':'Redo'})+
      action('preview','Preview')+action('save','Save Draft')+action('publish','Publish Demo','os-gold');
  }
  const themeTabs=[['colors','Branding & Colors','spark'],['typography','Typography','food'],['buttons','Buttons & Components','box'],['layout','Layout & Spacing','menu'],['header','Header & Footer','monitor'],['media','Images & Media','card']];
  const ratio=(left,right)=>{
    const luminance=hexValue=>[1,3,5].map((start,index)=>{
      let n=parseInt(hexValue.slice(start,start+2),16)/255;
      n=n<=.04045?n/12.92:((n+.055)/1.055)**2.4;
      return n*[.2126,.7152,.0722][index];
    }).reduce((a,b)=>a+b,0);
    const values=[luminance(left),luminance(right)].sort((a,b)=>a-b);
    return (values[1]+.05)/(values[0]+.05);
  };
  function branding(){
    edit().themeScope ||= draft().override?'branch':'brand';
    const t=theme(),group=S.tab('colors'),brand=edit().themeScope!=='branch', contrast=ratio(hex(t.background,'#fff9f3'),hex(t.text,'#1a1a1a'));
    const assetsPanel=panel('Brand Assets',`<div class="suite-brand-assets">${[['logo','Logo (Light)'],['darkLogo','Logo (Dark)'],['favicon','Favicon']].map(([key,label])=>`<article><small>${label}</small>${t[key]==='Palace Crest'?image('logo',label):empty('Asset hidden')}${action('asset',t[key]==='Palace Crest'?'Hide':'Restore','',{'data-value':key})}</article>`).join('')}</div>`);
    const colors=panel('Brand Colors',form('theme',[['primary','Primary Color'],['secondary','Secondary Color'],['accent','Accent Color'],['background','Background'],['text','Text Color']].map(([key,label])=>field(key,label,t[key],'color')).join(''),submit('Apply Colors')));
    const typography=panel('Typography',form('theme',field('heading','Heading Font',t.heading,fonts)+field('body','Body Font',t.body,bodies)+field('size','Base Font Size',t.size,['14','15','16','17','18','19','20']),submit('Apply Typography')));
    const buttons=panel('Buttons',form('theme',field('button','Button Style',t.button,['Filled','Outline'])+field('radius','Button Radius',t.radius,['0','4','8','12','16','24']),submit('Apply Buttons'))+`<span class="suite-preview-cta" style="background:${hex(t.secondary,'#edc05e')}">Order Online →</span>`);
    const controls={colors:assetsPanel+colors+typography+buttons,typography,buttons,layout:panel('Layout & Spacing',form('theme',field('spacing','Content Spacing',t.spacing,['Compact','Standard','Spacious']),submit('Apply Spacing'))),
      header:panel('Header & Footer',form('theme',field('header','Header Tagline',t.header)+field('footer','Footer Copy',t.footer),submit('Apply Header & Footer'))),
      media:assetsPanel+panel('Image Library',`<div class="suite-media-grid">${assets.map(([name,label])=>`<figure>${image(name,label)}<figcaption>${label}</figcaption></figure>`).join('')}</div>`)};
    return page('Theme & Branding','Set the look and feel of your restaurant website and app.','spark',siteActions(),
      tabs(themeTabs,group)+`<div class="suite-theme-scope"><strong>Apply To</strong>${tabs([['brand','Entire Brand (All Branches)'],['branch','This Branch Only ('+S.env().branchName()+')']],brand?'brand':'branch','theme-scope')}${action('theme-reset','Reset to Default')}</div>
      <div class="suite-site-grid suite-theme-grid"><div class="suite-stack">${controls[group]||controls.colors}</div>${previewPanel()}<div class="suite-stack">
      ${panel('Accessibility & Quality',list([['Text contrast',contrast.toFixed(1)+':1','report'],['Normal text threshold',contrast>=4.5?'Passes 4.5:1':'Review color pair','warning'],['Button visibility','Preview enabled','tag'],['Mobile responsiveness','Three preview widths','monitor']]))}
      ${panel('Brand Consistency',list([['Logo & identity',t.logo,'people'],['Color usage','Shared preview tokens','spark'],['Typography',t.heading+' / '+t.body,'food']]))}
      ${panel('Branch Customization',`<p class="notice">${draft().override?'This location can override the brand theme.':'Using the shared brand theme.'}</p>`+action('override',draft().override?'Use Brand Theme':'Enable Branch Override'))}
      ${panel('Version History',draft().versions.length?list(draft().versions.map(entry=>[entry.label,entry.at.slice(0,10),'clock'])):empty('No local versions saved.'),action('versions','View All'))}</div></div>`);
  }
  const pagesTabs=[['pages','Pages & Content','box'],['seo','SEO & Meta','search'],['domains','Domains & Hosting','link'],['languages','Languages','people']];
  function pagesScreen(){
    const data=site(), group=S.tab('pages'), current=S.sub('seo');
    const items=data.pages.filter(item=>matches(item.name,item.slug)&&(!ui().status||item.status===ui().status)&&(!ui().language||item.language===ui().language)&&(!ui().scope||item.scope===ui().scope));
    const item=choose(items);
    const update=item?panel('Page Settings & SEO – '+item.name,tabs([['content','Content'],['seo','SEO & Meta'],['advanced','Advanced']],current,'sub')+
      form('page-update',current==='content'?field('name','Page Name',item.name,'text',{required:true})+field('body','Page Content',item.body,'textarea')
        : current==='advanced'?field('scope','Branch Scope',item.scope,[['all','All Branches'],['local',S.env().branchName()]])+field('language','Language',item.language,data.languages)+checkbox('nav','Show in Navigation',item.nav)
        : field('seo','SEO Title',item.seo,'text',{required:true,maxlength:60})+field('description','Meta Description',item.description,'textarea',{maxlength:160})+
          field('slug','URL Slug',item.slug,'text',{required:true,pattern:'/([a-z0-9-]+/)*[a-z0-9-]*'})+
          `<div class="suite-span suite-search-preview"><strong>Search Preview</strong><b>${esc(item.seo)}</b><small>${esc(data.domain+item.slug)}</small><p>${esc(item.description)}</p></div>`+
          field('canonical','Canonical URL',item.canonical,'url')+field('image','Social Share Image',item.image,[['','No image'],...assets])+checkbox('indexing','Allow search engines to index this page',item.indexing),
          submit('Save Page Draft')+submit('Publish Demo','publish','os-gold'),item.id)+
      `<div class="suite-audit"><strong>Accessibility Check</strong>${list([['Page title present',item.name?'Present':'Needs attention','box'],['SEO title length',String(item.seo?.length||0)+' / 60','report'],['Navigation',item.nav?'Included':'Hidden','link']])}</div>`):empty('Select a website page.');
    const domain=panel('Domain & Hosting',list([['Primary Domain',data.domain,'link'],['Status','Configuration preview','warning'],['Hosting','Public site available','monitor'],['TLS health','Requires provider check','gear']])+
      (group==='domains'?form('domain',field('domain','Domain Name',data.domain,'text',{required:true,pattern:'[A-Za-z0-9.-]+\\.[A-Za-z]{2,}'}),submit('Save Domain Draft')):''));
    const languages=panel('Language Coverage',`<ul class="suite-language-list">${data.languages.map(lang=>{const n=data.pages.filter(item=>item.language===lang&&item.status==='Published').length;return `<li><b>${esc(lang)}</b><progress max="${Math.max(1,data.pages.length)}" value="${n}"></progress><small>${n}/${data.pages.length} published pages</small></li>`;}).join('')}</ul>${action('language','+ Add Language')}`);
    return page('Website Pages, Domains, Languages & SEO','Manage website pages, search settings, domains and multilingual content.','monitor',
      action('preview','Preview Website')+link('index.html','Open Live Site')+action('page-publish-all','Publish Demo Changes','os-gold'),
      tabs(pagesTabs,group)+metrics([['Total Pages',data.pages.length,'box','purple'],['Published',data.pages.filter(item=>item.status==='Published').length,'plus','green'],
        ['Drafts',data.pages.filter(item=>item.status==='Draft').length,'food','orange'],['Languages',data.languages.join(', '),'people','purple']])+
      (group==='domains'||group==='languages'?`<div class="suite-split">${domain}${languages}</div>`:
      `<div class="suite-split"><div class="suite-stack">${panel('Website Pages',filters('Search pages by name or slug…',[['status','All Status',['Draft','Published']],['language','All Languages',data.languages],['scope','All Branches',[['all','Brand'],['local','Current branch']]]])+
        table(['Page Name','Slug','Language','Branch Scope','Status','Actions'],items.map(row=>({id:row.id,cells:[open(row.id,row.name),esc(row.slug),pill(row.language,'purple'),row.scope==='all'?'All Branches':esc(S.env().branchName()),pill(row.status,row.status==='Published'?'green':'gold'),row.href?link(row.href,'Open'):'—']})),{limit:10}),action('reorder','Reorder Navigation')+action('page-new','+ Add Page','os-primary'))}<div class="suite-split equal">${domain}${languages}</div></div><aside>${update}</aside></div>`));
  }
  function saveSite(publish=false){
    const state=site(),item=edit();
    if(publish&&(!heroOf(item.draft)?.heading.trim()||ratio(hex(theme().background,'#fff9f3'),hex(theme().text,'#1a1a1a'))<4.5)){
      S.env().say('Add a hero headline and use a text contrast of at least 4.5 to 1 before publishing.');return;
    }
    const label=publish?'Published to demo':'Draft saved';
    const when=new Date().toISOString();
    const snapshot={sections:structuredClone(item.draft.sections),theme:structuredClone(item.draft.theme),template:item.draft.template,override:item.draft.override};
    Object.assign(state,snapshot,{savedAt:when});
    state.versions=[{label,at:when,snapshot},...state.versions].slice(0,8);
    if(S.env().params().get('page')==='branding'&&item.themeScope==='brand'){
      try{localStorage.setItem('palace-owner-brand-theme',JSON.stringify(item.draft.theme));}catch{S.env().say('Brand theme storage is unavailable.');}
    }
    item.draft=structuredClone(state);item.changed=false;
    save(label);
  }
  function showPreview(){
    modal('Website Preview',preview());
  }
  function actions(cmd,value){
    const item=edit(), state=site();
    if(cmd==='device'){ui().device=value;S.env().refresh();}
    if(cmd==='move'){
      const [id,step]=value.split(':');
      change(site=>{const index=site.sections.findIndex(row=>row.id===id);const next=index+Number(step);if(next>=0&&next<site.sections.length){const [row]=site.sections.splice(index,1);site.sections.splice(next,0,row);}});
    }
    if(cmd==='section-toggle')change(site=>{const row=site.sections.find(row=>row.id===value);if(row)row.visible=!row.visible;});
    if(cmd==='section-new')modal('Add Website Section',form('section-new',field('name','Section Title','','text',{required:true}),submit('Add Section')));
    if(cmd==='theme-scope'){item.themeScope=value;S.env().refresh();}
    if(cmd==='theme-reset')change(site=>{site.theme=defaultTheme();});
    if(cmd==='override')change(site=>{site.override=!site.override;if(site.override)site.theme=structuredClone(brandTheme()||site.theme);});
    if(cmd==='asset')change(site=>{site.theme[value]=site.theme[value]==='Palace Crest'?'Hidden':'Palace Crest';});
    if(cmd==='preview')showPreview();
    if(cmd==='hours'){
      const state=S.env().state();
      modal('Branch Hours',form('site-hours',field('open','Opening Time',state.hoursOpen,'time',{required:true})+
        field('close','Closing Time',state.hoursClose,'time',{required:true}),submit('Save Draft Hours'))+
        (state.tomorrowHours?`<p class="notice">Draft exception · ${esc(state.tomorrowHours.date)} · ${esc(state.tomorrowHours.opens)}–${esc(state.tomorrowHours.closes)}</p>`:''));
    }
    if(cmd==='save')saveSite();
    if(cmd==='publish')modal('Publish Demo Website','<p>Publish this draft to the local review workspace.</p>'+form('publish-site','',submit('Confirm Demo Publish')));
    if(cmd==='undo'||cmd==='redo'){
      const source=cmd==='undo'?item.past:item.future, destination=cmd==='undo'?item.future:item.past;
      if(source.length){destination.push(item.draft);item.draft=source.pop();item.changed=true;S.env().refresh();}
    }
    if(cmd==='versions')modal('Version History',state.versions.length?`<ul class="suite-list">${state.versions.map((entry,i)=>`<li><span>${esc(entry.label)}</span><b>${esc(entry.at.slice(0,16).replace('T',' '))}</b>${action('restore','Restore','',{'data-value':i})}</li>`).join('')}</ul>`:empty('Save a draft to start local version history.'));
    if(cmd==='restore'){
      const snapshot=state.versions[Number(value)]?.snapshot;
      if(snapshot){close();change(site=>Object.assign(site,structuredClone(snapshot)));}
    }
    if(cmd==='page-new')modal('Add Page',form('page-new',field('name','Page Name','','text',{required:true})+field('slug','URL Slug','','text',{required:true,pattern:'/([a-z0-9-]+/)*[a-z0-9-]*'}),submit('Create Page Draft')));
    if(cmd==='language')modal('Add Language',form('language',field('language','Language','FR',[['FR','French'],['HI','Hindi'],['PA','Punjabi'],['ES','Spanish']]),submit('Add Language')));
    if(cmd==='reorder')modal('Reorder Navigation',`<ul class="suite-list">${state.pages.filter(page=>page.nav).map(row=>`<li><span>${esc(row.name)}</span>${action('nav-up','Move Up','',{'data-value':row.id})}</li>`).join('')}</ul>`);
    if(cmd==='nav-up'){
      const i=state.pages.findIndex(row=>row.id===value);
      if(i>1){[state.pages[i-1],state.pages[i]]=[state.pages[i],state.pages[i-1]];save('Navigation order updated.');}
      actions('reorder');
    }
    if(cmd==='page-publish-all')modal('Publish Demo Pages','<p>Publish completed page drafts in the review catalog. Drafts missing a title or slug stay in draft.</p>'+form('publish-pages','',submit('Confirm Demo Publish')));
  }
  function handle(name,data,mode,element){
    const values=Object.fromEntries(data), id=element.dataset.id, state=site();
    if(name==='site-section'){change(site=>Object.assign(site.sections.find(row=>row.id===id),values,ui().sub==='advanced'?{locations:data.getAll('locations')}:{}));}
    if(name==='theme')change(site=>Object.assign(site.theme,values));
    if(name==='section-new'){
      const id=S.uid('section');close();
      change(site=>site.sections.push({...initialSections()[1],id,name:values.name,heading:values.name}));
      ui().selected=id;S.env().refresh();
    }
    if(name==='publish-site'){close();saveSite(true);}
    if(name==='site-hours'){
      if(values.open===values.close){S.env().error('Opening and closing times must differ.');return;}
      const state=S.env().state();state.hoursOpen=values.open;state.hoursClose=values.close;
      close();save('Branch hours saved in this demo.');
    }
    if(name==='page-new'||name==='page-update'){
      const existing=state.pages.find(row=>row.id===id);
      const slug=values.slug||existing?.slug;
      const language=values.language||existing?.language||'EN';
      if(state.pages.some(row=>row.id!==id&&row.slug===slug&&row.language===language)){
        S.env().say('That URL slug already exists in this language.');return;
      }
      const row=existing||{id:S.uid('page'),scope:'all',language:'EN',glyph:'box',indexing:false};
      Object.assign(row,values,{status:mode==='publish'?'Published':'Draft'});
      if(ui().sub==='seo'||!ui().sub){if(name==='page-update'&&'seo' in values)row.indexing=data.has('indexing');}
      if(ui().sub==='advanced')row.nav=data.has('nav');
      if(!existing)state.pages.push(row);
      log(row,mode==='publish'?'Published to demo':'Page draft saved');
      ui().selected=row.id;close();save('Website page saved.');
    }
    if(name==='domain'){state.domain=values.domain.toLowerCase();save('Domain draft saved.');}
    if(name==='language'){if(!state.languages.includes(values.language))state.languages.push(values.language);close();save('Language added to the demo workspace.');}
    if(name==='publish-pages'){
      state.pages.filter(row=>row.status==='Draft'&&row.name&&row.slug&&(row.body||row.description)).forEach(row=>{row.status='Published';log(row,'Published to demo');});
      close();save('Completed demo pages published.');
    }
  }
  function changeControl(control){
    if(control.matches('[data-site-template]'))change(site=>{
      site.template=control.value;
      if(control.value===templates[1])Object.assign(heroOf(site),{image:'tables-mural',layout:'Banner'});
      if(control.value===templates[2])Object.assign(heroOf(site),{image:'galaxy2',layout:'Banner'});
      if(control.value===templates[0])Object.assign(heroOf(site),{image:'sample-butter-chicken',layout:'Split'});
    });
    if(control.matches('[data-site-preview-page]')){ui().previewPage=control.value;S.env().refresh();}
  }
  S.register('website',{title:'Website Template Builder',render:builder,act:actions,submit:handle,change:changeControl});
  S.register('branding',{title:'Theme & Branding',render:branding,act:actions,submit:handle,change:changeControl});
  S.register('site-settings',{title:'Website Pages, Domains, Languages & SEO',render:pagesScreen,act:actions,submit:handle,change:changeControl});
})();
