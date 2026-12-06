/* HCE date-axis presentation: retains original observations and tooltips. */
(function(root){
  'use strict';
  function month(value, temporal=false){
    if(value instanceof Date && !isNaN(value)) return value.toISOString().slice(0,7);
    if(typeof value==='number' && temporal && value>=0 && value<=4102444800000) return new Date(value).toISOString().slice(0,7);
    if(typeof value!=='string') return null;
    const m=value.trim().match(/^(\d{4})[-/](0?[1-9]|1[0-2])(?:[-/]\d{1,2}(?:[T ].*)?)?$/);
    if(m) return m[1]+'-'+m[2].padStart(2,'0');
    if(/^(?:\d{1,2}[-/ ](?:\d{1,2}|[A-Za-z]{3,9})[-/ ]\d{4}|[A-Za-z]{3,9}[ ,/-]+(?:\d{1,2}[ ,/-]+)?\d{4})$/.test(value.trim())){
      const d=new Date(value); if(!isNaN(d)) return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
    }
    return null;
  }
  const plugin={id:'hceMonthAxis',afterBuildTicks(chart,{scale}){
    if(scale.axis!=='x'||!scale.ticks.length) return;
    const temporal=scale.type==='time'||scale.type==='timeseries';
    const labels=scale.type==='category'?scale.getLabels():null;
    const format=v=>month(labels?labels[v]:v,temporal||(!labels&&typeof v==='number'&&v>=946684800000&&v<=4102444800000));
    const original=scale.ticks;
    if(!original.every(t=>format(t.value)!==null)) return;
    const unique=[]; const seen=new Set();
    for(const tick of original){const key=format(tick.value);if(!seen.has(key)){seen.add(key);unique.push(tick);}}
    const width=scale.maxWidth||chart.width||560;
    const limit=Math.max(2,Math.floor(Math.max(0,width-40)/120));
    const stride=Math.max(1,Math.ceil(unique.length/limit));
    scale.ticks=unique.filter((_,i)=>i%stride===0);
    scale.options.ticks.callback=v=>format(v);
    scale.options.ticks.autoSkip=false;
    scale.options.ticks.minRotation=0;
    scale.options.ticks.maxRotation=0;
    scale.options.ticks.padding=10;
    scale.options.grid.offset=false;
    scale.options.ticks.major={enabled:true};
    scale.ticks.forEach(t=>{t.major=true;});;
  }};
  if(root.Chart) root.Chart.register(plugin);
})(typeof window==='undefined'?globalThis:window);
