import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { COLUMNS, ROWS, ENTRANCE, EXIT, PROPS } from '../raven/late-night/ink/paint-room-rules.js';

const root = new URL('../', import.meta.url);
const { assets } = JSON.parse(readFileSync(new URL('docs/folio-art.json', root), 'utf8'));

function imageSize(buffer, path) {
  if (path.endsWith('.svg')) {
    const svg = buffer.toString('utf8').match(/<svg\b[^>]+>/)[0];
    return ['width', 'height'].map(key => Number(svg.match(new RegExp(key + '="(\\d+)"'))[1]));
  }
  assert.equal(buffer.toString('ascii', 0, 4), 'RIFF');
  assert.equal(buffer.toString('ascii', 8, 12), 'WEBP');
  const chunk = buffer.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return [1 + buffer.readUIntLE(24, 3), 1 + buffer.readUIntLE(27, 3)];
  if (chunk === 'VP8L') {
    const data = buffer.readUInt32LE(21);
    return [1 + (data & 0x3fff), 1 + ((data >>> 14) & 0x3fff)];
  }
  assert.equal(chunk, 'VP8 ');
  return [buffer.readUInt16LE(26) & 0x3fff, buffer.readUInt16LE(28) & 0x3fff];
}

test('both activities have their original plates and covers, with verified bytes and local consumers', () => {
  const ids = assets.map(entry => entry.id);
  assert.deepEqual(ids.sort(), [
    'folio-apology-cover', 'folio-letter-desk', 'folio-letter-room', 'folio-letter-window',
    'folio-paint-cover', 'folio-paint-plate',
  ]);
  assert.equal(new Set(assets.map(entry => entry.path)).size, assets.length);
  for (const entry of assets) {
    assert.match(entry.path, /^raven\/late-night\/(assets|ink\/art)\/folio-[a-z-]+\.(svg|webp)$/);
    const bytes = readFileSync(new URL(entry.path, root));
    assert.equal(bytes.length, entry.bytes, entry.id);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, entry.id);
    assert.deepEqual(imageSize(bytes, entry.path), [entry.width, entry.height], entry.id);
    assert.ok(entry.alt.ar && entry.alt.en && entry.usedBy.length);
    for (const consumer of entry.usedBy) assert.ok(existsSync(new URL(consumer, root)), consumer);
  }
});

test('the floor plan and movement rules agree on scale, furniture, entrance and exit', () => {
  const plate = assets.find(entry => entry.id === 'folio-paint-plate');
  assert.deepEqual([plate.grid.columns, plate.grid.rows], [COLUMNS, ROWS]);
  assert.deepEqual([plate.grid.entry, plate.grid.exit], [ENTRANCE, EXIT]);
  assert.deepEqual([plate.width, plate.height], [COLUMNS * plate.grid.cellSize, ROWS * plate.grid.cellSize]);
  assert.deepEqual(plate.grid.obstacles, Object.fromEntries(PROPS.map(({id, cells}) => [id, cells])));
});
