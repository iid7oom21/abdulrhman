import {CASES} from '../cases/catalog.js';
import {films} from '../shorts/catalog.js';
import {names} from '../../arcade/labels.js';
import {games} from '../../arcade/catalog.js';
import {el,p,title,note,stamp,group,row,card,grid,button,link,field,input,select,status,actions} from './ui.js';

const captions = [
  ['Cut to Black','Three shots. Twenty seconds. Cut whatever lets the tension slip.'],
  ['Three Seconds Missing','Put the whispers in order. There’s a warning buried in those three seconds.'],
  ['In the Margin','Pass the lamp over the document. Another hand has left a trace.'],
  ['Night Shift','Two minutes in the guard booth. Keep one eye on the door log.'],
  ['The Light Table','Two pictures of the corridor. Three details put them at different times.'],
  ['A Witness Angle','See it through two pairs of eyes. Which witness left something out on purpose?'],
  ['Light on the Platform','Watch for flashes across the tracks. They point to another file.'],
  ['Archive Mail','Pull a letter from the shelf. There’s a case folded inside.'],
  ['Three Threads','Six cards, three lengths of string. Trace the bag’s journey.'],
  ['The Late Platform','Two minutes on the platform. Three choices decide where the scene ends.'],
  ['Strike That Line','Trim the phone call until silence sounds like a threat.'],
  ['Three Minutes Short','A receipt, a camera and a witness. One of them tells an impossible story.'],
  ['When the Score Stops','Cut the music at the right moment. Leave only the sound of the key.'],
  ['On the Other Side','Five snap judgments. Can you back them up with what you saw?'],
  ['The Wait','Reorder four silent frames. Turn an escape into a vigil.'],
  ['Under the Lens','Magnify all four corners of the office. One object arrived after the photograph.'],
  ['Three Questions','A stand-alone interview with Younes or Claire. Make three questions count.'],
  ['Rain Courier','Cross three stops before the post office closes. Find the letter that ran late.'],
  ['Opening Shot','Pick one of three openings. See what the director makes of your choice.'],
  ['Silent Witness','Match the rain, the door and the footsteps to points on the recording map.'],
  ['The Fourth Signature','Match the stroke to the impression on the page. A note waits in the safe.'],
  ['The Price of a Scene','Every clue costs time. Close the case in as few jumps as possible.'],
  ['An Ear for Trouble','Listen to the pair of tones. Isolate the frequency that doesn’t belong.'],
  ['Theory Book','Write down your first suspicion. Come back later to see what changed.'],
  ['Investigator Rank','Follow the trail from newcomer to keeper of the archive.']
];
const hooks = [
  'Turn the room a quarter turn. A wall becomes the floor on your way out.',
  'The ground is gone. Cast shadows and use them as stepping stones.',
  'Line up the fragments from just the right angle and a door takes shape.',
  'A tiny city sleeps in the drawer. Move the stationery to change its streets.',
  'Watch the lift itself. The numbers won’t tell you where to stop.',
  'The walls breathe in and out. Cross while the passage is wide.',
  'Draw a bridge in a single stroke. Your ink has to last.',
  'What you erase from this room will be missing from the next.',
  'Shrink to slip through a crack, grow to shift a weight. Count your changes.',
  'Guide your reflection through passages that only exist behind the glass.',
  'Record a run. On the next attempt, work with your former self.',
  'See the future before you act. Stay the course or change your mind.',
  'Every step moves the clock. Stand still and take your time.',
  'Send one object back in time. The rest of the world moves on.',
  'Plant a tree in the past. Cross its trunk in the future.',
  'The day repeats and gets shorter. Only what you learn survives.',
  'Pay for tools with time. Leave enough to get out.',
  'Leave yourself a note that changes the choices in the next scene.',
  'The clocks disagree. Read the room to find the hour.',
  'Begin in the wreckage. Walk back through the chain of causes.',
  'Slide the parking bays into place and drive out.',
  'A fragile parcel and no brakes. Let the road surface slow you down.',
  'Reverse polarity to cling to the ceiling or spring sideways.',
  'Drive one course while your shadow follows another.',
  'Risk the shortcut or spend more fuel taking the long way round.',
  'Each turn shifts the weight of the crates on your truck.',
  'Lead a convoy over bridges. Leave the last car room on the bends.',
  'Build a car from what’s left in the yard and put it to the test.',
  'Trim the sails. The current is your only engine.',
  'Two trains share a track. Time their stops so they can pass.',
  'Balance the cups and plates. Cross the majlis with a steady hand.',
  'Tend the coals and time each addition to the coffee pot.',
  'Pick a campsite, divide the work and serve dinner before dark.',
  'Match the constellations in a notebook to sites on an imaginary map.',
  'Hear a few bars. Find the tape among the sleeves and customer hints.',
  'Fill the late orders as shelves change and deliveries arrive.',
  'Listen for what matters to each customer before naming your price.',
  'Rebuild the street from accounts that never quite agree.',
  'Build a cart and race it around the neighbourhood bends.',
  'Ride the currents, collect markers and guide the falcon home.',
  'Each win adds a layer to the score. Your route writes the music.',
  'The floor appears on the beat. Listen for the pattern before you step.',
  'Bring the city into the score, one building at a time.',
  'Answer the other player’s rhythm with a phrase of your own.',
  'Gather the sounds. Silence them in sequence to open the exit.',
  'Sketch a waveform. Send a ball across the hills it makes.',
  'Give a customer the sound of a street after rain.',
  'Each instrument extends the bridge. Too many crowd the crossing.',
  'Hear the gap in a melody. Search the room for its missing note.',
  'Cue lights, scenery and instruments for your own live production.',
  'Check each visitor against the tenants’ register before opening the door.',
  'Small signs repeat and change. Decide when to get off the train.',
  'Set the table. Each round brings a chair you never put there.',
  'Mark your route. The rooms move, taking your marks with them.',
  'Something changes every time you look away. Catch it before the third shift.',
  'Return lost property to visitors who sometimes remember the future.',
  'Carry out repairs. Know when the instructions contradict the evidence.',
  'Your shadow falls behind. Then it points to something you missed.',
  'The announcer predicts your next move. Prove the radio wrong.',
  'Rearrange the room after each visit until you know who keeps coming back.',
  'Place guests with conflicting needs on opposite sides of a fragile wall.',
  'Plan the cooking order. One burner has to serve the whole restaurant.',
  'Balance a moving neighbourhood on a giant creature’s back.',
  'Read the details of each dream and deliver it to its sleeper.',
  'Sort the shelves and open shortcuts before the readers arrive.',
  'Swap parts and test the robot. Some faults turn out to be gifts.',
  'Share a limited supply of rain, wind and sun among imaginary crops.',
  'Guide airships into port as the islands drift.',
  'Arrange exhibits that change each other, from clocks to living paintings.',
  'Cue the curtain, the scenery and the cast. Fix mistakes in full view.',
  'One can see the map. The other can move. Talk each other through it.',
  'Decide together what to leave behind. There’s only one bag.',
  'Kitchen duties rotate every thirty seconds. Orders never stop.',
  'Give your team a place to guess in five strokes or fewer.',
  'One player sets the rule. The others infer it from examples.',
  'Bid for sealed boxes. Every bidder has a different clue.',
  'Pick bridge pieces in secret. Will they meet when you reveal them?',
  'Get the creature on camera. It freezes the instant anyone looks.',
  'Add three words each. The story sets your next challenge.',
  'Two players, one robot. Guide its arms without dropping the cargo.',
  'The button changes every round. Watch the demonstration carefully.',
  'Stack awkward shapes against a changing wind.',
  'Collect shapes and watch for a sudden change of forbidden colour.',
  'One throw. Bounce the ball across as many targets as you can.',
  'Fit the odd shapes into your bag before departure.',
  'Look past the illusion. Spot the object that doesn’t belong.',
  'Measure out the water while each vessel leaks at its own rate.',
  'Place a handful of pieces to set off a chain reaction.',
  'Collect points as the shore crumbles. Know when to turn back.',
  'Each tile changes the length or direction of your next step.',
  'Follow the raven. Each fork in its path changes the ending.',
  'Step inside a painting. Bring back something that changes the room.',
  'Draw streets out of the dark until they meet and reveal the city.',
  'Choose a raindrop on the window and enter the memory reflected there.',
  'Every finished game leaves a mark on your RAVEN statue.',
  'Pull back either wing to see a place at peace or in ruins.',
  'Doors and objects carry you from scene to scene in one continuous shot.',
  'Move the cover art to reveal the scenes hidden inside the song.',
  'Win back one colour at a time. Each brings a new way to play.',
  'Arrange souvenirs from earlier games to stage the final reveal.'
];

