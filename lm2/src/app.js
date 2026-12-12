/* ===================== interface ===================== */
let TAB="hoje";
const TABS=[["hoje","今","Hoje"],["trilha","道","Trilha"],["praticar","練","Praticar"],["revisar","復","Revisar"],["progresso","進","Progresso"]];
const L=()=>S.lang;
function setLang(l){ S.lang=l; document.body.classList.toggle("lang-de",l==="de"); document.body.classList.toggle("lang-ja",l==="ja"); $$(".switch button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===l))); save(); if(!P.running) render(); refreshChrome(); }
function dayLang(){ const d=new Date().getDay(); return S.settings.dayRule.de.includes(d)?"de":"ja"; }
function applyTheme(){ const t=S.settings.theme; const dark=t==="dark"||(t==="auto"&&(matchMedia("(prefers-color-scheme: dark)").matches||isNight())); document.documentElement.dataset.theme=dark?"dark":"light"; }
function applyDex(){ const d=S.settings.dex; const on=d==="on"||(d==="auto"&&matchMedia("(min-width: 980px) and (pointer: fine)").matches); document.body.classList.toggle("dex",on); placePomo(); }
function selectTab(t){ TAB=t; $$("[data-tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===t))); render(); window.scrollTo(0,0); }
function refreshChrome(){
  const r=rankOf(S.xp||0), due=dueList(L()).length;
  $$(".dueBadge").forEach(b=>{ b.hidden=!due; b.textContent=due; });
  const seal=`<b>${r.lv}</b><i>${L()==="ja"?"級":"Stufe"}</i>`;
  $$(".seal").forEach(s=>s.innerHTML=seal);
  const rk=$("#rankSide"); if(rk){ rk.innerHTML=""; rk.append(h("div",{class:"seal",html:seal}),h("div",{style:"flex:1"},h("div",{class:"t",text:"Nível "+r.lv+" · "+fmt(S.xp||0)+" XP"}),h("div",{class:"s",text:"Liga: "+DIVS[S.league.div||0]+" · sequência "+streak()+" dia(s)"}),h("div",{class:"xpbar"},h("i",{style:`width:${r.pct*100}%`})))); }
  const td=$("#today"); if(td) td.textContent=new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"2-digit"});
}
function streak(){ let n=0; let d=TODAY(); const has=x=>{ const r=S.hist[x]; return (r&&((r.ja&&r.ja.pomo)||(r.de&&r.de.pomo)))||(S.frozen||[]).includes(x); }; if(!has(d)) d=addDays(d,-1); while(has(d)){ n++; d=addDays(d,-1);} return n; }
function render(){
  const m=$("#main"); stopAudio(); m.innerHTML="";
  ({hoje:renderHoje,trilha:renderTrilha,praticar:renderPraticar,revisar:renderRevisar,progresso:renderProgresso})[TAB](m);
  renderRail(); refreshChrome();
}
const sechead=(t,jp)=>h("div",{class:"sechead"},h("span",{class:"jp",text:jp}),h("h1",{text:t}));

/* ---------------- pomodoro ---------------- */
/* v2.12 (relatório de pesquisa): mais revisão e escuta, produção protegida; gramática e produção se alternam (dia/pomodoro) */
const PLAN_PROD=[{id:"rev",name:"Revisão",min:6},{id:"new",name:"Palavras novas",min:4},{id:"esc",name:"Escuta ativa",min:9},{id:"prod",name:"Produção",min:4},{id:"fecha",name:"Fechamento",min:2}];
const PLAN_GRAM=[{id:"rev",name:"Revisão",min:6},{id:"new",name:"Palavras novas",min:4},{id:"esc",name:"Escuta ativa",min:9},{id:"gram",name:"Gramática em uso",min:4},{id:"fecha",name:"Fechamento",min:2}];
function diaDeGramatica(){ const l=S.lang||"ja"; const feitos=((S.hist[TODAY()]||{})[l]||{}).pomo||0; return (Number(TODAY().slice(8))+feitos)%2===0; }
let PLAN_FULL=PLAN_PROD;
function planoDoDia(){ PLAN_FULL=diaDeGramatica()?PLAN_GRAM:PLAN_PROD; return PLAN_FULL; }
const PLAN_SHORT=[{id:"rev",name:"Revisão",min:3},{id:"new",name:"Palavras novas",min:3},{id:"esc",name:"Escuta",min:4}];
const P={running:false,plan:PLAN_FULL,idx:0,blockEnd:0,paused:false,left:0,iv:null,short:false};
let POMO_EL=null, STAGE_EL=null;
function pomoCard(){
  if(!P.running) planoDoDia();
  const plan=P.running?P.plan:(P.short?PLAN_SHORT:PLAN_FULL);
  const total=plan.reduce((a,b)=>a+b.min,0)*60;
  const svg=`<svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="dry" cx="60" cy="60" r="55" stroke-dasharray="300 46"/><circle class="ring" id="ring" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100"/>${(()=>{let acc=0,s="";plan.forEach((b,i)=>{ if(i===0){acc+=b.min;return;} const a=(acc/(total/60))*2*Math.PI; s+=`<line class="tick" x1="${60+44*Math.cos(a)}" y1="${60+44*Math.sin(a)}" x2="${60+56*Math.cos(a)}" y2="${60+56*Math.sin(a)}"/>`; acc+=b.min;}); return s;})()}</svg>`;
  const labels=h("div",{class:"seglabels"}); plan.forEach((b,i)=>labels.append(h("span",{class:P.running?(i<P.idx?"done":i===P.idx?"now":""):"",text:b.name+" "+b.min+"'"})));
  const start=h("button",{class:"btn primary",text:P.running?(P.paused?"Continuar":"Pausar"):"Começar pomodoro",onclick:()=>{ if(!P.running) startPomo(); else togglePause(); }});
  const card=h("div",{class:"card pomo"},
    h("div",{class:"pomo-top"},h("div",{class:"enso",html:svg+`<div class="clock" id="clock">${P.running?mmss(P.left/1000):mmss(total)}</div>`}),
      h("div",{style:"min-width:0;flex:1"},h("div",{class:"blockname",id:"blockname",text:P.running?plan[P.idx].name:(P.short?"Sessão curta · 10 min":"Pomodoro · 25 min")}),
        h("div",{class:"small muted",text:(L()==="ja"?"日本語":"Deutsch")+(P.running?" · bloco "+(P.idx+1)+" de "+plan.length:" · às 21:00")}),labels)),
    h("div",{class:"row"},start,P.running?h("button",{class:"btn",text:"Próximo bloco",onclick:()=>nextBlock(true)}):null,P.running?h("button",{class:"btn ghost",text:"Encerrar",onclick:()=>endPomo(true)}):h("button",{class:"linkbtn",text:P.short?"Prefiro o pomodoro completo":"Só tenho 10 min",onclick:()=>{ P.short=!P.short; render(); }})));
  POMO_EL=card; setTimeout(updateClock,0); return card;
}
const mmss=s=>{ s=Math.max(0,Math.round(s)); return pad(Math.floor(s/60))+":"+pad(s%60); };
function updateClock(){
  const c=$("#clock"), ring=$("#ring"); if(!c||!ring) return;
  const plan=P.running?P.plan:(P.short?PLAN_SHORT:PLAN_FULL); const total=plan.reduce((a,b)=>a+b.min,0)*60;
  if(!P.running){ c.textContent=mmss(total); ring.setAttribute("stroke-dashoffset","100"); return; }
  const left=Math.max(0,Math.round(P.left/1000)); c.textContent=pad(Math.floor(left/60))+":"+pad(left%60);
  const before=plan.slice(0,P.idx).reduce((a,b)=>a+b.min,0)*60, elapsed=before+plan[P.idx].min*60-left;
  ring.setAttribute("stroke-dashoffset",String(100-100*elapsed/total));
}
function startPomo(){
  if((S.hist[TODAY()]&&((S.hist[TODAY()].ja||{}).pomo||0)+((S.hist[TODAY()].de||{}).pomo||0))>=6){ toast("Limite de 6 pomodoros por dia: faça pausas e alterne japonês, alemão e o livro."); return; }
  planoDoDia(); P.running=true; P.plan=P.short?PLAN_SHORT:PLAN_FULL; P.idx=0; P.paused=false; P.left=P.plan[0].min*60000; P.last=Date.now();
  document.body.classList.add("running"); newSess(L(),P.short?"curto":"completo");
  clearInterval(P.iv); P.iv=setInterval(tick,250); TAB="hoje"; render(); showBlock();
}
function tick(){ if(!P.running||P.paused){ P.last=Date.now(); return; } const now=Date.now(); P.left-=now-P.last; P.last=now; if(P.left<=0&&!P.wantNext){ P.wantNext=true; avisoTempo(); } updateClock(); }
function togglePause(){ P.paused=!P.paused; P.last=Date.now(); const b=POMO_EL&&POMO_EL.querySelector(".btn.primary"); if(b) b.textContent=P.paused?"Continuar":"Pausar"; }
function nextBlock(manual){
  stopAudio(); P.wantNext=false; if(!manual) try{ fanfarra("bloco"); }catch(e){}
  if(P.idx>=P.plan.length-1){ endPomo(false); return; }
  P.idx++; P.left=P.plan[P.idx].min*60000; P.last=Date.now();
  try{ navigator.vibrate&&navigator.vibrate(120); }catch(e){}
  if(!manual) toast("Tempo do bloco acabou. Agora: "+P.plan[P.idx].name+".");
  const pc=POMO_EL; if(pc){ const n=pomoCard(); pc.replaceWith(n); }
  showBlock();
}
function showBlock(){
  const st=$("#stage"); if(!st) return; st.innerHTML=""; STAGE_EL=st; const b=P.plan[P.idx];
  st.append(h("div",{class:"row"},h("h2",{text:b.name}),h("span",{class:"spacer"}),h("span",{class:"small muted",text:b.min+" min"})));
  const box=h("div",{class:"stack"}); st.append(box);
  ({rev:blockRev,new:blockNew,esc:blockEsc,gram:blockGram,prod:blockProd,fecha:blockFecha})[b.id](box);
}
const nextBtn=()=>h("button",{class:"btn primary",text:"Próximo bloco",onclick:()=>nextBlock(true)});
function afterSeq(box,r,title){ box.innerHTML=""; const perf=r.no===0&&r.ok>=3;
  box.append(h("div",{class:"card stack"},h("h3",{text:title+(perf?" · ✨ Perfeito!":"")}),h("p",{text:r.ok+" certo(s) e "+r.no+" erro(s)."}),nextBtn()));
  if(perf) try{ fanfarra("perfeito"); }catch(e){}
  if(P.running&&P.wantNext) setTimeout(()=>{ if(P.running&&P.wantNext&&document.body.contains(box)) nextBlock(false); },1500); }
function blockRev(box){
  const l=L(), due=dueList(l), er=errosDoPomodoro(l,5), list=[...er,...due.filter(x=>!er.includes(x))].slice(0,30);
  if(er.length) box.append(h("p",{class:"small",text:"🩹 Este pomodoro começa pelo banco de erros ("+er.length+")."}));
  if(!list.length){ box.append(h("div",{class:"card stack"},h("p",{text:"Nenhuma revisão vencida. Pode seguir."}),nextBtn())); return; }
  box.append(h("p",{class:"small muted",text:list.length+" item(ns) vencido(s)"+(due.length>30?" · outros "+(due.length-30)+" ficam para a aba Revisar":"")+"."}));
  runSeq(box,list.map(reviewStep),r=>{ addDay(l,{rev:r.ok+r.no}); afterSeq(box,r,"Revisões feitas"); },{requeue:true});
}
function blockNew(box){
  const l=L(), backlog=dueList(l).length;
  if(l==="de" && !S.deDiagDone){ box.append(h("div",{class:"card stack"},h("h3",{text:"Antes: diagnóstico do alemão"}),h("p",{text:"Ainda não sabemos seu nível em alemão. Faça o diagnóstico (Praticar → Catálogo ⚡ → Alemão) para o app ensinar no nível certo. Por hoje, seguimos com palavras A2."}))); }
  const trava=travaNovas(l);
  let n=P.short?Math.min(4,novasHoje(l)):novasHoje(l); if(backlog>60||trava){ box.append(h("div",{class:"tip",text:trava||"Mais de 60 revisões vencidas: hoje sem palavras novas. Faça a aba Revisar."})); box.append(nextBtn()); return; }
  const jaHoje=dayRec(l).neu||0; n=P.short?n:Math.max(0,n-jaHoje);
  if(!n){ box.append(h("div",{class:"card stack"},h("p",{text:"Palavras novas de hoje já feitas ("+jaHoje+"). Mais que isso vira fila de revisão daqui a 1–2 meses."}),nextBtn())); return; }
  const list=newQueue(l).slice(0,n);
  if(!list.length){ box.append(h("div",{class:"card stack"},h("p",{text:"A fila de palavras acabou! Peça o próximo pacote ao Gemini (aba Progresso)."}),nextBtn())); return; }
  box.append(h("p",{class:"small muted",text:"Hoje: "+list.length+" palavra(s). Primeiro um teste rápido de 6 s: se você já souber, ela pula etapas."}));
  const slot=h("div"); box.append(slot); let i=0, ok=0;
  const go=()=>{ if(i>=list.length){ slot.innerHTML=""; afterSeq(slot,{ok,no:list.length-ok},"Palavras novas de hoje"); return; } learnWord(list[i],slot,r=>{ if(r) ok++; i++; go(); }); };
  go();
}
function blockEsc(box){
  const l=L(), n=P.short?2:3, longs=pickLong(l,n);
  const trecho=()=>{ box.innerHTML=""; if(P.short){ afterSeq(box,{ok:SESS.skill.esc[0],no:SESS.skill.esc[1]},"Escuta feita"); return; }
    const c=choosePassage(l); if(!c){ box.append(h("p",{text:"Sem trechos disponíveis. Peça um pacote."}),nextBtn()); return; }
    box.append(passageView(l,c,end=>{ end.append(h("div",{class:"row"},h("button",{class:"btn",text:"Outro trecho",onclick:trecho}),nextBtn()));
      if(P.running&&P.wantNext) setTimeout(()=>{ if(P.running&&P.wantNext&&document.body.contains(end)) nextBlock(false); },2000); })); };
  if(!longs.length){ trecho(); return; }
  box.append(h("p",{class:"small muted",text:"Primeiro "+longs.length+" frase(s) longa(s), só no áudio"+(P.short?"":", e um ditado")+". Depois um trecho em 3 passadas com shadowing."}));
  const dit=P.short?[]:ditadoItems(l,1);
  runSeq(box,longs.map(it=>d=>exSentence(l,it,d)).concat(dit.map(it=>d=>exDitado(l,it,d))),()=>{ if(P.running&&P.wantNext&&!P.short){ /* tempo acabou nas frases: o trecho com shadowing fica para depois */ } trecho(); });
}
function blockGram(box){
  const l=L(), weak=weakGram(l), g=weak||nextGram(l);
  if(!g){ const learned=C[l].gram.filter(x=>S.items[x.id]); runSeq(box,shuffle(learned).slice(0,5).map(x=>d=>gxMC(x,pick(x.q),d,"Prática")),r=>afterSeq(box,r,"Prática de gramática")); return; }
  if(weak) box.append(h("div",{class:"tip",text:"Hoje: o ponto em que você mais erra."}));
  const it=S.items[g.id];
  const pre=h("div",{class:"stack"}); box.append(pre);
  const lesson=()=>{ pre.innerHTML=""; pre.append(lessonView(g,()=>{ pre.innerHTML=""; introduce(g,1); runSeq(pre,gramSteps(g,3),r=>afterSeq(pre,r,"Prática do ponto")); })); };
  if(!it || !it.st){ pre.append(h("div",{class:"tip small",html:"<b>Chute primeiro.</b> Uma pergunta antes da aula: errar aqui ajuda a fixar (efeito do pré-teste)."}));
    const q=g.q[g.q.length-1]; const s=h("div"); pre.append(s); s.append(gxMC(g,q,()=>lesson(),"Chute")); }
  else lesson();
}
/* v2.12: produção protegida — escrever palavras recentes de memória + falar frases (o elo fraco do app) */
function blockProd(box){
  const l=L(), recentes=[...(SESS?SESS.newWords:[]),...shuffle(C[l].words.filter(v=>{ const it=S.items[v.id]; return it&&it.st>=2&&it.st<6; }))];
  const escrever=[...new Set(recentes)].slice(0,2), falar=falaItems(l).slice(0,2);
  box.append(h("p",{class:"small muted",text:"Tirar da memória, não reconhecer: escreva "+escrever.length+" palavra(s) e diga "+falar.length+" frase(s) em voz alta."}));
  const passos=escrever.map(v=>d=>vxType(v,d)).concat(falar.map(it=>d=>exFala(l,it,d)));
  if(!passos.length){ box.append(nextBtn()); return; }
  runSeq(box,passos,r=>afterSeq(box,r,"Produção feita"));
}
/* v2.12: fechamento = até 3 itens do banco de erros (escrevendo) + relâmpago das novas de hoje */
function blockFecha(box){
  const l=L(), novas=(SESS?SESS.newWords:[]).slice(0,5);
  const erros=[...new Set(S.errs.filter(e=>e.lang===l).map(e=>e.id))].map(id=>C[l].byId[id]).filter(v=>v&&v.kind==="w"&&!novas.includes(v)).slice(0,3);
  const fin=()=>{ box.innerHTML=""; endPomo(false); };
  if(!novas.length&&!erros.length){ fin(); return; }
  box.append(h("p",{class:"small muted",text:"Relâmpago: "+(erros.length?erros.length+" do banco de erros e ":"")+novas.length+" palavra(s) de hoje."}));
  runSeq(box,erros.map(v=>d=>vxType(v,d)).concat(shuffle(novas).map(v=>d=>(Math.random()<.5?vxListen(v,d):vxReverse(v,d)))),fin);
}
function endPomo(early){
  stopAudio(); clearInterval(P.iv); const wasRunning=P.running; P.running=false; document.body.classList.remove("running");
  if(!wasRunning||!SESS) { render(); return; }
  const l=SESS.lang, mins=Math.round((Date.now()-SESS.start)/60000);
  const counted=!early||mins>=8;
  let JR=null; if(counted){ addDay(l,{pomo:1,min:mins,xp:15}); JR=advanceJourney(l); awardAmulet(); S.sessionsN[l]=(S.sessionsN[l]||0)+1; evaluateSkills(l); rotateBackup(); }
  const s=SESS; SESS=null; save(); TAB="hoje"; render();
  const st=$("#stage"); if(st){ st.innerHTML=""; st.append(summaryCard(s,counted)); if(JR) st.append(stationCard(l,JR.blocked?JR.pos:JR.pos,JR.blocked)); }
}
function summaryCard(s,counted){
  const l=s.lang, tomorrow=Object.values(S.items).filter(it=>it.due===addDays(TODAY(),1)).length;
  if(counted) setTimeout(()=>confetti(90),200);
  return h("div",{class:"card stack"},h("h2",{text:counted?"Pomodoro concluído 🎉":"Sessão encerrada"}),counted?h("p",{style:"font-weight:700;color:var(--accent)",text:pick(CHEER)}):null,
    h("div",{class:"stats"},h("div",{class:"stat"},h("b",{text:s.ok}),h("span",{text:"acertos"})),h("div",{class:"stat"},h("b",{text:s.no}),h("span",{text:"erros"})),h("div",{class:"stat"},h("b",{text:s.newWords.length}),h("span",{text:"palavras novas"})),h("div",{class:"stat"},h("b",{text:s.sh}),h("span",{text:"shadowing"}))),
    s.newWords.length?h("p",{lang:l},"Novas: ",s.newWords.map(v=>v.w).join(l==="ja"?"、":", ")):null,
    counted?h("p",{class:"small",text:"🗺 Jornada atualizada (veja a estação abaixo)."}):h("p",{class:"small muted",text:"Sessões com menos de 8 minutos não contam para a jornada."}),
    h("p",{class:"small muted",text:"Amanhã: "+tomorrow+" item(ns) para revisar."}),
    h("div",{class:"tip",text:"Professor: "+professor(l)}));
}
function evaluateSkills(l){
  if((S.sessionsN[l]||0)%3!==0) return;
  const b=S.evalBuf[l]; if(!b) return; const sk=S.skills[l], msgs=[];
  ["esc","voc","gram","fala"].forEach(k=>{ const [ok,no]=b[k]; const n=ok+no; if(n<5) return; const acc=ok/n;
    let up=acc>=.85; if(k==="esc"){ const t=b.notes.filter(x=>x==="tudo").length; up=up&&b.notes.length>=1&&t>=Math.ceil(b.notes.length*2/3); }
    if(up&&sk[k]<10){ sk[k]++; S.lowStreak[l][k]=0; msgs.push(SKN[k]+" subiu para "+sk[k]); }
    else if(acc<.6){ S.lowStreak[l][k]=(S.lowStreak[l][k]||0)+1; if(S.lowStreak[l][k]>=2&&sk[k]>1){ sk[k]--; S.lowStreak[l][k]=0; msgs.push(SKN[k]+" desceu para "+sk[k]); } }
    else S.lowStreak[l][k]=0; });
  S.skillHist[l].push({d:TODAY(),...sk}); if(S.skillHist[l].length>60) S.skillHist[l].shift();
  S.evalBuf[l]=null; save(); if(msgs.length) setTimeout(()=>toast("📈 "+msgs.join(" · "),5000),600);
}
const SKN={esc:"Escuta",voc:"Vocabulário",gram:"Gramática",fala:"Fala"};

/* ---------------- professor (regras) ---------------- */
function professor(l){
  const due=dueList(l).length, ll=S.listenLog.filter(x=>x.lang===l).slice(0,3);
  const lee=leeches(l).filter(v=>!(S.items[v.id]||{}).mnemo);
  const other=l==="ja"?"de":"ja"; const lastOther=Object.keys(S.hist).filter(d=>S.hist[d][other]&&S.hist[d][other].pomo).sort().pop();
  const gErr={}; S.errs.filter(e=>e.lang===l&&dayDiff(e.d,TODAY())<=7&&C[l].byId[e.id]&&C[l].byId[e.id].kind==="g").forEach(e=>gErr[e.id]=(gErr[e.id]||0)+1);
  const g3=Object.entries(gErr).find(([k,n])=>n>=3);
  const lastFala=Object.keys(S.hist).filter(d=>S.hist[d][l]&&S.hist[d][l].fala).sort().pop();
  if(due>60) return "Hoje sem palavras novas: só revisão e escuta, até a fila baixar ("+due+" vencidas).";
  if(ll.length===3&&ll.every(x=>x.p1==="pouco")) return "3 trechos seguidos com 'pouco' na 1ª passada. Vamos baixar a escuta para 0,9× por uma semana.";
  if(lee.length) return "A palavra "+lee[0].w+" já caiu 3 vezes. Crie um gancho de memória para ela na aba Revisar.";
  if(g3) return "O ponto "+C[l].byId[g3[0]].t+" errou 3 vezes esta semana. Faça o treino do banco de erros.";
  if(!lastOther||dayDiff(lastOther,TODAY())>4) return "O "+LANGNAME[other]+" está esperando: amanhã é dia de "+(other==="ja"?"日本語":"Deutsch")+".";
  if(ll.length>=3&&ll.every(x=>x.p3==="tudo"&&x.check)&&S.skills[l].esc<10) return "Escuta muito boa! Teste 1,15× nas passadas e trechos mais longos.";
  if(!lastFala||dayDiff(lastFala,TODAY())>7) return "Faz tempo sem exercício de fala. Que tal 2 minutos em Praticar → Fala?";
  if(l==="de"&&!S.deDiagDone) return "Meça o seu alemão: Praticar › Catálogo ⚡ › Alemão A1 (amostra de 50). O app ajusta o nível sozinho.";
  if(!(S.catalog.n2&&S.catalog.n2.sampDone)&&l==="ja") return "Quando quiser, faça a amostra do N2 no Catálogo ⚡: o app passa a medir o seu N2 também.";
  return "Siga o ritmo: o pomodoro diário às 21:00 é o que mais faz diferença.";
}

/* ---------------- HOJE ---------------- */
function metasDoDia(l){ const r=dayRec(l), due=dueList(l).length;
  return [["Revisões em dia",due===0?1:0,1,due?due+" vencidas":"✓"],["Palavras novas",Math.min(r.neu,novasHoje(l)),novasHoje(l),novasHoje(l)?null:"travado (revisões)"],["1 trecho de escuta",Math.min(r.esc,1),1],["Shadowing (10 rep.)",Math.min(r.sh,10),10],["1 exercício de fala",Math.min(r.fala,1),1]]; }
function goalsCard(){ const l=L(), goals=metasDoDia(l);
  return h("div",{class:"card stack"},h("h3",{text:"Metas de hoje"}),...goals.map(([t,a,n,lab])=>h("div",{class:"goal"+(a>=n?" done":"")},h("span",{class:"mark",text:a>=n?"✓":""}),h("span",{class:"gt",text:t}),h("span",{class:"gp",text:lab||a+"/"+n}))));
}
function renderHoje(m){
  const l=L();
  const now=new Date(), t21=new Date(); t21.setHours(21,0,0,0); const diff=t21-now;
  const cd=diff>0?"Faltam "+Math.floor(diff/3600000)+"h"+pad(Math.floor(diff%3600000/60000))+" para as 21:00":"Hora do pomodoro 🍅";
  m.append(h("div",{class:"stack hide-running"},h("span",{class:"eyebrow",text:new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"})}),
    h("div",{class:"row"},h("h1",{style:"font-size:1.9rem",text:"Olá, Pedro"}),h("span",{class:"spacer"}),h("button",{class:"btn small",text:"❓ Como jogar",onclick:howToPlay})),h("div",{class:"small muted",text:cd}),
    backupCard(),
    mottoCard(),
    (()=>{ const o=l==="ja"?"de":"ja", pm=x=>(((S.hist[TODAY()]||{})[x]||{}).pomo||0); // v2.12: os dois idiomas todo dia
      return pm(l)>0&&pm(o)===0?h("div",{class:"tip small"},"Falta o pomodoro de "+(o==="ja"?"日本語":"Deutsch")+" hoje. ",h("button",{class:"linkbtn",text:"Trocar",onclick:()=>setLang(o)})):null; })()));
  if(!STORAGE_OK) m.append(h("div",{class:"warnbox",text:"Este ambiente não está guardando o seu progresso. Exporte o backup no fim de cada sessão (aba Progresso)."}));
  if(S.lastSeenVersion!==APP_VERSION&&!P.running){ m.append(h("div",{class:"card stack"},h("h3",{text:"Novidades da versão "+APP_VERSION}),h("p",{class:"small",text:"Ajustes do relatório de pesquisa: pomodoro com Revisão 6' · Novas 4' · Escuta 9' · Produção ou Gramática 4' (alternam) · Fechamento 2'. Palavras novas: 4 por idioma por dia (6 nas férias), com trava se a revisão passar de 8 min (12 nas férias). Para pular uma palavra nova é preciso escrevê-la. Múltipla escolha agenda a revisão mais cedo e dá menos XP; escrever, falar e acertar revisão atrasada dão mais. 🪞 Re-teste cego semanal com 'quão certo você está?' na tela inicial. A Sombra da liga agora é você de 4 semanas atrás. Seu progresso foi mantido."}),h("button",{class:"btn small",text:"Ok",onclick:e=>{ S.lastSeenVersion=APP_VERSION; save(); e.target.closest(".card").remove(); }}))); }
  const pw=h("div",{class:"pomo-wrap"},pomoCard()); m.append(pw);
  const stage=h("div",{id:"stage",class:"stack"}); m.append(stage);
  if(!P.running){
    const nq=newQueue(l), due=dueList(l).length;
    stage.append(h("div",{class:"card stack"},h("span",{class:"eyebrow",text:P.short?"Sessão curta":"Seu pomodoro de hoje"}),
      h("div",{class:"row small"},h("span",{class:"chip"+(due?" s2":""),text:due?due+" revisões":"sem revisões vencidas"}),h("span",{class:"chip",text:Math.min(nq.length,novasHoje(l))+" palavras novas"}),h("span",{class:"chip",text:"escuta nível "+S.skills[l].esc})),
      (()=>{ const g=weakGram(l)||nextGram(l); return g?h("div",{},h("div",{class:"small muted",text:"Gramática de hoje"}),h("div",{lang:l,style:"font-family:var(--display);font-size:1.4rem;font-weight:800",text:g.t}),h("div",{class:"small",text:g.m})):null; })()));
  }
  if(typeof retCegoHome==="function"){ const rc=retCegoHome(l); if(rc) m.append(h("div",{class:"hide-running stack"},rc)); }
  m.append(h("div",{class:"hide-running stack"},h("div",{class:"card"},h("span",{class:"eyebrow",text:"Sugestão do professor"}),h("p",{style:"margin-top:6px",text:professor(l)}))));
  if(!document.body.classList.contains("dex")) m.append(h("div",{class:"hide-running stack"},goalsCard(),knowledgeCard(true),journeyCard()));
  if(P.running) showBlock();
}

/* ---------------- JORNADA, RIVAIS E MISSÕES ---------------- */
const ROUTE={ja:["東京","横浜","鎌倉","富士山","名古屋","京都","奈良","大阪","神戸","広島","福岡","札幌"],de:["Berlin","Potsdam","Leipzig","Dresden","Bayreuth","Nürnberg","Heidelberg","Köln","Hamburg","München"]};
const BOSS={ja:"N3",de:"B1"};
function journeyCard(){
  const l=L(), r=ROUTE[l], j=S.journey[l]||0, lap=Math.floor(j/r.length), pos=j%r.length;
  const W=600, H=200, pts=r.map((_,i)=>{ const x=30+i*(W-60)/(r.length-1); const y=H*.62+Math.sin(i*1.3)*H*.18; return [x,y]; });
  const path="M"+pts.map(p=>p.join(",")).join(" L");
  const col=l==="ja"?"#BE3A22":"#98650C";
  const hills=l==="ja"?`<path d="M0 150 L80 80 L140 140 L230 40 L300 130 L380 90 L460 140 L540 60 L600 120 L600 200 L0 200Z" fill="rgba(60,70,110,.25)"/><path d="M200 70 L230 40 L260 70Z" fill="#fff" opacity=".8"/>`:`<path d="M0 160 Q120 100 240 150 T480 140 T600 120 L600 200 L0 200Z" fill="rgba(60,90,60,.25)"/>`;
  const svg=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${hills}
   <path d="${path}" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,4)"/>
   <path d="${path}" fill="none" stroke="#fffdf7" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="${path}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="6 7"/>
   ${pts.map((p,i)=>`<g><circle cx="${p[0]}" cy="${p[1]}" r="${i===r.length-1?11:7}" fill="${i<pos||(lap>0)?col:"#fffdf7"}" stroke="${col}" stroke-width="2.5"/>${i===r.length-1?`<text x="${p[0]}" y="${p[1]+4}" font-size="11" text-anchor="middle" fill="#fff">👹</text>`:""}<text x="${p[0]}" y="${p[1]-14}" font-size="12" text-anchor="middle" fill="#1B1E24" font-weight="700">${r[i]}</text></g>`).join("")}
   <g transform="translate(${pts[pos][0]},${pts[pos][1]-4})"><ellipse cx="0" cy="10" rx="10" ry="3" fill="rgba(0,0,0,.25)"/><circle cx="0" cy="-6" r="9" fill="${col}" stroke="#fff" stroke-width="2.5"/><text x="0" y="-2" font-size="10" text-anchor="middle" fill="#fff" font-weight="800">P</text></g></svg>`;
  const bl=bossLevel(l), boss=S.bosses[l+"-"+bl], blocked=pos===r.length-1&&!bossPassed(l);
  return h("div",{class:"card stack"},h("h3",{text:"Jornada "+(l==="ja"?"pelo Japão":"pela Alemanha")}),
    h("div",{class:"journey"},h("div",{class:"plane",html:svg}),h("div",{class:"cap",text:"📍 "+r[pos]+(lap?" · volta "+(lap+1):"")})),
    h("div",{class:"small muted",text:"Cada pomodoro concluído = 1 estação. No fim da rota, o chefão é o exame "+bl+(boss&&boss.passou?" (vencido ✓ em "+brDate(boss.d)+")":"")+"."}),
    h("button",{class:"btn small",text:"📖 Álbum ("+Math.min(r.length,j+1)+"/"+r.length+")",onclick:()=>albumView(l)}),
    blocked?h("button",{class:"btn primary",text:"👹 Enfrentar o chefão "+bl,onclick:()=>{ TAB="trilha"; trilhaSeg="gram"; render(); bossExam($("#main"),l,bl); }}):null,
    missionsBox());
}
function missionsBox(){
  const l=L(), r=dayRec(l), due=dueList(l).length;
  const ms=[["Concluir 1 pomodoro",r.pomo>=1],["Acertar 15 perguntas",r.ok>=15],["Escuta: 1 trecho em 3 passadas",r.esc>=1]];
  const wk=weekKey(), wkPomo=Object.keys(S.hist).filter(d=>weekKey(d)===wk).reduce((a,d)=>a+((S.hist[d].ja||{}).pomo||0)+((S.hist[d].de||{}).pomo||0),0);
  return h("div",{class:"stack",style:"gap:6px"},h("div",{class:"small",style:"font-weight:700",text:"Missões do dia"}),...ms.map(([t,d])=>h("div",{class:"mission"+(d?" done":"")},h("span",{class:"mk",text:d?"✓":""}),h("span",{text:t}))),
    h("div",{class:"mission"+(wkPomo>=5?" done":"")},h("span",{class:"mk",text:wkPomo>=5?"✓":""}),h("span",{text:"Semanal: 5 pomodoros ("+Math.min(wkPomo,5)+"/5)"})));
}
const DIVS=["Bronze","Prata","Ouro","Platina","名人 Meijin"];
function seeded(n){ let x=Math.sin(n)*10000; return x-Math.floor(x); }
function myWeekXP(wk){ return Object.keys(S.hist).filter(d=>weekKey(d)===wk).reduce((a,d)=>a+xpOf(d),0); }
function rivalBase(wk){ let s=0; for(let i=1;i<=14;i++) s+=xpOf(addDays(wk,-i)); return Math.max(40,s/14); } // ritmo real das 2 semanas antes da semana
const RIVALS=[{n:"Kenji",c:"#3F5E8C",f:1.12,d:"estudante de japonês, um pouco à frente"},{n:"Lena",c:"#B0306A",f:.98,d:"estudante de alemão, no seu nível"}];
function rivals(wk,fracOverride){
  wk=wk||weekKey(); const seed=Number(wk.replace(/-/g,"")), base=rivalBase(wk);
  const frac=fracOverride!=null?fracOverride:Math.min(1,(dayDiff(wk,TODAY())+new Date().getHours()/24)/7);
  const list=RIVALS.map((r,i)=>({n:r.n,c:r.c,d:r.d,xp:Math.round(base*7*r.f*frac*(.92+.16*seeded(seed+i)))}));
  list.push({n:"Sombra",c:"#545C66",d:"você de 4 semanas atrás +10%",xp:Math.round(myWeekXP(addDays(wk,-28))*1.10*frac)});
  list.push({n:"Você",me:true,xp:myWeekXP(wk)});
  return list.sort((a,b)=>b.xp-a.xp);
}
function settleLeague(){
  const wk=weekKey(); S.leagueHist=S.leagueHist||[]; if(S.league.week===wk) return;
  if(S.league.week){ // fecha a última semana registrada com o placar final (rivais com a semana inteira)
    const w=S.league.week, me=myWeekXP(w), list=rivals(w,1).filter(x=>!x.me), pos=1+list.filter(x=>x.xp>me).length;
    if(pos===1&&S.league.div<4){ S.league.div++; S.league.lastResult="subiu"; } else if(pos===4&&S.league.div>0){ S.league.div--; S.league.lastResult="desceu"; } else S.league.lastResult="manteve";
    S.leagueHist.unshift({week:w,me,pos,div:S.league.div,rivais:list.map(x=>[x.n,x.xp])}); if(S.leagueHist.length>30) S.leagueHist.length=30;
  }
  S.league.week=wk; save();
}
const RIVAL_LINES={ja:[["今週は負けないよ！","こんしゅうは まけないよ！","Esta semana não vou perder!"],["昨日は二時間も勉強したよ。","きのうは にじかんも べんきょう したよ。","Ontem estudei duas horas inteiras."],["そろそろ追いつかれそうだな。","そろそろ おいつかれそう だな。","Parece que você está quase me alcançando."]],
 de:[["Diese Woche gewinne ich!","","Esta semana eu ganho!"],["Ich habe gestern zwei Stunden gelernt.","","Ontem estudei duas horas."],["Du holst langsam auf, oder?","","Você está me alcançando, né?"]]};
function rivalsCard(){
  settleLeague(); const l=L(), list=rivals(), max=Math.max(...list.map(x=>x.xp),1); const line=RIVAL_LINES[l][new Date().getDate()%3];
  return h("div",{class:"card stack"},h("h3",{text:"Liga da semana · "+DIVS[S.league.div||0]}),
    S.league.lastResult?h("div",{class:"small muted",text:"Semana passada você "+S.league.lastResult+" de divisão."}):null,
    ...list.map((r,i)=>h("div",{class:"rival"+(r.me?" me":"")},h("span",{class:"av",style:r.me?"":"background:"+r.c,text:r.me?"P":r.n[0]}),h("div",{},h("div",{style:"font-weight:"+(r.me?800:600),text:(i+1)+". "+r.n+(r.d?" · ":""),},r.d?h("span",{class:"small muted",text:r.d}):null),h("div",{class:"pbar"},h("i",{style:`width:${100*r.xp/max}%;background:${r.me?"var(--accent)":r.c}`}))),h("b",{class:"num",text:fmt(r.xp)+" XP"}))),
    S.leagueHist&&S.leagueHist.length?h("details",{},h("summary",{class:"small",text:"Semanas anteriores"}),...S.leagueHist.slice(0,8).map(x=>h("div",{class:"small",text:brDate(x.week)+": "+x.pos+"º lugar · "+fmt(x.me)+" XP · "+DIVS[x.div]}))):null,
    h("div",{class:"tiny muted",text:"Os rivais seguem o seu ritmo real das 2 semanas anteriores. XP só vem de acertos."}));
}
function renderRail(){
  const r=$("#rail"); if(!r) return; r.innerHTML="";
  if(!document.body.classList.contains("dex")) return;
  r.append(goalsCard(),knowledgeCard(true),journeyCard());
}
function placePomo(){}

/* ---------------- TRILHA ---------------- */
let trilhaSeg="pal";
function renderTrilha(m){
  const l=L(); m.append(sechead("Trilha","道"));
  const seg=h("div",{class:"row"}); [["pal","Palavras"],["gram","Gramática"],...(l==="ja"?[["kanji","Kanji"]]:[])].forEach(([k,t])=>seg.append(h("button",{class:"btn small"+(trilhaSeg===k?" primary":""),text:t,onclick:()=>{ trilhaSeg=k; render(); }})));
  m.append(seg);
  if(trilhaSeg==="gram") return trilhaGram(m,l);
  if(trilhaSeg==="kanji") return trilhaKanji(m);
  const ws=S.order[l].map(id=>C[l].byId[id]).filter(v=>v&&v.kind==="w");
  const known=ws.filter(isKnown).length, seen=ws.filter(v=>S.items[v.id]&&S.items[v.id].st>0).length;
  m.append(h("div",{class:"card stack"},h("h3",{text:l==="ja"?"Fila do diagnóstico (N3 → N2)":"Palavras do alemão"}),
    h("div",{class:"meter"},h("span",{text:"sabidas"}),h("div",{class:"bar"},h("i",{style:`width:${100*known/Math.max(1,ws.length)}%;background:var(--ok)`}),h("i",{style:`width:${100*(seen-known)/Math.max(1,ws.length)}%;background:var(--accent)`})),h("span",{class:"v",text:known+"/"+ws.length})),
    h("div",{class:"small muted",text:seen+" já vistas · "+known+" sabidas (estágio 5+) · verde = sabida, cor = em estudo"})));
  const list=h("div",{class:"card"}); let lim=120;
  const draw=()=>{ list.innerHTML=""; ws.slice(0,lim).forEach(v=>{ const it=S.items[v.id], st=it?it.st:0;
    list.append(h("div",{class:"row",style:"padding:6px 0;border-top:1px solid var(--line)"},h("b",{lang:l,text:(v.art?v.art+" ":"")+v.w}),l==="ja"&&v.r&&v.r!==v.w?h("span",{class:"kana",text:v.r}):null,h("span",{class:"small",text:v.m}),h("span",{class:"spacer"}),v.src?h("span",{class:"tiny muted",text:v.src==="u"?"❌":v.src==="v"?"🟡":""}):null,h("span",{class:"chip s"+st,text:STAGE[st]}),audioBtn(sayW(v),l))); });
    if(ws.length>lim) list.append(h("button",{class:"btn wide",text:"Mostrar mais",onclick:()=>{ lim+=150; draw(); }})); };
  draw(); m.append(list);
}
function trilhaGram(m,l){
  const lv=[...new Set(C[l].gram.map(g=>g.lvl))];
  lv.forEach(x=>{ const gs=C[l].gram.filter(g=>g.lvl===x); const done=gs.filter(g=>S.items[g.id]&&S.items[g.id].st>=5).length; const boss=S.bosses[l+"-"+x];
    const card=h("div",{class:"card stack"},h("div",{class:"row"},h("h2",{text:x}),h("span",{class:"spacer"}),boss&&boss.passou?h("span",{class:"chip ok",text:"合格 chefão vencido"}):null),
      h("div",{class:"meter"},h("span",{text:"domínio"}),h("div",{class:"bar"},h("i",{style:`width:${100*done/gs.length}%;background:var(--ok)`})),h("span",{class:"v",text:done+"/"+gs.length})),
      h("button",{class:"btn small"+(boss&&boss.passou?"":" primary"),text:"👹 Exame do nível "+x+" (85% para vencer)",onclick:()=>bossExam(m,l,x)}));
    gs.forEach(g=>{ const it=S.items[g.id], st=it?it.st:0;
      card.append(h("div",{class:"unit row"},h("div",{style:"flex:1;min-width:0"},h("b",{lang:l,text:g.t}),h("div",{class:"small muted",text:g.m})),h("span",{class:"chip s"+st,text:STAGE[st]}),
        h("button",{class:"btn small",text:"Estudar",onclick:()=>{ m.innerHTML=""; m.append(h("button",{class:"btn ghost",text:"← Trilha",onclick:render})); const box=h("div",{class:"stack"}); m.append(box);
          box.append(lessonView(g,()=>{ box.innerHTML=""; introduce(g,1); runSeq(box,gramSteps(g,3),r=>{ box.innerHTML=""; box.append(h("div",{class:"card"},h("p",{text:r.ok+" certo(s), "+r.no+" erro(s)."}),h("button",{class:"btn",text:"Voltar",onclick:render}))); }); })); }}))); });
    m.append(card); });
}
/* chefão com 3 vidas: 20 golpes; o 4º erro derrota você */
function bossExam(m,l,lvl){
  m.innerHTML=""; stopAudio();
  const gs=C[l].gram.filter(g=>g.lvl===lvl), ws=shuffle(C[l].words.filter(v=>(v.lvl===lvl||!gs.length)&&S.items[v.id]&&S.items[v.id].st>0)).slice(0,10);
  let steps=shuffle(gs.flatMap(g=>(g.q||[]).map(q=>d=>gxMC(g,q,d,"Chefão")))).slice(0,14).concat(ws.map(v=>d=>vxReverse(v,d)));
  steps=shuffle(steps).slice(0,20);
  if(steps.length<8){ m.append(h("button",{class:"btn ghost",text:"← Trilha",onclick:render}),h("div",{class:"card",text:"Ainda não há perguntas suficientes para enfrentar o chefão "+lvl+". Estude mais pontos e palavras do nível."})); return; }
  let lives=3, hits=0, i=0, ok=0;
  const hp=h("i",{style:"width:100%;background:#A6302A"}), hearts=h("span",{style:"font-size:1.4rem"});
  const head=h("div",{class:"card stack",style:"position:sticky;top:62px;z-index:9"},h("div",{class:"row"},h("h2",{text:"👹 Chefão "+lvl}),h("span",{class:"spacer"}),hearts),h("div",{class:"bar",style:"height:12px"},hp),h("div",{class:"tiny muted",text:"Cada acerto é um golpe. Você tem 3 vidas: o 4º erro encerra a luta."}));
  const draw=()=>{ hearts.textContent="❤️".repeat(Math.max(0,lives))+"🖤".repeat(3-Math.max(0,lives)); hp.style.width=(100*(steps.length-hits)/steps.length)+"%"; };
  const box=h("div",{class:"stack"}); m.append(h("button",{class:"btn ghost",text:"← Desistir",onclick:render}),head,box); draw();
  const end=win=>{ box.innerHTML=""; const pct=Math.round(100*ok/Math.max(1,i)); const prev=S.bosses[l+"-"+lvl]||{};
    S.bosses[l+"-"+lvl]={passou:win||prev.passou,nota:pct,d:TODAY(),lap:Math.floor((S.journey[l]||0)/ROUTE[l].length),tent:(prev.tent||0)+1};
    if(win){ addDay(l,{xp:100}); setTimeout(()=>confetti(120),200); } save(); try{ navigator.vibrate&&navigator.vibrate(win?[60,40,60,40,120]:200); }catch(e){}
    box.append(h("div",{class:"card stack",style:"text-align:center"},h("div",{style:"font-size:3rem",text:win?"🏯":"💀"}),h("h2",{text:win?"合格! Chefão "+lvl+" vencido":"O chefão venceu desta vez"}),
      h("p",{text:win?"+100 XP. A rota da jornada está liberada.":"Você chegou a "+hits+" de "+steps.length+" golpes. Os erros foram para a revisão; tente de novo em alguns dias."}),h("button",{class:"btn primary",text:"Voltar",onclick:render}))); };
  const next=()=>{ if(lives<0) return end(false); if(i>=steps.length) return end(true); box.innerHTML="";
    box.append(steps[i](r=>{ i++; if(r){ ok++; hits++; } else lives--; draw(); if(lives<0) return end(false); next(); })); };
  next();
}
function trilhaKanji(m){
  const map={}; C.ja.words.forEach(v=>[...v.w].filter(c=>/[一-鿿]/.test(c)).forEach(c=>{ (map[c]=map[c]||[]).push(v); }));
  const ks=Object.entries(map).sort((a,b)=>b[1].length-a[1].length);
  m.append(h("div",{class:"card stack"},h("h3",{text:"Kanji das palavras da fila"}),h("p",{class:"small muted",text:"Toque num kanji para ver as palavras em que ele aparece."}),
    h("div",{class:"row"},...ks.slice(0,160).map(([k,vs])=>{ const kn=vs.filter(isKnown).length; return h("button",{class:"btn small",lang:"ja",style:kn===vs.length?"border-color:var(--ok)":"",text:k,onclick:()=>{ const box=$("#kbox"); box.innerHTML=""; box.append(h("h2",{lang:"ja",style:"font-size:3rem",text:k}),...vs.map(v=>h("div",{class:"row"},h("b",{lang:"ja",text:v.w}),h("span",{class:"kana",text:v.r}),h("span",{class:"small",text:v.m}),h("span",{class:"chip s"+((S.items[v.id]||{}).st||0),text:STAGE[(S.items[v.id]||{}).st||0]})))); }}); })),
    h("div",{id:"kbox",class:"stack"})));
}

/* ---------------- PRATICAR ---------------- */
function renderPraticar(m){
  const l=L(); m.append(sechead("Praticar","練"));
  const box=h("div",{class:"stack"});
  const tile=(t,d,fn)=>h("button",{class:"card",style:"text-align:left;cursor:pointer",onclick:()=>{ box.innerHTML=""; fn(box); try{box.scrollIntoView();}catch(e){} }},h("b",{text:t}),h("div",{class:"small muted",text:d}));
  m.append(h("div",{class:"stats",style:"grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"},
    tile("🎧 Maratona de escuta","Frases longas + trechos, sem limite",maratona),
    tile("🗣 Shadowing","Trecho em 3 passadas direto no shadowing",b=>{ const c=choosePassage(l); if(c) b.append(passageView(l,c)); }),
    tile("🎙 Fala","Ouça e repita; o app confere",b=>runSeq(b,falaItems(l).slice(0,5).map(it=>d=>exFala(l,it,d)),r=>b.append(h("p",{text:"Fala: "+r.ok+" boa(s) de "+(r.ok+r.no)+"."})))),
    tile("📖 Leitura","Trechos com áudio por frase",leitura),
    tile("🩹 Banco de erros","Treino com o que você errou",errTrain),
    tile("📝 Ditado","Ouça a frase e escreva",ditadoTreino),
    tile("✍️ Produção","Do significado à palavra: escrever ou falar",producaoTreino),
    tile("🎯 Simulado","20 questões para medir a evolução",simulado),
    tile("📓 Diário de 3 frases","Escreva e copie para o Claude corrigir",diario),
    tile("🏯 Mundo 3D","11 ambientes: explore e ache objetos",mundo3d),
    tile("⚡ Catálogo","Blitz: N2 e alemão A1–B1",catalogMenu)),box);
}
function maratona(box){ const l=L(); let t0=Date.now(), tot={ok:0,no:0,tr:0}; const stat=h("p",{class:"small muted"}); const run=h("div",{class:"stack"}); box.append(h("div",{class:"card stack"},h("h3",{text:"Maratona de escuta"}),stat),run);
  const upd=()=>stat.textContent="⏱ "+Math.floor((Date.now()-t0)/60000)+" min · "+tot.ok+" certas · "+tot.no+" erradas · "+tot.tr+" trecho(s)";
  const cycle=()=>{ run.innerHTML=""; upd(); runSeq(run,pickLong(l,5).map(it=>d=>exSentence(l,it,ok=>{ tot[ok?"ok":"no"]++; upd(); d(ok); })),()=>{ const c=choosePassage(l); if(!c){ cycle(); return; } run.innerHTML=""; run.append(passageView(l,c,end=>{ tot.tr++; upd(); end.append(h("button",{class:"btn primary",text:"Continuar maratona",onclick:cycle})); })); }); };
  cycle(); }
function leitura(box){ const l=L(); C[l].trechos.forEach(t=>{ const c=h("details",{class:"card"},h("summary",{lang:l,text:t.titulo+" · "+t.lvl}),...t.frases.map(f=>h("div",{class:"line"},audioBtn(f[0],l),h("div",{},h("div",{class:"jp",lang:l,text:f[0]}),l==="ja"&&f[1]?h("div",{class:"kana",text:f[1]}):null,h("details",{},h("summary",{class:"small",text:"tradução"}),h("div",{class:"pt small",text:f[2]}))))),
  ...(t.perguntas||[]).map(q=>{ const b=h("div",{class:"stack"},h("b",{text:q[0]})); b.append(mcBlock(q.slice(1),0,ok=>tally(l,"esc",ok,ok?4:1))); return b; })); box.append(c); }); }
function errTrain(box){ const l=L(); const ids=[...new Set(S.errs.filter(e=>e.lang===l).map(e=>e.id))].map(id=>C[l].byId[id]).filter(Boolean).slice(0,10);
  if(!ids.length){ box.append(h("div",{class:"card",text:"Sem erros guardados. Ótimo sinal!"})); return; }
  box.append(h("div",{class:"card stack"},h("h3",{text:"Banco de erros"}),h("ul",{class:"errlist"},...S.errs.filter(e=>e.lang===l).slice(0,12).map(e=>h("li",{},h("s",{class:"muted",lang:l,text:e.erro}),h("br"),h("b",{lang:l,text:e.certo}),h("div",{class:"tiny muted",text:e.ponto+" · acertos depois: "+e.acertos+"/3"}))))));
  const run=h("div",{class:"stack"}); box.append(run); runSeq(run,ids.map(reviewStep),r=>run.append(h("p",{text:"Treino: "+r.ok+" certo(s), "+r.no+" erro(s). Um erro sai do banco após 3 acertos em dias diferentes."})),{requeue:true}); }

/* ---------------- REVISAR ---------------- */
function renderRevisar(m){
  const l=L(), due=dueList(l); m.append(sechead("Revisar","復"));
  const box=h("div",{class:"stack"});
  m.append(h("div",{class:"card stack"},h("h3",{text:due.length?due.length+" item(ns) para revisar hoje":"Nada vencido hoje ✓"}),
    due.length?h("button",{class:"btn primary",text:"Revisar agora",onclick:()=>{ box.innerHTML=""; runSeq(box,due.slice(0,60).map(reviewStep),r=>{ addDay(l,{rev:r.ok+r.no}); box.innerHTML=""; box.append(h("div",{class:"card",text:"Revisão feita: "+r.ok+" certo(s), "+r.no+" erro(s)."})); refreshChrome(); },{requeue:true}); }}):null),box);
  const lee=leeches(l);
  m.append(h("div",{class:"card stack"},h("h3",{text:"Sanguessugas ("+lee.length+")"}),h("p",{class:"small muted",text:"Itens esquecidos 3 vezes ou mais. Repetir não resolve; um gancho resolve: uma palavra em português com som parecido + uma cena absurda com o significado (método da palavra-chave)."}),
    ...lee.map(v=>{ const it=S.items[v.id]; const ta=h("textarea",{rows:"2",placeholder:"Seu gancho…",value:it.mnemo||""});
      return h("div",{class:"stack",style:"gap:6px;border-top:1px solid var(--line);padding-top:8px"},h("div",{class:"row"},h("b",{lang:l,style:"font-size:1.2rem",text:v.w}),v.r?h("span",{class:"kana",text:v.r}):null,h("span",{text:"= "+v.m}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),ta,
        h("div",{class:"row"},h("button",{class:"btn small",text:"Salvar gancho",onclick:()=>{ it.mnemo=ta.value.trim(); save(); toast("Gancho salvo"); }}),null)); })));
}

/* ---------------- PROGRESSO ---------------- */
function renderProgresso(m){
  const l=L(); m.append(sechead("Progresso","進"));
  m.append(rivalsCard());
  m.append(horasCard()); { const sc=simuladosCard(l); if(sc) m.append(sc); }
  const n3=C.ja.words.filter(v=>v.lvl==="N3"); const jaKnown=DATA.jaKnown.length+n3.filter(isKnown).length;
  const days=Object.keys(S.hist), mins=days.reduce((a,d)=>a+((S.hist[d].ja||{}).min||0)+((S.hist[d].de||{}).min||0),0), sh=days.reduce((a,d)=>a+((S.hist[d].ja||{}).sh||0)+((S.hist[d].de||{}).sh||0),0);
  m.append(h("div",{class:"stats"},h("div",{class:"stat"},h("b",{text:fmt(l==="ja"?jaKnown:C.de.words.filter(isKnown).length)}),h("span",{text:l==="ja"?"palavras sabidas (N5–N3)":"palavras sabidas"})),h("div",{class:"stat"},h("b",{text:fmt(mins)}),h("span",{text:"minutos"})),h("div",{class:"stat"},h("b",{text:streak()}),h("span",{text:"dias seguidos"})),h("div",{class:"stat"},h("b",{text:fmt(sh)}),h("span",{text:"repetições de shadowing"}))));
  const sk=S.skills[l];
  m.append(h("div",{class:"card stack"},h("h3",{text:"Habilidades (1–10)"}),...Object.keys(SKN).map(k=>h("div",{class:"meter"},h("span",{text:SKN[k]}),h("div",{class:"bar"},h("i",{style:`width:${sk[k]*10}%;background:var(--accent)`})),h("span",{class:"v",text:sk[k]+"/10"}))),
    h("p",{class:"tiny muted",text:"Reavaliadas a cada 3 sessões: sobe com ≥ 85% de acerto (e 'quase tudo' na 3ª passada da escuta); desce com < 60% duas vezes."})));
  if(l==="ja"){ const ww=C.ja.words; const kn=ww.filter(isKnown).length;
    m.append(h("div",{class:"card stack"},h("h3",{text:"Japonês por nível"}),
      h("div",{class:"meter"},h("span",{text:"N5"}),h("div",{class:"bar"},h("i",{style:"width:100%;background:var(--ok)"})),h("span",{class:"v",text:"~100%"})),
      h("div",{class:"meter"},h("span",{text:"N4"}),h("div",{class:"bar"},h("i",{style:"width:98%;background:var(--ok)"})),h("span",{class:"v",text:"~98%"})),
      h("div",{class:"meter"},h("span",{text:"N3"}),h("div",{class:"bar"},h("i",{style:`width:${100*(1707+kn)/2078}%;background:var(--ok)`})),h("span",{class:"v",text:Math.round(100*(1707+kn)/2078)+"%"})),
      catMeter("n2","N2")));
  } else m.append(h("div",{class:"card stack"},h("h3",{text:"Alemão"}),S.deDiagDone?catMeter("de","A1–B1"):h("p",{text:"Diagnóstico ainda não feito: Praticar → Catálogo ⚡ → Alemão."})));
  // mapa de calor
  const heat=h("div",{class:"days"}); const start=addDays(weekKey(),-13*7);
  for(let i=0;i<14*7;i++){ const d=addDays(start,i), r=S.hist[d]||{}; const ja=r.ja&&r.ja.pomo, de=r.de&&r.de.pomo; heat.append(h("span",{class:"day"+(ja&&de?" both":ja?" ja":de?" de":""),title:brDate(d)})); }
  const fc=h("div",{class:"fcast"}); const counts=[...Array(7)].map((_,i)=>{ const d=addDays(TODAY(),i); return Object.entries(S.items).filter(([id,it])=>it.st>0&&C[l].byId[id]&&(i===0?it.due<=d:it.due===d)).length; }); const mx=Math.max(1,...counts);
  counts.forEach((c,i)=>fc.append(h("div",{class:"fc"},h("b",{class:"tiny",text:c}),h("i",{style:`height:${70*c/mx}%`}),h("span",{text:i===0?"hoje":brDate(addDays(TODAY(),i))}))));
  m.append(h("div",{class:"card stack"},h("h3",{text:"14 semanas"}),heat,h("div",{class:"tiny muted",text:"vermelho = japonês · dourado = alemão · as duas cores = os dois idiomas no dia"})),h("div",{class:"card stack"},h("h3",{text:"Revisões dos próximos 7 dias"}),fc));
  m.append(knowledgeCard());
  m.append(painelCard());
  m.append(h("div",{class:"card stack"},h("h3",{text:"Backup"}),h("div",{class:"row"},h("button",{class:"btn",text:"⬇ Exportar backup",onclick:exportBackup}),h("button",{class:"btn",text:"📋 Copiar backup",onclick:()=>{ S.lastBackup=TODAY(); save(); copyText(JSON.stringify(S)); }}),h("button",{class:"btn",text:"⬆ Importar backup",onclick:()=>importBox("backup")})),
    h("p",{class:"tiny muted",text:"Backup automático das últimas 3 sessões guardado no aparelho. "+(STORAGE_OK?"O armazenamento está funcionando.":"⚠️ O armazenamento NÃO está funcionando aqui.")})));
  m.append(badgesCard(),voiceCard(),settingsCard());
}
function catMeter(key,label){ const c=S.catalog[key]; if(!c||!c.est) return h("div",{class:"meter"},h("span",{text:label}),h("div",{class:"bar"}),h("span",{class:"v",text:"—"}));
  return h("div",{class:"meter"},h("span",{text:label}),h("div",{class:"bar"},h("i",{style:`width:${c.est*100}%;background:var(--accent)`})),h("span",{class:"v",text:"~"+Math.round(c.est*100)+"%"})); }
function settingsCard(){
  const sel=(label,val,opts,set)=>h("label",{class:"row small"},h("span",{style:"min-width:9em",text:label}),(()=>{ const s=h("select",{class:"btn small"}); opts.forEach(([v,t])=>s.append(h("option",{value:v,text:t}))); s.value=val; s.onchange=()=>set(s.value); return s; })());
  const vs=l=>{ const list=VOICES.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(l)); return list.length?sel("Voz "+(l==="ja"?"japonês":"alemão"),(S.settings.voice||{})[l]||"",[["","automática"],...list.map(v=>[v.name,v.name])],x=>{ S.settings.voice[l]=x; save(); }):h("div",{class:"warnbox small",text:"Sem voz de "+(l==="ja"?"japonês":"alemão")+" neste aparelho. No Android: Configurações › Gerenciamento geral › Saída de conversão de texto em voz › mecanismo do Google › Instalar dados de voz › "+(l==="ja"?"日本語":"Deutsch")+"."}); };
  return h("div",{class:"card stack"},h("h3",{text:"Configurações"}),
    sel("Tema",S.settings.theme,[["auto","automático (escuro à noite)"],["light","claro"],["dark","escuro"]],v=>{ S.settings.theme=v; save(); applyTheme(); }),
    sel("Avançar sozinho quando acertar",S.settings.autoNext===false?"nao":"sim",[["sim","sim (depois do áudio)"],["nao","não, eu toco em Continuar"]],v=>{ S.settings.autoNext=v==="sim"; save(); }),
    sel("Vibrar ao acertar/errar",S.settings.vibra===false?"nao":"sim",[["sim","sim"],["nao","não"]],v=>{ S.settings.vibra=v==="sim"; save(); }),
    sel("Mundo 3D",S.settings.w3dSimples?"simples":"3d",[["3d","3D completo (modelos, luz e sombra)"],["simples","simples (celular lento)"]],v=>{ S.settings.w3dSimples=v==="simples"; save(); }),
    sel("Leitura em kana",S.settings.kana===false?"off":"on",[["on","sempre visível"],["off","escondida (toque para ver)"]],v=>{ S.settings.kana=v==="on"; save(); applyKana(); }),
    sel("Modo DeX",S.settings.dex,[["auto","automático (tela larga + mouse)"],["on","sempre"],["off","nunca"]],v=>{ S.settings.dex=v; save(); applyDex(); render(); }),
    sel("Dias de alemão",S.settings.dayRule.de.join(","),[["2,4,6","ter/qui/sáb (padrão)"],["1,3,5","seg/qua/sex"],["6,0","fim de semana"],["","nenhum (só japonês)"]],v=>{ const de=v?v.split(",").map(Number):[]; S.settings.dayRule={de,ja:[0,1,2,3,4,5,6].filter(d=>!de.includes(d))}; save(); render(); }),
    h("label",{class:"row small"},h("input",{type:"checkbox",checked:S.settings.blitzTheme,onchange:e=>{ S.settings.blitzTheme=e.target.checked; save(); }}),"Tema anime no Blitz"),
    vs("ja"),vs("de"), h("div",{class:"tiny muted",text:"Language Master "+APP_VERSION+" · dados v"+SCHEMA}));
}
function exportBackup(){ S.lastBackup=TODAY(); save(); const txt=JSON.stringify(S); toast("💾 Backup baixado (pasta Downloads)."); try{ const a=h("a",{href:URL.createObjectURL(new Blob([txt],{type:"application/json"})),download:"language-master-backup-"+TODAY()+".json"}); document.body.append(a); a.click(); a.remove(); }catch(e){ copyText(txt); } }
function importBox(kind){
  const ta=h("textarea",{rows:"8",placeholder:kind==="backup"?"Cole aqui o backup (JSON)":"Cole aqui o pacote JSON que o Gemini gerou"});
  const box=h("div",{class:"card stack",style:"position:fixed;inset:8% 4%;z-index:70;overflow:auto"},h("h3",{text:kind==="backup"?"Importar backup":"Importar pacote"}),ta,
    h("div",{class:"row"},h("button",{class:"btn primary",text:"Importar",onclick:()=>{ try{ const raw=ta.value.trim().replace(/^```(json)?/,"").replace(/```$/,""); const o=JSON.parse(raw);
      if(kind==="backup"){ if(!o.items||!o.order) throw new Error("Isso não parece um backup do Language Master."); S=migrate(o); saveNow(); location.reload(); return; }
      const err=validatePack(o); if(err) throw new Error(err);
      const r=mergePack(o); S.packs=(S.packs||[]).filter(p=>p.id!==o.id).concat([o]); ["ja","de"].forEach(l=>{ const k=new Set(S.order[l]); C[l].words.forEach(v=>{ if(!k.has(v.id)) S.order[l].push(v.id); }); }); JA_INDEX=null; saveNow();
      box.remove(); toast("Pacote importado: +"+r.w+" palavras, +"+r.t+" trechos, +"+r.g+" pontos, +"+r.f+" fala"+(r.cfg&&r.cfg.length?" · ajustes: "+r.cfg.join(", "):""),6000); render();
    }catch(e){ toast("Erro: "+e.message,6000); } }}),h("button",{class:"btn",text:"Cancelar",onclick:()=>box.remove()})));
  document.body.append(box);
}

/* ---------------- teclado (DeX) ---------------- */
document.addEventListener("keydown",e=>{
  if(e.target.matches("input,textarea,select")) return;
  if(document.body.classList.contains("bz-on")) return;
  const n=Number(e.key); if(n>=1&&n<=4){ const bs=$$(".opt[data-k]:not(:disabled)"); const b=bs.find(x=>x.dataset.k===e.key); if(b){ b.click(); e.preventDefault(); } return; }
  if(e.key===" "||e.key==="r"||e.key==="R"){ if(LAST_AUDIO){ LAST_AUDIO(); e.preventDefault(); } return; }
  if(e.key==="s"||e.key==="S"){ const b=$$("button").find(x=>x.textContent==="Devagar"); b&&b.click(); return; }
  if(e.key==="Enter"){ const bs=$$("#main .btn.primary").filter(x=>!x.disabled&&x.offsetParent); const b=bs[bs.length-1]; if(b){ b.click(); e.preventDefault(); } }
});

/* ---------------- início ---------------- */
function boot(){
  loadState(); if(S.lastBak!==TODAY()&&Object.keys(S.items||{}).length){ rotateBackup(); S.lastBak=TODAY(); } buildContent(); buildAudioIndex(); applyTheme(); applyDex(); applyKana(); persistStorage(); loadExtra(); setInterval(applyTheme,600000);
  try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme); matchMedia("(min-width: 980px) and (pointer: fine)").addEventListener("change",()=>{ const was=document.body.classList.contains("dex"); applyDex(); if(was!==document.body.classList.contains("dex")) render(); }); }catch(e){}
  const navs=$$("[data-tabs]"); navs.forEach(nv=>TABS.forEach(([k,ic,t])=>nv.append(h("button",{role:"tab","data-tab":k,"aria-selected":String(k===TAB),onclick:()=>selectTab(k)},h("span",{class:"ic",text:ic}),h("span",{text:t}),k==="revisar"?h("span",{class:"badge dueBadge",hidden:true,text:"0"}):null))));
  $$(".switch").forEach(sw=>["ja","de"].forEach(l=>sw.append(h("button",{type:"button","data-lang":l,"aria-pressed":"false",text:l==="ja"?"日本語":"Deutsch",onclick:()=>{ if(P.running){ toast("Termine ou encerre o pomodoro antes de trocar o idioma."); return; } setLang(l); }}))));
  if(S.loads===1) S.lang=dayLang();
  setLang(S.lang); autoFreeze(); lastRank=rankOf(S.xp||0).lv; save();
  if(!S.tutorialSeen) setTimeout(howToPlay,500);
}
document.addEventListener("DOMContentLoaded",boot);
