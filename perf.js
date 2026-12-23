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
// ?perf&idle=ms : stays at the top and measures the frames while the header's animations run, nothing scrolled
// ?perf&ab=selA;selB|selC;... : at rest, measures the frame time with nothing hidden, then with each group hidden in turn
if(Q.has("phone")){addEventListener("load",()=>setTimeout(async()=>{
  // ?perf&phone : a test to open on the owner's own phone. It stays on this phone: nothing is collected or sent anywhere.
  // Same run, interleaved rounds: each version of the top of the page is measured at rest and while scrolling down past it and back up.
  const st=document.createElement("style");document.head.append(st);const H=document.documentElement,hero=document.querySelector(".hero");
  const note=document.createElement("div");note.style.cssText="position:fixed;z-index:99;left:8px;right:8px;bottom:8px;padding:8px 10px;border-radius:10px;background:#000c;color:#fff;font:600 13px/1.4 system-ui;direction:rtl;text-align:center;pointer-events:none";document.body.append(note);
  let pics=null;const auraPics=on=>{if(on){pics=[...document.querySelectorAll("i.aura")].map((a,i)=>{const m=new Image();m.src="img/aura"+(i+1)+".png";m.alt="";m.className=a.className;m.style.cssText="background:none;border-radius:0;max-width:none";a.replaceWith(m);return [a,m]})}else if(pics){pics.forEach(([a,m])=>m.replaceWith(a));pics=null}};
  const G=[
    ["الموقع زي ما هو دلوقتي",()=>{},()=>{}],
    ["الحركات تقف مكانها لما تنزل",()=>H.classList.add("keep"),()=>H.classList.remove("keep")],
    ["الإضاءة ورا اللوجو صور جاهزة",()=>auraPics(true),()=>auraPics(false)],
    ["(قياس) من غير كروت اللوجو",()=>st.textContent=".o-ring{display:none!important}",()=>st.textContent=""],
    ["(قياس) من غير ضل الكروت",()=>st.textContent=".o-card{box-shadow:none!important}",()=>st.textContent=""],
    ["(قياس) من غير الإضاءة",()=>st.textContent=".aura{display:none!important}",()=>st.textContent=""],
    ["(قياس) من غير السما والنجوم",()=>st.textContent=".hero .sky{display:none!important}",()=>st.textContent=""],
    ["(قياس) من غير الأشعة والدواير",()=>st.textContent=".rays,.orbit,.stage .ring::after{display:none!important}",()=>st.textContent=""],
    ["(قياس) العنوان من غير ضل ولمعة",()=>st.textContent=".wm .w{filter:none!important}.wm .gl{display:none!important}",()=>st.textContent=""]];
  const R=+(Q.get("rounds")||2),res=G.map(()=>({rest:[],move:[]})),wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  const frames=ms=>new Promise(ok=>{const fr=[];let last=0;const t0=performance.now();const f=t=>{if(last)fr.push(t-last);last=t;if(t-t0<ms)requestAnimationFrame(f);else ok(fr)};requestAnimationFrame(f)});
  const to=(hero?hero.offsetHeight:900)+innerHeight*.7,pxs=1600;
  const leg=(a,b)=>new Promise(ok=>{const fr=[];let last=0,t0=0;const d=Math.abs(b-a)/pxs*1000;const f=t=>{if(!t0)t0=t;else fr.push(t-last);last=t;const k=Math.min(1,(t-t0)/d);scrollTo(0,a+(b-a)*k);if(k<1)requestAnimationFrame(f);else ok(fr)};requestAnimationFrame(f)});
  let n=0;const total=R*G.length;
  for(let r=0;r<R;r++)for(let g=0;g<G.length;g++){n++;note.textContent="بقيس سرعة أول الصفحة… متلمسش الشاشة ("+n+" من "+total+")";
    G[g][1]();scrollTo(0,0);await wait(900);res[g].rest.push(...await frames(1500));res[g].move.push(...await leg(0,to));await wait(400);res[g].move.push(...await leg(to,0));G[g][2]();await wait(300)}
  const all=res.flatMap(x=>x.rest.concat(x.move)).sort((a,b)=>a-b),v=all[Math.floor(all.length*.1)]||16.7;
  const jank=fr=>fr.length?Math.round(100*fr.filter(x=>x>v*1.6).length/fr.length):0,avg=fr=>fr.length?(fr.reduce((a,x)=>a+x,0)/fr.length):0;
  const base=res[0];
  const rows=G.map((g,i)=>{const x=res[i],m=jank(x.move),w=jank(x.rest);return "• "+g[0]+"\n   وانت نازل: تقطيع "+m+"٪  (متوسط "+avg(x.move).toFixed(1)+" ms، أسوأ "+Math.round(Math.max(...x.move))+")\n   وهو واقف: تقطيع "+w+"٪  (متوسط "+avg(x.rest).toFixed(1)+" ms)"});
  note.remove();out.style.cssText="position:fixed;z-index:99;left:0;right:0;top:0;bottom:0;overflow:auto;margin:0;padding:12px;background:#000;color:#fff;font:13px/1.45 system-ui;white-space:pre-wrap;direction:rtl";
  out.textContent="نتيجة اختبار السرعة (ابعت صورة للشاشة دي)\nالشاشة "+screen.width+"×"+screen.height+" ×"+devicePixelRatio+"  ·  فريم الشاشة "+v.toFixed(1)+" ms  ·  أخطاء "+(window.__err||[]).length+"\n\n"+rows.join("\n\n");
  document.body.append(out);scrollTo(0,0)},+(Q.get("wait")||4000)))}
