// Maintain committed static indexes. No network, Git history or RaD checkout required.
// The ranking and progression order follow the original CC0 scorecard generator.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { checkScheme, usableOver } from './scheme.mjs';
import './check-rank-bounds.mjs';

const write = process.argv[2] === '--write';
assert.equal(process.argv.length,write ? 3 : 2,'Usage: node scripts/catalog.mjs [--write]');
const base = 'data/live-catalog/';
const read = path => {
  assert(lstatSync(base + path).isFile(), path);
  return readFileSync(base + path,'utf8');
};
const json = path => JSON.parse(read(path));
const archive = json('archive.json');
const {groups} = archive;
const baseline = json('issac26_baseline.json').entries;
const bounds = json('../rank-bounds/index.json');
const repository = 'https://github.com/hipotures/machina-visualis';
const site = 'https://hipotures.github.io/machina-visualis/';
const date = value => new Date(value).toISOString().replace('.000Z','Z');
const hash = text => createHash('sha256').update(text).digest('hex');
const formats = Object.fromEntries(groups.flatMap(g => g.ops.map(({op})=>[op,{}])));
const entries = new Map(), files = new Set(), provenance = new Set();
const glossary = readFileSync('bilinear/glossary.html','utf8');
for (const op of Object.keys(formats)) assert(glossary.includes('id="op-'+op+'"'), op);
const byName = path => path.split('/').pop();
const time = s => Date.parse(s.added_utc);
const sortKey = s => [s.rank, ['Z_T','Z','Z[1/2]','Z[1/3]','Q'].indexOf(s.ring),
                      BigInt(s.lcmden), BigInt(s.maxden), s.nnz];
function compare(a,b) {
  const x = sortKey(a), y = sortKey(b);
  for (let i=0;i<x.length;i++) if (x[i]!==y[i]) return x[i]<y[i] ? -1 : 1;
  return 0;
}
function include(path,added,commit=null,expected) {
  const name = byName(path);
  const match = name.match(/^([a-z]{2})([1-9]\d?)_r([1-9]\d*)_[a-z0-9_]+\.scheme\.txt$/);
  assert(match && Object.hasOwn(formats,match[1]),path);
  const [,op,size,rank] = match, shape = op+size;
  assert(!files.has(path),path);
  files.add(path);
  const text = read(path);
  if (expected) assert.equal(hash(text),expected,path);
  const {naive,dims,...stats} = checkScheme(text,shape);
  assert.equal(stats.rank,Number(rank),path);
  if (!entries.has(shape)) entries.set(shape,{op,n:Number(size),naive,dims,records:[]});
  entries.get(shape).records.push({...stats,path,added_utc:date(added),commit});
  return stats;
}
function checkSidecar(path,scheme,stats) {
  assert.match(path,/^(?:ats|schemes)\/[a-z0-9_]+\.json$/);
  const record = json(path);
  assert.equal(record.format,byName(scheme).split('_')[0],path);
  assert.equal(record.rank,stats.rank,path);
  assert.equal(record.ring,stats.ring,path);
  if (scheme.includes('_ats')) {
    assert.match(record.sha256,/^[a-f0-9]{64}$/);
    // ATS hashes its serialized tensor, independently of the FMM text digest.
    assert(scheme.includes('_ats'+record.sha256.slice(0,24)+'_'),path);
  }
  provenance.add(path);
}
assert.equal(archive.schemes.length,763);
for (const s of archive.schemes) {
  assert.match(s.path,/^schemes\/[a-z0-9_]+\.scheme\.txt$/);
  assert.match(s.commit,/^[a-f0-9]{40}$/);
  const stats = include(s.path,s.added_utc,s.commit.slice(0,9),s.sha256);
  if (s.provenance) checkSidecar(s.provenance,s.path,stats);
}
for (const name of readdirSync(base+'ats')) assert(provenance.has('ats/'+name),name);

// New records are local files with an associated provenance record. A producer
// stages both files together with the indexes in one commit.
const local = readdirSync(base+'schemes').sort();
for (const name of local) {
  const path = 'schemes/'+name;
  if (files.has(path) || name.endsWith('.json')) continue;
  assert.match(name,/^[a-z0-9_]+\.scheme\.txt$/);
  const metadata = path.replace(/\.scheme\.txt$/,'.json');
  const record = json(metadata);
  assert(record.repository && record.discovered_utc,metadata);
  const stats = include(path,record.discovered_utc);
  checkSidecar(metadata,path,stats);
}
for (const name of local) assert(files.has('schemes/'+name) || provenance.has('schemes/'+name),name);

