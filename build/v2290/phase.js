/* ===================== 2.29.0 · phases on the same machine share one sheet ===================== */
Object.assign(I18N.fr,{newPhaseP:"Sur une autre machine, la phase a sa propre fiche outils. Sur une machine qui a déjà une fiche pour cet article, la phase rejoint cette fiche.",phSameM:(m)=>`Cette machine (${m}) a déjà une fiche pour cet article : la phase y est ajoutée, avec les mêmes outils (pas de répétition sur le PDF).`,phSep:"Faire une fiche séparée quand même",
  phAdded:(p,m)=>`Phase ${p} ajoutée à la fiche ${m}`,hPhAdd:p=>`Phase ${p} ajoutée à cette fiche`,
  mgT:"Une fiche par machine",mgP:n=>`${n} ${pl(n,"article a","articles ont")} plusieurs phases sur la même machine, chacune dans sa fiche. Fusionnées, chaque machine n’a qu’une fiche par article : les phases sont notées ensemble (ex. 10, 20), les outils ne se répètent pas sur le PDF, et l’Excel garde chaque opération avec sa phase.`,
  mgVal:"validée : la fiche fusionnée sera à revalider",mgGo:"Fusionner",mgLater:"Plus tard",mgDone:n=>`${n} ${pl(n,"fiche fusionnée","fiches fusionnées")}`,mgUndo:"Annuler",mgUndone:"Fiches remises comme avant",
  mgBanner:(p,m)=>`La phase ${p} est aussi sur ${m}, dans une autre fiche.`,mgBannerGo:"Fusionner en une fiche",hMerge:L=>`Phases fusionnées dans cette fiche : ${L}`,mgConflict:n=>`${n} ${pl(n,"numéro T sert","numéros T servent")} à deux outils différents : à vérifier (point rouge).`});
Object.assign(I18N.en,{newPhaseP:"On another machine, the phase gets its own tool sheet. On a machine that already has a sheet for this article, the phase joins that sheet.",phSameM:(m)=>`This machine (${m}) already has a sheet for this article: the phase is added to it, with the same tools (no repeats on the PDF).`,phSep:"Make a separate sheet anyway",
  phAdded:(p,m)=>`Phase ${p} added to the ${m} sheet`,hPhAdd:p=>`Phase ${p} added to this sheet`,
  mgT:"One sheet per machine",mgP:n=>`${n} ${pl(n,"article has","articles have")} several phases on the same machine, each in its own sheet. Merged, each machine has one sheet per article: the phases are written together (e.g. 10, 20), tools don't repeat on the PDF, and the Excel keeps every operation with its phase.`,
  mgVal:"validated: the merged sheet will need validating again",mgGo:"Merge",mgLater:"Later",mgDone:n=>`${n} ${pl(n,"sheet","sheets")} merged`,mgUndo:"Undo",mgUndone:"Sheets put back as they were",
  mgBanner:(p,m)=>`Phase ${p} is also on ${m}, in another sheet.`,mgBannerGo:"Merge into one sheet",hMerge:L=>`Phases merged into this sheet: ${L}`,mgConflict:n=>`${n} T ${pl(n,"number is","numbers are")} used for two different tools: to check (red dot).`});
// a sheet can hold several phases: "10, 20"
const phList=a=>clean(a&&a.article&&a.article.phase).split(/\s*[,;\/·+]\s*|\s+/).filter(Boolean);
const phJoin=L=>[...new Set(L)].sort((p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true})).join(", ");
// the sheets of one article that sit on the same machine
function sameMachGroups(){const G=new Map();db.articles.forEach(a=>{const k=numKey(a);if(!k||!a.machineId||a.machineId==="nomachine")return;const g=k+"|"+a.machineId;if(!G.has(g))G.set(g,[]);G.get(g).push(a)});
  const nat=(p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true});return[...G.values()].filter(L=>L.length>1).map(L=>L.sort((p,q)=>nat(phList(p)[0]||"0",phList(q)[0]||"0")))}
