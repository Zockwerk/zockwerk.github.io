/* Zockmix – Webseite: Spiele-Wand aus js/spiele.js (Kachel-Bilder aus der App, img/kacheln.webp), Rubriken-Knöpfe, Kopfleiste.
   Keine Cookies, nichts wird gespeichert oder verschickt. */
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

  var top = document.querySelector('.top');
  if (top) {
    var on = false, tick = function () { var s = window.scrollY > 8; if (s !== on) { on = s; top.classList.toggle('line', s); } };
    window.addEventListener('scroll', tick, { passive: true }); tick();
  }
})();
