// Original characters on an ordinary night at the harbour cinema, outside the main case.
// The Arabic and English texts are two readings of the same scene.
export const title = ['المقعد الذي ظنّه محجوزًا', 'The Seat He Thought Was Held'];
export const intro = ['لعبة قصيرة في سينما المرفأ: كلام صادق كله، ومع ذلك يقع الالتباس. نحو ٤–٦ دقائق.',
  'A short game at the harbour cinema: every word is true, and still there is a mix-up. About 4–6 minutes.'];
export const names = {clerk:['نوال', 'Nawal'], visitor:['بدر', 'Badr']};

export const stills = {
  doors: {file:'../assets/photo/harbour-cinema.webp', width:1440, height:960,
    description:['واجهة سينما المرفأ ليلًا تحت المطر، وأضواء المظلة فوق أبوابها الخشبية.', 'The harbour cinema at night in the rain, lights glowing under the canopy over its wooden doors.']},
  seat: {file:'./art/seat-auditorium.webp', width:960, height:540,
    description:['مقعد خالٍ بجانب الممر تحت ضوء دافئ، وتظهر نافذة الشباك والبحر في البعد.', 'An empty seat beside a warmly lit aisle, with the booth window and the harbour in the distance.']},
  house: {file:'../assets/photo/echo-last-seat.webp', width:764, height:508,
    description:['صفوف المقاعد أمام الستارة الحمراء، وأضواء صغيرة على طرف الممر.', 'Rows of seats facing the red curtain, with small lights along the edge of the aisle.']}
};

export const setting = [
  ['تذاكر عرض آخر الليل في سينما المرفأ بلا أرقام، ويجلس كل واحد حيث يجد مكانًا. بدر يحتاج مقعدًا عند الممر: آخر مركب إلى الجزيرة يغادر ٩:٣٠، والفيلم ينتهي بعده.',
    'Late-show tickets at the harbour cinema carry no seat numbers: people sit wherever they find room. Badr needs a seat on the aisle. The last boat to the island leaves at 9:30, and the film runs past it.'],
  ['في الصف السابع مقعد واحد خالٍ عند الممر، وفي شقّ مسنده بطاقة صغيرة وجهها المكتوب إلى الأسفل. كتبت عليها نوال، موظفة الشباك: «محجوز حتى الجرس الأخير». تحجزه لبحّار على مركب المساء إن وصل المركب في موعده، ولا أحد في السينما يعرف إن كان سيصل.',
    'Row seven has one empty seat on the aisle, with a small card slipped into its armrest, written side down. Nawal, at the ticket window, wrote on it: “Held until the last bell.” She is keeping it for a deckhand on the evening boat, if the boat is in on time. Nobody at the cinema knows whether it will be.']
];
export const brief = ['أنت تختار ما يُقال وما يُفعل في أربع لحظات. المطلوب: أن يقع الالتباس ثم يزول، وكل جملة صادقة في لحظتها.',
  'You choose what is said and done at four moments. Your brief: let a mix-up happen, then clear it, with every line true at the moment it is spoken.'];

export const scenes = {
  window: {still:'doors', title:['عند الشباك', 'At the window'], prompt:['بماذا تجيب نوال؟', 'What does Nawal answer?'],
    context:['يصل بدر إلى الشباك والمطر على كتفيه: «تذكرة لعرض آخر الليل لو سمحتي. فيه مقعد عند الممر؟»',
      'Badr reaches the window with rain on his shoulders. “One for the late show, please. Is there a seat on the aisle?”']},
  aisle: {still:'seat', title:['عند الصف السابع', 'At row seven'], prompt:['ماذا يفعل بدر؟', 'What does Badr do?'],
    context:['يقف بدر عند طرف الصف السابع. المقعد الخالي عند الممر مطويّ، وفي شقّ مسنده بطاقة وجهها إلى الأسفل. خلفه نوال عند الباب تقطع التذاكر.',
      'Badr stops at the end of row seven. The empty aisle seat is folded up, a card slipped into its armrest face down. Behind him, Nawal is tearing tickets at the door.']},
  first: {still:'seat', title:['الجرس الأول', 'The first bell'], prompt:['ماذا يحدث عند الجرس الأول؟', 'What happens at the first bell?'],
    context:['يرنّ الجرس الأول وتخفت أنوار الصالة قليلًا. تمرّ نوال في الممر تجمع أعقاب التذاكر.',
      'The first bell rings and the house lights dip a little. Nawal comes down the aisle collecting ticket stubs.']},
  last: {still:'house', title:['الجرس الأخير', 'The last bell'], prompt:['ماذا تفعل نوال؟', 'What does Nawal do?'],
    context:['يرنّ الجرس الأخير. لم يصل البحّار، وينتهي الحجز مع الجرس، سمع ذلك أحد أو لم يسمعه.',
      'The last bell rings. The deckhand hasn’t come. The hold ends with the bell, whether or not anyone hears it.']}
};

