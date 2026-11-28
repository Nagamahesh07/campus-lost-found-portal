import { api } from './api.js';
import { requireLogin } from './auth.js';
import { renderNav, CATEGORIES, esc, fmtDate, toast } from './ui.js';

if (requireLogin()) {
  renderNav();
  const $ = id => document.getElementById(id);
  $('category').insertAdjacentHTML('beforeend', CATEGORIES.map(c => `<option>${esc(c)}</option>`).join(''));
  $('date').max = new Date().toISOString().split('T')[0];   // no future dates
  $('date').value = $('date').max;

  // Custom feature: duplicate / possible-match alert
  async function checkDuplicates() {
    const title = $('title').value.trim();
    const box = $('dupBox');
    if (title.length < 3) { box.hidden = true; return; }
    try {
      const q = new URLSearchParams({ title, category: $('category').value, location: $('location').value.trim() });
      const { duplicates } = await api('/items/check-duplicate?' + q);
      if (!duplicates.length) { box.hidden = true; return; }
      box.innerHTML = '<b>Similar open listings already exist:</b><ul>' + duplicates.map(d =>
        `<li><a href="/item.html?id=${esc(d._id)}" target="_blank" rel="noopener">${esc(d.title)}</a> (${esc(d.type)}, ${esc(d.location)}, ${fmtDate(d.date)})</li>`).join('') +
        '</ul>Check these before posting a duplicate.';
      box.hidden = false;
    } catch { box.hidden = true; }
  }
  ['title', 'category', 'location'].forEach(id => $(id).addEventListener('change', checkDuplicates));

  $('reportForm').addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('error');
    err.hidden = true;
    const required = ['title', 'category', 'description', 'location', 'date'];
    const missing = required.find(id => !$(id).value.trim());
    if (missing) { err.textContent = `Please fill in: ${missing}.`; err.hidden = false; return; }
    const file = $('image').files[0];
    if (file && file.size > 2 * 1024 * 1024) { err.textContent = 'Image must be under 2 MB.'; err.hidden = false; return; }

    const form = new FormData();
    ['type', 'title', 'category', 'description', 'location', 'date'].forEach(id => form.append(id, $(id).value.trim()));
    if (file) form.append('image', file);
    try {
      const item = await api('/items', { method: 'POST', form });
      toast('Report submitted');
      setTimeout(() => (location.href = '/item.html?id=' + item._id), 600);
    } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  });
}
