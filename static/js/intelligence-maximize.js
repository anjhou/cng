/* Expand existing frames without moving or cloning their contents. */
(()=>{
 const main=document.querySelector('main.hce-intelligence'); if(!main)return;
 const selector=':scope > .panel, :scope > .price-panel, :scope > section:not(.tab-content), #weeklyTab > .panel, #monthlyTab > .panel, #reports > section, #price-sections > *';
 let active=null, priorOverflow='';
 function resize(frame){requestAnimationFrame(()=>{frame.querySelectorAll('canvas').forEach(c=>{const chart=window.Chart?.getChart?.(c);if(chart)chart.resize();});window.dispatchEvent(new Event('resize'));});}
 function restore(){if(!active)return;const frame=active;active=null;frame.classList.remove('hce-expanded');document.body.style.overflow=priorOverflow;const b=frame.querySelector(':scope > .hce-expand-control');if(b){b.textContent='⛶';b.title='Maximize frame';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded','false');}resize(frame);if(b?.isConnected)b.focus({preventScroll:true});}
 function toggle(frame,b){if(active===frame){restore();return;}if(active)restore();active=frame;priorOverflow=document.body.style.overflow;document.body.style.overflow='hidden';frame.classList.add('hce-expanded');b.textContent='×';b.title='Restore frame';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded','true');resize(frame);}
 function scan(){if(active&&!active.isConnected)restore();main.querySelectorAll(selector).forEach(frame=>{if(frame.querySelector(':scope > .hce-expand-control'))return;frame.classList.add('hce-expandable');const b=document.createElement('button');b.type='button';b.className='hce-expand-control';b.textContent='⛶';b.title='Maximize frame';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded','false');b.addEventListener('click',()=>toggle(frame,b));frame.prepend(b);});}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){e.preventDefault();restore();}});scan();new MutationObserver(scan).observe(main,{childList:true,subtree:true});
})();
