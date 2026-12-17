/* ===================== 2.32.0 · the methods side, nicer to work in: split you can drag, tidy tool bar, compact rows, codes found in the crib ===================== */
Object.assign(I18N.fr,{
  gFill:"Remplir",gOrg:"Organiser",gLay:"Mise en page",gShop:"Atelier",
  dens:"Lignes",densC:"Confortables",densD:"Compactes",densT:"Hauteur des lignes du tableau (gardée sur ce poste)",
  colsBtn2:"⚙ Colonnes et titres",
  npCell:"Pas sur le PDF ni l’Excel (case décochée au-dessus de la colonne)",
  cribN:n=>`${n}`,cribT:(n,d)=>`${n} ${pl(n,"outil du magasin correspond","outils du magasin correspondent")} (${d}) : cliquez pour choisir`,
  cribTitle:(T,d)=>`Choisir le code de ${T} · ${d}`,cribIntro:"Outils du magasin du même type et du même Ø. Le code choisi remplit la ligne (R, Z, LS…) comme si vous l’aviez tapé.",
  cribExact:"Même R",cribPick:"Choisir",cribCols:["Code","Type","Ø","R / ∠","Z","Longueur","Emplacement","Stock",""],cribNone:"Aucun outil du magasin ne correspond.",
  cribDone:(T,c)=>`${T} : code ${c}`,cribMore:n=>`Voir aussi les autres R (${n})`,colsBtn:"⚙ Colonnes et titres",cribCk:n=>`Choisir dans le magasin (${n})`,codeMiss:"Code manquant"});
Object.assign(I18N.en,{
  gFill:"Fill in",gOrg:"Organise",gLay:"Layout",gShop:"Shop floor",
  dens:"Rows",densC:"Comfortable",densD:"Compact",densT:"Height of the table rows (kept on this computer)",
  colsBtn2:"⚙ Columns and titles",
  npCell:"Not on the PDF or the Excel (box unticked above the column)",
  cribN:n=>`${n}`,cribT:(n,d)=>`${n} crib ${pl(n,"tool matches","tools match")} (${d}): click to choose`,
  cribTitle:(T,d)=>`Choose the code of ${T} · ${d}`,cribIntro:"Crib tools of the same type and Ø. The chosen code fills the line (R, Z, LS…) as if you had typed it.",
  cribExact:"Same R",cribPick:"Choose",cribCols:["Code","Type","Ø","R / ∠","Z","Length","Location","Stock",""],cribNone:"No crib tool matches.",
  cribDone:(T,c)=>`${T}: code ${c}`,cribMore:n=>`Also show the other R (${n})`,colsBtn:"⚙ Columns and titles",cribCk:n=>`Choose from the crib (${n})`,codeMiss:"Code missing"});
const lsS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}},lsG=k=>{try{return localStorage.getItem(k)}catch(_){return null}};

/* ---- 2. the tool bar under the table, in four labelled groups ---- */
function rowbarTidy(){const rb=document.querySelector("#ed .rowbar");if(!rb||rb.dataset.tidy)return;rb.dataset.tidy=1;
  const pick=(...sel)=>sel.map(s=>{const el=rb.querySelector(s);return el?(el.closest("label.laysel")||el):null}).filter(Boolean);
  const note=rb.querySelector(":scope>.note");
  const G=[["gFill",pick("#b-add","#b-impt","#b-ncimp")],["gOrg",pick("#a-sort","#b-mkasm","#b-ops")],["gLay",pick("#a-layout","#a-layoutxl","#b-cols")],["gShop",[]]];
  const used=new Set(G.flatMap(g=>g[1]));rb.querySelectorAll(":scope>.rbg").forEach(b=>[...b.children].forEach(c=>{if(!used.has(c))G[3][1].push(c)}));
  const wrap=document.createElement("div");wrap.className="rbgroups";
  G.forEach(([k,els])=>{const d=document.createElement("div");d.className="rbx";d.dataset.g=k;d.innerHTML=`<h5>${esc(t(k))}</h5><div class="rbxb"></div>`;els.forEach(e=>d.lastChild.append(e));if(els.length)wrap.append(d)});
  const den=document.createElement("div");den.className="segd";den.title=t("densT");const dn=lsG("bs.dense")==="1";
  den.innerHTML=`<span>${esc(t("dens"))}</span><button type="button" data-rowh="0" aria-pressed="${!dn}">${esc(t("densC"))}</button><button type="button" data-rowh="1" aria-pressed="${dn}">${esc(t("densD"))}</button>`;
  const lay=wrap.querySelector('[data-g="gLay"] .rbxb');if(lay)lay.append(den);
  rb.querySelectorAll(":scope>.rbg").forEach(b=>b.remove());rb.prepend(wrap);if(note)rb.append(note);
  // the operations button is already at the top of the table: no second one down here
  const bo=rb.querySelector("#b-ops");if(bo&&$("#b-ops2"))bo.hidden=true}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rowh]");if(!b)return;const on=b.dataset.rowh==="1";lsS("bs.dense",on?"1":null);
  document.querySelectorAll("[data-rowh]").forEach(x=>x.setAttribute("aria-pressed",String((x.dataset.rowh==="1")===on)));const ed=$("#ed");if(ed)ed.classList.toggle("dense",on)});

