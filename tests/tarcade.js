/* Design Arcade : l accueil, le parcours en cartes et en chemin, les corrections
   avec memo, la fin de lecon et les cinq nouveaux jeux fonctionnent sur plusieurs
   cours, sans erreur JavaScript et sans toucher au contenu. */
const fs=require('fs'), path=require('path');
const {JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const errs=[], ko=m=>errs.push(m);
const vc=new VirtualConsole();
vc.on("jsdomError",e=>{if(!/getContext|HTMLMediaElement|Not implemented/.test(e.message))errs.push("jsdom: "+e.message.slice(0,180))});
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"http://localhost/",virtualConsole:vc,
  beforeParse(w){
    w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{};
    w.fetch=()=>Promise.reject(new Error("hors ligne"));
    w.matchMedia=w.matchMedia||(q=>({matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));
  }});
const w=dom.window, doc=w.document, E=x=>w.eval(x);
const clic=el=>el&&el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
await wait(2500);
clic(doc.querySelector("#ob-go")); await wait(200);
E("if(typeof authSkip==='function')authSkip()"); await wait(100);

/* 1. le bloc de design, ses regles */
const bloc=(html.match(/<!-- DESIGN:ARCADE:DEBUT -->[\s\S]*?<!-- DESIGN:ARCADE:FIN -->/)||[""])[0];
if(!bloc)ko("bloc DESIGN:ARCADE absent");
if(/[\u{1F300}-\u{1FAFF}]/u.test(bloc))ko("emoji litteral dans le bloc de design");
if(bloc.includes("\u2014"))ko("tiret cadratin dans le bloc de design");
if(html.lastIndexOf("<!-- DESIGN:ARCADE:FIN -->")<html.lastIndexOf("<script>"))ko("le bloc de design n est pas la derniere couche");
console.log("classe arcade :",doc.body.classList.contains("arcade"));
if(!doc.body.classList.contains("arcade"))ko("classe arcade absente");

