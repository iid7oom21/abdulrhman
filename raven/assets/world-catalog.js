import {activities as night, extras} from '../late-night/catalog.js';
import {items as ink} from '../late-night/ink/catalog.js';
import {catalog} from '../after-show/workshops.js';
import {cinemaArt, labArt} from './world-art.js';

// These two directories publish their titles in HTML, without a JS catalog.
// after-show-25/index.html uses shorter, standalone versions of some workshop themes.
const cinema = [
  ['01-last-send', 'آخر إرسال', 'Last Transmission'],
  ['02-shift', 'وردية غرفة العرض', 'Projection Shift'],
  ['03-light', 'طاولة الضوء', 'Light Table'],
  ['04-foley', 'خارج الكادر', 'Offscreen Sound'],
  ['05-archive', 'نقطة تفتيش الأرشيف', 'Archive Checkpoint'],
  ['06-continuity', 'عين الاستمرارية', 'Continuity Eye'],
  ['07-budget', 'ميزانية اللقطة', 'Shot Budget'],
  ['08-duo', 'المخرج والمونتير', 'Director and Editor'],
  ['09-daily', 'تحدي اليوم', 'Daily Challenge'],
  ['10-night', 'ليلة العرض', 'Screening Night'],
  ['11-brief', 'مولد تكليفات المخرج', 'Director’s Brief'],
  ['12-tweak', 'جرب تعديلا', 'Try One Change'],
  ['13-board', 'لوحة اللقطات', 'Storyboard'],
  ['14-subs', 'سباق الترجمة', 'Subtitle Check'],
  ['15-sound', 'ضبط الصوت', 'Sound Mix'],
  ['16-fast-cut', 'ترتيب سريع', 'Quick Cut'],
  ['17-memory', 'ذاكرة الكادر', 'Frame Memory'],
  ['18-rhythm', 'إيقاع المونتاج', 'Editing Rhythm'],
  ['19-shadow', 'تخمين الظل', 'Guess the Shadow'],
  ['20-fx-time', 'توقيت المؤثر', 'Effect Timing'],
  ['21-sort', 'فرز النسخ', 'Sort the Versions'],
  ['22-rehearsal', 'تحدي البروفة', 'Rehearsal Check'],
  ['23-map', 'خريطة العرض', 'Screening Map'],
  ['24-curtain', 'ستارة النهاية', 'Final Curtain'],
  ['25-picker', 'اختر لي تجربة', 'Choose for Me'],
];

// lab/index.html lists the Arabic titles. English labels are for the gallery.
const lab = [
  ['warp', 'قفزة ضوئية', 'Light Jump'],
  ['particles', 'حقل الجسيمات', 'Particle Field'],
  ['game-of-life', 'لعبة الحياة', 'Game of Life'],
  ['physics', 'ملعب الفيزياء', 'Physics Playground'],
  ['probability', 'محاكي الاحتمالات', 'Probability Simulator'],
  ['chords', 'مشغل تقدم الأوتار', 'Chord Progression Player'],
  ['palette', 'مولّد لوحات الألوان', 'Colour Palette Generator'],
  ['kanban', 'لوحة المهام', 'Kanban Board'],
  ['portfolio', 'معرض الأعمال', 'Portfolio Gallery'],
];

const photo = name => './late-night/assets/photo/'+name+'.webp';
// Include tools and scenes. The remaining extras are link menus for existing destinations.
const extraStills = {
  'three-evening': photo('harbour-cinema'),
  'my-notebook': './assets/atmosphere-v1/paper-detail.webp',
  'festival-chair': photo('director-cinema'),
  'idea-to-studio': photo('director-square'),
  'weekend': './late-night/assets/folio-letter-window.webp',
  'screening-room': photo('curtain-closed')
};

// Three workshops reuse the same still as another activity in the lobby.
const alternateStills = {
  duo:'./assets/atmosphere-v1/over-shoulder.webp',
  brief:'./late-night/assets/folio-letter-desk.webp',
  custom:photo('museum-base')
};
const late = id => './late-night/'+id+'.html';

function entry(group, slug, ar, en, path, image, minutes) {
  return {id:group+'-'+slug, group, ar, en, path, image, minutes};
}

export const activities = [
  ...night.map(([slug, ar, en, minutes]) =>
    entry('night', slug, ar, en, late(slug), './late-night/thumbs/'+slug+'.webp?v=cinema',minutes)),
  ...ink.map(({page, title, cover, challengeMinutes}) =>
    entry('ink', page.replace(/^ink-/, ''), title[0], title[1], late(page), './late-night/ink/art/'+cover+'.webp',challengeMinutes)),
  // The screening card appears after a visitor completes an activity.
  ...Object.entries(catalog).filter(([slug]) => slug !== 'card').map(([slug, data]) =>
    entry('workshops', slug, data[0], data[1], './after-show/?activity='+slug,
      alternateStills[slug] ?? './after-show/assets/'+data[7]+'.webp',data[6])),
  ...cinema.map(([slug, ar, en]) =>
    entry('cinema', slug, ar, en, './after-show-25/'+slug+'.html', cinemaArt(slug))),
  ...lab.map(([slug, ar, en]) =>
    entry('lab', slug, ar, en, './lab/'+slug+'/', labArt(slug))),
  ...extras.filter(([slug]) => extraStills[slug]).map(([slug, ar, en]) =>
    entry('extras', slug, ar, en, late(slug), extraStills[slug]))
];
