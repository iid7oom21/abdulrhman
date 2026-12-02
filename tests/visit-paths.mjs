// Source/VM contract tests only: no browser, human timing, layout or original-media playback.
// Run: node --test tests/visit-paths.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {activities,extras} from '../raven/late-night/catalog.js';
import {items as inkActivities} from '../raven/late-night/ink/catalog.js';
import {catalog,rooms,workshops} from '../raven/after-show/workshops.js';
import {activityStore} from '../raven/after-show/state.js';
import * as stationRules from '../raven/late-night/games/station-model.js';

const source = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const withoutImports = text => text.replace(/^import .*;\n/gm,'');
const plainModule = text => withoutImports(text).replace(/^export /gm,'').replaceAll('import.meta.url',JSON.stringify('https://raven.test/abdulrhman/raven/late-night/night-shell.js'));
const base='https://raven.test/abdulrhman/raven/';
class Node {
  constructor(tag,text='',cls='') {
    this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.listeners={};
    this.className=cls;this.textContent=text;this.disabled=false;
    this.classList={add:(...names)=>{this.className+=' '+names.join(' ');},toggle:()=>{}};
  }
  set textContent(value) {this.text=value ?? '';this.children=[];}
  get textContent() {return this.text+this.children.map(child=>child instanceof Node?child.textContent:child).join('');}
  append(...children) {for(const child of children){this.children.push(child);if(child instanceof Node)child.parentNode=this;}}
  replaceChildren(...children) {this.children=[];this.text='';this.append(...children);}
  before(node) {this.parentNode?.append(node);}
  after(node) {this.parentNode?.append(node);}
  setAttribute(key,value) {this.attributes[key]=String(value);}
  getAttribute(key) {return this.attributes[key] ?? null;}
  addEventListener(type,fn) {(this.listeners[type]??=[]).push(fn);}
  removeEventListener(type,fn) {this.listeners[type]=(this.listeners[type]||[]).filter(item=>item!==fn);}
  dispatchEvent(event) {for(const fn of this.listeners[event.type]||[])fn(event);}
  dispatch(type,event={}) {this.dispatchEvent({type,...event});}
  get firstChild() {return this.children[0];}
}
const walk = node => [node,...node.children.filter(child=>child instanceof Node).flatMap(walk)];
const element=(tag,text,cls)=>new Node(tag,text,cls);
const action=(text,fn,cls)=>{const node=element('button',text,cls);node.addEventListener('click',fn);return node;};
const link=(text,href,cls)=>Object.assign(element('a',text,cls),{href});
function storage(mode='ok') {
  return {
    getItem(key) {if(mode==='read')throw Error('blocked');return this[key] ?? null;},
    setItem(key,value) {if(mode==='write')throw Error('blocked');if(mode!=='ignore')this[key]=String(value);},
    removeItem(key) {delete this[key];}
  };
}
function environment(url,localStorage=storage()) {
  let current=new URL(url);
  const document=new Node('document'),body=element('body'),html=element('html'),app=element('main');
  app.id='night-app';app.dataset.room='festival-chair';body.append(app);
  const ids=new Map([['night-app',app]]);
  for(const id of ['as-view','as-status','as-session','as-back','as-home','as-all','as-language','as-size']) {
    const node=element('div');node.id=id;ids.set(id,node);body.append(node);
  }
  Object.assign(document,{body,documentElement:html,hidden:false,createElement:element,
    createTextNode:text=>String(text),querySelector:selector=>ids.get(selector.slice(1))||null,getElementById:id=>ids.get(id)});
  const window=new Node('window');window.localStorage=localStorage;
  const scope={document,window,localStorage,URL,URLSearchParams,console,Option:class extends Node {
    constructor(text,value){super('option',text);this.value=value;}
  },CustomEvent:class {constructor(type,options={}){this.type=type;this.detail=options.detail;}}};
  Object.defineProperty(scope,'location',{get:()=>current});
  scope.history={state:null,replaceState(state,_,target){this.state=state;current=new URL(target,current);},pushState(state,_,target){this.state=state;current=new URL(target,current);}};
  scope.globalThis=scope;
  const context=vm.createContext(scope);
  return {context,scope,app,body,ids,localStorage,get url(){return current;}};
}
function installStore(env) {
  vm.runInContext(plainModule(source('raven/late-night/night-store.js'))+'\nglobalThis.storeAPI={pieces,writePiece,events,recordEvent,loadDraft,saveDraft,download};',env.context);
  return env.scope.storeAPI;
}
function installShell(env) {
  Object.assign(env.scope,installStore(env));
  vm.runInContext(plainModule(source('raven/late-night/night-shell.js'))+'\nglobalThis.mount=mount;',env.context);
}
async function planner(lang='en',localStorage=storage()) {
  const env=environment(base+'late-night/festival-chair.html?lang='+lang,localStorage);
  installShell(env);
  Object.assign(env.scope,{activities,extras,inkActivities,el:element});
  await vm.runInContext('(async()=>{'+withoutImports(source('raven/late-night/evening.js'))+'})()',env.context);
  return env;
}
const activityLinks=env=>walk(env.body).filter(node=>node.tagName==='a'&&node.className==='night-cta');
const chapters=env=>walk(env.body).filter(node=>node.className==='night-chapter');
const footer=env=>walk(env.body).find(node=>node.className.includes('night-foot'));
const languageButton=env=>walk(env.body).find(node=>node.className==='night-lang');
const fields=env=>walk(env.body).filter(node=>node.tagName==='select');
const draftKey='raven.late-night.v1.draft.festival-chair';

