// An original, deterministic training room. The DOM and browser storage are adapters.
export const DURATION_MS = 30 * 60 * 1000;
export const PUZZLES = Object.freeze(['tickets','slide','panel','tiles','door']);
export const OBJECTS = Object.freeze(['tickets','cabinet','drawer','wall','projector','panel','box','door','manual']);
export const ITEMS = Object.freeze(['drawer-key','transparency','manual','projector-part','exit-key']);
export const TICKETS = Object.freeze([
  {time:'18:40',symbol:'9'}, {time:'18:10',symbol:'7'}, {time:'18:55',symbol:'4'}, {time:'18:25',symbol:'2'},
].map(Object.freeze));
export const SLIDE_MARK = Object.freeze({x:1,y:2,rotation:1});
const windows = [[0,0],[2,0],[0,1],[1,2]];
const digits = ['74280','16825','65137','46102','53698'];
export const SWITCHES = Object.freeze({A:Object.freeze([1,2]),B:Object.freeze([2,3]),C:Object.freeze([3,4]),D:Object.freeze([4,5])});
export const TARGET_LAMPS = Object.freeze([true,false,true,true,true]);
export const GOAL = Object.freeze([1,2,3,4,5,6,7,8,0]);
export const SCRAMBLE = Object.freeze([4,2,3,5,0,1,7,8,6]);
const modes = ['training','timed'];
const statuses = ['ready','playing','paused','escaped','expired'];
const outcomeKinds = ['ready','ok','blocked','wrong','solved','expired','escaped'];
const actions = ['start','inspect','code','take','use','pose','lower-screen','project','switch','reset-panel','test-panel','move-tile','reset-tiles','test-tiles','open-door','hint','note','tick','pause','resume','continue-training','restart'];
const reasons = ['','read-tickets','open-cabinet','take-drawer-key','open-drawer','take-transparency','place-transparency','open-compartment','take-projector-part','fit-part','lower-screen','run-projector','test-lamps','solve-tiles','take-exit-key','adjacent-only','training-only','start-first','not-available','four-digits','ticket-order','slide-marks','slide-digits','lamp-pattern','tile-order'];
const subjects = new Set(['clock','room',...PUZZLES,...OBJECTS,...ITEMS,...actions]);
const flagKeys = ['drawerOpen','slidePlaced','partFitted','screenDown','projectorOn'];
const integer = (v,lo,hi) => Number.isSafeInteger(v) && v>=lo && v<=hi;
const stamp = v => integer(v,0,8.64e15-DURATION_MS);
const exact = (v,keys) => Boolean(v && typeof v==='object' && !Array.isArray(v) && Object.keys(v).length===keys.length && keys.every(k=>Object.hasOwn(v,k)));
const uniqueSubset = (xs,keys) => Array.isArray(xs) && xs.length<=keys.length && Object.keys(xs).length===xs.length &&
  xs.length===new Set(xs).size && xs.every(x=>keys.includes(x));
const add = (xs,x) => xs.includes(x) ? xs : [...xs,x];
const sameBoard = (a,b) => a.every((v,i)=>v===b[i]);
const poseOK = p => exact(p,['x','y','rotation']) && integer(p.x,0,2) && integer(p.y,0,2) && integer(p.rotation,0,3);

export function slideView(pose) {
  if(!poseOK(pose))throw new TypeError('Invalid transparency position');
  const cells=digits.flatMap((line,y)=>[...line].map((digit,x)=>({x,y,digit,window:null})));
  const visible=windows.map(([column,row],index)=>{
    let x=column,y=row;
    for(let i=0;i<pose.rotation;i++)[x,y]=[2-y,x];
    const cell=cells[(y+pose.y)*5+x+pose.x];
    cell.window=index+1;
    return cell.digit;
  });
  return {cells,digits:visible.join(''),aligned:pose.x===SLIDE_MARK.x && pose.y===SLIDE_MARK.y && pose.rotation===SLIDE_MARK.rotation};
}

