import { send } from './transport.js';
import { icon, clock } from './icons.js';
import * as ambience from './atmosphere.js';

const $ = (id) => document.getElementById(id);
const main = $('case'),
  tools = $('tools'),
  overlay = $('overlay'),
  alert = $('alert');
const num = (n) => Number(n).toLocaleString('ar-SA-u-nu-arab');
const ordinal = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'];
let data,
  busy = false,
  menuOpen = true,
  draft = '',
  draftSource = '',
  entryFilter = '',
  query = '';

function el(tag, cls, ...kids) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  for (const kid of kids) {
    if (kid == null || kid === false) continue;
    if (typeof kid === 'string' && kid.includes('02:44') && tag !== 'bdi') {
      kid.split('02:44').forEach((part, n) => {
        if (n) node.append(el('bdi', 'digits', '02:44'));
        node.append(part);
      });
    } else node.append(kid);
  }
  return node;
}
const text = (s, cls) => el('p', cls, s);
const span = (s, cls) => el('span', cls, s);
function button(label, cls, fn, key) {
  const b = el('button', cls, key ? icon(key) : null, label ? span(label) : null);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
function small(label, key, fn) {
  const b = button(null, 'small', fn, key);
  b.title = label;
  b.setAttribute('aria-label', label);
  return b;
}
function link(label, href, cls, key) {
  const a = el('a', cls, key ? icon(key) : null, label);
  a.href = href;
  return a;
}

function speak(message, reset = false, retry) {
  const target = overlay.open ? $('notice') : alert;
  target.replaceChildren(span(message));
  target.hidden = false;
  if (retry) {
    target.append(button('إعادة المحاولة', 'text-button', retry, 'again'));
  } else if (reset)
    target.append(
      button(
        'تحديث القائمة',
        'text-button',
        () => {
          overlay.close();
          load();
        },
        'again'
      )
    );
  target.append(
    small('إخفاء التنبيه', 'close', () => {
      target.hidden = true;
    })
  );
  if (overlay.open) target.scrollIntoView({ block: 'nearest' });
}
function dialog(title, ...parts) {
  const head = el('h2', '', title);
  head.id = 'dialog-title';
  const alertArea = el('div', 'notice');
  alertArea.hidden = true;
  alertArea.id = 'notice';
  alertArea.setAttribute('role', 'alert');
  overlay.className = '';
  overlay.replaceChildren(
    el(
      'div',
      'modal-top',
      head,
      small('إغلاق', 'close', () => overlay.close())
    ),
    alertArea,
    ...parts
  );
  overlay.showModal();
}
function confirm(title, explain, ok, fn) {
  dialog(
    title,
    text(explain, 'info'),
    el(
      'div',
      'dialog-actions',
      button('إلغاء', 'choice', () => overlay.close()),
      button(ok, 'primary', () => {
        overlay.close();
        fn();
      })
    )
  );
  overlay.querySelector('.choice').focus();
}
function guide() {
  dialog(
    'كيف ألعب؟',
    el(
      'ol',
      'guide',
      ...[
        [
          'ابدأ من الدعوة',
          'أنت محقّق من خارج العشاء. اختر ردّك أو اضغط اسم الموضع الذي تريد فحصه. السطر يبقى أمامك حتى تقرّر.',
        ],
        [
          'اسمع وقارن',
          'أسلوبك يغيّر ثقة المتحدّث. اقرأ الشهادات مرّة ثانية إذا اختلفت، وقارن بين ما سمعه الشخص وما رآه.',
        ],
        [
          'استخدم دفتر الأدلة',
          'افتح أي ملاحظة لتعرف مصدرها وما بقي مجهولًا. أضف خواطرك تحت الدليل، ثم ارجع إلى المشهد.',
        ],
        [
          'اكتب محضرك',
          'اختر جوابًا ودليلًا لكل سؤال وراجعهما. إذا نقصك شيء، ارجع إلى الشهادات قبل التوقيع.',
        ],
      ].map(([lead, detail]) => el('li', '', el('strong', '', lead), text(detail)))
    ),
    text(
      data.volatile
        ? 'لم يسمح المتصفح بالحفظ على الجهاز. يمكنك اللعب الآن، لكنك قد تفقد التقدّم إذا أغلقت الصفحة.'
        : 'يُحفظ تقدّمك وملاحظاتك على جهازك بعد كل قرار. افتح اللعبة في المتصفح نفسه واضغط «متابعة». مسح بيانات الموقع يزيل الحفظ.',
      'aside'
    ),
    button(menuOpen ? 'رجوع إلى القائمة' : 'العودة للمشهد', 'primary', () => overlay.close(), 'left')
  );
}

function readTurn(body) {
  return send(body && { ...body, rev: data.rev });
}
function working(on) {
  busy = on;
  document.body.toggleAttribute('data-wait', on);
  main.setAttribute('aria-busy', String(on));
  if (on) alert.hidden = true;
}
async function load() {
  if (busy) return;
  working(true);
  try {
    data = await readTurn();
    if (!data.menu) throw new Error('unavailable');
    renderMenu();
  } catch (e) {
    menuOpen = true;
    setPage();
    main.replaceChildren(
      el(
        'section',
        'setup',
        el('h1', '', 'مكتبة طيف'),
        text(
          e.message === 'incompatible'
            ? 'جرّب فتح الرابط في إصدار حديث من كروم أو سفاري.'
            : 'تعذّر فتح المكتبة الآن. تحقّق من الاتصال ثم حاول مرّة أخرى.'
        ),
        button('إعادة المحاولة', 'primary', load, 'again'),
        link('العودة إلى رايفن', '../../', 'text-button', 'right')
      )
    );
  } finally {
    working(false);
  }
}

async function move(op, extra = {}, action) {
  if (busy) return;
  working(true);
  try {
    const previous = data.scene;
    const result = await readTurn({ op, route: data.route, ...extra });
    data = result;
    if (op === 'begin' || op === 'restore' || op === 'resume') {
      draftSource = '';
      draft = '';
      entryFilter = '';
      query = '';
    }
    if (op !== 'pick') ambience.page();
    if (action) action();
    else renderScene();
    // Only after the reader accepted the choice and returned the new scene.
    // A restore, note edit, report selection or save revision is not a win.
    if (op === 'choose' && previous && previous !== data.scene) chapterPassed(previous);
  } catch (e) {
    if (op === 'pick') {
      const field = document.querySelector('[data-choice="' + extra.key + '"]');
      if (field) field.value = data.report.chosen[extra.key];
    }
    const errors = {
      check_spelling: 'راجع الاسم في دفتر الأدلة واكتبه كما ورد، ثم حاول مرّة ثانية.',
      revision_conflict: 'تغيّر التقدّم في تبويب آخر. حدّث القائمة ثم اضغط متابعة.',
      choice_unavailable: 'هذا القرار غير متاح الآن. تحقّق من آخر حفظ ثم تابع.',
      page_unavailable: 'تعذّر تحميل المشهد. ما زلت في مكانك. تأكّد من الاتصال وحاول مجددًا.',
    };
    speak(
      errors[e.message] || 'تعذّر فتح المشهد. أعد المحاولة من آخر نقطة حفظ.',
      !['check_spelling', 'page_unavailable'].includes(e.message),
      e.message === 'page_unavailable' ? () => move(op, extra, action) : null
    );
  } finally {
    working(false);
  }
}
function chapterPassed(previous) {
  const { scene: current, route, added } = data;
  if (current.resolved) {
    window.RavenCheckpoint?.({ award: 'taif-ending' });
  } else if (route === 'echo' && current.complete) {
    window.RavenCheckpoint?.({ award: 'taif-echo', title: 'اكتمل المسار', tier: 'gold' });
  } else if (current.chapter > previous.chapter) {
    const step = previous.chapter;
    const label = route === 'doubt' ? 'الفصل ' : 'المشهد ';
    window.RavenCheckpoint?.({
      award: step === 4 && route === 'doubt' ? 'taif-deep' : 'taif-' + route + '-' + step,
      title: 'أنهيت ' + label + ordinal[step - 1], tier: step >= 6 ? 'gold' : 'silver',
      sub: 'مكتبة طيف'
    });
  } else if (route === 'doubt' && !current.ending && added.length) {
    window.RavenCheckpoint?.({ award: 'taif-first-clue' });
  }
}
function begin(route) {
  if (data.menu[route]) {
    const primary = route === 'doubt';
    confirm(
      primary ? 'تبدأ تحقيقًا جديدًا؟' : 'تعيد المسار من البداية؟',
      primary
        ? 'سيُستبدل تقدّم المحقّق ودفتره ونقطة الرجوع. تظل النهايات التي فتحتها محفوظة.'
        : 'سيُستبدل تقدّم هذا المسار وحده. يبقى تحقيقك ودفترك محفوظين.',
      primary ? 'بدء تحقيق جديد' : 'إعادة المسار',
      () => move('begin', { route, confirm: true })
    );
  } else move('begin', { route });
}
function echoButton() {
  const { echo, echoTitle } = data.menu;
  return button(
    (echo ? 'متابعة · ' : '') + echoTitle,
    'choice echo',
    () => (echo ? move('resume', { route: 'echo' }) : begin('echo')),
    'flame'
  );
}

function rainControl() {
  const on = ambience.enabled();
  const b = small(on ? 'كتم المطر' : 'تشغيل صوت المطر', on ? 'sound' : 'mute', async () => {
    try {
      await ambience.toggle();
      const next = rainControl();
      b.replaceWith(next);
      next.focus({ preventScroll: true });
    } catch {
      speak('تعذّر تشغيل صوت المطر على هذا المتصفح.');
    }
  });
  b.setAttribute('aria-pressed', String(on));
  return b;
}
const bookLabel = () => (data?.route === 'echo' ? 'دفتر الذكريات' : 'دفتر الأدلة');
function setPage() {
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.body.className = 'taif ' + (menuOpen ? 'cover' : 'inside');
  const bar = el('div', 'controls', rainControl());
  if (document.fullscreenEnabled)
    bar.append(
      small('ملء الشاشة أو الخروج منها', 'flare', async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          speak('وضع ملء الشاشة غير متاح حاليًا.');
        }
      })
    );
  if (menuOpen) {
    const brand = link('RAVEN', '../../', 'brand');
    brand.dir = 'ltr';
    brand.setAttribute('aria-label', 'العودة إلى رايفن');
    brand.append(icon('right'));
    tools.replaceChildren(brand, bar);
  } else {
    const back = button('القائمة', 'menu-button', renderMenu, 'menu');
    const book = button(bookLabel(), 'book-button', () => notebook(), 'notebook');
    book.append(span(num(data.notes.length), 'count'));
    tools.replaceChildren(el('div', 'game-nav', back, book), bar);
  }
}
function renderMenu() {
  window.RavenCheckpoint?.({ state: 'closed' });
  if (overlay.open) overlay.close();
  menuOpen = true;
  alert.hidden = true;
  setPage();
  const { doubt, unlocked, endings } = data.menu;
  const menu = el('nav', 'start');
  menu.setAttribute('aria-label', 'خيارات اللعب');
  const start = button(
    doubt ? 'متابعة' : 'تحقيق جديد',
    'primary',
    () => (doubt ? move('resume', { route: 'doubt' }) : begin('doubt')),
    doubt ? 'book' : 'pen'
  );
  start.append(icon('left'));
  menu.append(start);
  if (doubt) {
    menu.prepend(
      text(
        (doubt.finished ? 'نهاية محفوظة' : 'الفصل ' + ordinal[doubt.chapter - 1]) + ' · ' + doubt.title,
        'resume-info'
      )
    );
    menu.append(button('تحقيق جديد', 'choice', () => begin('doubt'), 'pen'));
  }
  if (unlocked) menu.append(echoButton());
  const help = el('div', 'how', button('كيف ألعب؟', 'text-button', guide, 'book'));
  if (endings.length)
    help.append(
      button(
        'نهاياتي · ' + num(endings.length),
        'text-button',
        () => {
          dialog(
            'النهايات التي فتحتها',
            ...endings.map((e) => el('p', 'end-record', icon('diamond'), e)),
            button('رجوع إلى القائمة', 'choice', () => overlay.close())
          );
        },
        'diamond'
      )
    );
  const hero = el(
    'section',
    'hero',
    el('p', 'location', span('مكتبة طيف'), icon('diamond'), span('الطائف')),
    el('h1', 'title', 'الاسم المحذوف'),
    text('ستّة على مائدة واحدة. سبع سنوات من الصمت.', 'tagline'),
    menu,
    help
  );
  const meta = el(
    'div',
    'metadata',
    span('٨ فصول'),
    icon('diamond'),
    span('بالعربية'),
    icon('diamond'),
    span(data.volatile ? 'حفظ مؤقّت' : 'حفظ في هذا المتصفح')
  );
  if (data.volatile) hero.append(text('التقدّم مؤقّت. لم يسمح المتصفح بالحفظ على هذا الجهاز.', 'aside'));
  else if (data.recovered) hero.append(text('استعدنا آخر نقطة حفظ سليمة. اضغط «متابعة» للرجوع إليها.', 'aside'));
  main.replaceChildren(hero, meta);
  main.focus({ preventScroll: true });
}

