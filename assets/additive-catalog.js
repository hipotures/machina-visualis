// Live additive catalog page: fetches additive-catalog.json from hipotures/adaptive-tensor-search
// and renders canonical m×n×k stepper navigation, the C-constant lollipop chart, filterable table,
// exact BigInt recursive crossover curves (standard and 3-level cyclic cubes), and witness inspector.
{
const FEED_URL = 'https://raw.githubusercontent.com/hipotures/adaptive-tensor-search/main/additive-catalog.json';
const REPO_TREE = 'https://github.com/hipotures/adaptive-tensor-search/tree/main/';
const DEFAULT_FMT = '4x4x4';

let CATALOG = null;
let FORMATS = {};
let FMT_KEYS = [];
let CURRENT_FMT = DEFAULT_FMT;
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
  if (r === 'Q') return 'ℚ';
  return esc(r);
}

function fmtBasis(b) {
  if (b === 'standard') return 'std';
  if (b === 'alt-square') return 'alt sq';
  if (b === 'alt-square-legs') return 'alt sq';
  if (b === 'alt-rect') return 'alt rect';
  if (b === 'alt-rect-uniform') return 'alt rect';
  if (b === 'alt-rect-mixed') return 'mixed rect';
  return esc(b || '—');
}

function fmtSplit(arr) {
  return Array.isArray(arr) ? arr.join('+') : '0';
}

function fmtDims(arr) {
  return Array.isArray(arr) ? `(${arr.join(',')})` : '—';
}

function canonicalKey(dims) {
  return dims.slice().sort((a, b) => a - b).join('x');
}

function parseFormats(data) {
  const map = {};
  const raw = data.formats;
  if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      const entries = v.entries_ref === 'root' ? (data.entries || []) : (v.entries || []);
      const dims = Array.isArray(v.dims) && v.dims.length === 3
        ? v.dims.slice().sort((a, b) => a - b)
        : k.split('x').map(Number);
      map[k] = {
        key: k,
        dims,
        convention: v.convention || 'standard',
        n: v.n || dims[0],
        label: v.label || dims.join('×'),
        c_label: v.c_label || (v.convention === 'cyclic-cube' ? 'C_cube' : 'C'),
        baseline_id: v.baseline_id || null,
        run_path: v.run_path || null,
        entries,
      };
    }
  }
  if (!map[DEFAULT_FMT]) {
    map[DEFAULT_FMT] = {
      key: DEFAULT_FMT,
      dims: [4, 4, 4],
      convention: 'standard',
      n: 4,
      label: '4×4×4',
      c_label: 'C',
      baseline_id: 'ref-47-std-plinopt-166',
      run_path: 'runs/20261222-4x4-47-f2-c5',
      entries: data.entries || [],
    };
  }
  return map;
}

function activeFmt() {
  return FORMATS[CURRENT_FMT] || FORMATS[DEFAULT_FMT];
}

function isCube(fmt) {
  return fmt && fmt.convention === 'cyclic-cube';
}

function isCubeEntry(entry, fmt) {
  if (entry && entry.convention) return entry.convention === 'cyclic-cube';
  return isCube(fmt);
}

function powBig(base, exp) {
  let out = 1n;
  const b = BigInt(base);
  for (let i = 0; i < exp; i++) out *= b;
  return out;
}

// Exact recursive operation count F(N^k) for a square <N,N,N:R> step
// (either standard square format, or a 3-level cyclic cube <N,N,N:R^3>).
function evalRecBig(k, entry, fmt) {
  const cube = isCube(fmt);
  const N = BigInt(cube ? (entry.cube_n || fmt.n) : fmt.n);
  const N2 = N * N;
  const R = BigInt(cube ? (entry.cube_rank || (entry.rank ** 3)) : entry.rank);
  const d = cube
    ? [entry.cube_d || Number(N2), entry.cube_d || Number(N2), entry.cube_d || Number(N2)]
    : (entry.d || [Number(N2), Number(N2), Number(N2)]);
  const q = entry.core_split || [0, 0, 0];
  const c = entry.cob_split || [0, 0, 0];
  let T = 1n;
  for (let j = 1; j <= k; j++) {
    let step = R * T;
    for (let i = 0; i < 3; i++) {
      step += BigInt(q[i] || 0) * powBig(d[i], j - 1);
    }
    T = step;
  }
  let Tc = 0n;
  for (let i = 0; i < 3; i++) {
    const ci = BigInt(c[i] || 0);
    if (ci === 0n) continue;
    const di = BigInt(d[i]);
    if (di === N2) {
      Tc += ci * BigInt(k) * powBig(N2, k - 1);
    } else {
      Tc += ci * (powBig(di, k) - powBig(N2, k)) / (di - N2);
    }
  }
  return T + Tc;
}

function bigRatio(num, den) {
  const scale = 1000000n;
  return Number((num * scale) / den) / 1000000;
}

function oneShotVal(e) {
  if (e.one_shot != null) return e.one_shot;
  if (e.one_shot_n4 != null) return e.one_shot_n4;
  if (e.one_shot_n5 != null) return e.one_shot_n5;
  return (e.core_ops || 0) + (e.cob_ops || 0);
}

