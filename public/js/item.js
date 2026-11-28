import { api } from './api.js';
import { getUser } from './auth.js';
import { renderNav, esc, fmtDate, toast, icon } from './ui.js';

renderNav();
const id = new URLSearchParams(location.search).get('id');
const box = document.getElementById('detail');

async function load() {
  try {
    const it = await api('/items/' + encodeURIComponent(id));
    const u = getUser();
    const mine = u && u.id === it.owner._id;
    let action = '';
    if (!u) action = '<p><a href="/login.html">Log in</a> to claim this item.</p>';
    else if (mine) action = '<p class="meta">This is your listing. Manage it from your dashboard.</p>';
    else if (it.status !== 'open') action = '<p class="alert warn">This item is no longer open for claims.</p>';
    else action = `
      <h3>Claim this item</h3>
      <div id="claimError" class="alert error" hidden></div>
      <form id="claimForm">
        <label for="message">Why is it yours? Describe marks or contents only the owner would know.</label>
        <textarea id="message" rows="3" maxlength="500" required></textarea>
        <p><button class="btn" type="submit">Submit claim</button></p>
      </form>`;

    box.innerHTML = `
      <div class="detail">
        <div>${it.image ? `<img src="${esc(it.image)}" alt="${esc(it.title)}">` : `<div class="thumb big">${icon(it.category)}</div>`}</div>
        <div class="panel">
          <div class="row"><span class="badge ${esc(it.type)}">${esc(it.type)}</span><span class="badge ${esc(it.status)}">${esc(it.status)}</span></div>
          <h1>${esc(it.title)}</h1>
          <p>${esc(it.description)}</p>
          <p class="meta"><b>Category:</b> ${esc(it.category)}<br><b>Location:</b> ${esc(it.location)}<br>
          <b>Date:</b> ${fmtDate(it.date)}<br><b>Reported by:</b> ${esc(it.owner.name)}</p>
          ${action}
        </div>
      </div>`;

    const form = document.getElementById('claimForm');
    if (form) form.addEventListener('submit', async e => {
      e.preventDefault();
      const message = document.getElementById('message').value.trim();
      const err = document.getElementById('claimError');
      err.hidden = true;
      if (!message) { err.textContent = 'Please describe why this item is yours.'; err.hidden = false; return; }
      try {
        await api('/claims', { method: 'POST', body: { itemId: id, message } });
        toast('Claim submitted');
        form.innerHTML = '<p class="alert warn">Claim sent. Track it from your dashboard.</p>';
      } catch (ex) { err.textContent = ex.message; err.hidden = false; }
    });
  } catch (e) {
    box.innerHTML = `<p class="alert error">${esc(e.message)}</p>`;
  }
}
load();
