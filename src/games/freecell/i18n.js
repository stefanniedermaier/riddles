/** English texts of FreeCell (namespace `freecell`). */
export const en = {
    name: 'FreeCell',
    tagline: 'All cards open, four free cells – patience by pure logic.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'FreeCell solitaire: all cards open, 4, 3 or 2 free cells – patience by pure logic, and every deal is solvable.',
    },
    variants: {
        cells4: '4 free cells',
        cells3: '3 free cells',
        cells2: '2 free cells',
    },
    rules: {
        goal: 'Move all cards to the four foundations, one per suit, from ace to king.',
        tableau: 'In the columns, build down in alternating colours. Any card may go to an empty column.',
        cells: 'Each free cell holds one card for a while.',
        groups: 'A group of cards moves at once when there are enough free cells and empty columns for it.',
    },
    play: {
        cells: 'Free cells',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        goal: 'In FreeCell every card lies face up. The goal: all cards onto the four foundations at the top right – one per suit, from ace to king. Ace to nine are already there. Top left are the four free cells.',
        cell: 'The king of spades covers the 10 of hearts. Park it in a free cell – drag it there or just tap it. Each free cell holds one card.',
        followMarks: 'Move the marked card onto the marked pile.',
        foundation: 'Now the 10 of hearts is free: it fits on the heart foundation (it holds the 9). Tap it.',
        build: 'In the columns you build down in alternating colours: put the jack of spades onto the queen of hearts.',
        capacity: 'A run moves as a whole – as many cards as you could shift one by one: free cells + 1, and each empty column doubles that. With 3 free cells that is 4 cards; the empty column you move into does not count.',
        group: 'Move the run king of hearts, queen of clubs, jack of diamonds into the empty column – drag the king, or tap it.',
        followRun: 'Move the marked run into the empty column.',
        finish: 'Every column is in order now. Finish on your own, or tap “Finish” to put the rest onto the foundations.',
        tools: 'In a real game, Undo takes moves back, the Hint button shows a good move, and cards that are no longer needed go onto the foundations by themselves (you can turn that off in the settings).',
    },
};
