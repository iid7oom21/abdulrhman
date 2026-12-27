// Shared by the home shelf and the archive. These five catalogues contain data only.
import { items as noir } from '../noir/catalog.js';
import { items as soundlab } from '../soundlab/catalog.js';
import { items as objects } from '../objects/catalog.js';
import { items as cutroom } from '../cutroom/catalog.js';
import { items as press } from '../press/catalog.js';

export const groups = [
  ['noir', 'نوار الصحراء', 'Desert noir'],
  ['soundlab', 'إذاعة ١٧', 'Radio 17'],
  ['objects', 'غرفة الأدلة', 'Evidence room'],
  ['cutroom', 'المونتاج', 'Cutting room'],
  ['press', 'النشر والشراكات', 'Publishing']
];
export const groupOf = id => Math.floor((id - 101) / 20);
export const roads = [...noir, ...soundlab, ...objects, ...cutroom, ...press];

// Display titles and alternative search terms. Arabic titles and descriptions
// come from the individual catalogues to stay in step with the activities.
const labels = {
  101: ['The Closed Desert Road', 'highway detour roadblock مفترق مسار تحويلة'],
  102: ['Taif After the Rain', 'wallpaper mountain Al Hada Al Shafa خلفيات الهدا الشفا'],
  103: ['Tyre Tracks in the Sand', 'tire tracks footprints cars سيارات كفرات عجلات'],
  104: ['Moon and Shadow', 'campsite photo moonlight توقيت قمر مخيم'],
  105: ['The Abandoned Rest Stop', 'gas station petrol pump receipt محطة بنزين وقود مهجورة'],
  106: ['Noir in a Thobe and Shemagh', 'portrait Saudi dress بورتريه زي سعودي'],
  107: ['The Fogged Window', 'mist glass steam ضباب بخار زجاج'],
  108: ['Regions of Shadow', 'map port detective خريطة مرفأ'],
  109: ['Shades of Black', 'colour color palette ألوان لوحة'],
  110: ['The Camp Lantern', 'tent wind camping كشتة رياح'],
  111: ['The Cat in the Alley', 'stray animal spot the cat قطة قطوة حارة'],
  112: ['What Doesn’t Belong?', 'odd one out anachronism غريب دخيل زمن'],
  113: ['Weather on Set', 'wind dust humidity طقس رياح هواء'],
  114: ['Night Vision', 'binoculars mountain flash منظار جبل وميض'],
  115: ['Seven Locked Doors', 'keys locks أبواب مغلقة مفاتيح'],
  116: ['The Last Light of Sunset', 'dusk time lapse غروب شمس'],
  117: ['The Vanishing Building', 'tower skyline witness برج أفق اختفاء'],
  118: ['The Abandoned Mailbox', 'letters envelopes post رسائل بريد أظرف'],
  119: ['A Reflection on the Asphalt', 'reflections wet road pavement شارع أسفلت'],
  120: ['The Visual Guide', 'lookbook pdf photography camera lenses دليل التصوير عدسات إضاءة'],

  121: ['Midnight Radio 17', 'radio tuner broadcast FM news مذياع موجات إذاعة أخبار راديو 17'],
  122: ['Deleted Voice Messages', 'voicemail recordings بريد صوتي تسجيلات'],
  123: ['Three Layers of Sound', 'ambient mixer rain clock مؤثرات مزج مكس'],
  124: ['Desert Noir Chant', 'sheila sheela shila song أغنية شيلة صحراوية'],
  125: ['Sound in Reverse', 'backwards audio reverse playback عكس الصوت'],
  126: ['The Ringtone Library', 'phone ringtones download نغمات جوال تحميل'],
  127: ['Count the Footsteps', 'stairs steps visitor درج سلم أقدام'],
  128: ['Rain Monologue', 'cafe voice whisper مونولوج مقهى همس'],
  129: ['Music Without a Climax', 'ambient loop focus study writing موسيقى هادئة تركيز مذاكرة'],
  130: ['Designing the Sound', 'sonic identity frequencies synth تصميم صوتي ترددات'],
  131: ['The Cassette Recorder', 'tape deck interview rewind شريط مسجل مقابلة'],
  132: ['A Ring in the Background', 'phone call rings مكالمة هاتف رنات'],
  133: ['The Missing Piano', 'melody echo deleted piano لحن صدى'],
  134: ['A Silent Anthem', 'closing theme breath door ختام صامت تنفس'],
  135: ['Mechanical Terminal Keys', 'keyboard typing clicks تيرمنال ترمينال لوحة المفاتيح طباعة'],
  136: ['Lyrics in Sync', 'song cards karaoke timing كلمات الأغاني كاريوكي'],
  137: ['Between the Headphones', 'stereo left right audio سماعات ستيريو يمين يسار'],
  138: ['The Sound of a Key', 'safe door lock قفل خزنة مفتاح'],
  139: ['The Platform Podcast', 'interview cinema engineer بودكاست مقابلة صوتية'],
  140: ['Remember My Mix', 'sound balance volume settings save حفظ مستوى الصوت إعدادات'],

  141: ['The Lost Phone', 'mobile battery notifications هاتف جوال مفقود بطارية إشعارات'],
  142: ['The Midnight Fax', 'daily print thermal paper فاكس طابعة يومي'],
  143: ['The Old Newspaper', 'classifieds evening paper جريدة إعلانات'],
  144: ['Station Surveillance', 'CCTV cameras security كاميرات مراقبة'],
  145: ['The Typewriter', 'stamp stationery typing آلة طباعة وثيقة ختم'],
  146: ['Two Screens, One Clue', 'QR phone scan symbols جهازين رمز جوال'],
  147: ['Night Train Ticket', 'railway passenger seat قطار رحلة سفر حجز'],
  148: ['Live Moon Phases', 'lunar light illumination طور القمر الحقيقي إضاءة'],
  149: ['The Suspicious Receipt', 'shop bill invoice فاتورة مشتريات'],
  150: ['The Torn Attendance Log', 'night shift register دوام مناوبة سجل'],
  151: ['Eye for Detail', 'visual memory recall ذاكرة بصرية حفظ'],
  152: ['Follow My Trail', 'share clues link friend تعاون مشاركة رابط صديق'],
  153: ['The Scene Rhythm Calculator', 'BPM tempo editing pace حاسبة النبض تقطيع'],
  154: ['Fifteen Minutes of Focus', '15 timer pomodoro writing مؤقت تركيز بومودورو'],
  155: ['The Sealed Archive', 'guard waiting lobby انتظار حارس'],
  156: ['Before and After Grading', 'color colour grading comparison تصحيح ألوان تلوين'],
  157: ['Mirror Writing', 'reverse reflection confession كتابة معكوسة اعتراف'],
  158: ['Calendar of Nights', 'dates daily hint تاريخ يومي روزنامة'],
  159: ['Notebook of Doubts', 'notes theories detective hypotheses ملاحظات فرضيات مفكرة'],
  160: ['The Fog Clock', 'screensaver local time window ساعة شاشة توقف'],

  161: ['The Opposite Seat', 'silent short film phone rain فيلم قصير صامت'],
  162: ['The One-Take Illusion', 'hidden cut continuous shot لقطة واحدة قطع مخفي'],
  163: ['Character Continuity Card', 'identity reference AI prompt اتساق الشخصية توليد برومبت'],
  164: ['The Single-Light Test', 'lighting comparison tools إضاءة مقارنة'],
  165: ['The Forgotten Tape', 'found footage handheld camera شريط كاميرا تسجيل'],
  166: ['From Glitch to Signal', 'horror distortion light رعب تشويش خلل'],
  167: ['From Sketch to Frame', 'storyboard drawing composition ستوري بورد رسم تخطيط'],
  168: ['One Second Is Enough', 'pause freeze frames flash إيقاف صور خاطفة'],
  169: ['Where Does the Eye Go?', 'camera movement pan zoom حركة الكاميرا تكوين'],
  170: ['At the Same Moment', 'split screen vertical simultaneous شاشة منقسمة تزامن'],
  171: ['Inside a Rain Courier Frame', 'game lighting analysis لعبة تحليل كادر'],
  172: ['Open Edit Suite', 'video editor timeline promo تحرير فيديو برومو ترتيب لقطات'],
  173: ['Cinematic Stream Overlay', 'OBS alert transparent frame بث مباشر إطار شفاف'],
  174: ['Three Attempts and a Fourth', 'iteration comparison log مقارنة سجل تجارب'],
  175: ['One Line, Two Readings', 'voice acting tone dialogue أداء صوتي تمثيل حوار'],
  176: ['One Frame, Three Screens', 'crop aspect ratio vertical phone مقاسات قص أبعاد'],
  177: ['The Scene We Cut', 'deleted scene alternate ending مشهد محذوف نهاية بديلة'],
  178: ['Silent Trailer Challenge', 'remix soundtrack download إعلان موسيقى تريلر'],
  179: ['After the Last Credit', 'post credits scene ending مشهد بعد التترات'],
  180: ['A Question for a Director', 'guest interview invitation ضيف سؤال دعوة'],

  181: ['Director’s Statement', 'festival Higgsfield PDF bilingual مهرجان ملف المخرج'],
  182: ['Press Kit', 'logo stills biography ZIP photos شعار صور سيرة مجلد الصحافة'],
  183: ['Media and Partnerships', 'media kit sponsors statistics analytics رعاية إحصائيات شركاء'],
  184: ['Noir Promptbook', 'digital prompts AI PDF قوالب برومبت برومبتات ذكاء اصطناعي'],
  185: ['Sounds After Midnight', 'sound effects SFX audio samples pack ZIP مؤثرات صوتية عينات'],
  186: ['Secret Case Cards', 'QR codes print PDF بطاقات رموز استجابة طباعة'],
  187: ['RAVEN Zine', 'magazine PDF between cuts مجلة بين لقطتين'],
  188: ['Three Minutes', 'spoken chapter audiobook narration رواية صوتية قراءة فصل أدبي'],
  189: ['The Screening Room', 'showcase mode portfolio producers عرض تقديمي منتجين أعمال'],
  190: ['A Case on the Table', 'print and play PDF board game tabletop لعبة ورقية بطاقات طباعة جماعية'],
  191: ['Build Diary', 'build in public development changelog تطوير توثيق الموقع'],
  192: ['Poster in the Spotlight', 'illustrated noir artist collaboration بوستر رسام تعاون رسم'],
  193: ['Closing Credits', 'credits wall thanks contributors حائط الشكر أسماء مساهمين'],
  194: ['Localization Notes', 'localisation translation Arabic English games ترجمة عربي إنجليزي لغتين'],
  195: ['Monthly Report', 'analytics performance completion stats إحصاء أداء نسبة إكمال'],
  196: ['Studio Toolbox', 'tools workflow production صناعة أدوات إنتاج'],
  197: ['Local Screening Night', 'watch party event QR PDF cinema جلسة مشاهدة دعوة مقهى'],
  198: ['Time Capsule', 'archive first version history website تاريخ الموقع أول نسخة'],
  199: ['Mini Terminal', 'open source GitHub code MIT template قالب مفتوح المصدر برمجة ترمينال'],
  200: ['Season Roadmap', 'next season plans kanban progress خارطة خريطة الموسم القادم مستجدات']
};

