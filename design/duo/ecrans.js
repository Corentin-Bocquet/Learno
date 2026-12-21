/* =====================================================================
   COUCHE DUO, suite : parties, quetes, ligue, fil d actualite, boutique,
   profil, avatar, badges et succes.
   ===================================================================== */
(function(){
  "use strict";
  if(!window.DUO||!DUO.page)return;
  const {art:A,q1,qa,D,wait,pose,cours,moiCfg,pl,nb,pct,page,MOIS,Maj}=DUO, $i=id=>document.getElementById(id), X=typeof XP_X!=="undefined"?XP_X:1;
  const barre=(w,t,c)=>`<span class="br" style="--c:${c||"#A070EF"}"><i style="width:${w}%"></i>${t?`<b>${t}</b>`:""}</span>`;
  const resteMois=()=>{ const n=new Date(); return new Date(n.getFullYear(),n.getMonth()+1,0).getDate()-n.getDate()+1; };
  const resteJour=()=>{ const n=new Date(), h=24-n.getHours()-1; return h>0?h+" H":(60-n.getMinutes())+" MIN"; };
  const moisKey=()=>today().slice(0,7);

  /* ---------------- 1. PARTIES ---------------- */
  const RANG=[["pion","Pion",0],["cavalier","Cavalier",3],["fou","Fou",8],["tour","Tour",15],["dame","Dame",25],["roi","Roi",45]];
  const JEUX=[["eclair","Éclair 60 s","Relie les paires, bats ton record",20],["vf","Vrai ou faux","Glisse les cartes à toute vitesse",15],["boss","Défier le Diable","Le boss du module, un coffre à gagner",30],["duel","Duel de ligue","",15],["calc","Calcul","5 calculs au pavé, sans QCM",30],["frise","Frise","Remets les étapes dans l'ordre",15]];
  const TETE={eclair:{skin:"#F6D2B0",hair:"short",eyes:"happy",fit:"ninja",bg:"#FF9600"},vf:{skin:"#C68642",hair:"short",eyes:"dot",fit:"detective",bg:"#D7F5B0"},calc:{skin:"#EFC29A",hair:"short",eyes:"dot",fit:"astro",bg:"#8A5CE6"},frise:{skin:"#8D5524",hair:"short",eyes:"dot",fit:"chevalier",bg:"#1CB0F6"}};
  const parties=()=>{ const d=D(); if(!Array.isArray(d.parties))d.parties=[]; return d.parties; };
  const victoires=()=>D().vict|0;
  let JX="";
  function rival(){ const r=leagueRows(), m=r.findIndex(x=>x.me); return m>0?r[m-1]:r[m+1]; }
  function jeuxHTML(){
    const v=victoires(), i=Math.max(0,RANG.findLastIndex?RANG.findLastIndex(r=>v>=r[2]):RANG.length-1-RANG.slice().reverse().findIndex(r=>v>=r[2])), nx=RANG[i+1], rv=rival();
    const pret=k=>arcGameReady(k); if(!JX||!pret(JX))JX=(JEUX.find(j=>pret(j[0]))||[""])[0];
    const base=RANG[i][2], but=nx?nx[2]-base:1, fait=nx?v-base:1, hist=parties().slice(-6).reverse();
    return `<div class="g-du">${A.clock(17)} ${pl(resteMois(),"JOUR").toUpperCase()}</div>
      <div class="g-car" id="g-car">${RANG.map((r,k)=>`<span class="${k===i?"on":k>i?"lock":""}">${A.piece(r[0],k===i?106:82,k>i)}</span>`).join("")}</div>
      <div class="g-rg"><b>Rang ${RANG[i][1]}</b><span>${nx?`${fait} / ${but} victoires`:pl(v,"victoire")}</span></div>
      <div class="g-pb">${barre(pct(fait,but),"","#00C590")}${A.chest(nx?"or":"violet",44)}</div><hr>
      <div class="g-l" role="radiogroup" aria-label="Choisir une partie">${JEUX.map(j=>{ const ok=pret(j[0]), n=arcGameNeed(j[0]), t=j[0]==="duel"&&rv?"Jouer contre "+esc(rv.n):j[1], sub=!ok?`Encore ${Math.max(1,n.need-n.have)} ${n.quoi[n.need-n.have>1?1:0]} à étudier`:j[0]==="duel"?"7 questions, 10 gemmes au gagnant":j[2];
        const im=j[0]==="boss"?`<img src="${pose("m_d0")}" alt="" draggable="false">`:A.avatar(j[0]==="duel"&&rv?(rv.cfg||avatarCfg(rv.n)):TETE[j[0]],52,{rond:1});
        return `<button type="button" role="radio" aria-checked="${JX===j[0]}" class="dg-c${JX===j[0]?" on":""}${ok?"":" arc-glock"}" data-j="${j[0]}" onclick="${ok?`duoJeu('${j[0]}')`:`arcGameLocked('${j[0]}')`}"><span class="im">${im}</span><span class="tx"><b>${t}</b><small>${sub}</small></span></button>`; }).join("")}</div>
      <button type="button" class="btn vert" id="g-go" ${JX?"":"disabled"} onclick="duoJouer()">Commencer une partie <span>+${(JEUX.find(j=>j[0]===JX)||[0,0,0,10])[3]*X} XP</span></button>
      <button type="button" class="lien ce" onclick="arcGame('exam')">EXAMEN BLANC</button>
      <h4>Historique des parties</h4>${hist.length?`<div class="g-h">${hist.map(p=>`<div><span class="pi ${p.w?"ok":""}">${p.w?A.okRond(24):A.koRond(24)}</span><b>${esc((JEUX.find(j=>j[0]===p.k)||[0,p.k])[1])}</b><small>${esc((cours(p.c).short)||"")} · ${quand(p.t)}</small></div>`).join("")}</div>`:'<p class="vide">Tes parties terminées apparaîtront ici.</p>'}
      <h4>Réviser</h4>`; }
  window.duoJeu=function(k){ JX=k; sfx("click"); qa(".dg-c").forEach(b=>{ const o=b.dataset.j===k; b.classList.toggle("on",o); b.setAttribute("aria-checked",o); }); const g=$i("g-go"); g.disabled=false; q1("span",g).textContent="+"+(JEUX.find(j=>j[0]===k)[3]*X)+" XP"; };
  window.duoJouer=function(){ if(JX)arcGame(JX); };
  /* appele par arcade.js a la fin de chaque partie */
  window.duoGame=function(k,o){ const w=o.win!==false&&!(k==="duel"&&/Égalité/.test(o.title||"")); const p=parties(); p.push({k,w,t:Date.now(),c:S.active}); if(p.length>40)p.splice(0,p.length-40);
    if(w){ const a=RANG.filter(r=>victoires()>=r[2]).length; D().vict=victoires()+1; const b=RANG.filter(r=>victoires()>=r[2]).length; if(b>a)publie("rang",{n:RANG[b-1][1],p:RANG[b-1][0]}); } save(); };
  const __rr=renderReview;
  window.renderReview=function(){ __rr.apply(null,arguments); const b=$i("reviewbody"); if(!b)return;
    qa(":scope>.arc-games,:scope>.arc-sec",b).forEach(n=>n.remove()); const n=document.createElement("div"); n.className="d-jeux"; n.innerHTML=jeuxHTML(); b.insertBefore(n,b.firstChild);
    const c=$i("g-car"), on=c&&q1(".on",c); if(on&&c.clientWidth)c.scrollLeft=on.offsetLeft-c.offsetLeft-(c.clientWidth-on.offsetWidth)/2; };

  /* ---------------- 2. QUETES ---------------- */
  const BUT=30;
  function mq(){ const d=D(), m=moisKey(); if(!d.mq||d.mq.m!==m){ if(d.mq&&d.mq.n>=BUT){ d.mqOk=d.mqOk||{}; d.mqOk[d.mq.m]=1; } d.mq={m,n:0}; } return d.mq; }
  const __qp=window.qprog;
  if(__qp)window.qprog=function(){ const l=((S.quests||{}).list||[]), av=l.map(q=>q.done), r=__qp.apply(null,arguments); let k=0;
    ((S.quests||{}).list||[]).forEach((q,i)=>{ if(q.done&&!av[i])k++; }); if(k){ const m=mq(), a=m.n; m.n+=k; if(a<BUT&&m.n>=BUT)publie("mois",{m:m.m}); } return r; };
  const COFQ=["bleu","violet","rouge"];
  const TMOIS=["pingouin","chevalier","detective","cadeau","tennis","foot","pirate","koala","sage","diable","chef","renne"];
  const CMOIS=["#1CA8F5","#FF7AC8","#58CC02","#FFB000","#7AC70C","#1CA8F5","#FF9600","#58CC02","#1CA8F5","#FF4B4B","#E0559A","#8A5CE6"];
  const persoMois=m=>({skin:["#F6D2B0","#C68642","#8D5524","#FFDFC4"][m%4],hair:["short","long","curly","bun"][m%4],eyes:["dot","happy","wink","star"][m%4],mouth:["smile","grin","tongue"][m%3],hairC:["#4A3220","#1E1E1E","#E8A13A"][m%3],fit:TMOIS[m],bg:CMOIS[m]});
  DUO.badgeMois=(m,on,s)=>`<span class="bm${on?"":" gris"}" style="--c:${CMOIS[m]};width:${s}px;height:${s}px">${A.avatar(persoMois(m),Math.round(s*.86),{rond:1})}</span>`;
  function rangQuete(q,i){ const f=Math.min(q.p,q.g); return `<div class="quest qd" data-k="${q.k}"><div class="qt"><b>${esc(q.n)}</b><div class="qb">${barre(Math.max(q.done?100:pct(f,q.g),f?8:0),f+" / "+q.g)}<span class="qi">${A.chest(q.done?COFQ[i%3]:COFQ[i%3],52,!!q.done)}</span></div></div></div>`; }
  DUO.rangQuete=rangQuete; DUO.mq=mq; DUO.BUT=BUT;
  const __rq=renderQuests;
  window.renderQuests=function(){ __rq.apply(null,arguments); const b=$i("questsbody"); if(!b)return;
    const l=((S.quests||{}).list||[]), m=mq(), n=Math.min(BUT,m.n), mo=new Date().getMonth(), rv=rival()||{n:"Rival",x:0}, moi=S.league.xpWeek|0, tot=moi+rv.x, but=Math.max(750,Math.ceil(tot/250)*250), sj=Math.max(0,7-dayDiff(S.league.start,today()));
    const d=D(); d.qVu={}; l.forEach(q=>{ if(q.done)d.qVu[S.quests.date+q.k]=1; });
    const bas=qa(":scope>.arc-daily",b);
    b.innerHTML=`<div class="q-h"><div class="q-t"><h1>Quête ${/^[aeiouéèà]/i.test(MOIS[mo])?"d'":"de "}${MOIS[mo]}</h1><span>${A.clock(17)} ${pl(resteMois(),"JOUR").toUpperCase()}</span></div><div class="q-p">${A.avatar(persoMois(mo),84,{nu:1})}</div>
        <div class="q-c"><div><b>Termine ${BUT} quêtes</b><em>${n} / ${BUT}</em></div><span class="q-j"><i style="width:${n>=BUT?100:pct(n,BUT)}%"></i>${[10,20,BUT].map((x,k)=>`<u class="${n>=x?"on":""}" style="left:${k===2?"calc(100% - 28px)":`calc(${pct(x,BUT)}% - 14px)`}">${x}</u>`).join("")}</span></div></div>
      <div class="q-b"><h4>Quête à deux<span>${A.clock(16)} ${sj} J</span></h4>
        <div class="q-duo">${A.avatar(moiCfg(),104,{nu:1})}${A.avatar(rv.cfg||avatarCfg(rv.n),104,{nu:1})}</div>
        <div class="q-g"><div><b>Gagnez ${nb(but)} XP cette semaine</b>${barre(Math.max(6,pct(tot,but)),`${nb(tot)} / ${nb(but)}`)}</div>${A.chest("violet",62,tot>=but)}</div>
        <div class="q-l"><i style="background:#A070EF"></i><b>Moi</b><span>${nb(moi)} XP</span></div><div class="q-l"><i style="background:#5F34A8"></i><b>${esc(rv.n)}</b><span>${nb(rv.x)} XP</span></div>
        <button type="button" class="btn ghost q-dl" onclick="${arcGameReady("duel")?"arcGame('duel')":"arcGameLocked('duel')"}">${A.tab("review",27)} Défier en duel</button><hr>
        <h4>Quêtes du jour<span class="or">${A.clock(16)} ${resteJour()}</span></h4>${l.map(rangQuete).join("")}<hr>
        <h4>Objectif du jour<span><button type="button" class="lien" onclick="editGoal()">MODIFIER</button></span></h4><div class="q-g"><div><b>Gagne ${S.goal} XP</b>${barre(Math.max(S.daily.xp?6:0,pct(S.daily.xp,S.goal)),`${Math.min(S.daily.xp,S.goal)} / ${S.goal}`,"#FFC200")}</div>${A.target(50)}</div></div>`;
    bas.forEach(n=>{ const s=q1(".arc-sec",n); if(s)s.outerHTML="<h4>Ma journée</h4>"; qa(".arc-play",n).forEach(x=>DUO.rangee(x,A.tab(/habits/.test(x.getAttribute("onclick"))?"habits":"tasks",38))); q1(".q-b",b).appendChild(n); });
  };

  /* ---------------- 3. LIGUE ---------------- */
  const __rl=renderLeague;
  window.renderLeague=function(){ __rl.apply(null,arguments); const b=$i("leaguebody"); if(!b)return;
    const rows=leagueRows(), t=S.league.tier, j=Math.max(0,7-dayDiff(S.league.start,today())), N=rows.length, der=t<LEAGUES.length-1, me=rows.findIndex(r=>r.me);
    const carte=qa(":scope>.card",b), nud=qa(":scope>.arc-nudge",b), lg=q1(".lgtoggle",b);
    const z=(up,x)=>`<div class="zone${up?"":" dn"}"><i></i><span>${up?UP:DN}${x}${up?UP:DN}</span><i></i></div>`;
    let h=`<header class="l-h t${t}" role="button" tabindex="0" onclick="duoDivisions()" aria-label="Voir les divisions"><h1>Division ${LEAGUES[t].n}</h1><span>${A.clock(17)} ${pl(j,"JOUR").toUpperCase()}</span><div class="l-e">${ETO}</div><div class="arc-cups">${A.trophy(t,112,LEAGUES[t].n)}</div></header><div class="l-r">`;
    rows.forEach((r,i)=>{ if(der&&i===3)h+=z(1,"ZONE DE PROMOTION"); if(t>0&&i===N-3)h+=z(0,"ZONE DE RELÉGATION");
      const niv=r.me?S.streak:((r.x*7+r.n.length*13)%90)+1;
      h+=`<div class="lgrow${r.me?" me":""}"><div class="rk">${i<3?A.medal(i+1,30):i+1}</div><div class="avw">${A.avatar(r.me?moiCfg():r.cfg||avatarCfg(r.n),58,{rond:1})}</div><div class="nm"><b>${esc(r.n)}${r.live?'<span class="live">En ligne</span>':""}</b><small>${A.flame(14,!niv)} ${niv}</small></div><div class="xp">${nb(r.x)} XP</div></div>`; });
    h+=`</div><div class="l-b"></div>`; b.innerHTML=h; const f=q1(".l-b",b); [...nud,...carte].forEach(n=>f.appendChild(n)); if(lg&&!f.contains(lg))f.appendChild(lg);
    qa(".arc-nudge",f).forEach(n=>{ const i=n.firstElementChild; if(i)i.outerHTML=/duel/.test(n.getAttribute("onclick"))?`<span>${A.tab("review",38)}</span>`:`<span>${A.fiole("#C878FF",42)}</span>`; });
  };
  const UP='<svg viewBox="0 0 20 20" width="17" height="17"><path d="M10 2 2.500 9.500H7V18h6V9.500h4.500z" fill="currentColor"/></svg>', DN='<svg viewBox="0 0 20 20" width="17" height="17"><path d="M10 18 2.500 10.500H7V2h6v8.500h4.500z" fill="currentColor"/></svg>';
  const ETO=(()=>{ let h=""; [[6,58,14],[30,62,26],[20,80,15],[75,66,13],[94,80,15],[12,30,5],[60,38,5],[95,46,7],[80,50,9],[92,28,5],[44,22,4]].forEach((p,i)=>{ h+=`<i style="left:${p[0]}%;top:${p[1]}%;animation-delay:-${(i*.7).toFixed(1)}s">${p[2]>9?`<svg viewBox="0 0 20 20" width="${p[2]}" height="${p[2]}">${A.spark(10,10,9,"#fff")}</svg>`:`<b style="width:${p[2]}px;height:${p[2]}px"></b>`}</i>`; }); return h; })();
  window.duoDivisions=function(){ const t=S.league.tier; page(`<div class="dp-b d-div">${LEAGUES.map((l,i)=>`<div class="${i===t?"on":i>t?"off":""}">${A.trophy(i,92,l.n,i>t)}<b>${l.n}</b><small>${i<t?"Franchie":i===t?"Ta division":"À conquérir"}</small></div>`).join("")}</div><p class="d-note">Les 3 premiers montent, les 3 derniers descendent. Le classement repart à zéro tous les 7 jours.</p>`,{titre:"Divisions",nom:"Divisions"}); };

  /* ---------------- 4. FIL D ACTUALITE : ce que l utilisateur a vraiment fait ---------------- */
  function quand(t){ const m=Math.max(0,Math.round((Date.now()-t)/6e4)); if(m<1)return "à l'instant"; if(m<60)return pl(m,"minute"); const h=Math.round(m/60); if(h<24)return pl(h,"heure"); const j=Math.round(h/24); if(j<31)return pl(j,"jour"); return pl(Math.round(j/30),"mois","mois"); }
  function publie(k,o){ const d=D(); d.fil=d.fil||[]; if(d.fil.some(p=>p.k===k&&JSON.stringify(p.o)===JSON.stringify(o)))return; d.fil.push({i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),k,o,t:Date.now()}); if(d.fil.length>60)d.fil.splice(0,d.fil.length-60); }
  DUO.publie=publie;
  const ACT=()=>{ const st=S.stats||{}, cr=Object.values(S.courses).reduce((n,c)=>n+Object.keys(c.crowns||{}).length,0); return {st,cr}; };
  function amorce(){ const d=D(); if(d.filInit)return; d.filInit=1; const {st,cr}=ACT(), t=Date.now(); d.fil=d.fil||[]; const P=(k,o,h)=>d.fil.unshift({i:k+h,k,o,t:t-h*36e5});
    P("bienvenue",{},72); if(st.perfect>4)P("parfait",{n:Math.floor(st.perfect/5)*5},50); if(cr)P("couronne",{n:cr},30); if(S.league&&S.league.tier)P("ligue",{t:S.league.tier},26); if(S.streak>2)P("serie",{n:S.streak},7); d.fil.sort((a,b)=>a.t-b.t); }
  const TX={serie:o=>[`J'ai atteint une série de ${o.n} jours !`,()=>A.bigFlame(92)],ligue:o=>[`J'ai rejoint la division ${LEAGUES[o.t].n} !`,()=>A.trophy(o.t,108,LEAGUES[o.t].n)],couronne:o=>[o.u?`J'ai gagné la couronne du module « ${o.u} » !`:`J'ai déjà ${pl(o.n,"couronne")} !`,()=>A.badge({...moiCfg(),fit:"roi"},o.n||1,["#FFD21F","#F2A500"],1,112)],
    parfait:o=>[`J'ai réussi ${o.n} leçons parfaites !`,()=>A.badge(moiCfg(),o.n,["#7EE3FF","#1CA8F5"],1,112)],succes:o=>[`J'ai débloqué la distinction « ${o.n} » !`,()=>dist(o.k,112)],rang:o=>[`Je passe au rang ${o.n} dans les parties !`,()=>A.piece(o.p,104)],mois:o=>[`J'ai terminé la quête ${/^[aeiouéèà]/i.test(MOIS[+o.m.slice(5)-1])?"d'":"de "}${MOIS[+o.m.slice(5)-1]} !`,()=>DUO.badgeMois(+o.m.slice(5)-1,1,104)],
    quetes:()=>["J'ai terminé toutes les quêtes du jour !",()=>A.chest("violet",108,true)],bienvenue:()=>["Je commence à apprendre avec Learno. C'est parti !",()=>`<img src="${pose("m_k0")}" alt="" width="104" height="104">`]};
  DUO.fil=function(){ amorce(); const b=$i("feedbody"), d=D(), l=(d.fil||[]).slice().sort((a,b)=>b.t-a.t).slice(0,30); d.filVu=Date.now(); save();
    const cs=DUO.visibles().filter(c=>S.courses[c.id].lastDay||c.id===S.active).sort((x,y)=>S.courses[y.id].streak-S.courses[x.id].streak).slice(0,9);
    b.innerHTML=`<div class="f-am">${cs.map(c=>{ const s=S.courses[c.id], j=s.lastDay===today(); return `<button type="button" onclick="duoCours('${c.id}')"><span class="ro" style="background:${A.courseCol(c.id)}">${A.courseGlyph(c.id,46,A.courseCol(c.id))}</span>${j?"":`<i>${A.clock(17)}</i>`}<b>${esc(c.short)}</b></button>`; }).join("")}</div>
      ${DUO.cadeauPret()?`<button type="button" class="btn ghost sombre f-cd" onclick="duoCadeau()">${A.gift(26)} Récupérer 1 cadeau</button>`:""}
      ${l.map(p=>{ const f=TX[p.k]; if(!f)return ""; const [t,im]=f(p.o||{}), li=p.l||0; return `<article class="f-p" data-i="${p.i}"><div class="f-g"><div class="f-a">${A.avatar(moiCfg(),62,{rond:1})}<span><b>${esc(S.name||"Moi")}</b><small>${quand(p.t)}</small></span></div><p>${esc(t)}</p></div><div class="f-i">${im()}</div>
        <div class="f-b"><button type="button" class="${li?"on":""}" onclick="duoAime('${p.i}')" aria-label="J'aime">${A.heart(23,li?"#58CC02":"")}<b>${1+li}</b></button><button type="button" onclick="duoNote('${p.i}')" aria-label="Écrire une note">${A.bubble(23)}</button><button type="button" onclick="duoPartage(this.closest('.f-p').querySelector('p').textContent)" aria-label="Partager">${A.share(22)}</button></div>
        ${p.c?`<div class="f-n">${esc(p.c)}</div>`:""}<div class="f-v"><img src="${pose(p.k==="serie"||p.k==="ligue"?"m_d5":"m_k5")}" alt=""><span>Aimé par <b>${p.k==="serie"||p.k==="ligue"?"le Diable":"Koala"}</b>${li?" et <b>toi</b>":""}</span></div></article>`; }).join("")}`; };
  window.duoAime=function(i){ const p=(D().fil||[]).find(x=>x.i===i), n=q1(`.f-p[data-i="${i}"]`); if(!p||!n)return; p.l=p.l?0:1; save(); sfx("click"); const b=q1(".f-b button",n); b.classList.toggle("on",!!p.l); b.innerHTML=A.heart(23,p.l?"#58CC02":"")+`<b>${1+p.l}</b>`; if(p.l)b.classList.add("bat"); q1(".f-v span",n).innerHTML=q1(".f-v span",n).innerHTML.replace(/ et <b>toi<\/b>/,"")+(p.l?" et <b>toi</b>":""); };
  window.duoNote=function(i){ const p=(D().fil||[]).find(x=>x.i===i); if(!p)return; openModal(`<h2>Ta note</h2><textarea class="tnote" id="d-note" maxlength="240" rows="3" aria-label="Ta note">${esc(p.c||"")}</textarea><div style="height:14px"></div><button class="btn" onclick="duoNoteOk('${i}')">Enregistrer</button><div style="height:8px"></div><button class="btn ghost" onclick="closeModal()">Annuler</button>`); };
  window.duoNoteOk=function(i){ const p=(D().fil||[]).find(x=>x.i===i), v=$i("d-note"); if(p&&v)p.c=v.value.trim(); save(); closeModal(); const y=$i("feedbody").scrollTop; DUO.fil(); $i("feedbody").scrollTop=y; };
  window.duoNotif=function(){ if(DUO.cadeauPret())duoCadeau(); else toast("Rien de neuf. Ton prochain cadeau arrive demain."); };
  window.duoCadeau=function(){ const d=D(); if(d.cadeau===today())return; d.cadeau=today(); S.gems+=10; save(); refreshTop(); arcChestFX("violet",{title:"Cadeau du jour",gems:10,lines:[`<b data-n="10">+10</b> gemmes`],onDone:()=>{ DUO.titre("feed"); DUO.fil(); DUO.barre(); }}); };

  /* ---------------- 5. BOUTIQUE ---------------- */
  const __rs=renderShop;
  window.renderShop=function(){ __rs.apply(null,arguments); const b=$i("shopbody"); if(!b)return; DUO.titre("shop");
    const bal=q1(".shopbal",b); if(bal)bal.remove(); const I=inv(), pots=SHOP.filter(x=>I[x.id]>0), h=new Date().getHours(), c=dayChests();
    qa(".section-t",b).forEach(t=>{ const x=t.textContent; t.className="b-t"; if(/Potions/.test(x))t.innerHTML="Potions d'XP<small>Elles multiplient aussi les XP de ta ligue.</small>"; else if(/Coffres/.test(x))t.textContent="Offres spéciales"; else if(/Prot/.test(x))t.textContent="Bonus"; });
    qa(".shopit",b).forEach(it=>{ const s=q1(".si",it), n=(q1(".sn",it)||{}).textContent||"", m=/([\d,]+)$/.exec(n), p=/Potion/.test(n)?m&&m[1]:""; if(!s)return;
      const im=p?A.fiole(p==="3"?"#FF5DA2":p==="2"?"#C878FF":"#1CA8F5",66):/matin/i.test(n)?A.chest(h<12&&!c.matin?"matin":"gris",68):/soir/i.test(n)?A.chest(h>=18&&!c.soir?"soir":"gris",68):/Gel/.test(n)?A.freeze(58,S.freezes||""):/Recharge/.test(n)?A.energy(62):A.bigFlame(56); s.innerHTML=im;
      const et=q1(".muted",it); if(/Coffre/.test(n)&&et){ const go=/matin/i.test(n)?h<12&&!c.matin:h>=18&&!c.soir, fait=/matin/i.test(n)?c.matin:c.soir; et.outerHTML=go?`<button type="button" class="lien et" onclick="arcResume()">ACTIVER</button>`:`<span class="lien et ${fait?"":/soir/i.test(n)&&h<18?"suiv":"off"}">${fait?"OUVERT":/soir/i.test(n)&&h<18?"SUIVANT":"VERROUILLÉ"}</span>`; }
      const bt=q1(".btn",it); if(bt){ const pr=(/·\s*(\d+)/.exec(bt.textContent)||/(\d+)\D*$/.exec(bt.textContent)||[])[1]; if(pr){ bt.className="lien prix"; bt.innerHTML=`${/Miser/.test(bt.textContent)?"MISER":"ACHETER"} ${A.gem(18)} ${pr}`; } }
      if(/Double/.test(n)){ it.classList.add("ruban"); it.insertAdjacentHTML("afterbegin",'<span class="rub">PARI DE 7 JOURS</span>'); } });
    const obj=[[A.freeze(62,""),"Gel de série",S.freezes|0,""]].concat(pots.map(x=>[A.fiole(x.m>=3?"#FF5DA2":x.m>=2?"#C878FF":"#1CA8F5",68),"Potion x"+String(x.m).replace(".",",")+", "+x.min+" min",I[x.id],`drinkPotion('${x.id}')`])).concat([[A.energy(60),"Énergie",S.settings.hearts?S.hearts:"illimitée",""]]);
    b.insertAdjacentHTML("afterbegin",`<div class="b-n"><span class="mx">EXTRA</span><p>Tout Learno est débloqué, pour toujours.</p><img src="${pose("m_d3")}" alt="" draggable="false"><button type="button" onclick="duoFonctions()">FONCTIONNALITÉS</button></div>
      <h2 class="b-t">Mes objets</h2><div class="b-o">${obj.map(o=>`<${o[3]?`button type="button" onclick="${o[3]}"`:"div"} class="ob">${o[0]}<b>${o[1]}</b><em>${typeof o[2]==="number"?"x"+o[2]:o[2]}</em>${o[3]?"<u>BOIRE</u>":""}</${o[3]?"button":"div"}>`).join("")}</div>`); };
  window.duoFonctions=function(){ const R=(ic,t,s,a)=>`<button type="button" class="dr" onclick="duoRetour();${a}"><span class="di">${ic}</span><span class="dx"><b>${t}</b><span>${s}</span></span>${A.chev("d",11)}</button>`;
    page(`<div class="dp-b"><h2 class="b-t">Tout est inclus</h2>${R(A.tab("exam",38),"Examen pratique","Des cas réels, notés sur 20","pexOpen()")}${R(A.tab("exam",38),"Examen blanc","Trois niveaux, avec chrono","setTab('exam')")}${R(A.tab("search",38),"Mind map magique","Les grandes idées à deviner","mmOpen(S.active)")}${R(A.tab("tele",38),"Télécommande et quiz à plusieurs","Le PC sur la télé, le téléphone en main","teleOpen()")}${R(A.bolt(34),"Cours express","18 exercices par module, tout ouvert","duoReglages()")}${R(A.tab("tasks",38),"Missions","Tes tâches du jour","setTab('tasks')")}${R(A.tab("habits",38),"Habitudes","Une case à cocher par jour","setTab('habits')")}</div>`,{titre:"Fonctionnalités",nom:"Fonctionnalités"}); };

  /* ---------------- 6. SUCCES ET BADGES ---------------- */
  const PAL={lessons:[1,10,25,50,100,200,300,500,750,1000],streak:[3,7,14,30,50,75,100,150,250,365],xp:[500,2000,5000,10000,20000,30000,50000,75000,100000,200000],perfect:[1,5,10,25,50,75,100,150,250,500],crowns:[1,3,5,10,20,35,50,75,100,150],maxCombo:[5,8,10,12,15,18,20,25,30,40],habitStreak:[3,7,14,21,30,45,60,90,180,365],unitsSeen:[1,5,10,20,40,60,90,120,160,200],vict:[1,3,5,10,20,35,50,75,100,200]};
  const DI=[["xp","XP olympiens","boxeur",["#7FF3E6","#17B8C4"]],["streak","Grand feu","chef",["#FFB36B","#FF6A00"]],["lessons","Studieux","sage",["#D7F5A0","#58B800"]],["perfect","Sans faute","ninja",["#A8D8FF","#1CA8F5"]],["maxCombo","Terreur des erreurs","detective",["#FFD98A","#F2A500"]],["crowns","Tête couronnée","roi",["#FFE36B","#E0A100"]],["unitsSeen","Grand explorateur","astro",["#C9B6FF","#7A4BD8"]],["vict","En quête de gloire","chevalier",["#F0C08A","#B87333"]],["habitStreak","Discipline","tennis",["#FFB0DC","#D9508F"]]];
  const vdi=k=>k==="vict"?victoires():achValue({k});
  const niv=k=>PAL[k].filter(x=>vdi(k)>=x).length;
  const TETES=i=>({skin:["#F6D2B0","#C68642","#FFDFC4","#8D5524","#E0AC69"][i%5],hair:["short","bun","long","curly"][i%4],hairC:["#E8743A","#4A3220","#6B3FA0","#1E1E1E"][i%4],eyes:["happy","dot","wink","star"][i%4],mouth:["grin","smile","tongue"][i%3]});
  function dist(k,s){ const i=DI.findIndex(d=>d[0]===k), d=DI[i]||DI[0], n=niv(d[0]); return A.badge({...TETES(i),fit:d[2]},n?PAL[d[0]][n-1]:PAL[d[0]][0],d[3],n>0,s||106); }
  const neuf=k=>niv(k)>((D().suc||{})[k]||0);
  function verifSucces(){ const d=D(); d.sucP=d.sucP||{}; if(!d.sucInit){ d.sucInit=1; d.suc=d.suc||{}; DI.forEach(x=>{ d.sucP[x[0]]=niv(x[0]); }); return; } DI.forEach(x=>{ const n=niv(x[0]); if(n>(d.sucP[x[0]]||0)){ d.sucP[x[0]]=n; publie("succes",{k:x[0],n:x[1],v:PAL[x[0]][n-1]}); } }); }
  DUO.verifSucces=verifSucces;
  const etq=k=>neuf(k)?'<i class="nv">NOUVEAU</i>':"";
  window.duoSucces=function(){ const dt=S.duo.recs||{}, jour=Object.entries(S.hist||{}).sort((a,b)=>b[1]-a[1])[0]||[today(),0], F=k=>{ const p=String(k||today()).split("-"); return +p[2]+" "+MOIS[p[1]-1].slice(0,4).replace(/\.?$/,"")+". "+p[0]; };
    const R=[[dt.ligue,A.badge({...TETES(2),fit:"astro"},LEAGUES[S.league.tier].n,["#8FD3FF","#5B4BE0"],1,118),"Meilleure division",LEAGUES[S.league.tier].n],["",A.badge({...TETES(0),fit:"diable"},S.best,["#FF7A3C","#B53A0C"],1,118),"Série record",pl(S.best,"jour")],["",A.badge({...TETES(1),fit:"boxeur"},nb(jour[1]),["#FFE36B","#E0A100"],1,118),"Maximum d'XP en un jour",F(jour[0])],["",A.badge({...TETES(3),fit:"ninja"},"x"+(S.stats.maxCombo||0),["#7FF3E6","#17B8C4"],1,118),"Plus long combo","Sans une erreur"]];
    page(`<div class="dp-b d-suc"><h2>Records personnels</h2><div class="r-c">${R.map(r=>`<div>${r[1]}<b>${r[2]}</b><small>${r[3]}</small></div>`).join("")}</div><h2>Distinctions</h2><div class="r-g">${DI.map(d=>`<div>${etq(d[0])}${dist(d[0],106)}<b class="${niv(d[0])?"":"off"}">${d[1]}</b><small>${niv(d[0])} sur ${PAL[d[0]].length}</small></div>`).join("")}</div></div>`,{de:"droite",titre:"Succès",nom:"Succès"});
    const s={}; DI.forEach(d=>{ s[d[0]]=niv(d[0]); }); D().suc=s; save(); };
  function moisOn(m,an){ const k=an+"-"+String(m+1).padStart(2,"0"), d=D(), cur=mq(); if((d.mqOk||{})[k])return true; if(k===cur.m)return cur.n>=BUT; return ((S.badges||{})[k]||0)>0; }
  window.duoBadges=function(){ const an=new Date().getFullYear(), m=new Date().getMonth(); page(`<div class="dp-b d-bad"><h2>Badges ${an}</h2><div class="r-g">${MOIS.slice(0,m+1).map((x,i)=>`<div>${DUO.badgeMois(i,moisOn(i,an),88)}<b class="${moisOn(i,an)?"":"off"}">${Maj(x)}</b></div>`).join("")}</div></div>`,{de:"droite",titre:"Badges mensuels",nom:"Badges mensuels"}); };

  /* ---------------- 7. PROFIL ---------------- */
  const __rp=renderProfile;
  window.renderProfile=function(){ const b0=$i("profilebody"), reg=b0&&b0.classList.contains("reg"), y=b0?b0.scrollTop:0; __rp.apply(null,arguments); const b=$i("profilebody"); if(!b)return;
    verifSucces(); const an=new Date().getFullYear(), m=new Date().getMonth(), cs=DUO.visibles().filter(c=>DUO.faites(c.id)[0]>0||c.id===S.active), nL=(S.stats||{}).lessons||0, cr=achValue({k:"crowns"}), dep=((S.hist&&Object.keys(S.hist).sort()[0])||today()).slice(0,4), bg=DUO.bgMoi();
    const sc=cs.slice().sort((p,q)=>S.courses[q.id].streak-S.courses[p.id].streak).slice(0,8), top3=Object.values(S.courses).filter(c=>Object.keys(c.crowns||{}).length).length, nx=nextLessonExists();
    b.insertAdjacentHTML("afterbegin",`<div class="dp">
      <header class="p-h" style="--pb:${bg}"><button type="button" class="x" onclick="setTab(DUO.avant==='profile'?'path':DUO.avant)" aria-label="Fermer">${A.cross(27)}</button><b>${esc(S.name||"Moi")}</b><button type="button" onclick="openAvatar()" aria-label="Changer de tenue">${A.hanger(32)}</button><button type="button" onclick="duoReglages()" aria-label="Réglages">${A.gear(28)}</button></header>
      <div class="p-f" style="background:${bg}" onclick="openAvatar()">${A.avatar(moiCfg(),196,{nu:1,anim:1})}<span class="mx">NIV. ${1+Math.floor(S.xp/150)}</span></div>
      <div class="p-c"><p class="p-u">${esc((S.name||"moi").toUpperCase())} · DEPUIS ${dep}</p>
        <div class="p-3"><button type="button" onclick="duoTousCours()"><span>${A.course(S.active,29)}${cs.length>1?`<i>+${cs.length-1}</i>`:""}</span><small>Cours</small></button><div><b>${nb(nL)}</b><small>Leçons</small></div><div><b>${cr}</b><small>Couronnes</small></div></div>
        <div class="p-2"><button type="button" class="btn ghost sombre" onclick="openAvatar()">${A.hanger(28)} Personnaliser</button><button type="button" class="btn ghost qr" onclick="teleOpen()" aria-label="Télécommande, QR code"><svg viewBox="0 0 28 28" width="27" height="27" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"><rect x="3" y="3" width="9" height="9" rx="2"/><rect x="16" y="3" width="9" height="9" rx="2"/><rect x="3" y="16" width="9" height="9" rx="2"/><path d="M7.500 7.500h.01M20.500 7.500h.01M7.500 20.500h.01M16.500 16.500h.01M20.500 20.500h.01M24.500 16.500h.01M16.500 24.500h.01M24.500 24.500h.01" stroke-width="3.200" stroke-linecap="round"/></svg></button></div>
        <div class="p-pr"><b>Fais des leçons pour gagner des tenues !</b><span>${A.clock(17)} ${pl(resteMois(),"JOUR").toUpperCase()}</span><img class="k" src="${pose("m_k5")}" alt=""><img class="d" src="${pose("m_d2")}" alt=""><button type="button" onclick="${nx?"setTab('path');arcResume()":"setTab('review')"}">C'EST PARTI</button></div>
        <h4>Récap</h4><div class="p-r"><div>${A.flame(25,!S.streak)}<b>${pl(S.streak,"jour")}</b></div><div>${A.bolt(23)}<b>${nb(S.xp)} XP</b></div><div>${A.tab("league",25)}<b>${LEAGUES[S.league.tier].n}</b></div><div>${A.medal(1,24)}<b>${pl(top3,"cours couronné","cours couronnés")}</b></div></div>
        <h4>Séries par cours</h4><div class="p-s">${sc.map(c=>{ const s=S.courses[c.id], j=s.lastDay===today(); return `<button type="button" onclick="setTab('path');duoCours('${c.id}')"><span class="ro" style="background:${A.courseCol(c.id)}">${A.courseGlyph(c.id,40,A.courseCol(c.id))}</span><em class="${j?"":"off"}">${A.flame(17,!j)} ${s.streak}</em></button>`; }).join("")}</div>
        <h4>La bande<button type="button" class="lien" onclick="setTab('league')">VOIR</button></h4><div class="p-b">${["m_d5","m_k0"].map(k=>`<img src="${pose(k)}" alt="">`).join("")}${A.avatar(moiCfg(),112,{nu:1})}${["m_k5","m_d0"].map(k=>`<img src="${pose(k)}" alt="">`).join("")}</div>
        <button type="button" class="p-t" onclick="duoBadges()">Badges mensuels${A.chev("d",11)}</button><div class="p-m">${[3,2,1,0].map(k=>{ const d=new Date(an,m-k,1); return DUO.badgeMois(d.getMonth(),moisOn(d.getMonth(),d.getFullYear()),72); }).join("")}</div>
        <button type="button" class="p-t" onclick="duoSucces()">Succès${A.chev("d",11)}</button><div class="p-a">${DI.slice().sort((p,q)=>niv(q[0])-niv(p[0])).slice(0,4).map(d=>`<div>${etq(d[0])}${dist(d[0],80)}</div>`).join("")}</div></div></div>
      <header class="duo-h reg-h"><button type="button" class="x" onclick="duoReglages(false)" aria-label="Retour au profil">${A.cross(24)}</button><h1>Réglages</h1></header>`);
    /* theme et decor : en tete des reglages */
    const d=D(), O=(v,n,c,f)=>`<button type="button" class="${c===v?"on":""}" onclick="${f}">${n}</button>`;
    const th=d.theme||(document.body.classList.contains("theme-light")?"light":"dark");
    q1(".reg-h",b).insertAdjacentHTML("afterend",`<div class="reg-a"><h4>Thème</h4><div class="d-seg">${O("auto","Auto",th,"duoTheme('auto');renderProfile()")}${O("light","Clair",th,"duoTheme('light');renderProfile()")}${O("dark","Sombre",th,"duoTheme('dark');renderProfile()")}</div><h4>Décor du chemin</h4><div class="d-seg w">${Object.keys(DUO.DECOS).map(k=>O(k,DUO.DECOS[k],d.deco||"auto",`duoDeco('${k}')`)).join("")}</div></div>`);
    b.classList.toggle("reg",!!reg); b.scrollTop=y; if(!b.dataset.sc){ b.dataset.sc="1"; b.addEventListener("scroll",()=>{ b.classList.toggle("bas",b.scrollTop>210); },{passive:true}); } DUO.teinte(); };
  window.duoDeco=function(k){ D().deco=k; save(); sfx("click"); renderProfile(); };
  window.duoReglages=function(v){ if(DUO.onglet!=="profile")setTab("profile"); const b=$i("profilebody"); b.classList.toggle("reg",v!==false); b.scrollTop=0; sfx("click"); DUO.teinte(); if(v!==false&&typeof drawCharts==="function")wait(()=>drawCharts(),60); };
  const __st=setTab; window.setTab=function(t){ const b=$i("profilebody"); if(b&&t==="profile"&&DUO.onglet!=="profile"){ b.classList.remove("reg","bas"); b.scrollTop=0; } return __st.apply(null,arguments); };

  /* ---------------- 8. TENUES ET AVATAR ---------------- */
  let ED=null, OG=0, CAT="hair";
  const PEAU=["#FFDFC4","#F6D2B0","#EFC29A","#E0AC69","#C68642","#A5673F","#8D5524","#5C3A21"], CHEV=["#1E1E1E","#4A3220","#8B4A20","#C9752D","#E8743A","#F2C14E","#C9CED6","#FF7AC8","#8A5CE6","#1CA8F5","#00C590","#E5484D"];
  const FONDS=["#8A5CC8","#A8DEFF","#7ACBFF","#2157A6","#B8F7DC","#4CE0A0","#3BA878","#CFFFA6","#AEEB73","#6FAE43","#FFEFA0","#FFC57A","#E0994C","#FFD6DC","#FFA3A8","#E15858","#FFC6EE","#F58CC8","#CC4B99","#FFFFFF"];
  const CATS=[["skin","corps",PEAU],["hair","coupe"],["hairC","teinte",CHEV],["eyes","yeux"],["mouth","bouche"],["beard","barbe"],["gl","lunettes"],["hat","bonnet"],["top","haut"],["topC","tissu",["#E5484D","#FF9600","#FFC200","#58B800","#14A98C","#1CA8F5","#2157A6","#8B4DE8","#D9508F","#33405A","#C9CED6","#FFFFFF"]],["bg","fond",FONDS]];
  const ICAT={corps:'<circle cx="16" cy="13" r="8"/><path d="M4 29c1-7 6-9 12-9s11 2 12 9"/>',coupe:'<path d="M6 20C3 8 10 3 17 3s13 6 10 17c-2-5-5-8-9-9-4 3-9 3-12 9z"/>',teinte:'<path d="M16 3c6 8 9 12 9 17a9 9 0 0 1-18 0c0-5 3-9 9-17z"/>',yeux:'<path d="M2 16c4-7 9-9 14-9s10 2 14 9c-4 7-9 9-14 9S6 23 2 16z"/><circle cx="16" cy="16" r="4"/>',bouche:'<path d="M5 13c5 3 17 3 22 0-1 8-6 12-11 12S6 21 5 13z"/>',barbe:'<path d="M2 14c5-6 10-5 14 0 4-5 9-6 14 0-4 8-10 8-14 3-4 5-10 5-14-3z"/>',lunettes:'<circle cx="9" cy="17" r="6"/><circle cx="23" cy="17" r="6"/><path d="M15 16h2M3 15 5 7M29 15l-2-8"/>',bonnet:'<path d="M6 19c0-9 4-13 10-13s10 4 10 13M4 19h24v8H4zM10 19v8M16 19v8M22 19v8"/><circle cx="16" cy="4" r="2"/>',haut:'<path d="m11 4-9 5 3 7 4-2v14h14V14l4 2 3-7-9-5c-2 4-8 4-10 0z"/>',tissu:'<path d="M5 5h22v22H5zM5 12h22M5 19h22M12 5v22M19 5v22"/>',fond:'<path d="M5 5h22v22H5z"/><path d="m9 21 12-12M15 22l8-8"/>'};
  const NOMP={"":"Aucun"};
  function tenueOk(k){ const f=A.FITS[k]; if(!f||!f.go)return true; const [s,n]=f.go, v=s==="streak"?S.best:s==="xp"?S.xp:s==="gems"?S.gems:s==="crowns"?achValue({k:"crowns"}):(S.stats||{})[s]||0; return v>=n||((D().tenues||[]).includes(k)); }
  const CONDI={streak:n=>`Tiens une série de ${n} jours`,lessons:n=>`Termine ${n} leçons`,perfect:n=>`Réussis ${n} leçons parfaites`,gems:n=>`Mets ${nb(n)} gemmes de côté`,xp:n=>`Gagne ${nb(n)} XP`,crowns:n=>`Gagne ${pl(n,"couronne")}`,maxCombo:n=>`Fais un combo de ${n}`,ok:n=>`Donne ${nb(n)} bonnes réponses`};
  function edCorps(){ if(!OG)return `<div class="t-g">${Object.keys(A.FITS).map(k=>{ const f=A.FITS[k], ok=tenueOk(k); return `<button type="button" class="${(ED.fit||"aucune")===k?"on":""}${ok?"":" lock"}" onclick="duoTenue('${k}')"><span class="c">${f.ep?'<i class="ep">ÉPIQUE</i>':""}${A.avatar({...ED,fit:k},104,{nu:1})}${ok?"":'<i class="cd"><svg viewBox="0 0 24 28" width="20" height="24"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="12" width="18" height="14" rx="4" fill="currentColor"/></svg></i>'}</span><small>${f.n}</small></button>`; }).join("")}</div>`;
    const c=CATS.find(x=>x[0]===CAT), n=A.norm(ED); let g;
    if(c[2])g=`<div class="t-s">${c[2].map(v=>`<button type="button" class="${String(n[CAT]).toUpperCase()===v?"on":""}" onclick="duoPart('${CAT}','${v}')" aria-label="Couleur ${v}"><i style="background:${v}"></i></button>`).join("")}</div>`;
    else g=`<div class="t-g">${A.PARTS[CAT].map(v=>`<button type="button" class="${(n[CAT]||"")===v?"on":""}" onclick="duoPart('${CAT}','${v}')" aria-label="${v||"Aucun"}"><span class="c">${A.avatar({...ED,fit:"aucune",[CAT]:v},104,{nu:1})}</span></button>`).join("")}</div>`;
    return `<div class="t-c">${CATS.map(x=>`<button type="button" class="${x[0]===CAT?"on":""}" onclick="duoCat('${x[0]}')" aria-label="${x[1]}"><svg viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round">${ICAT[x[1]]}</svg></button>`).join("")}</div>${g}`; }
  function edMaj(sansCorps){ const p=$i("d-ten"); if(!p)return; const change=JSON.stringify(ED)!==JSON.stringify(moiCfg()); q1(".t-f",p).style.background=ED.bg||"#E15858"; q1(".t-f",p).innerHTML=A.avatar(ED,OG?300:310,OG?{nu:1,anim:1}:{full:1,anim:1}); p.classList.toggle("av",!!OG); q1(".t-h",p).style.background=ED.bg||"#E15858";
    q1(".t-h b",p).textContent=OG?"Apparence":((ED.fit||"aucune")==="aucune"?"Tenues":A.FITS[ED.fit].n); q1(".sv",p).disabled=!change; if(!sansCorps){ const c=$i("t-corps"), y=c.scrollTop, t=q1(".t-c",c), x=t?t.scrollLeft:0; c.innerHTML=edCorps(); c.scrollTop=y; const t2=q1(".t-c",c); if(t2)t2.scrollLeft=x; } }
  window.openAvatar=function(){ if(!S.avatar.cfg)S.avatar.cfg=avatarCfg(S.name||"Corentin"); ED=Object.assign({},S.avatar.cfg); OG=0;
    const p=page(`<div id="d-ten"><header class="t-h"><button type="button" class="x" onclick="duoRetour()" aria-label="Fermer">${A.cross(25)}</button><b></b><button type="button" class="sv" disabled onclick="duoSauve()">SAUVEGARDER</button></header><div class="t-f"></div><div class="d-ong"><button type="button" class="on" onclick="duoEdOng(0,this)">TENUES</button><button type="button" onclick="duoEdOng(1,this)">AVATAR</button><i></i></div><div id="t-corps"></div></div>`,{nue:1,nom:"Avatar",cls:"pg-ten"}); edMaj(); return p; };
  window.duoEdOng=function(i,b){ OG=i; const o=b.closest(".d-ong"); qa("button",o).forEach((x,k)=>x.classList.toggle("on",k===i)); o.style.setProperty("--o",i); $i("t-corps").scrollTop=0; edMaj(); sfx("click"); };
  window.duoCat=k=>{ CAT=k; edMaj(); $i("t-corps").scrollTop=0; sfx("click"); };
  window.duoPart=(k,v)=>{ ED[k]=v; if(k!=="skin"&&k!=="bg"&&ED.fit&&ED.fit!=="aucune")ED.fit="aucune"; ["acc"].forEach(x=>{ if((k==="gl"||k==="beard"||k==="hat")&&ED[x]!=="freckles"&&ED[x]!=="earring")ED[x]="none"; }); edMaj(); sfx("click"); };
  window.duoTenue=k=>{ if(!tenueOk(k)){ const [s,n]=A.FITS[k].go; toast((CONDI[s]||(()=>""))(n)+" pour la gagner."); return; } ED.fit=k; edMaj(); sfx("click"); };
  window.duoSauve=function(){ S.avatar.cfg=Object.assign({},ED); save(); sfx("correct"); refreshTop(); if(DUO.onglet==="profile")renderProfile(); DUO.barre(); duoRetour(); };
  window.setPart=function(k,v){ if(!S.avatar.cfg)S.avatar.cfg=avatarCfg(S.name||"Corentin"); S.avatar.cfg[k]=v; save(); if($i("d-ten")){ ED=Object.assign({},S.avatar.cfg); edMaj(); } refreshTop(); };
  window.randomAvatar=function(){ S.avatar.cfg=avatarCfg(Math.random().toString(36)); save(); if($i("d-ten")){ ED=Object.assign({},S.avatar.cfg); edMaj(); } refreshTop(); };

  /* colonne de droite (ordinateur) : les vraies icones de cours */
  if(typeof renderRail==="function"){ const __rr=renderRail; window.renderRail=function(){ __rr.apply(null,arguments);
    qa("#rail .rowline").forEach(r=>{ const l=q1(".lbl",r), c=l&&r.children[0]!==l&&COURSES.find(x=>x.short===l.textContent), i=r.firstElementChild; if(c&&i)i.innerHTML=A.course(c.id,32); }); }; try{ renderRail(); }catch(e){} }
  /* le cerveau d origine se lisait mal en petit : une ampoule, plus nette */
  if(typeof ICONS!=="undefined")ICONS.brain='<path d="M12 2.500a7 7 0 0 0-4.300 12.500c.800.700 1.300 1.500 1.300 2.500h6c0-1 .500-1.800 1.300-2.500A7 7 0 0 0 12 2.500z"/><path d="M9.200 19h5.600v.700a2.300 2.300 0 0 1-2.300 2.300h-1a2.300 2.300 0 0 1-2.300-2.300z"/>';

  /* ---------------- 9. MEMES DESSINS PARTOUT ---------------- */
  window.avatarSVG=function(c,s,an){ return A.avatar(c||{},s,{rond:1,plein:1,anim:an}); };
  window.badgeSVG=function(id,s){ const h=(s||40)*.77; return `<span class="arc-cb duo-bs" style="width:${s}px;height:${s}px">${A.course(id,s)}</span>`; };
})();
