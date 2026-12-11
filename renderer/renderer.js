// Shared renderer for protocol v1. All DOM text is inserted as textContent.
const allowedCharts = new Set(['line','bar','scatter','heatmap','pie','boxplot','candlestick','effectScatter']);
const charts = new Set();
const themes = () => {
  const s = getComputedStyle(document.documentElement);
  const dark = document.documentElement.dataset.tmTheme !== 'light';
  return { text: s.getPropertyValue('--tm-ink').trim() || (dark ? '#e5e0d7' : '#262523'),
    grid: dark ? '#504c47' : '#d8d4cb',
    palette: dark ? ['#92b9d1','#e6b07a','#91b89a','#c5a6d9','#d9cd83'] : ['#386b93','#9b5729','#3a7752','#805899','#817022'] };
};
function el(tag, cls, text) {
  const node=document.createElement(tag); if(cls)node.className=cls;
  if(text!==undefined)node.textContent=String(text); return node;
}
function optionsSafe(value, depth=0, parent='') {
  if(depth>32)throw Error('Option nesting too deep');
  if(typeof value==='string' && (value.includes('<') || /javascript:|data:|image:|https?:\/\//i.test(value)))
    throw Error('External or HTML content is not allowed');
  if(!value || typeof value!=='object')return;
  for(const [k,v] of Object.entries(value)){
    if(['__proto__','prototype','constructor','renderItem','formatter','dataset','source','graphic','rich','link','url','image','backgroundColor','color','textStyle','toolbox','aria','tooltip','animation','universalTransition','optionToContent'].includes(k))
      throw Error('Unsupported or platform-owned option: '+k);
    if(k==='data'&&!['markLine','markPoint','markArea'].includes(parent))throw Error('Data must come from a dataset');
    optionsSafe(v,depth+1,Array.isArray(value)?parent:k);
  }
}
function checkRows(rows,dataset) {
  if(!Array.isArray(rows))throw Error('Dataset rows must be an array');
  for(const row of rows) {
    if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).length!==dataset.dimensions.length)throw Error('Invalid row');
    for(const d of dataset.dimensions) {
      if(!Object.hasOwn(row,d.id))throw Error('Missing dimension '+d.id);
      const v=row[d.id];
      if(v===null && d.nullable)continue;
      const ok=d.type==='time'?typeof v==='string'&&v.endsWith('Z')&&Number.isFinite(Date.parse(v)):d.type==='integer'?Number.isSafeInteger(v):d.type==='number'?typeof v==='number'&&Number.isFinite(v):typeof v===d.type;
      if(!ok||d.min!=null&&v<d.min||d.max!=null&&v>d.max)throw Error('Invalid dimension '+d.id);
      if(d.quantization!=null){const q=(v-(d.origin??0))/d.quantization;if(!Number.isFinite(q)||Math.abs(q-Math.round(q))>Math.max(1e-8,Math.abs(q)*Number.EPSILON*4))throw Error('Invalid quantization '+d.id);}
    }
  }
}
function canonical(v){return JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);}
function uniqueMap(items,key) {
  const map=new Map();for(const x of items){if(map.has(x[key]))throw Error('Duplicate '+key);map.set(x[key],x);}return map;
}
export function archiveModel(archive,{sinceMs=null}={}) {
  if(archive.protocol_version!==1)throw Error('Unsupported protocol version');
  const definitions=uniqueMap(archive.definitions,'version');
  const definition=[...definitions.values()].sort((a,b)=>b.version-a.version)[0];
  if(!definition||definition.experiment_id!==archive.experiment_id)throw Error('Missing definition');
  const datasets=uniqueMap(definition.datasets,'id'), rows=new Map([...datasets.keys()].map(k=>[k,[]]));
  const measurements=[...archive.measurements].sort((a,b)=>(Date.parse(a.observed_at)-Date.parse(b.observed_at))||a.measurement_id.localeCompare(b.measurement_id));
  uniqueMap(measurements,'measurement_id');
  for(const m of measurements){
    const d=definitions.get(m.definition_version);
    if(!d||m.experiment_id!==archive.experiment_id||m.protocol_version!==1)throw Error('Measurement/definition mismatch');
    for(const [id,values] of Object.entries(m.datasets)){
      const old=d.datasets.find(x=>x.id===id);if(!old)throw Error('Unknown dataset '+id);checkRows(values,old);
      const current=datasets.get(id);if(!current)continue;
      if(canonical(old)!==canonical(current))throw Error('Incompatible dataset '+id);
      if(current.mode==='snapshot')rows.set(id,[...values]);else if(sinceMs===null||Date.parse(m.observed_at)>=sinceMs)rows.get(id).push(...values);
    }
  }
  return {definition,datasets,rows,measurements};
}
// Platform-owned adaptive chart presentation. It never changes dataset values,
 // declared axis bounds, units, series encodings or interpolation.
