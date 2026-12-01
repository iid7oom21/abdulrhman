// Original characters on a storm night at the harbour, outside the main case.
// The Arabic and English texts are two readings of the same night.
export const title = ['الخصمان والعاصفة', 'Two Rivals and a Storm'];
export const intro = ['العاصفة أطفأت كهرباء المرفأ. عند فهد جهاز العرض، وعند ريّا اللمبة والوقود، ولا يستطيع أحدهما أن يعرض الفيلم وحده. نحو ٥–٧ دقائق.',
  'The storm has cut the harbour’s power. Fahad has the projector, Rayya has the lamp and the fuel, and neither can show the film alone. About 5–7 minutes.'];
export const names = {fahad:['فهد', 'Fahad'], rayya:['ريّا', 'Rayya']};

export const stills = {
  boat: {file:'../assets/photo/tide-harbor.webp', width:764, height:508,
    description:['مركب صغير بغطاء من القماش تحت قنطرة حجرية عند الغسق، وأضواء المرفأ على الماء.', 'A small boat with a canvas cover under a stone arch at dusk, harbour lights on the water.']},
  screen: {file:'../assets/photo/fabric-wind.webp', width:764, height:508,
    description:['قماش أحمر مشدود بالحبال فوق الرصيف تشدّه الريح، وأضواء الشارع خلفه.', 'A red cloth roped across the quay, straining in the wind, with the street lamps behind it.']},
  reel: {file:'../assets/photo/reel-run.webp', width:800, height:400,
    description:['بكرة فيلم على أرضية خشبية بين صفوف المقاعد الحمراء.', 'A film reel on the wooden floor between rows of red seats.']},
  house: {file:'../assets/photo/director-cinema.webp', width:764, height:430,
    description:['مدخل سينما قديمة بأبواب زجاجية وشباك تذاكر مضاء.', 'The entrance of an old cinema with glass doors and a lit ticket window.']}
};

export const setting = [
  ['منذ سنوات يتنافس فهد، عامل العرض في سينما المرفأ القديمة، وريّا، صاحبة الشاشة المكشوفة على الرصيف، على جمهور واحد. الليلة فيلم ختام المهرجان، ونسخته الوحيدة تصل على مركب ٩:٠٠. إن لم يبدأ العرض ١٠:٠٠ تنقله إدارة المهرجان إلى بلدة أخرى.',
    'For years Fahad, projectionist at the old harbour cinema, and Rayya, who runs the open-air screen on the quay, have fought over the same audience. Tonight is the festival’s closing film, and its only print arrives on the nine o’clock boat. If the show hasn’t started by ten, the festival moves it to another town.'],
  ['عند فهد الجهاز الوحيد تحت سقف، ومولّد بلا وقود، ولمبة جهازه احترقت الأسبوع الماضي. عند ريّا لمبة احتياطية من الطراز نفسه وآخر جالون وقود على الرصيف، وقماش شاشتها يتمزّق في الريح. صندوق النسخة أثقل من أن يصعد به واحد درج غرفة العرض، وإطار الشاشة أعرض من أن تحمله ريّا وحدها. المطر يبلغ الرصيف ٩:٤٠.',
    'Fahad has the only projector under a roof and a generator with no fuel; his lamp blew last week. Rayya has a spare lamp of the same model and the last can of fuel on the quay, and her screen cloth is tearing in the wind. The print case is too heavy for one person on the booth stairs, and the screen frame too wide for Rayya to carry alone. The rain reaches the quay at 9:40.']
];
export const brief = ['اجعلهما يتعاونان. في كل جولة اختر اتفاقًا إن أردت، ثم ما يفعله كل منهما. في آخر كل جولة تُراجَع المساعدة، ومشاركة الموارد، والوفاء بالاتفاقات.',
  'Get them to work together. Each round, choose an agreement if you want one, then what each of them does. At the end of every round, help, shared resources and kept agreements are reviewed.'];

