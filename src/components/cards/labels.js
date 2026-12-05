import { t } from '@/core/i18n';
/** "7 of hearts" / "Herz 7". */
export function cardName(deck, id) {
    const card = deck[id];
    if (!card)
        return '';
    return t('cards.card', {
        rank: t(`cards.ranks.r${card.rank}`),
        suit: t(`cards.suits.s${card.suit}`),
    });
}
/** "Column 3", "Foundation 1", "Free cell 2", "Stock", "Waste". */
export function pileName(id) {
    const kind = id[0];
    return t(`cards.piles.${kind}`, { n: Number(id.slice(1)) + 1 });
}
/** Accessible label of a pile: name plus top card or count. */
export function pileLabel(deck, id, cards) {
    const name = pileName(id);
    if (!cards.length)
        return t('cards.pileEmpty', { pile: name });
    const top = cards[cards.length - 1];
    return top >= 0 ? t('cards.pileTop', { pile: name, card: cardName(deck, top) }) : t('cards.pileCount', { pile: name, count: cards.length });
}
