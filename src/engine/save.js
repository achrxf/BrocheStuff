/* ---------- loading, saving, copies ---------- */
const dbText=()=>{const s=JSON.stringify(db);return s.slice(0,-1)+(s.length>2?",":"")+JSON.stringify({logo,lang:LANG}).slice(1)};
const backupText=()=>JSON.stringify({app:"brochestuff",version:4,appVersion:APP_VER,savedAt:new Date().toISOString(),...db,logo,lang:LANG});
function dbTake(d){const {logo:lg,lang,savedAt,app,version,appVersion,...rest}=d;db={lastBackup:0,...rest};if(lg!==undefined)logo=lg||null;if(!LANG&&lang)LANG=lang}
async function loadDB(){
  if(DESK){const d=await desk.load();if(desk.blocked)return;
    if(d&&Array.isArray(d.machines)){dbTake(d);ensureDB();desk.base=JSON.stringify(db);try{desk.stamp=await deskStat()}catch(e){desk.stamp=null}}
    else if(!(WEBFS&&!WEBFS.takeOld())){// data kept in the browser by an earlier version
      try{const d2=JSON.parse(lsGet(DBKEY)||"null");if(d2&&Array.isArray(d2.machines))db={lastBackup:0,...d2}}catch(e){}
      if(WEBFS&&!db.machines.length)try{const d3=JSON.parse(await IDB.get("kv","db").catch(()=>null)||"null");if(d3&&Array.isArray(d3.machines))db={lastBackup:0,...d3}}catch(e){}
      try{logo=JSON.parse(lsGet(LOGOKEY)||"null")}catch(e){}desk.logoDirty=true}
    ensureDB();return}
  if(DEMODATA&&!lsGet(DBKEY)&&STORE!=="idb"){const dt=Date.now()-(DEMODATA.builtAt||Date.now());dbTake(JSON.parse(JSON.stringify(DEMODATA).replace(/([:,])(1[67]\d{11})(?=[,}\]])/g,(m,a,n)=>a+(+n+dt))))}
  else{try{const raw=STORE==="idb"?await IDB.get("kv","db").catch(()=>null):lsGet(DBKEY),d=JSON.parse(raw||"null");if(d&&Array.isArray(d.machines))db={lastBackup:0,...d}}catch(e){}
    try{logo=JSON.parse(lsGet(LOGOKEY)||"null")}catch(e){}}
  ensureDB()}
// first start of version 3: a full copy of the data as it was, before anything is written
async function v3Once(){if(db.v3)return;const had=db.articles.length||db.machines.length;let ok=!had;
  if(had){if(DESK)try{const dir=DIR+SEP+"Backups";try{await Neutralino.filesystem.createDirectory(dir)}catch(e){}await Neutralino.filesystem.writeFile(dir+SEP+`avant-3.0-${stampOf(new Date())}.json`,backupText());ok=true}catch(e){console.error(e)}
    else try{await IDB.put("snaps",Date.now(),{ts:Date.now(),v:"avant-3.0",json:backupText()});ok=true}catch(e){}}
  if(!ok)return;db.v3=1;if(!db.me){const C=new Map();db.articles.forEach(a=>{const w=clean((a.article||{}).preparedBy);if(w)C.set(w,(C.get(w)||0)+1)});const top=[...C].sort((a,b)=>b[1]-a[1])[0];if(top)db.me=top[0]}saveDB();return had}
// first start of version 4: a copy, then the column layouts become templates
async function v4Once(){if(db.v4||desk.blocked)return;if(db.v3&&(db.articles.length||db.machines.length||db.catalog.length))try{if(DESK)await Neutralino.filesystem.writeFile(DIR+SEP+"Backups"+SEP+`avant-4.0-${stampOf(new Date())}.json`,backupText());else await IDB.put("snaps",Date.now(),{ts:Date.now(),v:"avant-4.0",json:backupText()})}catch(e){console.error(e)}tplMigrate();db.v4=1;saveDB()}
let saveAtT=null;function saveMark(k){clearTimeout(saveAtT);const E=$$(".savest");E.forEach(el=>{el.dataset.k=k;el.textContent=k==="ok"?L("Enregistré","Saved"):k==="bad"?L("Pas enregistré","Not saved"):""});if(k==="ok")saveAtT=setTimeout(()=>$$(".savest").forEach(el=>{el.dataset.k="idle"}),1800)}
function saveDB(){if(desk.blocked)return;ensureDB();DIRTY=true;if(DESK){desk.save();return}clearTimeout(saveT);saveT=setTimeout(saveNow,300)}
function saveNow(){clearTimeout(saveT);saveT=null;if(DESK){desk.save();return}const str=JSON.stringify(db);lsSet(LOGOKEY,JSON.stringify(logo));
  if(STORE==="ls"){canStore=lsSet(DBKEY,str);if(canStore){saveMark("ok");return}}
  IDB.put("kv","db",str).then(()=>{if(STORE!=="idb"){STORE="idb";lsSet(STOREKEY,"idb");try{localStorage.removeItem(NS+DBKEY)}catch(e){}}canStore=true;saveMark("ok")}).catch(()=>{canStore=false;saveMark("bad");toast(L("Enregistrement impossible : le navigateur est plein. Faites une sauvegarde maintenant.","Can’t save: the browser is full. Make a backup now."))})}
