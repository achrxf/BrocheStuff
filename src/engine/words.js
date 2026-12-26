/* ---------- words and units: the language of the tool types, inches, inserts ---------- */
/* ---- the types have their own language: it does not follow the language of the app ---- */
const tyL=()=>db&&db.tyLang==="en"?"en":"fr",tyE=()=>tyL()==="en"?1:0;
// said here, whatever the app speaks
function inLang(l,f){if(!l||l===LANG)return f();const o=LANG;LANG=l;try{return f()}finally{LANG=o}}
let TYX=null;
const tyX=()=>{if(TYX)return TYX;const P=[];Object.values(TYPEMAP).forEach(o=>Object.values(o).forEach(p=>P.push(p)));TYPEWORDS.forEach(w=>P.push([w[1],w[2]]));
  P.push(["TRÉFLEUR","PLUNGE MILL"],["FRAISE TORIQUE","BULL NOSE"],["FRAISE HÉMISPHÉRIQUE","BALL NOSE"],["FRAISE À RAINURER","SLOT MILL"],["FRAISE À ÉPAULER","SHOULDER MILL"],["FRAISE À PLAQUETTES","INDEXABLE MILL"],["FRAISE ÉBAUCHE","ROUGHING END MILL"],["FORET À PLAQUETTES","INDEXABLE DRILL"],["PALPEUR","PROBE"],["OUTIL À DRESSER","FACING TOOL"]);
  const fr=new Map(),en=new Map();P.forEach(([f,e])=>{const a=normTy(f),b=normTy(e);if(!fr.has(a))fr.set(a,e);if(!en.has(b))en.set(b,f)});return TYX={fr,en}};
// the standard word behind a word of his own
const tyStd=b=>{const N=db.typeNames||{},u=b.toUpperCase();return Object.keys(N).find(k=>String(N[k]).toUpperCase()===u)||""};
// one type in the other language. His own words stay, unless he gave their translation
function tyTr(s,to){if(!clean(s))return s;return String(s).split("\n").map(l=>{const b=typeBase(l);if(!b)return l;const k=normTy(b),own=(db.tyTr||{})[k];if(own&&own[to])return own[to]+clean(l).slice(b.length);
    const back=Object.entries(db.tyTr||{}).find(([,o])=>o&&["fr","en"].some(q=>q!==to&&o[q]&&normTy(o[q])===k));if(back&&back[1].w)return back[1].w+clean(l).slice(b.length);
    const X=tyX(),T=to==="fr"?X.fr:X.en,O=to==="fr"?X.en:X.fr;if(T.has(k)||!O.has(k))return l;const q=normTy(tyStd(b)),h=q&&O.get(q)||O.get(k),n=q&&T.has(q)?tyStd(b):typeName(h);return n+clean(l).slice(b.length)}).join("\n")}
// can this word be printed in that language?
const tyKnown=(b,l)=>{const X=tyX(),k=normTy(b);if((l==="fr"?X.fr:X.en).has(k))return true;if(tyTr(b,l)!==b)return true;const T=db.tyTr||{},o=T[k];if(o&&o[l==="fr"?"en":"fr"]&&!o[l])return true;return Object.values(T).some(q=>q&&q[l]&&normTy(q[l])===k)};
// the same tool has the same key in both languages
let TYC=new Map(),TYCN=null;
function tyKey(s){s=String(s||"");if(!s)return"";const sg=db.typeNames,s2=db.tyTr;if(!TYCN||TYCN[0]!==sg||TYCN[1]!==s2||TYC.size>5000){TYC=new Map();TYCN=[sg,s2]}let v=TYC.get(s);if(v!=null)return v;const X=tyX();
  v=s.split("\n").map(l=>{const b=typeBase(l),rest=clean(l).slice(b.length);if(!b)return"";let k=normTy(b);if(!X.fr.has(k)&&!X.en.has(k)){const w=Object.values(s2||{}).find(o=>o&&(normTy(o.fr)===k||normTy(o.en)===k));if(w&&w.w)k=normTy(w.w);const q=tyStd(w&&w.w||b);if(q)k=normTy(q)}if(!X.fr.has(k)&&X.en.has(k))k=normTy(X.en.get(k));return(k+" "+normTy(rest)).trim()}).join(" ").replace(/\s+/g," ").trim();TYC.set(s,v);return v}
