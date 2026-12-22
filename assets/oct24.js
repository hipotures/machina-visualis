// Figures of the rank-24 octonion page. Everything is computed in the page from two data files of
// the paper (results/octonion-multiplication-rank-24/data in hipotures/machina-mundi):
//   oct_r24_xstar.txt            the certified zero x* to 60 digits and its 24 terms u, v, w
//   oct_r24_s3_krawczyk.cert.txt the certificate: dyadic centre x0, approximate inverse, bounds
// The figures repeat, and do not replace, the proof: the Krawczyk certificate checked by Lean.
{
const {build,trace}=window.MV;
const DATA=document.body.dataset.root+'/data/bilinear/octonion-multiplication-rank-24/';
const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const minus=s=>String(s).replace(/-/g,'−');
const fx=(x,d)=>minus((Math.abs(x)<0.5*10**-d?0:x).toFixed(d));
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const pow10=k=>'10'+[...String(k)].map(c=>SUP[c]).join('');
const sci=(x,d=2)=>{const k=Math.floor(Math.log10(Math.abs(x))),m=x/10**k;return `${minus(m.toFixed(d))}·${pow10(k)}`};
const svg=(w,h,body,label)=>`<svg class="o24" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="${NS}">${body}</svg>`;
const t=(x,y,s,cls='',a='')=>`<text x="${x}" y="${y}"${cls?` class="${cls}"`:''}${a?' '+a:''}>${s}</text>`;
const m=s=>`<tspan class="mi">${s}</tspan>`;

// ---- data ----
function parseXstar(text){
  const par=[],terms=[];
  for(const line of text.split('\n')){
    const s=line.trim();if(!s||s[0]==='#')continue;
    const f=s.split(/\s+/);
    if(/^x\d+$/.test(f[0]))par.push({free:f[1]==='free',v:+f[2]});
    else if(/^t\d+$/.test(f[0])){const q=+f[0].slice(1);(terms[q]||(terms[q]={}))[f[1]]=f.slice(2).map(Number)}
  }
  return {par,terms};
}
function parseCert(text){
  const g=re=>{const x=text.match(re);if(!x)throw new Error('certificate: missing '+re);return x};
  const b=g(/eta=([\d.e+-]+) kappa=([\d.e+-]+) omega=([\d.e+-]+) K=([\d.e+-]+)/).slice(1).map(Number);
  const perm=k=>[g(new RegExp(`PI${k}=\\[([^\\]]*)\\]`))[1],g(new RegExp(`S${k}=\\[([^\\]]*)\\]`))[1]].map(s=>s.split(',').map(Number));
  const [pi3,s3]=perm(3),[pi2,s2]=perm(2);
  return {eta:b[0],kappa:b[1],omega:b[2],K:b[3],
    sx:+g(/shift_x=(\d+)/)[1],sr:+g(/shift_r=(\d+)/)[1],
    mask:g(/^FREE_MASK:(\d+)/m)[1],X:g(/^X0_NUM:(.*)$/m)[1].split(',').map(Number),
    P3:{pi:pi3,s:s3},P2:{pi:pi2,s:s2}};
}
// T_O from the Cayley-Dickson definition (cubes.js), as a flat array indexed 64i+8j+k.
function tensorO(){const T=new Float64Array(512);for(const [key,v] of build('oct').T){const [i,j,k]=key.split(',').map(Number);T[64*i+8*j+k]=v}return T}
// e_i -> s_i e_pi(i), applied to a coordinate vector.
const act=(g,x)=>{const y=new Array(8).fill(0);for(let i=0;i<8;i++)y[g.pi[i]]+=g.s[i]*x[i];return y};
const ratio=(a,b)=>{let l=null;for(let i=0;i<8;i++)if(Math.abs(a[i])>1e-9){l=b[i]/a[i];break}
  if(l===null)return null;for(let i=0;i<8;i++)if(Math.abs(b[i]-l*a[i])>1e-9*(1+Math.abs(b[i])))return null;return l};
// The term that g maps term q to (up to rescaling of its factors), or -1.
function image(terms,g,q){const x=terms[q],gu=act(g,x.u),gv=act(g,x.v),gw=act(g,x.w);
  for(let p=0;p<terms.length;p++){const a=ratio(gu,terms[p].u),b=ratio(gv,terms[p].v),c=ratio(gw,terms[p].w);
    if(a!==null&&b!==null&&c!==null&&Math.abs(a*b*c-1)<1e-9)return p}
  return -1}
function orbits(n,gens){const seen=new Array(n).fill(false),out=[];
  for(let q=0;q<n;q++){if(seen[q])continue;const o=[q];seen[q]=true;
    for(let i=0;i<o.length;i++)for(const g of gens){const p=g[o[i]];if(p>=0&&!seen[p]){seen[p]=true;o.push(p)}}
    out.push(o.sort((a,b)=>a-b))}
  return out}

// ---- Figure 1: the 24 terms ----
function figTerms(X,sig,groups){
  const C=17,L=104,G=12,top=46,gap=9,bx=k=>L+k*(8*C+G),sx=bx(3)+6,sw=118;
  const vmax=Math.max(...X.terms.flatMap(x=>[...x.u,...x.v,...x.w]).map(Math.abs));
  const smax=Math.max(...sig);
  let y=top,rows='',heads='',brk='';
  ['u','v','w'].forEach((f,k)=>{heads+=t(bx(k)+4*C,16,m(f),'hd','text-anchor="middle"');
    for(let i=0;i<8;i++)heads+=t(bx(k)+i*C+C/2,36,i,'ix','text-anchor="middle"')});
  heads+=t(sx,16,`signature ${m('s')}`,'hd')+t(sx,36,`⟨${m('uv')}, ${m('w')}⟩`,'ix');
  groups.forEach((o,gi)=>{
    const pair=o.length===2,y0=y;
    for(const q of o){
      const x=X.terms[q];let cells='';
      ['u','v','w'].forEach((f,k)=>x[f].forEach((v,i)=>{
        const a=Math.abs(v)<1e-12?0:Math.pow(Math.abs(v)/vmax,0.6);
        cells+=`<rect class="cell${a?(v>0?' p':' n'):''}" x="${bx(k)+i*C}" y="${y}" width="${C}" height="${C}"${a?` fill-opacity="${(0.12+0.88*a).toFixed(3)}"`:''}><title>t${q} ${f}${i} = ${fx(v,6)}</title></rect>`}));
      const s=sig[q],w=Math.max(1,Math.abs(s)/smax*sw);
      rows+=`<g class="row" data-r="${q}"><rect class="frame" x="${L-34}" y="${y-1}" width="${sx+sw+58-(L-34)}" height="${C+2}"/>${t(L-8,y+C-4.5,'t'+q,'tl','text-anchor="end"')}${cells}`+
        `<rect class="sbar" x="${s<0?sx-w:sx}" y="${y+4}" width="${w}" height="${C-8}"/>${t(sx+(s<0?4:w+5),y+C-4.5,fx(s,4),'sv')}</g>`;
      y+=C}
    brk+=`<path class="brk" d="M${L-40} ${y0+2}v${y-y0-4}"/>`+t(L-46,(y0+y)/2+4,pair?`pair ${gi+1}`:`orbit ${gi-2}`,'gl','text-anchor="end"');
    y+=gap});
  const H=y-gap+8,W=sx+sw+70;
  return svg(W,H,`<g class="lw">${heads}</g>${brk}${rows}`,'The 24 terms of the decomposition, coefficient by coefficient');
}

// ---- Figure 2: how S3 permutes the terms ----
function figOrbits(groups,p3,p2){
  const R=12,W=600,H=390;let edges='',nodes='',labs='';
  const pos={};
  const pairs=groups.filter(o=>o.length===2),orbs=groups.filter(o=>o.length===6);
  pairs.forEach((o,k)=>{const cx=100+200*k;pos[o[0]]=[cx-34,70];pos[o[1]]=[cx+34,70];labs+=t(cx,112,`pair ${k+1}`,'gl','text-anchor="middle"')});
  orbs.forEach((o,k)=>{const cx=100+200*k,cy=250,a=o[0],outer=[a,p3[a],p3[p3[a]]];
    outer.forEach((q,i)=>{const th=-Math.PI/2+i*2*Math.PI/3;pos[q]=[cx+82*Math.cos(th),cy+82*Math.sin(th)];
      pos[p2[q]]=[cx+38*Math.cos(th),cy+38*Math.sin(th)]});
    labs+=t(cx,cy+78,`orbit ${k+1}`,'gl','text-anchor="middle"')});
  const seg=(a,b,cls,arrow)=>{const [x1,y1]=pos[a],[x2,y2]=pos[b],dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,e=R+(arrow?4:2);
    return `<line class="${cls}" x1="${(x1+ux*(R+2)).toFixed(1)}" y1="${(y1+uy*(R+2)).toFixed(1)}" x2="${(x2-ux*e).toFixed(1)}" y2="${(y2-uy*e).toFixed(1)}"${arrow?' marker-end="url(#o24-arr)"':''}/>`};
  const done=new Set();
  for(const o of groups)for(const q of o){
    if(p3[q]!==q)edges+=seg(q,p3[q],'e3',true);
    const k=Math.min(q,p2[q])+','+Math.max(q,p2[q]);if(p2[q]!==q&&!done.has(k)){done.add(k);edges+=seg(q,p2[q],'e2',false)}}
  for(const q in pos){const [x,y]=pos[q];nodes+=`<g class="nd" data-r="${q}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R}"/>${t(x.toFixed(1),(y+4).toFixed(1),q,'nl','text-anchor="middle"')}</g>`}
  const key=`<g transform="translate(150 ${H-22})"><line class="e3" x1="0" y1="-4" x2="34" y2="-4" marker-end="url(#o24-arr)"/>${t(44,0,`${m('P')}<tspan class="mi" baseline-shift="sub" font-size="75%">3</tspan>, order 3`,'gl')}`+
    `<line class="e2" x1="170" y1="-4" x2="204" y2="-4"/>${t(214,0,`${m('P')}<tspan class="mi" baseline-shift="sub" font-size="75%">2</tspan>, order 2`,'gl')}</g>`;
  const defs=`<defs><marker id="o24-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0 0L8 4L0 8z"/></marker></defs>`;
  return svg(W,H,defs+edges+nodes+labs+t(W/2,24,`${m('P')}<tspan class="mi" baseline-shift="sub" font-size="75%">3</tspan> fixes each term of a pair`,'gl','text-anchor="middle"')+key,'How the symmetry group S3 permutes the 24 terms');
}

// ---- Figure 3: bounds ----
function figBounds(){
  // From the introduction of the paper. kind: n naive, p previous explicit, c certified (not explicit), w this work.
  const B=[['naive','8 × 8 products',64,'n'],['Cariow–Cariowa 2012','explicit',32,'p'],['Cariow–Cariowa 2015','explicit',30,'p'],
    ['Pullagurla 2026','explicit, over ℤ',29,'p'],['Jain 2026','certificate, not explicit',25,'c'],['explicit rank 25, 2026','over ℤ[1/2]',25,'p'],['this work','certificate, not explicit',24,'w']];
  const W=600,L=200,R=40,top=40,rh=34,x=v=>L+v/70*(W-L-R),H=top+B.length*rh+44;let g='',b='';
  for(let v=0;v<=70;v+=10)g+=`<line class="grid" x1="${x(v)}" y1="${top-6}" x2="${x(v)}" y2="${top+B.length*rh}"/>`+t(x(v),top+B.length*rh+16,v,'ix','text-anchor="middle"');
  B.forEach(([name,sub,v,k],i)=>{const y=top+i*rh;
    b+=t(L-10,y+13,name,'bn','text-anchor="end"')+t(L-10,y+26,sub,'bs','text-anchor="end"')+
      `<rect class="bar ${k}" x="${x(0)}" y="${y+6}" width="${x(v)-x(0)}" height="16"/>`+t(x(v)+6,y+19,v,'bv'+(k==='w'?' w':''))});
  const lb=`<line class="lbnd" x1="${x(18)}" y1="${top-10}" x2="${x(18)}" y2="${top+B.length*rh}"/>`+t(x(18)+5,top-14,`lower bound 18 over ℝ (Jain 2026)`,'bs');
  return svg(W,H,g+b+lb+t((x(0)+x(70))/2,H-8,'real multiplications for one octonion product','ix','text-anchor="middle"'),'Upper bounds for the real tensor rank of octonion multiplication');
}

// ---- Figure 4: the certificate to scale ----
function figBox(X,C){
  const r=2**-C.sr,free=[],dev=[];
  X.par.forEach((p,i)=>{if(C.mask[i]!=='1'||!p.free)return;free.push(i);dev.push((p.v-C.X[i]/2**C.sx)/r)});
  const rN=C.K+C.eta/r,rx=C.eta/((1-C.K)*r);     // N(B) ⊂ x0 + rN·r·box;  |x* - x0| ≤ rx·r
  const ord=dev.map((d,k)=>k).sort((a,b)=>Math.abs(dev[b])-Math.abs(dev[a])),[ia,ib]=ord;
  // (a) B to scale in the two coordinates where x* is farthest from x0
  const S=110,cx=150,cy=176;let a='';
  a+=`<rect class="bx" x="${cx-S}" y="${cy-S}" width="${2*S}" height="${2*S}"/>`;
  a+=`<rect class="nb" x="${cx-S*rN}" y="${cy-S*rN}" width="${2*S*rN}" height="${2*S*rN}"/>`;
  a+=`<circle class="x0" cx="${cx}" cy="${cy}" r="2"/><circle class="xs" cx="${cx+S*dev[ia]}" cy="${cy-S*dev[ib]}" r="3"/>`;
  a+=t(cx,cy-S-10,`box ${m('B')}: radius ${m('r')} = 2${'<tspan baseline-shift="super" font-size="70%">−'+C.sr+'</tspan>'} around ${m('x')}<tspan baseline-shift="sub" font-size="70%">0</tspan>`,'gl','text-anchor="middle"');
  a+=t(cx,cy+S+20,`${m('z')}<tspan baseline-shift="sub" font-size="70%">${free[ia]}</tspan> across, ${m('z')}<tspan baseline-shift="sub" font-size="70%">${free[ib]}</tspan> up`,'ix','text-anchor="middle"');
  a+=t(cx,22,'(a) to scale','hd','text-anchor="middle"');
  // (b) all 88 free coordinates of x* - x0, in units of r
  const L=330,W=640,top=58,h=236,ys=0.08,yy=v=>top+h/2-v/ys*(h/2),bw=(W-L-14)/dev.length;let b='';
  [-0.08,-0.04,0,0.04,0.08].forEach(v=>{b+=`<line class="grid" x1="${L}" y1="${yy(v)}" x2="${W-8}" y2="${yy(v)}"/>`+t(L-6,yy(v)+4,fx(v,2),'ix','text-anchor="end"')});
  for(const s of [1,-1]){b+=`<line class="nbl" x1="${L}" y1="${yy(s*rN)}" x2="${W-8}" y2="${yy(s*rN)}"/><line class="xsl" x1="${L}" y1="${yy(s*rx)}" x2="${W-8}" y2="${yy(s*rx)}"/>`}
  dev.forEach((d,k)=>{const y0=yy(0),y1=yy(d);b+=`<rect class="db" x="${(L+2+k*bw).toFixed(2)}" y="${Math.min(y0,y1).toFixed(2)}" width="${(bw*0.72).toFixed(2)}" height="${Math.abs(y1-y0).toFixed(2)}"><title>z${free[k]}: (x* − x0)/r = ${fx(d,5)}</title></rect>`});
  b+=t((L+W)/2,22,'(b) all 88 free coordinates, magnified','hd','text-anchor="middle"');
  b+=t((L+W)/2,top+h+22,`(${m('x')}* − ${m('x')}<tspan baseline-shift="sub" font-size="70%">0</tspan>) / ${m('r')}, coordinate by coordinate`,'ix','text-anchor="middle"');
  const key=`<g transform="translate(70 ${top+h+56})"><rect class="nb" x="0" y="-9" width="22" height="10"/>${t(30,0,`${m('N')}(${m('B')}) lies inside: radius ${m('Kr')} + ${m('η')} = ${fx(rN,3)} ${m('r')}`,'gl')}`+
    `<line class="xsl" x1="300" y1="-4" x2="322" y2="-4"/>${t(330,0,`${m('x')}* lies inside: ${m('η')}/(1 − ${m('K')}) = ${fx(rx,4)} ${m('r')}`,'gl')}</g>`;
  return {html:svg(W,top+h+70,a+b+key,'The Krawczyk box drawn to scale, with the certified zero inside it'),rN,rx,maxdev:Math.max(...dev.map(Math.abs))};
}

// ---- Figure 5: singular values of the Jacobian of the sum map ----
function jacobian(terms){ // 512 x 576, row 64i+8j+k, column 24q + 8f + coordinate
  const J=new Float64Array(512*576);
  terms.forEach((x,q)=>{const b=24*q;for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let k=0;k<8;k++){const o=(64*i+8*j+k)*576+b;
    J[o+i]+=x.v[j]*x.w[k];J[o+8+j]+=x.u[i]*x.w[k];J[o+16+k]+=x.u[i]*x.v[j]}});
  return J}
