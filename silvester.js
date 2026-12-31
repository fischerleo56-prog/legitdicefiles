/* Legit Dice – Silvester-Countdown. Test: /silvester-test */
(() => {
  'use strict';
  const TEST = !!window.SILVESTER_TEST;
  // Song: Drop bei 29,95 s = 0:00:00. Alles rechnet in Taktschlägen.
  const BEAT = 501.5, DROP = 29950, SHOW = 160 * BEAT, LOOP = 32 * BEAT; // Show 80 s, Drop-Teil wiederholt sich
  // Schläge je Zahl 10 → 1: wird langsamer, zusammen 40 Schläge (20 s)
  const STEPS = [2,2,2,4,4,4,4,4,6,8].map(n => n * BEAT);
  const FINALE = STEPS.reduce((a, b) => a + b);
  const COLORS = ['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'];
  const GREET = {"af": "Gelukkige Nuwejaar!", "am": "መልካም አዲስ ዓመት!", "ar": "سنة جديدة سعيدة!", "az": "Yeni iliniz mübarək!", "be": "З Новым годам!", "bg": "Честита Нова година!", "bn": "শুভ নববর্ষ!", "bs": "Sretna Nova godina!", "ca": "Feliç Any Nou!", "ceb": "Malipayong Bag-ong Tuig!", "co": "Bon capu d’annu!", "cs": "Šťastný nový rok!", "cy": "Blwyddyn Newydd Dda!", "da": "Godt nytår!", "de": "Frohes neues Jahr!", "el": "Καλή Χρονιά!", "en": "Happy New Year!", "eo": "Feliĉan novan jaron!", "es": "¡Feliz Año Nuevo!", "et": "Head uut aastat!", "eu": "Urte berri on!", "fa": "سال نو مبارک!", "fi": "Hyvää uutta vuotta!", "fr": "Bonne année !", "fy": "Lokkich Nijjier!", "ga": "Athbhliain faoi mhaise!", "gd": "Bliadhna mhath ùr!", "gl": "Feliz Aninovo!", "gu": "નવા વર્ષની શુભકામના!", "ha": "Barka da sabuwar shekara!", "haw": "Hauʻoli Makahiki Hou!", "he": "שנה טובה!", "hi": "नया साल मुबारक!", "hmn": "Nyob zoo xyoo tshiab!", "hr": "Sretna Nova godina!", "ht": "Bòn Ane!", "hu": "Boldog új évet!", "hy": "Շնորհավոր Նոր տարի!", "id": "Selamat Tahun Baru!", "ig": "Obi ụtọ n’afọ ọhụrụ!", "is": "Gleðilegt nýtt ár!", "it": "Buon anno!", "ja": "明けましておめでとう！", "jv": "Sugeng warsa enggal!", "ka": "გილოცავთ ახალ წელს!", "kk": "Жаңа жылыңызбен!", "km": "រីករាយឆ្នាំថ្មី!", "kn": "ಹೊಸ ವರ್ಷದ ಶುಭಾಶಯಗಳು!", "ko": "새해 복 많이 받으세요!", "ku": "Sersala we pîroz be!", "ky": "Жаңы жылыңыздар менен!", "la": "Felix sit annus novus!", "lb": "E gutt neit Joer!", "lo": "ສະບາຍດີປີໃໝ່!", "lt": "Laimingų Naujųjų metų!", "lv": "Laimīgu Jauno gadu!", "mg": "Arahaba tratry ny taona!", "mi": "Ngā mihi o te tau hou!", "mk": "Среќна Нова година!", "ml": "പുതുവത്സരാശംസകൾ!", "mn": "Шинэ жилийн мэнд хүргэе!", "mr": "नवीन वर्षाच्या शुभेच्छा!", "ms": "Selamat Tahun Baharu!", "mt": "Is-Sena t-Tajba!", "my": "ပျော်ရွှင်ဖွယ် နှစ်သစ်ဖြစ်ပါစေ!", "ne": "नयाँ वर्षको शुभकामना!", "nl": "Gelukkig nieuwjaar!", "no": "Godt nyttår!", "ny": "Chaka chatsopano chabwino!", "or": "ନୂତନ ବର୍ଷର ଶୁଭେଚ୍ଛା!", "pa": "ਨਵਾਂ ਸਾਲ ਮੁਬਾਰਕ!", "pl": "Szczęśliwego Nowego Roku!", "ps": "نوی کال مو مبارک شه!", "pt": "Feliz Ano Novo!", "ro": "La mulți ani!", "ru": "С Новым годом!", "rw": "Umwaka mushya muhire!", "sd": "نئون سال مبارڪ!", "si": "සුබ අලුත් අවුරුද්දක් වේවා!", "sk": "Šťastný nový rok!", "sl": "Srečno novo leto!", "sm": "Manuia le Tausaga Fou!", "sn": "Goredzva rakanaka!", "so": "Sanad wanaagsan!", "sq": "Gëzuar Vitin e Ri!", "sr": "Срећна Нова година!", "st": "Selemo se setjha se monate!", "su": "Wilujeng taun anyar!", "sv": "Gott nytt år!", "sw": "Heri ya Mwaka Mpya!", "ta": "புத்தாண்டு வாழ்த்துக்கள்!", "te": "నూతన సంవత్సర శుభాకాంక్షలు!", "tg": "Соли нав муборак!", "th": "สวัสดีปีใหม่!", "tk": "Täze ýyl gutly bolsun!", "tl": "Manigong Bagong Taon!", "tr": "Mutlu Yıllar!", "tt": "Яңа ел белән!", "ug": "يېڭى يىلىڭلارغا مۇبارەك بولسۇن!", "uk": "З Новим роком!", "ur": "نیا سال مبارک!", "uz": "Yangi yilingiz bilan!", "vi": "Chúc mừng năm mới!", "xh": "Nyaka omtsha omhle!", "yi": "אַ גוט ניַי יאָר!", "yo": "Ẹ kú ọdún tuntun!", "zh-CN": "新年快乐！", "zh-TW": "新年快樂！", "zu": "Unyaka omusha omuhle!"};
  const greet = GREET[window.LEGIT_LANG] || GREET.en;
  let target, box, shown, lastBeat, falls = [];

  /* ---------- Musik ---------- */
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac, gain, buf, src, soundBtn;
  function music() {
    if (!AC) return;
    try { navigator.audioSession.type = 'playback'; } catch (_) {}
    ac = new AC();
    gain = ac.createGain();
    gain.connect(ac.destination);
    fetch('/silvester.mp3').then(r => r.arrayBuffer())
      .then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no)))
      .then(b => { buf = b; }).catch(() => {});
    soundBtn = document.createElement('button');
    soundBtn.textContent = '🔊 ' + (window.LEGIT_LANG === 'de' ? 'Ton an' : 'Sound on');
    soundBtn.style.cssText = "position:fixed;left:50%;bottom:70px;transform:translateX(-50%);width:auto;margin:0;z-index:2147483001;padding:12px 22px;border-radius:99px;border:2px solid #f5c542;background:#0a0a14;color:#fff;font:18px 'Luckiest Guy',system-ui,sans-serif;cursor:pointer";
    document.documentElement.append(soundBtn);
    // Browser erlauben Ton erst nach einem Klick oder Tippen
    const unlock = () => {
      if (ac.state === 'running') return;
      ac.resume();
    };
    ['pointerdown', 'touchend', 'keydown'].forEach(e => addEventListener(e, unlock, true));
    ac.resume().catch(() => {});
  }

  // startet den Song so, dass der Drop genau auf 0 Uhr fällt (auch bei spätem Einstieg)
  function sync() {
    if (!ac) return;
    soundBtn.style.display = ac.state === 'running' ? 'none' : '';
    const pos = (Date.now() - target + DROP) / 1000 + (ac.outputLatency || 0);
    if (pos >= (DROP + SHOW) / 1000) { soundBtn.remove(); return; }
    if (src || !buf || ac.state !== 'running' || pos < (DROP - FINALE) / 1000 - 3) return;
    const t = ac.currentTime, zero = t - pos, end = zero + (DROP + SHOW) / 1000;
    const first = (DROP - FINALE) / 1000; // Musik erst ab 20 s vor 0 Uhr
    const from = Math.max(t, zero + first);
    const a = DROP / 1000, len = LOOP / 1000;
    const offset = Math.max(first, pos);
    src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true; src.loopStart = a; src.loopEnd = a + len;
    src.connect(gain);
    gain.gain.setValueAtTime(0, from); // einblenden
    gain.gain.linearRampToValueAtTime(1, Math.min(from + 1.5, end));
    if (end - 3 > from + 1.5) {      // ausblenden
      gain.gain.setValueAtTime(1, end - 3);
      gain.gain.linearRampToValueAtTime(0, end);
    }
    src.start(from, offset < a + len ? offset : a + (offset - a) % len);
    src.stop(end);
  }

  // Puls auf jedem Taktschlag, solange der Song läuft
  function pulse(left) {
    const beat = Math.floor(-left / BEAT);
    if (beat === lastBeat || left > FINALE || left <= 0) return;
    lastBeat = beat;
    const el = box.querySelector('.die span, .sv-t');
    if (el) el.animate([{transform:'scale(1.18)'}, {transform:'scale(1)'}], {duration:BEAT * .8, easing:'ease-out'});
  }

  function start() {
    target = TEST ? Date.now() + 10000 + FINALE : new Date(2027, 0, 1).getTime();
    const left = target - Date.now();
    if (left <= -SHOW || left > 864e5) return; // nur an Silvester
    const css = document.createElement('style');
    css.textContent = `
    #sv{position:fixed;top:8px;right:8px;z-index:2147483000;font-family:'Luckiest Guy',system-ui,sans-serif;color:#fff;text-align:center}
    #sv .sv-t{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;width:104px;padding:4px 8px 8px;border-radius:18px;border:3px solid transparent;background:linear-gradient(#141024,#0a0814) padding-box,conic-gradient(from var(--sv-a),#e53935,#fb8c00,#fdd835,#43a047,#1e88e5,#8e24aa,#e53935) border-box;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 18px rgba(245,197,66,.45);animation:sv-spin 3s linear infinite;box-sizing:content-box}
    @property --sv-a{syntax:'<angle>';initial-value:0deg;inherits:false}
    @keyframes sv-spin{to{--sv-a:360deg}}
    #sv .sv-l{width:100%;font-style:normal;font-size:13px;letter-spacing:.1em;color:#ffd54a;text-shadow:0 0 10px #f5c542}
    #sv .sv-d{width:32px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:10px;border:2px solid #fff;box-sizing:border-box;font-style:normal;font-size:18px;font-variant-numeric:tabular-nums;text-shadow:0 2px 0 rgba(0,0,0,.4);box-shadow:inset 0 -5px 0 rgba(0,0,0,.25)}
    #sv.big{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(8,6,18,.82)}
    #sv .die span{display:inline-block}
    #sv .die{width:min(62vw,320px);aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:18%;border:10px solid #fff;font-size:min(34vw,180px);text-shadow:0 6px 0 rgba(0,0,0,.35);box-shadow:0 0 80px currentColor}
    #sv canvas{position:absolute;inset:0;width:100%;height:100%}
    #sv.party{background:rgba(5,3,14,.88)}
    #sv h2{position:relative;margin:0;font-weight:400;text-shadow:0 6px 0 rgba(0,0,0,.5);animation:sv-pop 1.2s cubic-bezier(.2,1.8,.4,1) both}
    #sv .y{font-size:min(34vw,220px);line-height:1;color:#f5c542}
    #sv .g{font-size:min(9vw,56px);padding:0 16px}
    @keyframes sv-pop{from{transform:scale(0) rotate(-12deg)}}`;
    box = document.createElement('div');
    box.id = 'sv';
    // außerhalb von <body>, damit der Fokus-Modus der Würfel ihn nicht ausblendet
    document.documentElement.append(css, box);
    music();
    tick();
  }

  function tick() {
    const left = target - Date.now();
    sync();
    if (left <= -SHOW) { soundBtn?.remove(); return box.remove(); } // Tab hat geschlafen
    if (left <= 0) return party();
    if (left > FINALE) {
      const s = Math.ceil((left - FINALE > 0 ? left : 0) / 1000);
      const p = n => String(n).padStart(2, '0');
      if (!box.firstChild) box.innerHTML = '<div class="sv-t"><i class="sv-l">✨ 2027 ✨</i>' +
        [0, 4, 5].map(c => `<i class="sv-d" style="background:${COLORS[c]}"></i>`).join('') + '</div>';
      const parts = [p(s / 3600 | 0), p((s / 60 | 0) % 60), p(s % 60)];
      box.querySelectorAll('.sv-d').forEach((el, i) => {
        if (el.textContent === parts[i]) return;
        el.textContent = parts[i]; // Kachel klappt um
        el.animate([{transform:'perspective(200px) rotateX(-90deg)'}, {transform:'none'}], {duration:350, easing:'ease-out'});
      });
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
    pulse(left);
    setTimeout(tick, Math.max(1, Math.min(25, left)));
  }

  function collapse() {
    const sel = '.top-logo,.title,.dropdown-container select,.dice-result>*,.coin-stage,.spielid-box,#rollButton,#rollCounter,.color-container,.wrapper,.side-box,.last20-rolls,.info-box,.legit-dice-footer,#od-social-links';
    document.querySelectorAll(sel).forEach((el, i) => {
      const x = (Math.random() - .5) * 500, r = (Math.random() - .5) * 220;
      falls.push(el.animate(
        [{transform:'none'},
         {transform:`translate(${x * .05}px,-25px) rotate(${r * .08}deg)`, offset:.2},
         {transform:`translate(${x}px,${innerHeight * 1.6}px) rotate(${r}deg)`}],
        {duration:2200, delay:(i % 8) * BEAT / 4, easing:'cubic-bezier(.5,0,.9,.6)', fill:'forwards'}));
    });
  }

  // Live-Show ab 0 Uhr: 5 Szenen zu je 32 Schlägen, nicht wegklickbar.
  function party() {
    collapse();
    box.className = 'big party';
    box.innerHTML = `<canvas></canvas><h2 class="y">2027</h2><h2 class="g">${greet}</h2>`;
    const [cv, big, hello] = box.children;
    const g = cv.getContext('2d'), w = cv.width = innerWidth, h = cv.height = innerHeight, S = Math.min(w, h);
    const R = Math.random, TAU = Math.PI * 2, ci = () => R() * 6 | 0, lucky = ci();
    const glow = COLORS.map(c => {
      const m = document.createElement('canvas'), k = m.getContext('2d');
      m.width = m.height = 32;
      const gr = k.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.25, c); gr.addColorStop(1, 'transparent');
      k.fillStyle = gr; k.fillRect(0, 0, 32, 32);
      return m;
    });
    const spot = (x, y, r, c) => g.drawImage(glow[c], x - r, y - r, r * 2, r * 2);

    // echter 3D-Würfel
    const FACES = [[[0,0,1],[1,0,0],[0,1,0]], [[0,0,-1],[-1,0,0],[0,1,0]], [[1,0,0],[0,0,-1],[0,1,0]],
                   [[-1,0,0],[0,0,1],[0,1,0]], [[0,1,0],[1,0,0],[0,0,-1]], [[0,-1,0],[1,0,0],[0,0,1]]];
    const PIPS = [[0,2,3,5,6,8],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8]];
    const cube = (cx, cy, s, ax, ay, c) => {
      const rot = ([x, y, z]) => {
        const y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax);
        return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, z1 * Math.cos(ay) - x * Math.sin(ay)];
      };
      FACES.forEach(([n, u, v], f) => {
        const depth = rot(n)[2];
        if (depth <= .2) return;
        const at = (a, b) => {
          const p = rot([0, 1, 2].map(i => n[i] + u[i] * a + v[i] * b)), k = 5 / (5 - p[2]);
          return [cx + p[0] * s * k, cy + p[1] * s * k];
        };
        const path = pts => { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); };
        path([at(-1,-1), at(1,-1), at(1,1), at(-1,1)]);
        g.fillStyle = COLORS[c]; g.fill();
        g.fillStyle = `rgba(0,0,0,${(1 - depth) * .55})`; g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = s * .08; g.lineJoin = 'round'; g.stroke();
        g.fillStyle = '#fff';
        for (const i of PIPS[f]) {
          path(Array.from({length:12}, (_, j) => at((i % 3 - 1) * .52 + Math.cos(j / 12 * TAU) * .17, ((i / 3 | 0) - 1) * .52 + Math.sin(j / 12 * TAU) * .17)));
          g.fill();
        }
      });
    };

    // Raketen und Explosionen: Kugel, Doppelring, Herz, Würfel
    let rockets = [], bits = [], rings = [];
    const rocket = () => rockets.push({x:w * (.08 + R() * .84), y:h, ty:h * (.1 + R() * .45), c:ci(), shape:ci() % 4});
    const boom = (x, y, c, shape, power = 1) => {
      const n = 80, speed = S / 70 * power;
      rings.push({x, y, c, r:0});
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU;
        let vx = Math.cos(a), vy = Math.sin(a), m = .25 + R() * .75;
        if (shape === 1) m = i % 2 ? 1 : .55;
        if (shape === 2) { vx = Math.sin(a) ** 3; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; m = 1; }
        if (shape === 3) { m = 1 / Math.max(Math.abs(vx), Math.abs(vy)) * .8; }
        bits.push({x, y, c, vx:vx * m * speed, vy:vy * m * speed, life:75});
      }
    };
    const stars = Array.from({length:140}, () => ({a:R() * TAU, z:R(), c:ci()}));
    const flyers = Array.from({length:14}, (_, i) => ({a:R() * TAU, d:.25 + R() * .6, z:i / 14, c:i % 6, spin:R() * TAU}));
    // Punktwolke, die nacheinander LEGIT, DICE und 2027 bildet
    const words = ['LEGIT', 'DICE', '2027'].map(t => {
      const m = document.createElement('canvas').getContext('2d');
      m.canvas.width = w; m.canvas.height = h;
      m.font = `${w * .9 / Math.max(3.2, t.length * .66)}px 'Luckiest Guy',Impact,sans-serif`;
      m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(t, w / 2, h * .34);
      const data = m.getImageData(0, 0, w, h).data, pts = [];
      for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) if (data[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts;
    });
    const cloud = Array.from({length:Math.min(900, Math.max(...words.map(p => p.length)))}, () => ({x:R() * w, y:R() * h, c:ci()}));

    let fired, frame, last = Date.now();
    const draw = () => {
      const now = Date.now(), dt = Math.min(3, (now - last) / 16.7); last = now;
      const b = (now - target) / BEAT, beat = Math.floor(b), scene = Math.max(0, Math.min(4, b / 32 | 0));
      const p = b - scene * 32, hit = (1 - (b - beat)) ** 2;
      // Leuchtspuren: altes Bild nur teilweise wegwischen
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = `rgba(0,0,0,${scene === 2 ? .6 : .28})`; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      box.style.background = b < 6 ? 'transparent' : '';
      const text = (scene === 0 && b >= 6) || (scene === 4 && p > 22);
      big.style.visibility = scene === 0 && b >= 6 ? '' : 'hidden';
      hello.style.visibility = text ? '' : 'hidden';
      big.style.scale = 1 + hit * .14; hello.style.scale = 1 + hit * .05;
      big.style.textShadow = `0 0 ${20 + hit * 60}px ${COLORS[(beat % 6 + 6) % 6]},0 6px 0 rgba(0,0,0,.5)`;
      if (beat !== fired) {
        fired = beat;
        if (b < 8) for (let i = 0; i < 3; i++) boom(w * R(), h * R() * .7, ci(), ci() % 4, 1.3);
        if (scene === 0 || scene === 3) { rocket(); rocket(); }
        if (scene === 4) { rocket(); if (p > 22) { rocket(); rocket(); } }
        if (scene === 2 && p >= 8 && (p | 0) % 2 === 0) boom(w * R(), h * R(), lucky, ci() % 4);
        if (scene === 2 && (p | 0) === 8) boom(w / 2, h * .42, lucky, 0, 2.2);
      }
      if (scene === 1) { // Flug durch den Würfeltunnel
        for (const s of stars) {
          s.z = (s.z + .012 * dt * (1 + hit * 3)) % 1;
          const r = s.z * s.z * Math.hypot(w, h) * .7;
          spot(w / 2 + Math.cos(s.a) * r, h / 2 + Math.sin(s.a) * r, 2 + s.z * 7, s.c);
        }
        for (const f of flyers) f.z = (f.z + .006 * dt) % 1;
        for (const f of [...flyers].sort((a, b) => a.z - b.z)) {
          const r = f.d * f.z * S * 1.1;
          cube(w / 2 + Math.cos(f.a) * r, h / 2 + Math.sin(f.a) * r * 1.5, 3 + f.z ** 3 * S * .13, b * .6 + f.spin, b * .45 + f.spin, f.c);
        }
      }
      if (scene === 3) { // Laser, Neonboden, tanzende Würfel
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) {
          const x = i % 2 ? w : 0, a = Math.sin(b * Math.PI / 4 + i * .7) * .5 + .7;
          g.strokeStyle = COLORS[i % 6]; g.lineWidth = 2 + hit * 5; g.beginPath(); g.moveTo(x, h);
          g.lineTo(x + (i % 2 ? -1 : 1) * Math.cos(a + i * .06) * h * 1.6, h - Math.sin(a + i * .06) * h * 1.6); g.stroke();
        }
        g.strokeStyle = '#e040fb'; g.lineWidth = 1.5; g.beginPath();
        for (let i = -8; i <= 8; i++) { g.moveTo(w / 2 + i * w * .04, h * .7); g.lineTo(w / 2 + i * w * .3, h); }
        for (let i = 0; i < 8; i++) { const y = h * .7 + ((i + b % 1) / 8) ** 2 * h * .3; g.moveTo(0, y); g.lineTo(w, y); }
        g.stroke();
        g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 3; i++)
          cube(w * (.2 + i * .3), h * .62 - Math.abs(Math.sin((b + i / 3) * Math.PI)) * h * .12, S * .08, b + i, b * .7 + i, (i * 2 + beat) % 6);
      }
      g.globalCompositeOperation = 'lighter';
      rockets = rockets.filter(r => {
        r.y -= h / 42 * dt;
        spot(r.x, r.y, 9, r.c);
        if (r.y > r.ty) return true;
        boom(r.x, r.y, r.c, r.shape);
        return false;
      });
      bits = bits.filter(q => (q.life -= dt) > 0);
      for (const q of bits) {
        q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .965; q.vy = q.vy * .965 + .07 * dt;
        spot(q.x, q.y, 2 + q.life / 11, q.c);
      }
      rings = rings.filter(r => (r.r += S / 40 * dt) < S * .45);
      for (const r of rings) {
        g.globalAlpha = 1 - r.r / (S * .45); g.strokeStyle = COLORS[r.c]; g.lineWidth = 4;
        g.beginPath(); g.arc(r.x, r.y, r.r, 0, TAU); g.stroke();
      }
      g.globalAlpha = 1;
      if (scene === 4) {
        g.globalCompositeOperation = 'source-over';
        const pts = words[Math.min(2, p / 10 | 0)];
        cloud.forEach((d, i) => {
          const t = pts[i * 7 % pts.length], e = 1 - .86 ** dt;
          d.x += (t[0] - d.x) * e; d.y += (t[1] - d.y) * e;
          spot(d.x, d.y, 3.5 + hit * 1.5, d.c);
        });
      }
      g.globalCompositeOperation = 'source-over';
      if (scene === 2) { // Riesenwürfel: dreht sich, landet, zeigt die Glücksfarbe
        const t = Math.min(1, p / 8), spin = (1 - t) ** 2 * 18, land = t === 1;
        cube(w / 2, h * .42, S * .2 * (.3 + .7 * t) * (1 + hit * .1), spin + (land ? Math.sin(b) * .12 : 0), spin * 1.3 + (land ? Math.cos(b / 2) * .2 : 0), land ? lucky : (beat % 6 + 6) % 6);
        if (land) {
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = COLORS[lucky]; g.shadowBlur = 30;
          g.font = `${Math.min(w * .13, 80)}px 'Luckiest Guy',system-ui`;
          g.fillText('🍀 2027 🍀', w / 2, h * .42 + S * .42);
          g.shadowBlur = 0;
        }
      }
      // ein Lichtblitz beim Drop und bei jedem Szenenwechsel, Wackeln beim Drop
      if (p >= 0 && p < 1.5) { g.fillStyle = `rgba(255,255,255,${.8 * (1 - p / 1.5)})`; g.fillRect(0, 0, w, h); }
      const shake = b < 8 ? hit * 12 : 0;
      cv.style.transform = `translate(${(R() - .5) * shake}px,${(R() - .5) * shake}px)`;
      frame = requestAnimationFrame(draw);
    };
    // Ende zusammen mit der Musik, vorher nicht abbrechbar
    setTimeout(() => {
      soundBtn?.remove();
      box.animate([{opacity:1}, {opacity:0, transform:'scale(1.15)'}], {duration:1250, fill:'forwards'})
        .onfinish = () => { cancelAnimationFrame(frame); box.remove(); };
      box.style.pointerEvents = 'none';
      falls.forEach(a => { a.effect.updateTiming({delay:0, duration:1250}); a.reverse(); a.onfinish = () => a.cancel(); });
    }, Math.max(0, target + SHOW - Date.now()));
    draw();
  }

  // erst starten, wenn der Ladebildschirm weg ist
  const wait = () => document.documentElement.classList.contains('ld-lock') ? setTimeout(wait, 100) : start();
  wait();
})();
