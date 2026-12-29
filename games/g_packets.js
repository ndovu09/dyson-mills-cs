/* Packet relay (Year 5, networks and packets) */
var MSG=[
 ["MEET AT THE LIBRARY AT TEN","THE TREASURE IS UNDER THE BIG TREE","BRING YOUR RED BOOK ON MONDAY","PACKETS CAN TAKE DIFFERENT ROADS","OUR TEAM WINS IF WE TALK","THE CASTLE GATE OPENS AT NOON"],
 ["RENDEZ-VOUS A LA PISCINE A DIX","LE TRESOR EST SOUS LE GRAND ARBRE","APPORTE TON LIVRE ROUGE LUNDI","LES PAQUETS PRENNENT DES ROUTES","NOTRE EQUIPE GAGNE SI ON PARLE","LE CHATEAU OUVRE A MIDI"],
 ["TREFFPUNKT BIBLIOTHEK UM ZEHN","DER SCHATZ LIEGT UNTER DEM BAUM","BRING DEIN ROTES BUCH AM MONTAG","PAKETE NEHMEN VERSCHIEDENE WEGE","UNSER TEAM GEWINNT MIT REDEN","DAS BURGTOR OEFFNET UM ZWOELF"],
 ["MIR TREFFEN EIS UM ZENG","DE SCHAZ LEIT ENNER DEM BAAM","BRENG DAI ROUD BUCH E MEINDEG","PAKETER HUELE VERSCHIDDE WEEER","EIS EQUIPE GEWENNT MAT SCHWAETZEN","D BUERGPAART GEET METTES OP"]];
function cks(s){var n=0;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);if(c>=65&&c<=90)n+=c-64;}return n;}
function build(ctx){var r=ctx.R("net"),msgs=MSG[LANGS.indexOf(ctx.lang)]||MSG[0];var m=msgs[ctx.rint(r,msgs.length)].replace(/ /g,"_");
 var P=[];for(var i=0;i<m.length;i+=4)P.push({n:P.length+1,d:m.slice(i,i+4)});var N=P.length;
 P.forEach(function(p){p.c=cks(p.d);p.via=r()<0.5?"A":"B";});
 var lost=ctx.round!==2?1+ctx.rint(r,N):0,bad=0;
 if(ctx.round===3){do{bad=1+ctx.rint(r,N);}while(bad===lost);}
 P.forEach(function(p){p.lost=p.n===lost;p.got=p.d;if(p.n===bad){var k=ctx.rint(r,p.d.length);if(p.d[k]==="_")k=(k+1)%p.d.length;var L="ABCDEFGHIJKLMNOPRSTUVWY";var x;do{x=L[ctx.rint(r,L.length)];}while(x===p.d[k]);p.got=p.d.slice(0,k)+x+p.d.slice(k+1);p.bad=true;}});
 var arr={A:ctx.shuffle(r,P.filter(function(p){return p.via==="A"&&!p.lost;})),B:ctx.shuffle(r,P.filter(function(p){return p.via==="B"&&!p.lost;}))};
 return {m:m,P:P,N:N,arr:arr};}
