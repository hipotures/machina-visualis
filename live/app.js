import {renderArchive,clearArchive,resetChartZoom,formatTime} from '../renderer/renderer.js';
import {confirmDialog,validateInline,toast,setFieldError} from '../vendor/the-mechanics/the-mechanics.js';

const $ = id => document.getElementById(id);
const form = $('source-form'), select = $('experiments'), dashboard = $('dashboard');
const sizes = new WeakMap();
const archiveCache = new Map();
let prefetch;
let view, refreshRequest, currentPage, experimentItems = [], sourceItems = [], selectedId = '', pendingSelection = '', sourceSignature = '', loaded = false;
const number = new Intl.NumberFormat();
const statuses = {running:'Running',completed:'Completed',failed:'Failed',interrupted:'Interrupted'};
const pages = ['dashboard','experiments','sources'];
const uiRevision = document.querySelector('meta[name="mv-ui-revision"]')?.content;
const restoreKey = 'mv-restore-workspace';
let reloading = false;
try {
  const saved = JSON.parse(sessionStorage.getItem(restoreKey));
  sessionStorage.removeItem(restoreKey);
  if (typeof saved?.id === 'string') selectedId = saved.id;
  if ([...$('range').options].some(option => option.value === saved?.range)) $('range').value = saved.range;
} catch {}

