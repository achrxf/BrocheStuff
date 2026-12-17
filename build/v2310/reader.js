/* ===================== 2.31.0 · a program reader you control · undo on the sheet · a new tool goes into the selected program ===================== */
Object.assign(I18N.fr,{
  nrT:"Lecteur de programme",nrBtn:"Régler la lecture",nrBtnT:"Voir le programme et choisir quel commentaire donne l’outil et l’opération",
  nrHint:"Un outil ou une opération mal lu ? « Régler la lecture » : vous voyez le programme et vous choisissez quel commentaire donne quoi.",
  nrDesc:"L’outil (type, Ø, R) vient de",nrOp:"Le nom de l’opération vient de",nrIgn:"Ne jamais prendre les commentaires qui contiennent",nrIgnPh:"DATE, MCX, …",
  nrR:{auto:"Automatique",hdr:"La ligne d’en-tête (T5 | …)",on:"Le commentaire sur la ligne du changement d’outil",before:"Le commentaire juste avant le changement d’outil",before2:"Le 2e commentaire avant le changement d’outil",before3:"Le 3e commentaire avant le changement d’outil",after:"Le commentaire juste après le changement d’outil",after2:"Le 2e commentaire après le changement d’outil",after3:"Le 3e commentaire après le changement d’outil",none:"Rien (je remplis moi-même)"},
  nrRel:{hdr:"ligne d’en-tête",on:"commentaire sur la ligne du changement",before:"commentaire juste avant",before2:"2e commentaire avant",before3:"3e commentaire avant",after:"commentaire juste après",after2:"2e commentaire après",after3:"3e commentaire après"},
  nrHelp:"Cliquez un changement d’outil (à droite ou dans le programme), puis le commentaire qui donne l’info. Vous pouvez aussi écrire dans les cases.",
  nrFold:n=>`⋯ ${n} ${pl(n,"ligne","lignes")} de code`,nrFoldT:"Afficher ces lignes",
  nrBD:T=>`outil ${T}`,nrBO:n=>`opération ${n}`,nrPopFor:(n,T)=>`Pour l’opération ${n} (${T}) :`,nrPickD:"C’est la description de l’outil",nrPickO:"C’est le nom de l’opération",nrPickX:"Ne pas utiliser ce commentaire",
  nrAll:w=>`Faire pareil pour tous les changements d’outil (${w})`,nrSrc:{hdr:"en-tête",on:"ligne du T",before:"avant",before2:"2e avant",before3:"3e avant",after:"après",after2:"2e après",after3:"3e après",pick:"choisi",man:"écrit",none:"—"},
  nrLine:n=>`ligne ${n}`,nrNoCall:"en-tête, jamais appelé",nrNotFound:"pas trouvé",nrColOp:"Opération",nrColType:"Type",nrColD:"Ø",nrColR:"R / angle",nrColSrc:"Vient de",
  nrApply:"Appliquer",nrBack:"Retour",nrReset:"Tout remettre en automatique",nrReset1:"Effacer ce que j’ai choisi pour cette ligne",
  nrSum:(c,d,o)=>`${c} ${pl(c,"changement","changements")} d’outil${d?` · ${d} sans outil`:""}${o?` · ${o} sans opération`:""}`,nrSaved:"Lecture réglée : elle est gardée pour les prochains programmes de cette machine.",
  nrSel:"Sélectionnée",nrManT:"Écrit à la main (garde cette valeur)",
  unBtn:"Annuler",unBtnT:w=>`Annuler${w?" : "+w:""} (Ctrl+Z)`,reBtnT:w=>`Rétablir${w?" : "+w:""} (Ctrl+Y)`,unNone:"Rien à annuler",reNone:"Rien à rétablir",
  unDone:w=>`Annulé : ${w}`,reDone:w=>`Rétabli : ${w}`,unRedo:"Rétablir",unAgain:"Annuler",
  uAdd:n=>`${n} ${pl(n,"ligne ajoutée","lignes ajoutées")}`,uDel:n=>`${n} ${pl(n,"ligne supprimée","lignes supprimées")}`,uOrder:"ordre des lignes",uRow:L=>`${L} ${L.includes(",")?"modifiés":"modifié"}`,uArt:"infos de l’article",uOther:"réglages de la fiche",uNoChange:"modification",
  addToProg:n=>`+ Ajouter un outil à P${n}`,addToProgT:p=>`Le nouvel outil va à la fin du programme ${p}`,pgSelHint:(n,p)=>`P${n} ${p} sélectionné : « Ajouter un outil » le met à la fin de ce programme. Cliquez encore pour tout voir.`});
Object.assign(I18N.en,{
  nrT:"Program reader",nrBtn:"Adjust the reading",nrBtnT:"See the program and choose which comment gives the tool and the operation",
  nrHint:"A tool or an operation read wrong? “Adjust the reading”: you see the program and choose which comment gives what.",
  nrDesc:"The tool (type, Ø, R) comes from",nrOp:"The operation name comes from",nrIgn:"Never use comments that contain",nrIgnPh:"DATE, MCX, …",
  nrR:{auto:"Automatic",hdr:"The header line (T5 | …)",on:"The comment on the tool change line",before:"The comment just before the tool change",before2:"The 2nd comment before the tool change",before3:"The 3rd comment before the tool change",after:"The comment just after the tool change",after2:"The 2nd comment after the tool change",after3:"The 3rd comment after the tool change",none:"Nothing (I fill it in)"},
  nrRel:{hdr:"header line",on:"comment on the tool change line",before:"comment just before",before2:"2nd comment before",before3:"3rd comment before",after:"comment just after",after2:"2nd comment after",after3:"3rd comment after"},
  nrHelp:"Click a tool change (on the right or in the program), then the comment that gives the info. You can also type in the boxes.",
  nrFold:n=>`⋯ ${n} ${pl(n,"line","lines")} of code`,nrFoldT:"Show these lines",
  nrBD:T=>`tool ${T}`,nrBO:n=>`operation ${n}`,nrPopFor:(n,T)=>`For operation ${n} (${T}):`,nrPickD:"It's the tool's description",nrPickO:"It's the operation's name",nrPickX:"Don't use this comment",
  nrAll:w=>`Do the same for every tool change (${w})`,nrSrc:{hdr:"header",on:"T line",before:"before",before2:"2nd before",before3:"3rd before",after:"after",after2:"2nd after",after3:"3rd after",pick:"chosen",man:"typed",none:"—"},
  nrLine:n=>`line ${n}`,nrNoCall:"header, never called",nrNotFound:"not found",nrColOp:"Operation",nrColType:"Type",nrColD:"Ø",nrColR:"R / angle",nrColSrc:"From",
  nrApply:"Apply",nrBack:"Back",nrReset:"Put everything back to automatic",nrReset1:"Clear what I chose for this line",
  nrSum:(c,d,o)=>`${c} tool ${pl(c,"change","changes")}${d?` · ${d} without a tool`:""}${o?` · ${o} without an operation`:""}`,nrSaved:"Reading adjusted: it is kept for the next programs of this machine.",
  nrSel:"Selected",nrManT:"Typed by hand (keeps this value)",
  unBtn:"Undo",unBtnT:w=>`Undo${w?": "+w:""} (Ctrl+Z)`,reBtnT:w=>`Redo${w?": "+w:""} (Ctrl+Y)`,unNone:"Nothing to undo",reNone:"Nothing to redo",
  unDone:w=>`Undone: ${w}`,reDone:w=>`Redone: ${w}`,unRedo:"Redo",unAgain:"Undo",
  uAdd:n=>`${n} ${pl(n,"line added","lines added")}`,uDel:n=>`${n} ${pl(n,"line removed","lines removed")}`,uOrder:"order of the lines",uRow:L=>`${L} changed`,uArt:"article info",uOther:"sheet settings",uNoChange:"change",
  addToProg:n=>`+ Add a tool to P${n}`,addToProgT:p=>`The new tool goes at the end of program ${p}`,pgSelHint:(n,p)=>`P${n} ${p} selected: “Add tool” puts it at the end of this program. Click again to see everything.`});

