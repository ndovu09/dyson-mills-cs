/* Approximate lesson timings for the teacher planning pages (added 28 Dec 2026).
   If the school's own plan already gives a timed sequence, it is kept and nothing is added.
   Otherwise timings are worked out from what the pupil page asks pupils to do. */
const NAMES={password:"Password checker",sort:"Sorting activity",order:"Put the steps in order",turtle:"Turtle coding",quiz:"Quick quiz",match:"Matching activity",build:"Build the code",check:"Check your understanding",microbit:"micro:bit coding",kiosk:"Kiosk quiz",sheet:"Spreadsheet practice",guide:"Step-by-step guide",gear:"Design practice",slide:"Slides",html:"HTML editor",pyshell:"Python Shell practice",python:"Python coding",video:"Video",tally:"Tally chart",bot:"Bee-Bot on screen",pict:"Pictogram",draw:"Drawing",music:"Music maker",photo:"Photo task",anim:"Animation",paint:"Paint"};
const LONG={build:10,turtle:15,microbit:15,kiosk:10,sheet:15,guide:15,gear:10,html:15,pyshell:10,python:15,anim:15,music:10,paint:10,draw:10,photo:10};
function hasTimes(t){t=String(t||"");const a=(t.match(/\b\d{1,2}\s*[–-]\s*\d{1,2}\s*min/gi)||[]).length;const b=(t.match(/\(\s*\d{1,2}\s*min/gi)||[]).length;const c=(t.match(/\b\d{1,2}\s*min[a-z]*\s*[:)]/gi)||[]).length;return a>=2||b>=2||(a+b+c)>=3;}
function title(a){const t=a.title;if(Array.isArray(t)&&t[0])return t[0];if(typeof t==="string"&&t)return t;return NAMES[a.type]||"Activity";}
function title2(a){const t=title(a);return /^(activity|activité)$/i.test(t)?(NAMES[a.type]||"Activity on the pupil page"):t;}
function r5(x){return Math.max(5,Math.round(x/5)*5);}
/* Returns plain-text lines (no HTML), or "" when the plan already has timings. */
function timing(l,teach,mins,opt){opt=opt||{};
 mins=mins||60;if(hasTimes(teach))return "";
 const typing=/typing|ndovu\.org\.uk\/type|type\/|touch-typ/i.test(String(teach||""));const pl=5,st=(typing&&mins>=60)?10:5;const parts=[];
 parts.push({w:10,t:"Teach: share the learning goal and the key ideas"+(l.words&&l.words.length?" (key words)":"")});
 (l.act||[]).forEach(a=>{const w=a.type==="video"?5:(LONG[a.type]||5);parts.push({w,t:"On screen: "+title2(a)});});
 if(l.task&&l.task.length)parts.push({w:15,t:"Task: "+(l.task.length>3?"follow the task steps on the pupil page":"pupils complete the task on the pupil page")});
 const room=mins-st-pl;let sum=parts.reduce((s,p)=>s+p.w,0);
 /* scale to fit, rounding to 5 minutes, then fix the total on the longest part */
 parts.forEach(p=>p.m=r5(p.w*room/sum));
 let tot=parts.reduce((s,p)=>s+p.m,0);
 while(tot!==room){const sorted=parts.slice().sort((a,b)=>b.m-a.m);if(tot>room){const p=sorted.find(p=>p.m>5);if(!p)break;p.m-=5;tot-=5;}else{sorted[0].m+=5;tot+=5;}}
 const fit=parts.filter(p=>p.m>0);
 const lines=["Approximate timings ("+mins+" min lesson; adjust to your class):"];let t=0;
 const add=(m,s)=>{lines.push(t+"–"+(t+m)+" min · "+s);t+=m;};
 add(st,opt.qr?"Starter: show the page’s QR code on the board (Show on the board); children scan it with the iPad camera, then recap and share today’s goal":typing?"Starter: log on, typing practice, then recap and today’s goal":"Starter: recap the last lesson and introduce today’s goal");
 fit.forEach(p=>add(p.m,p.t));
 add(pl,"Plenary: "+(l.share&&l.share[0]?String(Array.isArray(l.share[0])?l.share[0][0]:l.share[0]).replace(/\s+/g," ").slice(0,140):"share and review what we learned"));
 return lines.join("\n");}
function stubTiming(mins){mins=mins||60;return ["Approximate timings ("+mins+" min lesson; adjust to your class):","0–10 min · Starter and learning goal","10–"+(mins-10)+" min · Main activities on the pupil page","" + (mins-10)+"–"+mins+" min · Plenary: share and review"].join("\n");}
module.exports={timing,stubTiming,hasTimes};
