import { mysteries } from './night-mysteries.js'
import { teams } from './night-teams.js'

export default function play(g) {
  const game = g.id < 61 ? mysteries[g.id - 51] : teams[g.id - 71]
  game(g)
}
