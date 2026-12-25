// files: PDF and Excel in both designs read back, foreign Excel, programs, speed, overflow at every width
const {chromium}=require("playwright"),fs=require("fs"),{execSync}=require("child_process");let ok=0,ko=0;const T=(n,c,x)=>{c?ok++:(ko++,console.log("FAIL",n,x===undefined?"":JSON.stringify(x).slice(0,600)))};
const H=require("path").resolve(__dirname,"..");fs.mkdirSync("/tmp/bs-tests",{recursive:true});
(async()=>{const O="/tmp/s3/";fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O);const b=await chromium.launch(),c=await b.newContext({viewport:{width:1440,height:900},locale:"fr-FR",acceptDownloads:true}),p=await c.newPage(),errs=[];p.on("pageerror",e=>{errs.push(e.message);console.log("ERR",e.message,(e.stack||"").split("\n")[1])});p.on("console",m=>m.type()==="error"&&console.log("CON",m.text().slice(0,250)));const E=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms);
await p.goto("file://"+H+"/build/dist/demo.html");for(let i=0;i<200&&!await E(()=>window.BS_READY);i++)await w(50);
const dl=async(f,n)=>{const[d]=await Promise.all([p.waitForEvent("download"),E(f)]);await d.saveAs(O+n);return O+n};const drop=async(files)=>{await E(async F=>{takeFiles(F.map(([n,b])=>new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],n)),route.view==="mach"?route.id:null)},files.map(([n,f])=>[n,fs.readFileSync(f).toString("base64")]));await w(900)};
const NC=H+"/tests/nc/";if(!fs.existsSync(NC+"big.nc"))fs.writeFileSync(NC+"big.nc",require("zlib").gunzipSync(fs.readFileSync(NC+"big.nc.gz")));
await E(()=>{db.noMount=1});const key=()=>E(()=>cur.tools.filter(x=>realTools([x]).length).map(x=>["t","type","diameter","ra","insert","ls","holder","code","op"].map(k=>clean(x[k])).join("|")).join("\n"));
await E(()=>go("#a-demo4417"));await w(1200);const K=await key();
for(const ds of["new","original"]){await E(d=>{cur.design=d;changed({})},ds);const f=await dl(()=>expPDF(cur),ds+".pdf"),x=await dl(()=>expXLSX(cur),ds+".xlsx");
  const tx=execSync(`pdftotext -layout ${f} -`).toString();T(ds+" pdf text",["4417-092","SUPPORT DE VÉRIN","T21","HSK63-SF16-90","F048","AL 7075-T7351"].every(s=>tx.toUpperCase().includes(s)),tx.slice(0,500));
  const py=execSync(`python3 -c "
import openpyxl,sys
wb=openpyxl.load_workbook('${x}');s=wb.worksheets[0];print(len(wb.sheetnames),wb.worksheets[-1].sheet_state,s.page_setup.paperSize,s.page_setup.fitToWidth,len(s._images));print(' '.join(str(c.value) for r in s.iter_rows() for c in r if c.value))"`).toString();T(ds+" xlsx",/4417-092/.test(py)&&/HSK63-SF16-90/.test(py)&&/hidden/.test(py),py.slice(0,400));
  for(const[q,n]of[[f,"r.pdf"],[x,"r.xlsx"]]){await E(()=>go("#m-d1hu66g"));await w(400);const n0=await E(()=>db.articles.length);await drop([[n,q]]);if(await p.isVisible("#ask-ok"))await p.click("#ask-ok");await w(900);T(ds+" back from "+n,await E(()=>db.articles.length)===n0+1&&await key()===K,await key());await E(()=>{binSheet(cur)});await w(300);await E(()=>go("#a-demo4417"));await w(500)}}