function fmtCompactInt(n) {
  if (typeof n === 'bigint') return fmtBigCount(n);
  const num = Number(n);
  return Number.isFinite(num) ? num.toLocaleString('en-US') : String(n);
}

function fmtBigCount(v) {
  const s = v.toString();
  if (s.length <= 15) return Number(v).toLocaleString('en-US');
  return `${s[0]}.${s.slice(1, 4)}e+${s.length - 1}`;
}

function isOurs(e) {
  return e.source === 'ats' || e.source === 'recta' || e.source === 'rad';
}

function isBaseline(e) {
  return e.source === 'external' || e.source === 'plinopt';
}

function shortLabel(e) {
  if (e.label) return e.label;
  if (e.id === 'ats-49-zt-legs3-c2') return 'R49 legs3 (48,48,48)';
  if (e.id === 'ats-49-zt-legs3-d24') return 'R49 legs3 (24,24,24)';
  if (e.id === 'ats-49-zt-dup1-566-c4') return 'R49 dup1 (19,19,48)';
  if (e.id === 'ats-49-zt-dup2-586-c4') return 'R49 dup2 (21,25,47)';
  if (e.id === 'ats-49-zt-dup1-566-d19') return 'R49 dup1 (19,19,19)';
  if (e.id === 'ats-49-zt-dup2-586-d21-25-20') return 'R49 dup2 (21,25,20)';
  if (e.id === 'ats-48-z12-d16-l44-pt53') return 'R48 ATS d=16 (173, CoB 101)';
  if (e.id === 'ats-48-z12-d18-18-32') return 'R48 ATS (18,18,32)';
  if (e.id === 'ats-47-c5-f2-exact-c5-iso170') return 'R47 C5 iso170 (23,23,44)';
  if (e.id === 'ref-47-std-plinopt-166') return 'R47 PLinOpt 166 std';
  if (e.id === 'ref-47-std-2609') return 'R47 arXiv:2609 170 std';
  if (e.id === 'ref-48-std-plinopt-201') return 'R48 PLinOpt 201 std';
  if (e.id === 'ref-49-std-plinopt-156') return 'R49 PLinOpt 156 std';
  if (e.id === 'ats-47-f2-d16-155') return 'R47 ATS 166 d=16 (155)';
  if (e.id === 'ats-47-f2-d32-64') return 'R47 ATS 166 d=32 (64)';
  if (e.id === 'ats-47std-f2-d32-66') return 'R47 ATS C5 d=32 (66)';
  if (e.equivalence_class) {
    const rawCls = e.equivalence_class.split(' ')[0];
    const cls = rawCls === 'AlphaEvolve' ? (e.source === 'recta' ? 'recta' : e.source === 'plinopt' ? 'PLinOpt' : 'ATS') : rawCls;
    return `R${e.rank} ${cls} C=${e.c_exact} ${fmtDims(e.d)}`;
  }
  return e.id;
}

function entryUrl(e) {
  const rel = e.source_path || e.path;
  if (!rel) return null;
  if (e.source_repo) return `https://github.com/${e.source_repo}/tree/main/${encodeURI(rel)}`;
  return REPO_TREE + encodeURI(rel);
}

function findStepTarget(dimIdx, dir) {
  const cur = activeFmt().dims;
  let bestKey = null;
  let bestDist = Infinity;
  let bestDelta = Infinity;
  for (const key of FMT_KEYS) {
    if (key === CURRENT_FMT) continue;
    const d = FORMATS[key].dims;
    if (dir < 0 && d[dimIdx] >= cur[dimIdx]) continue;
    if (dir > 0 && d[dimIdx] <= cur[dimIdx]) continue;
    const primary = Math.abs(d[dimIdx] - cur[dimIdx]);
    const dist = Math.abs(d[0] - cur[0]) + Math.abs(d[1] - cur[1]) + Math.abs(d[2] - cur[2]);
    if (dist < bestDist || (dist === bestDist && primary < bestDelta)) {
      bestDist = dist;
      bestDelta = primary;
      bestKey = key;
    }
  }
  return bestKey;
}

function findClosestKey(rawDims) {
  const exact = canonicalKey(rawDims);
  if (FORMATS[exact]) return exact;
  const target = rawDims.slice().sort((a, b) => a - b);
  let bestKey = CURRENT_FMT;
  let bestDist = Infinity;
  for (const key of FMT_KEYS) {
    const d = FORMATS[key].dims;
    const dist = Math.abs(d[0] - target[0]) + Math.abs(d[1] - target[1]) + Math.abs(d[2] - target[2]);
    if (dist < bestDist) {
      bestDist = dist;
      bestKey = key;
    }
  }
  return bestKey;
}

let FMT_TREE = {};
let OPEN_SLOT = null;

function buildFormatTree() {
  const tree = {};
  for (const key of FMT_KEYS) {
    const [m, n, k] = FORMATS[key].dims;
    if (!tree[m]) tree[m] = {};
    if (!tree[m][n]) tree[m][n] = [];
    if (!tree[m][n].includes(k)) tree[m][n].push(k);
  }
  for (const m of Object.keys(tree)) {
    for (const n of Object.keys(tree[m])) tree[m][n].sort((a, b) => a - b);
  }
  FMT_TREE = tree;
}

