import {director} from './director.js';
import {games, groups} from './catalog.js';
import {key, readWins, filterGames, createCards} from './gallery.js?v=midnight-1';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let host;
if (params.get('embed') === '1' && parent !== window) {
  try {
    if (parent.location.origin === location.origin) host = parent.RavenGames;
  } catch { /* A third-party embed has no access to the gallery. */ }
}
if (host) {
  document.documentElement.classList.add('embedded');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented) host.close();
  });
}
const wins = host?.wins ?? readWins();
const card = createCards('#');
const progress = () => $('progress').textContent = wins.size + ' / 100';
const number = n => String(n).padStart(2,'0');
const filter = $('filter'), query = $('query'), shelf = $('shelf');
groups.forEach((name,i) => filter.add(new Option(name,String(i))));

if (params.get('lang')==='en') $('home').href='../?lang=en';
let matches = games;
function list() {
  const choice = filter.value;
  matches = filterGames(query.value, choice, wins);
  $('heading').textContent = query.value.trim() ? 'نتائج البحث' : choice==='all' ? 'الألعاب المئة' : filter.selectedOptions[0].text;
  shelf.replaceChildren(...matches.map(game => card(game, wins)));
  $('shuffle').disabled = !matches.length;
  if (!matches.length) shelf.textContent='ما فيه نتائج. جرّب اسمًا أو تصنيفًا ثانيًا.';
}
function focusList(){
  $('heading').scrollIntoView({block:'start'});
  (shelf.firstElementChild || filter).focus({preventScroll:true});
}
query.oninput=list;
filter.onchange=()=>{query.value='';list();};
$('shuffle').onclick=()=>{
  const id=matches[Math.floor(Math.random()*matches.length)].id;
  if(host)return host.navigate(id);
  if(!window.ravenNavigate?.(new URL('#'+id,location.href).href))location.hash=id;
};

// In the persistent player the parent owns browser history, even for game hashes.
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return;
  if(host){
    // This includes the entry links to earlier games in the final challenge.
    const id=Number(link.hash.slice(1));
    if(link.hash==='#library'){
      event.preventDefault();
      host.close();
    }else if(Number.isInteger(id) && games[id-1]){
      event.preventDefault();
      host.navigate(id);
    }
    return;
  }
  if(window.ravenNavigate?.(link.href))event.preventDefault();
});
function title(text){
  document.title=text+' | RAVEN 100';
  if(window.RavenPage)document.dispatchEvent(new Event('raven:language'));
}

let audio, enabled=true,companion;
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
  else {for(const stop of voices)stop();companion?.mute();}
  syncSound();
};

let close = ()=>{}, generation=0, lastId;
async function render(){
  const version=++generation;
  close();
  companion?.destroy();companion=null;
  progress();
  const id = Number(location.hash.slice(1));
  const game = Number.isInteger(id) && games[id-1];
  if (host && !game) return host.close();
  $('library').hidden=!!game;
  $('player').hidden=!game;
  if (!game) {
    title('صالة الألعاب');
    list();
    if(lastId) {
      const link=shelf.querySelector('a[href="#'+lastId+'"]');
      // The shell scrolls to the #library fragment after routing. Restore the
      // selected game on the next frame so a long grid opens at that card.
      requestAnimationFrame(()=>{
        if(version!==generation)return;
        if(link?.isConnected){
          link.scrollIntoView({block:'center'});
          link.focus({preventScroll:true});
        } else focusList();
      });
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
  companion=director(game,$('round-story'),$('surface'),controls,()=>enabled);
  $('status').textContent='';
  controls.replaceChildren();
  $('win').hidden=true;
  window.RavenCheckpoint?.({id:'game-'+id, slot:$('player'), state:'playing'});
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
    moment(text,effect,urgent){
      if(!ended)companion.moment(text,effect,urgent);
    },
    say(text,cue){
      if(!ended){
        $('status').textContent=text;
        companion.current(text,cue);
      }
    },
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
      let credit=0;
      const handle=setInterval(()=>{
        if(ended)return;
        credit+=companion.rate();
        if(credit>=1){credit-=1;fn();}
      },ms);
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
        fn(now, Math.max(0,Math.min(.06,(now-prev)/1000))*companion.rate());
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
      companion.finish($('win'));
      wins.set(id,Number.isFinite(score)?score:1);
      try {localStorage.setItem(key,JSON.stringify([...wins]));}
      catch {$('storage').textContent='التخزين غير متاح. تقدمك محفوظ حتى تغلق هذه الصفحة.';}
      progress();
      if(host)parent.document.dispatchEvent(new CustomEvent('raven:game-win',{detail:{id,score:wins.get(id)}}));
      $('status').textContent='';
      $('win').querySelector('p').textContent=message;
      $('next').href='#'+(id%100+1);
      $('win').hidden=false;
      let notes=$('arcade-notes');
      if (!notes) {
        notes=document.createElement('details');
        notes.id='arcade-notes';
        notes.className='dc';
        $('win').append(notes);
      }
      notes.open=false;
      notes.innerHTML='<summary>دوّن فرضيتك عن هذه الجولة</summary><div></div>';
      const panel=notes.lastChild;
      notes.ontoggle=async()=>{
        if (!notes.open || panel.dataset.loaded) return;
        panel.dataset.loaded='1';
        const {mountNotes}=await import('../dispatch/cases/archive.js');
        mountNotes(panel,'arcade-'+id,game.title);
      };
      window.RavenCheckpoint?.({id:'game-'+id, slot:$('win'), state:'finished',
        award:'game-'+id, title:game.title});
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
