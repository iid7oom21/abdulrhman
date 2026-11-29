import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {SITE_FILES,STUDIO_ENTRY_ASSETS} from '../../server/ai-dialogue/src/site-mount.js';
import {stageStudio} from './stage-studio.mjs';

const git=(root,...args)=>execFileSync('git',['-C',root,...args],{stdio:'pipe'});
function put(root,file,bytes) {
  const target=path.join(root,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,bytes);
}
function bundle(root,entries) {
  const script=entries.find(name=>name.endsWith('.js'));
  const style=entries.find(name=>name.endsWith('.css'));
  put(root,'index.html',`<script type="module" src="./${script}"></script><link rel="stylesheet" href="./${style}">`);
  for (const name of entries) put(root,name,name);
  for (const name of SITE_FILES.filter(name=>name.startsWith('studio/visual-lab/'))) {
    put(root,name.slice('studio/'.length),name);
  }
}
function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'raven-stage-studio-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const pages=path.join(root,'pages'),dist=path.join(root,'dist'),fresh=path.join(root,'fresh');
  const old=STUDIO_ENTRY_ASSETS.map(name=>name.slice('studio/'.length));
  const next=['assets/index-newone.js','assets/index-newtwo.css'];
  bundle(path.join(pages,'studio'),old);
  put(pages,'raven/release.json','{}');
  put(pages,'studio/release.json','existing receipt');
  git(pages,'init','-q');
  git(pages,'add','.');
  git(pages,'-c','user.name=QA','-c','user.email=test@example.invalid','commit','-qm','Existing Pages site');
  bundle(dist,next);
  bundle(fresh,next);
  return {root,pages,dist,fresh,old,next};
}

test('copies only reviewed Studio files, preserves historical assets and repeats without writes',t=>{
  const {pages,dist,fresh,old,next}=fixture(t);
  put(dist,'visual-lab/local-notes.txt','not for distribution');
  put(pages,'raven/release.json','unrelated owner edit');
  const result=stageStudio(pages,dist,fresh);
  assert.deepEqual(result.changed,[...next.map(name=>'studio/'+name),'studio/index.html']);
  assert.equal(fs.readFileSync(path.join(pages,'studio/release.json'),'utf8'),'existing receipt');
  assert.equal(fs.readFileSync(path.join(pages,'raven/release.json'),'utf8'),'unrelated owner edit');
  assert.equal(fs.existsSync(path.join(pages,'studio/visual-lab/local-notes.txt')),false);
  for (const name of [...old,...next]) assert.ok(fs.existsSync(path.join(pages,'studio',name)));
  assert.deepEqual(stageStudio(pages,dist,fresh).changed,[]);
});

test('refuses stale bytes, wrong worktrees, extra site roots and conflicting owner changes before replacing the index',t=>{
  const {pages,dist,fresh,next}=fixture(t);
  const before=fs.readFileSync(path.join(pages,'studio/index.html'));
  assert.throws(()=>stageStudio(path.join(pages,'studio'),dist,fresh),/worktree root/);
  put(dist,next[0],'stale rebuild');
  assert.throws(()=>stageStudio(pages,dist,fresh),/stale/);
  put(dist,next[0],next[0]);
  put(dist,'raven/index.html','extra');
  assert.throws(()=>stageStudio(pages,dist,fresh),/studio_contains_site_copy/);
  fs.rmSync(path.join(dist,'raven'),{recursive:true});
  put(pages,'studio/index.html',Buffer.concat([before,Buffer.from('<!-- owner edit -->')]));
  assert.throws(()=>stageStudio(pages,dist,fresh),/already has changes/);
  assert.ok(fs.readFileSync(path.join(pages,'studio/index.html'),'utf8').endsWith('<!-- owner edit -->'));
  assert.equal(fs.existsSync(path.join(pages,'studio',next[0])),false);
});
