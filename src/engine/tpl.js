/* ---------- templates: how a sheet looks. PDF and Excel each have their own, chosen in the settings ----------
   db.tpls = [{id, kind:"pdf"|"xl", name, hidden, order, labels, extra, joinTo, style, opt, design, group, sort, rows}]; db.tplDef = {pdf:id, xl:id}
   A sheet follows: its own choice (tp / tx), else its machine's, else the default. A validated sheet keeps the templates it was signed with (fz).
   Sheets validated before version 4 keep the old column layouts, untouched. */
const tplAll=k=>(db.tpls||[]).filter(x=>!k||x.kind===k),tplById=id=>id?(db.tpls||[]).find(x=>x.id===id)||null:null;
const TK={pdf:"tp",xl:"tx"},tplOk=(id,k)=>{const x=tplById(id);return x&&x.kind===k?x:null};
const tplStd=k=>({id:"std-"+k,kind:k,name:"Standard",hidden:k==="pdf"?["asm","oal","z","op","time","life"]:["asm","oal","z"],order:[],labels:{},extra:[],opsV:1,noprint:[],opt:{info:[...DEFINFO]},style:{},rows:"ops"});
function tplDefault(k){return tplOk((db.tplDef||{})[k],k)||tplAll(k)[0]||tplStd(k)}
// which template a sheet follows (null: a sheet with the columns of an earlier version)
function tplOf(art,k){if(!db.tpls)return null;if(!art)return tplDefault(k);if(art._t)return art._t[k]||tplDefault(k);if(art.fz)return art.fz[k]||null;if(art.status==="done"||art.layoutData)return null;
  const old=art.layout&&layoutById(art.layout),m=M(art.machineId)||{};return tplOk(art[TK[k]],k)||old&&old.to&&tplOk(old.to[k],k)||tplOk(m[TK[k]],k)||tplDefault(k)}
const tplFrom=(art,k)=>{const m=M(art.machineId)||{};return tplOk(art[TK[k]],k)?"own":tplOk(m[TK[k]],k)?"mach":"def"};
function tplCfg(T,art){const c=normCfg({...T,opsV:1,noprint:T.noprint||[]});c.tpl=T.id||"x";const P=(art&&(T.kind==="xl"?art.prx:art.pr))||{};Object.keys(P).forEach(k=>{if(P[k])c.hidden=c.hidden.filter(x=>x!==k)});
  // an operation, a time or a tool life nobody filled takes no room
  if(art)OPK.forEach(k=>{if(!c.hidden.includes(k)&&(art.ops===false||!(art.tools||[]).some(x=>clean(x[k]))))c.hidden.push(k)});return c}
const legacyCfg=art=>opsOf(normCfg(art&&art.layoutData?art.layoutData:layoutById(layoutIdOf(art))),art);
function cfgOf(art){const T=tplOf(art,"pdf");return T?tplCfg(T,art):legacyCfg(art)}
function cfgXlOf(art){const T=tplOf(art,"xl");if(T)return tplCfg(T,art);if(art&&art.layoutData)return legacyCfg(art);const id=xlIdOf(art);return id?opsOf(normCfg(id==="std"?null:layoutById(id)),art):legacyCfg(art)}
/* on screen: every column one of its two templates prints, and the ones needed to work */
const TWORK=["asm","type","diameter","ra","ls","holder","code"];
function cfgScr(art){const A0=tplOf(art,"pdf"),B0=tplOf(art,"xl");if(!A0||!B0)return legacyCfg(art);const P=normCfg({...A0,opsV:1,noprint:[]}),X=normCfg({...B0,opsV:1,noprint:[]});
  const extra=[...P.extra,...X.extra.filter(e=>!P.extra.some(q=>q.id===e.id))],ph=new Set(P.hidden),xh=new Set(X.hidden),has=k=>!!art&&(art.tools||[]).some(x=>clean(x[k]));let hidden=LABK.filter(k=>k!=="t"&&!TWORK.includes(k)&&ph.has(k)&&(OPK.includes(k)||xh.has(k)));
  OPK.forEach(k=>{const on=art&&art.ops===false?false:!ph.has(k)||!!(art&&art.ops)&&(k==="op"||has(k));hidden=hidden.filter(q=>q!==k);if(!on)hidden.push(k)});
  const c=normCfg({labels:{...X.labels,...P.labels},extra,hidden,opsV:1,order:P.order,joinTo:P.joinTo.loc==="code"||ph.has("loc")?{loc:"code",asm:"x"}:{},asmOwn:true,locOwn:true,opt:A0.opt,style:P.style,noprint:[]});
  c.tpl="scr";c.noprint=[...LABK,...extra.map(e=>xKey(e.id))].filter(k=>k!=="t"&&(ph.has(k)||k.startsWith("x_")&&!P.extra.some(e=>xKey(e.id)===k))&&(xh.has(k)||k.startsWith("x_")&&!X.extra.some(e=>xKey(e.id)===k)));return c}
