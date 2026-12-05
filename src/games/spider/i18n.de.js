export const de = {
    name: 'Spider',
    tagline: 'Zwei Kartenspiele, zehn Spalten: Baue Reihen vom König bis zum Ass.',
    seo: {
        about: 'Spider-Solitär mit zwei Kartenspielen und zehn Spalten: Baue Folgen vom König bis zum Ass mit 1, 2 oder 4 Farben. Mit Rückgängig und Hinweisen.',
    },
    variants: {
        suits1: '1 Farbe',
        suits2: '2 Farben',
        suits4: '4 Farben',
    },
    rules: {
        goal: 'Baue acht Reihen vom König bis zum Ass in einer Farbe – eine fertige Reihe verlässt den Tisch.',
        build: 'Jede Karte passt auf eine um eins höhere, aber nur Reihen einer Farbe ziehen gemeinsam. Auf ein leeres Feld darf jede Karte oder Reihe.',
        runs: 'Eine verdeckte Karte wird aufgedeckt, sobald sie frei liegt.',
        deal: 'Tippe auf den Stapel, um auf jede Spalte eine Karte zu legen – nur wenn keine Spalte leer ist.',
        fourSuits: 'Bei 4 Farben ist nicht jedes Spiel lösbar.',
    },
    play: {
        runs: 'Reihen',
        deals: 'Austeilen',
        runsLabel: 'Fertige Reihen: {n}',
        stockLabel: 'Stapel: noch {n}-mal austeilen',
    },
    tutorial: {
        goal: 'Das Ziel: Reihen vom König bis zum Ass in einer Farbe – eine fertige Reihe verlässt den Tisch. Fünf Reihen sind hier schon fertig, drei fehlen noch.',
        anySuit: 'Jede Karte passt auf eine um eins höhere – die Farbe ist egal. Zieh die Herz 3 auf die Pik 4 – oder tippe sie einfach an. Die Karte darunter dreht sich um.',
        followMarks: 'Lege die markierten Karten auf die markierte Spalte.',
        run: 'Karten einer Farbe in Folge ziehen gemeinsam: Lege Herz 6, 5 und 4 auf die Herz 7.',
        mixed: 'Pik 5, Pik 4 und Herz 3 liegen zwar in Folge, aber nicht in einer Farbe – deshalb kannst du sie nicht zusammen aufnehmen. Nur die Herz 3 lässt sich bewegen.',
        liftPart: 'Nimm nur die Herz 3 und lege sie auf die Herz 4.',
        deal: 'Nichts geht mehr? Tippe auf den Stapel oben rechts: Er legt auf jede Spalte eine Karte. Das geht nur, solange keine Spalte leer ist.',
        tapStock: 'Tippe auf den Stapel oben rechts.',
        complete: 'Das Herz-Ass ist die letzte Karte der Reihe: Lege es auf die Herz 2. König bis Ass in einer Farbe – die Reihe verlässt den Tisch.',
        finish: 'Jetzt spielst du selbst zu Ende: Es ist nur noch Pik übrig, also zieht jede Folge gemeinsam. Auf eine leere Spalte darf jede Karte oder Reihe.',
        tools: 'Im echten Spiel nimmt „Rückgängig“ Züge zurück, und der Hinweis-Knopf zeigt einen guten Zug. Mit 1 Farbe ist es am leichtesten – fang dort an.',
    },
};
