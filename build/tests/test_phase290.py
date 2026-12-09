from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,x=""):R.append((n,bool(c)));print(("PASS " if c else "FAIL ")+n,x if not c else "")
SETUP="""(()=>{const m=db.machines.find(x=>x.abbr==='H1').id,m2=db.machines.find(x=>x.abbr!=='H1'&&x.id!=='nomachine').id;
  const mk=(ph,tools,st,mid)=>{const a={id:uid(),machineId:mid||m,layout:defaultLayoutId(),article:{number:'PH-500',index:'A',phase:ph,designation:'Bride',date:today()},tools,status:st||'progress',createdAt:Date.now(),updatedAt:Date.now(),history:[]};db.articles.push(a);return a.id};
  const T=(t,type,d,ls,h,c)=>({t,type,diameter:d,ls,holder:h,code:c});
  window.__ids=[mk('10',[T('T01','FRAISE 2T','12','40','FRETTE','F12'),T('T05','FORET','8.5','50','MANDRIN','D85')]),
    mk('20',[T('T01','FRAISE 2T','12','40','FRETTE','F12'),T('T07','TARAUD','M10','45','TARAUDAGE','TM10')]),
    mk('30',[T('T03','FRAISE A SURFACER','50','35','PORTE FRAISE','S50')],'progress',m2)];
  delete db.ph290;saveDB();return 1})()"""
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(viewport={"width":1600,"height":950});ctx.add_init_script("window.__QA_ROLE='admin'")
  pg=ctx.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)));pg.goto("file:///home/claude/qa/Demo.html");pg.wait_for_timeout(2500)
  if pg.locator(".langdlg").count():pg.click("[data-pick=fr]")
  pg.wait_for_timeout(1800)
  if pg.locator("#mg-no").count():pg.click("#mg-no");pg.wait_for_timeout(400)   # the demo's own groups first time
  pg.evaluate(SETUP);pg.wait_for_timeout(1500);pg.evaluate("(()=>{try{saveNow()}catch(e){}return 1})()");pg.wait_for_timeout(500);pg.reload();pg.wait_for_timeout(3500)
  ok("after the update: merge window opens",pg.locator("#mg-go").count()==1)
  txt=pg.locator("#ov .dlg").inner_text();ok("lists PH-500 on H1 with Ph. 10 + Ph. 20 (not Ph. 30 on another machine)","PH-500" in txt and "Ph. 10 + Ph. 20" in txt and "30" not in txt.split("PH-500")[1].split("\n")[0],txt[:400])
  pg.screenshot(path="/tmp/ph-dlg.png")
  # only PH-500
  pg.evaluate("[...document.querySelectorAll('[data-mg]')].forEach(i=>{const l=i.closest('label');i.checked=l.textContent.includes('PH-500')});1")
  pg.click("#mg-go");pg.wait_for_timeout(800)
  L=pg.evaluate("db.articles.filter(a=>a.article.number==='PH-500').map(a=>[M(a.machineId).abbr,a.article.phase,realTools(a.tools).map(x=>x.t+'|'+(x.op||''))])");print(L)
  ok("one sheet on H1 with phases 10, 20; Ph.30 sheet on the other machine untouched",len(L)==2 and any(x[0]=="H1" and x[1]=="10, 20" for x in L),L)
  h1=[x for x in L if x[0]=="H1"][0]
  ok("all operations kept, tagged with their phase",h1[2]==["T01|Ph.10","T05|Ph.10","T01|Ph.20","T07|Ph.20"],h1[2])
  aid=pg.evaluate("db.articles.find(a=>a.article.number==='PH-500'&&M(a.machineId).abbr==='H1').id")
  ok("PDF: T01 only once",pg.evaluate(f"sheetData(A('{aid}')).tools.map(x=>x.t)")==["T01","T05","T07"],pg.evaluate(f"sheetData(A('{aid}')).tools.map(x=>x.t)"))
  ok("Excel: every operation",len([x for x in pg.evaluate(f"xlRowsOf(A('{aid}'))") if not x.get("_total")])==4)
  ok("history says merged",any("fusionn" in (h.get("text") or "").lower() for h in pg.evaluate(f"A('{aid}').history")))
  pg.click("#toast .tact");pg.wait_for_timeout(500);ok("undo puts the two sheets back",pg.evaluate("db.articles.filter(a=>a.article.number==='PH-500').length")==3)
  # banner on the sheet
  pg.evaluate("location.hash='#a-'+db.articles.find(a=>a.article.number==='PH-500'&&a.article.phase==='10').id");pg.wait_for_timeout(1500)
  ok("sheet shows the merge line",pg.locator("#mgbar").count()==1,pg.locator("#mgbar").inner_text() if pg.locator("#mgbar").count() else "")
  pg.screenshot(path="/tmp/ph-bar.png",clip={"x":0,"y":90,"width":1020,"height":400})
  pg.click("#mg-one");pg.wait_for_timeout(400);pg.click("#mg-go");pg.wait_for_timeout(900)
  ok("merged from the sheet",pg.evaluate("db.articles.filter(a=>a.article.number==='PH-500').length")==2)
  # new phase on the same machine joins the sheet
  aid=pg.evaluate("db.articles.find(a=>a.article.number==='PH-500'&&M(a.machineId).abbr==='H1').id")
  pg.evaluate(f"location.hash='#a-{aid}'");pg.wait_for_timeout(1200)
  pg.evaluate(f"phaseDialog(A('{aid}'))");pg.wait_for_timeout(400)
  ok("suggests phase 40",pg.input_value("#ph-n")=="40")
  ok("same machine: says it joins this sheet","déjà une fiche" in pg.inner_text("#ph-same"))
  pg.screenshot(path="/tmp/ph-new.png")
  pg.click("#d-ok");pg.wait_for_timeout(800)
  ok("phase 40 added to the same sheet",pg.evaluate(f"A('{aid}').article.phase")=="10, 20, 40" and pg.evaluate("db.articles.filter(a=>a.article.number==='PH-500').length")==2)
  pg.evaluate(f"phaseDialog(A('{aid}'))");pg.wait_for_timeout(400);ok("next suggestion 50",pg.input_value("#ph-n")=="50")
  pg.check("#ph-sep");pg.click("#d-ok");pg.wait_for_timeout(800)
  ok("'separate sheet' makes its own sheet",pg.evaluate("db.articles.filter(a=>a.article.number==='PH-500').length")==3)
  ok("no errors",not errs,errs)
  b.close()
print("FAILED:",[n for n,c in R if not c])
