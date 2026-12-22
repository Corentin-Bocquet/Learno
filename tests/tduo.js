/* Design Duo (21/12/2026) : barre a six icones, chemin, lecon animee, fin de lecon, coffre, potion, avatar.
   node tests/tduo.js */
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=(()=>{try{return require('jsdom')}catch(e){return require('/tmp/node_modules/jsdom')}})();
const html=fs.readFileSync(process.env.LEARNO_HTML||path.join(__dirname,'..','index.html'),'utf8');
const errs=[], ko=m=>errs.push(m), vc=new VirtualConsole();
vc.on("jsdomError",e=>{ if(!/getContext|HTMLMediaElement|Not implemented/.test(e.message))ko("jsdom: "+e.message.slice(0,180)); });
vc.on("error",m=>{ if(/duo/.test(String(m)))ko("console: "+m); });
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"http://localhost/",virtualConsole:vc,beforeParse(w){
  w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.fetch=()=>Promise.reject(new Error("hors ligne"));
  w.matchMedia=q=>({matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}); }});
const w=dom.window, doc=w.document, E=x=>w.eval(x), $=s=>doc.querySelector(s), $$=s=>[...doc.querySelectorAll(s)], wait=ms=>new Promise(r=>setTimeout(r,ms));
const clic=e=>e&&e.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
(async()=>{
await wait(2000); clic($("#ob-go")); await wait(150); E("if(typeof authSkip==='function')authSkip()"); await wait(80);
/* sources : pas de tiret cadratin, pas d emoji litteral */
fs.readdirSync(path.join(__dirname,'../design/duo')).forEach(f=>{ const t=fs.readFileSync(path.join(__dirname,'../design/duo',f),'utf8');
  if(t.includes("\u2014"))ko(f+" : tiret cadratin"); if(/[\u{1F000}-\u{1FAFF}]/u.test(t))ko(f+" : emoji litteral"); });
if(!doc.body.classList.contains("duo"))ko("classe duo absente");
/* barre du bas : six icones dessinees */
const nav=$$("#mtabs .navitem"); if(nav.length!==6||nav.some(b=>!b.querySelector("svg")))ko("barre du bas : "+nav.length+" icones");
["path","review","quests","league","feed","shop","profile","exam","tasks","habits","errors","courses"].forEach(t=>{ E(`setTab('${t}')`); if(!$("#sc-"+t).classList.contains("on"))ko("ecran "+t+" ne s ouvre pas"); });
/* chaque cours : un chemin complet, sa bulle, le panneau et son test de niveau */
E("COURSES.map(c=>c.id)").forEach(id=>{ E(`S.active='${id}';setTab('path')`); const n=$$("#pathbody .node").length, u=E(`courseUnits('${id}').length`), l=$$("#pathbody .node.legend").length;
  if(l!==u||n<u*3)ko(id+" : chemin incomplet ("+n+" pastilles, "+l+" epreuves, "+u+" modules)");
  if(E(`needsCalib('${id}')`)&&!/calibIntro/.test($("#pathbody").innerHTML))ko(id+" : test de niveau absent"); });
E("S.active='NEGO';setTab('path')"); clic($("#pathbody .node.now")); await wait(30); if(!/COMMENCER|Commencer/.test(doc.body.textContent))ko("la bulle de la lecon ne s ouvre pas");
/* theme : clair, sombre, automatique */
E("duoTheme('light')"); if(!doc.body.classList.contains("theme-light"))ko("theme clair"); E("duoTheme('dark')"); if(doc.body.classList.contains("theme-light"))ko("theme sombre");
/* une lecon sans faute, puis la suite d ecrans */
const lance=()=>E(`(()=>{ closeModal(); L=null; const u=courseUnits('NEGO')[0].id; S.seenNotions=EXOS.map(e=>e.i); startLesson(u,0); document.querySelectorAll('.splash').forEach(x=>x.remove()); L.queue=EXOS.filter(e=>e.u===u&&e.t==='mcq').slice(0,3); L.idx=0; L.combo=3; L.maxCombo=3; nextQ(); })()`);
const repond=ok=>{ const b=$$("#qwrap .choice").find(b=>(+b.dataset.v===E("A.ex.a"))===ok); clic(b); clic($("#btn-check")); };
lance(); await wait(30);
if(!$("#qwrap .l-pe svg"))ko("personnage absent de la question"); if(!$("#ls-hearts-w svg"))ko("energie absente");
repond(true); if(!$("#checkbar.good .l-ic svg")||$("#ls-prog").style.width!=="33%")ko("bonne reponse : fiche ou barre "+$("#ls-prog").style.width); if(!/COMBO x4/.test($("#l-cb").textContent))ko("compteur de combo absent");
clic($("#btn-check")); repond(true); if(!$(".l-ecl")||!/COMBO x5/.test($(".l-ecl").textContent))ko("eclair de combo absent"); const vt=$("#verdict .vt .l-lt"); if(!vt)ko("lettres animees absentes");
clic($("#btn-check")); repond(true); if(!$$(".l-ecl").some(x=>/PARFAIT/.test(x.textContent)))ko("eclair Parfait absent");
const xp=E("S.xp"); clic($("#btn-check")); await wait(40); if(!$(".l-fin .parfaite"))ko("ecran Lecon parfaite absent"); if(E("S.xp")<=xp)ko("aucun XP gagne");
const vus=[]; for(let i=0;i<40&&$(".l-fin:not(.out)");i++){ const e=$$(".l-fin .f-e").pop(), k=e.className.replace("f-e ","").split(" ")[0]; if(vus[vus.length-1]!==k)vus.push(k);
  if(k==="score"&&e.querySelectorAll(".k").length!==3)ko("fin : trois cartes attendues");
  if(k==="parfaite"||(k==="coffre"&&!e.classList.contains("ouvre")))clic(e); else if(k==="coffre"&&!e.classList.contains("fini"))await wait(200); else w.dispatchEvent(new w.KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true})); await wait(60); }