// label: the choice as it appears on the board. words: the spoken line that carries the claim.
export const lines = {
  window: {
    held:{label:['«في الصف السابع واحد، بس محجوز.»', '“There’s one in row seven, but it’s held.”'], speaker:'clerk', words:['في الصف السابع واحد، بس محجوز.', 'There’s one in row seven, but it’s held.']},
    for:{label:['«واحد في السابع، نحجزه لبحّار على مركب المساء.»', '“One in row seven. We’re keeping it for a deckhand on the evening boat.”'], speaker:'clerk', words:['واحد في السابع، نحجزه لبحّار على مركب المساء.', 'One in row seven. We’re keeping it for a deckhand on the evening boat.']},
    terms:{label:['«واحد في السابع، محجوز حتى الجرس الأخير.»', '“One in row seven, held until the last bell.”'], speaker:'clerk', words:['واحد في السابع، محجوز حتى الجرس الأخير.', 'One in row seven, held until the last bell.']},
    wont:{label:['«واحد في السابع، وصاحبه ما راح يجي.»', '“One in row seven. Its owner won’t be coming.”'], speaker:'clerk', words:['واحد في السابع، وصاحبه ما راح يجي.', 'One in row seven. Its owner won’t be coming.']}
  },
  aisle: {
    ask:{label:['يسأل: «محجوز لين متى؟»', 'He asks, “Held until when?”'], speaker:'clerk', words:['حتى الجرس الأخير.', 'Until the last bell.']},
    read:{label:['يقلب البطاقة ويقرأها', 'He turns the card over and reads it']},
    middle:{label:['يجلس في وسط الصف السابع', 'He sits in the middle of row seven']},
    boat:{label:['يقول: «عندي آخر مركب تسعة ونص.»', 'He says, “I’ve got the last boat at nine-thirty.”'], speaker:'visitor', words:['عندي آخر مركب تسعة ونص.', 'I’ve got the last boat at nine-thirty.']}
  },
  first: {
    still:{label:['تقول نوال: «لسّه محجوز.»', 'Nawal says, “It’s still held.”'], speaker:'clerk', words:['لسّه محجوز.', 'It’s still held.']},
    maybe:{label:['يسأل بدر: «بيجي صاحبه؟»', 'Badr asks, “Is he coming?”'], speaker:'clerk', words:['يمكن ما يلحق، المركب متأخر.', 'He may not make it. The boat’s running late.']},
    aloud:{label:['تقرأ نوال البطاقة بصوت مسموع', 'Nawal reads the card aloud'], speaker:'clerk', words:['محجوز حتى الجرس الأخير.', 'Held until the last bell.']},
    free:{label:['تقول نوال: «صار فاضي.»', 'Nawal says, “It’s free now.”'], speaker:'clerk', words:['صار فاضي.', 'It’s free now.']}
  },
  last: {
    release:{label:['تقول: «هذا الجرس الأخير. انتهى الحجز، والمقعد لك إن تبيه.»', 'She says, “That’s the last bell. The hold’s over. The seat’s yours if you want it.”'], speaker:'clerk', words:['هذا الجرس الأخير. انتهى الحجز، والمقعد لك إن تبيه.', 'That’s the last bell. The hold’s over. The seat’s yours if you want it.']},
    signal:{label:['ترفع يدها لعامل العرض', 'She raises her hand to the projectionist']},
    count:{label:['تعود إلى الشباك تعدّ الإيراد', 'She goes back to the window to count the takings']},
    still:{label:['تقول: «لسّه محجوز.»', 'She says, “It’s still held.”'], speaker:'clerk', words:['لسّه محجوز.', 'It’s still held.']}
  }
};

