// Shared shell: published pages, archive gallery and live server.
{
const SITE=[
  {id:'bilinear',name:'Bilinear',pages:[
    ['index','Introduction'],['glossary','Glossary'],['gallery','Scheme gallery'],['records','Records'],['live-catalog','Live catalog'],['structured-6x6','Structured 6×6'],['octonions','Octonions, rank 25'],['octonions-24','Octonions, rank 24']]},
  {id:'flip-graph',name:'Flip graph',pages:[
    ['index','Introduction'],['search-tree','Search tree'],['search','How the search runs']]},
  {id:'erdos-gyarfas',name:'Erdős–Gyárfás',pages:[
    ['index','Introduction'],['small-graphs','Small graphs'],['cubic-bipartite','Cubic bipartite'],['censuses','Cubic censuses'],['tutte-coxeter','Tutte–Coxeter lifts']]}];
window.MV_SITE=SITE;
const root=document.documentElement,body=document.body,base=(body.dataset.root||'.')+'/';
const mode=body.dataset.shell||'public';
const [tid,pid]=(body.dataset.page||'home').split('/');
const T=SITE.find(t=>t.id===tid);
const href=(t,p)=>base+t+'/'+(p==='index'?'':p+'.html');
const pages=[
  {url:'#dashboard',label:'Dashboard',view:'dashboard',current:true},
  {url:'#sessions',label:'Sessions',view:'sessions',count:'nav-sessions'},
  {url:'#experiments',label:'Experiments',view:'experiments',count:'nav-experiments'},
  {url:'#sources',label:'Sources',view:'sources',count:'nav-sources'}
];
const themes=['Light','Dark','Coffee'];
const settings=mode==='live'||mode==='gallery';
const gear='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9.5 2h5l.5 3 2 1 2.5-1.5 2.5 4-2.5 2v3l2.5 2-2.5 4L17 18l-2 1-.5 3h-5L9 19l-2-1-2.5 1.5-2.5-4 2.5-2v-3L2 8.5l2.5-4L7 6l2-1z"/><circle cx="12" cy="12" r="3"/></svg>';
// All navigation labels and URLs are repository-owned constants.
function navItem({url,label,current,view,count}) {
  return `<li><a class="tm-nav__item" href="${url}"${current?' aria-current="page"':''}${view?' data-view="'+view+'"':''}><span class="tm-nav__label">${label}</span>${count?'<span class="mv-nav-count" id="'+count+'">—</span>':''}</a></li>`;
}
const top=mode==='live'?[]:SITE.map(t=>({url:href(t.id,'index'),label:t.name,current:T&&t.id===T.id}));
const list=mode==='live'?pages:mode==='gallery'?[{url:base,label:'Published results'},{url:'./',label:'Dashboard examples',current:true}]:T?T.pages.map(([p,label])=>({url:href(T.id,p),label,current:p===pid})):SITE.map(t=>({url:href(t.id,'index'),label:t.name}));
const section=mode==='live'?'Workspace':mode==='gallery'?'Dashboards':T?T.name:'Topics';
document.getElementById('topbar').innerHTML=`
  <a class="tm-brand" href="${mode==='live'?'#dashboard':base}"><span class="tm-brand__mark" aria-hidden="true">MV</span><span class="brand-text">Machina Visualis</span></a>
  ${top.length?'<ul class="tm-nav topnav" aria-label="Topics">'+top.map(navItem).join('')+'</ul>':''}
  <span class="mv-shell-spacer"></span>
  ${mode==='live'?'':'<a class="topbar-link hide-sm" href="https://github.com/hipotures/conjectures">Papers and data</a>'}
  ${mode==='live'?'<select id="range" class="tm-select tm-input--sm mv-global-range" aria-label="Chart time window" title="Chart time window"><option value="15">15m</option><option value="60">1h</option><option value="360" selected>6h</option><option value="1440">24h</option><option value="0">All</option></select>':''}
  <fieldset class="tm-segmented tm-segmented--sm${mode==='live'?'':' hide-sm'}" id="themes" aria-label="Theme"><legend class="tm-sr-only">Theme</legend>
    ${themes.map(l=>`<label class="tm-segmented__option"><input type="radio" name="tm-theme" value="${l.toLowerCase()}">${l}</label>`).join('')}
  </fieldset>
  ${settings?`<button class="tm-btn tm-btn--ghost tm-btn--icon mv-settings-top" type="button" aria-label="Settings" aria-haspopup="dialog" data-tm-tip="Settings" data-mv-settings>${gear}</button>`:''}`;
document.getElementById('rail').innerHTML=`<div class="tm-nav__section tm-label">${section}</div>
  <ul class="tm-nav">${list.map(navItem).join('')}</ul>
  ${settings?`<button class="tm-btn tm-btn--ghost mv-settings-rail" type="button" aria-haspopup="dialog" data-mv-settings>${gear} Settings</button>`:''}`;
if(settings){
  const browserZone=new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zones=new Set(['Europe/Warsaw',...(Intl.supportedValuesOf?.('timeZone')||[])]);
  const storageKey='mv-time-zone';
  let choice='UTC';
  try{
    const saved=localStorage.getItem(storageKey);
    if(saved==='local'||zones.has(saved))choice=saved;
  }catch{}
  root.dataset.mvTimeZone=choice==='local'?browserZone:choice;

  const dialog=document.createElement('dialog');
  dialog.className='tm-dialog';
  dialog.setAttribute('aria-labelledby','mv-settings-title');
  // Keep the native picker here. The Mechanics fallback appends its list
  // outside the modal, where the browser makes it inert.
  dialog.innerHTML=`
    <header class="tm-dialog__head"><h2 class="tm-dialog__title" id="mv-settings-title">Settings</h2></header>
    <div class="tm-dialog__body">
      <div class="tm-field">
        <label class="tm-label" for="mv-time-zone">Time zone</label>
        <select class="tm-select" id="mv-time-zone" aria-describedby="mv-time-zone-hint" data-tm-enhanced autofocus></select>
        <small class="tm-field__hint" id="mv-time-zone-hint">Used for dashboard times. Saved in this browser.</small>
      </div>
    </div>
    <form method="dialog" class="tm-dialog__foot"><button class="tm-btn">Done</button></form>`;
  const select=dialog.querySelector('select');
  select.add(new Option('UTC','UTC'));
  select.add(new Option('Browser time zone ('+browserZone+')','local'));
  for(const zone of [...zones].sort())select.add(new Option(zone,zone));
  select.value=choice;
  select.addEventListener('change',()=>{
    choice=select.value;
    root.dataset.mvTimeZone=choice==='local'?browserZone:choice;
    try{localStorage.setItem(storageKey,choice)}catch{}
    document.dispatchEvent(new CustomEvent('mv:timezonechange'));
  });
  body.append(dialog);
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  document.querySelectorAll('[data-mv-settings]').forEach(button=>{
    button.addEventListener('click',()=>dialog.showModal());
  });
}
if(mode==='public'){
  const foot=document.createElement('p');foot.className='tm-meta foot';
  foot.innerHTML='Figures for the results published in <a class="tm-link" href="https://github.com/hipotures/conjectures">hipotures/conjectures</a>, with papers, data, code and Lean proofs. Source of this site: <a class="tm-link" href="https://github.com/hipotures/machina-visualis">hipotures/machina-visualis</a>.';
  document.getElementById('main').appendChild(foot);
}
function setTheme(t,save=false){
  if(!themes.some(l=>l.toLowerCase()===t))return;
  root.setAttribute('data-tm-theme',t);
  document.querySelectorAll('input[name=tm-theme]').forEach(i=>i.checked=i.value===t);
  if(save){
    try{localStorage.setItem('tm-theme',t)}catch(e){}
    document.dispatchEvent(new CustomEvent('mv:themechange',{detail:t}));
  }
}
let initial=new URLSearchParams(location.search).get('theme');
try{initial=initial||localStorage.getItem('tm-theme')}catch(e){}
if(!themes.some(l=>l.toLowerCase()===initial))initial=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
setTheme(initial);
document.getElementById('themes').addEventListener('change',e=>setTheme(e.target.value,true));
}
