/* ---------- the rules of a sheet: layout, order, sums, repeated tools, assemblies, what is checked ---------- */
const mLabel=m=>!m?"?":m.id==="nomachine"?t("noMachine"):m.abbr&&m.name&&m.name!==m.abbr?`${m.abbr} · ${m.name}`:m.abbr||m.name||"?";
// the layout of one sheet: its own, or the template it uses; the operation columns follow the sheet's switch
// showing the operations shows their time and tool life only when a line has one
const opsShow=(c,art)=>({...c,hidden:c.hidden.filter(k=>k!=="op"&&!(OPK.includes(k)&&(art.tools||[]).some(x=>clean(x[k]))))});
const opsHide=c=>({...c,hidden:[...new Set([...(c.hidden||[]),...OPK])],joinTo:Object.fromEntries(Object.entries(c.joinTo||{}).filter(([k,to])=>!OPK.includes(k)&&!OPK.includes(to)))});
const opsOf=(c,art)=>!art||art.ops==null?c:art.ops?opsShow(c,art):opsHide(c);
const xlIdOf=art=>{const ok=id=>id&&(id==="std"||layoutById(id));if(art&&ok(art.layoutXl))return art.layoutXl;const d=db&&db.layoutDefaultXl;return ok(d)?d:null};
function prOnX(art,k,cfg){const P=(art&&art.prx)||{};if(Object.prototype.hasOwnProperty.call(P,k))return !!P[k];if(cfg&&cfg.tpl)return true;if(k==="op")return (art&&art.xlRows)!=="pdf";return prOn(art,k,cfg)}
function printCfgX(cfg,art){if(!cfg)return cfg;const keys=[...LABK.filter(k=>k!=="t"),...(cfg.extra||[]).map(x=>xKey(x.id))].filter(k=>!prOnX(art,k,cfg));if(!keys.length)return cfg;
  const hidden=[...new Set([...(cfg.hidden||[]),...keys])],joinTo={};Object.entries(cfg.joinTo||{}).forEach(([k,to])=>{if(!hidden.includes(k)&&!hidden.includes(to))joinTo[k]=to});return{...cfg,hidden,joinTo,join:Object.keys(joinTo)}}
function refreshCols(art){LAYCFG=cfgScr(art||null);const ex=LAYCFG.extra;COLS=[...BASEK,...ex.map(x=>xKey(x.id))];TOOLF=[...TOOLF0,...ex.map(x=>[xKey(x.id),"__"+x.label])]}

// the order of the rows
const tNum=v=>{const m=normT(v).match(/^T(\d+)/);return m?+m[1]:null},numOf=v=>{const m=String(v??"").replace(",",".").match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):null};
const SORTK={t:x=>tNum(x.t),type:x=>clean(x.type)||null,dia:x=>numD(x.diameter),holder:x=>clean(x.holder)||null,code:x=>clean(x.code)||null,ls:x=>numD(x.ls),loc:x=>locLines(x,LAYCFG).split("\n")[0]||null,seq:x=>typeof x.seq==="number"?x.seq:null};
SORTK.diameter=SORTK.dia;SORTK.diaD=x=>{const n=numOf(x.diameter);return n==null?null:-n};SORTK.corr=x=>numOf(x.corrH);SORTK.asm=x=>clean(x.asm)||null;
function sortList(Ls,k,dir){const f=SORTK[k]||(k?x=>{const n=clean(x[k]);return n===""?null:/^[\d.,]+$/.test(n)?numOf(n):n}:null);if(!f)return Ls;dir=dir||1;
  const cmp=(a,b)=>{if(a.v==null&&b.v==null)return a.i-b.i;if(a.v==null)return 1;if(b.v==null)return -1;const c=typeof a.v==="number"&&typeof b.v==="number"?a.v-b.v:String(a.v).localeCompare(String(b.v),undefined,{numeric:true});return c*dir||(tNum(a.x.t)??1e9)-(tNum(b.x.t)??1e9)||a.i-b.i};
  return Ls.map((x,i)=>({x,i,v:f(x)})).sort(cmp).map(o=>o.x)}
