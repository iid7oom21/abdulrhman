import { tray, coffee, camp, constellation } from './studio-camp.js'
import { tapes, store, bargain, district, cart, falcon } from './studio-market.js'
import {
  composer,
  rhythm,
  conductor,
  duel,
  silence,
  waveform,
  request,
  bridge,
  missing,
  concert,
} from './studio-music.js'
import { hotel, stove, beast, dreams, library, robot, farm, balloons, museum, theatre } from './studio-city.js'

const places = [tray, coffee, camp, constellation, tapes, store, bargain, district, cart, falcon]
const music = [composer, rhythm, conductor, duel, silence, waveform, request, bridge, missing, concert]
const city = [hotel, stove, beast, dreams, library, robot, farm, balloons, museum, theatre]
export default function play(g) {
  const group = g.id >= 61 ? city : g.id >= 41 ? music : places
  group[(g.id - 1) % 10](g)
}