for(const lang of ['ar','en']) {
  test(lang+': default programme has ordered parts, honest estimates and only dedicated activity tags',async()=>{
    const env=await planner(lang);
    const text=env.app.textContent,links=activityLinks(env);
    assert.equal(links.length,2);
    assert.match(text,lang==='en'?/short, flexible mini-evening/:/أمسية قصيرة مرنة/);
    assert.match(text,lang==='en'?/does not track completion/:/لا يتتبع الإنجاز/);
    assert.match(text,lang==='en'?/return to review at any time/:/الرجوع للمراجعة في أي وقت/);
    assert.doesNotMatch(text,/of 15 minutes|من ١٥ دقيقة/);
    assert.match(chapters(env)[0].textContent,lang==='en'?/^Part 1/:/^الفقرة الأولى/);
    assert.match(chapters(env)[1].textContent,lang==='en'?/^Part 2/:/^الفقرة الثانية/);
    assert.equal(new URL(links[0].href).searchParams.get('activity'),'titles');
    assert.ok(new URL(links[1].href).pathname.endsWith('/dome-sky.html'));
    for(const item of links) {
      const target=new URL(item.href);
      assert.equal(target.searchParams.get('lang'),lang);
      assert.equal(target.searchParams.get('nightFestival'),'1');
      assert.equal(target.searchParams.has('nightEvening'),false);
      assert.deepEqual([...target.searchParams.keys()].sort(),target.searchParams.has('activity')?['activity','lang','nightFestival']:['lang','nightFestival']);
    }
    for(const item of walk(env.body).filter(node=>node.tagName==='a'&&!links.includes(node)))assert.equal(new URL(item.href).searchParams.has('nightFestival'),false);
    assert.equal(env.localStorage.getItem(draftKey),null,'viewing does not write a planner or completion state');
  });
  test(lang+': mood, visitors, sound and swapped picks survive two returns and reload without writes on navigation',async()=>{
    const saved=storage(),env=await planner(lang,saved);
    for(const [index,value] of [[0,'play'],[1,'two'],[2,'on']]) {const control=fields(env)[index];control.value=value;control.dispatch('change');}
    for(const chapter of chapters(env))walk(chapter).find(node=>node.tagName==='button').dispatch('click');
    const before=saved.getItem(draftKey),targets=activityLinks(env).map(node=>node.href);
    const value=JSON.parse(before).value;
    assert.equal(value.mood,'play');assert.equal(value.party,'two');assert.equal(value.sound,'on');
    assert.ok(value.old&&value.new);
    assert.deepEqual(Object.keys(value).sort(),['mood','new','old','party','sound']);
    for(const target of targets) {
      assert.equal(new URL(target).searchParams.get('nightFestival'),'1');
      const returned=await planner(lang,saved);
      assert.deepEqual(fields(returned).map(node=>node.value),['play','two','on']);
      assert.deepEqual(activityLinks(returned).map(node=>node.href),targets);
      assert.equal(saved.getItem(draftKey),before,'return/reload never marks completion or resets preferences');
    }
  });
}

