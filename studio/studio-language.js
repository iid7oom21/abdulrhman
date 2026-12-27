// Studio renders its language switch after the host's initial page handshake.
(() => {
  if (!window.RavenPage) return;
  const html = document.documentElement;
  if (new URL(location.href).searchParams.get('lang') === 'en') {
    html.lang = 'en';
    html.dir = 'ltr';
  }
  new MutationObserver(() => {
    const url = new URL(location.href);
    if (html.lang !== (url.searchParams.get('lang') || 'ar')) {
      url.searchParams.set('lang', html.lang);
      history.replaceState(history.state, '', url);
    }
    document.dispatchEvent(new CustomEvent('raven:language', {detail:{language:html.lang}}));
  }).observe(html, {attributes:true, attributeFilter:['lang']});
})();
