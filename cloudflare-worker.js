// Legit Dice Worker: würfelt, speichert in Firebase Realtime Database, liefert Spiel-ID und Online-Zahl.
// Cloudflare-Einstellungen: FIREBASE_SERVICE_ACCOUNT (Secret), FIREBASE_DB_URL, ADMIN_PASSWORD.
// API-Aufrufe werden nur vom Origin https://legitdice.com akzeptiert.
const COLORS = ['red', 'orange', 'gold', 'green', 'blue', 'purple'];
const COIN = ['heads', 'tails'];
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const PRESENCE_TTL_MS = 90_000;
const ADMIN_TOKEN_TTL_MS = 30 * 60_000;
const SETTINGS_PATH = 'colorSettings';
const TOP_STREAMERS_PATH = 'topStreamers';
let cachedToken = null;

function cleanSettings(input) {
  const enabled = Array.isArray(input?.enabled)
    ? [...new Set(input.enabled.filter(color => COLORS.includes(color)))]
    : COLORS.slice();
  let guaranteed = input?.guaranteed;
  if (!COLORS.includes(guaranteed) || !enabled.includes(guaranteed)) guaranteed = null;
  if (!enabled.length) return { enabled: COLORS.slice(), guaranteed: null };
  return { enabled, guaranteed: guaranteed || null };
}

function randomIndex(max) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max; // keine Verzerrung
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}

const b64url = (data) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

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

// Serverseitige 3-Sekunden-Sperre pro Verify Code.
// Firebase ETags sorgen dafür, dass parallele Würfe nicht beide durchkommen.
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

// Löscht ein abgelaufenes Lease nur, wenn Firebase es seit dem Lesen nicht geändert hat.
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
    headers: new Headers({ Authorization: headers.get('Authorization'), 'If-Match': etag })
  });
  // 412 bedeutet, dass ein paralleler Heartbeat den Eintrag inzwischen erneuert hat.
  if (remove.status !== 412 && !remove.ok) throw new Error('Firebase ' + remove.status + ': ' + await remove.text());
}

async function onlineCount(env, now) {
  const expired = await db(env, 'activeCounter', {}, '?orderBy=%22expiresAt%22&endAt=' + now + '&limitToFirst=200');
  const staleIds = Object.keys(expired || {}).filter(validPresenceId);
  await Promise.all(staleIds.map(id => deleteExpiredPresence(env, id, now)));
  const active = await db(env, 'activeCounter', {}, '?orderBy=%22expiresAt%22&startAt=' + now);
  return Object.keys(active || {}).filter(validPresenceId).length;
}

async function readColorSettings(env, id) {
  const specific = id ? await db(env, SETTINGS_PATH + '/' + id) : null;
  if (specific) return cleanSettings(specific);
  const fallback = await db(env, SETTINGS_PATH + '/default');
  return cleanSettings(fallback || {});
}

function fromB64url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4);
  return Uint8Array.from(atob(base64), c => c.charCodeAt(0));
}

function sameSecret(a, b) {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  let difference = left.length ^ right.length;
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    difference |= (left[i] || 0) ^ (right[i] || 0);
  }
  return difference === 0;
}

async function adminKey(env, usages) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(env.ADMIN_PASSWORD),
    { name: 'HMAC', hash: 'SHA-256' }, false, usages);
}

async function createAdminToken(env) {
  const payload = b64url(JSON.stringify({ exp: Date.now() + ADMIN_TOKEN_TTL_MS }));
  const signature = await crypto.subtle.sign('HMAC', await adminKey(env, ['sign']), new TextEncoder().encode(payload));
  return payload + '.' + b64url(signature);
}

async function validAdminRequest(request, env) {
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 20) return false;
  const authorization = request.headers.get('Authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  try {
    const valid = await crypto.subtle.verify('HMAC', await adminKey(env, ['verify']),
      fromB64url(parts[1]), new TextEncoder().encode(parts[0]));
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
    return Number.isFinite(payload.exp) && payload.exp > Date.now();
  } catch (_) {
    return false;
  }
}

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
    imageUrl: imageDataUrl ? '' : imageUrl,
    imageDataUrl,
    tiktokUrl: 'https://www.tiktok.com/@' + encodeURIComponent(username) + '/live',
    createdAt: Number(value.createdAt) || 0,
    updatedAt: Number(value.updatedAt) || 0
  };
}