// Shown with the lines nobody can speak truthfully at that moment.
export const refusals = {
  'window:wont':['لا تستطيع نوال قولها صادقة: لا تعرف إن كان البحّار سيصل.', 'Nawal can’t say this truthfully: she doesn’t know whether the deckhand will make it.'],
  'first:free':['ليست صادقة الساعة ٧:٥٨: الحجز قائم حتى الجرس الأخير.', 'Not true at 7:58: the hold lasts until the last bell.'],
  'last:still':['لم تعد صادقة الساعة ٨:٠٠: انتهى الحجز مع الجرس الأخير.', 'No longer true at 8:00: the hold ended with the last bell.']
};
export const reasons = {
  held:['صادقة في لحظتها: الحجز قائم حتى الجرس الأخير.', 'True when said: the hold stands until the last bell.'],
  'kept-for':['صادقة: هذا ما وعدت به نوال البحّار.', 'True: it is what Nawal promised the deckhand.'],
  terms:['صادقة: هذا نص البطاقة.', 'True: it is what the card says.'],
  'own-plan':['صادقة: آخر مركب يغادر ٩:٣٠.', 'True: the last boat leaves at 9:30.'],
  'may-miss':['صادقة: المركب متأخر، ولا تعرف نوال أكثر من ذلك.', 'True: the boat is late, and Nawal knows no more than that.'],
  free:['صادقة: انتهى الحجز مع الجرس الأخير.', 'True: the hold ended with the last bell.']
};
export const spoken = {window:['٧:٥٠', '7:50'], aisle:['٧:٥٤', '7:54'], first:['٧:٥٨', '7:58'], last:['٨:٠٠', '8:00']};

export const beliefs = {
  unknown:['لا يعرف شيئًا عن المقعد', 'Knows nothing about the seat'],
  all:['يظنه محجوزًا طوال الفيلم', 'Thinks it is held for the whole film'],
  bell:['يعرف أنه محجوز حتى الجرس الأخير', 'Knows it is held until the last bell'],
  free:['يعرف أن المقعد متاح له', 'Knows the seat is free for him']
};

