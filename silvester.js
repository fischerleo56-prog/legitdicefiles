/* Legit Dice – Silvester-Countdown. Test: /silvester-test */
(() => {
  'use strict';
  const TEST = !!window.SILVESTER_TEST;
  // Dauer der Zahlen 10 → 1 in ms: wird immer langsamer, zusammen genau 20 s
  const STEPS = [1200,1300,1400,1600,1800,2000,2200,2500,2800,3200];
  const FINALE = STEPS.reduce((a, b) => a + b);
  const COLORS = ['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'];
  const de = window.LEGIT_LANG === 'de';
  let target, box, shown, falls = [];

  function start() {
    target = TEST ? Date.now() + 10000 + FINALE : new Date(2027, 0, 1).getTime();
    const left = target - Date.now();
    if (left <= 0 || left > 864e5) return; // nur an Silvester
    const css = document.createElement('style');
    css.textContent = `
    #sv{position:fixed;top:8px;right:8px;z-index:2147483000;font-family:'Luckiest Guy',system-ui,sans-serif;color:#fff;text-align:center}
    #sv .t{padding:8px 16px 5px;border-radius:99px;background:rgba(10,10,20,.85);border:2px solid #f5c542;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}
    #sv.big{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(8,6,18,.82)}
    #sv .die{width:min(62vw,320px);aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:18%;border:10px solid #fff;font-size:min(34vw,180px);text-shadow:0 6px 0 rgba(0,0,0,.35);box-shadow:0 0 80px currentColor}
    #sv canvas{position:absolute;inset:0;width:100%;height:100%}
    #sv.party{background:rgba(8,6,18,.7);cursor:pointer}
    #sv h2{position:relative;margin:0;font-weight:400;text-shadow:0 6px 0 rgba(0,0,0,.5);animation:sv-pop 1.2s cubic-bezier(.2,1.8,.4,1) both}
    #sv .y{font-size:min(34vw,220px);line-height:1;color:#f5c542}
    #sv .g{font-size:min(9vw,56px);padding:0 16px}
    @keyframes sv-pop{from{transform:scale(0) rotate(-12deg)}}`;
    box = document.createElement('div');
    box.id = 'sv';
    // außerhalb von <body>, damit der Fokus-Modus der Würfel ihn nicht ausblendet
    document.documentElement.append(css, box);
    tick();
  }

  function tick() {
    const left = target - Date.now();
    if (left <= -60000) return box.remove(); // Tab hat geschlafen
    if (left <= 0) return party();
    if (left > FINALE) {
      const s = Math.ceil((left - FINALE > 0 ? left : 0) / 1000);
      const p = n => String(n).padStart(2, '0');
      box.innerHTML = `<div class="t">🎆 ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}</div>`;
    } else {
      let rest = left, i = STEPS.length - 1;
      while (rest > STEPS[i]) rest -= STEPS[i--];
      const n = 10 - i;
      if (n !== shown) {
        shown = n;
        box.className = 'big';
        const c = COLORS[n % 6];
        box.innerHTML = `<div class="die" style="background:${c};color:${c}"><span style="color:#fff">${n}</span></div>`;
        box.firstChild.animate(
          [{transform:'scale(.3) rotate(-90deg)',opacity:0},{transform:'scale(1.08) rotate(4deg)',opacity:1,offset:.35},{transform:'scale(.92)',opacity:1}],
          {duration:STEPS[i], easing:'ease-out', fill:'forwards'});
      }
    }
    setTimeout(tick, Math.min(100, left));
  }

  function collapse() {
    const sel = '.top-logo,.title,.dropdown-container select,.dice-result>*,.coin-stage,.spielid-box,#rollButton,#rollCounter,.color-container,.wrapper,.side-box,.last20-rolls,.info-box,.legit-dice-footer,#od-social-links';
    document.querySelectorAll(sel).forEach((el, i) => {
      const x = (Math.random() - .5) * 500, r = (Math.random() - .5) * 220;
      falls.push(el.animate(
        [{transform:'none'},
         {transform:`translate(${x * .05}px,-25px) rotate(${r * .08}deg)`, offset:.2},
         {transform:`translate(${x}px,${innerHeight * 1.6}px) rotate(${r}deg)`}],
        {duration:2200, delay:(i % 8) * 130, easing:'cubic-bezier(.5,0,.9,.6)', fill:'forwards'}));
    });
  }

  function party() {
    collapse();
    box.className = 'big party';
    box.style.background = 'transparent';
    box.innerHTML = '';
    let over = false, frame, timer;
    const end = () => { // Seite setzt sich wieder zusammen
      if (over) return;
      over = true;
      clearTimeout(timer); cancelAnimationFrame(frame); box.remove();
      falls.forEach(a => { a.effect.updateTiming({delay:0, duration:900}); a.reverse(); a.onfinish = () => a.cancel(); });
    };
    setTimeout(() => {
      if (over) return;
      box.style.background = '';
      box.innerHTML = `<canvas></canvas><h2 class="y">2027</h2><h2 class="g">${de ? 'Frohes neues Jahr!' : 'Happy New Year!'}</h2>`;
      const cv = box.querySelector('canvas'), g = cv.getContext('2d');
      const w = cv.width = innerWidth, h = cv.height = innerHeight;
      let bits = [], n = 0;
      const draw = () => {
        if (n++ % 22 === 0) {
          const x = w * (.1 + Math.random() * .8), y = h * (.1 + Math.random() * .5), c = COLORS[Math.random() * 6 | 0];
          for (let k = 0; k < 70; k++) {
            const a = Math.random() * 7, v = 2 + Math.random() * 5;
            bits.push({x, y, c, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:80});
          }
        }
        g.clearRect(0, 0, w, h);
        bits = bits.filter(b => b.life-- > 0);
        for (const b of bits) {
          b.x += b.vx; b.y += b.vy; b.vx *= .97; b.vy = b.vy * .97 + .08;
          g.globalAlpha = b.life / 80; g.fillStyle = b.c;
          g.fillRect(b.x, b.y, 7, 7); // kleine Würfel
        }
        frame = requestAnimationFrame(draw);
      };
      draw();
      box.onclick = end;
      timer = setTimeout(end, 15000);
    }, 3200);
  }

  // erst starten, wenn der Ladebildschirm weg ist
  const wait = () => document.documentElement.classList.contains('ld-lock') ? setTimeout(wait, 100) : start();
  wait();
})();
