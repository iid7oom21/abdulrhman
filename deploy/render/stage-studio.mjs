#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {SITE_FILES, STUDIO_ENTRY_ASSETS} from '../../server/ai-dialogue/src/site-mount.js';
import {validateStudioBundle} from './build.mjs';

const script=fileURLToPath(import.meta.url);
const main=path.resolve(path.dirname(script),'../..');
const visualFiles=SITE_FILES.filter(name=>name.startsWith('studio/visual-lab/')).map(name=>name.slice('studio/'.length));
const git=(root,...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();

function pagesRoot(directory) {
  const root=fs.realpathSync(directory);
  if (root===main || git(root,'rev-parse','--show-toplevel')!==root) throw Error('Expected a separate Pages worktree root');
  git(root,'ls-files','--error-unmatch','raven/release.json','studio/index.html');
  return root;
}

// Reject a symlink at any existing component before reading or replacing a reviewed path.
function checkPath(root,relative) {
  let current=root;
  const parts=relative.split('/');
  for (const [i,part] of parts.entries()) {
    current=path.join(current,part);
    const stat=fs.lstatSync(current,{throwIfNoEntry:false});
    if (!stat) break;
    if (stat.isSymbolicLink() || (i===parts.length-1 ? !stat.isFile() : !stat.isDirectory())) {
      throw Error('Unexpected file type: '+relative);
    }
  }
  return path.join(root,relative);
}

const contents=file=>fs.existsSync(file) ? fs.readFileSync(file) : null;
const equal=(one,two)=>one===null || two===null ? one===two : one.equals(two);

export function stageStudio(pages,dist,rebuilt) {
  const root=pagesRoot(pages);
  const studio=path.join(root,'studio');
  const entries=validateStudioBundle(rebuilt);
  const nextEntries=entries.map(name=>'studio/'+name);
  validateStudioBundle(dist,{expectedEntries:nextEntries});
  const current=validateStudioBundle(studio).map(name=>'studio/'+name);
  if (![STUDIO_ENTRY_ASSETS,nextEntries].some(known=>current.length===known.length && current.every(name=>known.includes(name)))) {
    throw Error('Pages already points to a different Studio release. Review its source before staging.');
  }
  const changed=[];
  // Publish the index last, after verifying both the reviewed build and any existing target files.
  for (const name of [...entries,...visualFiles,'index.html']) {
    const local=fs.readFileSync(checkPath(dist,name));
    const incoming=fs.readFileSync(checkPath(rebuilt,name));
    if (!equal(local,incoming)) throw Error('Build is stale: '+name);
    const relative='studio/'+name;
    const destination=checkPath(root,relative);
    const previous=contents(destination);
    if (equal(previous,incoming)) continue;
    if (entries.includes(name) && previous) throw Error('Existing hashed bundle has different bytes: '+relative);
    if (git(root,'status','--porcelain','--untracked-files=all','--',relative)) {
      throw Error('Pages worktree already has changes to '+relative);
    }
    changed.push({relative,destination,incoming,previous});
  }
  const scratch=fs.mkdtempSync(path.join(studio,'.stage-'));
  const installed=[];
  try {
    for (const [i,file] of changed.entries()) fs.writeFileSync(path.join(scratch,String(i)),file.incoming);
    for (const [i,file] of changed.entries()) {
      checkPath(root,file.relative);
      if (!equal(contents(file.destination),file.previous)) throw Error('Pages file changed during staging: '+file.relative);
      fs.mkdirSync(path.dirname(file.destination),{recursive:true});
      fs.renameSync(path.join(scratch,String(i)),file.destination);
      installed.push(file);
    }
    validateStudioBundle(studio,{expectedEntries:nextEntries});
  } catch (error) {
    for (const file of installed.reverse()) {
      if (!equal(contents(file.destination),file.incoming)) continue;
      if (file.previous===null) fs.unlinkSync(file.destination);
      else {
        const backup=path.join(scratch,'previous');
        fs.writeFileSync(backup,file.previous);
        fs.renameSync(backup,file.destination);
      }
    }
    throw error;
  } finally {
    fs.rmSync(scratch,{recursive:true,force:true});
  }
  return {entries:nextEntries,changed:changed.map(file=>file.relative)};
}

if (process.argv[1] && path.resolve(process.argv[1])===script) {
  const {values}=parseArgs({options:{pages:{type:'string'}}});
  if (!values.pages) throw Error('Usage: node deploy/render/stage-studio.mjs --pages /path/to/pages-worktree');
  const target=pagesRoot(values.pages);
  const fresh=fs.mkdtempSync(path.join(os.tmpdir(),'raven-studio-build-'));
  try {
    execFileSync('npm',['run','build','--','--base=./','--outDir',fresh],{cwd:main,stdio:'inherit'});
    console.log(JSON.stringify(stageStudio(target,path.join(main,'dist'),fresh),null,2));
  } finally {
    fs.rmSync(fresh,{recursive:true,force:true});
  }
}
