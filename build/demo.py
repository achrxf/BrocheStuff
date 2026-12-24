"""Demo data: 8 machines, about 40 sheets, their tools and assemblies. python3 tools_demo.py old.json"""
import json,sys,re,random
random.seed(3);d=json.load(open(sys.argv[1]));T0=d["builtAt"];DAY=86400000
M=["H1","H2","M1","M4","Z1","A1","K1","R1"]
ms=[m for m in d["machines"] if m["abbr"] in M];ids={m["id"]:m for m in ms}
for m in ms:
    for k in ("mag","life","maint"):m.pop(k,None)
    m["name"]=m["name"].replace(" · "," · ")
arts=[]
for m in ms:
    L=[a for a in d["articles"] if a["machineId"]==m["id"] and 6<=len(a["tools"])<=22]
    done=[a for a in L if a["status"]=="done"][:3];prog=[a for a in L if a["status"]!="done"][:2];arts+=done+prog
up=lambda s:s.upper() if isinstance(s,str) else s
for a in arts:
    for k in ("designation","material","reference"):
        if a["article"].get(k):a["article"][k]=up(a["article"][k])
    for x in a["tools"]:
        for k in list(x):
            if x[k]=="" or x[k] is None:x.pop(k)
        for k in ("type","holder","insert","code"):
            if x.get(k):x[k]=up(x[k])
    if a.get("layout")=="lexcel":a.pop("layout",None)
    a.pop("layoutXl",None);a["ts0"]=a["updatedAt"]
    for h in a["history"]:
        if h.get("snap"):
            for x in h["snap"]["tools"]:
                for k in list(x):
                    if x[k]=="" or x[k] is None:x.pop(k)
                for k in ("type","holder","insert","code"):
                    if x.get(k):x[k]=up(x[k])
            for k in ("designation","material","reference"):
                if h["snap"]["article"].get(k):h["snap"]["article"][k]=up(h["snap"]["article"][k])
arts.sort(key=lambda a:-a["ts0"])
for i,a in enumerate(arts):
    a.pop("ts0");a["updatedAt"]=T0-int((i**1.6)*5*3600000)-random.randint(2,50)*60000
# the sheet to play with: two programs, tools that come back, a few things left to do
C={c["code"]:c for c in d["catalog"]}
def tool(t,typ,dia,ra,ls,holder,code=None,**k):
    x=dict(t=t,type=typ,diameter=dia,ra=ra,ls=ls,holder=holder,corrH=str(int(t[1:])),corrD=str(int(t[1:])));
    if code:x["code"]=code
    x.update(k);return x
def cat(ty,dia):
    for c in d["catalog"]:
        if ty in c["type"].upper() and str(c["diameter"])==dia:return c
    raise SystemExit(ty+dia)
def fromcat(t,ty,dia,ls,holder,**k):
    c=cat(ty,dia);x=tool(t,c["type"].upper(),dia,c["ra"],ls,holder,c["code"],**k)
    for q in ("oal","z","insert"):
        if c.get(q):x[q]=c[q]
    return x
h1=next(m["id"] for m in ms if m["abbr"]=="H1")
P1,P2="4417-092-OP10","4417-092-OP20"
R=[fromcat("T01","SURFACER","80","55","HSK63-PTL22-50",op="SURFAÇAGE",prog=P1),fromcat("T05","2T","16","48","HSK63-SF16-90",op="ÉBAUCHE POCHE",prog=P1),fromcat("T08","2T","10","35","HSK63-SF10-90",op="FINITION CONTOUR",prog=P1),fromcat("T12","FORET","8.5","62","HSK63-ER32-100",op="PERÇAGE 4X Ø8.5",prog=P1),
   fromcat("T14","TARAUD","10","45","HSK63-ER32-100",op="TARAUDAGE M10",prog=P1) if any("TARAUD" in c["type"].upper() and str(c["diameter"])=="10" for c in d["catalog"]) else tool("T14","TARAUD","10","","45","HSK63-ER32-100",op="TARAUDAGE M10",prog=P1),
   fromcat("T05","2T","16","48","HSK63-SF16-90",op="REPRISE ÉPAULEMENT",prog=P2),fromcat("T08","2T","10","42","HSK63-SF10-90",op="FINITION GORGE",prog=P2),fromcat("T19","BOULE","6","30","HSK63-SF06-90",op="COPIAGE RAYON",prog=P2)]