export const roundsText = [
  {still:'boat', title:['الجولة الأولى', 'Round one'],
    context:['يرسو مركب التاسعة وصندوق النسخة على سطحه. فهد ينتظر عند السلّم، وريّا عند حبال شاشتها. لم يتبادلا كلمة منذ الصيف.',
      'The nine o’clock boat ties up with the print case on deck. Fahad waits by the gangway; Rayya is at her screen ropes. They haven’t spoken since the summer.']},
  {still:'screen', title:['الجولة الثانية', 'Round two'],
    context:['الريح تشدّ قماش ريّا حتى يصفّر الحبل. الغيم فوق الرصيف ثقيل، والمطر بعد عشرين دقيقة.',
      'The wind pulls Rayya’s cloth until the rope sings. The cloud over the quay is heavy; the rain is twenty minutes off.']},
  {still:'reel', title:['الجولة الثالثة', 'Round three'],
    context:['بلغ المطر الرصيف. في الصالة ينتظر من حضر مبكرًا، والساعة تقترب من العاشرة.',
      'The rain has reached the quay. In the house the early arrivals wait, and it is getting on for ten.']}
];

export const pactText = {
  none:['بلا اتفاق في هذه الجولة', 'No agreement this round'],
  'lamp-frame':['ريّا تعطي فهد اللمبة والجالون الآن، وفهد يحمل إطار شاشتها معها في هذه الجولة أو التي بعدها.', 'Rayya gives Fahad the lamp and the can now; Fahad carries her screen frame with her this round or the next.'],
  'case-frame':['يحملان صندوق النسخة معًا الآن، وفهد يحمل إطار شاشتها معها في الجولة التي بعدها.', 'They carry the print case together now; Fahad carries her screen frame with her next round.'],
  'crowd-half':['ريّا تجيء بجمهورها إلى صالة فهد، والإيراد مناصفة بعد العرض.', 'Rayya brings her audience to Fahad’s house; the takings are split in half after the show.']
};
export const moveText = {
  fahad: {
    case:['يحمل صندوق النسخة', 'Carry the print case'],
    frame:['يحمل إطار شاشة ريّا معها', 'Carry Rayya’s screen frame with her'],
    ready:['يركّب اللمبة ويشغّل المولّد', 'Fit the lamp and start the generator'],
    wait:['يبقى في غرفة العرض', 'Stay in the booth']
  },
  rayya: {
    case:['تحمل الصندوق مع فهد', 'Carry the case with Fahad'],
    frame:['تحمل إطار شاشتها', 'Carry her screen frame'],
    crowd:['تجيء بجمهورها إلى الصالة', 'Bring her audience to the house'],
    wait:['تبقى عند شاشتها', 'Stay by her screen']
  }
};
export const giftText = {lamp:['تعطي فهد اللمبة', 'Give Fahad the lamp'], can:['تعطي فهد الجالون', 'Give Fahad the can']};
export const finalText = {
  prompt:['بعد العرض، والإيراد على الطاولة. ماذا يفعل فهد؟', 'After the show, with the takings on the table. What does Fahad do?'],
  split:['يقسم الإيراد نصفين أمام ريّا', 'Split the takings in half in front of Rayya'],
  keep:['يحتفظ بالإيراد كله', 'Keep all the takings']
};

// Shown with every choice that is not open to them, in the words a person would use.
export const refusals = {
  betrayed:['ترفض ريّا: أخلف فهد وعده معها الليلة.', 'Rayya refuses: Fahad broke his word to her tonight.'],
  made:['هذا الاتفاق قائم من جولة سابقة.', 'This agreement already stands from an earlier round.'],
  'frame-done':['إطار ريّا تحت السقف بالفعل.', 'Rayya’s frame is already under cover.'],
  'frame-soaked':['ابتلّ إطار ريّا وتمزّق قماشه.', 'Rayya’s frame is soaked and its cloth torn.'],
  'too-late':['ترفض ريّا: الجولة التي بعدها تأتي بعد المطر، وسيكون إطارها قد ابتلّ.', 'Rayya refuses: the round after this one comes after the rain, and her frame would be soaked by then.'],
  'case-done':['الصندوق في غرفة العرض بالفعل.', 'The case is already in the booth.'],
  'crowd-done':['جمهور ريّا في الصالة بالفعل.', 'Rayya’s audience is already in the house.'],
  'lamp-done':['اللمبة عند فهد بالفعل.', 'Fahad already has the lamp.'],
  'can-done':['الجالون عند فهد بالفعل.', 'Fahad already has the can.'],
  'gift-grudge':['لن تعطي ريّا خصمها شيئًا بلا اتفاق، ولم يساعدها بعد.', 'Rayya won’t hand her rival anything without an agreement, and he hasn’t helped her yet.'],
  'case-grudge':['لن تحمل ريّا صندوق خصمها بلا اتفاق، ولم يساعدها بعد.', 'Rayya won’t carry her rival’s case without an agreement, and he hasn’t helped her yet.'],
  'crowd-grudge':['لن ترسل ريّا جمهورها إلى صالة خصمها بلا اتفاق.', 'Rayya won’t send her audience to her rival’s house without an agreement.'],
  'frame-grudge':['لن يحمل فهد إطار خصمته بلا اتفاق، ولم تعطه شيئًا بعد.', 'Fahad won’t carry his rival’s frame without an agreement, and she hasn’t given him anything yet.'],
  missing:['لا يستطيع بعد: لا بد أن تكون اللمبة والجالون عنده.', 'Not yet: he needs both the lamp and the can.'],
  'ready-done':['الجهاز جاهز بالفعل.', 'The projector is already ready.'],
  agreed:['اتفاق هذه الجولة يحدّد هذا الفعل.', 'This round’s agreement settles this move.']
};

