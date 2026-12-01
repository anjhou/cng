/* Shared site navigation: load the canonical fragment, not a copied menu. */
(async function(){
 const host=document.getElementById('site-header');
 try {
  const res=await fetch('/header.html',{cache:'no-cache'}); if(!res.ok)throw Error('HTTP '+res.status);
  const doc=new DOMParser().parseFromString(await res.text(),'text/html');
  if(!doc.querySelector('nav,header,[role=navigation]'))throw Error('No navigation in shared fragment');
  for(const link of doc.querySelectorAll('link[rel=stylesheet]')) {const node=document.createElement('link');node.rel='stylesheet';node.href=new URL(link.getAttribute('href'),res.url).href;if(!Array.from(document.querySelectorAll('link')).some(x=>x.href===node.href))document.head.append(node);}
  for(const style of doc.querySelectorAll('style'))document.head.append(style.cloneNode(true));
  const scripts=Array.from(doc.querySelectorAll('script'));scripts.forEach(x=>x.remove());doc.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
  host.replaceChildren(...Array.from(doc.body.childNodes));
  for(const prior of scripts){const script=document.createElement('script');for(const a of prior.attributes)script.setAttribute(a.name,a.value);if(prior.src||prior.getAttribute('src')){script.src=new URL(prior.getAttribute('src'),res.url).href;await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script);});}else{script.textContent=prior.textContent;document.head.append(script);}}
  document.dispatchEvent(new CustomEvent('hce:header-loaded'));
 }catch(err){console.error('Shared navigation unavailable',err);if(!host.children.length){const a=document.createElement('a');a.href='/';a.textContent='Houston Chemical & Energy — Home';host.append(a);}const note=document.createElement('small');note.textContent=' Navigation could not be fully loaded. Use Home to browse the website.';host.append(note);}
})();
