/** English texts of the Pipes game (namespace `pipes`). */
export const en = {
    name: 'Pipes',
    tagline: 'Turn the tiles until the water reaches every pipe.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'Pipe puzzle: turn the tiles until the water from the source reaches every pipe with no open ends. Expert mode with three sources.',
    },
    sizeLabel: '{width}×{height}',
    sources: '{n} sources',
    rules: {
        title: 'How to play',
        goal: 'Turn the tiles so that all pipes form one network connected to the source.',
        rotate: 'Tap a tile to turn it clockwise. Water fills every pipe connected to the source.',
        ends: 'Solved when every tile has water and no pipe ends open or points off the board.',
        lock: 'Press and hold (or right-click) a tile to lock it, so it cannot be turned by mistake.',
        sources: 'Expert has three numbered sources, each with its own colour. Every pipe needs water from exactly one source – if two networks connect, the water mixes (red) and the puzzle is not solved.',
    },
    play: {
        moves: 'Moves',
        connected: 'Water',
        undo: 'Undo',
        restart: 'Restart',
        restartConfirm: 'Start this puzzle again from the beginning?',
        toMenu: 'Pipes menu',
        board: 'Pipes board, {width} columns by {height} rows',
        cell: 'row {row}, column {col}',
        source: 'source',
        sourceN: 'source {n}',
        water: 'with water',
        waterN: 'water from source {n}',
        mixed: 'mixed water',
        locked: 'locked',
        hintTurn: 'Turn the highlighted tile like this – it is locked now.',
        hintUnlock: 'This locked tile is turned the wrong way – it is unlocked now.',
        noHint: 'No hint available.',
        directions: 'pipes to {list}',
    },
    directions: {
        up: 'top',
        right: 'right',
        down: 'bottom',
        left: 'left',
    },
    result: {
        solvedText: 'The water reaches every pipe.',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        goal: 'The marked circle is the source. Turn the tiles until every pipe is joined to it – then water fills them all, with no open ends.',
        rotate: 'Tap the marked tile to turn it a quarter turn clockwise. Keep tapping until its pipe meets the source.',
        rotateMarked: 'Tap the marked tile.',
        water: 'Water runs through every pipe that is joined to the source – those pipes take its colour. The Water counter shows how much of the board is filled.',
        lock: 'This tile is right now. Press and hold it (or right-click it) to lock it – a locked tile can\'t be turned by mistake.',
        lockMarked: 'Press and hold the marked tile (or right-click it) – a tap would turn it.',
        rest: 'Now connect the rest: turn the tiles until water reaches every pipe. Undo takes back a turn; lock the tiles you are sure of.',
        help: 'Stuck in a real game? Hint turns one tile the right way and locks it.',
    },
};
