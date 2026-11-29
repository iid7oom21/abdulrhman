// The room uses the existing Late Night draft and read-back check. An exclusive
// tab lock also covers the interval between reading that draft and writing it.
import {loadDraft,saveDraft} from '../night-store.js';

const activity='ink-room03';
export const SESSION_KEY='raven.late-night.v1.draft.'+activity;
export const MAX_SESSION_BYTES=64*1024;
const fileFormat='raven-room03-session';
const stamp='raven-room03-draft';
const lockName=SESSION_KEY+'.writer';
// Web Locks releases the browser lock after the hold callback settles.
// A new controller on the same document can mount within that interval.
let pendingRelease=Promise.resolve();
const emptyView=()=>({section:null,focus:null,camera:'archive',quality:'auto',brightness:100});
const clone=value=>structuredClone(value);
const byteSize=text=>new Blob([text]).size;
const record=(value,keys)=>value!==null && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).length===keys.length && keys.every(key=>Object.hasOwn(value,key));
const viewId=value=>value===null || (typeof value==='string' && /^[a-z][a-z0-9-]{0,79}$/.test(value));
function validView(value){
  if(!value || typeof value!=='object' || Array.isArray(value))return false;
  const {section,focus,camera,quality,brightness,...extra}=value;
  return viewId(section) && viewId(focus) && !Object.keys(extra).length &&
    (camera===undefined || ['archive','projection','exit'].includes(camera)) &&
    (quality===undefined || ['auto','low','medium','high'].includes(quality)) &&
    (brightness===undefined || (Number.isInteger(brightness) && brightness>=70 && brightness<=140));
}