R.append({"t":"T21","type":"FRAISE À CHANFREINER","diameter":"12","ra":"45°","corrH":"21","corrD":"21","op":"CHANFREINS","prog":P2})
for i,x in enumerate(R):x["seq"]=(1001+i) if x["prog"]==P1 else 2001+i
arts.insert(0,{"id":"demo4417","machineId":h1,"article":{"number":"4417-092","index":"B","designation":"SUPPORT DE VÉRIN","reference":"D4417-092-03","program":"O4417, O4418","phase":"10, 20","material":"AL 7075-T7351","preparedBy":"A. EL GHAFFOULI","date":"18/10/2026","notes":"Bridage sur montage M-118. Contrôler le Ø8.5 après T12."},"tools":R,"ops":True,"status":"progress","createdAt":T0-9*DAY,"updatedAt":T0-60000,
 "history":[{"ts":T0-60000,"who":"","act":"edit","f":["notes"],"t":["T08"]},{"ts":T0-2*DAY,"who":"","act":"newindex","ix":"B","from":"A","why":"T08 PLUS LONG POUR LA GORGE"},{"ts":T0-6*DAY,"who":"A. EL GHAFFOULI","act":"validate","ix":"A","snap":{"article":{"number":"4417-092","index":"A","designation":"SUPPORT DE VÉRIN","reference":"D4417-092-02","program":"O4417, O4418","phase":"10, 20","material":"AL 7075-T7351","preparedBy":"A. EL GHAFFOULI","approvedBy":"M. BERRADA","date":"10/10/2026"},"tools":[{**x,**({"ls":"35"} if x["t"]=="T08" else {})} for x in R[:8]],"machineId":h1,"design":"new"}},{"ts":T0-9*DAY,"who":"","act":"create"}]})
# an assembly for tools that come back on several sheets
F=["type","diameter","ra","insert","ls","oal","z","holder","code"];cnt={}
for a in arts:
    for x in a["tools"]:
        if x.get("holder") and x.get("code"):
            k=json.dumps([x.get(f,"") for f in F]);cnt.setdefault(k,[]).append((a,x))
asm=[]
for k,L in sorted(cnt.items(),key=lambda p:(-len(p[1]),p[0]))[:34]:
    n=len(asm)+1;code="AS%04d"%n;x=L[0][1];tn={}
    for a,y in L:
        if a["machineId"] in tn and tn[a["machineId"]]!=y["t"]:continue
        tn[a["machineId"]]=y["t"];y["asm"]=code
    asm.append({"id":"as%d"%n,"code":code,"tool":{f:x[f] for f in F if x.get(f)},"auto":0,"keep":1,"tnum":tn,"createdAt":T0-(60-n)*DAY,"updatedAt":T0-(60-n)*DAY})
used={x.get("code") for a in arts for x in a["tools"]};K=[c for c in d["catalog"] if c["code"] in used];rest=[c for c in d["catalog"] if c["code"] not in used];K+=random.sample(rest,max(0,250-len(K)))
for c in K:
    for k in ("history","stock","min","family"):c.pop(k,None)
    c["type"]=up(c["type"])
    for k in list(c):
        if c[k]=="":c.pop(k)
H=[h for h in d["holders"] if any(h["ref"] in (x.get("holder") or "") for a in arts for x in a["tools"])]
for h in H:
    for k in ("history","stock","min"):h.pop(k,None)
L=[l for l in d["layouts"] if l["id"]!="lexcel"]
json.dump({"builtAt":T0,"v3":1,"me":"A. EL GHAFFOULI","machines":ms,"articles":arts,"layouts":L,"catalog":K,"holders":H,"assemblies":asm,"asmSeeded":1,"logo":d["logo"]},open("src/demo.json","w"),ensure_ascii=False,separators=(",",":"))
print(len(ms),len(arts),len(K),len(H),len(asm))
