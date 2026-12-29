/* Dyson-Mills team games: shared core (28 Dec 2026).
   Every computer in a team types the same team code, so all screens build the same game from the same seed.
   Nothing is sent anywhere and nothing is stored about pupils except the chosen language. */
var LANGS=["en","fr","de","lb"],LNAME=["English","Français","Deutsch","Lëtzebuergesch"];
var HOST=(function(){var s=document.currentScript;return s&&s.parentNode?s.parentNode:document.querySelector(".dmg-host:not([data-done])");})();
if(HOST)HOST.setAttribute("data-done","1");
var lang=(function(){try{var q=new URLSearchParams(location.search).get("lang");if(LANGS.indexOf(q)>-1)return q;var s=localStorage.getItem("dm-cmap-lang");if(LANGS.indexOf(s)>-1)return s;}catch(e){}return "en";})();
function li(){var i=LANGS.indexOf(lang);return i<0?0:i;}
function t(x){if(x==null)return "";if(typeof x==="string"||typeof x==="number")return String(x);return x[li()]!=null?x[li()]:x[0];}
function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v==null||v===false)continue;if(k==="class")e.className=v;else if(k==="text")e.textContent=v;else if(k==="html")e.innerHTML=v;else if(k.slice(0,2)==="on")e.addEventListener(k.slice(2),v);else if(k==="style")e.style.cssText=v;else e.setAttribute(k,v===true?"":v);}
 (kids||[]).forEach(function(c){if(c==null||c===false)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c);});return e;}