// Singular values from the eigenvalues of J Jᵀ (Householder tridiagonalisation and implicit QL).
function singular(J,m,n){
  const A=Array.from({length:m},()=>new Float64Array(m));
  for(let a=0;a<m;a++)for(let b=a;b<m;b++){let s=0;const ra=a*n,rb=b*n;for(let c=0;c<n;c++)s+=J[ra+c]*J[rb+c];A[a][b]=A[b][a]=s}
  return symEig(A).map(x=>Math.sqrt(Math.max(x,0)))}
function symEig(A){
  const n=A.length,d=new Float64Array(n),e=new Float64Array(n);
  for(let i=n-1;i>0;i--){const l=i-1;let h=0,scale=0;
    if(l>0){for(let k=0;k<=l;k++)scale+=Math.abs(A[i][k]);
      if(scale===0)e[i]=A[i][l];
      else{for(let k=0;k<=l;k++){A[i][k]/=scale;h+=A[i][k]*A[i][k]}
        let f=A[i][l];const g=f>=0?-Math.sqrt(h):Math.sqrt(h);e[i]=scale*g;h-=f*g;A[i][l]=f-g;f=0;
        for(let j=0;j<=l;j++){let s=0;for(let k=0;k<=j;k++)s+=A[j][k]*A[i][k];for(let k=j+1;k<=l;k++)s+=A[k][j]*A[i][k];e[j]=s/h;f+=e[j]*A[i][j]}
        const hh=f/(h+h);for(let j=0;j<=l;j++){const fj=A[i][j],gj=e[j]-hh*fj;e[j]=gj;for(let k=0;k<=j;k++)A[j][k]-=fj*e[k]+gj*A[i][k]}}}
    else e[i]=A[i][l];
    d[i]=h}
  for(let i=0;i<n;i++)d[i]=A[i][i];
  for(let i=1;i<n;i++)e[i-1]=e[i];e[n-1]=0;
  for(let l=0;l<n;l++){let it=0,mm;
    do{for(mm=l;mm<n-1;mm++){const dd=Math.abs(d[mm])+Math.abs(d[mm+1]);if(Math.abs(e[mm])<=Number.EPSILON*dd)break}
      if(mm!==l){if(it++===60)throw new Error('eigenvalues did not converge');
        let g=(d[l+1]-d[l])/(2*e[l]),r=Math.hypot(g,1);g=d[mm]-d[l]+e[l]/(g+(g>=0?r:-r));
        let s=1,c=1,p=0,i;
        for(i=mm-1;i>=l;i--){const f=s*e[i],b=c*e[i];r=Math.hypot(f,g);e[i+1]=r;if(r===0){d[i+1]-=p;e[mm]=0;break}
          s=f/r;c=g/r;g=d[i+1]-p;r=(d[i]-g)*s+2*c*b;p=s*r;d[i+1]=g+p;g=c*r-b}
        if(r===0&&i>=l)continue;d[l]-=p;e[l]=g;e[mm]=0}}while(mm!==l)}
  return [...d].sort((a,b)=>b-a)}
