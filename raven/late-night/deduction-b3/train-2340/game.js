// قطار 23:40 — who could have been at the scene?
import {startGame, element, group, button} from '../kit.js?v=polish-1';
import {STATIONS, INCIDENT, WALK_LEG, clock, trainStops, create, fresh, valid, check, answer, explain} from './rules.js';

const MARKS = [['yes', 'ممكن', 'Could'], ['no', 'مستحيل', 'Could not']];

function timetableView(puzzle, t, lang) {
  const box = group('my-panel tr-time');
  box.append(element('h3', t('جدول القطارات', 'Train timetable')));
  const trains = element('ul', null, 'tr-trains');
  const sorted = puzzle.trains.slice().sort((a, b) => a.dep - b.dep || a.dir - b.dir);
  sorted.forEach((train, i) => {
    const item = element('li', null, 'tr-train');
    const label = t('قطار ' + (i + 1) + ' · ', 'Train ' + (i + 1) + ' · ') +
      (train.dir === 1 ? t('متجه للمنارة', 'To Lighthouse') : t('متجه للمرفأ', 'To Harbour')) +
      (train.delay ? t(' · متأخر ' + train.delay + ' د (الأوقات تشمل التأخير)', ' · ' + train.delay + ' min late (times include delay)') : '');
    item.append(element('strong', label, 'tr-train-name'));
    const list = element('ol', null, 'tr-stops');
    const stops = trainStops(train);
    stops.forEach((stop, idx) => {
      const li = element('li', null, stop.station === puzzle.scene ? 'tr-scene' : '');
      li.append(element('span', t(...STATIONS[stop.station]), 'tr-station'));
      const addTime = (kindAr, kindEn, minute) => {
        const line = element('span', null, 'tr-time-line');
        const time = element('bdi', clock(minute)); time.dir = 'ltr';
        line.append(element('small', t(kindAr, kindEn)), time);
        li.append(line);
      };
      if (idx !== 0) addTime('وصول', 'Arrives', stop.arrive);
      if (idx !== stops.length - 1) addTime('مغادرة', 'Leaves', stop.depart);
      list.append(li);
    });
    item.append(list);
    trains.append(item);
  });
  box.append(trains);
  box.append(element('p', t(
    'يعرض الجدول وقت الوصول والمغادرة لكل محطة. يقف القطار دقيقة واحدة في كل محطة وسطى. المشي بين محطتين متجاورتين يستغرق ' + WALK_LEG + ' دقيقة. من لا يمشي يتنقل بالقطار فقط.',
    'The timetable gives each arrival and departure. Trains stop for one minute at intermediate stations. Walking between neighbouring stations takes ' + WALK_LEG + ' minutes. Anyone who does not walk travels only by train.'), 'my-note'));
  return box;
}