/* =============== 1. reading a program: every line known, every choice yours =============== */
const NCR_DEF={desc:"auto",op:"auto",ign:"DATE, TIME, HEURE, MCX, NC FILE, MATERIAL, MATIERE, POST"};
function ncRulesFor(mid){const R=(typeof db!=="undefined"&&db&&db.ncRules)||{};return{...NCR_DEF,...(R._||{}),...((mid&&R[mid])||{})}}
function ncSaveRules(mid,r){if(!db.ncRules)db.ncRules={};const v={desc:r.desc,op:r.op,ign:r.ign};db.ncRules._=v;if(mid)db.ncRules[mid]=v;saveDB()}
const ncTkey=n=>"T"+String(parseInt(n,10)).padStart(2,"0");
// what each line of the program is: a tool change, a header line (T5 | …), a comment, code
function ncScan(text){
  const raw=String(text||"").replace(/\r/g,"").split("\n"),L=[],calls=[];let program="",pendingT=null;
  raw.forEach((s,i)=>{const line=s.trim(),o={i,s:s.replace(/\t/g,"  "),k:"blank",c:[]};L.push(o);if(!line)return;
    const cm=[...line.matchAll(/\(([^)]*)\)/g)].map(m=>m[1].trim());const sm=line.match(/;(.*)$/);if(sm)cm.push(sm[1].trim());
    const star=!sm&&line.match(/^\d*\s*\*\s*-?\s*(.*)$/);if(star)cm.push(star[1].trim());
    o.c=cm.filter(Boolean);
    const code=(star?"":line.replace(/\([^)]*\)/g," ").replace(/;.*$/,"")).toUpperCase();
    if(!program){const pm=code.match(/^\s*[O:](\d{1,8})\b/)||line.match(/^<([^>]+)>/)||code.match(/BEGIN PGM\s+(\S+)/);if(pm)program=(code.match(/^\s*[O:]\d/)?"O":"")+pm[1]}
    let call=null;const hc=code.match(/TOOL CALL\s+(\d+)/);if(hc)call=ncTkey(hc[1]);
    else{const tm=code.match(/(?:^|[^A-Z])T\s*(\d{1,4})(?!\d)/),m6=/(?:^|[^A-Z])M0*6(?![\d.])/.test(code);
      if(tm&&m6)call=ncTkey(tm[1]);else if(tm&&!m6)pendingT=ncTkey(tm[1]);else if(m6&&pendingT){call=pendingT;pendingT=null}}
    if(call){o.k="call";o.t=call;calls.push({li:i,t:call});return}
    const bare=!code.replace(/^\s*N?\d+\s*/,"").trim();
    if(bare&&o.c.length){const h=o.c[0].match(/^\s*T\s*(\d{1,4})\b\s*[-|:=]?\s*(.*)$/i)||o.c[0].match(/^\s*TOOL\s*[-#:]?\s*(\d{1,4})\b\s*[-|:=]?\s*(.*)$/i);
      if(h&&h[2]){o.k="hdr";o.ht=ncTkey(h[1]);o.hd=h[2].trim();return}o.k="cmt";return}
    o.k=bare?"blank":"code";o.u=code});
  const hdr=new Map();L.forEach(o=>{if(o.k==="hdr"&&!hdr.has(o.ht))hdr.set(o.ht,o.i)});
  return{lines:L,calls,program,hdr}}
const ncBad=R=>{const ign=String((R&&R.ign)||"").split(/[,;]+/).map(w=>w.trim().toUpperCase()).filter(Boolean);return txt=>{const u=String(txt||"").toUpperCase().trim();return!u||ign.some(w=>u.includes(w))}};
const ncCmt=(S,li)=>{const o=S.lines[li];return o?(o.k==="hdr"?o.hd:o.c.join(" ")).trim():""};
// a comment that names a tool (a cutter word or a size), not an operation like PERCAGE or CONTOURNAGE
function ncLooksTool(txt){const T=" "+String(txt||"").toUpperCase().replace(/\s+/g," ")+" ";
  return/\b(?:FORET|DRILL|FRAISE|ENDMILL|END ?MILL|FACE ?MILL|MILL|CUTTER|TARAUD|TAP|ALESOIR|REAMER|PLAQUETTE|INSERT|BOULE|BALL|TORIQUE|BULL|CENTREUR|SPOT|OUTIL|TOOL|TETE|TÊTE|LAMEUR|CHAMFER ?MILL|FRAISE A CHANFREINER)\b/.test(T)
    ||/[ØФ⌀]\s*\d|\bDIA\.?\s*\d|\bD\s*=?\s*\d+(?:[.,]\d+)?\b|\b\d+(?:[.,]\d+)?\s*MM\b|\bR\s*\d|\bM\d+\s*X/.test(T)}
