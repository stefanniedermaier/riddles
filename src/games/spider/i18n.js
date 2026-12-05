/** English texts of Spider (namespace `spider`). */
export const en = {
    name: 'Spider',
    tagline: 'Two decks, ten columns: build runs from king to ace.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'Spider solitaire with two decks and ten columns: build runs from king to ace with 1, 2 or 4 suits. With undo and hints.',
    },
    variants: {
        suits1: '1 suit',
        suits2: '2 suits',
        suits4: '4 suits',
    },
    rules: {
        goal: 'Build eight runs from king down to ace in one suit – a complete run leaves the table.',
        build: 'Any card goes on a card one rank higher, but only runs of one suit move together. Any card or run may go to an empty column.',
        runs: 'A face-down card turns up when it is uncovered.',
        deal: 'Tap the stock to deal one card onto every column – only when no column is empty.',
        fourSuits: 'With 4 suits not every deal can be solved.',
    },
    play: {
        runs: 'Runs',
        deals: 'Deals',
        runsLabel: 'Completed runs: {n}',
        stockLabel: 'Stock: {n} {n|deal|deals} left',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        goal: 'The goal: build runs from king down to ace in one suit – a complete run leaves the table. Five runs are already done here; three are left.',
        anySuit: 'Any card goes on a card one rank higher – the suit does not matter. Drag the 3 of hearts onto the 4 of spades – or just tap it. The card below turns up.',
        followMarks: 'Move the marked cards onto the marked column.',
        run: 'Cards of one suit in order move together: put the 6, 5 and 4 of hearts onto the 7 of hearts.',
        mixed: 'Spades 5, 4 and the 3 of hearts go down in order, but not in one suit – so they cannot be lifted together. Only the 3 of hearts can move.',
        liftPart: 'Lift just the 3 of hearts and put it onto the 4 of hearts.',
        deal: 'Stuck? Tap the stock at the top right: it deals one card onto every column. That only works while no column is empty.',
        tapStock: 'Tap the stock at the top right.',
        complete: 'The ace of hearts is the last card of the run: put it onto the 2 of hearts. King to ace in one suit – the run leaves the table.',
        finish: 'Now finish on your own: only spades are left, so every run in order moves together. An empty column takes any card or run.',
        tools: 'In a real game, Undo takes moves back and the Hint button shows a good move. With 1 suit it is easiest – start there.',
    },
};
