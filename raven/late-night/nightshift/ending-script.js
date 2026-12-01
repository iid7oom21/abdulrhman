// An original harbour venue, outside the main case. The Arabic and English texts are two readings of the same events.
export const title = ['النهاية أولًا', 'The Ending Comes First'];
export const intro = ['النهاية معروفة: سينما الرصيف تعود بعد تسع سنوات. السبب من صنعك. نحو ٤–٦ دقائق.',
  'You know the ending: the Pier Cinema reopens after nine years. The cause is yours to make. About 4–6 minutes.'];

export const stills = {
  open: {file:'../assets/photo/curtain-party.webp', width:768, height:512,
    description:['ستارة مخملية حمراء مفتوحة على خشبة مضاءة بأضواء صغيرة.', 'A red velvet curtain drawn back from a stage lit by a row of small lamps.']},
  closed: {file:'../assets/photo/curtain-closed.webp', width:768, height:512,
    description:['ستارة مخملية حمراء مسدلة فوق خشبة صغيرة.', 'A red velvet curtain drawn closed over a small stage.']}
};
export const ending = {
  label:['النهاية', 'The ending'],
  text:['أول ليلة من الربيع. سينما الرصيف، المغلقة منذ تسع سنوات، تفتح أبوابها، وكل مقعد فيها مشغول.',
    'The first night of spring. The Pier Cinema, closed for nine years, opens its doors, and every seat is taken.']
};
export const prompt = ['هذه النهاية. كيف وصلت المدينة إليها؟ رتّب الأحداث في سلسلة، كل حدث بعد ما يحتاجه. في السلسلة ثماني حلقات، وفي الصندوق أحداث وقعت فعلًا لكنها ليست كلها أسبابًا.',
  'That is the ending. How did the town get there? Put events in a chain, each one after what it needs. The chain has eight links, and the box holds things that really happened, not all of them causes.'];

export const events = {
  keys:['سلّم ورثة المالك المفاتيح لجمعية الحي.', 'The owner’s heirs handed the keys to the neighbourhood society.'],
  repairs:['دخل متطوعو الحي بالمفاتيح وأصلحوا السقف والأسلاك.', 'Neighbourhood volunteers let themselves in and fixed the roof and the wiring.'],
  inspect:['فحص المفتش السقف والأسلاك المُصلَحة ووقّع على سلامة المبنى.', 'The inspector checked the repaired roof and wiring and signed the building off as safe.'],
  licence:['أصدرت البلدية رخصة العرض بعد توقيع المفتش.', 'The council issued a screening licence once the inspector had signed.'],
  'own-projector':['فتح عامل العرض المتقاعد غرفة العرض وأعاد جهازها للعمل بقطع من البلدة الأخرى.', 'The retired projectionist unlocked the booth and got its own projector running with parts from the next town.'],
  'lent-projector':['أعارت الشاشة المكشوفة على الرصيف جهازها للصالة المرخّصة طوال الموسم.', 'The open-air screen on the quay lent its projector to the licensed hall for the season.'],
  'archive-film':['تبرّع أرشيف المرفأ بنسخة فيلم قديم انتهت حقوقه.', 'The harbour archive donated a print of an old film whose rights had run out.'],
  'festival-film':['اشترى المهرجان للصالة المرخّصة حق عرض فيلم الافتتاح.', 'The festival bought the licensed hall the rights to an opening film.'],
  radio:['أعلنت إذاعة المدينة موعد الافتتاح بعد صدور الرخصة.', 'The city radio announced the opening night once the licence was issued.'],
  posters:['كتب الأطفال اسم الفيلم على ملصقات وعلّقوها على أعمدة الرصيف.', 'The children lettered the film’s title on posters and hung them along the pier.'],
  door:['طُلي الباب الأمامي بالأزرق.', 'The front door was painted blue.'],
  cafe:['افتُتح مقهى جديد قرب الرصيف.', 'A new café opened near the pier.']
};
export const facts = {
  keys:['المفاتيح بيد من سيعيد فتحها', 'the keys in the hands of whoever will reopen it'],
  repaired:['سقف وأسلاك مُصلَحة', 'a repaired roof and wiring'],
  safe:['شهادة المفتش بأن المبنى آمن', 'the inspector’s certificate that the building is safe'],
  licence:['رخصة عرض من البلدية', 'a screening licence from the council'],
  projector:['جهاز عرض يعمل', 'a working projector'],
  film:['فيلم يحق لهم عرضه', 'a film they have the right to show'],
  word:['جمهور يعرف موعد الافتتاح', 'an audience that knows about the opening night']
};
// Why an event cannot happen without what it needs, in plain terms.
export const rules = {
  repairs:['لا يعمل المتطوعون في مبنى مقفل.', 'Volunteers can’t work in a locked building.'],
  inspect:['لا يوقّع المفتش على سقف يقطر وأسلاك مكشوفة.', 'The inspector won’t sign off a leaking roof and bare wiring.'],
  licence:['البلدية لا ترخّص مبنى لم يوقّع عليه المفتش.', 'The council licenses no building the inspector hasn’t signed off.'],
  'own-projector':['جهاز الصالة داخل المبنى المقفل.', 'The hall’s projector is inside the locked building.'],
  'lent-projector':['الشاشة المكشوفة لا تعير جهازها لصالة بلا رخصة.', 'The open-air screen lends its projector only to a licensed hall.'],
  'festival-film':['المهرجان لا يشتري حق عرض لصالة بلا رخصة.', 'The festival buys screening rights only for a licensed hall.'],
  radio:['الإذاعة لا تعلن عرضًا لم يُرخّص.', 'The radio won’t announce a screening that has no licence.'],
  posters:['لا يكتب الأطفال على الملصق فيلمًا لم يُعرف بعد.', 'The children can’t letter a poster for a film nobody has yet.']
};
export const endRules = {
  safe:['لا تُفتح صالة لم يوقّع المفتش على سلامتها.', 'No hall opens without the inspector’s signature.'],
  licence:['لا تفتح صالة أبوابها للعرض بلا رخصة.', 'No hall opens its doors to a screening without a licence.'],
  projector:['لا يبدأ عرض بلا جهاز يعمل.', 'No screening starts without a working projector.'],
  film:['لا عرض بلا فيلم يحق لهم عرضه.', 'There is no screening without a film they may show.'],
  word:['النهاية تقول إن كل مقعد مشغول، ولا يمتلئ مقعد بلا جمهور يعرف الموعد.', 'The ending says every seat is taken, and no seat fills without an audience that knows the date.']
};