// One paragraph for each moment, read against what Badr knew just before it.
export function narrate(step, run, t) {
  const knew = step.before === 'bell' || step.bell;
  switch (step.beat + ':' + step.id) {
    case 'window:held': return t('تقطع نوال التذكرة وتشير إلى الصف السابع. كلمة «محجوز» صادقة، فالمقعد محجوز فعلًا. لكنها لا تقول حتى متى، ويسمعها بدر كما يسمعها أكثر الناس: محجوز للفيلم كله.',
      'Nawal tears his ticket and points to row seven. “Held” is true: the seat is held. But it doesn’t say until when, and Badr hears it the way most people would: held for the whole film.');
    case 'window:for': return t('تقطع نوال التذكرة. كل كلمة صادقة، فهذا ما وعدت به البحّار. لكن بدر يتخيّل رجلًا في طريقه إلى المقعد، فيعدّه مأخوذًا للفيلم كله.',
      'Nawal tears his ticket. Every word is true: it is what she promised the deckhand. But Badr pictures a man already on his way to the seat, and counts it as taken for the whole film.');
    case 'window:terms': return t('تقطع نوال التذكرة وتذكر الشرط كاملًا. يعرف بدر من الآن أن المقعد يصير متاحًا مع الجرس الأخير، إن لم يصل البحّار قبله.',
      'Nawal tears his ticket and gives the whole condition. From now on Badr knows the seat comes free at the last bell, unless the deckhand gets there first.');
    case 'aisle:ask': return knew
      ? t('تجيبه نوال من الباب: «حتى الجرس الأخير»، كما قالت عند الشباك.', 'Nawal answers from the door, “Until the last bell,” just as she said at the window.')
      : t('تلتفت نوال من الباب: «حتى الجرس الأخير». سؤال قصير طلب الشيء الوحيد الناقص من جوابها الأول، وجوابها الآن صادق كما كان ذلك الجواب صادقًا.',
        'Nawal looks round from the door. “Until the last bell.” A short question asked for the one thing missing from her first answer, and this answer is as true as that one was.');
    case 'aisle:read': return knew
      ? t('يقلب بدر البطاقة فيجد الكلمات التي سمعها عند الشباك.', 'Badr turns the card over and finds the words he heard at the window.')
      : t('يقلب بدر البطاقة: «محجوز حتى الجرس الأخير». لم يكذب عليه أحد. كان الشرط مكتوبًا على الوجه الذي لم يره.',
        'Badr turns the card over. “Held until the last bell.” Nobody lied to him. The condition was written on the side he hadn’t seen.');
    case 'aisle:middle': return knew
      ? t('يجلس بدر في وسط الصف إلى أن يرنّ الجرس، ومعطفه على ركبتيه. سيعود إلى الطرف حين يصير المقعد متاحًا.', 'Badr sits in the middle of the row until the bell, his coat on his knees. He will move to the end when the seat comes free.')
      : t('يعتذر بدر من أربعة جالسين ويجلس في وسط الصف، ومعطفه على ركبتيه. صار بينه وبين الممر أربعة أشخاص.',
        'Badr squeezes past four people and sits in the middle of the row, his coat on his knees. There are four people between him and the aisle now.');
    case 'aisle:boat': return t('يقولها بدر لنوال وهي تمرّ. جملة صادقة عن نفسه. صارت نوال تعرف لماذا يريد الممر، لكن بدر لم يعرف شيئًا جديدًا عن المقعد.',
      'Badr tells Nawal as she passes. It is true, and it is about himself. Now Nawal knows why he wants the aisle. Badr has learned nothing new about the seat.');
    case 'first:still': return knew
      ? t('صادقة، ويعرف بدر أن «لسّه» لها نهاية: الجرس الأخير.', 'True, and Badr knows that “still” has an end: the last bell.')
      : t('صادقة: الساعة ٧:٥٨ والحجز قائم. لكنها تثبّت ما فهمه بدر، فيومئ ويترك المقعد في حاله.',
        'True: it is 7:58 and the hold still stands. But it confirms what Badr already thinks. He nods and leaves the seat alone.');
    case 'first:maybe': return knew
      ? t('تجيبه نوال: «يمكن ما يلحق، المركب متأخر». صادقة. ويعرف بدر أن المقعد يصير متاحًا مع الجرس الأخير إن لم يصل البحّار قبله.',
        'Nawal answers, “He may not make it. The boat’s running late.” True. And Badr knows the seat comes free at the last bell if the deckhand isn’t there first.')
      : t('تجيبه نوال: «يمكن ما يلحق، المركب متأخر». صادقة، وهي كل ما تعرفه. صار عند بدر أمل، لكنه ما زال يظن أن المقعد ينتظر صاحبه إلى آخر الفيلم.',
        'Nawal answers, “He may not make it. The boat’s running late.” True, and all she knows. Badr has some hope now, but he still thinks the seat waits for its owner to the end of the film.');
    case 'first:aloud': return knew
      ? t('تقرأ نوال البطاقة بصوت مسموع، فيسمع بدر الشرط مرة ثانية.', 'Nawal reads the card aloud, and Badr hears the condition a second time.')
      : t('تنحني نوال على المسند وتقرأ: «محجوز حتى الجرس الأخير». لم تتراجع عن كلمة قالتها. أضافت الشرط الذي كان ناقصًا، ففهم بدر أن «محجوز» لها موعد تنتهي فيه.',
        'Nawal leans over the armrest and reads, “Held until the last bell.” She takes back nothing she said. She adds the condition that was missing, and Badr understands that “held” has a time when it ends.');
    case 'last:release': return knew
      ? t('يتحرّك بدر نحو المقعد مع الجرس. تسحب نوال البطاقة وتقولها له، وكان قد عرف.', 'Badr starts for the seat as the bell rings. Nawal slides the card out and tells him; he already knew.')
      : t((run.toldNeed ? 'تتذكّر نوال مركبه. ' : '') + 'تسحب البطاقة من المسند وتقولها لبدر مباشرة. الجملة صادقة الآن، ولم تكن صادقة قبل الجرس. انتهى الالتباس لأن الشرط تحقّق وقاله أحد بصوت مسموع.',
        (run.toldNeed ? 'Nawal remembers his boat. ' : '') + 'She slides the card out of the armrest and says it to Badr directly. It is true now; before the bell it would not have been. The mix-up ends because the condition has been met and somebody says so out loud.');
    case 'last:signal': return knew
      ? t('ما إن يرنّ الجرس حتى يمشي بدر إلى المقعد: يعرف الشرط، وسمع الجرس. ترفع نوال يدها لعامل العرض فتنطفئ الأنوار.',
        'As soon as the bell rings, Badr walks to the seat. He knows the condition, and he heard the bell. Nawal raises her hand to the projectionist and the lights go down.')
      : t('ترفع نوال يدها لعامل العرض، فتنطفئ الأنوار ويبدأ الفيلم. لم يقل أحد شيئًا عن المقعد، فبقي في ذهن بدر محجوزًا.',
        'Nawal raises her hand to the projectionist. The lights go down and the film begins. Nobody says anything about the seat, so in Badr’s mind it is still held.');
    case 'last:count': return knew
      ? t('يمشي بدر إلى المقعد مع الجرس، وتعود نوال إلى الشباك تعدّ الإيراد.', 'Badr walks to the seat at the bell, and Nawal goes back to the window to count the takings.')
      : t('تعود نوال إلى الشباك تعدّ الإيراد. لم يتغيّر شيء مما يعرفه بدر عن المقعد.',
        'Nawal goes back to the window to count the takings. Nothing Badr knows about the seat has changed.');
    default: return '';
  }
}

