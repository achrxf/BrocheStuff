/* ===================== 2.28.4 · phase time and article time can be printed in the header ===================== */
Object.assign(I18N.fr,{ptime:"Temps de la phase",ttime:"Temps total de l’article",ppBox:"Imprimer sur la fiche",ppT:"Coché : imprimé en haut de toutes les fiches (PDF et Excel), à côté de la matière",ppLay:"imprimé par la mise en page"});
Object.assign(I18N.en,{ptime:"Phase time",ttime:"Total article time",ppBox:"Print on the sheet",ppT:"Ticked: printed at the top of every sheet (PDF and Excel), next to the material",ppLay:"printed by the layout"});
INFOK.push("ptime","ttime");
// printed when the tick under the box is on (for every sheet), or when a layout asks for it (Columns → Header)
const ppOn=k=>!!(db&&db.prTimes&&db.prTimes[k]);
function ppCols(c){if(!c||!c.opt)return c;const add=["ptime","ttime"].filter(k=>ppOn(k)&&!c.opt.info.includes(k));if(!add.length)return c;return{...c,opt:{...c.opt,info:INFOK.filter(k=>c.opt.info.includes(k)||add.includes(k))}}}
// what is printed: the time typed, or else the sum
{const s0=sheetData;sheetData=function(art){const d=s0.apply(this,arguments);try{d.article={...d.article,ptime:phaseTimeOf(art)||"",ttime:(artTime(art)||{}).v||phasesSum(art)||""};d.cols=ppCols(d.cols)}catch(_){}return d}}
{const x0=xlData;xlData=function(art){const d=x0.apply(this,arguments);try{d.cols=ppCols(d.cols)}catch(_){}return d}}
// under each box: a tick to print it
function ppDraw(){if(!cur)return;let info=[];try{info=cfgOf(cur).opt.info||[]}catch(_){}
  [["a-ptime","ptime"],["a-ttime","ttime"]].forEach(([id,k])=>{const el=$("#"+id);if(!el)return;const lab=el.closest("label");let p=lab.parentElement.querySelector(`.pprow[data-pp="${k}"]`);
    if(!p){p=document.createElement("label");p.className="pprow chk";p.dataset.pp=k;lab.parentElement.append(p)}const byLay=info.includes(k);
    p.title=t("ppT");p.innerHTML=`<input type="checkbox" data-ppk="${k}" ${byLay||ppOn(k)?"checked":""} ${byLay||!hasRight("layouts")?"disabled":""}> 🖨 ${esc(t("ppBox"))}${byLay?` <span class="dim">(${esc(t("ppLay"))})</span>`:""}`})}
{const r0=ptBox;ptBox=function(){r0.apply(this,arguments);try{ppDraw()}catch(e){console.error(e)}}}
document.addEventListener("change",e=>{const i=e.target;if(!i||!i.matches||!i.matches("input[data-ppk]"))return;db.prTimes=db.prTimes||{};db.prTimes[i.dataset.ppk]=i.checked;saveDB();try{pvLastKey="";schedulePreview(30)}catch(_){}});
