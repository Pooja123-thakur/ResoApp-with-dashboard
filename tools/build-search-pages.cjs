// Run with node tools/build-search-pages.cjs after editing the menu, events or search copy.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '..'));
require('../assets/js/shared/restaurant-data.js');
require('../assets/js/website/restaurant-event-catalog.js');
const data = globalThis.RestaurantData;
const meta = require('../content/search-pages.json');
const base = data.site;
const url = key => base + (key === 'home' ? '' : key + '/');
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const restaurant = {
  '@context':'https://schema.org', '@type':'Restaurant', '@id':base+'#restaurant',
  name:data.name, url:base, telephone:data.branches[0].phone, email:data.branches[0].email,
  image:base+'resimages/rip/hall-banquet.webp', servesCuisine:['Indian','Indo-Chinese'],
  address:{'@type':'PostalAddress',streetAddress:'118-06 Atlantic Ave',addressLocality:'South Richmond Hill',addressRegion:'NY',postalCode:'11419',addressCountry:'US'},
  openingHours:'Mo-Su 11:30-23:00', hasMenu:url('food-menu'), sameAs:data.social.map(pair=>pair[1])
};
function head(key) {
  const [title,description] = meta[key];
  const image = base+'resimages/rip/'+(['food-menu','drink-menu','catering'].includes(key)?'dishes-wine':'hall-banquet')+'.webp';
  const tags = {title,description,image,url:url(key),type:'website',site_name:data.name};
  return [`<title>${esc(title)}</title>`,`<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${url(key)}">`,
    ...Object.entries(tags).map(([k,v])=>`<meta property="og:${k}" content="${esc(v)}">`),
    ...Object.entries({card:'summary_large_image',title,description,image}).map(([k,v])=>`<meta name="twitter:${k}" content="${esc(v)}">`),
    key==='home' ? `<script type="application/ld+json">${JSON.stringify(restaurant)}</script>` : ''
  ].join('\n');
}
const home = fs.readFileSync('index.html','utf8');
fs.writeFileSync('index.html',home.replace(/<title>[^]*?(?=<link rel="stylesheet")/,()=>head('home')+'\n'));
const link = (href,label)=>`<a href="${esc(href)}">${esc(label)}</a>`;
const widget = (kind,label)=>link('https://tmt.spotapps.co/'+kind+'?spot_id=792595',label);
const call = link('tel:+17188461800','(718) 846-1800');
const email = link('mailto:royalindiamgmt@gmail.com','royalindiamgmt@gmail.com');
const section = (name,body)=>`<section><h2>${esc(name)}</h2>${body}</section>`;
const item = (name,detail,price='')=>`<article><h3>${esc(name)}<span>${esc(price)}</span></h3>${detail?'<p>'+detail+'</p>':''}</article>`;
function menu(rows) {
  return [...new Set(rows.map(x=>x.category))].map(cat=>section(data.categories[cat]?.[0] || {beer:'Beer',wine:'Wine',spirits:'Spirits'}[cat],
    rows.filter(x=>x.category===cat).map(x=>item(x.name.replace(/\((\d)\)$/, '($1 pc)'),esc(x.description||''),x.price==null?'Ask for price':'$'+(x.price/100).toFixed(2))).join(''))).join('');
}
const vendors = [
  ['POParazzi Balloons','Balloon décor and arches','poparazziballoons.com','','347-204-5252'],
  ['Magical Events Decorations','Event décor','','magicaleventsdecorations'],
  ['TLC Entertainment & Event Group','LED party robot, hora loca and DJ services with Adrian','tlcdjs.com','tlcent','516-414-0914'],
  ['Blue Elephant Decor','Indian wedding mandaps','blueelephantdecors.com','blueelephantdecor','516-675-7244'],
  ['DJ Krish Entertainment','Indian DJ and lighting','djkrish.com','djkrishny','917-400-7761']
];
const pages = {
  'food-menu':['Restaurant menu', link('../#menu-book','Explore the menu')+' · '+link('../content/royal-india-palace-menu.pdf','Download PDF')+' · '+link('https://royalindiapalace.cloveronline.com/','Order online'),menu(data.dishes.filter(x=>x.category!=='bar'))],
  'drink-menu':['Drink menu','Beverages at Royal India Palace',menu([...data.dishes.filter(x=>x.category==='bar'),...data.barList])],
  menus:['Preferred décor vendors','Contact a vendor directly for availability and prices.',vendors.map(([name,line,site,ig,tel])=>item(name,[line,site&&link('https://'+site,site),ig&&link('https://www.instagram.com/'+ig,'@'+ig),tel&&link('tel:+1'+tel.replaceAll('-',''),tel)].filter(Boolean).join(' · '))).join('')],
  events:['Upcoming events','Join us from 11 AM to 11 PM. '+link('../final-pages.html?view=events','Explore events'),`<div id="filters" hidden><label>Month<select id="month"><option value="">All months</option></select></label>
<label>View<select id="event-view"><option value="agenda">Agenda</option><option value="pinboard">Pinboard</option><option value="calendar">Calendar</option></select></label></div>
<div id="calendar"></div><div id="agenda">`+data.events.map(x=>item(x.title,`<time datetime="${x.date}">${new Date(x.date+'T12:00Z').toLocaleDateString('en-US',{dateStyle:'full',timeZone:'America/New_York'})}</time> · 11 AM – 11 PM`)).join('')+'</div><script defer src="../assets/js/website/guide-events.js"></script>'],
  catering:['Indian catering',widget('catering','Request pickup and pricing'),item('Half pan','Serves about 20–35 people.')+item('Full pan','Serves 60 or more.')+item('Planning your order','The pickup form accepts 25–200 guests. Call for other group sizes or to ask about delivery.')],
  party:['Group reservations & private parties',widget('private-parties','Send a party inquiry'),item('Celebrate in Queens','Plan a wedding, Sweet 16, birthday, shower, business meeting or cultural celebration with in-house Indian catering or your own food. The group form accepts 20–300 guests. For larger events, contact the venue.')],
  'event-space':['Banquets & event spaces',link('../final-pages.html?view=banquets','Explore the halls')+' · '+link('#availability','Check availability'),data.venues.map(x=>item(x.name,esc(x.amenities.join(' · ')),'≈ '+x.capacity+' guests')).join('')+fs.readFileSync('content/availability.html','utf8')],
  'ballroom-packages':['Ballroom packages',link('../event-space/#availability','Request availability'),item('Included with the room','Round tables and chairs, white tablecloths, napkins in your choice of color, plates, silverware, glassware, serving utensils, buffet setup and warmers, soda, ice, setup and cleanup. Ask about waitstaff, bar staff and buffet attendants during your tour.')+section('Four-hour bar service','Two-hour minimum. Call for rates for other durations.'+globalThis.RestaurantEventCatalog.bars.map(b=>item(b.name,esc(b.line),'$'+b.rate/100+' per guest')).join(''))],
  'accessibility-page-01':['Accessibility statement','For help using our website during business hours, call '+call+'.',item('Our goal','We aim to meet Level AA of the Web Content Accessibility Guidelines. We encourage our partners to make their ordering, booking and social platforms accessible, though we have limited control over their websites.')+item('Feedback','Please tell us about barriers you encounter at '+email+'. We aim to respond within two business days.')]
};
const nav = Object.entries(pages).map(([key,[name]])=>link('../'+key+'/',name)).join(' ');
for (const [key,[name,intro,body]] of Object.entries(pages)) {
  fs.mkdirSync(key,{recursive:true});
  fs.writeFileSync(key+'/index.html',`<!doctype html>
<html lang="en-US"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head(key)}
<link rel="stylesheet" href="../assets/css/website/restaurant-guide.css"></head>
<body><header><a href="../"><img src="../resimages/rip/logo.webp" width="112" height="81" alt="Royal India Palace home"></a>
<p>South Richmond Hill · Queens</p></header>
<main><h1>${esc(name)}</h1><p>${intro}</p>${body}</main>
<footer>Royal India Palace · 118-06 Atlantic Ave, South Richmond Hill, NY 11419<br>
Open daily 11:30 AM – 11 PM · ${call} · ${email}
<nav aria-label="Explore Royal India Palace">${link('../','Home')} ${nav}</nav></footer></body></html>\n`);
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(meta).map(k=>'  <url><loc>'+url(k)+'</loc></url>').join('\n')+'\n</urlset>\n');
