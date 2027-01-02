import { prologue } from './prologue.js?v=evelyn-1'
import { knocking } from './knock.js?v=evelyn-1'
import { observe,bag,chooseItem } from './watch.js?v=evelyn-1'
import { listen as listenForSteps } from './still.js?v=apartment-1'
import { inventory } from './apartment.js?v=evelyn-1'
import { people, circuits, routes, endings } from './calls.js?v=apartment-1'
import { key, legacyKey, initial, chapter, journal, times, scene, transition, validState, tapeTitle, otherSide, mementos } from './story.js?v=evelyn-1'
import { devices, start, use, solved, sounds, validDraft } from './devices.js?v=apartment-1'
import { renderDevice } from './equipment.js?v=apartment-1'
import { icon, tool, portrait, picture, action, zeros } from './view.js?v=evelyn-1'
import { audioRoom } from './sound.js?v=evelyn-1'
import { storm } from './rain.js?v=apartment-1'

const $=id=>document.getElementById(id)
const root=document.documentElement, screenBox=$('screen'), game=$('game'), hud=$('hud'), panel=$('panel')
const sound=audioRoom(), weather=storm($('weather'))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>prefs.calm||motion.matches||root.hasAttribute('data-quiet')
let en=new URLSearchParams(location.search).get('lang')==='en'
const t=(a,b)=>en?b:a, ix=()=>en?2:1
const routeHome=()=>'../../?lang='+t('ar','en')+'#ninth-line'
const selection=(id,text,cls)=>action(id,text+icon('next'),cls||'choice')
const own=(v,k)=>Object.hasOwn(v,k)
let s=null, marks={}, ends=[], permanent=true, tapeUnlocked=false
let tapeStep=-1, fromAlbum=false
const reviewing=()=>tapeStep>=0
const lineNumber=()=>reviewing()?tapeStep:s.step
const defaults={music:true,calm:false,guide:false,print:false,auto:false}
const prefs={...defaults}
let lastRecord=null
// Keep the existing document format. The new slot takes precedence as soon
// as this version has saved once, even if an older tab rewrites its slot.
function currentRecord(){
  return localStorage.getItem(key)??localStorage.getItem(legacyKey)
}
function restore(raw){
  lastRecord=raw
  s=null;marks={};ends=[];tapeUnlocked=false
  Object.assign(prefs,defaults)
  try{
    const loaded=JSON.parse(raw)
    if(loaded?.version!==1)return
    if(validState(loaded.run))s=loaded.run
    for(const prop of Object.keys(prefs))if(typeof loaded.options?.[prop]==='boolean')prefs[prop]=loaded.options[prop]
    for(let n=1;n<=9;n++)if(validState(loaded.bookmarks?.[n])&&loaded.bookmarks[n].ch===n)marks[n]=loaded.bookmarks[n]
    tapeUnlocked=loaded.tapeUnlocked===true||(s?.at==='ending'&&mementos(s)===8)
    ends=[0,1,2,3].filter(n=>Array.isArray(loaded.endings)&&loaded.endings.includes(n))
  }catch{}
}
try{restore(currentRecord())}catch{permanent=false}
function refresh(){
  let raw
  try{raw=currentRecord()}catch{return false}
  if(raw===lastRecord)return false
  restore(raw)
  pending=undefined;tapeStep=-1;fromAlbum=false;overview=false
  mainMenu()
  notice(t('تحدّث الحفظ في نافذة ثانية.','Save updated in another window.'))
  return true
}
function save(){
  try{
    // A hidden tab can wake up and try to save before its storage event.
    // Do not let that older snapshot overwrite the other tab's progress.
    if(currentRecord()!==lastRecord){
      queueMicrotask(refresh)
      return
    }
    const raw=JSON.stringify({version:1,run:s,bookmarks:marks,endings:ends,tapeUnlocked,options:prefs})
    localStorage.setItem(key,raw)
    lastRecord=raw
    permanent=true
  }catch{permanent=false}
}
const copy=value=>JSON.parse(JSON.stringify(value))
let opening=null
let playing=false, view=null, walk, detail, session=0, hint=0, toastID, lastBG='', page='', parentPanel='',pending, sequence=0, resumeWhenVisible=false
const finishBurst=()=>{sequence++}
function checkpoint(){
  marks[s.ch]=copy(s)
  window.RavenCheckpoint?.({game:'ninth-line',chapter:s.ch})
}
function jump(target) {
  const prev=s.ch
  transition(s,target)
  if(s.ch!==prev)checkpoint()
  if(s.at==='ending'){
    if(mementos(s)===8)tapeUnlocked=true
    if (!ends.includes(s.ending))ends.push(s.ending)
    window.RavenCheckpoint?.({game:'ninth-line',chapter:9,complete:true})
  }
  hint=0;save();render()
}
function fresh(restart=false){
  pending=undefined;tapeStep=-1;fromAlbum=false;overview=false
  s=initial()
  marks={};checkpoint();play(true)
  if(restart&&permanent)notice(t('لعبة جديدة · الفصل الأول','New game · Chapter one'))
}
function play(intro=false){
  opening=intro?'start':null
  playing=true
  closePanel()
  hint=0;save();render()
  if(!permanent) notice(t('الحفظ متاح إلى أن تقفل الصفحة.','Saves last until you close this page.'))
}
function mainMenu(){
  opening=null
  playing=false;closePanel();render()
}
function notice(label){
  const n=$("toast")
  clearTimeout(toastID)
  n.textContent=label
  n.classList.add('show')
  toastID=setTimeout(()=>n.classList.remove('show'),3000)
}
function soundState() {
  sound.set(playing||reviewing()?(view?.kind||'story'):'',prefs.music,reduced(),panel.open||resumeWhenVisible)
  weather.set(!reduced()&&!panel.open&&!document.hidden&&!['maze','watch','still','knock'].includes(view?.kind),game.dataset.art)
  detail?.mute?.(!prefs.music)
  detail?.pause?.(panel.open||document.hidden||resumeWhenVisible)
  walk?.pause(panel.open||document.hidden||resumeWhenVisible)
}
function background(name){
  const lamps=(name==='locked'||name==='overrun')&&s?.order.length?'<div class="bolt-lamps" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(s.order.length>i?'off':'')+'"></i>').join('')+'</div>':''
  return picture(name,lamps)
}
function changeArt(name){
  const art=name==='locked'?name+s.order.length:name
  if(lastBG===art) {game.dataset.art=name;return}
  lastBG=art
  $('set').innerHTML=name?background(name):''
  game.dataset.art=name
}
function updateLanguage(){
  root.lang=t('ar','en');root.dir=t('rtl','ltr')
  root.toggleAttribute('data-calm',prefs.calm)
  root.toggleAttribute('data-big',prefs.print)
  document.title=t('الخط التاسع','The Ninth Line')+' | RAVEN'
  $('eden').innerHTML='<img width="30" height="30" alt="" src="../../assets/home/eden.webp">'+t('اسأل إيدن','Ask Eden in Arabic')
}
function redrawHUD() {
  const volume=tool('sound',t(prefs.music?'كتم الصوت':'تشغيل الصوت',prefs.music?'Mute':'Enable audio'),prefs.music?'speaker':'silent','aria-pressed="'+prefs.music+'"')
  const full=document.fullscreenEnabled?tool('full',document.fullscreenElement?t('تصغير الشاشة','Exit full screen'):t('ملء الشاشة','Full screen'),document.fullscreenElement?'shrink':'expand'):''
  if(opening){
    hud.innerHTML='<div class="tools">'+tool('pause',t('إيقاف مؤقت','Pause'),'pause')+volume+'</div><div class="caption" dir="'+root.dir+'"><b>'+t('الشقة ١٧','Apartment 17')+'</b><i></i><bdi dir="ltr">03:09</bdi></div>'
    return
  }
  if(reviewing()){
    hud.innerHTML='<div class="tools">'+tool('exit-tape',t('الرجوع','Back'),'back')+volume+'</div><div class="caption" dir="'+root.dir+'"><b>'+t(...tapeTitle)+'</b></div>'
    return
  }
  if(!playing){
    hud.innerHTML='<a class="brand" href="'+routeHome()+'" aria-label="'+t('العودة إلى رايفن','Return to RAVEN')+'" dir="ltr">'+icon('bird')+' RAVEN</a><nav>'+
      action('language',t('EN','عربي'),'lang','aria-label="'+t('English','العربية')+'"')+volume+full+'</nav>'
    return
  }
  let name=view.name||chapter(s)
  if(view.kind==='maze') name=[t('ممرّ الأسلاك','Cable passage'),t('ممرّ الأسلاك','Cable passage')]
  hud.innerHTML='<div class="tools">'+tool('pause',t('إيقاف مؤقت','Pause'),'pause')+tool('journal',t('دفتر إيفلين','Evelyn’s journal'),'book')+
    (view.kind==='talk'?action('auto',icon('play')+t('تلقائي','Auto'),'tool auto-talk','aria-label="'+t('تتابع الحوار تلقائيًا','Play dialogue automatically')+'" aria-pressed="'+prefs.auto+'"'):'')+
    (['room','puzzle','maze','pair','choose','watch','item'].includes(view.kind)?tool('hint',t('تلميح','Hint'),'hint'):'')+'</div>'+
    '<div class="caption" dir="'+root.dir+'"><span>'+t('الفصل ','Chapter ')+'<bdi>'+s.ch+'</bdi></span><i></i><b>'+t(...name)+'</b></div>'
}
const newGameLabel=()=>t('لعبة جديدة','New game')
const newGameButton=()=>action('new',icon('restart')+newGameLabel(),'soft')
// Opening the door without a single knock is a clean start. A reload
// here must not offer to continue a run the player just replaced.
function untouched(){
  return !s||(s.at==='wake'&&s.ch===1&&!s.step&&s.knocks?.length===0&&!s.notes.length)
}
function titlePage(){
  const menu=(id,label,glyph,active=false)=>action(id,icon(glyph)+'<span>'+label+'</span>','menu-item '+(active?'chosen':''))
  const canResume=!untouched()&&s.at!=='ending'
  const menuLabel=canResume?t('تابع اللعب','Continue'):s?.at==='ending'?newGameLabel():t('ابدأ اللعبة','New game')
  return '<div class="menu"><div class="titles"><h1><img width="1040" height="520" src="art/logo.webp" alt="'+t('الخط التاسع','The Ninth Line')+'"></h1><div class="main-actions'+(canResume?' has-save':'')+'">'+
    menu('start',menuLabel,'call',true)+(canResume?menu('new',newGameLabel(),'restart'):'')+
    menu('chapters',t('الفصول','Chapters'),'book')+menu('settings',t('الإعدادات','Settings'),'settings')+
    '</div></div><div class="caution">'+(untouched()?'':action('hear-intro',icon('headphones')+t('اسمع مقدّمة إيفلين','Hear Evelyn’s introduction'),'intro-replay'))+
    '<span>'+icon('headphones')+'</span><small>'+t('رعب نفسي · أصوات مفاجئة ومطاردات','Psychological horror · sudden sounds and pursuit')+'</small></div></div>'
}
function dialogue(){
  const {lines,choices}=view
  const step=lineNumber()
  const [actor,ar,english]=lines[step]
  const branching=step===lines.length-1 && choices.length
  const label=reviewing()&&step===2?t('أدقّ مرّتين','Knock twice'):
    reviewing()&&step===lines.length-1?t('الرجوع','Back'):t('تابع','Next')
  const nextLabel=!reviewing()&&step===lines.length-1?({
    firstEye:t('أفتّش الشقّة','Search the flat'),firstBack:t('أفتّش الشقّة','Search the flat'),
    door:t('أنصت','Listen'),window:s.notes.includes('lock')?t('أروح للهاتف','Check the phone'):t('أشيّك على الباب','Check the door'),incoming:t('أدور على الأدوات','Look for tools'),
    drawer:t('آخذ الأدوات','Take the tools'),ledger:t('أرجع للبدّالة','Back to the board'),
    visitor:t('أفحص القفل','Check the lock'),last:t('أفكّ القرص','Unlock the dial'),
    myKnock:t('أمسك السماعة','Take the receiver'),itsKnock:t('أمسك السماعة','Take the receiver')
  })[s.at]:null
  const btn=action('advance',(nextLabel||label)+icon('next'),'primary advance')
  return '<div class="conversation '+(branching?'deciding':'')+'"><section class="talk" aria-live="polite">'+
    portrait(actor)+'<div class="speech"><h2>'+people[actor][ix()]+'</h2><p>'+t(ar,english)+'</p><div class="progress" aria-hidden="true"><i style="width:'+((step+1)/lines.length*100)+'%"></i></div></div>'+
    (branching?'<div class="choices">'+choices.map(([a,b],i)=>selection('option-'+i,t(a,b))).join('')+'</div>':btn)+'</section></div>'
}
function explore(){
  const lines=view.spots.map(p=>{
    const active=p.id===view.target
    const label=t(...p.name)
    const attrs='style="left:'+p.x+'%;top:'+p.y+'%" title="'+label+'" aria-label="'+label+'"'
    return action('spot-'+p.id,'<i></i><span>'+label+'</span>','spot '+(active?'active ':'')+(p.done?'seen ':'')+(!p.to?'closed ':'')+(p.x>77?'edge-r':p.x<20?'edge-l':''),attrs)
  }).join('')
  let haunt=''
  if(view.haunt==='glass')haunt='<img class="ghost" src="art/repeater.webp" alt="">'
  if(view.haunt==='knob')haunt='<div class="smoke"></div>'
  const style=view.spots.length>4?'many':'few'
  return '<div class="explore '+style+'"><div class="lens" dir="ltr"><div class="tableau">'+background(view.bg)+haunt+lines+'</div></div>'+
    '<div class="pan-tools"><time dir="ltr">'+times[s.ch]+'</time><span>'+t('اسحب للاستكشاف','Swipe to explore')+'</span>'+
    action('zoom','', 'zoom')+'</div>'+
    '<div class="objective"><p>'+t(...view.goal)+'</p></div>'+
    '<div class="pocket">'+view.spots.map(p=>action('spot-'+p.id,(p.done?icon('done'):'')+t(...p.name),p.id===view.target?'suggest':'')).join('')+'</div></div>'
}
// At phone widths the room can be examined at a larger scale. Moving the
// viewport never changes the position of an object relative to its picture.
let overview=false
function frameRoom(){
  const glass=screenBox.querySelector('.lens')
  if(!glass)return
  const area=glass.parentElement
  const control=area.querySelector('.zoom')
  area.classList.toggle('overview',overview)
  control.innerHTML=icon(overview?'expand':'shrink')+t(overview?'قرّب':'عرض كامل',overview?'Zoom in':'Full view')
  control.setAttribute('aria-pressed',String(overview))
  if(glass.clientWidth){
    const target=glass.querySelector('.active')
    glass.scrollLeft=target?target.offsetLeft-glass.clientWidth/2:0
  }
}
function bindRoom(){
  const glass=screenBox.querySelector('.lens')
  let start=null,dragged=false
  glass.addEventListener('pointerdown',e=>{
    dragged=false
    if(e.pointerType==='mouse'&&e.button===0&&glass.scrollWidth>glass.clientWidth)
      start={x:e.clientX,scroll:glass.scrollLeft}
  })
  glass.addEventListener('pointermove',e=>{
    if(!start||!e.buttons)return
    const dx=start.x-e.clientX
    if(Math.abs(dx)>6&&!dragged){
      dragged=true
      glass.setPointerCapture(e.pointerId)
    }
    if(dragged)glass.scrollLeft=start.scroll+dx
  })
  glass.addEventListener('click',e=>{if(dragged){e.stopPropagation();dragged=false}},true)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])glass.addEventListener(type,()=>{start=null})
  frameRoom()
}
new ResizeObserver(()=>{if(view?.kind==='room')frameRoom()}).observe(game)
function phonebook(){
  return '<section class="directory"><h2 class="rule">'+t('أيّ خط تفتح؟','Which line will you open?')+'</h2><div class="call-list">'+view.choices.map(({id},i)=>
    action('line-'+i,portrait(id)+'<span><b>'+people[id][ix()]+'</b><br>'+t(...circuits[id].name)+'</span><em dir="ltr">0'+circuits[id].line+'</em>'+icon('call'),'contact')
  ).join('')+'</div><p>'+t('رتّب المكالمات بنفسك. جسمك يبقى في الشقّة.','You decide the order. Your body stays in your apartment.')+'</p>'+action('room',icon('back')+t('ارجع للشقّة','Back to the flat'),'soft')+'</section>'
}
function compare(){
  return '<section class="directory"><h2 class="rule">'+t('وصّل الصوت الحقيقي','Connect the real caller')+'</h2><div class="who">'+portrait(view.id)+people[view.id][ix()]+'</div><p>'+t(...view.question)+'</p><div class="call-list">'+view.answers.map(([a,b],i)=>selection('option-'+i,'<bdi>0'+(i+1)+'</bdi><span>'+t(a,b)+'</span>')).join('')+'</div>'+action('journal',icon('book')+t('راجع الدفتر','Review journal'),'soft')+'</section>'
}
function tapeButton(){
  return tapeUnlocked?action('tape',icon('play')+t(...tapeTitle),'primary'):''
}
function ending(){
  const index=view.id
  const count=mementos(s)
  return '<section class="end"><div class="curtain"><span>'+t('النهاية ','Ending ')+'<bdi dir="ltr">'+(index+1)+' / 4</bdi></span><h2>'+t(...endings[index])+'</h2>'+
    '<p>'+t('المتصلون اللي أنقذتهم','Callers saved')+' <bdi dir="ltr">'+s.safe.length+' / 3</bdi> · '+t('التذكارات','Mementos')+' <bdi dir="ltr">'+count+' / 8</bdi></p>'+
    '<div>'+tapeButton()+action('chapters',icon('book')+t('الفصول والنهايات','Chapters & endings'),tapeUnlocked?'soft':'primary')+newGameButton()+action('menu',icon('back')+t('الرئيسية','Main menu'),'soft')+'</div></div></section>'
}
function drawDevice(keepFocus) {
  const focused=document.activeElement?.dataset?.action
  screenBox.innerHTML=renderDevice(s.draft,t)
  if(keepFocus&&focused)screenBox.querySelector('[data-action="'+focused+'"]')?.focus({preventScroll:true})
}
// Advance only written scenes. Choices, observations, the door and every
// playable scene keep control with the player, including in Auto.
let pace=0
function paceDialogue(){
  cancelAnimationFrame(pace)
  const button=screenBox.querySelector('.advance')
  button?.classList.remove('auto-running')
  if(!button||!playing||reviewing()||!prefs.auto||view?.kind!=='talk')return
  const line=view.lines[s.step][ix()]
  const ms=Math.max(3400,1350+line.trim().split(/\s+/).length*(en?330:390))*(prefs.print?1.15:1)
  let elapsed=0,then=performance.now()
  button.classList.add('auto-running')
  const distracted=()=>{
    const busy='.rvw-dialog[open],#raven-ai-root[data-window]'
    if(document.querySelector(busy))return true
    try{return window.parent!==window&&!!window.parent.document.querySelector(busy)}catch{return false}
  }
  const tick=now=>{
    if(!button.isConnected||!prefs.auto||!playing)return
    if(!document.hidden&&!panel.open&&!distracted()){
      elapsed+=Math.min(100,Math.max(now-then,0))
      button.style.setProperty('--elapsed',Math.min(1,elapsed/ms))
    }
    then=now
    if(elapsed>=ms)advance()
    else pace=requestAnimationFrame(tick)
  }
  pace=requestAnimationFrame(tick)
}
function render(){
  session++
  finishBurst()
  detail?.destroy();detail=null
  walk?.destroy();walk=null;resumeWhenVisible=false
  $('toast').classList.remove('show')
  view=opening?{kind:'intro',bg:'operator'}:reviewing()?otherSide:playing?scene(s):null
  const kind=view?.kind||'title'
  game.dataset.mode=kind
  game.dataset.node=reviewing()?'tape':playing?s.at:'title'
  game.dataset.chapter=playing&&!reviewing()?s.ch:''
  updateLanguage()
  redrawHUD()
  let bg=view?.bg||'title'
  let fx
  if(kind==='talk') {
    const line=view.lines[lineNumber()]
    bg=line[3]||view.bg
    fx=line[4]
  }
  changeArt(kind==='room'?'':bg)
  if(kind==='title')screenBox.innerHTML=titlePage()
  if(kind==='intro'){
    detail=prologue(screenBox,t,opening==='preview',changeArt,sound,()=>{
      if(opening==='preview'){mainMenu();return}
      opening=null
      render()
    })
  }
  if(kind==='talk')screenBox.innerHTML=dialogue()
  if(kind==='knock'||(kind==='talk'&&!reviewing()&&s.at==='visitor'&&!s.step&&s.knocks?.length===3)){
    if(kind==='knock'){
      screenBox.replaceChildren()
      if(!view.returning&&!s.knocks.length)fx='bolt'
    }
    detail=knocking(screenBox,view,s,t,sound,jump,save,reduced,changeArt)
  }
  if(kind==='room'){
    screenBox.innerHTML=explore()
    bindRoom()
    game.dataset.art=view.bg
    if(view.haunt)fx=view.haunt==='latch'?'bolt':'breath'
    if(view.target==='phone')fx='ring'
  }
  if(kind==='watch'){
    detail=observe(screenBox,view,s,t,sound,jump,save)
    fx=view.home?'lens':'rain'
  }
  if(kind==='item')screenBox.innerHTML=chooseItem(s,view,t)
  if(kind==='still')detail=listenForSteps(screenBox,view,t,sound,prefs.guide,jump,changeArt)
  if(kind==='choose')screenBox.innerHTML=phonebook()
  if(kind==='pair')screenBox.innerHTML=compare()
  if(kind==='puzzle') {
    if(!validDraft(s.draft,view.id)){s.draft=start(view.id);save()}
    drawDevice(false)
    if(view.id==='reverse')listen()
  }
  if(kind==='ending')screenBox.innerHTML=ending()
  if(kind==='maze')welcomeWalk()
  game.focus({preventScroll:true})
  soundState()
  if(fx)sound.play(fx)
  if(kind==='talk'&&lineNumber()===0){
    const moment=reviewing()?'memory':s.at
    const cue=({firstEye:'storm',firstBack:'storm',myKnock:'memory',itsKnock:'storm',wake:'storm',window:'glass',double:'storm',memory:'memory',truth:'memory',visitor:'storm',vow:'glass',outcome:s.ending<2?'horizon':'storm'})[moment]
    if(cue)sound.theme(cue)
    if(!fx&&moment.startsWith('look'))sound.play(({cup:'taps',pulley:'lift',type:'keys',mirror:'keys',road:'horn',kiln:'snip',pot:'chime',cab:'rain',thermos:'pocket'})[bg])
  }
  paceDialogue()
  document.dispatchEvent(new Event('raven:playing'))
}

