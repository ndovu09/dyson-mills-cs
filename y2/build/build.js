/* Build Year 2 Custom HTML snippets and a WordPress import file. */
const I18N=require("./i18n_live.js");const fs=require("fs"),path=require("path");
const OUT=process.argv[2]||(process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"y2/out";
const SH=require("./shared.js");
const UNITFILES=["u1_seesaw","u2_robots","u3_photo","u4_anim","u5_music","u6_picto","u7_ai"].filter(f=>fs.existsSync(path.join(__dirname,f+".js")));
const UNITS=UNITFILES.map(f=>require("./"+f+".js"));
/* ISTE 1.1.a/1.1.b: the first new lesson of each unit carries the unit goal box */
const EXCL0=(process.env.EXCLUDE||"").split(",");UNITS.forEach(u=>{const l=u.lessons.find(x=>!x.stub&&EXCL0.indexOf("yr2-term-"+x.n.replace(/\./g,"-")+"-"+x.slug)<0);if(!l)return;l.goalbox=1;l.std=Object.assign({},l.std);l.std.i=(l.std.i||[]).slice();["1.1.a","1.1.b"].forEach(c=>{if(l.std.i.indexOf(c)<0)l.std.i.push(c);});});
const MTP=JSON.parse(fs.readFileSync(path.join(__dirname,"mtp.json"),"utf8"));
const BASE=(process.env.SITE_URL||"https://ndovu.org.uk/cs/").replace(/\/?$/,"/");
const MAP=BASE+"curriculum-overview/";
const HUBSLUG="year-2-computing";
const EXTRA=require("./y2_extra.js");
Object.assign(SH.UI,require("./ui_extra.js"));
/* Units added after Louise Firth's planning carry their own assessment, key questions, planning rows and glossary */
UNITS.forEach(u=>{if(!u.added)return;EXTRA[u.k]=u.assess;Object.assign(EXTRA.KQ,u.kq);MTP[u.mtp]=u.mtpRows;Object.assign(SH.G,u.G||{});});
const CREDIT_ADDED=["This unit was added in December 2026 to cover the draft key stage 1 AI statements and “when not to use technology”. It is not part of Louise Firth's Year 2 planning: it was written by the school with help from Claude (AI), drawing on published classroom ideas (Day of AI, micro:bit AI lessons, Teachable Machine and Quick, Draw!).","Cette unité a été ajoutée en décembre 2026 pour couvrir les objectifs IA du projet de key stage 1 et « quand ne pas utiliser la technologie ». Elle ne fait pas partie de la planification de Year 2 de Louise Firth : elle a été rédigée par l'école avec l'aide de Claude (IA), à partir d'idées de classe publiées (Day of AI, leçons IA micro:bit, Teachable Machine et Quick, Draw!).","Diese Einheit wurde im Dezember 2026 ergänzt, um die KI-Ziele des Entwurfs für Key Stage 1 und „wann man keine Technik nutzt“ abzudecken. Sie gehört nicht zu Louise Firths Planung für Year 2: Die Schule hat sie mit Hilfe von Claude (KI) geschrieben, gestützt auf veröffentlichte Unterrichtsideen (Day of AI, micro:bit-KI-Stunden, Teachable Machine und Quick, Draw!).","Dës Eenheet gouf am Dezember 2026 derbäigesat, fir d'KI-Ziler vum Entworf fir d'Key Stage 1 an „wéini een Technik net benotzt“ ofzedecken. Si ass net Deel vun der Planung vum Year 2 vum Louise Firth: D'Schoul huet se mat Hëllef vum Claude (KI) geschriwwen, op Basis vu publizéierten Iddie fir d'Klass (Day of AI, micro:bit-KI-Coursen, Teachable Machine a Quick, Draw!)."];
const SRCDOC={seesaw:"MP1 Y2 Computing MTP- Seesaw.docx",robots:"MP1 Y2 Computing MTP- Autumn 2- 2526- Robot Algorithms.docx",photo:"MP1 Y2 Computing MTP- Digital Photography.docx",anim:"MP1 Y2 Computing MTP- Programming Animations.docx",music:"MP1 ICT MTP Year 2- Digital Music.docx",picto:"MP1 ICT MTP Year - Pictograms.docx"};
const CREDIT=["The lessons on this page are based on the Year 2 computing planning written by Louise Firth.","Les leçons de cette page s'appuient sur la planification d'informatique de Year 2 rédigée par Louise Firth.","Die Stunden auf dieser Seite beruhen auf der Informatikplanung für Year 2 von Louise Firth.","D'Coursen op dëser Säit baséieren op der Informatik-Planung fir d'Year 2 vum Louise Firth."];
const AINOTE=["Made with help from Claude (AI): the web pages, interactive activities, curriculum links and the French, German and Luxembourgish translations were drafted with Claude from that planning in December 2026. If you spot a mistake, please tell your teacher.","Réalisé avec l'aide de Claude (IA) : les pages web, les activités interactives, les liens avec les programmes et les traductions en français, allemand et luxembourgeois ont été préparés avec Claude à partir de cette planification en décembre 2026. Si tu remarques une erreur, dis-le à ton enseignant.","Mit Hilfe von Claude (KI) erstellt: Die Webseiten, interaktiven Aktivitäten, Lehrplanbezüge und die französischen, deutschen und luxemburgischen Übersetzungen wurden im Dezember 2026 mit Claude aus dieser Planung entworfen. Wenn du einen Fehler findest, sag es bitte deiner Lehrkraft.","Mat Hëllef vum Claude (KI) gemaach: D'Websäiten, d'interaktiv Aktivitéiten, d'Bezéiunge zum Curriculum an d'Iwwersetzungen op Franséisch, Däitsch a Lëtzebuergesch goufen am Dezember 2026 mam Claude aus dëser Planung erstallt. Wann s du e Feeler fënns, so et w.e.g. dengem Enseignant."];

/* ISTE summaries and CSTA wording from the curriculum map source */
const mapSrc=fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"map-src.js","utf8");
function grab(name){const m=mapSrc.match(new RegExp("var "+name+"=(\\{[\\s\\S]*?\\n\\});"));return eval("("+m[1]+")");}
const ISTE=grab("ISTE");
const CSTA_MAP=grab("CSTA");
const CSTA=Object.assign({},SH.CSTA_Y2);
for(const k in CSTA_MAP)if(!CSTA[k])CSTA[k]={s:CSTA_MAP[k]};

