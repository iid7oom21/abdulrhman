const {test} = require('node:test');
const assert = require('node:assert/strict');
const rules = import('../raven/late-night/ink/apology-rules.js');

test('only the reader and actual witnesses gain the facts of an unread, misdelivered letter', async () => {
  const {newApologyPage, playApology} = await rules;
  const page = newApologyPage();
  const run = playApology(page);
  assert.equal(run.ending, 'wrong-unseen');
  assert.deepEqual(run.events.map(e => e.kind), ['placed', 'read', 'kept', 'spoken']);
  assert.deepEqual(run.knowledge.hala, {knows:null, read:null, saw:null});
  assert.deepEqual(run.knowledge.nadim.read, {step:2, intended:'hala'});
  assert.deepEqual(run.knowledge.nadim.saw, {step:4, target:'nadim'});
  Object.assign(page.choices, {relay:'aloud', witness:'both'});
  const informed = playApology(page);
  assert.equal(informed.ending, 'wrong-known');
  assert.deepEqual(informed.knowledge.hala, {knows:{step:3,via:'heard',from:'nadim',intended:'hala'},read:null,saw:{step:4,target:'nadim'}});
});

test('moving a closed letter or speaking before reading cannot transmit its contents', async () => {
  const {newApologyPage, playApology} = await rules;
  const page = newApologyPage();
  page.choices.relay = 'aloud';
  page.order = ['place','relay','read','apology'];
  assert.equal(playApology(page).events[1].kind,'name-unread');
  assert.equal(playApology(page).knowledge.hala.knows,null);
  page.choices.relay = 'pass';
  assert.equal(playApology(page).events[1].kind,'passed');
  assert.equal(playApology(page).knowledge.hala.knows,null);
  assert.equal(playApology(page).knowledge.nadim.read,null);
  page.choices.reader = 'hala';
  assert.deepEqual(playApology(page).knowledge.hala.read,{step:3,intended:'hala'});
});

test('witnessing the apology and knowing the name are independent even when events are reversed', async () => {
  const {newApologyPage, playApology} = await rules;
  const page = newApologyPage();
  Object.assign(page.choices,{target:'hala',reader:'hala',tray:'hala'});
  assert.equal(playApology(page).ending,'reached');
  page.order = ['apology','read','relay','place'];
  const unheard = playApology(page);
  assert.equal(unheard.ending,'heard-only');
  assert.deepEqual(unheard.events.map(e=>e.kind),['spoken','empty-tray','empty-counter','placed']);
  assert.equal(unheard.knowledge.hala.knows,null);
  assert.deepEqual(unheard.knowledge.hala.saw,{step:1,target:'hala'});
  page.choices.witness='both';
  page.choices.target='nadim';
  assert.equal(playApology(page).ending,'wrong-unread');
});

test('portable settings accept only four unique authored panels, valid choices and no injected facts or URLs', async () => {
  const {newApologyPage, validApologyPage, playApology} = await rules;
  assert.equal(validApologyPage(newApologyPage()), true);
  for (const edit of [
    p=>p.version=2, p=>p.url='x', p=>p.choices.relay='narrate', p=>delete p.choices.target,
    p=>p.order.push('read'), p=>p.order[1]='place', p=>p.choices.knowledge=true, p=>p.choices.reader='visitor',
    p=>p.order[2]='unused',p=>delete p.order[0],p=>p.choices=[],p=>p.order.bonus=true,
  ]) {
    const p = newApologyPage(); edit(p);
    assert.equal(validApologyPage(p),false);
    assert.throws(()=>playApology(p),TypeError);
  }
});