export function lamps(mask) {
  if(!integer(mask,0,15))throw new TypeError('Invalid switch mask');
  const result=[false,false,false,false,false];
  Object.values(SWITCHES).forEach((pair,i)=>{
    if(mask & (1 << i))for(const lamp of pair)result[lamp-1]=!result[lamp-1];
  });
  return result;
}
const adjacent = (i,j) => Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))===1;
function tileBoard(value) {
  if(!Array.isArray(value)||value.length!==9||Object.keys(value).length!==9||!GOAL.every(n=>value.includes(n)))return false;
  let inversions=0;
  for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)if(value[i]&&value[j]&&value[i]>value[j])inversions++;
  return inversions%2===0;
}
// Breadth-first search outwards from the solved board. Each remembered move goes
// one layer towards the goal. The frontier is shared only when a hint is requested.
const goalKey=GOAL.join('');
const towardGoal=new Map([[goalKey,0]]);
const frontier=[goalKey];
let frontierHead=0;
export function nextTile(tiles) {
  if(!tileBoard(tiles))throw new TypeError('Unreachable tile board');
  const target=tiles.join('');
  while(!towardGoal.has(target) && frontierHead<frontier.length){
    const current=frontier[frontierHead++],empty=current.indexOf('0');
    for(let i=0;i<9;i++)if(adjacent(empty,i)){
      const trial=[...current],tile=Number(trial[i]);
      [trial[empty],trial[i]]=[trial[i],trial[empty]];
      const key=trial.join('');
      if(!towardGoal.has(key)){towardGoal.set(key,tile);frontier.push(key);}
    }
  }
  return towardGoal.get(target);
}