export function bilingual(root,api) {
  const cases = CASES.map((c,i)=>[c.title,c.desc,...captions[i],'#case-'+c.id]);
  const arcade = games.map((g,i)=>[g.title,g.description,names[i],hooks[i],'../arcade/#'+g.id]);
  const filter=select(['الملفات · 25','الأركيد · 100','الكل · 125']);
  const search=input('search',{placeholder:'اسم أو وصف · Search'}),result=group('pages'),count=status();
  const normalize=s=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/[ً-ْ]/g,'').trim();
  const list=()=>[cases,arcade,cases.concat(arcade)][+filter.value].filter(entry=>
    normalize(entry.slice(0,4).join(' ')).includes(normalize(search.value)));
  let page=1;
  const more=button('عرض المزيد',()=>{page++;show();api.done()});
  const download=actions(api).exportText('تنزيل النتائج باللغتين','raven-notes.txt',()=>list().map(e=>e.slice(0,4).join('\n')).join('\n\n'));
  function show() {
    const found=list();
    count.textContent=found.length+' نتيجة';
    more.hidden=found.length<=page*8;download.disabled=!found.length;
    result.replaceChildren(...found.slice(0,page*8).map(([a,d,b,t,url])=>group('pair',
      el('article',{dir:'rtl',lang:'ar'},title(link(a,url)),p(d)),
      el('article',{dir:'ltr',lang:'en'},title(b),p(t)))));
  }
  filter.onchange=search.oninput=()=>{page=1;show()};
  root.append(grid(field('المجموعة',filter),field('بحث بالعربية والإنجليزية',search)),row(count,download),result,row(more));
  show();
}