const TYMAT=[["Titane","Titanium"],["Acier","Steel"],["Inox","Stainless"],["Carbure revêtu","Carbide · coated"],["Carbure","Carbide"],["HSS revêtu","HSS · coated"],["Revêtu","Coated"]];
const matTr=(v,to)=>{const p=TYMAT.find(p=>p[to==="fr"?1:0]===clean(v));return p?p[to==="fr"?0:1]:v};
const tyOther=()=>{const to=tyL();return db.catalog.reduce((n,c)=>n+(clean(c.type)&&tyTr(c.type,to)!==c.type?1:0),0)};
// every tool, assembly and open sheet; the validated sheets stay as they were signed
function tyConvert(to){const back=[],l0=db.tyLang,put=(o,k,f)=>{if(!o||!clean(o[k]))return false;const v=f(o[k],to);if(v===o[k])return false;back.push([o,k,o[k]]);o[k]=v;return true};let n=0;
  db.catalog.forEach(c=>{if(put(c,"type",tyTr))n++;put(c,"grade",matTr);put(c,"workMat",matTr)});(db.assemblies||[]).forEach(a=>{if(put(a.tool,"type",tyTr))a.sig=asmSig(a.tool)});(db.insCut||[]).forEach(x=>put(x,"type",tyTr));
  db.articles.forEach(a=>{if(!isDone(a))(a.tools||[]).forEach(x=>put(x,"type",tyTr))});db.tyLang=to;delete db.tyKeep;CIDX.arr=null;saveDB();
  return{n,undo(){back.forEach(([o,k,v])=>{o[k]=v});(db.assemblies||[]).forEach(a=>{a.sig=asmSig(a.tool)});if(l0)db.tyLang=l0;else delete db.tyLang;CIDX.arr=null;saveDB()}}}

