/* Programmer and robot (Year 2, Bee-Bot algorithms) */
var T={
 prog:["You are the programmer","Tu es le programmeur","Du bist der Programmierer","Du bass de Programméierer"],
 progH:["Find the 🐝 and the treasure. Tap the arrows to make a plan. Then read your plan to the robot, one arrow at a time. Do not show your screen!","Trouve l’🐝 et le trésor. Touche les flèches pour faire un plan. Puis lis ton plan au robot, une flèche à la fois. Ne montre pas ton écran !","Finde die 🐝 und den Schatz. Tippe auf die Pfeile, um einen Plan zu machen. Lies dann dem Roboter deinen Plan vor, einen Pfeil nach dem anderen. Zeig deinen Bildschirm nicht!","Fann d’🐝 an de Schaz. Tipp op d’Feiler, fir e Plang ze maachen. Lies dann dem Roboter däi Plang vir, ee Feil nom aneren. Weis däin Ecran net!"],
 robot:["You are the robot","Tu es le robot","Du bist der Roboter","Du bass de Roboter"],
 robotH:["You cannot see the treasure. Listen to the programmer and tap each arrow they say. Then press GO!","Tu ne vois pas le trésor. Écoute le programmeur et touche chaque flèche qu’il dit. Puis appuie sur GO !","Du siehst den Schatz nicht. Hör dem Programmierer zu und tippe jeden Pfeil, den er sagt. Dann drück auf LOS!","Du gesäis de Schaz net. Lauschter dem Programméierer no a tipp all Feil, deen hie seet. Dann dréck op LASS!"],
 fwd:["forward","avance","vorwärts","no vir"],back:["back","recule","rückwärts","no hannen"],left:["turn left","tourne à gauche","links drehen","no lénks dréinen"],right:["turn right","tourne à droite","rechts drehen","no riets dréinen"],
 plan:["My plan","Mon plan","Mein Plan","Mäi Plang"],undo:["Undo","Annuler","Zurück","Zréck"],clear:["Clear","Effacer","Löschen","Läschen"],
 go:["GO!","GO !","LOS!","LASS!"],found:["You found the treasure! 🎉","Tu as trouvé le trésor ! 🎉","Du hast den Schatz gefunden! 🎉","Du hues de Schaz fonnt! 🎉"],
 miss:["Not there yet! Look where the treasure is, then debug together: which arrow was wrong?","Pas encore ! Regarde où est le trésor, puis cherchez ensemble : quelle flèche était fausse ?","Noch nicht da! Schau, wo der Schatz ist, und sucht dann zusammen den Fehler: Welcher Pfeil war falsch?","Nach net do! Kuck, wou de Schaz ass, a sicht dann zesummen de Feeler: Wéi ee Feil war falsch?"],
 bump:["Bump! The bee hit something and stopped.","Boum ! L’abeille a heurté quelque chose et s’est arrêtée.","Bumm! Die Biene ist gegen etwas gestoßen und hat angehalten.","Bumm! D’Bei ass géint eppes gestouss an huet gestoppt."],
 next:["Next board (swap roles!)","Plateau suivant (changez de rôle !)","Nächstes Feld (Rollen tauschen!)","Nächst Spillbriet (Rollen tauschen!)"],
 face:["▲ shows which way the bee is facing.","▲ montre dans quelle direction regarde l’abeille.","▲ zeigt, in welche Richtung die Biene schaut.","▲ weist, a wéi eng Richtung d’Bei kuckt."],
 board:["Board","Plateau","Spielfeld","Spillbriet"],steps:["arrows","flèches","Pfeile","Feiler"],
 again:["Try again","Réessayer","Nochmal","Nach eng Kéier"],
 sync:["Both partners must be on the same board number.","Les deux partenaires doivent être sur le même numéro de plateau.","Beide Partner müssen auf derselben Spielfeld-Nummer sein.","Béid Partner mussen op der selwechter Spillbriet-Nummer sinn."]};
var TRE=["🏰","🍯","🌻","🎁","🍰"],OBS=["🌳","💧","🪨"];
function board(ctx,b){var r=ctx.R("b"+b),N=5,o=[];var start={x:0,y:4,d:0};var tgt,tries=0;
 var nObs=ctx.round===3?3+ctx.rint(r,2):0;
 do{tries++;o=[];if(ctx.round===1){tgt={x:0,y:ctx.rint(r,3)};if(r()<0.5){start={x:ctx.rint(r,5),y:4,d:0};tgt.x=start.x;}}
  else{tgt={x:1+ctx.rint(r,4),y:ctx.rint(r,4)};}
  for(var i=0;i<nObs;i++){var p={x:ctx.rint(r,5),y:ctx.rint(r,5)};if((p.x===start.x&&p.y===start.y)||(p.x===tgt.x&&p.y===tgt.y)||o.some(function(q){return q.x===p.x&&q.y===p.y;}))continue;o.push(p);}
 }while(nObs&&!reach(start,tgt,o,N)&&tries<50);
 return {N:N,s:start,t:tgt,o:o,tre:TRE[ctx.rint(r,TRE.length)],ob:OBS.map(function(){return OBS[ctx.rint(r,OBS.length)];})};}