function randomTerms(terms,seed){ // Gaussian factors with the norms of the factors of x*
  let s=seed>>>0;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let z=s;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296};
  const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd());
  return terms.map(x=>{const o={};for(const f of ['u','v','w']){const n=Math.hypot(...x[f]),g=Array.from({length:8},gauss),k=Math.hypot(...g);o[f]=g.map(y=>y*n/k)}return o})}
function figSpectrum(svX,svR){
  const W=1200,H=330,L=64,R=24,top=24,h=H-top-48,lo=-9,hi=2,x=i=>L+i/511*(W-L-R),y=v=>top+(hi-Math.log10(Math.max(v,10**lo)))/(hi-lo)*h;
  let g='';
  for(let k=lo;k<=hi;k++)g+=`<line class="grid" x1="${L}" y1="${y(10**k)}" x2="${W-R}" y2="${y(10**k)}"/>`+t(L-8,y(10**k)+4,pow10(k),'ix','text-anchor="end"');
  for(const i of [0,100,200,300,400,494,512])g+=t(x(Math.min(i,512)-(i?1:0)),top+h+18,i,'ix'+(i===494?' w':''),'text-anchor="middle"');
  const line=(sv,cls)=>`<polyline class="${cls}" points="${sv.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`;
  const rk=svX.filter(v=>v>1e-5*svX[0]).length;   // numerical rank: a gap of four decades separates it
  g+=`<line class="mk" x1="${x(rk-0.5)}" y1="${top}" x2="${x(rk-0.5)}" y2="${top+h}"/>`;
  g+=line(svR,'sr')+line(svX,'sx');
  g+=t(x(rk-0.5)-8,top+16,`rank ${rk} at ${m('x')}*`,'gl w','text-anchor="end"')+t(x(rk-0.5)-8,top+32,`${512-rk} numerically zero`,'gl','text-anchor="end"');
  g+=t((L+W-R)/2,H-6,'singular values of the 512 × 576 Jacobian, largest first','ix','text-anchor="middle"');
  return {html:svg(W,H,g,'Singular values of the Jacobian of the sum of 24 terms, at x* and at a random point'),rk};
}

