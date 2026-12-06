/** English texts of the Cave Flyer game (namespace `caveflyer`). */
export const en = {
  name: 'Cave Flyer',
  tagline: 'Hold to rise, let go to sink – fly a firefly through the grotto.',
  /** Search engines and link previews: what the game is, in one or two sentences. */
  seo: {
    about: 'A one-button flight: guide a firefly through grotto, waterfalls, ice cave, lava and forest – past spiders, falling icicles and owls, endless or in the dark.',
  },
  variants: {
    endless: 'Endless',
    dark: 'Dark flight',
  },
  variantDetails: {
    endless: 'Fly as far as you can',
    dark: 'Only your own light shows the way',
  },
  /** The biomes of a flight. */
  biomes: {
    grotto: 'Firefly grotto',
    cavern: 'Great cavern',
    falls: 'Waterfalls',
    ice: 'Ice cave',
    lava: 'Ember depths',
    forest: 'Night forest',
  },
  speeds: {
    calm: 'Calm',
    normal: 'Normal',
    fast: 'Fast',
  },
  lobby: {
    howTo:
      'Hold your finger on the field (or the mouse button, Space or ↑) and the firefly rises; let go and it sinks. Do not touch the walls, the thorny roots, the rocks, the spider webs or the spiders swinging on their threads.',
    howToElements:
      'Spider webs hang on one to three threads: the web itself catches you, the thin threads do not. Wind currents blow out of holes in the floor or the ceiling and push you up or down – away from the hole. Do not fly past the bright strands where the wall was: the current carries you away.',
    howToBiomes:
      'On the way the flight changes its surroundings every 40 seconds: the great cavern is wide, with pillars to fly through. Water curtains push you down at the waterfalls – some carry driftwood that wobbles loose and falls; springs boil before they shoot water up, and on the rivers beneath you waves roll back and forth, reaching up into your way. In the ice cave, an icicle that wobbles ahead falls before you get there – fly over it; one that hangs still falls behind you – fly under it. In the ember depths lava blobs jump out of their glowing pools in the floor – their smoke rises about as high as they jump – and heat lifts you. In the night forest the sky is open – you cannot crash into it, but branches and owls flying in waves wait at the top, and Venus flytraps snap up from the ground as you come.',
    howToDark:
      'In the dark flight only the firefly’s light shows the grotto. Every glow drop makes it shine wider for a moment – the brighter the firefly’s lantern glows, the longer the light lasts.',
    howToScore:
      'Every metre is a point, every glow drop ten more. The grotto gets narrower and faster the further you fly. The calm speed is slower and wider.',
    continue: 'Continue · {score} points · {speed}',
    best: 'Best {score} · {speed}',
    bestPlain: 'Best {score}',
  },
  play: {
    field: 'Cave Flyer field',
    best: 'Best',
    drops: 'Drops',
    metres: '{n} m',
    start: 'Hold to rise, let go to sink – touch to fly',
    resume: 'Paused – touch to fly on',
    hint: 'Hold the field, Space or ↑ to rise · P pauses',
    entered: 'Now: {biome}',
    friend: 'To beat',
    upright: 'Turn your phone upright – Cave Flyer is flown in portrait.',
  },
  pause: {
    newGame: 'New flight',
    confirmNew: 'End this flight and start a new one? The score is recorded.',
  },
  result: {
    gameOver: 'Crashed',
    distance: 'Distance',
    drops: 'Glow drops',
    speed: 'Speed',
    playAgain: 'Fly again',
    menu: 'Cave Flyer menu',
    reached: 'Last: {biome} · {n} of 6 seen',
  },
  settings: {
    speed: 'Speed of new flights',
  },
  /** The tutorial (plan 28). */
  tutorial: {
    hold: 'Your firefly flies on by itself. Hold to rise – your finger on the cave, the mouse button, Space or ↑ – and let go to sink.',
    practice: 'Try it: rise and sink three times. The flight starts with your first press.',
    drops: 'Collect three glow drops – each one is worth ten points.',
    gaps: 'A rock and a root are in the way. Fly through the gap beside each of them.',
    crashed: 'Bump! Walls, roots and rocks end a flight. Here you just try again – from your last success.',
    missed: 'Flown past – once more from your last success. Press to fly.',
    danger: 'In a real flight, touching a wall or an obstacle ends it. The further you fly, the narrower and faster the grotto gets.',
    biomes: 'Every 40 seconds the way leads into a new world – waterfalls, ice cave, ember depths, night forest – each with dangers of its own. In the dark flight only your own light shows the way; glow drops make it shine wider.',
  },
}
