/* ---------- reading a messy tool list: every line gives a clean tool, and says what is doubtful ----------
   In: {code, ref, lib (the label), sub, ...anything already in its own column}. Out: {c: the tool, chk: [doubts], why}
   Rule: the reference is believed first, the label completes it. Where the two disagree, or a value can't be true, it is said. Nothing is guessed silently. */
const TR_N=s=>{s=String(s).replace(",",".").replace(/^0+(?=\d)/,"");const n=parseFloat(s);return isNaN(n)?null:n},TR_F=n=>n==null?"":String(+(+n).toFixed(3));
const TR_THR=[[/\bM\s?(\d+(?:[.,]\d+)?)(?:\s*[*xX]\s*(\d+(?:[.,]\d+)?))?/i,m=>({n:"M"+TR_F(TR_N(m[1]))+(m[2]?"x"+TR_F(TR_N(m[2])):""),d:TR_N(m[1])})],[/(?:^|[^\d/])(\d+)\/(\d+)\s*[- ]\s*(\d{2})(?!\d)/,m=>({n:`${m[1]}/${m[2]}-${m[3]}`,d:m[1]/m[2]*25.4,i:`${m[1]}/${m[2]}`})],[/\.500\s*-\s*13/,()=>({n:"1/2-13",d:12.7})],[/(?:^|[^\d/.])(\d{1,2})\s*(?:-|X|x)\s*(\d{2})(?!\d)/,m=>+m[1]<=12?{n:`${m[1]}-${m[2]}`,d:(.06+.013*m[1])*25.4}:null]];
function trThread(s){for(const [re,f] of TR_THR){const m=String(s).match(re),r=m&&f(m);if(r&&r.d>0&&r.d<60){const k=String(s).toUpperCase().match(/UNJC|UNJF|UNC|UNF|\bNF\b|STI/);if(k&&r.n[0]!=="M")r.n+=" "+k[0];if(/EG|HELIC(O|0)IL|STI/i.test(s)&&!/HELICOIDALE/i.test(s)&&!/STI/.test(r.n))r.n+=" HELICOIL";return r}}return null}
const trCode=v=>{let s=String(v||"").trim().toUpperCase().replace(/\s+/g,"").replace(/[’´`]/g,"'").replace(/"/g,"''");const m=s.match(/^([A-Z])(\d{1,2})('*)$/);if(m)s=m[1]+m[2].padStart(3,"0")+m[3];return s};
const TR_LAB=[[/PLA?QU?E?T+E|PLAUETTE|PLQ|INSERT/i,"PLQ","_"],[/D[IÉE]SQUE/i,"PLQ","CUT"],[/TARAUD|\bTAP\b/i,"TR","_"],[/T[EÊ]TE D.AL[EÉ]S|OUTIL D.AL[EÉ]S/i,"AL","BOR"],[/AL[EÉ]SOIR.*[EÉ]TAG/i,"AL","ETA"],[/AL[EÉ]S|REAMER/i,"AL","_"],[/FORET.*AL[EÉ]SOIR|FOR.*[EÉ]TAG/i,"FT","ETA"],[/FOR.*CENTR/i,"FT","CEN"],[/POINTEUR/i,"PT","_"],[/FORET|\bFOR\b|DRILL/i,"FT","_"],
  [/H[EÉ]M[IÉEe]?[SI]|\bHEM\b|BALL ?NOSE/i,"FR","HEM"],[/SPH[EÉ]R|LOLL/i,"FR","SPH"],[/SURFA|FACE ?MILL/i,"FR","SUR"],[/[EÉ]PAULER|SHOULDER/i,"FR","EPA"],[/FILET|THREAD ?MILL/i,"FR","FIL"],[/CHANF|\bFAC\b/i,"FR","CHA"],[/BICON|DOUBLE ANGLE/i,"FR","BIC"],[/CONCA/i,"FR","CCV"],[/CONIQUE/i,"FR","CON"],[/TONNEAU/i,"FR","TON"],[/COUTEAU/i,"FR","COT"],[/FORME/i,"FR","FORM"],[/LAMER|(?:^|\s)SP(?=\s|$)/i,"FR","LAM"],[/SCIE/i,"FR","SCI"],[/\b3 ?T\b|TAILLES/i,"FR","3TN"],[/REDRESS/i,"FR","RED"],[/[QC]U?ALIBR/i,"FR","QUA"],[/SEGMENT/i,"FR","SEG"],[/RAVA?\b/i,"FR","RAV"],[/FRAISE|END ?MILL|\bFR\b/i,"FR","2T"]];
const TR_MAT={ALU:["Aluminium","Aluminium"],TIT:["Titane","Titanium"],ACI:["Acier","Steel"],ACE:["Acier","Steel"],INO:["Inox","Stainless"],INCO:["Inconel","Inconel"]};
/* the types are called the way the user calls them: a word changed once is used everywhere, and in every list or program read later */
const TSUF=()=>{const N=db.typeNames||{},B=["TARAUD","TAP","ALÉSOIR","REAMER","FRAISE À FILETER","THREAD MILL"];return[...B,...B.map(b=>N[b]).filter(Boolean)]};
const typeBase=s=>{s=clean(s);const b=TSUF().filter(b=>s.toUpperCase().startsWith(b.toUpperCase()+" ")).sort((a,b)=>b.length-a.length)[0];return b&&/^(M?\d|H\d|UN[CFJ])/i.test(s.slice(b.length+1))?s.slice(0,b.length):s};
const typeName=s=>{const N=db.typeNames;if(!s||!N)return s;const b=typeBase(s),v=N[b.toUpperCase()];return v?v+s.slice(b.length):s};
const typesUsed=()=>{const m=new Map(),add=s=>String(s||"").split("\n").forEach(l=>{const b=typeBase(l);if(b)m.set(b,(m.get(b)||0)+1)});db.catalog.forEach(c=>add(c.type));db.articles.forEach(a=>{if(!isDone(a))(a.tools||[]).forEach(x=>add(x.type))});return m};
function renameType(from,to){from=clean(from);to=clean(to);if(upOn())to=upStr(to);if(!from||!to||from===to)return null;const back=[],old=JSON.stringify(db.typeNames||{}),one=s=>String(s).split("\n").map(l=>typeBase(l)===from?to+clean(l).slice(from.length):l).join("\n"),put=o=>{if(!o||!clean(o.type))return false;const n=one(o.type);if(n===o.type)return false;back.push([o,o.type]);o.type=n;return true};
  let n=0;db.catalog.forEach(c=>{if(put(c)){c.updatedAt=Date.now();n++}});db.articles.forEach(a=>{if(isDone(a))return;let ch=0;(a.tools||[]).forEach(x=>{if(put(x))ch=1});if(ch)a.updatedAt=Date.now()});(db.assemblies||[]).forEach(a=>{if(put(a.tool))a.sig=asmSig(a.tool)});
  const N={...(db.typeNames||{})};Object.keys(N).forEach(k=>{if(N[k]===from)N[k]=to});N[from.toUpperCase()]=to;Object.keys(N).forEach(k=>{if(N[k].toUpperCase()===k)delete N[k]});db.typeNames=N;CIDX.arr=null;saveDB();
  return{n,undo(){back.forEach(([o,t])=>{o.type=t});(db.assemblies||[]).forEach(a=>{if(back.some(b=>b[0]===a.tool))a.sig=asmSig(a.tool)});db.typeNames=JSON.parse(old);CIDX.arr=null;saveDB()}}}
const TOOLK=["code","type","diameter","ra","z","cutLength","oal","reach","neckDia","shank","insert","grade","workMat","ref","lib","supplier","location","notes"];
// a line of a list made by the app (it has the "to check" column): taken as it is
function toolPlain(x){const c={};TOOLK.forEach(k=>{const v=clean(x[k]);if(v)c[k]=k==="code"?trCode(v):/^(notes|location|supplier|grade|shank|ref|lib|insert)$/.test(k)?String(x[k]).trim():normCell(k,v)});return{c,chk:clean(x.check)?clean(x.check).split(" ; "):[],cat:"x",sub:"",base:"",empty:!c.type&&!c.diameter,poor:false}}
function toolRead(x,plain){if(plain)return toolPlain(x);
  const EN=tyL()==="en",EL=LANG==="en",e=EN?1:0,chk=[],say=(fr,en)=>chk.push(EL?en:fr),ref0=clean(x.ref),redo=/^(R[EÉ]?AFF?UTAGE|MODIF|AFF?UTAGE)/i.test(ref0),lab=clean(x.lib)||(redo?ref0:""),R=ref0.toUpperCase().replace(/\s*-\s*/g,"-").replace(/\s+/g," "),c={},code=trCode(x.code);
  const LB=lab.replace(/(\d)\s*,\s*(\d)/g,"$1.$2"),B=code.replace(/'+$/,"");if(code)c.code=code;c.ref=ref0;if(lab&&lab.toUpperCase()!==R)c.lib=lab;
  const coded=/^(FRS?|FT|AL|PT)[- ]/.test(R)&&/D0*\d|ETA|CEN/.test(R),inch=(/INCO|(END MILL|REAMER|CUTTER).*DIA/i.test(R)&&!/^DRILL/.test(R)||/\d\s*(?:"|''(?!')|INCH|POUCE)/i.test(R+" "+lab))&&!/\bMM\b/.test(R),SRC=redo?"":R;
  // what it is
  let cat="",sub="";const tk=R.split(/[- ]/).filter(Boolean);
  if(tk[0]==="FRS")tk[0]="FR";if(TYPEMAP[tk[0]]&&!redo){cat=tk[0];sub=tk[1]||"";if(cat==="FR"&&sub==="FI")sub="2T";if(cat==="FR"&&!TYPEMAP.FR[sub])sub="";if(cat!=="FR"&&!TYPEMAP[cat][sub])sub="_"}
  const HM=inch&&/END ?MILL/.test(R)&&!/FACE/.test(R);const LT=TR_LAB.find(([re])=>re.test(lab)),RT=HM?[/x/,"FR","2T"]:TR_LAB.find(([re])=>re.test(ref0));
  if(!cat||cat==="FR"&&!sub){const h=LT&&!(LT[1]==="FR"&&LT[2]==="2T"&&RT)?LT:RT||LT;if(h){cat=h[1];sub=h[2]}}
  if(!cat&&x.sub){const h=TR_LAB.find(([re])=>re.test(x.sub));if(h){cat=h[1];sub=h[2]}}
  if(LT&&LT[1]==="PLQ"&&cat!=="PLQ"){say("La référence est celle d’une fraise, le libellé dit plaquette","The reference is a cutter’s, the label says insert");cat="PLQ";sub="_"}
  if(!cat&&/^\d+\s*x\s*\d+\s*x/i.test(ref0)){cat="FR";sub="2T";say("Type supposé : fraise","Type assumed: end mill")}
  if(cat==="FR"&&!sub)sub="2T";if(cat)c.type=typeName((TYPEMAP[cat][sub]||TYPEMAP[cat]._)[e]);if(/TR[EÈÉ]FLEUR/i.test(lab))c.type=typeName(EN?"PLUNGE MILL":"TRÉFLEUR");
  if(clean(x.type))c.type=clean(x.type);
  const g=re=>{const m=SRC.match(re);return m?TR_N(m[1]):null},lg=re=>{const m=LB.match(re);return m?TR_N(m[1]):null};
  if(cat==="PLQ"){c.insert=redo?"":ref0.replace(/^(PLQ|PLAQUETTE)[- ]*/i,"").trim();const d=lg(/Ø\s*(\d+(?:\.\d+)?)/);if(d&&/FORET/i.test(lab))c.diameter=TR_F(d);const u=lab.replace(/PLA?U?QU?E?T+ES?|plauette/i,"").replace(/^[\s\-:]+/,"").trim();if(u)c.notes=u;delete c.lib;if(lab&&u)c.lib=lab;if(!c.insert)say("Référence de plaquette absente","Insert reference missing")}
  else{
    // diameters: the one of the reference, the one of the label
    let inT="",dr=null,dl=null,rr=null,rl=null,ar=null,al=null,ch=null;const NUM="(\\d+(?:[.,]\\d+)?)";
    if(inch){const f=s=>{if(!s)return null;s=s.trim();if(/\//.test(s)){const [a,b]=s.split("/");return a/b*25.4}let v=s.replace(",",".");if(/^\d{5}$/.test(v))v="0."+v.slice(1);return parseFloat(v)*25.4},Q=D=>D+"\\s*(?:\"|''|INCH|POUCE)";const D="(\\d+\\/\\d+|\\d*[.,]?\\d+)";
      let m=R.match(new RegExp("DIA\\s*"+D))||R.match(new RegExp("-D"+D))||R.match(new RegExp(D+"\\s*DIA"))||R.match(new RegExp(Q(D)));if(m){dr=f(m[1]);inT=m[1]}const T=lab.toUpperCase();m=T.match(new RegExp("DIA\\s*"+D))||T.match(new RegExp("-D"+D))||T.match(new RegExp(D+"\\s*DIA"))||T.match(new RegExp(Q(D)));if(m){dl=f(m[1]);inT=inT||m[1]}
      m=R.match(/R\s*0*([.,]?\d*[.,]?\d+)/);const rf=s=>{let v=s.replace(/^,/,"0.").replace(",",".");return parseFloat(v)*25.4};m=R.match(/(?:-|\s)R\s*(0*[.,]\d+)/);if(m)rr=rf(m[1]);m=T.match(/(?:\s|\d)R\s*(0*[.,]\d+)/);if(m)rl=rf(m[1]);if(sub==="HEM"){rr=rl=null;if(dr)rr=dr/2}
      const as=[R,T].map(s=>(s.match(/A(\d{2,3})°|(\d{2,3})\s*DEG/)||[]).slice(1).find(Boolean));if(as[0]||as[1])ar=+(as[0]||as[1]);
      if(/HEM/i.test(R)&&sub!=="HEM")c.notes="HEM"}
    else{
      dr=g(new RegExp("(?:^|[- ])D(?:IA)?\\s*0*"+NUM))??g(/Ø\s*0*(\d+(?:[.,]\d+)?)/)??(/^FR\d/.test(R)?g(/^FR(\d+)/):null)??g(/^(\d+)\s*X\s*\d+\s*X/);if(dr===null&&!coded){dr=g(/^(?:AL[EÉ]SOIR\s*)?(\d+[.,]\d+)\s*H\d/)??g(/^(\d+)\*R/)??g(/\s(\d+)\*R/)}
      dl=lg(/(?<!Q?C\s*:\s*)Ø\s*(\d+(?:\.\d+)?)(?!\d*h\d)/)??lg(/\bD\s*(\d+(?:\.\d+)?)/)??lg(/^(\d+)x\d+x/);
      rr=g(new RegExp("(?:^|[-\\d ])R0*"+NUM+"(?![\\d.,]*\\s*°)"))??g(/\*R(\d+(?:[.,]\d+)?)/);rl=lg(/(?:^|[\s\d\-])R\s*(\d+(?:\.\d+)?)/);
      const am=SRC.match(/D\d+[.,]\d+°\s*(\d{2,3})(?!\d)/)||SRC.match(/(?:^|[- XxA])0*(\d{1,3}(?:[.,]\d+)?)°/);ar=am?TR_N(am[1]):null;al=lg(/A\s*(\d{1,3}(?:\.\d+)?)\s*°?/)??lg(/(\d{2,3}(?:\.\d+)?)\s*°/);      const cm=SRC.match(/CH[°A]?0*(\d+(?:[.,]\d+)?)(?!\d*°)/)||(rr?null:LB.match(/CH\s*°?(\d+(?:\.\d+)?)/));if(cm)ch=TR_N(cm[1])}
    const mg=SRC.match(/^\d{3}L?(\d{3})R(\d{3})Z(\d)/);if(mg){dr=+mg[1]/10;rr=+mg[2]/100;c.z=mg[3]}
    const fr=SRC.match(/^FR (\d+(?:[.,]\d+)?) /);if(fr){dr=TR_N(fr[1]);const zd=SRC.match(/(\d) ?DENT/);if(zd)c.z=zd[1];const w=SRC.match(/ (ALU|TIT|INO|ACI) /);if(w)c.workMat=TR_MAT[w[1]][e]}
    const td=/TIGE\s*Ø/.test(SRC)&&SRC.match(/TIGE\s*Ø\s*(\d+(?:[.,]\d+)?)/);if(td){dr=null;dl=null;c.shank="Ø"+TR_F(TR_N(td[1]))}
    if(dr>200&&!inch)dr=null;
    const step=/ETA|CEN/.test(sub)||/[EÉ]TAG/i.test(lab);
    if(cat==="TR"||sub==="FIL"){const th=trThread(redo?lab:ref0)||trThread(lab)||trThread(ref0.replace(/^TR-?/,""));if(sub==="FIL"){const d2=g(/DC:\s*(\d+(?:[.,]\d+)?)/);if(d2)dr=d2;if(!dr){dr=null}const q=lab.replace(/^.*filet\w*\s*-?\s*/i,"").trim();if(q)c.type+=" "+q.replace(/\s+/g," ")}else if(th){c.type+=" "+th.n;dr=th.d;dl=null;if(th.n[0]!=="M"&&!inch){c.diameter=inTxt(th.i||String(+(th.d/25.4).toFixed(4)))}}else say("Filetage non reconnu","Thread not recognised")}
    if(step&&cat!=="TR"){const T=(coded?SRC.replace(/^(FT|AL)-(ETA|CEN)/,""):LB.toUpperCase()).split(/-?Z0?\d|-LU|QC/)[0].replace(/(\d)[.,]0+(?=\D|$)/g,"$1").replace(/H\d+/g,""),ds=(T.match(/\d+(?:[.,]\d+)?/g)||[]).map(TR_N).filter(v=>v>.4&&v<200);const L2=[...LB.matchAll(/Ø\s*(\d+(?:\.\d+)?)(?:\s*[xX]\s*(\d+(?:\.\d+)?))?/g)].flatMap(m=>[TR_N(m[1]),m[2]?TR_N(m[2]):null]).filter(Boolean),U=(L2.length>1?L2:ds).filter((v,i,A)=>A.indexOf(v)===i);if(U.length>1){dr=dl=null;c.diameter=U.sort((a,b)=>a-b).slice(0,3).map(TR_F).join("/")}}
    if(!c.diameter){if(dr!=null&&dr>0){c.diameter=TR_F(dr);if(dl!=null&&Math.abs(dl-dr)>.011)say(`Ø ${TR_F(dr)} dans la référence, Ø ${TR_F(dl)} dans le libellé`,`Ø ${TR_F(dr)} in the reference, Ø ${TR_F(dl)} in the label`)}else if(dl)c.diameter=TR_F(dl)}
    const D=parseFloat(c.diameter)||0;
    // the corner or the angle
    const mill=cat==="FR",ang=ar!=null&&al!=null&&Math.abs(ar-al)<=1.5?al:ar!=null?ar:al;let r=rr!=null?rr:rl;if(ar!=null&&al!=null&&!inch&&Math.abs(ar-al)>1.5&&!step)say(`${TR_F(ar)}° dans la référence, ${TR_F(al)}° dans le libellé`,`${TR_F(ar)}° in the reference, ${TR_F(al)}° in the label`);
    if(mill&&sub==="HEM"&&D){if(r!=null&&Math.abs(r-D/2)>.06)say(`Fraise boule Ø${TR_F(D)} avec R${TR_F(r)} : le rayon devrait être ${TR_F(D/2)}`,`Ball nose Ø${TR_F(D)} with R${TR_F(r)}: the radius should be ${TR_F(D/2)}`);else r=D/2}
    if(mill&&!inch&&rr!=null&&rl!=null&&Math.abs(rr-rl)>.0501)say(`R${TR_F(rr)} dans la référence, R${TR_F(rl)} dans le libellé`,`R${TR_F(rr)} in the reference, R${TR_F(rl)} in the label`);
    if(inch&&rr!=null&&rl!=null&&Math.abs(rr-rl)>.06)say(`Rayons différents : R${TR_F(rr/25.4)} et R${TR_F(rl/25.4)} (pouces)`,`Different radii: R${TR_F(rr/25.4)} and R${TR_F(rl/25.4)} (inches)`);
    if(mill&&D&&r>D/2+.06&&!/TON|SEG|FOR|CCV|3TN/.test(sub))say(`R${TR_F(r)} est plus grand que la moitié du Ø${TR_F(D)}`,`R${TR_F(r)} is bigger than half of Ø${TR_F(D)}`);
    if(mill){const lc=LB.match(/CH\s*°?\s*(\d+(?:\.\d+)?)/);if(rr&&lc&&!ch)say(`R${TR_F(rr)} dans la référence, chanfrein ${TR_F(TR_N(lc[1]))} dans le libellé`,`R${TR_F(rr)} in the reference, chamfer ${TR_F(TR_N(lc[1]))} in the label`);
      if(sub==="2T"&&D&&r&&Math.abs(r-D/2)<.03){c.type=typeName(TYPEMAP.FR.HEM[e]);if(!/h[eé]m/i.test(lab))say("Rayon égal à la moitié du Ø : mise en fraise boule","Radius equal to half the Ø: set as ball nose")}
      const A=ang!=null&&/CHA|BIC|CON|FORM|FOR|CCV|3TN|COT/.test(sub)&&ang>0?TR_F(ang)+"°":"";
      if(/CHA|BIC/.test(sub)||r===0&&A)c.ra=A||(r!=null?"R"+TR_F(r):"");else if(r>0)c.ra="R"+TR_F(r)+(A&&sub!=="COT"?" "+A:"");else if(ch)c.ra="CH"+TR_F(ch);else if(r===0)c.ra="R0";else if(A)c.ra=A}
    else if(/FT|PT/.test(cat)&&ang)c.ra=TR_F(ang)+"°";
    if(!coded&&!c.ra&&cat==="FR"&&r!=null)c.ra="R"+TR_F(r);
    if(!c.z&&!redo){const q=(R+" "+lab.toUpperCase()).match(/(?:^|[\s,(-])([1-9]|1\d)\s*(?:FL|FLT|FLUTES?|DENTS?|LEVRES|LÈVRES|TEETH)\b/)||(!coded&&(R+" "+lab.toUpperCase()).match(/(?:^|[\s,(-])Z\s*0?([1-9]\d?)\b/));if(q)c.z=q[1]}
    // an inch tool stays in inches: the size as it was written
    if(inch){const U=n=>inTxt(String(+(n/25.4).toFixed(4))),w=/^\d{5}$/.test(inT)?"0."+inT.slice(1):inT;if(c.diameter&&!/[/]/.test(c.diameter)&&+c.diameter)c.diameter=w&&Math.abs(inMm(w)-c.diameter)<.02?inTxt(w):U(+c.diameter);const q=/^R([\d.]+)(.*)$/.exec(c.ra||"");if(q&&+q[1])c.ra="R"+U(+q[1])+q[2]}
    // the rest of the reference
    c.z=c.z||TR_F(g(/(?:^|[- ])Z0*(\d+)/))||(LB.match(/\bZ\s*0*(\d+)/i)||[])[1]||"";
    let lu=g(/LU:?\s*0*(\d+(?:[.,]\d+)?)/),lt=g(/(?:LT|DT:)\s*0*(\d+(?:[.,]\d+)?)/),ld=g(/LD\s*0*(\d+(?:[.,]\d+)?)/),dd=g(/DD\s*0*(\d+(?:[.,]\d+)?)/);const box=ref0.match(/^(\d+)x(\d+)x(\d+)x(\d+)(?=\D|$)/i)||lab.match(/^(\d+)x(\d+)x(\d+)x(\d+)(?=\D|$)/i);if(box){lu=+box[3];lt=+box[4];const dt=(ref0+" "+lab).match(/DET\s*(\d+)/i);if(dt)ld=+dt[1];c.shank="Ø"+box[2];c.diameter=box[1];const q=(ref0+" "+lab).match(/R(\d+(?:[.,]\d+)?)/i);if(q)c.ra="R"+TR_F(TR_N(q[1]))}
    const dm=lab.match(/D[ée]talonn?age\s*(\d+)\s*mm\s*[àa]\s*Ø\s*(\d+(?:[.,]\d+)?)/i);if(dm){ld=+dm[1];dd=TR_N(dm[2])}
    if(lt&&ld&&ld>lt){say(`LT ${TR_F(lt)} et LD ${TR_F(ld)} étaient inversées`,`LT ${TR_F(lt)} and LD ${TR_F(ld)} were swapped`);[lt,ld]=[ld,lt]}else if(lt&&lu&&lu>=lt)say(`Longueur de coupe ${TR_F(lu)} et longueur totale ${TR_F(lt)}`,`Cutting length ${TR_F(lu)} and overall length ${TR_F(lt)}`);
    if(lu)c.cutLength=TR_F(lu);if(lt)c.oal=TR_F(lt);if(ld&&ld>=6)c.reach=TR_F(ld);if(dd)c.neckDia=TR_F(dd);const q=(SRC.match(/QC?\s*:?\s*Ø?\s*0*(\d+(?:[.,]\d+)?)/)||LB.match(/QC?\s*:?\s*Ø\s*(\d+(?:\.\d+)?)/i));if(q&&!c.shank)c.shank="Ø"+TR_F(TR_N(q[1]));
    const tol=!step&&(lab+" "+ref0).match(/\d\s*(H\d+)\b/);if(cat==="AL"&&tol&&!/BOR/.test(sub)){c.type+=" "+tol[1]}
    const tm=/HSS/i.test(R+" "+lab)?"HSS":/CAR|\bCB\b/.test(SRC)||/carb/i.test(lab+ref0)?EN?"Carbide":"Carbure":"",rv=/REV|RECV/.test(SRC)&&!/NON[- ]REV/.test(SRC)&&!/sans rev/i.test(lab);if(tm||rv)c.grade=tm?tm+(rv?EN?" · coated":" revêtu":""):EN?"Coated":"Revêtu";
    const wm=c.workMat?"":(SRC.match(/(?:^|-)(ALU|TIT|ACI|ACE|INO|INCO)(?:-|\s|$)/)||[])[1]||(/titan/i.test(lab)||/\bTi\b/.test(lab)?"TIT":/inox/i.test(lab)?"INO":"");if(wm)c.workMat=TR_MAT[wm][e];
    if(!cat)say("Type inconnu","Unknown type");if(!c.diameter&&cat!=="TR")say("Ø inconnu","Unknown Ø");
    if(cat==="FR"&&!c.ra&&c.diameter&&!/SCI|FIL|QUA/.test(sub))say("Rayon ou angle inconnu","Radius or angle unknown")}
  if(/\d[A-Z]+$/.test(code)&&code.length>5)say(`Code inhabituel : ${code}`,`Unusual code: ${code}`);
  if(redo)c.notes=[ref0.charAt(0).toUpperCase()+ref0.slice(1).replace(/\s+/g," "),c.notes].filter(Boolean).join(" · ");
  // columns that were already filled win over what is read in the text
  TOOLK.forEach(k=>{if(k!=="code"&&k!=="ref"&&k!=="lib"&&clean(x[k]))c[k]=/^(notes|location|supplier|grade|shank)$/.test(k)?String(x[k]).trim():normCell(k,x[k])});
  if(/^(?:in|inch|inches|"|''|po|pouces?)$/i.test(clean(x.unit)))["diameter","ra"].forEach(k=>{const v=String(c[k]||"");if(clean(x[k])&&/^R?[\d./ ]+$/.test(v)&&inTxt(v.replace("R","")))c[k]=(v[0]==="R"?"R":"")+inTxt(v.replace("R",""))});
  if(clean(x.type)&&(clean(x.diameter)||clean(x.insert)))chk.length=0;if(clean(x.check))chk.push(clean(x.check));
  const empty=!clean(c.type)&&!c.diameter;Object.keys(c).forEach(k=>{if(c[k]===""||c[k]==null)delete c[k]});if(c.type&&upOn())c.type=upStr(c.type);
  return{c,chk,cat,sub,base:B!==code?B:"",empty,poor:!coded&&!redo&&cat!=="PLQ"&&cat!=="TR"}}
/* the whole list: the same code twice is settled when one line says nothing, otherwise both are kept and shown */
function toolReadAll(rows,plain){const out=[],by=new Map(),drop=[];rows.forEach((x,i)=>{if(!clean(x.code)&&!clean(x.ref)&&!clean(x.lib))return;const r=toolRead(x,plain);r.i=i;r.src=x;if(!r.c.code){drop.push({...r,why:L("Pas de code","No code")});return}if(r.empty&&!plain){drop.push({...r,why:L("Ligne vide : ni type ni Ø","Empty line: no type, no Ø")});return}(by.get(r.c.code)||by.set(r.c.code,[]).get(r.c.code)).push(r)});
  const sg=r=>["type","diameter","ra","z","oal","cutLength","insert"].map(k=>normTy(r.c[k])).join("|");
  by.forEach((G,k)=>{let K=[];G.forEach(r=>{if(K.some(q=>sg(q)===sg(r)))drop.push({...r,why:L("Même ligne deux fois","The same line twice")});else K.push(r)});if(K.length>1&&K.some(r=>!r.poor)){const full=K.filter(r=>!r.poor),odd=r=>full.every(f=>["diameter","ra"].some(k=>r.c[k]&&f.c[k]&&r.c[k]!==f.c[k])||r.cat&&f.cat&&r.cat!==f.cat);const p=K.filter(r=>r.poor&&!odd(r));if(p.length&&p.length<K.length){p.forEach(r=>drop.push({...r,why:L(`Une ligne plus complète existe pour ${k}`,`A fuller line exists for ${k}`)}));K=K.filter(r=>!p.includes(r))}}
    K.forEach((r,j)=>{if(K.length>1){r.twin=K;r.chk.unshift(L(`${k} est donné à ${K.length} outils différents`,`${k} is given to ${K.length} different tools`));if(j)r.c.code=k+"-"+(j+1)}out.push(r)})});
  // a reground tool keeps the teeth and the grade of the original
  const m=new Map(out.map(r=>[r.c.code,r]));out.forEach(r=>{const b=!plain&&r.base&&m.get(r.base);if(b)["z","grade","workMat"].forEach(f=>{if(!r.c[f]&&b.c[f])r.c[f]=b.c[f]})});
  return{out:out.sort((a,b)=>natCmp(a.c.code,b.c.code)),drop}}
