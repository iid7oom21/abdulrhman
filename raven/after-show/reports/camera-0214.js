// Public fixed-camera exercise in the fictional coastal town. Existing photographs
// are credited in docs/late-night-photography.md. The trolley is an original CSS prop.
export const duration = 12;
export const changeSecond = 6;
const maxReviews = 2;
const reviewLength = 8;

const feeds = [
  {
    id:'platform', name:['رصيف البريد','Mail platform'], file:'station-shadow', size:[1439,810],
    before:['عربة البريد إلى يسار العمود الأوسط.','The mail trolley is to the left of the middle pillar.'],
    after:['عربة البريد إلى يمين العمود الأوسط.','The mail trolley is to the right of the middle pillar.']
  },
  {
    id:'tickets', name:['شباك التذاكر','Box office'], file:'director-cinema', size:[764,430],
    before:['مصباح مضاء خلف زجاج الشباك، والباب إلى يساره مغلق.','A lamp is lit behind the ticket window. The door to its left is shut.']
  },
  {
    id:'hall', name:['قاعة العرض','Auditorium'], file:'echo-last-seat', size:[764,508],
    before:['ستارة مسدلة فوق المنصة وصفوف المقاعد خالية.','The stage curtain is drawn and the rows of seats are empty.']
  },
  {
    id:'harbour', name:['المرفأ','Harbour'], file:'tide-harbor', size:[764,508],
    before:['الشاشة منصوبة على القارب تحت القوس.','The screen is standing on the boat beneath the arch.']
  }
];
const hasFeed = id => feeds.some(feed => feed.id === id);
const whole = (number, min, max) => Number.isInteger(number) && number >= min && number <= max;

export function firstWatch() {
  return {version:1, second:0, mode:'watch', reviews:maxReviews, selected:null, report:null};
}

export function restoreWatch(saved) {
  if (saved?.version !== 1 || !whole(saved.second,0,duration)
      || !['watch','frames'].includes(saved.mode) || !whole(saved.reviews,0,maxReviews)
      || (saved.selected !== null && !hasFeed(saved.selected))
      || (saved.report !== null && (!hasFeed(saved.report) || saved.report !== saved.selected || saved.second < changeSecond))) {
    return firstWatch();
  }
  return {version:1, second:saved.second, mode:saved.mode, reviews:saved.reviews, selected:saved.selected, report:saved.report};
}

// The rendered layer and text comparison are projections of the same fixed recording.
export function feedAt(id, second) {
  const feed = feeds.find(item => item.id === id);
  if (!feed || !whole(second,0,duration)) return null;
  const moved = id === 'platform' && second >= changeSecond;
  return {description:moved ? feed.after : feed.before, trolley:id === 'platform' ? (moved?'right':'left') : null};
}

export function rewindWatch(state) {
  if (state.report || state.mode !== 'watch' || state.second === 0 || state.reviews === 0) return state;
  return {...state, second:Math.max(0,state.second-reviewLength), reviews:state.reviews-1};
}

export function evaluateWatch(id, second) {
  if (!hasFeed(id) || !whole(second,0,duration)) return 'missing';
  if (second < changeSecond) return 'early';
  return id === 'platform' ? 'matched' : 'unchanged';
}

function tag(name, className, text) {
  const element=document.createElement(name);
  if (className) element.className=className;
  if (text) element.textContent=text;
  return element;
}

