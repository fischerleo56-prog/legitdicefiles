// Alle Ergebnisse kommen vom Worker. Es gibt absichtlich keinen Zufall im Browser als Ersatz.
(function () {
  // Der Geräte-Schlüssel sorgt dafür, dass der Verify Code bei IP-Wechsel gleich bleibt.
  const DEVICE_KEY = 'legitDiceDevice';
  let memoryKey = '';

  function deviceKey() {
    try { return localStorage.getItem(DEVICE_KEY) || memoryKey; } catch (_) { return memoryKey; }
  }

  function saveDeviceKey(key) {
    memoryKey = key;
    try { localStorage.setItem(DEVICE_KEY, key); } catch (_) {}
  }

  async function call(path, options) {
    const key = deviceKey();
    const query = key ? (path.includes('?') ? '&' : '?') + 'device=' + encodeURIComponent(key) : '';
    const res = await fetch(window.LEGIT_WORKER_URL + path + query, { cache: 'no-store', signal: AbortSignal.timeout(8000), ...options });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const error = new Error(data.error || 'Server ' + res.status);
      error.code = data.code || '';
      throw error;
    }
    if (data.device) saveDeviceKey(data.device);
    return data;
  }

  function setBanned(isBanned) {
    let screen = document.getElementById('ld-ban-screen');
    if (!isBanned) {
      if (screen) screen.remove();
      document.documentElement.classList.remove('ld-is-banned');
      return;
    }
    if (screen) return;
    screen = document.createElement('section');
    screen.id = 'ld-ban-screen';
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-labelledby', 'ld-ban-title');
    const card = document.createElement('div');
    card.className = 'ld-ban-card';
    const title = document.createElement('h1');
    title.id = 'ld-ban-title';
    title.textContent = 'Zugriff gesperrt';
    const message = document.createElement('p');
    message.textContent = 'Dieser Verify Code wurde für neue Würfe gesperrt.';
    const help = document.createElement('p');
    help.className = 'ld-ban-help';
    help.textContent = 'Bei Fragen wende dich bitte an den Betreiber.';
    card.append(title, message, help);
    screen.appendChild(card);
    document.body.appendChild(screen);
    document.documentElement.classList.add('ld-is-banned');
  }

  function show(id, message) {
    document.querySelectorAll('.verify-id').forEach(el => {
      el.textContent = message || id || '–';
      el.classList.toggle('verify-error', !!message);
      if (id) el.href = (window.LEGIT_LANG ? window.LEGIT_LANG + '/' : '') + 'verify.html?id=' + encodeURIComponent(id);
      else el.removeAttribute('href');
    });
  }

  window.legitDice = {
    show,
    call,
    // Die ID wird erst angezeigt, wenn die Animation fertig ist (show).
    roll: (mode, count) => call('/roll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, count })
    }),
    failed(error) {
      console.error('Worker:', error);
      if (error && error.code === 'banned') setBanned(true);
      if (error && error.code === 'RATE_LIMITED') {
        show('', error.message || 'Bitte warte 3 Sekunden zwischen zwei Würfen.');
        return;
      }
      show('', 'Server nicht erreichbar – kein Wurf');
    }
  };

  function makePresenceId() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function initPresence() {
    if (!window.LEGIT_WORKER_URL || !document.body) return;

    let id;
    try {
      id = sessionStorage.getItem('legitDicePresenceId');
      if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
        id = makePresenceId();
        sessionStorage.setItem('legitDicePresenceId', id);
      }
    } catch (_) {
      id = makePresenceId();
    }

    const style = document.createElement('style');
    style.textContent = `
      #ld-online-counter{box-sizing:border-box;position:relative;z-index:5;display:flex;align-items:center;justify-content:center;gap:9px;width:max-content;max-width:calc(100% - 24px);margin:12px auto 2px;padding:9px 15px;border:1px solid rgba(255,255,255,.28);border-radius:999px;background:rgba(9,24,44,.78);box-shadow:0 5px 18px rgba(0,0,0,.24);color:#fff;font:700 14px/1.2 Arial,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
      #ld-online-dot{width:9px;height:9px;flex:none;border-radius:50%;background:#a5adb8;box-shadow:0 0 0 3px rgba(165,173,184,.16)}
      #ld-online-counter.is-connected #ld-online-dot{background:#45e287;box-shadow:0 0 0 3px rgba(69,226,135,.18)}
      #ld-online-counter.is-error #ld-online-dot{background:#ffc857;box-shadow:0 0 0 3px rgba(255,200,87,.18)}
      #ld-online-number{min-width:1ch;color:#fff;font-variant-numeric:tabular-nums}
      #ld-ban-screen{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:rgba(5,9,18,.96);color:#fff;font-family:Arial,sans-serif;text-align:center}
      .ld-ban-card{width:min(520px,100%);box-sizing:border-box;padding:30px 24px;border:1px solid rgba(255,255,255,.2);border-radius:20px;background:#172238;box-shadow:0 24px 80px rgba(0,0,0,.5)}
      .ld-ban-card h1{margin:0 0 14px;font:700 clamp(28px,6vw,42px)/1.1 Arial,sans-serif;color:#ff7373}
      .ld-ban-card p{margin:8px 0;font:500 16px/1.5 Arial,sans-serif}
      .ld-ban-card .ld-ban-help{margin-top:20px;color:rgba(255,255,255,.72);font-size:14px}
      @media(max-width:480px){#ld-online-counter{margin-top:9px;padding:8px 13px;font-size:13px}}
    `;
    document.head.appendChild(style);

    const counter = document.createElement('div');
    counter.id = 'ld-online-counter';
    counter.setAttribute('role', 'status');
    counter.setAttribute('aria-live', 'polite');
    counter.setAttribute('aria-atomic', 'true');
    const dot = document.createElement('span');
    dot.id = 'ld-online-dot';
    dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = 'Online:';
    const number = document.createElement('span');
    number.id = 'ld-online-number';
    number.textContent = '…';
    counter.append(dot, label, number);
    document.body.prepend(counter);

    let timer = 0;
    let active = false;
    let inFlight = false;
    const update = async () => {
      if (!active || inFlight) return;
      inFlight = true;
      try {
        const data = await call('/presence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id })
        });
        if (Number.isFinite(data.online)) number.textContent = String(Math.max(0, Math.floor(data.online)));
        setBanned(!!data.banned);
        counter.classList.add('is-connected');
        counter.classList.remove('is-error');
      } catch (error) {
        console.warn('Online-Zähler:', error);
        counter.classList.remove('is-connected');
        counter.classList.add('is-error');
        if (number.textContent === '…') number.textContent = '—';
      } finally {
        inFlight = false;
      }
    };
    const start = () => {
      if (active) return;
      active = true;
      update();
      timer = window.setInterval(update, 15000);
    };
    const stop = () => {
      if (!active) return;
      active = false;
      window.clearInterval(timer);
      fetch(window.LEGIT_WORKER_URL + '/presence/leave?id=' + encodeURIComponent(id), {
        method: 'POST',
        keepalive: true,
        cache: 'no-store'
      }).catch(() => {});
    };

    window.addEventListener('pagehide', stop);
    window.addEventListener('pageshow', start);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') update();
    });
    start();
  }

  initPresence();
})();