addEventListener("pagehide",()=>{if(saveT)saveNow()});document.addEventListener("visibilitychange",()=>{if(document.hidden){commitPending();if(saveT)saveNow();if(DESK&&desk.pending)desk.flush()}});

/* another window or PC wrote in the same folder: both sides are combined */
function deskAdopt(theirs){const {logo:lg,lang,savedAt,...rest}=theirs;let base={};try{base=JSON.parse(desk.base||"{}")}catch(e){}
  const mg=merge3db(base,db,rest);for(const k of Object.keys(db))if(!(k in mg))delete db[k];Object.assign(db,mg);if(!desk.logoDirty&&lg!==undefined)logo=lg||null;ensureDB();if(cur){const n=A(cur.id);if(n)cur=n}}
async function deskPoll(){if(!DESK||desk.busy||desk.pending||desk.blocked||!desk.stamp||Date.now()-lastType<5000||document.querySelector(".cellin,.sheetwin"))return;const gen=desk.gen;let st;try{st=await deskStat()}catch(e){return}if(st===desk.stamp)return;
  let th;try{th=JSON.parse(await Neutralino.filesystem.readFile(DIR+SEP+"data.json"))}catch(e){return}if(!th||!Array.isArray(th.machines)||desk.busy||desk.pending||desk.gen!==gen)return;
  deskAdopt(th);desk.base=J_(db);desk.stamp=st;render();toast(L("Mis à jour depuis le dossier","Updated from the folder"))}

/* a copy every 5 minutes when something changed (the last 24 are kept) */
async function takeSnapshot(force){if(!DIRTY&&!force||desk.blocked)return;DIRTY=false;const ts=Date.now();try{
    if(DESK){const dir=DIR+SEP+"Backups"+SEP+"auto";try{await Neutralino.filesystem.createDirectory(dir)}catch(e){}const d=new Date(ts),p=n=>String(n).padStart(2,"0");
      await Neutralino.filesystem.writeFile(dir+SEP+`auto-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`,backupText());
      const Ls=(await Neutralino.filesystem.readDirectory(dir)).map(e=>e.entry).filter(n=>/^auto-\d{8}-\d{4}\.json$/.test(n)).sort();for(const o of Ls.slice(0,-24)){try{await Neutralino.filesystem.remove(dir+SEP+o)}catch(e){}}}
    else{await IDB.put("snaps",ts,{ts,json:backupText()});const m=await IDB.all("snaps"),all=[...m.keys()].filter(k=>!(m.get(k)||{}).v).sort((a,b)=>a-b);for(const k of all.slice(0,-24))await IDB.del("snaps",k)}}catch(e){console.error("copy",e);DIRTY=true}}
async function listSnapshots(){if(DESK){const out=[];const rd=async(dir,re,f)=>{try{(await Neutralino.filesystem.readDirectory(dir)).map(e=>e.entry).forEach(n=>{const m=n.match(re);if(m)out.push({id:dir+SEP+n,...f(m)})})}catch(e){}};
    await rd(DIR+SEP+"Backups"+SEP+"auto",/^auto-(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)\.json$/,m=>({ts:+new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]),k:"auto"}));
    await rd(DIR+SEP+"Backups",/^backup-(\d{4})-(\d\d)-(\d\d)\.json$/,m=>({ts:+new Date(+m[1],m[2]-1,+m[3]),k:"day"}));
    await rd(DIR+SEP+"Backups",/^avant-([34])\.0-(\d{4})-(\d\d)-(\d\d)\.json$/,m=>({ts:+new Date(+m[2],m[3]-1,+m[4]),k:m[1]==="3"?"v2":"v3"}));await rd(DIR+SEP+"Backups",/^avant-zero-(\d{4})-(\d\d)-(\d\d)-(\d\d)(\d\d)(?:\d\d)?\.json$/,m=>({ts:+new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]),k:"zero"}));return out.sort((a,b)=>b.ts-a.ts)}
  try{const m=await IDB.all("snaps");return[...m.values()].sort((a,b)=>b.ts-a.ts).map(s=>({id:s.ts,ts:s.ts,k:s.v==="avant-zero"?"zero":s.v==="avant-4.0"?"v3":s.v?"v2":"auto"}))}catch(e){return[]}}