const list = (items, t) => {
  const words = items.map(item => t(...facts[item]));
  return t(words.join(' و'), words.length > 1 ? words.slice(0, -1).join(', ') + ' and ' + words.at(-1) : words[0]);
};
const ordinal = (n, t, number) => t('الحلقة ' + number(n), 'link ' + number(n));
export function breakText(result, t, number) {
  if (result.at === 'end') return [
    t('انتهت السلسلة دون ' + list(result.missing, t) + '.', 'The chain ends without ' + list(result.missing, t) + '.'),
    ...result.missing.map(fact => t(...endRules[fact]))
  ];
  return [
    t(ordinal(result.at + 1, t, number) + '، «' + events[result.id][0].replace(/\.$/, '') + '»، تحتاج ' + list(result.missing, t) + '، ولم يثبت ذلك أي حدث قبلها.',
      'At ' + ordinal(result.at + 1, t, number) + ', “' + events[result.id][1].replace(/\.$/, '') + '” needs ' + list(result.missing, t) + ', and nothing before it established that.'),
    t(...rules[result.id])
  ];
}
export function linkNote(link, chain, t, number) {
  if (link.status === 'idle') return link.why === 'nothing'
    ? t('حدث فعلًا، لكنه لا يفسّر شيئًا من النهاية.', 'It really happened, but it explains nothing in the ending.')
    : t('جاء بعد أن ثبت ما يمنحه؛ لم يضف شيئًا.', 'It came after what it provides was already there; it adds nothing.');
  if (link.status === 'broken') return t('تحتاج: ', 'Needs: ') + list(link.missing, t);
  if (!link.after?.length) return t('لا يحتاج شيئًا قبله.', 'Needs nothing before it.');
  return t('بعد ', 'After ') + link.after.map(at => ordinal(at + 1, t, number)).join(t(' و', ' and ')) + '.';
}
export const gives = {
  keys:['يثبت: المفاتيح', 'Establishes: the keys'], repairs:['يثبت: الإصلاح', 'Establishes: the repairs'],
  inspect:['يثبت: السلامة', 'Establishes: safety'], licence:['يثبت: الرخصة', 'Establishes: the licence'],
  'own-projector':['يثبت: جهاز العرض', 'Establishes: a projector'], 'lent-projector':['يثبت: جهاز العرض', 'Establishes: a projector'],
  'archive-film':['يثبت: الفيلم', 'Establishes: a film'], 'festival-film':['يثبت: الفيلم', 'Establishes: a film'],
  radio:['يثبت: الجمهور', 'Establishes: an audience'], posters:['يثبت: الجمهور', 'Establishes: an audience'],
  door:['لا يثبت شيئًا تحتاجه النهاية', 'Establishes nothing the ending needs'], cafe:['لا يثبت شيئًا تحتاجه النهاية', 'Establishes nothing the ending needs']
};
const providers = {
  'own-projector':['جهاز الصالة نفسه', 'the hall’s own projector'], 'lent-projector':['جهاز الشاشة المكشوفة', 'the open-air screen’s projector'],
  'archive-film':['فيلم الأرشيف', 'the archive’s film'], 'festival-film':['فيلم المهرجان', 'the festival’s film'],
  radio:['إعلان الإذاعة', 'the radio announcement'], posters:['ملصقات الأطفال', 'the children’s posters']
};
export const routeName = (key, t) => key.split('|').map(id => t(...providers[id])).join(t('، ', ', '));

