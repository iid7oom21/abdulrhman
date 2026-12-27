import { CASES, pad } from './catalog.js'
import { el, button, main, line, row, stack, num, tag, details, link } from './ui.js'

const prefix='raven.dispatch.'
const memory=new Map()
let temporary=false
export function read(name,fallback){
  try{
    const value=JSON.parse((temporary?memory.get(name):localStorage.getItem(prefix+name+'.v1'))??'null')
    if(value && typeof value==='object' && Array.isArray(value)===Array.isArray(fallback))return value
  }catch{}
  return fallback
}
function save(name,data){
  const value=JSON.stringify(data)
  memory.set(name,value)
  try{localStorage.setItem(prefix+name+'.v1',value)}
  catch{temporary=true}
  return !temporary
}
export const wins=()=>Array.from(new Set(read('wins',[]).filter(id=>Number.isInteger(id)&&id>0&&id<=23)))
export function loadCase(id){
  const data=read('progress',{})[id]?.state
  return data && typeof data==='object' && !Array.isArray(data)?data:{}
}
export function saveCase(id,state){
  const progress=read('progress',{})
  if(state)progress[id]={at:Date.now(),state}
  else delete progress[id]
  return save('progress',progress)
}
export function progressCase(){
  const data=read('progress',{})
  return Object.keys(data).map(Number).filter(id=>Number.isInteger(id)&&id>=1&&id<=23&&data[id]?.state)
    .sort((a,b)=>data[b].at-data[a].at)[0]||0
}
export function recordWin(id){
  if(!Number.isInteger(id)||id<1||id>23)return
  const ids=wins()
  if(!ids.includes(id))ids.push(id)
  save('wins',ids)
  saveCase(id,null)
  document.dispatchEvent(new CustomEvent('dispatch-win',{detail:{id},bubbles:true}))
}
export const ranks=[[0,'متابع جديد'],[4,'قارئ أثر'],[10,'محلّل ظلّ'],[18,'أمين أرشيف']]
export const rankFor=count=>ranks.filter(([threshold])=>count>=threshold).at(-1)?.[1]||ranks[0][1]
export const shareCode=id=>'RAVEN-'+pad(id)
export function exportCard({title,subtitle,code}){
  const canvas=el('canvas')
  canvas.width=1080
  canvas.height=1350
  const c=canvas.getContext('2d'),gold='#edc58e',ice='#b5e7fb'
  const gradient=c.createRadialGradient(540,480,10,540,480,880)
  gradient.addColorStop(0,'#26455d')
  gradient.addColorStop(.48,'#0d2234')
  gradient.addColorStop(1,'#03080e')
  c.fillStyle=gradient
  c.fillRect(0,0,1080,1350)
  c.lineWidth=2
  c.strokeStyle=gold
  c.strokeRect(48,48,984,1254)
  c.globalAlpha=.38
  c.strokeRect(59,59,962,1232)
  c.translate(540,470)
  for(let i=0;i<120;i++){
    c.rotate(Math.PI/60)
    c.beginPath()
    c.moveTo(217,0)
    c.lineTo(i%10===0?268:230,0)
    c.stroke()
  }
  c.globalAlpha=1
  for(const r of [207,194]){
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.stroke()
  }
  // Folded wings of the archive seal.
  c.fillStyle=gold
  for(let i=0;i<2;i++){
    c.scale(-1,1)
    for(const [j,width] of [152,122,88].entries()){
      const y=-89+j*47
      c.beginPath()
      c.moveTo(3,31+j*41)
      c.lineTo(width,y)
      c.lineTo(30,y+42)
      c.lineTo(3,y+18)
      c.fill()
    }
  }
  c.setTransform(1,0,0,1,0,0)
  function print(text,y,size,color,lang='ar'){
    c.fillStyle=color
    c.textAlign='center'
    c.direction=lang==='ar'?'rtl':'ltr'
    c.font='bold '+size+'px '+(lang==='ar'?'RavenKufi, sans-serif':'Georgia, serif')
    c.fillText(String(text||''),540,y,868)
  }
  print('R A V E N',161,59,gold,'en')
  print(title,848,70,'#f3ede2')
  print(subtitle,959,41,ice)
  c.fillStyle=gold
  c.fillRect(428,1046,224,2)
  print(code,1178,49,gold,'en')
  const download=el('a')
  download.download=String(code||'RAVEN').replace(/[^A-Za-z0-9_-]/g,'-')+'.png'
  download.href=canvas.toDataURL('image/png')
  download.click()
}
export function award(id,title,subtitle){
  const code=shareCode(id)
  const input=el('input','dc-code')
  Object.assign(input,{readOnly:true,dir:'ltr',value:code})
  input.setAttribute('aria-label','رمز التحدّي')
  const copy=button('انسخ الرمز',async()=>{
    input.select()
    try{await navigator.clipboard.writeText(code);copy.textContent='تم النسخ'}
    catch{copy.textContent='انسخ النص المحدّد'}
  })
  return row(input,copy,button('نزّل بطاقة PNG',()=>exportCard({title,subtitle,code})))
}
const dateStamp=at=>new Date(at).toLocaleString('ar',{dateStyle:'medium',timeStyle:'short'})
function noteEntry({text,at}){
  return el('article','dc-note',el('small','',dateStamp(at)),line(text))
}
function notes(){
  return read('notes',[]).filter(n=>typeof n?.key==='string'&&typeof n.text==='string'&&Number.isFinite(n.at))
}
export function mountNotes(root,key,label,onSaved){
  key=String(key)
  if(/^([1-9]|1\d|2[0-3])$/.test(key))key='case-'+key
  const input=el('textarea','dc-input')
  input.value=read('drafts',{})[key]||''
  input.placeholder='ما الذي ظننت أنه حدث؟ وما الدليل؟'
  input.maxLength=700
  input.rows=3
  input.setAttribute('aria-label','فرضيتي عن '+label)
  const status=el('small')
  status.setAttribute('role','status')
  const previous=stack()
  const refresh=()=>{
    const history=notes().filter(n=>n.key===key)
    previous.replaceChildren()
    if(history.length)previous.append(details('فرضياتي السابقة · '+history.length,history.map(noteEntry)))
  }
  const keepDraft=()=>{
    const drafts=read('drafts',{})
    if(input.value)drafts[key]=input.value
    else delete drafts[key]
    return save('drafts',drafts)
  }
  input.addEventListener('input',()=>{status.textContent=keepDraft()?'':'التخزين غير متاح. المسودة مؤقتة.'})
  const add=main('احفظ فرضيتي',()=>{
    const text=input.value.trim()
    if(!text){status.textContent='اكتب فرضية أولًا.';input.focus();return}
    const ok=save('notes',[{key,label,text,at:Date.now()},...notes()])
    input.value=''
    keepDraft()
    status.textContent=ok?'حُفظت على هذا الجهاز.':'التخزين غير متاح. ستبقى الملاحظة حتى تغلق الصفحة.'
    refresh()
    onSaved?.()
  })
  refresh()
  root.replaceChildren(el('div','dc dc-stack',el('strong','','فرضيتي · '+label),input,status,row(add,onSaved?null:link('#case-24','قارن فرضياتي')),onSaved?null:previous))
}
export function journal(root){
  const list=stack()
  const selector=el('select','dc-input')
  selector.setAttribute('aria-label','تصفية الفرضيات')
  const opts=new Map(CASES.slice(0,23).map(c=>['case-'+c.id,c.title]))
  for(const n of notes())opts.set(n.key,n.label)
  selector.add(new Option('كلّ الفرضيات',''))
  for(const [key,title] of opts)selector.add(new Option(title,key))
  const editor=el('div')
  function refresh(){
    list.replaceChildren()
    const values=notes().filter(n=>!selector.value||selector.value===n.key)
    if(!values.length)list.append(line('اختر تحدّيًا من القائمة لتدوين فرضية، أو اكتبها بعد اللعب.'))
    for(const entry of values){
      const card=noteEntry(entry)
      card.prepend(el('strong','',entry.label))
      const remove=button('حذف',()=>{
        const yes=button('تأكيد الحذف',()=>{
          save('notes',notes().filter(n=>n.key!==entry.key||n.at!==entry.at))
          refresh()
        })
        remove.replaceWith(row(yes,button('تراجع',refresh)))
      },'dc-quiet')
      card.append(remove)
      list.append(card)
    }
  }
  selector.addEventListener('change',()=>{
    editor.replaceChildren()
    if(selector.value)mountNotes(editor,selector.value,opts.get(selector.value),refresh)
    refresh()
  })
  refresh()
  root.append(line('فرضياتك ومسوداتك تبقى في هذا المتصفح. لا تظهر في بطاقات الإنجاز.'),selector,editor,list)
}
