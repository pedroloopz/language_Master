/* ===================== exercícios ===================== */
let SESS=null; // sessão do pomodoro em andamento
function newSess(l,plan){ SESS={lang:l,plan,ok:0,no:0,xp:0,newWords:[],errs:[],sh:0,notes:[],skill:{esc:[0,0],voc:[0,0],gram:[0,0],fala:[0,0]},start:Date.now()}; }
let COMBO=0;
function tally(l,skill,ok,xp){
  COMBO=ok?COMBO+1:0; const bonus=(ok&&REV_BONUS)?3:0; REV_BONUS=false;
  xp=((xp!=null?xp:(ok?5:1))+bonus+(COMBO>=5?2:0))*(typeof evMult==="function"?evMult(skill):1);
  addDay(l,{[ok?"ok":"no"]:1, xp}); try{ xpFly(xp,COMBO); chime(ok,COMBO); vibra(ok); if(ok&&COMBO>=5&&COMBO%5===0) marcoCombo(COMBO); }catch(e){}
  if(SESS&&SESS.lang===l){ SESS[ok?"ok":"no"]++; SESS.xp+=xp; SESS.skill[skill][ok?0:1]++; }
  const b=S.evalBuf[l]||(S.evalBuf[l]={esc:[0,0],voc:[0,0],gram:[0,0],fala:[0,0],notes:[]});
  b[skill][ok?0:1]++;
}
/* sequência de passos: cada passo é (done)=>elemento; done(ok) avança */
function runSeq(box,steps,onDone,o){
  o=o||{}; let i=0; const r={ok:0,no:0}; const q=[...steps];
  const bar=h("div",{class:"timerline",style:"height:4px"},h("i",{style:"width:0%"}));
  const slot=h("div",{class:"stack"}); box.append(bar,slot);
  const next=()=>{
    if(i>=q.length||(i>0&&o.blocoTempo!==false&&typeof P!=="undefined"&&P.running&&P.wantNext&&!o.ateOFim)){ bar.remove(); slot.remove(); onDone&&onDone(r); return; }
    bar.firstChild.style.width=(100*i/q.length)+"%";
    slot.innerHTML=""; const st=q[i];
    const el=st(ok=>{ r[ok?"ok":"no"]++; if(!ok && o.requeue && !st.requeued && q.length<steps.length*2){ const c=st; c.requeued=true; q.push(c); } i++; next(); });
    slot.append(el); if(!o.noScroll) try{ slot.scrollIntoView({block:"nearest"}); }catch(e){}
  };
  next();
}
const contBtn=(fn,label,auto)=>{ let feito=false; const go=()=>{ if(feito) return; feito=true; b.disabled=true; fn(); };
  const b=h("button",{class:"btn primary wide"+(auto?" auto":""),type:"button",text:label||"Continuar",onclick:go});
  if(auto&&S.settings.autoNext!==false) quandoAudioAcabar(()=>{ if(feito||!document.body.contains(b)) return; b.classList.add("enchendo"); setTimeout(()=>{ if(document.body.contains(b)) go(); },900); });
  return b; };
function mcBlock(opts,correctIdx,onPick,o){
  o=o||{}; const grid=h("div",{class:"opts"}); let done=false;
  shuffle(opts.map((_,i)=>i)).forEach((i,k)=>{
    const b=h("button",{class:"opt",type:"button","data-k":String(k+1),lang:o.lang||null,text:opts[i]});
    b.onclick=()=>{ if(done) return; done=true; const ok=i===correctIdx;
      grid.querySelectorAll("button").forEach(x=>x.disabled=true); b.classList.add(ok?"right":"wrong");
      if(!ok) [...grid.children].find(x=>x.textContent===opts[correctIdx]).classList.add("right");
      onPick(ok,opts[i]); };
    grid.append(b);
  });
  grid.timeout=()=>{ if(done) return; done=true; grid.querySelectorAll("button").forEach(x=>x.disabled=true); [...grid.children].find(x=>x.textContent===opts[correctIdx]).classList.add("right"); onPick(false,"(sem resposta)"); };
  return grid;
}
function timerBar(ms,onEnd){ const i=h("i"); const el=h("div",{class:"timerline"},i); const t0=performance.now(); let stop=false, visto=false;
  const tick=()=>{ if(stop) return; if(el.isConnected) visto=true; else if(visto) return; /* saiu da tela: não responde sozinha depois */ const r=1-(performance.now()-t0)/ms; i.style.width=Math.max(0,r*100)+"%"; if(r<=0){ stop=true; onEnd(); } else requestAnimationFrame(tick); };
  requestAnimationFrame(tick); el.stop=()=>stop=true; return el; }
