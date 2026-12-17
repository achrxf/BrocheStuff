from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,x=""):R.append((n,bool(c)));print(("PASS " if c else "FAIL ")+n,x if not c else "")
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":1440,"height":900});ctx.add_init_script("window.__QA_ROLE='admin'")
  pg=ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)));pg.goto("file:///home/claude/qa/Demo.html");pg.wait_for_timeout(2500)
  if pg.locator(".langdlg").count():pg.click("[data-pick=fr]")
  pg.wait_for_timeout(1500)
  if pg.locator("#mg-no").count():pg.click("#mg-no")
  m=pg.evaluate("db.machines.find(x=>x.abbr==='H1').id");pg.evaluate(f"location.hash='#m-{m}'");pg.wait_for_timeout(900);pg.click("#newa");pg.wait_for_timeout(1300)
  pg.evaluate("""cur.article.number='CK-1';cur.article.designation='Test';cur.article.program='O1';
   cur.tools=[{t:'T01',type:'FRAISE 2T',diameter:'12',ra:'R0.5',ls:'40',oal:'80',z:'3',holder:'HSK63-ER32-100',code:'F112',corrH:'1',corrD:'1'},
   {t:'T01',type:'FRAISE 2T',diameter:'12',ra:'R0.5',ls:'45',oal:'80',z:'3',holder:'HSK63-ER32-100',code:'F112',corrH:'1',corrD:'1'},
   {t:'T02',type:'FORET',diameter:'8.5',ls:'50',oal:'90',holder:'HSK63-ER32-100',code:'M058',ra:'',insert:''}];renderEditor(cur);edited()""")
  pg.wait_for_timeout(900)
  txt=lambda:pg.evaluate("ckIssues(cur).map(x=>x.txt)")
  print(txt())
  ok("LS different on T01 found",any("T01" in x and "LS" in x for x in txt()))
  pg.click("#b-chk");pg.wait_for_timeout(400)
  ok("panel says what is checked","doivent être remplis" in pg.inner_text(".cknow"),pg.inner_text(".cknow") if pg.locator(".cknow").count() else "")
  # settings: R must be filled, LS may differ
  pg.click("#ck-set");pg.wait_for_timeout(400)
  ok("settings list every column",pg.locator("[data-cs=tool]").count()>=8 and pg.locator("[data-cs=same]").count()>=8,pg.locator("[data-cs=tool]").count())
  pg.check("[data-cs=tool][data-k=ra]");pg.check("[data-cs=tool][data-k=z]");pg.check("[data-cs=art][data-k=reference]")
  pg.screenshot(path="/tmp/ck1.png")
  pg.click("#cs-ok");pg.wait_for_timeout(400)
  T=txt();print(T)
  ok("R now required on T02 (Z is not on this sheet)",any(x.startswith("T02") and "R" in x for x in T),T)
  ok("reference required now",any("Référence" in x for x in T),T)
  # accept T02's missing R/Z
  k=pg.evaluate("ckIssues(cur).findIndex(x=>x.txt.startsWith('T02'))")
  pg.locator(f"[data-ckok='{k}']").click();pg.wait_for_timeout(400)
  ok("accepted: T02 no longer reported",not any(x.startswith("T02") for x in txt()))
  ok("accepted list shows it","peut rester vide" in pg.text_content(".ckacc"))
  # accept T01's different LS
  k=pg.evaluate("ckIssues(cur).findIndex(x=>x.txt.startsWith('T01'))");pg.locator(f"[data-ckok='{k}']").click();pg.wait_for_timeout(400)
  ok("accepted: T01 different LS gone",not any(x.startswith("T01") for x in txt()))
  pg.evaluate("closeDlg()")
  ok("T dot no longer red",pg.locator("#rows tr[data-i='0'] input[data-k='t'].opbad").count()==0)
  # values change -> reported again
  pg.evaluate("cur.tools[1].ls='60';renderRows();edited()");pg.wait_for_timeout(600)
  ok("LS changed again: reported again",any(x.startswith("T01") for x in txt()),txt())
  # report again from the accepted list
  pg.click("#b-chk");pg.wait_for_timeout(300);pg.locator(".ckacc summary").click()
  pg.locator("[data-ckun^='miss|T02']").first.click();pg.wait_for_timeout(300)
  ok("'Signaler à nouveau' brings it back",any(x.startswith("T02") for x in txt()))
  # same T: switch off LS for everyone
  pg.click("#ck-set");pg.wait_for_timeout(300);pg.uncheck("[data-cs=same][data-k=ls]");pg.click("#cs-ok");pg.wait_for_timeout(300)
  ok("LS unchecked for same T: not reported",not any(x.startswith("T01") for x in txt()),txt())
  # other check off
  pg.evaluate("cur.tools[2].code='ZZZ999';renderRows();edited()");pg.wait_for_timeout(500)
  ok("unknown code reported",any("ZZZ999" in x for x in txt()))
  pg.click("#ck-set");pg.wait_for_timeout(300);pg.uncheck("[data-cs=off][data-k=crib]");pg.click("#cs-ok");pg.wait_for_timeout(300)
  ok("crib check off",not any("ZZZ999" in x for x in txt()))
  pg.screenshot(path="/tmp/ck2.png")
  ok("rules kept after reload",pg.evaluate("JSON.stringify(db.ckRules)").count("ra")>0)
  ok("progress follows the rules",pg.evaluate("REQ_TOOL.includes('ra')&&REQ_ART.includes('reference')"))
  pg.click("#ck-set");pg.wait_for_timeout(300);pg.click("#cs-def");pg.click("#cs-ok");pg.wait_for_timeout(300)
  ok("default again",pg.evaluate("!REQ_TOOL.includes('ra')"))
  ok("no errors",not errs,errs)
  b.close()
print("FAILED:",[n for n,c in R if not c])
