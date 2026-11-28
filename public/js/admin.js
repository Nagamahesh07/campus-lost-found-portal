import { api } from './api.js';
import { requireLogin } from './auth.js';
import { renderNav, esc, fmtDate, toast } from './ui.js';

if (requireLogin('admin')) {
  renderNav();
  const $ = id => document.getElementById(id);

  async function load() {
    try {
      const [s, items, claims] = await Promise.all([api('/admin/stats'), api('/items'), api('/admin/claims')]);

      $('stats').innerHTML = [
        ['Users', s.users], ['Listings', s.items], ['Lost', s.lost], ['Found', s.found],
        ['Resolved', s.resolved], ['Pending claims', s.claims.pending],
        ['Approved claims', s.claims.approved], ['Rejected claims', s.claims.rejected]
      ].map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');

      const max = Math.max(1, ...s.byCategory.map(c => c.count));
      $('bars').innerHTML = s.byCategory.map(c => `<div class="bar"><span>${esc(c._id)}</span>
        <div class="track"><div class="fill" style="width:${(c.count / max) * 100}%"></div></div><b>${c.count}</b></div>`).join('') || '<p class="empty">No data yet.</p>';

      $('items').innerHTML = `<table><thead><tr><th>Item</th><th>Type</th><th>Reported by</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${items.map(i => `<tr><td><a href="/item.html?id=${esc(i._id)}">${esc(i.title)}</a></td>
          <td><span class="badge ${esc(i.type)}">${esc(i.type)}</span></td><td>${esc(i.owner?.name)}</td><td>${fmtDate(i.date)}</td>
          <td><select data-act="status" data-id="${esc(i._id)}" aria-label="Status">
            ${['open', 'claimed', 'resolved'].map(x => `<option ${x === i.status ? 'selected' : ''}>${x}</option>`).join('')}</select></td>
          <td><button class="btn danger small" data-act="delete" data-id="${esc(i._id)}">Delete</button></td></tr>`).join('')}</tbody></table>`;

      $('claims').innerHTML = claims.length ? `<table><thead><tr><th>Item</th><th>Claimant</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${claims.map(c => `<tr><td>${esc(c.item?.title)}</td><td>${esc(c.claimant?.name)}</td><td>${esc(c.message)}</td>
          <td><span class="badge ${esc(c.status)}">${esc(c.status)}</span></td>
          <td>${c.status === 'pending' ? `<button class="btn ok small" data-act="approve" data-id="${esc(c._id)}">Approve</button>
            <button class="btn danger small" data-act="reject" data-id="${esc(c._id)}">Reject</button>` : '-'}</td></tr>`).join('')}</tbody></table>`
        : '<p class="empty">No claims yet.</p>';
    } catch (e) { toast(e.message, true); }
  }

  document.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    try {
      if (act === 'delete') { if (!confirm('Delete this listing and its claims?')) return; await api('/items/' + id, { method: 'DELETE' }); }
      else await api(`/claims/${id}/status`, { method: 'PUT', body: { status: act === 'approve' ? 'approved' : 'rejected' } });
      toast('Updated'); load();
    } catch (ex) { toast(ex.message, true); }
  });
  document.addEventListener('change', async e => {
    if (e.target.dataset.act !== 'status') return;
    try { await api('/items/' + e.target.dataset.id, { method: 'PUT', body: { status: e.target.value } }); toast('Status updated'); load(); }
    catch (ex) { toast(ex.message, true); load(); }
  });
  load();
}
