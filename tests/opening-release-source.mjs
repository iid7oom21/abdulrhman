// Browser-free source integration. A minimal DOM tests behavior, not layout/a11y rendering.
// Run: node --test tests/opening-release-source.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = file => fs.readFileSync(new URL(file, root), 'utf8');
const html = read('raven/deleted-name/content.html');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match => match[1]);
const game = scripts.find(source => source.includes('let sceneRun = 0;'));
const localeSource = scripts.find(source => source.includes('const T = {'));
const staticCopy = vm.runInNewContext(localeSource.slice(localeSource.indexOf('const T = {'), localeSource.indexOf('const root = document.documentElement;')) + '\nT;');
const entry = read('raven/deleted-name/case-entry.js');
const notebook = read('raven/deleted-name/reading-tools.js');
const clone = value => JSON.parse(JSON.stringify(value));
const dataKey = name => name.replace(/-([a-z])/g, (_, char) => char.toUpperCase());

class Node {
  constructor(tag, owner) {
    this.tagName = tag.toUpperCase(); this.ownerDocument = owner; this.children = [];
    this.parentElement = null; this.dataset = {}; this.attributes = {}; this.events = new Map();
    this.style = {setProperty() {}}; this.hidden = false; this.open = false; this._text = '';
  }
  get textContent() { return this._text + this.children.map(node => node.textContent).join(''); }
  set textContent(value) { this.replaceChildren(); this._text = String(value); }
  get isConnected() { return this === this.ownerDocument.documentElement || Boolean(this.parentElement?.isConnected); }
  get lastElementChild() { return this.children.at(-1); }
  remove() {
    if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(node => node !== this);
    this.parentElement = null;
  }
  append(...nodes) { for (const node of nodes) { node.remove(); node.parentElement = this; this.children.push(node); } }
  prepend(...nodes) { for (const node of [...nodes].reverse()) { node.remove(); node.parentElement = this; this.children.unshift(node); } }
  before(node) { const parent = this.parentElement; node.remove(); node.parentElement = parent; parent.children.splice(parent.children.indexOf(this), 0, node); }
  replaceChildren(...nodes) { for (const node of this.children) node.parentElement = null; this.children = []; this._text = ''; this.append(...nodes); }
  setAttribute(key, value) {
    this.attributes[key] = String(value);
    if (key === 'id') this.id = String(value);
    if (key.startsWith('data-')) this.dataset[dataKey(key.slice(5))] = String(value);
  }
  getAttribute(key) { return this.attributes[key] ?? null; }
  hasAttribute(key) { return this.getAttribute(key) !== null; }
  addEventListener(type, listener) { if (!this.events.has(type)) this.events.set(type, []); this.events.get(type).push(listener); }
  dispatchEvent(event) { event.target ||= this; for (const listener of this.events.get(event.type) || []) listener(event); }
  click() { this.dispatchEvent({type:'click',preventDefault() {}}); }
  focus() { this.ownerDocument.activeElement = this; }
  contains(node) { return node === this || this.children.some(child => child.contains(node)); }
  getBoundingClientRect() { return {top:24,bottom:64}; }
  scrollIntoView() {}
  querySelectorAll(selector) { return select(this, selector); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
}
const walk = node => node.children.flatMap(child => [child, ...walk(child)]);
function matches(node, selector) {
  const tag = selector.match(/^[a-z][\w-]*/i)?.[0];
  if (tag && node.tagName !== tag.toUpperCase()) return false;
  const id = selector.match(/#([\w-]+)/)?.[1]; if (id && node.id !== id) return false;
  for (const [, cls] of selector.matchAll(/\.([\w-]+)/g)) if (!(node.className || '').split(/\s+/).includes(cls)) return false;
  for (const [, key, value] of selector.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)) {
    const actual = key.startsWith('data-') ? node.dataset[dataKey(key.slice(5))] : key === 'id' ? node.id : node.attributes[key];
    if (actual === undefined || (value !== undefined && actual !== value)) return false;
  }
  return true;
}
function select(node, selector) {
  const result = [];
  for (const branch of selector.split(',')) {
    const parts = branch.trim().split(/\s+(?![^\[]*\])/);
    let current = [node], direct = false;
    for (const part of parts) {
      if (part === '>') { direct = true; continue; }
      current = [...new Set(current.flatMap(item => (direct ? item.children : walk(item)).filter(child => matches(child, part))))];
      direct = false;
    }
    result.push(...current);
  }
  return [...new Set(result)];
}
function harness(language = 'ar', scope = 'opening', query = '') {
  const document = {activeElement:null};
  document.documentElement = new Node('html', document); document.documentElement.lang = language;
  document.body = new Node('body', document); document.documentElement.append(document.body);
  document.getElementById = id => [document.documentElement, ...walk(document.documentElement)].find(node => node.id === id) || null;
  document.querySelectorAll = selector => select(document.documentElement, selector);
  document.querySelector = selector => document.querySelectorAll(selector)[0] || null;
  document.createElement = tag => new Node(tag, document);
  const events = new Node('events', document);
  document.addEventListener = events.addEventListener.bind(events); document.dispatchEvent = events.dispatchEvent.bind(events);
  document.activeElement = document.body;
  const add = (tag, id, parent = document.body) => {const node = document.createElement(tag); node.id = id; parent.append(node); return node;};
  const keyed = new Map();
  for (const [, tag, key, text] of html.matchAll(/<([a-z][\w-]*)[^>]*data-k="([^"]+)"[^>]*>([^<]*)<\/\1>/g)) {
    if (keyed.has(key)) continue;
    const node = add(tag); node.dataset.k = key; node.textContent = staticCopy[language][key] ?? text; keyed.set(key,node);
  }
  const hook = add('section','hook'); if (scope !== null) hook.dataset.releaseScope = scope;
  for (const [tag,id] of [['ol','hook-log'],['h3','hook-step-heading'],['p','hook-state-status'],['div','hook-review-panel'],['div','hook-actions'],['section','hook-ending'],['p','hook-announcement']]) add(tag,id,hook);
  const calls = {fetch:[],storage:[],scroll:[]};
  const storage = new Map([['raven.case.opening.v1','EARLIER_HANDOFF_DO_NOT_READ']]);
  const context = vm.createContext({
    document, console, URL, URLSearchParams, AbortController, setTimeout, clearTimeout,
    location:{href:'https://example.test/raven/deleted-name/content.html' + query, origin:'https://example.test'},
    CustomEvent:class {constructor(type,options = {}) {this.type = type;this.detail = options.detail;}},
    Option:class extends Node {constructor(text,value) {super('option',document);this.textContent = text;this.value = value;}},
    fetch:async (...args) => { calls.fetch.push(args); return {ok:true,headers:{get:() => 'application/json'},json:async () => ({enabled:true})}; },
    sessionStorage:new Proxy({}, {get(_,method) {return (...args) => {calls.storage.push([method,...args]); if (method === 'getItem') return storage.get(args[0]); if (method === 'setItem') storage.set(args[0],args[1]);};}}),
  });
  context.window = {innerHeight:844,scrollBy:options => calls.scroll.push(options),addEventListener() {}};
  const run = source => vm.runInContext(source, context);
  run(game); run(notebook); run(entry);
  const get = id => document.getElementById(id);
  const action = id => document.querySelector('[data-hook-action="' + id + '"]');
  function finish(choice, recipient) {
    for (const id of ['open','enter','continue']) action(id).click();
    const details = get('reading-details'); details.open = true;
    const source = get('reading-source'); source.value = 'document-conclusion'; source.dispatchEvent({type:'change'});
    const input = get('reading-note'); input.value = 'PRIVATE_NOTE_STAYS_LOCAL'; input.dispatchEvent({type:'input'}); get('reading-add').click();
    action(choice).click();
    if (['precise','lie'].includes(choice)) { action('recipient-' + recipient).click(); action('confirm').click(); }
    action('record').click();
  }
  function languageTo(next) {
    document.documentElement.lang = next;
    for (const [key,node] of keyed) if (staticCopy[next][key]) node.textContent = staticCopy[next][key];
    document.dispatchEvent({type:'raven:language'});
  }
  return {document,hook,get,action,calls,finish,languageTo,run,context,storage};
}

