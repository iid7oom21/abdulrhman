// A first-person view of the same booth as the photographs, loaded only on request.
// The ordinary object list remains the accessible way to reach every inspection.
const vert=`
attribute vec3 position,normal,colour;
attribute float part;
uniform vec3 eye,forward,rightward,upward;
uniform vec2 lens;
uniform vec3 opened;
varying vec3 paint,n,p;
varying float glow;
void main(){
  p=position*.001;n=normal;paint=colour;glow=0.;
  if(part==1.)p.y-=.38*opened.x;
  if(part==2.){
    vec2 pivot=vec2(-.49,-2.29);float a=-1.309*opened.y;
    mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.xy=pivot+turn*(p.xy-pivot);n.xy=turn*n.xy;
  }
  if((part==3. && opened.z<.5)||(part==4. && opened.z>.5))p.z-=12.;
  if(part==5.)glow=1.;
  vec3 delta=p-eye;float d=dot(forward,delta);
  gl_Position=vec4(dot(rightward,delta)*lens.x,dot(upward,delta)*lens.y,1.00669*d-.08027,d);
}`;
const frag=`
precision mediump float;
varying vec3 paint,n,p;
varying float glow;
void main(){
  vec3 normal=normalize(n);
  vec3 window=vec3(-.7,2.07,2.04)-p;
  vec3 lamp=vec3(-1.47,1.67,1.49)-p;
  float sky=max(0.,dot(normal,normalize(window)))*1.9/(1.+.24*dot(window,window));
  float warm=max(0.,dot(normal,normalize(lamp)))*1.8/(1.+1.4*dot(lamp,lamp));
  float ceiling=max(0.,dot(normal,normalize(vec3(.1,-.6,1.))))*.24;
  vec3 light=vec3(.34+ceiling)+sky*vec3(.51,.77,1.)+warm*vec3(1.,.63,.35);
  vec3 c=paint*mix(light,vec3(1.14),glow);
  gl_FragColor=vec4(c,1.);
}`;
const anchors={
  tickets:[-1.15,1.48,.99],drawer:[-.47,1.29,.70],cabinet:[1.62,1.54,1.16],
  wall:[2.61,1.16,1.67],projector:[.87,-.14,1.12],door:[0,-2.16,1.36],
  panel:[1.36,-2.11,1.4],box:[-1.65,-1.66,1.11]
};
const names={tickets:['التذاكر','tickets'],drawer:['الدرج','desk drawer'],cabinet:['الخزانة','cabinet'],
  wall:['لوح الأرقام','number board'],projector:['جهاز العرض','projector'],door:['باب الخروج','exit door'],
  panel:['لوحة الصيانة','service panel'],box:['الصندوق','mechanical box']};
// Boxes include a walking clearance around furniture, in room coordinates (metres).
const furniture=[[-2.12,.20,1.08,2.32],[.92,2.35,1.39,2.3],[.40,1.39,-.55,.32],
  [-2.32,-.98,-2.28,-1.42],[-2.23,-1.64,.20,.98],[-2.78,-2.01,-1.45,.11]];
