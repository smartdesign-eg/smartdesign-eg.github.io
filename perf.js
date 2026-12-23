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
if(Q.has("top")){addEventListener("load",()=>setTimeout(async()=>{
  // ?perf&top : the top of the page only, while scrolling past it and back, with one part changed at a time to find what costs.
  // A warm-up trip isn't counted; the site as it is is measured at the start, the middle and the end. Nothing is saved or sent.
  const st=document.createElement("style");document.head.append(st);
  const note=document.createElement("div");note.id="perf-note";note.style.cssText="position:fixed;z-index:2147483647;left:8px;right:8px;bottom:8px;padding:8px 10px;border-radius:10px;background:#000d;color:#fff;font:600 13px/1.4 system-ui;direction:rtl;text-align:center;pointer-events:none";document.body.append(note);
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),hero=document.querySelector(".hero"),to=(hero?hero.offsetHeight:900)+innerHeight*.7;
  const trip=(a,b)=>new Promise(ok=>{const fr=[];let last=0,t0=0;const d=Math.abs(b-a)/1500*1000;scrollTo(0,a);const g=t=>{if(!t0)t0=t;else fr.push(t-last);last=t;const k=Math.min(1,(t-t0)/d);scrollTo(0,a+(b-a)*k);if(k<1)requestAnimationFrame(g);else ok(fr)};requestAnimationFrame(g)});
  const go=async()=>{scrollTo(0,0);await wait(700);let fr=await trip(0,to);await wait(400);fr=fr.concat(await trip(to,0));await wait(300);fr=fr.concat(await trip(0,to));await wait(400);return fr.concat(await trip(to,0))};
  const V=[["الموقع زي ما هو",""],
    ["(قياس) من غير حركة الطبقات مع النزول",".hero .lay{animation:none!important;translate:none!important}"],
    ["(قياس) من غير الإضاءة الكبيرة",".aura{display:none!important}"],
    ["(قياس) من غير شعاع النور",".beam{display:none!important}"],
    ["(قياس) من غير النجوم الصغيرة والتراب",".glints,.dust,.shoot{display:none!important}"],
    ["(قياس) من غير شبكة الخطوط والنجوم الثابتة",".hero .net{display:none!important}.hero .l1{background:none!important}"],
    ["(قياس) من غير كروت اللوجو",".o-ring{display:none!important}"],
    ["(قياس) من غير ضل الكروت",".o-card{box-shadow:none!important}"],
    ["(قياس) العنوان من غير ضل ولمعة",".wm .w{filter:none!important}.wm .gl{display:none!important}"],
    ["(قياس) من غير شريط التقدم فوق",".bar-p{animation:none!important}"],
    ["صفحة فاضية (أقل رقم ممكن)","body>*:not(#perf-note):not(#perf-out){visibility:hidden!important}*,*::before,*::after{animation:none!important;transition:none!important}"]];
  const order=[0,1,2,3,4,5,0,6,7,8,9,10,0],R=V.map(()=>[]);
  note.textContent="تسخين (مش محسوب) … متلمسش الشاشة";await go();
  for(let i=0;i<order.length;i++){const g=order[i];note.textContent="بقيس أول الصفحة "+(i+1)+" من "+order.length+" … متلمسش الشاشة";st.textContent=V[g][1];await wait(300);R[g].push(...await go())}
  st.textContent="";note.remove();
  const all=R.flat().sort((a,b)=>a-b),v=all[Math.floor(all.length*.1)]||16.7,pc=fr=>fr.length?Math.round(100*fr.filter(x=>x>v*1.6).length/fr.length):0;
  const base=pc(R[0]);
  out.style.cssText="position:fixed;z-index:2147483647;left:0;right:0;top:0;bottom:0;overflow:auto;margin:0;padding:10px 12px;background:#000;color:#fff;font:13px/1.5 system-ui;white-space:pre-wrap;direction:rtl";
  out.textContent="نتيجة اختبار أول الصفحة (ابعت صورة للشاشة دي)\n"+screen.width+"×"+screen.height+" ×"+devicePixelRatio+" · فريم "+v.toFixed(1)+"ms · أخطاء "+(window.__err||[]).length+"\nالهدف 0٪ تقطيع وانت نازل\n\n"+V.map((x,i)=>x[0]+": "+pc(R[i])+"٪"+(i&&i<V.length-1?(pc(R[i])<base?"  (أقل بـ "+(base-pc(R[i]))+")":""):"")).join("\n");
  document.body.append(out);scrollTo(0,0)},+(Q.get("wait")||4000)))}