for (const language of ['ar','en']) for (const choice of ['precise','wait','refuse','lie']) {
  for (const recipient of (['precise','lie'].includes(choice) ? ['jonas','both','draft'] : [null])) {
    test(`actual standalone renderer: ${language} / ${choice} / ${recipient || 'no draft'}`, () => {
      const h = harness(language,'opening','?scope=connected&release-scope=connected'); h.finish(choice,recipient);
      assert.equal(h.hook.dataset.phase,'done');
      const outcome = h.get('hook-outcome'); assert.ok(outcome); assert.equal(outcome.hidden,false);
      let parent = outcome; while (parent) {assert.notEqual(parent.tagName,'DETAILS');parent = parent.parentElement;}
      assert.equal(h.get('hook-summary').open,false); assert.equal(h.document.querySelectorAll('[data-layer]').length,4);
      const discovery = outcome.querySelector('[data-outcome="discovery"]').textContent;
      assert.ok(discovery.includes(h.document.querySelector('[data-k="m2"]').textContent));
      assert.match(discovery,language === 'en' ? /adds a conclusion.*signature space is blank.*Review Reports Intake Log.*not the entry/s : /أضافت المسودة استنتاجًا.*توقيعك فارغ.*سجل استقبال بلاغات المراجعة.*لا إلى القيد/s);
      const decision = outcome.querySelector('[data-outcome="decision"]').textContent;
      const expected = language === 'en' ? {precise:'Precise:',wait:'Wait:',refuse:'Refuse for now:',lie:'Lie outright:'} : {precise:'توضيح دقيق:',wait:'تأجيل:',refuse:'رفض التسجيل الآن:',lie:'كذب صريح:'};
      assert.ok(decision.includes(expected[choice]));
      if (recipient === 'jonas') {assert.match(decision,/Jonas only|يوناس فقط/);assert.doesNotMatch(decision,/Claire|كلير/);}
      if (recipient === 'both') assert.match(decision,/Jonas and Claire|يوناس وكلير/);
      if (recipient === 'draft') assert.match(decision,/reaches no one|ما توصل أحد/);
      if (!recipient) {assert.match(decision,/did not write a draft|لم تكتب مسودة/);assert.doesNotMatch(decision,/Recipient|المستلم/);}
      assert.match(outcome.textContent,language === 'en' ? /not solved.*does not offer a connected chapter/s : /لم تُحل.*لا يقدّم فصلًا متصلًا/s);
      assert.doesNotMatch(outcome.textContent,/PRIVATE_NOTE_STAYS_LOCAL|Elena|إيلينا|guilty|culprit|مذنب|الفاعل|chapter 1 is available|الفصل 1 متاح/i);
      const layers = JSON.parse(h.hook.dataset.layers);
      const earned = recipient ? ({jonas:['jonas'],both:['jonas','claire'],draft:[]})[recipient] : [];
      for (const id of ['jonas','claire','elena']) assert.deepEqual(layers.recipientKnowledge[id],earned.includes(id) ? ['opening-draft'] : []);
      if (!recipient) {assert.equal(layers.draftWritten,null);assert.equal(layers.sceneShared,null);}
      h.get('reading-details').open = false; h.get('hook-back-notebook').click();
      assert.equal(h.get('reading-details').open,true);assert.equal(h.document.activeElement.id,'reading-summary');assert.equal(h.calls.scroll.length,1);
      assert.equal(JSON.parse(h.get('reading-tools').dataset.notes).entries[0].text,'PRIVATE_NOTE_STAYS_LOCAL');
      const destination = new URL(h.get('hook-next-activity').href,h.context.location.href);
      assert.equal(destination.pathname,'/raven/after-show/');assert.equal(destination.searchParams.get('activity'),'edit');assert.equal(destination.searchParams.get('lang'),language);
      assert.ok(fs.existsSync(new URL('raven/after-show/index.html',root)));
      const before = h.hook.dataset.layers; h.languageTo(language === 'en' ? 'ar' : 'en');
      assert.equal(h.hook.dataset.layers,before);assert.equal(h.get('reading-details').open,true);
      assert.equal(new URL(h.get('hook-next-activity').href,h.context.location.href).searchParams.get('lang'),language === 'en' ? 'ar' : 'en');
      assert.deepEqual(h.calls.fetch,[]);assert.deepEqual(h.calls.storage,[]);assert.equal(h.get('case-continuation'),null);
      assert.equal(h.storage.get('raven.case.opening.v1'),'EARLIER_HANDOFF_DO_NOT_READ');
    });
  }
}