function render(view) {
  const {root, t, puzzle, state, phase} = view;
  const scene = STATIONS[puzzle.scene];
  const brief = group('my-panel tr-brief');
  brief.append(element('p', t(
    'عند ' + clock(INCIDENT) + ' فُتح صندوق الأمانات في محطة ' + scene[0] + '. أمامك جدول القطارات وسجل مشاهدات مؤكدة لكل شخص. حدّد لكل شخص: هل كان ممكنًا أن يكون في محطة ' + scene[0] + ' الساعة ' + clock(INCIDENT) + '؟',
    'At ' + clock(INCIDENT) + ' the left-luggage locker at the ' + scene[1] + ' station was opened. You have the timetable and confirmed sightings for each person. For each person decide: could they have been at the ' + scene[1] + ' at ' + clock(INCIDENT) + '?')));
  root.append(brief);
  const layout = group('tr-layout');
  layout.append(timetableView(puzzle, t));
  const list = group('tr-people');
  puzzle.people.forEach((person, i) => {
    const card = group('my-panel tr-person');
    card.dataset.person = String(i);
    const name = element('h3', t(...person.role));
    name.append(element('span', person.walks ? t('يمشي أو يركب القطار', 'walks or takes the train') : t('بالقطار فقط', 'train only'), 'my-tag'));
    card.append(name);
    const ul = element('ul', null, 'tr-sightings');
    person.sightings.forEach(s => {
      const li = element('li', t('شوهد في محطة ' + STATIONS[s.station][0] + ' الساعة ' + clock(s.time), 'Seen at the ' + STATIONS[s.station][1] + ' at ' + clock(s.time)));
      ul.append(li);
    });
    card.append(ul);
    const choices = group('my-row tr-marks');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', t('حكمك على ', 'Your verdict on ') + t(...person.role));
    for (const [value, ar, en] of MARKS) {
      const b = button(t(ar, en), () => {
        if (phase !== 'play') return;
        const marks = state.marks.slice();
        marks[i] = marks[i] === value ? null : value;
        view.update({...state, marks}, 'tr-' + i + '-' + value);
      }, 'my-choice');
      b.setAttribute('aria-pressed', String(state.marks[i] === value));
      b.dataset.focusKey = 'tr-' + i + '-' + value;
      b.disabled = phase !== 'play';
      choices.append(b);
    }
    card.append(choices);
    if (phase !== 'play') {
      const ex = explain(puzzle, i);
      const p = element('p', t(ex.ar, ex.en), 'tr-explain ' + (ex.yes ? 'my-good' : 'my-bad'));
      card.append(p);
    }
    list.append(card);
  });
  layout.append(list);
  root.append(layout);
  if (phase === 'play') {
    const submit = button(t('اعتمد تحليلي', 'Submit my analysis'), () => {
      const result = check(state, puzzle);
      if (!result.complete) { view.announce(t('حدّد حكمك لكل شخص أولًا.', 'Give a verdict for every person first.')); return; }
      if (result.correct) view.win({...state, solved: true}, t('تحليلك يطابق الجدول.', 'Your analysis matches the timetable.'));
      else view.mistake(null, 'tr-submit', t('عدد الأحكام غير المطابقة للجدول: ' + result.wrong.length + '. راجع الأزمنة.', 'The analysis disagrees with the timetable for ' + result.wrong.length + ' person(s). Check the times again.'));
    }, 'my-primary', 'tr-submit');
    root.append(group('my-controls', submit));
  }
}

function hint(game, puzzle, n) {
  const ans = answer(puzzle);
  // Reveal the verdict for the first person whose mark is missing or wrong.
  let idx = puzzle.people.findIndex((_, i) => (game.marks[i] === 'yes') !== ans[i] || game.marks[i] === null);
  if (idx < 0) idx = 0;
  const ex = explain(puzzle, idx);
  const role = puzzle.people[idx].role;
  return {game, note: [role[0] + ': ' + ex.ar, role[1] + ': ' + ex.en]};
}

startGame({
  id: 'train-2340',
  title: ['آخر رصيف', 'The Last Platform'],
  intro: ['من كان يمكن أن يكون في المحطة وقت الحادثة؟ اقرأ الجدول والمشاهدات واستنتج.', 'Who could have been at the station when it happened? Read the timetable and the sightings, then deduce.'],
  rules: [
    ['لكل شخص سجل مشاهدة مؤكد أو أكثر، وطريقة تنقّل: مشي أو قطار، أو قطار فقط.', 'Each person has one or more confirmed sightings and a way of moving: walking or train, or train only.'],
    ['احسب أسرع وصول ممكن من كل مشاهدة، وقارنه بوقت الحادثة 23:40 ومكانها.', 'Work out the earliest possible arrival from each sighting and compare it with the 23:40 incident and its station.'],
    ['علّم كل شخص «ممكن» أو «مستحيل»، ثم اعتمد تحليلك. قد يكون أكثر من شخص ممكنًا.', 'Mark each person “Could” or “Could not”, then submit. More than one person may be possible.'],
    ['انتبه للقطارات المتأخرة وللمشاهدات التي جاءت بعد 23:40.', 'Watch for delayed trains and for sightings recorded after 23:40.'],
  ],
  create, fresh, valid, render, hint,
});
