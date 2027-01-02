// All mechanisms can be worked from the keyboard or with individual taps.
// These reducers have no timers. Visual and audible pulses read the same score.
export const devices = {
  wire: [
    ['وصّل الخطوط','Patch the lines'],
    ['اختر مقبسًا علويًا ثم شريكه السفلي. كوّن ثلاث وصلات.','Pick an upper socket and a lower partner. Make three connections.'],
    ['بطاقة الصيانة في الدفتر. مجموع كل زوج تسعة. اترك ٤ و٥.','Check the service tag. Each pair totals nine. Leave 4 and 5 free.'],
    ['انقر طرف السلك لفصله. ابدأ بالوصل من ١ إلى ٨، ثم أكمل بنفس القاعدة.','Tap a connected socket to unplug it. Start at 1 and 8, then apply the same rule.'],
    ['فيه تيار راجع. افحص مجموع كل زوج.','Feedback. Check the total of each pair.']
  ],
  balance:[
    ['وَزْن الفراغ','The weight of nothing'],
    ['اختر ثقلين لموازنة الحمولة. المؤشّر لازم يثبت في المنتصف.','Load two weights. Bring the needle back to the centre.'],
    ['افحص بطاقة الميزان. تحتاج ٣٧ كيلو تمامًا.','Check the tag. You need exactly 37 kg.'],
    ['حمّل ثقل ٢١ أولًا، ثم احسب الفرق. انقر الثقل مرّة ثانية لإزالته.','Load 21 first, then calculate the difference. Tap again to unload.'],
    ['الفرامل معلّقة. بدّل أحد الثقلين.','The brake is jammed. Swap one of the weights.']
  ],
  tiles:[
    ['مجرى الدخان','Smoke channel'],
    ['لفّ البلاط ليمرّ الدخان من أسفل اليسار إلى أعلى اليمين عبر كل القطع.','Rotate every tile into a single path from lower left to upper right.'],
    ['المجرى يبدأ أفقيًا. اللون النحاسي يبيّن الجزء المتصل بالفرن.','Start horizontally. Copper shows the pieces connected to the kiln.'],
    ['اصنع ثلاثة صفوف متصلة بشكل متعرج. ارفع المجرى من يمين الصف السفلي ويسار الأوسط.','Make three snaking rows. Turn upwards on the right of the bottom row and the left of the middle one.'],
    ['باقي منفذ يسرّب الدخان. تتبّع طرف النحاس.','There is still a leak. Follow the tip of the copper line.']
  ],
  road:[
    ['طريق لا يتكرّر','A one-way road'],
    ['تحرّك من الحافلة بين النقاط المتجاورة. مرّ بالبئر ثم العيادة ثم البرج.','Move between neighbouring stops. Reach the well, the clinic, then the tower.'],
    ['تجنّب الطرق المقطوعة. لا ترجع لنقطة مرّيت بها. تقدر تتراجع عن آخر نقلة.','Avoid closures. Never visit a junction twice. You can undo a step.'],
    ['من الحافلة اطلع مرتين ثم يمين للبئر. انزل مرتين ثم يمين للعيادة. دور على ممرّ شمال العيادة.','Go up twice and right to the well. Down twice and right to the clinic. Look for a route north of the clinic.'],
    ['المسار ما يوصل للجميع. ارجع خطوة أو ابدأ من الحافلة.','Not everyone can get through. Undo or start again at the bus.']
  ],
  splice:[
    ['رتّب شريط البث','Splice the tape'],
    ['انقر القصاصات بالترتيب. كل توقيت محفور من بداية البكرة.','Tap the strips in order. The notches count time from the start of the reel.'],
    ['القصاصة القصيرة تحت اللاصق كانت قبل جملة إيفلين الأولى.','The short strip under the adhesive came before Evelyn’s first line.'],
    ['رتّب من أقرب وقت للصفر حتّى آخر ثانية. انقر على قطعة مركّبة عشان تفكّها.','Sort by elapsed time starting nearest zero. Tap an assembled strip to remove it.'],
    ['البكرة تقفز إلى الوراء. راجع التوقيت.','The reel jumps backwards. Check the times.']
  ],
  dials:[
    ['مولّد الطوارئ','Backup generator'],
    ['كل ضغطة تقدّم مؤشّرين درجة واحدة. بعد الأربعة يرجع المؤشر للصفر.','Each switch advances two gauges one step. Four wraps to zero.'],
    ['القيم المطلوبة من اليسار ٢ ثم ٤ ثم ٣. المفتاح الثالث يحرّك الثالث والأول.','Left to right, aim for 2, 4, 3. The third switch moves the third and first dials.'],
    ['أعد الضبط. اضغط الأيسر ثلاث مرّات، الأوسط مرّة، ثم وازن الأيمن.','Reset. Turn the left dial three times, the middle once. Now balance the right.'],
    ['لا يثبت التيار. راجع المؤشرات الثلاثة.','Current unstable. Check all three gauges.']
  ],
  reverse:[
    ['اردد النبض','Return the pulse'],
    ['استقبل الإشارة، ثم المس المفاتيح بترتيب عكسي. ثلاث موجات.','Read the signal and play the keys in reverse. Three waves.'],
    ['ابدأ بآخر رقم مضيء. تقدر تعيد الإشارة من غير ما ينقص تقدّمك.','Start with the last lit number. Replay the signal without losing a wave.'],
    ['السطر العلوي ثابت. انقله من اليمين لليسار في السطر السفلي.','Read the top row from right to left into the row below.'],
    ['صدى متداخل. جرّب الموجة نفسها بالعكس.','Interference. Reverse this wave and try again.']
  ],
  dial:[
    ['حرّر المزلاج','Release the bolt'],
    ['اطلب أرقام الأمان الثلاثة بترتيبها في السجلّ. لا علاقة لترتيب المكالمات.','Dial the three safety numbers in register order, regardless of who you called first.'],
    ['تلقى السجل في الدفتر. المحطّة أولًا، ورشة الفخّار، ثم الحافلة.','Check your journal. Cable station, pottery, bus.'],
    ['خطّ المحطة ٢. الفخّار ٥. الحافلة ٧.','Cable station 2. Pottery 5. Bus 7.'],
    ['الخطّ مشغول. جرّب ترتيب السجل.','Busy. Check the printed order.']
  ]
}
export const weights=[21,8,14,25,16,11]
export const sounds=[[2,1,3],[1,3,2,2],[3,1,2,1,3,2]]
export const strips=[
  ['00:18','اكتمل إخلاء','Evacuation of'],
  ['00:03','تجربة','Drill'],
  ['00:36','الطريق السفلي آمن','The lower road is safe'],
  ['00:09','هنا إيفلين كارتر','This is Evelyn Carter'],
  ['00:27','غرايمور','Greymoor complete']
]
export const blocked=[0,7,15]
export const stops=[12,5,14,3]
export const need=[2,4,3]
export function start(id,round=0) {
  const values = {tiles:[12,5,10,6,5,3,5,10,6],road:[12],dials:[3,0,1]}[id] || []
  return {id,values,round,selected:0,attempts:0}
}
export const total = d => d.values.reduce((n,k)=>n+weights[k],0)
export function roadNext(path) {
  const last=path.at(-1), next=stops.find(id=>!path.includes(id))
  if (next===undefined) return []
  return Array.from({length:16},(_,k)=>k).filter(k=>
    Math.abs(last%4-k%4)+Math.abs((last>>2)-(k>>2))===1 && !path.includes(k) &&
    !blocked.includes(k) && (!stops.includes(k)||next===k))
}
// Cardinal pipe edges, clockwise from north. All tiles have exactly two ports.
export function pipeRun(tiles) {
  const attached=[]
  let at=6,edge=8
  while(at>=0 && at<9 && !attached.includes(at) && (tiles[at]&edge)){
    attached.push(at)
    const out=tiles[at]^edge
    if ((out===2 && at%3===2) || (out===8 && at%3===0)) {
      return {attached,complete:out===2 && at===2 && attached.length===9}
    }
    at+={1:-3,2:1,4:3,8:-1}[out]
    edge={1:4,2:8,4:1,8:2}[out]
  }
  return {attached,complete:false}
}
export function use(d,k) {
  const v=d.values
  switch (d.id) {
    case 'wire': {
      const i=v.findIndex(pair=>pair.includes(k))
      if (i>=0) {v.splice(i,1); d.selected=0}
      else if (k<5) d.selected=d.selected===k ? 0 : k
      else if (!d.selected) return ['اختر مقبسًا علويًا أولًا.','Select an upper socket first.']
      else if (v.length===3) return ['افصل سلكًا أولًا.','Unplug a lead first.']
      else { v.push([d.selected,k]); d.selected=0 }
      break
    }
    case 'balance':
      if (v.includes(k)) v.splice(v.indexOf(k),1)
      else if (v.length<2) v.push(k)
      else return ['انقر وزنًا مركّبًا لإزالته.','Tap a loaded weight to remove it.']
      break
    case 'tiles': v[k]=((v[k]<<1) & 15) | (v[k]>>3); break
    case 'road':
      if (v.at(-1)===k && v.length>1) v.pop()
      else if (roadNext(v).includes(k)) v.push(k)
      else return ['اختر نقطة مضيئة بجانبك.','Pick a lit, adjacent stop.']
      break
    case 'splice': if(v.includes(k)) v.splice(v.indexOf(k),1); else v.push(k); break
    case 'dials': v[k]=(v[k]+1)%5;v[(k+1)%3]=(v[(k+1)%3]+1)%5;break
    case 'reverse':
    case 'dial':
      if(v.length<(d.id==='dial'?3:sounds[d.round].length)) v.push(k)
      else return ['أكّد أو تراجع عن آخر رقم.','Confirm or undo the last number.']
      break
  }
}
export function solved(d) {
  const v=d.values
  switch(d.id) {
    case 'wire':return v.length===3&&v.every(([a,b])=>a!==4&&a+b===9)
    case 'balance':return v.length===2&&total(d)===37
    case 'tiles': return pipeRun(v).complete
    case 'road':return v.at(-1)===3 && stops.every(k=>v.includes(k))
    case 'splice':return v.length===strips.length && v.every((k,i)=>!i||strips[v[i-1]][0]<strips[k][0])
    case 'dials':return need.every((n,k)=>v[k]===n)
    case 'reverse':return v.join('')===sounds[d.round].slice().reverse().join('')
    case 'dial':return v.join('')==='257'
    default:return false
  }
}
export function validDraft(d,id) {
  const is=(a,min,max)=>Number.isInteger(a)&&a>=min&&a<=max
  if(!d||d.id!==id||!is(d.round,0,id==='reverse'?2:0)||!Array.isArray(d.values)||!is(d.attempts,0,10000)||!is(d.selected,0,4))return false
  const v=d.values, unique=list=>new Set(list).size===list.length
  switch(id){
    case 'wire':return v.length<=3 && v.every(p=>Array.isArray(p)&&p.length===2&&is(p[0],1,4)&&is(p[1],5,8))&&unique(v.flat())&&!v.flat().includes(d.selected)
    case 'tiles':return v.length===9 && v.every((n,k)=>([0,3,5,8].includes(k)?[3,6,9,12]:[5,10]).includes(n))
    case 'balance':return unique(v)&&v.length<=2&&v.every(n=>is(n,0,5))
    case 'road':return v[0]===12&&v.length<=16&&v.every((n,i)=>!i||roadNext(v.slice(0,i)).includes(n))
    case 'splice':return unique(v)&&v.length<=5&&v.every(n=>is(n,0,4))
    case 'dials':return v.length===3&&v.every(n=>is(n,0,4))
    case 'reverse':return v.length<=sounds[d.round].length&&v.every(n=>is(n,1,3))
    case 'dial':return v.length<=3&&v.every(n=>is(n,0,9))
    default:return false
  }
}
