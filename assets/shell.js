// Site shell: fills the topbar and the sidebar of every page from one site map, and keeps the theme.
// A page declares itself with <body data-page="topic/page" data-root="relative path to the site root">.
{
const SITE=[
  {id:'bilinear',name:'Bilinear',note:'Matrix and octonion products with fewer multiplications.',pages:[
    ['index','Introduction'],['gallery','Scheme gallery'],['records','Records'],['structured-6x6','Structured 6×6'],['octonions','Octonions']]},
  {id:'flip-graph',name:'Flip graph',note:'How the schemes are found: walks on a graph of schemes.',pages:[
    ['index','Introduction'],['search-tree','Search tree'],['search','How the search runs']]},
  {id:'erdos-gyarfas',name:'Erdős–Gyárfás',note:'Graphs without cycles whose length is a power of two.',pages:[
    ['index','Introduction'],['small-graphs','Small graphs'],['cubic-bipartite','Cubic bipartite'],['censuses','Cubic censuses'],['tutte-coxeter','Tutte–Coxeter lifts']]}];
window.MV_SITE=SITE;
const root=document.documentElement,body=document.body,base=(body.dataset.root||'.')+'/';
const [tid,pid]=(body.dataset.page||'home').split('/');
const T=SITE.find(t=>t.id===tid);
const href=(t,p)=>base+t+'/'+(p==='index'?'':p+'.html');
const cur=' aria-current="page"';
document.getElementById('topbar').innerHTML=`
  <a class="tm-brand" href="${base}"><span class="tm-brand__mark" aria-hidden="true">MV</span><span class="brand-text">Machina Visualis</span></a>
  <ul class="tm-nav topnav" aria-label="Topics">${SITE.map(t=>`<li><a class="tm-nav__item" href="${href(t.id,'index')}"${T&&t.id===T.id?cur:''}><span class="tm-nav__label">${t.name}</span></a></li>`).join('')}</ul>
  <span style="flex:1"></span>
  <a class="topbar-link hide-sm" href="https://github.com/hipotures/conjectures">Papers and data</a>
  <fieldset class="tm-segmented tm-segmented--sm hide-sm" id="themes" aria-label="Theme"><legend class="tm-sr-only">Theme</legend>
    ${['Light','Dark','Coffee'].map(l=>`<label class="tm-segmented__option"><input type="radio" name="tm-theme" value="${l.toLowerCase()}">${l}</label>`).join('')}
  </fieldset>`;
const list=T?T.pages.map(([p,l])=>[href(T.id,p),l,p===pid]):SITE.map(t=>[href(t.id,'index'),t.name,false]);
document.getElementById('rail').innerHTML=`<div class="tm-nav__section tm-label">${T?T.name:'Topics'}</div>
  <ul class="tm-nav">${list.map(([u,l,c])=>`<li><a class="tm-nav__item" href="${u}"${c?cur:''}><span class="tm-nav__label">${l}</span></a></li>`).join('')}</ul>
  <p class="tm-meta side-note" data-tm-desktop-only>${T?T.note:'Interactive figures for results on open problems.'}</p>`;
const foot=document.createElement('p');foot.className='tm-meta foot';
foot.innerHTML='Figures for the results published in <a class="tm-link" href="https://github.com/hipotures/conjectures">hipotures/conjectures</a>, with papers, data, code and Lean proofs. Source of this site: <a class="tm-link" href="https://github.com/hipotures/machina-visualis">hipotures/machina-visualis</a>.';
document.getElementById('main').appendChild(foot);
function setTheme(t,save){
  root.setAttribute('data-tm-theme',t);
  document.querySelectorAll('input[name=tm-theme]').forEach(i=>i.checked=i.value===t);
  if(save)try{localStorage.setItem('tm-theme',t)}catch(e){}
}
setTheme(root.getAttribute('data-tm-theme')||'light');
document.getElementById('themes').addEventListener('change',e=>setTheme(e.target.value,true));
}
