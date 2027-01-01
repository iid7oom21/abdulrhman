// Run only with the public Firebase WEB app config for the owner's project.
// This updates a local Pages build. It never publishes, creates an account or reads credentials.
import {readFile, writeFile, readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {dirname, relative, resolve, sep} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

const current = fileURLToPath(import.meta.url)
const root = resolve(dirname(current),'..')
const raw = 'raven/access/project.js'
const loader = 'raven/access/start.js'
const exempt = new Set(['raven/dispatch/cutroom/kit/overlay.html','raven/late-night/night-tests.html',
  'raven/late-night/microcases-preview.html','raven/games/night-of-the-raven/open-source-licenses.html'])
const keys = new Set(['apiKey','authDomain','databaseURL','projectId','appId','measurementId','storageBucket','messagingSenderId'])
const disabled = '// No Firebase project has been activated. See docs/FIREBASE-AR.md.\nexport default null\n'
export function publicSettings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(k=>!keys.has(k) || typeof value[k]!=='string')) {
    throw Error('Expected only the public firebaseConfig values of a Firebase web app. Never use a service account.')
  }
  const {apiKey,authDomain,projectId,appId,databaseURL} = value
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId||'') || projectId.startsWith('demo-') ||
      !/^AIza[A-Za-z0-9_-]{35}$/.test(apiKey||'') || !/^1:\d{5,22}:web:[a-f0-9]{8,64}$/.test(appId||'') ||
      authDomain!==projectId+'.firebaseapp.com') throw Error('Invalid public Firebase web app config.')
  const host = /^https:\/\/([a-z0-9-]+)\.(firebaseio\.com|[a-z0-9-]+\.firebasedatabase\.app)\/?$/.exec(databaseURL||'')
  if (!host || ![projectId,projectId+'-default-rtdb'].includes(host[1]))
    throw Error('Use the default Realtime Database URL for this project, including its region.')
  return {apiKey,authDomain,projectId,appId,databaseURL:databaseURL.replace(/\/$/,'')}
}
export const visitor = (file,html) => /^(raven|studio)\/.+\.html$/.test(file) &&
  !exempt.has(file) && !/http-equiv\s*=\s*['"]refresh/i.test(html)

// The initial visibility rule also covers the cold cache and a failed JS download.
// No document claims that the static files themselves are access-controlled.
const shield = `html:not([data-raven-open]) {background:#07131e!important}
html:not([data-raven-open]) body>:not(#raven-access-root),
html:not([data-raven-open]) body>:not(#raven-access-root) *,
html:not([data-raven-open]) dialog::backdrop {visibility:hidden!important;pointer-events:none!important}
html:not([data-raven-open]):not(:has(#raven-access-root))::before {content:'RAVEN · تسجيل الدخول · Sign in';position:fixed;inset:0;display:grid;place-items:center;color:#ffe7bd;background:#07131e;z-index:2147483647;font:600 17px system-ui}
html[data-raven-open] body > [data-raven-visitor-widget] {padding-inline:62px}
html[data-raven-open] :is(#game-dialog,#file-dialog) .gameBar {padding-right:calc(58px + env(safe-area-inset-right))}
@media(max-width:500px){html[data-raven-open] body > [data-raven-visitor-widget] .rvw-guide {display:none}}`
const originalScript = "script-src 'self' 'unsafe-inline'"
const originalConnect = "connect-src 'self' https:"
const originalFrames = "frame-src 'self'"
const googleScript = originalScript + ' https://www.gstatic.com/firebasejs/ https://apis.google.com'
const googleConnect = originalConnect + ' wss://*.firebaseio.com wss://*.firebasedatabase.app'
export function prepareHtml(file, original, config) {
  if(!visitor(file,original)) return original
  let html = original.replace(/<!-- raven-access:start -->[\s\S]*?<!-- raven-access:end -->\n?/g,'')
  if (file === 'raven/index.html') {
    html = html.replace(googleScript,originalScript).replace(googleConnect,originalConnect)
      .replace(/frame-src 'self' https:\/\/[a-z0-9-]+\.firebaseapp\.com/,originalFrames)
    if(config) {
      if (![originalScript,originalConnect,originalFrames].every(part=>html.includes(part+';')))
        throw Error('Check the shell Content-Security-Policy before enabling Firebase.')
      html = html.replace(originalScript,googleScript).replace(originalConnect,googleConnect)
        .replace(originalFrames,originalFrames+' https://'+config.authDomain)
    }
  }
  if(!config) return html
  const revision = createHash('sha256').update(JSON.stringify(config)).digest('hex').slice(0,12)
  const location = relative(dirname(file),loader).split(sep).join('/')
  const source = location.startsWith('.') ? location : './'+location
  const tag = `<!-- raven-access:start -->
<style data-entry-shield>${shield}</style>
<script data-raven-access="${config.projectId}" src="${source}?v=${revision}"></script>
<!-- raven-access:end -->
`
  const target = file==='raven/index.html' ? /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>/i : /<meta\s+charset\s*=\s*["']?utf-8["']?\s*\/?>/i
  const match = target.exec(html)
  if(!match) throw Error('Expected a UTF-8 document head at '+file)
  const at = match.index+match[0].length
  return html.slice(0,at)+tag+html.slice(at)
}
export async function install(base,settings) {
  const config = settings === null ? null : publicSettings(settings)
  const rows = []
  let protectedCount = 0
  for (const section of ['raven','studio']) {
    const directory=resolve(base,section)
    for(const entry of await readdir(directory,{recursive:true})) {
      if (!entry.endsWith('.html')) continue
      const file = section + '/' + entry.split(sep).join('/')
      const before = await readFile(resolve(base,file),'utf8')
      const after = prepareHtml(file,before,config)
      if (visitor(file,before)) protectedCount++
      if (after!==before) rows.push({file,before,after})
    }
  }
  if(protectedCount < 145) throw Error('Unexpectedly few visitor documents. Use the full Pages checkout.')
  rows.push({file:raw,before:await readFile(resolve(base,raw),'utf8'),
    after:config?'// Public web app settings. Authorization belongs in Firebase rules.\nexport default '+JSON.stringify(config,null,2)+'\n':disabled})
  const applied = []
  try {
    for(const row of rows) {
      applied.push(row)
      await writeFile(resolve(base,row.file),row.after)
    }
    execFileSync(process.execPath,[resolve(base,'scripts/pwa-snapshot.mjs')],{cwd:base})
  } catch(error) {
    for(const row of applied.reverse()) await writeFile(resolve(base,row.file),row.before)
    throw error
  }
  return protectedCount
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const input = process.argv[2]
  if(!input) throw Error('Usage: node scripts/raven-access.mjs PATH-TO-PUBLIC-WEB-CONFIG.json | --disable')
  let config = null
  if(input!=='--disable'){
    try { config=JSON.parse(await readFile(input,'utf8')) }
    catch { throw Error('Expected a local file containing the public Firebase web config as JSON.') }
    config = publicSettings(config)
  }
  const count = await install(root,config)
  console.log((config?'Enabled Google sign-in for '+config.projectId:'Disabled Google sign-in')+' on '+count+' visitor documents.')
}