for(const lang of ['ar','en']) for(const tag of ['1',null,'0','true']) {
  test(lang+': after-show same-activity language and footer, tag='+tag,()=>{
    const env=environment(base+'after-show/content.html?activity=titles&lang='+lang+(tag===null?'':'&nightFestival='+tag));
    Object.assign(env.scope,{catalog,rooms,workshops,activityStore});
    vm.runInContext(withoutImports(source('raven/after-show/app.js')).replace(/\ndraw\(\);\s*$/,'')+'\nglobalThis.appAPI={routeUrl,updateShell,showIssue,setRoute(id,language){route=id;lang=language;}};',env.context);
    const api=env.scope.appAPI;api.setRoute('titles',lang);api.updateShell();
    const back=env.ids.get('as-back'),home=env.ids.get('as-home'),target=new URL(back.href);
    assert.ok(target.pathname.endsWith(tag==='1'?'/late-night/festival-chair.html':'/raven/'));
    assert.equal(target.searchParams.get('lang'),lang);
    assert.equal(target.searchParams.has('nightFestival'),false);
    assert.equal(new URL(home.href).pathname,'/abdulrhman/raven/');
    assert.equal(new URL(home.href).searchParams.has('nightFestival'),false);
    assert.equal(api.routeUrl('titles',lang==='en'?'ar':'en').searchParams.get('nightFestival'),tag==='1'?'1':null);
    assert.equal(api.routeUrl('parallax').searchParams.has('nightFestival'),false);
    assert.equal(api.routeUrl('hub').searchParams.has('nightFestival'),false);
    assert.match(back.textContent,tag==='1'?(lang==='en'?/Return to the evening programme/:/العودة إلى برنامج الأمسية/):(lang==='en'?/Return to RAVEN/:/العودة إلى RAVEN/));
    api.showIssue('unavailable','titles');
    assert.match(env.ids.get('as-status').textContent,lang==='en'?/Saving could not be confirmed/:/تعذّر تأكيد الحفظ/);
    assert.ok(new URL(back.href).pathname.endsWith(tag==='1'?'/festival-chair.html':'/raven/'),'return remains available even without a save');
  });
  test(lang+': late-night language preserves tag and reuses footer, tag='+tag,()=>{
    const env=environment(base+'late-night/dome-sky.html?lang='+lang+(tag===null?'':'&nightFestival='+tag));
    installShell(env);
    env.scope.mount({id:'dome-sky',title:['قبة','Dome'],render:()=>{}});
    assert.equal(footer(env).children.length,2,'all-experiences plus the existing contextual back link, no duplicate');
    const check=language=>{
      const [all,back]=footer(env).children,target=new URL(back.href);
      assert.ok(target.pathname.endsWith(tag==='1'?'/festival-chair.html':'/raven/'));
      assert.equal(target.searchParams.get('lang'),language);
      assert.equal(target.searchParams.has('nightFestival'),false);
      assert.equal(new URL(all.href).searchParams.has('nightFestival'),false);
      assert.match(back.textContent,tag==='1'?(language==='en'?/Return to the evening programme/:/العودة إلى برنامج الأمسية/):(language==='en'?/Return to RAVEN/:/العودة إلى RAVEN/));
    };
    check(lang);languageButton(env).dispatch('click');check(lang==='en'?'ar':'en');
    assert.equal(env.url.searchParams.get('nightFestival'),tag);
  });
}

