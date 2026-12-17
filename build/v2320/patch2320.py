import sys
D="/home/claude/w/v232/"
JS=open(D+"prep.js").read();CSS=open(D+"prep.css").read()
for f in sys.argv[1:]:
  s=open(f).read();assert "2.32.0 · the methods side" not in s
  a='h.act==="validate"&&h.ix===old)';assert s.count(a)==1
  s=s.replace(a,'h.act==="validate"&&h.ix===old&&h.snap)')
  i=s.find("<style>");j=s.find("</style>",i);s=s[:j]+CSS+s[j:]
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