export default function mount(ctx) {
  const {t} = ctx;
  const format = new Intl.NumberFormat(ctx.lang === 'ar' ? 'ar' : 'en');
  const clock = second => '02:14:'+String(second).padStart(2,'0');
  let state=restoreWatch(ctx.load(ctx.route,null));
  let timer=null, startedAt=0, disposed=false;

  const stage=tag('section','report-game camera-watch');
  stage.dataset.reportGame='camera-0214';
  const title=tag('h1',null,t('مراقب الكاميرات – الساعة 02:14','Camera Watch – 02:14'));
  const intro=tag('p','cam-brief',t('في تسجيل الميناء تغيّر شيء أمام كاميرا واحدة. راقب اللقطات الأربع، ثم حدّد مكان التغيير.','One view in the harbour recording changes. Watch the four feeds, then report where it happened.'));
  const head=tag('header','cam-head');head.append(title,intro);

  function button(key, label, act) {
    const element=tag('button','cam-button',label);
    element.type='button';element.dataset.cameraAction=key;
    element.addEventListener('click',act);
    return element;
  }
  const save=()=>ctx.save(ctx.route,state);
  const wall=tag('div','cam-wall');
  const transport=tag('div','cam-transport');
  const readout=tag('div','cam-readout');
  const clockLabel=tag('span',null,t('توقيت التسجيل','Recording time'));
  const time=tag('bdi','cam-clock');time.dir='ltr';
  const battery=tag('span','cam-battery');
  readout.append(clockLabel,time,battery);
  const switches=tag('div','cam-switches');
  const play=button('play','',playOrPause);
  play.id='report-camera-play';
  const frames=button('frames','',()=>{
    stop();state.mode=state.mode==='frames'?'watch':'frames';save();paint();
  });
  switches.append(play,frames);
  transport.append(readout,switches);

  // Coordinates are physical screen coordinates, including when the controls use RTL.
  function makeView(feed) {
    const view=tag('span','cam-view');
    view.dataset.cameraScene=feed.id;
    const image=tag('img');image.alt='';[image.width,image.height]=feed.size;image.decoding='async';
    const label=tag('span','cam-fallback',t('الصورة غير متاحة. افتح وصف الكاميرات للمقارنة.','Image unavailable. Open the feed descriptions to compare.'));
    label.hidden=true;
    image.addEventListener('error',()=>{image.hidden=true;label.hidden=false;});
    image.src=new URL('../../late-night/assets/photo/'+feed.file+'.webp',import.meta.url).href;
    view.append(image,label);
    if (feed.id === 'platform') {
      const trolley=tag('span','cam-trolley');trolley.setAttribute('aria-hidden','true');
      trolley.append(tag('i','cam-handle'),tag('i','cam-mailbag'),tag('i','cam-tray'),tag('i','cam-wheels'));
      view.append(trolley);
    }
    return view;
  }

  const cards=new Map();
  for (const [index,feed] of feeds.entries()) {
    const card=tag('button','cam-feed');card.type='button';
    card.dataset.cameraId=feed.id;
    card.id='report-camera-feed-'+feed.id;
    const view=makeView(feed),label=tag('span','cam-feed-name');
    const num=tag('bdi','cam-number',String(index+1).padStart(2,'0'));num.dir='ltr';
    label.append(num,tag('span',null,t(...feed.name)));
    card.append(view,label);wall.append(card);cards.set(feed.id,{view,card});
    card.addEventListener('click',()=>{
      if(state.report) return;
      state.selected=feed.id;save();paint();
    });
  }
  wall.setAttribute('role','group');
  wall.setAttribute('aria-label',t('اختر كاميرا','Select a camera'));

  const timeline=tag('div','cam-timeline');
  const rail=tag('progress','cam-rail');rail.max=duration;
  rail.setAttribute('aria-label',t('موضع التسجيل','Position in the recording'));
  const rewind=button('rewind','',()=>{
    const next=rewindWatch(state);
    if (next===state) return;
    stop();state=next;save();paint();
  });
  const steps=tag('div','cam-steps');
  const back=button('back',t('الثانية السابقة','Previous second'),()=>step(-1));
  const next=button('step',t('الثانية التالية','Next second'),()=>step(1));
  const seek=tag('input','cam-seek');seek.type='range';seek.min=0;seek.max=duration;seek.step=1;seek.dir='ltr';
  seek.setAttribute('aria-label',t('اختر ثانية للمقارنة','Choose a second to compare'));
  seek.addEventListener('input',()=>{
    if(state.mode!=='frames'||state.report) return;
    state.second=Number(seek.value);save();paint();
  });
  steps.append(back,next,seek);timeline.append(rail,rewind,steps);

  const transcript=tag('details','cam-transcript');
  const describe=tag('summary',null,t('وصف الكاميرات في هذه الثانية','Describe the feeds at this second'));
  const descriptions=tag('dl','cam-descriptions');
  const texts=new Map();
  for (const feed of feeds) {
    const row=tag('div'),description=tag('dd');
    row.append(tag('dt',null,t(...feed.name)),description);descriptions.append(row);
    texts.set(feed.id,description);
  }
  transcript.append(describe,descriptions);
  const inspect=tag('details','cam-inspect');
  const inspectToggle=tag('summary');
  const enlarged=tag('div','cam-enlarged');
  let enlargedId=null;
  inspect.append(inspectToggle,enlarged);
  inspect.addEventListener('toggle',()=>{if(inspect.open&&!disposed) paint();});

  const reportArea=tag('div','cam-report-area');
  const selection=tag('p','cam-selection');
  const mark=button('submit',t('أرسل بلاغ التغيير','Report the change'),()=>{
    if(state.report || !state.selected) return;
    const result=evaluateWatch(state.selected,state.second);
    if(result==='early') {
      feedback.textContent=t('هذا الإطار من بداية الرصد. واصل التسجيل أو تقدّم ثانيةً ثانية ثم أرسل بلاغك.','This frame is from the opening of the watch. Keep watching or step forward before reporting.');
      return;
    }
    stop();state.report=state.selected;save();paint();outTitle.focus();
  });
  const feedback=tag('p','cam-feedback');feedback.setAttribute('role','status');
  reportArea.append(selection,mark,feedback);
  const outcome=tag('section','cam-outcome');
  const outTitle=tag('h2');outTitle.tabIndex=-1;
  const verdict=tag('p'),explain=tag('p','cam-note');
  const retry=button('retry',t('أعد الوردية نفسها','Replay the same watch'),()=>{
    stop();state=firstWatch();save();feedback.textContent='';inspect.open=false;transcript.open=false;
    paint();play.focus();
  });
  outcome.append(outTitle,verdict,explain,retry);
  stage.append(head,transport,wall,timeline,transcript,inspect,reportArea,outcome);
  ctx.root.append(stage);

  function stop() {
    if (timer!==null) clearInterval(timer);
    timer=null;
  }
  function tick() {
    if(disposed || timer===null) return;
    if(document.hidden) {stop();paint();return;}
    const second=Math.min(duration,Math.floor((performance.now()-startedAt)/1000));
    if(second===state.second) return;
    state.second=second;
    if(second===duration) stop();
    save();paint();
  }
  function playOrPause() {
    if(state.report) return;
    if(timer!==null){tick();stop();paint();return;}
    if(state.second===duration || state.mode==='frames') return;
    startedAt=performance.now()-state.second*1000;
    timer=setInterval(tick,100);paint();
  }
  function step(by) {
    if(state.report || state.mode!=='frames') return;
    state.second=Math.max(0,Math.min(duration,state.second+by));save();paint();
  }
  function paint() {
    const done=Boolean(state.report), manual=state.mode==='frames';
    const picked=feeds.find(feed=>feed.id===state.selected);
    time.textContent=clock(state.second);
    rail.value=state.second;seek.value=String(state.second);
    seek.setAttribute('aria-valuetext',clock(state.second));
    battery.textContent=manual?t('مراجعة بلا مؤقّت','Untimed review'):
      t('شحنات الإعادة: ','Replay charges: ')+format.format(state.reviews)+' / '+format.format(maxReviews);
    switches.hidden=done;play.hidden=manual;
    play.textContent=state.second===duration?t('انتهى التسجيل','Recording ended'):timer!==null?t('أوقف مؤقتًا','Pause'):
      state.second>0?t('أكمل الرصد','Resume watch'):t('شغّل الرصد','Start watch');
    play.disabled=done||manual||state.second===duration;
    frames.textContent=manual?t('العودة للرصد الموقّت','Return to timed watch'):t('راجع بلا مؤقّت','Review without a timer');
    frames.setAttribute('aria-pressed',String(manual));frames.disabled=done;
    rail.hidden=manual;steps.hidden=!manual||done;
    back.disabled=state.second===0;next.disabled=state.second===duration;
    rewind.hidden=manual||done;
    rewind.disabled=state.second===0||state.reviews===0;
    rewind.textContent=t('ارجع ٨ ثوانٍ · شحنة واحدة','Rewind 8 seconds · one charge');
    for(const feed of feeds) {
      const sample=feedAt(feed.id,state.second),{view,card}=cards.get(feed.id);
      card.setAttribute('aria-pressed',String(feed.id===state.selected));
      card.disabled=done;
      if(sample.trolley) view.dataset.trolley=sample.trolley;
      texts.get(feed.id).textContent=t(...sample.description);
    }
    inspect.hidden=!picked;
    if(picked) {
      inspectToggle.textContent=t('كبّر كاميرا ','Enlarge the ')+t(...picked.name)+(ctx.lang==='en'?' feed':'');
      if(inspect.open && enlargedId!==picked.id) {
        enlarged.replaceChildren(makeView(picked));enlargedId=picked.id;
      }
      if(enlargedId===picked.id && picked.id==='platform') {
        enlarged.firstElementChild.dataset.trolley=feedAt(picked.id,state.second).trolley;
      }
    }
    selection.textContent=picked?t('الكاميرا المحددة: ','Selected feed: ')+t(...picked.name):
      t('اختر صورة الكاميرا التي تغيّر فيها المشهد.','Select the feed where the scene changed.');
    mark.disabled=!picked||done;reportArea.hidden=done;outcome.hidden=!done;
    if(state.second>=changeSecond) feedback.textContent='';
    if(done) {
      const correct=evaluateWatch(state.report,state.second)==='matched';
      outTitle.textContent=correct?t('رُصدت العربة','Trolley spotted'):t('راجع موقع التغيّر','Review the location');
      verdict.textContent=correct?t('اخترت رصيف البريد. عند 02:14:06 انتقلت العربة من يسار العمود الأوسط إلى يمينه.','You chose the mail platform. At 02:14:06 the trolley moved from the left of the middle pillar to its right.'):
        t('أرسلت بلاغًا عن ','You reported the ')+t(...picked.name)+t('. ظلّ هذا المشهد ثابتًا. التغيّر كان في رصيف البريد عند 02:14:06، حين انتقلت العربة إلى يمين العمود.',' feed. Its view held steady. On the mail platform the trolley moved to the right of the pillar at 02:14:06.');
      explain.textContent=t('إطار بلاغك: ','Your report frame: ')+clock(state.second);
    }
  }
  function visibilityChanged() {
    if(document.hidden && timer!==null) {stop();paint();}
  }
  document.addEventListener('visibilitychange',visibilityChanged);
  ctx.onCleanup(()=>{disposed=true;stop();document.removeEventListener('visibilitychange',visibilityChanged);});
  paint();
}
