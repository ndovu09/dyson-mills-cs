/* ---------- KS2 widgets: turtle, micro:bit simulator, password checker ---------- */
/* Turtle: {challenges:[{text,sol:[prog],max,start:[x,y,heading]}],values:{fd:[..],turn:[..]},pen:bool,code:bool} */
function tFlat(prog,out){out=out||[];prog.forEach(function(b){if(b.k==="rep"){for(var i=0;i!==b.n;i++)tFlat(b.body,out);}else out.push(b);});return out;}
function tCount(prog){var n=0;prog.forEach(function(b){n++;if(b.k==="rep")n+=tCount(b.body);});return n;}
function tSegs(prog,start){var x=start[0],y=start[1],h=start[2],pen=true,s=[];tFlat(prog).forEach(function(b){if(b.k==="fd"){var r=h*Math.PI/180,nx=x+Math.sin(r)*b.v,ny=y-Math.cos(r)*b.v;if(pen)s.push([x,y,nx,ny]);x=nx;y=ny;}else if(b.k==="rt")h+=b.v;else if(b.k==="lt")h-=b.v;else if(b.k==="pu")pen=false;else if(b.k==="pd")pen=true;});return s;}
function tKey(sg){var a=Math.round(sg[0])+","+Math.round(sg[1]),b=Math.round(sg[2])+","+Math.round(sg[3]);return a<b?a+"|"+b:b+"|"+a;}
function tSame(a,b){var A={},B={};a.forEach(function(s){A[tKey(s)]=1;});b.forEach(function(s){B[tKey(s)]=1;});var ka=Object.keys(A),kb=Object.keys(B);if(ka.length!==kb.length)return false;for(var i=0;i!==ka.length;i++)if(!B[ka[i]])return false;return true;}
function tText(prog,ind){ind=ind||"";return prog.map(function(b){if(b.k==="rep")return ind+"for [1.."+b.n+"]\n"+tText(b.body,ind+"  ");return ind+(b.k==="pu"||b.k==="pd"?b.k:b.k+" "+b.v);}).join("\n");}
WID.turtle=function(c,st){
 var box=actBox(t(c.title)||U("tTitle"),t(c.instr));
 st.ch=st.ch||0;st.p=st.p||c.challenges.map(function(){return [];});st.open=st.open==null?null:st.open;
 var VAL=c.values||{fd:[50,100],turn:[90,60,120,45,72]};st.fv=st.fv||VAL.fd[0];st.tv=st.tv||VAL.turn[0];st.rn=st.rn||4;
 var W0=300,H0=300,NS="http://www.w3.org/2000/svg";
 var head=el("div");box.appendChild(head);
 var wrap=el("div",{"class":"tgrid"});var svgBox=el("div",{"class":"tstage"});var side=el("div");wrap.appendChild(svgBox);wrap.appendChild(side);box.appendChild(wrap);
 var fb=feedback();box.appendChild(fb);
 function ch(){return c.challenges[st.ch];}
 function prog(){return st.p[st.ch];}
 function target(){var h=ch();return h.sol?tSegs(h.sol,h.start||[150,250,0]):null;}
 function svgEl(tag,a){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);return e;}
 var svg=svgEl("svg",{viewBox:"0 0 "+W0+" "+H0,role:"img","aria-label":U("tTitle")});svgBox.appendChild(svg);
 var running=false;
 function drawBase(){while(svg.firstChild)svg.removeChild(svg.firstChild);svg.appendChild(svgEl("rect",{x:0,y:0,width:W0,height:H0,fill:"#ffffff"}));
  for(var g=0;g<=W0;g+=50){svg.appendChild(svgEl("line",{x1:g,y1:0,x2:g,y2:H0,stroke:"#eef1f6"}));svg.appendChild(svgEl("line",{x1:0,y1:g,x2:W0,y2:g,stroke:"#eef1f6"}));}
  var tg=target();if(tg)tg.forEach(function(s){svg.appendChild(svgEl("line",{x1:s[0],y1:s[1],x2:s[2],y2:s[3],stroke:"#c9d3e3","stroke-width":8,"stroke-linecap":"round"}));});}
 function turtle(x,y,h){var g=svgEl("g",{transform:"translate("+x+","+y+") rotate("+h+")"});g.appendChild(svgEl("polygon",{points:"0,-11 8,8 0,4 -8,8",fill:"#2b6cb0",stroke:"#ffffff","stroke-width":1.5}));return g;}
 function drawStatic(){drawBase();var h=ch(),s=h.start||[150,250,0];svg.appendChild(turtle(s[0],s[1],s[2]));}
 function run(){if(running)return;var p=prog();if(!p.length){setFb(fb,null,U("tEmpty"));return;}running=true;drawBase();var h=ch(),s=h.start||[150,250,0];
  var x=s[0],y=s[1],hd=s[2],pen=true,steps=tFlat(p),i=0,tur=turtle(x,y,hd);svg.appendChild(tur);var segs=[];
  if(steps.length>400){running=false;setFb(fb,false,U("tTooMany"));return;}
  function step(){if(i>=steps.length){running=false;finish(segs);return;}var b=steps[i++];
   if(b.k==="fd"){var r=hd*Math.PI/180,nx=x+Math.sin(r)*b.v,ny=y-Math.cos(r)*b.v;if(pen){svg.insertBefore(svgEl("line",{x1:x,y1:y,x2:nx,y2:ny,stroke:"#d53f8c","stroke-width":4,"stroke-linecap":"round"}),tur);segs.push([x,y,nx,ny]);}x=nx;y=ny;tone(500,0.04);}
   else if(b.k==="rt")hd+=b.v;else if(b.k==="lt")hd-=b.v;else if(b.k==="pu")pen=false;else if(b.k==="pd")pen=true;
   tur.setAttribute("transform","translate("+x+","+y+") rotate("+hd+")");setTimeout(step,b.k==="fd"?220:110);}
  step();}
 function finish(segs){var tg=target(),n=tCount(prog());
  if(!tg){setFb(fb,true,fill(U("tFree"),{n:n}));yay();return;}
  var off=segs.some(function(s){return s[2]<-1||s[2]>W0+1||s[3]<-1||s[3]>H0+1;});
  if(tSame(segs,tg)){if(ch().max&&n>ch().max){setFb(fb,true,fill(U("tLong"),{n:n,m:ch().max}));tone(660,0.15);}else{setFb(fb,true,fill(U("tDone"),{n:n}));yay();st.solved=st.solved||{};st.solved[st.ch]=1;drawHead();}}
  else{setFb(fb,false,off?U("tOff"):U("tNo"));oops();}}
 function add(b){if(running)return;var p=prog();if(st.open!=null&&p[st.open]&&p[st.open].k==="rep")p[st.open].body.push(b);else{p.push(b);if(b.k==="rep")st.open=p.length-1;}drawProg();}
 var progBox=el("div",{"class":"tprog"}),codeBox=el("pre",{"class":"tcode"});
 function blockLabel(b){if(b.k==="fd")return "⬆ "+U("tMove")+" "+b.v;if(b.k==="rt")return "↻ "+U("tRight")+" "+b.v+"°";if(b.k==="lt")return "↺ "+U("tLeft")+" "+b.v+"°";if(b.k==="pu")return "✋ "+U("tPenUp");if(b.k==="pd")return "✏️ "+U("tPenDown");return "🔁 "+U("tRepeat")+" "+b.n+" "+U("tTimes");}
 function drawProg(){progBox.innerHTML="";var p=prog();
  if(!p.length)progBox.appendChild(el("p",{"class":"note"},esc(U("tEmpty"))));
  p.forEach(function(b,i){var row=el("div",{"class":"tblk "+b.k+(st.open===i?" open":"")});var lab=el("span",null,esc(blockLabel(b)));row.appendChild(lab);
   var del=el("button",{type:"button","class":"btn sm","aria-label":U("remove")},"✖");del.addEventListener("click",function(){if(running)return;p.splice(i,1);if(st.open===i)st.open=null;else if(st.open>i)st.open--;drawProg();});
   if(b.k==="rep"){var op=el("button",{type:"button","class":"btn sm","aria-pressed":st.open===i?"true":"false"},st.open===i?"✔ "+esc(U("tClose")):"➕ "+esc(U("tInside")));op.addEventListener("click",function(){st.open=st.open===i?null:i;drawProg();});row.appendChild(op);
    var inner=el("div",{"class":"tinner"});b.body.forEach(function(x,j){var r2=el("div",{"class":"tblk "+x.k},"<span>"+esc(blockLabel(x))+"</span>");var d2=el("button",{type:"button","class":"btn sm","aria-label":U("remove")},"✖");d2.addEventListener("click",function(){if(running)return;b.body.splice(j,1);drawProg();});r2.appendChild(d2);inner.appendChild(r2);});
    if(!b.body.length)inner.appendChild(el("div",{"class":"note"},esc(U("tInsideEmpty"))));row.appendChild(inner);}
   row.appendChild(del);progBox.appendChild(row);});
  progBox.appendChild(el("div",{"class":"note"},esc(fill(U("tBlocks"),{n:tCount(p)}))+(ch().max?" · "+esc(fill(U("tMax"),{m:ch().max})):"")));
  if(c.code){codeBox.textContent=tText(p)||"# "+U("tEmpty");}}
 function sel(vals,cur,cb,lbl){var s=el("select",{"aria-label":lbl});vals.forEach(function(v){var o=el("option",{value:v},String(v));if(v===cur)o.selected=true;s.appendChild(o);});s.addEventListener("change",function(){cb(Number(s.value));});return s;}
 var pal=el("div",{"class":"tpal"});
 function palRow(btn,s2){var r=el("div",{"class":"row"});r.appendChild(btn);if(s2)r.appendChild(s2);pal.appendChild(r);}
 var bF=el("button",{type:"button","class":"btn"},"⬆ "+esc(U("tMove")));bF.addEventListener("click",function(){add({k:"fd",v:st.fv});});palRow(bF,sel(VAL.fd,st.fv,function(v){st.fv=v;},U("tMove")));
 var bR=el("button",{type:"button","class":"btn"},"↻ "+esc(U("tRight")));bR.addEventListener("click",function(){add({k:"rt",v:st.tv});});
 var bL=el("button",{type:"button","class":"btn"},"↺ "+esc(U("tLeft")));bL.addEventListener("click",function(){add({k:"lt",v:st.tv});});
 var rr=el("div",{"class":"row"});rr.appendChild(bR);rr.appendChild(bL);rr.appendChild(sel(VAL.turn,st.tv,function(v){st.tv=v;},U("tRight")));pal.appendChild(rr);
 if(c.loops!==false){var bP=el("button",{type:"button","class":"btn"},"🔁 "+esc(U("tRepeat")));bP.addEventListener("click",function(){if(running)return;st.open=null;add({k:"rep",n:st.rn,body:[]});});palRow(bP,sel([2,3,4,5,6,8],st.rn,function(v){st.rn=v;},U("tRepeat")));}
 if(c.pen){var r3=el("div",{"class":"row"});var bU=el("button",{type:"button","class":"btn"},"✋ "+esc(U("tPenUp")));bU.addEventListener("click",function(){add({k:"pu"});});var bD=el("button",{type:"button","class":"btn"},"✏️ "+esc(U("tPenDown")));bD.addEventListener("click",function(){add({k:"pd"});});r3.appendChild(bU);r3.appendChild(bD);pal.appendChild(r3);}
 side.appendChild(pal);side.appendChild(progBox);if(c.code){side.appendChild(el("div",{"class":"lbl"},esc(U("tCode"))));side.appendChild(codeBox);}
 var ctr=el("div",{"class":"row"});var go=el("button",{type:"button","class":"btn pri"},"▶ "+esc(U("run")));go.addEventListener("click",run);ctr.appendChild(go);
 var cl=el("button",{type:"button","class":"btn"},"✖ "+esc(U("clear")));cl.addEventListener("click",function(){if(running)return;st.p[st.ch]=[];st.open=null;drawProg();drawStatic();setFb(fb,null,"");});ctr.appendChild(cl);side.appendChild(ctr);
 function drawHead(){head.innerHTML="";if(c.challenges.length>1){var r=el("div",{"class":"row"});c.challenges.forEach(function(h,i){var b=el("button",{type:"button","class":"btn","aria-pressed":st.ch===i?"true":"false"},(st.solved&&st.solved[i]?"✅ ":"")+(i+1));b.addEventListener("click",function(){if(running)return;st.ch=i;st.open=null;drawHead();drawProg();drawStatic();setFb(fb,null,"");});r.appendChild(b);});head.appendChild(r);}
  head.appendChild(el("p",null,"<b>"+esc(t(ch().text))+"</b>"));}
 drawHead();drawProg();drawStatic();return box;};

