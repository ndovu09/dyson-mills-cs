import sys,json,re
d=json.load(open(sys.argv[1]))
COLS={"goal":"learning goal","kq":"key question","teach":"teaching input","ud":"differentiation","res":"resources"}
out={"overview":[],"lessons":[]}
for t in d["tables"]:
    hdr=None
    for r in t:
        low=[c.lower() for c in r]
        if any("learning goal" in c or "learning objective" in c for c in low):
            hdr={}
            for k,v in COLS.items():
                for i,c in enumerate(low):
                    if v in c: hdr[k]=i;break
            if "goal" not in hdr:
                for i,c in enumerate(low):
                    if "learning objective" in c: hdr["goal"]=i
            continue
        if hdr:
            if not r or not r[0].strip() and len(r)<3: continue
            row={"label":r[0]}
            for k,i in hdr.items(): row[k]=r[i] if i<len(r) else ""
            if any(row.get(k) for k in ("goal","teach")): out["lessons"].append(row)
        elif len(r)==2 and re.match(r"(week|lesson)\s*\d",r[0].strip().lower()):
            out["overview"].append(r)
json.dump(out,open(sys.argv[2],"w"),ensure_ascii=False,indent=1)
print(sys.argv[2].split("/")[-1],"lessons",len(out["lessons"]),"overview",len(out["overview"]))
