import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
// Load the browser ES module without requiring a Node package or build step.
const source=await readFile(new URL('../renderer/renderer.js',import.meta.url),'utf8');
const {chartPresentation,archiveModel,display,formatTime}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const option={xAxis:{type:'time'},yAxis:[{type:'value',min:0,max:100},{type:'value',position:'right',minInterval:1}],series:[{type:'line',step:'end'}]};
const mobile=chartPresentation(310,250,option,690000);
const closure=chartPresentation(310,250,{yAxis:{type:'value',scale:true}},0,{y:[4.999933899]});
assert.equal(closure.yAxis[0].axisLabel.formatter(4.999933899),'4.99993');
assert.ok(Math.abs(closure.yAxis[0].minInterval-0.00001)<1e-20);
const tiny=chartPresentation(310,250,{yAxis:{type:'value',scale:true}},0,{y:[4.2e-10]});
assert.equal(tiny.yAxis[0].axisLabel.formatter(4.2e-10),'4.2e-10');
assert.equal(mobile.xAxis[0].axisLabel.hideOverlap,true);
assert.equal(mobile.xAxis[0].splitNumber,2);
assert.equal(mobile.xAxis[0].axisLabel.formatter(Date.UTC(2026,11,11,12,5)),'12:05');
const warsaw=chartPresentation(310,250,option,690000,{},undefined,'Europe/Warsaw').xAxis[0].axisLabel.formatter;
assert.equal(warsaw(Date.UTC(2026,11,11,12,5)),'13:05');
assert.equal(warsaw(Date.UTC(2026,6,11,12,5)),'14:05');
assert.match(formatTime('2026-10-25T00:30:00Z','Europe/Warsaw'),/02:30:00 GMT\+2$/);
assert.match(formatTime('2026-10-25T01:30:00Z','Europe/Warsaw'),/02:30:00 GMT\+1$/);
assert.equal(mobile.yAxis[0].min,0);
assert.equal(mobile.yAxis[0].max,100);
assert.equal(mobile.yAxis[1].position,'right');
assert.equal(mobile.yAxis[1].minInterval,1);
assert.equal(mobile.dataZoom[0].disabled,true);
const shared=chartPresentation(1000,360,option,690000,{}, {
  bounds:{startValue:1000,endValue:2000}
});
assert.equal(shared.dataZoom.length,1);
assert.equal(shared.xAxis[0].min,1000);
assert.equal(shared.xAxis[0].max,2000);
assert.equal(mobile.grid.left,8);
const desktop=chartPresentation(1000,360,option,690000);
assert.equal(desktop.xAxis[0].splitNumber,8);
assert.equal(desktop.dataZoom[0].disabled,false);
assert.equal(desktop.dataZoom[0].zoomOnMouseWheel,'ctrl');
assert.equal(option.series[0].step,'end');
assert.equal(option.xAxis.axisLabel,undefined);
const heatmap=chartPresentation(310,250,{xAxis:{type:'category'},yAxis:{type:'category'},visualMap:{orient:'horizontal',bottom:0}});
assert.equal(heatmap.grid.bottom,82);
assert.equal(heatmap.xAxis[0].axisLabel.interval,'auto');
const ranking={xAxis:{type:'value'},yAxis:{type:'category',name:'Feature',inverse:true},legend:{show:false}};
const ranked=(height,count,start)=>chartPresentation(1000,height,ranking,0,{},undefined,'UTC',{count,start});
const compact=ranked(350,22,0);
const scrolled=ranked(350,22,18);
assert.equal(compact.yAxis[0].axisLabel.interval,0);
assert.equal(compact.yAxis[0].nameLocation,'start');
assert.equal(compact.dataZoom[0].yAxisIndex,0);
assert.equal(compact.dataZoom[0].filterMode,'none');
assert.equal(compact.dataZoom[0].endValue,7);
assert.equal(scrolled.dataZoom[0].startValue,14);
assert.equal(scrolled.dataZoom[0].endValue,21);
assert.equal(ranked(675,22,0).dataZoom[0].endValue,18);
assert.equal(ranked(350,6,12).dataZoom[0].show,false);
assert.equal(ranked(350,6,12).dataZoom[0].startValue,0);
assert.equal(ranked(350,6,12).dataZoom[0].endValue,5);
console.log('PASS: responsive axis labels, UTC time formatting, preserved bounds, mobile scrolling and heatmap space');
console.log('PASS: horizontal category windows, expanded row capacity and shorter snapshots');

assert.equal(mobile.grid.outerBoundsMode,'auto');
assert.equal(mobile.dataZoom[1].type,'slider');
assert.equal(display('9007199254740993',{precision:0}),'9007199254740993');
assert.equal(display(1.25e-10,{precision:2,notation:'scientific'}),'1.25e-10');
assert.equal(display(1.25,{precision:3}),'1.250');
assert.equal(display(null),'—');
const json=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
for(const name of ['demo-tensor','demo-cwc','demo-benchmark']){
  const archive=await json('dashboards/'+name+'/archive.json');
  assert.deepEqual(archive.definitions[0],await json('protocol/examples/'+name+'/definition.json'));
  assert.deepEqual(archive.measurements[0],await json('protocol/examples/'+name+'/measurement.json'));
  const model=archiveModel(archive);
  assert.equal(model.definition.experiment_id,name);
  assert.ok([...model.rows.values()].every(rows=>rows.length));
}
const test=await json('dashboards/demo-tensor/archive.json');
const first=test.measurements[0];
test.measurements=[{...first,measurement_id:'a',datasets:{distribution:[]}}, {...first,measurement_id:'Z'}];
assert.deepEqual(archiveModel(test).rows.get('distribution'),[]);
test.measurements[0].datasets={};
const windowed=archiveModel(test,{sinceMs:Date.parse(first.observed_at)+1});
assert.deepEqual(windowed.rows.get('distribution'), first.datasets.distribution);
assert.deepEqual(windowed.rows.get('progress'),[]);
test.measurements.push(test.measurements[0]);
assert.throws(()=>archiveModel(test),/Duplicate/);
test.measurements=[
  {...first,measurement_id:'base'},
  {...first,measurement_id:'resources',observed_at:'2026-12-16T00:00:00Z',resources:{
    cpu_pct:75,load_1m:16.5,ram_used_gib:3,ram_pct:5,gpus:{'GPU-example':{util_pct:42,vram_used_mib:1024}}
  }}
];
const withResources=archiveModel(test);
assert.equal(withResources.definition.layout.at(-1).title,'Host resources');
assert.equal(withResources.rows.get('mv_resources_host').at(-1).load_1m,16.5);
assert.equal(withResources.rows.get('mv_resources_host')[0].cpu_pct,null);
assert.equal(withResources.rows.get('mv_resources_gpu0').at(-1).util_pct,42);
assert.equal(archiveModel(test,{sinceMs:Date.parse('2026-12-17T00:00:00Z')}).rows.has('mv_resources_host'),false);
console.log('PASS: fixtures match, exact strings, precision, nulls, snapshot order, predecessor window and duplicate rejection');
