/* Year 2: QR code so the teacher can show the page on the board and pupils open it on their iPads (28 Dec 2026) */
;(function(){
var QT={
 small:["Scan with your iPad camera to open this page.","Scanne avec l’appareil photo de ton iPad pour ouvrir cette page.","Scanne mit der Kamera deines iPads, um diese Seite zu öffnen.","Scann mat der Kamera vun dengem iPad, fir dës Säit opzemaachen."],
 big:["Show on the board","Afficher au tableau","An der Tafel zeigen","Op der Tafel weisen"],
 title:["Open this page on your iPad","Ouvre cette page sur ton iPad","Öffne diese Seite auf deinem iPad","Maach dës Säit op dengem iPad op"],
 steps:["1. Open the Camera app.  2. Point it at the code.  3. Tap the yellow link.","1. Ouvre l’appareil photo.  2. Vise le code.  3. Touche le lien jaune.","1. Öffne die Kamera-App.  2. Richte sie auf den Code.  3. Tippe auf den gelben Link.","1. Maach d’Kamera op.  2. Riicht se op de Code.  3. Tipp op de gielen Link."],
 close:["Close","Fermer","Schließen","Zoumaachen"]};
function qi(){var i=LANGS.indexOf(lang);return i<0?0:i;}
function qurl(){var u=location.origin+location.pathname;if(lang!=="en")u+="?lang="+lang;return u;}
function qsvg(text,px){var q=new QRLIB.QRCode(-1,QRLIB.ECL.M);q.addData(text);q.make();var n=q.getModuleCount(),z=4,w=n+2*z,d="";
 for(var r=0;r!==n;r++)for(var c=0;c!==n;c++)if(q.isDark(r,c))d+="M"+(c+z)+" "+(r+z)+"h1v1h-1z";
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+w+'" width="'+px+'" height="'+px+'" role="img" aria-label="QR code" shape-rendering="crispEdges"><rect width="'+w+'" height="'+w+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';}
function qbig(){var i=qi(),old=document.getElementById("dm-qr-big");if(old)old.remove();
 var o=document.createElement("div");o.id="dm-qr-big";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");
 o.style.cssText="position:fixed;inset:0;z-index:99999;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;padding:2vh;text-align:center;font-family:inherit;color:#111";
 var t=document.querySelector(".y2-app h1"),s=Math.floor(Math.min(window.innerWidth*0.8,window.innerHeight*0.62));
 o.innerHTML='<div style="font-size:clamp(20px,4vh,44px);font-weight:bold">'+QT.title[i]+'</div>'+(t?'<div style="font-size:clamp(16px,3vh,32px)">'+t.textContent.replace(/[<>&]/g,"")+'</div>':"")+qsvg(qurl(),s)+'<div style="font-size:clamp(14px,2.4vh,26px)">'+QT.steps[i]+'</div><div style="font-size:clamp(12px,2vh,20px);color:#555;word-break:break-all">'+qurl().replace(/^https:\/\//,"")+'</div>';
 var b=document.createElement("button");b.type="button";b.textContent="\u2715 "+QT.close[i];b.style.cssText="font-size:clamp(14px,2.2vh,22px);padding:.4em 1.2em;border-radius:8px;border:2px solid #333;background:#f3f3f3;cursor:pointer";
 function shut(){o.remove();document.removeEventListener("keydown",esc);}function esc(e){if(e.key==="Escape")shut();}
 b.addEventListener("click",shut);document.addEventListener("keydown",esc);o.appendChild(b);document.body.appendChild(o);b.focus();}
function qadd(){if(!APP)return;var x=APP.querySelector(".dm-qr");if(x)x.remove();var i=qi();
 var box=document.createElement("div");box.className="dm-qr";box.style.cssText="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 14px;padding:8px 12px;border:2px dashed #8aa;border-radius:10px;background:#f7fbfb";
 box.innerHTML='<span style="flex:0 0 auto">'+qsvg(qurl(),96)+'</span><span style="flex:1 1 180px">\uD83D\uDCF1 '+QT.small[i]+'</span>';
 var b=document.createElement("button");b.type="button";b.textContent="\uD83D\uDDA5\uFE0F "+QT.big[i];b.style.cssText="padding:.45em .9em;border-radius:8px;border:2px solid #0b7a75;background:#fff;color:#0b7a75;font-weight:bold;cursor:pointer";b.addEventListener("click",qbig);box.appendChild(b);
 var h=APP.querySelector("h1");if(h&&h.parentNode===APP)APP.insertBefore(box,h.nextSibling);else APP.insertBefore(box,APP.firstChild);}
var _setLang=setLang;setLang=function(l,s){_setLang(l,s);try{qadd();}catch(e){}};
try{qadd();}catch(e){}
})();
