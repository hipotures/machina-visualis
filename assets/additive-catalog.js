// Live additive catalog page: fetches additive-catalog.json from hipotures/adaptive-tensor-search
// and renders the C-constant lollipop chart, filterable table, exact BigInt F(4^k) crossover, and inspector.
{
const FEED_URL = 'https://raw.githubusercontent.com/hipotures/adaptive-tensor-search/main/additive-catalog.json';
const REPO_TREE = 'https://github.com/hipotures/adaptive-tensor-search/tree/main/';

let CATALOG = null;
let SELECTED_ID = null;
let RANK_FILTER = 'all';
let SRC_FILTER = 'all';

const $ = id => document.getElementById(id);

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function fmtRing(r) {
  if (!r) return '—';
  if (r === 'F2') return '𝔽<sub>2</sub>';
  if (r === 'Z') return 'ℤ';
  if (r === 'Z[1/2]') return 'ℤ[½]';
  return esc(r);
}

function fmtBasis(b) {
  if (b === 'standard') return 'std';
  if (b === 'alt-square') return 'alt sq';
  if (b === 'alt-rect') return 'alt rect';
  if (b === 'alt-rect-mixed') return 'mixed rect';
  return esc(b || '—');
}

function fmtSplit(arr) {
  return Array.isArray(arr) ? arr.join('+') : '0';
}

function fmtDims(arr) {
  return Array.isArray(arr) ? `(${arr.join(',')})` : '—';
}

function powBig(base, exp) {
  let out = 1n;
  const b = BigInt(base);
  for (let i = 0; i < exp; i++) out *= b;
  return out;
}

// Exact recursive operation count F(4^k) for a 4x4:R scheme with inner dims d=[dL,dR,dP],
// core ops q=[qL,qR,qP], and conversion ops c=[cL,cR,cP].
function evalRecBig(k, entry) {
  const R = BigInt(entry.rank);
  const d = entry.d || [16, 16, 16];
  const q = entry.core_split || [0, 0, 0];
  const c = entry.cob_split || [0, 0, 0];
  let T = 1n;
  for (let j = 1; j <= k; j++) {
    let step = R * T;
    for (let i = 0; i < 3; i++) {
      step += BigInt(q[i]) * powBig(d[i], j - 1);
    }
    T = step;
  }
  let Tc = 0n;
  for (let i = 0; i < 3; i++) {
    const ci = BigInt(c[i] || 0);
    if (ci === 0n) continue;
    if (d[i] === 16) {
      Tc += ci * BigInt(k) * powBig(16, k - 1);
    } else {
      Tc += ci * (powBig(d[i], k) - powBig(16, k)) / BigInt(d[i] - 16);
    }
  }
  return T + Tc;
}

function bigRatio(num, den) {
  const scale = 1000000n;
  return Number((num * scale) / den) / 1000000;
}

function shortLabel(e) {
  if (e.id === 'ats-49-zt-legs3-c2') return 'R49 legs3 (48,48,48)';
  if (e.id === 'ats-49-zt-legs3-d24') return 'R49 legs3 (24,24,24)';
  if (e.id === 'ats-49-zt-dup1-566-c4') return 'R49 dup1 (19,19,48)';
  if (e.id === 'ats-49-zt-dup2-586-c4') return 'R49 dup2 (21,25,47)';
  if (e.id === 'ats-49-zt-dup1-566-d19') return 'R49 dup1 (19,19,19)';
  if (e.id === 'ats-49-zt-dup2-586-d21-25-20') return 'R49 dup2 (21,25,20)';
  if (e.id === 'ats-48-z12-d16-l44-pt53') return 'R48 AE d=16 (173)';
  if (e.id === 'ats-48-z12-d18-18-32') return 'R48 AE (18,18,32)';
  if (e.id === 'ats-47-c5-f2-exact-c5-iso170') return 'R47 C5 iso170 (23,23,44)';
  if (e.id === 'ref-47-std-plinopt-166') return 'R47 PLinOpt 166 std';
  if (e.id === 'ref-47-std-2609') return 'R47 arXiv:2609 170 std';
  if (e.id === 'ref-48-std-plinopt-201') return 'R48 PLinOpt 201 std';
  if (e.id === 'ref-49-std-plinopt-156') return 'R49 PLinOpt 156 std';
  if (e.id === 'ats-47-f2-d16-155') return 'R47 ATS 166 d=16 (155)';
  if (e.id === 'ats-47-f2-d32-64') return 'R47 ATS 166 d=32 (64)';
  if (e.id === 'ats-47std-f2-d32-66') return 'R47 ATS C5 d=32 (66)';
  if (e.equivalence_class) {
    const cls = e.equivalence_class.split(' ')[0];
    return `R${e.rank} ${cls} C=${e.c_exact} ${fmtDims(e.d)}`;
  }
  return e.id;
}

function entryUrl(e) {
  return e.path ? REPO_TREE + encodeURI(e.path) : null;
}

function matchesFilter(e) {
  if (RANK_FILTER !== 'all' && String(e.rank) !== RANK_FILTER) return false;
  if (SRC_FILTER !== 'all' && e.source !== SRC_FILTER) return false;
  return true;
}

function renderSummary(data) {
  const entries = data.entries || [];
  const r47 = entries.filter(e => e.rank === 47);
  const r48 = entries.filter(e => e.rank === 48);
  const r49 = entries.filter(e => e.rank === 49);
  const best47 = r47.length ? Math.min(...r47.map(e => e.c)) : null;
  const best48 = r48.length ? Math.min(...r48.map(e => e.c)) : null;
  const best49 = r49.length ? Math.min(...r49.map(e => e.c)) : null;
  const exact5 = r47.filter(e => e.c_exact === '5/1').length;

  $('ac-st-47').textContent = best47 != null ? best47.toFixed(3) : '—';
  $('ac-st-c5').textContent = exact5;
  $('ac-st-48').textContent = best48 != null ? best48.toFixed(3) : '—';
  $('ac-st-49').textContent = best49 != null ? best49.toFixed(3) : '—';

  const utc = (data.updated_utc || '').replace('T', ' ').replace('Z', ' UTC');
  $('ac-status').innerHTML = `Updated <span class="tm-mono">${esc(utc)}</span> · ${entries.length} verified entries`;
}

function renderChart(data) {
  const svg = $('ac-chart-svg');
  const entries = (data.entries || []).slice().sort((a, b) => a.rank - b.rank || b.c - a.c);
  if (!entries.length) { svg.innerHTML = ''; return; }

  const W = 780, rowH = 22, topPad = 28, botPad = 36, L = 215, R = 64;
  const groups = [47, 48, 49].filter(r => entries.some(e => e.rank === r));
  const H = topPad + botPad + entries.length * rowH + groups.length * 18;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const maxC = Math.max(7.5, ...entries.map(e => e.c));
  const rawMin = Math.min(...entries.map(e => e.c));
  const minC = Math.max(1.0, Math.floor(rawMin * 2) / 2 - 0.5);
  const hi = Math.ceil(maxC * 2) / 2;
  const xOf = c => L + ((c - minC) / (hi - minC)) * (W - L - R);

  const out = [];
  const step = (hi - minC) > 4 ? 1.0 : 0.5;
  const firstTick = Math.ceil(minC / step) * step;
  for (let tick = firstTick; tick <= hi + 1e-9; tick += step) {
    const x = xOf(tick).toFixed(1);
    out.push(`<line class="grid" x1="${x}" y1="${topPad}" x2="${x}" y2="${H - botPad}"/>`);
    out.push(`<text x="${x}" y="${H - botPad + 16}" text-anchor="middle">${tick.toFixed(1)}</text>`);
  }
  const xb = xOf(5.0).toFixed(1);
  out.push(`<line class="ac-barrier" x1="${xb}" y1="${topPad - 4}" x2="${xb}" y2="${H - botPad}"/>`);
  out.push(`<text class="ac-barrier-txt" x="${xb}" y="${topPad - 9}" text-anchor="middle">C = 5 barrier</text>`);
  if (minC <= 2.0) {
    const xb2 = xOf(2.0).toFixed(1);
    out.push(`<line class="ac-barrier" x1="${xb2}" y1="${topPad - 4}" x2="${xb2}" y2="${H - botPad}"/>`);
    out.push(`<text class="ac-barrier-txt" x="${xb2}" y="${topPad - 9}" text-anchor="middle">C = 2 floor</text>`);
  }

  let y = topPad + 6;
  for (const r of groups) {
    const sub = entries.filter(e => e.rank === r);
    const ringLbl = r === 47 ? '𝔽₂' : (r === 48 ? 'ℤ[½]' : 'ℤ');
    out.push(`<text class="ac-grp" x="10" y="${y + 10}">RANK ${r} · ${ringLbl}</text>`);
    y += 18;
    for (const e of sub) {
      const x = xOf(e.c).toFixed(1);
      const x0 = xOf(minC).toFixed(1);
      const cy = (y + 8).toFixed(1);
      const isAts = e.source === 'ats';
      const isC5 = e.c_exact === '5/1';
      out.push(`<text x="${L - 10}" y="${y + 12}" text-anchor="end">${esc(shortLabel(e))}</text>`);
      out.push(`<line class="ac-stem${isC5 ? ' c5' : ''}" x1="${x0}" y1="${cy}" x2="${x}" y2="${cy}"/>`);
      out.push(`<circle class="pt${isAts ? ' zt' : ''}${isC5 ? ' c5' : ''}" cx="${x}" cy="${cy}" r="4.5"><title>${esc(e.id)}: C=${esc(e.c_exact)} (${e.c.toFixed(6)})</title></circle>`);
      out.push(`<text class="ac-val" x="${(+x + 9).toFixed(1)}" y="${y + 12}">${e.c.toFixed(3)}</text>`);
      y += rowH;
    }
  }
  out.push(`<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">Leading complexity constant C</text>`);
  svg.innerHTML = out.join('');
}

function renderTable() {
  if (!CATALOG) return;
  const entries = (CATALOG.entries || []).filter(matchesFilter);
  $('ac-table-note').textContent = `Showing ${entries.length} of ${(CATALOG.entries || []).length} entries · click any row to inspect`;

  const rows = entries.map(e => {
    const on = SELECTED_ID === e.id;
    const isC5 = e.c_exact === '5/1';
    const note = e.beats_plinopt_166_from_n
      ? `beats PL166 from n=${e.beats_plinopt_166_from_n}`
      : (e.source === 'external' ? 'reference' : '');
    const cobStr = e.cob_ops ? `${e.cob_ops} (${fmtSplit(e.cob_split)})` : '—';
    return `<tr>
      <td><button type="button" class="lc-btn${on ? ' on' : ''}" data-ac-id="${esc(e.id)}"><span class="tm-mono"><b>${esc(shortLabel(e))}</b></span></button></td>
      <td class="tm-col-num tm-num">${e.rank}</td>
      <td>${fmtRing(e.ring)}</td>
      <td class="tm-mono">${fmtBasis(e.basis)}</td>
      <td class="tm-mono">${fmtDims(e.d)}</td>
      <td class="tm-col-num tm-mono">${e.core_ops} <span class="tm-muted">(${fmtSplit(e.core_split)})</span></td>
      <td class="tm-col-num tm-mono">${cobStr}</td>
      <td class="tm-col-num tm-num"><b>${e.one_shot_n4}</b></td>
      <td class="tm-col-num tm-mono"><b>${e.c.toFixed(3)}</b>${isC5 ? ' <span class="lc-ring zt">5/1</span>' : ` <span class="tm-muted">${esc(e.c_exact)}</span>`}</td>
      <td class="tm-muted">${esc(note)}</td>
    </tr>`;
  }).join('');

  $('ac-table-wrap').innerHTML = `<table class="tm-table">
    <thead><tr>
      <th scope="col">Witness</th><th scope="col" class="tm-col-num">R</th><th scope="col">Ring</th>
      <th scope="col">Basis</th><th scope="col">d</th><th scope="col" class="tm-col-num">Core</th>
      <th scope="col" class="tm-col-num">CoB</th><th scope="col" class="tm-col-num">n=4</th>
      <th scope="col" class="tm-col-num">C</th><th scope="col">Note</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function findBaseline(entry) {
  const entries = CATALOG?.entries || [];
  if (entry.rank === 47) return entries.find(x => x.id === 'ref-47-std-plinopt-166') || entries.find(x => x.rank === 47 && x.basis === 'standard');
  if (entry.rank === 48) return entries.find(x => x.rank === 48 && x.basis === 'standard');
  if (entry.rank === 49) return entries.find(x => x.rank === 49 && x.basis === 'standard');
  return null;
}

function renderRatioSvg(entry, baseline) {
  const svg = $('ac-ratio-svg');
  if (!baseline || entry.id === baseline.id) {
    svg.innerHTML = `<text x="260" y="110" text-anchor="middle">Select an alternative-basis witness to compare against standard basis.</text>`;
    return;
  }
  const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const pts = ks.map(k => ({ k, r: bigRatio(evalRecBig(k, entry), evalRecBig(k, baseline)) }));
  const W = 520, H = 220, L = 52, R = 18, T = 20, B = 32;
  const lo = Math.min(0.75, ...pts.map(p => p.r)) - 0.03;
  const hi = Math.max(1.03, ...pts.map(p => p.r)) + 0.03;
  const xOf = k => L + ((k - 1) / (ks.length - 1)) * (W - L - R);
  const yOf = v => T + ((hi - v) / (hi - lo)) * (H - T - B);

  const out = [];
  for (let i = 0; i <= 4; i++) {
    const val = lo + ((hi - lo) * i) / 4;
    const y = yOf(val).toFixed(1);
    out.push(`<line class="grid" x1="${L}" y1="${y}" x2="${W - R}" y2="${y}"/>`);
    out.push(`<text x="${L - 6}" y="${(+y + 4).toFixed(1)}" text-anchor="end">${val.toFixed(2)}x</text>`);
  }
  const y1 = yOf(1.0).toFixed(1);
  out.push(`<line class="naive" x1="${L}" y1="${y1}" x2="${W - R}" y2="${y1}"/>`);
  out.push(`<text x="${W - R - 2}" y="${(+y1 - 4).toFixed(1)}" text-anchor="end">baseline 1.00x</text>`);

  const poly = pts.map(p => `${xOf(p.k).toFixed(1)},${yOf(p.r).toFixed(1)}`).join(' ');
  out.push(`<polyline class="line" points="${poly}"/>`);
  for (const p of pts) {
    const x = xOf(p.k).toFixed(1);
    const y = yOf(p.r).toFixed(1);
    out.push(`<circle class="pt${p.r < 1 ? ' zt' : ''}" cx="${x}" cy="${y}" r="3.5"><title>n=4^${p.k}: ${p.r.toFixed(4)}x</title></circle>`);
    if ([1, 2, 4, 6, 8, 10].includes(p.k)) {
      out.push(`<text x="${x}" y="${H - 10}" text-anchor="middle">4^${p.k}</text>`);
    }
  }
  svg.innerHTML = out.join('');
}

function selectEntry(id, scroll) {
  const entry = (CATALOG?.entries || []).find(e => e.id === id);
  if (!entry) return;
  SELECTED_ID = id;
  renderTable();

  const panel = $('ac-detail-panel');
  panel.hidden = false;
  $('ac-detail-title').textContent = shortLabel(entry);
  $('ac-detail-meta').textContent = `C = ${entry.c_exact} (${entry.c.toFixed(6)}) · core ${entry.core_ops} · CoB ${entry.cob_ops || 0} · n=4 total ${entry.one_shot_n4}`;

  const baseline = findBaseline(entry);
  renderRatioSvg(entry, baseline);

  const legs = ['L', 'R', 'P'].map((leg, i) => {
    const dM = (entry.d || [16, 16, 16])[i];
    const qM = (entry.core_split || [0, 0, 0])[i];
    const cM = (entry.cob_split || [0, 0, 0])[i];
    const tri = Array.isArray(entry.triangles) ? entry.triangles[i] : '—';
    const contrib = ((entry.rank - dM) > 0) ? (qM / (entry.rank - dM)).toFixed(3) : '—';
    return `<tr><td class="tm-mono"><b>${leg}</b></td><td class="tm-col-num tm-num">${dM}</td><td class="tm-col-num tm-num">${qM}</td><td class="tm-col-num tm-num">${cM}</td><td class="tm-col-num tm-num">${tri}</td><td class="tm-col-num tm-mono">${contrib}</td></tr>`;
  }).join('');
  $('ac-leg-table').innerHTML = `<table class="tm-table">
    <thead><tr><th>Leg</th><th class="tm-col-num">d<sub>M</sub></th><th class="tm-col-num">Core q<sub>M</sub></th><th class="tm-col-num">CoB c<sub>M</sub></th><th class="tm-col-num">Triangles</th><th class="tm-col-num">q/(R−d)</th></tr></thead>
    <tbody>${legs}</tbody>
  </table>`;

  const url = entryUrl(entry);
  $('ac-detail-links').innerHTML = url
    ? `<span>Witness files: <a class="tm-link tm-mono" href="${url}" target="_blank" rel="noopener">${esc(entry.path)}</a></span>`
    : `<span>Source: ${esc(entry.citation || entry.source || '—')}</span>`;
  $('ac-detail-notes').textContent = `${entry.equivalence_class ? entry.equivalence_class + ' · ' : ''}Base: ${entry.base_scheme || entry.citation || '—'} · Verified: ${entry.verified || '—'}`;

  if (scroll) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderCrossover(data) {
  const entries = data.entries || [];
  const base = entries.find(e => e.id === 'ref-47-std-plinopt-166');
  const c5 = entries.filter(e => e.rank === 47 && e.c_exact === '5/1');
  if (!base || !c5.length) {
    $('ac-cross-wrap').innerHTML = '<p class="tm-meta">No rank-47 exact C = 5 entries available.</p>';
    return;
  }
  const cols = [base, ...c5];
  const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const head = cols.map(e => `<th scope="col" class="tm-col-num">${esc(e.id === base.id ? 'PL166 std' : (e.equivalence_class || e.id).split(' ')[0])}</th>`).join('');
  const rows = ks.map(k => {
    const vals = cols.map(e => evalRecBig(k, e));
    let minVal = vals[0];
    for (const v of vals) if (v < minVal) minVal = v;
    const baseVal = vals[0];
    const cells = vals.map((v, i) => {
      const ratio = bigRatio(v, baseVal);
      const pct = ((ratio - 1) * 100).toFixed(2);
      const txt = i === 0 ? v.toLocaleString('en-US') : `${ratio.toFixed(4)}x (${ratio > 1 ? '+' : ''}${pct}%)`;
      return `<td class="tm-col-num tm-mono${v === minVal ? ' ac-win' : ''}">${txt}</td>`;
    }).join('');
    return `<tr><td class="tm-mono">4<sup>${k}</sup> = ${(4 ** k).toLocaleString('en-US')}</td>${cells}</tr>`;
  }).join('');

  $('ac-cross-wrap').innerHTML = `<table class="tm-table">
    <thead><tr><th scope="col">Size n</th>${head}</tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

async function load(bust) {
  const btn = $('ac-refresh');
  btn.disabled = true;
  $('ac-status').textContent = 'Fetching live feed…';
  try {
    const url = bust ? `${FEED_URL}?t=${Date.now()}` : FEED_URL;
    const res = await fetch(url, { cache: bust ? 'no-store' : 'default' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    CATALOG = await res.json();
    renderSummary(CATALOG);
    renderChart(CATALOG);
    renderTable();
    renderCrossover(CATALOG);
    const initial = (SELECTED_ID && (CATALOG.entries || []).some(e => e.id === SELECTED_ID))
      ? SELECTED_ID
      : (CATALOG.entries || []).find(e => e.c_exact === '5/1')?.id || (CATALOG.entries || [])[0]?.id;
    if (initial) selectEntry(initial, false);
  } catch (err) {
    $('ac-status').textContent = 'Failed to fetch live feed';
    $('ac-table-wrap').innerHTML = `<p class="lc-err">Could not load <code>additive-catalog.json</code> (${esc(err.message)}).</p>`;
  } finally {
    btn.disabled = false;
  }
}

$('ac-table-wrap').addEventListener('click', e => {
  const btn = e.target.closest('button[data-ac-id]');
  if (!btn) return;
  selectEntry(btn.dataset.acId, true);
});

$('ac-rank-filter').addEventListener('change', e => {
  RANK_FILTER = e.target.value;
  renderTable();
});

$('ac-src-filter').addEventListener('change', e => {
  SRC_FILTER = e.target.value;
  renderTable();
});

$('ac-refresh').addEventListener('click', () => load(true));

load(false);
}
