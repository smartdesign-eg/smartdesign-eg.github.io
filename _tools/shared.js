/* made by the control panel build from admin sources (core.js): the same code the panel uses to read and write the site files. Do not edit here. */
"use strict";
const MARK="// آخر نشر من لوحة التحكم: ";
const SECDEF=[
  {id:"team",ar:"شغل تيم كامل",en:"Full team packages",orderAr:"اطلب الباكدج",orderEn:"Order a full package",chipAr:"شغل تيم كامل",chipEn:"Team package",descAr:"بوستر وفلاير وبروشور وكروت لنفس الموضوع",descEn:"Poster, flyer, brochure and cards for one topic",tile:"big",icon:"team",unit:"designs",cols:[3,1]},
  {id:"posters",ar:"بوسترات",en:"Posters",orderAr:"اطلب بوستر",orderEn:"Order a poster",chipAr:"بوستر",chipEn:"Poster",tile:"tall",icon:"posters",unit:"designs",cols:[4,2]},
  {id:"research",ar:"أبحاث وتقارير",en:"Papers and reports",orderAr:"اطلب بحث",orderEn:"Order a paper",chipAr:"بحث أو تقرير",chipEn:"Paper",tile:"tall",icon:"research",unit:"pages",cols:[4,2]},
  {id:"slides",ar:"بريزنتيشن",en:"Presentations",orderAr:"اطلب بريزنتيشن",orderEn:"Order a presentation",chipAr:"بريزنتيشن",chipEn:"Slides",tile:"long",icon:"slides",unit:"slides",cols:[3,1]},
  {id:"flyers",ar:"فلاير A4",en:"A4 flyers",orderAr:"اطلب فلاير",orderEn:"Order a flyer",chipAr:"فلاير",chipEn:"Flyer",tile:"normal",icon:"flyers",unit:"designs",cols:[5,2]},
  {id:"brochures",ar:"بروشورات",en:"Brochures",orderAr:"اطلب بروشور",orderEn:"Order a brochure",chipAr:"بروشور",chipEn:"Brochure",tile:"normal",icon:"brochures",unit:"sides",cols:[4,1]},
  {id:"cards",ar:"كروت",en:"Cards",orderAr:"اطلب كروت",orderEn:"Order cards",chipAr:"كروت",chipEn:"Cards",tile:"normal",icon:"cards",unit:"designs",cols:[4,2]},
  {id:"labels",ar:"ليبل وستيكرات",en:"Labels and stickers",orderAr:"اطلب ليبل",orderEn:"Order a label",chipAr:"ليبل",chipEn:"Label",tile:"normal",icon:"labels",unit:"designs",cols:[4,2]},
  {id:"boxes",ar:"علب الأدوية",en:"Medicine boxes",orderAr:"اطلب علبة",orderEn:"Order a box",chipAr:"علبة دوا",chipEn:"Box",tile:"normal",icon:"boxes",unit:"box",cols:[4,2]},
  {id:"video",ar:"فيديوهات",en:"Videos",orderAr:"اطلب فيديو",orderEn:"Order a video",chipAr:"فيديو",chipEn:"Video",tile:"normal",icon:"video",unit:"videos",cols:[2,1]},
  {id:"logos",ar:"لوجوهات",en:"Logos",orderAr:"اطلب لوجو",orderEn:"Order a logo",chipAr:"لوجو",chipEn:"Logo",tile:"long",icon:"logos",unit:"designs",cols:[3,1]}
];
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const escA=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const escT=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function readData(src){
  const f=new Function(src+`
;return {CONTACT:typeof CONTACT!=="undefined"?CONTACT:{},PRICES:typeof PRICES!=="undefined"?PRICES:{},ORDER:typeof ORDER!=="undefined"?ORDER:{},
 WORKS:typeof WORKS!=="undefined"?WORKS:[],VERSIONS:typeof VERSIONS!=="undefined"?VERSIONS:{},SECTION_NAMES:typeof SECTION_NAMES!=="undefined"?SECTION_NAMES:null,
 REVIEWS:typeof REVIEWS!=="undefined"?REVIEWS:[],SECTIONS:typeof SECTIONS!=="undefined"?SECTIONS:null,FORM:typeof FORM!=="undefined"?FORM:null,
 TEXTS:typeof TEXTS!=="undefined"?TEXTS:{},LOOK:typeof LOOK!=="undefined"?LOOK:{}}`);
  const d=JSON.parse(JSON.stringify(f()));
  d.CONTACT=d.CONTACT||{}; d.ORDER=d.ORDER||{};
  d.ORDER.time=d.ORDER.time||{ar:"",en:""}; d.ORDER.payment=d.ORDER.payment||{ar:"",en:""};
  if(!Array.isArray(d.SECTIONS)||!d.SECTIONS.length) d.SECTIONS=clone(SECDEF);
  // an older file names sections in SECTION_NAMES: those names move into the list
  if(d.SECTION_NAMES) for(const k in d.SECTION_NAMES){const s=d.SECTIONS.find(x=>x.id===k),n=d.SECTION_NAMES[k];if(s&&n)for(const f2 of ["ar","en","orderAr","orderEn"])if(n[f2])s[f2]=n[f2]}
  d.SECTION_NAMES=null;
  d.FORM=d.FORM||{types:{},topic:{},examples:{},when:[["في أسرع وقت","As soon as possible"],["خلال 3 أيام","Within 3 days"],["خلال أسبوع","Within a week"]],unis:[],facs:[],levels:[]};
  for(const k of ["types","topic","examples"]) d.FORM[k]=d.FORM[k]||{};
  for(const k of ["when","unis","facs","levels"]) d.FORM[k]=d.FORM[k]||[];
  d.TEXTS=d.TEXTS||{}; d.LOOK=Object.assign({motion:"full",floaters:[]},d.LOOK||{});
  d.REVIEWS=Array.isArray(d.REVIEWS)?d.REVIEWS:[];
  return d;
}
const KEY=/^[A-Za-z_$][\w$]*$/;
function lit(v){
  if(Array.isArray(v)) return "["+v.map(lit).join(", ")+"]";
  if(v&&typeof v==="object"){const e=Object.entries(v).filter(([,x])=>x!==undefined);return e.length?"{ "+e.map(([k,x])=>(KEY.test(k)?k:JSON.stringify(k))+": "+lit(x)).join(", ")+" }":"{}"}
  return JSON.stringify(v);
}
function setBlock(src,name,value,comment){
  const m=new RegExp("(^|\\n)const\\s+"+name+"\\s*=\\s*").exec(src);
  if(!m){
    let at=src.search(/\n\/\/ 4\)/); if(at<0) at=src.search(/\nconst\s+WORKS\s*=/); if(at<0) at=src.length-1;
    return src.slice(0,at+1)+(comment?comment+"\n":"")+"const "+name+" = "+value+";\n\n"+src.slice(at+1);
  }
  const i=m.index+m[0].length; let d=0,q=null;
  for(let j=i;j<src.length;j++){
    const c=src[j];
    if(q){if(c==="\\"){j++;continue}if(c===q)q=null;continue}
    if(c==='"'||c==="'"||c==="`"){q=c;continue}
    if(c==="/"&&src[j+1]==="/"){const n=src.indexOf("\n",j);j=n<0?src.length:n;continue}
    if(c==="/"&&src[j+1]==="*"){const n=src.indexOf("*/",j+2);j=n<0?src.length:n+1;continue}
    if(c==="{"||c==="[") d++;
    else if(c==="}"||c==="]"){d--;if(d===0) return src.slice(0,i)+value+src.slice(j+1)}
  }
  throw new Error("content.js: "+name);
}
const FIELDS=["id","cat","src","use","pages","parts","video","show","feature","ar","en","arNote","enNote"];
function workLine(w){const k=[...FIELDS.filter(f=>f in w),...Object.keys(w).filter(f=>!FIELDS.includes(f))];const o={};k.forEach(f=>o[f]=w[f]);return "  "+lit(o)}
const SECFIELDS=["id","ar","en","orderAr","orderEn","chipAr","chipEn","descAr","descEn","tile","icon","unit","cols","hidden"];
function secLine(x){const o={};for(const f of [...SECFIELDS,...Object.keys(x).filter(f=>!SECFIELDS.includes(f))]){const v=x[f];if(v===undefined||v===""||v===false||v===null)continue;o[f]=v}return "  "+lit(o)}
function formLit(F){
  const types=Object.entries(F.types||{}).map(([k,l])=>`    ${KEY.test(k)?k:JSON.stringify(k)}: [`+(l.length?"\n"+l.map(q=>"      "+lit(q)).join(",\n")+"\n    ]":"]")).join(",\n");
  return "{\n  types: {\n"+types+"\n  },\n  topic: "+lit(F.topic||{})+",\n  examples: "+lit(F.examples||{})+",\n  when: "+lit(F.when||[])+",\n  unis: "+lit(F.unis||[])+",\n  facs: "+lit(F.facs||[])+",\n  levels: "+lit(F.levels||[])+"\n}";
}
function writeData(src,d,stamp){
  let s=src.replace(/^\/\/ آخر نشر من لوحة التحكم: .*\n/,"");
  s=MARK+stamp+"\n"+s;
  const c=d.CONTACT;
  s=setBlock(s,"CONTACT",`{\n  whatsapp: ${JSON.stringify(c.whatsapp||"")},   // الرقم بكود الدولة من غير +\n  facebook: ${JSON.stringify(c.facebook||"")},\n  instagram: ${JSON.stringify(c.instagram||"")}\n}`);
  if(/\nconst\s+PRICES\s*=/.test(s)){const pk=Object.keys(d.PRICES||{});s=setBlock(s,"PRICES","{\n"+pk.map(k=>`  ${KEY.test(k)?k:JSON.stringify(k)}: ${JSON.stringify(String(d.PRICES[k]||""))}`).join(",\n")+"\n}")}
  const o=d.ORDER;
  s=setBlock(s,"ORDER",`{\n  time:    ${lit({ar:o.time.ar||"",en:o.time.en||""})},   // مدة التسليم\n  payment: ${lit({ar:o.payment.ar||"",en:o.payment.en||""})}    // طريقة الدفع\n}`);
  if(/\nconst\s+SECTION_NAMES\s*=/.test(s)) s=setBlock(s,"SECTION_NAMES","{}");
  const ids=new Set(d.SECTIONS.map(x=>x.id));
  const v=Object.entries(d.VERSIONS).filter(([k])=>k.startsWith("home/")?ids.has(k.slice(5)):k.startsWith("site/")||d.WORKS.some(w=>w.id===k||w.src===k||(w.parts&&Object.values(w.parts).flat().some(n=>typeof n==="string"&&n.split("/")[0]===k))));
  s=setBlock(s,"VERSIONS",v.length?"{\n"+v.map(([k,x])=>`  ${JSON.stringify(k)}: ${x}`).join(",\n")+"\n}":"{}","// بتتغير لوحدها لما صورة تتبدل من لوحة التحكم، عشان المتصفح يجيب الصورة الجديدة");
  const groups=[...d.SECTIONS.map(x=>x.id),...[...new Set(d.WORKS.map(w=>w.cat))].filter(k=>!ids.has(k))];
  const blocks=groups.map(k=>{const l=d.WORKS.filter(w=>w.cat===k);const n=d.SECTIONS.find(x=>x.id===k);return l.length?`  // ── ${n?n.ar:k} ──\n`+l.map(workLine).join(",\n"):null}).filter(Boolean);
  s=setBlock(s,"WORKS","[\n"+blocks.join(",\n\n")+"\n]");
  s=setBlock(s,"REVIEWS",lit(d.REVIEWS),"// آراء الناس فينا: صور المحادثات في فولدر img/reviews بالترتيب");
  s=setBlock(s,"SECTIONS","[\n"+d.SECTIONS.map(secLine).join(",\n")+"\n]","// الأقسام بالترتيب");
  s=setBlock(s,"FORM",formLit(d.FORM),"// فورم الطلب");
  const te=Object.entries(d.TEXTS).filter(([,x])=>x&&(x.ar||x.en));
  s=setBlock(s,"TEXTS",te.length?"{\n"+te.map(([k,x])=>`  ${JSON.stringify(k)}: ${lit(x)}`).join(",\n")+"\n}":"{}","// كلام الموقع اللي اتغير من لوحة التحكم");
  s=setBlock(s,"LOOK",lit(d.LOOK),"// الشكل");
  return s;
}
function between(s,name,html){
  const a=s.indexOf("<!--sd:"+name+"-->"), b=s.indexOf("<!--/sd:"+name+"-->");
  if(a<0||b<a) throw new Error("index.html: مكان «"+name+"» مش موجود");
  return s.slice(0,a+name.length+10)+html+s.slice(b);
}
const homeVer=k=>D.VERSIONS["home/"+k]?"?v="+D.VERSIONS["home/"+k]:"";
function linksHtml(){return D.SECTIONS.filter(x=>!x.hidden).map(x=>`<a href="#${x.id}" data-ar="${escA(x.ar)}" data-en="${escA(x.en||x.ar)}">${escT(x.ar)}</a>`).join("")}
function tilesHtml(){
  return D.SECTIONS.filter(x=>!x.hidden).map((x,i)=>{
    const k=x.id, size=x.tile||"normal", v=homeVer(k), f=n=>"img/home/"+n+v, src=[];
    const add=(media,name)=>{const m=media?` media="${media}"`:"";
      if(exists(`img/home/${name}.avif`)) src.push(`<source media="${media?media+" and ":""}(hover:hover)" type="image/avif" srcset="${f(name+".avif")}">`); // touch phones take the WebP: an AVIF costs a phone far more work to open
      if(name!==k&&exists(`img/home/${name}.webp`)) src.push(`<source${m} srcset="${f(name+".webp")}">`)};
    if(size==="big") add("(max-width:1000px)",k+"-wide");
    else if(size==="tall") add("(min-width:1001px)",k+"-tall");
    else if(size==="long") add("(min-width:1001px)",exists(`img/home/${k}-long.webp`)?k+"-long":k+"-wide");
    add("",k);
    const [w,hh]=size==="big"?[960,840]:[600,420];
    const load=i===0?' fetchpriority="high"':i<7?' decoding="async"':' decoding="async" loading="lazy"';
    const cls="tile"+(size==="big"?" big lit":size==="tall"?" tall":size==="long"?" long":"");
    const da=x.descAr||x.descEn, desc=da?` <small data-ar="${escA(da)}" data-en="${escA(x.descEn||da)}">${escT(da)}</small>`:"";
    return `<a class="${cls}" style="--i:${i}" href="#${k}"><picture>${src.join("")}<img src="${f(k+".webp")}" width="${w}" height="${hh}" alt=""${load}></picture><span class="text"><b data-ar="${escA(x.ar)}" data-en="${escA(x.en||x.ar)}">${escT(x.ar)}</b>${desc}<small data-count="${k}"></small></span></a>`;
  }).join("\n    ");
}
