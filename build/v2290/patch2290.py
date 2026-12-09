import sys
D="/home/claude/w/v229/"
JS=open(D+"phase.js").read();CSS=open(D+"phase.css").read()
R=[(':h.act==="phase"?t("hPhase",h.ph):t("hEdit");',':h.act==="phase"?(h.text||t("hPhase",h.ph)):h.act==="merge"?h.text:h.act==="merged"?(LANG==="fr"?"Fiche fusionnée : ":"Merged sheet: ")+(h.ix||""):t("hEdit");')]
for f in sys.argv[1:]:
  s=open(f).read();assert "2.29.0 · phases on the same machine" not in s
  for a,b in R:
    assert s.count(a)==1,(f,a);s=s.replace(a,b)
  i=s.find("<style>");j=s.find("</style>",i);s=s[:j]+CSS+s[j:]
  e="\n</script>\n</body></html>";k=s.rfind(e);assert k>0
  s=s[:k]+"\n"+JS+s[k:];open(f,"w").write(s);print("patched",f)
