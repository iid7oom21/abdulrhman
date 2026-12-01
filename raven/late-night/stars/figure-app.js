import {mount, element as el, action, link} from '../night-shell.js';
import {download, loadDraft} from '../night-store.js';
import {course, lights, validStarPath} from './rules.js';
import {
  newStarFigure, projectPathToFigure, templateById, templateIds, templates, validStarFigure
} from './figure-rules.js';

const artModulePromise = import('./figure-art.js').catch(() => null);

const id = 'ink-star-figure', type = 'star-figure';
const title = ['الكوكبة تتحول إلى شخصية', 'A Constellation Becomes a Figure'];

let plan = null;
let savedId = '';
let message = '';
let repair = false;
const params = new URL(location.href).searchParams;
let requestedSource = params.has('sourcePiece') ? 'piece:' + params.get('sourcePiece')
  : params.get('sourceDraft') === '1' ? 'draft:ink-stars' : '';
let detached = params.has('piece') || Boolean(requestedSource);
let activeSourceId = '';
let draftTemporary = false;
let stagedCopy = null;
let readingFile = false;
let importSequence = 0;
let filesOpen = false;
let updatePreview = null;

function collectTask29Paths(ui) {
  const found = [];
  for (const item of ui.pieces()) {
    if (item.activity === 'ink-stars' && validStarPath(item.data) && item.data.moves.length > 0) {
      found.push({
        id: 'piece:' + item.id,
        label: item.title || item.data.name || '',
        kind: 'portfolio',
        path: structuredClone(item.data)
      });
    }
  }
  const draft = loadDraft('ink-stars');
  if (validStarPath(draft) && draft.moves.length > 0) {
    found.push({
      id: 'draft:ink-stars',
      label: draft.name,
      kind: 'draft',
      path: structuredClone(draft)
    });
  }
  return found;
}

function useSource(item) {
  activeSourceId = item.id;
  return newStarFigure(item.path, item.label);
}

function sourceMatches(item, figure) {
  const {path} = item;
  const other = figure.path;
  return item.label.slice(0, 80) === figure.sourceTitle && path.name === other.name &&
    path.pace === other.pace && path.moves.length === other.moves.length &&
    path.moves.every((heading, i) => heading === other.moves[i]);
}

