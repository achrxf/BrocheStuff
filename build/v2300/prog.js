/* ===================== 2.30.0 · reading several CNC programs into one sheet: clear, in order, nothing lost ===================== */
Object.assign(I18N.fr,{rpT:"Lire des programmes CN",rpPick:"Choisir les programmes…",rpIntro:n=>`${n} ${pl(n,"programme","programmes")}. Chaque changement d’outil devient une ligne, dans l’ordre des programmes.`,
  rpProgs:"Ordre des programmes",rpCalls:n=>`${n} ${pl(n,"changement","changements")} d’outil`,rpUp:"Monter",rpDown:"Descendre",rpDel:"Ne pas lire",
  rpModeAdd:"Ajouter à la fiche",rpModeAddP:"Les lignes déjà là restent. Un programme déjà lu dans la fiche est remplacé à sa place (relire après une modif) ; un nouveau programme va à la suite.",
  rpModeRep:"Refaire la fiche depuis ces programmes",rpModeRepP:"La fiche suit exactement les programmes. Ce que vous aviez tapé pour un T (porte-outil, LS, code…) est gardé.",rpKeep:"Garder à la fin les outils de la fiche qui ne sont dans aucun programme",
  rpSum:(o,n,c)=>`${o} ${pl(o,"opération","opérations")} · ${n} ${pl(n,"outil différent","outils différents")}${c?` · ${c} ${pl(c,"conflit","conflits")}`:""}`,
  rpColP:"Prog.",rpColOp:"Opération",rpColTool:"Outil",rpColState:"",rpNew:"nouvel outil",rpRep:i=>`même outil que la ligne ${i}`,rpSheet:"infos de la fiche",rpKept:"gardé (pas dans les programmes)",rpOld:"déjà dans la fiche",
  rpConf:(T,a,b)=>`${T} : autre outil (${a} ≠ ${b})`,rpConfP:"Même numéro T, mais pas le même outil : un des deux est à corriger (point rouge sur la fiche).",
  rpGo:"Lire dans la fiche",rpDone:(n,p)=>`${n} ${pl(n,"ligne","lignes")} depuis ${p} ${pl(p,"programme","programmes")}`,rpUndo:"Annuler",rpUndone:"Fiche remise comme avant",rpNoTool:"Aucun changement d’outil trouvé dans ce fichier.",rpNotNC:n=>`${n} n’est pas un programme CN : utilisez « Importer » pour un tableau.`,
  rpLegend:"Programmes",rpLegT:"Cliquez pour voir ses lignes",rpLocked:"Fiche validée : faites un nouvel indice pour la changer.",rpH:L=>`Programmes lus : ${L}`,sortSeq:"Ordre des opérations (programmes)"});
Object.assign(I18N.en,{rpT:"Read CNC programs",rpPick:"Choose the programs…",rpIntro:n=>`${n} ${pl(n,"program","programs")}. Every tool change becomes a line, in the order of the programs.`,
  rpProgs:"Order of the programs",rpCalls:n=>`${n} tool ${pl(n,"change","changes")}`,rpUp:"Up",rpDown:"Down",rpDel:"Don't read",
  rpModeAdd:"Add to the sheet",rpModeAddP:"Lines already there stay. A program already read into the sheet is replaced in place (read again after a change); a new program goes after.",
  rpModeRep:"Rebuild the sheet from these programs",rpModeRepP:"The sheet follows the programs exactly. What you typed for a T (holder, LS, code…) is kept.",rpKeep:"Keep at the end the sheet's tools that are in no program",
  rpSum:(o,n,c)=>`${o} ${pl(o,"operation","operations")} · ${n} different ${pl(n,"tool","tools")}${c?` · ${c} ${pl(c,"conflict","conflicts")}`:""}`,
  rpColP:"Prog.",rpColOp:"Operation",rpColTool:"Tool",rpColState:"",rpNew:"new tool",rpRep:i=>`same tool as line ${i}`,rpSheet:"sheet's info",rpKept:"kept (in no program)",rpOld:"already in the sheet",
  rpConf:(T,a,b)=>`${T}: another tool (${a} ≠ ${b})`,rpConfP:"Same T number but not the same tool: one of them needs fixing (red dot on the sheet).",
  rpGo:"Read into the sheet",rpDone:(n,p)=>`${n} ${pl(n,"line","lines")} from ${p} ${pl(p,"program","programs")}`,rpUndo:"Undo",rpUndone:"Sheet put back as it was",rpNoTool:"No tool change found in this file.",rpNotNC:n=>`${n} is not a CNC program: use “Import” for a table.`,
  rpLegend:"Programs",rpLegT:"Click to see its lines",rpLocked:"Validated sheet: make a new index to change it.",rpH:L=>`Programs read: ${L}`,sortSeq:"Order of operations (programs)"});