export const endings = {
  clear:['بلا التباس', 'No mix-up'],
  cleared:['الشرط الذي كان ناقصًا', 'The missing condition'],
  stuck:['مقعد فارغ طوال الفيلم', 'An empty seat all film long']
};
export function outcome(run, t) {
  const rows = [];
  if (run.seat === 'aisle') {
    rows.push(run.from === 'middle'
      ? t('ينتقل بدر من وسط الصف إلى طرفه قبل أن تنطفئ الأنوار، ويجلس عند الممر.', 'Badr moves from the middle of the row to its end before the lights go down, and sits on the aisle.')
      : t('يجلس بدر عند الممر مع الجرس الأخير.', 'Badr sits on the aisle at the last bell.'));
    rows.push(t('في ٩:٢٠ يقوم دون أن يضطر أحد إلى ضمّ ركبتيه، ويلحق آخر مركب.', 'At 9:20 he gets up without anyone having to pull in their knees, and makes the last boat.'));
  } else {
    rows.push(run.seat === 'middle'
      ? t('يشاهد بدر الفيلم من وسط الصف السابع، ومقعد الممر في صفه فارغ حتى النهاية. في ٩:٢٠ يمرّ على أربع ركب في العتمة ليلحق المركب.',
        'Badr watches from the middle of row seven, the aisle seat at the end of his row empty to the last reel. At 9:20 he squeezes past four pairs of knees in the dark to catch his boat.')
      : t('يقف بدر عند الباب الخلفي طوال الفيلم كي يخرج بسهولة، ومقعد الممر في الصف السابع فارغ حتى النهاية.',
        'Badr stands by the back door through the whole film so he can slip out. The aisle seat in row seven stays empty to the last reel.'));
    rows.push(t('قالت نوال الصدق، وسمع بدر الصدق، ومع ذلك فهم ما لم يكن صحيحًا.', 'Nawal told the truth and Badr heard the truth, and still he understood something that wasn’t so.'));
  }
  rows.push(t('في ٨:٢٥ يُسمع بوق مركب المساء من الرصيف. وصل البحّار بعد انتهاء الحجز بخمس وعشرين دقيقة.',
    'At 8:25 the evening boat’s horn sounds from the quay. The deckhand is ashore twenty-five minutes after the hold ran out.'));
  return rows;
}