export function chartPresentation(width, height, option, timeSpan=0) {
  const narrow=width<480;
  const axes=x=>Array.isArray(x)?x:x?[x]:[];
  const xAxes=axes(option.xAxis),yAxes=axes(option.yAxis);
  const xTime=xAxes.some(a=>a.type==='time');
  const labelSize=narrow?10:12;
  const formatTime=new Intl.DateTimeFormat('en-GB',{
    timeZone:'UTC',
    ...(timeSpan>=7*86400000?{day:'2-digit',month:'short'}:
        timeSpan>=86400000?{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:
        {hour:'2-digit',minute:'2-digit',...(timeSpan<300000?{second:'2-digit'}:{}),hourCycle:'h23'})
  });
  const result={useUTC:true};
  const adapt=(axis,horizontal)=>({
    ...axis,
    ...(axis.type==='time'?{splitNumber:Math.max(2,Math.min(8,Math.floor((horizontal?width:height)/(narrow?105:100))))}:{}),
    ...(axis.type==='category'?{}:axis.type==='time'?{}:{splitNumber:axis.splitNumber??(horizontal?Math.max(2,Math.min(6,Math.floor(width/85))):Math.max(3,Math.min(6,Math.floor(height/45))))}),
    axisLabel:{...axis.axisLabel,fontSize:Math.min(axis.axisLabel?.fontSize??labelSize,labelSize),
      hideOverlap:true,margin:axis.axisLabel?.margin??6,
      ...(axis.type==='time'?{formatter:value=>formatTime.format(new Date(value)),showMinLabel:false,showMaxLabel:false}:{}),
      ...(axis.type==='category'?{interval:'auto'}:{})},
    nameTextStyle:{...axis.nameTextStyle,fontSize:labelSize},
    nameGap:axis.nameGap??10
  });
  if(xAxes.length)result.xAxis=xAxes.map(a=>adapt(a,true));
  if(yAxes.length)result.yAxis=yAxes.map(a=>adapt(a,false));
  if(xAxes.length&&yAxes.length){
    const visualMaps=axes(option.visualMap);
    const bottomLegend=visualMaps.some(v=>v.orient==='horizontal'&&(v.bottom!==undefined||v.top===undefined));
    const gap=narrow?8:16;
    result.grid={...option.grid,left:gap,right:gap,top:narrow?28:36,bottom:bottomLegend?64:(narrow?28:36),
      outerBoundsMode:'auto',outerBoundsContain:'all'};
    delete result.grid.containLabel;
    if(xTime)result.dataZoom=[{type:'inside',filterMode:'none',disabled:narrow,
      zoomOnMouseWheel:'ctrl',moveOnMouseWheel:false,moveOnMouseMove:false,preventDefaultMouseMove:false}];
  }
  return result;
}
function chartWidget(node,widget,model) {
  const option=structuredClone(widget.option);optionsSafe(option);
  if(!Array.isArray(option.series)||option.series.some(s=>!allowedCharts.has(s.type)))throw Error('Unsupported chart series');
  const {text,grid,palette}=themes();
  option.dataset=widget.datasets.map(id=>{
    const d=model.datasets.get(id);if(!d)throw Error('Unknown chart dataset '+id);
    return {dimensions:d.dimensions.map(x=>({name:x.id,type:['integer','number'].includes(x.type)?'float':x.type==='time'?'time':'ordinal'})),source:model.rows.get(id)};
  });
  const series=option.series;
  for(const s of series){
    if(!Number.isInteger(s.datasetIndex??0)||!option.dataset[s.datasetIndex??0])throw Error('Invalid datasetIndex');
  }
  const axes=x=>Array.isArray(x)?x:x?[x]:[];
  for(const axis of [...axes(option.xAxis),...axes(option.yAxis)]){
    axis.axisLabel={...axis.axisLabel,color:text};
    axis.nameTextStyle={...axis.nameTextStyle,color:text};
    axis.splitLine={...axis.splitLine,lineStyle:{color:grid}};
  }
  option.color=palette;option.backgroundColor='transparent';option.textStyle={color:text,fontFamily:'IBM Plex Sans, sans-serif'};
  option.legend={...option.legend,textStyle:{color:text}};
  option.tooltip={trigger:'item',renderMode:'richText',confine:true};
  let timeMin=Infinity,timeMax=-Infinity;
  for(const id of widget.datasets){
    const d=model.datasets.get(id);
    for(const dim of d.dimensions.filter(x=>x.type==='time')){
      for(const row of model.rows.get(id)){
        if(row[dim.id]==null)continue;
        const t=Date.parse(row[dim.id]);if(Number.isFinite(t)){timeMin=Math.min(timeMin,t);timeMax=Math.max(timeMax,t);}
      }
    }
  }
  const span=Number.isFinite(timeMin)&&Number.isFinite(timeMax)?timeMax-timeMin:0;
  option.animation=false;
  const chart=echarts.init(node,null,{renderer:'canvas'});
  let width=node.clientWidth,height=node.clientHeight;
  const presentation=()=>chartPresentation(width,height,option,span);
  try{chart.setOption({...option,...presentation()});}catch(e){chart.dispose();throw e;}charts.add(chart);
  const observer=new ResizeObserver(()=>{
    const w=node.clientWidth,h=node.clientHeight;
    if(w===width&&h===height)return;
    width=w;height=h;
    chart.resize();
    chart.setOption(presentation());
  });observer.observe(node);
  return ()=>{observer.disconnect();chart.dispose();charts.delete(chart);};
}
const disposers=new WeakMap();
export function clearArchive(root){(disposers.get(root)||[]).forEach(f=>f());disposers.delete(root);root.replaceChildren();}
export function renderArchive(root,archive,options={}) {
  clearArchive(root);
  const model=archiveModel(archive,options),{definition}=model;
  const widgets=uniqueMap(definition.widgets,'id'), used=new Set(), cleanup=[];
  disposers.set(root,cleanup);
  root.append(el('h1','mv-title',definition.title),el('p','mv-muted',definition.description||''));
  const last=model.measurements.at(-1);
  root.append(el('p','mv-muted',last?'Status: '+(last.status||'unknown')+' · '+last.observed_at:'No measurements'));
  for(const sec of definition.layout){
    const section=el('section','mv-section');section.append(el('h2','mv-section-title',sec.title));root.append(section);
    for(const panel of sec.panels){
      const p=el('article','mv-panel');p.append(el('h3','mv-panel-title',panel.title));
      const grid=el('div','mv-grid');grid.style.setProperty('--mv-columns',String(Math.max(1,Math.min(4,panel.columns))));
      p.append(grid);section.append(p);
      for(const id of panel.widgets){
        if(used.has(id)||!widgets.has(id))throw Error('Invalid widget placement '+id);used.add(id);
        const w=widgets.get(id),item=el('div','mv-widget');item.append(el('h4','mv-widget-title',w.title));grid.append(item);
        if(w.description)item.append(el('p','mv-muted',w.description));
        const first=w.datasets[0],data=model.rows.get(first);
        if(!data)throw Error('Unknown widget dataset');
        if(w.kind==='chart'){const host=el('div','mv-chart');item.append(host);cleanup.push(chartWidget(host,w,model));}
        else if(w.kind==='kpi'){
          const values=data.map(r=>r[w.field]).filter(v=>v!==null&&v!==undefined);
          let value=values.at(-1);if(values.length&&w.reduce==='min')value=values.reduce((a,b)=>Math.min(a,b));if(values.length&&w.reduce==='max')value=values.reduce((a,b)=>Math.max(a,b));if(values.length&&w.reduce==='sum')value=values.reduce((a,b)=>a+b,0);
          const unit=model.datasets.get(first).dimensions.find(d=>d.id===w.field)?.unit;
          item.append(el('div','mv-kpi',value==null?'—':String(value)+(unit?' '+unit:'')));
        }else if(w.kind==='table'){
          const cols=model.datasets.get(first).dimensions,wrap=el('div','mv-table-wrap'),t=el('table','mv-table'),h=el('thead'),hr=el('tr');
          for(const d of cols)hr.append(el('th','',d.label||d.id));h.append(hr);t.append(h);
          const body=el('tbody');for(const r of data.slice(-200)){const tr=el('tr');for(const d of cols)tr.append(el('td','',r[d.id]??'—'));body.append(tr);}t.append(body);wrap.append(t);item.append(wrap);
        }else throw Error('Unsupported widget type');
      }
    }
  }
  if(used.size!==widgets.size)throw Error('Unplaced widgets');
}
