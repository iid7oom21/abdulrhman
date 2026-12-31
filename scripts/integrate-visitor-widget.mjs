import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function eligiblePage(file, html) {
  return file !== 'raven/offline.html' && /\.html$/i.test(file) && /<head\b/i.test(html) && /<body\b/i.test(html)
    && !/<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(html)
    && !/(?:^|\/)(?:night-tests|microcases-preview)\.html$/.test(file);
}
export function publicPages(directory = siteRoot) {
  const result = [];
  function walk(folder) {
    if (!fs.existsSync(folder)) return;
    for (const entry of fs.readdirSync(folder, {withFileTypes:true})) {
      const file = path.join(folder, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile() && entry.name.endsWith('.html')) {
        const relative = path.relative(directory, file).replaceAll(path.sep, '/');
        const html = fs.readFileSync(file, 'utf8');
        if (eligiblePage(relative, html)) result.push(relative);
      }
    }
  }
  walk(path.join(directory, 'raven')); walk(path.join(directory, 'studio'));
  return result.sort();
}
export function integrate(directory = siteRoot) {
  const changed = [];
  for (const relative of publicPages(directory)) {
    const file = path.join(directory, relative), html = fs.readFileSync(file, 'utf8');
    if (html.includes('data-raven-visitor-loader')) continue;
    let src = path.relative(path.dirname(file), path.join(directory, 'raven/assistant/widget.js')).replaceAll(path.sep, '/');
    if (!src.startsWith('.')) src = './' + src;
    const tag = '<script type="module" data-raven-visitor-loader src="' + src + '"></script>';
    fs.writeFileSync(file, html.replace(/<\/head\s*>/i, tag + '\n</head>'));
    changed.push(relative);
  }
  return changed;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const changed = integrate();
  console.log('Visitor widget inserted into ' + changed.length + ' public pages.');
  changed.forEach(file => console.log(file));
}
