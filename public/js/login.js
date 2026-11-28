import { api } from './api.js';
import { saveSession, getUser } from './auth.js';
import { renderNav } from './ui.js';

renderNav();
if (getUser()) location.href = '/index.html';

document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('error');
  err.hidden = true;
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  if (!email || !password) { err.textContent = 'Enter your email and password.'; err.hidden = false; return; }
  try {
    saveSession(await api('/auth/login', { method: 'POST', body: { email, password } }));
    location.href = '/index.html';
  } catch (ex) { err.textContent = ex.message; err.hidden = false; }
});
