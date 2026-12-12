import {renderArchive,clearArchive} from '../renderer/renderer.js';
import {confirmDialog,validateInline,toast,setFieldError} from '../vendor/the-mechanics/the-mechanics.js';

const $ = id => document.getElementById(id);
const form = $('source-form'), select = $('experiments'), dashboard = $('dashboard');
const sizes = new WeakMap();
let key = '', view, session = new AbortController(), refreshRequest;
try {
  key = sessionStorage.getItem('mv-key') || '';
  const theme = localStorage.getItem('tm-theme');
  if (['light','dark','coffee'].includes(theme)) $('theme').value = theme;
} catch {}
document.documentElement.dataset.tmTheme = $('theme').value;

function message(text) { $('message').textContent = text; }
function report(error) { if (error.name !== 'AbortError') message(error.message); }
function el(tag, text, cls = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
async function request(path, method = 'GET', body, signal = session.signal) {
  const response = await fetch('./api/v1/' + path, {
    method, signal, redirect:'error', cache:'no-store',
    headers:{Authorization:'Bearer ' + key, ...(body ? {'Content-Type':'application/json'} : {})},
    body:JSON.stringify(body)
  });
  signal.throwIfAborted();
  if (response.status === 401) {
    logout();
    throw Error('Access key required or invalid');
  }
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
function logout() {
  refreshRequest?.abort();
  session.abort();
  session = new AbortController();
  key = '';
  try { sessionStorage.removeItem('mv-key'); } catch {}
  $('session').hidden = $('signout').hidden = true;
  $('login').hidden = false;
  $('sources').replaceChildren();
  select.replaceChildren();
  $('export').disabled = true;
  edit();
  resetView();
  message('');
}
function edit(source) {
  form.reset();
  for (const field of form.querySelectorAll('input')) setFieldError(field,'');
  form.dataset.id = source?.id || '';
  form.elements.name.value = source?.name || '';
  form.elements.url.value = source?.url || '';
  form.elements.token.required = !source;
  form.elements.token.placeholder = source ? 'Required for a new URL' : '';
  $('submit').textContent = source ? 'Save changes' : 'Add source';
  $('cancel').hidden = !source;
  if (source) form.elements.name.focus();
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
  if (form.dataset.id === id) edit();
  toast({title: method === 'DELETE' ? 'Source removed' : 'Source saved',timeout:4000});
  await refresh();
}
function sources(items) {
  const errors = items.filter(s => s.enabled && s.last_error).length;
  $('source-summary').textContent = 'Sources (' + items.length + ')' + (errors ? ' · ' + errors + ' sync errors' : '');
  if (!items.length && !select.value) $('settings').open = true;
  $('sources').replaceChildren(...items.map(source => {
    const {id,name,url,enabled,last_error,last_success} = source;
    const panel = el('article','','tm-panel');
    panel.toggleAttribute('data-disabled',!enabled);
    const head = el('header','','tm-panel__head');
    head.append(el('strong',name,'tm-panel__title'));
    const body = el('div','','tm-panel__body');
    const status = last_success ? 'Last sync ' + new Date(last_success).toLocaleString() : 'Waiting for first sync';
    body.append(el('div',url),el('div',enabled ? last_error || status : 'Disabled','tm-meta'));
    const actions = el('div','','controls');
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
  if (!key) return;
  refreshRequest?.abort();
  refreshRequest = new AbortController();
  const {signal} = refreshRequest;
  const active = refreshRequest;
  const get = path => request(path,'GET',undefined,signal);
  try {
    const [s,e] = await Promise.all(['sources','experiments'].map(async path => (await get(path)).json()));
    signal.throwIfAborted();
    $('session').hidden = $('signout').hidden = false;
    $('login').hidden = true;
    sources(s.sources);
    const previous = select.value;
    select.replaceChildren(...e.experiments.map(x => new Option(x.title + ' · ' + x.count + ' samples',x.id)));
    if (e.experiments.some(x => x.id === previous)) select.value = previous;
    const selected = e.experiments.find(x => x.id === select.value);
    $('export').disabled = !selected;
    if (!selected) {
      resetView();
      message('No experiments yet. Register a source or wait for synchronization.');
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

validateInline($('login'));
validateInline(form);
$('login').onsubmit = event => {
  event.preventDefault();
  key = $('key').value;
  $('key').value = '';
  try { sessionStorage.setItem('mv-key',key); } catch {}
  refresh(true);
};
$('signout').onclick = logout;
$('cancel').onclick = () => edit();
$('refresh').onclick = () => refresh(true);
select.onchange = $('range').onchange = () => { resetView(); refresh(true); };
$('theme').onchange = () => {
  document.documentElement.dataset.tmTheme = $('theme').value;
  try { localStorage.setItem('tm-theme',$('theme').value); } catch {}
  if (view) renderArchive(dashboard,view.archive,{sinceMs:view.since});
};
form.onsubmit = async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!data.token) delete data.token;
  try { await mutate(form.dataset.id || '',form.dataset.id ? 'PUT' : 'POST',data); }
  catch (error) { report(error); }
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
refresh();
setInterval(() => { if (!document.hidden && !refreshRequest) refresh(); },30000);
