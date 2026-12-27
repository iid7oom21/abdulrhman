// Fragment URLs share the same server response. Use one compact public card per destination.
export function shareButton(button, key, title, status) {
  const url = new URL('./share/' + key + '.html', import.meta.url).href;
  button.onclick = async () => {
    const en = document.documentElement.lang === 'en';
    status.hidden = false;
    status.replaceChildren();
    if (navigator.share) {
      try { await navigator.share({url, title:title()}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = en ? 'Link copied' : 'نُسخ الرابط';
    } catch {
      const field = document.createElement('input');
      field.readOnly = true;
      field.dir = 'ltr';
      field.value = url;
      field.ariaLabel = en ? 'Share link' : 'رابط المشاركة';
      status.append(field);
      field.select();
    }
  };
}