// the tool's fields from its description text (header extras like | H5 | D5 are offsets, not sizes)
function ncDescFields(txt){const T0=String(txt||"").replace(/\|\s*[HD]\s*\d+\s*(?=\||$)/gi," ").replace(/\s+/g," ").trim();if(!T0)return{};
  const d=describeTool(T0),U=" "+T0.toUpperCase()+" ";
  if(!clean(d.diameter)){const tap=/TAP|TARAUD|THREAD/.test(U)&&U.match(/\bM\s*(\d+(?:[.,]\d+)?)\b/);const m=tap?null:U.match(/(?:^|[\s|(])(?:D|Ø|DIA\.?)\s*=?\s*(\d+(?:[.,]\d+)?)(?![\d.])/);if(tap)d.diameter=tap[1].replace(",",".");else if(m)d.diameter=m[1].replace(",",".")}
  if(!clean(d.ra)){const r=U.match(/(?:^|[\s|(])C?R\s*=?\s*(\d*[.,]?\d+)(?![\d.])/);const a=U.match(/(\d{2,3}(?:[.,]\d)?)\s*(?:°|DEG)/);if(r)d.ra="R"+r[1].replace(",",".");else if(a)d.ra=a[1].replace(",",".")+"°"}
  // written in French (FORET ÉTAGÉ, FRAISE CARBURE…): keep the words as written, only the sizes taken out
  if(/\b(?:FORET|FRAISE|TARAUD|AL[EÉ]SOIR|T[EÊ]TE|CENTREUR|LAMEUR|BARRE|MOLETTE)\b/.test(U)){
    let w=U.replace(/\|.*$/,"").replace(/[ØФ⌀]\s*\d+(?:[.,]\d+)?/g," ").replace(/\b(?:DIA\.?|D|R|CR|Z|L|LS|LT|OAL)\s*=?\s*\d+(?:[.,]\d+)?\b/g," ").replace(/\bM\s*\d+(?:[.,]\d+)?(?:\s*X\s*\d+(?:[.,]\d+)?)?\b/g," ")
      .replace(/\b\d+(?:[.,]\d+)?\s*(?:MM|°|DEG)\b/g," ").replace(/^\s*\d+(?:[.,]\d+)?\s+/,"").replace(/^\s*(?:TOOL|OUTIL|DESC(?:RIPTION)?)\s*[-:=]\s*/,"").replace(/\s+/g," ").replace(/^[\s\-|:,]+|[\s\-|:,]+$/g,"").trim();
    if(w.length>=3&&w.length<=40)d.type=w}
  return d}
// the comment n places before (dir -1) or after (dir +1) a tool change; a comment that leads into the next change belongs to that one
function ncNear(S,ci,dir,n,bad){const L=S.lines,c=S.calls[ci];let j=c.li+dir,code=0,found=0;
  const leads=j0=>{let k=j0+1;while(k<L.length&&(L[k].k==="blank"||L[k].k==="cmt"))k++;return k<L.length&&L[k].k==="call"};
  while(j>=0&&j<L.length){const o=L[j];
    if(o.k==="blank"){j+=dir;continue}
    if(o.k==="hdr"&&dir<0&&o.ht===c.t){j+=dir;continue}
    if(o.k==="cmt"){if(dir>0&&leads(j))return-1;if(!bad(ncCmt(S,j))){found++;if(found>=n)return j}j+=dir;continue}
    if(dir>0&&o.k==="code"&&code<3){code++;j+=dir;continue}
    return-1}
  return-1}
function ncPos(S,ci,pos,bad){const c=S.calls[ci];if(!c)return-1;
  if(pos==="on")return S.lines[c.li].c.filter(x=>!bad(x)).length?c.li:-1;
  if(pos==="hdr"){const h=S.hdr?S.hdr.get(c.t):undefined;return h==null?-1:h}
  const m=String(pos).match(/^(before|after)(\d?)$/);if(!m)return-1;return ncNear(S,ci,m[1]==="before"?-1:1,+(m[2]||1),bad)}
// the text a line gives: on a tool change line, its comments without a leading "T5 |"
const ncLineText=(S,li)=>{const o=S.lines[li];if(!o)return"";if(o.k==="hdr")return o.hd;return o.c.join(" ").replace(/^\s*T\s*\d{1,4}\s*[-|:=]?\s*/i,"").trim()};
// build the tool lines from a scanned program, the reading rules and what was chosen by hand
function ncBuild(S,R,ov,fname){R={...NCR_DEF,...(R||{})};ov=ov||{t:{},c:{}};ov.t=ov.t||{};ov.c=ov.c||{};
  const bad=ncBad(R);if(!S.hdr){S.hdr=new Map();S.lines.forEach(o=>{if(o.k==="hdr"&&!S.hdr.has(o.ht))S.hdr.set(o.ht,o.i)})}
  const L=S.lines,meta=[],dOfT=new Map();
  // for each tool change: where the tool's description and the operation's name come from
  S.calls.forEach((c,ci)=>{let dl=-1,ds="none",ol=-1,os="none",m_auto=0;
    // automatic: the header line, else a comment that names a tool (on the line, just after, or just before when there is no header)
    const tl=li=>li>=0&&ncLooksTool(ncLineText(S,li)),AF=[1,2,3].map(n=>[ncNear(S,ci,1,n,bad),"after"+(n>1?n:"")]),BF=[1,2].map(n=>[ncNear(S,ci,-1,n,bad),"before"+(n>1?n:"")]);
    // a rule you set comes first; where it finds nothing (another kind of program), the automatic reading fills in
    if(R.desc!=="auto"&&R.desc!=="none"){dl=ncPos(S,ci,R.desc,bad);ds=dl>=0?R.desc:"none"}
    if(dl<0&&R.desc!=="none"){const h=ncPos(S,ci,"hdr",bad),on=ncPos(S,ci,"on",bad);
      const C=[[h,"hdr"],[tl(on)?on:-1,"on"],...AF.filter(x=>tl(x[0])),...(h<0?BF.filter(x=>tl(x[0])):[])].find(x=>x[0]>=0);
      if(C){dl=C[0];ds=C[1]}}
    // automatic: the comment just before, else on the line, else a comment just after that is not the tool
    if(R.op!=="auto"&&R.op!=="none"){ol=ncPos(S,ci,R.op,bad);os=ol>=0?R.op:"none"}
    if(ol<0&&R.op!=="none"){const bf=BF[0][0],on=ncPos(S,ci,"on",bad),af=AF.find(x=>x[0]>=0&&x[0]!==dl&&!tl(x[0])&&ncOp(ncLineText(S,x[0])));
      if(bf>=0&&bf!==dl&&ncOp(ncLineText(S,bf))){ol=bf;os="before"}else if(on>=0&&on!==dl&&ncOp(ncLineText(S,on))){ol=on;os="on"}else if(af){ol=af[0];os=af[1]}
      if(ol>=0)m_auto=1}
    const oc=ov.c[ci];if(oc&&oc.ol!=null){ol=oc.ol;os=ol>=0?"pick":"none";m_auto=0}
    meta.push({li:c.li,t:c.t,dl,ds,ol,os,oa:m_auto});if(dl>=0&&!dOfT.has(c.t))dOfT.set(c.t,[dl,ds])});
  // the description belongs to the tool (every change of the same T), the operation to the change
  const tl=new Map();
  const toolOf=T=>{if(tl.has(T))return tl.get(T);const o=ov.t[T]||{};let dl=-1,ds="none";
    if(o.dl!=null){dl=o.dl;ds=dl>=0?"pick":"none"}else if(dOfT.has(T))[dl,ds]=dOfT.get(T);
    else if(R.desc!=="none"){const h=S.hdr.get(T);if(h!=null&&!bad(L[h].hd)){dl=h;ds="hdr"}}
    const d=dl>=0?ncDescFields(ncLineText(S,dl)):{};
    const x={t:T,type:d.type||"",diameter:d.diameter||"",ra:d.ra||"",ls:d.ls||"",oal:d.oal||"",z:d.z||"",corrH:"",corrD:"",holder:d.holder||"",code:d.code||""};
    const cc=x.code&&C_(x.code);if(cc){[["type","type"],["diameter","diameter"],["ra","ra"],["insert","insert"],["z","z"],["oal","oal"]].forEach(([a,b])=>{if(!x[a]&&cc[b])x[a]=cc[b]})}
    // offsets: | H5 | D5 in the header, or G43 H / G41 D after the change
    const hl=S.hdr.has(T)?L[S.hdr.get(T)]:null;if(hl){const hh=hl.hd.match(/(?:^|\|)\s*H\s*(\d{1,4})\s*(?=\||$)/i),dd=hl.hd.match(/(?:^|\|)\s*D\s*(\d{1,4})\s*(?=\||$)/i);if(hh)x.corrH=String(+hh[1]);if(dd)x.corrD=String(+dd[1])}
    S.calls.forEach((c,ci)=>{if(c.t!==T)return;const end=S.calls[ci+1]?S.calls[ci+1].li:L.length;for(let j=c.li;j<end;j++){const u=L[j].u||"";if(!x.corrH){const h=u.match(/\bG43\b[^()]*?\bH\s*(\d{1,4})\b/);if(h)x.corrH=String(+h[1])}if(!x.corrD){const dd=u.match(/\bG4[12]\b[^()]*?\bD\s*(\d{1,4})\b/);if(dd)x.corrD=String(+dd[1])}if(x.corrH&&x.corrD)break}});
    const f=o.f||{};Object.keys(f).forEach(k=>{if(f[k]!=null)x[k]=f[k]});
    const r={x,dl,ds:Object.keys(f).some(k=>f[k]!=null)?"man":ds};tl.set(T,r);return r};
  const seqTools=S.calls.map((c,ci)=>{const m=meta[ci],tt=toolOf(c.t),oc=ov.c[ci]||{};let op="";
    if(oc.op!=null){op=oc.op;m.os="man"}else if(m.ol>=0){const tx=ncLineText(S,m.ol);op=m.oa&&m.os!=="pick"?ncOp(tx).replace(/^OP(?:[EÉ]RATION)?\.?\s*(?:N°|NO\.?|#)?\s*\d+\s*[-:.]\s*/i,""):tx.replace(/\s+/g," ").slice(0,80)}
    m.dl=tt.dl;m.ds=tt.ds;const y={...tt.x};if(clean(op))y.op=op;return y});
  // tools in the header that are never called still show (at the end)
  const seen=new Set(S.calls.map(c=>c.t));L.forEach(o=>{if(o.k==="hdr"&&!seen.has(o.ht)){seen.add(o.ht);const tt=toolOf(o.ht);seqTools.push({...tt.x});meta.push({li:-1,t:o.ht,dl:tt.dl,ds:tt.ds,ol:-1,os:"none",nocall:1})}});
  const byT=new Map();seqTools.forEach(x=>{if(!byT.has(x.t))byT.set(x.t,{...x,op:undefined})});const tools=[...byT.values()].map(x=>{delete x.op;return x}).sort((a,b)=>parseInt(a.t.slice(1))-parseInt(b.t.slice(1)));
  const calls={};S.calls.forEach(c=>calls[c.t]=(calls[c.t]||0)+1);
  const base=String(fname||"").replace(/\.[^.]+$/,"");
  return{program:S.program||base,name:base,tools,seqTools,calls,meta,scan:S}}
// every reading of a program goes through the new reader (rules of the machine open on screen)
let ncMid=null;
parseNC=function(text,fname){const S=ncScan(text);return ncBuild(S,ncRulesFor(ncMid||(typeof cur!=="undefined"&&cur?cur.machineId:null)),null,fname)};
// programs read from a machine page use that machine's reading
{const i0=importPrograms;importPrograms=function(m){ncMid=m&&m.id||null;return Promise.resolve(i0.apply(this,arguments)).finally(()=>{ncMid=null})}}

/* ---- the reader window ---- */
function ncReader(progs,pi,back){const mid=cur?cur.machineId:null;let R={...ncRulesFor(mid)};
  progs.forEach(p=>{if(!p.ov)p.ov={t:{},c:{}}});
  const remake=p=>{if(!p.r||!p.r.scan)return;const nm=p.name;p.r=ncBuild(p.r.scan,R,p.ov,p.f&&p.f.name);p.name=nm};
  // the state when the window opened, to go back without changing anything
  const saved=progs.map(p=>({r:p.r,ov:JSON.parse(JSON.stringify(p.ov))}));
  let P=progs[pi],sel=0,open=new Set(),pop=null;
  const esc2=s=>esc(String(s||""));
  const relOf=(li,ci)=>{const S=P.r.scan,c=S.calls[ci];if(!c)return null;if(li===c.li)return"on";const o=S.lines[li];if(o.k==="hdr"&&o.ht===c.t)return"hdr";
    const bad=ncBad(R);for(const r of["before","before2","before3","after","after2","after3"])if(ncPos(S,ci,r,bad)===li)return r;return null};
  const opts=(k,v)=>Object.entries(t("nrR")).filter(([r])=>k==="desc"||r!=="hdr").map(([r,l])=>`<option value="${r}" ${r===v?"selected":""}>${esc(l)}</option>`).join("");
  dialog(esc(t("nrT")),`<div class="nrtabs" id="nr-tabs"></div>
    <div class="nrrules"><label>${esc(t("nrDesc"))}<select id="nr-desc">${opts("desc",R.desc)}</select></label><label>${esc(t("nrOp"))}<select id="nr-op">${opts("op",R.op)}</select></label>
      <label class="nrign">${esc(t("nrIgn"))}<input id="nr-ign" value="${esc(R.ign||"")}" placeholder="${esc(t("nrIgnPh"))}"></label></div>
    <p class="note nrhelp">${esc(t("nrHelp"))}</p>
    <div class="nrbody"><div class="nrcode" id="nr-code" tabindex="-1"></div><div class="nrops"><div class="nrsum" id="nr-sum"></div><div id="nr-ops"></div></div></div>`,
    `<button class="btn ghost" id="nr-reset">${esc(t("nrReset"))}</button><span class="sp"></span><button class="btn ghost" id="nr-back">${esc(t("nrBack"))}</button><button class="btn red" id="nr-ok">${esc(t("nrApply"))}</button>`);
  const ov=$("#ov"),dl=ov.querySelector(".dlg");dl.classList.add("wide","nrdlg");
  const code=$("#nr-code");
  const drawTabs=()=>{$("#nr-tabs").innerHTML=progs.length>1?progs.map((p,i)=>`<button type="button" data-nrp="${i}" class="${p===P?"on":""}"><span class="pgc p${(i%6)+1}">P${i+1}</span>${esc(p.name)}</button>`).join(""):`<span class="pgc p${(pi%6)+1}">P${pi+1}</span> <b>${esc(P.name)}</b> <span class="dim">${esc(P.f&&P.f.name||"")}</span>`};
  const drawCode=()=>{const ign=ncBad({ign:R.ign}),S=P.r.scan,L=S.lines,M=P.r.meta,useD=new Map(),useO=new Map();
    M.forEach((m,ci)=>{if(m.nocall)return;if(m.dl>=0){if(!useD.has(m.dl))useD.set(m.dl,new Set());useD.get(m.dl).add(m.t)}if(m.ol>=0){if(!useO.has(m.ol))useO.set(m.ol,[]);useO.get(m.ol).push(ci+1)}});
    const sm=M[sel]||{},hot=new Set([sm.li,sm.dl,sm.ol].filter(x=>x>=0)),cn=new Map(S.calls.map((c,ci)=>[c.li,ci]));
    const out=[];let run=[];
    const flush=()=>{if(!run.length)return;const k=run[0]+"-"+run[run.length-1];if(open.has(k)||run.length<=2)run.forEach(j=>out.push(line(j)));else out.push(`<div class="nl fold" data-fold="${k}" title="${esc(t("nrFoldT"))}">${esc(t("nrFold",run.length))}</div>`);run=[]};
    const line=j=>{const o=L[j],ci=cn.get(j),bd=[];
      if(o.k==="call")bd.push(`<span class="nrb call">#${ci+1} ${esc(o.t)}</span>`);
      if(useD.has(j))bd.push(`<span class="nrb d">${esc(t("nrBD",[...useD.get(j)].join(", ")))}</span>`);
      if(useO.has(j))bd.push(`<span class="nrb o">${esc(t("nrBO",useO.get(j).join(", ")))}</span>`);
      const cl=(o.k==="call"?"call":o.k==="hdr"?"hdr":o.k==="cmt"?"cmt":o.c.length?"cmt code":"code")+((o.k==="cmt"||o.k==="hdr")&&ign(ncLineText(S,j))?" ign":"");
      return`<div class="nl ${cl}${hot.has(j)?" hot":""}${o.k==="call"&&ci===sel?" sel":""}" data-li="${j}"><span class="ln">${j+1}</span><span class="tx">${esc(o.s.trim())}</span>${bd.join("")}</div>`};
    L.forEach((o,j)=>{if(o.k==="blank")return;if(o.k==="code"&&!o.c.length){run.push(j);return}flush();out.push(line(j))});flush();
    const st=code.scrollTop;code.innerHTML=out.join("");code.scrollTop=st};
  const drawOps=()=>{const M=P.r.meta,X=P.r.seqTools,S=P.r.scan;
    const src=(s,li)=>`<span class="nrsrc ${s}">${esc((t("nrSrc")[s]||s))}${li>=0&&s!=="man"?` · ${esc(t("nrLine",li+1))}`:""}</span>`;
    const noD=M.filter((m,i)=>!m.nocall&&!clean(X[i].type)&&!clean(X[i].diameter)).length,noO=M.filter((m,i)=>!m.nocall&&!clean(X[i].op)).length;
    $("#nr-sum").textContent=t("nrSum",S.calls.length,noD,noO);
    const ovT=T=>(P.ov.t[T]&&P.ov.t[T].f)||{},ovC=ci=>P.ov.c[ci]||{};
    $("#nr-ops").innerHTML=`<table class="nrt"><thead><tr><th>#</th><th>T</th><th>${esc(t("nrColOp"))}</th><th>${esc(t("nrColType"))}</th><th>${esc(t("nrColD"))}</th><th>${esc(t("nrColR"))}</th><th></th></tr></thead><tbody>${M.map((m,ci)=>{const x=X[ci],f=ovT(m.t),c=ovC(ci);
      const inp=(k,v,man)=>`<input data-nf="${k}" data-ci="${ci}" value="${esc(v||"")}" class="${man?"man":""}" ${man?`title="${esc(t("nrManT"))}"`:""} placeholder="${m.nocall&&k==="op"?"":"—"}" ${m.nocall&&k==="op"?"disabled":""}>`;
      const has=(P.ov.t[m.t]&&(P.ov.t[m.t].dl!=null||Object.keys(P.ov.t[m.t].f||{}).length))||(c.ol!=null||c.op!=null);
      return`<tr data-ci="${ci}" class="${ci===sel?"sel":""}${m.nocall?" nocall":""}"><td>${m.nocall?"":ci+1}</td><td><b>${esc(m.t)}</b></td>
        <td>${inp("op",x.op,c.op!=null)}${m.nocall?`<div class="nrsrcl">${esc(t("nrNoCall"))}</div>`:`<div class="nrsrcl">${src(m.os,m.ol)}</div>`}</td>
        <td>${inp("type",x.type,f.type!=null)}<div class="nrsrcl">${src(m.ds,m.dl)}</div></td><td>${inp("diameter",x.diameter,f.diameter!=null)}</td><td>${inp("ra",x.ra,f.ra!=null)}</td>
        <td>${has?`<button type="button" class="ib" data-nrclr="${ci}" title="${esc(t("nrReset1"))}">↺</button>`:""}</td></tr>`}).join("")}</tbody></table>`};
  const draw=()=>{remake(P);drawTabs();drawCode();drawOps()};
  const select=(ci,scroll)=>{sel=ci;closePop();drawCode();$("#nr-ops").querySelectorAll("tr[data-ci]").forEach(tr=>tr.classList.toggle("sel",+tr.dataset.ci===ci));
    if(scroll===true){const m=P.r.meta[ci];if(m&&m.li>=0){const el=code.querySelector(`[data-li="${m.li}"]`);if(el)el.scrollIntoView({block:"center"})}}
    const tr=$("#nr-ops").querySelector(`tr[data-ci="${ci}"]`);if(tr&&scroll!=="code")tr.scrollIntoView({block:"nearest"})};
  const closePop=()=>{if(pop){pop.remove();pop=null}};
  const openPop=(li,el)=>{closePop();const m=P.r.meta[sel];if(!m||m.nocall)return;const rel=relOf(li,sel);
    pop=document.createElement("div");pop.className="nrpop";
    pop.innerHTML=`<div class="nrpt">${esc(t("nrLine",li+1))} · <code>${esc(ncLineText(P.r.scan,li).slice(0,70))}</code></div><div class="nrpf">${esc(t("nrPopFor",sel+1,m.t))}</div>
      <button type="button" data-pk="d">${esc(t("nrPickD"))}</button><button type="button" data-pk="o">${esc(t("nrPickO"))}</button><button type="button" data-pk="x" class="x">${esc(t("nrPickX"))}</button>
      ${rel?`<label class="chk nrall"><input type="checkbox" id="nr-all"> ${esc(t("nrAll",t("nrRel")[rel]))}</label>`:""}`;
    dl.querySelector(".bd").append(pop);const b=el.getBoundingClientRect(),h=dl.querySelector(".bd").getBoundingClientRect();
    pop.style.top=Math.min(b.bottom-h.top+dl.querySelector(".bd").scrollTop+2,dl.querySelector(".bd").scrollHeight-10)+"px";pop.style.left=Math.max(8,Math.min(b.left-h.left+60,h.width-330))+"px";
    pop.onclick=e=>{const k=e.target.closest("[data-pk]");if(!k)return;const all=pop.querySelector("#nr-all")?.checked,how=k.dataset.pk;
      if(all&&rel&&how!=="x"&&!(how==="o"&&rel==="hdr")){if(how==="d"){R.desc=rel;progs.forEach(p=>{Object.values(p.ov.t).forEach(o=>delete o.dl)});$("#nr-desc").value=rel}
        else{R.op=rel;progs.forEach(p=>{Object.values(p.ov.c).forEach(o=>delete o.ol)});$("#nr-op").value=R.op}}
      else if(how==="d"){P.ov.t[m.t]=P.ov.t[m.t]||{};P.ov.t[m.t].dl=li;if(P.ov.t[m.t].f){delete P.ov.t[m.t].f.type;delete P.ov.t[m.t].f.diameter;delete P.ov.t[m.t].f.ra}}
      else if(how==="o"){P.ov.c[sel]={...(P.ov.c[sel]||{}),ol:li};delete P.ov.c[sel].op}
      else{const cur0=P.r.meta[sel];if(cur0.dl===li){P.ov.t[m.t]=P.ov.t[m.t]||{};P.ov.t[m.t].dl=-1}if(cur0.ol===li){P.ov.c[sel]={...(P.ov.c[sel]||{}),ol:-1};delete P.ov.c[sel].op}}
      closePop();draw()}};
  code.addEventListener("click",e=>{const f=e.target.closest("[data-fold]");if(f){open.add(f.dataset.fold);drawCode();return}
    const ln=e.target.closest(".nl[data-li]");if(!ln)return;const li=+ln.dataset.li,o=P.r.scan.lines[li];
    if(o.k==="call"){const ci=P.r.scan.calls.findIndex(c=>c.li===li);select(ci,"code");return}
    if(o.k==="hdr"||o.c.length){if(P.r.meta[sel]&&P.r.meta[sel].nocall){const ci=P.r.scan.calls.findIndex(c=>c.li>li);if(ci>=0)select(ci<0?0:ci,"code")}openPop(li,ln)}});
  $("#nr-ops").addEventListener("click",e=>{const c=e.target.closest("[data-nrclr]");if(c){const ci=+c.dataset.nrclr,m=P.r.meta[ci];delete P.ov.c[ci];delete P.ov.t[m.t];draw();return}
    if(e.target.closest("input"))return;const tr=e.target.closest("tr[data-ci]");if(tr)select(+tr.dataset.ci,true)});
  $("#nr-ops").addEventListener("focusin",e=>{const i=e.target.closest("input[data-ci]");if(i&&+i.dataset.ci!==sel)select(+i.dataset.ci,true)});
  // typing: kept at once, the window redrawn when you pause (never on leaving the box, so the next click is not lost)
  let tyT=0;const later=fn=>{clearTimeout(tyT);tyT=setTimeout(fn,350)};
  const redrawKeep=()=>{const a=document.activeElement,k=a&&a.dataset&&a.dataset.ci!=null?[a.dataset.ci,a.dataset.nf,a.selectionStart,a.selectionEnd]:null;draw();
    if(k){const n=$("#nr-ops").querySelector(`input[data-ci="${k[0]}"][data-nf="${k[1]}"]`);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(k[2],k[3])}catch(_){}}}};
  $("#nr-ops").addEventListener("input",e=>{const i=e.target.closest("input[data-nf]");if(!i)return;const ci=+i.dataset.ci,k=i.dataset.nf,m=P.r.meta[ci],v=i.value.trim();
    if(k==="op"){P.ov.c[ci]={...(P.ov.c[ci]||{}),op:v}}else{P.ov.t[m.t]=P.ov.t[m.t]||{};P.ov.t[m.t].f={...(P.ov.t[m.t].f||{}),[k]:v}}
    i.classList.add("man");later(redrawKeep)});
  $("#nr-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-nrp]");if(!b)return;P=progs[+b.dataset.nrp];sel=0;open=new Set();draw();code.scrollTop=0});
  $("#nr-desc").onchange=e=>{R.desc=e.target.value;draw()};$("#nr-op").onchange=e=>{R.op=e.target.value;draw()};
  $("#nr-ign").oninput=e=>{R.ign=e.target.value;later(()=>{remake(P);drawCode();drawOps()})};
  $("#nr-reset").onclick=()=>{R={...NCR_DEF};progs.forEach(p=>p.ov={t:{},c:{}});$("#nr-desc").value=R.desc;$("#nr-op").value=R.op;$("#nr-ign").value=R.ign;draw()};
  dl.addEventListener("mousedown",e=>{if(pop&&!e.target.closest(".nrpop")&&!e.target.closest(".nl"))closePop()});
  $("#nr-back").onclick=()=>{clearTimeout(tyT);progs.forEach((p,i)=>{p.r=saved[i].r;p.ov=saved[i].ov});back()};
  $("#nr-ok").onclick=()=>{clearTimeout(tyT);progs.forEach(remake);ncSaveRules(mid,R);back();toast(t("nrSaved"))};
  draw();select(0,true)}

/* =============== 2. the program window: the reader is one click away; the program order and numbers stay right =============== */
function rpPlan(art,progs,mode,keep){const have=realTools(art.tools),byT=new Map();
  have.forEach(x=>{const k=normT(x.t);if(!k)return;const f=ASMF.filter(f=>clean(x[f])).length;const o=byT.get(k);if(!o||f>o.f)byT.set(k,{x,f})});
  const newNames=new Set(progs.map(p=>p.name));const lines=[];
  progs.forEach((p,pi)=>{p.r.seqTools.forEach((y,j)=>{const k=normT(y.t),src=byT.get(k);let line,st;
    if(src&&rpSame(src.x,y)){line=JSON.parse(JSON.stringify(src.x));Object.keys(y).forEach(f=>{if(f==="t"||f==="op")return;if(!clean(line[f])&&clean(y[f]))line[f]=y[f]});st="sheet"}
    else{line={...y};st=src?"conf":"new";if(src)line._was=rpTool(src.x)}
    delete line.asmAuto;delete line.man;line.op=clean(y.op)||"";if(!line.op)delete line.op;line.prog=p.name;line._j=j;line._pi=pi;line._st=st;lines.push(line)})});
  let out;const old=x=>({...JSON.parse(JSON.stringify(x)),_st:"old"});
  if(mode==="rep"){out=[...lines];if(keep){const used=new Set(lines.map(x=>normT(x.t)));have.filter(x=>!used.has(normT(x.t))).forEach(x=>out.push({...JSON.parse(JSON.stringify(x)),_st:"kept"}))}}
  else{// add: a program read again replaces its own lines in place (tools added by hand to it stay after them); a new program goes after
    out=[];const placed=new Set();have.forEach(x=>{if(x.prog&&newNames.has(x.prog)){if(!placed.has(x.prog)){placed.add(x.prog);lines.filter(l=>l.prog===x.prog).forEach(l=>out.push(l));have.filter(z=>z.prog===x.prog&&z.man).forEach(z=>out.push(old(z)))}}else out.push(old(x))});
    progs.forEach(p=>{if(!placed.has(p.name))lines.filter(l=>l.prog===p.name).forEach(l=>out.push(l))})}
  // the order of operations: programs in their order, each program's lines in its own order (numbers never collide between programs)
  const key=new Map();const oldMin=n=>{const s=have.filter(x=>x.prog===n&&typeof x.seq==="number").map(x=>x.seq);return s.length?Math.min(...s):null};
  out.forEach((x,i)=>{if(!x.prog||key.has(x.prog))return;const m=oldMin(x.prog);key.set(x.prog,m!=null?m:1e9+i)});
  const order=[...key.keys()].sort((a,b)=>key.get(a)-key.get(b));
  order.forEach((n,k)=>{const L=out.filter(x=>x.prog===n);const rk=x=>x._j!=null?x._j:(typeof x.seq==="number"?1e6+x.seq:1e9+out.indexOf(x));
    L.sort((a,b)=>rk(a)-rk(b)).forEach((x,r)=>{x.seq=(k+1)*1000+r+1})});
  out.forEach(x=>{delete x._j;delete x._pi});
  const first=new Map();out.forEach((x,i)=>{const k=normT(x.t);if(!k)return;if(first.has(k)){const f=first.get(k);if(x._st!=="old"&&x._st!=="kept"){if(rpSame(out[f],x)){x._rep=f+1}else{x._st="conf";x._was=x._was||rpTool(out[f])}}}else first.set(k,i)});
  return out}
// programs in their order of operations (not the order the rows happen to be sorted in)
function rpProgsOf(art){const m=new Map();(art.tools||[]).forEach((x,i)=>{if(!x.prog)return;const v=typeof x.seq==="number"?x.seq:1e9+i;if(!m.has(x.prog)||v<m.get(x.prog))m.set(x.prog,v)});
  return[...m.keys()].filter(p=>realTools(art.tools.filter(x=>x.prog===p)).length).sort((a,b)=>m.get(a)-m.get(b))}
async function readProgramsInto(files){if(!cur)return;if(asmLocked(cur)){toast(t("rpLocked"));return}
  const progs=[],bad=[];for(const f of files){try{const txt=await ncText(f);if(!looksNC(txt)){bad.push(f.name);continue}const r=parseNC(txt,f.name);if(!r||!r.seqTools||!r.seqTools.length){bad.push(f.name);continue}progs.push({f,r,name:clean(r.program)||clean(r.name)||f.name})}catch(e){console.error(e);bad.push(f.name)}}
  if(bad.length&&!progs.length){toast(files.length===1?t("rpNotNC",bad[0]):t("rpNoTool"));return}
  rpWindow(progs,bad)}
function rpWindow(progs,bad){const A=cur;if(!A)return;if(asmLocked(A)){toast(t("rpLocked"));return}bad=bad||[];
  const nat=(p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true});
  if(!progs._sorted){progs.sort((p,q)=>nat(p.name,q.name)||nat(p.f.name,q.f.name));progs._sorted=1;const seen=new Map();progs.forEach(p=>{const n=seen.get(p.name)||0;seen.set(p.name,n+1);if(n)p.name=p.name+" ("+(n+1)+")"})}
  const filled=realTools(A.tools).length>0;if(!progs._mode)progs._mode=filled?"add":"rep";if(progs._keep==null)progs._keep=true;
  const draw=()=>{const mode=progs._mode,keep=progs._keep,out=rpPlan(A,progs,mode,keep),ops=out.filter(x=>x._st!=="old"&&x._st!=="kept").length,diff=new Set(out.map(x=>normT(x.t))).size,conf=out.filter(x=>x._st==="conf").length;
    const pi=n=>{const i=progs.findIndex(p=>p.name===n);return i<0?null:i+1};
    const st=(x)=>x._st==="conf"?`<span class="rps conf">⚠ ${esc(t("rpConf",normT(x.t),rpTool(x)||"?",x._was||"?"))}</span>`:x._st==="old"?`<span class="rps old">${esc(t("rpOld"))}</span>`:x._st==="kept"?`<span class="rps kept">${esc(t("rpKept"))}</span>`:x._rep?`<span class="rps rep">↻ ${esc(t("rpRep",x._rep))}</span>`:x._st==="sheet"?`<span class="rps sheet">${esc(t("rpSheet"))}</span>`:`<span class="rps new">${esc(t("rpNew"))}</span>`;
    $("#rp-list").innerHTML=progs.map((p,i)=>`<div class="rpp"><span class="pgc p${(i%6)+1}">P${i+1}</span><b>${esc(p.name)}</b><span class="dim">${esc(p.f.name)} · ${esc(t("rpCalls",p.r.seqTools.filter((x,j)=>!(p.r.meta&&p.r.meta[j]&&p.r.meta[j].nocall)).length))}</span><span class="sp"></span>
      ${p.r.scan?`<button type="button" class="btn sm ghost nrbtn" data-rpr="${i}" title="${esc(t("nrBtnT"))}">${esc(t("nrBtn"))}</button>`:""}
      <button type="button" class="ib" data-rpu="${i}" title="${esc(t("rpUp"))}" ${i?"":"disabled"}>↑</button><button type="button" class="ib" data-rpd="${i}" title="${esc(t("rpDown"))}" ${i<progs.length-1?"":"disabled"}>↓</button><button type="button" class="ib" data-rpx="${i}" title="${esc(t("rpDel"))}">✕</button></div>`).join("");
    $("#rp-sum").innerHTML=`${esc(t("rpSum",ops,diff,conf))}${conf?`<div class="rpcw">${esc(t("rpConfP"))}</div>`:""}`;
    $("#rp-prev").innerHTML=`<table class="rpt2"><thead><tr><th>#</th><th>${esc(t("rpColP"))}</th><th>T</th><th>${esc(t("rpColOp"))}</th><th>${esc(t("rpColTool"))}</th><th></th></tr></thead><tbody>${out.map((x,i)=>{const n=x.prog?pi(x.prog):null;
      return`<tr class="${x._st}${x._rep?" rep":""}"><td>${i+1}</td><td>${n?`<span class="pgc p${((n-1)%6)+1}">P${n}</span>`:x.prog?`<span class="pgc old">${esc(x.prog)}</span>`:""}</td><td><b>${esc(normT(x.t)||"")}</b></td><td>${esc(x.op||"")}</td><td>${esc(rpTool(x))||`<span class="dim">${esc(t("nrNotFound"))}</span>`}</td><td>${st(x)}</td></tr>`}).join("")}</tbody></table>`;
    $("#rp-keep").closest("label").hidden=mode!=="rep"||!filled;
    document.querySelectorAll("#ov [data-rpm]").forEach(b=>b.classList.toggle("on",b.dataset.rpm===mode));
    $("#rp-go").disabled=!progs.length};
  dialog(esc(t("rpT")),`<p class="note" style="margin:0 0 10px">${esc(t("rpIntro",progs.length))}${bad.length?` <span class="warnline">${esc(bad.join(", "))} : ${esc(t("rpNoTool"))}</span>`:""}</p>
    <div class="rph">${esc(t("rpProgs"))}</div><div id="rp-list" class="rpl"></div>
    <p class="nrhint">${esc(t("nrHint"))}</p>
    ${filled?`<div class="rpmodes"><button type="button" data-rpm="add"><b>${esc(t("rpModeAdd"))}</b><span>${esc(t("rpModeAddP"))}</span></button><button type="button" data-rpm="rep"><b>${esc(t("rpModeRep"))}</b><span>${esc(t("rpModeRepP"))}</span></button></div>`:""}
    <label class="chk" style="margin:6px 0"><input type="checkbox" id="rp-keep" ${progs._keep?"checked":""}> ${esc(t("rpKeep"))}</label>
    <div id="rp-sum" class="rpsum"></div><div id="rp-prev" class="rpprev"></div>`,
    `<button class="btn ghost" id="rp-no">${esc(t("cancel"))}</button><button class="btn red" id="rp-go">${esc(t("rpGo"))}</button>`);
  const ov=$("#ov"),dl=ov.querySelector(".dlg");dl.classList.add("wide");dl.style.width="min(980px,96vw)";
  ov.onclick=e=>{const u=e.target.closest("[data-rpu]"),d=e.target.closest("[data-rpd]"),x=e.target.closest("[data-rpx]"),m=e.target.closest("[data-rpm]"),r=e.target.closest("[data-rpr]");
    if(r){ov.onclick=null;ncReader(progs,+r.dataset.rpr,()=>rpWindow(progs,bad));return}
    if(u){const i=+u.dataset.rpu;[progs[i-1],progs[i]]=[progs[i],progs[i-1]];draw()}else if(d){const i=+d.dataset.rpd;[progs[i+1],progs[i]]=[progs[i],progs[i+1]];draw()}
    else if(x){progs.splice(+x.dataset.rpx,1);draw()}else if(m){progs._mode=m.dataset.rpm;draw()}};
  $("#rp-keep").onchange=e=>{progs._keep=e.target.checked;draw()};$("#rp-no").onclick=()=>{ov.onclick=null;closeDlg()};
  $("#rp-go").onclick=()=>{ov.onclick=null;if(cur!==A){closeDlg();return}flushEditor();uBreak();const out=rpPlan(A,progs,progs._mode,progs._keep);
    A.tools=out.map(x=>{const y={...x};Object.keys(y).forEach(k=>{if(k[0]==="_")delete y[k]});try{if(typeof upOn==="function"&&upOn())upTool(y)}catch(_){}return y});if(!A.tools.length)A.tools=[{t:"T01"}];
    if(!clean(A.article.program))A.article.program=progs.map(p=>p.name).join(", ");
    addHist(A,"import",{src:t("rpH",progs.map(p=>p.name).join(", "))});closeDlg();uCheck();uBreak();edited();try{refreshCols(A)}catch(_){}renderEditor(A);try{asmLater()}catch(_){}
    toast(t("rpDone",out.filter(x=>x._st!=="old"&&x._st!=="kept").length,progs.length),{label:t("rpUndo"),fn:()=>{if(cur===A)sheetUndo()}})};
  draw()}

