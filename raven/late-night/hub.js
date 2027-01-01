import { cover } from '../assets/home/covers.js?v=moon-1';
import {mount, element, link} from './night-shell.js?v=polish-1';
import {activities, sections, extras, featured} from './catalog.js?v=polish-1';

// Returning players can still find the renamed games by their former titles.
const formerTitles = new Map([
  ['third-witness', 'الشاهد الثالث The Third Witness'],
  ['echo-room', 'غرفة الصدى The Echo Room'],
  ['shadow-map', 'خريطة الظلال Map of Shadows'],
  ['memory-lock', 'القفل ذو الذاكرة The Lock with a Memory'],
  ['lost-montage', 'المونتاج المفقود The Lost Montage'],
]);
const tonight = featured();
let searchText = '';
function searchKey(value) {
  return value.normalize('NFKD').replace(/[\p{M}ـ]/gu,'').toLowerCase().trim();
}

function still(id, loading) {
  const image = element('img');
  image.alt = '';
  image.width = 520;
  image.height = 293;
  image.loading = loading;
  image.decoding = 'async';
  image.addEventListener('error', () => { image.hidden = true; }, {once: true});
  image.src = './thumbs/' + id + '.webp?v=' + (formerTitles.has(id) ? 'polish-1' : 'cinema');
  return image;
}

mount({
  id: 'hub',
  title: ['آخر الليل', 'Late Night'],
  intro: ['مدينة ساحلية وسينما قديمة. اختر كيف تقضي ليلتك.', 'A coastal town and an old cinema. Choose how to spend the night.'],
  render({root, t, url, lang}) {
    const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en');
    const duration = value => number.format(value) + ' ' + t('د', 'min');
    const [id, ar, en, minutes, , actionAr, actionEn] = tonight;
    const feature = element('section', null, 'night-feature');
    const lead = element('div');
    const meta = element('p', t('اختيار الليلة', 'Tonight’s pick') + ' · ' + duration(minutes), 'night-feature-meta');
    const title = element('h2', t(ar, en));
    const actions = element('div', null, 'night-feature-actions');
    actions.append(
      link(t(actionAr, actionEn), url(id + '.html'), 'night-cta'),
      link(t('كل التجارب', 'All experiences'), '#catalog', 'night-more')
    );
    lead.append(meta, title, actions);
    feature.append(still(id, 'eager'), lead);
    root.append(feature);

    const directory = element('section', null, 'night-directory');
    directory.id = 'catalog';
    const catalogueHead = element('div', null, 'night-directory-head');
    const catalogueTitle = element('h2', t('كل التجارب', 'All experiences'));
    const searchLabel = element('label', null, 'night-search');
    const searchTitle = element('span',t('ابحث في التجارب','Find an experience'));
    const search = element('input');
    search.type='search';search.id='night-search';search.value=searchText;
    search.placeholder=t('عنوان أو فعل…','Title or action…');
    searchLabel.append(searchTitle,search);
    catalogueHead.append(catalogueTitle,searchLabel);
    const nav = element('nav', null, 'night-filters');
    nav.setAttribute('aria-label', t('أقسام التجارب', 'Experience categories'));
    sections.forEach((name, i) => nav.append(link(t(...name), '#room-' + i)));
    const summary=element('p',null,'night-match-count');
    summary.setAttribute('role','status');
    directory.append(catalogueHead,nav,summary);
    const searchable = [];
    const groups = [];

    const ink = link('', url('ink-studio.html'), 'night-ink-entry');
    ink.dataset.inkProgram = '';
    const print = element('img');
    print.alt = '';
    print.width = 520;
    print.height = 293;
    print.loading = 'lazy';
    const inkCopy = element('div');
    inkCopy.append(
      element('h2', t('ليالي الحبر', 'Ink Nights')),
      element('span', t('ادخل المرفأ المرسوم', 'Enter the ink-drawn harbour'))
    );
    ink.append(cover(print, 'ink-480.webp', 'ink-480.webp'), inkCopy);
    root.append(ink,directory);

    sections.forEach((name, i) => {
      const section = element('section', null, 'night-room');
      section.id = 'room-' + i;
      const grid = element('div', null, 'night-grid');
      for (const [id, ar, en, minutes, , aa, ae] of activities.filter(item => item[4] === i)) {
        const card = link('', url(id + '.html'), 'night-card');
        const caption = element('div');
        caption.append(element('h3', t(ar, en)), element('small', t(aa, ae) + ' · ' + duration(minutes)));
        card.append(still(id, 'lazy'), caption);
        searchable.push({card,group:i,key:searchKey([ar,en,aa,ae,formerTitles.get(id),...name].join(' '))});
        grid.append(card);
      }
      section.append(element('h2', t(...name)), grid);
      groups.push(section);
      directory.append(section);
    });

    function filter() {
      searchText=search.value;
      const words=searchKey(searchText).split(/\s+/).filter(Boolean);
      const count=groups.map(()=>0);
      for (const {card,key,group} of searchable) {
        card.hidden=!words.every(word=>key.includes(word));
        if(!card.hidden) count[group]++;
      }
      groups.forEach((section,i)=>{
        section.hidden=!count[i];nav.children[i].hidden=!count[i];
      });
      nav.hidden=!count.some(Boolean);
      const found=count.reduce((a,b)=>a+b,0);
      summary.textContent = !words.length ? '' : found
        ? t('عدد النتائج: ','Matches: ')+number.format(found)
        : t('ما لقينا تجربة بهالكلمات. جرّب اسمًا أو فعلًا آخر.','No matches. Try another title or action.');
    }
    search.addEventListener('input',filter);
    filter();
    const more = element('section', null, 'night-room');
    more.append(element('h2', t('أكمل أمسيتك', 'Continue your evening')));
    const links = element('nav', null, 'night-links');
    for (const [id, ar, en] of extras) links.append(link(t(ar, en), url(id + '.html')));
    links.append(link(t('بعد العرض', 'After the Show'), url('../after-show/')));
    more.append(links);
    root.append(more);
    if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  }
});
