// Catalogue copy only. These cards never open an activity, answer, shared
// draft or save. Import this module only while visiting the archive.
import {roads, groupOf} from '../dispatch/wave/catalog.js'
import {items, groupOf as roomOf} from '../dispatch/third/catalog.js'
import {CASES} from '../dispatch/cases/catalog.js'
import {films} from '../dispatch/shorts/catalog.js'
import {programs} from '../dispatch/community/catalog.js'

const roadTips = [
  ['خذ نظرة على أطراف المشهد قبل أول قرار.','إذا رجعت للمشهد، بدّل اختيار واحد عشان تعرف وش غيّر النتيجة.'],
  ['اسمع المقطع كامل مرّة قبل ما تلمس الأزرار.','اعزل صوت واحد كل مرّة ولاحظ متى يبدأ ومتى يختفي.'],
  ['لاحظ الحواف والكتابة الصغيرة على الغرض.','جرّب حركة وحدة، ثم راقب وش تغيّر في الغرض نفسه.'],
  ['اختر اللحظة اللي ودّك تبقى في بال المشاهد.','قارن نسختين من نفس اللقطة وغيّر التوقيت بينهما.'],
  ['ابدأ بالسطر اللي يعرّف الزائر بالتجربة.','راجع المعاينة، وتأكد أن الصورة والعنوان يروون نفس الفكرة.']
]
const shadowTips = [
  ['اسأل مين شاف الحادثة بعينه ومين سمع عنها.','اختر تفصيل واحد واتبع كيف تغيّر بين الإفادات.'],
  ['خذ عيّنة واضحة وخليها مرجعك للمقارنة.','ثبّت باقي الظروف وراجع الفرق اللي يتكرّر.'],
  ['حدّد أول شيء تبي المشاهد يلاحظه.','جرّب ترتيب ثاني وشوف وش صار مفهوم بدون شرح.'],
  ['اعرف وين نقطة الرجوع قبل أول حركة.','إذا ضاق الوقت، خلّ كل محاولة تختبر احتمال واحد.'],
  ['ابدأ بنسخة بسيطة وراجع المعاينة.','احتفظ بالنسخة الأقرب لهدفك قبل تجربة تعديل جديد.']
]
const caseTips = {
  'تحقيق':['راجع كل دليل لوحده. وش يثبت بشكل مباشر؟','قارن وقتين أو شاهدين. وش اللي ما يركب مع كلام الباقين؟'],
  'إخراج':['شاهد البداية والنهاية قبل ما تعدّل.','جرّب تغيّر توقيت لحظة وحدة، ثم راجع الأثر.'],
  'صوت':['حدّد أول صوت واضح وخله نقطة مرجعية.','تابع الوقفات بين الأصوات. أحيانًا الترتيب أهم من الشدّة.'],
  'مناوبة':['شوف وش تقدر تراجعه قبل ما يبدأ العدّ.','ركّز على أول اختلاف واضح بين المحاولتين.']
}
export function archiveGuide(key) {
  if (key==='dispatch/bell') return ['مفتاح النزيل',
    'اقلب بطاقة المفتاح، وبعدها شغّل تسجيل الاستقبال.',
    'راقب الفواصل بين دقّات الجرس.',
    'قارن ترتيب اللي سمعته بطريقة كتابة التحويلة على البطاقة.']
  const hit=/^dispatch\/(entry|case|short|club)-([1-9]\d{0,2})$/.exec(key)
  if (!hit) return
  const [,area,number]=hit
  const id=Number(number)
  if (area==='entry') {
    const row = (id<=200 ? roads : items).find(item=>item.id===id)
    if(!row)return
    const tips=id<=200 ? roadTips[groupOf(id)] : shadowTips[roomOf(id)]
    return [row.title,row.desc,...tips]
  }
  if (area==='case') {
    const file=CASES.find(item=>item.id===id)
    if (file) return [file.title,file.desc,...(caseTips[file.tag]||caseTips['تحقيق'])]
  }
  if (area==='short') {
    const film=films.find(item=>item.id===id)
    if (film) return [film.title,'جرّب تشوف المقطع كامل أول مرّة.',
      'في الإعادة، وقّف عند تغيّر الصوت أو الصورة.','ارجع ثانية قبل التغيّر وقارن اللي كان موجود باللي ظهر بعده.']
  }
  if (area==='club') {
    const event=programs.find(item=>item.id===id)
    if (event) return [event.title,event.intro,'اقرأ تعليمات النشاط قبل ما تبدأ الجولة.',
      'إذا كنت تلعب مع مجموعة، خذ ملاحظات كل واحد أول ثم قارنوا بينها.']
  }
}
