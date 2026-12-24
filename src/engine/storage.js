const NS=DEMODATA?"demo.":"";
const lsGet=k=>{try{return localStorage.getItem(NS+k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(NS+k,v);return true}catch(e){return false}};
const WEBFS=(()=>{
  const W=window;if(typeof W.NL_PORT!=="undefined"||DEMODATA||(W.__QA_ROLE||navigator.webdriver)&&!W.__QA_WEBFS)return null;
  if(!W.__QA_WEBFS&&!("showDirectoryPicker" in W))return null;
  try{if(localStorage.getItem("bs.webmode")==="browser")return null}catch(e){}
  const DBN="brochestuff-folders",idb=()=>new Promise((res,rej)=>{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore("h");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const hget=async k=>{const d=await idb();return new Promise(res=>{const q=d.transaction("h").objectStore("h").get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})};
  const hput=async(k,v)=>{const d=await idb();return new Promise(res=>{const tx=d.transaction("h","readwrite");tx.objectStore("h").put(v,k);tx.oncomplete=()=>res(true);tx.onerror=()=>res(false)})};
  const roots={};let ready=null,files=new Map(),fileN=0,take=!!W.__QA_TAKEOLD;
  // data kept in this browser by the earlier web version (only counted here)
  const oldData=async()=>{let n=0,m=0;try{const raw=localStorage.getItem("toollistmaker.db.v2");if(raw){const d=JSON.parse(raw);n=(d.articles||[]).length;m=(d.machines||[]).length}}catch(e){}
    try{const L=indexedDB.databases?await indexedDB.databases():[{name:"toolmanager"}];if(L.some(x=>x.name==="toolmanager")){const d=await new Promise(res=>{const r=indexedDB.open("toolmanager");r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);r.onupgradeneeded=()=>{try{r.transaction.abort()}catch(e){}}});
      if(d&&d.objectStoreNames.contains("kv")){const raw=await new Promise(res=>{const q=d.transaction("kv").objectStore("kv").get("db");q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)});d.close();if(raw){const x=JSON.parse(raw);if((x.articles||[]).length>=n){n=(x.articles||[]).length;m=(x.machines||[]).length}}}else if(d)d.close()}}catch(e){}
    return n||m?{n,m}:null};
  const ROOT="~",MAIN="~/BrocheStuff";
  const err=(code,m)=>{const e=new Error(m||code);e.code=code;return e};
  // a path → the folder it starts from and the names under it
  const split=p=>{p=String(p).replace(/\\/g,"/").replace(/\/+$/,"");
    if(p===MAIN||p.startsWith(MAIN+"/"))return{h:roots.main,parts:p.slice(MAIN.length).split("/").filter(Boolean)};
    const m=p.match(/^~\/@([a-z0-9]+)(\/.*)?$/i);if(m&&roots[m[1]])return{h:roots[m[1]],parts:(m[2]||"").split("/").filter(Boolean)};
    throw err("NE_FS_NOPATHE","Not found: "+p)};
  const dirAt=async(h,parts,create)=>{for(const n of parts){try{h=await h.getDirectoryHandle(n,{create:!!create})}catch(e){throw err("NE_FS_NOPATHE",e.message)}}return h};
  const parent=async(p,create)=>{const {h,parts}=split(p);if(!parts.length)throw err("NE_FS_NOPATHE","root");return{d:await dirAt(h,parts.slice(0,-1),create),name:parts[parts.length-1]}};
  const fileH=async(p,create)=>{const {d,name}=await parent(p,create);try{return await d.getFileHandle(name,{create:!!create})}catch(e){throw err("NE_FS_FILRDER",e.message)}};
  const write=async(p,data)=>{const fh=await fileH(p,true),w=await fh.createWritable();await w.write(data);await w.close()};
  const fs={
    async readFile(p){return await (await (await fileH(p)).getFile()).text()},
    async readBinaryFile(p){return await (await (await fileH(p)).getFile()).arrayBuffer()},
    async writeFile(p,s){await write(p,String(s))},
    async writeBinaryFile(p,b){await write(p,b)},
    async createDirectory(p){const {d,name}=await parent(p,true);let there=false;try{await d.getDirectoryHandle(name);there=true}catch(e){}if(there)throw err("NE_FS_DIRCRER","exists");await d.getDirectoryHandle(name,{create:true})},
    async readDirectory(p){const {h,parts}=split(p),d=await dirAt(h,parts),out=[];for await(const [n,x] of d.entries())out.push({entry:n,path:p+"/"+n,type:x.kind==="file"?"FILE":"DIRECTORY"});return out},
    async getStats(p){const {h,parts}=split(p);if(!parts.length)return{size:0,isFile:false,isDirectory:true};
      const {d,name}=await parent(p);try{const f=await (await d.getFileHandle(name)).getFile();return{size:f.size,isFile:true,isDirectory:false,createdAt:f.lastModified,modifiedAt:f.lastModified}}catch(e){}
      try{await d.getDirectoryHandle(name);return{size:0,isFile:false,isDirectory:true}}catch(e){}throw err("NE_FS_NOPATHE","Not found: "+p)},
    async remove(p){const {d,name}=await parent(p);try{await d.removeEntry(name,{recursive:true})}catch(e){throw err("NE_FS_REMVERR",e.message)}},
    async copy(a,b){await write(b,await fs.readBinaryFile(a))}
  };
  const showFile=async fh=>{const f=await fh.getFile(),u=URL.createObjectURL(f);if(/\.(pdf|png|jpe?g|txt|json|csv)$/i.test(f.name))W.open(u,"_blank");else{const a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove()}setTimeout(()=>URL.revokeObjectURL(u),60000)};
  const os={
    async getPath(){return ROOT},async getEnv(){return ""},
    async open(p){p=String(p).replace(/^file:\/\/\//,"");const m=p.match(/^~\/@file(\d+)\//);if(m&&files.get(+m[1]))return showFile(files.get(+m[1]));
      try{const st=await fs.getStats(p);if(st.isFile)return showFile(await fileH(p))}catch(e){}throw err("NE_OS_UNLTOEX","folder")},
    async showFolderDialog(){let h;try{h=await W.showDirectoryPicker({id:"brochestuff-data",mode:"readwrite",startIn:roots.main||"documents"})}catch(e){return ""}
      const id="d"+Date.now().toString(36);roots[id]=h;await hput("root:"+id,h);return "~/@"+id},
    async showOpenDialog(){return[]},async showSaveDialog(){return ""},async execCommand(){return{exitCode:1}}
  };
  const N={init(){},events:{on(){}},filesystem:fs,os,app:{async exit(){try{W.close()}catch(e){}},async restartProcess(){location.reload()}}};
  W.NL_PORT=0;W.NL_OS="Web";W.Neutralino=N;
  // saving a sheet: the usual "save as" window of the browser, opening in the data folder
  const saveAs=async(name,blob,kind,start)=>{if(W.showSaveFilePicker){try{const types={pdf:[{description:"PDF",accept:{"application/pdf":[".pdf"]}}],xlsx:[{description:"Excel",accept:{"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":[".xlsx"]}}],csv:[{description:"CSV",accept:{"text/csv":[".csv"]}}],json:[{description:"JSON",accept:{"application/json":[".json"]}}]}[kind];
        let sd=null;try{sd=await dirAt(split(start).h,split(start).parts,true)}catch(e){}
        const fh=await W.showSaveFilePicker({suggestedName:name,...(types?{types}:{}),...(sd?{startIn:sd}:{})}),w=await fh.createWritable();await w.write(blob);await w.close();const n=++fileN;files.set(n,fh);return `~/@file${n}/${fh.name}`}
      catch(e){if(e&&e.name==="AbortError")return null}}
    const p=start+"/"+name;await fs.writeBinaryFile(p,await blob.arrayBuffer());return p};
  // first visit: choose the folder; next visits: one click so the browser lets the page use it again
  const L=()=>{let l="";try{l=localStorage.getItem("toolmanager.lang")||""}catch(e){}return l||(/^en/i.test(navigator.language||"")?"en":"fr")};
  const TX={fr:{t1:"Où garder vos fiches ?",p1:"BrocheStuff range tout dans un dossier de ce PC. Rien ne part sur internet, et vider le navigateur n’y touche pas.",p2:"Choisissez Documents, puis votre dossier BrocheStuff (ou créez-le).",b1:"Choisir le dossier",
      t2:"Vos fiches sont prêtes",p3:n=>`Dossier ${n}. Le navigateur demande votre accord une fois à chaque ouverture.`,b2:"Ouvrir",other:"Autre dossier",no:"Le navigateur n’a pas donné l’accès. Réessayez et choisissez « Autoriser ».",
      has:"Un dossier BrocheStuff existe déjà ? Choisissez-le : tout reprend à partir de lui.",oldT:"Reprendre vos anciennes données ?",oldP:n=>`Ce navigateur contient encore ${n} d’une ancienne version.`,take:"Les reprendre",skip:"Commencer à vide",cnt:o=>`${o.n} fiche${o.n>1?"s":""} et ${o.m} machine${o.m>1?"s":""}`},
    en:{t1:"Where should your sheets live?",p1:"BrocheStuff keeps everything in a folder on this PC. Nothing goes on the internet, and clearing the browser doesn’t touch it.",p2:"Choose Documents, then your BrocheStuff folder (or make it).",b1:"Choose the folder",
      t2:"Your sheets are ready",p3:n=>`Folder ${n}. The browser asks for your OK once each time you open it.`,b2:"Open",other:"Another folder",no:"The browser didn’t allow it. Try again and choose “Allow”.",
      has:"Already have a BrocheStuff folder? Pick it: everything carries on from it.",oldT:"Bring your older data in?",oldP:n=>`This browser still holds ${n} from an earlier version.`,take:"Bring it in",skip:"Start empty",cnt:o=>`${o.n} sheet${o.n>1?"s":""} and ${o.m} machine${o.m>1?"s":""}`}};
  const screen=(html)=>{let o=document.getElementById("wfs");if(!o){o=document.createElement("div");o.id="wfs";document.body.appendChild(o)}o.innerHTML=`<div class="wfsbox"><div class="mark big"></div>${html}</div>`;return o};
  const perm=async(h,ask)=>{try{if((await h.queryPermission({mode:"readwrite"}))==="granted")return true;return ask&&(await h.requestPermission({mode:"readwrite"}))==="granted"}catch(e){return false}};
  const pick=async()=>{const h=await W.showDirectoryPicker({id:"brochestuff",mode:"readwrite",startIn:"documents"});let use=h,has=false,empty=true;
    for await(const [n] of h.entries()){empty=false;if(n==="data.json"||n==="users.json"){has=true;break}}
    if(!has&&!empty&&h.name.toLowerCase()!=="brochestuff")use=await h.getDirectoryHandle("BrocheStuff",{create:true});
    if(use!==h){has=false;for await(const [n] of use.entries())if(n==="data.json"||n==="users.json"){has=true;break}}
    return{use,has}};
  const connect=()=>ready||(ready=(async()=>{
    if(W.__QA_WEBFS&&!W.__QA_PICK){roots.main=await (await navigator.storage.getDirectory()).getDirectoryHandle("BrocheStuff",{create:true});return}
    const extra=async(ask)=>{const d=await idb();const keys=await new Promise(res=>{const q=d.transaction("h").objectStore("h").getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])});
      for(const k of keys)if(String(k).startsWith("root:")){const h=await hget(k);if(h&&await perm(h,ask))roots[String(k).slice(5)]=h}};
    let h=await hget("main");if(h&&await perm(h,false)){roots.main=h;await extra(false);return}
    const T=TX[L()]||TX.fr;
    await new Promise(done=>{
      const first=()=>{const o=screen(`<h1>${T.t1}</h1><p>${T.p1}</p><p class="wfsn">${T.p2}</p><p class="wfsn">${T.has}</p><button class="btn pri big" id="wfs-pick">${T.b1}</button><p class="wfserr" id="wfs-err" hidden></p>`);
        o.querySelector("#wfs-pick").onclick=async()=>{try{const {use:u,has}=await pick();if(!await perm(u,true))throw new Error("perm");roots.main=u;await hput("main",u);
          // a folder with data is simply used as it is; an empty one + older data in this browser: ask
          const old=has?null:await oldData();
          if(!old){o.remove();done();return}
          const q=screen(`<h1>${T.oldT}</h1><p>${T.oldP(T.cnt(old))}</p><button class="btn pri big" id="wfs-take">${T.take}</button><button class="btn big" id="wfs-skip">${T.skip}</button>`);
          q.querySelector("#wfs-take").onclick=()=>{take=true;q.remove();done()};q.querySelector("#wfs-skip").onclick=()=>{take=false;q.remove();done()}}catch(e){if(e&&e.name==="AbortError")return;const x=o.querySelector("#wfs-err");x.textContent=T.no;x.hidden=false}}};
      if(!h){first();return}
      const o=screen(`<h1>${T.t2}</h1><p>${T.p3("<b>"+h.name.replace(/</g,"&lt;")+"</b>")}</p><button class="btn pri big" id="wfs-go">${T.b2}</button><button class="btn big" id="wfs-other">${T.other}</button><p class="wfserr" id="wfs-err" hidden></p>`);
      o.querySelector("#wfs-go").onclick=async()=>{if(await perm(h,true)){roots.main=h;await extra(true);o.remove();done()}else{const x=o.querySelector("#wfs-err");x.textContent=T.no;x.hidden=false}};
      o.querySelector("#wfs-other").onclick=first;
      setTimeout(()=>o.querySelector("#wfs-go").focus(),50)});
  })());
  return{connect,saveAs,name:()=>roots.main?roots.main.name:"",MAIN,takeOld:()=>take,
    // the admin can move the data: the new folder becomes the one this browser opens
    async useAsMain(path){const m=String(path).match(/^~\/@([a-z0-9]+)$/i);if(!m||!roots[m[1]])return false;await hput("main",roots[m[1]]);return true}}
})();
const DESK=typeof window.NL_PORT!=="undefined"&&typeof window.Neutralino!=="undefined";
let DIR="",SEP="\\",LOCAL="";
const desk={
  t:null,pending:false,
  async init(){
    Neutralino.init();
    Neutralino.events.on("windowClose",async()=>{try{commitPending();if(!desk.blocked){desk.pending=true;await desk.flush()}}finally{Neutralino.app.exit()}});
    const docs=await Neutralino.os.getPath("documents");SEP=docs.includes("\\")?"\\":"/";const base=docs.replace(/[\\/]+$/,"");LOCAL=base+SEP+"BrocheStuff";DIR=LOCAL;desk.OLDS=[base+SEP+"ToolManager",base+SEP+"Tool List Maker"];
    for(const d of [LOCAL,LOCAL+SEP+"Sheets"]){try{await Neutralino.filesystem.createDirectory(d)}catch(e){}}
    try{PCNAME=(await Neutralino.os.getEnv("COMPUTERNAME"))||(await Neutralino.os.getEnv("HOSTNAME"))||""}catch(e){}
    // the data folder can be a shared network folder, chosen by the admin (saved for this PC only)
    const st=await deskSettings();if(st.dataDir)DIR=String(st.dataDir).replace(/[\\/]+$/,"");
    for(const d of [DIR,DIR+SEP+"Backups"]){try{await Neutralino.filesystem.createDirectory(d)}catch(e){}}
    try{await Neutralino.filesystem.readDirectory(DIR)}catch(e){desk.unreachable=true}
  },
  async read(f){return JSON.parse(await Neutralino.filesystem.readFile(DIR+SEP+f))},
  // data.json, else the copy before it. A file that is there but can't be read is never overwritten.
  async load(){let there=false;try{await Neutralino.filesystem.getStats(DIR+SEP+"data.json");there=true}catch(e){}
    try{return await desk.read("data.json")}catch(e){}
    try{const d=await desk.read("data.previous.json");desk.usedPrev=there;if(there)try{await Neutralino.filesystem.copy(DIR+SEP+"data.json",DIR+SEP+`data.illisible-${stampOf(new Date())}.json`)}catch(e){}return d}catch(e){}
    if(there){desk.blocked=true;return null}
    for(const o of desk.OLDS){try{return JSON.parse(await Neutralino.filesystem.readFile(o+SEP+"data.json"))}catch(e){}}return null},
  save(){if(!desk.pending)desk.first=Date.now();desk.pending=true;clearTimeout(desk.t);const w=Date.now()-(desk.first||0)>4000?0:(Date.now()-lastType<1500?1200:300);desk.t=setTimeout(desk.flush,w)},
  async flush(){
    if(!desk.pending||desk.blocked)return;
    if(desk.busy){clearTimeout(desk.t);desk.t=setTimeout(desk.flush,200);return}
    desk.pending=false;clearTimeout(desk.t);desk.busy=true;
    const p=DIR+SEP+"data.json",prev=DIR+SEP+"data.previous.json";
    let locked=false;
    try{
      if(1){locked=await deskLock();if(!locked)desk.nolock=(desk.nolock||0)+1}
      // another PC saved since we last read the file: merge its changes with ours first
      if(desk.stamp){let st=null;try{st=await deskStat()}catch(e){}
        if(st&&st!==desk.stamp){try{const th=JSON.parse(await Neutralino.filesystem.readFile(p));if(th&&Array.isArray(th.machines)){deskAdopt(th);desk.adopts=(desk.adopts||0)+1}}catch(e){desk.readFail=(desk.readFail||0)+1}}}
      if(!desk.prevAt||Date.now()-desk.prevAt>120000){desk.prevAt=Date.now();try{await Neutralino.filesystem.remove(prev)}catch(e){}
      try{await Neutralino.filesystem.copy(p,prev)}catch(e){}}
      // what is written is exactly what becomes the new base (changes made while saving go out with the next save)
      const snap=JSON.stringify(db);await Neutralino.filesystem.writeFile(p,snap.slice(0,-1)+(snap.length>2?",":"")+JSON.stringify({logo,lang:LANG}).slice(1));
      const rev=DEVID+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      if(1){try{await Neutralino.filesystem.writeFile(DIR+SEP+"data.rev",rev)}catch(e){}}
      desk.base=snap;desk.logoDirty=false;saveMark("ok");try{autoPdfScan()}catch(e){}desk.stamp=rev;desk.gen=(desk.gen||0)+1;
    }catch(e){desk.pending=true;toast(L("Impossible d’enregistrer dans le dossier : ","Can’t save in the folder: ")+(e.message||e.code||e))}
    finally{if(locked)await deskUnlock();desk.busy=false}
  },
  // one full copy a day, the last 30 kept
  async dailyBackup(){const d=new Date(),dir=DIR+SEP+"Backups",f=dir+SEP+`backup-${stampOf(d)}.json`;try{await Neutralino.filesystem.getStats(f);return}catch(e){}
    if(!db.articles.length&&!db.machines.length)return;try{await Neutralino.filesystem.writeFile(f,backupText());db.lastBackup=Date.now();
      const Ls=(await Neutralino.filesystem.readDirectory(dir)).map(x=>x.entry).filter(x=>/^backup-\d{4}-\d\d-\d\d\.json$/.test(x)).sort();for(const old of Ls.slice(0,-30)){try{await Neutralino.filesystem.remove(dir+SEP+old)}catch(e){}}}catch(e){console.error(e)}},
  async saveAs(name,blob,kind){
    if(WEBFS)return WEBFS.saveAs(name,blob,kind,kind==="pdf"||kind==="xlsx"?LOCAL+SEP+"Sheets":kind==="csv"?LOCAL:DIR+SEP+"Backups");
    const pdf=kind==="pdf",csv=kind==="csv",xl=kind==="xlsx",def=pdf||xl?LOCAL+SEP+"Sheets"+SEP+name:csv?LOCAL+SEP+name:DIR+SEP+"Backups"+SEP+name;
    if(pdf||xl){try{await Neutralino.filesystem.createDirectory(LOCAL+SEP+"Sheets")}catch(e){}}
    let path=await Neutralino.os.showSaveDialog(L("Enregistrer","Save"),{defaultPath:def,filters:[pdf?{name:"PDF",extensions:["pdf"]}:xl?{name:"Excel",extensions:["xlsx"]}:csv?{name:"CSV",extensions:["csv"]}:{name:"BrocheStuff",extensions:["json"]}]});
    if(!path)return null;
    if(!new RegExp("\\."+kind+"$","i").test(path))path+="."+kind;
    await Neutralino.filesystem.writeBinaryFile(path,await blob.arrayBuffer());
    return path;
  }
};
const STOREKEY="toolmanager.store";
let STORE=lsGet(STOREKEY)==="idb"?"idb":"ls",saveT=null,DIRTY=false;
const IDB={p:null,open(){return this.p||(this.p=new Promise((res,rej)=>{let r;try{r=indexedDB.open(NS?"toolmanager-demo":"toolmanager",2)}catch(e){return rej(e)}
    r.onupgradeneeded=()=>{const d=r.result;["kv","photos","snaps"].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async tx(store,mode,fn){const d=await this.open();return new Promise((res,rej)=>{const x=d.transaction(store,mode),st=x.objectStore(store);let out;const rq=fn(st);if(rq)rq.onsuccess=()=>{out=rq.result};x.oncomplete=()=>res(out);x.onerror=()=>rej(x.error);x.onabort=()=>rej(x.error)})},
  get(st,k){return this.tx(st,"readonly",o=>o.get(k))},put(st,k,v){return this.tx(st,"readwrite",o=>o.put(v,k))},del(st,k){return this.tx(st,"readwrite",o=>o.delete(k))},
  async all(st){const d=await this.open();return new Promise((res,rej)=>{const x=d.transaction(st,"readonly"),m=new Map(),rq=x.objectStore(st).openCursor();rq.onsuccess=()=>{const c=rq.result;if(c){m.set(c.key,c.value);c.continue()}};x.oncomplete=()=>res(m);x.onerror=()=>rej(x.error)})}};
// every save writes a new random revision next to the data (data.rev): a tiny file the other PCs check
const DEVID=Math.random().toString(36).slice(2)+Date.now().toString(36), sleep_=ms=>new Promise(r=>setTimeout(r,ms));
async function deskStat(){try{const r=(await Neutralino.filesystem.readFile(DIR+SEP+"data.rev")).trim();if(r)return r}catch(e){}const s=await Neutralino.filesystem.getStats(DIR+SEP+"data.json");return "m"+s.modifiedAt+"|"+s.size}
// one PC writes at a time: creating a folder is atomic (only one PC can create it), even on a network share.
// A lock left by a crash is removed after waiting 12 s.
async function deskLock(){const f=DIR+SEP+"data.lock";const t0=Date.now();
  for(let i=0;i<200;i++){try{await Neutralino.filesystem.createDirectory(f);return true}catch(e){}
    if(Date.now()-t0>12000){try{await Neutralino.filesystem.remove(f)}catch(e){}}
    await sleep_(60+Math.random()*120)}return false}
async function deskUnlock(){try{await Neutralino.filesystem.remove(DIR+SEP+"data.lock")}catch(e){}}
const AP={q:new Set(),t:null,busy:false,seen:new Map(),sig:new Map(),ready:false};
const AP_ROOT="Fiches outils";
const apOn=()=>DESK&&!(db.autoPdf&&db.autoPdf.off);
const apRoot=()=>DIR+SEP+AP_ROOT;
function apFolderName(a){const r=a.article||{};return apSafe([clean(r.number),clean(r.designation),clean(r.reference)].filter(Boolean).join(" - ")).slice(0,120)}
const apSig=a=>J_({a:a.article,t:a.tools,s:a.status,v:a.validated||null,l:a.layout||"",d:a.layoutData||null,m:a.machineId,h:(a.history||[]).length,ly:J_(cfgOf(a)),ds:designOf(a),lg:LANG});
// what changed since the last look (the articles already there when the program opened are not rewritten)
function autoPdfScan(){if(!apOn())return;
  if(!AP.ready){db.articles.forEach(a=>AP.seen.set(a.id,a.updatedAt||0));AP.ready=true;return}
  db.articles.forEach(a=>{const u=a.updatedAt||0;if((AP.seen.get(a.id)||0)<u){AP.seen.set(a.id,u);if(clean(a.article&&a.article.number))AP.q.add(a.id)}});
  if(AP.q.size){clearTimeout(AP.t);AP.t=setTimeout(autoPdfRun,3000)}}
async function autoPdfRun(){if(AP.busy){clearTimeout(AP.t);AP.t=setTimeout(autoPdfRun,1500);return}
  // never while someone is typing: wait for a pause
  if(Date.now()-lastType<2500){clearTimeout(AP.t);AP.t=setTimeout(autoPdfRun,2000);return}
  AP.busy=true;
  try{for(const id of [...AP.q]){AP.q.delete(id);const a=A(id);if(!a||!clean(a.article&&a.article.number))continue;const sg=apSig(a);if(AP.sig.get(id)===sg)continue;
      try{await autoPdfWrite(a);AP.sig.set(id,sg)}catch(e){console.error(e);AP.err=(AP.err||0)+1}await sleep_(40)}}
  finally{AP.busy=false;if(AP.q.size){clearTimeout(AP.t);AP.t=setTimeout(autoPdfRun,800)}}}
// the article's folder: found by its number (renamed when the designation or reference change)
async function apFolder(a){const root=apRoot(),want=apFolderName(a),num=apSafe(clean(a.article.number));
  try{await Neutralino.filesystem.createDirectory(root)}catch(e){}
  let list=[];try{list=(await Neutralino.filesystem.readDirectory(root)).filter(x=>x.type==="DIRECTORY").map(x=>x.entry)}catch(e){}
  if(list.includes(want))return root+SEP+want;
  const old=list.find(n=>n===num||n.startsWith(num+" - "));
  if(old){try{await apMove(root+SEP+old,root+SEP+want);return root+SEP+want}catch(e){return root+SEP+old}}
  try{await Neutralino.filesystem.createDirectory(root+SEP+want)}catch(e){}return root+SEP+want}
async function apMove(from,to){if(!WEBFS&&Neutralino.filesystem.move){try{await Neutralino.filesystem.move(from,to);return}catch(e){}}
  const cp=async(a,b)=>{try{await Neutralino.filesystem.createDirectory(b)}catch(e){}for(const x of await Neutralino.filesystem.readDirectory(a)){if(x.type==="DIRECTORY")await cp(a+SEP+x.entry,b+SEP+x.entry);else await Neutralino.filesystem.copy(a+SEP+x.entry,b+SEP+x.entry)}};
  await cp(from,to);await Neutralino.filesystem.remove(from)}
async function autoPdfWrite(a){const dir=await apFolder(a),f=dir+SEP+fileName(a,"pdf");
  await Neutralino.filesystem.writeBinaryFile(f,sheetPDF(a).output("arraybuffer"));AP.last={id:a.id,path:f,ts:Date.now()};return f}
// admin: make the folders for every article now
async function autoPdfAll(btn){if(!apOn())return;const L=db.articles.filter(a=>clean(a.article&&a.article.number));let n=0;
  for(const a of L){try{await autoPdfWrite(a);AP.sig.set(a.id,apSig(a));n++}catch(e){}if(btn&&n%5===0){btn.textContent=`${n} / ${L.length}`;await sleep_(0)}}
  return n}
async function deskSettings(){try{return JSON.parse(await Neutralino.filesystem.readFile(LOCAL+SEP+"settings.json"))||{}}catch(e){return{}}}
async function deskSettingsSave(s){await Neutralino.filesystem.writeFile(LOCAL+SEP+"settings.json",JSON.stringify(s,null,1))}
async function canWrite(dir){const f=dir+SEP+".brochestuff-test";try{await Neutralino.filesystem.writeFile(f,"ok");await Neutralino.filesystem.remove(f);return true}catch(e){return false}}
const appDir=()=>{let p=String(window.NL_PATH||".");if(!/^([a-zA-Z]:)?[\\/]/.test(p)){const c=String(window.NL_CWD||"").replace(/[\\/]+$/,"");p=p==="."||!p?c:c+SEP+p.replace(/^\.[\\/]/,"")}return p.replace(/[\\/]+$/,"")};
async function updRead(path){const buf=await Neutralino.filesystem.readBinaryFile(path);const u8=new Uint8Array(buf);
  let txt="";const step=32768;for(let i=0;i<u8.length;i+=step)txt+=String.fromCharCode.apply(null,u8.subarray(i,Math.min(u8.length,i+step)));
  const m=txt.match(/"applicationId"\s*:\s*"app\.brochestuff"[\s\S]{0,400}?"version"\s*:\s*"(\d+\.\d+\.\d+)"/)||txt.match(/"version"\s*:\s*"(\d+\.\d+\.\d+)"[\s\S]{0,400}?"applicationId"\s*:\s*"app\.brochestuff"/);
  if(!m||!/index\.html/.test(txt))return null;return{ver:m[1],buf}}
async function updList(){const out=[];try{for(const e of await Neutralino.filesystem.readDirectory(DIR+SEP+"Updates")){const n=e.entry||e.path||"";const v=verOfName(n);if(v&&e.type!=="DIRECTORY")out.push({path:DIR+SEP+"Updates"+SEP+n,name:n,ver:v})}}catch(e){}
  return out.sort((a,b)=>verNum(b.ver)-verNum(a.ver))}
async function updRelaunch(){
  if(String(window.NL_OS||"")!=="Windows")return false;
  const bs=x=>String(x||"").replace(/\//g,"\\"),dir=bs(appDir()),a0=bs((window.NL_ARGS||[])[0]);
  const exe=/^[a-zA-Z]:\\.*\.exe$/i.test(a0)?a0:dir+"\\BrocheStuff.exe";
  try{await Neutralino.os.execCommand(`cmd /c ping -n 3 127.0.0.1 >nul & start "" /D "${dir}" "${exe}"`,{background:true,cwd:dir})}catch(e){return false}
  try{await Neutralino.app.exit()}catch(e){}return true}
