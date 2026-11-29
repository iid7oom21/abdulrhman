import {mount,element as el,action,link} from '../night-shell.js';
import {download} from '../night-store.js';
import {COLUMNS,ROWS,ENTRANCE,EXIT,newRoom,obstacleAt,paint,step,undo,complete,validPaintPlan} from './paint-room-rules.js';

const activity='ink-paint-room';
const title=['الغرفة التي تظهر بالطلاء','The Room Beneath the Paint'];
const paperWidth=900, paperHeight=600, cellSize=150;
const plateURL=new URL('../assets/folio-paint-room.svg',import.meta.url);
const arabicDigits=new Intl.NumberFormat('ar-u-nu-arab');
const arabicPlurals=new Intl.PluralRules('ar');
const arabicSteps=count=>arabicDigits.format(count)+(arabicPlurals.select(count)==='few'?' خطوات':' خطوة');
const centre=cell=>[(cell%COLUMNS+.5)*cellSize,(Math.floor(cell/COLUMNS)+.5)*cellSize];
let plan,mode='brush',feedback={kind:'start'},saved=false,needsRepair=false;

// The same indexed brush footprints are used for rendering and re-opening a plan.
function brushMark(ctx,cell) {
  const [x,y]=centre(cell);
  ctx.save();ctx.translate(x,y);ctx.rotate((cell%5-2)*.065);
  ctx.fillStyle='#000';
  ctx.beginPath();ctx.ellipse(0,0,87,76,0,0,Math.PI*2);ctx.fill();
  for(let i=0;i<8;i++){
    const edge=(i-4)*17, length=Math.sqrt(Math.max(0,1-(edge/80)**2))*86;
    ctx.fillRect(-length-6,edge,length*2+11,3);
  }
  ctx.restore();
}
function drawPlan(canvas,plate,veil) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#c8baa0';ctx.fillRect(0,0,w,h);
  if(plate.complete && plate.naturalWidth)ctx.drawImage(plate,0,0,w,h);
  else {
    for(let cell=0;cell<COLUMNS*ROWS;cell++){
      const [x,y]=centre(cell);
      ctx.strokeStyle='#9e9176';ctx.strokeRect(x-75,y-75,150,150);
      const prop=obstacleAt(cell);
      if(!prop)continue;
      ctx.fillStyle='#695746';ctx.strokeStyle='#413d36';ctx.lineWidth=4;
      if(prop.id==='stool'){ctx.beginPath();ctx.arc(x,y,38,0,2*Math.PI);ctx.fill();ctx.stroke();}
      else{ctx.fillRect(x-50,y-42,100,84);ctx.strokeRect(x-50,y-42,100,84);}
    }
  }
  const mask=veil.getContext('2d');mask.globalCompositeOperation='source-over';
  mask.fillStyle='#f1ecdd';mask.fillRect(0,0,w,h);
  mask.globalCompositeOperation='destination-out';plan.painted.forEach(cell=>brushMark(mask,cell));
  ctx.drawImage(veil,0,0);
  const route=plan.path.map(centre);
  if(route.length>1){
    ctx.beginPath();route.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#f8eacd';ctx.lineWidth=14;ctx.stroke();
    ctx.strokeStyle='#9f4827';ctx.lineWidth=7;ctx.stroke();
  }
  const [endX,endY]=centre(EXIT);
  ctx.strokeStyle='#5a503a';ctx.lineWidth=5;ctx.strokeRect(endX-20,endY-25,40,50);
  const [x,y]=route.at(-1);
  ctx.fillStyle='#a2482e';ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#fff7d5';ctx.stroke();
}
function miniature(canvas) {
  try{
    const mini=document.createElement('canvas');mini.width=300;mini.height=200;
    const ctx=mini.getContext('2d');if(!ctx)return undefined;
    ctx.drawImage(canvas,0,0,300,200);return mini.toDataURL('image/jpeg',.73);
  }catch{return undefined;}
}

