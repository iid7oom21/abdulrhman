export const title = ['اعتذار وصل للشخص الخطأ', 'A Misdelivered Apology'];
export const intro = ['تشقّق طرف طبعة المرفأ حين لففتها قبل أن تجفّ. تركت اعتذارًا في معمل السينما. رتّب أربع لوحات لترى إلى مَن يصل.', 'You rolled a harbour print before it dried. Its edge cracked. Arrange four panels to see who receives the apology you leave in the cinema’s print room.'];
export const names = {hala: ['هالة', 'Hala'], nadim: ['نديم', 'Nadim']};

export const panels = {
  place: {
    title: ['الرسالة', 'The letter'], art: 'desk',
    fields: [
      ['intended', ['الاسم داخل الرسالة', 'Name inside the letter']],
      ['tray', ['الدرج الذي تضعها فيه', 'Desk tray you leave it in']],
    ],
  },
  read: {
    title: ['عند الدرج', 'At the desk'], art: 'room',
    fields: [['reader', ['مَن يفتح درجَه ليقرأ؟', 'Who checks their own tray?']]],
  },
  relay: {
    title: ['بين الطاولتين', 'Between the desks'], art: 'window',
    fields: [['relay', ['ماذا يفعل مَن عنده الظرف؟', 'What does the person holding the envelope do?']]],
  },
  apology: {
    title: ['الاعتذار', 'The apology'], art: 'room',
    fields: [
      ['target', ['إلى مَن توجّه كلامك؟', 'Who do you address?']],
      ['witness', ['مَن يشهد هذه اللحظة؟', 'Who is there for it?']],
    ],
  },
};

export const relayOptions = {
  keep: ['يحتفظ بالظرف', 'Keep the envelope'],
  pass: ['يمرّر الظرف مغلقًا', 'Pass the closed envelope'],
  aloud: ['يُخبر الآخر بالاسم المكتوب', 'Tell the other person the name inside'],
};
export const witnessOptions = {
  alone: ['الشخص الذي تخاطبه وحده', 'Only the person you address'],
  both: ['هالة ونديم معًا', 'Hala and Nadim together'],
};

export const artDescriptions = {
  room: ["شخص بمعطف داكن عند منضدة خشبية. في الطرف الآخر من الغرفة شخص ثانٍ إلى جوار كاميرا على حامل.", "A figure in a dark coat stands at a wooden counter. Across the room, a second person stands beside a camera on a tripod."],
  desk: ["حصاة تثبّت رسالة مطوية. يد تستقر بجوارها على الخشب.", "A pebble weighs down a folded letter. A hand rests beside it on the wooden counter."],
  window: ["نافذة مفتوحة على المرفأ عند الغسق، وضوء مصباح ينعكس على حافة المنضدة.", "An open window overlooks the harbour at dusk. Lamplight skims the edge of the empty counter."],
};

export function eventText(e, t) {
  const n = id => t(...names[id]);

  switch (e.kind) {
    case 'placed':
      return t('تضع الظرف مطويًا في درج ' + n(e.holder) + '. الاسم مكتوب في الداخل.',
        'You leave the folded envelope in ' + n(e.holder) + '’s tray. The name is written inside.');
    case 'empty-tray':
      return t(n(e.reader) + (e.reader === 'hala' ? ' تفتح درجها. ' : ' يفتح درجه. ') + (e.holder ? 'الرسالة في الدرج الآخر.' : 'تصل الرسالة بعد هذه اللحظة.'),
        n(e.reader) + ' checks the tray. ' + (e.holder ? 'The letter is in the other tray.' : 'The letter has yet to arrive.'));
    case 'read':
      return t(n(e.reader) + (e.reader === 'hala' ? ' تفتح الطيّة وتقرأ ' : ' يفتح الطيّة ويقرأ ') + '«إلى ' + n(e.intended) + '، استعجلتُ في لفّ طبعتك. أعتذر عمّا جرى لها».',
        n(e.reader) + ' opens the fold and reads, “To ' + n(e.intended) + '. I rolled up your print too soon. I’m sorry about what happened to it.”');
    case 'kept':
      return t('يبقى الظرف في درج ' + n(e.holder) + ' حتى نهاية هذه اللوحة.', 'The envelope stays in ' + n(e.holder) + '’s tray for this panel.');
    case 'passed':
      return t(n(e.from) + (e.from === 'hala' ? ' تمرّر ' : ' يمرّر ') + 'الظرف مطويًا إلى درج ' + n(e.to) + '. يبقى الاسم في الداخل.',
        n(e.from) + ' slips the folded envelope into ' + n(e.to) + '’s tray. The name stays inside.');
    case 'told':
      return t(n(e.from) + (e.from === 'hala' ? ' تنادي ' : ' ينادي ') + n(e.to) + ' وتصل الكلمات للطاولة الثانية. «الرسالة مكتوبة باسم ' + n(e.intended) + '».',
        n(e.from) + ' calls across to ' + n(e.to) + '. “The name inside the letter is ' + n(e.intended) + '.”');
    case 'empty-counter':
      return t('يمرّ وقت تبديل الوردية والدرجان فارغان. لم يُوضع الظرف بعد.', 'The shift changes with both trays empty. The envelope has not arrived yet.');
    case 'name-unread':
      return t('الطيّة مغلقة. ' + n(e.holder) + (e.holder === 'hala' ? ' لم تقرأ الاسم فتسكت.' : ' لم يقرأ الاسم فيسكت.'),
        'The fold is shut. ' + n(e.holder) + ' has not read the name and says nothing.');
    case 'spoken':
      return t('تلتفت إلى ' + n(e.target) + ' وتقول «أنا آسف على الطبعة». ' +
        (e.witnesses.length === 2 ? 'هالة ونديم حاضران ويسمعان كلامك.' : (e.target === 'hala' ? 'هالة وحدها تسمعك.' : 'نديم وحده يسمعك.')),
        'You turn to ' + n(e.target) + ' and say, “I’m sorry about the print.” ' +
          (e.witnesses.length === 2 ? 'Hala and Nadim both hear you.' : 'Only ' + n(e.target) + ' hears you.'));
  }
}

