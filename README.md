# Zockmix – Infoseite und Zockwerk

Kleine Webseite zur Android-App **Zockmix** (Deutsch + English, Sprachwahl oben rechts):

- Startseite: https://zockwerk.github.io/
- Datenschutz / Privacy: https://zockwerk.github.io/datenschutz.html
- Impressum / Legal notice: https://zockwerk.github.io/impressum.html
- **Zockwerk** (Hilfe-Seite: Neuigkeiten, Artikel, bekannte Fehler, Ideen, Melden): https://zockwerk.github.io/zockwerk/

Keine Cookies, kein Tracking, keine fremden Schriften. Quelle der Dateien: `store/webseite/` im (privaten) Zockmix-Projekt; der Ordner
`zockwerk/` ist eine Kopie des (privaten) Projekts `Zockmix-Support-` (ohne .md-Dateien und ohne `tools/`).

Seit 13.11.2026 hier (eigene GitHub-Organisation „Zockwerk“). Die alte Adresse (`…github.io/zockmix-info/`) leitet nur noch hierher weiter.

## Aufbau (neu am 18.12.2026)

- `index.html` – Startseite: Handys mit echten App-Bildern, Wand mit allen 64 Spielen, „Mehr Spaß“, Eltern, Fragen, Kontakt.
- `style.css` – Aussehen aller Seiten (auch Datenschutz und Impressum). Überschriften in der Zockmix-Schrift Lilita One
  (`fonts/lilita-one.woff2`, SIL Open Font License, Text in `fonts/OFL-LilitaOne.txt`), sonst die Schrift des Geräts.
- `site.js` – baut die Spiele-Wand aus `js/spiele.js` (Kachel-Bilder `img/kacheln.webp`, gemalt von Zockmix' eigenem CardArt),
  Rubriken-Knöpfe, auf dem Handy erst 15 Spiele mit „Alle 64 Spiele zeigen“.
- `lang.js` – Sprachwahl über die Adresse (`#de` / `#en`), nichts wird gespeichert.
- `img/de-hub.jpg`, `img/de-squad.jpg` (+ `en-…`) – echte App-Bilder (Leistungs-Stufe 5, ohne Schnee), aufgenommen mit
  `WINTER=0 node tools/store-bilder/mk5.js fotos de hub squad` im Zockmix-Projekt, dann auf 500 px Breite verkleinert.
- Neue Spiele in Zockmix: im Projekt `Zockmix-Support-` `KACHEL_SCALE=1.5 KACHEL_DIR=../Zockmix/store/webseite node tools/kacheln.js`,
  dann `img/kacheln.webp` und `js/spiele.js` hierher kopieren und die Zahl „64“ in `index.html` anpassen.
