// Check the evidence bundle. Written lower bounds require mathematical review.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const dir = 'data/rank-bounds/';
const read = p => readFileSync(p, 'utf8');
const rows = JSON.parse(read(dir + 'index.json'));
const glossary = read('bilinear/glossary.html');
const files = new Set(['index.json']);
const keys = new Set();
const window = {};
class Observer { observe() {} }
runInNewContext(read('assets/cubes.js'), {
  window, MutationObserver:Observer, ResizeObserver:Observer,
  document:{createElement:()=>({}), body:{appendChild(){}}, documentElement:{}}
});
function evidence(name) {
  assert.match(name, /^[a-z0-9][a-z0-9._-]*\.txt$/);
  assert(lstatSync(dir + name).isFile(), name);
  const text = read(dir + name);
  assert(text.trim(), name);
  files.add(name);
  return text;
}
assert(Array.isArray(rows) && rows.length);
for (const r of rows) {
  assert.match(r.shape, /^[a-z]{2}[1-9][0-9]?$/);
  assert(glossary.includes('id="op-' + r.shape.slice(0, 2) + '"'), r.shape);
  assert(['F2', 'F3', 'Z', 'Q', 'C', 'Z[1/2]', 'algebraic closure of F2', 'algebraic closure of F3'].includes(r.domain));
  assert(['ordinary', 'geometric_border'].includes(r.kind));
  if (r.kind === 'geometric_border') assert(['C','algebraic closure of F2','algebraic closure of F3'].includes(r.domain));
  assert(['Internal review','Published'].includes(r.review));
  const key = [r.shape, r.domain, r.kind].join('/');
  assert(!keys.has(key), 'duplicate ' + key);
  keys.add(key);
  assert(Number.isSafeInteger(r.lower) && Number.isSafeInteger(r.upper) && r.lower > 0 && r.lower <= r.upper, key);
  evidence(r.proof);
  if (r.scheme !== undefined) {
    const text = evidence(r.scheme);
    // Only the ternary integer subset is accepted as a portable witness here.
    const terms = text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x && !x.startsWith('#'));
    assert.equal(terms.shift(), 'shape=' + r.shape);
    assert.equal(terms.length, r.upper);
    for (const [i,line] of terms.entries()) {
      assert.match(line, /^\d+: [0+-]+ [0+-]+ [0+-]+$/);
      assert(line.startsWith(i + ': '));
      assert(line.split(' ').slice(1).every(v=>/[+-]/.test(v)));
    }
    const s = window.MV.load(text);
    assert.equal(s.meta.field,'ZT');
    assert.equal(s.meta.rank,String(r.upper));
    assert.equal(s.bad,0);
    assert.equal(s.mism,0,key);
    assert.equal(s.rows.length,r.upper);
  }
}
assert.deepEqual(readdirSync(dir).sort(),[...files].sort(),'Unreferenced files in the release directory');
console.log('PASS',keys.size,'rank entries, proof files present and supplied integer schemes checked');