/* =============== 3. undo / redo on the sheet =============== */
const UKEYS=["article","tools","machineId","ops","pr","layout","layoutXl","layoutData"];
const UMEM=new Map();let uBusy=false;
const uRaw=a=>JSON.stringify(UKEYS.map(k=>a[k]===undefined?null:a[k]));
// what counts as a change: capitals put in by the program and assembly codes it finds by itself are not one
const uNorm=raw=>{try{const v=JSON.parse(raw),T=v[1];if(Array.isArray(T))v[1]=T.map(x=>{if(!x||typeof x!=="object")return x;const y={...x};if(y.asmAuto){delete y.asm;delete y.asmAuto}return y});let s=JSON.stringify(v);if(typeof upOn==="function"&&upOn())s=s.toLocaleUpperCase("fr");return s}catch(_){return raw}};
function uOf(a){if(!a)return null;const k=a.id||a;let U=UMEM.get(k);if(!U){U={st:[],rd:[],raw:null,n:null,t:0,open:false};UMEM.set(k,U)}return U}
function uCheck(){if(uBusy||!cur||route.view!=="article")return;const U=uOf(cur),raw=uRaw(cur);if(U.raw==null){U.raw=raw;U.n=uNorm(raw);uBtns();return}
  if(raw===U.raw)return;const n=uNorm(raw);if(n===U.n){U.raw=raw;return}
  const now=Date.now();if(!(U.open&&now-U.t<1500)){U.st.push(U.raw);if(U.st.length>100)U.st.shift()}U.rd=[];U.raw=raw;U.n=n;U.t=now;U.open=true;uBtns()}
