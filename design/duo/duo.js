/* =====================================================================
   COUCHE DUO (21/12/2026). Interface claire, ronde et animee : chemin de
   lecons, barre de six onglets, panneaux, pages, decor qui tombe.
   Tout passe par des enveloppes : ni le moteur ni les cours ne changent.
   Les dessins viennent de design/duo/art.js.
   ===================================================================== */
(function(){
  "use strict";
  if(typeof S==="undefined"||!window.DUO||!DUO.art||!document.getElementById("shell"))return;
  const A=DUO.art, $i=id=>document.getElementById(id), q1=(s,r)=>(r||document).querySelector(s), qa=(s,r)=>[...(r||document).querySelectorAll(s)];
  const X=typeof XP_X!=="undefined"?XP_X:1, pl=(n,s,p)=>n+" "+(n>1?(p||s+"s"):s), nb=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"\u202F");
  const D=()=>{ if(!S.duo||typeof S.duo!=="object")S.duo={}; return S.duo; };
  const wait=(f,ms)=>setTimeout(()=>{ try{ f(); }catch(e){ if(window.console)console.error("duo",e); } },ms);
  const calme=()=>document.body.classList.contains("arc-calme")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"], Maj=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const pose=k=>(typeof IMG!=="undefined"&&IMG[k])||"";
  const cours=id=>COURSES.find(c=>c.id===(id||S.active))||{};
  const visibles=()=>COURSES.filter(c=>!S.hidden.includes(c.id));
  const moiCfg=()=>(S.avatar&&S.avatar.cfg)||avatarCfg(S.name||"Corentin");
  const fmtDay=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"), jourKey=k=>{ const d=new Date(); d.setDate(d.getDate()+k); return fmtDay(d); };
  const pct=(a,b)=>Math.max(0,Math.min(100,Math.round(100*a/Math.max(1,b))));
  Object.assign(DUO,{q1,qa,D,wait,calme,pose,cours,moiCfg,pl,nb,pct});
  document.body.classList.add("duo");

  /* ---------------- 1. THEME : clair, sombre ou comme le telephone ---------------- */
  const mq=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):{matches:false};
  const __at=applyTheme;
  window.applyTheme=function(){
    const d=D(); if(!d.theme)d.theme="auto";
    if(d.theme==="auto")S.settings.theme=mq.matches?"dark":"light";
    __at.apply(null,arguments); teinte();
  };
  window.duoTheme=function(v){ D().theme=v; if(v!=="auto")S.settings.theme=v; applyTheme(); save(); sfx("click"); };
  const __tt=window.toggleTheme;
  if(__tt)window.toggleTheme=function(){ D().theme=S.settings.theme==="light"?"dark":"light"; return __tt.apply(null,arguments); };
  const auto=()=>{ if(D().theme==="auto"){ applyTheme(); save(); } };
  if(mq.addEventListener)mq.addEventListener("change",auto); else if(mq.addListener)mq.addListener(auto);
  /* la barre d etat prend la couleur du haut de l ecran affiche */
  function teinte(c){ const m=$i("meta-theme"); if(!m)return; const cl=S.settings.theme==="light";
    const on=q1(".screen.on"), id=on?on.id:""; m.setAttribute("content",c||(id==="sc-quests"?"#6539B3":id==="sc-league"?"#6D8FE8":id==="sc-profile"&&!$i("profilebody").classList.contains("reg")?bgMoi():cl?"#FFFFFF":"#141B20")); }
  const bgMoi=()=>(moiCfg().bg)||"#E15858";
  DUO.teinte=teinte;

  /* ---------------- 2. DECOR : neige, petales, bulles, feuilles ---------------- */
  const DECOS={auto:"Selon la saison",neige:"Neige",petales:"Pétales",bulles:"Bulles",feuilles:"Feuilles",aucun:"Aucun"};
  function deco(){ const k=D().deco||"auto"; if(k==="aucun")return ""; if(k!=="auto")return k; const m=new Date().getMonth();
    return m===11||m<2?"neige":m<5?"petales":m<8?"bulles":"feuilles"; }
  function decoHTML(){
    const k=deco(); if(!k||calme())return "";
    let h=""; const R=(a,b)=>a+Math.random()*(b-a);
    for(let i=0;i<26;i++){ const rond=k==="neige"&&i%5<3, s=rond?R(4,10):R(9,19), t=R(11,22), a=R(8,26)*(i%2?1:-1);
      h+=`<i style="left:${R(-2,98).toFixed(1)}%;--s:${a.toFixed(0)}px;--r:${R(60,300).toFixed(0)}deg;animation-duration:${t.toFixed(1)}s;animation-delay:-${R(0,t).toFixed(1)}s">${rond?`<b style="width:${s.toFixed(0)}px;height:${s.toFixed(0)}px"></b>`:A.floc(k,Math.round(s))}</i>`; }
    return h; }

  /* ---------------- 3. BARRE DU HAUT ---------------- */
  function haut(){
    const t=$i("mtop"); if(!t||t.dataset.duo)return; t.dataset.duo="1";
    const cache=["mt-gems","mt-xp"].map(id=>{ const n=$i(id); return `<span id="${id}">${n?n.textContent:0}</span>`; }).join("");
    t.innerHTML=`<button class="dt-av arc-avbtn" id="mt-av" type="button" onclick="duoProfil()" aria-label="Profil"></button>
      <button class="dt-st dt-c arc-cpill" id="mt-course" type="button" aria-label="Changer de cours"></button>
      <button class="dt-st dt-f s-fire" type="button" onclick="duoSerie()" aria-label="Série">${A.flame(23)}<span id="mt-streak">0</span></button>
      <button class="dt-st dt-e s-heart" type="button" onclick="duoPanneau('energie',this)" aria-label="Énergie">${A.energy(29)}<span id="mt-hearts">5</span></button>
      <span hidden>${cache}</span>`;
    $i("mt-course").onclick=function(){ duoPanneau("cours",this); };
  }
  const INF='<svg class="dt-inf" viewBox="0 0 26 14" width="24" height="13" aria-label="illimitée"><path d="M7 2.200a4.800 4.800 0 1 0 0 9.600c4.500 0 7.500-9.600 12-9.600a4.800 4.800 0 1 1 0 9.600c-4.500 0-7.500-9.600-12-9.600z" fill="none" stroke="currentColor" stroke-width="3.700"/></svg>';
  function faites(cid){ let n=0,t=0; courseUnits(cid||S.active).forEach(u=>{ n+=unitDone(u.id); t+=lessonsIn(u.id); }); return [n,t]; }
  function hautMaj(){
    const c=$i("mt-course"), av=$i("mt-av"), e=$i("mt-hearts"); if(!c||!$i("mtop").dataset.duo)return;
    c.innerHTML=A.course(S.active,29)+`<span class="nb">${faites()[0]}</span>`; c.style.color=A.courseCol(S.active);
    if(av)av.innerHTML=A.avatar(moiCfg(),48,{rond:1});
    if(e)e.innerHTML=S.settings.hearts?S.hearts:INF;
    const g=$i("mtop").querySelector(".dt-f"); if(g){ const f=S.lastDay===today(); g.classList.toggle("gris",!f); g.firstElementChild.outerHTML=A.flame(23,!f); }
  }
  const __rt=refreshTop;
  window.refreshTop=function(){ __rt.apply(null,arguments); try{ hautMaj(); }catch(e){} };

  /* ---------------- 4. BARRE DU BAS : six onglets, et le menu Plus ---------------- */
  const BAR=["path","review","quests","league"], NOM={path:"Apprendre",review:"Parties",quests:"Quêtes",league:"Ligue",feed:"Fil d'actualité",more:"Plus",shop:"Boutique",profile:"Profil",exam:"Examen",tasks:"Missions",habits:"Habitudes",errors:"Mes erreurs",courses:"Mes cours"};
  let ONG="path", AV="path";
  function pastille(id){ try{
      if(id==="review")return dueItems(S.active,99).length>0;
      if(id==="feed")return (D().fil||[]).some(p=>p.t>(D().filVu||0))||cadeauPret();
      if(id==="quests")return ((S.quests||{}).list||[]).some(q=>q.done&&!(D().qVu||{})[S.quests.date+q.k]);
    }catch(e){} return false; }
  function barre(){
    const mt=$i("mtabs"), vis=visibleTabs().map(t=>t.id);
    if(mt){ const l=BAR.filter(id=>vis.includes(id)).concat("feed");
      mt.innerHTML=l.map(id=>`<button class="navitem${ONG===id?" on":""}" data-tab="${id}" type="button" aria-label="${NOM[id]}" title="${NOM[id]}"><span class="ic">${A.tab(id,30)}${pastille(id)?'<i class="pt"></i>':""}</span></button>`).join("")
        +`<button class="navitem${l.includes(ONG)?"":" on"}" id="arc-more" type="button" onclick="moreTabs()" aria-label="Plus" title="Plus"><span class="ic">${A.tab("plus",30)}</span></button>`; }
    const side=$i("side");
    if(side){ qa(".navitem[data-tab]",side).forEach(b=>{ const ic=q1(".ic",b); if(ic)ic.innerHTML=A.tab(b.dataset.tab,32); b.lastChild.nodeType===3&&(b.lastChild.data=NOM[b.dataset.tab]||b.lastChild.data); b.classList.toggle("on",b.dataset.tab===ONG); });
      const te=$i("tele-side"); if(te&&q1(".ic",te))q1(".ic",te).innerHTML=A.tab("tele",32);
      const lg=q1('.navitem[data-tab="league"]',side); if(!q1('[data-tab="feed"]',side)){ const f=`<button class="navitem${ONG==="feed"?" on":""}" data-tab="feed" type="button"><span class="ic">${A.tab("feed",32)}</span>${NOM.feed}</button>`; lg?lg.insertAdjacentHTML("afterend",f):side.insertAdjacentHTML("beforeend",f); } }
    if(typeof bindNav==="function")bindNav();
    qa('.navitem[data-tab="feed"]').forEach(b=>{ b.onclick=()=>setTab("feed"); });
  }
  const __rn=renderNav;
  window.renderNav=function(){ __rn.apply(null,arguments); barre(); };
  /* menu Plus : feuille qui sort de derriere la barre du bas */
  const __mt=window.moreTabs;
  window.moreTabs=function(){
    const m=$i("modal"); if(m.classList.contains("duo-plus")&&m.classList.contains("on")){ closeModal(); return; }
    __mt.apply(null,arguments);
    const box=q1("#mcard .arc-more"); if(!box)return;
    m.classList.add("duo-plus");
    const ordre=["shop","profile","exam","tasks","habits","errors","courses"];
    qa("button",box).forEach(b=>{ const x=/setTab\('(\w+)'\)/.exec(b.getAttribute("onclick")||""), id=x?x[1]:(b.hasAttribute("data-tele")||/teleOpen/.test(b.getAttribute("onclick")||"")?"tele":"plus");
      if(BAR.includes(id)){ b.remove(); return; }
      const nom=NOM[id]||(id==="tele"?"Télécommande":b.textContent.trim());
      b.innerHTML=`<span class="pi">${A.tab(id,30)}</span><span>${nom}</span>`; b.style.order=ordre.indexOf(id)<0?20:ordre.indexOf(id); });
    const s=q1("#mcard .arc-msearch"); if(s){ s.innerHTML=`<span class="pi">${A.tab("search",30)}</span><span>Rechercher</span>`; box.appendChild(s); s.style.order=19; }
    qa(".navitem").forEach(b=>b.classList.toggle("on",b.id==="arc-more"));
  };
  /* une feuille se referme en glissant : l etat change tout de suite, l image suit */
  const __om=openModal, __cm=closeModal;
  window.openModal=function(){ const m=$i("modal"); m.classList.remove("duo-plus","duo-out"); return __om.apply(null,arguments); };
  window.closeModal=function(){ const m=$i("modal"), on=m.classList.contains("on"), plus=m.classList.contains("duo-plus"); __cm.apply(null,arguments);
    if(on){ m.classList.add("duo-out"); setTimeout(()=>{ m.classList.remove("duo-out"); if(!m.classList.contains("on"))m.classList.remove("duo-plus"); },plus?210:150); if(plus)barreOn(); } };
  document.addEventListener("click",e=>{ const m=$i("modal"); if(m&&m.classList.contains("duo-plus")&&m.classList.contains("on")&&e.target===m)closeModal(); });
  function barreOn(){ const l=qa("#mtabs .navitem[data-tab]").map(b=>b.dataset.tab); qa(".navitem").forEach(b=>b.classList.toggle("on",b.id==="arc-more"?!l.includes(ONG):b.dataset.tab===ONG)); }

  if(!$i("sc-feed")){ $i("sc-lesson").insertAdjacentHTML("beforebegin",'<section class="screen" id="sc-feed"><div class="scroll" id="feedbody"></div></section>'); }
  const __st=setTab;
  window.setTab=function(t){
    panFerme(true); pagesFerme(); const m=$i("modal"); if(m&&m.classList.contains("duo-plus")&&m.classList.contains("on"))closeModal();
    if(t!=="profile")AV=t; ONG=t;
    let r; if(t==="feed"){ __st("feed"); show("feed"); filRendu(); } else r=__st.apply(null,arguments);
    barreOn(); qa("#mtabs .navitem[data-tab]").forEach(b=>{ const p=q1(".pt",b), w=pastille(b.dataset.tab); if(p&&!w)p.remove(); else if(!p&&w)q1(".ic",b).insertAdjacentHTML("beforeend",'<i class="pt"></i>'); });
    return r; };
  const __sh=show;
  window.show=function(id){ if(id==="lesson"||id==="intro"||id==="game"){ panFerme(true); pagesFerme(); } __sh.apply(null,arguments);
    const b=document.body, f=b.classList.contains("arc-focus"); b.dataset.ecran=id; b.classList.toggle("duo-nu",!f&&id!=="path"); titre(id); teinte(); };

  /* ---------------- 5. TITRES D ECRAN ---------------- */
  const TITRE={exam:"Examen",tasks:"Missions",habits:"Habitudes",errors:"Mes erreurs",courses:"Mes cours",review:"Joue des parties",feed:"Fil d'actualité",shop:"Boutique"};
  function titre(id){ const sc=$i("sc-"+id); if(!sc||!TITRE[id])return; let h=q1(":scope>.duo-h",sc);
    if(!h){ h=document.createElement("header"); h.className="duo-h"; sc.insertBefore(h,sc.firstChild); const sb=q1(":scope>.scroll",sc); if(sb)sb.addEventListener("scroll",()=>h.classList.toggle("ombre",sb.scrollTop>4),{passive:true}); }
    h.innerHTML=`<h1>${TITRE[id]}</h1>${id==="shop"?`<span class="dh-g">${A.gem(22)}<b>${S.gems}</b></span>`:id==="feed"?`<button type="button" class="dh-b" onclick="duoNotif()" aria-label="Notifications">${A.bell(25)}${cadeauPret()?'<i class="pt"></i>':""}</button>`:""}`; }

  /* ---------------- 6. LE CHEMIN ---------------- */
  const UC=[["#00C590","#009970","#1FCE9F"],["#FD79C8","#C55F9D","#FE93D3"]];
  const DEC=[0,33,50,-33,-50,-33,33,50,33,-33,-50,-33];
  const SORTE=["etoile","etoile","cours","haltere","etoile","livre","haltere","cours"];
  const glyphe=(k,s)=>k==="cours"?A.courseGlyph(S.active,s||38,"var(--ng,rgba(0,0,0,.18))"):A.node(k,s||40);
  const etoiles=(n,on)=>`<span class="dn-et${on?" on":""}">${[0,1,2].map(i=>`<svg viewBox="0 0 24 24" width="21" height="21">${A.star(12,12.500,10,i<n&&on?"#FFC200":"var(--gris)")}</svg>`).join("")}</span>`;
  function chemin(){
    const cid=S.active, c=S.courses[cid], us=courseUnits(cid), nx=nextLessonExists(), ex=isExpress(), bo=typeof boostOn==="function"&&boostOn(); let h="";
    us.forEach((u,ui)=>{
      const un=unitUnlocked(u.id), nL=lessonsIn(u.id), done=unitDone(u.id), sg=ui%2?-1:1, uc=UC[ui%2]; let libre=un, r="";
      for(let li=0;li<nL;li++){
        const st=c.lessons[lkey(u.id,li)], x=DEC[li%DEC.length]*sg, so=SORTE[li%SORTE.length], now=!st&&nx&&nx.u===u.id&&nx.l===li;
        const ouvert=!!st||(libre&&un), av=!st&&!now&&li===0&&ui>0; if(!st)libre=false;
        const k=now?"now":st?"fait":av?"avance":ouvert&&ex?"ouvert":"lock";
        r+=`<div class="noderow${li%3===2?" et":""}" style="--x:${x}px"><button type="button" class="node ${st?"done"+(st>=3?" gold":""):k}${now&&bo?" boost":""}" data-n="l" data-u="${u.id}" data-l="${li}" aria-label="Leçon ${li+1}, ${st?"terminée":now?"à faire":ouvert?"disponible":"verrouillée"}" onclick="duoNoeud(this)">
          ${now?'<span class="ring"></span>':""}<span class="disc"></span><span class="lu"></span><span class="glyph">${glyphe(av?"avance":so)}</span>${now?'<span class="eclat"></span><svg class="foudre" viewBox="0 0 100 84"><path d="M4 58 24 50 34 58 56 34 74 36 96 12"/><path d="M8 66 30 60 44 66 64 44 80 46"/></svg>':""}</button>
          ${av?`<span class="dn-av">${bo?A.bolt(15,"#8A5CE6"):""}AVANCER ICI ?</span>`:""}${li%3===2?etoiles(st||0,!!st):""}
          ${li===(sg>0?4:1)&&nL>4?pathChar(ui,"right").replace('class="pathchar"',`class="pathchar${un&&(st||now)?"":" gris"}"`):""}</div>`;
        if(li>0&&(li%3===2||(nL<3&&li===nL-1))){
          const ck=`chest-${u.id}-${li}`, got=c.lessons[ck], pret=done>li&&!got;
          r+=`<div class="noderow cof" style="--x:0px"><button type="button" class="node chest ${got?"got":pret?"ready":"lock"}" data-n="c" data-u="${u.id}" data-l="${li}" data-c="${ck}" aria-label="${got?"Coffre ouvert":pret?"Ouvrir le coffre":"Coffre verrouillé"}" onclick="duoNoeud(this)">
            ${A.chest(got||pret?"bois":"gris",78,!!got)}</button></div>`; }
      }
      const cr=c.crowns[u.id], can=unitComplete(u.id)||ex, lg=nx&&nx.u===u.id&&nx.l<0;
      r+=`<div class="noderow" style="--x:0px"><button type="button" class="node ${cr?"done legend":can?(lg?"now legend":"ouvert legend"):"lock legend"}" data-n="t" data-u="${u.id}" aria-label="${cr?"Épreuve légendaire validée":"Épreuve légendaire"}" onclick="duoNoeud(this)">${lg?'<span class="ring"></span>':""}<span class="disc"></span><span class="lu"></span><span class="glyph">${A.node("coupe",44)}</span></button></div>`;
      h+=`<section class="du" data-i="${ui}" data-u="${u.id}" style="--u:${uc[0]};--ud:${uc[1]};--ul:${uc[2]}">${ui?`<h2 class="unitbar du-sep"><span>${esc(u.t)}</span></h2>`:""}<div class="pathnodes">${r}</div></section>`;
    });
    return h;
  }
  let vuCours="", vuNx="";
  const __rp=renderPath;
  window.renderPath=function(){
    const b=$i("pathbody"); if(!b)return __rp.apply(null,arguments);
    const y=b.scrollTop; popFerme(true);
    __rp.apply(null,arguments);
    const cal=qa(".card",b).find(n=>/calibIntro\(/.test(n.innerHTML)), niv=qa(".rowline",b).find(n=>/recalib\(/.test(n.innerHTML));
    const pex=q1(".pex-end",b), mm=q1(".mm-end",b);
    b.innerHTML=chemin();
    if(cal){ cal.classList.add("d-calib"); b.insertBefore(cal,b.firstChild); }
    const f=document.createElement("div"); f.className="d-fin"; [niv,pex,mm].forEach(n=>n&&f.appendChild(n)); b.appendChild(f);
    if(pex){ const s=q1(".arc-sec",pex); if(s)s.outerHTML='<h2 class="du-sep"><span>Pour finir</span></h2>'; }
    const pb=pex&&q1(".arc-play",pex), mb=mm&&q1(".arc-play",mm);
    if(pb)rangee(pb,A.tab("exam",40)); if(mb)rangee(mb,A.tab("search",40));
    calque(); defile();
    const nx=nextLessonExists(), k=nx?nx.u+"-"+nx.l:"fin";
    if(vuCours!==S.active||vuNx!==k){ if(cal)scr(b,0); else centre(false); } else b.scrollTop=y;
    vuCours=S.active; vuNx=k;
  };
  /* gros bouton de l ancien design remis au format rangee : icone, titre, sous-titre */
  function rangee(b,ic){ const t=q1(".pt",b); if(!t)return; b.className="dr"; b.removeAttribute("style"); b.innerHTML=`<span class="di">${ic}</span><span class="dx">${t.innerHTML}</span>${A.chev("d",11)}`; }
  DUO.rangee=rangee;
  const scr=(b,y,doux)=>{ if(b.scrollTo)b.scrollTo({top:Math.max(0,y),behavior:doux&&!calme()?"smooth":"instant"}); else b.scrollTop=Math.max(0,y); };
  function centre(doux){ const b=$i("pathbody"), n=b&&(q1(".node.now",b)||q1(".node.avance",b)); if(!n)return;
    const r=n.getBoundingClientRect(), rb=b.getBoundingClientRect(); if(!rb.height)return; scr(b,b.scrollTop+r.top-rb.top-rb.height*.47,doux); }
  window.duoCentre=()=>{ sfx("click"); centre(true); };

  /* calque fixe : bandeau du module, tuiles, vague, bouton fleche, decor */
  function calque(){
    const sc=$i("sc-path"); let o=$i("duo-ov"); const k=deco();
    if(!o){ o=document.createElement("div"); o.id="duo-ov"; sc.appendChild(o); $i("pathbody").addEventListener("scroll",()=>{ if(!calque.t){ calque.t=requestAnimationFrame(()=>{ calque.t=0; defile(); }); } },{passive:true}); }
    const sig=k+calme(); if(o.dataset.k!==sig){ o.dataset.k=sig;
      o.innerHTML=`<div class="d-deco d-${k}" aria-hidden="true">${decoHTML()}</div><div class="d-ban" id="d-ban">${k?A.cap(k):""}<button type="button" class="d-bt" onclick="duoModules()"><span class="k"></span><span class="t"></span></button><button type="button" class="d-bg" aria-label="Leçon du module">${A.node("livre",30)}</button></div>
        <div class="d-tu" id="d-tu"></div>${k?A.vague(k):""}<button type="button" class="d-fl" id="d-fl" aria-label="Revenir à la leçon en cours" onclick="duoCentre()"><svg viewBox="0 0 24 24" width="25" height="25"><path d="M12 20V4.500M5.500 11 12 4.300 18.500 11" fill="none" stroke="currentColor" stroke-width="2.900" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`; }
    tuiles(); $i("d-ban").dataset.i=""; }
  function tuiles(){
    const h=new Date().getHours(), c=dayChests(), due=dueItems(S.active,999).length, boss=arcGameReady("boss"), t=$i("d-tu"); if(!t)return;
    const mat=h<12&&!c.matin, soir=h>=18&&!c.soir, lab=mat||soir?"Prêt":h<18?(h<12?"18 h":(18-h)+" h"):"Demain";
    const T=(cls,bg,art,l,act,al,b)=>`<button type="button" class="dtu ${cls}" style="${bg}" onclick="${act}" aria-label="${al}"><span class="a">${art}</span><span class="l">${l}</span>${b?'<i class="b">!</i>':""}</button>`;
    t.innerHTML=T("","--a:#2B8CFF;--b:#2563C2;--c:#1D4C96",A.chest(h<12?"matin":"soir",47),lab,"duoCoffreJour()","Coffre du jour, "+lab,mat||soir)
      +T("mas","--a:#1F63D0;--b:#0B47A8;--c:#0A2F70",`<img src="${pose(due?"m_k1":"m_k5")}" alt="" draggable="false">`,due?(due>99?"99+":due):"À jour",due?"startPractice('review')":"setTab('review')",due?due+" rappels à faire":"Rappels à jour",due>0)
      +T("mas","--a:#7ACDFF;--b:#1AA6F5;--c:#167FBC",`<img src="${pose(boss?"m_d0":"m_d6")}" alt="" draggable="false" ${boss?"":'class="gris"'}>`,"Boss",boss?"arcGame('boss')":"arcGameLocked('boss')","Boss du module"); }
  window.duoCoffreJour=function(){ const h=new Date().getHours(), c=dayChests(), m=h<12&&!c.matin, s=h>=18&&!c.soir;
    openModal(`<div class="d-mc">${A.chest(h<12?"matin":"soir",120)}</div><h2>${m?"Coffre du matin":"Coffre du soir"}</h2><p>${m?"Termine une leçon avant midi pour l'ouvrir : une potion x2 et 15 gemmes.":s?"Termine une leçon ce soir pour l'ouvrir : une potion x1,5 et 15 gemmes.":h>=18?"Déjà ouvert. Le prochain t'attend demain matin.":"Il s'ouvre à 18 h, dès que tu termines une leçon."}</p>
      ${m||s?`<button class="btn" onclick="closeModal();arcResume()">C'est parti</button>`:`<button class="btn" onclick="closeModal()">D'accord</button>`}`); };
  /* pendant le defilement : le bandeau prend le nom et la couleur du module visible */
  function defile(){
    const b=$i("pathbody"), ban=$i("d-ban"), fl=$i("d-fl"); if(!b||!ban)return;
    const rb=b.getBoundingClientRect(), lim=rb.top+ban.offsetTop+ban.offsetHeight+4; let cur=null;
    for(const s of qa(".du",b)){ if(!cur||s.getBoundingClientRect().top<=lim)cur=s; else break; }
    if(cur&&ban.dataset.i!==cur.dataset.i){ ban.dataset.i=cur.dataset.i; const u=unitOf(+cur.dataset.u), uc=UC[cur.dataset.i%2], n=unitDone(u.id), t=lessonsIn(u.id);
      ban.style.setProperty("--u",uc[0]); ban.style.setProperty("--ud",uc[1]); q1(".k",ban).textContent=u.n+(n>=t?", terminé":", leçon "+(n+1)+" sur "+t); q1(".t",ban).textContent=u.t; q1(".d-bg",ban).onclick=()=>openGuide(u.id);
      b.style.setProperty("--ban",ban.offsetHeight+"px"); $i("d-tu").style.top=(ban.offsetTop+ban.offsetHeight+14)+"px"; }
    const n=q1(".node.now",b); if(fl){ if(!n){ fl.className="d-fl"; return; } const r=n.getBoundingClientRect(), up=r.bottom<lim, dn=r.top>rb.bottom-70; fl.className="d-fl"+(up||dn?" on":"")+(dn?" bas":""); }
  }

  /* bulle d un noeud : elle sort du noeud, large comme le bandeau */
  let POP=null;
  function popFerme(sec){ const p=POP; if(!p)return; POP=null; const b=$i("pathbody"); if(b)b.classList.remove("d-pop"); if(sec||calme()){ p.remove(); return; } p.classList.add("out"); setTimeout(()=>p.remove(),130); }
  window.duoPopFerme=()=>{ popFerme(true); sfx("click"); };
  window.duoNoeud=function(n){
    if(POP&&POP.parentNode===n.parentNode){ popFerme(); return; } popFerme(); sfx("click");
    const k=n.dataset.n, uid=+n.dataset.u, li=+n.dataset.l, u=unitOf(uid), cl=n.classList, bo=typeof boostOn==="function"&&boostOn(), nL=lessonsIn(uid);
    if(k==="c"){ if(cl.contains("ready")){ openChest(n.dataset.c); return; } }
    const xp=Math.round((k==="t"?30:10)*X*(bo?S.boost.m:1)), eclair=bo?` ${A.bolt(17,"#8A5CE6")} ${xp} XP`:` +${xp} XP`;
    let t="", s="", b1="", a1="", b2="", a2="", cls="";
    const sec=k==="l"&&window.arcSec?arcSec(uid,li):"";
    if(k==="c"){ t="Coffre"; if(cl.contains("got")){ s="Tu l'as déjà ouvert."; } else { cls="lock"; s=`Termine la leçon ${li+1} de ce module pour l'ouvrir.`; } }
    else if(k==="t"){ t="Épreuve légendaire"; if(cl.contains("lock")){ cls="lock"; s="Termine toutes les leçons du module pour la passer."; b1="VERROUILLÉ"; }
      else { s=cl.contains("done")?"Couronne gagnée. Tu peux la repasser quand tu veux.":"Une épreuve sur tout le module. Elle ouvre la suite."; b1=(cl.contains("done")?"REPASSER":"COMMENCER")+eclair; a1=`startLesson(${uid},-1)`; } }
    else { t=sec||"Leçon "+(li+1);
      const libre=cl.contains("done")||cl.contains("now")||cl.contains("ouvert")||(cl.contains("avance")&&unitUnlocked(uid));
      if(cl.contains("done")){ s=`Leçon ${li+1} sur ${nL}`; b1="REFAIRE"+eclair; a1=`startLesson(${uid},${li})`; b2="LIRE LA LEÇON"; a2=`openGuide(${uid})`; }
      else if(libre){ s=cl.contains("now")?"":`Leçon ${li+1} sur ${nL}`; b1="COMMENCER"+eclair; a1=`arcStart(${uid},${li})`; b2="PASSER AU QUIZ"; a2=`startLesson(${uid},${li})`; }
      else if(cl.contains("avance")){ t=u.t; const us=courseUnits(S.active), p=us[us.findIndex(x=>x.id===uid)-1], can=p&&unitComplete(p.id); s=`Il faut la couronne du module ${esc(p?p.n.replace(/^\D+/,""):"précédent")} pour avancer ici.`;
        b1=can?"PASSER L'ÉPREUVE":"REPRENDRE MA LEÇON"; a1=can?`startLesson(${p.id},-1)`:"arcResume()"; b2="LIRE LA LEÇON"; a2=`openGuide(${uid})`; }
      else { cls="lock"; s="Termine toutes les leçons précédentes pour débloquer celle-ci."; b1="VERROUILLÉ"; } }
    if(bo&&b1&&!cls)cls="boost";
    const p=document.createElement("div"); p.className="d-bul "+cls; p.setAttribute("role","dialog"); p.setAttribute("aria-label",t);
    p.innerHTML=`<i class="fl"></i><b class="t">${esc(t)}</b>${s&&!(bo&&a1&&k==="l")?`<span class="s">${s}</span>`:""}${b1?`<button type="button" class="bt" ${a1?`onclick="duoPopFerme();${a1}"`:"disabled"}><span class="sh"></span><span class="tx">${b1}</span><i class="et"></i></button>`:""}${bo&&a1?`<span class="s c">XP bonus pendant <b>${boostLeft()}</b></span>`:""}${b2?`<button type="button" class="b2" onclick="duoPopFerme();${a2}">${b2}</button>`:""}`;
    n.parentNode.appendChild(p); POP=p; $i("pathbody").classList.add("d-pop"); p.offsetWidth; p.classList.add("on");
    const b=$i("pathbody"), rb=b.getBoundingClientRect(), r=n.getBoundingClientRect(), bas=r.bottom+p.offsetHeight+24-(rb.bottom-34), hautN=rb.top+($i("d-ban")?$i("d-ban").offsetTop+$i("d-ban").offsetHeight:0)+16;
    if(rb.height){ if(bas>0)scr(b,b.scrollTop+Math.min(bas,r.top-hautN),true); else if(r.top<hautN)scr(b,b.scrollTop+r.top-hautN,true); }
  };
  document.addEventListener("click",e=>{ if(POP&&e.target.closest&&!e.target.closest(".d-bul,.node"))popFerme(); });

  /* ---------------- 7. PANNEAUX SOUS LA BARRE DU HAUT ---------------- */
  let PAN=null;
  function panFerme(sec){ const p=PAN; if(!p)return; PAN=null; p.classList.remove("on"); document.body.classList.remove("duo-pan"); if(sec)p.remove(); else setTimeout(()=>p.remove(),300); }
  window.duoPanFerme=()=>panFerme();
  window.duoPanneau=function(k,btn){
    const deja=PAN&&PAN.dataset.k===k; if(PAN){ panFerme(!deja); if(deja)return; } popFerme(); sfx("click");
    const d=document.createElement("div"); d.className="d-pan"; d.dataset.k=k;
    d.innerHTML=`<div class="v" onclick="duoPanFerme()"></div><div class="p"><i class="fl"></i>${k==="cours"?panCours():panEnergie()}</div>`;
    const c=$i("center"), top=$i("mtop"), r=top.getBoundingClientRect(), rc=c.getBoundingClientRect(); d.style.top=(r.bottom-rc.top+7)+"px"; c.appendChild(d);
    const br=(btn||$i("mt-course")).getBoundingClientRect(); q1(".fl",d).style.left=(br.left-rc.left+Math.min(br.width/2,40))+"px";
    PAN=d; document.body.classList.add("duo-pan"); d.offsetWidth; d.classList.add("on");
    const a=q1(".pc.on",d); if(a&&a.scrollIntoView&&a.offsetLeft>220)a.parentNode.scrollLeft=a.offsetLeft-24;
  };
  function panCours(){
    const vu=visibles(), act=vu.filter(c=>c.id===S.active||faites(c.id)[0]>0), neuf=vu.filter(c=>!act.includes(c)), [n,t]=faites(), cr=Object.keys(S.courses[S.active].crowns||{}).length, un=courseUnits(S.active).length;
    act.sort((a,b)=>(b.id===S.active)-(a.id===S.active)||String(S.courses[b.id].lastDay||"").localeCompare(String(S.courses[a.id].lastDay||"")));
    const C=c=>`<button type="button" class="pc${c.id===S.active?" on":""}" onclick="duoCours('${c.id}')"><span class="cb">${A.course(c.id,70)}</span><b>${esc(c.short)}</b></button>`;
    return `<div class="pl">${act.map(C).join("")}<button type="button" class="pc plus" onclick="duoTousCours()"><span class="cb"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></span><b>Cours</b></button></div>
      <div class="ps"><div class="pr"><b>${n}</b><span class="br"><i style="width:max(18px,${pct(n,t)}%);background:${A.courseCol(S.active)}"></i></span><b>${t}</b></div>
        <p>Tu as fait ${pl(n,"leçon")} sur ${t} dans ${esc(cours().short)}, et gagné ${pl(cr,"couronne")} sur ${un}.</p><button type="button" class="lien" style="color:${A.courseCol(S.active)}" onclick="duoModules()">VOIR LES MODULES</button></div>
      ${neuf.length?`<hr><h3>Nouveaux cours</h3><div class="pl">${neuf.map(C).join("")}</div>`:""}`;
  }
  function panEnergie(){
    const inf=!S.settings.hearts, n=S.hearts, min=inf||n>=5?0:Math.max(1,Math.ceil(HEART_MIN-(Date.now()-S.heartTs)/6e4));
    return `<div class="pe"><h3>Énergie</h3><div class="eb"><span class="br"><i style="width:${inf?100:n*20}%"></i><b>${inf?INF:n+" / 5"}</b></span>${A.energy(44)}</div>
      ${inf?"":`<p>${n>=5?"Ton énergie est pleine. Une erreur en coûte une.":"Prochaine recharge dans "+pl(min,"minute")+"."}</p><button type="button" class="btn blue" ${n>=5?"disabled":""} onclick="duoPanFerme();refillHearts()">Recharger ${A.gem(18)} 90</button>`}</div>`;
  }
  window.duoCours=function(id){ const m=id===S.active; if(!m)setCourse(id); refreshTop(); barre(); if(PAN)qa(".pc",PAN).forEach(b=>b.classList.toggle("on",(b.getAttribute("onclick")||"").includes("'"+id+"'"))); sfx("click"); setTimeout(()=>{ panFerme(); if(ONG!=="path")setTab("path"); },m?0:140); };

  /* ---------------- 8. PAGES : elles montent du bas ou poussent depuis la droite ---------------- */
  const PG=[];
  function page(html,o){ o=o||{}; popFerme(true); panFerme(true);
    const d=document.createElement("div"); d.className="duo-page "+(o.de==="droite"?"droite":"bas")+(o.cls?" "+o.cls:""); d.setAttribute("role","dialog"); d.setAttribute("aria-label",o.nom||"Page");
    d.innerHTML=`${o.nue?"":`<header class="dp-h"><button type="button" class="x" onclick="duoRetour()" aria-label="${o.de==="droite"?"Retour":"Fermer"}">${o.de==="droite"?'<svg viewBox="0 0 24 20" width="24" height="20"><path d="M22 10H3M10 2.500 2.500 10l7.500 7.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>':A.cross(25)}</button><b>${o.titre||""}</b><span class="r">${o.droite||""}</span></header>`}${html}`;
    if(PG.length)PG[PG.length-1].classList.add("recule"); $i("center").appendChild(d); PG.push(d); d.offsetWidth; d.classList.add("on"); return d; }
  window.duoRetour=function(){ const d=PG.pop(); if(!d)return; sfx("click"); d.classList.remove("on"); if(PG.length)PG[PG.length-1].classList.remove("recule"); setTimeout(()=>d.remove(),calme()?0:320); teinte(); };
  function pagesFerme(){ while(PG.length)PG.pop().remove(); }
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ if(PG.length)duoRetour(); else if(PAN)panFerme(); else popFerme(); } });
  Object.assign(DUO,{page,scr,barre,titre,faites,deco,DECOS,etoiles,visibles,UC,popFerme,panFerme,pagesFerme,maj:()=>{ calque(); defile(); },MOIS,Maj,jourKey,INF,bgMoi});
  /* lus a chaque appel : Object.assign figerait leur valeur du chargement */
  Object.defineProperties(DUO,{avant:{get:()=>AV},onglet:{get:()=>ONG}});

  /* tous les modules : liste avec avancement, on saute a celui qu on veut */
  window.duoModules=function(){ const c=S.courses[S.active];
    page(`<div class="dp-b"><div class="d-mods">${courseUnits(S.active).map((u,i)=>{ const n=unitDone(u.id), t=lessonsIn(u.id), un=unitUnlocked(u.id), uc=UC[i%2];
      return `<button type="button" class="dm${un?"":" lock"}" style="--u:${un?uc[0]:"var(--gris)"};--ud:${un?uc[1]:"var(--grisd)"}" onclick="duoAller(${i})"><span class="k">${esc(u.n)}${c.crowns[u.id]?", couronne gagnée":n>=t?", épreuve à passer":""}</span><b>${esc(u.t)}</b><span class="br"><i style="width:${pct(n,t)}%"></i></span><em>${n} / ${t}</em></button>`; }).join("")}</div></div>`,{titre:esc(cours().name||cours().short),nom:"Modules"}); };
  window.duoAller=function(i){ pagesFerme(); if(ONG!=="path")setTab("path"); const b=$i("pathbody"), s=qa(".du",b)[i]; if(!s)return; const ban=$i("d-ban"); scr(b,b.scrollTop+s.getBoundingClientRect().top-b.getBoundingClientRect().top-(ban?ban.offsetTop+ban.offsetHeight:0)+8,true); };
  /* liste de tous les cours : groupes repliables, choix, puis continuer */
  let CH="";
  window.duoTousCours=function(){ CH=""; try{ if(window.arcApplyCats)arcApplyCats(); }catch(e){}
    const L=(c)=>`<button type="button" class="dc" data-c="${c.id}" onclick="duoChoix('${c.id}')">${A.course(c.id,40)}<b>${esc(c.name.split(" : ")[0])}</b></button>`;
    const neuf=visibles().filter(c=>faites(c.id)[0]===0).slice(0,3);
    page(`<div class="dp-b d-cours">${neuf.length?`<details open><summary>Nouveaux cours${A.chev("d",10)}</summary>${neuf.map(L).join("")}</details>`:""}${catList().map(k=>{ const l=catCourses(k.id).filter(c=>!S.hidden.includes(c.id)); return l.length?`<details open><summary>${esc(k.nm)}${A.chev("d",10)}</summary>${l.map(L).join("")}</details>`:""; }).join("")}
      <button type="button" class="lien" onclick="setTab('courses')">GÉRER MES COURS</button></div><footer class="dp-f"><button type="button" class="btn" id="d-choix" disabled onclick="duoChoixOk()">Continuer</button></footer>`,{titre:"Cours",nom:"Cours"}); };
  window.duoChoix=function(id){ CH=id; sfx("click"); qa(".dc").forEach(b=>b.classList.toggle("on",b.dataset.c===id)); $i("d-choix").disabled=false; };
  window.duoChoixOk=function(){ if(!CH)return; const id=CH; pagesFerme(); setCourse(id); setTab("path"); };
  window.arcCourses=function(){ duoPanneau("cours",$i("mt-course")); };

  /* ---------------- 9. PAGE SERIE ---------------- */
  let MOI=0;
  const gels=()=>Array.isArray(S.gelDays)?S.gelDays:[];
  const actif=k=>((S.hist||{})[k]||0)>0||(k===today()&&S.lastDay===today());
  function calendrier(){
    const n=new Date(), d=new Date(n.getFullYear(),n.getMonth()+MOI,1), nJ=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(), dec=(d.getDay()+6)%7, G=gels(), J=[]; let jours=0, ng=0;
    for(let i=0;i<dec;i++)J.push(null);
    for(let j=1;j<=nJ;j++){ const k=fmtDay(new Date(d.getFullYear(),d.getMonth(),j)), a=actif(k), g=!a&&G.includes(k); if(a)jours++; if(g)ng++; J.push({j,k,a,g,t:k===today()}); }
    while(J.length%7)J.push(null);
    const vk=fmtDay(new Date(d.getFullYear(),d.getMonth(),0)), av=actif(vk)||G.includes(vk); let h="";
    for(let s=0;s<J.length;s+=7){ const l=J.slice(s,s+7), plein=l.every(x=>x&&x.a); let r="", deb=-1;
      if(plein)r=`<i class="or" style="--a:0;--n:7">${'<u></u>'.repeat(3)}</i>`; else for(let i=0;i<=7;i++){ const x=l[i], on=x?(x.a||x.g)&&!x.t:av&&s===0&&i<dec; if(on&&deb<0)deb=i; if(!on&&deb>=0){ r+=`<i style="--a:${deb};--n:${i-deb}"></i>`; deb=-1; } }
      h+=`<div class="se${plein?" plein":""}">${r}${l.map(x=>!x?"<span></span>":`<span class="${x.a?"a":""}${x.t?" t":""}${x.g?" g":""}">${x.g?A.freeze(33,""):""}<b>${x.j}</b></span>`).join("")}</div>`; }
    return {h,jours,ng,t:Maj(MOIS[d.getMonth()])+" "+d.getFullYear()}; }
  const CAPS=[3,7,14,30,50,75,100,125,150,200,250,300,365,500,750,1000];
  function seriePerso(){
    const n=S.streak, c=calendrier(), i=CAPS.findIndex(x=>x>n), nx=CAPS[i<0?CAPS.length-1:i], p1=CAPS[i-2], p2=CAPS[i-1], D0=D(); D0.caps=D0.caps||[];
    const pts=[p1,p2,nx].filter(x=>x!=null), dernier=p2||0, pret=dernier&&!D0.caps.includes(dernier), cible=pret?dernier:nx, moy=pct(n-dernier,nx-dernier);
    const pf=[0,1,2,3,4,5,6].every(k=>k===0&&S.lastDay!==today()?true:actif(jourKey(-k)));
    return `<div class="s-top"><div><b>${n}</b><span>${n>1?"jours":"jour"} d'affilée !</span></div>${A.bigFlame(110)}</div>
      <div class="d-carte s-pf">${A.flame(40)}<p>${pf?"<b>Série parfaite</b> en cours. Une leçon par jour et elle continue !":"Réalise une <b>Série parfaite</b> en terminant une leçon chaque jour !"}</p></div>
      <div class="s-mois"><h2>${c.t}</h2><button type="button" onclick="duoMois(-1)" aria-label="Mois précédent">${A.chev("g",9)}</button><button type="button" onclick="duoMois(1)" ${MOI>=0?"disabled":""} aria-label="Mois suivant">${A.chev("d",9)}</button></div>
      <div class="s-2"><div class="d-carte"><span style="color:#FF4F0D">${A.okRond(21)}</span><b>${c.jours}</b><small>${c.jours>1?"Jours d'entraînement":"Jour d'entraînement"}</small></div><div class="d-carte">${A.freeze(21,"")}<b>${c.ng}</b><small>${c.ng>1?"Gels utilisés":"Gel utilisé"}</small></div></div>
      <div class="d-carte s-cal"><div class="se jl">${["L","M","M","J","V","S","D"].map(x=>`<span>${x}</span>`).join("")}</div>${c.h}</div>
      <h2>Objectif de série</h2><div class="d-carte s-obj" style="--n:${pts.length}">${pts.map((x,k)=>`<span class="jl${x<=n?" ok":""}"><b>${x}</b></span>${k<pts.length-1?`<span class="br"><i style="width:${x<dernier||pts[k+1]<=n?100:Math.max(3,moy)}%"></i></span>`:""}`).join("")}</div>
      <h2>Protection de série</h2><div class="d-carte s-lg">${A.shield(70)}<div><b>Gel de série</b><p>${S.freezes?`Tu en as ${S.freezes}. Chacun sauve un jour manqué.`:"Il sauve ta série un jour manqué."}</p><button type="button" class="lien" onclick="buyFreeze();duoSerieMaj()">ACHETER POUR ${A.gem(19)} 150</button></div></div>
      <h2>Le Cercle de la série</h2><div class="d-carte s-lg">${A.chest("orange",86)}<div><b>Coffre de cap de série</b><p>${pret?`Tu as tenu ${cible} jours. Ta récompense est prête.`:`Réalise une série de ${cible} jours pour gagner cette récompense`}</p>${pret?`<button type="button" class="lien" onclick="duoCap(${cible})">OUVRIR</button>`:'<span class="lien off">VERROUILLÉ</span>'}</div></div>`; }
  function serieCours(){ const l=visibles().slice().sort((a,b)=>S.courses[b.id].streak-S.courses[a.id].streak);
    return `<div class="s-am"><div><b>${l.filter(c=>S.courses[c.id].streak>0).length}</b><span>${l.filter(c=>S.courses[c.id].streak>0).length>1?"séries en cours":"série en cours"}</span></div>${A.flame(60)}</div>${l.map(c=>{ const s=S.courses[c.id], j=s.lastDay===today(); return `<button type="button" class="s-li" onclick="duoRetour();duoCours('${c.id}')"><span class="ro" style="background:${A.courseCol(c.id)}">${A.courseGlyph(c.id,40,A.courseCol(c.id))}</span><span class="n"><b>${esc(c.name)}</b><small>${s.streak?(j?"Prolongée aujourd'hui":"À prolonger aujourd'hui"):"Pas encore lancée"}</small></span>${A.flame(22,!j)}<em class="${j?"":"off"}">${s.streak}</em></button>`; }).join("")}`; }
  window.duoSerie=function(){ MOI=0; const d=page(`<div class="d-ong" role="tablist"><button type="button" class="on" onclick="duoSerieOng(0,this)">PERSONNELLE</button><button type="button" onclick="duoSerieOng(1,this)">PAR COURS</button><i></i></div><div class="dp-b d-serie" id="d-serie">${seriePerso()}</div>`,{titre:"Série",nom:"Série",cls:"pg-serie",droite:`<button type="button" class="x" onclick="duoPartage('Série de ${S.streak} jours sur Learno.')" aria-label="Partager">${A.share(24)}</button>`}); sfx("click"); return d; };
  window.duoSerieOng=function(i,b){ const p=b.closest(".duo-page"); qa(".d-ong button",p).forEach((x,k)=>x.classList.toggle("on",k===i)); q1(".d-ong",p).style.setProperty("--o",i); p.classList.toggle("amis",i===1); const c=$i("d-serie"); c.innerHTML=i?serieCours():seriePerso(); c.scrollTop=0; sfx("click"); };
  window.duoMois=function(v){ MOI=Math.min(0,MOI+v); duoSerieMaj(); sfx("click"); };
  window.duoSerieMaj=function(){ const c=$i("d-serie"); if(!c)return; const y=c.scrollTop; c.innerHTML=seriePerso(); c.scrollTop=y; refreshTop(); };
  window.duoCap=function(n){ const d=D(); d.caps=d.caps||[]; if(d.caps.includes(n)||S.streak<n)return; d.caps.push(n); const g=Math.min(200,20+n); S.gems+=g; save(); refreshTop();
    arcChestFX("orange",{title:"Cap des "+n+" jours",lines:[`${A.gem(26)} <b data-n="${g}">+${g}</b> gemmes`],gems:g,onDone:()=>duoSerieMaj()}); };
  window.duoPartage=function(t){ const u=location.origin+location.pathname; if(navigator.share){ navigator.share({title:"Learno",text:t,url:u}).catch(()=>{}); return; }
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t+" "+u).then(()=>toast("Copié dans le presse-papiers.")).catch(()=>toast(esc(t))); else toast(esc(t)); };

  function cadeauPret(){ return S.onboarded!==false&&D().cadeau!==today(); }
  function filRendu(){ if(DUO.fil)DUO.fil(); }
  DUO.cadeauPret=cadeauPret; DUO.actif=actif;
  window.duoProfil=function(){ setTab("profile"); };
  haut();
})();
