import {node,text,mono,photo,action,row} from './ui.js';

export function souvenir({scene,p,t,en,title,signal,say}){
  const home=p.ending===1;
  const code=home?'A':'B';
  const name=home?t('خلف الباب','Behind the door'):t('تحت العدّاد','Under the meter');
  const story=home?t('رنّ هاتفه قبل أن يدير المقبض. أبقى الباب مغلقًا. عند الفجر وجد المفتاح على العتبة، مربوطًا بشريط الإيصال. بقي الصندوق مفقودًا.',
    'His phone rang just before he turned the handle. He kept the door shut. At dawn he found the key on the step, tied to a strip of receipt paper. The box was gone.'):
    t('عاد ضوء الدورية إلى المضخّة. تحت العدّاد وجدوا الصندوق مفتوحًا، وفيه نسخة ثانية من إيصال التسليم. وحين اتصلوا بصاحبه، لم يُجب.',
    'The patrol swept its lights across the pump. Below the meter sat an open box with a second receipt inside. When they called the owner, nobody answered.');
  const caption=home?t('مفتاح على العتبة','A key on the step'):t('إيصال بلا صاحب','An unclaimed receipt');
  // Tie the finding to the player's decision without assigning blame.
  const inference=home
    ? t('كان المفتاح في الخزنة لحظة التوقيع. فمَن ترك المفتاح على العتبة؟',
        'The key was in the safe when the receipt was signed. Who left a key on the step?')
    : t('وصلت الدورية إلى الصندوق مفتوحًا. حتى الإيصال الثاني لا يثبت مَن تسلّمه.',
        'The patrol found the open box. Even the second receipt cannot establish who took delivery.');
  const canvas=node('canvas','card');
  canvas.width=1000;canvas.height=1250;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',title+' · '+name+' · '+caption);
  const filename='RAVEN-Last-Shift-'+code+'.png';
  const save=action(t('احفظ البطاقة PNG','Save PNG card'),()=>{
    const a=node('a');
    a.href=url;a.download=filename;a.click();
  },'main');
  const link=new URL('https://iid7oom21.github.io/abdulrhman/raven/dispatch/');
  if(en)link.searchParams.set('lang','en');
  link.hash='patrol';
  const share=action(t('شارك اللعبة','Share game'),async()=>{
    try{
      const file=new File([blob],filename,{type:'image/png'});
      if(navigator.share&&navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file],title,text:title+'  '+link.href});
      }else if(navigator.share)await navigator.share({title,url:link.href});
      else{
        await navigator.clipboard.writeText(link.href);
        say(t('نُسخ رابط اللعبة دون تقدّمك.','Game link copied without progress.'));
      }
    }catch(e){
      if(e.name!=='AbortError')say(link.href);
    }
  });
  const actions=row(save,share);
  save.disabled=share.disabled=true;
  const info=node('div','work',mono('03:19  /  '+code+'    0'+p.ending+' / 02'),node('h2','final',name),text(story),
    node('div','ruling',text(t('دليل الوردية','Shift finding')),
      node('strong','',t('وُقّع الإيصال قبل أن يخرج المفتاح بدقيقتين. رواية الحارس لا تطابق السجلّ.',
        'The receipt was signed two minutes before the key left the safe. The log contradicts the guard’s story.'))),
    node('p','inference',inference),
    actions,node('small','',t('جرّب القرار الآخر في وردية جديدة.','Start a new shift to try the other decision.')));
  const nextCase=node('a','action',t('القضية التالية · مفتاح النزيل','Next case · The Guest Key'));
  nextCase.href='#bell';
  info.append(nextCase);
  scene.append(canvas,info);
  const img=new Image();
  let url,blob,dead=false;
  async function print(){
    await Promise.all([document.fonts.load('500 88px RavenKufi'),document.fonts.load('600 44px RavenText')]).catch(()=>{});
    if(dead||signal.aborted)return;
    const c=canvas.getContext('2d');
    c.fillStyle='#060f16';c.fillRect(0,0,1000,1250);
    if(img.naturalWidth){
      const ratio=Math.max(1000/img.width,980/img.height);
      c.drawImage(img,(1000-img.width*ratio)*(home ? .5 : .09),0,img.width*ratio,img.height*ratio);
    }
    const gradient=c.createLinearGradient(0,0,0,1000);
    [[0,'#03101bce'],[.34,'#0a0f1400'],[.68,'#06101766'],[.96,'#060f16']].forEach(([i,color])=>gradient.addColorStop(i,color));
    c.fillStyle=gradient;c.fillRect(0,0,1000,1000);
    const gold='#f5d4a0',ice='#aeebfa';
    c.strokeStyle='#eac58aaf';c.lineWidth=2;c.strokeRect(38,38,924,1174);
    c.textAlign='center';
    function write(s,y,font,color){
      c.font=font;c.fillStyle=color;c.fillText(s,500,y,865);
    }
    write('R A V E N    /    NIGHT  SHIFT    ·    0 6',126,'600 34px monospace',gold);
    c.direction=en?'ltr':'rtl';
    write(title,780,'500 66px RavenKufi, sans-serif',gold);
    write(name,930,'500 104px RavenKufi, sans-serif','#fbf4e5');
    write(caption,1016,'500 45px RavenText, sans-serif',ice);
    c.direction='ltr';
    for(let x=144;x<=856;x+=10){
      const h=2+26*Math.abs(Math.sin(x*.035)*Math.cos(x*.073));
      c.fillStyle=x<500?gold:ice;c.fillRect(x,1083-h/2,3,h);
    }
    write('02:17   /   02:19      •      ENDING  '+code,1161,'32px monospace',gold);
    canvas.toBlob(data=>{
      if(dead||signal.aborted)return;
      if(!data){say(t('تعذّر إنشاء البطاقة.','Card generation failed.'));return}
      blob=data;
      url=URL.createObjectURL(data);save.disabled=share.disabled=false;
    });
  }
  img.onload=img.onerror=print;img.src=home?photo(4):'../assets/home/last-shift.webp';
  return ()=>{dead=true;if(url)URL.revokeObjectURL(url)};
}
