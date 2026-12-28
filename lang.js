// Sprache: eigene Wahl > Land aus der IP (Worker /geo) > Browsersprache. /de, /en … bleiben wie sie sind.
(function () {
  var H = ['de','en','fr','es','tr']; // eigene Übersetzungen, alle anderen: Google Übersetzer
  var L = H.concat('af sq am ar hy az eu be bn bs bg ca ceb ny co hr cs da nl eo et tl fi fy gl ka el gu ht ha haw he hi hmn hu is ig id ga it ja jv kn kk km rw ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no or ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so su sw sv tg ta tt te th tk uk ur ug uz vi cy xh yi yo zu zh-CN zh-TW'.split(' '));
  var C = {};
  ('de:DE AT CH LI|en:US GB AU NZ IE ZA NG KE GH SG CA JM TT|fr:FR BE MC SN CI CM CD ML BF NE TG BJ GA|es:ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR|tr:TR|'+
   'ar:SA AE EG IQ JO KW LB LY MA DZ TN OM QA BH SY YE SD PS|pt:PT BR AO MZ CV|ru:RU KZ|be:BY|it:IT SM VA|nl:NL SR|pl:PL|uk:UA|cs:CZ|sk:SK|hu:HU|ro:RO MD|bg:BG|el:GR CY|sq:AL XK|sr:RS ME|hr:HR|bs:BA|sl:SI|mk:MK|'+
   'da:DK|sv:SE|no:NO|fi:FI|is:IS|et:EE|lv:LV|lt:LT|lb:LU|mt:MT|ka:GE|hy:AM|az:AZ|uz:UZ|tk:TM|ky:KG|tg:TJ|mn:MN|fa:IR|ps:AF|ur:PK|hi:IN|bn:BD|ne:NP|si:LK|my:MM|th:TH|lo:LA|km:KH|vi:VN|id:ID|ms:MY BN|tl:PH|zh-CN:CN|zh-TW:TW HK MO|ja:JP|ko:KR|he:IL|am:ET|so:SO|sw:TZ UG|rw:RW|mg:MG|ht:HT')
    .split('|').forEach(function (g) { var p = g.split(':'); p[1].split(' ').forEach(function (c) { C[c] = p[0]; }); });
  var MULTI = ['CH','BE','CA','LU','IN','ZA','SG']; // mehrsprachige Länder: Browsersprache zuerst
  function norm(x) {
    x = String(x || '');
    if (/^zh/i.test(x)) return /TW|HK|MO|Hant/i.test(x) ? 'zh-TW' : 'zh-CN';
    x = x.slice(0, x.indexOf('-') > 0 ? x.indexOf('-') : x.length).toLowerCase();
    return ({nb:'no', nn:'no', fil:'tl', iw:'he'})[x] || x;
  }
  function name(l) { try { return new Intl.DisplayNames([l], {type:'language'}).of(l); } catch (e) { return l; } }
  var page = /verify\.html$/.test(location.pathname) ? 'verify.html' : '';
  function go(l) { location.replace('/' + l + '/' + page + location.search + location.hash); }
  function saved(v) { try { if (v) localStorage.setItem('legitLang', v); return localStorage.getItem('legitLang'); } catch (e) { return null; } }
  var lang = window.LEGIT_LANG;
  if (!lang) {
    if (location.protocol === 'file:' || /bot|crawl|spider/i.test(navigator.userAgent)) return;
    if (L.indexOf(saved()) >= 0) return go(saved());
    var browser = norm(navigator.language || 'en');
    var fallback = L.indexOf(browser) >= 0 ? browser : 'en';
    var base = '';
    var s = document.createElement('script'); s.src = '/config.js';
    s.onload = function () {
      fetch(window.LEGIT_WORKER_URL + '/geo', {signal: AbortSignal.timeout(2000)})
        .then(function (r) { return r.json(); })
        .then(function (d) { go(!d.country || (MULTI.indexOf(d.country) >= 0 && L.indexOf(browser) >= 0) ? fallback : (C[d.country] || fallback)); })
        .catch(function () { go(fallback); });
    };
    s.onerror = function () { go(fallback); };
    document.head.appendChild(s);
    return;
  }
  function google_() {
    var g = ({he:'iw', jv:'jw'})[lang] || lang;
    document.cookie = 'googtrans=/en/' + g + '; path=/';
    // Codes und Namen nicht übersetzen
    document.querySelectorAll('.verify-id, #q, .legit-dice-footer').forEach(function (e) { e.classList.add('notranslate'); });
    var css = document.createElement('style');
    css.textContent = '.goog-te-banner-frame,.skiptranslate iframe,#gt{display:none!important}body{top:0!important}';
    document.head.appendChild(css);
    var box = document.createElement('div'); box.id = 'gt'; document.body.appendChild(box);
    window.googleTranslateElementInit = function () {
      new google.translate.TranslateElement({pageLanguage: 'en', autoDisplay: false}, 'gt');
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    document.body.appendChild(s);
    if (['ar','he','fa','ur','ps','sd','ug','yi'].indexOf(lang) >= 0)
      document.querySelectorAll('.info-boxes').forEach(function (e) { e.dir = 'rtl'; });
  }
  document.addEventListener('DOMContentLoaded', function () {
    var sel = document.createElement('select');
    sel.className = 'notranslate';
    sel.setAttribute('aria-label', 'Language');
    sel.style.cssText = 'display:block;position:relative;z-index:2;margin:20px auto;padding:10px 14px;border-radius:12px;font-size:15px';
    L.forEach(function (l) { sel.add(new Option(name(l), l, false, l === lang)); });
    sel.onchange = function () { saved(sel.value); go(sel.value); };
    var foot = document.querySelector('.legit-dice-footer');
    if (foot) foot.before(sel); else (document.querySelector('main') || document.body).appendChild(sel);
    fetch('/i18n.json').then(function (r) { return r.json(); }).then(function (all) {
      var map = all[lang] || all.en;
      function tr(node) {
        var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), t = node.nodeType === 3 ? node : w.nextNode();
        for (; t; t = w.nextNode()) {
          var k = t.nodeValue.trim();
          if (Object.prototype.hasOwnProperty.call(map, k) && map[k] !== k) t.nodeValue = t.nodeValue.replace(k, map[k]);
        }
      }
      tr(document.body);
      new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(tr); }); })
        .observe(document.body, {childList: true, subtree: true});
      if (H.indexOf(lang) < 0) google_(); // erst nach unserer Übersetzung ins Englische
    });
  });
})();