function openFloor(x,y) {
  return x>=-2.48&&x<=2.45&&y>=-1.94&&y<=2.02&&
    !furniture.some(([l,r,b,t])=>x>=l&&x<=r&&y>=b&&y<=t);
}
function node(tag,cls) {const el=document.createElement(tag);if(cls)el.className=cls;return el;}
function build(gl,data){
  const header=new DataView(data);
  if(data.byteLength<12||header.getUint32(0)!==0x52303342||header.getUint32(4,true)!==1)
    throw Error('Invalid room mesh');
  const count=header.getUint32(8,true);
  if(!count||count%3||count>600000||data.byteLength!==12+count*14)throw Error('Invalid mesh length');
  const shaders=[],program=gl.createProgram(),buffer=gl.createBuffer();
  try{
    for(const [type,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Shader unavailable');
      gl.attachShader(program,s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link unavailable');
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(data,12),gl.STATIC_DRAW);
    for(const [name,size,type,normalized,offset] of [
      ['position',3,gl.SHORT,false,0],['normal',3,gl.BYTE,true,6],['colour',3,gl.UNSIGNED_BYTE,true,9],['part',1,gl.UNSIGNED_BYTE,false,12]
    ]){
      const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,type,normalized,14,offset);
    }
    const uniforms=Object.fromEntries(['eye','forward','rightward','upward','lens','opened'].map(key=>[key,gl.getUniformLocation(program,key)]));
    gl.enable(gl.DEPTH_TEST);
    return {count,uniforms,release(){gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
  } catch(error){gl.deleteBuffer(buffer);gl.deleteProgram(program);throw error;}
  finally{for(const shader of shaders)gl.deleteShader(shader);}
}

export async function attachWalk(host, options={}) {
  const section=node('section','r03-walk'),canvas=node('canvas','r03-walk-canvas'),status=node('p'),help=node('p');
  section.dir='auto';canvas.tabIndex=0;canvas.setAttribute('role','img');
  status.setAttribute('role','status');help.className='r03-walk-help';
  const bar=node('div','r03-walk-pad'),actions=node('div','r03-walk-actions');
  const sensitivity=node('select'),invert=node('input');invert.type='checkbox';
  const sensLabel=node('label'),invertLabel=node('label'),sensText=node('span'),invertText=node('span');
  for(const value of [.6,1,1.6]){const option=node('option');option.value=String(value);sensitivity.append(option);}
  sensitivity.value='1';sensLabel.append(sensText,sensitivity);invertLabel.append(invert,invertText);
  let lang=options.lang||'ar',x=-.45,y=-1.37,yaw=.12,pitch=-.085,nearest=null;
  let model,gl,active=true,loadId=0,frame=0,previous=0,touch=null,failed=false;
  let changes={drawerOpen:false,doorOpen:false,projectorOn:false,...options};
  const pressed=new Set(),events=new AbortController();
  const t=(ar,en)=>lang==='en'?en:ar;
  function button(id,callback){
    const b=node('button');b.type='button';b.dataset.roomWalk=id;b.onclick=callback;return b;
  }
  const close=button('close',()=>options.onClose?.());
  const inspect=button('inspect',()=>{if(nearest)options.onInspect?.(nearest);});
  const retry=button('retry',()=>load());
  const bindings={up:'forward',down:'back',left:'turn-left',right:'turn-right'};
  function move(dx,dy) {
    // Resolve each axis separately so that walking meets, then slides along, a desk or wall.
    if(openFloor(x+dx,y))x+=dx;
    if(openFloor(x,y+dy))y+=dy;
  }
  function apply(dt,key){
    const pace=1.25*dt;
    if(key==='turn-left')yaw-=1.35*dt;
    if(key==='turn-right')yaw+=1.35*dt;
    const f=(key==='forward'?1:key==='back'?-1:0)*pace, r=(key==='strafe-right'?1:key==='strafe-left'?-1:0)*pace;
    if(f||r)move(f*Math.sin(yaw)+r*Math.cos(yaw),f*Math.cos(yaw)-r*Math.sin(yaw));
  }
  const pads=Object.entries(bindings).map(([id,command])=>{
    const b=button(id,()=>{if(model){apply(.18,command);draw();}});
    bar.append(b);return b;
  });
  section.append(canvas,status,help,bar,actions);actions.append(inspect,sensLabel,invertLabel,retry,close);host.replaceChildren(section);

  function labels(){
    canvas.setAttribute('aria-label',t('منظور غرفة العرض. استخدم الأسهم للحركة والنظر.','Projection booth view. Use the arrow keys to walk and look.'));
    help.textContent=t('تقدّم وتراجع بالأزرار أو W وS. اسحب للنظر، أو استعمل سهمَي اليمين واليسار. اضغط E لفحص أقرب غرض أمامك.',
      'Step with the buttons or W and S. Drag to look, or turn with the arrow keys. Press E to inspect a nearby object in front of you.');
    const captions=lang==='en'?['Step forward','Step back','Turn left','Turn right']:['تقدّم','تراجع','استدر يسارًا','استدر يمينًا'];
    pads.forEach((b,i)=>b.textContent=captions[i]);
    close.textContent=t('عُد إلى نقاط الوقوف','Back to standing points');
    retry.textContent=t('أعد تحميل المجسّم','Reload model');sensText.textContent=t('حساسية النظر','Look sensitivity');
    invertText.textContent=t('اعكس محور النظر العمودي','Invert vertical look');
    for(const [i,o] of [...sensitivity.options].entries())o.textContent=(lang==='en'?['Low','Medium','High']:['منخفضة','متوسطة','مرتفعة'])[i];
    if(!model)inspect.textContent=t('افحص الغرض','Inspect object');
    status.textContent=failed?t('تعذّر رسم المجسّم. يمكنك متابعة الجولة من نقاط الوقوف.','The 3D view is unavailable. You can continue from the standing points.'):
      !model?t('يُحمَّل مجسّم الغرفة…','Loading the room model…'):'';
    retry.hidden=!failed;
  }
  function draw(){
    if(!active||!model||!gl||document.hidden)return;
    const w=Math.max(1,Math.round(canvas.clientWidth*(window.devicePixelRatio>1?1.3:1)));
    const h=Math.max(1,Math.round(w*9/16));
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    const eye=[x,y,1.53],sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),forward=[sy*cp,cy*cp,sp];
    const u=model.uniforms;
    gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.forward,forward);gl.uniform3f(u.rightward,cy,-sy,0);gl.uniform3f(u.upward,-sy*sp,-cy*sp,cp);
    gl.uniform3f(u.opened,+!!changes.drawerOpen,+!!changes.doorOpen,+!!changes.projectorOn);
    gl.uniform2f(u.lens,1.52*h/w,1.52);gl.clearColor(.09,.15,.20,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,model.count);
    canvas.dataset.pose=[x,y,yaw,pitch].map(n=>n.toFixed(3)).join(',');
    let choice=null,best=Infinity;
    for(const [id,[ax,ay,az]] of Object.entries(anchors)){
      const dx=ax-x,dy=ay-y,dz=az-eye[2],length=Math.hypot(dx,dy,dz);
      const alignment=(dx*forward[0]+dy*forward[1]+dz*forward[2])/length;
      const cost=length+.95*(1-alignment);
      if(length<2.05&&alignment>.61&&cost<best){choice=id;best=cost;}
    }
    nearest=choice;inspect.disabled=!choice;
    inspect.textContent=choice?t('افحص ','Inspect ')+t(...names[choice]):t('اقترب من غرض لفحصه','Move closer to inspect an object');
  }
  function stop(){
    pressed.clear();touch=null;previous=0;if(frame)cancelAnimationFrame(frame);frame=0;
  }
  function step(time){
    frame=0;if(!pressed.size||document.hidden||!model){previous=0;return;}
    const dt=previous?Math.min(.05,(time-previous)/1000):1/60;previous=time;
    for(const key of pressed)apply(dt,key);
    draw();frame=requestAnimationFrame(step);
  }
  const keys={ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',ArrowLeft:'turn-left',ArrowRight:'turn-right',KeyA:'strafe-left',KeyD:'strafe-right'};
  canvas.addEventListener('keydown',e=>{
    if(e.code==='Escape'){e.preventDefault();options.onClose?.();return;}
    if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)inspect.click();return;}
    if(!keys[e.code])return;
    e.preventDefault();
    const key=keys[e.code];
    if(!pressed.has(key)){apply(.045,key);draw();}
    pressed.add(key);if(!frame)frame=requestAnimationFrame(step);
  });
  canvas.addEventListener('keyup',e=>{if(keys[e.code]){e.preventDefault();pressed.delete(keys[e.code]);}});
  canvas.addEventListener('blur',stop);
  canvas.addEventListener('pointerdown',e=>{
    if(touch||!model)return;
    canvas.focus({preventScroll:true});touch={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!touch||touch.id!==e.pointerId)return;
    const s=Number(sensitivity.value)*.006;
    yaw+=(touch.x-e.clientX)*s;
    pitch=Math.max(-.75,Math.min(.75,pitch+(e.clientY-touch.y)*s*(invert.checked?-1:1)));
    touch.x=e.clientX;touch.y=e.clientY;draw();
  });
  canvas.addEventListener('lostpointercapture',()=>touch=null);
  document.addEventListener('visibilitychange',()=>{stop();draw();},{signal:events.signal});
  window.addEventListener('pagehide',stop,{signal:events.signal});
  const resize=new ResizeObserver(draw);resize.observe(canvas);
  async function load(){
    const id=++loadId;
    failed=false;retry.hidden=true;labels();
    try{
      gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power'});
      if(!gl||gl.isContextLost())throw Error('No WebGL');
      const response=await fetch(new URL('./art/booth.bin',import.meta.url),{signal:events.signal});
      if(!response.ok)throw Error('Missing mesh');
      const data=await response.arrayBuffer();if(!active||id!==loadId)return;
      model=build(gl,data);canvas.dataset.walkReady='true';labels();draw();
    }catch{
      if(!active||id!==loadId)return;
      failed=true;model=null;canvas.dataset.walkReady='false';inspect.disabled=true;labels();
    }
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();stop();loadId++;model=null;failed=true;inspect.disabled=true;canvas.dataset.walkReady='false';labels();
  });
  canvas.addEventListener('webglcontextrestored',()=>{if(active)load();});
  labels();inspect.disabled=true;await load();
  if(!model){active=false;resize.disconnect();events.abort();section.remove();return null;}
  return {
    update(data) {
      changes={...changes,...data};if(data.lang&&data.lang!==lang){lang=data.lang;labels();}
      draw();
    },
    destroy(){
      active=false;loadId++;stop();resize.disconnect();events.abort();model?.release();model=null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();section.remove();
    }
  };
}
