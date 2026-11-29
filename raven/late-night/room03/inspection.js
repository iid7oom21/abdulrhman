// Close-up photographs and handheld objects for the projection booth.
import {slideView} from './rules.js';

const photographs = {
  tickets:['أربع قصاصات ورقية فوق خشب المكتب.','Four paper stubs rest on the writing desk.'],
  cabinet:['مقابض قصيرة تحت جيوب الفهرسة في خزانة المينا الخضراء.','Short pulls sit below the index slips on the enamel cabinet.'],
  drawer:['مقبض نحاسي يمتد فوق واجهة درج المكتب الخشبي.','A brass handle spans the wooden face of the desk drawer.'],
  wall:['صفوف من علامات التسجيل على ورقة مؤطَّرة في الجدار.','Rows of registration marks cover a framed chart on the wall.'],
  projector:['بكرتان معدنيتان فوق جسم جهاز العرض وعدسته الجانبية.','A pair of metal reels sits above the projector housing and its side lens.'],
  panel:['خمس عدسات مؤشر فوق أربعة مفاتيح على لوحة مطلية بالمينا.','Five indicator lenses sit above four switches on an enamel panel.'],
  box:['صفوف من القطع المنزلقة على واجهة صندوق نحاسي.','Rows of sliding pieces cover the face of a brass chest.'],
  door:['رقم الغرفة فوق ذراع نحاسية في باب معدني داكن.','The room number sits above a brass lever on a dark metal door.'],
};
const portable = {
  'drawer-key':['مفتاح نحاسي صغير، رأسه مستدير وله سنّ واحدة.','A small brass key with a round bow and a single tooth.'],
  'exit-key':['مفتاح طويل برأس مربّع وسنّين.','A long two-tooth key with a square bow.'],
  'projector-part':['حلقة تثبيت معدنية مجوّفة لها لسان جانبي.','A hollow metal mounting collar with a side tab.'],
  manual:['كتيّب ورقي بطية ظاهرة على حافة غلافه.','A paper manual with a stitched fold at the edge of its cover.'],
  transparency:['شفافة مثقوبة بأربع نوافذ مرقّمة، لها زاوية مشطوفة.','A transparency with four numbered openings and a clipped corner.'],
};
function element(tag, name, text) {
  const el=document.createElement(tag);
  if(name)el.className=name;
  if(text)el.textContent=text;
  return el;
}
function quarter(value) { return Number.isInteger(value)?((value%4)+4)%4:0; }

// The same four windows drive the close inspection and the puzzle board.
// During handheld inspection they reveal the mat beneath, never board digits.
function film(rotation) {
  const grid=element('span','r03i-film');
  grid.setAttribute('aria-hidden','true');
  grid.dataset.quarter=String(rotation);
  for(const cell of slideView({x:0,y:0,rotation}).cells) {
    if(cell.x>=3 || cell.y>=3)continue;
    const perforation=element('span',cell.window?'r03i-hole':'r03i-stock',String(cell.window||''));
    grid.append(perforation);
  }
  return grid;
}
export function itemThumbnail(item) {
  const thumb=element('span','r03i-thumb');
  thumb.setAttribute('aria-hidden','true');
  if(!Object.hasOwn(portable,item))return thumb;
  thumb.dataset.item=item;
  if(item==='transparency')thumb.append(film(0));
  else thumb.append(element('span','r03i-silhouette'));
  return thumb;
}
function photograph(id,description,close,rotation) {
  const frame=element('div','r03i-frame');
  frame.dataset.close=String(close);frame.dataset.subject=id;
  const crop=element('div','r03i-crop');
  crop.dataset.quarter=String(id==='tickets'?rotation:0);
  const img=element('img','r03i-contact');
  img.width=1600;img.height=540;img.alt='';
  const fallback=element('p','r03i-description',description);
  fallback.hidden=true;
  img.addEventListener('error',()=>{crop.hidden=true;fallback.hidden=false;frame.dataset.failed='true';},{once:true});
  img.src=new URL('./art/details.webp',import.meta.url).href;
  frame.setAttribute('role','img');frame.setAttribute('aria-label',description);
  crop.append(img);frame.append(crop,fallback);
  return frame;
}
function glassDetail(lang,rotation,close) {
  const arabic=lang==='ar';
  const wrap=element('div','r03i-detail');
  const mat=element('div','r03i-mat');mat.dataset.close=String(close);
  const filmSheet=film(rotation);mat.append(filmSheet);
  const caption=element('p','r03i-caption');
  const flip=element('button','r03i-flip');
  flip.type='button';flip.dataset.roomInspect='flip';
  const edges=arabic?['أعلى اليسار','أعلى اليمين','أسفل اليمين','أسفل اليسار']:
    ['upper left','upper right','lower right','lower left'];
  function face(reverse) {
    mat.dataset.reverse=String(reverse);
    const index=reverse?[1,0,3,2][rotation]:rotation;
    caption.textContent=arabic?
      (reverse?'ظهر الشفافة؛ الأرقام معكوسة.':'وجه الشفافة؛ الأرقام تقرأ بالترتيب المطبوع.')+' الزاوية المشطوفة '+edges[index]+'.':
      (reverse?'Reverse; numbers are mirrored.':'Front; numbers read in print order.')+' Clipped corner: '+edges[index]+'.';
    flip.textContent=arabic?(reverse?'اعرض الوجه':'اعرض الظهر'):(reverse?'Show front':'Show reverse');
    flip.setAttribute('aria-pressed',String(reverse));
  }
  face(false);flip.addEventListener('click',()=>face(mat.dataset.reverse!=='true'));
  wrap.append(mat,caption,flip);
  return wrap;
}
export function inspectionPlate({id,lang='ar',zoom=false,turn=0,slidePlaced=false,pose=null}) {
  const figure=element('figure','r03i-inspection');
  const language=lang==='ar'?'ar':'en';
  const close=zoom===true || zoom===2,rotation=quarter(turn);
  if(Object.hasOwn(photographs,id)) {
    figure.append(photograph(id,photographs[id][language==='ar'?0:1],close,rotation));
    if(id==='wall'&&slidePlaced&&pose)figure.append(glassDetail(language,quarter(pose.rotation),close));
  } else if(id==='transparency') {
    figure.append(glassDetail(language,rotation,close));
  } else if(Object.hasOwn(portable,id)) {
    const mat=element('div','r03i-mat');mat.dataset.close=String(close);
    const item=itemThumbnail(id);
    item.dataset.quarter=String(rotation);mat.append(item);
    const caption=element('figcaption','r03i-caption',portable[id][language==='ar'?0:1]);
    figure.append(mat,caption);
  }
  return figure;
}
