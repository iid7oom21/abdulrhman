// Text nodes keep notes and other visitor-supplied strings out of markup.
export function el(tag,cls,...children){
  const node=document.createElement(tag)
  if(cls)node.className=cls
  node.append(...children.flat().filter(value=>value!=null))
  return node
}
export const row=(...children)=>el('div','dc-row',...children)
export const stack=(...children)=>el('div','dc-stack',...children)
export const line=(...text)=>el('p','dc-line',...text)
export const tag=text=>el('span','dc-tag',text)
export const num=text=>el('bdi','dc-num',text)
export function button(label,handler,cls='',disabled=false) {
  const b=el('button','dc-btn '+cls,label)
  b.type='button'
  b.disabled=disabled
  b.addEventListener('click',handler)
  return b
}
export const main=(label,handler,disabled)=>button(label,handler,'dc-main',disabled)
export function link(href,label,cls=''){
  const a=el('a','dc-btn '+cls,label)
  a.href=href
  return a
}
export function picture(file,alt=''){
  const img=el('img','dc-photo')
  img.src=file.includes('/')?file:new URL('../../late-night/assets/photo/'+file+'.webp',import.meta.url).href
  img.alt=alt
  img.decoding='async'
  img.loading=file.startsWith('./covers/')?'lazy':'eager'
  return img
}
export function scene(file,...children){
  return el('div','dc-scene',picture(file),el('div','dc-caption',...children))
}
export function details(title,...children){
  const d=el('details','dc-details',el('summary','',title),...children)
  return d
}
export function slider(label,min,max,value,fn,step=1){
  const input=el('input','dc-slider')
  Object.assign(input,{type:'range',min,max,step,value})
  input.setAttribute('aria-label',label)
  input.addEventListener('input',()=>fn(Number(input.value)))
  return input
}
// Only use with authored drawing primitives, never visitor text.
export function drawing(label,w,h,body){
  const box=el('div','dc-svg')
  box.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`
  box.firstChild.setAttribute('aria-label',label)
  return box
}
export function wave(n=1){
  return drawing('موجة التسجيل',260,42,Array.from({length:65},(_,i)=>{
    const h=2+Math.round(Math.abs(Math.sin((i+n)*1.714)*Math.cos(i*.16+n)*Math.sin(i/64*Math.PI))*17)
    return `<path d="M${i*4+2} ${21-h}v${h*2}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`
  }).join(''))
}
export const clock=sec=>[Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,'0')).join(':')
export function listen(target,event,fn,options){
  target.addEventListener(event,fn,options)
  return ()=>target.removeEventListener(event,fn,options)
}