function slotOptions(slot) {
  const [m, n] = activeFmt().dims;
  if (slot === 0) {
    return Object.keys(FMT_TREE).map(Number).sort((a, b) => a - b).map(v => ({
      val: v,
      count: Object.values(FMT_TREE[v]).reduce((s, arr) => s + arr.length, 0),
    }));
  }
  if (slot === 1) {
    const sub = FMT_TREE[m] || {};
    return Object.keys(sub).map(Number).sort((a, b) => a - b).map(v => ({
      val: v,
      count: sub[v].length,
    }));
  }
  const arr = (FMT_TREE[m] && FMT_TREE[m][n]) || [];
  return arr.map(v => ({ val: v, count: 1 }));
}

function closeMenus() {
  OPEN_SLOT = null;
  for (let i = 0; i < 3; i++) {
    const btn = $(`ac-slot-btn-${i}`);
    const menu = $(`ac-slot-menu-${i}`);
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (menu) menu.hidden = true;
  }
}

function openSlotMenu(slot, focusSelected) {
  closeMenus();
  const btn = $(`ac-slot-btn-${slot}`);
  const menu = $(`ac-slot-menu-${slot}`);
  if (!btn || !menu) return;
  const curVal = activeFmt().dims[slot];
  const opts = slotOptions(slot);
  if (!opts.length) return;
  menu.innerHTML = opts.map(o => {
    const sel = o.val === curVal;
    const cnt = slot < 2 ? `<span class="ac-slot__cnt">${o.count}</span>` : '';
    return `<button type="button" class="ac-slot__opt" role="option" data-ac-opt-slot="${slot}" data-ac-opt-val="${o.val}" aria-selected="${sel}"><span>${o.val}</span>${cnt}</button>`;
  }).join('');
  menu.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  OPEN_SLOT = slot;
  if (focusSelected) {
    const target = menu.querySelector('[aria-selected="true"]') || menu.querySelector('.ac-slot__opt');
    if (target) target.focus();
  }
}

function pickSlotValue(slot, val) {
  const [m, n] = activeFmt().dims;
  if (slot === 0) {
    const ns = Object.keys(FMT_TREE[val] || {}).map(Number).sort((a, b) => a - b);
    const nextN = ns.includes(n) ? n : ns[0];
    const ks = FMT_TREE[val]?.[nextN] || [];
    setFormat(canonicalKey([val, nextN, ks[0]]));
    openSlotMenu(1, true);
  } else if (slot === 1) {
    const ks = FMT_TREE[m]?.[val] || [];
    setFormat(canonicalKey([m, val, ks[0]]));
    if (ks.length > 1) openSlotMenu(2, true);
    else { closeMenus(); $(`ac-slot-btn-1`)?.focus(); }
  } else {
    setFormat(canonicalKey([m, n, val]));
    closeMenus();
    $(`ac-slot-btn-2`)?.focus();
  }
}

function renderOverview() {
  const head = $('ac-overview-head');
  const wrap = $('ac-overview-chips');
  if (!head || !wrap) return;
  head.textContent = `All ${FMT_KEYS.length} indexed ⟨m, n, k⟩ formats (click to jump)`;
  wrap.innerHTML = FMT_KEYS.map(key => {
    const f = FORMATS[key];
    const cur = key === CURRENT_FMT;
    const ats = f.entries.filter(isOurs);
    const best = ats.length ? Math.min(...ats.map(e => e.c)) : null;
    const sub = best != null ? ` · ${best.toFixed(1)}` : '';
    return `<button type="button" class="ac-chip" data-ac-jump="${esc(key)}"${cur ? ' aria-current="true"' : ''}>${f.dims.join('×')}${sub}</button>`;
  }).join('');
}

function syncSteppers() {
  const fmt = activeFmt();
  const ids = ['ac-dim-m', 'ac-dim-n', 'ac-dim-k'];
  ids.forEach((id, i) => {
    const el = $(id);
    if (el) el.textContent = String(fmt.dims[i]);
  });
  const count = FMT_KEYS.length;
  const mode = isCube(fmt)
    ? `3-level cyclic cube ⟨${fmt.n},${fmt.n},${fmt.n}⟩`
    : (fmt.convention === 'direct'
      ? `rectangular ⟨${fmt.dims.join(',')}⟩`
      : `standard square ⟨${fmt.n},${fmt.n},${fmt.n}⟩`);
  $('ac-fmt-meta').textContent = `${fmt.label} · ${mode} · ${count} ${count === 1 ? 'format' : 'formats'}`;
  renderOverview();

  const runLink = $('ac-run-link');
  if (fmt.run_path) {
    runLink.href = REPO_TREE + encodeURI(fmt.run_path);
    runLink.textContent = fmt.run_path.split('/').pop();
    runLink.hidden = false;
  } else {
    runLink.hidden = true;
  }
}

