/* Legit Dice – Silvester-Countdown. Test: /silvester-test */
(() => {
  'use strict';
  const TEST = !!window.SILVESTER_TEST;
  // Song: Drop bei 29,95 s = 0:00:00. Alles rechnet in Taktschlägen.
  const BEAT = 501.5, DROP = 29950, SHOW = 160 * BEAT, LOOP = 32 * BEAT; // Show 80 s, Drop-Teil wiederholt sich
  // Schläge je Zahl 10 → 1: wird langsamer, zusammen 40 Schläge (20 s)
  const STEPS = [2,2,2,4,4,4,4,4,6,8].map(n => n * BEAT);
  const FINALE = STEPS.reduce((a, b) => a + b);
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

  /* ---------- Bühne: Nachthimmel, Feuerwerk, Skyline, Wasser ---------- */
  const R = Math.random, TAU = Math.PI * 2;
  const COL = ['#ffbe55','#eef3ff','#ff4b3e','#55f09a','#5f8dff','#fff3d6']; // Gold, Silber, Rot, Grün, Blau, Weißglut
  const pick = () => [0,0,0,1,1,2,2,3,4][R() * 9 | 0];
  let fx;

  function stage() {
    if (fx) return fx;
    box.className = 'big';
    box.innerHTML = '<i class="sv-glow"></i><canvas></canvas><canvas></canvas><div class="die"><span></span></div><h2 class="y">2027</h2><h2 class="g"></h2>';
    const [glow, cv, front, num, year, hello] = box.children;
    hello.textContent = greet;
    year.style.visibility = hello.style.visibility = 'hidden';
    const w = innerWidth, h = innerHeight, S = Math.min(w, h), d = Math.min(1.5, devicePixelRatio || 1);
    const sea = h * .86;
    const canvas = c => { c.width = w * d; c.height = h * d; const k = c.getContext('2d'); k.scale(d, d); return k; };
    const g = canvas(cv), f = canvas(front);
    // Skyline einmal vorzeichnen
    const city = document.createElement('canvas'), k = canvas(city);
    for (let x = 0; x < w;) {
      const bw = 18 + R() * 42, bh = h * (.02 + R() * R() * .11);
      k.fillStyle = '#04050b'; k.fillRect(x, sea - bh, bw + 1, bh);
      for (let wy = sea - bh + 5; wy < sea - 4; wy += 7)
        for (let wx = x + 4; wx < x + bw - 4; wx += 7)
          if (R() < .13) { k.fillStyle = R() < .8 ? '#e8b560' : '#cfe0ff'; k.globalAlpha = .35 + R() * .5; k.fillRect(wx, wy, 2, 3); k.globalAlpha = 1; }
      x += bw;
    }
    let bits = [], rockets = [], last = performance.now(), t = 0;
    const add = (x, y, vx, vy, c, life, drag = .955, grav = .045, size = 2, fl = 0) => {
      if (bits.length < 3500) bits.push({x, y, vx, vy, c, life, max:life, drag, grav:grav * S / 700, size, fl});
    };
    const light = (x, y, c) => {
      glow.style.background = `radial-gradient(circle at ${x}px ${y}px,${COL[c]},transparent 60%)`;
      glow.animate([{opacity:.3}, {opacity:0}], {duration:900, easing:'ease-out'});
    };
    // Bombette: peony, willow, palm, ring, crackle
    const boom = (x, y, type = 'peony', c = pick(), power = 1) => {
      const v = S * .013 * power;
      light(x, y, c);
      add(x, y, 0, 0, 5, 7, 1, 0, S * .05 * power); // Blitz
      if (type === 'palm') {
        for (let a = 0; a < 9; a++) {
          const an = a / 9 * TAU + R() * .3;
          for (let j = 0; j < 14; j++) { const m = v * (.35 + j / 16); add(x, y, Math.cos(an) * m, Math.sin(an) * m, 0, 60 + j * 3, .955, .07, 1 + j / 6, .2); }
        }
        return;
      }
      const n = type === 'willow' ? 170 : type === 'ring' ? 90 : 190, tilt = .25 + R() * .6, rot = R() * TAU;
      for (let i = 0; i < n; i++) {
        let a = R() * TAU, z = R() * 2 - 1, m = Math.sqrt(1 - z * z) * v * (.9 + R() * .2), vx = Math.cos(a) * m, vy = Math.sin(a) * m;
        if (type === 'ring') {
          const px = Math.cos(i / n * TAU) * v, py = Math.sin(i / n * TAU) * v * tilt;
          vx = px * Math.cos(rot) - py * Math.sin(rot); vy = px * Math.sin(rot) + py * Math.cos(rot);
        }
        if (type === 'willow') add(x, y, vx * .75, vy * .75, 0, 130 + R() * 70, .965, .04, 1.3, .25);
        else add(x, y, vx, vy, c, 55 + R() * 35, .952, .04, 2.2, type === 'crackle' ? .7 : 0);
      }
      if (type === 'peony') for (let i = 0; i < 50; i++) { const a = R() * TAU, m = R() * v * .45; add(x, y, Math.cos(a) * m, Math.sin(a) * m, 1, 45 + R() * 20, .95, .03, 1.5, .5); }
    };
    const rocket = (type, x = w * (.1 + R() * .8), ty = h * (.12 + R() * .34), power = 1, c) =>
      rockets.push({x, y:sea, x0:x, dx:(R() - .5) * w * .08, ty, age:0, dur:42 + R() * 18, type, power, c});
    // Fontäne vom Boden
    const fountain = (x, c, lean = 0) => {
      light(x, sea, c);
      for (let i = 0; i < 90; i++) add(x, sea, (lean + (R() - .5) * .22) * S * .022, -S * (.012 + R() * .016), c, 40 + R() * 40, .965, .2, 1.8, .15);
    };
    // Funkenschrift
    let words = null;
    const write = text => {
      const m = document.createElement('canvas').getContext('2d');
      m.canvas.width = w; m.canvas.height = h;
      m.font = `900 ${Math.min(h * .2, w * 1.3 / text.length)}px Cinzel,Georgia,serif`;
      m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(text, w / 2, h * .34, w * .94);
      const data = m.getImageData(0, 0, w, h).data, pts = [], step = Math.max(4, S / 110 | 0);
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
      words = pts;
    };

    let hook = null, frame;
    const draw = now => {
      const dt = Math.min(3, (now - last) / 16.7); last = now; t += dt;
      hook?.(dt);
      g.globalCompositeOperation = 'destination-out'; // Nachleuchten
      g.globalAlpha = 1; g.fillStyle = `rgba(0,0,0,${1 - .76 ** dt})`; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      rockets = rockets.filter(r => {
        r.age += dt;
        const q = Math.min(1, r.age / r.dur), ox = r.x, oy = r.y;
        r.x = r.x0 + r.dx * q; r.y = sea - (sea - r.ty) * (1 - (1 - q) ** 2);
        g.globalAlpha = 1; g.strokeStyle = '#ffe2a8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ox, oy); g.lineTo(r.x, r.y); g.stroke();
        add(r.x, r.y, (R() - .5) * 1.2, R() * 1.5, 0, 14 + R() * 18, .94, .05, 1, .5);
        if (q < 1) return true;
        boom(r.x, r.y, r.type, r.c, r.power);
        return false;
      });
      bits = bits.filter(p => (p.life -= dt) > 0);
      for (const p of bits) {
        const ox = p.x, oy = p.y, drag = p.drag ** dt, age = p.life / p.max;
        p.vx *= drag; p.vy = p.vy * drag + p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.fl && age < .6 && R() < p.fl) continue; // Knistern
        g.globalAlpha = Math.min(1, age * 1.8);
        g.strokeStyle = COL[age > .88 ? 5 : p.c]; // erst weißglühend, dann Farbe
        g.lineWidth = p.size * (.4 + age * .6);
        g.beginPath(); g.moveTo(ox, oy); g.lineTo(p.x + .1, p.y); g.stroke();
      }
      f.clearRect(0, 0, w, h);
      f.fillStyle = '#03060f'; f.fillRect(0, sea, w, h - sea);
      for (let y = 0; y < h - sea; y += 3) { // Spiegelung im Wasser
        f.globalAlpha = .5 * (1 - y / (h - sea));
        f.drawImage(cv, 0, (sea - y * 3 - 3) * d, w * d, 3 * d, Math.sin(y * .35 + t * .08) * (1 + y * .08), sea + y, w, 3);
      }
      f.globalAlpha = 1; f.drawImage(city, 0, 0, w, h);
      if (words) { // glitzernde Goldschrift
        for (const [x, y] of words) {
          f.fillStyle = R() < .06 ? '#fff' : '#ffc45e';
          f.globalAlpha = .55 + R() * .45;
          const s = R() < .04 ? 5 : 2.6;
          f.fillRect(x + R() * 2 - 1, y + R() * 2 - 1, s, s);
        }
        f.globalAlpha = 1;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return fx = {num, year, hello, cv, front, w, h, S, sea, boom, rocket, fountain, write,
      clear:() => words = null, onFrame:fn => hook = fn, stop:() => cancelAnimationFrame(frame)};
  }

  function start() {
    target = TEST ? Date.now() + 10000 + FINALE : new Date(2027, 0, 1).getTime();
    const left = target - Date.now();
    if (left <= -SHOW || left > 864e5) return; // nur an Silvester
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&display=swap';
    const css = document.createElement('style');
    css.textContent = `
    #sv{position:fixed;top:8px;right:8px;z-index:2147483000;font-family:Cinzel,Georgia,serif;color:#fff;text-align:center}
    #sv .sv-t{font-family:'Luckiest Guy',system-ui,sans-serif;position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;width:104px;padding:4px 8px 8px;border-radius:18px;border:3px solid transparent;background:linear-gradient(#141024,#0a0814) padding-box,conic-gradient(from var(--sv-a),#e53935,#fb8c00,#fdd835,#43a047,#1e88e5,#8e24aa,#e53935) border-box;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 18px rgba(245,197,66,.45);animation:sv-spin 3s linear infinite;box-sizing:content-box}
    @property --sv-a{syntax:'<angle>';initial-value:0deg;inherits:false}
    @keyframes sv-spin{to{--sv-a:360deg}}
    #sv .sv-l{width:100%;font-style:normal;font-size:13px;letter-spacing:.1em;color:#ffd54a;text-shadow:0 0 10px #f5c542}
    #sv .sv-d{width:32px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:10px;border:2px solid #fff;box-sizing:border-box;font-style:normal;font-size:18px;font-variant-numeric:tabular-nums;text-shadow:0 2px 0 rgba(0,0,0,.4);box-shadow:inset 0 -5px 0 rgba(0,0,0,.25)}
    #sv.big{inset:0;overflow:hidden;background:linear-gradient(rgba(2,4,14,.96),rgba(14,22,48,.94) 70%,rgba(38,30,52,.94))}
    #sv canvas,#sv .sv-glow{position:absolute;inset:0;width:100%;height:100%}
    #sv .sv-glow{opacity:0}
    #sv .die,#sv h2{position:absolute;left:0;right:0;margin:0;font-weight:900;line-height:1.1;filter:drop-shadow(0 4px 18px rgba(255,180,60,.55))}
    #sv .die span,#sv h2{background:linear-gradient(#fffbe9 20%,#f3cf7a 48%,#a8742a 62%,#ffe6a6 85%);-webkit-background-clip:text;background-clip:text;color:transparent}
    #sv .die{top:50%;translate:0 -50%;font-size:min(52vw,46vh)}
    #sv .die span{display:block}
    #sv .die span:empty{display:none}
    #sv .y{top:22%;font-size:min(27vw,30vh)}
    #sv .g{top:54%;font-size:min(8vw,56px);padding:0 16px}`;
    box = document.createElement('div');
    box.id = 'sv';
    // außerhalb von <body>, damit der Fokus-Modus der Würfel ihn nicht ausblendet
    document.documentElement.append(font, css, box);
    music();
    tick();
  }

  function tick() {
    const left = target - Date.now();
    sync();
    if (left <= -SHOW) { soundBtn?.remove(); fx?.stop(); return box.remove(); } // Tab hat geschlafen
    if (left <= 0) return party();
    if (left > FINALE) {
      const s = Math.ceil(left / 1000);
      const p = n => String(n).padStart(2, '0');
      if (!box.firstChild) box.innerHTML = '<div class="sv-t"><i class="sv-l">✨ 2027 ✨</i>' +
        ['#e53935','#1e88e5','#8e24aa'].map(c => `<i class="sv-d" style="background:${c}"></i>`).join('') + '</div>';
      const parts = [p(s / 3600 | 0), p((s / 60 | 0) % 60), p(s % 60)];
      box.querySelectorAll('.sv-d').forEach((el, i) => {
        if (el.textContent === parts[i]) return;
        el.textContent = parts[i];
        el.animate([{transform:'perspective(200px) rotateX(-90deg)'}, {transform:'none'}], {duration:350, easing:'ease-out'});
      });
    } else {
      let rest = left, i = STEPS.length - 1;
      while (rest > STEPS[i]) rest -= STEPS[i--];
      const n = 10 - i;
      if (n !== shown) {
        shown = n;
        const s = stage(), el = s.num.firstChild;
        el.textContent = n;
        // Zahl schlägt ein, schwebt, verschwindet
        s.num.animate(
          [{scale:2.6, opacity:0}, {scale:1, opacity:1, offset:.16}, {scale:1.08, opacity:1, offset:.82}, {scale:1.2, opacity:0}],
          {duration:STEPS[i], easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards'});
        // Spannung baut sich auf
        s.rocket('peony', s.w * (n % 2 ? .18 : .82), s.h * .25, .7, 0);
        if (n <= 5) s.rocket('ring', s.w * (n % 2 ? .82 : .18), s.h * .3, .6, 1);
        if (n <= 3) { s.fountain(s.w * .08, 0, .12); s.fountain(s.w * .92, 0, -.12); }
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

  // Live-Show ab 0 Uhr: 5 Akte zu je 32 Schlägen, nicht wegklickbar.
  function party() {
    collapse();
    const s = stage(), {w, h, num, year, hello, cv, front} = s;
    num.style.display = 'none';
    let fired;
    const big = ['peony','peony','willow','ring','crackle','palm'], any = () => big[R() * big.length | 0];
    s.onFrame(() => {
      const b = (Date.now() - target) / BEAT, beat = Math.floor(b), act = Math.max(0, Math.min(4, b / 32 | 0));
      const p = beat - act * 32;
      box.style.background = b < 6 ? 'transparent' : ''; // Seite fällt sichtbar auseinander
      const title = (act === 0 && b >= 4 && b < 24) || (act === 4 && p >= 24);
      if ((year.style.visibility === 'hidden') === title) {
        year.style.visibility = hello.style.visibility = title ? '' : 'hidden';
        if (title) for (const el of [year, hello]) el.animate([{opacity:0, scale:1.6}, {opacity:1, scale:1}], {duration:1400, easing:'cubic-bezier(.2,.8,.3,1)'});
      }
      if (beat === fired) return;
      fired = beat;
      if (b < 2) { // Mitternacht: alles auf einmal
        [.15,.38,.62,.85].forEach((x, i) => s.boom(w * x, h * (i % 2 ? .2 : .34), i % 2 ? 'willow' : 'peony', i % 2 ? 0 : 1, 1.25));
        [.06,.5,.94].forEach(x => s.fountain(w * x, 0));
      }
      if (act !== 3 || p === 0) s.clear();
      if (act === 0) { s.rocket(any()); if (beat % 4 === 0) s.rocket('peony'); }
      if (act === 1) { // Goldakt: Weiden und Palmen
        if (beat % 2 === 0) s.rocket(beat % 4 ? 'palm' : 'willow', undefined, undefined, 1.2, 0);
        if (beat % 8 === 4) { s.rocket('ring'); s.rocket('ring'); }
      }
      if (act === 2) { // Fächer vom Wasser, Schlag für Schlag
        const x = w * (.1 + (p % 8) * .115);
        s.fountain(x, p % 16 < 8 ? 0 : 1, (p % 8 - 3.5) * .06);
        if (p % 2 === 0) s.rocket(p % 4 ? 'crackle' : 'ring');
      }
      if (act === 3) {
        if (p === 0 || p === 16) s.write(p ? '2027' : 'LEGIT DICE');
        if (p % 2 === 0) s.rocket('peony', w * (p % 4 ? .15 : .85), h * .6, .6);
      }
      if (act === 4) { // großes Finale
        s.rocket(any()); s.rocket(any(), undefined, undefined, 1.2);
        if (p >= 16) s.rocket('willow', undefined, h * (.1 + R() * .2), 1.3);
        if (p % 4 === 0) { s.fountain(w * .1, 0, .1); s.fountain(w * .9, 0, -.1); }
      }
    });
    // Ende zusammen mit der Musik, vorher nicht abbrechbar
    setTimeout(() => {
      soundBtn?.remove();
      box.animate([{opacity:1}, {opacity:0}], {duration:1250, fill:'forwards'})
        .onfinish = () => { s.stop(); box.remove(); };
      box.style.pointerEvents = 'none';
      falls.forEach(a => { a.effect.updateTiming({delay:0, duration:1250}); a.reverse(); a.onfinish = () => a.cancel(); });
    }, Math.max(0, target + SHOW - Date.now()));
  }

  // erst starten, wenn der Ladebildschirm weg ist
  const wait = () => document.documentElement.classList.contains('ld-lock') ? setTimeout(wait, 100) : start();
  wait();
})();