test('missing/unknown authored scopes fail closed; only explicit connected scope reads availability', async () => {
  for (const scope of [null,'','CONNECTED','other']) {
    const h = harness('en',scope,'?release-scope=connected'); h.finish('wait');
    assert.deepEqual(h.calls.fetch,[]);assert.deepEqual(h.calls.storage,[]);
  }
  const connected = harness('en','connected'); connected.finish('wait');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(connected.calls.fetch.length,1);assert.equal(connected.calls.fetch[0][0],'/api/case/config');
  assert.ok(connected.get('case-continue-link'));assert.deepEqual(connected.calls.storage,[]);
});

test('authored public entries and sharing descriptions consistently state the standalone scope', () => {
  const home = read('raven/content.html');
  assert.match(home, /id="dialogue-preview" data-release-scope="opening"/);
  assert.match(html,/id="hook" data-release-scope="opening"/);
  const homeMeta = JSON.parse(home.match(/<script id="raven-page-metadata" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  for (const [language,expected] of [['ar',/افتتاح.*القابل للعب/],['en',/standalone playable opening/]]) assert.match(homeMeta[language].description,expected);
  for (const language of ['ar','en']) {
    assert.match(staticCopy[language].description,language === 'ar' ? /افتتاح قابل للعب.*ليس فصلًا كاملًا/ : /playable opening.*not a full chapter/);
    assert.equal(staticCopy[language].title,language === 'ar' ? 'الاسم المحذوف' : 'The Deleted Name');
  }
  for (const file of ['raven/deleted-name/index.html','raven/deleted-name/content.html']) {
    const source = read(file);
    for (const selector of ['name="description"','property="og:description"','name="twitter:description"']) {
      const description = source.match(new RegExp('<meta ' + selector + ' content="([^"]+)"'))?.[1];
      assert.match(description,/افتتاح قابل للعب.*ليس فصلًا كاملًا/);
    }
  }
  assert.ok(home.includes('عندي دقيقتين'));assert.ok(home.includes('أبي أمسية كاملة'));
  assert.ok(home.includes('./late-night/station-shadow.html'));assert.ok(home.includes('./late-night/festival-chair.html'));
  assert.doesNotMatch(html + home,/الفصل\s*1\s*متاح|Chapter 1 is available/);
});

test('homepage standalone guard blocks only case resume, including pageshow, and leaves viewing controls active', async () => {
  const source = read('raven/assets/raven-home-resume.js');
  const gameHarness = harness('en'); const {document,context,calls} = gameHarness;
  const make = (tag,id) => {const node = document.createElement(tag);node.id = id;document.body.append(node);return node;};
  document.body.hasAttribute = () => false;
  document.currentScript = {src:'https://example.test/raven/assets/raven-home-resume.js'};
  const home = make('section','dialogue-preview');home.dataset.releaseScope = 'opening';
  const card = make('aside','rvnCaseResume');make('p','rvnCaseResumeStatus');make('a','rvnCaseResumeLink');
  const episode = make('a');episode.dataset.visualEpisode = '1';episode.closest = () => episode;
  context.localStorage = {getItem:key => key === 'raven17_watch_later_1' ? '1' : null};
  const events = new Map();let progressReads = 0;
  Object.assign(context.window,{
    addEventListener:(name,listener) => events.set(name,listener),ravenStartEpisode() {},ravenResumeEpisode() {},
    RavenEpisodeProgress:{read:() => {progressReads++;return {available:true,seconds:91,status:'confirmed'};}}
  });
  context.fetch = async (...args) => {calls.fetch.push(args);return {ok:true,json:async () => ({schemaVersion:1,caseId:'deleted-name',contentVersion:'fixture',resumable:true,persistence:'disk-file',saveStatus:'confirmed'})};};
  gameHarness.run(source);assert.equal(card.hidden,true);assert.deepEqual(calls.fetch,[]);assert.ok(progressReads > 0);
  assert.match(document.querySelector('[data-film-resume="1"]').textContent,/1:31/);
  events.get('pageshow')({persisted:true});assert.deepEqual(calls.fetch,[]);
  home.dataset.releaseScope = 'connected';events.get('pageshow')({persisted:true});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.fetch.length,1);assert.equal(calls.fetch[0][0],'/api/case/resume-summary');assert.equal(card.hidden,false);
  assert.match(document.getElementById('rvnCaseResumeLink').href,/play\/\?lang=en/);
});

test('actual homepage case helper labels the opening and preserves each entry language', () => {
  for (const language of ['ar','en']) {
    const h = harness(language); const {document} = h;
    const section = document.createElement('section');section.id = 'dialogue-preview';document.body.append(section);
    for (const key of ['title','eyebrow','enter']) {const node = document.createElement(key === 'enter' ? 'a' : 'p');node.dataset.dnK = key;section.append(node);}
    const hero = document.createElement('a');hero.dataset.dnLink = 'hero';document.body.append(hero);
    h.run(read('raven/assets/raven-deleted-name-home.js'));
    assert.match(section.querySelector('[data-dn-k="eyebrow"]').textContent,language === 'en' ? /Playable opening.*Standalone/ : /افتتاح قابل للعب.*مستقل/);
    assert.equal(section.querySelector('[data-dn-k="title"]').textContent,language === 'en' ? 'RAVEN — The Deleted Name' : 'RAVEN — الاسم المحذوف');
    for (const link of [hero,section.querySelector('[data-dn-k="enter"]')]) assert.equal(link.getAttribute('href'),language === 'en' ? './deleted-name/?lang=en' : './deleted-name/');
    assert.deepEqual(h.calls.fetch,[]);assert.deepEqual(h.calls.storage,[]);
  }
});

test('existing shell metadata synchronization carries both updated descriptions without changing story titles', () => {
  const shell = read('site-player.js');
  assert.match(shell,/meta\[name="description"\].*meta\[property\^="og:"\].*meta\[name\^="twitter:"\]/);
  assert.match(localeSource,/meta\[name="twitter:description"\]/);
  for (const language of ['ar','en']) assert.match(staticCopy[language].description,language === 'en' ? /does not offer a connected chapter/ : /لا يقدّم هذا الإصدار فصلًا متصلًا/);
});

test('entry gate and post-episode link label the playable opening in initial and translated copy', () => {
  const labels = ['الاسم المحذوف — افتتاح قابل للعب','The Deleted Name — Playable opening'];
  const gate = read('site-entry.js');
  assert.equal(gate.match(/<a id="archive-case">([^<]+)<\/a>/)?.[1],labels[0]);
  assert.ok(gate.includes("['archive-case','raven/deleted-name/','" + labels.join("','") + "']"));
  const gallery = read('raven/episodes/gallery.js');
  const copy = vm.runInNewContext(gallery.slice(gallery.indexOf('const copy = {'),gallery.indexOf('function translate()')) + '\ncopy;');
  assert.deepEqual(clone(copy.afterEpisode),labels);
  const content = read('raven/episodes/content.html');
  assert.equal(content.match(/<a\b[^>]*data-gallery-copy="afterEpisode"[^>]*href="\.\.\/deleted-name\/"[^>]*>([^<]+)<\/a>/)?.[1],labels[0]);
});

test('changed opening helpers, entry-copy modules and their shared loader have fresh callsite keys', () => {
  const version = 'opening-release-20261202';
  const check = (file,asset) => {
    const urls = [...read(file).matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)]
      .map(match => new URL(match[1],'https://example.test/'))
      .filter(url => url.pathname.endsWith('/' + asset));
    assert.equal(urls.length,1,file + ': ' + asset);
    assert.equal(urls[0].searchParams.get('v'),version,file + ': ' + asset);
  };
  check('raven/deleted-name/content.html','case-entry.js');
  for (const asset of ['raven-deleted-name-home.js','raven-visual-home.js','raven-home-resume.js']) check('raven/content.html',asset);
  check('raven/episodes/content.html','gallery.js');
  assert.ok(read('site-player.js').includes("import { createEntryGate } from './site-entry.js?v=" + version + "';"));
  for (const route of ['raven/','raven/deleted-name/','raven/deleted-name/play/','raven/episodes/','raven/after-show/','raven/investigation-lab/']) check(route + 'index.html','site-player.js');
});
