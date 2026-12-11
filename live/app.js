import {renderArchive,clearArchive} from '../renderer/renderer.js';
const $=id=>document.getElementById(id);
let key='',archive=null,signature='',busy=false,windowSince=null;
try{key=sessionStorage.getItem('mv-key')||'';const t=localStorage.getItem('tm-theme');if(['light','dark','coffee'].includes(t))$('theme').value=t;}catch{}
document.documentElement.dataset.tmTheme=$('theme').value;
function message(s){$('message').textContent=s;}
function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
async function api(path,method='GET',body){const r=await fetch('./api/v1/'+path,{method,headers:{Authorization:'Bearer '+key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});if(r.status===401){logout();throw Error('Access key required or invalid');}if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(d.error||'HTTP '+r.status);}return r.json();}
function logout(){key='';try{sessionStorage.removeItem('mv-key');}catch{}$('session').hidden=true;$('login').hidden=false;archive=null;signature='';clearArchive($('dashboard'));$('export').disabled=true;}
function action(label,fn){const b=el('button',label);b.type='button';b.addEventListener('click',async()=>{try{await fn();await refresh(true);}catch(e){message(e.message);}});return b;}
function sources(items){const root=$('sources');root.replaceChildren();for(const s of items){const p=el('div');p.className='mv-panel';p.append(el('strong',s.name+' · '+s.url),el('p',s.enabled?(s.last_error||s.last_success||'Waiting for first synchronization'):'Disabled'),action(s.enabled?'Disable':'Enable',()=>api('sources/'+s.id,'PATCH',{enabled:!s.enabled})),action('Remove',()=>{if(confirm('Remove source? Archived experiments will be retained.'))return api('sources/'+s.id,'DELETE');}));root.append(p);}}
async function refresh(force=false){
  if(!key||busy)return;busy=true;
  try{
    const [s,e]=await Promise.all([api('sources'),api('experiments')]);
    $('session').hidden=false;$('login').hidden=true;sources(s.sources);
    const select=$('experiments'),prev=select.value;
    select.replaceChildren(...e.experiments.map(x=>{const o=el('option',x.title+' ('+x.count+' samples)');o.value=x.id;return o;}));
    if(e.experiments.some(x=>x.id===prev))select.value=prev;
    const selected=e.experiments.find(x=>x.id===select.value);
    if(!selected){$('dashboard').textContent='No experiments yet.';$('export').disabled=true;archive=null;signature='';return;}
    const span=Number($('range').value);
    windowSince=span>0&&selected.latest!==null?selected.latest-span*60*1000:null;
    const next=JSON.stringify([selected,span]);
    if(force||signature!==next){
      archive=await api('archives/'+encodeURIComponent(selected.id)+(windowSince!==null?'?since_ms='+windowSince:''));renderArchive($('dashboard'),archive,{sinceMs:windowSince});signature=next;$('export').disabled=false;
    }
    message('Last checked '+new Date().toLocaleTimeString());
  }catch(e){message(e.message);$('export').disabled=true;}finally{busy=false;}
}
$('login').addEventListener('submit',e=>{e.preventDefault();key=$('key').value;$('key').value='';try{sessionStorage.setItem('mv-key',key);}catch{}refresh(true);});
$('signout').addEventListener('click',logout);
$('refresh').addEventListener('click',()=>refresh(true));
$('experiments').addEventListener('change',()=>refresh(true));
$('range').addEventListener('change',()=>refresh(true));
$('theme').addEventListener('change',()=>{document.documentElement.dataset.tmTheme=$('theme').value;try{localStorage.setItem('tm-theme',$('theme').value);}catch{}if(archive)renderArchive($('dashboard'),archive,{sinceMs:windowSince});});
$('source-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);try{await api('sources','POST',Object.fromEntries(f));e.target.reset();await refresh(true);}catch(e){message(e.message);}});
$('export').addEventListener('click',async()=>{if(!archive||!confirm('Download the complete archive for private use? Review and redact before publishing.'))return;try{const full=await api('archives/'+encodeURIComponent(archive.experiment_id));const u=URL.createObjectURL(new Blob([JSON.stringify(full,null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download=full.experiment_id+'.json';a.click();URL.revokeObjectURL(u);}catch(e){message(e.message);}});
refresh();setInterval(()=>refresh(),30000);
