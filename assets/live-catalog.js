import {renderBounds,domains,rankText} from './rank-bounds.js?v=3';

const ROOT = '../data/live-catalog/';
const FEED_URL = ROOT + 'rank-catalog.json';

let CATALOG = null;
let SELECTED = null; // { op, n }
let RING_FILTER = 'all';
let GROUP_FILTER = 'all';

const $ = id => document.getElementById(id);

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function fmtRing(r) {
  if (!r) return '—';
  if (r === 'Z_T') return 'ℤ<sub>T</sub>';
  if (r === 'Z') return 'ℤ';
  if (r === 'Z[1/2]') return 'ℤ[½]';
  if (r === 'Z[1/3]') return 'ℤ[⅓]';
  if (r.startsWith('Z[')) return 'ℤ' + esc(r.slice(1));
  if (r.startsWith('Q')) return 'ℚ' + esc(r.slice(1));
  if (r.startsWith('R')) return 'ℝ' + esc(r.slice(1));
  return esc(r);
}

function fmtUtc(iso) {
  if (!iso) return '—';
  return esc(iso.replace('T', ' ').replace('Z', ' UTC').slice(0, 16) + ' UTC');
}

function fmtShortUtc(iso) {
  if (!iso) return '—';
  return esc(iso.slice(5, 16).replace('T', ' '));
}

function blobUrl(rel) {
  return rel ? ROOT + encodeURI(rel) : '#';
}

function commitLink(sha,repo=CATALOG.history_repository) {
  if (!sha) return '<a class="tm-link" href="' + CATALOG.repo_url + '/commits/main/data/">Site</a>';
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) return `<span class="tm-mono tm-muted">${esc(sha)}</span>`;
  const short = sha.slice(0, 9);
  return `<a class="tm-link tm-mono" href="${esc(repo)}/commit/${esc(sha)}" target="_blank" rel="noopener">${esc(short)}</a>`;
}

function cellMatchesFilter(cell) {
  if (!cell) return false;
  const isZt = cell.best_overall.ring === 'Z_T';
  if (RING_FILTER === 'zt') return isZt;
  if (RING_FILTER === 'frac') return !isZt && cell.best_overall.ring !== 'Z';
  return true;
}