function distractors(l,v,field,n){ const pool=shuffle(C[l].words.filter(x=>x!==v && x[field] && x[field]!==v[field] && (field!=="m"||!!x.mEn===!!v.mEn))); const out=[]; for(const x of pool){ if(!out.includes(x[field])) out.push(x[field]); if(out.length>=n) break; } return out; }
function wordHead(v){
  const l=v.lang;
  return h("div",{class:"prompt center"},
    h("div",{class:"row",style:"justify-content:center"}, l==="de"&&v.art?h("span",{class:"art art-"+v.art,text:v.art}):null, h("span",{class:"word-big",lang:l,text:v.w})),
    l==="ja"&&v.r&&v.r!==v.w?h("div",{class:"kana",lang:"ja",text:v.r}):null);
}
const sayW=v=>v.lang==="ja"?(v.r||v.w):((v.art?v.art+" ":"")+v.w.replace(/\s*\(sich\)/,""));
function meaningLine(v){ return h("div",{},h("b",{text:v.m}), v.mEn?h("span",{class:"chip",style:"margin-left:6px",title:"Significado em inglês: peça o pacote com a tradução",text:"EN"}):null,
  v.lang==="de"&&v.pl?h("div",{class:"small muted",text:"Plural: "+v.pl}):null,
  v.lang==="de"&&v.p2?h("div",{class:"small muted",text:"Perfekt: "+v.aux+" "+v.p2}):null); }
function exampleBox(v){ const ft=(typeof fotoDaPalavra==="function")?fotoDaPalavra(v):null; if(!v.ex) return ft; const l=v.lang;
  const ln=h("div",{class:"line",style:"grid-template-columns:auto 1fr"}, audioBtn(v.ex[0],l), h("div",{}, h("div",{class:"jp",lang:l,text:v.ex[0]}), l==="ja"&&v.ex[1]?h("div",{class:"kana",lang:"ja",text:v.ex[1]}):null, h("div",{class:"pt small",text:(v.exEn?"🇬🇧 ":"")+v.ex[2]})));
  return ft?h("div",{class:"stack"},ft,ln):ln; }
function feedback(ok,title,...kids){ return h("div",{class:"feedback "+(ok?"ok":"no")},h("div",{class:"verdict",text:(ok?"✓ ":"✕ ")+title}),...kids); }