// The same integer formula often witnesses several domains. Count it once.
for (const r of bounds) {
  if (!r.scheme || r.kind!=='ordinary') continue;
  assert(r.scheme.startsWith(r.shape+'_'),r.scheme);
  const path = '../rank-bounds/'+r.scheme;
  if (!files.has(path)) include(path,r.added_utc);
}

const timeline = [];
const sizes = new Set();
for (const [shape,{op,n,naive,dims,records}] of entries) {
  sizes.add(n);
  const sorted = [...records].sort(compare);
  const published = baseline[shape];
  const cell = formats[op][n] = {op,n,naive,dims,
    issac26:published ? {z:published.z_rank,q:published.best_rank} : null,
    best_overall:sorted[0],best_zt:sorted.find(s=>s.ring==='Z_T') || null,
    archived_count:records.length,progression:[]};
  const chronology = records.sort((a,b)=>time(a)-time(b) || b.rank-a.rank ||
    sortKey(a)[1]-sortKey(b)[1] || a.nnz-b.nnz);
  // Keep the reviewed lower bound. Only a compatible verified scheme can
  // tighten the upper bound. A stronger bound from a paper takes precedence.
  for (const row of bounds.filter(r=>r.shape===shape && r.kind==='ordinary')) {
    const best = sorted.find(s=>usableOver(row.domain,s.lcmden));
    if (!best) continue;
    assert(best.rank >= row.lower,'Scheme conflicts with reviewed lower bound for '+shape+' over '+row.domain);
    if (best.rank > row.upper || (best.rank===row.upper && (row.scheme || row.catalog_scheme))) continue;
    row.upper = best.rank;
    delete row.scheme;
    delete row.catalog_scheme;
    if (best.path.startsWith('schemes/')) row.catalog_scheme = best.path;
    else row.scheme = byName(best.path);
  }
  let best, ternary;
  for (const s of chronology) {
    const overall = !best || compare(s,best)<0;
    const zt = s.ring==='Z_T' && (!ternary || s.rank<ternary.rank);
    if (!overall && !zt) continue;
    const prev_rank = (overall ? best : ternary)?.rank ?? null;
    const kind = overall ? (!best ? 'init' : s.rank<best.rank ? 'rank' : 'ring')
                         : (!ternary ? 'zt_init' : 'zt');
    if (overall) best = s;
    if (zt) ternary = s;
    cell.progression.push({...s,milestone:kind});
    const {rank,ring,ring_detail,nnz,path,commit} = s;
    timeline.push({utc:s.added_utc,format:shape,op,n,kind,rank,prev_rank,ring,ring_detail,nnz,naive,path,commit});
  }
}
timeline.sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc) || a.op.localeCompare(b.op) || a.n-b.n || b.rank-a.rank);
assert.equal(archive.octonion.length,5);
for (const o of archive.octonion) {
  assert.match(o.path,/^octonion\/[a-zA-Z0-9_.-]+\.txt$/);
  assert(o.report.startsWith(archive.repository+'/blob/'+archive.revision+'/'));
  const text = read(o.path);
  assert.equal(hash(text),o.sha256,o.path);
  if (o.path.endsWith('.cert.txt')) continue; // Frozen certificate, not a coefficient file.
  const stats = checkScheme(text,'oct');
  assert.equal(stats.nnz,o.nnz,o.path);
  assert.equal(stats.rank,o.rank,o.path);
}
const updated = date(Math.max(Date.parse(archive.updated_utc), ...bounds.map(time),
  ...[...entries.values()].flatMap(e=>e.records.map(time))));