/* micro:bit simulator: {events:["start","a","b","shake"],actions:[...],goals:[{id,l,icon?}],score:bool} */
var MBI={rock:"0000001110011100111000000",paper:"1111110001100011000111111",scissors:"1100111010001000101011001",skull:"0111010101111110111001110",heart:"0101011111111110111000100",smile:"0000001010000001000101110",sad:"0000001010000000111010001",yes:"0000000001000101010001000",no:"1000101010001000101010001",duck:"0110011100011110111000000",house:"0010001110111110101001110",ghost:"1111110101111111111110101",umbrella:"0111011111001001010001100",star:"0010011111011100101010001"};
var MBD={0:"0110010010100101001001100",1:"0010001100001000010001110",2:"1110000010011001000011110",3:"1111000010001001000111100",4:"0011001010100101111100010",5:"1111110000111100000111110",6:"0001000100011101000101110",7:"1111100010001000100010000",8:"0111010001011101000101110",9:"0111010001011100001000100"};
var MBE={rock:"🪨",paper:"📄",scissors:"✂️",skull:"💀",heart:"❤️",smile:"🙂",sad:"🙁",yes:"✔️",no:"❌",duck:"🦆",house:"🏠",ghost:"👻",umbrella:"☂️",star:"⭐"};
WID.microbit=function(c,st){
 var box=actBox(t(c.title)||U("mbTitle"),t(c.instr));
 var EV=c.events||["start","a","b"];var AC=c.actions||["icon","num","clear"];
 st.p=st.p||{};EV.forEach(function(e){st.p[e]=st.p[e]||[];});st.ev=st.ev||EV[0];st.icon=st.icon||"heart";st.num=st.num==null?1:st.num;st.txt=st.txt||"Hi";st.leds=st.leds||"0000000000001000000000000";
 var SEN=!!c.sensors,RAD=!!c.radio;st.temp=st.temp==null?21:st.temp;st.light=st.light==null?120:st.light;st.cs=st.cs||"light";st.op=st.op||"<";st.cv=st.cv==null?50:st.cv;st.ci=st.ci||"yes";st.ls=st.ls||"temp";st.sn=st.sn==null?1:st.sn;st.log=st.log||[];
 var wrap=el("div",{"class":"tgrid"});var left=el("div");var right=el("div");wrap.appendChild(left);wrap.appendChild(right);box.appendChild(wrap);var fb=feedback();box.appendChild(fb);
 var goalsBox=el("ul",{"class":"cans"});if(c.goals){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(goalsBox);}
 var scr=el("div",{"class":"mbscreen"});var leds=[];for(var i=0;i!==25;i++){var d=el("span",{"class":"led"});leds.push(d);scr.appendChild(d);}
 var ticker=el("div",{"class":"mbtick","aria-live":"polite"});
 var dev=el("div",{"class":"mbdev"});var bA=el("button",{type:"button","class":"mbbtn"},"A");var bB=el("button",{type:"button","class":"mbbtn"},"B");
 dev.appendChild(bA);dev.appendChild(scr);dev.appendChild(bB);left.appendChild(dev);left.appendChild(ticker);
 var simRow=el("div",{"class":"row"});var reset=el("button",{type:"button","class":"btn pri"},"▶ "+esc(U("mbRun")));simRow.appendChild(reset);
 var shake=null;if(EV.indexOf("shake")>-1){shake=el("button",{type:"button","class":"btn"},"🫨 "+esc(U("mbShake")));simRow.appendChild(shake);}left.appendChild(simRow);
 var stopB=null;if(EV.indexOf("forever")>-1){stopB=el("button",{type:"button","class":"btn"},"⏹ "+esc(U("mbStop")));simRow.appendChild(stopB);}
 if(c.usb)left.appendChild(el("p",{"class":"mbusb"},"🔌 "+esc(U("mbUsb"))));
 function slider(lbl,key,min,max,unit){var w=el("label",{"class":"mbsl"});var v=el("b",null,String(st[key])+unit);var r=el("input",{type:"range",min:String(min),max:String(max),value:String(st[key]),"aria-label":lbl});r.addEventListener("input",function(){st[key]=Number(r.value);v.textContent=st[key]+unit;});w.appendChild(el("span",null,esc(lbl)));w.appendChild(r);w.appendChild(v);return w;}
 if(SEN){var sp=el("div",{"class":"mbsens"});sp.appendChild(el("div",{"class":"lbl"},esc(U("mbSensors"))));sp.appendChild(slider("🌡️ "+U("mbTempL"),"temp",-5,40," °C"));sp.appendChild(slider("💡 "+U("mbLightL"),"light",0,255,""));left.appendChild(sp);}
 var leds2=[],tk2=null;if(RAD){var pw=el("div",{"class":"mbpart"});pw.appendChild(el("div",{"class":"lbl"},"📻 "+esc(U("mbPartner"))));var dev2=el("div",{"class":"mbdev sm"});var scr2=el("div",{"class":"mbscreen"});for(var i2=0;i2!==25;i2++){var d2=el("span",{"class":"led"});leds2.push(d2);scr2.appendChild(d2);}dev2.appendChild(scr2);pw.appendChild(dev2);tk2=el("div",{"class":"mbtick","aria-live":"polite"});pw.appendChild(tk2);left.appendChild(pw);}
 var chart=null;if(AC.indexOf("log")>-1){var cw=el("div",{"class":"mbchart"});cw.appendChild(el("div",{"class":"lbl"},"📈 "+esc(U("mbLogT"))));chart=el("canvas",{width:"300",height:"110","aria-label":U("mbLogT"),role:"img"});cw.appendChild(chart);cw.appendChild(el("p",{"class":"note"},esc(U("mbLegend"))));left.appendChild(cw);}
 function drawChart(){if(!chart)return;var g=chart.getContext("2d");if(!g)return;var W2=chart.width,H=chart.height;g.clearRect(0,0,W2,H);g.fillStyle="#fff";g.fillRect(0,0,W2,H);g.strokeStyle="#ccc";g.strokeRect(0.5,0.5,W2-1,H-1);var L=st.log.slice(-30);if(!L.length)return;["temp","light"].forEach(function(k){var pts=L.map(function(p,i){return [i,p[k]];}).filter(function(p){return p[1]!=null;});if(!pts.length)return;var lo=k==="temp"?-5:0,hi=k==="temp"?40:255;g.strokeStyle=k==="temp"?"#c0392b":"#d4a000";g.lineWidth=2;g.beginPath();pts.forEach(function(p,j){var x=6+p[0]*(W2-12)/29,y=H-6-(p[1]-lo)*(H-12)/(hi-lo);if(j)g.lineTo(x,y);else g.moveTo(x,y);});g.stroke();});}
 var score=0,timers=[],seen={};
 function showOn(L2,bits){for(var i=0;i!==25;i++)L2[i].className="led"+(bits.charAt(i)==="1"?" on":"");}
 function show(bits){showOn(leds,bits);}
 var MAIN={show:show,tk:ticker},PART=RAD?{show:function(b){showOn(leds2,b);},tk:tk2}:MAIN,rv=0,fv=null;
 function clearT(){timers.forEach(clearTimeout);timers=[];}
 function exec(list,D){clearT();var tm=0;list.forEach(function(a){timers.push(setTimeout(function(){doA(a,D);},tm));tm+=a.k==="txt"?1200:a.k==="num"&&String(a.v).length>1?900:500;});}
 function doA(a,D){D=D||MAIN;var show=D.show,ticker=D.tk;seen[a.k]=1;if(a.k==="icon"){show(MBI[a.v]);ticker.textContent="";}else if(a.k==="num"){var s=String(a.v);if(s.length===1){show(MBD[s]);ticker.textContent="";}else{show(MBD[s.charAt(s.length-1)]);ticker.textContent=s;}}
  else if(a.k==="txt"){show("0000000000000000000000000");ticker.textContent="➡ "+a.v;}else if(a.k==="clear"){show("0000000000000000000000000");ticker.textContent="";}
  else if(a.k==="leds"){show(a.v);ticker.textContent="";}else if(a.k==="up"){score++;}else if(a.k==="score"){doA({k:"num",v:score},D);}else if(a.k==="rand"){var r=1+Math.floor(Math.random()*6);doA({k:"num",v:r},D);}else if(a.k==="rps"){doA({k:"icon",v:["rock","paper","scissors"][Math.floor(Math.random()*3)]},D);}else if(a.k==="count"){[5,4,3,2,1,0].forEach(function(n,i){timers.push(setTimeout(function(){show(MBD[n]);tone(400+n*60,0.06);},i*600));});timers.push(setTimeout(function(){show(MBI.skull);oops();},3600));}else if(a.k==="tone"){tone(523,0.2);tone(659,0.2,"triangle",0.2);}
  else if(a.k==="temp"){doA({k:"num",v:st.temp},D);}else if(a.k==="light"){doA({k:"num",v:st.light},D);}
  else if(a.k==="if"){var val=a.s==="temp"?st.temp:st.light;var ok=a.op==="<"?val<a.v:val>a.v;if(ok){show(MBI[a.i]||MBI.yes);ticker.textContent="";if(!st.ruleOn){st.ruleOn=1;evalG();}}else{show("0000000000000000000000000");ticker.textContent="";if(!st.ruleOff){st.ruleOff=1;evalG();}}}
  else if(a.k==="log"){var p={};p[a.v]=a.v==="temp"?st.temp:st.light;st.log.push(p);if(st.log.length>60)st.log.shift();drawChart();st.logged=(st.logged||0)+1;if(st.logged===5)evalG();}
  else if(a.k==="send"){tone(1200,0.04);if(RAD&&st.p.recv){rv=a.v;timers.push(setTimeout(function(){st.got=1;exec2(st.p.recv);evalG();},250));}}
  else if(a.k==="rnum"){doA({k:"num",v:rv},D);}}
 var t2=[];function exec2(list){t2.forEach(clearTimeout);t2=[];var tm=0;list.forEach(function(a){t2.push(setTimeout(function(){doA(a,PART);},tm));tm+=a.k==="txt"?1200:500;});}
 function stopF(){if(fv){clearInterval(fv);fv=null;}}
 function tickF(){if(!document.body.contains(scr)){stopF();return;}(st.p.forever||[]).forEach(function(a){doA(a,MAIN);});}
 function fire(e){if(!st.p[e])return;tone(e==="a"?700:e==="b"?900:400,0.05);exec(st.p[e],MAIN);st.fired=st.fired||{};st.fired[e]=1;evalG();}
 bA.addEventListener("click",function(){fire("a");});bB.addEventListener("click",function(){fire("b");});if(shake)shake.addEventListener("click",function(){dev.classList.add("shk");setTimeout(function(){dev.classList.remove("shk");},300);fire("shake");});
 reset.addEventListener("click",function(){score=0;stopF();show("0000000000000000000000000");ticker.textContent="";if(RAD){showOn(leds2,"0000000000000000000000000");tk2.textContent="";}if(st.p.start&&st.p.start.length)fire("start");else evalG();if(st.p.forever&&st.p.forever.length){st.fired=st.fired||{};st.fired.forever=1;setTimeout(function(){tickF();fv=setInterval(tickF,1000);},st.p.start&&st.p.start.length?800:0);}});
 if(stopB)stopB.addEventListener("click",function(){stopF();});
 var tabs=el("div",{"class":"row"});var progBox=el("div",{"class":"tprog"});var pal=el("div",{"class":"tpal"});right.appendChild(tabs);right.appendChild(progBox);right.appendChild(pal);
 function evName(e){return U("mb_"+e);}
 function aLabel(a){if(a.k==="if")return U("mbIf")+" "+(a.s==="temp"?"🌡️":"💡")+" "+a.op+" "+a.v+" → "+(MBE[a.i]||a.i);if(a.k==="log")return U("mbLog")+" "+(a.v==="temp"?"🌡️":"💡");if(a.k==="send")return U("mbSend")+" "+a.v;if(a.k==="icon")return U("mbIcon")+" "+String.fromCharCode(0x2009)+(MBE[a.v]||a.v);if(a.k==="num")return U("mbNum")+" "+a.v;if(a.k==="txt")return U("mbText")+" “"+a.v+"”";if(a.k==="leds")return U("mbLeds");return U("mb"+a.k.charAt(0).toUpperCase()+a.k.slice(1));}
 function drawTabs(){tabs.innerHTML="";EV.forEach(function(e){var b=el("button",{type:"button","class":"btn","aria-pressed":st.ev===e?"true":"false"},esc(evName(e))+(st.p[e].length?" ("+st.p[e].length+")":""));b.addEventListener("click",function(){st.ev=e;drawTabs();drawProg();});tabs.appendChild(b);});}
 function drawProg(){progBox.innerHTML="";var hd=el("div",{"class":"tblk ev"},"<span>"+esc(evName(st.ev))+"</span>");progBox.appendChild(hd);var L=st.p[st.ev];
  if(!L.length)progBox.appendChild(el("p",{"class":"note"},esc(U("mbEmpty"))));
  L.forEach(function(a,i){var r=el("div",{"class":"tblk act2"},"<span>"+esc(aLabel(a))+"</span>");var d=el("button",{type:"button","class":"btn sm","aria-label":U("remove")},"✖");d.addEventListener("click",function(){L.splice(i,1);drawProg();drawTabs();evalG();});r.appendChild(d);progBox.appendChild(r);});}
 function add(a){st.p[st.ev].push(a);drawProg();drawTabs();evalG();}
 var ledEd=null;
 AC.forEach(function(k){var r=el("div",{"class":"row"});var b=el("button",{type:"button","class":"btn"},"➕ "+esc(U(k==="icon"?"mbIcon":k==="num"?"mbNum":k==="txt"?"mbText":"mb"+k.charAt(0).toUpperCase()+k.slice(1))));r.appendChild(b);
  if(k==="icon"){var s=el("select",{"aria-label":U("mbIcon")});Object.keys(MBI).forEach(function(n){var o=el("option",{value:n},MBE[n]);if(n===st.icon)o.selected=true;s.appendChild(o);});s.addEventListener("change",function(){st.icon=s.value;show(MBI[s.value]);});r.appendChild(s);b.addEventListener("click",function(){add({k:"icon",v:st.icon});});}
  else if(k==="num"){var s2=el("select",{"aria-label":U("mbNum")});for(var n=0;n<=9;n++){var o=el("option",{value:n},String(n));if(n===st.num)o.selected=true;s2.appendChild(o);}s2.addEventListener("change",function(){st.num=Number(s2.value);});r.appendChild(s2);b.addEventListener("click",function(){add({k:"num",v:st.num});});}
  else if(k==="txt"){var inp=el("input",{type:"text",maxlength:"12",value:st.txt,"aria-label":U("mbText"),"class":"tin"});inp.addEventListener("input",function(){st.txt=inp.value;});r.appendChild(inp);b.addEventListener("click",function(){if(st.txt.trim())add({k:"txt",v:st.txt.trim()});});}
  else if(k==="if"){var s3=el("select",{"aria-label":U("mbSensors")});[["light","💡 "+U("mbLightL")],["temp","🌡️ "+U("mbTempL")]].forEach(function(x){var o=el("option",{value:x[0]},esc(x[1]));if(x[0]===st.cs)o.selected=true;s3.appendChild(o);});s3.addEventListener("change",function(){st.cs=s3.value;});
   var s4=el("select",{"aria-label":"<>"});["<",">"].forEach(function(x){var o=el("option",{value:x},x);if(x===st.op)o.selected=true;s4.appendChild(o);});s4.addEventListener("change",function(){st.op=s4.value;});
   var s5=el("select",{"aria-label":U("mbNum")});[0,5,10,15,20,25,30,35,40,50,75,100,150,200,250].forEach(function(x){var o=el("option",{value:x},String(x));if(x===st.cv)o.selected=true;s5.appendChild(o);});s5.addEventListener("change",function(){st.cv=Number(s5.value);});
   var s6=el("select",{"aria-label":U("mbIcon")});Object.keys(MBI).forEach(function(n){var o=el("option",{value:n},MBE[n]);if(n===st.ci)o.selected=true;s6.appendChild(o);});s6.addEventListener("change",function(){st.ci=s6.value;});
   [s3,s4,s5,s6].forEach(function(x){r.appendChild(x);});b.addEventListener("click",function(){add({k:"if",s:st.cs,op:st.op,v:st.cv,i:st.ci});});}
  else if(k==="log"){var s7=el("select",{"aria-label":U("mbSensors")});[["temp","🌡️ "+U("mbTempL")],["light","💡 "+U("mbLightL")]].forEach(function(x){var o=el("option",{value:x[0]},esc(x[1]));if(x[0]===st.ls)o.selected=true;s7.appendChild(o);});s7.addEventListener("change",function(){st.ls=s7.value;});r.appendChild(s7);b.addEventListener("click",function(){add({k:"log",v:st.ls});});}
  else if(k==="send"){var s8=el("select",{"aria-label":U("mbSend")});for(var n2=0;n2<=9;n2++){var o2=el("option",{value:n2},String(n2));if(n2===st.sn)o2.selected=true;s8.appendChild(o2);}s8.addEventListener("change",function(){st.sn=Number(s8.value);});r.appendChild(s8);b.addEventListener("click",function(){add({k:"send",v:st.sn});});}
  else if(k==="leds"){ledEd=el("div",{"class":"mbscreen ed"});for(var j=0;j!==25;j++){(function(j){var d=el("button",{type:"button","class":"led"+(st.leds.charAt(j)==="1"?" on":""),"aria-label":"LED "+(j+1)});d.addEventListener("click",function(){st.leds=st.leds.slice(0,j)+(st.leds.charAt(j)==="1"?"0":"1")+st.leds.slice(j+1);d.className="led"+(st.leds.charAt(j)==="1"?" on":"");});ledEd.appendChild(d);})(j);}r.appendChild(ledEd);b.addEventListener("click",function(){add({k:"leds",v:st.leds});});}
  else b.addEventListener("click",function(){add({k:k});});
  pal.appendChild(r);});
 function has(e,k,v){return (st.p[e]||[]).some(function(a){return a.k===k&&(v==null||a.v===v);});}
 var G={startIcon:function(){return has("start","icon")||has("start","leds");},startText:function(){return has("start","txt");},aIcon:function(g){return has("a","icon",g.icon)||(!g.icon&&has("a","icon"));},bIcon:function(){return has("b","icon")||has("b","leds");},
  aNum:function(){return has("a","num");},bText:function(){return has("b","txt");},abDiff:function(){return st.p.a.length&&st.p.b.length&&JSON.stringify(st.p.a)!==JSON.stringify(st.p.b);},clear:function(){return EV.some(function(e){return has(e,"clear");});},
  leds:function(){return EV.some(function(e){return has(e,"leds");});},counter:function(){var a=st.p.a||[];var u=-1,s=-1;a.forEach(function(x,i){if(x.k==="up"&&u<0)u=i;if(x.k==="score")s=i;});return u>-1&&s>u;},dice:function(){return has("shake","rand");},rps:function(){return has("shake","rps");},countdown:function(){return EV.some(function(e){return has(e,"count");});},sound:function(){return EV.some(function(e){return has(e,"tone");});},
  tested:function(){return st.fired&&Object.keys(st.fired).length>=2;},
  fTemp:function(){return has("forever","temp");},fLight:function(){return has("forever","light");},ifRule:function(g){return (st.p.forever||[]).some(function(a){return a.k==="if"&&(!g.s||a.s===g.s);});},ruleBoth:function(){return !!(st.ruleOn&&st.ruleOff);},
  logData:function(){return (st.logged||0)>=5;},logBoth:function(){return has("forever","log","temp")&&has("forever","log","light");},send:function(){return EV.some(function(e){return has(e,"send");});},recv:function(){return (st.p.recv||[]).length>0;},got:function(){return !!st.got;},startIcon2:function(){return (st.p.start||[]).length>0;}};
 function evalG(){if(!c.goals)return;goalsBox.innerHTML="";var all=true;c.goals.forEach(function(g){var ok=G[g.id]?G[g.id](g):false;if(!ok)all=false;goalsBox.appendChild(el("li",null,'<span class="tick">'+(ok?"✓":"")+"</span> "+esc(t(g.l))));});
  if(all&&!st.done){st.done=1;yay();setFb(fb,true,U("mbAll"));}}
 show("0000000000000000000000000");drawTabs();drawProg();evalG();return box;};

/* Password checker: {instr} */
WID.password=function(c,st){
 var box=actBox(t(c.title)||U("pwTitle"),t(c.instr));box.appendChild(el("p",{"class":"note"},"⚠️ "+esc(U("pwNever"))));
 var inp=el("input",{type:"text",autocomplete:"off",spellcheck:"false","class":"tin wide","aria-label":U("pwTitle")});inp.value=st.v||"";box.appendChild(inp);
 var bar=el("div",{"class":"pwbar"});var fillb=el("span");bar.appendChild(fillb);box.appendChild(bar);var lab=el("p",{"class":"big"});box.appendChild(lab);var ul2=el("ul",{"class":"cans"});box.appendChild(ul2);
 var COMMON=["password","123456","12345678","qwerty","abc123","111111","letmein","football","iloveyou","admin","welcome","monkey","dragon","passwort","motdepasse","azerty","luxembourg"];
 function draw(){var v=inp.value;st.v=v;var lo=v.toLowerCase();var ck=[["pwLen",v.length>=8],["pwLong",v.length>=12],["pwUpper",/[A-Z]/.test(v)],["pwLower",/[a-z]/.test(v)],["pwNum",/[0-9]/.test(v)],["pwSym",/[^A-Za-z0-9]/.test(v)],["pwCommon",v.length>0&&!COMMON.some(function(w){return lo.indexOf(w)>-1;})]];
  var sc=ck.filter(function(x){return x[1];}).length;if(!ck[6][1])sc=Math.min(sc,1);if(v.length<6)sc=Math.min(sc,2);
  ul2.innerHTML="";ck.forEach(function(x){ul2.appendChild(el("li",null,'<span class="tick">'+(x[1]?"✓":"")+"</span> "+esc(U(x[0]))));});
  var pct=Math.round(sc/7*100);fillb.style.width=pct+"%";fillb.className=sc<3?"weak":sc<5?"mid":"strong";lab.textContent=v?(sc<3?"🔴 "+U("pwWeak"):sc<5?"🟠 "+U("pwOk"):"🟢 "+U("pwStrong")):"";}
 inp.addEventListener("input",draw);draw();
 box.appendChild(el("p",{"class":"note"},"💡 "+esc(U("pwTip"))));return box;};

