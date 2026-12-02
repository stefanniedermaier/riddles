/** English texts of the Nonogram game (namespace `nonogram`). */
export const en = {
  name: 'Nonogram',
  tagline: 'Fill the grid using the number clues.',
  /** Search engines and link previews: what the game is, in one or two sentences. */
  seo: {
    about: 'Nonograms, also called Hanjie or paint by numbers: fill the grid by the number clues. 5×5 to 15×20, unique and solvable by logic.',
  },
  sizeLabel: '{width}×{height}',
  rules: {
    title: 'How to play',
    goal: 'The numbers next to each row and above each column tell you the lengths of the filled blocks in that line, in order.',
    gaps: 'Blocks are separated by at least one empty cell. Every puzzle can be solved by logic alone.',
    controls:
      'Choose Fill or Cross, then tap a cell – or drag along a row or column to mark several. Tapping a marked cell again clears it.',
  },
  play: {
    fill: 'Fill',
    cross: 'Cross',
    tool: 'Tool',
    undo: 'Undo',
    restart: 'Restart',
    restartConfirm: 'Clear all marks?',
    toMenu: 'Nonogram menu',
    mistakes: 'Mistakes',
    progress: 'Done',
    board: 'Nonogram board, {width} columns by {height} rows',
    noHint: 'Nothing left to deduce.',
    clueEmpty: 'empty',
    cell: 'Row {row}, column {col}',
    cellFilled: 'filled',
    cellCrossed: 'crossed out',
    cellEmpty: 'empty',
    cellWrong: 'wrong',
    cellClues: 'row clue {row}, column clue {col}',
  },
  hint: {
    wrongTitle: 'Check your marks',
    wrong: 'The highlighted marks are wrong.',
    fixWrong: 'Remove mistakes',
    stepTitle: '{line}',
    step: 'Clue {clue}: in every way the blocks fit, the highlighted cells are {what}.',
    fills: '{count} filled',
    crosses: '{count} empty',
    and: '{a} and {b}',
  },
  unit: {
    row: 'Row {n}',
    col: 'Column {n}',
  },
  result: {
    solvedText: 'Every clue is satisfied.',
    mistakes: 'Mistakes',
  },
  settings: {
    instantMistakes: 'Show mistakes right away',
    instantMistakesDesc: 'Wrong marks turn red at once and are counted. Otherwise only “Check” reveals them.',
    highlightLines: 'Highlight row and column',
    highlightLinesDesc: 'Tints the row and column of the cell you touch.',
  },
  /** The tutorial (plan 28). */
  tutorial: {
    clues: 'The numbers beside each row and above each column are the lengths of the filled blocks in that line, in order. Between two blocks there is at least one empty cell.',
    fullRow: 'The first row says 5: all five cells are filled. Fill them – tap them one by one or drag along the row.',
    fullRowNudge: 'Fill the cells of the marked row.',
    overlap: 'The second row says 4 – a block of four in five cells. Whether it starts in the first or the second cell, the three marked cells in the middle are always filled. Fill them.',
    overlapNudge: 'Only the three marked cells are sure yet – fill just those.',
    cross: 'The first column says 1, and its top cell is already filled. So the rest of it stays empty: choose Cross below the board and cross out the marked cells.',
    crossNudge: 'Choose Cross below the board, then cross out the marked cells.',
    finish: 'Now finish the picture. Choose Fill again and use the clues; a clue fades once its line is complete.',
    finishNudge: 'That does not fit the clues – look at the row and the column of that cell again.',
    tools: 'In a real game, Check shows wrong marks (or the settings show them right away), Hint explains the next step, and Undo takes back a move.',
  },
}