else if(Q.get("flip")!==null&&Q.get("flip")!==undefined&&Q.has("flip")){addEventListener("load",()=>setTimeout(async()=>{
  // same run: for each css group in turn, scroll from the top past the header and back, several rounds interleaved
  const groups=[""].concat((Q.get("flip")||"").split("~~").filter(Boolean)),st=document.createElement("style");document.head.append(st);
  const H=document.querySelector(".hero"),to=(H?H.offsetHeight:900)+innerHeight*.6,sp=+(Q.get("speed")||14),R=+(Q.get("rounds")||3),res=groups.map(()=>[]);
  const leg=(a,b)=>new Promise(ok=>{const fr=[];let last=0;scrollTo(0,a);const f=t=>{if(last)fr.push(t-last);last=t;const y=scrollY;if((b>a&&y>=b-1)||(b<a&&y<=b+1)||fr.length>600)return ok(fr);scrollBy(0,b>a?sp:-sp);requestAnimationFrame(f)};requestAnimationFrame(f)});
  const idle=ms=>new Promise(ok=>setTimeout(ok,ms));
  for(let r=0;r<R;r++)for(let g=0;g<groups.length;g++){st.textContent=groups[g];scrollTo(0,0);await idle(900);res[g].push(...await leg(0,to));await idle(700);res[g].push(...await leg(to,0))}
  st.textContent="";const rows=res.map((fr,g)=>(groups[g]||"(as is)").slice(0,60)+"  frames "+fr.length+" avg "+(fr.reduce((a,x)=>a+x,0)/fr.length).toFixed(1)+"ms >34ms "+fr.filter(x=>x>34).length+" >50ms "+fr.filter(x=>x>50).length+" max "+Math.max(...fr).toFixed(0));
  out.textContent="errors "+(window.__err||[]).length+"\nflip\n"+rows.join("\n");document.body.append(out)},+(Q.get("wait")||3500)))}
else if(Q.get("ab")||Q.get("css")){addEventListener("load",()=>setTimeout(async()=>{const raw=!!Q.get("css"),groups=[""].concat(raw?Q.get("css").split("~~"):Q.get("ab").split(";")),rows=[],st=document.createElement("style");document.head.append(st);
  const run=ms=>new Promise(res=>{const fr=[];let last=0;const t0=performance.now();const f=t=>{if(last)fr.push(t-last);last=t;if(t-t0<ms)requestAnimationFrame(f);else res(fr)};requestAnimationFrame(f)});
  for(const g of groups){st.textContent=!g?"":raw?g:g.split("|").map(k=>k+"{display:none!important}").join("");await run(600);const fr=await run(+(Q.get("ms")||3000));
    rows.push((g||"(all shown)")+"  avg "+(fr.reduce((a,x)=>a+x,0)/fr.length).toFixed(1)+"ms  >20ms "+fr.filter(x=>x>20).length+"/"+fr.length)}
  st.textContent="";out.textContent="errors "+(window.__err||[]).length+"\nab\n"+rows.join("\n");document.body.append(out)},+(Q.get("wait")||3000)))}
