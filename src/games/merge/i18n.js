/** English texts of the Merge game (namespace `merge`). */
export const en = {
    name: 'Merge',
    tagline: 'Slide the tiles and merge equal numbers.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'Sliding number puzzle: merge equal tiles to reach 256, 2048 or 4096 on 3×3, 4×4 or 5×5 boards – then keep going for a high score.',
    },
    variants: {
        small: 'Small · 3×3',
        classic: 'Classic · 4×4',
        large: 'Large · 5×5',
    },
    lobby: {
        howTo: 'Swipe, use the direction buttons or the arrow keys to slide all tiles. Two equal tiles that meet merge into their sum. After every move a new tile appears. Reach the target tile – and keep going until no move is left.',
        target: 'Reach {target}',
        continue: 'Continue · {score} points',
        best: 'Best {score}',
        highest: 'Top tile {value}',
    },
    play: {
        board: 'Merge board',
        swipeHint: 'Swipe, use the buttons or the arrow keys',
        cell: 'Row {row}, column {col}: {value}',
        empty: 'empty',
        /** After every move (screen readers): the rows and the score. */
        row: 'Row {n}: {cells}.',
        summary: '{rows} Score {score}.',
        noMove: 'No tile can move that way.',
        best: 'Best',
        target: 'Target',
    },
    pause: {
        confirmNew: 'Start a new game? The current score is recorded.',
    },
    target: {
        title: 'You made {target}!',
        text: 'Keep going for a higher score or start over.',
        keepPlaying: 'Keep playing',
        newGame: 'New game',
    },
    result: {
        gameOver: 'No more moves',
        highestTile: 'Top tile',
        moves: 'Moves',
        newRecordTile: 'New top tile!',
        menu: 'Merge menu',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        slide: 'Every move slides all tiles at once, as far as they go. Swipe on the board, use the direction buttons or the arrow keys.',
        slideRight: 'Swipe right: both marked tiles slide to the right edge.',
        right: 'Swipe to the right this time.',
        newTile: 'After every move a new tile appears on a free cell – a 2, sometimes a 4. Here it is, top right.',
        merge: 'Two equal tiles that meet merge into one with their sum. Swipe so the two marked 2s meet – up or down.',
        meet: 'That way the marked tiles don’t meet. Swipe along the line they share.',
        again: 'Every merge gives its sum as points. Now merge the two 4s into an 8.',
        practice: 'Practise a little: keep merging until a 16 is on the board. Tip: keep your biggest tile in a corner.',
        stuckWay: 'Nothing can slide that way – try another direction.',
        stuck: 'The board was full – no move left. Here you just go on from your last bigger tile.',
        goal: 'In a real game you aim for the target tile: 256, 2048 or 4096, depending on the board – and may keep going. The game ends when the board is full and no two equal tiles touch.',
    },
};