/* ----- vocabulário ----- */
function vxMeaning(v,done,o){ // vê/ouve a palavra → significado
  o=o||{}; const l=v.lang, opts=[v.m,...distractors(l,v,"m",3)];
  const card=h("div",{class:"card ex-card"});
  let tb=null;
  const grid=mcBlock(opts,0,(ok,ans)=>{ tb&&tb.stop(); if(!o.pre) { const it=grade(v,ok,{wrong:ans,right:v.m,ponto:"palavra "+v.w,rec:true}); if(ok) errHit(v); tally(l,"voc",ok,ok?3:1); }
    card.append(feedback(ok,ok?"Certo":"Era: "+v.m, exampleBox(v)), contBtn(()=>done(ok),null,ok)); o.after&&o.after(ok); });
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:o.pre?"Teste rápido":"Palavra"}),h("span",{text:o.pre?"Escolha o significado (6 s)":"O que significa?"}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),
    wordHead(v));
  if(o.pre){ tb=timerBar(6000,()=>grid.timeout()); card.append(tb); }
  card.append(grid); setTimeout(()=>speak(sayW(v),l),150); return card;
}
function vxListen(v,done){ // só áudio → significado
  const l=v.lang, opts=[v.m,...distractors(l,v,"m",3)];
  const card=h("div",{class:"card ex-card"}); let plays=0;
  const say=()=>{ plays++; speak(sayW(v),l,{rate:plays>2?.75:null}); };
  const grid=mcBlock(opts,0,(ok,ans)=>{ grade(v,ok,{wrong:ans,right:v.m,ponto:"escuta da palavra "+v.w,rec:true}); if(ok) errHit(v); tally(l,"voc",ok,ok?3:1);
    card.append(feedback(ok,ok?"Certo":"Era:",wordHead(v),h("b",{text:v.m})),contBtn(()=>done(ok),null,ok)); });
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s4",text:"Só áudio"}),h("span",{text:"Ouça e escolha o significado"})),
    h("div",{class:"prompt center"},h("div",{class:"row"},h("button",{class:"btn primary",text:"▶ Ouvir",onclick:say}),h("button",{class:"btn",text:"Devagar",onclick:()=>speak(sayW(v),l,{rate:.7})}))),grid);
  setTimeout(say,200); return card;
}
function vxReverse(v,done){ // significado → palavra
  const l=v.lang, opts=[v.w,...distractors(l,v,"w",3)];
  const card=h("div",{class:"card ex-card"});
  const grid=mcBlock(opts,0,(ok,ans)=>{ grade(v,ok,{wrong:ans,right:v.w,ponto:"palavra "+v.w,rec:true}); if(ok) errHit(v); tally(l,"voc",ok,ok?3:1); speak(sayW(v),l);
    card.append(feedback(ok,ok?"Certo":"Era: "+v.w, l==="ja"&&v.r?h("div",{class:"kana",text:v.r}):null, exampleBox(v)),contBtn(()=>done(ok),null,ok)); },{lang:l});
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:"Palavra"}),h("span",{text:"Qual é a palavra?"})),h("div",{class:"prompt center"},h("b",{text:v.m})),grid);
  return card;
}
function vxType(v,done){ // produção: digitar
  const l=v.lang, card=h("div",{class:"card ex-card"});
  const inp=h("input",{type:"text",lang:l,placeholder:l==="ja"?"digite em hiragana":"digite a palavra (com artigo, se for substantivo)",autocomplete:"off",autocapitalize:"off"});
  const check=()=>{ const a=inp.value.trim(); if(!a) return; inp.disabled=true; btn.disabled=true;
    const targets=l==="ja"?[v.r,v.w]:[v.w.replace(/\s*\(sich\)/,""),(v.art?v.art+" ":"")+v.w.replace(/\s*\(sich\)/,"")];
    const best=Math.max(...targets.map(t=>simil(a,t))); const ok=best>=.9;
    grade(v,ok,{wrong:a,right:l==="ja"?v.r:v.w,ponto:"escrever "+v.w,easy:ok}); if(ok) errHit(v); tally(l,"voc",ok,ok?8:1); speak(sayW(v),l);
    card.append(feedback(ok,ok?"Certo":"Resposta: "+(l==="ja"?v.w+"（"+v.r+"）":(v.art?v.art+" ":"")+v.w),exampleBox(v)),contBtn(()=>done(ok),null,ok)); };
  const btn=h("button",{class:"btn primary",text:"Conferir",onclick:check}); inp.addEventListener("keydown",e=>{ if(e.key==="Enter") check(); });
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:"Produção"}),h("span",{text:"Escreva a palavra"}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),
    h("div",{class:"prompt center"},h("b",{text:v.m})),h("div",{class:"row"},inp,btn));
  setTimeout(()=>{ try{inp.focus();}catch(e){} },100); return card;
}
function vocabStep(v){ const it=S.items[v.id]||{st:1};
  const r=Math.random();                 // quanto mais sabida, mais produção (tirar da memória, não só reconhecer)
  if(it.st>=6) return d=>(r<.5?vxType(v,d):r<.8?vxSay(v,d):vxListen(v,d));
  if(it.st>=4) return d=>(r<.4?vxListen(v,d):r<.7?vxType(v,d):vxSay(v,d));
  if(it.st>=3) return d=>(r<.3?vxType(v,d):r<.65?vxMeaning(v,d):vxReverse(v,d));
  return d=>(r<.6?vxMeaning(v,d):vxReverse(v,d));
}
/* apresentação de palavra nova: teste rápido → cartão → recordação */
function learnWord(v,box,onDone){
  const l=v.lang; box.innerHTML="";
  box.append(vxMeaning(v,ok=>{
    if(ok){ // v2.12: reconheceu → agora prova escrevendo; só pula se acertar a escrita
      box.innerHTML=""; introduce(v, v.src==="v"?3:2);
      box.append(h("p",{class:"small",text:"Reconheceu! Para pular, escreva a palavra (reconhecer não é saber)."}));
      box.append(vxType(v,ok2=>{ if(ok2){ if(SESS) SESS.newWords.push(v); addDay(l,{neu:1}); onDone(true); } else ensina(); }));
      return; }
    ensina();
  },{pre:true}));
  function ensina(){
    box.innerHTML="";
    const card=h("div",{class:"card ex-card"},
      h("div",{class:"ex-meta"},h("span",{class:"chip s1",text:"Palavra nova"}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),
      wordHead(v), meaningLine(v), exampleBox(v)||h("p",{class:"small muted",text:"Sem frase de exemplo ainda: ela chega no próximo pacote."}),
      contBtn(()=>{ introduce(v,1); if(SESS) SESS.newWords.push(v); addDay(l,{neu:1});
        box.innerHTML=""; box.append((Math.random()<.5?vxListen:vxReverse)(v,ok2=>onDone(ok2))); },"Entendi → testar"));
    box.append(card); speak(sayW(v),l);
    if(v.ex) setTimeout(()=>speak(v.ex[0],l),1400);
  }
}

/* ----- gramática ----- */
const BLANK=/＿＿＿|＿＿|___/;
function gxMC(g,q,done,tag){
  const l=g.lang, card=h("div",{class:"card ex-card"});
  const [s,opts,kana,pt,why]=q; const parts=s.split(BLANK);
  const full=parts.join(opts[0]);
  const grid=mcBlock(opts,0,(ok,ans)=>{ const it=grade(g,ok,{wrong:parts.join(ans),right:full,ponto:g.t}); if(ok) errHit(g); tally(l,"gram",ok);
    speak(full,l); card.append(feedback(ok,ok?"Certo":"Errado",h("div",{lang:l,text:full}),l==="ja"&&kana?h("div",{class:"kana",text:kana}):null,h("div",{class:"pt small",text:pt}),why?h("div",{class:"small",text:"💡 "+why}):null),contBtn(()=>done(ok),null,ok)); },{lang:l});
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:tag||"Gramática"}),h("span",{lang:l,text:g.t})),
    h("div",{class:"prompt",lang:l},parts[0],h("span",{style:"display:inline-block;min-width:3em;border-bottom:2px solid var(--accent)",text:" "}),parts[1]||""),grid);
  return card;
}
function lessonView(g,onDone){
  const l=g.lang;
  return h("div",{class:"card stack"},
    h("div",{class:"eyebrow",text:"Aula · "+g.lvl}), h("h2",{lang:l,style:"font-size:1.7rem",text:g.t}), h("div",{text:g.m}),
    h("div",{class:"tip",lang:l,text:g.f}), h("p",{text:g.e}), g.c?h("p",{class:"small muted",text:"Compare: "+g.c}):null,
    ...(g.x||[]).map(x=>h("div",{class:"line"},audioBtn(x[0],l),h("div",{},h("div",{class:"jp",lang:l,text:x[0]}),l==="ja"&&x[1]?h("div",{class:"kana",text:x[1]}):null,h("div",{class:"pt small",text:x[2]})))),
    onDone?contBtn(onDone,"Entendi → exercícios"):null);
}
function gramSteps(g,n){ return shuffle(g.q||[]).slice(0,n||3).map(q=>d=>gxMC(g,q,d)); }
function nextGram(l){ return C[l].gram.find(g=>!(S.items[g.id]&&S.items[g.id].st>0)) || null; }
function weakGram(l){ const c={}; S.errs.filter(e=>e.lang===l && C[l].byId[e.id] && C[l].byId[e.id].kind==="g").forEach(e=>c[e.id]=(c[e.id]||0)+1);
  const best=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]; return best&&best[1]>=2?C[l].byId[best[0]]:null; }
