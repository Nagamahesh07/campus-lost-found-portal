import { api } from './api.js';
import { renderNav, itemCard, CATEGORIES, esc } from './ui.js';

renderNav();
const $ = id => document.getElementById(id);
$('category').insertAdjacentHTML('beforeend', CATEGORIES.map(c => `<option>${esc(c)}</option>`).join(''));

async function load() {
  const params = new URLSearchParams();
  const filters = { search: $('search').value.trim(), category: $('category').value,
    location: $('location').value.trim(), type: $('type').value, sort: $('sort').value };
  Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
  const filtered = ['search', 'category', 'location', 'type'].some(k => filters[k]);
  if (!filtered) params.set('limit', '9');          // home page shows only recent items
  $('heading').textContent = filtered ? 'Search results' : 'Recently reported';
  try {
    const items = await api('/items?' + params);
    $('results').innerHTML = items.length
      ? items.map(itemCard).join('')
      : '<p class="empty" style="grid-column:1/-1">No items match your search. Try fewer filters.</p>';
  } catch (e) {
    $('results').innerHTML = `<p class="alert error" style="grid-column:1/-1">${esc(e.message)}</p>`;
  }
}

$('filterForm').addEventListener('submit', e => { e.preventDefault(); load(); });
$('sort').addEventListener('change', load);
$('reset').addEventListener('click', () => { $('filterForm').reset(); load(); });
load();
