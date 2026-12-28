// A tape is an ordered selection of public library ids. Never serialize user notes,
// search text, view state or saved progress. Links only name catalogued destinations.
const storageKey = 'raven.tape.v1';
const presets = [
  ['بعد آخر وردية', 'After the last shift', 'patrol,bell,road-121,song-1', './assets/home/last-shift-sm.webp'],
  ['ليل الهدا', 'Al Hada at night', 'road-101,road-105,song-7,road-107,road-114', './dispatch/noir/stills/1.webp'],
  ['اسمع الدليل', 'Follow the sound', 'road-121,file-2,road-127,file-23,road-138', './dispatch/wave/covers/175.webp'],
  ['كرسي المخرج', 'Director’s chair', 'road-161,file-1,road-162,road-178,road-179', './dispatch/cutroom/media/161.webp']
];
const $ = id => document.getElementById(id);
const byId = item => String(item.id);

export function installMix({inventory, shelf, filter, query, redraw, text}) {
  const known = new Set(inventory.map(byId));
  const clean = values => Array.isArray(values)
    ? [...new Set(values.filter(id => typeof id === 'string' && known.has(id)))] : [];
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(storageKey))); }
    catch { return []; }
  }
  const show = $('list-show'), edit = $('list-edit'), share = $('list-share'), adopt = $('list-import');
  const status = $('list-feedback'), presetsButton = $('list-presets'), panel = $('tapes-panel');
  let saved = load(), shared = [], personal = false, editing = false;
  let persisted = true, lastHash = '', noticeId = 0;
  const notice = message => {
    noticeId++;
    status.replaceChildren();
    status.textContent = message;
  };
  const selected = () => shared.length ? shared : personal ? saved : [];
  function save(ids) {
    saved = ids;
    try { localStorage.setItem(storageKey, JSON.stringify(ids)); persisted = true; }
    catch { persisted = false; }
  }
  const preview = hash => hash.startsWith('#mix=') ? clean(hash.slice(5, 16000).split(',')) : [];
  const linkFor = ids => new URL('./#mix=' + ids.join(','), location.href).href;
  function resetSearch() {
    filter.value = 'all';
    query.value = '';
    panel.hidden = true;
  }
  function leaveShare() {
    shared = [];
    if (location.hash.startsWith('#mix=')) history.replaceState(history.state,'','#home-arcade');
    lastHash = '';
    notice('');
  }
  function jump() {
    requestAnimationFrame(() => $('list-desk').scrollIntoView({block:'start',behavior:'instant'}));
  }
  function readHash(scroll = false) {
    const hash = location.hash;
    if (!hash.startsWith('#mix=')) {
      if (lastHash && !/^#(?:game|entry|open)-/.test(hash)) {
        lastHash = '';
        shared = [];
        notice('');
        redraw();
      }
      return;
    }
    if (hash === lastHash) return;
    lastHash = hash;
    shared = preview(hash);
    personal = editing = false;
    resetSearch();
    notice(shared.length ? '' : text('هذا الرابط ما فيه اختيارات متاحة.', 'This tape has no available items.'));
    redraw();
    if (scroll) jump();
  }
  function render() {
    const received = shared.length > 0;
    const ids = received ? shared : saved;
    const preset = received && presets.find(row => row[2] === ids.join(','));
    show.setAttribute('aria-pressed', String(personal));
    show.querySelector('span').textContent = text('شريطي','My tape');
    show.querySelector('bdi').textContent = saved.length;
    edit.setAttribute('aria-pressed', String(editing));
    edit.querySelector('span').textContent = editing ? text('تم','Done') : personal && saved.length ? text('تعديل','Edit') : text('أضف للشريط','Add picks');
    share.hidden = !ids.length;
    share.title = share.ariaLabel = text('انسخ رابط الشريط','Copy tape link');
    adopt.hidden = !received;
    adopt.textContent = text('أضف إلى شريطي','Add to my tape');
    presetsButton.title = presetsButton.ariaLabel = text('أشرطة رايفن الجاهزة','RAVEN mixes');
    presetsButton.querySelector('span').textContent = text('أشرطة جاهزة','Mixes');
    presetsButton.setAttribute('aria-expanded', String(!panel.hidden));
    for (const [index, link] of [...panel.children].entries()) {
      const [ar,en] = presets[index];
      link.querySelector('span').textContent = text(ar,en);
    }
    const banner = $('tape-banner');
    banner.hidden = !received && !personal;
    const title = preset ? text(preset[0],preset[1]) : received ? text('شريط من صديق','A tape from a friend') : text('شريطي','My tape');
    $('tape-title').textContent = title;
    $('tape-desc').textContent = received
      ? text('استكشف الشريط أو احفظ اختياراته على جهازك.', 'Explore the tape or save the picks on this device.')
      : saved.length ? text('اختياراتك بترتيب إضافتها. انسخ الرابط لتهديها لصديق.', 'Your picks in order. Copy the link to send them to a friend.')
      : text('أضف لعبة أو أغنية أو قضية من المكتبة.', 'Add a game, track or case from the library.');
    $('list-leave').textContent = text('كل المكتبة','Browse all');
    $('tape-size').textContent = String(ids.length).padStart(2,'0');
    $('tape-tip').hidden = !editing;
    $('tape-tip').textContent = text('اضغط على الأغلفة بالترتيب. اضغط مرة ثانية لإزالة اختيارك.', 'Tap covers in order. Tap again to remove a pick.');
    $('tape-local').hidden = persisted;
    $('tape-local').textContent = text('الحفظ معطّل. يبقى الشريط حتى تغادر الصفحة.', 'Storage unavailable. Your tape lasts until you leave the page.');
  }
  for (const [ar,en,keys,src] of presets) {
    const a = document.createElement('a'), art = new Image(160,100);
    a.href = '#mix=' + keys;
    art.loading = 'lazy';
    art.alt = '';
    art.src = src;
    a.append(art,document.createElement('span'));
    panel.append(a);
  }
  presetsButton.onclick = () => {
    panel.hidden = !panel.hidden;
    presetsButton.setAttribute('aria-expanded', String(!panel.hidden));
    notice('');
  };
  show.onclick = () => {
    leaveShare();
    personal = !personal;
    editing = false;
    resetSearch();
    redraw();
  };
  $('list-leave').onclick = () => {
    leaveShare();
    editing = personal = false;
    resetSearch();
    redraw();
    show.focus({preventScroll:true});
  };
  edit.onclick = () => {
    if (shared.length || (personal && !saved.length)) {
      personal = false;
      resetSearch();
    }
    leaveShare();
    editing = !editing;
    redraw(false);
  };
  adopt.onclick = () => {
    save(clean([...saved,...shared]));
    leaveShare();
    personal = true;
    resetSearch();
    redraw();
    show.focus({preventScroll:true});
    notice(text('أضفنا الاختيارات الجديدة من دون تكرار.','New picks added without duplicates.'));
  };
  share.onclick = async () => {
    const ids = shared.length ? shared : saved;
    if (!ids.length) return;
    const url = linkFor(ids), token = ++noticeId;
    try {
      await navigator.clipboard.writeText(url);
      if (token === noticeId) notice(text('نُسخ رابط الشريط.','Tape link copied.'));
    } catch {
      if (token !== noticeId) return;
      const input = document.createElement('input');
      input.value = url;
      input.readOnly = true;
      input.dir = 'ltr';
      input.ariaLabel = text('رابط الشريط','Tape link');
      status.replaceChildren(input);
      input.select();
    }
  };
  function pick(event) {
    if (!editing) return;
    const card = event.target.closest?.('#home-shelf > a[data-pick]');
    if (!card) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const id = card.dataset.pick, index = Array.prototype.indexOf.call(shelf.children,card);
    const adding = !saved.includes(id);
    save(adding ? [...saved,id] : saved.filter(value => value !== id));
    notice(text(adding?'أُضيف إلى الشريط':'حُذف من الشريط',adding?'Added to tape':'Removed from tape') + ' · ' + card.querySelector('strong').textContent);
    if (!personal) {
      mark(card,id);
      render();
    } else {
      if (!saved.length) personal = false;
      redraw(false);
      (shelf.children[index] || shelf.lastElementChild || edit).focus({preventScroll:true});
    }
  }
  // Handle selection before the shell routes a click, including music and games.
  window.addEventListener('click',pick,true);
  shelf.addEventListener('keydown', event => {
    if (editing && [' ','Enter'].includes(event.key)) pick(event);
  });
  window.addEventListener('storage',event=>{
    if (event.key === storageKey || event.key === null) {
      saved = load();
      redraw(false);
    }
  });
  function mark(node,id) {
    node.dataset.pick = id;
    if (selected().length) node.dataset.track = String(selected().indexOf(id) + 1).padStart(2, '0');
    else delete node.dataset.track;
    node.classList.toggle('onTape',saved.includes(id));
    if (editing) {
      node.setAttribute('role','button');
      node.setAttribute('aria-pressed',String(saved.includes(id)));
    } else {
      node.removeAttribute('role');
      node.removeAttribute('aria-pressed');
    }
  }
  window.addEventListener('hashchange', () => readHash(true));
  return {
    mark, render,
    get editing(){return editing},
    get empty(){return personal && !saved.length},
    get keepHash(){return !!shared.length},
    readHash,
    narrow(matches) {
      if (!personal && !shared.length) return matches;
      const map = new Map(matches.map(item => [byId(item),item]));
      return selected().map(id => map.get(id)).filter(Boolean);
    },
    snapshot(){return {personal, editing}},
    restore(state) {
      personal = !!state?.personal;
      editing = !!state?.editing;
      lastHash = location.hash.startsWith('#mix=') ? location.hash : '';
      shared = preview(lastHash);
      if (shared.length) personal = editing = false;
      notice('');
    }
  };
}
