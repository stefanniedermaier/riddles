/** English texts of Solitaire (namespace `solitaire`). */
export const en = {
    name: 'Solitaire',
    tagline: 'The classic patience: sort all cards onto four foundations.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'Klondike solitaire: draw 1 or 3, limited or unlimited passes, time or points – with solvable deals and hints.',
    },
    variants: {
        draw1: 'Draw 1',
        'draw1-1pass': 'Draw 1 · one pass',
        draw3: 'Draw 3',
        'draw3-3pass': 'Draw 3 · three passes',
    },
    rules: {
        goal: 'Move all cards to the four foundations, one per suit, from ace to king.',
        tableau: 'In the columns, build down in alternating colours (red on black). Only a king goes to an empty column.',
        stock: 'Tap the stock to turn up one or three cards; only the top one can be played.',
        passes: 'With "one pass" or "three passes" the waste can be turned over only that often. Draw 1 with one pass is rarely winnable – those deals are not checked.',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        goal: 'The goal: all cards onto the four foundations at the top – one per suit, from ace to king. Here ace to nine are already there.',
        build: 'In the columns you build down in alternating colours. Drag the 10 of hearts onto the jack of spades – or just tap it.',
        followMarks: 'Move the marked card onto the marked pile.',
        turnedUp: 'The card underneath was face down – once it is on top, it turns face up by itself.',
        foundation: 'The 10 of spades fits on the spade foundation (it holds the 9). Tap it.',
        draw: 'Stuck? Tap the stock at the top left: it turns up a card onto the waste.',
        tapStock: 'Tap the stock at the top left.',
        waste: 'The top card of the waste can be played: the queen of diamonds goes onto the king of clubs.',
        run: 'A run in alternating colours moves as a whole: move the jack of spades with the 10 of hearts onto the queen of diamonds.',
        king: 'Only a king may go into an empty column. Move the king of diamonds there – the card below it turns up.',
        finish: 'Now finish the game on your own: everything onto the foundations. Use the stock when you need more cards. Once every card is face up, “Finish” clears the rest.',
        tools: 'In a real game, Undo takes moves back, the Hint button shows a good move, and Finish puts the last cards away once all are face up.',
    },
};
