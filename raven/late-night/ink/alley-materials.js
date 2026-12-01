import {WIDTH} from './alley-rules.js';

const stone = [
  ['#f2dec1','#cdb28d','#917f6b'], ['#d5d9c6','#a9b4a2','#708a83'],
  ['#e2b49d','#b99282','#876d70'], ['#e3d8bf','#bab29b','#808c8d'],
];

// Roof, south wall and side wall, in drawing order.
export function buildingColors(cell) {
  return stone[(cell + Math.floor(cell / WIDTH)) % stone.length];
}