for(const lang of ['ar','en']) for(const mode of ['read','write','ignore']) {
  test(lang+': failed '+mode+' storage is honest and cannot create a programme completion',async()=>{
    const saved=storage(mode),env=await planner(lang,saved);
    const control=fields(env)[0];control.value='play';control.dispatch('change');
    const notice=walk(env.body).find(node=>node.className==='night-notice');
    assert.equal(notice.hidden,false);
    assert.match(notice.textContent,lang==='en'?/could not be read|could not be confirmed/:/تعذّرت قراءة|لم يتأكد الحفظ/);
    assert.doesNotMatch(notice.textContent,/Saved on this device|حُفظت القطعة/);
    assert.equal(saved[draftKey],undefined);
    assert.equal(activityLinks(env).length,2,'navigation remains available');
    assert.equal(Object.keys(saved).some(key=>/completion|run|event\./.test(key)),false);
    const reloaded=await planner(lang,saved);
    assert.equal(fields(reloaded)[0].value,'quiet','failed persistence must not masquerade as a restored selection');
    assert.doesNotMatch(reloaded.app.textContent,/Part 1 complete|اكتملت الفقرة الأولى/);
  });
}

for(const lang of ['ar','en']) {
  test(lang+': station explains first attempt before its unchanged ten-second recording and reports an earned crossing',()=>{
    const env=environment(base+'late-night/station-shadow.html?lang='+lang);
    let config,time=0,frame;
    Object.assign(env.scope,stationRules,{mount:value=>{config=value;},
      makeStationScene:()=>({draw(){},load(){},failed:()=>false}),
      performance:{now:()=>time},requestAnimationFrame:fn=>{frame=fn;return 1;},cancelAnimationFrame:()=>{frame=null;}});
    vm.runInContext(plainModule(source('raven/late-night/games/tools.js')),env.context);
    vm.runInContext(withoutImports(source('raven/late-night/games/station.js')),env.context);
    const root=element('div'),events=[];
    const cleanup=config.render({root,t:(ar,en)=>lang==='en'?en:ar,recordEvent:event=>events.push(event),savePiece:()=>null});
    assert.match(config.intro[lang==='en'?1:0],lang==='en'?/about two minutes.*instructions and a first attempt; retry at your own pace/:/نحو دقيقتين.*التعليمات والمحاولة الأولى.*على مهلك/);
    assert.match(root.textContent,lang==='en'?/Before you start: use the on-screen or keyboard arrows.*up once, then right twice.*middle lane/:/قبل البدء.*أسهم الشاشة أو لوحة المفاتيح.*أعلى مرة ثم يمين مرتين.*الصف الأوسط/);
    const find=key=>walk(root).find(node=>node.dataset.game===key);
    assert.equal(find('station-view').dataset.phase,'idle');assert.equal(frame,undefined);assert.equal(events.length,0);
    find('record').dispatch('click');
    for(const [ms,key] of [[100,'up'],[200,'right'],[300,'right']]){time=ms;find(key).dispatch('click');}
    assert.equal(find('station-view').dataset.phase,'record');
    time=10000;frame();assert.equal(find('station-view').dataset.phase,'ready');
    find('cross').dispatch('click');
    for(let i=0;i<6;i++){time=10400+i*100;find('right').dispatch('click');}
    assert.equal(find('station-view').dataset.phase,'won');assert.equal(events.length,1);
    assert.match(root.textContent,lang==='en'?/The mailbag crossed in/:/وصلت الحقيبة عبر الباب/);
    find('keep').dispatch('click');assert.equal(find('keep').disabled,false,'a failed keep never claims a save');
    assert.doesNotMatch(find('keep').textContent,/Saved to your notebook|حُفظت القطعة/);
    cleanup();
  });
}

test('home retains the original two labels and station/festival targets without festival context',()=>{
  const home=source('raven/content.html');
  assert.match(home,/data-rvn-visual="twoMinutes"[^>]*href="\.\/late-night\/station-shadow\.html"/);
  assert.match(home,/data-rvn-visual="fullEvening"[^>]*href="\.\/late-night\/festival-chair\.html"/);
  assert.match(home,/عندي دقيقتين/);assert.match(home,/أبي أمسية كاملة/);
  assert.doesNotMatch(home,/nightFestival/);
});
