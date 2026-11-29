// Static pages already contain their shared shell; fetch only missing fragments.
(() => {
  async function loadFragment(id, url, selector) {
    const el = document.getElementById(id);
    if (!el || el.querySelector(selector)) return;
    try {
      const response = await fetch(url, {cache: 'no-cache'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      el.innerHTML = await response.text();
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

  // Update embedded headers without an additional network request.
  function updateNavigation() {
    document.querySelectorAll('.hce-nav').forEach(nav => {
      const findMenu = name => Array.from(nav.querySelectorAll('details.hce-menu')).find(m => m.querySelector('summary')?.textContent.trim().toLowerCase() === name);
      const consulting = findMenu('consulting'), engineering = findMenu('engineering tools');
      if (!consulting || !engineering) return;
      const group = (menu, name) => {
        const mega = menu.querySelector('.hce-mega');
        if (!mega) return null;
        let g = Array.from(mega.children).find(x => x.querySelector('strong')?.textContent.trim().toLowerCase() === name.toLowerCase());
        if (!g) { g = document.createElement('div'); const h = document.createElement('strong'); h.textContent = name; g.append(h); mega.append(g); }
        return g;
      };
      const move = (href, target, label) => {
        if (!target) return;
        const matches = Array.from(nav.querySelectorAll('a')).filter(a => a.getAttribute('href')?.toLowerCase() === href.toLowerCase());
        let a = matches.find(a => target.contains(a)) || matches.find(a => consulting.contains(a)) || matches[0];
        if (!a) { a = document.createElement('a'); a.textContent = label; }
        a.setAttribute('href', href); target.append(a);
        matches.filter(x => x !== a && (consulting.contains(x) || target.contains(x))).forEach(x => x.remove());
      };
      const resources = group(consulting, 'Project Resources'), deliverables = group(consulting, 'Deliverables');
      move('/Vendors.html', resources, 'Fabricators & vendors'); move('/vendor.html', resources, 'Vendor');
      move('/cngpfd.html', deliverables, 'Process flow diagram tools'); move('/pfd-template.html', deliverables, 'Process flow diagram viewer');
      move('/Training.html', group(consulting, 'Project development'), 'Training');
      consulting.querySelectorAll('a').forEach(a => { if (['modeling','model review','relief','instrumentation','relief review'].includes(a.textContent.trim().toLowerCase())) a.remove(); });
      const plants = findMenu('plants') || findMenu('database') || findMenu('databases') || findMenu('locations');
      const contact = findMenu('contact us') || findMenu('company');
      const intelligence = findMenu('intelligence');
      const path = a => { try { return new URL(a.getAttribute('href'), location.origin).pathname.toLowerCase(); } catch { return ''; } };
      consulting.querySelectorAll('a').forEach(a => { if (a.textContent.trim().toLowerCase() === 'front-end project development') a.remove(); });
      engineering.querySelectorAll('a').forEach(a => { if (path(a) === '/relief.html' || path(a) === '/relief') a.textContent = 'Size Relief Valve'; if (path(a) === '/relief-size.html' || path(a) === '/relief-size') a.textContent = 'Fire Relief Sizing'; });
      intelligence?.querySelectorAll('a').forEach(a => { if (path(a) === '/price.html') a.remove(); });
      if (plants) {
        plants.querySelector('summary').textContent = 'Plants';
        const overview = plants.querySelector('.hce-overview'); if (overview) overview.textContent = 'Explore plants →';
        const target = group(plants, 'Plant models');
        nav.querySelectorAll('.hce-mega > div').forEach(g => {
          if (g === target || g.querySelector('strong')?.textContent.trim().toLowerCase() !== 'plant models') return;
          g.querySelectorAll('a').forEach(a => { if (!Array.from(target.querySelectorAll('a')).some(b => path(b) === path(a))) target.append(a); }); g.remove();
        });
      }

      // Engineering menu taxonomy; normalize older embedded headers too.
      const taxonomy = {"Deliverables": [["Flowsheet", "/Flowsheet.html"], ["Process flow diagram tools", "/cngpfd.html"], ["Process flow diagram viewer", "/pfd-template.html"], ["System Design", "/System-design.html"]], "Equipment Sizing": [["Centrifugal Pump Sizing", "/pump-cent.html"], ["Fire Relief Sizing", "/relief-size.html"], ["HEX-HTR-CLR", "/hex.html"], ["Orifice Plate", "/orifice-liq.html"], ["Pipe Size", "/pipe.html"], ["Pump Sizing", "/pump-size.html"], ["Reciprocating Pump Sizing", "/pump-rpt.html"], ["Rotating Equipment", "/rotating.html"], ["Separator Sizing", "/sep-size.html"], ["Size Relief Valve", "/relief.html"], ["Valve Cv", "/valve-nkv.html"]], "Hydraulics": [["Annular Flow", "/annular-flow.html"], ["Column Hydraulic", "/column.html"], ["Compressible Gas Flow", "/Comgas.html"], ["Flow Hydraulics", "/pipe-flow.html"], ["Flow Model", "/hem-tpflow.html"], ["Vortex Gravity Flow", "/froude-gravity.html"]], "Calculations": [["Crude Distillation Tower", "/Crude-Tower.html"], ["Property", "/property.html"], ["Unit Conversion", "/conversion.html"], ["Vapor–liquid analysis", "/sep-liq-vap.html"], ["Gasoline blender", "/gasoline-blender.html"], ["Sustainability tools", "/tools.html"], ["ULSD blender", "/diesel-blend-optimizer.html"]], "Exams Practice": [["EIT/PE quizzes", "/Quiz.html"], ["Training & getting started", "/training1.html"]]};
      const canonical = p => p.toLowerCase().replace(/\.html$/, '').replace(/\/$/, '');
      for (const [name, items] of Object.entries(taxonomy)) {
        const target = group(name === 'Deliverables' ? consulting : engineering, name);
        for (const [label, href] of items) {
          const matches = [...consulting.querySelectorAll('a'), ...engineering.querySelectorAll('a')].filter(a => canonical(path(a)) === canonical(href));
          const a = matches.find(a => target.contains(a)) || matches[0] || document.createElement('a');
          a.setAttribute('href', href); a.textContent = label; target.append(a);
          matches.filter(b => b !== a).forEach(b => b.remove());
        }
      }
      // If an older embedded header has a separate Vapor link, preserve its URL.
      const calc = group(engineering, 'Calculations');
      engineering.querySelectorAll('a').forEach(a => {
        if (a.textContent.trim().toLowerCase() === 'vapor') calc.append(a);
      });
      engineering.querySelectorAll('.hce-mega > div').forEach(g => {
        if (!g.querySelector('a')) g.remove();
      });

      if (contact) {
        contact.querySelector('summary').textContent = 'Contact Us';
        const target = group(contact, 'About & contact');
        let a = Array.from(contact.querySelectorAll('a')).find(a => ['/product','/product.html'].includes(path(a)));
        if (!a) a = document.createElement('a'); a.href = '/product'; a.textContent = 'Products'; target.append(a);
      }

    });
    const compare = (a,b) => { const x=a.textContent.trim().toLowerCase(), y=b.textContent.trim().toLowerCase(); return x<y?-1:x>y?1:0; };
    document.querySelectorAll('.hce-nav .hce-mega').forEach(mega => {
      const groups = Array.from(mega.children).filter(el => el.tagName === 'DIV' && el.querySelector('strong'));
      groups.forEach(group => {
        Array.from(group.children).filter(el => el.tagName === 'A').sort(compare).forEach(link => group.append(link));
      });
      groups.sort((a,b) => compare(a.querySelector('strong'), b.querySelector('strong'))).forEach(group => mega.append(group));
    });
  }
  updateNavigation();
  void Promise.all([loadFragment('header','/header.html','header'),loadFragment('footer','/footer.html','footer')]).then(updateNavigation);
})();