function matchesFilter(e) {
  if (RANK_FILTER !== 'all' && String(e.rank) !== RANK_FILTER) return false;
  if (SRC_FILTER === 'ats' && !isOurs(e)) return false;
  if (SRC_FILTER === 'external' && !isBaseline(e)) return false;
  if (SRC_FILTER !== 'all' && SRC_FILTER !== 'ats' && SRC_FILTER !== 'external' && e.source !== SRC_FILTER) return false;
  return true;
}

function renderRankFilter(fmt) {
  const el = $('ac-rank-filter');
  const ranks = [...new Set(fmt.entries.map(e => e.rank))].sort((a, b) => a - b);
  if (ranks.length <= 1) {
    el.hidden = true;
    RANK_FILTER = 'all';
    return;
  }
  el.hidden = false;
  if (RANK_FILTER !== 'all' && !ranks.includes(+RANK_FILTER)) RANK_FILTER = 'all';
  el.innerHTML = `<legend class="tm-sr-only">Rank filter</legend>
    <label class="tm-segmented__option"><input type="radio" name="ac-rank" value="all"${RANK_FILTER === 'all' ? ' checked' : ''}>All</label>` +
    ranks.map(r => `<label class="tm-segmented__option"><input type="radio" name="ac-rank" value="${r}"${String(r) === RANK_FILTER ? ' checked' : ''}>R = ${r}</label>`).join('');
}

function renderSummary(data, fmt) {
  const entries = fmt.entries || [];
  const nums = $('ac-nums');
  if (fmt.key === '4x4x4') {
    const r47 = entries.filter(e => e.rank === 47);
    const r48 = entries.filter(e => e.rank === 48);
    const r49 = entries.filter(e => e.rank === 49);
    const best47 = r47.length ? Math.min(...r47.map(e => e.c)) : null;
    const best48 = r48.length ? Math.min(...r48.map(e => e.c)) : null;
    const best49 = r49.length ? Math.min(...r49.map(e => e.c)) : null;
    const exact5 = r47.filter(e => e.c_exact === '5/1').length;
    nums.innerHTML = `
      <div><b>${best47 != null ? best47.toFixed(3) : '—'}</b><span>best rank-47 𝔽<sub>2</sub> constant C</span></div>
      <div><b>${exact5}</b><span>rank-47 witnesses at exact C = 5</span></div>
      <div><b>${best48 != null ? best48.toFixed(3) : '—'}</b><span>best listed rank-48 ℤ[½] C</span></div>
      <div><b>${best49 != null ? best49.toFixed(3) : '—'}</b><span>best listed rank-49 ℤ C</span></div>`;
  } else {
    const ats = entries.filter(isOurs);
    const base = entries.find(e => e.id === fmt.baseline_id) || entries.find(isBaseline);
    const bestC = ats.length ? Math.min(...ats.map(e => e.c)) : null;
    const cName = isCube(fmt) ? 'C<sub>cube</sub>' : 'C';
    const bestEntry = ats.find(e => e.c === bestC);
    const asymPct = (bestC != null && base) ? `${(((bestC / base.c) - 1) * 100).toFixed(2)}%` : '—';
    const minOne = ats.length ? Math.min(...ats.map(oneShotVal)) : null;
    nums.innerHTML = `
      <div><b>${bestC != null ? bestC.toFixed(3) : '—'}</b><span>best ATS ${cName} (${bestEntry ? esc(bestEntry.c_exact) : '—'})</span></div>
      <div><b>${base ? base.c.toFixed(3) : '—'}</b><span>external baseline ${cName}</span></div>
      <div><b>${asymPct}</b><span>asymptotic reduction vs baseline</span></div>
      <div><b>${minOne != null ? fmtCompactInt(minOne) : '—'}</b><span>lowest ${isCube(fmt) ? '1-cube' : `n=${fmt.n}`} ops</span></div>`;
  }

  const utc = (data.updated_utc || '').replace('T', ' ').replace('Z', ' UTC');
  $('ac-status').innerHTML = `Updated <span class="tm-mono">${esc(utc)}</span> · ${entries.length} entries in ${esc(fmt.dims.join('×'))} (${FMT_KEYS.length} formats)`;
}

