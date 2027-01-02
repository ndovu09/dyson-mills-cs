/* Build one KS2 year (Years 3-6): Custom HTML snippets, native-block planning pages, WXR import. Usage: node buildyear.js <config.js> <outdir> */
const I18N=require("./i18n_live.js");const fs=require("fs"),path=require("path");
const CFG=require(path.resolve(process.argv[2]));
const OUT=process.argv[3];
const SH=require("./shared.js");
const UI=Object.assign({},SH.UI,require("./ui_extra.js"),require("./ui_ks2.js"),{
 tnKq:["Key questions (from the plan)","Questions clés (planification)","Schlüsselfragen (Planung)","Schlësselfroen (Planung)"],
 tnResT:["Resources (from the plan)","Ressources (planification)","Material (Planung)","Material (Planung)"],
 stdCsta:["CSTA PK–12 Computer Science Standards (2026)","Standards CSTA PK–12 d'informatique (2026)","CSTA PK–12 Computer Science Standards (2026)","CSTA PK–12 Computer Science Standards (2026)"],
 stdNc:["National curriculum in England (2014), key stage 2","Programme national anglais (2014), key stage 2","Nationaler Lehrplan England (2014), Key Stage 2","Nationale Curriculum England (2014), Key Stage 2"],
 stdDraft:["Draft national curriculum for 2028, key stage 2 (consultation)","Projet de programme national 2028, key stage 2 (consultation)","Entwurf des Nationalen Lehrplans 2028, Key Stage 2 (Konsultation)","Entworf vum Nationale Curriculum 2028, Key Stage 2 (Konsultatioun)"]
},CFG.UI||{});
const G=Object.assign({},SH.G,CFG.G||{});
/* Year-specific grade note (the shared text was written for Year 2) */
{const g=CFG.YEAR-1;UI.stdNote=UI.stdNote.map(x=>x.replace("Year 2","Year "+CFG.YEAR).replace(/Grade 1|Klassenstufe 1|Klass 1/,m=>m.replace("1",String(g))));}
const BASE=(process.env.SITE_URL||"https://ndovu.org.uk/cs/").replace(/\/?$/,"/");
const MAP=BASE+"curriculum-overview/";
const mapSrc=fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"map-src.js","utf8");
function grab(name){const m=mapSrc.match(new RegExp("var "+name+"=(\\{[\\s\\S]*?\\n\\});"));return eval("("+m[1]+")");}
const ISTE=grab("ISTE"),CSTA0=grab("CSTA"),NC0=grab("NC"),DRAFT0=grab("DRAFT");
const CSTA={};for(const k in CSTA0)CSTA[k]={s:CSTA0[k]};
const NC=NC0,DRAFT=DRAFT0;
let UNITS=CFG.units.map(f=>require(path.resolve(path.dirname(process.argv[2]),f)));
/* Delivery options (28 Dec 2026): TERMS=s1,s2,... keeps only those units; CAT=slug|Name files posts in an existing category; NOHUB=1 makes no hub page (home link goes to the category); TITLES=yr gives "YrN Term ..." titles; PDATE=YYYY-MM-DD; ASSESSONLY=k with OVR=json writes only that unit's assessment, linked to existing pages */
const ENV=process.env;
require((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"yb/videos.js").apply(CFG.YEAR,UNITS);
/* Extra activities added on the live site (29 Dec 2026): lesson.actAdd is appended after the videos and the unit activities */
UNITS.forEach(u=>u.lessons.forEach(l=>{if(l.actAdd)l.act=(l.act||[]).concat(l.actAdd);}));
if(ENV.TERMS){const T=ENV.TERMS.split(",");UNITS=UNITS.filter(u=>T.indexOf(u.term)>-1);}
if(ENV.ASSESSONLY)UNITS=UNITS.filter(u=>u.k===ENV.ASSESSONLY);
if(ENV.CAT)CFG.cat=ENV.CAT.split("|");
/* 28 Dec 2026: no Microsoft Teams anywhere (pupils use this site or installed apps) */
const NOTEAMS=JSON.parse(fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"noteams.json","utf8"));function noTeams(s){NOTEAMS.forEach(([a,b])=>{s=s.split(a).join(b);});return s;}
const MTP={};for(const k in CFG.mtp)MTP[k]=JSON.parse(noTeams(fs.readFileSync(CFG.mtp[k],"utf8")));
const Y=CFG.YEAR,HUBSLUG=CFG.hubSlug;
const TITLE=n=>ENV.TITLES==="yr"?"Yr"+Y+" Term "+n:"Year "+Y+" "+n;
/* URLs */
UNITS.forEach(u=>{u.url=BASE+u.unitSlug+"/";u.planSlug=u.unitSlug+"-teacher-planning";u.plan=BASE+u.planSlug+"/";u.assessSlug=u.unitSlug+"-end-of-unit-assessment";u.assessUrl=BASE+u.assessSlug+"/";if(u.live){if(u.live.unit)u.url=BASE+u.live.unit+"/";if(u.live.plan){u.planSlug=u.live.plan;u.plan=BASE+u.live.plan+"/";}if(u.live.assess){u.assessSlug=u.live.assess;u.assessUrl=BASE+u.live.assess+"/";}}
 u.lessons.forEach(l=>{if(l.stub)return;l.fullSlug="y"+CFG.YEAR+"-"+l.n.replace(/\./g,"-")+"-"+l.slug;l.url=BASE+l.fullSlug+"/";if(l.live)l.url=BASE+l.live+"/";});});
