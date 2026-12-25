// Where a phase starts: written in the line between two tools, kept through every change, printed once
const path=require("path"),{chromium}=require("playwright");
(async()=>{let ok=0,ko=0;const t=(n,c,x)=>{c?ok++:(ko++,console.log("KO",n,x===undefined?"":JSON.stringify(x)))};
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}}),err=[];p.on("pageerror",e=>err.push(e.message));p.setDefaultTimeout(5000);
await p.goto("file://"+path.resolve(__dirname,"../build/dist/demo.html"));await p.waitForTimeout(900);const E=(f,a)=>p.evaluate(f,a),w=n=>p.waitForTimeout(n),K=k=>p.keyboard.press(k);
await E(()=>go("#a-demo4417"));await w(1500);const phs=()=>E(()=>cur.tools.map(x=>x.ph||"").join("|"));
const near=async i=>{const q=await E(i=>{const r=$(`.gt tr[data-i="${i}"]`).getBoundingClientRect();return[r.x+20,r.y-3]},i);await p.mouse.move(q[0],q[1]+20);await p.mouse.move(...q);await w(80)};
await near(5);t("the line offers a phase",await E(()=>$(".pha").classList.contains("on")));await p.click(".pha");t("next phase proposed",await p.inputValue(".phin")==="20");await K("Escape");t("Escape writes nothing",await phs()==="||||||||");
await near(5);await p.click(".pha");await p.click(".ahead");await w(100);t("leaving without typing writes nothing",await phs()==="||||||||",await phs());
await near(5);await p.click(".pha");await K("Enter");await w(200);t("written, and the first phase too",await phs()==="10|||||20|||",await phs());t("no row used",await E(()=>$$(".gt tbody tr").length===cur.tools.length));t("counts still there",await E(()=>$(".tbar .cnt").textContent.length>5));
await p.click('.phm[data-ph="5"]');await p.keyboard.type("30 RETOURNEMENT");await K("Enter");await w(200);t("free text",await E(()=>$('.phm[data-ph="5"]').textContent==="30 RETOURNEMENT"));t("sheet phase follows",await E(()=>cur.article.phase)==="10",await E(()=>cur.article.phase));await K("Control+z");await w(300);t("undo",(await phs())==="10|||||20|||",await phs());
// printing
const pr=()=>E(()=>pdfRowsOf(cur).map(x=>x.t+(x._ph?"<"+x._ph.map(q=>q.l+"+"+q.also.join(",")).join(";")+">":"")).join(" "));
t("printed once, reused tools named",await pr()==="T01<PHASE 10+> T05 T08 T12 T14 T19<PHASE 20+T05,T08> T21",await pr());
t("the sheet's own lines are untouched",await E(()=>{pdfRowsOf(cur);xlRowsOf(cur);return cur.tools.every(x=>!("_sg" in x)&&!("_ph" in x))}));
t("sorted inside each phase",await E(()=>{const a={...cur,pdfSort:"diaD"};const R=pdfRowsOf(a);return R[0]._ph[0].l==="PHASE 10"&&R.findIndex(x=>x._ph&&x._ph[0].l==="PHASE 20")===5}));
t("switched off in the template",await E(()=>{const T=tplOf(cur,"pdf");const a={...cur,_t:{pdf:{...T,opt:{...T.opt,ph:false}}}};return pdfRowsOf(a).every(x=>!x._ph)&&pdfRowsOf(a).length===7}));
t("a phase with nothing new is still shown",await E(()=>{const a={...cur,tools:[{t:"T1",type:"A",ph:"10"},{t:"T2",type:"B"},{t:"T1",type:"A",ph:"20"}]};const R=pdfRowsOf(a);return R.length===2&&R[1]._phE[0].l==="PHASE 20"&&R[1]._phE[0].also[0]==="T01"&&makePDFNew(sheetData(a)).output().length>1000}));
t("Excel band",await E(()=>{const m=sheetModelNew(cur);return m.rows.filter(r=>r.cells.some(c=>c.runs&&/^PHASE/.test(c.runs[0][0]))).length===2}));t("Original design prints",await E(()=>makePDF(sheetData({...cur,design:"original"})).output().length>1000&&sheetModel({...cur}).rows.length>10));
// every size, every length: nothing lost, nothing under the bottom frame
t("sizes",await E(()=>{const h=v=>{const T=tplOf(cur,"pdf");return makePDFNew(sheetData({...cur,_t:{pdf:{...T,opt:{...T.opt,txt:v}}}})).bsNew.F};return h("s")<h("n")&&h("n")<h("l")&&h("n")<=1}));
t("pages",await E(()=>{const s=db.articles.find(a=>a.tools.length>12).tools;for(let n=1;n<=45;n+=2){const a={...cur,tools:Array.from({length:n},(_,i)=>({...s[i%s.length],t:"T"+(i+1),ph:i%6?"":String(i/6*10+10)}))};const d=makePDFNew(sheetData(a));if(d.bsNew.rows.length!==n)return false}return true}));
// moving things
await E(()=>moveRows(5,5,9));t("the first line leaves, the phase stays",await phs()==="10|||||20|||",await phs());await K("Control+z");await w(300);
await E(()=>delRows({r0:5,r1:5}));t("deleted, the phase stays",await phs()==="10|||||20||",await phs());await K("Control+z");await w(300);
await E(()=>{addTool({at:5,up:1,noedit:1})});t("insert above stays in the phase",await phs()==="10|||||20||||",await phs());await K("Control+z");await w(300);
await E(()=>sortBy("t",-1));t("sorting keeps phases apart",await phs()==="10|||||20|||"&&await E(()=>normT(cur.tools[0].t)==="T14"&&normT(cur.tools[5].t)==="T21"),await phs());await K("Control+z");await w(300);
await E(()=>phProgs());t("one phase per program",await phs()==="10|||||20|||"&&await E(()=>cur.article.phase==="10, 20"),await phs());
await E(()=>{phSet(5,"")});t("removed",await phs()==="10||||||||"&&await E(()=>cur.article.phase==="10"));await K("Control+z");await w(300);
t("joining two sheets marks them",await E(()=>{const mk=(p,T)=>({id:"q"+p,machineId:cur.machineId,status:"progress",history:[],article:{number:"ZZ",phase:p},tools:T});const A=mk("10",[{t:"T1",type:"A",op:"X"}]),B=mk("20",[{t:"T2",type:"B",op:"Y"}]);const s=db.articles;db.articles=[A,B];const r=mergeGroup([A,B]);db.articles=s;return r.tools[0].ph==="10"&&r.tools[1].ph==="20"&&r.tools[1].op==="Y"&&r.article.phase==="10, 20"}));
await p.click(".gw td.k-t");const mt=await E(()=>{rowMenu({x:300,y:300},{r:2,c:0});const s=$(".menu").textContent;closeMenu();return s});t("in the menu",/Une phase commence ici/.test(mt));
t("no script error",!err.length,err);console.log(ko?`${ok} ok, ${ko} KO`:`phases: ${ok} ok`);await b.close();process.exit(ko?1:0)})();
