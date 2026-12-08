import sys
D="/home/claude/w/v2283/"
JS=open(D+"ptime.js").read();CSS=open(D+"ptime.css").read()
R=[("const pdfRowsTot=art=>{const L=pdfRowsOf(art),T=L.length?tmTotal(L,cfgOf(art)):null;return T?[...L,T]:L};","const pdfRowsTot=art=>pdfRowsOf(art);   // 2.28.3: no total line on the PDF"),("return h?`${p(h)}:${p(m)}:${p(x)}`:`${p(m)}:${p(x)}`}","return `${p(h)}:${p(m)}:${p(x)}`}")]
for f in sys.argv[1:]:
  s=open(f).read();assert "2.28.3 · one time format" not in s
  for a,b in R:
    assert s.count(a)==1,(f,a);s=s.replace(a,b)
  i=s.find("<style>");j=s.find("</style>",i);s=s[:j]+CSS+s[j:]
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
