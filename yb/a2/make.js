/* Autumn 2 additions (28 Dec 2026): the lessons already on the site become "stub" lessons (listed and linked, not rebuilt);
   the missing lessons from the plan and the December additions are renumbered to follow them. */
const path=require("path"),fs=require("fs");
/* Old lessons straight from the map source (mapv5/data.js would load every year config, and the configs now load this file) */
const D=(()=>{const s=fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"map-src.js","utf8");const a=s.indexOf("var LESSONS"),b=s.indexOf("var SUB");const B="https://ndovu.org.uk/cs/";return {OLDL:eval(s.slice(a,b).replace("var LESSONS=","").trim().replace(/;$/,""))};})();
const SPEC={
 3:{file:"u2_scratch.js",old:"y3b",pick:["1.2.5","1.2.6"]},
 4:{file:"u1_esafety.js",old:"y4b",rebuilt:"l2_live.js",pick:["1.2.6","1.2.8","1.2.9","1.2.10","1.2.12","1.2.1","1.2.2","1.2.3"]},
 5:{file:"u2_internet.js",old:"y5b",rebuilt:"l2_live.js",pick:["g1","1.2.3","1.2.4","g2","1.2.5","1.2.7","1.2.8","1.2.9","1.2.10","1.2.11","1.2.12"]},
 6:{file:"u2_microbit.js",old:"y6b",pick:["1.2.2","1.2.3","1.2.6","1.2.7","1.2.8","1.2.9","1.2.10","1.2.11","1.2.1"]}};
function deepReplace(o,from,to){if(typeof o==="string")return o.split(from).join(to);if(Array.isArray(o))return o.map(x=>deepReplace(x,from,to));if(o&&typeof o==="object"){const r={};for(const k in o)r[k]=deepReplace(o[k],from,to);return r;}return o;}
module.exports=function(Y){
 const sp=SPEC[Y];const U=require((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"yb/y"+Y+"/"+sp.file);
 /* Jan 2027: lessons rebuilt from the old hand-made pages replace their stubs (same number, same live address) */
 const ROOT=(process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"yb/y"+Y+"/";
 const R=sp.rebuilt?require(ROOT+sp.rebuilt).lessons:U.lessons.filter(l=>l.live);
 const stubs=D.OLDL.filter(l=>l.u===sp.old).map(l=>R.find(r=>r.n===l.n)||({n:l.n,stub:true,url:l.url,t:l.t,goal:l.s,std:{c:l.c||[],n:l.n2||[],d:l.d||[],i:l.i||[]}}));
 let next=stubs.length+1;const map={};
 const added=sp.pick.map(n=>{const l=U.lessons.find(x=>x.n===n);if(!l)throw new Error("Y"+Y+" no lesson "+n);const nn="1.2."+(next++);map[n]=nn;return Object.assign({},l,{n:nn,origN:n});});
 /* fix cross-references such as "lesson 1.2.7" inside the renumbered lessons */
 let fixed=added;for(const from in map){if(from===map[from])continue;["lesson ","cours ","Stunde ","Cours "].forEach(w=>{fixed=deepReplace(fixed,w+from+".",w+"__"+map[from]+".");fixed=deepReplace(fixed,w+from+" ",w+"__"+map[from]+" ");});}
 fixed=deepReplace(fixed,"__","");
 return Object.assign({},U,{lessons:stubs.concat(fixed),a2map:map});};