/* URLs and navigation */
UNITS.forEach(u=>{u.url=BASE+u.unitSlug+"/";u.planSlug=u.unitSlug+"-teacher-planning";u.plan=BASE+u.planSlug+"/";u.assessSlug=u.unitSlug+"-end-of-unit-assessment";u.assessUrl=BASE+u.assessSlug+"/";u.ex=EXTRA[u.k];if(!u.ex)throw new Error("no assessment for "+u.k);u.lessons.forEach(l=>{l.fullSlug="yr2-term-"+l.n.replace(/\./g,"-")+"-"+l.slug;l.url=BASE+l.fullSlug+"/";l.u=u.k;});});
const ALL=[];UNITS.forEach(u=>u.lessons.forEach(l=>ALL.push(l)));
const SEQ=[];UNITS.forEach(u=>{u.lessons.forEach(l=>SEQ.push(l));u.aseq={url:u.assessUrl,t:SH.UI.assessT.map((x,i)=>x+": "+u.t[i])};SEQ.push(u.aseq);});
SEQ.forEach((l,i)=>{l.prev=i>0?{url:SEQ[i-1].url,t:SEQ[i-1].t}:null;l.next=i<SEQ.length-1?{url:SEQ[i+1].url,t:SEQ[i+1].t}:null;});
[].forEach((l,i)=>{l.prev=i>0?{url:ALL[i-1].url,t:ALL[i-1].t}:null;l.next=i<ALL.length-1?{url:ALL[i+1].url,t:ALL[i+1].t}:null;});