function reach(s,t,o,N){var seen={},q=[[s.x,s.y]];seen[s.x+","+s.y]=1;while(q.length){var c=q.shift();if(c[0]===t.x&&c[1]===t.y)return true;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var x=c[0]+d[0],y=c[1]+d[1];if(x<0||y<0||x>=N||y>=N||seen[x+","+y]||o.some(function(p){return p.x===x&&p.y===y;}))return;seen[x+","+y]=1;q.push([x,y]);});}return false;}
var DX=[0,1,0,-1],DY=[-1,0,1,0],ARW={F:"⬆️",B:"⬇️",L:"↩️",R:"↪️"},ROT=[0,90,180,270];
function run(B,prog){var x=B.s.x,y=B.s.y,d=B.s.d,path=[{x:x,y:y,d:d}];for(var i=0;i<prog.length;i++){var c=prog[i];if(c==="L")d=(d+3)%4;else if(c==="R")d=(d+1)%4;else{var k=c==="F"?1:-1,nx=x+DX[d]*k,ny=y+DY[d]*k;
 if(nx<0||ny<0||nx>=B.N||ny>=B.N||B.o.some(function(p){return p.x===nx&&p.y===ny;})){path.push({x:x,y:y,d:d,bump:true});return path;}x=nx;y=ny;}path.push({x:x,y:y,d:d});}return path;}
