/* a measuring aid, loaded only when the address ends with ?perf : scrolls the home page top to bottom by itself and lists the slow frames, by section */
(()=>{
const out=document.createElement("pre");out.id="perf-out";out.style.cssText="position:fixed;z-index:99;left:0;right:0;bottom:0;max-height:55vh;overflow:auto;margin:0;padding:8px;background:#000d;color:#0f0;font:11px/1.35 monospace;white-space:pre-wrap;direction:ltr";
const loafs=[],shifts=[];let frames=[];
try{new PerformanceObserver(l=>l.getEntries().forEach(e=>loafs.push(e))).observe({type:"long-animation-frame",buffered:true})}catch(e){}
try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)shifts.push(e)})).observe({type:"layout-shift",buffered:true})}catch(e){}
const secs=()=>[...document.querySelectorAll(".hero,.work,.reel,.says,.how,.talk,.foot")].map(s=>({n:s.className.toString().split(" ")[0],top:s.getBoundingClientRect().top+scrollY})).sort((a,b)=>a.top-b.top);
const Q=new URLSearchParams(location.search);
if(Q.get("kill")){const st=document.createElement("style");st.textContent=Q.get("kill").split("|").map(k=>k+"{animation:none!important;transition:none!important}").join("");document.head.append(st)}
if(Q.get("hide")){const st=document.createElement("style");st.textContent=Q.get("hide").split("|").map(k=>k+"{display:none!important}").join("");document.head.append(st)}
const where=(y,S)=>{let n="?";for(const s of S)if(y+innerHeight*.5>=s.top)n=s.n;return n};
// ?perf&click=selector : instead of scrolling, taps that element (the first one) and lists any error after it
if(Q.get("click")){addEventListener("load",()=>setTimeout(()=>{const x=document.querySelector(Q.get("click"));if(x){x.scrollIntoView({block:"center"});const r=x.getBoundingClientRect();x.dispatchEvent(new MouseEvent("click",{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2}))}
  setTimeout(()=>{const E=window.__err||[];out.textContent=(x?"clicked ":"not found ")+Q.get("click")+"\nerrors "+E.length+"\n"+E.join("\n");document.body.append(out)},+(Q.get("after")||400))},+(Q.get("wait")||2500)))}
else addEventListener("load",()=>setTimeout(()=>{
  document.body.append(out);out.textContent="scrolling…";
  const S=secs(),speed=+(new URLSearchParams(location.search).get("speed")||9);let last=0,t0=performance.now();
  const step=t=>{if(last)frames.push({dt:t-last,y:scrollY,t});last=t;
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-4||t-t0>60000)return done(S);
    scrollBy(0,speed);requestAnimationFrame(step)};
  requestAnimationFrame(step);
},+(new URLSearchParams(location.search).get("wait")||3500)));
function done(S){
  const by={};frames.forEach(f=>{const n=where(f.y,S);const b=by[n]||(by[n]={n,c:0,slow:0,max:0,sum:0});b.c++;b.sum+=f.dt;if(f.dt>20)b.slow++;if(f.dt>b.max)b.max=f.dt});
  let s="frames "+frames.length+"  avg "+(frames.reduce((a,f)=>a+f.dt,0)/frames.length).toFixed(1)+"ms  >20ms "+frames.filter(f=>f.dt>20).length+"\n";
  Object.values(by).forEach(b=>s+=`${b.n.padEnd(10)} n${b.c} avg ${(b.sum/b.c).toFixed(1)} slow ${b.slow} max ${b.max.toFixed(0)}\n`);
  s+="\nLoAF "+loafs.length+"\n";
  loafs.slice(-40).forEach(e=>{s+=`${e.startTime.toFixed(0)} dur ${e.duration.toFixed(0)} block ${e.blockingDuration.toFixed(0)} render ${e.renderStart?(e.startTime+e.duration-e.renderStart).toFixed(0):"-"} style+layout ${e.styleAndLayoutStart?(e.startTime+e.duration-e.styleAndLayoutStart).toFixed(0):"-"}`;
    (e.scripts||[]).forEach(x=>s+=` | ${x.invoker} ${x.duration.toFixed(0)}ms ${(x.sourceFunctionName||"")}@${(x.sourceURL||"").split("/").pop()}:${x.sourceCharPosition} forced ${x.forcedStyleAndLayoutDuration.toFixed(0)}`);s+="\n"});
  s+="\nshifts "+shifts.length+" total "+shifts.reduce((a,e)=>a+e.value,0).toFixed(3)+"\n";
  shifts.slice(-10).forEach(e=>s+=`${e.startTime.toFixed(0)} ${e.value.toFixed(3)} ${(e.sources||[]).map(x=>x.node?(x.node.nodeName+"."+(x.node.className&&x.node.className.baseVal!==undefined?x.node.className.baseVal:x.node.className)+" "+JSON.stringify(x.previousRect)+"→"+JSON.stringify(x.currentRect)):"-").join(",")}\n`);
  const E=window.__err||[];s="errors "+E.length+"\n"+E.slice(0,30).join("\n")+"\n\n"+s;
  out.textContent=s;
}
})();
