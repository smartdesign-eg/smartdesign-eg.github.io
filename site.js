{
const $=i=>document.getElementById(i), all=s=>document.querySelectorAll(s);
// how much moves: full, soft (no loops) or none, chosen in the control panel (content.js → LOOK)
document.documentElement.dataset.motion=typeof LOOK!=="undefined"&&LOOK&&LOOK.motion||"full";

/* ---------- sections: content.js (SECTIONS) says which there are, their order and names; what is missing there comes from here ----------
   unit: the word a section counts its pages with; cols: cards in a row on a computer / a phone */
const UNITS={designs:["تصميم واحد","تصميمين","تصميمات","تصميم","designs"],pages:["صفحة واحدة","صفحتين","صفحات","صفحة","pages"],slides:["شريحة واحدة","شريحتين","شرايح","شريحة","slides"],
  sides:["صفحة واحدة","وش وضهر","صفحات","صفحة","sides"],box:["صورة واحدة","العلبة والتصميم المفرود","صور","صورة","images"],images:["صورة واحدة","صورتين","صور","صورة","images"],videos:["فيديو","فيديوهين","فيديوهات","فيديو","videos"]};
const DEF_SECTIONS=[
  {id:"team",ar:"شغل تيم كامل",en:"Full team packages",orderAr:"اطلب الباكدج",orderEn:"Order a full package",chipAr:"شغل تيم كامل",chipEn:"Team package",unit:"designs",cols:[3,1]},
  {id:"posters",ar:"بوسترات",en:"Posters",orderAr:"اطلب بوستر",orderEn:"Order a poster",chipAr:"بوستر",chipEn:"Poster",unit:"designs",cols:[4,2]},
  {id:"research",ar:"أبحاث وتقارير",en:"Papers and reports",orderAr:"اطلب بحث",orderEn:"Order a paper",chipAr:"بحث أو تقرير",chipEn:"Paper",unit:"pages",cols:[4,2]},
  {id:"slides",ar:"بريزنتيشن",en:"Presentations",orderAr:"اطلب بريزنتيشن",orderEn:"Order a presentation",chipAr:"بريزنتيشن",chipEn:"Slides",unit:"slides",cols:[3,1]},
  {id:"flyers",ar:"فلاير A4",en:"A4 flyers",orderAr:"اطلب فلاير",orderEn:"Order a flyer",chipAr:"فلاير",chipEn:"Flyer",unit:"designs",cols:[5,2]},
  {id:"brochures",ar:"بروشورات",en:"Brochures",orderAr:"اطلب بروشور",orderEn:"Order a brochure",chipAr:"بروشور",chipEn:"Brochure",unit:"sides",cols:[4,1]},
  {id:"cards",ar:"كروت",en:"Cards",orderAr:"اطلب كروت",orderEn:"Order cards",chipAr:"كروت",chipEn:"Cards",unit:"designs",cols:[4,2]},
  {id:"labels",ar:"ليبل وستيكرات",en:"Labels and stickers",orderAr:"اطلب ليبل",orderEn:"Order a label",chipAr:"ليبل",chipEn:"Label",unit:"designs",cols:[4,2]},
  {id:"boxes",ar:"علب الأدوية",en:"Medicine boxes",orderAr:"اطلب علبة",orderEn:"Order a box",chipAr:"علبة دوا",chipEn:"Box",unit:"box",cols:[4,2]},
  {id:"video",ar:"فيديوهات",en:"Videos",orderAr:"اطلب فيديو",orderEn:"Order a video",chipAr:"فيديو",chipEn:"Video",unit:"videos",cols:[2,1]},
  {id:"logos",ar:"لوجوهات",en:"Logos",orderAr:"اطلب لوجو",orderEn:"Order a logo",chipAr:"لوجو",chipEn:"Logo",unit:"designs",cols:[3,1]}
];
const SEC=(()=>{const own=typeof SECTIONS!=="undefined"&&Array.isArray(SECTIONS)&&SECTIONS.length?SECTIONS:DEF_SECTIONS;
  return own.filter(x=>x&&x.id&&!x.hidden).map(x=>Object.assign({},DEF_SECTIONS.find(d=>d.id===x.id)||{},x))})();
const CATS={};
for(const x of SEC){const c=x.cols&&x.cols.length===2?x.cols:[4,2];
  CATS[x.id]=[x.ar||x.en||x.id,x.en||x.ar||x.id,x.orderAr||"اطلب تصميم",x.orderEn||"Order a design",UNITS[x.unit]||UNITS.designs,+c[0]||4,+c[1]||2]}
// older files name sections here (content.js → SECTION_NAMES)
if(typeof SECTION_NAMES!=="undefined") for(const k in SECTION_NAMES){
  const c=CATS[k], n=SECTION_NAMES[k]; if(!c||!n) continue;
  if(n.ar) c[0]=n.ar; if(n.en) c[1]=n.en; if(n.orderAr) c[2]=n.orderAr; if(n.orderEn) c[3]=n.orderEn;
}
// the names in the top bar and on the home tiles always follow the list
for(const k in CATS) document.querySelectorAll(`#links a[href="#${k}"],.tile[href="#${k}"] b`).forEach(e=>{e.dataset.ar=CATS[k][0];e.dataset.en=CATS[k][1];e.textContent=CATS[k][0]});
// words the site says, changed from the control panel (content.js → TEXTS)
const TX=typeof TEXTS!=="undefined"&&TEXTS?TEXTS:{};
const PARTS={poster:["البوستر 80×200","Poster 80×200"],flyer:["الفلاير A4","A4 flyer"],brochure:["البروشور","Brochure"],cards:["الكروت","Cards"],photopoint:["الفوتو بوينت","Photo point"],stickers:["الستيكرات","Stickers"]};
{ const o=location.origin+"/", ld={"@context":"https://schema.org","@type":"Organization",name:"Smart Design",url:o,logo:o+"img/app-512.png",image:o+"img/share.jpg",
    description:"بريزنتيشن وبوسترات وأبحاث وفلايرات وبروشورات وكروت وعلب أدوية ولوجوهات",sameAs:[CONTACT.facebook,CONTACT.instagram].filter(Boolean)};
  if(CONTACT.whatsapp) ld.contactPoint={"@type":"ContactPoint",telephone:"+"+String(CONTACT.whatsapp).replace(/\D/g,""),contactType:"customer service",availableLanguage:["ar","en"]};
  const sc=document.createElement("script"); sc.type="application/ld+json"; sc.textContent=JSON.stringify(ld); document.head.append(sc) }
// a presentation whose pages and video are still being made (from a PowerPoint added in the panel) waits off the site
for(let i=WORKS.length-1;i>=0;i--) if(WORKS[i]&&WORKS[i].wait) WORKS.splice(i,1);
const IDS=Object.keys(CATS), worksOf=k=>WORKS.filter(w=>w.cat===k);

/* ---------- helpers ---------- */
const phone=matchMedia("(max-width:700px)");
let pick=""; let lang="ar"; try{ if(localStorage.getItem("sd-lang")==="en") lang="en" }catch(e){}
const t=(ar,en)=>lang==="ar"?ar:en;
const T=(k,ar,en)=>{const o=TX[k];return lang==="ar"?(o&&o.ar||ar):(o&&o.en||en)};
const num=CONTACT.whatsapp.replace(/\D/g,"");
const wa=m=>num&&"https://wa.me/"+num+"?text="+encodeURIComponent(m);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
// the layer inside a gold button that carries its flowing colour
const fx=()=>{const s=el("span","fx");s.setAttribute("aria-hidden","true");return s};
const link=(cls,text,href)=>{const a=el("a",cls,text);a.href=href;if(href[0]!=="#"){a.target="_blank";a.rel="noopener"}return a};
const dirOf=s=>/[\u0600-\u06ff]/.test(s)?"rtl":"ltr";
// a folder whose pictures were replaced from the control panel gets a new number, so browsers fetch the new ones
const VER=typeof VERSIONS!=="undefined"?VERSIONS:{}, ver=f=>VER[f]?"?v="+VER[f]:"";
const file=(w,n)=>`img/work/${w.id}/${n}${ver(w.id)}`;
// a page is a number in the project's own folder (or in src), or "folder/number"
const pagesOf=w=>w.parts?Object.values(w.parts).flat():w.use||Array.from({length:w.pages||1},(_,i)=>i+1);
const pageFile=(w,n)=>typeof n==="number"?`img/work/${w.src||w.id}/${n}.webp${ver(w.src||w.id)}`:`img/work/${n}.webp${ver(n.split("/")[0])}`;
// a presentation shows its show video unless the panel says it has none
const hasShow=w=>w.cat==="slides"&&w.show!==false;
const count=n=>lang==="en"?n+(n===1?" project":" projects"):n===1?"عمل واحد":n===2?"عملين":n<11?n+" أعمال":n+" عمل";
function note(w,u){
  if(w[lang+"Note"]) return w[lang+"Note"];
  if(w.video) return t("فيديو","Video");
  const n=pagesOf(w).length;
  return lang==="en"?(n===1?"1 "+u[4].slice(0,-1):n+" "+u[4]):n===1?u[0]:n===2?u[1]:n+" "+(n<11?u[2]:u[3]);
}
// cover.avif is the light one; cover.webp, then the first page, stand in when it is missing
// on a touch phone WebP comes first: an AVIF picture is smaller but costs the phone far more work to open while it scrolls
const touch=matchMedia("(hover:none)").matches;
const coversOf=w=>(VER[w.id]||touch?[]:[file(w,"cover.avif")]).concat(file(w,"cover.webp"),pageFile(w,pagesOf(w)[0]));

/* ---------- a section: built once, then kept ---------- */
// a card's loops (its shine) run only while it is on screen, so a long section does not keep dozens of them going
const farSeen="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("far",!e.isIntersecting)),{rootMargin:"120px 0px"}):null;
const built=new Map();
function card(w,u,i,first,list){
  const b=el("button","card"+(w.feature?" wide":"")); b.style.setProperty("--i",Math.min(i,12)); const p=el("span","pic"), m=new Image(), h=el("h3","",w[lang]), src=coversOf(w);
  b.type="button"; b.dataset.find=norm([w.ar,w.en,w.arNote,w.enNote,w.id].join(" ")); h.dir=dirOf(w[lang]); m.alt=""; m.decoding="async";
  if(i<first) m.fetchPriority="high"; else m.loading="lazy";
  m.onerror=()=>{src.shift();if(src.length>1||src[0]) m.src=src[0];else m.onerror=null};
  m.src=src[0]; p.append(m);
  if(w.video) p.insertAdjacentHTML("beforeend",'<svg class="play" viewBox="0 0 68 68" aria-hidden="true"><path d="M27 21v26l21-13z" fill="currentColor"/></svg>');
  const chip=el("span","chip"+(hasShow(w)||w.video?" play-chip":""));
  chip.innerHTML=hasShow(w)||w.video?'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M10.5 7.5v6M7.5 10.5h6"/></svg>';
  chip.append(el("span","",hasShow(w)?T("card.show","شوف العرض","Watch the show"):w.video?T("card.play","شغّل الفيديو","Play the video"):T("card.zoom","اضغط للتكبير","Tap to enlarge"))); p.append(chip);
  b.append(p,h,el("small","",note(w,u))); b.onclick=()=>{show(w,m.currentSrc,list);zoomFrom(m)}; if(farSeen){b.classList.add("far");farSeen.observe(b)} return b;
}
function section(k){
  const key=k+lang+phone.matches; if(built.has(key)) return built.get(key);
  const c=CATS[k], [ar,en,oar,oen,u,big,small]=c, cols=phone.matches?small:big, mine=worksOf(k), o="#order";
  const top=el("div","top"), tw=el("div","wrap"), name=el("div");
  name.append(link("back",T("sec.back","كل الأقسام","All sections"),"#"),el("h1","",t(ar,en)),el("p","",count(mine.length)+(k==="team"?T("sec.team","، كل قطع المشروع مع بعض",", every piece of the project together"):"")));
  // the section's own link: sent on WhatsApp it shows this section's work (the small page at /<section>/ carries the picture and opens this section)
  { const sh=el("button","sshare"), u="https://smartdesign-eg.github.io/"+k+"/"; sh.type="button";
    sh.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';
    sh.append(el("span","",T("sec.share","ابعت لينك القسم","Share this section")));
    sh.onclick=()=>shareLink(u,t(ar,en)+" | Smart Design",sh.lastChild);
    name.sh=sh }
  // ordering goes through the order form, with this section already picked
  const ob=link("btn gold",t(oar,oen),o); ob.dataset.pick=k; ob.prepend(fx());
  // the order button, with the section's link small right under it
  const acts=el("div","sacts"); acts.append(ob); if(name.sh){name.sh.classList.add("sm");acts.append(name.sh)} tw.append(badge(k),name,acts); top.append(tw);
  const g=el("div","grid "+k); g.style.setProperty("--n",cols);
  if(mine.length>=10) top.append(finder(g,t(ar,en)));
  g.append(...mine.map((w,i)=>card(w,u,i,cols*(cols>2?1:2),mine)));
  // the last row is always full: an order tile takes whatever is left
  const wide=k==="research"&&phone.matches?0:mine.filter(w=>w.feature).length, left=(mine.length+(cols>1?wide:0))%cols;
  if(left&&o){const a=link("ask","",o);a.dataset.pick=k;a.style.gridColumn="span "+(cols-left);a.append(el("b","",T("sec.ask","تصميمك الجاي هنا","Your design goes here")),el("span","",t(oar,oen)));g.append(a)}
  const n=IDS[(IDS.indexOf(k)+1)%IDS.length], nx=link("next","","#"+n), box=el("div","wrap");
  nx.append(el("span","",T("sec.next","القسم اللي بعده","Next section")),el("b","",t(CATS[n][0],CATS[n][1])));
  box.append(g,nx); built.set(key,[top,box]); return [top,box];
}

/* ---------- finding a design in a long section: the cards narrow down as you type ---------- */
function norm(x){return String(x||"").toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim()}
function finder(g,name){
  const f=el("label","find"), q=el("input"), none=el("p","none",T("sec.none","مفيش تصميم بالاسم ده. جرّب كلمة تانية، أو اطلبه وإحنا نصممه.","No design by that name yet. Try another word, or order it and we'll design it."));
  f.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/></svg>';
  q.type="search"; q.autocomplete="off"; q.enterKeyHint="search"; q.placeholder=T("sec.find","دوّر في ","Search ")+name+"…"; q.setAttribute("aria-label",q.placeholder);
  none.hidden=true;
  q.oninput=()=>{
    const w=norm(q.value); let n=0;
    for(const c of g.querySelectorAll(".card")){const hit=!w||c.dataset.find.includes(w);c.classList.toggle("gone",!hit);if(hit)n++}
    for(const a of g.querySelectorAll(".ask")) a.classList.toggle("gone",!!w);
    none.hidden=n>0; if(!none.isConnected) g.append(none);
  };
  q.onkeydown=e=>{if(e.key==="Enter")q.blur()};
  f.append(q); const row=el("div","findrow"); row.append(f); return row;
}

/* ---------- «من شغلنا»: find a design by name, or by type ---------- */
// the moving strips stay as they are; while a word or a type is picked, the designs that match show in their place
const wf={q:"",k:""};
function wfind(){
  const box=$("wfind"); if(!box) return; const reel=box.closest(".reel");
  const g=el("div","grid wfound"), sum=el("p","wsum"), chips=el("div","wchips"), none=el("p","none",T("sec.none","مفيش تصميم بالاسم ده. جرّب كلمة تانية، أو اطلبه وإحنا نصممه.","No design by that name yet. Try another word, or order it and we'll design it."));
  g.hidden=true; sum.hidden=true; sum.setAttribute("aria-live","polite"); chips.setAttribute("role","group"); chips.setAttribute("aria-label",T("find.types","نوع التصميم","Design type"));
  const row=finder(el("div"),t("كل الشغل","all our work")), q=row.querySelector("input"); q.oninput=null; q.value=wf.q;
  q.placeholder=T("find.ph","دوّر على تصميم بالاسم…","Find a design by name…"); q.setAttribute("aria-label",q.placeholder);
  const chip=(k,label)=>{const b=el("button","ochip");b.type="button";b.dataset.k=k;b.setAttribute("aria-pressed",String(wf.k===k));
    if(k&&ICON[k])b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';b.append(el("span","",label));
    if(k)b.append(el("i","",String(worksOf(k).length)));return b};
  chips.append(chip("",T("find.all","الكل","All")),...IDS.map(k=>chip(k,t(CATS[k][0],CATS[k][1]))));
  const draw=()=>{
    const w=norm(wf.q), on=!!(w||wf.k);
    chips.querySelectorAll(".ochip").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===wf.k)));
    reel.classList.toggle("finding",on); g.hidden=!on; sum.hidden=!on;
    if(!on){g.replaceChildren();return}
    const list=WORKS.filter(x=>CATS[x.cat]&&(!wf.k||x.cat===wf.k)&&(!w||norm([x.ar,x.en,x.arNote,x.enNote,x.id,CATS[x.cat][0],CATS[x.cat][1]].join(" ")).includes(w)));
    const cols=phone.matches?2:4; g.style.setProperty("--n",cols);
    g.replaceChildren(...list.map((x,i)=>card(x,CATS[x.cat][4],i,cols,list)));
    if(!list.length) g.append(none);
    sum.textContent=list.length?count(list.length):"";
    if(wf.k&&!w){ const sb=el("button","sshare"); sb.type="button";
      sb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';
      sb.append(el("span","",T("sec.share","ابعت لينك القسم","Share this section"))); sb.onclick=()=>shareLink(sectionLink(wf.k),t(CATS[wf.k][0],CATS[wf.k][1])+" | Smart Design",sb.lastChild);
      sum.append(document.createElement("br"),sb) }
    rise(g.querySelectorAll(".card"));
  };
  let tm=0; q.addEventListener("input",()=>{wf.q=q.value;clearTimeout(tm);tm=setTimeout(draw,160)});
  chips.addEventListener("click",e=>{const b=e.target.closest(".ochip");if(!b)return;wf.k=wf.k===b.dataset.k?"":b.dataset.k;draw()});
  box.replaceChildren(row,chips,sum,g); draw();
}

