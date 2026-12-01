import {TICKETS,SLIDE_MARK,slideView,SWITCHES,lamps,TARGET_LAMPS,GOAL,hintText} from './rules.js';
let art=null;
export function setInspectionArt(module){art=module;}
export function itemThumbnail(id,lang){return art?.itemThumbnail(id,lang)||document.createDocumentFragment();}
function inspectionPlate(options){return art?.inspectionPlate(options)||document.createDocumentFragment();}
import {items,objects,puzzles,descriptions} from './copy.js';
import {element,control,row,heading,group,paragraphs} from './controls.js';

const puzzleFor={cabinet:'tickets',tickets:'tickets',wall:'slide',projector:'panel',panel:'panel',box:'tiles',door:'door'};
const has=(s,id)=>s.inventory.includes(id)||s.used.includes(id);

function digitsForm(parent, puzzle, model) {
  const {t,send,view}=model, form=element('form',null,'r03-codes'), label=element('label',t('الرمز من أربع خانات','Four-digit code'));
  const input=element('input');input.id='room03-code';input.dataset.r03='code';input.inputMode='numeric';input.maxLength=4;input.autocomplete='off';
  input.value=view.codes[puzzle]||'';
  input.addEventListener('input',()=>{view.codes[puzzle]=input.value;});
  label.append(input);
  const submit=element('button',t('اختبر الرمز','Try code'),'primary');submit.type='submit';submit.dataset.r03='submit';form.append(label,submit);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const value=input.value.replace(/[٠-٩]/g,v=>String(v.charCodeAt(0)-1632)).replace(/[۰-۹]/g,v=>String(v.charCodeAt(0)-1776));
    send({type:'code',puzzle,value});
  });
  parent.append(form);
}
function tickets(parent,{t}) {
  const cards=element('div',null,'r03-cards');
  for(const ticket of TICKETS){
    const card=element('article',null,'r03-ticket'), time=element('time',ticket.time);time.dir='ltr';
    card.append(time,element('div',t('العلامة','Edge mark')+' · '+ticket.symbol));
    cards.append(card);
  }
  parent.append(cards);
}
function gridGoal(parent,t) {
  parent.append(heading(t('رسم غطاء الصندوق','Box lid drawing'),3));
  const grid=element('div',null,'r03-grid r03-mosaic');
  for(const tile of GOAL){const cell=element('span',String(tile||t('فارغ','Empty')),'r03-cell');cell.dataset.mosaicTile=String(tile);grid.append(cell);}
  parent.append(grid);
}
function wall(parent,model) {
  const {s,t,send}=model, placed=s.flags.slidePlaced;
  const plate=slideView(s.pose);
  const mark=element('div',null,'r03-paper');
  const markNote=element('p',t('علامة التسجيل على الحائط','Registration mark on the wall')+' · ');
  const coords=element('bdi','X '+(SLIDE_MARK.x+1)+' / Y '+(SLIDE_MARK.y+1)+' · '+(SLIDE_MARK.rotation*90)+'°');coords.dir='ltr';
  markNote.append(coords);mark.append(markNote);
  const grid=element('div',null,'r03-overlay-grid');
  for(const cell of plate.cells){
    const n=element('span',String(cell.digit));
    if(placed && cell.window!=null){n.dataset.hole=String(cell.window);n.append(element('b',t('نافذة ','Window ')+cell.window));}
    grid.append(n);
  }
  mark.append(grid);parent.append(mark);
  if(!placed){
    if(has(s,'transparency'))parent.append(control('use-transparency',t('ضع الصفيحة على اللوح','Place transparency on wall'),()=>send({type:'use',item:'transparency'})));
    return;
  }
  const {x,y,rotation}=s.pose;
  const move=(key,label,newX,newY,newRot)=>control(key,label,()=>send({type:'pose',x:newX,y:newY,rotation:newRot}));
  parent.append(element('p',t('وضع الصفيحة الآن','Current transparency position')+' · X '+(x+1)+' / Y '+(y+1)+' · '+(rotation*90)+'°'),
    row(move('pose-x-minus',t('يسار','Left'),Math.max(0,x-1),y,rotation),move('pose-x-plus',t('يمين','Right'),Math.min(2,x+1),y,rotation),
      move('pose-y-minus',t('أعلى','Up'),x,Math.max(0,y-1),rotation),move('pose-y-plus',t('أسفل','Down'),x,Math.min(2,y+1),rotation)),
    element('p',plate.aligned?t('تطابق شقّ الصفيحة وعلامة الحائط.','The notches line up.'):t('لم يتطابق الشقّان بعد.','The two notches are apart.')));
  if(!s.solved.includes('slide'))digitsForm(parent,'slide',model);
}
function projector(parent,{s,t,send,view,refresh}) {
  if(!s.flags.partFitted && has(s,'projector-part'))parent.append(control('use-projector-part',t('ثبّت قطعة الجهاز','Fit the projector part'),()=>send({type:'use',item:'projector-part'})));
  if(!s.flags.screenDown)parent.append(control('lower-screen',t('أنزل شاشة العرض','Lower screen'),()=>send({type:'lower-screen'})));
  if(!s.flags.projectorOn){parent.append(control('project',t('شغّل جهاز العرض','Start projector'),()=>send({type:'project'})));return;}
  const parts=element('div'),frame=Math.min(2,Math.floor(view.reelTime/4000));
  parts.className='r03-projector-still';parts.dataset.filmFrame=String(frame);
  const captions=[
    ['توصيل المفاتيح','Switch wiring'],['قراءة المصابيح','Reading the lamps'],['هدف الدارة','Circuit target']
  ];
  parts.append(element('h3',(frame+1)+' / 3 · '+t(...captions[frame])));
  const band=element('div',null,'r03-film-band');
  if(frame<2){
    for(const [key,values] of Object.entries(SWITCHES).slice(frame*2,frame*2+2)){
      const chip=element('span',key+' → '+values.join(' + '));chip.dir='ltr';band.append(chip);
    }
  }else TARGET_LAMPS.forEach((lit,i)=>{const chip=element('span',String(i+1)+' · '+(lit?t('مضاء','Lit'):t('مطفأ','Off')));chip.dataset.on=String(lit);band.append(chip);});
  parts.append(band);
  const navigate=i=>{view.reelTime=i*4000;view.projectionPaused=true;refresh('film-frame-'+i);};
  const picks=captions.map((name,i)=>{const b=control('film-frame-'+i,t(...name),()=>navigate(i));b.setAttribute('aria-pressed',String(i===frame));return b;});
  parent.append(parts,row(control('pause-film',view.projectionPaused?t('استأنف عرض المخطط','Resume diagram projection'):t('ثبّت إطار المخطط','Pause diagram'),()=>{
      if(view.projectionPaused && view.reelTime>=11999)view.reelTime=0;
      view.projectionPaused=!view.projectionPaused;refresh('pause-film');
    }),control('replay-film',t('أعد الشريط من البداية','Replay reel'),()=>{view.reelTime=0;view.projectionPaused=false;refresh('replay-film');})),row(...picks));
  const sheet=element('div',null,'r03-paper');wiring(sheet,t);parent.append(sheet);
}
function wiring(sheet,t){
  sheet.append(heading(t('نسخة مكتوبة من شريط الصيانة','Maintenance reel transcript'),3));
  const list=element('ul');
  for(const [key,lights] of Object.entries(SWITCHES)){const li=element('li',key+' → '+lights.join(' + '));li.dir='ltr';list.append(li);}
  const pattern=TARGET_LAMPS.map((on,i)=>on?i+1:null).filter(Boolean).join(' · ');
  sheet.append(list,element('p',t('المصابيح المطلوبة','Lamps to light')+' · '+pattern));
}

