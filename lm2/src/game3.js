/* ===================== v2.3: áudio gravado, conhecimento vivo, motivação, efeitos ===================== */
/* ---- áudio gravado das palavras (pasta audio/; cai na voz do aparelho se não houver) ---- */
const AUDIO_TXT={};
function buildAudioIndex(){
  for(const l of ["ja","de"]) C[l].words.forEach(v=>{ const cr=v.catKey&&CAT_FIXM[l].get(v.catKey), mudou=cr&&cr.w!==v.catKey, f=(!mudou&&AUDIO_MAP[l+":"+(v.catKey||v.w)])||AUDIO_MAP[l+":"+v.w]||(v.art&&AUDIO_MAP[l+":"+v.art+" "+v.w])||AUDIO_MAP[l+":"+v.w.replace(/\s*\(sich\)/,"")]; if(f) AUDIO_TXT[l+"|"+sayW(v)]=f; });
  (DATA.n2||[]).forEach(a=>{ const f=AUDIO_MAP["ja:"+a[0]]; if(f){ AUDIO_TXT["ja|"+a[0]]=f; if(a[1]) AUDIO_TXT["ja|"+a[1]]=f; } });
  Object.values(DE_CAT.lists).forEach(lst=>lst.forEach(a=>{ const cr=CAT_FIXM.de.get(a[0]); if(cr===null||(cr&&cr.w!==a[0])) return; const f=AUDIO_MAP["de:"+a[0]]; if(f){ AUDIO_TXT["de|"+a[0]]=f; AUDIO_TXT["de|"+a[0].replace(/^(der|die|das)\s+/,"")]=f; } }));
  if(typeof W3D!=="undefined") W3D.forEach(env=>env.objs.forEach(o=>{ const fj=AUDIO_MAP["ja:"+o[1]], fd=AUDIO_MAP["de:"+o[3]]; if(fj){ AUDIO_TXT["ja|"+o[2]]=AUDIO_TXT["ja|"+o[2]]||fj; } if(fd) AUDIO_TXT["de|"+o[3]]=fd; }));
  (DE_DIAG||[]).forEach(a=>{ const w=a[0].replace(/^(der|die|das)\s+/,""); const f=AUDIO_MAP["de:"+w]; if(f){ AUDIO_TXT["de|"+a[0]]=f; AUDIO_TXT["de|"+w]=f; } });
}
let CLIP=null, CLIP_ID=0;
function clipFor(text,l){ return AUDIO_TXT[l+"|"+text]||null; }
/* Toca um clipe gravado. Cada chamada tem um número: chamada antiga não toca, não repete e não cai na voz
   do aparelho depois que outra começou (antes, um play() interrompido virava voz do aparelho por cima). */
function playClip(file,o,fallback,l){
  const my=++CLIP_ID, vivo=()=>my===CLIP_ID;
  const fb=()=>{ if(!vivo()) return; CLIP_ID++; try{ CLIP&&CLIP.pause(); }catch(e){} fallback(); };
  try{ if(!CLIP) CLIP=new Audio(); CLIP.pause(); CLIP.src=file; CLIP.playbackRate=Math.max(.6,Math.min(1.6,o.rate||(l&&typeof defaultRate==="function"?defaultRate(l):1)));
    let n=0; const times=o.times||1;
    CLIP.onended=()=>{ if(!vivo()) return; n++; o.onrep&&o.onrep(n);
      if(n<times) setTimeout(()=>{ if(!vivo()) return; try{ CLIP.currentTime=0; CLIP.play().catch(()=>{}); }catch(e){} },o.gap||1500); else o.onend&&o.onend(); };
    CLIP.onerror=()=>fb();
    o.onstart&&o.onstart(); const p=CLIP.play(); if(p&&p.catch) p.catch(e=>{ if(e&&e.name==="AbortError") return; fb(); });
  }catch(e){ fb(); }
}
function stopClip(){ CLIP_ID++; try{ CLIP&&CLIP.pause(); }catch(e){} }