// The printed Arabic keeps its vowel marks. A visitor can search with a plain
// keyboard, including either set of digits for times and dates.
function forSearch(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0640\u064B-\u065F\u0670]/gu, '')
    .replace(/[٠-٩۰-۹]/gu, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Bookmarks, filters and private marginalia all refer to discovered notes only.
function notebook(source) {
  const current = overlay.open;
  if (!current) {
    query = '';
    entryFilter = '';
    dialog(bookLabel());
    overlay.className = 'notebook';
  } else overlay.querySelector('.pages')?.remove();
  const entries = [...data.notes].reverse();
  const pane = el('div', 'pages');
  const back = button('العودة للمشهد', 'primary', () => overlay.close(), 'left');
  overlay.append(pane);
  if (!entries.length) {
    pane.append(
      el(
        'div',
        'empty',
        icon('book'),
        text(
          data.route === 'echo'
            ? 'مع كل اختيار تُضاف هنا ذكرى. هذا الدفتر مستقلّ عن محضر المحقّق.'
            : 'صفحتك الأولى فارغة. تظهر هنا ملاحظاتك بعد فحص الأدلّة وسماع الشهادات.'
        )
      ),
      back
    );
    return;
  }
  const search = el('input', '');
  search.type = 'search';
  search.placeholder = 'ابحث في الملاحظات';
  search.setAttribute('aria-label', search.placeholder);
  search.value = query;
  const list = el('div', 'notes');
  const form = el('form', 'memo');
  const filters = el('div', 'filters');
  const draw = () => {
    const term = forSearch(query);
    const rows = entries.filter(
      (n) =>
        (!entryFilter || n.kind === entryFilter) &&
        (!term ||
          forSearch(
            [
              n.title,
              n.kind,
              n.text,
              n.source,
              n.proves,
              n.unknown,
              ...data.journal.filter((j) => j.sourceId === n.key).map((j) => j.text),
            ].join(' ')
          ).includes(term))
    );
    list.replaceChildren();
    if (!rows.length) list.append(text('لم أجد ملاحظة مطابقة.', 'info'));
    for (const n of rows) {
      const line = el('details', 'leaf');
      line.dataset.key = n.key;
      const comments = data.journal.filter((j) => j.sourceId === n.key);
      const header = el(
        'summary',
        '',
        span(n.kind, 'kind'),
        span(n.title, 'note-name'),
        comments.length ? icon('pen') : null,
        icon('next')
      );
      line.append(
        header,
        text('المصدر · ' + n.source, 'source'),
        text(n.text, 'body'),
        el(
          'dl',
          'limits',
          el('dt', '', 'ما يثبته'),
          el('dd', '', n.proves),
          el('dt', '', 'ما بقي مجهولًا'),
          el('dd', '', n.unknown)
        )
      );
      if (n.sketch) line.append(seating(n.sketch));
      for (const note of comments) line.append(el('blockquote', 'annotation', icon('pen'), note.text));
      const write = button(
        'أضيف ملاحظة',
        'text-button',
        () => {
          if (draft.trim() && draftSource !== n.key) {
            speak('احفظ ملاحظتك أو امسح النص قبل فتح ملاحظة ثانية.');
            form.scrollIntoView({ block: 'nearest' });
            return;
          }
          draftSource = n.key;
          form.hidden = false;
          line.append(form);
          field.focus();
        },
        'pen'
      );
      line.append(write);
      if (draftSource === n.key && draft) {
        form.hidden = false;
        line.append(form);
      }
      if (source === n.key || (draftSource === n.key && draft)) line.open = true;
      list.append(line);
    }
  };
  for (const kind of ['', 'مشاهدة', 'شهادة', 'استنتاج']) {
    const b = button(kind || 'الكل', 'filter', () => {
      entryFilter = kind;
      for (const x of filters.children) x.setAttribute('aria-pressed', String(x === b));
      draw();
    });
    b.setAttribute('aria-pressed', String(entryFilter === kind));
    filters.append(b);
  }
  form.hidden = true;
  const field = el('textarea', '');
  field.value = draft;
  field.placeholder = 'اكتب شكّك أو سؤالك عن هذا الدليل…';
  field.setAttribute('aria-label', 'ملاحظة شخصية');
  field.maxLength = 600;
  field.rows = 3;
  field.required = true;
  field.addEventListener('input', () => {
    draft = field.value;
  });
  const add = el('button', 'choice', 'حفظ الملاحظة');
  add.type = 'submit';
  form.append(field, add);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!draft.trim()) {
      field.focus();
      return;
    }
    if (data.journal.length >= 100) {
      speak('امتلأ الهامش بمئة ملاحظة.');
      return;
    }
    const key = draftSource;
    move('note', { source: key, text: draft.trim() }, () => {
      draft = '';
      draftSource = '';
      if (overlay.open) notebook(key);
    });
  });
  search.addEventListener('input', () => {
    query = search.value.trim();
    source = '';
    draw();
  });
  draw();
  pane.append(el('label', 'finder', icon('search'), search), filters, list, back);
  const active = list.querySelector('details[open] summary');
  if (active) {
    active.focus();
    active.scrollIntoView({ block: 'nearest' });
  }
}