function panel(parent,{s,t,send}) {
  const buttons=row(),lights=row();lights.setAttribute('aria-label',t('المصابيح من ١ إلى ٥','Lamps 1 to 5'));
  const read=lamps(s.panelMask);
  read.forEach((lit,i)=>{const v=element('span',String(i+1)+' · '+(lit?t('مضاء','Lit'):t('مطفأ','Off')),'r03-light');v.dataset.on=String(lit);lights.append(v);});
  for(const [i,id] of Object.keys(SWITCHES).entries()){
    const b=control('switch-'+id,id,()=>send({type:'switch',button:id}));b.setAttribute('aria-pressed',String(Boolean(s.panelMask&(1<<i))));buttons.append(b);
  }
  parent.append(lights,buttons,control('reset-panel',t('صفّر المفاتيح','Reset switches'),()=>send({type:'reset-panel'})),control('test-panel',t('اختبر الدارة','Test circuit'),()=>send({type:'test-panel'}),'primary'));
}
function box(parent,{s,t,send}) {
  if(!s.solved.includes('panel')){paragraphs(parent,t('ما زال غطاء القطع مثبتًا بمزلاج الدارة.','The circuit latch is holding the mosaic cover.'));return;}
  const solved=s.solved.includes('tiles');
  const grid=element('div',null,'r03-grid r03-mosaic');
  s.tiles.forEach((n,i)=>{
    if(!n||solved){const cell=element('span',String(n||t('فارغ','Empty')),'r03-cell');cell.dataset.mosaicTile=String(n);grid.append(cell);return;}
    const b=control('tile-'+n,String(n),()=>send({type:'move-tile',tile:n}));b.dataset.mosaicTile=String(n);b.setAttribute('aria-label',t('القطعة ','Tile ')+n+' · '+t('الخانة ','cell ')+(i+1));grid.append(b);
  });
  parent.append(grid,row(control('test-tiles',t('اختبر الغطاء','Test lid'),()=>send({type:'test-tiles'})),
      control('reset-tiles',t('أعد ترتيب البداية','Reset mosaic'),()=>send({type:'reset-tiles'}))));
}
export function inspector(model) {
  const {s,t,send,view,refresh,id,close}=model, section=group(t(...objects[id]));
  section.classList.add('r03-inspector');section.id='room03-inspector';section.tabIndex=-1;
  const rotate=control('rotate',t('دوّر ربع دورة','Rotate a quarter turn'),()=>{
    if(id==='wall'&&s.flags.slidePlaced){send({type:'pose',...s.pose,rotation:(s.pose.rotation+1)%4},'rotate');return;}
    view.turn=(view.turn+1)%4;refresh('rotate');
  });
  const zoom=control('zoom',view.zoom?t('الحجم الأصلي','Original size'):t('كبّر للفحص','Magnify'),()=>{view.zoom=!view.zoom;refresh('zoom');});
  zoom.setAttribute('aria-pressed',String(view.zoom));
  const turns=id==='tickets'||id==='manual'||(id==='wall'&&s.flags.slidePlaced);
  section.append(row(zoom,...(turns?[rotate]:[]),control('close',t('أغلق الفحص','Close inspection'),close)));
  const reading=element('div',null,'r03-reading');reading.dataset.zoom=String(view.zoom);
  const rotation=id==='wall'&&s.flags.slidePlaced?s.pose.rotation:view.turn;
  const medallion=element('span',['↑','→','↓','←'][rotation]+' '+(90*rotation)+'°','r03-orientation');
  medallion.setAttribute('aria-label',t('زاوية الفحص ','Inspection angle ')+(90*rotation)+'°');
  reading.append(inspectionPlate({id,lang:document.documentElement.lang,zoom:view.zoom,turn:rotation,slidePlaced:s.flags.slidePlaced,pose:s.pose}),...(turns?[medallion]:[]),element('p',t(...descriptions[id])));
  const take=item=>{
    if(!has(s,item))reading.append(control('take-'+item,t('خذ ','Take ')+t(...items[item]),()=>send({type:'take',item}),'primary'));
  };
  switch(id){
    case 'tickets':tickets(reading,model);break;
    case 'cabinet':if(s.solved.includes('tickets'))take('drawer-key');else digitsForm(reading,'tickets',model);break;
    case 'drawer':
      if(s.flags.drawerOpen){take('transparency');take('manual');if(has(s,'manual'))reading.append(control('inspect-manual',t(...items.manual),()=>model.inspect('manual')));}
      else reading.append(control('use-drawer-key',t('استعمل مفتاح الدرج','Use drawer key'),()=>send({type:'use',item:'drawer-key'})));
      break;
    case 'manual':gridGoal(reading,t);break;
    case 'wall':wall(reading,model);if(s.solved.includes('slide'))take('projector-part');break;
    case 'projector':projector(reading,model);break;
    case 'panel':panel(reading,model);break;
    case 'box':box(reading,model);if(s.solved.includes('tiles'))take('exit-key');break;
    case 'door':reading.append(control('open-door',t('افتح باب الخروج','Open exit door'),()=>send({type:'open-door'}),'primary'));break;
  }
  section.append(reading);
  const next=puzzleFor[id];
  if(next && !s.solved.includes(next)){
    const tier=s.hints[next]||0;
    const hints=element('div',null,'r03-hints');hints.append(heading(t('تلميحات هذا اللغز','Hints for this puzzle'),3));
    for(let i=1;i<=tier;i++){const text=hintText(s,next,i);if(text)hints.append(element('p',t(...text)));}
    if(tier<3){
      const ordinal=['اكشف التلميح الأول','اكشف التلميح الثاني','اكشف التلميح الثالث'][tier];
      hints.append(control('hint',t(ordinal,'Reveal hint '+(tier+1)+' of 3'),()=>send({type:'hint',puzzle:next},'hint')));
    }
    if(tier===0)hints.append(element('small',t(...puzzles[next])));
    section.append(hints);
  }
  return section;
}

