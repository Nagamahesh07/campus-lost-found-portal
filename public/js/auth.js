// Session helpers (token + user are kept in localStorage)
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
};

export function saveSession(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = '/login.html';
}

// Protects a page: redirects if not logged in (or not the required role)
export function requireLogin(role) {
  const user = getUser();
  if (!user) { location.href = '/login.html'; return null; }
  if (role && user.role !== role) { location.href = '/index.html'; return null; }
  return user;
}