/* ---- conhecimento vivo: diagnóstico + o que você aprende no app ---- */
const catKnown=k=>{ const c=S.catalog[k]; if(!c) return null; const st=catStats(k); return st.seen?{rate:st.rate,seen:st.seen,N:st.N}:null; };
function knowledge(){
  const learned=(l,lvl)=>C[l].words.filter(v=>v.lvl===lvl&&isKnown(v)).length;
  const n3q=C.ja.words.filter(v=>v.lvl==="N3"), n3known=1707+n3q.filter(isKnown).length;
  const n2=catKnown("n2"), n2N=catStats("n2").N; const n2k=Math.min(n2N,Math.round((n2?n2.rate*n2N:0))+learned("ja","N2"));
  const ja=[["N5",710,710],["N4",650,663],["N3",n3known,2078],["N2",n2k,n2N,!n2]];
  const de=["A1","A2","B1"].map(lv=>{ const c=catKnown("de"+lv), N=catStats("de"+lv).N; return [lv,Math.min(N,Math.round(c?c.rate*N:0)+learned("de",lv)),N,!c]; });
  return {ja,de,jaTotal:ja.reduce((a,x)=>a+x[1],0),deTotal:de.reduce((a,x)=>a+x[1],0)};
}
function knowledgeCard(compact){
  const k=knowledge(), row=(l,[lv,a,N,todo])=>h("div",{class:"meter"},h("span",{text:lv}),h("div",{class:"bar"},h("i",{class:"grow",style:`width:${100*a/N}%;background:${todo?"var(--line)":"var(--ok)"}`})),h("span",{class:"v",text:todo?"medir":Math.round(100*a/N)+"%"}));
  return h("div",{class:"card stack"},h("h3",{text:"Seu conhecimento (atualiza sozinho)"}),
    h("div",{class:"row"},h("span",{class:"chip s2",text:"日本語 ~"+fmt(k.jaTotal)+" palavras"}),h("span",{class:"chip",style:"background:var(--de-soft);color:var(--de)",text:"Deutsch ~"+fmt(k.deTotal)+" palavras"})),
    compact?null:h("div",{class:"small",style:"font-weight:700",text:"Japonês"}), ...(compact?[]:k.ja.map(x=>row("ja",x))),
    compact?null:h("div",{class:"small",style:"font-weight:700",text:"Alemão"}), ...(compact?[]:k.de.map(x=>row("de",x))),
    h("div",{class:"tiny muted",text:"Conta o seu diagnóstico + cada palavra que chega ao estágio 5 nas revisões. Onde diz “medir”, abra o Portão das Palavras, no Jogo."}));
}
/* nível do alemão a partir dos catálogos A1/A2/B1 */
function updateDeLevel(){
  const r=lv=>{ const c=catKnown("de"+lv); return c?c.rate:null; };
  const a1=r("A1"),a2=r("A2"),b1=r("B1"); if(a1==null&&a2==null&&b1==null) return;
  const voc=(b1||0)>=.8?7:(b1||0)>=.5?6:(a2||0)>=.8?5:(a2||0)>=.5?4:(a1||0)>=.8?3:2;
  S.skills.de.voc=Math.max(S.skills.de.voc,voc); S.skills.de.gram=Math.max(S.skills.de.gram,voc-1); S.skills.de.esc=Math.max(S.skills.de.esc,voc-1);
  S.deDiagDone=true; save();
}

/* ---- motivação ---- */
const MOTTO=[["ja","継続は力なり。","けいぞくは ちからなり。","A persistência é poder."],["de","Übung macht den Meister.","","A prática leva à perfeição."],
 ["ja","千里の道も一歩から。","せんりの みちも いっぽから。","Uma jornada de mil léguas começa com um passo."],["de","Aller Anfang ist schwer.","","Todo começo é difícil."],
 ["ja","七転び八起き。","ななころび やおき。","Caia sete vezes, levante-se oito."],["de","Steter Tropfen höhlt den Stein.","","Água mole em pedra dura tanto bate até que fura."],
 ["ja","塵も積もれば山となる。","ちりも つもれば やまと なる。","Poeira acumulada vira montanha."],["de","Wer rastet, der rostet.","","Quem para, enferruja."],
 ["ja","石の上にも三年。","いしの うえにも さんねん。","Três anos em cima da pedra (a paciência vence)."],["de","Ohne Fleiß kein Preis.","","Sem esforço, não há prêmio."]];
const CHEER=["Mais um dia na conta. É assim que se chega no N2. 🔥","Feito! O seu eu de amanhã agradece.","Pequeno todo dia vence grande de vez em quando.","Cada acerto de hoje é uma palavra que fica.","Constância > intensidade. Você está provando isso.","Hoje você ficou um pouco mais fluente do que ontem."];
function mottoCard(){ const m=MOTTO[dayDiff("2026-01-01",TODAY())%MOTTO.length], l=m[0];
  return h("div",{class:"card motto"},h("div",{class:"line",style:"grid-template-columns:auto 1fr auto"},audioBtn(m[1],l),h("div",{},h("div",{class:"eyebrow",text:"🦊 Kitsu · frase do dia"}),h("div",{lang:l,style:"font-family:var(--display);font-size:1.3rem;font-weight:800",text:m[1]}),m[2]?h("div",{class:"kana",text:m[2]}):null,h("div",{class:"pt small",text:m[3]})),kitsu(64))); }