mount({id:activity,title,intro:[
  'مرّر فرشاة الطلاء على مخطّط الورشة. حين تعرف مكان الأثاث، ارسم طريقك من المدخل إلى شباك الضوء.',
  'Brush paint across the workshop plan. Once you know where the furniture stands, trace a route from the entrance to the light booth.'
],render(ui){
  const {t,root}=ui;
  if(!plan){
    const fromPiece=new URL(location.href).searchParams.has('piece');
    const readIssue=event=>{if(event.detail.reason==='read')needsRepair=true;};
    window.addEventListener('night:storage',readIssue);
    const stored=fromPiece?ui.editData:ui.load();
    window.removeEventListener('night:storage',readIssue);
    plan=validPaintPlan(stored)?stored:newRoom();
    if(plan.path.length>1)mode='route';
    if(stored && !validPaintPlan(stored)){needsRepair=!fromPiece;feedback={kind:'invalid'};}
    if(fromPiece && !stored)feedback={kind:'missing'};
    else if(complete(plan)){feedback={kind:'complete'};mode='route';}
  }
  let alive=true, pendingImport=0;
  const numerals=ui.lang==='ar'?arabicDigits:new Intl.NumberFormat('en');
  const num=n=>numerals.format(n);
  const coords=cell=>t('صف ','row ')+num(Math.floor(cell/COLUMNS)+1)+t('، عمود ',', column ')+num(cell%COLUMNS+1);
  const cellName=cell=>cell===ENTRANCE?t('المدخل','entrance'):cell===EXIT?t('شباك الضوء','light booth'):
    !plan.painted.includes(cell)?t('ورق أبيض','unpainted paper'):
    obstacleAt(cell)?t(...obstacleAt(cell).name):t('أرض مفتوحة','walkable floor');
  const plate=new Image();plate.decoding='async';
  const workspace=el('section',null,'paint-workspace');workspace.dataset.paintRoom='';
  const figure=el('figure',null,'paint-desk'), map=el('div',null,'paint-map'), canvas=el('canvas');
  canvas.width=paperWidth;canvas.height=paperHeight;canvas.setAttribute('aria-hidden','true');
  const hasCanvas=Boolean(canvas.getContext('2d')),veil=document.createElement('canvas');
  veil.width=paperWidth;veil.height=paperHeight;
  const grid=el('div',null,'paint-cells');grid.setAttribute('role','group');grid.setAttribute('aria-label',t('مخطط الغرفة','Room plan'));
  const counts=el('figcaption',null,'paint-metric');
  const fallback=el('p',t('تظهر مواضع الأثاث في الرسم التخطيطي.','The schematic shows the positions of the furnishings.'));
  const retry=action(t('أعد تحميل رسمة الورشة','Retry workshop illustration'),()=>{fallback.hidden=true;plate.src=plateURL.href;});
  fallback.append(' ',retry);fallback.hidden=true;
  map.append(canvas,grid);figure.append(map,counts,fallback);
  const panel=el('div',null,'paint-console'),modes=el('div',null,'paint-row');
  const heading=el('h2',t('ورشة شباك الضوء','The light-booth workshop'),'paint-heading');
  const toolButtons=['brush','route'].map(key=>{
    const b=action(key==='brush'?t('اكشف بالفرشاة','Reveal with the brush'):t('ارسم مسارك','Trace your route'),()=>{
      mode=key;feedback={kind:complete(plan)?'complete':'start'};refresh();
    });b.dataset.paintMode=key;modes.append(b);return b;
  });
  const status=el('p',null,'paint-status');status.setAttribute('role','status');status.dataset.paintResult='';
  function command(name,label,fn){
    const b=action(t(...label),fn);b.dataset.paint=name;return b;
  }
  const editRow=el('div',null,'paint-row');
  const back=command('undo',['تراجع خطوة','Undo last mark or step'],()=>{commit(undo(plan,mode),{kind:'undo'});});
  const newRoute=command('new-route',['جرّب طريقًا آخر','Try another route'],()=>{
    mode='route';commit({...plan,path:[ENTRANCE]},{kind:'restart'});
  });
  const reset=command('reset',['ابدأ بورقة بيضاء','Start on fresh paper'],()=>{
    mode='brush';saved=false;plan=newRoom();feedback={kind:'start'};
    if(needsRepair){needsRepair=!ui.replaceDraft(plan);}else ui.save(plan);
    refresh();
  });
  editRow.append(back,newRoute,reset);
  const files=el('div',null,'paint-row');
  const save=command('save',['احفظ مخططي في الدفتر','Keep my plan'],()=>{
    const item=ui.savePiece({title:t(...title),type:'paint-room-plan',data:plan,thumbnail:miniature(canvas)});
    if(item){saved=true;refresh();}
  });
  const exportButton=command('download',['نزّل المخطط JSON','Download plan JSON'],async()=>{
    try{
      const {portableWork}=await import('../work-file.js');
      if(!alive)return;
      const packet=portableWork({activity,title:t(...title),type:'paint-room-plan',data:plan});
      if(!packet)throw new Error('settings');
      download('raven-paint-room.json',packet);
    }catch{if(alive){feedback={kind:'file-error'};refresh();}}
  });
  files.append(save,exportButton);
  const label=el('label',t('افتح مخطط طلاء محفوظًا','Open a saved paint plan'),'paint-file');
  const file=el('input');file.type='file';file.accept='.json,application/json';file.dataset.paint='import';label.append(file);
  file.onchange=async()=>{
    const request=++pendingImport,chosen=file.files?.[0];if(!chosen)return;
    let imported;
    try{
      const {MAX_FILE_BYTES,readWork}=await import('../work-file.js');
      if(chosen.size<=MAX_FILE_BYTES){
        const piece=readWork(await chosen.text());
        if(piece.activity===activity && piece.type==='paint-room-plan')imported=piece.data;
      }
    }catch{/* Validation errors are reported without replacing the working plan. */}
    if(!alive || request!==pendingImport)return;
    if(imported){mode=complete(imported)?'route':'brush';commit(imported,{kind:complete(imported)?'complete':'imported'});}
    else{feedback={kind:'invalid'};refresh();}
    file.value='';
  };
  const guide=el('details',null,'paint-guide'), summary=el('summary',t('اقرأ المخطّط نصيًا','Read the floor plan'));
  const rows=el('ul');guide.append(summary,rows);
  const backLink=link(t('برنامج ليالي الحبر','Ink Nights programme'),ui.url('ink-studio.html'));
  panel.append(heading,modes,status,editRow,guide,files,label,backLink);workspace.append(figure,panel);root.append(workspace);

  function commit(next,info) {
    plan=next;saved=false;feedback=info;
    if(!needsRepair)ui.save(plan);
    refresh();
  }
  function use(cell) {
    if(mode==='brush'){
      const next=paint(plan,cell);
      if(next===plan){feedback={kind:'examined',cell};refresh();return;}
      commit(next,{kind:'revealed',cell});
    }else{
      const result=step(plan,cell);
      if(result.plan===plan){feedback={kind:result.kind,cell};refresh();return;}
      commit(result.plan,{kind:result.kind,cell});
      if(result.kind==='complete'){
        const moves=plan.path.length-1;
        ui.recordEvent({ar:'وصل الزائر إلى شباك الضوء في '+arabicSteps(moves)+'.',en:'The light booth was reached in '+moves+' steps.',data:{steps:moves}});
      }
    }
  }
  const cells=[];
  for(let cell=0;cell<COLUMNS*ROWS;cell++){
    const b=action('',()=>use(cell),'paint-cell');b.dataset.paintCell=cell;
    b.append(el('span',num(cell+1)));grid.append(b);cells.push(b);
  }
  let brushing=false, last=-1;
  function sweep(event){
    if(!brushing || mode!=='brush')return;
    const under=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-paint-cell]');
    if(!under || !grid.contains(under))return;
    const cell=Number(under.dataset.paintCell);
    if(cell!==last){last=cell;if(!plan.painted.includes(cell))use(cell);}
  }
  grid.onpointerdown=e=>{if(!e.isPrimary || e.button!==0 || mode!=='brush')return;brushing=true;last=-1;sweep(e);};
  grid.onpointermove=e=>{if(e.buttons===1)sweep(e);};
  const stopBrush=()=>{brushing=false;last=-1;};
  window.addEventListener('pointerup',stopBrush);window.addEventListener('pointercancel',stopBrush);
  grid.onkeydown=e=>{
    const b=e.target.closest('[data-paint-cell]');if(!b)return;
    const n=Number(b.dataset.paintCell),col=n%COLUMNS;
    const next={ArrowLeft:col>0?n-1:n,ArrowRight:col<COLUMNS-1?n+1:n,
      ArrowUp:Math.max(n-COLUMNS,col),ArrowDown:Math.min(n+COLUMNS,(ROWS-1)*COLUMNS+col)}[e.key];
    if(next===undefined)return;e.preventDefault();cells[next].focus();
  };
  function message(){
    const cell=feedback.cell;
    switch(feedback.kind){
      case 'complete':{
        const moves=plan.path.length-1;
        return t('وصلت إلى شباك الضوء بعد '+arabicSteps(moves)+'. المسار المرسوم هو طريقك.',
          'You reached the light booth in '+moves+' steps. The drawn line follows your actual route.');
      }
      case 'blocked':return t('اعترضك ','Your route meets ')+cellName(cell)+t('. مكانك لم يتغيّر.','. You are still on your previous square.');
      case 'distant':return t('اختر خانة تلامس مكانك من أحد جوانبه.','Choose a square sharing an edge with your position.');
      case 'unseen':return t('ما زالت الخانة مغطاة. اكشفها بالفرشاة قبل العبور.','That square is still covered. Brush it before crossing.');
      case 'visited':return t('مررت بهذه الخانة. يمكنك التراجع لتغيير الطريق.','Your line already crosses that square. Undo a step to change direction.');
      case 'finished':return t('وصلت إلى الشباك. جرّب طريقًا آخر أو احتفظ بالمخطط.','You reached the booth. Try another route or keep the plan.');
      case 'examined':case 'revealed':return coords(cell)+' · '+cellName(cell);
      case 'step':return t('موقعك الآن ','You are now at ')+coords(cell)+'.';
      case 'restart':return t('عدت إلى المدخل وبقي الطلاء في مكانه.','Back at the entrance. Your paint is still on the plan.');
      case 'undo':return t('استعدت الحالة السابقة.','The preceding state has been restored.');
      case 'invalid':return t('تعذّر فتح المخطط. اختر ملف JSON مصدّرًا من هذه الغرفة.','This plan could not be opened. Choose a JSON file exported from this room.');
      case 'file-error':return t('تعذّر إنشاء الملف. ما زال مخطّطك مفتوحًا، ويمكنك إعادة التنزيل.','The file could not be created. Your plan is still open and you can retry the download.');
      case 'missing':return t('هذه القطعة غير موجودة على الجهاز. يمكنك العمل من ورقة جديدة.','This piece is missing on this device. You can begin on a fresh sheet.');
      case 'imported':return t('فُتح مخطط الطلاء.','The paint plan is open.');
      default:return mode==='brush'?t('اكشف الأرض حول المدخل في الخانة ١٩. تستطيع المسح بإصبعك أو اختيار خانة.','Brush the floor around the entrance in square 19. Swipe or select a square.')
        :t('اختر خانة مكشوفة بجانب موقعك واتجه نحو شباك الضوء في الخانة ٦.','Choose a revealed square beside you and walk towards the light booth in square 6.');
    }
  }
  function refresh() {
    grid.dataset.mode=mode;
    workspace.dataset.painted=plan.painted.length;workspace.dataset.position=plan.path.at(-1);
    toolButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.paintMode===mode)));
    cells.forEach((b,i)=>{
      b.dataset.painted=plan.painted.includes(i);b.setAttribute('aria-label',num(i+1)+' · '+coords(i)+' · '+cellName(i));
      if(i===plan.path.at(-1))b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      if(!hasCanvas && plan.painted.includes(i))b.dataset.fallback=obstacleAt(i)?'prop':'floor';else delete b.dataset.fallback;
    });
    drawPlan(canvas,plate,veil);
    counts.textContent=t('خانات مكشوفة ','Squares revealed ')+num(plan.painted.length)+' / '+num(COLUMNS*ROWS)+t(' · خطوات الطريق ',' · Route steps ')+num(plan.path.length-1);
    status.dataset.kind=feedback.kind;status.textContent=message();
    back.disabled=undo(plan,mode)===plan;newRoute.disabled=plan.path.length===1;save.disabled=saved || plan.painted.length===1;
    rows.replaceChildren(...Array.from({length:ROWS},(_,r)=>el('li',t('صف ','Row ')+num(r+1)+' — '+
      cells.slice(r*COLUMNS,(r+1)*COLUMNS).map((_,c)=>num(r*COLUMNS+c+1)+' '+cellName(r*COLUMNS+c)).join(t('، ','; ')))));
  }
  plate.onload=()=>{if(alive){fallback.hidden=true;drawPlan(canvas,plate,veil);}};
  plate.onerror=()=>{if(alive){fallback.hidden=false;drawPlan(canvas,plate,veil);}};
  plate.src=plateURL.href;
  refresh();
  return ()=>{alive=false;plate.onload=null;plate.onerror=null;window.removeEventListener('pointerup',stopBrush);window.removeEventListener('pointercancel',stopBrush);};
}});
