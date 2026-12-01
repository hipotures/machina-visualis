// Home page: the octonion tensor drawn on its topic panel.
{
const {build,render,onRedraw,redraw}=window.MV;
const O=build('oct'),cells=[...O.T].map(([k,v])=>{const [i,j,kk]=k.split(',').map(Number);return {i,j,k:kk,v}});
const cv=document.getElementById('octcube');
onRedraw(()=>render(cv,O.dims,[{cells}],{pad:Math.max(24,cv.clientWidth*.1),axes:true}));
redraw();
}