else if(Q.get("idle")){addEventListener("load",()=>setTimeout(()=>{const fr=[];let last=0;const t0=performance.now(),dur=+Q.get("idle");
  const st=t=>{if(last)fr.push(t-last);last=t;if(t-t0<dur){if(fr.length%40===0)sample();requestAnimationFrame(st)}else{
    const avg=fr.reduce((a,x)=>a+x,0)/fr.length;out.textContent="errors "+(window.__err||[]).length+"\nidle frames "+fr.length+" avg "+avg.toFixed(1)+"ms >20ms "+fr.filter(x=>x>20).length+" >34ms "+fr.filter(x=>x>34).length+" max "+Math.max(...fr).toFixed(0)+"\n"+audit();document.body.append(out)}};
  requestAnimationFrame(st)},+(Q.get("wait")||3500)))}
else if(Q.get("click")){addEventListener("load",()=>setTimeout(()=>{const x=document.querySelector(Q.get("click"));if(x){x.scrollIntoView({block:"center"});const r=x.getBoundingClientRect();x.dispatchEvent(new MouseEvent("click",{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2}))}
  setTimeout(()=>{const E=window.__err||[];out.textContent=(x?"clicked ":"not found ")+Q.get("click")+"\nerrors "+E.length+"\n"+E.join("\n");document.body.append(out)},+(Q.get("after")||400))},+(Q.get("wait")||2500)))}
else addEventListener("load",()=>setTimeout(()=>{
  document.body.append(out);out.textContent="scrolling…";
  const S=secs(),speed=+(new URLSearchParams(location.search).get("speed")||9);let last=0,t0=performance.now();
  let ls=0;const step=t=>{if(last)frames.push({dt:t-last,y:scrollY,t});last=t;if(t-ls>700){ls=t;sample()}
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-4||t-t0>60000)return done(S);
    scrollBy(0,speed);requestAnimationFrame(step)};
  requestAnimationFrame(step);
},+(new URLSearchParams(location.search).get("wait")||3500)));
// what the page carries: running animations, pictures in memory, what the first load fetched
let lcp=0; try{new PerformanceObserver(l=>l.getEntries().forEach(e=>lcp=e.startTime)).observe({type:"largest-contentful-paint",buffered:true})}catch(e){}
const samples=[];let maxVis=0,maxNames="";
function sample(){const A=document.getAnimations?document.getAnimations():[];let run=0,vis=0;for(const a of A){if(a.playState!=="running")continue;run++;const t=a.effect&&a.effect.target;if(t&&t.getBoundingClientRect){const r=t.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width)vis++}}
  if(vis>maxVis){maxVis=vis;const c={};for(const a of A){if(a.playState!=="running")continue;const t=a.effect&&a.effect.target;if(!t||!t.getBoundingClientRect)continue;const r=t.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width){const k=a.animationName||a.constructor.name;c[k]=(c[k]||0)+1}}maxNames=Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+" "+v).join(", ")}
  let mp=0,n=0;document.querySelectorAll("img").forEach(m=>{if(m.complete&&m.naturalWidth){mp+=m.naturalWidth*m.naturalHeight;n++}});samples.push({y:scrollY,run,vis,mp:mp/1e6,n})}
