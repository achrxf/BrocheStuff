#!/usr/bin/env python3
"""Builds BrocheStuff into single files: dist/web.html, dist/demo.html, dist/neu.html.   python3 build.py 3.0.0"""
import sys,re,base64,pathlib,json
R=pathlib.Path(__file__).resolve().parent.parent;S=R/"src";V=sys.argv[1] if len(sys.argv)>1 else "3.0.0"
rd=lambda p:(S/p).read_text("utf8")
esc=lambda s:re.sub(r"</(script)",r"<\\/\1",s,flags=re.I)
icon=base64.b64encode((S/"assets/icon.png").read_bytes()).decode()
css=rd("ui/app.css").replace("@@INTER@@",base64.b64encode((S/"assets/inter-ui.woff2").read_bytes()).decode())
libs="\n".join(f"<script>{esc(rd('lib/'+n))}</script>" for n in ("jspdf.js","pdf.js","xlsx.js"))
APP=["engine/base.js","lib/fonts-original.js","lib/fonts-new.js","lib/xlsx-shell.js","engine/engine.js","engine/rules.js","engine/tpl.js","engine/toolread.js","engine/words.js","engine/storage.js","engine/save.js","engine/print-new.js","engine/xlsx-new.js","ui/core.js","ui/library.js","ui/grid.js","ui/editor.js","ui/inspector.js","ui/reader.js","ui/import.js","ui/tools.js","ui/magazine.js","ui/phases.js","ui/parts.js","ui/mount.js","ui/templates.js","ui/start.js","ui/settings.js","ui/boot.js"]
app="\n".join(rd(p) for p in APP).replace("@@VER@@",V)
def page(demo=None,neu=False):
    a=app
    if demo is not None:a=a.replace("/*DEMODATA*/null",esc(json.dumps(demo,ensure_ascii=False,separators=(",",":"))).replace("\u2028","").replace("\u2029",""),1)
    h=rd("page.html")
    if demo is not None:h=h.replace('/*DEMO*/""','"demo."')
    for k,v in (("ICON",icon),("CSS",css),("LIBS",libs),("WORKER",esc(rd("lib/pdfworker.js"))),("NEU",'<script src="/js/neutralino.js"></script>\n' if neu else ""),("APP",esc(a))):h=h.replace(f"@@{k}@@",v,1)
    return h
D=R/"build/dist";D.mkdir(exist_ok=True)
(D/"web.html").write_text(page(),"utf8");(D/"neu.html").write_text(page(neu=True),"utf8")
dj=R/"src/demo.json"
if dj.exists():(D/"demo.html").write_text(page(demo=json.loads(dj.read_text("utf8"))),"utf8")
for f in sorted(D.glob("*.html")):print(f.name,round(f.stat().st_size/1e6,2),"MB")
