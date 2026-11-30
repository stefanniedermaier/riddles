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
    howToTitle: 'How to play',
    howTo:
      'Hold your finger on the field (or the mouse button, Space or ↑) and the firefly rises; let go and it sinks. Do not touch the walls, the thorny roots, the rocks, the spider webs or the spiders swinging on their threads.',
    howToElements:
      'Spider webs hang on one to three threads: the web itself catches you, the thin threads do not. Wind currents – you see them as drifting streaks – push you up or down.',
    howToBiomes:
      'On the way the flight changes its surroundings every 40 seconds: the great cavern is wide, with pillars to fly through. Water curtains push you down at the waterfalls. In the ice cave, an icicle that wobbles ahead falls before you get there – fly over it; one that hangs still falls behind you – fly under it. In the ember depths lava blobs jump out of their pools, and heat lifts you. In the night forest the sky is open – you cannot crash into it, but branches and owls wait at the top.',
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
  },
  pause: {
    title: 'Paused',
    newGame: 'New flight',
    quit: 'Back to menu',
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
}