/* Kiosk quiz: {slides:[{id,e,title,text,btns:[{l,to}]}],start,fix:[{s,b,wrong}]}: play it, then find and fix broken buttons */
WID.kiosk=function(c,st){
 var box=actBox(t(c.title)||U("kTitle"),t(c.instr));
 var S0={};c.slides.forEach(function(s){S0[s.id]=s;});
 st.links=st.links||(function(){var m={};c.slides.forEach(function(s){(s.btns||[]).forEach(function(b,i){m[s.id+"|"+i]=b.to;});});(c.fix||[]).forEach(function(f){m[f.s+"|"+f.b]=f.wrong;});return m;})();
 st.cur=st.cur||c.start||c.slides[0].id;st.mode=st.mode||"play";
 var tabs=el("div",{"class":"row"});var body=el("div");var fb=feedback();box.appendChild(tabs);box.appendChild(body);box.appendChild(fb);
 function drawTabs(){tabs.innerHTML="";[["play","kPlay"],["fix","kFix"]].forEach(function(m){if(m[0]==="fix"&&!c.fix)return;var b=el("button",{type:"button","class":"btn","aria-pressed":st.mode===m[0]?"true":"false"},esc(U(m[1])));b.addEventListener("click",function(){st.mode=m[0];setFb(fb,null,"");drawTabs();draw();});tabs.appendChild(b);});}
 function draw(){body.innerHTML="";if(st.mode==="play"){var s=S0[st.cur];var sl=el("div",{"class":"kslide"});sl.appendChild(el("div",{"class":"kemoji","aria-hidden":"true"},s.e||""));sl.appendChild(el("h4",null,esc(t(s.title))));if(s.text)sl.appendChild(el("p",null,esc(t(s.text))));
   var r=el("div",{"class":"row"});(s.btns||[]).forEach(function(b,i){var bt=el("button",{type:"button","class":"btn kbtn"},esc(t(b.l)));bt.addEventListener("click",function(){var to=st.links[s.id+"|"+i];if(!S0[to]){setFb(fb,false,U("kBroken"));oops();return;}tone(600,0.05);st.cur=to;draw();});r.appendChild(bt);});sl.appendChild(r);body.appendChild(sl);
   var hm=el("button",{type:"button","class":"btn"},"🏠 "+esc(U("kRestart")));hm.addEventListener("click",function(){st.cur=c.start||c.slides[0].id;setFb(fb,null,"");draw();});body.appendChild(hm);return;}
  body.appendChild(el("p",null,esc(U("kFixIntro"))));
  var tb=el("table",{"class":"akey"});tb.appendChild(el("tr",null,"<th>"+esc(U("kSlide"))+"</th><th>"+esc(U("kButton"))+"</th><th>"+esc(U("kGoes"))+"</th>"));
  c.slides.forEach(function(s){(s.btns||[]).forEach(function(b,i){var tr=el("tr");tr.appendChild(el("td",null,(s.e||"")+" "+esc(t(s.title))));tr.appendChild(el("td",null,esc(t(b.l))));var td=el("td");var se=el("select",{"aria-label":t(b.l)});
    c.slides.forEach(function(o){var op=el("option",{value:o.id},(o.e||"")+" "+esc(t(o.title)));if(st.links[s.id+"|"+i]===o.id)op.selected=true;se.appendChild(op);});se.addEventListener("change",function(){st.links[s.id+"|"+i]=se.value;});td.appendChild(se);tr.appendChild(td);tb.appendChild(tr);});});
  body.appendChild(tb);var ck=el("button",{type:"button","class":"btn pri"},"✔ "+esc(U("check")));ck.addEventListener("click",function(){var bad=0;c.slides.forEach(function(s){(s.btns||[]).forEach(function(b,i){if(st.links[s.id+"|"+i]!==b.to)bad++;});});if(bad){setFb(fb,false,fill(U("kStill"),{n:bad}));oops();}else{setFb(fb,true,U("kFixed"));yay();}});body.appendChild(ck);}
 drawTabs();draw();return box;};

/* Mini spreadsheet: {cols:["A","B"],rows:n,cells:{A1:"x"},lock:["A1"],tasks:[{cell,expect,formula:bool,l}],chart:{labels:"A2:A5",values:"B2:B5",title}} */
function shRef(r){var m=/^([A-Z])([0-9]+)$/.exec(r);return m?{c:m[1],r:Number(m[2])}:null;}
function shRange(a,b){var A=shRef(a),B=shRef(b),out=[];if(!A||!B)return out;for(var c=A.c.charCodeAt(0);c<=B.c.charCodeAt(0);c++)for(var r=A.r;r<=B.r;r++)out.push(String.fromCharCode(c)+r);return out;}
WID.sheet=function(c,st){
 var box=actBox(t(c.title)||U("shTitle"),t(c.instr));
 st.v=st.v||JSON.parse(JSON.stringify(c.cells||{}));
 var cols=c.cols,rows=c.rows,lock={};(c.lock||[]).forEach(function(k){lock[k]=1;});
 function raw(k){var v=st.v[k];if(Array.isArray(v))return t(v);return v==null?"":String(v);}
 function val(k,depth){depth=depth||0;if(depth>20)return NaN;var s=raw(k).trim();if(s.charAt(0)!=="=")return s===""?"":(isNaN(Number(s))?s:Number(s));return calc(s.slice(1),depth+1);}
 function num(k,d){var v=val(k,d);return typeof v==="number"?v:(v===""?0:NaN);}
 function calc(f,d){var e=f.toUpperCase().replace(/\s+/g,"");
  e=e.replace(/(SUM|AVERAGE|MAX|MIN|COUNT)\(([A-Z][0-9]+):([A-Z][0-9]+)\)/g,function(_,fn,a,b){var vs=shRange(a,b).map(function(k){return val(k,d);}).filter(function(x){return typeof x==="number";});if(fn==="COUNT")return String(vs.length);if(!vs.length)return "0";if(fn==="SUM")return String(vs.reduce(function(p,q){return p+q;},0));if(fn==="AVERAGE")return String(vs.reduce(function(p,q){return p+q;},0)/vs.length);if(fn==="MAX")return String(Math.max.apply(null,vs));return String(Math.min.apply(null,vs));});
  e=e.replace(/[A-Z][0-9]+/g,function(k){var n=num(k,d);return isNaN(n)?"NaN":"("+n+")";});
  if(!/^[0-9+\-*\/(). NaN]*$/.test(e))return "#ERROR";try{var r=Function("return ("+e+");")();if(typeof r!=="number"||!isFinite(r))return "#ERROR";return Math.round(r*1000)/1000;}catch(x){return "#ERROR";}}
 var wrap=el("div",{"class":"shwrap"});var tb=el("table",{"class":"sheet"});wrap.appendChild(tb);box.appendChild(wrap);
 var bar=el("div",{"class":"row"});var nameBox=el("span",{"class":"shname"},"A1");var fx=el("input",{type:"text","class":"tin wide","aria-label":U("shFormula")});bar.appendChild(nameBox);bar.appendChild(fx);box.insertBefore(bar,wrap);
 var cur=null;var fb=feedback();
 function draw(){tb.innerHTML="";var hr=el("tr");hr.appendChild(el("th"));cols.forEach(function(cc){hr.appendChild(el("th",null,cc));});tb.appendChild(hr);
  for(var r=1;r<=rows;r++){var tr=el("tr");tr.appendChild(el("th",null,String(r)));cols.forEach(function(cc){var k=cc+r;var v=val(k);var td=el("td",{"class":(cur===k?"cur ":"")+(lock[k]?"lock ":"")+(typeof v==="number"?"n":""),tabindex:"0","aria-label":k},esc(v===""?"":String(v)));td.addEventListener("click",function(){sel(k);});td.addEventListener("keydown",function(ev){if(ev.key==="Enter"){sel(k);fx.focus();}});tr.appendChild(td);});tb.appendChild(tr);}
  drawChart();evalT();}
 function sel(k){cur=k;nameBox.textContent=k;fx.value=raw(k);fx.disabled=!!lock[k];draw();if(!lock[k])fx.focus();}
 fx.addEventListener("keydown",function(ev){if(ev.key==="Enter"&&cur&&!lock[cur]){st.v[cur]=fx.value;tone(700,0.04);var m=shRef(cur);if(m&&m.r<rows){sel(m.c+(m.r+1));}else draw();}});
 fx.addEventListener("change",function(){if(cur&&!lock[cur]){st.v[cur]=fx.value;draw();}});
 var chartBox=el("div",{"class":"shchart"});box.appendChild(chartBox);
 function drawChart(){if(!c.chart){return;}chartBox.innerHTML="";var L=shRange.apply(null,c.chart.labels.split(":")),V=shRange.apply(null,c.chart.values.split(":"));var data=V.map(function(k,i){return {l:String(val(L[i])),v:num(k)};}).filter(function(d){return !isNaN(d.v);});
  if(!data.length)return;var mx=Math.max.apply(null,data.map(function(d){return d.v;}))||1;var W=320,H=180,bw=Math.floor((W-40)/data.length);var s='<svg viewBox="0 0 '+W+' '+(H+40)+'" role="img" aria-label="'+esc(t(c.chart.title)||"chart")+'"><text x="'+(W/2)+'" y="14" text-anchor="middle" font-size="13" font-weight="700">'+esc(t(c.chart.title)||"")+'</text>';
  data.forEach(function(d,i){var h=Math.max(0,Math.round(d.v/mx*(H-40)));var x=30+i*bw+4,y=H-h;s+='<rect x="'+x+'" y="'+y+'" width="'+(bw-8)+'" height="'+h+'" fill="'+["#4c97ff","#ff8c1a","#59c059","#9966ff","#ff6680","#0fbdbc"][i%6]+'" rx="3"></rect><text x="'+(x+(bw-8)/2)+'" y="'+(y-4)+'" font-size="11" text-anchor="middle">'+esc(String(d.v))+'</text><text x="'+(x+(bw-8)/2)+'" y="'+(H+14)+'" font-size="10" text-anchor="middle">'+esc(d.l.slice(0,10))+"</text>";});
  s+='<line x1="28" y1="'+H+'" x2="'+(W-6)+'" y2="'+H+'" stroke="#333"></line></svg>';chartBox.innerHTML=s;}
 var tl=el("ul",{"class":"cans"});if(c.tasks){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(tl);}box.appendChild(fb);
 function evalT(){if(!c.tasks)return;tl.innerHTML="";var all=true;c.tasks.forEach(function(k){var v=val(k.cell);var ok=(k.expect==null?raw(k.cell)!=="":String(v)===String(k.expect))&&(!k.formula||raw(k.cell).trim().charAt(0)==="=");if(!ok)all=false;tl.appendChild(el("li",null,'<span class="tick">'+(ok?"✓":"")+"</span> "+esc(t(k.l))));});if(all&&!st.done){st.done=1;yay();setFb(fb,true,U("shDone"));}}
 var rs=el("button",{type:"button","class":"btn"},"↺ "+esc(U("startOver")));rs.addEventListener("click",function(){st.v=JSON.parse(JSON.stringify(c.cells||{}));st.done=0;setFb(fb,null,"");draw();});box.appendChild(rs);
 box.appendChild(el("p",{"class":"note"},esc(U("shHelp"))));
 draw();return box;};

/* Gear maker (duplicate and repeat): {target:n} */
WID.gear=function(c,st){
 var box=actBox(t(c.title)||U("gTitle"),t(c.instr));st.a=st.a||45;st.n=st.n||3;
 var row=el("div",{"class":"row"});var NS="http://www.w3.org/2000/svg";
 function sel(lbl,vals,cur,cb){var w=el("label",{"class":"lbl"},esc(lbl)+" ");var s=el("select");vals.forEach(function(v){var o=el("option",{value:v},String(v));if(v===cur)o.selected=true;s.appendChild(o);});s.addEventListener("change",function(){cb(Number(s.value));draw();});w.appendChild(s);return w;}
 row.appendChild(sel(U("gAngle"),[10,12,15,18,20,24,30,36,40,45,60,72,90],st.a,function(v){st.a=v;}));row.appendChild(sel(U("gCopies"),[1,2,3,4,5,6,7,8,9,10,11,12,15,18,20,24,30,36],st.n,function(v){st.n=v;}));box.appendChild(row);
 var svgW=el("div",{"class":"tstage"});box.appendChild(svgW);var fb=feedback();box.appendChild(fb);
 function draw(){var s='<svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="70" fill="#9ec5fe" stroke="#2b6cb0" stroke-width="2"></circle><circle cx="120" cy="120" r="12" fill="#fff" stroke="#2b6cb0"></circle>';
  for(var i=0;i<st.n;i++){var r=i*st.a;s+='<rect x="112" y="30" width="16" height="24" rx="2" fill="'+(i===0?"#ff8c1a":"#2b6cb0")+'" opacity="0.85" transform="rotate('+r+' 120 120)"></rect>';}
  s+="</svg>";svgW.innerHTML=s;var tot=st.a*st.n;
  if(tot===360&&st.n===c.target){setFb(fb,true,fill(U("gDone"),{n:st.n,a:st.a}));if(!st.ok){st.ok=1;yay();}}
  else if(tot>360)setFb(fb,false,fill(U("gOver"),{t:tot}));else if(tot===360)setFb(fb,null,fill(U("gEven"),{n:st.n,m:c.target}));else setFb(fb,null,fill(U("gGap"),{t:tot}));}
 box.appendChild(el("p",{"class":"note"},"💡 "+esc(fill(U("gTip"),{n:c.target}))));draw();return box;};

