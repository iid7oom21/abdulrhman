import { deck,btn,el,label,text,row,group,main,time,code,pad,drawer,mark,slider } from './deck.js'
import { keepMeGuessing } from './track.js'

export function parseLRC(raw){
  const result=[]
  for(const row of raw.split(/\r?\n/)){
    const pattern=/\[(\d{1,3}):([0-5]?\d(?:[.:]\d{1,3})?)\]/g
    const words=row.replace(pattern,'').trim()
    for(const [,minutes,seconds] of row.matchAll(pattern)){
      result.push([Number(minutes)*60+Number(seconds.replace(':','.')),words.slice(0,600)])
    }
    if(result.length>=1200)break
  }
  return result.sort((a,b)=>a[0]-b[0]).slice(0,1200)
}

export function lyrics(g){
  let own=false,localURL,localLines=[],manual=[],tempURL
  const dual=row()
  const help=text('')
  const extra=group()
  const align=slider('تقديم الكلمات أو تأخيرها بالثواني',-12,12,0,.1)
  const number=code('0.0 s')
  const tune=group(label('تقديم الكلمات أو تأخيرها'),row(align,number))
  const cards=group()
  let current=-1,offset=0
  const player=deck(g,null,'',{skipTranscript:true,update(t){
    const index=lines().findLastIndex(([at])=>at+offset<=t)
    if(index!==current){
      cards.children[current]?.removeAttribute('aria-current')
      cards.children[index]?.setAttribute('aria-current','true')
      current=index
    }
  },started:g.done})
  function lines(){return own?localLines:keepMeGuessing}
  function paint(){
    current=-1
    number.textContent=(offset>0?'+':'')+offset.toFixed(1)+' s'
    const list=lines().map(([at,words])=>[Math.max(0,at+offset),words])
    cards.replaceChildren()
    for(const [at,words] of list){
      const button=btn([code(time(at)),words||'…'],()=>{player.seek(at);player.start()},'sl-line')
      button.dir='auto'
      cards.append(button)
    }
    player.captions(list)
    tune.hidden=!list.length
  }
  align.oninput=()=>{offset=Number(align.value);paint()}
  function clearLink(url){if(url)URL.revokeObjectURL(url)}
  g.clean(()=>{clearLink(localURL);clearLink(tempURL)})
  const audio=el('input','sl-file'),lrc=el('input','sl-file')
  audio.type=lrc.type='file'
  audio.accept='audio/*'
  lrc.accept='.lrc,.txt,text/plain'
  const draft=el('textarea','sl-file')
  draft.rows=4
  draft.maxLength=50000
  draft.placeholder='اكتب كلمات نسختك، كلّ سطر في صفّ مستقل'
  draft.setAttribute('aria-label','نص الأغنية')
  const progress=text('')
  const stamp=main('سجّل توقيت السطر',()=>{
    if(!localURL){g.say('اختر التسجيل من جهازك أولًا.');return}
    const t=player.audio.currentTime
    const words=draft.value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean)
    if(!words.length){g.say('أضف النص أولًا.');return}
    if(manual.length&&t<=manual.at(-1)[0]){g.say('قدّم التسجيل إلى ما بعد السطر السابق.');return}
    if(manual.length>=words.length)return
    manual.push([t,words[manual.length]])
    localLines=manual.slice()
    progress.textContent=words[manual.length]?'السطر التالي · '+words[manual.length]:'اكتملت الكلمات.'
    paint()
    g.done()
  })
  const clear=btn('امسح العلامات',()=>{
    manual=[];localLines=[];progress.textContent='';paint()
  })
  audio.onchange=()=>{
    const file=audio.files[0]
    if(!file)return
    player.audio.pause()
    clearLink(localURL)
    localURL=URL.createObjectURL(file)
    show(true)
  }
  lrc.onchange=async()=>{
    const file=lrc.files[0]
    if(!file)return
    if(file.size>1024*1024){g.say('استخدم ملف كلمات أصغر من ميغابايت.');return}
    try{
      const contents=await file.text()
      if(g.api.signal.aborted)return
      manual=[]
      localLines=parseLRC(contents)
      draft.value=localLines.length?'':contents.slice(0,draft.maxLength)
      progress.textContent=localLines.length?'حُمّل '+localLines.length+' سطرًا مؤقّتًا.':'شغّل التسجيل واضغط عند بداية كلّ سطر.'
      paint()
    }catch{g.say('تعذّرت قراءة الملف النصّي.')}
  }
  const exportButton=btn('نزّل التوقيت LRC',()=>{
    if(!lines().length){g.say('اضبط توقيت سطر واحد على الأقل.');return}
    const result=lines().map(([at,words])=>{
      const n=Math.max(0,Math.round((at+offset)*100))
      return '['+time(n/100)+'.'+pad(n%100)+']'+words
    }).join('\n')
    const a=el('a','')
    clearLink(tempURL)
    tempURL=URL.createObjectURL(new Blob([result],{type:'text/plain;charset=utf-8'}))
    a.href=tempURL
    a.download='RAVEN-'+(own?'local':'04')+'.lrc'
    a.click()
  })
  function show(local){
    own=local
    player.audio.pause()
    offset=0
    align.value=0
    mark(dual,local?1:0)
    extra.hidden=!local
    player.holder.hidden=local&&!localURL
    help.textContent=local?'لا تتوفّر نسخة «لا يختفي الأثر» ضمن تسجيلات المشروع. أضف التسجيل وملف الكلمات من جهازك. تبقى الملفات هنا حتى تغادر.':
      'الكلمات مضمّنة في ملف الأغنية رقم 04. التوقيت تقديري ويمكنك ضبطه بالثواني.'
    if(!local)player.select('04','Keep Me Guessing')
    else if(localURL)player.select('local','لا يختفي الأثر',0,localURL)
    paint()
  }
  dual.append(btn('Keep Me Guessing',()=>show(false)),btn('لا يختفي الأثر',()=>show(true)))
  extra.append(el('label','sl-stack','ملفّ الصوت',audio),el('label','sl-stack','الكلمات · LRC أو نص',lrc))
  const editor=drawer('توقيت الكلمات يدويًا',draft,progress,row(stamp,clear))
  dual.addEventListener('click',()=>{editor.hidden=!own})
  editor.hidden=true
  show(false)
  g.add(dual,help,extra,player.holder,editor,tune,drawer('كل الكلمات والتوقيت',cards),exportButton)
}