// A quotation inside a sentence drops its closing full stop.
const bare = text => text.replace(/[.]$/, '');
// Which line began the mix-up, and which action ended it.
export function explanation(run, plan, t) {
  if (!run.mixup) return [t('لم يقع التباس: قالت نوال الشرط كاملًا من أول جملة. لترى الالتباس، اجعل جوابها عند الشباك أقصر.',
    'There was no mix-up: Nawal gave the whole condition in her first answer. To see one, make her answer at the window shorter.')];
  const at = beat => t(...spoken[beat]);
  const first = lines[run.mixup.beat][run.mixup.id], said = bare(first.words[0]);
  const rows = [run.mixup.id === 'for'
    ? t('بدأ الالتباس الساعة ' + at(run.mixup.beat) + ' حين قالت نوال «' + said + '»، وهو كلام صادق، لكنه قال لمن الحجز ولم يقل حتى متى.',
      'The mix-up began at ' + at(run.mixup.beat) + ', when Nawal said, “' + first.words[1] + '” True, but it said who the seat was for, not until when.')
    : t('بدأ الالتباس الساعة ' + at(run.mixup.beat) + ' حين قالت نوال «' + said + '»، وهو كلام صادق، لكنه لم يقل حتى متى.',
      'The mix-up began at ' + at(run.mixup.beat) + ', when Nawal said, “' + first.words[1] + '” True, but it didn’t say until when.')];
  if (!run.cleared) {
    rows.push(t('ولم يزل الالتباس: لم يسمع بدر الشرط ولم يقرأه، ولم يقل له أحد إن الحجز انتهى. من كان يعرف الشرط، وأين كُتب؟',
      'It never cleared. Badr didn’t hear the condition or read it, and nobody told him the hold was over. Who knew the condition, and where was it written down?'));
    return rows;
  }
  const when = at(run.cleared.beat);
  const text = {
    ask:['وزال الساعة ' + when + ' حين سأل بدر «محجوز لين متى؟». السؤال طلب الشرط الناقص، وجواب نوال ذكره.',
      'It cleared at ' + when + ', when Badr asked, “Held until when?” The question asked for the missing condition, and Nawal’s answer supplied it.'],
    read:['وزال الساعة ' + when + ' حين قرأ بدر البطاقة بنفسه. كان الشرط مكتوبًا منذ البداية على الوجه الذي لم يره.',
      'It cleared at ' + when + ', when Badr read the card for himself. The condition had been written down all along, on the side he hadn’t seen.'],
    told:['وزال الساعة ' + when + ' حين قرأت نوال البطاقة بصوت مسموع. لم تتراجع عن شيء، بل أضافت ما كان ناقصًا.',
      'It cleared at ' + when + ', when Nawal read the card aloud. She took nothing back; she added what was missing.'],
    released:['وزال الساعة ' + when + ' حين قالت نوال إن الحجز انتهى. صارت الجملة صادقة مع الجرس الأخير، فقالتها في أول لحظة صارت فيها صادقة.',
      'It cleared at ' + when + ', when Nawal said the hold was over. Those words became true with the last bell, and she said them the moment they did.']
  }[run.cleared.way];
  rows.push(t(...text));
  return rows;
}
export function expiringNote(beat, id, t) {
  const words = lines[beat][id].words;
  return t('«' + bare(words[0]) + '» كانت صادقة الساعة ' + spoken[beat][0] + '، ولم تعد صادقة مع الجرس الأخير.',
    '“' + bare(words[1]) + '” was true at ' + spoken[beat][1] + '. With the last bell it stopped being true.');
}

