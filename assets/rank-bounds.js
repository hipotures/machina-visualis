// Site-owned results remain available independently of the scheme archive.
{
  const path = '../data/rank-bounds/';
  const status = document.getElementById('rb-status');
  const body = document.getElementById('rb-rows');
  const domains = {F2:'𝔽₂', F3:'𝔽₃', Z:'ℤ', Q:'ℚ', C:'ℂ', 'Z[1/2]':'ℤ[½]'};
  const link = (url, label) => {
    const a = document.createElement('a');
    a.className = 'tm-link';
    a.href = url;
    a.textContent = label;
    return a;
  };
  function row(r) {
    const tr = document.createElement('tr');
    const product = document.createElement('th');
    product.scope = 'row';
    product.append(link('glossary.html#op-' + r.shape.slice(0, 2), r.shape));
    tr.append(product);
    tr.insertCell().textContent = domains[r.domain] || r.domain;
    tr.insertCell().textContent = r.kind === 'ordinary' ? 'Ordinary' : 'Geometric border';
    const rank = tr.insertCell();
    rank.className = 'lc-rank';
    rank.textContent = r.lower === r.upper ? r.lower : r.lower + '–' + r.upper;
    const evidence = tr.insertCell();
    evidence.append(link(path + r.proof, 'Proof'));
    if (r.scheme) evidence.append(' · ', link(path + r.scheme, 'Scheme'));
    tr.insertCell().textContent = r.review;
    return tr;
  }
  let loading = false;
  async function refreshBounds() {
    if (loading) return;
    loading = true;
    try {
      const response = await fetch(path + 'index.json', {cache:'no-store'});
      if (!response.ok) throw Error('bounds unavailable');
      const data = await response.json();
      const exact = data.filter(r => r.lower === r.upper).length;
      body.replaceChildren(...data.map(row));
      status.textContent = exact + ' exact · ' + (data.length - exact) + ' open';
    } catch {
      status.textContent = body.children.length ? 'Refresh failed · showing previous bounds' : 'Rank bounds unavailable';
    } finally { loading = false; }
  }
  document.getElementById('lc-refresh').addEventListener('click', refreshBounds);
  refreshBounds();
}
