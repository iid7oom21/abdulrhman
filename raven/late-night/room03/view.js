import {locations,paintRoom} from './view-art.js';

const names={
  archive:['طاولة الأرشيف','Archive desk'], projection:['جدار العرض','Projection wall'], exit:['باب الخروج','Exit door'],
  tickets:['التذاكر','Tickets'],cabinet:['الخزانة','Cabinet'],drawer:['الدرج','Drawer'],
  wall:['الجدار','Wall'],projector:['جهاز العرض','Projector'],
  panel:['لوحة الصيانة','Service panel'],box:['الصندوق','Box'],door:['الباب','Door'],
};
const fallbackSpots={
  archive:{tickets:[.29,.70],drawer:[.49,.78],cabinet:[.75,.42]},
  projection:{projector:[.29,.58],wall:[.67,.34]},
  exit:{door:[.36,.42],panel:[.70,.32],box:[.74,.55]},
};
const views=Object.keys(locations);
const viewFor=id=>views.find(view=>Object.hasOwn(locations[view],id));
const alias={desk:'archive',projector:'projection',door:'exit'};
const validQuality=value=>['low','high','medium','auto'].includes(value);
const plateFiles={archive:'archive.webp',projection:'projection.webp',exit:'exit.webp'};
// Optional alternates stay unrequested until the corresponding game event has actually happened.
const variantFiles={archive:'archive-open.webp',projection:'projection-on.webp',exit:'exit-open.webp'};
const activeVariant=(view,state)=>(view==='archive'&&state.drawerOpen)||(view==='exit'&&state.doorOpen)||(view==='projection'&&state.projectorOn);
function node(tag,cls) {const el=document.createElement(tag);if(cls)el.className=cls;return el;}

