/** English texts of the Stars game (namespace `crowns`). */
export const en = {
  name: 'Stars',
  tagline: 'One star per row, column and region.',
  /** Search engines and link previews: what the game is, in one or two sentences. */
  seo: {
    about: 'Star Battle logic puzzle: one star per row, column and region, and stars never touch. 6×6 to 10×10, solvable by logic alone.',
  },
  sizeLabel: '{size}×{size}',
  rules: {
    title: 'How to play',
    goal: 'Place one star in every row, every column and every coloured region.',
    touch: 'Stars must not touch each other – not even diagonally.',
    controls:
      'Tap a cell once to mark it with ✕, twice for a star and a third time to clear it. Drag across cells to mark several at once.',
  },
  play: {
    clear: 'Clear',
    clearConfirm: 'Remove all stars and marks?',
    crownsPlaced: '{placed} / {total} stars',
    solvedText: 'Every star is in place.',
    undo: 'Undo',
    toMenu: 'Stars menu',
  },
  settings: {
    autoMark: 'Show blocked cells',
    autoMarkDesc: 'A dot marks cells that cannot hold a star because of stars you placed.',
    instantConflicts: 'Show mistakes right away',
    instantConflictsDesc: 'Wrong stars and marks turn red at once and are counted – instead of the “Check” button.',
  },
  unit: {
    row: 'row {n}',
    col: 'column {n}',
    region: 'the highlighted region',
    rows: 'rows {list}',
    cols: 'columns {list}',
    and: 'and',
  },
  technique: {
    lastCell: 'Last free cell',
    confinement: 'Confinement',
    forced: 'Blocking',
    groupConfinement: 'Group confinement',
    mistake: 'Mistake',
  },
  hint: {
    title: 'Hint',
    wrongCrown: 'This star is not part of the solution.',
    wrongMark: 'This cell is marked, but it needs a star.',
    fix: 'Remove it',
    lastCell: 'Only one free cell is left in {unit} – it must hold the star.',
    confinementRegion:
      'All free cells of the highlighted region lie in {line}. Its star goes there, so the other cells of {line} can be marked.',
    confinementLine:
      'All free cells of {line} lie in the highlighted region. So that region’s star is in {line} – its other cells can be marked.',
    forced:
      'A star on the highlighted cell would block every free cell of {unit}. So this cell can be marked.',
    groupRegions:
      'The {count} highlighted regions only have free cells in {lines}. Their stars fill these lines, so all other cells there can be marked.',
    groupLines:
      '{lines} only have free cells in the {count} highlighted regions. Those regions get their stars from there, so their other cells can be marked.',
    solved: 'The puzzle is already solved.',
    stuck: 'No hint available right now.',
  },
  /** The tutorial (plan 28). */
  tutorial: {
    rules: 'Place one star in every row, every column and every coloured region – five stars on this 5×5 board.',
    oneCell: 'The highlighted region has only one cell, so its star must go there. Tap the cell twice: once for ✕, twice for a star.',
    tapTwice: 'Tap the highlighted cell – twice for a star.',
    lines: 'That star is the only one of its row and its column. Mark the other cells there with ✕ – tap each once, or drag across them.',
    markHighlighted: 'Mark the highlighted cells with ✕ – one tap each.',
    touch: 'Stars never touch – not even diagonally. Mark the cell that touches the star at its corner.',
    lastCell: 'Now the highlighted region has just one free cell left. Its star must go there.',
    lastCellNudge: 'Tap the free cell of the highlighted region twice for a star.',
    finish: 'Place the last three stars. Look for a row, column or region with only one free cell left.',
    wrongStar: 'That cell can’t hold a star. Look for a row, column or region with only one free cell left.',
    help: 'In a real game, Check shows wrong stars and marks (or the settings show them right away), and Hint explains the next logical step whenever you are stuck.',
  },
}