// These are the four historical accounts. Match only a revealed speaker or
// an available sheet, never a suspect inferred from the player's choices.
const portraits = new Map([
  ['الأستاذ المسنّ', 'w1'],
  ['التاجر العجوز', 'w2'],
  ['الشابة الهادئة', 'w3'],
  ['الضيف الخائف', 'w4'],
]);
function photograph(key) {
  if (!/^w[1-4]$/.test(key)) return null;
  const picture = el('i', 'photograph ' + key);
  picture.setAttribute('aria-hidden', 'true');
  return picture;
}

function showArt(scene) {
  const stage = el('div', 'stage ' + scene.art);
  const image = el('div', 'image');
  image.setAttribute('aria-hidden', 'true');
  stage.append(image);
  if (scene.art === 'room') {
    const map = el('div', 'map', clock());
    stage.append(map);
    if (scene.panel === 'room') {
      for (const a of scene.actions) {
        const spot = decision(a);
        spot.className = 'spot ' + a.spot + (a.seen ? ' seen' : '');
        spot.prepend(icon(a.seen ? 'check' : 'diamond'));
        map.append(spot);
      }
    }
  }
  if (scene.art !== 'room') stage.append(el('div', 'film-shade'));
  if (scene.chapter === 5 && portraits.has(scene.speaker)) {
    stage.append(photograph(portraits.get(scene.speaker)));
  }
  if (scene.panel === 'clock') stage.classList.add('zoom-clock');
  if (scene.panel === 'room') {
    stage.classList.add('searchable');
    stage.tabIndex = -1;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', scene.title + ' · اختر موضعًا لفحصه');
  }
  return stage;
}