export function initial(mode='training',now=Date.now()) {
  if(!modes.includes(mode)||!stamp(now))throw new TypeError('Invalid room start');
  return {
    schemaVersion:1,mode,status:'ready',startedAt:null,deadline:null,endedAt:null,pausedAt:null,pausedMs:0,challengeResult:null,
    solved:[],inventory:[],used:[],seen:[],flags:Object.fromEntries(flagKeys.map(k=>[k,false])),
    pose:{x:0,y:0,rotation:0},panelMask:0,tiles:[...SCRAMBLE],hints:Object.fromEntries(PUZZLES.map(k=>[k,0])),
    mistakes:0,notes:'',last:{kind:'ready',subject:'room',reason:''},
  };
}
const stateKeys=Object.keys(initial('training',0));
export function remaining(s,now=Date.now()) {
  if(s.mode!=='timed')return null;
  if(s.status==='ready')return DURATION_MS;
  return Math.max(0,Math.min(DURATION_MS,s.deadline-(s.endedAt??now)));
}
export function elapsed(s,now=Date.now()) {
  if(s.startedAt===null)return 0;
  if(s.mode==='timed')return DURATION_MS-remaining(s,now);
  return Math.max(0,(s.endedAt??s.pausedAt??now)-s.startedAt-s.pausedMs);
}
function clockValid(s) {
  if(![s.startedAt,s.deadline,s.endedAt,s.pausedAt].every(v=>v===null||stamp(v))||!integer(s.pausedMs,0,8.64e15))return false;
  if((s.startedAt===null)!==(s.status==='ready') || (s.pausedAt!==null)!==(s.status==='paused') ||
     (s.endedAt!==null)!==['expired','escaped'].includes(s.status))return false;
  if((s.endedAt!==null && s.endedAt<s.startedAt+s.pausedMs) ||
     (s.pausedAt!==null && s.pausedAt<s.startedAt+s.pausedMs))return false;
  if(s.mode==='timed'){
    if(s.status==='paused'||s.pausedMs!==0||s.deadline!==(s.startedAt===null?null:s.startedAt+DURATION_MS))return false;
    if(s.status==='expired')return s.challengeResult==='expired' && s.endedAt===s.deadline;
    if(s.status==='escaped')return s.challengeResult==='escaped' && s.endedAt<s.deadline;
    return s.challengeResult===null;
  }
  return s.deadline===null && s.status!=='expired' && (s.challengeResult===null||s.challengeResult==='expired');
}
export function validState(s) {
  if(!exact(s,stateKeys)||s.schemaVersion!==1||!modes.includes(s.mode)||!statuses.includes(s.status)||!clockValid(s))return false;
  if(!uniqueSubset(s.solved,PUZZLES)||!s.solved.every((v,i)=>v===PUZZLES[i])||
     !uniqueSubset(s.inventory,ITEMS)||!uniqueSubset(s.used,['drawer-key','transparency','projector-part','exit-key'])||
     !s.used.every(i=>s.inventory.includes(i))||!uniqueSubset(s.seen,OBJECTS)||typeof s.notes!=='string'||s.notes.length>2000||
     !integer(s.mistakes,0,Number.MAX_SAFE_INTEGER)||!exact(s.hints,PUZZLES)||!Object.values(s.hints).every(n=>integer(n,0,3))||
     !exact(s.flags,flagKeys)||!Object.values(s.flags).every(v=>typeof v==='boolean')||!poseOK(s.pose)||!tileBoard(s.tiles)||!integer(s.panelMask,0,15))return false;
  if(!exact(s.last,['kind','subject','reason'])||!outcomeKinds.includes(s.last.kind)||!subjects.has(s.last.subject)||!reasons.includes(s.last.reason))return false;
  const has=i=>s.inventory.includes(i),done=id=>s.solved.includes(id),flags=s.flags;
  if(s.status==='ready')return s.last.kind==='ready' && s.last.subject==='room' && !s.last.reason &&
    (s.inventory.length===0&&s.used.length===0&&s.seen.length===0&&s.solved.length===0&&s.notes===''&&s.mistakes===0&&
     s.challengeResult===null&&s.pausedMs===0&&s.panelMask===0&&sameBoard(s.tiles,SCRAMBLE)&&Object.values(flags).every(v=>!v)&&
     Object.values(s.hints).every(v=>v===0)&&s.pose.x===0&&s.pose.y===0&&s.pose.rotation===0);
  if(done('tickets')&&!s.seen.includes('tickets') || has('drawer-key')&&!done('tickets') ||
     (has('manual')||has('transparency'))&&!flags.drawerOpen || has('projector-part')&&!done('slide') ||
     has('exit-key')&&!done('tiles') || s.seen.includes('manual')&&!has('manual'))return false;
  if(flags.drawerOpen!==s.used.includes('drawer-key')||flags.slidePlaced!==s.used.includes('transparency')||
     flags.partFitted!==s.used.includes('projector-part')||done('door')!==s.used.includes('exit-key'))return false;
  if(!flags.slidePlaced && (s.pose.x||s.pose.y||s.pose.rotation) || done('slide')&&(!flags.slidePlaced||!slideView(s.pose).aligned) ||
     flags.projectorOn&&(!flags.partFitted||!flags.screenDown)||s.panelMask!==0&&!flags.projectorOn ||
     done('panel')&&(!flags.projectorOn||!sameBoard(lamps(s.panelMask),TARGET_LAMPS)) ||
     !done('panel')&&!sameBoard(s.tiles,SCRAMBLE) || done('tiles')!==sameBoard(s.tiles,GOAL))return false;
  if((s.status==='escaped')!==done('door'))return false;
  return PUZZLES.every((id,i)=>s.hints[id]===0 || i===0 || done(PUZZLES[i-1]));
}
function feedback(s,kind,subject,reason='') {
  return {...s,last:{kind,subject,reason}};
}
function solve(s,id) {
  return feedback({...s,solved:add(s.solved,id)},'solved',id);
}
function incorrect(s,id,reason) {
  return feedback({...s,mistakes:Math.min(Number.MAX_SAFE_INTEGER,s.mistakes+1)},'wrong',id,reason);
}
function readDigits(value) {
  if(typeof value!=='string')return '';
  return value.trim().replace(/[٠-٩]/gu,c=>String(c.codePointAt(0)-0x660)).replace(/[۰-۹]/gu,c=>String(c.codePointAt(0)-0x6f0));
}
const ticketAnswer=[...TICKETS].sort((a,b)=>a.time.localeCompare(b.time)).map(t=>t.symbol).join('');
const slideAnswer=slideView(SLIDE_MARK).digits;
const solvedPanelMask=Array.from({length:16},(_,i)=>i).find(mask=>sameBoard(lamps(mask),TARGET_LAMPS));
const takeGate={
  'drawer-key':s=>s.solved.includes('tickets')?'':'open-cabinet',
  'manual':s=>s.flags.drawerOpen?'':'open-drawer',
  'transparency':s=>s.flags.drawerOpen?'':'open-drawer',
  'projector-part':s=>s.solved.includes('slide')?'':'open-compartment',
  'exit-key':s=>s.solved.includes('tiles')?'':'solve-tiles',
};
const useItem={
  'drawer-key':['drawerOpen','take-drawer-key'],
  'transparency':['slidePlaced','take-transparency'],
  'projector-part':['partFitted','take-projector-part'],
};
export function act(s,action,now=Date.now()) {
  if(!validState(s)||!stamp(now))throw new TypeError('Invalid room state or clock');
  const {type}=action||{};
  const blocked=(subject,reason)=>feedback(s,'blocked',subject,reason);
  const done=id=>s.solved.includes(id);
  // Reject a late move before checking its answer. A second tick is a no-op.
  if(s.status==='playing' && s.mode==='timed' && now>=s.deadline){
    return feedback({...s,status:'expired',endedAt:s.deadline,challengeResult:'expired'},'expired','clock');
  }
  if(type==='restart' && modes.includes(action.mode??s.mode))return initial(action.mode??s.mode,now);
  if(type==='start' && s.status==='ready' && modes.includes(action.mode??s.mode)){
    const mode=action.mode??s.mode;
    return feedback({...s,mode,status:'playing',startedAt:now,deadline:mode==='timed'?now+DURATION_MS:null},'ok','start');
  }
  if(type==='continue-training' && s.status==='expired'){
    return feedback({...s,mode:'training',status:'playing',startedAt:now,deadline:null,endedAt:null},'ok','continue-training');
  }
  if(type==='resume' && s.status==='paused'){
    return feedback({...s,status:'playing',pausedAt:null,pausedMs:s.pausedMs+Math.max(0,now-s.pausedAt)},'ok','resume');
  }
  if(s.status!=='playing'||!actions.includes(type)||type==='tick')return s;
  if(type==='pause'){
    return s.mode==='training' ? feedback({...s,status:'paused',pausedAt:Math.max(s.startedAt+s.pausedMs,now)},'ok','pause') : blocked('clock','training-only');
  }
  if(type==='note' && typeof action.text==='string' && action.text.length<=2000){
    return feedback({...s,notes:action.text},'ok','note');
  }
  if(type==='inspect' && OBJECTS.includes(action.object)){
    if(action.object==='manual'&&!s.inventory.includes('manual'))return blocked('manual','open-drawer');
    return feedback({...s,seen:add(s.seen,action.object)},'ok',action.object);
  }
  if(type==='hint' && PUZZLES.includes(action.puzzle)){
    const id=action.puzzle,index=PUZZLES.indexOf(id);
    if(index>0&&!done(PUZZLES[index-1]))return blocked(id,'not-available');
    if(done(id)||s.hints[id]>=3)return s;
    return feedback({...s,hints:{...s.hints,[id]:s.hints[id]+1}},'ok','hint');
  }
  if(type==='take' && ITEMS.includes(action.item)){
    const item=action.item;
    if(s.inventory.includes(item))return s;
    const reason=takeGate[item](s);
    return reason ? blocked(item,reason) : feedback({...s,inventory:add(s.inventory,item)},'ok',item);
  }
  if(type==='use' && typeof action.item==='string' && Object.hasOwn(useItem,action.item)){
    const item=action.item,[flag,reason]=useItem[item];
    if(s.flags[flag])return s;
    if(!s.inventory.includes(item))return blocked(item,reason);
    return feedback({...s,used:add(s.used,item),flags:{...s.flags,[flag]:true}},'ok',item);
  }
  if(type==='pose' && poseOK({x:action.x,y:action.y,rotation:action.rotation})){
    if(!s.flags.slidePlaced)return blocked('slide','place-transparency');
    if(done('slide'))return s;
    return feedback({...s,pose:{x:action.x,y:action.y,rotation:action.rotation}},'ok','pose');
  }
  if(type==='code' && ['tickets','slide'].includes(action.puzzle)){
    const id=action.puzzle;
    if(done(id))return s;
    if(id==='tickets'&&!s.seen.includes('tickets'))return blocked(id,'read-tickets');
    if(id==='slide'&&!s.flags.slidePlaced)return blocked(id,'place-transparency');
    const answer=readDigits(action.value);
    if(!/^\d{4}$/.test(answer))return blocked(id,'four-digits');
    if(id==='slide'&&!slideView(s.pose).aligned)return incorrect(s,id,'slide-marks');
    if(answer!==(id==='tickets'?ticketAnswer:slideAnswer))return incorrect(s,id,id==='tickets'?'ticket-order':'slide-digits');
    return solve(s,id);
  }
  if(type==='lower-screen'){
    if(s.flags.screenDown)return s;
    return feedback({...s,flags:{...s.flags,screenDown:true}},'ok','lower-screen');
  }
  if(type==='project'){
    if(!s.flags.partFitted)return blocked('projector','fit-part');
    if(!s.flags.screenDown)return blocked('projector','lower-screen');
    return feedback({...s,flags:{...s.flags,projectorOn:true}},'ok','project');
  }
  if(type==='switch' && typeof action.button==='string' && Object.hasOwn(SWITCHES,action.button)){
    if(!s.flags.projectorOn)return blocked('panel','run-projector');
    if(done('panel'))return s;
    const bit=Object.keys(SWITCHES).indexOf(action.button);
    return feedback({...s,panelMask:s.panelMask^(1<<bit)},'ok','switch');
  }
  if(type==='reset-panel'){
    if(!s.flags.projectorOn)return blocked('panel','run-projector');
    if(done('panel')||s.panelMask===0)return s;
    return feedback({...s,panelMask:0},'ok','reset-panel');
  }
  if(type==='test-panel'){
    if(!s.flags.projectorOn)return blocked('panel','run-projector');
    if(done('panel'))return s;
    return sameBoard(lamps(s.panelMask),TARGET_LAMPS)?solve(s,'panel'):incorrect(s,'panel','lamp-pattern');
  }
  if(['move-tile','reset-tiles','test-tiles'].includes(type)){
    if(!done('panel'))return blocked('tiles','test-lamps');
    if(done('tiles'))return s;
    if(type==='reset-tiles')return feedback({...s,tiles:[...SCRAMBLE]},'ok',type);
    if(type==='test-tiles')return incorrect(s,'tiles','tile-order');
    const index=s.tiles.indexOf(action.tile),empty=s.tiles.indexOf(0);
    if(!integer(action.tile,1,8) || !adjacent(index,empty))return blocked('tiles','adjacent-only');
    const tiles=[...s.tiles];[tiles[index],tiles[empty]]=[tiles[empty],tiles[index]];
    return sameBoard(tiles,GOAL)?solve({...s,tiles},'tiles'):feedback({...s,tiles},'ok',type);
  }
  if(type==='open-door'){
    if(!s.inventory.includes('exit-key'))return blocked('door','take-exit-key');
    return feedback({...s,status:'escaped',solved:add(s.solved,'door'),used:add(s.used,'exit-key'),
      endedAt:Math.max(s.startedAt+s.pausedMs,now),challengeResult:s.mode==='timed'?'escaped':s.challengeResult},'escaped','door');
  }
  return s;
}

