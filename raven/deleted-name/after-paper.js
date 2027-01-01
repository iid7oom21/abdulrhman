/* الفصل التالي بعد «الورقة» — يظهر فقط حين يبلغ الافتتاح نهايته («إيلينا ما تجاوب.»).
   عرض محلي فقط: لا تخزين، لا شبكة، لا يغيّر نص الافتتاح ولا اختياراته. */
(() => {
  'use strict';
  const hook = document.getElementById('hook');
  if (!hook) return;
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'ar');
  const T = {
    ar: {
      kicker: 'الفصل التالي · بعد الورقة',
      title: 'الصمت الذي تكلّم',
      open: 'تابع بعد «الورقة»',
      progress: n => `المشهد ${n} من 4`,
      next: 'تابع',
      backStep: 'المشهد السابق',
      inspect: 'افحص',
      inspected: 'فُحص',
      needAll: 'افحص البطاقات الثلاث أولًا.',
      choose: 'اختر ما تثبته الأوراق:',
      wrong: 'راجع البطاقات: وحدة منها تقول غير كذا.',
      right: 'صحيح. ما ثبت هو هذا.',
      restart: 'أعد الفصل من أوله',
      toOpening: 'ارجع إلى نهاية الافتتاح',
      note: 'فصل محلي داخل الصفحة؛ تحديثها يعيده من أوله. لا يغيّر اختياراتك في «الورقة».',
      artNote: 'تصور بصري، ليس دليلًا',
      scenes: [
        {
          title: 'الصمت',
          lines: [
            ['الصالة', 'السؤال معلّق في الصالة: «طيب ليش المسودة تقول إن اختلاف النسخ ما يغير نتيجة الملف؟»'],
            ['الصالة', 'إيلينا ما تجاوب. بس يدها، اللي كانت على طرف المسودة، تنسحب بهدوء.'],
            ['يوناس', 'سمعنا السؤال كلنا.'],
            ['كلير', 'خلّوا الورقة مكانها. لا أحد يشيلها.'],
            ['أنت', 'إذا ما أحد بيجاوب، بسأل الورقة نفسها.']
          ]
        },
        {
          title: 'ثلاث بطاقات',
          lines: [['أنت', 'أقلّب ثلاث أوراق أعرفها: رسالتي، والمسودة، وعنوان السجل. كل وحدة تقول شيئًا، وتسكت عن شي.']],
          cards: [
            { h: 'رسالتك — 18:40', b: 'ملاحظة عن نقص الصورة. ما فيها فحص للأصل، ولا اعتماد لأي نتيجة.' },
            { h: 'المسودة — 22:20', b: 'تقتبس ملاحظتك، وتحتها فقرة مضافة: «اختلاف النسخ لا يغير نتيجة الملف.» وموضع التوقيع فارغ.' },
            { h: 'هامش الأصل', b: '«سجل استقبال بلاغات المراجعة». هذا عنوان السجل، والقيد نفسه ما انعرض.' }
          ]
        },
        {
          title: 'وش تثبته الأوراق؟',
          lines: [['أنت', 'أجمع اللي شفته، وأكتب في دفتري جملة وحدة أقدر أدافع عنها.']],
          options: [
            { t: 'المسودة غير الموقّعة حوّلت ملاحظتي عن نقص الصورة إلى نتيجة عن الملف كله، وأنا ما اعتمدتها.', ok: true },
            { t: 'اختلاف النسخ فعلًا ما يغير نتيجة الملف، لأن المسودة تقول كذا.', ok: false },
            { t: 'العنوان يثبت وش مكتوب في القيد نفسه.', ok: false }
          ]
        },
        {
          title: 'الباب اللي ينفتح',
          lines: [
            ['أنت', 'المسودة أخذت جملتي عن الصورة، وبنت عليها نتيجة عن الملف كله. وما عليها توقيعي.'],
            ['يوناس', 'يعني تبي تشوف القيد نفسه.'],
            ['أنت', 'العنوان لحاله ما يكفي. أبي أشوف القيد، وأقارن النسخ.'],
            ['الصالة', 'كلير تلتفت نحو المكتبة. الباب موارب، والضوء اللي وراه مطفي.'],
            ['كلير', 'ما فيه مقارنة الليلة.'],
            ['الصالة', 'قالتها كلير عند الباب، أول ما وصلت. والحين، قدّام باب المكتبة، صارت الجملة أثقل.']
          ],
          close: 'ينتهي الفصل هنا، عند باب المكتبة. والقيد نفسه ما زال ينتظر من يفتحه.'
        }
      ]
    },
    en: {
      kicker: 'The next chapter · after the paper',
      title: 'The Silence That Spoke',
      open: 'Continue after “The Paper”',
      progress: n => `Scene ${n} of 4`,
      next: 'Continue',
      backStep: 'Previous scene',
      inspect: 'Inspect',
      inspected: 'Inspected',
      needAll: 'Inspect all three cards first.',
      choose: 'Choose what the papers establish:',
      wrong: 'Check the cards again: one of them says otherwise.',
      right: 'Correct. This is what is established.',
      restart: 'Restart the chapter',
      toOpening: 'Back to the end of the opening',
      note: 'A local chapter inside this page; reloading restarts it. It does not change your choices in “The Paper”.',
      artNote: 'Visual interpretation, not evidence',
      scenes: [
        {
          title: 'The silence',
          lines: [
            ['The room', 'The question hangs in the room: “Then why does the draft say that differences between copies do not change the file’s result?”'],
            ['The room', 'Elena does not answer. But her hand, which rested on the edge of the draft, quietly withdraws.'],
            ['Jonas', 'We all heard the question.'],
            ['Claire', 'Leave the paper where it is. No one takes it away.'],
            ['You', 'If no one will answer, I’ll ask the paper itself.']
          ]
        },
        {
          title: 'Three cards',
          lines: [['You', 'I turn over three papers I know: my message, the draft, and the title of the record. Each one says something, and stays silent about something.']],
          cards: [
            { h: 'Your message — 18:40', b: 'A note about the picture being insufficient. It contains no review of the original, and no approval of any result.' },
            { h: 'The draft — 22:20', b: 'It quotes your note, and beneath it an added paragraph: “Differences between copies do not change the file’s result.” The signature space is empty.' },
            { h: 'Margin of the original', b: '“Review Reports Intake Log.” This is the title of the record; the entry itself has not been shown.' }
          ]
        },
        {
          title: 'What do the papers establish?',
          lines: [['You', 'I put together what I saw, and write one sentence in my notebook that I can defend.']],
          options: [
            { t: 'The unsigned draft turned my note about the picture into a result about the whole file, and I never approved it.', ok: true },
            { t: 'Differences between copies really do not change the file’s result, because the draft says so.', ok: false },
            { t: 'The title proves what is written in the entry itself.', ok: false }
          ]
        },
        {
          title: 'The door that opens',
          lines: [
            ['You', 'The draft took my sentence about the picture and built on it a result about the whole file. And it does not carry my signature.'],
            ['Jonas', 'So you want to see the entry itself.'],
            ['You', 'The title alone is not enough. I want to see the entry, and compare the copies.'],
            ['The room', 'Claire turns toward the library. The door is ajar, and the light behind it is off.'],
            ['Claire', "There's no comparison tonight."],
            ['The room', 'Claire said it at the door, when you first arrived. Now, in front of the library door, the sentence weighs more.']
          ],
          close: 'The chapter ends here, at the library door. The entry itself is still waiting for someone to open it.'
        }
      ]
    }
  };
  const t = () => T[lang()];
  let step = 0, opened = false, seen = new Set(), solved = false;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const root = el('section', 'ap-chapter');
  root.id = 'after-paper';
  root.hidden = true;
  root.setAttribute('aria-labelledby', 'ap-title');
  hook.querySelector('.wrap').append(root);

  function btn(label, cls, fn) {
    const b = el('button', 'ap-btn ' + (cls || ''), label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function render(focus) {
    const c = t();
    root.replaceChildren();
    root.dir = lang() === 'en' ? 'ltr' : 'rtl';
    root.lang = lang();
    const head = el('header', 'ap-head');
    head.append(el('p', 'ap-kicker', c.kicker));
    const h = el('h2', 'ap-title', c.title); h.id = 'ap-title'; h.tabIndex = -1;
    head.append(h);
    if (!opened) {
      head.append(el('p', 'ap-note', c.note));
      head.append(btn(c.open, 'ap-primary', () => { opened = true; step = 0; render(true); }));
      root.append(head);
      return;
    }
    const s = c.scenes[step];
    const prog = el('p', 'ap-progress', c.progress(step + 1));
    const bar = el('div', 'ap-bar'); bar.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i++) bar.append(el('span', i <= step ? 'is-on' : ''));
    head.append(prog, bar);
    root.append(head);
    const body = el('div', 'ap-scene');
    const st = el('h3', 'ap-scene-title', s.title); st.tabIndex = -1; st.id = 'ap-scene-title';
    body.append(st);
    const ol = el('ol', 'ap-lines');
    for (const [who, line] of s.lines) {
      const li = el('li', 'ap-line' + ((who === 'أنت' || who === 'You') ? ' is-you' : ''));
      li.append(el('span', 'ap-who', who), el('p', '', line));
      ol.append(li);
    }
    body.append(ol);
    let canNext = true;
    if (s.cards) {
      const grid = el('div', 'ap-cards');
      s.cards.forEach((card, i) => {
        const b = el('button', 'ap-card' + (seen.has(i) ? ' is-seen' : ''));
        b.type = 'button';
        b.setAttribute('aria-expanded', String(seen.has(i)));
        b.append(el('span', 'ap-card-h', card.h));
        b.append(el('span', 'ap-card-b', seen.has(i) ? card.b : c.inspect));
        b.addEventListener('click', () => { seen.add(i); render(false); const again = root.querySelectorAll('.ap-card')[i]; again && again.focus({ preventScroll: true }); });
        grid.append(b);
      });
      body.append(grid);
      canNext = seen.size === 3;
      if (!canNext) body.append(el('p', 'ap-hint', c.needAll));
    }
    if (s.options) {
      body.append(el('p', 'ap-choose', c.choose));
      const fb = el('p', 'ap-feedback'); fb.setAttribute('role', 'status'); fb.setAttribute('aria-live', 'polite');
      s.options.forEach(o => {
        const b = btn(o.t, 'ap-option' + (solved && o.ok ? ' is-right' : ''), () => {
          if (o.ok) { solved = true; render(false); const r = root.querySelector('.ap-feedback'); r && r.focus({ preventScroll: true }); }
          else { fb.textContent = c.wrong; fb.classList.add('is-wrong'); b.classList.add('is-wrong'); }
        });
        b.disabled = solved;
        body.append(b);
      });
      fb.tabIndex = -1;
      if (solved) { fb.textContent = c.right; fb.classList.add('is-right'); }
      body.append(fb);
      canNext = solved;
    }
    if (s.close) {
      body.append(el('p', 'ap-close', s.close));
      const fig = el('figure', 'ap-art');
      const art = el('div', 'raven-scene-art'); art.setAttribute('aria-hidden', 'true'); art.style.setProperty('--raven-scene-top', '-200%');
      const img = el('img'); img.src = './assets/scenes/investigation-scenes-v1.webp'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.width = 1024; img.height = 1536; 
      art.append(img);
      fig.append(art, el('figcaption', '', c.artNote));
      body.append(fig);
    }
    root.append(body);
    const nav = el('div', 'ap-nav');
    if (step > 0) nav.append(btn(c.backStep, '', () => { step--; render(true); }));
    if (step < 3) { const n = btn(c.next, 'ap-primary', () => { step++; render(true); }); n.disabled = !canNext; nav.append(n); }
    else {
      nav.append(btn(c.restart, '', () => { step = 0; seen = new Set(); solved = false; render(true); }));
      nav.append(btn(c.toOpening, '', () => { const e = document.getElementById('hook-ending-title'); if (e) { e.tabIndex = -1; e.focus(); e.scrollIntoView({ block: 'center' }); } }));
    }
    root.append(nav);
    if (focus) st.focus({ preventScroll: true });
  }
  function sync() {
    const done = hook.dataset.phase === 'done';
    if (done && root.hidden) { root.hidden = false; render(false); }
    else if (!done && !root.hidden) { root.hidden = true; opened = false; step = 0; seen = new Set(); solved = false; }
    else if (done) render(false);
  }
  hook.addEventListener('raven:opening-render', sync);
  document.addEventListener('raven:language', () => { if (!root.hidden) render(false); });
  sync();
})();
