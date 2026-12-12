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
  {url:'#experiments',label:'Experiments',view:'experiments',count:'nav-experiments'},
  {url:'#sources',label:'Sources',view:'sources',count:'nav-sources'}
];
const themes=['Light','Dark','Coffee'];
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
  <fieldset class="tm-segmented tm-segmented--sm${mode==='live'?'':' hide-sm'}" id="themes" aria-label="Theme"><legend class="tm-sr-only">Theme</legend>
    ${themes.map(l=>`<label class="tm-segmented__option"><input type="radio" name="tm-theme" value="${l.toLowerCase()}">${l}</label>`).join('')}
  </fieldset>`;
document.getElementById('rail').innerHTML=`<div class="tm-nav__section tm-label">${section}</div>
  <ul class="tm-nav">${list.map(navItem).join('')}</ul>`;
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
