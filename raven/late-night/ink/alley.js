import {mount, element as el, action, link} from '../night-shell.js';
import {download,nowId} from '../night-store.js';
import {WIDTH, HEIGHT, CINEMA, SQUARE, createSession, edit, configure, undo,
  inspectPlan, setHouse, validAlleyPlan, openPlan} from './alley-rules.js';
import {drawAlley} from './alley-art.js';

const activity = 'ink-alley';
const type = 'alley-plan';
const title = ['ابنِ زقاقًا ينشئ تفاصيله','Build a coastal alley'];
let session, selected = 6, height = 2, message = '', confirmedPiece = '', repairDraft = false;
let completedEvent = false, seaCompleteEvent = false;
let detached = new URL(location.href).searchParams.has('piece');

mount({id:activity, title,
  intro:['اختر قطعة أرض قرب السينما وابنِ عليها. يتغيّر شكل الزقاق مع كل جار جديد.',
    'Choose a plot near the cinema and build on it. Each new neighbour changes the street.'],
  render(ui) {
    const {t,root} = ui;
    if (!session) {
      const fromPiece = new URL(location.href).searchParams.has('piece');
      const onRead = event => {if (event.detail.reason==='read') repairDraft=true;};
      window.addEventListener('night:storage',onRead);
      const stored = fromPiece ? ui.editData : ui.load();
      window.removeEventListener('night:storage',onRead);
      if (validAlleyPlan(stored)) session=createSession(stored);
      else {
        session=createSession();
        if (stored) {message='invalid';repairDraft=!fromPiece;}
        else if (fromPiece) message='missing';
      }
    }
    let alive = true, importRequest = 0, renameStart = null;
    const numeric = new Intl.NumberFormat(ui.lang==='ar'?'ar-u-nu-arab':'en');
    const n = value => numeric.format(value);
    const address = cell => t('الخانة ','Plot ')+n(cell+1);
    const shell = el('section',null,'alley-work');
    const figure = el('figure',null,'alley-stage');
    const canvas = el('canvas');canvas.width=960;canvas.height=540;
    canvas.setAttribute('role','img');
    const caption = el('figcaption',null,'alley-caption');
    const fallback = el('p',t('تعذّر رسم اللقطة. يمكنك البناء من المخطّط، وقراءة الوصلات، وتنزيله بصيغة JSON.',
      'The drawing is unavailable. You can still build on the plan, read its connections and download it as JSON.'),'alley-caption');
    const squareSight=el('p',null,'alley-square-sight');
    squareSight.dataset.alleySquareSight='';squareSight.setAttribute('role','status');
    const marks=el('details',null,'alley-marks');
    marks.append(el('summary',t('ماذا أرى من الساحة؟','What can I see from the square?')));
    const markList=el('ul');marks.append(markList);
    figure.append(canvas, caption, squareSight, marks, fallback);
    const controls = el('div',null,'alley-controls');
    const board = el('div',null,'alley-board');board.dir='ltr';board.setAttribute('role','group');
    board.setAttribute('aria-label',t('خانات الأرض من الغرب إلى الشرق','Building plots from west to east'));
    const boardHeading = el('h2',t('مخطط الأرض','Plot plan'));
    const orientation = el('p',t('البحر عند الحافة العليا للمخطط.','The sea is at the top of the plan.'),'alley-note');
    function command(id, label, fn, cls) {
      const b=action(label,fn,cls);b.dataset.alley=id;return b;
    }
    function group(label, options, choose, attribute) {
      const box=el('fieldset',null,'alley-choice');
      box.append(el('legend',label));
      const buttons=options.map(([id,ar,en])=>{
        const b=action(t(ar,en),()=>choose(id));
        b.dataset[attribute]=id;box.append(b);return b;
      });
      return {box,buttons};
    }
    const cells=Array.from({length:WIDTH*HEIGHT},(_,i)=>{
      const b=action('',()=>{selected=i;message='';refresh();},'alley-cell');
      b.dataset.alleyCell=i;
      b.append(el('span',n(i+1),'alley-number'),el('span','','alley-cell-mark'));
      board.append(b);return b;
    });
    board.addEventListener('keydown',e=>{
      const cell=e.target.closest('[data-alley-cell]');if(!cell)return;
      const i=Number(cell.dataset.alleyCell), col=i%WIDTH, row=Math.floor(i/WIDTH);
      const d={ArrowRight:col<WIDTH-1?1:0,ArrowLeft:col>0?-1:0,
        ArrowDown:row<HEIGHT-1?WIDTH:0,ArrowUp:row>0?-WIDTH:0}[e.key];
      if(d===undefined)return;
      e.preventDefault();cells[i+d].focus();
    });
    function resetNotice() {
      if(confirmedPiece) ui.clearSavedNotice(confirmedPiece);
      confirmedPiece='';
    }
    function applyEdit(next, nextMessage) {
      if(next===session) return false;
      importRequest++;session=next;message=nextMessage;resetNotice();
      if(!detached&&!repairDraft)ui.save(session.plan);
      return true;
    }
    function change(next, nextMessage) {
      renameStart=null;
      if(applyEdit(next,nextMessage))refresh();
    }
    const heights=group(t('ارتفاع البيت','House height'),
      [[1,'طابق واحد','One storey'],[2,'طابقان','Two storeys']],
      value=>{height=value;message='';refresh();},'alleyHeight');
    const apply=command('build',t('ابنِ هنا','Build here'),()=>change(edit(session,selected,height),'built'),'alley-primary');
    const remove=command('delete',t('أزل البيت','Remove house'),()=>change(edit(session,selected,0),'removed'));
    const back=command('undo',t('تراجع','Undo'),()=>change(undo(session),'undone'));
    const editRow=el('div',null,'alley-actions');editRow.append(apply,remove,back);
    const preview=el('p',null,'alley-preview');preview.dataset.alleyPreview='';
    const live=el('p',null,'alley-output');live.setAttribute('role','status');live.dataset.alleyResult='';
    controls.append(boardHeading,orientation,board,heights.box,preview,editRow,live);

    const modes=group(t('طريقة البناء','Build mode'),
      [['free','بناء حر','Free build'],['commission','تكليف السينما','Cinema commission'],
       ['sea-view','ممرّ للبحر','A passage to the sea']],
      id=>change(configure(session,id==='sea-view'?{mode:id,camera:'square'}:{mode:id}),''),'alleyMode');
    const cameras=group(t('زاوية التصوير','Viewpoint'),
      [['quay','من الرصيف','From the quay'],['roof','من السطح','From the roof'],['square','من الساحة','From the square']],
      id=>change(configure(session,{camera:id}),''),'alleyCamera');
    const options=el('div',null,'alley-options');options.append(modes.box,cameras.box);
    const commission=el('section',null,'alley-commission');
    commission.append(el('h2',t('طلب السينما','The cinema’s commission')),el('p',
      t('ابنِ جسرًا علويًا بين بيتين. اترك ممرًا من السينما إلى الساحة، ومن الساحة إطلالة مفتوحة على البحر.',
        'Join two houses with an overhead bridge. Keep a walking route from the cinema to the square and a clear sea view from the square.')));
    const goal=el('p');goal.dataset.alleyGoal='';goal.setAttribute('role','status');commission.append(goal);

    const seaBrief=el('section',null,'alley-commission');
    seaBrief.append(el('h2',t('المدينة التي تترك ممرًا للبحر','A city that keeps the sea in view')),
      el('p',t('ابنِ بيتين على الأقل واترك ممرّ مشاة بين السينما والساحة. قف عند مصباح الساحة وانظر شمالًا. يجب أن تبقى العوّامة ذات المُعيّن في مرمى البصر.',
        'Build at least two houses and leave a footpath between the cinema and the square. Look north from the lantern on the square. Keep the diamond-topped buoy in sight.')));
    const seaGoal=el('p');seaGoal.dataset.alleySeaGoal='';seaGoal.setAttribute('role','status');seaBrief.append(seaGoal);

    const rules=el('details',null,'alley-details');
    rules.append(el('summary',t('كيف تتكوّن الشرفات والجسور؟','How do balconies and bridges form?')),
      el('p',t('تنفتح شرفة البيت ذي الطابقين إذا بقيت الخانة التي جنوبه فارغة. ويمتد جسر بين بيتين بطابقين إذا فصلت بينهما خانة فارغة واحدة على خط مستقيم.',
        'A two-storey house gains a balcony when its southern frontage is open. Two two-storey houses separated by one empty plot in a straight line gain an overhead bridge.')));
    const textMap=el('p');rules.append(textMap);
    const files=el('section',null,'alley-files');
    const name=el('input');name.type='text';name.maxLength=60;name.dir='auto';name.id='alley-name';
    const label=el('label',t('اسم الزقاق','Alley name'));label.htmlFor=name.id;
    name.value=session.plan.name;
    function updateName(){
      if(name.value===session.plan.name)return;
      // Preserve one undo point across a focused typing session. The input
      // keeps its native caret, selection, spaces and composition as it edits.
      const start=renameStart || session;
      const next=configure(start,{name:name.value});
      if(next.plan.name!==name.value || !applyEdit(next,''))return;
      renameStart=start;
      back.disabled=!session.history.length;keep.disabled=!session.plan.cells.some(Boolean);
      live.textContent='';live.hidden=true;
    }
    name.addEventListener('input',updateName);
    name.addEventListener('change',updateName);
    name.addEventListener('blur',()=>{
      renameStart=null;
      if(name.value!==session.plan.name)name.value=session.plan.name;
    });
    const named=el('div',null,'alley-name');named.append(label,name);
    function cleanFrame(width) {
      const image=el('canvas');image.width=width;image.height=width*9/16;
      return drawAlley(image,session.plan)?image:null;
    }
    function piece(){
      return {activity,type,title:session.plan.name.trim() || t('زقاق السينما','Cinema alley'),data:session.plan};
    }
    function savePlan(){
      updateName();
      const thumbnail=cleanFrame(320)?.toDataURL('image/webp',.75);
      const accepted=ui.savePiece({...piece(),thumbnail});
      if(accepted){confirmedPiece=accepted.id;message='saved';refresh();}
      return accepted?.id;
    }
    const keep=command('save',t('احفظ في دفتر أعمالي','Save to my portfolio'),savePlan);
    const studio=command('studio',t('احفظ الزقاق وعاين لقطته للاستوديو','Save the alley and frame it for Studio'),()=>{
      updateName();
      const source=confirmedPiece || new URL(location.href).searchParams.get('piece');
      const item=source && ui.pieces().find(p=>p.id===source && p.activity===activity && p.type===type);
      const existing=item?.data;
      const unchanged=validAlleyPlan(existing) && existing.mode===session.plan.mode && existing.camera===session.plan.camera &&
        existing.name===session.plan.name && existing.cells.every((height,i)=>height===session.plan.cells[i]);
      const id=unchanged?source:savePlan();
      if(id){location.assign(ui.url('idea-to-studio.html?piece='+encodeURIComponent(id)));return;}
      shotFile.hidden=false;shotFile.focus();
    });
    const shotFile=command('scene-file',t('نزّل لقطة الاستوديو من هذا المخطّط','Download a Studio scene from this plan'),async()=>{
      const current=piece();
      try{
        const {captureTown,townFile}=await import('./alley-shot.js');
        if(!alive)return;
        const scene=captureTown(current.data,ui.lang);
        if(!scene)throw new Error('capture');
        const board={version:1,id:nowId(),name:current.title,source:{kind:'alley',piece:null},scenes:[scene]};
        download('raven-coastal-scene.json',townFile(board));
      }catch{if(alive){message='file-error';refresh();}}
    });
    shotFile.hidden=true;
    const png=command('png',t('نزّل اللقطة PNG','Download still PNG'),()=>{
      updateName();
      const frame=cleanFrame(960);
      if(!frame){message='no-drawing';refresh();return;}
      frame.toBlob(blob=>{
        if(!alive)return;
        if(blob)download('raven-alley.png',blob,'image/png');
        else{message='file-error';refresh();}
      },'image/png');
    });
    const packet=command('json',t('نزّل المخطّط JSON','Download plan JSON'),async()=>{
      updateName();
      try{
        const {portableWork}=await import('../work-file.js');
        if(!alive)return;
        const exported=portableWork(piece());if(!exported)throw Error('invalid');
        download('raven-alley.json',exported);
      } catch {if(alive){message='file-error';refresh();}}
    });
    const fileLabel=el('label',t('افتح مخطّط JSON','Open a JSON plan'),'alley-import');
    const file=el('input');file.type='file';file.accept='.json,application/json';file.dataset.alley='import';
    fileLabel.append(el('small',t('يُفتح الملف للعمل عليه منفصلًا. يمكنك التراجع للعودة إلى الرسم المفتوح.',
      'The file opens separately. Use Undo to return to the current drawing.')),file);
    file.addEventListener('change',async()=>{
      const token=++importRequest, input=file.files?.[0];if(!input)return;
      try{
        const {readWork,MAX_FILE_BYTES}=await import('../work-file.js');
        if(input.size>MAX_FILE_BYTES)throw Error('size');
        const data=readWork(await input.text());
        if(data.activity!==activity||!validAlleyPlan(data.data))throw Error('activity');
        if(!alive||token!==importRequest)return;
        const previous=configure(session,{name:name.value});
        renameStart=null;session=openPlan(previous,data.data);detached=true;resetNotice();name.value=session.plan.name;
        message='opened';
      }catch{if(alive&&token===importRequest)message='invalid';}
      if(alive&&token===importRequest){file.value='';refresh();}
    });
    const reset=command('reset',t('ابدأ زقاقًا جديدًا','Start a new alley'),()=>{
      importRequest++;renameStart=null;session=createSession();selected=6;height=2;name.value='';message='fresh';resetNotice();
      if(!detached){if(repairDraft)repairDraft=!ui.replaceDraft(session.plan);else ui.save(session.plan);}
      completedEvent=false;seaCompleteEvent=false;refresh();cells[selected].focus();
    });
    const fileActions=el('div',null,'alley-actions');fileActions.append(keep,studio,shotFile,png,packet);
    files.append(named,fileActions,fileLabel,reset,link(t('العودة إلى ليالي الحبر','Back to Ink Nights'),ui.url('ink-studio.html')));
    shell.append(figure,controls,options,commission,seaBrief,rules,files);root.append(shell);

    function cellKind(i){
      if(i===CINEMA)return t('السينما','cinema');
      if(i===SQUARE)return t('الساحة','square');
      return [t('أرض فارغة','empty plot'),t('بيت بطابق','one-storey house'),t('بيت بطابقين','two-storey house')][session.plan.cells[i]];
    }
    function refresh(){
      const plan=session.plan, actual=inspectPlan(plan);
      name.value=plan.name;
      const blocked=selected===CINEMA||selected===SQUARE;
      const proposal=setHouse(plan,selected,height);
      const measured=inspectPlan(proposal);
      const drawn=drawAlley(canvas,plan,selected);
      canvas.hidden=!drawn;fallback.hidden=drawn;
      const facts=t('بيوت ','Houses ')+n(actual.houses)+' · '+t('شرفات ','Balconies ')+n(actual.balconies.length)+' · '+t('جسور ','Bridges ')+n(actual.bridges.length);
      const inSquare=plan.camera==='square';
      caption.textContent=inSquare?t('من مصباح الساحة نحو البحر','Looking out to sea from the square lantern'):facts;
      const buoy=actual.blockedSight===null?t('تظهر العوّامة ذات المُعيّن أمامك.','The diamond-topped buoy is visible straight ahead.'):
        t('يحجب بيت ', 'The house on ')+address(actual.blockedSight)+t(' العوّامة أمامك.',' hides the buoy straight ahead.');
      squareSight.hidden=marks.hidden=!inSquare;
      squareSight.dataset.blocker=actual.blockedSight??'';
      squareSight.textContent=buoy;
      const markNames={sail:t('صاري الشراع شرقًا','Sail mast to the east'),buoy:t('العوّامة أمامك','Buoy straight ahead'),light:t('ضوء الفنار غربًا','Lighthouse lamp to the west')};
      markList.replaceChildren(...actual.views.map(({id,blocker})=>el('li',markNames[id]+' · '+(blocker===null?t('ظاهر','Visible'):t('يحجبه البيت في ','Hidden by the house on ')+address(blocker)))));
      canvas.setAttribute('aria-label',inSquare?caption.textContent+'. '+buoy:t('مجسّم الزقاق. ','Alley model. ')+facts);
      cells.forEach((b,i)=>{
        b.dataset.level=plan.cells[i];b.dataset.kind=i===CINEMA?'cinema':i===SQUARE?'square':'plot';
        b.setAttribute('aria-label',address(i)+' · '+cellKind(i));
        b.setAttribute('aria-pressed',String(i===selected));
        b.lastChild.textContent=i===CINEMA?t('سينما','Film'):i===SQUARE?t('ساحة','Sq.'):['·','▰','▰▰'][plan.cells[i]];
      });
      for(const b of heights.buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.alleyHeight)===height));
      for(const b of modes.buttons)b.setAttribute('aria-pressed',String(b.dataset.alleyMode===plan.mode));
      for(const b of cameras.buttons)b.setAttribute('aria-pressed',String(b.dataset.alleyCamera===plan.camera));
      apply.disabled=blocked||proposal===plan;remove.disabled=blocked||!plan.cells[selected];back.disabled=!session.history.length;
      keep.disabled=!!confirmedPiece||!actual.houses;studio.disabled=!actual.houses;shotFile.disabled=!actual.houses;png.disabled=!drawn;
      if(blocked)preview.textContent=address(selected)+' · '+cellKind(selected)+t('، مكان عام يبقى مفتوحًا.',' is public and stays open.');
      else preview.textContent=address(selected)+' · '+cellKind(selected)+t(' ← بعد البناء: شرفات ',' → after building: balconies ')+n(measured.balconies.length)+t('، جسور ',', bridges ')+n(measured.bridges.length)+'.';
      if(plan.mode==='sea-view' && !blocked && proposal!==plan && measured.blockedSight!==actual.blockedSight)
        preview.textContent+=' '+t('سيحجب هذا البيت عوّامة المرفأ.','This house would screen the harbour buoy.');
      const messages={
        built:t('بنيت في ','You built on ')+address(selected)+'. '+facts,
        removed:t('أزلت البيت من ','You removed the house from ')+address(selected)+'. '+facts,
        undone:t('عادت آخر حالة للزقاق.','The preceding plan is back.'), opened:t('فُتح المخطّط للتعديل.','The plan is open for editing.'),
        fresh:t('أرض جديدة جاهزة للبناء.','A fresh site is ready to build.'),
        saved:t('حُفظ الزقاق في دفتر أعمالك.','The alley was saved to your portfolio.'),
        invalid:t('تعذّرت قراءة المخطّط. يمكنك البناء هنا أو فتح نسخة JSON من هذه الورشة.','This plan could not be read. You can build here or open a JSON file from this workshop.'),
        missing:t('تعذّر العثور على القطعة في هذا الجهاز.','This piece could not be found on this device.'),
        'file-error':t('تعذّر إنشاء الملف. ما زال مخطّطك مفتوحًا.','The file could not be made. Your plan is still open.'),
        'no-drawing':t('تعذّر رسم اللقطة. المخطّط النصّي متاح.','The still could not be drawn. The text plan is available.')
      };
      live.textContent=messages[message]||'';live.hidden=!live.textContent;
      commission.hidden=plan.mode!=='commission';goal.dataset.complete=String(actual.complete);
      const route=actual.route.length?t('ممر مفتوح من السينما إلى الساحة','Footpath from cinema to square open'):t('ممر السينما مقطوع','Cinema footpath blocked');
      const sight=actual.blockedSight===null?t('إطلالة البحر مفتوحة','Sea view clear'):t('تحجب البحر ','Sea view blocked by ')+address(actual.blockedSight);
      seaBrief.hidden=plan.mode!=='sea-view';seaGoal.dataset.complete=String(actual.seaComplete);
      seaGoal.textContent=(actual.seaComplete?t('اكتمل الحي. ','Neighbourhood complete. '):'')+t('البيوت ','Houses ')+n(actual.houses)+' · '+route+'. '+buoy;
      if(plan.mode==='sea-view' && actual.seaComplete && !seaCompleteEvent && ['built','removed','undone'].includes(message)){
        ui.recordEvent({ar:'بنى اللاعب حيًا وأبقى عوّامة المرفأ مرئية من الساحة.',en:'The player built a neighbourhood with the harbour buoy in view from the square.',data:{houses:actual.houses,routeLength:actual.route.length}});
        seaCompleteEvent=true;
      }
      const bridgeCount=t('الجسور ','Bridges ')+n(actual.bridges.length);
      goal.textContent=(actual.complete?t('اكتمل التكليف. ','Commission complete. '):'')+bridgeCount+' · '+route+' · '+sight+'.';
      textMap.textContent=actual.bridges.map(b=>t('جسر بين ','Bridge between ')+address(b.from)+t(' و',' and ')+address(b.to)).concat(
        actual.balconies.map(b=>t('شرفة في ','Balcony on ')+address(b.cell)),[route,sight]).join(' · ')+'.';
      if(plan.mode==='commission' && actual.route.length)textMap.textContent+=' '+t('خانات الممر: ','Walk through plots: ')+actual.route.map(c=>n(c+1)).join(' → ')+'.';
      if(plan.mode==='commission' && actual.complete && !completedEvent && message==='built') {
        ui.recordEvent({ar:'بُني جسر فوق الزقاق وبقي طريق السينما وإطلالة البحر مفتوحين.',en:'An alley bridge was built while the cinema path and sea view stayed open.',data:{houses:actual.houses,bridges:actual.bridges.length}});
        completedEvent=true;
      }
    }
    refresh();
    return ()=>{alive=false;importRequest++;};
  }
});
