// Saves raven/dispatch/third/covers/201–250.webp. Run it after editing a plate or a scene:
// CHROMIUM_PATH=/usr/bin/chromium node tools/shadow-files/covers.cjs [id ...]
const {writeFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {chromium}=require('playwright/test');
const root=resolve(__dirname,'../..');
// Scene: [shot, moment within it].
const moments={221:[1,.96],222:[2,.6],223:[3,.9],224:[2,.6],225:[1,.5],226:[1,.25],227:[2,.7],228:[3,.52],229:[1,.5],230:[3,.95]};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  const page=await browser.newPage();
  await page.route('**/*',route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    return name?route.fulfill({path:resolve(root,name)}).catch(()=>route.abort())
      :route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="stylesheet" href="/raven/assets/raven-obsidian-noir.css">'});
  });
  await page.goto('http://127.0.0.1/');
  const wanted=process.argv.slice(2).map(Number);
  const covers=await page.evaluate(async ({moments,wanted})=>{
    const [{ids,plate},{still},{scenes}]=await Promise.all(['/tools/shadow-files/plates.mjs','/raven/dispatch/third/film.js','/raven/dispatch/third/board.js'].map(path=>import(path)));
    await document.fonts.load('700 20px RavenMark','R');
    const out=[];
    for(const id of [...ids,...Object.keys(moments).map(Number)]){
      if(wanted.length&&!wanted.includes(id))continue;
      if(moments[id]){const [shot,at]=moments[id];out.push([id,still(scenes[id-221][2][shot],480,300,at)]);continue}
      const image=new Image();
      image.src='data:image/svg+xml,'+encodeURIComponent(plate(id));
      await image.decode();
      const canvas=Object.assign(document.createElement('canvas'),{width:720,height:450});
      canvas.getContext('2d').drawImage(image,0,0,720,450);
      out.push([id,canvas.toDataURL('image/webp',.84)]);
    }
    return out;
  },{moments,wanted});
  for(const [id,data] of covers)await writeFile(resolve(root,'raven/dispatch/third/covers',id+'.webp'),Buffer.from(data.split(',')[1],'base64'));
  console.log(covers.length+' covers saved');
  await browser.close();
})();
