import { getUser, logout } from './auth.js';

export const CATEGORIES = ['Electronics', 'Books & Stationery', 'ID & Cards', 'Clothing', 'Keys', 'Bags', 'Accessories', 'Other'];

// Escape user text before putting it in innerHTML (prevents XSS)
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const fmtDate = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function toast(message, isError = false) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = message;
  el.className = 'show' + (isError ? ' error' : '');
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), 2800);
}

export function renderNav() {
  const u = getUser();
  const nav = document.getElementById('nav');
  nav.innerHTML = `
    <a class="brand" href="/index.html">Campus Lost &amp; Found</a>
    <button class="menu-btn" id="menuBtn" aria-label="Toggle menu">&#9776;</button>
    <div class="links" id="navLinks">
      <a href="/index.html">Home</a>
      ${u ? `<a href="/report.html">Report item</a>
             <a href="/dashboard.html">My dashboard</a>
             ${u.role === 'admin' ? '<a href="/admin.html">Admin</a>' : ''}
             <a href="#" id="logoutLink">Logout (${esc(u.name)})</a>`
          : `<a href="/login.html">Login</a><a href="/register.html">Register</a>`}
    </div>`;
  document.getElementById('menuBtn').onclick = () => document.getElementById('navLinks').classList.toggle('open');
  const lo = document.getElementById('logoutLink');
  if (lo) lo.onclick = e => { e.preventDefault(); logout(); };
}

const ICONS = { 'Electronics': '\u{1F4BB}', 'Books & Stationery': '\u{1F4DA}', 'ID & Cards': '\u{1F4B3}', 'Clothing': '\u{1F455}',
  'Keys': '\u{1F511}', 'Bags': '\u{1F392}', 'Accessories': '\u231A', 'Other': '\u{1F4E6}' };
export const icon = category => ICONS[category] || '\u{1F4E6}';

export function itemCard(it) {
  const ref = String(it._id).slice(-6).toUpperCase();
  return `
    <article class="ticket ${esc(it.type)}">
      <div class="thumb">${it.image ? `<img src="${esc(it.image)}" alt="${esc(it.title)}" loading="lazy">` : icon(it.category)}</div>
      <div class="body">
        <div class="row"><span class="badge ${esc(it.type)}">${esc(it.type)}</span><span class="badge ${esc(it.status)}">${esc(it.status)}</span></div>
        <h3>${esc(it.title)}</h3>
        <div class="meta">${esc(it.category)} &middot; ${esc(it.location)}</div>
        <div class="meta">${fmtDate(it.date)}</div>
      </div>
      <div class="perf"></div>
      <div class="stub">
        <span class="ref">Ref ${ref}</span>
        <a class="btn small" href="/item.html?id=${esc(it._id)}">View details</a>
      </div>
    </article>`;
}