export const status = {
  case:{ferry:['الصندوق عند المركب', 'The case is at the boat'], booth:['الصندوق في غرفة العرض', 'The case is in the booth']},
  gear:{none:['اللمبة والجالون عند ريّا', 'Rayya has the lamp and the can'], some:['بعض العدة عند فهد', 'Fahad has part of the kit'], all:['اللمبة والجالون عند فهد', 'Fahad has the lamp and the can']},
  ready:{false:['الجهاز بلا لمبة ولا كهرباء', 'The projector has no lamp and no power'], true:['الجهاز جاهز', 'The projector is ready']},
  frame:{quay:['إطار ريّا على الرصيف', 'Rayya’s frame is on the quay'], shelter:['إطار ريّا تحت السقف', 'Rayya’s frame is under cover'], soaked:['إطار ريّا ابتلّ', 'Rayya’s frame is soaked']},
  crowd:{quay:['جمهور ريّا على الرصيف', 'Rayya’s audience is on the quay'], cinema:['جمهور ريّا في الصالة', 'Rayya’s audience is in the house']}
};

// What is still owed while a promise stands.
const owed = {
  'lamp-frame':['يحمل فهد الإطار مع ريّا في الجولة التالية', 'Fahad carries the frame with Rayya next round'],
  'case-frame':['يحمل فهد الإطار مع ريّا في الجولة التالية', 'Fahad carries the frame with Rayya next round'],
  'crowd-half':['الإيراد مناصفة بعد العرض', 'the takings are halved after the show']
};
// One line for each thing that happened in a round, for the review at its end.
export function eventText(e, t) {
  switch (e.kind) {
    case 'pact': return t('اتفقا: ' + pactText[e.id][0], 'Agreed: ' + pactText[e.id][1]);
    case 'share': return e.gifts.length === 2
      ? t('أعطت ريّا فهد اللمبة والجالون.', 'Rayya gave Fahad the lamp and the can.')
      : e.gifts[0] === 'lamp' ? t('أعطت ريّا فهد اللمبة.', 'Rayya gave Fahad the lamp.') : t('أعطت ريّا فهد الجالون.', 'Rayya gave Fahad the can.');
    case 'help':
      if (e.id === 'case') return t('ساعدت ريّا فهد في حمل الصندوق إلى غرفة العرض.', 'Rayya helped Fahad carry the case up to the booth.');
      if (e.id === 'frame') return t('ساعد فهد ريّا في حمل إطار شاشتها إلى تحت السقف.', 'Fahad helped Rayya carry her screen frame under cover.');
      return t('جاءت ريّا بجمهورها إلى صالة فهد.', 'Rayya brought her audience to Fahad’s house.');
    case 'alone':
      if (e.id === 'case') return e.who === 'fahad'
        ? t('حاول فهد حمل الصندوق وحده فلم يقدر على الدرج.', 'Fahad tried to carry the case alone and couldn’t manage the stairs.')
        : t('انتظرت ريّا عند الصندوق، ولم يأتِ فهد.', 'Rayya waited by the case, and Fahad never came.');
      return e.who === 'rayya'
        ? t('حاولت ريّا حمل الإطار وحدها فلم تقدر عليه في الريح.', 'Rayya tried to carry the frame alone and couldn’t hold it in the wind.')
        : t('جاء فهد إلى الإطار، ولم تكن ريّا عنده.', 'Fahad came to the frame, and Rayya wasn’t there.');
    case 'ready': return t('ركّب فهد اللمبة وشغّل المولّد. الجهاز جاهز.', 'Fahad fitted the lamp and started the generator. The projector is ready.');
    case 'kept': return e.id === 'crowd-half'
      ? t('وفى فهد بوعده: قسم الإيراد نصفين.', 'Fahad kept his word: he split the takings in half.')
      : t('وفى فهد بوعده: جاء ليحمل الإطار مع ريّا.', 'Fahad kept his word: he came to carry the frame with Rayya.');
    case 'broken': return e.id === 'crowd-half'
      ? t('أخلف فهد وعده: احتفظ بالإيراد كله.', 'Fahad broke his word: he kept all the takings.')
      : t('أخلف فهد وعده: لم يحمل الإطار مع ريّا في موعده.', 'Fahad broke his word: he didn’t carry the frame with Rayya when he had promised.');
    case 'pending': return t('وعد قائم: ' + owed[e.id][0] + '.', 'Standing promise: ' + owed[e.id][1] + '.');
    case 'lapsed': return e.why === 'no-show'
      ? t('لم يُعرض الفيلم، فلا إيراد يُقسم، وسقط وعد المناصفة.', 'The film never ran, so there were no takings to split and the promise lapsed.')
      : t('لم يأتِ جمهور ريّا، فسقط وعد المناصفة.', 'Rayya’s audience never came, so the promise to halve the takings lapsed.');
    case 'rain': return t('بلغ المطر الرصيف وإطار ريّا ما زال هناك: ابتلّ وتمزّق قماشه.', 'The rain reached the quay with Rayya’s frame still out: it is soaked and the cloth has torn.');
    default: return '';
  }
}
// The review sorts a round's events under the three things the brief asks to be reviewed.
export const ledger = {
  help:{title:['مساعدة', 'Help'], kinds:['help', 'alone'], none:['لا مساعدة في هذه الجولة.', 'No help this round.']},
  share:{title:['مشاركة مورد', 'Shared resources'], kinds:['share'], none:['لم يُتقاسم مورد في هذه الجولة.', 'Nothing was shared this round.']},
  pacts:{title:['الاتفاقات', 'Agreements'], kinds:['pact', 'kept', 'broken', 'pending', 'lapsed'], none:['لا اتفاق في هذه الجولة.', 'No agreement this round.']},
  other:{title:['وما حدث أيضًا', 'Also'], kinds:['ready', 'rain'], none:null}
};