var T={
 pk:["Packet","Paquet","Paket","Paket"],of:["of","sur","von","vun"],ck:["checksum","somme de contrôle","Prüfsumme","Préifzomm"],
 sendT:["Your message, cut into packets","Ton message, découpé en paquets","Deine Nachricht, in Pakete geteilt","Däi Message, an Paketer opgedeelt"],
 sendH:["You have already sent every packet into the network. Some go through router A, some through router B. If the receiver asks for a packet again, find it here and read it out slowly (say “underscore” for _).","Tu as déjà envoyé tous les paquets dans le réseau. Certains passent par le routeur A, d’autres par le routeur B. Si le destinataire redemande un paquet, trouve-le ici et lis-le lentement (dis « tiret bas » pour _).","Du hast alle Pakete schon ins Netz geschickt. Manche laufen über Router A, manche über Router B. Wenn der Empfänger ein Paket noch einmal braucht, such es hier und lies es langsam vor (sag „Unterstrich“ für _).","Du hues all d’Paketer schonn an d’Netz geschéckt. Verschiddener ginn iwwer de Router A, anerer iwwer de Router B. Wann den Empfänger e Paket nach eng Kéier freet, sich et hei a lies et lues vir (so „Ënnerstréch“ fir _)."],
 resend:["Send again","Renvoyer","Erneut senden","Nach eng Kéier schécken"],resent:["sent again","renvoyé","erneut gesendet","nach eng Kéier geschéckt"],
 via:["via router","par le routeur","über Router","iwwer de Router"],
 rtT:["Packets that arrived at your router","Paquets arrivés à ton routeur","Pakete, die bei deinem Router angekommen sind","Paketer, déi bei dengem Router ukomm sinn"],
 rtH:["Read each packet out to the receiver, in the order it arrived. Say “underscore” for _. You cannot change a packet.","Lis chaque paquet au destinataire, dans l’ordre d’arrivée. Dis « tiret bas » pour _. Tu ne peux pas modifier un paquet.","Lies jedes Paket dem Empfänger vor, in der Reihenfolge, in der es angekommen ist. Sag „Unterstrich“ für _. Du darfst kein Paket verändern.","Lies all Paket dem Empfänger vir, an der Reiefolleg, wéi et ukomm ass. So „Ënnerstréch“ fir _. Du däerfs kee Paket änneren."],
 none:["No packets arrived here.","Aucun paquet n’est arrivé ici.","Hier sind keine Pakete angekommen.","Hei ass kee Paket ukomm."],
 rcT:["Put the message back together","Reconstitue le message","Setz die Nachricht wieder zusammen","Setz de Message erëm zesummen"],
 rcH1:["Listen to the routers. Type each packet into the box with the same number. If a number never arrives, ask the sender to send it again.","Écoute les routeurs. Tape chaque paquet dans la case qui a le même numéro. Si un numéro n’arrive jamais, demande à l’expéditeur de le renvoyer.","Hör den Routern zu. Tippe jedes Paket in das Feld mit derselben Nummer. Wenn eine Nummer nie ankommt, bitte den Absender, es noch einmal zu schicken.","Lauschter de Routeren no. Tipp all Paket an d’Feld mat der selwechter Nummer. Wann eng Nummer ni ukënnt, fro den Absender, et nach eng Kéier ze schécken."],
 rcH2:["This time the packets have no numbers! Listen to both routers, then type the whole message in the right order.","Cette fois, les paquets n’ont pas de numéro ! Écoute les deux routeurs, puis tape le message entier dans le bon ordre.","Diesmal haben die Pakete keine Nummern! Hör beiden Routern zu und tippe dann die ganze Nachricht in der richtigen Reihenfolge.","Dës Kéier hunn d’Paketer keng Nummeren! Lauschter béide Routeren no an tipp dann de ganze Message an der richteger Reiefolleg."],
 rcH3:["Type each packet and its checksum. The computer adds up the letters (A=1, B=2 … Z=26). If your sum does not match the checksum, the packet was damaged on the way: ask for it again.","Tape chaque paquet et sa somme de contrôle. L’ordinateur additionne les lettres (A=1, B=2 … Z=26). Si la somme ne correspond pas, le paquet a été abîmé en route : redemande-le.","Tippe jedes Paket und seine Prüfsumme. Der Computer zählt die Buchstaben zusammen (A=1, B=2 … Z=26). Wenn die Summe nicht passt, wurde das Paket unterwegs beschädigt: Bitte darum, es noch einmal zu schicken.","Tipp all Paket a seng Préifzomm. De Computer zielt d’Buschtawen zesummen (A=1, B=2 … Z=26). Wann d’Zomm net passt, gouf d’Paket ënnerwee beschiedegt: fro et nach eng Kéier."],
 asks:["Times we asked for a packet again","Nombre de paquets redemandés","So oft haben wir ein Paket neu angefordert","Sou dacks hu mir e Paket nei gefrot"],
 check:["Check the message","Vérifier le message","Nachricht prüfen","Message iwwerpréiwen"],
 okAll:["Message received correctly! 🎉","Message bien reçu ! 🎉","Nachricht richtig empfangen! 🎉","Message richteg empfaangen! 🎉"],
 notYet:["Not right yet. Correct boxes:","Pas encore juste. Cases correctes :","Noch nicht richtig. Richtige Felder:","Nach net richteg. Richteg Felder:"],
 sumOk:["checksum OK","somme correcte","Prüfsumme stimmt","Préifzomm stëmmt"],sumBad:["damaged! ask again","abîmé ! redemande-le","beschädigt! neu anfordern","beschiedegt! nei froen"],
 whole:["Whole message","Message entier","Ganze Nachricht","Ganze Message"],
 msgWas:["The message was:","Le message était :","Die Nachricht war:","De Message war:"],
 lostWas:["Packet lost in the network:","Paquet perdu dans le réseau :","Im Netz verlorenes Paket:","Am Netz verluere Paket:"],
 badWas:["Packet damaged on the way:","Paquet abîmé en route :","Unterwegs beschädigtes Paket:","Ënnerwee beschiedegt Paket:"]};