export function mountRoomView(host,initial={}) {
  const state={lang:'ar',view:'archive',quality:'auto',brightness:100,drawerOpen:false,doorOpen:false,projectorOn:false};
  let onInspect, onViewChange, onQualityChange, onBrightnessChange, alive=true, priorView='', availableCanvas=true;
  const text=(ar,en)=>state.lang==='en'?en:ar;
  const root=node('section','room03-view'), frame=node('figure','room03-frame');
  const field=node('div','room03-field');field.dir='ltr';field.tabIndex=0;field.setAttribute('role','group');
  const canvas=node('canvas','room03-drawing');canvas.setAttribute('role','img');
  const pins=node('div','room03-pins');pins.setAttribute('aria-hidden','true');
  const layer=node('div','room03-hotspots');layer.setAttribute('role','group');
  const caption=node('figcaption','room03-caption');caption.setAttribute('aria-live','polite');
  const assists=node('div','room03-view-controls'), directions=node('div','room03-angles');directions.setAttribute('role','group');
  const qualityLabel=node('label','room03-quality'), labelText=node('span'), quality=node('select');
  quality.dataset.roomQuality='';
  const settings=node('details','room03-view-settings'),settingsLabel=node('summary'),tools=node('div','room03-view-tools');
  const brightnessLabel=node('label','room03-brightness'),brightnessName=node('span'),brightnessValue=node('output'),brightness=node('input');
  brightness.type='range';brightness.min=70;brightness.max=140;brightness.step=10;brightness.dataset.roomBrightness='';
  brightnessLabel.append(brightnessName,brightness,brightnessValue);
  const help=node('p','room03-look-guide');
  qualityLabel.append(labelText,quality);tools.append(qualityLabel,brightnessLabel);settings.append(settingsLabel,tools,help);
  assists.append(directions,settings);
  const qualityNames={auto:['تلقائية','Automatic'],low:['منخفضة · رسم','Low · drawing'],medium:['متوسطة','Medium'],high:['عالية','High']};
  for(const id of Object.keys(qualityNames)){const o=node('option');o.value=id;quality.append(o);}
  const controls=views.map(id=>{
    const b=node('button');b.type='button';b.dataset.roomView=id;
    b.onclick=()=>{if(state.view===id)return;state.view=id;render();onViewChange?.(id);};
    directions.append(b);return b;
  });
  quality.onchange=()=>{state.quality=quality.value;render();onQualityChange?.(state.quality);};
  function applyBrightness(){
    canvas.style.filter=state.brightness===100?'none':'brightness('+state.brightness+'%)';
    brightness.value=state.brightness;brightnessValue.textContent=new Intl.NumberFormat(state.lang,{style:'percent'}).format(state.brightness/100);
  }
  brightness.oninput=()=>{state.brightness=Number(brightness.value);applyBrightness();};
  brightness.onchange=()=>onBrightnessChange?.(state.brightness);
  function moveView(step){
    state.view=views[(views.indexOf(state.view)+step+views.length)%views.length];render();onViewChange?.(state.view);
  }
  field.onkeydown=event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
    const key=event.key.toLowerCase();
    if(!['arrowleft','arrowright','a','d'].includes(key)&&!['KeyA','KeyD'].includes(event.code))return;
    const left=key==='arrowleft'||key==='a'||event.code==='KeyA';
    event.preventDefault();moveView(left?-1:1);field.focus({preventScroll:true});
  };
  let drag=null,skipTap=false;
  field.onpointerdown=event=>{
    skipTap=false;if(event.button!==0||!event.isPrimary||event.target.closest('button'))return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY};
  };
  field.onpointerup=event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;drag=null;
    if(Math.abs(dx)<45||Math.abs(dx)<1.4*Math.abs(dy))return;
    skipTap=true;moveView(dx<0?1:-1);
  };
  field.onpointercancel=()=>{drag=null;};
  const walkButton=node('button','room03-walk-toggle');walkButton.type='button';walkButton.dataset.roomWalk='';
  const walkMessage=node('p','room03-image-status');walkMessage.setAttribute('role','status');walkMessage.hidden=true;
  const walkHost=node('div','room03-walk-host');walkHost.hidden=true;
  let walker=null, walkRequest=0, walkMessageKind='';
  function closeWalk(){
    ++walkRequest;
    const previous=walker;walker=null;
    previous?.destroy();walkHost.replaceChildren();walkHost.hidden=true;
    frame.hidden=false;assists.hidden=false;walkButton.hidden=false;walkButton.disabled=false;
    walkButton.setAttribute('aria-expanded','false');walkMessageKind='';walkMessage.hidden=true;
    if(alive){draw();walkButton.focus({preventScroll:true});}
  }
  walkButton.setAttribute('aria-expanded','false');
  walkButton.onclick=async()=>{
    if(walker||walkButton.disabled)return;
    const token=++walkRequest;
    walkButton.disabled=true;walkMessageKind='loading';setWalkLabels();
    try{
      const {attachWalk}=await import('./walk.js');
      if(!alive||token!==walkRequest)return;
      walkHost.hidden=false;
      const created=await attachWalk(walkHost,{...state,state:{...state},onInspect:id=>onInspect?.(id),onClose:closeWalk});
      if(!alive||token!==walkRequest){created?.destroy();return;}
      if(!created)throw Error('Walk unavailable');
      walker=created;frame.hidden=true;assists.hidden=true;walkButton.hidden=true;
      walkButton.setAttribute('aria-expanded','true');walkMessageKind='';
      walkHost.querySelector('button, [tabindex]')?.focus({preventScroll:true});
    }catch{
      if(!alive||token!==walkRequest)return;
      walker?.destroy();walker=null;walkHost.replaceChildren();walkHost.hidden=true;
      walkMessageKind='unavailable';walkButton.disabled=false;
    }
    setWalkLabels();
  };
  function setWalkLabels(){
    walkButton.textContent=text('تجوّل بحرية','Walk through the room');
    walkMessage.textContent=walkMessageKind==='loading'?text('جارٍ فتح التجوّل…','Opening the walk…'):
      walkMessageKind==='unavailable'?text('تعذّر فتح التجوّل. زوايا الغرفة متاحة للتفحّص.','The walk could not be opened. You can inspect all objects from the fixed viewpoints.'):'';
    walkMessage.hidden=!walkMessageKind;
  }
  const status=node('p','room03-image-status');status.setAttribute('role','status');
  const retry=node('button','room03-view-retry');retry.type='button';retry.hidden=true;
  field.append(canvas,pins,layer);frame.append(field,caption);root.append(frame,assists,status,retry,walkButton,walkMessage,walkHost);host.replaceChildren(root);
  const cached=new Map();
  function allowPlates(){
    if(state.quality!=='auto')return state.quality!=='low';
    const connection=navigator.connection;
    return !connection?.saveData && !['slow-2g','2g'].includes(connection?.effectiveType);
  }
  function canvasWidth(){
    if(!allowPlates())return 640;
    return state.quality==='medium'||(state.quality==='auto'&&field.clientWidth<600)?768:1120;
  }
  function imageFor(file){
    if(!file)return null;
    let entry=cached.get(file);
    if(entry)return entry;
    const image=new Image();entry={image,status:'loading'};cached.set(file,entry);
    image.onload=()=>{entry.status='ready';if(alive)draw();};
    image.onerror=()=>{entry.status='failed';if(alive)draw();};
    image.src=new URL('art/'+file,import.meta.url).href;
    return entry;
  }
  retry.onclick=()=>{
    for(const [key,entry] of cached)if(entry.status==='failed')cached.delete(key);
    draw();
  };
  const offsets={tickets:[-.05,-.12],drawer:[.06,.12],cabinet:[-.02,-.12],wall:[-.13,-.13],projector:[.11,.09],
    door:[.02,.13],panel:[-.02,-.13],box:[.01,.13]};
  let displayed=fallbackSpots.archive;
  function markHotspots(coords){
    displayed=coords;
    const w=field.clientWidth,h=field.clientHeight;
    for(const b of layer.children){
      const id=b.dataset.roomHotspot,[x,y]=coords[id], [dx,dy]=offsets[id];
      const pin=pins.querySelector('[data-room-pin="'+id+'"]');
      pin.style.left=(x*100)+'%';pin.style.top=(y*100)+'%';
      const halfW=b.offsetWidth/2,halfH=b.offsetHeight/2;
      const narrow=w<550;
      const px=Math.max(halfW+2,Math.min(w-halfW-2,x*w+dx*(narrow?w:175)));
      const py=Math.max(halfH+2,Math.min(h-halfH-2,y*h+dy*(narrow?h:145)));
      b.style.left=px+'px';b.style.top=py+'px';
    }
  }
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
    if(!alive||walker||!field.clientWidth)return;
    if(canvas.width!==canvasWidth())draw();
    else markHotspots(displayed);
  }):null;
  resize?.observe(field);
  field.onclick=event=>{
    if(skipTap){skipTap=false;return;}
    if(event.target.closest('button'))return;
    const rect=field.getBoundingClientRect();
    let closest=null,limit=22;
    for(const [id,[x,y]] of Object.entries(displayed)){
      const distance=Math.hypot(event.clientX-rect.left-x*rect.width,event.clientY-rect.top-y*rect.height);
      if(distance<limit){limit=distance;closest=id;}
    }
    if(closest)onInspect?.(closest);
  };
  function draw(){
    if(walker)return;
    const enlarged=allowPlates(), target=plateFiles[state.view];
    const variant=enlarged&&activeVariant(state.view,state)?imageFor(variantFiles[state.view]):null;
    const base=enlarged&&(!variant||variant.status==='failed'||cached.has(target))?imageFor(target):null;
    const shown=variant?.status==='ready'?variant:base?.status==='ready'?base:null;
    const width=canvasWidth();
    if(canvas.width!==width){canvas.width=width;canvas.height=width*9/16;}
    try{availableCanvas=paintRoom(canvas,state.view,state,shown?.image,shown===variant&&!!shown);}
    catch{availableCanvas=false;}
    layer.dataset.picture=shown?'plate':'drawing';
    canvas.hidden=!availableCanvas;applyBrightness();
    root.dataset.roomView=state.view;root.dataset.roomDetail=shown?'plate':'drawing';
    root.dataset.roomPlate=shown===variant&&shown?variantFiles[state.view]:shown?target:'';
    root.dataset.drawerOpen=String(state.drawerOpen);root.dataset.doorOpen=String(state.doorOpen);root.dataset.projectorOn=String(state.projectorOn);
    markHotspots(shown?locations[state.view]:fallbackSpots[state.view]);
    let feedback='';
    const failed=(!shown&&base?.status==='failed')||variant?.status==='failed';
    if(!availableCanvas)feedback=text('الرسم غير متاح. يمكنك تفحّص كل غرض بأزراره.','The drawing is unavailable. You can inspect every object with its button.');
    else if(failed)feedback=text('تعذّر تحميل تفاصيل المشهد. الرسم الخفيف وأزرار التفحّص متاحة.','Scene detail could not be loaded. The lightweight view and inspection buttons are available.');
    status.textContent=feedback;status.hidden=!feedback;retry.hidden=!failed;retry.textContent=text('أعد تحميل تفاصيل المشهد','Retry scene detail');
  }
  function render(){
    root.dir=state.lang==='en'?'ltr':'rtl';root.lang=state.lang;setWalkLabels();
    walker?.update({...state});
    for(const b of controls){
      const v=b.dataset.roomView;b.textContent=text(...names[v]);b.setAttribute('aria-pressed',String(state.view===v));
    }
    directions.setAttribute('aria-label',text('زوايا الغرفة','Room viewpoints'));
    settingsLabel.textContent=text('إعدادات المشهد','Scene settings');
    brightnessName.textContent=text('سطوع المشهد','Scene brightness');
    field.setAttribute('aria-label',text('المشهد؛ استخدم السهمين الأيمن والأيسر لتغيير الزاوية.','Room view; use the left and right arrow keys to change viewpoint.'));
    help.textContent=text('اختر زاوية من الأزرار أو اسحب أفقيًا على المشهد. بلوحة المفاتيح، انتقل إلى المشهد ثم استخدم السهمين أو A وD.',
      'Choose a viewpoint or swipe horizontally across the scene. With the view focused, use the arrow keys or A and D.');
    labelText.textContent=text('جودة المشهد','Scene quality');quality.value=state.quality;
    for(const o of quality.options)o.textContent=text(...qualityNames[o.value]);
    if(priorView!==state.view){
      layer.replaceChildren();pins.replaceChildren();
      for(const id of Object.keys(locations[state.view])){
        const pin=node('i','room03-pin');pin.dataset.roomPin=id;pins.append(pin);
        const b=node('button','room03-hotspot');b.type='button';b.dataset.roomHotspot=id;
        b.append(node('span'));b.onclick=()=>onInspect?.(id);layer.append(b);
      }
      priorView=state.view;
    }
    const viewName=text(...names[state.view]);
    layer.setAttribute('aria-label',text('تفحّص المشهد: ','Inspect this view: ')+viewName);
    for(const b of layer.children){
      const label=text(...names[b.dataset.roomHotspot]);b.lastChild.textContent=label;
      b.setAttribute('aria-label',text('تفحّص ','Inspect ')+label);b.dir=root.dir;
    }
    const setting=state.view==='archive'?(state.drawerOpen?text('الدرج مفتوح.','The drawer is open.'):text('الدرج مغلق.','The drawer is closed.')):
      state.view==='exit'?(state.doorOpen?text('الباب مفتوح.','The door is open.'):text('الباب مغلق.','The door is closed.')):
      state.projectorOn?text('ضوء جهاز العرض على الجدار.','The projector lights the wall.'):text('جهاز العرض مطفأ.','The projector is off.');
    canvas.setAttribute('aria-label',viewName+' · '+setting);caption.textContent=setting;
    draw();
  }
  function update(props={}){
    if(!alive)return;
    const previous={...state};
    if(props.lang==='ar'||props.lang==='en')state.lang=props.lang;
    if(views.includes(props.view)||Object.hasOwn(alias,props.view))state.view=alias[props.view]||props.view;
    if(validQuality(props.quality))state.quality=props.quality;
    if(Number.isInteger(props.brightness)&&props.brightness>=70&&props.brightness<=140)state.brightness=props.brightness;
    for(const key of ['drawerOpen','doorOpen','projectorOn'])if(typeof props[key]==='boolean')state[key]=props[key];
    if(typeof props.onInspect==='function')onInspect=props.onInspect;
    if(typeof props.onViewChange==='function')onViewChange=props.onViewChange;
    if(typeof props.onQualityChange==='function')onQualityChange=props.onQualityChange;
    if(typeof props.onBrightnessChange==='function')onBrightnessChange=props.onBrightnessChange;
    if(!priorView||Object.keys(state).some(key=>previous[key]!==state[key]))render();
  }
  update(initial);
  return {
    update,
    focus(id){
      if(!alive)return false;
      const view=viewFor(id);if(!view)return false;
      if(walker)closeWalk();
      if(state.view!==view){state.view=view;render();onViewChange?.(view);}
      layer.querySelector('[data-room-hotspot="'+id+'"]').focus();
      return true;
    },
    destroy(){
      alive=false;++walkRequest;
      const priorWalker=walker;walker=null;priorWalker?.destroy();
      for(const {image} of cached.values()){image.onload=null;image.onerror=null;}
      resize?.disconnect();field.onclick=null;field.onkeydown=null;
      field.onpointerdown=null;field.onpointerup=null;field.onpointercancel=null;
      cached.clear();onInspect=null;onViewChange=null;onQualityChange=null;onBrightnessChange=null;root.remove();
    },
    get view(){return state.view;},
    get quality(){return state.quality;},
    get brightness(){return state.brightness;},
  };
}
