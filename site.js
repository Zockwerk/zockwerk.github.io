/* Zockmix – Webseite: Spiele-Wand aus js/spiele.js (Kachel-Bilder aus der App, img/kacheln.webp), Rubriken-Knöpfe, Spielszenen im
   Handy oben, Schaukasten „Mehr Spaß“, Kopfleiste. Keine Cookies, nichts wird gespeichert oder verschickt. */
(function () {
  document.documentElement.classList.add('js');
  var G = window.ZHG;
  function pos(el, n) {
    var c = G ? G.cols : 10, r = G ? G.rows : 8;
    el.style.backgroundPosition = ((n % c) / (c - 1) * 100) + '% ' + (Math.floor(n / c) / (r - 1) * 100) + '%';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  var tiles = document.querySelectorAll('.tile[data-n]');
  for (var i = 0; i < tiles.length; i++) pos(tiles[i], +tiles[i].getAttribute('data-n'));

  var wall = document.getElementById('wall'), tabs = document.getElementById('tabs');
  if (G && wall) {
    var h = '';
    for (var j = 0; j < G.games.length; j++) {
      var g = G.games[j];
      h += '<figure data-cat="' + esc(g[3]) + '"><span class="tile" data-k="' + g[4] + '"></span><figcaption><span lang="de">' + esc(g[1]) + '</span><span lang="en">' + esc(g[2]) + '</span></figcaption></figure>';
    }
    wall.innerHTML = h;
    var made = wall.querySelectorAll('.tile');
    for (var k = 0; k < made.length; k++) pos(made[k], +made[k].getAttribute('data-k'));
    if (tabs) {
      var btns = tabs.querySelectorAll('button'), figs = wall.querySelectorAll('figure');
      for (var b = 0; b < btns.length; b++) {
        var cat = btns[b].getAttribute('data-cat'), n = 0;
        for (var f = 0; f < figs.length; f++) if (!cat || figs[f].getAttribute('data-cat') === cat) n++;
        btns[b].querySelector('i').textContent = n;
        btns[b].addEventListener('click', function () {
          var want = this.getAttribute('data-cat');
          wall.classList.remove('short');
          for (var x = 0; x < btns.length; x++) btns[x].setAttribute('aria-selected', btns[x] === this ? 'true' : 'false');
          for (var y = 0; y < figs.length; y++) figs[y].classList.toggle('off', !!want && figs[y].getAttribute('data-cat') !== want);
          wall.classList.remove('fade'); void wall.offsetWidth; wall.classList.add('fade');
        });
      }
    }
  }

  var more = document.getElementById('showall');
  if (more && wall) more.addEventListener('click', function () { wall.classList.remove('short'); wall.classList.remove('fade'); void wall.offsetWidth; wall.classList.add('fade'); });

  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = function () { return document.documentElement.lang === 'en' ? 'en' : 'de'; };

  // ---------- Spielszenen im Handy oben (echte Aufnahmen aus der App, ohne Ton). Nur wenn Bewegung erwünscht ist und der
  // Datensparmodus aus ist – sonst bleibt das Standbild stehen. Deutsch und Englisch je ein Video (in den Spielen steht Text).
  var vid = document.querySelector('.vid');
  if (vid && !RM && !(navigator.connection && navigator.connection.saveData)) {
    var vlang = '', seen = false;
    var vload = function () {
      var l = lang(); if (l === vlang) return; vlang = l;
      var base = vid.getAttribute('data-' + l); vid.poster = base + '.jpg';
      while (vid.firstChild) vid.removeChild(vid.firstChild);
      var add = function (ext, type) { var e = document.createElement('source'); e.src = base + '.' + ext; e.type = type; vid.appendChild(e); };
      add('mp4', 'video/mp4'); vid.preload = 'auto'; vid.load(); if (seen) vplay();
    };
    var vplay = function () { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { }); };
    vload();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { for (var q = 0; q < es.length; q++) { seen = es[q].isIntersecting; if (seen) vplay(); else vid.pause(); } }, { threshold: 0.25 }).observe(vid);
    else { seen = true; vplay(); }
    new MutationObserver(vload).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } else if (vid) {
    var vstill = function () { vid.poster = vid.getAttribute('data-' + lang()) + '.jpg'; }; vstill();
    new MutationObserver(vstill).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  // ---------- Mehr Spaß: Schaukasten. Antippen zeigt den Bereich im Handy; bei Quer-Bereichen dreht sich das Handy.
  // Ohne JavaScript stehen alle Texte untereinander und das Handy zeigt Zocki.
  var show = document.getElementById('show');
  if (show) {
    var items = show.querySelectorAll('.alist li'), pane = document.getElementById('pane'), dev = document.getElementById('dev'), say = document.getElementById('say');
    var cur = 0, tok = 0;
    var file = function (id, l) { return 'img/mehr/' + id + '-' + (id === 'lern' ? 'de' : l) + '.webp'; };
    var slot = function (o) { return dev.querySelectorAll(o === 'l' ? '.li' : '.pi'); };
    var fit = function () { if (dev.offsetHeight) dev.style.setProperty('--k', Math.min(1, (pane.clientWidth - 24) / dev.offsetHeight).toFixed(3)); };
    var setSrc = function (imgs, id) { for (var i = 0; i < imgs.length; i++) { var f = file(id, imgs[i].getAttribute('lang')); if (imgs[i].getAttribute('src') !== f) imgs[i].setAttribute('src', f); } };
    var ready = function (imgs, cb) {
      var img = null, done = false, fin = function () { if (!done) { done = true; cb(); } };
      for (var i = 0; i < imgs.length; i++) if (imgs[i].getAttribute('lang') === lang()) img = imgs[i];
      if (!img || (img.complete && img.naturalWidth)) return fin();
      img.addEventListener('load', fin); img.addEventListener('error', fin); setTimeout(fin, 1200);
    };
    var tell = function (li) { if (say) say.innerHTML = '<h3>' + li.querySelector('.nm').innerHTML + '</h3>' + li.querySelector('.txt').innerHTML; };
    var warm = function (li) { if (li && !li.__w) { li.__w = 1; new Image().src = file(li.getAttribute('data-a'), lang()); } };
    var pick = function (i) {
      if (i === cur) return;
      var li = items[i], id = li.getAttribute('data-a'), o = li.getAttribute('data-o'), my = ++tok, imgs = slot(o), k;
      for (var j = 0; j < items.length; j++) { items[j].classList.toggle('on', j === i); items[j].querySelector('button').setAttribute('aria-expanded', j === i ? 'true' : 'false'); }
      pane.style.setProperty('--c', li.getAttribute('data-c')); tell(li); cur = i; warm(items[i + 1]);
      if (dev.getAttribute('data-o') === o) {
        for (k = 0; k < imgs.length; k++) imgs[k].classList.add('out');
        setTimeout(function () { if (my !== tok) return; setSrc(imgs, id);
          ready(imgs, function () { if (my !== tok) return; for (var m = 0; m < imgs.length; m++) imgs[m].classList.remove('out'); }); }, RM ? 0 : 160);
      } else {
        setSrc(imgs, id); for (k = 0; k < imgs.length; k++) imgs[k].classList.remove('out');
        ready(imgs, function () { if (my !== tok) return; fit(); dev.setAttribute('data-o', o); });
      }
    };
    for (var a = 0; a < items.length; a++) (function (i) {
      var b = items[i].querySelector('button');
      b.addEventListener('click', function () { pick(i); if (b.scrollIntoView && window.innerWidth <= 900) b.parentNode.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: RM ? 'auto' : 'smooth' }); });
      items[i].addEventListener('pointerenter', function () { warm(items[i]); });
      b.addEventListener('focus', function () { warm(items[i]); });
    })(a);
    tell(items[0]); fit(); window.addEventListener('resize', fit);
  }

  var top = document.querySelector('.top');
  if (top) {
    var on = false, tick = function () { var s = window.scrollY > 8; if (s !== on) { on = s; top.classList.toggle('line', s); } };
    window.addEventListener('scroll', tick, { passive: true }); tick();
  }
})();