export function hintText(s,puzzle,tier=s.hints[puzzle]) {
  if(!PUZZLES.includes(puzzle)||!integer(tier,1,3))return ['',''];
  const choose=(...steps)=>steps[tier-1];
  const has=i=>s.inventory.includes(i);
  switch(puzzle){
    case 'tickets':
      return choose(
        ['اقرأ توقيت كل تذكرة ورمزها.','Read each ticket’s time and symbol.'],
        ['رتّب التذاكر حسب وقت العرض، بدءًا بالأقدم.','Arrange the tickets by screening time, earliest first.'],
        s.seen.includes('tickets')
          ? ['ابدأ بتذكرتي 18:10 و18:25. انقل رمزيهما أولًا، ثم رمزي التذكرتين المتبقيتين.','Start with 18:10 and 18:25. Enter their symbols first, then the symbols of the two later tickets.']
          : ['افتح التذاكر واقرأ الرمز بجانب 18:10. هو أول رقم على الخزانة.','Inspect the tickets and read the symbol beside 18:10. It is the cabinet’s first digit.']
      );
    case 'slide':
      if(!s.flags.slidePlaced)return choose(
        ['في درج الطاولة أداة لقراءة الجدار.','The desk drawer holds a tool for reading the wall.'],
        ['استعمل مفتاح الخزانة في درج الطاولة، ثم خذ الشفافة.','Use the cabinet key in the desk drawer, then take the transparency.'],
        !has('drawer-key')?['خذ المفتاح من الخزانة المفتوحة.','Take the key from the open cabinet.']:
        !s.flags.drawerOpen?['استعمل مفتاح الدرج لفتح درج الطاولة.','Use the drawer key at the desk.']:
        !has('transparency')?['خذ الشفافة من الدرج المفتوح.','Take the transparency from the open drawer.']:
        ['ثبّت الشفافة على الجدار حتى تستطيع تحريك نوافذها.','Fit the transparency to the wall so you can move its windows.']
      );
      return choose(
        ['تحدد علامة التسجيل موضع الشفافة، ويحدد الشق اتجاهها.','Use the registration mark for position and the notch for orientation.'],
        ['طابق ركن الشفافة المرجعي مع العلامة في الصف الثالث والعمود الثاني، ثم وجّه الشق إلى اليمين.','Align the sheet’s reference corner at row three, column two. Turn the notch to the right.'],
        slideView(s.pose).aligned
          ? ['العلامتان متطابقتان. اقرأ أرقام النوافذ من ١ إلى ٤ بحسب ترقيمها وأدخلها في قفل الحجرة.','Both marks align. Read windows 1 to 4 by their printed numbers and enter the digits at the compartment.']
          : ['اجعل الإزاحة عمودًا واحدًا وصفّين من الركن الأول، وأدر الشفافة ربع دورة مع الساعة.','Move one column right and two rows down from the top-left origin, then rotate a quarter turn clockwise from upright.']
      );
    case 'panel': {
      if(!s.flags.projectorOn)return choose(
        ['على الشاشة مخطط المفاتيح.','The screen carries the switch diagram.'],
        ['ركّب قطعة جهاز العرض وأنزل الشاشة.','Fit the projector part and lower the screen.'],
        !has('projector-part')?['خذ قطعة جهاز العرض من الحجرة التي فتحتها.','Take the projector part from the opened compartment.']:
        !s.flags.partFitted?['استخدم القطعة على جهاز العرض.','Install your part on the projector.']:
        !s.flags.screenDown?['أنزل الشاشة، ثم شغّل جهاز العرض.','Lower the screen, then start the projector.']:
        ['شغّل جهاز العرض لقراءة مفاتيح A وB وC وD.','Run the projector to read switches A, B, C and D.']
      );
      const difference=Object.keys(SWITCHES).find((_,i)=>(s.panelMask^solvedPanelMask)&(1<<i));
      return choose(
        ['كل مفتاح يعكس حالتي مصباحين. راجع مخطط الشاشة.','Each switch flips two lamps. Review the projected diagram.'],
        ['ابدأ بالمصباح ١، ثم تابع من اليسار إلى اليمين. قد تتأثر اللمبة التالية بالمفتاح نفسه.','Work from lamp 1 to lamp 5. A switch may also change the next lamp.'],
        difference?['التغيير التالي من وضعك الحالي هو المفتاح '+difference+'. اختبر بعد مطابقة النمط.','From this arrangement, toggle '+difference+' next. Test the panel once the lamps match.']:
          ['المصابيح تطابق إطار الهدف. أكّد النمط بزر الاختبار.','The lamps match the target frame. Press Test to confirm.']
      );
    }
    case 'tiles': {
      if(tier===1)return ['حرك قطعة ملاصقة للفراغ أفقيًا أو عموديًا.','Slide a tile horizontally or vertically into the neighbouring gap.'];
      if(tier===2)return ['هدف الدليل ثلاثة صفوف: ١ ٢ ٣، ثم ٤ ٥ ٦، ثم ٧ ٨ وفراغ.','The manual shows three rows: 1 2 3, then 4 5 6, then 7 8 and the gap.'];
      const tile=nextTile(s.tiles);
      return tile ? ['من ترتيبك الحالي، حرّك القطعة '+tile+' إلى الفراغ. هذه خطوة من أقصر مسار.','From your board, slide tile '+tile+' into the gap. This is one step on a shortest route.'] :
        ['الصفوف مكتملة. تستطيع أخذ مفتاح المخرج من الصندوق.','The rows are complete. You can take the exit key from the box.'];
    }
    case 'door':
      return choose(
        ['افحص ما ظهر في صندوق القطع.','Check what the tile box has revealed.'],
        ['مفتاح المخرج داخل الصندوق المفتوح. خذه إلى الباب.','The exit key is in the open box. Take it to the door.'],
        has('exit-key')?['المفتاح معك. عند الباب اختر فتح المخرج.','You have the key. Select Open the exit at the door.']:
          ['اضغط «خذ مفتاح المخرج» عند الصندوق، ثم افتح الباب بيدك.','Select Take exit key at the box, then explicitly open the door.']
      );
  }
}
