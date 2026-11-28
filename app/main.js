// Deal Check: renders the list and deal pages on hash routes, with search,
// category / store / minimum-discount filters and sorting. The deals live in
// data.js, so the site needs no network to show them; each deal links out to
// its store.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, list, missing } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

const state = { q: '', category: '', store: '', minDiscount: 0, sort: 'discount' };

function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.category === '' || d.category === state.category) &&
      (state.store === '' || d.store === state.store) &&
      percentOff(d) >= state.minDiscount,
  );
  if (state.sort === 'discount') shown = [...shown].sort((a, b) => percentOff(b) - percentOff(a) || b.was - b.price - (a.was - a.price));
  if (state.sort === 'saving') shown = [...shown].sort((a, b) => b.was - b.price - (a.was - a.price));
  if (state.sort === 'price') shown = [...shown].sort((a, b) => a.price - b.price);
  return shown;
}

let lastRoute = '';
function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  const route = match ? `deal/${match[1]}` : 'list';
  const navigated = route !== lastRoute;
  lastRoute = route;
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Check`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = 'Deal Check — Black Friday & Cyber Monday deals, checked';
    app.innerHTML = list(applyFilters(), state, { categories, stores, total: deals.length });
    const q = app.querySelector('#q');
    const rerender = () => render();
    q.addEventListener('input', () => {
      state.q = q.value;
      const keep = document.activeElement === q;
      render();
      if (keep) {
        const next = app.querySelector('#q');
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    });
    app.querySelector('#category').addEventListener('change', (e) => {
      state.category = e.target.value;
      rerender();
    });
    app.querySelector('#store').addEventListener('change', (e) => {
      state.store = e.target.value;
      rerender();
    });
    app.querySelector('#mindisc').addEventListener('change', (e) => {
      state.minDiscount = Number(e.target.value);
      rerender();
    });
    app.querySelector('#sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      rerender();
    });
  }
  if (navigated) window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
