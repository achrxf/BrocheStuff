const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let COLS=["t","corrH","corrD","type","diameter","ra","insert","ls","oal","z","holder","code"];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`};
const when=ts=>{if(!ts)return"";const d=new Date(ts);return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`};
const clean=v=>{v=String(v??"").trim();return v==="/"||v==="-"||v==="—"?"":v};
const normT=v=>{v=clean(v);const m=v.match(/^[Tt]?\s*0*(\d+)$/);return m?"T"+m[1].padStart(2,"0"):v.toUpperCase()};
const normDia=v=>{v=clean(v).replace(/^[øØ⌀Dd]\s*/,"").replace(",",".");return inOf(v)||v};
function normRA(v){v=clean(v);if(!v)return{kind:"",val:""};
  const inch=inOf(v.replace(/^r\s*/i,""));if(inch)return{kind:"R",val:inch};if(/^r/i.test(v))return{kind:"R",val:v.replace(/^r\s*/i,"").replace(",",".")};
  if(/['°º]|deg/i.test(v))return{kind:"A",val:v.replace(/[^\d.,]/g,"").replace(",",".")};
  if(/^\d+([.,]\d+)?$/.test(v)&&parseFloat(v.replace(",","."))>=60)return{kind:"A",val:v.replace(",",".")};
  return{kind:"R",val:v.replace(",",".")}}
const corrV=v=>clean(v).toUpperCase().replace(/^[HD]\s*/,"");
const realTools=ts=>(ts||[]).filter(x=>COLS.some(k=>k!=="t"&&clean(x[k])));
const C={ink:[22,22,22],red:[158,15,18],green:[22,122,62],mid:[91,91,91],soft:[154,154,154],hair:[226,226,226],fill:[246,246,246],head:[241,241,241],white:[255,255,255]};
const PT=0.3528;
const SHEETL={
  en:{spine:"TOOL LIST",title:"Tool List",sub:"",article:"Article",des:"Designation",ref:"Reference",prog:"Program",mach:"Machine",mat:"Material",index:"Index",
      type:"Type",ins:"Insert",insS:"Insert",head:["Tool","Offset","Type  ·  Ø  ·  R / °","LS","LT","Z","Holder","Code"],page:"Page",allmm:"All dimensions in",ls:"length out of the holder (stick-out)",ra:"corner radius or point angle",z:"flutes / inserts",
      notes:"Notes",prep:"Prepared by",appr:"Approved by",date:"Date",doc:"Tool list",valid:"VALIDATED",wip:"IN PROGRESS · NOT VALIDATED",printed:"Printed on",draftMark:"NOT VALIDATED",loc:"en-GB",revs:"Revisions",revIx:"Index",revWhy:"Reason for the change",revBy:"Validated by"},
  fr:{spine:"FICHE OUTILS",title:"Fiche Outils",sub:"",article:"Article",des:"Désignation",ref:"Référence",prog:"Programme",mach:"Machine",mat:"Matière",index:"Indice",
      type:"Type",ins:"Plaquette",insS:"Plaq.",head:["Outil","Corr.","Type  ·  Ø  ·  R / °","LS","LT","Z","Porte-outil","Code"],page:"Page",allmm:"Toutes les cotes en",ls:"longueur de sortie (hors porte-outil)",ra:"rayon de bec ou angle de pointe",z:"nombre de dents / plaquettes",
      notes:"Remarques",prep:"Établi par",appr:"Approuvé par",date:"Date",doc:"Fiche outils",valid:"VALIDÉE",wip:"EN COURS · NON VALIDÉE",printed:"Imprimé le",draftMark:"NON VALIDÉE",loc:"fr-FR",revs:"Révisions",revIx:"Indice",revWhy:"Motif du changement",revBy:"Validé par"}};
function makePDF(data){
  const L=SHEETL[(typeof LANG!=="undefined"&&LANG)||"en"]||SHEETL.en;
  const {jsPDF}=window.jspdf;
  const doc=new jsPDF({unit:"mm",format:"a4",compress:true});
  for(const [name,b64] of Object.entries(FONTS)){doc.addFileToVFS(name+".ttf",b64);doc.addFont(name+".ttf",name,"normal")}
  const a=data.article||{}, tools=realTools(data.tools), BLANK=!!data.blank;
  const O0=(data.cols&&data.cols.opt)||{},SG=O0.sign!==false,BO=(k,d)=>O0[k]===undefined?d:!!O0[k];
  const OPT={info:Array.isArray(O0.info)?O0.info:["reference","program","machine","material"],notes:O0.notes!==false,prep:BO("prep",SG),appr:BO("appr",SG),date:BO("date",SG),
    pageNo:!!O0.pageNo,printed:BO("printed",!!O0.pageNo),revs:!!O0.revs,logo:BO("logo",true),draw:BO("draw",true),tnotes:BO("tnotes",true),zebra:!!O0.zebra,chk:[1,2].includes(+O0.chk)?+O0.chk:0,dens:O0.dens,blank:Math.max(0,Math.min(8,+O0.blank||0))};
  OPT.sign=OPT.prep||OPT.appr||OPT.date;
  // a column's own text style from the layout (size, bold, colour, capitals); SK is the style of the cell being drawn
  const STY=(data.cols&&data.cols.style)||{};let SK=null,FCUR="",TCOL=[22,22,22];
  const SCOL={red:[158,15,18],blue:[23,78,166],grey:[91,91,91],green:[22,122,62]};
  const BOLDF={Mono5:"MonoB",BarlowSB:"BarlowB"},REGF={MonoB:"Mono5",BarlowB:"BarlowSB"};
  const fill=c=>doc.setFillColor(...c), stroke=c=>doc.setDrawColor(...c);
  const color=c=>{if(SK&&SK.c&&SCOL[SK.c]&&c===C.ink)c=SCOL[SK.c];TCOL=c;doc.setTextColor(...c)};
  const font=(f,s)=>{if(SK){if(SK.b===true)f=BOLDF[f]||f;else if(SK.b===false)f=REGF[f]||f;s*=SK.k||1}FCUR=f;doc.setFont(f,"normal");doc.setFontSize(s)};
  // bold for the Plex text faces (no bold file): the letters get a thin outline of their own colour
  const fauxB=()=>SK&&SK.b===true&&/^Plex/.test(FCUR);
  const useK=k=>{SK=STY[k]||null;if(SK&&!Object.keys(SK).length)SK=null};
  const tw=(s,cs=0)=>{s=String(s);if(SK&&SK.u)s=s.toUpperCase();return doc.getTextWidth(s)+cs*Math.max(0,s.length-1)};
  const txt=(s,x,y,o={})=>{if(SK&&SK.u)s=String(s).toUpperCase();const cs=o.cs||0;let X=x;if(o.align==="center")X=x-tw(s,cs)/2;else if(o.align==="right")X=x-tw(s,cs);
    const op=cs?{charSpace:cs}:{};if(fauxB()){doc.setDrawColor(...TCOL);doc.setLineWidth(0.14);op.renderingMode="fillThenStroke"}doc.text(s,X,y,op);return tw(s,cs)};
  const fit=(s,max,cs=0)=>{if(tw(s,cs)<=max)return s;while(s.length>1&&tw(s+"…",cs)>max)s=s.slice(0,-1);return s+"…"};
  const line=(x1,y1,x2,y2,c,w)=>{stroke(c);doc.setLineWidth(w);doc.line(x1,y1,x2,y2)};
  const angleSym=(x,y,h,c,w=0.25)=>{stroke(c);doc.setLineWidth(w);doc.line(x,y,x+h*0.95,y);doc.line(x,y,x+h*0.8,y-h*0.85);return h*0.95+0.4};
  const X0=17, W=183, X1=X0+W;
  const dstr=ts=>{const d=new Date(ts);return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`};

  function spine(){
    fill(C.fill);doc.rect(0,0,11,297,"F");line(11,0,11,297,C.hair,0.3);
    fill(C.red);doc.rect(0,0,3.2,36,"F");
    const lab=L.spine, num=a.number||"";
    font("BarlowSB",7.5);const l1=tw(lab,0.95);font("MonoB",11);const l2=num?tw(num,0.08):0;
    const total=l1+(num?4+l2:0);let y=166+total/2;
    color(C.mid);font("BarlowSB",7.5);doc.text(lab,6.3,y,{angle:90,charSpace:0.95});
    if(num){color(C.ink);font("MonoB",11);doc.text(num,6.9,y-l1-4,{angle:90,charSpace:0.08})}
    stroke(C.soft);doc.setLineWidth(0.35);doc.circle(5.5,285,2,"S");
  }

  function header(){
    const Y=8;
    // logo
    if(!OPT.logo&&!BLANK){}else if(logo){try{const LG=pdfLogo()||logo,p=LG.p||doc.getImageProperties(LG.data);const r=Math.min(22/p.width,15/p.height);const w=p.width*r,h=p.height*r;
      doc.addImage(LG.data,LG.type,X0+(22-w)/2,Y+1.5+(15-h)/2,w,h,"bslogo","FAST")}catch(e){}}
    else{stroke(C.soft);doc.setLineWidth(0.25);doc.setLineDashPattern([0.9,0.7],0);doc.rect(X0,Y+1.5,22,15);doc.setLineDashPattern([],0);
      color(C.soft);font("Plex5",6.5);txt("Logo",X0+11,Y+9.9,{align:"center"})}
    // title + dimension-style rule
    const tx=(OPT.logo||BLANK)?X0+26:X0;let ts=25;font("BarlowB",ts);while(ts>18&&tw(L.title)>46){ts--;font("BarlowB",ts)}
    color(C.ink);const w=txt(L.title,tx,Y+11);color(C.red);txt(".",tx+w+0.2,Y+11);
    const dx1=tx,dx2=tx+48;font("Plex5",6.8);color(C.mid);const lab=L.sub,lw=tw(lab),cx=(dx1+dx2)/2;
    txt(lab,cx,Y+16.4,{align:"center"});
    stroke(C.soft);doc.setLineWidth(0.25);const yl=Y+15.6;
    doc.line(dx1,yl,cx-lw/2-1.6,yl);doc.line(cx+lw/2+1.6,yl,dx2,yl);
    [dx1,cx-lw/2-1.6,cx+lw/2+1.6,dx2].forEach(x=>doc.line(x,yl-1.1,x,yl+1.1));
    if(OPT.draw||BLANK)keyArt(94,Y);
    // article plate (light grey, red band on top)
    const ax=151,aw=X1-151,ah=18.8;
    fill(C.head);doc.roundedRect(ax,Y,aw,ah,2.4,2.4,"F");
    const ST=!BLANK&&data.stamp;
    if(ST){const ok=!!ST.done;fill(ok?C.green:C.red);doc.roundedRect(ax,Y,aw,8,2.4,2.4,"F");fill(C.head);doc.rect(ax,Y+4.3,aw,4.2,"F");
      color(C.white);font("BarlowSB",5.8);const lab=ok?`✓ ${L.valid}${ST.ts?"  "+dstr(ST.ts):""}${ST.who?"  ·  "+ST.who:""}`:L.wip;
      doc.setFont("BarlowSB","normal");txt(fit(ok?lab.replace("✓ ",""):lab,aw-8-(ok?3:0),0.12),ax+4+(ok?3.2:0),Y+3.2,{cs:0.12});
      if(ok){stroke(C.white);doc.setLineWidth(0.45);doc.setLineJoin("round");doc.lines([[0.8,0.8],[1.6,-1.8]],ax+4,Y+2.2,[1,1],"S",false)}}
    else{fill(C.red);doc.roundedRect(ax,Y,aw,5,2.4,2.4,"F");fill(C.head);doc.rect(ax,Y+1.3,aw,4,"F")}
    color(C.mid);font("Plex5",6.6);txt(L.article,ax+4,Y+6.2);
    if(BLANK){stroke(C.soft);doc.setLineWidth(0.25);doc.setLineDashPattern([0.4,0.7],0);doc.line(ax+4,Y+15.6,ax+aw-4,Y+15.6);doc.setLineDashPattern([],0);return}
    let size=18;font("MonoB",size);const num=a.number||"—";while(size>10&&tw(num,-0.1)>aw-8){size-=1;font("MonoB",size)}
    color(C.ink);txt(num,ax+4,Y+12.6,{cs:-0.1});
    const des=clean(a.designation);if(des){let ds=8.2;font("Plex5",ds);while(ds>6.4&&tw(des)>aw-8){ds-=0.3;font("Plex5",ds)}color(C.ink2||C.ink);txt(fit(des,aw-8),ax+4,Y+16.8)}
  }

  // visual key: what LS, LT, Ø, R and Z mean
  function keyArt(ox,Y){
    const W2=54,H2=18.8;fill(C.fill);doc.roundedRect(ox,Y,W2,H2,2.4,2.4,"F");
    const cy=Y+9.6,hr=1.9,top=cy-hr,bot=cy+hr;
    const arrow=(x,y,dir,c)=>{fill(c);if(dir==="r")doc.triangle(x,y,x-1.1,y-0.45,x-1.1,y+0.45,"F");else if(dir==="l")doc.triangle(x,y,x+1.1,y-0.45,x+1.1,y+0.45,"F");
      else if(dir==="u")doc.triangle(x,y,x-0.45,y+1.1,x+0.45,y+1.1,"F");else doc.triangle(x,y,x-0.45,y-1.1,x+0.45,y-1.1,"F")};
    const hx0=ox+3,hx1=ox+10,nose=ox+13.2,xt=ox+35.5,xf=ox+26.5,xin=ox+5.6;
    // holder
    fill(C.white);stroke(C.mid);doc.setLineWidth(0.25);
    doc.rect(hx0,cy-4.6,hx1-hx0,9.2,"FD");
    doc.lines([[nose-hx1,1.4],[0,6.4],[-(nose-hx1),1.4]],hx1,cy-4.6,[1,1],"FD",true);
    // hidden shank inside holder
    stroke(C.soft);doc.setLineWidth(0.2);doc.setLineDashPattern([0.6,0.45],0);
    doc.line(xin,top,nose,top);doc.line(xin,bot,nose,bot);doc.line(xin,top,xin,bot);doc.setLineDashPattern([],0);
    // tool body with corner radii
    const r=0.8,pts=[[nose,top]];const arc=(cx0,cy0,a0,a1)=>{for(let k=0;k<=6;k++){const a=a0+(a1-a0)*k/6;pts.push([cx0+r*Math.cos(a),cy0+r*Math.sin(a)])}};
    pts.push([xt-r,top]);arc(xt-r,top+r,-Math.PI/2,0);arc(xt-r,bot-r,0,Math.PI/2);pts.push([nose,bot]);
    const segs=pts.slice(1).map((q,i)=>[q[0]-pts[i][0],q[1]-pts[i][1]]);
    fill(C.white);stroke(C.ink);doc.setLineWidth(0.3);doc.lines(segs,nose,top,[1,1],"FD",true);
    stroke(C.mid);doc.setLineWidth(0.18);for(let k=0;k<4;k++){const x=xf+k*2.2;doc.line(x,bot-0.15,x+1.7,top+0.15)}
    doc.setLineWidth(0.18);stroke(C.mid);doc.line(xf,top,xf,bot);
    font("MonoB",6.2);color(C.ink);
    // LT (overall length) above
    if(!HID.has("oal")){const yLT=Y+3.6;stroke(C.mid);doc.setLineWidth(0.18);doc.line(xin,top-0.4,xin,yLT-0.8);doc.line(xt,top-0.4,xt,yLT-0.8);
    doc.line(xin,yLT,xt,yLT);arrow(xin,yLT,"l",C.ink);arrow(xt,yLT,"r",C.ink);
    const mLT=(xin+xt)/2;fill(C.fill);doc.rect(mLT-2.6,yLT-1.4,5.2,2.6,"F");txt("LT",mLT,yLT+0.8,{align:"center"})}
    // LS (stick-out) below
    const yLS=Y+15.9;doc.line(nose,cy+3.4,nose,yLS+0.8);doc.line(xt,bot+0.4,xt,yLS+0.8);
    doc.line(nose,yLS,xt,yLS);arrow(nose,yLS,"l",C.ink);arrow(xt,yLS,"r",C.ink);
    const mLS=(nose+xt)/2;fill(C.fill);doc.rect(mLS-2.6,yLS-1.4,5.2,2.6,"F");txt("LS",mLS,yLS+0.8,{align:"center"});
    // Ø across the tip
    const xd=xt+2.4;doc.line(xt+0.4,top,xd+0.8,top);doc.line(xt+0.4,bot,xd+0.8,bot);doc.line(xd,top,xd,bot);arrow(xd,top,"u",C.ink);arrow(xd,bot,"d",C.ink);
    txt("Ø",xd+1.2,cy+0.9);
    // R at the corner
    doc.line(xt-0.25,bot-0.25,xt+1.6,bot+2.4);txt("R",xt+1.9,bot+3.9);
    // Z: end view with flutes
    if(!HID.has("z")){const zx=ox+47.6,zy=Y+7.6,zr=2.9;fill(C.white);stroke(C.ink);doc.setLineWidth(0.3);doc.circle(zx,zy,zr,"FD");
    doc.setLineWidth(0.22);stroke(C.mid);for(let k=0;k<4;k++){const a=k*Math.PI/2+0.35;doc.line(zx,zy,zx+zr*Math.cos(a),zy+zr*Math.sin(a))}
    color(C.ink);txt("Z",zx,zy+zr+3.1,{align:"center"})}
    color(C.mid);font("Plex4",5.4);txt("mm",ox+W2-1.6,Y+H2-1.2,{align:"right"});
  }

  function runHead(){
    color(C.ink);font("BarlowB",13);const w=txt(L.title,X0,14);color(C.red);txt(".",X0+w+0.15,14);
    font("Plex5",7);color(C.mid);const lab=L.article+"  ";const num=a.number||"—";font("MonoB",12);const nw=tw(num);
    color(C.ink);txt(num,X1,14,{align:"right"});font("Plex5",7);color(C.mid);txt(lab,X1-nw,14,{align:"right"});
    const extra=[clean(a.designation),clean(a.reference),clean(a.index)?(L.index+" "+clean(a.index)):""].filter(Boolean).join("   ·   ");
    if(extra){font("Plex4",7.5);txt(fit(extra,80),X0+w+8,14)}
    line(X0,17,X1,17,C.ink,0.45);
    return 19.5;
  }

  function cellRow(y,cells,h,idx){
    line(X0,y+0.3,X1,y+0.3,C.ink,0.45);let x=X0;
    cells.forEach(([lab,w],i)=>{const pad=i?3:0;font("Plex5",6.8);color(C.mid);txt(lab,x+pad,y+4.6);
      stroke(C.soft);doc.setLineWidth(0.2);doc.setLineDashPattern([0.3,0.6],0);doc.line(x+pad,y+h-2.2,x+w-3,y+h-2.2);doc.setLineDashPattern([],0);
      x+=w;if(i<cells.length-1||idx)line(x,y+0.6,x,y+h,C.hair,0.25)});
    if(idx){const wI=X1-x;fill(C.fill);doc.rect(x,y+0.6,wI,h-0.6,"F");font("Plex5",6.8);color(C.mid);txt(L.index,x+3,y+4.6);const cx=x+wI/2;
      stroke(C.ink);doc.setLineWidth(0.4);doc.setLineJoin("round");doc.triangle(cx+3.2,y+3.4+(h-12.6)/2,cx-1.4,y+11.4+(h-12.6)/2,cx+7.8,y+11.4+(h-12.6)/2,"S")}
    line(X0,y+h,X1,y+h,C.hair,0.25);return y+h}
  function infoRowBlank(y){
    y=cellRow(y,[[L.des,96],[L.ref,87]],12.6,false);
    return cellRow(y,[[L.prog,48],[L.mach,50],[L.prep,50],[L.date,35]],12.6,false);
  }
  function infoRow(y){
    if(BLANK)return infoRowBlank(y);
    const h=12.6,ALL=[[L.ref,"reference","Plex5",57.4],[L.prog,"program","Mono5",33.75],[L.mach,"machine","Plex5",33.75],[L.mat,"material","Plex5",37.1],["Phase","phase","Mono5",18],[LANG==="fr"?"Temps phase":"Phase time","ptime","Mono5",24],[LANG==="fr"?"Temps total":"Total time","ttime","Mono5",24]];
    const cells=ALL.filter(c=>OPT.info.includes(c[1])),tot=cells.reduce((s,c)=>s+c[3],0)||1,ws=[...cells.map(c=>c[3]*162/tot),21];
    line(X0,y+0.3,X1,y+0.3,C.ink,0.45);
    let x=cells.length?X0:X1-21;
    cells.forEach(([lab,k,f],i)=>{const pad=i?3:0;font("Plex5",6.8);color(C.mid);txt(lab,x+pad,y+4.6);
      const v=clean(a[k]),R=ws[i]-pad-2.5;if(v){let fs=9.6;font(f,fs);while(fs>7.8&&tw(v)>R){fs-=0.4;font(f,fs)}color(C.ink);
        if(tw(v)>R&&/\s/.test(v)){font(f,7.4);const l=doc.splitTextToSize(v,R);txt(fit(l[0],R),x+pad,y+8.2);txt(fit(l.slice(1).join(" "),R),x+pad,y+11.4)}
        else{while(fs>7&&tw(v)>R){fs-=0.4;font(f,fs)}txt(fit(v,R),x+pad,y+10)}}
      else{stroke(C.soft);doc.setLineWidth(0.2);doc.setLineDashPattern([0.3,0.6],0);doc.line(x+pad,y+10.4,x+ws[i]-6,y+10.4);doc.setLineDashPattern([],0)}
      x+=ws[i];line(x,y+0.6,x,y+h,C.hair,0.25)});
    const wI=X1-x;fill(C.fill);doc.rect(x,y+0.6,wI,h-0.6,"F");
    const cx=x+wI/2;font("Plex5",6.8);color(C.mid);txt(L.index,x+3,y+4.6);
    stroke(C.ink);doc.setLineWidth(0.4);doc.setLineJoin("round");doc.triangle(cx+3.2,y+3.4,cx-1.4,y+11.4,cx+7.8,y+11.4,"S");
    const iv=clean(a.index);if(iv){let s=10;font("MonoB",s);while(s>6&&tw(iv)>5){s--;font("MonoB",s)}color(C.ink);txt(iv,cx+3.2,y+10.6,{align:"center"})}
    line(X0,y+h,X1,y+h,C.hair,0.25);
    return y+h;
  }

  // columns: the usual ones (some can be removed), renamed titles and your own columns (data.cols), fitted to the page width
  const CFG=data.cols||{labels:{},extra:[]},LAB=CFG.labels||{},EXTRA=(CFG.extra||[]).filter(x=>x&&x.id&&clean(x.label)),HID=new Set(CFG.hidden||[]);
  const lab=(k,def)=>clean(LAB[k])||def,on=k=>!HID.has(k);
  // joined columns: Ø, R and the insert sit inside the Type cell unless the layout gives them their own column;
  // any other column marked "joined" shares one title with the column before it
  const TSUB=["diameter","ra","insert"],ORD=["t","asm","corr","op","type","diameter","ra","insert","ls","oal","z","holder","code","loc","time","life",...EXTRA.map(x=>"x_"+x.id)];
  const JT=(()=>{if(CFG.joinTo&&typeof CFG.joinTo==="object")return CFG.joinTo;const L=Array.isArray(CFG.join)?CFG.join:TSUB,o={};
    L.forEach(k=>{if(TSUB.includes(k)){o[k]="type";return}const i=ORD.indexOf(k);for(let j=i-1;j>=0;j--)if(on(ORD[j])&&!L.includes(ORD[j])){o[k]=ORD[j];break}});return o})();
  const tgt=k=>{const to=JT[k];return !BLANK&&k!=="t"&&on(k)&&to&&to!==k&&(to==="t"||on(to))&&!JT[to]&&ORD.includes(to)?to:null};
  const inT=k=>TSUB.includes(k)&&tgt(k)==="type",sepC=k=>on(k)&&!tgt(k);
  // what each column holds besides its own content (joined columns, drawn under it)
  const GJ={};ORD.forEach(k=>{const to=tgt(k);if(to&&!inT(k))(GJ[to]=GJ[to]||[]).push(k)});
  const typeOn=on("type");
  const SPEC=(BLANK?[["t",10],["asm",15],["corr",13],["type",33],["diameter",11],["ra",11],["insert",23],["ls",11],["oal",11],["z",8],["holder",33],["code",19]]
                   :[["t",11],["asm",17],["corr",12],["type",62],["diameter",13],["ra",12],["insert",26],["ls",13],["oal",13],["z",9],["holder",42],["code",21]])
    .concat(EXTRA.map(x=>["x_"+x.id,BLANK?16:18])).concat([["loc",24],["op",26],["time",14],["life",14]]).filter(([k])=>k==="t"||(BLANK?on(k)&&k!=="loc":k==="type"?typeOn:sepC(k)));
  // the layout's order (the tool number stays first)
  if(Array.isArray(CFG.order)){const O=["t",...CFG.order];SPEC.sort((p,q)=>{const a=O.indexOf(p[0]),b=O.indexOf(q[0]);return(a<0?99:a)-(b<0?99:b)})}
  if(OPT.chk)SPEC.push(["chk",OPT.chk>1?17:10]);
  const KEYS=SPEC.map(s=>s[0]),KI=Object.fromEntries(KEYS.map((k,i)=>[k,i]));
  const SPW=Object.fromEntries([["t",11],["asm",17],["corr",12],["type",62],["diameter",13],["ra",12],["insert",26],["ls",13],["oal",13],["z",9],["holder",42],["code",21],["loc",24],["op",26],["time",14],["life",14],["chk",10],...EXTRA.map(x=>["x_"+x.id,18])]);
  const COLW=(()=>{const ws=SPEC.map(s=>s[1]);if(!BLANK)Object.entries(GJ).forEach(([k,L])=>{if(KI[k]!=null)ws[KI[k]]+=Math.min(24,L.reduce((a,j)=>a+(SPW[j]||12)*0.45,0))});
    // what each column holds: NE = width at the normal text size, FLR = width at the smallest size still readable on A4.
    // A column is never made narrower than FLR, so nothing gets cut; the text gets smaller instead.
    const MINW={type:30,holder:24,insert:19,code:16,loc:16},mnW=k=>k.startsWith("x_")?10:(MINW[k]||0);
    const NE=[],FLR=[];
    if(!BLANK){const LO=v=>String(v??"").replace(/\r/g,"").split("\n").map(s=>s.trim()).filter(Boolean),prev=SK,TL=tools,widest=(k,f,s,vals,cs)=>{useK(k);font(f,s);let m=0;vals.forEach(v=>{if(v)m=Math.max(m,tw(v,cs||0))});return m};
      const HEADK={diameter:lab("diameter","Ø"),ra:lab("ra","R / °"),ls:lab("ls",L.head[3]),oal:lab("oal",L.head[4]),z:lab("z",L.head[5])};
      const headWord=h=>{font("Plex5",6.2);return Math.max(0,...String(h||"").split(/\s+/).map(w=>tw(w)))};
      KEYS.forEach((k,i)=>{let n=null,fl=null;
        if(k==="type"){let c=0,cmin=0;TL.forEach(t=>{const tl=LO(t.type),dl=inT("diameter")?LO(t.diameter):[],rl=inT("ra")?LO(t.ra):[];
            for(let li=0;li<Math.max(tl.length,dl.length,rl.length,1);li++){const ty=(tl[li]||"").toUpperCase(),d=normDia(dl[li]||""),ra=normRA(rl[li]||""),dims=[d?"Ø"+d:"",ra.kind==="R"?"R"+ra.val:ra.kind==="A"?ra.val+"°":""].filter(Boolean).join("  ");
              useK("type");font("BarlowB",8.4);const w=tw(ty,0.18);font("BarlowB",5.4);const wl=Math.max(0,...ty.split(/\s+/).map(x=>tw(x,0.18)));let dw=0;if(dims){font("Mono5",9.6);dw=tw(dims)+2.4}
              c=Math.max(c,w+dw);cmin=Math.max(cmin,wl+dw)}
            if(inT("insert"))LO(t.insert).forEach(v=>{useK("type");font("Plex5",6.6);const lw=tw((L.insS||L.ins||"Insert")+" ");font("Mono5",7.6);const w=tw(v.toUpperCase());c=Math.max(c,lw+w);cmin=Math.max(cmin,w*5/7.6)});
            if(OPT.tnotes&&clean(t.notes)){font("Plex5",7);c=Math.max(c,Math.min(tw(clean(t.notes)),60))}});
          n=Math.min(80,Math.max(MINW.type,c+4));fl=Math.max(20,cmin+4)}
        else if(k==="holder"){const parts=TL.flatMap(t=>LO(t.holder).flatMap(v=>{const p=v.split(/\s*\+\s*/).filter(Boolean);return p.length>1?[p[0],"+ "+p.slice(1).join(" + ")]:[v]}));
          const c=widest(k,"Plex5",8.4,parts),cmin=widest(k,"Plex5",4.6,parts.map(v=>/\s/.test(v)&&v.length>24?v.slice(0,Math.ceil(v.length/2)):v));
          n=Math.min(48,Math.max(MINW.holder,c+3.8,headWord(lab("holder",L.head[6]))+3));fl=Math.max(14,cmin+3.4)}
        else if(k==="insert"){const V=TL.flatMap(t=>LO(t.insert).map(v=>v.toUpperCase())),c=widest(k,"Mono5",8.6,V);n=Math.min(40,Math.max(MINW.insert,c+3.6));fl=Math.max(10,widest(k,"Mono5",5,V)+3.2)}
        else if(k.startsWith("x_")||k==="loc"||OPK.includes(k)){const x=EXTRA.find(e=>"x_"+e.id===k),hd=k==="loc"?lab("loc",LANG==="fr"?"Emplacement":"Location"):OPK.includes(k)?lab(k,{op:LANG==="fr"?"Opération":"Operation",time:LANG==="fr"?"Temps":"Time",life:LANG==="fr"?"Vie outil":"Tool life"}[k]):(x?x.label:""),V=TL.flatMap(t=>LO(t[k]));
          n=Math.min(k==="loc"?42:40,Math.max(mnW(k),widest(k,"Plex5",8.4,V)+3.6,headWord(hd)+3.2));fl=Math.max(8,widest(k,"Plex5",4.8,V)+3.2,headWord(hd)*0.85+2.4)}
        else if(k==="code"){let c=widest(k,"MonoB",9.5,TL.flatMap(t=>LO(t.code).map(v=>v.toUpperCase())),-0.1),cmin=c*5/9.5;
          (GJ.code||[]).forEach(j=>{const lb=j==="loc"&&!clean(LAB.loc)?(LANG==="fr"?"Empl. ":"Loc. "):"";font("Plex5",6.2);const lw=lb?tw(lb):0,f=/^(holder|type|loc)$/.test(j)||j.startsWith("x_")?"Plex5":"Mono5",V=TL.flatMap(t=>LO(t[j]));
            c=Math.max(c,lw+widest(j,f,7.6,V));cmin=Math.max(cmin,widest(j,f,4.8,V))});
          if(GJ.code&&GJ.code.length){font("Plex5",6.6);n=Math.min(44,Math.max(20,c+3.8,tw(lab("code",L.head[7]))+3))}fl=Math.max(11,cmin+3.4)}
        else if(/^(diameter|ra|ls|oal|z)$/.test(k)){const fm=k==="diameter"?v=>{const d=normDia(v);return d?"Ø"+d:v}:k==="ra"?v=>{const r=normRA(v);return r.kind==="R"?"R"+r.val:r.kind==="A"?r.val+"°":v}:v=>v;
          const big=k==="ls"||k==="oal",V=TL.flatMap(t=>LO(t[k]).map(fm)),c=widest(k,big?"MonoB":"Mono5",big?10.5:9.6,V);
          n=Math.min(ws[i],Math.max(k==="z"?7:9,c+3.6,headWord(HEADK[k]||"")+3));fl=Math.max(6,widest(k,big?"MonoB":"Mono5",5,V)+3)}
        NE[i]=n;FLR[i]=fl});
      SK=prev;
      // the usual widths don't fit, or a column would be too narrow for what it holds: size the columns to their content
      if(W-ws.reduce((a,b)=>a+b,0)<0||KEYS.some((k,i)=>FLR[i]!=null&&ws[i]<FLR[i]-0.05)){NE.forEach((n,i)=>{if(n!=null)ws[i]=Math.max(n,FLR[i]||0)});
        // room left: Type first gets back the width it usually has, the rest is shared as before
        if(KI.type!=null){const dd=W-ws.reduce((a,b)=>a+b,0),i=KI.type;if(dd>0&&ws[i]<48)ws[i]+=Math.min(dd,48-ws[i])}}}
    let d=W-ws.reduce((a,b)=>a+b,0);
    if(d>0){const grow=["type","holder","insert"].filter(k=>KI[k]!=null);if(!grow.length)grow.push(...KEYS.filter(k=>k!=="t"&&k!=="corr"));if(!grow.length)grow.push("t");grow.forEach((k,j)=>ws[KI[k]]+=d*(grow.length===1?1:j===0?0.6:0.4/(grow.length-1)))}
    else if(d<0&&!BLANK){let over=-d;
      // too wide: every column gives up room in proportion to what it has above the width its content needs at the smallest size
      const FIX={t:9,corr:10,asm:13,chk:8},fl=(k,i)=>FLR[i]!=null?FLR[i]:(FIX[k]||mnW(k)||8);
      const FL=KEYS.map((k,i)=>[k,i]),room=FL.reduce((a,[k,i])=>a+Math.max(0,ws[i]-fl(k,i)),0);
      if(room>0){const f=Math.min(1,over/room);FL.forEach(([k,i])=>{ws[i]-=Math.max(0,ws[i]-fl(k,i))*f})}}
    else if(d<0){let over=-d;for(const [k,min] of [["type",22],["holder",22],["insert",14],["code",15]]){if(over<=0||KI[k]==null)continue;const i=KI[k],cut=Math.min(over,ws[i]-min);if(cut>0){ws[i]-=cut;over-=cut}}
      if(over>0){const ex=KEYS.map((k,i)=>i).filter(i=>KEYS[i].startsWith("x_"));const per=over/Math.max(1,ex.length);ex.forEach(i=>ws[i]=Math.max(9,ws[i]-per))}}
    if(!BLANK&&KI.code!=null&&!(GJ.code&&GJ.code.length)){const i=KI.code,prev=SK;let need=0;
      useK("code");font("MonoB",9.5);tools.forEach(t=>String(t.code||"").split("\n").forEach(v=>{v=v.trim().toUpperCase();if(v)need=Math.max(need,tw(v,-0.1))}));
      font("Mono5",10);need=Math.max(need,tw("___"));SK=null;font("Plex5",7.8);need=Math.max(need,tw(lab("code",L.head[7])));SK=prev;
      need=Math.ceil((need+3.8)*2)/2;
      const to=[KI.holder,KI.type].find(j=>j!=null&&j!==i);
      if(to!=null&&ws[i]>need){ws[to]+=ws[i]-need;ws[i]=need}}
    {const S=ws.reduce((a,b)=>a+b,0);if(S>W+0.01)ws.forEach((w,i)=>ws[i]=w*W/S)}
    return ws})();
  const typeHead=(()=>{const parts=[on("type")?lab("type",L.type||"Type"):"",inT("diameter")?lab("diameter","Ø"):"",inT("ra")?lab("ra","R / °"):""].filter(Boolean);
    return (!clean(LAB.type)&&!clean(LAB.diameter)&&!clean(LAB.ra)&&parts.length===3)?L.head[2]:parts.join("  ·  ")||lab("insert",L.ins)})();
  const HEADOF={t:lab("t",L.head[0]),corr:lab("corr",L.head[1]),type:BLANK?lab("type",L.type||"Type"):typeHead,diameter:lab("diameter","Ø"),ra:lab("ra","R / °"),insert:lab("insert",L.ins),
    ls:lab("ls",L.head[3]),oal:lab("oal",L.head[4]),z:lab("z",L.head[5]),holder:lab("holder",L.head[6]),code:lab("code",L.head[7]),loc:lab("loc",LANG==="fr"?"Emplacement":"Location"),op:lab("op",LANG==="fr"?"Opération":"Operation"),time:lab("time",LANG==="fr"?"Temps":"Time"),life:lab("life",LANG==="fr"?"Vie outil":"Tool life"),chk:OPT.chk>1?(LANG==="fr"?"Prép. Monté":"Prep Mount"):(LANG==="fr"?"Prêt":"Ready"),asm:lab("asm",LANG==="fr"?"Assemblage":"Assembly")};
  EXTRA.forEach(x=>HEADOF["x_"+x.id]=x.label);
  const HEAD=KEYS.map(k=>[HEADOF[k],...(GJ[k]||[]).map(j=>HEADOF[j])].join(" · "));
  const JH=KEYS.map(()=>false);
  function tableHead(y){
    fill(C.head);doc.roundedRect(X0,y,W,8.2,1.8,1.8,"F");doc.rect(X0,y+4,W,4.2,"F");
    line(X0,y+8.2,X1,y+8.2,C.ink,0.45);
    color(C.mid);let x=X0;
    const HW=COLW.map((w,i)=>{if(JH[i])return 0;let s=w;for(let j=i+1;j<KEYS.length&&JH[j];j++)s+=COLW[j];return s});
    const HT=HEAD.map((h,i)=>{if(JH[i])return "";const p=[h];for(let j=i+1;j<KEYS.length&&JH[j];j++)p.push(HEAD[j]);return p.join(" · ")});
    HT.forEach((h,i)=>{if(JH[i]){x+=COLW[i];return}const px=x+(i?1.8:2.6),room=HW[i]-(i?2.4:3.2);let f=7.8;font("Plex5",f);while(f>6.4&&tw(h)>room){f-=0.3;font("Plex5",f)}
      if(tw(h)>room&&/\s/.test(h)){font("Plex5",6);let l=doc.splitTextToSize(h,room);
        if(l.length<=2){txt(fit(l[0],room),px,y+3.6);txt(fit(l.slice(1).join(" "),room),px,y+6.6)}
        else{font("Plex5",5.2);l=doc.splitTextToSize(h,room);[2.8,5.2,7.6].forEach((yy,i)=>{if(l[i])txt(fit(i===2?l.slice(2).join(" "):l[i],room),px,y+yy)})}}
      else{while(f>5.6&&tw(h)>room){f-=0.3;font("Plex5",f)}txt(fit(h,room),px,y+5.4)}x+=COLW[i]});
    return y+8.5;
  }
  // a cell's lines (Shift+Enter in the app)
  const LH=3.8,linesOf=v=>String(v??"").replace(/\r/g,"").split("\n").map(s=>s.trim()).filter((s,i,a)=>s||a.slice(i+1).some(Boolean));
  const holderShow=t=>{const hl=linesOf(t.holder),prev=SK;useK("holder");const HW=COLW[KI.holder]-3.2,f0=hl.length>2?7.2:7.6,MIN=6.4,out=[];
    hl.forEach(v=>{let f=f0;const mn=/\s/.test(v)?MIN:4.6;font("Plex5",f);while(f>mn&&tw(v)>HW){f-=0.2;font("Plex5",f)}
      if(tw(v)<=HW){out.push([v,f]);return}
      // two even lines (no lonely last word), at the normal size if they fit, else a bit smaller
      const w=v.split(/\s+/);for(let g=f0;g>=MIN-0.01;g-=0.3){font("Plex5",g);let best=null;
        for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(" "),b=w.slice(i).join(" "),m=Math.max(tw(a),tw(b));if(m<=HW&&(!best||m<best[2]))best=[a,b,m]}
        if(best){out.push([best[0],g],[best[1],g]);return}}
      font("Plex5",MIN);const P=doc.splitTextToSize(SK&&SK.u?v.toUpperCase():v,HW);P.forEach(p=>out.push([p,MIN]))});
    SK=prev;return out.length>5?[...out.slice(0,4),[out.slice(4).map(x=>x[0]).join(" "),6.4]]:out};
  const holderLines=t=>{if(KI.holder==null)return 1;const hol=clean(t.holder);if(!hol)return 1;const hl=linesOf(t.holder);if(hl.length>1)return holderShow(t).length;
    if(/\s*\+\s*/.test(hol))return 2;if(!/\s/.test(hol))return 1;const prev=SK;useK("holder");font("Plex5",6.2);const two=tw(hol)>(COLW[KI.holder]-3.2);SK=prev;return two?2:1};
  const typeRows=t=>{const w2=COLW[KI.type],tl=on("type")?linesOf(t.type):[],dl=inT("diameter")?linesOf(t.diameter):[],rl=inT("ra")?linesOf(t.ra):[],nM=Math.max(tl.length,dl.length,rl.length,(on("type")||inT("diameter")||inT("ra"))?1:0),out=[];
    for(let li=0;li<nM;li++){const ty=(tl[li]||"").toUpperCase(),d=normDia(dl[li]||""),ra=normRA(rl[li]||"");
      const dims=[d?"Ø"+d:"",ra.kind==="R"?"R"+ra.val:ra.kind==="A"?ra.val+"°":(rl[li]&&!ra.kind?rl[li]:"")].filter(Boolean).join("  ");
      font("Mono5",9.6);const room=w2-3.6-(dims?tw(dims)+2.4:0);font("BarlowB",7.6);
      // narrow Type column: the type gets its own line(s), Ø and R go on the line below
      if(ty&&dims&&tw(ty.split(/\s+/)[0],0.18)>room){font("BarlowB",8.4);const ws=ty.split(/\s+/),ls=[];let c="";const FW=w2-3.6;
        ws.forEach(w=>{const nx=c?c+" "+w:w;if(c&&tw(nx,0.18)>FW){ls.push(c);c=w}else c=nx});if(c)ls.push(c);
        ls.forEach((l,k)=>out.push({ty:l,dims:"",first:li===0&&k===0,wrap:1}));out.push({ty:"",dims,first:false,wrap:1});continue}
      if(ty&&/\s/.test(ty)&&tw(ty,0.18)>room){font("BarlowB",8.4);const ws=ty.split(/\s+/),ls=[];let c="";
        ws.forEach(w=>{const nx=c?c+" "+w:w;if(c&&tw(nx,0.18)>(ls.length?w2-3.6:room)){ls.push(c);c=w}else c=nx});if(c)ls.push(c);
        ls.forEach((l,k)=>out.push({ty:l,dims:k?"":dims,first:li===0&&k===0,wrap:1}))}
      else out.push({ty,dims,first:li===0})}
    return out};
  const typeLines=t=>KI.type==null?1:Math.max(typeRows(t).length,1)+(inT("insert")?linesOf(t.insert).length:0)+(OPT.tnotes&&clean(t.notes)?1:0);
  const fmtJ=(k,v)=>{if(k==="diameter"){const d=normDia(v);return d?"Ø"+d:v}if(k==="ra"){const r=normRA(v);return r.kind==="R"?"R"+r.val:r.kind==="A"?r.val+"°":v}return /^(insert|code)$/.test(k)?v.toUpperCase():v};
  const subOf=(t,k)=>(GJ[k]||[]).flatMap(j=>{if(j==="corr"){const h=clean(t.corrH),d=clean(t.corrD);return h||d?[[j,`H ${h||"—"}  D ${d||"—"}`]]:[]}return linesOf(t[j]).map((v,i)=>[j,fmtJ(j,v),i])});
  const ownLines=(t,k)=>k==="t"?1:k==="corr"?2:k==="type"?typeLines(t):k==="holder"?holderLines(t):Math.max(1,linesOf(t[k]).length);
  function rowHeight(t,rh){if(BLANK)return rh;
    const kk=k=>Math.max(1,(STY[k]&&STY[k].k)||1);
    const nj=Math.max(0,...KEYS.map(k=>(ownLines(t,k)+subOf(t,k).length)*kk(k)));
    return Math.min(200,Math.max(rh,Math.max(2,nj)*LH+3.6,rowHeight0(t,rh)))}
  function rowHeight0(t,rh){
    const kk=k=>Math.max(1,(STY[k]&&STY[k].k)||1);
    const n=Math.max(2*kk("corr"),typeLines(t)*kk("type"),holderLines(t)*kk("holder"),kk("t"),...["ls","oal","z","code","diameter","ra","insert","loc"].filter(k=>KI[k]!=null).map(k=>linesOf(t[k]).length*kk(k)),...EXTRA.map(x=>linesOf(t["x_"+x.id]).length*kk("x_"+x.id)));
    return Math.min(200,Math.max(rh,n*LH+3.6))}
  // lines stacked around the middle of the row
  const yAt=(mid,i,n)=>{const lh=LH*Math.max(1,SK&&SK.k||1);return mid+1.3+(i-(n-1)/2)*lh};
  function stack(vals,x,w,f,size,min,align,cs){min=Math.min(min,4.8);const n=vals.length;vals.forEach((v,i)=>{let s=n>1?Math.min(size,9):size;font(f,s);while(s>min&&tw(v,cs||0)>w){s-=0.4;font(f,s)}
    const X=align==="center"?x+w/2:x;txt(fit(v,w,cs||0),X,yAt(mid_,i,n),{align:align==="center"?"center":undefined,cs})})}
  let mid_=0;
  function row(t,y,rh,i,last){
    if(OPT.zebra&&i%2&&!BLANK){fill([248,248,247]);doc.rect(X0,y,W,rh,"F")}
    const MID0=y+rh/2;let mid=MID0;const base=s=>mid+s*PT*0.36;mid_=mid;
    const at=k=>{const n=subOf(t,k).length;mid=MID0-n*LH/2;mid_=mid};
    const under=k=>{const S=subOf(t,k);if(!S.length){mid=MID0;mid_=mid;return}const own=ownLines(t,k),N=own+S.length,x0=cxOf(k)+1.8,w0=COLW[KI[k]]-3.2;
      S.forEach(([j,v,li],si)=>{useK(j);const yy=yAt(MID0,own+si,N);font("Plex5",6.2);const lb=(j==="loc"&&!clean(LAB.loc)?(LANG==="fr"?"Empl.":"Loc."):HEADOF[j])+" ";let lw=tw(lb);font("Mono5",8);if(lw+Math.min(tw(v),18)>w0)lw=0;else if(!li){font("Plex5",6.2);color(C.mid);txt(lb,x0,yy)}
        let f=8;font(/^(code|t)$/.test(j)?"MonoB":/^(holder|type|loc)$/.test(j)||j.startsWith("x_")?"Plex5":"Mono5",f);color(C.ink);while(f>4.8&&tw(v)>w0-lw){f-=0.2;font(/^(code|t)$/.test(j)?"MonoB":/^(holder|type|loc)$/.test(j)||j.startsWith("x_")?"Plex5":"Mono5",f)}
        txt(fit(v,w0-lw),x0+lw,yy)});SK=null;color(C.ink);mid=MID0;mid_=mid};
    let x=X0;const cx=[];COLW.forEach(w=>{cx.push(x);x+=w});const cxOf=k=>cx[KI[k]];
    const X_=k=>cx[KI[k]],W_=k=>COLW[KI[k]];
    // the total line: a rule, TOTAL, and the sums under their columns
    if(t._total){line(X0,y+0.35,X1,y+0.35,C.ink,0.5);font("BarlowB",9.5);color(C.ink);txt(String(t.t||"TOTAL").toUpperCase(),X_("t")+1.8,base(9.5),{cs:0.2});
      Object.keys(t).forEach(k=>{if(k==="t"||k[0]==="_"||KI[k]==null)return;const v=clean(t[k]);if(!v)return;let f=9.6;font("MonoB",f);while(f>6&&tw(v)>W_(k)-3){f-=0.3;font("MonoB",f)}txt(v,X_(k)+1.6,base(9.6))});return}
    at("t");useK("t");color(C.ink);
    font("MonoB",9.5);txt(normT(t.t),X_("t")+1.8,base(9.5),{cs:-0.1});SK=null;under("t");
    // correctors: H on top, D below (the number only)
    if(KI.corr!=null){at("corr");useK("corr");const x0=X_("corr"),w0=W_("corr");line(x0+1.2,mid,x0+w0-1.2,mid,C.hair,0.2);
     [["H",t.corrH,mid-1.05],["D",t.corrD,mid+3.35]].forEach(([lb,v,yb])=>{font("Plex5",6.2);color(C.mid);txt(lb,x0+1.4,yb);
       const s0=clean(v).toUpperCase().replace(/^[HD]\s*/,"");if(s0){let f=9.2;font("MonoB",f);while(f>5.5&&tw(s0)>w0-6){f-=0.4;font("MonoB",f)}color(C.ink);txt(s0,x0+w0-1.4,yb,{align:"right"})}
       else{font("Mono5",8);color(C.soft);txt("—",x0+w0-1.4,yb,{align:"right"})}});color(C.ink);under("corr")}
    // type + Ø + R / angle, one line per line typed; then the insert reference(s) and the note
    SK=null;if(KI.type!=null){at("type");useK("type");const cx2=X_("type"),w2=W_("type"),TR=typeRows(t),nMain=TR.length,anyWrap=TR.some(r=>r.wrap);
     const subs=[...(inT("insert")?linesOf(t.insert):[]).map(v=>["ins",v.toUpperCase()]),...(OPT.tnotes&&clean(t.notes)?[["note",clean(t.notes)]]:[])];const n=Math.max(1,nMain+subs.length);
     for(let li=0;li<nMain;li++){const {ty,dims,first}=TR[li];
       font("Mono5",9.6);const dw=dims?tw(dims)+2.4:0;const room=w2-3.6-dw;
       let fs=anyWrap?8.4:n>2?9.4:10.2;font("BarlowB",fs);while(fs>5.4&&tw(ty,0.18)>room){fs-=0.2;font("BarlowB",fs)}
       const yT=yAt(mid,li,n);const w1=ty||(first&&on("type"))?txt(fit(ty||(first?"—":""),room,0.18),cx2+1.8,yT,{cs:0.18}):0;
       if(dims){font("Mono5",9.6);color(C.ink);txt(dims,cx2+1.8+w1+(w1?2.4:0),yT)}}
     subs.forEach(([kind,v],si)=>{const yS=yAt(mid,nMain+si,n);
       if(kind==="ins"){const RM=w2-3.6;font("Plex5",6.6);let lw=tw(L.insS+" "),f=7.6;font("Mono5",f);while(f>5.6&&tw(v)>RM-lw){f-=0.2;font("Mono5",f)}
         if(tw(v)>RM-lw){lw=0;f=7.6;font("Mono5",f);while(f>5&&tw(v)>RM){f-=0.2;font("Mono5",f)}}
         if(lw){font("Plex5",Math.min(6.6,f));color(C.mid);txt(L.insS+" ",cx2+1.8,yS)}font("Mono5",f);color(C.ink);txt(fit(v,RM-lw),cx2+1.8+lw,yS)}
       else{font("Plex4",7);color(C.mid);txt(fit(v,w2-3.6),cx2+1.8,yS)}color(C.ink)});under("type")}
    SK=null;const dash=(xx,c)=>{font("Mono5",10);txt("—",c?xx-tw("—")/2:xx,base(10))};
    // Ø, R and the insert in their own columns (when the layout doesn't join them to Type)
    if(KI.diameter!=null){at("diameter");useK("diameter");const v=linesOf(t.diameter).map(x=>{const d=normDia(x);return d?"Ø"+d:x});if(v.length)stack(v,X_("diameter")+1.6,W_("diameter")-2.6,"Mono5",9.6,6,"left");else dash(X_("diameter")+1.8);under("diameter")}
    if(KI.ra!=null){at("ra");useK("ra");const v=linesOf(t.ra).map(x=>{const r=normRA(x);return r.kind==="R"?"R"+r.val:r.kind==="A"?r.val+"°":x});if(v.length)stack(v,X_("ra")+1.6,W_("ra")-2.6,"Mono5",9.6,6,"left");else dash(X_("ra")+1.8);under("ra")}
    if(KI.insert!=null){at("insert");useK("insert");const iw=W_("insert")-2.8;font("Mono5",7.6);const v=linesOf(t.insert).map(x=>x.toUpperCase()).flatMap(x=>tw(x)>iw&&/\s/.test(x)?doc.splitTextToSize(x,iw):[x]);if(v.length)stack(v,X_("insert")+1.6,W_("insert")-2.8,"Mono5",8.4,5,"left");under("insert")}
    if(KI.ls!=null){at("ls");useK("ls");const ls=linesOf(t.ls).map(v=>v.replace(",",".").replace(/\s*\+\s*/g,"+"));
     if(ls.length)stack(ls,X_("ls")+1.2,W_("ls")-2.4,"MonoB",11,6,"left");
     else{stroke(C.soft);doc.setLineWidth(0.25);doc.setLineDashPattern([0.8,0.6],0);doc.roundedRect(X_("ls")+1.4,mid-3.1,W_("ls")-3.4,6.2,1,1,"S");doc.setLineDashPattern([],0)}under("ls")}
    if(KI.oal!=null){at("oal");useK("oal");const lt=linesOf(t.oal).map(v=>v.replace(",","."));if(lt.length)stack(lt,X_("oal")+1.8,W_("oal")-2.6,"Mono5",10,6,"left");else dash(X_("oal")+1.8);under("oal")}
    if(KI.z!=null){at("z");useK("z");const z=linesOf(t.z);if(z.length)stack(z,X_("z"),W_("z"),"Mono5",10,6,"center");else{font("Mono5",10);txt("—",X_("z")+W_("z")/2,base(10),{align:"center"})};under("z")}
    // holder: one line per line typed; a single long line wraps; "a + b" goes on two lines
    if(KI.holder!=null){at("holder");useK("holder");const hx=X_("holder"),hol=clean(t.holder),HW=W_("holder")-3.2,hl=linesOf(t.holder);
     if(hl.length>1){const S2=holderShow(t),n=S2.length;S2.forEach(([v,f],li)=>{font("Plex5",f);txt(fit(v,HW),hx+1.8,yAt(mid,li,n))})}
     else if(hol){let parts=hol.split(/\s*\+\s*/).filter(Boolean);if(parts.length>2)parts=[parts[0],parts.slice(1).join(" + ")];
       const fitLine=(txt0,base0)=>{let f=parts.length>1?7.6:8.6;font("Plex5",f);while(f>4.6&&tw(txt0)>HW){f-=0.2;font("Plex5",f)}txt(fit(txt0,HW),hx+1.8,base0)};
       if(parts.length===1&&(!/\s/.test(hol)||(()=>{font("Plex5",6.2);return tw(SK&&SK.u?hol.toUpperCase():hol)<=HW})()))fitLine(hol,base(8.6));
       else if(parts.length===1){font("Plex5",7.6);const l=doc.splitTextToSize(SK&&SK.u?hol.toUpperCase():hol,HW);if(l.length===1||tw(hol)<=HW*1.25)fitLine(hol,base(8.6));else{font("Plex5",7.6);txt(fit(l[0],HW),hx+1.8,mid-0.6);txt(fit(l.slice(1).join(" "),HW),hx+1.8,mid+3)}}
       else{fitLine(parts[0],mid-0.7);fitLine("+ "+parts[1],mid+3)}}
     else dash(hx+1.8);under("holder")}
    if(KI.asm!=null){at("asm");useK("asm");const av=linesOf(t.asm).map(v=>v.toUpperCase());if(av.length)stack(av,X_("asm")+1.6,W_("asm")-2.8,"MonoB",9,6,"left",-0.1);else dash(X_("asm")+1.6);under("asm")}
    if(KI.code!=null){at("code");useK("code");const code=linesOf(t.code).map(v=>v.toUpperCase());if(code.length)stack(code,X_("code")+1.8,W_("code")-3,"MonoB",9.5,6.2,"left",-0.1);else{font("Mono5",10);txt("___",X_("code")+1.8,base(10))};under("code")}
    if(KI.loc!=null){at("loc");useK("loc");const lv=linesOf(t.loc);if(lv.length)stack(lv,X_("loc")+1.6,W_("loc")-2.8,"Plex5",8.4,5.6,"left");else dash(X_("loc")+1.6);under("loc")}
    OPK.forEach(k=>{if(KI[k]==null)return;at(k);useK(k);const v=linesOf(t[k]);if(v.length)stack(v,X_(k)+1.6,W_(k)-2.8,k==="op"?"Plex5":"Mono5",k==="op"?8.4:9.4,4.8,"left");else if(k!=="op")dash(X_(k)+1.8);under(k)});
    // your own columns
    EXTRA.forEach(ex=>{const k="x_"+ex.id,v=linesOf(t[k]);if(KI[k]==null)return;at(k);useK(k);if(v.length)stack(v,X_(k)+1.6,W_(k)-2.8,"Plex5",8.6,5.6,"left");under(k)});SK=null;color(C.ink);
    if(KI.chk!=null){const x0=X_("chk"),w0=W_("chk"),nb=OPT.chk>1?2:1,bs=3.6,gp=(w0-nb*bs)/(nb+1);stroke(C.ink);doc.setLineWidth(0.3);for(let b=0;b<nb;b++)doc.roundedRect(x0+gp+b*(bs+gp),MID0-bs/2,bs,bs,0.5,0.5,"S")}
    if(last)line(X0,y+rh-0.3,X1,y+rh-0.3,C.ink,0.45);else line(X0,y+rh,X1,y+rh,C.hair,0.25);
  }
  // the last indexes, their date, reason and who validated them (layout option)
  const REVS=(OPT.revs&&!BLANK&&Array.isArray(data.revs))?data.revs.slice(-5):[],REVH=REVS.length?8.5+REVS.length*5.4:0,REVY=((OPT.notes||OPT.sign)?260:287)-REVH;
  function revTable(){if(!REVS.length)return;let y=REVY;
    font("Plex5",7);color(C.mid);txt(L.revs,X0,y+3.2);y+=4.6;line(X0,y,X1,y,C.ink,0.45);
    const cx=[X0,X0+16,X0+40,X1-46],cw=[16,24,X1-46-(X0+40)-2,46];
    font("Plex5",6.6);color(C.mid);[L.revIx,L.date,L.revWhy,L.revBy].forEach((h,k)=>txt(h,cx[k]+(k?0:0.5),y+3.4));y+=4.2;line(X0,y,X1,y,C.hair,0.25);
    REVS.forEach(r=>{font("MonoB",8.4);color(C.ink);txt(fit(String(r.ix||"—"),cw[0]-2),cx[0]+0.5,y+3.8);
      font("Mono5",7.6);txt(fit(String(r.d||""),cw[1]-2),cx[1],y+3.8);
      font("Plex4",7.6);txt(fit(String(r.why||"—"),cw[2]),cx[2],y+3.8);color(r.who?C.ink:C.mid);txt(fit(String(r.who||"—"),cw[3]),cx[3],y+3.8);color(C.ink);
      y+=5.4;line(X0,y,X1,y,C.hair,0.2)})}
  function bottom(){revTable();
    const y=263;
    const SG=[[L.prep,"preparedBy","prep",34.3],[L.appr,"approvedBy","appr",34.3],[L.date,"date","date",27.4]].filter(x=>OPT[x[2]]),SW=SG.reduce((a,x)=>a+x[3],0);
    if(OPT.notes){const NX=SG.length?X1-SW-4:X1;line(X0,y+0.3,NX,y+0.3,C.ink,0.45);font("Plex5",7);color(C.mid);txt(L.notes,X0,y+5);
    const ly=[y+11.4,y+17.8,y+24.2];ly.forEach(l=>line(X0,l,NX,l,C.hair,0.2));
    const n=clean(a.notes);if(n){font("Plex4",8.8);color(C.ink);doc.splitTextToSize(n,NX-X0-4).slice(0,3).forEach((s,i)=>txt(s,X0,ly[i]-1.4))}}
    if(!SG.length)return;
    const xs=X1-SW;line(xs,y+0.3,X1,y+0.3,C.ink,0.45);
    let x=xs;SG.forEach(([lab,k,o,w],i)=>{const isD=o==="date",lastB=i===SG.length-1;
      if(isD){fill(C.fill);doc.rect(x,y+0.6,w,23.6,"F")}
      const pad=i?3:0;font("Plex5",7);color(C.mid);txt(lab,x+pad,y+5);
      const v=clean(a[k]);if(v){font(isD?"Mono5":"Plex5",9.8);color(C.ink);txt(fit(v,w-pad-2),x+pad,y+20.4)}
      if(!isD)line(x+pad,y+22.2,x+w-3,y+22.2,C.soft,0.25);
      x+=w;if(!lastB)line(x,y+0.6,x,y+24.2,C.hair,0.25)});
  }

  // layout + paging (page 1: full header; next pages: a one-line running header)
  const n=tools.length, rh=(n>17?9.6:11.6)*(OPT.dens==="c"?0.84:OPT.dens==="a"?1.2:1), LIMIT_LAST=REVH?REVY-3:(OPT.notes||OPT.sign||BLANK)?258:286, LIMIT=286, HS=tools.map((t,i)=>rowHeight(t,rh)+(t._ph?2.4:0)+(tools[i+1]&&tools[i+1]._ph||t._phE?2.4:0));
  let i=0,page=0;
  while(true){
    if(page>0)doc.addPage();
    spine();
    let y;
    if(page===0){header();y=infoRow(29.5)+(BLANK?2:3)}else y=runHead();
    y=tableHead(y);
    const fitIn=lim=>{let yy=y,k=0;while(i+k<n&&yy+HS[i+k]<=lim+0.01){yy+=HS[i+k];k++}return k};
    const rem=n-i, isLast=fitIn(LIMIT_LAST)>=rem;
    const take=isLast?rem:Math.max(1,Math.min(fitIn(LIMIT),rem-1));
    let yy=y;for(let k=0;k<take;k++){row(tools[i+k],yy,HS[i+k],i+k,k===take-1);yy+=HS[i+k]}
    {let q=y;const mk=(v,at)=>{let x=X0;v.forEach(p=>{const s=pnClean(p.l)+(p.also.length?"  + "+p.also.join(", "):"");font("Plex5",7);const w=doc.getTextWidth(s)+3.4;fill([255,255,255]);doc.rect(x,at-1.7,w,3.4,"F");line(x,at-1.7,x+w,at-1.7,C.ink,.2);line(x,at+1.7,x+w,at+1.7,C.ink,.2);line(x,at-1.7,x,at+1.7,C.ink,.2);line(x+w,at-1.7,x+w,at+1.7,C.ink,.2);doc.setTextColor(...C.ink);doc.text(s,x+1.7,at+1);x+=w+1})};for(let k=0;k<take;k++){const R=tools[i+k];if(R._ph)mk(R._ph,q);q+=HS[i+k];if(R._phE)mk(R._phE,q)}}
    // nothing filled in yet: print empty ruled rows so the sheet can be filled by hand
    if(!n&&page===0&&BLANK){const RH=10.2,blank=Math.floor((286-y)/RH);
      for(let k=0;k<blank;k++){const yy=y+k*RH;line(X0,yy+RH,X1,yy+RH,k===blank-1?C.ink:[200,200,200],k===blank-1?0.45:0.25)}
      let xx=X0;COLW.slice(0,-1).forEach(w=>{xx+=w;line(xx,y,xx,y+blank*RH,[200,200,200],0.25)});
      const xOf=k=>X0+COLW.slice(0,KI[k]).reduce((p,q)=>p+q,0);
      if(KI.corr!=null){const x0=xOf("corr"),w0=COLW[KI.corr];for(let k=0;k<blank;k++){const yy=y+k*RH;line(x0+1,yy+RH/2,x0+w0-1,yy+RH/2,[215,215,215],0.2);font("Plex5",6.2);color(C.mid);txt("H",x0+1.4,yy+RH/2-1.3);txt("D",x0+1.4,yy+RH-1.3)}color(C.ink)}
      if(KI.holder!=null){const xh=xOf("holder"),wh=COLW[KI.holder];stroke([205,205,205]);doc.setLineWidth(0.2);doc.setLineDashPattern([0.5,0.7],0);
       for(let k=0;k<blank;k++){const yy=y+k*RH+RH/2;doc.line(xh+1.6,yy,xh+wh-1.6,yy)}doc.setLineDashPattern([],0)}
      y+=blank*RH}
    else if(!n&&page===0){const blank=Math.floor((LIMIT_LAST-y)/11.6);for(let k=0;k<blank;k++){const yy=y+k*11.6;
      line(X0,yy+11.6,X1,yy+11.6,k===blank-1?C.ink:C.hair,k===blank-1?0.45:0.25);let xx=X0;COLW.slice(0,-1).forEach(w=>{xx+=w;line(xx,yy+2.5,xx,yy+9.1,C.hair,0.2)})}
      y+=blank*11.6}
    if(isLast&&n&&!BLANK&&OPT.blank){const can=Math.min(OPT.blank,Math.floor((LIMIT_LAST-yy)/rh));for(let k=0;k<can;k++){
        if(OPT.zebra&&(n+k)%2){fill([248,248,247]);doc.rect(X0,yy,W,rh,"F")}let xx=X0;COLW.slice(0,-1).forEach(w=>{xx+=w;line(xx,yy+2.4,xx,yy+rh-2.4,C.hair,0.2)});
        line(X0,yy+rh,X1,yy+rh,k===can-1?C.ink:C.hair,k===can-1?0.45:0.25);yy+=rh}}
    i+=take;y=yy;
    if(isLast){if(!BLANK)bottom();break}
    page++;
  }
  const NP=doc.getNumberOfPages();
  // a sheet that isn't validated says so across every page
  if(!BLANK&&data.stamp&&!data.stamp.done){for(let p=1;p<=NP;p++){doc.setPage(p);try{doc.saveGraphicsState();doc.setGState(new doc.GState({opacity:0.07}))}catch(e){}
    font("BarlowB",64);color(C.red);{const m=L.draftMark||"NON VALIDÉE",w=tw(m),an=35*Math.PI/180;doc.text(m,105-w/2*Math.cos(an),168+w/2*Math.sin(an),{angle:35})}try{doc.restoreGraphicsState()}catch(e){}color(C.ink)}}
  for(let p=1;p<=NP;p++){doc.setPage(p);font("Plex5",7);color(C.mid);if(NP>1||OPT.pageNo)txt(`${L.page} ${p} / ${NP}`,X1,292.6,{align:"right"});
    if(OPT.printed&&!BLANK){const d=new Date();txt(`${L.printed||"Imprimé le"} ${d.toLocaleDateString(L.loc||"fr-FR")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`,X0,292.6)}}
  doc.setProperties({title:BLANK?L.doc:`${L.doc} ${a.number||""}`.trim(),creator:"BrocheStuff"});
  // the layout of this sheet, so the Excel file can copy it (columns in mm, row heights, what goes where)
  doc.bsMeta={keys:KEYS,colw:COLW.slice(),head:HEAD.slice(),hl:HEADOF,gj:GJ,inT:Object.fromEntries(TSUB.map(k=>[k,inT(k)])),opt:OPT,hs:HS.slice(),rh,L,X0,X1,sty:STY,
    info:(()=>{const ALL=[[L.ref,"reference",57.4],[L.prog,"program",33.75],[L.mach,"machine",33.75],[L.mat,"material",37.1],["Phase","phase",18],[LANG==="fr"?"Temps phase":"Phase time","ptime",24],[LANG==="fr"?"Temps total":"Total time","ttime",24]],c=ALL.filter(x=>OPT.info.includes(x[1])),tot=c.reduce((q,x)=>q+x[2],0)||1;return c.map(x=>[x[0],x[1],x[2]*162/tot])})()};
  return doc;
}
const stampOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
// since 4.4.1 the phase is printed at the top; a template whose boxes were chosen by hand keeps its choice
function phInfoOnce(){if(!db.tpls||db.phInfo)return;db.phInfo=1;const D0="reference,program,machine,material";db.tpls.forEach(T=>{const I=T.opt&&T.opt.info;if(Array.isArray(I)&&I.filter(k=>!/time$/.test(k)).join()===D0)T.opt={...T.opt,info:INFOK.filter(k=>k==="phase"||I.includes(k))}})}
function ensureDB(){phInfoOnce();if(!Array.isArray(db.stockLog))db.stockLog=[];if(!Array.isArray(db.catalog))db.catalog=[];if(!Array.isArray(db.holders))db.holders=[];if(!Array.isArray(db.machines))db.machines=[];if(!Array.isArray(db.articles))db.articles=[];
  // an article whose machine no longer exists goes to a "no machine" bucket instead of breaking the page
  if(db.articles.some(a=>!db.machines.some(m=>m.id===a.machineId))){let nm=db.machines.find(m=>m.id==="nomachine");
    if(!nm){nm={id:"nomachine",abbr:"?",name:"SANS MACHINE",brand:"",control:"",createdAt:Date.now()};db.machines.push(nm)}
    db.articles.forEach(a=>{if(!db.machines.some(m=>m.id===a.machineId))a.machineId=nm.id})}
  db.articles.forEach(a=>{if(!a.article)a.article={};if(!Array.isArray(a.tools))a.tools=[]});if(Array.isArray(db.assemblies)&&typeof asmFix==="function")asmFix();db.catalog.forEach(c=>{if("label" in c){if(!clean(c.type)&&clean(c.label))c.type=c.label.toUpperCase();delete c.label}})}
const M=id=>db.machines.find(m=>m.id===id);
const mShort=m=>!m?"?":m.id==="nomachine"?t("noMachineS"):m.abbr||m.name;
const mInfo=m=>[m.brand,m.control].filter(Boolean).join(" · ")||m.model||"";
const natCmp=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true,sensitivity:"base"});
const machinesSorted=()=>db.machines.slice().sort((a,b)=>natCmp(a.abbr||a.name,b.abbr||b.name));
const A=id=>db.articles.find(a=>a.id===id);
// the index list printed on the PDF: up to the index of this sheet, with the reason and who validated it
function revRows(art){const L=ixVersions(art),cut=L.findIndex(V=>V.ix===(art.article&&art.article.index||""));const H=art.history||[];
  return(cut>=0?L.slice(0,cut+1):L).map(V=>{const h=H.find(h=>(h.act==="newindex"||h.act==="revert")&&h.ix===V.ix);return{ix:V.ix,d:V.ts?when(V.ts):"",why:h&&h.why||"",who:V.act==="validate"?V.who||"":""}})}
function fileName(art,ext){const s=x=>String(x||"").trim().replace(/[\\/:*?"<>|]+/g,"-").replace(/\s+/g,"_");const a=art.article||{};return `${t("filePrefix")}_${s(a.number)||"sheet"}${clean(a.phase)?"_"+s(a.phase).replace(/[,;]_*/g,"-"):""}${a.index?"_"+s(a.index):""}${lgOf(art,ext)}.${ext}`}
// a sheet in another language than the app says so in its name
const lgOf=(art,ext)=>{const l=(ext==="xlsx"?cfgXlOf(art):cfgOf(art)).opt.lang;return l&&l!==LANG?"_"+l.toUpperCase():""};
const XL_SANS="Segoe UI",XL_COND="Bahnschrift SemiCondensed",XL_MONO="Consolas",XL_RAW="BrocheStuff data";
const mmW=mm=>Math.max(0.3,Math.round(mm*96/25.4/7*1000)/1000),mmH=mm=>Math.round(mm*72/25.4*100)/100;
function sheetModel(art){
  const a=art.article||{},tools=realTools(withLoc(xlRowsOf(art),cfgXlOf(art))),done=art.status==="done",EN=LANG==="en";
  const XD=xlData(art),doc=makePDF(XD),M=doc.bsMeta,O=M.opt,LB=M.L,STY=M.sty||{};
  const INK="161616",MID="5B5B5B",SOFT="9A9A9A",HAIR="E2E2E2",FILL="F6F6F6",HEAD="F1F1F1",RED="9E0F12",GREEN="167A3E",ZEB="F8F8F7",WHITE="FFFFFF";
  const SC={red:RED,blue:"174EA6",grey:MID,green:GREEN};
  const F=(n,sz,b,c)=>({n,sz,b:!!b,c:c||INK});
  const hair=["thin",HAIR],black=["medium",INK];
  // styles are made as they are needed
  const S={},st=(k,o)=>{if(!S[k])S[k]=o;return k};
  const rows=[],merges=[],R={};let r=0;
  const row=(ht)=>{r++;R[r]={r,ht:mmH(ht),cells:[]};rows.push(R[r]);return r};
  const put=(rr,c,s,v)=>{const x=typeof v==="object"&&v&&v.runs?{c,s,runs:v.runs}:{c,s,v:v==null?"":String(v)};R[rr].cells=R[rr].cells.filter(q=>q.c!==c);R[rr].cells.push(x)};
  const span=(r0,c0,r1,c1)=>{if(r1>r0||c1>c0)merges.push([r0,c0,r1,c1])};
  // columns: strip (3.2 + 7.8 mm), margin to the table (6 mm), then the PDF's columns
  const KEYS=M.keys,CW=M.colw,N=KEYS.length,T0=3;
  const XS=[];{let x=M.X0;CW.forEach(w=>{XS.push(x);x+=w});XS.push(x)}
  const INF=M.info,ib=[];{let x=M.X0;INF.forEach(c=>{x+=c[2];ib.push(x)})}
  const SG=[[LB.prep,"preparedBy","prep",34.3],[LB.appr,"approvedBy","appr",34.3],[LB.date,"date","date",27.4]].filter(x=>O[x[2]]),SW=SG.reduce((q,x)=>q+x[3],0);
  const sgx=[];{let x=M.X1-SW;SG.forEach(g=>{sgx.push(x);x+=g[3]})}
  const E=[...XS],addE=(e,tol)=>{if(e>M.X0+1&&e<M.X1-1&&!E.some(v=>Math.abs(v-e)<tol))E.push(e)};
  addE(151,1.6);[...ib,M.X1-21,M.X1-SW,M.X1-SW-4,...sgx,M.X0+16,M.X0+40,M.X1-46].forEach(e=>addE(e,3.5));E.sort((a,b)=>a-b);
  const at=x=>{let b=0,d=1e9;E.forEach((v,i)=>{const dd=Math.abs(v-x);if(dd<d){d=dd;b=i}});return b};
  // a stretch of the page (mm) → its first and last Excel column
  const cols=(x0,x1)=>{const a0=at(x0),a1=Math.max(a0+1,at(x1));return[T0+a0,T0+a1-1]};
  const Wmm=[3.2,7.8,6,...E.slice(1).map((v,i)=>v-E[i])],LAST=T0+E.length-2;
  const TC=XS.slice(0,-1).map((x,i)=>cols(x,XS[i+1]));
  const fillRow=(rr,c0,c1,s)=>{for(let c=c0;c<=c1;c++)if(!R[rr].cells.some(q=>q.c===c))put(rr,c,s,"")};
  // ---- top: 8 mm margin, then the header (logo, title and drawing are a picture; the article plate is cells)
  row(8);
  const PC=cols(151,M.X1)[0];
  const band=done?["✓ "+LB.valid,art.validated&&art.validated.ts?new Date(art.validated.ts).toLocaleDateString(EN?"en-GB":"fr-FR"):"",clean(art.validated&&art.validated.who)].filter(Boolean).join("  ·  "):LB.wip;
  const r2=row(4.6),r3=row(3.6),r4=row(6.8),r5=row(3.8);
  put(r2,PC,st("band",{f:F(XL_COND,6,1,WHITE),fill:done?GREEN:RED,h:"left",v:"center",ind:1}),band.toUpperCase());fillRow(r2,PC,LAST,"band");span(r2,PC,r2,LAST);
  put(r3,PC,st("plL",{f:F(XL_SANS,6.6,0,MID),fill:HEAD,h:"left",v:"bottom",ind:1}),LB.article);fillRow(r3,PC,LAST,"plL");span(r3,PC,r3,LAST);
  const num=clean(a.number)||"—";put(r4,PC,st("plN",{f:F(XL_MONO,num.length>11?13:18,1),fill:HEAD,h:"left",v:"center",ind:1}),num);fillRow(r4,PC,LAST,"plN");span(r4,PC,r4,LAST);
  put(r5,PC,st("plD",{f:F(XL_SANS,8.2,0),fill:HEAD,h:"left",v:"top",ind:1}),clean(a.designation));fillRow(r5,PC,LAST,"plD");span(r5,PC,r5,LAST);
  row(2.7);
  // ---- the info boxes (reference, program, machine, material, phase) and the index
  const ri=row(12.6);
  const rg=INF.map((c,i)=>cols(i?ib[i-1]:M.X0,ib[i]));
  const sInfo=(i,last)=>st("inf"+(i?"":"0")+(last?"x":""),{f:F(XL_SANS,9.6),bd:{t:black,b:hair,...(last?{}:{r:hair})},h:"left",v:"top",wrap:1,ind:i?1:0});
  INF.forEach((c,i)=>{const [c0,c1]=rg[i],k=c[1],v=clean(c[1]==="machine"||c[1]==="ptime"||c[1]==="ttime"?sheetData(art).article[c[1]]:a[k]);
    put(ri,c0,sInfo(i,false),{runs:[[c[0],F(XL_SANS,6.8,0,MID)],["\n"+(v||" "),F(k==="program"||k==="phase"?XL_MONO:XL_SANS,v.length>26?8:9.6)]]});fillRow(ri,c0,c1,sInfo(i,false));span(ri,c0,ri,c1)});
  const [ix0,ix1]=cols(M.X1-21,M.X1);
  put(ri,ix0,st("idx",{f:F(XL_MONO,14,1),fill:FILL,bd:{t:black,b:hair},h:"center",v:"center",wrap:1}),{runs:[[LB.index,F(XL_SANS,6.8,0,MID)],["\n"+(clean(a.index)||"—"),F(XL_MONO,14,1)]]});fillRow(ri,ix0,ix1,"idx");span(ri,ix0,ri,ix1);
  const idxW=21;
  row(3);
  // ---- the tool table
  const HR=row(8.4),sHead=st("th",{f:F(XL_SANS,7.8,0,MID),fill:HEAD,bd:{b:black},h:"left",v:"center",wrap:1,ind:1});
  KEYS.forEach((k,i)=>{put(HR,TC[i][0],sHead,M.head[i]);fillRow(HR,TC[i][0],TC[i][1],sHead);span(HR,TC[i][0],HR,TC[i][1])});
  const tcell=(rr,i,s,v)=>{put(rr,TC[i][0],s,v);fillRow(rr,TC[i][0],TC[i][1],s);span(rr,TC[i][0],rr,TC[i][1])};
  const lines=v=>String(v??"").replace(/\r/g,"").split("\n").map(x=>x.trim()).filter((x,i,A)=>x||A.slice(i+1).some(Boolean));
  const kf=(k,f)=>{const s=STY[k];if(!s)return f;return{...f,sz:Math.round(f.sz*(s.k||1)*2)/2,b:s.b===true?true:s.b===false?false:f.b,c:s.c&&SC[s.c]?SC[s.c]:f.c}};
  const up=(k,v)=>STY[k]&&STY[k].u?String(v).toUpperCase():v;
  const dash=F(XL_MONO,10,0,SOFT);
  const EM={[XL_COND]:0.53,[XL_MONO]:0.6,[XL_SANS]:0.56},CWk=k=>{const i=KEYS.indexOf(k);return i<0?50:CW[i]-3.4};
  const fitF=(f,txt,room,min)=>{let z=f.sz;const w=sz=>String(txt).length*sz*(EM[f.n]||0.56)*(f.b?1.06:1)*0.3528;while(z>min&&w(z)>room)z-=0.3;return z===f.sz?f:{...f,sz:Math.round(z*10)/10}};
  const fmt=(j,v)=>{if(j==="diameter"){const d=normDia(v);return d?"Ø"+d:v}if(j==="ra"){const x=normRA(v);return x.kind==="R"?"R"+x.val:x.kind==="A"?x.val+"°":v}return /^(insert|code)$/.test(j)?v.toUpperCase():v};
  const subs=(t,k)=>(M.gj[k]||[]).flatMap(j=>{if(j==="corr"){const h=clean(t.corrH),d=clean(t.corrD);return h||d?[[j,`H ${corrV(t.corrH)||"—"}  D ${corrV(t.corrD)||"—"}`]]:[]}return lines(t[j]).map((v,i)=>[j,fmt(j,v),i])});
  const cell=(t,k)=>{const R0=[],add=(s,f)=>R0.push([R0.length?s:s.replace(/^\n/,""),f]);
    if(k==="chk"){add(Array(O.chk>1?2:1).fill("☐").join("    "),F(XL_SANS,13,0,MID));return{runs:R0}}
    if(k==="t"){add(up(k,normT(t.t)||clean(t.t)),kf(k,F(XL_MONO,9.5,1)))}
    else if(k==="corr"){const h=corrV(t.corrH),d=corrV(t.corrD);add("H   ",F(XL_SANS,6.2,0,MID));add(h||"—",h?kf(k,F(XL_MONO,9.2,1)):dash);add("\nD   ",F(XL_SANS,6.2,0,MID));add(d||"—",d?kf(k,F(XL_MONO,9.2,1)):dash)}
    else if(k==="type"){const tl=lines(t.type),dl=M.inT.diameter?lines(t.diameter):[],rl=M.inT.ra?lines(t.ra):[],n=Math.max(tl.length,dl.length,rl.length,1);
      for(let i=0;i<n;i++){const ty=up(k,(tl[i]||(i?"":"—")).toUpperCase()),dims=[dl[i]?fmt("diameter",dl[i]):"",rl[i]?fmt("ra",rl[i]):""].filter(Boolean).join("  ");
        const fd=kf("diameter",F(XL_MONO,9.6)),dw=dims?(dims.length+3)*fd.sz*0.6*0.3528:0;add((i?"\n":"")+ty,fitF(kf(k,F(XL_COND,n>2?9.4:10.2,1)),ty,CWk("type")-dw,7.2));if(dims)add("   "+dims,fd)}
      if(M.inT.insert)lines(t.insert).forEach(v=>{add("\n"+LB.insS+" ",F(XL_SANS,7,0,MID));add(v.toUpperCase(),kf("insert",F(XL_MONO,7.6)))});
      if(O.tnotes&&clean(t.notes))add("\n"+clean(t.notes),F(XL_SANS,7,0,MID))}
    else if(k==="holder"){const hl=lines(t.holder),hol=clean(t.holder);if(!hol)add("—",dash);else if(hl.length>1)hl.forEach((v,i)=>add((i?"\n":"")+up(k,v),kf(k,F(XL_SANS,7.6))));
      else{let p=hol.split(/\s*\+\s*/).filter(Boolean);if(p.length>2)p=[p[0],p.slice(1).join(" + ")];p.forEach((v,i)=>add((i?"\n+ ":"")+up(k,v),fitF(kf(k,F(XL_SANS,p.length>1?7.6:8.6)),(i?"+ ":"")+v,CWk("holder"),5.6)))}}
    else{const L0=lines(t[k]);const base=k==="ls"?F(XL_MONO,11,1):k==="loc"?F(XL_SANS,8.4):k==="code"||k==="asm"?F(XL_MONO,k==="asm"?9:9.5,1):k.startsWith("x_")?F(XL_SANS,8.6):k==="insert"?F(XL_MONO,8.4):F(XL_MONO,k==="oal"||k==="z"?10:9.6);
      if(!L0.length)add(k==="code"?"___":k==="ls"?"":"—",k==="code"?F(XL_MONO,10,0,INK):dash);else L0.forEach((v,i)=>{const tx=up(k,fmt(k,k==="ls"?v.replace(",",".").replace(/\s*\+\s*/g,"+"):v));add((i?"\n":"")+tx,fitF(kf(k,base),tx,CWk(k)+(k==="z"?2:0),6))})}
    subs(t,k).forEach(([j,v,li])=>{add("\n"+(li?"":(j==="loc"&&M.hl.loc===(LANG==="fr"?"Emplacement":"Location")?(LANG==="fr"?"Empl.":"Loc."):M.hl[j])+" "),F(XL_SANS,6.2,0,MID));add(up(j,v),kf(j,F(/^(code|t)$/.test(j)?XL_MONO:/^(holder|type|loc)$/.test(j)||j.startsWith("x_")?XL_SANS:XL_MONO,8,/^(code|t|ls)$/.test(j))))});
    return{runs:R0.length?R0:[[" ",F(XL_SANS,8)]]}};
  const sCell=(k,last,z)=>st(`td_${k}_${last?1:0}${z?1:0}`,{f:F(XL_SANS,9),fill:z?ZEB:undefined,bd:{b:last?black:hair},h:k==="z"||k==="chk"?"center":"left",v:"center",wrap:1,ind:/^(type|holder|insert|x_)/.test(k)?1:0});
  const nT=tools.length,BL=O.blank||0;
  const phX=v=>{const q=row(4.4);put(q,T0,st("phx",{f:F(XL_SANS,7.6,1),bd:{b:hair},h:"left",v:"center"}),v.map(p=>p.l+(p.also.length?"  + "+p.also.join(", "):"")).join("   "));fillRow(q,T0,LAST,"phx");span(q,T0,q,LAST)};
  tools.forEach((tl,i)=>{if(tl._ph)phX(tl._ph);const rr=row(M.hs[i]||11.6),z=O.zebra&&i%2,last=i===nT-1&&!BL;KEYS.forEach((k,ci)=>tcell(rr,ci,sCell(k,last,z),tl._total?(k==="t"?String(tl.t).toUpperCase():(clean(tl[k])||"")):cell(tl,k)))});
  for(let b=0;b<BL;b++){const rr=row(M.rh||11.6),z=O.zebra&&(nT+b)%2,last=b===BL-1;KEYS.forEach((k,ci)=>tcell(rr,ci,sCell(k,last,z),""))}
  if(!nT&&!BL){const rr=row(11.6);KEYS.forEach((k,ci)=>tcell(rr,ci,sCell(k,true,0),""))}
  // ---- the bottom block (revisions, notes, signatures) sits at the bottom of the last page, like the PDF
  const RV=O.revs?(XD.revs||[]):[],hasBottom=RV.length||O.notes||SG.length,GAP=hasBottom?row(7):0,B0=r+1;
  // ---- revisions (layout option)
  if(RV.length){{
    const rl=row(5.2);put(rl,T0,st("rvL",{f:F(XL_SANS,7,0,MID),bd:{b:black},h:"left",v:"bottom"}),LB.revs);fillRow(rl,T0,LAST,"rvL");span(rl,T0,rl,LAST);
    const rr0=[cols(M.X0,M.X0+16),cols(M.X0+16,M.X0+40),cols(M.X0+40,M.X1-46),cols(M.X1-46,M.X1)].map(([a0,a1])=>[a0-T0,a1-T0]);const rh2=row(4.6);[LB.revIx,LB.date,LB.revWhy,LB.revBy].forEach((h,i)=>{put(rh2,T0+rr0[i][0],st("rvH",{f:F(XL_SANS,6.6,0,MID),bd:{b:hair},h:"left",v:"center",ind:i?0:1}),h);fillRow(rh2,T0+rr0[i][0],T0+rr0[i][1],"rvH");span(rh2,T0+rr0[i][0],rh2,T0+rr0[i][1])});
    RV.forEach(x=>{const q=row(5.4);[[x.ix||"—",F(XL_MONO,8.4,1)],[x.d,F(XL_MONO,7.6)],[x.why||"—",F(XL_SANS,7.6)],[x.who||"—",F(XL_SANS,7.6,0,x.who?INK:MID)]].forEach(([v,f],i)=>{const s=st("rv"+i,{f,bd:{b:hair},h:"left",v:"center",ind:i?0:1});put(q,T0+rr0[i][0],s,v);fillRow(q,T0+rr0[i][0],T0+rr0[i][1],s);span(q,T0+rr0[i][0],q,T0+rr0[i][1])})})}}
  // ---- bottom: notes and the signature boxes, each one only if the layout asks for it
  if(O.notes||SG.length){if(RV.length)row(3);const ra=row(5),n1=row(6.4),n2=row(6.4),rb=row(6.4),rc=n2;
    const RG=SG.map((g,i)=>cols(sgx[i],sgx[i]+g[3]).map(c=>c-T0));let gi=0;
    if(O.notes){const [c0,c1]=cols(M.X0,SG.length?M.X1-SW-4:M.X1).map(c=>c-T0);
      put(ra,T0+c0,st("ftL0",{f:F(XL_SANS,7,0,MID),bd:{t:black},h:"left",v:"bottom"}),LB.notes);fillRow(ra,T0+c0,T0+c1,"ftL0");span(ra,T0+c0,ra,T0+c1);
      const NW=(XS[N]-M.X0)-(SG.length?SW+4:0),per=Math.max(20,Math.floor(NW/(8.8*0.56*0.3528))),NL=[];
      String(a.notes||"").split(/\n/).forEach(p=>{let l="";p.split(/\s+/).forEach(w=>{if((l+" "+w).trim().length>per){NL.push(l.trim());l=w}else l+=" "+w});NL.push(l.trim())});
      [n1,n2,rb].forEach((q,i)=>{const sN=st("ftN",{f:F(XL_SANS,8.8),bd:{b:hair},h:"left",v:"bottom"});put(q,T0+c0,sN,NL.filter(Boolean)[i]||"");fillRow(q,T0+c0,T0+c1,sN);span(q,T0+c0,q,T0+c1)})}
    SG.forEach((g,i)=>{const [c0,c1]=RG[i],isD=g[2]==="date",last=i===SG.length-1,sep=last?{}:{r:hair};
      const sl=st("sgL"+(isD?"d":"")+(last?"x":""),{f:F(XL_SANS,7,0,MID),fill:isD?FILL:undefined,bd:{t:black,...sep},h:"left",v:"bottom",ind:i?1:0});
      const sv=st("sgV"+(isD?"d":"")+(last?"x":""),{f:F(isD?XL_MONO:XL_SANS,9.8),fill:isD?FILL:undefined,bd:{...(isD?{}:{b:["thin",SOFT]}),...sep},h:"left",v:"bottom",ind:i?1:0});
      const se=st("sgE"+(isD?"d":"")+(last?"x":""),{f:F(XL_SANS,7),fill:isD?FILL:undefined,bd:sep,h:"left",v:"bottom"});
      put(ra,T0+c0,sl,g[0]);fillRow(ra,T0+c0,T0+c1,sl);span(ra,T0+c0,ra,T0+c1);
      put(rb,T0+c0,sv,clean(a[g[1]]));fillRow(rb,T0+c0,T0+c1,sv);span(rb,T0+c0,rb,T0+c1);[n1,n2].forEach(q=>{put(q,T0+c0,se,"");fillRow(q,T0+c0,T0+c1,se);span(q,T0+c0,q,T0+c1)})})}
  const LASTR=r;
  if(GAP){const PH=297-0.32*25.4-1,hmm=q=>R[q].ht/2.8346;let y=0;for(let q=1;q<GAP;q++){const h=hmm(q);if(y+h>PH)y=hmm(HR)+h;else y+=h}
    let hb=0;for(let q=B0;q<=LASTR;q++)hb+=hmm(q);const want=287.2-hb-y;if(want>7&&y+want+hb<=PH)R[GAP].ht=mmH(want)}
  // ---- the grey strip on the left, red at the top, with FICHE OUTILS and the article number
  const sRed=st("spR",{f:F(XL_SANS,6),fill:RED}),sGr=st("spG",{f:F(XL_SANS,6),fill:FILL}),sGr2=st("spG2",{f:F(XL_SANS,6),fill:FILL,bd:{r:hair}});
  for(let q=1;q<=LASTR;q++){put(q,0,q<=6?sRed:sGr,"");put(q,1,sGr2,"")}
  const v0=Math.min(LASTR,HR),v1=Math.max(v0,Math.min(LASTR,HR+Math.max(8,nT)));
  put(v0,1,st("spT",{f:F(XL_COND,7.5,1,MID),fill:FILL,bd:{r:hair},h:"center",v:"center",rot:90}),{runs:[[LB.spine.replace(/\s+/g," ")+"   ",F(XL_COND,7.5,1,MID)],[clean(a.number),F(XL_MONO,11,1)]]});span(v0,1,v1,1);
  // pictures: the header (taken from the PDF) and the index triangle
  const images=[{key:"head",row:1,col:T0,offX:0,offY:0,wmm:151-2-M.X0,hmm:18.8}];
  return{S,rows,merges,HR,last:LASTR,W:Wmm.map(mmW),Wmm,L:XL_L,images,cut:{x0:M.X0,x1:151-2,y0:8,y1:26.8},
    page:{l:0,r:0.39,t:0,b:0.32,h:0,f:0.12,foot:[O.printed?`&L&"${XL_SANS},Regular"&7&K5B5B5B${LB.printed} &D &T`:"",O.pageNo?`&R&"${XL_SANS},Regular"&7&K5B5B5B${LB.page} &P / &N`:`&R&"${XL_SANS},Regular"&7&K5B5B5B&P / &N`].join("")},
    freeze:HR,tri:{w:idxW,h:12.6,label:LB.index}};
}
function rawModel(art){const a=art.article||{},tools=realTools(art.tools),EN=LANG==="en",CFG=cfgXlOf(art),EX=CFG.extra;
  const S={c:{f:{b:false,sz:10,c:"161616",n:"Arial"},h:"left",v:"top",wrap:1},h:{f:{b:true,sz:10,c:"161616",n:"Arial"},h:"left",v:"top",wrap:1,bd:{b:["medium","161616"]}}},rows=[];let r=0;const C=(c,v,s)=>({c,s:s||"c",v:v==null?"":String(v)});
  const blk=[["Article",a.number],[EN?"Index":"Indice",a.index],[EN?"Designation":"Désignation",a.designation],[EN?"Reference":"Référence",a.reference],[EN?"Program":"Programme",a.program],["Machine",sheetData(art).article.machine],[EN?"Material":"Matière",a.material],["Phase",a.phase],[EN?"Prepared by":"Établi par",a.preparedBy],[EN?"Approved by":"Approuvé par",a.approvedBy],["Date",a.date],[EN?"Notes":"Remarques",a.notes]];
  rows.push({r:++r,ht:30,cells:blk.map(([l,v],i)=>C(i,l+"\n"+(clean(v)||"—")))});rows.push({r:++r,ht:12,cells:[]});
  // same columns and titles as the layout (renamed titles included, removed columns left out), so the import finds them
  const lb=(k,d)=>isRenamed(k,CFG)?colLabel(k,CFG):d;
  const ALL=[["t",lb("t",EN?"Tool":"Outil")],["corrH",EN?"H offset":"Corr. H"],["corrD",EN?"D offset":"Corr. D"],["op",lb("op",EN?"Operation":"Opération")],["type",lb("type","Type")],["diameter",lb("diameter","Ø")],["ra",lb("ra","R / °")],["insert",lb("insert",EN?"Insert ref.":"Réf. plaquette")],["ls",lb("ls","LS")],["oal",lb("oal","LT")],["z",lb("z","Z")],["holder",lb("holder",EN?"Holder":"Porte-outil")],["code",lb("code",EN?"Tool code":"Code outil")],["time",lb("time",EN?"Time":"Temps")],["life",lb("life",EN?"Tool life":"Vie outil")],...EX.map(e=>[xKey(e.id),e.label])].filter(([k])=>k.startsWith("x_")||showK(k,CFG));if(tools.some(x=>clean(x.ph)))ALL.push(["ph",EN?"Phase start":"Début de phase"]);
  const HR=++r;rows.push({r:HR,ht:15,cells:ALL.map(([k,h],i)=>C(i,h,"h"))});
  const ml=v=>String(v??"").replace(/\r/g,"").replace(/\n+$/,"").trim();
  tools.forEach(tl=>rows.push({r:++r,ht:Math.max(15,...ALL.map(([k])=>String(tl[k]??"").replace(/\n+$/,"").split("\n").length*12+4)),cells:ALL.map(([k],i)=>C(i,k==="t"?(normT(tl.t)||clean(tl.t)):k==="corrH"||k==="corrD"?corrV(tl[k]):k==="type"||k==="code"?ml(tl[k]).toUpperCase():ml(tl[k])))}));
  return{S,rows,merges:[],HR,last:r,W:ALL.map(([k])=>k==="type"||k==="holder"?28:12),L:XL_L,images:[],page:null,freeze:HR}}
// the pictures of a sheet: the header cut from the PDF (with the logo and drawing as the layout says) and the index triangle
const XLIMG_CACHE=new Map();
async function xlImages(art,md){const out={};
  const key=[LANG,logo?(logo.data||"").length:0,JSON.stringify(cfgXlOf(art).opt),JSON.stringify(cfgXlOf(art).hidden),md.cut.x1.toFixed(1)].join("|");
  if(XLIMG_CACHE.has(key))out.head=XLIMG_CACHE.get(key);
  else{try{const d=xlData(art);d.stamp={done:1};const pdf=await pdfOpen({data:new Uint8Array(makePDF(d).output("arraybuffer"))});const pg=await pdf.getPage(1);
      const PX=8,vp=pg.getViewport({scale:PX*25.4/72}),cv=document.createElement("canvas");cv.width=Math.ceil((md.cut.x1-md.cut.x0)*PX);cv.height=Math.ceil((md.cut.y1-md.cut.y0)*PX);
      const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.translate(-md.cut.x0*PX,-md.cut.y0*PX);await pg.render({canvasContext:g,viewport:vp}).promise;
      out.head=await new Promise(res=>cv.toBlob(b=>b.arrayBuffer().then(x=>res({bytes:new Uint8Array(x),url:cv.toDataURL("image/png")})),"image/png"));XLIMG_CACHE.set(key,out.head)}catch(e){console.error(e)}}
  return out}
const XL_L=Array.from({length:80},(_,i)=>i<26?String.fromCharCode(65+i):String.fromCharCode(64+Math.floor(i/26))+String.fromCharCode(65+i%26));
function bookXLSX(list,active){
  const Cf=XLSX.CFB,cfb=Cf.read(tplBytes("4_Tool_Sheet_Template.xlsx"),{type:"array"});
  const ent=n=>Cf.find(cfb,n)||Cf.find(cfb,"/"+n);
  const get=n=>new TextDecoder().decode(ent(n).content);
  const putB=(n,b)=>{const e=ent(n);if(e){e.content=b;e.size=b.length}else Cf.utils.cfb_add(cfb,"/"+n,b)};
  const put=(n,x)=>putB(n,new TextEncoder().encode(x));
  const X=v=>String(v??"").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  let st=get("xl/styles.xml");
  const add=(tag,item)=>{const re=new RegExp(`<${tag} count="(\\d+)">([\\s\\S]*?)</${tag}>`),mm=st.match(re),n=+mm[1];st=st.replace(mm[0],`<${tag} count="${n+1}">${mm[2]}${item}</${tag}>`);return n};
  const fontX=f=>`${f.b?"<b/>":""}<sz val="${f.sz}"/><color rgb="FF${f.c}"/>`;
  const side=(k,v)=>v?`<${k} style="${v[0]}"><color rgb="FF${v[1]}"/></${k}>`:`<${k}/>`;
  const names=[];const nameOf=n=>{let b=String(n).replace(/[\[\]:*?\/\\]/g," ").trim().slice(0,31)||"Sheet",x=b,k=2;while(names.includes(x.toLowerCase())){x=b.slice(0,28)+" "+k++}names.push(x.toLowerCase());return x};
  const fontCache=new Map(),fontId=f=>{const k=JSON.stringify(f);if(!fontCache.has(k))fontCache.set(k,add("fonts",`<font>${fontX(f)}<name val="${X(f.n)}"/><family val="2"/></font>`));return fontCache.get(k)};
  let media=0,drawings=0;const ctypes=[];
  const out=list.map((it,si)=>{const md=it.md,{S}=md,L=md.L||XL_L,XF={};
    Object.entries(S).forEach(([k,s])=>{const fo=fontId(s.f);
      const fi=s.fill?add("fills",`<fill><patternFill patternType="solid"><fgColor rgb="FF${s.fill}"/><bgColor indexed="64"/></patternFill></fill>`):0;
      const b=s.bd||{},bo=add("borders",`<border>${side("left",b.l)}${side("right",b.r)}${side("top",b.t)}${side("bottom",b.b)}<diagonal/></border>`);
      XF[k]=add("cellXfs",`<xf numFmtId="49" fontId="${fo}" fillId="${fi}" borderId="${bo}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1" applyNumberFormat="1"><alignment horizontal="${s.h||"left"}" vertical="${s.v||"center"}"${s.wrap?' wrapText="1"':""}${s.ind?` indent="${s.ind}"`:""}${s.rot?` textRotation="${s.rot}"`:""}/></xf>`)});
    const cellX=(r,c)=>{const ref=L[c.c]+r;
      if(c.runs)return `<c r="${ref}" s="${XF[c.s]}" t="inlineStr"><is>${c.runs.map(([t0,f])=>`<r><rPr>${f.b?"<b/>":""}<sz val="${f.sz}"/><color rgb="FF${f.c}"/><rFont val="${X(f.n)}"/></rPr><t xml:space="preserve">${X(t0)}</t></r>`).join("")}</is></c>`;
      return c.v===""||c.v==null?`<c r="${ref}" s="${XF[c.s]}"/>`:`<c r="${ref}" s="${XF[c.s]}" t="inlineStr"><is><t xml:space="preserve">${X(c.v)}</t></is></c>`};
    const data=md.rows.map(({r,ht,cells})=>`<row r="${r}" ht="${ht}" customHeight="1">${cells.slice().sort((a,b)=>a.c-b.c).map(c=>cellX(r,c)).join("")}</row>`).join("");
    const LL=L[md.W.length-1],pg=md.page,FR=md.freeze||md.HR;
    // pictures
    let drawRel="";const rels=[];
    const imgs=(md.images||[]).filter(im=>it.imgs&&it.imgs[im.key]&&it.imgs[im.key].bytes);
    if(imgs.length){const dn=++drawings,dr=[];let anchors="";
      imgs.forEach((im,ii)=>{const mi=++media;putB(`xl/media/image${mi}.png`,it.imgs[im.key].bytes);dr.push(`<Relationship Id="rId${ii+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${mi}.png"/>`);
        const E=v=>Math.round(v*36000);
        anchors+=`<xdr:oneCellAnchor><xdr:from><xdr:col>${im.col}</xdr:col><xdr:colOff>${E(im.offX)}</xdr:colOff><xdr:row>${im.row}</xdr:row><xdr:rowOff>${E(im.offY)}</xdr:rowOff></xdr:from><xdr:ext cx="${E(im.wmm)}" cy="${E(im.hmm)}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${ii+2}" name="${im.key}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId${ii+1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${E(im.wmm)}" cy="${E(im.hmm)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData fLocksWithSheet="0"/></xdr:oneCellAnchor>`});
      put(`xl/drawings/drawing${dn}.xml`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${anchors}</xdr:wsDr>`);
      put(`xl/drawings/_rels/drawing${dn}.xml.rels`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${dr.join("")}</Relationships>`);
      rels.push(`<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${dn}.xml"/>`);
      ctypes.push(`<Override PartName="/xl/drawings/drawing${dn}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`);drawRel='<drawing r:id="rId1"/>'}
    const x=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`+
      `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${LL}${md.last}"/>`+
      `<sheetViews><sheetView showGridLines="0"${md.images&&md.images.length?' showRowColHeaders="0"':""}${si===active?' tabSelected="1"':""} zoomScale="100" workbookViewId="0">${FR?`<pane ySplit="${FR}" topLeftCell="A${FR+1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${FR+1}" sqref="A${FR+1}"/>`:""}</sheetView></sheetViews>`+
      `<sheetFormatPr defaultRowHeight="15"/><cols>${md.W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols>`+
      `<sheetData>${data}</sheetData>`+(md.merges.length?`<mergeCells count="${md.merges.length}">${md.merges.map(([r0,c0,r1,c1])=>`<mergeCell ref="${L[c0]}${r0}:${L[c1]}${r1}"/>`).join("")}</mergeCells>`:"")+
      `<pageMargins left="${pg?pg.l:0.35}" right="${pg?pg.r:0.35}" top="${pg?pg.t:0.5}" bottom="${pg?pg.b:0.5}" header="${pg?pg.h:0.2}" footer="${pg?pg.f:0.2}"/>`+
      `<pageSetup paperSize="9" orientation="${md.land?"landscape":"portrait"}" fitToWidth="1" fitToHeight="0"/>`+(pg&&pg.foot?`<headerFooter><oddFooter>${X(pg.foot)}</oddFooter></headerFooter>`:"")+drawRel+`</worksheet>`;
    return{name:nameOf(it.name),xml:x,LL,last:md.last,HR:md.HR,hidden:!!it.hidden,rels}});
  put("xl/styles.xml",st);
  try{const now=new Date().toISOString().replace(/\.\d+Z$/,"Z"),title=list[0]&&list[0].title||list[0]&&list[0].name||"";
    put("docProps/core.xml",`<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(title)}</dc:title><dc:creator>BrocheStuff</dc:creator><cp:lastModifiedBy>${X(typeof USER!=="undefined"&&USER||"BrocheStuff")}</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`)}catch(e){}
  out.forEach((o,i)=>{put(`xl/worksheets/sheet${i+1}.xml`,o.xml);if(o.rels.length)put(`xl/worksheets/_rels/sheet${i+1}.xml.rels`,`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${o.rels.join("")}</Relationships>`)});
  if(out.length<2){try{Cf.utils.cfb_del(cfb,"/xl/worksheets/sheet2.xml")}catch(e){}}
  const q=n=>"'"+n.replace(/'/g,"''")+"'";
  let wb=get("xl/workbook.xml");
  wb=wb.replace(/<sheets>[\s\S]*?<\/sheets>/,`<sheets>${out.map((o,i)=>`<sheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" name="${X(o.name)}" sheetId="${i+1}" state="${o.hidden?"hidden":"visible"}" r:id="rId${i+1}"/>`).join("")}</sheets>`);
  wb=wb.replace(/<definedNames>[\s\S]*?<\/definedNames>/,`<definedNames>${out.map((o,i)=>o.hidden?"":`<definedName name="_xlnm.Print_Titles" localSheetId="${i}">${X(q(o.name))}!$${o.HR}:$${o.HR}</definedName><definedName name="_xlnm.Print_Area" localSheetId="${i}">${X(q(o.name))}!$A$1:$${o.LL}$${o.last}</definedName>`).join("")}</definedNames>`);
  wb=wb.replace(/activeTab="\d+"/,`activeTab="${active||0}"`);put("xl/workbook.xml",wb);
  const n=out.length;
  put("xl/_rels/workbook.xml.rels",`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${out.map((o,i)=>`<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/xl/worksheets/sheet${i+1}.xml" Id="rId${i+1}"/>`).join("")}<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml" Id="rId${n+1}"/><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml" Id="rId${n+2}"/></Relationships>`);
  let ct=get("[Content_Types].xml").replace(/<Override PartName="\/xl\/worksheets\/sheet\d+\.xml"[^>]*\/>/g,"");
  if(media&&!/Extension="png"/.test(ct))ct=ct.replace("<Default ",'<Default Extension="png" ContentType="image/png"/><Default ');
  ct=ct.replace("</Types>",out.map((o,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")+ctypes.join("")+"</Types>");put("[Content_Types].xml",ct);
  return new Blob([Cf.write(cfb,{fileType:"zip",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
// what happened to an article, in plain words (shared by the history card and the Excel file)
const histLab=h=>h.act==="create"?t("hCreate"):h.act==="validate"?t("hValidate")+(h.ix?" · "+t("index")+" "+h.ix:""):h.act==="newindex"?t("hNewIndex",h.ix):h.act==="reopen"?t("hReopen"):h.act==="import"?t("hToolImp"):h.act==="archive"?t("index")+" "+h.ix:h.act==="revert"?t("hRevert",h.from,h.ix):h.act==="move"?t("hMove",h.from,h.to):h.act==="phase"?(h.text||t("hPhase",h.ph)):h.act==="merge"?h.text:h.act==="merged"?(LANG==="fr"?"Fiche fusionnée : ":"Merged sheet: ")+(h.ix||""):t("hEdit");
const histDet=h=>h.act==="edit"?[(h.f||[]).map(k=>k==="number"?t("articleNumber"):t(k)||k).join(", "),(h.t||[]).length?`${t("hTools")} ${(h.t||[]).slice(0,12).join(" ")}${h.t.length>12?"…":""}`:""].filter(Boolean).join(" · "):h.act==="newindex"&&h.from?`${h.from} → ${h.ix}${h.why?" · "+h.why:""}`:h.act==="newindex"&&h.why?h.why:(h.act==="revert"||h.act==="reopen")&&h.why?h.why:h.src||"";
// the article as it was at one index (the current one is the article itself)
const verArt=(art,V)=>{if(V.cur)return art;const s=V.snap;return{...art,article:s.article,tools:s.tools,machineId:s.machineId||art.machineId,design:s.design||"original",fz:s.fz,...(s.fz?{layoutData:undefined}:{}),status:V.act==="validate"?"done":"progress",validated:V.act==="validate"?{ts:V.ts,who:V.who}:null}};
// the change list: every entry of the history, then what changed from one index to the next
function changeRows(art){const L=ixVersions(art),H=[...(art.history||[])].reverse();
  const log=H.map(h=>({ts:h.ts,ix:h.ix||"",who:h.who||"",what:histLab(h),det:histDet(h)}));
  const diffs=[];for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i],d=ixDiff(A.snap,B.snap),tag=`${A.ix||"—"} → ${B.ix||"—"}`,by=B.who||"";
    d.art.forEach(([k,a,b])=>diffs.push({tag,tool:"",f:t(k),a,b,by}));
    d.add.forEach(x=>diffs.push({tag,tool:normT(x.t),f:t("ixAddS"),a:"",b:toolLine(x).replace(/^\S+\s+/,""),by}));
    d.del.forEach(x=>diffs.push({tag,tool:normT(x.t),f:t("ixDelS"),a:toolLine(x).replace(/^\S+\s+/,""),b:"",by}));
    d.chg.forEach(([T,ch])=>ch.forEach(([k,a,b])=>diffs.push({tag,tool:T,f:fLab(k),a,b,by})));
    if(!d.art.length&&!d.add.length&&!d.del.length&&!d.chg.length)diffs.push({tag,tool:"",f:t("ixSame"),a:"",b:"",by})}
  return{log,diffs}}
function changesModel(art){const EN=LANG==="en",INK="14181C",MID="6B737B",RED="B42318",GREEN="1F7A49",HAIR="D5D9DD",CARD="F1F1EF",W="FFFFFF",hair=["thin",HAIR],black=["medium",INK];
  const f=(o={})=>({b:!!o.b,sz:o.sz||10,c:o.c||INK,n:o.n||"Arial"});
  const S={title:{f:f({b:1,sz:18,n:"Arial Narrow"}),h:"left",v:"bottom"},sub:{f:f({sz:9,c:MID}),h:"left",v:"top"},sec:{f:f({b:1,sz:12}),h:"left",v:"bottom",bd:{b:black}},
    head:{f:f({sz:9.5,c:MID}),fill:CARD,bd:{b:hair},h:"left",v:"center",ind:1},c:{f:f(),bd:{b:hair},h:"left",v:"top",wrap:1,ind:1},m:{f:f({b:1,n:"Consolas"}),bd:{b:hair},h:"left",v:"top",ind:1},
    o:{f:f({c:RED}),bd:{b:hair},h:"left",v:"top",wrap:1,ind:1},n:{f:f({c:GREEN,b:1}),bd:{b:hair},h:"left",v:"top",wrap:1,ind:1},d:{f:f({c:MID}),bd:{b:hair},h:"left",v:"top",ind:1}};
  const {log,diffs}=changeRows(art),a=art.article||{},rows=[],merges=[];let r=1;
  const row=(ht,cells)=>{rows.push({r,ht,cells});r++};const C=(c,s,v)=>({c,s,v:v??""});
  row(30,[C(0,"title",`${t("chgTitle")} · ${clean(a.number)||"—"}`)]);merges.push([1,0,1,5]);
  row(16,[C(0,"sub",[clean(a.designation),t("chgSub",when(Date.now()))].filter(Boolean).join(" · "))]);merges.push([2,0,2,5]);
  row(10,[]);
  row(24,[C(0,"sec",t("chgDiffT"))]);merges.push([r-1,0,r-1,5]);
  const HR=r;row(22,[C(0,"head",t("chgIx")),C(1,"head",t("colTool")),C(2,"head",t("chgField")),C(3,"head",t("chgBefore")),C(4,"head",t("chgAfter")),C(5,"head",t("chgBy"))]);
  diffs.forEach(x=>row(20,[C(0,"m",x.tag),C(1,"m",x.tool),C(2,"c",x.f),C(3,"o",x.a),C(4,"n",x.b),C(5,"d",x.by)]));
  if(!diffs.length)row(20,[C(0,"d",t("ixNone"))]);
  row(14,[]);
  row(24,[C(0,"sec",t("chgLogT"))]);merges.push([r-1,0,r-1,5]);
  row(22,[C(0,"head","Date"),C(1,"head",t("index")),C(2,"head",t("chgWho")),C(3,"head",t("chgWhat")),C(4,"head",t("chgDet"))]);merges.push([r-1,4,r-1,5]);
  log.forEach(x=>{row(20,[C(0,"d",x.ts?when(x.ts)+" "+hhmm(x.ts):""),C(1,"m",x.ix),C(2,"c",x.who),C(3,"c",x.what),C(4,"c",x.det),C(5,"c","")]);merges.push([r-1,4,r-1,5])});
  return{S,rows,merges,HR,last:r-1,W:[16,9,20,26,34,22],L:XL_L,land:true}}
function indexBookParts(art){const L=ixVersions(art);
  return{L,parts:[...L.map(V=>({name:`${t("index")} ${V.ix||"—"}${V.cur&&V.act!=="validate"?" ("+t("ixDraftS")+")":""}`,md:modelOf(verArt(art,V)),va:verArt(art,V)})),{name:t("chgSheet"),md:changesModel(art)}]}}
// live Excel preview: the same model as HTML, with Excel's column letters and row numbers around it
async function xlFillImgs(root,art){const els=root.querySelectorAll("[data-xlimg]");if(!els.length)return;try{const md=modelOf(art),I=await imagesOf(art,md);els.forEach(e=>{const x=I[e.dataset.xlimg];if(x&&x.url)e.src=x.url;else e.remove()})}catch(e){}}
function xlPreviewHTML(art){return inLang(cfgXlOf(art).opt.lang,()=>xlPreviewHTML_(art))}
function xlPreviewHTML_(art){
  const md=modelOf(art),{S,L}=md,px=w=>Math.round(w*7),pt=h=>Math.round(h*4/3);
  const fam=n=>n===XL_MONO||n==="Consolas"?"'IBM Plex Mono',Consolas,monospace":n===XL_COND||n==="Arial Narrow"?"Bahnschrift,'Arial Narrow',sans-serif":/^Segoe/.test(n)?"'Inter UI','Segoe UI',sans-serif":"'IBM Plex Sans','Segoe UI',Arial,sans-serif";
  const css=s=>{const f=s.f,b=s.bd||{},bd=(k,v)=>v?`border-${k}:${v[0]==="medium"?2:1}px solid #${v[1]};`:"";
    return `font:${f.b?"700 ":""}${f.sz}pt ${fam(f.n)};color:#${f.c};${s.fill?`background:#${s.fill};`:""}${bd("left",b.l)}${bd("right",b.r)}${bd("top",b.t)}${bd("bottom",b.b)}text-align:${s.h||"left"};vertical-align:${s.v==="center"?"middle":s.v||"middle"};${s.wrap?"white-space:pre-wrap;":"white-space:pre;"}${s.ind?`padding-left:${s.ind*7+2}px;`:""}${s.rot?"writing-mode:vertical-rl;transform:rotate(180deg);":""}`};
  const cover=new Map(),start=new Map();md.merges.forEach(([r0,c0,r1,c1])=>{start.set(r0+":"+c0,[r1-r0+1,c1-c0+1]);for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(r!==r0||c!==c0)cover.set(r+":"+c,1)});
  const byRow=new Map(md.rows.map(x=>[x.r,x]));
  let h=`<div class="xlwrap"><table class="xlpv"><colgroup><col style="width:30px">${md.W.map(w=>`<col style="width:${px(w)}px">`).join("")}</colgroup>
    <thead><tr><th class="xlc"></th>${md.W.map((w,i)=>`<th class="xlc">${L[i]}</th>`).join("")}</tr></thead><tbody>`;
  for(let r=1;r<=md.last;r++){const rw=byRow.get(r)||{ht:15,cells:[]},cm=new Map(rw.cells.map(c=>[c.c,c]));
    h+=`<tr style="height:${pt(rw.ht)}px"><th class="xlr${r===md.HR?" hr":""}">${r}</th>`;
    for(let c=0;c<md.W.length;c++){if(cover.has(r+":"+c))continue;const cell=cm.get(c),sp=start.get(r+":"+c);
      const attrs=sp?`${sp[0]>1?` rowspan="${sp[0]}"`:""}${sp[1]>1?` colspan="${sp[1]}"`:""}`:"";
      if(!cell){h+=`<td${attrs}></td>`;continue}
      const inner=cell.runs?cell.runs.map(([t0,f])=>`<span style="font:${f.b?"700 ":""}${f.sz}pt ${fam(f.n)};color:#${f.c}">${esc(t0)}</span>`).join(""):esc(cell.v);
      h+=`<td${attrs} style="${css(S[cell.s])}">${inner}</td>`}
    h+="</tr>"}
  // the pictures sit over the cells, where Excel puts them
  const rowTop=r=>{let y=0;for(let q=1;q<=r;q++){const rw=byRow.get(q);y+=pt(rw?rw.ht:15)}return y},colLeft=c=>md.W.slice(0,c).reduce((a,w)=>a+px(w),30);
  const imgs=(md.images||[]).map(im=>`<img class="xlimg" data-xlimg="${im.key}" alt="" style="left:${colLeft(im.col)+Math.round(im.offX*3.78)}px;top:calc(var(--xlth,21px) + ${rowTop(im.row)+Math.round(im.offY*3.78)}px);width:${Math.round(im.wmm*3.78)}px;height:${Math.round(im.hmm*3.78)}px">`).join("");
  return h+"</tbody></table>"+imgs+"</div>";
}
const PDFTAG="BSDATA1:";
const b64u=s=>{const b=new TextEncoder().encode(s);let o="";for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)};
const u64b=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
function sheetPDF(art){return inLang(cfgOf(art).opt.lang,()=>sheetPDF_(art))}
function sheetPDF_(art){
  const doc=makeSheetPDF(sheetData(art),designOf(art)),a=art.article||{};
  const keep=["number","index","designation","reference","program","material","preparedBy","approvedBy","date","notes","phase","ptime"];
  const pack={v:1,article:Object.fromEntries(keep.filter(k=>clean(a[k])).map(k=>[k,a[k]])),machine:clean(sheetData(art).article.machine),
    tools:realTools(art.tools).map(x=>Object.fromEntries([...BASEK,"ph","prog","seq",...cfgScr(art).extra.map(e=>xKey(e.id))].filter(k=>clean(x[k])).map(k=>[k,x[k]]))),
    layout:(()=>{const TP=tplOf(art,"pdf");if(TP)return{id:TP.id,name:TP.name,...cfgScr(art),hidden:TP.hidden,joinTo:TP.joinTo||{},noprint:["asm"]};const id=layoutIdOf(art),c=sheetCfg(art);return id==="std"&&!art.layoutData?null:{id,name:layoutName(id),...c}})(),status:art.status==="done"?"done":"progress",validated:art.validated||null};
  try{(doc.setDocumentProperties||doc.setProperties).call(doc,{title:(LANG==="en"?"Tool list ":"Fiche outils ")+clean(a.number),subject:"BrocheStuff",creator:"BrocheStuff",keywords:PDFTAG+b64u(JSON.stringify(pack))})}catch(e){console.warn(e)}
  return doc;
}
async function readSheetPDF(bytes){
  const pdf=await pdfOpen({data:bytes,isEvalSupported:false});
  try{const md=await pdf.getMetadata(),k=String(md?.info?.Keywords||"");
    if(!k.startsWith(PDFTAG))return null;const p=JSON.parse(u64b(k.slice(PDFTAG.length)));
    return {article:{...(p.article||{}),machine:p.machine||""},tools:(p.tools||[]).map(x=>({...x})),status:p.status,validated:p.validated,layout:p.layout||null}}
  finally{pdf.destroy()}
}
const BLOCKF={number:["article","n article","numero article","article n","part number","n piece","piece"],index:["indice","index","ind"],designation:["designation"],reference:["reference","ref"],
  program:["programme","program","prog","programmes"],machine:["machine"],material:["matiere","material"],preparedBy:["etabli par","prepared by","etabli"],approvedBy:["approuve par","approved by","approuve"],date:["date"],phase:["phase","phases"],notes:["remarques","remarque","notes","note"]};
function readBlock(rows,hdr){
  const out={},key=l=>{const n=normH(l);return Object.keys(BLOCKF).find(k=>BLOCKF[k].includes(n))};
  const grid=rows.slice(0,Math.max(0,hdr));
  grid.forEach((r,ri)=>r.forEach((cell,ci)=>{const s=String(cell||"").trim();if(!s)return;
    let m=s.match(/^([^:\n]{2,24}?)\s*:\s*([\s\S]*)$/)||s.match(/^([^\n]{2,24})\n([\s\S]*)$/);
    if(m){const k=key(m[1]);let v=m[2].replace(/\s*\n\s*/g," ").trim();if(!k||!v||v==="—")return;
      if(k==="number"){const ix=v.match(/\s*[·,-]\s*(?:indice|index)\s*([A-Z0-9]{1,3})\s*$/i);if(ix){v=v.slice(0,ix.index).trim();if(!out.index)out.index=ix[1]}}
      if(!out[k])out[k]=v;return}
    // the article card: "Article" alone, the number below, then the designation
    if(key(s)==="number"&&!out.number){const below=(rr)=>String((rows[rr]||[])[ci]||"").trim();const n=below(ri+1);if(n&&n!=="—"){out.number=n;const d=below(ri+2);if(d&&!key(d.split(/[:\n]/)[0])&&!out.designation)out.designation=d}}}));
  return out;
}
async function readSheetFile(file){
  const ext=(file.name.split(".").pop()||"").toLowerCase();
  if(ext==="pdf"){const r=await readSheetPDF(new Uint8Array(await file.arrayBuffer()));if(!r)throw new Error("nodata");return r}
  const sheets=await readTable(file);let best=null;
  sheets.forEach(s=>{const h=findHeader(s.rows,TOOLF);if(h.row>=0&&(!best||h.n>best.h.n))best={s,h}});
  if(!best||best.h.n<2)throw new Error("notools");
  const map=autoMap(best.s.rows[best.h.row],TOOLF),val=(r,f)=>map[f]!=null?String(r[map[f]]??"").trim():"",pc=best.s.rows[best.h.row].findIndex(h=>/^(début de phase|phase start)$/i.test(String(h).trim()));
  const tools=best.s.rows.slice(best.h.row+1).map(r=>{const x={};TOOLF.forEach(([f])=>{const v=val(r,f);if(v)x[f]=v});if(pc>=0&&clean(r[pc]))x.ph=clean(r[pc]);return x}).filter(x=>COLS.some(k=>k!=="t"&&clean(x[k])));
  return {article:readBlock(best.s.rows,best.h.row),tools,status:"progress"};
}
function coneClash(v){const mc=normCone(M(cur?.machineId)?.cone);if(!mc)return "";for(const k of splitHolders(v)){const c=refCone(k);if(c&&c!==mc)return c}return ""}
const phOf=a=>clean(a.article.phase);
const numKey=a=>clean(a&&a.article&&a.article.number).toLowerCase();
const phasesOf=a=>{const k=numKey(a);if(!k)return[a];const nat=(p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true});
  return db.articles.filter(x=>numKey(x)===k).sort((p,q)=>nat(phOf(p)||"0",phOf(q)||"0"))};
const nextIndex=ix=>{ix=clean(ix);if(/^[A-Y]$/i.test(ix))return String.fromCharCode(ix.charCodeAt(0)+1);if(/^\d+$/.test(ix))return String(+ix+1).padStart(ix.length,"0");return ix};
const BASEK=["t","asm","corrH","corrD","op","type","diameter","ra","insert","ls","oal","z","holder","code","time","life"];
const LABK=["t","asm","corr","op","type","diameter","ra","insert","ls","oal","z","holder","code","loc","time","life"];
const xKey=id=>"x_"+id;
const DEFJOIN=["diameter","ra","insert"];
// the Standard layout: no LT and no Z; Ø and R have their own columns, the insert goes under the type
const STDHIDE=["oal","z","op","time","life"],STDJOIN=["insert"];
// a column's own text style: k = size (×), b = bold (true / false / auto), c = colour, u = capitals
const STYC=["red","blue","grey","green"],STYSZ=[0.8,0.9,1,1.15,1.3,1.5];
const normStyle=o=>{const out={};Object.entries(o||{}).forEach(([k,v])=>{if(!v||typeof v!=="object")return;const x={};
  if(+v.k&&+v.k!==1)x.k=Math.max(0.7,Math.min(1.6,+v.k));if(v.b===true||v.b===false)x.b=v.b;if(STYC.includes(v.c))x.c=v.c;if(v.u)x.u=true;if(Object.keys(x).length)out[k]=x});return out};
// what a layout prints above and below the tool table (the phase is there only when a layout asks for it)
const INFOK=["reference","program","machine","material","phase","ptime","ttime"],DEFINFO=["reference","program","machine","material","phase"];
// bottom boxes, every-page lines, header and rows; layouts from before 2.12 had one box for the three signatures and one for page number + date
const BLANKN=[0,2,4,6,8];
const normOpt=o=>{o=o||{};const sg=o.sign!==false,b=(k,d)=>o[k]===undefined?d:!!o[k];
  return{info:Array.isArray(o.info)?INFOK.filter(k=>o.info.includes(k)):[...DEFINFO],notes:o.notes!==false,prep:b("prep",sg),appr:b("appr",sg),date:b("date",sg),
    pageNo:!!o.pageNo,printed:b("printed",!!o.pageNo),revs:!!o.revs,logo:b("logo",true),draw:b("draw",true),pic:b("pic",true),ph:b("ph",true),phm:b("phm",true),txt:o.txt==="s"||o.txt==="l"?o.txt:"n",lang:o.lang==="fr"||o.lang==="en"?o.lang:"",unit:o.unit==="mm"||o.unit==="b"?o.unit:"w",tnotes:b("tnotes",true),zebra:!!o.zebra,locH:!!o.locH,chk:[1,2].includes(+o.chk)?+o.chk:0,dens:o.dens==="c"||o.dens==="a"?o.dens:"n",blank:BLANKN.includes(+o.blank)?+o.blank:0,
    sign:b("prep",sg)||b("appr",sg)||b("date",sg)}};
// joined columns (PDF): {column: the column it is drawn inside}. Before 2.12 a list: Ø, R and the insert went inside Type, others with the column before
const JOINORD=["t","asm","corr","op","type","diameter","ra","insert","ls","oal","z","holder","code","loc","time","life"];
function normJoin(c,hidden,extra){const keys=[...JOINORD,...extra.map(x=>xKey(x.id))],shown=k=>k==="t"||!hidden.includes(k)&&keys.includes(k);let J={};
  if(c&&c.joinTo&&typeof c.joinTo==="object")J={...c.joinTo};
  else{const L=Array.isArray(c&&c.join)?c.join:c?DEFJOIN:STDJOIN;L.forEach(k=>{if(k==="t"||!keys.includes(k))return;if(DEFJOIN.includes(k)){J[k]="type";return}const i=keys.indexOf(k);for(let j=i-1;j>=0;j--)if(shown(keys[j])&&!L.includes(keys[j])){J[k]=keys[j];break}})}
  const out={};Object.entries(J).forEach(([k,to])=>{if(k!=="t"&&k!==to&&keys.includes(k)&&keys.includes(to))out[k]=to});
  Object.keys(out).forEach(k=>{if(out[out[k]])delete out[k]});
  if(!(c&&c.asmOwn)&&!out.asm&&!(hidden||[]).includes("asm")&&!Object.values(out).includes("asm"))out.asm="t";
  if(!(c&&c.locOwn)&&!out.loc&&!out.code&&!(hidden||[]).includes("loc")&&!(hidden||[]).includes("code")&&!Object.values(out).includes("loc"))out.loc="code";
  return out}
const normOrder=(o,extra)=>{const keys=[...LABK.filter(k=>k!=="t"),...extra.map(x=>xKey(x.id))],out=[];(Array.isArray(o)?o:[]).forEach(k=>{if(keys.includes(k)&&!out.includes(k))out.push(k)});keys.forEach(k=>{if(!out.includes(k)){if(k==="asm")out.unshift(k);else if(k==="loc"&&out.includes("code"))out.splice(out.indexOf("code")+1,0,k);else if(k==="op"&&out.includes("corr"))out.splice(out.indexOf("corr")+1,0,k);else out.push(k)}});return out};
// the columns a layout shows, in its order
// the columns of the sheet table: the assembly code joined under the tool number sits in its cell
const asmUnderT=cfg=>!!(cfg&&cfg.joinTo&&cfg.joinTo.asm==="t");
const edCols=cfg=>visCols(cfg).filter(k=>!(k==="asm"&&asmUnderT(cfg||LAYCFG))&&!(k==="loc"&&locUnderC(cfg||LAYCFG)));
const visCols=cfg=>{const c=cfg||LAYCFG;return["t",...(c.order||normOrder(null,c.extra)).filter(k=>k.startsWith("x_")?c.extra.some(x=>xKey(x.id)===k):showK(k,c))]};
const normCfg=c=>{const n=normCfg0(c);n.asmOwn=!!(c&&c.asmOwn);n.locOwn=!!(c&&c.locOwn);n.joinTo=normJoin(c,n.hidden,n.extra);n.join=Object.keys(n.joinTo);n.order=normOrder(c&&c.order,n.extra);return n};
const normCfg0=c=>({labels:(c&&c.labels)||{},extra:((c&&c.extra)||[]).filter(x=>x&&x.id&&clean(x.label)),hidden:c?[...new Set([...((c.hidden)||[]).filter(k=>k!=="t"&&LABK.includes(k)),...(c.opsV?[]:["op","time","life"])])]:[...STDHIDE],opsV:1,join:Array.isArray(c&&c.join)?c.join.filter(k=>k!=="t"):c?[...DEFJOIN]:[...STDJOIN],opt:normOpt(c&&c.opt),style:normStyle(c&&c.style),noprint:c&&Array.isArray(c.noprint)?c.noprint.filter(k=>k&&k!=="t"):["asm"]});
// is a column shown in this layout (H and D go together under "corr")
const showK=(k,cfg)=>!(cfg||LAYCFG).hidden.includes(k==="corrH"||k==="corrD"?"corr":k);
const layoutsAll=()=>(typeof db!=="undefined"&&db&&db.layouts)||[];
const layoutById=id=>id&&id!=="std"?layoutsAll().find(l=>l.id===id)||null:null;
const defaultLayoutId=()=>{const d=typeof db!=="undefined"&&db&&db.layoutDefault;return d&&layoutById(d)?d:"std"};
const layoutIdOf=art=>{const id=art&&art.layout;return id&&(id==="std"||layoutById(id))?id:defaultLayoutId()};
const layoutName=id=>id==="std"?t("layStd"):(layoutById(id)?.name||t("layStd"));
let LAYCFG=normCfg(null);
// the layout in use on the page being shown (an open sheet, or the default elsewhere)
function sheetCfg(art){return art?cfgOf(art):LAYCFG}
let VCOLS=[];
const defLabel=k=>({asm:t("colAsm"),t:t("colTool"),corr:t("colCorr"),type:t("colType"),diameter:"Ø",ra:"R / ∠",insert:t("colIns"),ls:"LS",oal:"LT",z:"Z",holder:t("colHolder"),code:t("colCode"),loc:t("colLoc"),op:t("colOp"),time:t("colTime"),life:t("colLife")})[k]||k;
function colLabel(k,cfg){const c=cfg||LAYCFG;if(k.startsWith("x_")){const e=c.extra.find(x=>xKey(x.id)===k);return e?e.label:k}if(k==="corrH"||k==="corrD")k="corr";return clean(c.labels[k])||defLabel(k)}
const isRenamed=(k,cfg)=>!!clean((cfg||LAYCFG).labels[k]);
// import: a renamed or added column is found by its own title too
function synFor(f){const base=SYN[f]||(f.startsWith("x_")?[]:[f]);const extra=[];
  if(f.startsWith("x_"))extra.push(normH(colLabel(f)));else{const lk=(f==="corrH"||f==="corrD")?null:f;if(lk&&isRenamed(lk))extra.push(normH(colLabel(lk)))}
  return [...base,...extra.filter(Boolean)]}
const normCode=c=>String(c||"").trim().toUpperCase().replace(/\s+/g,"");
const CIDX={arr:null,len:-1,map:new Map()};
function C_(code){const k=normCode(code),cat=db.catalog||[];
  const build=()=>{CIDX.arr=cat;CIDX.len=cat.length;CIDX.map=new Map();for(const c of cat)if(!CIDX.map.has(c.code))CIDX.map.set(c.code,c)};
  if(CIDX.arr!==cat||CIDX.len!==cat.length)build();
  const c=CIDX.map.get(k);if(c&&c.code===k)return c;
  build();return CIDX.map.get(k)}
const num=v=>{const n=parseFloat(String(v??"").replace(",",".").replace(/[^\d.\-]/g,""));return isNaN(n)?"":n};
const raLabel=v=>{const r=normRA(v);return r.kind==="R"?"R"+r.val:r.kind==="A"?r.val+"°":""};
const normH_=r=>String(r||"").toUpperCase().replace(/\s+/g," ").trim();
const H_=ref=>(db.holders||[]).find(h=>h.ref===normH_(ref));
// careful reading of shop references: type from the prefix, cone from the 2nd part, length = last number
const normCone=v=>{let c=String(v||"").toUpperCase().replace(/[\s\-_.]+/g,"").trim();if(!c)return "";if(/^(30|40|50)$/.test(c))c="BT"+c;if(/^(ISO|SK|MAS)?BT?(30|40|50)$/.test(c)&&!/^SK|^ISO/.test(c))c="BT"+c.match(/(30|40|50)$/)[1];return c};
const hnum=x=>/^\d+(?:[.,]\d+)?$/.test(x||"")?String(+String(x).replace(",",".")):"";
// careful reading of shop references:
//  PER-50-25-42-130 = pince ER, BT50, ER25, nez Ø42, L130 · PFS-40-06---80 = frettage BT40 Ø6 L80
//  RER-150-16-22-20 = rallonge ER16, L150 (no cone: it goes in another holder)
function decodeHolder(ref){const R=normH_(ref),raw=R.split("-"),q=raw.filter(Boolean),out={};
  const P=q[0]||"",fr=LANG!=="en";
  if(/^ER\d{2}\b/.test(R)){out.type=fr?"PINCE ER":"ER COLLET CHUCK";out.clamp="ER"+R.slice(2,4);const d=R.match(/Ø\s?(\d+(?:[.,]\d+)?)/),l=R.match(/\bL\s?(\d{2,3})\b/);if(d)out.nose=hnum(d[1]);if(l)out.length=l[1];return out}
  if(/^Ø/.test(R)){const d=R.match(/Ø\s?(\d+(?:[.,]\d+)?)/),l=R.match(/\bL\s?(\d{2,3})\b/);if(d)out.nose=hnum(d[1]);if(l)out.length=l[1];return out}
  if(/^R(ER|FS|FM)$/.test(P)){out.type=P==="RER"?(fr?"RALLONGE PINCE ER":"ER EXTENSION"):(fr?"RALLONGE FRETTAGE":"SHRINK-FIT EXTENSION");
    const L=hnum(q[1])||((q.find(x=>/^L\d{2,3}$/.test(x))||"").slice(1));if(L)out.length=L;
    const c=q.find(x=>/^ER\d{2}$/.test(x));if(P==="RER")out.clamp=c||(hnum(q[2])?"ER"+hnum(q[2]):"");else if(hnum(q[2]))out.clamp="Ø"+hnum(q[2]);
    return out}
  const T=/^PER$/.test(P)?(fr?"PINCE ER":"ER COLLET CHUCK"):/^POZ$/.test(P)?(fr?"PINCE OZ":"OZ COLLET CHUCK"):/^PF/.test(P)?(fr?"FRETTAGE":"SHRINK-FIT")
    :/^AWE$|WELDON/.test(P)?"WELDON":/^PTL$/.test(P)?(fr?"PORTE-FRAISE":"SHELL MILL ARBOR"):/^PSC$/.test(P)?(fr?"MANDRIN":"CHUCK"):"";
  if(T)out.type=T;
  if(/^(30|40|50)$/.test(q[1]||""))out.cone="BT"+q[1];
  const last=q.length>3?q[q.length-1]:"";if(/^\d{2,3}$/.test(last))out.length=last;
  if(P==="PER"&&hnum(q[2]))out.clamp="ER"+hnum(q[2]);
  else if(P==="POZ"&&q[2])out.clamp="OZ "+q[2];
  else if(/^(PF.|AWE|PSC)$/.test(P)&&hnum(q[2]))out.clamp="Ø"+hnum(q[2]);
  if(/^(PER|POZ|AWE|PSC|PF.)$/.test(P)&&raw[3]&&(hnum(raw[3])||/^\d+\*\d+$/.test(raw[3]))&&raw.length>4)out.nose=hnum(raw[3])||raw[3];
  return out}
// cone of a holder: what is written on its card, otherwise read from the reference
const holderCone=h=>normCone(h?.cone);
const refCone=k=>{const h=H_(k);return h?holderCone(h):normCone(decodeHolder(k).cone||(String(k).toUpperCase().match(/^(?:BT|CAT|SK)[ -]?(?:30|40|50)(?=\b|-|_)/)||[""])[0])};
const splitHolders=v=>String(v||"").split(/\s*\+\s*|\s*\n\s*|\s+\/\/\s+|\/(?=[A-Z]{2,4}-)/).map(normH_).filter(Boolean);
const TYPEMAP={
  FR:{"2T":["FRAISE 2T","END MILL"],FI:["FRAISE 2T","END MILL"],HEM:["FRAISE BOULE","BALL NOSE"],SPH:["FRAISE SPHÉRIQUE","LOLLIPOP CUTTER"],CHA:["FRAISE À CHANFREINER","CHAMFER MILL"],
      BIC:["FRAISE BICONIQUE","DOUBLE ANGLE CUTTER"],CON:["FRAISE CONIQUE","TAPERED END MILL"],TON:["FRAISE TONNEAU","BARREL CUTTER"],FORM:["FRAISE DE FORME","FORM CUTTER"],FOR:["FRAISE DE FORME","FORM CUTTER"],
      LAM:["FRAISE À LAMER","COUNTERBORE"],CCV:["FRAISE CONCAVE","CONCAVE CUTTER"],FIL:["FRAISE À FILETER","THREAD MILL"],"3TN":["FRAISE 3 TAILLES","SIDE MILL"],"3TW":["FRAISE 3 TAILLES","SIDE MILL"],
      SCI:["FRAISE SCIE","SLITTING SAW"],QUA:["FRAISE CALIBRÉE","SIZING CUTTER"],COT:["FRAISE COUTEAU","KNIFE CUTTER"],RED:["FRAISE À REDRESSER","SPOT FACING CUTTER"],RAV:["FRAISE RAVA","RAVA END MILL"],
      SUR:["FRAISE À SURFACER","FACE MILL"],EPA:["FRAISE À ÉPAULER","SHOULDER MILL"],SEG:["FRAISE SEGMENT","BARREL SEGMENT CUTTER"],GAU:["FRAISE COUPE À GAUCHE","LEFT-HAND END MILL"],_:["FRAISE","MILLING CUTTER"]},
  FT:{ETA:["FORET ÉTAGÉ","STEP DRILL"],CEN:["FORET À CENTRER","CENTER DRILL"],_:["FORET","DRILL"]},
  AL:{ETA:["ALÉSOIR ÉTAGÉ","STEP REAMER"],BOR:["OUTIL D'ALÉSAGE","BORING TOOL"],_:["ALÉSOIR","REAMER"]},
  PT:{_:["POINTEUR","SPOT DRILL"]}, TR:{_:["TARAUD","TAP"]}, PLQ:{CUT:["DISQUE DE TRONÇONNAGE","CUT-OFF DISC"],_:["PLAQUETTE","INSERT"]}
};
const LABELTYPE=[[/fraise\s+de\s+forme/i,"FR","FORM"],[/\b3T\b|3\s*tailles/i,"FR","3TN"],[/\bFAC\b/i,"FR","CHA"],[/al[ée]sage/i,"AL","BOR"],[/tron[çc]onn/i,"PLQ","CUT"],[/h[ée]misph/i,"FR","HEM"],[/sph[ée]r/i,"FR","SPH"],[/chanfr/i,"FR","CHA"],[/biconi/i,"FR","BIC"],[/coniq/i,"FR","CON"],[/tonneau/i,"FR","TON"],
  [/concav/i,"FR","CCV"],[/fileter/i,"FR","FIL"],[/scie/i,"FR","SCI"],[/fraise/i,"FR","_"],[/centr/i,"FT","CEN"],[/[ée]tag/i,"FT","ETA"],[/foret|\bFOR\s+CARB/i,"FT","_"],[/al[ée]soir/i,"AL","_"],[/pointeur/i,"PT","_"],[/taraud/i,"TR","_"],[/plaquette/i,"PLQ","_"]];
const nz=v=>{if(v==null||v==="")return"";const n=parseFloat(String(v).replace(",","."));return isFinite(n)?String(Math.round(n*1000)/1000):""};
function decodeRef(ref,label){
  const out={};const R=String(ref||"").toUpperCase().replace(/\s+/g,"-"),L=String(label||"");
  const toks=R.split("-").filter(Boolean);let cat=toks[0]||"",sub=toks[1]||"";
  if(!TYPEMAP[cat]){cat="";sub=""}
  if(cat==="FT"&&/^D\d/.test(sub))sub="";
  if(!cat){const hit=LABELTYPE.find(([re])=>re.test(L))||LABELTYPE.find(([re])=>re.test(String(ref||"")));if(hit){cat=hit[1];sub=hit[2]}}
  if(cat){const m=TYPEMAP[cat],pair=m[sub]||m._;out.type=pair[tyE()]}
  const coded=["FR","FT","AL","PT"].includes(toks[0]);
  const g=re=>{const m=R.match(re);return m?m[1]:""};
  if(coded){
    out.diameter=nz(g(/(?:^|-)D0*(\d+(?:[.,]\d+)?)/));
    const r=g(/(?:^|-)R0*(\d+(?:[.,]\d+)?)(?![\d.,]*X)/),ang=g(/(?:^|-|A|X)0*(\d{1,3})°/)||g(/°0*(\d{2,3})/);
    const rv=nz(r);
    if(rv&&parseFloat(rv)>0)out.ra="R"+rv;else if(ang)out.ra=nz(ang)+"°";else if(r!=="")out.ra="R0";
    out.z=nz(g(/(?:^|-)Z0*(\d+)/));
    out.cutLength=nz(g(/(?:^|-)LU0*(\d+(?:[.,]\d+)?)/));
    out.oal=nz(g(/(?:^|-)LT0*(\d+(?:[.,]\d+)?)/));
    const ld=nz(g(/(?:^|-)LD0*(\d+(?:[.,]\d+)?)/));if(ld&&parseFloat(ld)>0)out.reach=ld;
    const dd=nz(g(/(?:^|-)DD0*(\d+(?:[.,]\d+)?)/));if(dd&&parseFloat(dd)>0)out.neckDia=dd;
    const qc=g(/QC:?Ø?0*(\d+(?:[.,]\d+)?(?:[A-Z]\d)?)/);if(qc)out.shank="Ø"+qc.replace(",",".").replace(/([A-Z])(\d)$/,(m,a,b)=>a.toLowerCase()+b);
    const toolMat=/(?:^|-)CAR(?:-|$)/.test(R)||/CAR/.test(R)?"CAR":/HSS/.test(R)?"HSS":"";
    const rev=/(?:^|-)(REV|RECV)(?:-|$)/.test(R);
    const GT={CAR:[tyE()?"Carbide":"Carbure"],HSS:["HSS"]};
    if(toolMat)out.grade=GT[toolMat][0]+(rev?(tyE()?" · coated":" revêtu"):"");else if(rev)out.grade=tyE()?"Coated":"Revêtu";
    const WM={ALU:["Aluminium","Aluminium"],TIT:["Titane","Titanium"],ACI:["Acier","Steel"],INO:["Inox","Stainless"]};
    const wm=toks.find(x=>WM[x]);if(wm)out.workMat=WM[wm][tyE()];
  }
  if(!out.diameter){const D=/Ø\s*(\d{1,3}(?:[.,]\d+)?)(?![\d.,]*\d{4})(?!\d)/;const m=L.match(D)||(L.match(/\bD\s+(\d{1,3}(?:[.,]\d+)?)(?!\d)/))||String(ref||'').match(D);if(m)out.diameter=nz(m[1])}
  if(!out.ra){const m=L.match(/\bR\s*(\d+(?:[.,]\d+)?)/);if(m&&parseFloat(m[1].replace(",","."))>0)out.ra="R"+nz(m[1]);else{const a=L.match(/A\s*(\d{2,3})°|(\d{2,3})°/);if(a)out.ra=nz(a[1]||a[2])+"°"}}
  if(!out.z){const m=L.match(/\bZ\s*0*(\d+)/i);if(m)out.z=m[1]}
  Object.keys(out).forEach(k=>{if(!out[k])delete out[k]});return out;
}
const SYN={
  abbr:["abreviation","abbreviation","abbr","abrev","abr"],
  name:["designation","nom","name","nom machine","machine name","machine"],
  brand:["marque","brand","fabricant","manufacturer","constructeur"],
  control:["machine cn","cnc","commande","commande cn","control","controle","cn","numerical control"],
  number:["article","article number","n article","no article","numero article","numero d article","code article","ref article","reference article","part number","part no","part","pn","piece","n piece","numero piece"],
  index:["index","indice","ind","rev","revision"],
  designation:["designation","description","libelle","designation article","nom article"],
  reference:["reference","ref","reference piece","ref piece","part number","p n","pn","reference plan","n plan","plan","drawing","drawing number"],
  program:["program","programme","prog","nc program","programme cn","n programme","numero programme","program number"],
  material:["material","matiere","materiau","matiere premiere"],
  machine:["machine","abreviation","machine abbreviation","poste de charge","centre","moyen"],
  asm:["assemblage","assembly","asm","code assemblage","assembly code","n assemblage"],
  t:["t number","t","poste","numero de poste","n poste","place magasin","numero t","magasin","pot","tool","outil","n outil","no outil","numero outil","t no","pocket","poche","tool number","num outil","tool no","tool num","tool position","pocket number","station","tool #"],
  type:["type","tool type","type outil","type d outil","designation outil","tool name","tool description","tool comment","comment"],
  diameter:["diameter","diametre","dia","d","diameter dia","diametre dia","diameter mm","diametre mm","dia mm","tool diameter","cutter diameter","dc"],
  ra:["radius degree","radius","rayon","r","angle","r angle","rayon angle","radius angle","rayon degre","radius deg","r deg","corner radius","corner rad","tip angle","point angle","re"],
  op:["op","operation","operations","operation usinage","usinage","operation description"],
  time:["temps","temps usinage","temps d usinage","time","cycle time","machining time"],
  life:["vie outil","duree de vie","duree de vie outil","tool life","life"],
  ls:["ls","stick out","stickout","longueur de sortie","sortie","l","ls mm","projection","overhang"],
  z:["z","flutes","flutes inserts","dents","nb dents","nombre de dents","inserts","plaquettes","teeth","dents plaquettes","number of flutes","flute count","nof"],
  insert:["plaquette","ref plaquette","reference plaquette","plaquette reference","references plaquettes","ref plaquettes","type plaquette","insert","insert ref","insert reference","ref insert","insert grade","plaq","ref plaq"],
  corrH:["h","corr h","correcteur h","correcteur longueur","correcteur de longueur","jauge h","n h","no h","h offset","offset h","length offset","tool length offset","h no","h number","h corr"],
  corrD:["corr d","correcteur d","correcteur rayon","correcteur de rayon","correcteur diametre","correcteur de diametre","n d","no d","d offset","offset d","radius offset","diameter offset","cutter comp","d no","d number","d corr"],
  holder:["holder","porte outil","porte outils","attachement","cone","mandrin","pince","tool holder","holder name","holder description"],
  code:["reference","code","code outil","ref","f code","ref outil","code f","tool code","codes","standard","code standard","n standard","product id","order number","item number","manufacturer code"],
  label:["libelle","designation","description","label","intitule","nom","libelle article"],
  family:["famille","famille de consommables","family","categorie","category"],
  subfamily:["sous famille","sous familles","sous familles de consommable","sous famille de consommable","sub family","subfamily","sous categorie"],
  cutLength:["cut length","longueur de coupe","lc","flute length","longueur utile","cutting length"],
  oal:["overall length","longueur totale","lt","oal","total length","longueur hors tout"],
  lsUsual:["ls","usual ls","stick out","stickout","longueur de sortie","ls habituelle","sortie"],
  grade:["grade","coating","grade coating","nuance","revetement","nuance revetement"],
  ref:["brand reference","brand","manufacturer reference","marque","marque et reference","marque reference","reference fabricant","ref fabricant","designation fournisseur","manufacturer"],
  supplier:["supplier","fournisseur","vendor"],
  href:["reference","ref","ref attachement","attachement","porte outil","porte outils","holder","tool holder","code","designation"],
  htype:["type","type attachement","type porte outil","holder type"],
  cone:["cone","cone porte outil","attachement machine","interface","taper","sk","iso","bt","hsk"],
  mcone:["cone broche","cone","broche","spindle","spindle taper","taper","attachement","bt"],
  clamp:["serrage","capacite","pince","o serrage","dia serrage","clamping","collet","dia pince"],
  nose:["nez","o nez","dia nez","nose","nose dia"],
  hlength:["longueur","l","lg","length","longueur l","gauge length"],
  workMat:["matiere usinee","work material","for material","matiere a usiner"],
  location:["location","emplacement","shelf","drawer","tiroir","etagere","casier","rangement"],
  stock:["stock","qty","quantity","quantite","qte","en stock","in stock"],
  min:["min","minimum","stock mini","mini","stock min","seuil","minimum stock"],
  notes:["notes","note","remarques","remarque","comment","comments","commentaire","commentaires"]
};
const TOOLF0=[["t","fT"],["asm","fAsm"],["corrH","fCorrH"],["corrD","fCorrD"],["type","fType"],["diameter","fDia"],["ra","fRA"],["insert","fIns"],["ls","fLS"],["oal","fOal"],["z","fZ"],["holder","fHolder"],["code","fCode"],["op","fOp"],["time","fTime"],["life","fLife"]];
let TOOLF=TOOLF0.slice();
const normH=h=>String(h??"").replace(/[øØ⌀]/g," dia ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/n°|nº/g,"n ").replace(/[^a-z0-9]+/g," ").trim();
function synScore(h,syns){let best=0;for(const s of syns){
  if(h===s)return 3;
  if(s.length>=3&&(h.startsWith(s+" ")||h.endsWith(" "+s)))best=Math.max(best,2);
  else if(s.length>=4&&h.length>=3&&(s.startsWith(h+" ")))best=Math.max(best,2);
  else if(s.length>=5&&h.includes(s))best=Math.max(best,1)}return best}
function autoMap(header,fields){
  const H=header.map(normH),pairs=[];
  fields.forEach(([f])=>H.forEach((h,i)=>{if(!h)return;const sc=synScore(h,synFor(f));if(sc)pairs.push({f,i,sc})}));
  pairs.sort((a,b)=>b.sc-a.sc);const map={},used=new Set();
  pairs.forEach(p=>{if(map[p.f]==null&&!used.has(p.i)){map[p.f]=p.i;used.add(p.i)}});return map;
}
// the column whose values look like tool codes (letters + digits, not T01)
function codeColumn(rows){const w=Math.max(0,...rows.slice(0,200).map(r=>r.length));let best=null,bestN=0;
  for(let i=0;i<w;i++){let n=0,tot=0;rows.slice(0,200).forEach(r=>{const v=String(r[i]??"").trim();if(!v)return;tot++;if(/^[A-Z]{1,4}[-_.]?\d{1,6}[A-Z]?$/i.test(v)&&!/^T\d{1,3}$/i.test(v))n++});
    const uniq=new Set(rows.slice(0,200).map(r=>String(r[i]??"").trim()).filter(Boolean)).size;
    if(tot&&n>=3&&n/tot>=0.6&&uniq/tot>0.5&&n>bestN){best=i;bestN=n}}return best}
function findHeader(rows,fields){let best={row:-1,n:0};
  rows.slice(0,20).forEach((r,ri)=>{const n=Object.keys(autoMap(r,fields)).length;if(n>best.n)best={row:ri,n}});return best}
function parseCSV(text){
  text=text.replace(/^﻿/,"");const first=(text.split(/\r?\n/).find(l=>l.trim())||"");
  const d=first.includes(";")?";":first.includes("\t")?"\t":",";const rows=[];let row=[],cell="",q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"')q=true;else if(c===d){row.push(cell);cell=""}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);rows.push(row);row=[];cell=""}
    else cell+=c}
  if(cell!==""||row.length){row.push(cell);rows.push(row)}
  return rows.map(r=>{while(r.length&&!String(r[r.length-1]).trim())r.pop();return r.map(x=>String(x).trim())}).filter(r=>r.some(x=>x));
}
async function readTable(file){
  const ext=(file.name.split(".").pop()||"").toLowerCase();
  if(ext==="pdf"){const r=await readSheetPDF(new Uint8Array(await file.arrayBuffer()));if(!r)throw new Error("nodata");return [{name:file.name,rows:ncRows(r.tools),art:r}]}
  if(!/^(xlsx|xls|xlsm|xlsb|ods|csv)$/.test(ext)){const txt=await ncText(file);
    if(ext==="json"||/^\s*[\[{]/.test(txt)){try{const r=parseCAMJson(JSON.parse(txt));if(r&&r.length)return [{name:file.name,rows:ncRows(r)}]}catch(e){}}
    if(looksNC(txt)){const r=parseNC(txt,file.name);if(r.tools.length)return [{name:file.name,rows:ncRows(r.seqTools),nc:r}]}
    if(ext!=="txt")return [{name:file.name,rows:parseCSV(txt)}]}
  if(ext==="csv"||ext==="txt"){let txt=await file.text();if(txt.includes("�")){try{txt=new TextDecoder("windows-1252").decode(await file.arrayBuffer())}catch(e){}}
    return [{name:file.name,rows:parseCSV(txt)}]}
  const wb=XLSX.read(new Uint8Array(await file.arrayBuffer()),{type:"array"});
  if(wb.SheetNames.includes(XL_RAW))return[{name:XL_RAW,rows:XLSX.utils.sheet_to_json(wb.Sheets[XL_RAW],{header:1,raw:false,defval:"",blankrows:false}).map(r=>r.map(x=>String(x??"").trim())).filter(r=>r.some(x=>x))}];
  return wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:"",blankrows:false})
    .map(r=>r.map(x=>String(x??"").trim())).filter(r=>r.some(x=>x))})).filter(s=>s.rows.length);
}
const hhmm=ts=>{const d=new Date(ts);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const tplBytes=f=>{const b=atob(TPLDATA[f]||""),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const TYPEWORDS=[
  [/COUNTER ?BORE|\bC'?BORE|LAMAGE|LAMER/,"FRAISE À LAMER","COUNTERBORE"],
  [/COUNTER ?SINK|\bC'?SINK|FRAISURE/,"FRAISE À CHANFREINER","CHAMFER MILL"],
  [/LOLLIPOP|SPHERI/,"FRAISE SPHÉRIQUE","LOLLIPOP CUTTER"],[/\bBALL|BOULE|HEMIS/,"FRAISE BOULE","BALL NOSE"],[/BARREL|TONNEAU/,"FRAISE TONNEAU","BARREL CUTTER"],
  [/THREAD ?MILL|FILETER/,"FRAISE À FILETER","THREAD MILL"],[/CHAMF|CHANFR/,"FRAISE À CHANFREINER","CHAMFER MILL"],[/SPOT|POINTEUR/,"POINTEUR","SPOT DRILL"],
  [/CENTER ?DRILL|CENTRER/,"FORET À CENTRER","CENTER DRILL"],[/\bTAP\b|TARAUD/,"TARAUD","TAP"],[/REAM|ALESOIR|ALÉSOIR/,"ALÉSOIR","REAMER"],
  [/BOR(E|ING)|ALESAGE|ALÉSAGE|TETE A ALESER|TÊTE À ALÉSER/,"TÊTE À ALÉSER","BORING HEAD"],[/DRILL|FORET/,"FORET","DRILL"],
  [/FACE ?MILL|SURFAC|PLAQUETTE|INSERT/,"FRAISE À SURFACER","FACE MILL"],[/T-?SLOT|SLOT ?MILL|3 ?TAILLES|DISQUE/,"FRAISE 3 TAILLES","SIDE MILL"],
  [/BULL|TORIQUE|END ?MILL|FLAT|FRAISE/,"FRAISE 2T","END MILL"]];
const numMm=s=>num_(s);
const num_=s=>{if(s==null)return"";s=String(s).replace(",",".");const f=s.match(/^(\d+)\/(\d+)$/);if(f)return inTxt(s);const v=parseFloat(s);return isNaN(v)?"":String(+v.toFixed(4))};
function describeTool(txt){
  const T=" "+String(txt||"").toUpperCase().replace(/\s+/g," ")+" ",o={};
  const tw=TYPEWORDS.find(([re])=>re.test(T));if(tw)o.type=tyE()?tw[2]:tw[1];
  let m=T.match(/[ØФ⌀]\s*(\d+(?:[.,]\d+)?)/)||T.match(/\bDIA(?:M|METER|METRE|\.)?\s*[-=:]?\s*(\d*[.,]?\d+)/)||T.match(/(?<![\d.,\/])(\d*[.,]\d+|\d+(?:[.,]\d*)?|\d+\/\d+)\s*(?:(?:MM|"|''|INCH|IN)\s*)?(?:FLAT|BALL|BULL|END ?MILL|DRILL|FORET|FRAISE|CHAMF|SPOT|REAM|TAP|FACE|BORE|LOLLI|BARREL|THREAD)/)||T.match(/\bM(\d+(?:[.,]\d+)?)\s*(?:X\s*[\d.]+\s*)?(?:TAP|TARAUD|THREAD|RH|LH)/);
  if(!m&&!/\bH\d+\b/.test(T))m=T.match(/\bD\s*=?\s*(\d+(?:[.,]\d+)?)(?=[\s,R|)]|$)/);
  const ih=m=>{const q=T.slice(m.index+m[0].indexOf(m[1])+m[1].length);return/^\s*(?:"|''|INCH|IN\b|POUCE)/.test(q)&&inTxt(m[1])||num_(m[1])};
  if(m)o.diameter=ih(m);
  const r=T.match(/\bC?R\s*=?\s*(\d*[.,]?\d+)(?!\s*PM)\b/)||T.match(/(\d*[.,]?\d+)\s*(?:RAD|RAYON)\b/)||T.match(/\bRAD(?:IUS)?\.?\s*[-=:]?\s*(\d*[.,]?\d+)/);
  if(r&&!/RPM/.test(T.slice(Math.max(0,T.indexOf(r[0])-1),T.indexOf(r[0])+r[0].length+3)))o.ra="R"+ih(r);
  const ang=T.match(/(\d{2,3}(?:[.,]\d)?)\s*(?:°|DEG)/);if(!o.ra&&ang)o.ra=num_(ang[1])+"°";
  if(!o.ra&&o.type&&/BOULE|BALL/.test(o.type)&&o.diameter)o.ra="R"+(isIn(o.diameter)?inTxt(String(+(inVal(o.diameter.slice(0,-1))/2).toFixed(4))):+o.diameter/2);
  const z=T.match(/\b([1-9])\s*(?:FL\b|FLUTES?|DENTS?|TEETH|Z\b)/)||T.match(/\bZ\s*=?\s*([1-9])\b/);if(z)o.z=z[1];
  const ls=T.match(/(?:STICK ?OUT|SORTIE|\bLS)\s*[-=:]?\s*(\d+(?:[.,]\d+)?)/);if(ls)o.ls=ih(ls);
  const lt=T.match(/(?:\bOAL|\bLT|OVERALL(?: LENGTH)?|LONGUEUR TOTALE)\s*[-=:]?\s*(\d+(?:[.,]\d+)?)/);if(lt)o.oal=ih(lt);
  // a code or a holder that exists in the app wins over guessing
  const words=T.split(/[\s|(),;:=]+/).filter(Boolean);
  const code=words.find(w=>w.length>=2&&C_(normCode(w)));if(code)o.code=normCode(code);
  const hl=(db.holders||[]).find(h=>h.ref.length>=6&&T.includes(" "+h.ref+" ")||T.includes(h.ref));if(hl)o.holder=hl.ref;
  else{const hm=T.match(/(?:HOLDER|PORTE[- ]OUTIL|ATTACHEMENT)\s*[-=:]\s*([A-Z0-9][A-Z0-9 .\-\/]{2,30}?)(?=\s*[|)]|\s{2}|$)/);if(hm)o.holder=hm[1].trim()}
  if(!o.type){const clean0=String(txt||"").replace(/^\s*T\s*\d+\s*[-|:]?\s*/i,"").replace(/\|.*$/,"").trim();if(clean0&&clean0.length<=40)o.type=clean0.toUpperCase()}
  // a tap keeps its thread: TARAUD M10X1.5, Ø10
  if(/^(TARAUD|TAP|FRAISE À FILETER|THREAD MILL)$/.test(o.type||"")){const th=trThread(T.replace(/,/g,"."));if(th){o.thread=th.n.toUpperCase();o.type+=" "+o.thread;o.diameter=th.n[0]==="M"?num_(th.d):inTxt(th.i||String(+(th.d/25.4).toFixed(4)));if(/^R/.test(o.ra||""))delete o.ra}}
  // the code of an insert or a tool written with its description
  if(!o.code&&o.type){const c=words.find(w=>/^[A-Z]\d{3,4}$/.test(w)&&!/^[TODHSRZN]\d/.test(w));if(c)o.code=normCode(c)}
  if(o.type)o.type=typeName(o.type);return o;
}
// the operation comment before a tool change, e.g. (CONTOURNAGE EBAUCHE) — not the tool's own description or the program header
const ncOp=c=>{c=String(c||"").trim();if(!c||c.length>70)return"";if(/^\s*T\s*\d/i.test(c)||/^\s*TOOL\b|DIA\.?\s*OFF|LEN\.?\s*-|PROGRAM|PROGRAMME|DATE|TIME|HEURE|MCX|NC FILE|MATERIAL|MATIERE|POST|^O\d+$/i.test(c))return"";return c.replace(/\s+/g," ")};
const looksNC=txt=>/(?:^|\n)\s*(?:N\d+\s*)?(?:T\d{1,4}\s*M0?6|M0?6\s*T\d{1,4})(?!\d)/i.test(txt.slice(0,200000))||/\bM0?6\b|TOOL CALL|\bG0?[0123]\b[\s\S]{0,400}\bG0?[0123]\b/i.test(txt.slice(0,200000))&&/\n/.test(txt);
// Fusion 360 / HSM / Inventor CAM tool library (.json): {data:[{type, description, geometry:{DC,NOF,OAL,RE,LCF,SIG}, "post-process":{number}}]}
function parseCAMJson(obj){
  const list=Array.isArray(obj)?obj:Array.isArray(obj.data)?obj.data:[];if(!list.length)return null;
  return list.map((x,i)=>{const g=x.geometry||{},pp=x["post-process"]||{},ty=String(x.type||"")+" "+String(x.description||"");const d=describeTool(ty);
    const n=pp.number||x.number||i+1,num_=v=>x.unit==="inches"&&v?inTxt(String(+(+v).toFixed(4))):numMm(v);
    return{t:"T"+String(n).padStart(2,"0"),type:d.type||String(x.description||x.type||"").toUpperCase(),diameter:g.DC!=null?num_(g.DC):d.diameter||"",ra:g.RE?"R"+num_(g.RE):g.SIG?num_(g.SIG)+"°":d.ra||"",
      ls:"",oal:g.OAL!=null?num_(g.OAL):"",z:g.NOF!=null?String(g.NOF):"",holder:x.holder&&x.holder.description?String(x.holder.description):"",code:String(x["product-id"]||x.productId||"").toUpperCase(),cutLength:g.LCF!=null?num_(g.LCF):""}});
}
const NC_HEAD=["T number","Type","Diameter","Radius / angle","Insert","LS","LT","Z","Offset H","Offset D","Holder","Code"];
const ncRows=tools=>{const ex=sheetCfg().extra,op=tools.some(x=>clean(x.op));return [[...NC_HEAD,...(op?["Operation"]:[]),...ex.map(e=>e.label)],...tools.map(x=>[x.t,x.type,x.diameter,x.ra,x.insert||"",x.ls,x.oal,x.z,x.corrH||"",x.corrD||"",x.holder,x.code,...(op?[x.op||""]:[]),...ex.map(e=>x[xKey(e.id)]||"")])]};
const ASMF=["type","diameter","ra","insert","ls","oal","z","holder","code"];
const asmList=()=>Array.isArray(db.assemblies)?db.assemblies:(db.assemblies=[]);
const asmNv=v=>clean(v).toUpperCase().replace(/\s+/g," ");
const asmSig=x=>ASMF.map(k=>k==="diameter"||isIn(x[k])?cmpV(k,x[k]):k==="code"?normCode(x[k]):asmNv(x[k])).join("|");
const asmReady=x=>(!holdOn()||!!clean(x.holder))&&(!!clean(x.code)||(!!clean(x.type)&&!!clean(x.diameter)));
const asmKey=v=>{const m=/^\s*AS[\s-]*0*(\d{1,6})\s*$/i.exec(String(v||""));return m?"AS"+m[1].padStart(4,"0"):null};
const asmFind=v=>{const k=asmKey(v);return k?asmList().find(a=>a.code===k)||null:null};
const asmOfTool=(x,mid)=>{if(!asmReady(x))return null;const s=asmSig(x),F=asmList().filter(a=>a.sig===s&&asmFor(a,mid));return F.find(a=>a.mid)||F[0]||null};
function asmNext(){let n=0;asmList().forEach(a=>{const m=/^AS(\d+)$/.exec(a.code||"");if(m)n=Math.max(n,+m[1])});return "AS"+String(n+1).padStart(4,"0")}
// two PCs that made the same code at the same time: the later one takes the next free code
function asmFix(){const L=asmList(),seen=new Set();[...L].sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)).forEach(a=>{if(!a.sig)a.sig=asmSig(a.tool||{});if(!a.code||seen.has(a.code))a.code=asmNext();seen.add(a.code)})}
const linesOf_=v=>String(v||"").split("\n").map(s=>s.trim()).filter(Boolean);
const CRIBMAP=[["type","type"],["diameter","diameter"],["ra","ra"],["insert","insert"],["z","z"],["ls","ls"],["oal","oal"]];
const fillSame=(k,a,b)=>{a=clean(a);b=clean(b);if(k==="diameter"||k==="ra"&&(isIn(a)||isIn(b)))return cmpV(k,a)===cmpV(k,b);if(k==="code")return normCode(a)===normCode(b);if(k==="type")return tyKey(a)===tyKey(b);if(isIn(a)||isIn(b))return(isIn(a)?inMm(a):numD(a))===(isIn(b)?inMm(b):numD(b));return asmNv(a.replace(/\n/g," "))===asmNv(b.replace(/\n/g," "))};
// what differs between a row and its assembly (the boxes the assembly fills)
function asmDiffs(x){const a=clean(x.asm)&&asmFind(x.asm);if(!a)return null;return ASMF.filter(k=>clean(a.tool[k])&&!fillSame(k,x[k],a.tool[k]))}
function cribTool(c){const o={};if(isIns(c)){if(clean(c.insert))o.insert=c.insert;return o}CRIBMAP.forEach(([tk,ck])=>{if(clean(c[ck]))o[tk]=c[ck]});return o}
// the assemblies a row could be: every box the row has is the same in the assembly
function asmFits(x,mid){if(clean(x.asm))return [];const F=ASMF.filter(k=>clean(x[k]));if(!F.some(k=>k==="code"||k==="holder"))return [];
  return asmList().filter(a=>asmFor(a,mid)&&F.every(k=>clean(a.tool[k])&&fillSame(k,x[k],a.tool[k])))}
const locUnderC=cfg=>!!(cfg&&cfg.joinTo&&cfg.joinTo.loc==="code");
// the location lines of a row: each tool code's place in the crib, then (layout option) each holder's
function locLines(x,cfg){if(!x)return "";const o=((cfg||LAYCFG)&&(cfg||LAYCFG).opt)||{},out=[];
  linesOf_(x.code).forEach(l=>{const c=C_(l);if(c&&clean(c.location))out.push(clean(c.location))});
  if(o.locH)splitHolders(x.holder).forEach(p=>{const h=H_(p);if(h&&clean(h.location))out.push(t("locHol")+" "+clean(h.location))});
  return [...new Set(out)].join("\n")}
const withLoc=(tools,cfg)=>(tools||[]).map(x=>{if(!x||!clean(x.code)&&!clean(x.holder))return x;const l=locLines(x,cfg);return l?{...x,loc:l}:x});
const OPK=["op","time","life"],IDK=["type","diameter","ra","insert","ls","oal","z","holder","code","corrH","corrD"];
// times: 12:30 = 12 min 30 s, 02:54:12 = 2 h 54 min 12 s, a plain number = minutes
const durS=v=>{v=clean(v).replace(",",".");if(!v)return null;let m=v.match(/^(\d+):(\d{1,2}):(\d{1,2})$/);if(m)return +m[1]*3600+ +m[2]*60+ +m[3];
  m=v.match(/^(\d+):(\d{1,2})$/);if(m)return +m[1]*60+ +m[2];m=v.match(/^\d+(\.\d+)?$/);if(m)return Math.round(parseFloat(v)*60);return null};
const durF=s=>{if(s==null)return "";s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,"0");return `${p(h)}:${p(m)}:${p(x)}`};
const durSum=vals=>{let tot=0,any=0;vals.forEach(v=>linesOf_(v).forEach(l=>{const s=durS(l);if(s!=null){tot+=s;any=1}}));return any?durF(tot):""};
// lines with the same T are one tool
function opsGroups(tools){const G=[],by=new Map();realTools(tools).forEach(x=>{const k=clean(x.t)?normT(x.t):"";if(!k){G.push([x]);return}if(by.has(k))by.get(k).push(x);else{const g=[x];by.set(k,g);G.push(g)}});return G}
const cmpV=(f,v)=>{v=clean(v);if(!v)return "";if(f==="diameter"){const d=normDia(v);return isIn(d)&&inMm(d)!=null?String(inMm(d)):d}if(f==="ra"){const r=normRA(v);return r.kind+(isIn(r.val)?r2(inMm(r.val)):r.val)}if(f==="type")return tyKey(v);if(isIn(v)&&inMm(v)!=null)return String(inMm(v));return v.toUpperCase().replace(/\s+/g," ")};
function opsConflicts(tools){const out=[];opsGroups(tools).forEach(g=>{if(g.length<2)return;const k=normT(g[0].t);
  const diff=IDK.filter(f=>new Set(g.map(x=>cmpV(f,x[f])).filter(Boolean)).size>1);
  if(diff.length)out.push({t:k,fields:diff,txt:diff.map(f=>`${f==="corrH"?"H":f==="corrD"?"D":colLabel(f==="corrH"||f==="corrD"?"corr":f)} ${[...new Set(g.map(x=>clean(x[f])).filter(Boolean))].join(" / ")}`).join(" · ")})});return out}
const prDef=(cfg,k)=>cfg&&cfg.tpl?!(cfg.noprint||[]).includes(k):k==="op"?false:!((cfg&&cfg.noprint)||["asm"]).includes(k);
function prOn(art,k,cfg){const P=(art&&art.pr)||{};if(Object.prototype.hasOwnProperty.call(P,k))return !!P[k];return prDef(cfg||cfgOf(art),k)}
// the layout as it is printed: the columns not printed are left out, and nothing is put under them
function printCfg(cfg,art){if(!cfg)return cfg;const keys=[...LABK.filter(k=>k!=="t"),...(cfg.extra||[]).map(x=>xKey(x.id))].filter(k=>!prOn(art,k,cfg));
  if(!keys.length)return cfg;const hidden=[...new Set([...(cfg.hidden||[]),...keys])],joinTo={};
  Object.entries(cfg.joinTo||{}).forEach(([k,to])=>{if(!hidden.includes(k)&&!hidden.includes(to))joinTo[k]=to});
  return{...cfg,hidden,joinTo,join:Object.keys(joinTo)}}
const snapOf=a=>JSON.parse(JSON.stringify({article:a.article,tools:realTools(a.tools),machineId:a.machineId,design:designOf(a),...(fzOf(a)?{fz:fzOf(a)}:{})}));
function ixVersions(art){const m=new Map();
  [...(art.history||[])].reverse().forEach(h=>{if(h.snap&&h.ix!=null&&h.ix!==""&&(h.act==="validate"||h.act==="archive"))m.set(h.ix,{ix:h.ix,snap:h.snap,ts:h.ts,who:h.who,act:h.act})});
  const curIx=art.article.index||"";m.delete(curIx);
  return[...[...m.values()].sort((a,b)=>a.ts-b.ts),{ix:curIx,snap:snapOf(art),ts:art.status==="done"&&art.validated?art.validated.ts:art.updatedAt,who:art.status==="done"&&art.validated?art.validated.who||"":"",act:art.status==="done"?"validate":"current",cur:1}]}
const DIFF_AF=["designation","reference","program","material","notes","preparedBy","approvedBy"];
function ixDiff(A,B){const o={art:[],add:[],del:[],chg:[]};const nat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true});
  DIFF_AF.forEach(k=>{const a=clean(A.article[k]),b=clean(B.article[k]);if(a!==b)o.art.push([k,a,b])});
  // the same T can be on several lines: they are paired by their operation, then in their order
  const G=ts=>{const m=new Map();realTools(ts).forEach(x=>{const T=normT(x.t);if(!m.has(T))m.set(T,[]);m.get(T).push(x)});return m},ta=G(A.tools),tb=G(B.tools);
  const cmp=(T,x,y)=>{const ks=[...new Set([...Object.keys(x),...Object.keys(y)])].filter(k=>!["t","asm","asmAuto","seq","man"].includes(k)&&!k.startsWith("_")&&typeof (x[k]??y[k])!=="object");
    const ch=ks.filter(k=>clean(x[k])!==clean(y[k])).map(k=>[k,clean(x[k]),clean(y[k])]);if(ch.length)o.chg.push([T,ch])};
  new Set([...ta.keys(),...tb.keys()]).forEach(T=>{const X=[...(ta.get(T)||[])],Y=[...(tb.get(T)||[])],J=x=>JSON.stringify(Object.entries(x).filter(([k])=>!["asmAuto","seq","man"].includes(k)).sort());
    const pair=f=>{for(let i=0;i<X.length;i++){const j=Y.findIndex(y=>f(X[i],y));if(j>=0){cmp(T,X[i],Y[j]);X.splice(i,1);Y.splice(j,1);i--}}};pair((x,y)=>J(x)===J(y));pair((x,y)=>clean(x.op)&&clean(x.op)===clean(y.op)&&clean(x.prog)===clean(y.prog));pair(()=>true);o.del.push(...X);o.add.push(...Y)});
  o.add.sort((a,b)=>nat(normT(a.t),normT(b.t)));o.del.sort((a,b)=>nat(normT(a.t),normT(b.t)));o.chg.sort((a,b)=>nat(a[0],b[0]));return o}
const fLab=k=>k==="ph"?"Phase":k==="prog"?t("program"):k==="corrH"?"H":k==="corrD"?"D":k.startsWith("x_")?colLabel(k):(LABK.includes(k)?colLabel(k):t(k)||k);
const toolLine=x=>[normT(x.t),[clean(x.type),clean(x.diameter)?"Ø"+clean(x.diameter):"",clean(x.code)].filter(Boolean).join(" · ")].join("  ");
const J_=x=>JSON.stringify(x), isObj_=x=>x&&typeof x==="object"&&!Array.isArray(x);
function unionLog(a,b,cap){const seen=new Set(),out=[];for(const e of [...a,...b]){const s=J_(e);if(seen.has(s))continue;seen.add(s);out.push(e)}out.sort((x,y)=>(y.ts||0)-(x.ts||0));if(cap&&out.length>cap)out.length=cap;return out}
function mergeObj(b,m,t){b=b||{};const out={};
  for(const k of new Set([...Object.keys(t),...Object.keys(m)])){const bv=b[k],mv=m[k],tv=t[k];
    if(!(k in m)){if(k in b&&J_(tv)===J_(bv))continue;out[k]=tv;continue}
    if(!(k in t)){if(k in b&&J_(mv)===J_(bv))continue;out[k]=mv;continue}
    // stock: both PCs' moves count (taken here + taken there), even when both end on the same number
    if(k==="stock"&&[bv,mv,tv].every(v=>v!==""&&v!=null&&!isNaN(+v))){out[k]=Math.max(0,+tv+(+mv-(+bv)));continue}
    if(J_(mv)===J_(tv)){out[k]=mv;continue}
    if((k==="history"||k==="log")&&Array.isArray(mv)&&Array.isArray(tv)){out[k]=unionLog(mv,tv,k==="log"?80:200);continue}
    if(isObj_(mv)&&isObj_(tv)){out[k]=mergeObj(isObj_(bv)?bv:{},mv,tv);continue}
    out[k]=J_(mv)===J_(bv)?tv:mv}
  return out}
function mergeList(b,m,t,key){
  const B=new Map(b.map(x=>[x[key],x])),Mm=new Map(m.map(x=>[x[key],x])),T=new Map(t.map(x=>[x[key],x])),seen=new Set(),out=[];
  const one=k=>{if(seen.has(k))return;seen.add(k);const bb=B.get(k),mm=Mm.get(k),tt=T.get(k);let r;
    if(!bb)r=mm&&tt?mergeObj({},mm,tt):mm||tt;
    else if(!mm&&!tt)r=null;
    else if(!mm)r=J_(tt)===J_(bb)?null:tt;
    else if(!tt)r=J_(mm)===J_(bb)?null:mm;
    else{const jm=J_(mm),jt=J_(tt),jb=J_(bb);r=jm===jb?tt:jt===jb?mm:mergeObj(bb,mm,tt)}
    if(r&&mm&&r!==mm){for(const kk of Object.keys(mm))delete mm[kk];Object.assign(mm,r);r=mm}
    if(r)out.push(r)};
  t.forEach(x=>one(x[key]));m.forEach(x=>one(x[key]));return out}
function merge3db(b,m,t){const out={...m,...t};
  // simple settings: the side that changed them wins; the bin is combined like the sheets
  const LISTS=["tpls","parts","artTimes","machines","articles","catalog","holders","layouts","artNotes","assemblies","stockLog","trash"];for(const k of new Set([...Object.keys(m),...Object.keys(t)])){if(LISTS.includes(k))continue;if(J_(m[k])!==J_(b[k])){if(m[k]===undefined)delete out[k];else out[k]=isObj_(m[k])&&isObj_(t[k])?mergeObj(isObj_(b[k])?b[k]:{},m[k],t[k]):m[k]}else if(t[k]===undefined)delete out[k]}
  [["tpls","id"],["parts","number"],["artTimes","num"]].forEach(([k,q])=>{if(b[k]||m[k]||t[k])out[k]=mergeList(b[k]||[],m[k]||[],t[k]||[],q)});
  out.trash=mergeList(b.trash||[],m.trash||[],t.trash||[],"id");
  for(const [col,key] of [["machines","id"],["articles","id"],["catalog","code"],["holders","ref"]])out[col]=mergeList(b[col]||[],m[col]||[],t[col]||[],key);
  out.layouts=mergeList(b.layouts||[],m.layouts||[],t.layouts||[],"id");if(!out.layouts.length)delete out.layouts;
  out.artNotes=mergeList(b.artNotes||[],m.artNotes||[],t.artNotes||[],"num");if(!out.artNotes.length)delete out.artNotes;
  out.assemblies=mergeList(b.assemblies||[],m.assemblies||[],t.assemblies||[],"id");out.asmSeeded=m.asmSeeded||t.asmSeeded;if(!out.asmSeeded)delete out.asmSeeded;out.asmLinked=m.asmLinked&&t.asmLinked;if(!out.asmLinked)delete out.asmLinked;
  out.layoutDefault=(m.layoutDefault||"")!==(b.layoutDefault||"")?m.layoutDefault:t.layoutDefault;if(!out.layoutDefault)delete out.layoutDefault;delete out.sheetCfg;
  out.stockLog=unionLog(m.stockLog||[],t.stockLog||[],20000);out.lastBackup=Math.max(+m.lastBackup||0,+t.lastBackup||0);return out}
const apSafe=x=>String(x||"").replace(/[\\/:*?"<>|\u0000-\u001f]+/g,"-").replace(/\s+/g," ").trim().replace(/[. ]+$/,"");
const verNum=v=>String(v||"").split(".").slice(0,3).map(n=>+n||0).reduce((a,n)=>a*1000+n,0);
const verOfName=f=>(String(f).match(/(\d+\.\d+\.\d+)\.neu$/i)||[])[1]||"";
const asmByCode=v=>{const k=asmKey(v)||clean(v).toUpperCase();return k?asmList().find(a=>a.code===k)||null:null};
const asmTn=a=>(a&&a.tnum&&typeof a.tnum==="object")?a.tnum:{};
function asmSetTn(a,mid,tn){if(!a||!mid)return false;tn=normT(tn);const o={...asmTn(a)};if(!tn){if(!(mid in o))return false;delete o[mid]}else{if(o[mid]===tn)return false;o[mid]=tn}a.tnum=o;a.updatedAt=Date.now();return true}
const UPK=["type","insert","holder","code","op","asm"];
const upKey=k=>UPK.includes(k)||String(k).startsWith("x_");
const upStr=v=>String(v).toLocaleUpperCase("fr").replace(/Μ/g,"µ");
function upTool(x){let ch=false;if(!x||typeof x!=="object")return false;Object.keys(x).forEach(k=>{if(upKey(k)&&typeof x[k]==="string"){const u=upStr(x[k]);if(u!==x[k]){x[k]=u;ch=true}}});return ch}
// CNC files saved by older posts/editors are often not UTF-8: read them as Windows text so É, Ø, ° show right
async function ncText(f){const buf=await f.arrayBuffer();try{return new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(_){try{return new TextDecoder("windows-1252").decode(buf)}catch(__){return new TextDecoder().decode(buf)}}}
// the logo is decoded once and kept small (sharp enough for print), instead of on every page of every preview
let LOGOC=null;
function pdfLogo(){if(!logo||!logo.data)return null;if(LOGOC&&LOGOC.src===logo.data)return LOGOC.ready||{data:logo.data,type:logo.type,p:LOGOC.p};
  const c={src:logo.data,p:null,ready:null};LOGOC=c;
  try{const im=new Image();im.onload=()=>{if(LOGOC!==c)return;c.p={width:im.naturalWidth,height:im.naturalHeight};
      try{const k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.naturalWidth*k));cv.height=Math.max(1,Math.round(im.naturalHeight*k));
        const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);c.ready={data:cv.toDataURL("image/jpeg",0.93),type:"JPEG",p:{width:cv.width,height:cv.height}}}catch(_){c.ready={data:logo.data,type:logo.type,p:c.p}}};
    im.src=logo.data}catch(_){}
  return{data:logo.data,type:logo.type,p:null}}
const rpNorm=(k,v)=>{v=clean(v);if(!v)return"";if(k==="asm")return asmKey(v)||v.toUpperCase();return cmpV(k,String(v).replace(/\n/g," "))};
function rpGroups(tools){const G=new Map();tools.forEach((x,i)=>{if(!clean(x.t)||!realTools([x]).length)return;const k=normT(x.t);if(!G.has(k))G.set(k,[]);G.get(k).push(i)});return G}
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
// the total line, at the bottom of the PDF and the Excel
function tmTotal(rows,cfg){const TK=["time",...xTimeKeys(cfg,"time")],o={t:t("mTotal"),_total:1};let any=0;TK.forEach(k=>{const v=tmSum(rows.filter(x=>!x._total).map(x=>x[k]));if(v){o[k]=v;any=1}});return any?o:null}
// the sum of a sheet's operation times, and its phase time (typed, or else that sum)
function toolTimeOf(a){try{const T=tmTotal(realTools(a.tools),cfgScr(a));return T?(T.time||""):""}catch(_){return durSum(realTools(a.tools).map(x=>x.time))}}
const phaseTimeOf=a=>clean(a.article&&a.article.ptime)||toolTimeOf(a);
// the article's total time: shared by every phase (like the note); typed, or else the sum of the phases
const artTime=a=>{const k=numKey(a);return k&&(db.artTimes||[]).find(n=>n.num===k)||null};
function setArtTime(a,v){const k=numKey(a);if(!k)return;db.artTimes=db.artTimes||[];const n=db.artTimes.find(x=>x.num===k);v=clean(v);if(!v){db.artTimes=db.artTimes.filter(x=>x!==n);return}
  if(n)Object.assign(n,{v,ts:Date.now(),who:USER||""});else db.artTimes.push({num:k,v,ts:Date.now(),who:USER||""})}
const phasesSum=a=>durSum(phasesOf(a).map(phaseTimeOf));
// printed when the tick under the box is on (for every sheet), or when a layout asks for it (Columns → Header)
const ppOn=k=>!!(db&&db.prTimes&&db.prTimes[k]);
function ppCols(c){if(!c||!c.opt||c.tpl)return c;const add=["ptime","ttime"].filter(k=>ppOn(k)&&!c.opt.info.includes(k));if(!add.length)return c;return{...c,opt:{...c.opt,info:INFOK.filter(k=>c.opt.info.includes(k)||add.includes(k))}}}
// a sheet can hold several phases: "10, 20"
// a phase can have any name: "30 RETOURNEMENT" is one phase, "20 30" and "OP10/OP20" are two
const phParts=s=>clean(s).split(/\s*[,;]\s*/).flatMap(p=>{const T=p.split(/\s*[\/·+]\s*|\s+/).filter(Boolean);return T.length>1&&T.every(q=>/^(?:OP|PH)?\d+[a-z]?$/i.test(q))?T:[p]}).filter(Boolean);
const phList=a=>phParts(a&&a.article&&a.article.phase);
const phJoin=L=>[...new Set(L)].sort((p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true})).join(", ");
// the sheets of one article that sit on the same machine
function sameMachGroups(){const G=new Map();db.articles.forEach(a=>{const k=numKey(a);if(!k||!a.machineId||a.machineId==="nomachine")return;const g=k+"|"+a.machineId;if(!G.has(g))G.set(g,[]);G.get(g).push(a)});
  const nat=(p,q)=>String(p).localeCompare(String(q),undefined,{numeric:true});return[...G.values()].filter(L=>L.length>1).map(L=>L.sort((p,q)=>nat(phList(p)[0]||"0",phList(q)[0]||"0")))}
// merge: the first phase's sheet keeps everything, the others' tools follow as operations of their phase
function mergeGroup(L){const base=L[0],others=L.slice(1),phs=phJoin(L.flatMap(a=>phList(a).length?phList(a):[]));
  // each sheet's first line says where its phase starts
  const tag=(Ls,a)=>{const p=phList(a).join(", ");if(p&&Ls.length&&!Ls.some(x=>clean(x.ph)))Ls[0]={...Ls[0],ph:p};return Ls};
  const many=L.some(a=>phList(a).length);let tools=many?tag(realTools(base.tools),base):realTools(base.tools);
  others.forEach(a=>{const Ls=JSON.parse(JSON.stringify(realTools(a.tools)));tools.push(...(many?tag(Ls,a):Ls))});
  const wasDone=L.some(a=>a.status==="done");
  others.forEach(a=>addHist(base,"merged",{ix:(a.article.index||"")+(phList(a).length?" · Ph."+phList(a).join(","):""),snap:snapOf(a),note:"merge"}));
  base.tools=tools.length?tools:[{t:"T01"}];if(phs)base.article.phase=phs;
  const pt=L.map(a=>clean(a.article.ptime)).filter(Boolean);if(pt.length>1)base.article.ptime=durSum(L.map(a=>phaseTimeOf(a)));
  if(wasDone){base.status="progress";delete base.validatedAt}
  base.updatedAt=Date.now();addHist(base,"merge",{text:t("hMerge",L.map(a=>phList(a).join(",")||"?").join(" + "))});
  db.articles=db.articles.filter(a=>!others.includes(a));return base}
const rpTool=x=>[clean(x.type),clean(x.diameter)?"Ø"+clean(x.diameter):"",clean(x.ra)].filter(Boolean).join(" ");
// the same tool? type and Ø must not disagree when both are written
function rpSame(a,b){const ta=cmpV("type",a.type),tb=cmpV("type",b.type),da=cmpV("diameter",a.diameter),dbb=cmpV("diameter",b.diameter);return!(ta&&tb&&ta!==tb)&&!(da&&dbb&&da!==dbb)}
const NCR_DEF={desc:"auto",op:"auto",ign:"DATE, TIME, HEURE, MCX, NC FILE, MATERIAL, MATIERE, POST"};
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
  const G=L.find(o=>o.u&&/\bG2[01]\b/.test(o.u));return{lines:L,calls,program,hdr,inch:!!G&&/\bG20\b/.test(G.u)}}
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
    w=w.replace(/(^|\s)\d{1,2}\s*(?:FL|FLT|FLUTES?|DENTS?|TEETH)\b/g,"$1").replace(/\s+/g," ").trim();if(d.code)w=w.split(" ").filter(q=>normCode(q)!==d.code).join(" ").trim();if(d.thread)w=(tyE()?typeBase(d.type):w.replace(/\b(?:\d+\/\d+|#?\d+)-\d+\b.*$/,"").replace(/\s+[X\d.\/-]+$/,"").trim())+" "+d.thread;if(w.length>=3&&w.length<=40)d.type=typeName(w)}
  delete d.thread;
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
    const d=dl>=0?ncDescFields(ncLineText(S,dl)):{};if(S.inch)["diameter","ra","ls","oal"].forEach(k=>{const v=String(d[k]||"");if(/^R?\d*\.?\d+$/.test(v))d[k]=(v[0]==="R"?"R":"")+inTxt(v.replace("R",""))});
    const x={t:T,type:d.type||"",diameter:d.diameter||"",ra:d.ra||"",ls:d.ls||"",oal:d.oal||"",z:d.z||"",corrH:"",corrD:"",holder:d.holder||"",code:d.code||""};
    const cc=x.code&&C_(x.code);if(cc){const cf=cribTool(cc);["type","diameter","ra","insert","z","oal"].forEach(k=>{if(!x[k]&&cf[k])x[k]=cf[k]})}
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
function rpPlan(art,progs,mode,keep){const have=realTools(art.tools),byT=new Map();
  have.forEach(x=>{const k=normT(x.t);if(!k)return;const f=ASMF.filter(f=>clean(x[f])).length;const o=byT.get(k);if(!o||f>o.f)byT.set(k,{x,f})});
  const newNames=new Set(progs.map(p=>p.name));const lines=[];
  progs.forEach((p,pi)=>{p.r.seqTools.forEach((y,j)=>{const k=normT(y.t),src=byT.get(k);let line,st;
    if(src&&rpSame(src.x,y)){line=JSON.parse(JSON.stringify(src.x));Object.keys(y).forEach(f=>{if(f==="t"||f==="op")return;if(!clean(line[f])&&clean(y[f]))line[f]=y[f]});st="sheet"}
    else{line={...y};st=src?"conf":"new";if(src)line._was=rpTool(src.x)}
    delete line.asmAuto;delete line.man;delete line.ph;line.op=clean(y.op)||"";if(!line.op)delete line.op;line.prog=p.name;line._j=j;line._pi=pi;line._st=st;lines.push(line)})});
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
const numD=v=>{const q=String(v||"").match(/((?:\d+[\s-]+)?\d+\/\d+|\d*[.,]?\d+)\s*"/);if(q)return inMm(q[1]);const m=String(v||"").replace(",",".").match(/\d+(?:\.\d+)?/);return m?+m[0]:null};
const normR=v=>isIn(v)?"R"+r2(inMm(v)):String(v||"").toUpperCase().replace(/\s+/g,"").replace(",",".").replace(/^R0*(?=\d)/,"R").replace(/(\.\d*?)0+$/,"$1").replace(/\.$/,"");
const normTy=v=>String(v||"").toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
function cribMatches(x){const cat=db.catalog||[];if(!cat.length)return[];const ty=tyKey(x.type),d=numD(x.diameter);if(!ty||d==null)return[];
  const r=normR(x.ra);
  return cat.filter(c=>(numD(c.diameter)===d&&!isIns(c)&&tyKey(c.type)===ty)).map(c=>({c,ex:!!r&&normR(c.ra)===r,sk:+c.stock||0}))
    .sort((a,b)=>(b.ex-a.ex)||((b.sk>0)-(a.sk>0))||(b.sk-a.sk)||String(a.c.code).localeCompare(String(b.c.code),undefined,{numeric:true}))}
const cribIns=x=>{const ty=tyKey(x.type),d=cmpV("diameter",x.diameter),S=new Set();return!clean(x.type)||!clean(x.diameter)?[]:(db.insCut||[]).filter(k=>tyKey(k.type)===ty&&cmpV("diameter",k.diameter)===d&&!S.has(k.c)&&S.add(k.c)).map(k=>({c:C_(k.c),ex:!!clean(x.ra)&&cmpV("ra",k.ra)===cmpV("ra",x.ra),sk:0})).filter(m=>m.c)};
// a tap written with its thread in the Ø box is the tap of that thread
const thrOf=x=>{if(!/^(TARAUD|TAP)$/.test(tyKey(x.type)))return x;const th=trThread(clean(x.diameter).toUpperCase());return th?{...x,type:typeBase(x.type)+" "+th.n.toUpperCase(),diameter:th.n[0]==="M"?String(th.d):inTxt(th.i||String(+(th.d/25.4).toFixed(4)))}:x};
const cribBest=x=>{x=thrOf(x);const L=[...cribIns(x),...cribMatches(x)],E=L.filter(m=>m.ex);return{all:L,best:E.length?E:L}};
