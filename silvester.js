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
  let ac, gain, buf, src, soundBtn, unlockedAt = 0;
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
      unlockedAt = Date.now();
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
    #sv .sv-t{padding:8px 16px 5px;border-radius:99px;background:rgba(10,10,20,.85);border:2px solid #f5c542;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}
    #sv.big{inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(8,6,18,.82)}
    #sv .die span{display:inline-block}
    #sv .sv-t{display:inline-block;transition:font-size 1s,padding 1s}
    #sv.sv-in .sv-t{font-size:28px;padding:12px 22px 8px;box-shadow:0 0 30px #f5c542}
    #sv .die{width:min(62vw,320px);aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:18%;border:10px solid #fff;font-size:min(34vw,180px);text-shadow:0 6px 0 rgba(0,0,0,.35);box-shadow:0 0 80px currentColor}
    #sv canvas{position:absolute;inset:0;width:100%;height:100%}
    #sv.party{background:rgba(8,6,18,.7);cursor:pointer}
    #sv .sv-x{position:absolute;top:12px;right:12px;width:44px;height:44px;margin:0;padding:0;border-radius:50%;border:2px solid #fff;background:rgba(0,0,0,.5);color:#fff;font-size:20px;cursor:pointer}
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
      const text = `🎆 ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}`;
      if (!box.firstChild) box.innerHTML = '<div class="sv-t"></div>';
      if (box.firstChild.textContent !== text) box.firstChild.textContent = text;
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

  // Live-Show ab 0 Uhr: 5 Szenen zu je 32 Schlägen. Läuft nach echter Uhrzeit, alle sehen dasselbe.
  function party() {
    collapse();
    box.className = 'big party';
    box.innerHTML = `<canvas></canvas><h2 class="y">2027</h2><h2 class="g">${greet}</h2><button class="sv-x" aria-label="Close">✕</button>`;
    const [cv, big, hello, x] = box.children;
    const g = cv.getContext('2d'), w = cv.width = innerWidth, h = cv.height = innerHeight;
    const R = Math.random, pick = () => COLORS[R() * 6 | 0], lucky = pick();
    const PIPS = [[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
    const die = (px, py, s, c, rot, n) => {
      g.save(); g.translate(px, py); g.rotate(rot);
      g.fillStyle = c; g.strokeStyle = g.shadowColor = '#fff'; g.lineWidth = Math.max(1, s * .06);
      g.beginPath();
      g.roundRect ? g.roundRect(-s / 2, -s / 2, s, s, s * .18) : g.rect(-s / 2, -s / 2, s, s);
      g.fill(); g.stroke();
      g.fillStyle = '#fff';
      for (const i of PIPS[n]) { g.beginPath(); g.arc((i % 3 - 1) * s * .26, ((i / 3 | 0) - 1) * s * .26, s * .08, 0, 7); g.fill(); }
      g.restore();
    };
    const rain = Array.from({length:36}, () => ({x:R() * w, off:R() * 2000, v:.12 + R() * .2, s:24 + R() * 40, c:pick(), n:R() * 6 | 0}));
    // Punkte, aus denen die Würfel "2027" bilden
    const m = document.createElement('canvas').getContext('2d');
    m.canvas.width = w; m.canvas.height = h;
    m.font = `${Math.min(w * .34, 300)}px 'Luckiest Guy',Impact,sans-serif`;
    m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText('2027', w / 2, h * .36);
    const data = m.getImageData(0, 0, w, h).data, gap = Math.max(8, w / 90 | 0), dots = [];
    for (let py = 0; py < h; py += gap) for (let px = 0; px < w; px += gap)
      if (data[(py * w + px) * 4 + 3] > 128) dots.push({x:px, y:py, sx:R() * w, sy:R() * h, c:pick()});

    let bits = [], fired, frame, over = false, timer;
    const burst = () => {
      const px = w * (.1 + R() * .8), py = h * (.08 + R() * .55), c = pick();
      for (let k = 0; k < 60; k++) {
        const a = R() * 7, v = 2 + R() * 5;
        bits.push({x:px, y:py, c, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:70});
      }
    };
    const draw = () => {
      const T = Date.now() - target, b = T / BEAT, beat = Math.floor(b);
      const scene = Math.min(4, b / 32 | 0), p = b - scene * 32, hit = 1 - (b - beat);
      g.clearRect(0, 0, w, h);
      box.style.background = b < 6 ? 'transparent' : '';
      big.style.visibility = scene === 0 && b >= 6 ? '' : 'hidden';
      hello.style.visibility = (scene === 0 && b >= 6) || (scene === 4 && p > 8) ? '' : 'hidden';
      if (beat !== fired) {
        fired = beat;
        if (scene === 0 || (scene === 1 && beat % 4 === 0) || (scene === 2 && p > 8) || (scene === 4 && beat % 2 === 0)) burst();
        if (scene === 3) { burst(); burst(); }
      }
      if (scene === 1) // Würfelregen
        for (const d of rain) die(d.x, (T * d.v + d.off) % (h + 160) - 80, d.s * (1 + hit * .2), d.c, T * d.v / 90, d.n);
      if (scene === 2) { // Glücksfarbe: Riesenwürfel rollt 8 Schläge und landet
        const rolling = p < 8, s = Math.min(w, h) * .45 * (1 + hit * .08);
        die(w / 2, h * .42, s, rolling ? COLORS[(b * 2 | 0) % 6] : lucky, rolling ? (8 - p) ** 2 * .2 : 0, rolling ? (b * 4 | 0) % 6 : 5);
        if (!rolling) {
          g.fillStyle = '#fff'; g.textAlign = 'center';
          g.font = `${Math.min(w * .12, 70)}px 'Luckiest Guy',system-ui`;
          g.fillText('🍀 2027 🍀', w / 2, h * .42 + s * .85);
        }
      }
      if (scene === 3) // Scheinwerfer (ohne Blitzen)
        for (let i = 0; i < 6; i++) {
          const px = w * (i + .5) / 6, a = Math.sin(b * Math.PI / 4 + i) * .6;
          g.globalAlpha = .22; g.fillStyle = COLORS[i];
          g.beginPath(); g.moveTo(px, h);
          g.lineTo(px + Math.sin(a - .08) * h * 1.4, h - Math.cos(a) * h * 1.4);
          g.lineTo(px + Math.sin(a + .08) * h * 1.4, h - Math.cos(a) * h * 1.4);
          g.fill(); g.globalAlpha = 1;
        }
      if (scene === 4) { // Würfel fliegen zu "2027" zusammen
        const k = 1 - (1 - Math.min(1, p / 8)) ** 3;
        for (const d of dots) die(d.sx + (d.x - d.sx) * k, d.sy + (d.y - d.sy) * k, gap * (.85 + hit * .25), d.c, (1 - k) * 8, 0);
      }
      bits = bits.filter(q => q.life-- > 0);
      for (const q of bits) {
        q.x += q.vx; q.y += q.vy; q.vx *= .97; q.vy = q.vy * .97 + .08;
        g.globalAlpha = q.life / 70; g.fillStyle = q.c; g.fillRect(q.x, q.y, 7, 7);
      }
      g.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    const end = () => { // Ausblenden, Seite setzt sich wieder zusammen
      if (over) return;
      over = true;
      clearTimeout(timer);
      if (ac) {
        const t = ac.currentTime;
        if (src && target + SHOW - Date.now() > 1400) { // früher geschlossen
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(gain.gain.value, t);
          gain.gain.linearRampToValueAtTime(0, t + 1.2);
          src.stop(t + 1.3);
        }
        soundBtn.remove();
      }
      box.animate([{opacity:1}, {opacity:0, transform:'scale(1.15)'}], {duration:1250, fill:'forwards'})
        .onfinish = () => { cancelAnimationFrame(frame); box.remove(); };
      box.style.pointerEvents = 'none';
      falls.forEach(a => { a.effect.updateTiming({delay:0, duration:1250}); a.reverse(); a.onfinish = () => a.cancel(); });
    };
    x.onclick = end;
    timer = setTimeout(end, Math.max(0, target + SHOW - Date.now()));
    draw();
  }

  // erst starten, wenn der Ladebildschirm weg ist
  const wait = () => document.documentElement.classList.contains('ld-lock') ? setTimeout(wait, 100) : start();
  wait();
})();