export const endings = {
  together:['عرض واحد لشاشتين', 'One show, two screens'],
  cost:['عُرض الفيلم، وانكسر شيء', 'The film ran, and something broke'],
  dark:['الصالة مطفأة', 'The house stayed dark']
};
export function outcome(night, t) {
  const s = night.state, rows = [];
  if (night.screened) {
    rows.push(t('يبدأ الفيلم ١٠:٠٠ في صالة فهد، بلمبة ريّا ووقودها.', 'The film starts at ten in Fahad’s house, with Rayya’s lamp and Rayya’s fuel.'));
    rows.push(night.full
      ? t('جمهور الشاشتين في صفوف واحدة، والممر مليء بالمعاطف المبلولة.', 'Both audiences sit in the same rows, and the aisle is full of wet coats.')
      : t('نصف الصالة فارغ؛ جمهور ريّا بقي تحت المظلات على الرصيف.', 'Half the house is empty; Rayya’s audience stayed under the awnings on the quay.'));
  } else {
    rows.push(t('تمرّ العاشرة ولا يدور الجهاز. تأخذ إدارة المهرجان النسخة إلى البلدة الأخرى مع مركب الحادية عشرة.', 'Ten o’clock passes and the projector never turns. The festival takes the print to the other town on the eleven o’clock boat.'));
    rows.push(s.case !== 'booth'
      ? t('بقي الصندوق عند المركب، ولم يجد فهد من يحمله معه.', 'The case stayed at the boat; Fahad found no one to carry it with him.')
      : t('صعد الصندوق إلى غرفة العرض، لكن الجهاز بقي بلا لمبة أو بلا وقود.', 'The case made it to the booth, but the projector was still without a lamp or without fuel.'));
  }
  if (s.frame === 'shelter') rows.push(t('إطار شاشة ريّا يجفّ في ممر السينما.', 'Rayya’s screen frame is drying in the cinema corridor.'));
  else rows.push(t('إطار ريّا بقي تحت المطر وتمزّق قماشه. لن تعرض شيئًا الأسبوع القادم.', 'Rayya’s frame stayed out in the rain and its cloth tore. She won’t screen anything next week.'));
  if (night.totals.broken) rows.push(t('أخلف فهد وعدًا، وتعرف ريّا ذلك. لن تقف عند سلّم غرفته مرة أخرى.', 'Fahad broke a promise, and Rayya knows it. She won’t stand at the foot of his stairs again.'));
  else if (night.totals.kept) rows.push(t('لم يُخلف أحد وعدًا. في الاستراحة يتجادلان في ترتيب البكرات، كما يفعل الشركاء.', 'Nobody broke a promise. At the interval they argue about the reel order, the way partners do.'));
  return rows;
}

