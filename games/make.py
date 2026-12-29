import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
import base64,sys,glob,os,subprocess
D=_DMCS+'games/'
os.makedirs(D+'out',exist_ok=True)
core=open(D+'core.js',encoding='utf-8').read()
for f in sorted(glob.glob(D+'g_*.js')):
    gid=os.path.basename(f)[2:-3]
    js='(function(){\n'+core+'\n'+open(f,encoding='utf-8').read()+'\n})();'
    open(D+'out/'+gid+'.js','w',encoding='utf-8').write(js)
    r=subprocess.run(['node','-e','new Function(require("fs").readFileSync(process.argv[1],"utf8"))',D+'out/'+gid+'.js'],capture_output=True,text=True)
    if r.returncode: print('SYNTAX',gid,r.stderr[:500]);continue
    b=base64.b64encode(js.encode('utf-8')).decode()
    blk='<!-- wp:html -->\n<div class=dmg-host data-game='+gid+'><script>(function(){var b=atob(`'+b+'`);var u=new Uint8Array(b.length);for(var i=0;i!==b.length;i++){u[i]=b.charCodeAt(i);}(new Function(new TextDecoder(`utf-8`).decode(u)))();})();</script></div>\n<!-- /wp:html -->'
    assert '"' not in blk and "'" not in blk
    open(D+'out/'+gid+'.html','w').write(blk)
    print(gid,len(blk))
