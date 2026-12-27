import {applyMoon} from './wave/shared.js';
import {shareButton} from './share.js';
import {solved,resume,shortcut,quietMode} from './state.js';
const get=id=>document.getElementById(id);
const door=document.querySelector('.deskDoor');
shareButton(get('desk-share'),'arcade',()=>get('home-arcade-title').textContent,get('desk-share-status'));
function refresh(){
  const en=document.documentElement.lang==='en';
  get('desk-share').title=get('desk-share').ariaLabel=en?'Share the library':'مشاركة المكتبة';
  get('wave-door').firstElementChild.textContent=en?'Road nights':'ليالي الطريق';
  get('wave-menu').textContent=en?'Road nights · 101–200':'ليالي الطريق · 101–200';
  get('vault-door').firstElementChild.textContent=en?'Shadow files':'ملفات الظل';
  get('vault-menu').textContent=en?'Shadow files · 201–250':'ملفات الظل · 201–250';
  const label=en?'Midnight archive':'أرشيف منتصف الليل';
  const n=solved().size;
  get('desk-menu').textContent=door.querySelector('strong').textContent=label;
  door.querySelector('small').textContent=en?'Cases, shorts and community':'التحقيق والمقاطع والمجتمع';
  const progress=door.querySelector('progress');
  progress.value=n;
  progress.ariaLabel=en?'Cases solved':'ملفات التحقيق المحلولة';
  get('desk-files').querySelector('span').textContent=(en?'Files · ':'الملفات · ')+'\u2066'+n+' / 23\u2069';
  const link=get('desk-resume'),next=resume();
  link.hidden=!next;
  link.textContent=en?'Resume':'تابع من حيث توقفت';
  if(next)link.href=next;
  for(const a of [...door.querySelectorAll('a'),get('desk-menu'),get('wave-menu'),get('vault-menu')]){
    const url=new URL(a.href);url.searchParams.set('lang',en?'en':'ar');
    a.href=url;
  }
}
applyMoon();
addEventListener('storage',applyMoon);
import('./soundlab/keys.js').then(({installKeys})=>{
  const term=get('rvnTermInput');
  if(term)installKeys(term);
});
refresh();
document.addEventListener('raven:language',()=>queueMicrotask(refresh));
addEventListener('storage',refresh);
document.addEventListener('keydown',shortcut);
const quiet=document.createElement('button');
quiet.type='button';quiet.id='desk-night';
function nightLabel(){
  quiet.textContent=document.documentElement.lang==='en'?'Night reading':'القراءة الليلية';
  quiet.setAttribute('aria-pressed',String(document.documentElement.hasAttribute('data-quiet')));
}
quiet.onclick=()=>quietMode(quiet.getAttribute('aria-pressed')!=='true');
nightLabel();
get('rvnOpenTerminal')?.after(quiet);
addEventListener('raven:quiet',nightLabel);
document.addEventListener('raven:language',nightLabel);
// Wait for the inline gallery to settle before resolving a direct mobile deep link.
if(location.hash==='#home-arcade' && !window.RavenPage?.snapshot?.().library?.inView){
  const controller=new AbortController();
  for(const event of ['pointerdown','touchstart','wheel','keydown'])addEventListener(event,()=>controller.abort(),{signal:controller.signal,once:true,passive:true});
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(!controller.signal.aborted && location.hash==='#home-arcade' && scrollY<8)
      get('home-arcade').scrollIntoView({behavior:'instant'});
    controller.abort();
  }));
}