export function roadTitle(id, en) {
  return en ? labels[id]?.[0] : roads[id - 101]?.title;
}

const radioArt = 'city-radio replay-caller fabric-wind harbour-watch reel-board sound-museum floor-13 tide-harbor dome-sky echo-chart reel-run lost-items curtain-closed echo-last-seat scene-props reading-actor station-porter puzzle-owner director-figure dome-disc'.split(' ');
const pressArt = 'director-sentence harbour-cinema auction-lots director-square sound-museum floor-13 curtain-party reading-actor director-cinema torn-confession reel-board instant-camera curtain-closed lost-and-found echo-chart scene-props echo-last-seat museum-base station-shadow seven-windows'.split(' ');
const caseArt = {178:1,185:20,186:3,188:2,189:19,191:15,193:25,195:9,196:16,197:10};

// Relative to dispatch/. The artwork used inside an activity can differ from its cover.
export function roadCover(id) {
  if ((id >= 141 && id <= 160) || [110,115,175,176].includes(id)) return './wave/covers/' + id + '.webp';
  if (caseArt[id]) return './covers/' + String(caseArt[id]).padStart(2,'0') + '.webp';
  return roadImage(id);
}
export function roadImage(id) {
  const art = id >= 181 ? pressArt : radioArt;
  return roads[id - 101]?.image || '../late-night/assets/photo/' + art[(id - 101) % 20] + '.webp';
}

function normalize(value) {
  return value.toLowerCase().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ً-ْـ’']/g,'')
    .replace(/[^\p{L}\d]+/gu,' ').trim();
}
const search = roads.map(({id,title,desc}) => normalize([
  id, title, desc, ...labels[id], ...groups[groupOf(id)].slice(1), 'ليالي الطريق Road nights'
].join(' ')));

export function roadFilter(query) {
  const term = normalize(query);
  if (/^\d+$/.test(term)) return id => +term === id;
  const words = term.split(' ');
  return id => words.every(word => search[id - 101].includes(word));
}
