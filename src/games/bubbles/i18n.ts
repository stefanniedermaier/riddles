/** English texts of the Bubbles game (namespace `bubbles`). */
export const en = {
  name: 'Bubbles',
  tagline: 'Aim, bounce off the wall and pop three of a colour.',
  /** Search engines and link previews: what the game is, in one or two sentences. */
  seo: {
    about: 'A bubble shooter: aim, bounce your bubble off the walls and pop groups of three or more – endless, in generated levels with goals or against the clock.',
  },
  variants: {
    endless: 'Endless',
    levels: 'Levels',
    time: 'Against the clock',
  },
  variantDetails: {
    endless: 'A new row every few shots – sooner after a miss and the longer you last',
    levels: 'A goal and a limited number of shots',
    time: 'The ceiling comes down on a clock',
  },
  speeds: {
    slow: 'Slow',
    normal: 'Normal',
    fast: 'Fast',
  },
  controls: {
    below: 'Pull down',
    above: 'Point above',
  },
  controlsDetail: {
    below: 'Like a slingshot: press, pull down to aim and let go – the bubble flies the opposite way.',
    above: 'Touch the field above the turret where the bubble should go and let go to shoot.',
  },
  aimLines: {
    short: 'Short',
    target: 'To the target',
    full: 'With landing spot',
  },
  colors: {
    red: 'red',
    orange: 'orange',
    yellow: 'yellow',
    green: 'green',
    blue: 'blue',
    purple: 'purple',
  },
  /** A bubble of a colour (screen readers). */
  colorNames: {
    red: 'red',
    orange: 'orange',
    yellow: 'yellow',
    green: 'green',
    blue: 'blue',
    purple: 'purple',
  },
  goals: {
    clear: 'Clear the field',
    free: 'Bring down the marked bubbles',
    color: 'Bring down {count} {color} bubbles',
    score: 'Score {target} points',
  },
  lobby: {
    howTo:
      'The bubble bounces off the side walls. Three or more touching bubbles of a colour pop, and everything that no longer hangs on the ceiling falls – falling bubbles give the most points.',
    howToAim: {
      below:
        'Press on the field and pull down to aim – like a slingshot, the bubble flies the opposite way. Let go to shoot; push back up to cancel.',
      above:
        'Touch the field above the turret where the bubble should go and move your finger to adjust. Let go to shoot; slide down to the turret to cancel.',
    },
    howToModes:
      'Tap the next bubble to swap it. The hold slot on the left keeps a bubble for later – tap it again to take it back. In Endless a new row comes in every few shots (a miss counts twice, and the rows come faster the longer you last) and when the field is almost empty, against the clock the ceiling comes down on its own. Do not let the bubbles cross the line at the bottom.',
    howToSpecials:
      'Hit after hit earns a nova mine, a big drop a prism orb that takes the colour it touches most. Asteroids never pop – bring them down.',
    continueDetail: '{mode} · {score} points',
    continue: 'Continue · {score} points',
    level: 'Level {level}',
    continueLevel: 'Continue level {level}',
    best: 'Best {score}',
    bestSpeed: 'Best {score} · {speed}',
  },
  legend: {
    bomb: 'Nova mine: clears everything around it',
    rainbow: 'Prism orb: takes the colour it touches most',
    stone: 'Asteroid: never pops – bring it down',
    marked: 'Marked: a level target',
  },
  play: {
    board: 'Bubbles field',
    best: 'Best',
    shots: 'Shots',
    level: 'Level {level}',
    goal: 'Goal',
    misses: 'New row in',
    drop: 'Ceiling',
    seconds: '{n} s',
    current: 'Current bubble: {bubble}',
    next: 'Next bubble: {bubble} – tap to swap',
    swap: 'Swap bubbles',
    holdLabel: 'HOLD',
    holdEmpty: 'Hold slot empty – tap to put the current bubble aside for later',
    held: 'Held bubble: {bubble} – tap to swap',
    aim: 'Aim: {angle}°',
    combo: 'Combo ×{n}',
    hint: {
      below: 'Pull down to aim, let go to shoot',
      above: 'Point above to aim, let go to shoot',
    },
    keys: 'Arrow keys aim, Space shoots, X swaps, C holds',
    resume: 'Paused – tap to continue',
    start: 'The clock starts with your first shot',
    summary: '{popped} popped, {fallen} fell. {left} bubbles left.',
    missed: 'No pop. {left} bubbles left.',
    danger: 'Careful – the bubbles are close to the line.',
    special: {
      bomb: 'nova mine',
      rainbow: 'prism orb',
      stone: 'asteroid',
    },
  },
  praise: {
    nice: 'Nice!',
    great: 'Great!',
    stellar: 'Stellar!',
    supernova: 'Supernova!',
    cleared: 'Field clear!',
  },
  pause: {
    restartLevel: 'Restart level',
    confirmNew: 'End this game and start a new one? The score is recorded.',
  },
  result: {
    gameOver: 'Game over',
    levelComplete: 'Level complete!',
    levelFailed: 'Out of shots',
    levelFailedText: 'Try the level again – every level can be done within its shots.',
    level: 'Level',
    shots: 'Shots',
    bonus: 'Shots left bonus',
    total: 'Total',
    speed: 'Speed',
    nextLevel: 'Next level',
    retry: 'Try again',
    menu: 'Bubbles menu',
  },
  settings: {
    controls: 'Aiming',
    aimLine: 'Aim line',
    symbols: 'Symbols on bubbles',
    symbolsDetail: 'A shape on every colour, so the colours can be told apart without colour vision.',
    speed: 'Speed against the clock',
  },
  /** The tutorial (plan 28). */
  tutorial: {
    aim: 'You shoot the bubble in the turret. Aim on the field – the line shows where the bubble will fly – and let go to shoot. How you aim (pull down or point above) can be changed in the settings.',
    pop: 'Three or more touching bubbles of a colour pop. Shoot the red bubble at the two marked red ones.',
    bank: 'The yellow ones hide in a gap you cannot reach straight. Aim at the left wall: the bubble bounces off it and flies into the gap. The aim line shows the bounce.',
    drop: 'Now pop the marked blue ones. The bubbles hanging below them lose their hold and fall – falling bubbles bring the most points.',
    practice: 'Practise a little: pop three more groups, any colour. A miss is fine here. Tap the next bubble to swap it, or the hold slot on the left to keep one for later.',
    ceiling: 'Look: a new row just came in at the top and everything moved down. In “Endless” this happens every few shots (a miss counts twice), “Against the clock” on a timer. If a bubble crosses the marked line at the bottom, the game is over.',
    modes: '“Levels” give you a goal and a limited number of shots. Hit after hit earns a nova mine, a big drop a prism orb that takes the colour it touches most.',
    retry: 'Not quite – the field is back as it was. Try again; the aim line shows where the bubble goes.',
    line: 'That bubble crossed the line – in a game that would be the end. Here the field goes back to your last pop.',
  },
}