else if(Q.has("tour")){addEventListener("load",()=>setTimeout(async()=>{
  // ?perf&tour : goes through the whole site by itself, one section at a time: opens the section, scrolls it, opens every design in it,
  // pages through all its pictures, lets its video load, closes it. Each section is one part; the place is kept on this phone only
  // (localStorage), so if the phone stops or the page is opened again it carries on from the next part and says where it stopped.
  // Nothing is sent anywhere. &n=3 opens only 3 designs per section. &reset starts again.
  const KEY="sd-tour",N=+(Q.get("n")||0),wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  if(Q.has("reset"))localStorage.removeItem(KEY);
  let S;try{S=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){S=null}
  if(!S)S={i:0,res:[],cur:null,stops:[]};
  if(S.cur!==null){S.stops.push(S.cur);S.res.push({k:S.cur,stopped:1});S.i=S.cur+1;S.cur=null}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
  const note=document.createElement("div");note.id="perf-note";note.style.cssText="position:fixed;z-index:2147483647;left:8px;right:8px;bottom:8px;padding:8px 10px;border-radius:10px;background:#000d;color:#fff;font:600 13px/1.4 system-ui;direction:rtl;text-align:center;pointer-events:none";document.body.append(note);
  const say=t=>note.textContent=t+" … متلمسش الشاشة";
  const LINKS=[...document.querySelectorAll("#links a[href^='#']")].map(a=>[a.hash.slice(1),a.textContent.trim()]),name=k=>((LINKS.find(x=>x[0]===k)||[])[1])||k;
  const rec=()=>{const fr=[];let on=true,last=0;const f=t=>{if(last)fr.push(t-last);last=t;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);return ()=>{on=false;return fr}};
  const until=(test,ms)=>new Promise(ok=>{const t0=performance.now();const c=()=>{if(test())return ok(true);if(performance.now()-t0>ms)return ok(false);setTimeout(c,80)};c()});
  const glide=(el,end)=>new Promise(ok=>{let last=0,y=el===window?scrollY:el.scrollTop;const f=t=>{const dt=last?t-last:16;last=t;y=Math.min(end,y+1.5*dt);el===window?scrollTo(0,y):el.scrollTop=y;if(y<end)requestAnimationFrame(f);else ok()};requestAnimationFrame(f)});
  const ids=LINKS.map(x=>x[0]);
  for(;S.i<ids.length;S.i++){
    const k=ids[S.i],R={k,designs:0,opened:0,pics:0,picsOk:0,vids:0,vidsOk:0,bad:[],fr:[],open:0,slowDesign:0,slowName:""};
    S.cur=S.i;save();
    say("الجزء "+(S.i+1)+" من "+ids.length+": "+name(k));
    location.hash="";await wait(500);scrollTo(0,0);
    let stop=rec();const t0=performance.now();location.hash="#"+k;await until(()=>document.querySelector("#section .card"),6000);await wait(1200);let fr=stop();R.open=Math.round(Math.max(0,...fr));R.fr.push(...fr);
    stop=rec();await glide(window,document.documentElement.scrollHeight-innerHeight);await wait(300);R.fr.push(...stop());scrollTo(0,0);await wait(300);
    const cards=[...document.querySelectorAll("#section .card")],said=+((((document.querySelector("#section .top p")||{}).textContent||"").match(/\d+/)||[0])[0]);R.designs=cards.length;
    if(said&&said!==cards.length)R.bad.push("مكتوب "+said+" والموجود "+cards.length);
    const todo=N?cards.slice(0,N):cards;
    for(let j=0;j<todo.length;j++){
      const c=todo[j],label=((c.querySelector("h3")||{}).textContent||"").slice(0,26);
      say("الجزء "+(S.i+1)+" من "+ids.length+": "+name(k)+" · تصميم "+(j+1)+" من "+todo.length);
      c.scrollIntoView({block:"center"});await wait(250);
      const errs=[],loads=new Set(),onE=e=>{if(e.target&&e.target.tagName==="IMG"&&e.target.closest("#view"))errs.push((e.target.getAttribute("src")||"").split("/").pop())},onL=e=>{if(e.target&&e.target.tagName==="IMG"&&e.target.closest("#view"))loads.add(e.target.getAttribute("src"))};
      document.addEventListener("error",onE,true);document.addEventListener("load",onL,true);
      stop=rec();c.click();const ok=await until(()=>document.getElementById("box").open,3000);await wait(900);fr=stop();R.fr.push(...fr);
      const mx=Math.round(Math.max(0,...fr));if(mx>R.slowDesign){R.slowDesign=mx;R.slowName=label}
      if(!ok){R.bad.push(label+": التصميم مفتحش");document.removeEventListener("error",onE,true);document.removeEventListener("load",onL,true);continue}
      R.opened++;
      const v=document.getElementById("view"),vid=v.querySelector("video");
      if(vid){R.vids++;const good=await until(()=>vid.readyState>=1||vid.error,10000);if(vid.readyState>=1&&!vid.error)R.vidsOk++;else R.bad.push(label+": الفيديو مشتغلش");try{vid.pause()}catch(e){}}
      const imgs=[...v.querySelectorAll("img[data-src]")];R.pics+=imgs.length;
      stop=rec();await glide(v,v.scrollHeight-v.clientHeight);R.fr.push(...stop());
      await until(()=>imgs.every(m=>loads.has(m.dataset.src)||errs.length),7000);
      const okN=imgs.filter(m=>loads.has(m.dataset.src)).length;R.picsOk+=okN;
      if(okN<imgs.length)R.bad.push(label+": "+(imgs.length-okN)+" صورة مظهرتش"+(errs.length?" ("+errs.slice(0,2).join("، ")+")":""));
      document.removeEventListener("error",onE,true);document.removeEventListener("load",onL,true);
      history.back();await until(()=>!document.getElementById("box").open,3000);await wait(350);
    }
    R.mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):0;R.imgs=document.images.length;
    const sorted=R.fr.slice().sort((a,b)=>a-b),vv=Math.min(S.v||99,sorted[Math.floor(sorted.length*.1)]||16.7);S.v=vv;
    R.jank=R.fr.length?Math.round(100*R.fr.filter(x=>x>vv*1.6).length/R.fr.length):0;R.fr=[];
    S.res.push(R);S.cur=null;save();
  }
  location.hash="";await wait(600);scrollTo(0,0);note.remove();
  const done=S.res.filter(r=>!r.stopped),sum=(f)=>done.reduce((a,r)=>a+(r[f]||0),0);
  const lines=S.res.map(r=>r.stopped?"✗ "+name(r.k)+": الصفحة وقفت هنا":name(r.k)+": "+r.opened+"/"+r.designs+" تصميم، "+r.picsOk+"/"+r.pics+" صورة"+(r.vids?"، فيديو "+r.vidsOk+"/"+r.vids:"")+"، تقطيع "+r.jank+"٪، فتح القسم "+r.open+"ms، أبطأ تصميم "+r.slowDesign+"ms"+(r.mem?"، ذاكرة "+r.mem+"MB":""));
  const bad=S.res.flatMap(r=>(r.bad||[]).map(b=>name(r.k)+" · "+b));
  out.style.cssText="position:fixed;z-index:2147483647;left:0;right:0;top:0;bottom:0;overflow:auto;margin:0;padding:10px 12px;background:#000;color:#fff;font:12.5px/1.45 system-ui;white-space:pre-wrap;direction:rtl";
  out.textContent="لفة على الموقع كله (ابعت صورة للشاشة دي)\n"+screen.width+"×"+screen.height+" ×"+devicePixelRatio+" · أخطاء "+(window.__err||[]).length+"\nاتفتح "+sum("opened")+" من "+sum("designs")+" تصميم، و"+sum("picsOk")+" من "+sum("pics")+" صورة، و"+sum("vidsOk")+" من "+sum("vids")+" فيديو\n\n"+lines.join("\n")+"\n\nمشاكل ("+bad.length+"):\n"+(bad.slice(0,14).join("\n")||"مفيش")+((window.__err||[]).length?"\n\n"+(window.__err||[]).slice(0,3).join("\n"):"");
  document.body.append(out);localStorage.removeItem(KEY)},+(Q.get("wait")||3000)))}
