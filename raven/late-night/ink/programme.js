import {mount, element, link, action} from '../night-shell.js';

import {items} from './catalog.js';

mount({
  id: 'ink-studio',
  title: ['ليالي الحبر', 'Ink Nights'],
  intro: ['اختر كيف تقضي الليلة في مرفأ مرسوم بالحبر.', 'Choose how to spend a night in an ink-drawn harbour.'],
  render({root, t, url}) {
    const collections=[
      ['all','الكل','All'], ['stories','قصص','Stories'], ['games','ألعاب','Games'], ['workshops','ورش','Workshops']
    ];
    const requested=new URL(location.href).searchParams.get('collection');
    const filters=element('div',null,'ink-filters');
    filters.setAttribute('role','group');
    filters.setAttribute('aria-label',t('نوع التجربة','Experience type'));
    const count=element('span',null,'ink-count');
    count.setAttribute('role','status');
    const programme = element('div', null, 'ink-programme');
    programme.id='ink-programme';
    function select(value, updateUrl) {
      for (const control of filters.querySelectorAll('button')) {
        control.setAttribute('aria-pressed',String(control.dataset.collection===value));
      }
      let visible=0;
      for (const card of programme.children) {
        card.hidden=value!=='all' && card.dataset.collection!==value;
        if(!card.hidden) visible++;
      }
      count.textContent=t('عدد التجارب: ','Experiences: ')+new Intl.NumberFormat(t('ar-u-nu-arab','en')).format(visible);
      programme.toggleAttribute('data-all',value==='all');
      if(updateUrl){
        const target=new URL(location.href);
        if(value==='all') target.searchParams.delete('collection');else target.searchParams.set('collection',value);
        history.replaceState(history.state,'',target);
      }
    }
    for (const [value,ar,en] of collections) {
      const control=action(t(ar,en),()=>select(value,true));
      control.dataset.collection=value;
      control.setAttribute('aria-controls',programme.id);
      filters.append(control);
    }
    filters.append(count);
    for (const [index, item] of items.entries()) {
      const card = link('', url(item.page + '.html'), 'ink-listing');
      card.dataset.collection=item.collection;
      card.dataset.inkRoute = item.page.slice(4);
      const image = element('img');
      image.alt = '';
      image.width = 960;
      image.height = 540;
      image.loading = index === 0 ? 'eager' : 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => { image.hidden = true; }, {once:true});
      image.src = './ink/art/' + item.cover + '.webp';
      const copy = element('div', null, 'ink-listing-copy');
      copy.append(element('h2', t(...item.title)));
      if (item.description) {
        const duration = new Intl.NumberFormat(t('ar','en')).format(item.challengeMinutes ?? item.minutes);
        const estimate = item.challengeMinutes
          ? t('حد التحدي '+duration+' دقيقة · تدريب مفتوح', duration+'-minute challenge · untimed practice')
          : t(item.minutes === 2 ? 'قرابة دقيقتين' : 'نحو '+duration+' دقائق', 'About '+duration+' minutes');
        copy.append(element('p', t(...item.description)), element('small', estimate));
      }
      copy.append(element('span', t(...item.action), 'ink-entry-action'));
      card.append(image, copy);
      programme.append(card);
    }
    select(collections.some(([value])=>value===requested) ? requested : 'all',false);
    root.append(filters,programme);
  }
});