const opsMerge=tools=>opsMergeCfg(tools);
// one line per tool on paper. When the same T is not the same tool, nothing is hidden: another tool gets its own line, other lengths are written side by side.
function mergeSafe(tools,cfg){const S=["type","diameter","ra","insert","holder","code"],J=["ls","oal","z","corrH","corrD"],out=[];opsGroups(tools).forEach(g=>{const P=[];g.forEach(x=>{const p=P.find(q=>q.every(y=>S.every(k=>!clean(x[k])||!clean(y[k])||rpNorm(k,x[k])===rpNorm(k,y[k]))));p?p.push(x):P.push([x])});
    P.forEach(q=>{const r=opsMergeCfg(q.map(x=>clean(x.t)?x:{...x}),cfg)[0];if(!r)return;const o={...r};J.forEach(k=>{const v=[...new Map(q.filter(x=>clean(x[k])).map(x=>[rpNorm(k,x[k]),clean(x[k])])).values()];if(v.length>1)o[k]=v.join(" / ")});out.push(o)})});return out}
// a phase starts at a tool: its name is on that line (ph) and is written in the line above it, never in a row of its own.
// Sorted or not, the phases stay in their order. A tool already printed in an earlier phase is not repeated: it is named beside the phase.
const phTag=v=>{v=clean(v);return /^\d+[a-z]?$/i.test(v)?"PHASE "+v.toUpperCase():v};
const phSame=(a,b)=>clean(a).toUpperCase()===clean(b).toUpperCase();
// a phase is written the same everywhere: on its chip, in the table, on the PDF and in the Excel. A sheet signed before 4.5 prints as it was signed
const phOld=a=>a.status==="done"&&!(a.fz&&a.fz.pm);
const phLab=(p,a,c)=>{const m=a&&M(a.machineId);return phTag(p)+((c||cfgOf(a)).opt.phm!==false&&m&&m.id!=="nomachine"&&mShort(m)?" · "+mShort(m):"")};
// the phases of a sheet that start on no line yet
const phLoose=a=>{const K=(a.tools||[]).map(x=>clean(x.ph)).filter(Boolean);return phList(a).filter(p=>!K.some(k=>phSame(k,p)||phParts(k).some(q=>phSame(q,p))))};
// a sheet with one phase is that phase from its first line, without having to say so
function phHead(a){const T=a.tools||[];if(!T.length||clean(T[0].ph)||phOld(a))return"";const F=phLoose(a),f=T.find(x=>clean(x.ph));return F.length===1&&(!f||natCmp(F[0],clean(f.ph))<0)?F[0]:""}
const phFree=a=>{const h=phHead(a);return phLoose(a).filter(p=>p!==h)};
// lines are rewritten (program read again, empty lines dropped): the start of each phase finds its place again
function phCarry(from,to){from.filter(x=>clean(x.ph)).forEach(o=>{if(to.some(x=>x.ph===o.ph))return;const T=normT(o.t),x=to.find(y=>normT(y.t)===T&&y.prog===o.prog&&!clean(y.ph))||to.find(y=>normT(y.t)===T&&!clean(y.ph));if(x)x.ph=o.ph});return to}
function dropEmpty(ts){let p="";const out=[];(ts||[]).forEach(x=>{if(!realTools([x]).length){p=clean(x.ph)||p;return}if(p&&!clean(x.ph))x.ph=p;p="";out.push(x)});return out}
function phRows(art,cfg,make,sort){const hd=phHead(art),A=hd?[{...art.tools[0],ph:hd},...art.tools.slice(1)]:art.tools||[];if(!A.some(x=>clean(x.ph))||cfg.opt&&cfg.opt.ph===false)return sortList(make(realTools(A)),sort);
  const M=[{T:new Set()}],R=[];A.forEach(x=>{if(clean(x.ph))M.push({l:phOld(art)?phTag(x.ph):phLab(x.ph,art,cfg),T:new Set()});if(!realTools([x]).length)return;const m=M[M.length-1];m.n=1;const y={...x,_sg:M.length};delete y.ph;if(clean(x.t))m.T.add(normT(x.t));R.push(y)});
  const O=make(R),out=[];let wait=[];M.forEach((m,i)=>{const Ls=sortList(O.filter(x=>x._sg===i+1),sort),has=new Set(Ls.map(x=>normT(x.t)));if(m.l&&m.n)wait.push({l:m.l,also:[...m.T].filter(T=>!has.has(T))});if(Ls.length){if(wait.length)Ls[0]={...Ls[0],_ph:wait};wait=[];out.push(...Ls)}});
  if(wait.length&&out.length)out[out.length-1]={...out[out.length-1],_phE:wait};return out}
