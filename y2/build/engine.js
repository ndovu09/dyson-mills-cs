/* Dyson-Mills Year 2 page engine. PAGE and S are defined before this code runs. */
var SCRIPT=document.currentScript;
var ROOT=SCRIPT?SCRIPT.parentNode:document.querySelector(".y2l");
var APP=ROOT.querySelector(".y2-app");
var LANGS=["en","fr","de","lb"];
var lang="en";
var STATE={};          /* widget state survives language changes */
var CANS={};           /* "I can" ticks */
function li(){return LANGS.indexOf(lang);}
function t(a){if(a==null)return "";if(Array.isArray(a))return a[li()]||a[0];if(typeof a==="string"&&S.G[a])return S.G[a][li()]||S.G[a][0];return String(a);}
function emo(x){return (typeof x==="string"&&S.G[x]&&S.G[x][4])?S.G[x][4]:"";}
function U(k){return t(S.UI[k]);}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function el(tag,attrs,html){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==="class")e.className=attrs[k];else if(k.indexOf("on")===0)e.addEventListener(k.slice(2),attrs[k]);else e.setAttribute(k,attrs[k]);}if(html!=null)e.innerHTML=html;return e;}
function shuffle(a,seed){var r=a.slice(),s=seed||7;for(var i=r.length-1;i>0;i--){s=(s*9301+49297)%233280;var j=Math.floor(s/233280*(i+1));var x=r[i];r[i]=r[j];r[j]=x;}return r;}
function fill(s,o){return String(s).replace(/\{(\w+)\}/g,function(_,k){return o[k]!=null?o[k]:"";});}

/* ---------- Sound ---------- */
var AC=null;
function ac(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();}if(AC.state==="suspended")AC.resume();return AC;}
function tone(freq,dur,type,when,vol){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain();var t0=c.currentTime+(when||0);o.type=type||"triangle";o.frequency.value=freq;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol||0.25,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+dur+0.05);}
function drum(kind,when){var c=ac();if(!c)return;var t0=c.currentTime+(when||0);
 if(kind==="kick"){var o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(140,t0);o.frequency.exponentialRampToValueAtTime(45,t0+0.25);g.gain.setValueAtTime(0.7,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+0.3);o.connect(g);g.connect(c.destination);o.start(t0);o.stop(t0+0.32);return;}
 var len=kind==="clap"?0.15:0.06,b=c.createBuffer(1,Math.floor(c.sampleRate*len),c.sampleRate),d=b.getChannelData(0);for(var i=0;i!==d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,kind==="clap"?3:5);
 var s=c.createBufferSource(),f=c.createBiquadFilter(),g2=c.createGain();s.buffer=b;f.type=kind==="clap"?"bandpass":"highpass";f.frequency.value=kind==="clap"?1500:6000;g2.gain.value=kind==="clap"?0.8:0.5;s.connect(f);f.connect(g2);g2.connect(c.destination);s.start(t0);}
function yay(){tone(523,0.15,"triangle",0);tone(659,0.15,"triangle",0.12);tone(784,0.25,"triangle",0.24);}
function oops(){tone(220,0.2,"square",0,0.08);}

/* ---------- Read aloud ---------- */
var VL={en:"en",fr:"fr",de:"de",lb:"lb"};
function voiceFor(){if(!window.speechSynthesis)return null;var vs=speechSynthesis.getVoices()||[];for(var i=0;i!==vs.length;i++){if(String(vs[i].lang).toLowerCase().indexOf(VL[lang])===0)return vs[i];}return null;}
function speak(text){if(!window.speechSynthesis)return;var v=voiceFor();if(!v)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=0.9;speechSynthesis.speak(u);}
function sayBtn(getText){if(!window.speechSynthesis)return null;var b=el("button",{type:"button","class":"say","aria-label":U("listen")},"🔊 "+esc(U("listen")));b.addEventListener("click",function(){var v=voiceFor();if(!v){b.textContent=U("noVoice");return;}speak(typeof getText==="function"?getText():getText);});return b;}

/* ---------- Activity framework ---------- */
function actBox(title,instr){var box=el("div",{"class":"act"});box.appendChild(el("h3",null,esc(title)));if(instr){var p=el("p",null,esc(instr));box.appendChild(p);}return box;}
function feedback(){return el("div",{"class":"fb","role":"status","aria-live":"polite"});}
function setFb(fb,ok,text){fb.className="fb "+(ok===true?"ok":ok===false?"bad":"");fb.textContent=text;}
function W(cfg,i){var k="w"+i;STATE[k]=STATE[k]||{};var f=WID[cfg.type];if(!f)return el("p",null,"?");return f(cfg,STATE[k]);}

var WID={};

/* Sort items into groups: tap an item, then tap a group */
WID.sort=function(c,st){
 var box=actBox(t(c.title)||U("sortT"),t(c.instr)||U("sortI"));
 st.placed=st.placed||{};var sel=null;
 var src=el("div",{"class":"chipsrc"});var bins=el("div",{"class":"bins"});var fb=feedback();
 var items=shuffle(c.items.map(function(x,i){return {x:x,i:i};}),c.seed||3);
 function draw(){
  src.innerHTML="";bins.innerHTML="";
  items.forEach(function(o){if(st.placed[o.i])return;var b=el("button",{type:"button","class":"item"+(sel===o.i?" sel":"")},(emo(o.x.l)||o.x.e?'<span class="e">'+(o.x.e||emo(o.x.l))+"</span>":"")+esc(t(o.x.l)));b.addEventListener("click",function(){sel=o.i;draw();});src.appendChild(b);});
  c.bins.forEach(function(bn){var b=el("button",{type:"button","class":"bin"});b.innerHTML='<span class="bh">'+(bn.e?'<span class="e">'+bn.e+"</span>":"")+esc(t(bn.l))+'</span><span class="in"></span>';
   var inn=b.querySelector(".in");items.forEach(function(o){if(st.placed[o.i]===bn.id)inn.appendChild(el("span",null,(o.x.e||emo(o.x.l)||"")+" "+esc(t(o.x.l))));});
   b.addEventListener("click",function(){if(sel==null){setFb(fb,null,U("pickFirst"));return;}var it=c.items[sel];if(it.bin===bn.id||it.bin==="*"){st.placed[sel]=bn.id;sel=null;yay();setFb(fb,true,t(it.why)||U("right"));}else{oops();b.classList.add("shake");setTimeout(function(){b.classList.remove("shake");},400);setFb(fb,false,t(it.hint)||U("tryAgain"));}draw();if(Object.keys(st.placed).length===c.items.length)setFb(fb,true,U("allSorted"));});
   bins.appendChild(b);});
 }
 draw();box.appendChild(src);box.appendChild(bins);box.appendChild(fb);
 var r=el("div",{"class":"row"});var reset=el("button",{type:"button","class":"btn"},esc(U("again")));reset.addEventListener("click",function(){st.placed={};sel=null;setFb(fb,null,"");draw();});r.appendChild(reset);box.appendChild(r);
 return box;
};

/* Multiple-choice questions, one at a time */
WID.quiz=function(c,st){
 var box=actBox(t(c.title)||U("quizT"),t(c.instr));
 st.q=st.q||0;st.score=st.score||0;st.ans=st.ans||{};
 var body=el("div");box.appendChild(body);
 function draw(){
  body.innerHTML="";
  if(st.q>=c.qs.length){body.appendChild(el("p",{"class":"fb ok"},esc(fill(U("quizDone"),{s:st.score,n:c.qs.length}))+' <span class="stars">'+"⭐".repeat(Math.max(1,Math.round(st.score/c.qs.length*3)))+"</span>"));var again=el("button",{type:"button","class":"btn"},esc(U("again")));again.addEventListener("click",function(){st.q=0;st.score=0;st.ans={};draw();if(c.onAnswer)c.onAnswer();});body.appendChild(again);return;}
  var q=c.qs[st.q];
  body.appendChild(el("div",{"class":"note"},esc(fill(U("qOf"),{a:st.q+1,b:c.qs.length}))));
  if(q.pic)body.appendChild(q.pic.indexOf("scene:")===0?sceneEl(q.pic.slice(6)):el("div",{"class":"qpic","aria-hidden":"true"},q.pic));
  var qp=el("p",null,"<b>"+esc(t(q.q))+"</b> ");var sb=sayBtn(function(){return t(q.q)+" "+q.o.map(t).join(", ");});if(sb)qp.appendChild(sb);body.appendChild(qp);
  var opts=el("div",{"class":"qopts"});var fb=feedback();var done=st.ans[st.q]!=null;
  var ord=q.o.map(function(_,i){return i;});if(!c.keep&&!q.keep){var hs=0,qs=String(t(q.q)||"")+st.q;for(var hi=0;hi!==qs.length;hi++){hs=(hs*31+qs.charCodeAt(hi))>>>0;}for(var oi=ord.length-1;oi>0;oi--){hs=(hs*1103515245+12345)>>>0;var oj=hs%(oi+1);var tmp=ord[oi];ord[oi]=ord[oj];ord[oj]=tmp;}}
  ord.forEach(function(i){var o=q.o[i];var b=el("button",{type:"button","class":"btn"},esc(t(o)));if(done){if(i===q.a)b.classList.add("right");else if(i===st.ans[st.q])b.classList.add("wrong");b.disabled=true;}
   b.addEventListener("click",function(){if(st.ans[st.q]!=null)return;st.ans[st.q]=i;if(i===q.a){st.score++;yay();}else oops();draw();if(c.onAnswer)c.onAnswer();});opts.appendChild(b);});
  body.appendChild(opts);body.appendChild(fb);
  if(done){setFb(fb,st.ans[st.q]===q.a,(st.ans[st.q]===q.a?U("right"):U("notQuite"))+(q.why?" "+t(q.why):""));var nx=el("button",{type:"button","class":"btn pri"},esc(U("next")));nx.addEventListener("click",function(){st.q++;draw();});body.appendChild(nx);}
 }
 draw();return box;
};

/* Put steps in the right order */
WID.order=function(c,st){
 var box=actBox(t(c.title)||U("orderT"),t(c.instr)||U("orderI"));
 st.picked=st.picked||[];
 var pool=shuffle(c.steps.map(function(s,i){return i;}),c.seed||5);
 var list=el("ol",{"class":"task"});var src=el("div",{"class":"chipsrc"});var fb=feedback();
 function draw(){
  list.innerHTML="";src.innerHTML="";
  st.picked.forEach(function(i){list.appendChild(el("li",null,(c.steps[i].e?c.steps[i].e+" ":"")+esc(t(c.steps[i].l||c.steps[i]))));});
  pool.forEach(function(i){if(st.picked.indexOf(i)>-1)return;var s=c.steps[i];var b=el("button",{type:"button","class":"item"},(s.e?'<span class="e">'+s.e+"</span>":"")+esc(t(s.l||s)));
   b.addEventListener("click",function(){var need=st.picked.length;if(i===need){st.picked.push(i);yay();setFb(fb,true,st.picked.length===c.steps.length?U("orderDone"):U("right"));}else{oops();b.classList.add("shake");setTimeout(function(){b.classList.remove("shake");},400);setFb(fb,false,U("notNext"));}draw();});src.appendChild(b);});
 }
 draw();box.appendChild(src);box.appendChild(list);box.appendChild(fb);
 var reset=el("button",{type:"button","class":"btn"},esc(U("again")));reset.addEventListener("click",function(){st.picked=[];setFb(fb,null,"");draw();});box.appendChild(reset);
 return box;
};

/* Match pairs: tap one on the left, then its partner on the right */
WID.match=function(c,st){
 var box=actBox(t(c.title)||U("matchT"),t(c.instr)||U("matchI"));
 st.done=st.done||{};var sel=null;var fb=feedback();
 var L=el("div",{"class":"chipsrc"}),R=el("div",{"class":"chipsrc"});
 var rorder=shuffle(c.pairs.map(function(p,i){return i;}),c.seed||11);
 function lab(x){return (x.e?'<span class="e">'+x.e+"</span>":"")+esc(t(x.l!=null?x.l:x));}
 function draw(){L.innerHTML="";R.innerHTML="";
  c.pairs.forEach(function(p,i){var b=el("button",{type:"button","class":"item"+(st.done[i]?" done":"")+(sel===i?" sel":"")},lab(p[0]));b.disabled=!!st.done[i];b.addEventListener("click",function(){sel=i;draw();});L.appendChild(b);});
  rorder.forEach(function(i){var p=c.pairs[i];var b=el("button",{type:"button","class":"item"+(st.done[i]?" done":"")},lab(p[1]));b.disabled=!!st.done[i];
   b.addEventListener("click",function(){if(sel==null){setFb(fb,null,U("pickFirst"));return;}if(sel===i){st.done[i]=1;sel=null;yay();setFb(fb,true,Object.keys(st.done).length===c.pairs.length?U("allMatched"):U("right"));if(p[1].say)speak(p[1].say);}else{oops();setFb(fb,false,U("tryAgain"));}draw();});R.appendChild(b);});
 }
 draw();box.appendChild(L);box.appendChild(el("div",{"class":"note"},"↕"));box.appendChild(R);box.appendChild(fb);
 var reset=el("button",{type:"button","class":"btn"},esc(U("again")));reset.addEventListener("click",function(){st.done={};sel=null;setFb(fb,null,"");draw();});box.appendChild(reset);
 return box;
};

