import {CASES} from './cases/catalog.js';
import {visits,save,store,reduced} from './state.js';
const clues=['أمشي معك بلا خطى','أطول حين تميل الشمس','أقصر عند الظهيرة','أظهر على الجدار بلا حبر','قد يسبقني صاحبي وقد أسبقه','يفصلني عن الضوء جسم','أختفي في الظلام التام'];
const english=['I walk without footsteps','I grow longer as the sun sets','I shrink at noon','I appear on walls without ink','I can precede my owner or trail behind','An object separates me from light','I vanish in darkness'];
export function execute(command, en, at = new Date()) {
  const t = (ar,eng) => en ? eng : ar;
  const cmd = command.trim().toUpperCase().replace(/\s+/g, ' ');
  const pages=visits();
  const night=at.getHours()<5;
  const day = Math.floor(Date.UTC(at.getFullYear(),at.getMonth(),at.getDate())/86400000);
  const week=Math.floor((day+3)/7);
  const link=(line,hash,label)=>({line,href:new URL('./'+hash,import.meta.url).href,label});
  const ref=cmd.match(/^RAVEN-([0-9]{2})$/);
  if(ref && CASES[Number(ref[1])-1]){
    const item=CASES[Number(ref[1])-1];
    return link(item.title,'#case-'+item.id,t('افتح التحدي','Open challenge'));
  }
  switch(cmd){
    case 'HELP': return {line: 'TRACE · ARCHIVE · NIGHT · EYE · MEMO · WALL · WEEK · CLEAR\n'+t('اكتب أحد الأوامر أو أدخل كلمة الموسم.','Type a command or enter the word of the season.')};
    case 'المفتاح':case 'مفتاح':case 'KEY':
      return link(t('لقطت الكلمة بين اللحنين.','You caught the word between the melodies.'),'#short-71',t('اختبار السماعات','Headphone check'));
    case 'TRACE': return {line: t('03:17  •  انفتح الدرج\n03:18  •  انطفأ المصباح\n03:20  •  لا توقيع على الهامش','03:17  •  The drawer opened\n03:18  •  The lamp went out\n03:20  •  No signature in the margin')};
    case 'FILES':
    case 'ARCHIVE': return link(t('سجل منقّح  /  رصيف ▪▪  /  ملاحظة بلا اسم','Edited log  /  platform ▪▪  /  unsigned note'),'#archive',t('اقرأ الملاحظات','Read the notes'));
    case 'NIGHT': return {line:at.toLocaleTimeString(en?'en-GB':'ar-SA',{hour:'2-digit',minute:'2-digit',hour12:false})+'  ·  '+(night?t('انتهت الوردية. ابحث عن الظل تحت الدرج.','Shift over. Look for the shadow under the stairs.'):t('المناوبة الخاصة بين منتصف الليل والخامسة فجراً بتوقيتك.','Return between midnight and 05:00 local time.'))};
    case 'MEMO': return link(t('مذكرة الأسبوع','Weekly memo')+' '+week+'  /  '+(en?english:clues)[week%7],'#club-80',t('أرشيف منتصف الليل','Midnight archive'));
    case 'WALL':
      try{localStorage.setItem('raven.dispatch.wall','1')}catch{return {line:t('فعّل التخزين المحلي لفتح الخلفيات.','Allow local storage to unlock wallpapers.')}}
      return link(t('فُتح ملف الصور.','Image file opened.'),'#club-92',t('خلفيات الجوال','Phone wallpapers'));
    case 'WEEK': return link(t('اجمع حروف المقاطع 67 و69 و71 و73.','Collect the letters from 67, 69, 71 and 73.'),'#short-74',t('كلمة الأسبوع','Weekly word'));
    case 'ليلة': case 'LAYLA': return link(t('اكتملت الليلة. هذه بطاقتك السرية.','Night complete. Here is your secret card.'),'#reward',t('بطاقة الرصيف','Platform pass'));
    case 'الظل':case 'ظل':case 'SHADOW':
      save('season',true);
      return link(t('اكتمل الموسم. الظل رافقك سبع ليالٍ.','Season complete. The shadow stayed for seven nights.'),'#season',t('اختم الموسم','Collect the seal'));
    case 'EYE': case 'RAVEN-EYE-17':
      if(pages.length===3)return link(t('RAVEN-EYE-17  •  الشاهد الثالث كان في الصورة.','RAVEN-EYE-17  •  The third witness was in the frame.'),'#eye',t('سجل العين','Eye report'));
      return link(pages.length+' / 3  ·  '+t('زر الرئيسية والحلقات والاسم المحذوف في التبويب نفسه.','Visit Home, Episodes and The Deleted Name in one tab.'),'#map',t('خريطة الزيارات','Visit map'));
    case 'RAVEN':return {line:t('النسخة العامة من أرشيف رايفن.','The public RAVEN archive.')};
    case 'PLAY 1':return {line:'RAVEN 17',href:new URL('../episodes/?episode=1',import.meta.url).href,label:t('الحلقة الأولى','Episode one')};
    case 'CLEAR':return {line:''};
    default: return {invalid:true,line:t('أمر غير معروف. اكتب HELP لعرض الأوامر.','UNKNOWN COMMAND. Type HELP for the list.')};
  }
}
export function print(out, data){
  out.replaceChildren(document.createTextNode(data.line));
  out.style.whiteSpace='pre-line';
  if(data.href){
    const a=document.createElement('a');a.href=data.href;a.textContent=data.label;
    a.style.cssText='color:#eac68e;display:block;padding-block:.6rem';
    out.append(a);
  }
  if(data.invalid&&!reduced()&&store('glitch',true)){
    out.animate?.([{transform:'translateX(0)'},{transform:'translateX(-2px)',textShadow:'2px 0 #b96b69'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:155});
  }
}