function pdfRowsOf(art){const c=cfgOf(art),T0=tplOf(art,"pdf"),g=art.pdfGroup!=null?art.pdfGroup!==false:!T0||T0.group!==false;return phRows(art,c,R=>!g?R:designOf(art)==="original"?opsMergeCfg(R,c):mergeSafe(R,c),art.pdfSort||T0&&T0.sort)}
function xlRowsOf(art){const c=cfgXlOf(art),TX=tplOf(art,"xl");let R;if(art.xlRows==="pdf"&&!TX)R=pdfRowsOf(art);else if(TX&&(art.xlRows==="pdf"||TX.rows==="tool"))R=phRows(art,c,Q=>designXOf(art)==="original"?opsMergeCfg(Q,c):mergeSafe(Q,c),TX.sort);else R=phRows(art,c,Q=>Q.map(x=>x.prog&&xlManyProg(art)&&clean(x.op)&&!(xlPhSay(art)&&!(c.opt&&c.opt.ph===false))?{...x,op:x.prog+" · "+x.op}:x),art.xlSort==="pdf"?art.pdfSort:TX&&TX.sort)
  const T=R.length?tmTotal(R,c):null;return T?[...R,T]:R}
// each program has its phase written above it: its name is not repeated on every line
const xlPhSay=art=>{const T=realTools(art.tools),P=[...new Set(T.map(x=>x.prog))];let cur0="";const S=new Map();(art.tools||[]).forEach(x=>{if(clean(x.ph))cur0=clean(x.ph);if(!realTools([x]).length)return;if(!S.has(x.prog))S.set(x.prog,new Set());S.get(x.prog).add(cur0)});const v=[...S.values()].map(s=>[...s].join("|"));return P.length>1&&v.every(s=>s&&!s.includes("|"))&&new Set(v).size===v.length};
const xlManyProg=art=>new Set((art.tools||[]).map(x=>x.prog).filter(Boolean)).size>1;

// what is printed: the article block, the rows, the layout, the stamp
const ptPrint=art=>c=>ppCols(c);
function sheetData(art){const m=M(art.machineId),cfg=cfgOf(art);
  return{revs:cfg.opt&&cfg.opt.revs?revRows(art).slice(-5):null,article:{...art.article,machine:m?(normCone(m.cone)&&m.abbr?[m.abbr,normCone(m.cone),m.name!==m.abbr&&m.name].filter(Boolean).join(" · "):mLabel(m)):clean(art.article&&art.article.machine),ptime:phaseTimeOf(art)||"",ttime:(artTime(art)||{}).v||phasesSum(art)||""},
    tools:outRows(withLoc(pdfRowsOf(art),cfg),cfg.opt),cols:ppCols(printCfg(cfg,art)),stamp:art.status==="done"?{done:1,ts:(art.validated&&art.validated.ts)||art.updatedAt,who:(art.validated&&art.validated.who)||""}:{done:0}}}
function xlData(art){const d=sheetData(art),X=printCfgX(cfgXlOf(art),art);d.tools=outRows(withLoc(xlRowsOf(art),cfgXlOf(art)),X.opt);d.cols=ppCols(X);d.revs=X.opt&&X.opt.revs?revRows(art).slice(-5):null;return d}
// a sheet keeps the look it was signed with: one validated before version 3 stays in the original design
const makeSheetPDF=(data,design)=>design==="original"?makePDF(data):makePDFNew(data);

