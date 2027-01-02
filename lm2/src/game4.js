/* ===================== v2.4: exemplos + áudio do catálogo, produção, backup, mascote, leitura, tema da noite ===================== */
/* ---- exemplos (Tatoeba com tradução em português; reserva: dicionário em inglês) e áudio das palavras do catálogo.
        Ficam em dados/ e carregam depois da abertura, para o app abrir rápido. ---- */
let EXTRA={ja:{},de:{}};
const FIX_EXM=new Map(FIX_EX.map(x=>[x[0],x]));
function exFor(l,key){ if(l==="de"){ const c=CAT_FIXM.de.get(key), f=FIX_EXM.get(c&&c.w!==key?c.w:key); if(f) return {ex:[f[1],"",f[2]],exEn:false}; } const e=EXTRA[l]&&EXTRA[l][key]; return e?{ex:[e[0],e[1]||"",e[2]],exEn:e[3]==="en"}:null; }
function applyExtra(){ let n=0;
  for(const l of ["ja","de"]) C[l].words.forEach(v=>{ if(v.ex) return; const e=exFor(l,v.catKey||"")||(v.art?exFor(l,v.art+" "+v.w):null)||exFor(l,v.w); if(e){ v.ex=e.ex; v.exEn=e.exEn; n++; } });
  return n; }
function loadExtra(){
  if(!/^https?:$/.test(location.protocol)) return;
  const get=f=>fetch("dados/"+f).then(r=>r.ok?r.json():null).catch(()=>null);
  Promise.all([get("exemplos.json"),get("audio.json"),get("audio-frases.json")]).then(([ex,au,af])=>{ if(ex&&ex.ja) EXTRA=ex; if(au) Object.assign(AUDIO_MAP,au); applyExtra(); buildAudioIndex(); if(af) Object.assign(AUDIO_TXT,af); });
}

/* ---- produção: dizer a palavra a partir do significado (reconhecimento de voz; sem microfone → escrever) ---- */
function vxSay(v,done){
  if(!SR||VOZ.sem) return vxType(v,done);
  const l=v.lang, card=h("div",{class:"card ex-card voz"}), res=h("div",{class:"stack"}), puro=v.w.replace(/\s*\(sich\)/,""), alvo=l==="ja"?[v.r,v.w]:[puro,(v.art?v.art+" ":"")+puro];
  let fim=false, tent=0, para=null; const vivo=h("div",{class:"voz-vivo small muted",lang:l,"aria-live":"polite"});
  const finish=(ok,heard,facil)=>{ if(fim) return; fim=true; addDay(l,{fala:1});
    grade(v,ok,{wrong:heard||"(nada)",right:l==="ja"?v.r:v.w,ponto:"dizer "+v.w,easy:ok&&facil}); if(ok) errHit(v); tally(l,"voc",ok,ok?8:1); speak(sayW(v),l); vivo.textContent="";
    res.innerHTML=""; res.append(feedback(ok,ok?"Certo":"Era: "+(l==="ja"?v.w+"（"+v.r+"）":(v.art?v.art+" ":"")+v.w),heard?h("div",{class:"small",text:"Ouvi: "+heard}):null,exampleBox(v)),contBtn(()=>done(ok),null,ok)); };
  const escreve=()=>{ if(!fim) card.replaceWith(vxType(v,done)); }, mic=h("button",{class:"btn primary wide voz-mic",type:"button",text:"🎙 Dizer"}), pronta=t=>{ para=null; mic.classList.remove("on"); mic.textContent=t; };
  mic.onclick=()=>{ if(para){ mic.textContent="Conferindo…"; para(); return; } mic.classList.add("on"); mic.textContent="🎙 Ouvindo…"; vivo.textContent=""; para=vozOuve(l,card,t=>vivo.textContent=t,r=>{ if(fim) return;
      if(!r.alts){ if(r.erro==="no-speech"||r.erro==="aborted"){ pronta("🎙 Dizer de novo"); vivo.textContent="Não ouvi nada."; return; } VOZ.sem=VOZ_MOTIVO[r.erro]||"O reconhecimento de voz falhou aqui."; toast(VOZ.sem+" Escreva a palavra."); escreve(); return; }
      const n=Math.max(...r.alts.flatMap(a=>alvo.map(t=>{ const x=vozNorm(l,a),y=vozNorm(l,t); return x?1-lev(x,y)/Math.max(x.length,y.length):0; }))); tent++; if(n>=.8){ finish(true,r.alts[0],tent===1); return; }
      pronta("🎙 Dizer de novo"); vivo.textContent="Ouvi: "+r.alts[0]; if(tent<2) return;
      /* o reconhecimento erra com palavra solta: quem decide é você, depois de ouvir */
      res.innerHTML=""; speak(sayW(v),l); res.append(h("div",{class:"center"},h("b",{lang:l,style:"font-size:1.3rem",text:(v.art?v.art+" ":"")+v.w}),v.r&&v.r!==v.w?h("span",{class:"kana",text:"（"+v.r+"）"}):null),h("div",{class:"eyebrow",text:"Foi isso que você disse?"}),h("div",{class:"opts voz-auto"},h("button",{class:"opt",type:"button",text:"Sim, o app ouviu mal",onclick:()=>finish(true,"",false)}),h("button",{class:"opt",type:"button",text:"Não, errei",onclick:()=>finish(false,r.alts[0])}))); }); };
  res.append(mic,h("div",{class:"row"},h("button",{class:"btn ghost small",type:"button",text:"Não lembro",onclick:()=>finish(false,"")}),h("button",{class:"btn ghost small",type:"button",text:"⌨ Escrever",onclick:escreve})));
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:"🎙 Produção"}),h("span",{text:"Diga a palavra em voz alta"})),
    h("div",{class:"prompt center"},h("b",{text:v.m})),v.lvl?h("div",{class:"small muted center",text:v.lvl+(v.mEn?" · significado em inglês":"")}):null,vivo,res);
  return card;
}
function producaoTreino(box){ const l=L();
  const pool=shuffle(C[l].words.filter(v=>{ const it=S.items[v.id]; return it&&it.st>=2; })).slice(0,10);
  if(pool.length<3){ box.append(h("div",{class:"card"},h("p",{text:"Aprenda pelo menos 3 palavras no pomodoro para liberar o treino de produção."}))); return; }
  box.append(h("div",{class:"card stack"},h("h3",{text:"Produção ✍️🎙"}),h("p",{class:"small",text:"Você vê o significado e tira a palavra da memória: escrevendo ou falando. É o treino que mais aproxima do uso real."})));
  const run=h("div",{class:"stack"}); box.append(run);
  runSeq(run,pool.map((v,i)=>d=>(i%2?vxSay(v,d):vxType(v,d))),r=>run.append(h("div",{class:"card"},h("p",{text:"Produção: "+r.ok+" de "+(r.ok+r.no)+" certas."}),h("button",{class:"btn",text:"Mais 10",onclick:()=>{ box.innerHTML=""; producaoTreino(box); }}))));
}