/* ---------- a project: pages load while scrolling and leave memory once far away ---------- */
const view=$("view"), box=$("box");
const see=new IntersectionObserver(es=>es.forEach(({target:m,isIntersecting:on})=>{
  if(on){ if(!m.src) m.src=m.dataset.src }
  else if(m.src&&m.naturalWidth){ m.style.aspectRatio=m.naturalWidth+"/"+m.naturalHeight; m.removeAttribute("src") }
}),{root:view,rootMargin:"900px 0px"});
let ring=null, at=-1, spare=false;
function show(w,cover,list,d){
  if(list) ring=list.filter((x,i)=>list.indexOf(x)===i);
  box.dataset.id=w.id; box.dataset.cat=w.cat;
  at=ring?ring.indexOf(w):-1;
  $("cap").replaceChildren(Object.assign(el("bdi","",w[lang]),{dir:dirOf(w[lang])}));
  const u=wa(likeText(w)+w[lang]+"\n"+designLink(w)); // its kind, its name and its own link: WhatsApp shows the design's picture, and one tap opens it
  $("like").hidden=!u; if(u)$("like").href=u;
  const many=!!ring&&ring.length>1&&at>-1; $("prev").hidden=$("next").hidden=!many; $("count").textContent=many?(at+1)+" / "+ring.length:"";
  // opened again while it was still fading away (the arrows still work then): it stays, with its place in the history back
  const back=!!shut.t; box.classList.remove("closing"); clearTimeout(shut.t); shut.t=0;
  document.documentElement.style.overflow="hidden"; document.documentElement.classList.add("vopen");
  if(!box.open||back){ if(!box.open) box.showModal();
    // a step left in the history by a viewer that closed by itself is used again, so no step is added on top of it
    if(spare&&history.state&&history.state.view&&!back) spare=false; else { spare=false; history.pushState({view:1},"") } }
  see.disconnect(); view.classList.toggle("side",!!d); if(d) view.style.setProperty("--sx",d*(lang==="ar"?-70:70)+"px");
  view.classList.remove("zoom");
  // the cover shows at once; the video itself is given to the player a moment later, once the viewer has opened, because starting a phone's video player stalls the frame it starts in
  const film=(x=w,auto=true)=>{const f=el("video");f.controls=f.playsInline=true;f.muted=x.cat==="slides";f.preload="metadata";f.poster=file(x,"cover.webp");const go=()=>{if(!f.isConnected||f.src)return;f.src="video/"+x.id+".mp4"+ver(x.id);if(auto)f.play().catch(()=>{})};setTimeout(()=>requestAnimationFrame(()=>setTimeout(go,0)),420);return f};
  $("tip").textContent=w.video?"":T("view.tip","اضغط على أي صورة عشان تكبّرها أكتر","Tap any image to zoom in further");
  if(w.video) view.replaceChildren(film());
  else{
    const r0={slides:1.78,brochures:1.41,research:.65,flyers:.72,posters:.7}[w.cat]||1.4;
    const one=(n,i,x=w)=>{
      const r=x===w?r0:1.78;
      const m=new Image(); m.alt=x[lang]+" "+(i+1); m.decoding="async"; if(x===w&&hasShow(w)) m.fetchPriority="high"; m.style.aspectRatio=r; if(r<1)m.className="tall";
      // the cover is already here, so it fills the first page until that page arrives
      if(!i&&!w.feature&&!w.parts&&cover) m.style.background=`#fff url("${cover}") top/100% no-repeat`;
      m.classList.add("wait");
      m.onload=()=>{m.style.background="";m.style.aspectRatio=m.naturalWidth+"/"+m.naturalHeight;m.className=m.naturalHeight>m.naturalWidth?"tall":""};
      m.dataset.src=pageFile(x,n); see.observe(m); return m;
    };
    // a team package can also hold a presentation (its show video and slides) and a video
    const more=[];
    if(w.parts){
      const dk=w.deck&&WORKS.find(x=>x.id===w.deck&&!x.wait), vd=w.vid&&WORKS.find(x=>x.id===w.vid);
      if(dk) more.push(el("h3","",T("view.deck","البريزنتيشن بالانتقالات","The presentation with its transitions")),...(hasShow(dk)?[film(dk,false)]:[]),...pagesOf(dk).map((n,i)=>one(n,i,dk)));
      if(vd) more.push(el("h3","",T("view.video","الفيديو","The video")),film(vd,false));
    }
    // a team package names each piece
    const head=hasShow(w)?[el("h3","",T("view.show","العرض بالانتقالات","The show with its transitions")),film(),el("h3","",T("view.slides","الشرايح","The slides"))]:[];
    view.replaceChildren(...head,...(w.parts?Object.entries(w.parts).flatMap(([k,l],i)=>[el("h3","",t(...(PARTS[k]||[k,k]))),...l.map((n,x)=>one(n,i+x+1))]):pagesOf(w).map((n,i)=>one(n,i))),...more);
  }
  view.scrollTop=0; view.focus({preventScroll:true});
}
function shut(){
  see.disconnect(); ring=null; document.documentElement.style.overflow=""; document.documentElement.classList.remove("vopen");
  if(!box.open||calm.matches){ view.replaceChildren(); if(box.open) box.close(); return }
  // the viewer fades away before it closes
  box.classList.add("closing"); shut.t=setTimeout(()=>{ shut.t=0; box.classList.remove("closing"); if(box.open) box.close(); view.replaceChildren() },190);
}
// opening a design: a copy of its picture flies from where you tapped into the viewer
function zoomFrom(img){
  if(calm.matches||!img||!img.naturalWidth||document.documentElement.dataset.motion==="none") return;
  const r=img.getBoundingClientRect(); if(!r.width||r.bottom<0||r.top>innerHeight) return;
  requestAnimationFrame(()=>{
    const t=view.querySelector("img,video"); if(!t) return;
    const q=t.getBoundingClientRect(), qh=Math.min(q.height,innerHeight-q.top); if(!q.width||qh<20) return;
    const c=el("img","zoomer"); c.alt=""; c.src=img.currentSrc||img.src;
    c.style.cssText=`left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${qh}px`; box.append(c);
    const a=c.animate([{transform:`translate(${r.left-q.left}px,${r.top-q.top}px) scale(${r.width/q.width},${r.height/qh})`},{transform:"none"}],{duration:480,easing:"cubic-bezier(.2,.85,.25,1)"});
    a.onfinish=()=>{c.animate([{opacity:1},{opacity:0}],{duration:240,easing:"ease-out"}).onfinish=()=>c.remove()};
  });
}
function step(d){ if(!ring||ring.length<2||at<0) return; const n=ring[(at+d+ring.length)%ring.length]; show(n,coversOf(n)[0],null,d) }
$("prev").onclick=()=>step(-1); $("next").onclick=()=>step(1);
// a design's link is its own small page (/d/<id>/): sent on WhatsApp it shows that design's picture, and it opens the design here
const SITE_URL="https://smartdesign-eg.github.io/";
// «اطلب زيه»: the message names the kind of design, as a customer would say it («عايز تصميم بوستر زي ده: بروفين»)
const KIND={team:["شغل تيم كامل","full team package"],posters:["بوستر","poster"],research:["بحث","paper"],slides:["بريزنتيشن","presentation"],flyers:["فلاير","flyer"],brochures:["بروشور","brochure"],cards:["كروت","cards"],labels:["ليبل","label"],boxes:["علبة دوا","medicine box"],video:["فيديو","video"],logos:["لوجو","logo"]};
const likeText=w=>{const k=KIND[w.cat], word=k?k[lang==="ar"?0:1]:"", m=T("wa.like","السلام عليكم، عايز تصميم {type} زي ده: ","Hello, I would like a {type} design like this one: ");
  if(m.includes("{type}")) return m.replace("{type}",word).replace(/\s{2,}/g," ");
  // a wording set in the control panel before the kind was added: the kind goes after its word for design
  return word?m.replace(lang==="ar"?/تصميم/:/design/i,x=>lang==="ar"?x+" "+word:word+" "+x):m};