/* the history of a sheet */
function addHist(a,act,extra){if(!Array.isArray(a.history))a.history=[];a.history.unshift({ts:Date.now(),who:USER||"",act,...(extra||{})});
  if(a.history.length>200){for(let i=a.history.length-1;i>=0&&a.history.length>200;i--)if(!a.history[i].snap)a.history.splice(i,1)}}
const asmLocked=a=>!!(a&&a.status==="done");

/* ---- lines with the same T: compared box by box, on the columns you check ---- */
const RPSKIP=new Set(["t","op","time","life","asmAuto","prog","seq","man"]);
function rpFields(Ls){const R=ckRules(),ks=[...IDK,"asm"];Ls.forEach(x=>Object.keys(x).forEach(k=>{if(k.startsWith("x_")&&!ks.includes(k))ks.push(k)}));const vis=new Set(ckVisK(cur));
  return ks.filter(k=>!RPSKIP.has(k)&&vis.has(k)&&!R.sameOff.includes(k)&&!xKind(k,LAYCFG))}
const ckSig=(k,Ls)=>[...new Set(Ls.map(x=>rpNorm(k,x[k])).filter(Boolean))].sort().join("¦");
function rpState(art,idx){const Ls=idx.map(i=>art.tools[i]),OK=art.ckOk||{},T=normT(Ls[0].t),bad=[],miss=[],same=[];
  rpFields(Ls).forEach(k=>{const v=Ls.map(x=>rpNorm(k,x[k])),f=v.filter(Boolean);if(!f.length)return;const d=new Set(f).size;
    if(d>1){const o=OK["rep|"+T+"|"+k];(o!=null&&o===ckSig(k,Ls)?same:bad).push(k)}else if(f.length<v.length)(OK["repm|"+T+"|"+k]!=null?same:miss).push(k);else same.push(k)});return{bad,miss,same}}
const kLab=k=>k==="corrH"?"H":k==="corrD"?"D":k==="asm"?t("colAsm"):colLabel(k,LAYCFG);
const rpLab=kLab;