/* ---- efeitos: confete, som curto, pulso (sem exagero; respeita "reduzir movimento") ---- */
const REDUCED=()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };
function confetti(n){
  if(REDUCED()) return; n=n||70; const cv=h("canvas",{style:"position:fixed;inset:0;pointer-events:none;z-index:90"}); document.body.append(cv);
  const x=cv.getContext("2d"); if(!x){ cv.remove(); return; } const W=cv.width=innerWidth, H=cv.height=innerHeight;
  const cols=["#BE3A22","#E0AA4A","#2F6E3B","#2456A6","#F07BB0","#4ff0ff"];
  const ps=Array.from({length:n},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*9,vy:-Math.random()*9-3,r:Math.random()*6+3,c:cols[Math.floor(Math.random()*cols.length)],a:Math.random()*6,va:(Math.random()-.5)*.3}));
  let t=0; const step=()=>{ x.clearRect(0,0,W,H); ps.forEach(p=>{ p.vy+=.25; p.x+=p.vx; p.y+=p.vy; p.a+=p.va; x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.fillStyle=p.c; x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2); x.restore(); }); if(++t<110) requestAnimationFrame(step); else cv.remove(); };
  requestAnimationFrame(step);
}
let ACX=null;
function chime(good,combo){ if(!S.settings.sounds) return; try{ ACX=ACX||new (window.AudioContext||window.webkitAudioContext)(); const t=ACX.currentTime;
  const k=good?Math.pow(2,Math.min(12,Math.max(0,(combo||1)-1))/12):1; const notes=good?[880*k,1320*k]:[300]; notes.forEach((f,i)=>{ const o=ACX.createOscillator(), g=ACX.createGain(); o.type="sine"; o.frequency.value=f; g.gain.setValueAtTime(0,t+i*.07); g.gain.linearRampToValueAtTime(good?.06:.04,t+i*.07+.01); g.gain.exponentialRampToValueAtTime(.0001,t+i*.07+.18); o.connect(g).connect(ACX.destination); o.start(t+i*.07); o.stop(t+i*.07+.2); }); }catch(e){} }
function pulse(el){ if(!el||REDUCED()) return; el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }

/* ---- teste de vozes ---- */
function voiceCard(){
  const n=Object.keys(AUDIO_MAP).length, st=(l)=>{ const v=voiceFor(l); return v?"✓ "+v.name:(VOICES.length?"✕ sem voz instalada":"carregando…"); };
  return h("div",{class:"card stack"},h("h3",{text:"Áudio e vozes"}),
    h("p",{class:"small",text:Object.keys(AUDIO_TXT).length+" gravações: palavras (muitas de falantes nativos), frases, trechos e falas do jogo. As frases alternam vozes de homem e de mulher. A voz do aparelho só entra no que ainda não foi gravado."}),
    h("div",{class:"row"},h("span",{class:"small",style:"min-width:6em",text:"日本語"}),h("span",{class:"small muted",text:st("ja")}),h("span",{class:"spacer"}),h("button",{class:"btn small",text:"▶ Testar frase",onclick:()=>speak("今日も一緒に日本語を勉強しましょう。","ja")}),h("button",{class:"btn small",text:"▶ Palavra gravada",onclick:()=>{ const v=C.ja.words.find(x=>clipFor(sayW(x),"ja")); v?speak(sayW(v),"ja"):toast("Sem áudio gravado"); }})),
    h("div",{class:"row"},h("span",{class:"small",style:"min-width:6em",text:"Deutsch"}),h("span",{class:"small muted",text:st("de")}),h("span",{class:"spacer"}),h("button",{class:"btn small",text:"▶ Testar frase",onclick:()=>speak("Heute lernen wir zusammen Deutsch.","de")}),h("button",{class:"btn small",text:"▶ Palavra gravada",onclick:()=>{ const v=C.de.words.find(x=>clipFor(sayW(x),"de")); v?speak(sayW(v),"de"):toast("Sem áudio gravado"); }})),
    h("label",{class:"row small"},h("input",{type:"checkbox",checked:S.settings.sounds,onchange:e=>{ S.settings.sounds=e.target.checked; save(); }}),"Sons curtos de acerto"),
    h("label",{class:"row small"},h("input",{type:"checkbox",checked:S.settings.abertura!==false,onchange:e=>{ S.settings.abertura=e.target.checked; save(); }}),"Tela de abertura com música"),
    h("details",{},h("summary",{class:"small",text:"Créditos dos áudios"}),h("p",{class:"tiny muted",text:"Áudio nativo: Wikimedia Commons (Wiktionary, Lingua Libre), licenças CC BY / CC BY-SA / CC0 — lista completa em audio/CREDITOS.md no repositório. Voz sintética em japonês: VOICEVOX:四国めたん, VOICEVOX:玄野武宏, VOICEVOX:九州そら, VOICEVOX:春日部つむぎ, VOICEVOX:ずんだもん. Voz sintética em alemão: Supertonic 3 (Supertone Inc., Open RAIL-M). Música do jogo: arranjos próprios, “Sakura Sakura” (tradicional) e o Minueto em sol de Petzold, em domínio público, tocados com o banco de sons FluidR3 GM (MIT)."})));
}