console.log("fin de lecon :",vus.join(" > ")); if(vus[0]!=="parfaite"||vus[1]!=="score")ko("ordre des ecrans : "+vus.join(","));
await wait(400); if($(".l-fin"))ko("les ecrans de fin restent affiches"); if($("#modal").classList.contains("on")||!$("#sc-path").classList.contains("on"))ko("la fin de lecon ne revient pas au chemin");
/* une faute : fiche rouge, personnage triste, pas d eclair */
lance(); await wait(30); E("L.combo=4"); repond(false); if(!$("#checkbar.bad .l-ic svg"))ko("fiche rouge absente"); const q0=E("L.repeat.length"); clic($$("#checkbar .l-ou button")[1]); if(E("L.repeat.length")<q0)ko("bouton Revoir"); E("quitLesson()");
/* interieur des lecons (22/12/2026) : glisser-deposer, page d explication, regle, pave, intermede, sortie */
const ouvre=(t,n)=>E(`(()=>{ closeModal(); L=null; S.seenNotions=EXOS.map(e=>e.i); const l=EXOS.filter(e=>e.t==='${t}'&&unitOf(e.u)&&unitOf(e.u).c==='NEGO'); startLesson(l[0].u,0); document.querySelectorAll('.splash').forEach(x=>x.remove()); L.queue=l.slice(0,7); L.idx=0; L.combo=${n||0}; L.wrong=0; show('lesson'); renderQ(L.queue[0]); })()`);
const doigt=(e,t,x,y)=>{ const v=new w.MouseEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y}); Object.defineProperties(v,{pointerId:{value:7},isPrimary:{value:true},pointerType:{value:"touch"}}); e.dispatchEvent(v); };
ouvre("order"); if($("#btn-check").textContent!=="Valider")ko("libelle du bouton : "+$("#btn-check").textContent);
{ const av=E("A.order.slice()"), r=$("#olist .orow"); if(!$("#olist .l-poi"))ko("poignee de glissement absente"); doigt(r,"pointerdown",50,100); doigt(w,"pointermove",50,130); doigt(w,"pointermove",50,190); if(!$(".l-vol"))ko("la ligne ne suit pas le doigt"); if(!$("#olist .l-trou"))ko("le trou n est pas marque"); doigt(w,"pointerup",50,190); await wait(90);
  const ap=E("A.order.slice()"); if(ap[ap.length-1]!==av[0]||ap[0]!==av[1])ko("glisser-deposer : "+av+" devient "+ap); if($(".l-vol")||$(".l-trou"))ko("le glissement laisse des traces");
  const c=$("#olist .orow .choice"); c.dispatchEvent(new w.KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true,cancelable:true})); if(E("A.order[1]")!==ap[0])ko("fleches du clavier"); clic($$("#olist .orow")[1].querySelector(".oarr button")); if(E("A.order[0]")!==ap[0])ko("telecommande : boutons monter et descendre"); }
