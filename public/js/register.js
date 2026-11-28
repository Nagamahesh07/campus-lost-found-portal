import { api } from './api.js';
import { saveSession, getUser } from './auth.js';
import { renderNav } from './ui.js';

renderNav();
if (getUser()) location.href = '/index.html';

document.getElementById('registerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = document.getElementById('error');
  err.hidden = true;
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  // client-side validation (server validates again)
  if (!name) return show('Please enter your name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) return show('Please enter a valid email.');
  if (password.length < 6) return show('Password must be at least 6 characters.');
  try {
    saveSession(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
    location.href = '/index.html';
  } catch (ex) { show(ex.message); }

  function show(msg) { err.textContent = msg; err.hidden = false; }
});