const ALL=[];UNITS.forEach(u=>u.lessons.forEach(l=>{if(!l.stub)ALL.push(l);}));
/* ISTE 1.1.a/1.1.b: the first new lesson of each unit carries the unit goal box */
UNITS.forEach(u=>{const l=u.lessons.find(x=>!x.stub);if(!l)return;l.goalbox=1;l.std=Object.assign({},l.std);l.std.i=(l.std.i||[]).slice();["1.1.a","1.1.b"].forEach(c=>{if(l.std.i.indexOf(c)<0)l.std.i.push(c);});});
const OVR=ENV.OVR?JSON.parse(ENV.OVR):null;
if(OVR)UNITS.forEach(u=>{if(OVR.unitUrl)u.url=OVR.unitUrl;if("plan" in OVR)u.plan=OVR.plan;if(OVR.lessonUrls)u.lessons.forEach(l=>{if(OVR.lessonUrls[l.n])l.url=OVR.lessonUrls[l.n];});});
const SEQ=[];UNITS.forEach(u=>{u.lessons.forEach(l=>SEQ.push(l));u.aseq={url:u.assessUrl,t:UI.assessT.map((x,i)=>x+": "+u.t[i])};SEQ.push(u.aseq);});
SEQ.forEach((l,i)=>{l.prev=i>0?{url:SEQ[i-1].url,t:SEQ[i-1].t}:null;l.next=i<SEQ.length-1?{url:SEQ[i+1].url,t:SEQ[i+1].t}:null;});
if(OVR&&OVR.prev)UNITS.forEach(u=>{u.aseq.prev=OVR.prev;});
/* Validation */
const errs=[];const seen={};
const existing=new Set((CFG.existingSlugs||[]));
/* pages rebuilt at their live address (Jan 2027) may reuse it */
const KEPT=new Set();UNITS.forEach(u=>{if(u.live)Object.values(u.live).forEach(v=>KEPT.add(v));u.lessons.forEach(l=>{if(l.live)KEPT.add(l.live);});});
[HUBSLUG].concat(UNITS.map(u=>u.unitSlug),UNITS.map(u=>u.planSlug),UNITS.map(u=>u.assessSlug),ALL.map(l=>l.fullSlug)).forEach(s=>{if(seen[s])errs.push("dup slug "+s);seen[s]=1;if(existing.has(s)&&!KEPT.has(s))errs.push("clashes with existing page "+s);});
function walk(o,p){if(Array.isArray(o)){if(o.length&&o.every(x=>typeof x==="string")){if(o.length!==4&&!/cmds|cards|given|bgs|stickers|tools|words|events|actions|cols|lock|files|\.v$|sol/.test(p))errs.push("lang array len "+o.length+" at "+p+": "+o[0]);return;}o.forEach((x,i)=>walk(x,p+"["+i+"]"));}else if(o&&typeof o==="object"){for(const k in o)if(k!=="sol"&&k!=="values")walk(o[k],p+"."+k);}}
ALL.forEach(l=>{["c","n","d","i"].forEach(k=>(l.std[k]||[]).forEach(cd=>{const d={c:CSTA,n:NC,d:DRAFT,i:ISTE}[k];if(!d[cd])errs.push(l.n+" missing "+k+":"+cd);}));
 (l.words||[]).forEach(w=>{if(!G[w])errs.push(l.n+" missing word "+w);});
 ["t","goal","share"].forEach(k=>{if(!Array.isArray(l[k])||l[k].length!==4)errs.push(l.n+" bad "+k);});
 l.can.concat(l.learn,l.task.map(x=>x&&x.l?x.l:x)).forEach((x,i)=>{if(!Array.isArray(x)||x.length!==4)errs.push(l.n+" bad array item "+i);});
 walk(l.act,l.n+".act");(l.act||[]).forEach(a=>{if(a.type==="quiz")a.qs.forEach((q,i)=>{if(q.a>=q.o.length)errs.push(l.n+" quiz answer "+i);});});
 if(l.mi==null)errs.push(l.n+" no mtp index");});
