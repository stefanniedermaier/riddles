/** English texts of the Blocks game (namespace `blocks`). */
export const en = {
    name: 'Blocks',
    tagline: 'Place blocks and clear full rows and columns.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'Block puzzle: place three pieces at a time on an 8×8 board and clear full rows and columns. Combos and a cleared board earn bonus points.',
    },
    variants: {
        classic: 'Classic',
    },
    lobby: {
        howTo: 'Drag one of the three pieces onto the board – or tap a piece and then a cell. Every full row and column disappears. Pieces cannot be rotated.',
        howToScore: 'Clearing several lines at once and clearing with several pieces in a row (combo) gives bonus points. The game ends when no piece fits any more.',
        newGameDetail: '8×8 board, three pieces at a time',
        continue: 'Continue',
        continueDetail: '{score} points',
        best: 'Best: {score}',
    },
    play: {
        best: 'Best',
        tray: 'Pieces',
        piece: 'Piece {n}, {cells} {cells|block|blocks}',
        piecePlaced: 'Piece {n}, already placed',
        board: 'Blocks board, 8 by 8. Arrow keys move, Enter places the selected piece.',
        combo: 'Combo ×{n}',
        lines: '{n} lines!',
        boardCleared: 'Board cleared! +{bonus}',
        noSpace: 'No piece fits – game over.',
        keyboardHint: 'Keys: 1–3 choose a piece, arrows move, Enter places.',
    },
    pause: {
        confirmNew: 'End this game and start a new one?',
    },
    result: {
        gameOver: 'No more space',
        lines: 'Lines cleared',
        moves: 'Pieces placed',
        menu: 'Menu',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        tray: 'Three pieces wait below the board. Drag one onto the board – or tap it and then a cell. Pieces can’t be rotated.',
        place: 'Drag the marked square onto the board, wherever it fits. The shadow shows where it lands.',
        takeSquare: 'Take the marked piece – the square.',
        row: 'The bottom row is almost full. Drag the flat line into the marked gap: a full row disappears.',
        fillRow: 'That doesn’t fill the bottom row. Drag the flat line into the marked gap.',
        rowsCols: 'Columns count just the same: a full column disappears too. A piece that fills a row and a column clears both at once.',
        column: 'Now the left column: drag the upright line into the marked gap at its bottom.',
        fillColumn: 'That doesn’t fill the left column. Drag the upright line into the marked gap.',
        practice: 'New pieces come once all three are placed. Practise: place these three wherever you like – can you complete another line?',
        stuck: 'No piece fit any more. Here you just try that piece again somewhere else.',
        gameOver: 'Several lines at once and lines cleared one after another (combo) give bonus points. The game ends when none of the pieces fits anywhere – so keep space free.',
    },
};