function hash(s){var h=1779033703^s.length;for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19;}return function(){h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return (h^=h>>>16)>>>0;};}
function rng(seed){var a=hash(seed)();return function(){a|=0;a=a+0x6D2B79F5|0;var t2=Math.imul(a^a>>>15,1|a);t2=t2+Math.imul(t2^t2>>>7,61|t2)^t2;return ((t2^t2>>>14)>>>0)/4294967296;};}
function rint(r,n){return Math.floor(r()*n);}
function shuffle(r,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rint(r,i+1);var x=a[i];a[i]=a[j];a[j]=x;}return a;}
function pick(r,a){return a[rint(r,a.length)];}
function normCode(s){return String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,16);}
var CSS=".dmg{font-family:inherit;max-width:900px;margin:18px auto;border:3px solid #2b6cb0;border-radius:14px;background:#f8fbff;padding:14px;color:#1a202c;line-height:1.45}"+
".dmg *{box-sizing:border-box}.dmg h2{margin:0 0 4px;font-size:1.35em;color:#1e4e8c}.dmg h3{margin:14px 0 6px;font-size:1.1em;color:#1e4e8c}.dmg p{margin:6px 0}"+
".dmg .bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}.dmg .langs{display:flex;gap:4px;flex-wrap:wrap}"+
".dmg button{font:inherit;cursor:pointer;border-radius:9px;border:2px solid #2b6cb0;background:#fff;color:#1e4e8c;padding:.35em .8em;min-height:40px}"+
".dmg button.on{background:#2b6cb0;color:#fff}.dmg button.go{background:#2f855a;border-color:#2f855a;color:#fff;font-weight:bold}.dmg button.warn{border-color:#c05621;color:#c05621}"+
".dmg button:disabled{opacity:.45;cursor:default}.dmg input,.dmg select,.dmg textarea{font:inherit;padding:.35em .5em;border:2px solid #a0aec0;border-radius:8px;min-height:40px;background:#fff;max-width:100%}"+
".dmg .card{background:#fff;border:2px solid #cbd5e0;border-radius:12px;padding:10px;margin:8px 0}.dmg .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}"+
".dmg .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.dmg .tag{display:inline-block;border-radius:999px;padding:.1em .6em;font-size:.85em;background:#e2e8f0}"+
".dmg .ok{color:#276749;font-weight:bold}.dmg .bad{color:#c53030;font-weight:bold}.dmg .note{background:#fffbea;border:2px dashed #d69e2e;border-radius:10px;padding:8px 10px;margin:8px 0}"+
".dmg .secret{background:#2d3748;color:#fff;border-radius:10px;padding:8px 10px;margin:8px 0}.dmg .big{font-size:1.25em;font-weight:bold}.dmg .mono{font-family:Consolas,Menlo,monospace;letter-spacing:.05em}"+
".dmg table{border-collapse:collapse;width:100%;background:#fff}.dmg td,.dmg th{border:1px solid #cbd5e0;padding:4px 6px;text-align:left;vertical-align:top}.dmg th{background:#ebf4ff}"+
".dmg .refl{background:#f0fff4;border:2px solid #9ae6b4;border-radius:12px;padding:8px 12px;margin-top:12px}.dmg .small{font-size:.88em;color:#4a5568}"+
"@media (max-width:480px){.dmg{padding:9px}.dmg h2{font-size:1.15em}}";
function injectCSS(){if(document.getElementById("dmg-css"))return;var s=document.createElement("style");s.id="dmg-css";s.textContent=CSS;document.head.appendChild(s);}
var UI={
 code:["Team code","Code d’équipe","Team-Code","Equipecode"],
 codeHelp:["Agree a secret team code (for example TIGER-42). Everyone in your team types exactly the same code on their own computer, so you all play the same game.","Choisissez ensemble un code secret d’équipe (par exemple TIGRE-42). Chaque membre de l’équipe tape exactement le même code sur son ordinateur : vous jouez ainsi tous la même partie.","Einigt euch auf einen geheimen Team-Code (zum Beispiel TIGER-42). Alle im Team tippen genau denselben Code auf ihrem eigenen Computer, damit ihr alle dasselbe Spiel spielt.","Maacht e geheimen Equipecode aus (zum Beispill TIGER-42). Jiddereen an der Equipe tippt genee dee selwechte Code op sengem Computer, sou spillt dir all dat selwecht Spill."],
 role:["Your role","Ton rôle","Deine Rolle","Deng Roll"],round:["Round","Manche","Runde","Ronn"],start:["Start","Commencer","Starten","Ufänken"],change:["Change code or role","Changer de code ou de rôle","Code oder Rolle ändern","Code oder Roll änneren"],
 needCode:["Type a team code first (at least 3 letters or numbers).","Tape d’abord un code d’équipe (au moins 3 lettres ou chiffres).","Tippe zuerst einen Team-Code (mindestens 3 Buchstaben oder Zahlen).","Tipp fir d’éischt en Equipecode (mindestens 3 Buschtawen oder Zuelen)."],
 picCode:["Our secret pictures","Nos images secrètes","Unsere geheimen Bilder","Eis geheim Biller"],picHelp:["Choose 3 pictures together. Your partner taps the same 3 pictures in the same order.","Choisissez 3 images ensemble. Ton partenaire touche les mêmes 3 images dans le même ordre.","Wählt zusammen 3 Bilder. Dein Partner tippt dieselben 3 Bilder in derselben Reihenfolge.","Wielt zesummen 3 Biller. Däi Partner tippt déi selwecht 3 Biller an der selwechter Reiefolleg."],needPic:["Tap 3 pictures first.","Touche d’abord 3 images.","Tippe zuerst 3 Bilder an.","Tipp fir d’éischt 3 Biller un."],
 playing:["Code","Code","Code","Code"],talk:["Talk to your team: your screen shows only part of the information.","Parlez en équipe : ton écran ne montre qu’une partie des informations.","Sprecht im Team: Dein Bildschirm zeigt nur einen Teil der Informationen.","Schwätzt an der Equipe: Däin Ecran weist nëmmen een Deel vun den Informatiounen."],
 think:["Think and discuss","Réfléchir et discuter","Nachdenken und besprechen","Nodenken an diskutéieren"],
 team:["Team game","Jeu d’équipe","Teamspiel","Equipespill"]};
