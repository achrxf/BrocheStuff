/* ===================== 2.33.0 · "Vérifier la fiche": you choose what is checked, and a difference can be OK ===================== */
Object.assign(I18N.fr,{
  ckSetBtn:"⚙ Ce qui est vérifié",ckSetT:"Ce que la vérification regarde",ckSetIntro:"Pour toutes les fiches. Une différence voulue dans une seule fiche : bouton « C’est voulu » dans la vérification.",
  ckSetArt:"Infos de la fiche",ckSetTools:"Colonnes du tableau d’outils",ckSetOther:"Autres contrôles",ckFillH:"Doit être rempli",ckSameH:"Pareil quand le même T revient",ckSameNA:"par opération",ckNotHere:"pas dans cette fiche",
  ckOth:{noT:"Une ligne sans numéro d’outil (T)",asm:"Assemblages : introuvable, plus à jour, ou identique sans être relié",asmTwo:"Le même assemblage sur plusieurs T",cone:"Porte-outil d’un autre cône que la machine",crib:"Code qui n’est pas dans le magasin"},
  ckSetAll:"Tout cocher",ckSetDef:"Par défaut",ckSave:"Enregistrer",ckSaved:"Vérification réglée pour toutes les fiches",ckNoRight:"Seul un administrateur peut changer ce qui est vérifié.",
  ckNow:(f,s)=>`Vérifié : ${f} doivent être remplis${s?` · ${s} pareils quand le même T revient`:""}.`,ckNowAllSame:"toutes les colonnes",ckNowNone:"rien",
  ckOk:"C’est voulu",ckOkT:"Ne plus signaler ceci dans cette fiche (tant que les valeurs ne changent pas)",ckOkDone:"Noté : ce n’est plus signalé dans cette fiche",
  ckAcc:n=>`Accepté dans cette fiche (${n})`,ckAccUndo:"Signaler à nouveau",ckAccMiss:(w,L)=>`${w} : ${L} peut rester vide`,ckAccRep:(T,L)=>`${T} : ${L} peut être différent d’une ligne à l’autre`,ckAccRepM:(T,L)=>`${T} : ${L} peut être vide sur certaines lignes`,ckAccArt:"Infos de la fiche"});
Object.assign(I18N.en,{
  ckSetBtn:"⚙ What is checked",ckSetT:"What the check looks at",ckSetIntro:"For every sheet. A difference you want in one sheet only: “It's intended” in the check.",
  ckSetArt:"Sheet info",ckSetTools:"Tool table columns",ckSetOther:"Other checks",ckFillH:"Must be filled",ckSameH:"Same when the same T comes back",ckSameNA:"per operation",ckNotHere:"not in this sheet",
  ckOth:{noT:"A line without a tool number (T)",asm:"Assemblies: missing, out of date, or identical but not linked",asmTwo:"The same assembly on several T",cone:"Holder of another taper than the machine",crib:"Code that is not in the crib"},
  ckSetAll:"Tick all",ckSetDef:"Default",ckSave:"Save",ckSaved:"Check set for every sheet",ckNoRight:"Only an administrator can change what is checked.",
  ckNow:(f,s)=>`Checked: ${f} must be filled${s?` · ${s} the same when the same T comes back`:""}.`,ckNowAllSame:"every column",ckNowNone:"nothing",
  ckOk:"It's intended",ckOkT:"Stop reporting this in this sheet (as long as the values don't change)",ckOkDone:"Noted: no longer reported in this sheet",
  ckAcc:n=>`Accepted in this sheet (${n})`,ckAccUndo:"Report again",ckAccMiss:(w,L)=>`${w}: ${L} may stay empty`,ckAccRep:(T,L)=>`${T}: ${L} may differ from line to line`,ckAccRepM:(T,L)=>`${T}: ${L} may be empty on some lines`,ckAccArt:"Sheet info"});

