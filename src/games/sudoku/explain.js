/**
 * Turns logical steps into translated, human readable sentences.
 */
import { t } from '@/core/i18n';
/** "R3C5" style cell name; `size` is the grid size (9 classic, 6 mini). */
function cellName(cell, size = 9) {
    return t('sudoku.units.cell', { row: Math.floor(cell / size) + 1, col: (cell % size) + 1 });
}
function unitName(unit) {
    return t(`sudoku.units.${unit.kind}`, { n: unit.index + 1 });
}
function list(items) {
    if (items.length <= 1)
        return items.join('');
    return `${items.slice(0, -1).join(', ')}${t('sudoku.units.and')}${items[items.length - 1]}`;
}
const units = (list_) => list(list_.map(unitName));
const digits = (list_) => list(list_.map(String));
export function explainStep(step, size = 9) {
    const cellName_ = (cell) => cellName(cell, size);
    const cells = (list_) => list(list_.map(cellName_));
    const digit = step.digits[0] ?? 0;
    switch (step.technique) {
        case 'nakedSingle':
            return t('sudoku.hint.explain.nakedSingle', {
                cell: cellName_(step.placements[0].cell),
                digit,
            });
        case 'hiddenSingle':
            return t('sudoku.hint.explain.hiddenSingle', {
                unit: unitName(step.units[0]),
                digit,
                cell: cellName_(step.placements[0].cell),
            });
        case 'pointing':
            return t('sudoku.hint.explain.pointing', {
                box: unitName(step.units[0]),
                line: unitName(step.coverUnits[0]),
                digit,
            });
        case 'claiming':
            return t('sudoku.hint.explain.claiming', {
                line: unitName(step.units[0]),
                box: unitName(step.coverUnits[0]),
                digit,
            });
        case 'nakedPair':
        case 'nakedTriple':
            return t('sudoku.hint.explain.nakedSubset', {
                cells: cells(step.focusCells),
                unit: unitName(step.units[0]),
                digits: digits(step.digits),
            });
        case 'hiddenPair':
        case 'hiddenTriple':
            return t('sudoku.hint.explain.hiddenSubset', {
                unit: unitName(step.units[0]),
                digits: digits(step.digits),
                cells: cells(step.focusCells),
            });
        case 'xWing':
        case 'swordfish':
            return t('sudoku.hint.explain.fish', {
                base: units(step.units),
                cover: units(step.coverUnits),
                digit,
            });
        case 'xyWing': {
            const [pivot, pincer1, pincer2] = step.focusCells;
            const [a, b, c] = step.digits;
            return t('sudoku.hint.explain.xyWing', {
                pivot: cellName_(pivot),
                pincer1: cellName_(pincer1),
                pincer2: cellName_(pincer2),
                a,
                b,
                c,
            });
        }
    }
}
export function describeHint(hint, size = 9) {
    switch (hint.kind) {
        case 'mistake':
            return {
                title: t('sudoku.hint.mistakeTitle'),
                lines: [
                    {
                        text: hint.cells.length === 1
                            ? t('sudoku.hint.mistakeOne')
                            : t('sudoku.hint.mistakeMany', { count: hint.cells.length }),
                    },
                ],
                focusCells: [],
                targetCell: null,
                wrongCells: hint.cells,
            };
        case 'reveal':
            return {
                title: t('sudoku.hint.revealTitle'),
                lines: [
                    {
                        text: t('sudoku.hint.reveal', {
                            cell: cellName(hint.placement.cell, size),
                            digit: hint.placement.digit,
                        }),
                    },
                ],
                focusCells: [],
                targetCell: hint.placement.cell,
                wrongCells: [],
            };
        case 'solved':
            return { title: t('sudoku.hint.title'), lines: [], focusCells: [], targetCell: null, wrongCells: [] };
        case 'step': {
            const final = hint.steps[hint.steps.length - 1];
            const lines = [];
            const focus = new Set(final.focusCells);
            if (hint.key) {
                lines.push({ label: t('sudoku.hint.first'), text: explainStep(hint.key, size) });
                for (const cell of hint.key.focusCells)
                    focus.add(cell);
                lines.push({ label: t('sudoku.hint.thenStep'), text: explainStep(final, size) });
                const extra = hint.steps.length - 2;
                if (extra > 0)
                    lines.push({ text: t('sudoku.hint.moreSteps', { count: extra }) });
            }
            else {
                lines.push({ text: explainStep(final, size) });
            }
            focus.delete(hint.placement.cell);
            const technique = hint.key?.technique ?? final.technique;
            return {
                title: t(`sudoku.techniques.${technique}`),
                lines,
                focusCells: [...focus],
                targetCell: hint.placement.cell,
                wrongCells: [],
            };
        }
    }
}
