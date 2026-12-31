import {node,mono,text,action,row} from './ui.js';
import {cues} from '../soundlab/cues.js';
import {waves} from '../soundlab/waves.js';

export function receiver({scene,p,t,save,next,say,hold}){
  const copy=[
    'Listen to me carefully.',
    'I never went to the station tonight. I never took the box.',
    'Someone is knocking at the door.',
    'He’s holding the key.',
    ''
  ];
  const lines=cues.mail4.map(([time,ar],i)=>[time,t(ar,copy[i])]);
  const pitch=mono('');
  const scanner=node('input','slider');
  Object.assign(scanner,{type:'range',min:'880',max:'1080',step:'1',value:String(p.dial),dir:'ltr'});
  scanner.setAttribute('aria-label',t('تردّد المسجّل','Recorder frequency'));
  const meters=node('div','meter');
  const quality=node('span','quality');
  const waveform=node('div','wave');
  waveform.setAttribute('aria-hidden','true');
  waves.mail4[1].forEach(value=>{
    const bar=node('i');bar.style.height=Math.max(5,value)+'%';waveform.append(bar);
  });
  const panel=node('div','receiver',node('div','readout',pitch,quality),meters,scanner);
  const image=node('img','img');
  image.src='../assets/home/last-shift-sm.webp';
  image.alt=t('طرد على غطاء سيارة الحارس','A parcel on the bonnet of the guard’s car');
  const waiting=node('div','waiting',image,node('span','cam',mono('03:17  /  REC')));
  const sound=node('audio');
  sound.preload='none';
  const aria=t('رسالة صاحب الصندوق','Owner’s message');
  sound.setAttribute('aria-label',aria);
  const playText=t('استمع للمكالمة','Play call');
  const play=action(playText,()=>sound.paused?listen(true):sound.pause());
  const now=node('p','caption');
  const script=node('details','script',node('summary','',t('اقرأ المكالمة كاملة','Read the full call')),
    ...lines.filter(([,s])=>s).map(([time,s])=>node('p','line',mono('00:'+String(Math.floor(time)).padStart(2,'0')),s)));
  const replay=node('div','replay',node('div','readout',mono('03:17  /  00:17'),node('small','',t('صوت عربي مُولّد','Arabic synthetic voice'))),
    waveform,now,play,script);
  let isVoice=false,timer,held=false,dead=false;
  function volume(value){
    if(value!==held){hold(value);held=value}
  }
  function stop(){
    clearTimeout(timer);
    sound.pause();volume(false);play.textContent=playText;
  }
  function listen(voice){
    stop();
    isVoice=voice;
    const src='./soundlab/audio/'+(voice?'mail4':'radio')+'.mp3';
    if(sound.getAttribute('src')!==src||!voice){
      sound.src=src;
      sound.volume=voice?1:.28;
    }
    sound.play().catch(e=>{
      if(!dead&&e.name!=='AbortError'&&voice)say(t('الصوت غير متاح. افتح نص المكالمة.','Audio unavailable. Open the transcript.'));
    });
    if(!voice)timer=setTimeout(stop,950);
  }
  sound.onplay=()=>{
    if(dead)return;
    volume(true);
    if(isVoice)play.textContent=t('إيقاف مؤقّت','Pause');
  };
  sound.onpause=()=>{
    if(sound.paused){volume(false);play.textContent=playText}
  };
  sound.ontimeupdate=()=>{
    if(!isVoice||dead)return;
    now.textContent=lines.findLast(([at])=>at<=sound.currentTime)?.[1]||'';
    const count=waveform.children.length;
    const played=sound.currentTime/17*count;
    for(let i=0;i<count;i++)waveform.children[i].classList.toggle('pt-played',i<played);
  };
  function set(v){
    p.dial=Math.min(1080,Math.max(880,v));
    scanner.value=p.dial;
    pitch.textContent=(p.dial/10).toFixed(1)+' MHz';
    scanner.setAttribute('aria-valuetext',pitch.textContent);
    meters.style.setProperty('--needle',(p.dial-880)/2+'%');
    const d=Math.abs(p.dial-976);
    quality.textContent=d===0?t('صافٍ','Clear'):d<5?t('قريب','Near'):t('تشويش','Static');
    panel.classList.toggle('pt-lock',!d);
    save();say('');
  }
  scanner.oninput=()=>set(+scanner.value);
  set(p.dial);
  const scan=action(t('التقط الإشارة','Capture signal'),()=>{
    if(p.dial!==976){
      say(t('تشويش. اجمع جزأَي التردّد وحرّك المؤشّر عُشرًا في كل نقرة.','Static. Join the fragments and fine-tune in tenths.'));
      listen(false);return;
    }
    p.found=true;save();say('');
    reveal();
    listen(true);
    replay.scrollIntoView({block:'nearest'});
  },'main');
  const timeline=node('div','timeline',
    node('span','',mono('02:17'),t('تسليم الصندوق','Box signed out')),
    node('span','',mono('02:19'),t('سحب المفتاح','Key withdrawn')));
  const verdict=node('div','verdict',node('h3','question',t('ما الذي يثبتُه السجلّ؟','What does the log establish?')));
  const decisions=node('div','verdict',
    text(t('سبق التوقيع خروج المفتاح بدقيقتين. مَن عند الباب الآن؟ أمامك وقت لنداء واحد في هذه الحكاية.',
      'The signature predates the key by two minutes. Who is at the door now? There’s time for one call in this story.')));
  const answers=[
    t('صاحب الصندوق هو من وقّع','The owner signed for the box'),
    t('جرى التسليم قبل سحب المفتاح','The handover came before the key was taken'),
    t('الحارس نفسه يطرق الباب','The guard is at the door')
  ];
  answers.forEach((label,i)=>verdict.append(action(label,()=>{
    if(i!==1){
      const hint=t('تثبت الساعات ترتيب الحدثين. هل تسجّل هوية الطارق أو صاحب التوقيع؟',
        'The times establish a sequence. Can they identify the visitor or signer?');
      const reason=i===0
        ? t('وجود توقيع على الإيصال لا يكفي لنسبته إلى صاحب الصندوق.',
            'Finding a signature on the receipt does not tell you whether the owner signed it.')
        : t('مَن سمع الطَّرق ذكر المفتاح ولم يسمِّ الحارس. ولا يحدّد السجلّ مكان الحارس وقت الاتصال.',
            'The caller who heard the knock mentioned a key but never named the guard. The log gives no location for the guard during the call.');
      return say(hint+' '+reason);
    }
    p.proof=true;save();say('');
    verdict.hidden=true;decisions.hidden=false;stop();
    decisions.querySelector('button').focus();
  })));
  [t('حذّر صاحب الصندوق','Warn the owner'),t('وجّه الدورية إلى الكشك','Send the patrol to the kiosk')].forEach((s,i)=>{
    decisions.append(action(s,()=>{p.ending=i+1;next()},i?'action':'main'));
  });
  function step(n){set(p.dial+n)}
  const controls=row(action('− 0.1',()=>step(-1)),scan,action('+ 0.1',()=>step(1)));
  controls.dir='ltr';
  panel.append(controls);
  function reveal(){
    replay.hidden=!p.found;script.open=p.found;waiting.hidden=p.found;
    verdict.hidden=!p.found||p.proof;
    decisions.hidden=!p.proof;
    if(p.found){
      scanner.disabled=true;
      controls.hidden=true;
      quality.textContent=t('حُفظ الاتصال','Call saved');
    }
  }
  reveal();
  scene.append(node('div','lead',timeline,
    text(t('جمعنا وقتَي المضخّة والخزنة على ساعة واحدة. استعد المكالمة الأخيرة بمطابقة نصفي التردّد.',
      'Both times now share one clock. Match the two frequency fragments to recover the last call.')),
    row(mono('DESK  9_._'),mono('M–6  _7.6')),panel),
    node('div','work',waiting,sound,replay,verdict,decisions));
  return ()=>{dead=true;stop();sound.removeAttribute('src');sound.load()};
}