else if(Q.has("phone")||Q.has("all")){addEventListener("load",()=>setTimeout(async()=>{
  // ?perf&all (and ?perf&phone): the whole-site test to open on the owner's own phone. It stays on this phone: nothing is saved or sent anywhere.
  // Scrolls the real page top to bottom and back at a finger's pace. A first pass warms up and is not counted; the site as it is gets measured
  // at the start, the middle and the end, with the other versions in between, so warming up or the phone heating up can't favour one.
  const H=document.documentElement,st=document.createElement("style");document.head.append(st);
  const note=document.createElement("div");note.id="perf-note";note.style.cssText="position:fixed;z-index:99;left:8px;right:8px;bottom:8px;padding:8px 10px;border-radius:10px;background:#000c;color:#fff;font:600 13px/1.4 system-ui;direction:rtl;text-align:center;pointer-events:none;visibility:visible!important";document.body.append(note);
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms)),say=t=>note.textContent=t+" … متلمسش الشاشة";
  // what was going on in each frame: pictures that finished loading, things rising into view, script
  const ev=[];document.addEventListener("load",e=>{if(e.target&&e.target.tagName==="IMG")ev.push({t:performance.now(),k:"img"})},true);
  try{new MutationObserver(ms=>{const t=performance.now();for(const m of ms)if(m.target.classList&&m.target.classList.contains("in")&&!(m.oldValue||"").includes(" in")&&!/^in\b/.test(m.oldValue||""))ev.push({t,k:"in"})}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"],attributeOldValue:true})}catch(e){}
  const NAMES={hero:"أول الصفحة",work:"مربعات الأقسام",reel:"من شغلنا والشريط",says:"آراء الناس",how:"اكتب طلبك",talk:"كلمنا",foot:"آخر الصفحة"};
  const S=()=>[...document.querySelectorAll("#home .hero,#home .work,#home .reel,#home .says,#home .how,.talk,.foot")].map(e=>({n:NAMES[[...e.classList].find(c=>NAMES[c])],top:e.getBoundingClientRect().top+scrollY})).sort((a,b)=>a.top-b.top);
  const secAt=(y,L)=>{let n=L[0]?L[0].n:"";for(const s of L)if(y+innerHeight*.5>=s.top)n=s.n;return n};
  // one finger-paced trip: a flick of ~1500 px/s that eases out, like a thumb, then the next
  const trip=(a,b,tag)=>new Promise(ok=>{const fr=[];let last=0,t0=0,y=a;const L=S(),d=Math.abs(b-a)/1500*1000;scrollTo(0,a);
    const f=t=>{if(!t0)t0=t;else fr.push({dt:t-last,t,sec:tag||secAt(scrollY,L)});last=t;const k=Math.min(1,(t-t0)/d);y=a+(b-a)*k;scrollTo(0,y);if(k<1)requestAnimationFrame(f);else ok(fr)};requestAnimationFrame(f)});
  const pass=async()=>{const end=document.documentElement.scrollHeight-innerHeight;scrollTo(0,0);await wait(700);const fr=await trip(0,end);await wait(500);return fr.concat(await trip(end,0))};
  const old=".off .o-ring,.off .o-card,.off .o-ring2 .o-card,.off .aura,.off .rays,.off .glints i,.off .shoot,.off .orbit,.off .ring::after{animation:none!important}";
  const oldGlow=".aura{object-position:-9999px 0;border-radius:50%}.a1{background:radial-gradient(closest-side,#e6b95e50,#e6b95e00)}.a2{background:radial-gradient(closest-side,#3fbcb05c,#3fbcb000)}.a3{background:radial-gradient(closest-side,#7b6cf038,#7b6cf000)}";
  const V={asis:["الموقع زي ما هو",""],old:["الحركات تبدأ من الأول (القديم)",old],glow:["الإضاءة بالتدرج (القديم)",oldGlow],sky:["(قياس) من غير السما والنجوم",".hero .sky{display:none!important}"],rings:["(قياس) من غير كروت اللوجو",".o-ring{display:none!important}"],empty:["صفحة فاضية (أقل رقم يقدر عليه الموبايل)","body>*:not(#perf-note):not(#perf-out){visibility:hidden!important}*,*::before,*::after{animation:none!important;transition:none!important}"]};
  const order=["asis","old","sky","empty","asis","glow","rings","asis"],R={};let all0=[];
  say("تسخين (مش محسوب)");await pass();
  for(let i=0;i<order.length;i++){const k=order[i];say("بقيس الصفحة الرئيسية "+(i+1)+" من "+order.length);st.textContent=V[k][1];await wait(300);const fr=await pass();(R[k]=R[k]||[]).push(...fr);if(k==="asis")all0.push(...fr)}
  st.textContent="";
  // a section page, its designs, and a design opened over it
  const P={};const frames=ms=>new Promise(ok=>{const fr=[];let last=0;const t0=performance.now();const f=t=>{if(last)fr.push({dt:t-last,t});last=t;if(t-t0<ms)requestAnimationFrame(f);else ok(fr)};requestAnimationFrame(f)});
  try{say("بفتح قسم");const op=frames(1600);location.hash="#research";P.open=await op;await wait(600);
    const end=document.documentElement.scrollHeight-innerHeight;say("بنزل في القسم");P.scroll=(await trip(0,end,"قسم"));await wait(400);P.scroll=P.scroll.concat(await trip(end,0,"قسم"));
    const c=document.querySelector("#section .card");if(c){say("بفتح تصميم");await wait(500);const o=frames(1500);c.click();P.design=await o;await wait(400);const cl=frames(1200);history.back();P.close=await cl;await wait(600)}
    say("برجع للرئيسية");location.hash="";await wait(900);scrollTo(0,0)}catch(e){}
  note.remove();
  const all=Object.values(R).flat().map(x=>x.dt).sort((a,b)=>a-b),v=all[Math.floor(all.length*.1)]||16.7,bad=x=>x.dt>v*1.6;
  const pc=fr=>fr&&fr.length?Math.round(100*fr.filter(bad).length/fr.length)+"٪":"-";
  const secs=[...new Set(all0.map(x=>x.sec))].map(n=>n+": "+pc(all0.filter(x=>x.sec===n)));
  const vs=Object.keys(V).filter(k=>R[k]).map(k=>V[k][0]+": "+pc(R[k]));
  const pages=[["فتح قسم",P.open],["النزول في صفحة قسم",P.scroll],["فتح تصميم",P.design],["قفل التصميم",P.close]].filter(x=>x[1]).map(x=>x[0]+": "+pc(x[1])+"، أسوأ "+Math.round(Math.max(...x[1].map(f=>f.dt))));
  const worst=all0.slice().sort((a,b)=>b.dt-a.dt).slice(0,4).map(f=>{const w=ev.filter(e=>e.t>f.t-f.dt-30&&e.t<=f.t+5),im=w.filter(e=>e.k==="img").length,ri=w.filter(e=>e.k==="in").length;
    const lo=loafs.filter(l=>l.startTime<f.t&&l.startTime+l.duration>f.t-f.dt);
    const lay=Math.round(lo.reduce((a,l)=>a+(l.styleAndLayoutStart?Math.max(0,l.startTime+l.duration-l.styleAndLayoutStart):0),0)),js=Math.round(lo.flatMap(l=>l.scripts||[]).filter(x=>!/perf\.js/.test(x.sourceURL||"")).reduce((a,x)=>a+x.duration,0));
    return Math.round(f.dt)+"ms "+f.sec+(im?"، صور "+im:"")+(ri?"، ظهور "+ri:"")+(lay>8?"، ترتيب ورسم "+lay+"ms":"")+(js>8?"، كود الموقع "+js+"ms":"")+(!lo.length?"، رسم الشاشة":"")});
  out.style.cssText="position:fixed;z-index:99;left:0;right:0;top:0;bottom:0;overflow:auto;margin:0;padding:10px 12px;background:#000;color:#fff;font:12.5px/1.4 system-ui;white-space:pre-wrap;direction:rtl";
  out.textContent="نتيجة اختبار الموقع كله (ابعت صورة للشاشة دي)\n"+screen.width+"×"+screen.height+" ×"+devicePixelRatio+" · فريم "+v.toFixed(1)+"ms · أخطاء "+(window.__err||[]).length+"\nالهدف: 0٪ تقطيع · الصفحة الفاضية على الموبايل ده: "+pc(R.empty)+"\n\nالتقطيع في كل جزء (الموقع زي ما هو):\n"+secs.join("\n")+"\n\nالصفحة كلها بكل طريقة:\n"+vs.join("\n")+"\n\nالصفحات:\n"+pages.join("\n")+"\n\nأسوأ لحظات:\n"+worst.join("\n")+((window.__err||[]).length?"\n\n"+(window.__err||[]).slice(0,3).join("\n"):"");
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
