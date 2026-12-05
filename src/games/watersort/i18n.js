/** English texts of the Water Sort game (namespace `watersort`). */
export const en = {
    name: 'Water Sort',
    tagline: 'Pour the water from tube to tube until every tube holds one colour.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'Water sort puzzle: pour coloured water from tube to tube until each holds one colour. 4 to 12 colours, always solvable, unlimited undo.',
    },
    sizeLabel: '{colors} colours',
    rules: {
        title: 'How to play',
        goal: 'Sort the water: in the end every tube is full with one colour or empty.',
        pour: 'Tap a tube to pick it up, then tap another tube to pour.',
        allowed: 'Water can only be poured onto the same colour or into an empty tube, as much as fits.',
        undo: 'Stuck? Undo as many moves as you like.',
    },
    play: {
        moves: 'Moves',
        sorted: 'Sorted',
        undo: 'Undo',
        restart: 'Restart',
        restartConfirm: 'Start this level again from the beginning?',
        toMenu: 'Water Sort menu',
        tubes: 'Tubes',
        /** Starts with the number shown under the tube (WCAG 2.5.3, label in name). */
        tube: '{n}: tube',
        empty: 'empty',
        selected: 'picked up',
        layers: 'from bottom to top: {list}',
        notAllowed: 'This tube cannot take that water.',
        hint: 'Hint',
        hintMove: 'Pour tube {from} into tube {to}.',
        deadEnd: 'No way out from here – undo some moves.',
    },
    colors: {
        c0: 'red',
        c1: 'blue',
        c2: 'green',
        c3: 'yellow',
        c4: 'orange',
        c5: 'purple',
        c6: 'cyan',
        c7: 'pink',
        c8: 'black',
        c9: 'brown',
        c10: 'grey',
        c11: 'lime',
    },
    result: {
        solvedText: 'Every colour has its own tube.',
    },
    settings: {
        showSymbols: 'Show symbols',
        showSymbolsDesc: 'A letter on every layer helps when colours are hard to tell apart.',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        goal: 'Sort the water: in the end every tube holds just one colour – or nothing at all.',
        sameColor: 'Tap tube 1 to pick it up, then tap tube 4. Blue goes onto blue – both blue layers pour over together.',
        intoEmpty: 'An empty tube takes any colour. Pour the green from tube 1 into the empty tube 5.',
        marked: 'Pour from the first marked tube into the other marked one.',
        onlySame: 'Water only goes onto the same colour or into an empty tube, and only as much as fits. Red can never go onto green.',
        finish: 'Now sort the rest yourself. Poured the wrong way? Undo takes it back. Stuck? Hint marks a good pour.',
        notAllowed: 'That tube cannot take this water – only the same colour or an empty tube.',
        deadEnd: 'No way out from here – undo a few pours.',
        done: 'Sorted! Real games have 4 to 12 colours and two empty tubes – and Undo and Hint are always there.',
    },
};
