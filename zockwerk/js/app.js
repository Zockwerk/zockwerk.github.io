/* Zockwerk – die Zockmix-Werkstatt. Die ganze Oberfläche: eine Seite, fünf Reiter (Start, Fehler, Melden, Ideen, Helfer) und die Tipps.
   Daten: daten/*.js → window.ZH { posts, bugs, ideas, faq, helpers, guides, dev } – nur der Entwickler trägt dort ein.
   Aussehen (seit 26.12.2026): wie die Zockmix-Webseite zockwerk.github.io – helles Papier, Linien statt Kästen, echte Bilder aus der App (css/app.css).
   Symbole (js/icons.js) nur in der Leiste unten und in Knöpfen.
   Nichts wird verschickt: „Melden“ baut nur eine fertige E-Mail, die man selbst im E-Mail-Programm abschickt.
   Auf dem Handy gemerkt (localStorage, nur Bequemlichkeit, darf fehlen): Sprache, Entwurf, Helfer-Code, Lieblingsspiel, Likes, letzter Besuch. */
(() => {
  'use strict';
  const ZH = window.ZH || {}, C = window.ZHC, Z = window.ZHI, I = (k, c) => Z.i(k, c);
  const MAIL = 'zockmix.games@gmail.com';
  const INFO = 'https://zockwerk.github.io/';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('zmh-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('zmh-' + k, JSON.stringify(v)); } catch (e) { /* privat/voll – egal */ } },
    del(k) { try { localStorage.removeItem('zmh-' + k); } catch (e) { /* egal */ } }
  };
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const infoUrl = f => INFO + (f || '') + '#' + (EN ? 'en' : 'de');   // die große Zockmix-Seite, gleich in der richtigen Sprache

  // ---------- Sprache ----------
  let EN = (() => { const l = LS.get('lang', ''); return l ? l === 'en' : !/^de/i.test(navigator.language || 'de') && !/(^|[^u])bot\b|google-|googleother|crawler|spider|bingpreview/i.test(navigator.userAgent || ''); })();   // Suchmaschinen lesen mit englischem Browser ein und bekommen die deutsche Hauptfassung
  const T = (de, en) => (EN ? en : de);
  const F = (o, k) => (o && ((EN && o.en && o.en[k]) || (o.de && o.de[k]))) || '';
  const fmtDate = d => {
    if (!d) return '';
    const [y, m, t] = String(d).split('-').map(Number);
    return new Date(y, m - 1, t).toLocaleDateString(EN ? 'en-US' : 'de-DE', { day: 'numeric', month: EN ? 'short' : 'long', year: 'numeric' });
  };
  const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss');

  // ---------- Tabellen ----------
  // Bereiche: [Schlüssel, Deutsch, Englisch]
  const AREAS = [
    ['spiele', 'Spiele', 'Games'], ['zocki', 'Zocki', 'Zocki'], ['chillmix', 'Chillmix', 'Chillmix'], ['spukmix', 'Spukmix', 'Spukmix'], ['baumix', 'Baumix', 'Baumix'],
    ['burg', 'Insel-Wacht', 'Isle Guard'], ['beatmix', 'Beatmix', 'Beatmix'], ['malmix', 'Malmix', 'Malmix'], ['quizmix', 'Quizmix', 'Quizmix'], ['lernmix', 'Lernmix', 'Lernmix'],
    ['sim', 'Simulatoren', 'Simulators'], ['app', 'Startseite & Einstellungen', 'Home & settings'], ['sonst', 'Etwas anderes', 'Something else']
  ];
  const area = k => AREAS.find(a => a[0] === k) || AREAS[AREAS.length - 1];
  const areaName = k => { const a = area(k); return T(a[1], a[2]); };
  // Kachel-Bilder aus Zockmix (js/spiele.js + img/kacheln.webp, gemacht mit tools/kacheln.js): alle Spiele, Bereiche und Simulatoren
  const G = window.ZHG || { cols: 1, rows: 1, games: [], apps: [] };
  const GAMES = G.games.map(g => ({ id: g[0], de: g[1], en: g[2], cat: g[3], n: g[4] })), GAPPS = G.apps.map(g => ({ id: g[0], de: g[1], en: g[2], n: g[3] }));
  const tileOf = id => GAMES.find(g => g.id === id) || GAPPS.find(g => g.id === id);
  const tName = t => (t ? T(t.de, t.en) : '');
  const SIMS = ['handysim', 'pcsim', 'konsolensim'];
  const CATS = [['action', 'Renn- & Action-Spiele', 'Racing & Action Games'], ['knobel', 'Knobel-Spiele', 'Puzzle Games'], ['strat', 'Strategie & Geschick', 'Strategy & Skill']];
  // Auswahl „Welches Spiel?“ gibt es bei Spiele und Simulatoren
  const pickList = a => (a === 'spiele' ? GAMES : a === 'sim' ? GAPPS.filter(t => SIMS.includes(t.id)) : []);
  function art(id, cls) {
    const t = tileOf(id); if (!t) return '';
    const x = (t.n % G.cols) * 100 / Math.max(1, G.cols - 1), y = Math.floor(t.n / G.cols) * 100 / Math.max(1, G.rows - 1);
    return '<span class="art' + (cls ? ' ' + cls : '') + '" style="background-position:' + x.toFixed(3) + '% ' + y.toFixed(3) + '%;background-size:' + G.cols * 100 + '% ' + G.rows * 100 + '%" aria-hidden="true"></span>';
  }
  // Bild eines Bereichs: seine Zockmix-Kachel; „Spiele“ sind vier Kacheln, die Startseite ein echtes Bild davon, der Rest ein Fragezeichen
  const AART = { zocki: 'zocki', chillmix: 'chillmix', spukmix: 'spukmix', baumix: 'baumix', burg: 'burg', beatmix: 'beatmix', malmix: 'malmix', quizmix: 'quizmix', lernmix: 'lernmix', sim: 'pcsim' };
  const VIER = ['squad', 'farm', 'golf', 'zombie'];
  const areaArt = k => (AART[k] && tileOf(AART[k]) ? art(AART[k]) : k === 'spiele' ? '<span class="art vier" aria-hidden="true">' + VIER.map(id => art(id)).join('') + '</span>'
    : '<span class="art ' + (k === 'app' ? 'hub' : 'frag') + '" aria-hidden="true"></span>');
  // Spiel zu einem Fehler/einer Idee: Feld g oder der Name in „wo“ (z. B. „Rohr-Meister“) – nur passend zum Bereich
  function gameOf(x) {
    if (!x) return '';
    const l = pickList(x.a); if (x.g && l.some(t => t.id === x.g)) return x.g;
    const w = fold((x.de && x.de.w) || '') + ' ' + fold((x.en && x.en.w) || ''); if (!w.trim()) return '';
    const t = l.find(t => w.includes(fold(t.de)) || w.includes(fold(t.en)));
    return t ? t.id : '';
  }
  const thumb = x => { const g = gameOf(x); return g ? art(g) : areaArt(x.id[0] === 'I' ? 'sonst' : x.a); };
  // Stand: [Farbe des Schildes (css .tag.<name>), Deutsch, Englisch]
  const BS = { offen: ['rot', 'Gemeldet', 'Reported'], pruef: ['', 'Wird geprüft', 'Checking'], arbeit: ['blau', 'Wird repariert', 'Being fixed'], fertig: ['gruen', 'Behoben', 'Fixed'], kein: ['grau', 'Kein Fehler', 'Not a bug'] };
  const IS = { idee: ['lila', 'Idee', 'Idea'], geplant: ['', 'Geplant', 'Planned'], arbeit: ['blau', 'In Arbeit', 'In progress'], fertig: ['gruen', 'Fertig', 'Done'], nein: ['grau', 'Passt nicht', 'Not planned'] };
  const PK = { neu: ['Neu', 'New'], update: ['Verbessert', 'Improved'], tipp: ['Tipp', 'Tip'], test: ['Test', 'Test'], info: ['Info', 'Info'] };
  // Arten beim Melden: [Bildchen, Deutsch, Englisch]
  const KINDS = { fehler: ['bug', 'Fehler', 'Bug'], idee: ['bulb', 'Idee', 'Idea'], frage: ['help', 'Frage', 'Question'], lob: ['heart', 'Lob', 'Praise'] };
  // Ränge: [ab Punkten, Bildchen, Deutsch, Englisch, Farbe]
  const RANKS = [[0, 'sprout', 'Neuling', 'Rookie', '#6fd36f'], [10, 'thumb', 'Helfer', 'Helper', '#4fd0ff'], [30, 'compass', 'Entdecker', 'Explorer', '#6a8cff'],
    [60, 'star', 'Profi', 'Pro', '#ffc93d'], [100, 'medal', 'Meister', 'Master', '#ff9440'], [200, 'crown', 'Legende', 'Legend', '#ff5fae']];
  const rankOf = p => { let i = 0; RANKS.forEach((r, j) => { if (p >= r[0]) i = j; }); return i; };
  const PTS = { bugFirst: 10, bugToo: 5, bugNo: 2, idea: { idee: 3, geplant: 8, arbeit: 8, fertig: 15, nein: 2 } };
  const POINTS = [
    [PTS.bugFirst, 'Einen echten Fehler als Erstes gemeldet', 'Reported a real bug first'],
    [PTS.bugToo, 'Den gleichen Fehler auch gemeldet', 'Reported the same bug too'],
    [PTS.bugNo, 'War doch kein Fehler. Trotzdem danke!', 'Turned out not to be a bug. Thanks anyway!'],
    [PTS.idea.idee, 'Eine Idee eingeschickt', 'Sent in an idea'],
    [PTS.idea.geplant, 'Deine Idee kommt auf den Plan', 'Your idea goes on the plan'],
    [PTS.idea.fertig, 'Deine Idee ist fertig in Zockmix', 'Your idea is in Zockmix'],
    [20, 'Beim Testen einer neuen Version geholfen', 'Helped test a new version'],
    [5, 'Ein hilfreicher Tipp', 'A helpful tip']
  ];
  // Abzeichen: [id, Bildchen, Name de, Name en, Text de, Text en, Bedingung (null = nur von Hand), Farbe]
  const BADGES = [
    ['kaefer1', 'bug', 'Erster Käfer', 'First bug', 'Einen echten Fehler als Erstes gemeldet', 'Reported a real bug first', s => s.firsts >= 1, '#ff6b7a'],
    ['jaeger', 'search', 'Bug-Jäger', 'Bug hunter', '5 Fehler als Erstes gemeldet', 'Reported 5 bugs first', s => s.firsts >= 5, '#ff8a4d'],
    ['idee1', 'bulb', 'Ideengeber', 'Idea maker', 'Eine Idee kam auf den Plan', 'An idea made it onto the plan', s => s.acc >= 1, '#ffc93d'],
    ['blitz', 'bolt', 'Ideen-Blitz', 'Idea storm', '3 Ideen kamen auf den Plan', '3 ideas made it onto the plan', s => s.acc >= 3, '#ffe066'],
    ['bau', 'cog', 'Umgesetzt!', 'Built it!', 'Eine deiner Ideen ist fertig', 'One of your ideas is done', s => s.done >= 1, '#3ddc78'],
    ['tester', 'flask', 'Tester', 'Tester', 'Beim Testen geholfen', 'Helped with testing', s => s.test >= 1, '#b894ff'],
    ['tipp', 'map', 'Tipp-Geber', 'Tip giver', '3 hilfreiche Tipps', '3 helpful tips', s => s.tipp >= 3, '#5fd8ff'],
    ['ersttester', 'medal', 'Erste Tester', 'First testers', 'Beim allerersten Test vor dem Start dabei', 'Part of the very first test before launch', null, '#ffb84d'],
    ['dank', 'heart', 'Großes Danke', 'Big thanks', 'Hat Zockmix ganz besonders geholfen', 'Helped Zockmix in a special way', null, '#ff6fae']
  ];

  const posts = (ZH.posts || []).slice().sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const bugs = ZH.bugs || [], ideas = ZH.ideas || [], faq = ZH.faq || [], helpers = ZH.helpers || [], guides = ZH.guides || [];
  const ACT = b => b.s === 'offen' || b.s === 'pruef' || b.s === 'arbeit';   // Fehler, die es gerade noch gibt
  const byId = id => helpers.find(h => h.id === id);
  const findAny = id => bugs.find(x => x.id === id) || ideas.find(x => x.id === id) || posts.find(x => x.id === id) || guides.find(x => x.id === id);
  // Gruß vom Entwickler (daten/ich.js) – Unterschrift auch unter Beiträgen und Antworten
  const dev = ZH.dev || null;
  const devName = () => F(dev, 'n') || T('Dein Zockmix-Entwickler', 'Your Zockmix developer');

  // ---------- Likes/Stimmen ohne Server: gemerkt auf dem Handy (zmh-likes { id: { b: Zahl beim Liken, s: 1 = verschickt } }),
  // gezählt werden sie erst, wenn man sie per E-Mail schickt (Leiste #vbar). Angezeigt: offizielle Zahl (Beitrag l, Idee v, Fehler n),
  // mit eigenem Like mindestens eins mehr als beim Liken – zählt der Entwickler die Stimme dazu, gibt es nichts doppelt.
  let likes = LS.get('likes', {}) || {};
  const baseOf = id => { const o = findAny(id); return o ? (o.l || o.v || o.n || 0) | 0 : 0; };
  const likeCount = id => { const n = baseOf(id), L = likes[id]; return L ? Math.max(n, (L.b | 0) + 1) : n; };
  const unsent = () => Object.keys(likes).filter(id => !likes[id].s && findAny(id));
  const LK = { heart: ['Gefällt mir', 'Like'], thumb: ['Will ich auch', 'Want it too'], users: ['Hab ich auch', 'Me too'] };
  function likeBtn(id, kind) {
    const on = !!likes[id], n = likeCount(id), k = LK[kind];
    return '<button class="like' + (on ? ' on' : '') + '" data-like="' + esc(id) + '" data-kind="' + kind + '" aria-pressed="' + on + '">' +
      I(kind) + '<span>' + T(k[0], k[1]) + '</span>' + (n ? '<b>' + n + '</b>' : '') + '</button>';
  }

  function score(h) {
    const it = [], s = { firsts: 0, acc: 0, done: 0, test: 0, tipp: 0 };
    bugs.forEach(b => {
      const i = (b.by || []).indexOf(h.id); if (i < 0) return;
      const no = b.s === 'kein', p = no ? PTS.bugNo : i === 0 ? PTS.bugFirst : PTS.bugToo;
      if (i === 0 && !no) s.firsts++;
      it.push({ d: b.f || b.d, p, t: F(b, 't'), ref: '#fehler/' + b.id, id: b.id });
    });
    ideas.forEach(x => {
      if (!(x.by || []).includes(h.id)) return;
      const p = PTS.idea[x.s] || PTS.idea.idee;
      if (x.s === 'geplant' || x.s === 'arbeit' || x.s === 'fertig') s.acc++;
      if (x.s === 'fertig') s.done++;
      it.push({ d: x.u || x.d, p, t: F(x, 't'), ref: '#ideen/' + x.id, id: x.id });
    });
    (h.extra || []).forEach(e => {
      if (e.k === 'test') s.test++;
      if (e.k === 'tipp') s.tipp++;
      it.push({ d: e.d, p: e.p | 0, t: (EN && e.en) || e.de || '' });
    });
    it.sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
    const pts = it.reduce((n, x) => n + x.p, 0);
    const got = BADGES.filter(b => (b[6] ? b[6](s) : (h.badges || []).includes(b[0])));
    return { it, pts, s, got };
  }

  // ---------- kleine Helfer ----------
  function inl(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\[([^\]]+)\]\((#[a-z0-9/_-]+|https:\/\/[^)\s]+)\)/gi, (m, t, u) => '<a href="' + u + '"' + (u[0] === '#' ? '' : ' target="_blank" rel="noopener"') + '>' + t + '</a>');
  }
  function md(s) {
    return String(s || '').trim().split(/\n\s*\n/).map(p => {
      const ls = p.split('\n');
      if (ls.every(l => /^\s*[-•]\s/.test(l))) return '<ul>' + ls.map(l => '<li>' + inl(l.replace(/^\s*[-•]\s/, '')) + '</li>').join('') + '</ul>';
      return '<p>' + ls.map(inl).join('<br>') + '</p>';
    }).join('');
  }
  // Aufkleber mit Symbol (Ränge, Abzeichen)
  const emb = (icon, col) => '<span class="emb" style="--c:' + col + '" aria-hidden="true">' + I(icon) + '</span>';
  // Helfer-Bild: eigenes Emoji (falls eingetragen) oder Anfangsbuchstabe auf einer Farbe aus dem Namen
  const HUES = ['#ff6b7a', '#ff9440', '#ffc93d', '#3ddc78', '#4fd0ff', '#6a8cff', '#b894ff', '#ff6fae'];
  function av(h, cls) {
    const n = String(h.n || '?'); let k = 0; for (const ch of n) k = (k * 31 + ch.charCodeAt(0)) >>> 0;
    return '<span class="av' + (cls ? ' ' + cls : '') + '" style="--c:' + HUES[k % HUES.length] + '">' + esc(h.av || n.trim().charAt(0).toUpperCase()) + '</span>';
  }
  const tag = s => '<span class="tag' + (s[0] ? ' ' + s[0] : '') + '">' + T(s[1], s[2]) + '</span>';
  // Unterseite mit zwei Spalten: links Überschrift und Einleitung (bleibt am PC stehen), rechts der Inhalt. Am Handy untereinander.
  const page = (h, sub, right, more) => '<section class="page"><div class="wrap two"><div class="head"><h1>' + h + '</h1><p>' + sub + '</p>' + (more || '') + '</div><div>' + right + '</div></div></section>' + foot();
  // Fuß jeder Seite: Impressum und Datenschutz müssen von überall erreichbar sein
  function foot() {
    const l = (f, de, en) => '<a href="' + infoUrl(f) + '" target="_blank" rel="noopener">' + T(de, en) + '</a>';
    return '<footer><div class="wrap">' + l('', 'Zockmix-Webseite', 'Zockmix website') + l('datenschutz.html', 'Datenschutz', 'Privacy') + l('impressum.html', 'Impressum', 'Legal notice') +
      '<p>' + T('Das Zockwerk sammelt keine Daten. Es gibt keine Anmeldung, keine Cookies und keine Statistik. Nur dein Handy merkt sich deine Sprache, deinen Entwurf beim Melden, dein Lieblingsspiel, deine Likes und deinen Helfer-Code.',
        'Zockwerk collects no data. There’s no sign-up, no cookies and no statistics. Only your phone remembers your language, your report draft, your favorite game, your likes and your helper code.') +
      ' <button class="lk" id="wipe">' + T('Alles davon löschen', 'Delete all of it') + '</button></p></div></footer>';
  }

  let toastT = 0;
  function toast(t) {
    const el = $('#toast'); el.textContent = t; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600);
  }
  async function copy(text, okMsg) {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { /* weiter unten */ }
    if (!ok) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
    }
    if (ok) toast(okMsg || T('Kopiert!', 'Copied!'));
    else toast(T('Kopieren ging nicht. Bitte markiere den Text von Hand.', 'Couldn’t copy. Please select the text by hand.'));
  }

  // ---------- NEU seit dem letzten Besuch ----------
  const today = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  const prevSeen = LS.get('seen', '');
  LS.set('seen', today);
  const isNew = (...ds) => !!prevSeen && ds.some(d => d && d > prevSeen);
  const newBadge = (...ds) => (isNew(...ds) ? ' <span class="new">' + T('NEU', 'NEW') + '</span>' : '');
  const dots = { start: posts.some(p => isNew(p.d)) || guides.some(a => isNew(a.d)) || !!(dev && isNew(dev.d)), fehler: bugs.some(b => ACT(b) && isNew(b.d, b.u)), ideen: ideas.some(x => isNew(x.d, x.u)) };

  // ---------- Zustand ----------
  const TABS = ['start', 'fehler', 'melden', 'ideen', 'helfer'];
  const TL = { start: ['home', 'Start', 'Home'], fehler: ['bug', 'Fehler', 'Bugs'], melden: ['send', 'Melden', 'Report'], ideen: ['bulb', 'Ideen', 'Ideas'], helfer: ['trophy', 'Helfer', 'Helpers'] };
  // Unterseiten ohne eigenen Reiter (unten leuchtet dann der Reiter daneben): #artikel, #artikel/a3
  const PAGES = { artikel: 'start' };
  const tabOf = v => PAGES[v] || v;
  let cur = '', focusId = '';
  const st = { bf: 'alle', ba: '', bq: '', thx: false, burst: false, gq: '', allPosts: false, favPick: false, fq: '' };
  const D0 = () => ({ k: 'fehler', ref: '', a: '', g: '', w: '', x: '', st: '', oft: '', dev: '', ver: '', log: '', nick: '', pub: false });
  let draft = Object.assign(D0(), LS.get('draft', {}) || {});
  let saveT = 0;
  const saveDraft = () => { clearTimeout(saveT); saveT = setTimeout(() => LS.set('draft', draft), 300); };

  // ---------- Kopf und Leiste ----------
  // Handy und Tablet: Leiste unten (#tabs, mit Symbolen). Ab 900 px Breite: dieselben Reiter oben im Kopf (#nav, nur Wörter).
  // Die helle Markierung (.mark) gleitet zum neuen Reiter: hier nur Platz und Breite, das Gleiten macht css/app.css
  function mark(el) {
    const a = $('a[aria-current]', el), m = $('.mark', el); if (!a || !m || !a.offsetWidth) return;
    if (!m.style.width) { m.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { m.style.transition = ''; })); }   // beim ersten Mal steht sie gleich richtig
    m.style.width = a.offsetWidth + 'px'; m.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  document.addEventListener('error', e => { const s = e.target.closest && e.target.closest('.shot'); if (s) s.remove(); }, true);   // ohne Netz: Fehlt das Bild zu einem Tipp, bleibt nur der Text
  window.addEventListener('resize', () => { mark($('#tabs')); mark($('#nav')); });
  function paintChrome() {
    document.documentElement.lang = EN ? 'en' : 'de';
    const ct = tabOf(cur), ti = cur === 'artikel' ? T('Tipps', 'Tips') : cur === 'start' ? '' : T(TL[cur][1], TL[cur][2]);
    document.title = ti ? ti + ' · Zockwerk' : T('Zockwerk: die Werkstatt von Zockmix', 'Zockwerk: the Zockmix workshop');
    $$('.langsw button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.l === 'en') === EN)));
    [['#tabs', 1], ['#nav', 0]].forEach(([s, ic]) => {
      const el = $(s);
      if (!el.firstChild) el.innerHTML = '<i class="mark" aria-hidden="true"></i>' + TABS.map(t => '<a href="#' + t + '" data-tab="' + t + '"' + (ic && t === 'melden' ? ' class="mid"' : '') + '>' + (ic ? I(TL[t][0]) : '') + '<span></span><b class="dot" hidden></b></a>').join('');
      $$('a', el).forEach(a => {
        const t = a.dataset.tab, on = t === ct;
        $('span', a).textContent = T(TL[t][1], TL[t][2]);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        $('.dot', a).hidden = !(dots[t] && !on);
      });
      mark(el);
    });
  }

  // ---------- Reiter: Start ----------
  const li = (h, x, d) => '<li><a href="' + h + '">' + esc(F(x, 't')) + '</a>' + (d ? ' <small>' + fmtDate(d) + '</small>' : '') + '</li>';
  function vStart() {
    const act = bugs.filter(ACT), baue = ideas.filter(x => x.s === 'arbeit');
    // Zuletzt fertig: behobene Fehler und umgesetzte Ideen gemischt, Neuestes zuerst (jeder sieht hier, was aus den Meldungen geworden ist)
    const last = bugs.filter(b => b.s === 'fertig').map(b => ({ x: b, h: '#fehler/' + b.id, d: b.f || b.d })).concat(ideas.filter(x => x.s === 'fertig').map(x => ({ x, h: '#ideen/' + x.id, d: x.u || x.d })))
      .sort((a, b) => String(b.d).localeCompare(String(a.d))).slice(0, 3);
    const row = (de, en, v) => '<div><dt>' + T(de, en) + '</dt><dd>' + v + '</dd></div>', wann = vorZeit(ALT);
    const tips = guides.filter(a => a.a !== 'app').concat(guides.filter(a => a.a === 'app')).slice(0, 4);
    return '<section class="hero"><div class="wrap"><div class="hero-text">' + (prevSeen ? '<p class="hey">' + hello() + '</p>' : '') +
      '<h1>' + T('Hier entsteht ', 'This is where ') + '<a href="' + infoUrl() + '">Zockmix</a>' + T('', ' is made') + '</h1>' +
      '<p class="lead">' + T('Neue Spiele, Fehler und Ideen, direkt aus der Werkstatt.', 'New games, bugs and ideas, straight from the workshop.') + '</p>' +
      '<a class="was" href="' + infoUrl() + '"><span class="mini">' + ['squad', 'golf', 'zocki'].map(id => art(id)).join('') + '</span><span><b>' + T('Was ist Zockmix?', 'What is Zockmix?') + '</b><small>' +
        T('70 Spiele in einer App. Hier siehst du sie.', '70 games in one app. See them here.') + '</small></span></a>' +
      '<div class="cta"><a class="btn" href="#melden" data-k="fehler">' + I('pencil') + T('Fehler melden', 'Report a bug') + '</a><a class="more" href="#melden" data-k="idee"><span>' + T('Idee schicken', 'Send an idea') + '</span></a></div>' +
      '<p class="plain">' + T('Ohne Anmeldung. Deine Nachricht geht als <span class="nb">E-Mail</span> an mich, sonst nirgendwohin.', 'No sign-up. Your message goes to me by <span class="nb">e-mail</span> and nowhere else.') +
      ' <button class="lk" id="instBtn"' + (instEv ? '' : ' hidden') + '>' + T('Als App aufs Handy legen', 'Put it on your phone as an app') + '</button></p>' + since() + '</div>' +
      '<div class="ba"><p class="cap"><b>' + T('So sah Tor-Truppe ' + wann + ' aus.', 'This was Gate Squad ' + wann + '.') + '</b> ' + T('Zieh am Griff.', 'Drag the handle.') + '</p><span class="sunball" aria-hidden="true"></span>' +
      '<div class="phone"><div class="bas">' + film('neu', '', T('Tor-Truppe heute: eine verschneite 3D-Stadt mit Autos und Tannen', 'Gate Squad today: a snowy 3D city with cars and fir trees')) +
      film('alt', 'old', T('Tor-Truppe ' + wann + ': eine flache grüne Wiese mit einer Straße', 'Gate Squad ' + wann + ': a flat green meadow with a road')) +
      '<input type="range" id="bar" min="0" max="100" step="0.5" value="50" aria-label="' + T(wann + ' oder heute', wann + ' or today') + '"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5L4 12l5 5.5M15 6.5L20 12l-5 5.5"/></svg></i></div></div>' +
      '<span class="stk a" aria-hidden="true">' + esc(wann.charAt(0).toUpperCase() + wann.slice(1)).replace(/ (\S+)$/, '<br>$1') + '</span><span class="stk b" aria-hidden="true">' + T('Heute', 'Today') + '</span></div></div></section>' +

      '<section class="news" id="hnews"><div class="wrap"><h2>' + T('Neuigkeiten', 'News') + '</h2><div class="posts">' + posts.slice(0, st.allPosts ? posts.length : PN).map(post).join('') +
      (!st.allPosts && posts.length > PN ? '<button class="wide" id="pmore">' + T('Ältere Neuigkeiten', 'Older news') + ' (' + (posts.length - PN) + ')</button>' : '') + '</div></div></section>' +

      '<section class="sec"><div class="wrap two"><div class="head"><h2>' + T('Stand heute', 'Where things stand') + '</h2><p>' +
      T('Was ihr mir schreibt, landet hier. So siehst du, was daraus geworden ist.', 'What you write to me ends up here, so you can see what became of it.') + '</p></div>' +
      '<div class="sheet"><div class="sh"><img src="img/icon-192.png" alt="" width="40" height="40"><b>Zockmix</b></div><dl>' +
      (baue.length ? row('Gerade baue ich', 'Working on', '<ul>' + baue.slice(0, 3).map(x => li('#ideen/' + x.id, x)).join('') + '</ul>' + (baue.length > 3 ? '<a href="#ideen">' + T('Alles, was gerade entsteht', 'Everything in the works') + '</a>' : '')) : '') +
      row('Noch kaputt', 'Still broken', act.length ? '<ul>' + act.slice(0, 4).map(b => li('#fehler/' + b.id, b)).join('') + '</ul>' + (act.length > 4 ? '<a href="#fehler">' + T('Alle ' + act.length, 'All ' + act.length) + '</a>' : '')
        : T('Gerade ist kein Fehler bekannt.', 'No known bugs right now.')) +
      (last.length ? row('Zuletzt fertig', 'Recently done', '<ul>' + last.map(e => li(e.h, e.x, e.d)).join('') + '</ul>') : '') + '</dl></div></div></section>' +

      (tips.length ? '<section class="sec"><div class="wrap two"><div class="head"><h2>' + T('Tipps', 'Tips') + '</h2><p>' + T('Zocki satt bekommen, in Spukmix bis zum Morgen durchhalten, Monster auf Umwege schicken.', 'Keep Zocki full, make it to the morning in Spukmix, send monsters on detours.') +
        '</p></div><div><div class="rows">' + tips.map(gRow).join('') + '</div><p class="after"><a class="more" href="#artikel"><span>' + T('Alle ' + guides.length + ' Tipps', 'All ' + guides.length + ' tips') + '</span></a></p></div></div></section>' : '') +

      '<section class="sec"><div class="wrap"><div class="fav" id="favbox">' + favBox() + '</div></div></section>' +

      '<section class="sec faq"><div class="wrap two"><div class="head"><h2>' + T('Fragen', 'Questions') + '</h2></div><div class="qs">' +
      faq.map(f => '<details><summary>' + esc(F(f, 'q')) + '</summary><div class="tx">' + md(F(f, 'a')) + '</div></details>').join('') + '</div></div></section>' +

      '<section class="sec"><div class="wrap cbox"><div><h2>' + esc(F(dev, 't') || T('Schreib mir', 'Write to me')) + '</h2>' + md(F(dev, 'x')) + '<a class="mail" href="mailto:' + MAIL + '">' + MAIL + '</a>' +
      '<div class="cta"><a class="more" href="#melden" data-k="fehler"><span>' + T('Mit dem Formular schreiben', 'Use the form') + '</span></a></div></div>' + art('zocki', 'sticker') + '</div></section>' + foot();
  }
  function post(p) {
    const k = PK[p.k] || PK.info, x = F(p, 'x'), long = x.length > 260, pic = p.g && tileOf(p.g) ? art(p.g) : '', auch = (p.auch || []).filter(a => tileOf(a[0]));
    return '<article class="post' + (pic ? ' b' : '') + (auch.length ? ' lang' : '') + '" id="p-' + esc(p.id) + '"><div><p class="d">' + fmtDate(p.d) + ' · ' + T(k[0], k[1]) + newBadge(p.d) + '</p><h3>' + esc(F(p, 't')) + '</h3></div>' + pic +
      '<div class="tx' + (long ? ' clamp' : '') + '">' + md(x) + '</div>' + (auch.length ? '<div class="auch">' + auch.map(a => '<span>' + art(a[0]) + '<b>' + esc(tName(tileOf(a[0]))) + '</b><small>' + esc(T(a[1], a[2])) + '</small></span>').join('') + '</div>' : '') +
      '<div class="pf">' + (long ? '<button class="lk" data-more>' + T('Weiterlesen', 'Read more') + '</button>' : '') + likeBtn(p.id, 'heart') + '</div></article>';
  }
  const PN = 4;   // so viele Neuigkeiten zeigt der Start zuerst, der Rest kommt mit „Ältere Neuigkeiten“

  // ---------- Schieber „Vor 3 Monaten / Heute“: zwei kurze Filme aus der Tor-Truppe (ohne Ton), gemacht mit tools/schieber/ ----------
  const ALT = '2026-09-26';   // Tag der allerersten Tor-Truppe. Die Zeit-Angabe zählt von selbst weiter.
  function vorZeit(d) {
    const [y, m, t] = d.split('-').map(Number), n = new Date();
    const k = Math.max(1, (n.getFullYear() - y) * 12 + n.getMonth() + 1 - m - (n.getDate() < t ? 1 : 0)), j = Math.floor(k / 12);
    return j ? T('vor ' + j + (j === 1 ? ' Jahr' : ' Jahren'), j + (j === 1 ? ' year' : ' years') + ' ago') : T('vor ' + k + (k === 1 ? ' Monat' : ' Monaten'), k + (k === 1 ? ' month' : ' months') + ' ago');
  }
  const film = (n, cls, txt) => '<video' + (cls ? ' class="' + cls + '"' : '') + ' src="img/tor-truppe-' + n + '.mp4" poster="img/tor-truppe-' + n + '.webp" width="560" height="1214" muted loop playsinline disablepictureinpicture preload="none" role="img" aria-label="' + esc(txt) + '"></video>';
  // Der Griff wandert, bis ihn jemand anfasst: [Zeit in ms, Platz in %]. Filme und Griff laufen nur, solange man sie sieht.
  const WEG = [[0, 50], [900, 50], [2500, 14], [4500, 14], [6500, 84], [7900, 84], [9400, 50]];
  let schieberAus = null;
  function schieber() {
    if (schieberAus) schieberAus();
    const bar = $('#bar'); if (!bar) return;
    const box = bar.closest('.ba'), V = $$('video', box), stell = p => box.style.setProperty('--n', p.toFixed(2));
    const spar = !!(navigator.connection && navigator.connection.saveData);
    let von = !RM, da = false, raf = 0, t = 0, vor = 0;
    V.forEach(v => { v.muted = true; });   // Handys spielen nur stumme Filme von selbst ab
    const lauf = z => {
      raf = 0; if (!von || !da) return;
      t = (t + (vor ? Math.min(60, z - vor) : 0)) % WEG[WEG.length - 1][0]; vor = z;
      let i = 1; while (WEG[i][0] < t) i++;
      const a = WEG[i - 1], b = WEG[i], k = (t - a[0]) / (b[0] - a[0]), p = a[1] + (b[1] - a[1]) * (k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2);
      stell(p); bar.value = p; raf = requestAnimationFrame(lauf);
    };
    const an = () => { if (von && da && !raf) { vor = 0; raf = requestAnimationFrame(lauf); } };
    const halt = () => { von = false; };
    ['pointerdown', 'keydown', 'input'].forEach(n => bar.addEventListener(n, halt));
    bar.addEventListener('input', () => stell(+bar.value));
    const seh = e => {
      da = e[e.length - 1].isIntersecting; an();
      if (!RM && !spar) V.forEach(v => { if (da) { const q = v.play(); if (q && q.catch) q.catch(() => { /* dann bleibt das Standbild */ }); } else v.pause(); });
    };
    const io = window.IntersectionObserver ? new IntersectionObserver(seh, { threshold: .25 }) : null;
    if (io) io.observe($('.bas', box)); else seh([{ isIntersecting: true }]);
    schieberAus = () => { da = false; von = false; if (raf) cancelAnimationFrame(raf); if (io) io.disconnect(); schieberAus = null; };
  }

  // ---------- Persönlich: Begrüßung und „Seit deinem letzten Besuch“ (nur für alle, die schon einmal da waren) ----------
  // Spitzname aus der Helfer-Karte oder aus dem Melde-Formular – beides nur auf diesem Handy gemerkt.
  function hello() {
    const h = new Date().getHours(), me = myHelper(), nick = ((me && me.n) || String(draft.nick || '')).trim();
    const late = h < 5 || h >= 22, g = late ? T('Noch wach', 'Still up') : h < 11 ? T('Guten Morgen', 'Good morning') : h < 18 ? T('Hallo', 'Hi') : T('Guten Abend', 'Good evening');
    return esc(g + (nick ? ', ' + nick : '') + (late ? '?' : '!'));
  }
  function since() {
    if (!prevSeen) return '';
    const np = posts.filter(p => isNew(p.d)).length + guides.filter(a => isNew(a.d)).length, nf = bugs.filter(b => b.s === 'fertig' && isNew(b.f)).length,
      nb = bugs.filter(b => ACT(b) && isNew(b.d, b.u)).length, ni = ideas.filter(x => isNew(x.d, x.u)).length;
    const c = [];
    if (np) c.push('<a href="#start" data-go="hnews">' + np + ' ' + T(np === 1 ? 'neuer Beitrag' : 'neue Beiträge', np === 1 ? 'new post' : 'new posts') + '</a>');
    if (nf) c.push('<a href="#fehler/behoben">' + nf + ' ' + T('Fehler behoben', nf === 1 ? 'bug fixed' : 'bugs fixed') + '</a>');
    if (nb) c.push('<a href="#fehler">' + nb + ' ' + T(nb === 1 ? 'neuer Fehler' : 'neue Fehler', nb === 1 ? 'new bug' : 'new bugs') + '</a>');
    if (ni) c.push('<a href="#ideen">' + ni + ' ' + T(ni === 1 ? 'Idee mit Neuem' : 'Ideen mit Neuem', ni === 1 ? 'idea update' : 'idea updates') + '</a>');
    return c.length ? '<div class="since"><b>' + T('Seit deinem letzten Besuch', 'Since your last visit') + '</b>' + c.join('') + '</div>' : '';
  }

  // ---------- Dein Lieblingsspiel (nur auf diesem Handy gemerkt: zmh-fav) – zeigt Fehler, Ideen und Artikel dazu ----------
  let fav = LS.get('fav', '');
  const favArea = id => (GAMES.some(g => g.id === id) ? 'spiele' : SIMS.includes(id) ? 'sim' : AREAS.some(a => a[0] === id) ? id : 'sonst');
  function favRel(id) {
    // Spiele: nur Einträge zu genau diesem Spiel; Simulatoren: dazu alles zu „Simulatoren“ ohne bestimmten Simulator; Zocki, Spukmix …: alles aus dem Bereich
    const a = favArea(id), hit = x => gameOf(x) === id || (a !== 'spiele' && x.a === a && (a !== 'sim' || !gameOf(x)));
    const L = [];
    bugs.filter(b => b.s !== 'kein' && hit(b)).forEach(b => L.push({ o: ACT(b) ? 0 : 3, d: b.f || b.u || b.d, h: '#fehler/' + b.id, x: b,
      sub: ACT(b) ? T('Fehler', 'Bug') + ', ' + T(BS[b.s][1], BS[b.s][2]).toLowerCase() : T('Behoben am', 'Fixed on') + ' ' + fmtDate(b.f || b.d) }));
    ideas.filter(x => x.s !== 'nein' && hit(x)).forEach(x => L.push({ o: x.s === 'fertig' ? 3 : 1, d: x.u || x.d, h: '#ideen/' + x.id, x,
      sub: x.s === 'fertig' ? T('Idee ist fertig', 'Idea is done') : x.s === 'idee' ? T('Idee', 'Idea') : T('Idee', 'Idea') + ', ' + T(IS[x.s][1], IS[x.s][2]).toLowerCase() }));
    guides.filter(hit).forEach(g => L.push({ o: 2, d: g.d, h: '#artikel/' + g.id, x: g, sub: T('Tipps zum Lesen', 'Tips to read') }));
    return L.sort((p, q) => (p.o - q.o) || String(q.d).localeCompare(String(p.d))).slice(0, 5);
  }
  function favGrid() {
    const q = fold(st.fq).trim(), m = x => !q || fold(x.de + ' ' + x.en).includes(q);
    const tile = x => '<button type="button" class="gtile' + (x.id === fav ? ' on' : '') + '" data-fav="' + x.id + '">' + art(x.id) + '<span>' + esc(tName(x)) + '</span></button>';
    const grp = (h, l) => (l.length ? '<h4>' + h + '</h4><div class="ggrid">' + l.map(tile).join('') + '</div>' : '');
    const g = GAMES.filter(m), out = CATS.map(c => grp(T(c[1], c[2]), g.filter(x => x.cat === c[0]))).join('') +
      grp(T('Weitere Spiele', 'More games'), g.filter(x => !CATS.some(c => c[0] === x.cat))) + grp(T('Mehr Spaß', 'More Fun'), GAPPS.filter(m));
    return out || '<p>' + T('Kein Spiel gefunden.', 'No game found.') + '</p>';
  }
  function favBox() {
    const t = fav && tileOf(fav);
    if (st.favPick) {
      return '<h2>' + T('Welches ist dein Lieblingsspiel?', 'Which one is your favorite?') + '</h2>' +
        '<label class="sbox">' + I('search') + '<input type="search" id="fq" value="' + esc(st.fq) + '" placeholder="' + T('Spiel suchen', 'Search for a game') + '" aria-label="' + T('Spiel suchen', 'Search for a game') + '"></label>' +
        '<div class="gbox" id="fgrid">' + favGrid() + '</div>' + (t ? '<div class="cta"><button class="lk" id="favx">' + T('Abbrechen', 'Cancel') + '</button></div>' : '');
    }
    if (!t) {
      return '<div class="fv0"><div><h2>' + T('Dein Lieblingsspiel', 'Your favorite game') + '</h2><p>' +
        T('Such dir eins aus, dann steht hier alles dazu: bekannte Fehler, Ideen und Tipps.', 'Pick one and you’ll find everything about it here: known bugs, ideas and tips.') + '</p>' +
        '<p><button class="btn txt" id="favgo">' + T('Lieblingsspiel aussuchen', 'Pick your favorite') + '</button></p></div>' +
        '<div class="peek" aria-hidden="true">' + ['farm', 'burg', 'zombie', 'zocki', 'golf', 'pcsim'].filter(tileOf).map(id => art(id)).join('') + '</div></div>';
    }
    const L = favRel(fav), a = favArea(fav), n = tName(t);
    return '<div class="fvt">' + art(fav) + '<div><h2>' + esc(n) + '</h2><button class="lk" id="favgo">' + T('Anderes Lieblingsspiel', 'Different favorite') + '</button></div></div>' +
      (L.length ? '<div class="rows">' + L.map(e => '<a class="rw one" href="' + e.h + '"><span><b>' + esc(F(e.x, 't')) + '</b><small>' + e.sub + '</small></span></a>').join('') + '</div>'
        : '<p>' + T('Zu ' + esc(n) + ' gibt es gerade nichts Neues.', 'Nothing new about ' + esc(n) + ' right now.') + '</p>') +
      '<div class="cta"><a class="btn txt" href="#melden" data-k="idee" data-a="' + a + '" data-g="' + esc(fav) + '">' + T('Idee dafür schicken', 'Send an idea for it') + '</a>' +
      '<a class="more" href="#melden" data-k="fehler" data-a="' + a + '" data-g="' + esc(fav) + '"><span>' + T('Fehler melden', 'Report a bug') + '</span></a></div>';
  }
  function paintFav(scroll) {
    const b = $('#favbox'); if (!b) return;
    b.innerHTML = favBox();
    if (scroll && b.getBoundingClientRect().top < 70) b.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' });
  }

  // ---------- Tipps (Startseite + Seite #artikel, Daten: daten/artikel.js) ----------
  const gPic = a => (a.g && tileOf(a.g) ? art(a.g) : areaArt(a.ic === 'bug' ? 'spiele' : a.a));
  const gRow = a => '<a class="rw" href="#artikel/' + esc(a.id) + '">' + gPic(a) + '<span><b>' + esc(F(a, 't')) + '</b><small>' + esc(F(a, 's')) + '</small>' + newBadge(a.d) + '</span></a>';
  // Echtes Bild aus der App neben dem Text: [Datei in img/tipps/ ohne Sprache, quer]. Lernmix gibt es nur auf Deutsch.
  const SHOT = { zocki: ['zocki'], spukmix: ['spuk'], burg: ['insel', 1], baumix: ['bau', 1], sim: ['sim', 1], chillmix: ['chill'], lernmix: ['lern'], app: ['hub'] };
  function vArticles() {
    const a = guides.find(x => x.id === focusId);
    if (!a) {
      return page(T('Tipps', 'Tips'), T('Kurze Anleitungen für Zockmix. Fehlt dir eine? Dann schreib mir, worum es gehen soll.', 'Short guides for Zockmix. Missing one? Write to me and tell me what it should be about.'),
        '<div class="rows">' + guides.map(gRow).join('') + '</div>', '<p class="after"><a class="more" href="#melden" data-k="idee"><span>' + T('Tipp wünschen', 'Ask for a guide') + '</span></a></p>');
    }
    const s = SHOT[a.a], more = guides.filter(x => x !== a).slice(0, 3);
    return '<section class="page"><div class="wrap read' + (s ? (s[1] ? ' quer' : ' hoch') : '') + '"><div class="rh"><a class="back" href="#artikel">' + T('Alle Tipps', 'All tips') + '</a><h1>' + esc(F(a, 't')) + '</h1><p class="lead">' + esc(F(a, 's')) + '</p></div>' +
      (s ? '<div class="shot"><div class="phone"><img src="img/tipps/' + s[0] + '-' + (EN && s[0] !== 'lern' ? 'en' : 'de') + '.webp" ' + (s[1] ? 'width="1083" height="500"' : 'width="500" height="1083"') + ' alt="' + esc(areaName(a.a)) + '"></div></div>' : '') +
      '<div class="rt"><div class="tx">' + md(F(a, 'x')) + '</div><div class="pf">' + likeBtn(a.id, 'heart') + '<a class="more" href="#melden" data-k="frage" data-a="' + esc(a.a) + '"><span>' + T('Noch eine Frage dazu?', 'Still have a question?') + '</span></a></div></div></div></section>' +
      (more.length ? '<section class="sec"><div class="wrap two"><div class="head"><h2>' + T('Mehr Tipps', 'More tips') + '</h2></div><div class="rows">' + more.map(gRow).join('') + '</div></div></section>' : '') + foot();
  }

  // ---------- Reiter: Fehler ----------
  // Die Liste zeigt nur Fehler, die es gerade noch gibt. Behobene (und „kein Fehler“) verschwinden von dort und stehen nur noch
  // zugeklappt unter „Schon behoben“ (Direkt-Links wie #fehler/F-003 zeigen sie oben; #fehler/behoben klappt die Liste auf).
  const BGRP = { alle: null, offen: ['offen', 'pruef'], arbeit: ['arbeit'] };
  const BORD = { arbeit: 0, pruef: 1, offen: 2, fertig: 3, kein: 4 };
  function vBugs() {
    if (!(st.bf in BGRP)) st.bf = 'alle';
    const act = bugs.filter(ACT), gone = bugs.filter(b => !ACT(b)).sort((a, b) => String(b.f || b.u || b.d).localeCompare(String(a.f || a.u || a.d)));
    const cnt = g => act.filter(b => !BGRP[g] || BGRP[g].includes(b.s)).length;
    const used = AREAS.filter(a => act.some(b => b.a === a[0]));
    if (st.ba && !used.some(a => a[0] === st.ba)) st.ba = '';
    const hit = focusId && gone.find(b => b.id === focusId);
    // Suche und Filter erst, wenn die Liste lang genug ist, dass man sie braucht
    const tools = act.length > 4 ? '<label class="sbox">' + I('search') + '<input type="search" id="bq" value="' + esc(st.bq) + '" placeholder="' + T('Fehler suchen', 'Search bugs') + '" aria-label="' + T('Fehler suchen', 'Search bugs') + '"></label>' +
      (used.length > 1 ? '<div class="chips achips" role="group" aria-label="' + T('Bereich', 'Area') + '"><button data-ba="" aria-pressed="' + !st.ba + '">' + T('Alle Bereiche', 'All areas') + '</button>' +
        used.map(a => '<button data-ba="' + a[0] + '" aria-pressed="' + (st.ba === a[0]) + '">' + esc(areaName(a[0])) + '</button>').join('') + '</div>' : '') +
      '<div class="chips" role="group">' + [['alle', 'Alle', 'All'], ['offen', 'Gemeldet', 'Reported'], ['arbeit', 'Wird repariert', 'Being fixed']]
        .map(c => '<button data-bf="' + c[0] + '" aria-pressed="' + (st.bf === c[0]) + '">' + T(c[1], c[2]) + ' <small>' + cnt(c[0]) + '</small></button>').join('') + '</div>' : '';
    return page(T('Bekannte Fehler', 'Known bugs'), T('Diese Fehler gibt es gerade noch. Sobald einer behoben ist, verschwindet er von hier.', 'These bugs still exist right now. Once one is fixed, it disappears from here.'),
      (hit ? bug(hit) : '') + tools + (act.length ? '<div id="blist">' + bugList() + '</div>' : '<p class="none">' + T('Gerade ist kein Fehler bekannt. Alles, was ihr gemeldet habt, ist repariert.', 'No known bugs right now. Everything you reported has been fixed.') + '</p>') +
      (gone.length ? fixedBox(gone) : ''),
      '<p class="after"><a class="btn" href="#melden" data-k="fehler">' + I('pencil') + T('Fehler melden', 'Report a bug') + '</a></p>');
  }
  function fixedBox(l) {
    return '<div class="qs fix" id="i-behoben"><details' + (focusId === 'behoben' ? ' open' : '') + '><summary>' + T('Schon behoben', 'Already fixed') + ' <small>(' + l.length + ')</small></summary><div class="rows">' +
      l.map(b => '<a class="rw k" href="#fehler/' + esc(b.id) + '">' + thumb(b) + '<span><b>' + esc(F(b, 't')) + '</b><small>' + esc(areaName(b.a)) + ', ' +
        (b.s === 'kein' ? T('kein Fehler', 'not a bug') : T('behoben am', 'fixed on') + ' ' + fmtDate(b.f || b.d)) + '</small></span></a>').join('') + '</div></details></div>';
  }
  function neueListe() { const l = $('#blist'); l.innerHTML = bugList(); l.classList.remove('frisch'); void l.offsetWidth; l.classList.add('frisch'); }
  function bugList() {
    const q = fold(st.bq).trim();
    const l = bugs.filter(b => ACT(b) && (!BGRP[st.bf] || BGRP[st.bf].includes(b.s)) && (!st.ba || b.a === st.ba) &&
      (!q || fold([b.id, F(b, 't'), F(b, 'w'), F(b, 'x'), F(b, 'h'), areaName(b.a)].join(' ')).includes(q)))
      .sort((a, b) => (BORD[a.s] - BORD[b.s]) || String(b.f || b.u || b.d).localeCompare(String(a.f || a.u || a.d)));
    return l.length ? l.map(bug).join('') : '<p class="none">' + T('Nichts gefunden.', 'Nothing found.') + '</p>';
  }
  function credit(by) {
    const pub = (by || []).map(byId).filter(h => h && h.pub), rest = (by || []).length - Math.min(3, pub.length);
    return pub.length ? '<p>' + T('Danke an', 'Thanks to') + ' ' + pub.slice(0, 3).map(h => esc(h.n)).join(', ') + (rest > 0 ? ' +' + rest : '') + '</p>' : '';
  }
  const reply = r => (r ? '<p class="reply"><b>' + T('Meine Antwort', 'My answer') + '</b><br>' + inl(r) + '</p>' : '');
  // Ein Eintrag (Fehler oder Idee): Schild, Bereich, Titel, Bild, Text, Antwort, Knöpfe
  const item = (x, s, where, link, text, acts) => '<article class="item' + (focusId === x.id ? ' hit' : '') + '" id="i-' + esc(x.id) + '"><div><div class="m">' + tag(s) + '<span>' + where + ' · <a class="iid" href="' + link + '/' + esc(x.id) + '">' + esc(x.id) + '</a></span>' + newBadge(x.d, x.f, x.u) + '</div>' +
    '<h3>' + esc(F(x, 't')) + '</h3></div>' + thumb(x) + '<div class="in">' + text + credit(x.by) + (acts ? '<div class="f">' + acts + '</div>' : '') + '</div></article>';
  const meBtn = (id, de, en) => '<button class="lk" data-me="' + esc(id) + '">' + T(de, en) + '</button>';
  function bug(b) {
    const h = F(b, 'h'), w = F(b, 'w');
    return item(b, BS[b.s] || BS.offen, esc(areaName(b.a)) + (w && fold(w) !== fold(areaName(b.a)) ? ' · ' + esc(w) : ''), '#fehler',
      (F(b, 'x') ? '<div class="tx">' + md(F(b, 'x')) + '</div>' : '') + (h ? '<p><b>' + T('Tipp:', 'Tip:') + '</b> ' + inl(h) + '</p>' : '') + reply(F(b, 'r')) +
      (b.s === 'fertig' && b.f ? '<p>' + T('Behoben am', 'Fixed on') + ' ' + fmtDate(b.f) + '. ' + T('Aktualisiere Zockmix, dann ist er weg.', 'Update Zockmix and it’s gone.') + '</p>' : ''),
      ACT(b) ? likeBtn(b.id, 'users') + meBtn(b.id, 'Etwas ergänzen', 'Add details') : meBtn(b.id, 'Immer noch da?', 'Still there?'));
  }

  // ---------- Reiter: Ideen ----------
  // Drei Gruppen: „Daran baue ich gerade“ (arbeit, große Bilder aus img/ideen/), „Das überlege ich noch“ (geplant, idee), „Schon umgesetzt“ (fertig, zugeklappt).
  // „nein“ steht nirgends in der Liste, geht aber über den Direkt-Link (#ideen/I-…) auf, z. B. aus einer Antwort-E-Mail.
  function vIdeas() {
    const neu = (a, b) => String(b.u || b.d).localeCompare(String(a.u || a.d)), bau = ideas.filter(x => x.s === 'arbeit'), denk = ideas.filter(x => x.s === 'geplant' || x.s === 'idee').sort((a, b) => (a.s === b.s ? 0 : a.s === 'geplant' ? -1 : 1));
    const weg = ideas.filter(x => x.s === 'fertig').sort(neu), hit = focusId && ideas.find(x => x.id === focusId && (x.s === 'fertig' || x.s === 'nein'));
    return page(T('Ideen', 'Ideas'), T('Was gerade entsteht und worüber ich noch nachdenke.', 'What’s in the works and what I’m still thinking about.'),
      (hit ? idea(hit) : '') +
      (bau.length ? '<h2 class="grp">' + T('Daran baue ich gerade', 'What I’m building') + '</h2><p class="grpn">' + T('Das alles kommt mit einem der nächsten Updates.', 'All of this comes with one of the next updates.') + '</p><div class="bauen">' + bau.map(gross).join('') + '</div>' : '') +
      (denk.length ? '<h2 class="grp">' + T('Das überlege ich noch', 'Still thinking about it') + '</h2><p class="grpn">' + T('Willst du etwas davon? Dann stimm ab.', 'Want any of these? Then vote.') + '</p>' + denk.map(idea).join('') : '') +
      (weg.length ? '<div class="qs fix" id="i-fertig"><details' + (focusId === 'fertig' ? ' open' : '') + '><summary>' + T('Schon umgesetzt', 'Already built') + ' <small>(' + weg.length + ')</small></summary><div class="rows">' +
        weg.map(x => '<a class="rw k" href="#ideen/' + esc(x.id) + '">' + thumb(x) + '<span><b>' + esc(F(x, 't')) + '</b><small>' + fmtDate(x.u || x.d) + '</small></span></a>').join('') + '</div></details></div>' : ''),
      '<p class="after"><a class="btn" href="#melden" data-k="idee">' + I('bulb') + T('Idee schicken', 'Send an idea') + '</a></p>');
  }
  // Große Karte: echtes Bild aus der neuen Fassung (Feld b in daten/ideen.js → img/ideen/<b>.webp, mit bl: 1 je Sprache ein eigenes: <b>-de, <b>-en)
  const gross = x => '<article class="idee' + (focusId === x.id ? ' hit' : '') + '" id="i-' + esc(x.id) + '">' +
    (x.b ? '<img class="gr" src="img/ideen/' + esc(x.b) + (x.bl ? (EN ? '-en' : '-de') : '') + '.webp" width="1000" height="500" alt="" loading="lazy">' : thumb(x)) +
    '<h3>' + esc(F(x, 't')) + newBadge(x.d, x.u) + '</h3><div class="tx">' + md(F(x, 'x')) + '</div>' + reply(F(x, 'r')) + credit(x.by) + '<div class="f">' + likeBtn(x.id, 'heart') + '</div></article>';
  function idea(x) {
    return item(x, IS[x.s] || IS.idee, esc(areaName(x.a)), '#ideen', (F(x, 'x') ? '<div class="tx">' + md(F(x, 'x')) + '</div>' : '') + reply(F(x, 'r')),
      x.s === 'fertig' ? likeBtn(x.id, 'heart') : x.s === 'nein' ? '' : likeBtn(x.id, 'thumb') + meBtn(x.id, 'Etwas ergänzen', 'Add details'));
  }

  // ---------- Reiter: Melden ----------
  const findRef = id => bugs.find(b => b.id === id) || ideas.find(x => x.id === id);
  const QL = { fehler: ['Was ist passiert?', 'What happened?', 'Erzähl genau, was du gesehen hast. Was hast du erwartet?', 'Tell me exactly what you saw. What did you expect?'],
    idee: ['Was ist deine Idee?', 'What’s your idea?', 'Was soll es geben? Warum wäre das toll?', 'What should be added? Why would it be great?'],
    frage: ['Deine Frage', 'Your question', 'Was möchtest du wissen?', 'What would you like to know?'],
    lob: ['Was gefällt dir?', 'What do you like?', 'Was macht dir am meisten Spaß?', 'What’s the most fun for you?'] };
  function vReport() {
    if (st.thx) return thanks();
    const d = draft, k = KINDS[d.k] ? d.k : 'fehler', ref = d.ref && findRef(d.ref);
    const opt = (de, en) => ' <small>' + T(de, en) + '</small>';
    return page(T('Schreib mir', 'Write to me'), T('Erzähl mir, was los ist. Am Ende öffnet sich dein E-Mail-Programm mit dem fertigen Text, und du schickst ihn selbst ab.',
        'Tell me what’s going on. At the end your e-mail app opens with the finished text, and you send it yourself.'),
      '<form id="mf" class="form" novalidate>' +
      '<fieldset class="kinds"><legend>' + T('Was möchtest du schicken?', 'What would you like to send?') + '</legend>' +
      Object.keys(KINDS).map(key => '<label class="kind' + (key === k ? ' on' : '') + '"><input type="radio" name="k" value="' + key + '"' + (key === k ? ' checked' : '') + '><span>' + T(KINDS[key][1], KINDS[key][2]) + '</span></label>').join('') + '</fieldset>' +
      (ref ? '<div class="ref"><span>' + T('Gehört zu', 'About') + ' <b>' + esc(d.ref) + '</b>: ' + esc(F(ref, 't')) + '</span><button type="button" data-unref aria-label="' + T('Verbindung lösen', 'Remove link') + '">' + I('x') + '</button></div>' : '') +
      '<fieldset><legend>' + T('Worum geht es?', 'What is it about?') + ' <em>*</em></legend><div class="hscroll" id="arow">' +
      AREAS.map(a => '<button type="button" class="atile' + (d.a === a[0] ? ' on' : '') + '" data-area="' + a[0] + '" aria-pressed="' + (d.a === a[0]) + '">' + areaArt(a[0]) + '<span>' + esc(areaName(a[0])) + '</span></button>').join('') + '</div></fieldset>' +
      '<div id="gpick">' + gPick() + '</div>' +
      '<label class="fl">' + T('Wo genau?', 'Where exactly?') + opt('(wenn du es weißt)', '(if you know)') + '<input data-f="w" maxlength="80" value="' + esc(d.w) + '" placeholder="' + T('z. B. Level 7, im Pause-Menü', 'e.g. level 7, in the pause menu') + '"></label>' +
      '<div id="kpart">' + kindPart() + '</div>' +
      '<div class="row2"><label class="fl">' + T('Handy-Modell', 'Phone model') + '<input data-f="dev" maxlength="60" value="' + esc(d.dev) + '" placeholder="' + T('steht in den Handy-Einstellungen', 'see your phone’s settings') + '"></label>' +
      '<label class="fl">' + T('Zockmix-Version', 'Zockmix version') + '<input data-f="ver" maxlength="20" inputmode="decimal" value="' + esc(d.ver) + '" placeholder="' + T('steht unten auf der Startseite', 'at the bottom of the home screen') + '"></label></div>' +
      '<label class="fl">' + T('Spitzname', 'Nickname') + opt('(freiwillig, nie dein echter Name)', '(optional, never your real name)') + '<input data-f="nick" maxlength="20" value="' + esc(d.nick) + '" placeholder="' + T('z. B. Blitzfuchs', 'e.g. Thunderfox') + '"></label>' +
      '<label class="check"><input type="checkbox" data-f="pub"' + (d.pub ? ' checked' : '') + '><span>' + T('Wenn ich Punkte bekomme, darf mein Spitzname auf die Ehrenliste.', 'If I earn points, my nickname may appear on the hall of fame.') + '</span></label>' +
      '<div class="err" id="merr" role="alert" hidden></div>' +
      '<div class="cta"><button type="submit" class="btn">' + I('mail') + T('E-Mail öffnen', 'Open e-mail') + '</button><button type="button" class="lk" id="mcopy">' + T('Text kopieren', 'Copy text') + '</button><button type="button" class="lk" id="mclear">' + T('Formular leeren', 'Clear form') + '</button></div>' +
      '<div class="qs"><details><summary>' + T('So sieht deine Nachricht aus', 'Preview your message') + '</summary><pre id="mprev">' + esc(mailBody()) + '</pre></details>' +
      '<details><summary>' + T('Es öffnet sich kein E-Mail-Programm?', 'No e-mail app opens?') + '</summary><div class="tx"><p>' + T('Dann kopiere den Text und schick ihn an', 'Then copy the text and send it to') + ' <b>' + MAIL + '</b>. <button type="button" class="lk" id="mcaddr">' + T('Adresse kopieren', 'Copy address') + '</button></p></div></details></div>' +
      '</form>',
      '<p class="box">' + T('<b>Bitte schreib keinen echten Namen, keine Adresse und keine Telefonnummer.</b> Bist du unter 16? Dann frag einen Erwachsenen, bevor du die E-Mail abschickst.',
        '<b>Please don’t write your real name, address or phone number.</b> Are you under 16? Then ask an adult before you send the e-mail.') + '</p>');
  }
  // Felder, die von der Art abhängen (Frage-Text, bei Fehlern Schritte, Wie oft, Fehler-Liste) – beim Wechsel der Art wird nur das neu gemalt
  function kindPart() {
    const d = draft, k = KINDS[d.k] ? d.k : 'fehler', q = QL[k], bugK = k === 'fehler';
    return '<label class="fl">' + T(q[0], q[1]) + ' <em>*</em><textarea data-f="x" rows="5" maxlength="3000" placeholder="' + T(q[2], q[3]) + '">' + esc(d.x) + '</textarea></label>' +
    (bugK ? '<label class="fl">' + T('Wie kann ich den Fehler auslösen?', 'How can I make the bug happen?') + ' <small>' + T('(Schritt für Schritt)', '(step by step)') + '</small>' +
      '<textarea data-f="st" rows="3" maxlength="1500" placeholder="' + T('1. Zockmix öffnen&#10;2. …', '1. Open Zockmix&#10;2. …') + '">' + esc(d.st) + '</textarea></label>' +
      '<fieldset class="seg"><legend>' + T('Wie oft passiert das?', 'How often does it happen?') + '</legend>' +
      [['immer', 'Immer', 'Always'], ['manchmal', 'Manchmal', 'Sometimes'], ['einmal', 'Nur einmal', 'Just once']].map(o =>
        '<label' + (d.oft === o[0] ? ' class="on"' : '') + '><input type="radio" name="oft" value="' + o[0] + '"' + (d.oft === o[0] ? ' checked' : '') + '>' + T(o[1], o[2]) + '</label>').join('') + '</fieldset>' +
      '<div class="qs opt"><details' + (d.log ? ' open' : '') + '><summary>' + T('Fehler-Liste aus Zockmix einfügen', 'Paste the error list from Zockmix') + ' <small>' + T('(hilft mir am meisten)', '(helps me the most)') + '</small></summary>' +
      '<p class="hint">' + T('In Zockmix: Einstellungen → „Hilfe für Tester“ → „Fehler-Liste“ → „Kopieren“. Dann hier lange drücken und „Einfügen“ wählen.',
        'In Zockmix: Settings → “Help for testers” → “Error list” → “Copy”. Then long-press here and choose “Paste”.') + '</p>' +
      '<textarea data-f="log" rows="4" maxlength="20000" aria-label="' + T('Fehler-Liste', 'Error list') + '">' + esc(d.log) + '</textarea></details></div>' : '');
  }
  // „Welches Spiel?“ / „Welcher Simulator?“: Kacheln mit den Zockmix-Bildern; nach dem Antippen nur noch die Wahl mit „Ändern“
  const gSel = () => (draft.g && pickList(draft.a).find(t => t.id === draft.g)) || null;
  function gPick() {
    const l = pickList(draft.a); if (!l.length) return '';
    const sim = draft.a === 'sim', sel = gSel(), lab = sim ? T('Welcher Simulator?', 'Which simulator?') : T('Welches Spiel?', 'Which game?');
    if (sel) return '<div class="fl">' + lab + '<div class="gsel">' + art(sel.id) + '<span>' + esc(tName(sel)) + '</span><button type="button" class="lk" data-gchange>' + T('Ändern', 'Change') + '</button></div></div>';
    return '<div class="fl">' + lab + ' <small>' + T('(antippen, wenn du es weißt)', '(tap it if you know)') + '</small>' +
      (sim ? '' : '<label class="sbox">' + I('search') + '<input type="search" id="gq" value="' + esc(st.gq) + '" placeholder="' + T('Spiel suchen', 'Search for a game') + '" aria-label="' + T('Spiel suchen', 'Search for a game') + '"></label>') +
      '<div class="gbox' + (sim ? ' sims' : '') + '" id="gbox">' + gList() + '</div></div>';
  }
  function gList() {
    const l = pickList(draft.a), q = fold(st.gq).trim();
    const tile = t => '<button type="button" class="gtile" data-game="' + t.id + '">' + art(t.id) + '<span>' + esc(tName(t)) + '</span></button>';
    if (draft.a === 'sim') return '<div class="ggrid">' + l.map(tile).join('') + '</div>';
    const f = l.filter(t => !q || fold(t.de + ' ' + t.en).includes(q)), other = f.filter(t => !CATS.some(c => c[0] === t.cat));
    if (!f.length) return '<p>' + T('Kein Spiel gefunden.', 'No game found.') + '</p>';
    return CATS.map(c => { const cl = f.filter(t => t.cat === c[0]); return cl.length ? '<h4>' + T(c[1], c[2]) + '</h4><div class="ggrid">' + cl.map(tile).join('') + '</div>' : ''; }).join('') +
      (other.length ? '<h4>' + T('Weitere', 'More') + '</h4><div class="ggrid">' + other.map(tile).join('') + '</div>' : '');
  }
  function formChanged() {
    const p = $('#mprev'); if (p) p.textContent = mailBody();
    const er = $('#merr'); if (er && !er.hidden && draft.a && String(draft.x).trim().length >= 8) er.hidden = true;
  }
  function thanks() {
    const burst = st.burst && !RM; st.burst = false;
    const cols = ['#ffc93c', '#ff6b1a', '#17194a', '#1f8a5b', '#3542d6'];
    let conf = '';
    if (burst) for (let i = 0; i < 26; i++) conf += '<i style="--x:' + (Math.random() * 2 - 1).toFixed(2) + ';--y:' + Math.random().toFixed(2) + ';--r:' + Math.round(Math.random() * 720 - 360) + 'deg;--d:' + Math.round(Math.random() * 160) + 'ms;--c:' + cols[i % cols.length] + '"></i>';
    const nick = String(draft.nick || '').trim();
    return '<section class="thx"><div class="conf" aria-hidden="true">' + conf + '</div><div class="wrap"><h1>' + T('Danke', 'Thank you') + (nick ? ', ' + esc(nick) : '') + '!</h1>' +
      '<p>' + T('Hat sich dein E-Mail-Programm geöffnet? Dann tippe dort auf <b>Senden</b>. Ich lese jede Nachricht selbst, eine Antwort kann aber ein paar Tage dauern.',
        'Did your e-mail app open? Then tap <b>Send</b> there. I read every message myself, but an answer can take a few days.') + '</p>' +
      '<p>' + T('Wenn ich deine Meldung aufnehme, steht sie bald unter „Fehler“ oder „Ideen“. Hat sie mir geholfen, bekommst du einen Helfer-Code.',
        'If I add your report, you’ll soon find it under “Bugs” or “Ideas”. If it helped me, you’ll get a helper code.') + '</p>' +
      '<div class="cta"><button class="btn txt" id="tnew">' + T('Noch etwas melden', 'Send another one') + '</button><button class="lk" id="tback">' + T('Es hat sich nichts geöffnet, zurück zum Text', 'Nothing opened, back to the text') + '</button></div></div></section>' + foot();
  }
  function mailSubject() {
    const k = KINDS[draft.k] || KINDS.fehler, a = draft.a ? area(draft.a) : null;
    const first = String(draft.x || '').trim().replace(/\s+/g, ' ');
    const g = gSel();
    return '[Zockmix ' + T(k[1], k[2]) + (draft.ref ? ' ' + draft.ref : '') + '] ' + (a ? (g ? tName(g) : T(a[1], a[2])) + ': ' : '') + (first.length > 50 ? first.slice(0, 48) + '…' : first);
  }
  function mailBody(cut) {
    const d = draft, k = KINDS[d.k] || KINDS.fehler, q = QL[d.k] || QL.fehler, L = [];
    L.push(T('Art', 'Type') + ': ' + T(k[1], k[2]));
    if (d.ref) { const r = findRef(d.ref); L.push(T('Gehört zu', 'About') + ': ' + d.ref + (r ? ' – ' + F(r, 't') : '')); }
    const g = gSel();
    L.push(T('Bereich', 'Area') + ': ' + (d.a ? areaName(d.a) : '–') + (g ? ' – ' + tName(g) : '') + (String(d.w || '').trim() ? ' – ' + d.w.trim() : ''));
    L.push('', T(q[0], q[1]), d.x.trim() || '…');
    if (d.k === 'fehler') {
      if (d.st.trim()) L.push('', T('So kann man ihn auslösen', 'How to make it happen') + ':', d.st.trim());
      if (d.oft) L.push('', T('Wie oft', 'How often') + ': ' + ({ immer: T('immer', 'always'), manchmal: T('manchmal', 'sometimes'), einmal: T('nur einmal', 'just once') }[d.oft] || d.oft));
    }
    if (d.dev.trim() || d.ver.trim()) L.push('');
    if (d.dev.trim()) L.push(T('Handy', 'Phone') + ': ' + d.dev.trim());
    if (d.ver.trim()) L.push(T('Zockmix-Version', 'Zockmix version') + ': ' + d.ver.trim());
    if (d.nick.trim()) L.push('', T('Spitzname', 'Nickname') + ': ' + d.nick.trim() + ' (' + T('Ehrenliste', 'hall of fame') + ': ' + (d.pub ? T('ja', 'yes') : T('nein', 'no')) + ')');
    if (d.k === 'fehler' && d.log.trim()) {
      let log = d.log.trim();
      if (cut && log.length > cut) log = log.slice(0, cut) + '\n[… ' + T('gekürzt – den Rest bitte mit „Text kopieren“ schicken', 'shortened – please send the rest with “Copy text”') + ']';
      L.push('', T('Fehler-Liste aus Zockmix', 'Error list from Zockmix') + ':', log);
    }
    L.push('', '— ' + T('geschrieben im Zockwerk', 'written in Zockwerk'));
    return L.join('\n');
  }
  function check() {
    const e = [];
    if (!draft.a) e.push(T('Bitte wähle einen Bereich.', 'Please choose an area.'));
    if (String(draft.x).trim().length < 8) e.push(T('Schreib bitte ein bisschen mehr, damit ich es verstehe.', 'Please write a little more so I understand.'));
    const el = $('#merr');
    if (el) { el.hidden = !e.length; el.innerHTML = e.map(esc).join('<br>'); }
    if (e.length && el) { el.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    return !e.length;
  }
  function sendMail() {
    if (!check()) return;
    LS.set('draft', draft);
    const full = mailBody(), body = full.length > 3500 ? mailBody(Math.max(300, 3500 - (full.length - draft.log.trim().length))) : full;
    const a = document.createElement('a');
    a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(mailSubject()) + '&body=' + encodeURIComponent(body);
    document.body.appendChild(a); a.click(); a.remove();
    if (body !== full) toast(T('Die Fehler-Liste war sehr lang und wurde gekürzt.', 'The error list was very long and got shortened.'));
    // Formular für die nächste Meldung leeren – Handy-Modell, Version und Spitzname bleiben. „Zurück zum Text“ holt alles zurück (zmh-sent),
    // falls sich kein E-Mail-Programm geöffnet hat.
    LS.set('sent', draft);
    clearTimeout(saveT); draft = Object.assign(D0(), { dev: draft.dev, ver: draft.ver, nick: draft.nick, pub: draft.pub }); st.gq = ''; LS.set('draft', draft);
    st.thx = true; st.burst = true; setTimeout(() => { render(); window.scrollTo(0, 0); }, 400);
  }
  function setDraftK(k, ref, a) {
    draft.k = KINDS[k] ? k : 'fehler';
    draft.ref = ref || '';
    if (a && a !== draft.a) { draft.a = a; draft.g = ''; }
    const g = ref && gameOf(findRef(ref)); if (g) draft.g = g;
    st.thx = false; LS.set('draft', draft);
  }

  // ---------- Reiter: Helfer ----------
  function myHelper() { const c = LS.get('code', ''); if (!c) return null; const h = C.hash(c); return h ? helpers.find(x => x.h === h) || null : null; }
  function vHelp() {
    const me = myHelper(), msc = me && score(me);
    const board = helpers.filter(h => h.pub).map(h => ({ h, sc: score(h) })).sort((a, b) => (b.sc.pts - a.sc.pts) || String(a.h.seit || '').localeCompare(String(b.h.seit || '')));
    const sec = (h, sub, body) => '<section class="sec"><div class="wrap two"><div class="head"><h2>' + h + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + body + '</div></section>';
    return '<section class="page hp"><div class="wrap two"><div class="head"><h1>' + T('Helfer', 'Helpers') + '</h1><p>' + T('Hilfst du mir, Zockmix besser zu machen, bekommst du dafür Punkte und einen Rang.', 'If you help me make Zockmix better, you get points and a rank.') + '</p></div>' + (me ? card(me) : codeBox()) + '</div></section>' +
      sec(T('Die Ränge', 'The ranks'), '', '<ol class="ranks">' + RANKS.map((r, i) => '<li' + (msc && rankOf(msc.pts) === i ? ' class="me"' : '') + '>' + emb(r[1], r[4]) + '<b>' + T(r[2], r[3]) + '</b><span>' + (i ? T('ab ', 'from ') + r[0] + ' ' + T('Punkten', 'points') : T('zum Start', 'to start')) + '</span></li>').join('') + '</ol>') +
      sec(T('Dafür gibt es Punkte', 'What earns points'), '', '<div class="sheet"><dl>' + POINTS.map(p => '<div class="row"><dt>' + T(p[1], p[2]) + '</dt><dd class="pt">+' + p[0] + '</dd></div>').join('') + '</dl></div>') +
      sec(T('Abzeichen', 'Badges'), T('Die bekommst du für besondere Sachen dazu.', 'You get these on top for special things.'), '<div class="bad' + (msc ? ' has' : '') + '">' +
        BADGES.map(b => '<div' + (msc && msc.got.includes(b) ? ' class="got"' : '') + '>' + emb(b[1], b[7]) + '<span><b>' + T(b[2], b[3]) + '</b><small>' + T(b[4], b[5]) + '</small></span></div>').join('') + '</div>') +
      sec(T('Ehrenliste', 'Hall of fame'), '', board.length ? fame(board, me) : '<p class="none">' + T('Hier steht noch niemand. Der erste Platz ist frei.', 'Nobody’s here yet. First place is open.') + '</p>') + foot();
  }
  function codeBox() {
    return '<div class="sheet code"><h2>' + T('Hast du einen Helfer-Code?', 'Do you have a helper code?') + '</h2>' +
      '<p>' + T('Den schicke ich dir, wenn deine Meldung mir geholfen hat. Gib ihn hier ein, dann siehst du deine Punkte.', 'I send you one when your report has helped me. Enter it here to see your points.') + '</p>' +
      '<form id="cf" class="cf"><input id="cin" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ZM-XXXX-XXXX" aria-label="' + T('Helfer-Code', 'Helper code') + '">' +
      '<button class="btn txt">' + T('Zeigen', 'Show') + '</button></form><div class="err" id="cerr" role="alert" hidden></div></div>';
  }
  function card(h) {
    const sc = score(h), ri = rankOf(sc.pts), r = RANKS[ri], nx = RANKS[ri + 1];
    const pct = nx ? Math.round(100 * (sc.pts - r[0]) / (nx[0] - r[0])) : 100;
    return '<div class="hcard">' + av(h, 'big') + '<h2>' + esc(h.n) + '</h2><p class="r">' + T(r[2], r[3]) + ', ' + sc.pts + ' ' + T('Punkte', 'points') + '</p>' +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
      '<p class="n">' + (nx ? T('Noch', 'Only') + ' ' + (nx[0] - sc.pts) + ' ' + T('Punkte bis', 'points to') + ' ' + T(nx[2], nx[3]) : T('Höher geht es nicht.', 'It doesn’t get any higher.')) + '</p>' +
      (sc.got.length ? '<div class="hb">' + sc.got.map(b => '<span title="' + esc(T(b[4], b[5])) + '" style="--c:' + b[7] + '">' + T(b[2], b[3]) + '</span>').join('') + '</div>' : '') +
      (sc.it.length ? '<div class="qs"><details><summary>' + T('Deine Beiträge', 'Your contributions') + ' <small>(' + sc.it.length + ')</small></summary><ul>' +
        sc.it.map(x => '<li><span>' + (x.ref ? '<a href="' + x.ref + '">' + esc(x.t) + '</a>' : esc(x.t)) + '<small>' + fmtDate(x.d) + '</small></span><b>+' + x.p + '</b></li>').join('') + '</ul></details></div>' : '') +
      '<p class="n">' + (h.pub ? T('Du stehst auf der Ehrenliste.', 'You’re on the hall of fame.') : T('Du stehst nicht auf der Ehrenliste, nur du siehst diese Karte.', 'You’re not on the hall of fame. Only you see this card.')) + '</p>' +
      '<button class="lk" id="cout">' + T('Code auf diesem Handy vergessen', 'Forget code on this phone') + '</button></div>';
  }
  function fame(board, me) {
    return '<ol class="fame">' + board.map((x, i) => { const r = RANKS[rankOf(x.sc.pts)], my = me && me.id === x.h.id;
      return '<li' + (my ? ' class="me"' : '') + '><em>' + (i + 1) + '</em>' + av(x.h) + '<span><b>' + esc(x.h.n) + (my ? ' (' + T('du', 'you') + ')' : '') + '</b><small>' + T(r[2], r[3]) + '</small></span><strong>' + x.sc.pts + '</strong></li>'; }).join('') + '</ol>';
  }

  // ---------- Anzeigen ----------
  const VIEWS = { start: vStart, fehler: vBugs, melden: vReport, ideen: vIdeas, helfer: vHelp, artikel: vArticles };
  function render() { const v = $('#view'); v.innerHTML = VIEWS[cur](); v.className = 'v-' + cur; schieber(); }
  // ---------- Seitenwechsel: kurze Übergänge (rund 0,3 s, css „Übergänge“) ----------
  // Ein Reiter weiter rechts kommt von rechts, einer weiter links von links (--d). Kann der Browser „View Transitions“, schiebt sich die alte
  // Seite dabei hinaus, und beim Öffnen eines Tipps wird aus dem kleinen Bild das Handy. Sonst kommt nur die neue Seite herein (Klasse rein).
  // Wer im Handy „Animationen aus“ eingestellt hat (RM), bekommt alles ohne Bewegung.
  const RANG = { start: 0, artikel: .3, fehler: 1, melden: 2, ideen: 3, helfer: 4 };
  const rang = (t, f) => RANG[t] + (PAGES[t] && f ? .3 : 0);
  const sicht = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.bottom > 70 && r.top < innerHeight - 40 ? el : null; };
  // Bild eines Tipps: in der Liste die kleine Kachel, auf der Lese-Seite das Handy
  const tippBild = (tab, f, id) => (tab === 'artikel' && f ? $('#view .shot .phone') : $('#view a.rw[href="#artikel/' + id + '"] .art'));
  // Zurück-Taste: wieder an die alte Stelle (stelle = Seite → Höhe). Getippte Links fangen oben an.
  const stelle = {}; let ort = '', getippt = false;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function route() {
    const h = decodeURIComponent((location.hash || '').slice(1)).split('/');
    const tab = TABS.includes(h[0]) || PAGES[h[0]] ? h[0] : 'start', f = h[1] || '', alt = cur, altF = focusId, same = tab === alt && (!PAGES[tab] || f === altF), zurueck = !getippt;
    getippt = false;
    const zeig = () => {
      cur = tab; focusId = f; ort = tab + '/' + f; dots[tabOf(tab)] = false;
      if (tab === 'melden' && alt && alt !== 'melden') st.thx = false;
      if (f && tab === 'fehler') { st.bf = 'alle'; st.ba = ''; st.bq = ''; }
      paintChrome(); render(); voteBar();
      const el = f && !PAGES[tab] && document.getElementById('i-' + f);
      if (el) { if (same && !RM) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80); else el.scrollIntoView({ block: 'center' }); }
      else if (!same) window.scrollTo(0, (alt && zurueck && stelle[ort]) || 0);
    };
    if (!alt || same || RM) { zeig(); return; }
    $('#tabs').classList.add('geht');   // ab jetzt hüpft das Bildchen des neuen Reiters kurz
    document.documentElement.style.setProperty('--d', rang(tab, f) >= rang(alt, altF) ? 1 : -1);
    if (!document.startViewTransition) { zeig(); const v = $('#view'); v.classList.add('rein'); setTimeout(() => v.classList.remove('rein'), 400); return; }
    const id = tab === 'artikel' && f ? f : alt === 'artikel' ? altF : '', a = id && !(tab === 'artikel' && f && alt === 'artikel' && altF) ? sicht(tippBild(alt, altF, id)) : null;
    if (a) a.style.viewTransitionName = 'bild';
    const vt = document.startViewTransition(() => {
      zeig(); const b = a && sicht(tippBild(tab, f, id)); if (!b) return null;
      b.style.viewTransitionName = 'bild'; vt.finished.then(() => { b.style.viewTransitionName = ''; }, () => { /* abgebrochen: egal */ });
      const im = $('img', b);   // Tipp öffnen: ganz kurz auf das Bild im Handy warten, damit es nicht leer hereinkommt
      return im && !im.complete ? Promise.race([im.decode().catch(() => { /* kein Bild, kein Problem */ }), new Promise(ok => setTimeout(ok, 180))]) : null;
    });
    vt.ready.catch(() => { /* schneller Doppel-Tipp: Der erste Übergang fällt aus, die Seite stimmt trotzdem */ });
  }
  // Feine Linie unter dem Kopf, sobald gescrollt ist
  const line = () => { stelle[ort] = window.scrollY; $('#top').classList.toggle('line', window.scrollY > 6); };
  window.addEventListener('scroll', line, { passive: true });

  // ---------- Bedienung ----------
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a, [data-more]');
    if (!t) return;
    if (t.tagName === 'A' && (t.getAttribute('href') || '')[0] === '#') getippt = t.getAttribute('href') !== location.hash;
    if (t.dataset.k) {
      setDraftK(t.dataset.k, '', t.dataset.a || '');
      if (t.dataset.g && pickList(draft.a).some(x => x.id === t.dataset.g)) { draft.g = t.dataset.g; LS.set('draft', draft); }
    }
    if (t.dataset.fav) { fav = t.dataset.fav; LS.set('fav', fav); st.favPick = false; st.fq = ''; paintFav(true); return; }
    if (t.dataset.go) { e.preventDefault(); const el = document.getElementById(t.dataset.go); if (el) el.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); return; }
    if (t.dataset.bf) { st.bf = t.dataset.bf; if (cur === 'fehler') { e.preventDefault(); $$('.chips:not(.achips) button').forEach(c => c.setAttribute('aria-pressed', String(c === t))); neueListe(); } return; }
    if (t.dataset.ba != null && cur === 'fehler') { e.preventDefault(); st.ba = t.dataset.ba; $$('.achips button').forEach(c => c.setAttribute('aria-pressed', String(c === t))); neueListe(); return; }
    if (t.dataset.area) {
      const a = t.dataset.area; if (a !== draft.a) { draft.a = a; draft.g = ''; st.gq = ''; }
      $$('#arow .atile').forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      $('#gpick').innerHTML = gPick(); saveDraft(); formChanged(); return;
    }
    if (t.dataset.game) { draft.g = t.dataset.game; st.gq = ''; $('#gpick').innerHTML = gPick(); saveDraft(); formChanged(); const gp = $('#gpick'); if (gp.getBoundingClientRect().top < 70) gp.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); return; }
    if (t.hasAttribute('data-gchange')) { draft.g = ''; st.gq = ''; $('#gpick').innerHTML = gPick(); saveDraft(); formChanged(); return; }
    if (t.dataset.l) { EN = t.dataset.l === 'en'; LS.set('lang', EN ? 'en' : 'de'); paintChrome(); render(); voteBar(); return; }
    if (t.dataset.like) { toggleLike(t.dataset.like, t); return; }
    if (t.hasAttribute('data-more')) { $('.tx', t.closest('article')).classList.remove('clamp'); t.hidden = true; return; }
    if (t.dataset.me) {
      const r = findRef(t.dataset.me);
      setDraftK(t.dataset.me[0] === 'I' ? 'idee' : 'fehler', t.dataset.me, r && r.a);
      getippt = true; location.hash = '#melden'; return;
    }
    if (t.hasAttribute('data-unref')) { draft.ref = ''; saveDraft(); t.parentNode.hidden = true; formChanged(); return; }
    switch (t.id) {
      case 'mcopy': if (check()) copy(mailSubject() + '\n\n' + mailBody(), T('Text kopiert!', 'Text copied!')); break;
      case 'mcaddr': copy(MAIL, T('Adresse kopiert!', 'Address copied!')); break;
      case 'mclear': if (confirm(T('Alles im Formular löschen?', 'Clear everything in the form?'))) { draft = D0(); LS.del('draft'); render(); } break;
      case 'tnew': st.thx = false; render(); break;
      case 'tback': { const sv = LS.get('sent', null); if (sv) { draft = Object.assign(D0(), sv); LS.set('draft', draft); } st.thx = false; render(); break; }
      case 'vsend': sendVotes(); break;
      case 'pmore': st.allPosts = true; t.insertAdjacentHTML('beforebegin', posts.slice(PN).map(post).join('')); t.hidden = true; break;
      case 'vhide': st.vbHide = unsent().length; voteBar(); break;
      case 'favgo': st.favPick = true; st.fq = ''; paintFav(true); break;
      case 'favx': st.favPick = false; paintFav(true); break;
      case 'cout': LS.del('code'); render(); toast(T('Code vergessen.', 'Code forgotten.')); break;
      case 'instBtn': if (instEv) { instEv.prompt(); instEv.userChoice.finally(() => { instEv = null; const b = $('#instBtn'); if (b) b.hidden = true; }); } break;
      case 'wipe':
        if (confirm(T('Sprache, Entwurf, Lieblingsspiel, Likes und Helfer-Code auf diesem Handy löschen?', 'Delete language, draft, favorite game, likes and helper code on this phone?'))) {
          ['lang', 'draft', 'sent', 'code', 'seen', 'likes', 'fav'].forEach(LS.del); draft = D0(); likes = {}; fav = ''; toast(T('Gelöscht.', 'Deleted.')); render(); voteBar();
        }
        break;
    }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'bar') return;   // macht schieber() selbst
    if (t.id === 'bq') { st.bq = t.value; $('#blist').innerHTML = bugList(); return; }
    if (t.id === 'fq') { st.fq = t.value; const fg = $('#fgrid'); if (fg) { fg.innerHTML = favGrid(); fg.scrollTop = 0; } return; }
    if (t.id === 'gq') { st.gq = t.value; const gb = $('#gbox'); if (gb) { gb.innerHTML = gList(); gb.scrollTop = 0; } return; }
    if (t.dataset.f) setField(t);
  });
  function setField(t) {
    {
      draft[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; saveDraft(); formChanged();
    }
  }
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.f) { setField(t); return; }
    if (t.name === 'k') {
      draft.k = t.value; saveDraft();
      $$('.kinds .kind').forEach(l => l.classList.toggle('on', l.contains(t)));
      const kp = $('#kpart'); if (kp) kp.innerHTML = kindPart();
      formChanged(); return;
    }
    if (t.name === 'oft') { draft.oft = t.value; saveDraft(); t.closest('fieldset').querySelectorAll('label').forEach(l => l.classList.toggle('on', l.contains(t))); const p = $('#mprev'); if (p) p.textContent = mailBody(); }
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'mf') { const ae = document.activeElement; if (ae && ae.id === 'gq') { ae.blur(); return; } return sendMail(); }   // Enter in „Spiel suchen“ schickt nichts ab
    if (e.target.id === 'cf') {
      const v = $('#cin').value, er = $('#cerr');
      const bad = msg => { er.hidden = false; er.textContent = msg; er.classList.remove('shake'); void er.offsetWidth; er.classList.add('shake'); };
      if (!C.ok(v)) { bad(T('So sieht ein Helfer-Code aus: ZM-ABCD-2345', 'A helper code looks like this: ZM-ABCD-2345')); return; }
      const h = helpers.find(x => x.h === C.hash(v));
      if (!h) { bad(T('Diesen Code kenne ich noch nicht. Neue Codes stehen manchmal erst nach ein paar Tagen hier.', 'I don’t know this code yet. New codes sometimes only show up after a few days.')); return; }
      LS.set('code', C.fmt(v)); render(); toast(T('Hallo ', 'Hi ') + h.n + '!');
    }
  });

  function toggleLike(id, btn) {
    if (likes[id]) delete likes[id]; else likes[id] = { b: baseOf(id), s: 0, d: today };
    LS.set('likes', likes);
    const w = document.createElement('div'); w.innerHTML = likeBtn(id, btn.dataset.kind); const nb = w.firstChild;
    btn.replaceWith(nb);
    if (likes[id]) nb.classList.add('pop');
    voteBar();
  }
  // Leiste über den Reitern: „x Stimmen noch nicht geschickt – Senden“
  function voteBar() {
    const n = unsent().length, bar = $('#vbar'), show = n > 0 && n > (st.vbHide || 0) && cur !== 'melden';
    document.body.classList.toggle('vb', show);
    if (!show) { bar.hidden = true; return; }
    bar.innerHTML = '<span>' + (n === 1 ? T('1 Stimme', '1 vote') : n + ' ' + T('Stimmen', 'votes')) + ' ' + T('noch nicht geschickt', 'not sent yet') +
      '<small>' + T('Sie zählen, wenn du sie mir schickst.', 'They count once you send them to me.') + '</small></span>' +
      '<button class="btn sm" id="vsend">' + T('Senden', 'Send') + '</button><button class="x" id="vhide" aria-label="' + T('Später', 'Later') + '">' + I('x') + '</button>';
    bar.hidden = false;
  }
  function sendVotes() {
    const ids = unsent(); if (!ids.length) return;
    const KN = { b: ['Beitrag', 'Post'], a: ['Artikel', 'Article'], F: ['Fehler – hab ich auch', 'Bug – me too'], I: ['Idee – will ich auch', 'Idea – want it too'] };
    const L = [T('Meine Stimmen aus dem Zockwerk:', 'My votes from Zockwerk:'), ''];
    ids.forEach(id => { const o = findAny(id), k = KN[id[0]] || KN.b; L.push('+1 ' + id + ' (' + T(k[0], k[1]) + '): ' + F(o, 't')); });
    L.push('', '— ' + T('geschrieben im Zockwerk', 'written in Zockwerk'));
    const a = document.createElement('a');
    a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('[Zockmix ' + T('Stimmen', 'Votes') + '] ' + ids.join(', ')) + '&body=' + encodeURIComponent(L.join('\n'));
    document.body.appendChild(a); a.click(); a.remove();
    ids.forEach(id => { likes[id].s = 1; }); LS.set('likes', likes); st.vbHide = 0; voteBar();
    toast(T('Danke! Tippe im E-Mail-Programm auf Senden.', 'Thanks! Tap Send in your e-mail app.'));
  }

  // ---------- Als App installieren ----------
  let instEv = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; const b = $('#instBtn'); if (b) b.hidden = false; });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    // Neue Fassung online? Die als App installierte Seite fragt beim Start und beim Zurückkommen nach. Kommt die neue Fassung gleich beim
    // Start (erste 5 s), lädt die Seite einmal neu; sonst erst beim nächsten Zurückkommen (der Entwurf beim Melden ist dann schon gemerkt).
    const hadCtl = !!navigator.serviceWorker.controller;
    let swReg = null, updReady = false, reloaded = false;
    const reload = () => { if (!reloaded) { reloaded = true; location.reload(); } };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadCtl || reloaded) return;
      if (performance.now() < 5000) reload();
      else { updReady = true; toast(T('Es gibt eine neue Fassung vom Zockwerk. Sie kommt beim nächsten Öffnen.', 'There’s a new version of Zockwerk. It loads next time you open it.')); }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (updReady) { LS.set('draft', draft); reload(); } else if (swReg) swReg.update().catch(() => { /* ohne Netz egal */ });
    });
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(r => { swReg = r; }).catch(() => { /* ohne Offline-Speicher geht es auch */ }));
  }

  // Aus Zockmix geöffnet: #lang=de|en&v=<Version> – Sprache übernehmen, Version ins Formular, dann zur Startseite
  function fromApp() {
    const h = (location.hash || '').slice(1); if (!/^lang=/.test(h)) return;
    const p = new URLSearchParams(h), l = p.get('lang'), v = p.get('v') || '';
    if (l === 'de' || l === 'en') { EN = l === 'en'; LS.set('lang', l); }
    if (/^\d+(\.\d+)*$/.test(v) && !draft.ver) { draft.ver = v; LS.set('draft', draft); }
    try { history.replaceState(null, '', location.pathname + location.search + '#start'); } catch (e) { location.hash = '#start'; }
  }
  window.addEventListener('hashchange', () => { fromApp(); route(); });
  fromApp();
  route();
  // Test-Hilfe (für Prüf-Skripte)
  window.__zh = { likes: () => likes, unsent: () => unsent(), score: h => score(h), draft: () => draft, body: () => mailBody(), subject: () => mailSubject(), st, render, go: h => { location.hash = h; } };
})();
