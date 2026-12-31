/* Sprachwahl der Zockmix-Infoseite: steht nur in der Adresse (#de / #en) – keine Cookies, nichts wird gespeichert.
   Ohne Angabe: Sprache des Browsers. Links zu den anderen Seiten nehmen die Sprache mit.
   Suchmaschinen lesen mit englischem Browser ein (Googlebot: en-US). Sie bekommen die deutsche Hauptfassung, genau wie sie in der Datei steht,
   sonst steht die Seite in der deutschen Google-Suche mit englischem Titel (gemeldet am 31.12.2026). */
(function () {
  var D = document.documentElement;
  var suche = /(^|[^u])bot\b|google-|googleother|crawler|spider|bingpreview/i.test(navigator.userAgent || '');   /* [^u]: Handys der Marke Cubot sind keine Suchmaschine */
  function pick() { var h = (location.hash || '').slice(1); return h === 'de' || h === 'en' ? h : suche || /^de/i.test(navigator.language || '') ? 'de' : 'en'; }
  function set(l, push) {
    D.lang = l;
    document.title = D.getAttribute('data-t-' + l) || document.title;
    var b = document.querySelectorAll('.langsw button');
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', b[i].getAttribute('data-l') === l ? 'true' : 'false');
    var a = document.querySelectorAll('a[data-keep]');
    for (var j = 0; j < a.length; j++) a[j].setAttribute('href', a[j].getAttribute('data-keep') + '#' + l);
    if (push && location.hash !== '#' + l) history.replaceState(null, '', '#' + l);
  }
  D.lang = pick();
  document.addEventListener('DOMContentLoaded', function () {
    set(D.lang, false);
    var b = document.querySelectorAll('.langsw button');
    for (var i = 0; i < b.length; i++) b[i].addEventListener('click', function () { set(this.getAttribute('data-l'), true); });
  });
  window.addEventListener('hashchange', function () { set(pick(), false); });
})();
