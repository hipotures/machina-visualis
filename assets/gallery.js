// Scheme gallery: loads data/bilinear/index.json and any scheme file, rebuilds its tensor from the
// definition, checks the scheme exactly and draws panels (a)-(d) with the factor barcode.
{
const {LINGER,load,termCells,pol,symIdx,esc,vr,lin,render,setup,C,css,mix,V,onRedraw,redraw}=window.MV;
const $=id=>document.getElementById(id);
const DATA=(document.body.dataset.root||'.')+'/data/bilinear/';
const GH='https://github.com/hipotures/machina-mundi/blob/main/results/';
const FEATURED=[
 {path:'octonion-multiplication-rank-25/oct_r25_z12',tab:'Octonions · 25',title:'Octonion multiplication, rank 25 over ℤ[½]',
  sub:'Product of two octonions x = Σ a<sub>i</sub>e<sub>i</sub>, y = Σ b<sub>j</sub>e<sub>j</sub> with 25 multiplications instead of 64. Jain (2026) proved 18 ≤ R ≤ 25 over ℝ with a rank-25 decomposition known only numerically; the best explicit algorithm before used 30 (Cariow–Cariowa). This scheme is explicit, with coefficients 0, ±½, ±1, ±2.',
  prev:[['64','naive'],['30','previous explicit']]},
 {path:'structured-matrix-products-n4-10/kk-555-r45-zt',tab:'kk5 · 45',title:'Skew × skew 5×5, rank 45 over ℤ',
  sub:'C = AB with A and B skew-symmetric (10 parameters each, zero diagonal) and C a general 5×5 matrix, coefficients only −1, 0, +1. The best published scheme (flip-cpd catalog, ISSAC 2026) has rank 48 over ℤ and ℚ.',
  prev:[['80','naive'],['48','published']]},
 {path:'structured-matrix-products-n4-10/sw-444-r33-zt',tab:'sw4 · 33',title:'Symmetric × w 4×4, rank 33 over ℤ',
  sub:'C = AB with A symmetric and B of kind w (free on and above the diagonal, negated mirror below), coefficients only −1, 0, +1. Published schemes: 35 over ℤ, 31 over ℚ (flip-cpd catalog, ISSAC 2026).',
  prev:[['35','published over ℤ'],['31','published over ℚ']]},
 {path:'structured-matrix-products-n4-10/uw-555-r53-zt',tab:'uw5 · 53',title:'Upper triangular × w 5×5, rank 53 over ℤ',
  sub:'C = AB with A upper triangular and B of kind w, coefficients only −1, 0, +1. Best published scheme: 54 over ℤ and ℚ (flip-cpd catalog, ISSAC 2026).',
  prev:[['54','published']]}];
const KIND={g:'general',u:'upper triangular',l:'lower triangular',s:'symmetric',k:'skew-symmetric',w:'of kind w (free on and above the diagonal, negated mirror below)'};
const PAPER={'octonion-multiplication-rank-25':'Octonion multiplication, rank 25','structured-matrix-products-n4-10':'Structured matrix products, n = 4 to 10','structured-matrix-products-n6':'Structured matrix products, n = 6'};
const paperName=p=>PAPER[p]||p.replace(/-/g,' ');
let list=[],cur=null,sel=null,pin=null,tok=0;const cache=new Map();

function fieldLabel(S){
  const f=(S.meta.field||'').split(' ')[0];
  if(S.f3)return '𝔽₃';
  if(S.zt||S.den===1)return 'ℤ';
  if((S.den&(S.den-1))===0)return S.den===2?'ℤ[½]':`ℤ[½] (denominators up to ${S.den})`;
  return f==='Q'||!f?'ℚ':f;
}
function opText(S){
  const n=S.n;
  if(S.fam==='oct')return 'Octonion multiplication xy';
  if(S.fam==='uu')return `C = UV with U, V and C upper triangular ${n}×${n}`;
  if(S.fam==='xxt')return `C = XXᵀ with X ${KIND[S.op[0]]} ${n}×${n}; C symmetric, stored as its upper triangle`;
  return `C = AB with A ${KIND[S.op[0]]} and B ${KIND[S.op[1]]}, ${n}×${n}`;
}
function panelA(S){
  if(S.fam==='oct'){
    const nm=k=>k?vr('e',k):'1';
    let t='<tr><th></th>'+[...Array(8)].map((_,j)=>`<th>${nm(j)}</th>`).join('')+'</tr>';
    for(let i=0;i<8;i++){t+=`<tr><th>${nm(i)}</th>`;
      for(let j=0;j<8;j++){const c=S.cells.find(c=>c.i===i&&c.j===j);t+=`<td class="${c.v>0?'p':'n'}">${c.v<0?'−':''}${nm(c.k)}</td>`}t+='</tr>'}
    return `<div class="math"><i>x</i> = Σ ${vr('a','i')}${vr('e','i')}, &nbsp;<i>y</i> = Σ ${vr('b','j')}${vr('e','j')}, &nbsp;<i>xy</i> = Σ ${vr('c','k')}${vr('e','k')}, &nbsp;<i>e</i><sub>0</sub> = 1</div>
      <div class="math">${vr('e','i')}${vr('e','j')} = ${vr('T','ijk')}${vr('e','k')}</div>
      <div class="scroll"><table class="cay">${t}</table></div><p class="note">Cayley–Dickson table: row ${vr('e','i')} times column ${vr('e','j')}; T has 64 nonzero cells.</p>`;
  }
  const n=S.n,sm=n>5?' sm':'',Z='<span class="z">0</span>';
  const ent=(k,l,tr)=>(r,c)=>{const p=tr?pol(k,n,c,r):pol(k,n,r,c);return p?(p[1]<0?'−':'')+vr(l,p[0]+1):Z};
  const mat=f=>{let s=`<span class="mat${sm}" style="--n:${n}">`;for(let r=0;r<n;r++)for(let c=0;c<n;c++)s+=`<span>${f(r,c)}</span>`;return s+'</span>'};
  let Cm,A,Bm,eq;
  if(S.fam==='ab'){Cm=(r,c)=>vr('c',r*n+c+1);A=ent(S.op[0],'a');Bm=ent(S.op[1],'b');eq='C = A·B'}
  else if(S.fam==='uu'){Cm=(r,c)=>c>=r?vr('c',symIdx(n,r,c)+1):Z;A=ent('u','a');Bm=ent('u','b');eq='C = U(a)·U(b)'}
  else{Cm=(r,c)=>c>=r?vr('c',symIdx(n,r,c)+1):`<span class="z">${vr('c',symIdx(n,r,c)+1)}</span>`;A=ent(S.op[0],'a');Bm=ent(S.op[0],'b',true);eq='C = X(a)·X(b)ᵀ'}
  return `<div class="scroll"><div class="mats">${mat(Cm)}<span class="math">=</span>${mat(A)}${mat(Bm)}</div></div>
    <div class="math">${vr('c','k')} = Σ<sub><i>ij</i></sub> ${vr('T','ijk')}${vr('a','i')}${vr('b','j')}, &nbsp;${eq}</div>
    <p class="note">${esc(opText(S))}. Parameters: ${S.dims[0]} for a, ${S.dims[1]} for b; ${S.dims[2]} outputs. T is ${S.dims.join(' × ')} with ${S.cells.length} nonzero cells.</p>`;
}
function fitMats(){
  const m=document.querySelector('#pa .mats');if(!m)return;
  m.style.zoom=1;const w=m.parentElement.clientWidth,s=m.scrollWidth;m.style.zoom=s>w&&w?Math.max(.4,w/s):1;
}
function drawBig(){
  if(!cur)return;const cv=$('cv');
  if(sel==null){render(cv,cur.dims,[{cells:cur.cells}],{axes:true});$('bcap').innerHTML=`${vr('T','ijk')}: ${cur.cells.length} nonzero cells of ${cur.dims.join(' × ')}`;return}
  const t=termCells(cur.rows[sel]);
  render(cv,cur.dims,[{cells:cur.cells,alpha:.14,edge:false},{cells:t}],{axes:true});
  $('bcap').innerHTML=`${vr('T','ijk')} with ${vr('m',sel+1)} overlaid: ${t.length} cells${pin===sel?' (pinned; click again to release)':''}`;
}
let barGeo=null;
function drawBar(){
  if(!cur)return;const cv=$('bar'),[dA,dB,dC]=cur.dims,R=cur.rows.length,gap=2,cols=dA+dB+dC+2*gap;
  const W=cv.parentElement.clientWidth;if(!W)return;
  const cw=W/cols,rh=Math.max(2,Math.min(8,420/R)),Hh=Math.ceil(rh*R);
  cv.style.height=Hh+'px';const [g]=setup(cv,Hh);
  const x0=[0,dA+gap,dA+dB+2*gap];
  g.fillStyle=css(C.ink,.05);x0.forEach((x,f)=>g.fillRect(x*cw,0,cur.dims[f]*cw,Hh));
  cur.rows.forEach((row,r)=>row.forEach((f,q)=>f.forEach((v,i)=>{if(!v)return;const m=Math.abs(v);
    g.fillStyle=css(m>1?mix(v>0?C.pos:C.neg,[0,0,0],.25):(v>0?C.pos:C.neg),(sel!=null&&sel!==r?.45:1)*(m<1?.55:1));
    g.fillRect((x0[q]+i)*cw+.3,r*rh+(rh>3?.4:0),Math.max(cw-.6,.6),rh>3?rh-.8:rh)})));
  if(sel!=null){g.strokeStyle=css(C.line);g.lineWidth=2;g.strokeRect(1,sel*rh-1,W-2,rh+2)}
  barGeo={rh,R};
  $('bch').style.gridTemplateColumns=`${dA}fr ${gap}fr ${dB}fr ${gap}fr ${dC}fr`;
  $('bch').innerHTML=`<span>a (${dA})</span><span></span><span>b (${dB})</span><span></span><span>c (${dC})</span>`;
}
let io=null;
function drawTile(cv){render(cv,cur.dims,[{cells:termCells(cur.rows[+cv.dataset.r])}],{pad:6});cv.dataset.done=1}
function drawTiles(){document.querySelectorAll('.tile canvas').forEach(cv=>{if(cv.dataset.seen)drawTile(cv);else delete cv.dataset.done})}
function drawLegend(){document.querySelectorAll('#legend canvas').forEach(cv=>render(cv,[1,1,1],[{cells:[{i:0,j:0,k:0,v:+cv.dataset.v}]}],{grid:false,pad:2}))}
let bigOnly=false;
onRedraw(()=>{if(!cur)return;drawBig();if(!bigOnly){drawBar();drawTiles();drawLegend();fitMats()}bigOnly=false});
const fig=document.querySelector('.gfig');
let tm=0;
// Returning to the pinned state waits LINGER ms, so moving between items does not flash.
function setSel(r,later){
  clearTimeout(tm);if(later&&r!==sel){tm=setTimeout(()=>setSel(r),LINGER);return}
  if(r===sel)return;sel=r;fig.querySelectorAll('[data-r].on').forEach(e=>e.classList.remove('on'));
  if(r!=null)fig.querySelectorAll(`[data-r="${r}"]`).forEach(e=>e.classList.add('on'));
  fig.classList.toggle('trace',r!=null);drawBig();drawBar();
}
const key=e=>e.paper+'/'+e.file.replace(/\.scheme\.txt$/,'');
async function show(k){
  const e=list.find(x=>key(x)===k)||list.find(x=>key(x)===FEATURED[0].path)||list[0];if(!e)return;
  const id=key(e),my=++tok;
  document.querySelectorAll('#tabs input').forEach(i=>i.checked=i.value===id);
  $('pick').value=id;
  if(decodeURIComponent(location.hash.slice(1))!==id)history.replaceState(null,'',location.pathname+location.search+'#'+id);
  $('ttl').textContent='Loading '+e.file+'…';
  let S=cache.get(id);
  if(!S){const r=await fetch(DATA+e.paper+'/'+e.file);if(!r.ok)throw new Error('cannot load '+e.file+' ('+r.status+')');
    S=load(await r.text());S.entry=e;cache.set(id,S)}
  if(my!==tok)return;
  cur=S;sel=pin=null;fig.classList.remove('trace');
  const F=FEATURED.find(f=>f.path===id),fl=fieldLabel(S),ok=S.mism===0&&!S.bad;
  $('ttl').textContent=F?F.title:`${S.shape}, rank ${S.rows.length} over ${fl}`;
  $('chk').innerHTML=`<span class="tm-mark" data-state="${ok?'complete':'error'}" aria-hidden="true"></span>${ok?'Checked: 0 mismatches':'Check failed'}`;
  $('sub').innerHTML=F?F.sub:esc(opText(S))+'. From the paper <i>'+esc(paperName(e.paper))+'</i>.';
  $('facts').innerHTML=[[S.rows.length,'products'],...(F?F.prev:[[S.cells.length,'nonzero cells of T']])].map(([b,s])=>`<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  $('gchk').innerHTML=ok?`<b>Σ of ${S.rows.length} rank-one terms = T${S.f3?' (mod 3)':''}</b>, checked exactly in this page against T built from the definition. Coefficients in ${fl}; ${S.nnz} nonzero coefficients.`:`<b>Check failed:</b> ${S.mism} mismatching cells, ${S.bad} malformed rows.`;
  $('grid').classList.toggle('wide',S.fam!=='oct'&&S.n>=6);
  $('pa').innerHTML=panelA(S);
  $('th').innerHTML=`<span><i>T</i> (${S.dims.join(' × ')})</span>`;
  const ob=S.fam==='oct'?0:1;
  $('pb').innerHTML=S.rows.map((r,q)=>`<div class="eq" data-r="${q}">${vr('m',q+1)} = (${lin(r[0],'a',ob)})(${lin(r[1],'b',ob)})</div>`).join('');
  $('pc').innerHTML=[...Array(S.dims[2])].map((_,k)=>`<div class="eq">${vr('c',k+ob)} = ${lin(S.rows.map(r=>r[2][k]),'m',1,q=>`<span class="mk" data-r="${q}">${vr('m',q+1)}</span>`)}</div>`).join('');
  const tiles=`<div class="tiles" id="tiles">${S.rows.map((_,q)=>`<div class="tile" data-r="${q}"><canvas data-r="${q}"></canvas>${vr('m',q+1)}</div>`).join('')}</div>`;
  $('tw').innerHTML=S.rows.length>64?`<details class="more"><summary>Show all ${S.rows.length} rank-one tensors</summary>${tiles}</details>`:tiles;
  if(io)io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.dataset.seen=1;if(!x.target.dataset.done)drawTile(x.target)}}),{rootMargin:'200px'});
  document.querySelectorAll('.tile canvas').forEach(cv=>io.observe(cv));
  const lv=S.zt?[[1,'+1'],[-1,'−1']]:[[1,'+1'],[-1,'−1'],[.5,'|c| < 1'],[2,'|c| > 1']];
  $('legend').innerHTML=lv.map(([v,t])=>`<span><canvas data-v="${v}"></canvas>${t}</span>`).join('')+'<span>empty cell: 0</span><span>axes: <i>a</i><sub>i</sub>, <i>b</i><sub>j</sub> (down), <i>c</i><sub>k</sub></span>';
  const P=GH+encodeURIComponent(e.paper),sp=e.src||('data/'+e.file);
  $('src').innerHTML=`Scheme file: <a class="tm-link" href="${P}/${encodeURI(sp)}">results/${esc(e.paper)}/${esc(sp)}</a> · paper, Lean proofs and independent checks: <a class="tm-link" href="${P}">results/${esc(e.paper)}</a>`;
  redraw();
}
const err=e=>{$('gchk').innerHTML='<b>Error:</b> '+esc(e.message||e)};
const go=k=>show(k).catch(err);
(async()=>{try{
  const r=await fetch(DATA+'index.json');if(!r.ok)throw new Error('cannot load the scheme index ('+r.status+')');
  list=await r.json();
  const nat=s=>{const m=s.match(/^([a-z]+)(\d*)$/);return m?[m[1],+m[2]||0]:[s,0]};
  list.sort((x,y)=>x.paper.localeCompare(y.paper)||nat(x.shape)[0].localeCompare(nat(y.shape)[0])||nat(x.shape)[1]-nat(y.shape)[1]||x.rank-y.rank||x.file.localeCompare(y.file));
  const papers=[...new Set(list.map(x=>x.paper))];
  $('pick').innerHTML=papers.map(p=>`<optgroup label="${esc(paperName(p))}">${list.filter(x=>x.paper===p).map(x=>`<option value="${esc(key(x))}">${esc(x.shape)} · rank ${esc(x.rank)} · ${esc(x.field)}</option>`).join('')}</optgroup>`).join('');
  $('count').textContent=list.length+' schemes';
  $('tabs').innerHTML='<legend class="tm-sr-only">Featured schemes</legend>'+FEATURED.filter(f=>list.some(x=>key(x)===f.path)).map(f=>`<label class="tm-segmented__option"><input type="radio" name="feat" value="${esc(f.path)}">${esc(f.tab)}</label>`).join('');
  $('tabs').addEventListener('change',e=>go(e.target.value));
  $('pick').addEventListener('change',()=>go($('pick').value));
  fig.addEventListener('pointerover',e=>{const t=e.target.closest('[data-r]');if(t&&e.pointerType==='mouse')setSel(+t.dataset.r)});
  fig.addEventListener('pointerout',e=>{const t=e.target.closest('[data-r]');if(t&&e.pointerType==='mouse'&&!t.contains(e.relatedTarget))setSel(pin,true)});
  const pick=(r,fromTile)=>{pin=pin===r?null:r;sel=-1;setSel(pin);
    if(pin!=null&&fromTile){const row=document.querySelector(`#pb [data-r="${r}"]`),box=$('pb');box.scrollTop=row.offsetTop-box.offsetTop-box.clientHeight/3}};
  fig.addEventListener('click',e=>{const t=e.target.closest('[data-r]');if(t)pick(+t.dataset.r,!!t.closest('#tiles'))});
  const bar=$('bar'),rowAt=e=>{const b=bar.getBoundingClientRect();return barGeo?Math.min(barGeo.R-1,Math.max(0,Math.floor((e.clientY-b.top)/barGeo.rh))):null};
  bar.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')setSel(rowAt(e))});
  bar.addEventListener('pointerleave',()=>setSel(pin,true));
  bar.addEventListener('click',e=>pick(rowAt(e),true));
  const cf=$('cubefig');let drag=null;
  cf.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cf.setPointerCapture(e.pointerId)});
  cf.addEventListener('pointermove',e=>{if(!drag)return;V.th+=(e.clientX-drag[0])*.01;V.ph=Math.max(.12,Math.min(1.35,V.ph+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];bigOnly=true;redraw()});
  const end=()=>{if(drag){drag=null;redraw()}};cf.addEventListener('pointerup',end);cf.addEventListener('pointercancel',end);
  $('reset').addEventListener('click',()=>{V.th=.72;V.ph=.5;redraw()});
  addEventListener('hashchange',()=>go(decodeURIComponent(location.hash.slice(1))));
  await show(decodeURIComponent(location.hash.slice(1)));
}catch(e){err(e)}})();
}