/* HTML/CSS editor with live preview: {html,css,files:["html","css"],tasks:[{sel,min,l}|{css:regex,l}|{text:regex,l}]} */
WID.html=function(c,st){
 var box=actBox(t(c.title)||U("hTitle"),t(c.instr));
 st.h=st.h!=null?st.h:(c.html||"");st.c=st.c!=null?st.c:(c.css||"");st.f=st.f||"html";
 var files=c.files||["html"];var tabs=el("div",{"class":"row"});box.appendChild(tabs);
 var ta=el("textarea",{"class":"hcode",spellcheck:"false",autocapitalize:"off",autocomplete:"off","aria-label":"code"});box.appendChild(ta);
 var pv=el("iframe",{"class":"hprev",sandbox:"",title:U("hPreview")});box.appendChild(el("div",{"class":"lbl"},"👀 "+esc(U("hPreview"))));box.appendChild(pv);
 var tl=el("ul",{"class":"cans"});var fb=feedback();if(c.tasks){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(tl);}box.appendChild(fb);
 function drawTabs(){tabs.innerHTML="";files.forEach(function(f){var b=el("button",{type:"button","class":"btn","aria-pressed":st.f===f?"true":"false"},f==="html"?"index.html":"style.css");b.addEventListener("click",function(){st.f=f;ta.value=f==="html"?st.h:st.c;drawTabs();});tabs.appendChild(b);});}
 var tmr=null;
 function render(){var doc=st.h;var css=files.indexOf("css")>-1?st.c:"";var base='<base target="_blank"><style>body{font-family:sans-serif;margin:8px}img{max-width:100%;min-width:40px;min-height:30px;background:#eef1f6}</style><style>'+css.replace(/<\/style/gi,"")+"</style>";
  doc=doc.replace(/<link[^>]*>/gi,"");doc=doc.replace(/<script[\s\S]*?<\/script>/gi,"");doc=doc.replace(/(<img\b[^>]*?)\ssrc=(["'])(?!https?:|data:)[^"']*\2/gi,"$1");
  pv.srcdoc=/<head[^>]*>/i.test(doc)?doc.replace(/<head[^>]*>/i,function(m){return m+base;}):base+doc;evalT();}
 function evalT(){if(!c.tasks)return;tl.innerHTML="";var d=null;try{d=new DOMParser().parseFromString(st.h,"text/html");}catch(e){}
  var all=true;c.tasks.forEach(function(k){var ok=false;try{if(k.sel)ok=d&&d.querySelectorAll(k.sel).length>=(k.min||1);else if(k.css)ok=new RegExp(k.css,"i").test(st.c);else if(k.text)ok=new RegExp(k.text,"i").test(st.h);else if(k.link)ok=/<link[^>]+href=["']?style\.css/i.test(st.h);}catch(e){}if(!ok)all=false;tl.appendChild(el("li",null,'<span class="tick">'+(ok?"✓":"")+"</span> "+esc(t(k.l))));});
  if(all&&!st.done){st.done=1;yay();setFb(fb,true,U("hDone"));}}
 ta.addEventListener("input",function(){if(st.f==="html")st.h=ta.value;else st.c=ta.value;clearTimeout(tmr);tmr=setTimeout(render,400);});
 ta.addEventListener("keydown",function(ev){if(ev.key==="Tab"){ev.preventDefault();var s=ta.selectionStart;ta.value=ta.value.slice(0,s)+"  "+ta.value.slice(ta.selectionEnd);ta.selectionStart=ta.selectionEnd=s+2;ta.dispatchEvent(new Event("input"));}});
 var r=el("div",{"class":"row"});var rs=el("button",{type:"button","class":"btn"},"↺ "+esc(U("startOver")));rs.addEventListener("click",function(){st.h=c.html||"";st.c=c.css||"";st.done=0;ta.value=st.f==="html"?st.h:st.c;setFb(fb,null,"");render();});r.appendChild(rs);box.appendChild(r);
 box.appendChild(el("p",{"class":"note"},esc(U("hHelp"))));
 ta.value=st.f==="html"?st.h:st.c;drawTabs();render();return box;};

/* Mini Python (teaching subset): print, input, variables, + - * / // % **, str/int/float/len/round/abs/max/min/sum/sorted, random.randint/choice/shuffle, if/elif/else, for (range, lists, strings), while, break/continue, def with parameters and return, global, lists ([ ], indexes, append, pop, remove, insert, sort, in), string methods (lower, upper, strip, title, capitalize, replace, split, isdigit, startswith, endswith, count), comments. */
function PyErr(kind,msg,line){this.kind=kind;this.msg=msg;this.line=line;}
function NeedIn(prompt){this.prompt=prompt;}
function PyRet(v){this.v=v;}function PyBrk(){}function PyCont(){}
function pyStr(v){if(typeof v==="string"&&v.indexOf("'")>-1&&v.indexOf('"')<0)return '"'+v.replace(/\\/g,"\\\\").replace(/\n/g,"\\n")+'"';if(typeof v==="string")return "'"+v.replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/\n/g,"\\n").replace(/\t/g,"\\t")+"'";return pyRepr(v);}
function pyRepr(v){if(v&&v.__cls)return "<__main__."+v.__cls.name+" object>";if(v===true)return "True";if(v===false)return "False";if(v==null)return "None";if(Array.isArray(v))return "["+v.map(pyStr).join(", ")+"]";return String(v);}
function pyTn(v){return v&&v.__cls?"'"+v.__cls.name+"'":v&&v.__tu?"'Turtle'":v&&v.__scr?"'Screen'":typeof v==="string"?"'str'":typeof v==="boolean"?"'bool'":Array.isArray(v)?"'list'":v==null?"'NoneType'":(typeof v==="number"&&!Number.isInteger(v))?"'float'":"'int'";}
function pyEq(a,b){if(Array.isArray(a)&&Array.isArray(b)){if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(!pyEq(a[i],b[i]))return false;return true;}return a===b;}
function pyHas(env,nm){for(var e=env;e;e=e.__g){if(Object.prototype.hasOwnProperty.call(e,nm))return e;}return null;}
function pyObjGet(o,nm,line){if(Object.prototype.hasOwnProperty.call(o.__d,nm))return o.__d[nm];if(Object.prototype.hasOwnProperty.call(o.__cls.a,nm))return o.__cls.a[nm];if(o.__cls.m[nm])throw new PyErr("SyntaxError","use brackets to call ."+nm+"( )",line);throw new PyErr("AttributeError","'"+o.__cls.name+"' object has no attribute '"+nm+"'",line);}
function pyInvoke(ctx,F,a,label,line){var ps=F.params||[];if(a.length!==ps.length)throw new PyErr("TypeError",label+"() takes "+ps.length+" positional argument"+(ps.length===1?"":"s")+" but "+a.length+(a.length===1?" was":" were")+" given",line);
 if(++ctx.depth>60)throw new PyErr("RecursionError","maximum recursion depth exceeded",line);
 var loc={};Object.defineProperty(loc,"__g",{value:ctx.genv,enumerable:false});Object.defineProperty(loc,"__gl",{value:{},enumerable:false});ps.forEach(function(q,i){loc[q]=a[i];});
 var saveLoop=ctx.loop;ctx.loop=0;try{ctx.runBlock(F.body||F,loc);}catch(r){if(r instanceof PyRet){ctx.depth--;ctx.loop=saveLoop;return r.v;}ctx.depth--;ctx.loop=saveLoop;throw r;}ctx.depth--;ctx.loop=saveLoop;return null;}
function pyObjCall(ctx,o,nm,a,line){var F=o.__cls.m[nm];if(!F){if(Object.prototype.hasOwnProperty.call(o.__d,nm))throw new PyErr("TypeError","'"+pyTn(o.__d[nm]).slice(1,-1)+"' object is not callable",line);throw new PyErr("AttributeError","'"+o.__cls.name+"' object has no attribute '"+nm+"'",line);}return pyInvoke(ctx,F,[o].concat(a),o.__cls.name+"."+nm,line);}
function pyNew(ctx,C,a,line){var o={__cls:C,__d:{}};if(C.m.__init__){var r=pyInvoke(ctx,C.m.__init__,[o].concat(a),C.name+".__init__",line);if(r!=null)throw new PyErr("TypeError","__init__() should return None",line);}else if(a.length)throw new PyErr("TypeError",C.name+"() takes no arguments",line);return o;}
function pyPath(E,path,line){var parts=path.split("."),H=pyHas(E,parts[0]);if(!H)throw new PyErr("NameError","name '"+parts[0]+"' is not defined",line);var o=H[parts[0]];for(var i=1;i<parts.length;i++){if(!o||!o.__cls)throw new PyErr("AttributeError","'"+pyTn(o).slice(1,-1)+"' object has no attribute '"+parts[i]+"'",line);o=pyObjGet(o,parts[i],line);}return o;}
function pyTok(s,line){var out=[],i=0,m;var re=/\s*(?:(\d+\.\d+|\d+)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)?)|(\.[A-Za-z_][A-Za-z0-9_]*)|(\/\/|\*\*|==|!=|<=|>=|[-+*\/%<>(),\[\]]))/y;
 while(i<s.length){if(/^\s*$/.test(s.slice(i)))break;re.lastIndex=i;m=re.exec(s);if(!m)throw new PyErr("SyntaxError","invalid syntax near “"+s.slice(i).trim().slice(0,12)+"”",line);i=re.lastIndex;
  if(m[1])out.push({t:"n",v:m[1]});else if(m[2])out.push({t:"s",v:m[2].slice(1,-1).replace(/\\n/g,"\n").replace(/\\t/g,"\t").replace(/\\(["'\\])/g,"$1")});else if(m[3])out.push({t:"i",v:m[3]});else if(m[4])out.push({t:"m",v:m[4].slice(1)});else out.push({t:"o",v:m[5]});}
 return out;}
function pyMeth(o,m,a,line){
 if(o&&o.__tu)return pyTurtleCall(o,m,a,line);
 if(o&&o.__scr){if(/^(bgcolor|title|setup|exitonclick|mainloop|tracer|update|colormode|bye)$/.test(m))return pyTurtleCall(o.root,m,a,line);throw new PyErr("AttributeError","screen."+m+"() does not work on this page yet: try it in IDLE",line);}
 if(typeof o==="string"){
  if(m==="lower")return o.toLowerCase();if(m==="upper")return o.toUpperCase();if(m==="strip")return o.trim();
  if(m==="title")return o.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g,function(x,p1,p2){return p1+p2.toUpperCase();});
  if(m==="capitalize")return o.charAt(0).toUpperCase()+o.slice(1).toLowerCase();
  if(m==="replace")return o.split(String(a[0])).join(String(a[1]));
  if(m==="split")return a.length&&a[0]!=null?o.split(String(a[0])):o.trim().split(/\s+/).filter(function(x){return x!=="";});
  if(m==="isdigit")return /^\d+$/.test(o);if(m==="startswith")return o.indexOf(a[0])===0;if(m==="endswith")return o.slice(-String(a[0]).length)===a[0];
  if(m==="count")return o.split(String(a[0])).length-1;
  if(m==="join"){if(!Array.isArray(a[0]))throw new PyErr("TypeError","join( ) needs a list",line);a[0].forEach(function(x){if(typeof x!=="string")throw new PyErr("TypeError","sequence item: expected str instance, "+pyTn(x).replace(/'/g,"")+" found",line);});return a[0].join(o);}
  throw new PyErr("AttributeError","'str' object has no attribute '"+m+"'",line);}
 if(Array.isArray(o)){
  if(m==="append"){o.push(a[0]);return null;}if(m==="insert"){o.splice(a[0],0,a[1]);return null;}
  if(m==="pop"){if(!o.length)throw new PyErr("IndexError","pop from empty list",line);var k=a.length?a[0]:o.length-1;if(k<0)k+=o.length;if(k<0||k>=o.length)throw new PyErr("IndexError","pop index out of range",line);return o.splice(k,1)[0];}
  if(m==="remove"){for(var i=0;i<o.length;i++)if(pyEq(o[i],a[0])){o.splice(i,1);return null;}throw new PyErr("ValueError","list.remove(x): x not in list",line);}
  if(m==="index"){for(var j=0;j<o.length;j++)if(pyEq(o[j],a[0]))return j;throw new PyErr("ValueError",pyStr(a[0])+" is not in list",line);}
  if(m==="count"){return o.filter(function(x){return pyEq(x,a[0]);}).length;}
  if(m==="sort"){o.sort(function(x,y){return x<y?-1:x>y?1:0;});return null;}if(m==="reverse"){o.reverse();return null;}
  throw new PyErr("AttributeError","'list' object has no attribute '"+m+"'",line);}
 throw new PyErr("AttributeError",pyTn(o)+" object has no attribute '"+m+"'",line);}
function pyEval(src,env,line,ctx){var tk=pyTok(src,line),p=0,sk=0;
 function peek(){return tk[p];}function eat(v){var x=tk[p];if(!x||(v&&x.v!==v))throw new PyErr("SyntaxError",v?"expected '"+v+"'":"invalid syntax",line);p++;return x;}
 function or_(){var a=and_();while(peek()&&peek().t==="i"&&peek().v==="or"){p++;var t0=truthy(a);if(t0)sk++;var b=and_();if(t0)sk--;else a=b;}return sk?null:a;}
 function and_(){var a=not_();while(peek()&&peek().t==="i"&&peek().v==="and"){p++;var f0=!truthy(a);if(f0)sk++;var b=not_();if(f0)sk--;else a=b;}return sk?null:a;}
 function not_(){if(peek()&&peek().t==="i"&&peek().v==="not"){p++;return !truthy(not_());}return cmp();}
 function isIn(){var x=peek();if(!x||x.t!=="i")return 0;if(x.v==="in")return 1;if(x.v==="not"&&tk[p+1]&&tk[p+1].t==="i"&&tk[p+1].v==="in")return 2;return 0;}
 function contains(b,a){if(Array.isArray(b))return b.some(function(x){return pyEq(x,a);});if(typeof b==="string"){if(typeof a!=="string")throw new PyErr("TypeError","'in <string>' requires string as left operand, not "+pyTn(a).replace(/'/g,""),line);return b.indexOf(a)>-1;}throw new PyErr("TypeError","argument of type "+pyTn(b)+" is not iterable",line);}
 function cmp(){var a=add();var ops=["==","!=","<",">","<=",">="];while(peek()&&(ops.indexOf(peek().v)>-1&&peek().t==="o"||isIn())){var k=isIn();if(k){p+=k;var bb=add();if(sk){a=null;continue;}a=k===1?contains(bb,a):!contains(bb,a);continue;}var o=eat().v,b=add();if(sk){a=null;continue;}if((o!=="=="&&o!=="!=")&&typeof a!==typeof b)throw new PyErr("TypeError","'"+o+"' not supported between instances of "+pyTn(a)+" and "+pyTn(b),line);
  a=o==="=="?pyEq(a,b):o==="!="?!pyEq(a,b):o==="<"?a<b:o===">"?a>b:o==="<="?a<=b:a>=b;}return a;}
 function add(){var a=mul();while(peek()&&peek().t==="o"&&(peek().v==="+"||peek().v==="-")){var o=eat().v,b=mul();if(sk){a=null;continue;}if(o==="+"){if(typeof a==="string"&&typeof b==="string")a=a+b;else if(typeof a==="number"&&typeof b==="number")a=a+b;else if(Array.isArray(a)&&Array.isArray(b))a=a.concat(b);else throw new PyErr("TypeError",typeof a==="string"?"can only concatenate str (not "+pyTn(b).replace(/'/g,'"')+") to str":Array.isArray(a)?"can only concatenate list (not "+pyTn(b).replace(/'/g,'"')+") to list":"unsupported operand type(s) for +: "+pyTn(a)+" and "+pyTn(b),line);}else{if(typeof a!=="number"||typeof b!=="number")throw new PyErr("TypeError","unsupported operand type(s) for -: "+pyTn(a)+" and "+pyTn(b),line);a=a-b;}}return a;}
 function mul(){var a=pow();while(peek()&&peek().t==="o"&&["*","/","//","%"].indexOf(peek().v)>-1){var o=eat().v,b=pow();if(sk){a=null;continue;}if(o==="*"&&typeof a==="string"&&typeof b==="number"){a=a.repeat(Math.max(0,b));continue;}if(o==="*"&&Array.isArray(a)&&typeof b==="number"){var r=[];for(var q=0;q<b;q++)r=r.concat(a);a=r;continue;}if(typeof a!=="number"||typeof b!=="number")throw new PyErr("TypeError","unsupported operand type(s) for "+o+": "+pyTn(a)+" and "+pyTn(b),line);if((o==="/"||o==="//"||o==="%")&&b===0)throw new PyErr("ZeroDivisionError","division by zero",line);a=o==="*"?a*b:o==="/"?a/b:o==="//"?Math.floor(a/b):((a%b)+b)%b;}return a;}
 function pow(){var a=unary();if(peek()&&peek().v==="**"){p++;var b=pow();return sk?null:Math.pow(a,b);}return a;}
 function unary(){if(peek()&&peek().t==="o"&&peek().v==="-"){p++;var v=unary();if(sk)return null;if(typeof v!=="number")throw new PyErr("TypeError","bad operand type for unary -: "+pyTn(v),line);return -v;}return post(atom());}
 function args(){var a=[];eat("(");if(peek()&&peek().v===")"){p++;return a;}a.push(or_());while(peek()&&peek().v===","){p++;a.push(or_());}eat(")");return a;}
 function index(v,i){if(typeof i!=="number"||!Number.isInteger(i))throw new PyErr("TypeError",(Array.isArray(v)?"list":"string")+" indices must be integers, not "+pyTn(i).replace(/'/g,""),line);
  if(!Array.isArray(v)&&typeof v!=="string")throw new PyErr("TypeError",pyTn(v)+" object is not subscriptable",line);var k=i<0?v.length+i:i;if(k<0||k>=v.length)throw new PyErr("IndexError",(Array.isArray(v)?"list":"string")+" index out of range",line);return Array.isArray(v)?v[k]:v.charAt(k);}
 function post(v){while(peek()){var x=peek();if(x.t==="o"&&x.v==="["){p++;var i=or_();eat("]");v=sk?null:index(v,i);}else if(x.t==="m"){p++;if(!peek()||peek().v!=="("){if(sk){v=null;continue;}if(v&&v.__cls){v=pyObjGet(v,x.v,line);continue;}throw new PyErr("SyntaxError","use brackets to call ."+x.v+"( )",line);}var ma=args();v=sk?null:(v&&v.__cls?pyObjCall(ctx,v,x.v,ma,line):pyMeth(v,x.v,ma,line));}else break;}return v;}
 function atom(){var x=peek();if(!x)throw new PyErr("SyntaxError","unexpected end of line",line);
  if(x.t==="n"){p++;return x.v.indexOf(".")>-1?parseFloat(x.v):parseInt(x.v,10);}if(x.t==="s"){p++;return x.v;}
  if(x.t==="o"&&x.v==="("){p++;var v=or_();eat(")");return v;}
  if(x.t==="o"&&x.v==="["){p++;var L=[];if(peek()&&peek().v==="]"){p++;return L;}L.push(or_());while(peek()&&peek().v===","){p++;if(peek()&&peek().v==="]")break;L.push(or_());}eat("]");return L;}
  if(x.t==="i"){p++;var nm=x.v;if(nm==="True")return true;if(nm==="False")return false;if(nm==="None")return null;
   if(/^(and|or|not|in|if|else|elif|for|while|def|return|import)$/.test(nm))throw new PyErr("SyntaxError","invalid syntax near “"+nm+"”",line);
   if(peek()&&peek().v==="("){var a=args();return sk?null:call(nm,a);}
   if(sk)return null;
   var dot=nm.indexOf(".");if(dot>-1){var base=nm.slice(0,dot);var e0=pyHas(env,base);if(!e0)throw new PyErr("NameError","name '"+base+"' is not defined",line);if(e0[base]&&e0[base].__cls)return pyObjGet(e0[base],nm.slice(dot+1),line);if(typeof e0[base]==="number"||typeof e0[base]==="boolean"||e0[base]==null)throw new PyErr("AttributeError",pyTn(e0[base])+" object has no attribute '"+nm.slice(dot+1)+"'",line);throw new PyErr("SyntaxError","use brackets to call "+nm+"( )",line);}
   var e=pyHas(env,nm);if(!e)throw new PyErr("NameError","name '"+nm+"' is not defined",line);return e[nm];}
  throw new PyErr("SyntaxError","invalid syntax",line);}
 function num(v,f){if(typeof v!=="number")throw new PyErr("TypeError",f+"() needs numbers, not "+pyTn(v),line);return v;}
 function call(nm,a){var dot=nm.indexOf(".");
  if(dot>-1){var base=nm.slice(0,dot),m=nm.slice(dot+1);
   if(base==="random"&&!pyHas(env,"random")){if(!ctx.imported)throw new PyErr("NameError","name 'random' is not defined (did you forget import random?)",line);
    if(m==="randint")return a[0]+Math.floor(ctx.rnd()*(a[1]-a[0]+1));
    if(m==="choice"){var s2=a[0];if(!s2||!s2.length)throw new PyErr("IndexError","cannot choose from an empty sequence",line);var k=Math.floor(ctx.rnd()*s2.length);return Array.isArray(s2)?s2[k]:s2.charAt(k);}
    if(m==="shuffle"){var L=a[0];for(var i=L.length-1;i>0;i--){var j=Math.floor(ctx.rnd()*(i+1));var tmp=L[i];L[i]=L[j];L[j]=tmp;}return null;}
    if(m==="random")return ctx.rnd();
    throw new PyErr("AttributeError","module 'random' has no attribute '"+m+"'",line);}
   if(base==="turtle"&&!pyHas(env,"turtle")){if(!ctx.T)throw new PyErr("NameError","name 'turtle' is not defined (did you forget import turtle?)",line);return pyTurtleCall(ctx.T,m,a,line);}
   var e=pyHas(env,base);if(!e)throw new PyErr("NameError","name '"+base+"' is not defined",line);if(e[base]&&e[base].__cls)return pyObjCall(ctx,e[base],m,a,line);return pyMeth(e[base],m,a,line);}
  if(nm==="int"){if(typeof a[0]==="number")return Math.trunc(a[0]);var s=String(a[0]).trim();if(!/^[-+]?\d+$/.test(s))throw new PyErr("ValueError","invalid literal for int() with base 10: '"+a[0]+"'",line);return parseInt(s,10);}
  if(nm==="float"){var f=parseFloat(a[0]);if(isNaN(f))throw new PyErr("ValueError","could not convert string to float: '"+a[0]+"'",line);return f;}
  if(nm==="str")return pyRepr(a[0]);
  if(nm==="len"){if(typeof a[0]!=="string"&&!Array.isArray(a[0]))throw new PyErr("TypeError","object of type "+pyTn(a[0])+" has no len()",line);return a[0].length;}
  if(nm==="round")return a.length>1?Math.round(a[0]*Math.pow(10,a[1]))/Math.pow(10,a[1]):Math.round(a[0]);if(nm==="abs"){if(Array.isArray(a[0])&&a[0].length===2&&typeof a[0][0]==="number")return Math.hypot(a[0][0],a[0][1]);return Math.abs(num(a[0],"abs"));}
  if(nm==="max"||nm==="min"){var src=a.length===1&&Array.isArray(a[0])?a[0]:a;if(!src.length)throw new PyErr("ValueError",nm+"() arg is an empty sequence",line);return src.reduce(function(x,y){return nm==="max"?(y>x?y:x):(y<x?y:x);});}
  if(nm==="sum"){if(!Array.isArray(a[0]))throw new PyErr("TypeError","sum() needs a list",line);return a[0].reduce(function(x,y){return x+num(y,"sum");},0);}
  if(nm==="sorted"){if(!Array.isArray(a[0])&&typeof a[0]!=="string")throw new PyErr("TypeError",pyTn(a[0])+" object is not iterable",line);return (Array.isArray(a[0])?a[0].slice():a[0].split("")).sort(function(x,y){return x<y?-1:x>y?1:0;});}
  if(nm==="list"){if(Array.isArray(a[0]))return a[0].slice();if(typeof a[0]==="string")return a[0].split("");if(!a.length)return [];throw new PyErr("TypeError",pyTn(a[0])+" object is not iterable",line);}
  if(nm==="input"){return ctx.input(a.length?pyRepr(a[0]):"");}
  if(ctx.classes&&ctx.classes[nm])return pyNew(ctx,ctx.classes[nm],a,line);
  if(ctx.funcs[nm]){var F=ctx.funcs[nm];var ps=F.params||[];if(a.length!==ps.length)throw new PyErr("TypeError",nm+"() takes "+ps.length+" positional argument"+(ps.length===1?"":"s")+" but "+a.length+(a.length===1?" was":" were")+" given",line);
   if(++ctx.depth>60)throw new PyErr("RecursionError","maximum recursion depth exceeded",line);
   var loc={};Object.defineProperty(loc,"__g",{value:ctx.genv,enumerable:false});Object.defineProperty(loc,"__gl",{value:{},enumerable:false});ps.forEach(function(q,i){loc[q]=a[i];});
   var saveLoop=ctx.loop;ctx.loop=0;try{ctx.runBlock(F.body||F,loc);}catch(r){if(r instanceof PyRet){ctx.depth--;ctx.loop=saveLoop;return r.v;}ctx.depth--;ctx.loop=saveLoop;throw r;}ctx.depth--;ctx.loop=saveLoop;return null;}
  if(nm==="print"){ctx.out(a.map(pyRepr).join(" "));return null;}
  if(nm==="range")throw new PyErr("SyntaxError","use range( ) in a for loop, e.g. for i in range(5):",line);
  throw new PyErr("NameError","name '"+nm+"' is not defined",line);}
 function truthy(v){return !(v===false||v===0||v===""||v==null||(Array.isArray(v)&&!v.length));}
 var r=or_();if(p<tk.length)throw new PyErr("SyntaxError","invalid syntax near “"+tk[p].v+"”",line);return r;}
function pyParse(code){var lines=code.replace(/\t/g,"    ").split("\n"),root={ind:-1,body:[]},stack=[root];
 lines.forEach(function(raw,i){var s=raw.replace(/\s+$/,"");var hash=-1,q=null;for(var k=0;k<s.length;k++){var ch=s.charAt(k);if(q){if(ch==="\\"){k++;continue;}if(ch===q)q=null;}else if(ch==="\""||ch==="'")q=ch;else if(ch==="#"){hash=k;break;}}if(hash>-1)s=s.slice(0,hash).replace(/\s+$/,"");if(!s.trim())return;if(q)throw new PyErr("SyntaxError","unterminated string literal",i+1);var bal=0,bk=0,q2=null;for(var k2=0;k2<s.length;k2++){var c2=s.charAt(k2);if(q2){if(c2==="\\"){k2++;continue;}if(c2===q2)q2=null;}else if(c2==="\""||c2==="'")q2=c2;else if(c2==="(")bal++;else if(c2===")"){bal--;if(bal<0)throw new PyErr("SyntaxError","unmatched ')'",i+1);}else if(c2==="[")bk++;else if(c2==="]"){bk--;if(bk<0)throw new PyErr("SyntaxError","unmatched ']'",i+1);}}if(bal>0)throw new PyErr("SyntaxError","'(' was never closed",i+1);if(bk>0)throw new PyErr("SyntaxError","'[' was never closed",i+1);
  var ind=s.match(/^ */)[0].length,txt=s.trim();var node={ind:ind,txt:txt,line:i+1,body:[]};
  while(stack.length>1&&ind<=stack[stack.length-1].ind&&!stack[stack.length-1].open)stack.pop();
  var top=stack[stack.length-1];if(top.open){if(ind<=top.ind)throw new PyErr("IndentationError","expected an indented block after line "+top.line,i+1);top.open=false;top.bind=ind;}
  else if(top!==root&&ind!==top.bind)throw new PyErr("IndentationError","unindent does not match any outer indentation level",i+1);
  else if(top===root&&ind!==0)throw new PyErr("IndentationError","unexpected indent",i+1);
  top.body.push(node);if(/:$/.test(txt)){node.open=true;stack.push(node);}});
 var last=stack[stack.length-1];if(last.open)throw new PyErr("IndentationError","expected an indented block after line "+last.line,last.line);return root.body;}
/* Turtle graphics for the page Python (29 Dec 2026): import turtle draws on a canvas under the editor. */
var PYT_LAST=null;
function pyTurtle(ctx){if(!ctx.T)ctx.T={x:0,y:0,h:0,pen:true,pc:"black",fc:"black",w:1,segs:[],fills:[],dots:[],texts:[],fill:null,vis:true,bg:null};PYT_LAST=ctx.T;}
function pyTurtleCall(T,m,a,line){
 function N(v,f){if(typeof v!=="number")throw new PyErr("TypeError","turtle."+f+"() needs a number, not "+pyTn(v),line);return v;}
 function mv(nx,ny){if(T.pen&&T.segs.length<20000)T.segs.push([T.x,T.y,nx,ny,T.pc,T.w]);T.x=nx;T.y=ny;if(T.fill)T.fill.p.push([nx,ny]);}
 function fd(d){var r=T.h*Math.PI/180;mv(T.x+d*Math.cos(r),T.y+d*Math.sin(r));}
 function col(v){if(Array.isArray(v)&&v.length===3){var k=v.every(function(x){return x<=1;})?255:1;return "rgb("+v.map(function(x){return Math.round(x*k);}).join(",")+")";}if(typeof v!=="string")throw new PyErr("TypeError","write colours in quotes, like \"red\"",line);return v;}
 var R0=T.root||T;
 if(m==="Turtle"||m==="Pen"||m==="RawTurtle"){if(T.root)throw new PyErr("AttributeError","use turtle.Turtle() to make a new turtle",line);var k={__tu:1,root:T,x:0,y:0,h:0,pen:true,pc:"black",fc:"black",w:1,segs:T.segs,fills:T.fills,dots:T.dots,texts:T.texts,fill:null,vis:true};T.kids=T.kids||[];T.kids.push(k);return k;}
 if(m==="Screen"||m==="getscreen")return {__scr:1,root:R0};
 if(!T.root&&!/^(bgcolor|speed|done|mainloop|exitonclick|tracer|update|title|setup|colormode)$/.test(m))T.used=true;
 switch(m){
 case "forward":case "fd":fd(N(a[0],m));return null;
 case "backward":case "bk":case "back":fd(-N(a[0],m));return null;
 case "right":case "rt":T.h-=N(a[0],m);return null;
 case "left":case "lt":T.h+=N(a[0],m);return null;
 case "penup":case "pu":case "up":T.pen=false;return null;
 case "pendown":case "pd":case "down":T.pen=true;return null;
 case "goto":case "setpos":case "setposition":var q=Array.isArray(a[0])?a[0]:a;mv(N(q[0],m),N(q[1],m));return null;
 case "setx":mv(N(a[0],m),T.y);return null;
 case "sety":mv(T.x,N(a[0],m));return null;
 case "setheading":case "seth":T.h=N(a[0],m);return null;
 case "home":mv(0,0);T.h=0;return null;
 case "circle":var R=N(a[0],m),ext=a.length>1&&a[1]!=null?N(a[1],m):360,stp=a.length>2?Math.max(1,N(a[2],m)):1+Math.floor(Math.min(11+Math.abs(R)/6,59)*Math.abs(ext)/360),w=ext/stp,w2=w/2,L=2*R*Math.sin(w2*Math.PI/180);if(R<0){L=-L;w=-w;w2=-w2;}T.h+=w2;for(var i=0;i<stp;i++){fd(L);T.h+=w;}T.h-=w2;return null;
 case "dot":var ds=a.length&&typeof a[0]==="number"?a[0]:Math.max(T.w+4,T.w*2),dc=a.length>1?col(a[1]):(a.length&&typeof a[0]==="string"?col(a[0]):T.pc);T.dots.push([T.x,T.y,ds,dc]);return null;
 case "pencolor":if(!a.length)return T.pc;T.pc=col(a.length===3?a:a[0]);return null;
 case "fillcolor":if(!a.length)return T.fc;T.fc=col(a.length===3?a:a[0]);return null;
 case "color":if(a.length===1)T.pc=T.fc=col(a[0]);else if(a.length===2){T.pc=col(a[0]);T.fc=col(a[1]);}else if(a.length===3)T.pc=T.fc=col(a);return null;
 case "begin_fill":T.fill={p:[[T.x,T.y]],c:T.fc};return null;
 case "end_fill":if(T.fill){T.fill.c=T.fc;T.fills.push(T.fill);T.fill=null;}return null;
 case "pensize":case "width":if(!a.length)return T.w;T.w=N(a[0],m);return null;
 case "bgcolor":R0.bg=col(a[0]);return null;
 case "hideturtle":case "ht":T.vis=false;return null;
 case "showturtle":case "st":T.vis=true;return null;
 case "pos":case "position":return [Math.round(T.x*100)/100,Math.round(T.y*100)/100];
 case "xcor":return Math.round(T.x*100)/100;
 case "ycor":return Math.round(T.y*100)/100;
 case "heading":return ((T.h%360)+360)%360;
 case "write":T.texts.push([T.x,T.y,String(a[0]),T.pc]);return null;
 case "clear":T.segs.length=0;T.fills.length=0;T.dots.length=0;T.texts.length=0;return null;
 case "reset":T.segs.length=0;T.fills.length=0;T.dots.length=0;T.texts.length=0;T.x=0;T.y=0;T.h=0;T.pen=true;T.pc=T.fc="black";T.w=1;return null;
 case "speed":case "shape":case "done":case "mainloop":case "exitonclick":case "tracer":case "update":case "title":case "setup":case "colormode":return null;}
 throw new PyErr("AttributeError",(T.root?"":"turtle.")+m+"() does not work on this page yet: try it in IDLE",line);}
function pyTurtleDraw(cv,T){var g=cv.getContext("2d"),W=cv.width,H=cv.height;g.setTransform(1,0,0,1,0,0);g.fillStyle=T.bg||"#ffffff";g.fillRect(0,0,W,H);
 var TT=[T].concat(T.kids||[]);var xs=[0],ys=[0];TT.forEach(function(t){xs.push(t.x);ys.push(t.y);});T.segs.forEach(function(s){xs.push(s[0],s[2]);ys.push(s[1],s[3]);});T.fills.forEach(function(f){f.p.forEach(function(q){xs.push(q[0]);ys.push(q[1]);});});T.dots.forEach(function(d){xs.push(d[0]-d[2],d[0]+d[2]);ys.push(d[1]-d[2],d[1]+d[2]);});
 var mx=Math.max(1,Math.abs(Math.min.apply(null,xs)),Math.abs(Math.max.apply(null,xs))),my=Math.max(1,Math.abs(Math.min.apply(null,ys)),Math.abs(Math.max.apply(null,ys)));
 var sc=Math.min(1,(W/2-14)/mx,(H/2-14)/my);function X(x){return W/2+x*sc;}function Y(y){return H/2-y*sc;}
 g.lineCap="round";g.lineJoin="round";
 T.fills.forEach(function(f){if(f.p.length<3)return;g.beginPath();g.moveTo(X(f.p[0][0]),Y(f.p[0][1]));for(var i=1;i<f.p.length;i++)g.lineTo(X(f.p[i][0]),Y(f.p[i][1]));g.closePath();g.fillStyle=f.c;g.fill("evenodd");});
 T.segs.forEach(function(s){g.beginPath();g.moveTo(X(s[0]),Y(s[1]));g.lineTo(X(s[2]),Y(s[3]));g.strokeStyle=s[4];g.lineWidth=Math.max(1,s[5]);g.stroke();});
 T.dots.forEach(function(d){g.beginPath();g.arc(X(d[0]),Y(d[1]),Math.max(1,d[2]*sc/2),0,2*Math.PI);g.fillStyle=d[3];g.fill();});
 T.texts.forEach(function(x){g.fillStyle=x[3];g.font="14px sans-serif";g.fillText(x[2],X(x[0]),Y(x[1]));});
 TT.forEach(function(t){if(!t.vis||(t===T&&T.kids&&T.kids.length&&!T.used))return;var r=t.h*Math.PI/180,cx=X(t.x),cy=Y(t.y),c=Math.cos(r),s=Math.sin(r);g.beginPath();g.moveTo(cx+10*c,cy-10*s);g.lineTo(cx-6*c+5*s,cy+6*s+5*c);g.lineTo(cx-6*c-5*s,cy+6*s-5*c);g.closePath();g.fillStyle="#2e7d32";g.fill();});}
function pyTurtleBox(){var w=el("div",{"class":"pyturtle",style:"display:none;margin:.5em 0"});w.appendChild(el("div",{"class":"lbl"},"🐢 "+esc(U("tuWin"))));var cv=el("canvas",{width:"440",height:"320",style:"width:100%;max-width:440px;border:1px solid #c9cfe0;border-radius:8px;background:#fff;display:block","aria-label":U("tuWin")});w.appendChild(cv);
 return {box:w,show:function(T){if(!T){w.style.display="none";return;}w.style.display="";pyTurtleDraw(cv,T);}};}
function pyRun(code,inputs,seed,out,keep){var env=keep&&keep.env||{},ctx=keep&&keep.ctx||{funcs:{},imported:false},inI=0,steps=0,s=keep&&keep.s||seed||1;if(keep){keep.env=env;keep.ctx=ctx;}
 ctx.rnd=function(){s=(s*16807)%2147483647;if(keep)keep.s=s;return (s-1)/2147483646;};ctx.out=out;ctx.genv=env;ctx.depth=0;ctx.loop=0;
 ctx.input=function(pr){if(inI<inputs.length){var v=inputs[inI++];out(pr+v,"in");return v;}throw new NeedIn(pr);};
 function setv(E,nm,v){if(E.__g&&E.__gl[nm])E.__g[nm]=v;else E[nm]=v;}
 function getAug(E,nm,line){if(E.__g&&E.__gl[nm])return E.__g;if(Object.prototype.hasOwnProperty.call(E,nm))return E;if(E.__g&&Object.prototype.hasOwnProperty.call(E.__g,nm))throw new PyErr("UnboundLocalError","cannot change '"+nm+"' inside the function: add global "+nm+" at the top of the function",line);throw new PyErr("NameError","name '"+nm+"' is not defined",line);}
 function loopBody(nodes,E){try{blk(nodes,E);}catch(x){if(x instanceof PyBrk)return 1;if(x instanceof PyCont)return 0;throw x;}return 0;}
 function blk(nodes,E){var i=0;while(i<nodes.length){var n=nodes[i];if(++steps>20000)throw new PyErr("RuntimeError","the program ran for too long (is there an infinite loop?)",n.line);var t=n.txt,m;
  if(/^import\s+random$/.test(t)){ctx.imported=true;i++;continue;}if(/^import\s+turtle$/.test(t)){pyTurtle(ctx);i++;continue;}if(/^import\s+(random\s*,\s*turtle|turtle\s*,\s*random)$/.test(t)){ctx.imported=true;pyTurtle(ctx);i++;continue;}
  if(/^(from\s+\w+\s+)?import\b/.test(t))throw new PyErr("ModuleNotFoundError","only import random and import turtle work on this page; use IDLE for other modules",n.line);
  if((m=/^class\s+([A-Za-z_]\w*)\s*(\(\s*([A-Za-z_]\w*)?\s*\))?\s*:$/.exec(t))){if(m[3]&&m[3]!=="object")throw new PyErr("SyntaxError","class "+m[1]+"("+m[3]+") uses inheritance, which only works in IDLE",n.line);var C={name:m[1],m:{},a:{}};
   n.body.forEach(function(b){var mm;if((mm=/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/.exec(b.txt))){var ps2=mm[2].trim()?mm[2].split(",").map(function(x){return x.trim();}):[];if(!ps2.length)throw new PyErr("TypeError","a method needs self as its first parameter: def "+mm[1]+"(self):",b.line);ps2.forEach(function(x){if(!/^[A-Za-z_]\w*$/.test(x))throw new PyErr("SyntaxError","invalid parameter name “"+x+"”",b.line);});C.m[mm[1]]={params:ps2,body:b.body};}
    else if(b.txt==="pass"||/^("|')/.test(b.txt)){}else if((mm=/^([A-Za-z_]\w*)\s*=\s*(.+)$/.exec(b.txt))&&!/^=/.test(mm[2])){C.a[mm[1]]=pyEval(mm[2],E,b.line,ctx);}else throw new PyErr("SyntaxError","inside a class, write methods with def",b.line);});
   ctx.classes=ctx.classes||{};ctx.classes[m[1]]=C;i++;continue;}
  if(/^class\b/.test(t))throw new PyErr("SyntaxError","a class line looks like class Name:",n.line);
  if((m=/^([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+)\s*([+\-*\/]?=)\s*(.+)$/.exec(t))&&!/^=/.test(m[3])){var pth=m[1].split("."),last=pth.pop(),obj=pyPath(E,pth.join("."),n.line);if(!obj||!obj.__cls)throw new PyErr("AttributeError","'"+pyTn(obj).slice(1,-1)+"' object attribute '"+last+"' cannot be set",n.line);var nv=pyEval(m[3],E,n.line,ctx);
   if(m[2]!=="="){var tmp2={};Object.defineProperty(tmp2,"__g",{value:E,enumerable:false});tmp2.__a=pyObjGet(obj,last,n.line);tmp2.__b=nv;nv=pyEval("__a "+m[2].charAt(0)+" __b",tmp2,n.line,ctx);}obj.__d[last]=nv;i++;continue;}
  if((m=/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/.exec(t))){var ps=m[2].trim()?m[2].split(",").map(function(x){return x.trim();}):[];ps.forEach(function(x){if(!/^[A-Za-z_]\w*$/.test(x))throw new PyErr("SyntaxError","invalid parameter name “"+x+"”",n.line);});ctx.funcs[m[1]]={params:ps,body:n.body};i++;continue;}
  if(/^def\b/.test(t))throw new PyErr("SyntaxError","a function line looks like def name(): or def name(a, b):",n.line);
  if((m=/^return(?:\s+(.+))?$/.exec(t))){if(!E.__g)throw new PyErr("SyntaxError","'return' outside function",n.line);throw new PyRet(m[1]?pyEval(m[1],E,n.line,ctx):null);}
  if(t==="break"||t==="continue"){if(!ctx.loop)throw new PyErr("SyntaxError","'"+t+"' outside loop",n.line);throw t==="break"?new PyBrk():new PyCont();}
  if(t==="pass"){i++;continue;}
  if((m=/^global\s+(.+)$/.exec(t))){if(!E.__g)throw new PyErr("SyntaxError","global only works inside a function here",n.line);m[1].split(",").forEach(function(x){E.__gl[x.trim()]=1;});i++;continue;}
  if((m=/^if\s+(.+):$/.exec(t))){var chain=[n],j=i+1;while(j<nodes.length&&/^(elif\s+.+|else\s*):$/.test(nodes[j].txt)&&nodes[j].ind===n.ind){chain.push(nodes[j]);j++;}
   for(var c=0;c<chain.length;c++){var ct=chain[c].txt,mm=/^(?:if|elif)\s+(.+):$/.exec(ct);if(!mm||truthy(pyEval(mm[1],E,chain[c].line,ctx))){blk(chain[c].body,E);break;}}i=j;continue;}
  if(/^(elif|else)\b/.test(t))throw new PyErr("SyntaxError","'"+t.split(/[\s:]/)[0]+"' without a matching if",n.line);
  if((m=/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/.exec(t))){var it,rm=/^range\s*\((.+)\)$/.exec(m[2].trim());
   if(rm){var ra=pyEval("["+rm[1]+"]",E,n.line,ctx);ra.forEach(function(x){if(typeof x!=="number"||!Number.isInteger(x))throw new PyErr("TypeError",pyTn(x)+" object cannot be interpreted as an integer",n.line);});var a0=ra.length>1?ra[0]:0,b0=ra.length>1?ra[1]:ra[0],st0=ra.length>2?ra[2]:1;if(st0===0)throw new PyErr("ValueError","range() arg 3 must not be zero",n.line);it=[];for(var k=a0;st0>0?k<b0:k>b0;k+=st0){it.push(k);if(it.length>5000)break;}}
   else{var src=pyEval(m[2],E,n.line,ctx);if(Array.isArray(src))it=src.slice();else if(typeof src==="string")it=src.split("");else throw new PyErr("TypeError",pyTn(src)+" object is not iterable",n.line);}
   ctx.loop++;try{for(var q=0;q<it.length;q++){setv(E,m[1],it[q]);if(loopBody(n.body,E))break;}}finally{ctx.loop--;}i++;continue;}
  if((m=/^while\s+(.+):$/.exec(t))){var g=0;ctx.loop++;try{while(truthy(pyEval(m[1],E,n.line,ctx))){if(++g>2000)throw new PyErr("RuntimeError","the loop ran more than 2000 times (is it infinite?)",n.line);if(loopBody(n.body,E))break;}}finally{ctx.loop--;}i++;continue;}
  if((m=/^([A-Za-z_]\w*)\s*\[(.+)\]\s*=(?!=)\s*(.+)$/.exec(t))){var H=pyHas(E,m[1]);if(!H)throw new PyErr("NameError","name '"+m[1]+"' is not defined",n.line);var L=H[m[1]];var ix=pyEval(m[2],E,n.line,ctx),vv=pyEval(m[3],E,n.line,ctx);
   if(!Array.isArray(L))throw new PyErr("TypeError",pyTn(L)+" object does not support item assignment",n.line);if(typeof ix!=="number")throw new PyErr("TypeError","list indices must be integers",n.line);var kk=ix<0?L.length+ix:ix;if(kk<0||kk>=L.length)throw new PyErr("IndexError","list assignment index out of range",n.line);L[kk]=vv;i++;continue;}
  if((m=/^([A-Za-z_]\w*)\s*([+\-*\/]?=)\s*(.+)$/.exec(t))&&!/^[=]/.test(m[3])){if(/^(if|elif|while|for|return|print)$/.test(m[1]))throw new PyErr("SyntaxError","invalid syntax: did you mean == ?",n.line);var v=pyEval(m[3],E,n.line,ctx);if(m[2]==="=")setv(E,m[1],v);else{var T=getAug(E,m[1],n.line);var tmp={};Object.defineProperty(tmp,"__g",{value:E,enumerable:false});tmp.__a=T[m[1]];tmp.__b=v;T[m[1]]=pyEval("__a "+m[2].charAt(0)+" __b",tmp,n.line,ctx);}i++;continue;}
  if(/:$/.test(t))throw new PyErr("SyntaxError","this kind of block isn't supported here",n.line);
  pyEval(t,E,n.line,ctx);i++;}}
 function truthy(v){return !(v===false||v===0||v===""||v==null||(Array.isArray(v)&&!v.length));}
 ctx.runBlock=blk;blk(pyParse(code),env);return env;}

WID.python=function(c,st){
 var box=actBox(t(c.title)||U("pyTitle"),t(c.instr));
 st.code=st.code!=null?st.code:(c.code||"");st.inp=st.inp||[];st.seed=st.seed||7;
 var ta=el("textarea",{"class":"hcode",spellcheck:"false",autocapitalize:"off",autocomplete:"off","aria-label":"Python"});ta.value=st.code;box.appendChild(ta);
 ta.addEventListener("input",function(){st.code=ta.value;});ta.addEventListener("keydown",function(ev){if(ev.key==="Tab"){ev.preventDefault();var s=ta.selectionStart;ta.value=ta.value.slice(0,s)+"    "+ta.value.slice(ta.selectionEnd);ta.selectionStart=ta.selectionEnd=s+4;st.code=ta.value;}});
 var r=el("div",{"class":"row"});var go=el("button",{type:"button","class":"btn pri"},"▶ "+esc(U("run")));r.appendChild(go);
 var rs=el("button",{type:"button","class":"btn"},"↺ "+esc(U("startOver")));r.appendChild(rs);box.appendChild(r);
 var con=el("pre",{"class":"tcode pycon","aria-live":"polite"});var TB=pyTurtleBox();box.appendChild(TB.box);box.appendChild(el("div",{"class":"lbl"},"🖥️ "+esc(U("pyOut"))));box.appendChild(con);
 var inRow=el("div",{"class":"row"});box.appendChild(inRow);
 var tl=el("ul",{"class":"cans"});var fb=feedback();if(c.tasks){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(tl);}box.appendChild(fb);
 var lastOut="",lastErr=null;
 function run(fresh){if(fresh){st.inp=[];st.seed=1+Math.floor(Math.random()*100000);}con.textContent="";inRow.innerHTML="";var lines=[];lastErr=null;PYT_LAST=null;
  function out(s){lines.push(s);con.textContent=lines.join("\n");}
  try{pyRun(st.code,st.inp,st.seed,out);out("");out(">>> "+U("pyDone"));}
  catch(e){if(e instanceof NeedIn){con.textContent=lines.concat([e.prompt]).join("\n");var inp=el("input",{type:"text","class":"tin","aria-label":e.prompt||"input"});var ok=el("button",{type:"button","class":"btn pri"},"⏎ Enter");
    function send(){st.inp.push(inp.value);run(false);}ok.addEventListener("click",send);inp.addEventListener("keydown",function(ev){if(ev.key==="Enter")send();});inRow.appendChild(inp);inRow.appendChild(ok);setTimeout(function(){try{inp.focus();}catch(x){}},30);lastOut=lines.join("\n");TB.show(PYT_LAST);evalT();return;}
   if(e instanceof PyErr){lastErr=e;out("");out("Traceback: line "+e.line);out(e.kind+": "+e.msg);oops();}else{out("Error: "+(e&&e.message));}}
  lastOut=lines.join("\n");TB.show(PYT_LAST);evalT();}
 function evalT(){if(!c.tasks)return;tl.innerHTML="";var all=true;c.tasks.forEach(function(k){var ok=false;try{if(k.out)ok=new RegExp(k.out,"i").test(lastOut)&&!lastErr;if(k.code)ok=new RegExp(k.code,"m").test(st.code)&&(k.out?ok:!lastErr);if(k.noerr)ok=!lastErr&&lastOut.indexOf(U("pyDone"))>-1;}catch(x){}if(!ok)all=false;tl.appendChild(el("li",null,'<span class="tick">'+(ok?"✓":"")+"</span> "+esc(t(k.l))));});if(all&&!st.done){st.done=1;yay();setFb(fb,true,U("pyAll"));}}
 go.addEventListener("click",function(){run(true);});rs.addEventListener("click",function(){st.code=c.code||"";ta.value=st.code;st.done=0;con.textContent="";inRow.innerHTML="";TB.show(null);setFb(fb,null,"");evalT();});
 box.appendChild(el("p",{"class":"note"},esc(U("pyHelp"))));evalT();return box;};

/* IDLE Shell (interactive window) practice: {title,instr,tasks:[{in:regex on typed lines,out:regex on answers,err:1,l}]} */
WID.pyshell=function(c,st){
 var box=actBox(t(c.title)||U("shTitle"),t(c.instr)||U("shInstr"));
 st.hist=st.hist||[];st.log=st.log||[];st.typed=st.typed||[];st.inp=st.inp||[];st.seed=st.seed||(1+Math.floor(Math.random()*100000));st.sawErr=st.sawErr||0;
 var con=el("pre",{"class":"tcode pycon pyshell","aria-live":"polite"});box.appendChild(el("div",{"class":"lbl"},"🐚 "+esc(U("shWin"))));box.appendChild(con);var TB=pyTurtleBox();
 var row=el("div",{"class":"row shrow"});var pr=el("span",{"class":"shpr"},"&gt;&gt;&gt;");var inp=el("input",{type:"text","class":"tin shin",spellcheck:"false",autocapitalize:"off",autocomplete:"off","aria-label":"Python Shell"});
 var go=el("button",{type:"button","class":"btn pri"},"⏎ "+esc(U("shEnter")));var rs=el("button",{type:"button","class":"btn"},"↺ "+esc(U("startOver")));
 row.appendChild(pr);row.appendChild(inp);row.appendChild(go);row.appendChild(rs);box.appendChild(row);box.appendChild(TB.box);
 var tl=el("ul",{"class":"cans"});var fb=feedback();if(c.tasks){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(tl);}box.appendChild(fb);
 var buf=null,pend=null;
 function draw(){con.innerHTML=st.log.map(function(x){return x.k==="err"?'<span class="sherr">'+esc(x.s)+"</span>":x.k==="in"?'<span class="shin2">'+esc(x.s)+"</span>":esc(x.s);}).join("\n");con.scrollTop=con.scrollHeight;pr.innerHTML=esc(pend?pend.prompt:(buf?"...":">>>"));}
 function log(k,s){st.log.push({k:k,s:s});if(st.log.length>200)st.log.shift();}
 function isStmt(x){return /^(print|import|def|class|if|for|while|elif|else|global|pass|return|break|continue)\b/.test(x)||/^[A-Za-z_]\w*(\.[A-Za-z_]\w*)+\s*[+\-*\/]?=(?!=)/.test(x)||/^[A-Za-z_]\w*\s*[+\-*\/]?=(?!=)/.test(x)||/^[A-Za-z_]\w*\s*\[.+\]\s*=(?!=)/.test(x)||/\n/.test(x);}
 function shRepr(v){if(typeof v==="string")return "'"+v.replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'";return pyRepr(v);}
 var K=null;function state(){if(!K){K={s:st.seed};var q={s:st.seed};st.hist.forEach(function(h){try{pyRun(h,[],st.seed,function(){},q);}catch(x){}});K=q;}return K;}
 function exec(code){var stmt=isStmt(code.trim()),body=stmt?code:"__r = ("+code.trim()+")";var k=state();var snap=Object.assign({},k.env||{}),fsnap=Object.assign({},(k.ctx||{}).funcs||{}),s0=k.s;
  try{var env=pyRun(body,pend?pend.inp:[],st.seed,function(s,kind){if(kind!=="in")log("out",s);else log("in",s);},k);
   if(!stmt&&Object.prototype.hasOwnProperty.call(env,"__r")){var r=env.__r;delete env.__r;if(r!=null)log("out",shRepr(r));}
   if(stmt)st.hist.push(code);pend=null;}
  catch(e){if(e instanceof NeedIn){k.env=snap;if(k.ctx)k.ctx.funcs=fsnap;k.s=s0;var pi=pend?pend.inp:[];pend={code:code,prompt:e.prompt||"",inp:pi};draw();return;}
   pend=null;st.sawErr=1;oops();if(e instanceof PyErr){log("err","Traceback (most recent call last):");log("err",'  File "<pyshell>", line '+(e.line||1));log("err",e.kind+": "+e.msg);}else log("err","Error: "+(e&&e.message));}
  TB.show(k.ctx&&k.ctx.T);evalT();draw();}
 function send(){var v=inp.value;inp.value="";
  if(pend){pend.inp.push(v);var c0=pend.code;st.log=st.log.filter(function(x){return !x.pendEcho;});exec(c0);return;}
  if(buf){log("in","... "+v);if(v.trim()===""){var code=buf.join("\n");buf=null;exec(code);}else{buf.push(v);draw();}return;}
  log("in",">>> "+v);if(v.trim()===""){draw();return;}st.typed.push(v);
  if(/:\s*$/.test(v)){buf=[v];draw();evalT();return;}exec(v);}
 go.addEventListener("click",send);inp.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();send();}else if(ev.key==="Tab"){ev.preventDefault();var s=inp.selectionStart;inp.value=inp.value.slice(0,s)+"    "+inp.value.slice(inp.selectionEnd);inp.selectionStart=inp.selectionEnd=s+4;}});
 rs.addEventListener("click",function(){K=null;TB.show(null);st.hist=[];st.log=[];st.typed=[];st.inp=[];st.sawErr=0;st.done=0;buf=null;pend=null;setFb(fb,null,"");draw();evalT();});
 function evalT(){if(!c.tasks)return;tl.innerHTML="";var all=true,outs=st.log.filter(function(x){return x.k==="out";}).map(function(x){return x.s;}).join("\n");
  c.tasks.forEach(function(k){var ok=false;try{ok=true;if(k["in"])ok=st.typed.some(function(x){return new RegExp(k["in"]).test(x);});if(ok&&k.out)ok=new RegExp(k.out,"m").test(outs);if(k.err)ok=!!st.sawErr;}catch(x){ok=false;}if(!ok)all=false;tl.appendChild(el("li",null,'<span class="tick">'+(ok?"✓":"")+"</span> "+esc(t(k.l))));});
  if(all&&!st.done){st.done=1;yay();setFb(fb,true,U("shAll"));}}
 box.appendChild(el("p",{"class":"note"},esc(U("shHelp"))));draw();evalT();return box;};

/* Illustrated step-by-step guide (from the school's original pages): {title,intro,hot:[[key,label]],steps:[{l,img}]} */
/* Read-only code listing for programs pupils type into IDLE (tkinter cannot run in the page): {title,instr,code,note} */
WID.code=function(c,st){var box=actBox(t(c.title)||U("cdTitle"),t(c.instr));box.classList.add("codelist");var pre=el("pre",{"class":"tcode pycode",tabindex:"0",style:"overflow-x:auto;white-space:pre"});pre.textContent=c.code;box.appendChild(pre);box.appendChild(el("p",{"class":"note"},"⌨️ "+esc(c.note?t(c.note):U("cdNote"))));st.done=1;return box;};
WID.guide=function(c,st){
 var box=actBox(t(c.title)||U("gdTitle"),t(c.intro));box.classList.add("guide");
 if(c.hot&&c.hot.length){box.appendChild(el("div",{"class":"lbl"},"⚡ "+esc(U("gdHot"))));var hl=el("ul",{"class":"gdhot"});c.hot.forEach(function(h){hl.appendChild(el("li",null,"<kbd>"+esc(h[0])+"</kbd> "+esc(t(h[1]))));});box.appendChild(hl);}
 box.appendChild(el("div",{"class":"lbl"},"🪜 "+esc(U("gdSteps"))));
 st.done=st.done||{};var ol=el("ol",{"class":"gdsteps"});
 c.steps.forEach(function(s,i){var li=el("li");var lab=el("label",{"class":"gdchk"});var cb=el("input",{type:"checkbox"});cb.checked=!!st.done[i];cb.addEventListener("change",function(){st.done[i]=cb.checked?1:0;li.classList.toggle("gddone",cb.checked);});lab.appendChild(cb);lab.appendChild(el("span",null,esc(t(s.l))));li.appendChild(lab);
  if(s.img){String(s.img).split("|").forEach(function(src){li.appendChild(el("img",{src:src,alt:t(s.l),loading:"lazy","class":"gdimg"}));});}
  if(st.done[i])li.classList.add("gddone");ol.appendChild(li);});
 box.appendChild(ol);return box;};

/* Video from the school's channel, loaded only on click (youtube-nocookie): {id,title,start} */
WID.video=function(c,st){
 var box=actBox("🎬 "+(t(c.title)||U("vidTitle")),"");box.classList.add("vidbox");
 var wrap=el("div",{"class":"vidwrap"});box.appendChild(wrap);
 /* No follow-on: when the video ends we remove the player, so YouTube's end screen of suggested videos never shows. */
 function idle(ended){wrap.innerHTML="";var b=el("button",{type:"button","class":"btn pri vidbtn"},(ended?"↺ ":"▶ ")+esc(U(ended?"vidAgain":"vidPlay")));b.addEventListener("click",play);wrap.appendChild(b);}
 function play(){wrap.innerHTML="";var f=el("iframe",{src:"https://www.youtube-nocookie.com/embed/"+c.id+"?rel=0&autoplay=1&playsinline=1&enablejsapi=1&origin="+encodeURIComponent(location.origin)+(c.start?"&start="+c.start:""),title:t(c.title)||"video",allow:"autoplay; encrypted-media; picture-in-picture; fullscreen",allowfullscreen:"",referrerpolicy:"strict-origin-when-cross-origin"});wrap.appendChild(f);st.done=1;
  f.addEventListener("load",function(){try{f.contentWindow.postMessage(JSON.stringify({event:"listening",id:c.id}),"*");}catch(e){}});
  function onMsg(ev){if(!/youtube(-nocookie)?\.com$/.test(String(ev.origin).replace(/^https?:\/\/(www\.)?/,""))||ev.source!==f.contentWindow)return;var d;try{d=typeof ev.data==="string"?JSON.parse(ev.data):ev.data;}catch(e){return;}if(!d)return;
   var stt=d.event==="onStateChange"?d.info:(d.event==="infoDelivery"&&d.info&&d.info.playerState!=null?d.info.playerState:null);if(stt===0){window.removeEventListener("message",onMsg);idle(true);}}
  window.addEventListener("message",onMsg);}
 idle(false);
 var a=el("a",{href:"https://www.youtube.com/watch?v="+c.id,target:"_blank",rel:"noopener"},esc(U("vidOpen")));
 var p=el("p",{"class":"note"});p.innerHTML=esc(c.note?t(c.note):U("vidNote"))+" ";if(!c.noLink)p.appendChild(a);box.appendChild(p);return box;};

/* Slide design fixer: {title,instr,slide:{h,b:[...]},img:{e,src},maxB} */
var SLC={white:"#ffffff",navy:"#1b2a4a",yellow:"#ffe14d",grey:"#c8c8c8",red:"#e0301e",black:"#000000"};
var SLF={sans:"'Segoe UI',Arial,sans-serif",serif:"Georgia,'Times New Roman',serif",curly:"'Brush Script MT','Segoe Script',cursive"};
function slLum(h){var r=[1,3,5].map(function(i){var v=parseInt(h.substr(i,2),16)/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*r[0]+0.7152*r[1]+0.0722*r[2];}
function slContrast(a,b){var x=slLum(a),y=slLum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
WID.slide=function(c,st){
 var box=actBox(t(c.title)||U("slTitle"),t(c.instr));var maxB=c.maxB||4;var B=c.slide.b;
 if(!st.init){st.init=1;st.bg="white";st.fg="yellow";st.size=12;st.font="curly";st.trans="vortex";st.keep=B.map(function(){return true;});st.credit=false;st.alt=false;}
 var wrap=el("div",{"class":"tgrid"});var left=el("div");var right=el("div",{"class":"slctl"});wrap.appendChild(left);wrap.appendChild(right);box.appendChild(wrap);
 var prev=el("div",{"class":"slprev"});left.appendChild(prev);var tr=el("p",{"class":"note"});left.appendChild(tr);
 var rulesBox=el("ul",{"class":"cans"});box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("goals"))));box.appendChild(rulesBox);var fb=feedback();box.appendChild(fb);
 function nKeep(){return st.keep.filter(function(x){return x;}).length;}
 var R=[["slRContrast",function(){return slContrast(SLC[st.bg],SLC[st.fg])>=4.5;}],["slRSize",function(){return st.size>=24;}],["slRBul",function(){return nKeep()>=1&&nKeep()<=maxB;}],["slRFont",function(){return st.font!=="curly";}],["slRTrans",function(){return st.trans!=="vortex";}],["slRCredit",function(){return st.credit;}],["slRAlt",function(){return st.alt;}]];
 function draw(){prev.innerHTML="";prev.style.background=SLC[st.bg];prev.style.color=SLC[st.fg];prev.style.fontFamily=SLF[st.font];
  var sc=Math.max(0.45,st.size/24);prev.appendChild(el("div",{"class":"slh","style":"font-size:"+(1.25*Math.max(1,sc))+"em"},esc(t(c.slide.h))));
  var row=el("div",{"class":"slrow"});var ul=el("ul",{"style":"font-size:"+(0.62*sc)+"em"});B.forEach(function(b,i){if(st.keep[i])ul.appendChild(el("li",null,esc(t(b))));});row.appendChild(ul);
  if(c.img){var im=el("div",{"class":"slimg"});im.appendChild(el("div",{"class":"slpic","aria-hidden":"true"},c.img.e));if(st.credit)im.appendChild(el("small",null,esc(U("slFrom"))+" "+esc(c.img.src)));row.appendChild(im);}
  prev.appendChild(row);tr.textContent="🎞️ "+U("slTrans")+": "+U("slT_"+st.trans);
  rulesBox.innerHTML="";var all=true;R.forEach(function(r){var ok=r[1]();if(!ok)all=false;rulesBox.appendChild(el("li",null,'<span class="tick">'+(ok?"✓":"")+"</span> "+esc(fill(U(r[0]),{n:maxB}))));});
  if(all&&!st.done){st.done=1;yay();setFb(fb,true,U("slAll"));}}
 function selRow(lbl,key,opts,num){var r=el("label",{"class":"slsel"});r.appendChild(el("span",null,esc(lbl)));var s=el("select");opts.forEach(function(o){var op=el("option",{value:o[0]},esc(o[1]));if(String(o[0])===String(st[key]))op.selected=true;s.appendChild(op);});s.addEventListener("change",function(){st[key]=num?Number(s.value):s.value;draw();});r.appendChild(s);right.appendChild(r);}
 var cols=Object.keys(SLC).map(function(k){return [k,U("slC_"+k)];});
 selRow(U("slBg"),"bg",cols);selRow(U("slFg"),"fg",cols);selRow(U("slSize"),"size",[12,16,20,24,28,32,40].map(function(n){return [n,n+" pt"];}),true);
 selRow(U("slFont"),"font",["sans","serif","curly"].map(function(k){return [k,U("slF_"+k)];}));selRow(U("slTrans"),"trans",["none","fade","morph","vortex"].map(function(k){return [k,U("slT_"+k)];}));
 right.appendChild(el("div",{"class":"lbl"},esc(U("slBul"))));B.forEach(function(b,i){var l=el("label",{"class":"slchk"});var cb=el("input",{type:"checkbox"});cb.checked=st.keep[i];cb.addEventListener("change",function(){st.keep[i]=cb.checked;draw();});l.appendChild(cb);l.appendChild(el("span",null,esc(t(b))));right.appendChild(l);});
 if(c.img){[["credit","slCredit"],["alt","slAlt"]].forEach(function(x){var l=el("label",{"class":"slchk"});var cb=el("input",{type:"checkbox"});cb.checked=st[x[0]];cb.addEventListener("change",function(){st[x[0]]=cb.checked;draw();});l.appendChild(cb);l.appendChild(el("span",null,esc(U(x[1]))));right.appendChild(l);});}
 draw();return box;};

/* Flat-file database (29 Dec 2026): sort, search with one or two conditions, and questions answered from the data.
   {title,instr,fields:[{k,l,num}],rows:[{k:value}],and:bool,tasks:[{q,a,hint}]} Text values may be 4-language arrays. */
WID.db=function(c,st){
 var box=actBox(t(c.title)||U("dbTitle"),t(c.instr));box.classList.add("dbw");
 st.s=st.s||{f:"",d:1};st.q=st.q||[{f:c.fields[0].k,o:"=",v:""},{f:c.fields[0].k,o:"=",v:""}];st.j=st.j||"and";st.use2=st.use2||0;st.on=st.on||0;st.ans=st.ans||{};st.ok=st.ok||{};
 function fld(k){for(var i=0;i<c.fields.length;i++)if(c.fields[i].k===k)return c.fields[i];return c.fields[0];}
 function cell(r,k){var v=r[k];return Array.isArray(v)?t(v):v;}
 var OPS=[["=","="],["!=","≠"],[">",">"],["<","<"],[">=","≥"],["<=","≤"],["has",U("dbHas")]];
 function sel(opts,val,fn,lab){var s=el("select",{"class":"tin","aria-label":lab||""});opts.forEach(function(o){var op=el("option",{value:o[0]},esc(o[1]));if(o[0]===val)op.selected=true;s.appendChild(op);});s.addEventListener("change",function(){fn(s.value);});return s;}
 var fopts=c.fields.map(function(f){return [f.k,t(f.l)];});
 var bar1=el("div",{"class":"row dbbar"});bar1.appendChild(el("span",{"class":"lbl"},"↕️ "+esc(U("dbSort"))));
 bar1.appendChild(sel([["",U("dbNoSort")]].concat(fopts),st.s.f,function(v){st.s.f=v;draw();},U("dbSort")));
 bar1.appendChild(sel([["1",U("dbAsc")],["-1",U("dbDesc")]],String(st.s.d),function(v){st.s.d=Number(v);draw();},U("dbSort")));
 box.appendChild(bar1);
 var qwrap=el("div",{"class":"dbq"});box.appendChild(qwrap);
 function condRow(i){var q=st.q[i];var r=el("div",{"class":"row dbbar"});
  r.appendChild(el("span",{"class":"lbl"},esc(i===0?"🔎 "+U("dbWhere"):"")));
  if(i===1)r.appendChild(sel([["and",U("dbAnd")],["or",U("dbOr")]],st.j,function(v){st.j=v;},U("dbAnd")));
  r.appendChild(sel(fopts,q.f,function(v){q.f=v;},U("dbField")));
  r.appendChild(sel(OPS,q.o,function(v){q.o=v;},U("dbOp")));
  var inp=el("input",{type:"text","class":"tin","aria-label":U("dbValue"),placeholder:U("dbValue")});inp.value=q.v;inp.addEventListener("input",function(){q.v=inp.value;});inp.addEventListener("keydown",function(ev){if(ev.key==="Enter"){st.on=1;draw();}});r.appendChild(inp);return r;}
 function drawQ(){qwrap.innerHTML="";qwrap.appendChild(condRow(0));if(c.and!==false){if(st.use2)qwrap.appendChild(condRow(1));}
  var r=el("div",{"class":"row"});var go=el("button",{type:"button","class":"btn pri"},"🔎 "+esc(U("dbSearch")));go.addEventListener("click",function(){st.on=1;draw();});r.appendChild(go);
  if(c.and!==false){var two=el("button",{type:"button","class":"btn"},esc(st.use2?"− "+U("dbOne"):"+ "+U("dbTwo")));two.addEventListener("click",function(){st.use2=st.use2?0:1;drawQ();});r.appendChild(two);}
  var all=el("button",{type:"button","class":"btn"},"↺ "+esc(U("dbAll")));all.addEventListener("click",function(){st.on=0;st.q[0].v="";st.q[1].v="";drawQ();draw();});r.appendChild(all);qwrap.appendChild(r);}
 var status=el("p",{"class":"note dbst","aria-live":"polite"});box.appendChild(status);
 var wrap=el("div",{"class":"shwrap"});var tb=el("table",{"class":"sheet dbt"});wrap.appendChild(tb);box.appendChild(wrap);
 function test(r,q){var f=fld(q.f),v=cell(r,q.f),w=String(q.v).trim();if(w==="")return true;
  if(f.num){var a=Number(v),b=Number(w.replace(",","."));if(isNaN(b))return false;return q.o==="="?a===b:q.o==="!="?a!==b:q.o===">"?a>b:q.o==="<"?a<b:q.o===">="?a>=b:q.o==="<="?a<=b:String(v).indexOf(w)>-1;}
  var A=String(v).toLowerCase(),B=w.toLowerCase();return q.o==="="?A===B:q.o==="!="?A!==B:q.o==="has"?A.indexOf(B)>-1:q.o===">"?A>B:q.o==="<"?A<B:q.o===">="?A>=B:A<=B;}
 function rows(){var out=c.rows.slice();if(st.on){out=out.filter(function(r){var a=test(r,st.q[0]);if(!st.use2||c.and===false)return a;var b=test(r,st.q[1]);return st.j==="or"?(a||b):(a&&b);});}
  if(st.s.f){var f=fld(st.s.f);out.sort(function(x,y){var a=cell(x,f.k),b=cell(y,f.k);if(f.num){a=Number(a);b=Number(b);}return (a<b?-1:a>b?1:0)*st.s.d;});}return out;}
 function qText(){if(!st.on)return "";function one(q){var f=fld(q.f);var o=OPS.filter(function(x){return x[0]===q.o;})[0][1];return t(f.l)+" "+o+" "+(q.v||"…");}return one(st.q[0])+(st.use2&&c.and!==false?" "+(st.j==="or"?U("dbOr"):U("dbAnd"))+" "+one(st.q[1]):"");}
 function draw(){var rs=rows();tb.innerHTML="";var hr=el("tr");c.fields.forEach(function(f){hr.appendChild(el("th",null,esc(t(f.l))+(st.s.f===f.k?(st.s.d>0?" ▲":" ▼"):"")));});tb.appendChild(hr);
  rs.forEach(function(r){var tr=el("tr");c.fields.forEach(function(f){tr.appendChild(el("td",{"class":f.num?"n":""},esc(String(cell(r,f.k)))));});tb.appendChild(tr);});
  status.innerHTML=esc(fill(U("dbShow"),{n:rs.length,m:c.rows.length}))+(st.on?" · <strong>"+esc(qText())+"</strong>":"")+(st.on&&!rs.length?" · "+esc(U("dbNone")):"");}
 var tl=el("ol",{"class":"dbtasks"});var fb=feedback();
 if(c.tasks){box.appendChild(el("div",{"class":"lbl"},"🎯 "+esc(U("dbQs"))));box.appendChild(tl);box.appendChild(fb);}
 function norm(x){return String(x).trim().toLowerCase().replace(/\s+/g," ");}
 function drawT(){if(!c.tasks)return;tl.innerHTML="";var n=0;c.tasks.forEach(function(k,i){var li=el("li",{"class":"dbtask"});li.appendChild(el("span",null,(st.ok[i]?'<span class="tick">✓</span> ':"")+esc(t(k.q))+" "));
   var inp=el("input",{type:"text","class":"tin","aria-label":t(k.q)});inp.value=st.ans[i]||"";var b=el("button",{type:"button","class":"btn"},esc(U("dbCheck")));var msg=el("span",{"class":"note"});
   function chk(){st.ans[i]=inp.value;var A=Array.isArray(k.a)&&k.a.length===4&&typeof k.a[0]==="string"&&!k.any?[t(k.a)]:[].concat(k.a);var ok=A.some(function(x){return norm(x)===norm(inp.value)||(typeof x==="number"&&Number(String(inp.value).replace(",","."))===x);});
    st.ok[i]=ok;if(ok){msg.textContent="✓ "+U("dbRight");}else{msg.textContent="✗ "+(k.hint?t(k.hint):U("dbTry"));oops();}var m=0;for(var j in st.ok)if(st.ok[j])m++;if(m===c.tasks.length&&!st.done){st.done=1;yay();setFb(fb,true,U("dbAllOk"));}drawT();}
   b.addEventListener("click",chk);inp.addEventListener("keydown",function(ev){if(ev.key==="Enter")chk();});li.appendChild(inp);li.appendChild(b);li.appendChild(msg);tl.appendChild(li);if(st.ok[i])n++;});}
 drawQ();draw();drawT();return box;};

/* Game plan with guiding questions and hints you open one at a time (no full instructions): {title,intro,parts:[{e,h,q,test,hints:[..]}]} */
WID.plan=function(c,st){
 var box=actBox(t(c.title)||U("plTitle"),t(c.intro)||U("plTry"));box.classList.add("plan");
 st.idea=st.idea||{};st.h=st.h||{};st.done=st.done||{};
 c.parts.forEach(function(p,i){var card=el("div",{"class":"plpart"+(st.done[i]?" pldone":"")});
  card.appendChild(el("div",{"class":"plhead"},"<span class=\"plnum\">"+(i+1)+"</span> "+esc(p.e||"")+" <strong>"+esc(t(p.h))+"</strong>"));
  card.appendChild(el("p",{"class":"plq"},"❓ "+esc(t(p.q))));
  var ta=el("textarea",{rows:"2","class":"plidea","aria-label":U("plIdea")+" "+(i+1),placeholder:U("plIdea")+"…"});ta.value=st.idea[i]||"";ta.addEventListener("input",function(){st.idea[i]=ta.value;});card.appendChild(ta);
  var hl=el("div",{"class":"plhints"});var n=st.h[i]||0;
  function drawH(){hl.innerHTML="";for(var k=0;k<n;k++)hl.appendChild(el("div",{"class":"plhint"},"💡 <strong>"+esc(U("plHint"))+" "+(k+1)+":</strong> "+esc(t(p.hints[k]))));
   if(n<p.hints.length){var b=el("button",{type:"button","class":"btn"},"💡 "+esc(n?U("plMore"):U("plHint")+" 1"));b.addEventListener("click",function(){n++;st.h[i]=n;drawH();});hl.appendChild(b);}}
  drawH();card.appendChild(hl);
  if(p.test)card.appendChild(el("p",{"class":"pltest"},"🧪 <strong>"+esc(U("plTest"))+":</strong> "+esc(t(p.test))));
  var lab=el("label",{"class":"gdchk"});var cb=el("input",{type:"checkbox"});cb.checked=!!st.done[i];cb.addEventListener("change",function(){st.done[i]=cb.checked?1:0;card.classList.toggle("pldone",cb.checked);});lab.appendChild(cb);lab.appendChild(document.createTextNode(" "+U("plDone")));card.appendChild(lab);
  box.appendChild(card);});
 if(c.more&&c.more.id){var mw=el("div",{"class":"plmore"});var mb=el("button",{type:"button","class":"btn"},"🆘 "+esc(U("plHelp")));
  mb.addEventListener("click",function(){mw.innerHTML="";mw.appendChild(el("p",{"class":"note"},esc(U("plHelpNote"))));st.vid=st.vid||{};mw.appendChild(WID.video(c.more,st.vid));});
  mw.appendChild(mb);box.appendChild(mw);}
 return box;};

/* Jan 2027, Year 5 Autumn 1 rebuild. All three run in the browser and send nothing. Labels come from the lesson data (4 languages).
   caesar: {title,instr,lb:{msg,shift,out,hide,show,crack}}
   chain:  {title,instr,mode:"sign"|"mine",lb:{...}}
   market: {title,instr,start,assets:[{e,l,d,vol,trend,hype}],news:[{l,fx:[a,b,c]}],lb:{...}} */
function fnv8(s){var h=0x811c9dc5;for(var i=0;i!==s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return ("0000000"+h.toString(16)).slice(-8);}
function seedRng(s){var h=parseInt(fnv8(String(s||"")),16)||1;return function(){h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296;};}
WID.caesar=function(c,st){var L=c.lb||{};var box=actBox(t(c.title),t(c.instr));
 function sh(txt,n){return String(txt).replace(/[a-z]/gi,function(ch){var b=ch<="Z"?65:97;return String.fromCharCode((ch.charCodeAt(0)-b+n+2600)%26+b);});}
 var msg=el("textarea",{rows:"2",style:"width:100%;font-size:1.1em","aria-label":t(L.msg)});msg.value=st.msg||"";
 var rng=el("input",{type:"range",min:"1",max:"25",value:String(st.n||3),"aria-label":t(L.shift)});var nv=el("b",null,String(st.n||3));
 var out=el("pre",{"class":"tcode",style:"white-space:pre-wrap;font-size:1.2em;min-height:1.5em"});
 var hideB=el("button",{type:"button","class":"btn"},"🔒 "+esc(t(L.hide)));var fb=feedback();
 var crk=el("input",{type:"range",min:"0",max:"25",value:"0","aria-label":t(L.crack)});var cv=el("b",null,"0");var guess=el("pre",{"class":"tcode",style:"white-space:pre-wrap;font-size:1.2em"});
 function draw(){st.msg=msg.value;st.n=+rng.value;nv.textContent=rng.value;out.textContent=sh(msg.value,+rng.value);cv.textContent=crk.value;guess.textContent=sh(out.textContent,-(+crk.value));}
 msg.addEventListener("input",draw);rng.addEventListener("input",draw);crk.addEventListener("input",function(){draw();if(+crk.value===+rng.value&&msg.value.trim()){setFb(fb,true,t(L.cracked)||"✓");yay();st.done=1;}else setFb(fb,null,"");});
 hideB.addEventListener("click",function(){var h=msg.style.display!=="none";msg.style.display=h?"none":"";hideB.innerHTML=h?"🔓 "+esc(t(L.show)):"🔒 "+esc(t(L.hide));});
 box.appendChild(el("label",{"class":"lbl"},esc(t(L.msg))));box.appendChild(msg);var r1=el("p");r1.appendChild(el("span",null,esc(t(L.shift))+" "));r1.appendChild(rng);r1.appendChild(el("span",null," "));r1.appendChild(nv);box.appendChild(r1);
 box.appendChild(el("div",{"class":"lbl"},esc(t(L.out))));box.appendChild(out);box.appendChild(hideB);
 box.appendChild(el("div",{"class":"lbl"},"🕵️ "+esc(t(L.crack))));var r2=el("p");r2.appendChild(crk);r2.appendChild(el("span",null," "));r2.appendChild(cv);box.appendChild(r2);box.appendChild(guess);box.appendChild(fb);draw();return box;};
WID.chain=function(c,st){var L=c.lb||{};var box=actBox(t(c.title),t(c.instr));var fb=feedback();
 if(c.mode==="sign"){var key=st.key||(st.key=fnv8(String(Math.random())));var m=el("input",{type:"text",style:"width:100%;font-size:1.1em","aria-label":t(L.msg)});m.value=st.m||"";var sig=el("code",null,st.sig||"");
  var sb=el("button",{type:"button","class":"btn pri"},"🔑 "+esc(t(L.sign)));var vb=el("button",{type:"button","class":"btn"},"👁️ "+esc(t(L.verify)));
  sb.addEventListener("click",function(){st.m=m.value;st.sm=m.value;st.sig=fnv8(key+"|"+m.value);sig.textContent=st.sig;setFb(fb,null,"");});
  vb.addEventListener("click",function(){if(!st.sig){setFb(fb,false,t(L.first));return;}var ok=fnv8(key+"|"+m.value)===st.sig;setFb(fb,ok,ok?t(L.ok):t(L.hack));if(ok)yay();else{oops();st.done=1;}});
  box.appendChild(el("label",{"class":"lbl"},esc(t(L.msg))));box.appendChild(m);var row=el("p");row.appendChild(sb);row.appendChild(el("span",null," "));row.appendChild(vb);box.appendChild(row);var sp=el("p",null,esc(t(L.sigL))+" ");sp.appendChild(sig);box.appendChild(sp);box.appendChild(fb);return box;}
 st.b=st.b||[{d:"",n:0},{d:"",n:0},{d:"",n:0}];var wrap=el("div",{style:"display:flex;flex-wrap:wrap;gap:10px"});var cards=[];
 function hashOf(i){var prev=i?hashOf(i-1):"00000000";return fnv8(i+"|"+prev+"|"+st.b[i].d+"|"+st.b[i].n);}
 function draw(){var broken=false;st.b.forEach(function(b,i){var h=hashOf(i),ok=h.slice(0,2)==="00"&&!broken;if(!ok)broken=true;var C=cards[i];C.box.style.borderColor=ok?"#1f7a43":"#b3261e";C.box.style.background=ok?"#e8f5ec":"#fdecea";C.prev.textContent=i?hashOf(i-1):"00000000";C.hash.textContent=h;});
  var all=st.b.every(function(b,i){return hashOf(i).slice(0,2)==="00";});if(all&&st.b.every(function(b){return b.d.trim();})){st.mined=1;setFb(fb,true,t(L.allOk));}else if(st.mined){setFb(fb,false,t(L.hack));st.done=1;}else setFb(fb,null,"");}
 st.b.forEach(function(b,i){var bx=el("div",{style:"flex:1 1 200px;border:3px solid #b3261e;border-radius:10px;padding:8px"});bx.appendChild(el("b",null,esc(t(L.block))+" "+(i+1)));
  var inp=el("input",{type:"text",style:"width:100%","aria-label":t(L.data)});inp.value=b.d;inp.addEventListener("input",function(){b.d=inp.value;draw();});
  var pv=el("code"),hv=el("code");var mb=el("button",{type:"button","class":"btn"},"⛏️ "+esc(t(L.mine)));mb.addEventListener("click",function(){var n=0;while(n<200000){b.n=n;if(hashOf(i).slice(0,2)==="00")break;n++;}draw();tone(660,0.08);});
  bx.appendChild(el("div",{"class":"note"},esc(t(L.data))));bx.appendChild(inp);var p1=el("div",{"class":"note"},esc(t(L.prev))+" ");p1.appendChild(pv);bx.appendChild(p1);var p2=el("div",{"class":"note"},esc(t(L.hashL))+" ");p2.appendChild(hv);bx.appendChild(p2);bx.appendChild(mb);wrap.appendChild(bx);cards.push({box:bx,prev:pv,hash:hv});});
 box.appendChild(wrap);box.appendChild(fb);draw();return box;};
WID.market=function(c,st){var L=c.lb||{};var box=actBox(t(c.title),t(c.instr));var body=el("div");box.appendChild(body);var fb=feedback();
 function money(v){return "€"+Math.round(v).toLocaleString();}
 function sim(){var r=seedRng(st.code);var pr=c.assets.map(function(a){return a.start||100;});var hist=[pr.slice()],news=[null];for(var m=1;m<=(c.months||12);m++){var ev=r()<0.5?c.news[Math.floor(r()*c.news.length)]:null;pr=pr.map(function(p,i){var a=c.assets[i];var ch=(r()*2-1)*a.vol+a.trend+(ev?ev.fx[i]:0);return Math.max(1,Math.round(p*(1+ch)));});hist.push(pr.slice());news.push(ev);}return {hist:hist,news:news};}
 function draw(){body.innerHTML="";
  if(!st.code){var inp=el("input",{type:"text",placeholder:"APPLES-99","aria-label":t(L.code)});var go=el("button",{type:"button","class":"btn pri"},esc(t(L.enter)));go.addEventListener("click",function(){var v=inp.value.trim().toUpperCase();if(!v)return;st.code=v;st.m=0;st.cash=c.start||1500;st.own=c.assets.map(function(){return 0;});draw();});body.appendChild(el("p",null,esc(t(L.codeQ))));body.appendChild(inp);body.appendChild(go);return;}
  var S2=sim(),pr=S2.hist[st.m],ev=S2.news[st.m];var worth=st.cash+st.own.reduce(function(s,n,i){return s+n*pr[i];},0);
  body.appendChild(el("p",null,"<b>"+esc(t(L.month))+" "+st.m+"/"+(c.months||12)+"</b> · "+esc(t(L.cash))+": <b>"+money(st.cash)+"</b> · "+esc(t(L.worth))+": <b>"+money(worth)+"</b>"));
  if(ev)body.appendChild(el("p",{"class":"tbox"},"📰 "+esc(t(ev.l))));
  var row=el("div",{style:"display:flex;flex-wrap:wrap;gap:10px"});
  c.assets.forEach(function(a,i){var prev=st.m?S2.hist[st.m-1][i]:pr[i];var d=pr[i]-prev;var bx=el("div",{style:"flex:1 1 180px;border:2px solid #c9d3dd;border-radius:10px;padding:8px"});
   bx.appendChild(el("b",null,a.e+" "+esc(t(a.l))));bx.appendChild(el("div",{"class":"note"},esc(t(a.d))));bx.appendChild(el("p",null,money(pr[i])+" <span style=\"color:"+(d>=0?"#1f7a43":"#b3261e")+"\">"+(d>=0?"▲":"▼")+" "+Math.abs(d)+"</span> · "+esc(t(L.own))+": "+st.own[i]));
   var buy=el("button",{type:"button","class":"btn"},esc(t(L.buy)));var sell=el("button",{type:"button","class":"btn"},esc(t(L.sell)));
   buy.disabled=st.m>=(c.months||12)||st.cash<pr[i];sell.disabled=st.m>=(c.months||12)||!st.own[i];
   buy.addEventListener("click",function(){if(st.cash>=pr[i]){st.cash-=pr[i];st.own[i]++;draw();}});sell.addEventListener("click",function(){if(st.own[i]){st.cash+=pr[i];st.own[i]--;draw();}});
   bx.appendChild(buy);bx.appendChild(el("span",null," "));bx.appendChild(sell);row.appendChild(bx);});
  body.appendChild(row);
  if(st.m<(c.months||12)){var nx=el("button",{type:"button","class":"btn pri"},esc(t(L.next))+" ➔");nx.addEventListener("click",function(){st.m++;draw();tone(520,0.06);});body.appendChild(el("p")).appendChild(nx);}
  else{st.done=1;body.appendChild(el("p",{"class":"fb ok"},esc(t(L.end))+" "+money(worth)));var again=el("button",{type:"button","class":"btn"},esc(U("again")));again.addEventListener("click",function(){st.code="";draw();});body.appendChild(again);}
  body.appendChild(el("p",{"class":"note"},esc(t(L.note))));}
 draw();box.appendChild(fb);return box;};
