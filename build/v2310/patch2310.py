import sys
D="/home/claude/w/v231/"
JS=open(D+"reader.js").read();CSS=open(D+"reader.css").read()
for f in sys.argv[1:]:
  s=open(f).read();assert "2.31.0 · a program reader you control" not in s
  a='["t","asm","corrH","corrD",...IDK].forEach(k=>{if(clean(s[k]))n[k]=s[k]});'
  assert s.count(a)==1
  s=s.replace(a,'["t","asm","corrH","corrD","prog",...IDK].forEach(k=>{if(clean(s[k]))n[k]=s[k]});if(typeof s.seq==="number")n.seq=s.seq+0.01;if(s.prog)n.man=1;')
  i=s.find("<style>");j=s.find("</style>",i);s=s[:j]+CSS+s[j:]
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