function renderChart(fmt) {
  const svg = $('ac-chart-svg');
  const entries = (fmt.entries || []).slice().sort((a, b) => a.rank - b.rank || b.c - a.c);
  const cLabel = isCube(fmt) ? 'C_cube' : 'C';
  const hasC5 = entries.some(e => e.c_exact === '5/1');
  $('ac-chart-title').textContent = hasC5
    ? `Asymptotic leading constant ${cLabel} vs. C = 5 distinct-row barrier`
    : `Asymptotic leading constant ${cLabel} vs. C = 2 universal DRB floor`;
  $('ac-chart-cap').innerHTML = hasC5
    ? `<b>Leading constant <i>${esc(cLabel)}</i>.</b> Dashed vertical lines mark <span class="m"><i>C</i> = 5</span> (flip-free distinct-row barrier) and <span class="m"><i>C</i> = 2</span> (Beniamini–Schwartz universal floor). Filled circles are ATS / recta verified witnesses; hollow circles are external references.`
    : `<b>Leading constant <i>${esc(cLabel)}</i>.</b> Dashed vertical line marks <span class="m"><i>C</i> = 2</span>, the Beniamini–Schwartz universal DRB lower bound. Filled circles are ATS-verified exact-<span class="m">ℤ</span> witnesses; hollow circles are external standard-basis references.`;

  if (!entries.length) { svg.innerHTML = ''; return; }

  const W = 780, rowH = 22, topPad = 28, botPad = 36, L = 215, R = 64;
  const groups = [...new Set(entries.map(e => e.rank))].sort((a, b) => a - b);
  const H = topPad + botPad + entries.length * rowH + groups.length * 18;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

  const maxC = Math.max(6.2, ...entries.map(e => e.c));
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
  if (hasC5 && minC <= 5.0 && hi >= 5.0) {
    const xb = xOf(5.0).toFixed(1);
    out.push(`<line class="ac-barrier" x1="${xb}" y1="${topPad - 4}" x2="${xb}" y2="${H - botPad}"/>`);
    out.push(`<text class="ac-barrier-txt" x="${xb}" y="${topPad - 9}" text-anchor="middle">C = 5 barrier</text>`);
  }
  if (minC <= 2.0 && hi >= 2.0) {
    const xb2 = xOf(2.0).toFixed(1);
    out.push(`<line class="ac-barrier" x1="${xb2}" y1="${topPad - 4}" x2="${xb2}" y2="${H - botPad}"/>`);
    out.push(`<text class="ac-barrier-txt" x="${xb2}" y="${topPad - 9}" text-anchor="middle">C = 2 floor</text>`);
  }

  let y = topPad + 6;
  for (const r of groups) {
    const sub = entries.filter(e => e.rank === r);
    const ring = sub[0]?.ring;
    const ringLbl = ring === 'F2' ? '𝔽₂' : (ring === 'Z[1/2]' ? 'ℤ[½]' : 'ℤ');
    out.push(`<text class="ac-grp" x="10" y="${y + 10}">RANK ${r} · ${ringLbl}</text>`);
    y += 18;
    for (const e of sub) {
      const x = xOf(e.c).toFixed(1);
      const x0 = xOf(minC).toFixed(1);
      const cy = (y + 8).toFixed(1);
      const isAts = isOurs(e);
      const isExactHit = e.c_exact === '5/1' || e.c_exact === '2/1';
      out.push(`<text x="${L - 10}" y="${y + 12}" text-anchor="end">${esc(shortLabel(e))}</text>`);
      out.push(`<line class="ac-stem${isExactHit ? ' c5' : ''}" x1="${x0}" y1="${cy}" x2="${x}" y2="${cy}"/>`);
      out.push(`<circle class="pt${isAts ? ' zt' : ''}${isExactHit ? ' c5' : ''}" cx="${x}" cy="${cy}" r="4.5"><title>${esc(e.id)}: ${esc(cLabel)}=${esc(e.c_exact)} (${e.c.toFixed(6)})</title></circle>`);
      out.push(`<text class="ac-val" x="${(+x + 9).toFixed(1)}" y="${y + 12}">${e.c.toFixed(3)}</text>`);
      y += rowH;
    }
  }
  out.push(`<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">Leading complexity constant ${esc(cLabel)}</text>`);
  svg.innerHTML = out.join('');
}