UNITS.forEach(u=>{(u.words||[]).forEach(w=>{if(!G[w])errs.push(u.k+" missing word "+w);});if(!u.assess)errs.push(u.k+" no assessment");else{walk(u.assess.qs,u.k+".qs");walk(u.assess.cans,u.k+".cans");u.assess.qs.forEach((q,i)=>{if(q.a>=q.o.length)errs.push(u.k+" assess answer "+i);});}
 if(!MTP[u.mtp])errs.push(u.k+" no mtp "+u.mtp);});
if(errs.length){console.error(errs.join("\n"));process.exit(1);}

function stdUnion(ls){const s={c:[],n:[],d:[],i:[]};ls.forEach(l=>["c","n","d","i"].forEach(k=>(l.std[k]||[]).forEach(x=>{if(s[k].indexOf(x)<0)s[k].push(x);})));for(const k in s)s[k].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));return s;}
const S={YEAR:Y,CREDIT:CFG.CREDIT,AINOTE:CFG.AINOTE,UI,TERM:SH.TERM,G,MAP,HUB:ENV.NOHUB?BASE+"category/"+CFG.cat[0]+"/":BASE+HUBSLUG+"/",
 UNITS:UNITS.map(u=>({k:u.k,term:u.term,e:u.e,t:u.t,about:u.about,url:u.url,plan:u.plan,assess:u.assessUrl,words:u.words,cans:u.assess?u.assess.cans:null,lessons:u.lessons.map(l=>({n:l.n,url:l.url,t:l.t,goal:l.goal}))}))};