/* Checklist */
WID.check=function(c,st){
 var box=actBox(t(c.title)||U("checkT"),t(c.instr));st.d=st.d||{};
 var ul=el("ul",{"class":"cans"});var fb=feedback();
 c.items.forEach(function(x,i){var lli=el("li");var b=el("button",{type:"button","aria-pressed":st.d[i]?"true":"false"},'<span class="tick">'+(st.d[i]?"✓":"")+"</span><span>"+esc(t(x))+"</span>");
  b.addEventListener("click",function(){st.d[i]=!st.d[i];b.setAttribute("aria-pressed",st.d[i]?"true":"false");b.querySelector(".tick").textContent=st.d[i]?"✓":"";var n=0;for(var k in st.d)if(st.d[k])n++;if(n===c.items.length){yay();setFb(fb,true,U("allDone"));}else setFb(fb,null,"");});lli.appendChild(b);ul.appendChild(lli);});
 box.appendChild(ul);box.appendChild(fb);return box;
};

/* Sentence builder */
WID.build=function(c,st){
 var box=actBox(t(c.title)||U("buildT"),t(c.instr)||U("buildI"));st.v=st.v||{};
 c.frames.forEach(function(fr,fi){
  var wrap=el("div",{"class":"card"});var out=el("p",{"class":"big"});
  function sentence(){var parts=t(fr.text).split(/(\{\d\})/);return parts.map(function(p){var m=/^\{(\d)\}$/.exec(p);if(!m)return esc(p);var v=st.v[fi+"_"+m[1]];return '<span class="fill">'+(v!=null?esc(t(fr.slots[+m[1]][v]&&fr.slots[+m[1]][v].l||fr.slots[+m[1]][v])):"…")+"</span>";}).join("");}
  function plain(){return out.textContent;}
  out.innerHTML=sentence();wrap.appendChild(out);
  fr.slots.forEach(function(opts,si){var r=el("div",{"class":"chipsrc"});opts.forEach(function(o,oi){var b=el("button",{type:"button","class":"item"+(st.v[fi+"_"+si]===oi?" sel":"")},(o.e?'<span class="e">'+o.e+"</span>":"")+esc(t(o.l||o)));b.addEventListener("click",function(){st.v[fi+"_"+si]=oi;out.innerHTML=sentence();[].forEach.call(r.children,function(x){x.classList.remove("sel");});b.classList.add("sel");});r.appendChild(b);});wrap.appendChild(r);});
  var sb=sayBtn(plain);if(sb)wrap.appendChild(sb);box.appendChild(wrap);
 });
 return box;
};

/* ---------- Pretend QR codes ---------- */
function qrSvg(seed){var n=21,s=seed*97+13,cells="";function rnd(){s=(s*9301+49297)%233280;return s/233280;}
 function finder(x,y){return '<rect x="'+x+'" y="'+y+'" width="7" height="7" fill="#000"/><rect x="'+(x+1)+'" y="'+(y+1)+'" width="5" height="5" fill="#fff"/><rect x="'+(x+2)+'" y="'+(y+2)+'" width="3" height="3" fill="#000"/>';}
 for(var y=0;y!==n;y++)for(var x=0;x!==n;x++){var inF=(x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12);if(!inF&&rnd()>0.52)cells+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>';}
 return '<svg class="qr" viewBox="-1 -1 23 23" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#000">'+cells+"</g>"+finder(0,0)+finder(14,0)+finder(0,14)+"</svg>";}
WID.qrhunt=function(c,st){
 var box=actBox(t(c.title)||U("qrT"),t(c.instr)||U("qrI"));st.open=st.open||{};var fb=feedback();var g=el("div",{"class":"qrgrid"});
 function draw(){g.innerHTML="";c.cards.forEach(function(cd,i){var b=el("button",{type:"button","class":"qrcard"+(st.open[i]?" open":"")});
  if(st.open[i])b.innerHTML='<span style="font-size:2rem">'+cd.e+"</span><b>"+esc(t(cd.title))+'</b><span class="note">'+esc(t(cd.fact))+"</span>";else b.innerHTML=qrSvg(i+1)+'<span class="note">'+esc(U("tapScan"))+"</span>";
  b.addEventListener("click",function(){if(st.open[i])return;b.innerHTML='<span style="font-size:2rem">📷</span><span>'+esc(U("scanning"))+"</span>";setTimeout(function(){st.open[i]=1;if(cd.cls){yay();setFb(fb,true,U("qrFound"));}else tone(880,0.1);draw();},700);});g.appendChild(b);});}
 draw();box.appendChild(g);box.appendChild(fb);
 var reset=el("button",{type:"button","class":"btn"},esc(U("again")));reset.addEventListener("click",function(){st.open={};setFb(fb,null,"");draw();});box.appendChild(reset);
 return box;
};

/* ---------- Bee-Bot ---------- */
var DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
var ARW={F:"⬆️",B:"⬇️",L:"↶",R:"↷"};
WID.beebot=function(c,st){
 var box=actBox(t(c.title)||U("beeT"),t(c.instr));
 st.ch=st.ch||0;st.prog=st.prog||null;
 var gridWrap=el("div");var progEl=el("div",{"class":"prog","aria-label":U("program")});var fb=feedback();var info=el("p");
 var running=false,pred=null;
 function ch(){return c.challenges[st.ch];}
 function startProg(){var h=ch();if(h.mode==="debug")return (h.given||[]).slice();return [];}
 if(!st.prog)st.prog=startProg();
 var places=c.places||[],obs=(c.obstacles||[]).concat(ch().obstacles||[]);
 function placeAt(x,y){for(var i=0;i!==places.length;i++)if(places[i].x===x&&places[i].y===y)return places[i];return null;}
 function obsAt(x,y){var o=(c.obstacles||[]).concat(ch().obstacles||[]);for(var i=0;i!==o.length;i++)if(o[i].x===x&&o[i].y===y)return o[i];return null;}
 var bot={x:0,y:0,d:0},path={};
 function resetBot(){var s=ch().start;bot={x:s[0],y:s[1],d:s[2]||0};path={};}
 function cmdLabel(k){if(c.lb){var m={F:"virun",B:"zréck",L:"lénks",R:"riets"};return ARW[k]+" "+m[k];}return ARW[k];}
 function drawGrid(){gridWrap.innerHTML="";var g=el("div",{"class":"grid",style:"grid-template-columns:repeat("+c.w+",auto)"});var goal=ch().goal;
  for(var y=0;y!==c.h;y++)for(var x=0;x!==c.w;x++){var cl="cell";var p=placeAt(x,y),o=obsAt(x,y);if(goal&&goal[0]===x&&goal[1]===y)cl+=" goal";if(o)cl+=" obs";if(path[x+","+y])cl+=" path";if(pred&&pred[0]===x&&pred[1]===y)cl+=" pred";
   var cell=el("div",{"class":cl,"data-x":x,"data-y":y});var lab="";if(o)lab=(o.e||"")+(o.l?"<small>"+esc(t(o.l))+"</small>":"");else if(p)lab=(p.e||"")+(p.l?"<small>"+esc(t(p.l))+"</small>":"");else if(goal&&goal[0]===x&&goal[1]===y)lab="⭐";cell.innerHTML=lab;
   if(bot.x===x&&bot.y===y){cell.appendChild(el("span",{"class":"bot","style":"transform:rotate("+(bot.d*90)+"deg)","aria-label":U("robot")},c.bot||"🐝"));}
   if(ch().mode==="predict")cell.addEventListener("click",(function(xx,yy){return function(){if(running)return;pred=[xx,yy];drawGrid();setFb(fb,null,U("predictSet"));goBtn.disabled=false;};})(x,y));
   g.appendChild(cell);}
  gridWrap.appendChild(g);}
 function drawProg(cur){progEl.innerHTML="";if(!st.prog.length)progEl.appendChild(el("span",{"class":"note"},esc(U("progEmpty"))));
  st.prog.forEach(function(k,i){var b=el("button",{type:"button","class":"pc"+(cur===i?" cur":""),"aria-label":U("cmd_"+k)},c.lb?esc(cmdLabel(k)):ARW[k]);
   b.addEventListener("click",function(){if(running)return;if(ch().mode==="debug"){var order=["F","B","L","R"];st.prog[i]=order[(order.indexOf(k)+1)%4];}else st.prog.splice(i,1);drawProg();});progEl.appendChild(b);});}
 var pad=el("div",{"class":"row"});
 var goBtn=el("button",{type:"button","class":"btn pri"},"GO ▶");
 function drawPad(){pad.innerHTML="";var h=ch();
  if(h.mode==="cards"){(h.cards||[]).forEach(function(k,i){var used=st.prog.filter(function(x){return x===k;}).length,avail=h.cards.filter(function(x){return x===k;}).length;var b=el("button",{type:"button","class":"btn"},esc(cmdLabel(k)));b.disabled=used>=avail;b.addEventListener("click",function(){st.prog.push(k);drawProg();drawPad();});pad.appendChild(b);});}
  else{(c.cmds||["F","B","L","R"]).forEach(function(k){var b=el("button",{type:"button","class":"btn","aria-label":U("cmd_"+k)},esc(cmdLabel(k)));b.addEventListener("click",function(){if(running)return;st.prog.push(k);drawProg();});pad.appendChild(b);});}
  goBtn.disabled=h.mode==="predict"&&!pred;pad.appendChild(goBtn);
  var clr=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));clr.addEventListener("click",function(){if(running)return;st.prog=startProg();pred=null;resetBot();drawAll();setFb(fb,null,"");});pad.appendChild(clr);}
 function drawAll(){var h=ch();info.innerHTML="<b>"+esc(fill(U("challengeN"),{a:st.ch+1,b:c.challenges.length}))+"</b> "+esc(t(h.text));drawGrid();drawProg();drawPad();}
 goBtn.addEventListener("click",function(){if(running||!st.prog.length)return;running=true;resetBot();path[bot.x+","+bot.y]=1;var i=0;var h=ch();
  function step(){if(i>=st.prog.length){running=false;drawProg();finish();return;}var k=st.prog[i];drawProg(i);
   if(k==="L")bot.d=(bot.d+3)%4;else if(k==="R")bot.d=(bot.d+1)%4;else{var dv=DIRS[bot.d],m=k==="F"?1:-1,nx=bot.x+dv[0]*m,ny=bot.y+dv[1]*m;
    if(nx<0||ny<0||nx>=c.w||ny>=c.h||obsAt(nx,ny)){oops();drawGrid();running=false;drawProg(i);setFb(fb,false,obsAt(nx,ny)?U("bumped"):U("edge"));return;}bot.x=nx;bot.y=ny;path[nx+","+ny]=1;}
   tone(k==="F"||k==="B"?660:520,0.08,"sine");drawGrid();i++;setTimeout(step,450);}
  function finish(){var g=h.goal;var at=g&&bot.x===g[0]&&bot.y===g[1];var msg="";
   if(h.mode==="predict"&&pred){msg=(pred[0]===bot.x&&pred[1]===bot.y)?U("predictRight"):U("predictWrong");}
   if(g){if(at){yay();setFb(fb,true,(msg?msg+" ":"")+U("beeGoal"));}else{setFb(fb,false,(msg?msg+" ":"")+U("beeMiss"));}}else setFb(fb,true,msg||U("beeDone"));}
  setTimeout(step,250);});
 var nav=el("div",{"class":"row"});
 function mk(lbl,d){var b=el("button",{type:"button","class":"btn"},esc(lbl));b.addEventListener("click",function(){if(running)return;var n=st.ch+d;if(n<0||n>=c.challenges.length)return;st.ch=n;st.prog=startProg();pred=null;resetBot();setFb(fb,null,"");drawAll();});return b;}
 if(c.challenges.length>1){nav.appendChild(mk("◀ "+U("prevCh"),-1));nav.appendChild(mk(U("nextCh")+" ▶",1));}
 resetBot();drawAll();
 box.appendChild(info);box.appendChild(gridWrap);box.appendChild(el("h3",null,esc(U("program"))));box.appendChild(progEl);box.appendChild(pad);box.appendChild(fb);box.appendChild(nav);
 if(c.key){var k=el("p",{"class":"note"},esc(U("beeKey")));box.appendChild(k);}
 return box;
};