/* ---- the rules (whole shop) ---- */
const CK_ART=["number","index","designation","reference","program","material","preparedBy","approvedBy","date"];
const CK_DEF={art:["number","designation","program"],tool:["type","diameter","ls","oal","holder","code"],sameOff:[],off:[]};
function ckRules(){const r=db.ckRules||{};return{art:Array.isArray(r.art)?r.art:CK_DEF.art,tool:Array.isArray(r.tool)?r.tool:CK_DEF.tool,sameOff:Array.isArray(r.sameOff)?r.sameOff:[],off:Array.isArray(r.off)?r.off:[]}}
// the progress bars and "ready to validate" follow the same rules
function ckApplyReq(){try{const R=ckRules();REQ_ART.splice(0,REQ_ART.length,...R.art);REQ_TOOL.splice(0,REQ_TOOL.length,...R.tool.filter(k=>k!=="corrH"&&k!=="corrD"&&k!=="asm"))}catch(e){console.error(e)}}
// the tool keys a sheet shows (H and D for the offsets, the assembly when it has a place)
function ckVisK(art){const out=[];try{const c=sheetCfg(art);edCols(c).forEach(k=>{if(k==="t"||k==="op"||k==="loc")return;if(k==="corr"){out.push("corrH","corrD");return}out.push(k)});if(typeof asmUnderT==="function"&&asmUnderT(c)&&!out.includes("asm"))out.push("asm")}catch(_){}return out}
const ckPerOp=k=>{try{return typeof xKind==="function"&&!!xKind(k)}catch(_){return false}};
const ckArtLab=k=>{const el=$("#a-"+k),l=el&&el.closest("label");const s=l?[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim():"";return s||t(k)||k};

/* ---- same T: only the columns you check, and a difference you accepted is no longer one ---- */
let CKA=null;
{const f0=rpFields;rpFields=function(L){const off=ckRules().sameOff;return f0.apply(this,arguments).filter(k=>!off.includes(k))}}
const ckSig=(k,L)=>[...new Set(L.map(x=>rpNorm(k,x[k])).filter(Boolean))].sort().join("¦");
{const s0=rpState;rpState=function(tools,idx){const st=s0.apply(this,arguments);try{const A=CKA&&CKA.tools===tools?CKA:cur&&cur.tools===tools?cur:null;const OK=A&&A.ckOk;if(!OK)return st;
  const T=normT(tools[idx[0]].t),L=idx.map(i=>tools[i]);
  const keep=(k,p)=>{const v=OK[p+"|"+T+"|"+k];return v==null||(p==="rep"&&v!==ckSig(k,L))};
  const bad=st.bad.filter(k=>keep(k,"rep")),miss=st.miss.filter(k=>keep(k,"repm"));return{bad,miss,same:[...st.same,...st.bad.filter(k=>!bad.includes(k)),...st.miss.filter(k=>!miss.includes(k))]}}catch(e){console.error(e);return st}}}

/* ---- the check itself: what you chose, each thing with a key so it can be accepted ---- */
function ckIssues(art){CKA=art;try{const out=[],tools=art.tools,RU=ckRules(),OK=art.ckOk||{},mid=art.machineId,mN=asmMName(mid),on=k=>!RU.off.includes(k);
  const vis=new Set(ckVisK(art)),R=RU.tool.filter(k=>vis.has(k));
  const am=RU.art.filter(k=>!clean(art.article[k])&&OK["art|"+k]==null);if(am.length)out.push({sev:"warn",txt:t("ckArt",am.map(ckArtLab).join(", ")),go:{af:am[0]},acc:am.map(k=>["art|"+k,""])});
  const G0=rpGroups(tools),seenCrib=new Set();
  tools.forEach((x,i)=>{if(!realTools([x]).length)return;const T=normT(x.t)||`L${i+1}`;
    if(!clean(x.t)&&on("noT"))out.push({sev:"bad",txt:t("ckNoT",i+1),go:{i,k:"t"}});
    const sib=clean(x.t)?(G0.get(normT(x.t))||[]).filter(j=>j!==i).map(j=>tools[j]):[];
    const m=R.filter(k=>!clean(x[k])&&!sib.some(y=>clean(y[k]))&&OK["miss|"+T+"|"+k]==null);if(m.length)out.push({sev:"warn",txt:t("ckMiss",T,m.map(k=>rpLab(k)).join(", ")),go:{i,k:m[0]},acc:m.map(k=>["miss|"+T+"|"+k,""])});
    if(on("asm")){const v=clean(x.asm);if(v){const a=asmFind(v);if(!a)out.push({sev:"bad",txt:t("ckAsmGone",T,asmKey(v)||v.toUpperCase()),go:{i,k:"asm"}});
      else{const d=asmDiffs(x);if(d&&d.length)out.push({sev:"warn",txt:t("ckAsmDiff",T,a.code,d.map(k=>colLabel(k)).join(", ")),go:{i,k:d[0]},fix:{upd:a.code,i}});
        const tn=asmTn(a)[mid];if(tn&&clean(x.t)&&normT(x.t)!==tn)out.push({sev:"info",txt:t("ckTnOther",T,a.code,tn,mN),go:{i,k:"t"}})}}
      else{try{const L=asmFits(x);if(L.length===1)out.push({sev:"info",txt:t("ckAsmSug",T,L[0].code),go:{i,k:"asm"},fix:{use:L[0].code,i}})}catch(_){}}}
    if(on("cone"))try{const c=coneClash(x.holder);if(c)out.push({sev:"warn",txt:t("ckCone",T,c,normCone(M(mid).cone)),go:{i,k:"holder"}})}catch(_){}
    if(on("crib"))try{if(clean(x.code)&&(db.catalog||[]).length&&!asmKey(x.code)&&!seenCrib.has(normCode(x.code))&&!C_(x.code)&&seenCrib.add(normCode(x.code)))out.push({sev:"info",txt:t("ckCrib",T,normCode(x.code)),go:{i,k:"code"}})}catch(_){}});
  G0.forEach((idx,T)=>{if(idx.length<2)return;const st=rpState(tools,idx),L=idx.map(i=>tools[i]);
    if(st.bad.length)out.push({sev:"bad",txt:t("ckRepBad",T,idx.length,st.bad.map(rpLab).join(", ")),go:{i:idx[0],k:"t"},fix:{rep:T},acc:st.bad.map(k=>["rep|"+T+"|"+k,ckSig(k,L)])});
    else if(st.miss.length)out.push({sev:"warn",txt:t("ckRepMiss",T,idx.length,st.miss.map(rpLab).join(", ")),go:{i:idx[0],k:"t"},fix:{rep:T},acc:st.miss.map(k=>["repm|"+T+"|"+k,""])})});
  if(on("asmTwo")){const byA=new Map();realTools(tools).forEach(x=>{const a=clean(x.asm)&&asmFind(x.asm);if(!a||!clean(x.t))return;if(!byA.has(a.code))byA.set(a.code,new Set());byA.get(a.code).add(normT(x.t))});
    byA.forEach((s,c)=>{if(s.size>1){const i=tools.findIndex(x=>clean(x.asm)&&asmFind(x.asm)&&asmFind(x.asm).code===c);out.push({sev:"warn",txt:t("ckAsmTwoT",c,[...s].join(", ")),go:{i,k:"t"}})}})}
  // everything else is accepted as a whole, by its words
  out.forEach(x=>{if(!x.acc)x.acc=[["o|"+x.txt,""]]});
  const W={bad:0,warn:1,info:2},seen=new Set();return out.filter(x=>!(x.acc.length===1&&x.acc[0][0].startsWith("o|")&&OK[x.acc[0][0]]!=null)).filter(x=>!seen.has(x.txt)&&seen.add(x.txt)).sort((p,q)=>W[p.sev]-W[q.sev])}
  finally{CKA=null}}

/* ---- the panel: "C'est voulu" on each point, what is accepted, and the settings ---- */
function ckAccLabel(key){const [p,a,b]=key.split("|");const lab=k=>CK_ART.includes(k)&&p==="art"?ckArtLab(k):rpLab(k);
  if(p==="art")return t("ckAccMiss",t("ckAccArt"),lab(a));if(p==="miss")return t("ckAccMiss",a,lab(b));if(p==="rep")return t("ckAccRep",a,lab(b));if(p==="repm")return t("ckAccRepM",a,lab(b));return key.slice(2)}
function ckRefresh(){try{ckBtnDraw()}catch(_){}try{tDupMark()}catch(_){}}
function ckPanel(){if(!cur)return;const A=cur,L=ckIssues(A),locked=asmLocked(A)||!can("article"),RU=ckRules(),acc=Object.keys(A.ckOk||{});
  const sec=s=>{const G=L.filter(x=>x.sev===s);if(!G.length)return"";return`<div class="cks ${s}"><h4>${esc(t("ckSev")[s])} <span>${G.length}</span></h4>${G.map(x=>{const k=L.indexOf(x);
    const fx=x.fix&&!locked?(x.fix.rep?`<button class="btn sm" data-ckfix="${k}">${esc(t("ckFix"))}</button>`:x.fix.use?`<button class="btn sm" data-ckfix="${k}">${esc(t("ckUse",x.fix.use))}</button>`:x.fix.upd?`<button class="btn sm ghost" data-ckfix="${k}">${esc(t("ckUpd",x.fix.upd))}</button>`:""):"";
    return`<div class="cki"><span class="ckd"></span><p>${esc(x.txt)}</p><div class="ckb">${fx}${x.go?`<button class="btn sm ghost" data-ckgo="${k}">${esc(t("ckGo"))}</button>`:""}${!locked&&x.acc?`<button class="btn sm ghost ckokb" data-ckok="${k}" title="${esc(t("ckOkT"))}">${esc(t("ckOk"))}</button>`:""}</div></div>`}).join("")}</div>`};
  const vis=ckVisK(A),fillL=[...RU.art.map(ckArtLab),...RU.tool.filter(k=>vis.includes(k)).map(rpLab)],sameOn=vis.filter(k=>!ckPerOp(k)&&!RU.sameOff.includes(k));
  const now=t("ckNow",fillL.length?fillL.join(", "):t("ckNowNone"),sameOn.length===vis.filter(k=>!ckPerOp(k)).length?t("ckNowAllSame"):sameOn.map(rpLab).join(", "));
  const accH=acc.length?`<details class="ckacc"><summary>${esc(t("ckAcc",acc.length))}</summary>${acc.map(k=>`<div class="ckacci"><span>${esc(ckAccLabel(k))}</span>${locked?"":`<button class="btn sm ghost" data-ckun="${esc(k)}">${esc(t("ckAccUndo"))}</button>`}</div>`).join("")}</details>`:"";
  const ov=dialog(esc(t("ckTitle")),`<p class="cknow">${esc(now)}</p>`+(L.length?`<p class="note" style="margin:0 0 12px">${esc(t("ckIntro",L.length))}</p>${sec("bad")}${sec("warn")}${sec("info")}`:`<p class="rpok">✓ ${esc(t("ckAllOk"))}</p>`)+accH,
    `<button class="btn ghost" id="ck-set">${esc(t("ckSetBtn"))}</button><span class="sp"></span><button class="btn" id="ck-ok">${esc(t("close"))}</button>`);
  ov.querySelector(".dlg").classList.add("wide");ov.querySelector(".dlg").style.width="min(780px,96vw)";$("#ck-ok").onclick=closeDlg;$("#ck-set").onclick=()=>ckSettings();
  ov.querySelectorAll("[data-ckgo]").forEach(b=>b.onclick=()=>ckGo(L[+b.dataset.ckgo].go));
  ov.querySelectorAll("[data-ckok]").forEach(b=>b.onclick=()=>{if(cur!==A||asmLocked(A))return;const x=L[+b.dataset.ckok];A.ckOk=A.ckOk||{};x.acc.forEach(([k,v])=>A.ckOk[k]=v);A.updatedAt=Date.now();saveDB();ckRefresh();toast(t("ckOkDone"));ckPanel()});
  ov.querySelectorAll("[data-ckun]").forEach(b=>b.onclick=()=>{if(cur!==A||asmLocked(A))return;delete A.ckOk[b.dataset.ckun];if(!Object.keys(A.ckOk).length)delete A.ckOk;A.updatedAt=Date.now();saveDB();ckRefresh();ckPanel();const d=document.querySelector("#ov .ckacc");if(d)d.open=true});
  ov.querySelectorAll("[data-ckfix]").forEach(b=>b.onclick=()=>{const f=L[+b.dataset.ckfix].fix;if(cur!==A){closeDlg();return}
    if(f.rep){closeDlg();setTimeout(()=>rpPanel(f.rep),60);return}
    if(f.use){const a=asmFind(f.use),x=A.tools[f.i];closeDlg();if(a&&x){x.asm=a.code;x.asmAuto=0;rowFill(f.i,a.tool,ASMF,"asm",a.code)}setTimeout(ckBtnDraw,400);return}
    if(f.upd){const a=asmFind(f.upd),x=A.tools[f.i];closeDlg();if(a&&x)asmUpdateFrom(a,x);setTimeout(ckBtnDraw,400)}})}

/* ---- the settings window: every column, two boxes each ---- */
function ckSettings(){if(!cur)return;const A=cur,can2=hasRight("layouts")||hasRight("colStyle")||ROLE==="admin";let R=JSON.parse(JSON.stringify(ckRules()));
  const here=ckVisK(A),vis=[...new Set([...here,"type","diameter","ra","insert","ls","oal","z","holder","code","corrH","corrD","asm",...R.tool,...R.sameOff])],artK=CK_ART.filter(k=>$("#a-"+k)||R.art.includes(k));
  const box=(g,k,on,dis)=>`<input type="checkbox" data-cs="${g}" data-k="${esc(k)}" ${on?"checked":""} ${dis||!can2?"disabled":""}>`;
  const draw=()=>`<p class="note" style="margin:0 0 10px">${esc(t("ckSetIntro"))}</p>${can2?"":`<p class="warnline">${esc(t("ckNoRight"))}</p>`}
    <div class="cksg"><h4>${esc(t("ckSetArt"))}</h4><table class="ckst"><thead><tr><th></th><th>${esc(t("ckFillH"))}</th></tr></thead><tbody>${artK.map(k=>`<tr><td>${esc(ckArtLab(k))}</td><td>${box("art",k,R.art.includes(k))}</td></tr>`).join("")}</tbody></table></div>
    <div class="cksg"><h4>${esc(t("ckSetTools"))}</h4><table class="ckst"><thead><tr><th></th><th>${esc(t("ckFillH"))}</th><th>${esc(t("ckSameH"))}</th></tr></thead><tbody>${vis.map(k=>`<tr class="${here.includes(k)?"":"ckoff"}"><td>${esc(rpLab(k))}${here.includes(k)?"":` <span class="dim">· ${esc(t("ckNotHere"))}</span>`}</td><td>${box("tool",k,R.tool.includes(k))}</td><td>${ckPerOp(k)?`<span class="dim">${esc(t("ckSameNA"))}</span>`:box("same",k,!R.sameOff.includes(k))}</td></tr>`).join("")}</tbody></table></div>
    <div class="cksg"><h4>${esc(t("ckSetOther"))}</h4>${Object.entries(t("ckOth")).map(([k,l])=>`<label class="chk">${box("off",k,!R.off.includes(k))} ${esc(l)}</label>`).join("")}</div>`;
  const ov=dialog(esc(t("ckSetT")),draw(),`${can2?`<button class="btn ghost" id="cs-def">${esc(t("ckSetDef"))}</button><button class="btn ghost" id="cs-all">${esc(t("ckSetAll"))}</button>`:""}<span class="sp"></span><button class="btn ghost" id="cs-no">${esc(t("cancel"))}</button>${can2?`<button class="btn red" id="cs-ok">${esc(t("ckSave"))}</button>`:""}`);
  ov.querySelector(".dlg").classList.add("wide");ov.querySelector(".dlg").style.width="min(720px,96vw)";
  const read=()=>{const q=g=>[...ov.querySelectorAll(`[data-cs="${g}"]`)];
    R.art=[...R.art.filter(k=>!artK.includes(k)),...q("art").filter(i=>i.checked).map(i=>i.dataset.k)];
    R.tool=[...R.tool.filter(k=>!vis.includes(k)),...q("tool").filter(i=>i.checked).map(i=>i.dataset.k)];
    R.sameOff=[...R.sameOff.filter(k=>!vis.includes(k)),...q("same").filter(i=>!i.checked).map(i=>i.dataset.k)];
    R.off=q("off").filter(i=>!i.checked).map(i=>i.dataset.k)};
  $("#cs-no").onclick=()=>ckPanel();
  if(can2){$("#cs-def").onclick=()=>{R=JSON.parse(JSON.stringify(CK_DEF));ov.querySelector(".bd").innerHTML=draw()};
    $("#cs-all").onclick=()=>{ov.querySelectorAll("[data-cs]").forEach(i=>{if(!i.disabled)i.checked=true})};
    $("#cs-ok").onclick=()=>{read();db.ckRules=R;ckApplyReq();saveDB();ckRefresh();toast(t("ckSaved"));ckPanel()}}}
ckApplyReq();
{const r0=render;render=function(){try{ckApplyReq()}catch(_){}return r0.apply(this,arguments)}}
