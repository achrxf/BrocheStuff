/* ===================== 2.28.2 · tool times: added up on the PDF and the Excel, never an error between operations ===================== */
Object.assign(I18N.fr,{tmTot:v=>`Temps total ${v}`,tmTotT:"Somme des temps de toutes les opérations de la fiche (PDF et Excel l’affichent en bas)"});
Object.assign(I18N.en,{tmTot:v=>`Total time ${v}`,tmTotT:"Sum of the times of every operation of the sheet (PDF and Excel show it at the bottom)"});
// your own columns: a title that means a time (Temps, Temp / min, Durée, Cycle, Time…) is a time of the operation;
// a title that means tool life (Vie, DDV, Durée de vie, Life…) is the life of the tool. Neither is compared between lines with the same T.
const tmNorm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase();
function xKind(k,cfg){if(k==="time")return"time";if(k==="life")return"life";if(!String(k).startsWith("x_"))return null;
  let c=cfg;try{c=c||sheetCfg()}catch(_){}const x=((c&&c.extra)||[]).find(e=>xKey(e.id)===k);if(!x)return null;if(x.kind==="time"||x.kind==="life")return x.kind;if(x.kind==="tool")return null;
  const L=tmNorm(x.label);if(/\bVIE\b|\bDDV\b|LIFE|USURE|WEAR|DUREE DE VIE/.test(L))return"life";if(/\bTEMPS?\b|\bTEMP\b|\bTIME\b|\bDUREE\b|\bCYCLE\b|\bMIN\b|\bMINUTES?\b|\bSEC\b|\bH\s*\/\s*PIECE/.test(L))return"time";return null}
function xTimeKeys(cfg,kind){let c=cfg;try{c=c||sheetCfg()}catch(_){}return((c&&c.extra)||[]).map(e=>xKey(e.id)).filter(k=>xKind(k,c)===kind)}
// a sum that keeps your way of writing: plain numbers stay numbers (minutes), 12:30 stays mm:ss
function tmSum(vals){const L=vals.flatMap(v=>linesOf_(v)).map(clean).filter(Boolean);if(!L.length)return"";
  if(L.every(v=>/^\d+([.,]\d+)?$/.test(v))){const n=L.reduce((a,v)=>a+parseFloat(v.replace(",",".")),0);return String(Math.round(n*100)/100).replace(".",L.some(v=>v.includes(","))?",":".")}
  return durSum(L)}
// the same tool used twice: its life is not added up (it's the same tool); different values are shown side by side
function lifeOf(vals){const L=[...new Set(vals.map(v=>clean(v)).filter(Boolean))];return L.join(" / ")}
// one line per tool (PDF): the times of its operations add up
function opsMergeCfg(tools,cfg){const TK=["time",...xTimeKeys(cfg,"time")],LK=["life",...xTimeKeys(cfg,"life")];
  return opsGroups(tools).map(g=>{if(g.length===1)return g[0];const r={...g[0]};g.slice(1).forEach(x=>Object.keys(x).forEach(f=>{if(!clean(r[f])&&clean(x[f]))r[f]=x[f]}));
    TK.forEach(k=>{const v=tmSum(g.map(x=>x[k]));if(v)r[k]=v;else delete r[k]});LK.forEach(k=>{const v=lifeOf(g.map(x=>x[k]));if(v)r[k]=v;else delete r[k]});
    r.op=[...new Set(g.map(x=>clean(x.op)).filter(Boolean))].join(" · ");return r})}
opsMerge=function(tools){return opsMergeCfg(tools)};
// the total line, at the bottom of the PDF and the Excel
function tmTotal(rows,cfg){const TK=["time",...xTimeKeys(cfg,"time")],o={t:t("mTotal"),_total:1};let any=0;TK.forEach(k=>{const v=tmSum(rows.filter(x=>!x._total).map(x=>x[k]));if(v){o[k]=v;any=1}});return any?o:null}
pdfRowsOf=function(art){let L=realTools(art.tools);const c=cfgOf(art);if(art.pdfGroup!==false)L=opsMergeCfg(L,c);return sortList(L,art.pdfSort)};
xlRowsOf=function(art){const c=cfgXlOf(art);let L;if(art.xlRows==="pdf")L=pdfRowsOf(art);else{L=realTools(art.tools);if(art.xlSort==="pdf")L=sortList(L,art.pdfSort)}
  const T=L.length?tmTotal(L,c):null;return T?[...L,T]:L};
const pdfRowsTot=art=>{const L=pdfRowsOf(art),T=L.length?tmTotal(L,cfgOf(art)):null;return T?[...L,T]:L};
// the sheet shows its total time next to the tool count
{const c0=toolCountTxt;toolCountTxt=function(){const s=c0.apply(this,arguments);try{const T=tmTotal(realTools(cur.tools),sheetCfg());const v=T&&(T.time||Object.entries(T).find(([k])=>k.startsWith("x_"))?.[1]);if(v)return s+" · ⏱ "+v}catch(_){}return s}}
// a repeated T: the time and life boxes (yours too) belong to each operation, they are never reported as "not the same tool"
{const f0=rpFields;rpFields=function(L){return f0.apply(this,arguments).filter(k=>!xKind(k))}}
