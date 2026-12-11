import {renderArchive} from '../renderer/renderer.js';
const root=document.querySelector('#dashboard'),demo=document.querySelector('#demo'),theme=document.querySelector('#theme');
const choices=new Set([...demo.options].map(o=>o.value));
const initial=new URLSearchParams(location.search).get('example');if(choices.has(initial))demo.value=initial;
try{const saved=localStorage.getItem('tm-theme');if(['light','dark','coffee'].includes(saved))theme.value=saved;}catch{}
document.documentElement.dataset.tmTheme=theme.value;
let archive=null,request=0;
async function load(){
  const rev=++request;
  try{const response=await fetch('./'+demo.value+'/archive.json');if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(rev!==request)return;archive=data;renderArchive(root,archive);}
  catch(e){if(rev===request)root.textContent='Cannot render example: '+e.message;}
}
demo.addEventListener('change',load);
theme.addEventListener('change',()=>{document.documentElement.dataset.tmTheme=theme.value;try{localStorage.setItem('tm-theme',theme.value)}catch{}if(archive)try{renderArchive(root,archive)}catch(e){root.textContent=e.message;}});
load();