// start again: a full copy is written, read back and compared; only then the chosen parts are emptied. Returns where the copy is, or null and nothing changed.
const ZERO={sheets:["articles","trash","artNotes","artTimes"],parts:["parts"],tools:["catalog","stockLog","insCut"],holders:["holders"],asm:["assemblies"],machines:["machines"]};
async function zeroCopy(){const tx=backupText(),d=new Date(),p=n=>String(n).padStart(2,"0"),n=`avant-zero-${stampOf(d)}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.json`;try{
    if(DESK){const dir=DIR+SEP+"Backups";try{await Neutralino.filesystem.createDirectory(dir)}catch(e){}await Neutralino.filesystem.writeFile(dir+SEP+n,tx);return await Neutralino.filesystem.readFile(dir+SEP+n)===tx?{name:n,path:dir+SEP+n,text:tx}:null}
    const ts=+d;await IDB.put("snaps",ts,{ts,v:"avant-zero",json:tx});const s=await IDB.get("snaps",ts);return s&&s.json===tx?{name:n,text:tx}:null}catch(e){console.error("copy",e);return null}}
async function zeroData(parts){if(desk.blocked)return null;commitPending();const c=await zeroCopy();if(!c)return null;
  parts.forEach(k=>ZERO[k].forEach(q=>{if(db[q]===undefined)return;db[q]=Array.isArray(db[q])?[]:{}}));if(parts.includes("sheets"))cur=null;CIDX.arr=null;ensureDB();db.lastBackup=Date.now();UN.clear();saveDB();if(!DESK)saveNow();return c}
async function loadSnapshot(id){if(DESK)return JSON.parse(await Neutralino.filesystem.readFile(id));const s=await IDB.get("snaps",id);return s?JSON.parse(s.json):null}
// bring a backup back: everything, or only what is missing here
async function restoreData(d,mode){if(!d||!Array.isArray(d.machines)||!Array.isArray(d.articles))return false;await takeSnapshot(true);
  if(mode==="add"){const add=(k,key)=>{const have=new Set((db[k]||[]).map(x=>x[key]));db[k]=[...(db[k]||[]),...(d[k]||[]).filter(x=>!have.has(x[key]))]};add("machines","id");add("articles","id");add("catalog","code");add("holders","ref");add("assemblies","code");add("layouts","id");if(d.parts)add("parts","number");if(d.tpls)add("tpls","id")}
  else{const keep={v3:1,me:db.me};dbTake(d);db.v3=1;db.me=db.me||keep.me;desk.logoDirty=true}
  ensureDB();tplMigrate();cur=null;saveNow();return true}
async function download(name,blob,kind){if(DESK)return desk.saveAs(name,blob,kind);const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return"downloads"}
const openPath=p=>Neutralino.os.open(p).catch(()=>Neutralino.os.open("file:///"+String(p).replace(/\\/g,"/")));
function savedToast(name,p){if(DESK)toast(L(`${name} enregistré`,`${name} saved`),{label:L("Ouvrir","Open"),fn:()=>openPath(p)});else toast(L(`${name} est dans vos téléchargements`,`${name} is in your downloads`))}

/* sheets put in the bin stay there 30 days */
const trash=()=>Array.isArray(db.trash)?db.trash:(db.trash=[]);
function trashSweep(){const t0=Date.now()-30*864e5;if(trash().some(x=>x.at<t0))db.trash=trash().filter(x=>x.at>=t0)}

/* reading a PDF: in its own thread when the page allows it, else in this one */
let pdfW=0;function pdfHere(){if(globalThis.pdfjsWorker)return;const s=document.createElement("script");s.textContent=document.getElementById("pdfw").textContent;document.head.append(s)}
async function pdfOpen(o){o={isEvalSupported:false,...o};if(!pdfW){pdfW=1;if(/^http/.test(location.protocol))try{pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([document.getElementById("pdfw").textContent],{type:"text/javascript"}))}catch(e){pdfHere()}else pdfHere()}
  if(globalThis.pdfjsWorker)return pdfjsLib.getDocument(o).promise;const keep=o.data.slice();try{return await pdfjsLib.getDocument(o).promise}catch(e){if(globalThis.pdfjsWorker||/password|invalid/i.test(e.name+""))throw e;pdfHere();return pdfjsLib.getDocument({...o,data:keep}).promise}}
