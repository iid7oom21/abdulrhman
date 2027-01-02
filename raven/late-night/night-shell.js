import {nightCompanion} from './night-scenes.js';
import {nightNotes} from './field-notes.js';
import {pieces,writePiece,events,recordEvent,loadDraft,saveDraft,download} from './night-store.js';

// A location still accompanies activities whose working view is a diagram or script.
const locationHeaders = new Set([
  'echo-last-seat', 'weightless-cam', 'tide-harbor', 'fabric-wind',
  'reading-actor', 'city-radio', 'puzzle-owner', 'replay-caller',
]);
const cinemaGames = new Set(["third-witness", "echo-room", "shadow-map", "memory-lock", "lost-montage", "radio-cipher", "burnt-letter", "inverted-room", "one-lie-witness", "ink-fingerprint", "train-2340", "scattered-archive", "cctv-lens", "empty-chairs", "harbour-sonar", "custody-chain", "last-call", "handless-clock", "negative-film", "tonight-case"]);
for (const id of cinemaGames) locationHeaders.add(id);

// The bridge records a visit, not a draft. Retire just that visit, leaving the
// result, portfolio and any newer activity opened in another tab untouched.
function trackCompletion(id) {
  const key='raven.dispatch.night', path=id+'.html';
  let visit;
  try {
    visit=localStorage.getItem(key);
    if(JSON.parse(visit)?.path!==path) return () => {};
  } catch { return () => {}; }
  return finished => {
    try {
      if(localStorage.getItem(key)!==visit) return;
      if(finished && visit) {
        localStorage.removeItem(key);
        visit=null;
      } else if(!finished && !visit) {
        // A replay has saved a new unfinished round on the same page.
        visit=JSON.stringify({path,at:Date.now()});
        localStorage.setItem(key,visit);
      }
    } catch { /* Storage may be unavailable in private browsing. */ }
  };
}

// Some activities also record intermediate attempts. Only these report their
// final state through recordEvent, and a dome projection can still be wrong.
const finalEvents=new Set([
  'station-shadow','last-minute-auction','lost-and-found','echo-two',
  'reading-actor','puzzle-owner','director-sentence','ink-stars','ink-alley','ink-paint-room'
]);