// Both the live pencil sketch and its finished notebook copy use the same reading order.
function seating(item, actions = []) {
  const board = el('figure', 'paper seating', el('figcaption', '', item.caption));
  const grid = el('div', 'seat-plan');
  item.places.forEach((name, i) => {
    const option = actions.find((a) => a.spot === 's' + (i + 1));
    const mark = item.marks[i];
    const place = option ? decision(option) : el('div', '', span(name, 'occupant'));
    place.className = 'seat' + (option ? ' available' : '');
    place.prepend(el('b', '', num(i + 1)));
    if (option) place.querySelector('span').className = 'sr';
    if (mark) place.append(el('small', '', mark));
    const position = ['أعلى', 'أعلى', 'وسط', 'وسط', 'أسفل', 'أسفل'][i] + (i % 2 ? ' اليسار' : ' اليمين');
    const label = [option ? option.label : name + ' · المقعد ' + num(i + 1), position, mark]
      .filter(Boolean)
      .join('، ');
    if (option) place.setAttribute('aria-label', label);
    else {
      place.setAttribute('role', 'img');
      place.setAttribute('aria-label', label);
    }
    grid.append(place);
  });
  board.append(grid);
  return board;
}

function itemCard(item) {
  if (item.type === 'seats') return seating(item, data.scene.actions);
  if (item.type === 'pair') {
    const pair = el('div', 'pair');
    for (const key of item.entries) {
      const note = data.notes.find((n) => n.key === key);
      if (note)
        pair.append(
          el(
            'article',
            'slip',
            el('strong', '', photograph(key), note.title),
            text(note.text),
            button('المصدر', 'text-button', () => notebook(key), 'notebook')
          )
        );
    }
    return pair;
  }
  if (item.type === 'clock') return el('div', 'freeze', icon('time'), el('bdi', 'digits', item.body));
  if (item.type === 'ledger')
    return el(
      'div',
      'paper register',
      span(item.top),
      span(item.body),
      span('خانة الاسم', 'blank-field'),
      span('الخروج', 'blank-field')
    );
  return el(
    'article',
    'paper invitation',
    el('small', '', item.top),
    text(item.body),
    el('div', 'sign', icon('pen'))
  );
}

