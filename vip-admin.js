(function () {
  const $ = id => document.getElementById(id);
  const panel = $('admin-panel');
  const say = text => { $('vip-message').textContent = text; };

  async function api(method, body) {
    const response = await fetch(window.LEGIT_WORKER_URL + '/admin/vip?device=' + encodeURIComponent(localStorage.getItem('legitDiceDevice') || ''), {
      method,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + sessionStorage.getItem('legitDiceAdminToken')
      },
      body: body && JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Server ' + response.status);
    return data;
  }

  async function load() {
    const { vips } = await api('GET');
    $('vip-list').replaceChildren(...Object.entries(vips).map(([code, vip]) => {
      const row = document.createElement('div');
      row.className = 'ban-row';
      const info = document.createElement('span');
      info.textContent = vip.name + ' (' + code + ')';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'logout';
      button.textContent = 'Entfernen';
      button.onclick = () => api('DELETE', { code }).then(load).catch(error => say(error.message));
      row.append(info, button);
      return row;
    }));
  }

  // Bild verkleinern, damit es in die Datenbank passt
  async function shrink(file) {
    const image = await createImageBitmap(file);
    const size = Math.min(image.width, image.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    canvas.getContext('2d').drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 160, 160);
    return canvas.toDataURL('image/webp', 0.85);
  }

  $('vip-form').addEventListener('submit', async event => {
    event.preventDefault();
    say('Speichert…');
    try {
      await api('POST', {
        code: $('vip-code').value.trim(),
        name: $('vip-name').value,
        image: await shrink($('vip-image').files[0])
      });
      event.target.reset();
      say('VIP-Room gespeichert.');
      await load();
    } catch (error) { say(error.message); }
  });

  const start = () => { if (!panel.hidden) load().catch(error => say(error.message)); };
  new MutationObserver(start).observe(panel, { attributeFilter: ['hidden'] });
  start();
})();