/* Check every code and word exists */
const errs=[];
ALL.forEach(l=>{["c","n","d","i"].forEach(k=>(l.std[k]||[]).forEach(cd=>{const d={c:CSTA,n:SH.NC_KS1,d:SH.DRAFT_KS1,i:ISTE}[k];if(!d[cd])errs.push(l.n+" missing "+k+":"+cd);}));(l.words||[]).forEach(w=>{if(!SH.G[w])errs.push(l.n+" missing word "+w);});
 ["t","goal","share"].forEach(k=>{if(!Array.isArray(l[k])||l[k].length!==4)errs.push(l.n+" bad "+k);});
 l.can.concat(l.learn,l.task.map(x=>x&&x.l?x.l:x)).forEach((x,i)=>{if(!Array.isArray(x)||x.length!==4)errs.push(l.n+" bad array item "+i);});});
UNITS.forEach(u=>(u.words||[]).forEach(w=>{if(!SH.G[w])errs.push(u.k+" missing word "+w);}));
/* Deep check: every 4-language array in activities has 4 entries */
function walk(o,p){if(Array.isArray(o)){if(o.length&&typeof o[0]==="string"&&o.every(x=>typeof x==="string")&&(o.length===4)){return;}if(o.length&&typeof o[0]==="string"&&o.every(x=>typeof x==="string")&&o.length!==4&&!/cmds|cards|given|bgs|stickers|tools|words/.test(p))errs.push("lang array len "+o.length+" at "+p+": "+o[0]);o.forEach((x,i)=>walk(x,p+"["+i+"]"));}else if(o&&typeof o==="object"){for(const k in o)walk(o[k],p+"."+k);}}
ALL.forEach(l=>walk(l.act,l.n+".act"));
UNITS.forEach(u=>{walk(u.ex.qs,u.k+".qs");walk(u.ex.cans,u.k+".cans");u.ex.qs.forEach((q,i)=>{if(q.a>=q.o.length)errs.push(u.k+" q"+i+" bad answer");});u.lessons.forEach(l=>{if(!EXTRA.KQ[l.n])errs.push(l.n+" no key questions");});});
if(errs.length){console.error(errs.join("\n"));process.exit(1);}

function stdUnion(ls){const s={c:[],n:[],d:[],i:[]};ls.forEach(l=>["c","n","d","i"].forEach(k=>(l.std[k]||[]).forEach(x=>{if(s[k].indexOf(x)<0)s[k].push(x);})));const ord=(a)=>a.sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));for(const k in s)ord(s[k]);return s;}
const S={YEAR:2,CREDIT,AINOTE,UI:SH.UI,TERM:SH.TERM,G:SH.G,CSTA,NC:SH.NC_KS1,DRAFT:SH.DRAFT_KS1,ISTE,MAP,HUB:BASE+HUBSLUG+"/",
 UNITS:UNITS.map(u=>({k:u.k,term:u.term,e:u.e,t:u.t,about:u.about,url:u.url,plan:u.plan,assess:u.assessUrl,words:u.words,cans:u.assess?u.assess.cans:null,tnote:u.tnote,lessons:u.lessons.map(l=>({n:l.n,url:l.url,t:l.t,goal:l.goal}))}))};

const CSS=fs.readFileSync(path.join(__dirname,"engine.css"),"utf8").replace(/\n/g,"");
const ENGINE=fs.readFileSync(path.join(__dirname,"engine.js"),"utf8")+"\n"+fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"qr/qrlib.js","utf8")+"\n"+fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"qr/qrpanel.js","utf8");
for(const ch of CSS)if(ch.charCodeAt(0)>127)throw new Error("non-ASCII in CSS: "+ch);

function tnFor(u,l){const d=MTP[u.mtp]||{};const key=Object.keys(d).find(k=>k.indexOf(l.wk+" ")===0||k===l.wk)||Object.keys(d).find(k=>k.indexOf(l.wkAlt||"@@")===0);const w=key?d[key]:null;
 return {week:(l.wkLabel||l.wk)+(key&&key!==l.wk?" ("+key.replace(/\s+/g," ")+")":""),goal:w?w.goal:"",teach:w?w.teach:"",ud:w?w.ud:"",seesaw:l.seesaw||null,res:l.res||null};}
