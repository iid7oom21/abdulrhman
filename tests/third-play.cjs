// CHROMIUM_PATH=/usr/bin/chromium node --test tests/third-play.cjs
// Plays all fifty files of volume 03 to a win, in the live shell, the way a visitor would.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,expect}=require('playwright/test');
const root=resolve(__dirname,'..');
const mount='http://127.0.0.1/abdulrhman/';

test('every file of volume 03 can be won',async t=>{
  const {items}=await import(pathToFileURL(resolve(root,'raven/dispatch/third/catalog.js')));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u=route.request().url();
    if(!u.startsWith(mount))return route.abort();
    const name=new URL(u).pathname.slice(new URL(mount).pathname.length);
    return route.fulfill({path:resolve(root,name,name.endsWith('/')?'index.html':'')}).catch(()=>route.abort());
  });
  const frame=page.frameLocator('#site-content'),el=s=>frame.locator(s);
  const inside=(fn,arg)=>el('.wave-third').evaluate(fn,arg);
  const press=name=>el('.w-controls').getByRole('button',{name,exact:true}).click();
  const slide=(n,value)=>el('.w-controls input[type=range]').nth(n).evaluate((i,v)=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},value);
  const inOrder=async parts=>{for(const p of parts)await el('.v-seq').getByRole('button',{name:p,exact:true}).click()};
  const solved=()=>el('.w-answer').evaluate(n=>n.classList.contains('solved'));
  const play={
    201:()=>el('.v-lines button').nth(2).click(),
    202:async()=>{for(const i of [1,2,3])await el('.v-qa button').nth(i).click();await press('الفاعل: المصوّر')},
    203:()=>inOrder(['صُبّت القهوة','التُقطت الصورة','انطفأت لوحة المحل','أُرسلت رسالة «وصلت»','وصلت الدورية']),
    204:()=>press('صاحب العيّنة الثانية'),
    205:async()=>{for(const i of [0,1,2])await el('.v-people button').nth(i).click();await press('اتهم من بقي')},
    206:()=>press('١١:٣١'),207:()=>press('مع عمر'),208:()=>press('٢٥٠ ريالًا'),209:()=>press('تسقط: أبكر وصول ممكن ٩:٥٤'),
    210:async()=>{for(const [r,i] of [[0,1],[1,2],[2,0]])await el(`.v-row [data-r="${r}"][data-i="${i}"]`).click();await press('قدّم الخلاصة')},
    211:async()=>{for(let i=0;i<4&&!await solved();i++)await el('.v-prints button').nth(i).click()},
    212:()=>press('٧١٤'),
    213:async()=>{await slide(0,30);await press('ثبّت القراءة')},
    214:async()=>{for(const [i,v] of [24,15,12].entries())await slide(i,v);await press('افتح الخزنة')},
    215:async()=>{await slide(0,3);await expect(el('.v-plain')).toHaveText('الموعد عند الجسر بعد العشاء');await press('اعتمد النص')},
    216:()=>press('RUN'),
    217:()=>inOrder(['سلّم الحقيبة','عند الباب الجنوبي','قبل أذان الفجر','ولا تنتظر','أحدًا بعدها']),
    218:()=>press('١٨٠ سم'),
    // Only the ear's own hint, higher or lower, is used.
    219:async()=>{let lo=300,hi=800;for(let i=0;i<12&&!await solved();i++){const v=Math.round((lo+hi)/2);await slide(0,v);await press('ثبّت');
      if((await el('.w-answer').textContent()).includes('أعلى'))hi=v;else lo=v}},
    220:async()=>{for(const k of ['clock','folders','moon'])await el(`.v-desk`).nth(1).locator(`[data-k="${k}"]`).click()},
    // Breadth-first walk over the rules the page itself exports.
    231:async()=>{
      const way=await inside(async()=>{
        const {tail}=await import('./third/field.js');let line=[{me:tail.start,way:[]}];
        for(let t=1;t<tail.path.length;t++){const next=new Map();
          for(const n of line)for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const me=[n.me[0]+dx,n.me[1]+dy];
            if(me[0]<0||me[1]<0||me[0]>=tail.w||me[1]>=tail.h||tail.judge(me,t))continue;next.set(me.join(),{me,way:[...n.way,me[0]+me[1]*tail.w]})}
          line=[...next.values()]}
        return line[0].way});
      for(const i of way)await el('.v-grid>button').nth(i).click()},
    232:async()=>{
      const on=await el('.v-grid>button').evaluateAll(b=>b.map(x=>x.getAttribute('aria-pressed')==='true'));
      for(let m=0;m<512;m++){const s=[...on];for(let i=0;i<9;i++)if(m>>i&1)for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=i%3+dx,y=(i/3|0)+dy;if(x>=0&&x<3&&y>=0&&y<3)s[x+y*3]=!s[x+y*3]}
        if(s.every(Boolean)){for(let i=0;i<9;i++)if(m>>i&1)await el('.v-grid>button').nth(i).click();return}}},
    // Reads the picture as it is drawn, then walks only while the beam stays clear to the next pillar.
    233:()=>inside(async box=>{
      const c=box.querySelector('canvas').getContext('2d'),arc=c.arc,grad=c.createLinearGradient;let x=30,light=360,before=360;
      c.arc=function(a,...r){x=a;return arc.call(this,a,...r)};c.createLinearGradient=function(a,...r){before=light;light=a+62;return grad.call(this,a,...r)};
      const b=box.querySelector('.v-hold'),go=v=>b.dispatchEvent(new PointerEvent(v?'pointerdown':'pointerup',{bubbles:true}));
      const covers=[150,330,510],hid=p=>covers.some(a=>p>=a+4&&p<=a+38);let walking=false;
      for(const end=performance.now()+45000;performance.now()<end;){
        await new Promise(requestAnimationFrame);
        if(box.querySelector('.w-answer').classList.contains('solved'))return go(false);
        if(walking){if(hid(x)&&x>stop){go(walking=false)}continue}
        const s=Math.max(-1,Math.min(1,(light-360)/310));let phase=Math.asin(s);if(light<before)phase=Math.PI-phase;
        let p=x,ok=true,time=0;const left=covers.filter(a=>a+4>x+20)[0]??692;
        while(p<left+4&&p<692){p+=95*.02;time+=.02;const l=360+310*Math.sin(phase+time*.85);if(!covers.some(a=>p>=a&&p<=a+44)&&p>40&&Math.abs(p-l)<84){ok=false;break}}
        if(ok){var stop=left;go(walking=true)}
      }}),
    234:()=>inside(async box=>{const pad=box.querySelector('.v-brake'),hit=()=>pad.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));hit();
      while(!box.querySelector('.w-answer').classList.contains('solved')){await new Promise(requestAnimationFrame);if(pad.classList.contains('stop'))hit()}}),
    235:()=>inside(async box=>{const z=box.querySelector('.v-bar i'),m=box.querySelector('.v-bar b'),b=box.querySelector('.w-controls button');
      while(!b.disabled){await new Promise(requestAnimationFrame);const l=parseFloat(z.style.left),w=parseFloat(z.style.width),p=parseFloat(m.style.left);if(p>l+w*.2&&p<l+w*.8)b.click()}}),
    236:async()=>{
      const seen=await el('.v-desk').evaluate(d=>{const h=d.querySelector('path[stroke-width="3"][stroke="#e9dcc3"]').getAttribute('d').match(/L([\d.]+) ([\d.]+)/);
        let hour=Math.round(Math.atan2(h[1]-270,45-h[2])/(Math.PI/6));if(hour<=0)hour+=12;
        return {hour,folders:d.querySelectorAll('rect[height="8"]').length,cup:+d.querySelector('rect[width="16"]').getAttribute('x')<160?'اليسار':'اليمين'}});
      const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
      await expect(el('.v-note')).toContainText('العقرب',{timeout:12000});await press(ar(seen.hour));await press(ar(seen.folders));await press(seen.cup)},
    237:async()=>{
      const [a,b]=await inside(box=>{const [c,f]=box.querySelectorAll('.w-controls input'),m=box.querySelector('meter');let best=[0];
        const set=(i,v)=>{i.value=v;i.dispatchEvent(new Event('input'))};
        for(let x=88;x<=108;x+=.5)for(let y=-50;y<=50;y+=10){set(c,x);set(f,y);if(m.value>best[0])best=[m.value,x,y]}
        return best.slice(1)});
      await slide(0,a);await slide(1,b);await press('دوّن الرسالة')},
    238:async()=>{for(const [c,n] of [['يمين',2],['أسفل',2],['يمين',2],['أعلى',2],['يمين',2],['أسفل',6]])for(let i=0;i<n;i++)await press(c)},
    239:async()=>{const i=await el('.v-cases button').evaluateAll(b=>b.findIndex(x=>x.classList.contains('on')));
      await expect(el('.v-left')).toHaveText('أين المفتاح؟',{timeout:12000});await page.waitForTimeout(600);await el('.v-cases button').nth(i).click()},
    240:async()=>{const w=await el('.v-wires button').evaluateAll(b=>b.map(x=>x.textContent.trim().split(' ')[1]));
      const reds=w.map((c,i)=>c==='أحمر'?i:-1).filter(i=>i>=0);
      await el('.v-wires button').nth(reds.length>1?reds.at(-1):w[4]==='أبيض'?0:!w.includes('أزرق')?2:1).click()},
    241:()=>press('انسخ البرومبت'),
    242:async()=>{for(const x of ['باب يُفتح','يد على المقبض','وجه في العتمة']){await el('.v-add input[maxlength]').fill(x);await el('.v-add button').click()}await expect(el('.v-shots li')).toHaveCount(3)},
    243:async()=>{await el('.v-write textarea').fill('وصل الظرف قبل موعده بيوم كامل.');await press('اعتمد البذرة')},
    244:async()=>{for(let i=0;i<6;i++)await el(`.v-fair [data-i="${i}"][data-v="1"]`).click()},
    245:async()=>{for(let i=0;i<9;i++)await el('.v-brake').click()},
    246:()=>press('اعتمد الزوج'),
    247:async()=>{await el('.v-write textarea').fill('جلس أحدهم أمام الباب ولم يطرقه.');await press('شغّل المُلقّن');await expect(el('.w-answer')).toHaveClass(/solved/,{timeout:12000})},
    248:async()=>{for(const [i,n] of ['سالم','هند','نواف'].entries())await el('.v-matrix input').nth(i).fill(n);for(let i=0;i<3;i++)await el('.v-matrix .v-row').nth(1).locator('button').nth(i).click();await press('استخلص')},
    249:()=>el('.v-write textarea').fill('كلمة '.repeat(52)),
    250:()=>expect(el('.v-tower a.lit')).toHaveCount(49)
  };
  for(let id=221;id<=230;id++)play[id]=async()=>{
    for(let i=0;i<3;i++)await press('اللقطة التالية');
    const right=await inside(async(_,n)=>{const {scenes}=await import('./third/board.js');return scenes[n][5]},id-221);
    await el('.v-ask button').nth(right).click();
  };
  for(const {id,title} of items)await t.test(id+' '+title,async()=>{
    await page.goto('about:blank');await page.goto(mount+'raven/dispatch/#entry-'+id);
    await expect(el('.wave-third .ws')).toBeVisible();
    await play[id]();
    await expect(el('.w-answer')).toHaveClass(/solved/);
    await expect(el('.wave-bar bdi')).toContainText('✓');
    assert.deepEqual(errors.splice(0),[]);
  });
});
