class CrudeEnergy {
 static calculate(r){
 const keys=['tin', 'tout', 'cp', 'vap', 'latent', 'reflux', 'ohsg', 'sssg', 'strip', 'loss', 'cool', 'mainreb']; const a=Object.fromEntries(keys.map(k=>[k,Number(document.getElementById('ctE_'+k).value)]));
 if(Object.values(a).some(v=>!Number.isFinite(v)||v<0)||a.tout<a.tin||a.vap>1||a.loss>=1||a.cp<=0||a.latent<=0||a.ohsg<=0||a.sssg<=0||r.feedRate<0||r.sg<=0)return null;
 const mass=(bpd,sg)=>bpd*42*8.3454*sg/24; const m=mass(r.feedRate,r.sg); const flow=i=>r.products[i]?.bpd||0;
 const furnace=m*(a.cp*(a.tout-a.tin)+a.vap*a.latent)/1e6/(1-a.loss);
 const overhead=mass(flow(0)+flow(1),a.ohsg)*(1+a.reflux); const condenser=overhead*(a.latent+a.cp*a.cool)/1e6;
 const groups=[[2],[3,4],[5,6]]; const sides=groups.map(g=>{const bpd=g.reduce((v,i)=>v+flow(i),0);return {bpd,reboiler:mass(bpd,a.sssg)*a.strip*a.latent/1e6,condenser:0}});
 return {a,furnace,condenser,mainreb:a.mainreb,sides,totalReboiler:a.mainreb+sides.reduce((v,x)=>v+x.reboiler,0)};
 }
 static report(e){if(!e)return '\nTHERMAL DUTIES: Invalid screening inputs.\n';const f=n=>n.toFixed(2);return '\nPRELIMINARY THERMAL DUTIES (MMBtu/h; screening estimates)\nFurnace fired duty: '+f(e.furnace)+'\nMain reboiler (user input): '+f(e.mainreb)+'\nMain condenser: '+f(e.condenser)+'\n'+e.sides.map((x,i)=>'Side stripper '+(i+1)+' reboiler: '+f(x.reboiler)+'; condenser: 0 (vapor return)').join('\n')+'\nTotal reboiler: '+f(e.totalReboiler)+'\nTotal condenser: '+f(e.condenser)+'\nAssumptions: '+JSON.stringify(e.a)+'\nNot a closed enthalpy balance; excludes pumparounds and detailed VLE. Gas flow treated as equivalent liquid volume.\n';}
}
