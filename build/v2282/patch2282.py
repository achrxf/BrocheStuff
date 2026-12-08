import sys
D="/home/claude/w/v2282/"
JS=open(D+"time.js").read()
R=[("tools:withLoc(pdfRowsOf(art),cfg)","tools:withLoc(pdfRowsTot(art),cfg)"),
   ("const X_=k=>cx[KI[k]],W_=k=>COLW[KI[k]];",
    'const X_=k=>cx[KI[k]],W_=k=>COLW[KI[k]];\n    // the total line: a rule, TOTAL, and the sums under their columns\n    if(t._total){line(X0,y+0.35,X1,y+0.35,C.ink,0.5);font("BarlowB",9.5);color(C.ink);txt(String(t.t||"TOTAL").toUpperCase(),X_("t")+1.8,base(9.5),{cs:0.2});\n      Object.keys(t).forEach(k=>{if(k==="t"||k[0]==="_"||KI[k]==null)return;const v=clean(t[k]);if(!v)return;let f=9.6;font("MonoB",f);while(f>6&&tw(v)>W_(k)-3){f-=0.3;font("MonoB",f)}txt(v,X_(k)+1.6,base(9.6))});return}'),
   ("const rows=withLoc(pdf?pdfRowsOf(art):xlRowsOf(art),cfg)","const rows=withLoc(pdf?pdfRowsTot(art):xlRowsOf(art),cfg)"),
   ("KEYS.forEach((k,ci)=>tcell(rr,ci,sCell(k,last,z),cell(tl,k)))});","KEYS.forEach((k,ci)=>tcell(rr,ci,sCell(k,last,z),tl._total?(k===\"t\"?String(tl.t).toUpperCase():(clean(tl[k])||\"\")):cell(tl,k)))});"),
   ("(times and tool life added up)","(times added up; the tool life is the tool's, not added)"),
   ("(temps et vie outil additionnés)","(temps additionnés ; la vie outil reste celle de l’outil)")]
for f in sys.argv[1:]:
  s=open(f).read();assert "2.28.2 · tool times" not in s
  for a,b in R:
    assert s.count(a)==1,(f,a[:50],s.count(a));s=s.replace(a,b)
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
