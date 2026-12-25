/* ---------- the Excel of the new design: drawn from the same cells as the PDF ---------- */
const XN_SANS="Segoe UI",XN_SEMI="Segoe UI Semibold";
function sheetModelNew(art){
  const a=art.article||{},data=xlData(art),doc=makePDFNew(data),B=doc.bsNew,{P,CW,X0,X1}=B,{S:LB,O,cols,info}=P,done=art.status==="done";
  const COL={ink:"141416",mid:"3E3E44",soft:"5C5C62",hair:"8C8C92",red:"A5141A",green:"125C36",blue:"174696",white:"FFFFFF",tint:"FBF3F2",band:"F1EAE9"};
  const F=(sz,w,c)=>({n:w>=5&&w<7?XN_SEMI:XN_SANS,sz:Math.round(sz*10)/10,b:w===7||w==="d",c:COL[c]||c||COL.ink});
  const hair=["thin",COL.hair],black=["medium",COL.ink],thin=["thin",COL.ink],rule=["medium",COL.red],S={},st=(k,o)=>{if(!S[k])S[k]=o;return k},rows=[],merges=[],R={};let r=0;
  const row=h=>{r++;R[r]={r,ht:mmH(h),cells:[]};rows.push(R[r]);return r},put=(rr,c,s,v)=>{const x=v&&v.runs?{c,s,runs:v.runs}:{c,s,v:v==null?"":String(v)};R[rr].cells=R[rr].cells.filter(q=>q.c!==c);R[rr].cells.push(x)};
  const box=(r0,c0,r1,c1,s,v)=>{for(let q=r0;q<=r1;q++)for(let c=c0;c<=c1;c++)put(q,c,s,q===r0&&c===c0?v:"");if(r1>r0||c1>c0)merges.push([r0,c0,r1,c1])};
  // the columns of the table, plus the edges the header and the bottom need
  const XS=[];{let x=X0;CW.forEach(w=>{XS.push(x);x+=w});XS.push(x)}
  const E=[...XS],addE=(e,tol)=>{if(e>X0+1&&e<X1-1&&!E.some(v=>Math.abs(v-e)<tol))E.push(e)},T0=1;
  const IT=info.reduce((n,c)=>n+c[2],0),ib=[];{let x=X0;info.forEach((c,i)=>{x+=B.infoW?B.infoW[i]:(X1-X0)*c[2]/IT;ib.push(x)})}
  const SG=[[LB.prep,"preparedBy","prep",38],[LB.appr,"approvedBy","appr",38],[LB.date,"date","date",26]].filter(s=>O[s[2]]),SW=SG.reduce((n,s)=>n+s[3],0);
  const sgx=[];{let x=X1-SW;SG.forEach(g=>{sgx.push(x);x+=g[3]})}
  addE(X1-18,1.6);[X1-67,...ib,...sgx].forEach(e=>addE(e,3.4));E.sort((p,q)=>p-q);
  const at=x=>{let b=0,d=1e9;E.forEach((v,i)=>{const dd=Math.abs(v-x);if(dd<d){d=dd;b=i}});return b},sp=(x0,x1)=>{const i=at(x0),j=Math.max(i+1,at(x1));return[T0+i,T0+j-1]};
  const Wmm=[X0,...E.slice(1).map((v,i)=>v-E[i])],LAST=T0+E.length-2,TC=XS.slice(0,-1).map((x,i)=>sp(x,XS[i+1]));
  // header
  row(9.5);const r2=row(6.4);row(3.6);const r4=row(10),r5=row(6.2),r6=row(2);row(2.6);
  const [ix0,ix1]=sp(X1-18,X1),TX=T0+at(X1-(O.draw?67:18))-1;
  const lgw=O.logo&&logo&&B.logo?B.logo[2]:0,lx=E.findIndex(v=>v>=X0+lgw+1.5),lc=lgw?Math.min(LAST-3,T0+(lx<0?0:lx)):T0;
  box(r2,lc,r2,Math.max(lc,Math.min(TX,ix0-1)),st("doc",{f:F(9.4,6,"mid"),h:"left",v:"center"}),LB.doc);
  const [p0]=sp(X1-62,X1);if(p0>TX||p0>lc)box(r2,Math.max(p0,TX+1),r2,LAST,st("pill",{f:F(8,7,done?"green":"red"),h:"right",v:"center"}),done?["✓ "+LB.ok,P.stamp.ts?when(P.stamp.ts):"",P.stamp.who].filter(Boolean).join("  ·  "):"○ "+LB.no);
  const num=pnClean(clean(a.number)||"–");box(r4,T0,r4,Math.max(T0,TX),st("num",{f:F(num.length>14?16:num.length>10?19:23,"d","ink"),h:"left",v:"center"}),num);
  box(r5,T0,r5,Math.max(T0,TX),st("des",{f:F(clean(a.designation).length>45?8.2:10,5,"mid"),h:"left",v:"center",wrap:1}),clean(a.designation));
  box(r4,ix0,r6,ix1,st("ix",{f:F(19,"d","white"),fill:COL.red,h:"center",v:"center",wrap:1}),{runs:[[LB.ix,F(7,6,"white")],["\n"+(clean(a.index)||"–"),F(19,"d","white")]]});
  if(info.length){const ri=row(12);info.forEach((c,i)=>{const [c0,c1]=sp(i?ib[i-1]:X0,ib[i]),v=pnClean(clean(data.article[c[1]]));box(ri,c0,ri,c1,st("inf",{f:F(9.6,7,"ink"),fill:COL.tint,bd:{l:thin,r:thin,t:thin,b:thin},h:"left",v:"center",wrap:1,ind:1}),{runs:[[c[0],F(7.2,4,"mid")],["\n"+(v||" "),F(v.length>24?7.8:8.8,7,"ink")]]})});for(let c=T0;c<=LAST;c++)if(!R[ri].cells.some(q=>q.c===c))put(ri,c,"inf","")}
  row(3);
  // the table
  const HR=row(7);cols.forEach((k,i)=>box(HR,TC[i][0],HR,TC[i][1],st("th"+(P.center(k)?"c":""),{f:F(7.6,6,"mid"),bd:{b:rule},h:P.center(k)?"center":"left",v:"bottom",wrap:1}),P.label(k)));
  // a cell border cannot hold text: the phase gets a slim band, less than half a row
  const band=v=>{const q=row(4.2);box(q,T0,q,LAST,st("phb",{f:F(7.6,7,"red"),fill:COL.tint,bd:{t:rule,b:hair},h:"left",v:"center"}),{runs:v.flatMap((p,i)=>[[(i?"     ":"")+p.l,F(7.6,7,"red")],[p.also.length?"   + "+p.also.join(", "):"",F(7.2,5,"ink")]]).filter(x=>x[0])})};
  const nR=B.rows.length;B.rows.forEach((q,i)=>{if(q.x._ph)band(q.x._ph);const rr=row(q.h),last=i===nR-1,z=O.zebra&&i%2;cols.forEach((k,ci)=>{const wb=q.c[ci]&&q.c[ci][0]&&q.c[ci][0][0]&&q.c[ci][0][0].box,s=st("td"+(P.center(k)||k==="chk"?"c":"")+(last?"l":"")+(z?"z":"")+(wb?"w":""),{f:F(9,5,"ink"),fill:z?COL.band:undefined,bd:wb?{l:thin,r:thin,t:thin,b:last?black:thin}:{b:last?black:hair},h:P.center(k)||k==="chk"?"center":"left",v:"center",wrap:1});
      if(k==="chk"){box(rr,TC[ci][0],rr,TC[ci][1],s,q.x._total?"":Array(O.chk>1?2:1).fill("☐").join("   "));return}
      const Ls=q.c[ci],runs=[];Ls.forEach((ln,n)=>ln.forEach((u,m)=>{if(u.s||n)runs.push([(n&&!m?"\n":"")+u.s,F(u.z*.97,u.w,u.c)])}));box(rr,TC[ci][0],rr,TC[ci][1],s,runs.length?{runs}:"")});if(q.x._phE)band(q.x._phE)});
  if(!nR)for(let b=0;b<8;b++){const rr=row(10);cols.forEach((k,ci)=>box(rr,TC[ci][0],rr,TC[ci][1],st("td",{f:F(9,5,"ink"),bd:{b:hair},h:"left",v:"center",wrap:1}),""))}
  for(let b=0;b<(nR?O.blank:0);b++){const rr=row(10);cols.forEach((k,ci)=>box(rr,TC[ci][0],rr,TC[ci][1],st("td",{f:F(9,5,"ink"),bd:{b:hair},h:"left",v:"center",wrap:1}),""))}
  // the bottom
  const any=O.notes||SG.length||P.revs.length;if(any)row(3);
  if(P.revs.length){const h=row(5);box(h,T0,h,LAST,st("rh",{f:F(7.6,6,"ink"),bd:{b:hair},h:"left",v:"center"}),LB.revs);P.revs.forEach(v=>{const q=row(5.4);box(q,T0,q,LAST,st("rv",{f:F(7.8,5,"ink"),bd:{b:hair},h:"left",v:"center",wrap:1}),{runs:[[(v.ix||"–")+"   ",F(8.4,7,"ink")],[(v.d||"")+"   ",F(7.6,5,"mid")],[v.why||"–",F(7.8,5,"ink")],[v.who?"   "+v.who:"",F(7.6,5,"mid")]].filter(x=>x[0])})});row(3)}
  if(O.notes||SG.length){const nt=String(a.notes||""),nl=nt.split("\n").reduce((n,s)=>n+Math.max(1,Math.ceil(s.length/Math.max(30,(X1-X0-SW)/1.75))),0),q=row(Math.max(12,7+nl*4.2)),[n0,n1]=[T0,SG.length?Math.max(T0,T0+at(sgx[0])-1):LAST];
    if(O.notes)box(q,n0,q,n1,st("nt",{f:F(9,5,"ink"),bd:{l:thin,r:thin,t:thin,b:thin},h:"left",v:"top",wrap:1,ind:1}),{runs:[[LB.notes,F(7.2,4,"mid")],["\n"+(clean(nt)||" "),F(9,5,"ink")]]});
    SG.forEach((g,i)=>{const [c0,c1]=sp(sgx[i],sgx[i]+g[3]);if(i&&c0<=sp(sgx[i-1],sgx[i-1]+SG[i-1][3])[1])return;box(q,c0,q,c1,st("sg",{f:F(9.4,6,"ink"),bd:{l:thin,r:thin,t:thin,b:thin},h:"left",v:"top",wrap:1,ind:1}),{runs:[[g[0],F(7.2,4,"mid")],["\n"+(clean(a[g[1]])||" "),F(9.4,7,"ink")]]})})}
  const images=[],cuts={};if(B.logo){cuts.logo=B.logo;images.push({key:"logo",row:1,col:T0,offX:0,offY:0,wmm:B.logo[2],hmm:B.logo[3]})}
  if(O.draw&&B.draw){cuts.draw=B.draw;const c=TX+1;images.push({key:"draw",row:3,col:Math.min(c,LAST),offX:Math.max(0,B.draw[0]-(X0+E.slice(1,c-T0+1).reduce((n,v,i)=>n+v-E[i],0))),offY:1,wmm:B.draw[2],hmm:B.draw[3]})}
  return{S,rows,merges,HR,last:r,W:Wmm.map(mmW),Wmm,L:XL_L,images,cuts,neu:1,freeze:HR,page:{l:0,r:.39,t:0,b:.32,h:0,f:.12,foot:[O.printed?`&L&"${XN_SANS},Regular"&7&K3E3E44${LB.printed} &D &T`:"",`&R&"${XN_SANS},Regular"&7&K3E3E44&P / &N`].join("")}}}
