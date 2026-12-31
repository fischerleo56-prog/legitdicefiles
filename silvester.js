/* Legit Dice – Silvester-Countdown. Test: /silvester-test */
(() => {
  'use strict';
  const TEST = !!window.SILVESTER_TEST;
  // Song: Drop bei 29,95 s = 0:00:00. Alles rechnet in Taktschlägen.
  const BEAT = 501.5, DROP = 29950, SONG = 47255;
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
    if (pos >= SONG / 1000) { soundBtn.remove(); return; }
    if (src || !buf || ac.state !== 'running' || pos < -3) return;
    const t = ac.currentTime, zero = t - pos, end = zero + SONG / 1000;
    const from = Math.max(t, zero);
    src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(gain);
    gain.gain.setValueAtTime(0, from); // einblenden
    gain.gain.linearRampToValueAtTime(1, Math.min(from + 1.5, end));
    if (end - 2.5 > from + 1.5) {      // ausblenden
      gain.gain.setValueAtTime(1, end - 2.5);
      gain.gain.linearRampToValueAtTime(0, end);
    }
    src.start(from, Math.max(0, pos));
  }

  // Puls auf jedem Taktschlag, solange der Song läuft
  function pulse(left) {
    const beat = Math.floor(-left / BEAT);
    if (beat === lastBeat || left > DROP || left <= 0) return;
    lastBeat = beat;
    const el = box.querySelector('.die span, .sv-t');
    if (el) el.animate([{transform:'scale(1.18)'}, {transform:'scale(1)'}], {duration:BEAT * .8, easing:'ease-out'});
  }

  function start() {
    target = TEST ? Date.now() + DROP + 2000 : new Date(2027, 0, 1).getTime();
    const left = target - Date.now();
    if (left <= 0 || left > 864e5) return; // nur an Silvester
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
    if (left <= -60000) { soundBtn?.remove(); return box.remove(); } // Tab hat geschlafen
    if (left <= 0) return party();
    if (left > FINALE) {
      const s = Math.ceil((left - FINALE > 0 ? left : 0) / 1000);
      const p = n => String(n).padStart(2, '0');
      const text = `🎆 ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}`;
      if (!box.firstChild) box.innerHTML = '<div class="sv-t"></div>';
      if (box.firstChild.textContent !== text) box.firstChild.textContent = text;
      box.classList.toggle('sv-in', left <= DROP); // Song-Start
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

  function party() {
    collapse();
    box.className = 'big party';
    box.style.background = 'transparent';
    box.innerHTML = '';
    let over = false, frame, timer, fired;
    const end = () => { // Ausblenden, Seite setzt sich wieder zusammen
      if (over) return;
      if (ac) {
        const t = ac.currentTime, left = (target - Date.now() + SONG - DROP) / 1000;
        if (src && left > 1.4) { // früher weggeklickt
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(gain.gain.value, t);
          gain.gain.linearRampToValueAtTime(0, t + 1.2);
          src.stop(t + 1.3);
        }
        soundBtn.remove();
      }
      over = true;
      clearTimeout(timer);
      box.animate([{opacity:1}, {opacity:0, transform:'scale(1.15)'}], {duration:1250, fill:'forwards'})
        .onfinish = () => { cancelAnimationFrame(frame); box.remove(); };
      box.style.pointerEvents = 'none';
      falls.forEach(a => { a.effect.updateTiming({delay:0, duration:1250}); a.reverse(); a.onfinish = () => a.cancel(); });
    };
    setTimeout(() => {
      if (over) return;
      box.style.background = '';
      box.innerHTML = `<canvas></canvas><h2 class="y">2027</h2><h2 class="g">${greet}</h2>`;
      const cv = box.querySelector('canvas'), g = cv.getContext('2d');
      const w = cv.width = innerWidth, h = cv.height = innerHeight;
      let bits = [];
      const draw = () => {
        const beat = Math.floor((Date.now() - target) / BEAT);
        if (beat !== fired) {
          fired = beat;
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
      box.onclick = () => { if (Date.now() - unlockedAt > 600) end(); };
      // Ende zusammen mit dem Song
      timer = setTimeout(end, Math.max(0, target + 32 * BEAT - Date.now()));
    }, 6 * BEAT);
  }

  // erst starten, wenn der Ladebildschirm weg ist
  const wait = () => document.documentElement.classList.contains('ld-lock') ? setTimeout(wait, 100) : start();
  wait();
})();
