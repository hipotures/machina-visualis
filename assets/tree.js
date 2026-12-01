// Search tree: rebuilds a traced GPU flip-graph search (trace.jsonl) as a radial tree and replays it.
// Trace lines: start, d (rank drop of walk w), c (walk w restarted from a copy of walk src), p (sampled
// current state of a walk), end. Every walk points at its current node; a drop adds a child of that
// node, a copy points the walk at the source walk's node, so later drops of both become siblings.
{
const {css,mix,setup,C,esc,onRedraw,redraw}=window.MV;
const $=id=>document.getElementById(id);
const DATA=(document.body.dataset.root||'.')+'/data/flip-graph/'+(document.body.dataset.run||'sw4')+'/';
let D=null,T=Infinity,sel=-1,playing=false;

function build(text,bests){
  const ev=text.trim().split('\n').map(l=>JSON.parse(l));
  const st=ev[0],W=st.walks,cap=ev.length+1;
  const nt=new Float32Array(cap),nr=new Int16Array(cap),np=new Int32Array(cap),nz=new Int32Array(cap),nw=new Int32Array(cap);
  nr[0]=st.rank;np[0]=-1;nz[0]=st.nnz;nw[0]=-1;let N=1;
  const cur=new Int32Array(W),rank=new Int16Array(W).fill(st.rank);
  const q=[],samples=new Map();let copies=0,drops=0,lastT=-1,end=null;
  const snap=t=>{const s=Array.from(rank).sort((a,b)=>a-b);q.push([t,s[0],s[Math.floor(W*.1)],s[W>>1],s[Math.floor(W*.9)]])};
  for(const e of ev){
    if(e.t!=null&&e.t!==lastT){if(lastT>=0)snap(lastT);lastT=e.t}
    if(e.k==='d'){nt[N]=e.t;nr[N]=e.r;np[N]=cur[e.w];nz[N]=e.nnz;nw[N]=e.w;cur[e.w]=N;rank[e.w]=e.r;N++;drops++}
    else if(e.k==='c'){cur[e.w]=cur[e.src];rank[e.w]=e.r;copies++}
    else if(e.k==='p'){if(!samples.has(e.w))samples.set(e.w,[]);samples.get(e.w).push([e.t,e.r,e.nnz])}
    else if(e.k==='end')end=e;
  }
  if(lastT>=0)snap(lastT);
  const leaves=new Float64Array(N),kids=Array.from({length:N},()=>[]);
  for(let i=1;i<N;i++)kids[np[i]].push(i);
  for(let i=N-1;i>=0;i--){if(!kids[i].length)leaves[i]=1;if(i>0)leaves[np[i]]+=leaves[i]}
  const a0=new Float64Array(N),span=new Float64Array(N),ang=new Float64Array(N);span[0]=Math.PI*2;a0[0]=-Math.PI/2;
  for(let i=0;i<N;i++){let a=a0[i];ang[i]=a0[i]+span[i]/2;for(const k of kids[i]){span[k]=span[i]*leaves[k]/leaves[i];a0[k]=a;a+=span[k]}}
  let rec=-1;for(let i=1;i<N;i++)if(rec<0||nr[i]<nr[rec]||(nr[i]===nr[rec]&&nt[i]<nt[rec]))rec=i;
  const best=bests.map(txt=>{const t=+(txt.match(/t=([\d.]+)s/)||[0,0])[1];const rows=txt.split('\n').filter(l=>/^\d+:/.test(l)).map(l=>l.replace(/^\d+:\s*/,'').split(/\s+/));return {t,rank:rows.length,rows,nnz:rows.reduce((s,r)=>s+r.join('').replace(/0/g,'').length,0)}}).sort((a,b)=>a.t-b.t);
  let minR=st.rank,zmin=1e9,zmax=0;for(let i=0;i<N;i++){minR=Math.min(minR,nr[i]);zmin=Math.min(zmin,nz[i]);zmax=Math.max(zmax,nz[i])}
  return {st,N,nt,nr,np,nz,nw,ang,rec,q,samples,copies,drops,end,best,minR,zmin,zmax,tEnd:end?end.t:q[q.length-1][0]};
}
const t0=0.1;
const sliderToT=v=>v<=0?0:t0*Math.pow(D.tEnd/t0,v/1000);
const logU=t=>Math.max(0,Math.min(1,Math.log(Math.max(t,t0)/t0)/Math.log(D.tEnd/t0)));
const tToX=(t,W,pl,pr)=>pl+(W-pl-pr)*logU(t);
const tcol=t=>mix(C.pos,C.neg,logU(t));
function lineage(i){const s=new Set();while(i>=0){s.add(i);i=D.np[i]}return s}
const font=`500 11px "IBM Plex Mono",monospace`;

let geo=null;
function drawTree(){
  const [g,W,H]=setup($('cv'));const cx=W/2,cy=H/2,R=Math.min(W,H)/2-26,{st,N,nt,nr,np,ang}=D;
  const rad=r=>R*(st.rank-r)/(st.rank-D.minR);geo={cx,cy,rad};
  g.strokeStyle=css(C.grid);g.lineWidth=1;g.font=font;g.fillStyle=css(C.mute);g.textAlign='center';g.textBaseline='middle';
  for(let r=st.rank-1;r>=D.minR;r--){g.beginPath();g.arc(cx,cy,rad(r),0,Math.PI*2);g.stroke()}
  for(let r=st.rank-5;r>D.minR;r-=5)g.fillText(r,cx,cy-rad(r));
  g.fillText(D.minR,cx,cy-rad(D.minR)-12);
  const B=10,paths=Array.from({length:B},()=>new Path2D());
  for(let i=1;i<N;i++){if(nt[i]>T)continue;const p=np[i],rp=rad(nr[p]),rc=rad(nr[i]),ap=ang[p],ac=ang[i],P=paths[Math.min(B-1,Math.floor(logU(nt[i])*B))];
    P.moveTo(cx+rp*Math.cos(ap),cy+rp*Math.sin(ap));if(rp>0)P.arc(cx,cy,rp,ap,ac,ac<ap);P.lineTo(cx+rc*Math.cos(ac),cy+rc*Math.sin(ac))}
  g.lineWidth=.6;paths.forEach((P,b)=>{g.strokeStyle=css(mix(C.pos,C.neg,(b+.5)/B),.5);g.stroke(P)});
  const pick=sel>=0?sel:D.rec,path=[...lineage(pick)].filter(i=>nt[i]<=T||i===0);
  if(nt[pick]<=T){g.strokeStyle=css(C.gold);g.lineWidth=2.6;g.lineCap='round';g.beginPath();
    for(const i of path){if(i===0)continue;const p=np[i],rp=rad(nr[p]),rc=rad(nr[i]),ap=ang[p],ac=ang[i];g.moveTo(cx+rp*Math.cos(ap),cy+rp*Math.sin(ap));if(rp>0)g.arc(cx,cy,rp,ap,ac,ac<ap);g.lineTo(cx+rc*Math.cos(ac),cy+rc*Math.sin(ac))}
    g.stroke();const rc=rad(nr[pick]);g.fillStyle=css(C.gold);g.beginPath();g.arc(cx+rc*Math.cos(ang[pick]),cy+rc*Math.sin(ang[pick]),4,0,Math.PI*2);g.fill()}
  g.fillStyle=css(C.ink);g.beginPath();g.arc(cx,cy,3.5,0,Math.PI*2);g.fill();
}
function axesR(g,W,H,pl,pr,pt,pb,y){
  g.font=font;g.fillStyle=css(C.mute);g.textAlign='right';g.textBaseline='middle';g.strokeStyle=css(C.grid);g.lineWidth=1;
  for(let r=35;r<=D.st.rank;r+=5){g.fillText(r,pl-6,y(r));g.beginPath();g.moveTo(pl,y(r));g.lineTo(W-pr,y(r));g.stroke()}
}
function drawRank(){
  const [g,W,H]=setup($('rc')),pl=34,pr=10,pt=10,pb=24,{st,q}=D,r0=D.minR-1,r1=st.rank;
  const y=r=>pt+(H-pt-pb)*(r-r0)/(r1-r0),x=t=>tToX(t,W,pl,pr);
  axesR(g,W,H,pl,pr,pt,pb,y);
  g.textAlign='center';g.textBaseline='top';[0.1,1,10].concat(D.tEnd>40?[40]:[]).forEach(t=>g.fillText(t+' s',x(t),H-pb+6));
  const vis=q.filter(e=>e[0]<=T);if(!vis.length)return;
  g.fillStyle=css(C.pos,.2);g.beginPath();vis.forEach((e,i)=>i?g.lineTo(x(e[0]),y(e[2])):g.moveTo(x(e[0]),y(e[2])));for(let i=vis.length-1;i>=0;i--)g.lineTo(x(vis[i][0]),y(vis[i][4]));g.closePath();g.fill();
  const ln=(k,c,w,dash)=>{g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.beginPath();let py=null;vis.forEach((e,i)=>{const X=x(e[0]),Y=y(e[k]);if(!i)g.moveTo(X,Y);else{g.lineTo(X,py);g.lineTo(X,Y)}py=Y});g.lineTo(x(Math.min(T,D.tEnd)),py);g.stroke();g.setLineDash([])};
  ln(3,css(C.pos),1.4,[5,3]);ln(1,css(C.gold),2.4,[]);
  const cx=x(Math.min(T,D.tEnd));g.strokeStyle=css(C.ink,.4);g.lineWidth=1;g.beginPath();g.moveTo(cx,pt);g.lineTo(cx,H-pb);g.stroke();
}
function drawPhase(){
  const [g,W,H]=setup($('pc')),pl=34,pr=10,pt=10,pb=26,{st,N,nt,nr,nz}=D,r0=D.minR-1,r1=st.rank,z0=Math.floor(D.zmin/50)*50,z1=Math.ceil(D.zmax/50)*50;
  const y=r=>pt+(H-pt-pb)*(r-r0)/(r1-r0),x=z=>pl+(W-pl-pr)*(z-z0)/(z1-z0);
  axesR(g,W,H,pl,pr,pt,pb,y);
  g.textAlign='center';g.textBaseline='top';for(let z=z0;z<=z1;z+=100)g.fillText(z,x(z),H-pb+6);
  g.textAlign='right';g.textBaseline='bottom';g.fillText('nonzero coefficients',W-pr,H-pb-2);
  for(let i=0;i<N;i++){if(nt[i]>T)continue;g.fillStyle=css(tcol(nt[i]),.4);g.fillRect(x(nz[i])-1,y(nr[i])-1+((i*37)%7-3)*.25,2,2)}
  g.strokeStyle=css(C.ink,.25);g.lineWidth=.8;
  for(const s of D.samples.values()){g.beginPath();let f=true;for(const [t,r,z] of s){if(t>T)break;f?g.moveTo(x(z),y(r)):g.lineTo(x(z),y(r));f=false}g.stroke()}
  const pick=sel>=0?sel:D.rec,path=[...lineage(pick)].reverse().filter(i=>nt[i]<=T);
  g.strokeStyle=css(C.gold);g.lineWidth=2.2;g.beginPath();path.forEach((i,k)=>k?g.lineTo(x(nz[i]),y(nr[i])):g.moveTo(x(nz[i]),y(nr[i])));g.stroke();
}
function drawBar(){
  const cv=$('bc'),b=[...D.best].reverse().find(e=>e.t<=T)||null,rh=5,Hh=D.st.rank*rh+4;
  cv.style.height=Hh+'px';const [g,W]=setup(cv,Hh);
  $('bh').textContent=b?`Best scheme so far: rank ${b.rank}, ${b.nnz} nonzero coefficients (t = ${b.t.toFixed(2)} s)`:`Naive scheme: rank ${D.st.rank}`;
  const rows=b?b.rows:D.st.s.split(';').map(r=>r.split(' ')),lens=rows[0].map(f=>f.length),gap=2,cols=lens.reduce((a,c)=>a+c,0)+2*gap,cw=W/cols;
  g.fillStyle=css(C.ink,.05);let x0=0;lens.forEach(L=>{g.fillRect(x0*cw,0,L*cw,rows.length*rh);x0+=L+gap});
  rows.forEach((row,r)=>{let x=0;row.forEach((f,q)=>{[...f].forEach((ch,i)=>{if(ch==='0')return;g.fillStyle=css(ch==='+'?C.pos:C.neg);g.fillRect((x+i)*cw+.3,r*rh+.5,Math.max(cw-.6,.6),rh-1)});x+=lens[q]+gap})});
}
function info(){
  const pick=sel>=0?sel:D.rec,{nt,nr,nz,nw}=D,depth=lineage(pick).size-1;
  $('info').innerHTML=sel>=0?`<b>Selected:</b> walk ${nw[pick]}, rank ${nr[pick]} at ${nt[pick].toFixed(2)} s, ${nz[pick]} nonzero coefficients; ${depth} drops from the naive scheme. Click empty space to return to the record.`
    :`<b>Highlighted:</b> ancestry of the rank-${nr[pick]} record (walk ${nw[pick]}, ${nt[pick].toFixed(2)} s, ${nz[pick]} nonzero coefficients): ${depth} drops, passing through ${new Set([...lineage(pick)].map(i=>nw[i]).filter(w=>w>=0)).size} walks via restarts.`;
}
function now(){const b=D.q.filter(e=>e[0]<=T).pop();$('now').textContent=T>=D.tEnd?`t = ${D.tEnd.toFixed(1)} s · best ${D.minR}`:`t = ${T<1?T.toFixed(2):T.toFixed(1)} s · best ${b?b[1]:D.st.rank}`}
onRedraw(()=>{if(!D)return;drawTree();drawRank();drawPhase();drawBar();info();now()});
function setT(v){const r=$('time');r.value=v;r.style.setProperty('--tm-range-pct',v/10+'%');T=v>=1000?Infinity:sliderToT(v);redraw()}
let anim=null;
function play(){
  if(playing){playing=false;$('play').textContent='Play';cancelAnimationFrame(anim);return}
  playing=true;$('play').textContent='Pause';let v=+$('time').value;if(v>=1000)v=0;const start=performance.now()-v*12;
  const step=t=>{if(!playing)return;const nv=Math.min(1000,(t-start)/12);setT(Math.round(nv));if(nv<1000)anim=requestAnimationFrame(step);else{playing=false;$('play').textContent='Play'}};anim=requestAnimationFrame(step);
}
$('tree').addEventListener('click',e=>{
  if(!geo)return;const b=$('cv').getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;let bi=-1,bd=144;
  for(let i=1;i<D.N;i++){if(D.nt[i]>T)continue;const r=geo.rad(D.nr[i]),x=geo.cx+r*Math.cos(D.ang[i]),y=geo.cy+r*Math.sin(D.ang[i]),d=(x-mx)**2+(y-my)**2;if(d<bd){bd=d;bi=i}}
  sel=bi;redraw();
});
(async()=>{try{
  const [tr,bs]=await Promise.all([fetch(DATA+'trace.jsonl').then(r=>{if(!r.ok)throw new Error('trace '+r.status);return r.text()}),fetch(DATA+'bests.json').then(r=>r.json())]);
  D=build(tr,bs);
  $('facts').innerHTML=[[D.st.rank,'naive start'],[D.minR,'record reached'],[D.nt[D.rec].toFixed(1)+' s','to the record'],[D.st.walks.toLocaleString('en'),'walks'],[D.drops.toLocaleString('en'),'rank drops'],[D.copies.toLocaleString('en'),'restarts (forks)']].map(([b,s])=>`<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  $('run').textContent=`fmm gpu --ring ZT --format sw4 --flags 29 --islands 8 --probes 32 --slack 8 --plus-denom 0 --walks ${D.st.walks} --seconds 60 --target 33 --seed ${D.st.seed} --pool-delta ${D.st.pool_delta} --pool-every ${D.st.pool_every} --launch-ramp ${D.st.launch_ramp} --trace trace.jsonl`;
  $('time').addEventListener('input',e=>{if(playing)play();setT(+e.target.value)});
  $('play').addEventListener('click',play);
  setT(1000);
}catch(e){$('facts').innerHTML='<b>Error:</b> '+esc(e.message||e)}})();
}
