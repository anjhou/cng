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
  function syncServicesLinks() {
    for (const menu of document.querySelectorAll('.hce-menu')) {
      if (menu.querySelector('summary')?.textContent.trim().toLowerCase() !== 'consulting') continue;
      const mega = menu.querySelector('.hce-mega');
      if (!mega) continue;
      let group = Array.from(mega.querySelectorAll('strong, b')).find(h => h.textContent.trim() === 'Services')?.parentElement;
      if (!group) {
        group = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = 'Services'; group.append(heading); mega.append(group);
      }
      for (const label of ['Studies', 'Subscriptions', 'Consultancy']) {
        let link = Array.from(group.querySelectorAll('a')).find(a => a.textContent.trim() === label);
        if (!link) { link = document.createElement('a'); link.textContent = label; group.append(link); }
        link.setAttribute('href', '/prod-library.html');
      }
    }
  }
  syncExamLinks();
  syncReferenceLink();
  syncServicesLinks();
  void Promise.all([loadFragment('header','/header.html?v=20261206-services','header',true),loadFragment('footer','/footer.html','footer')]).then(() => { syncExamLinks(); syncReferenceLink(); syncServicesLinks(); });
})();