const NOTEAMS=JSON.parse(fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"noteams.json","utf8"));function noTeams(s){NOTEAMS.forEach(([a,b])=>{s=s.split(a).join(b);});return s;}
function pick(d,codes){const o={};(codes||[]).forEach(c=>{if(d[c])o[c]=d[c];});return o;}
function snippet(page,label){
 const st=page.std||{c:[],n:[],d:[],i:[]};
 const S2=Object.assign({},S,{CSTA:pick(CSTA,st.c),NC:pick(SH.NC_KS1,st.n),DRAFT:pick(SH.DRAFT_KS1,st.d),ISTE:pick(ISTE,st.i)});
 {const UU=page.u&&UNITS.find(u=>u.k===page.u);if(UU&&UU.added){S2.CREDIT=CREDIT_ADDED;S2.AINOTE=null;}}
 const blob=noTeams("var PAGE="+JSON.stringify(I18N(page))+";var S="+JSON.stringify(S2)+";")+"\n"+ENGINE;
 const b64=Buffer.from(blob,"utf8").toString("base64");
 const loader='<script>(function(){var b=atob("'+b64+'");var u=new Uint8Array(b.length);for(var i=0;i!==b.length;i++){u[i]=b.charCodeAt(i);}(new Function(new TextDecoder("utf-8").decode(u)))();})();</script>';
 const fallbackT=page.kind==="hub"?"Year 2 Computing":page.kind==="assess"?"End-of-unit assessment":page.kind==="unit"?SH.TERM[UNITS.find(u=>u.k===page.u).term][0]+": "+UNITS.find(u=>u.k===page.u).t[0]:page.t[0];
 return "<!-- Dyson-Mills Computer Science, Year 2: "+label+". Paste all of this into one Custom HTML block. -->\n"+
  '<div class="y2l" lang="en"><style>'+CSS+'</style><div class="y2-app"><h1>'+escH(fallbackT)+'</h1><p>Loading the activity. If nothing appears, please turn on JavaScript.</p></div>'+loader+"</div>\n";}
function escH(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}

