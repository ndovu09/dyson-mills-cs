/* Look up the standards already mapped for an existing lesson in the curriculum overview. */
const fs=require("fs");const s=fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"map-src.js","utf8");
const a=s.indexOf("var LESSONS"),b=s.indexOf("var SUB");const B="https://ndovu.org.uk/cs/";
const L=eval(s.slice(a,b).replace("var LESSONS=","").trim().replace(/;$/,""));
module.exports=function(u,n){const l=L.find(x=>x.u===u&&x.n===n);if(!l)throw new Error("no map lesson "+u+" "+n);return {c:(l.c||[]).slice(),n:(l.n2||[]).slice(),d:(l.d||[]).slice(),i:(l.i||[]).slice()};};
module.exports.existingSlugs=L.map(l=>l.url.replace(B,"").replace(/\/$/,""));