/* ---------- Seesaw-style studio: text, shapes and backgrounds ---------- */
var COLS=["#111111","#d62828","#f77f00","#fcbf49","#2a9d8f","#1d4ed8","#7b2cbf","#ffffff"];
var BGS=["#ffffff","#fde2e4","#e2f0cb","#cde7ff","#fff1b8","#2b2d42"];
var FONTS=["system-ui,sans-serif","Georgia,serif","'Comic Sans MS','Chalkboard SE',cursive","'Courier New',monospace"];
var SHAPES={circle:'<svg viewBox="0 0 10 10" width="100%" height="100%"><circle cx="5" cy="5" r="4.8" fill="C"/></svg>',square:'<svg viewBox="0 0 10 10" width="100%" height="100%"><rect x="0.2" y="0.2" width="9.6" height="9.6" fill="C"/></svg>',triangle:'<svg viewBox="0 0 10 10" width="100%" height="100%"><polygon points="5,0.3 9.8,9.7 0.2,9.7" fill="C"/></svg>',star:'<svg viewBox="0 0 10 10" width="100%" height="100%"><polygon points="5,0.3 6.2,3.7 9.8,3.8 6.9,6 8,9.6 5,7.5 2,9.6 3.1,6 0.2,3.8 3.8,3.7" fill="C"/></svg>',bubble:'<svg viewBox="0 0 10 10" width="100%" height="100%"><path d="M1 1h8v6H4l-2 2V7H1z" fill="C"/></svg>'};
WID.studio=function(c,st){
 var box=actBox(t(c.title)||U("studioT"),t(c.instr));
 if(!st.els){st.els=(c.start||[]).map(function(e){return JSON.parse(JSON.stringify(e));});st.bg=c.bg||"#ffffff";st.flags={};st.colsUsed={};st.sel=null;}
 var stage=el("div",{"class":"stage","aria-label":U("canvas")});var tools=el("div");var chk=el("ul",{"class":"chk"});var fb=feedback();
 function flag(k){if(!st.flags[k]){st.flags[k]=1;yay();}drawChk();}
 function evalFlags(){st.els.forEach(function(e){if(e.k==="text"){if(e.s>=40)st.flags.textBig=1;if(e.s<=16)st.flags.textSmall=1;if(e.f>0)st.flags.font=1;}if(e.k==="shape"){if(e.w>=80)st.flags.shapeBig=1;if(e.c!=="#111111"&&e.c!==e.c0)st.flags.shapeColour=1;}if(e.hidden&&e.c.toLowerCase()!==st.bg.toLowerCase())st.flags.reveal=1;});
  var n=0;st.els.forEach(function(e){if(e.k==="shape"&&!e.hidden)n++;});if(n>=3)st.flags.shape3=1;if(n>=1)st.flags.shape1=1;
  var cu=0;for(var k in st.colsUsed)cu++;if(cu>=2)st.flags.twoColours=1;if(st.bg!==(c.bg||"#ffffff"))st.flags.bg=1;
  var hasText=st.els.some(function(e){return e.k==="text";});if(hasText)st.flags.text=1;}
 function drawChk(){chk.innerHTML="";var all=true;(c.goals||[]).forEach(function(g){var d=!!st.flags[g.id];if(!d)all=false;chk.appendChild(el("li",{"class":d?"done":""},'<span class="tick">'+(d?"✓":"")+"</span>"+esc(t(g.l))));});if(all&&(c.goals||[]).length)setFb(fb,true,U("allDone"));}
 function drawStage(){stage.innerHTML="";stage.style.background=st.bg;var W0=stage.clientWidth||480;
  st.els.forEach(function(e,i){var d;if(e.k==="text"){d=el("div",{"class":"el"+(st.sel===i?" on":""),tabindex:"0"},esc(e.t));d.style.fontSize=(e.s*W0/480)+"px";d.style.fontFamily=FONTS[e.f];d.style.color=e.c;}
   else{d=el("div",{"class":"el"+(st.sel===i?" on":""),tabindex:"0"},(e.emoji?'<span style="font-size:'+(e.w*W0/480*0.85)+'px">'+e.emoji+"</span>":SHAPES[e.sh].replace("C",e.c)));d.style.width=(e.w*W0/480)+"px";d.style.height=(e.w*W0/480)+"px";}
   d.style.left=(e.x/480*100)+"%";d.style.top=(e.y/300*100)+"%";
   d.addEventListener("pointerdown",function(ev){st.sel=i;drawStage();drawTools();var r=stage.getBoundingClientRect();var sx=ev.clientX,sy=ev.clientY,ox=e.x,oy=e.y;
    function mv(m){e.x=Math.max(-20,Math.min(470,ox+(m.clientX-sx)/r.width*480));e.y=Math.max(-20,Math.min(290,oy+(m.clientY-sy)/r.height*300));var n=stage.children[i];if(n){n.style.left=(e.x/480*100)+"%";n.style.top=(e.y/300*100)+"%";}}
    function up(){window.removeEventListener("pointermove",mv);window.removeEventListener("pointerup",up);}
    window.addEventListener("pointermove",mv);window.addEventListener("pointerup",up);ev.preventDefault();});
   stage.appendChild(d);});}
 function selected(){return st.sel!=null?st.els[st.sel]:null;}
 function drawTools(){tools.innerHTML="";var tl=c.tools||["text","shapes","bg"];
  if(tl.indexOf("text")>-1){var r=el("div",{"class":"row"});var inp=el("input",{type:"text","aria-label":U("typeHere"),placeholder:U("typeHere"),maxlength:"30",style:"font:inherit;padding:8px;border-radius:8px;border:1px solid #8a99a8;min-width:180px"});
   var add=el("button",{type:"button","class":"btn pri"},"✏️ "+esc(U("addText")));add.addEventListener("click",function(){var v=inp.value.trim();if(!v)return;st.els.push({k:"text",t:v,s:24,f:0,c:"#111111",x:40,y:40+st.els.length*18%200});st.sel=st.els.length-1;inp.value="";evalFlags();drawStage();drawTools();drawChk();});
   r.appendChild(inp);r.appendChild(add);tools.appendChild(r);}
  if(tl.indexOf("shapes")>-1){var r2=el("div",{"class":"row"});r2.appendChild(el("span",{"class":"lbl"},esc(U("addShape"))+":"));Object.keys(SHAPES).forEach(function(k){if(k==="bubble"&&!c.bubble)return;var b=el("button",{type:"button","class":"btn","aria-label":U("sh_"+k),title:U("sh_"+k)},'<span style="display:inline-block;width:22px;height:22px">'+SHAPES[k].replace("C","#1d4ed8")+"</span>");b.addEventListener("click",function(){st.els.push({k:"shape",sh:k,c:"#1d4ed8",c0:"#1d4ed8",w:56,x:60+st.els.length*30%320,y:80});st.sel=st.els.length-1;evalFlags();drawStage();drawTools();drawChk();});r2.appendChild(b);});
   (c.stickers||[]).forEach(function(sx){var b=el("button",{type:"button","class":"btn"},sx);b.addEventListener("click",function(){st.els.push({k:"shape",emoji:sx,c:"#111111",c0:"#111111",w:70,x:180,y:90});st.sel=st.els.length-1;drawStage();drawTools();});r2.appendChild(b);});tools.appendChild(r2);}
  var s=selected();
  if(s){var r3=el("div",{"class":"row"});r3.appendChild(el("span",{"class":"lbl"},esc(U("selected"))+":"));
   var big=el("button",{type:"button","class":"btn"},"➕ "+esc(U("bigger")));big.addEventListener("click",function(){if(s.k==="text")s.s=Math.min(64,s.s+6);else s.w=Math.min(160,s.w+12);evalFlags();drawStage();drawChk();});
   var sm=el("button",{type:"button","class":"btn"},"➖ "+esc(U("smaller")));sm.addEventListener("click",function(){if(s.k==="text")s.s=Math.max(10,s.s-6);else s.w=Math.max(20,s.w-12);evalFlags();drawStage();drawChk();});
   r3.appendChild(big);r3.appendChild(sm);
   if(s.k==="text"){var fo=el("button",{type:"button","class":"btn"},"Aa "+esc(U("font")));fo.addEventListener("click",function(){s.f=(s.f+1)%FONTS.length;evalFlags();drawStage();drawChk();});r3.appendChild(fo);}
   var del=el("button",{type:"button","class":"btn"},"🗑 "+esc(U("remove")));del.addEventListener("click",function(){st.els.splice(st.sel,1);st.sel=null;evalFlags();drawStage();drawTools();drawChk();});r3.appendChild(del);
   tools.appendChild(r3);
   if(!s.emoji){var r4=el("div",{"class":"row"});r4.appendChild(el("span",{"class":"lbl"},esc(U("colour"))+":"));COLS.forEach(function(col){var b=el("button",{type:"button","class":"sw","aria-label":col,style:"background:"+col,"aria-pressed":s.c===col?"true":"false"});b.addEventListener("click",function(){s.c=col;st.colsUsed[col]=1;evalFlags();drawStage();drawTools();drawChk();});r4.appendChild(b);});tools.appendChild(r4);}}
  if(tl.indexOf("bg")>-1){var r5=el("div",{"class":"row"});r5.appendChild(el("span",{"class":"lbl"},esc(U("background"))+":"));BGS.forEach(function(col){var b=el("button",{type:"button","class":"sw","aria-label":col,style:"background:"+col,"aria-pressed":st.bg===col?"true":"false"});b.addEventListener("click",function(){st.bg=col;evalFlags();drawStage();drawTools();drawChk();if(st.flags.reveal&&c.revealMsg)setFb(fb,true,t(c.revealMsg));});r5.appendChild(b);});tools.appendChild(r5);}
  var r6=el("div",{"class":"row"});var rs=el("button",{type:"button","class":"btn"},esc(U("startOver")));rs.addEventListener("click",function(){st.els=null;var nb=WID.studio(c,st);box.parentNode.replaceChild(nb,box);});r6.appendChild(rs);tools.appendChild(r6);
 }
 box.appendChild(stage);box.appendChild(tools);if((c.goals||[]).length){box.appendChild(el("h3",null,esc(U("challenges"))));box.appendChild(chk);}box.appendChild(fb);
 setTimeout(function(){drawStage();},0);window.addEventListener("resize",drawStage);
 evalFlags();drawTools();drawChk();
 return box;
};

/* ---------- Simple drawn scenes for the photography unit ---------- */
var SC={};
SC.sky='<rect width="480" height="300" fill="#bfe3ff"/>';
SC.grass='<rect y="210" width="480" height="90" fill="#7cc576"/>';
SC.sun='<circle cx="410" cy="60" r="30" fill="#ffd23f"/>';
SC.tree=function(x){return '<rect x="'+(x-6)+'" y="160" width="12" height="55" fill="#8b5a2b"/><circle cx="'+x+'" cy="150" r="30" fill="#2e8b57"/>';};
SC.child=function(x,y,s,shirt){s=s||1;shirt=shirt||"#e63946";return '<g transform="translate('+x+','+y+') scale('+s+')"><circle cx="0" cy="-60" r="16" fill="#f1c27d"/><path d="M-16 -66 q16 -20 32 0" fill="#5a3825"/><circle cx="-5" cy="-62" r="2" fill="#222"/><circle cx="5" cy="-62" r="2" fill="#222"/><path d="M-5 -54 q5 4 10 0" stroke="#222" fill="none"/><rect x="-14" y="-44" width="28" height="36" rx="6" fill="'+shirt+'"/><rect x="-12" y="-8" width="10" height="30" fill="#264653"/><rect x="2" y="-8" width="10" height="30" fill="#264653"/></g>';};
SC.tower='<rect x="215" y="40" width="50" height="175" fill="#c9b79c"/><polygon points="205,40 275,40 240,5" fill="#a0522d"/><rect x="232" y="70" width="16" height="22" fill="#4a4e69"/><rect x="232" y="120" width="16" height="22" fill="#4a4e69"/><rect x="230" y="180" width="20" height="35" fill="#6b4226"/>';
SC.hills='<path d="M0 220 Q120 150 240 215 T480 200 V300 H0Z" fill="#5fa85a"/>';
SC.lego='<g transform="translate(240,170)"><rect x="-22" y="-80" width="44" height="40" rx="8" fill="#ffd23f"/><rect x="-8" y="-92" width="16" height="12" fill="#ffd23f"/><circle cx="-8" cy="-62" r="3" fill="#222"/><circle cx="8" cy="-62" r="3" fill="#222"/><path d="M-8 -52 q8 6 16 0" stroke="#222" stroke-width="2" fill="none"/><rect x="-28" y="-40" width="56" height="44" fill="#d62828"/><rect x="-26" y="4" width="24" height="36" fill="#1d4ed8"/><rect x="2" y="4" width="24" height="36" fill="#1d4ed8"/></g>';
SC.pencils='<g transform="translate(150,130)">'+["#d62828","#f77f00","#fcbf49","#2a9d8f","#1d4ed8","#7b2cbf"].map(function(c,i){return '<g transform="translate('+(i*30)+',0) rotate('+((i-2.5)*6)+')"><rect x="0" y="0" width="18" height="120" fill="'+c+'"/><polygon points="0,120 18,120 9,145" fill="#f1c27d"/><polygon points="6,136 12,136 9,145" fill="'+c+'"/></g>';}).join("")+"</g>";
SC.beach='<rect width="480" height="300" fill="#bfe3ff"/><rect y="150" width="480" height="70" fill="#3a86ff"/><rect y="220" width="480" height="80" fill="#f4d58d"/>';
function scene(k){var b;switch(k){
 case "park":b=SC.sky+SC.sun+SC.hills+SC.tree(80)+SC.tree(170)+SC.tree(380)+SC.child(290,240,0.9,"#e63946");break;
 case "person":b=SC.sky+SC.grass+SC.tree(70)+SC.child(240,250,1.6,"#2a9d8f");break;
 case "tower":b=SC.sky+SC.grass+SC.tower+SC.tree(120)+SC.tree(360);break;
 case "group":b=SC.sky+SC.grass+SC.child(110,250,1.1,"#e63946")+SC.child(190,250,1.1,"#2a9d8f")+SC.child(270,250,1.1,"#f77f00")+SC.child(350,250,1.1,"#7b2cbf");break;
 case "lego":b='<rect width="480" height="300" fill="#f2efe9"/><rect y="215" width="480" height="85" fill="#d9cbb5"/>'+SC.lego;break;
 case "pencils":b='<rect width="480" height="300" fill="#fafafa"/>'+SC.pencils;break;
 case "cut":b=SC.sky+SC.grass+'<g transform="translate(0,-95)">'+SC.child(240,250,2.1,"#2a9d8f")+"</g>";break;
 case "clutter":b=SC.sky+SC.grass+SC.child(240,250,1.2,"#2a9d8f")+'<g stroke="#333" stroke-width="3"><line x1="0" y1="70" x2="480" y2="120"/><line x1="0" y1="90" x2="480" y2="140"/></g><rect x="300" y="120" width="12" height="160" fill="#555"/>'+SC.tree(150)+SC.tree(330)+'<rect x="20" y="200" width="70" height="50" fill="#ff006e"/>';break;
 case "blur":b='<g filter="url(#bl)">'+SC.sky+SC.grass+SC.tree(120)+SC.child(260,250,1.3,"#e63946")+"</g>";break;
 case "close":b=SC.sky+'<g transform="translate(240,520) scale(5.2)">'+SC.child(0,0,1,"#7b2cbf").replace('translate(0,0)','')+"</g>";break;
 case "dark":b='<rect width="480" height="300" fill="#1b1b1b"/><g opacity="0.25">'+SC.hills+SC.tree(200)+"</g>";break;
 case "snowbeach":b=SC.beach+'<circle cx="300" cy="235" r="30" fill="#fff"/><circle cx="300" cy="190" r="22" fill="#fff"/><circle cx="293" cy="186" r="2.5" fill="#222"/><circle cx="307" cy="186" r="2.5" fill="#222"/><polygon points="300,192 318,195 300,197" fill="#f77f00"/>'+SC.sun;break;
 case "purple":b=SC.sky+SC.grass+'<g transform="translate(240,200)"><ellipse cx="0" cy="0" rx="90" ry="55" fill="#9b5de5"/><circle cx="-85" cy="-30" r="38" fill="#9b5de5"/><path d="M-115 -20 q-20 40 -5 70" stroke="#9b5de5" stroke-width="14" fill="none"/><rect x="-60" y="40" width="22" height="45" fill="#9b5de5"/><rect x="40" y="40" width="22" height="45" fill="#9b5de5"/><circle cx="-95" cy="-40" r="4" fill="#222"/></g>';break;
 case "twosuns":b=SC.sky+SC.hills+'<circle cx="90" cy="60" r="28" fill="#ffd23f"/><circle cx="390" cy="60" r="28" fill="#ffd23f"/>'+SC.tree(240);break;
 case "giantcat":b=SC.sky+SC.grass+'<rect x="60" y="150" width="60" height="65" fill="#c9b79c"/><polygon points="55,150 125,150 90,120" fill="#a0522d"/><g transform="translate(300,190) scale(2.2)"><ellipse cx="0" cy="10" rx="30" ry="22" fill="#f4a261"/><circle cx="-24" cy="-12" r="16" fill="#f4a261"/><polygon points="-36,-22 -30,-40 -22,-26" fill="#f4a261"/><polygon points="-22,-26 -14,-40 -10,-22" fill="#f4a261"/><circle cx="-29" cy="-14" r="2" fill="#222"/><circle cx="-19" cy="-14" r="2" fill="#222"/></g>';break;
 case "real":b=SC.sky+SC.sun+SC.hills+SC.tree(100)+SC.tree(380)+SC.child(240,250,1,"#2a9d8f");break;
 default:b=SC.sky+SC.grass;}
 return '<svg viewBox="0 0 480 300" class="scene" role="img" aria-label="'+esc(k)+'"><defs><filter id="bl"><feGaussianBlur stdDeviation="5"/></filter></defs>'+b+"</svg>";}