const designLink=w=>SITE_URL+"d/"+encodeURIComponent(w.id)+"/", sectionLink=k=>SITE_URL+k+"/";
// share a link: the phone's share sheet where there is one (it has «copy» too), otherwise the link is copied
async function shareLink(url,title,label,said){
  try{ if(navigator.share){ await navigator.share({title,url}); return } }catch(e){ if(e&&e.name==="AbortError") return }
  try{ await navigator.clipboard.writeText(url); if(label){const was=label.textContent;label.textContent=said||T("sec.copied","اتنسخ اللينك","Link copied");setTimeout(()=>label.textContent=was,2200)} }
  catch(e){ prompt(T("view.link","اللينك:","The link:"),url) }
}
{ const b=$("share"); if(b&&!b.querySelector("span")){b.classList.add("lab");b.append(el("span","",T("view.share","ابعت لينكه","Share link")))} }
$("share").onclick=()=>{
  const w=WORKS.find(x=>x.id===box.dataset.id); if(!w) return;
  return shareLink(designLink(w),w[lang]+" | Smart Design",$("share").querySelector("span"));
};
addEventListener("keydown",e=>{
  if(box.open&&(e.key==="ArrowLeft"||e.key==="ArrowRight")&&!e.altKey){ e.preventDefault(); step((e.key==="ArrowLeft")===(lang==="ar")?1:-1) }
  else if(e.key==="Escape"&&!sheet.hidden) closeSheet(true);
});
{ // a sideways swipe on a phone moves to the next design
  let sx=NaN,sy=0,st=0;
  view.addEventListener("touchstart",e=>{const q=e.touches[0];sx=e.touches.length>1?NaN:q.clientX;sy=q.clientY;st=Date.now()},{passive:true});
  view.addEventListener("touchmove",e=>{if(e.touches.length>1)sx=NaN},{passive:true});
  view.addEventListener("touchend",e=>{const q=e.changedTouches[0],dx=q.clientX-sx,dy=q.clientY-sy;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-st<800) step((dx>0)===(lang==="ar")?1:-1); sx=NaN},{passive:true});
}
$("close").onclick=()=>history.back();
view.addEventListener("click",e=>{const m=e.target.closest("img");if(!m)return;const on=view.classList.toggle("zoom");if(on){const b=m.getBoundingClientRect();requestAnimationFrame(()=>{m.scrollIntoView({block:"start"});view.scrollLeft=(view.scrollWidth-view.clientWidth)/2})}else m.scrollIntoView({block:"center"})});
box.oncancel=e=>{e.preventDefault();history.back()};
// the phone's back button or gesture can close the viewer by itself, without a "cancel" and without going back in the history
// (Chrome does that when the viewer had no tap yet): the page is let go here then. The viewer's step stays in the history and the
// next design opened uses it again (no history.back() here, so nothing can arrive late and catch the next design)
box.addEventListener("close",()=>{
  const html=document.documentElement; if(!html.classList.contains("vopen")) return;   // closed the usual way: shut() already let the page go
  see.disconnect(); ring=null; html.style.overflow=""; html.classList.remove("vopen");
  box.classList.remove("closing"); clearTimeout(shut.t); shut.t=0; view.replaceChildren();
  spare=!!(history.state&&history.state.view);
});

/* ---------- moving around: the phone's back button works everywhere ---------- */
const spots={}; let now="", fresh=false;
history.scrollRestoration="manual";
addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(a) fresh=!a.classList.contains("back")},true);
addEventListener("popstate",()=>{
  if(box.open&&!box.classList.contains("closing")) shut();
  if(!box.open) spare=false;
  // a safety net: with no viewer open, nothing keeps the page locked
  else if(!box.open&&document.documentElement.classList.contains("vopen")){document.documentElement.classList.remove("vopen");document.documentElement.style.overflow=""}
});
// a guard on every touch: if no viewer, sheet or chat picture is showing, nothing may keep the page locked or its motions paused,
// whatever path left it so (and a viewer left half-closed is closed for good)
const unlockAll=()=>{const h=document.documentElement, showing=box.open&&!box.classList.contains("closing");
  if(!showing){
    if(box.open&&!shut.t){box.classList.remove("closing");try{box.close()}catch(e){}view.replaceChildren()}
    if(h.classList.contains("vopen")) h.classList.remove("vopen");
    if(h.style.overflow==="hidden"&&sheet.hidden&&!document.querySelector(".sbox")) h.style.overflow="";
  }};
addEventListener("touchstart",unlockAll,{passive:true,capture:true}); addEventListener("wheel",unlockAll,{passive:true,capture:true});
addEventListener("pageshow",()=>{if(!box.open){document.documentElement.classList.remove("vopen");if(sheet.hidden&&!document.querySelector(".sbox"))document.documentElement.style.overflow=""}});
addEventListener("hashchange",()=>{spare=false;spots[now]=scrollY;go()});
phone.onchange=()=>{go(true);if(typeof langLabel==="function")langLabel()};
const calm={matches:false}; // the owner wants the motion on every device
const inView=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight};
function go(keep){
  const id=location.hash.slice(1).split("/")[0], stay=!CATS[id]&&!$("home").hidden;
  // where the browser can, the move morphs: the tile you tapped grows into the section's title band, and shrinks back into it on the way home
  if(!keep&&!stay&&document.startViewTransition&&!calm.matches&&!box.open){
    const from=now, to=CATS[id]?id:"", tileOf=k=>document.querySelector(`.tile[href="#${k}"] picture`), band=()=>document.querySelector("#section .top");
    let a=from?band():tileOf(to); if(!inView(a)) a=null;
    if(a) a.style.viewTransitionName="morph";
    const vt=document.startViewTransition(()=>{ if(a) a.style.viewTransitionName=""; move(keep);
      const b=to?band():tileOf(from); if(a&&inView(b)) b.style.viewTransitionName="morph" });
    vt.finished.finally(()=>all(".tile picture,#section .top").forEach(e=>e.style.viewTransitionName=""));
    return;
  }
  move(keep);
}
function move(keep){
  const [id,wid]=location.hash.slice(1).split("/"), k=CATS[id]?id:"", spot=!k&&id&&$(id), smooth=!k&&!$("home").hidden&&!calm.matches?"smooth":"auto";
  now=k; $("home").hidden=!!k; $("section").hidden=!k;
  if(k){ $("section").replaceChildren(...section(k)); rise(all("#section .card,#section .ask,#section .next")) }
  all("#sheet-g a").forEach(a=>a.classList.toggle("on",a.hash==="#"+k));
  document.title=k?t(CATS[k][0],CATS[k][1])+" | Smart Design":"Smart Design";
  all("#links a").forEach(a=>{const on=!!k&&a.hash==="#"+k;a.classList.toggle("on",on);if(on){const L=$("links"),x=a.getBoundingClientRect(),y=L.getBoundingClientRect();L.scrollLeft+=x.left+x.width/2-y.left-y.width/2}});
  if(!keep){ if(spot&&(fresh||!(now in spots))) spot.scrollIntoView({behavior:smooth}); else scrollTo({top:fresh?0:spots[now]||0,behavior:smooth}) }
  fresh=false;
  // a design's own link (#section/design): its section stays in the address, the design opens over it
  const w=k&&wid&&worksOf(k).find(x=>x.id===wid);
  if(w){ history.replaceState(null,"","#"+k); requestAnimationFrame(()=>show(w,coversOf(w)[0],worksOf(k))) }
}

/* ---------- things that rise into view ---------- */
const pop="IntersectionObserver" in window?new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;const x=e.target;pop.unobserve(x);x.style.setProperty("--d",Math.min(n++,8)*70+"ms");x.classList.add("in")})},{rootMargin:"0px 0px -6% 0px"}):null;
function rise(list){list.forEach(x=>{if(x.classList.contains("in"))return;if(pop)pop.observe(x);else x.classList.add("in")})}

/* ---------- the sections sheet (phones and tablets) ---------- */
const sheet=$("sheet"), menu=$("menu");
function openSheet(){
  sheet.hidden=false; sheet.querySelectorAll("img[data-src]").forEach(m=>{m.src=m.dataset.src;m.removeAttribute("data-src")});
  requestAnimationFrame(()=>requestAnimationFrame(()=>sheet.classList.add("open")));
  menu.setAttribute("aria-expanded","true"); document.documentElement.style.overflow="hidden";
  (sheet.querySelector("#sheet-g a.on")||sheet.querySelector("#sheet-g a")).focus({preventScroll:true});
}
function closeSheet(back){
  if(sheet.hidden) return; sheet.classList.remove("open"); menu.setAttribute("aria-expanded","false");
  if(!box.open) document.documentElement.style.overflow="";
  setTimeout(()=>{if(!sheet.classList.contains("open")) sheet.hidden=true},calm.matches?0:320); if(back) menu.focus();
}
menu.onclick=openSheet; $("sheet-x").onclick=()=>closeSheet(true);
sheet.addEventListener("click",e=>{if(e.target.closest("a")) closeSheet()});

/* ---------- the header's rotating line: one CSS loop shared by all the words. It runs on the graphics side, so the phone's main thread rests between words ---------- */
const W=$("words"), STEP=2.4;
function words(){
  const L=IDS.filter(k=>k!=="team"), n=L.length, P=n*STEP, mk=(k,c)=>el("b",c,t(CATS[k][0],CATS[k][1]));
  if(n<2||calm.matches){W.replaceChildren(...L.slice(0,1).map(k=>mk(k,"on")));return}
  let st=$("wkf"); if(!st){st=document.createElement("style");st.id="wkf";document.head.append(st)}
  const f=x=>(x/P*100).toFixed(3)+"%";
  st.textContent=`@keyframes wcyc{0%{opacity:0;transform:translateY(100%);animation-timing-function:cubic-bezier(.2,.8,.2,1)}${f(.6)}{opacity:1;transform:none}${f(STEP)}{opacity:1;transform:none;animation-timing-function:cubic-bezier(.4,0,.6,1)}${f(STEP+.5)},100%{opacity:0;transform:translateY(-100%)}}`;
  W.style.setProperty("--wp",P+"s");
  W.replaceChildren(...L.map((k,i)=>{const b=mk(k,"cy");b.style.animationDelay=(i*STEP-P).toFixed(2)+"s";return b}));
}

