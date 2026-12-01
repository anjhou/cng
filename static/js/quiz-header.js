/* Homepage is the canonical navigation source. Only mount its header, never its page body. */
(async()=>{
 const host=document.getElementById('site-header');
 try{
  const res=await fetch('/',{cache:'no-cache'});if(!res.ok)throw Error('Homepage HTTP '+res.status);
  const doc=new DOMParser().parseFromString(await res.text(),'text/html');
  const nav=[...doc.querySelectorAll('nav,[role=navigation]')].find(n=>/Consulting/i.test(n.textContent)&&/Engineering tools/i.test(n.textContent));
  const header=nav?.closest('header')||[...doc.querySelectorAll('header')].find(h=>/Consulting/i.test(h.textContent)&&/Engineering tools/i.test(h.textContent));
  if(!header)throw Error('Homepage header not identifiable');
  const base=res.url;
  for(const old of doc.querySelectorAll('link[rel=stylesheet],style')){
   const fresh=old.cloneNode(true);if(old.tagName==='LINK'){fresh.href=new URL(old.getAttribute('href'),base).href;if([...document.querySelectorAll('link')].some(n=>n.href===fresh.href))continue;}document.head.insertBefore(fresh,document.querySelector('link[href*="quiz.css"]'));
  }
  // Copy homepage body classes for shared navigation selectors.
  for(const c of doc.body.classList)document.body.classList.add(c);
  const fragment=header.cloneNode(true);fragment.querySelectorAll('script').forEach(n=>n.remove());
  for(const n of fragment.querySelectorAll('[href],[src]'))for(const attr of ['href','src']){const v=n.getAttribute(attr);if(v&&!/^(mailto:|tel:|javascript:|data:)/i.test(v))n.setAttribute(attr,new URL(v,base).href);}
  host.replaceChildren(fragment);
  // Load only dedicated navigation scripts, not homepage charts or other application code.
  const scripts=[...doc.querySelectorAll('script[src]')].filter(s=>/(?:^|[\/_.-])(header|navigation|nav|menu)(?:[\/_.-]|$)/i.test(new URL(s.getAttribute('src'),base).pathname));
  for(const old of scripts){const s=document.createElement('script');for(const a of old.attributes)s.setAttribute(a.name,a.value);s.src=new URL(old.getAttribute('src'),base).href;await new Promise((resolve,reject)=>{s.onload=resolve;s.onerror=reject;document.head.append(s);});}
  // Native details menus need no JS. For uninitialized aria-controlled mobile menus, provide a fallback.
  fragment.addEventListener('click',e=>{const b=e.target.closest('button[aria-controls][aria-expanded]');if(!b||b.closest('details')||scripts.length)return;const panel=document.getElementById(b.getAttribute('aria-controls'));if(!panel)return;const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));panel.hidden=!open;panel.classList.toggle('open',open);});
  document.dispatchEvent(new CustomEvent('hce:header-loaded'));
 }catch(err){console.error('Homepage navigation unavailable',err);if(!host.children.length){const a=document.createElement('a');a.href='/';a.textContent='Houston Chemical & Energy — Home';host.append(a);} }
})();