export function materials({s,t}){
  const list=element('div',null,'r03-materials');
  const add=(title,build)=>{const item=element('details');item.append(element('summary',t(...title)));build(item);list.append(item);};
  if(s.seen.includes('tickets'))add(objects.tickets,v=>tickets(v,{t}));
  if(s.inventory.includes('manual')&&s.seen.includes('manual'))add(objects.manual,v=>gridGoal(v,t));
  if(s.flags.projectorOn)add(['شريط الصيانة','Maintenance reel'],v=>wiring(v,t));
  if(s.solved.length){const record=element('p',t('ما أنجزت: ','Completed: ')+s.solved.map(id=>t(...puzzles[id])).join(t('، ', ', ')));list.append(record);}
  return list;
}
export function inventoryItem({id,s,t,view,refresh,close}){
  const section=group(t(...items[id]));section.id='room03-inspector';section.tabIndex=-1;
  section.append(inspectionPlate({id,lang:document.documentElement.lang,turn:view.turn,zoom:view.zoom,slidePlaced:s.flags.slidePlaced,pose:s.pose}),
    row(control('rotate',t('دوّر ربع دورة','Rotate a quarter turn'),()=>{view.turn=(view.turn+1)%4;refresh('rotate');}),
        control('zoom',view.zoom?t('الحجم الأصلي','Original size'):t('كبّر للفحص','Magnify'),()=>{view.zoom=!view.zoom;refresh('zoom');}),
        control('close',t('ارجع إلى الحقيبة','Back to inventory'),close)));
  if(s.used.includes(id))section.append(element('p',t('استعملت هذا الغرض في الغرفة.','You used this item in the room.')));
  return section;
}
