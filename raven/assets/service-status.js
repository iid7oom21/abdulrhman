const english = new URLSearchParams(location.search).get('lang') === 'en';
const lang = english ? 'en' : 'ar';
const t = (ar, en) => english ? en : ar;
const el = id => document.getElementById(id);
document.documentElement.lang = lang;
document.documentElement.dir = english ? 'ltr' : 'rtl';
document.title = el('heading').textContent = t('حالة الموقع والقضية', 'Site and case status');
el('home').href = './?lang=' + lang;
document.querySelector('nav [lang="' + lang + '"]').setAttribute('aria-current', 'page');
el('release-label').textContent = t('إصدار الموقع على هذا العنوان', 'Site release at this address');
el('health-label').textContent = t('خادم القضية على هذا العنوان', 'Case service at this address');
el('case-label').textContent = t('متابعة القضية المكتوبة', 'Written case continuation');
el('retry').textContent = t('أعد الفحص', 'Check again');
el('service').textContent = t('افتح فحص خادم المتابعة', 'Open the continuation server health check');
const unknown = t('تعذّر التحقق', 'Could not verify');
async function read(url, signal) {
  const response = await fetch(url, {signal, cache:'no-store', credentials:'omit'});
  if (!response.ok || !response.headers.get('Content-Type')?.includes('application/json')) return null;
  return response.json();
}
async function check() {
  const retry = el('retry');
  retry.disabled = true;
  el('readings').setAttribute('aria-busy','true');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const pages = location.hostname === 'iid7oom21.github.io';
  try {
    const values = await Promise.allSettled([
      read('./release.json',controller.signal),
      pages ? null : read('/healthz',controller.signal),
      pages ? null : read('/api/case/config',controller.signal)
    ]);
    const [release,health,config] = values.map(v => v.status === 'fulfilled' ? v.value : null);
    el('release').textContent = typeof release?.release === 'string' && /^[a-zA-Z0-9._-]{1,100}$/.test(release.release) ? release.release : unknown;
    el('health').textContent = pages ? t('استضافة صفحات ساكنة','Static Pages hosting') : health?.status === 'ok' ? t('استجاب الخادم','Responding') : unknown;
    el('availability').textContent = pages ? t('تُفتح على خادم المتابعة','Opens on the continuation server')
      : config?.scope !== 'written-story' ? unknown
      : config.enabled === true ? t('متاحة','Available') : config.enabled === false ? t('غير مفعّلة هنا','Not enabled here') : unknown;
    el('time').textContent = t('آخر فحص في ','Last checked at ') + new Intl.DateTimeFormat(lang,{timeStyle:'medium'}).format(new Date());
  } finally {
    clearTimeout(timeout);
    el('readings').setAttribute('aria-busy','false');
    retry.disabled = false;
  }
}
el('retry').addEventListener('click',check);
check();