function uBreak(){const U=cur&&uOf(cur);if(U)U.open=false}
// a few words on what a step changes
function uWhat(a,b){try{const A=JSON.parse(a),B=JSON.parse(b),ta=realTools(A[1]),tb=realTools(B[1]);
  if(ta.length!==tb.length)return tb.length>ta.length?t("uAdd",tb.length-ta.length):t("uDel",ta.length-tb.length);
  const ja=ta.map(x=>JSON.stringify(x)),jb=tb.map(x=>JSON.stringify(x));
  if(ja.join()!==jb.join()){if(ja.slice().sort().join()===jb.slice().sort().join())return t("uOrder");const ch=[];tb.forEach((x,i)=>{if(ja[i]!==jb[i]){const T=normT(x.t)||"?";if(!ch.includes(T))ch.push(T)}});return t("uRow",ch.slice(0,3).join(", ")+(ch.length>3?"…":""))}
  if(JSON.stringify(A[0])!==JSON.stringify(B[0]))return t("uArt");return t("uOther")}catch(_){return t("uNoChange")}}
function uSettle(){if(!cur)return;if(edTimer){clearTimeout(edTimer);flushEditor()}else uCheck()}
function uApply(raw){const v=JSON.parse(raw);uBusy=true;try{UKEYS.forEach((k,i)=>{if(v[i]===null)delete cur[k];else cur[k]=v[i]});if(!Array.isArray(cur.tools)||!cur.tools.length)cur.tools=[{t:"T01"}];cur.updatedAt=Date.now();
    const sc=[document.scrollingElement,...document.querySelectorAll("#view,#view .ed,#view .form,#view .tw,#view .pvpages")].filter(Boolean).map(e=>[e,e.scrollTop,e.scrollLeft]);
    const ae=document.activeElement,foc=ae&&ae.closest&&ae.closest("#rows tr[data-i]")&&ae.dataset.k?[ae.closest("tr").dataset.i,ae.dataset.k]:null;
    try{refreshCols(cur)}catch(_){}renderEditor(cur);sc.forEach(([e,y,x])=>{e.scrollTop=y;e.scrollLeft=x});
    if(foc){const el=document.querySelector(`#rows tr[data-i="${foc[0]}"] input[data-k="${foc[1]}"]`);if(el)el.focus({preventScroll:true})}}
  finally{uBusy=false}
  const U=uOf(cur);U.raw=uRaw(cur);U.n=uNorm(U.raw);U.open=false;edited();uBtns()}