function renderTable() {
  if (!CATALOG) return;
  const fmt = activeFmt();
  const cube = isCube(fmt);
  const entries = (fmt.entries || []).filter(matchesFilter).slice().sort((a, b) => a.rank - b.rank || b.c - a.c || oneShotVal(b) - oneShotVal(a));
  $('ac-table-note').textContent = `Showing ${entries.length} of ${(fmt.entries || []).length} entries · click any row to inspect`;

  const shotLbl = cube ? '1-cube' : `n=${fmt.n}`;
  const cLbl = cube ? 'C<sub>cube</sub>' : 'C';
  const rows = entries.map(e => {
    const on = SELECTED_ID === e.id;
    const isHit = e.c_exact === '5/1' || e.c_exact === '2/1';
    const note = e.note
      ? e.note
      : (e.beats_plinopt_166_from_n
        ? `beats PL166 from n=${e.beats_plinopt_166_from_n}`
        : (isBaseline(e) ? 'reference' : ''));
    const entryCube = isCubeEntry(e, fmt);
    const cobStr = e.cob_ops
      ? (entryCube ? `${fmtCompactInt(e.cob_1l_ops || 0)} <span class="tm-muted">(${fmtSplit(e.cob_1l_split)})</span>` : `${fmtCompactInt(e.cob_ops)} <span class="tm-muted">(${fmtSplit(e.cob_split)})</span>`)
      : '—';
    const coreStr = entryCube
      ? `${fmtCompactInt(e.core_ops)} <span class="tm-muted">(q<sub>f</sub> ${fmtSplit(e.q_fwd)})</span>`
      : `${fmtCompactInt(e.core_ops)} <span class="tm-muted">(${fmtSplit(e.core_split)})</span>`;
    return `<tr>
      <td><button type="button" class="lc-btn${on ? ' on' : ''}" data-ac-id="${esc(e.id)}"><span class="tm-mono"><b>${esc(shortLabel(e))}</b></span></button></td>
      <td class="tm-col-num tm-num">${e.rank}</td>
      <td>${fmtRing(e.ring)}</td>
      <td class="tm-mono">${fmtBasis(e.basis)}</td>
      <td class="tm-mono">${fmtDims(e.d)}</td>
      <td class="tm-col-num tm-mono">${coreStr}</td>
      <td class="tm-col-num tm-mono">${cobStr}</td>
      <td class="tm-col-num tm-num"><b>${fmtCompactInt(oneShotVal(e))}</b></td>
      <td class="tm-col-num tm-mono"><b>${e.c.toFixed(3)}</b>${isHit ? ` <span class="lc-ring zt">${esc(e.c_exact)}</span>` : ` <span class="tm-muted">${esc(e.c_exact)}</span>`}</td>
      <td class="tm-muted">${esc(note)}</td>
    </tr>`;
  }).join('');

  const cobHead = cube ? 'CoB (1L)' : 'CoB';
  $('ac-table-wrap').innerHTML = `<table class="tm-table">
    <thead><tr>
      <th scope="col">Witness</th><th scope="col" class="tm-col-num">R</th><th scope="col">Ring</th>
      <th scope="col">Basis</th><th scope="col">d</th><th scope="col" class="tm-col-num">${cube ? 'Core (cube)' : 'Core'}</th>
      <th scope="col" class="tm-col-num">${cobHead}</th><th scope="col" class="tm-col-num">${shotLbl}</th>
      <th scope="col" class="tm-col-num">${cLbl}</th><th scope="col">Note</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function findBaseline(entry, fmt) {
  const entries = fmt.entries || [];
  if (fmt.key === '4x4x4') {
    if (entry.rank === 47) return entries.find(x => x.id === 'ref-47-std-plinopt-166') || entries.find(x => x.rank === 47 && x.basis === 'standard');
    if (entry.rank === 48) return entries.find(x => x.rank === 48 && x.basis === 'standard');
    if (entry.rank === 49) return entries.find(x => x.rank === 49 && x.basis === 'standard');
  }
  return entries.find(x => x.id === fmt.baseline_id) || entries.find(x => x.rank === entry.rank && x.basis === 'standard') || null;
}

function renderRatioSvg(entry, baseline, fmt) {
  const svg = $('ac-ratio-svg');
  if (!baseline || entry.id === baseline.id) {
    svg.innerHTML = `<text x="260" y="110" text-anchor="middle">Select an alternative-basis witness to compare against standard basis.</text>`;
    return;
  }
  const N = fmt.n;
  const ks = isCube(fmt) ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const pts = ks.map(k => ({ k, r: bigRatio(evalRecBig(k, entry, fmt), evalRecBig(k, baseline, fmt)) }));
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
    out.push(`<circle class="pt${p.r < 1 ? ' zt' : ''}" cx="${x}" cy="${y}" r="3.5"><title>n=${N}^${p.k}: ${p.r.toFixed(4)}x</title></circle>`);
    if (ks.length <= 8 || [1, 2, 4, 6, 8, 10].includes(p.k)) {
      out.push(`<text x="${x}" y="${H - 10}" text-anchor="middle">${N}^${p.k}</text>`);
    }
  }
  svg.innerHTML = out.join('');
}

function selectEntry(id, scroll) {
  const fmt = activeFmt();
  const entry = (fmt.entries || []).find(e => e.id === id);
  if (!entry) return;
  const cube = isCubeEntry(entry, fmt);
  SELECTED_ID = id;
  renderTable();

  const panel = $('ac-detail-panel');
  panel.hidden = false;
  $('ac-detail-title').textContent = shortLabel(entry);
  const cName = cube ? 'C_cube' : 'C';
  const shotName = cube ? `1-cube (n=${fmt.n})` : (fmt.convention === 'direct' || (entry.convention === 'direct') ? '1-shot' : `n=${fmt.n}`);
  $('ac-detail-meta').textContent = `${cName} = ${entry.c_exact} (${entry.c.toFixed(6)}) · core ${fmtCompactInt(entry.core_ops)} · CoB ${fmtCompactInt(entry.cob_ops || 0)} · ${shotName} ${fmtCompactInt(oneShotVal(entry))}`;
  $('ac-ratio-label').innerHTML = `RATIO F(${fmt.n}<sup>k</sup>) / STANDARD BASELINE`;

  const baseline = cube === isCube(fmt) ? findBaseline(entry, fmt) : null;
  renderRatioSvg(entry, baseline, fmt);

  const legNames = cube ? ['U (mode 0)', 'V (mode 1)', 'W (mode 2)'] : ['L', 'R', 'P'];
  const legs = legNames.map((leg, i) => {
    const dM = (entry.d || [0, 0, 0])[i];
    const qM = cube ? (entry.q_fwd || [0, 0, 0])[i] : (entry.core_split || [0, 0, 0])[i];
    const cM = cube ? (entry.cob_1l_split || [0, 0, 0])[i] : (entry.cob_split || [0, 0, 0])[i];
    const extra = cube
      ? `${fmtCompactInt((entry.core_split || [0, 0, 0])[i])} / ${fmtCompactInt((entry.cob_split || [0, 0, 0])[i])}`
      : (Array.isArray(entry.triangles) ? entry.triangles[i] : '—');
    const last = cube
      ? (Array.isArray(entry.cob_uneg) ? entry.cob_uneg[i] : '—')
      : (((entry.rank - dM) > 0) ? (qM / (entry.rank - dM)).toFixed(3) : '—');
    return `<tr><td class="tm-mono"><b>${leg}</b></td><td class="tm-col-num tm-num">${dM}</td><td class="tm-col-num tm-num">${qM}</td><td class="tm-col-num tm-num">${cM}</td><td class="tm-col-num tm-mono">${extra}</td><td class="tm-col-num tm-mono">${last}</td></tr>`;
  }).join('');
  $('ac-leg-table').innerHTML = `<table class="tm-table">
    <thead><tr><th>Leg</th><th class="tm-col-num">d<sub>M</sub></th><th class="tm-col-num">${cube ? 'q<sub>fwd</sub>' : 'Core q<sub>M</sub>'}</th><th class="tm-col-num">${cube ? 'CoB (1L)' : 'CoB c<sub>M</sub>'}</th><th class="tm-col-num">${cube ? 'Cube q / CoB' : 'Triangles'}</th><th class="tm-col-num">${cube ? 'CoB uneg' : 'q/(R−d)'}</th></tr></thead>
    <tbody>${legs}</tbody>
  </table>`;

  const url = entryUrl(entry);
  $('ac-detail-links').innerHTML = url
    ? `<span>Witness files: <a class="tm-link tm-mono" href="${url}" target="_blank" rel="noopener">${esc(entry.path)}</a></span>`
    : `<span>Source: ${esc(entry.citation || entry.source || '—')}</span>`;
  $('ac-detail-notes').textContent = `${entry.equivalence_class ? entry.equivalence_class + ' · ' : ''}Base: ${entry.base_scheme || entry.citation || '—'} · Verified: ${entry.verified || '—'}`;

  if (scroll) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderCrossover(fmt) {
  const entries = fmt.entries || [];
  const cube = isCube(fmt);
  const N = fmt.n;
  const base = entries.find(e => e.id === fmt.baseline_id) || entries.find(isBaseline);
  const candidates = fmt.key === '4x4x4'
    ? entries.filter(e => e.rank === 47 && e.c_exact === '5/1')
    : entries.filter(e => isOurs(e) && isCubeEntry(e, fmt) === cube);

  if (!base || !candidates.length) {
    $('ac-cross-wrap').innerHTML = '<p class="tm-meta">No comparison entries available for this format.</p>';
    return;
  }

  $('ac-cross-title').innerHTML = fmt.key === '4x4x4'
    ? 'Exact recursive crossover for rank-47 𝔽<sub>2</sub> witnesses'
    : `Exact recursive crossover for ${esc(fmt.dims.join('×'))} exact-ℤ witnesses`;
  $('ac-cross-meta').textContent = `Exact BigInt recurrence F(${N}^k) vs. ${shortLabel(base)}`;

  const Rstep = cube ? (base.cube_rank || (base.rank ** 3)) : base.rank;
  $('ac-cross-note').innerHTML = `Computed in exact arbitrary-precision integer arithmetic from <span class="m"><i>T</i><sub>core</sub>(<i>k</i>) = ${Rstep.toLocaleString('en-US')}·<i>T</i><sub>core</sub>(<i>k</i>−1) + ∑<sub><i>M</i></sub> <i>q<sub>M</sub></i>·<i>d<sub>M</sub></i><sup><i>k</i>−1</sup></span> (<span class="m"><i>T</i><sub>core</sub>(0) = 1</span>) plus <span class="m"><i>T</i><sub>CoB</sub>(<i>k</i>) = ∑<sub><i>M</i></sub> <i>c<sub>M</sub></i>·(<i>d<sub>M</sub><sup>k</sup></i> − ${N * N}<sup><i>k</i></sup>) / (<i>d<sub>M</sub></i> − ${N * N})</span> (or <span class="m"><i>c<sub>M</sub></i>·<i>k</i>·${N * N}<sup><i>k</i>−1</sup></span> when <span class="m"><i>d<sub>M</sub></i> = ${N * N}</span>). Bold cell marks the lowest total operation count at that matrix size.`;

  const cols = [base, ...candidates];
  const ks = cube ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const head = cols.map((e, i) => {
    let lbl = shortLabel(e).split(' (')[0];
    if (fmt.key === '4x4x4' && i > 0) {
      lbl = e.id === 'ats-47-c5-f2-exact-c5-iso170'
        ? 'C5 iso170'
        : (e.equivalence_class || e.id).split(' ')[0];
    }
    return `<th scope="col" class="tm-col-num">${esc(lbl)}</th>`;
  }).join('');
  const rows = ks.map(k => {
    const vals = cols.map(e => evalRecBig(k, e, fmt));
    let minVal = vals[0];
    for (const v of vals) if (v < minVal) minVal = v;
    const baseVal = vals[0];
    const cells = vals.map((v, i) => {
      const ratio = bigRatio(v, baseVal);
      const pct = ((ratio - 1) * 100).toFixed(2);
      const txt = i === 0
        ? fmtBigCount(v)
        : `${ratio.toFixed(4)}x (${ratio > 1 ? '+' : ''}${pct}%)`;
      return `<td class="tm-col-num tm-mono${v === minVal ? ' ac-win' : ''}">${txt}</td>`;
    }).join('');
    const sz = N ** k;
    const szTxt = sz <= 1e12 ? `${N}<sup>${k}</sup> = ${sz.toLocaleString('en-US')}` : `${N}<sup>${k}</sup>`;
    return `<tr><td class="tm-mono">${szTxt}</td>${cells}</tr>`;
  }).join('');

  $('ac-cross-wrap').innerHTML = `<table class="tm-table">
    <thead><tr><th scope="col">Size n</th>${head}</tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderAll() {
  if (!CATALOG) return;
  const fmt = activeFmt();
  syncSteppers();
  renderRankFilter(fmt);
  renderSummary(CATALOG, fmt);
  renderChart(fmt);
  renderTable();
  renderCrossover(fmt);
  const initial = (SELECTED_ID && fmt.entries.some(e => e.id === SELECTED_ID))
    ? SELECTED_ID
    : (fmt.entries.find(e => e.c_exact === '5/1')?.id
      || fmt.entries.find(e => e.c_exact === '2/1')?.id
      || fmt.entries[0]?.id);
  if (initial) selectEntry(initial, false);
  else $('ac-detail-panel').hidden = true;
}

function setFormat(key) {
  if (!FORMATS[key] || key === CURRENT_FMT) {
    syncSteppers();
    return;
  }
  CURRENT_FMT = key;
  SELECTED_ID = null;
  RANK_FILTER = 'all';
  SRC_FILTER = 'all';
  const srcAll = $('ac-src-filter')?.querySelector('input[value="all"]');
  if (srcAll) srcAll.checked = true;
  const url = new URL(location.href);
  if (key === DEFAULT_FMT) url.searchParams.delete('fmt');
  else url.searchParams.set('fmt', key);
  history.replaceState(null, '', url);
  renderAll();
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
    FORMATS = parseFormats(CATALOG);
    FMT_KEYS = Object.keys(FORMATS).sort((a, b) => {
      const da = FORMATS[a].dims, db = FORMATS[b].dims;
      return da[0] - db[0] || da[1] - db[1] || da[2] - db[2];
    });
    buildFormatTree();
    const req = new URLSearchParams(location.search).get('fmt');
    if (req && FORMATS[req]) CURRENT_FMT = req;
    else if (!FORMATS[CURRENT_FMT]) CURRENT_FMT = FORMATS[DEFAULT_FMT] ? DEFAULT_FMT : FMT_KEYS[0];
    renderAll();
  } catch (err) {
    $('ac-status').textContent = 'Failed to fetch live feed';
    $('ac-table-wrap').innerHTML = `<p class="lc-err">Could not load <code>additive-catalog.json</code> (${esc(err.message)}).</p>`;
  } finally {
    btn.disabled = false;
  }
}