// the pictures (logo, drawing) come out of the PDF itself
const XN_CACHE=new Map();
async function xlImagesNew(art,md){const lg=cfgXlOf(art).opt.lang,key=[lg||LANG,logo?(logo.data||"").length:0,JSON.stringify(md.cuts)].join("|");if(XN_CACHE.has(key))return XN_CACHE.get(key);const out={};
  if(!Object.keys(md.cuts).length)return out;try{const pdf=await pdfOpen({data:new Uint8Array(inLang(lg,()=>makePDFNew(xlData(art))).output("arraybuffer"))}),pg=await pdf.getPage(1),PX=8;
    for(const [k,[x,y,w,h]] of Object.entries(md.cuts)){const cv=document.createElement("canvas");cv.width=Math.ceil(w*PX);cv.height=Math.ceil(h*PX);const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.translate(-x*PX,-y*PX);await pg.render({canvasContext:g,viewport:pg.getViewport({scale:PX*25.4/72})}).promise;
      out[k]=await new Promise(res=>cv.toBlob(b=>b.arrayBuffer().then(q=>res({bytes:new Uint8Array(q),url:cv.toDataURL("image/png")})),"image/png"))}pdf.destroy();XN_CACHE.set(key,out)}catch(e){console.error(e)}return out}
// one entry for both designs
const modelOf=art=>inLang(cfgXlOf(art).opt.lang,()=>designXOf(art)==="original"?sheetModel(art):sheetModelNew(art));
const imagesOf=(art,md)=>md.neu?xlImagesNew(art,md):xlImages(art,md);
async function sheetXLSX(art){const md=modelOf(art),imgs=await imagesOf(art,md),nm=inLang(cfgXlOf(art).opt.lang,()=>L("Fiche outils","Tool list"));
  return bookXLSX([{name:nm,title:`${nm} ${clean(art.article&&art.article.number)}`.trim(),md,imgs},{name:XL_RAW,md:rawModel(art),hidden:true}],0)}
async function indexBook(art){const {L:V,parts}=indexBookParts(art);for(const p of parts)if(p.va)p.imgs=await imagesOf(p.va,p.md);return bookXLSX(parts,V.length-1)}