/* ---- what "Vérifier" looks at ---- */
const CK_ART=["number","index","designation","reference","program","material","phase","preparedBy","approvedBy","date"];
const CK_DEF={art:["number","designation","program"],tool:["type","diameter","ls","oal","holder","code"],sameOff:[],off:[]};
const ckRules=()=>{const r=db.ckRules||{},A=(k)=>Array.isArray(r[k])?r[k]:CK_DEF[k];return{art:A("art"),tool:Array.isArray(r.tool)||holdOn()?A("tool"):CK_DEF.tool.filter(k=>k!=="holder"),sameOff:A("sameOff"),off:A("off")}};
function ckVisK(art){const c=art?cfgScr(art):LAYCFG,out=[];visCols(c).forEach(k=>{if(k==="t"||k==="op"||k==="loc")return;if(k==="corr")out.push("corrH","corrD");else out.push(k)});return out}
// every point has a key, so it can be accepted ("C’est voulu"): a difference comes back when its values change
function ckIssues(art){const out=[],tools=art.tools||[],RU=ckRules(),OK=art.ckOk||{},mid=art.machineId,on=k=>!RU.off.includes(k),vis=new Set(ckVisK(art)),R=RU.tool.filter(k=>vis.has(k));
  const miss=L("manque","missing"),misses=n=>n>1?L("manquent","missing"):miss;
  RU.art.filter(k=>!clean((art.article||{})[k])&&OK["art|"+k]==null).forEach(k=>out.push({sev:"warn",kind:"art",txt:`${t(k)} ${miss}`,go:{af:k},acc:[["art|"+k,""]]}));
  const G0=rpGroups(tools),seen=new Set();
  if(!realTools(tools).length)out.push({sev:"warn",kind:"empty",txt:L("La fiche n’a pas encore d’outil","The sheet has no tool yet"),go:{i:0,k:"t"}});
  tools.forEach((x,i)=>{if(!realTools([x]).length)return;const T=normT(x.t)||L(`Ligne ${i+1}`,`Line ${i+1}`);
    if(!clean(x.t)&&on("noT"))out.push({sev:"bad",txt:L(`Ligne ${i+1} : pas de numéro d’outil`,`Line ${i+1}: no tool number`),go:{i,k:"t"}});
    const sib=clean(x.t)?(G0.get(normT(x.t))||[]).filter(j=>j!==i).map(j=>tools[j]):[];
    const m=R.filter(k=>!clean(x[k])&&!sib.some(y=>clean(y[k]))&&OK["miss|"+T+"|"+k]==null);
    if(m.length&&!(sib.length&&G0.get(normT(x.t))[0]!==i))out.push({sev:"warn",kind:"miss",txt:`${T} : ${m.map(kLab).join(", ")} ${misses(m.length)}`,go:{i,k:m[0]},ks:m,i,acc:m.map(k=>["miss|"+T+"|"+k,""]),crib:m.includes("code")?cribBest(x).best.length:0});
    if(on("asm")){const v=clean(x.asm);if(v){const a=asmFind(v);
        if(!a)out.push({sev:"bad",txt:L(`${T} : l’assemblage ${v} n’existe pas`,`${T}: assembly ${v} doesn’t exist`),go:{i,k:"asm"}});
        else if(!asmFor(a,mid)&&M(a.mid))out.push({sev:"warn",txt:L(`${T} : ${asmNm(a)} est monté sur ${mShort(M(a.mid))}`,`${T}: ${asmNm(a)} is set up on ${mShort(M(a.mid))}`),go:{i,k:"asm"},fix:{here:a.code,i}});else{const d=asmDiffs(x);if(d&&d.length)out.push({sev:asmShow()?"warn":"info",txt:asmShow()?L(`${T} n’est plus comme l’assemblage ${a.code} (${d.map(kLab).join(", ")})`,`${T} no longer matches assembly ${a.code} (${d.map(kLab).join(", ")})`):L(`${T} : ${d.map(q=>kLab(q)+" "+(clean(x[q])||"–")+" ici, "+clean(a.tool[q])).join(", ")} dans le magasin`,`${T}: ${d.map(q=>kLab(q)+" "+(clean(x[q])||"–")+" here, "+clean(a.tool[q])).join(", ")} in the magazine`),go:{i,k:d[0]},fix:{upd:a.code,i}});
          const tn=asmTn(a)[mid];if(tn&&clean(x.t)&&normT(x.t)!==tn)out.push({sev:"info",txt:L(`${T} : ${asmNm(a)} est d’habitude en ${tn} sur cette machine`,`${T}: ${asmNm(a)} is usually ${tn} on this machine`),go:{i,k:"t"}})}}
      else if(asmShow()){const F=asmFits(x,mid);if(F.length===1)out.push({sev:"info",txt:L(`${T} correspond à l’assemblage ${F[0].code}`,`${T} fits assembly ${F[0].code}`),go:{i,k:"asm"},fix:{use:F[0].code,i}})}}
    // the place is taken by another tool in the magazine of the machine
    if(on("mag")&&clean(x.t)&&(!sib.length||G0.get(normT(x.t))[0]===i)){const b=magAt(mid,normT(x.t)),me=clean(x.asm)&&asmFind(x.asm);if(b&&b!==me){const p=b.tool,cx=normCode(x.code||""),cp=normCode(p.code||""),dif=cx&&cp?cx!==cp:clean(x.diameter)&&clean(p.diameter)&&cmpV("diameter",x.diameter)!==cmpV("diameter",p.diameter)||clean(x.type)&&clean(p.type)&&tyKey(typeBase(x.type))!==tyKey(typeBase(p.type));if(dif)out.push({sev:"warn",txt:L(`${T} est pris dans le magasin de ${mShort(M(mid))} : ${[p.code,rpTool({...p,ra:""})].filter(Boolean).join(" ")}`,`${T} is taken in the magazine of ${mShort(M(mid))}: ${[p.code,rpTool({...p,ra:""})].filter(Boolean).join(" ")}`),go:{i,k:"t"},acc:[["mag|"+T+"|"+(cp||p.type),""]],fix:{}})}}
    if(on("cone")){const c=coneClash(x.holder);if(c)out.push({sev:"warn",txt:L(`${T} : porte-outil ${c}, la machine est en ${normCone(M(mid).cone)}`,`${T}: ${c} holder, the machine is ${normCone(M(mid).cone)}`),go:{i,k:"holder"}})}
    if(on("crib")&&clean(x.code)&&(db.catalog||[]).length)linesOf_(x.code).forEach(l=>{const c=normCode(l);if(!asmKey(l)&&!seen.has(c)&&!C_(l)){seen.add(c);out.push({sev:"info",txt:L(`${T} : ${c} n’est pas dans vos outils`,`${T}: ${c} is not in your tools`),go:{i,k:"code"},fix:{addCode:c,i}})}})});
  G0.forEach((idx,T)=>{if(idx.length<2)return;const st=rpState(art,idx),Ls=idx.map(i=>tools[i]);
    if(st.bad.length)out.push({sev:"bad",kind:"rep",T,txt:(v=>L(`${T} n’est pas pareil sur ses ${idx.length} lignes : ${v}`,`${T} is not the same on its ${idx.length} lines: ${v}`))(st.bad.slice(0,3).map(k=>kLab(k)+" "+[...new Map(Ls.filter(x=>clean(x[k])).map(x=>[rpNorm(k,x[k]),clean(x[k])])).values()].join(" / ")).join(", ")+(st.bad.length>3?"…":"")),go:{i:idx[0],k:"t"},fix:{rep:T},acc:st.bad.map(k=>["rep|"+T+"|"+k,ckSig(k,Ls)])});
    else if(st.miss.length)out.push({sev:"warn",kind:"rep",T,txt:L(`${T} revient ${idx.length} fois, ${st.miss.map(kLab).join(", ")} n’est pas partout`,`${T} comes back ${idx.length} times, ${st.miss.map(kLab).join(", ")} is not on every line`),go:{i:idx[0],k:"t"},fix:{rep:T},acc:st.miss.map(k=>["repm|"+T+"|"+k,""])})});
  // the sheet is printed in another language: the types that have no translation
  {const l=cfgOf(art).opt.lang;if(l&&on("lang")){const U=new Map();tools.forEach((x,i)=>String(x.type||"").split("\n").forEach(v=>{const b=typeBase(v);if(b&&!tyKnown(b,l)&&!U.has(b))U.set(b,i)}));if(U.size)out.push({sev:"warn",kind:"lang",txt:L(`Sans traduction en ${l==="en"?"anglais":"français"} : ${[...U.keys()].join(", ")}`,`No ${l==="en"?"English":"French"} translation: ${[...U.keys()].join(", ")}`),go:{i:[...U.values()][0],k:"type"},fix:{ty:1},acc:[["lang|"+l+"|"+[...U.keys()].sort().join("|"),""]]})}}
  if(on("asmTwo")){const by=new Map();realTools(tools).forEach(x=>{const a=clean(x.asm)&&asmFind(x.asm);if(!a||!clean(x.t))return;if(!by.has(a.code))by.set(a.code,new Set());by.get(a.code).add(normT(x.t))});
    by.forEach((s,c)=>{if(s.size>1){const i=tools.findIndex(x=>clean(x.asm)&&(asmFind(x.asm)||{}).code===c);out.push({sev:"warn",txt:L(`Le même outil monté (${asmNm(asmFind(c))}) est sur ${[...s].join(", ")}`,`The same tool set up (${asmNm(asmFind(c))}) is on ${[...s].join(", ")}`),go:{i,k:"t"}})}})}
  out.forEach(x=>{if(!x.acc)x.acc=[["o|"+x.txt,""]]});const W={bad:0,warn:1,info:2};
  return out.filter(x=>!(/^(o|mag|lang)\|/.test(x.acc[0][0])&&OK[x.acc[0][0]]!=null)).sort((p,q)=>W[p.sev]-W[q.sev])}