mount({
  id,
  title,
  intro: [
    'ابدأ بمسار حفظته في قوس النجوم، واعرضه فوق ثلاث هيئات أصلية بقوالب محلية معلنة لترى أثر اتجاهاته.',
    'Start with a saved constellation path and cast it over three declared local figures to see how its headings shape each stance.'
  ],
  render(ui) {
    const {t, root} = ui;
    const savedPaths = collectTask29Paths(ui);

    function readFigureDraft() {
      const issue = e => { if (e.detail.reason === 'read') repair = true; };
      window.addEventListener('night:storage', issue);
      try { return ui.load(); }
      finally { window.removeEventListener('night:storage', issue); }
    }

    if (!plan) {
      if (params.has('piece')) {
        if (validStarFigure(ui.editData)) plan = structuredClone(ui.editData);
        else { plan = newStarFigure(); message = 'invalid'; }
      } else if (requestedSource) {
        const source = savedPaths.find(item => item.id === requestedSource);
        if (source) {
          plan = useSource(source);
          const prior = readFigureDraft();
          if (validStarFigure(prior) && sourceMatches(source, prior)) {
            plan = structuredClone(prior);
            detached = false;
          } else if (prior === null && !repair) {
            detached = false;
          }
        } else {
          plan = newStarFigure();
          message = 'missing-source';
        }
      } else {
        const data = readFigureDraft();
        if (validStarFigure(data)) {
          plan = structuredClone(data);
        } else {
          if (data) { message = 'invalid'; repair = true; }
          plan = savedPaths.length ? useSource(savedPaths[0]) : newStarFigure();
        }
      }
    }

    const number = new Intl.NumberFormat(ui.lang === 'ar' ? 'ar-u-nu-arab' : 'en');
    const n = value => number.format(value);
    const signed = value => (value > 0 ? '+' : '') + n(value);
    const axisLabel = axis => ({
      east: t('شرقًا', 'eastward'),
      west: t('غربًا', 'westward'),
      north: t('شمالًا (صاعد)', 'northward (rising)'),
      south: t('جنوبًا (هابط)', 'southward (descending)'),
      balanced: t('متوازن', 'balanced')
    }[axis] || axis);

    const wrap = el('section', null, 'fig-work');
    const figureEl = el('figure', null, 'fig-stage');
    const canvas = el('canvas');
    canvas.width = 960;
    canvas.height = 540;
    canvas.setAttribute('role', 'img');
    const caption = el('figcaption');
    figureEl.append(canvas, caption);

    const panel = el('div', null, 'fig-panel');
    const sourceBar = el('div', null, 'fig-source-bar');
    const sourceLabel = el('label');
    const sourceSelect = el('select');
    sourceSelect.dataset.figure = 'source';
    sourceLabel.append(el('span', t('مسار الكوكبة المحفوظ', 'Saved constellation path')), sourceSelect);
    const goStars = link(t('ارسم مسارًا جديدًا في قوس النجوم', 'Steer a new path in Constellation'), ui.url('ink-stars.html'));
    sourceBar.append(sourceLabel, goStars);

    const emptyBox = el('div', null, 'fig-empty');
    emptyBox.dataset.figure = 'empty';
    emptyBox.append(
      el('p', t(
        'لا يوجد مسار محفوظ من قوس النجوم على هذا الجهاز بعد. افتح قوس النجوم وأنهِ مسارًا واحفظه، أو استورد ملف JSON من جهازك أدناه.',
        'No saved Constellation path was found on this device yet. Open Constellation to fly and save a path, or import a JSON path from your device below.'
      )),
      link(t('افتح قوس النجوم الآن', 'Open Constellation now'), ui.url('ink-stars.html'), 'fig-primary')
    );

    const cardsWrap = el('div', null, 'fig-cards');
    cardsWrap.setAttribute('role', 'group');
    cardsWrap.setAttribute('aria-label', t('اختر إحدى الهيئات الثلاث', 'Choose one of the three figures'));
    const cardButtons = {};
    const cardCanvases = {};
    const cardStats = {};

    function button(key, words, fn, cls) {
      const b = action(t(...words), fn, cls);
      b.dataset.figure = key;
      return b;
    }

    for (const tpl of templates) {
      const card = action('', () => {
        if (!plan.path.moves.length) return;
        plan = {...plan, figure: tpl.id};
        changed();
        refresh();
      }, 'fig-card');
      card.dataset.figureChoice = tpl.id;
      const mini = el('canvas');
      mini.width = 320;
      mini.height = 180;
      mini.setAttribute('aria-hidden', 'true');
      const heading = el('strong', t(...tpl.name));
      const role = el('small', t(...tpl.role));
      const stat = el('small');
      card.append(mini, heading, role, stat);
      cardsWrap.append(card);
      cardButtons[tpl.id] = card;
      cardCanvases[tpl.id] = mini;
      cardStats[tpl.id] = stat;
    }

    const metrics = el('p', null, 'fig-metrics');
    metrics.dataset.figure = 'metrics';
    const templateNote = el('p', null, 'fig-template-note');
    templateNote.dataset.figure = 'template-note';

    const stageTools = el('div', null, 'fig-tools');
    const toggleBindings = button('bindings', ['إخفاء خيوط الربط', 'Hide binding threads'], () => {
      plan = {...plan, showBindings: !(plan.showBindings ?? true)};
      changed();
      refresh();
    });
    const resetBtn = button('reset', ['إعادة الاختيار', 'Reset choice'], () => {
      const firstId = templateIds[0];
      plan = {...plan, figure: firstId, name: '', showBindings: true};
      nameInput.value = '';
      changed();
      message = 'reset';
      refresh();
      cardButtons[firstId].focus();
    });
    stageTools.append(toggleBindings, resetBtn);

    panel.append(sourceBar, emptyBox, cardsWrap, metrics, templateNote, stageTools);

    const record = el('div', null, 'fig-record');
    const live = el('p', null, 'fig-result');
    live.tabIndex = -1;
    live.setAttribute('role', 'status');
    live.dataset.figureResult = '';

    const files = el('details');
    const fileSummary = el('summary', t('احفظ الهيئة أو افتح ملفًا', 'Keep your figure or open a file'));
    const copyNote = el('p');
    copyNote.dataset.figure = 'copy-note';

    const nameLabel = el('label', null, 'fig-name');
    const nameInput = el('input');
    nameInput.type = 'text';
    nameInput.maxLength = 60;
    nameInput.dir = 'auto';
    nameInput.value = plan.name;
    nameInput.dataset.figure = 'name';
    nameLabel.append(el('span', t('اسم الشخصية', 'Figure title')), nameInput);

    function setName() {
      if (plan.name !== nameInput.value) {
        plan = {...plan, name: nameInput.value};
        changed();
      }
    }
    nameInput.oninput = () => { setName(); refresh(); };

    let artRenderer = null;
    let alive = true;
    artModulePromise.then(mod => {
      artRenderer = mod?.drawStarFigure || null;
      if (alive) refresh();
    });

    const currentPiece = () => {
      const tpl = templateById(plan.figure) || templates[0];
      return {
        activity: id,
        type,
        title: plan.name.trim() || t(...tpl.name),
        data: structuredClone(plan)
      };
    };

    function renderFrame(widthPx) {
      if (!artRenderer || !plan.path.moves.length) return null;
      const img = el('canvas');
      img.width = widthPx;
      img.height = Math.round(widthPx * 9 / 16);
      return artRenderer(img, plan.path.moves, plan.figure, {showBindings: plan.showBindings ?? true}) ? img : null;
    }

    const saveBtn = button('save', ['احفظ في دفتر أعمالي', 'Save to my portfolio'], () => {
      if (!validStarFigure(plan)) return;
      setName();
      const thumb = renderFrame(256);
      const item = ui.savePiece({...currentPiece(), thumbnail: thumb?.toDataURL('image/webp', 0.72)});
      if (item) {
        savedId = item.id;
        ui.recordEvent({
          ar: 'حوّل اللاعب كوكبة محفوظة إلى هيئة «' + (templateById(plan.figure)?.name[0] || '') + '».',
          en: 'The player cast a saved constellation onto "' + (templateById(plan.figure)?.name[1] || '') + '".',
          data: {kind: type, figure: plan.figure, steps: plan.path.moves.length}
        });
      }
      message = item ? 'saved' : 'temporary';
      refresh();
    }, 'fig-primary');

    const pngBtn = button('png', ['نزّل صورة PNG', 'Download PNG'], () => {
      const img = renderFrame(960);
      if (!img) { message = 'no-image'; refresh(); return; }
      img.toBlob(blob => {
        if (!alive) return;
        if (blob) download('raven-star-figure.png', blob, 'image/png');
        else { message = 'no-image'; refresh(); }
      }, 'image/png');
    });

    const jsonBtn = button('json', ['نزّل ملف JSON', 'Download JSON'], async () => {
      try {
        setName();
        const {portableWork} = await import('../work-file.js');
        if (!alive) return;
        const packet = portableWork(currentPiece());
        if (!packet) throw Error('format');
        download('raven-star-figure.json', packet);
      } catch {
        if (alive) { message = 'invalid'; refresh(); }
      }
    });

    const importer = el('label', null, 'fig-import-box');
    const fileInput = el('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.dataset.figure = 'import';
    importer.append(el('span', t('افتح ملف شخصية أو مسار نجوم JSON', 'Open a figure or star-path JSON file')), fileInput);

    const preview = el('section', null, 'fig-import-preview');
    preview.dataset.figure = 'import-preview';
    const previewTitle = el('h3', t('معاينة الملف المستورد', 'Imported file preview'));
    previewTitle.tabIndex = -1;
    const previewSummary = el('p');
    previewSummary.setAttribute('role', 'status');

    const applyBtn = button('import-apply', ['طبّق الملف', 'Apply file'], () => {
      if (!stagedCopy || readingFile) return;
      clearNotice();
      detached = true;
      draftTemporary = false;
      activeSourceId = '';
      if (stagedCopy.activity === id) {
        plan = structuredClone(stagedCopy.data);
      } else {
        plan = newStarFigure(stagedCopy.data, stagedCopy.title || stagedCopy.data.name || '');
      }
      nameInput.value = plan.name;
      stagedCopy = null;
      message = 'opened';
      drawPreview();
      refresh();
      fileSummary.focus();
    }, 'fig-primary');

    const cancelBtn = button('import-cancel', ['ألغِ الاستيراد', 'Cancel import'], () => {
      importSequence++;
      readingFile = false;
      stagedCopy = null;
      message = '';
      drawPreview();
      refresh();
      fileInput.focus();
    });

    const previewTools = el('div', null, 'fig-tools');
    previewTools.append(applyBtn, cancelBtn);
    preview.append(previewTitle, previewSummary, previewTools);

    function drawPreview(focus = false) {
      preview.hidden = !readingFile && !stagedCopy;
      applyBtn.disabled = readingFile || !stagedCopy;
      if (readingFile) {
        previewSummary.textContent = t('تُقرأ بيانات الملف…', 'Reading the file…');
      } else if (stagedCopy) {
        const pathData = stagedCopy.activity === id ? stagedCopy.data.path : stagedCopy.data;
        const figName = stagedCopy.activity === id ? t(...(templateById(stagedCopy.data.figure)?.name || templates[0].name)) : t('مسار كوكبة', 'Constellation path');
        const run = course(pathData.moves);
        previewSummary.textContent = [
          stagedCopy.title,
          figName,
          t('خطوات ', 'Steps ') + n(pathData.moves.length),
          t('أضواء ', 'Lights ') + n(run.current.hits) + ' / ' + n(lights.length)
        ].join(' · ');
      }
      if (!preview.hidden) files.open = true;
      if (focus && !preview.hidden) previewTitle.focus();
    }

    fileInput.onchange = async () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      const token = ++importSequence;
      stagedCopy = null;
      fileInput.value = '';
      readingFile = true;
      message = '';
      drawPreview();
      refresh();
      try {
        const {readWork, MAX_FILE_BYTES} = await import('../work-file.js');
        if (f.size > MAX_FILE_BYTES) throw Error('size');
        const copy = readWork(await f.text());
        const ok = (copy.activity === id && validStarFigure(copy.data)) ||
          (copy.activity === 'ink-stars' && validStarPath(copy.data) && copy.data.moves.length > 0);
        if (!ok) throw Error('format');
        if (token !== importSequence) return;
        stagedCopy = copy;
      } catch {
        if (token === importSequence) message = 'invalid';
      }
      if (token === importSequence) {
        readingFile = false;
        updatePreview?.(true);
      }
    };

    const fileTools = el('div', null, 'fig-tools');
    fileTools.append(saveBtn, pngBtn, jsonBtn);
    files.open = filesOpen;
    files.append(fileSummary, nameLabel, fileTools, importer, preview);

    const footerLinks = el('div', null, 'fig-links');
    footerLinks.append(
      link(t('العودة إلى قوس النجوم', 'Back to Constellation'), ui.url('ink-stars.html')),
      link(t('العودة إلى ليالي الحبر', 'Back to Ink Nights'), ui.url('ink-studio.html'))
    );

    record.append(live, copyNote, files, footerLinks);
    wrap.append(figureEl, panel, record);
    root.append(wrap);

    function populateSources() {
      sourceSelect.replaceChildren();
      if (!plan.path.moves.length) {
        const opt = el('option', savedPaths.length
          ? t('اختر كوكبة محفوظة', 'Choose a saved constellation')
          : t('لا يوجد مسار محفوظ بعد', 'No saved path yet'));
        opt.value = '';
        opt.disabled = true;
        opt.selected = true;
        sourceSelect.append(opt);
      }
      sourceSelect.disabled = !savedPaths.length;
      const matched = savedPaths.find(item => item.id === activeSourceId && sourceMatches(item, plan))
        || savedPaths.find(item => sourceMatches(item, plan));
      for (const item of savedPaths) {
        const run = course(item.path.moves);
        const tag = item.kind === 'portfolio' ? t('دفتر الأعمال', 'Portfolio') : t('مسودة', 'Draft');
        const labelText = (item.label || t('كوكبة بلا اسم', 'Untitled constellation')) +
          ' (' + tag + ' · ' + n(item.path.moves.length) + ' ' + t('خطوة', 'steps') + ', ' + n(run.current.hits) + '/' + n(lights.length) + ')';
        const opt = el('option', labelText);
        opt.value = item.id;
        opt.selected = item === matched;
        sourceSelect.append(opt);
      }
      if (!matched && plan.path.moves.length) {
        const opt = el('option', (plan.sourceTitle || t('مسار مفتوح حاليًا', 'Currently opened path')) +
          ' (' + n(plan.path.moves.length) + ' ' + t('خطوة', 'steps') + ')');
        opt.value = 'active';
        opt.selected = true;
        sourceSelect.prepend(opt);
      }
    }

    sourceSelect.onchange = () => {
      const picked = savedPaths.find(s => s.id === sourceSelect.value);
      if (!picked) return;
      const source = useSource(picked);
      plan = {...plan, sourceTitle: source.sourceTitle, path: source.path};
      changed();
      refresh();
    };

    function clearNotice() {
      if (savedId) ui.clearSavedNotice(savedId);
      savedId = '';
    }

    function changed() {
      clearNotice();
      message = '';
      if (!detached && validStarFigure(plan)) {
        const stored = repair ? ui.replaceDraft(plan) : ui.save(plan);
        draftTemporary = !stored;
        if (stored) repair = false;
        if (stored && requestedSource) {
          const url = new URL(location.href);
          url.searchParams.delete('sourcePiece');
          url.searchParams.delete('sourceDraft');
          history.replaceState(history.state, '', url);
          requestedSource = '';
        }
      }
    }

    function updateCopyNote() {
      copyNote.hidden = !detached && !draftTemporary;
      copyNote.textContent = detached
        ? t('تعدّل نسخة مستقلة. احفظها في دفتر الأعمال أو نزّل ملفها قبل مغادرة الصفحة.',
          'You are editing a separate copy. Save it to your portfolio or download its file before leaving.')
        : draftTemporary
          ? t('تعذّر حفظ المسودة على الجهاز. تعديلاتك متاحة هنا ويمكنك تنزيلها.',
            'The draft could not be saved on this device. Your edits are still here and can be downloaded.')
          : '';
    }

    function refresh() {
      populateSources();
      const hasPath = plan.path.moves.length > 0;
      const showBindings = plan.showBindings ?? true;
      const tpl = templateById(plan.figure) || templates[0];
      const projection = hasPath ? projectPathToFigure(plan.path.moves, tpl.id) : null;

      emptyBox.hidden = hasPath || savedPaths.length > 0;
      figureEl.hidden = !hasPath;
      metrics.hidden = !hasPath;
      templateNote.hidden = !hasPath;
      stageTools.hidden = !hasPath;

      wrap.dataset.figureState = hasPath ? 'ready' : 'empty';
      wrap.dataset.figureSelected = tpl.id;
      wrap.dataset.figureSteps = String(plan.path.moves.length);
      wrap.dataset.figureLean = projection ? String(projection.effects.leanDeg) : '0';
      wrap.dataset.figureLift = projection ? String(projection.effects.liftPx) : '0';

      let painted = false;
      if (hasPath && projection) {
        painted = Boolean(artRenderer && artRenderer(canvas, plan.path.moves, tpl.id, {showBindings}));
        const {run, effects} = projection;
        const captionText = (painted ? '' : t('عرض نصي (تعذّر تحميل الرسم). ', 'Text view (art renderer unavailable). ')) +
          t(...tpl.name) + ' · ' +
          t('خطوات المسار ', 'Path steps ') + n(plan.path.moves.length) + ' · ' +
          t('الأضواء ', 'Lights ') + n(run.current.hits) + ' / ' + n(lights.length) + ' · ' +
          t('الميل ', 'Tilt ') + signed(effects.leanDeg) + '° · ' +
          t('الرفع ', 'Lift ') + signed(effects.liftPx) + t(' بكسل', ' px');
        caption.textContent = captionText;
        canvas.setAttribute('aria-label', captionText);

        metrics.textContent = t(
          'أثر اتجاهات المسار: المحور الغالب ' + axisLabel(effects.dominantAxis) +
          ' · الانعطافات ' + n(effects.turns) +
          ' · الخطوات القطرية ' + n(effects.diagonals) +
          ' · الميل ' + signed(effects.leanDeg) + '° · رفع الإيماءة ' + signed(effects.liftPx) + ' بكسل.',
          'Path heading impact: dominant drift ' + axisLabel(effects.dominantAxis) +
          ' · turns ' + n(effects.turns) +
          ' · diagonal steps ' + n(effects.diagonals) +
          ' · stance tilt ' + signed(effects.leanDeg) + '° · gesture lift ' + signed(effects.liftPx) + ' px.'
        );
        templateNote.textContent = t(...tpl.templateNote);
      }

      for (const item of templates) {
        const btn = cardButtons[item.id];
        btn.setAttribute('aria-pressed', String(item.id === tpl.id));
        btn.disabled = !hasPath;
        if (hasPath) {
          const p = projectPathToFigure(plan.path.moves, item.id);
          if (artRenderer) artRenderer(cardCanvases[item.id], plan.path.moves, item.id, {compact: true, showBindings});
          cardStats[item.id].textContent = t(
            'ميل ' + signed(p.effects.leanDeg) + '° · رفع ' + signed(p.effects.liftPx) + ' · ' + n(p.bindings.filter(b => b.lit).length) + '/4 نقاط مضاءة',
            'Tilt ' + signed(p.effects.leanDeg) + '° · Lift ' + signed(p.effects.liftPx) + ' · ' + n(p.bindings.filter(b => b.lit).length) + '/4 lit anchors'
          );
        } else {
          cardStats[item.id].textContent = t('بانتظار مسار محفوظ', 'Waiting for a saved path');
        }
      }

      toggleBindings.textContent = showBindings
        ? t('إخفاء خيوط الربط', 'Hide binding threads')
        : t('إظهار خيوط الربط', 'Show binding threads');
      toggleBindings.setAttribute('aria-pressed', String(showBindings));
      resetBtn.disabled = !hasPath;

      saveBtn.disabled = !hasPath;
      pngBtn.disabled = !hasPath || !painted;
      jsonBtn.disabled = !hasPath;
      updateCopyNote();

      const notices = {
        saved: t('حُفظت الشخصية في دفتر أعمالك. يمكنك فتحها مجددًا في أي وقت.', 'Figure saved to your portfolio. You can reopen it anytime.'),
        opened: t('فُتح الملف. يمكنك التبديل بين الهيئات الثلاث أو حفظ نسخة جديدة.', 'File opened. You can switch between the three figures or save a new copy.'),
        reset: t('أُعيد الاختيار إلى الهيئة الأولى مع بقاء مسار الكوكبة.', 'Selection reset to the first figure while keeping your constellation path.'),
        temporary: t('تعذّر تأكيد الحفظ على الجهاز. نزّل نسخة JSON أو PNG.', 'Saving could not be confirmed on this device. Download a JSON or PNG copy.'),
        'missing-source': t('تعذّر فتح الكوكبة المطلوبة. اختر مسارًا آخر من دفتر أعمالك أو افتح ملف كوكبة.', 'The requested constellation could not be opened. Choose another saved path or open a constellation file.'),
        invalid: t('تعذّرت قراءة الملف أو المسودة. يمكنك اختيار مسار محفوظ أو استيراد ملف آخر.', 'The file or draft could not be read. Choose a saved path or import another file.'),
        'no-image': t('تعذّر إنشاء الصورة. يمكنك تنزيل ملف JSON.', 'The picture could not be created. You can download the JSON file.')
      };
      const statusText = notices[message] || '';
      if (live.textContent !== statusText) live.textContent = statusText;
      live.hidden = !statusText;
    }

    updatePreview = focus => { drawPreview(focus); refresh(); };
    drawPreview();
    refresh();

    return () => {
      alive = false;
      updatePreview = null;
      filesOpen = files.open;
    };
  }
});