function reviewStep(x){ return x.kind==="g" ? (d=>gxMC(x,pick(x.q),d,"Revisão")) : vocabStep(x); }

/* ----- escuta ----- */
function sentencePool(l){
  const out=[]; const seen=new Set(); const add=(t,k,p)=>{ if(!t||!p||seen.has(t)) return; seen.add(t); out.push({text:t,kana:k||"",pt:p,n:l==="ja"?t.replace(/[\s。、！？「」]/g,"").length:t.split(/\s+/).length}); };
  C[l].trechos.forEach(t=>t.frases.forEach(f=>add(f[0],f[1],f[2])));
  C[l].words.forEach(v=>{ if(v.ex && S.items[v.id] && S.items[v.id].st>0) add(v.ex[0],v.ex[1],(v.exEn?"🇬🇧 ":"")+v.ex[2]); });
  C[l].gram.forEach(g=>{ if(S.items[g.id]&&S.items[g.id].st>0) (g.x||[]).forEach(x=>add(x[0],x[1],x[2])); });
  return out;
}
const LONG={ja:20,de:9};
function pickLong(l,n){ const p=sentencePool(l); const lg=shuffle(p.filter(x=>x.n>=LONG[l])), sh=shuffle(p.filter(x=>x.n<LONG[l])); const k=Math.min(lg.length,Math.ceil(n*.7)); return shuffle(lg.slice(0,k).concat(sh.slice(0,n-k)).concat(lg.slice(k)).slice(0,n)); }
function exSentence(l,it,done){
  const pool=sentencePool(l); const opts=[it.pt,...shuffle(pool.filter(x=>x.pt!==it.pt)).slice(0,3).map(x=>x.pt)];
  const card=h("div",{class:"card ex-card"}); let plays=0;
  const say=()=>{ plays++; speak(it.text,l,{rate:plays>2?.75:null}); };
  const grid=mcBlock(opts,0,(ok)=>{ tally(l,"esc",ok,ok?6:2); card.append(feedback(ok,ok?"Certo":"Era:",h("div",{lang:l,text:it.text}),l==="ja"&&it.kana?h("div",{class:"kana",text:it.kana}):null,h("div",{class:"pt small",text:it.pt})),contBtn(()=>done(ok),null,ok)); });
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:"Escuta"}),h("span",{text:"Ouça e escolha a tradução"})),
    h("div",{class:"prompt center"},h("div",{class:"row"},h("button",{class:"btn primary",text:"▶ Ouvir",onclick:say}),h("button",{class:"btn",text:"Devagar",onclick:()=>speak(it.text,l,{rate:.7})}))),grid);
  setTimeout(say,250); return card;
}
function rateCtl(get,set){ const g=h("div",{class:"speeds",role:"group","aria-label":"Velocidade"});
  [.7,.8,.9,1,1.15,1.3].forEach(v=>g.append(h("button",{type:"button","aria-pressed":String(get()===v),text:String(v).replace(".",",")+"×",onclick:e=>{ set(v); g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===e.currentTarget))); }})));
  return g; }