const cols = [...sizes].sort((a,b)=>a-b);
const data = {
  schema_version:2, updated_utc:updated, repo_url:repository, topic_path:base.slice(0,-1),
  live_catalog_url:site+'bilinear/live-catalog.html', raw_json_url:site+base+'rank-catalog.json',
  history_repository:archive.repository, history_revision:archive.revision,
  summary:{structured_families:Object.keys(formats).length, covered_format_sizes:entries.size,
    archived_char0_schemes:files.size,sizes_present:cols},
  groups,formats,octonion:archive.octonion,timeline,rank_bounds:bounds
};
// A stable content revision identifies the same catalog in a checkout, in the
// Pages artifact, and in frozen research inputs, even after unrelated site edits.
data.catalog_id = 'sha256:'+hash(JSON.stringify(data));
const md = [
  '# Structured matrix products and octonion multiplication', '',
  '[Live catalog]('+data.live_catalog_url+') · [JSON](rank-catalog.json) · [Archive provenance](archive.json)', '',
  'Updated '+updated+'. The catalog covers '+files.size+' verified characteristic-zero schemes in '+
  entries.size+' format and size pairs. Each scheme length gives an upper bound.', '',
  '## Ranks by domain', '',
  '| Product | Domain | Kind | Rank | Evidence | Review |',
  '| --- | --- | --- | ---: | --- | --- |',
];
for (const r of bounds) {
  const path = r.catalog_scheme || (r.scheme && '../rank-bounds/'+r.scheme);
  const links = '[Proof](../rank-bounds/'+r.proof+')'+(path ? ' · [Scheme]('+path+')' : '');
  const label = r.lower===r.upper ? 'R = '+r.upper : r.lower+' ≤ R ≤ '+r.upper;
  md.push('| '+[r.shape,r.domain,r.kind,label,links,r.review].join(' | ')+' |');
}
md.push('', '## Best lengths', '',
  'The first line gives the best verified length and its coefficient ring. Z_T uses only −1, 0 and 1. '+
  'A second length gives the best ternary formula when it differs.', '',
  '| Product | Factors | '+cols.map(n=>'n = '+n).join(' | ')+' |',
  '| --- | --- | '+cols.map(()=> '---:').join(' | ')+' |');
const witness = s => '['+s.rank+']('+s.path+') '+s.ring;
for (const group of groups) for (const {op,expr} of group.ops) {
  const cells = cols.map(n=>{
    const c = formats[op][n];
    if (!c) return '—';
    const {best_overall:a,best_zt:b} = c;
    return witness(a)+(b && b.rank!==a.rank ? '<br>'+witness(b) : '');
  });
  md.push('| ['+op+'](#'+op+') | '+expr+' | '+cells.join(' | ')+' |');
}
md.push('', '## Octonions', '', '| Length | Ring | Nonzeros | Source |','| ---: | --- | ---: | --- |');
for (const o of data.octonion) md.push('| ['+o.rank+']('+o.path+') | '+o.ring+' | '+(o.nnz??'—')+' | ['+o.label+']('+o.report+') |');
md.push('', '## Scheme history', '',
  'The progression includes improvements of the best ternary length. The [JSON](rank-catalog.json) records the date and source of each milestone.', '');
for (const group of groups) for (const {op,desc} of group.ops) {
  md.push('### '+op,'',desc,'','| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |','| ---: | ---: | --- | ---: | ---: | --- |');
  for (const c of Object.values(formats[op])) md.push('| '+[c.n,c.naive,witness(c.best_overall),c.best_overall.nnz,
    c.issac26?.q ?? c.issac26?.z ?? '—',c.progression.map(witness).join(' → ')].join(' | ')+' |');
  md.push('');
}
md.push('## Latest additions to the progression','','| UTC | Product | Length | Nonzeros | Origin |','| --- | --- | --- | ---: | --- |');
for (const e of timeline.slice(-40).reverse()) {
  const origin = e.commit ? '['+e.commit+']('+archive.repository+'/commit/'+e.commit+')' : 'Machina Visualis';
  md.push('| '+[e.utc,e.format,witness(e),e.nnz,origin].join(' | ')+' |');
}
const outputs = {'rank-catalog.json':JSON.stringify(data,null,1)+'\n','SCORECARD.md':md.join('\n')+'\n'};
for (const [file,body] of Object.entries(outputs)) {
  if (write) writeFileSync(base+file,body);
  else assert(read(file)===body,'Stale '+file+'. Run node scripts/catalog.mjs --write');
}
console.log('PASS',files.size,'structured schemes,',entries.size,'cells,',timeline.length,
  'milestones, 4 octonion identities and 1 archived certificate digest');