function chapterMenu(){
  let entries=''
  for(let i=1;i<=9;i++){
    const v=marks[i]||(!s&&i===1?initial():null)
    entries+=action('chapter-'+i,'<em dir="ltr">'+zeros(i)+'</em><span>'+(v?t(...chapter(v)):t('مقفل','Locked'))+'</span>'+icon(v?'play':'lock'),'row',v?'':'disabled')
  }
  const last=ends.map(i=>action('epilogue-'+i,picture(endings[i][2])+'<span>'+t(...endings[i])+'</span>','mini')).join('')
  return '<p>'+t('كل فصل ينحفظ في هذا المتصفح عند دخوله.','Each chapter is saved in this browser when you enter.')+'</p><div class="chapters">'+entries+'</div>'+
    '<h3>'+t('النهايات','Endings')+' <bdi dir="ltr">'+ends.length+' / 4</bdi></h3>'+
    (ends.length?'<div class="minis">'+last+'</div>':'<p>'+t('أنهِ الليلة لفتح أول صورة.','Finish the night to reveal your first still.')+'</p>')+
    (tapeUnlocked?tapeButton():ends.length?'<small>'+t('اجمع التذكارات الثمانية في ليلة واحدة لفتح مشهد مخفي.','Find all eight mementos in one night to unlock a hidden scene.')+'</small>':'')+
    (s?newGameButton():'')
}
function recap(){
  if(opening||(s.at==='wake'&&s.knocks?.length<3))return t('أنت إيفلين، موظّفة الطوارئ. باب شقّتك مقفول. دقّي ثلاث مرّات عشان اللي في الممرّ يسمعك ويفتح لك.','You’re Evelyn, the emergency operator. You’re locked in. Knock three times so someone in the hall can help.')
  if(s.notes.includes('warnSelf'))return t('الردّاد قلّد دقّاتي من الممرّ. أنا أرسلت الدقّة الرابعة لنفسي عبر التلفون.','The Repeater copied me from the hall. I sent the fourth knock to myself through the phone.')
  if(s.notes.includes('letIt'))return t('الردّاد قلّد دقّاتي من الممرّ. وهو اللي دقّ الرابعة على السماعة.','The Repeater copied me from the hall and made the fourth knock on the receiver.')
  if(s.knocks?.length===3){
    if(s.flags.includes('connected'))return t('الردّاد على الخطّ التاسع هو اللي قلّد دقّاتي من الممرّ. يقدر يسرق صوت أيّ واحد فينا.','The Repeater on Line Nine copied my knocks from the hall. It can steal any of our voices.')
    if(s.notes.includes('forecast'))return t('أمّي روث تكلّمني من غرفة المولّد. لازم أنقذ ثلاثة محاصرين عشان تنطفي لمبات القفل وأطلع.','Mum is calling from the generator room. I have to rescue three people to release the emergency lock.')
    return t('أنا دقّيت الباب ثلاث مرّات أطلب النجدة. أحد قلّدني من الممرّ. بعدها سمعت دقّة رابعة من التلفون اللي وراي.','I knocked three times for help. Someone in the hall copied all three. Then a fourth knock came from the phone behind me.')
  }
  return t('أنت إيفلين. انحبستِ في الشقّة ١٧ أثناء مناوبة الطوارئ. راجعي الدفتر للأدلّة والأدوات.','You’re Evelyn. You were locked in Apartment 17 on the emergency shift. Check the journal for clues and tools.')
}
function notebook(){
  const photos={
    otherMe:'outside',otherHand:'backHere',warnSelf:'reverseDoor',letIt:'wireHand',
    lock:'bolt',glass:'palm',forecast:'phone',wire:'manual',record:'signature',reply:'vera',evidence:'instant',
    signal:'safeWindow',paradox:'loop',archive:'vault',word:'cut',current:'gauges',voice:'nawal',seal:'keepsake',
    brass:'hiddenKey','memory-lift':'cab','clue-lift':'pulley','relic-lift':'cup',
    'memory-clay':'type','clue-clay':'kiln','relic-clay':'pot','memory-bus':'mirror','clue-bus':'road','relic-bus':'thermos',
    'fragment-lift':'pulley','fragment-clay':'type','fragment-bus':'ticket','fragment-archive':'cut','fragment-heart':'hunter'
  }
  const cards=s.notes.slice().reverse().map(id=>{
    const [a,b,c,d]=journal[id]
    return '<article><h3>'+t(a,b)+'</h3><p>'+t(c,d)+'</p>'+(photos[id]?'<div class="exhibit">'+picture(photos[id])+'</div>':'')+'</article>'
  }).join('')
  const items=bag(s,t)
  const cast=['reem',...(s.notes.includes('glass')?['vera']:[]),...(s.notes.includes('forecast')?['nawal']:[]),...s.order,...(s.ch>=5?['echo']:[])]
  return '<div class="ledger"><h3>'+t('وش صار؟','What happened?')+'</h3><p>'+recap()+'</p>'+(items?'<h3>'+t('حقيبة إيفلين','Evelyn’s bag')+'</h3>'+items:'')+'<div class="register">'+cast.map(k=>'<div>'+portrait(k)+'<span><b>'+people[k][ix()]+'</b> '+people[k][ix()+2]+'</span></div>').join('')+'</div>'+
    '<h3>'+t('الأدلّة والتذكارات','Evidence and mementos')+'</h3>'+
    (cards||'<p>'+t('الدفتر فاضي. افحص الباب والشباك عشان تسجّل أول ملاحظة.','Nothing here yet. Check the door and the window.')+'</p>')+'</div>'
}
function settings(){
  const option=(id,title,detail)=>action('option-'+id,'<span><b>'+title+'</b><small>'+detail+'</small></span><i></i>','setting','role="switch" aria-checked="'+(!!prefs[id])+'"')
  return option('music',t('الصوت','Sound'),t('صوت إيفلين في المقدّمة، والموسيقى والمؤثرات. بقية الحوار مكتوب.','Evelyn’s voice in the prologue, music and effects. Later dialogue is written.'))+
    option('auto',t('تتابع الحوار','Auto dialogue'),t('يمشي الحوار تلقائيًا ويوقف عند القرارات واللعب.','Advance spoken lines automatically. Stops for choices and play.'))+
    option('guide',t('وضع الحكاية','Story mode'),t('استكشف بدون مطاردة، وتجاوز الممرات ومواجهات الصمت.','Explore without pursuit. Skip passages and stealth encounters.'))+
    option('calm',t('تخفيف المؤثرات','Gentle effects'),t('إضاءة ثابتة وصوت أهدأ بدون اهتزاز.','Steady light, softer sounds and no shake.'))+
    option('print',t('خطّ أكبر','Large text'),t('تكبير الحوار وأسماء الأدلة.','Increase dialogue and evidence type.'))+
    action('language',t('English','العربية'),'soft')
}
function hints(){
  if(view.kind==='puzzle'){
    const a=devices[view.id]
    return '<p>'+t(...a[2])+'</p>'+(hint?'<p class="tip">'+t(...a[3])+'</p>':action('more',t('تلميح أوضح','Another hint'),'soft'))
  }
  const message=view.hint||{
    pair:['نسخة الردّاد تغلط بتفصيل صغير. دوّر على اسم المتصل بدفتر إيفلين.','The copy gets a small detail wrong. Find the caller in Evelyn’s journal.'],
    choose:['كل الخطوط مطلوبة. اختَر أي واحد أولًا وارجع للبقية.','You need all three lines. Start with any one.'],
    maze:['امشِ للمفاتيح النحاسيّة ثم للهاتف الأحمر. اضغط على الخريطة لتختار طريقًا. إذا اقترب الردّاد، استخدم النبضة.','Reach the brass switches, then the red phone. Tap the map to plot a route. Pulse if the Repeater gets close.']
  }[view.kind]
  return '<p>'+t(...message)+'</p>'+action('journal',icon('book')+t('دفتر إيفلين','Journal'),'soft')
}
function dialogPage(id){
  if(id==='journal')return [t('دفتر إيفلين','Evelyn’s journal'),notebook()]
  if(id==='chapters')return [t('الفصول','Chapters'),chapterMenu()]
  if(id==='hint')return [t('تلميح','Hint'),hints()]
  if(id==='settings')return [t('الإعدادات','Settings'),settings()]
  if(id==='confirm'&&pending===0)return [t('تبدأ لعبة جديدة؟','Start a new game?'),
    '<p>'+t('بتسمع مقدّمة إيفلين وترجع لباب الشقّة في الفصل الأول. ينمسح تقدّمك وحفظ الفصول. تبقى إعداداتك والنهايات والمشاهد المفتوحة.',
      'Hear Evelyn’s introduction and restart chapter one. This replaces your progress and chapter saves. Your settings, unlocked endings and bonus scenes will stay.')+'</p>'+
    action('accept',t('ابدأ من أول دقّة','Restart at the door'),'primary')+action('return',t('إلغاء','Cancel'),'soft')]
  if(id==='confirm')return [t('بدء فصل جديد؟','Start again?'),'<p>'+t('بتستبدل تقدّمك الحالي من هذا الفصل وتحتفظ بصور النهايات المفتوحة.','This replaces progress from the chosen chapter onwards. Ending stills stay in your collection.')+'</p>'+
    action('accept',t('ابدأ','Start'),'primary')+action('return',t('إلغاء','Cancel'),'soft')]
  if(id.startsWith('gallery')){
    const n=Number(id.at(-1)), art=endings[n][2]
    return [t(...endings[n]),'<div class="gallery">'+picture(art)+'</div>'+action('return',t('الفصول','Chapters'),'soft')]
  }
  const essay=recap()+(view?.goal?' '+t(...view.goal):'')

  return [t(...chapter(s)), '<p>'+essay+'</p><div class="pause-options">'+
    action('close',icon('play')+t('تابع','Resume'),'primary')+
    newGameButton()+
    action('journal',icon('book')+t('دفتر إيفلين','Evelyn’s journal'),'soft')+
    action('settings',icon('settings')+t('الإعدادات','Settings'),'soft')+
    (document.fullscreenEnabled?action('full',icon(document.fullscreenElement?'shrink':'expand')+t('ملء الشاشة','Full screen'),'soft'):'')+
    action('menu',icon('back')+t('القائمة الرئيسية','Main menu'),'soft')+
    '<a class="soft" href="'+routeHome()+'">'+icon('bird')+t('رايفن','RAVEN')+'</a></div>'+
    '<small>'+ (permanent?t('محفوظ تلقائيًا على هذا المتصفح.','Saved automatically in this browser.'):t('الحفظ مؤقت حتى تغلق الصفحة.','Progress lasts until you close this page.'))+'</small>']
}
function openPanel(id,reset=true) {
  const old=panel.open?page:''
  if(id!==page&&reset)parentPanel=old
  page=id
  const [title,html]=dialogPage(page)
  const was=panel.open,top=panel.scrollTop
  $('panel-content').innerHTML='<div class="panel-top"><h2 id="panel-title" tabindex="-1">'+title+'</h2>'+tool('close',t('إغلاق','Close'),'close')+'</div>'+html
  $('deskbar').hidden=!['pause','hint'].includes(id)
  if(!was)panel.showModal()
  panel.scrollTop=reset?0:top
  if(reset)$('panel-title').focus?.({preventScroll:true})
  soundState()
}
function closePanel() {
  if(panel.open)panel.close()
  resumeWhenVisible=false
  page='';parentPanel=''
  soundState()
}
function goBackPanel(){
  if(parentPanel){
    const next=parentPanel
    parentPanel=''
    openPanel(next,false)
  }else closePanel()
}
function selectChapter(number){
  if(!s){fresh();return}
  pending=number
  openPanel('confirm')
}
function exitTape(){
  tapeStep=-1
  render()
  if(fromAlbum){
    openPanel('chapters')
    panel.querySelector('[data-action="tape"]')?.focus()
  }
}
function advance(){
  if(view.kind!=='talk')return
  if(reviewing()){
    if(++tapeStep===otherSide.lines.length)exitTape()
    else render()
    return
  }
  if(s.step<view.lines.length-1){
    s.step++
    save();render()
  }else if(!view.choices.length)jump(view.next)
}
function listen(){
  if(!prefs.music && reduced())return
  const ticket=++sequence
  sounds[s.draft.round].forEach((n,i)=>{
    setTimeout(()=>{
      if(ticket!==sequence||panel.open||document.hidden)return
      sound.beep(n)
      const cell=screenBox.querySelectorAll('.signal b')[i]
      if(cell&&!reduced()){
        cell.classList.add('lit')
        setTimeout(()=>cell.classList.remove('lit'),330)
      }
    },i*490+110)
  })
}
function deviceAction(id) {
  const d=s.draft
  finishBurst()
  if(id==='listen'){listen();return}
  if(id==='reset') {
    s.draft={...start(d.id,d.round),attempts:d.attempts}
    sound.play('plug')
  }
  if(id==='undo'){
    if(d.selected)d.selected=0
    else if(d.id!=='road'||d.values.length>1)d.values.pop()
  }
  if(id.startsWith('input-')){
    const i=Number(id.slice(6))
    const reply=use(d,i)
    if(reply){notice(t(...reply));return}
    if(['reverse','dial'].includes(d.id))sound.beep(i)
    else sound.play('plug')
  }
  if(id==='check'){
    if(solved(d)){
      if(d.id==='reverse'&&d.round<2){
        s.draft=start(d.id,d.round+1)
        sound.play('plug');save();drawDevice(true);listen();return
      }
      sound.play('chime')
      jump(view.next);return
    }
    d.attempts++
    sound.play('fail')
    notice(t(...devices[d.id][4]))
    if(d.id==='reverse'||d.id==='dial')d.values=[]
    if(d.attempts>1)hint=1
  }
  save();drawDevice(true)
}
function select(id){
  if(id==='tape'&&tapeUnlocked){
    fromAlbum=page==='chapters'
    closePanel()
    tapeStep=0
    render()
    return
  }
  if(id==='exit-tape'){exitTape();return}
  if(id==='close'){closePanel();return}
  if(id==='return'){goBackPanel();return}
  if(id==='hear-intro'&&s&&!playing){
    opening='preview'
    playing=true
    render()
    return
  }
  if(id==='start'){
    if(untouched())fresh()
    else if(s.at==='ending')selectChapter(0)
    else play()
    return
  }
  if(id==='menu'){mainMenu();return}
  if(id==='room'){jump('hub');return}
  if(id==='language'){
    en=!en
    if(window===window.parent){
      try {
        const url=new URL(location.href)
        url.searchParams.set('lang',t('ar','en'));history.replaceState(history.state,'',url)
      }catch{}
    }
    if(walk){walk.destroy();walk=null}
    render()
    if(panel.open)openPanel(page,false)
    document.dispatchEvent(new CustomEvent('raven:language',{detail:{lang:root.lang}}))
    return
  }
  if(id==='full') {
    const request=document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()
    request?.catch(()=>notice(t('ملء الشاشة غير متاح.','Full screen is unavailable.')))
    return
  }
  if(id==='auto'&&view?.kind==='talk'){
    prefs.auto=!prefs.auto
    save();redrawHUD();paceDialogue()
    hud.querySelector('.auto-talk')?.focus({preventScroll:true})
    return
  }
  if(id==='sound'){
    prefs.music=!prefs.music;save();soundState();redrawHUD()
    notice(prefs.music?t('الصوت مفعّل','Sound on'):t('الصوت مكتوم','Sound muted'))
    return
  }
  if(['settings','chapters','hint','pause','journal'].includes(id)){
    if(id==='pause')save()
    openPanel(id);return
  }
  if(id==='new'){selectChapter(0);return}
  if(id==='accept'&&page==='confirm'){
    if(pending===0||pending===1)fresh(true)
    else if(marks[pending]){
      for(let n=pending+1;n<=9;n++)delete marks[n]
      s=copy(marks[pending]);play()
    }
    return
  }
  if(id.startsWith('chapter-')){selectChapter(Number(id.slice(8)));return}
  if(id.startsWith('epilogue-')){openPanel('gallery'+id.at(-1));return}
  if(id==='more'){hint=1;openPanel(page,false);return}
  if(id.startsWith('option-')){
    const opt=id.slice(7)
    if(page==='settings'&&own(prefs,opt)){
      prefs[opt]=!prefs[opt];save();updateLanguage();redrawHUD();openPanel(page,false)
      if(opt==='auto'||opt==='print')paceDialogue()
      if(opt==='guide')detail?.guide?.(prefs.guide)
      if(walk)walk.settings(prefs.guide,reduced())
      else if(opt==='guide'&&view?.kind==='maze')welcomeWalk()
      panel.querySelector('[data-action="'+id+'"]')?.focus({preventScroll:true})
    } else if(view?.kind==='pair')jump(view.answers[Number(opt)][2])
    else if(view?.kind==='talk')jump(view.choices[Number(opt)][2])
    return
  }
  if(!view||panel.open)return
  if(detail?.select){detail.select(id);return}
  if(view.kind==='item'){
    if(id==='retreat'&&view.exit)jump(view.exit)
    if(id.startsWith('equip-')){
      const selected=id.slice(6)
      if(selected===view.item&&inventory(s).includes(selected)){
        sound.play(selected==='brass'?'bolt':'snip')
        jump(view.next)
      }else {
        sound.play('fail')
        notice(t(...view.hint))
      }
    }
    return
  }
  if(id==='zoom'){overview=!overview;frameRoom();return}
  if(id==='advance'){advance();return}
  if(id.startsWith('spot-')){
    const place=view.spots.find(p=>p.id===id.slice(5))
    if(!place.to)notice(t(...view.goal))
    else jump(place.to)
    return
  }
  if(id.startsWith('line-')){jump(view.choices[Number(id.slice(5))].to);return}
  if(view.kind==='puzzle'){deviceAction(id);return}
  if(view.kind==='maze'){
    if(id==='enter')startWalk()
    else if(id==='bypass'&&(prefs.guide||screenBox.querySelector('.crossing[data-unavailable]')))jump(view.next)
    else if(id==='assist'){
      prefs.guide=true;save();startWalk()
    }
  }
}

