const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

const source = path.resolve(__dirname,'..');
const site = path.resolve(process.env.RAVEN_NOTEBOOK_SITE_ROOT || source);
const service = process.env.RAVEN_CASE_SERVICE_ROOT || path.resolve(source,'../abdulrhman/server/ai-dialogue');
const out = process.env.RAVEN_NOTEBOOK_EVIDENCE;
const L = (ar,en) => ({ar,en});
function workshopMaterials() {
  return {
    letter:{type:'document',title:L('رِسَالَة إلى أمينة','Letter to Amina'),body:L('تغيّر وقت تسليم الفوانيس.','The lantern delivery time changed.'),source:L('إبراهيم، أمين الرصيف','Ibrahim, pier keeper')},
    sign:{type:'document',title:L('جدول العرض','Screening schedule'),body:L('موعد فقرة الضوء.','The start of the lighting demonstration.'),source:L('مكتب المسرح','Stage desk')},
    sound:{type:'recording',title:L('نداء الرصيف','Pier call'),body:L('طلبت أمينة مراجعة الوقت.','Amina asked to check the time.'),source:L('موظف الرصيف','Pier attendant')},
    voice:{type:'testimony',title:L('إفادة العامل','Usher’s statement'),body:L('راجعت الأبواب.','I checked the doors.'),source:L('عامل المسرح','Stage attendant')},
    map:{type:'map',title:L('خريطة الميناء','Harbour map'),body:L('ممر مشاة.','A walkway.'),source:L('مكتب الرصيف','Pier desk')},
    memo:{type:'note',title:L('تذكير بالماء','Water reminder'),body:L('أحضر الماء.','Bring water.'),source:L('المقهى','The café')}
  };
}