export async function openRoomSession({validate,settle=value=>value,onConflict=()=>{},now=Date.now}){
  let current=null,view=emptyView(),status='ready',observed=null;
  let release=null,held=null,writeLock=false,closed=false,opening=null;
  const storage=()=>localStorage.getItem(SESSION_KEY);
  function stateCopy(value){
    if(!validate(value))throw new Error('invalid-state');
    const normalized=settle(clone(value),now());
    if(!validate(normalized))throw new Error('invalid-state');
    return normalized;
  }
  function readStorage(){
    try {
      observed=storage();
      if(observed && byteSize(observed)>MAX_SESSION_BYTES){
        current=null;view=emptyView();status='corrupt';return;
      }
      const stored=loadDraft(activity);
      if(stored===null){
        current=null;view=emptyView();
        if(observed!==null)status='corrupt';
        return;
      }
      // A raw version-1 engine state is also a valid pre-wrapper draft.
      const wrapped=record(stored,['format','version','state','view']) && stored.format===stamp && stored.version===1;
      if(wrapped && !validView(stored.view))throw new Error('invalid-view');
      const old=wrapped?stored.state:stored;
      const restored=stateCopy(old);
      current=restored;
      view=wrapped?{...emptyView(),...stored.view}:emptyView();
      return old.status==='playing' && restored.status==='expired';
    } catch {
      current=null;view=emptyView();
      try { storage();status='corrupt'; } catch {status='memory';}
    }
  }
  async function claim(){
    if(writeLock || closed)return;
    await pendingRelease;
    if(closed)return;
    let locks;
    try {locks=navigator.locks;} catch { /* Some embedded browsers deny access. */ }
    if(!locks){status='memory';return;}
    await new Promise(resolve=>{
      try {
        held=locks.request(lockName,{mode:'exclusive',ifAvailable:true},lock=>{
          if(!lock || closed){if(!closed)status='conflict';resolve();return;}
          writeLock=true;
          return new Promise(done=>{release=done;resolve();});
        }).catch(()=>{status='memory';resolve();});
      } catch {status='memory';resolve();}
    });
  }
  function releaseWriter(){
    if(release){pendingRelease=held;release();}
    release=null;held=null;writeLock=false;
  }
  function retry(){
    if(closed)return Promise.resolve(false);
    if(opening)return opening;
    let advancedClock=false;
    opening=(async()=>{
      status='ready';
      await claim();
      const denied=status;
      advancedClock=readStorage();
      if(!writeLock && denied==='conflict')status='conflict';
      if(!writeLock && status==='ready')status='memory';
      return writeLock && status==='ready';
    })().finally(()=>{opening=null;}).then(ready=>{
      // A timed run may have expired while every tab was closed. Record that
      // transition once with its original deadline when this tab owns it.
      return ready && (!advancedClock || save(current));
    });
    return opening;
  }
  function conflict(){
    if(status==='conflict')return;
    status='conflict';onConflict('conflict');
  }
  function save(value,{replace=false}={}){
    let next;
    try {next=stateCopy(value);} catch {
      if(status!=='conflict' && status!=='corrupt')status='invalid';
      return false;
    }
    if(closed || opening || status==='conflict')return false;
    if(!writeLock){current=next;if(status!=='corrupt')status='memory';return false;}
    if(status==='corrupt' && !replace)return false;
    if(replace)view=emptyView();
    const payload={format:stamp,version:1,state:next,view};
    let encoded;
    try {
      encoded=JSON.stringify({version:1,value:payload});
      if(byteSize(encoded)>MAX_SESSION_BYTES){status='invalid';return false;}
      if(storage()!==observed){conflict();return false;}
      // Re-baseline the shared store only after explicit confirmation for an
      // oversized record which was intentionally left unread when mounting.
      if(replace && status==='corrupt' && observed && byteSize(observed)>MAX_SESSION_BYTES)loadDraft(activity);
    } catch {current=next;status='memory';return false;}
    if(encoded!==observed){
      let reason;
      const capture=event=>{reason=event.detail?.reason;};
      window.addEventListener('night:storage',capture);
      let confirmed;
      try {confirmed=saveDraft(activity,payload,{replace});}
      finally {window.removeEventListener('night:storage',capture);}
      if(!confirmed){
        if(reason==='conflict')conflict();
        else {current=next;status='memory';}
        return false;
      }
    }
    try {
      if(storage()!==encoded){conflict();return false;}
    } catch {current=next;status='memory';return false;}
    observed=encoded;current=next;status='saved';return true;
  }
  function exportFile(value){
    const state=stateCopy(value);
    const packet={format:fileFormat,version:1,state};
    if(byteSize(JSON.stringify(packet))>MAX_SESSION_BYTES)throw new Error('size');
    return packet;
  }
  function importFile(text){
    if(typeof text!=='string' || byteSize(text)>MAX_SESSION_BYTES)throw new Error('size');
    const packet=JSON.parse(text);
    if(!record(packet,['format','version','state']) || packet.format!==fileFormat || packet.version!==1)throw new Error('invalid-file');
    const state=stateCopy(packet.state);
    if(state.mode==='timed' && state.startedAt>now())throw new Error('future-start');
    return state;
  }
  function onStorage(event){
    if((event.key===null || event.key===SESSION_KEY) && !closed){
      try {if(storage()!==observed)conflict();} catch {status='memory';}
    }
  }
  function onPageHide(){releaseWriter();}
  async function onPageShow(event){
    if(!event.persisted || closed)return;
    // If another tab used the room while this page lived in the back/forward
    // cache, its old on-screen controls cannot silently replace that newer run.
    const prior=status;
    await claim();
    if(closed || (!writeLock && status==='memory'))return;
    if(!writeLock){
      if(prior!=='conflict')onConflict('conflict');
      return;
    }
    try {if(storage()!==observed)conflict();}catch {status='memory';}
  }
  window.addEventListener('storage',onStorage);
  window.addEventListener('pagehide',onPageHide);
  window.addEventListener('pageshow',onPageShow);
  await retry();
  return {
    get status(){return status;},
    read(){return current===null?null:stateCopy(current);},
    save,retry,exportFile,importFile,
    readView(){return clone(view);},
    saveView(value){
      if(!current || current.status==='ready' || !validView(value) || closed || status==='conflict' || status==='corrupt')return false;
      view={...emptyView(),...value};return save(current);
    },
    close(){
      closed=true;releaseWriter();
      window.removeEventListener('storage',onStorage);
      window.removeEventListener('pagehide',onPageHide);
      window.removeEventListener('pageshow',onPageShow);
      return pendingRelease;
    }
  };
}
