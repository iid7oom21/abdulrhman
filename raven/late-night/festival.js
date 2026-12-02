import {activities} from './catalog.js';

export const festivalChoices=[
  {group:'old',id:'titles',name:['الاسم يعبر الشاشة','A title crosses the screen'],min:5,mood:'quiet'},
  {group:'old',id:'forced-scale',name:['فنجان بحجم عمارة','A building-sized cup'],min:3,mood:'play'},
  {group:'old',id:'duo',name:['المخرج والمونتير','Director and editor'],min:5,mood:'play',two:true},
  ...['dome-sky','echo-two','seven-windows','station-shadow','darkroom-minute'].map(slug=>{
    const a=activities.find(r=>r[0]===slug);
    return {group:'new',id:slug,name:a.slice(1,3),min:a[3],mood:['dome-sky','darkroom-minute','seven-windows'].includes(slug)?'quiet':'play',two:slug==='echo-two'};
  })
];

export const secondActivityPath = item => item.id+'.html?from=festival-chair';

export function showWorkshopLinks(nav, workshop, nextId, lang, t) {
  const second=festivalChoices.find(item=>item.group==='new' && item.id===nextId);
  if(!second || !festivalChoices.some(item=>item.group==='old' && item.id===workshop))return;

  function destination(label,path) {
    const anchor=document.createElement('a'),url=new URL(path,import.meta.url);
    url.searchParams.set('lang',lang);
    anchor.href=url.href;anchor.target='_top';anchor.textContent=label;
    return anchor;
  }
  nav.setAttribute('aria-label',t('برنامجك','Your programme'));
  nav.replaceChildren(
    destination(t('الفقرة الثانية · ','Second activity · ')+t(...second.name),secondActivityPath(second)),
    destination(t('العودة إلى برنامجي','Return to my programme'),'festival-chair.html#programme')
  );
}