function message(text, error = false) {
  $('message').textContent = text;
  $('message').toggleAttribute('data-error',error);
}
function report(error) {
  if (error.name === 'AbortError') return;
  if (currentPage === 'dashboard') toast({title:error.message,timeout:6000});
  else message(error.message,true);
}
function showObservation(experiment, loading = false) {
  const state = $('dashboard-state');
  const latest = experiment?.latest;
  const status = statuses[experiment?.status] || 'Unknown status';
  state.textContent = loading ? 'Loading experiment…' : latest != null
    ? status + ' · ' + formatTime(latest,undefined,true) : 'No measurements';
  state.title = !loading && latest != null ? status + ' · ' + formatTime(latest) : state.textContent;
}
function renderLive(archive) {
  renderArchive(dashboard,archive.archive,{sinceMs:archive.since,latestMs:archive.latest,sharedTime:true,showOverview:false});
}
function showPage() {
  const page = location.hash.slice(1);
  const next = pages.includes(page) ? page : 'dashboard';
  if (currentPage === next) return;
  currentPage = next;
  for (const name of pages) $('page-' + name).hidden = name !== next;
  for (const link of document.querySelectorAll('[data-view]')) {
    if (link.dataset.view === next) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.title = next[0].toUpperCase() + next.slice(1) + ' — Machina Visualis';
  if (next === 'dashboard') { resetView(); refresh(true,loaded); }
}
function openExperiment(id) {
  pendingSelection = id;
  if (currentPage === 'dashboard') refresh(true,loaded);
  else location.hash = 'dashboard';
}
function updateOverview() {
  $('nav-experiments').textContent = number.format(experimentItems.length);
  $('nav-sources').textContent = number.format(sourceItems.length);
  $('dashboard-empty').hidden = experimentItems.length > 0;
  $('dashboard-data').hidden = experimentItems.length === 0;
  $('dashboard-empty-title').textContent = sourceItems.length ? 'Waiting for experiment data' : 'Connect your first source';
  $('dashboard-empty-note').textContent = sourceItems.length ? 'Measurements will appear after a source publishes its first experiment definition and the collector synchronizes.' : 'Register a source on a compute host to collect experiment definitions and measurements automatically.';
  $('empty-source').textContent = sourceItems.length ? 'View sources' : 'Connect a source';
}
function renderExperiments() {
  const query = $('experiment-search').value.trim().toLowerCase();
  const items = experimentItems.filter(e => (e.title + ' ' + e.id).toLowerCase().includes(query));
  $('experiment-count').textContent = number.format(items.length) + ' / ' + number.format(experimentItems.length);
  $('experiment-table-wrap').hidden = !items.length;
  $('experiment-empty').hidden = !!items.length;
  $('experiment-empty-title').textContent = query ? 'No matching experiments' : 'No experiments yet';
  $('experiment-empty-note').textContent = query ? 'Try another experiment title or identifier.' : 'Collected definitions and measurements will appear here.';
  $('experiment-list').replaceChildren(...items.map(e => {
    const row = document.createElement('tr');
    const title = document.createElement('td');
    title.append(el('strong',e.title),el('span',e.id,'mv-experiment-id'));
    const count = el('td',number.format(e.count),'tm-num');
    const status = el('td',statuses[e.status] || '—');
    const latest = el('td',e.latest === null ? '—' : formatTime(e.latest));
    const version = el('td','v' + e.version);
    const controls = document.createElement('td');
    controls.append(action('Open dashboard',() => openExperiment(e.id)));
    row.append(title,status,count,latest,version,controls);
    return row;
  }));
}
function el(tag, text, cls = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
async function request(path, method = 'GET', body, signal) {
  const response = await fetch('./api/v1/' + path, {
    method, signal, redirect:'error', cache:'no-store',
    headers:body ? {'Content-Type':'application/json'} : {},
    body:JSON.stringify(body)
  });
  signal?.throwIfAborted();
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw Error(data.error || 'HTTP ' + response.status);
  }
  const revision = response.headers.get('x-mv-ui-revision');
  if (method === 'GET' && path === 'experiments' && uiRevision && revision && revision !== uiRevision && $('source-editor').hidden) {
    if (!reloading) {
      reloading = true;
      try { sessionStorage.setItem(restoreKey, JSON.stringify({id:selectedId,range:$('range').value})); } catch {}
      location.reload();
    }
    throw new DOMException('Updating Machina Visualis', 'AbortError');
  }
  return response;
}
function resetView() {
  view = null;
  clearArchive(dashboard);
}
const archiveKey = (id,span) => JSON.stringify([id,span]);
function keepArchive(next) {
  const key=archiveKey(next.id,next.span);
  archiveCache.delete(key);
  archiveCache.set(key,next);
  if(archiveCache.size>2) archiveCache.delete(archiveCache.keys().next().value);
}
function sameArchive(saved,selection,span) {
  return saved?.id===selection.id && saved.span===span && saved.version===selection.version && saved.count<=selection.count;
}
async function loadArchive(selection,span,saved,signal) {
  const {id,latest,version,count}=selection;
  const since=span && latest!==null ? latest-span*60000 : null;
  const params=new URLSearchParams({latest_snapshots:'true'});
  if(since!==null)params.set('since_ms',since);
  if(saved?.cursor)params.set('after_seq',saved.cursor);
  const response=await request('archives/'+encodeURIComponent(id)+'?'+params,'GET',undefined,signal);
  const data=await response.json();
  signal.throwIfAborted();
  const archive=params.has('after_seq')?mergeWindow(saved.archive,data,since):data;
  return {archive,since,latest,id,version,count,span,cursor:response.headers.get('x-mv-cursor')};
}
function preloadOther(selected,span) {
  if(document.hidden||experimentItems.length!==2||prefetch)return;
  const other=experimentItems.find(e=>e.id!==selected);
  if(!other)return;
  const key=archiveKey(other.id,span);
  if(sameArchive(archiveCache.get(key),other,span))return;
  const controller=new AbortController();
  const job={key,controller};
  prefetch=job;
  job.promise=loadArchive(other,span,undefined,controller.signal).then(result=>{
    keepArchive(result);
    return result;
  }).catch(()=>null).finally(()=>{if(prefetch===job)prefetch=null;});
}
function edit(source, open = true) {
  form.reset();
  $('source-editor').hidden = !open;
  $('source-editor-title').textContent = source ? 'Edit source' : 'Add source';
  for (const field of form.querySelectorAll('input')) setFieldError(field,'');
  form.dataset.id = source?.id || '';
  form.elements.name.value = source?.name || '';
  form.elements.url.value = source?.url || '';
  form.elements.token.required = !source;
  form.elements.token.placeholder = source ? 'Required for a new URL' : '';
  $('submit').textContent = source ? 'Save changes' : 'Add source';
  if (open) form.elements.name.focus();
}
function action(label, fn) {
  const button = el('button',label,'tm-btn tm-btn--ghost tm-btn--sm');
  button.type = 'button';
  button.onclick = async () => {
    try { await fn(); } catch (error) { report(error); }
  };
  return button;
}
async function mutate(id, method, data) {
  await request('sources' + (id ? '/' + id : ''),method,data);
  if (method === 'POST' || (form.dataset.id === id && (method === 'PUT' || method === 'DELETE'))) edit(undefined,false);
  toast({title: method === 'DELETE' ? 'Source removed' : 'Source saved',timeout:4000});
  await refresh();
}
function sources(items) {
  $('sources-empty').hidden = !!items.length;
  const signature = JSON.stringify(items);
  if (signature === sourceSignature) return;
  sourceSignature = signature;
  $('sources').replaceChildren(...items.map(source => {
    const {id,name,url,enabled,last_error,last_success} = source;
    const panel = el('article','','tm-panel');
    panel.toggleAttribute('data-disabled',!enabled);
    const head = el('header','','tm-panel__head');
    const state = !enabled ? ['Disabled','disabled'] : last_error ? ['Sync error','danger'] : last_success ? ['Synced','success'] : ['Waiting','pending'];
    head.append(el('strong',name,'tm-panel__title'),el('span',state[0],'tm-badge tm-badge--' + state[1]));
    const body = el('div','','tm-panel__body');
    const status = last_success ? 'Last sync ' + formatTime(last_success) : 'Waiting for first sync';
    const detail = el('div',enabled ? last_error || status : 'Collection paused','mv-source-status');
    detail.toggleAttribute('data-error',!!(enabled && last_error));
    body.append(el('div',url,'mv-source-url'),detail);
    const actions = el('div','','mv-controls');
    actions.append(action('Edit',() => edit(source)),
      action(enabled ? 'Disable' : 'Enable',() => mutate(id,'PATCH',{enabled:!enabled})),
      action('Remove',async () => {
        if (await confirmDialog({title:'Remove ' + name + '?',body:'Archived experiments will be retained.',confirm:'Remove',danger:true}))
          await mutate(id,'DELETE');
      }));
    body.append(actions);
    panel.append(head,body);
    return panel;
  }));
}

// Keep append events in the window and only the newest owner of each snapshot.
// Arrival order differs from observation order when a source reconnects.
function mergeWindow(old, delta, since) {
  const rows = new Map(old.measurements.map(m => [m.measurement_id,m]));
  for (const m of delta.measurements) rows.set(m.measurement_id,m);
  const modes = new Map(delta.definitions.at(-1).datasets.map(d => [d.id,d.mode]));
  const snapshots = new Map(), current = [];
  for (const m of rows.values()) {
    const t = Date.parse(m.observed_at);
    const datasets = Object.keys(m.datasets);
    if ((since === null || t >= since) && datasets.some(id => modes.get(id)==='append')) current.push(m);
    for (const id of datasets) {
      if (modes.get(id)!=='snapshot') continue;
      const prev = snapshots.get(id);
      if (!prev || t > prev.t || (t === prev.t && m.measurement_id > prev.m.measurement_id))
        snapshots.set(id,{t,m});
    }
  }
  delta.measurements = [...new Set([...snapshots.values()].map(x => x.m).concat(current))];
  let bytes = 0;
  for (const m of delta.measurements) {
    if (!sizes.has(m)) sizes.set(m,new TextEncoder().encode(JSON.stringify(m)).length);
    bytes += sizes.get(m);
  }
  if (current.length > 10000 || bytes > 16*1024*1024) throw Error("Choose a smaller window or download the complete archive");
  return delta;
}
async function refresh(force = false, selectionOnly = false) {
  refreshRequest?.abort();
  refreshRequest = new AbortController();
  const {signal} = refreshRequest;
  const active = refreshRequest;
  const get = path => request(path,'GET',undefined,signal);
  try {
    if (!selectionOnly) {
      const [s,e] = await Promise.all(['sources','experiments'].map(async path => (await get(path)).json()));
      signal.throwIfAborted();
      sourceItems = s.sources;
      const changed = !loaded || JSON.stringify(experimentItems) !== JSON.stringify(e.experiments);
      experimentItems = e.experiments;
      loaded = true;
      sources(sourceItems);
      updateOverview();
      if (changed) {
        select.replaceChildren(...experimentItems.map(x => new Option(x.title + ' · ' + number.format(x.count) + ' samples',x.id)));
        renderExperiments();
      }
    }
    const previous = pendingSelection || selectedId || select.value;
    pendingSelection = '';
    if (experimentItems.some(x => x.id === previous)) select.value = previous;
    const selected = experimentItems.find(x => x.id === select.value);
    selectedId = selected?.id || '';
    $('export').disabled = !selected;
    if (currentPage !== 'dashboard') {
      message('');
      return;
    }
    if (!selected) {
      resetView();
      message('');
      return;
    }
    const {id,count}=selected, span=Number($('range').value), key=archiveKey(id,span);
    if (!sameArchive(view,selected,span)) {
      resetView();
      const cached=archiveCache.get(key);
      if(sameArchive(cached,selected,span)){
        renderLive(cached);
        view=cached;
        keepArchive(cached);
      }
    }
    showObservation(selected,!view);
    if(!view||force||count!==view.count){
      let prepared;
      if(!view&&prefetch?.key===key)prepared=await prefetch.promise;
      signal.throwIfAborted();
      const next=sameArchive(prepared,selected,span)&&prepared.count===count
        ? prepared : await loadArchive(selected,span,view,signal);
      signal.throwIfAborted();
      renderLive(next);
      view=next;
      keepArchive(next);
    }
    showObservation(selected);
    message('');
    preloadOther(id,span);
  } catch (error) {
    if (error.name !== 'AbortError' && currentPage === 'dashboard' && !view) {
      $('dashboard-state').textContent = 'Could not load data';
      $('dashboard-state').title = error.message;
    }
    report(error);
  }
  finally { if (refreshRequest === active) refreshRequest = null; }
}

validateInline(form);
$('cancel').onclick = () => { edit(undefined,false); $('new-source').focus(); };
$('new-source').onclick = $('empty-add-source').onclick = () => edit();
$('empty-source').onclick = () => {
  location.hash = 'sources';
  showPage();
  if (!sourceItems.length) edit();
};
$('experiment-search').oninput = renderExperiments;
window.addEventListener('hashchange',showPage);
$('refresh').onclick = () => refresh(true);
$('reset-zoom').onclick = () => resetChartZoom(dashboard);
select.onchange = () => { selectedId = select.value; resetView(); refresh(true,loaded); };
$('range').onchange = () => { prefetch?.controller.abort(); prefetch=null; resetView(); refresh(true,loaded); };
document.addEventListener('mv:themechange', () => {
  if (view && currentPage === 'dashboard') renderLive(view);
});
document.addEventListener('mv:timezonechange', () => {
  if (view) {
    renderLive(view);
    showObservation(experimentItems.find(experiment => experiment.id === selectedId));
  }
  renderExperiments();
  sourceSignature = '';
  sources(sourceItems);
});
form.onsubmit = async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!data.token) delete data.token;
  $('submit').disabled = true;
  try { await mutate(form.dataset.id || '',form.dataset.id ? 'PUT' : 'POST',data); }
  catch (error) { report(error); }
  finally { $('submit').disabled = false; }
};
$('export').onclick = async () => {
  const id = select.value;
  if (!id || !await confirmDialog({title:'Download complete history?',body:'Review and redact this private archive before publishing.',confirm:'Download'})) return;
  try {
    const response = await request('exports/' + encodeURIComponent(id));
    const url = URL.createObjectURL(await response.blob());
    const link = el('a','Download');
    link.href = url;
    link.download = id + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),60000);
  } catch (error) { report(error); }
};
showPage();
if (currentPage !== 'dashboard') refresh();
setInterval(() => { if (!document.hidden && !refreshRequest) refresh(); },30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !refreshRequest) refresh();
});