function hb(tag,attrs,inner){return inner;}
function para(h){return "<!-- wp:paragraph -->\n<p>"+h+"</p>\n<!-- /wp:paragraph -->\n";}
function head(h,lvl){lvl=lvl||2;return "<!-- wp:heading"+(lvl!==2?' {"level":'+lvl+"}":"")+" -->\n<h"+lvl+' class="wp-block-heading">'+h+"</h"+lvl+">\n<!-- /wp:heading -->\n";}
function list(items){return '<!-- wp:list -->\n<ul class="wp-block-list">'+items.map(x=>"<!-- wp:list-item -->\n<li>"+x+"</li>\n<!-- /wp:list-item -->").join("\n")+"</ul>\n<!-- /wp:list -->\n";}
function table(rows,headRow){return '<!-- wp:table {"className":"is-style-stripes"} -->\n<figure class="wp-block-table is-style-stripes"><table class="has-fixed-layout"><thead><tr>'+headRow.map(h=>"<th>"+h+"</th>").join("")+"</tr></thead><tbody>"+rows.map(r=>"<tr>"+r.map(c=>"<td>"+c+"</td>").join("")+"</tr>").join("")+"</tbody></table></figure>\n<!-- /wp:table -->\n";}
function br(s){return escH(String(s||"").trim()).replace(/\s*\n\s*/g,"<br>");}
function codeLine(k,cd){const d={c:CSTA,n:SH.NC_KS1,d:SH.DRAFT_KS1,i:ISTE}[k][cd];let w="";if(k==="i"&&Array.isArray(d))w=d[0][0]+": "+d[1][0];else{w=d?(d.s||d.t||d):"";if(Array.isArray(w))w=w[0];}return "<strong>"+escH(cd)+"</strong> "+escH(String(w));}
const TM=require("./timing.js");const GAMES=JSON.parse(require("fs").readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"games/games.json","utf8"));function gameFor(y,n){var g=(GAMES.map[String(y)]||{})[n];return g?{id:g,note:GAMES.notes[g],html:require("fs").existsSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"games/out/"+g+".html")?require("fs").readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"games/out/"+g+".html","utf8").replace("<!-- wp:html -->\n","").replace("\n<!-- /wp:html -->",""):""}:null;}
function TIMEH(t){if(!t)return "";const a=t.split("\n");return "<strong>"+escH(a[0])+"</strong><br>"+a.slice(1).map(escH).join("<br>")+"<br><br>";}
function planningPage(u){
 const term=SH.TERM[u.term][0];let h="";
 h+=para("<strong>Year 2 · "+escH(term)+" · "+escH(u.t[0])+"</strong>");
 if(u.added)h+=para("<strong>Added unit, not from Louise Firth's planning.</strong> This unit was written in December 2026 by the school with help from Claude (AI) to cover the draft key stage 1 AI statements (1-AI1 to 1-AI6) and 1-DL2. Ideas are drawn from published classroom resources: Day of AI (MIT RAISE) K–2 units, the micro:bit Foundation's unplugged AI lessons, the “Teach the machine” card sort, Google Teachable Machine and Quick, Draw!. Please check it before teaching and adapt it to your class.");
 else h+=para("<strong>Planning by Louise Firth.</strong> This page is based on her medium-term plan <em>"+escH(SRCDOC[u.k])+"</em>. The pupil web pages, interactive activities, key questions, curriculum links, end-of-unit assessment and French, German and Luxembourgish translations were drafted with Claude (AI) from that plan in December 2026; please check them before teaching.");
 h+=para("<strong>Last reviewed:</strong> 28 December 2026 (update this date whenever you edit). Edit this page directly in WordPress; earlier versions are kept under Revisions.");
 h+=para(escH(u.about[0]));
 h+=para('Pupil pages: <a href="'+u.url+'">unit overview</a> · <a href="'+u.assessUrl+'">end-of-unit assessment</a> · <a href="'+MAP+'">whole-school curriculum overview</a>');
 h+=para("<strong>Opening pages on the iPads:</strong> every Year 2 page has a QR code at the top. Click <em>Show on the board</em> to show it full screen; children open the Camera app, point it at the code and tap the yellow link. The code opens the page in the language currently chosen on the board. Use it at the start of each lesson instead of typing web addresses.");
 h+=require("fs").readFileSync(__dirname+"/planexport_block.html","utf8")+"\n";
 h+=head("Lesson sequence");
 const rows=u.lessons.map(l=>{const tn=tnFor(u,l);const std=["c","n","d","i"].map(k=>(l.std[k]||[]).join(", ")).filter(Boolean).join("<br>");
  return ["<strong>"+escH(l.n)+'</strong><br><a href="'+l.url+'">'+escH(l.t[0])+"</a><br><small>"+escH(tn.week)+"</small>",
   "<strong>"+escH(l.goal[0])+"</strong><br>"+l.can.map(c=>"• "+escH(c[0])).join("<br>"),
   EXTRA.KQ[l.n].map(q=>"• "+escH(q)).join("<br>"),
   (gameFor(2,l.n)?gameFor(2,l.n).note+"<br><br>":"")+TIMEH(TM.timing(l,tn.teach,45,{qr:true}))+(br(tn.teach)||"See pupil page."),
   br(tn.ud),
   std];});
 h+=table(rows,["Lesson","Objective and “I can”","Key questions",(u.added?"Teaching sequence (added unit)":"Teaching sequence (from the plan)"),"Support, challenge and assessment","Curriculum codes"]);
 h+=head("Curriculum links");
 const s=stdUnion(u.lessons);
 [["c","CSTA K–12 (2026)"],["n","England national curriculum KS1 (2014)"],["d","England draft curriculum KS1 (consultation, first teaching 2028)"],["i","ISTE Standards for Students"]].forEach(([k,lab])=>{if(s[k].length){h+=head(escH(lab),3);h+=list(s[k].map(cd=>codeLine(k,cd)));}});
 h+=para("<em>CSTA E1 statements are short summaries, not the official wording; ISTE statements are summaries. Draft curriculum codes are our own labels for the consultation statements.</em>");
 h+=head("End-of-unit assessment");
 h+=para('Pupils complete the <a href="'+u.assessUrl+'">online assessment</a>: a '+u.ex.qs.length+"-question quiz and a self-assessment against these statements. Results stay on the device; pupils upload a screenshot to Seesaw.");
 h+=list(u.ex.cans.map(c=>escH(c[0])));
 h+=table(u.ex.qs.map((q,i)=>[String(i+1),escH(q.q[0]),escH(q.o[q.a][0])]),["#","Question","Answer"]);
 const res=[];u.lessons.forEach(l=>{if(l.seesaw)res.push('<a href="'+l.seesaw+'">Seesaw activity for '+escH(l.n)+" "+escH(l.t[0])+"</a>");(l.task||[]).forEach(x=>{if(x&&x.url&&res.indexOf(x.url)<0)res.push('<a href="'+x.url+'">'+escH(x.link||x.url)+"</a> ("+escH(l.n)+")");});});
 if(res.length){h+=head("Resources and links");h+=list(res);}
 return noTeams(h);}