makeGame({id:"packets",
 title:["Packet relay","Relais de paquets","Paket-Staffel","Paketerrelais"],
 intro:["The internet does not send a message in one piece. It cuts it into small packets that travel by different routes and are put back together at the end. Play it in a team of 3 or 4: a sender, one or two routers and a receiver.","Internet n’envoie pas un message en un seul morceau. Il le découpe en petits paquets qui voyagent par des chemins différents et sont réassemblés à l’arrivée. Jouez en équipe de 3 ou 4 : un expéditeur, un ou deux routeurs et un destinataire.","Das Internet schickt eine Nachricht nicht in einem Stück. Es teilt sie in kleine Pakete, die auf verschiedenen Wegen reisen und am Ende wieder zusammengesetzt werden. Spielt im Team zu dritt oder zu viert: ein Absender, ein oder zwei Router und ein Empfänger.","Den Internet schéckt e Message net an engem Stéck. En deelt en a kleng Paketer op, déi iwwer verschidde Weeër reesen an um Enn erëm zesummegesat ginn. Spillt an enger Equipe vun 3 oder 4: en Absender, een oder zwee Router an en Empfänger."],
 howto:["Use the same language on every screen in your team. Sit so that you cannot see each other’s screens: you may only talk.","Utilisez la même langue sur tous les écrans de l’équipe. Asseyez-vous de façon à ne pas voir les autres écrans : vous pouvez seulement parler.","Benutzt im Team auf allen Bildschirmen dieselbe Sprache. Setzt euch so, dass ihr die anderen Bildschirme nicht seht: Ihr dürft nur reden.","Benotzt an der Equipe op allen Ecranen déi selwecht Sprooch. Sëtzt esou, datt dir déi aner Ecranen net gesitt: Dir däerft nëmme schwätzen."],
 rounds:[["Numbered packets","Paquets numérotés","Nummerierte Pakete","Nummeréiert Paketer"],["No numbers","Sans numéros","Ohne Nummern","Ouni Nummeren"],["Checksums","Sommes de contrôle","Prüfsummen","Préifzommen"]],
 roles:[{id:"S",name:["Sender","Expéditeur","Absender","Absender"],help:["You know the whole message.","Tu connais tout le message.","Du kennst die ganze Nachricht.","Du kenns de ganze Message."]},
  {id:"A",name:["Router A","Routeur A","Router A","Router A"],help:["You pass on the packets that come through you.","Tu transmets les paquets qui passent par toi.","Du gibst die Pakete weiter, die über dich laufen.","Du gëss d’Paketer weider, déi iwwer dech ginn."]},
  {id:"B",name:["Router B","Routeur B","Router B","Router B"],help:["You pass on the packets that come through you.","Tu transmets les paquets qui passent par toi.","Du gibst die Pakete weiter, die über dich laufen.","Du gëss d’Paketer weider, déi iwwer dech ginn."]},
  {id:"AB",name:["Routers A and B (team of 3)","Routeurs A et B (équipe de 3)","Router A und B (3er-Team)","Router A a B (Equipe vun 3)"],help:["In a team of 3 you look after both routers.","Dans une équipe de 3, tu t’occupes des deux routeurs.","In einem 3er-Team kümmerst du dich um beide Router.","An enger Equipe vun 3 këmmers du dech ëm béid Router."]},
  {id:"R",name:["Receiver","Destinataire","Empfänger","Empfänger"],help:["You rebuild the message.","Tu reconstitues le message.","Du setzt die Nachricht wieder zusammen.","Du setz de Message erëm zesummen."]}],
 reflect:[["How did you know that a packet was missing?","Comment avez-vous su qu’il manquait un paquet ?","Woran habt ihr gemerkt, dass ein Paket fehlte?","Wéi hutt dir gemierkt, datt e Paket gefeelt huet?"],
  ["Round 2 had no numbers. Why do real packets carry a number?","La manche 2 n’avait pas de numéros. Pourquoi les vrais paquets portent-ils un numéro ?","Runde 2 hatte keine Nummern. Warum tragen echte Pakete eine Nummer?","An der Ronn 2 waren et keng Nummeren. Firwat hunn echt Paketer eng Nummer?"],
  ["How did the checksum catch the damaged packet? Could a checksum ever miss a mistake?","Comment la somme de contrôle a-t-elle repéré le paquet abîmé ? Pourrait-elle parfois rater une erreur ?","Wie hat die Prüfsumme das beschädigte Paket entdeckt? Könnte sie einen Fehler auch übersehen?","Wéi huet d’Préifzomm dat beschiedegt Paket fonnt? Kéint se e Feeler och iwwersinn?"],
  ["Why is it useful that packets can take different routes?","Pourquoi est-ce utile que les paquets puissent prendre des chemins différents ?","Warum ist es nützlich, dass Pakete verschiedene Wege nehmen können?","Firwat ass et nëtzlech, datt Paketer verschidde Weeër huele kënnen?"]],
 play:function(ctx){var g=build(ctx),a=ctx.area,s=ctx.state,rd=ctx.round;
  function pcard(p,showN,showC,data){return el("div",{"class":"card"},[showN?el("div",{"class":"small",text:t(T.pk)+" #"+p.n+" "+t(T.of)+" "+g.N}):null,el("div",{"class":"big mono",text:data}),showC?el("div",{"class":"small",text:t(T.ck)+": "+p.c}):null]);}
  if(ctx.role==="S"){s.res=s.res||{};a.appendChild(el("h3",{text:t(T.sendT)}));a.appendChild(el("p",{"class":"small",text:t(T.sendH)}));
   a.appendChild(el("div",{"class":"grid"},g.P.map(function(p){var c=pcard(p,rd!==2,rd===3,p.d);c.appendChild(el("div",{"class":"small",text:t(T.via)+" "+p.via}));
    c.appendChild(el("button",{type:"button",onclick:function(){s.res[p.n]=(s.res[p.n]||0)+1;ctx.redraw();}},["📤 "+t(T.resend)+(s.res[p.n]?" ("+s.res[p.n]+")":"")]));return c;})));
   return;}
  if(ctx.role==="A"||ctx.role==="B"||ctx.role==="AB"){a.appendChild(el("h3",{text:t(T.rtT)}));a.appendChild(el("p",{"class":"small",text:t(T.rtH)}));
   (ctx.role==="AB"?["A","B"]:[ctx.role]).forEach(function(k){a.appendChild(el("div",{"class":"tag",text:t(T.via)+" "+k}));var L=g.arr[k];
    a.appendChild(L.length?el("div",{"class":"grid"},L.map(function(p){return pcard(p,rd!==2,rd===3,p.got);})):el("p",{text:t(T.none)}));});return;}
  /* receiver */
  s.asks=s.asks||0;a.appendChild(el("h3",{text:t(T.rcT)}));a.appendChild(el("p",{"class":"small",text:t(rd===1?T.rcH1:rd===2?T.rcH2:T.rcH3)}));
  var out=el("div");
  var ask=el("div",{"class":"row"},[el("span",{text:t(T.asks)+": "}),el("strong",{text:String(s.asks)}),el("button",{type:"button",onclick:function(){s.asks++;ctx.redraw();}},["+1"])]);
  if(rd===2){s.whole=s.whole||"";var ta=el("textarea",{rows:"3",style:"width:100%","class":"mono"});ta.value=s.whole;ta.addEventListener("input",function(){s.whole=ta.value;});
   a.appendChild(el("label",{text:t(T.whole)}));a.appendChild(ta);a.appendChild(ask);
   a.appendChild(el("button",{type:"button","class":"go",onclick:function(){var v=s.whole.toUpperCase().replace(/[\s_]+/g," ").trim(),m=g.m.replace(/_/g," ");out.innerHTML="";
    out.appendChild(v===m?el("p",{"class":"ok big",text:t(T.okAll)}):el("p",{"class":"bad",text:t(T.notYet)+" –"}));if(v===m)out.appendChild(el("p",{text:t(T.msgWas)+" "+m}));}},["✔ "+t(T.check)]));a.appendChild(out);return;}
  s.v=s.v||{};s.c=s.c||{};var tb=el("table");tb.appendChild(el("tr",{},[el("th",{text:"#"}),el("th",{text:t(T.pk)}),rd===3?el("th",{text:t(T.ck)}):null,rd===3?el("th",{text:""}):null]));
  g.P.forEach(function(p){var i1=el("input",{type:"text",maxlength:"4","class":"mono",style:"width:6em;text-transform:uppercase","aria-label":t(T.pk)+" "+p.n});i1.value=s.v[p.n]||"";
   var st2=el("span");function upd(){if(rd!==3)return;var v=(s.v[p.n]||"").toUpperCase(),c=parseInt(s.c[p.n],10);st2.className="";st2.textContent="";if(v&&!isNaN(c)){if(cks(v)===c){st2.className="ok";st2.textContent="✔ "+t(T.sumOk);}else{st2.className="bad";st2.textContent="✖ "+t(T.sumBad);}}}
   i1.addEventListener("input",function(){s.v[p.n]=i1.value.toUpperCase();upd();});
   var i2=null;if(rd===3){i2=el("input",{type:"number",min:"0",max:"200",style:"width:5em","aria-label":t(T.ck)+" "+p.n});i2.value=s.c[p.n]||"";i2.addEventListener("input",function(){s.c[p.n]=i2.value;upd();});}
   upd();tb.appendChild(el("tr",{},[el("td",{text:String(p.n)}),el("td",{},[i1]),rd===3?el("td",{},[i2]):null,rd===3?el("td",{},[st2]):null]));});
  a.appendChild(tb);a.appendChild(ask);
  a.appendChild(el("button",{type:"button","class":"go",onclick:function(){var ok=0;g.P.forEach(function(p){if((s.v[p.n]||"").toUpperCase().replace(/ /g,"_")===p.d)ok++;});out.innerHTML="";
   if(ok===g.N){out.appendChild(el("p",{"class":"ok big",text:t(T.okAll)}));out.appendChild(el("p",{text:t(T.msgWas)+" "+g.m.replace(/_/g," ")}));
    g.P.forEach(function(p){if(p.lost)out.appendChild(el("p",{text:t(T.lostWas)+" #"+p.n}));if(p.bad)out.appendChild(el("p",{text:t(T.badWas)+" #"+p.n+" ("+p.got+" → "+p.d+")"}));});}
   else out.appendChild(el("p",{"class":"bad",text:t(T.notYet)+" "+ok+" / "+g.N}));}},["✔ "+t(T.check)]));a.appendChild(out);}
});
