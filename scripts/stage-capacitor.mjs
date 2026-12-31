// Local packaging only. Creates a new sibling directory, never a public web path.
// node scripts/stage-capacitor.mjs ../raven-mobile [application.id]
import {execFileSync} from 'node:child_process';
import {copyFile,lstat,mkdir,realpath,writeFile} from 'node:fs/promises';
import {dirname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const source = fileURLToPath(new URL('..',import.meta.url));
const [, ,out,appId='dev.raven.preview']=process.argv;
if (!out || !/^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*)+$/.test(appId)) {
  throw Error('Choose a new output folder outside the repository and a valid reverse-domain app ID.');
}
const target=resolve(out);
const parent=await realpath(dirname(target));
if ((parent+sep).startsWith(source)) throw Error('Keep the native project outside the public tree.');
execFileSync(process.execPath,['scripts/pwa-snapshot.mjs','--check'],{cwd:source});
const files=execFileSync('git',['ls-files','-z','--','raven','assets','studio','site-*.js','site-player.css','mix-tools.js','player-core.js'],{cwd:source,encoding:'utf8'})
  .split('\0').filter(Boolean).filter(file=>!/(?:^|\/)\.|^raven\/music-replacement\/|\.(?:md|ts|ps1)$/i.test(file));
for(const file of ['raven/index.html','raven/content.html','raven/manifest.json','site-player.js',
  'assets/intro/raven-worlds.mp4','studio/index.html','raven/deleted-name/taif/index.html']) {
  if(!files.includes(file)) throw Error('Missing public input '+file);
}
const write=(file,body)=>writeFile(resolve(target,file),body+'\n',{flag:'wx'});
await mkdir(target); // EEXIST intentionally protects existing builds and any native customizations.
const www=resolve(target,'www');
await mkdir(www);
for (const file of files) {
  const original=resolve(source,file);
  if(!original.startsWith(source)||!(await lstat(original)).isFile() || original!==await realpath(original)) {
    throw Error('Only regular files from this public checkout may be staged.');
  }
  const dest=resolve(www,file);
  await mkdir(dirname(dest),{recursive:true});
  await copyFile(original,dest);
}
// Capacitor Android serves the root index for extensionless paths. Route those
// to real, bundled index files without discarding the language or fragment.
const routes=files.filter(f=>f.endsWith('/index.html')).map(f=>'/'+f.slice(0,-'index.html'.length));
await write('www/index.html','<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#07080a">'+
  '<title>RAVEN</title><body style="background:#07080a;color:white"><a style="color:inherit" href="./raven/index.html">ادخل رايفن</a>'+
  '<script>const folders='+JSON.stringify(routes)+';const folder=location.pathname.replace(/\\/?$/,"/");'+
  'const target=folders.includes(folder)?folder+"index.html":"/raven/index.html";'+
  'location.replace(target+location.search+location.hash);</script></body></html>');
await write('capacitor.config.json',JSON.stringify({appId,appName:'RAVEN',webDir:'www',backgroundColor:'#07080a'},null,2));
await write('package.json',JSON.stringify({
  name:'raven-native-preview',version:'0.0.0',private:true,
  dependencies:{'@capacitor/core':'9.2.1','@capacitor/android':'9.2.1'},
  devDependencies:{'@capacitor/cli':'9.2.1'}
},null,2));
console.log(files.length,'public assets;',routes.length,'index routes. Native ID:',appId);