fs.mkdirSync(OUT,{recursive:true});
const posts=[];
UNITS.forEach((u,ui)=>{
 const dir=path.join(OUT,(ui+1)+"-"+u.unitSlug);fs.mkdirSync(dir,{recursive:true});
 const upage={kind:"unit",u:u.k,std:stdUnion(u.lessons)};
 const utitle="Yr2 Term "+u.lessons[0].n.split(".").slice(0,2).join(".")+" "+u.t[0];
 const us=snippet(upage,utitle);fs.writeFileSync(path.join(dir,"00-"+u.unitSlug+".html"),us);
 posts.push({title:utitle,slug:u.unitSlug,html:us,type:"post",order:posts.length});
 u.lessons.forEach((l,li)=>{
  const page={kind:"lesson",goalbox:l.goalbox||0,u:u.k,n:l.n,slug:l.fullSlug,t:l.t,goal:l.goal,can:l.can,words:l.words,learn:l.learn,act:l.act,task:l.task,share:l.share,std:l.std,tn:tnFor(u,l),prev:l.prev,next:l.next};
  const title="Yr2 Term "+l.n+" "+l.t[0];const s=snippet(page,title);
  fs.writeFileSync(path.join(dir,String(li+1).padStart(2,"0")+"-"+l.fullSlug+".html"),s);
  var GM=gameFor(2,l.n);posts.push({title,slug:l.fullSlug,html:GM&&GM.html?s+"\n"+GM.html+"\n":s,type:"post",order:posts.length});});
 const apage={kind:"assess",u:u.k,slug:u.assessSlug,qs:u.ex.qs,cans:u.ex.cans,std:stdUnion(u.lessons),prev:u.aseq.prev,next:u.aseq.next};
 const atitle="Yr2 Term "+u.lessons[0].n.split(".").slice(0,2).join(".")+" End-of-unit assessment: "+u.t[0];
 const as=snippet(apage,atitle);fs.writeFileSync(path.join(dir,String(u.lessons.length+1).padStart(2,"0")+"-"+u.assessSlug+".html"),as);
 posts.push({title:atitle,slug:u.assessSlug,html:as,type:"post",order:posts.length});
 const ptitle="Teacher planning: Yr2 Term "+u.lessons[0].n.split(".").slice(0,2).join(".")+" "+u.t[0];
 const ph=planningPage(u);fs.writeFileSync(path.join(dir,"99-"+u.planSlug+".html"),ph);
 posts.push({title:ptitle,slug:u.planSlug,html:ph,type:"post",order:posts.length,native:true,cat:["teacher-planning","Teacher planning"]});
});
const hub=snippet({kind:"hub"},"Year 2 Computing hub");fs.writeFileSync(path.join(OUT,"00-year-2-computing-hub.html"),hub);
posts.unshift({title:"Year 2 Computing",slug:HUBSLUG,html:hub,type:"page",order:0});

/* WordPress eXtended RSS import file */
/* Reuse (CC BY 4.0): when built for another site (SITE_URL), every page carries a credit to the source */
const CREDITBLK=BASE==="https://ndovu.org.uk/cs/"?"":(function(){const A='<a href="https://ndovu.org.uk/cs/">Dyson-Mills Computer Science</a>',L='<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',Q=t=>'<a href="https://github.com/ndovu09/dyson-mills-cs">'+t+'</a>';
 return '\n<!-- wp:html -->\n<p class="dmcs-source" style="font-size:.85em;opacity:.8">'+['Based on '+A+' ('+Q('source')+'), licence '+L+'.','D’après '+A+' ('+Q('source')+'), licence '+L+'.','Nach '+A+' ('+Q('Quelle')+'), Lizenz '+L+'.','No '+A+' ('+Q('Quell')+'), Lizenz '+L+'.'].join(' · ')+'</p>\n<!-- /wp:html -->';})();
