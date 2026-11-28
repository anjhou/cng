'use strict';
const api526 = ['D','E','F','G','H','J','K','L','M','N','P','Q','R','T'].map((letter,i)=>({letter,area:[.110,.196,.307,.503,.785,1.287,1.838,2.853,3.600,4.340,6.380,11.050,16,26][i]}));
const el=id=>document.getElementById(id);
let result=null;
function solve(v){
 const {W,Pset,T,MW,k,Z,Kd,Kb,bp}=v;
 if(!Object.values(v).every(Number.isFinite)||W<=0||Pset<=0||T<=-459.67||MW<=0||k<=1||Z<=0||Kd<=0||Kd>1||Kb<=0||Kb>1||bp<0) throw Error('Check positive inputs, k > 1 and coefficients ≤ 1.');
 const P1=1.1*Pset+14.7,P2=bp*Pset/100+14.7,r=P2/P1,rc=(2/(k+1))**(k/(k-1));
 if(r>=1) throw Error('Backpressure must be below relieving pressure.');
 const C=520*Math.sqrt(k*(2/(k+1))**((k+1)/(k-1)));
 const F=r<=rc?1:Math.sqrt((r**(2/k)-r**((k+1)/k))/(rc**(2/k)-rc**((k+1)/k)));
 const flux=C*Kd*Kb*P1*Math.sqrt(MW/((T+459.67)*Z))*F;
 const A=W/flux, selected=api526.find(o=>o.area>=A), peak=selected?selected.area*flux:null;
 return {...v,P1,P2,r,rc,C,F,A,selected,peak,criticalPeak:selected?selected.area*flux/F:null,scfh:peak===null?null:peak*379.48/MW,regime:r<=rc?'Critical':'Subcritical'};
}
const fmt=(x,d=0)=>x.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
function calculateRelief(){
 try{
 const v=Object.fromEntries(['W','Pset','T','MW','k','Z','Kd','Kb'].map(id=>[id,el(id).valueAsNumber]));v.bp=el('backpressurePct').valueAsNumber;
 result=solve(v);const s=result;const type=document.querySelector('input[name=valveType]:checked').value;
 el('area').textContent=fmt(s.A,4);el('diameter').textContent=fmt(Math.sqrt(4*s.A/Math.PI),4);el('orifice').textContent=s.selected?`${s.selected.letter} (${s.selected.area.toFixed(3)})`:'Larger than T';el('relievingPressure').textContent=fmt(s.P1,2);el('backpressure').textContent=fmt(s.P2-14.7,2);
 el('regime').textContent=`${s.regime} · r ${s.r.toFixed(3)} / rc ${s.rc.toFixed(3)} · F ${s.F.toFixed(3)}`;
 el('orificeStatus').textContent=s.selected?'Selected: '+s.selected.letter+' · Verify vendor limits':'No standard orifice fits.';
 el('rvTip').textContent=`Valve: ${type}\nSet / full-open: ${fmt(s.Pset,1)} / ${fmt(s.Pset*1.1,1)} psig\nBackpressure: ${fmt(s.P2-14.7,1)} psig; Kb ${s.Kb}\n${s.regime}; r ${s.r.toFixed(3)}; rc ${s.rc.toFixed(3)}\nOrifice: ${s.selected?.letter||'None'}\nPeak: ${s.peak===null?'Unavailable':fmt(s.peak)+' lb/hr | '+fmt(s.scfh)+' SCFH'}\nCritical capacity: ${s.criticalPeak===null?'Unavailable':fmt(s.criticalPeak)+' lb/hr | '+fmt(s.criticalPeak*379.48/s.MW)+' SCFH'}\nIllustrative cycle; vendor verification required.`;
 }catch(e){result=null;for(const id of ['area','diameter','orifice','relievingPressure','backpressure','regime'])el(id).textContent='—';el('orificeStatus').textContent=e.message;el('rvTip').textContent=e.message;}
 document.querySelectorAll('[data-orifice]').forEach(td=>td.classList.toggle('selected-orifice',td.dataset.orifice===result?.selected?.letter));drawChart();
}
function flowSamples(s){return Array.from({length:81},(_,i)=>{const t=i/20,lift=(1-Math.cos(Math.PI*t))/2;return {t,lift,mass:s.peak*lift,volume:s.scfh*lift};});}
function drawChart(){
 const svg=el('flowPlot');if(!svg)return;svg.replaceChildren();el('flowTip').hidden=true;svg.onpointermove=null;svg.onpointerleave=null;const ns='http://www.w3.org/2000/svg';
 function add(tag,attrs,txt){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(txt!==undefined)n.textContent=txt;svg.append(n);return n;}
 const text=(x,y,t,anchor='start',fill='#17334e')=>add('text',{x,y,'font-size':8,'text-anchor':anchor,fill},t);
 if(result?.peak==null){text(150,55,'No valid selected orifice','middle');return;}
 const s=result,L=45,R=252,U=30,B=88;
 text(L,9,'lb/hr','middle','#0057c8');text(R,9,'SCFH','middle','#b91c1c');text(150,9,'Valve opening (%)','middle');
 for(let i=0;i<=2;i++){const y=B-(B-U)*i/2;add('path',{d:`M${L} ${y}H${R}`,stroke:'#d5dfe8'});text(L-3,y+3,fmt(s.peak*i/2),'end','#0057c8');text(R+3,y+3,fmt(s.scfh*i/2),'start','#b91c1c');}
 const samples=flowSamples(s);
 for(let i=0;i<=8;i++){const t=i/2,x=L+(R-L)*t/4;text(x,101,t.toFixed(1),'middle');text(x,23,String(Math.round(50*(1-Math.cos(Math.PI*t)))),'middle');}
 text(150,116,'Time (sec) · 2 s cycle','middle');
 const pts=samples.map(p=>`${L+(R-L)*p.t/4},${B-(B-U)*p.lift}`).join(' ');
 add('polyline',{points:pts,fill:'none',stroke:'#0057c8','stroke-width':2.5,'stroke-linejoin':'round'});add('polyline',{points:pts,fill:'none',stroke:'#b91c1c','stroke-width':1.5,'stroke-dasharray':'4 4','stroke-linejoin':'round'});
 samples.filter((p,i)=>i%10===0).forEach(p=>{const n=add('circle',{cx:L+(R-L)*p.t/4,cy:B-(B-U)*p.lift,r:2.5,fill:'#0057c8',stroke:'#fff','stroke-width':.8,tabindex:0});n.setAttribute('aria-label',`${p.t.toFixed(2)} sec: ${fmt(p.mass)} lb/hr | ${fmt(p.volume)} SCFH`);n.addEventListener('focus',()=>show(p));n.addEventListener('blur',hide);});
 const tip=el('flowTip');
 const guide=add('path',{stroke:'#64748b','stroke-dasharray':'2 2','pointer-events':'none',visibility:'hidden'});
 const dot=add('circle',{r:3.5,fill:'#007f86',stroke:'white','pointer-events':'none',visibility:'hidden'});
 function show(p){const x=L+(R-L)*p.t/4,y=B-(B-U)*p.lift;guide.setAttribute('d',`M${x} ${U}V${B}`);dot.setAttribute('cx',x);dot.setAttribute('cy',y);guide.setAttribute('visibility','visible');dot.setAttribute('visibility','visible');const phase=p.t%2;const status=phase===0?'Closed':phase===1?'Fully open':phase<1?'Opening':'Closing';tip.textContent=`Time: ${p.t.toFixed(2)} sec\nMass: ${fmt(p.mass)} lb/hr\nVolume: ${fmt(p.volume)} SCFH\nOpening: ${fmt(p.lift*100,1)}% · ${status}\nRegime: ${s.regime}\nCritical capacity: ${fmt(s.criticalPeak*p.lift)} lb/hr | ${fmt(s.criticalPeak*p.lift*379.48/s.MW)} SCFH`;tip.hidden=false;}
 function hide(){tip.hidden=true;guide.setAttribute('visibility','hidden');dot.setAttribute('visibility','hidden');}
 svg.onpointermove=e=>{const m=svg.getScreenCTM();if(!m)return;const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());if(pt.x<L||pt.x>R||pt.y<U-8||pt.y>B+8){hide();return;}show(samples[Math.max(0,Math.min(80,Math.round((pt.x-L)/(R-L)*80)))]);};svg.onpointerleave=hide;

}
function init(){for(let i=0;i<7;i++){const tr=document.createElement('tr');for(const o of [api526[i],api526[i+7]])for(const val of [o.letter,o.area.toFixed(3)]){const td=document.createElement('td');td.dataset.orifice=o.letter;td.textContent=val;tr.append(td);}el('orificeRows').append(tr);}
 const presets={conventional:10,balanced:50,pilot:90};
 document.querySelectorAll('input[name=valveType]').forEach(n=>n.addEventListener('change',()=>{if(n.checked){el('backpressurePct').value=presets[n.value];calculateRelief();}}));
 el('backpressurePct').addEventListener('change',calculateRelief);
 function toggleView(){const chart=el('flowChart'),graphic=el('valveGraphic');chart.hidden=!chart.hidden;graphic.hidden=!chart.hidden;el('toggleFlow').textContent=chart.hidden?'Show Flow Chart':'Show Relief Valve';el('toggleFlow').setAttribute('aria-pressed',String(!chart.hidden));drawChart();} let timer;function restart(){clearInterval(timer);timer=setInterval(toggleView,6000);} el('toggleFlow').addEventListener('click',()=>{toggleView();restart();});calculateRelief();restart();}
if(typeof document!=='undefined')init();
if(typeof module!=='undefined')module.exports={solve,flowSamples};
