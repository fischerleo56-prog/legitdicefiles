(function () {
  const $ = id => document.getElementById(id);
  const loginPanel = $('login-panel');
  const adminPanel = $('admin-panel');
  const passwordInput = $('admin-password');
  const loginMessage = $('login-message');
  const banMessage = $('ban-message');
  const list = $('ban-list');
  const listState = $('ban-list-state');
  const streamerList = $('streamer-list');
  const streamerMessage = $('streamer-message');
  const streamerForm = $('streamer-form');
  const streamerId = $('streamer-id');
  const streamerName = $('streamer-name');
  const streamerTikTok = $('streamer-tiktok');
  const streamerImageFile = $('streamer-image-file');
  const streamerImageUrl = $('streamer-image-url');
  const streamerPreview = $('streamer-preview');
  const streamerCancel = $('streamer-cancel');
  const streamerPosition = $('streamer-position');
  const streamerPositionMessage = $('streamer-position-message');
  const streamerSide = $('streamer-side');
  let token = '';
  let uploadedImageDataUrl = '';
  let streamers = [];

  async function request(path, options = {}) {
    if (window.location.protocol === 'file:') {
      throw new Error('Bitte öffne https://legitdice.com/admin.html. Der Worker blockiert lokal geöffnete HTML-Dateien.');
    }
    const headers = new Headers(options.headers || {});
    if (options.body) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', 'Bearer ' + token);
    const response = await fetch(window.LEGIT_WORKER_URL + path + (path.includes('?') ? '&' : '?') + 'device=' + encodeURIComponent(localStorage.getItem('legitDiceDevice') || ''), {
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

  if (window.location.protocol === 'file:') {
    loginMessage.textContent = 'Bitte öffne https://legitdice.com/admin.html. Lokal geöffnete Dateien dürfen den Worker nicht anfragen.';
    $('login-button').disabled = true;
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

  function showStreamerImage(value) {
    if (!value) {
      streamerPreview.removeAttribute('src');
      streamerPreview.classList.remove('is-visible');
      return;
    }
    streamerPreview.src = value;
    streamerPreview.classList.add('is-visible');
  }

  function clearStreamerForm() {
    streamerForm.reset();
    streamerId.value = '';
    streamerSide.value = ['left', 'right', 'both'].includes(streamerPosition.value)
      ? streamerPosition.value
      : 'left';
    uploadedImageDataUrl = '';
    streamerPreview.removeAttribute('src');
    streamerPreview.classList.remove('is-visible');
    streamerCancel.hidden = true;
    $('streamer-save').textContent = 'Top-Streamer speichern';
  }

  async function prepareStreamerImage(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Bitte ein JPG-, PNG- oder WebP-Bild auswählen.');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('Das Bild darf höchstens 10 MB groß sein.');
    }

    const bitmap = await createImageBitmap(file);
    try {
      const side = Math.min(bitmap.width, bitmap.height);
      const left = Math.floor((bitmap.width - side) / 2);
      const top = Math.floor((bitmap.height - side) / 2);
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Bild konnte nicht verarbeitet werden.');
      context.drawImage(bitmap, left, top, side, side, 0, 0, 256, 256);
      const dataUrl = canvas.toDataURL('image/webp', 0.82);
      if (dataUrl.length > 350000) {
        throw new Error('Das komprimierte Profilbild ist noch zu groß. Bitte ein anderes Bild wählen.');
      }
      uploadedImageDataUrl = dataUrl;
      streamerImageUrl.value = '';
      showStreamerImage(dataUrl);
    } finally {
      bitmap.close();
    }
  }

  function renderStreamers(items) {
    streamers = items;
    streamerList.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'streamer-empty';
      empty.textContent = 'Noch keine Top-Streamer eingetragen.';
      streamerList.appendChild(empty);
      return;
    }

    items.forEach(item => {
      const row = document.createElement('article');
      row.className = 'streamer-row';
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.referrerPolicy = 'no-referrer';
      image.src = item.imageDataUrl || item.imageUrl;

      const info = document.createElement('div');
      info.className = 'streamer-row-info';
      const name = document.createElement('div');
      name.className = 'streamer-row-name';
      name.textContent = item.name;
      const handle = document.createElement('div');
      handle.className = 'streamer-row-handle';
      handle.textContent = '@' + item.username;
      const positions = { left: 'Links', right: 'Rechts', both: 'Beide Seiten' };
      const placement = document.createElement('div');
      placement.className = 'streamer-row-handle';
      placement.textContent = 'Position: ' + (positions[item.position || streamerPosition.value] || 'Links');
      info.append(name, handle, placement);

      const actions = document.createElement('div');
      actions.className = 'streamer-row-actions';
      const edit = document.createElement('button');
      edit.className = 'streamer-edit';
      edit.type = 'button';
      edit.textContent = 'Bearbeiten';
      edit.addEventListener('click', () => {
        streamerId.value = item.id;
        streamerName.value = item.name;
        streamerTikTok.value = item.username;
        streamerSide.value = ['left', 'right', 'both'].includes(item.position)
          ? item.position
          : streamerPosition.value;
        streamerImageFile.value = '';
        uploadedImageDataUrl = item.imageDataUrl || '';
        streamerImageUrl.value = item.imageUrl || '';
        showStreamerImage(item.imageDataUrl || item.imageUrl || '');
        streamerCancel.hidden = false;
        $('streamer-save').textContent = 'Änderungen speichern';
        streamerName.focus();
      });

      const remove = document.createElement('button');
      remove.className = 'danger';
      remove.type = 'button';
      remove.textContent = 'Löschen';
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        streamerMessage.textContent = '';
        try {
          await request('/admin/top-streamer', {
            method: 'DELETE',
            body: JSON.stringify({ id: item.id })
          });
          if (streamerId.value === item.id) clearStreamerForm();
          streamerMessage.textContent = 'Top-Streamer wurde gelöscht.';
          await loadStreamers();
        } catch (error) {
          if (error.status === 401) return showLogin(error.message);
          streamerMessage.textContent = error.message;
          remove.disabled = false;
        }
      });
      actions.append(edit, remove);
      row.append(image, info, actions);
      streamerList.appendChild(row);
    });
  }

  async function loadStreamers() {
    streamerList.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'streamer-empty';
    loading.textContent = 'Lade Top-Streamer …';
    streamerList.appendChild(loading);
    const data = await request('/admin/top-streamers');
    try {
      const positionData = await request('/admin/top-streamer-settings');
      streamerPosition.value = ['left', 'right', 'both'].includes(positionData.position)
        ? positionData.position
        : 'left';
      streamerPositionMessage.textContent = '';
    } catch (error) {
      if (error.status === 401) throw error;
      streamerPosition.value = 'left';
      streamerPositionMessage.textContent = 'Positionswahl wird verfügbar, sobald der Worker aktualisiert ist.';
    }
    if (!streamerId.value) streamerSide.value = streamerPosition.value;
    renderStreamers(Array.isArray(data.streamers) ? data.streamers : []);
  }

  async function saveStreamerPosition() {
    const button = $('streamer-position-save');
    button.disabled = true;
    streamerPositionMessage.textContent = '';
    try {
      const data = await request('/admin/top-streamer-settings', {
        method: 'POST',
        body: JSON.stringify({ position: streamerPosition.value })
      });
      streamerPosition.value = data.position;
      streamerPositionMessage.textContent = 'Position gespeichert.';
    } catch (error) {
      if (error.status === 401) return showLogin(error.message);
      streamerPositionMessage.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  }

  streamerImageFile.addEventListener('change', async () => {
    const file = streamerImageFile.files && streamerImageFile.files[0];
    if (!file) return;
    streamerMessage.textContent = 'Bild wird vorbereitet …';
    try {
      await prepareStreamerImage(file);
      streamerMessage.textContent = 'Profilbild ist bereit.';
    } catch (error) {
      streamerMessage.textContent = error.message;
      streamerImageFile.value = '';
    }
  });

  streamerImageUrl.addEventListener('input', () => {
    if (streamerImageUrl.value.trim()) {
      uploadedImageDataUrl = '';
      showStreamerImage(streamerImageUrl.value.trim());
    }
  });

  streamerForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('streamer-save');
    const imageUrl = streamerImageUrl.value.trim();
    const imageDataUrl = uploadedImageDataUrl || '';
    button.disabled = true;
    streamerMessage.textContent = '';
    try {
      const saved = await request('/admin/top-streamer', {
        method: 'POST',
        body: JSON.stringify({
          id: streamerId.value.trim() || undefined,
          name: streamerName.value.trim(),
          tiktok: streamerTikTok.value.trim(),
          position: streamerSide.value,
          imageUrl,
          imageDataUrl
        })
      });
      if (saved.streamer && saved.streamer.position !== streamerSide.value) {
        streamerMessage.textContent = 'Der Worker braucht noch das aktuelle Update. Der Eintrag wurde gespeichert; Position und Live-Link sind erst danach aktiv.';
        return;
      }
      clearStreamerForm();
      streamerMessage.textContent = 'Top-Streamer wurde gespeichert.';
      await loadStreamers();
    } catch (error) {
      if (error.status === 401) return showLogin(error.message);
      streamerMessage.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  streamerCancel.addEventListener('click', clearStreamerForm);
  $('streamer-position-save').addEventListener('click', saveStreamerPosition);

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
      await Promise.all([
        loadBans(),
        loadStreamers().catch(error => { streamerMessage.textContent = error.message; })
      ]);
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
    loadStreamers().catch(error => { streamerMessage.textContent = error.message; });
  }
})();
