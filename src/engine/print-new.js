/* ---------- the new print design ("Épuré"): one typeface, a big article number, quiet lines, nothing ever cut off ----------
   A cell is a list of lines, a line a list of runs {s text, w weight, z size, c colour}. The PDF and the Excel are drawn from the same cells. */
// colours that also work without colour: all of them are dark, so a black and white printer keeps the text sharp, and none of them is
// the only thing that says something (validated is a full badge with a tick, not validated an empty dashed one)
const PN={ink:[20,20,22],mid:[62,62,68],soft:[92,92,98],hair:[120,120,126],red:[165,20,26],green:[18,92,54],blue:[23,70,150],white:[255,255,255],tint:[251,243,242],band:[241,234,233]},PHAIR=.12;
const PNF={4:"Inter4",5:"Inter5",6:"Inter6",7:"Inter7",d:"InterD"};
const PT2MM=0.3528;
const pnClean=s=>String(s??"").replace(/∠/g,"°").replace(/⌀/g,"Ø").replace(/\r/g,"").replace(/[\u00ad\u200b-\u200f\ufeff]/g,"").replace(/\u202f|\u2009/g,"\u00a0").replace(/[‑‐]/g,"-");
const pnLines=v=>pnClean(v).split("\n").map(x=>x.trim()).filter((x,i,A)=>x||A.slice(i+1).some(Boolean));

