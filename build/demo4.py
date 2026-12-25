"""Demo data for version 4: the articles list, and assemblies that belong to their machine. python3 demo4.py ../src/demo.json"""
import json,sys
p=sys.argv[1];d=json.load(open(p));T=d["builtAt"];P={}
for a in d["articles"]:
    r=a["article"];n=r.get("number")
    if n and n not in P:P[n]={k:r[k] for k in("number","designation","reference","material") if r.get(k)}|{"createdAt":T,"updatedAt":T}
for n,ds,m in(("5120-044","CHAPE DE RENVOI","TA6V"),("5120-045","AXE DE CHAPE","15-5PH"),("6602-310","FERRURE D'ANGLE","AL 7050-T7451"),("6602-311","ÉQUERRE DE FIXATION","AL 7050-T7451"),("7031-008","PLATINE CAPTEUR","AL 2024-T351")):P[n]={"number":n,"designation":ds,"reference":"D"+n,"material":m,"createdAt":T,"updatedAt":T}
d["parts"]=sorted(P.values(),key=lambda x:x["number"])
use={}
for a in d["articles"]:
    for x in a["tools"]:
        if x.get("asm"):use.setdefault(x["asm"],set()).add(a["machineId"])
for s in d["assemblies"]:
    ms=use.get(s["code"],set())|set(s.get("tnum",{}))
    if len(ms)==1:s["mid"]=ms.pop()
json.dump(d,open(p,"w"),ensure_ascii=False,separators=(",",":"));print(len(d["parts"]),sum("mid" in s for s in d["assemblies"]))
