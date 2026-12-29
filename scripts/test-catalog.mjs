// Regression tests for the migration and exact verifier. Run after catalog.mjs.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { checkScheme, usableOver } from './scheme.mjs';
const read = file => readFileSync('data/live-catalog/'+file,'utf8');
const data = JSON.parse(read('rank-catalog.json'));
const records = JSON.parse(read('archive.json'));
assert.equal(data.schema_version,2);
assert.match(data.catalog_id,/^sha256:[0-9a-f]{64}$/);
assert.equal(data.summary.structured_families,21);
assert.equal(records.schemes.length,763);
assert.equal(records.schemes.filter(r=>r.provenance).length,23);
assert.equal(data.timeline.filter(e=>e.commit).length,760);
assert.equal(data.octonion.find(o=>o.rank===26).nnz,261);
assert(data.summary.covered_format_sizes>=114);
assert.deepEqual(data.formats.kt['4'].dims,[6,6,10]);
assert.deepEqual(data.formats.ss['5'].dims,[15,15,25]);
for (const [domain,limit] of [['Q',55],['Z[1/2]',56],['F3',56],['F2',63],['Z',63]]) {
  const row = data.rank_bounds.find(x=>x.shape==='ss5' && x.kind==='ordinary' && x.domain===domain);
  assert(row.lower>=38 && row.lower<=row.upper && row.upper<=limit,domain);
  if (row.catalog_scheme) {
    const stats = checkScheme(read(row.catalog_scheme),row.shape);
    assert.equal(stats.rank,row.upper);
    assert(usableOver(domain,stats.lcmden));
  }
}
for (const [domain,den,valid] of [['F2',4,false],['F3',4,true],['Z',4,false],['Z[1/2]',4,true],
                                 ['Z[1/2]',6,false],['F3',6,false],['F2',3,true],['Q',6,true]]) {
  assert.equal(usableOver(domain,den),valid);
}
for (const [shape,rank] of [['kt4',15],['sg3',18],['wg3',18]]) {
  const best = data.formats[shape.slice(0,2)][shape.slice(2)].best_overall;
  assert(best.rank<=rank);
  for (const domain of ['Z','F2']) {
    const row = data.rank_bounds.find(x=>x.shape===shape && x.domain===domain && x.kind==='ordinary');
    assert.deepEqual([row.lower,row.upper],[rank,rank]);
  }
}
for (const [link,href] of read('SCORECARD.md').matchAll(/\]\(([^)]+)\)/g)) {
  if (!href.startsWith('#') && !href.startsWith('https://')) assert(statSync('data/live-catalog/'+href).isFile(),link);
}
const text = read('../rank-bounds/kt4_r15_flip_z.scheme.txt');
assert.equal(checkScheme(text,'kt4').ring,'Z');
for (const [from,to] of [['field=Z','field=F2'],['field=Z','field=ZT'],['shape=kt4','shape=st4'],
  ['rank=15','rank=14'],['0: ','1: '],['2,','3,'],['2,','2/0,']]) {
  const altered = text.replace(from,to);
  assert.notEqual(altered,text);
  assert.throws(()=>checkScheme(altered,'kt4'));
}
const scalar = v=>'# field=Q\nshape=sg1\n0: 1 | '+v+' | 1\n';
assert.equal(checkScheme(scalar('9007199254740993/9007199254740993'),'sg1').rank,1);
assert.throws(()=>checkScheme(scalar('9007199254740993/9007199254740992'),'sg1'),/mismatch/);
console.log('PASS migration, links, domain labels and negative verifier controls');