export const labels = {
  board:['قبل مركب التاسعة', 'Before the nine o’clock boat'],
  start:['ابدأ الجولة الأولى', 'Begin round one'],
  round:(n, total, t) => t('الجولة ' + n + ' من ' + total, 'Round ' + n + ' of ' + total),
  progress:['ما وصل إليه العمل', 'Where things stand'],
  pact:['اتفاق هذه الجولة', 'This round’s agreement'],
  due:['وعد مستحق في هذه الجولة: يحمل فهد الإطار مع ريّا، وإلا أخلف وعده.', 'A promise falls due this round: Fahad carries the frame with Rayya, or breaks his word.'],
  gifts:['ما تعطيه ريّا', 'What Rayya hands over'],
  end:['أنهِ الجولة', 'End the round'],
  incomplete:['اختر ما يفعله كل منهما قبل إنهاء الجولة.', 'Choose what each of them does before ending the round.'],
  review:(n, t) => t('مراجعة الجولة ' + n, 'Round ' + n + ' review'),
  next:['الجولة التالية', 'Next round'],
  toTen:['إلى العاشرة', 'On to ten o’clock'],
  undo:['تراجع عن هذه الجولة', 'Undo this round'],
  settle:['أنهِ الليلة', 'Close the night'],
  night:['مراجعة الليلة', 'The night in review'],
  totals:(x, t) => t('مساعدة: ' + x.help + ' · موارد تُقُوسمت: ' + x.shared + ' · وعود وُفّي بها: ' + x.kept + ' · وعود أُخلفت: ' + x.broken,
    'Help: ' + x.help + ' · Resources shared: ' + x.shared + ' · Promises kept: ' + x.kept + ' · Promises broken: ' + x.broken),
  again:['أعد الليلة من أولها', 'Play the night again'],
  back:['ارجع إلى الجولة الثالثة', 'Back to round three'],
  keep:['احفظ الليلة في دفتر أعمالي', 'Keep this night in my portfolio'],
  kept:['الليلة محفوظة في الدفتر', 'Night kept in your portfolio'],
  keepFailed:['تعذّر تأكيد الحفظ. يمكنك تنزيل ملف الليلة بدلًا من ذلك.', 'Saving could not be confirmed. You can download the night file instead.'],
  files:['ملف الليلة', 'Night file'],
  export:['نزّل ملف الليلة', 'Download the night file'],
  exportDone:['جُهّز ملف الليلة للتنزيل.', 'The night file is ready to download.'],
  exportFailed:['تعذّر تجهيز ملف الليلة. حاول مرة أخرى.', 'The night file could not be prepared. Try again.'],
  import:['افتح ملف ليلة من جهازك', 'Open a night file from your device'],
  importDone:['فُتحت الليلة من الملف. هذه نتيجتها.', 'Night opened from the file. Here is how it ends.'],
  importFailed:['تعذّر فتح الملف: ليس ليلة من هذه اللعبة، أو فيه فعل لم يكن متاحًا لهما. ليلتك الحالية باقية.', 'The file could not be opened: it isn’t a night from this game, or it has a move that wasn’t open to them. Your current night is still here.'],
  missingPiece:['لم نجد هذه الليلة على هذا الجهاز. يمكنك أن تبدأ ليلة جديدة.', 'This night isn’t on this device. You can start a new one.'],
  brokenDraft:['تعذّرت قراءة الليلة المحفوظة، فبدأت ليلة جديدة.', 'The saved night could not be read, so a new one has started.'],
  retry:['أعد تحميل الصورة', 'Retry image']
};