const designOf=art=>{if(art&&art.status==="done")return art.design||"original";if(art&&art.design)return art.design;const T=tplOf(art,"pdf");return T?T.design||"new":db.printDesign||"new"};
const designXOf=art=>{const T=tplOf(art,"xl");return art&&art.status==="done"&&!art.fz?art.design||"original":T?T.design||"new":designOf(art)};
// signing freezes both templates in the sheet
const tplStrip=T=>JSON.parse(JSON.stringify(T));
const fzOf=a=>{const p=tplOf(a,"pdf"),x=tplOf(a,"xl");return p&&x?{pdf:tplStrip(p),xl:tplStrip(x),pm:1}:undefined};

/* first start of version 4: the column layouts become templates; the old ones stay for the sheets already signed */
function tplMigrate(){if(db.tpls)return;const T=[],pt=["ptime","ttime"].filter(k=>db.prTimes&&db.prTimes[k]),ds=db.printDesign&&db.printDesign!=="new"?{design:db.printDesign}:{};
  const mk=(l,k)=>{const c=normCfg(l),np=c.noprint,hidden=[...new Set([...c.hidden,...np.filter(q=>q!=="op"&&!q.startsWith("x_")),...(k==="pdf"?["op"]:[])])].filter(q=>k==="pdf"||!OPK.includes(q)),J={};Object.entries(c.joinTo).forEach(([a,b])=>{if(!hidden.includes(a)&&!hidden.includes(b))J[a]=b});
    const o={id:uid(),kind:k,name:l?l.name:"Standard",labels:{...c.labels},extra:c.extra.filter(e=>!np.includes(xKey(e.id))),hidden,opsV:1,order:[...c.order],joinTo:J,asmOwn:c.asmOwn,locOwn:c.locOwn,opt:{...c.opt,info:[...c.opt.info,...pt.filter(q=>!c.opt.info.includes(q))]},style:{...c.style},noprint:[],...ds,...(k==="xl"?{rows:"ops"}:{}),createdAt:Date.now()};T.push(o);return o.id};
  const s={pdf:mk(null,"pdf"),xl:mk(null,"xl")};(db.layouts||[]).forEach(l=>{l.to={pdf:mk(l,"pdf"),xl:mk(l,"xl")}});const d=layoutById(db.layoutDefault),dx=layoutById(db.layoutDefaultXl);db.tpls=T;db.tplDef={pdf:d?d.to.pdf:s.pdf,xl:dx?dx.to.xl:d?d.to.xl:s.xl}}

/* ---- the articles: written once, they fill the top of every sheet ---- */
const PARTF=["designation","reference","index","material"];
const partsAll=()=>Array.isArray(db.parts)?db.parts:(db.parts=[]);
const partKey=v=>clean(v).toUpperCase().replace(/\s+/g," ");
const partOf=num=>{const k=partKey(num);return k?partsAll().find(p=>partKey(p.number)===k)||null:null};
// what the article knows goes in the empty boxes only
function partFill(r){const p=partOf(r.number),F=[];if(!p)return F;PARTF.forEach(k=>{if(clean(p[k])&&(!clean(r[k])||k==="index"&&clean(r[k])==="A"&&clean(p[k])!=="A")){r[k]=clean(p[k]);F.push(k)}});return F}
const partsLoose=()=>{const m=new Map();db.articles.forEach(a=>{const r=a.article||{},k=partKey(r.number);if(!k||partOf(k))return;const o=m.get(k)||{number:clean(r.number)};PARTF.forEach(f=>{if(!o[f]&&clean(r[f]))o[f]=clean(r[f])});m.set(k,o)});return[...m.values()]};

/* ---- assemblies belong to a machine (or to all of them) ---- */
const asmFor=(a,mid)=>!a.mid||!mid||a.mid===mid;
const asmShared=()=>!!db.asmShared;
// the same assembly for this machine: the one it has, or a copy of the other machine's
function asmHere(a,mid){if(!a||asmFor(a,mid))return a;const o=asmList().find(b=>b.sig===a.sig&&asmFor(b,mid));if(o)return o;const n={id:uid(),code:asmNext(),mid,tool:JSON.parse(JSON.stringify(a.tool)),sig:a.sig,auto:0,keep:1,createdAt:Date.now(),updatedAt:Date.now(),...(a.name?{name:a.name}:{})};asmList().push(n);return n}
