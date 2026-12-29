// Check the evidence bundle. Written lower bounds require mathematical review.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { checkScheme, usableOver } from './scheme.mjs';
const dir = 'data/rank-bounds/';
const read = p => readFileSync(p, 'utf8');
const rows = JSON.parse(read(dir + 'index.json'));
const glossary = read('bilinear/glossary.html');
const files = new Set(['index.json']);
const keys = new Set();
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
  assert.equal(new Date(r.added_utc).toISOString(),r.added_utc.replace('Z','.000Z'));
  evidence(r.proof);
  if (r.catalog_scheme !== undefined) {
    assert(!r.scheme && r.kind === 'ordinary', key);
    assert.match(r.catalog_scheme,/^schemes\/[a-z0-9_]+\.scheme\.txt$/);
    const file = 'data/live-catalog/' + r.catalog_scheme;
    assert(lstatSync(file).isFile(),file);
    const scheme = checkScheme(read(file), r.shape);
    assert(usableOver(r.domain,scheme.lcmden),key);
    assert.equal(scheme.rank,r.upper,key);
  }
  if (r.scheme !== undefined) {
    const text = evidence(r.scheme);
    const scheme = checkScheme(text, r.shape);
    assert(['Z_T','Z'].includes(scheme.ring), 'Only verified integer schemes are portable here');
    assert.equal(scheme.rank,r.upper,key);
  }
}
assert.deepEqual(readdirSync(dir).sort(),[...files].sort(),'Unreferenced files in the release directory');
console.log('PASS',keys.size,'rank entries, proof files present and supplied schemes checked');
