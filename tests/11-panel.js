// What the tester panel asked for: phases from 20, threads, inches typed by hand, reopening, the magazine checks, hidden assembly numbers, print
const path=require("path"),fs=require("fs"),{chromium}=require("playwright");
(async()=>{let ok=0,ko=0;const t=(n,c,x)=>{c?ok++:(ko++,console.log("KO",n,x===undefined?"":JSON.stringify(x)))};
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900},locale:"fr-FR",acceptDownloads:true}),err=[];p.on("pageerror",e=>err.push(e.message+(e.stack||"").split("\n")[1]));p.setDefaultTimeout(5000);
await p.goto("file://"+path.resolve(__dirname,"../build/dist/demo.html"));await p.waitForTimeout(900);const E=(f,a)=>p.evaluate(f,a),w=n=>p.waitForTimeout(n),K=k=>p.keyboard.press(k),toast=()=>E(()=>$("#toast").textContent);
const mk=(tools,art,mi)=>E(([T,r,i])=>{const m=db.machines[i||0],a=freshArt(m.id,{number:"P-"+uid(),index:"A",...r},T);db.articles.push(a);saveDB();go("#a-"+a.id);return a.id},[tools,art||{},mi]).then(async id=>{await w(500);return id});
// --- phases
await mk([{t:"T01",type:"FRAISE 2T",diameter:"10"},{t:"T02",type:"FORET",diameter:"5"},{t:"T03",type:"FORET",diameter:"6"}]);
t("first phase is 20",await E(()=>phNew())==="20");await E(()=>phAdd("20"));t("one phase is the whole sheet",await E(()=>cur.tools[0].ph==="20"&&pdfRowsOf(cur)[0]._ph[0].l==="PHASE 20 · "+mShort(M(cur.machineId))));t("then 30",await E(()=>phNew())==="30");
await E(()=>{phAdd("30");phPlace("30",2)});t("20 above, 30 below",await E(()=>cur.tools.map(x=>x.ph||"").join("|")+cur.article.phase)==="20||3020, 30");
await mk([{t:"T01",type:"FRAISE 2T"},{t:"T02",type:"FORET"}],{phase:"20"});t("said once, shown on the first line",await E(()=>$(".phm").textContent.startsWith("PHASE 20")&&!cur.tools[0].ph&&phFree(cur).length===0));await E(()=>phAdd("15"));t("15 can come later",await E(()=>cur.article.phase==="15, 20"&&cur.tools[0].ph==="20"&&phFree(cur).join()==="15"));
t("a free name is one phase",await E(()=>phList({article:{phase:"20 Phases"}}).length===1&&phList({article:{phase:"20 30"}}).length===2&&phList({article:{phase:"OP10/OP20"}}).length===2));t("a signed sheet prints as before",await E(()=>{const a={...cur,status:"done",fz:{},tools:[{t:"T1",type:"A",ph:"20"}]};return pdfRowsOf(a)[0]._ph[0].l==="PHASE 20"&&pdfRowsOf({...a,fz:{pm:1}})[0]._ph[0].l!=="PHASE 20"}));
await mk([{t:"T01",type:"FORET",prog:"AA"},{t:"T02",type:"FORET",prog:"BB"}]);await E(()=>phByProg(cur));t("programs start at 20",await E(()=>cur.article.phase)==="20, 30",await E(()=>cur.article.phase));
await mk([{t:"T01",type:"FRAISE",prog:"P1"},{t:"T02",type:"FORET",prog:"P2"}],{phase:"20, 30"});await E(()=>phMark(cur));t("marked by program",await E(()=>cur.tools.map(x=>x.ph).join())==="20,30",await E(()=>cur.tools.map(x=>x.ph)));
await mk([{t:"T01",type:"FRAISE"},{t:"T02",type:"FORET"}],{phase:"20, 30"});await E(()=>phMark(cur));t("nothing to mark by: both wait",await E(()=>!cur.tools[0].ph&&phFree(cur).join())==="20,30",await E(()=>cur.tools));
// a new phase from the button
const id0=await mk([{t:"T01",type:"FRAISE",diameter:"10"}],{phase:"20",index:"C",designation:"BRIDE",preparedBy:"A"});await E(()=>newPhase(cur));await w(400);t("30 proposed",await E(()=>[...document.querySelectorAll(".sheetwin input")].some(i=>i.value==="30")),await E(()=>[...document.querySelectorAll(".sheetwin input")].map(i=>i.value)));await K("Escape");await w(300);
// --- the same part on two machines
await E(()=>{const a=cur,b=freshArt(db.machines[1].id,{number:a.article.number,index:"C",designation:"BRIDE",phase:"30"},[]);db.articles.push(b);window.__b=b.id});
await p.fill('[data-af="designation"]',"BRIDE 2");await K("Tab");await w(400);t("said once for both",await E(()=>A(__b).article.designation)==="BRIDE 2",await toast());await p.click("#toast button");await w(200);t("or only here",await E(()=>A(__b).article.designation+"|"+cur.article.designation)==="BRIDE|BRIDE 2");
// --- reading
const R=await E(()=>Object.fromEntries(["FRAISE À SURFACER D63 Z5 F1234","FRAISE 2T D10 4 FL","TARAUD M10X1.5","1/4-20 UNC TAP",".3125 END MILL 4 FL","FRAISE À ÉPAULER D50 R0.8 Z4"].map(q=>[q,ncDescFields(q)])));
t("face mill and its code",R["FRAISE À SURFACER D63 Z5 F1234"].type==="FRAISE À SURFACER"&&R["FRAISE À SURFACER D63 Z5 F1234"].code==="F1234",R);t("flutes out of the type",R["FRAISE 2T D10 4 FL"].type==="FRAISE 2T"&&R["FRAISE 2T D10 4 FL"].z==="4",R);t("metric thread kept",R["TARAUD M10X1.5"].type==="TARAUD M10X1.5"&&R["TARAUD M10X1.5"].diameter==="10",R);t("inch thread kept",R["1/4-20 UNC TAP"].type==="TARAUD 1/4-20 UNC"&&R["1/4-20 UNC TAP"].diameter==='1/4"',R);t(".3125 not rounded",R[".3125 END MILL 4 FL"].diameter==="0.3125",R);t("shoulder mill",R["FRAISE À ÉPAULER D50 R0.8 Z4"].type==="FRAISE À ÉPAULER",R);
t("R0.125 inch",await E(()=>mmTxt("ra",'R0.125"')).then(x=>/3\.18/.test(x)),await E(()=>mmTxt("ra",'R0.125"')));
t("tool list reads face mills",await E(()=>toolRead({ref:"FRAISE A SURFACER D63 Z5",code:"F999"}).c.type).then(x=>/SURFACER/.test(x)),await E(()=>toolRead({ref:"FRAISE A SURFACER D63 Z5",code:"F999"}).c));
// --- typed fractions
await mk([{t:"T01",type:"FRAISE 2T"},{t:"T02",type:"FORET ÉTAGÉ"}]);const set=(i,k,v)=>E(([i,k,v])=>{setCells([[i,k,v]],"x")},[i,k,v]);const typed=async(i,k,v)=>{await E(([i,k])=>{const c=G.cols.indexOf(k);tdAt(i,c).scrollIntoView({block:"center"})},[i,k]);const h=await E(([i,k])=>{const r=tdAt(i,G.cols.indexOf(k)).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},[i,k]);await p.mouse.dblclick(...h);await w(150);await K("Control+a");await p.keyboard.type(v);await K("Enter");await w(400)};
await typed(0,"diameter","1/2");t("1/2 is inches",await E(()=>cur.tools[0].diameter)==='1/2"',await E(()=>cur.tools[0]));t("says so",/12[.,]7/.test(await E(()=>document.body.innerText)));
await typed(1,"diameter","3/8");t("a stepped drill is left",await E(()=>cur.tools[1].diameter)==="3/8",await E(()=>cur.tools[1]));
await typed(0,"ls","2");t("inches offered for LS",await E(()=>/en pouces/.test(document.body.innerText)));await E(()=>{cur.tools[0].ls=""});
// --- reopening
await mk([{t:"T01",type:"FRAISE 2T",diameter:"10",ls:"30",holder:"X",code:"F1"}],{designation:"D",reference:"R",program:"1",material:"M",approvedBy:"CHEF",preparedBy:"MOI"});
await E(()=>{const a=cur;a.fz=fzOf(a);a.status="done";a.validated={ts:Date.now(),who:"CHEF"};addHist(a,"validate",{ix:"A",who:"CHEF",snap:snapOf(a)});saveDB();render()});await w(400);
await E(()=>reopen(cur));await w(300);await p.fill("#ro-w","LS corrigé");await p.click("#ask-ok");await w(400);t("approval cleared",await E(()=>!cur.article.approvedBy&&cur.status==="progress"),await E(()=>cur.article));t("reason kept",await E(()=>JSON.stringify(cur.hist||cur.history||[]).includes("LS corrigé")));
t("the reopened version stays in the history",await E(()=>{const q=document.querySelector("[data-v=hist]");return(cur.hist||cur.history||[]).some(h=>h.act==="validate"&&h.snap)}));
// --- assembly numbers hidden
t("no AS on screen",await E(()=>!G.cols.includes("asm")));await E(()=>{db.asmNo=1;refreshCols(cur);gridDraw()});t("shown when wanted",await E(()=>G.cols.includes("asm")));await E(()=>{delete db.asmNo;refreshCols(cur);gridDraw()});
// --- a place already taken
const mid=await E(()=>db.machines.find(m=>magOf(m.id).in.length).id);await E(mid=>{const a=magOf(mid).in[0],T=asmTn(a)[mid],s=freshArt(mid,{number:"MAG-1"},[{t:T,type:"FORET",diameter:"3.3",code:"ZZ1"}]);db.articles.push(s);saveDB();go("#a-"+s.id)},mid);await w(600);
t("the magazine is checked",await E(()=>ckIssues(cur).some(x=>/pris dans le magasin/.test(x.txt))),await E(()=>ckIssues(cur).map(x=>x.txt)));
await p.evaluate(m=>go("#g-"+m),mid);await w(500);t("no stray dots",await E(()=>[...document.querySelectorAll(".mgl td:last-child")].every(x=>getComputedStyle(x).textOverflow==="clip")));t("no AS in the magazine",await E(()=>!/AS0\d\d\d/.test($(".page").innerText)));
await p.fill(".ptop input","16");await w(300);t("search counts",await E(()=>$$(".mgl tbody tr").length)>0);
t("wrong taper seen",await E(m=>{const c=normCone(M(m).cone);return !!c&&coneOff(c==="BT40"?"HSK63-SF16-90":"BT40-SF16-90",m)!==""&&coneOff(c+"-SF16-90",m)===""},mid));
await E(m=>{M(m).places=10;const a=magOf(m).out[0]||magOf(m).in[0];window.__T=asmTn(a)[m]||"";magPut(a,m,"T45")},mid);await w(300);t("no place 45 of 10",/10 places/.test(await toast()),await toast());await E(m=>{delete M(m).places},mid);
// --- templates and print
t("phase printed",await E(()=>tplAll("pdf").some(x=>x.opt.info.includes("phase"))));
t("old default moves once",await E(()=>{const T={id:"q1",kind:"pdf",name:"Q",opt:{info:["reference","program","machine","material"]}},U={id:"q2",kind:"pdf",name:"Q2",opt:{info:["reference"]}};const s=[db.tpls,db.phInfo];db.tpls=[T,U];delete db.phInfo;phInfoOnce();const r=db.tpls.map(x=>x.opt.info.length).join();db.tpls[0].opt.info=db.tpls[0].opt.info.filter(k=>k!=="phase");phInfoOnce();const r2=db.tpls[0].opt.info.length;[db.tpls,db.phInfo]=s;return r==="5,1"&&r2===4}));
const N=async n=>{await mk(Array.from({length:n},(_,i)=>({t:"T"+String(i+1).padStart(2,"0"),type:"FRAISE 2T",diameter:"10",ls:"30",holder:"HSK63-SF10-90",code:"F"+(100+i)})),{phase:"20"},1);return E(async()=>{const d=sheetPDF(cur);return[d.getNumberOfPages(),d.bsNew?1:0]}).catch(e=>e.message)};
const n8=await N(8),n24=await N(24);t("24 tools on one page",n24[0]===1,n24);t("8 on one page",n8[0]===1,n8);
t("file name says the language",await E(()=>{const T=tplOf(cur,"pdf"),o=T.opt;T.opt={...normOpt(o),lang:"en"};const n=fileName(cur,"pdf");T.opt=o;return/_EN\.pdf$/.test(n)&&!/_EN/.test(fileName(cur,"pdf"))}));
// --- the phase switches of a template
await mk([{t:"T01",type:"FRAISE 2T",ph:"20"},{t:"T02",type:"FORET",ph:"30"}],{phase:"20, 30"},1);
for(const k of["pdf","xl"]){await E(k=>tplWin(tplOf(cur,k)),k);await w(500);await p.click('[data-seg=tp] [data-v=head]');await w(200);t(k+": three switches together",await E(()=>["pi-phase","po-ph","po-phm"].every(q=>$("#"+q))));
const rows=()=>E(k=>(k==="pdf"?pdfRowsOf(cur):xlRowsOf(cur)).map(x=>x._ph?x._ph[0].l:"").join("|"),k),save=async()=>{await p.click("#tp-ok");await w(400)},open=async()=>{await E(k=>tplWin(tplOf(cur,k)),k);await w(400);await p.click('[data-seg=tp] [data-v=head]');await w(150)};
await p.click("#po-phm");await p.click("#pi-phase");await save();t(k+": no machine",await rows()==="PHASE 20|PHASE 30",await rows());t(k+": no box",await E(k=>!(k==="pdf"?cfgOf(cur):cfgXlOf(cur)).opt.info.includes("phase"),k));if(k==="pdf")t("table and chip follow, the machine stays beside",await E(()=>$(".phm").textContent==="PHASE 20"&&$(".phc b").textContent==="PHASE 20"&&$(".phc em").textContent===mShort(M(cur.machineId))));
await open();await p.click("#po-ph");await w(150);t(k+": nothing left to choose",await E(()=>!$("#po-phm")));await save();t(k+": no lines",await rows()==="|",await rows());
await open();await p.click("#po-ph");await w(150);await p.click("#po-phm");await p.click("#pi-phase");await save();t(k+": all back",/^PHASE 20 · /.test(await rows()),await rows())}
// --- the settings
await E(()=>go("#s"));await E(()=>typeof settingsWin==="function"&&settingsWin()).catch(()=>{});await w(400);
t("no error",!err.length,err);console.log("panel:",ok,"ok"+(ko?", "+ko+" KO":""));await b.close();process.exit(ko?1:0)})();
