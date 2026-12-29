/* Apply the French, German and Luxembourgish video titles and task link labels from yb/i18n_titles.json
   (taken from the live site, 29 Dec 2026) to any that are still English-only. */
const fs=require("fs"),path=require("path");
const ROOT=process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):path.resolve(__dirname,"../..")+"/";
const F=fs.existsSync(ROOT+"yb/i18n_titles.json")?ROOT+"yb/i18n_titles.json":"/home/claude/yb/i18n_titles.json";
const T=JSON.parse(fs.readFileSync(F,"utf8"));
const same=a=>Array.isArray(a)&&a.length===4&&a.every(x=>x===a[0]);
module.exports=function(page){
 (page.act||[]).forEach(a=>{if(a&&a.type==="video"){const en=typeof a.title==="string"?a.title:same(a.title)?a.title[0]:null;if(en!==null&&T.videos[en])a.title=[en].concat(T.videos[en]);}});
 (page.task||[]).forEach(x=>{if(x&&typeof x.link==="string"&&T.links[x.link])x.link=[x.link].concat(T.links[x.link]);});
 return page;};
