import {el,p,title,note,stamp,group,row,card,grid,button,link,field,input,select,status,fold,file,actions} from './ui.js';
import {save,store} from '../state.js';
import {work,site} from './editorial.js';

const localNote = 'مسوّدة خاصة بهذا المتصفح. لا تُرفع البيانات إلى الموقع.';
const persisted = (key,value,msg) => {
  msg.textContent = save(key,value) ? 'حُفظت على الجهاز' : 'التخزين معطّل. نزّل نسخة قبل مغادرة الصفحة.';
};
export function media(root,api) {
  const {exportText} = actions(api);
  const key = 'press.media.v1', draft = store(key,{});
  const platform = select(['Instagram','X']), when = input('date');
  const stats = ['المتابعون في تاريخ القياس','المشاهدات خلال ٣٠ يومًا','التفاعلات خلال ٣٠ يومًا'];
  const numbers = stats.map(()=>input('number',{min:0,max:1e12,step:1,inputmode:'numeric'}));
  const highlight = input(), source = input('text',{placeholder:'اسم التقرير أو رابط المنشور'});
  const fields = [platform,when,...numbers,highlight,source], msg = status(), preview = card();
  fields.forEach((f,i)=>{if(typeof draft[i]==='string') f.value=draft[i]});
  function render() {
    const [followers,views,engagement] = numbers.map(n=>n.valueAsNumber);
    const date = new Date();
    date.setMinutes(date.getMinutes()-date.getTimezoneOffset());
    when.max = date.toISOString().slice(0,10);
    const valid = fields.every(f=>f.value.trim() && f.checkValidity());
    const name = platform.selectedOptions[0]?.textContent;
    const lines = ['RAVEN  /  @iid7oom211 · '+name, 'تاريخ القياس  '+when.value,
      ...stats.map((s,i)=>s+'   '+Number(numbers[i].value).toLocaleString('ar')),
      ...(views>0?['التفاعلات إلى المشاهدات   '+(100*engagement/views).toFixed(2)+'٪']:[]),
      'أبرز نتيجة  '+highlight.value, 'المصدر  '+source.value,
      'إحصاءات مُدخلة يدويًا. يُرفق تقرير المنصة قبل الإرسال.',
      'مقترح شراكة  تجربة أداة إبداعية في مشهد قصير ومقارنة النتيجة قبل المونتاج وبعده، مع الإفصاح عن الرعاية.',site];
    preview.replaceChildren(stamp('@iid7oom211  /  '+name), valid
      ? group('report',title(followers.toLocaleString('ar')+' متابع'),lines.slice(1).map(s=>p(s)))
      : note('أدخل أرقام المنصة مع تاريخ غير مستقبلي ومصدر ونتيجة لإعداد البطاقة. استخدم أعدادًا صحيحة غير سالبة.'));
    output.disabled = !valid;
    return valid?lines.join('\n'):'';
  }
  const output = exportText('تنزيل عرض الرعاية','raven-partnership.txt',render);
  fields.forEach(f=>f.oninput=render);
  root.append(row(link('Instagram · @iid7oom211','https://www.instagram.com/iid7oom211/'),link('X · @iid7oom211','https://x.com/iid7oom211')),
    note('لا يوجد ربط بحسابات المنصات. '+localNote),
    grid(field('المنصة',platform),field('تاريخ القياس',when),stats.map((s,i)=>field(s,numbers[i])),
      field('أبرز نتيجة مثبتة',highlight),field('مرجع القياس',source)),
    preview,row(button('حفظ المسوّدة',()=>{persisted(key,fields.map(f=>f.value),msg);if(render())api.done()}),
      output,button('مسح المسوّدة',()=>{fields.forEach((f,i)=>f.value=i?'':'0');persisted(key,[],msg);render()})),msg);
  render();
}