export const wayNames = {
  ask:['سؤال «حتى متى؟»', 'Asking “until when?”'],
  read:['قراءة البطاقة', 'Reading the card'],
  told:['نوال تقرأ البطاقة بصوت مسموع', 'Nawal reading the card aloud'],
  released:['إعلان انتهاء الحجز عند الجرس', 'Saying the hold is over at the bell']
};

export const labels = {
  board:['المشهد في أربع لحظات', 'The scene in four moments'],
  moment:(n, total, t) => t('اللحظة ' + n + ' من ' + total, 'Moment ' + n + ' of ' + total),
  play:['شغّل المشهد', 'Play the scene'],
  incomplete:['اختر ما يحدث في كل لحظة قبل التشغيل.', 'Choose what happens at every moment before playing.'],
  next:['اللحظة التالية', 'Next moment'],
  result:['أين يجلس بدر؟', 'Where does Badr sit?'],
  knows:['ما يعرفه بدر', 'What Badr knows'],
  checked:['صدق كل جملة', 'Every line, checked'],
  checkedLead:['كل جملة قيلت كانت صادقة في لحظتها:', 'Every line spoken was true at its moment:'],
  cleared:['ما الذي أزال الالتباس؟', 'What cleared it up?'],
  ways:['طرق إزالة الالتباس', 'Ways to clear the mix-up'],
  found:(n, total, t) => t('الطرق التي وجدتها: ' + n + ' من ' + total + '.', 'Ways found: ' + n + ' of ' + total + '.'),
  manyWays:['أكثر من طريقة تنجح: أي فعل يوصل الشرط إلى بدر يزيل الالتباس.', 'More than one way works: anything that gets the condition to Badr clears it up.'],
  noneFound:['لم تجد طريقة بعد. عدّل المشهد وجرّب.', 'None found yet. Revise the scene and try.'],
  revise:['عدّل المشهد', 'Revise the scene'],
  reset:['ابدأ مشهدًا جديدًا', 'Start a new scene'],
  keep:['احفظ المشهد في دفتر أعمالي', 'Keep this scene in my portfolio'],
  kept:['المشهد محفوظ في الدفتر', 'Scene kept in your portfolio'],
  keepFailed:['تعذّر تأكيد الحفظ. يمكنك تنزيل ملف المشهد بدلًا من ذلك.', 'Saving could not be confirmed. You can download the scene file instead.'],
  files:['ملف المشهد', 'Scene file'],
  export:['نزّل ملف المشهد', 'Download the scene file'],
  exportDone:['جُهّز ملف المشهد للتنزيل.', 'The scene file is ready to download.'],
  exportFailed:['تعذّر تجهيز ملف المشهد. حاول مرة أخرى.', 'The scene file could not be prepared. Try again.'],
  import:['افتح ملف مشهد من جهازك', 'Open a scene file from your device'],
  importDone:['فُتح المشهد من الملف. هذه نتيجته.', 'Scene opened from the file. Here is how it plays.'],
  importFailed:['تعذّر فتح الملف: ليس مشهدًا من هذه اللعبة، أو فيه جملة غير صادقة في لحظتها. مشهدك الحالي باقٍ.', 'The file could not be opened: it isn’t a scene from this game, or it has a line that isn’t true at its moment. Your current scene is still here.'],
  missingPiece:['لم نجد هذا المشهد على هذا الجهاز. يمكنك بناء مشهد جديد.', 'This scene isn’t on this device. You can build a new one.'],
  brokenDraft:['تعذّرت قراءة المسودة المحفوظة، فبدأ مشهد جديد.', 'The saved draft could not be read, so a new scene has started.'],
  retry:['أعد تحميل الصورة', 'Retry image']
};