// how far a sheet is: the boxes that must be filled
function progressOf(a){if(a.status==="done")return 100;const RU=ckRules(),vis=new Set(ckVisK(a)),R=RU.tool.filter(k=>vis.has(k)),ts=opsMergeCfg(realTools(a.tools),cfgOf(a)),OK=a.ckOk||{};if(!ts.length&&!clean((a.article||{}).designation))return 0;
  let tot=RU.art.length+(ts.length?0:R.length||1),ok=RU.art.filter(k=>clean((a.article||{})[k])||OK["art|"+k]!=null).length;ts.forEach(x=>{const T=normT(x.t);tot+=R.length;ok+=R.filter(k=>clean(x[k])||OK["miss|"+T+"|"+k]!=null).length});return tot?Math.floor(ok/tot*100):100}

/* ---- capitals ---- */
const upOn=()=>!(db&&db.noUpper);

/* ---- assemblies ---- */
function asmUsesOf(a){return db.articles.filter(ar=>realTools(ar.tools).some(x=>clean(x.asm)&&asmByCode(x.asm)===a))}
// changing an assembly changes the sheets that use it; the validated ones are locked and keep theirs
function asmPush(a,skip){let n=0,locked=0;db.articles.forEach(ar=>{if(ar===skip)return;let ch=false;realTools(ar.tools).forEach(x=>{if(!clean(x.asm)||asmByCode(x.asm)!==a)return;
    if(asmLocked(ar)){if((asmDiffs(x)||[]).length)locked++;return}ASMF.forEach(k=>{const v=a.tool[k]||"";if(v&&String(x[k]||"")!==v){x[k]=v;ch=true}});const tn=asmTn(a)[ar.machineId];if(tn&&normT(x.t)!==tn){x.t=tn;ch=true}});
  if(ch){ar.updatedAt=Date.now();n++}});return{n,locked}}
