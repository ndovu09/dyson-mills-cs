const fs=require("fs"),D="/opt/node22/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode/";
const mods=fs.readdirSync(D).filter(f=>f.endsWith(".js"));
let out="var QRLIB=(function(){var M={},C={};function R(n){n=n.replace(/^\\.\\//,'').replace(/\\.js$/,'');if(n==='')n='index';if(C[n])return C[n].exports;var m={exports:{}};C[n]=m;M[n](m,m.exports);return m.exports;}\n";
for(const f of mods){let s=fs.readFileSync(D+f,"utf8").replace(/require\((['"])([^'"]+)\1\)/g,(a,q,n)=>"R('"+n+"')");out+="M['"+f.replace(/\.js$/,"")+"']=function(module,exports){\n"+s+"\n};\n";}
out+="return {QRCode:R('index'),ECL:R('QRErrorCorrectLevel')};})();\n";
fs.writeFileSync("qrlib.js",out);
EOF=0
