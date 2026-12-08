/* ===================== 2.28.3 · one time format, no total on the PDF, phase time and article time at the top ===================== */
Object.assign(I18N.fr,{ptT:"Temps de la phase",ptH:"tapé à la main",ptAuto:v=>`Somme des outils : ${v}`,ptUse:"Reprendre la somme des outils",ptTot:"Temps total de l’article",ptTotH:"toutes les phases",
  ptTotAuto:v=>`Somme des phases : ${v}`,ptPh:(p,v)=>`Ph. ${p} : ${v}`,ptBad:"Tapez un temps comme 01:25:00 (h:min:s), 12:30 (min:s) ou 90 (minutes)",ptPhNone:"—"});
Object.assign(I18N.en,{ptT:"Phase time",ptH:"typed by hand",ptAuto:v=>`Sum of the tools: ${v}`,ptUse:"Take the sum of the tools",ptTot:"Total article time",ptTotH:"all phases",
  ptTotAuto:v=>`Sum of the phases: ${v}`,ptPh:(p,v)=>`Ph. ${p}: ${v}`,ptBad:"Type a time like 01:25:00 (h:min:s), 12:30 (min:s) or 90 (minutes)",ptPhNone:"—"});
// the sum of a sheet's operation times, and its phase time (typed, or else that sum)
function toolTimeOf(a){try{const T=tmTotal(realTools(a.tools),cfgOf(a));return T?(T.time||""):""}catch(_){return durSum(realTools(a.tools).map(x=>x.time))}}
const phaseTimeOf=a=>clean(a.article&&a.article.ptime)||toolTimeOf(a);
// the article's total time: shared by every phase (like the note); typed, or else the sum of the phases
const artTime=a=>{const k=numKey(a);return k&&(db.artTimes||[]).find(n=>n.num===k)||null};
function setArtTime(a,v){const k=numKey(a);if(!k)return;db.artTimes=db.artTimes||[];const n=db.artTimes.find(x=>x.num===k);v=clean(v);if(!v){db.artTimes=db.artTimes.filter(x=>x!==n);return}
  if(n)Object.assign(n,{v,ts:Date.now(),who:USER||""});else db.artTimes.push({num:k,v,ts:Date.now(),who:USER||""})}
const phasesSum=a=>durSum(phasesOf(a).map(phaseTimeOf));
// typing a time: always written h:min:s
function tmFix(el){const v=clean(el.value);if(!v){el.classList.remove("bad");el.title="";return""}const s=durS(v);el.classList.toggle("bad",s==null);el.title=s==null?t("ptBad"):"";if(s==null)return null;const f=durF(s);if(f!==v)el.value=f;return f}
function ptBox(){if(!cur||$("#ptbox"))return;const anchor=$("#a-material")&&$("#a-material").closest("label");if(!anchor)return;
  const ro=asmLocked(cur)||!can("article"),ph=phasesOf(cur),multi=ph.length>1,box=document.createElement("div");box.className="c6 ptbox";box.id="ptbox";
  box.innerHTML=`<label class="f">${esc(t("ptT"))}<span class="ptrow"><input id="a-ptime" class="m" autocomplete="off" placeholder="00:00:00" ${ro?"disabled":""}>${ro?"":`<button type="button" class="btn sm ghost" id="pt-use" title="${esc(t("ptUse"))}">Σ</button>`}</span><small class="dim" id="pt-auto"></small></label>
    <label class="f">${esc(t("ptTot"))}<span class="ptrow"><input id="a-ttime" class="m" autocomplete="off" placeholder="00:00:00" ${ro||!numKey(cur)?"disabled":""}></span><small class="dim" id="tt-auto"></small></label>`;
  anchor.after(box);ptDraw();
  const pi=$("#a-ptime"),ti=$("#a-ttime");
  if(pi&&!ro){pi.addEventListener("change",()=>{const f=tmFix(pi);if(f===null)return;const A=cur;A.article.ptime=f||"";if(!f)delete A.article.ptime;edited();ptDraw()});
    $("#pt-use").onclick=()=>{const v=toolTimeOf(cur);pi.value=v;pi.dispatchEvent(new Event("change"))}}
  if(ti&&!ti.disabled){ti.addEventListener("change",()=>{const f=tmFix(ti);if(f===null)return;setArtTime(cur,f);saveDB();ptDraw()})}}
function ptDraw(){if(!cur)return;const pi=$("#a-ptime"),ti=$("#a-ttime");if(!pi)return;const auto=toolTimeOf(cur);
  if(document.activeElement!==pi)pi.value=clean(cur.article.ptime);pi.placeholder=auto||"00:00:00";$("#pt-auto").textContent=auto?t("ptAuto",auto):"";
  const at=artTime(cur),sum=phasesSum(cur),ph=phasesOf(cur);if(ti&&document.activeElement!==ti)ti.value=at?at.v:"";if(ti)ti.placeholder=sum||"00:00:00";
  $("#tt-auto").textContent=ph.length>1?ph.map(a=>t("ptPh",phOf(a)||"?",phaseTimeOf(a)||t("ptPhNone"))).join(" · "):(sum?t("ptTotAuto",sum):"")}
{const r0=renderEditor;renderEditor=function(){r0.apply(this,arguments);try{ptBox()}catch(e){console.error(e)}}}
{const e0=edited;edited=function(){const r=e0.apply(this,arguments);try{clearTimeout(ptDraw.t);ptDraw.t=setTimeout(ptDraw,400)}catch(_){}return r}}
// the PDF: each tool keeps its own time, but no total line (the total is on the Excel and at the top of the sheet)
// once: the times already typed are written the same way (h:min:s); validated sheets keep what was signed
{const b0=asmBoot;asmBoot=function(){b0.apply(this,arguments);try{if(db&&Array.isArray(db.articles)&&!db.tm283){db.tm283=1;
  db.articles.forEach(a=>{if(asmLocked(a)||!Array.isArray(a.tools))return;let cfg=null;try{cfg=cfgOf(a)}catch(_){}const keys=["time",...xTimeKeys(cfg,"time")];
    a.tools.forEach(x=>{keys.forEach(k=>{const v=clean(x[k]);if(!v||(k!=="time"&&!v.includes(":")))return;const L=linesOf_(v).map(l=>{const s=durS(l);return s==null?l:durF(s)});const nv=L.join("\n");if(nv!==x[k])x[k]=nv});
      const lv=clean(x.life);if(lv&&lv.includes(":")){const s=durS(lv);if(s!=null)x.life=durF(s)}})});saveDB()}}catch(e){console.error(e)}}}
// your own time columns: a time typed with ":" is written h:min:s too (plain minutes stay as you typed them)
document.addEventListener("change",e=>{const i=e.target;if(!i||!i.matches||!i.matches('#rows input[data-k^="x_"]'))return;if(xKind(i.dataset.k)!=="time")return;const v=clean(i.value);if(!v.includes(":"))return;
  const s=durS(v);i.classList.toggle("bad",s==null);if(s!=null&&durF(s)!==v){i.value=durF(s);i.dispatchEvent(new Event("input",{bubbles:true}))}},true);
