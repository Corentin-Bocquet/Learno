/* =====================================================================
   COUCHE DUO : la lecon en mouvement. Entete, personnage qui reagit,
   fiche de reponse, eclairs de combo, fin de lecon, quetes, coffre, potion.
   ===================================================================== */
(function(){
  "use strict";
  if(typeof S==="undefined"||!window.DUO||!DUO.art||!DUO.page||typeof doCheck!=="function")return;
  const V=DUO.art, {q1,qa,D,wait,calme,pose,moiCfg,pl,nb,pct}=DUO, $i=id=>document.getElementById(id), les=$i("sc-lesson");
  const el=(cls,html,to)=>{ const d=document.createElement("div"); d.className=cls; d.innerHTML=html||""; (to||document.body).appendChild(d); return d; };
  const hasard=l=>l[Math.floor(Math.random()*l.length)];

  /* ---------------- 1. ENTETE : croix, barre, energie ---------------- */
  const quit=$i("ls-quit"); if(quit){ quit.innerHTML=V.cross(23); quit.setAttribute("aria-label","Quitter la leçon"); }
  const prog=q1("#sc-lesson .prog"); if(prog)prog.insertAdjacentHTML("beforeend",'<span class="l-cb" id="l-cb" aria-hidden="true"></span><svg class="l-zz" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 22 14 10 24 20 38 4 50 18 64 8 78 24 98 12"/><path d="M6 14 20 28 34 16 52 32 66 20 84 34 96 24"/></svg>');
  function energie(){ const w=$i("ls-hearts-w"), n=$i("ls-hearts"); if(!w||!n)return; const e=q1(".em",w); if(e&&!e.dataset.duo){ e.dataset.duo="1"; e.innerHTML=V.energy(28); }
    if(!S.settings.hearts){ if(!q1("svg",n))n.innerHTML=DUO.INF||"∞"; } }
  const __rt=refreshTop; window.refreshTop=function(){ __rt.apply(null,arguments); try{ energie(); }catch(e){} }; energie();

  /* ---------------- 2. LE PERSONNAGE DE LA LECON ---------------- */
  const TROUPE=[{skin:"#8D5524",hair:"curly",hairC:"#4A3730",eyes:"dot",mouth:"smile",beard:"moustache",topC:"#FF9AD5"},{skin:"#FFDFC4",hair:"long",hairC:"#7B3FE4",eyes:"dot",mouth:"smile",topC:"#3D5276"},
    {skin:"#C68642",hair:"bun",hairC:"#4A3730",eyes:"dot",mouth:"smile",gl:"ronde",topC:"#FFC200"},{skin:"#F6D2B0",hair:"short",hairC:"#E8762C",eyes:"dot",mouth:"smile",topC:"#1CA8F5"},
    {skin:"#6B4226",hair:"short",hairC:"#43322C",eyes:"dot",mouth:"smile",beard:"longue",topC:"#14A98C"},{skin:"#FFDFC4",hair:"bob",hairC:"#D9264A",eyes:"dot",mouth:"smile",topC:"#8B4DE8"},{skin:"#E0AC69",hair:"curly",hairC:"#8B4A20",eyes:"dot",mouth:"smile",topC:"#FF7A1F"}];
  const perso=()=>{ const i=L&&L.uid?String(L.uid).split("").reduce((a,c)=>a+c.charCodeAt(0),0):0; return TROUPE[(i+(L?Math.floor(L.idx/3):0))%TROUPE.length]; };
  const HUM={calme:{},joie:{eyes:"happy",mouth:"grin"},fou:{eyes:"star",mouth:"tongue"},triste:{eyes:"cote",mouth:"moue"}};
  function dessin(h){ const c=Object.assign({},perso(),HUM[h]); return V.avatar(c,112,q1("#qwrap .bubble.l-corps")?{full:1}:{nu:1}); }
  const ELEC=`<svg class="l-el" viewBox="0 0 140 150" aria-hidden="true"><path d="M70 2 84 20l20-12 4 22 24-2-8 22 16 14-18 14 14 20-24 2 2 24-22-8-10 24-16-20-18 16-6-24-24 6 4-24-22-8 14-20L4 62l20-10L14 30l24 2 4-24 18 14z" fill="#FFDD4A"/><path d="M34 52 24 30l18 8 2-18 14 14 12-18 10 18 16-12 0 18 18-8-8 20c6 26-4 44-34 46-30-2-42-20-38-46z" fill="#2B2B2B"/><path d="M46 62c0-16 10-24 24-24s24 8 24 24c0 10-4 14-8 17v11H54V79c-4-3-8-7-8-17z" fill="#fff"/><circle cx="60" cy="63" r="7" fill="#2B2B2B"/><circle cx="80" cy="63" r="7" fill="#2B2B2B"/><path d="m70 72 4 7h-8z" fill="#2B2B2B"/><path d="M60 82v8M67 82v8M74 82v8M81 82v8" stroke="#2B2B2B" stroke-width="2.500"/><path d="M70 94v34M52 104c12-6 24-6 36 0M50 114c13-6 27-6 40 0M54 124c10-5 22-5 32 0M50 104c-14 2-20 10-26 20M90 104c14 2 20 10 26 20" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></svg>`;
  /* sans personnage : les formats ou la place va aux cartes, a la regle ou au pave */
  const SANS=/^(story|num|slider|match|order|sort|multi|eq)$/;
  function habille(ex){ const w=$i("qwrap"); if(!w||!ex)return; const k=q1(".qkind",w);
    if(k&&!k.dataset.duo){ k.dataset.duo="1"; const t=k.textContent.replace(/\u{1F451}\s*/u,""), p=t.split(" · "); k.innerHTML=`<b>${esc(p.filter(x=>!/^niveau|^Légendaire|^Examen|^question|^Test/.test(x))[0]||p[0])}</b>${p.filter(x=>/^Légendaire|question|^Test/.test(x)).map(x=>`<small>${esc(x.replace(/^Examen$/,""))}</small>`).join("")}`; }
    let b=q1(".bubble",w); const t=q1(":scope>.qtitle",w);
    if(!b&&t&&!SANS.test(ex.t)){ b=document.createElement("div"); b.className="bubble l-min"; t.replaceWith(b); b.appendChild(t); t.classList.add("txt"); }
    if(b&&!q1(".l-pe",b)){ const im=q1(":scope>img",b); if(im)im.classList.add("l-hide"); if(ex.ctx||ex.svg)b.classList.add("l-min"); b.classList.toggle("l-corps",!ex.ctx&&!ex.svg&&/^(tf|mcq|fill|tiles)$/.test(ex.t)&&!document.body.classList.contains("tele-on")); if(b.classList.contains("l-corps"))b.classList.remove("l-min"); b.insertAdjacentHTML("afterbegin",`<span class="l-pe" aria-hidden="true">${dessin("calme")}</span>`); }
  }
  function humeur(h){ const p=q1("#qwrap .l-pe"); if(!p)return; p.innerHTML=dessin(h); p.classList.remove("saut","non"); p.offsetWidth; p.classList.add(h==="triste"?"non":"saut"); }
  function foudroie(){ const p=q1("#qwrap .l-pe"); if(!p||calme())return humeur("fou"); wait(()=>{ p.innerHTML=ELEC; p.classList.add("elec"); },180); wait(()=>{ p.classList.remove("elec"); if(p.isConnected)humeur("fou"); },800); }

  /* ---------------- 3. QUESTION SUIVANTE : la fiche redescend, la suite arrive ---------------- */
  function fantome(){ const cb=$i("checkbar"); if(!cb||calme()||!/good|bad/.test(cb.className)||!les.classList.contains("on"))return;
    qa(".l-gh",les).forEach(x=>x.remove()); /* une seule copie a la fois */
    const g=cb.cloneNode(true); g.removeAttribute("id"); qa("[id]",g).forEach(x=>x.removeAttribute("id")); g.classList.add("l-gh"); g.setAttribute("aria-hidden","true"); qa("button",g).forEach(b=>{ b.tabIndex=-1; b.onclick=null; }); les.appendChild(g); wait(()=>g.remove(),260); }
  const __rq=renderQ; window.renderQ=function(ex){ if(typeof L==="undefined"||!L)return __rq.apply(null,arguments); fantome(); etat(); __rq.apply(null,arguments);
    try{ habille(ex); const w=$i("qwrap"); w.classList.remove("l-in"); w.offsetWidth; w.classList.add("l-in"); les.classList.remove("l-ok"); }catch(e){ if(window.console)console.error("duo",e); } };
  function etat(){ if(!L)return; les.classList.toggle("l-parf",L.wrong===0&&L.ok>0); les.classList.toggle("l-err",L.wrong>0); les.classList.remove("l-elec"); const c=$i("l-cb"); if(c)c.classList.remove("on"); }

  /* ---------------- 4. CORRECTION ---------------- */
  const MOTS=["C'est bien !","Super !","Excellent !","Bien vu !","Exact !","Impeccable !"], FORT=["Incroyable !","Super !","Énorme !","Imparable !"], BTN=["J'assure trop","Rien ne m'arrête","Je suis en feu","Au suivant"];
  const OK='<svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true"><circle cx="14" cy="14" r="13.500" fill="currentColor"/><path d="m8 14.500 4.200 4.200 8-8.400" fill="none" stroke="var(--fs)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>', KO='<svg viewBox="0 0 28 28" width="24" height="24" aria-hidden="true"><circle cx="14" cy="14" r="13.500" fill="currentColor"/><path d="m9.500 9.500 9 9m0-9-9 9" fill="none" stroke="var(--fs)" stroke-width="3" stroke-linecap="round"/></svg>';
  const REDO='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.500 7.500A8.500 8.500 0 1 1 3.700 14"/><path d="M11 3 6 7.600l5 4.200"/></svg>';
  window.duoRevoir=function(b){ const ex=A&&A.ex; if(!L||!ex||b.classList.contains("on"))return; const s=ex._src||ex; b.classList.add("on"); sfx("click");
    if(!L.repeat.find(e=>e.i===s.i)&&!L.queue.slice(L.idx+1).find(e=>e.i===s.i))L.repeat.push(s); toast("Cette question reviendra à la fin de la leçon."); };
  const lettres=t=>`<span class="l-lt">${[...t].map((c,i)=>`<i style="--i:${i}">${c===" "?" ":esc(c)}</i>`).join("")}</span>`;
  const __dc=doCheck; window.doCheck=function(){ const ok0=L?L.ok:0, n0=L?L.queue.length:0; __dc.apply(null,arguments); if(!L||L.mode==="exam")return;
    const cb=$i("checkbar"), v=q1("#verdict .verdict"), bon=cb&&cb.classList.contains("good"); if(!v||v.dataset.duo)return; v.dataset.duo="1";
    try{ const vt=q1(".vt",v), fin=L.idx>=L.queue.length-1&&!L.repeat.length, cinq=bon&&L.combo>0&&L.combo%5===0, parf=bon&&fin&&L.wrong===0&&L.mode!=="calib", ecl=(cinq||parf)&&!calme(), chip=vt&&q1(".arc-combo",vt);
      if(vt){ const m=bon?hasard(cinq||parf?FORT:MOTS):(vt.firstChild&&vt.firstChild.textContent||"Pas tout à fait"); vt.innerHTML=`<span class="l-ic">${bon?OK:KO}</span>${ecl?lettres(m):`<span>${esc(m)}</span>`}`; if(chip)vt.appendChild(chip); }
      v.insertAdjacentHTML("beforebegin",`<div class="l-ou"><button type="button" onclick="duoPartage('Une question de Learno : '+(document.querySelector('#qwrap .txt,#qwrap .qtitle')||{textContent:''}).textContent)" aria-label="Partager">${V.share(25)}</button>${["legend","calib"].includes(L.mode)?"":`<button type="button" onclick="duoRevoir(this)" aria-label="Revoir cette question à la fin">${REDO}</button>`}</div>`);
      etat(); les.classList.toggle("l-ok",bon); $i("ls-prog").style.width=Math.round(100*(L.idx+(bon?1:0))/Math.max(1,L.queue.length))+"%";
      const c=$i("l-cb"); if(c&&bon&&L.combo>=2){ c.textContent="COMBO x"+L.combo; c.classList.add("on"); les.classList.add("l-elec"); wait(()=>{ les.classList.remove("l-elec"); },1500); }
      if(bon&&(cinq||parf)&&!document.body.classList.contains("tele-on")){ const b=$i("btn-check"); b.textContent=hasard(BTN); }
      if(ecl){ cb.classList.add("l-bleu","l-bord"); eclair(parf?"PARFAIT":"COMBO x"+L.combo); foudroie(); wait(()=>cb.classList.remove("l-bleu"),1000); }
      else humeur(bon?(L.combo>=5?"fou":"joie"):"triste");
    }catch(e){ if(window.console)console.error("duo",e); } };
  /* les confettis de l ancien habillage ne passent plus pendant une lecon */
  const __cf=confetti; window.confetti=function(){ if((typeof L!=="undefined"&&L)||FIN||muet)return; return __cf.apply(null,arguments); };

  let muet=0;
  /* ---------------- 5. L ECLAIR ---------------- */
  const POLY="139,86 255,86 238,151 256,146 231,232 252,224 228,290 242,284 232,844 158,844 142,284 158,288 136,222 160,228 130,143 156,146";
  function eclair(txt){ qa(".l-ecl",les).forEach(x=>x.remove()); const d=el("l-ecl",`<svg viewBox="0 0 390 844" preserveAspectRatio="none"><rect class="col" x="174" y="80" width="44" height="764" fill="#95FEFD"/><polygon class="gros" points="${POLY}" fill="#9AFFFE"/><g class="mrx" fill="#9AFFFE"><path d="M0 190 96 214 150 150 300 128 288 170 176 190 120 252 0 232z"/><path d="M84 470 120 540 196 552 118 574z"/><path d="M0 470 30 560 70 640 190 620 90 676 40 690 0 590z"/><path d="M390 250 336 292 372 330 340 420 390 372z"/><path d="M390 520 350 560 356 600 300 690 330 700 384 612z"/><rect x="30" y="420" width="18" height="18" transform="rotate(20 39 429)"/><rect x="250" y="640" width="22" height="22" transform="rotate(35 261 651)"/><rect x="330" y="470" width="14" height="14" transform="rotate(35 337 477)"/><rect x="110" y="300" width="20" height="20" transform="rotate(12 120 310)"/></g></svg>
    <svg class="mot" viewBox="0 0 390 120" aria-hidden="true"><g transform="translate(195 74) rotate(-3) skewX(-12)" font-family="Signika,sans-serif" font-weight="700" font-size="${txt.length>8?57:70}" text-anchor="middle" letter-spacing="1"><text y="6" stroke="#1590DC" stroke-width="17" stroke-linejoin="round" fill="#1590DC">${txt}</text><text stroke="#1CA8F5" stroke-width="16" stroke-linejoin="round" fill="#1CA8F5">${txt}</text><text y="4" fill="#BFEFFF">${txt}</text><text fill="#fff">${txt}</text></g></svg>
    <svg class="fum" viewBox="0 0 390 120" preserveAspectRatio="none" aria-hidden="true" style="bottom:${(($i("checkbar")||{}).offsetHeight||150)-6}px"><path d="M-12 130V78c8-26 44-34 62-8 12 8 20 14 30 22 10-22 30-26 52-14 4-50 70-88 122-52 26 18 34 40 34 60 14-10 34-8 44 6 22-20 60-20 74 8v30z"/><path class="b" d="M214 124c24-32 76-34 104-4 26-14 62-10 80 8v6H214z"/></svg>`,les);
    d.setAttribute("role","status"); d.setAttribute("aria-label",txt); wait(()=>d.remove(),1900); }

  /* ---------------- 6. ECRAN DE CHARGEMENT ---------------- */
  const ASTUCES=["Répondre de mémoire ancre mieux une notion que <b>la relire</b>.","Une leçon courte chaque jour vaut mieux qu'une <b>longue séance</b> le dimanche.","Les questions ratées reviennent d'elles-mêmes : <b>l'oubli</b> fait partie du programme.","Explique la notion à voix haute : si tu bloques, tu as trouvé <b>quoi réviser</b>.","Un mot souligné ? Touche-le : il s'explique <b>en clair</b>.","Changer de sujet pendant une séance aide à <b>distinguer les notions</b>."];
  function charge(){ if(calme()||document.body.classList.contains("tele-on"))return; qa(".l-ch").forEach(x=>x.remove());
    const n=S.streak, p=n>=3&&Math.random()<.4?`Tu apprends depuis <b>${n} jours</b> d'affilée. Celui-ci compte aussi.`:hasard(ASTUCES);
    const d=el("l-ch",`<div class="li"><svg viewBox="0 0 160 60" width="150" aria-hidden="true"><ellipse cx="80" cy="44" rx="78" ry="15" fill="var(--duo-sol)"/><path d="M28 30l96-10 12 12-96 12z" fill="#FF5B5B"/><path d="M40 44l96-12v7L41 51z" fill="#fff"/><path d="M24 16l98-8 10 10-98 10z" fill="#FFC200"/><path d="M34 28l98-10v7l-97 10z" fill="#fff"/></svg><img src="${pose("m_k3")||pose("m_k0")}" alt=""></div><h2>Chargement en cours…</h2><p>${p}</p>`);
    d.setAttribute("role","status"); d.onclick=()=>part(); let fini=0; const part=()=>{ if(fini)return; fini=1; d.classList.add("out"); setTimeout(()=>d.remove(),220); }; setTimeout(part,1150); }
  const __sl=startLesson; window.startLesson=function(){ const r=__sl.apply(null,arguments); try{ if(L&&$i("sc-lesson").classList.contains("on")){ etat(); charge(); } }catch(e){} return r; };

  /* ---------------- 7. FIN DE LECON : une suite d ecrans ---------------- */
  let FIN=null;
  const ANIM=()=>!calme();
  const ZIG=`<svg class="f-zig" viewBox="0 0 220 90" aria-hidden="true"><path d="M22 72 34 52 26 46 44 20M198 70 184 54 194 44 178 22M30 78 48 74 44 84M176 80 190 74 200 82"/></svg>`;
  const tete=(img)=>`<img class="f-m" src="${img}" alt="">`;
  const btnf=(t,c)=>`<div class="f-bas"><button type="button" class="btn ${c||"blue"} f-ok">${t}</button></div>`;
  function ecran(html,cls){ const s=el("f-e "+(cls||""),html,FIN.d), av=FIN.cur; FIN.cur=s; if(av){ if(ANIM()){ s.classList.add("ent"); s.offsetWidth; s.classList.add("la"); av.classList.add("part"); setTimeout(()=>av.remove(),280); } else av.remove(); } teinteFin(cls); const b=q1(".f-ok",s); if(b)setTimeout(()=>{ if(s.isConnected&&b.focus)try{ b.focus({preventScroll:true}); }catch(e){} },420); return s; }
  function teinteFin(cls){ const m=$i("meta-theme"); if(!m)return; m.setAttribute("content",/violet/.test(cls||"")?"#9D6BF3":/potion/.test(cls||"")?"#7949BE":document.body.classList.contains("theme-light")?"#FFFFFF":"#141B20"); }
  function suite(){ if(!FIN)return; const f=FIN.pas.shift(); if(f){ try{ if(f()===false)suite(); }catch(e){ if(window.console)console.error("duo",e); suite(); } } else ferme(); }
  function ferme(sansClic){ const F=FIN; if(!F)return; FIN=null; F.d.classList.add("out"); setTimeout(()=>F.d.remove(),ANIM()?260:0); if(DUO.teinte)DUO.teinte();
    F.mots.filter(m=>!/^Quête terminée|^\+\d+ XP/.test(String(m[0]))).slice(0,1).forEach(m=>setTimeout(()=>toast.apply(null,m),400)); if(!sansClic&&F.sortie&&F.sortie.isConnected)F.sortie.click(); }
  /* tant que la suite d ecrans joue, les messages et coffres s y rangent */
  const __to=toast; window.toast=function(){ if(FIN){ FIN.mots.push([].slice.call(arguments)); return; } return __to.apply(null,arguments); };
  const __cm=closeModal; window.closeModal=function(){ if(FIN)ferme(true); return __cm.apply(null,arguments); };

  function monte(e,a,b,ms,f){ const t0=Date.now(), s=()=>{ if(!e.isConnected)return; const p=Math.min(1,(Date.now()-t0)/ms); e.textContent=f(Math.round(a+(b-a)*(1-Math.pow(1-p,2)))); if(p<1)setTimeout(s,33); }; s(); }
  const mmss=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");

  function parfaite(R){ if(!ANIM())return false; const s=ecran(`<div class="p-bg"><i class="ch"></i><svg class="p-bd" viewBox="0 0 390 420" preserveAspectRatio="none"><path class="cl" d="M-10 110 140 74 132 46 400-20V270L262 300 256 338-10 398z"/><path class="fo" d="M-10 130 400 40V262L-10 352z"/><g class="vit"><path d="M20 176 120 154M230 102l110-24M270 252l90-20M40 318l70-16"/></g></svg><div class="p-ra">${[0,28,62,97,140,168,205,250,290,330].map((a,i)=>`<i style="--a:${a}deg;--d:${(i*.07).toFixed(2)}s;--c:${i%3===1?"#5FC4FF":"#C8FFFF"}"></i>`).join("")}</div><i class="p-nu"></i></div>${tete(R.img)}<h1>${R.legend?"Épreuve<br>réussie !":"Leçon<br>parfaite !"}</h1><div class="p-ec">${[[8,2],[88,0],[2,30],[94,26]].map((p,i)=>`<i style="left:${p[0]}%;top:${p[1]}%;--d:${i*.2}s"></i>`).join("")}</div>`,"parfaite");
    let fin=0; const go=()=>{ if(fin)return; fin=1; suite(); }; s.onclick=go; setTimeout(()=>s.classList.add("p2"),1500); setTimeout(()=>s.classList.add("p3"),2450); setTimeout(()=>{ if(FIN&&FIN.cur===s)go(); },2720); }

  function score(R){ const T=[["xp","XP GAGNÉS",V.bolt(23),R.xp,x=>nb(x),R.perfect?"XP DE LA LEÇON":""],R.perfect&&R.max>1?["co","COMBO",V.target(26),R.max,x=>"x"+x]:["pr",R.prec>=90?"INCROYABLE":R.prec>=70?"BIEN JOUÉ":"PRÉCISION",V.target(26),R.prec,x=>x+" %"],["tp","EXPRESS",V.clock(25,"#00BC89"),R.sec,mmss]];
    const venu=FIN.cur&&FIN.cur.classList.contains("parfaite"), s=ecran(`<div class="f-c">${tete(R.img)}<div class="f-ti">${R.perfect?ZIG:""}<h1>${R.titre}</h1></div><p>${R.sous}</p><div class="f-k">${T.map(t=>`<div class="k ${t[0]}"><small>${t[5]||t[1]}</small><span>${t[2]}<b>${t[4](t[3])}</b></span></div>`).join("")}</div></div>${btnf("Récupérer mes XP")}`,"score"+(venu?" fondu":""));
    q1(".f-ok",s).onclick=()=>{ sfx("click"); suite(); };
    if(!ANIM()){ qa(".k",s).forEach(k=>k.classList.add("la","pose")); const b=q1(".k.xp small",s); b.textContent="XP GAGNÉS"; return; }
    qa(".k",s).forEach((k,i)=>{ const b=q1("b",k), t=T[i], d=(R.perfect?500:350)+i*900; b.textContent=t[4](0); wait(()=>{ k.classList.add("la"); sfx("click"); monte(b,i===1&&R.perfect?1:0,t[3],480,t[4]); },d); wait(()=>{ k.classList.add("pose"); if(i===2)sfx("correct"); },d+620); });
    wait(()=>{ const b=q1(".k.xp small",s); if(b)b.textContent="XP GAGNÉS"; },1900); }

  function quetes(R){ const l=((S.quests||{}).list||[]), neuf=l.filter((q,i)=>q.done&&!R.q0[i].done), bouge=l.filter((q,i)=>q.p!==R.q0[i].p); if(!bouge.length&&!neuf.length)return false;
    const tout=l.every(q=>q.done), m=DUO.mq(), but=DUO.BUT, mo=new Date().getMonth(), dep=Math.max(0,Math.min(but,m.n)-neuf.length);
    const s=ecran(`<div class="f-q"><h1>${tout?"Tu as terminé toutes les quêtes du jour !":neuf.length?(neuf.length>1?neuf.length+" quêtes terminées !":"Quête terminée !"):"Quêtes mises à jour !"}</h1>${l.map((q,i)=>`<div class="fq${neuf.includes(q)?" neuf":""}">${DUO.rangQuete(Object.assign({},q,{done:q.done&&!neuf.includes(q)}),i)}</div>`).join("")}<hr><div class="fq mois"><div><small>${V.clock(16)} ${pl(new Date(new Date().getFullYear(),mo+1,0).getDate()-new Date().getDate()+1,"JOUR").toUpperCase()}</small><b>Quête ${/^[ao]/.test(DUO.MOIS[mo])?"d'":"de "}${DUO.MOIS[mo]}</b><em><span class="rou">${dep}</span> / ${but}</em></div>${DUO.badgeMois(mo,1,62)}</div></div>${btnf(neuf.length?"Ouvrir le coffre":"Continuer")}`,"quetes");
    const bas=q1(".f-bas",s); q1(".f-ok",s).onclick=()=>{ sfx("click"); suite(); };
    qa(".fq .quest",s).forEach((r,i)=>{ const f=q1(".br i,.br>i,.br u",r)||q1("[style*=width]",r); if(!f)return; const q=l[i], w=Math.max(8,pct(Math.min(q.p,q.g),q.g)), w0=R.q0[i].p?Math.max(8,pct(Math.min(R.q0[i].p,q.g),q.g)):0; if(ANIM()&&w0!==w){ f.style.transition="none"; f.style.width=w0+"%"; f.offsetWidth; wait(()=>{ f.style.transition="width .55s cubic-bezier(.4,0,.2,1)"; f.style.width=w+"%"; },380); } });
    if(neuf.length){ const g=neuf.reduce((a,q)=>a+(q.r||0),0); FIN.pas.unshift(()=>coffre("violet",{titre:tout?"ÉPIQUE":"COFFRE DE QUÊTE",gems:g,lines:neuf.length===1?[esc(neuf[0].n)]:[pl(neuf.length,"quête terminée","quêtes terminées")]})); }
    if(ANIM()&&neuf.length){ bas.classList.add("tard"); wait(()=>{ qa(".fq.neuf",s).forEach(x=>x.classList.add("or")); sfx("combo"); },1050); wait(()=>{ s.insertAdjacentHTML("beforeend",`<i class="f-et"><svg viewBox="0 0 20 20" width="22" height="22">${V.spark(10,10,9,"#A070EF")}</svg></i>`); const e=q1(".f-et",s), a=q1(".fq.neuf .qi",s), z=q1(".rou",s); if(a&&z&&e.animate){ const c=s.getBoundingClientRect(), p=a.getBoundingClientRect(), q=z.getBoundingClientRect(), x0=p.left-c.left+20,y0=p.top-c.top,x1=q.left-c.left,y1=q.top-c.top; e.animate([{transform:`translate(${x0}px,${y0}px) scale(.4)`},{transform:`translate(${(x0+x1)/2}px,${y0+18}px) scale(1.2) rotate(120deg)`,offset:.45},{transform:`translate(${x1}px,${y1}px) scale(.8) rotate(300deg)`}],{duration:620,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"}).onfinish=()=>e.remove(); } else e.remove(); },1350);
      wait(()=>{ const x=q1(".fq.mois",s); if(!x)return; x.classList.add("lila"); const r=q1(".rou",x); r.classList.add("tour"); r.textContent=Math.min(but,m.n); sfx("click"); },1980); wait(()=>bas.classList.remove("tard"),2500); wait(()=>qa(".fq",s).forEach(x=>x.classList.remove("or","lila")),3400); }
    else { const r=q1(".rou",s); if(r)r.textContent=Math.min(but,m.n); if(neuf.length)qa(".fq.neuf",s).forEach(x=>x.classList.add("or")); } }

  /* on gagne des places : la liste de la ligue defile jusqu a la nouvelle position */
  const rangs=()=>{ try{ return leagueRows(); }catch(e){ return []; } };
  function classement(R){ const l=rangs(), n=l.findIndex(r=>r.me), a=R.lg0; if(n<0||a<0||n>=a||!l.length)return false;
    const hd=Math.max(0,n-2), bas=Math.min(l.length,Math.max(a+2,hd+6)), vue=l.slice(hd,bas), H=66;
    const s=ecran(`<div class="f-cl"><div class="cl-t">${V.trophy(S.league.tier,104,LEAGUES[S.league.tier].n)}</div><h1>${n<3?"Tu es sur le podium de la ligue !":"Tu montes dans le classement de la ligue !"}</h1><div class="cl-l"><div class="cl-p" style="height:${vue.length*H}px">${vue.map((r,i)=>`<div class="cl-r${r.me?" me":""}" style="top:${i*H}px"><b class="n">${hd+i+1}</b>${V.avatar(r.me?moiCfg():r.cfg||avatarCfg(r.n),46,{rond:1})}<span>${esc(r.n)}</span><em>${nb(r.x)} XP</em></div>`).join("")}</div></div></div>${btnf(n<3?"Je garde ma place":"Je peux y arriver")}`,"classe");
    q1(".f-ok",s).onclick=()=>{ sfx("click"); suite(); }; if(!ANIM())return; const box=q1(".cl-l",s), rs=qa(".cl-r",s), k=n-hd, d=a-n, moi=rs[k], num=q1(".n",moi);
    moi.style.transform=`translateY(${d*H}px)`; num.textContent=a+1; rs.forEach((r,i)=>{ if(i>k&&i<=k+d)r.style.transform=`translateY(${-H}px)`; }); box.scrollTop=Math.max(0,(k+d)*H-H*2);
    wait(()=>{ rs.forEach((r,i)=>{ r.style.transition=`transform ${r===moi?.9:.34}s ${r===moi?0:Math.max(0,(k+d-i)*.12)}s cubic-bezier(.45,0,.2,1)`; r.style.transform=""; }); sfx("combo"); monte(num,a+1,n+1,850,x=>x); const y0=box.scrollTop, y1=Math.max(0,k*H-H*1.5), t0=Date.now(), f=()=>{ if(!box.isConnected)return; const p=Math.min(1,(Date.now()-t0)/900); box.scrollTop=y0+(y1-y0)*p*p*(3-2*p); if(p<1)setTimeout(f,16); }; f(); },650); }

  /* ---------------- 8. LE COFFRE ---------------- */
  const CO={violet:["violet","#9D6BF3","ÉPIQUE"],quete:["violet","#9D6BF3","COFFRE DE QUÊTE"],coffre:["bois","#00C590","COFFRE"],orange:["orange","#FF8A1F","COFFRE DE SÉRIE"],matin:["matin","#FF9AC2","COFFRE DU MATIN"],soir:["soir","#4A56C8","COFFRE DU SOIR"],legendaire:["or","#7A3FE0","LÉGENDAIRE"]};
  const PAILL=[[8,30,15],[88,24,16],[4,66,17],[93,58,13],[82,80,19],[24,86,8],[62,6,16],[36,92,10]];
  function coffreHTML(k,o){ const c=CO[k]||CO.coffre; return `<div class="c-s" style="--co:${c[1]}"><div class="c-t">${esc(o.titre||c[2])}</div><div class="c-b"><i class="c-om"></i><i class="c-ray"></i><span class="c-f">${V.chest(c[0],250)}</span><span class="c-o">${V.chest(c[0],250,true)}</span><svg class="c-an" viewBox="0 0 300 160" aria-hidden="true"><path d="M20 120C-10 60 200-20 280 20"/></svg>${PAILL.map((p,i)=>`<i class="c-e" style="left:${p[0]}%;top:${p[1]}%;--d:-${(i*.37).toFixed(2)}s;--x:${(i%2?1:-1)*(20+i*7)}px">${p[2]>12?`<svg viewBox="0 0 20 20" width="${p[2]+6}" height="${p[2]+6}">${V.spark(10,10,9,"#fff")}</svg>`:`<b></b>`}</i>`).join("")}</div><div class="c-a">Appuie pour ouvrir !</div></div>
    <div class="c-r"><div class="c-g">${o.img||V.gem(120)}</div><div class="card"><div class="ttl">${esc(o.title||(o.gems?"Tu gagnes "+o.gems+" gemmes !":"Coffre ouvert !"))}</div>${(o.lines||[]).map(l=>`<div class="rw">${l}</div>`).join("")}</div><div class="f-bas"><button type="button" class="btn blue f-ok">Continuer</button></div></div>`; }
  function coffreJoue(d,fin){ let ouv=0, T=0; const compte=()=>qa("[data-n]",d).forEach(x=>{ const n=+x.dataset.n; monte(x,0,n,650,v=>"+"+nb(v)); });
    const ouvre=()=>{ if(ouv)return; ouv=1; clearTimeout(T); d.classList.add("ouvre"); sfx("combo"); if(typeof buzz==="function")buzz([20,40,60]); setTimeout(()=>{ d.classList.add("fini"); sfx("complete"); compte(); teinteFin(""); },ANIM()?1250:0); };
    d.addEventListener("click",e=>{ if(e.target.closest(".f-ok")){ sfx("click"); fin(); return; } ouvre(); }); d.setAttribute("tabindex","0"); d.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&!ouv){ e.preventDefault(); ouvre(); } }); if(!ANIM())T=setTimeout(ouvre,300); }
  function coffre(k,o){ const c=CO[k]||CO.coffre; if(o.gems)o.lines=[`<b data-n="${o.gems}">+${o.gems}</b> gemmes`].concat(o.lines||[]); const s=ecran(coffreHTML(k,o),"coffre violet"); s.style.setProperty("--co",c[1]); coffreJoue(s,suite); }
  window.arcChestFX=function(kind,o){ o=o||{};
    if(FIN){ if(!/quete|matin|soir/.test(kind))FIN.pas.splice(FIN.pas.findIndex(f=>f.dernier)<0?FIN.pas.length:FIN.pas.findIndex(f=>f.dernier),0,()=>{ coffre(kind,Object.assign({},o)); }); if(o.onDone)setTimeout(o.onDone,60); return; }
    qa(".arc-fx").forEach(x=>x.remove()); const c=CO[kind]||CO.coffre, d=el("arc-fx l-cof",`<div class="f-e coffre">${coffreHTML(kind,o)}</div>`); d.style.setProperty("--co",c[1]); d.setAttribute("role","dialog"); d.setAttribute("aria-label",o.title||c[2]); sfx("click"); const m=$i("meta-theme"); if(m)m.setAttribute("content",c[1]);
    coffreJoue(d,()=>{ d.classList.add("out"); if(DUO.teinte)DUO.teinte(); setTimeout(()=>{ d.remove(); if(o.onDone)o.onDone(); },240); }); try{ d.focus(); }catch(e){} };

  /* ---------------- 9. LA POTION ---------------- */
  const BUL=[[14,30,62],[78,24,44],[92,42,52],[8,62,118],[74,44,46],[70,84,68],[32,90,40],[96,80,54]];
  function potionHTML(m,min,o){ o=o||{}; return `<div class="o-b">${BUL.map((b,i)=>`<i style="left:${b[0]}%;top:${b[1]}%;width:${b[2]*1.7}px;height:${b[2]*1.7}px;--d:-${(i*1.3).toFixed(1)}s;--t:${9+i%4*2}s">${V.bolt(b[2]*.62,"rgba(255,255,255,.3)")}<u></u></i>`).join("")}</div><div class="o-c"><div class="o-t">${V.tube("#B45CFF",76)}</div><h1>x${String(m).replace(".",",")}</h1><p>${o.txt||`Bien joué ! Gagne des XP bonus pendant <b>les ${min} prochaines minutes</b>.`}</p></div><div class="f-bas">${o.deux?`<button type="button" class="btn blanc f-ok" data-boire="1">Boire maintenant</button><button type="button" class="btn nu f-ok">Garder pour plus tard</button>`:`<button type="button" class="btn blanc f-ok">Continuer</button>`}</div>`; }
  const __dp=typeof drinkPotion==="function"?drinkPotion:null;
  if(__dp)window.drinkPotion=function(id){ const a=S.boost&&S.boost.until; muet=1; let msg=null; const t=window.toast; window.toast=function(){ msg=arguments; }; try{ __dp.apply(null,arguments); }finally{ window.toast=t; muet=0; }
    if(S.boost&&S.boost.until!==a&&!FIN){ const min=Math.max(1,Math.round((S.boost.until-Date.now())/60000)), d=el("l-pot",`<div class="f-e potion">${potionHTML(S.boost.m,min)}</div>`); d.setAttribute("role","dialog"); d.setAttribute("aria-label","Potion active"); const mt=$i("meta-theme"); if(mt)mt.setAttribute("content","#7949BE"); const x=()=>{ if(d.classList.contains("out"))return; d.classList.add("out"); if(DUO.teinte)DUO.teinte(); setTimeout(()=>d.remove(),320); }; q1(".f-ok",d).onclick=()=>{ sfx("click"); x(); }; setTimeout(()=>{ if(d.isConnected)try{ q1(".f-ok",d).focus(); }catch(e){} },350); }
    else if(msg)t.apply(null,msg); };

  function serie(R){ if(!R.st)return false; const n=S.streak, j=["L","M","M","J","V","S","D"], auj=(new Date().getDay()+6)%7, l=j.map((x,i)=>{ const k=DUO.jourKey(i-auj), a=i<=auj&&DUO.actif&&(DUO.actif(k)||i===auj), g=(S.gelDays||[]).includes(k); return `<span class="${i===auj?"auj ":""}${a?"a":g?"g":""}"><small>${x}</small><i>${g?V.freeze(30):a?'<svg viewBox="0 0 20 20" width="18"><path d="m4 10.500 4 4 8-9" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>':""}</i></span>`; }).join("");
    const s=ecran(`<div class="f-c s"><div class="s-fl">${V.bigFlame(150)}</div><b class="s-nb">${Math.max(0,n-1)}</b><h2>${n>1?"jours d'affilée !":"jour de série !"}</h2><div class="s-w">${l}</div><p>${n>=7?"Une semaine et plus sans lâcher : l'habitude est installée. Protège-la.":"Reviens demain pour garder ta flamme allumée."}</p></div>${btnf("Je m'engage")}`,"serie"); q1(".f-ok",s).onclick=()=>{ sfx("click"); suite(); }; const b=q1(".s-nb",s); wait(()=>{ b.textContent=n; b.classList.add("tour"); s.classList.add("feu"); sfx("combo"); },ANIM()?650:0); if(DUO.publie&&[3,7,14,30,50,75,100,150,200,250,300,365].includes(n))DUO.publie("serie",{n}); }

  function apres(R){ const c=$i("mcard"); if(!c||!$i("modal").classList.contains("on"))return false; const bs=qa("button",c).filter(b=>!b.closest(".gterm")), plus=bs.filter(b=>b!==FIN.sortie), txt=qa("p",c).filter(p=>/Succès/.test(p.textContent)); if(!plus.length&&!txt.length)return false;
    const s=ecran(`<div class="f-c a">${tete(pose("m_k0")||R.img)}<h1>Et maintenant ?</h1>${txt.length>3?`<p class="su"><b>${txt.length} succès débloqués</b><br>${txt.slice(0,3).map(p=>esc((p.textContent.split(":")[1]||"").trim())).join(", ")} et ${txt.length-3} autres</p>`:txt.map(p=>`<p class="su">${p.innerHTML}</p>`).join("")}<div class="a-l"></div></div>${btnf(esc(FIN.sortie?FIN.sortie.textContent.trim():"Continuer"),"ghost")}`,"apres"), z=q1(".a-l",s);
    plus.forEach((b,i)=>{ const n=document.createElement("button"); n.type="button"; n.className=b.classList.contains("arc-unlock")?"arc-unlock":("btn "+(/red/.test(b.className)?"red":/gold/.test(b.className)?"gold":/purple/.test(b.className)?"purple":"")); n.innerHTML=b.innerHTML; n.onclick=()=>{ ferme(true); b.click(); }; z.appendChild(n); });
    q1(".f-ok",s).onclick=()=>{ sfx("click"); suite(); }; }

  const __fi=finish; window.finish=function(){
    const R=(typeof L!=="undefined"&&L)?{ok:L.ok,wrong:L.wrong,max:L.maxCombo,mode:L.mode,t0:L.t0||Date.now(),uid:L.uid,x0:S.xp,s0:S.streak,lg0:rangs().findIndex(r=>r.me),q0:((S.quests||{}).list||[]).map(q=>({p:q.p,done:q.done})),t:S.league.tier,ch:Object.assign({},typeof dayChests==="function"?dayChests():{})}:null;
    if(R){ qa(".l-fin").forEach(x=>x.remove()); const d=el("l-fin",""); d.setAttribute("role","dialog"); d.setAttribute("aria-label","Fin de la leçon"); FIN={d,cur:null,pas:[],mots:[],sortie:null}; }
    try{ __fi.apply(null,arguments); }catch(e){ if(FIN){ FIN.d.remove(); FIN=null; } throw e; }
    if(!R||!FIN)return; try{
      const c=$i("mcard"), on=$i("modal").classList.contains("on"); if(!on||!q1(".arc-done",c)){ FIN.d.remove(); FIN=null; return; }
      const bs=qa("button.btn",c); FIN.sortie=bs.filter(b=>/quitLesson/.test(b.getAttribute("onclick")||"")).pop()||bs.pop();
      R.perfect=R.wrong===0; R.legend=R.mode==="legend"; R.xp=S.xp-R.x0; R.sec=Math.max(1,Math.round((Date.now()-R.t0)/1000)); R.prec=Math.round(100*R.ok/Math.max(1,R.ok+R.wrong)); R.st=S.streak!==R.s0&&S.streak>0;
      const h=q1("img.hero",c); R.img=R.perfect?(pose("m_k4")||pose("m_k3")):(R.prec>=60?pose("m_k5"):pose("m_k0"))||(h&&h.src)||""; if(h&&h.src&&!R.img)R.img=h.src;
      R.titre=R.legend?"Module légendaire !":R.perfect?"Parfait !":["review","weak","mistakes"].includes(R.mode)?"Révision terminée !":"Leçon terminée !"; R.sous=R.perfect?"Tu as assuré dans cette leçon":R.prec>=80?"Solide. Encore une et c'est acquis.":"Chaque erreur revient bientôt en rappel.";
      const ch=typeof dayChests==="function"?dayChests():{}; const boire=(!R.ch.matin&&ch.matin)?"p2":(!R.ch.soir&&ch.soir)?"p15":"";
      if(R.legend&&DUO.publie&&R.uid)DUO.publie("couronne",{u:unitOf(R.uid).t}); if(R.perfect&&DUO.publie&&S.stats.perfect%10===0)DUO.publie("parfait",{n:S.stats.perfect}); if(S.league.tier>R.t&&DUO.publie)DUO.publie("ligue",{t:S.league.tier});
      const der=()=>apres(R); der.dernier=1;
      FIN.pas=[()=>R.perfect?parfaite(R):false,()=>score(R),()=>quetes(R),()=>classement(R),()=>serie(R),()=>boire?coffre(boire==="p2"?"matin":"soir",{gems:15,lines:["et une potion offerte"]}):false,()=>boire?potionOfferte(boire):false,der].concat(FIN.pas); document.activeElement&&document.activeElement.blur&&document.activeElement.blur(); suite();
    }catch(e){ if(window.console)console.error("duo",e); if(FIN){ FIN.d.remove(); FIN=null; } } };
  function potionOfferte(id){ const it=typeof SHOP!=="undefined"&&SHOP.find(x=>x.id===id); if(!it||!(inv()[id]>0)||(boostOn()&&S.boost.m>it.m))return false;
    const s=ecran(potionHTML(it.m,it.min,{deux:1,txt:`Potion offerte ! Elle multiplie tes XP pendant <b>${it.min} minutes</b>. Bois-la quand tu es prêt.`}),"potion"); qa(".f-ok",s).forEach(b=>b.onclick=()=>{ sfx("click"); if(b.dataset.boire)drinkPotion(id); suite(); }); }
  /* clavier : Entree ou Espace avance dans les ecrans pleins (la lecon, encore dessous, prendrait la touche) */
  window.addEventListener("keydown",e=>{ if(e.key!=="Enter"&&e.key!==" ")return; const z=q1(".l-pot:not(.out)")||q1(".arc-fx.l-cof:not(.out)")||(FIN&&FIN.d); if(!z)return;
    e.preventDefault(); e.stopPropagation(); if(e.repeat)return; const c=z===(FIN&&FIN.d)?FIN.cur:z, f=document.activeElement; if(!c)return;
    if(f&&f!==document.body&&f.tagName==="BUTTON"&&c.contains(f)&&f.offsetParent!==null)f.click(); else if(q1(".c-s",c)&&!c.classList.contains("fini"))c.click(); else { const b=q1(".f-ok",c); (b||c).click(); } },true);
  Object.assign(DUO,{eclair,charge,dessin,habille,ZIG});
  Object.defineProperty(DUO,"fin",{get:()=>FIN});
  /* l ecran deja affiche au lancement a ete dessine avant cette couche */
  try{ refreshTop(); DUO.barre(); const on=q1(".screen.on"); if(on&&!["sc-lesson","sc-intro","sc-game"].includes(on.id)&&DUO.onglet)setTab(DUO.onglet); }catch(e){ if(window.console)console.error("duo",e); }
})();
