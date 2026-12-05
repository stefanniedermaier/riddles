import { formatDuration, formatNumber } from './format';
import { gameName, t } from './i18n';
import { getStats } from './stats';
/** The records of a game in the order of its variants; variants without a record are left out. */
export function personalRecords(game) {
    const stats = getStats(game.id);
    const records = [];
    for (const variant of game.variants) {
        const s = stats[variant];
        if (!s)
            continue;
        const time = game.statKind !== 'score' && s.bestTimeMs !== undefined ? formatDuration(s.bestTimeMs) : undefined;
        const score = game.statKind !== 'time' && s.bestScore !== undefined && s.bestScore > 0 ? formatNumber(s.bestScore) : undefined;
        if (time || score)
            records.push({ variant, label: game.variantLabel(variant), time, score });
    }
    return records;
}
/** One line per variant: "Medium: 3:09" / "Classic: 12,340 points" / "Draw 1: 3:09 · 1,240 points". */
export function recordsText(game, records) {
    const lines = records.map((record) => {
        const values = [record.time, record.score !== undefined ? t('records.points', { n: record.score }) : undefined];
        return `${record.label}: ${values.filter(Boolean).join(' · ')}`;
    });
    return [t('records.intro', { game: gameName(game.id) }), ...lines, t('records.beat')].join('\n');
}