function sheetUndo(){if(!cur||route.view!=="article")return;if(asmLocked(cur)){toast(t("rpLocked"));return}uSettle();const U=uOf(cur);if(!U.st.length){toast(t("unNone"));return}
  const now=U.raw,prev=U.st.pop();U.rd.push(now);const w=uWhat(prev,now);uApply(prev);toast(t("unDone",w),{label:t("unRedo"),fn:sheetRedo})}
function sheetRedo(){if(!cur||route.view!=="article")return;if(asmLocked(cur))return;uSettle();const U=uOf(cur);if(!U.rd.length){toast(t("reNone"));return}
  const now=U.raw,next=U.rd.pop();U.st.push(now);const w=uWhat(now,next);uApply(next);toast(t("reDone",w),{label:t("unAgain"),fn:sheetUndo})}
function uBtns(){const b=$("#b-undo"),r=$("#b-redo");if(!b||!cur)return;const U=uOf(cur),lk=asmLocked(cur);
  b.disabled=lk||!U.st.length;r.disabled=lk||!U.rd.length;b.title=t("unBtnT",U.st.length?uWhat(U.st[U.st.length-1],U.raw):"");r.title=t("reBtnT",U.rd.length?uWhat(U.raw,U.rd[U.rd.length-1]):"")}
{const s0=saveDB;saveDB=function(){const r=s0.apply(this,arguments);try{uCheck()}catch(e){console.error(e)}return r}}
{const e0=renderEditor;renderEditor=function(art){const r=e0.apply(this,arguments);try{
  if(!uBusy){const U=uOf(art),raw=uRaw(art),n=uNorm(raw);if(U.raw!=null&&n!==U.n){U.st.push(U.raw);if(U.st.length>100)U.st.shift();U.rd=[]}U.raw=raw;U.n=n;U.open=false}
  const h=document.querySelector("#count");if(h&&!$("#b-undo")){const s=document.createElement("span");s.className="unbar";
    s.innerHTML=`<button type="button" class="btn sm ghost" id="b-undo">↶ ${esc(t("unBtn"))}</button><button type="button" class="btn sm ghost" id="b-redo" aria-label="${esc(t("unRedo"))}">↷</button>`;h.after(s);
    $("#b-undo").onclick=e=>{e.stopPropagation();sheetUndo()};$("#b-redo").onclick=e=>{e.stopPropagation();sheetRedo()}}
  uBtns()}catch(e){console.error(e)}return r}}