T("designs differ",fs.statSync(O+"new.pdf").size!==fs.statSync(O+"original.pdf").size);
await dl(()=>expBook(cur),"book.xlsx");const bk=execSync(`python3 -c "
import openpyxl;wb=openpyxl.load_workbook('${O}book.xlsx');print(wb.sheetnames)"`).toString();T("index book",/Indice A/.test(bk)&&/Indice B/.test(bk),bk);
// printing: A4, no empty page, the table keeps its width once the sidebar has folded
await E(()=>{window.print=()=>{};window.__st=window.setTimeout;window.setTimeout=(f,t)=>t===1500?0:window.__st(f,t);return printSheet(cur)});await p.pdf({path:O+"print.pdf",preferCSSPageSize:true});{const q=execSync(`pdfinfo ${O}print.pdf`).toString();T("prints one A4 page",/Pages:\s+1\b/.test(q)&&/A4/.test(q),q)}await E(()=>{window.setTimeout=window.__st;$("#prn").remove()});
T("table fills its room",await E(()=>Math.abs($(".gt").offsetWidth-$(".gw").clientWidth)<14));
// a long sheet: every line on paper, both designs, no text out of the page
await E(()=>{const ts=[];for(let i=1;i<=70;i++)ts.push({t:"T"+String(i).padStart(2,"0"),type:i%7?"FORET":"FRAISE DE FORME SPÉCIALE LONGUE AVEC UN NOM INTERMINABLE POUR ESSAI",diameter:String(i),ls:"5"+i,holder:i%5?"HSK63-ER32-100":"HSK63-PORTE-OUTIL-TRES-LONG-REFERENCE-SPECIALE-1234567890",code:"M"+(100+i)});newSheet("d1hu66g",{number:"NUMÉRO-TRÈS-TRÈS-LONG-123456789-ABC",designation:"UNE DÉSIGNATION QUI N’EN FINIT PAS DU TOUT, AVEC DES MOTS ET ENCORE DES MOTS POUR VOIR",notes:"LIGNE 1\nLIGNE 2 "+"BLA ".repeat(80)},ts)});await w(1800);
for(const ds of["new","original"]){await E(d=>{cur.design=d;changed({})},ds);const f=await dl(()=>expPDF(cur),"long-"+ds+".pdf"),tx=execSync(`pdftotext -layout ${f} -`).toString();const miss=[];for(let i=1;i<=70;i++)if(!new RegExp("M"+(100+i)).test(tx))miss.push(i);T("long "+ds,!miss.length,miss);const n=execSync(`pdfinfo ${f}|grep Pages`).toString();console.log(ds,n.trim());
  const bx=execSync(`python3 -c "
import subprocess,re
o=subprocess.run(['pdftotext','-bbox','${f}','-'],capture_output=True,text=True).stdout
W=595.3;print([m for m in re.findall(r'xMin=.(.*?). yMin=.(.*?). xMax=.(.*?). yMax=.(.*?).>(.*?)<',o) if float(m[0])<5 or float(m[2])>W-5 or float(m[3])>842][:5])"`).toString().trim();T("inside page "+ds,ds==="original"||bx==="[]",bx)}
await dl(()=>expXLSX(cur),"long.xlsx");await E(()=>{delete cur.design});
// Excel from somewhere else, titles on line 3, other names
execSync(`python3 -c "
import openpyxl
wb=openpyxl.Workbook();s=wb.active;s.append(['Liste outils atelier']);s.append([]);s.append(['N° outil','Désignation outil','Diamètre','Rayon','Sortie','Attachement','Réf'])
for r in [['T1','Fraise 2T','16','0,5','48','HSK63-SF16-90','F048'],['2','Foret','8,5','','60','HSK63-ER32-100',''],['','','','','','','']]:s.append(r)
wb.save('${O}ext.xlsx')"`);await E(()=>go("#m-d1hu66g"));await w(400);await drop([["ext.xlsx",O+"ext.xlsx"]]);T("mapping window",await p.isVisible("#mp"));await p.screenshot({path:O+"map.png"});await p.click("#mp-ok");await w(1200);T("foreign excel",await E(()=>cur&&cur.tools.length===2&&cur.tools[0].t==="T01"&&cur.tools[0].type==="FRAISE 2T"&&cur.tools[0].ls==="48"&&cur.tools[1].diameter==="8.5"&&cur.tools[0].code==="F048"),await E(()=>cur&&cur.tools));
// every sample program becomes a sheet
const EX={"bride.nc":5,"latin.nc":1,"mc.nc":1,"op10.nc":4,"op20.nc":3,"op30.nc":1,"tnc.h":1};for(const[n,min]of Object.entries(EX)){await E(()=>go("#m-d1hu66g"));await w(300);await drop([[n,NC+n]]);T("reader "+n,await p.isVisible(".rdt"));if(!await p.isVisible(".rdt"))continue;const r=await E(()=>RD.P[0].r.seqTools.map(x=>x.t+" "+(x.type||"?")+" Ø"+(x.diameter||"")+" · "+(x.op||"")));T(n+" tools",r.length>=min,r);console.log(n,r.join(" / ").slice(0,220));await p.click("#rd-go");await w(700);T(n+" sheet",await E(k=>cur&&cur.tools.length===k,r.length))}
{const t0=Date.now();await E(()=>go("#m-d1hu66g"));await drop([["big.nc",NC+"big.nc"]]);await p.waitForSelector(".rdt tr[data-r]",{timeout:15000});const ms=Date.now()-t0;console.log("big program",ms,"ms");T("big program quick",ms<6000);await p.click("#rd-go");await w(900)}
// one line per tool when asked, and the choice is remembered
await E(()=>go("#m-d1hu66g"));await w(300);await drop([["bride.nc",NC+"bride.nc"]]);await p.click("#rd-o");await p.click("#rd-go");await w(800);T("each tool once",await E(()=>cur.tools.map(x=>x.t).join())==="T01,T05,T12"&&await E(()=>!G.cols.includes("op")),await E(()=>cur.tools));await E(()=>go("#m-d1hu66g"));await w(300);await drop([["bride.nc",NC+"bride.nc"]]);T("choice kept",!await p.isChecked("#rd-o"));await p.click("#rd-o");await p.click("#rd-go");await w(800);T("operations shown",await E(()=>cur.tools.length===5&&G.cols.includes("op")));
// rule for all, kept for the machine
await E(()=>go("#m-d1hu66g"));await w(300);await drop([["mc.nc",NC+"mc.nc"]]);await p.selectOption("#rr-o","none");await w(200);T("rule none",await E(()=>RD.P[0].r.seqTools.every(x=>!x.op)));await p.keyboard.press("Escape");await p.click("#rd-f [data-x]");await w(300);T("rule saved",await E(()=>db.ncRules.d1hu66g.op==="none"));
// same program again updates its own lines
await E(()=>{delete db.ncRules;go("#m-d1hu66g")});await w(300);await drop([["op20.nc",NC+"op20.nc"]]);await p.click("#rd-go");await w(700);await E(()=>setCells([[0,"holder","HSK63-X"]],"x"));await drop([["op20.nc",NC+"op20.nc"]]);await p.click("#rd-go");await w(700);T("read again",await E(()=>cur.tools.length===3&&cur.tools[0].holder==="HSK63-X"),await E(()=>cur.tools));await p.keyboard.press("Control+z");
// a selected program receives the new tool at its end
T("program first",await E(()=>{cur.tools.push({t:"T50",type:"X",diameter:"1",prog:"ZZ",seq:5001});gridDraw();G.prog=rpProgsOf(cur)[0];const n=cur.tools.filter(x=>x.prog===G.prog).length;addTool({noedit:1});return cur.tools[n].prog===G.prog&&cur.tools[n+1].prog==="ZZ"}));
// nothing sticks out sideways, at any width, in both languages
for(const lg of["fr","en"])for(const W of[1920,1440,1280,1024,820,390]){await p.setViewportSize({width:W,height:860});await E(l=>{LANG=l;sideHidden.open=false},lg);for(const h of["#","#done","#tools","#asm","#a-demo4417"]){await E(h=>{G.prog=null;go(h)},h);await w(h.length>5?450:250);const o=await E(()=>{const B=[];if(document.documentElement.scrollWidth>innerWidth+1)B.push("page");["main .page","main .eds",".bar",".ptop",".snav"].forEach(s=>{const e=$(s);if(e&&e.scrollWidth>e.clientWidth+1&&!(innerWidth<800&&s===".snav"))B.push(s+" "+e.scrollWidth+">"+e.clientWidth)});return B});T(`fits ${lg} ${W} ${h}`,!o.length,o)}if(lg==="fr")await p.screenshot({path:`${O}w${W}.png`})}
await p.setViewportSize({width:1440,height:900});{const g=await E(()=>{LANG="fr";render();const e=$(".gw");return[e.scrollWidth,e.clientWidth]});T("table fits at 1440",g[0]<=g[1]+1,g)}
T("no errors",!errs.length,errs);console.log(ok,"ok",ko,"failed");await b.close()})().catch(e=>{console.log("CRASH",e.message.slice(0,600));process.exit(1)});
