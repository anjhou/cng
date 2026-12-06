// Shared navigation: refresh embedded headers, retain fallback on network failure.
(() => {
  async function loadFragment(id, url, selector, refresh = false) {
    const el = document.getElementById(id);
    if (!el || (!refresh && el.querySelector(selector))) return;
    try {
      const response = await fetch(url, {cache: 'no-store'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const fragment = doc.querySelector(selector);
      if (!fragment || (id === 'header' && !fragment.querySelector('nav.hce-nav'))) throw new Error('Invalid shared fragment');
      el.replaceChildren(document.importNode(fragment, true));
    } catch (error) { console.error('Shared fragment:', url, error); }
  }
  const menus = () => Array.from(document.querySelectorAll('.hce-menu'));
  document.addEventListener('toggle', event => {
    if (event.target.matches?.('.hce-menu') && event.target.open) {
      menus().forEach(menu => { if (menu !== event.target) menu.open = false; });
    }
  }, true);
  document.addEventListener('click', event => {
    if (!event.target.closest('.hce-menu')) menus().forEach(menu => menu.open = false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') menus().forEach(menu => {
      if (menu.open) { menu.open = false; menu.querySelector('summary')?.focus(); }
    });
  });
  function syncExamLinks() {
    for (const heading of document.querySelectorAll('.hce-menu strong, .hce-menu b')) {
      if (heading.textContent.trim() !== 'Exam Practice') continue;
      const group = heading.parentElement;
      let anchor = Array.from(group.querySelectorAll('a')).find(a => a.textContent.trim() === 'EIT/PE quizzes') || heading;
      for (const [slug, label] of [['analytics','Analytics'],['library','Library'],['player','Player']]) {
        const href = '/exam-' + slug + '.html';
        let link = group.querySelector('a[href="' + href + '"]');
        if (!link) { link = document.createElement('a'); link.href = href; link.textContent = 'Exam ' + label; anchor.after(link); }
        anchor = link;
      }
    }
  }
  function syncReferenceLink() {
    for (const heading of document.querySelectorAll('.hce-menu strong, .hce-menu b')) {
      if (heading.textContent.trim() !== 'Calculations') continue;
      const menu = heading.closest('.hce-menu');
      if (menu.querySelector('summary')?.textContent.trim().toLowerCase() !== 'engineering tools') continue;
      const group = heading.parentElement;
      if (group.querySelector('a[href="/reference.html"], a[href="reference.html"]')) continue;
      const link = document.createElement('a');
      link.href = '/reference.html'; link.textContent = 'Reference';
      const next = Array.from(group.querySelectorAll('a')).find(a => a.textContent.trim().localeCompare('Reference') > 0);
      if (next) next.before(link); else group.append(link);
    }
  }
  function syncDeliverablesLinks() {
    for (const menu of document.querySelectorAll('.hce-menu')) {
      if (menu.querySelector('summary')?.textContent.trim().toLowerCase() !== 'consulting') continue;
      const mega = menu.querySelector('.hce-mega');
      if (!mega) continue;
      const groups = Array.from(mega.querySelectorAll('strong, b'));
      let group = groups.find(h => h.textContent.trim() === 'Deliverables')?.parentElement;
      if (!group) {
        group = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = 'Deliverables'; group.append(heading);
        const overview = mega.querySelector('.hce-overview');
        if (overview) overview.after(group); else mega.prepend(group);
      }
      for (const h of groups.filter(h => h.textContent.trim() === 'Services')) {
        h.parentElement.remove();
      }
      const removed = new Set(['process flow diagram tools','process flow diagram viewer','flowsheet']);
      for (const link of group.querySelectorAll('a')) {
        if (removed.has(link.textContent.trim().toLowerCase())) link.remove();
      }
      for (const [label, href] of [['Consultancy','/prod-library.html'],['Studies','/prod-library.html'],['Subscriptions','/prod-library.html'],['System Design','/System-design.html']]) {
        const matches = Array.from(group.querySelectorAll('a')).filter(a => a.textContent.trim().toLowerCase() === label.toLowerCase());
        const link = matches.shift() || document.createElement('a');
        matches.forEach(a => a.remove());
        link.textContent = label; link.setAttribute('href', href); group.append(link);
      }
      const development = groups.find(h => h.textContent.trim().toLowerCase() === 'project development')?.parentElement;
      if (development) {
        const matches = Array.from(development.querySelectorAll('a')).filter(a => a.textContent.trim().toLowerCase() === 'flowsheet');
        const link = matches.shift() || document.createElement('a');
        matches.forEach(a => a.remove());
        link.textContent = 'Flowsheet'; link.setAttribute('href', '/flowsheet.html');
        const next = Array.from(development.querySelectorAll('a')).find(a => a !== link && a.textContent.trim().localeCompare('Flowsheet') > 0);
        if (next) next.before(link); else development.append(link);
      }
      Array.from(group.querySelectorAll('a')).sort((a,b) => a.textContent.trim().localeCompare(b.textContent.trim())).forEach(a => group.append(a));
    }
  }
  function syncMarketsLinks() {
    for (const menu of document.querySelectorAll('.hce-menu')) {
      const summary = menu.querySelector('summary');
      if (!['industries','markets'].includes(summary?.textContent.trim().toLowerCase())) continue;
      summary.textContent = 'Markets';
      const mega = menu.querySelector('.hce-mega');
      if (!mega) continue;
      const overview = mega.querySelector('.hce-overview');
      if (overview) overview.textContent = 'Explore markets →';
      const headings = Array.from(mega.querySelectorAll('strong,b'));
      const energy = headings.find(h => h.textContent.trim().toLowerCase() === 'energy')?.parentElement;
      if (energy) for (const a of energy.querySelectorAll('a')) {
        if (['h2-lng-to-c5','oil&gas','oil & gas','refined products'].includes(a.textContent.trim().toLowerCase())) a.remove();
      }
      const groups = headings.filter(h => h.textContent.trim().toLowerCase() === 'oil & gas');
      const group = groups.shift()?.parentElement || document.createElement('div');
      groups.forEach(h => h.parentElement.remove());
      const heading = document.createElement('strong'); heading.textContent = 'Oil & Gas'; group.replaceChildren(heading);
      for (const [label,href] of [["H2", "/Midstream.html"], ["LNG", "/Midstream.html"], ["NGLs", "/Midstream.html"], ["Condensate", "/Upstream.html"], ["Refined Products", "/Downstream.html"]]) {
        const a = document.createElement('a'); a.textContent = label; a.setAttribute('href',href); group.append(a);
      }
      mega.append(group);
    }
  }
  syncMarketsLinks();
  syncExamLinks();
  syncReferenceLink();
  syncDeliverablesLinks();
  void Promise.all([loadFragment('header','/header.html?v=20261206-markets','header',true),loadFragment('footer','/footer.html','footer')]).then(() => { syncExamLinks(); syncReferenceLink(); syncDeliverablesLinks(); syncMarketsLinks(); });
})();
