(function () {
  const $ = id => document.getElementById(id);
  const loginPanel = $('login-panel');
  const adminPanel = $('admin-panel');
  const passwordInput = $('admin-password');
  const loginMessage = $('login-message');
  const banMessage = $('ban-message');
  const list = $('ban-list');
  const listState = $('ban-list-state');
  let token = '';

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (options.body) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', 'Bearer ' + token);
    const response = await fetch(window.LEGIT_WORKER_URL + path, {
      ...options,
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || 'Server ' + response.status);
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function showLogin(message = '') {
    token = '';
    try { sessionStorage.removeItem('legitDiceAdminToken'); } catch (_) {}
    adminPanel.hidden = true;
    loginPanel.hidden = false;
    loginMessage.textContent = message;
  }

  function showPanel() {
    loginPanel.hidden = true;
    adminPanel.hidden = false;
    loginMessage.textContent = '';
  }

  function renderBans(bans) {
    list.replaceChildren();
    listState.textContent = bans.length ? '' : 'Keine gesperrten Codes.';
    bans.forEach(ban => {
      const row = document.createElement('div');
      row.className = 'ban-row';
      const info = document.createElement('div');
      const code = document.createElement('span');
      code.className = 'code';
      code.textContent = ban.code;
      info.appendChild(code);
      if (ban.createdAt) {
        const date = document.createElement('span');
        date.className = 'date';
        date.textContent = 'Gesperrt am ' + new Date(ban.createdAt).toLocaleString('de-DE');
        info.appendChild(date);
      }
      const button = document.createElement('button');
      button.className = 'logout';
      button.type = 'button';
      button.textContent = 'Entsperren';
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          await request('/admin/unban', { method: 'POST', body: JSON.stringify({ code: ban.code }) });
          banMessage.textContent = 'Code ' + ban.code + ' wurde entsperrt.';
          await loadBans();
        } catch (error) {
          if (error.status === 401) return showLogin(error.message);
          banMessage.textContent = error.message;
          button.disabled = false;
        }
      });
      row.append(info, button);
      list.appendChild(row);
    });
  }

  async function loadBans() {
    listState.textContent = 'Lädt…';
    const data = await request('/admin/bans');
    renderBans(Array.isArray(data.bans) ? data.bans : []);
  }

  $('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('login-button');
    button.disabled = true;
    loginMessage.textContent = '';
    try {
      const data = await request('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password: passwordInput.value })
      });
      token = data.token;
      try { sessionStorage.setItem('legitDiceAdminToken', token); } catch (_) {}
      passwordInput.value = '';
      showPanel();
      await loadBans();
    } catch (error) {
      loginMessage.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  $('ban-form').addEventListener('submit', async event => {
    event.preventDefault();
    const input = $('verify-code');
    const code = input.value.trim();
    const button = $('ban-button');
    if (!/^[A-Za-z0-9]{10}$/.test(code)) {
      banMessage.textContent = 'Bitte einen gültigen Verify Code mit 10 Zeichen eingeben.';
      return;
    }
    button.disabled = true;
    banMessage.textContent = '';
    try {
      await request('/admin/ban', { method: 'POST', body: JSON.stringify({ code }) });
      input.value = '';
      banMessage.textContent = 'Code ' + code + ' wurde gesperrt.';
      await loadBans();
    } catch (error) {
      if (error.status === 401) return showLogin(error.message);
      banMessage.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  $('logout-button').addEventListener('click', () => showLogin('Du wurdest abgemeldet.'));

  try { token = sessionStorage.getItem('legitDiceAdminToken') || ''; } catch (_) {}
  if (token) {
    showPanel();
    loadBans().catch(error => showLogin(error.message));
  }
})();
