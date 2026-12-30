// Legit Dice Worker – Admin-Farbpanel + Rate Limit
// Cloudflare-Secrets:
// FIREBASE_SERVICE_ACCOUNT
// FIREBASE_DB_URL
// Website-Origin fest auf https://legitdice.com gesetzt
// ADMIN_PASSWORD

const COLORS = ['red', 'orange', 'gold', 'green', 'blue', 'purple'];
const COIN = ['heads', 'tails'];
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const PRESENCE_TTL_MS = 90_000;
const SETTINGS_PATH = 'colorSettings';
const BANS_PATH = 'bannedCodes';
const VIP_PATH = 'vipRooms';
const ADMIN_TOKEN_TTL_SECONDS = 12 * 60 * 60;
let cachedToken = null;

function cleanSettings(input) {
  const enabled = Array.isArray(input?.enabled)
    ? [...new Set(input.enabled.filter(c => COLORS.includes(c)))]
    : COLORS.slice();

  let guaranteed = input?.guaranteed;
  if (!COLORS.includes(guaranteed) || !enabled.includes(guaranteed)) guaranteed = null;
  const guaranteedCount = Number.isInteger(input?.guaranteedCount) &&
    input.guaranteedCount >= 1 && input.guaranteedCount <= 6
    ? input.guaranteedCount
    : 1;

  if (enabled.length === 0) return { enabled: COLORS.slice(), guaranteed: null, guaranteedCount: 1 };
  return { enabled, guaranteed: guaranteed || null, guaranteedCount };
}

