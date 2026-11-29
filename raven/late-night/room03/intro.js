// The visitor can practise changing view before either game clock starts.
import {action,element} from '../night-shell.js';

const shots=[
  {image:'exit-open',line:['من الممر تسمع المطر خلف زجاج السينما. باب غرفة العرض مفتوح.','From the corridor, rain taps the cinema windows. The projection booth is open.']},
  {image:'exit',line:['دخلت غرفة العرض. أُغلق باب التجربة، وتستطيع الرجوع إلى الموقع في أي وقت.','You enter the booth. The game door closes behind you. You can return to the site at any time.']},
  {image:'archive',line:['يضيء مصباح المنضدة أربع قصاصات. من خلف الشباك تلوح رافعات المرفأ.','The desk lamp picks out four ticket stubs. Harbour cranes stand beyond the window.']}
];
export function mountIntro(host,{t}) {
  const section=element('section',null,'r03-opening');
  const frame=element('figure');
  const picture=element('img');picture.width=1120;picture.height=630;picture.alt='';
  const caption=element('figcaption');caption.setAttribute('aria-live','polite');
  const controls=element('div',null,'r03-opening-controls');
  let index=0;
  const next=action('',()=>show((index+1)%shots.length));
  const skip=action(t('تخطَّ المقدمة','Skip introduction'),()=>{
    frame.hidden=true;controls.hidden=true;
    host.querySelector('[data-r03="training"]')?.focus();
  });
  function show(n) {
    index=n;const shot=shots[index];
    picture.hidden=false;picture.src=new URL('./art/'+shot.image+'.webp',import.meta.url).href;
    caption.textContent=t(...shot.line);
    next.textContent=index===0?t('ادخل الغرفة','Step inside'):index===1?t('انظر إلى المنضدة','Look towards the desk'):t('عُد إلى المدخل','Look back at the entrance');
  }
  picture.onerror=()=>{picture.hidden=true;};
  frame.append(picture,caption);controls.append(next,skip);section.append(frame,controls);host.append(section);
  show(0);
}