I18N.fr.sortBy={seq:I18N.fr.sortSeq,...I18N.fr.sortBy};I18N.en.sortBy={seq:I18N.en.sortSeq,...I18N.en.sortBy};
SORTK.seq=x=>typeof x.seq==="number"?x.seq:null;

/* ---- the reader: a comment just before a tool change names that operation; Ø / M / R from the tool description ---- */
{const p0=parseNC;parseNC=function(text,fname){
  // a comment whose next code line is a tool change belongs to that change (not to the tool before)
  const L=String(text||"").replace(/\r/g,"").split("\n"),isCall=s=>{const c=s.replace(/\([^)]*\)/g," ").replace(/;.*$/,"").toUpperCase();return/TOOL CALL\s+\d/.test(c)||(/(?:^|[^A-Z])T\s*\d{1,4}(?!\d)/.test(c)&&/(?:^|[^A-Z])M0*6(?![\d.])/.test(c))||/(?:^|[^A-Z])M0*6(?![\d.])/.test(c)&&/(?:^|[^A-Z])T\s*\d/.test(c)};
  const onlyCmt=s=>{const c=s.trim();return!!c&&(/^\(.*\)$/.test(c)||/^(?:N?\d+\s*)?;/.test(c))};
  const hdrC=s=>/^\s*(?:N?\d+\s*)?[(;]\s*(?:T\s*\d|TOOL\b)/i.test(s);
  const out=[];for(let i=0;i<L.length;i++){const s=L[i];if(onlyCmt(s)&&!hdrC(s)){let j=i+1;while(j<L.length&&!L[j].trim())j++;if(j<L.length&&isCall(L[j])){out.push("\u0000OPNEXT\u0000"+s);continue}}out.push(s)}
  // lines marked OPNEXT: give their text to the next call as its operation, never as the previous tool's description
  const marked=out.map(s=>s.startsWith("\u0000OPNEXT\u0000")?s.slice(8):s);const opAt=new Map();let pend=null,ci=0;
  out.forEach(s=>{if(s.startsWith("\u0000OPNEXT\u0000")){const c=s.slice(8).replace(/^\s*(?:N?\d+\s*)?[;(]\s*/,"").replace(/\)\s*$/,"").trim();if(typeof ncOp==="function"&&ncOp(c))pend=ncOp(c);else if(c&&c.length<=70&&!/^\s*T\s*\d/i.test(c))pend=c.replace(/\s+/g," ");return}if(isCall(s)){opAt.set(ci,pend);pend=null;ci++}});
  const cleaned=out.map(s=>s.startsWith("\u0000OPNEXT\u0000")?"":s).join("\n");
  const r=p0.call(this,cleaned,fname);
  // put the operation names back on each call, in order
  if(r&&Array.isArray(r.seqTools))r.seqTools.forEach((x,idx)=>{if(idx<ci){const o=opAt.get(idx);if(o)x.op=o}});
  // Ø, M (taps) and R from the tool's description in the header, when the first pass missed them
  const hdr=new Map();L.forEach(s=>{[...s.matchAll(/\(([^)]*)\)/g)].forEach(m=>{const mm=m[1].match(/^\s*T\s*(\d{1,4})\b\s*[-|:=]?\s*(.*)$/i);if(mm&&mm[2]){const k="T"+String(parseInt(mm[1],10)).padStart(2,"0");if(!hdr.has(k))hdr.set(k,mm[2])}})});
  const fix=x=>{const d=hdr.get(x.t);if(!d)return x;const T=" "+d.toUpperCase().replace(/\|\s*[HD]\s*\d+\s*(?=\||$)/g," ").replace(/\s+/g," ")+" ";
    if(!clean(x.diameter)){const tap=/TAP|TARAUD|THREAD/.test(T)&&T.match(/\bM\s*(\d+(?:[.,]\d+)?)\b/);const m=tap?null:(T.match(/(?:^|[\s|(])(?:D|Ø|DIA\.?)\s*=?\s*(\d+(?:[.,]\d+)?)(?![\d.])/));if(tap)x.diameter=tap[1].replace(",",".");else if(m)x.diameter=m[1].replace(",",".")}
    if(!clean(x.ra)){const r=T.match(/(?:^|[\s|(])C?R\s*=?\s*(\d*[.,]?\d+)(?![\d.])/);const a=T.match(/(\d{2,3}(?:[.,]\d)?)\s*(?:°|DEG)/);if(r)x.ra="R"+r[1].replace(",",".");else if(a)x.ra=a[1].replace(",",".")+"°"}return x};
  if(r){(r.tools||[]).forEach(fix);(r.seqTools||[]).forEach(fix)}
  return r}}

/* ---- what goes into the sheet ---- */
const rpTool=x=>[clean(x.type),clean(x.diameter)?"Ø"+clean(x.diameter):"",clean(x.ra)].filter(Boolean).join(" ");
// the same tool? type and Ø must not disagree when both are written
function rpSame(a,b){const ta=cmpV("type",a.type),tb=cmpV("type",b.type),da=cmpV("diameter",a.diameter),dbb=cmpV("diameter",b.diameter);return!(ta&&tb&&ta!==tb)&&!(da&&dbb&&da!==dbb)}
function rpPlan(art,progs,mode,keep){const have=realTools(art.tools),byT=new Map();
  have.forEach(x=>{const k=normT(x.t);if(!k)return;const f=ASMF.filter(f=>clean(x[f])).length;const o=byT.get(k);if(!o||f>o.f)byT.set(k,{x,f})});
  const newNames=new Set(progs.map(p=>p.name));const lines=[];
  progs.forEach((p,pi)=>{p.r.seqTools.forEach((y,j)=>{const k=normT(y.t),src=byT.get(k);let line,st;
    if(src&&rpSame(src.x,y)){line=JSON.parse(JSON.stringify(src.x));Object.keys(y).forEach(f=>{if(f==="t"||f==="op")return;if(!clean(line[f])&&clean(y[f]))line[f]=y[f]});st="sheet"}
    else{line={...y};st=src?"conf":"new";if(src)line._was=rpTool(src.x)}
    delete line.asmAuto;line.op=clean(y.op)||"";if(!line.op)delete line.op;line.prog=p.name;line.seq=(pi+1)*1000+j;line._st=st;lines.push(line)})});
  let out;
  if(mode==="rep"){out=[...lines];if(keep){const used=new Set(lines.map(x=>normT(x.t)));have.filter(x=>!used.has(normT(x.t))).forEach(x=>out.push({...JSON.parse(JSON.stringify(x)),_st:"kept"}))}}
  else{// add: lines of programs read again replace their old lines in place; new programs go after
    out=[];const placed=new Set();have.forEach(x=>{if(x.prog&&newNames.has(x.prog)){if(!placed.has(x.prog)){placed.add(x.prog);lines.filter(l=>l.prog===x.prog).forEach(l=>out.push(l))}}else out.push({...JSON.parse(JSON.stringify(x)),_st:"old"})});
    progs.forEach(p=>{if(!placed.has(p.name))lines.filter(l=>l.prog===p.name).forEach(l=>out.push(l))})}
  // repeats: the same T further down is an operation of a tool already listed
  const first=new Map();out.forEach((x,i)=>{const k=normT(x.t);if(!k)return;if(first.has(k)){const f=first.get(k);if(x._st!=="old"&&x._st!=="kept"){if(rpSame(out[f],x)){x._rep=f+1}else{x._st="conf";x._was=x._was||rpTool(out[f])}}}else first.set(k,i)});
  return out}
function rpProgsOf(art){const L=[];realTools(art.tools).forEach(x=>{if(x.prog&&!L.includes(x.prog))L.push(x.prog)});return L}

/* ---- the window ---- */
async function readProgramsInto(files){if(!cur)return;if(asmLocked(cur)){toast(t("rpLocked"));return}
  const progs=[],bad=[];for(const f of files){try{const txt=await ncText(f);if(!looksNC(txt)){bad.push(f.name);continue}const r=parseNC(txt,f.name);if(!r||!r.seqTools||!r.seqTools.length){bad.push(f.name);continue}progs.push({f,r,name:clean(r.program)||clean(r.name)||f.name})}catch(e){bad.push(f.name)}}
  if(bad.length&&!progs.length){toast(files.length===1?t("rpNotNC",bad[0]):t("rpNoTool"));return}
  rpWindow(progs,bad)}
function rpWindow(progs,bad){const A=cur;if(!A)return;if(asmLocked(A)){toast(t("rpLocked"));return}bad=bad||[];
  const nat=(p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true});progs.sort((p,q)=>nat(p.name,q.name)||nat(p.f.name,q.f.name));
  // a name used twice (two files, same O number): make them distinct
  const seen=new Map();progs.forEach(p=>{const n=seen.get(p.name)||0;seen.set(p.name,n+1);if(n)p.name=p.name+" ("+(n+1)+")"});
  const filled=realTools(A.tools).length>0;let mode=filled?"add":"rep",keep=true;
  const draw=()=>{const out=rpPlan(A,progs,mode,keep),ops=out.filter(x=>x._st!=="old"&&x._st!=="kept").length,diff=new Set(out.map(x=>normT(x.t))).size,conf=out.filter(x=>x._st==="conf").length;
    const pi=n=>{const i=progs.findIndex(p=>p.name===n);return i<0?null:i+1};
    const st=(x)=>x._st==="conf"?`<span class="rps conf">⚠ ${esc(t("rpConf",normT(x.t),rpTool(x)||"?",x._was||"?"))}</span>`:x._st==="old"?`<span class="rps old">${esc(t("rpOld"))}</span>`:x._st==="kept"?`<span class="rps kept">${esc(t("rpKept"))}</span>`:x._rep?`<span class="rps rep">↻ ${esc(t("rpRep",x._rep))}</span>`:x._st==="sheet"?`<span class="rps sheet">${esc(t("rpSheet"))}</span>`:`<span class="rps new">${esc(t("rpNew"))}</span>`;
    $("#rp-list").innerHTML=progs.map((p,i)=>`<div class="rpp"><span class="pgc p${(i%6)+1}">P${i+1}</span><b>${esc(p.name)}</b><span class="dim">${esc(p.f.name)} · ${esc(t("rpCalls",p.r.seqTools.length))}</span><span class="sp"></span>
      <button type="button" class="ib" data-rpu="${i}" title="${esc(t("rpUp"))}" ${i?"":"disabled"}>↑</button><button type="button" class="ib" data-rpd="${i}" title="${esc(t("rpDown"))}" ${i<progs.length-1?"":"disabled"}>↓</button><button type="button" class="ib" data-rpx="${i}" title="${esc(t("rpDel"))}">✕</button></div>`).join("");
    $("#rp-sum").innerHTML=`${esc(t("rpSum",ops,diff,conf))}${conf?`<div class="rpcw">${esc(t("rpConfP"))}</div>`:""}`;
    $("#rp-prev").innerHTML=`<table class="rpt2"><thead><tr><th>#</th><th>${esc(t("rpColP"))}</th><th>T</th><th>${esc(t("rpColOp"))}</th><th>${esc(t("rpColTool"))}</th><th></th></tr></thead><tbody>${out.map((x,i)=>{const n=x.prog?pi(x.prog):null;
      return`<tr class="${x._st}${x._rep?" rep":""}"><td>${i+1}</td><td>${n?`<span class="pgc p${((n-1)%6)+1}">P${n}</span>`:x.prog?`<span class="pgc old">${esc(x.prog)}</span>`:""}</td><td><b>${esc(normT(x.t)||"")}</b></td><td>${esc(x.op||"")}</td><td>${esc(rpTool(x))}</td><td>${st(x)}</td></tr>`}).join("")}</tbody></table>`;
    $("#rp-keep").closest("label").hidden=mode!=="rep"||!filled;
    document.querySelectorAll("#ov [data-rpm]").forEach(b=>b.classList.toggle("on",b.dataset.rpm===mode));
    $("#rp-go").disabled=!progs.length};
  dialog(esc(t("rpT")),`<p class="note" style="margin:0 0 10px">${esc(t("rpIntro",progs.length))}${bad.length?` <span class="warnline">${esc(bad.join(", "))} : ${esc(t("rpNoTool"))}</span>`:""}</p>
    <div class="rph">${esc(t("rpProgs"))}</div><div id="rp-list" class="rpl"></div>
    ${filled?`<div class="rpmodes"><button type="button" data-rpm="add"><b>${esc(t("rpModeAdd"))}</b><span>${esc(t("rpModeAddP"))}</span></button><button type="button" data-rpm="rep"><b>${esc(t("rpModeRep"))}</b><span>${esc(t("rpModeRepP"))}</span></button></div>`:""}
    <label class="chk" style="margin:6px 0"><input type="checkbox" id="rp-keep" checked> ${esc(t("rpKeep"))}</label>
    <div id="rp-sum" class="rpsum"></div><div id="rp-prev" class="rpprev"></div>`,
    `<button class="btn ghost" id="rp-no">${esc(t("cancel"))}</button><button class="btn red" id="rp-go">${esc(t("rpGo"))}</button>`);
  const ov=$("#ov"),dl=ov.querySelector(".dlg");dl.classList.add("wide");dl.style.width="min(980px,96vw)";
  ov.addEventListener("click",e=>{const u=e.target.closest("[data-rpu]"),d=e.target.closest("[data-rpd]"),x=e.target.closest("[data-rpx]"),m=e.target.closest("[data-rpm]");
    if(u){const i=+u.dataset.rpu;[progs[i-1],progs[i]]=[progs[i],progs[i-1]];draw()}else if(d){const i=+d.dataset.rpd;[progs[i+1],progs[i]]=[progs[i],progs[i+1]];draw()}
    else if(x){progs.splice(+x.dataset.rpx,1);draw()}else if(m){mode=m.dataset.rpm;draw()}});
  $("#rp-keep").onchange=e=>{keep=e.target.checked;draw()};$("#rp-no").onclick=closeDlg;
  $("#rp-go").onclick=()=>{if(cur!==A){closeDlg();return}flushEditor();const before=JSON.parse(JSON.stringify(A.tools)),out=rpPlan(A,progs,mode,keep);
    A.tools=out.map(x=>{const y={...x};delete y._st;delete y._rep;delete y._was;try{if(typeof upOn==="function"&&upOn())upTool(y)}catch(_){}return y});if(!A.tools.length)A.tools=[{t:"T01"}];
    const pr=progs[0]&&progs[0].r;if(pr&&!clean(A.article.program))A.article.program=progs.map(p=>p.name).join(", ");
    addHist(A,"import",{src:t("rpH",progs.map(p=>p.name).join(", "))});closeDlg();edited();try{refreshCols(A)}catch(_){}renderEditor(A);try{asmLater()}catch(_){}
    toast(t("rpDone",out.filter(x=>x._st!=="old"&&x._st!=="kept").length,progs.length),{label:t("rpUndo"),fn:()=>{if(!db.articles.includes(A))return;A.tools=before;edited();if(cur===A)renderEditor(A);toast(t("rpUndone"))}})};
  draw()}
