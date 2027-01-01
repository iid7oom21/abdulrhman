// Run with Node after changes to the public home. No dependencies or remote I/O.
// The service worker remains directly deployable on static GitHub Pages.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {posix as path} from 'node:path';
const root = new URL('../', import.meta.url);
const seen = new Map();
const version = createHash('sha256');
let bytes = 0;
const core = ['raven/index.html','raven/content.html','raven/manifest.json'];
const entries = [...core, 'raven/offline.html', 'raven/assets/favicon.svg',
  'raven/assets/site-motion.css?v=1', 'raven/assets/raven-reading.css?v=moon-1',
  'raven/assets/reading-controls.css?v=moon-1', 'raven/assistant/widget.css?v=eden-1',
  'raven/dispatch/soundlab/keys.js', // Keyboard controls are imported at run time by door.js.
  'raven/assistant/widget.js', 'raven/assets/screen-privacy.js', 'raven/assets/home/eden.webp', 'assets/film/raven-wings-tall.webp', 'assets/film/raven-wings-wide.webp'];

async function visit(specifier, from = '') {
  const [local, query] = specifier.split('?');
  const file = path.join(path.dirname(from),local);
  if (seen.has(file)) return;
  if (!/^(?:raven\/|assets\/|site-[\w-]+\.|player-core\.|mix-tools\.)/.test(file) ||
      !/\.(?:css|js|woff2|png|svg|webp)$/.test(file) && ![...core,'raven/offline.html'].includes(file)) {
    throw Error('Unexpected offline file '+file);
  }
  const source = await readFile(new URL(file,root));
  bytes += source.length;
  seen.set(file,query ? '?'+query : '');
  version.update(file).update('\0').update(source);
  const text = () => source.toString('utf8');
  const add = name => visit(name,file);
  if (file.endsWith('.html')) {
    // Keep only the six entrance posters available on restart. Games and saves stay out of the shell.
    if (file === 'raven/content.html') {
      for (const tag of text().match(/<img\b[^>]*\bdata-offline-poster\b[^>]*>/gi) || []) {
        const src = tag.match(/\bsrc="(\.\/[\w/-]+\.webp)"/)?.[1];
        if (!src) throw Error('Expected a local WebP poster: ' + tag);
        await add(src);
      }
    }
    for (const tag of text().match(/<(?:script|link)\b[^>]*>/gi) || []) {
      const ref = tag.match(/\b(?:src|href)="(\.{1,2}\/[^"]+)"/)?.[1];
      if (ref && /\.(css|js|woff2|svg|png)(?:\?|$)/.test(ref)) await add(ref);
    }
  } else if (file.endsWith('.js')) {
    for (const m of text().matchAll(/(?:^|\n)\s*(?:import|export)\s+(?:[^;'"()]*?\bfrom\s*)?['"](\.{1,2}\/[^'"]+)['"]/g)) await add(m[1]);
  } else if (file.endsWith('.css')) {
    for (const m of text().matchAll(/url\(\s*['"]?([.\/\w-]+\.(?:css|woff2)(?:\?[\w=-]+)?)/g)) await add(m[1]);
  } else if (file.endsWith('manifest.json')) {
    for (const icon of JSON.parse(text()).icons) await add(icon.src);
  }
}
for (const item of entries) await visit(item);
if (bytes > 2*1024*1024) throw Error('Check the offline shell budget before shipping bigger resources');
const sw=new URL('raven/sw.js',root);
const source=await readFile(sw,'utf8');
const start='// Start generated shell (node scripts/pwa-snapshot.mjs)\n', end='// End generated shell';
const before=source.slice(0,source.indexOf(start)+start.length);
const after=source.slice(source.indexOf(end));
if (!before.endsWith(start)||!after.startsWith(end)) throw Error('Missing shell markers');
const files=[...seen].filter(([file])=>!core.includes(file)).map(([file,q])=>{
  const relative=path.relative('raven',file);
  return (relative.startsWith('..')?'':'./')+relative+q;
}).sort();
const hash=version.update(before).update(after).update(JSON.stringify(files)).digest('hex').slice(0,16);
const output=before+"const REVISION = '"+hash+"';\nconst SHELL = "+JSON.stringify(files,null,2)+";\n"+after;
if (process.argv.includes('--check')) {
  if (source!==output) throw Error('Rebuild the public snapshot with node scripts/pwa-snapshot.mjs');
} else if (source!==output) await writeFile(sw, output);
console.log('Offline shell',hash,files.length+4,'URLs,',bytes,'unique source bytes');