export const labels = {
  chain:['السلسلة', 'The chain'],
  count:(n, total, t) => t('الحلقات: ' + n + ' من ' + total, 'Links: ' + n + ' of ' + total),
  empty:['السلسلة فارغة. أضف أول حدث من الصندوق.', 'The chain is empty. Add a first event from the box.'],
  box:['صندوق الأحداث', 'The box of events'],
  add:['أضف إلى السلسلة', 'Add to the chain'],
  full:['السلسلة ممتلئة: أزل حلقة أولًا.', 'The chain is full: remove a link first.'],
  up:['قدّم', 'Earlier'], down:['أخّر', 'Later'], remove:['أزل', 'Remove'],
  check:['افحص السلسلة', 'Check the chain'],
  needOne:['أضف حدثًا واحدًا على الأقل قبل الفحص.', 'Add at least one event before checking.'],
  clear:['ابدأ سلسلة جديدة', 'Start a new chain'],
  holds:['السلسلة تفسّر النهاية', 'The chain explains the ending'],
  holdsLead:['كل حدث جاء بعد ما يحتاجه، وثبت كل ما تحتاجه النهاية.', 'Every event comes after what it needs, and everything the ending needs is established.'],
  breaks:['انقطعت السلسلة', 'The chain breaks'],
  missingTitle:['الشرط الناقص', 'The missing condition'],
  links:['الحلقات', 'The links'],
  unchecked:['لم تُفحص بعد الانقطاع.', 'Not checked after the break.'],
  found:(n, total, t) => t('التفسيرات المتماسكة التي وجدتها: ' + n + ' من ' + total + '.', 'Explanations that hold: ' + n + ' of ' + total + '.'),
  foundNone:['لم تجد تفسيرًا متماسكًا بعد.', 'No explanation has held yet.'],
  routesTitle:['تفسيرات مختلفة', 'Different explanations'],
  edit:['عدّل السلسلة', 'Edit the chain'],
  keep:['احفظ التفسير في دفتر أعمالي', 'Keep this explanation in my portfolio'],
  kept:['التفسير محفوظ في الدفتر', 'Explanation kept in your portfolio'],
  keepFailed:['تعذّر تأكيد الحفظ. يمكنك تنزيل ملف السلسلة بدلًا من ذلك.', 'Saving could not be confirmed. You can download the chain file instead.'],
  files:['ملف السلسلة', 'Chain file'],
  export:['نزّل ملف السلسلة', 'Download the chain file'],
  exportDone:['جُهّز ملف السلسلة للتنزيل.', 'The chain file is ready to download.'],
  exportFailed:['تعذّر تجهيز ملف السلسلة. حاول مرة أخرى.', 'The chain file could not be prepared. Try again.'],
  import:['افتح ملف سلسلة من جهازك', 'Open a chain file from your device'],
  importDone:['فُتحت السلسلة من الملف. هذا فحصها.', 'Chain opened from the file. Here is its check.'],
  importFailed:['تعذّر فتح الملف: ليس سلسلة من هذه اللعبة. سلسلتك الحالية باقية.', 'The file could not be opened: it isn’t a chain from this game. Your current chain is still here.'],
  missingPiece:['لم نجد هذا التفسير على هذا الجهاز. يمكنك بناء سلسلة جديدة.', 'This explanation isn’t on this device. You can build a new chain.'],
  brokenDraft:['تعذّرت قراءة السلسلة المحفوظة، فبدأت سلسلة جديدة.', 'The saved chain could not be read, so a new one has started.'],
  retry:['أعد تحميل الصورة', 'Retry image']
};