// a click on a button or moving to another box starts a new step; typing in one box is one step
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("button,select,[data-r]")&&!e.target.closest("#b-undo,#b-redo"))uBreak()},true);
document.addEventListener("change",e=>{if(e.target&&e.target.tagName==="SELECT")uBreak()},true);
document.addEventListener("focusin",e=>{if(!cur||route.view!=="article"||!e.target.closest||!e.target.closest("#ed"))return;const k=e.target.closest("tr[data-i]")?e.target.closest("tr").dataset.i+"/"+(e.target.dataset.k||""):e.target.id;
  if(uOf(cur).f!==k){uOf(cur).f=k;if(edTimer){clearTimeout(edTimer);flushEditor()}uBreak()}});
document.addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||route.view!=="article"||!cur)return;const ov=$("#ov");if(ov&&!ov.hidden)return;const k=e.key.toLowerCase();
  if(k==="z"&&!e.shiftKey){e.preventDefault();sheetUndo()}else if(k==="y"||(k==="z"&&e.shiftKey)){e.preventDefault();sheetRedo()}},true);

/* =============== 4. a program selected on the sheet: a new tool goes into it, at its end =============== */
let pgSel=null,pgSelA=null;
const pgSelOf=()=>pgSel&&pgSelA===cur&&cur&&(cur.tools||[]).some(x=>x.prog===pgSel)?pgSel:null;
function addRow(){const p=pgSelOf();
  if(!p){cur.tools.push({t:nextT()});renderRows([cur.tools.length-1,"type"]);edited();return}
  let at=-1;cur.tools.forEach((x,i)=>{if(x.prog===p)at=i});const S=cur.tools.filter(x=>x.prog===p&&typeof x.seq==="number").map(x=>x.seq);
  const n={t:nextT(),prog:p,man:1};if(S.length)n.seq=Math.max(...S)+1;cur.tools.splice(at+1,0,n);renderRows([at+1,"type"]);edited();
  const tr=document.querySelector(`#rows tr[data-i="${at+1}"]`);if(tr){tr.scrollIntoView({block:"center"});tr.classList.add("pgnew");setTimeout(()=>tr.classList.remove("pgnew"),1600)}}
