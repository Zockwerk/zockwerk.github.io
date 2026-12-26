/* Beiträge (Neuigkeiten) – NEUESTE OBEN. Nur der Entwickler schreibt hier.
   KURZ HALTEN (Wunsch vom 26.12.2026): ein, zwei Sätze je Beitrag, alles Weitere als kleine Kacheln in „auch“. Kommt ein neues Update, fliegen alte Beiträge raus.
   Felder: id (b + Zahl, nie doppelt, zuletzt b29), d Datum JJJJ-MM-TT, k Art (neu | update | tipp | test | info), g Kachel-Bild (id eines Spiels/Bereichs aus js/spiele.js, z. B. squad, zocki, burg – darf fehlen),
   de/en { t Titel, x Text }, auch: [[id aus js/spiele.js, 'drei, vier Wörter', 'three, four words'], …] (freiwillig, gerade Zahl),
   l Zahl der Likes (freiwillig, aus den Stimmen-E-Mails zusammengezählt). Im Text: Leerzeile = neuer Absatz, Zeilen mit „- “ = Liste, **fett**,
   [Link-Text](#fehler/F-017) springt in der Hilfe, [Link-Text](https://…) öffnet eine Webseite. Englisch darf fehlen (dann Deutsch). */
window.ZH = window.ZH || {};
ZH.posts = [
  { id: 'b29', d: '2026-12-21', k: 'neu',
    de: { t: 'Zockmix kannst du jetzt testen',
      x: 'Im Play Store gibt es dafür den Knopf „Testen“. Dann läuft Zockmix 30 Minuten lang, mit allen 64 Spielen.' },
    en: { t: 'You can try Zockmix now',
      x: 'Google Play now has a trial. It runs for 30 minutes, with all 64 games.' } },
  { id: 'b28', d: '2026-12-12', k: 'update', g: 'squad',
    de: { t: 'In Tor-Truppe liegt Schnee',
      x: 'Bis Ende Februar läuft deine Truppe durch eine verschneite Stadt. Der Boss ist jetzt ein Stahl-Koloss mit Hammer. Repariert sind [Bowling](#fehler/F-017) und [Power-Held](#fehler/F-018).' },
    en: { t: 'There’s snow in Gate Squad',
      x: 'Until the end of February, your squad runs through a snowy city. The boss is now a steel colossus with a hammer. [Bowling](#fehler/F-017) and [Power Hero](#fehler/F-018) are fixed.' },
    auch: [['castle', 'vom Knappen bis zum König', 'from squire to king'], ['runner', 'neue Dinos und Hügel', 'new dinos and hills'],
      ['zocki', 'lernt acht Kunststücke', 'learns eight tricks'], ['baumix', 'Karussell zum Mitfahren', 'a merry-go-round to ride'],
      ['chillmix', 'vier neue Spielzeuge', 'four new toys'], ['quizmix', 'neu: „Stimmt’s?“', 'new: “True or false?”']] },
  { id: 'b27', d: '2026-12-03', k: 'neu',
    de: { t: 'Zockmix ist im Google Play Store',
      x: 'Seit heute gibt es Zockmix in Deutschland, Österreich, der Schweiz und Luxemburg. Danke an alle, die getestet, Fehler gemeldet und Ideen geschickt haben.\n\n[Zockmix im Play Store](https://play.google.com/store/apps/details?id=de.zockmix.app)' },
    en: { t: 'Zockmix is on Google Play',
      x: 'Zockmix is out today in Germany, Austria, Switzerland and Luxembourg. Thank you to everyone who tested it, reported bugs and sent ideas.\n\n[Zockmix on Google Play](https://play.google.com/store/apps/details?id=de.zockmix.app)' } },
];