function printPlan(data){
  const EN=LANG==="en",S=EN?{more:"continued",doc:"Tool list",ix:"Rev.",ref:"Reference",prog:"Program",mach:"Machine",mat:"Material",ph:"Phase",pt:"Phase time",tt:"Total time",notes:"Notes",prep:"Prepared by",appr:"Approved by",date:"Date",ok:"Validated",no:"Not validated",page:"Page",printed:"Printed",revs:"Revisions",why:"Reason",by:"Validated by",ins:"Insert",loc:"Loc.",ready:"Ready",pm:"Prep  Mount"}
    :{more:"suite",doc:"Fiche outils",ix:"Indice",ref:"Référence",prog:"Programme",mach:"Machine",mat:"Matière",ph:"Phase",pt:"Temps phase",tt:"Temps total",notes:"Remarques",prep:"Établi par",appr:"Approuvé par",date:"Date",ok:"Validée",no:"Non validée",page:"Page",printed:"Imprimé le",revs:"Révisions",why:"Motif",by:"Validé par",ins:"Plaq.",loc:"Empl.",ready:"Prêt",pm:"Prép.  Monté"};
  const cfg=data.cols||normCfg(null),O=normOpt(cfg.opt);O.info=(cfg.opt&&Array.isArray(cfg.opt.info)?cfg.opt.info:O.info).filter(k=>INFOK.includes(k));
  const a=data.article||{},tools=realTools(data.tools),STY=cfg.style||{},hid=new Set(cfg.hidden||[]),J=cfg.joinTo||{};
  const all=["t",...(cfg.order||normOrder(null,cfg.extra||[]))],on=k=>k==="t"||!hid.has(k)&&(!k.startsWith("x_")||(cfg.extra||[]).some(x=>xKey(x.id)===k));
  const parent=k=>{const p=J[k];return p&&p!==k&&on(p)&&!J[p]?p:null};
  const cols=all.filter(k=>on(k)&&(k==="t"||!parent(k))),subs=k=>all.filter(j=>j!=="t"&&on(j)&&parent(j)===k);
  const label=k=>pnClean(clean((cfg.labels||{})[k])||({t:EN?"Tool":"Outil",corr:EN?"Offsets":"Corr.",ra:"R / °",code:"Code",loc:t("colLoc"),holder:t("colHolder"),insert:t("colIns")})[k]||colLabel(k,cfg));
  const fmt=(k,v)=>{if(k==="diameter"){const d=normDia(v);return d?"Ø"+d:v}if(k==="ra"){const r=normRA(v);return r.kind==="R"?"R"+r.val:r.kind==="A"?r.val+"°":v}if(k==="ls"||k==="oal")return v.replace(",",".").replace(/\s*\+\s*/g,"+");return /^(insert|code|asm)$/.test(k)?v.toUpperCase():v};
  // the look of each column: weight, size
  const BASE={t:["d",10,"red"],asm:[6,8],op:[4,8],type:[7,8.4],diameter:[7,9],ra:[5,8.8],insert:[5,8],ls:[7,9.8],oal:[5,8.8],z:[5,8.8],holder:[5,8.4],code:[7,8.6],loc:[5,7.8],time:[5,8.2],life:[5,8.2]};
  const SC={red:"red",blue:"blue",grey:"mid",green:"green"};
  const run=(k,s,sub)=>{const st=STY[k]||{},b=BASE[k]||[5,8.8];let w=b[0],z=sub?Math.min(b[1],7.8):b[1];if(st.b===true)w=7;else if(st.b===false)w=4;if(st.k)z*=st.k;return{s:st.u?String(s).toUpperCase():String(s),w,z,c:st.c&&SC[st.c]?SC[st.c]:b[2]||"ink"}};
  const lab=s=>({s,w:4,z:7,c:"mid"}),none=k=>[{s:"–",w:4,z:9,c:"soft"}];
  const own=(x,k)=>{
    if(k==="t")return[[run(k,x._total?String(x.t):normT(x.t)||clean(x.t)||"–")]];
    if(k==="corr"){const h=corrV(x.corrH),d=corrV(x.corrD);return[["H",h,"corrH"],["D",d,"corrD"]].map(([l,v])=>[lab(l+" "),v?{...run("corr",v),w:6,z:8.6*((STY.corr||{}).k||1)}:{s:"–",w:4,z:8,c:"soft"}])}
    const Ls=pnLines(x[k]).map(v=>fmt(k,v));if(!Ls.length)return x._total?[]:k==="op"||k==="loc"||k.startsWith("x_")?[]:k==="ls"?[[{s:"",w:4,z:9,c:"soft",box:1}]]:[none(k)];
    if(k==="holder"&&Ls.length===1&&/\s\+\s/.test(Ls[0])){const p=Ls[0].split(/\s+\+\s+/);return p.map((v,i)=>[run(k,(i?"+ ":"")+v)])}
    return Ls.map(v=>[run(k,v)])};
  const cell=(x,k)=>{const out=own(x,k);if(x._total)return out;const sb=subs(k);
    const dim=sb.filter(j=>j==="diameter"||j==="ra"),rest=sb.filter(j=>!dim.includes(j));
    if(dim.length){const r=dim.flatMap(j=>pnLines(x[j]).slice(0,1).map(v=>({...run(j,fmt(j,v)),z:8.8*((STY[j]||{}).k||1)})));if(r.length)out.push(r.flatMap((q,i)=>i?[{s:"  ",w:4,z:8.8,c:"ink"},q]:[q]));[...Array(9).keys()].slice(1).forEach(n=>{const m=dim.flatMap(j=>pnLines(x[j]).slice(n,n+1).map(v=>({...run(j,fmt(j,v)),z:8.8})));if(m.length)out.push(m.flatMap((q,i)=>i?[{s:"  ",w:4,z:8.8,c:"ink"},q]:[q]))})}
    rest.forEach(j=>{if(j==="corr"){const h=corrV(x.corrH),d=corrV(x.corrD);if(h||d)out.push([lab("H "),run("corr",h||"–",1),lab("  D "),run("corr",d||"–",1)]);return}
      pnLines(x[j]).forEach((v,i)=>out.push([...(i||j==="asm"?[]:[lab((j==="loc"&&!clean((cfg.labels||{}).loc)?S.loc:j==="insert"&&!clean((cfg.labels||{}).insert)?S.ins:label(j))+" ")]),run(j,fmt(j,v),1)]))});
    if(k==="type"&&O.tnotes&&clean(x.notes))pnLines(x.notes).forEach(v=>out.push([{s:v,w:4,z:7.6,c:"mid"}]));
    return out.length?out:k==="op"||k==="loc"||k.startsWith("x_")?[]:[none(k)]};
  if(O.chk)cols.push("chk");
  const info=O.info.filter(k=>k!=="phase"||clean(a.phase)).map(k=>[({reference:S.ref,program:S.prog,machine:S.mach,material:S.mat,phase:S.ph,ptime:S.pt,ttime:S.tt})[k],k,({reference:1.35,program:1,machine:1.5,material:1,phase:.55,ptime:.75,ttime:.75})[k]]);
  return{S,cfg,O,a,tools,cols,label:k=>k==="chk"?(O.chk>1?S.pm:S.ready):[label(k),...subs(k).filter(j=>j==="diameter"||j==="ra").map(label)].join(" · "),cell:(x,k)=>k==="chk"?[]:cell(x,k),info,revs:O.revs&&Array.isArray(data.revs)?data.revs.slice(-5):[],stamp:data.stamp,center:k=>k==="z"}}