// the button: several programs at once; a table file still goes to the normal import
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("#b-ncimp");if(!b||!cur)return;e.stopImmediatePropagation();e.preventDefault();
  if(!hasRight("import")){toast(t("noRight"));return}const files=await pickFiles(XLS_ACCEPT);if(!files.length)return;
  if(files.length===1&&/\.(xlsx|xls|xlsm|xlsb|ods|csv|pdf|json)$/i.test(files[0].name)){let sheets;try{sheets=await readTable(files[0])}catch(err){toast(t("impFail"));return}
    sheets.forEach(s=>{if(!s.art){const h=findHeader(s.rows,TOOLF);s.art={article:h.row>0?readBlock(s.rows,h.row):{}}}});if(!sheets.length){toast(t("impEmpty"));return}importDialog("tools",{},files[0].name,sheets);return}
  readProgramsInto(files)},true);
// a program file given to "Import" goes to the same window
{const d0=importDialog;importDialog=function(kind,ctx,fname,sheets){try{const s=sheets&&sheets.find(x=>x.nc&&x.nc.seqTools&&x.nc.seqTools.length);
  if(kind==="tools"&&ctx&&!ctx.plan&&s&&cur&&route.view==="article"){rpWindow([{f:{name:fname},r:s.nc,name:clean(s.nc.program)||clean(s.nc.name)||fname}],[]);return}}catch(e){console.error(e)}return d0.apply(this,arguments)}}

