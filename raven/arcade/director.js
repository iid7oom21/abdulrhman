import {still} from './night-kit.js'
import {sceneKit,asset,portrait} from '../late-night/scene-kit/scene.js'
import {fieldNotes} from './field-notes.js'

// Only these challenges advance by relative time or whole ticks. Changing
// those clocks does not interfere with beat games or real-time input windows.
const slowable=new Set([6,14,19,23,25,32,46,70,82,83,84,85])
const danger=/رفض صاحب|مزوّرة|منعت ساكن|انقطعت|انقطع الطريق|انهار|انتهى الوقت|انتهت نافذة|تأخرت|اختلّ|نفد الحبر|اصطدم|اصطدمت|فاتك|فات موعد|مالت القطعة|انسكبت|تسرّب الماء|غاصت|أخطأت|خسرت|عاد الطرد|توقّف القطاران|خرج الظل|فات التزامن|لم تصل|اختفى الجسر|ضاق الممر|فقد الحي|انجرفت|عدت للبداية|انطلقت الرحلة|أعد المحاولة|حاول مجدد|لم يرتح|أعد النمط|لم يبقَ|حاول من البداية|غير مناسب|فوق الميزانية|فاتت النبضة|تداخل أو فراغ|تغيّر الرمز المحدد/
export function director(game,host,surface,controls,enabled){
  const {id,description,group}=game
  const image=asset('../../assets/game-covers/'+String(id).padStart(3,'0')+'.webp')
  // A team changes hands. Neither its annotations nor a partner's private
  // choice should ever be visible on a later turn.
  const team=group===7
  const kit=sceneKit({host,surface,actor:group,photo:image,intro:description,
    soundEnabled:enabled,melody:group!==4&&id!==35,ink:!team,clock:slowable.has(id),
    hint:fieldNotes[id-1],channel:'arcade-guide'})
  const frame=kit.aside
  frame.style.setProperty('--rs-setting','url("'+image+'")')
  frame.querySelector('.rs-report').id='description'
  const abort=new AbortController()
  const next=()=>kit.takeAction()
  for(const type of ['pointerdown','keydown'])controls.addEventListener(type,next,{capture:true,signal:abort.signal})
  let previous='',ready=false
  const current=(status,cue)=>{
    if(status===previous&&!cue)return
    const warn=cue==='danger'||danger.test(status)
    if(warn){
      kit.express('danger',team?description:status)
    }else if(ready){
      kit.express('play',description)
    }
    previous=status
    ready=true
  }
  function finish(slot){
    kit.express('win',description)
    kit.open(false)
    const wrap=document.createElement('div')
    wrap.className='round-win'
    wrap.style.backgroundImage='linear-gradient(90deg,#0a101625,#0a141998),url("'+image+'")'
    if(group===5){
      wrap.classList.add('round-light')
      wrap.append(still(id===60?9:11,'',true))
    }
    wrap.append(portrait(group,'clear'))
    wrap.setAttribute('aria-hidden','true')
    slot.querySelector('.round-win')?.remove()
    slot.prepend(wrap)
  }
  return {
    current,finish,rate:kit.rate,
    moment(text,effect,urgent){
      kit.express(urgent?'danger':'step',text)
      if(effect)kit.audio.play(effect)
    },
    mute(){kit.audio.silence()},
    destroy(){abort.abort();kit.destroy()}
  }
}
