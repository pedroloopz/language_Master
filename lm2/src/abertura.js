/* ===================== v5.0: abertura — a vila na hora do dia, com música =====================
   O navegador só solta o som depois de um toque: por isso a tela pede um. A música segue baixinha em Hoje, abaixa quando
   há voz e para quando o estudo começa. Melodia original (src/musica.py, abertura). */
const abreToca=()=>!!document.getElementById("abre")||(TAB==="hoje"&&!P.running);
function abreApp(){ if(S.settings.abertura===false||document.getElementById("abre")) return; const l=L(), nv=VILA_N.filter(x=>firmes(l)>=x).length, s=streak(), cv=h("canvas",{class:"abre-cv",width:String(320*RK),height:String(180*RK)}); let foi=false;
  const o=h("div",{id:"abre",class:"abre",role:"button",tabindex:"0","aria-label":"Tocar para começar"},cv,h("div",{class:"abre-tit"},h("span",{class:"abre-jp",lang:"ja",text:"言葉の道"}),h("b",{text:"Language Master"}),h("span",{text:"日本語 · Deutsch"})),h("div",{class:"abre-pe"},s?h("span",{class:"abre-seq",text:"🔥 "+s+(s>1?" dias seguidos":" dia seguido")}):null,h("span",{class:"abre-toque",text:"Toque para começar"})));
  const vai=e=>{ if(foi) return; foi=true; e&&e.preventDefault&&e.preventDefault(); if(musLigada()) musInicia(l,"abertura"); tons([[784,0,.3],[1175,.09,.35],[1568,.18,.6]],.035,"sine"); o.classList.add("vai"); setTimeout(()=>o.remove(),REDUCED()?60:620); };
  o.addEventListener("click",vai); document.addEventListener("keydown",function k(e){ if(foi||!o.isConnected){ document.removeEventListener("keydown",k,true); return; } if(e.key==="Enter"||e.key===" "){ e.stopPropagation(); vai(e); } },true);
  document.body.append(o); rpgCena(cv,l,{reg:"vila_"+l,vila:Math.max(nv,1),luz:luzDaHora(),nevoa:.3,arma:rpgHeroi().i}); if(musLigada()) musInicia(l,"abertura"); }
