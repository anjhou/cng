/* Open a dedicated, independently resizable view of a dashboard frame. */
(()=>{
 const main=document.querySelector('main.hce-intelligence'); if(!main)return;
 const selector=':scope > .panel, :scope > .price-panel, :scope > section:not(.tab-content), #weeklyTab > .panel, #monthlyTab > .panel, #reports > section, #price-sections > *';
 const params=new URLSearchParams(location.search), target=params.get('hceFrame');
 const frames=()=>Array.from(main.querySelectorAll(selector));
 const key=(f,i)=>f.id?'id:'+f.id:'index:'+i;
 let selected=null, pending=false;
 function resize(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;selected?.querySelectorAll('canvas').forEach(c=>window.Chart?.getChart?.(c)?.resize());});}
 function openFrame(frame){const url=new URL(location.href);url.searchParams.set('hceFrame',key(frame,frames().indexOf(frame)));url.hash='';const w=window.open(url.href,'_blank','popup=yes,resizable=yes,scrollbars=yes,width=1000,height=700');if(!w)alert('Allow pop-ups for this website to open the frame in a new window.');}
 function show(frame){if(selected===frame)return;document.querySelectorAll('.hce-popup-path,.hce-popup-frame').forEach(e=>e.classList.remove('hce-popup-path','hce-popup-frame'));selected=frame;frame.classList.add('hce-popup-frame');for(let p=frame.parentElement;p;p=p.parentElement)p.classList.add('hce-popup-path');document.body.classList.add('hce-popup-view');const heading=frame.querySelector('h1,h2,h3,h4');if(heading)document.title=heading.textContent.trim()+' | HoustonCNG';resize();}
 function scan(){const list=frames();if(target!==null){const f=list.find((f,i)=>key(f,i)===target);if(f){show(f);document.getElementById('hce-popup-wait')?.remove();}return;}list.forEach(f=>{if(f.querySelector(':scope > .hce-expand-control'))return;f.classList.add('hce-expandable');const b=document.createElement('button');b.type='button';b.className='hce-expand-control';b.textContent='↗';b.title='Open frame in resizable window';b.setAttribute('aria-label',b.title);b.addEventListener('click',()=>openFrame(f));f.prepend(b);});}
 if(target!==null){document.body.classList.add('hce-popup-loading');const wait=document.createElement('div');wait.id='hce-popup-wait';wait.textContent='Loading selected frame…';document.body.append(wait);window.addEventListener('resize',resize);}
 scan();new MutationObserver(scan).observe(main,{childList:true,subtree:true});
})();