export function report(root,api) {
  const metrics=api.metrics(),when=new Date();
  const current=when.getFullYear()+'-'+String(when.getMonth()+1).padStart(2,'0');
  const months=[...new Set([current,...Object.keys(metrics).filter(s=>/^\d{4}-(0[1-9]|1[012])$/.test(s))])].sort().reverse();
  const selectMonth=select(months),view=group('pages');
  const groups=[['case','القضايا',CASES],['short','المقاطع',films],['cmd','أوامر المحطة',[]],['entry','ليالي الطريق وملفات الظل',[]]];
  let reportText;
  function render() {
    const month=months[+selectMonth.value],rows=Object.entries(metrics[month]||{});
    const lines=['RAVEN / '+month,'إحصاءات هذا المتصفح فقط'];
    view.replaceChildren(...groups.map(([groupName,category,items])=>{
      const list=[];
      for(const [key,entry] of rows) {
        const [prefix,id]=key.split('-');
        if(prefix!==groupName||!Number.isInteger(entry?.opens)||entry.opens<=0||!Number.isInteger(entry.done))continue;
        if(groupName==='cmd'?!/^(HELP|EYE|TRACE|NIGHT|ARCHIVE|MEMO|WALL|WEEK|FILES|CLEAR|RAVEN|PLAY 1|OTHER)$/.test(id):!/^\d{1,3}$/.test(id))continue;
        const label=items.find(x=>String(x.id)===id)?.title||id;
        const done=Math.max(0,Math.min(entry.done,entry.opens)),rate=done/entry.opens;
        list.push({label,rate,result:label+'   ·   '+done+' / '+entry.opens+'   ·   '+(100*rate).toFixed(1)+'%'});
      }
      list.sort((a,b)=>b.rate-a.rate);
      lines.push('',category,...list.map(x=>x.result));
      if(!list.length)return card(title(category),note('لا بيانات لهذا الشهر'));
      const best=list.filter(x=>x.rate===list[0].rate).map(x=>x.label);
      return card(title(category),stamp(list[0].rate?'الأعلى   ·   '+best.join('، '):'لم يكتمل أي نشاط'),
        list.map(x=>group('rate',p(x.result),el('meter',{min:0,max:1,value:x.rate,'aria-label':x.label}))));
    }));
    reportText=lines.join('\n');
  }
  selectMonth.onchange=render;
  root.append(note('نشاط هذا المتصفح فقط. الإكمال ÷ مرات الفتح، وللأوامر التنفيذ المقبول ÷ المحاولات. تتساوى المراتب عند تطابق النسبة.'),
    row(field('الشهر',selectMonth),actions(api).exportText('تنزيل التقرير المحلي','raven-month.txt',()=>reportText)),view);
  render();
}
