// Original characters at the harbour cinema, outside the main case. The Arabic and English texts are two readings of the same day.
export const title = ['الهدية التي غيّرت معناها', 'The Gift That Changed Its Meaning'];
export const intro = ['جرس واحد يمرّ بين ثلاثة. ما حدث بينهم قبله يجعله شكرًا أو اعتذارًا أو تذكارًا. نحو ٤–٦ دقائق.',
  'One bell passes between three people. What happened between them makes it thanks, an apology or a keepsake. About 4–6 minutes.'];
export const names = {suha:['سهى', 'Suha'], majid:['ماجد', 'Majid'], afaf:['عفاف', 'Afaf']};
const female = {suha:true, majid:false, afaf:true};
// Arabic verbs follow the person; English needs no change.
const verb = (who, f, m) => female[who] ? f : m;

export const stills = {
  shelf: {file:'../assets/photo/sound-museum.webp', width:768, height:512,
    description:['آلة تذاكر قديمة ومجسّم طاحونة وجرس نحاسي معلّق على حامله، فوق خزانة خشبية داكنة.', 'An old ticket machine, a model windmill and a brass bell hanging from its stand, on a dark wooden sideboard.']},
  counter: {file:'../assets/photo/lost-and-found.webp', width:800, height:400,
    description:['وشاح كحلي ومظلة بمقبض خشبي على منضدة، وخلفهما مصباح مكتب وأدراج.', 'A navy scarf and an umbrella with a wooden handle on a counter, a desk lamp and drawers behind them.']},
  windows: {file:'../assets/photo/seven-windows.webp', width:768, height:512,
    description:['سبع نوافذ مضاءة في واجهة قديمة: شخص يعزف الكمان، وآخر يطوي طيورًا من الورق، ومسنّ يصلح ساعة، وغرف فيها كتب وغرامافون ونباتات.', 'Seven lit windows in an old façade: someone playing the violin, someone folding paper birds, an older person mending a clock, and rooms of books, a gramophone and plants.']}
};

export const setting = [
  ['ثلاثين سنة رنّت سهى، دليلة صالة المرفأ، جرس الاستراحة النحاسي هذا قبل أن تُطفأ الأنوار. اليوم تعطيه لأحد زميليها: ماجد، عامل العرض المتدرّب، أو عفاف، موظفة الشباك. ومن يأخذه يعطيه للآخر.',
    'For thirty years Suha, the usher at the harbour cinema, rang this brass interval bell before the lights went down. Today she gives it to one of her two colleagues: Majid, the apprentice projectionist, or Afaf, at the ticket window. Whoever takes it gives it to the other.'],
  ['الجرس واحد في كل مرة. معناه عند كل يد يأتي مما حدث بين المعطي والآخذ قبل اليوم. اختر ما حدث، ومن يأخذه أولًا، وهل تُحكى قصته حين يُعطى من جديد.',
    'It is the same bell every time. What it means at each hand comes from what happened between giver and receiver before today. Choose what happened, who takes it first, and whether its story is told when it is passed on.']
];
export const brief = ['المطلوب: أن يصل الجرس إلى آخر من يأخذه شكرًا، ثم اعتذارًا، ثم تذكارًا من سهى، وأن يتغيّر معناه مرة في الطريق. قد تحتاج إلى أكثر من إعادة.',
  'Your brief: make the bell reach its last holder as thanks, then as an apology, then as a keepsake of Suha, and once make its meaning change on the way. It may take more than one replay.'];