function decision(a) {
  const b = button(a.label, a.style || 'choice', () => move('choose', { id: a.id }));
  b.dataset.action = a.id;
  if (a.detail) b.firstElementChild.append(el('small', '', a.detail));
  if (!a.spot) {
    const photo = data.scene.panel === 'papers' && photograph(a.id);
    if (photo && a.seen) photo.append(icon('check'));
    b.prepend(photo || icon(a.seen ? 'check' : 'diamond'));
    b.append(icon('next'));
  }
  if (a.seen) {
    b.classList.add('seen');
    b.append(span('سبق فتحه', 'sr'));
  }
  return b;
}
function inkPanel(choice) {
  const input = el('input', '');
  input.autocomplete = 'off';
  input.maxLength = 52;
  input.required = true;
  input.id = 'signature';
  input.placeholder = 'الاسم كما ورد في الدفتر';
  const label = el('label', '', 'الاسم', input);
  const submit = el('button', 'primary', icon('pen'), choice.label);
  submit.type = 'submit';
  const form = el('form', 'inscribe', label, submit);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    move('choose', { id: choice.id, text: input.value });
  });
  return form;
}
function assembleReport(review) {
  const { questions, candidates, chosen } = data.report;
  const form = el('div', 'report');
  const documents = [...data.notes].reverse().map((n) => ({ key: n.key, label: n.title, kind: n.kind }));
  const section = (key, proof, i) => {
    const field = el('fieldset', '', el('legend', '', questions[i]));
    function fill(list, name, caption) {
      const selected = list.find((o) => o.key === chosen[name]);
      if (review) {
        field.append(text(caption + ' · ' + selected.label, 'selection'));
      } else {
        const select = el('select', '', new Option('اختر ' + caption, ''));
        select.dataset.choice = name;
        for (const o of list) select.add(new Option(o.label + (o.kind ? ' · ' + o.kind : ''), o.key));
        select.value = chosen[name];
        select.addEventListener('change', () => {
          const value = select.value;
          for (const e of form.querySelectorAll('select')) e.disabled = true;
          void move('pick', { key: name, value }, () => {
            const y = window.scrollY;
            renderScene(false);
            main.querySelector('[data-choice="' + name + '"]').focus({ preventScroll: true });
            window.scrollTo(0, y);
          }).finally(() => {
            for (const e of form.querySelectorAll('select')) e.disabled = false;
          });
        });
        field.append(el('label', '', caption, select));
      }
    }
    fill(candidates, key, 'الاسم');
    fill(documents, proof, 'الدليل');
    if (chosen[proof])
      field.append(button('قراءة الدليل المرفق', 'text-button', () => notebook(chosen[proof]), 'book'));
    form.append(field);
  };
  section('first', 'supportFirst', 0);
  section('second', 'supportSecond', 1);
  if (!review && !Object.values(chosen).every(Boolean))
    form.append(text('اختر اسمًا ودليلًا لكل سؤال لفتح المراجعة.', 'aside'));
  return form;
}