/* ---- 3. columns that will not be printed are shaded in the table ---- */
function npShade(){if(!cur)return;let st=$("#npstyle");if(!st){st=document.createElement("style");st.id="npstyle";document.head.append(st)}
  if(route.view!=="article"){st.textContent="";return}
  const ks=edCols(sheetCfg()).filter(k=>k!=="t"&&k!=="op"&&!prOn(cur,k));
  st.textContent=ks.map(k=>`#rows td[data-col="${k}"]`).join(",")+(ks.length?`{background:repeating-linear-gradient(135deg,transparent 0 7px,rgba(127,127,127,.09) 7px 9px)}`+ks.map(k=>`#rows td[data-col="${k}"] input`).join(",")+`{color:var(--soft)}`:"");
  document.querySelectorAll("#rows td[data-col]").forEach(td=>{if(ks.includes(td.dataset.col))td.title=t("npCell");else if(td.title===t("npCell"))td.removeAttribute("title")})}
document.addEventListener("change",e=>{if(e.target&&e.target.classList&&e.target.classList.contains("prck"))setTimeout(npShade,0)});

/* ---- 4. a cell too narrow for its text shows it all when you point at it ---- */
document.addEventListener("mouseover",e=>{const i=e.target;if(!i||i.tagName!=="INPUT"||!i.closest||!i.closest("#rows"))return;
  if(i.scrollWidth>i.clientWidth+1&&i.value){i.title=i.value;i.dataset.tt=1}else if(i.dataset.tt){i.removeAttribute("title");delete i.dataset.tt}});

/* ---- 5. arrows move up and down the table in the same column (boxes without a suggestion list) ---- */
document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.key!=="ArrowDown"&&e.key!=="ArrowUp"))return;
  const i=e.target;if(!i||i.tagName!=="INPUT"||i.getAttribute("list")||!i.dataset.k)return;const tr=i.closest&&i.closest("#rows tr[data-i]");if(!tr)return;
  const td=i.closest("td");if(td&&td.querySelectorAll("input[data-k]").length>1)return;
  const n=e.key==="ArrowDown"?tr.nextElementSibling:tr.previousElementSibling;const el=n&&n.querySelector(`input[data-k="${i.dataset.k}"]`);if(!el)return;e.preventDefault();el.focus();try{el.select()}catch(_){}});

/* ---- 6. an empty code: the crib tools of the same type and Ø, one click to choose ---- */
const numD=v=>{const m=String(v||"").replace(",",".").match(/\d+(?:\.\d+)?/);return m?+m[0]:null};
const normR=v=>String(v||"").toUpperCase().replace(/\s+/g,"").replace(",",".").replace(/^R0*(?=\d)/,"R").replace(/(\.\d*?)0+$/,"$1").replace(/\.$/,"");
const normTy=v=>String(v||"").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
function cribMatches(x){const cat=db.catalog||[];if(!cat.length)return[];const ty=normTy(x.type),d=numD(x.diameter);if(!ty||d==null)return[];
  const r=normR(x.ra);
  return cat.filter(c=>normTy(c.type)===ty&&numD(c.diameter)===d).map(c=>({c,ex:!!r&&normR(c.ra)===r,sk:+c.stock||0}))
    .sort((a,b)=>(b.ex-a.ex)||((b.sk>0)-(a.sk>0))||(b.sk-a.sk)||String(a.c.code).localeCompare(String(b.c.code),undefined,{numeric:true}))}
