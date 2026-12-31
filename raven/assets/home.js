// Static controls remain independent of the large library catalogues.
import './home/covers.js?v=moon-1';
import './raven-deleted-name-home.js?v=taif-1';
import './raven-visual-home.js?v=hall-3';
import './raven-home-stage.js?v=wings-1';

function setupCoverMotion() {
  const video=document.getElementById('ravenHeroMotion');
  const toggle=document.getElementById('ravenMotionToggle');
  const hero=video?.closest('.hallFilm');
  if(!video||!toggle||!hero)return;
  const playButton=document.getElementById('ravenPlayFilm');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const upright=window.matchMedia('(max-width: 700px) and (orientation: portrait)');
  const link=navigator.connection;
  const saveData=!!(link&&(link.saveData||/(^|-)2g$/.test(link.effectiveType||'')));
  let requested=false;
  let userPaused=false;
  let inView=false;
  let failed=false;
  let stall=0;
  const automaticOff=()=>!requested&&(saveData||motion.matches||document.documentElement.hasAttribute('data-quiet'));
  video.muted=true;
  video.defaultMuted=true;
  video.playsInline=true;
  const syncToggle=()=>{
    const paused=video.paused;
    const en=document.documentElement.lang==='en';
    const label=en?(paused?'Play background motion':'Pause background motion'):(paused?'تشغيل حركة الخلفية':'إيقاف حركة الخلفية');
    playButton.textContent=en?'Play video':'تشغيل الفيديو';
    toggle.setAttribute('aria-label',label);
    toggle.title=label;
    toggle.firstElementChild.textContent=paused?'▶':'Ⅱ';
    toggle.querySelector('[data-motion-label]').textContent=label;
  };
  const offerPlay=()=>{
    clearTimeout(stall);
    playButton.hidden=false;
    toggle.hidden=false;
    syncToggle();
  };
  let held=null;
  const release=()=>{held?.remove();held=null;};
  const hold=picture=>{
    if(!picture)return;
    release();
    held=document.createElement('canvas');
    held.className='hallStill hallHeld';
    [held.width,held.height]=[picture.width,picture.height];
    held.getContext('2d').drawImage(picture,0,0);
    video.before(held);
  };
  const play=()=>{
    if(!inView||document.hidden||userPaused||failed||document.body.classList.contains('rvnViewing'))return;
    try {
      const site=window.parent.RavenSite;
      if(site?.entryOpen)return;
      // Carry a deliberate tap through the doorway, including on data saver.
      const seen=site?.takeFilmMoment?.();
      if(seen?.requested)requested=true;
      if(seen?.time&&!video.currentTime){video.currentTime=seen.time;hold(seen.picture);}
    } catch { /* Direct content can play independently. */ }
    if(automaticOff()){offerPlay();return;}
    if(!video.paused)return;
    clearTimeout(stall);
    stall=setTimeout(offerPlay,12000);
    video.play().catch(error=>{
      if(error.name!=='AbortError'&&video.paused)offerPlay();
    });
  };
  const startByHand=()=>{
    requested=true;
    userPaused=false;
    if(failed||video.error||video.networkState===3){
      failed=false;
      video.removeAttribute('src');
      video.load();
    }else if(!video.paused&&video.readyState<2){
      video.load();
    }
    play();
  };
  playButton.addEventListener('click',startByHand);
  toggle.addEventListener('click',()=>{
    if(video.paused)startByHand();
    else{userPaused=true;video.pause();offerPlay();}
  });
  document.addEventListener('raven:language',()=>queueMicrotask(syncToggle));
  document.addEventListener('raven:theater',e=>{if(e.detail.open)video.pause();else play();});
  document.addEventListener('raven:intro-complete',play,{once:true});
  video.addEventListener('playing',()=>{
    clearTimeout(stall);
    video.classList.add('is-playing');
    release();
    playButton.hidden=true;
    toggle.hidden=false;
    syncToggle();
  });
  video.addEventListener('pause',()=>{
    clearTimeout(stall);
    syncToggle();
    if(inView&&!document.hidden)offerPlay();
  });
  const onError=()=>{
    release();
    video.classList.remove('is-playing');
    // The browser tries the next <source> on load failures. A decoder
    // failure after selection instead fires on the video itself.
    if(video.error && /\.(?:av1|hevc)\.mp4/.test(video.currentSrc)){
      video.src=video.currentSrc.replace(/\.(?:av1|hevc)\.mp4/,'.mp4');
      play();
      return;
    }
    failed=true;
    offerPlay();
  };
  video.addEventListener('error',onError);
  video.querySelector('source:last-of-type').addEventListener('error',onError);
  upright.addEventListener?.('change',()=>{
    release();
    video.classList.remove('is-playing');
    failed=false;
    video.removeAttribute('src');
    video.load();
    play();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else play();});
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      inView=entry.isIntersecting;
      if(inView)play();else video.pause();
    },{threshold:0.05}).observe(hero);
  }else{inView=true;}
  const onMotionChange=()=>{
    requested=false;
    if(automaticOff()){video.pause();offerPlay();}
    else play();
  };
  if(motion.addEventListener)motion.addEventListener('change',onMotionChange);
  else motion.addListener?.(onMotionChange);
  new MutationObserver(onMotionChange).observe(document.documentElement,{attributes:true,attributeFilter:['data-quiet']});
  syncToggle();
  play();
}
setupCoverMotion();
