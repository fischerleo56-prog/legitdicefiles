// Roter Wartungshinweis oben auf jeder Seite. Zum Entfernen: den Inhalt dieser Datei löschen.
(function () {
  var T = {
    de: 'Wartungsarbeiten: Funktionen, die über den Server laufen, funktionieren manchmal möglicherweise nicht.',
    en: 'Maintenance in progress: features that rely on the server may sometimes not work.',
    fr: 'Maintenance en cours : les fonctions liées au serveur peuvent parfois ne pas fonctionner.',
    es: 'Mantenimiento en curso: es posible que las funciones que dependen del servidor a veces no funcionen.',
    tr: 'Bakım çalışması: Sunucuya bağlı özellikler bazen çalışmayabilir.'
  };
  // Alle anderen Sprachen bekommen den englischen Text, Google Übersetzer übersetzt ihn mit der Seite.
  var lang = window.LEGIT_LANG || 'de';
  var box = document.createElement('div');
  box.setAttribute('role', 'alert');
  box.lang = T[lang] ? lang : 'en';
  box.textContent = '⚠️ ' + (T[lang] || T.en);
  box.style.cssText = 'display:block;width:100%;box-sizing:border-box;padding:10px 14px;background:#d60000;color:#fff;font:bold 16px/1.4 Arial,sans-serif;text-align:center;position:relative;z-index:1000';
  document.body.insertBefore(box, document.body.firstChild);
})();
