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
  void Promise.all([loadFragment('header','/header.html?v=20261202-flowsheet-link','header',true),loadFragment('footer','/footer.html','footer')]);
})();