makeGame({id:"robot",picCode:true,
 title:["Programmer and robot","Programmeur et robot","Programmierer und Roboter","Programméierer a Roboter"],
 intro:["Work with a partner on two iPads. The programmer can see the treasure; the robot cannot. Give clear instructions so the bee reaches the treasure!","Travaillez à deux avec deux iPad. Le programmeur voit le trésor ; le robot, non. Donnez des instructions claires pour que l’abeille arrive au trésor !","Arbeitet zu zweit mit zwei iPads. Der Programmierer sieht den Schatz, der Roboter nicht. Gebt klare Anweisungen, damit die Biene zum Schatz kommt!","Schafft zu zwee mat zwee iPads. De Programméierer gesäit de Schaz, de Roboter net. Gitt kloer Instruktiounen, datt d’Bei bei de Schaz kënnt!"],
 howto:["Sit back to back. After each board, swap roles and both press “Next board”.","Asseyez-vous dos à dos. Après chaque plateau, changez de rôle et appuyez tous les deux sur « Plateau suivant ».","Setzt euch Rücken an Rücken. Nach jedem Spielfeld tauscht ihr die Rollen und drückt beide auf „Nächstes Feld“.","Sëtzt Réck un Réck. No all Spillbriet tauscht dir d’Rollen an dréckt allebéid op „Nächst Spillbriet“."],
 rounds:[["Straight lines","Lignes droites","Gerade Linien","Riichtlinnen"],["Turns","Virages","Kurven","Kéieren"],["Obstacles","Obstacles","Hindernisse","Hindernisser"]],
 roles:[{id:"P",name:["🧑‍💻 Programmer","🧑‍💻 Programmeur","🧑‍💻 Programmierer","🧑‍💻 Programméierer"],help:["You see the treasure and make the plan.","Tu vois le trésor et tu fais le plan.","Du siehst den Schatz und machst den Plan.","Du gesäis de Schaz a méchs de Plang."]},
  {id:"R",name:["🤖 Robot","🤖 Robot","🤖 Roboter","🤖 Roboter"],help:["You follow the instructions exactly.","Tu suis les instructions exactement.","Du folgst den Anweisungen genau.","Du follegs den Instruktiounen genee."]}],
 reflect:[["Which words helped the robot most?","Quels mots ont le plus aidé le robot ?","Welche Wörter haben dem Roboter am meisten geholfen?","Wéi eng Wierder hunn dem Roboter am meeschte gehollef?"],
  ["When the bee went wrong, how did you find the mistake?","Quand l’abeille s’est trompée, comment avez-vous trouvé l’erreur ?","Als die Biene falsch fuhr, wie habt ihr den Fehler gefunden?","Wéi d’Bei falsch gefuer ass, wéi hutt dir de Feeler fonnt?"],
  ["Why must a robot’s instructions be in the right order?","Pourquoi les instructions d’un robot doivent-elles être dans le bon ordre ?","Warum müssen die Anweisungen für einen Roboter in der richtigen Reihenfolge sein?","Firwat mussen d’Instruktioune fir e Roboter an der richteger Reiefolleg sinn?"]],
 play:function(ctx){var s=ctx.state,a=ctx.area;s.b=s.b||1;s.prog=s.prog||[];var B=board(ctx,s.b),isP=ctx.role==="P";
  var cell=Math.min(64,Math.floor((Math.min(window.innerWidth,700)-60)/5));
  function grid(beePos,showT,reveal){var g=el("div",{style:"display:grid;grid-template-columns:repeat(5,"+cell+"px);gap:3px;background:#2b6cb0;padding:3px;border-radius:10px;width:max-content;margin:8px 0"});
   for(var y=0;y<5;y++)for(var x=0;x<5;x++){var c="";var ob=B.o.findIndex(function(p){return p.x===x&&p.y===y;});if(ob>-1)c=B.ob[ob];
    if((showT||reveal)&&B.t.x===x&&B.t.y===y)c=B.tre;if(!showT&&!reveal&&B.t.x===x&&B.t.y===y)c="";
    var bee=beePos&&beePos.x===x&&beePos.y===y;
    g.appendChild(el("div",{style:"width:"+cell+"px;height:"+cell+"px;background:"+((x+y)%2?"#fefcbf":"#fffff0")+";display:flex;align-items:center;justify-content:center;font-size:"+Math.floor(cell*0.55)+"px;position:relative"},[c,bee?el("span",{style:"position:absolute;inset:0;display:flex;align-items:center;justify-content:center",text:"🐝"}):null,bee?el("span",{style:"position:absolute;top:1px;right:3px;font-size:"+Math.floor(cell*0.3)+"px;color:#c05621;font-weight:bold",text:["▲","▶","▼","◀"][beePos.d]}):null]));}
   return g;}
  a.appendChild(el("div",{"class":"row"},[el("span",{"class":"tag big",text:t(T.board)+" "+s.b}),el("span",{"class":"small",text:t(T.sync)})]));
  a.appendChild(el("h3",{text:t(isP?T.prog:T.robot)}));a.appendChild(el("p",{text:t(isP?T.progH:T.robotH)}));
  var view=el("div");a.appendChild(view);
  var planRow=el("div",{"class":"big",style:"font-size:1.8em;min-height:1.4em;word-break:break-all"},[s.prog.map(function(c){return ARW[c];}).join(" ")||"…"]);
  function draw(pos,reveal){view.innerHTML="";view.appendChild(grid(pos||B.s,isP,reveal));}
  draw();
  var pad=el("div",{"class":"row"},["F","B","L","R"].map(function(c){return el("button",{type:"button",style:"font-size:1.6em;min-width:64px;min-height:56px",title:t({F:T.fwd,B:T.back,L:T.left,R:T.right}[c]),onclick:function(){if(s.prog.length<20){s.prog.push(c);s.res=null;ctx.redraw();}}},[ARW[c]]);}));
  a.appendChild(el("div",{"class":"small",text:"⬆️ "+t(T.fwd)+" · ⬇️ "+t(T.back)+" · ↩️ "+t(T.left)+" · ↪️ "+t(T.right)}));
  a.appendChild(pad);a.appendChild(el("div",{"class":"card"},[el("strong",{text:t(T.plan)+" ("+s.prog.length+" "+t(T.steps)+")"}),planRow]));
  var msg=el("div");
  a.appendChild(el("div",{"class":"row"},[el("button",{type:"button",onclick:function(){s.prog.pop();s.res=null;ctx.redraw();}},["⌫ "+t(T.undo)]),el("button",{type:"button","class":"warn",onclick:function(){s.prog=[];s.res=null;ctx.redraw();}},["✖ "+t(T.clear)]),
   !isP?el("button",{type:"button","class":"go",style:"font-size:1.3em",onclick:function(){var path=run(B,s.prog),i=0;var tm=setInterval(function(){draw(path[i],false);i++;if(i>=path.length){clearInterval(tm);var e=path[path.length-1];var win=!e.bump&&e.x===B.t.x&&e.y===B.t.y;draw(e,true);msg.innerHTML="";
    msg.appendChild(el("p",{"class":win?"ok big":"bad big",text:win?t(T.found):(e.bump?t(T.bump)+" ":"")+(win?"":t(T.miss))}));}},450);}},["▶ "+t(T.go)]):null]));
  a.appendChild(msg);
  a.appendChild(el("button",{type:"button",style:"margin-top:8px",onclick:function(){s.b++;s.prog=[];ctx.redraw();}},["➡️ "+t(T.next)]));}
});
