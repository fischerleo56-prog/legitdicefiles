// Legit Dice Ladebildschirm: bleibt, bis Seite, Bilder, Schriften, Töne, Serverdaten und Startwurf fertig sind.
(() => {
  const MAX_MS = 20000; // Notausgang, falls etwas nie antwortet
  const root = document.documentElement, t0 = performance.now();
  let theme = null;
  try { theme = localStorage.getItem('legitDiceLastTheme'); } catch (_) {}

  const css = document.createElement('style');
  css.textContent = `
  html.ld-lock,html.ld-lock body{overflow:hidden!important}
  html.ld-lock body{opacity:0!important}
  #ld{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse 70% 50% at 50% 42%,#221b38,#0c0a14 75%);transition:opacity .45s ease}
  #ld img{width:min(320px,72vw);max-height:30vh;object-fit:contain;margin-bottom:44px;animation:ld-breathe 2.4s ease-in-out infinite}
  #ld .ld-bar{width:min(320px,72vw);height:8px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden}
  #ld .ld-fill{width:100%;height:100%;border-radius:9px;background:linear-gradient(90deg,#b97d10,#f5c542 65%,#ffe9a3);transform:translateX(-100%)}
  #ld .ld-pct{margin-top:18px;color:#f5c542;font:400 26px/1 'Luckiest Guy',system-ui,sans-serif;letter-spacing:.04em;font-variant-numeric:tabular-nums}
  #ld.ld-done{opacity:0;pointer-events:none}
  @keyframes ld-breathe{50%{transform:scale(1.03)}}
  @media (prefers-reduced-motion:reduce){#ld img{animation:none}}`;

  const el = document.createElement('div');
  el.id = 'ld';
  el.setAttribute('role', 'progressbar');
  el.setAttribute('aria-label', 'Loading');
  el.innerHTML = '<img alt="Legit Dice"><div class="ld-bar"><div class="ld-fill"></div></div><div class="ld-pct">0%</div>';
  const logo = el.querySelector('img');
  logo.onerror = () => { logo.onerror = null; logo.src = '/logo.png'; };
  logo.src = theme && theme !== 'default' ? '/logo-' + theme + '.png' : '/logo.png';
  const fill = el.querySelector('.ld-fill'), pct = el.querySelector('.ld-pct');
  root.classList.add('ld-lock');
  root.append(css, el); // außerhalb von <body>; dessen Inhalt bleibt bis zum Ende unsichtbar (auch die Würfel)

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
    fill.style.transform = `translateX(${p - 100}%)`;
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