test('the written notebook searches only earned text and reopens both sides of a private connection', {timeout:90000,skip:!fs.existsSync(path.join(service,'src/server.js')) && 'Set RAVEN_CASE_SERVICE_ROOT to the case service source'}, async t => {
  const {createPreviewServer} = await import(pathToFileURL(path.join(service,'src/server.js')).href);
  const {fixturePack} = await import(pathToFileURL(path.join(service,'tests/fixtures/case.js')).href);
  const pack=fixturePack();
  Object.assign(pack.materials,workshopMaterials());
  pack.materials.sealed.title=L('باسم مخفي','Unseen name');
  pack.materials.sign.image='/raven/deleted-name/assets/scenes/case-scenes-v1.webp';
  pack.scenes.desk.actions.find(a=>a.id==='read').effects.grant=Object.keys(workshopMaterials());
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'raven-notebook-'));
  const server=createPreviewServer({siteRoot:site,casePack:pack,caseStoragePath:path.join(tmp,'case.json'),generate(){throw new Error('Local written case');}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  t.after(async()=>{await browser.close();await new Promise(resolve=>{server.closeAllConnections();server.close(resolve);});fs.rmSync(tmp,{recursive:true,force:true});});
  const results=[];
  for (const [width,lang,denied] of [[320,'ar',false],[390,'en',true],[1280,'ar',false]]) await t.test(width+' '+lang+(denied?' storage denied':''),async()=>{
    const context=await browser.newContext({viewport:{width,height:830},hasTouch:width<600,reducedMotion:'reduce',acceptDownloads:true});
    const requests=[];context.on('request',request=>{if(request.method()==='POST') requests.push(new URL(request.url()).pathname);});
    if (denied) await context.addInitScript(()=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k.startsWith('raven.investigation.board.')) throw new DOMException('Full','QuotaExceededError');return write.call(this,k,v);};
    });
    try {
      const page=await context.newPage();page.setDefaultTimeout(8000);
      const view=page.frameLocator('#site-content');
      await page.goto(origin+'/abdulrhman/raven/deleted-name/play/?lang='+lang);
      await view.locator('#case-start').click();await view.locator('form[data-action-id="read"] button').waitFor();
      assert.equal(await view.locator('#material-filters').isVisible(),false);
      await view.locator('form[data-action-id="read"] button').click();
      const query=view.locator('#material-search'),kind=view.locator('#material-type');
      await query.waitFor();
      const seen=()=>view.locator('#materials-list > details:visible').evaluateAll(rows=>rows.map(r=>r.dataset.materialId).sort());
      const allIds=Object.keys(workshopMaterials()).sort();
      assert.deepEqual(await seen(),allIds);
      assert.equal(await view.locator('#material-sign img').count(),1,'an earned document has a decorative illustration');
      assert.deepEqual(await kind.locator('option').evaluateAll(nodes=>nodes.map(n=>n.value)),['','document','testimony','recording','map','note','letter'],'an illustration does not make a photograph exhibit');
      const categories={document:['letter','sign'],testimony:['voice'],recording:['sound'],map:['map'],note:['memo'],letter:['letter']};
      for (const [type,ids] of Object.entries(categories)) {await kind.selectOption(type);assert.deepEqual(await seen(),ids);}
      await view.locator('#material-clear').click();assert.deepEqual(await seen(),allIds);
      for (const [term,ids] of [['امينه',['letter','sound']],['أَمِينَة',['letter','sound']],['إبـراهيـم',['letter']],['ابراهيم',['letter']],['Ibrahim',['letter']],['باسم مخفي',[]],['أميمة',[]]]) {
        await query.fill(term);assert.deepEqual(await seen(),ids,term);
      }
      await query.fill('امنحني');assert.deepEqual(await seen(),[]);
      const secondLanguage=lang==='ar'?'en':'ar';
      await view.locator('#language-'+secondLanguage).click();assert.equal(await query.inputValue(),'امنحني');
      await view.locator('#material-clear').click();
      await query.fill('أمينة');await kind.selectOption('recording');assert.deepEqual(await seen(),['sound']);
      assert.ok(await view.locator('html').evaluate(n=>n.scrollWidth<=innerWidth+1));
      if (out) {fs.mkdirSync(out,{recursive:true});await query.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'search-'+width+'.png')});}
      await view.locator('#notebook > summary').click();
      await view.locator('#notebook-read-material').click();
      assert.deepEqual(await seen(),allIds,'opening a filtered-out earned source restores access');
      await view.locator('#notebook-search-link').click();
      assert.equal(await query.evaluate(n=>n===document.activeElement),true);
      await view.locator('#notebook-board-link').click();await view.locator('#lab-link-form').waitFor();
      assert.ok(await view.locator('#lab-link-a').evaluate(n=>n===document.activeElement),'arrival focuses the first choice in the connection form');
      assert.equal(await view.locator('#lab-link-a option').count(),7,'only earned options plus the prompt');
      await view.locator('#lab-link-a').selectOption('letter');await view.locator('#lab-link-b').selectOption('sound');
      const note='أظن أن النداء يشير إلى توقيت التسليم. <em>قراءتي</em>';
      await view.locator('#lab-link-note').fill(note);await view.locator('#lab-link-add').click();
      assert.ok((await view.locator('#lab-links').innerText()).includes(note));
      assert.equal(await view.locator('#lab-links em').count(),0);
      if (denied) {
        assert.match(await view.locator('#lab-board-status').innerText(),/لم |تعذ|not saved|could not/i);
        const pending=page.waitForEvent('download');await view.locator('#lab-board-export').click();
        const copy=JSON.parse(fs.readFileSync(await (await pending).path(),'utf8'));assert.deepEqual([copy.links[0].a,copy.links[0].b,copy.links[0].note],['letter','sound',note]);
      } else {
        await page.reload();await view.locator('#lab-links li p').waitFor();
        assert.ok((await view.locator('#lab-links').innerText()).includes(note));
      }
      const pair=view.locator('#lab-links .lab-link-sources button');
      assert.equal(await pair.count(),2);
      for (const [index,declaration] of [[0,workshopMaterials().letter],[1,workshopMaterials().sound]]) {
        await pair.nth(index).focus();await pair.nth(index).press('Enter');
        assert.equal(await view.locator('#lab-inspector[open]').count(),1);
        assert.ok(Object.values(declaration.body).includes(await view.locator('#lab-inspector-body').innerText()));
        await view.locator('#lab-inspector-close').press('Enter');
        assert.ok(await pair.nth(index).evaluate(n=>document.activeElement===n));
      }
      assert.deepEqual(requests,['/api/case/start','/api/case/actions'],'search, filters and private connections send no case operation');
      if (out) {await pair.first().scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'sources-'+width+'.png')});}
      results.push({width,startLanguage:lang,recordingAndAllFiveTypes:true,searchOnlyEarned:true,bothSourcesReopened:true,boardStorage:denied?'denied; in-memory copy exported':'confirmed; reloaded',caseWrites:2});
    } finally {await context.close();}
  });
  if (out) fs.writeFileSync(path.join(out,'notebook-results.json'),JSON.stringify({browser:browser.version(),fixture:'synthetic mechanics on actual case HTTP service',results},null,2));
});
