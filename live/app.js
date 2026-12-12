import {renderArchive,clearArchive} from '../renderer/renderer.js';
import {confirmDialog,validateInline,toast,setFieldError} from '../vendor/the-mechanics/the-mechanics.js';

const $ = id => document.getElementById(id);
const form = $('source-form'), select = $('experiments'), dashboard = $('dashboard');
const sizes = new WeakMap();
let view, refreshRequest, currentPage, experimentItems = [], sourceItems = [], selectedId = '', pendingSelection = '', sourceSignature = '', loaded = false;
const number = new Intl.NumberFormat();
const pages = ['dashboard','experiments','sources'];
try {
  const theme = localStorage.getItem('tm-theme');
  if (['light','dark','coffee'].includes(theme)) $('theme').value = theme;
} catch {}
document.documentElement.dataset.tmTheme = $('theme').value;

function message(text, error = false) {
  $('message').textContent = text;
  $('message').toggleAttribute('data-error',error);
}
function report(error) { if (error.name !== 'AbortError') message(error.message,true); }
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
  if (next === 'dashboard') { resetView(); refresh(true); }
}
function openExperiment(id) {
  pendingSelection = id;
  if (currentPage === 'dashboard') refresh(true);
  else location.hash = 'dashboard';
}
function updateOverview() {
  const enabled = sourceItems.filter(s => s.enabled);
  const errors = enabled.filter(s => s.last_error).length;
  $('nav-experiments').textContent = $('kpi-experiments').textContent = number.format(experimentItems.length);
  $('kpi-measurements').textContent = number.format(experimentItems.reduce((sum,e) => sum + e.count,0));
  $('nav-sources').textContent = $('kpi-sources').textContent = number.format(sourceItems.length);
  $('kpi-source-note').textContent = errors ? errors + ' sync errors' : enabled.length + ' enabled';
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
    const latest = el('td',e.latest === null ? '—' : new Date(e.latest).toLocaleString());
    const version = el('td','v' + e.version);
    const controls = document.createElement('td');
    controls.append(action('Open dashboard',() => openExperiment(e.id)));
    row.append(title,count,latest,version,controls);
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
  return response;
}
function resetView() {
  view = null;
  clearArchive(dashboard);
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
    const status = last_success ? 'Last sync ' + new Date(last_success).toLocaleString() : 'Waiting for first sync';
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

// Keep at most one predecessor per snapshot, even after long-running sessions.
// Arrival order differs from observation order when a source reconnects.
function mergeWindow(old, delta, since) {
  const rows = new Map(old.measurements.map(m => [m.measurement_id,m]));
  for (const m of delta.measurements) rows.set(m.measurement_id,m);
  const snapshots = delta.definitions.at(-1).datasets.filter(d => d.mode === 'snapshot');
  const baseline = new Map(), current = [];
  for (const m of rows.values()) {
    const t = Date.parse(m.observed_at);
    if (since === null || t >= since) { current.push(m); continue; }
    for (const {id} of snapshots) {
      if (!Object.hasOwn(m.datasets,id)) continue;
      const prev = baseline.get(id);
      if (!prev || t > prev.t || (t === prev.t && m.measurement_id > prev.m.measurement_id))
        baseline.set(id,{t,m});
    }
  }
  delta.measurements = [...new Set([...baseline.values()].map(x => x.m)), ...current];
  let bytes = 0;
  for (const m of delta.measurements) {
    if (!sizes.has(m)) sizes.set(m,new TextEncoder().encode(JSON.stringify(m)).length);
    bytes += sizes.get(m);
  }
  if (current.length > 10000 || bytes > 16*1024*1024) throw Error("Choose a smaller window or download the complete archive");
  return delta;
}
async function refresh(force = false) {
  refreshRequest?.abort();
  refreshRequest = new AbortController();
  const {signal} = refreshRequest;
  const active = refreshRequest;
  const get = path => request(path,'GET',undefined,signal);
  try {
    const [s,e] = await Promise.all(['sources','experiments'].map(async path => (await get(path)).json()));
    signal.throwIfAborted();
    sourceItems = s.sources;
    const nextExperiments = e.experiments;
    const changed = !loaded || JSON.stringify(experimentItems) !== JSON.stringify(nextExperiments);
    experimentItems = nextExperiments;
    loaded = true;
    sources(sourceItems);
    updateOverview();
    if (changed) renderExperiments();
    const previous = pendingSelection || selectedId || select.value;
    pendingSelection = '';
    if (changed) select.replaceChildren(...e.experiments.map(x => new Option(x.title + ' · ' + number.format(x.count) + ' samples',x.id)));
    if (e.experiments.some(x => x.id === previous)) select.value = previous;
    const selected = e.experiments.find(x => x.id === select.value);
    selectedId = selected?.id || '';
    $('export').disabled = !selected;
    if (currentPage !== 'dashboard') {
      message('Last checked ' + new Date().toLocaleTimeString());
      return;
    }
    if (!selected) {
      resetView();
      message('Last checked ' + new Date().toLocaleTimeString());
      return;
    }
    const {id,latest,version,count} = selected, span = Number($('range').value);
    const since = span && latest !== null ? latest - span * 60000 : null;
    const same = view?.id === id && view.span === span && view.version === version && view.count <= count;
    if (!same) resetView();
    if (!same || force || count !== view.count) {
      const params = new URLSearchParams();
      if (since !== null) params.set('since_ms',since);
      if (same && view.cursor) params.set('after_seq',view.cursor);
      const response = await get('archives/' + encodeURIComponent(id) + '?' + params);
      const data = await response.json();
      signal.throwIfAborted();
      const archive = params.has('after_seq') ? mergeWindow(view.archive,data,since) : data;
      renderArchive(dashboard,archive,{sinceMs:since});
      view = {archive,since,id,version,count,span,cursor:response.headers.get('x-mv-cursor')};
    }
    message('Last checked ' + new Date().toLocaleTimeString());
  } catch (error) { report(error); }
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
select.onchange = () => { selectedId = select.value; resetView(); refresh(true); };
$('range').onchange = () => { resetView(); refresh(true); };
$('theme').onchange = () => {
  document.documentElement.dataset.tmTheme = $('theme').value;
  try { localStorage.setItem('tm-theme',$('theme').value); } catch {}
  if (view && currentPage === 'dashboard') renderArchive(dashboard,view.archive,{sinceMs:view.since});
};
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
