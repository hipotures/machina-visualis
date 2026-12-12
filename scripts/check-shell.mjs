// Verify the shared shell contract without a frontend dependency or build pipeline.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const shell=readFileSync('assets/shell.js','utf8');
for(const [mode,page,base] of [['public','bilinear/records','..'],['public','home','.'],['live','','.'],['gallery','','..']]){
  const elements=Object.fromEntries(['topbar','rail','main','themes'].map(id=>[id,{innerHTML:'',appendChild(){},addEventListener(name,fn){this[name]=fn;}}]));
  const radios=['light','dark','coffee'].map(value=>({value,checked:false}));
  let theme,saved,notification;
  const document={
    documentElement:{setAttribute(k,v){assert.equal(k,'data-tm-theme');theme=v;}},
    body:{dataset:{shell:mode,page,root:base}},
    getElementById(id){return elements[id];},
    querySelectorAll(){return radios;},
    createElement(){return {};},
    dispatchEvent(e){notification=e.detail;}
  };
  runInNewContext(shell,{document,window:{},location:{search:''},URLSearchParams,
    localStorage:{getItem(){return 'dark';},setItem(k,v){saved=v;}},
    matchMedia(){return {matches:false};},
    CustomEvent:class{constructor(name,options){this.detail=options.detail;}}});
  assert.match(elements.topbar.innerHTML,/class="tm-brand__mark" aria-hidden="true">MV/);
  assert.match(elements.topbar.innerHTML,/class="tm-segmented tm-segmented--sm/);
  assert.match(elements.rail.innerHTML,/class="tm-nav__item"/);
  assert.equal(theme,'dark');
  assert.equal(radios[1].checked,true);
  elements.themes.change({target:{value:'coffee'}});
  assert.equal(theme,'coffee');assert.equal(saved,'coffee');assert.equal(notification,'coffee');
  if(mode==='live'){
    assert.match(elements.rail.innerHTML,/data-view="dashboard"/);
    assert.match(elements.rail.innerHTML,/id="nav-experiments"/);
    assert.match(elements.rail.innerHTML,/id="nav-sources"/);
    assert.doesNotMatch(elements.topbar.innerHTML,/conjectures/);
  }
  if(page==='bilinear/records')assert.match(elements.rail.innerHTML,/records\.html" aria-current="page"/);
}
for(const file of ['live/index.html','dashboards/index.html','bilinear/records.html']){
  const html=readFileSync(file,'utf8');
  for(const name of ['tm-shell','tm-topbar','tm-sidebar','tm-main','assets/shell.js'])assert.ok(html.includes(name),file+': '+name);
}
console.log('PASS: shared branding, navigation, theme persistence and notification');