/* the little drawing of the tool, in lines (the same as on screen) */
function pdfGlyph(doc,ty,x,y,S){const sc=S/28,src=(GLY.find(g=>g[0].test(ty||"-"))||GLY[GLY.length-1])[1];doc.setDrawColor(0,0,0);doc.setLineWidth(.24);doc.setLineJoin("round");doc.setLineCap("round");const X=v=>x+v*sc,Y=v=>y+v*sc;
  (src.match(/<[^>]+>/g)||[]).forEach(tag=>{const at=k=>{const m=tag.match(new RegExp("\\b"+k+'="([^"]*)"'));return m?m[1]:null};if(/^<circle/.test(tag)){doc.circle(X(+at("cx")),Y(+at("cy")),+at("r")*sc,"S");return}if(/^<rect/.test(tag)){doc.rect(X(+at("x")),Y(+at("y")),at("width")*sc,at("height")*sc,"S");return}
    const T=(at("d")||"").match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)/g)||[];let i=0,c="",px=0,py=0,sx=0,sy=0,open=false;const n=()=>+T[i++],to=(a,b)=>{px=a;py=b;doc.lineTo(X(a),Y(b));open=true};
    while(i<T.length){if(/[a-zA-Z]/.test(T[i]))c=T[i++];const rel=c===c.toLowerCase(),ox=rel?px:0,oy=rel?py:0;switch(c.toLowerCase()){
      case"m":px=sx=ox+n();py=sy=oy+n();doc.moveTo(X(px),Y(py));c=rel?"l":"L";break;case"l":{const a=ox+n(),b=oy+n();to(a,b);break}case"h":to(ox+n(),py);break;case"v":to(px,oy+n());break;case"z":doc.close();px=sx;py=sy;break;
      case"c":{const p=[ox+n(),oy+n(),ox+n(),oy+n(),ox+n(),oy+n()];doc.curveTo(X(p[0]),Y(p[1]),X(p[2]),Y(p[3]),X(p[4]),Y(p[5]));px=p[4];py=p[5];open=true;break}
      case"a":{const rx=n(),ry=n();n();const lg=n(),sw=n(),ex=ox+n(),ey=oy+n(),dx=(px-ex)/2,dy=(py-ey)/2;let k=Math.hypot(dx/rx,dy/ry),RX=rx,RY=ry;if(k>1){RX*=k;RY*=k}const q=Math.sqrt(Math.max(0,(RX*RX*RY*RY-RX*RX*dy*dy-RY*RY*dx*dx)/(RX*RX*dy*dy+RY*RY*dx*dx)||0))*(lg===sw?-1:1),cx=q*RX*dy/RY+(px+ex)/2,cy=-q*RY*dx/RX+(py+ey)/2,t0=Math.atan2((py-cy)/RY,(px-cx)/RX);let t1=Math.atan2((ey-cy)/RY,(ex-cx)/RX);if(sw&&t1<t0)t1+=2*Math.PI;if(!sw&&t1>t0)t1-=2*Math.PI;for(let u=1;u<=10;u++){const g=t0+(t1-t0)*u/10;doc.lineTo(X(cx+RX*Math.cos(g)),Y(cy+RY*Math.sin(g)))}px=ex;py=ey;open=true;break}
      default:i=T.length}}if(open)doc.stroke()});doc.setLineCap("butt")}

