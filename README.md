# Zockmix – Infoseite und Zockwerk

Kleine Webseite zur Android-App **Zockmix** (Deutsch + English, Sprachwahl oben rechts):

- Startseite: https://zockwerk.github.io/
- Datenschutz / Privacy: https://zockwerk.github.io/datenschutz.html
- Impressum / Legal notice: https://zockwerk.github.io/impressum.html
- **Zockwerk** (Hilfe-Seite: Neuigkeiten, Artikel, bekannte Fehler, Ideen, Melden): https://zockwerk.github.io/zockwerk/

Keine Cookies, kein Tracking, keine fremden Schriften. Quelle der Dateien: `store/webseite/` im (privaten) Zockmix-Projekt; der Ordner
`zockwerk/` ist eine Kopie des (privaten) Projekts `Zockmix-Support-` (ohne .md-Dateien und ohne `tools/`).

Seit 13.11.2026 hier (eigene GitHub-Organisation „Zockwerk“). Die alte Adresse (`…github.io/zockmix-info/`) leitet nur noch hierher weiter.

## Aufbau (neu am 18.12.2026, Runde 2 am Abend)

- `index.html` – Startseite: zwei Handys (vorne laufen echte Spielszenen, hinten die Startseite der App), Wand mit allen 70 Spielen,
  Schaukasten „Mehr Spaß“ (echte Bilder aller 10 Bereiche, das Handy dreht sich bei Quer-Bereichen), Eltern-Steckbrief, Fragen, Kontakt.
  Vorschau-Bild für geteilte Links: `img/teilen.jpg` (1200 × 630, `og:image`).
- `style.css` – Aussehen aller Seiten (auch Datenschutz und Impressum). Überschriften in der Zockmix-Schrift Lilita One
  (`fonts/lilita-one.woff2`, SIL Open Font License, Text in `fonts/OFL-LilitaOne.txt`), sonst die Schrift des Geräts.
- `site.js` – baut die Spiele-Wand aus `js/spiele.js` (Kachel-Bilder `img/kacheln.webp`, gemalt von Zockmix' eigenem CardArt),
  Rubriken-Knöpfe, auf dem Handy erst 15 Spiele mit „Alle 70 Spiele zeigen“; startet das Video im Handy (nicht bei „weniger Bewegung“
  oder Datensparmodus, nur wenn sichtbar) und steuert den Schaukasten „Mehr Spaß“.
- `lang.js` – Sprachwahl über die Adresse (`#de` / `#en`), nichts wird gespeichert.
- `img/de-hub.jpg` (+ `en-…`) – Startseite der App (Leistungs-Stufe 5, ohne Schnee, zuletzt 29.12.2026 mit 70 Spielen), aufgenommen mit
  `WINTER=0 node tools/store-bilder/mk5.js fotos de hub` im Zockmix-Projekt, dann auf 500 px Breite verkleinert.
- `img/spiel-de.mp4` / `spiel-en.mp4` (+ Standbild `.jpg`) – echte Spielszenen (Tor-Truppe, Stadt-Schlucker, Bowling-Bahn, Freizeitpark),
  `img/mehr/<bereich>-<de|en>.webp` – Bilder der 10 Bereiche (Lernmix nur Deutsch). Neu machen im Zockmix-Projekt: Szenen `web-…` in
  `tools/social-videos/serie/szenen-web.js` aufnehmen (`node rec3.js …`, Englisch mit `ZMV_LANG=en`), dann `python3 tools/webseite/bilder.py`
  und `python3 tools/webseite/video.py` (schreiben nach `store/webseite/img/`), danach hierher kopieren.
- `img/symbol.png` – App-Symbol in 192 px für Kopfleiste und Tab.
- Neue Spiele in Zockmix: im Projekt `Zockmix-Support-` `KACHEL_SCALE=1.5 KACHEL_DIR=../Zockmix/store/webseite node tools/kacheln.js`,
  dann `img/kacheln.webp` und `js/spiele.js` hierher kopieren und die Zahl „70“ in `index.html` anpassen. Kommt eine Zeile dazu, ändern sich auch
  `1000% 900%` in `style.css` und die festen Plätze `data-n`/`background-position` in `index.html` (am 29.12.2026 so gemacht, 9 Zeilen).
- `img/teilen.jpg` macht seit 29.12.2026 `node tools/webseite/teilen.js` im Zockmix-Projekt (Zahl der Spiele kommt von selbst).

## Google-Suche (31.12.2026)

- Google liest mit englischem Browser ein. `lang.js` (und `zockwerk/js/app.js`) geben Suchmaschinen deshalb die deutsche Hauptfassung, sonst steht in der Suche ein englischer Titel.
- In `index.html` steht für Google der Name der Seite („Zockmix“, `WebSite`) und was Zockmix ist (`MobileApplication`). Ohne das schreibt Google „GitHub“ über den Treffer. Bei einer neuen Spiele-Zahl auch dort ändern.
- Nach Änderungen das Datum (`lastmod`) in `sitemap.xml` nachziehen, dann in der Search Console die Adresse oben eintippen und „Indexierung beantragen“. Bis Google die Seite neu gelesen hat, dauert es einige Tage bis Wochen.

`google744b47dd1b17dd63.html` gehört zur Google Search Console (Anmeldung bei der Google-Suche, 27.12.2026). Nicht löschen, sonst verliert die Seite dort ihre Bestätigung.
