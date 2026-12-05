/** German texts of the Snake game. */
export const de = {
    name: 'Snake',
    tagline: 'Steuere die Schlange, friss und wachse – ohne dich selbst zu beißen.',
    seo: {
        about: 'Das klassische Snake-Spiel: Steuere die Schlange, friss und wachse – in drei Modi und vier Geschwindigkeiten, darunter ein ruhiger Modus Schritt für Schritt.',
    },
    variants: {
        classic: 'Klassisch',
        open: 'Offen',
        maze: 'Labyrinth',
    },
    variantDetails: {
        classic: '15×15 · die Wand beendet das Spiel',
        open: '15×15 · durch die Wand auf die andere Seite',
        maze: '17×17 · Wände und Steine',
    },
    speeds: {
        slow: 'Langsam',
        normal: 'Normal',
        fast: 'Schnell',
        calm: 'Ruhig',
    },
    lobby: {
        howTo: 'Wische auf dem Spielfeld, nutze die Richtungstasten oder die Pfeiltasten, um die Schlange zu lenken. Jede Frucht macht sie länger. Beiß dich nicht selbst – und stoße in Klassisch und Labyrinth nicht an die Wand.',
        howToCalm: 'Im ruhigen Tempo bewegt sich die Schlange nur, wenn du eine Richtung gibst: ein Schritt pro Tipp oder Taste, ganz ohne Eile. Schnellere Tempi geben mehr Punkte pro Frucht.',
        continue: 'Weiterspielen · {score} Punkte · {speed}',
        best: 'Bestwert {score} · {speed}',
        bestPlain: 'Bestwert {score}',
    },
    play: {
        board: 'Snake-Spielfeld',
        best: 'Bestwert',
        length: 'Länge',
        start: 'Wischen, tippen oder Pfeiltaste drücken zum Starten',
        resume: 'Pause – tippen zum Weiterspielen',
        hint: 'Wischen, Tasten oder Pfeiltasten verwenden',
        calmHint: 'Jede Richtung bewegt die Schlange um ein Feld',
        summary: 'Länge {length}. Frucht: {where}.',
        here: 'gefressen',
        noFood: 'keine mehr',
        towards: {
            up: '{n} hoch',
            down: '{n} runter',
            left: '{n} links',
            right: '{n} rechts',
        },
    },
    pause: {
        confirmNew: 'Dieses Spiel beenden und ein neues starten? Die Punkte werden gewertet.',
    },
    result: {
        gameOver: 'Spiel vorbei',
        won: 'Das Spielfeld ist voll!',
        length: 'Länge',
        speed: 'Tempo',
        menu: 'Snake-Menü',
    },
    settings: {
        speed: 'Tempo neuer Spiele',
        pad: 'Richtungstasten',
        padDetail: 'Vier Tasten unter dem Spielfeld, zusätzlich zum Wischen.',
    },
    tutorial: {
        steer: 'Die Schlange läuft immer weiter in ihre Richtung. Du lenkst sie nur: Wische über das Spielfeld, nimm die Pfeiltasten oder die Richtungsknöpfe.',
        turn: 'Lenke die Schlange jetzt viermal um – in jede Richtung außer zurück. Sie läuft mit deiner ersten Eingabe los.',
        eat: 'Steuere zur Frucht und friss sie.',
        grow: 'Jede Frucht macht die Schlange ein Glied länger und bringt Punkte. Im echten Spiel wird sie dabei auch etwas schneller.',
        again: 'Übe ein wenig: Friss noch drei Früchte. Je länger die Schlange, desto vorsichtiger musst du sein.',
        crashed: 'Autsch! Wände und der eigene Körper beenden eine Runde. Hier versuchst du es einfach noch einmal – ab der zuletzt gefressenen Frucht.',
        danger: 'Eine Runde endet, wenn der Kopf an eine Wand oder den eigenen Körper stößt. Bei „Offen“ geht es durch die Wände, bei „Labyrinth“ liegen Steine im Weg.',
        modes: 'Die Geschwindigkeit wählst du in der Lobby. „Ruhig“ geht pro Eingabe nur einen Schritt – Zeit zum Nachdenken.',
    },
};