function rpChips(){if(!cur)return;const P=rpProgsOf(cur),host=$("#rows");if(!host)return;if(pgSelA!==cur){pgSel=null;pgSelA=cur}if(pgSel&&!P.includes(pgSel))pgSel=null;
  host.querySelectorAll("tr[data-i]").forEach(tr=>{const x=cur.tools[+tr.dataset.i];const td=tr.querySelector('input[data-k="t"]')?.closest("td");if(!td)return;let c=td.querySelector(".pgc");
    if(!x||!x.prog||!P.includes(x.prog)){if(c)c.remove();delete tr.dataset.prog;tr.classList.remove("pgdim");return}const n=P.indexOf(x.prog)+1;if(!c){c=document.createElement("span");td.append(c)}c.className=`pgc p${((n-1)%6)+1}`;c.textContent="P"+n;c.title=x.prog+(x.op?" · "+x.op:"");tr.dataset.prog=x.prog;
    tr.classList.toggle("pgdim",!!pgSel&&x.prog!==pgSel)});
  if(pgSel)host.querySelectorAll("tr[data-i]:not([data-prog])").forEach(tr=>tr.classList.add("pgdim"));
  let lg=$("#pglegend");const hd=$("#count");if(!P.length){if(lg)lg.remove();pgAddLabel();return}if(!lg&&hd){lg=document.createElement("div");lg.id="pglegend";lg.className="pglegend";const sec=hd.closest("section")||hd.parentElement;(sec.querySelector(".tdwrap,.tw")||hd.parentElement).before(lg)}
  if(lg){const si=pgSel?P.indexOf(pgSel)+1:0;lg.innerHTML=`<span class="dim">${esc(t("rpLegend"))}</span>${P.map((p,i)=>`<button type="button" class="pgl${p===pgSel?" on":""}" data-pgl="${esc(p)}" aria-pressed="${p===pgSel}" title="${esc(t("rpLegT"))}"><span class="pgc p${(i%6)+1}">P${i+1}</span>${esc(p)} <i>${realTools(cur.tools).filter(x=>x.prog===p).length}</i></button>`).join("")}${si?`<span class="pgselhint">${esc(t("pgSelHint",si,pgSel))}</span>`:""}`}
  pgAddLabel()}
function pgAddLabel(){const b=$("#b-add");if(!b||!cur)return;const p=pgSelOf(),n=p?rpProgsOf(cur).indexOf(p)+1:0;b.textContent=n?t("addToProg",n):t("addTool");b.title=n?t("addToProgT",p):"";b.classList.toggle("pgadd",!!n)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pgl]");if(!b||!cur)return;e.stopImmediatePropagation();const p=b.dataset.pgl;
  pgSel=pgSel===p?null:p;pgSelA=cur;rpChips();const f=pgSel&&document.querySelector(`#rows tr[data-prog="${CSS.escape(p)}"]`);if(f)f.scrollIntoView({behavior:"smooth",block:"center"})},true);