export const events = {
  'first-night':['قبل عشر سنين: في أول ليلة لعفاف في السينما قادتها سهى إلى مقعدها، ورنّت الجرس من جديد لها وحدها حين تأخّرت بعد الاستراحة.',
    'Ten years ago: on Afaf’s first night at the cinema, Suha showed her to her seat, and rang the bell again just for her when she was late back from the interval.'],
  rewind:['الشهر الماضي: بقي ماجد بعد العرض الأخير يلفّ بكرات سهى بدلًا منها.', 'Last month: Majid stayed after the last show to rewind Suha’s reels for her.'],
  shift:['مطلع الشهر: أخذت عفاف وردية ماجد المسائية دون أن تسأله.', 'At the start of the month: Afaf took Majid’s evening shift without asking him.'],
  blame:['قبل أسبوعين: لامت سهى ماجد أمام المدير على شريط ممزّق، ثم تبيّن أن التمزّق قديم.', 'Two weeks ago: Suha blamed Majid in front of the manager for a torn print; the tear turned out to be old.'],
  cover:['الأسبوع الماضي: غطّت عفاف وردية ماجد حين مرضت أمه.', 'Last week: Afaf covered Majid’s shift when his mother was ill.'],
  ferry:['قبل ثلاث ليالٍ، ليلة العاصفة: مشى ماجد مع عفاف إلى آخر مركب وحمل حقيبتها.', 'Three nights ago, the night of the storm: Majid walked Afaf to the last boat and carried her bag.'],
  late:['أمس: أغلق ماجد باب الصالة في وجه عفاف حين وصلت بعد بدء العرض.', 'Yesterday: Majid shut the house door on Afaf when she arrived after the film had started.'],
  retire:['اليوم: آخر يوم لسهى في الصالة بعد ثلاثين سنة.', 'Today: Suha’s last day in the house after thirty years.']
};
// The giver's own words, for the reason that decides what the bell means.
const words = {
  'apology:blame':['كنت غلطانة ذاك اليوم قدّام المدير. الجرس لك.', 'I was wrong that day in front of the manager. The bell’s yours.'],
  'apology:shift':['أخذت ورديتك وما سألتك. سامحني.', 'I took your shift without asking. I’m sorry.'],
  'apology:late':['ما كان لازم أسكّر الباب في وجهك أمس.', 'I shouldn’t have shut the door on you yesterday.'],
  'thanks:rewind':['عشان البكرات اللي لفّيتها عني.', 'For the reels you rewound for me.'],
  'thanks:cover':['عشان الوردية اللي غطّيتيها عني.', 'For the shift you covered for me.'],
  'thanks:ferry':['عشان ليلة العاصفة والحقيبة.', 'For the night of the storm, and the bag.'],
  'keepsake:first-night':['تذكرين أول ليلة لك هنا؟ رنّيته لك وحدك.', 'Remember your first night here? I rang it just for you.'],
  'keepsake:retire':{male:['اليوم آخر يوم لي. خلّه عندك يذكّرك فيني.', 'It’s my last day. Keep it and remember me.'],
    female:['اليوم آخر يوم لي. خلّيه عندك يذكّرك فيني.', 'It’s my last day. Keep it and remember me.']},
  plain:{male:['خذه، يمكن تحتاجه في الاستراحة.', 'Take it. You might need it at the interval.'],
    female:['خذيه، يمكن تحتاجينه في الاستراحة.', 'Take it. You might need it at the interval.']}
};
export const meaningWord = {
  apology:['اعتذارًا', 'an apology'], thanks:['شكرًا', 'thanks'], keepsake:['تذكارًا', 'a keepsake'], plain:['جرسًا لا أكثر', 'a bell and nothing more']
};
const meaningName = {apology:['اعتذار', 'Apology'], thanks:['شكر', 'Thanks'], keepsake:['تذكار', 'Keepsake'], plain:['جرس فقط', 'Just a bell']};
export const meaningLabel = (m, t) => t(...meaningName[m]);