function renderSummary(data) {
  const s = data.summary || {};
  let ztWinners = 0;
  for (const op of Object.keys(data.formats || {})) {
    for (const n of Object.keys(data.formats[op])) {
      if (data.formats[op][n].best_overall?.ring === 'Z_T') ztWinners++;
    }
  }
  $('st-fams').textContent = s.structured_families ?? 19;
  $('st-cells').textContent = s.covered_format_sizes ?? '—';
  $('st-schemes').textContent = s.archived_char0_schemes ?? '—';
  $('st-zt').textContent = ztWinners;

  const sha = document.querySelector('meta[name=site-revision]')?.content;
  const utc = (data.updated_utc || '').replace('T', ' ').replace('Z', ' UTC');
  $('lc-status').innerHTML = `Updated <span class="tm-mono">${esc(utc)}</span> · data ${esc(data.catalog_id.slice(7,16))}${sha ? ' · site ' + commitLink(sha,data.repo_url) : ''}`;

  const sel = $('lc-group-filter');
  sel.length = 1;
  if (Array.isArray(data.groups)) {
    data.groups.forEach((g, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = g.title.replace(/`/g, '');
      sel.appendChild(opt);
    });
  }
  if (GROUP_FILTER !== 'all' && !data.groups[GROUP_FILTER]) GROUP_FILTER = 'all';
  sel.value = GROUP_FILTER;
}

function boundsForCell(shape,bo) {
  const rows = CATALOG.rank_bounds.filter(r=>r.shape===shape && r.kind==='ordinary');
  const exact = rows.filter(r=>r.lower===bo.rank && r.upper===bo.rank);
  const domain = bo.ring==='Z_T' ? 'Z' : bo.ring;
  const symbol = exact.some(r=>r.domain===domain) ? '=' : '≤';
  if (!rows.length) return {symbol,sub:''};
  const label = exact.length ? 'Exact · '+exact.map(r=>domains[r.domain]||r.domain).join(', ')
                             : 'Bounds by domain';
  const target = exact[0] || rows.find(r=>r.domain===domain) || rows[0];
  return {symbol,sub:`<a class="lc-sub tm-link lc-exact" href="#bound-${shape}-${esc(target.domain)}-ordinary">${esc(label)}</a>`};
}

function renderMatrix() {
  if (!CATALOG) return;
  const sizes = (CATALOG.summary?.sizes_present || [4, 5, 6, 7, 8, 9, 10]);
  const cols = sizes.length + 2;
  const rows = [];

  (CATALOG.groups || []).forEach((grp, gIdx) => {
    if (GROUP_FILTER !== 'all' && String(gIdx) !== GROUP_FILTER) return;
    const gref = grp.ops?.length ? `glossary.html#grp-${encodeURIComponent(grp.ops[0].op)}` : 'glossary.html#families';
    rows.push(`<tr class="lc-group"><td colspan="${cols}"><a class="lc-term" href="${gref}">${esc(grp.title.replace(/`/g, ''))}</a></td></tr>`);
    for (const item of grp.ops) {
      const op = item.op;
      const byN = CATALOG.formats?.[op] || {};
      const cells = sizes.map(n => {
        const cell = byN[String(n)];
        if (!cell) return `<td class="lc-cell tm-muted">—</td>`;
        const bo = cell.best_overall;
        const bz = cell.best_zt;
        const issac = cell.issac26;
        const dim = !cellMatchesFilter(cell);
        const on = SELECTED && SELECTED.op === op && SELECTED.n === n;
        const isZt = bo.ring === 'Z_T';

        let {symbol,sub} = boundsForCell(op+n,bo);
        if (bz && bz.rank !== bo.rank) {
          sub += `<span class="lc-sub">≤ <b>${bz.rank}</b> ℤ<sub>T</sub></span>`;
        }
        if (issac && (issac.q != null || issac.z != null)) {
          const base = issac.q ?? issac.z;
          const d = bo.rank - base;
          const badge = d < 0 ? ` (${d})` : '';
          sub += `<span class="lc-sub">ISSAC: ${base}${esc(badge)}</span>`;
        }

        return `<td class="lc-cell${dim ? ' lc-dim' : ''}">
          <button type="button" id="${op+n}" class="lc-btn${on ? ' on' : ''}" data-op="${esc(op)}" data-n="${n}" title="Inspect ${esc(op)}${n} progression (naive ${cell.naive})">
            <span class="lc-rank">${symbol} ${bo.rank}</span>
            <span class="lc-ring${isZt ? ' zt' : ''}">${fmtRing(bo.ring)}</span>
          </button>${sub}
        </td>`;
      }).join('');

      const oref = `glossary.html#op-${encodeURIComponent(op)}`;
      const tip = (item.desc || '').replace(/`/g, '');
      rows.push(`<tr>
        <td class="tm-mono"><a class="lc-term" href="${oref}"><b>${esc(op)}</b></a></td>
        <td class="m"><a class="lc-term" href="${oref}"${tip ? ` data-tm-tip="${esc(tip)}"` : ''}>${esc(item.expr)}</a></td>
        ${cells}
      </tr>`);
    }
  });

  const headSizes = sizes.map(n => `<th scope="col">n = ${n}</th>`).join('');
  $('lc-matrix-wrap').innerHTML = `<table class="tm-table">
    <thead><tr><th scope="col">Type</th><th scope="col">Product</th>${headSizes}</tr></thead>
    <tbody>${rows.join('')}</tbody>
  </table>`;
}

function renderProgressionSvg(cell) {
  const svg = $('lc-prog-svg');
  const prog = cell.progression || [];
  if (!prog.length) {
    svg.innerHTML = '';
    return;
  }
  const W = 520, H = 230, L = 46, R = 18, T = 20, B = 32;
  const ranks = prog.map(p => p.rank);
  const minR = Math.min(...ranks);
  const maxR = Math.max(...ranks, cell.naive || minR);
  const span = Math.max(1, maxR - minR);
  const lo = Math.max(0, minR - Math.ceil(span * 0.1));
  const hi = maxR + Math.ceil(span * 0.08);
  const yOf = r => T + (hi - r) / Math.max(1, hi - lo) * (H - T - B);
  const xOf = i => prog.length === 1 ? (L + W - R) / 2 : L + i / (prog.length - 1) * (W - L - R);

  const out = [];
  // Horizontal grid lines (4 ticks)
  for (let k = 0; k <= 4; k++) {
    const val = Math.round(lo + (hi - lo) * k / 4);
    const y = yOf(val).toFixed(1);
    out.push(`<line class="grid" x1="${L}" y1="${y}" x2="${W - R}" y2="${y}"/>`);
    out.push(`<text x="${L - 6}" y="${(+y + 4).toFixed(1)}" text-anchor="end">${val}</text>`);
  }
  // Naive baseline if in view
  if (cell.naive != null && cell.naive <= hi) {
    const yn = yOf(cell.naive).toFixed(1);
    out.push(`<line class="naive" x1="${L}" y1="${yn}" x2="${W - R}" y2="${yn}"/>`);
    out.push(`<text x="${W - R - 2}" y="${(+yn - 4).toFixed(1)}" text-anchor="end">naive ${cell.naive}</text>`);
  }
  // Step path
  if (prog.length > 1) {
    const pts = prog.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.rank).toFixed(1)}`).join(' ');
    out.push(`<polyline class="line" points="${pts}"/>`);
  }
  // Points
  prog.forEach((p, i) => {
    const x = xOf(i).toFixed(1);
    const y = yOf(p.rank).toFixed(1);
    const isZt = p.ring === 'Z_T';
    out.push(`<circle class="pt${isZt ? ' zt' : ''}" cx="${x}" cy="${y}" r="4"><title>r=${p.rank} (${p.ring}) · ${p.added_utc || ''}</title></circle>`);
    if (i === 0 || i === prog.length - 1) {
      const anchor = i === 0 ? 'start' : 'end';
      const dx = i === 0 ? 6 : -6;
      out.push(`<text x="${(+x + dx).toFixed(1)}" y="${Math.max(T + 10, +y - 7).toFixed(1)}" text-anchor="${anchor}">${p.rank}</text>`);
    }
  });
  out.push(`<text x="${L}" y="${H - 8}">${esc((prog[0].added_utc || '').slice(0, 10))}</text>`);
  out.push(`<text x="${W - R}" y="${H - 8}" text-anchor="end">${esc((prog[prog.length - 1].added_utc || '').slice(0, 10))} (${prog.length} milestone${prog.length===1 ? '' : 's'})</text>`);
  svg.innerHTML = out.join('');
}

function selectCell(op, n, scroll) {
  const cell = CATALOG?.formats?.[op]?.[String(n)];
  if (!cell) return;
  SELECTED = { op, n };
  renderMatrix();

  const panel = $('lc-detail-panel');
  panel.hidden = false;

  const bo = cell.best_overall;
  const bz = cell.best_zt;
  const saved = cell.naive - bo.rank;
  const pct = cell.naive ? (100 * saved / cell.naive).toFixed(1) : '0.0';

  let opExpr = op;
  for (const g of CATALOG.groups || []) {
    const hit = g.ops.find(x => x.op === op);
    if (hit) { opExpr = `${hit.expr} (${hit.desc})`; break; }
  }
  $('lc-detail-title').textContent = `${op}${n} · ${opExpr}`;
  const format = cell.dims ? 'Tensor '+cell.dims.join(' × ')+' · ' : '';
  $('lc-detail-meta').textContent = `${format}scheme length ${bo.rank} vs naive ${cell.naive} (−${saved}, −${pct}%) · ${cell.archived_count} archived`;

  const matching = CATALOG.rank_bounds.filter(r=>r.shape===op+n);
  $('lc-evidence').innerHTML = matching.map(r=>{
    const type = r.kind==='ordinary' ? '' : 'Geometric border rank · ';
    return `<a class="tm-link" href="../data/rank-bounds/${esc(r.proof)}">${type}${esc(domains[r.domain]||r.domain)} · ${esc(rankText(r))} · Proof</a>`;
  }).join('');
  renderProgressionSvg(cell);

  const links = [
    `<span>Best overall: <a class="tm-link tm-mono" href="${blobUrl(bo.path)}" target="_blank" rel="noopener">${esc(bo.path.split('/').pop())}</a> (${fmtRing(bo.ring)}, nnz ${bo.nnz})</span>`
  ];
  if (bz && bz.path !== bo.path) {
    links.push(`<span>Best ℤ<sub>T</sub>: <a class="tm-link tm-mono" href="${blobUrl(bz.path)}" target="_blank" rel="noopener">${esc(bz.path.split('/').pop())}</a> (rank ${bz.rank}, nnz ${bz.nnz})</span>`);
  }
  $('lc-detail-links').innerHTML = links.join('');

  const prog = [...(cell.progression || [])].reverse();
  const prows = prog.map((p, idx) => {
    const older = prog[idx + 1];
    const delta = older ? p.rank - older.rank : null;
    const dStr = delta == null ? '<span class="tm-muted">init</span>' : (delta < 0 ? `<span class="tm-mono">${delta}</span>` : `<span class="tm-muted">${delta === 0 ? '0' : '+' + delta}</span>`);
    const fname = (p.path || '').split('/').pop();
    return `<tr>
      <td class="tm-col-num tm-num"><b>${p.rank}</b></td>
      <td class="tm-col-num">${dStr}</td>
      <td>${fmtRing(p.ring_detail || p.ring)}</td>
      <td class="tm-col-num tm-num">${p.nnz ?? '—'}</td>
      <td class="tm-mono">${fmtShortUtc(p.added_utc)}</td>
      <td>${commitLink(p.commit)}</td>
      <td class="tm-mono"><a class="tm-link" href="${blobUrl(p.path)}" target="_blank" rel="noopener">${esc(fname)}</a></td>
    </tr>`;
  }).join('');
  $('lc-prog-table').innerHTML = `<table class="tm-table">
    <thead><tr><th scope="col" class="tm-col-num">Length</th><th scope="col" class="tm-col-num">Δ</th><th scope="col">Ring</th><th scope="col" class="tm-col-num">NNZ</th><th scope="col">UTC</th><th scope="col">Commit</th><th scope="col">Scheme</th></tr></thead>
    <tbody>${prows}</tbody>
  </table>`;

  if (scroll) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderOctonion(data) {
  const rows = (data.octonion || []).map(o => {
    const url = blobUrl(o.path);
    const rep = o.report ? ` · <a class="tm-link" href="${esc(o.report)}" target="_blank" rel="noopener">report</a>` : '';
    return `<tr>
      <td><a class="tm-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(o.label)}</a>${rep}</td>
      <td class="tm-col-num tm-num"><b>${o.rank}</b></td>
      <td class="m">${fmtRing(o.ring)}</td>
      <td class="tm-col-num tm-num">${o.nnz ?? '—'}</td>
      <td>${commitLink(o.commit)}</td>
      <td class="tnote">${esc(o.note || '')}</td>
    </tr>`;
  }).join('');
  $('lc-oct-wrap').innerHTML = `<table class="tm-table tm-table--stack">
    <thead><tr><th scope="col">Milestone</th><th scope="col" class="tm-col-num">Length</th><th scope="col">Ring</th><th scope="col" class="tm-col-num">NNZ</th><th scope="col">Commit</th><th scope="col">Note</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function renderTimeline(data) {
  const all = data.timeline || [];
  const recent = [...all].reverse().slice(0, 25);
  $('lc-tl-note').textContent = `Latest ${recent.length} of ${all.length} verified milestones`;
  const rows = recent.map(ev => {
    const saved = (ev.prev_rank != null && ev.rank < ev.prev_rank) ? ev.prev_rank - ev.rank : 0;
    const barW = Math.min(90, saved * 6);
    const deltaHtml = saved > 0
      ? `<span class="saved tm-num"><span style="width:${barW}px"></span>−${saved}</span>`
      : `<span class="tm-muted">${esc(ev.kind || '—')}</span>`;
    const fname = (ev.path || '').split('/').pop();
    return `<tr>
      <td class="tm-mono">${fmtShortUtc(ev.utc)}</td>
      <td class="tm-mono"><button type="button" class="lc-btn" data-jump-op="${esc(ev.op)}" data-jump-n="${ev.n}"><b>${esc(ev.format)}</b></button></td>
      <td class="tm-col-num tm-num">${ev.prev_rank != null ? `<span class="tm-muted">${ev.prev_rank} → </span>` : ''}<b>${ev.rank}</b></td>
      <td>${deltaHtml}</td>
      <td>${fmtRing(ev.ring_detail || ev.ring)}</td>
      <td class="tm-col-num tm-num">${ev.nnz ?? '—'}</td>
      <td>${commitLink(ev.commit)}</td>
      <td class="tm-mono"><a class="tm-link" href="${blobUrl(ev.path)}" target="_blank" rel="noopener">${esc(fname)}</a></td>
    </tr>`;
  }).join('');
  $('lc-tl-wrap').innerHTML = `<table class="tm-table">
    <thead><tr><th scope="col">UTC</th><th scope="col">Format</th><th scope="col" class="tm-col-num">Length</th><th scope="col">Change</th><th scope="col">Ring</th><th scope="col" class="tm-col-num">NNZ</th><th scope="col">Commit</th><th scope="col">Scheme</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

async function load(bust) {
  const btn = $('lc-refresh');
  btn.disabled = true;
  $('lc-status').textContent = 'Fetching live feed…';
  try {
    const url = bust ? `${FEED_URL}?t=${Date.now()}` : FEED_URL;
    const res = await fetch(url, { cache:'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.schema_version !== 2 || !data.formats || !Array.isArray(data.rank_bounds) ||
        !data.catalog_id?.startsWith('sha256:')) throw Error('Unsupported catalog');
    CATALOG = data;
    renderBounds(CATALOG.rank_bounds);
    renderSummary(CATALOG);
    renderMatrix();
    renderOctonion(CATALOG);
    renderTimeline(CATALOG);

    // Select either the current selection or the latest breakthrough in timeline
    const anchor = location.hash.slice(1);
    const focus = !bust && anchor.match(/^([a-z]{2})([1-9]\d?)$/);
    if (focus && CATALOG.formats[focus[1]]?.[focus[2]]) {
      selectCell(focus[1],Number(focus[2]),false);
      $(anchor).scrollIntoView({block:'center',inline:'nearest'});
    } else if (SELECTED && CATALOG.formats?.[SELECTED.op]?.[String(SELECTED.n)]) {
      selectCell(SELECTED.op, SELECTED.n, false);
    } else {
      const last = (CATALOG.timeline || []).slice().reverse().find(e => CATALOG.formats?.[e.op]?.[String(e.n)]);
      if (last) selectCell(last.op, last.n, false);
    }
    if (!bust && anchor==='rank-bounds') $(anchor).scrollIntoView({block:'start'});
    if (!bust && anchor.startsWith('bound-')) $(anchor)?.scrollIntoView({block:'center'});
  } catch (err) {
    if (CATALOG) {
      $('lc-status').textContent = 'Refresh failed · showing the previous catalog';
    } else {
      $('lc-status').textContent = 'Catalog unavailable';
      $('lc-matrix-wrap').innerHTML = '<p class="lc-err">Could not load the catalog. Use Refresh to try again.</p>';
      try {
        const response = await fetch('../data/rank-bounds/index.json',{cache:'no-store'});
        if (!response.ok) throw Error();
        renderBounds(await response.json());
      } catch {
        $('rb-status').textContent = 'Rank bounds unavailable';
      }
    }
  } finally {
    btn.disabled = false;
  }
}

$('lc-matrix-wrap').addEventListener('click', e => {
  const btn = e.target.closest('button[data-op]');
  if (!btn) return;
  history.replaceState(null,'','#'+btn.id);
  selectCell(btn.dataset.op, Number(btn.dataset.n), true);
});

$('lc-tl-wrap').addEventListener('click', e => {
  const btn = e.target.closest('button[data-jump-op]');
  if (!btn) return;
  history.replaceState(null,'','#'+btn.dataset.jumpOp+btn.dataset.jumpN);
  selectCell(btn.dataset.jumpOp, Number(btn.dataset.jumpN), true);
});

$('lc-ring-filter').addEventListener('change', e => {
  RING_FILTER = e.target.value;
  renderMatrix();
});

$('lc-group-filter').addEventListener('change', e => {
  GROUP_FILTER = e.target.value;
  renderMatrix();
});

$('lc-refresh').addEventListener('click', () => load(true));

load(false);
