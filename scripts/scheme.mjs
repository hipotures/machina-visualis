// Verify a characteristic-zero FMM witness against the site's tensor definition.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const window = {};
class Observer { observe() {} }
runInNewContext(readFileSync(new URL('../assets/cubes.js', import.meta.url), 'utf8'), {
  window, MutationObserver:Observer, ResizeObserver:Observer,
  document:{createElement:()=>({}), body:{appendChild(){}}, documentElement:{}}
});

function gcd(a,b) {
  if (a < 0n) a = -a;
  while (b) [a,b] = [b,a%b];
  return a;
}

// True if all primes in the reduced denominators are inverted in Z[1/base].
function localized(d,base) {
  while (d > 1n) {
    const g = gcd(d,base);
    if (g === 1n) return false;
    d /= g;
  }
  return true;
}

// A formula can be specialized only if its reduced denominators are units.
export function usableOver(domain, lcmden) {
  const d = BigInt(lcmden);
  if (d < 1n) throw new Error('Invalid common denominator');
  switch (domain) {
    case 'Q': case 'C': return true;
    case 'Z': return d === 1n;
    case 'Z[1/2]': return localized(d,2n);
    case 'F2': case 'algebraic closure of F2': return d % 2n !== 0n;
    case 'F3': case 'algebraic closure of F3': return d % 3n !== 0n;
    default: throw new Error('Unsupported domain ' + domain);
  }
}

// Match RaD's build_scorecard.py classification, including the compact detail.
function classify(d,max,ternary) {
  if (d === 1n) {
    const ring = ternary ? 'Z_T' : 'Z';
    return {ring, ring_detail:ring};
  }
  for (const p of [2n,3n]) {
    if (!localized(d,p)) continue;
    const ring = 'Z[1/' + p + ']';
    return {ring, ring_detail:max === p ? ring : ring + ' (d≤' + max + ')'};
  }
  return {ring:'Q', ring_detail:d <= 15n ? 'Z[1/' + d + ']' : 'Q (d≤' + max + ')'};
}

function inRing(label,d,ternary) {
  if (label === 'Q') return true;
  if (label === 'Z') return d === 1n;
  if (label === 'ZT' || label === 'Z_T') return ternary;
  const m = label.match(/^Z\[1\/([1-9]\d*)\]$/);
  return m && localized(d,BigInt(m[1]));
}

// Scalar text is parsed directly into BigInt. Some legacy LCMs have 56 digits.
function fraction(token) {
  if (token === '1') return [1n,1n];
  if (token === '-1') return [-1n,1n];
  const m = token.match(/^([+-]?\d+)(?:\s*\/\s*([+-]?\d+))?$/);
  if (!m) throw new Error('Invalid coefficient ' + token);
  let n = BigInt(m[1]), d = BigInt(m[2] ?? 1);
  if (!d) throw new Error('Zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n,d);
  return [n/g,d/g];
}

function jsonInteger(n) {
  return n <= Number.MAX_SAFE_INTEGER ? Number(n) : String(n);
}

// Compare all cells, including those absent from the target. Each factor is
// scaled by D, so the resulting tensor must be D³ times the defining tensor.
function verify(rows,{T,dims:[,b,c]},D) {
  const key = (i,j,k) => (i*b+j)*c+k;
  const residual = new Map(), scale = D**3n;
  for (const [ijk,value] of T) {
    residual.set(key(...ijk.split(',').map(Number)), -BigInt(value)*scale);
  }
  for (const row of rows) {
    const [u,v,w] = row.map(f => f.map(([i,n,d]) => [i,n*(D/d)]));
    for (const [i,x] of u) for (const [j,y] of v) {
      const xy = x*y;
      for (const [k,z] of w) {
        const index = key(i,j,k);
        residual.set(index, (residual.get(index) || 0n) + xy*z);
      }
    }
  }
  for (const [index,value] of residual) {
    if (value) throw new Error('Tensor mismatch at ' + [Math.floor(index/(b*c)), Math.floor(index/c)%b, index%c]);
  }
}

export function checkScheme(text,shape) {
  if (!/^(?:oct|[gulskw][gulskwt][1-9]\d?)$/.test(shape)) throw new Error('Invalid shape ' + shape);
  const target = window.MV.build(shape);
  const meta = {}, rows = [];
  let declared, rank, csv, nnz = 0, max = 1n, D = 1n, ternary = true;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(?:#\s*)?(field|ring|format|rank|nnz)\s*=\s*(.*)$/i);
    if (m) {
      const key = m[1].toLowerCase();
      if (key in meta || rows.length) throw new Error('Duplicate or misplaced ' + key);
      meta[key] = m[2];
      continue;
    }
    if (line.startsWith('#')) continue;
    const header = line.match(/^shape=(\S+)(?:\s+rank=(\d+))?$/);
    if (header) {
      if (declared || rows.length) throw new Error('Duplicate or misplaced shape');
      [,declared,rank] = header;
      if (declared !== shape && declared !== target.dims.join('x')) throw new Error('Wrong shape ' + declared);
      continue;
    }
    const term = line.match(/^(\d+):\s*(.+)$/);
    if (!declared || !term || term[1] !== String(rows.length)) throw new Error('Expected term ' + rows.length);
    const body = term[2];
    csv ??= body.includes('|');
    const factors = body.split(csv ? '|' : /\s+/);
    if (factors.length !== 3) throw new Error('Expected three factors in term ' + term[1]);
    rows.push(factors.map((part,axis) => {
      if (!csv && !/^[0+-]+$/.test(part)) throw new Error('Invalid ternary factor in term ' + term[1]);
      const tokens = csv ? part.split(',') : part;
      if (tokens.length !== target.dims[axis]) throw new Error('Wrong factor length in term ' + term[1]);
      const entries = [];
      for (let i=0; i<tokens.length; i++) {
        const token = csv ? tokens[i].trim() : tokens[i];
        if (token === '0') continue;
        const [n,d] = csv ? fraction(token) : [token === '+' ? 1n : -1n,1n];
        if (!n) continue;
        entries.push([i,n,d]);
        nnz++;
        if (d !== 1n || n > 1n || n < -1n) ternary = false;
        if (d > max) max = d;
        if (d !== 1n) D = D/gcd(D,d)*d;
      }
      if (!entries.length) throw new Error('Zero factor in term ' + term[1]);
      return entries;
    }));
  }
  if (!rows.length) throw new Error('Missing scheme');
  if (meta.format !== undefined && meta.format !== shape) throw new Error('Wrong format');
  for (const claim of [rank,meta.rank]) {
    if (claim !== undefined && claim !== String(rows.length)) throw new Error('Wrong rank');
  }
  if (meta.nnz !== undefined && meta.nnz.split(/\s+/)[0] !== String(nnz)) throw new Error('Wrong nnz');
  // A rational lift can mention its original finite field in parentheses.
  const field = meta.field?.replace(/\s+\(.*\)$/, '');
  if (!field || !inRing(field,D,ternary)) throw new Error('Missing or incompatible field ' + meta.field);
  if (meta.ring !== undefined && !inRing(meta.ring,D,ternary)) throw new Error('Incompatible ring ' + meta.ring);
  verify(rows,target,D);
  return {rank:rows.length, nnz, ...classify(D,max,ternary), maxden:jsonInteger(max),
    lcmden:jsonInteger(D), naive:target.T.size, dims:Array.from(target.dims)};
}
