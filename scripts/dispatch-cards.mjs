// Rebuild the public, static share cards from the case directory with node scripts/dispatch-cards.mjs.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CASES, pad } from '../raven/dispatch/cases/catalog.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const location = new URL('../raven/dispatch/',import.meta.url);
const dir = new URL('share/', location);
const prefix = 'https://iid7oom21.github.io/abdulrhman/raven/dispatch/share/';
const cards = [
  ['desk','أرشيف منتصف الليل','راقب الدليل. اسمع الفراغ بين الكلمات. دوّن فرضيتك.','../late-night/assets/photo/lying-detective.webp','MIDNIGHT  /  03:17'],
  ['arcade','مكتبة رايفن','اختر لعبة من أغلفتها أو افتح ملفّ تحقيق واستمع إلى الشهود.','../assets/game-covers/001.webp','ARCADE  /  R.17','../../#home-arcade'],
  ...CASES.map(({id,title,desc,cover})=>['case-'+id,title,desc,cover,'FILE  /  '+pad(id),'../#case-'+id])
];
const escape = s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
await mkdir(dir,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
try{
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  const origin='http://127.0.0.1';
  const local=origin+'/raven/dispatch/';
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!==origin||!url.pathname.startsWith('/raven/'))return route.abort();
    return route.fulfill({path:fileURLToPath(new URL('..'+url.pathname,import.meta.url))});
  });
  await page.route(local+'render.html', route=>route.fulfill({contentType:'text/html',body:'<html></html>'}));
  await page.goto(local+'render.html');
  for(const [key,headline,summary,art,label,target] of cards){
    const title=escape(headline), desc=escape(summary);
    await page.setContent(`<!doctype html><html lang="ar" dir="rtl">
      <base href="${local}"><link rel="stylesheet" href="../assets/raven-obsidian-noir.css">
      <style>
      html,body{margin:0;height:100%;background:radial-gradient(ellipse at 50% 0%,#173143,#08101b 69%);color:#edf4ff}
      main{height:520px;position:absolute;inset:54px 66px auto;border-block:1px solid #567181;display:flex;align-items:center;justify-content:space-between}
      header,footer{position:absolute;inset-inline:0;display:flex;justify-content:space-between;align-items:center;font:600 25px RavenText;letter-spacing:5px;color:#eacc9d}
      header{top:22px}header b{font:600 40px RavenMark,serif;letter-spacing:3px;color:white}
      footer{bottom:22px;font-size:18px;color:#9bb2c6;letter-spacing:3px}
      section{width:535px}h1{font:500 58px/1.48 RavenKufi,sans-serif;margin:0 0 15px}p{font:400 30px/1.7 RavenText,sans-serif;color:#b7cde0;margin:0}
      img{width:452px;height:288px;object-fit:cover;outline:1px solid #a48d68;outline-offset:8px;margin:10px}
      </style>
      <main><header dir="ltr"><b>RAVEN</b><span>${label}</span></header><section>
      <h1>${title}</h1><p>${desc}</p></section><img src="${art}" alt="">
      <footer dir="ltr"><span>R A V E N &nbsp; / &nbsp; ARCHIVE</span><span>◆ ━━━━━</span></footer></main>`);
    await page.evaluate(async()=>{
      await document.images[0].decode();
      await document.fonts.ready;
      const h=document.querySelector('h1');
      while(h.parentElement.offsetHeight>310 && parseInt(getComputedStyle(h).fontSize)>35) h.style.fontSize=(parseInt(getComputedStyle(h).fontSize)-2)+'px';
    });
    await page.screenshot({path:fileURLToPath(new URL(key+'.jpg',dir)),quality:91});
    if(!target)continue;
    const image=prefix+key+'.jpg',url=prefix+key+'.html';
    await writeFile(new URL(key+'.html',dir),`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · RAVEN</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title} · RAVEN">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${title}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title} · RAVEN">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${image}">
<noscript><meta http-equiv="refresh" content="0; url=${target}"></noscript>
<script>location.replace('${target}')</script>
</head>
<body style="background:#08121c;color:#f4d39e"><a style="color:inherit" href="${target}">افتح ${title}</a></body>
</html>
`);
  }
}finally{await browser.close()}
