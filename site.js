(() => {
  const groups = [];
  for (const bar of document.querySelectorAll('.switcher')) {
    const tabs = [...bar.querySelectorAll('a')];
    const panels = tabs.map(tab => document.querySelector(tab.hash));
    const section = bar.closest('section');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', section.querySelector('h2').textContent);
    const activate = index => {
      tabs.forEach((tab, i) => {
        const selected = index === i;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        panels[i].hidden = !selected;
        if (!selected) panels[i].querySelector('video')?.pause();
      });
    };
    tabs.forEach((tab, i) => {
      tab.id = panels[i].id + '-tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', tab.id);
      panels[i].tabIndex = 0;
      tab.addEventListener('click', event => {
        event.preventDefault();
        activate(i);
        history.replaceState(null, '', tab.hash);
      });
      tab.addEventListener('keydown', event => {
        const next = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length,
          Home:0, End:tabs.length-1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      });
    });
    activate(0);
    groups.push({tabs, activate, bar});
  }
  function followLink() {
    for (const {tabs, activate, bar} of groups) {
      const index = tabs.findIndex(tab => tab.hash === location.hash);
      if (index < 0) continue;
      activate(index);
      requestAnimationFrame(() => bar.scrollIntoView({block:'start', behavior:'instant'}));
    }
  }
  window.addEventListener('hashchange', followLink);
  followLink();

  const nav = [...document.querySelectorAll('nav a')];
  const sections = nav.map(link => document.querySelector(link.hash));
  let active;
  function showPosition() {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
    const current = atEnd ? nav.length - 1 : Math.max(0, sections.findLastIndex(el => el.getBoundingClientRect().top <= 110));
    if (active === current) return;
    nav.forEach((a,i) => {
      if (i === current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    active = current;
  }
  window.addEventListener('scroll', showPosition, {passive:true});
  window.addEventListener('resize', showPosition);
  showPosition();
  const paths = document.querySelectorAll('[data-line]');
  for (const row of document.querySelectorAll('tr[data-key]')) {
    row.addEventListener('pointerenter',() => paths.forEach(p => p.classList.toggle('faded',p.dataset.line !== row.dataset.key)));
    row.addEventListener('pointerleave',() => paths.forEach(p => p.classList.remove('faded')));
  }

  // A proxy can truncate the counter image even when a visit was counted.
  // Fetch an aggregate snapshot instead of requesting the counting URL again.
  async function showRegionSummary(slot, fallback) {
    slot.replaceChildren(fallback);
    try {
      const response = await fetch('https://raw.githubusercontent.com/manifoldai-research/phydive/codex/visitor-summary/regions.json', {
        credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(7500)
      });
      if (!response.ok) return;
      const {asOf, regions, top} = await response.json();
      if (!Number.isInteger(regions) || regions < 1 || regions > 500 ||
          !Array.isArray(top) || top.length !== Math.min(regions, 6) ||
          !/^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/.test(asOf)) return;
      const list = document.createElement('dl');
      list.className = 'region-list';
      const names = new Intl.DisplayNames(['en'], {type:'region'});
      const numbers = new Intl.NumberFormat('en', {notation:'compact', maximumFractionDigits:1});
      for (const [code, count] of top) {
        if (!/^[A-Z]{2}$/.test(code) || !Number.isSafeInteger(count) || count < 1) return;
        const name = document.createElement('dt');
        const value = document.createElement('dd');
        name.title = names.of(code);
        name.textContent = top.length > 3 ? code : name.title;
        value.textContent = numbers.format(count);
        value.title = count.toLocaleString('en');
        list.append(name, value);
      }
      if (top.length > 3) list.classList.add('compact');
      const time = document.createElement('time');
      time.dateTime = asOf;
      time.textContent = 'As of ' + asOf.slice(0, 16).replace('T',' ') + ' UTC';
      fallback.textContent = 'Flag Counter report';
      slot.replaceChildren(list, time, fallback);
    } catch {
      // The public report link remains usable without the cached figures.
    }
  }

  // Count only published page loads, never tab changes or previews.
  const published = location.origin === 'https://manifoldai-research.github.io'
    && /^\/phydive\/(?:index\.html)?$/.test(location.pathname);
  if (published && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
    const slot = document.querySelector('.visitor-tally');
    const counter = document.querySelector('#region-counter').content.firstElementChild.cloneNode(true);
    const image = counter.querySelector('img');
    const fallback = slot.firstElementChild;
    function updateCounter() {
      if (image.naturalWidth <= 1 || image.naturalHeight <= 1) showRegionSummary(slot, fallback);
    }
    image.addEventListener('error', updateCounter, {once:true});
    image.addEventListener('load', updateCounter, {once:true});
    slot.replaceChildren(counter);
  }
})();
