const path = '../data/rank-bounds/';
const status = document.getElementById('rb-status');
const body = document.getElementById('rb-rows');
export const domains = {F2:'𝔽₂', F3:'𝔽₃', Z:'ℤ', Q:'ℚ', C:'ℂ', 'Z[1/2]':'ℤ[½]'};
export const rankText = r => r.lower === r.upper ? 'R = ' + r.upper : r.lower + ' ≤ R ≤ ' + r.upper;
const link = (url, label) => {
  const a = document.createElement('a');
  a.className = 'tm-link';
  a.href = url;
  a.textContent = label;
  return a;
};
function row(r) {
  const tr = document.createElement('tr');
  tr.id = 'bound-' + r.shape + '-' + r.domain + '-' + r.kind;
  const product = document.createElement('th');
  product.scope = 'row';
  product.append(link('glossary.html#op-' + r.shape.slice(0, 2), r.shape));
  tr.append(product);
  tr.insertCell().textContent = domains[r.domain] || r.domain;
  tr.insertCell().textContent = r.kind === 'ordinary' ? 'Ordinary' : 'Geometric border';
  const rank = tr.insertCell();
  rank.className = 'lc-rank';
  rank.textContent = rankText(r);
  const evidence = tr.insertCell();
  evidence.append(link(path + r.proof, 'Proof'));
  if (r.scheme) evidence.append(' · ', link(path + r.scheme, 'Scheme'));
  if (r.catalog_scheme) evidence.append(' · ', link('../data/live-catalog/' + r.catalog_scheme, 'Scheme'));
  tr.insertCell().textContent = r.review;
  return tr;
}
export function renderBounds(data) {
  const exact = data.filter(r => r.lower === r.upper).length;
  body.replaceChildren(...data.map(row));
  status.textContent = exact + ' exact · ' + (data.length - exact) + ' open';
}