function cdata(s){return "<![CDATA["+String(s).replace(/\]\]>/g,"]]]]><![CDATA[>")+"]]>";}
let id=90001;const now="2026-12-08 18:00:00";
const EXCL=(process.env.EXCLUDE||"").split(",").filter(Boolean);const postsOut=posts.filter(p=>EXCL.indexOf(p.slug)<0);
let items=postsOut.map((p,i)=>{const t=process.env.PDATE?new Date(Date.parse(process.env.PDATE+"T07:00:00Z")+i*1000):new Date(Date.UTC(2026,11,8,17,0,i));const d=t.toISOString().replace("T"," ").slice(0,19);
 return `<item><title>${cdata(p.title)}</title><dc:creator>${cdata("admin")}</dc:creator><description></description>
<content:encoded>${cdata((p.native?p.html:"<!-- wp:html -->\n"+p.html+"<!-- /wp:html -->")+CREDITBLK)}</content:encoded><excerpt:encoded>${cdata("")}</excerpt:encoded>
<wp:post_id>${id++}</wp:post_id><wp:post_date>${cdata(d)}</wp:post_date><wp:post_date_gmt>${cdata(d)}</wp:post_date_gmt>
<wp:comment_status>${cdata("closed")}</wp:comment_status><wp:ping_status>${cdata("closed")}</wp:ping_status><wp:post_name>${cdata(p.slug)}</wp:post_name>
<wp:status>${cdata("draft")}</wp:status><wp:post_parent>0</wp:post_parent><wp:menu_order>${p.order}</wp:menu_order><wp:post_type>${cdata(p.type)}</wp:post_type><wp:post_password>${cdata("")}</wp:post_password><wp:is_sticky>0</wp:is_sticky>
${p.type==="post"?(p.cat?`<category domain="category" nicename="${p.cat[0]}">${cdata(p.cat[1])}</category>`:`<category domain="category" nicename="year2">${cdata("Year 2")}</category>`):""}</item>`;}).join("\n");
const wxr=`<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:wfw="http://wellformedweb.org/CommentAPI/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:wp="http://wordpress.org/export/1.2/">
<channel><title>Dyson-Mills Computer Science</title><link>${BASE.slice(0,-1)}</link><description>Year 2 computing import</description><language>en-GB</language><wp:wxr_version>1.2</wp:wxr_version>
<wp:base_site_url>${BASE.slice(0,-1)}</wp:base_site_url><wp:base_blog_url>${BASE.slice(0,-1)}</wp:base_blog_url>
<wp:author><wp:author_id>1</wp:author_id><wp:author_login>${cdata("admin")}</wp:author_login><wp:author_email>${cdata("")}</wp:author_email><wp:author_display_name>${cdata("admin")}</wp:author_display_name><wp:author_first_name>${cdata("")}</wp:author_first_name><wp:author_last_name>${cdata("")}</wp:author_last_name></wp:author>
<wp:category><wp:term_id>9003</wp:term_id><wp:category_nicename>${cdata("teacher-planning")}</wp:category_nicename><wp:category_parent>${cdata("")}</wp:category_parent><wp:cat_name>${cdata("Teacher planning")}</wp:cat_name></wp:category>
<wp:category><wp:term_id>9002</wp:term_id><wp:category_nicename>${cdata("year2")}</wp:category_nicename><wp:category_parent>${cdata("")}</wp:category_parent><wp:cat_name>${cdata("Year 2")}</wp:cat_name></wp:category>
${items}
</channel></rss>`;
fs.writeFileSync(path.join(OUT,"year2-import.xml"),wxr);
fs.writeFileSync(path.join(OUT,"pages.json"),JSON.stringify(posts.map(p=>({title:p.title,slug:p.slug,type:p.type})),null,1));
console.log("units",UNITS.length,"lessons",ALL.length,"posts",posts.length,"xml bytes",wxr.length);