function asmMakeFor(art,rows){const Ls=asmList();let made=0,linked=0;rows.filter(x=>!clean(x.asm)&&asmReady(x)).forEach(x=>{let a=asmOfTool(x,art.machineId);
    if(a)linked++;else{const tool={};ASMF.forEach(k=>{if(clean(x[k]))tool[k]=String(x[k]).trim()});a={id:uid(),code:asmNext(),...(asmShared()?{}:{mid:art.machineId}),tool,sig:asmSig(tool),auto:0,src:art.id,keep:1,createdAt:Date.now()};Ls.push(a);made++}
    x.asm=a.code;x.asmAuto=0;if(clean(x.t))magFree(a,art.machineId,x.t)});return{made,linked}}
function asmUpdateFrom(a,x,art){const tool={};ASMF.forEach(k=>{const v=clean(x[k])?String(x[k]).trim():clean(a.tool[k])?a.tool[k]:"";if(v)tool[k]=v});const s=asmSig(tool),o=asmList().find(b=>b!==a&&b.sig===s&&(b.mid||"")===(a.mid||""));if(o)return{same:o.code};
  a.tool=tool;a.sig=s;a.updatedAt=Date.now();return asmPush(a,art)}

/* ---- reading a program ---- */
const ncRulesFor=mid=>{const R=db.ncRules||{};return{...NCR_DEF,...(R._||{}),...((mid&&R[mid])||{})}};
const ncSaveRules=(mid,r)=>{if(!db.ncRules)db.ncRules={};const v={desc:r.desc,op:r.op,ign:r.ign};db.ncRules._=v;if(mid)db.ncRules[mid]=v};
const parseNC=(text,fname)=>ncBuild(ncScan(text),ncRulesFor(cur?cur.machineId:null),null,fname);
