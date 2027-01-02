import {partner} from '../partners.js'
import { CASES, pad } from './catalog.js'
import { saveCase, loadCase, wins, recordWin, progressCase, mountNotes, journal, ranks, rankFor, award } from './archive.js'
import { el, line, num, button, link, picture, tag, row, stack, details, listen } from './ui.js'
import { soundDesk } from './sound.js'
import { editing } from './editing.js'
import { listening } from './listening.js'
import { looking } from './looking.js'
import { deduction } from './deduction.js'
import { watch } from './watch.js'

export { CASES }
export { recordWin, saveCase, loadCase, progressCase, mountNotes, rankFor, shareCode, exportCard } from './archive.js'

const games={...editing,...listening,...looking,...deduction,...watch}
function gallery(root){
  const done=wins(),last=progressCase()
  const filters=row(),cards=el('div','dc-cards')
  const choices=['الكلّ',...new Set(CASES.map(c=>c.tag))]
  const filter=choice=>{
    for(const [i,b] of Array.from(filters.children).entries())b.setAttribute('aria-pressed',choices[i]===choice)
    cards.replaceChildren()
    for(const c of CASES.filter(c=>choice===choices[0]||choice===c.tag)){
      const progress=Object.keys(loadCase(c.id)).length
      const thumb=el('div','dc-thumb',picture(c.cover),num(pad(c.id)))
      if(done.includes(c.id)||progress)thumb.append(tag(done.includes(c.id)?'مكتمل':'متابعة'))
      const a=el('a','dc-tile',thumb,el('div','dc-copy',el('h3','',c.title),line(c.desc)))
      a.href='#case-'+c.id
      cards.append(a)
    }
  }
  choices.forEach(c=>filters.append(button(c,()=>filter(c),'dc-filter')))
  filter(choices[0])
  const summary=row(link('#case-25',[rankFor(done.length),num(done.length+' / 23')]),link('#case-24','دفتر الفرضيات'))
  if(last)summary.prepend(link('#case-'+last,'تابع '+CASES[last-1].title,'dc-main'))
  root.append(el('div','dc-heading',tag('تدريبات مستقلة'),el('h2','','غرفة التحقيق'),summary),filters,cards)
}
function medals(root){
  const done=wins(),rank=rankFor(done.length)
  root.append(el('div','dc-emblem',tag('رتبتك الآن'),el('h2','',rank),num(done.length+' / 23')),
    line('كل تحدٍّ جديد تحلّه يضيف نقطة واحدة، حتى لو أعدت اللعب.'))
  const bars=el('div','dc-ranks')
  for(const [n,title] of ranks){
    const unlocked=done.length>=n
    bars.append(el('div',unlocked?'dc-unlocked':'',num(pad(n)),el('strong','',title),tag(unlocked?'تحقّقت':'باقي '+(n-done.length))))
  }
  const grid=el('div','dc-checks')
  for(const c of CASES.slice(0,23)){
    const item=link('#case-'+c.id,pad(c.id),done.includes(c.id)?'dc-main':'')
    item.setAttribute('aria-label',c.title+(done.includes(c.id)?' مكتمل':''))
    grid.append(item)
  }
  root.append(bars,grid,award(25,rank,'ملفات مكتملة · '+done.length+' / 23'))
}
export function mountCases(root,id=0){
  const shell=el('section','dc dc-stack')
  shell.dir='rtl'
  shell.lang='ar'
  root.replaceChildren(shell)
  const meta=CASES[id-1]
  if(!meta||(!games[id]&&id<24)){gallery(shell);return ()=>{}}
  const head=el('header','dc-head',link('#cases','كل التحديات','dc-quiet'),tag(meta.tag+' · '+pad(id)))
  shell.append(head,el('div','dc-title',el('h2','',meta.title),line(meta.desc)))
  if(id===24){journal(shell);return ()=>{}}
  if(id===25){medals(shell);return ()=>{}}

  let state=loadCase(id), disposers=[], finished=false, disposed=false
  const audio=soundDesk()
  const panel=el('div','dc-board dc-stack')
  const status=el('div','dc-status')
  status.setAttribute('role','status')
  status.setAttribute('aria-live','polite')
  const notes=el('div')
  mountNotes(notes,'case-'+id,meta.title)
  const reset=button('أعد التحدّي',()=>{
    const confirm=button('ابدأ من جديد',()=>restart())
    reset.replaceWith(row(confirm,button('تراجع',()=>confirm.parentNode.replaceWith(reset))))
    confirm.focus({preventScroll:true})
  },'dc-quiet')
  const foot=row(reset,details('فرضية عن هذا التحدّي',notes))
  const caution=el('small')
  shell.append(panel,status,foot,caution)
  // The two watch scenes have one switch for both the soundscape and the
  // companion's closing music. A restart keeps that switch where it was.
  let watchMuted=false
  const crew=partner(panel,id,meta.cover,null,watch[id]?()=>!watchMuted:undefined)
  function muteWatch(value){
    watchMuted=value
    if(value)crew.audio.silence()
  }
  function clear(){
    for(const fn of disposers.splice(0))fn()
    audio.stop()
  }
  function restart(){
    finished=false
    crew.resetInk()
    crew.express('ready')
    state={}
    saveCase(id,null)
    foot.replaceChildren(reset,details('فرضية عن هذا التحدّي',notes))
    run()
  }
  function save(patch){
    if(disposed||finished)return
    Object.assign(state,patch)
    if(!saveCase(id,state))caution.textContent='التخزين المحلي غير متاح. سيبقى التقدّم حتى تغلق الصفحة.'
  }
  function say(text,mood='step'){
    status.textContent=text
    if(text)crew.express(mood)
  }
  function win(message){
    if(finished||disposed)return
    finished=true
    clear()
    crew.express('win')
    recordWin(id)
    const rank=rankFor(wins().length)
    const next=CASES.slice(0,23).find(c=>c.id>id&&!wins().includes(c.id))||CASES.slice(0,23).find(c=>!wins().includes(c.id))
    const title=el('h3','','اكتمل التحدّي')
    title.tabIndex=-1
    const end=el('div','dc-result dc-stack',tag(rank),title,line(message),
      row(next?link('#case-'+next.id,'التالي · '+next.title,'dc-main'):link('#case-25','شاهد رتبتي','dc-main'),button('أعد اللعب',restart)),
      award(id,meta.title,rank))
    panel.replaceChildren(end)
    say('')
    foot.replaceChildren(notes)
    title.focus({preventScroll:true})
    if(title.getBoundingClientRect().top<0)title.scrollIntoView({block:'center'})
  }
  function run(patch){
    if(disposed||finished)return
    if(patch)save(patch)
    clear()
    say('')
    const moveFocus=panel.contains(document.activeElement)
    panel.replaceChildren()
    games[id]({id,meta,state,save,run,say,win,panel,audio,restart,react:crew.express,watchMuted,muteWatch,
      add:(...nodes)=>panel.append(...nodes),
      later:(fn,ms)=>{const t=setTimeout(fn,ms);disposers.push(()=>clearTimeout(t))},
      every:(fn,ms)=>{const t=setInterval(fn,ms);disposers.push(()=>clearInterval(t))},
      on:(...args)=>disposers.push(listen(...args)),
      clean:fn=>disposers.push(fn)})
    if(moveFocus){
      panel.tabIndex=-1
      panel.focus({preventScroll:true})
    }
  }
  run()
  return ()=>{disposed=true;clear();audio.close();crew.destroy()}
}