// One handover, told as it happens.
export function giving(step, t) {
  const g = t(...names[step.giver]), r = t(...names[step.receiver]);
  return t(g + ' ' + verb(step.giver, 'تعطي', 'يعطي') + ' الجرس ل' + r + '.', g + ' gives the bell to ' + r + '.');
}
// Spoken to one person, so some lines change with whether that person is a man or a woman.
export function said(step) {
  const line = step.why[0] ? words[step.why[0].meaning + ':' + step.why[0].id] : words.plain;
  return Array.isArray(line) ? line : line[female[step.receiver] ? 'female' : 'male'];
}
export function meaningLine(step, t) {
  const r = t(...names[step.receiver]), main = step.why[0];
  return main
    ? t('عند ' + r + ' صار الجرس ' + meaningWord[main.meaning][0] + '.', 'To ' + r + ' the bell is now ' + meaningWord[main.meaning][1] + '.')
    : t('لم يحدث بينهما قبل اليوم ما يعطيه معنى. عند ' + r + ' هو جرس فقط.', 'Nothing had happened between them to give it a meaning. To ' + r + ' it is just a bell.');
}
// Weaker reasons the same handover carries besides the one that decides it.
export function alsoLine(step, t) {
  const main = step.why[0]?.meaning;
  const more = [...new Set(step.why.map(row => row.meaning))].filter(m => m !== main);
  if (!more.length) return null;
  return t('ويحمل ' + more.map(m => meaningWord[m][0]).join(' و') + ' أيضًا، لكنه قبل كل شيء ' + meaningName[main][0] + '.',
    'It carries ' + more.map(m => meaningWord[m][1]).join(' and ') + ' too, but above all it is ' + meaningWord[main][1] + '.');
}
export const understands = (who, t) => t('ما ' + verb(who, 'تفهمه', 'يفهمه') + ' ' + names[who][0] + ' الآن', 'What ' + names[who][1] + ' takes it to mean');
export function toldText(run, t) {
  const [first, last] = run.steps, g = t(...names[last.giver]), r = t(...names[last.receiver]);
  if (!last.told) return t(g + ' لا ' + verb(last.giver, 'تحكي', 'يحكي') + ' شيئًا عن سهى.', g + ' says nothing about Suha.');
  const reached = verb(last.giver, 'وصلها', 'وصله');
  return first.meaning === 'plain'
    ? t('و' + verb(last.giver, 'تحكي', 'يحكي') + ' ' + g + ' ل' + r + ' أن الجرس ' + reached + ' من سهى، بلا قصة.', g + ' tells ' + r + ' the bell came from Suha, with no story to it.')
    : t('و' + verb(last.giver, 'تحكي', 'يحكي') + ' ' + g + ' ل' + r + ' أن الجرس ' + reached + ' من سهى ' + meaningWord[first.meaning][0] + '.', g + ' tells ' + r + ' it came from Suha as ' + meaningWord[first.meaning][1] + '.');
}
// One line per handover for the path at the end.
export const pathStep = (step, t) => t(names[step.giver][0] + ' ← ' + names[step.receiver][0], names[step.giver][1] + ' → ' + names[step.receiver][1]);
export const pathReason = (step, t) => step.why[0]
  ? t('السبب: ' + events[step.why[0].id][0], 'Because: ' + events[step.why[0].id][1])
  : t('لا سبب بينهما، فبقي جرسًا فقط.', 'No reason between them, so it stayed just a bell.');
export const toldNote = (told, t) => told ? t('حُكيت قصته عند التسليم.', 'Its story was told at the handover.') : t('لم تُحكَ قصته عند التسليم.', 'Its story was not told at the handover.');

export function headline(run, t) {
  const last = run.steps[1], r = t(...names[last.receiver]);
  return t('وصل الجرس إلى ' + r + ' ' + meaningWord[last.meaning][0], 'The bell reached ' + r + ' as ' + meaningWord[last.meaning][1]);
}
export function knowledge(run, t) {
  const [first, last] = run.steps, holder = t(...names[last.receiver]), middle = t(...names[first.receiver]);
  const rows = [];
  if (run.changed) rows.push(t('تغيّر معناه في الطريق: خرج من يد سهى ' + meaningWord[first.meaning][0] + ' ووصل إلى ' + holder + ' ' + meaningWord[last.meaning][0] + '.',
    'Its meaning changed on the way: it left Suha as ' + meaningWord[first.meaning][1] + ' and reached ' + holder + ' as ' + meaningWord[last.meaning][1] + '.'));
  if (last.told) rows.push(t(holder + ' ' + verb(last.receiver, 'تعرف', 'يعرف') + ' قصته كلها، من سهى إلى ' + middle + ' ثم إليه' + (female[last.receiver] ? 'ا' : '') + '.',
    holder + ' knows the whole story: from Suha to ' + middle + ', then to ' + (female[last.receiver] ? 'her' : 'him') + '.'));
  else if (first.meaning !== 'plain') rows.push(t(holder + ' لا ' + verb(last.receiver, 'تعرف', 'يعرف') + ' ما كان الجرس عند ' + middle + '؛ بقي ذلك عند' + (female[first.receiver] ? 'ها' : 'ه') + '.',
    holder + ' doesn’t know what the bell meant to ' + middle + '; that stayed with ' + (female[first.receiver] ? 'her' : 'him') + '.'));
  return rows;
}

