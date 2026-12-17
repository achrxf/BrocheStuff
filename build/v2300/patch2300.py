import sys
D="/home/claude/w/v230/"
JS=open(D+"prog.js").read();CSS=open(D+"prog.css").read()
for f in sys.argv[1:]:
  s=open(f).read();assert "2.30.0 · reading several CNC programs" not in s
  i=s.find("<style>");j=s.find("</style>",i);s=s[:j]+CSS+s[j:]
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
