// Figure 1 of the Bilinear introduction: Strassen's 2x2 algorithm with 7 products, checked in the page.
{
const {vr,lin,build,check,termCells,render,onRedraw,redraw,trace}=window.MV;
// Strassen (1969); a = (A11, A12, A21, A22), b likewise, c_k = C(i, j) with k = 2i + j + 1.
const ROWS=[[[1,0,0,1],[1,0,0,1],[1,0,0,1]],[[0,0,1,1],[1,0,0,0],[0,0,1,-1]],[[1,0,0,0],[0,1,0,-1],[0,1,0,1]],[[0,0,0,1],[-1,0,1,0],[1,0,1,0]],
  [[1,1,0,0],[0,0,0,1],[-1,1,0,0]],[[-1,0,1,0],[1,1,0,0],[0,0,0,1]],[[0,1,0,-1],[0,0,1,1],[1,0,0,0]]];
const S=Object.assign({meta:{},rq:ROWS.map(r=>r.map(f=>f.map(x=>[x,1]))),rows:ROWS},build('gg2'));
const ok=check(S).mism===0;
const cellsT=[...S.T].map(([k,v])=>{const [i,j,kk]=k.split(',').map(Number);return {i,j,k:kk,v}});
const el=document.getElementById('strassen');
const mat=f=>`<span class="mat">${[0,1].map(r=>[0,1].map(c=>`<span>${f(r*2+c+1)}</span>`).join('')).join('')}</span>`;
const only=el.dataset.only==="sum";
el.innerHTML=(only?"":`<div class="fig4">
  <div><div class="pl">(a) Problem</div><div class="mats">${mat(k=>vr('c',k))}<span class="math">=</span>${mat(k=>vr('a',k))}${mat(k=>vr('b',k))}</div>
    <div class="math">${vr('c','k')} = Σ<sub><i>ij</i></sub> ${vr('T','ijk')} ${vr('a','i')} ${vr('b','j')}</div></div>
  <div><div class="pl">(b) Products</div><div class="math">${ROWS.map((r,q)=>`<div class="eq" data-r="${q}">${vr('m',q+1)} = (${lin(r[0],'a',1)})(${lin(r[1],'b',1)})</div>`).join('')}</div></div>
  <div><div class="pl">(c) Outputs</div><div class="math">${[0,1,2,3].map(k=>`<div class="eq">${vr('c',k+1)} = ${lin(ROWS.map(r=>r[2][k]),'m',1,q=>`<span class="mk" data-r="${q}">${vr('m',q+1)}</span>`)}</div>`).join('')}</div></div>
</div>
<div class="pl" style="margin-top:var(--tm-space-5)">(d) Tensor as a sum of rank-one tensors</div>`)+`
<div class="dsum"><div class="cube big"><canvas data-t></canvas><span class="math">${vr('T','ijk')}</span></div>${ROWS.map((_,q)=>`<span class="op">${q?'+':'='}</span><div class="cube" data-r="${q}"><canvas></canvas>${vr('m',q+1)}</div>`).join('')}</div>
<div class="legend"><span><i class="sw" style="background:var(--pos)"></i>+1</span><span><i class="sw" style="background:var(--neg)"></i>−1</span><span>empty cell: 0</span></div>`;
const st=document.getElementById('strassen-status');
if(st)st.innerHTML=`<span class="tm-mark" data-state="${ok?'complete':'error'}" aria-hidden="true"></span>${ok?'Checked: sum = T':'Check failed'}`;
onRedraw(()=>{el.querySelectorAll('.cube canvas').forEach(cv=>{const r=cv.parentElement.dataset.r;render(cv,S.dims,[{cells:r==null?cellsT:termCells(ROWS[+r])}],{pad:6})})});
trace(el);
redraw();
}