function audit(){
  const R=performance.getEntriesByType("resource"),N=performance.getEntriesByType("navigation")[0]||{};const kb=x=>(x/1024).toFixed(0);
  const by={};R.forEach(r=>{const k=(r.initiatorType||"other");by[k]=(by[k]||0)+(r.transferSize||r.encodedBodySize||0)});
  const early=R.filter(r=>r.startTime<(N.loadEventEnd||1e9));
  let s="load: dcl "+(N.domContentLoadedEventEnd||0).toFixed(0)+"ms load "+(N.loadEventEnd||0).toFixed(0)+"ms lcp "+lcp.toFixed(0)+"ms, fetched before load "+early.length+" files "+kb(early.reduce((a,r)=>a+(r.transferSize||r.encodedBodySize||0),0))+"KB, total "+R.length+" files "+kb(R.reduce((a,r)=>a+(r.transferSize||r.encodedBodySize||0),0))+"KB\n";
  s+="by kind: "+Object.entries(by).map(([k,v])=>k+" "+kb(v)+"KB").join(", ")+"\n";
  const mx=k=>Math.max(...samples.map(x=>x[k]));
  if(samples.length) s+="animations running max "+mx("run")+", on screen max "+mx("vis")+" (avg "+(samples.reduce((a,x)=>a+x.vis,0)/samples.length).toFixed(0)+"); pictures in page max "+mx("n")+" = "+mx("mp").toFixed(1)+" megapixels\n";
  s+="nodes "+document.getElementsByTagName("*").length+"\n";
  // the biggest pictures held in the page, as decoded size against the size shown
  const im=[...document.querySelectorAll("img")].filter(m=>m.complete&&m.naturalWidth).map(m=>{const r=m.getBoundingClientRect();return {px:m.naturalWidth*m.naturalHeight,s:(m.currentSrc||m.src).split("/").slice(-3).join("/").split("?")[0],w:m.naturalWidth,h:m.naturalHeight,dw:Math.round(r.width),dh:Math.round(r.height)}});
  const grp={};im.forEach(x=>{const k=x.s.split("/").slice(0,2).join("/").replace(/work\/[^/]+/,"work/*/"+x.s.split("/").pop());const g=grp[k]||(grp[k]={n:0,mp:0,ex:x});g.n++;g.mp+=x.px/1e6});
  s+="pictures by kind: "+Object.entries(grp).sort((a,b)=>b[1].mp-a[1].mp).slice(0,8).map(([k,g])=>k+" x"+g.n+" "+g.mp.toFixed(1)+"MP (e.g. "+g.ex.w+"x"+g.ex.h+" shown "+g.ex.dw+"x"+g.ex.dh+")").join("; ")+"\n";
  if(maxNames) s+="on screen at the busiest moment: "+maxNames+"\n";
  return s;
}
function done(S){
  const by={};frames.forEach(f=>{const n=where(f.y,S);const b=by[n]||(by[n]={n,c:0,slow:0,max:0,sum:0});b.c++;b.sum+=f.dt;if(f.dt>20)b.slow++;if(f.dt>b.max)b.max=f.dt});
  let s="frames "+frames.length+"  avg "+(frames.reduce((a,f)=>a+f.dt,0)/frames.length).toFixed(1)+"ms  >20ms "+frames.filter(f=>f.dt>20).length+"\n";
  Object.values(by).forEach(b=>s+=`${b.n.padEnd(10)} n${b.c} avg ${(b.sum/b.c).toFixed(1)} slow ${b.slow} max ${b.max.toFixed(0)}\n`);
  s+="\nLoAF "+loafs.length+"\n";
  loafs.slice(-40).forEach(e=>{s+=`${e.startTime.toFixed(0)} dur ${e.duration.toFixed(0)} block ${e.blockingDuration.toFixed(0)} render ${e.renderStart?(e.startTime+e.duration-e.renderStart).toFixed(0):"-"} style+layout ${e.styleAndLayoutStart?(e.startTime+e.duration-e.styleAndLayoutStart).toFixed(0):"-"}`;
    (e.scripts||[]).forEach(x=>s+=` | ${x.invoker} ${x.duration.toFixed(0)}ms ${(x.sourceFunctionName||"")}@${(x.sourceURL||"").split("/").pop()}:${x.sourceCharPosition} forced ${x.forcedStyleAndLayoutDuration.toFixed(0)}`);s+="\n"});
  s+="\nshifts "+shifts.length+" total "+shifts.reduce((a,e)=>a+e.value,0).toFixed(3)+"\n";
  shifts.slice(-10).forEach(e=>s+=`${e.startTime.toFixed(0)} ${e.value.toFixed(3)} ${(e.sources||[]).map(x=>x.node?(x.node.nodeName+"."+(x.node.className&&x.node.className.baseVal!==undefined?x.node.className.baseVal:x.node.className)+" "+JSON.stringify(x.previousRect)+"→"+JSON.stringify(x.currentRect)):"-").join(",")}\n`);
  s+="\n"+audit();
  const E=window.__err||[];s="errors "+E.length+"\n"+E.slice(0,30).join("\n")+"\n\n"+s;
  out.textContent=s;
}
})();