function sceneEl(k){var d=el("div");d.innerHTML=scene(k);return d;}

/* Photo activities */
WID.photo=function(c,st){
 var box=actBox(t(c.title),t(c.instr));var fb=feedback();
 if(c.mode==="frame"){ /* move and zoom a viewfinder, then take the photo */
  st.f=st.f||JSON.parse(JSON.stringify(c.f0||{x:40,y:30,w:200}));var tg=c.target; /* target box x,y,w,h in scene units */
  var wrap=el("div",{style:"position:relative;max-width:480px"});wrap.innerHTML=scene(c.scene);
  var vf=el("div",{style:"position:absolute;border:3px solid #fff;box-shadow:0 0 0 2000px rgba(0,0,0,.45);pointer-events:none;border-radius:4px"});wrap.style.overflow="hidden";wrap.appendChild(vf);
  var asp=c.portrait?1.33:0.75;
  function drawVf(){vf.style.left=(st.f.x/480*100)+"%";vf.style.top=(st.f.y/300*100)+"%";vf.style.width=(st.f.w/480*100)+"%";vf.style.height=(st.f.w*asp/300*100)+"%";}
  drawVf();box.appendChild(wrap);
  var r=el("div",{"class":"row"});[["⬅",-20,0,0],["➡",20,0,0],["⬆",0,-20,0],["⬇",0,20,0],["➕",0,0,-30],["➖",0,0,30]].forEach(function(a){var b=el("button",{type:"button","class":"btn"},a[0]);b.addEventListener("click",function(){st.f.x+=a[1];st.f.y+=a[2];if(a[3]){var nw=Math.max(80,Math.min(470,st.f.w+a[3]));st.f.x-=(nw-st.f.w)/2;st.f.y-=(nw-st.f.w)*asp/2;st.f.w=nw;}st.f.x=Math.max(0,Math.min(480-st.f.w,st.f.x));st.f.y=Math.max(0,Math.min(300-st.f.w*asp,st.f.y));drawVf();});r.appendChild(b);});
  var shot=el("button",{type:"button","class":"btn pri"},"📸 "+esc(U("takePhoto")));
  var out=el("div",{"class":"row"});
  shot.addEventListener("click",function(){var f=st.f,h=f.w*asp;tone(1200,0.05,"square");
   var inside=tg.x>=f.x&&tg.y>=f.y&&tg.x+tg.w<=f.x+f.w&&tg.y+tg.h<=f.y+h;var fillr=(tg.w*tg.h)/(f.w*h);
   var svg='<svg viewBox="'+f.x+" "+f.y+" "+f.w+" "+h+'" style="width:'+(asp>1?120:180)+'px;border:6px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)">'+scene(c.scene).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"")+"</svg>";
   out.innerHTML=svg;
   if(!inside){oops();setFb(fb,false,U("frameCut"));}else if(fillr<0.25){setFb(fb,false,U("frameSmall"));}else{yay();setFb(fb,true,U("frameGood"));}});
  r.appendChild(shot);box.appendChild(r);box.appendChild(out);box.appendChild(fb);return box;}
 if(c.mode==="light"){ /* light a toy figure with a torch */
  st.l=st.l||{room:20,torch:"none"};var pv=el("div",{style:"max-width:480px"});
  function drawL(){var b=0.25+st.l.room/100*0.75;var tb={none:0,front:0.45,top:0.3,left:0.25,right:0.25,back:0.05}[st.l.torch];var br=Math.min(1.4,b+tb);
   var sh={none:"",front:"",top:'<ellipse cx="240" cy="215" rx="50" ry="8" fill="rgba(0,0,0,.35)"/>',left:'<ellipse cx="300" cy="212" rx="60" ry="8" fill="rgba(0,0,0,.35)"/>',right:'<ellipse cx="180" cy="212" rx="60" ry="8" fill="rgba(0,0,0,.35)"/>',back:'<rect x="200" y="80" width="80" height="140" fill="rgba(0,0,0,.35)"/>'}[st.l.torch];
   pv.innerHTML=scene("lego").replace("</svg>",sh+"</svg>");pv.firstChild.style.filter="brightness("+br.toFixed(2)+")";st.l.br=br;}
  drawL();box.appendChild(pv);
  var r1=el("div",{"class":"row"});r1.appendChild(el("label",{"class":"lbl","for":"y2room"},"💡 "+esc(U("roomLight"))));var sl=el("input",{type:"range",min:"0",max:"100",value:String(st.l.room),id:"y2room","class":"slider"});sl.addEventListener("input",function(){st.l.room=+sl.value;drawL();});r1.appendChild(sl);box.appendChild(r1);
  var r2=el("div",{"class":"row"});r2.appendChild(el("span",{"class":"lbl"},"🔦 "+esc(U("torch"))+":"));["none","front","top","left","right","back"].forEach(function(p){var b=el("button",{type:"button","class":"btn","aria-pressed":st.l.torch===p?"true":"false"},esc(U("tp_"+p)));b.addEventListener("click",function(){st.l.torch=p;drawL();[].forEach.call(r2.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");});r2.appendChild(b);});box.appendChild(r2);
  var shot=el("button",{type:"button","class":"btn pri"},"📸 "+esc(U("takePhoto")));shot.addEventListener("click",function(){tone(1200,0.05,"square");var b=st.l.br;if(b<0.6)setFb(fb,false,U("tooDark"));else if(b>1.25)setFb(fb,false,U("tooBright"));else if(st.l.torch==="back")setFb(fb,false,U("backLit"));else{yay();setFb(fb,true,U("lightGood"));}});box.appendChild(shot);box.appendChild(fb);return box;}
 if(c.mode==="edit"){ /* filters and adjust tools */
  st.e=st.e||{b:100,s:100,w:0,g:0,f:"none"};var pv=el("div",{style:"max-width:480px"});pv.innerHTML=scene(c.scene||"park");var img=pv.firstChild;var orig=el("div",{style:"max-width:220px"});orig.innerHTML=scene(c.scene||"park");
  var FIL={none:"",bw:"grayscale(1)",warm:"sepia(.6) saturate(1.4)",cool:"hue-rotate(180deg) saturate(.8)",pop:"saturate(2) contrast(1.2)",night:"brightness(.45) hue-rotate(200deg)"};
  function apply(){var e=st.e;img.style.filter="brightness("+e.b/100+") saturate("+e.s/100+") sepia("+e.w/100+") grayscale("+e.g/100+") "+FIL[e.f];}
  apply();box.appendChild(pv);
  var fr=el("div",{"class":"row"});fr.appendChild(el("span",{"class":"lbl"},esc(U("filters"))+":"));Object.keys(FIL).forEach(function(k){var b=el("button",{type:"button","class":"btn","aria-pressed":st.e.f===k?"true":"false"},esc(U("fl_"+k)));b.addEventListener("click",function(){st.e.f=k;apply();[].forEach.call(fr.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");st.changed=1;});fr.appendChild(b);});box.appendChild(fr);
  [["b","adjBright",30,170],["s","adjColour",0,250],["w","adjWarm",0,100]].forEach(function(a){var r=el("div",{"class":"row"});var id="y2adj"+a[0];r.appendChild(el("label",{"class":"lbl","for":id},esc(U(a[1]))));var s=el("input",{type:"range",min:String(a[2]),max:String(a[3]),value:String(st.e[a[0]]),id:id,"class":"slider"});s.addEventListener("input",function(){st.e[a[0]]=+s.value;apply();st.changed=1;});r.appendChild(s);box.appendChild(r);});
  var r2=el("div",{"class":"row"});var cmp=el("button",{type:"button","class":"btn"},esc(U("compare")));var shown=false;cmp.addEventListener("click",function(){shown=!shown;if(shown)r2.appendChild(orig);else if(orig.parentNode)orig.parentNode.removeChild(orig);});var rs=el("button",{type:"button","class":"btn"},esc(U("undoAll")));rs.addEventListener("click",function(){st.e={b:100,s:100,w:0,g:0,f:"none"};var nb=WID.photo(c,st);box.parentNode.replaceChild(nb,box);});r2.appendChild(cmp);r2.appendChild(rs);box.appendChild(r2);
  if(c.goals){var gl=el("ul",{"class":"learn"});c.goals.forEach(function(g){gl.appendChild(el("li",null,esc(t(g))));});box.appendChild(el("h3",null,esc(U("tryThese"))));box.appendChild(gl);}
  return box;}
 if(c.mode==="orient"){ /* portrait or landscape viewfinder */
  st.o=st.o||{i:0,ans:{}};var it=c.items;var holder=el("div");box.appendChild(holder);
  function drawO(){holder.innerHTML="";var x=it[st.o.i];holder.appendChild(el("p",null,"<b>"+esc(t(x.q))+"</b>"));
   var wrap=el("div",{"class":"row"});["portrait","landscape"].forEach(function(o){var w=o==="portrait"?150:260,h=o==="portrait"?200:150;var box2=el("div",{style:"text-align:center"});
    var vb=x.vb[o];box2.innerHTML='<svg viewBox="'+vb+'" style="width:'+w+"px;height:"+h+'px;border:8px solid #222;border-radius:14px;background:#fff">'+scene(x.scene).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"")+"</svg>";
    var b=el("button",{type:"button","class":"btn"+(st.o.ans[st.o.i]===o?" sel":"")},esc(U(o)));b.addEventListener("click",function(){st.o.ans[st.o.i]=o;if(o===x.best){yay();setFb(fb,true,U("right")+" "+t(x.why));}else{setFb(fb,false,t(x.why));}drawO();});box2.appendChild(el("br"));box2.appendChild(b);wrap.appendChild(box2);});
   holder.appendChild(wrap);holder.appendChild(fb);var nav=el("div",{"class":"row"});var nx=el("button",{type:"button","class":"btn pri"},esc(U("next")));nx.addEventListener("click",function(){st.o.i=(st.o.i+1)%it.length;setFb(fb,null,"");drawO();});nav.appendChild(nx);holder.appendChild(nav);}
  drawO();return box;}
 return box;
};

/* ---------- ScratchJr-style programming ---------- */
var BG={plain:"#ffffff",space:"linear-gradient(#0b1026,#2b2d6e)",jungle:"linear-gradient(#a8e6a3,#2e8b57)",sea:"linear-gradient(#9be7ff,#0066a6)",city:"linear-gradient(#ffd6a5,#8d99ae)",moon:"radial-gradient(circle at 80% 20%,#fff 0 6%,transparent 7%),linear-gradient(#141b41,#3a3f6b)"};
WID.scratch=function(c,st){
 var box=actBox(t(c.title)||U("scrT"),t(c.instr));
 var NS=c.sprites||[{e:"🐱",x:0,y:2}];
 if(!st.p){st.p=NS.map(function(){return [];});st.bg=c.bg||"plain";st.cur=0;st.pos=NS.map(function(s){return {x:s.x,y:s.y};});st.col=NS.map(function(s){return s.c||null;});st.ok={};}
 var COLS8=8,ROWS=5;
 var stage=el("div",{"class":"stage"});var fb=feedback();
 function drawStage(){stage.innerHTML="";stage.style.background=BG[st.bg]||"#fff";
  if(c.target){var tg=el("div",{"class":"el",style:"left:"+(c.target[0]/COLS8*100+1)+"%;top:"+(c.target[1]/ROWS*100+2)+"%;font-size:2rem"},c.targetE||"⭐");stage.appendChild(tg);}
  if(c.finish){var fl=el("div",{style:"position:absolute;left:"+(c.finish/COLS8*100)+"%;top:0;bottom:0;border-left:4px dashed #fff"});stage.appendChild(fl);}
  NS.forEach(function(s,i){var p=st.pos[i];var d=el("div",{"class":"el",style:"left:"+(p.x/COLS8*100+1)+"%;top:"+(p.y/ROWS*100+1)+"%;font-size:2.4rem;transition:left .35s,top .35s;"+(st.col[i]?"filter:drop-shadow(0 0 0 "+st.col[i]+") drop-shadow(0 0 6px "+st.col[i]+")":"")},s.e);stage.appendChild(d);});}
 var BL={start:{e:"🚩",c:"#ffd54a"},R:{e:"➡️",c:"#4dabf7"},L:{e:"⬅️",c:"#4dabf7"},U:{e:"⬆️",c:"#4dabf7"},D:{e:"⬇️",c:"#4dabf7"},end:{e:"🔴",c:"#ff8787"}};
 var pal=el("div",{"class":"row"});var progEl=el("div",{"class":"prog"});var tabs=el("div",{"class":"row"});
 function blockEl(b,i,inProg){var d=BL[b.k];var lab=d.e+(b.n!=null&&c.values?'<span style="font-size:.9rem;font-weight:700;margin-left:2px">'+b.n+"</span>":"");var e=el("button",{type:"button","class":"pc",style:"background:"+d.c,"aria-label":U("blk_"+b.k)+(b.n!=null?" "+b.n:"")},lab);return e;}
 function drawPal(){pal.innerHTML="";["start","R","L","U","D","end"].forEach(function(k){if(k==="start"&&c.noStart)return;if(k==="end"&&!c.end)return;var b=blockEl({k:k,n:(k==="start"||k==="end")?null:1});b.title=U("blk_"+k);b.addEventListener("click",function(){if(c.single&&k!=="start"&&k!=="end"){runList([{k:k,n:1}],st.cur,function(){check(true);});return;}st.p[st.cur].push({k:k,n:(k==="start"||k==="end")?null:1});drawProg();check();});pal.appendChild(b);});}
 function drawProg(cur){progEl.innerHTML="";var p=st.p[st.cur];if(!p.length)progEl.appendChild(el("span",{"class":"note"},esc(c.single?U("tapToMove"):U("progEmpty"))));
  p.forEach(function(b,i){var e=blockEl(b,i,true);if(cur===i)e.classList.add("cur");e.addEventListener("click",function(){if(c.values&&b.n!=null){b.n=b.n>=9?1:b.n+1;drawProg();check();}else{p.splice(i,1);drawProg();check();}});progEl.appendChild(e);});
  if(c.values)progEl.appendChild(el("span",{"class":"note"},esc(U("tapNumber"))));}
 function drawTabs(){tabs.innerHTML="";if(NS.length<2)return;NS.forEach(function(s,i){var b=el("button",{type:"button","class":"btn","aria-pressed":st.cur===i?"true":"false"},s.e+" "+esc(t(s.l)||""));b.addEventListener("click",function(){st.cur=i;drawTabs();drawProg();});tabs.appendChild(b);});}
 var running=0;
 function runList(list,si,done){running++;var i=0;function step(){if(i>=list.length){running--;if(done)done();return;}var b=list[i];if(!c.single&&si===st.cur)drawProg(i);
   var n=b.n||1,k=b.k,p=st.pos[si];if(k==="R")p.x=Math.min(COLS8-1,p.x+n);if(k==="L")p.x=Math.max(0,p.x-n);if(k==="U")p.y=Math.max(0,p.y-n);if(k==="D")p.y=Math.min(ROWS-1,p.y+n);
   if(k!=="start")tone(k==="end"?330:600,0.07,"sine");drawStage();i++;setTimeout(step,k==="start"?100:420);}step();}
 function runAll(){if(running)return;st.pos=NS.map(function(s){return {x:s.x,y:s.y};});drawStage();var started=0,finished=0;
  st.p.forEach(function(p,si){if(!p.length)return;if(p[0].k!=="start"){if(!c.noStart){setFb(fb,false,U("needStart"));return;}}started++;runList(p,si,function(){finished++;if(finished===started){drawProg();check(true);}});});
  if(!started&&!fb.textContent)setFb(fb,false,U("progEmpty"));}
 function check(ran){var p=st.p[st.cur];var g=c.goal||{};var msgs=[];
  if(g.blocks){var moves=p.filter(function(b){return b.k!=="start"&&b.k!=="end";}).length;var okp=p.length&&p[0].k==="start"&&p[p.length-1].k==="end"&&moves>=g.blocks;if(okp&&!st.ok.blocks){st.ok.blocks=1;yay();}}
  if(ran&&c.target){var hit=st.pos.some(function(q){return q.x===c.target[0]&&q.y===c.target[1];});if(hit){var nb=p.filter(function(b){return b.k!=="start"&&b.k!=="end";}).length;st.ok.target=1;if(g.oneBlock&&nb===1)st.ok.oneBlock=1;yay();setFb(fb,true,g.oneBlock&&nb===1?U("oneBlockWin"):U("targetHit"));}else if(!c.single)setFb(fb,false,U("targetMiss"));}
  if(ran&&c.finish){var all=st.pos.every(function(q){return q.x>=c.finish;});if(all){st.ok.race=1;yay();setFb(fb,true,U("raceDone"));}else setFb(fb,false,U("raceMiss"));}
  if(ran&&!c.target&&!c.finish&&!c.single)setFb(fb,true,U("ranOk"));
  drawGoals();}
 var gl=el("ul",{"class":"chk"});
 function drawGoals(){gl.innerHTML="";(c.goals||[]).forEach(function(g){var d=!!st.ok[g.id];gl.appendChild(el("li",{"class":d?"done":""},'<span class="tick">'+(d?"✓":"")+"</span>"+esc(t(g.l))));});}
 var ctr=el("div",{"class":"row"});
 if(!c.single){var go=el("button",{type:"button","class":"btn pri"},"🚩 "+esc(U("run")));go.addEventListener("click",runAll);ctr.appendChild(go);}
 var rs=el("button",{type:"button","class":"btn"},"↺ "+esc(U("resetSprite")));rs.addEventListener("click",function(){st.pos=NS.map(function(s){return {x:s.x,y:s.y};});drawStage();setFb(fb,null,"");});ctr.appendChild(rs);
 var cl=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));cl.addEventListener("click",function(){st.p[st.cur]=[];drawProg();});ctr.appendChild(cl);
 if(c.bgs){var bgr=el("div",{"class":"row"});bgr.appendChild(el("span",{"class":"lbl"},esc(U("background"))+":"));c.bgs.forEach(function(k){var b=el("button",{type:"button","class":"btn","aria-pressed":st.bg===k?"true":"false",style:"background:"+BG[k]+";color:"+(k==="space"||k==="moon"?"#fff":"#111")},esc(U("bg_"+k)));b.addEventListener("click",function(){st.bg=k;st.ok.bg=1;drawStage();drawGoals();[].forEach.call(bgr.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed","false");});b.setAttribute("aria-pressed","true");});bgr.appendChild(b);});}
 if(c.colours){var cr=el("div",{"class":"row"});cr.appendChild(el("span",{"class":"lbl"},esc(U("spriteColour"))+":"));["#e63946","#2a9d8f","#f77f00","#7b2cbf","#1d4ed8"].forEach(function(col){var b=el("button",{type:"button","class":"sw",style:"background:"+col,"aria-label":col});b.addEventListener("click",function(){st.col[st.cur]=col;st.ok.colour=1;drawStage();drawGoals();});cr.appendChild(b);});}
 box.appendChild(stage);if(c.bgs)box.appendChild(bgr);if(c.colours)box.appendChild(cr);box.appendChild(tabs);box.appendChild(el("h3",null,esc(U("blocks"))));box.appendChild(pal);
 if(!c.single){box.appendChild(el("h3",null,esc(U("program"))));box.appendChild(progEl);}
 box.appendChild(ctr);box.appendChild(fb);if(c.goals){box.appendChild(el("h3",null,esc(U("challenges"))));box.appendChild(gl);}
 drawStage();drawPal();drawProg();drawTabs();drawGoals();
 return box;
};

/* ---------- Music ---------- */
var PENTA=[261.63,293.66,329.63,392.0,440.0,523.25,587.33,659.25];
var NCOL=["#e63946","#f77f00","#fcbf49","#2a9d8f","#1d4ed8","#7b2cbf","#d63384","#6c757d"];
function playNote(f,type,when,dur){if(type==="piano"){tone(f,dur||0.5,"triangle",when,0.3);tone(f*2,(dur||0.5)*0.6,"sine",when,0.06);}else if(type==="strings"){tone(f,dur||0.6,"sawtooth",when,0.08);}else tone(f,dur||0.35,"sine",when,0.3);}
WID.rhythm=function(c,st){
 var box=actBox(t(c.title)||U("rhyT"),t(c.instr)||U("rhyI"));var N=c.steps||8;
 st.g=st.g||[[],[]];st.tempo=st.tempo||100;var rows=[{k:"kick",c:"#e63946",l:U("drum")},{k:"clap",c:"#1d4ed8",l:U("clap")}];
 var grid=el("div",{"class":"sgrid",style:"grid-template-columns:auto repeat("+N+",auto)"});var line=el("p",{"class":"big"});var playing=null;var fb=feedback();
 function draw(now){grid.innerHTML="";rows.forEach(function(r,ri){grid.appendChild(el("div",{"class":"lab",title:r.l},ri===0?"🔴":"🔵"));for(var s=0;s!==N;s++){var on=!!st.g[ri][s];var b=el("button",{type:"button","class":(on?"on":"")+(now===s?" now":""),style:"--c:"+r.c,"aria-label":r.l+" "+(s+1),"aria-pressed":on?"true":"false"});b.addEventListener("click",(function(ri2,s2){return function(){st.g[ri2][s2]=!st.g[ri2][s2];if(st.g[ri2][s2])drum(rows[ri2].k);draw();};})(ri,s));grid.appendChild(b);}});
  var txt="";for(var s2=0;s2!==N;s2++)txt+=st.g[0][s2]?"🔴":st.g[1][s2]?"🔵":"⚪";line.textContent=txt;}
 function play(loops){stop();var c2=ac();if(!c2)return;var spb=60/st.tempo/2,total=N*(loops||3);for(var i=0;i!==total;i++){var s=i%N;if(st.g[0][s])drum("kick",i*spb);if(st.g[1][s])drum("clap",i*spb);}var i0=0;playing=setInterval(function(){draw(i0%N);i0++;if(i0>=total){stop();}},spb*1000);}
 function stop(){if(playing){clearInterval(playing);playing=null;draw();}}
 draw();box.appendChild(grid);box.appendChild(line);
 var r=el("div",{"class":"row"});var pb=el("button",{type:"button","class":"btn pri"},"▶ "+esc(U("play")));pb.addEventListener("click",function(){play(3);var n=st.g[0].filter(Boolean).length+st.g[1].filter(Boolean).length;if(n>=3)setFb(fb,true,U("rhyGood"));else setFb(fb,null,U("rhyMore"));});var sb=el("button",{type:"button","class":"btn"},"⏹ "+esc(U("stop")));sb.addEventListener("click",stop);
 var cl=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));cl.addEventListener("click",function(){st.g=[[],[]];draw();});
 r.appendChild(pb);r.appendChild(sb);r.appendChild(cl);box.appendChild(r);
 var tr=el("div",{"class":"row"});tr.appendChild(el("label",{"class":"lbl","for":"y2tempo"},"⏱ "+esc(U("tempo"))));var ts=el("input",{type:"range",min:"50",max:"180",value:String(st.tempo),id:"y2tempo","class":"slider"});ts.addEventListener("input",function(){st.tempo=+ts.value;});tr.appendChild(ts);box.appendChild(tr);box.appendChild(fb);
 return box;
};
WID.pitchpad=function(c,st){
 var box=actBox(t(c.title)||U("padT"),t(c.instr)||U("padI"));st.pts=st.pts||[];st.inst=st.inst||"sine";
 var cv=el("canvas",{width:"480",height:"260",style:"width:100%;max-width:480px;border:2px solid #6f86a0;border-radius:12px;background:#fffdf6;touch-action:none;display:block"});var fb=feedback();
 var ctx=cv.getContext("2d");
 function fOf(y){var i=Math.floor((1-y/260)*PENTA.length);return PENTA[Math.max(0,Math.min(PENTA.length-1,i))];}
 function draw(hl){ctx.clearRect(0,0,480,260);ctx.fillStyle="#9aa8b6";ctx.font="14px sans-serif";ctx.fillText("⬆ "+U("high"),8,18);ctx.fillText("⬇ "+U("low"),8,252);
  st.pts.forEach(function(p,i){ctx.fillStyle=NCOL[Math.floor((1-p.y/260)*8)]||"#333";ctx.beginPath();ctx.arc(p.x,p.y,i===hl?11:7,0,7);ctx.fill();});
  if(hl!=null&&st.pts[hl]){ctx.strokeStyle="#222";ctx.beginPath();ctx.moveTo(st.pts[hl].x,0);ctx.lineTo(st.pts[hl].x,260);ctx.stroke();}}
 var down=false,last=0;
 function pos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*480,y:(e.clientY-r.top)/r.height*260};}
 cv.addEventListener("pointerdown",function(e){down=true;var p=pos(e);st.pts.push(p);playNote(fOf(p.y),st.inst,0,0.25);draw();e.preventDefault();});
 cv.addEventListener("pointermove",function(e){if(!down)return;var p=pos(e),q=st.pts[st.pts.length-1];if(Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>22){st.pts.push(p);var now=Date.now();if(now-last>90){playNote(fOf(p.y),st.inst,0,0.2);last=now;}draw();}});
 window.addEventListener("pointerup",function(){down=false;});
 draw();box.appendChild(cv);
 var r=el("div",{"class":"row"});var pb=el("button",{type:"button","class":"btn pri"},"▶ "+esc(U("play")));pb.addEventListener("click",function(){var s=st.pts.slice().map(function(p,i){return {p:p,i:i};}).sort(function(a,b){return a.p.x-b.p.x;});s.forEach(function(o,k){playNote(fOf(o.p.y),st.inst,k*0.18,0.3);setTimeout(function(){draw(o.i);},k*180);});setTimeout(function(){draw();},s.length*180+200);if(s.length>4){var hi=s.some(function(o){return o.p.y<90;}),lo=s.some(function(o){return o.p.y>170;});setFb(fb,true,hi&&lo?U("padBoth"):U("padTry"));}});
 var cl=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));cl.addEventListener("click",function(){st.pts=[];draw();setFb(fb,null,"");});
 var ins=el("button",{type:"button","class":"btn"},"🎹 "+esc(U("instrument")));ins.addEventListener("click",function(){st.inst=st.inst==="sine"?"piano":st.inst==="piano"?"strings":"sine";ins.textContent="🎹 "+U("inst_"+st.inst);playNote(392,st.inst,0,0.3);});
 r.appendChild(pb);r.appendChild(ins);r.appendChild(cl);box.appendChild(r);box.appendChild(fb);return box;
};
WID.song=function(c,st){
 var box=actBox(t(c.title)||U("songT"),t(c.instr)||U("songI"));var N=c.steps||16,P=c.pitches||5;
 if(!st.n){st.n={};st.r=[[],[]];st.tempo=c.tempo||110;st.inst="sine";st.t0=st.tempo;st.animal=null;}
 var grid=el("div",{"class":"sgrid",style:"grid-template-columns:auto repeat("+N+",auto)"});var fb=feedback();var chk=el("ul",{"class":"chk"});var playing=null;
 function key(p,s){return p+"_"+s;}
 function draw(now){grid.innerHTML="";for(var p=P-1;p>=0;p--){grid.appendChild(el("div",{"class":"lab"},p===P-1?"⬆":p===0?"⬇":"♪"));for(var s=0;s!==N;s++){var on=!!st.n[key(p,s)];var b=el("button",{type:"button","class":(on?"on":"")+(now===s?" now":""),style:"--c:"+NCOL[p]+(s%4===0?";margin-left:2px":""),"aria-label":U("note")+" "+(p+1)+", "+(s+1),"aria-pressed":on?"true":"false"});b.addEventListener("click",(function(p2,s2){return function(){var k=key(p2,s2);st.n[k]=!st.n[k];if(st.n[k])playNote(PENTA[p2],st.inst,0,0.3);draw();evalC();};})(p,s));grid.appendChild(b);}}
  if(c.rhythm){[["kick","#e63946","🥁"],["clap","#1d4ed8","👏"]].forEach(function(r,ri){grid.appendChild(el("div",{"class":"lab"},r[2]));for(var s=0;s!==N;s++){var on=!!st.r[ri][s];var b=el("button",{type:"button","class":(on?"on":"")+(now===s?" now":""),style:"--c:"+r[1],"aria-label":r[0]+" "+(s+1),"aria-pressed":on?"true":"false"});b.addEventListener("click",(function(ri2,s2){return function(){st.r[ri2][s2]=!st.r[ri2][s2];if(st.r[ri2][s2])drum(ri2?"clap":"kick");draw();evalC();};})(ri,s));grid.appendChild(b);}});}}
 function evalC(){var f=st.f={};var cnt=0,hi=0,lo=0;for(var k in st.n)if(st.n[k]){cnt++;var p=+k.split("_")[0];if(p>=P-2)hi=1;if(p<=1)lo=1;}
  f.notes=cnt>=3;f.highlow=hi&&lo;f.tempo=st.tempo!==st.t0;var rh=0;if(c.rhythm){var a=st.r[0],b=st.r[1];var half=N/2,rep=true,any=false;for(var s=0;s!==half;s++){if(!!a[s]!==!!a[s+half]||!!b[s]!==!!b[s+half])rep=false;if(a[s]||b[s])any=true;}f.repeat=rep&&any;rh=(a.filter(Boolean).length+b.filter(Boolean).length)>0;}f.rhythm=!!rh;f.inst=st.inst!=="sine";
  chk.innerHTML="";var all=true;(c.goals||[]).forEach(function(g){var d=!!f[g.id];if(!d)all=false;chk.appendChild(el("li",{"class":d?"done":""},'<span class="tick">'+(d?"✓":"")+"</span>"+esc(t(g.l))));});if(all&&(c.goals||[]).length&&!st.cel){st.cel=1;yay();setFb(fb,true,U("allDone"));}}
 function play(){stop();if(!ac())return;var spb=60/st.tempo/2;for(var s=0;s!==N;s++){for(var p=0;p!==P;p++)if(st.n[key(p,s)])playNote(PENTA[p],st.inst,s*spb,spb*1.6);if(st.r[0][s])drum("kick",s*spb);if(st.r[1][s])drum("clap",s*spb);}var i=0;playing=setInterval(function(){draw(i);i++;if(i>=N)stop();},spb*1000);}
 function stop(){if(playing){clearInterval(playing);playing=null;draw();}}
 if(c.animals){var ar=el("div",{"class":"row"});c.animals.forEach(function(a){var b=el("button",{type:"button","class":"item"+(st.animal===a.e?" sel":"")},'<span class="e">'+a.e+"</span>"+esc(t(a.l)));b.addEventListener("click",function(){st.animal=a.e;st.tempo=a.tempo;ts.value=String(a.tempo);setFb(fb,null,t(a.hint));[].forEach.call(ar.children,function(x){x.classList.remove("sel");});b.classList.add("sel");evalC();});ar.appendChild(b);});box.appendChild(ar);}
 if(c.pic)box.appendChild(el("div",{"class":"qpic","aria-hidden":"true"},c.pic));
 draw();var wrap=el("div",{style:"overflow-x:auto"});wrap.appendChild(grid);box.appendChild(wrap);
 var r=el("div",{"class":"row"});var pb=el("button",{type:"button","class":"btn pri"},"▶ "+esc(U("play")));pb.addEventListener("click",play);var sb=el("button",{type:"button","class":"btn"},"⏹ "+esc(U("stop")));sb.addEventListener("click",stop);
 var ins=el("button",{type:"button","class":"btn"},"🎹 "+esc(U("inst_"+st.inst)));ins.addEventListener("click",function(){st.inst=st.inst==="sine"?"piano":st.inst==="piano"?"strings":"sine";ins.textContent="🎹 "+U("inst_"+st.inst);playNote(392,st.inst,0,0.3);evalC();});
 var cl=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));cl.addEventListener("click",function(){st.n={};st.r=[[],[]];st.cel=0;draw();evalC();setFb(fb,null,"");});
 r.appendChild(pb);r.appendChild(sb);r.appendChild(ins);r.appendChild(cl);box.appendChild(r);
 var tr=el("div",{"class":"row"});tr.appendChild(el("label",{"class":"lbl","for":"y2stempo"},"⏱ "+esc(U("tempo"))+" (🐢 ↔ 🐇)"));var ts=el("input",{type:"range",min:"50",max:"200",value:String(st.tempo),id:"y2stempo","class":"slider"});ts.addEventListener("input",function(){st.tempo=+ts.value;evalC();});tr.appendChild(ts);box.appendChild(tr);
 box.appendChild(fb);if(c.goals){box.appendChild(el("h3",null,esc(U("checklist"))));box.appendChild(chk);}evalC();
 return box;
};

/* ---------- Tally charts and pictograms ---------- */

/* Teach the robot: a tiny picture classifier. {cats:[{id,e,l}],pool:[{id,e,l,f:{..},cat}],test:[same],w:{feature:weight},goals:[{id,l}]} */
WID.classify=function(c,st){
 var box=actBox(t(c.title)||U("clTitle"),t(c.instr));
 st.tr=st.tr||{};c.cats.forEach(function(k){st.tr[k.id]=st.tr[k.id]||[];});st.cur=st.cur||c.cats[0].id;
 var catRow=el("div",{"class":"row"});var poolBox=el("div",{"class":"chipsrc"});var binsBox=el("div",{"class":"bins"});var testBtn=el("button",{type:"button","class":"btn pri"},"🤖 "+esc(U("clTest")));var res=el("div",{"class":"clres"});var fb=feedback();
 var goalsBox=el("ul",{"class":"cans"});
 box.appendChild(el("div",{"class":"lbl"},esc(U("clPick"))));box.appendChild(catRow);box.appendChild(el("div",{"class":"lbl"},esc(U("clPool"))));box.appendChild(poolBox);box.appendChild(binsBox);box.appendChild(testBtn);box.appendChild(res);box.appendChild(fb);
 if(c.goals){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(goalsBox);}
 function P(id){for(var i=0;i!==c.pool.length;i++)if(c.pool[i].id===id)return c.pool[i];return null;}
 function used(id){return c.cats.some(function(k){return st.tr[k.id].indexOf(id)>-1;});}
 function catOf(id){for(var i=0;i!==c.cats.length;i++)if(c.cats[i].id===id)return c.cats[i];return null;}
 function draw(){catRow.innerHTML="";c.cats.forEach(function(k){var b=el("button",{type:"button","class":"btn","aria-pressed":st.cur===k.id?"true":"false"},k.e+" "+esc(fill(U("clTeach"),{c:t(k.l)})));b.addEventListener("click",function(){st.cur=k.id;draw();});catRow.appendChild(b);});
  poolBox.innerHTML="";c.pool.forEach(function(x){if(used(x.id))return;var b=el("button",{type:"button","class":"item"},'<span class="e" aria-hidden="true">'+x.e+"</span>"+esc(t(x.l)));b.addEventListener("click",function(){st.tr[st.cur].push(x.id);st.tested=0;res.innerHTML="";draw();});poolBox.appendChild(b);});
  binsBox.innerHTML="";c.cats.forEach(function(k){var bn=el("div",{"class":"bin"});bn.appendChild(el("div",{"class":"bh"},'<span class="e" aria-hidden="true">'+k.e+"</span>"+esc(t(k.l))+" ("+st.tr[k.id].length+")"));var inn=el("div",{"class":"in"});
   st.tr[k.id].forEach(function(id,j){var x=P(id);var sp=el("button",{type:"button","class":"btn sm","aria-label":U("remove")+" "+t(x.l)},x.e+" "+esc(t(x.l))+" ✖");sp.addEventListener("click",function(){st.tr[k.id].splice(j,1);st.tested=0;res.innerHTML="";draw();});inn.appendChild(sp);});bn.appendChild(inn);binsBox.appendChild(bn);});
  evalG();}
 function sim(a,b){var w=c.w||{},s=0;for(var f in a.f){if(a.f[f]===b.f[f])s+=(w[f]||1);}return s;}
 function guess(x){var best=-1,who=null,tie=false;c.cats.forEach(function(k){st.tr[k.id].forEach(function(id){var v=sim(x,P(id));if(v>best){best=v;who=k.id;tie=false;}else if(v===best&&who!==k.id)tie=true;});});if(best<=0||tie)return null;return who;}
 testBtn.addEventListener("click",function(){var empty=c.cats.some(function(k){return !st.tr[k.id].length;});if(empty){setFb(fb,false,U("clNeed"));oops();return;}
  res.innerHTML="";var ok=0;var tb=el("div",{"class":"clgrid"});c.test.forEach(function(x){var g=guess(x);var right=g===x.cat;if(right)ok++;var k=g?catOf(g):null;
   tb.appendChild(el("div",{"class":"clcard "+(right?"ok":"no")},'<span class="e" aria-hidden="true">'+x.e+"</span><span>"+esc(t(x.l))+"</span><span>🤖 "+(k?k.e+" "+esc(t(k.l)):"🤷 "+esc(U("clUnsure")))+"</span><b>"+(right?"✓ "+esc(U("clRight")):"✗ "+esc(U("clWrong")))+"</b>"));});
  res.appendChild(tb);st.tested=1;st.score=ok;st.best=Math.max(st.best||0,ok);if(ok<c.test.length)st.sawWrong=1;
  if(ok===c.test.length){yay();setFb(fb,true,fill(U("clScore"),{n:ok,m:c.test.length})+" "+U("clAll"));}else{setFb(fb,false,fill(U("clScore"),{n:ok,m:c.test.length})+" "+U("clTip"));}evalG();});
 function evalG(){if(!c.goals)return;goalsBox.innerHTML="";var G={two:function(){return c.cats.every(function(k){return st.tr[k.id].length>=2;});},test:function(){return !!st.tested;},all:function(){return st.best===c.test.length;},wrong:function(){return !!st.sawWrong;}};
  var all=true;c.goals.forEach(function(g){var v=G[g.id]?G[g.id]():false;if(!v)all=false;goalsBox.appendChild(el("li",null,'<span class="tick">'+(v?"✓":"")+"</span> "+esc(t(g.l))));});if(all&&!st.done){st.done=1;yay();}}
 draw();return box;};
WID.tally=function(c,st){
 var box=actBox(t(c.title)||U("tallyT"),t(c.instr)||U("tallyI"));
 if(!st.v){st.v=c.cats.map(function(x){return x.start||0;});st.scale=1;st.title="";}
 var tb=el("div",{"class":"tally"});var pic=el("div",{"class":"picto"});var qbox=el("div");var fb=feedback();
 function marks(n){var s="";for(var i=0;i!==Math.floor(n/5);i++)s+="<s>||||</s> ";s+="|".repeat(n%5);return s||"\u2014";}
 function draw(){tb.innerHTML="";c.cats.forEach(function(ct,i){tb.appendChild(el("div",{"class":"item"},'<span class="e">'+(ct.e||emo(ct.l))+"</span>"+esc(t(ct.l))));
   var m=el("div",{"class":"tm","aria-label":String(st.v[i])},marks(st.v[i]));tb.appendChild(m);
   var r=el("div",{"class":"row"});if(!c.fixed){var plus=el("button",{type:"button","class":"btn","aria-label":"+1 "+t(ct.l)},"+1");plus.addEventListener("click",function(){st.v[i]++;tone(700,0.05);draw();});var minus=el("button",{type:"button","class":"btn","aria-label":"-1 "+t(ct.l)},"−1");minus.addEventListener("click",function(){st.v[i]=Math.max(0,st.v[i]-1);draw();});r.appendChild(plus);r.appendChild(minus);}r.appendChild(el("b",null,String(st.v[i])));tb.appendChild(r);});
  pic.innerHTML='<div class="pt">'+esc(t(c.ptitle)||U("pictogram"))+"</div>";
  c.cats.forEach(function(ct,i){var n=st.v[i];if(c.bug&&c.bug[0]===i)n=c.bug[1];var s=st.scale;var full=Math.floor(n/s),half=n%s;var ic="";var e=ct.e||emo(ct.l);for(var k=0;k!==full;k++)ic+=e;if(half)ic+='<span class="half">'+e+"</span>";pic.appendChild(el("div",{"class":"pr"},"<span>"+esc(t(ct.l))+'</span><span class="ic">'+ic+"</span>"));});
  pic.appendChild(el("div",{"class":"note"},esc(fill(U("key"),{e:c.cats[0].e||emo(c.cats[0].l),n:st.scale}))));}
 draw();box.appendChild(tb);box.appendChild(el("h3",null,esc(U("pictogram"))));box.appendChild(pic);
 var r=el("div",{"class":"row"});if(c.scale){var sc=el("button",{type:"button","class":"btn"},esc(U("scale2")));sc.addEventListener("click",function(){st.scale=st.scale===1?2:1;sc.textContent=st.scale===1?U("scale2"):U("scale1");draw();});r.appendChild(sc);}
 if(c.bug){var fx=el("div",{"class":"row"});box.appendChild(el("p",null,"<b>"+esc(U("spotBug"))+"</b>"));c.cats.forEach(function(ct,i){var b=el("button",{type:"button","class":"btn"},(ct.e||emo(ct.l))+" "+esc(t(ct.l)));b.addEventListener("click",function(){if(!c.bug)return;if(i===c.bug[0]){yay();setFb(fb,true,fill(U("bugFound"),{a:st.v[i],b:c.bug[1]}));c.bug=null;draw();fx.innerHTML="";}else{oops();setFb(fb,false,U("bugNo"));}});fx.appendChild(b);});box.appendChild(fx);}
 var qb=el("button",{type:"button","class":"btn pri"},"❓ "+esc(U("askMe")));qb.addEventListener("click",function(){ask();});r.appendChild(qb);
 if(!c.fixed){var cl=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));cl.addEventListener("click",function(){st.v=c.cats.map(function(){return 0;});draw();qbox.innerHTML="";setFb(fb,null,"");});r.appendChild(cl);}
 box.appendChild(r);box.appendChild(qbox);box.appendChild(fb);
 function ask(){qbox.innerHTML="";var v=st.v,tot=v.reduce(function(a,b){return a+b;},0);if(tot<3){setFb(fb,false,U("needData"));return;}
  var mx=Math.max.apply(null,v),mn=Math.min.apply(null,v);var types=["most","least","count","more"];var ty=types[Math.floor(Math.random()*types.length)];var qs,ans;
  var i1=Math.floor(Math.random()*v.length),i2=(i1+1+Math.floor(Math.random()*(v.length-1)))%v.length;
  if(ty==="most"&&v.filter(function(x){return x===mx;}).length===1){qs=U("qMost");ans=c.cats.map(function(ct,i){return v[i]===mx;});}
  else if(ty==="least"&&v.filter(function(x){return x===mn;}).length===1){qs=U("qLeast");ans=c.cats.map(function(ct,i){return v[i]===mn;});}
  else if(ty==="more"&&v[i1]!==v[i2]){var a=v[i1]>v[i2]?i1:i2,b=a===i1?i2:i1;qs=fill(U("qMore"),{a:t(c.cats[a].l),b:t(c.cats[b].l)});var diff=v[a]-v[b];num(qs,diff);return;}
  else{qs=fill(U("qCount"),{a:t(c.cats[i1].l)});num(qs,v[i1]);return;}
  qbox.appendChild(el("p",null,"<b>"+esc(qs)+"</b>"));var row=el("div",{"class":"row"});c.cats.forEach(function(ct,i){var b=el("button",{type:"button","class":"btn"},(ct.e||emo(ct.l))+" "+esc(t(ct.l)));b.addEventListener("click",function(){if(ans[i]){yay();setFb(fb,true,U("right"));}else{oops();setFb(fb,false,U("lookAgain"));}});row.appendChild(b);});qbox.appendChild(row);}
 function num(qs,right){qbox.appendChild(el("p",null,"<b>"+esc(qs)+"</b>"));var row=el("div",{"class":"row"});var opts=[right,right+1,Math.max(0,right-1),right+2].filter(function(x,i,a){return a.indexOf(x)===i;}).sort(function(a,b){return a-b;});opts.forEach(function(o){var b=el("button",{type:"button","class":"btn"},String(o));b.addEventListener("click",function(){if(o===right){yay();setFb(fb,true,U("right"));}else{oops();setFb(fb,false,U("lookAgain"));}});row.appendChild(b);});qbox.appendChild(row);}
 return box;
};

/* ---------- Page rendering ---------- */
function stdList(){var s=PAGE.std;if(!s)return null;var wrap=el("div",{"class":"std"});
 function grp(title,codes,kind,dict,sum){if(!codes||!codes.length)return;wrap.appendChild(el("div",{"class":"grp"},esc(title)));codes.forEach(function(cd){var d=dict[cd];if(!d)return;var txt=kind==="iste"?t(d[0])+": "+t(d[1]):t(d.s||d);var r=el("div",{"class":"li"},'<span class="chip '+kind+'">'+esc(cd)+"</span><span>"+esc(txt)+((d.sum)?' <span class="tag">('+esc(U("summary"))+")</span>":"")+"</span>");wrap.appendChild(r);});}
 grp(U("stdCsta"),s.c,"csta",S.CSTA);grp(U("stdNc"),s.n,"nc",S.NC);grp(U("stdDraft"),s.d,"draft",S.DRAFT);grp(U("stdIste"),s.i,"iste",S.ISTE);
 wrap.appendChild(el("p",{"class":"note"},esc(U("stdNote"))+' <a href="'+S.MAP+'">'+esc(U("mapLink"))+"</a>"));return wrap;}
function section(n,title,body,sayText){var cd=el("section",{"class":"card"});if(title!=null||n){var h=el("h2",null,(n?'<span class="stepn">'+n+"</span>":"")+esc(title==null?"":title));if(sayText){var sb=sayBtn(sayText);if(sb)h.appendChild(sb);}cd.appendChild(h);}if(body)cd.appendChild(body);return cd;}
function ul(arr,cls){var u=el(cls==="task"?"ol":"ul",{"class":cls||"learn"});arr.forEach(function(x){if(x&&x.url){u.appendChild(el("li",null,esc(t(x.l))+' <a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(t(x.link)||U("open"))+" \u2197</a>"));}else u.appendChild(el("li",null,esc(t(x))));});return u;}
function header(kicker,title){var h=el("header",{"class":"hdr"});var d=el("div");d.appendChild(el("div",{"class":"kicker"},esc(kicker)));d.appendChild(el("h1",null,esc(title)));h.appendChild(d);
 var nav=el("nav",{"class":"langs","aria-label":"Language"});[["en","English"],["fr","Français"],["de","Deutsch"],["lb","Lëtzebuergesch"]].forEach(function(p){var b=el("button",{type:"button",lang:p[0],"aria-pressed":lang===p[0]?"true":"false"},p[1]);b.addEventListener("click",function(){setLang(p[0],true);});nav.appendChild(b);});h.appendChild(nav);return h;}
function wordCards(ids){var g=el("div",{"class":"words"});ids.forEach(function(id){var w=S.G[id];if(!w)return;var others=LANGS.map(function(l,i){return i===li()?null:l.toUpperCase()+": "+w[i];}).filter(Boolean).join("<br>");var d=el("div",{"class":"word"},(w[4]?'<span class="e" aria-hidden="true">'+w[4]+"</span>":"")+"<b>"+esc(w[li()])+"</b><small>"+others+"</small>");g.appendChild(d);});return g;}
function unitOf(k){for(var i=0;i!==S.UNITS.length;i++)if(S.UNITS[i].k===k)return S.UNITS[i];}
function termLabel(u){return U("yearW")+" "+S.YEAR+" · "+t(S.TERM[u.term]);}
function creditFooter(){var f=el("footer",{"class":"credit"});f.appendChild(el("h2",null,"✍️ "+esc(U("creditH"))));if(S.CREDIT)f.appendChild(el("p",null,esc(t(S.CREDIT))));if(S.AINOTE)f.appendChild(el("p",null,"🤖 "+esc(t(S.AINOTE))));if(typeof PAGE!=="undefined"&&PAGE.added)f.appendChild(el("p",null,"🆕 "+esc(U("addedNote"))));return f;}

/* Unit goals (ISTE 1.1.a learning goals, 1.1.b how I like to learn): stored on this device only */
var LSTY=[["pair","👫"],["alone","🧑"],["video","🎬"],["cards","🗂️"],["teacher","🧑‍🏫"]];
function goalKey(u){return "dm-y"+S.YEAR+"-goal-"+u.k;}
function goalGet(u){try{return JSON.parse(localStorage.getItem(goalKey(u))||"{}")||{};}catch(e){return {};}}
function goalSet(u,g){try{localStorage.setItem(goalKey(u),JSON.stringify(g));}catch(e){}}
function goalBox(u){if(!u||!u.cans||!u.cans.length)return null;var g=goalGet(u);g.c=g.c||[];g.s=g.s||[];var box=el("div",{"class":"goalbox"});
 box.appendChild(el("p",null,esc(U("goalPick"))));var cl=el("ul",{"class":"cans"});
 u.cans.forEach(function(x,i){var on=g.c.indexOf(i)>-1;var b=el("button",{type:"button","aria-pressed":on?"true":"false"},'<span class="tick">'+(on?"🎯":"")+"</span><span>"+esc(t(x))+"</span>");
  b.addEventListener("click",function(){var k=g.c.indexOf(i);if(k>-1)g.c.splice(k,1);else{g.c.push(i);if(g.c.length>2)g.c.shift();}goalSet(u,g);var nb=goalBox(u);box.parentNode.replaceChild(nb,box);});var li=el("li");li.appendChild(b);cl.appendChild(li);});
 box.appendChild(cl);box.appendChild(el("p",null,esc(U("goalStyle"))));var row=el("div",{"class":"row"});
 LSTY.forEach(function(L){var on=g.s.indexOf(L[0])>-1;var b=el("button",{type:"button","class":"btn","aria-pressed":on?"true":"false"},L[1]+" "+esc(U("ls_"+L[0])));b.addEventListener("click",function(){var k=g.s.indexOf(L[0]);if(k>-1)g.s.splice(k,1);else g.s.push(L[0]);goalSet(u,g);b.setAttribute("aria-pressed",g.s.indexOf(L[0])>-1?"true":"false");});row.appendChild(b);});
 box.appendChild(row);box.appendChild(el("p",{"class":"note"},esc(U("goalNote"))));return box;}
function renderLesson(){
 var p=PAGE,u=unitOf(p.u);APP.innerHTML="";
 APP.appendChild(header(termLabel(u)+" · "+U("lesson")+" "+p.n+" · "+t(u.t),t(p.t)));
 var g=el("div");g.appendChild(el("p",{"class":"big"},"<b>"+esc(U("today"))+"</b> "+esc(t(p.goal))));
 var cl=el("ul",{"class":"cans"});p.can.forEach(function(x,i){var key=p.slug+"_"+i;var b=el("button",{type:"button","aria-pressed":CANS[key]?"true":"false"},'<span class="tick">'+(CANS[key]?"✓":"")+"</span><span>"+esc(t(x))+"</span>");b.addEventListener("click",function(){CANS[key]=!CANS[key];b.setAttribute("aria-pressed",CANS[key]?"true":"false");b.querySelector(".tick").textContent=CANS[key]?"✓":"";if(CANS[key])tone(880,0.08);try{localStorage.setItem("dm-y"+S.YEAR+"-cans",JSON.stringify(CANS));}catch(e){}});var l2=el("li");l2.appendChild(b);cl.appendChild(l2);});
 g.appendChild(el("p",{"class":"note"},esc(U("tickCans"))));g.appendChild(cl);
 var gs=section(0,U("goalH"),g,function(){return t(p.goal)+". "+p.can.map(t).join(". ");});gs.classList.add("goal");APP.appendChild(gs);
 if(p.goalbox){var gb=goalBox(u);if(gb)APP.appendChild(section(0,"🎯 "+U("goalBoxH"),gb));}
 if(p.words&&p.words.length)APP.appendChild(section(1,U("wordsH"),wordCards(p.words)));
 APP.appendChild(section(2,U("learnH"),ul(p.learn),function(){return p.learn.map(t).join(" ");}));
 var acts=el("div");(p.act||[]).forEach(function(a,i){acts.appendChild(W(a,i));});APP.appendChild(section(3,U("actH"),acts));
 APP.appendChild(section(4,U("taskH"),ul(p.task,"task"),function(){return p.task.map(function(x){return t(x&&x.l?x.l:x);}).join(" ");}));
 APP.appendChild(section(5,U("shareH"),el("p",{"class":"big"},esc(t(p.share))),function(){return t(p.share);}));
 var sl=stdList();if(sl)APP.appendChild(section(0,U("stdH"),sl));
 APP.appendChild(teacherNotes(p.tn,u));
 APP.appendChild(navBar(p.prev,p.next,u));
 APP.appendChild(creditFooter());
}
function teacherNotes(tn,u){var d=el("details",{"class":"tn"});d.appendChild(el("summary",null,"👩‍🏫 "+esc(U("tnH"))));
 d.appendChild(el("p",{"class":"note"},esc(U("tnLang"))));
 if(tn){[["tnWeek","week"],["tnGoal","goal"],["tnKq","kq"],["tnTeach","teach"],["tnUd","ud"],["tnResT","resT"]].forEach(function(k){if(tn[k[1]]){d.appendChild(el("h3",null,esc(U(k[0]))));d.appendChild(el("p",null,esc(tn[k[1]])));}});
  if(tn.seesaw){d.appendChild(el("p",null,'<a href="'+esc(tn.seesaw)+'" rel="noopener">'+esc(U("seesawLink"))+"</a>"));}
  if(tn.res&&tn.res.length){d.appendChild(el("h3",null,esc(U("tnRes"))));d.appendChild(ul(tn.res));}}
 if(u&&u.plan)d.appendChild(el("p",null,'📋 <a href="'+esc(u.plan)+'">'+esc(U("planLink"))+"</a>"));
 return d;}
function navBar(prev,next,u){var n=el("nav",{"class":"nav","aria-label":U("lessonNav")});
 if(prev)n.appendChild(el("a",{href:prev.url},"◀ "+esc(t(prev.t))));else n.appendChild(el("span"));
 var mid=el("span",{"class":"row"});if(u)mid.appendChild(el("a",{href:u.url},"📚 "+esc(U("unitOverview"))));mid.appendChild(el("a",{href:S.HUB},"🏠 "+esc(U("y2Home"))));n.appendChild(mid);
 if(next)n.appendChild(el("a",{href:next.url},esc(t(next.t))+" ▶"));else n.appendChild(el("span"));return n;}

function renderUnit(){
 var u=unitOf(PAGE.u);APP.innerHTML="";APP.appendChild(header(termLabel(u)+" · "+U("unit"),t(u.t)));
 APP.appendChild(section(0,U("aboutUnit"),el("p",{"class":"big"},esc(t(u.about))),function(){return t(u.about);}));
 var g=el("div",{"class":"lessons"});u.lessons.forEach(function(L){var a=el("a",{"class":"lcard",href:L.url},'<span class="n">'+esc(U("lesson"))+" "+esc(L.n)+"</span><b>"+esc(t(L.t))+"</b><span>"+esc(t(L.goal))+"</span>");g.appendChild(a);});
 if(u.assess){g.appendChild(el("a",{"class":"lcard assess",href:u.assess},'<span class="n">🏆 '+esc(U("assessT"))+"</span><b>"+esc(U("assessCard"))+"</b>"));}
 var gb=goalBox(u);if(gb)APP.appendChild(section(0,"🎯 "+U("goalBoxH"),gb));
 APP.appendChild(section(0,U("lessonsH"),g));
 if(u.words)APP.appendChild(section(0,U("wordsH"),wordCards(u.words)));
 var sl=stdList();if(sl)APP.appendChild(section(0,U("stdH"),sl));
 var d=teacherNotes(null,u);if(u.tnote)d.insertBefore(el("p",null,esc(u.tnote)),d.children[2]||null);APP.appendChild(d);
 var idx=-1;S.UNITS.forEach(function(x,i){if(x.k===u.k)idx=i;});
 APP.appendChild(navBar(idx>0?{url:S.UNITS[idx-1].url,t:S.UNITS[idx-1].t}:null,idx<S.UNITS.length-1?{url:S.UNITS[idx+1].url,t:S.UNITS[idx+1].t}:null,null));
 APP.appendChild(creditFooter());
}
var CONF={};
function renderAssess(){
 var p=PAGE,u=unitOf(p.u);APP.innerHTML="";
 APP.appendChild(header(termLabel(u)+" · "+t(u.t),U("assessT")+": "+t(u.t)));
 APP.appendChild(section(0,null,el("p",{"class":"big"},esc(U("assessIntro")))));
 var res=el("div");var qz=el("div");qz.appendChild(W({type:"quiz",title:U("assessQuiz"),qs:p.qs,onAnswer:drawRes},0));APP.appendChild(section(1,U("assessQuiz"),qz));
 if(p.tool){var tb0=el("div",{"class":"toolbox"});var ol=el("ol",{"class":"steps"});[U("sfS1"),U("sfS2"),U("sfS3"),U("sfS4")].forEach(function(x){ol.appendChild(el("li",null,esc(x)));});tb0.appendChild(ol);
  tb0.appendChild(el("p",null,'<a class="btn pri" href="'+esc(p.tool.url)+'" target="_blank" rel="noopener">🧩 '+esc(U("sfOpen"))+" ↗</a>"));
  var lab=el("label",{"class":"sfscore"});lab.appendChild(el("span",null,esc(U("sfScore"))));var inp=el("input",{type:"number",min:"0",max:String(p.tool.max||21),inputmode:"numeric"});if(CONF[p.slug+"_sf"]!=null)inp.value=CONF[p.slug+"_sf"];
  inp.addEventListener("input",function(){var v=parseInt(inp.value,10);if(isNaN(v)){delete CONF[p.slug+"_sf"];}else{CONF[p.slug+"_sf"]=Math.max(0,Math.min(p.tool.max||21,v));}try{localStorage.setItem("dm-y"+S.YEAR+"-conf",JSON.stringify(CONF));}catch(e){}drawRes();});
  lab.appendChild(inp);lab.appendChild(el("span",null," / "+(p.tool.max||21)));tb0.appendChild(lab);tb0.appendChild(el("p",{"class":"note"},esc(U("sfNote"))));
  APP.appendChild(section(2,U("sfH"),tb0));}
 var lv=[["😀","confY"],["🙂","confS"],["🤔","confN"]];
 var cl=el("ul",{"class":"conf"});p.cans.forEach(function(x,i){var key=p.slug+"_"+i;var li2=el("li");li2.appendChild(el("span",null,esc(t(x))));var row=el("span",{"class":"row"});
  lv.forEach(function(L,j){var b=el("button",{type:"button","class":"btn","aria-pressed":CONF[key]===j?"true":"false","aria-label":U(L[1])},L[0]+" "+esc(U(L[1])));b.addEventListener("click",function(){CONF[key]=j;tone(660+j*-120,0.08);try{localStorage.setItem("dm-y"+S.YEAR+"-conf",JSON.stringify(CONF));}catch(e){}Array.prototype.forEach.call(row.children,function(x,k){x.setAttribute("aria-pressed",k===j?"true":"false");});drawRes();});row.appendChild(b);});
  li2.appendChild(row);cl.appendChild(li2);});
 var gg0=goalGet(u);if(gg0.c&&gg0.c.length)cl.insertBefore(el("li",{"class":"note"},"🎯 "+esc(U("goalReflect"))),cl.firstChild);
 APP.appendChild(section(p.tool?3:2,U("confH"),cl));
 function drawRes(){res.innerHTML="";var st=STATE.w0||{};var n=p.qs.length,answered=Object.keys(st.ans||{}).length;
 if(answered<n)res.appendChild(el("p",{"class":"note"},esc(fill(U("assessLeft"),{a:answered,b:n}))));
 else{var card=el("div",{"class":"result"});card.appendChild(el("p",{"class":"big"},"🏆 <b>"+esc(t(u.t))+"</b>"));card.appendChild(el("p",{"class":"big"},esc(fill(U("quizDone"),{s:st.score,n:n}))+' <span class="stars">'+"⭐".repeat(Math.max(1,Math.round(st.score/n*3)))+"</span>"));
  var ql=el("p");p.qs.forEach(function(q,i){ql.appendChild(el("span",{"class":"qmark"},(i+1)+(st.ans[i]===q.a?" ✅ ":" ❌ ")));});card.appendChild(ql);
  var gg=goalGet(u);if(gg.c&&gg.c.length){card.appendChild(el("p",null,"🎯 <b>"+esc(U("goalRes"))+"</b> "+gg.c.map(function(i){return u.cans&&u.cans[i]?esc(t(u.cans[i])):"";}).join(" · ")));}
  if(p.tool&&CONF[p.slug+"_sf"]!=null)card.appendChild(el("p",{"class":"big"},"🧩 "+esc(U("sfRes"))+" "+CONF[p.slug+"_sf"]+" / "+(p.tool.max||21)));
  var cu=el("ul");p.cans.forEach(function(x,i){var c=CONF[p.slug+"_"+i];cu.appendChild(el("li",null,(c==null?"▫️":lv[c][0])+" "+esc(t(x))));});card.appendChild(cu);
  var d=new Date();card.appendChild(el("p",{"class":"note"},esc(d.toLocaleDateString(["en-GB","fr-LU","de-LU","lb-LU"][li()]))));res.appendChild(card);
  res.appendChild(el("p",{"class":"big"},"📸 "+esc(U("assessShot"))));}}
 drawRes();APP.appendChild(section(p.tool?4:3,U("resultH"),res));
 var sl=stdList();if(sl)APP.appendChild(section(0,U("stdH"),sl));
 var d2=el("details",{"class":"tn"});d2.appendChild(el("summary",null,"👩‍🏫 "+esc(U("tnH"))));d2.appendChild(el("p",{"class":"note"},esc(U("tnLang"))));
 var tb=el("table",{"class":"akey"});tb.appendChild(el("tr",null,"<th>#</th><th>Question</th><th>Answer</th>"));p.qs.forEach(function(q,i){tb.appendChild(el("tr",null,"<td>"+(i+1)+"</td><td>"+esc(q.q[0])+"</td><td>"+esc(q.o[q.a][0])+"</td>"));});d2.appendChild(tb);
 d2.appendChild(el("p",null,esc(U("assessTn"))));if(p.tool)d2.appendChild(el("p",null,esc(U("sfTn"))+' <a href="'+esc(p.tool.url)+'">'+esc(p.tool.url)+"</a>"));if(u.plan)d2.appendChild(el("p",null,'📋 <a href="'+esc(u.plan)+'">'+esc(U("planLink"))+"</a>"));APP.appendChild(d2);
 APP.appendChild(navBar(p.prev,p.next,u));
 APP.appendChild(creditFooter());
}
function renderHub(){
 APP.innerHTML="";APP.appendChild(header(U("hubKicker"),U("hubTitle")));
 APP.appendChild(section(0,null,el("p",{"class":"big"},esc(U("hubIntro")))));
 var g=el("div",{"class":"units"});S.UNITS.forEach(function(u){var a=el("a",{"class":"ucard",href:u.url},'<span class="e" aria-hidden="true">'+u.e+'</span><span class="t">'+esc(t(S.TERM[u.term]))+"</span><b>"+esc(t(u.t))+"</b><span>"+esc(t(u.about))+'</span><span class="note">'+u.lessons.length+" "+esc(U("lessonsWord"))+"</span>");g.appendChild(a);});
 APP.appendChild(section(0,U("unitsH"),g));
 APP.appendChild(el("p",{"class":"note"},esc(U("hubNote"))+' <a href="'+S.MAP+'">'+esc(U("mapLink"))+"</a>."));
 APP.appendChild(creditFooter());
}

function setLang(l,save){if(LANGS.indexOf(l)<0)l="en";lang=l;if(save){try{localStorage.setItem("dm-cmap-lang",l);}catch(e){}}ROOT.setAttribute("lang",l);
 if(window.speechSynthesis)try{speechSynthesis.cancel();}catch(e){}
 if(PAGE.kind==="unit")renderUnit();else if(PAGE.kind==="hub")renderHub();else if(PAGE.kind==="assess")renderAssess();else renderLesson();}
function initLang(){var q=null;try{q=new URLSearchParams(location.search).get("lang");}catch(e){}if(q&&LANGS.indexOf(q)>-1)return q;try{var s=localStorage.getItem("dm-cmap-lang");if(s&&LANGS.indexOf(s)>-1)return s;}catch(e){}var nl=navigator.languages||[navigator.language||"en"];for(var i=0;i!==nl.length;i++){var c=String(nl[i]).slice(0,2).toLowerCase();if(LANGS.indexOf(c)>-1)return c;}return "en";}
try{CANS=JSON.parse(localStorage.getItem("dm-y"+S.YEAR+"-cans")||"{}")||{};}catch(e){CANS={};}
try{CONF=JSON.parse(localStorage.getItem("dm-y"+S.YEAR+"-conf")||"{}")||{};}catch(e){CONF={};}
if(window.speechSynthesis){try{speechSynthesis.getVoices();}catch(e){}}
setLang(initLang(),false);
