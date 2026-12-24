/* BrocheStuff 3 — fiches outils. Base: the data on screen, the language, small helpers. */
"use strict";
const APP_VER="@@VER@@";
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
let LANG="",USER="",PCNAME="",cur=null,logo=null,canStore=true,lastType=0;
let db={machines:[],articles:[],lastBackup:0};
const FONTS_NEW={};
const LANGKEY="toollistmaker.lang",DBKEY="toollistmaker.db.v2",OLDKEY="toollistmaker.draft.v1",LOGOKEY="toollistmaker.logo.v1";
const DEMODATA=/*DEMODATA*/null;
// French / English side by side, where it is used
const L=(fr,en)=>LANG==="en"?en:fr;
const pl=(n,a,b)=>LANG==="en"?(n===1?a:b):(n<2?a:b);
const N=(n,fr1,fr2,en1,en2)=>`${n} ${L(pl(n,fr1,fr2),pl(n,en1,en2))}`;
const t=(k,...a)=>{if(typeof k==="string"&&k.startsWith("__"))return k.slice(2);const v=(I18N[LANG]||I18N.fr)[k];return typeof v==="function"?v(...a):v};
const I18N={
 fr:{index:"Indice",layStd:"Standard",colTool:"Outil",colCorr:"Correcteurs",colType:"Type",colIns:"Plaquette",colHolder:"Porte-outil",colCode:"Code",colAsm:"Assemblage",colLoc:"Emplacement",colOp:"Opération",colTime:"Temps",colLife:"Vie outil",
  noMachine:"Sans machine",noMachineS:"Sans machine",unassigned:"Non affecté",mTotal:"TOTAL",locHol:"P.O.",filePrefix:"FicheOutils",articleNumber:"Numéro d’article",number:"Numéro d’article",designation:"Désignation",reference:"Référence",program:"Programme",material:"Matière",notes:"Remarques",preparedBy:"Établi par",approvedBy:"Approuvé par",date:"Date",phase:"Phase",machine:"Machine",ptime:"Temps de la phase",ttime:"Temps total",
  hCreate:"Fiche créée",hValidate:"Validée",hNewIndex:i=>`Indice ${i} créé`,hReopen:"Rouverte",hToolImp:"Outils importés",hRevert:(a,b)=>`Indice ${a} repris en ${b}`,hMove:(a,b)=>`Déplacée de ${a} vers ${b}`,hPhase:p=>`Phase ${p} créée`,hMerge:x=>`Phases réunies dans cette fiche : ${x}`,hEdit:"Modifiée",hTools:"Outils",
  ixSame:"Aucune différence",ixNone:"Pas encore d’autre indice.",ixDraftS:"en cours",ixDelS:"Outil retiré",ixAddS:"Outil ajouté",chgWho:"Qui",chgWhat:"Quoi",chgTitle:"Changements",chgSub:d=>`Imprimé le ${d}`,chgSheet:"Changements",chgLogT:"Journal",chgIx:"Indice",chgField:"Champ",chgDiffT:"D’un indice à l’autre",chgDet:"Détail",chgBy:"Par",chgBefore:"Avant",chgAfter:"Après"},
 en:{index:"Index",layStd:"Standard",colTool:"Tool",colCorr:"Offsets",colType:"Type",colIns:"Insert",colHolder:"Holder",colCode:"Code",colAsm:"Assembly",colLoc:"Location",colOp:"Operation",colTime:"Time",colLife:"Tool life",
  noMachine:"No machine",noMachineS:"No machine",unassigned:"Unassigned",mTotal:"TOTAL",locHol:"Hold.",filePrefix:"ToolList",articleNumber:"Article number",number:"Article number",designation:"Designation",reference:"Reference",program:"Program",material:"Material",notes:"Notes",preparedBy:"Prepared by",approvedBy:"Approved by",date:"Date",phase:"Phase",machine:"Machine",ptime:"Phase time",ttime:"Total time",
  hCreate:"Sheet created",hValidate:"Validated",hNewIndex:i=>`Index ${i} created`,hReopen:"Reopened",hToolImp:"Tools imported",hRevert:(a,b)=>`Index ${a} brought back as ${b}`,hMove:(a,b)=>`Moved from ${a} to ${b}`,hPhase:p=>`Phase ${p} created`,hMerge:x=>`Phases merged into this sheet: ${x}`,hEdit:"Edited",hTools:"Tools",
  ixSame:"No difference",ixNone:"No other index yet.",ixDraftS:"in progress",ixDelS:"Tool removed",ixAddS:"Tool added",chgWho:"Who",chgWhat:"What",chgTitle:"Changes",chgSub:d=>`Printed on ${d}`,chgSheet:"Changes",chgLogT:"Log",chgIx:"Index",chgField:"Field",chgDiffT:"From one index to the next",chgDet:"Detail",chgBy:"By",chgBefore:"Before",chgAfter:"After"}};
// the data of BrocheStuff 2 had accounts and services; one person uses it now
const ROLE="admin",can=()=>true,hasRight=()=>true;