E("A.order.sort((a,b)=>a-b);drawOrder()"); clic($("#btn-check")); if($$("#olist .choice.good").length!==E("A.ex.it.length"))ko("ordre juste non colore");
if(!$("#checkbar .l-expl"))ko("bouton Explique ma reponse absent"); clic($("#checkbar .l-expl")); if(!$("#l-page .p-tx")||$("#l-page .p-tx").textContent.trim().length<20)ko("page d explication vide"); if($$("#l-page .p-ch button").length!==$$("#l-page section").length)ko("onglets de la page d explication");
clic($("#l-page .p-r")); await wait(300); if($(".l-page"))ko("la page d explication ne se ferme pas"); const i0=E("L.idx"); clic($("#checkbar .l-expl")); clic($("#l-page .p-bas .btn")); if(E("L.idx")!==i0+1)ko("Continuer la lecon n avance pas");
E("arcLook('expl','toujours')"); ouvre("mcq"); repond(true); if($("#checkbar .l-expl")||$("#checkbar").classList.contains("l-comp"))ko("reglage Explication toujours visible ignore"); E("arcLook('expl','bouton')");
ouvre("tiles"); E("tileAdd(0);tileAdd(1)"); if($$("#tgt [data-k]").length!==2||$$("#bank .used").length!==2)ko("mots : lignes ou trous"); E("tileDel(0)"); if($$("#bank .used").length!==1)ko("mot rendu a la banque");
ouvre("slider"); if($$(".g-t").length<3||!$(".g-c"))ko("regle graduee absente"); { const r=$("#qwrap .sld"); r.value=r.max; r.dispatchEvent(new w.Event("input",{bubbles:true})); if(!$$(".g-t").pop().classList.contains("on")||E("A.val")!==+r.max)ko("curseur de la regle"); }
ouvre("num"); if($$("#checkbar #arc-pad button").length!==12||$("#arc-pad button").textContent!=="1")ko("pave ancre"); clic($$("#arc-pad button")[4]); if($("#numin").value!=="5")ko("touche du pave : "+$("#numin").value); ouvre("mcq",4); if($("#checkbar .arc-pad"))ko("le pave reste apres la question");
repond(true); clic($("#btn-check")); if(!$(".l-int.elec"))ko("intermede de combo absent"); if(E("L.idx")!==1)ko("intermede : la lecon n avance pas"); clic($(".l-int")); await wait(300); if($(".l-int"))ko("l intermede ne se ferme pas");
clic($("#ls-quit")); if(!$(".l-qt h2"))ko("feuille Quitter absente"); clic($(".l-qt .btn")); await wait(300); if($(".l-qt")||!E("!!L"))ko("Continue d apprendre"); clic($("#ls-quit")); clic($(".l-qt .q")); if(E("!!L")||!$("#sc-path").classList.contains("on"))ko("Quitter ne ramene pas au chemin");
/* enchainer vite n empile rien dans la page : une seule copie de la fiche sortante */
{ ouvre("mcq",1); let vues=0; for(let k=0;k<6;k++){ repond(true); clic($("#btn-check")); if($(".l-int"))clic($(".l-int")); vues=Math.max(vues,$$(".l-gh").length); } if(vues!==1)ko("fiches sortantes dans la page : "+vues+" au lieu de 1"); }
/* coffre et potion hors lecon */
E("arcChestFX('coffre',{title:'Test',lines:['<b data-n=\"5\">+5</b>']})"); if(!$(".arc-fx .card .ttl"))ko("coffre sans recompense"); clic($(".arc-fx")); await wait(1400); if(!$(".arc-fx.fini"))ko("le coffre ne s ouvre pas"); clic($(".arc-fx .f-ok")); await wait(300); if($(".arc-fx"))ko("le coffre ne se ferme pas");
E("closeModal();S.boost=null;inv().p15=1;drinkPotion('p15')"); if(!$(".l-pot h1")||!/x1,5/.test($(".l-pot h1").textContent))ko("ecran de potion absent"); clic($(".l-pot .f-ok")); await wait(400); if($(".l-pot"))ko("la potion ne se ferme pas");
/* animations reduites : la fin reste utilisable, sans film */
E("arcLook('motion','reduit')"); lance(); await wait(20); for(let i=0;i<3;i++){ repond(true); if($(".l-ecl")&&i===1)ko("eclair malgre les animations reduites"); clic($("#btn-check")); } await wait(30); if(!$(".l-fin .score"))ko("animations reduites : pas d ecran de score"); E("closeModal();quitLesson();arcLook('reset','1')");
/* avatars : chaque tenue et chaque trait se dessine */
const f=E("Object.keys(DUO.art.FITS).filter(k=>!/<svg/.test(DUO.art.avatar({fit:k},80))||/undefined|NaN/.test(DUO.art.avatar({fit:k},80,{full:1})))"); if(f.length)ko("tenues mal dessinees : "+f.join(","));
const pa=E("(()=>{const P=DUO.art.PARTS,r=[];for(const k in P)[].concat(P[k]).forEach(v=>{const h=DUO.art.avatar({[k]:v},80);if(/undefined|NaN/.test(h))r.push(k+'='+v)});return r})()"); if(pa.length)ko("traits mal dessines : "+pa.join(","));
console.log("tenues :",E("Object.keys(DUO.art.FITS).length"));
console.log("\nERREURS:",errs.length,errs.slice(0,30)); process.exit(0);
})();
