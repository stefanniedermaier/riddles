/** English texts of TriPeaks (namespace `tripeaks`). */
export const en = {
    name: 'TriPeaks',
    tagline: 'Clear three peaks with cards one higher or one lower.',
    /** Search engines and link previews: what the game is, in one or two sentences. */
    seo: {
        about: 'TriPeaks solitaire: clear three peaks with cards one higher or one lower. Streaks and peak bonuses in points mode.',
    },
    variants: {
        easy: 'Easy · ace and king connect',
        medium: 'Medium · no K–A',
        hard: 'Hard · any deal',
    },
    rules: {
        goal: 'Clear all 28 cards of the three peaks.',
        play: 'Tap an open card that is one higher or one lower than the card on the waste – the colour does not matter.',
        stock: 'If nothing fits, tap the stock for the next card. With an empty stock and no card that fits the game is lost.',
        wrap: 'Only on Easy do ace and king connect (K–A–2); on Medium and Hard the run ends at ace and king.',
        points: 'In points mode, cards played in a row score more and more; clearing a peak gives a bonus.',
    },
    play: {
        streak: 'Streak',
        stock: 'Stock',
    },
    /** The tutorial (plan 28). */
    tutorial: {
        goal: 'The goal: clear all 28 cards of the three peaks. Only the open cards can be played – the bottom row is open at the start.',
        fits: 'Below the peaks is the waste, here with the 5 of clubs. Any open card one higher or one lower goes onto it – a 4 or a 6, the suit does not matter. On Easy, ace and king connect too (K–A–2).',
        play: 'The 6 of hearts is one higher than the 5. Tap it – or drag it onto the waste.',
        followMarks: 'Play the marked card onto the waste.',
        chain: 'Now the 6 is on top, so the 7 fits – and then the 8 and the 9. Play the marked cards in a row: the longer the chain, the more points.',
        uncovered: 'Cards that are no longer covered turn face up and can be played as well.',
        draw: 'No open card is an 8 or a 10 now. When nothing fits, tap the stock: its next card goes onto the waste.',
        tapStock: 'Tap the stock left of the waste.',
        wrap: 'A king! On Easy, the ace fits onto it. Play the ace of spades.',
        end: 'Clearing a peak’s top card gives a bonus in points mode. Once the stock is empty and no card fits, the game is over – so draw only when nothing fits.',
        finish: 'Now clear the peaks on your own: play every card that fits, and tap the stock when nothing does.',
        stuckLater: 'That would leave you stuck later on – try another card.',
    },
};