export const briefText = {
  thanks:['يصل إلى آخر من يأخذه شكرًا', 'It reaches its last holder as thanks'],
  apology:['يصل إلى آخر من يأخذه اعتذارًا', 'It reaches its last holder as an apology'],
  keepsake:['يبقى عند آخر من يأخذه تذكارًا من سهى', 'Its last holder keeps it as a keepsake of Suha'],
  changed:['يتغيّر معناه في الطريق', 'Its meaning changes on the way']
};

export const labels = {
  past:['ما حدث قبل اليوم', 'What happened before today'],
  pastHint:['اختر ما شئت من الأحداث، أو لا شيء.', 'Choose any of these, or none.'],
  path:['من يأخذه أولًا من سهى؟', 'Who takes it first from Suha?'],
  route:(a, b, t) => t('سهى ← ' + a + ' ← ' + b, 'Suha → ' + a + ' → ' + b),
  told:['حين يُعطى الجرس للمرة الثانية', 'When the bell is passed on'],
  tell:['تُحكى قصته', 'Its story is told'],
  silent:['لا تُحكى قصته', 'Its story is not told'],
  briefs:['المطلوب', 'The brief'],
  play:['سلّم الجرس', 'Hand over the bell'],
  replay:['أعد التسليم من أوله', 'Replay the handovers'],
  pickFirst:['اختر من يأخذ الجرس أولًا.', 'Choose who takes the bell first.'],
  board:['قبل التسليم', 'Before the handover'],
  between:['بينهما قبل اليوم', 'Between them before today'],
  step:(n, total, t) => t('التسليم ' + n + ' من ' + total, 'Handover ' + n + ' of ' + total),
  next:['التسليم التالي', 'Next handover'],
  toResult:['أين انتهى الجرس؟', 'Where did the bell end up?'],
  pathTitle:['طريق الجرس', 'The bell’s path'],
  metNone:['لم تحقّق هذه الإعادة شيئًا من المطلوب.', 'This replay met nothing in the brief.'],
  thisPath:['يحقّقه هذا الطريق', 'This path meets it'],
  earlier:['تحقّق في إعادة سابقة', 'Met in an earlier replay'],
  notYet:['لم يتحقّق بعد', 'Not yet'],
  found:(n, total, t) => t('ما حقّقته حتى الآن: ' + n + ' من ' + total + '.', 'Met so far: ' + n + ' of ' + total + '.'),
  revise:['عدّل ما حدث', 'Change what happened'],
  reset:['ابدأ من جديد', 'Start again'],
  keep:['احفظ الطريق في دفتر أعمالي', 'Keep this path in my portfolio'],
  kept:['الطريق محفوظ في الدفتر', 'Path kept in your portfolio'],
  keepFailed:['تعذّر تأكيد الحفظ. يمكنك تنزيل ملف الطريق بدلًا من ذلك.', 'Saving could not be confirmed. You can download the path file instead.'],
  files:['ملف الطريق', 'Path file'],
  export:['نزّل ملف الطريق', 'Download the path file'],
  exportDone:['جُهّز ملف الطريق للتنزيل.', 'The path file is ready to download.'],
  exportFailed:['تعذّر تجهيز ملف الطريق. حاول مرة أخرى.', 'The path file could not be prepared. Try again.'],
  import:['افتح ملف طريق من جهازك', 'Open a path file from your device'],
  importDone:['فُتح الطريق من الملف. هذه نهايته.', 'Path opened from the file. Here is where it ends.'],
  importFailed:['تعذّر فتح الملف: ليس طريقًا من هذه اللعبة. طريقك الحالي باقٍ.', 'The file could not be opened: it isn’t a path from this game. Your current path is still here.'],
  missingPiece:['لم نجد هذا الطريق على هذا الجهاز. يمكنك أن تبدأ من جديد.', 'This path isn’t on this device. You can start again.'],
  brokenDraft:['تعذّرت قراءة المسودة المحفوظة، فبدأت من جديد.', 'The saved draft could not be read, so it has started again.'],
  retry:['أعد تحميل الصورة', 'Retry image']
};