const CSS=(fs.readFileSync(path.join(__dirname,"engine.css"),"utf8")+fs.readFileSync(path.join(__dirname,"engine_ks2.css"),"utf8")).replace(/\n/g,"");
for(const ch of CSS)if(ch.charCodeAt(0)>127)throw new Error("non-ASCII in CSS");
const ENGINE=fs.readFileSync(path.join(__dirname,"engine.js"),"utf8").replace("/* ---------- Page ---------- */","")+"\n"+fs.readFileSync(path.join(__dirname,"engine_ks2.js"),"utf8");
/* engine.js ends by calling setLang(); KS2 widgets must be defined first, so splice them in before the renderers. */
const ENG=(()=>{const e=fs.readFileSync(path.join(__dirname,"engine.js"),"utf8");const k2=fs.readFileSync(path.join(__dirname,"engine_ks2.js"),"utf8");const at=e.indexOf("function stdList(");if(at<0)throw new Error("splice point");return e.slice(0,at)+k2+"\n"+e.slice(at);})();
function escH(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function clean(s){return String(s||"").replace(/\r/g,"").replace(/ /g," ").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();}
/* 29 Dec 2026: planning gaps filled (suggested key questions where the plan has none; full rows for lessons that are existing pages) */
const PF=JSON.parse(fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"yb/planfill.json","utf8"));
function tnFor(u,l){const r=MTP[u.mtp].lessons[l.mi]||{};const kq0=clean(r.kq),kqS=PF.kq[CFG.YEAR+"-"+l.n];return {week:clean(r.label)+(l.wkNote?" ("+l.wkNote+")":""),goal:clean(r.goal),kq:kq0||(kqS?"Suggested (not in the original plan): "+kqS:""),teach:clean(r.teach)+(l.teachAdd||""),ud:clean(r.ud),resT:clean(r.res),res:l.res||null};}
function pick(d,codes){const o={};(codes||[]).forEach(c=>{if(d[c])o[c]=d[c];});return o;}
function snippet(page,label){
 const st=page.std||{c:[],n:[],d:[],i:[]};
 const S2=Object.assign({},S,{CSTA:pick(CSTA,st.c),NC:pick(NC,st.n),DRAFT:pick(DRAFT,st.d),ISTE:pick(ISTE,st.i)});
 const blob=noTeams("var PAGE="+JSON.stringify(I18N(page))+";var S="+JSON.stringify(S2)+";")+"\n"+ENG;
 const b64=Buffer.from(blob,"utf8").toString("base64");
 const loader='<script>(function(){var b=atob("'+b64+'");var u=new Uint8Array(b.length);for(var i=0;i!==b.length;i++){u[i]=b.charCodeAt(i);}(new Function(new TextDecoder("utf-8").decode(u)))();})();</script>';
 return "<!-- Dyson-Mills Computer Science, Year "+Y+": "+label+". Paste all of this into one Custom HTML block. -->\n"+
  '<div class="y2l" lang="en"><style>'+CSS+'</style><div class="y2-app"><h1>'+escH(label)+'</h1><p>Loading the activity. If nothing appears, please turn on JavaScript.</p></div>'+loader+"</div>\n";}