/* ---- backup: aviso em Hoje quando o automático parou; sem ele, lembrete semanal ---- */
function nvAvisoBox(){ return h("div",{id:"nvAviso"},backupCard()); }
const vaiAjustes=()=>{ progSeg="ajustes"; selectTab("progresso"); };
function backupCard(){
  const n=Object.keys(S.items||{}).length, c=nvCfg(), card=(tit,txt,...bts)=>h("div",{class:"card stack",style:"border-left:4px solid var(--accent)"},h("b",{text:tit}),h("div",{class:"small muted",text:txt}),h("div",{class:"row"},...bts));
  if(c){ const dia=c.ult?ymd(new Date(c.ult)):null; if(!c.erro||(/sem conexão/.test(c.erro)&&dia&&dayDiff(dia,TODAY())<2)) return null;
    return card("☁️ O backup automático parou","Motivo: "+c.erro+". "+(dia?"Último salvo em "+brDate(dia)+". ":"")+"Seu progresso continua neste aparelho.",
      h("button",{class:"btn primary small",text:"Tentar de novo",onclick:async()=>toast(await nvSalva(true)?"☁️ Salvo":"Ainda não salvou")}),h("button",{class:"btn small",text:/chave/.test(c.erro)?"Trocar a chave":"Ver backup",onclick:vaiAjustes})); }
  if(n<5) return null;
  const dias=S.lastBackup?dayDiff(S.lastBackup,TODAY()):999; if(dias<7) return null;
  return card("💾 "+(S.lastBackup?"Faz "+dias+" dias sem backup":"Você ainda não fez backup"),"Seu progresso fica só neste aparelho.",
    h("button",{class:"btn primary small",text:"Ligar o automático",onclick:vaiAjustes}),h("button",{class:"btn small",text:"⬇ Baixar agora",onclick:e=>{ exportBackup(); e.target.closest(".card").remove(); }}));
}
function persistStorage(){ try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist(); }catch(e){} }

/* ---- Kitsu: mascote original (raposa de papel), só SVG ---- */
function kitsu(sz){ sz=sz||56; const s=document.createElementNS("http://www.w3.org/2000/svg","svg");
  s.setAttribute("viewBox","0 0 100 100"); s.setAttribute("width",sz); s.setAttribute("height",sz); s.setAttribute("aria-hidden","true"); s.classList.add("kitsu");
  s.innerHTML='<path d="M14 12 L38 34 L22 46 Z" fill="#E8833A"/><path d="M86 12 L62 34 L78 46 Z" fill="#E8833A"/><path d="M19 20 L32 34 L24 40 Z" fill="#FFD9C2"/><path d="M81 20 L68 34 L76 40 Z" fill="#FFD9C2"/>'
   +'<path d="M50 30 C74 30 88 46 86 60 C84 74 66 88 50 90 C34 88 16 74 14 60 C12 46 26 30 50 30 Z" fill="#E8833A"/>'
   +'<path d="M50 56 C62 56 74 64 74 72 C70 82 60 88 50 89 C40 88 30 82 26 72 C26 64 38 56 50 56 Z" fill="#FFF6EE"/>'
   +'<path d="M30 56 Q36 51 42 56" stroke="#2A1F2F" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M58 56 Q64 51 70 56" stroke="#2A1F2F" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
   +'<ellipse cx="50" cy="68" rx="4.5" ry="3.2" fill="#2A1F2F"/><path d="M45 74 Q50 78 55 74" stroke="#2A1F2F" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
   +'<circle cx="27" cy="66" r="4" fill="#F59BB0" opacity=".7"/><circle cx="73" cy="66" r="4" fill="#F59BB0" opacity=".7"/><path d="M44 36 L50 44 L56 36" stroke="#C8262C" stroke-width="3" fill="none" stroke-linecap="round"/>';
  return s; }

/* ---- leitura (kana/furigana): mostrar sempre ou esconder com toque para ver ---- */
function applyKana(){ document.body.classList.toggle("nokana",S.settings.kana===false); }
document.addEventListener("click",e=>{ const k=e.target.closest&&e.target.closest(".kana"); if(k&&document.body.classList.contains("nokana")) k.classList.toggle("show"); });

/* ---- tema da noite: escuro das 19h às 6h ---- */
const isNight=()=>{ const hr=new Date().getHours(); return hr>=19||hr<6; };