/* ---- in the sheet: which program each line comes from ---- */
function rpChips(){if(!cur)return;const P=rpProgsOf(cur),host=$("#rows");if(!host)return;
  host.querySelectorAll("tr[data-i]").forEach(tr=>{const x=cur.tools[+tr.dataset.i];const td=tr.querySelector('input[data-k="t"]')?.closest("td");if(!td)return;let c=td.querySelector(".pgc");
    if(!x||!x.prog||P.length<1){if(c)c.remove();return}const n=P.indexOf(x.prog)+1;if(!c){c=document.createElement("span");td.append(c)}c.className=`pgc p${((n-1)%6)+1}`;c.textContent="P"+n;c.title=x.prog+(x.op?" · "+x.op:"");tr.dataset.prog=x.prog});
  let lg=$("#pglegend");const hd=$("#count");if(!P.length){if(lg)lg.remove();return}if(!lg&&hd){lg=document.createElement("div");lg.id="pglegend";lg.className="pglegend";const sec=hd.closest("section")||hd.parentElement;(sec.querySelector(".tdwrap,.tw")||hd.parentElement).before(lg)}
  if(lg)lg.innerHTML=`<span class="dim">${esc(t("rpLegend"))}</span>${P.map((p,i)=>`<button type="button" class="pgl" data-pgl="${esc(p)}" title="${esc(t("rpLegT"))}"><span class="pgc p${(i%6)+1}">P${i+1}</span>${esc(p)} <i>${realTools(cur.tools).filter(x=>x.prog===p).length}</i></button>`).join("")}`}
{const r0=renderRows;renderRows=function(){const r=r0.apply(this,arguments);try{rpChips()}catch(e){console.error(e)}return r}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pgl]");if(!b)return;const p=b.dataset.pgl,on=!b.classList.contains("on");document.querySelectorAll("[data-pgl]").forEach(x=>x.classList.toggle("on",on&&x===b));
  document.querySelectorAll("#rows tr[data-i]").forEach(tr=>tr.classList.toggle("pgdim",on&&tr.dataset.prog!==p));const f=on&&document.querySelector(`#rows tr[data-prog="${CSS.escape(p)}"]`);if(f)f.scrollIntoView({behavior:"smooth",block:"center"})});
// the Excel names the program of each operation when the sheet has several
{const x0=xlRowsOf;xlRowsOf=function(art){const L=x0.apply(this,arguments);try{if(rpProgsOf(art).length>1)return L.map(x=>x._total||!x.prog?x:{...x,op:[x.prog,clean(x.op)].filter(Boolean).join(" · ")})}catch(_){}return L}}
// the PDF: one line per tool, the programs it is used in
