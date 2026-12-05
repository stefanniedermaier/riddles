/** English texts of the Snake game (namespace `snake`). */
export const en = {
    name: 'Snake',
    tagline: 'Steer the snake, eat and grow – without biting yourself.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'The classic Snake game: steer the snake, eat and grow – in three modes and four speeds, including a calm mode that moves step by step.',
    },
    variants: {
        classic: 'Classic',
        open: 'Open',
        maze: 'Maze',
    },
    variantDetails: {
        classic: '15×15 · the walls end the game',
        open: '15×15 · through the wall to the other side',
        maze: '17×17 · walls and stones',
    },
    speeds: {
        slow: 'Slow',
        normal: 'Normal',
        fast: 'Fast',
        calm: 'Calm',
    },
    lobby: {
        howTo: 'Swipe on the board, use the direction buttons or the arrow keys to turn the snake. Every fruit makes it longer. Do not bite yourself – and in Classic and Maze, do not hit the wall.',
        howToCalm: 'In the calm speed the snake only moves when you give a direction: one step per tap or key, no hurry. Faster speeds give more points per fruit.',
        continue: 'Continue · {score} points · {speed}',
        best: 'Best {score} · {speed}',
        bestPlain: 'Best {score}',
    },
    play: {
        board: 'Snake board',
        best: 'Best',
        length: 'Length',
        start: 'Swipe, tap or press an arrow key to start',
        resume: 'Paused – tap to continue',
        hint: 'Swipe, use the buttons or the arrow keys',
        calmHint: 'Every direction moves the snake one step',
        summary: 'Length {length}. Fruit: {where}.',
        here: 'eaten',
        noFood: 'none left',
        towards: {
            up: '{n} up',
            down: '{n} down',
            left: '{n} left',
            right: '{n} right',
        },
    },
    pause: {
        confirmNew: 'End this game and start a new one? The score is recorded.',
    },
    result: {
        gameOver: 'Game over',
        won: 'The board is full!',
        length: 'Length',
        speed: 'Speed',
        menu: 'Snake menu',
    },
    settings: {
        speed: 'Speed of new games',
        pad: 'Direction buttons',
        padDetail: 'Four buttons below the board, in addition to swiping.',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        steer: 'The snake keeps moving in its direction. You only turn it: swipe on the board, use the arrow keys or the direction buttons.',
        turn: 'Now turn the snake four times – any direction but back. It starts with your first move.',
        eat: 'Steer to the fruit and eat it.',
        grow: 'Every fruit makes the snake one segment longer and gives points. In a real game it also gets a little faster.',
        again: 'Practise a little: eat three more. The longer the snake, the more careful you have to be.',
        crashed: 'Bump! Walls and the snake’s own body end a run. Here you just try again – from the last fruit you ate.',
        danger: 'A run ends when the head hits a wall or the snake’s own body. In “Open” the snake goes through the walls, in “Maze” stones are in the way.',
        modes: 'Pick the speed in the lobby. “Calm” moves only one step per input – time to think.',
    },
};