// merge: the first phase's sheet keeps everything, the others' tools follow as operations of their phase
function mergeGroup(L){const base=L[0],others=L.slice(1),phs=phJoin(L.flatMap(a=>phList(a).length?phList(a):[]));
  const tag=(x,a)=>{const p=phList(a).join(", ");if(!p)return x;const y={...x};y.op=clean(y.op)?`Ph.${p} · ${y.op}`:`Ph.${p}`;return y};
  const many=L.some(a=>phList(a).length);let tools=realTools(base.tools).map(x=>many?tag(x,base):x);
  others.forEach(a=>{realTools(a.tools).forEach(x=>tools.push(many?tag(JSON.parse(JSON.stringify(x)),a):JSON.parse(JSON.stringify(x))))});
  const wasDone=L.some(a=>a.status==="done");
  others.forEach(a=>addHist(base,"merged",{ix:(a.article.index||"")+(phList(a).length?" · Ph."+phList(a).join(","):""),snap:snapOf(a),note:"merge"}));
  base.tools=tools.length?tools:[{t:"T01"}];if(phs)base.article.phase=phs;
  const pt=L.map(a=>clean(a.article.ptime)).filter(Boolean);if(pt.length>1)base.article.ptime=durSum(L.map(a=>phaseTimeOf(a)));
  if(wasDone){base.status="progress";delete base.validatedAt}
  base.updatedAt=Date.now();addHist(base,"merge",{text:t("hMerge",L.map(a=>phList(a).join(",")||"?").join(" + "))});
  db.articles=db.articles.filter(a=>!others.includes(a));return base}
function mergeDialog(groups,auto){if(!groups.length)return;const ov=dialog(esc(t("mgT")),`<p class="note" style="margin:0 0 10px">${esc(t("mgP",groups.length))}</p>
    <div class="mgl">${groups.map((L,i)=>`<label class="mgi"><input type="checkbox" data-mg="${i}" ${L.some(a=>a.status==="done")?"":"checked"}><b>${esc(L[0].article.number)}</b><span class="mtag">${esc(mShort(M(L[0].machineId)))}</span><span>${L.map(a=>"Ph. "+(phList(a).join(", ")||"?")).join(" + ")}</span>${L.some(a=>a.status==="done")?`<em>${esc(t("mgVal"))}</em>`:""}</label>`).join("")}</div>`,
    `<button class="btn ghost" id="mg-no">${esc(t("mgLater"))}</button><button class="btn red" id="mg-go">${esc(t("mgGo"))}</button>`);
  $("#mg-no").onclick=()=>{closeDlg()};
  $("#mg-go").onclick=()=>{const pick=[...ov.querySelectorAll("[data-mg]:checked")].map(i=>groups[+i.dataset.mg]);if(!pick.length){closeDlg();return}
    const before=JSON.parse(JSON.stringify(db.articles));let bad=0;pick.forEach(L=>{const b=mergeGroup(L);try{rpGroups(b.tools).forEach(idx=>{if(idx.length>1&&rpState(b.tools,idx).bad.length)bad++})}catch(_){}});
    saveDB();closeDlg();try{render()}catch(_){}
    toast(t("mgDone",pick.length)+(bad?" · "+t("mgConflict",bad):""),{label:t("mgUndo"),fn:()=>{db.articles=before;saveDB();try{render()}catch(_){}toast(t("mgUndone"))}})}}
// once, after the update: offer to merge what is already there
{const b0=asmBoot;asmBoot=function(){b0.apply(this,arguments);try{if(db&&Array.isArray(db.articles)&&!db.ph290&&can("article")){db.ph290=1;saveDB();const G=sameMachGroups();if(G.length)setTimeout(()=>{if($("#ov").hidden)mergeDialog(G,true)},1400)}}catch(e){console.error(e)}}}
// on a sheet whose article has another sheet on the same machine: a line to merge it
{const r0=renderEditor;renderEditor=function(){r0.apply(this,arguments);try{const A=cur;if(!A||!can("article"))return;const L=sameMachGroups().find(g=>g.includes(A));const old=$("#mgbar");if(old)old.remove();if(!L)return;
  const o=L.filter(a=>a!==A),box=document.createElement("div");box.id="mgbar";box.className="mgbar";box.innerHTML=`<span>${esc(t("mgBanner",o.map(a=>phList(a).join(", ")||"?").join(", "),mShort(M(A.machineId))))}</span><button type="button" class="btn sm" id="mg-one">${esc(t("mgBannerGo"))}</button>`;
  const host=$(".ed .form .card")||$(".ed .form");host&&host.prepend(box);$("#mg-one").onclick=()=>mergeDialog([L])}catch(e){console.error(e)}}}
