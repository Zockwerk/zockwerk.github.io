/* Beiträge (Neuigkeiten) – NEUESTE OBEN. Nur der Entwickler schreibt hier.
   KURZ HALTEN (Wunsch vom 26.12.2026): ein, zwei Sätze je Beitrag, alles Weitere als kleine Kacheln in „auch“. Kommt ein neues Update, fliegen alte Beiträge raus.
   Felder: id (b + Zahl, nie doppelt, zuletzt b30), d Datum JJJJ-MM-TT, k Art (neu | update | tipp | test | info), g Kachel-Bild (id eines Spiels/Bereichs aus js/spiele.js, z. B. squad, zocki, burg – darf fehlen),
   de/en { t Titel, x Text }, auch: [[id aus js/spiele.js, 'drei, vier Wörter', 'three, four words'], …] (freiwillig, gerade Zahl),
   l Zahl der Likes (freiwillig, aus den Stimmen-E-Mails zusammengezählt). Im Text: Leerzeile = neuer Absatz, Zeilen mit „- “ = Liste, **fett**,
   [Link-Text](#fehler/F-017) springt in der Hilfe, [Link-Text](https://…) öffnet eine Webseite. Englisch darf fehlen (dann Deutsch). */
window.ZH = window.ZH || {};
ZH.posts = [
  { id: 'b30', d: '2026-12-29', k: 'update', g: 'feuerwerk',
    de: { t: 'Das Update ist da: 70 Spiele',
      x: 'Neu sind sechs Spiele, eine Lupe zum Suchen und der Mix-Pokal, ein Turnier für 2 bis 8 Leute. [Burgen-Krieg](#fehler/F-015) und [Eis-Curling](#fehler/F-016) sind repariert.' },
    en: { t: 'The update is here: 70 games',
      x: 'It brings six new games, a search button and the Mix Cup, a tournament for 2 to 8 people. [Castle Conquest](#fehler/F-015) and [Ice Curling](#fehler/F-016) are fixed.' },
    auch: [['feuerwerk', 'mal was in den Himmel', 'paint the night sky'], ['ameisen', 'das Picknick stibitzen', 'raid the picnic'],
      ['leucht', 'Schiffe heimlotsen', 'light the way home'], ['schatten', 'verschieb die Sonne', 'drag the sun around'],
      ['kraken', 'jeder Finger ist ein Arm', 'every finger is an arm'], ['drehtuer', 'alle wollen gleichzeitig durch', 'everyone wants through']] },
  { id: 'b29', d: '2026-12-21', k: 'neu',
    de: { t: 'Zockmix kannst du jetzt testen',
      x: 'Im Play Store gibt es dafür den Knopf „Testen“. Dann läuft Zockmix 30 Minuten lang, mit allen Spielen.' },
    en: { t: 'You can try Zockmix now',
      x: 'Google Play now has a trial. It runs for 30 minutes, with all the games.' } },
  { id: 'b28', d: '2026-12-12', k: 'update', g: 'squad',
    de: { t: 'In Tor-Truppe liegt Schnee',
      x: 'Bis Ende Februar läuft deine Truppe durch eine verschneite Stadt. Der Boss ist jetzt ein Stahl-Koloss mit Hammer. Repariert sind [Bowling](#fehler/F-017) und [Power-Held](#fehler/F-018).' },
    en: { t: 'There’s snow in Gate Squad',
      x: 'Until the end of February, your squad runs through a snowy city. The boss is now a steel colossus with a hammer. [Bowling](#fehler/F-017) and [Power Hero](#fehler/F-018) are fixed.' },
    auch: [['castle', 'vom Knappen bis zum König', 'from squire to king'], ['runner', 'neue Dinos und Hügel', 'new dinos and hills'],
      ['zocki', 'lernt acht Kunststücke', 'learns eight tricks'], ['baumix', 'Karussell zum Mitfahren', 'a merry-go-round to ride'],
      ['chillmix', 'vier neue Spielzeuge', 'four new toys'], ['quizmix', 'neu: „Stimmt’s?“', 'new: “True or false?”']] },
];
