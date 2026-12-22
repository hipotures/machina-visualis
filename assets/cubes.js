// Shared core for bilinear schemes: parsing, tensors built from their definitions, exact checks,
// and the isometric renderer of rank-one tensors. Exposes window.MV.
// Tensor conventions follow `fmm verify-struct` and the flip-cpd generator (see hipotures/machina-mundi).
{
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const pq=s=>{s=s.trim();const i=s.indexOf('/');return i<0?[+s,1]:[+s.slice(0,i),+s.slice(i+1)]};
function parseScheme(text){
  const meta={},rq=[];let shape='';
  for(const line of text.split('\n')){
    const t=line.trim();if(!t)continue;
    if(t[0]==='#'){const m=t.slice(1).trim().match(/^(\w+)=(.*)$/);if(m)meta[m[1]]=m[2];continue}
    if(t.startsWith('shape=')){shape=t.slice(6).trim();continue}
    const m=t.match(/^(\d+):\s*(.*)$/);if(!m)continue;
    rq.push(m[2].includes('|')?m[2].split('|').map(p=>p.split(',').map(pq)):m[2].trim().split(/\s+/).map(p=>[...p].map(c=>[c==='+'?1:c==='-'?-1:0,1])));
  }
  return {meta,shape,rq,rows:rq.map(r=>r.map(f=>f.map(([n,d])=>n/d)))};
}
const symIdx=(n,i,j)=>{const lo=Math.min(i,j),hi=Math.max(i,j);return lo*(2*n-lo-1)/2+hi};
function pol(kind,n,r,c){
  const lo=Math.min(r,c),hi=Math.max(r,c);
  switch(kind){
    case 'g':return [r*n+c,1];
    case 'u':return c>=r?[symIdx(n,r,c),1]:null;
    case 'l':return c<=r?[symIdx(n,lo,hi),1]:null;
    case 's':return [symIdx(n,lo,hi),1];
    case 'w':return [symIdx(n,lo,hi),r<=c?1:-1];
    default:return r!==c?[lo*(2*n-lo-1)/2+(hi-lo-1),r<c?1:-1]:null;
  }
}
const nPar=(k,n)=>k==='g'?n*n:k==='k'?n*(n-1)/2:n*(n+1)/2;
function cdMul(x,y){
  const n=x.length;if(n===1)return [x[0]*y[0]];
  const h=n/2,a=x.slice(0,h),b=x.slice(h),c=y.slice(0,h),d=y.slice(h),conj=v=>v.map((t,i)=>i?-t:t);
  const ac=cdMul(a,c),db=cdMul(conj(d),b),da=cdMul(d,a),bc=cdMul(b,conj(c));
  return ac.map((p,i)=>p-db[i]).concat(da.map((p,i)=>p+bc[i]));
}
// The tensor from the definition only: oct (Cayley-Dickson), xt = upper triangle of X(a)X(b)^T,
// uu = upper triangular algebra, xy = X(a)Y(b) with n^2 outputs.
function build(shape){
  const T=new Map(),add=(i,j,k,v)=>{const key=i+','+j+','+k;T.set(key,(T.get(key)||0)+v)};
  let dims,op,n,fam;
  if(shape==='oct'){op='oct';fam='oct';n=8;dims=[8,8,8];
    const e=i=>[0,1,2,3,4,5,6,7].map(k=>+(k===i));
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)cdMul(e(i),e(j)).forEach((v,k)=>{if(v)add(i,j,k,v)});
  }else if(shape==='gg2'){op='gg';fam='ab';n=2;dims=[4,4,4];
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)add(2*i+j,2*j+k,2*i+k,1);
  }else{
    const m=shape.match(/^([gulskw])([gulskwt])(\d+)$/);if(!m)throw new Error('unsupported shape '+shape);
    op=m[1]+m[2];n=+m[3];const sym=(i,j)=>symIdx(n,i,j),np=n*(n+1)/2;
    if(m[2]==='t'){fam='xxt';const ka=m[1];dims=[nPar(ka,n),nPar(ka,n),np];
      for(let i=0;i<n;i++)for(let k=i;k<n;k++)for(let j=0;j<n;j++){const pa=pol(ka,n,i,j),pb=pol(ka,n,k,j);if(pa&&pb)add(pa[0],pb[0],sym(i,k),pa[1]*pb[1])}
    }else if(op==='uu'){fam='uu';dims=[np,np,np];
      for(let i=0;i<n;i++)for(let j=i;j<n;j++)for(let k=j;k<n;k++)add(sym(i,j),sym(j,k),sym(i,k),1);
    }else{fam='ab';const ka=m[1],kb=m[2];dims=[nPar(ka,n),nPar(kb,n),n*n];
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){const pa=pol(ka,n,i,j);if(!pa)continue;
        for(let k=0;k<n;k++){const pb=pol(kb,n,j,k);if(pb)add(pa[0],pb[0],i*n+k,pa[1]*pb[1])}}
    }
  }
  for(const [k,v] of T)if(!v)T.delete(k);
  return {T,dims,op,n,fam};
}
function termCells(row){
  const [u,v,w]=row,out=[];
  u.forEach((a,i)=>{if(a)v.forEach((b,j)=>{if(b)w.forEach((c,k)=>{if(c)out.push({i,j,k,v:a*b*c})})})});
  return out;
}
// Exact check: integers after scaling by the common denominator (BigInt), or mod 3 for F3 schemes.
function check(S){
  const f3=/^F3/i.test(S.meta.field||'');
  let D=1;for(const r of S.rq)for(const f of r)for(const [,d] of f)D=D/gcd(D,d)*d;
  const B=BigInt(D),sum=new Map();
  const ints=S.rq.map(r=>r.map(f=>f.map(([n,d])=>n?BigInt(n)*(B/BigInt(d)):0n)));
  for(const [u,v,w] of ints)u.forEach((a,i)=>{if(a)v.forEach((b,j)=>{if(b){const ab=a*b;w.forEach((c,k)=>{if(c){const key=i+','+j+','+k;sum.set(key,(sum.get(key)||0n)+ab*c)}})}})});
  const D3=B*B*B;let mism=0;
  for(const k of new Set([...sum.keys(),...S.T.keys()])){
    const d=(sum.get(k)||0n)-BigInt(S.T.get(k)||0)*D3;
    if(f3?d%3n!==0n:d!==0n)mism++;
  }
  return {mism,f3,den:D};
}
function load(text){
  const P=parseScheme(text),B=build(P.shape);
  const bad=P.rows.filter(r=>r.length!==3||r[0].length!==B.dims[0]||r[1].length!==B.dims[1]||r[2].length!==B.dims[2]).length;
  const S=Object.assign(P,B,{bad});
  Object.assign(S,bad?{mism:-1,f3:false,den:1}:check(S));
  const vals=S.rows.flat(2);S.zt=vals.every(x=>x===0||x===1||x===-1);S.nnz=vals.filter(x=>x).length;
  S.cells=[...S.T].map(([k,v])=>{const [i,j,kk]=k.split(',').map(Number);return {i,j,k:kk,v}});
  return S;
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const vr=(l,i)=>`<i>${l}</i><sub>${i}</sub>`;
function frac(x){
  if(Number.isInteger(x))return String(x);
  for(let d=2;d<=4096;d++){const n=Math.round(x*d);if(Math.abs(n-x*d)<1e-9)return n===1?({2:'½',3:'⅓',4:'¼',8:'⅛'}[d]||'1/'+d):n+'/'+d}
  return x.toPrecision(4);
}
function lin(co,l,base,tok){
  let s='',first=true;
  co.forEach((c,i)=>{if(!c)return;const a=Math.abs(c);
    s+=(first?(c<0?'−':''):(c<0?' − ':' + '))+(a===1?'':frac(a))+(tok?tok(i):vr(l,i+base));first=false});
  return s||'0';
}
const probe=document.createElement('span');probe.id='probe';document.body.appendChild(probe);
function rgb(name){
  probe.style.color=`var(${name})`;const s=getComputedStyle(probe).color;
  const m=s.match(/[\d.]+/g).map(Number);return s.startsWith('color(')?m.slice(0,3).map(x=>x*255):m.slice(0,3);
}
const C={};
function colors(){Object.assign(C,{pos:rgb('--pos'),neg:rgb('--neg'),ink:rgb('--tm-text'),mute:rgb('--tm-text-2'),grid:rgb('--stage-grid'),line:rgb('--tm-line-1'),gold:rgb('--gold')});return C}
const mix=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t));
const css=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
function setup(cv,h){
  const W=cv.clientWidth,H=h??cv.clientHeight,d=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(W*d);cv.height=Math.round(H*d);const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);return [g,W,H];
}
const V={th:.72,ph:.5};
function proj(X,Y,H){const ct=Math.cos(V.th),st=Math.sin(V.th),cp=Math.cos(V.ph),sp=Math.sin(V.ph);const w=X*st+Y*ct;return [X*ct-Y*st,-w*sp-H*cp,-w*cp+H*sp]}
// Draws a dims[0] x dims[1] x dims[2] array (a, b, c axes) and layers of cells {i,j,k,v}.
function render(cv,dims,layers,opt={}){
  const W=cv.clientWidth,Hh=cv.clientHeight;if(!W||!Hh)return;
  const [g]=setup(cv);
  const D=[dims[0],dims[2],dims[1]],gr=[0,1,2].map(a=>{const e=[0,0,0];e[a]=1;return proj(...e)[2]});
  let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
  for(let q=0;q<8;q++){const p=proj(q&1?D[0]:0,q&2?D[1]:0,q&4?D[2]:0);mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);mny=Math.min(mny,p[1]);mxy=Math.max(mxy,p[1])}
  const pad=opt.pad??Math.max(8,W*.06),sc=Math.min((W-2*pad)/(mxx-mnx),(Hh-2*pad)/(mxy-mny));
  const ox=W/2-sc*(mnx+mxx)/2,oy=Hh/2-sc*(mny+mxy)/2,P=a=>{const p=proj(a[0],a[1],a[2]);return [ox+sc*p[0],oy+sc*p[1]]};
  const poly=pts=>{g.beginPath();pts.forEach((a,q)=>{const s=P(a);q?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath()};
  if(opt.grid!==false){
    const far=gr.map((v,a)=>v<0?D[a]:0);
    g.strokeStyle=css(C.grid);g.lineWidth=sc>=6?.8:.5;
    for(let a=0;a<3;a++){const a1=(a+1)%3,a2=(a+2)%3,pt=(t1,t2)=>{const x=[0,0,0];x[a]=far[a];x[a1]=t1;x[a2]=t2;return x};
      if(sc<3){poly([pt(0,0),pt(D[a1],0),pt(D[a1],D[a2]),pt(0,D[a2])]);g.stroke();continue}
      g.beginPath();
      for(let t=0;t<=D[a1];t++){const s=P(pt(t,0)),e=P(pt(t,D[a2]));g.moveTo(s[0],s[1]);g.lineTo(e[0],e[1])}
      for(let t=0;t<=D[a2];t++){const s=P(pt(0,t)),e=P(pt(D[a1],t));g.moveTo(s[0],s[1]);g.lineTo(e[0],e[1])}
      g.stroke()}
    if(opt.axes){const near=gr.map((v,a)=>v<0?0:D[a]),cx=W/2,cy=Hh/2;
      g.font='italic 16px "STIX Two Text",Georgia,serif';g.fillStyle=css(C.mute);g.textAlign='center';g.textBaseline='middle';
      [[0,'aᵢ'],[1,'cₖ'],[2,'bⱼ']].forEach(([a,t])=>{const x=a<2?[near[0],near[1],0]:[near[0],D[1]-near[1],0];x[a]=D[a]/2;
        const p=P(x),dx=p[0]-cx,dy=p[1]-cy,L=Math.hypot(dx,dy)||1;g.fillText(t,p[0]+dx/L*16,p[1]+dy/L*16)})}
  }
  const vis=[0,1,2].map(a=>gr[a]>0?1:0),shade=[0,-.18,.22],edges=sc>=4;
  for(const L of layers){
    const cs=L.cells.map(c=>({c,X:c.i,Y:c.k,H:dims[1]-1-c.j})).map(o=>Object.assign(o,{d:proj(o.X+.5,o.Y+.5,o.H+.5)[2]})).sort((p,q)=>p.d-q.d);
    for(const {c,X,Y,H} of cs){
      const m=Math.abs(c.v),s=m<1?.56:m>1?.96:.84,base=m>1?mix(c.v>0?C.pos:C.neg,[0,0,0],.25):(c.v>0?C.pos:C.neg),p0=[X+(1-s)/2,Y+(1-s)/2,H+(1-s)/2];
      for(let a=0;a<3;a++){const a1=(a+1)%3,a2=(a+2)%3,o=[...p0];o[a]+=vis[a]*s;
        const c1=[...o],c2=[...o],c3=[...o];c1[a1]+=s;c2[a1]+=s;c2[a2]+=s;c3[a2]+=s;
        poly([o,c1,c2,c3]);const sh=shade[a],col=sh>0?mix(base,[255,255,255],sh):mix(base,[0,0,0],-sh);
        g.fillStyle=css(col,L.alpha??1);g.fill();if(edges&&L.edge!==false){g.strokeStyle=css(C.line,(L.alpha??1)*.5);g.lineWidth=.6;g.stroke()}}
    }
  }
}
// Redraw callbacks run on resize, theme change and font load.
const hooks=[];
function onRedraw(f){hooks.push(f)}
let raf=0;
function redraw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{colors();hooks.forEach(f=>f())})}
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-tm-theme']});
const ro=new ResizeObserver(()=>redraw());ro.observe(document.body);
if(document.fonts)document.fonts.ready.then(redraw);
// Hover tracing: elements sharing data-r light up together, the rest of the figure dims.
// Clearing a highlight waits a moment, so crossing the gap between two items
// does not flash the whole figure back to full brightness.
const LINGER=180;
function trace(rootEl,onSel){
  let sel=null,tm=0;
  const set=r=>{clearTimeout(tm);if(r==null&&sel!=null){tm=setTimeout(()=>put(null),LINGER);return}put(r)};
  const put=r=>{if(r===sel)return;sel=r;rootEl.querySelectorAll('[data-r].on').forEach(e=>e.classList.remove('on'));
    if(r!=null)rootEl.querySelectorAll(`[data-r="${r}"]`).forEach(e=>e.classList.add('on'));rootEl.classList.toggle('trace',r!=null);onSel&&onSel(r)};
  rootEl.addEventListener('pointerover',e=>{const t=e.target.closest('[data-r]');set(t?t.dataset.r:null)});
  rootEl.addEventListener('pointerleave',()=>set(null));
  return set;
}
window.MV={LINGER,parseScheme,build,load,check,termCells,pol,symIdx,esc,vr,frac,lin,rgb,colors,C,mix,css,setup,V,proj,render,onRedraw,redraw,trace};
}