function welcomeWalk(caught=false,failed=false) {
  changeArt(view.id==='heart'?'heart':view.id==='archive'?'archive':circuits[view.id].image)
  const reach=t('فعّل مفاتيح النحاس، ثم التقط السماعة الحمراء.','Flip the brass switches, then reach the red phone.')
  const intro=t('جسمك في الشقّة. اللي يتحرّك في السلك هو صداك.','Your body is in the apartment. Your echo can walk the wire.')
  const msg=caught?t('رجعك الردّاد للغرفة. المفاتيح اللي شغّلتها محفوظة.','The Repeater pulled you back. Activated switches remain on.'):intro
  const easy=prefs.guide
  screenBox.innerHTML='<section class="crossing"><div><h2 class="rule">'+(failed?t('تعذّر فتح الممرّ','Passage unavailable'):caught?t('انقطع الخط','Disconnected'):t('ممرّ الأسلاك','Wire passage'))+'</h2>'+
    '<p>'+msg+'</p><p>'+reach+'</p><p>'+t('حرّك العصا واسحب لتلتفت. «اتبع السلك» يوصلك لأقرب هدف. وتقدر تختار وجهتك من الخريطة.','Move with the stick and drag to turn. Follow wire leads to the nearest objective. Or pick a destination on the map.')+'</p>'+
    '<p>'+(easy?t('وضع الحكاية مفعّل. ما فيه مطاردة.','Story mode is on. No pursuit.'):t('أطلق نبضة لصدّ الردّاد إذا اقترب.','Send a pulse to repel the Repeater when it closes in.'))+'</p>'+
    '<div class="cross-actions">'+action('enter',icon('play')+(caught||failed?t('أعد المحاولة','Try again'):t('ادخل الممرّ','Enter passage')),'primary')+
    (easy||failed?action('bypass',t('اعبر مباشرة','Cross instantly'),'soft'):action('assist',t('امشِ بدون مطاردة','Walk without pursuit'),'soft'))+
    '</div><small dir="ltr">WASD · ← → · E · Space · F · M</small></div></section>'
  if(failed)screenBox.querySelector('.crossing').setAttribute('data-unavailable','')
}
async function startWalk(){
  const ticket=++session
  screenBox.innerHTML='<p class="loading" role="status">'+t('جارٍ وصل الخط…','Connecting…')+'</p>'
  soundState()
  try{
    const {startPassage}=await import('./passage.js')
    if(ticket!==session)return
    walk=startPassage(screenBox,{
      id:view.id,level:s.ch,calm:reduced(),guide:prefs.guide,t,icon,progress:s.walk,sound,notice,
      store:progress=>{if(session===ticket){s.walk=progress;save()}},
      collect:()=>{
        const note='fragment-'+view.id
        if(!s.notes.includes(note))s.notes.push(note)
        save(); notice(t(...journal[note])+t(' · أُضيف للدفتر',' · Added to journal'))
      },
      done:won=>{
        if(session!==ticket)return
        if(won){sound.play('chime');jump(view.next)}
        else {walk.destroy();walk=null;s.retries++;save();welcomeWalk(true);soundState()}
      }
    })
    changeArt('')
    game.focus({preventScroll:true})
    soundState()
  } catch(error) {
    console.warn('Could not open the passage',error)
    if(ticket===session)welcomeWalk(false,true)
  }
}
document.addEventListener('click',e=>{
  if(e.target.closest('#eden')){
    // Close the native modal before the shared guide receives this click.
    if(walk){walk.destroy();walk=null;welcomeWalk()}
    closePanel()
    return
  }
  if(e.target===panel){
    const b=panel.getBoundingClientRect()
    if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()
    return
  }
  const el=e.target.closest('#game [data-action],#panel [data-action]')
  if(el){
    if(el.disabled)return
    if(refresh())return
    if(playing&&!['knock','intro'].includes(view?.kind))sound.play('tap')
    select(el.dataset.action)
  }else if(!panel.open&&view?.kind==='talk'&&e.target.closest('#screen')&&!getSelection()?.toString())advance()
})
document.addEventListener('keydown',e=>{
  if((!playing&&!reviewing())||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.repeat||panel.open)return
  if(document.querySelector('.rvw-dialog[open]')||!game.contains(document.activeElement)&&document.activeElement!==document.body)return
  if(e.code==='Escape'){e.preventDefault();if(reviewing())exitTape();else openPanel('pause');return}
  if(!reviewing()&&e.code==='KeyJ'){e.preventDefault();openPanel('journal');return}
  if(e.code==='KeyH'&&hud.querySelector('[data-action="hint"]')){e.preventDefault();openPanel('hint');return}
  if(detail?.key&&!(['Enter','Space'].includes(e.code)&&e.target.closest('button,a'))&&detail.key(e.code)){e.preventDefault();return}
  if(view.kind==='talk'&&['Enter','Space'].includes(e.code)&&!e.target.closest('button,a')){
    e.preventDefault();advance()
  }
})
panel.addEventListener('cancel',e=>{e.preventDefault();goBackPanel()})
document.addEventListener('fullscreenchange',()=>{redrawHUD()})
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&refresh())return
  if(document.hidden&&(walk||view?.kind==='still')&&!panel.open){
    resumeWhenVisible=true
  }
  if(!document.hidden&&resumeWhenVisible&&!panel.open)openPanel('pause')
  soundState()
})
window.addEventListener('pagehide',e=>{
  // Every change is already saved at the action that produced it. Never
  // overwrite a newer run when this document leaves or enters bfcache.
  if(!e.persisted){cancelAnimationFrame(pace);session++;walk?.destroy();detail?.destroy();sound.close();weather.close()}
})
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===legacyKey||e.key===null)refresh()
})
window.addEventListener('pageshow',e=>{if(e.persisted&&!refresh())soundState()})
motion.addEventListener?.('change',()=>{walk?.settings(prefs.guide,reduced());soundState()})
// A malformed in-progress puzzle is repaired when opened. An old or invalid
// bookmark is ignored instead of blocking the title screen.
render()
// A shared link can open the question, never confirm a destructive action.
// Consume the request once, so reload and Back preserve the chosen run.
const entry=new URL(location.href)
if(entry.searchParams.get('new')==='1'){
  entry.searchParams.delete('new')
  try{history.replaceState(history.state,'',entry.href)}catch{}
  if(!untouched())selectChapter(0)
}