export function element(tag, text, cls) {
  const node=document.createElement(tag);
  if(text!==undefined && text!==null) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
export function action(text, fn, cls) {
  const b=element('button',text,cls); b.type='button'; b.addEventListener('click',fn); return b;
}
export function link(text, href, cls) {
  const a=element('a',text,cls); a.href=href; return a;
}
export function mount({id,title,intro=['',''],render}) {
  const setFinished=trackCompletion(id);
  const params=new URLSearchParams(location.search);
  let lang=params.get('lang') === 'en' ? 'en' : 'ar';
  const shell=document.querySelector('#night-app') || document.body.appendChild(element('main'));
  shell.id='night-app'; shell.classList.add('night-wrap');
  const mast=element('header',null,'night-mast'), bar=element('nav',null,'night-wrap night-bar');
  const brand=link('RAVEN','../','night-brand'); brand.dir='ltr';
  const wing=link('','./','night-wing'), tongue=action('',switchLanguage,'night-lang');
  bar.append(brand,wing,tongue); mast.append(bar); shell.before(mast);
  const heading=element('h1'), lead=element('p',null,'night-intro'), bench=element('div',null,'night-bench');
  const notice=element('aside',null,'night-notice'); notice.hidden=true; notice.setAttribute('role','status');
  const foot=element('footer',null,'night-wrap night-foot'), all=link('','./'), home=link('','../');
  const programme=params.get('from')==='festival-chair' ? link('','festival-chair.html') : null;
  if(programme)foot.append(programme);
  foot.append(all,home); shell.after(foot);
  const header=element('header',null,'night-heading');
  header.append(heading,lead);
  if (locationHeaders.has(id)) {
    const still = element('img', null, 'night-location');
    still.alt = '';
    still.decoding = 'async';
    still.addEventListener('error', () => {
      still.remove();
      header.classList.remove('with-location');
    }, {once:true});
    header.classList.add('with-location');
    header.append(still);
    still.src = new URL('./assets/photo/' + id + '.webp' + (cinemaGames.has(id) ? '?v=polish-1' : ''), import.meta.url).href;
  }
  let companion,guide,board;
  if(Object.hasOwn(nightNotes,id)){
    guide=element('div',null,'night-companion');
    board=element('div',null,'night-board');
    board.append(bench);
    shell.replaceChildren(header,notice,guide,board);
  }else shell.replaceChildren(header,notice,bench);
  let lastIssue=null, lastSaved=null, clean;
  function showIssue(problem) {
    lastIssue=problem;lastSaved=null;
    notice.hidden=false;
    notice.replaceChildren(element('span',problem.reason==='read'
      ? t('تعذّرت قراءة الحفظ على هذا الجهاز.','Saved data could not be read on this device.')
      : t('لم يتأكد الحفظ على هذا الجهاز. احتفظ بنسخة قبل المغادرة.','Saving could not be confirmed on this device. Keep a copy before leaving.')));
    if(problem.reason==='quota') {
      notice.firstChild.textContent=t('تعذّر تأكيد الحفظ لأن مساحة الجهاز ممتلئة. نزّل القطعة أو اختر من دفترك ما تريد حذفه.','Saving could not be confirmed. Device storage is full. Download your work or choose a piece to remove.');
      const manage=link(t('افتح دفتري في تبويب آخر','Open my portfolio in another tab'),url('my-notebook.html'));
      manage.target='_blank';manage.rel='noopener';notice.append(document.createTextNode(' '),manage);
    }
    if(problem.reason==='conflict') notice.firstChild.textContent=t('تغيّرت المسودة في تبويب آخر. نزّل نسختك أو أعد فتح آخر حفظ.','This draft changed in another tab. Download your copy or reopen the latest save.');
    if(problem.value) notice.append(action(t('تنزيل نسخة JSON','Download JSON'),async()=>{
      let copy=problem.value;
      if(copy.activity && copy.data) {
        try {const {portableWork}=await import('./work-file.js');copy=portableWork(copy)||copy;} catch { /* The local record can still be downloaded. */ }
      }
      download('late-night-copy.json',copy);
    }));
  }
  window.addEventListener('night:storage',event=>showIssue(event.detail));
  function t(ar,en){return lang==='en' ? en : ar;}
  function url(path) {const u=new URL(path,location.href);u.searchParams.set('lang',lang);return u.href;}
  const selected=params.get('piece');
  const original=selected ? pieces().find(p=>p.id===selected && p.activity===id) : null;
  function showSaved(item){
    lastIssue=null;lastSaved=item;notice.hidden=false;
    notice.replaceChildren(element('span',t('حُفظت القطعة على هذا الجهاز.','Saved on this device.')),document.createTextNode(' '),link(t('دفتر أعمالي','My portfolio'),url('my-notebook.html')));
    const run=params.get('nightProgramme');
    if(/^[a-z0-9-]{1,90}$/i.test(run || '')) {
      const back=new URL('three-evening.html',location.href);
      back.searchParams.set('programme','coast');back.searchParams.set('run',run);back.searchParams.set('earned',item.id);
      notice.append(document.createTextNode(' · '),link(t('راجع القطعة لأمسيتك','Review this work for your evening'),url(back)));
    }
  }
  let failedDraftWrite=null;
  function writeDraft(data,replace=false){
    const previous=lastIssue;
    const stored=saveDraft(id,data,{replace});
    if(!stored){
      if(lastIssue!==previous && ['quota','write'].includes(lastIssue?.reason))failedDraftWrite=lastIssue;
      return false;
    }
    // A confirmed retry resolves this draft's warning. A later piece or conflict warning remains visible.
    if(failedDraftWrite && lastIssue===failedDraftWrite){
      lastIssue=null;notice.hidden=true;notice.replaceChildren();
    }
    failedDraftWrite=null;
    return true;
  }
  const challenge = new Set(['dome-sky','station-shadow','lost-and-found','last-minute-auction','echo-two','reel-run']);
  const ui={root:bench,t,url, get lang(){return lang;}, editData:original?.data ?? null,
    clearSavedNotice(pieceId){
      if(lastSaved?.id!==pieceId)return;
      lastSaved=null;notice.hidden=true;notice.replaceChildren();
    },
    scene:(...args)=>companion?.send(...args),
    pieces, events, savePiece:p=>{
      const item=writePiece(id,p);
      if(item){
        showSaved(item);
        if(!challenge.has(id)&&!cinemaGames.has(id))companion?.send('step',t('انحفظت في دفتر أعمالك.','Saved in your portfolio.'),undefined,'bell');
      }
      return item;
    }, setFinished, recordEvent(e, outcome){
      const item=recordEvent(id,e);
      if(challenge.has(id)){
        const won=outcome?.won ?? (id==='station-shadow' ||
          (id==='dome-sky' && e.data?.match===true) ||
          (id==='lost-and-found' && e.data?.claims?.length>0 && e.data.claims.every(x=>x==='returned')));
        companion?.send(won?'win':'danger');
        if(won || finalEvents.has(id))window.RavenCheckpoint?.({
          id,slot:bench,state:'finished',title:t(...title),tier:outcome?.step===2?'gold':'silver',
          award:won?(outcome?.step?id+'-'+outcome.step:id):null,step:outcome?.step
        });
      }
      else if(finalEvents.has(id))companion?.send('win');
      if(item && (finalEvents.has(id) || (id==='dome-sky' && e.data?.match===true))) setFinished(true);
      return item;
    },
    load:()=>loadDraft(id),save:data=>writeDraft(data),
    replaceDraft:data=>writeDraft(data,true)};
  function switchLanguage(){
    lang=lang==='ar'?'en':'ar';
    const target=new URL(location.href); target.searchParams.set('lang',lang);
    history.replaceState(history.state,'',target);
    paint();
  }
  function paint(){
    if(typeof clean==='function')clean();
    document.documentElement.lang=lang; document.documentElement.dir=t('rtl','ltr');
    document.title=t(...title)+' · '+(id==='hub'?'RAVEN':t('آخر الليل','Late Night'));
    heading.textContent=t(...title); lead.textContent=t(...intro); lead.hidden=!lead.textContent;
    wing.textContent=t('آخر الليل','Late Night'); wing.href=url('./'); brand.href=url('../');
    tongue.textContent=t('EN','عربي'); tongue.lang=t('en','ar'); tongue.setAttribute('aria-label',t('English','العربية'));
    tongue.dataset.nightLanguage='';
    if(programme){
      const back=new URL(url('festival-chair.html#programme'));
      if(params.has('festivalPlan'))back.searchParams.set('festivalPlan',params.get('festivalPlan'));
      programme.textContent=t('العودة إلى برنامجي','Return to my programme');programme.href=back.href;
    }
    all.textContent=t('كل التجارب','All experiences'); all.href=url('./#catalog');
    home.textContent=t('العودة إلى RAVEN','Return to RAVEN');home.href=url('../');
    if(lastIssue)showIssue(lastIssue);else if(lastSaved)showSaved(lastSaved);
    if(guide){
      const muted=companion?.muted();
      companion?.destroy();
      companion=nightCompanion(id,guide,board,bench,lang==='en',cinemaGames.has(id),muted);
    }
    bench.replaceChildren(); clean=render(ui);
    if(challenge.has(id))window.RavenCheckpoint?.({id,state:'playing',slot:bench});
    // The site player copies the page's language and title.
    document.dispatchEvent(new Event('raven:language'));
  }
  paint();
  return ui;
}
