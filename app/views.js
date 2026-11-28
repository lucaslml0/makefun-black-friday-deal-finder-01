// HTML for the list and deal-detail pages. Every value is escaped before it goes
// into the page. Deal links point at the store's search for that exact product.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const verdictClass = (v) => (v === 'New low' ? 'newlow' : v === 'Strong deal' ? 'strong' : 'routine');

function verdictBadge(d) {
  return `<div class="verdict"><span class="badge ${verdictClass(d.verdict)}">${escape(d.verdict)}</span><p>${escape(d.evidence)}</p></div>`;
}

export function card(d) {
  return `<li class="card">
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="meta"><span class="chip">${escape(d.store)}</span><span class="chip">${escape(d.category)}</span></div>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></div>
  <div class="save">You save ${usd(saved(d))}</div>
  ${verdictBadge(d)}
  <div class="foot"><span class="checked">Checked ${day(d.checked)}</span><a class="store-link" href="${escape(d.url)}" rel="noopener">Shop at ${escape(d.store)} &rarr;</a></div>
</li>`;
}

export function options(values, current, allLabel) {
  return `<option value="">${escape(allLabel)}</option>` + values.map((v) => `<option value="${escape(v)}"${v === current ? ' selected' : ''}>${escape(v)}</option>`).join('');
}

export function list(deals, state, counts) {
  const { categories, stores } = counts;
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  return `<section class="toolbar" aria-label="Find deals">
  <label class="search">Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Try &ldquo;AirPods&rdquo; or &ldquo;TV&rdquo;"></label>
  <label>Category <select id="category">${options(categories, state.category, 'All categories')}</select></label>
  <label>Store <select id="store">${options(stores, state.store, 'All stores')}</select></label>
  <label>Min. discount <select id="mindisc">
    ${[0, 20, 30, 40, 50, 60].map((n) => `<option value="${n}"${state.minDiscount === n ? ' selected' : ''}>${n === 0 ? 'Any discount' : n + '% off or more'}</option>`).join('')}
  </select></label>
  <label>Sort by <select id="sort">
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Biggest saving</option>
    <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
  </select></label>
</section>
<p class="stats"><strong>${deals.length} deal${deals.length === 1 ? '' : 's'} shown</strong> &middot; ${counts.total} checked in total &middot; ${usd(totalSaved)} saved on the deals shown</p>
${deals.length === 0 ? '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>' : `<ul class="deals">${deals.map(card).join('')}</ul>`}`;
}

export function deal(d) {
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <h1>${escape(d.title)}</h1>
  <div class="meta"><span class="chip">${escape(d.store)}</span><span class="chip">${escape(d.category)}</span></div>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></div>
  <div class="save">You save ${usd(saved(d))} off the usual price</div>
  ${verdictBadge(d)}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="checked">Prices were checked on 28 November 2026 (UTC) and can change — the store's page is the final word.</p>
</article>`;
}

export function missing() {
  return `<article class="detail"><h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p></article>`;
}
