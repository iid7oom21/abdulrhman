// Read the published four indexes only. No crawling, executing HTML, or loading
// a visitor's saved work. Run from either checkout using the script on gh-pages.
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve,relative,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {catalog} from '../raven/after-show/workshops.js';
import {activities,extras} from '../raven/late-night/catalog.js';
import {items} from '../raven/late-night/ink/catalog.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>readFile(resolve(root,name),'utf8');
const siteBase=new URL('https://inventory.invalid/abdulrhman/');
const digest=text=>createHash('sha256').update(text).digest('hex').slice(0,12);
const plain=html=>html.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').trim();
const group=(...keys)=>new Set(keys);
const types=group('tool','card','game','story','simulation');
const catalogs=group('after-show','after-show-25','late-night','ink');
const states=group('listed','legacy-interactive','redirect');
const ids=(space,keys)=>keys.split(' ').map(key=>space+':'+key);
const optionalSound=group(...ids('ink','ink-recordings'),...ids('after-show','leitmotif sound festival'),...ids('late-night','echo-last-seat city-radio sound-museum nightshift-seat'));
const formats=new Map();
function exportsFor(space,keys,formatsForRoute) {for(const key of ids(space,keys))formats.set(key,formatsForRoute);}
exportsFor('after-show','free duo custom',['JSON']);
exportsFor('after-show','card',['PNG']);
exportsFor('late-night','echo-last-seat darkroom-minute weightless-cam tide-harbor fabric-wind dome-sky three-evening weekend',['PNG']);
exportsFor('late-night','memory-lift seven-windows curtain-party sound-museum',['JSON']);
exportsFor('late-night','screening-room',['TXT']);
exportsFor('late-night','my-notebook',['JSON','saved image']);
exportsFor('late-night','nightshift-paper harbour-watch',['PNG']);
exportsFor('ink','ink-recordings',['JSON','ZIP']);
exportsFor('ink','ink-camera ink-page',['PNG']);
exportsFor('ink','ink-courier ink-alley ink-stars',['PNG','JSON']);
exportsFor('ink','ink-apology ink-paint-room ink-room03',['JSON']);

