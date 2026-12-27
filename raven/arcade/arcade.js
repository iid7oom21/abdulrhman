import {games, groups} from './catalog.js';

const $ = id => document.getElementById(id);
const covers = ['memory-lift','dome-sky','echo-two','director-square','city-radio','floor-13','museum-base','seven-windows','reel-run','fabric-wind'];
const key = 'raven.arcade.v1';
const wins = new Map();
try {
  for (const [id,score] of JSON.parse(localStorage.getItem(key) || '[]')) {
    if (Number.isInteger(id) && games[id-1] && Number.isFinite(score)) wins.set(id,score);
  }
} catch { /* Private browsing can disable storage. */ }
const progress = () => $('progress').textContent = wins.size + ' / 100';
const number = n => String(n).padStart(2,'0');
const clean = s => s.replace(/[أإآ]/g,'ا').replace(/[ً-ْ]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase().trim();
const filter = $('filter'), query = $('query'), shelf = $('shelf');
groups.forEach((name,i) => filter.add(new Option(name,String(i))));
if (new URLSearchParams(location.search).get('lang')==='en') $('home').href='../?lang=en';
let matches = games;
function list() {
  const term = clean(query.value), choice = filter.value;
  matches = games.filter(({id,title,group}) => {
    if (choice === 'done' && !wins.has(id) || choice === 'new' && wins.has(id)) return false;
    if (choice !== '' && Number.isInteger(+choice) && group !== +choice) return false;
    return !term || clean(title).includes(term) || +term === id;
  });
  const collections = !term && !choice;
  $('heading').textContent = collections ? 'العوالم' : term ? 'نتائج البحث' : filter.selectedOptions[0].text;
  shelf.classList.toggle('collections',collections);
  shelf.replaceChildren();
  if (collections) groups.forEach((name,index) => {
    const item = document.createElement('button');
    item.className = 'collection';
    const count = games.filter(game=>game.group===index && wins.has(game.id)).length;
    item.innerHTML = `<img src="../late-night/assets/photo/${covers[index]}.webp" alt="">
      <b dir="ltr">${number(index+1)}</b><span><strong>${name}</strong><small>${count ? 'أنجزت '+count+' من 10' : '١٠ ألعاب'}</small></span>`;
    item.onclick=()=>{filter.value=index; list(); focusList();};
    shelf.append(item);
  });
  else for (const {id,title,group} of matches) {
    const item=document.createElement('a');
    item.className = 'game'+(wins.has(id)?' done':'');
    item.href='#'+id;
    item.innerHTML=`<b dir="ltr">${number(id)}</b><span><strong>${title}</strong><small>${groups[group]}${wins.has(id)?' · مكتملة':''}</small></span>`;
    shelf.append(item);
  }
  if (!matches.length) shelf.textContent='ما فيه نتائج. جرّب اسمًا أو تصنيفًا ثانيًا.';
}
function focusList(){
  $('heading').scrollIntoView({block:'start'});
  (shelf.firstElementChild || filter).focus({preventScroll:true});
}
query.oninput=list;
filter.onchange=()=>{query.value='';list();};
$('shuffle').onclick=()=>{
  const pool=matches.length?matches:games;
  const id=pool[Math.floor(Math.random()*pool.length)].id;
  if(!window.ravenNavigate?.(new URL('#'+id,location.href).href))location.hash=id;
};

// In the persistent player the parent owns browser history, even for game hashes.
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
  if(window.ravenNavigate?.(link.href))event.preventDefault();
});
function title(text){
  document.title=text+' | RAVEN 100';
  if(window.RavenPage)document.dispatchEvent(new Event('raven:language'));
}

let audio, enabled=true;
const voices=new Set(), media=new Set();
function syncSound(){
  for(const track of media)track.muted=!enabled;
  window.RavenArchiveAudio?.hold('arcade',enabled && voices.size>0);
}
function unlock(){
  if (!enabled || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state==='suspended') audio.resume().catch(()=>{});
}
for (const event of ['pointerdown','keydown']) document.addEventListener(event,unlock,{capture:true});
$('sound').onclick=()=>{
  enabled=!enabled;
  $('sound').setAttribute('aria-pressed', String(enabled));
  $('sound').textContent=enabled?'صوت اللعبة':'الصوت مغلق';
  if (enabled) unlock();
  else for(const stop of voices)stop();
  syncSound();
};