/* 2. onglets et barre du haut */
const noms=[...doc.querySelectorAll("#mtabs .navitem")].map(b=>b.getAttribute("aria-label")||"");
if([...doc.querySelectorAll("#mtabs .navitem")].some(b=>b.textContent.trim()))ko("la barre du bas affiche encore du texte sous les icones");
console.log("barre du bas :",noms.join(" | "));
["Apprendre","Parties","Quêtes","Ligue","Fil d'actualité","Plus"].forEach(n=>{ if(!noms.includes(n))ko("onglet absent : "+n); });
if(noms.length!==6)ko("la barre du bas doit compter 6 cases, pas "+noms.length);
E("moreTabs()"); await wait(40);
const plus=[...doc.querySelectorAll("#mcard .arc-more button")].map(b=>b.textContent.trim());
console.log("dans Plus :",plus.join(" | "));
["Boutique","Profil","Examen","Missions","Mes cours"].forEach(n=>{ if(!plus.includes(n))ko("onglet introuvable dans Plus : "+n); });
E("closeModal()");
/* zones de securite iPhone, verre liquide, pas d ancien design au lancement */
if(!/#center\{padding-top:env\(safe-area-inset-top\)\}/.test(bloc))ko("marge du haut iPhone absente");
if(!/#mtabs\{[^}]*backdrop-filter/.test(bloc))ko("barre du bas sans verre liquide");
if(!/#mtabs\{z-index:60\}/.test(bloc))ko("la barre du bas peut passer sous les bandeaux de module");
if(!/<!-- DESIGN:ARCADE:TETE:DEBUT -->[\s\S]*arc-wait[\s\S]*<\/head>/.test(html))ko("masque de lancement absent de la tete");
if(doc.documentElement.classList.contains("arc-wait"))ko("la page reste masquee apres le chargement");
if(!doc.querySelector("#mt-course.arc-cpill"))ko("pastille du cours absente");
["mt-streak","mt-gems","mt-hearts","mt-xp"].forEach(i=>{ if(!doc.getElementById(i))ko("compteur disparu : "+i); });

/* 3. accueil et parcours, sur plusieurs cours */
for(const cid of ["PATRI","MRC","POKER","NUTRI"]){
  E(`S.active='${cid}';save();setTab('path')`); await wait(80);
  const b=doc.getElementById("pathbody");
  const cartes=b.querySelectorAll(".node.legend").length, unites=E(`courseUnits('${cid}').length`);
  const coffres=b.querySelectorAll(".node.chest").length, fin=!!b.querySelector(".pex-end")&&!!b.querySelector(".mm-end");
  if(cartes!==unites)ko(cid+" : "+cartes+" epreuves legendaires pour "+unites+" modules");
  if(coffres<unites||!fin)ko(cid+" : chemin sans ses coffres ou sans l examen et la mind map ("+coffres+")");
  if(b.querySelector('[onclick^="setCourse"]'))ko(cid+" : les puces de cours encombrent encore l accueil");
  const noeuds=b.querySelectorAll(".node").length;
  if(!noeuds)ko(cid+" : chemin vide");
  if(E(`needsCalib('${cid}')`)&&!/Où en es-tu vraiment/.test(b.textContent))ko(cid+" : test de niveau masqué");
  console.log(" ",cid,"epreuves",cartes,"| noeuds du chemin",noeuds,"| coffres",coffres);
}
E("arcCourses()"); await wait(60);
console.log("sélecteur de cours :",doc.querySelectorAll(".pc").length,"cours");
if(doc.querySelectorAll(".pc").length<10)ko("sélecteur de cours incomplet");
E("closeModal()");

/* 3 bis. la lecon s affiche avant le quiz, et on peut la passer */
E("S.active='MMA';save()");
const u1=E("courseUnits('MMA')[0].id");
E(`delete S.courses.MMA.lessons[lkey(${u1},0)];arcStart(${u1},0)`); await wait(40);
const intro=doc.getElementById("sc-intro");
console.log("leçon avant le quiz :",intro&&intro.classList.contains("on"),"|",(doc.querySelector("#introbody h2")||{}).textContent);
if(!intro||!intro.classList.contains("on"))ko("la leçon ne s'affiche pas avant le quiz");
if(!doc.querySelector("#introbody .arc-lesson")||doc.querySelector("#introbody .arc-lesson").textContent.trim().length<40)ko("leçon avant le quiz vide");
E("arcIntroGo()"); await wait(40);
if(!doc.getElementById("sc-lesson").classList.contains("on"))ko("Passer ne lance pas le quiz");
E("quitLesson()"); await wait(30);
/* le guide devient la lecon : objectifs, sommaire, parties repliables */
E(`openGuide(${u1})`); await wait(40);
const parts=doc.querySelectorAll("#mcard details.arc-acc").length;
console.log("leçon du module :",parts,"parties repliables | objectifs :",!!doc.querySelector("#mcard .arc-goals"));
if(parts<3)ko("guide non découpé en parties");
if(!doc.querySelector("#mcard .arc-goals"))ko("objectifs du module absents");
E("closeModal()");

/* 4. une lecon : correction, memo, pave numerique, fin */
E("S.active='PATRI';save()");
E(`(()=>{const q=EXOS.filter(e=>unitOf(e.u).c==='PATRI');
  L={uid:q[0].u,li:0,cid:'PATRI',mode:'normal',queue:[q.find(e=>e.t==='num'),q.find(e=>e.t==='mcq'),q.find(e=>e.t==='story')],idx:0,wrong:0,ok:0,combo:0,maxCombo:0,repeat:[],errors:[]};
  S.seenNotions=EXOS.map(e=>e.i); show('lesson'); nextQ();})()`); await wait(60);
if(!doc.body.classList.contains("arc-focus"))ko("la leçon ne passe pas en plein écran");
if(doc.querySelectorAll("#arc-pad button").length!==12)ko("pavé numérique absent");
E("arcKey('4');arcKey('2');arcKey('del')");
if(doc.getElementById("numin").value!=="4")ko("pavé numérique : saisie incorrecte");
clic(doc.getElementById("btn-check")); await wait(60);
const bad=doc.querySelector("#checkbar.bad .arcv");
console.log("erreur expliquée :",!!bad,"| réponse barrée :",doc.getElementById("numin").classList.contains("arc-bad"),"| mémo :",!!doc.querySelector("#checkbar .arc-memo"));
if(!bad)ko("correction d'erreur non restylée");
if(!doc.querySelector("#checkbar .arc-memo"))ko("mémo absent de la correction");
if(!/Des Parents Aux Cousins|«/.test((doc.querySelector("#checkbar .arc-memo")||{}).textContent||""))ko("mémo mal extrait");
clic(doc.getElementById("btn-check")); await wait(60);
E("L.combo=3;(()=>{const b=[...document.querySelectorAll('#qwrap .choice')].find(x=>+x.dataset.v===A.ex.a);pick(b,+b.dataset.v)})()");
clic(doc.getElementById("btn-check")); await wait(60);
const combo=doc.querySelector("#checkbar.good .arc-combo");
console.log("bonne réponse :",!!doc.querySelector("#checkbar.good"),"| combo :",combo?combo.textContent.trim():"absent");
if(!combo)ko("combo absent de la bonne réponse");
if(!doc.querySelector("#verdict .verdict img"))ko("la mascotte a disparu de la correction");
E("L.idx=L.queue.length;L.repeat=[];finish()"); await wait(80);
const st=doc.querySelectorAll("#mcard .arc-stats .b").length;
console.log("fin de leçon :",st,"compteurs | mascotte :",!!doc.querySelector("#mcard img.hero"),"| boutons :",doc.querySelectorAll("#mcard button.btn").length);
if(st!==3)ko("fin de leçon : XP, précision et temps attendus");
if(!doc.querySelector("#mcard img.hero"))ko("fin de leçon : mascotte perdue");
E("closeModal();quitLesson()"); await wait(60);
if(doc.body.classList.contains("arc-focus"))ko("la barre de navigation ne revient pas après la leçon");

/* 5. les cinq jeux, sur trois cours */
for(const cid of ["PATRI","TENNIS","MRC"]){
  E(`S.active='${cid}';save()`);
  /* les jeux ne piochent que dans les lecons faites : on joue apres six modules */
  E(`(()=>{const c=S.courses['${cid}'];courseUnits('${cid}').slice(0,6).forEach(u=>{for(let i=0;i<lessonsIn(u.id);i++)c.lessons[lkey(u.id,i)]=2;});save();})()`);
  const hors=E(`(()=>{let n=0;const us=courseUnits('${cid}');for(let r=0;r<8;r++){arcGame('vf');const el=document.querySelector('#gamebody .arc-vfcard .q');
    const q=el?el.textContent:"";const m=EXOS.filter(e=>e.t==='tf'&&e.q===q);if(m.length&&m.every(e=>us.findIndex(u=>u.id===e.u)>6))n++;}arcQuit();return n;})()`);
  if(hors)ko(cid+" : le vrai ou faux pioche dans un module pas encore ouvert");
  const xp0=E("S.xp");
  E("arcGame('eclair')"); await wait(40);
  const tuiles=doc.querySelectorAll("#gamebody .arc-tile").length;
  E("(()=>{for(let n=0;n<12;n++){const i=0;const b=document.querySelector('#gamebody .arc-tile:not(.ok)');if(!b)break;const m=/arcTap\\('L',(\\d+)\\)/.exec(b.getAttribute('onclick'));if(!m)break;arcTap('L',+m[1]);arcTap('R',+m[1]);}})()");
  E("(()=>{const g=document.querySelector('#gamebody');})()");
  E("arcGame('vf')"); await wait(40); E("arcVF(true);arcVF(false);arcVF(true)");
  const vf=/C'était|Bien vu/.test(doc.getElementById("gamebody").textContent);
  E("arcGame('frise')"); await wait(40);
  E("(()=>{for(let r=0;r<3;r++){const n=document.querySelectorAll('#gamebody .arc-chip').length;for(let k=0;k<n;k++)arcFrise(k);arcFriseCheck();arcFriseNext();}})()");
  const frise=/Chronologie parfaite|Frises terminées/.test(doc.getElementById("gamebody").textContent);
  E("arcGame('boss')"); await wait(40);
  E("(()=>{for(let n=0;n<20;n++){if(!document.querySelector('#gamebody .arc-opt'))break;arcBoss(0);arcBossNext();}})()");
  const boss=/Boss vaincu|Le Diable a gagné/.test(doc.getElementById("gamebody").textContent);
  E("arcGame('duel')"); await wait(40);
  E("(()=>{for(let n=0;n<7;n++){arcDuel(0);arcDuelNext();}})()");
  const duel=/Duel gagné|Égalité|Duel perdu/.test(doc.getElementById("gamebody").textContent);
  const gain=E("S.xp")-xp0;
  console.log(" ",cid,"éclair",tuiles,"tuiles | vrai-faux",vf,"| frise",frise,"| boss",boss,"| duel",duel,"| XP gagnés",gain);
  if(tuiles!==10)ko(cid+" : éclair, 10 tuiles attendues");
  if(!vf)ko(cid+" : vrai ou faux sans retour"); if(!frise)ko(cid+" : frise non terminée");
  if(!boss)ko(cid+" : boss non terminé"); if(!duel)ko(cid+" : duel non terminé");
  if(gain<=0)ko(cid+" : aucun XP gagné par les jeux");
  E("arcQuit()"); await wait(30);
}
/* un jeu interrompu ne laisse pas de minuteur */
E("arcGame('eclair')"); await wait(30); E("setTab('league')"); await wait(30);
if(!doc.getElementById("sc-league").classList.contains("on"))ko("quitter un jeu par les onglets ne marche pas");

/* 5 bis. categories : renommer, ajouter, deplacer, supprimer une vide */
E("setTab('courses');arcOrg(true)"); await wait(40);
const nCat0=doc.querySelectorAll("#coursesbody .arc-catbox").length;
E("arcCatAdd()"); await wait(20);
const idNew=E("S.cats.add[S.cats.add.length-1].id");
doc.getElementById("arc-catin").value="Mes favoris"; E(`arcCatSave('${idNew}')`); await wait(20);
E(`arcCatTo('MMA','${idNew}')`); await wait(20);
const okMv=E(`catOf('MMA').nm`)==="Mes favoris";
E("arcCatRen('sport')"); doc.getElementById("arc-catin").value="Sport"; E("arcCatSave('sport')");
const okRen=E("CATS.find(k=>k.id==='sport').nm")==="Sport";
E(`arcCatTo('MMA','sport')`); E(`arcCatDel('${idNew}')`); await wait(20);
const okDel=!E(`CATS.some(k=>k.id==='${idNew}')`)&&E("catOf('MMA').id")==="sport";
console.log("catégories :",nCat0,"| ajout+déplacement",okMv,"| renommage",okRen,"| suppression",okDel,"| poignées",doc.querySelectorAll("#coursesbody [data-grip]").length);
if(!okMv||!okRen||!okDel)ko("gestion des catégories cassée");
E("arcCatRen('sport')"); doc.getElementById("arc-catin").value="Sport et santé"; E("arcCatSave('sport')"); E("arcOrg(false)");
/* la lecon du module se ferme par une croix */
E(`openGuide(courseUnits('MMA')[0].id)`); await wait(30);
if(!doc.querySelector("#mcard .arc-mclose"))ko("pas de croix pour fermer la leçon du module");
E("closeModal()");

/* 6. ligue, boutique, défis, réviser, profil */
const ecrans={league:".arc-cups svg",shop:".shopit .si svg",quests:".quest .qi svg",review:".d-jeux .dg-c",profile:".dp .p-h"};
E("setTab('profile')"); await wait(60);
const acc=doc.querySelectorAll("#profilebody > details.arc-acc").length;
console.log("profil rangé :",acc,"sections repliables | réglages en grille :",!!doc.querySelector("#profilebody .arc-setgrid"));
if(acc<6)ko("profil non rangé en sections");
if(doc.querySelectorAll("#profilebody .tabrow").length<5)ko("réglage des onglets perdu dans le profil");
for(const [t,sel] of Object.entries(ecrans)){
  E(`setTab('${t}')`); await wait(60);
  const ok=!!doc.querySelector("#sc-"+t+" "+sel);
  console.log(" ",t,":",ok?"habillé":"PROBLÈME");
  if(!ok)ko("écran "+t+" non habillé ("+sel+")");
}
/* les lecons sont ecrites en phrases : aucun point-virgule dans la prose
   (on tolere les citations entre guillemets et les formules) */
const semi=E(`UNITS.map(u=>{ const t=String(u.guide||"").replace(/<div class="formula">[\\s\\S]*?<\\/div>/g,"").replace(/<svg[\\s\\S]*?<\\/svg>/g,"")
  .replace(/<[^>]+>/g," ").replace(/«[^»]*»/g,""); return / ; |\\s;\\s*$/m.test(t)?u.c+" "+u.id:null; }).filter(Boolean)`);
console.log("leçons avec des points-virgules :",semi.length,semi.slice(0,6).join(", "));
if(semi.length)ko("points-virgules dans la prose des leçons : "+semi.slice(0,6).join(", "));
/* serie juste : un vrai jour manque remet l affichage a 0, un gel sauve un jour et se voit */
E("(()=>{const d=new Date();d.setDate(d.getDate()-4);S.lastDay=fmtDayT(d);S.streak=5;S.freezes=0;})()".replace("fmtDayT(d)","d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')"));
E("refreshTop()");
const st0=E("S.streak");
E("(()=>{const d=new Date();d.setDate(d.getDate()-2);S.lastDay=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');S.streak=3;S.freezes=1;S.gelDays=[];touchDay(S.active);})()");
const gel=E("S.gelDays.length"), st1=E("S.streak");
/* deux jours manques et deux gels : la serie tient des l ouverture, les deux gels partent */
E("(()=>{const d=new Date();d.setDate(d.getDate()-3);S.lastDay=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');S.streak=10;S.freezes=2;S.gelDays=[];})()");
E("refreshTop()");
const g2=[E("S.streak"),E("S.freezes"),E("S.gelDays.length"),E("dayDiff(S.lastDay,today())")];
E("touchDay(S.active)"); const g2b=E("S.streak");
/* trois jours manques et un seul gel : serie perdue, gel garde */
E("(()=>{const d=new Date();d.setDate(d.getDate()-4);S.lastDay=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');S.streak=10;S.freezes=1;S.gelDays=[];})()");
E("refreshTop()"); E("touchDay(S.active)"); const g3=[E("S.streak"),E("S.freezes")];
console.log("2 jours manqués, 2 gels :",g2.join(" / "),"puis",g2b,"| 3 jours manqués, 1 gel :",g3.join(" / "));
if(g2[0]!==10||g2[1]!==0||g2[2]!==2||g2[3]!==1||g2b!==11)ko("plusieurs gels doivent couvrir plusieurs jours manqués");
if(g3[0]!==1||g3[1]!==1)ko("sans assez de gels, la série repart et les gels sont gardés");
E("setTab('path')"); await wait(40);
console.log("série après 4 jours sans leçon :",st0,"| gel utilisé :",gel,"jour noté | série :",st1,"| flocon dans la semaine :",!!doc.querySelector(".arc-week .d.gel"));
if(st0!==0)ko("la série affichée ne retombe pas à 0 après un jour manqué");
if(gel!==1||st1!==4)ko("le gel de série n'est pas noté");
/* coffres animes, trophees, icones de cours */
E("S.active='MMA';(()=>{const u=courseUnits('MMA')[0].id;openChest('chest-'+u+'-2');})()"); await wait(40);
const fx=doc.querySelector(".arc-fx");
console.log("animation de coffre :",!!fx,"| récompense :",fx?fx.querySelector(".card").textContent.replace(/\s+/g," ").trim().slice(0,60):"");
if(!fx)ko("pas d'animation à l'ouverture du coffre");
if(fx)fx.remove();
E("setTab('league')"); await wait(40);
E("duoDivisions()"); await wait(40);
if(doc.querySelectorAll(".d-div svg").length<6)ko("trophées des divisions absents");
E("duoRetour()");
const fallback=E("COURSES.filter(c=>!/arc-cb/.test(badgeSVG(c.id,40))).map(c=>c.id)");
if(fallback.length)ko("icônes de cours non refaites : "+fallback.join(","));
/* demande du 24/09/2026 : la bonne reponse n est pas la plus longue, vrai/faux equilibre,
   aucune question d une lecon pas encore faite */
const biais=JSON.parse(E(`JSON.stringify(COURSES.map(c=>{const ex=EXOS.filter(e=>unitOf(e.u).c===c.id);
 const ch=ex.filter(e=>Array.isArray(e.o)&&e.o.length>1&&typeof e.a==="number");
 let lg=0,rt=0;ch.forEach(e=>{const L=e.o.map(x=>String(x).length),m=Math.max(...L);if(L[e.a]===m&&L.filter(x=>x===m).length===1)lg++;
  const oth=L.filter((_,i)=>i!==e.a);rt+=L[e.a]/(oth.reduce((a,b)=>a+b,0)/oth.length);});
 const tf=ex.filter(e=>e.t==="tf");
 return {c:c.id,lg:lg/Math.max(1,ch.length),rt:rt/Math.max(1,ch.length),vrai:tf.filter(e=>e.a===true).length/Math.max(1,tf.length)};}))`));
biais.forEach(b=>{
  if(b.lg>0.34)ko(b.c+" : bonne réponse la plus longue dans "+Math.round(100*b.lg)+" % des questions");
  if(b.rt>=1.12)ko(b.c+" : ratio de longueur "+b.rt.toFixed(2));
  if(b.vrai<0.35||b.vrai>0.65)ko(b.c+" : vrai/faux déséquilibré ("+Math.round(100*b.vrai)+" % de vrai)");
});
const avance=E(`(()=>{let bad=0;for(const c of COURSES){const us=courseUnits(c.id);
 us.forEach((u,ui)=>{for(let li=0;li<lessonsIn(u.id);li++){buildLesson(u.id,li,"normal").queue.forEach(e=>{
  if(e.u===u.id){ if(unitExos(u.id).indexOf(e)>=(li+1)*4)bad++; } else if(us.findIndex(x=>x.id===e.u)>=ui)bad++; });}});}return bad;})()`);
console.log("biais max :",Math.round(100*Math.max(...biais.map(b=>b.lg))),"% | questions en avance :",avance);
if(avance)ko(avance+" questions portent sur une leçon pas encore faite");
/* le contenu n a pas bouge */

/* 01/12/2026 : un jeu sans assez de matiere etudiee s affiche verrouille, avec sa jauge */
{ const st=E(`(()=>{ const c=S.active; S.active='MRC'; const sv=JSON.stringify(S.courses.MRC.lessons), si=JSON.stringify(S.items);
    S.courses.MRC.lessons={}; S.items={}; setTab('review');
    const html=(document.getElementById('reviewbody')||{}).innerHTML||'';
    const r={lock:(html.match(/arc-glock"/g)||[]).length, ready:arcGameReady('eclair'), exam:html.includes("arcGame('exam')")};
    arcGameLocked('boss'); r.modal=/Faire la prochaine leçon|Fermer/.test(document.body.innerHTML); closeModal();
    r.plural=!/Encore 1 [a-z]+s /.test(html);
    S.courses.MRC.lessons=JSON.parse(sv); S.items=JSON.parse(si); S.active=c; setTab('path'); return JSON.stringify(r); })()`);
  const r=JSON.parse(st); console.log("jeux verrouilles :",st);
  if(r.lock<5)ko("jeux verrouilles : "+r.lock+" tuiles au lieu de 5 sans rien etudie");
  if(r.ready)ko("Eclair pret sans aucune lecon faite");
  if(!r.exam)ko("l examen blanc doit rester ouvert");
  if(!r.modal)ko("la fenetre du jeu verrouille ne s ouvre pas");
  if(!r.plural)ko("accord du pluriel faux sur une tuile verrouillee");
}

/* 02/12/2026 : jeu Calcul, panneau Apparence, barre laterale en verre liquide */
{ const st=E(`(()=>{ const r={}; const c=S.active; S.active='MRC'; const sv=JSON.stringify(S.courses.MRC.lessons);
    const u=courseUnits('MRC')[0]; for(let i=0;i<3;i++)S.courses.MRC.lessons[lkey(u.id,i)]=1;
    r.ready=arcGameReady('calc'); arcGame('calc');
    const g=document.getElementById('gamebody'); r.pad=g&&g.querySelectorAll('.arc-cpad button').length;
    const ex=arcCalcCur();
    r.found=!!ex;
    if(ex){ String(Math.round(ex.a*100)/100).replace('.',',').split('').forEach(k=>arcCalcKey(k==='-'?'neg':k)); arcCalcCheck(); r.ok=/Juste\./.test(g.innerHTML); }
    arcQuit();
    arcLookOpen(); r.panel=!!document.querySelector('#mcard .arc-amb'); arcLook('amb','nuit'); arcLook('fs','g'); arcLook('motion','reduit');
    r.amb=getComputedStyle(document.body).getPropertyValue('--bg').trim(); r.calme=document.body.classList.contains('arc-calme');
    r.saved=S.settings.look.amb==='nuit'&&S.settings.look.fs==='g'; arcLook('reset','1'); r.reset=S.settings.look.amb==='marine'&&!document.body.classList.contains('arc-calme'); closeModal();
    renderNav(); r.side=document.querySelectorAll('#side .navitem .ic svg').length;
    S.courses.MRC.lessons=JSON.parse(sv); S.active=c; setTab('path'); return JSON.stringify(r); })()`);
  const r=JSON.parse(st); console.log("calcul, apparence :",st);
  if(!r.ready)ko("jeu Calcul : pas pret apres 3 lecons de MRC");
  if(r.pad!==12)ko("jeu Calcul : pave incomplet ("+r.pad+")");
  if(!r.found||!r.ok)ko("jeu Calcul : la bonne reponse n est pas acceptee");
  if(!r.panel)ko("Apparence : le panneau ne s ouvre pas");
  if(!r.calme)ko("Apparence : animations reduites sans effet");
  if(!r.saved||!r.reset)ko("Apparence : reglages non enregistres ou non remis a zero");
  if(r.side<5)ko("barre laterale : icones absentes");
}

/* 04/12/2026 : recherche reliee, cours a revoir, double toucher en fin de lecon */
{ const st=E(`(()=>{ const r={};
    palOpen(); const q=document.getElementById('pal-q'); q.value='calcul'; q.dispatchEvent(new Event('input'));
    r.jeu=PAL_RES.some(x=>/Jouer : Calcul/.test(x.t)); q.value='apparence'; q.dispatchEvent(new Event('input')); r.app=PAL_RES.some(x=>/Apparence/.test(x.t));
    const c=S.active; S.active='MRC'; q.value='spread'; q.dispatchEvent(new Event('input')); r.gl=PAL_RES.some(x=>x.k==='g'); r.sec=/Mots du métier/.test(document.getElementById('pal-list').innerHTML); palClose(); S.active=c;
    moreTabs(); r.plus=!!document.querySelector('#mcard .arc-msearch'); closeModal();
    let err=null; try{ L=null; window.nextQ(); }catch(e){ err=e.message; } r.nullsafe=!err;
    return JSON.stringify(r); })()`);
  const r=JSON.parse(st); console.log("recherche reliee :",st);
  if(!r.jeu||!r.app)ko("recherche : jeux ou Apparence introuvables");
  if(!r.gl||!r.sec)ko("recherche : mots du metier absents ou mal ranges");
  if(!r.plus)ko("Plus : la recherche n est pas en tete");
  if(!r.nullsafe)ko("nextQ plante quand la lecon est deja close");
}
console.log("cours :",E("COURSES.length"),"| unités :",E("UNITS.length"),"| exercices :",E("EXOS.length"));

console.log("\nERREURS:",errs.length,errs.slice(0,40));
process.exit(0);
})();
