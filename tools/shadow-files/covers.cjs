// Saves raven/dispatch/third/covers/201–250.webp. Run it after editing a drawing, a photograph or a scene:
// CHROMIUM_PATH=/usr/bin/chromium node tools/shadow-files/covers.cjs [id ...]
const {writeFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {chromium}=require('playwright/test');
const root=resolve(__dirname,'../..');
const W=720,H=450;
// Scene: [shot, moment within it].
const moments={221:[1,.96],222:[2,.6],223:[3,.9],224:[2,.6],225:[1,.5],226:[1,.25],227:[2,.7],228:[3,.52],229:[1,.5],230:[3,.95]};
// Every other cover starts from a photograph already in RAVEN: [file, zoom, centre x, centre y, mirrored].
const D='raven/dispatch/',L='raven/late-night/assets/photo/',S='studio/visual-lab/assets/';
const photos={
  201:[D+'wave/covers/144.webp',1.06,.5,.5],
  202:[D+'covers/17.webp',1.1,.5,.42],
  203:[D+'noir/stills/12.webp',1.15,.6,.45,1],
  204:['raven/after-show/assets/hand.webp',1.1,.42,.5],
  205:[S+'04-corridor.webp',1.75,.52,.46],
  206:[L+'director-square.webp',1.2,.4,.34],
  207:[D+'noir/stills/4.webp',1.25,.25,.5],
  208:[D+'covers/21.webp',1.12,.6,.5],
  209:[D+'wave/covers/147.webp',1.05,.5,.5,1],
  210:[D+'covers/02.webp',1.1,.45,.42],
  211:[D+'covers/16.webp',1.12,.5,.5,1],
  212:[D+'wave/covers/149.webp',1.05,.5,.5],
  213:[D+'noir/stills/16.webp',1.12,.5,.55],
  214:[D+'wave/covers/155.webp',1.05,.5,.5,1],
  215:[D+'covers/08.webp',1.12,.5,.5],
  216:[D+'covers/14.webp',1.08,.5,.5,1],
  217:[L+'torn-confession.webp',1.12,.5,.5],
  218:[D+'noir/stills/7.webp',1.35,.6,.6],
  219:[D+'covers/23.webp',1.05,.5,.5],
  220:[D+'wave/covers/156.webp',1.05,.5,.5,1],
  231:[D+'wave/covers/176.webp',1.02,.5,.5],
  232:[L+'seven-windows.webp',1.1,.5,.5],
  233:[S+'01-manor.webp',1.15,.5,.45],
  234:[D+'noir/stills/1.webp',1.05,.5,.6],
  235:[D+'wave/covers/115.webp',1.2,.5,.5,1],
  236:[D+'noir/stills/14.webp',1.08,.5,.55],
  237:[D+'covers/20.webp',1.08,.4,.5],
  238:['raven/assets/atmosphere-v1/archive-opening.webp',1.15,.5,.5,1],
  239:[L+'lost-and-found.webp',1.12,.5,.6],
  240:[D+'covers/13.webp',1.08,.5,.5,1],
  241:[D+'covers/19.webp',1.06,.5,.5],
  242:[D+'covers/15.webp',1.08,.5,.5],
  243:[D+'noir/stills/15.webp',1.12,.5,.45],
  244:[L+'lying-detective.webp',1.1,.45,.5],
  245:[D+'covers/01.webp',1.08,.45,.5],
  246:[L+'darkroom-minute.webp',1.1,.6,.42],
  247:[D+'wave/covers/175.webp',1.05,.45,.45],
  248:[D+'wave/covers/152.webp',1.05,.5,.5,1],
  249:[D+'covers/22.webp',1.08,.5,.5],
  250:[D+'covers/25.webp',1.08,.5,.5]
};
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
  const covers=await page.evaluate(async ({moments,photos,wanted,W,H})=>{
    const [{ids,plate},{still},{scenes}]=await Promise.all(['/tools/shadow-files/plates.mjs','/raven/dispatch/third/film.js','/raven/dispatch/third/board.js'].map(path=>import(path)));
    await document.fonts.load('700 20px RavenMark','R');
    const load=async src=>{const image=new Image();image.src=src;await image.decode();return image};
    const out=[];
    for(const id of [...ids,...Object.keys(moments).map(Number)]){
      if(wanted.length&&!wanted.includes(id))continue;
      if(moments[id]){const [shot,at]=moments[id];out.push([id,still(scenes[id-221][2][shot],W,H,at)]);continue}
      const [file,zoom,cx,cy,mirrored]=photos[id];
      const [photo,drawing]=await Promise.all([load('/'+file),load('data:image/svg+xml,'+encodeURIComponent(plate(id)))]);
      const canvas=Object.assign(document.createElement('canvas'),{width:W,height:H}),c=canvas.getContext('2d');
      c.imageSmoothingQuality='high';
      const scale=Math.max(W/photo.width,H/photo.height)*zoom,w=W/scale,h=H/scale;
      const x=Math.min(photo.width-w,Math.max(0,photo.width*cx-w/2)),y=Math.min(photo.height-h,Math.max(0,photo.height*cy-h/2));
      c.save();
      if(mirrored){c.translate(W,0);c.scale(-1,1)}
      c.filter='saturate(.85) contrast(1.05) brightness(1.12)';
      c.drawImage(photo,x,y,w,h,0,0,W,H);
      c.restore();
      // One grade for the set: night blue in the shadows, darker behind the drawing.
      const wash=(mode,colour)=>{c.globalCompositeOperation=mode;c.fillStyle=colour;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'};
      wash('soft-light','#2c5a86');
      const shade=c.createRadialGradient(W/2,H/2,W*.06,W/2,H/2,W*.62);
      shade.addColorStop(0,'rgba(3,9,17,.55)');shade.addColorStop(.5,'rgba(3,9,17,.22)');shade.addColorStop(1,'rgba(3,9,17,.4)');
      wash('source-over',shade);
      c.save();
      c.shadowColor='rgba(2,6,13,.95)';c.shadowBlur=16;
      c.drawImage(drawing,0,0,W,H);
      c.shadowColor='rgba(234,198,142,.42)';c.shadowBlur=22;
      c.drawImage(drawing,0,0,W,H);
      c.restore();
      out.push([id,canvas.toDataURL('image/webp',.8)]);
    }
    return out;
  },{moments,photos,wanted,W,H});
  for(const [id,data] of covers)await writeFile(resolve(root,'raven/dispatch/third/covers',id+'.webp'),Buffer.from(data.split(',')[1],'base64'));
  console.log(covers.length+' covers saved');
  await browser.close();
})();
