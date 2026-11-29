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
  desk: ['سطح العمل والورقة المطويّة في معمل الصور.', 'The worktop and folded paper in the print room.'],
  window: ['نافذة المعمل المطلة على المرفأ ليلًا.', 'The print-room window overlooks the harbour at night.'],
  room: ['معمل الصور في السينما الساحلية.', 'The coastal cinema’s print room.'],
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