const workshopGames=group('edit','continuity','budget','daily','duo','custom','blocking','wayfinding');
const workshopTools=group('free','brief','titles','subtitles','description','split-screen','film-ink','grade','leitmotif');
const nightExtraTypes={'time-door':'card','three-evening':'story','my-notebook':'tool','festival-chair':'tool','idea-to-studio':'tool','dialogue-preview':'card','episode-ends':'card','behind-frame':'card',weekend:'game','screening-room':'story',casebook:'card'};
// Minutes here are reviewer estimates of a single visit, never a shot's length.
const inkMeta={
  'ink-cut':['game',3],'ink-camera':['simulation',3],'ink-ferry':['story',3],'ink-page':['tool',4],
  'ink-beacon':['game',2],'ink-courier':['game',5],'ink-lines':['tool',3],'ink-letters':['tool',3]
};
const legacyMatch={
  '01-last-send':'edit','02-shift':'projection','03-light':'light','04-foley':'sound','05-archive':'archive',
  '06-continuity':'continuity','07-budget':'budget','08-duo':'duo','09-daily':'daily','10-night':'festival',
  '11-brief':'brief','12-tweak':'free','13-board':'edit','14-subs':'projection','15-sound':'projection',
  '16-fast-cut':'edit','17-memory':'continuity','18-rhythm':'sound','19-shadow':'light','20-fx-time':'sound',
  '21-sort':'archive','22-rehearsal':'projection','23-map':'festival','24-curtain':'edit'
};
const legacyTypes=['game','simulation','simulation','simulation','game','game','game','game','game','story','tool','tool','tool','game','game','game','game','game','simulation','simulation','game','game','tool','card','card'];
const bridges={
  'time-door':['raven/late-night/station-shadow.html'],
  'idea-to-studio':['studio/','raven/late-night/director-sentence.html'],
  'episode-ends':['raven/episodes/'],
  'behind-frame':['raven/#behind-paper-phone'],
  'dialogue-preview':['raven/dialogue/'],
  'replay-caller':['raven/late-night/weightless-cam.html']
};
function row(space,key,title,type,minutes,source,path,art=null) {
  const id=space+':'+key;
  return {id,catalog:space,title,type,path,art,languages:Object.keys(title),estimatedMinutes:minutes,
    durationSource:source,exports:formats.get(id)||[],sound:optionalSound.has(id)?'optional':'silent',
    state:space==='after-show-25'?'legacy-interactive':'listed',related:[],links:[]};
}
function afterShow() {
  return Object.entries(catalog).map(([key,[ar,en,,,,,minutes,image,module]])=>{
    const type=workshopGames.has(key)?'game':workshopTools.has(key)?'tool':key==='card'?'card':
      ['festival','branch-film'].includes(key)?'story':'simulation';
    const entry=row('after-show',key,{ar,en},type,minutes,'after-show/workshops.js estimate','raven/after-show/?activity='+key,'raven/after-show/assets/'+image+'.webp');
    entry.entryModule='raven/after-show/'+(module==='reports'?'reports/'+key:module)+'.js';
    if(key==='titles')entry.saveFailureExport='JSON';
    return entry;
  });
}
async function legacy() {
  const index=await read('raven/after-show-25/index.html'),rows=[];
  // Cards were <a class="card"><b>title</b>…; since 341d4e0 they are <a class="game-card"><strong><span>title</span>….
  const cards=index.matchAll(/<a\b[^>]*class=["'](?:game-)?card["'][^>]*href=["']\.\/([\w-]+)\.html["'][^>]*>\s*(?:<b>([^<]+)<\/b>|<strong>\s*(?:<span\b[^>]*>)?([^<]+))[\s\S]*?<\/a>/g);
  for(const card of cards) {
    const [,key,oldLabel,newLabel]=card;
    const label=oldLabel??newLabel;
    const position=Number(key.slice(0,2))-1,path='raven/after-show-25/'+key+'.html';
    const title={ar:plain(label).replace(/^\d+\.\s*/,'')};
    const source=await read(path);
    // Read the activity title and controls, so an English navbar alone doesn't certify a translation.
    const activityHeading=source.match(/<h1\b[^>]*>\s*<span\b[^>]*data-en="([^"]+)"[^>]*>([^<]+)<\/span>/);
    const cardEnglish=plain(card[0].match(/<strong>\s*<span\b[^>]*data-en="([^"]+)"/)?.[1]||'');
    if(cardEnglish){
      if(!activityHeading || plain(activityHeading[1])!==cardEnglish || plain(activityHeading[2])!==title.ar ||
         !/<fieldset\b[^>]*class="workbench"[^>]*>[\s\S]*?data-en="[^"]+"[\s\S]*?<\/fieldset>/.test(source))
        throw Error('Missing bilingual activity content: '+path);
      title.en=cardEnglish;
    }
    const item=row('after-show-25',key,title,legacyTypes[position],position===0?2:1,'single-round editorial estimate',path);
    if(cardEnglish)item.entryModule='raven/after-show-25/games.js';
    if(legacyMatch[key])item.related.push('after-show:'+legacyMatch[key]);
    if(key==='13-board')item.related.push('late-night:idea-to-studio');
    if(key==='25-picker')item.related.push('late-night:festival-chair');
    const order=source.match(/var ORDER\s*=\s*\[([^\]]+)\]/)?.[1];
    if(order){
      const sequence=[...order.matchAll(/'([\w-]+)'/g)].map(match=>match[1]);
      const current=sequence.indexOf(key);
      if(current<0)throw Error('Missing from own navigation: '+path);
      item.links.push('raven/after-show-25/'+sequence[(current+1)%sequence.length]+'.html');
    } else {
      // Since 341d4e0 each page links its next activity from <nav class="game-actions">.
      const next=source.match(/<nav\b[^>]*class=["']game-actions["'][^>]*>[\s\S]*?<a\b[^>]*href=["']\.\/([\w-]+)\.html["']/)?.[1];
      if(next)item.links.push('raven/after-show-25/'+next+'.html');
    }
    rows.push(item);
  }
  const allCards=[...index.matchAll(/<a\b[^>]*class=["'](?:game-)?card["']/g)].length;
  if(!allCards||rows.length!==allCards)throw Error('Unrecognised legacy card: inspect after-show-25/index.html');
  return rows;
}
function lateNight(){
  const games=activities.map(([key,ar,en,minutes,section])=>row('late-night',key,{ar,en},
    ['game','simulation',key==='puzzle-owner'?'game':'tool','story'][section],minutes,'late-night/catalog.js estimate',
    'raven/late-night/'+key+'.html','raven/late-night/thumbs/'+key+'.webp'));
  const extra=extras.map(([key,ar,en])=>row('late-night',key,{ar,en},nightExtraTypes[key],null,'variable / unlisted','raven/late-night/'+key+'.html'));
  return [...games,...extra].map(item=>({...item,links:bridges[item.id.split(':')[1]]||[]}));
}
function ink(){
  return items.map(({page,title:[ar,en],cover,type:catalogType,minutes:catalogMinutes,challengeMinutes})=>{
    const type=catalogType??inkMeta[page]?.[0];
    const minutes=catalogMinutes??inkMeta[page]?.[1];
    if(challengeMinutes) {
      const entry=row('ink',page,{ar,en},type,null,'challenge time limit; average solution time unmeasured','raven/late-night/'+page+'.html','raven/late-night/ink/art/'+cover+'.webp');
      entry.challengeMinutes=challengeMinutes;
      return entry;
    }
    if(!type || !minutes)throw Error('Review type and duration for '+page);
    return row('ink',page,{ar,en},type,minutes,catalogMinutes===undefined?'single-round editorial estimate':'late-night/ink/catalog.js estimate','raven/late-night/'+page+'.html','raven/late-night/ink/art/'+cover+'.webp');
  });
}
function localFile(reference){
  const url=new URL(reference,siteBase);
  if(url.origin!==siteBase.origin||!url.pathname.startsWith(siteBase.pathname))throw Error('Outside site: '+reference);
  const name=decodeURIComponent(url.pathname.slice(siteBase.pathname.length));
  const file=name+(name.endsWith('/')?'index.html':'');
  const inside=relative(root,resolve(root,file));
  if(inside==='..'||inside.startsWith('..'+sep))throw Error('Outside site: '+reference);
  return file;
}
async function checkReference(reference){
  const file=localFile(reference);
  if(!(await stat(resolve(root,file))).isFile())throw Error('Not a file');
  const url=new URL(reference,siteBase);
  if(file==='raven/after-show/index.html' && url.searchParams.has('activity') &&
    !Object.hasOwn(catalog,url.searchParams.get('activity')))throw Error('Unknown activity');
  // The public home shell keeps navigation and plays content.html in its frame.
  if(file==='raven/index.html' && url.hash){
    const anchor=decodeURIComponent(url.hash.slice(1));
    const content=await read('raven/content.html');
    if(!content.includes('id="'+anchor+'"') && !content.includes("id='"+anchor+"'"))throw Error('Missing home anchor');
  }
}
function duplicates(entries,field){
  const by=new Map();
  for(const entry of entries){const value=entry[field];const ids=by.get(value)||[];ids.push(entry.id);by.set(value,ids);}
  return [...by.entries()].filter(([,ids])=>ids.length>1);
}
function titleKey(name){
  return name.normalize('NFKD').replace(/[\p{M}\p{P}\p{Z}ـ]/gu,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
}
export async function validateInventory(rows) {
  for(const field of ['id','path'])for(const [value] of duplicates(rows,field))throw Error('Duplicate '+field+': '+value);
  const known=new Set(rows.map(row=>row.id));
  const checks=new Map();
  const checked=ref=>{
    if(!checks.has(ref))checks.set(ref,checkReference(ref));
    return checks.get(ref);
  };
  await Promise.all(rows.map(async item=>{
    const languages=Object.keys(item.title);
    if(!catalogs.has(item.catalog)||!types.has(item.type)||!item.id.startsWith(item.catalog+':')||!states.has(item.state)||!['optional','silent'].includes(item.sound)||
      !Array.isArray(item.exports)||(item.saveFailureExport!==undefined&&item.saveFailureExport!=='JSON')||!languages.includes('ar')||languages.some(lang=>!['ar','en'].includes(lang)||!item.title[lang].trim())||
      item.languages.join()!==languages.join()||!item.durationSource||!(item.estimatedMinutes===null||Number.isFinite(item.estimatedMinutes)&&item.estimatedMinutes>0))
      throw Error('Invalid metadata: '+item.id);
    if(item.catalog==='after-show'&&item.path!=='raven/after-show/?activity='+item.id.slice(item.catalog.length+1))
      throw Error('After the Show route does not open its activity: '+item.id);
    for(const other of item.related)if(!known.has(other))throw Error('Missing related activity: '+other);
    for(const ref of [item.path,item.art,item.entryModule,...(item.pageModules||[]),...item.links].filter(Boolean)){
      try{await checked(ref);}catch(error){throw Error('Broken reference for '+item.id+': '+ref+' ('+error.message+')');}
    }
  }));
}
export async function inventory() {
  const entries=[...afterShow(),...await legacy(),...lateNight(),...ink()];
  await validateInventory(entries);
  const files=new Map();
  const source=name=>{if(!files.has(name))files.set(name,read(name));return files.get(name);};
  await Promise.all(entries.map(async item=>{
    const html=await source(localFile(item.path));
    item.pageModules=[];
    for(const [tag] of html.matchAll(/<script\b[^>]*>/gi)){
      if(!/\btype=["']module["']/i.test(tag))continue;
      const src=tag.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      if(src)item.pageModules.push(localFile(new URL(src,new URL(item.path,siteBase)).href));
    }
    // Catch static redirects in the listed entries; never run the target page to discover one.
    const redirect=html.match(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*content=["'][^"']*?url=([^"']+)["']/i)||
      html.match(/\blocation\.replace\(\s*['"]([^'"]+)['"]\s*\)/);
    if(redirect) {
      const target=new URL(redirect[1],new URL(item.path,siteBase));
      if(target.origin!==siteBase.origin||!target.pathname.startsWith(siteBase.pathname))throw Error('External redirect in '+item.id);
      item.state='redirect';item.redirect=target.pathname.slice('/abdulrhman/'.length)+target.search+target.hash;item.links.push(item.redirect);
    }
    item.version=digest(JSON.stringify(item)); // Indexed metadata version, independent of a visitor’s save.
  }));
  await validateInventory(entries);
  const overlaps=[];
  for(const [i,left] of entries.entries())for(const right of entries.slice(i+1)){
    const sameTitle=titleKey(left.title.ar)===titleKey(right.title.ar)||Boolean(left.title.en&&right.title.en&&titleKey(left.title.en)===titleKey(right.title.en));
    const related=left.related.includes(right.id)||right.related.includes(left.id);
    if(sameTitle||related)overlaps.push({left:left.id,right:right.id,reason:sameTitle?'matching title':'related mechanic'});
  }
  const redirects=entries.filter(item=>item.state==='redirect').map(item=>({from:item.id,to:item.redirect}));
  return {schemaVersion:2,release:JSON.parse(await read('raven/release.json')).release,entries,overlaps,redirects};
}
function markdown({entries,overlaps,redirects}){
  const lines=['# جرد تجارب RAVEN','','يقرأ الجرد فهارس «بعد العرض» ومسار الصفحات المستقلة و«آخر الليل» و«ليالي الحبر» من نسخة الموقع. يحتفظ كل مدخل بمعرّفه ومساره. يبيّن الجدول الثاني أين تشترك صفحتان في الاسم أو فكرة اللعب.','','من نسخة `gh-pages`، اطبع الجرد الكامل في صيغة JSON بالأمر `node scripts/workshop-inventory.mjs`. يتضمن عناوين اللغات، والصورة عند توافرها، والصوت، والروابط، ومعرّف مراجعة بيانات كل مدخل وإصدار الموقع. لإعادة إنتاج هذه الصفحة استخدم `node scripts/workshop-inventory.mjs --markdown`. يفحص الأمر `node --test tests/workshop-inventory.mjs` المصادر والروابط.','','يشير مصدر المدة إلى تقدير الفهرس إن توفر، وإلى تقدير تحريري حين يُضاف للجرد. الحالة listed تعني أن الفهرس يعرض المدخل. تبقى نتيجة اللعب والنشر العام تحققين منفصلين. الشرطة تعني أن المدة متغيرة أو غير محددة. صيغ الملفات تخص التصدير المباشر المعرّف من الصفحة. تذكر خانة التنزيل البدل المعروف عند فشل الحفظ صراحة. قد يتيح غلاف آخر الليل تنزيل نسخة استرداد مستقلة عند تعذر الحفظ. تُسجّل الموسيقى العامة خارج وصف صوت النشاط.','','| التجربة | المعرّف | مسار الدخول | النوع | الحالة | دقائق | مصدر المدة | اللغة | التنزيل |','| --- | --- | --- | --- | --- | ---: | --- | --- | --- |'];
  for(const r of entries)lines.push('| '+[r.title.ar,r.id,'`'+r.path+'`',r.type,r.state,r.estimatedMinutes??'—',r.durationSource,r.languages.join(', '),[...r.exports,...(r.saveFailureExport?[r.saveFailureExport+' عند فشل الحفظ']:[])].join(', ')||'—'].join(' | ')+' |');
  lines.push('','## تشابه الاسم أو النشاط','','| المدخل | المدخل الآخر | أساس المقارنة |','| --- | --- | --- |');
  for(const c of overlaps)lines.push('| '+[c.left,c.right,c.reason].join(' | ')+' |');
  lines.push('','## التحويلات','');
  for(const redirect of redirects)lines.push('- '+redirect.from+' → '+redirect.to);
  if(!redirects.length)lines.push('لا توجد تحويلات ثابتة بين مداخل الفهارس الأربعة في هذه النسخة.');
  return lines.join('\n')+'\n';
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const result=await inventory();
  process.stdout.write(process.argv.includes('--markdown')?markdown(result):JSON.stringify(result,null,2)+'\n');
}
