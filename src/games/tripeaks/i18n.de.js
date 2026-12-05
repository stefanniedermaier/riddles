export const de = {
    name: 'TriPeaks',
    tagline: 'Räume drei Gipfel mit Karten, die eins höher oder niedriger sind.',
    seo: {
        about: 'TriPeaks-Solitär: Räume drei Gipfel mit Karten, die eins höher oder niedriger sind. Serien und Gipfelboni im Punktemodus.',
    },
    variants: {
        easy: 'Leicht · Ass und König passen',
        medium: 'Mittel · ohne K–A',
        hard: 'Schwer · beliebige Spiele',
    },
    rules: {
        goal: 'Räume alle 28 Karten der drei Gipfel ab.',
        play: 'Tippe eine offene Karte an, die eins höher oder niedriger ist als die Karte auf der Ablage – die Farbe ist egal.',
        stock: 'Passt nichts, tippe auf den Stapel für die nächste Karte. Ist der Stapel leer und nichts passt, ist das Spiel verloren.',
        wrap: 'Nur bei Leicht passen Ass und König aufeinander (K–A–2); bei Mittel und Schwer endet die Folge bei Ass und König.',
        points: 'Im Punktemodus bringen Karten in Folge immer mehr Punkte; ein abgeräumter Gipfel gibt einen Bonus.',
    },
    play: {
        streak: 'Serie',
        stock: 'Stapel',
    },
    tutorial: {
        goal: 'Das Ziel: Räume alle 28 Karten der drei Gipfel ab. Spielen kannst du nur die offenen Karten – am Anfang ist das die unterste Reihe.',
        fits: 'Unter den Gipfeln liegt die Ablage, hier mit der Kreuz 5. Darauf passt jede offene Karte, die eins höher oder eins niedriger ist – eine 4 oder eine 6, die Farbe ist egal. Bei Leicht passen auch Ass und König aufeinander (K–A–2).',
        play: 'Die Herz 6 ist eins höher als die 5. Tippe sie an – oder zieh sie auf die Ablage.',
        followMarks: 'Lege die markierte Karte auf die Ablage.',
        chain: 'Jetzt liegt die 6 oben, also passt die 7 – und danach die 8 und die 9. Spiel die markierten Karten nacheinander: Je länger die Serie, desto mehr Punkte.',
        uncovered: 'Karten, die nicht mehr verdeckt sind, drehen sich um und sind ebenfalls spielbar.',
        draw: 'Jetzt ist keine offene Karte eine 8 oder eine 10. Passt nichts, tippe auf den Stapel: Seine nächste Karte kommt auf die Ablage.',
        tapStock: 'Tippe auf den Stapel links neben der Ablage.',
        wrap: 'Ein König! Bei Leicht passt das Ass darauf. Spiel das Pik Ass.',
        end: 'Räumst du die oberste Karte eines Gipfels ab, gibt es im Punktemodus einen Bonus. Ist der Stapel leer und nichts passt mehr, ist das Spiel vorbei – nimm also nur eine Karte vom Stapel, wenn nichts passt.',
        finish: 'Jetzt räumst du die Gipfel selbst ab: Spiel jede Karte, die passt, und tippe auf den Stapel, wenn nichts passt.',
        stuckLater: 'Damit säßest du später fest – versuch eine andere Karte.',
    },
};