// a new phase on a machine that already has this article's sheet: it joins that sheet (unless you ask for a separate one)
phaseDialog=function(a0){
  const G=db.articles.filter(a=>clean(a.article.number).toLowerCase()===clean(a0.article.number).toLowerCase()),used=G.flatMap(phList);
  const nums=used.map(x=>parseInt(x)).filter(n=>!isNaN(n)),sug=nums.length?String((Math.max(...nums)+10)-((Math.max(...nums)+10)%10)):(G.length?"20":"10");
  dialog(esc(t("newPhaseT",a0.article.number||t("noNumber"))),`<p class="note" style="margin:0">${esc(t("newPhaseP"))}</p>
    ${!phList(a0).length&&G.length===1?`<label class="f">${esc(t("phaseFirst"))}<input id="ph-first" value="10"></label>`:""}
    <label class="f">${esc(t("phase"))}<input id="ph-n" value="${esc(sug)}"></label><label class="f">${esc(t("machine"))}<select id="ph-m">${machOpts(a0.machineId)}</select></label>
    <div id="ph-same"></div><label class="chk" id="ph-copyl"><input type="checkbox" id="ph-copy"> ${esc(t("phaseCopy"))}</label><div id="ph-warn"></div>`,
    `<button class="btn ghost" id="d-cancel">${esc(t("cancel"))}</button><button class="btn red" id="d-ok">${esc(t("newPhase"))}</button>`);
  $("#d-cancel").onclick=closeDlg;
  const sameSheet=()=>G.find(a=>a.machineId===$("#ph-m").value);
  const pw=()=>{const s=sameSheet(),sep=$("#ph-sep")&&$("#ph-sep").checked;
    if(s&&!$("#ph-sep"))$("#ph-same").innerHTML=`<p class="note mgnote">${esc(t("phSameM",mShort(M(s.machineId))))}</p><label class="chk"><input type="checkbox" id="ph-sep"> ${esc(t("phSep"))}</label>`;
    if(!s)$("#ph-same").innerHTML="";const sep2=$("#ph-sep")&&$("#ph-sep").checked;$("#ph-copyl").hidden=!!(s&&!sep2);
    if($("#ph-sep"))$("#ph-sep").onchange=pw;$("#ph-warn").innerHTML=$("#ph-copy").checked&&!(s&&!sep2)?moveWarnHTML(a0,$("#ph-m").value):""};
  $("#ph-m").onchange=()=>{$("#ph-same").innerHTML="";pw()};$("#ph-copy").onchange=pw;pw();
  $("#d-ok").onclick=()=>{const ph=clean($("#ph-n").value);if(!ph){$("#ph-n").focus();return}
    if(used.includes(ph)){toast(t("phaseUsed",ph));return}
    const f=$("#ph-first");if(f&&clean(f.value))a0.article.phase=clean(f.value);
    const s=sameSheet(),sep=$("#ph-sep")&&$("#ph-sep").checked;
    if(s&&!sep){if(asmLocked(s)){s.status="progress";delete s.validatedAt}s.article.phase=phJoin([...phList(s),ph]);addHist(s,"phase",{ph,text:t("hPhAdd",ph)});s.updatedAt=Date.now();saveDB();closeDlg();toast(t("phAdded",ph,mShort(M(s.machineId))));go(can("article")?"#a-"+s.id:"#arts");return}
    const copy=$("#ph-copy").checked,src=a0.article;
    const art={id:uid(),machineId:$("#ph-m").value,layout:a0.layout||defaultLayoutId(),article:{number:src.number,index:"A",phase:ph,designation:src.designation,reference:src.reference,material:src.material,date:today()},
      tools:copy?JSON.parse(JSON.stringify(realTools(a0.tools))):[{t:"T01"}],status:"progress",createdAt:Date.now(),updatedAt:Date.now(),fresh:true,history:[]};
    if(!art.tools.length)art.tools=[{t:"T01"}];addHist(art,"phase",{ph});db.articles.push(art);saveDB();closeDlg();toast(t("phaseMade",ph));go(can("article")?"#a-"+art.id:"#arts")}};