function validVerifyCode(id) {
  return typeof id === 'string' && /^[A-Za-z0-9]{10}$/.test(id);
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function adminPage() {
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Legit Dice – Farbsteuerung</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b1020;color:#eef2ff;font:16px system-ui,sans-serif;min-height:100vh;display:grid;place-items:center;padding:20px}.panel{width:min(100%,520px);background:#151d32;border:1px solid #293653;border-radius:20px;padding:24px;box-shadow:0 20px 70px #0006}h1{font-size:24px;margin:0 0 6px}.muted{color:#9eabc5;font-size:14px}.field{margin:18px 0}.field label{display:block;font-weight:650;margin-bottom:8px}input,select,button{font:inherit;border-radius:10px;padding:12px;border:1px solid #394866;background:#0d1528;color:#fff;width:100%}.colors{display:grid;grid-template-columns:1fr 1fr;gap:10px}.color{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #33415f;border-radius:12px}.color input{width:18px;height:18px;accent-color:#7c9cff}.dot{width:13px;height:13px;border-radius:50%}button{background:#5277ee;border:0;font-weight:700;cursor:pointer;margin-top:12px}button.secondary{background:#273653}.status{margin-top:14px;font-size:14px;min-height:20px}.hint{font-size:12px;color:#9eabc5;margin-top:6px}.hidden{display:none}
</style></head><body><main class="panel"><h1>🎨 Farbsteuerung</h1><p class="muted">Legit Dice · Admin-Panel</p>
<div class="field"><label for="password">Admin-Passwort</label><input id="password" type="password" autocomplete="current-password" placeholder="Cloudflare ADMIN_PASSWORD"></div>
<div class="field"><label for="code">Verify Code</label><input id="code" maxlength="10" autocomplete="off" placeholder="Leer lassen = Standard für alle"><div class="hint">Ein Code ändert nur die Einstellungen dieses Verify Codes. Leer = globale Standardeinstellung.</div></div>
<button id="load" class="secondary" type="button">Einstellungen laden</button>
<div id="editor" class="hidden"><div class="field"><label>Erlaubte Farben</label><div class="colors" id="colors"></div></div>
<div class="field"><label for="guaranteed">Farbe, die im Farb-Wurf erscheinen soll</label><select id="guaranteed"><option value="">Keine Garantie</option><option value="red">Rot</option><option value="orange">Orange</option><option value="gold">Gold</option><option value="green">Grün</option><option value="blue">Blau</option><option value="purple">Lila</option></select><div class="hint">Die Farbe muss bei „Erlaubte Farben“ aktiviert sein.</div></div>
<div class="field"><label for="guaranteedCount">Wie oft soll diese Farbe erscheinen?</label><select id="guaranteedCount"><option value="1">1 Mal</option><option value="2">2 Mal</option><option value="3">3 Mal</option><option value="4">4 Mal</option><option value="5">5 Mal</option><option value="6">6 Mal</option></select><div class="hint">Die Häufigkeit gilt pro Farb-Wurf. Sie kann höchstens so oft erscheinen, wie gewürfelt wird (maximal 6).</div></div>
<button id="save" type="button">Einstellungen speichern</button></div><div class="status" id="status" role="status"></div></main>
<script>
const colors=[['red','Rot','#ef4444'],['orange','Orange','#f97316'],['gold','Gold','#eab308'],['green','Grün','#22c55e'],['blue','Blau','#3b82f6'],['purple','Lila','#a855f7']];
const $=id=>document.getElementById(id);
let password='';
$('colors').innerHTML=colors.map(([id,label,hex])=>'<label class="color"><input type="checkbox" value="'+id+'" checked><span class="dot" style="background:'+hex+'"></span>'+label+'</label>').join('');
function target(){const c=$('code').value.trim();if(c&&!/^[A-Za-z0-9]{10}$/.test(c))throw new Error('Verify Code muss genau 10 Zeichen haben.');return c;}
async function call(method){password=$('password').value;if(!password)throw new Error('Bitte Admin-Passwort eingeben.');const code=target();const url='/admin/settings'+(code?'?code='+encodeURIComponent(code):'');const opts={method,headers:{'X-Admin-Password':password,'Content-Type':'application/json'}};if(method==='POST'){const enabled=[...document.querySelectorAll('#colors input:checked')].map(x=>x.value);const guaranteed=$('guaranteed').value||null;if(guaranteed&&!enabled.includes(guaranteed))throw new Error('Die gewählte Farbe muss bei „Erlaubte Farben“ aktiviert sein.');opts.body=JSON.stringify({enabled,guaranteed,guaranteedCount:Number($('guaranteedCount').value)});}const r=await fetch(url,opts);const data=await r.json();if(!r.ok)throw new Error(data.error||'Anfrage fehlgeschlagen');return data;}
$('load').onclick=async()=>{try{$('status').textContent='Lade…';const d=await call('GET');const s=d.settings;$('colors').querySelectorAll('input').forEach(x=>x.checked=s.enabled.includes(x.value));$('guaranteed').value=s.guaranteed||'';$('guaranteedCount').value=String(s.guaranteedCount||1);$('editor').classList.remove('hidden');$('status').textContent='Einstellungen geladen.';}catch(e){$('status').textContent=e.message;}};
$('save').onclick=async()=>{try{$('status').textContent='Speichere…';await call('POST');$('status').textContent='Gespeichert. Die Regeln gelten ab dem nächsten Wurf.';}catch(e){$('status').textContent=e.message;}};
</script></body></html>`;
}

function randomIndex(max) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}

const b64url = (data) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

function fromB64url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

async function createAdminToken(env) {
  const payload = b64url(JSON.stringify({
    exp: Math.floor(Date.now() / 1000) + ADMIN_TOKEN_TTL_SECONDS,
    nonce: b64url(crypto.getRandomValues(new Uint8Array(16)))
  }));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.ADMIN_PASSWORD),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return payload + '.' + b64url(signature);
}

async function adminTokenAuthorized(request, env) {
  const secret = env.ADMIN_PASSWORD;
  const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(request.headers.get('Authorization') || '');
  if (!secret || !match) return false;

  try {
    const [payload, signature] = match[1].split('.');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('HMAC', key, fromB64url(signature), new TextEncoder().encode(payload));
    if (!valid) return false;

    const claims = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    const now = Math.floor(Date.now() / 1000);
    return Number.isInteger(claims.exp) && claims.exp > now && claims.exp <= now + ADMIN_TOKEN_TTL_SECONDS + 30;
  } catch (_) {
    return false;
  }
}

async function accessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.exp > now + 60) return cachedToken.value;

  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  const pem = sa.private_key.replace(/-----[^-]+-----|\s/g, '');

  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);

  const unsigned = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  }));

  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + unsigned + '.' + b64url(sig)
  });

  if (!res.ok) throw new Error('Google-Login fehlgeschlagen: ' + await res.text());

  const data = await res.json();
  cachedToken = { value: data.access_token, exp: now + data.expires_in };
  return cachedToken.value;
}

function dbUrl(env, path, query = '') {
  return env.FIREBASE_DB_URL.replace(/\/+$/, '') + '/' + path + '.json' + query;
}

async function db(env, path, init = {}, query = '') {
  const headers = new Headers(init.headers || {});
  headers.set('Authorization', 'Bearer ' + await accessToken(env));
  const res = await fetch(dbUrl(env, path, query), { ...init, headers });
  if (!res.ok) throw new Error('Firebase ' + res.status + ': ' + await res.text());
  return res.json();
}

// Atomare serverseitige 3-Sekunden-Sperre pro Verify-Code/IP.
// Firebase ETags verhindern, dass zwei parallele Requests beide durchkommen.
async function checkRollRateLimit(env, id) {
  const url = dbUrl(env, 'rollRateLimit/' + id);
  const auth = 'Bearer ' + await accessToken(env);

  for (let attempt = 0; attempt < 8; attempt++) {
    const read = await fetch(url, {
      headers: new Headers({ Authorization: auth, 'X-Firebase-ETag': 'true' })
    });

    if (!read.ok) throw new Error('Firebase Rate-Limit-Lesen ' + read.status + ': ' + await read.text());

    const lastRollAt = await read.json();
    const etag = read.headers.get('ETag');

    if (!etag) throw new Error('Firebase hat kein ETag für das Rate Limit geliefert.');

    const now = Date.now();
    const elapsed = lastRollAt == null ? 3000 : now - Number(lastRollAt);

    if (lastRollAt != null && elapsed < 3000) {
      return { allowed: false, retryAfterMs: 3000 - Math.max(0, elapsed) };
    }

    const write = await fetch(url, {
      method: 'PUT',
      headers: new Headers({
        Authorization: auth,
        'Content-Type': 'application/json',
        'If-Match': etag
      }),
      body: JSON.stringify(now)
    });

    if (write.status === 412) continue;
    if (!write.ok) throw new Error('Firebase Rate-Limit-Schreiben ' + write.status + ': ' + await write.text());

    return { allowed: true, retryAfterMs: 0 };
  }

  return { allowed: false, retryAfterMs: 3000 };
}

const validPresenceId = id => typeof id === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

// Löscht abgelaufene Präsenz-Einträge sicher.
async function deleteExpiredPresence(env, id, now) {
  const headers = new Headers({
    Authorization: 'Bearer ' + await accessToken(env),
    'X-Firebase-ETag': 'true'
  });

  const url = dbUrl(env, 'activeCounter/' + id);
  const current = await fetch(url, { headers });

  if (!current.ok) throw new Error('Firebase ' + current.status + ': ' + await current.text());

  const value = await current.json();
  if (!value || Number(value.expiresAt) > now) return;

  const etag = current.headers.get('ETag');
  if (!etag) return;

  const remove = await fetch(url, {
    method: 'DELETE',
    headers: new Headers({
      Authorization: headers.get('Authorization'),
      'If-Match': etag
    })
  });

  if (remove.status !== 412 && !remove.ok)
    throw new Error('Firebase ' + remove.status + ': ' + await remove.text());
}

async function onlineCount(env, now) {
  const expired = await db(env, 'activeCounter', {},
    '?orderBy=%22expiresAt%22&endAt=' + now + '&limitToFirst=200');

  const staleIds = Object.keys(expired || {}).filter(validPresenceId);
  await Promise.all(staleIds.map(id => deleteExpiredPresence(env, id, now)));

  const active = await db(env, 'activeCounter', {},
    '?orderBy=%22expiresAt%22&startAt=' + now);

  return Object.keys(active || {}).filter(validPresenceId).length;
}

async function readColorSettings(env, id) {
  const specific = id ? await db(env, SETTINGS_PATH + '/' + id) : null;
  if (specific) return cleanSettings(specific);

  const fallback = await db(env, SETTINGS_PATH + '/default');
  return cleanSettings(fallback || {});
}

function adminAuthorized(request, env) {
  const configured = env.ADMIN_PASSWORD;
  const supplied = request.headers.get('X-Admin-Password') || '';
  return !!configured && safeEqual(supplied, configured);
}

async function adminAccessAuthorized(request, env) {
  if (adminAuthorized(request, env)) return true;
  return adminTokenAuthorized(request, env);
}

const TOP_STREAMERS_PATH = 'topStreamers';
const TOP_STREAMER_SETTINGS_PATH = 'topStreamerSettings';
const validStreamerId = id => typeof id === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

function normalizeTikTokUsername(value) {
  if (typeof value !== 'string') return '';
  const input = value.trim();
  if (!input || input.length > 2048) return '';

  let username = input;
  if (/^https?:\/\//i.test(input)) {
    try {
      const profile = new URL(input);
      if (!['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(profile.hostname.toLowerCase())) return '';
      const match = /^\/@([A-Za-z0-9._]{2,24})(?:\/|$)/.exec(profile.pathname);
      if (!match) return '';
      username = match[1];
    } catch (_) {
      return '';
    }
  } else {
    username = input.replace(/^@/, '');
  }
  return /^[A-Za-z0-9._]{2,24}$/.test(username) ? username : '';
}

function validImageDataUrl(value) {
  return typeof value === 'string' &&
    value.length <= 350000 &&
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

function validImageUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !!url.hostname;
  } catch (_) {
    return false;
  }
}

function cleanStreamerPosition(value) {
  return ['left', 'right', 'both'].includes(value) ? value : null;
}

function cleanStreamer(id, value) {
  if (!validStreamerId(id) || !value || typeof value !== 'object') return null;
  const name = typeof value.name === 'string' ? value.name.trim().slice(0, 40) : '';
  const username = normalizeTikTokUsername(value.username);
  const imageDataUrl = validImageDataUrl(value.imageDataUrl) ? value.imageDataUrl : '';
  const imageUrl = validImageUrl(value.imageUrl) ? value.imageUrl : '';
  if (!name || !username || (!imageDataUrl && !imageUrl)) return null;
  return {
    id,
    name,
    username,
    position: cleanStreamerPosition(value.position),
    imageUrl: imageDataUrl ? '' : imageUrl,
    imageDataUrl,
    tiktokUrl: 'https://www.tiktok.com/@' + encodeURIComponent(username) + '/live',
    createdAt: Number(value.createdAt) || 0,
    updatedAt: Number(value.updatedAt) || 0
  };
}

async function checkTikTokLive(username) {
  const endpoint = 'https://api.offline-dice.de/tiktok-live?username=' + encodeURIComponent(username);
  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cf: { cacheTtl: 20, cacheEverything: true }
    });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data?.live === 'boolean' ? data.live : null;
  } catch (_) {
    return null;
  }
}

// Fester Verify Code pro IP-Adresse. Die IP selbst wird nicht gespeichert.
async function codeForIp(request, env) {
  let ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';

  if (ip.includes(':')) {
    const [head, tail] = ip.split('::');
    const a = head ? head.split(':') : [];
    const b = tail ? tail.split(':') : [];
    const full = tail === undefined
      ? a
      : [...a, ...Array(8 - a.length - b.length).fill('0'), ...b];

    ip = full.slice(0, 4).map(x => parseInt(x, 16).toString(16)).join(':');
  }

  const secret = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT).private_key;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);

  const hash = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip)));

  return Array.from(hash.slice(0, 10), x => ABC[x % ABC.length]).join('');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowedOrigin = 'https://legitdice.com';
    const url = new URL(request.url);
    const isAdminPath = url.pathname === '/admin' || url.pathname.startsWith('/admin/');
    const isAdminRequestOriginAllowed = isAdminPath && (!origin || origin === url.origin);
    const originAllowed = origin === allowedOrigin || isAdminRequestOriginAllowed;

    const headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      Vary: 'Origin'
    };

    if (origin === allowedOrigin || isAdminRequestOriginAllowed) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type, X-Admin-Password, Authorization';
    }

    const reply = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers });

    if (request.method === 'OPTIONS') {
      if (!originAllowed) return reply({ error: 'Origin nicht erlaubt' }, 403);
      return new Response(null, { status: 204, headers });
    }

    if (!originAllowed)
      return reply({ error: 'Origin nicht erlaubt' }, 403);

    try {
      if (url.pathname === '/admin' && request.method === 'GET') {
        return new Response(adminPage(), {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff'
          }
        });
      }

      if (url.pathname === '/admin/login' && request.method === 'POST') {
        if (!env.ADMIN_PASSWORD)
          return reply({ error: 'ADMIN_PASSWORD ist nicht konfiguriert.' }, 503);

        const body = await request.json().catch(() => null);
        if (!body || typeof body.password !== 'string')
          return reply({ error: 'Ungültige Anfrage.' }, 400);
        if (!safeEqual(body.password, env.ADMIN_PASSWORD))
          return reply({ error: 'Passwort falsch.' }, 401);

        return reply({ token: await createAdminToken(env) });
      }

      if (url.pathname === '/admin/bans' && request.method === 'GET') {
        if (!await adminTokenAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);

        const stored = await db(env, BANS_PATH) || {};
        const bans = Object.entries(stored)
          .filter(([code]) => validVerifyCode(code))
          .map(([code, value]) => ({ code, createdAt: Number(value?.createdAt) || null }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        return reply({ bans });
      }

      if (url.pathname === '/admin/ban' && request.method === 'POST') {
        if (!await adminTokenAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);

        const body = await request.json().catch(() => null);
        const code = typeof body?.code === 'string' ? body.code.trim() : '';
        if (!validVerifyCode(code))
          return reply({ error: 'Ungültiger Verify Code.' }, 400);

        await db(env, BANS_PATH + '/' + code, {
          method: 'PUT',
          body: JSON.stringify({ createdAt: Date.now() })
        });
        return reply({ ok: true, code });
      }

      if (url.pathname === '/admin/unban' && request.method === 'POST') {
        if (!await adminTokenAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);

        const body = await request.json().catch(() => null);
        const code = typeof body?.code === 'string' ? body.code.trim() : '';
        if (!validVerifyCode(code))
          return reply({ error: 'Ungültiger Verify Code.' }, 400);

        await db(env, BANS_PATH + '/' + code, { method: 'DELETE' });
        return reply({ ok: true, code });
      }

      if (url.pathname === '/admin/settings' && ['GET', 'POST'].includes(request.method)) {
        if (!await adminAccessAuthorized(request, env))
          return reply({ error: 'Admin-Passwort falsch oder ADMIN_PASSWORD nicht konfiguriert.' }, 401);

        const code = url.searchParams.get('code') || 'default';

        if (code !== 'default' && !validVerifyCode(code))
          return reply({ error: 'Ungültiger Verify Code.' }, 400);

        const path = SETTINGS_PATH + '/' + code;

        if (request.method === 'GET') {
          return reply({ code, settings: cleanSettings(await db(env, path) || {}) });
        }

        const body = await request.json().catch(() => null);
        if (!body || !Array.isArray(body.enabled))
          return reply({ error: 'Ungültige Einstellungen.' }, 400);

        const settings = cleanSettings(body);

        await db(env, path, {
          method: 'PUT',
          body: JSON.stringify({ ...settings, updatedAt: Date.now() })
        });

        return reply({ ok: true, code, settings });
      }

      if (url.pathname === '/admin/top-streamers' && request.method === 'GET') {
        if (!await adminAccessAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);
        const stored = await db(env, TOP_STREAMERS_PATH) || {};
        const streamers = Object.entries(stored)
          .map(([id, value]) => cleanStreamer(id, value))
          .filter(Boolean)
          .sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name));
        return reply({ streamers });
      }

      if (url.pathname === '/admin/top-streamer-settings' && request.method === 'GET') {
        if (!await adminAccessAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);
        const stored = await db(env, TOP_STREAMER_SETTINGS_PATH) || {};
        const position = ['left', 'right', 'both'].includes(stored.position) ? stored.position : 'left';
        return reply({ position });
      }

      if (url.pathname === '/admin/top-streamer-settings' && request.method === 'POST') {
        if (!await adminAccessAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);
        const body = await request.json().catch(() => null);
        if (!body || !['left', 'right', 'both'].includes(body.position))
          return reply({ error: 'Position muss links, rechts oder beidseitig sein.' }, 400);
        const settings = { position: body.position, updatedAt: Date.now() };
        await db(env, TOP_STREAMER_SETTINGS_PATH, {
          method: 'PUT',
          body: JSON.stringify(settings)
        });
        return reply({ ok: true, position: settings.position });
      }

      if (url.pathname === '/admin/top-streamer' && request.method === 'POST') {
        if (!await adminAccessAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);

        const body = await request.json().catch(() => null);
        const name = typeof body?.name === 'string' ? body.name.trim() : '';
        const username = normalizeTikTokUsername(body?.tiktok);
        if (!name || name.length > 40)
          return reply({ error: 'Der Name muss 1 bis 40 Zeichen lang sein.' }, 400);
        if (!username)
          return reply({ error: 'Bitte einen gültigen TikTok-Link oder @Namen eintragen.' }, 400);

        const id = body?.id == null || body.id === '' ? crypto.randomUUID() : body.id;
        if (!validStreamerId(id)) return reply({ error: 'Ungültige Streamer-ID.' }, 400);
        const existing = body?.id ? await db(env, TOP_STREAMERS_PATH + '/' + id) : null;
        if (body?.position != null && !cleanStreamerPosition(body.position))
          return reply({ error: 'Position muss links, rechts oder beidseitig sein.' }, 400);
        let position = cleanStreamerPosition(body?.position) || cleanStreamerPosition(existing?.position);
        if (!position) {
          const settings = await db(env, TOP_STREAMER_SETTINGS_PATH) || {};
          position = cleanStreamerPosition(settings.position) || 'left';
        }
        const imageDataUrl = typeof body?.imageDataUrl === 'string' ? body.imageDataUrl : '';
        const imageUrl = typeof body?.imageUrl === 'string' ? body.imageUrl.trim() : '';

        let storedImageDataUrl = '';
        let storedImageUrl = '';
        if (imageDataUrl) {
          if (!validImageDataUrl(imageDataUrl))
            return reply({ error: 'Das Profilbild muss JPG, PNG oder WebP sein und darf höchstens 350 KB enthalten.' }, 400);
          storedImageDataUrl = imageDataUrl;
        } else if (imageUrl) {
          if (!validImageUrl(imageUrl))
            return reply({ error: 'Die Profilbild-URL muss eine gültige HTTPS-Adresse sein.' }, 400);
          storedImageUrl = imageUrl;
        } else if (existing) {
          storedImageDataUrl = validImageDataUrl(existing.imageDataUrl) ? existing.imageDataUrl : '';
          storedImageUrl = !storedImageDataUrl && validImageUrl(existing.imageUrl) ? existing.imageUrl : '';
        }
        if (!storedImageDataUrl && !storedImageUrl)
          return reply({ error: 'Bitte ein Profilbild hochladen oder eine HTTPS-Bildadresse eintragen.' }, 400);

        const now = Date.now();
        const record = {
          id,
          name,
          username,
          position,
          imageUrl: storedImageUrl,
          imageDataUrl: storedImageDataUrl,
          createdAt: Number(existing?.createdAt) || now,
          updatedAt: now
        };
        await db(env, TOP_STREAMERS_PATH + '/' + id, {
          method: 'PUT',
          body: JSON.stringify(record)
        });
        return reply({ ok: true, streamer: cleanStreamer(id, record) });
      }

      if (url.pathname === '/admin/top-streamer' && request.method === 'DELETE') {
        if (!await adminAccessAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);
        const body = await request.json().catch(() => null);
        if (!validStreamerId(body?.id)) return reply({ error: 'Ungültige Streamer-ID.' }, 400);
        await db(env, TOP_STREAMERS_PATH + '/' + body.id, { method: 'DELETE' });
        return reply({ ok: true });
      }

      if (url.pathname === '/top-streamers' && request.method === 'GET') {
        const stored = await db(env, TOP_STREAMERS_PATH) || {};
        const storedSettings = await db(env, TOP_STREAMER_SETTINGS_PATH) || {};
        const position = ['left', 'right', 'both'].includes(storedSettings.position)
          ? storedSettings.position
          : 'left';
        const streamers = Object.entries(stored)
          .map(([id, value]) => cleanStreamer(id, value))
          .filter(Boolean)
          .sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name));
        const liveStates = await Promise.all(streamers.map(streamer => checkTikTokLive(streamer.username)));
        return reply({
          position,
          streamers: streamers.map((streamer, index) => {
            const live = liveStates[index] === true;
            return {
              ...streamer,
              position: cleanStreamerPosition(streamer.position) || position,
              live,
              tiktokUrl: live
                ? streamer.tiktokUrl
                : 'https://www.tiktok.com/@' + encodeURIComponent(streamer.username)
            };
          })
        });
      }

      // VIP-Room: der Code wird aus der IP berechnet, gilt also für die ganze IP.
      if (url.pathname === '/vip' && request.method === 'GET') {
        const vip = await db(env, VIP_PATH + '/' + await codeForIp(request, env));
        return reply(vip ? { name: vip.name, image: vip.image } : {});
      }

      if (url.pathname === '/admin/vip') {
        if (!await adminTokenAuthorized(request, env))
          return reply({ error: 'Admin-Anmeldung abgelaufen oder ungültig.' }, 401);

        if (request.method === 'GET')
          return reply({ vips: await db(env, VIP_PATH) || {} });

        const body = await request.json().catch(() => null);
        const code = typeof body?.code === 'string' ? body.code.trim() : '';
        if (!validVerifyCode(code))
          return reply({ error: 'Ungültiger Verify Code.' }, 400);

        if (request.method === 'DELETE') {
          await db(env, VIP_PATH + '/' + code, { method: 'DELETE' });
          return reply({ ok: true });
        }

        const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : '';
        if (!name || !validImageDataUrl(body.image))
          return reply({ error: 'Name und Bild werden benötigt.' }, 400);
        await db(env, VIP_PATH + '/' + code, {
          method: 'PUT',
          body: JSON.stringify({ name, image: body.image })
        });
        return reply({ ok: true });
      }

      if (url.pathname === '/geo')
        return reply({ country: request.cf?.country || '' });

      if (url.pathname === '/presence' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));

        if (!validPresenceId(body.id))
          return reply({ error: 'Ungültige Sitzungs-ID' }, 400);

        const now = Date.now();

        await db(env, 'activeCounter/' + body.id, {
          method: 'PUT',
          body: JSON.stringify({ expiresAt: now + PRESENCE_TTL_MS })
        });

        return reply({ online: await onlineCount(env, now) });
      }

      if (url.pathname === '/presence/leave' && request.method === 'POST') {
        const id = url.searchParams.get('id');

        if (!validPresenceId(id))
          return reply({ error: 'Ungültige Sitzungs-ID' }, 400);

        await db(env, 'activeCounter/' + id, { method: 'DELETE' });
        return reply({ ok: true });
      }

      if (url.pathname === '/roll' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));

        if (!['color', 'coinflip', 'battle'].includes(body.mode))
          return reply({ error: 'Ungültige Anfrage' }, 400);

        const count = body.mode === 'coinflip'
          ? 1
          : Math.max(1, Math.min(6, Math.floor(Number(body.count)) || 1));

        const id = await codeForIp(request, env);

        if (await db(env, BANS_PATH + '/' + id))
          return reply({ error: 'Dieser Verify Code wurde gesperrt.', code: 'BANNED' }, 403);

        // Rate Limit: ein erfolgreicher Wurf alle 3 Sekunden pro Verify Code.
        const rate = await checkRollRateLimit(env, id);

        if (!rate.allowed) {
          return reply({
            error: 'Bitte warte 3 Sekunden zwischen zwei Würfen.',
            code: 'RATE_LIMITED',
            retryAfterMs: rate.retryAfterMs
          }, 429);
        }

        let results;

        if (body.mode === 'coinflip') {
          results = Array.from({ length: count }, () => COIN[randomIndex(COIN.length)]);
        } else {
          const settings = await readColorSettings(env, id);
          const items = settings.enabled;

          if (settings.guaranteed) {
            const guaranteedCount = Math.min(count, settings.guaranteedCount);
            const alternatives = items.filter(color => color !== settings.guaranteed);
            results = Array.from({ length: guaranteedCount }, () => settings.guaranteed);

            if (alternatives.length) {
              results.push(...Array.from({ length: count - guaranteedCount },
                () => alternatives[randomIndex(alternatives.length)]));
            } else {
              results = Array.from({ length: count }, () => settings.guaranteed);
            }

            for (let i = results.length - 1; i > 0; i--) {
              const j = randomIndex(i + 1);
              [results[i], results[j]] = [results[j], results[i]];
            }
          } else {
            results = Array.from({ length: count }, () => items[randomIndex(items.length)]);
          }
        }

        const roll = { t: Date.now(), mode: body.mode, results };

        // Erst speichern, dann ausliefern.
        const key = roll.t + '_' + randomIndex(1000000);

        await db(env, 'history/' + id + '/' + key, {
          method: 'PUT',
          body: JSON.stringify(roll)
        });

        return reply({ id, ...roll });
      }

      if (url.pathname === '/history' && request.method === 'GET') {
        const asked = url.searchParams.get('id');
        const id = asked ?? await codeForIp(request, env);

        if (!/^[A-Za-z0-9]{10}$/.test(id))
          return reply({ error: 'Ungültiger Verify Code' }, 400);

        const data = await db(env, 'history/' + id, {},
          '?orderBy=%22%24key%22&limitToLast=60');

        const rolls = Object.values(data || {}).filter(
          r => asked === null || r.t <= Date.now() - 10000
        );

        return reply({
          id,
          rolls: rolls.sort((a, b) => b.t - a.t).slice(0, 50)
        });
      }

      return reply({ error: 'Nicht gefunden' }, 404);

    } catch (error) {
      console.error(error);
      return reply({ error: 'Serverfehler' }, 500);
    }
  }
};
