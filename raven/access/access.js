import {kinds} from './places.js'
import {followBeacons} from './beacons.js'

const eden = new URL('../assets/home/eden.webp',import.meta.url)
const styles = new URL('access.css',import.meta.url)
const marks = {
  light:'<path d="M8 6a4 4 0 0 1 8 0M6 6h12l-1 13H7ZM5 21h14M12 10c5 6-5 6 0 0Z"/>',
  caution:'<path d="M12 3 2 21h20ZM12 9v5m0 3v.5"/>',
  feather:'<path d="M4 21 16 9M6 19c-1-7 4-16 15-16 0 4-1 7-3 9l-6 1 3 1c-2 3-6 5-9 5Z"/>'
}
function icon(kind) {
  return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true">'+marks[kind]+'</svg>'
}

export async function mount(settings,allow) {
  const en = new URLSearchParams(location.search).get('lang') === 'en' || document.documentElement.lang === 'en'
  const t = (ar,english) => en ? english : ar
  const number = n => n.toLocaleString(en?'en-US':'ar-SA')
  const names = {
    light:t('فانوس','Lantern'), caution:t('انتبه','Caution'), feather:t('ريشة','Feather')
  }
  const labels = {
    light:t('الطريق آمن','Safe passage'), caution:t('خطر قريب','Danger ahead'), feather:t('مررت من هنا','I was here')
  }
  const heading = t('آثار اللاعبين','Player signs')
  const host = document.createElement('div')
  host.id = 'raven-access-root'
  host.dir = en ? 'ltr':'rtl'
  host.lang = en ? 'en':'ar'
  const shadow = host.attachShadow({mode:'open'})
  const el = id => shadow.getElementById(id)
  shadow.innerHTML = `
    <link rel="stylesheet" href="${styles.href}">
    <button type="button" id="badge" hidden aria-haspopup="dialog" aria-label="${heading}">
      <span>${icon('feather')}</span><span id="total"></span>
    </button>
    <dialog id="door" aria-labelledby="door-title" aria-describedby="why">
      <section class="paper">
        <div class="portrait"><img src="${eden.href}" width="124" height="124" alt=""></div>
        <div class="wordmark">R A V E N</div>
        <h1 id="door-title">${t('أهلًا بك في رايفن','Welcome to RAVEN')}</h1>
        <p id="why">${t('معك إيدن. سجّل دخولك وخلّ أثرًا يدلّ من يجي بعدك.', 'I’m Eden. Sign in and leave a sign for the next traveller.')}</p>
        <button type="button" id="google" disabled>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1Z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"/>
            <path fill="#FBBC05" d="M5.84 14.09a6.61 6.61 0 0 1 0-4.18V7.07H2.15A11 11 0 0 0 1 12c0 1.77.42 3.44 1.15 4.93l3.69-2.84Z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.54 10.54 0 0 0 12 1a11 11 0 0 0-9.85 6.07l3.69 2.84C6.71 7.31 9.14 5.38 12 5.38Z"/>
          </svg>
          ${t('تسجيل الدخول باستخدام Google','Sign in with Google')}
        </button>
        <p id="status" role="status">${t('نتحقق من جلستك…','Checking your session…')}</p>
        <button type="button" id="retry" hidden>${t('إعادة المحاولة','Try again')}</button>
        <p class="policy">${t('يتحقق Firebase من حساب Google. عند ترك علامة، نحفظ نوعها مع معرّف حسابك لمنع التكرار. يظهر للآخرين عدد العلامات وأنواعها فقط. يبقى تقدّم اللعب في متصفّحك.', 'Firebase verifies your Google account. A private receipt pairs your account ID with your chosen sign to prevent duplicates. Others see only sign types and totals. Game progress stays in this browser.')}</p>
        <a href="https://policies.google.com/privacy" rel="noreferrer noopener" target="_blank">${t('خصوصية Google','Google privacy policy')}</a>
      </section>
    </dialog>
    <dialog id="signals" aria-labelledby="signal-title">
      <section class="paper">
        <button type="button" id="dismiss" aria-label="${t('إغلاق','Close')}">×</button>
        <div class="wordmark">R A V E N</div>
        <h2 id="signal-title">${heading}</h2>
        <p id="location"></p>
        <div class="options">${kinds.map(kind =>
          '<button type="button" class="mark" id="' + kind + '" disabled>' +
          icon(kind) + '<strong>' + names[kind] + '</strong><span>' + labels[kind] +
          '</span><b id="count-' + kind + '">…</b></button>').join('')}</div>
        <p id="response" role="status"></p>
        <p class="policy">${t('اختر بعناية. لك علامة واحدة دائمة في كل موقع. ما يظهر اسمك أو بريدك للاعبين.', 'Choose carefully. You get one permanent sign per location. Players won’t see your name or email.')}</p>
        <button type="button" id="leave" disabled>${t('اترك علامتك','Leave your sign')}</button>
        <button type="button" id="logout">${t('تسجيل الخروج','Sign out')}</button>
      </section>
    </dialog>`
  document.body.append(host)
  const dialog = el('door'), signals = el('signals'), google = el('google'), status = el('status')
  for (const control of ['keydown','keyup','pointerdown','pointerup','click']) host.addEventListener(control,e=>e.stopPropagation())
  dialog.addEventListener('cancel',e=>e.preventDefault())
  const reveal = () => {
    if (!dialog.open) dialog.showModal()
    google.focus()
  }
  reveal()
  el('retry').onclick=()=>location.reload()
  const report = message => {
    status.textContent=message
    el('retry').hidden=false
  }
  const unavailable = () => report(t('تعذّر التحقّق الآن. تأكد من اتصالك ثم أعد المحاولة.','Unable to verify sign-in. Check your connection and try again.'))
  let sdk, auth, trail, revision = 0, member = '', selected = '', latest, inline
  const timer = setTimeout(unavailable,16000)
  try {
    sdk = await import('./firebase.js')
    const app = sdk.initializeApp(settings, 'raven')
    auth = sdk.getAuth(app)
    auth.languageCode = en ? 'en' : 'ar'
  } catch { clearTimeout(timer); unavailable(); return }
  function lock() {
    trail?.close()
    trail = null
    member = ''
    latest = null
    selected = ''
    inline?.remove()
    signals.close()
    el('badge').hidden=true
    allow(false)
    reveal()
  }

  function showSigns() {
    if (!member || !latest) return
    selected = ''
    render(latest)
    if (!signals.open) signals.showModal()
  }
  function showTile(cell,counts) {
    cell.querySelector('.map-sign')?.remove()
    cell.removeAttribute('aria-description')
    if (!counts) return
    const signs=kinds.filter(k=>Number.isSafeInteger(counts[k]) && counts[k]>0)
    if (!signs.length) return
    const top=signs.sort((a,b)=>counts[b]-counts[a])[0]
    const marker=cell.ownerDocument.createElement('span')
    marker.className='map-sign'
    marker.dataset.sign=top
    marker.setAttribute('aria-hidden','true')
    marker.innerHTML=icon(top)
    cell.setAttribute('aria-description',signs.map(k=>names[k]+' '+number(counts[k])).join(' · '))
    cell.append(marker)
  }
  function render(data) {
    if (!member) return
    const {place,waypoint,mine,counters,ready,busy,failed} = data
    if (place !== latest?.place) selected = ''
    latest = data
    const sum = kinds.reduce((n,k)=>n + (counters?.[k]||0),0)
    const label = heading + (ready ? ' · '+number(sum) : '')
    const best = kinds.reduce((a,b) => (counters?.[b] || 0) > (counters?.[a] || 0) ? b : a,'feather')
    const badge = el('badge')
    badge.classList.toggle('compact',/^(game-\d+|deleted-name-night|night-of-the-raven|ravnrise|space-worm|ninth-line|archive|dispatch-.*)$/.test(place) || sum > 9)
    badge.classList.toggle('has-signs',!!(ready && sum))
    badge.setAttribute('aria-label',label)
    badge.title=label
    badge.firstElementChild.innerHTML = icon(ready && sum ? best : 'feather')
    el('total').textContent = ready ? number(sum) : '…'
    if (waypoint && (!inline || inline.parentElement !== waypoint)) {
      inline?.remove()
      inline = waypoint.ownerDocument.createElement('button')
      inline.type = 'button'
      inline.onclick = showSigns
      inline.className='sign-at-location'
      waypoint.append(inline)
    } else if (!waypoint) inline?.remove()
    if (waypoint && inline) {
      inline.textContent = label + (ready && sum ? ' · ' + kinds.filter(k=>counters[k]).map(k=>names[k]+' '+number(counters[k])).join(' · ') : '')
    }
    el('location').textContent = place.startsWith('pier-ink-') ?
      t('علامات على الخانة اللي واقف عليها الآن','Signs on the tile you’re standing on') :
      t('علامات من مرّوا بهذا المكان','Signs left at this location')
    for (const key of kinds) {
      const button = el(key)
      button.disabled = !ready || !!mine || busy
      button.setAttribute('aria-pressed',String(key === (mine || selected)))
      el('count-'+key).textContent = ready ? number(counters[key]) : '…'
    }
    el('leave').hidden = !!mine && !busy
    el('leave').disabled = !ready || !selected || !!mine || busy
    el('response').textContent = failed ? t('تعذّر حفظ العلامة أو جلب الآثار. جرّب إعادة تحميل الصفحة.', 'Signs unavailable. Try reloading this page.') :
      busy && !data.connected ? t('بانتظار عودة الاتصال لحفظ علامتك…','Waiting to reconnect and save your sign…') :
      busy ? t('نحفظ علامتك…','Saving your sign…') :
      !ready ? t('بانتظار الاتصال بالميناء…','Waiting for a connection…') :
      mine ? t('علامتك هنا · ', 'Your sign here · ')+names[mine] :
      sum ? t('وش تبي تترك للاعب اللي بعدك؟','What will you leave the next player?') :
        t('كن أول من يترك علامة هنا.', 'Be the first to leave a sign here.')
  }
  for(const k of kinds) el(k).onclick=()=>{ selected=k;render(latest) }
  el('leave').onclick=()=>trail?.leave(selected)
  el('badge').onclick=showSigns
  el('dismiss').onclick=()=>signals.close()
  el('logout').onclick=async()=>{
    el('logout').disabled=true
    try { await sdk.signOut(auth) }
    catch { el('response').textContent=t('تعذّر تسجيل الخروج. حاول مرة أخرى.','Could not sign out. Try again.') }
    finally { el('logout').disabled=false }
  }
  const provider = new sdk.GoogleAuthProvider()
  provider.setCustomParameters({prompt:'select_account'})
  google.onclick=async()=>{
    google.disabled = true
    status.textContent = t('اختر حساب Google في النافذة الجديدة.','Choose a Google account in the new window.')
    try { await sdk.signInWithPopup(auth,provider) }
    catch (error) {
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        status.textContent=t('أُغلقت النافذة. تقدر تحاول من جديد.','Sign-in window closed. You can try again.')
      } else if (error.code === 'auth/popup-blocked') {
        status.textContent=t('اسمح بالنوافذ المنبثقة وافتح الرابط في متصفّح الجهاز.','Allow pop-ups and open this link in your device browser.')
      } else if (['auth/unauthorized-domain','auth/operation-not-allowed'].includes(error.code)) {
        report(t('الدخول غير مفعّل لهذا الموقع. تواصل مع إدارة رايفن.','Sign-in is not configured for this site. Contact RAVEN.'))
      } else unavailable()
      google.disabled = false
    }
  }
  sdk.onIdTokenChanged(auth,async user=>{
    clearTimeout(timer)
    const current=++revision
    if (!user) {
      lock()
      status.textContent=''
      el('retry').hidden=true
      google.disabled=false
      google.focus()
      return
    }
    let token
    try { token = await sdk.getIdTokenResult(user) }
    catch {
      if (current===revision) { lock(); google.disabled=false; unavailable() }
      return
    }
    if (current!==revision || user!==auth.currentUser) return
    if (token.signInProvider!=='google.com' || token.claims.email_verified!==true) {
      lock()
      google.disabled=false
      status.textContent=t('اختر حساب Google مؤكّدًا للمتابعة.','Use a verified Google account to continue.')
      return
    }
    if (member === user.uid) return
    trail?.close()
    member = user.uid
    dialog.close()
    allow(true)
    el('badge').hidden=false
    el('leave').disabled=true
    el('retry').hidden=true
    trail = followBeacons(sdk,sdk.getDatabase(auth.app),user,render,showTile)
  },() => { lock(); unavailable() })
}