test('all configurable scenes derive each piece of knowledge exclusively from an observed earlier or current event', async () => {
  const {newApologyPage, panelIds, people, playApology} = await rules;
  const permutations = xs => xs.length ? xs.flatMap((x,i)=>permutations(xs.filter((_,j)=>i!==j)).map(rest=>[x,...rest])) : [[]];
  const endings = new Set();
  for (const order of permutations(panelIds)) for (const intended of people) for (const tray of people)
    for (const reader of people) for (const target of people) for (const relay of ['keep','pass','aloud']) for (const witness of ['alone','both']) {
      const page = newApologyPage();
      Object.assign(page,{order, choices:{intended,tray,reader,target,relay,witness}});
      const run = playApology(page);
      endings.add(run.ending);
      for (const id of people) {
        const memory = run.knowledge[id];
        if (memory.knows) {
          const event = run.events[memory.knows.step-1];
          assert.equal(event.intended, intended);
          if (event.kind === 'read') assert.equal(event.reader,id);
          else {
            assert.equal(event.kind,'told');
            assert.equal(event.to,id);
            const sourceRead = run.knowledge[event.from].read;
            assert.ok(sourceRead && sourceRead.step < event.step);
          }
        }
        if (memory.saw) assert.ok(run.events[memory.saw.step-1].witnesses.includes(id));
        if (memory.read) assert.equal(run.events[memory.read.step-1].reader,id);
      }
    }
  assert.equal(endings.size,5);
});

test('Arabic empty-tray captions agree with the reader independent of who holds the envelope', async () => {
  const {eventText} = await import('../raven/late-night/ink/apology-script.js');
  const ar = (value) => value;
  assert.match(eventText({kind:'empty-tray',reader:'nadim',holder:'hala'}, ar), /نديم يفتح درجه/);
  assert.match(eventText({kind:'empty-tray',reader:'hala',holder:'nadim'}, ar), /هالة تفتح درجها/);
});

test('changing witness attendance affects the handover through the witness’s own memory only', async () => {
  const {newApologyPage, people, witnessTake, otherWitnessCut} = await rules;
  const observed = new Set();
  for (const target of people) for (const intended of people) for (const relay of ['keep','aloud']) {
    const page = newApologyPage();
    Object.assign(page.choices,{target,intended,relay,tray:target,reader:target});
    const original = structuredClone(page);
    const absent = witnessTake(page), alternate = otherWitnessCut(page), present = witnessTake(alternate);
    assert.deepEqual(page,original);assert.deepEqual(otherWitnessCut(alternate),original);
    assert.deepEqual(present.run.events.slice(0,3),absent.run.events.slice(0,3));
    assert.equal(present.run.events[3].target,absent.run.events[3].target);
    assert.deepEqual(present.run.knowledge[target],absent.run.knowledge[target]);
    const other = present.person;
    assert.notEqual(other,target);
    assert.deepEqual(present.run.knowledge[other].knows,absent.run.knowledge[other].knows);
    assert.deepEqual(present.run.knowledge[other].read,absent.run.knowledge[other].read);
    assert.equal(absent.run.knowledge[other].saw,null);
    assert.deepEqual(present.run.knowledge[other].saw,{step:4,target});
    assert.equal(absent.followup,relay==='aloud'?'file-name':'ask-at-desk');
    assert.equal(present.followup,relay==='aloud'?(intended===target?'file-agreement':'request-review'):'file-hearing');
    observed.add(absent.followup);observed.add(present.followup);
  }
  assert.equal(observed.size,5);
});

test('all three briefs have multiple authored solutions, including who learned first and when', async () => {
  const {newApologyPage, playApology, briefMet, people, panelIds}=await rules;
  const solutions={reunite:0,overhear:0,'closed-pass':0};
  const permutations = xs => xs.length ? xs.flatMap((x,i)=>permutations(xs.filter((_,j)=>i!==j)).map(rest=>[x,...rest])) : [[]];
  for (const order of permutations(panelIds)) for(const intended of people) for(const target of people) for(const tray of people) for(const reader of people) for(const relay of ['keep','pass','aloud']) for(const witness of ['alone','both']){
    const page={version:1,order,choices:{intended,tray,reader,relay,target,witness}};
    const run=playApology(page);
    for(const id of Object.keys(solutions))if(briefMet(id,run))solutions[id]++;
  }
  for(const count of Object.values(solutions))assert.ok(count>1);
  const page=newApologyPage();Object.assign(page.choices,{witness:'both',relay:'aloud'});
  assert.equal(briefMet('overhear',playApology(page)),true);
  page.order=['place','read','apology','relay'];
  assert.equal(briefMet('overhear',playApology(page)),false);
  const legacy=JSON.parse(JSON.stringify(page));
  assert.deepEqual(playApology(legacy),playApology(page));
});