const cribBest=x=>{const L=cribMatches(x),E=L.filter(m=>m.ex);return{all:L,best:E.length?E:L}};
const cribDesc=x=>[clean(x.type),clean(x.diameter)?"Ø"+String(x.diameter).replace(/^Ø/,""):"",clean(x.ra)].filter(Boolean).join(" ");
function cribChoose(i,all){if(!cur)return;const A=cur,x=A.tools[i];if(!x)return;const B=cribBest(x),L=all?B.all:B.best,more=B.all.length-L.length,T=normT(x.t)||`L${i+1}`;const H=t("cribCols");
  const ov=dialog(esc(t("cribTitle",T,cribDesc(x))),L.length?`<p class="note" style="margin:0 0 10px">${esc(t("cribIntro"))}</p><div class="tw"><table class="cribt"><thead><tr>${H.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${L.map(({c,ex,sk})=>{const ss=stockState(c);
    return`<tr data-code="${esc(c.code)}"><td><b class="m">${esc(c.code)}</b>${ex?` <span class="cribex">${esc(t("cribExact"))}</span>`:""}</td><td>${esc(c.type||"")}</td><td class="m">${esc(c.diameter||"")}</td><td class="m">${esc(c.ra||"")}</td><td class="m">${esc(c.z||"")}</td><td class="m">${esc(c.reach||c.cutLength||c.oal||"")}</td><td>${esc(c.location||"")}</td><td><span class="cribsk s-${ss}">${sk}</span></td><td><button type="button" class="btn sm" data-cribpick="${esc(c.code)}">${esc(t("cribPick"))}</button></td></tr>`}).join("")}</tbody></table></div>${more>0?`<button type="button" class="btn sm ghost cribmore" id="crib-all">${esc(t("cribMore",more))}</button>`:""}`:`<p>${esc(t("cribNone"))}</p>`,
    `<button class="btn ghost" id="crib-no">${esc(t("cancel"))}</button>`);
  ov.querySelector(".dlg").classList.add("wide");$("#crib-no").onclick=()=>closeDlg();if($("#crib-all"))$("#crib-all").onclick=()=>cribChoose(i,true);
  ov.querySelector(".bd").addEventListener("click",e=>{const b=e.target.closest("[data-cribpick]")||e.target.closest("tr[data-code]");if(!b)return;const code=b.dataset.cribpick||b.dataset.code;closeDlg();if(cur!==A)return;
    const el=document.querySelector(`#rows tr[data-i="${i}"] input[data-k="code"]`);
    if(el){el.focus();el.value=code;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));el.blur()}else{A.tools[i].code=code;edited();renderRows()}
    toast(t("cribDone",T,code));const tr=document.querySelector(`#rows tr[data-i="${i}"]`);if(tr){tr.scrollIntoView({block:"center",behavior:"smooth"});tr.classList.remove("ckflash");void tr.offsetWidth;tr.classList.add("ckflash")}})}
function cribBadges(){if(!cur||route.view!=="article")return;const lk=asmLocked(cur);
  document.querySelectorAll("#rows tr[data-i]").forEach(tr=>{const i=+tr.dataset.i,x=cur.tools[i],td=tr.querySelector('td[data-col="code"]');if(!td)return;let b=td.querySelector(".cribbtn");
    const inp=td.querySelector('input[data-k="code"]');if(inp){if(!clean(inp.value)&&realTools([x||{}]).length)inp.title=t("codeMiss");else if(inp.title===t("codeMiss"))inp.removeAttribute("title")}
    const L=!lk&&x&&!clean(x.code)?cribBest(x).best:[];
    if(!L.length){if(b)b.remove();td.classList.remove("hascrib");return}
    if(!b){b=document.createElement("button");b.type="button";b.className="cribbtn";b.tabIndex=-1;td.append(b)}
    b.dataset.i=i;b.innerHTML=`<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.4 10.4 14 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>${L.length}`;
    b.title=t("cribT",L.length,cribDesc(x));b.setAttribute("aria-label",b.title);td.classList.add("hascrib")})}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".cribbtn");if(!b)return;e.preventDefault();e.stopPropagation();flushEditor();cribChoose(+b.dataset.i)},true);
let CRT=null;const cribLater=()=>{clearTimeout(CRT);CRT=setTimeout(()=>{try{cribBadges()}catch(e){console.error(e)}},450)};
// in "Vérifier la fiche": a missing code with crib matches gets a button to choose
{const k0=ckIssues;ckIssues=function(art){const L=k0.apply(this,arguments);try{L.forEach(x=>{const g=x.go;if(!g||g.i==null||x.fix)return;const tl=art.tools[g.i];if(!tl||clean(tl.code)||g.k!=="code"&&!String(x.txt).includes(colLabel("code")))return;const n=cribBest(tl).best.length;if(n)x.crib={i:g.i,n}})}catch(_){}return L}}
{const p0=ckPanel;ckPanel=function(){const r=p0.apply(this,arguments);try{if(!cur||asmLocked(cur))return r;const L=ckIssues(cur);
  document.querySelectorAll("#ov [data-ckgo]").forEach(b=>{const x=L[+b.dataset.ckgo];if(!x||!x.crib)return;const c=document.createElement("button");c.type="button";c.className="btn sm";c.textContent=t("cribCk",x.crib.n);
    c.onclick=()=>{closeDlg();cribChoose(x.crib.i)};b.before(c)})}catch(e){console.error(e)}return r}}

/* ---- a validated sheet: the operations columns cannot be switched (that changes what is printed) ---- */
window.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#b-ops2,#b-ops");if(!b||!cur||!asmLocked(cur))return;e.preventDefault();e.stopImmediatePropagation();toast(t("rpLocked"))},true);
/* ---- wiring ---- */
{const e0=renderEditor;renderEditor=function(){const r=e0.apply(this,arguments);try{const ed=$("#ed");if(ed)ed.classList.toggle("dense",lsG("bs.dense")==="1");rowbarTidy();npShade();cribBadges();if(asmLocked(cur))["#b-ops2","#b-ops"].forEach(q=>{const o=$(q);if(o){o.disabled=true;o.title=t("rpLocked")}})}catch(e){console.error(e)}return r}}
{const r0=renderRows;renderRows=function(){const r=r0.apply(this,arguments);try{npShade();cribBadges()}catch(e){console.error(e)}return r}}
{const e0=edited;edited=function(){const r=e0.apply(this,arguments);cribLater();return r}}