/* ---- inches: written 0.5" or 1/2", everywhere. Compared with millimetres by their real size ---- */
const INMARK=/(\d)\s*(?:"|''|”|″|’’|INCH(?:ES)?|IN\.?|POUCES?)\s*$/i;
const isIn=v=>/\d"\s*$/.test(String(v||""));
const inVal=s=>{s=String(s).replace(",",".").trim();let m=s.match(/^(?:(\d+)[\s-]+)?(\d+)\/(\d+)$/);if(m)return+m[3]?(+m[1]||0)+m[2]/m[3]:null;return/^\d*\.?\d+$/.test(s)?parseFloat(s):null};
// a number of inches as it is written: 1/2", 0.5"
const inTxt=s=>{const v=inVal(s);if(!v)return"";s=String(s).trim();return(/\//.test(s)?s.replace(/[\s-]+(?=\d+\/)/," "):String(+v.toFixed(4)))+'"'};
// what was typed, if it says inches
const inOf=v=>{v=String(v||"").trim();return INMARK.test(v)?inTxt(v.replace(INMARK,"$1")):""};
const inMm=v=>{const n=inVal(String(v).replace(/"\s*$/,"").replace(/^[RrØø]\s*/,""));return n==null?null:+(n*25.4).toFixed(3)};
const r2=n=>String(Math.round(n*100+1e-6)/100);
const mmTxt=(k,v)=>{if(!isIn(v))return v;const n=inMm(v);if(n==null)return v;return(/^\s*R/i.test(v)?"R":"")+(k==="ra"?r2(n):String(+n.toFixed(3)))};
// a size on paper: as it is written, in mm, or both
const UNITK=["diameter","ra","ls","oal"];
const unitOut=(x,u)=>{if(!u||u==="w"||!UNITK.some(k=>String(x[k]||"").includes('"')))return x;const y={...x};UNITK.forEach(k=>{if(!String(y[k]||"").includes('"'))return;const Q=String(y[k]).split("\n");y[k]=(u==="mm"?Q.map(v=>mmTxt(k,v)):Q.flatMap(v=>isIn(v)?[v,mmTxt(k,v)+" mm"]:[v])).join("\n")});return y};
// what is printed: the words in the language of the template, the sizes in its unit
const outRows=(R,o)=>{const l=o&&o.lang,u=o&&o.unit;return!l&&(!u||u==="w")?R:R.map(x=>unitOut(l&&!x._total&&clean(x.type)?{...x,type:upOn()?upStr(tyTr(x.type,l)):tyTr(x.type,l)}:x,u))};
// the inch tools read before version 4.4 were turned into mm, their inches kept in the notes
const INOLD=/(?:\s*·\s*)?(?:En pouces|In inches)\s*:\s*([^·\n]*)/i;
function inOldOf(c){const m=String(c.notes||"").match(INOLD);if(!m||isIn(c.diameter))return null;const d=(m[1].match(/(?:^|\s)(\d+\/\d+|\d*[.,]?\d+)(?=\s|$)/)||[])[1],r=(m[1].match(/R\s*0*([.,]?\d*[.,]?\d+)/i)||[])[1],o={},near=(a,b,e)=>a!=null&&b!=null&&Math.abs(a-b)<=e;
  if(d){const s=/^\d{5}$/.test(d)?"0."+d.slice(1):d;if(near(inMm(s),numD(c.diameter),.03))o.diameter=inTxt(s)}
  if(/^R/i.test(c.ra||"")&&numD(c.ra)){const q=numD(c.ra)/25.4,s=r?String(r).replace(/^[.,]/,"0.").replace(",","."):"";if(s&&near(inMm(s),numD(c.ra),.03))o.ra="R"+inTxt(s);else if(o.diameter&&near(numD(c.ra)*2,numD(c.diameter),.03))o.ra="R"+inTxt(String(+q.toFixed(4)))}
  return o.diameter?{...o,notes:String(c.notes).replace(INOLD,"").replace(/^\s*·\s*/,"").trim()}:null}
const inOld=()=>db.catalog.filter(c=>INOLD.test(c.notes||"")&&inOldOf(c));
function inFix(){const back=[];inOld().forEach(c=>{const o=inOldOf(c);back.push([c,{diameter:c.diameter,ra:c.ra,notes:c.notes}]);Object.assign(c,o);if(!o.notes)delete c.notes;c.updatedAt=Date.now()});CIDX.arr=null;saveDB();return{n:back.length,undo(){back.forEach(([c,o])=>Object.assign(c,o));CIDX.arr=null;saveDB()}}}

/* ---- inserts: the operator looks for the insert's code, the line stays the cutter's ---- */
const insTy=s=>/^(PLAQUETTE|PLQ|INSERT)\b/.test(tyKey(s));
const isIns=c=>!!c&&insTy(c.type);
// the insert a cutter takes, when it has a code of its own in the list
const insOf=c=>{if(!c||isIns(c))return null;const i=linesOf_(c.insert).map(v=>C_(normCode(v))).find(isIns);return i||null};
// the cutters known to carry this insert: the ones he said, the ones of his list, the ones of his sheets
function insAll(only){const out=new Map(),add=(code,x,w)=>{code=normCode(code);if(only&&code!==only||!clean(x.type)||insTy(x.type))return;if(!out.has(code))out.set(code,new Map());const m=out.get(code),o={type:clean(x.type),diameter:clean(x.diameter),ra:clean(x.ra),z:clean(x.z)},k=[tyKey(o.type),cmpV("diameter",o.diameter),cmpV("ra",o.ra)].join("|"),h=m.get(k);if(h){h.w+=w;if(!h.z)h.z=o.z}else m.set(k,{...o,w})},I=new Set(db.catalog.filter(isIns).map(c=>normCode(c.code)));
  (db.insCut||[]).forEach(x=>add(x.c,x,100));db.catalog.forEach(c=>{const i=clean(c.insert)&&insOf(c);if(i)add(i.code,c,50)});db.articles.forEach(a=>(a.tools||[]).forEach(x=>{const c=normCode(x.code);if(c&&I.has(c))add(c,x,1)}));
  out.forEach((m,k)=>out.set(k,[...m.values()].sort((a,b)=>b.w-a.w).map(o=>{delete o.w;return o})));return out}
const insCuts=code=>insAll(normCode(code)).get(normCode(code))||[];
function insKeep(code,x){code=normCode(code);if(!clean(x.type)||insTy(x.type))return;const o={c:code,type:clean(x.type),diameter:clean(x.diameter),ra:clean(x.ra),z:clean(x.z)},k=q=>[q.c,tyKey(q.type),cmpV("diameter",q.diameter),cmpV("ra",q.ra)].join("|");db.insCut=[o,...(db.insCut||[]).filter(q=>k(q)!==k(o))].slice(0,2000)}

/* ---- the holders: a list to keep, or not ---- */
const holdOn=()=>!db?false:db.holdOn!=null?!!db.holdOn:(db.holders||[]).length>0;
// the holders written on the sheets and not in the list yet
const holdLoose=()=>{const m=new Map(),add=v=>splitHolders(v).forEach(h=>{if(h.length>2&&!H_(h))m.set(h,(m.get(h)||0)+1)});db.articles.forEach(a=>(a.tools||[]).forEach(x=>add(x.holder)));asmList().forEach(a=>add(a.tool.holder));return[...m.keys()]};
/* ---- the magazine of a machine: an assembly with a number is in it, without one it is beside it ---- */
const magOf=mid=>{const I=[],O=[];asmList().forEach(a=>{if(!asmFor(a,mid))return;(asmTn(a)[mid]?I:O).push(a)});I.sort((p,q)=>(tNum(asmTn(p)[mid])??1e9)-(tNum(asmTn(q)[mid])??1e9)||(q.usedAt||0)-(p.usedAt||0));O.sort((p,q)=>natCmp(p.tool.code||p.tool.type||"",q.tool.code||q.tool.type||"")||natCmp(p.code,q.code));return{in:I,out:O}};
// the assembly numbers are for those who want them
const asmShow=()=>!!(db&&db.asmNo),asmNm=a=>asmShow()||!a?a&&a.code:clean(a.tool.code)||typeBase(a.tool.type)||a.code;
// what an insert is, when the line only has its code
const asmTool=x=>{const c=!clean(x.type)&&clean(x.code)&&C_(x.code);return c?{...x,type:c.type,insert:x.insert||c.insert}:x};
const coneOff=(h,mid)=>{const mc=normCone((M(mid)||{}).cone);if(!mc)return"";for(const k of splitHolders(h)){const c=refCone(k);if(c&&c!==mc)return c}return""};
// where a tool sits: H1 T05, M4 beside its magazine
const magWhere=code=>{code=normCode(code);const O=[];asmList().forEach(a=>{if(normCode(a.tool.code||"")!==code)return;const N0=asmTn(a),K=Object.keys(N0).filter(i=>M(i)&&N0[i]&&asmFor(a,i));if(K.length)K.forEach(i=>O.push([mShort(M(i))+" "+N0[i],i]));else if(a.mid&&M(a.mid)&&a.mid!=="nomachine")O.push([mShort(M(a.mid))+L(" (hors magasin)"," (not in it)"),a.mid])});return O.filter((o,i)=>O.findIndex(q=>q[0]===o[0])===i)};
const magAt=(mid,T,not)=>asmList().find(a=>a!==not&&asmFor(a,mid)&&asmTn(a)[mid]===T)||null;
// a number is given alone only when its place is free
const magFree=(a,mid,T)=>{T=normT(T);if(!a||!mid||!/^T\d+$/.test(T)||asmTn(a)[mid]||magAt(mid,T,a))return false;return asmSetTn(a,mid,T)};
const magNext=mid=>{const u=new Set(asmList().filter(a=>asmFor(a,mid)).map(a=>tNum(asmTn(a)[mid])).filter(v=>v!=null));let n=1;while(u.has(n))n++;return"T"+String(n).padStart(2,"0")};