export function roadmap(root,api,credits=false) {
  const key = credits?'press.thanks.v1':'press.season.v1';
  const groups = credits?['فكرة','ترجمة','تعليق ملهم','تصميم','موسيقى']:['قيد العمل','قادم قريبًا','مُنجز'];
  const initial = credits?[['الكتابة والإخراج','عبدالرحمن العتيبي']]:work.map(w=>[groups[2],w[0]]);
  const saved = store(key,[]);
  const entries = Array.isArray(saved)?saved.filter(e=>Array.isArray(e)&&groups.includes(e[0])&&typeof e[1]==='string').slice(0,80):[];
  const view = group(credits?'reel':'lanes'), cat = select(groups), name = input('text',{maxlength:70});
  const agree = input('checkbox'), msg = status(), edits = group('edits');
  const {exportText} = actions(api);
  function render() {
    const lines = initial.concat(entries);
    const cards = credits
      ? lines.map(([role,label])=>group('name',stamp(role),title(label)))
      : groups.map(g=>{
          const titles = lines.filter(([s])=>s===g).map(([,name])=>p(name));
          return card(stamp(g),titles.length ? titles : note('لا إعلانات حتى الآن'));
        });
    view.replaceChildren(...cards);
    edits.replaceChildren(...entries.map(([g,label],i)=>{
      const move = select(groups);
      move.value = groups.indexOf(g);
      move.ariaLabel='تصنيف '+label;
      move.onchange=()=>{entries[i][0]=groups[+move.value];update()};
      return row(el('span',{},label),move,button('حذف',()=>{entries.splice(i,1);update()}));
    }));
  }
  function update() {
    persisted(key,entries,msg);
    render();
    api.done();
  }
  function add() {
    const text = name.value.trim();
    if (!text || !agree.checked) {msg.textContent='اكتب اسمًا وأكّد الموافقة أولًا.';return}
    if (entries.length>=80 || entries.some(e=>e[1]===text)) {msg.textContent='الاسم مكرر أو بلغت حدّ ٨٠ إضافة.';return}
    entries.push([groups[+cat.value],text]);
    name.value='';agree.checked=false;
    update();
  }
  const output = () => ['RAVEN',...initial.concat(entries).map(([g,label])=>g+'   /   '+label)].join('\n');
  const sign = credits?'أذن صاحب المساهمة بظهور اسمه أو لقبه.':'العنوان معتمد وخالٍ من حرق الأحداث.';
  root.append(stamp(credits?'RAVEN   /   END CREDITS':'RAVEN   /   SEASON BOARD'),
    view,note('تظهر إضافاتك هنا لك وحدك. '+localNote),
    fold(credits?'إعداد نسخة شكر':'تعديل نسخة الموسم',grid(field(credits?'نوع المساهمة':'الحالة',cat),field(credits?'الاسم أو اللقب':'عنوان العمل',name)),
      el('label',{class:'pr-check'},agree,sign),row(button('إضافة',add),msg),edits),
    row(exportText('تنزيل النسخة النصية',credits?'credits.txt':'season-board.txt',output)));
  render();
}

export function watchNight(root,api) {
  const {download,copy,exportText} = actions(api);
  const place=input(),date=input('datetime-local'),preview=card();
  const checks=['موافقة الجهة المستضيفة','الحصول على حق العرض العام','اختبار الشاشة والصوت ورمز QR'].map(text=>{
    const check=input('checkbox');
    return el('label',{class:'pr-check'},check,text);
  });
  function update() {
    const ready = place.value.trim()&&date.value&&date.checkValidity();
    const body = ['ليلة رايفن  /  '+place.value.trim(),new Date(date.value).toLocaleString('ar-SA-u-ca-gregory',{dateStyle:'long',timeStyle:'short'}),
      'نلتقي لنشاهد حلقة قصيرة من RAVEN 17. أيّ صوت غيّر قراءتك للّقطة؟ نتحدّث بعدها ونختتم بتحدّي الأركيد «لا تفتح للنسخة».',
      '٣٠ دقيقة · التوقيت المحلي للقاعة',site+'#game-51'].join('\n');
    preview.replaceChildren(ready?p(body):note('اختر المكان والتوقيت لعرض مسوّدة الدعوة.'));
    invite.querySelectorAll('button').forEach(b=>b.disabled=!ready);
    return ready?body:'';
  }
  const invite = row(copy('نسخ مسوّدة الدعوة',update),exportText('تنزيل الدعوة','night.txt',update));
  place.oninput=date.oninput=update;
  root.append(row(download('ملصق البرنامج مع QR · PDF',file('watch-night.pdf')),link('حلقات العرض','../episodes/'),link('تحدّي الأركيد','../#game-51')),
    card(stamp('30 MIN  /  LOCAL SCREENING'),title('خطة الأمسية'),
      p('افتتح الحلقة بسؤال عن الصوت. بعد العرض، استمع إلى إجابتين مختلفتين ثم امسح الرمز لخوض التحدّي الجماعي.'),
      checks,note('مقترح للتنسيق مع مقهى أو نادٍ ثقافي. هذه القائمة لا تمنح حقّ العرض ولا تحجز الموعد.')),
    grid(field('المكان',place),field('وقت القاعة المحلي',date)),preview,invite);
  update();
}
