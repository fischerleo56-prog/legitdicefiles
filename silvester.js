/* Legit Dice – Silvester-Countdown. Test: /silvester-test */
(() => {
  'use strict';
  const TEST = !!window.SILVESTER_TEST;
  const SHOW_TEST = TEST && new URLSearchParams(location.search).has('show');
  // Song: Drop bei 29,95 s = 0:00:00. Alles rechnet in Taktschlägen.
  const BEAT = 501.5, DROP = 29950, SHOW = 20000, SHOW_STEPS = 224, LOOP = 32 * BEAT; // Show 20 s, Drop-Teil wiederholt sich
  // Schläge je Zahl 10 → 1: wird langsamer, zusammen 40 Schläge (20 s)
  const STEPS = [2,2,2,4,4,4,4,4,6,8].map(n => n * BEAT);
  const FINALE = STEPS.reduce((a, b) => a + b);
  const INTRO = 20000; // 20 s Intro nach der 0
  const GREET = {"af": "Gelukkige Nuwejaar!", "am": "መልካም አዲስ ዓመት!", "ar": "سنة جديدة سعيدة!", "az": "Yeni iliniz mübarək!", "be": "З Новым годам!", "bg": "Честита Нова година!", "bn": "শুভ নববর্ষ!", "bs": "Sretna Nova godina!", "ca": "Feliç Any Nou!", "ceb": "Malipayong Bag-ong Tuig!", "co": "Bon capu d’annu!", "cs": "Šťastný nový rok!", "cy": "Blwyddyn Newydd Dda!", "da": "Godt nytår!", "de": "Frohes neues Jahr!", "el": "Καλή Χρονιά!", "en": "Happy New Year!", "eo": "Feliĉan novan jaron!", "es": "¡Feliz Año Nuevo!", "et": "Head uut aastat!", "eu": "Urte berri on!", "fa": "سال نو مبارک!", "fi": "Hyvää uutta vuotta!", "fr": "Bonne année !", "fy": "Lokkich Nijjier!", "ga": "Athbhliain faoi mhaise!", "gd": "Bliadhna mhath ùr!", "gl": "Feliz Aninovo!", "gu": "નવા વર્ષની શુભકામના!", "ha": "Barka da sabuwar shekara!", "haw": "Hauʻoli Makahiki Hou!", "he": "שנה טובה!", "hi": "नया साल मुबारक!", "hmn": "Nyob zoo xyoo tshiab!", "hr": "Sretna Nova godina!", "ht": "Bòn Ane!", "hu": "Boldog új évet!", "hy": "Շնորհավոր Նոր տարի!", "id": "Selamat Tahun Baru!", "ig": "Obi ụtọ n’afọ ọhụrụ!", "is": "Gleðilegt nýtt ár!", "it": "Buon anno!", "ja": "明けましておめでとう！", "jv": "Sugeng warsa enggal!", "ka": "გილოცავთ ახალ წელს!", "kk": "Жаңа жылыңызбен!", "km": "រីករាយឆ្នាំថ្មី!", "kn": "ಹೊಸ ವರ್ಷದ ಶುಭಾಶಯಗಳು!", "ko": "새해 복 많이 받으세요!", "ku": "Sersala we pîroz be!", "ky": "Жаңы жылыңыздар менен!", "la": "Felix sit annus novus!", "lb": "E gutt neit Joer!", "lo": "ສະບາຍດີປີໃໝ່!", "lt": "Laimingų Naujųjų metų!", "lv": "Laimīgu Jauno gadu!", "mg": "Arahaba tratry ny taona!", "mi": "Ngā mihi o te tau hou!", "mk": "Среќна Нова година!", "ml": "പുതുവത്സരാശംസകൾ!", "mn": "Шинэ жилийн мэнд хүргэе!", "mr": "नवीन वर्षाच्या शुभेच्छा!", "ms": "Selamat Tahun Baharu!", "mt": "Is-Sena t-Tajba!", "my": "ပျော်ရွှင်ဖွယ် နှစ်သစ်ဖြစ်ပါစေ!", "ne": "नयाँ वर्षको शुभकामना!", "nl": "Gelukkig nieuwjaar!", "no": "Godt nyttår!", "ny": "Chaka chatsopano chabwino!", "or": "ନୂତନ ବର୍ଷର ଶୁଭେଚ୍ଛା!", "pa": "ਨਵਾਂ ਸਾਲ ਮੁਬਾਰਕ!", "pl": "Szczęśliwego Nowego Roku!", "ps": "نوی کال مو مبارک شه!", "pt": "Feliz Ano Novo!", "ro": "La mulți ani!", "ru": "С Новым годом!", "rw": "Umwaka mushya muhire!", "sd": "نئون سال مبارڪ!", "si": "සුබ අලුත් අවුරුද්දක් වේවා!", "sk": "Šťastný nový rok!", "sl": "Srečno novo leto!", "sm": "Manuia le Tausaga Fou!", "sn": "Goredzva rakanaka!", "so": "Sanad wanaagsan!", "sq": "Gëzuar Vitin e Ri!", "sr": "Срећна Нова година!", "st": "Selemo se setjha se monate!", "su": "Wilujeng taun anyar!", "sv": "Gott nytt år!", "sw": "Heri ya Mwaka Mpya!", "ta": "புத்தாண்டு வாழ்த்துக்கள்!", "te": "నూతన సంవత్సర శుభాకాంక్షలు!", "tg": "Соли нав муборак!", "th": "สวัสดีปีใหม่!", "tk": "Täze ýyl gutly bolsun!", "tl": "Manigong Bagong Taon!", "tr": "Mutlu Yıllar!", "tt": "Яңа ел белән!", "ug": "يېڭى يىلىڭلارغا مۇبارەك بولسۇن!", "uk": "З Новим роком!", "ur": "نیا سال مبارک!", "uz": "Yangi yilingiz bilan!", "vi": "Chúc mừng năm mới!", "xh": "Nyaka omtsha omhle!", "yi": "אַ גוט ניַי יאָר!", "yo": "Ẹ kú ọdún tuntun!", "zh-CN": "新年快乐！", "zh-TW": "新年快樂！", "zu": "Unyaka omusha omuhle!"};
  const greet = GREET[window.LEGIT_LANG] || GREET.en;
  let target, box, shown, lastBeat, showStarted = false, falls = [];

  /* ---------- Musik ---------- */
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac, gain, buf, src, soundBtn, stopMusic;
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
    stopMusic = () => {
      ['pointerdown', 'touchend', 'keydown'].forEach(e => removeEventListener(e, unlock, true));
      try { src?.stop(); } catch (_) {}
      soundBtn?.remove();
      ac?.close().catch(() => {});
    };
    ac.resume().catch(() => {});
  }

  // startet den Song so, dass der Drop genau auf 0 Uhr fällt (auch bei spätem Einstieg)
  function sync() {
    if (!ac) return;
    soundBtn.style.display = ac.state === 'running' ? 'none' : '';
    const pos = (Date.now() - target + DROP) / 1000 + (ac.outputLatency || 0);
    const total = DROP + (TEST && !SHOW_TEST ? INTRO : showStarted ? SHOW : INTRO + SHOW);
    if (pos >= total / 1000) { soundBtn.remove(); return; }
    if (src || !buf || ac.state !== 'running' || pos < (DROP - FINALE) / 1000 - 3) return;
    const t = ac.currentTime, zero = t - pos, end = zero + total / 1000;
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

  // 3D-Würfel: rotes Glas, weiße Augen, Goldkante, abgerundet
  const FACES = [[[0,0,1],[1,0,0],[0,1,0]], [[0,0,-1],[-1,0,0],[0,1,0]], [[1,0,0],[0,0,-1],[0,1,0]],
                 [[-1,0,0],[0,0,1],[0,1,0]], [[0,1,0],[1,0,0],[0,0,-1]], [[0,-1,0],[1,0,0],[0,0,1]]];
  const PIPS = [[4],[0,2,3,5,6,8],[0,8],[0,2,4,6,8],[0,4,8],[0,2,6,8]];
  const turn = ([x, y, z], ax, ay) => {
    const y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax);
    return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, z1 * Math.cos(ay) - x * Math.sin(ay)];
  };
  function die(g, cx, cy, size, ax, ay, glow = 1, hue = 355) {
    const halo = g.createRadialGradient(cx, cy, size * .5, cx, cy, size * 3.2);
    halo.addColorStop(0, `rgba(255,150,60,${.5 * glow})`); halo.addColorStop(1, 'rgba(255,80,30,0)');
    g.fillStyle = halo; g.fillRect(cx - size * 3.2, cy - size * 3.2, size * 6.4, size * 6.4);
    FACES.forEach(([n, u, v], i) => {
      const nr = turn(n, ax, ay);
      if (nr[2] <= .16) return;
      const at = (a, b) => {
        const q = turn([0, 1, 2].map(j => n[j] + u[j] * a + v[j] * b), ax, ay), k = 5 / (5 - q[2]);
        return [cx + q[0] * size * k, cy + q[1] * size * k];
      };
      const face = () => {
        const e = .76;
        g.beginPath(); g.moveTo(...at(-e, -1)); g.lineTo(...at(e, -1));
        g.quadraticCurveTo(...at(1, -1), ...at(1, -e)); g.lineTo(...at(1, e));
        g.quadraticCurveTo(...at(1, 1), ...at(e, 1)); g.lineTo(...at(-e, 1));
        g.quadraticCurveTo(...at(-1, 1), ...at(-1, e)); g.lineTo(...at(-1, -e));
        g.quadraticCurveTo(...at(-1, -1), ...at(-e, -1)); g.closePath();
      };
      const lit = Math.max(0, -nr[0] * .4 - nr[1] * .6 + nr[2] * .7);
      const grad = g.createLinearGradient(...at(-1, -1), ...at(1, 1));
      grad.addColorStop(0, `hsl(${hue} 85% ${24 + lit * 38}%)`); grad.addColorStop(1, `hsl(${hue - 5} 90% ${10 + lit * 22}%)`);
      face(); g.fillStyle = grad; g.fill();
      g.strokeStyle = '#ffd98a'; g.lineWidth = Math.max(1, size * .045); g.stroke();
      g.fillStyle = `hsl(40 60% ${60 + lit * 35}%)`;
      for (const j of PIPS[i]) {
        g.beginPath();
        for (let t = 0; t < 14; t++) g.lineTo(...at((j % 3 - 1) * .5 + Math.cos(t / 14 * TAU) * .17, ((j / 3 | 0) - 1) * .5 + Math.sin(t / 14 * TAU) * .17));
        g.fill();
      }
    });
  }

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
    const soft = document.createElement('canvas');
    soft.width = Math.ceil(w / 7); soft.height = Math.ceil(h / 7);
    const sg = soft.getContext('2d');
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
    // Punkte einer Schrift (für die Drohnenshow)
    const sample = text => {
      const m = document.createElement('canvas').getContext('2d');
      m.canvas.width = w; m.canvas.height = h;
      m.font = `900 ${Math.min(h * .2, w * 1.3 / text.length)}px Cinzel,Georgia,serif`;
      m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(text, w / 2, h * .36, w * .94);
      const data = m.getImageData(0, 0, w, h).data, pts = [], step = Math.max(4, S / 100 | 0);
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts;
    };
    let hook = null, paint = null, quake = 0, frame;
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
      f.globalAlpha = 1;
      sg.clearRect(0, 0, soft.width, soft.height); sg.drawImage(cv, 0, 0, soft.width, soft.height);
      f.globalCompositeOperation = 'lighter'; f.globalAlpha = .7; f.drawImage(soft, 0, 0, w, h);
      f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1;
      f.drawImage(city, 0, 0, w, h);
      paint?.(f, dt);
      quake *= .9 ** dt;
      cv.style.transform = front.style.transform = `translate(${(R() - .5) * quake}px,${(R() - .5) * quake}px) scale(${1.035 + .03 * Math.sin(t * .006)})`;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return fx = {num, year, hello, cv, front, w, h, S, sea, boom, rocket, fountain, sample, add,
      onPaint:fn => paint = fn, quake:n => quake = n, onFrame:fn => hook = fn, stop:() => cancelAnimationFrame(frame)};
  }

  /* ---------- Kino-Intro: 20 s ab 0 Uhr, danach startet die Show ---------- */
  let introOn;
  function intro() {
    if (introOn) return; introOn = true;
    fx?.stop(); fx = null; // Countdown-Bühne anhalten
    const zero = target, w = innerWidth, h = innerHeight, S = Math.min(w, h), d = Math.min(1.5, devicePixelRatio || 1);
    const cx = w / 2, cy = h / 2, de = window.LEGIT_LANG === 'de';
    const layer = () => { const c = document.createElement('canvas'); c.width = w * d; c.height = h * d; const k = c.getContext('2d'); k.scale(d, d); return [c, k]; };
    const [view, g] = layer(), [trail, p] = layer();
    const soft = document.createElement('canvas'); soft.width = Math.ceil(w / 8); soft.height = Math.ceil(h / 8);
    const sg = soft.getContext('2d');
    view.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;background:#020108';
    document.documentElement.append(view);

    const points = text => {
      const [c, k] = layer();
      k.font = `900 ${Math.min(h * .3, w * 1.45 / text.length)}px Cinzel,Georgia,serif`;
      k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, cx, cy, w * .92);
      const data = k.getImageData(0, 0, c.width, c.height).data, out = [], step = Math.max(3, S / 170 | 0);
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step)
        if (data[((y * d | 0) * c.width + (x * d | 0)) * 4 + 3] > 128) out.push([x, y]);
      return out.sort(() => R() - .5);
    };
    const A = points('LEGIT DICE'), B = points('2027');
    const dots = Array.from({length:w < 700 ? 1500 : 2800}, (_, i) => ({a:R() * TAU, r:.08 + R() ** .6 * .9, m:R(),
      c:['#ffcf6b','#fff1c2','#ff9d3c','#8fb4ff'][i % 9 ? i % 3 : 3], A:A[i % A.length] || [cx, cy], B:B[i % B.length] || [cx, cy]}));
    const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const mix = (a, b, k) => a + (b - a) * k;
    const gold = (text, size, y, alpha, sweep) => {
      if (alpha <= 0) return;
      g.save(); g.globalAlpha = Math.min(1, alpha);
      g.font = `900 ${size}px Cinzel,Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const metal = g.createLinearGradient(0, y - size / 2, 0, y + size / 2);
      [[0,'#fffbe9'], [.45,'#f3cf7a'], [.62,'#8f5f1c'], [.85,'#ffe6a6']].forEach(c => metal.addColorStop(...c));
      g.shadowColor = '#ff9d2e'; g.shadowBlur = size * .35; g.fillStyle = metal; g.fillText(text, cx, y, w * .92);
      const x = -w * .3 + sweep * w * 1.6, shine = g.createLinearGradient(x - size, 0, x + size, size * .6);
      shine.addColorStop(0, 'rgba(255,255,255,0)'); shine.addColorStop(.5, 'rgba(255,255,255,.95)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
      g.shadowBlur = 0; g.fillStyle = shine; g.fillText(text, cx, y, w * .92);
      g.restore();
    };
    const HUES = [355, 25, 48, 130, 215, 280]; // die sechs Würfelfarben
    let sparks = [];

    const frame = () => {
      const t = (Date.now() - zero) / 1000;
      if (t >= (INTRO - 700) / 1000) {
        view.style.pointerEvents = 'none';
        view.animate([{opacity:1}, {opacity:0}], {duration:Math.max(0, INTRO - (Date.now() - zero)), fill:'forwards'}).onfinish = () => view.remove();
        return;
      }
      p.globalCompositeOperation = 'destination-out'; p.fillStyle = 'rgba(0,0,0,.34)'; p.fillRect(0, 0, w, h);
      p.globalCompositeOperation = 'lighter';
      const u = ease((t - 8.5) / 1.6), back = ease((t - 10.2) / 1.6);
      for (const o of dots) {
        const a = o.a + t * (1.2 - o.r) * .8, gx = cx + Math.cos(a) * o.r * w * .55, gy = cy + Math.sin(a) * o.r * S * .3 + Math.cos(a) * o.r * S * .1;
        const far = 1 + u * u * (1 + o.m * 9);
        let x, y, size = 1.2 + o.m * 1.6;
        if (t < 8.5) {
          const k = ease((t - 2.6 - o.m * 1.3) / 2), swing = Math.sin(k * Math.PI) * S * .18;
          x = mix(gx, o.A[0], k) + Math.cos(a * 3) * swing; y = mix(gy, o.A[1], k) + Math.sin(a * 3) * swing;
        } else {
          const k = ease((t - 14.8 - o.m * .7) / 1.4);
          x = mix(mix(cx + (o.A[0] - cx) * far, gx, back), o.B[0], k);
          y = mix(mix(cy + (o.A[1] - cy) * far, gy, back), o.B[1], k);
          size *= 1 + u * o.m * 3 * (1 - back);
        }
        p.fillStyle = o.c; p.globalAlpha = Math.min(1, t * .6) * (.55 + R() * .45);
        p.fillRect(x, y, size, size);
      }
      if (t > 16.4 && t < 19.4 && R() < .14) { // Feuerwerk hinter 2027
        const x = w * (.1 + R() * .8), y = h * (.15 + R() * .5), c = ['#ffcf6b','#fff1c2','#8fb4ff','#ff6a5a'][R() * 4 | 0];
        for (let i = 0; i < 90; i++) { const a = R() * TAU, v = S * (.002 + R() * .009); sparks.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, c, life:1}); }
      }
      sparks = sparks.filter(q => (q.life -= .016) > 0);
      for (const q of sparks) {
        q.x += q.vx; q.y += q.vy; q.vx *= .96; q.vy = q.vy * .96 + .08;
        p.fillStyle = q.c; p.globalAlpha = q.life; p.fillRect(q.x, q.y, 2.4, 2.4);
      }
      p.globalAlpha = 1;

      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter';
      const rays = ease((t - 3.5) / 2), len = Math.max(w, h);
      for (let i = 0; i < 18; i++) { // Lichtstrahlen
        const a = i / 18 * TAU + t * .12, beam = g.createRadialGradient(cx, cy, 0, cx, cy, len * .7);
        beam.addColorStop(0, `rgba(255,180,80,${.11 * rays})`); beam.addColorStop(1, 'rgba(255,120,40,0)');
        g.fillStyle = beam; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, len, a, a + .09 + (i % 3) * .03); g.fill();
      }
      const streak = g.createLinearGradient(0, 0, w, 0), glow = ease(t / 2) * (t < 4 ? 1 : .4);
      streak.addColorStop(0, 'rgba(80,130,255,0)'); streak.addColorStop(.5, `rgba(220,235,255,${glow})`); streak.addColorStop(1, 'rgba(80,130,255,0)');
      g.fillStyle = streak; g.fillRect(0, cy - 1.5, w, 3); g.globalAlpha = .25; g.fillRect(0, cy - 9, w, 18); g.globalAlpha = 1;
      for (const at of [.1, 4.6, 8.5, 14.95, 16.4]) { // Schockringe
        const k = (t - at) / 1.3;
        if (k < 0 || k > 1) continue;
        g.strokeStyle = `rgba(255,215,140,${1 - k})`; g.lineWidth = 2 + 16 * (1 - k);
        g.beginPath(); g.ellipse(cx, cy, k * w * .75, k * w * .3, 0, 0, TAU); g.stroke();
      }
      g.drawImage(trail, 0, 0, w, h);
      sg.clearRect(0, 0, soft.width, soft.height); sg.drawImage(trail, 0, 0, soft.width, soft.height);
      g.globalAlpha = .85; g.drawImage(soft, 0, 0, w, h); g.globalAlpha = 1; // Bloom
      g.globalCompositeOperation = 'source-over';

      gold('LEGIT DICE', Math.min(h * .3, w * .145) * (1 + t * .008), cy, Math.min((t - 4.4) * 1.3, (8.7 - t) * 4), (t - 5.3) / 2);
      gold(de ? 'PRÄSENTIERT' : 'PRESENTS', Math.min(h * .045, w * .045), cy + S * .2, Math.min((t - 6) * 2, (8.5 - t) * 4), -1);
      if (t > 8.6 && t < 10.2) { // Riesenwürfel fliegt in die Kamera
        const k = (t - 8.6) / 1.6;
        g.globalAlpha = Math.min(1, (1 - k) * 4);
        die(g, cx, cy, S * (.02 + k * k * .75), t * 3, t * 4, 1);
        g.globalAlpha = 1;
      }
      if (t > 10.2 && t < 15) { // sechs Farbwürfel kreisen in 3D
        const close = ease((t - 13.9) / 1);
        HUES.map((hue, i) => ({hue, i, a:i / 6 * TAU + t * 1.1 + close * 4})).sort((m, n) => Math.sin(m.a) - Math.sin(n.a)).forEach(({hue, i, a}) => {
          const k = ease((t - 10.2 - i * .2) / 1.1);
          if (k) die(g, cx + Math.cos(a) * w * .34 * (1 - close), cy + Math.sin(a) * S * .25 * (1 - close), S * .06 * k * (1 + .35 * Math.sin(a)), t * 1.7 + i, t * 2.1 + i, .6, hue);
        });
        gold(de ? '6 FARBEN' : '6 COLOURS', Math.min(h * .08, w * .07), cy, Math.min((t - 11.2) * 2, (13.8 - t) * 3), (t - 11.8) / 1.6);
      }
      gold('2027', Math.min(h * .3, w * .36), cy, (t - 16.2) * 2, (t - 16.8) / 1.3);
      gold(greet, Math.min(h * .07, w * .06), cy + S * .24, (t - 17.2) * 2, (t - 17.8) / 1.3);

      const bar = h * .09 * ease(t / .9);
      g.fillStyle = '#000'; g.fillRect(0, 0, w, bar); g.fillRect(0, h - bar, w, bar);
      const flash = Math.max(1 - t / .8, 1 - Math.abs(t - 14.95) / .35, (t - 19.5) / .5);
      if (flash > 0) { g.fillStyle = `rgba(255,240,205,${Math.min(.85, flash)})`; g.fillRect(0, 0, w, h); }
      requestAnimationFrame(frame);
    };
    frame();
  }

  function start() {
    target = TEST ? Date.now() : new Date(2027, 0, 1).getTime();
    const left = target - Date.now();
    if (left <= -SHOW - INTRO || left > 864e5) return; // nur an Silvester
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
    if (SHOW_TEST) { party(); return; }
    tick();
  }

  function tick() {
    const left = target - Date.now();
    sync();
    if (left <= -SHOW - INTRO) { soundBtn?.remove(); fx?.stop(); return box.remove(); } // Tab hat geschlafen
    if (left <= 0) {
      if (left > -INTRO) { intro(); return setTimeout(tick, 25); }
      if (TEST) { stopMusic?.(); box.remove(); return; }
      target += INTRO; // die Show beginnt nach dem Intro
      return party();
    }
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
        if (n <= 3) s.quake(8 + (4 - n) * 6);
        let spin = 0;
        s.onPaint((g, dt) => {
          const k = Math.min(1, Math.max(0, 1 - (target - Date.now()) / FINALE));
          const cx = s.w / 2, cy = s.h * .42;
          spin += (.008 + k * k * .09) * dt;
          die(g, cx, cy, s.S * (.02 + .25 * k * k), spin, spin * 1.37, .3 + k);
          for (let j = 0; j < 1 + k * 5; j++) { // Funken werden angesaugt
            const a = R() * TAU, r = s.S * (.35 + R() * .3), v = s.S * .011;
            s.add(cx + Math.cos(a) * r, cy + Math.sin(a) * r, -(Math.cos(a) + Math.sin(a) * .6) * v, -(Math.sin(a) - Math.cos(a) * .6) * v, R() < .7 ? 0 : 5, 26, .98, 0, 1.6);
          }
        });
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
        {duration:400, delay:(i % 8) * 15, easing:'cubic-bezier(.5,0,.9,.6)', fill:'forwards'}));
    });
  }

  // Live-Show ab 0 Uhr: Würfel-Supernova, Würfel-Meteore, Drohnenshow, Finale
  function party() {
    showStarted = true;
    collapse();
    const s = stage(), {w, h, S, sea, num, year, hello, cv, front} = s;
    num.style.display = 'none';
    const big = ['peony','willow','ring','crackle','palm'], any = () => big[R() * 5 | 0];
    let fired, spin = 0, waves = [], meteors = [], texts = {};
    const de = window.LEGIT_LANG === 'de';
    const add = (css, parent = box) => { const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;right:0;pointer-events:none;' + css; parent.append(el); return el; };
    for (const side of ['top', 'bottom'])
      add(`${side}:0;height:7vh;background:#000`).animate([{height:0}, {height:'7vh'}], {duration:450, easing:'cubic-bezier(.7,0,.2,1)'});
    const caption = add('bottom:12vh;font:700 min(6vw,34px) Cinzel,Georgia,serif;color:#ffeac0;text-shadow:0 0 24px #ffab3d;opacity:0;padding:0 12px');
    const say = (german, english) => {
      caption.textContent = de ? german : english;
      caption.animate([{opacity:0, letterSpacing:'.6em', filter:'blur(12px)'}, {opacity:1, letterSpacing:'.2em', filter:'blur(0)', offset:.25},
        {opacity:1, letterSpacing:'.16em', offset:.8}, {opacity:0, letterSpacing:'.12em', filter:'blur(8px)'}], {duration:1000, easing:'ease-out'});
    };
    const chapters = {32:['Die Würfel fallen', 'The dice are falling'], 64:['Tausend Lichter', 'A thousand lights'],
      128:['Abflug ins neue Jahr', 'Warp into the new year'], 160:['Deine Glücksgalaxie', 'Your lucky galaxy'], 196:['Das große Finale', 'The grand finale']};

    // Warpflug durch Sterne und Lichtportale
    const stars = Array.from({length:420}, () => ({x:R() * 2 - 1, y:R() * 2 - 1, z:R()}));
    const warp = (g, k, dt) => {
      const cx = w / 2, cy = h * .45, speed = .004 + .022 * Math.sin(Math.PI * k);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const o of stars) {
        const old = o.z;
        o.z -= speed * dt;
        if (o.z <= .04) { o.z = 1; o.x = R() * 2 - 1; o.y = R() * 2 - 1; continue; }
        g.strokeStyle = o.x > 0 ? '#cfe0ff' : '#ffe2b0'; g.lineWidth = (1 - o.z) * 3;
        g.beginPath(); g.moveTo(cx + o.x / (old + speed * 4) * w * .3, cy + o.y / (old + speed * 4) * h * .3);
        g.lineTo(cx + o.x / o.z * w * .3, cy + o.y / o.z * h * .3); g.stroke();
      }
      for (let i = 0; i < 6; i++) { // Portale
        const z = 1 - ((k * 9 + i / 6) % 1), r = S * .09 / (z + .06);
        for (const [width, alpha] of [[14, .12], [3, .8]]) {
          g.strokeStyle = `rgba(255,190,90,${alpha * (1 - z)})`; g.lineWidth = width;
          g.beginPath(); g.arc(cx, cy, r, spin + i, spin + i + TAU * .82); g.stroke();
        }
      }
      g.globalCompositeOperation = 'source-over';
      die(g, cx + Math.sin(spin) * S * .05, cy + Math.cos(spin * 1.3) * S * .04, S * .07, spin * 2, spin * 2.6, .8);
    };

    // Spiralgalaxie, fällt am Ende in den Würfel zusammen
    const galaxy = Array.from({length:1600}, (_, i) => {
      const r = R() ** .7;
      return {r, a:(i % 4) * TAU / 4 + r * 5 + (R() - .5) * .7, y:(R() - .5) * .12 * (1 - r), c:['#fff3d0','#ffc25e','#8fb4ff','#ff6a5a'][R() * 4 | 0]};
    });
    const milky = (g, k) => {
      const cx = w / 2, cy = h * .45, size = Math.max(S * .55, w * .42) * Math.min(1, k * 3) * (k > .8 ? Math.max(0, (1 - k) / .2) ** 2 : 1);
      const turnA = spin * .5 + (k > .8 ? (k - .8) ** 2 * 200 : 0);
      g.globalCompositeOperation = 'lighter';
      for (const o of galaxy) {
        const a = o.a + turnA * (1.4 - o.r), z = Math.sin(a) * o.r;
        g.fillStyle = o.c; g.globalAlpha = .5 + .5 * R();
        const d = 1.5 + (z + 1) * 1.1;
        g.fillRect(cx + Math.cos(a) * o.r * size, cy + (z * .42 + o.y) * size, d, d);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      die(g, cx, cy, S * (.05 + .14 * k * k), spin * (1 + k * 3), spin * (1.4 + k * 4), .4 + k);
    };
    const shock = (x, y) => waves.push({x, y, r:0});

    // Die große Explosion: Feuerball in alle Richtungen
    const nova = (x, y) => {
      shock(x, y); s.quake(45);
      for (let i = 0; i < 700; i++) {
        const a = R() * TAU, v = S * (.008 + R() ** .5 * .03);
        s.add(x, y, Math.cos(a) * v, Math.sin(a) * v, [0,0,5,2][R() * 4 | 0], 50 + R() * 90, .955, .035, 2.6, .15);
      }
      for (let i = 0; i < 6; i++) s.boom(x + Math.cos(i) * S * .25, y + Math.sin(i) * S * .18, i % 2 ? 'crackle' : 'willow', i % 2 ? 1 : 0);
    };

    // Drohnen: bilden Weltkugel, Würfel und Schrift
    const drones = Array.from({length:Math.min(520, w / 2 | 0) + 80}, () => ({x:R() * w, y:sea}));
    const cube = [];
    for (let a = 0; a < 3; a++) for (const u of [-1, 1]) for (const v of [-1, 1]) for (let i = 0; i < 16; i++) {
      const q = [u, v]; q.splice(a, 0, i / 8 - 1); cube.push([...q, 0]);
    }
    FACES.forEach(([n, u, v], f) => PIPS[f].forEach(j => {
      for (let t = 0; t < 5; t++) cube.push([...[0,1,2].map(c => n[c] + u[c] * ((j % 3 - 1) * .5 + Math.cos(t * 1.26) * .1) + v[c] * (((j / 3 | 0) - 1) * .5 + Math.sin(t * 1.26) * .1)), 1]);
    }));
    const globe = drones.map((_, i) => { const y = 1 - 2 * (i + .5) / drones.length, r = Math.sqrt(1 - y * y); return [r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4), i % 9 ? 0 : 1]; });
    const solid = (pts, i, scale, ax, ay) => {
      const q = pts[i % pts.length], r = turn(q, ax, ay), k = 5 / (5 - r[2]);
      return [w / 2 + r[0] * scale * k, h * .38 + r[1] * scale * k, q[3]];
    };
    const drone = (g, b, dt) => {
      const d = b - 64; // Drohnenshow von Schlag 64 bis 128
      const text = d < 20 ? null : d >= 36 && d < 50 ? 'LEGIT DICE' : d >= 50 ? '2027' : null;
      if (text) texts[text] ||= s.sample(text);
      g.globalCompositeOperation = 'lighter';
      drones.forEach((o, i) => {
        let t;
        if (text) { const pts = texts[text]; t = pts[i * pts.length / drones.length | 0]; }
        else if (d < 12) t = solid(globe, i, S * .27, .35, spin);
        else t = solid(cube, i, S * .17, spin * .8, spin);
        const e = 1 - .9 ** dt;
        o.x += (t[0] - o.x) * e; o.y += (t[1] - o.y) * e;
        g.fillStyle = t[2] ? '#ff5a4a' : '#ffd27a';
        g.globalAlpha = .18; g.beginPath(); g.arc(o.x, o.y, 6, 0, TAU); g.fill();
        g.globalAlpha = 1; g.fillStyle = t[2] ? '#ffb0a0' : '#fff3d0'; g.fillRect(o.x - 1.5, o.y - 1.5, 3, 3);
      });
      g.globalCompositeOperation = 'source-over';
    };

    s.onPaint((g, dt) => {
      const b = Math.max(0, (Date.now() - target) / SHOW * SHOW_STEPS);
      spin += .022 * dt;
      // Suchscheinwerfer
      if (b < 64 || b >= 192) {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const x = w * (.1 + i * .2), a = -Math.PI / 2 + Math.sin(b * .2 + i * 1.9) * .55, len = h;
          const gr = g.createLinearGradient(x, sea, x + Math.cos(a) * len, sea + Math.sin(a) * len);
          gr.addColorStop(0, 'rgba(190,210,255,.22)'); gr.addColorStop(1, 'rgba(190,210,255,0)');
          g.fillStyle = gr; g.beginPath(); g.moveTo(x, sea);
          for (const o of [-.045, .045]) g.lineTo(x + Math.cos(a + o) * len, sea + Math.sin(a + o) * len);
          g.fill();
        }
        g.globalCompositeOperation = 'source-over';
      }
      // Würfel-Meteore schlagen im Wasser ein
      meteors = meteors.filter(m => {
        m.x += m.vx * dt; m.y += m.vy * dt; m.vy += .12 * dt;
        for (let i = 0; i < 4; i++) s.add(m.x + (R() - .5) * m.size, m.y + (R() - .5) * m.size, (R() - .5) * 2, -R() * 2, R() < .6 ? 0 : 2, 20 + R() * 25, .95, .02, 3, .2);
        die(g, m.x, m.y, m.size, spin * 4 + m.size, spin * 3, .8);
        if (m.y < sea) return true;
        s.fountain(m.x, 0); s.fountain(m.x, 1); s.boom(m.x, sea - S * .08, 'ring', 1, .8); shock(m.x, sea); s.quake(22);
        return false;
      });
      if (b >= 64 && b < 128) drone(g, b, dt);
      if (b >= 128 && b < 192) { // Weltall: blendet über die Stadt
        g.fillStyle = `rgba(2,3,14,${Math.min(.97, (b - 128) / 3, (192 - b) / 2)})`; g.fillRect(0, 0, w, h);
        if (b < 160) warp(g, (b - 128) / 32, dt); else milky(g, (b - 160) / 32);
      }
      // Finale: der Riesenwürfel kehrt zurück, wächst und explodiert bei Schlag 152
      if (b >= 192 && b < 216) {
        const k = (b - 192) / 24;
        die(g, w / 2, sea - (sea - h * .4) * Math.min(1, k * 2), S * (.08 + .18 * k), spin * (1 + k * 5), spin * (2 + k * 6), .5 + k);
      }
      waves = waves.filter(o => (o.r += S * .035 * dt) < S * 1.3);
      for (const o of waves) {
        g.strokeStyle = `rgba(255,225,170,${1 - o.r / (S * 1.3)})`; g.lineWidth = 3 + 14 * (1 - o.r / (S * 1.3));
        g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.stroke();
      }
    });

    s.onFrame(() => {
      sync();
      const b = Math.max(0, (Date.now() - target) / SHOW * SHOW_STEPS);
      const currentBeat = Math.min(SHOW_STEPS - 1, Math.floor(b));
      box.style.background = b < 6 ? 'transparent' : ''; // Seite fällt sichtbar auseinander
      const title = (b >= 3 && b < 28) || b >= 217;
      if ((year.style.visibility === 'hidden') === title) {
        year.style.visibility = hello.style.visibility = title ? '' : 'hidden';
        if (title) for (const el of [year, hello]) el.animate([{opacity:0, scale:3}, {opacity:1, scale:1}], {duration:250, easing:'cubic-bezier(.2,.9,.3,1)'});
      }
      if (currentBeat === fired) return;
      const from = fired === undefined ? currentBeat : Math.max(fired + 1, currentBeat - 4);
      for (let beat = from; beat <= currentBeat; beat++) {
        const act = Math.min(6, beat / 32 | 0), p = beat - act * 32;
        const first = fired === undefined;
        fired = beat;
        if (chapters[beat]) say(...chapters[beat]);
        if (beat === 192) { nova(w / 2, h * .45); caption.style.zIndex = 1; }
        if (first && b < 4) { nova(w / 2, h * .42); [.05,.28,.72,.95].forEach(x => s.fountain(w * x, 0)); }
        if (act === 0 && p > 3) { s.rocket(any()); if (p % 4 === 0) { s.rocket('peony'); shock(w * R(), h * .3); } }
        if (act === 1) {
          if (p % 4 === 0 && p < 30) {
            const left = p % 8 === 0;
            meteors.push({x:left ? -40 : w + 40, y:h * R() * .15, vx:(left ? 1 : -1) * w / (90 + R() * 40), vy:h * .002, size:S * (.035 + R() * .02)});
          }
          if (p % 2 === 0) s.rocket(p % 4 ? 'palm' : 'willow', undefined, undefined, 1.1, 0);
        }
        if ((act === 2 || act === 3) && p % 4 === 0) { s.fountain(w * .04, 0, .08); s.fountain(w * .96, 0, -.08); }
        if (act === 3 && p >= 24) { s.rocket(any()); s.rocket(any()); }
        if (act === 3 && p === 31) shock(w / 2, h * .36);
        if (act === 6) {
          if (p === 24) nova(w / 2, h * .4);
          s.rocket(any()); s.rocket(any(), undefined, undefined, p >= 16 ? 1.3 : 1);
          if (p >= 24) s.rocket('willow', undefined, h * (.08 + R() * .2), 1.4, 0);
          if (p % 2 === 0) s.fountain(w * (.1 + (p % 16) / 20), 0);
        }
      }
    });
    // Ausblenden innerhalb der Showdauer
    setTimeout(() => {
      soundBtn?.remove();
      const fade = Math.max(0, Math.min(700, target + SHOW - Date.now()));
      box.animate([{opacity:1}, {opacity:0}], {duration:fade, fill:'forwards'})
        .onfinish = () => { s.stop(); box.remove(); };
      box.style.pointerEvents = 'none';
      falls.forEach(a => { a.effect.updateTiming({delay:0, duration:fade}); a.reverse(); a.onfinish = () => a.cancel(); });
    }, Math.max(0, target + SHOW - 700 - Date.now()));
  }

  // erst starten, wenn der Ladebildschirm weg ist
  const wait = () => document.documentElement.classList.contains('ld-lock') ? setTimeout(wait, 100) : start();
  wait();
})();