async function main(){
  const get=async f=>{const r=await fetch(DATA+f);if(!r.ok)throw new Error(`cannot load ${f} (${r.status})`);return r.text()};
  const [xt,ct]=await Promise.all([get('oct_r24_xstar.txt'),get('oct_r24_s3_krawczyk.cert.txt')]);
  const X=parseXstar(xt),C=parseCert(ct),T=tensorO();
  // check: the 24 terms sum to T_O
  const S=new Float64Array(512);
  for(const x of X.terms)for(let i=0;i<8;i++)for(let j=0;j<8;j++){const a=x.u[i]*x.v[j];for(let k=0;k<8;k++)S[64*i+8*j+k]+=a*x.w[k]}
  let res=0;for(let q=0;q<512;q++)res=Math.max(res,Math.abs(S[q]-T[q]));
  const sig=X.terms.map(x=>{let s=0;for(let q=0;q<512;q++)if(T[q])s+=T[q]*x.u[q>>6]*x.v[(q>>3)&7]*x.w[q&7];return s});
  const p3=X.terms.map((_,q)=>image(X.terms,C.P3,q)),p2=X.terms.map((_,q)=>image(X.terms,C.P2,q));
  const groups=orbits(24,[p3,p2]).sort((a,b)=>a.length-b.length||a[0]-b[0]);
  const ok=X.terms.length===24&&res<1e-12&&p3.every(p=>p>=0)&&p2.every(p=>p>=0);
  $('o24-chk').innerHTML=`<span class="tm-mark" data-state="${ok?'complete':'error'}" aria-hidden="true"></span>${ok?`Checked: sum = T, max error ${sci(res,1)}`:'Check failed'}`;
  $('o24-terms').innerHTML=figTerms(X,sig,groups);
  $('o24-orbits').innerHTML=figOrbits(groups,p3,p2);
  $('o24-sum').textContent=fx(sig.reduce((a,b)=>a+b,0),6);
  trace($('o24-pair'));
  $('o24-bounds').innerHTML=figBounds();
  const box=figBox(X,C);$('o24-box').innerHTML=box.html;
  $('o24-boxnum').innerHTML=`κ = ${sci(C.kappa,3)}, ω = ${sci(C.omega,3)}, <i>K</i> = κ + ω = ${fx(C.K,4)} &lt; 1; η = ${sci(C.eta,3)} ≤ (1 − <i>K</i>)<i>r</i> = ${sci((1-C.K)*2**-C.sr,3)}, a margin of about ${Math.round((1-C.K)*2**-C.sr/C.eta)}. The largest coordinate of |<i>x</i>* − <i>x</i><sub>0</sub>| is ${fx(box.maxdev,4)} <i>r</i>.`;
  // the spectrum takes a few hundred milliseconds: draw it after the rest
  let seed=1;const sp=$('o24-spec'),btn=$('o24-rand');
  const draw=()=>{const t0=performance.now(),svX=singular(jacobian(X.terms),512,576),svR=singular(jacobian(randomTerms(X.terms,seed)),512,576);
    const f=figSpectrum(svX,svR);sp.innerHTML=f.html;
    $('o24-specnum').textContent=`Rank ${f.rk} at x*; at random point ${seed} the smallest singular value is ${sci(svR[511],2)} (computed in ${Math.round(performance.now()-t0)} ms).`};
  setTimeout(draw,30);
  btn.addEventListener('click',()=>{seed++;sp.classList.add('busy');setTimeout(()=>{draw();sp.classList.remove('busy')},30)});
}
main().catch(e=>{const el=$('o24-chk');if(el)el.innerHTML=`<span class="tm-mark" data-state="error" aria-hidden="true"></span>${e.message}`;console.error(e)});
}