/* Native WordPress blocks for planning */
function para(h){return "<!-- wp:paragraph -->\n<p>"+h+"</p>\n<!-- /wp:paragraph -->\n";}
function head(h,lvl){lvl=lvl||2;return "<!-- wp:heading"+(lvl!==2?' {"level":'+lvl+"}":"")+" -->\n<h"+lvl+' class="wp-block-heading">'+h+"</h"+lvl+">\n<!-- /wp:heading -->\n";}
function list(items){return '<!-- wp:list -->\n<ul class="wp-block-list">'+items.map(x=>"<!-- wp:list-item -->\n<li>"+x+"</li>\n<!-- /wp:list-item -->").join("\n")+"</ul>\n<!-- /wp:list -->\n";}
function table(rows,hd){return '<!-- wp:table {"className":"is-style-stripes"} -->\n<figure class="wp-block-table is-style-stripes"><table class="has-fixed-layout"><thead><tr>'+hd.map(h=>"<th>"+h+"</th>").join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+r.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</tbody></table></figure>\n<!-- /wp:table -->\n";}
function br(s){return escH(clean(s)).replace(/\s*\n\s*/g,"<br>");}
function linkify(h){return h.replace(/(https?:\/\/[^\s<)"]+)/g,'<a href="$1">$1</a>');}
function codeLine(k,cd){const d={c:CSTA,n:NC,d:DRAFT,i:ISTE}[k][cd];let w="";if(k==="i")w=d[0][0]+": "+d[1][0];else{w=d.s||d;if(Array.isArray(w))w=w[0];}return "<strong>"+escH(cd)+"</strong> "+escH(String(w));}
const TM=require("./timing.js");const GAMES=JSON.parse(require("fs").readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"games/games.json","utf8"));function gameFor(y,n){var g=(GAMES.map[String(y)]||{})[n];return g?{id:g,note:GAMES.notes[g],html:require("fs").existsSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"games/out/"+g+".html")?require("fs").readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"games/out/"+g+".html","utf8").replace("<!-- wp:html -->\n","").replace("\n<!-- /wp:html -->",""):""}:null;}
function TIMEH(t){if(!t)return "";const a=t.split("\n");return "<strong>"+escH(a[0])+"</strong><br>"+a.slice(1).map(escH).join("<br>")+"<br><br>";}
function planningPage(u){
 const term=SH.TERM[u.term][0];let h="";
 h+=para("<strong>Year "+Y+" · "+escH(term)+" · "+escH(u.t[0])+"</strong>");
 h+=para(CFG.planCredit(u));
 h+=para("<strong>Last reviewed:</strong> "+CFG.date+" (update this date whenever you edit). Edit this page directly in WordPress; earlier versions are kept under Revisions.");
 h+=para(escH(u.about[0]));
 h+=para('Pupil pages: <a href="'+u.url+'">unit overview</a> · <a href="'+u.assessUrl+'">end-of-unit assessment</a> · <a href="'+MAP+'">whole-school curriculum overview</a>');
 h+=require("fs").readFileSync(__dirname+"/planexport_block.html","utf8")+"\n";
 h+=head("Lesson sequence");
 const rows=u.lessons.map(l=>{if(l.stub){const std0=["c","n","d","i"].map(k=>(l.std[k]||[]).join(", ")).filter(Boolean).join("<br>");const sf=PF.stub[Y+"-"+l.n];if(sf)return ["<strong>"+escH(l.n)+'</strong><br><a href="'+l.url+'">'+escH(l.t[0])+"</a><br><small>existing page</small>",escH(l.goal[0]),br(sf.kq),TIMEH(sf.teach)+"See the lesson page for the full steps.",br(sf.ud),linkify(br(sf.res)),std0];return ["<strong>"+escH(l.n)+'</strong><br><a href="'+l.url+'">'+escH(l.t[0])+"</a><br><small>existing page</small>",escH(l.goal[0]),"–",TIMEH(TM.stubTiming(60))+"<br><br>This lesson is already on the site; see its page.","","",std0];}const tn=tnFor(u,l);const std=["c","n","d","i"].map(k=>(l.std[k]||[]).join(", ")).filter(Boolean).join("<br>");
  return ["<strong>"+escH(l.n)+'</strong><br><a href="'+l.url+'">'+escH(l.t[0])+"</a><br><small>"+escH(tn.week)+"</small>",
   "<strong>"+escH(l.goal[0])+"</strong><br>"+l.can.map(c=>"• "+escH(c[0])).join("<br>"),
   br(tn.kq)||"–",(gameFor(Y,l.n)?gameFor(Y,l.n).note+"<br><br>":"")+TIMEH(TM.timing(l,tn.teach,60))+(linkify(br(tn.teach))||"See pupil page."),br(tn.ud),linkify(br(tn.resT)),std];});
 h+=table(rows,["Lesson","Objective and “I can”","Key questions (from the plan)","Teaching sequence (from the plan)","Support and challenge","Resources","Curriculum codes (2026 mapping)"]);
 h+=para("<em>The original plan quotes the older 2017 CSTA codes (for example 1B-AP-10). The codes in the last column and below are mapped to the CSTA 2026 standards used across this website.</em>");
 h+=head("Curriculum links");
 const s=stdUnion(u.lessons);
 [["c","CSTA PK–12 (2026)"],["n","England national curriculum KS2 (2014)"],["d","England draft curriculum KS2 (consultation, first teaching 2028)"],["i","ISTE Standards for Students"]].forEach(([k,lab])=>{if(s[k].length){h+=head(escH(lab),3);h+=list(s[k].map(cd=>codeLine(k,cd)));}});
 h+=para("<em>ISTE statements are summaries. Draft curriculum codes (DL, CA, AP, CS, DA, AI) are our own labels for the consultation statements.</em>");
 h+=head("End-of-unit assessment");
 h+=para('Pupils complete the <a href="'+u.assessUrl+'">online assessment</a>: a '+u.assess.qs.length+"-question quiz and a self-assessment against these statements. Results stay on the device; pupils share a screenshot with their teacher.");
 h+=list(u.assess.cans.map(c=>escH(c[0])));
 h+=table(u.assess.qs.map((q,i)=>[String(i+1),escH(q.q[0]),escH(q.o[q.a][0])]),["#","Question","Answer"]);
 const res=[];u.lessons.forEach(l=>{if(l.stub)return;(l.task||[]).forEach(x=>{if(x&&x.url&&!res.some(r=>r.indexOf(x.url)>-1))res.push('<a href="'+x.url+'">'+escH(x.link||x.url)+"</a> ("+escH(l.n)+")");});});
 if(res.length){h+=head("Websites used in the pupil pages");h+=list(res);}
 const vres=[];u.lessons.forEach(l=>{if(l.stub||!l.vids)return;l.vids.forEach(([id,ti])=>vres.push('<a href="https://www.youtube.com/watch?v='+id+'">'+escH(ti)+"</a> ("+escH(l.n)+")"));});
 if(vres.length){h+=head("Videos from the Dyson-Fereday Education channel (in English; the pupil pages load them only when clicked, from youtube-nocookie.com)");h+=list(vres);}
 return noTeams(h);}
/* Write */
fs.mkdirSync(OUT,{recursive:true});
const posts=[];
UNITS.forEach((u,ui)=>{
 const dir=path.join(OUT,(ui+1)+"-"+u.unitSlug);fs.mkdirSync(dir,{recursive:true});
 const unum=u.lessons[0].n.split(".").slice(0,2).join(".");
 const utitle=TITLE(unum+" "+u.t[0]);
 if(!ENV.ASSESSONLY){const us=snippet({kind:"unit",u:u.k,std:stdUnion(u.lessons)},utitle);fs.writeFileSync(path.join(dir,"00-"+u.unitSlug+".html"),us);
 posts.push({title:utitle,slug:u.unitSlug,html:us,type:"post"});}
 if(!ENV.ASSESSONLY)u.lessons.forEach((l,li)=>{if(l.stub)return;
  const page={kind:"lesson",goalbox:l.goalbox||0,u:u.k,n:l.n,slug:l.fullSlug,t:l.t,goal:l.goal,can:l.can,words:l.words,learn:l.learn,act:l.act,task:l.task,share:l.share,std:l.std,tn:tnFor(u,l),prev:l.prev,next:l.next,added:l.wkNote&&/December 2026/.test(l.wkNote)?1:0};
  const title=TITLE(l.n+" "+l.t[0]);const s=snippet(page,title);
  fs.writeFileSync(path.join(dir,String(li+1).padStart(2,"0")+"-"+l.fullSlug+".html"),s);var GM=gameFor(Y,l.n);posts.push({title,slug:l.fullSlug,html:GM&&GM.html?s+"\n"+GM.html+"\n":s,type:"post"});});
 const atitle=TITLE(unum+" End-of-unit assessment: "+u.t[0]);
 const as=snippet({kind:"assess",u:u.k,slug:u.assessSlug,qs:u.assess.qs,cans:u.assess.cans,tool:u.assess.tool,std:stdUnion(u.lessons),prev:u.aseq.prev,next:u.aseq.next},atitle);
 fs.writeFileSync(path.join(dir,String(u.lessons.length+1).padStart(2,"0")+"-"+u.assessSlug+".html"),as);posts.push({title:atitle,slug:u.assessSlug,html:as,type:"post"});
 if(ENV.ASSESSONLY)return;const ph=planningPage(u);fs.writeFileSync(path.join(dir,"99-"+u.planSlug+".html"),ph);
 posts.push({title:"Teacher planning: "+TITLE(unum+" "+u.t[0]),slug:u.planSlug,html:ph,type:"post",native:true,cat:["teacher-planning","Teacher planning"]});
});
if(!ENV.NOHUB){const hub=snippet({kind:"hub"},"Year "+Y+" Computing");fs.writeFileSync(path.join(OUT,"00-"+HUBSLUG+".html"),hub);
posts.unshift({title:"Year "+Y+" Computing",slug:HUBSLUG,html:hub,type:"page"});}
/* Reuse (CC BY 4.0): when built for another site (SITE_URL), every page carries a credit to the source */
const CREDITBLK=BASE==="https://ndovu.org.uk/cs/"?"":(function(){const A='<a href="https://ndovu.org.uk/cs/">Dyson-Mills Computer Science</a>',L='<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',Q=t=>'<a href="https://github.com/ndovu09/dyson-mills-cs">'+t+'</a>';
 return '\n<!-- wp:html -->\n<p class="dmcs-source" style="font-size:.85em;opacity:.8">'+['Based on '+A+' ('+Q('source')+'), licence '+L+'.','D’après '+A+' ('+Q('source')+'), licence '+L+'.','Nach '+A+' ('+Q('Quelle')+'), Lizenz '+L+'.','No '+A+' ('+Q('Quell')+'), Lizenz '+L+'.'].join(' · ')+'</p>\n<!-- /wp:html -->';})();
function cdata(s){return "<![CDATA["+String(s).replace(/\]\]>/g,"]]]]><![CDATA[>")+"]]>";}
let id=CFG.idBase;
const items=posts.map((p,i)=>{const d=(ENV.PDATE?new Date(Date.parse(ENV.PDATE+"T07:00:00Z")+(Y*200+i)*1000):new Date(Date.UTC(2026,11,8,17,Y*2,i))).toISOString().replace("T"," ").slice(0,19);
 const cat=p.type!=="post"?"":p.cat?`<category domain="category" nicename="${p.cat[0]}">${cdata(p.cat[1])}</category>`:`<category domain="category" nicename="${CFG.cat[0]}">${cdata(CFG.cat[1])}</category>`;
 return `<item><title>${cdata(p.title)}</title><dc:creator>${cdata("admin")}</dc:creator><description></description>
<content:encoded>${cdata((p.native?p.html:"<!-- wp:html -->\n"+p.html+"<!-- /wp:html -->")+CREDITBLK)}</content:encoded><excerpt:encoded>${cdata("")}</excerpt:encoded>
<wp:post_id>${id++}</wp:post_id><wp:post_date>${cdata(d)}</wp:post_date><wp:post_date_gmt>${cdata(d)}</wp:post_date_gmt>
<wp:comment_status>${cdata("closed")}</wp:comment_status><wp:ping_status>${cdata("closed")}</wp:ping_status><wp:post_name>${cdata(p.slug)}</wp:post_name>
<wp:status>${cdata("draft")}</wp:status><wp:post_parent>0</wp:post_parent><wp:menu_order>${i}</wp:menu_order><wp:post_type>${cdata(p.type)}</wp:post_type><wp:post_password>${cdata("")}</wp:post_password><wp:is_sticky>0</wp:is_sticky>
${cat}</item>`;}).join("\n");
const wxr=`<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:wfw="http://wellformedweb.org/CommentAPI/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:wp="http://wordpress.org/export/1.2/">
<channel><title>Dyson-Mills Computer Science</title><link>${BASE.slice(0,-1)}</link><description>Year ${Y} computing import</description><language>en-GB</language><wp:wxr_version>1.2</wp:wxr_version>
<wp:base_site_url>${BASE.slice(0,-1)}</wp:base_site_url><wp:base_blog_url>${BASE.slice(0,-1)}</wp:base_blog_url>
<wp:author><wp:author_id>1</wp:author_id><wp:author_login>${cdata("admin")}</wp:author_login><wp:author_email>${cdata("")}</wp:author_email><wp:author_display_name>${cdata("admin")}</wp:author_display_name><wp:author_first_name>${cdata("")}</wp:author_first_name><wp:author_last_name>${cdata("")}</wp:author_last_name></wp:author>
<wp:category><wp:term_id>9003</wp:term_id><wp:category_nicename>${cdata("teacher-planning")}</wp:category_nicename><wp:category_parent>${cdata("")}</wp:category_parent><wp:cat_name>${cdata("Teacher planning")}</wp:cat_name></wp:category>
<wp:category><wp:term_id>${9010+Y}</wp:term_id><wp:category_nicename>${cdata(CFG.cat[0])}</wp:category_nicename><wp:category_parent>${cdata("")}</wp:category_parent><wp:cat_name>${cdata(CFG.cat[1])}</wp:cat_name></wp:category>
${items}
</channel></rss>`;
fs.writeFileSync(path.join(OUT,"year"+Y+"-import.xml"),wxr);
fs.writeFileSync(path.join(OUT,"pages.json"),JSON.stringify(posts.map(p=>({title:p.title,slug:p.slug,type:p.type})),null,1));
console.log("units",UNITS.length,"lessons",ALL.length,"posts",posts.length,"xml bytes",wxr.length);
