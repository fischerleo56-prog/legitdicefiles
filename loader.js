// Legit Dice Ladebildschirm: bleibt, bis Seite, Bilder, Schriften, Töne, Serverdaten und Startwurf fertig sind.
(() => {
  const MAX_MS = 20000; // Notausgang, falls etwas nie antwortet
  const root = document.documentElement, t0 = performance.now();
  let theme = null;
  try { theme = localStorage.getItem('legitDiceLastTheme'); } catch (_) {}

  const css = document.createElement('style');
  css.textContent = `
  html.ld-lock,html.ld-lock body{overflow:hidden!important}
  #ld{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;padding:max(24px,6vh) 24px;box-sizing:border-box;color:#fff;font:400 18px 'Luckiest Guy',system-ui,sans-serif;letter-spacing:.06em;transition:opacity .55s ease,transform .55s ease}
  #ld:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 50% 38%,#2b2150,#0c0a1a 68%);transition:opacity .5s}
  #ld img{width:min(380px,78vw);max-height:34vh;object-fit:contain;animation:ld-float 2.6s ease-in-out infinite;filter:drop-shadow(0 10px 28px rgba(245,197,66,.35))}
  #ld .ld-box{width:min(420px,86vw);text-align:center}
  #ld .ld-bar{position:relative;height:22px;border-radius:99px;background:rgba(0,0,0,.55);box-shadow:inset 0 2px 6px #000,0 0 0 2px rgba(245,197,66,.55);margin-bottom:18px}
  #ld .ld-fill{position:absolute;inset:0;border-radius:99px;background:linear-gradient(90deg,#e53935,#fb8c00,#fdd835,#43a047,#1e88e5,#8e24aa);clip-path:inset(0 100% 0 0 round 99px);overflow:hidden}
  #ld .ld-fill:after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.65) 50%,transparent 65%);animation:ld-shine 1.4s linear infinite}
  #ld .ld-die{position:absolute;top:-7px;left:0;width:36px;height:36px;margin-left:-18px;border-radius:9px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.5),0 0 18px rgba(255,255,255,.45);display:grid;place-items:center}
  #ld .ld-die:after{content:"";width:11px;height:11px;border-radius:50%;background:#1b1533}
  #ld .ld-pct{font-size:34px;font-variant-numeric:tabular-nums;text-shadow:0 3px 0 rgba(0,0,0,.5)}
  #ld.ld-roll{justify-content:space-between}
  #ld.ld-roll:before{opacity:0}
  #ld.ld-roll img{width:min(250px,55vw);max-height:18vh}
  #ld.ld-done{opacity:0;transform:scale(1.06);pointer-events:none}
  @keyframes ld-float{50%{transform:translateY(-10px) scale(1.025)}}
  @keyframes ld-shine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
  @media (prefers-reduced-motion:reduce){#ld img,#ld .ld-fill:after{animation:none}#ld.ld-done{transform:none}}`;

  const el = document.createElement('div');
  el.id = 'ld';
  el.setAttribute('role', 'progressbar');
  el.setAttribute('aria-label', 'Loading');
  el.innerHTML = '<img alt="Legit Dice"><div class="ld-box"><div class="ld-bar"><div class="ld-fill"></div><div class="ld-die"></div></div><div class="ld-pct">0%</div></div>';
  const logo = el.querySelector('img');
  logo.onerror = () => { logo.onerror = null; logo.src = '/logo.png'; };
  logo.src = theme && theme !== 'default' ? '/logo-' + theme + '.png' : '/logo.png';
  const fill = el.querySelector('.ld-fill'), die = el.querySelector('.ld-die'), pct = el.querySelector('.ld-pct');
  root.classList.add('ld-lock');
  root.append(css, el); // außerhalb von <body>, damit der Würfel-Fokusmodus ihn nicht ausblendet

  // Jede Datei und Anfrage zählt als ein Schritt
  let total = 0, done = 0;
  const track = promise => {
    total++;
    const end = () => { done++; };
    promise.then(end, end);
  };
  const realFetch = window.fetch.bind(window);
  let finished = false;
  window.fetch = (...args) => {
    const p = realFetch(...args);
    if (!finished) track(p);
    return p;
  };

  const seen = new Set();
  const image = url => {
    if (seen.has(url)) return;
    seen.add(url);
    track(new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = url; }));
  };
  // Alle Bilder und CSS-Hintergründe, auch nachträglich eingefügte
  const scan = () => {
    for (const img of document.images) if (img.loading !== 'lazy' && img.getAttribute('src')) image(img.src);
    if (!document.body) return;
    for (const node of [document.body, ...document.body.getElementsByTagName('*')]) {
      const bg = getComputedStyle(node).backgroundImage;
      for (const m of bg.matchAll(/url\("((?:https?|file):[^"]+)"\)/g)) image(m[1]);
    }
  };

  let loaded = false;
  track(new Promise(ok => window.addEventListener('load', () => { loaded = true; ok(); })));
  document.addEventListener('DOMContentLoaded', () => {
    if (document.fonts) track(document.fonts.ready);
    // Würfel-Töne nur auf der Spielseite
    if (document.getElementById('rollButton')) ['/tick-sound.wav', '/wheel-win.wav'].forEach(u => window.fetch(u).then(r => r.blob()).catch(() => {}));
    scan();
  });

  // Sprachen mit Google Übersetzer: kurz auf die Übersetzung warten
  const translating = () => window.LEGIT_LANG && !['de', 'en', 'fr', 'es', 'tr'].includes(window.LEGIT_LANG)
    && !/translated-(ltr|rtl)/.test(root.className) && performance.now() - t0 < 8000;

  let shown = 0, quietSince = 0, lastScan = 0, last = t0;
  const frame = now => {
    const dt = Math.min(now - last, 100); last = now;
    if (loaded && now - lastScan > 150) { scan(); lastScan = now; }
    const rolling = !!document.body && document.body.classList.contains('dice-roll-active');
    el.classList.toggle('ld-roll', rolling);
    const busy = !loaded || done < total || rolling || translating();
    if (busy) quietSince = 0; else quietSince = quietSince || now;
    // erst fertig, wenn kurz nichts Neues mehr dazukommt
    const ready = (quietSince && now - quietSince > 600 && now - t0 > 900) || now - t0 > MAX_MS;
    const real = total ? done / total : 0;
    const creep = Math.min(.3, (now - t0) / 20000);
    const goal = ready ? 1 : Math.min(rolling ? .92 : .97, real * .85 + creep);
    shown = Math.max(shown, shown + (goal - shown) * Math.min(1, dt / (ready ? 90 : 250)));
    if (ready && shown > .995) shown = 1;
    const p = shown * 100;
    fill.style.clipPath = `inset(0 ${100 - p}% 0 0 round 99px)`;
    die.style.left = p + '%';
    die.style.transform = `rotate(${p * 10.8}deg)`;
    pct.textContent = Math.floor(p) + '%';
    el.setAttribute('aria-valuenow', Math.floor(p));
    if (shown < 1) return requestAnimationFrame(frame);
    finished = true;
    setTimeout(() => {
      el.classList.add('ld-done');
      root.classList.remove('ld-lock');
      setTimeout(() => { el.remove(); css.remove(); }, 600);
    }, 250);
  };
  requestAnimationFrame(frame);
})();
