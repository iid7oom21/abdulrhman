import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const root=new URL('../',import.meta.url);
const manifest=JSON.parse(await readFile(new URL('docs/room03-art.json',root)));
test('the room art manifest identifies every photograph, model and runtime-generated layer',async()=>{
  assert.equal(new Set(manifest.assets.map(asset=>asset.id)).size,manifest.assets.length);
  for(const asset of manifest.assets){
    const bytes=await readFile(new URL(asset.path,root));
    assert.equal(bytes.length,asset.bytes,asset.id);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,asset.id);
    assert.ok(asset.source && asset.usedBy.length && asset.fallback,asset.id);
    if(asset.recipe)await readFile(new URL(asset.recipe,root));
    if(asset.path.endsWith('.webp')){
      assert.equal(bytes.toString('ascii',0,4),'RIFF',asset.id);
      assert.equal(bytes.toString('ascii',8,12),'WEBP',asset.id);
      assert.ok(asset.pixels.every(value=>Number.isInteger(value)&&value>0));
    }
    if(asset.path.endsWith('.bin')){
      assert.equal(bytes.toString('ascii',0,4),'R03B');
      assert.equal(bytes.readUInt32LE(4),1);
      assert.equal(bytes.readUInt32LE(8),asset.vertices);
      assert.equal(bytes.length,12+asset.vertices*14);
    }
  }
});