function makePDFNew(data){let logoCut=null,drawCut=null,infoW=null;
  const P=printPlan(data),{S,O,a,tools,cols}=P,{jsPDF}=window.jspdf,doc=new jsPDF({unit:"mm",format:"a4",compress:true});
  for(const [n,b] of Object.entries(FONTS_NEW)){doc.addFileToVFS(n+".ttf",b);doc.addFont(n+".ttf",n,"normal")}
  const X0=14,X1=196,W=X1-X0;
  const font=(w,z)=>{doc.setFont(PNF[w],"normal");doc.setFontSize(z)},ink=c=>doc.setTextColor(...PN[c]),fill=c=>doc.setFillColor(...PN[c]),pen=(c,w)=>{doc.setDrawColor(...PN[c]);doc.setLineWidth(w)};
  const tw=s=>doc.getTextWidth(String(s)),line=(x1,y1,x2,y2,c,w)=>{pen(c,w);doc.line(x1,y1,x2,y2)};
  const say=(s,x,y,w,z,c,al,cs)=>{font(w,z);ink(c);s=pnClean(s);const k=cs||0,len=tw(s)+k*Math.max(0,s.length-1);doc.text(s,al==="r"?x-len:al==="c"?x-len/2:x,y,k?{charSpace:k}:{});return len};
  // the size that fits a width, down to a floor; below the floor the text goes on two lines
  const fitZ=(s,w,z,max,min)=>{font(w,z);while(z>min&&tw(s)>max){z-=.2;font(w,z)}return z};
  const wrap=(s,max)=>{const out=[];let c="";String(s).split(/\s+/).forEach(q=>{const n=c?c+" "+q:q;if(c&&tw(n)>max){out.push(c);c=q}else c=n});if(c)out.push(c);return out};
  // ---- column widths: what the text needs, then the room left goes to the text columns
  const PADX=3.1,runsW=(r,f)=>r.reduce((n,q)=>{font(q.w,q.z*f);return n+tw(q.s)},0);
  let GW=0;const FIX={chk:O.chk>1?19:12},CELL=new Map();tools.forEach(x=>cols.forEach(k=>{let m=CELL.get(x);if(!m)CELL.set(x,m={});m[k]=P.cell(x,k)}));
  const wrapOK=k=>/^(type|holder|op|insert|loc)$/.test(k)||k.startsWith("x_");
  const headW=k=>{font(6,7.4);return Math.max(...P.label(k).split(/\s+(?!·)/).map(q=>tw(q)))};
  const need=(k,f,tight)=>{if(FIX[k])return FIX[k];let m=headW(k)*(tight?.9:1);tools.forEach(x=>CELL.get(x)[k].forEach(r=>{let w=runsW(r,f);
      if(tight&&wrapOK(k)&&r.length<=2){const q=r[r.length-1];font(q.w,q.z*f);const words=q.s.split(/\s+/),big=Math.max(...words.map(v=>tw(v))),lead=r.length>1?runsW(r.slice(0,1),f):0;w=lead+Math.max(big,words.length>1?tw(q.s)*.56:0)}m=Math.max(m,w+(k==="type"?GW:0))}));
    return Math.max(k==="t"?12:k==="ls"?9:7,m+PADX+(k==="t"?1:0))};
  // ---- the bottom of the last page is measured first: the table takes what is left
  const SG=[[S.prep,"preparedBy","prep",38],[S.appr,"approvedBy","appr",38],[S.date,"date","date",25]].filter(s=>O[s[2]]),SW=SG.reduce((n,s)=>n+s[3],0);
  const NW=W-SW;font(5,9);const NT=O.notes?pnLines(a.notes).flatMap(s=>wrap(s,NW-6.4)):[],NZ=NT.length>5?7.4:9;if(NZ<8){font(5,NZ);NT.splice(0,NT.length,...pnLines(a.notes).flatMap(s=>wrap(s,NW-6.4)))}
  let BH=O.notes||SG.length?Math.max(10.6,5.4+NT.length*NZ*PT2MM*1.28+1.4):0,RVH=P.revs.length?7+P.revs.length*5.2+3:0,BOT=288.6;
  // with few tools the small print has room to be bigger; the main text never changes
  const XS=tools.length<=16?1.14:1;
  let LAST=BOT-BH-RVH-(BH||RVH?2.6:0);const LIM=287.6,TOP=20.4+20.4+(P.info.length?15.2:3.6)+7,DN=O.dens==="a"?1.28:O.dens==="c"?.82:1,GW0=O.pic!==false&&cols.includes("type")?7.2:0;
  let F=1,CW=null;const SM=(f,tight)=>{const w=cols.map(k=>need(k,f,tight)),q=w.reduce((p,x)=>p+x,0);return q<=W+.01?w:null},nR0=tools.length+(O.blank||0);
  // the size asked for in the template (large only when it fits); smaller when there is no room, never cut
  const CAP=O.txt==="s"?.9:1;
  if(nR0&&O.txt==="l")for(const f of[1.3,1.24,1.16,1.08]){GW=GW0*f;const w=SM(f,false);if(w&&nR0*10.4*f*Math.min(1,DN)<=LAST-TOP){F=f;CW=w;break}}
  if(!CW)for(const f of[1,.96,.9,.88,.84,.8,.76,.72,.68,.64,.6]){if(f>CAP)continue;for(const g of f>=.88?[GW0*f,0]:[0]){for(const tight of[false,true]){GW=g;CW=SM(f,tight);if(CW)break}if(CW)break}if(CW){F=f;break}}
  if(!CW){F=.6;GW=0;const w=cols.map(k=>need(k,F,true)),q=w.reduce((p,x)=>p+x,0);CW=w.map(x=>x*W/q)}
  {let left=W-CW.reduce((p,q)=>p+q,0);if(left>.05){// first up to the one-line width, then shared out
      const nat=cols.map(k=>need(k,F,false)),miss=nat.map((n,i)=>Math.max(0,n-CW[i])),ms=miss.reduce((p,q)=>p+q,0);if(ms>0){const g=Math.min(1,left/ms);CW=CW.map((w,i)=>w+miss[i]*g);left-=ms*g}
      if(left>.05){const G=cols.map(k=>k==="type"?2.6:k==="holder"?2:k==="op"?1.8:k==="chk"||k==="t"?.3:k.startsWith("x_")||k==="insert"||k==="loc"?1:.7),gs=G.reduce((p,q)=>p+q,0);CW=CW.map((w,i)=>w+left*G[i]/gs)}}}
  const CX=[];{let x=X0;CW.forEach(w=>{CX.push(x);x+=w})}
  // ---- a cell laid out in its column: nothing is ever cut (the text wraps, and only then gets smaller)
  const lay=(cl,k,i)=>{const max=CW[i]-PADX-(k==="type"?GW:0),out=[];cl.forEach(r=>{let R=r.map(q=>({...q,z:q.z*F}));if(XS>1&&F>=.88){const B_=R.map(q=>q.z<=7.9?{...q,z:q.z*XS}:q);if(runsW(B_,1)<=max+.05)R=B_}
      if(runsW(R,1)<=max+.05){out.push(R);return}
      const lead=R.length>1?R.slice(0,-1):[],q=R[R.length-1],lw=runsW(lead,1);
      if(wrapOK(k)&&/\s/.test(q.s)){font(q.w,q.z);let zz=q.z;const big=()=>{font(q.w,zz);return Math.max(...q.s.split(/\s+/).map(v=>tw(v)))};while(zz>4.6&&big()>max-lw)zz-=.2;font(q.w,zz);wrap(q.s,max-lw).forEach((s,n)=>out.push(n?[{...q,s,z:zz,dx:lw}]:[...lead,{...q,s,z:zz}]));return}
      let g=1;while(g>.5&&runsW(R,g)>max)g-=.02;if(runsW(R,g)<=max+.05){out.push(R.map(x=>({...x,z:x.z*g})));return}
      // one long word at the smallest size: cut into pieces rather than hidden
      const z=q.z*g;font(q.w,z);let c="";const parts=[];for(const ch of q.s){if(c&&tw(c+ch)>max-lw){parts.push(c);c=ch}else c+=ch}parts.push(c);parts.forEach((s,n)=>out.push(n?[{...q,s,z}]:[...lead,{...q,s,z}]))});return out};
  const lh=r=>Math.max(...r.map(q=>q.z),5)*PT2MM*1.2;
  const roomy=DN,RH0=(F>1?10.4*F:tools.length>18?8.2:tools.length>14?8.8:9.6)*roomy;
  const ROWS=tools.map(x=>{const c=cols.map((k,i)=>lay(CELL.get(x)[k],k,i)),h=Math.max(RH0,...c.map(ls=>ls.reduce((n,r)=>n+lh(r),0)+3.2*roomy)),m=Math.min(h,Math.max(7,...c.map(ls=>ls.reduce((n,r)=>n+lh(r),0)+1.6)));return{x,c,h,m}});
  // where a phase starts, the two lines around it stand a little apart
  const apart=(R,p,v)=>{R[p]=v;R.h+=v;R.m+=v};ROWS.forEach((R,i)=>{if(R.x._ph){apart(R,"pt",1.5);if(i)apart(ROWS[i-1],"pb",1.5)}if(R.x._phE)apart(R,"pb",1.3)});
  // room to sign when the page has it; a full page keeps the low strip
  if(SG.length&&BH){const free=LAST-TOP-9-ROWS.reduce((n,r)=>n+r.h,0),g=Math.min(8,free);if(g>=3){BH+=g;LAST-=g}}

  // ---- the header of page 1
  // validated: black with its tick. Not validated: an empty frame. No colour needed to tell them apart
  const pill=(xr,y)=>{const ok=P.stamp&&P.stamp.done;if(!P.stamp)return;const d=ok&&P.stamp.ts?when(P.stamp.ts):"",s=ok?[S.ok,d,P.stamp.who].filter(Boolean).join("  ·  "):S.no;font(6,7.8);const w=tw(s)+(ok?10:6.4),x=xr-w;
    if(ok){fill("green");doc.roundedRect(x,y,w,6,3,3,"F");pen("white",.5);doc.setLineCap("round");doc.setLineJoin("round");doc.lines([[1,1],[1.9,-2.1]],x+3.1,y+3.05,[1,1],"S",false);doc.setLineCap("butt");font(6,7.8);doc.setTextColor(255,255,255);doc.text(s,x+7.4,y+4.15)}
    else{pen("red",.35);doc.setLineDashPattern([1.1,.8],0);doc.roundedRect(x,y,w,6,3,3,"S");doc.setLineDashPattern([],0);say(s,x+3.2,y+4.15,6,7.8,"red")}return w};
  function drawing(x,y){// what Ø, R, LS, LT and Z mean
    const cy=y+8.2,h=2,xh=x+9.5,xt=x+37;pen("ink",.25);fill("white");doc.roundedRect(x,cy-4.4,6.8,8.8,.7,.7,"FD");doc.lines([[2.7,1.1],[0,6.6],[-2.7,1.1]],x+6.8,cy-4.4,[1,1],"FD",true);
    pen("ink",.4);doc.lines([[xt-xh-.8,0],[.8,.8],[0,h*2-1.6],[-.8,.8],[-(xt-xh-.8),0]],xh,cy-h,[1,1],"FD",true);pen("ink",.12);for(let i=0;i<5;i++)doc.line(xt-11.5+i*2.1,cy+h-.15,xt-9.7+i*2.1,cy-h+.15);
    const dim=(x1,x2,yy,s)=>{pen("ink",.14);doc.line(x1,yy,x2,yy);doc.line(x1,yy-.9,x1,yy+.9);doc.line(x2,yy-.9,x2,yy+.9);font(7,7);const w=tw(s)+1.8;fill("white");doc.rect((x1+x2)/2-w/2,yy-1.3,w,2.6,"F");say(s,(x1+x2)/2,yy+.9,7,7,"ink","c")};
    dim(xh,xt,cy+6.4,"LS");if(cols.includes("oal"))dim(x+2.4,xt,cy-6.4,"LT");
    pen("ink",.14);doc.line(xt+2.6,cy-h,xt+2.6,cy+h);doc.line(xt+1.8,cy-h,xt+3.4,cy-h);doc.line(xt+1.8,cy+h,xt+3.4,cy+h);say("Ø",xt+4.2,cy+.9,7,7,"ink");doc.line(xt-.3,cy+h-.3,xt+1.3,cy+h+2);say("R",xt+1.7,cy+h+3.8,7,7,"ink")}
  function head(){let x=X0;const LG=O.logo&&logo?(pdfLogo()||logo):null;
    if(LG)try{const p=LG.p||doc.getImageProperties(LG.data),r=Math.min(30/p.width,9/p.height);doc.addImage(LG.data,LG.type,X0,10.2,p.width*r,p.height*r,"bslogo","FAST");logoCut=[X0,10.2,p.width*r,p.height*r];x=X0+p.width*r+4}catch(e){}
    say(S.doc,x,LG?16:14.4,6,9.4,"mid");pill(X1,10.6);
    const ixW=18,tileX=X1-ixW,ty=20.4;fill("red");doc.roundedRect(tileX,ty,ixW,16.4,3,3,"F");font(6,6.8);doc.setTextColor(255,255,255);doc.text(S.ix,tileX+ixW/2-tw(S.ix)/2,ty+4.2);
    const iv=pnClean(clean(a.index)||"–");const iz=fitZ(iv,"d",21,ixW-4,8);doc.setTextColor(255,255,255);doc.text(iv,tileX+ixW/2-tw(iv)/2,ty+9.9+iz*PT2MM*.25);
    const right=tileX-(O.draw?52:5);if(O.draw){drawing(tileX-49,ty+.2);drawCut=[tileX-49.6,ty-.6,46,17.4]}
    const num=pnClean(clean(a.number)||"–");const nz=fitZ(num,"d",25,right-X0,12);say(num,X0-.3,ty+8,"d",nz,"ink");
    const des=clean(a.designation);let extra=0;if(des){const z=fitZ(des,5,10,right-X0,7.6);font(5,z);wrap(des,right-X0).forEach((s,i)=>{say(s,X0,ty+14.2+i*z*PT2MM*1.2,5,z,"mid");extra=i})}
    let y=ty+20.4+Math.max(0,extra-0)*4.4;
    if(P.info.length){const h=11;const tot=P.info.reduce((n,c)=>n+c[2],0);let ii=X0;
      // a value too long for one line makes the strip taller
      font(7,8.8);const nat=P.info.map(c=>{font(7,8.8);const v=tw(pnClean(clean(a[c[1]])));font(4,7);return Math.max(18,tw(c[0])+7,v+7.4)}),lo=P.info.map(c=>{font(4,7);return tw(c[0])+5.4}),los=lo.reduce((p,q)=>p+q,0),ns=nat.reduce((p,q)=>p+q,0);
      // each box gets what its text needs; the room left is shared
      const cw=ns<=W?nat.map((n,i)=>n+(W-ns)*P.info[i][2]/tot):lo.map((m,i)=>m+(W-los)*(nat[i]-m)/(ns-los));infoW=cw.slice();const val=P.info.map((c,i)=>{const v=pnClean(clean(a[c[1]]));if(!v)return[[],8.6];let z=fitZ(v,7,8.8,cw[i]-6.4,7.4);font(7,z);let w=wrap(v,cw[i]-6.4);const big=Math.max(...w.map(q=>tw(q)));if(big>cw[i]-6.4){z*=(cw[i]-6.4)/big;font(7,z);w=wrap(v,cw[i]-6.4)}return[w,z]});
      const H=Math.max(h,...val.map(([w,z])=>7.6+w.length*z*PT2MM*1.18));pen("ink",.25);fill("tint");doc.roundedRect(X0,y,W,H,2.4,2.4,"FD");
      P.info.forEach((c,i)=>{if(i)line(ii,y,ii,y+H,"ink",PHAIR);{const z=fitZ(c[0],4,7*XS,cw[i]-4.6,7);say(c[0],ii+3.2,y+4.4,4,z,"mid")};const [w,z]=val[i];w.forEach((s,n)=>say(s,ii+3.2,y+9+n*z*PT2MM*1.18,7,z,"ink"));ii+=cw[i]});y+=H}
    return y+3.6}
  // the next pages: one line
  function runHead(){const n=pnClean(clean(a.number)||"–");let x=X0+say(n,X0,15.4,"d",15,"ink")+3;if(clean(a.index)){const s=S.ix+" "+pnClean(clean(a.index));font(6,7.6);const w=tw(s)+4.4;fill("red");doc.roundedRect(x,11,w,5.6,1.6,1.6,"F");doc.setTextColor(255,255,255);doc.text(s,x+2.2,15);x+=w+3}
    const pw=pill(X1,10.9)||0,d=[clean(a.designation),clean(a.machine)].filter(Boolean).join("  ·  ");if(d){const mx=X1-pw-4-x,z=fitZ(d,5,8.4,mx,5.4);font(5,z);if(tw(d)<=mx)say(d,x,15,5,z,"mid");else wrap(d,mx).slice(0,2).forEach((s,i)=>say(s,x,12.9+i*2.7,5,z,"mid"))}return 20.6}
  function tHead(y,ex=0){let hh=6.4;const Hs=cols.map((k,i)=>{const s=P.label(k),mx=CW[i]-1.6;let z=fitZ(s,6,7.4*XS,mx,6.4);font(6,z);let w=wrap(s,mx);const big=Math.max(...w.map(q=>tw(q)));if(big>mx){z*=mx/big;font(6,z);w=wrap(s,mx)}hh=Math.max(hh,2.6+w.length*z*PT2MM*1.2);return[w,z]});
    Hs.forEach(([w,z],i)=>w.forEach((s,n)=>{const by=y+hh-1.9-(w.length-1-n)*z*PT2MM*1.2;P.center(cols[i])?say(s,CX[i]+CW[i]/2-.5,by,6,z,"mid","c"):say(s,CX[i]+(i?.4:0),by,5,z,"mid")}));line(X0,y+hh+ex,X1,y+hh+ex,"red",.6);return y+hh+ex}
  // the phase, written in the line itself
  function phase(y,v,more){line(X0,y,X1,y,"red",.5);let x=X0;v.forEach(p=>{const s=pnClean(p.l),z=fitZ(s,7,7.2,W*.5,5);font(7,z);const w=tw(s)+4;fill("red");doc.roundedRect(x,y-1.7,w,3.4,1,1,"F");doc.setTextColor(255,255,255);doc.text(s,x+2,y+z*PT2MM*.36);x+=w;
    const q=more?S.more:p.also.length?"+ "+p.also.join(", "):"";if(q){const zq=fitZ(q,6,6.8,X1-x-3,4.6);font(6,zq);const wq=tw(q)+2.4;fill("white");doc.rect(x,y-1.5,wq,3,"F");say(q,x+1.2,y+zq*PT2MM*.36,6,zq,"ink");x+=wq}x+=1.4})}
  function rowOut(R,y1,i,last){const {x,c}=R,pt=R.pt||0,y=y1+pt,h=R.h-pt-(R.pb||0);if(O.zebra&&i%2){fill("band");doc.rect(X0-1.5,y1,W+3,R.h,"F")}
    if(x._total)line(X0,y1,X1,y1,"ink",.35);
    cols.forEach((k,ci)=>{const x0=CX[ci]+(ci?.4:0),w=CW[ci];
      if(k==="chk"){if(x._total)return;const nb=O.chk>1?2:1;pen("ink",.3);for(let b=0;b<nb;b++)doc.roundedRect(x0+.4+b*8,y+h/2-2.2,4.4,4.4,.8,.8,"S");return}
      if(k==="type"&&GW&&!x._total)pdfGlyph(doc,x.type,x0-GW*.24,y+h/2-GW*.56,GW*1.12);
      const Ls=c[ci],tot=Ls.reduce((n,r)=>n+lh(r),0);let yy=y+(h-tot)/2;
      Ls.forEach(r=>{const H=lh(r),z=Math.max(...r.map(q=>q.z)),b=yy+H/2+z*PT2MM*.36;let px=x0+(k==="type"&&!x._total?GW:0)+(r[0].dx||0);if(r[0].box){pen("red",.25);doc.roundedRect(x0,y+h/2-3,Math.max(6,w-3),6,.9,.9,"S");yy+=H;return}
        if(P.center(k))px=CX[ci]+w/2-.5-runsW(r,1)/2;r.forEach(q=>{font(q.w,q.z);ink(q.c);doc.text(q.s,px,b);px+=tw(q.s)});yy+=H})});
    line(X0,y1+R.h,X1,y1+R.h,last?"ink":"hair",last?.55:PHAIR)}
  function bottom(){let y=BOT-BH;if(RVH){let r=y-RVH;say(S.revs,X0,r+3,6,7.6,"ink");r+=4.4;line(X0,r,X1,r,"ink",.3);P.revs.forEach(v=>{say(v.ix||"–",X0,r+3.7,7,8.4,"ink");say(v.d||"",X0+12,r+3.7,5,7.6,"mid");const wy=pnClean(v.why||"–");const z=fitZ(wy,5,7.8,W-90,4.8);say(wy,X0+34,r+3.7,5,z,"ink");say(v.who||"",X1,r+3.7,5,7.6,"mid","r");r+=5.2;line(X0,r,X1,r,"ink",PHAIR)})}
    // one frame: the notes, then the signatures with room to sign
    if(!BH)return;const x0=O.notes?X0:X1-SW,fw=X1-x0;pen("ink",.25);doc.roundedRect(x0,y,fw,BH,2,2,"S");
    if(O.notes){say(S.notes,X0+3.2,y+3.7,4,6.6*XS,"mid");NT.forEach((s,i)=>say(s,X0+3.2,y+8+i*NZ*PT2MM*1.28,5,NZ,"ink"))}
    let x=X1-SW;SG.forEach(([lb,k,,w],i)=>{if(i||O.notes)line(x,y,x,y+BH,"ink",PHAIR);say(lb,x+3.2,y+3.7,4,6.6*XS,"mid");const v=pnClean(clean(a[k]));if(v){let z=fitZ(v,7,9,w-6,6);font(7,z);let q=wrap(v,w-6);if(q.length>1&&8+(q.length-1)*z*PT2MM*1.15>BH-1){z=fitZ(v,7,z,w-6,3.6);font(7,z);q=wrap(v,w-6)}q.forEach((s,n)=>say(s,x+3.2,y+8+n*z*PT2MM*1.15,7,z,"ink"))}x+=w})}
  // ---- pages
  let i=0,pg=0,ph=null;const n=ROWS.length;
  while(true){if(pg)doc.addPage();// a page that starts in the middle of a phase says which one
    const R0=ROWS[i],goOn=pg&&ph&&R0&&!R0.x._ph&&!R0.x._total;if(goOn)apart(R0,"pt",1.3);let y=tHead(pg?runHead():head(),R0&&(R0.x._ph||goOn)?1.2:0);const yT=y;
    // a few tools too many for the page: the lines close up a little rather than leave one alone on the next page
    {const R=ROWS.slice(i),T=R.reduce((n,r)=>n+r.h,0),M_=R.reduce((n,r)=>n+r.m,0),av=LAST-y-.05;if(T>av&&M_<=av){const g=(av-M_)/(T-M_);R.forEach(r=>{r.h=r.m+(r.h-r.m)*g})}}
    const fits=lim=>{let yy=y,k=0;while(i+k<n&&yy+ROWS[i+k].h<=lim+.01){yy+=ROWS[i+k].h;k++}return k},rem=n-i,last=fits(LAST)>=rem,take=last?rem:(()=>{const f=fits(LIM),left=rem-f;return Math.max(1,left<4&&f>8?rem-4:Math.min(f,Math.max(1,rem-1)))})();
    for(let k=0;k<take;k++){rowOut(ROWS[i+k],y,i+k,k===take-1);y+=ROWS[i+k].h}
    {let q=yT;for(let k=0;k<take;k++){const R=ROWS[i+k],v=R.x._ph;if(v)ph=v[v.length-1];if(v||!k&&goOn)phase(q,v||[ph],!v);q+=R.h;if(R.x._phE)phase(q,R.x._phE)}}i+=take;
    if(last){let blank=n?O.blank:Math.min(12,Math.floor((LAST-y)/RH0));for(let b=0;b<blank&&y+RH0<=LAST;b++){y+=RH0;line(X0,y,X1,y,"ink",PHAIR)}bottom();break}pg++}
  const NP=doc.getNumberOfPages(),id=[clean(a.number),clean(a.index)?S.ix+" "+clean(a.index):""].filter(Boolean).join("  ·  ");
  // a loose page must say what it belongs to
  for(let p=1;p<=NP;p++){doc.setPage(p);const d=new Date(),L1=[(p>1||NP>1)&&id,O.printed&&`${S.printed} ${when(+d)} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`].filter(Boolean).join("   ·   ");if(L1)say(L1,X0,292.2,4,7,"mid");if(NP>1||O.pageNo)say(`${S.page} ${p} / ${NP}`,X1,292.2,6,7.4,"mid","r")}
  doc.setProperties({title:`${S.doc} ${clean(a.number)}`.trim(),creator:"BrocheStuff"});
  doc.bsNew={P,infoW,logo:logoCut,draw:drawCut,CW:CW.slice(),F,X0,X1,rows:ROWS.map(r=>({h:r.h-(r.pt||0)-(r.pb||0),x:r.x,c:r.c}))};return doc}