function choosePassage(l){
  const P=escParams(S.skills[l].esc); const done=new Set(S.listenLog.filter(x=>x.lang===l).map(x=>x.id));
  const cands=C[l].trechos.map(t=>{ const cv=coverage(l,t.frases.map(f=>f[0]).join(l==="ja"?"":" ")); return {t,cv}; });
  const fresh=cands.filter(c=>!done.has(c.t.id)); const pool=(fresh.length?fresh:cands);
  const good=pool.filter(c=>c.cv.pct==null||c.cv.pct>=P.cov);
  const c=(good.length?pick(good):pool.sort((a,b)=>(b.cv.pct||0)-(a.cv.pct||0))[0]);
  return c||null;
}
const NOTA={tudo:"quase tudo",parte:"uma parte",pouco:"pouco"}, NORD={pouco:0,parte:1,tudo:2};
function passageView(l,cand,onDone){
  const t=cand.t, P=escParams(S.skills[l].esc), fr=t.frases.slice(0,Math.max(4,P.frases));
  let rate=P.rate, stop=null; const notas=[];
  const wrap=h("div",{class:"card stack"}); const steps=h("div",{class:"steps"}); const body=h("div",{class:"stack"});
  const NAMES=["Só áudio","Com legenda","Só áudio","Checagem","Shadowing"]; let step=0;
  const draw=()=>{ steps.innerHTML=""; NAMES.forEach((n,i)=>steps.append(h("span",{class:i<step?"done":i===step?"now":"",text:(i+1)+". "+n}))); };
  const halt=()=>{ stop&&stop(); stop=null; stopAudio(); };
  const play=o=>{ halt(); stop=speakSeq(fr.map(f=>f[0]),l,{rate:o.rate||rate,online:o.online,onend:()=>{ stop=null; o.onend&&o.onend(); }}); };
  const cv=cand.cv;
  wrap.append(h("div",{class:"row"},h("span",{class:"chip s2",text:"Trecho"}),h("h3",{lang:l,text:t.titulo}),h("span",{class:"spacer"}),cv.pct!=null?h("span",{class:"chip "+(cv.pct>=.95?"s6":"s2"),text:"cobertura "+Math.round(cv.pct*100)+"%"}):null),steps,body);
  const rateRow=cb=>{ const g=h("div",{class:"opts"}); [["tudo","Entendi quase tudo"],["parte","Entendi uma parte"],["pouco","Entendi pouco"]].forEach(([k,txt])=>{ const b=h("button",{class:"opt",text:txt,onclick:()=>{ g.querySelectorAll("button").forEach(x=>x.disabled=true); b.classList.add("right"); setTimeout(()=>cb(k),200); }}); g.append(b); }); return g; };
  function audioOnly(n,cb){ body.innerHTML="";
    const go=h("button",{class:"btn primary",text:"▶ Ouvir o trecho"}), ask=h("div",{class:"stack",hidden:true},h("p",{class:"small",text:"Sem ver o texto: quanto você entendeu?"}),rateRow(cb));
    const back=()=>{ go.disabled=false; go.textContent="▶ Ouvir de novo"; ask.hidden=false; };
    go.onclick=()=>{ go.disabled=true; go.textContent="Tocando…"; play({onend:back}); };
    body.append(h("p",{class:"small muted",text:n===1?"Passada 1: só o áudio. Pegue a ideia geral.":"Passada 3: só o áudio de novo, agora que você viu o texto."}),
      h("div",{class:"row"},go,h("button",{class:"btn ghost",text:"Parar",onclick:()=>{ halt(); back(); }})),rateCtl(()=>rate,v=>rate=v),ask);
    const s0=step; setTimeout(()=>{ if(step===s0&&!go.disabled) go.click(); },300);
  }
  function p1(){ step=0; draw(); audioOnly(1,k=>{ notas[0]=k; p2(); }); }
  function p2(){ step=1; draw(); body.innerHTML="";
    const lines=h("div",{class:"stack hide-pt"+(l==="ja"&&P.kana==="none"?" hide-kana":"")});
    const rows=fr.map(f=>{ const r=h("div",{class:"line"},audioBtn(f[0],l,{rate}),h("div",{},h("div",{class:"jp",lang:l,text:f[0]}),l==="ja"&&f[1]?h("div",{class:"kana",lang:"ja",text:f[1]}):null,h("div",{class:"pt small",text:f[2]}))); lines.append(r); return r; });
    const mark=i=>rows.forEach((r,j)=>r.classList.toggle("now",j===i));
    body.append(h("p",{class:"small muted",text:"Passada 2: o mesmo áudio com legenda. A tradução fica escondida até você pedir."}),
      h("div",{class:"row"},h("button",{class:"btn primary",text:"▶ Ouvir com legenda",onclick:()=>play({online:mark,onend:()=>mark(-1)})}),rateCtl(()=>rate,v=>rate=v)),
      h("div",{class:"row small"}, l==="ja"?h("label",{class:"row"},h("input",{type:"checkbox",checked:P.kana!=="none",onchange:e=>lines.classList.toggle("hide-kana",!e.target.checked)}),"Kana"):null,
        h("label",{class:"row"},h("input",{type:"checkbox",onchange:e=>lines.classList.toggle("hide-pt",!e.target.checked)}),"Tradução")),lines);
    const unk=cv.unknown.slice(0,8);
    if(unk.length){ const chips=h("div",{class:"row"}); unk.forEach(v=>{ const b=h("button",{class:"wordchip",lang:l,"aria-pressed":"false",text:v.w+" · "+v.m}); b.onclick=()=>{ if(b.getAttribute("aria-pressed")==="true") return; introduce(v,1); b.setAttribute("aria-pressed","true"); b.textContent="✓ "+v.w+" → revisão"; }; chips.append(b); });
      body.append(h("p",{class:"small",text:"Palavras do trecho que você ainda não sabe. Toque para mandar para a revisão:"}),chips); }
    body.append(h("button",{class:"btn",text:"Passada 3 →",onclick:()=>{ halt(); p3(); }}));
    setTimeout(()=>{ if(step===1) play({online:mark,onend:()=>mark(-1)}); },300);
  }
  function p3(){ step=2; draw(); audioOnly(3,k=>{ notas[2]=k; p4(); }); }
  function p4(){ step=3; draw(); body.innerHTML=""; const f=pick(fr);
    body.append(h("p",{class:"small muted",text:"Confira: uma frase do trecho, só no áudio."}),exSentence(l,{text:f[0],kana:f[1],pt:f[2]},ok=>{ cand.checkOk=ok; p5(); })); }
  function p5(){ step=4; draw(); body.innerHTML=""; let srate=Math.min(rate,.9), hidden=false, n=0;
    const cnt=h("b",{text:"0"}); const bump=()=>{ n++; cnt.textContent=n; if(SESS) SESS.sh++; addDay(l,{sh:1,xp:n<=20?evMult("fala"):0}); };
    const list=h("div",{class:"stack"}), linhas=[], sts=[];
    fr.forEach(f=>{ const st=h("span",{class:"small muted"}); sts.push(st);
      list.append(linhas[linhas.push(h("div",{class:"stack sh-linha",style:"gap:4px;padding:8px 0;border-top:1px solid var(--line)"},h("div",{class:"sh-text",lang:l,style:"font-size:1.15rem",text:f[0]}),l==="ja"&&f[1]?h("div",{class:"kana",text:f[1]}):null,h("div",{class:"pt small",text:f[2]}),
        h("div",{class:"row"},h("button",{class:"btn small primary",text:"× 3",onclick:()=>speak(f[0],l,{rate:srate,times:3,gap:1800,onrep:k=>{ bump(); st.textContent=k+"/3"; }})}),h("button",{class:"btn small ghost",text:"Parar",onclick:()=>{ guia=false; stopAudio(); st.textContent=""; }}),st)))-1]); });
    /* shadowing guiado: cada frase 3 vezes, uma depois da outra; no fim conclui sozinho */
    let guia=true; const s5=step;
    const guiado=i=>{ if(!guia||step!==s5) return; linhas.forEach((x,j)=>x.classList.toggle("now",j===i));
      if(i>=fr.length){ toast("🗣 Shadowing feito: "+n+" repetições!",2200); setTimeout(()=>{ if(guia&&step===s5) finish(); },1500); return; }
      sts[i].textContent="0/3"; speak(fr[i][0],l,{rate:srate,times:3,gap:1800,onrep:k=>{ bump(); sts[i].textContent=k+"/3"; },onend:()=>setTimeout(()=>guiado(i+1),700)}); };
    setTimeout(()=>guiado(0),700);
    body.append(h("p",{class:"small muted",text:"Shadowing guiado: cada frase toca 3 vezes — fale colado na voz, sem esperar terminar. No fim o app conclui sozinho. Quer mais difícil? Marque Esconder texto."}),
      h("div",{class:"row"},rateCtl(()=>srate,v=>srate=v),h("label",{class:"row small"},h("input",{type:"checkbox",onchange:e=>{ hidden=e.target.checked; list.classList.toggle("sh-hidden",hidden); }}),"Esconder texto"),h("span",{class:"spacer"}),h("span",{class:"small"},"Repetições: ",cnt)),
      list,h("div",{class:"row"},h("button",{class:"btn ghost",text:"⏸ Pausar guia",onclick:e=>{ guia=!guia; e.target.textContent=guia?"⏸ Pausar guia":"▶ Continuar guia"; if(guia){ const i=linhas.findIndex(x=>x.classList.contains("now")); guiado(Math.max(0,i)); } else stopAudio(); }}),h("button",{class:"btn",text:"▶ Trecho todo",onclick:()=>{ guia=false; play({rate:srate,onend:()=>fr.forEach(()=>bump())}); }}),h("button",{class:"btn primary",text:"Concluir trecho",onclick:()=>{ guia=false; finish(); }})));
  }
  function finish(){ halt(); step=5; draw(); body.innerHTML="";
    const a=notas[0], b=notas[2]; const good=b==="tudo";
    S.listenLog.unshift({id:t.id,lang:l,d:TODAY(),p1:a,p3:b,rate,check:!!cand.checkOk}); if(S.listenLog.length>300) S.listenLog.length=300;
    const buf=S.evalBuf[l]||(S.evalBuf[l]={esc:[0,0],voc:[0,0],gram:[0,0],fala:[0,0],notes:[]}); buf.notes.push(b);
    const txp=(cand.checkOk?10:4)*evMult("esc"); addDay(l,{esc:1,xp:txp}); if(SESS){ SESS.notes.push([a,b]); SESS.xp+=txp; }
    const msg=a&&b?(NORD[b]>NORD[a]?"Na 1ª passada: "+NOTA[a]+" → na 3ª: "+NOTA[b]+".":"Na 3ª passada: "+NOTA[b]+"."):"Trecho concluído.";
    body.append(feedback(true,"Trecho concluído (+"+txp+" XP)",h("p",{class:"small",text:msg})));
    onDone&&onDone(body);
  }
  p1(); return wrap;
}