let close = ()=>{}, generation=0, lastId;
async function render(){
  const version=++generation;
  close();
  progress();
  const id = Number(location.hash.slice(1));
  const game = Number.isInteger(id) && games[id-1];
  $('library').hidden=!!game;
  $('player').hidden=!game;
  if (!game) {
    title('صالة الألعاب');
    list();
    if(lastId) {
      const link=shelf.querySelector('a[href="#'+lastId+'"]');
      if(link){link.scrollIntoView({block:'center'}); link.focus({preventScroll:true});}
      else focusList();
    }
    return;
  }
  lastId=id;
  title(game.title);
  const stage=document.createElement('div'), controls=$('controls');
  stage.id='stage';
  $('surface').replaceChildren(stage);
  $('serial').textContent=number(id)+' / 100';
  $('gameTitle').textContent=game.title;
  $('description').textContent=game.description;
  $('status').textContent='';
  controls.replaceChildren();
  $('win').hidden=true;
  scrollTo(0,0);
  $('gameTitle').focus({preventScroll:true});

  const cleanup=new Set();
  let ended=false;
  close=()=>{
    ended=true;
    for(const stop of cleanup) stop();
    cleanup.clear();
    stage.inert=true;
    controls.replaceChildren();
  };
  const g={
    id, stage, controls, wins:new Map(wins),
    say(text){if(!ended) $('status').textContent=text;},
    actions(...buttons){
      if(ended)return;
      controls.replaceChildren(...buttons.map(([label,fn,disabled])=>{
        const button=document.createElement('button');
        button.textContent=label;
        button.disabled=!!disabled;
        button.onclick=fn;
        return button;
      }));
    },
    cleanup(fn){cleanup.add(fn);},
    on(target,event,fn,opts){
      target.addEventListener(event,fn,opts);
      cleanup.add(()=>target.removeEventListener(event,fn,opts));
    },
    every(fn,ms){
      const handle=setInterval(fn,ms);
      cleanup.add(()=>clearInterval(handle));
      return handle;
    },
    after(fn,ms){
      const handle=setTimeout(()=>{cleanup.delete(cancel);if(!ended)fn();},ms);
      const cancel=()=>clearTimeout(handle);
      cleanup.add(cancel);
      return handle;
    },
    frame(fn){
      let prev=performance.now(), frame;
      function loop(now){
        if(ended)return;
        fn(now, Math.max(0,Math.min(.06,(now-prev)/1000)));
        prev=now;
        if(!ended) frame=requestAnimationFrame(loop);
      }
      frame=requestAnimationFrame(loop);
      cleanup.add(()=>cancelAnimationFrame(frame));
    },
    canvas(w=800,h=440){
      const canvas=document.createElement('canvas');
      canvas.width=w;canvas.height=h;
      stage.replaceChildren(canvas);
      return canvas;
    },
    media(track){
      stage.append(track);
      media.add(track);
      track.muted=!enabled;
      cleanup.add(()=>{track.pause();media.delete(track);});
      return track;
    },
    tone(hz,duration=.18,type='sine'){
      if(!enabled || !audio || ended || !Number.isFinite(hz) || hz<=0)return;
      const osc=audio.createOscillator(), volume=audio.createGain(), t=audio.currentTime;
      osc.frequency.value=hz;
      osc.type=type;
      volume.gain.setValueAtTime(.0001,t);
      volume.gain.exponentialRampToValueAtTime(.09,t+.01);
      volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(volume).connect(audio.destination);
      const release=()=>{voices.delete(stop);cleanup.delete(stop);syncSound();};
      const stop=()=>{osc.stop();release();};
      cleanup.add(stop);
      voices.add(stop);
      syncSound();
      osc.onended=release;
      osc.start();osc.stop(t+duration+.02);
    },
    win(message,score=1){
      if(ended||version!==generation)return;
      close();
      wins.set(id,Number.isFinite(score)?score:1);
      try {localStorage.setItem(key,JSON.stringify([...wins]));}
      catch {$('storage').textContent='التخزين غير متاح. تقدمك محفوظ حتى تغلق هذه الصفحة.';}
      progress();
      $('status').textContent='';
      $('win').querySelector('p').textContent=message;
      $('next').href='#'+(id%100+1);
      $('win').hidden=false;
      $('win').focus({preventScroll:true});
      $('win').scrollIntoView({block:'nearest'});
    }
  };
  try {
    const moduleName=['spaces','spaces','spaces','studio','studio','night','studio','night','quick','worlds'][game.group];
    const {default:play}=await import('./'+moduleName+'.js');
    if(version===generation)play(g);
  } catch(error) {
    if(version===generation)g.say('تعذّر تحميل اللعبة. اضغط إعادة للمحاولة.');
    console.error(error);
  }
}
$('reset').onclick=render;
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',event=>{if(!event.persisted)close();});
render();