/* ---------- the order form: its boxes change with what they order, and it all goes in one WhatsApp message ---------- */
// each type asks only what matters for it: pages for a paper, slides for a presentation, a size for a poster…
const AR_EN=(a,e)=>[a,e];
// the questions, the choices and the lists come from content.js (FORM) when the control panel has written them there
const FM=typeof FORM!=="undefined"&&FORM?FORM:{}, TA=(k,ar,en)=>[TX[k]&&TX[k].ar||ar,TX[k]&&TX[k].en||en];
const DEF_SPEC={
  team:[{id:"pieces",type:"multi",l:AR_EN("عايز إيه في الباكدج؟","What goes in the package?"),m:AR_EN("الباكدج فيها","The package has"),
         opts:[AR_EN("بوستر","Poster"),AR_EN("فلاير","Flyer"),AR_EN("بروشور","Brochure"),AR_EN("كروت","Cards"),AR_EN("ليبل","Labels"),AR_EN("لوجو","Logo"),AR_EN("فيديو","Video"),AR_EN("بريزنتيشن","Presentation"),AR_EN("بحث أو تقرير","Paper or report"),AR_EN("علبة دوا","Medicine box"),AR_EN("فوتو بوينت","Photo point"),AR_EN("ستيكرات","Stickers")],def:[0,1,2,3],
         sub:{0:[{id:"p_size",type:"choice",l:AR_EN("مقاس البوستر","Poster size"),opts:[AR_EN("80×200 سم","80×200 cm"),AR_EN("A3","A3"),AR_EN("A4","A4")],other:1,def:0}],
              4:[{id:"l_size",type:"choice",l:AR_EN("مقاس الليبل","Label size"),opts:[AR_EN("5×5 سم","5×5 cm"),AR_EN("8×5 سم","8×5 cm"),AR_EN("10×7 سم","10×7 cm"),AR_EN("A6","A6")],other:1,def:0}],
              6:[{id:"v_len",type:"choice",l:AR_EN("مدة الفيديو","Video length"),opts:[AR_EN("30 ثانية","30 seconds"),AR_EN("دقيقة","1 minute"),AR_EN("دقيقتين","2 minutes")],other:1,def:1}],
              7:[{id:"s_count",type:"num",l:AR_EN("عدد السلايدات","Number of slides"),def:12,min:3,max:80}],
              8:[{id:"r_count",type:"num",l:AR_EN("عدد صفحات البحث","Pages in the paper"),def:10,min:1,max:100}]}}],
  posters:[{id:"size",type:"choice",l:AR_EN("مقاس البوستر","Poster size"),opts:[AR_EN("80×200 سم","80×200 cm"),AR_EN("A3","A3"),AR_EN("A4","A4"),AR_EN("60×160 سم","60×160 cm"),AR_EN("100×200 سم","100×200 cm"),AR_EN("A2","A2"),AR_EN("A1","A1")],other:1,def:0},
           {id:"count",type:"num",l:AR_EN("عدد البوسترات","How many posters"),def:1,min:1,max:20}],
  flyers:[{id:"size",type:"choice",l:AR_EN("المقاس","Size"),opts:[AR_EN("A4","A4"),AR_EN("A5","A5")],other:1,def:0},
          {id:"sides",type:"choice",l:AR_EN("الوشوش","Sides"),opts:[AR_EN("وش واحد","One side"),AR_EN("وش وضهر","Both sides")],def:0},
          {id:"count",type:"num",l:AR_EN("عدد التصميمات","How many designs"),def:1,min:1,max:20}],
  brochures:[{id:"fold",type:"choice",l:AR_EN("شكل البروشور","Brochure type"),opts:[AR_EN("ثلاثي (3 طيات)","Tri-fold"),AR_EN("ثنائي (طيتين)","Bi-fold")],other:1,def:0},
             {id:"size",type:"choice",l:AR_EN("المقاس","Size"),opts:[AR_EN("A4","A4"),AR_EN("A3","A3")],def:0}],
  cards:[{id:"kind",type:"choice",l:AR_EN("نوع الكروت","Card type"),opts:[AR_EN("كارت شكر","Thank-you card"),AR_EN("كارت شخصي","Business card"),AR_EN("كروت لعبة","Game cards"),AR_EN("كروت توعية","Awareness cards")],other:1,def:0},
         {id:"size",type:"choice",l:AR_EN("المقاس","Size"),opts:[AR_EN("A6","A6"),AR_EN("9×5 سم","9×5 cm"),AR_EN("A5","A5")],other:1,def:0},
         {id:"count",type:"num",l:AR_EN("عدد التصميمات","How many designs"),def:1,min:1,max:50}],
  labels:[{id:"size",type:"choice",l:AR_EN("مقاس الليبل","Label size"),opts:[AR_EN("5×5 سم","5×5 cm"),AR_EN("8×5 سم","8×5 cm"),AR_EN("10×7 سم","10×7 cm"),AR_EN("A6","A6")],other:1,def:0},
          {id:"use",type:"choice",l:AR_EN("الليبل لإيه؟","What is the label for?"),m:AR_EN("الليبل هيتحط على","The label goes on"),opts:[AR_EN("علبة أو زجاجة","A box or bottle"),AR_EN("كريم أو سيروم","A cream or serum"),AR_EN("أكل أو شوكولاتة","Food or chocolate")],other:1,def:0},
          {id:"count",type:"num",l:AR_EN("عدد التصميمات","How many designs"),def:1,min:1,max:50}],
  boxes:[{id:"dims",type:"dims",l:AR_EN("مقاس العلبة بالسنتي (لو تعرفه)","Box size in cm (if you know it)"),ph:[AR_EN("الطول","Length"),AR_EN("العرض","Width"),AR_EN("الارتفاع","Height")]},
         {id:"count",type:"num",l:AR_EN("عدد العلب","How many boxes"),def:1,min:1,max:20}],
  slides:[{id:"count",type:"num",l:AR_EN("عدد السلايدات","Number of slides"),def:12,min:3,max:80,quick:[8,12,15,20]},
          {id:"move",type:"choice",l:AR_EN("الانتقالات بين السلايدات","Slide transitions"),opts:[AR_EN("تحويل (Morph)","Morph"),AR_EN("عادية","Simple")],def:0},
          {id:"lang",type:"choice",l:AR_EN("لغة البريزنتيشن","Language"),opts:[AR_EN("إنجليزي","English"),AR_EN("عربي","Arabic")],def:0}],
  research:[{id:"count",type:"num",l:AR_EN("عدد الصفحات","Number of pages"),def:10,min:1,max:100,quick:[5,10,15,20]},
            {id:"lang",type:"choice",l:AR_EN("لغة البحث","Language"),opts:[AR_EN("إنجليزي","English"),AR_EN("عربي","Arabic")],def:0},
            {id:"cover",type:"choice",l:AR_EN("الغلاف","Cover"),opts:[AR_EN("غلاف باللوجوهات","Cover with logos"),AR_EN("من غير غلاف","No cover")],def:0}],
  video:[{id:"len",type:"choice",l:AR_EN("مدة الفيديو","Length"),opts:[AR_EN("30 ثانية","30 seconds"),AR_EN("دقيقة","1 minute"),AR_EN("دقيقتين","2 minutes")],other:1,def:1},
         {id:"shape",type:"choice",l:AR_EN("شكل الفيديو","Format"),opts:[AR_EN("عرضي 16:9","Landscape 16:9"),AR_EN("طولي (ريلز)","Vertical (reels)"),AR_EN("مربع","Square")],def:0}],
  logos:[{id:"style",type:"choice",l:AR_EN("ستايل اللوجو","Logo style"),opts:[AR_EN("بسيط","Simple"),AR_EN("فخم","Elegant"),AR_EN("مرح","Playful")],def:0},
         {id:"count",type:"num",l:AR_EN("عدد الأفكار","How many ideas"),def:2,min:1,max:6}]
};
const SPEC=Object.assign({},DEF_SPEC,FM.types||{});
// what the topic box asks for each type
const TOPIC=Object.assign({logos:AR_EN("اسم البراند أو المشروع","Brand or project name")},FM.topic||{});
const PH=Object.assign({labels:AR_EN("ليبل سيروم Green Tea","A Green Tea serum label"),team:"Hepatitis B",posters:AR_EN("التوعية بمرض السكر","Diabetes awareness"),flyers:"Dengue Fever",brochures:"Fosfomycin",cards:AR_EN("كارت شكر لدكتور المادة","A thank-you card for the lecturer"),boxes:AR_EN("علبة Januvia","A Januvia box"),slides:"Ion Chromatography",research:"Proteins",video:AR_EN("Ozempic في دقيقة","Ozempic in one minute"),logos:"KhodraLab"},FM.examples||{});
// the last one always opens a date to pick
const WHEN=[...(FM.when||[AR_EN("في أسرع وقت","As soon as possible"),AR_EN("خلال 3 أيام","Within 3 days"),AR_EN("خلال أسبوع","Within a week")]),TA("form.day","يوم معين","A set day")], DAY=WHEN.length-1;
const ICONS={star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6-4.5-4.1 6-.7z"/>',sparkle:'<path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',camera:'<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.6"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8c2 0 6 1 6-1.5S14 4 12 8"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',shirt:'<path d="M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>',heart:'<path d="M12 20s-7.5-4.6-9-9.5C2 6.7 4.6 4 7.6 4c2 0 3.4 1.1 4.4 2.6C13 5.1 14.4 4 16.4 4c3 0 5.6 2.7 4.6 6.5-1.5 4.9-9 9.5-9 9.5z"/>',cup:'<path d="M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2"/>',leaf:'<path d="M20 4C10 4 4 9 4 16c0 2 .6 3.4 1.2 4.2C6 15 10 11 15 9c-4 3-7 6.6-8.8 11.2C8 21 9.6 21 11 21c6 0 9-6 9-17z"/>',team:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',posters:'<rect x="7" y="2.5" width="10" height="19" rx="1.5"/><path d="M10 7h4M10 10.5h4"/>',flyers:'<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h3"/>',
  brochures:'<path d="M3 5.5 9 3l6 2.5L21 3v15.5L15 21l-6-2.5L3 21z"/><path d="M9 3v15.5M15 5.5V21"/>',cards:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10.5h6M7 14h4"/>',boxes:'<path d="m12 3 8 4v10l-8 4-8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10"/>',
  slides:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M10 8l4 2-4 2z"/>',research:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',video:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m10 9 5 3-5 3z"/>',
  logos:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6-4.5-4.1 6-.7z"/>',labels:'<path d="M3.5 11.5V4.5a1 1 0 0 1 1-1h7l9 9-8 8z"/><circle cx="8" cy="8" r="1.6"/>'};
const ICON={}; for(const x of SEC) ICON[x.id]=ICONS[x.icon||x.id]||ICONS.star;
const tt=p=>Array.isArray(p)?t(p[0],p[1]):p;
// the same line icons everywhere: on the section tiles, in the top bar, in the sections sheet, on a section's title band
const svgOf=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(k.startsWith("s:")?STAT[k.slice(2)]:ICON[k]||"")+'</svg>';
const badge=(k,cls)=>{const i=el("i",cls||"tb");i.setAttribute("aria-hidden","true");i.innerHTML=svgOf(k);return i};
const STAT={designs:'<path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',pages:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',team:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6A4.5 4.5 0 0 1 21 19"/>',cats:'<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>'};
const CHIP={}; for(const x of SEC) CHIP[x.id]=[x.chipAr||x.ar||x.id,x.chipEn||x.en||x.chipAr||x.ar||x.id];
const TYPES=Object.keys(CHIP);
const DV={}; let when=-1;
const valOf=(k,f)=>{const st=DV[k]||(DV[k]={});if(!(f.id in st))st[f.id]=f.type==="multi"?new Set(f.def):f.type==="dims"?["","",""]:f.def;return st[f.id]};
function chipRow(opts,isOn,onPick,multi,small){
  const row=el("div","ochips"+(small?" small":"")); row.setAttribute("role",multi?"group":"radiogroup");
  opts.forEach((o,i)=>{const b=el("button","ochip",tt(o));b.type="button";b.setAttribute(multi?"aria-pressed":"aria-checked",String(isOn(i)));if(!multi)b.setAttribute("role","radio");b.onclick=()=>onPick(i);row.append(b)});
  return row;
}
function fieldOf(k,f){
  const box=el("div","ofield odf"), lab=el("span","olabel",tt(f.l)); box.append(lab); const st=DV[k]||(DV[k]={});
  if(f.type==="num"){
    const wrap=el("div","ostep"), dec=el("button","sb","−"), inc=el("button","sb","+"), inp=el("input");
    dec.type=inc.type="button"; dec.setAttribute("aria-label",t("أقل","Fewer")); inc.setAttribute("aria-label",t("أكتر","More"));
    inp.type="number"; inp.inputMode="numeric"; inp.min=f.min; inp.max=f.max; inp.value=valOf(k,f); inp.setAttribute("aria-label",tt(f.l));
    const set=v=>{v=Math.max(f.min,Math.min(f.max,Math.round(+v||f.def)));st[f.id]=v;inp.value=v;wrap.classList.remove("bump");void wrap.offsetWidth;wrap.classList.add("bump");
      box.querySelectorAll(".oq").forEach(q=>q.setAttribute("aria-pressed",String(+q.textContent===v)));summary()};
    dec.onclick=()=>set(st[f.id]-1); inc.onclick=()=>set(st[f.id]+1); inp.onchange=()=>set(inp.value); inp.oninput=()=>{if(inp.value)st[f.id]=Math.max(f.min,Math.min(f.max,+inp.value));summary()};
    wrap.append(dec,inp,inc); box.append(wrap);
    if(f.quick){const q=el("div","oquick");f.quick.forEach(n=>{const b=el("button","oq",String(n));b.type="button";b.setAttribute("aria-pressed",String(n===valOf(k,f)));b.onclick=()=>set(n);q.append(b)});box.append(q)}
  } else if(f.type==="choice"){
    const opts=f.other?f.opts.concat([/size/.test(f.id)?T("form.otherSize","مقاس تاني","Another size"):T("form.other","حاجة تانية","Something else")]):f.opts;
    const other=el("input","oother"); other.hidden=valOf(k,f)!=="other"; other.value=st[f.id+"_o"]||""; other.placeholder=T("form.write","اكتبه هنا","Write it here");
    other.oninput=()=>{st[f.id+"_o"]=other.value;summary()};
    const row=chipRow(opts,i=>(i===f.opts.length?"other":i)===valOf(k,f),i=>{st[f.id]=i===f.opts.length?"other":i;
      row.querySelectorAll(".ochip").forEach((b,j)=>b.setAttribute("aria-checked",String(j===i)));other.hidden=st[f.id]!=="other";if(!other.hidden)other.focus();summary()});
    box.append(row,other);
  } else if(f.type==="multi"){
    const set=valOf(k,f), subs=el("div","osubs");
    const drawSubs=()=>{subs.replaceChildren(...[...set].sort((a,b)=>a-b).flatMap(i=>(f.sub&&f.sub[i]||[]).map(g=>fieldOf(k,g))));subs.hidden=!subs.children.length};
    const row=chipRow(f.opts,i=>set.has(i),i=>{set.has(i)?set.delete(i):set.add(i);row.children[i].setAttribute("aria-pressed",String(set.has(i)));drawSubs();summary()},true);
    drawSubs(); box.append(row,subs);
  } else if(f.type==="dims"){
    const v=valOf(k,f), wrap=el("div","odims");
    f.ph.forEach((p,i)=>{const inp=el("input");inp.type="number";inp.inputMode="decimal";inp.min=0;inp.placeholder=tt(p);inp.setAttribute("aria-label",tt(p));inp.value=v[i];inp.oninput=()=>{v[i]=inp.value;summary()};
      if(i)wrap.append(el("span","x","×"));wrap.append(inp)});
    box.append(wrap);
  }
  return box;
}
function details(anim){
  const box=$("odet");
  if(!pick){box.replaceChildren(el("p","onone",T("form.first","👆 اختار نوع التصميم الأول، وهتظهرلك هنا الخانات اللي تخصه.","👆 Pick the design type first and its own boxes will show up here.")));box.classList.remove("on")}
  else{box.replaceChildren(...(SPEC[pick]||[]).map(f=>fieldOf(pick,f)));box.classList.add("on")}
  if(anim){box.classList.remove("swap");void box.offsetWidth;box.classList.add("swap")}
  $("otopic-l").textContent=pick&&TOPIC[pick]?tt(TOPIC[pick]):$("otopic-l").dataset[lang];
  $("otopic").placeholder=t("مثال: ","e.g. ")+tt(PH[pick]||"Hepatitis B");
  summary();
}
function lineOf(f){
  const v=valOf(pick,f), lab="• "+tt(f.m||f.l).replace(/\s*\(.*\)$/,"").replace(/[؟?]/,"")+": ";
  if(f.type==="num") return [lab+v];
  if(f.type==="choice"){ if(v==="other"){const o=(DV[pick][f.id+"_o"]||"").trim();return o?[lab+o]:[]} return [lab+tt(f.opts[v])] }
  if(f.type==="multi"){ const on=[...v].sort((a,b)=>a-b); return on.length?[lab+on.map(i=>tt(f.opts[i])).join(t("، ",", ")),...on.flatMap(i=>(f.sub&&f.sub[i]||[]).flatMap(lineOf))]:[] }
  if(f.type==="dims"){const d=v.map(x=>String(x).trim()).filter(Boolean);return d.length?[lab+v.map(x=>String(x).trim()||"?").join(" × ")+t(" سم"," cm")]:[]}
  return [];
}
function detLines(){ return pick?(SPEC[pick]||[]).flatMap(lineOf):[] }
function whenText(){
  if(when<0) return "";
  if(when<DAY) return tt(WHEN[when]);
  const d=$("odate").value; return d?new Date(d+"T12:00").toLocaleDateString(lang==="ar"?"ar-EG":"en-GB",{weekday:"long",day:"numeric",month:"long"}):"";
}
function message(name,topic){
  const L=[T("form.hello","السلام عليكم، عايز أطلب تصميم:","Hello, I would like to order a design:")];
  if(name) L.push(t("• الاسم: ","• Name: ")+name);
  if(pick) L.push(t("• النوع: ","• Type: ")+tt(CHIP[pick]));
  if(topic) L.push("• "+(pick&&TOPIC[pick]?tt(TOPIC[pick]):t("الموضوع","Topic"))+": "+topic);
  L.push(...studentLines());
  L.push(...detLines());
  const w=whenText(); if(w) L.push(t("• ميعاد التسليم: ","• Deadline: ")+w);
  const n=$("onote").value.trim(); if(n) L.push(t("• تفاصيل: ","• Details: ")+n);
  return L.join("\n");
}
function summary(){
  const v=id=>$(id).value.trim(), m=message(v("oname"),v("otopic"));$("osum").hidden=!pick;$("osum-t").textContent=m;
  if(!$("oerr").hidden){const miss=[];if(!pick)miss.push(t("نوع التصميم","the design type"));if(!v("otopic"))miss.push(pick&&TOPIC[pick]?tt(TOPIC[pick]):t("الموضوع","the topic"));if(!v("oname"))miss.push(t("اسمك","your name"));miss.push(...studentMiss(false));
    if(pick)$("otype").classList.remove("bad");
    if(miss.length)$("oerr").textContent=T("form.miss","ناقص: ","Please add: ")+miss.join(t("، ",", "));else $("oerr").hidden=true}
}
// who it is for: university, faculty, level, and one student or a group
const UNIS=FM.unis||["جامعة المنصورة الجديدة","جامعة المنصورة","جامعة دراية","جامعة الإسماعيلية الجديدة الأهلية"];
const FACS=FM.facs||[AR_EN("صيدلة","Pharmacy"),AR_EN("طب بشري","Medicine"),AR_EN("طب أسنان","Dentistry"),AR_EN("علوم","Science"),AR_EN("تمريض","Nursing"),AR_EN("علاج طبيعي","Physical therapy"),AR_EN("تكنولوجيا العلوم الصحية التطبيقية","Applied health sciences technology"),AR_EN("هندسة","Engineering"),AR_EN("حاسبات ومعلومات","Computers and information"),AR_EN("تجارة وإدارة أعمال","Business"),AR_EN("آداب","Arts")];
const LEVELS=FM.levels||[AR_EN("ليفل 1","Level 1"),AR_EN("ليفل 2","Level 2"),AR_EN("ليفل 3","Level 3"),AR_EN("ليفل 4","Level 4"),AR_EN("ليفل 5","Level 5"),AR_EN("ليفل 6","Level 6"),AR_EN("دراسات عليا","Postgraduate")];
const WHO=[AR_EN("فردي","One student"),AR_EN("جروب","Group")];
let level=-1, who=0;
function studentChips(){
  $("olevel").replaceChildren(...chipRow(LEVELS,i=>i===level,i=>{level=i;studentChips();$("olevel").classList.remove("bad");summary()},false,true).children);
  $("owho").replaceChildren(...chipRow(WHO,i=>i===who,i=>{who=i;studentChips();$("ogroup").hidden=who!==1;if(who===1)$("onames").focus({preventScroll:true});summary()},false,true).children);
  $("ogroup").hidden=who!==1;
  $("ounis").replaceChildren(...UNIS.map(u=>new Option(u)));
  $("ofacs").replaceChildren(...FACS.map(f=>new Option(tt(f))));
}
function studentLines(){
  const v=id=>$(id).value.trim(), L=[];
  if(v("ouni")) L.push(t("• الجامعة: ","• University: ")+v("ouni"));
  if(v("ofac")) L.push(t("• الكلية: ","• Faculty: ")+v("ofac"));
  if(level>=0) L.push(t("• الليفل: ","• Level: ")+tt(LEVELS[level]));
  L.push(t("• الطلب: ","• Order for: ")+(who===1?t("جروب","a group")+(v("ogno")?" "+v("ogno"):""):t("فردي","one student")));
  if(who===1&&v("onames")) L.push(t("• أسماء الجروب:","• Group names:")+"\n"+v("onames"));
  return L;
}
function studentMiss(mark){
  const v=id=>$(id).value.trim(), miss=[];
  if(!v("ouni")){miss.push(t("الجامعة","the university"));if(mark)$("ouni").classList.add("bad")}
  if(!v("ofac")){miss.push(t("الكلية","the faculty"));if(mark)$("ofac").classList.add("bad")}
  if(level<0){miss.push(t("الليفل","the level"));if(mark)$("olevel").classList.add("bad")}
  if(who===1&&!v("onames")){miss.push(t("أسماء الجروب","the group names"));if(mark)$("onames").classList.add("bad")}
  return miss;
}
function setPick(k){
  const was=pick; pick=CHIP[k]?k:"";
  all("#otype .ochip").forEach(b=>b.setAttribute("aria-checked",String(b.dataset.k===pick)));$("otype").classList.remove("bad");
  details(was!==pick);
}
function whenChips(){
  $("owhen").replaceChildren(...chipRow(WHEN,i=>i===when,i=>{when=when===i?-1:i;whenChips();$("odate").hidden=when!==DAY;if(when===DAY)$("odate").focus();summary()},false,true).children);
  $("odate").hidden=when!==DAY;
}
$("otype").addEventListener("click",e=>{const b=e.target.closest(".ochip");if(b&&b.dataset.k!==pick)setPick(b.dataset.k)});
// "order" buttons in a section open the form with that section picked
addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-pick]");if(!a)return;setPick(a.dataset.pick);const f=$("orderbox");f.classList.remove("flash");setTimeout(()=>f.classList.add("flash"),450)});
function orderText(){
  const v=id=>$(id).value.trim(), name=v("oname"), topic=v("otopic"), miss=[];
  all("#oform .bad").forEach(x=>x.classList.remove("bad"));
  if(!pick){miss.push(t("نوع التصميم","the design type"));$("otype").classList.add("bad")}
  if(!topic){miss.push(pick&&TOPIC[pick]?tt(TOPIC[pick]):t("الموضوع","the topic"));$("otopic").classList.add("bad")}
  if(!name){miss.push(t("اسمك","your name"));$("oname").classList.add("bad")}
  miss.push(...studentMiss(true));
  if(miss.length){$("oerr").textContent=T("form.miss","ناقص: ","Please add: ")+miss.join(t("، ",", "));$("oerr").hidden=false;const first=$("oform").querySelector(".bad");if(first&&first.focus)first.focus({preventScroll:true});first&&first.scrollIntoView({block:"center",behavior:"smooth"});return ""}
  $("oerr").hidden=true;
  return message(name,topic);
}
function hint(msg,withLinks){
  const h=$("ohint");h.replaceChildren(msg);
  if(withLinks)[["facebook","Facebook"],["instagram","Instagram"]].forEach(([k,n])=>{if(CONTACT[k]){h.append(" ",link("",n,CONTACT[k]))}});
  h.hidden=false;
}
$("oform").addEventListener("submit",e=>{
  e.preventDefault(); const m=orderText(); if(!m) return;
  const u=wa(m); if(u){window.open(u,"_blank","noopener");hint(T("form.sent","اتفتح واتساب والطلب مكتوب فيه، دوس «إرسال» هناك.","WhatsApp opened with your order written in it: press send there."))}
  else copyOrder(m);
});
function copyOrder(m){
  const done=()=>hint(T("form.copied","اتنسخ الطلب. الصقه في رسالة لينا على ","Order copied. Paste it in a message to us on "),true);
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(done,()=>{prompt(t("انسخ الطلب:","Copy the order:"),m)});
  else prompt(t("انسخ الطلب:","Copy the order:"),m);
}
$("ocopy").addEventListener("click",()=>{const m=orderText();if(m)copyOrder(m)});
$("oform").addEventListener("input",e=>{if(e.target.classList.contains("bad")&&e.target.value.trim())e.target.classList.remove("bad");summary()});
/* ---------- language, links, prices ---------- */
function langLabel(){$("lang").textContent=phone.matches?t("EN","عربي"):t("English","العربية");$("lang").setAttribute("aria-label",t("English","العربية"))}
function paint(first){
  if(!first||lang==="en"){
    document.documentElement.lang=lang; document.documentElement.dir=t("rtl","ltr");
    all("[data-ar]").forEach(e=>e.textContent=e.dataset[lang]);
    $("lang").lang=t("en","ar");
  }
  langLabel();
  const links={whatsapp:wa(T("wa.hello","السلام عليكم، عايز أطلب تصميم","Hello, I would like to order a design")),facebook:CONTACT.facebook,instagram:CONTACT.instagram};
  all("[data-link]").forEach(a=>{const u=links[a.dataset.link];a.hidden=!u;if(u)a.href=u});
  $("tel").textContent="+"+num; $("insta").textContent=(CONTACT.instagram.match(/instagram\.com\/([^/?]+)/)||[])[1]||"";
  all("[data-count]").forEach(e=>e.textContent=count(worksOf(e.dataset.count).length));
  all(".tile[href^='#']").forEach(a=>{const k=a.hash.slice(1),p=a.querySelector("picture");if(ICON[k]&&p&&!p.querySelector(".tb"))p.append(badge(k))});
  all("#links a").forEach(a=>{const k=a.hash.slice(1);if(ICON[k]&&!a.querySelector("svg"))a.insertAdjacentHTML("afterbegin",svgOf(k))});
  all(".nums [data-num]").forEach(b=>{const d=b.parentNode;if(!d.querySelector(".ni"))d.prepend(badge("s:"+b.dataset.num,"ni"))});
  $("flinks").replaceChildren(...IDS.map(k=>link("",t(CATS[k][0],CATS[k][1]),"#"+k)));
  $("otype").replaceChildren(...TYPES.map(k=>{const b=el("button","ochip");b.type="button";b.dataset.k=k;b.setAttribute("role","radio");b.setAttribute("aria-checked",String(k===pick));
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';b.append(el("span","",tt(CHIP[k])));return b}));
  details(false); whenChips(); studentChips();
  all("[data-ph-ar]").forEach(e=>e.placeholder=e.dataset[lang==="ar"?"phAr":"phEn"]);
  // the names read out for the moving strip and the «back to top» button follow the language too
  all("[data-lar]").forEach(b=>b.setAttribute("aria-label",b.dataset[lang==="ar"?"lar":"len"])); if($("up")) $("up").setAttribute("aria-label",t("لأول الصفحة","Back to top"));
  words(); wfind(); { const sp=$("share")&&$("share").querySelector("span"); if(sp) sp.textContent=T("view.share","ابعت لينكه","Share link") }
  $("sheet-g").replaceChildren(...IDS.map((k,i)=>{const a=link("","","#"+k),m=new Image();m.alt="";m.width=600;m.height=420;m.decoding="async";m.dataset.src=`img/home/${k}.webp`+ver("home/"+k);
    a.style.setProperty("--i",i);a.classList.toggle("on",k===now);a.append(m,badge(k),el("b","",t(CATS[k][0],CATS[k][1])),el("small","",count(worksOf(k).length)));return a}));
  if(!sheet.hidden) sheet.querySelectorAll("img[data-src]").forEach(m=>{m.src=m.dataset.src;m.removeAttribute("data-src")});
  const made=WORKS.filter(w=>w.cat!=="team"), nums={designs:made.length,pages:made.filter(w=>!w.src).reduce((s,w)=>s+pagesOf(w).length,0),team:worksOf("team").length,cats:IDS.length};
  all("[data-num]").forEach(e=>{e.dataset.n=nums[e.dataset.num];e.textContent=e.dataset.go||calm.matches||!pop?e.dataset.n:"0"});
  for(const k of ["time","payment"]){const v=ORDER[k][lang]||ORDER[k].ar;$(k).textContent=v;$(k).parentNode.hidden=!v}
  go(true);
}
$("lang").onclick=()=>{
  // the part you were reading stays where it was: the other language can make the parts above it taller or shorter
  const pin=()=>{const y=innerHeight*.4,e=[...document.querySelectorAll("#home>*,#home .tiles,#home .tile,#home .wfind,#home .belt,#home .says,#home .how,.talk,.foot,#section>*,#section .card")].filter(x=>{const b=x.getBoundingClientRect();return b.height&&b.top<=y&&b.bottom>y}).sort((a,b)=>a.offsetHeight-b.offsetHeight)[0];return e?{e,top:e.getBoundingClientRect().top}:null};
  const swap=()=>{const p=pin();lang=t("en","ar");try{localStorage.setItem("sd-lang",lang)}catch(e){}paint();fitName();navMore();if(p&&scrollY>0)scrollBy(0,p.e.getBoundingClientRect().top-p.top)}, r=document.documentElement;
  if(!document.startViewTransition||calm.matches) return swap();
  // the page slides the way the new language reads
  r.classList.add("lang-swap"); r.style.setProperty("--vx",lang==="ar"?"-28px":"28px");
  document.startViewTransition(swap).finished.finally(()=>r.classList.remove("lang-swap"));
};
paint(true); if(location.hash.length>1&&!now) go();

/* ---------- the name in the header always fits next to the logo ---------- */
function fitName(){
  const h=document.querySelector(".hero h1"); if(!h) return;
  h.style.fontSize=""; const fs=parseFloat(getComputedStyle(h).fontSize), cw=h.clientWidth, sw=h.scrollWidth;
  if(cw&&sw>cw+1) h.style.fontSize=(fs*cw/sw*.98).toFixed(2)+"px";
}
// the top bar fades at its end when some sections are out of sight, so it reads as a row you can slide
function navMore(){const L=$("links");if(L)L.classList.toggle("more",L.scrollWidth>L.clientWidth+2&&L.scrollLeft===0)}
function peek(){
  const L=$("links"); if(!L||!phone.matches||L.scrollWidth<=L.clientWidth+2) return;
  try{if(sessionStorage.getItem("sd-peek"))return;sessionStorage.setItem("sd-peek","1")}catch(e){}
  const d=lang==="ar"?-1:1; let touched=false; L.addEventListener("pointerdown",()=>touched=true,{once:true});
  setTimeout(()=>{if(touched)return;L.scrollBy({left:d*90,behavior:"smooth"});setTimeout(()=>{if(!touched)L.scrollBy({left:-d*90,behavior:"smooth"})},900)},1600);
}
requestAnimationFrame(()=>{fitName();navMore()}); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{fitName();navMore();peek()}); else peek();
addEventListener("resize",()=>{clearTimeout(fitName.t);fitName.t=setTimeout(()=>{fitName();navMore()},150)});
$("links").addEventListener("scroll",()=>{const L=$("links");L.classList.toggle("more",L.scrollWidth-L.clientWidth-Math.abs(L.scrollLeft)>4)},{passive:true});

function burst(x,y){
  const b=el("i","burst"); b.style.transform=`translate(${x}px,${y}px)`;
  for(let i=0;i<10;i++){const s=el("b"),a=i/10*6.283+Math.random()*.6,d=30+Math.random()*38;s.style.cssText=`--dx:${(Math.cos(a)*d).toFixed(1)}px;--dy:${(Math.sin(a)*d).toFixed(1)}px;--w:${Math.round(Math.random()*80)}ms`;b.append(s)}
  document.body.append(b); setTimeout(()=>b.remove(),1100);
}
addEventListener("pointerdown",e=>{
  if(e.target.closest&&e.target.closest(".btn.gold,.navcta,.tile.cta,.ask,.otypes .ochip,.oq,.float,.cta-go")) burst(e.clientX,e.clientY);
  const c=e.target.closest&&e.target.closest(".btn,.tile,.card,.ask,.next,.ochip,.track button,.float,.way,.sb,.oq"); if(!c) return;
  const b=c.getBoundingClientRect(), s=el("i","ripple"), d=Math.max(b.width,b.height)*2.2;
  s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-b.left-d/2}px;top:${e.clientY-b.top-d/2}px`;
  (c.querySelector(":scope>.fx")||c).append(s); setTimeout(()=>s.remove(),700);
},{passive:true});
/* ---------- life: count-up, scroll bar, reveals, the moving strip ---------- */
if(matchMedia("(hover:hover) and (pointer:fine)").matches){
  let f=0,cur=null,ev=null;
  const lean=()=>{f=0;const c=ev.target.closest&&ev.target.closest(".tile,.card");
    if(cur&&cur!==c){cur.style.removeProperty("--rx");cur.style.removeProperty("--ry")} cur=c; if(!c) return;
    const b=c.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width,y=(ev.clientY-b.top)/b.height;
    c.style.setProperty("--ry",((x-.5)*7).toFixed(2)+"deg"); c.style.setProperty("--rx",((.5-y)*7).toFixed(2)+"deg");
    const p=c.querySelector("picture,.pic"); if(p){const r=p.getBoundingClientRect();p.style.setProperty("--mx",(ev.clientX-r.left).toFixed(0)+"px");p.style.setProperty("--my",(ev.clientY-r.top).toFixed(0)+"px")}};
  addEventListener("pointermove",e=>{ev=e;if(!f)f=requestAnimationFrame(lean)},{passive:true});
}
{
  // only the bar and the ring change while scrolling, so the rest of the page is not restyled on every frame
  let f=0, upOn=null, navOn=null, H=0; const root=document.documentElement, nav=document.querySelector(".nav"), bar=nav.querySelector(".bar-p"), up=$("up"), ring2=up.querySelector(".prg");
  const size=()=>{H=root.scrollHeight-innerHeight};
  const lays=[...document.querySelectorAll(".hero .lay")], heroEl=document.querySelector(".hero"); let hh=0, px=0, py=0, lastScroll=0, ringAt=-1;
  // where the browser can tie them to the scroll itself (the header's layers and the bar), it moves them on the graphics side while the finger scrolls;
  // the script then only adds the tilt of the phone or the pointer, and writes nothing on each scrolled frame
  const cssScroll=document.documentElement.dataset.motion!=="none"&&!!(window.CSS&&CSS.supports&&CSS.supports("animation-timeline","scroll()"));
  const depth=()=>{if(!hh)hh=heroEl.offsetHeight;const s=scrollY;if(s>hh+40||$("home").hidden)return;
    if(cssScroll&&!px&&!py&&!depth.tilted)return; depth.tilted=!!(px||py);
    lays.forEach((l,i)=>{const k=cssScroll?0:[.34,.22,.12][i],m=[8,16,28][i];l.style.transform=`translate3d(${(px*m).toFixed(1)}px,${(s*k+py*m).toFixed(1)}px,0)`})};
  if(!matchMedia("(hover:hover) and (pointer:fine)").matches&&"DeviceOrientationEvent" in window&&typeof DeviceOrientationEvent.requestPermission!=="function"){let pf=0,b0=null;
    // the tilt waits while the finger scrolls (each tilt is a write the scroll would have to wait for), and small trembles of the hand are let go
    addEventListener("deviceorientation",e=>{if(e.gamma==null||scrollY>hh+40||performance.now()-lastScroll<260)return;if(b0===null)b0=e.beta;const nx=Math.max(-.5,Math.min(.5,e.gamma/50)),ny=Math.max(-.5,Math.min(.5,(e.beta-b0)/50));if(Math.abs(nx-px)<.015&&Math.abs(ny-py)<.015)return;px=px+(nx-px)*.5;py=py+(ny-py)*.5;if(!pf)pf=requestAnimationFrame(()=>{pf=0;depth()})},{passive:true})}
  if(matchMedia("(hover:hover) and (pointer:fine)").matches){let pf=0;heroEl.addEventListener("pointermove",e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;if(!pf)pf=requestAnimationFrame(()=>{pf=0;depth()})},{passive:true})}
  const tick=()=>{f=0;if(!H)size();if(!cssScroll)depth();const p=H>0?Math.min(1,scrollY/H):0;if(!cssScroll)bar.style.transform="scaleX("+p.toFixed(4)+")";
    const n=scrollY>8,u=scrollY>innerHeight*.8; if(n!==navOn){navOn=n;nav.classList.toggle("up",n)} if(u!==upOn){upOn=u;up.classList.toggle("show",u)}
    // the ring of the «back to top» button is drawn again only when it has moved by a visible step
    const r=Math.round(125.7*(1-p)); if(upOn&&r!==ringAt){ringAt=r;ring2.style.strokeDashoffset=r}};
  addEventListener("resize",()=>{H=0;hh=0},{passive:true}); if("ResizeObserver" in window) new ResizeObserver(()=>{H=0;hh=0}).observe(document.body);
  addEventListener("scroll",()=>{lastScroll=performance.now();if(!f)f=requestAnimationFrame(tick)},{passive:true}); tick();
  up.onclick=()=>scrollTo({top:0,behavior:calm.matches?"auto":"smooth"});
  if("IntersectionObserver" in window){const fl=document.querySelector(".float"),seen=new Set();
    const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));fl.classList.toggle("away",seen.size>0);up.classList.toggle("away",seen.has($("orderbox")))},{threshold:.15});
    document.querySelectorAll(".hero .acts,.talk,.foot,#orderbox,.says").forEach(x=>io.observe(x))}
  up.setAttribute("aria-label",t("لأول الصفحة","Back to top"));
}
const watch=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const x=e.target;watch.unobserve(x);
  if(x.classList.contains("reveal")) x.classList.add("in");
  else if(x.dataset.num){ x.dataset.go=1; if(calm.matches){x.textContent=x.dataset.n;return} const n=+x.dataset.n,t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/1500);x.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0) }
  else if(x.dataset.count&&!calm.matches){const n=worksOf(x.dataset.count).length,t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/900),v=Math.max(1,Math.round(n*(1-Math.pow(1-k,3))));x.textContent=count(v);if(k<1)requestAnimationFrame(step)})(t0)}
}),{rootMargin:"0px 0px -12% 0px"});  // a tall box (the order form) shows as soon as its top comes in
all(".reveal,[data-count],[data-num]").forEach(e=>watch.observe(e));
rise(all(".tile")); window.SD_OK=1;
// a varied mix, new on every visit: one design per project (the poster, flyer, box and cards of one project count as one), the sections in turn in a random order;
// the design put first in each section is always in it (once per project), the rest is drawn at random
const pkey=w=>{const t=String(w.en||w.ar||w.id).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g," ").trim().split(" ");return (/^(dental|the|what|green|natural|human|lab|main|dark|profile|clinical|organic|used|animal|medication|nursing)$/.test(t[0])&&t[1]?t[0]+" "+t[1]:t[0])||w.id};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const MIX=(()=>{const ks=IDS.filter(k=>k!=="video"&&k!=="logos"), seen=new Set(), out=[];
  const add=w=>{const k=pkey(w);if(!w||w.video||seen.has(k))return;seen.add(k);out.push(w)};
  shuffle(ks.map(k=>worksOf(k)[0]).filter(Boolean)).forEach(add);
  const firsts=out.slice(), L=shuffle(ks.slice()).map(k=>shuffle(worksOf(k).slice(1)));
  for(let r=0,any=true;any;r++){any=false;for(const l of L)if(l[r]){any=true;add(l[r])}}
  out.firsts=firsts;return out})();
const decoded=m=>(m.decode?m.decode():Promise.reject()).catch(()=>new Promise(r=>{if(m.complete)r();else{m.addEventListener("load",r,{once:true});m.addEventListener("error",r,{once:true})}}));
// the cards round the logo use a small copy of the cover (they are small, so a big picture only costs the phone memory while they turn); the cover stands in if the copy is missing
all(".o-card img").forEach(m=>{const fb=()=>{if(m.dataset.fb||!/\/orb\.webp/.test(m.src))return;m.dataset.fb=1;m.src=m.src.replace("/orb.webp","/cover.webp")};if(m.complete&&!m.naturalWidth)fb();else m.addEventListener("error",fb,{once:true})});
{ const scene=document.querySelector(".o-scene"), ring1=scene&&scene.querySelector(".o-ring"), RN=10, auto=!(typeof LOOK!=="undefined"&&LOOK&&LOOK.ringAuto===false);
  // a card round the logo opens its design; the arrows in the viewer go round both rings
  if(scene) scene.addEventListener("click",e=>{const c=e.target.closest(".o-card[data-id]"),w=c&&WORKS.find(x=>x.id===c.dataset.id);if(!w)return;const m=c.querySelector("img");
    show(w,m.currentSrc||m.src,[...scene.querySelectorAll(".o-card[data-id]")].map(x=>WORKS.find(y=>y.id===x.dataset.id)).filter(Boolean));zoomFrom(m)});
  const card=(w,a)=>{const p=el("span","o-pos"),c=el("span","o-card"),m=new Image(),src=[file(w,"orb.webp")].concat(coversOf(w));p.style.setProperty("--a",a.toFixed(2)+"deg");
    c.dataset.id=w.id;m.alt="";m.decoding="async";m.fetchPriority="low";m.onerror=()=>{src.shift();if(src[0])m.src=src[0];else m.onerror=null};m.src=src[0];c.append(m);p.append(c);
    // each picture is decoded and its shape known before it is put in, so nothing changes size while it turns
    return {p,done:decoded(m).then(()=>{if(m.naturalWidth)p.style.setProperty("--ar",(m.naturalWidth/m.naturalHeight).toFixed(3))})}};
  // the first ring: a new draw from the mix on every visit (the page carries no cards of its own when the choice is automatic)
  let first=[...(ring1?ring1.querySelectorAll(".o-card[data-id]"):[])].map(c=>c.dataset.id);
  const want=auto?shuffle(MIX.slice(0,RN)):[];let ring1Ready=Promise.resolve();
  if(ring1&&want.length>=4&&want.map(w=>w.id).join()!==first.join()){
    const items=want.map((w,i)=>card(w,i*360/want.length)); first=want.map(w=>w.id);
    // a whole new ring takes its place, its cards set at the same point of the turn as the ring, so they always face the screen
    ring1Ready=Promise.all(items.map(x=>x.done)).then(()=>new Promise(go=>requestAnimationFrame(()=>{const nr=el("div","o-ring");nr.setAttribute("aria-hidden","true");
      const a=ring1.getAnimations?ring1.getAnimations().find(x=>/^orA/.test(x.animationName)):null, d=a&&a.currentTime?(-a.currentTime).toFixed(0)+"ms":"";
      if(d){nr.style.animationDelay=d;items.forEach(x=>x.p.firstChild.style.animationDelay=d)}
      nr.append(...items.map(x=>x.p));ring1.replaceWith(nr);go()})));
  }
  // the second ring, turning the other way: the next designs of the mix, as many as the first ring holds
  if(scene&&document.documentElement.dataset.motion!=="none"){
    const taken=new Set(first), pick=shuffle(MIX.filter(w=>!taken.has(w.id)).slice(0,auto?RN:Math.min(RN,Math.max(4,first.length))));
    if(pick.length>=4){
      const ring=el("div","o-ring o-ring2"); ring.setAttribute("aria-hidden","true");
      const items=pick.map((w,i)=>card(w,i*360/pick.length+360/pick.length/2));
      // put in the same frame as the first ring, so the page settles the header once at load and not twice
      Promise.all(items.map(x=>x.done).concat(ring1Ready)).then(()=>{ring.append(...items.map(x=>x.p));scene.insertBefore(ring,scene.querySelector(".ring"))});
    }
  }
}
function belt(){
  // an even number, so both rows hold as many
  // the strip: the first designs of each section (once per project), then designs the rings round the logo are not showing, all mixed
  const inRings=new Set(MIX.slice(0,20)), rest=MIX.filter(w=>!inRings.has(w)), list=MIX.firsts.concat(rest.length>=8?rest:MIX.filter(w=>!MIX.firsts.includes(w)));
  const max=Math.min(phone.matches?20:30,list.length), pick=shuffle(list.slice(0,max-max%2));
  // every cover is fetched and decoded first, off the page, while nobody is scrolling; the strip is put in only once, with each picture's size already known,
  // so nothing in it loads, decodes or changes width while it slides by (that was the stutter when scrolling down to it on phones)
  const ready=[];
  const make=list=>list.map(w=>{const b=el("button"),m=new Image(),src=[file(w,"mid.webp")].concat(coversOf(w));b.type="button";b.setAttribute("aria-label",w[lang]);b.dataset.lar=w.ar||w.en||"";b.dataset.len=w.en||w.ar||"";m.alt="";m.decoding="async";m.fetchPriority="low";
      m.onerror=()=>{src.shift();if(src[0])m.src=src[0];else m.onerror=null};m.src=src[0];b.append(m);b.onclick=()=>{show(w,m.currentSrc,list);zoomFrom(m)};
      ready.push((m.decode?m.decode():Promise.reject()).catch(()=>new Promise(r=>{if(m.complete)r();else{m.addEventListener("load",r,{once:true});m.addEventListener("error",r,{once:true})}})).then(()=>{if(m.naturalWidth){m.width=m.naturalWidth;m.height=m.naturalHeight}}));return b});
  const a=pick.filter((_,i)=>i%2===0), b=pick.filter((_,i)=>i%2===1), A=make(a), B=make(b);
  // the run is doubled so the loop never shows a seam
  const fill=(id,items)=>$(id).replaceChildren(...items,...items.map(x=>{const c=x.cloneNode(true);c.tabIndex=-1;c.setAttribute("aria-hidden","true");c.onclick=x.onclick;return c}));
  // on a touch phone each row is drawn once into one picture (its covers, rounded, with their edge), and only that picture slides:
  // the phone moves a finished picture and never draws the covers again while they pass (the cards one by one were what made it stutter)
  const touch=matchMedia("(hover:none)").matches||/[?&]strip=pic/.test(location.search);
  const drawn=(id,items,list)=>{
    const H=phone.matches?150:220, G=phone.matches?12:16, R=phone.matches?12:14, ms=items.map(b=>b.firstChild);
    if(!ms.every(m=>m.complete&&m.naturalWidth)) return false;
    const ws=ms.map(m=>Math.round(H*m.naturalWidth/m.naturalHeight)), W=ws.reduce((a,b)=>a+b+G,0);
    const d=Math.min(devicePixelRatio||1,2,4000/W); if(!(d>0)) return false;
    const c=document.createElement("canvas"); c.width=Math.round(W*d); c.height=Math.round(H*d); c.style.cssText=`width:${W}px;height:${H}px;display:block;flex:none`;
    const x=c.getContext("2d"); if(!x) return false; x.scale(d,d); x.imageSmoothingQuality="high";
    const edge=(x0,w)=>{const g=x.createLinearGradient(x0,0,x0+w*.5,H);g.addColorStop(0,"#e6b95e5c");g.addColorStop(.36,"#3fbcb038");g.addColorStop(.62,"#ffffff0d");g.addColorStop(1,"#7b6cf047");return g};
    const box=(x0,w)=>{x.beginPath();x.roundRect?x.roundRect(x0+.5,.5,w-1,H-1,R):x.rect(x0+.5,.5,w-1,H-1)};
    let at=0; const spans=[];
    ms.forEach((m,i)=>{const w=ws[i];x.save();box(at,w);x.clip();x.fillStyle="#123a40";x.fillRect(at,0,w,H);x.drawImage(m,at,0,w,H);x.restore();
      box(at,w);x.lineWidth=1;x.strokeStyle=edge(at,w);x.stroke();spans.push([at,at+w,list[i],m]);at+=w+G});
    const c2=c.cloneNode(); c2.getContext("2d").drawImage(c,0,0);
    for(const k of [c,c2]){k.setAttribute("role","img");k.setAttribute("aria-label",T("reel.title","من شغلنا","From our work"));
      k.onclick=e=>{const r=k.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,hit=spans.find(([a,b])=>px>=a&&px<=b);if(hit)show(hit[2],hit[3].currentSrc,list)}}
    const t=$(id); t.style.gap="0"; t.replaceChildren(c,c2); return true;
  };
  let put=false; const mount=()=>{if(put)return;put=true;requestAnimationFrame(()=>{
    if(!(touch&&drawn("track",A,a)&&drawn("track2",B,b))){$("track").style.gap="";$("track2").style.gap="";fill("track",A);fill("track2",B)}})};
  Promise.all(ready).then(mount); setTimeout(mount,8000);
  return mount;
}
// touch: the small press back shows only once the finger has stayed still a moment (a tap), so starting a scroll on a tile or a cover never shrinks and regrows it
if(matchMedia("(hover:none)").matches){
  let pr=null,tm=0,x0=0,y0=0; const SEL=".tile,.card,.ask,.next,.way,.track button,.btn,.navcta,.cta-go";
  const off=()=>{clearTimeout(tm);if(pr){const p=pr;pr=null;setTimeout(()=>p.classList.remove("pressed"),90)}};
  addEventListener("pointerdown",e=>{if(e.pointerType!=="touch")return;off();const t=e.target.closest&&e.target.closest(SEL);if(!t)return;x0=e.clientX;y0=e.clientY;tm=setTimeout(()=>{pr=t;t.classList.add("pressed")},70)},{passive:true});
  addEventListener("pointermove",e=>{if(e.pointerType==="touch"&&(Math.abs(e.clientX-x0)>8||Math.abs(e.clientY-y0)>8))off()},{passive:true});
  ["pointerup","pointercancel"].forEach(k=>addEventListener(k,off,{passive:true})); addEventListener("scroll",off,{passive:true,capture:true});
}
// a home tile's sweep and turning edge run only while the tile is near the screen
if(farSeen) all(".tile").forEach(t=>farSeen.observe(t));
// every part with loops (the header, the moving strip, the order box, the contact band) rests while it is off screen
// they wake well before they come into view (more than half a screen ahead) and in a quiet moment between frames, so the work of starting
// their loops again never lands on a frame while the page moves under the finger
const restIdle=window.requestIdleCallback?(f=>requestIdleCallback(f,{timeout:300})):(f=>setTimeout(f,60)), restWant=new Map();
const restSet=(x,off)=>{const had=restWant.has(x);restWant.set(x,off);if(had)return;restIdle(()=>{const v=restWant.get(x);restWant.delete(x);if(x.classList.contains("off")!==v)x.classList.toggle("off",v)})};
if("IntersectionObserver" in window){const rest=new IntersectionObserver(es=>es.forEach(e=>restSet(e.target,!e.isIntersecting)),{rootMargin:"70% 0px"});document.querySelectorAll(".hero,.work,.stats,.reel,.how,.talk,.foot").forEach(x=>rest.observe(x))}

/* ---------- what people say: a strip of chats that flows by itself like «من شغلنا», the one passing the middle lit up ---------- */
{
  const list=typeof REVIEWS!=="undefined"?REVIEWS:[], box=document.querySelector(".says"), tr=$("says"), dots=$("says-dots");
  if(!list.length) box.hidden=true;
  else{
    const mk=(n,i)=>{const f=el("figure","say"),m=new Image();m.src=`img/reviews/${n}.webp`;m.alt=t("رأي من محادثة واتساب","A review from a WhatsApp chat");m.decoding="async";f.dataset.i=i;f.append(el("span","halo"),el("i","","“"),m);return f};
    const cards=list.map(mk), run=el("div","says-run");
    run.append(...cards); tr.replaceChildren(run);
    dots.replaceChildren(...list.map(()=>el("b")));
    box.classList.toggle("one",list.length<2);
    let at=-1;
    const paint=i=>{if(i===at)return;at=i;[...dots.children].forEach((x,j)=>x.classList.toggle("on",j===at))};
    if(list.length<3){tr.classList.add("fit");cards.forEach((x,i)=>x.classList.toggle("on",i===0));paint(0)}
    else{
      // every chat is fetched and decoded first; then the run is doubled (so the loop has no seam) and starts to flow, sliding only on the graphics side
      const ready=cards.map(f=>{const m=f.querySelector("img");return (m.decode?m.decode():Promise.reject()).catch(()=>new Promise(r=>{if(m.complete)r();else{m.addEventListener("load",r,{once:true});m.addEventListener("error",r,{once:true})}})).then(()=>{if(m.naturalWidth){m.width=m.naturalWidth;m.height=m.naturalHeight}})});
      let started=false;
      const start=()=>{if(started)return;started=true;
        const clones=cards.map(c=>{const x=c.cloneNode(true);x.setAttribute("aria-hidden","true");return x});
        run.append(...clones);
        requestAnimationFrame(()=>{const half=run.scrollWidth/2;run.style.setProperty("--dur",Math.max(40,half/38).toFixed(1)+"s");tr.classList.add("flow")});
        // the chat crossing the middle of the screen is found by the browser itself (a thin strip), never measured on each frame
        if("IntersectionObserver" in window){let lit=null;const mid=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;if(lit)lit.classList.remove("on");lit=e.target;lit.classList.add("on");paint(+lit.dataset.i)}),{rootMargin:"0px -49% 0px -49%"});[...run.children].forEach(x=>mid.observe(x))}
      };
      Promise.all(ready).then(start); setTimeout(start,6000);
      // a finger on the strip holds it still; it flows on a moment after the finger lifts (on a computer it holds while the pointer is over it)
      let rest=0; const hold=()=>{clearTimeout(rest);tr.classList.add("hold")}, go=()=>{clearTimeout(rest);rest=setTimeout(()=>tr.classList.remove("hold"),1800)};
      tr.addEventListener("pointerdown",hold,{passive:true}); ["pointerup","pointercancel"].forEach(k=>tr.addEventListener(k,go,{passive:true}));
      // the arrows glide the strip one chat on or back, then it flows as before
      const glide=dir=>{const an=run.getAnimations&&run.getAnimations()[0];if(!an)return;const w=(cards[0].offsetWidth+18)/(run.scrollWidth/2),dur=parseFloat(run.style.getPropertyValue("--dur"))*1000,rate=6*dir;
        tr.classList.remove("hold");if(rate<0&&an.currentTime<w*dur+50)an.currentTime+=dur;an.play();an.updatePlaybackRate?an.updatePlaybackRate(rate):an.playbackRate=rate;clearTimeout(glide.t);glide.t=setTimeout(()=>{an.updatePlaybackRate?an.updatePlaybackRate(1):an.playbackRate=1;an.play()},w*dur/6)};
      $("says-prev").onclick=()=>glide(lang==="ar"?1:-1); $("says-next").onclick=()=>glide(lang==="ar"?-1:1);
    }
    if("IntersectionObserver" in window) new IntersectionObserver(([e])=>restSet(box,!e.isIntersecting),{rootMargin:"70% 0px"}).observe(box);
  }
}

/* ---------- after the page is up: fetch the first covers of each section, so it opens at once ---------- */
addEventListener("load",()=>{
  const net=navigator.connection||{}, idle=window.requestIdleCallback||(f=>setTimeout(f,300));
  // the strip of covers is got ready in a quiet moment after the page is up (on a slow or data-saving line, only once it comes near); if someone reaches it first, it is put in at once
  const reel=document.querySelector(".reel"), slow=net.saveData||/2g/.test(net.effectiveType||""); let mount=null; const go=()=>{if(!mount)mount=belt();return mount};
  if("IntersectionObserver" in window){const near=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;near.disconnect();go()()},{rootMargin:"600px 0px"});near.observe(reel)} else go()();
  if(!slow) setTimeout(()=>idle(go,{timeout:2500}),600);
  if("serviceWorker" in navigator&&location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(()=>{});
  if(net.saveData||/2g/.test(net.effectiveType||"")) return;
  if(net.effectiveType&&net.effectiveType!=="4g") return;
  const list=IDS.flatMap(k=>worksOf(k).slice(0,phone.matches?1:3).map(w=>coversOf(w)[0]));
  const next=()=>{const s=list.shift();if(!s)return;const m=new Image();m.fetchPriority="low";m.onload=m.onerror=()=>idle(next);m.src=s};
  setTimeout(()=>idle(()=>{next();next()}),2500);
});

/* ---------- v6: more light and more play (all of it moves only position and fade, so the phone's graphics side does the work) ---------- */
{
  const motion=document.documentElement.dataset.motion;
  // a rail of light down each side of the screen
  const rails=el("div","rails"); rails.setAttribute("aria-hidden","true"); rails.append(el("i"),el("i")); document.body.append(rails);
  // each home part: a band of light that crosses it now and then, and a few twinkling stars behind its content
  document.querySelectorAll(".reel,.says,.how,.talk").forEach((sec,k)=>{
    const sw=el("i","lsweep"); sw.setAttribute("aria-hidden","true"); sw.style.setProperty("--k",k);
    const tw=el("i","twk"); tw.setAttribute("aria-hidden","true");
    for(let i=0;i<(phone.matches?6:9);i++){const b=el("b");b.style.cssText=`left:${(4+Math.random()*92).toFixed(1)}%;top:${(6+Math.random()*86).toFixed(1)}%;--t:${(3.8+Math.random()*3).toFixed(2)}s;--w:${(-Math.random()*6).toFixed(2)}s;scale:${(.6+Math.random()*.9).toFixed(2)}`;tw.append(b)}
    sec.prepend(sw,tw);
  });
  // a section title that comes into view the first time sends out a few stars from its star
  if("IntersectionObserver" in window&&motion!=="none"){
    const seenH=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;seenH.unobserve(e.target);
      setTimeout(()=>{const r=e.target.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const rtl=document.documentElement.dir!=="ltr";burst(rtl?r.right-14:r.left+14,r.top+r.height/2)},650)}),{rootMargin:"0px 0px -25% 0px"});
    document.querySelectorAll(".reel h2,.says h2,.how h2,.talk h2").forEach(h=>seenH.observe(h));
  }
  // on a computer: a soft light follows the pointer
  if(matchMedia("(hover:hover) and (pointer:fine)").matches&&motion!=="none"){
    const sp=el("i","spot"); sp.setAttribute("aria-hidden","true"); document.body.append(sp); let f=0,x=0,y=0;
    addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;if(!f)f=requestAnimationFrame(()=>{f=0;sp.style.transform=`translate3d(${x}px,${y}px,0)`;sp.classList.add("on")})},{passive:true});
    document.addEventListener("pointerleave",()=>sp.classList.remove("on"));
  }
}

/* ---------- v8: more to play with (each moves only position, size and fade, and runs only when touched) ---------- */
{
  const motion=document.documentElement.dataset.motion, html=document.documentElement;
  // tapping the logo: it pops, sends out stars and a ring of light, and the cards round it whirl for a moment
  const ringEl=document.querySelector(".stage .ring");
  // the rings turn faster for a moment: each ring and its own cards are moved together, by the same time, on every frame,
  // so the cards never drift from their ring and always face the screen (v1, v2: extra speed of the inner and outer ring, easing off over ms)
  const rings=()=>[...all(".o-scene .o-ring")].map(r=>{const a=r.getAnimations?r.getAnimations().find(x=>/^orA/.test(x.animationName)):null;
    return a&&{a,two:r.classList.contains("o-ring2"),cards:[...r.querySelectorAll(".o-card")].map(c=>c.getAnimations().find(x=>/^orB/.test(x.animationName))).filter(Boolean)}}).filter(Boolean);
  let spinF=0;
  // the speed is changed about 20 times a second, not set again on all 21 animations every frame: the browser keeps
  // running them itself between changes, so the main thread stays free while the finger is still on the screen
  const spin=(v1,v2,ms)=>{if(!document.getAnimations)return;clearTimeout(spinF);const R=rings(),t0=performance.now();
    R.forEach(r=>{r.all=[r.a].concat(r.cards);const d=r.a.effect.getComputedTiming().duration;let c=r.a.currentTime||0;if(c<d*5)c+=d*20;r.all.forEach(b=>b.currentTime=c)});
    const step=()=>{const k=Math.max(0,1-(performance.now()-t0)/ms);
      R.forEach(r=>{const rate=1+(r.two?v2:v1)*k*k;r.all.forEach(b=>b.playbackRate=rate)});
      if(k>0)spinF=setTimeout(step,50)};
    step()};
  // a sideways swipe on the designs round the logo flings them the way the finger went
  const stage=document.querySelector(".stage");
  if(stage&&motion!=="none"){let x0=0,y0=0,t0=0,on=false,flung=false;
    stage.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;t0=performance.now();on=true;flung=false},{passive:true});
    stage.addEventListener("pointercancel",()=>on=false,{passive:true});
    stage.addEventListener("pointerup",e=>{if(!on)return;on=false;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)<36||Math.abs(dx)<Math.abs(dy)*1.3)return;
      const vx=dx/Math.max(80,performance.now()-t0),v=Math.max(-22,Math.min(22,vx*14));flung=true;spin(-v,v,1500)},{passive:true});
    // a swipe does not open the design it started on
    stage.addEventListener("click",e=>{if(flung){flung=false;e.stopPropagation();e.preventDefault()}},true)}
  if(ringEl&&motion!=="none"){
    ringEl.classList.add("tap");
    ringEl.addEventListener("click",()=>{
      const r=ringEl.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      burst(cx,cy); setTimeout(()=>burst(cx,cy),140);
      ringEl.classList.add("boom"); setTimeout(()=>ringEl.classList.remove("boom"),170);
      const sh=el("i","shock"); sh.setAttribute("aria-hidden","true"); ringEl.append(sh); setTimeout(()=>sh.remove(),950);
      spin(8,8,1100);
    });
  }
  // a tap on a design (a tile, a card, a cover in the strip) sends out a few stars where the finger was
  if(motion!=="none") addEventListener("click",e=>{const c=e.target.closest&&e.target.closest(".tile,.card,.track button,.o-card");if(c&&e.clientX) burst(e.clientX,e.clientY)});
  // a chat in «آراء الناس» opens large when tapped, and the strip waits while it is open
  const tr=$("says");
  if(tr){
    let lb=null, from=null;
    const close=()=>{if(!lb)return;const l=lb;lb=null;l.classList.remove("on");html.classList.remove("sopen");html.style.overflow="";tr.classList.remove("hold");setTimeout(()=>l.remove(),260)};
    tr.addEventListener("click",e=>{
      const f=e.target.closest(".say"), m=f&&f.querySelector("img"); if(!m||!m.naturalWidth||lb) return;
      from=m; lb=el("div","sbox"); lb.setAttribute("role","dialog"); lb.setAttribute("aria-label",m.alt);
      const big=el("img"); big.src=m.currentSrc||m.src; big.alt=m.alt; const x=el("button","sx","×"); x.type="button"; x.setAttribute("aria-label",t("إغلاق","Close"));
      lb.append(big,x); document.body.append(lb); tr.classList.add("hold"); html.classList.add("sopen"); html.style.overflow="hidden";
      history.pushState({sbox:1},"");
      requestAnimationFrame(()=>{lb.classList.add("on");
        if(motion==="none") return; const a=from.getBoundingClientRect(), b=big.getBoundingClientRect(); if(!b.width) return;
        big.animate([{transform:`translate(${a.left+a.width/2-(b.left+b.width/2)}px,${a.top+a.height/2-(b.top+b.height/2)}px) scale(${a.width/b.width})`},{transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.85,.25,1)"})});
      lb.addEventListener("click",()=>history.back());
    });
    addEventListener("popstate",close);
    addEventListener("keydown",e=>{if(e.key==="Escape"&&lb)history.back()});
  }
  // a sent or copied order: a shower of gold paper from the button
  const confetti=b=>{if(motion==="none"||!b)return;const r=b.getBoundingClientRect(),w=el("i","conf");w.setAttribute("aria-hidden","true");w.style.transform=`translate(${r.left+r.width/2}px,${r.top+r.height/2}px)`;
    const C=["#f7dfa0","#e6b95e","#8ff0e4","#ffffff","#c48c2c","#a9b4ff"];
    for(let i=0;i<26;i++){const p=el("b"),a=-Math.PI/2+(Math.random()-.5)*2.2,d=90+Math.random()*150;p.style.cssText=`--dx:${(Math.cos(a)*d).toFixed(0)}px;--dy:${(Math.sin(a)*d).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;--w:${Math.round(Math.random()*120)}ms;background:${C[i%C.length]}`;w.append(p)}
    document.body.append(w); setTimeout(()=>w.remove(),1600)};
  const of=$("oform");
  if(of){of.addEventListener("submit",()=>{if($("oerr").hidden&&!$("ohint").hidden) confetti(of.querySelector('[type="submit"]'))});
    $("ocopy").addEventListener("click",()=>setTimeout(()=>{if($("oerr").hidden&&!$("ohint").hidden) confetti($("ocopy"))},60))}
}
// the bright arc round the logo: the same conic gradient and ring edge as the css (.ring::after), worked out pixel by pixel once
// into a picture at the screen's sharpness, which then turns in place of the masked gradient; it keeps the css arc's place in its turn
{ const rg=document.querySelector(".stage .ring");
  if(rg&&window.HTMLCanvasElement){
    const ST=[[0,0,0,0,0],[.58,0,0,0,0],[.72,196,140,44,1],[.84,247,223,160,1],[.89,255,255,255,1],[.93,143,240,228,1],[.99,143,240,228,0],[1,143,240,228,0]];
    let cv=null,made=0;
    const draw=()=>{const css=rg.offsetWidth*1.12;if(!css)return;const dpr=Math.min(devicePixelRatio||1,3),D=Math.round(css*dpr);if(D===made)return;made=D;
      if(!cv){cv=document.createElement("canvas");cv.className="spark";cv.setAttribute("aria-hidden","true")}
      cv.width=cv.height=D;const x=cv.getContext("2d");if(!x)return;const im=x.createImageData(D,D),d=im.data,R=D/2,px=1/dpr,
        s1=R-3.5*dpr,s2=R-3*dpr,s3=Math.max(R*.98,s2);
      for(let j=0;j<D;j++)for(let i=0;i<D;i++){const dx=i+.5-R,dy=j+.5-R,r=Math.hypot(dx,dy);
        let m=r<=s1?0:r<s2?(r-s1)/(s2-s1):r<=s3?1:r<R?(R-r)/(R-s3):0;if(m<=0)continue;
        let a=Math.atan2(dx,-dy)/(2*Math.PI);if(a<0)a+=1;let k=1;while(k<ST.length-1&&a>ST[k][0])k++;const A=ST[k-1],B=ST[k],t=B[0]>A[0]?(a-A[0])/(B[0]-A[0]):0;
        // premultiplied, as css blends a colour with a see-through stop
        const al=A[4]+(B[4]-A[4])*t;if(al<=0)continue;const c=n=>((A[n]*A[4])+((B[n]*B[4])-(A[n]*A[4]))*t)/al,o=(j*D+i)*4;
        d[o]=c(1);d[o+1]=c(2);d[o+2]=c(3);d[o+3]=Math.round(255*al*m)}
      x.putImageData(im,0,0);
      if(!cv.parentNode){const an=(document.getAnimations?document.getAnimations():[]).find(n=>n.effect&&n.effect.target===rg&&n.effect.pseudoElement==="::after");
        if(an&&an.currentTime!=null)cv.style.animationDelay=-(an.currentTime%4500)+"ms";rg.append(cv);rg.classList.add("baked")}};
    (window.requestIdleCallback||((f)=>setTimeout(f,1500)))(draw,{timeout:2500});let rt=0;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(draw,200)});
  }
}
}