/* ----- fala (reconhecimento de voz) ----- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function exFala(l,item,done){
  const card=h("div",{class:"card ex-card"}); const [txt,kana,pt]=item;
  const res=h("div",{class:"stack"});
  const finish=(score,heard)=>{ const ok=score>=.8, mid=score>=.5; tally(l,"fala",ok||mid,ok?6:mid?3:1); addDay(l,{fala:1});
    res.innerHTML=""; res.append(h("div",{class:"feedback "+(ok||mid?"ok":"no")},h("div",{class:"verdict",text:(ok?"🟢 Ótimo":mid?"🟡 Quase":"🔴 Tente de novo")+" · "+Math.round(score*100)+"%"}),h("div",{class:"small",text:"Entendi: "+(heard||"(nada)")}),h("div",{class:"small",lang:l,text:"Original: "+txt})),contBtn(()=>done(ok||mid))); };
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:"Fala"}),h("span",{text:"Ouça e repita em voz alta"})),
    h("div",{class:"line"},audioBtn(txt,l),h("div",{},h("div",{class:"jp",lang:l,text:txt}),l==="ja"&&kana?h("div",{class:"kana",text:kana}):null,h("div",{class:"pt small",text:pt}))),res);
  if(SR){ const mic=h("button",{class:"btn primary",text:"🎙 Falar"});
    mic.onclick=()=>{ try{ stopAudio(); const r=new SR(); r.lang=l==="ja"?"ja-JP":"de-DE"; r.interimResults=false; r.maxAlternatives=3;
      mic.disabled=true; mic.textContent="Ouvindo…";
      r.onresult=e=>{ const alts=[...e.results[0]].map(a=>a.transcript); const best=Math.max(...alts.map(a=>Math.max(simil(a,txt),kana?simil(a,kana):0))); finish(best,alts[0]); };
      r.onerror=()=>{ mic.disabled=false; mic.textContent="🎙 Falar"; toast("Microfone indisponível. Leia em voz alta 3 vezes e toque em Pronto."); res.append(h("button",{class:"btn",text:"Pronto (li em voz alta)",onclick:()=>{ addDay(l,{fala:1,xp:2}); done(true);} })); };
      r.onend=()=>{ mic.disabled=false; mic.textContent="🎙 Falar de novo"; };
      r.start(); }catch(e){ toast("Reconhecimento de voz indisponível aqui."); } };
    res.append(h("div",{class:"row"},mic,h("button",{class:"btn ghost",text:"Pular",onclick:()=>done(true)})));
  } else res.append(h("p",{class:"small muted",text:"Seu navegador não tem reconhecimento de voz aqui. Leia a frase em voz alta 3 vezes, junto com o áudio."}),h("button",{class:"btn primary",text:"Pronto (li 3 vezes)",onclick:()=>{ addDay(l,{fala:1,xp:2}); done(true);} }));
  setTimeout(()=>speak(txt,l),200); return card;
}
function falaItems(l){ const out=[]; C[l].fala.forEach(f=>{ out.push(f.modelo); }); pickLong(l,4).forEach(s=>out.push([s.text,s.kana,s.pt])); return shuffle(out); }
