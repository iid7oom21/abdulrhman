// Small shared primitives for the two visual collections. Each stage is disposable.
export function stage(root,api){
  const {signal}=api;
  const q=sel=>root.querySelector(sel);
  const all=sel=>[...root.querySelectorAll(sel)];
  root.innerHTML='<div class="ws"></div><div class="w-controls"></div><p class="w-answer" role="status"></p>';
  const board=q('.ws'),controls=q('.w-controls'),message=q('.w-answer');
  const on=(target,type,handler)=>target.addEventListener(type,handler,{signal});
  const finish=(text,win=true,feedback)=>{
    message.textContent=text;message.classList.toggle('solved',win);
    if(win)api.done();
    else if(feedback)api.react?.(feedback);
  };
  function add(label,action,parent=controls){
    const button=document.createElement('button');
    button.type='button';button.textContent=label;parent.append(button);
    button.onclick=()=>action(button);
    return button;
  }
  function range(label,min,max,value,callback){
    const wrap=document.createElement('label');
    wrap.textContent=label;
    const input=document.createElement('input');
    input.type='range';input.min=min;input.max=max;input.value=value;input.dir='ltr';
    input.oninput=()=>callback(+input.value);
    wrap.append(input);controls.append(wrap);
    return input;
  }
  function timer(fn,ms,repeat=false){
    const id=(repeat?setInterval:setTimeout)(fn,ms);
    signal.addEventListener('abort',()=>clearInterval(id),{once:true});
    return id;
  }
  function sound(file,loop=true){
    const audio=document.createElement('audio');audio.src='./soundlab/audio/'+file+'.mp3';
    audio.loop=loop;audio.preload='none';audio.volume=.45;root.append(audio);
    signal.addEventListener('abort',()=>{audio.pause();audio.removeAttribute('src');audio.load()},{once:true});
    return audio;
  }
  function scan(node,fn){
    node.style.touchAction='none';
    function position(e){
      const r=node.getBoundingClientRect();
      const clamp=x=>Math.min(1,Math.max(0,x));
      fn(clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height));
    }
    on(node,'pointerdown',e=>{node.setPointerCapture(e.pointerId);position(e)});
    on(node,'pointermove',e=>{if(e.buttons||e.pointerType==='mouse')position(e)});
  }
  function quiz(choices,answer,reason){
    choices.forEach((s,i)=>add(s,b=>{
      b.setAttribute('aria-pressed',String(i===answer));
      finish(i===answer?reason:'راجع التفاصيل وجرّب قراءة أخرى.',i===answer,'danger');
    }));
  }
  return {q,all,board,controls,message,add,range,timer,sound,finish,quiz,scan,on};
}