function renderScene(focus = true) {
  menuOpen = false;
  const { scene: s, route } = data;
  if (focus) setPage();
  const end = s.ending || s.complete;
  const caption = route === 'echo' ? data.menu.echoTitle : s.part;
  const progress = el('div', 'progress');
  progress.setAttribute('aria-hidden', 'true');
  for (let i = 1; i <= s.total; i++)
    progress.append(el('i', i === s.chapter ? 'here' : i < s.chapter ? 'read' : ''));
  const chapter = el(
    'div',
    'chapter',
    span((route === 'echo' ? 'المشهد ' : 'الفصل ') + ordinal[s.chapter - 1] + ' · ' + caption),
    el('span', 'index', el('bdi', '', num(s.chapter)), ' / ', el('bdi', '', num(s.total))),
    progress
  );
  const title = el('h1', 'scene-title', s.ending || s.title);
  title.tabIndex = -1;
  const story = el('article', 'story', chapter, el('p', 'era', icon('pin'), s.era), title);
  if (s.ending) story.append(text(s.title, 'end-title'));
  const lines = [{ speaker: s.speaker, text: s.body }, ...s.lines];
  for (const [n, line] of lines.entries()) {
    const who = el('div', 'voice', el('strong', '', line.speaker));
    if (!n && s.relation) who.append(span(s.relation, 'relation'));
    story.append(el('div', 'speech', who, text(line.text)));
  }
  if (s.prompt && s.panel === 'seating') story.append(text(s.prompt, 'prompt'));
  if (s.item) story.append(itemCard(s.item));
  if (s.words) {
    const order = el('ol', 'sequence');
    for (let i = 0; i < 3; i++)
      order.append(el('li', s.words[i] ? 'placed' : '', span(num(i + 1)), s.words[i] || '…'));
    story.append(order);
  }
  if (data.report) story.append(assembleReport(s.panel === 'review'));
  if (s.prompt && s.panel !== 'seating') story.append(text(s.prompt, 'prompt'));
  const responses = el('div', 'decisions');
  if (s.panel === 'ink') responses.append(inkPanel(s.actions[0]));
  else if (s.panel !== 'room') {
    for (const action of s.actions) if (!action.spot) responses.append(decision(action));
  }
  if (end) {
    if (s.ending && data.menu.unlocked) responses.append(echoButton());
    if (s.complete) {
      responses.append(
        button('العودة إلى حفظ المحقّق', 'primary', () => move('resume', { route: 'doubt' }), 'book')
      );
      responses.append(button('إعادة المسار', 'choice', () => begin('echo'), 'again'));
    }
    if (s.canRestore)
      responses.append(
        button(
          'العودة إلى ما قبل المواجهة',
          'choice',
          () => {
            confirm(
              'تعود إلى نقطة الرجوع؟',
              'ستبدأ من آخر وقفة قبل المواجهة. تُستبدل اختياراتك وملاحظاتك بعد تلك الوقفة، وتظلّ النهايات المفتوحة معك.',
              'أعود إلى النقطة',
              () => move('restore', { confirm: true })
            );
          },
          'back'
        )
      );
    responses.append(button('القائمة', 'text-button', renderMenu, 'menu'));
  }
  if (responses.children.length) story.append(responses);
  const foot = el('footer', 'saved', icon('check'), span('حُفظ التقدّم في هذا المتصفح'));
  if (data.volatile)
    foot.replaceChildren(icon('save'), span('حفظ مؤقّت حتى إغلاق الصفحة.'));
  foot.setAttribute('role', 'status');
  if (data.added.length) {
    const note = data.notes.find((n) => n.key === data.added.at(-1));
    if (note)
      foot.append(
        button(
          'أُضيف · ' + note.title + (data.added.length > 1 ? ' +' + num(data.added.length - 1) : ''),
          'text-button',
          () => notebook(note.key),
          'notebook'
        )
      );
  }
  story.append(foot);
  const scene = el(
    'section',
    'scene panel-' + (s.panel || 'reading') + (end ? ' final' : ''),
    showArt(s),
    story
  );
  // Long evidence scenes can have several screens of text on a small phone.
  // Keep a fast, keyboard-accessible way to reach the next decision.
  const choices = story.querySelector(
    '.report select, .inscribe input, .seat-plan button, .decisions button'
  );
  if (choices) {
    const skip = button(
      'الخيارات',
      'jump',
      () => {
        choices.scrollIntoView({ block: 'center' });
        choices.focus({ preventScroll: true });
      },
      'down'
    );
    skip.hidden = true;
    chapter.insertBefore(skip, chapter.querySelector('.index'));
  }
  main.replaceChildren(scene);
  window.RavenCheckpoint?.({ id: route === 'echo' ? 'taif-echo' : 'taif', slot: story,
    stage: s.chapter, state: end ? 'finished' : 'playing' });
  checkLength();
  // In the room, Tab must enter the four hotspots instead of skipping to the shell.
  if (focus) (scene.querySelector('.searchable') || title).focus({ preventScroll: true });
}

function checkLength() {
  const jump = main.querySelector('.jump');
  const choices = main.querySelector(
    '.report select, .inscribe input, .seat-plan button, .decisions button'
  );
  if (jump && choices) jump.hidden = choices.getBoundingClientRect().bottom + scrollY <= innerHeight + 2;
}
new ResizeObserver(checkLength).observe(main);
window.addEventListener('resize', checkLength);

overlay.addEventListener('click', (event) => {
  if (event.target !== overlay) return;
  const b = overlay.getBoundingClientRect();
  if (
    event.clientX < b.left ||
    event.clientX > b.right ||
    event.clientY < b.top ||
    event.clientY > b.bottom
  )
    overlay.close();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) load();
});
load();
