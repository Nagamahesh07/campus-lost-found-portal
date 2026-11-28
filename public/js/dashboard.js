import { api } from './api.js';
import { requireLogin } from './auth.js';
import { renderNav, esc, fmtDate, toast } from './ui.js';

if (requireLogin()) {
  renderNav();
  const $ = id => document.getElementById(id);

  async function load() {
    try {
      const [items, received, made] = await Promise.all([api('/items/mine'), api('/claims/received'), api('/claims/mine')]);

      $('myItems').innerHTML = items.length ? `<table><thead><tr><th>Item</th><th>Type</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${items.map(i => `<tr>
          <td><a href="/item.html?id=${esc(i._id)}">${esc(i.title)}</a></td>
          <td><span class="badge ${esc(i.type)}">${esc(i.type)}</span></td>
          <td>${fmtDate(i.date)}</td>
          <td><select data-act="status" data-id="${esc(i._id)}" aria-label="Status">
            ${['open', 'claimed', 'resolved'].map(s => `<option ${s === i.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
          <td><button class="btn danger small" data-act="delete" data-id="${esc(i._id)}">Delete</button></td></tr>`).join('')}
        </tbody></table>` : '<p class="empty">You have not reported anything yet. <a href="/report.html">Report an item</a></p>';

      $('received').innerHTML = received.length ? `<table><thead><tr><th>Item</th><th>Claimant</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${received.map(c => `<tr>
          <td>${esc(c.item?.title)}</td><td>${esc(c.claimant?.name)}<br><span class="meta">${esc(c.claimant?.email)}</span></td>
          <td>${esc(c.message)}</td><td><span class="badge ${esc(c.status)}">${esc(c.status)}</span></td>
          <td>${c.status === 'pending' ? `<button class="btn ok small" data-act="approve" data-id="${esc(c._id)}">Approve</button>
            <button class="btn danger small" data-act="reject" data-id="${esc(c._id)}">Reject</button>` : '-'}</td></tr>`).join('')}
        </tbody></table>` : '<p class="empty">No claims on your listings yet.</p>';

      $('made').innerHTML = made.length ? `<table><thead><tr><th>Item</th><th>My message</th><th>Submitted</th><th>Status</th></tr></thead><tbody>
        ${made.map(c => `<tr><td>${c.item ? `<a href="/item.html?id=${esc(c.item._id)}">${esc(c.item.title)}</a>` : 'Deleted item'}</td>
          <td>${esc(c.message)}</td><td>${fmtDate(c.createdAt)}</td><td><span class="badge ${esc(c.status)}">${esc(c.status)}</span></td></tr>`).join('')}
        </tbody></table>` : '<p class="empty">You have not claimed any items.</p>';
    } catch (e) { toast(e.message, true); }
  }

  // one listener handles every button/select (event delegation)
  document.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    try {
      if (act === 'delete') { if (!confirm('Delete this listing?')) return; await api('/items/' + id, { method: 'DELETE' }); }
      else await api(`/claims/${id}/status`, { method: 'PUT', body: { status: act === 'approve' ? 'approved' : 'rejected' } });
      toast('Updated'); load();
    } catch (ex) { toast(ex.message, true); }
  });
  document.addEventListener('change', async e => {
    if (e.target.dataset.act !== 'status') return;
    try { await api('/items/' + e.target.dataset.id, { method: 'PUT', body: { status: e.target.value } }); toast('Status updated'); }
    catch (ex) { toast(ex.message, true); load(); }
  });
  load();
}