async function checkTikTokLive(username) {
  const url = 'https://api.offline-dice.de/tiktok-live?username=' + encodeURIComponent(username);
  try {
    const response = await fetch(url, {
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
  if (ip.includes(':')) { // IPv6: nur das Netz (/64), der Rest wechselt ständig
    const [head, tail] = ip.split('::');
    const a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
    const full = tail === undefined ? a : [...a, ...Array(8 - a.length - b.length).fill('0'), ...b];
    ip = full.slice(0, 4).map(x => parseInt(x, 16).toString(16)).join(':');
  }
  const secret = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT).private_key;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const hash = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip)));
  return Array.from(hash.slice(0, 10), x => ABC[x % ABC.length]).join('');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowedOrigin = 'https://legitdice.com';
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (origin === allowedOrigin) {
      headers['Access-Control-Allow-Origin'] = allowedOrigin;
      headers['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
    }
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
    if (origin !== allowedOrigin) return reply({ error: 'Origin nicht erlaubt' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    try {
      if (url.pathname === '/geo') return reply({ country: request.cf?.country || '' });
      if (url.pathname.startsWith('/admin/')) {
        if (origin !== allowedOrigin) return reply({ error: 'Origin nicht erlaubt' }, 403);
        if (url.pathname === '/admin/login' && request.method === 'POST') {
          if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 20) {
            return reply({ error: 'ADMIN_PASSWORD fehlt oder ist zu kurz (mindestens 20 Zeichen).' }, 503);
          }
          const body = await request.json().catch(() => ({}));
          if (typeof body.password !== 'string' || body.password.length > 256 || !sameSecret(body.password, env.ADMIN_PASSWORD)) {
            return reply({ error: 'Passwort falsch.' }, 401);
          }
          return reply({ token: await createAdminToken(env), expiresIn: ADMIN_TOKEN_TTL_MS });
        }
        if (!['GET', 'POST', 'DELETE'].includes(request.method)) return reply({ error: 'Methode nicht erlaubt' }, 405);
        if (!(await validAdminRequest(request, env))) return reply({ error: 'Admin-Anmeldung abgelaufen. Bitte erneut anmelden.' }, 401);
        if (url.pathname === '/admin/bans' && request.method === 'GET') {
          const bans = await db(env, 'bannedCodes');
          const entries = Object.entries(bans || {}).filter(([code]) => /^[A-Za-z0-9]{10}$/.test(code))
            .map(([code, value]) => ({ code, createdAt: Number(value?.createdAt) || null }))
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          return reply({ bans: entries });
        }
        if (url.pathname === '/admin/ban' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          if (typeof body.code !== 'string' || !/^[A-Za-z0-9]{10}$/.test(body.code)) {
            return reply({ error: 'Verify Code muss aus 10 Buchstaben oder Zahlen bestehen.' }, 400);
          }
          await db(env, 'bannedCodes/' + body.code, { method: 'PUT', body: JSON.stringify({ createdAt: Date.now() }) });
          return reply({ ok: true });
        }
        if (url.pathname === '/admin/unban' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          if (typeof body.code !== 'string' || !/^[A-Za-z0-9]{10}$/.test(body.code)) {
            return reply({ error: 'Verify Code muss aus 10 Buchstaben oder Zahlen bestehen.' }, 400);
          }
          await db(env, 'bannedCodes/' + body.code, { method: 'DELETE' });
          return reply({ ok: true });
        }
        if (url.pathname === '/admin/settings' && ['GET', 'POST'].includes(request.method)) {
          const code = url.searchParams.get('code') || 'default';
          if (code !== 'default' && !/^[A-Za-z0-9]{10}$/.test(code)) {
            return reply({ error: 'Verify Code muss genau 10 Buchstaben oder Zahlen enthalten.' }, 400);
          }
          const path = SETTINGS_PATH + '/' + code;
          if (request.method === 'GET') {
            return reply({ code, settings: cleanSettings(await db(env, path) || {}) });
          }
          const body = await request.json().catch(() => null);
          if (!body || !Array.isArray(body.enabled)) return reply({ error: 'Ungültige Einstellungen.' }, 400);
          const settings = cleanSettings(body);
          await db(env, path, {
            method: 'PUT',
            body: JSON.stringify({ ...settings, updatedAt: Date.now() })
          });
          return reply({ ok: true, code, settings });
        }
        if (url.pathname === '/admin/top-streamers' && request.method === 'GET') {
          const stored = await db(env, TOP_STREAMERS_PATH) || {};
          const streamers = Object.entries(stored)
            .map(([id, value]) => cleanStreamer(id, value))
            .filter(Boolean)
            .sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name));
          return reply({ streamers });
        }
        if (url.pathname === '/admin/top-streamer' && request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          const name = typeof body.name === 'string' ? body.name.trim() : '';
          const username = normalizeTikTokUsername(body.tiktok);
          if (!name || name.length > 40) return reply({ error: 'Der Name muss 1 bis 40 Zeichen lang sein.' }, 400);
          if (!username) return reply({ error: 'Bitte einen gültigen TikTok-Link oder @Namen eintragen.' }, 400);

          const id = body.id == null || body.id === '' ? crypto.randomUUID() : body.id;
          if (!validStreamerId(id)) return reply({ error: 'Ungültige Streamer-ID.' }, 400);
          const existing = body.id ? await db(env, TOP_STREAMERS_PATH + '/' + id) : null;
          const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : '';
          const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

          let storedImageDataUrl = '';
          let storedImageUrl = '';
          if (imageDataUrl) {
            if (!validImageDataUrl(imageDataUrl)) {
              return reply({ error: 'Das Profilbild muss JPG, PNG oder WebP sein und darf höchstens 350 KB enthalten.' }, 400);
            }
            storedImageDataUrl = imageDataUrl;
          } else if (imageUrl) {
            if (!validImageUrl(imageUrl)) return reply({ error: 'Die Profilbild-URL muss eine gültige HTTPS-Adresse sein.' }, 400);
            storedImageUrl = imageUrl;
          } else if (existing) {
            storedImageDataUrl = validImageDataUrl(existing.imageDataUrl) ? existing.imageDataUrl : '';
            storedImageUrl = !storedImageDataUrl && validImageUrl(existing.imageUrl) ? existing.imageUrl : '';
          }
          if (!storedImageDataUrl && !storedImageUrl) {
            return reply({ error: 'Bitte ein Profilbild hochladen oder eine HTTPS-Bildadresse eintragen.' }, 400);
          }

          const now = Date.now();
          const record = {
            id,
            name,
            username,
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
          const body = await request.json().catch(() => ({}));
          if (!validStreamerId(body.id)) return reply({ error: 'Ungültige Streamer-ID.' }, 400);
          await db(env, TOP_STREAMERS_PATH + '/' + body.id, { method: 'DELETE' });
          return reply({ ok: true });
        }
      }
      if (url.pathname === '/top-streamers' && request.method === 'GET') {
        const stored = await db(env, TOP_STREAMERS_PATH) || {};
        const streamers = Object.entries(stored)
          .map(([id, value]) => cleanStreamer(id, value))
          .filter(Boolean)
          .sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name));
        const liveStates = await Promise.all(streamers.map(streamer => checkTikTokLive(streamer.username)));
        return reply({
          streamers: streamers.map((streamer, index) => ({ ...streamer, live: liveStates[index] }))
        });
      }
      if (url.pathname === '/presence' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        if (!validPresenceId(body.id)) return reply({ error: 'Ungültige Sitzungs-ID' }, 400);
        const now = Date.now();
        await db(env, 'activeCounter/' + body.id, {
          method: 'PUT',
          body: JSON.stringify({ expiresAt: now + PRESENCE_TTL_MS })
        });
        const code = await codeForIp(request, env);
        const banned = !!(await db(env, 'bannedCodes/' + code));
        return reply({ online: await onlineCount(env, now), banned });
      }
      if (url.pathname === '/presence/leave' && request.method === 'POST') {
        const id = url.searchParams.get('id');
        if (!validPresenceId(id)) return reply({ error: 'Ungültige Sitzungs-ID' }, 400);
        await db(env, 'activeCounter/' + id, { method: 'DELETE' });
        return reply({ ok: true });
      }
      if (url.pathname === '/roll' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        if (!['color', 'coinflip', 'battle'].includes(body.mode)) return reply({ error: 'Ungültige Anfrage' }, 400);
        const count = body.mode === 'coinflip' ? 1 : Math.max(1, Math.min(6, Math.floor(Number(body.count)) || 1));
        const id = await codeForIp(request, env);
        if (await db(env, 'bannedCodes/' + id)) return reply({ error: 'Dieser Verify Code ist gesperrt.', code: 'banned' }, 403);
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
          results = Array.from({ length: count }, () => settings.enabled[randomIndex(settings.enabled.length)]);
          if (settings.guaranteed) results[randomIndex(count)] = settings.guaranteed;
        }
        const roll = { t: Date.now(), mode: body.mode, results };
        // Erst speichern, dann ausliefern: kein Ergebnis ohne Eintrag.
        const key = roll.t + '_' + randomIndex(1000000);
        await db(env, 'history/' + id + '/' + key, { method: 'PUT', body: JSON.stringify(roll) });
        return reply({ id, ...roll });
      }
      if (url.pathname === '/history' && request.method === 'GET') {
        // Ohne ?id= kommt der eigene Code (aus der IP-Adresse).
        const asked = url.searchParams.get('id');
        const id = asked ?? await codeForIp(request, env);
        if (!/^[A-Za-z0-9]{10}$/.test(id)) return reply({ error: 'Ungültiger Verify Code' }, 400);
        const data = await db(env, 'history/' + id, {}, '?orderBy=%22%24key%22&limitToLast=60');
        // Würfe erst nach 10 Sekunden listen, damit die Liste der Animation nicht vorgreift.
        const rolls = Object.values(data || {}).filter(r => asked === null || r.t <= Date.now() - 10000); // eigener Verlauf sofort
        return reply({ id, rolls: rolls.sort((a, b) => b.t - a.t).slice(0, 50) });
      }
      return reply({ error: 'Nicht gefunden' }, 404);
    } catch (error) {
      console.error(error);
      return reply({ error: 'Serverfehler' }, 500);
    }
  }
};
