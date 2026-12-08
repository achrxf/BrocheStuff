import sys
D="/home/claude/w/v2284/"
JS=open(D+"pprint.js").read();CSS=open(D+"pprint.css").read()
R=[('const sheetData=','let sheetData='),('[L.mat,"material","Plex5",37.1],["Phase","phase","Mono5",18]]','[L.mat,"material","Plex5",37.1],["Phase","phase","Mono5",18],[LANG==="fr"?"Temps phase":"Phase time","ptime","Mono5",24],[LANG==="fr"?"Temps total":"Total time","ttime","Mono5",24]]'),
   ('[L.mat,"material",37.1],["Phase","phase",18]]','[L.mat,"material",37.1],["Phase","phase",18],[LANG==="fr"?"Temps phase":"Phase time","ptime",24],[LANG==="fr"?"Temps total":"Total time","ttime",24]]'),
   ('v=clean(c[1]==="machine"?sheetData(art).article.machine:a[k]);','v=clean(c[1]==="machine"||c[1]==="ptime"||c[1]==="ttime"?sheetData(art).article[c[1]]:a[k]);')]
for f in sys.argv[1:]:
  s=open(f).read();assert "2.28.4 · phase time and article time can be printed" not in s
  for a,b in R:
    assert s.count(a)==1,(f,a[:40],s.count(a));s=s.replace(a,b)
  i=s.find("<style>");j=s.find("</style>",i);s=s[:j]+CSS+s[j:]
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