$('ac-fmt-bar').addEventListener('click', e => {
  const slotBtn = e.target.closest('.ac-slot__btn');
  if (slotBtn) {
    const slot = +slotBtn.closest('.ac-slot').dataset.slot;
    if (OPEN_SLOT === slot) closeMenus();
    else openSlotMenu(slot, false);
    return;
  }
  const opt = e.target.closest('[data-ac-opt-slot]');
  if (opt) pickSlotValue(+opt.dataset.acOptSlot, +opt.dataset.acOptVal);
});

$('ac-fmt-bar').addEventListener('keydown', e => {
  const opt = e.target.closest('[data-ac-opt-slot]');
  if (e.key === 'Escape' && OPEN_SLOT !== null) {
    const prev = OPEN_SLOT;
    closeMenus();
    $(`ac-slot-btn-${prev}`)?.focus();
    e.preventDefault();
    return;
  }
  if (opt && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End')) {
    const menu = opt.closest('.ac-slot__menu');
    const all = [...menu.querySelectorAll('.ac-slot__opt')];
    const i = all.indexOf(opt);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length;
    all[next]?.focus();
    e.preventDefault();
  }
});

document.addEventListener('click', e => {
  if (OPEN_SLOT !== null && !e.target.closest('#ac-fmt-bar')) closeMenus();
});

$('ac-fmt-reset').addEventListener('click', () => {
  closeMenus();
  setFormat(DEFAULT_FMT);
});

$('ac-fmt-overview').addEventListener('click', () => {
  const ov = $('ac-overview');
  const open = ov.hidden;
  ov.hidden = !open;
  $('ac-fmt-overview').setAttribute('aria-pressed', String(open));
});

$('ac-overview-chips').addEventListener('click', e => {
  const chip = e.target.closest('[data-ac-jump]');
  if (!chip) return;
  closeMenus();
  setFormat(chip.dataset.acJump);
});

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
