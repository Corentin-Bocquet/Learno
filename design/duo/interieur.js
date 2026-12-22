/* =====================================================================
   COUCHE DUO : l interieur des lecons. Mots qui volent, glisser-deposer,
   regle graduee, pave ancre, page « Explique ma reponse », intermedes.
   Tout passe par des enveloppes : le moteur et les corrections ne changent pas.
   ===================================================================== */
(function(){
  "use strict";
  if(typeof S==="undefined"||!window.DUO||!DUO.dessin||typeof drawOrder!=="function")return;
  const V=DUO.art, {q1,qa,wait,calme,pose}=DUO, $i=id=>document.getElementById(id), les=$i("sc-lesson");
  const tele=()=>document.body.classList.contains("tele-on"), anime=(e,k,o)=>e&&e.animate&&!calme()?e.animate(k,o):null;
  const enLecon=()=>typeof L!=="undefined"&&!!L&&typeof A!=="undefined"&&!!A&&!!A.ex;
  const el=(cls,html,to)=>{ const d=document.createElement("div"); d.className=cls; d.innerHTML=html||""; to.appendChild(d); return d; };
  const OUT="cubic-bezier(.2,.8,.3,1)";

  /* ---------------- 1. LA QUESTION : titres, etiquettes, mise en page ---------------- */
  const TITRE={"Reconstitue":"Reconstitue la phrase","Associe les paires":"Trouve les paires","Calcule":"Écris la réponse","Règle le curseur":"Place la réponse sur la règle","Complète":"Complète la phrase"};
  const CARTES='<svg viewBox="0 0 28 28" width="27" height="27" aria-hidden="true"><path d="m17 5 6 1.600c1.300.400 2 1.700 1.600 3L21 21.500c-.4 1.200-1.500 2-2.800 1.800z" fill="#A45CF0"/><rect x="3" y="3" width="15" height="21" rx="3.500" fill="#D9A8FF"/><path d="M10.500 9.500v8M6.500 13.500h8" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>';
  const RETOUR='<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><circle cx="14" cy="14" r="12" fill="#FF9600"/><path d="M9 11.500h7a4 4 0 0 1 0 8h-3M12 8l-3.500 3.500L12 15" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let NEUF=null;
  if(typeof newNotionSplash==="function"){ const __ns=newNotionSplash; window.newNotionSplash=function(t){ NEUF=t; return __ns.apply(this,arguments); }; }
  function etiquette(ex,w){ const deja=L.queue.slice(0,L.idx).some(e=>e.i===ex.i), nv=!deja&&ex.nw&&NEUF===ex.nw; NEUF=null; if(!deja&&!nv||L.mode==="exam"||L.mode==="calib")return;
    w.insertAdjacentHTML("afterbegin",deja?`<div class="l-eti or">${RETOUR}ERREUR PRÉCÉDENTE</div>`:`<div class="l-eti">${CARTES}NOUVELLE NOTION</div>`); }
  /* « mot » et « ? » ne se retrouvent jamais seuls en debut de ligne : enonce seulement, le texte des reponses reste celui du cours */
  function insecables(w){ const t=document.createTreeWalker(w,4), l=[]; while(t.nextNode())if(/ [»?!:;%\u20ac]|« /.test(t.currentNode.data)&&!t.currentNode.parentElement.closest("button,[onclick],.choice,.tile,.chip,.fitcard,.mgrid,#olist,svg,script"))l.push(t.currentNode); l.forEach(n=>{ n.data=n.data.replace(/ (?=[»?!:;%\u20ac])/g,"\u00a0").replace(/« /g,"«\u00a0"); }); }
  /* les cartes se partagent la hauteur libre, sans jamais obliger a defiler */
  function paires(w){ const g=q1(".mgrid",w), n=g?Math.ceil(g.children.length/2):0; if(!n||!w.clientHeight||tele())return; const cs=getComputedStyle(w), h=w.clientHeight-(g.offsetTop-w.offsetTop+w.scrollTop)-parseFloat(cs.paddingBottom||0)-14*(n-1); g.style.gridAutoRows=`minmax(${Math.floor(Math.max(62,Math.min(158,h/n)))}px,auto)`; }
  /* la correction ne fait pas bouger la question : les marges souples deviennent fixes */
  function fige(){ const w=$i("qwrap"); if(!w||!w.clientHeight||tele())return; qa(":scope>*",w).map(e=>[e,getComputedStyle(e)]).map(([e,c])=>[e,c.marginTop,c.marginBottom]).forEach(([e,a,b])=>{ if(/px$/.test(a)){ e.style.marginTop=a; e.style.marginBottom=b; } }); }
  function montre(cb){ const w=$i("qwrap"), g=q1(".choice.good,.fitcard.good,.swcard.good,.thumbcard.good",w); if(!g||tele()||/sort|match/.test(A.ex.t))return; const d=boite(g).bottom+12-(boite(les).bottom-cb.offsetHeight); w.style.paddingBottom=cb.offsetHeight+18+"px"; if(d>0&&w.scrollBy)w.scrollBy({top:d,behavior:calme()?"auto":"smooth"}); }
  const deborde=w=>w.clientHeight>0&&w.scrollHeight>w.clientHeight+2;

  function range(){ const cb=$i("checkbar"); if(!cb)return; qa(".arc-pad,.l-bulb,.l-ind,.l-expl",cb).forEach(x=>x.remove()); const p=$i("l-page"); if(p)p.remove(); }
  function monte(ex){ const w=$i("qwrap"), cb=$i("checkbar"), b=$i("btn-check"); if(!w||!cb)return; w.dataset.t=ex.t; w.style.paddingBottom="";
    if(!b.disabled||b.textContent==="Vérifier")b.textContent="Valider";
    const k=q1(".qkind b",w); if(k&&TITRE[k.textContent])k.textContent=TITRE[k.textContent];
    etiquette(ex,w); const bu=q1(".bubble.l-corps",w), qt=q1(":scope>.qtitle",w); if(qt)qt.classList.toggle("court",(ex.q||"").length<96);
    if(ex.t==="slider")regle(ex); if(ex.t==="num")pave(ex); if(ex.t==="tiles")lignes(ex,w);
    insecables(w); if(ex.t==="match")paires(w);
    /* trop haut pour l ecran : le personnage redevient un buste */
    if(bu&&deborde(w)){ bu.classList.remove("l-corps"); bu.classList.add("l-min"); const p=q1(".l-pe",bu); if(p)p.innerHTML=DUO.dessin("calme"); }
    w.classList.remove("l-long"); if(ex.t==="num"&&deborde(w))w.classList.add("l-long");
    w.classList.toggle("l-fixe",!deborde(w)); }
  const __rq=renderQ; window.renderQ=function(ex){ range(); const r=__rq.apply(this,arguments); if(typeof L!=="undefined"&&L&&ex)try{ monte(ex); }catch(e){ if(window.console)console.error("duo",e); } return r; };

  /* ---------------- 2. CALCUL : le pave ancre en bas, l indice derriere l ampoule ---------------- */
  const AMP='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17c0-2-3-3.500-3-7.500a6 6 0 0 1 12 0c0 4-3 5.500-3 7.500zM9.500 20.500h5M12 13v-3"/></svg>';
  function pave(ex){ const cb=$i("checkbar"), b=$i("btn-check"), p=$i("arc-pad"), i=$i("numin"); if(!cb||!p||tele())return;
    const t=qa("button",p), ch=t.filter(x=>/^\d$/.test(x.textContent)).sort((a,z)=>(+a.textContent||10)-(+z.textContent||10)), del=q1(".fn",p), vi=t.find(x=>x.textContent===","); ch.slice(0,9).concat([vi,ch[9],del]).forEach(x=>x&&p.appendChild(x));
    cb.appendChild(p); cb.classList.add("l-pad"); if(i&&ex.un)i.placeholder="Ta réponse en "+String(ex.un).trim();
    /* la prise de focus ne doit pas cacher l enonce, et la saisie reste toujours visible */
    if(i){ const w=$i("qwrap"); i.addEventListener("focus",()=>{ if(!i.value)w.scrollTop=0; setTimeout(()=>{ if(!i.value)w.scrollTop=0; },0); },{once:true}); i.addEventListener("input",()=>{ const d=boite(i).bottom+10-boite(w).bottom; if(d>0)w.scrollTop+=d; }); }
    if(ex.h){ const m=q1("#qwrap>.muted"); if(m)m.classList.add("l-hide"); const a=document.createElement("button"); a.type="button"; a.className="l-bulb"; a.setAttribute("aria-label","Voir l'indice"); a.innerHTML=AMP; cb.insertBefore(a,b); cb.classList.add("l-amp");
      a.onclick=()=>{ const o=q1(".l-ind",cb); sfx("click"); if(o){ o.remove(); return; } const d=el("l-ind",`<b>Indice</b>${esc(ex.h)}`,cb); d.setAttribute("role","status"); }; } }

  /* ---------------- 3. LA REGLE GRADUEE ---------------- */
  const fr=v=>{ const s=String(+(+v).toFixed(6)).split("."), n=s[0].replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f"); return n+(s[1]?","+s[1]:""); };
  function regle(ex){ const box=q1("#qwrap .sliderbox"), r=q1(".sld",box||document); if(!box||!r||tele())return; const mn=+r.min, mx=+r.max, st=+r.step||1, e=mx-mn;
    const rond=x=>Math.abs(x-Math.round(x))<1e-6, n=[4,5,3,6,2].find(k=>rond(e/k/st))||4, tk=Array.from({length:n+1},(_,i)=>+(mn+Math.round(e*i/n/st)*st).toFixed(6)), pc=v=>(v-mn)/(e||1)*100;
    box.classList.add("l-reg"); r.insertAdjacentHTML("beforebegin",`<div class="g-z"><div class="g-l"><i class="g-f"></i>${tk.map(v=>`<span class="g-t" data-v="${v}" style="left:${pc(v)}%"><em>${fr(v)}</em></span>`).join("")}<svg class="g-c" viewBox="0 0 42 46" width="42" height="46" aria-hidden="true"><path d="M21 1.500c1.500 0 3 .6 4.200 1.800l12.600 12c1.400 1.300 2.200 3.100 2.200 5V38c0 3.500-2.500 6-6 6H8c-3.500 0-6-2.500-6-6V20.300c0-1.900.8-3.700 2.200-5l12.600-12C18 2.100 19.500 1.500 21 1.500z" fill="var(--g2)"/><path d="M21 1.500c1.500 0 3 .6 4.200 1.800l12.600 12c1.400 1.300 2.200 3.100 2.200 5V34c0 3.500-2.500 6-6 6H8c-3.500 0-6-2.500-6-6V20.300c0-1.900.8-3.700 2.200-5l12.600-12C18 2.100 19.500 1.500 21 1.500z" fill="var(--g1)"/></svg></div></div>`);
    const z=q1(".g-z",box), l=q1(".g-l",box); let av=null;
    const peint=()=>{ const v=+r.value; l.style.setProperty("--p",pc(v)+"%"); qa(".g-t",l).forEach(t=>t.classList.toggle("on",Math.abs(+t.dataset.v-v)<1e-9)); if(av!==null&&av!==v&&typeof buzz==="function")buzz(4); av=v; };
    r.addEventListener("input",peint); peint();
    const va=x=>{ const b=l.getBoundingClientRect(); if(!b.width)return; const v=mn+Math.round(Math.max(0,Math.min(1,(x-b.left)/b.width))*e/st)*st, s=String(+Math.min(mx,v).toFixed(6)); if(+s!==+r.value||$i("btn-check").disabled){ r.value=s; r.dispatchEvent(new Event("input",{bubbles:true})); } };
    let id=null; z.addEventListener("pointerdown",ev=>{ if(A.done)return; id=ev.pointerId; z.classList.add("tient"); try{ z.setPointerCapture(id); }catch(x){} va(ev.clientX); }); z.addEventListener("pointermove",ev=>{ if(ev.pointerId===id&&!A.done)va(ev.clientX); });
    ["pointerup","pointercancel"].forEach(t=>z.addEventListener(t,()=>{ id=null; z.classList.remove("tient"); })); }
  function regleFin(ex,ok){ const l=q1("#qwrap .g-l"), r=q1("#qwrap .sld"); if(!l||!r)return; l.classList.add(ok?"juste":"faux"); if(+r.value!==+ex.a){ const p=(ex.a-r.min)/((r.max-r.min)||1)*100; l.insertAdjacentHTML("beforeend",`<i class="g-ok" style="left:${Math.max(0,Math.min(100,p))}%"></i>`); } }

  /* ---------------- 4. LES MOTS : lignes, vol, trous ---------------- */
  function lignes(ex,w){ const t=$i("tgt"); if(!t)return; const l=ex.a.reduce((n,m)=>n+String(m).length*9+38,0), larg=t.clientWidth||340; t.style.setProperty("--nl",Math.max(2,Math.min(4,Math.ceil(l/larg*1.08)))); t.classList.toggle("haut",qa("#bank .tile",w).some(b=>b.offsetHeight>52)); }
  let VOL=null, TIRE=null;
  const boite=e=>e&&e.getBoundingClientRect();
  function vole(e,de,ms){ if(!e||!de||tele())return; const a=boite(e), x=de.left-a.left, y=de.top-a.top; if(!a.width||Math.abs(x)+Math.abs(y)<1)return; e.style.zIndex=4; const n=anime(e,[{transform:`translate(${x}px,${y}px)`},{transform:"none"}],{duration:ms||210,easing:OUT}); const f=()=>{ e.style.zIndex=""; }; if(n)n.onfinish=n.oncancel=f; else f(); }
  const __dt=drawTiles; window.drawTiles=function(){ const t=$i("tgt"), av={}; if(t&&enLecon())qa("[data-k]",t).forEach(c=>{ av[c.dataset.k]=boite(c); }); __dt.apply(this,arguments); if(!t||!enLecon())return;
    qa(":scope>*",t).forEach((c,i)=>{ const x=A.tiles[i]; if(!x)return; c.dataset.k=x.k; if(A.ex.t==="eq"&&/^[-+x*\/=()^]$/.test(x.w))c.classList.add("op"); if(TIRE&&TIRE.k===x.k)c.classList.add("l-trou"); else vole(c,av[x.k]||(VOL&&VOL.k===x.k?VOL.r:null)); }); };
  const __ta=tileAdd; window.tileAdd=function(k){ const b=$i("tk"+k); if(b&&!b.classList.contains("used"))VOL={k,r:boite(b)}; if(!TIRE&&enLecon()&&!A.done)sfx("click"); __ta.apply(this,arguments); VOL=null; };
  const __td=tileDel; window.tileDel=function(i){ const x=A.tiles[i], c=q1(`#tgt [data-k="${x?x.k:""}"]`), r=boite(c), done=A.done; __td.apply(this,arguments); if(!x||done)return; if(!TIRE){ sfx("click"); vole($i("tk"+x.k),r); } };

  /* ---------------- 5. GLISSER-DEPOSER ----------------
     Une copie suit le doigt, un trou marque la place, la liste se reorganise en direct.
     Souris, poignee ou page fixe : la prise est immediate. Page qui defile : appui bref. */
  function prends(e,src,o){ if(TIRE)return; const id=e.pointerId, x0=e.clientX, y0=e.clientY; let g=null, r0=null, x=x0, y=y0, T=0, roule=0; const w=$i("qwrap");
    const depart=()=>{ if(g||!src.isConnected)return; r0=boite(src); g=src.cloneNode(true); g.removeAttribute("id"); qa("[id]",g).forEach(n=>n.removeAttribute("id")); g.classList.add("l-vol"); g.setAttribute("aria-hidden","true"); Object.assign(g.style,{left:r0.left+"px",top:r0.top+"px",width:r0.width+"px",height:r0.height+"px"}); w.appendChild(g);
      const f=boite(g); if(f.width&&(Math.abs(f.left-r0.left)>1||Math.abs(f.top-r0.top)>1)){ g.style.left=2*r0.left-f.left+"px"; g.style.top=2*r0.top-f.top+"px"; }
      TIRE=o; o.debut(); document.body.classList.add("l-tire"); sfx("click"); if(typeof buzz==="function")buzz(12); roule=setInterval(bord,16); suit(); };
    const suit=()=>{ if(!g)return; g.style.transform=`translate(${x-x0}px,${y-y0}px) scale(1.03)`; o.sur(x,y,r0.top+y-y0,r0.left+x-x0); };
    const bord=()=>{ const b=boite(w), v=y<b.top+56?-1:y>b.bottom-56?1:0; if(v&&w.scrollHeight>w.clientHeight){ const a=w.scrollTop; w.scrollTop+=v*7; if(w.scrollTop!==a)o.sur(x,y,r0.top+y-y0,r0.left+x-x0); } };
    const bouge=ev=>{ if(ev.pointerId!==id)return; x=ev.clientX; y=ev.clientY; const d=Math.hypot(x-x0,y-y0); if(!g){ if(o.attend){ if(d>9)fin(); return; } if(d<5)return; depart(); } else suit(); };
    const bloque=ev=>{ if(g&&ev.cancelable)ev.preventDefault(); };
    const fin=ev=>{ if(ev&&ev.pointerId!==id)return; clearTimeout(T); clearInterval(roule); window.removeEventListener("pointermove",bouge); window.removeEventListener("pointerup",fin); window.removeEventListener("pointercancel",fin); window.removeEventListener("touchmove",bloque);
      if(!g)return; const c=o.cible(), z=g, a=boite(z), clic=k=>{ k.stopPropagation(); k.preventDefault(); }; window.addEventListener("click",clic,true); setTimeout(()=>window.removeEventListener("click",clic,true),60);
      const pose=()=>{ z.remove(); if(TIRE===o)TIRE=null; document.body.classList.remove("l-tire"); qa(".l-trou",w).forEach(n=>n.classList.remove("l-trou")); o.fin(); }; g=null; sfx("click");
      const b=boite(c), n=b&&b.width?anime(z,[{transform:z.style.transform},{transform:`translate(${b.left-r0.left}px,${b.top-r0.top}px)`}],{duration:150,easing:OUT,fill:"forwards"}):null; if(n){ let f=0; const p=()=>{ if(f)return; f=1; pose(); }; n.onfinish=p; setTimeout(p,260); } else pose(); };
    window.addEventListener("pointermove",bouge); window.addEventListener("pointerup",fin); window.addEventListener("pointercancel",fin); window.addEventListener("touchmove",bloque,{passive:false}); if(o.attend)T=setTimeout(depart,190); }

  /* --- remettre dans l ordre --- */
  const POI='<span class="l-poi" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 8.500h16M4 15.500h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></span>';
  const __do=drawOrder; window.drawOrder=function(){ const o=$i("olist"), av={}; if(o)qa(".orow",o).forEach(r=>{ if(r.dataset.o)av[r.dataset.o]=boite(r); }); const f=document.activeElement&&o&&o.contains(document.activeElement)?document.activeElement.closest(".orow"):null, fo=f&&f.dataset.o;
    __do.apply(this,arguments); if(!o||!enLecon())return; o.classList.add("l-ord");
    qa(".orow",o).forEach((r,p)=>{ const oi=A.order[p], c=q1(".choice",r); r.dataset.o=oi; r.insertAdjacentHTML("beforeend",POI); qa(".oarr button",r).forEach((b,i)=>{ b.tabIndex=-1; b.setAttribute("aria-label",i?"Descendre":"Monter"); }); c.type="button"; c.setAttribute("aria-label",`Position ${p+1} : ${A.ex.it[oi]}. Flèches haut et bas pour déplacer.`);
      if(TIRE&&TIRE.oi===oi)r.classList.add("l-trou"); else if(av[oi]){ const d=av[oi].top-boite(r).top; if(Math.abs(d)>1)anime(r,[{transform:`translateY(${d}px)`},{transform:"none"}],{duration:190,easing:OUT}); } if(fo===String(oi))c.focus({preventScroll:true}); }); };
  function tireLigne(e,row,attend){ const oi=+row.dataset.o, o=$i("olist"), lg=()=>q1(`.orow[data-o="${oi}"]`,o), H=qa(".orow",o).map(r=>[+r.dataset.o,r.offsetHeight]), m=qa(".orow",o), ec=m[1]?m[1].offsetTop-m[0].offsetTop-m[0].offsetHeight:10, h=Object.fromEntries(H);
    prends(e,row,{oi,attend,debut(){ const r=lg(); if(r)r.classList.add("l-trou"); },
      sur(x,y,haut){ const p=A.order.indexOf(oi), t0=boite(o).top, autres=A.order.filter(k=>k!==oi); let c=t0, n=0; for(const k of autres){ if(haut>c+(h[k]+ec)/2)n++; else break; c+=h[k]+ec; } if(n===p)return; autres.splice(n,0,oi); A.order.splice(0,A.order.length,...autres); window.drawOrder(); if(typeof buzz==="function")buzz(6); },
      cible:lg,fin(){ window.drawOrder(); } }); }
  /* --- deplacer un mot --- */
  function tireMot(e,b){ const t=$i("tgt"), dans=t.contains(b), k=dans?+b.dataset.k:+String(b.id).slice(2); if(!isFinite(k)||(!dans&&b.classList.contains("used")))return; const ou=()=>A.tiles.findIndex(m=>m.k===k), chip=()=>q1(`[data-k="${k}"]`,t), bk=$i("tk"+k);
    prends(e,b,{k,debut(){ const c=chip(); (c||bk).classList.add("l-trou"); },
      sur(x,y){ const z=boite(t), ici=y>z.top-34&&y<z.bottom+16; let i=ou(); if(!ici){ if(i>=0){ window.tileDel(i); bk.classList.add("l-trou"); } return; } if(i<0){ bk.classList.remove("l-trou"); window.tileAdd(k); i=ou(); }
        let n=0; qa("[data-k]",t).forEach(c=>{ if(+c.dataset.k===k)return; const l=z.left+c.offsetLeft-t.offsetLeft, h=z.top+c.offsetTop-t.offsetTop; if(y>h+c.offsetHeight+6||(y>=h-6&&x>l+c.offsetWidth/2))n++; }); if(n!==i){ const m=A.tiles.splice(i,1)[0]; A.tiles.splice(n,0,m); window.drawTiles(); } },
      cible:()=>chip()||bk,fin(){ window.drawTiles(); } }); }
  document.addEventListener("pointerdown",e=>{ if(!enLecon()||A.done||e.button||!e.isPrimary||tele()||!e.target.closest)return; const w=e.target.closest("#qwrap"); if(!w)return;
    const fixe=w.classList.contains("l-fixe")||e.pointerType==="mouse", row=e.target.closest(".orow"), mot=e.target.closest("#tgt>*,#bank>*");
    if(row&&A.ex.t==="order")tireLigne(e,row,!(fixe||e.target.closest(".l-poi"))); else if(mot&&/^(tiles|eq)$/.test(A.ex.t)&&(fixe||mot.closest("#tgt")))tireMot(e,mot); });
  document.addEventListener("keydown",e=>{ if(!enLecon()||A.done||A.ex.t!=="order"||(e.key!=="ArrowUp"&&e.key!=="ArrowDown"))return; const r=e.target.closest&&e.target.closest("#olist .orow"); if(!r)return; e.preventDefault(); moveO(A.order.indexOf(+r.dataset.o),e.key==="ArrowUp"?-1:1); });
  document.addEventListener("contextmenu",e=>{ if(e.target.closest&&e.target.closest("#olist,#tgt,#bank")&&enLecon())e.preventDefault(); });

  /* ---------------- 6. LA CORRECTION ---------------- */
  const court=()=>{ const l=S.settings&&S.settings.look; return !tele()&&!(l&&l.expl==="toujours"); };
  const __dc=doCheck; window.doCheck=function(){ const ex=enLecon()?A.ex:null; if(ex)fige(); __dc.apply(this,arguments); if(!ex||typeof L==="undefined"||!L||L.mode==="exam")return;
    try{ const cb=$i("checkbar"), ok=cb.classList.contains("good"), b=$i("btn-check"); if(!/good|bad/.test(cb.className))return;
      if(ex.t==="slider")regleFin(ex,ok); if(ok&&/^(tiles|eq)$/.test(ex.t))qa("#tgt>*").forEach((c,i)=>{ c.style.setProperty("--i",i); c.classList.add("juste"); });
      if(ex.t==="order")qa("#olist .orow").forEach((r,p)=>{ r.style.setProperty("--i",p); q1(".choice",r).classList.add(A.order[p]===p?"good":"bad"); });
      if(ok&&court()&&q1(".vw",cb)&&q1(".vw",cb).textContent.trim()){ cb.classList.add("l-comp"); const x=document.createElement("button"); x.type="button"; x.className="btn l-expl"; x.textContent="Explique ma réponse"; x.onclick=()=>duoExplique(); cb.insertBefore(x,b); }
      qa(".l-ecl .fum",les).forEach(x=>{ x.style.bottom=(cb.offsetHeight-6)+"px"; }); montre(cb);
      const f=b.onclick, cinq=ok&&L.combo>0&&L.combo%5===0, n0=L.queue.length; if(f&&!["calib","legend"].includes(L.mode)&&!L.pex)b.onclick=function(){ f.apply(this,arguments); if(typeof L==="undefined"||!L||L.idx>=L.queue.length||calme()||tele())return; const reprise=L.queue.length>n0;
        if(reprise)intermede("On reprend tes erreurs","Elles reviennent une dernière fois. Cette fois, tu les as.","m_k2"); else if(cinq)intermede(MOT[(L.combo/5-1)%MOT.length],"",L.combo%10?"m_k1":"m_k3",1); else if(ok&&!L.wrong&&L.idx===L.queue.length-2&&L.queue.length>5)intermede("Bien joué !","Attention, ça se complique...","m_d2"); };
    }catch(e){ if(window.console)console.error("duo",e); } };

  /* ---------------- 7. LES INTERMEDES ---------------- */
  const MOT=["Boum !","Prodigieux !","Inarrêtable !","Électrique !"];
  const FOU=`<svg class="i-f" viewBox="0 0 300 220" aria-hidden="true"><path d="M44 40 20 78l22 4-26 46 24 2-14 44"/><path d="m256 40 24 38-22 4 26 46-24 2 14 44"/><path d="m72 24-10 24 18 2-8 26"/><path d="m228 24 10 24-18 2 8 26"/></svg>`;
  function intermede(titre,sous,im,elec){ qa(".l-int").forEach(x=>x.remove()); const d=el("l-int"+(elec?" elec":""),`<div class="i-c"><div class="i-m">${elec?FOU:""}<img src="${pose(im)||pose("m_k0")}" alt=""></div><h2>${titre}</h2>${sous?`<p>${sous}</p>`:""}</div>`,les); d.setAttribute("role","status"); if(elec)sfx("combo");
    const x=()=>{ if(d.classList.contains("out"))return; d.classList.add("out"); setTimeout(()=>d.remove(),220); const w=$i("qwrap"); w.classList.remove("l-in"); w.offsetWidth; w.classList.add("l-in"); }; d.onclick=x; wait(x,elec?1300:1900); }
  window.addEventListener("keydown",e=>{ if(e.key!=="Enter"&&e.key!==" ")return; const d=q1(".l-int:not(.out)"); if(!d||DUO.fin)return; e.preventDefault(); e.stopPropagation(); if(!e.repeat)d.click(); },true);

  /* ---------------- 8. LA PAGE « EXPLIQUE MA REPONSE » ---------------- */
  const FL='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12H3.500M10.500 5l-7 7 7 7"/></svg>';
  const PO='<svg viewBox="0 0 24 24" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7.500 11v9H4.500A1.500 1.500 0 0 1 3 18.500v-6A1.500 1.500 0 0 1 4.500 11zM7.500 11l4-7.500c1.700 0 2.800 1.200 2.600 2.900L13.700 9.500h4.900a2 2 0 0 1 2 2.400l-1.300 6.500a2 2 0 0 1-2 1.600H7.500"/></svg>';
  function fiches(){ const cb=$i("checkbar"), ex=A.ex, o=[], vw=q1(".vw",cb), c=vw?vw.cloneNode(true):null, me=q1(".arc-memo span",cb), al=q1(".arc-alt",cb), GL=window.ARC_GLOSS||[], vu={};
    const rep=/^(mcq|fill|story)$/.test(ex.t)?ex.o[ex.a]:ex.t==="tf"?(ex.a?"Vrai":"Faux"):/^(tiles|eq)$/.test(ex.t)?ex.a.join(" "):ex.t==="num"?fr(ex.a)+(ex.un?" "+String(ex.un).trim():""):ex.t==="slider"?(ex.pre||"")+fr(ex.a)+(ex.un||""):"";
    if(c){ const sb=q1(".arc-solbox",c); if(sb)sb.remove(); o.push(["Pourquoi",(rep?`<p class="r">${esc(rep)}</p>`:"")+c.innerHTML]); }
    if(me)o.push(["Mémo",`<p>${me.innerHTML.replace(/^<b>[^<]*<\/b>\s*/,"")}</p>`]); if(al)o.push(["Autre façon",al.innerHTML]);
    qa("#qwrap .gterm,#checkbar .gterm").forEach(t=>{ const g=GL[+t.dataset.g]; if(!g||vu[t.dataset.g])return; vu[t.dataset.g]=1; o.push([t.textContent,`<p><b>${esc(t.textContent)}</b> : ${esc(g.d)}</p>${g.x?`<p class="x">Exemple : ${esc(g.x)}</p>`:""}`]); });
    return o.slice(0,8); }
  window.duoExplique=function(){ if(!enLecon()||!A.done||$i("l-page"))return; const l=fiches(); if(!l.length)return; sfx("click"); const src=A.ex._src||A.ex, avant=document.activeElement;
    const p=el("l-page",`<header><button type="button" class="p-r" aria-label="Retour">${FL}</button><h2>Explique ma réponse</h2></header><div class="p-ch" role="tablist">${l.map((c,i)=>`<button type="button" role="tab" class="${i?"":"on"}" aria-selected="${!i}">${esc(c[0])}</button>`).join("")}</div><div class="p-ca">${l.map((c,i)=>`<section aria-label="${esc(c[0])}"><div class="p-tx">${c[1]}</div><div class="p-po"><button type="button" class="non" aria-label="Pas clair : revoir cette question à la fin">${PO}</button><button type="button" aria-label="C'est clair">${PO}</button></div>${i?"":'<div class="p-sq"><i></i><i></i><i></i><i></i><i></i></div>'}</section>`).join("")}</div><div class="p-bas"><button type="button" class="btn blue">Continuer la leçon</button></div>`,les); p.id="l-page"; p.setAttribute("role","dialog"); p.setAttribute("aria-label","Explique ma réponse");
    const ch=qa(".p-ch button",p), ca=q1(".p-ca",p), sec=qa("section",ca); let man=0;
    const on=i=>ch.forEach((b,k)=>{ const o=k===i; if(o&&!b.classList.contains("on")&&b.parentNode.scrollTo)b.parentNode.scrollTo({left:b.offsetLeft-60,behavior:"smooth"}); b.classList.toggle("on",o); b.setAttribute("aria-selected",o); });
    ch.forEach((b,i)=>b.onclick=()=>{ sfx("click"); on(i); man=Date.now(); const x=sec[i].offsetLeft-sec[0].offsetLeft; if(ca.scrollTo)ca.scrollTo({left:x,behavior:calme()?"auto":"smooth"}); });
    ca.addEventListener("scroll",()=>{ if(Date.now()-man<600||!sec[1])return; const pas=sec[1].offsetLeft-sec[0].offsetLeft; if(pas)on(Math.min(sec.length-1,Math.round(ca.scrollLeft/pas))); },{passive:true});
    qa(".p-po button",p).forEach(b=>b.onclick=()=>{ const non=b.classList.contains("non"); sfx("click"); qa(".p-po button",p).forEach(x=>x.classList.toggle("on",x.classList.contains("non")===non)); const deja=L.repeat.findIndex(e=>e.i===src.i); if(non){ if(deja<0&&!["legend","calib"].includes(L.mode))L.repeat.push(src); toast("Cette question reviendra à la fin de la leçon."); } else if(deja>=0)L.repeat.splice(deja,1); });
    const ferme=()=>{ if(p.classList.contains("out"))return; p.classList.add("out"); p.removeAttribute("id"); setTimeout(()=>p.remove(),calme()?0:240); if(avant&&avant.isConnected&&avant.focus)avant.focus({preventScroll:true}); };
    q1(".p-r",p).onclick=()=>{ sfx("click"); ferme(); }; q1(".p-bas .btn",p).onclick=()=>{ ferme(); $i("btn-check").click(); }; p.ferme=ferme; if(calme())p.classList.add("pret"); else setTimeout(()=>p.classList.add("pret"),430); try{ q1(".p-bas .btn",p).focus({preventScroll:true}); }catch(e){} };
  window.addEventListener("keydown",e=>{ const p=$i("l-page"); if(!p||q1("#arc-gpop"))return; if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); p.ferme(); } else if(e.key==="Enter"){ e.stopPropagation(); } },true);

  /* ---------------- 9. QUITTER ---------------- */
  const quit=$i("ls-quit"), __qt=quit&&quit.onclick; if(__qt)quit.onclick=function(){ if(typeof L==="undefined"||!L||L.idx===0||L.pex||L.mode==="exam"||tele())return __qt.apply(this,arguments); sfx("click"); qa(".l-qt").forEach(x=>x.remove());
    const d=el("l-qt",`<div class="v"></div><div class="p" role="dialog" aria-label="Quitter la leçon"><img src="${pose("m_k7")||pose("m_k0")}" alt=""><h2>Si tu arrêtes, tu perdras tous les XP gagnés dans cette leçon !</h2><button type="button" class="btn blue">Continue d'apprendre</button><button type="button" class="q">Quitter</button></div>`,les);
    const x=()=>{ d.classList.add("out"); setTimeout(()=>d.remove(),calme()?0:220); }; q1(".v",d).onclick=x; q1(".btn",d).onclick=()=>{ sfx("click"); x(); }; q1(".q",d).onclick=()=>{ d.remove(); quitLesson(); }; q1(".btn",d).focus({preventScroll:true}); };
  window.addEventListener("keydown",e=>{ const d=q1(".l-qt:not(.out)"); if(!d)return; if(e.key==="Escape"){ e.preventDefault(); q1(".v",d).click(); } if(e.key==="Enter")e.stopPropagation(); },true);
  Object.assign(DUO,{intermede});
})();
