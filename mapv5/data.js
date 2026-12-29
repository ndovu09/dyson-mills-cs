/* Collect units and lessons for the v5 map from the Y2 build and the Y3-6 year configs. */
const fs=require("fs"),path=require("path");
const B="https://ndovu.org.uk/cs/";
const src=fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"map-src.js","utf8");
function grabArr(name){const a=src.indexOf("var "+name+"=["),b=src.indexOf("\n];",a);return eval(src.slice(a+("var "+name+"=").length,b+2));}
const UP=B+"wp-content/uploads/";
const OLDU=grabArr("UNITS"),OLDL=grabArr("LESSONS");
const SH=require((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"y2/build/shared.js");
const units=[],lessons=[];
function short(a){return a;} 
/* Year 2 */
["u1_seesaw","u2_robots","u3_photo","u4_anim","u5_music","u6_picto","u7_ai"].forEach(f=>{const u=require((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"y2/build/"+f+".js");const id="y2"+u.k;
 units.push({id,y:2,term:u.term,t:u.t,ov:B+u.unitSlug+"/",as:B+u.unitSlug+"-end-of-unit-assessment/",tools:{seesaw:"Seesaw",robots:"Bee-Bot",photo:"iPad camera · Seesaw",anim:"ScratchJr",music:"Chrome Music Lab",picto:"Dyson-Mills Data · Seesaw",ai:"Dash · Sphero · Bee-Bot · Teachable Machine · Quick, Draw! · Seesaw"}[u.k]});
 u.lessons.forEach(l=>lessons.push({u:id,n:l.n,url:B+"yr2-term-"+l.n.replace(/\./g,"-")+"-"+l.slug+"/",t:l.t,s:l.goal,c:l.std.c||[],n2:l.std.n||[],d:l.std.d||[],i:l.std.i||[]}));});
/* Years 3-6 */
const TOOLS={3:{safety:"Code.org · Pencil Code · Thinkuknow · ndovu.org.uk/type",scratch:"Scratch · Scratch feedback (ndovu.org.uk/scratch)",microbit:"BBC micro:bit · micro:bit classroom",kiosk:"PowerPoint (kiosk mode) · Kiddle",kodu:"Kodu Game Lab",tinkercad:"Tinkercad"},
 4:{esafety:"Thinkuknow · Code.org",sheets:"Excel · World factbook",audio:"Word · text to speech · Audacity",hugo:"Tinkercad · slicer · 3D printer"},
 5:{safety:"BEE SECURE · Thinkuknow",internet:"PowerPoint · OneDrive",microbit:"BBC micro:bit · micro:bit classroom",html:"HTML · CSS · browser"},
 6:{safety:"Interland · Code.org (Animate a poem)",microbit:"BBC micro:bit · MakeCode",sheets:"Excel / Google Sheets",html:"HTML · CSS",python:"Python (IDLE)"}};
[3,4,5,6].forEach(Y=>{const dir=(process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"yb/y"+Y+"/";const cfg=require(dir+"config.js");
 cfg.units.forEach(f=>{const u=require(dir+f);const id="n"+Y+u.k;
  units.push({id,y:Y,term:u.term,t:u.t,ov:B+u.unitSlug+"/",as:B+u.unitSlug+"-end-of-unit-assessment/",tools:TOOLS[Y][u.k]});
  u.lessons.forEach(l=>lessons.push({u:id,n:l.n,url:B+"y"+Y+"-"+l.n.replace(/\./g,"-")+"-"+l.slug+"/",t:l.t,s:l.goal,c:l.std.c||[],n2:l.std.n||[],d:l.std.d||[],i:l.std.i||[]}));});});
/* Kept from the current map: Year 4 AI unit, STEM Racing, extras */
const KEEP=["y4a","sr","ex"];
const keptU=OLDU.filter(u=>KEEP.indexOf(u.id)>-1),keptL=OLDL.filter(l=>KEEP.indexOf(l.u)>-1);
/* order: by year then term */
const TO={a1:1,a2:2,s1:3,s2:4,su:5,u1:5,u2:6,su2:6,club:7,ex:8};
const allU=units.concat(keptU).sort((a,b)=>{const ya=a.y==="S"?9:a.y,yb=b.y==="S"?9:b.y;return ya-yb||TO[a.term]-TO[b.term];});
module.exports={UNITS:allU,LESSONS:allU.reduce((acc,u)=>acc.concat(lessons.concat(keptL).filter(l=>l.u===u.id)),[]),OLDU,OLDL,SH,src};
if(require.main===module){const d=module.exports;console.log("units",d.UNITS.length,"lessons",d.LESSONS.length);d.UNITS.forEach(u=>console.log(u.y,u.term,u.id,u.t[0],d.LESSONS.filter(l=>l.u===u.id).length));}
