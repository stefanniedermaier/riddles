/**
 * "Tap a crate, then a target": the fewest pushes that bring this one crate to the target
 * while the other crates stay where they are, with the walks in between – or null.
 * A convenience for the player, not a solver: it never moves a second crate.
 */
import { pushesToMoves, stateKey, type PushStep } from './solver'
import type { Position, Room } from './types'
import { DIRS } from './types'
import { Walker } from './walker'

export function cratePath(room: Room, position: Position, crate: number, to: number, maxStates = 5000): string | null {
  if (!position.crates.includes(crate)) return null
  if (crate === to) return ''
  if (room.walls[to] || to === room.exit || position.crates.includes(to)) return null
  const others = position.crates.filter((c) => c !== crate)
  const cells = room.walls.length
  const walker = new Walker(room)
  interface State {
    crate: number
    player: number
    parent: number
    push: PushStep | null
  }
  const states: State[] = [{ crate, player: position.player, parent: -1, push: null }]
  const seen = new Set<number | string>()
  for (let i = 0; i < states.length && i < maxStates; i++) {
    const state = states[i]!
    walker.setCrates([...others, state.crate])
    const key = stateKey([state.crate], walker.fill(state.player), cells)
    if (seen.has(key)) continue
    seen.add(key)
    if (state.crate === to) {
      const pushes: PushStep[] = []
      for (let k = i; k > 0; k = states[k]!.parent) pushes.unshift(states[k]!.push!)
      return pushesToMoves(room, position, pushes)
    }
    for (let k = 0; k < 4; k++) {
      const next = walker.next[state.crate * 4 + k]!
      const stand = walker.next[state.crate * 4 + ((k + 2) % 4)]!
      if (next < 0 || next === room.exit || stand < 0 || !walker.reached(stand) || walker.hasCrate(next)) continue
      states.push({ crate: next, player: state.crate, parent: i, push: { from: state.crate, dir: DIRS[k]! } })
    }
  }
  return null
}