export function endingText(ending, intended, target, t) {
  const addressee = t(...names[intended]), addressed = t(...names[target]);
  switch (ending) {
    case 'reached':
      return t('اجتمع الاسم والكلام عند ' + addressee + '.', addressee + ' can connect the name in the letter with your apology.');
    case 'heard-only':
      return t('وصل صوتك إلى ' + addressed + (intended === 'hala' ? '، ولم تعرف الاسم المكتوب في الرسالة.' : '، ولم يعرف الاسم المكتوب في الرسالة.'),
        addressed + ' heard you apologise in person, but never learned whose name was inside the letter.');
    case 'wrong-unseen':
      return t('وصل اعتذارك إلى ' + addressed + '. أمّا ' + addressee + ' فكان الكلام باسم' + (intended === 'hala' ? 'ها ولم تشهد' : 'ه ولم يشهد') + ' لحظة الاعتذار.',
        addressed + ' heard the apology meant for ' + addressee + '. ' + addressee + ' missed the spoken apology.');
    case 'wrong-known':
      return t(addressee + (intended === 'hala' ? ' تعرف أن الرسالة باسمها وشهدت اعتذارك إلى ' : ' يعرف أن الرسالة باسمه وشهد اعتذارك إلى ') + addressed + '.',
        addressee + ' learned the letter was meant for them and witnessed you apologise to ' + addressed + '.');
    case 'wrong-unread':
      return t(addressee + (intended === 'hala' ? ' شهدت ' : ' شهد ') + 'اعتذارك إلى ' + addressed + (intended === 'hala' ? ' من غير أن تعرف أن الرسالة باسمها.' : ' من غير أن يعرف أن الرسالة باسمه.'),
        addressee + ' witnessed you apologise to ' + addressed + ' without learning whose name was inside.');
  }
}

export const briefs = {
  reunite: ['ليعرف صاحب الاسم أن الاعتذار له، ويسمعه منك مباشرة.', 'Let the intended recipient learn the name and hear you apologise to them in person.'],
  overhear: ['ليسمع صاحب الرسالة اسمَه من زميله، ثم يشهد الاعتذار الموجّه إلى غيره.', 'Let the intended recipient learn the name from their colleague and witness an apology addressed to someone else.'],
  'closed-pass': ['مرّر الظرف مغلقًا، ثم اجعل من تسلّمه يقرأه بيده.', 'Pass the envelope closed, then let its new holder open and read it.'],
};

export function handoverText(take, t, number) {
  const {run, person, followup} = take;
  const {knows, saw} = run.knowledge[person];
  const who = t(...names[person]);
  const named = knows && t(...names[knows.intended]);
  const addressed = saw && t(...names[saw.target]);
  const reference = step => t('اللوحة ', 'panel ') + number(step);
  switch (followup) {
    case 'request-review':
      return t('في سجل الوردية يرد الاسمان. عُرف اسم '+named+' في '+reference(knows.step)+'، وذهب الاعتذار إلى '+addressed+' في '+reference(saw.step)+'. '+(person==='hala'?'تطلب ':'يطلب ')+who+' مراجعة التسليم.',
        who+' requests a check at handover. The letter named '+named+' ('+reference(knows.step)+') and the spoken apology went to '+addressed+' ('+reference(saw.step)+').');
    case 'file-agreement':
      return t((person==='hala'?'تدوّن ':'يدوّن ')+who+' أن الاسم والكلام التقيا عند '+named+'. الاسم من '+reference(knows.step)+'، والكلام من '+reference(saw.step)+'.',
        who+' records that the name in the letter ('+reference(knows.step)+') matched the person addressed, '+named+' ('+reference(saw.step)+').');
    case 'file-name':
      return t('في سجل '+who+' اسم واحد من '+reference(knows.step)+'، وهو '+named+'. تبقى خانة مَن سمع الاعتذار فارغة.',
        who+' files the name '+named+' from '+reference(knows.step)+' and leaves the spoken recipient blank.');
    case 'file-hearing':
      return t('في سجل '+who+' وصف لما جرى في '+reference(saw.step)+'. وُجّه الكلام إلى '+addressed+'، وتبقى خانة الاسم داخل الرسالة فارغة.',
        who+' records hearing the apology to '+addressed+' in '+reference(saw.step)+' and leaves the name in the letter blank.');
    default:
      return t('تُترك الخانتان فارغتين في سجل '+who+'، مع سؤال للوردية التالية عن الاسم ومن سمع الكلام.',
        'Without the written name or a witnessed apology, '+who+' leaves both entries blank and asks the next shift to check.');
  }
}