function makeGame(G){
 if(!HOST)return;injectCSS();
 var st={code:"",role:null,round:1,started:false};
 try{var sv=JSON.parse(sessionStorage.getItem("dmg-"+G.id)||"null");if(sv){st.code=sv.code||"";st.role=sv.role;st.round=sv.round||1;}}catch(e){}
 var box=el("div",{"class":"dmg",lang:lang}),STATE={};HOST.appendChild(box);
 function save(){try{sessionStorage.setItem("dmg-"+G.id,JSON.stringify({code:st.code,role:st.role,round:st.round}));}catch(e){}}
 function render(){box.innerHTML="";box.setAttribute("lang",lang);
  var langs=el("div",{"class":"langs"},LANGS.map(function(l,i){return el("button",{type:"button","class":l===lang?"on":"",onclick:function(){lang=l;try{localStorage.setItem("dm-cmap-lang",l);}catch(e){}render();}},[LNAME[i]]);}));
  box.appendChild(el("div",{"class":"bar"},[el("div",{},[el("div",{"class":"tag",text:"🤝 "+t(UI.team)}),el("h2",{text:t(G.title)})]),langs]));
  box.appendChild(el("p",{text:t(G.intro)}));
  if(!st.started){
   var inp;if(G.picCode){var PIC=["🍎","🚗","🐶","⭐","⚽","🐸","🎈","🐱"];inp={value:st.code};var cur=el("div",{"class":"big",style:"font-size:2em;min-height:1.4em"},[(st.code.match(/P\d/g)||[]).map(function(x){return PIC[+x[1]];}).join(" ")]);
    box.appendChild(el("div",{"class":"card"},[el("label",{"class":"big",text:t(UI.picCode)}),el("p",{"class":"small",text:t(UI.picHelp)}),el("div",{"class":"row"},PIC.map(function(p,i){return el("button",{type:"button",style:"font-size:1.8em;min-width:58px",onclick:function(){var a=inp.value.match(/P\d/g)||[];if(a.length>=3)a=[];a.push("P"+i);inp.value=a.join("");st.code=inp.value;cur.textContent=a.map(function(x){return PIC[+x[1]];}).join(" ");}},[p]);}).concat([el("button",{type:"button","class":"warn",onclick:function(){inp.value="";st.code="";cur.textContent="";}},["✖"])])),cur]));}
   else{inp=el("input",{type:"text",value:st.code,maxlength:"20",autocomplete:"off","aria-label":t(UI.code),style:"text-transform:uppercase;width:12em"});
   box.appendChild(el("div",{"class":"card"},[el("label",{"class":"big",text:t(UI.code)}),el("p",{"class":"small",text:t(UI.codeHelp)}),inp]));}
   if(G.rounds&&G.rounds.length>1){box.appendChild(el("div",{"class":"card"},[el("div",{"class":"big",text:t(UI.round)}),el("div",{"class":"row"},G.rounds.map(function(r,i){return el("button",{type:"button","class":st.round===i+1?"on":"",onclick:function(){st.round=i+1;st.code=inp.value;render();}},[(i+1)+". "+t(r)]);}))]));}
   box.appendChild(el("div",{"class":"card"},[el("div",{"class":"big",text:t(UI.role)}),el("div",{"class":"row"},G.roles.map(function(r){return el("button",{type:"button","class":st.role===r.id?"on":"",onclick:function(){st.role=r.id;st.code=inp.value;render();}},[t(r.name)]);}))].concat(st.role?[el("p",{"class":"small",text:t((G.roles.filter(function(r){return r.id===st.role;})[0]||{}).help)})]:[])));
   var msg=el("p",{"class":"bad"});
   box.appendChild(el("div",{"class":"row"},[el("button",{type:"button","class":"go",onclick:function(){var c=normCode(inp.value);if(c.length<3||(G.picCode&&c.length<6)){msg.textContent=t(G.picCode?UI.needPic:UI.needCode);return;}if(!st.role)st.role=G.roles[0].id;st.code=c;st.started=true;save();render();}},["▶ "+t(UI.start)]),msg]));
   if(G.howto)box.appendChild(el("div",{"class":"note"},[el("strong",{text:"ℹ️ "}),t(G.howto)]));
  }else{
   var rn=G.roles.filter(function(r){return r.id===st.role;})[0];
   box.appendChild(el("div",{"class":"row"},[el("span",{"class":"tag",text:t(UI.playing)+": "+(G.picCode?(st.code.match(/P\d/g)||[]).map(function(x){return ["🍎","🚗","🐶","⭐","⚽","🐸","🎈","🐱"][+x[1]];}).join(""):st.code)}),el("span",{"class":"tag",text:t(UI.role)+": "+t(rn.name)}),G.rounds&&G.rounds.length>1?el("span",{"class":"tag",text:t(UI.round)+" "+st.round+": "+t(G.rounds[st.round-1])}):null,el("button",{type:"button",onclick:function(){st.started=false;render();}},["↩ "+t(UI.change)])]));
   var area=el("div");box.appendChild(area);
   var ctx={code:st.code,role:st.role,round:st.round,t:t,el:el,R:function(x){return rng(st.code+"|"+G.id+"|"+st.round+"|"+(x||""));},rint:rint,shuffle:shuffle,pick:pick,area:area,state:(STATE[st.code+"|"+st.role+"|"+st.round]=STATE[st.code+"|"+st.role+"|"+st.round]||{}),redraw:null,lang:lang};
   ctx.redraw=function(){area.innerHTML="";G.play(ctx);};G.play(ctx);
   if(G.reflect)box.appendChild(el("div",{"class":"refl"},[el("h3",{text:"💬 "+t(UI.think)}),el("ol",{},G.reflect.map(function(q){return el("li",{text:t(q)});}))]));
  }}
 render();
}
