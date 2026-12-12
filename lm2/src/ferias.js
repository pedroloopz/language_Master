/* ===== v2.11 — Férias: simulado, horas de estudo, diário de 3 frases, banco de erros no pomodoro ===== */

/* ---------- horas de estudo ---------- */
const FERIAS_INI="2026-12-21", FERIAS_FIM="2027-01-31";
function minutosDe(l,filtro){ return Object.keys(S.hist).filter(d=>!filtro||filtro(d)).reduce((a,d)=>a+((S.hist[d][l]||{}).min||0),0); }
function hm(min){ min=Math.round(min); const hh=Math.floor(min/60), mm=min%60; return hh?(hh+" h "+(mm?pad(mm)+" min":"")):(mm+" min"); }
function horasCard(){
  const wk=weekKey(), noFerias=d=>d>=FERIAS_INI, naSemana=d=>weekKey(d)===wk;
  const linha=(rot,l)=>h("tr",{},h("td",{text:rot}),h("td",{text:hm(minutosDe(l,naSemana))}),h("td",{text:hm(minutosDe(l,noFerias))}),h("td",{text:hm(minutosDe(l))}));
  const pomHoje=((S.hist[TODAY()]||{}).ja||{}).pomo||0, pomHojeDe=((S.hist[TODAY()]||{}).de||{}).pomo||0;
  return h("div",{class:"card stack"},h("h3",{text:"⏱ Horas de estudo"}),
    h("table",{class:"tabela-horas",style:"width:100%;border-collapse:collapse;text-align:left"},
      h("tr",{},h("th",{text:""}),h("th",{text:"Semana"}),h("th",{text:"Férias (desde 21/12)"}),h("th",{text:"Total"})),
      linha("🇯🇵 Japonês","ja"),linha("🇩🇪 Alemão","de")),
    h("p",{class:"small muted",text:"Hoje: "+pomHoje+" pomodoro(s) de japonês e "+pomHojeDe+" de alemão (limite: 6 no dia)."}));
}

/* ---------- simulado ---------- */
const SIM_N={gram:8,voc:8,esc:4};
function simItens(l){
  const out=[];
  const gramLvl=l==="ja"?["N3","N2"]:["A2","B1"];
  const qs=[]; C[l].gram.filter(g=>gramLvl.includes(g.lvl)).forEach(g=>(g.q||[]).forEach(q=>qs.push([g,q])));
  shuffle(qs).slice(0,SIM_N.gram).forEach(([g,q])=>out.push({tipo:"gram",g,q}));
  const ws=shuffle(C[l].words.filter(v=>v.m&&v.w));
  ws.slice(0,SIM_N.voc).forEach(v=>out.push({tipo:"voc",v}));
  ws.slice(SIM_N.voc,SIM_N.voc+SIM_N.esc).forEach(v=>out.push({tipo:"esc",v}));
  return out;
}
function simPasso(l,it,parcial){ return done=>{
  const card=h("div",{class:"card ex-card"});
  const fim=ok=>{ parcial[it.tipo][ok?0:1]++; card.append(contBtn(()=>done(ok))); };
  if(it.tipo==="gram"){
    const [s,opts,kana,pt]=it.q, parts=s.split(BLANK), full=parts.join(opts[0]);
    card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:"Simulado · gramática"})),
      h("div",{class:"prompt",lang:l},parts[0],h("span",{style:"display:inline-block;min-width:3em;border-bottom:2px solid var(--accent)",text:" "}),parts[1]||""),
      mcBlock(opts,0,ok=>{ card.append(h("div",{class:"small",lang:l,text:full}),l==="ja"&&kana?h("div",{class:"kana small",text:kana}):null,h("div",{class:"pt small",text:pt})); fim(ok); },{lang:l}));
  } else {
    const v=it.v, opts=[v.m,...distractors(l,v,"m",3)];
    const ouvir=it.tipo==="esc";
    card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:ouvir?"Simulado · escuta":"Simulado · vocabulário"})),
      ouvir?h("button",{class:"btn",type:"button",text:"🔊 Ouvir de novo",onclick:()=>speak(v.w,l)}):h("div",{class:"prompt",lang:l,text:v.w}),
      mcBlock(opts,0,ok=>{ card.append(h("div",{lang:l,text:v.w+(v.r&&v.r!==v.w?" · "+v.r:"")})); fim(ok); }));
    if(ouvir) setTimeout(()=>speak(v.w,l),300);
  }
  return card; }; }
function simulado(box){
  const l=L(), itens=simItens(l);
  S.simulados=S.simulados||{ja:[],de:[]}; S.simulados[l]=S.simulados[l]||[];
  const hist=S.simulados[l];
  box.append(h("div",{class:"card stack"},h("h3",{text:"🎯 Simulado "+(l==="ja"?"(N3 → N2)":"(A2 → B1)")}),
    h("p",{class:"small",text:"20 questões: 8 de gramática, 8 de vocabulário e 4 de escuta. Não mexe na sua revisão espaçada. Faça no 1º dia das férias e repita toda semana para ver a evolução."}),
    hist.length?h("p",{class:"small muted",text:"Último: "+hist[hist.length-1].pct+"% em "+brDate(hist[hist.length-1].d)+"."}):null));
  const run=h("div",{class:"stack"}); box.append(run);
  const parcial={gram:[0,0],voc:[0,0],esc:[0,0]};
  runSeq(run,itens.map(it=>simPasso(l,it,parcial)),r=>{
    const pct=Math.round(100*r.ok/Math.max(1,r.ok+r.no)), p=k=>Math.round(100*parcial[k][0]/Math.max(1,parcial[k][0]+parcial[k][1]));
    hist.push({d:TODAY(),pct,gram:p("gram"),voc:p("voc"),esc:p("esc")}); save();
    run.append(h("div",{class:"card stack"},h("h3",{text:"Resultado: "+pct+"%"+(pct>=80?" · ✨ Ótimo!":"")}),
      h("p",{text:"Gramática "+p("gram")+"% · Vocabulário "+p("voc")+"% · Escuta "+p("esc")+"%"}),
      h("p",{class:"small muted",text:pct>=80?"Nível firme. Pode acelerar o conteúdo novo.":pct>=60?"Bom caminho. Foque no ponto mais baixo nos próximos pomodoros.":"Base ainda frágil: priorize revisão e banco de erros."})));
    if(pct>=80) try{ fanfarra("perfeito"); }catch(e){}
  },{ateOFim:true});
}
function simuladosCard(l){
  const hist=((S.simulados||{})[l])||[]; if(!hist.length) return null;
  return h("div",{class:"card stack"},h("h3",{text:"🎯 Simulados"}),
    ...hist.slice(-8).map(x=>h("div",{class:"meter"},h("span",{text:brDate(x.d)}),h("div",{class:"bar"},h("i",{style:`width:${x.pct}%;background:var(--accent)`})),h("span",{class:"v",text:x.pct+"%"}))),
    h("p",{class:"tiny muted",text:"G = gramática, V = vocabulário, E = escuta · último: G "+hist[hist.length-1].gram+"% · V "+hist[hist.length-1].voc+"% · E "+hist[hist.length-1].esc+"%"}));
}

/* ---------- diário de 3 frases ---------- */
function copiar(txt){ try{ navigator.clipboard.writeText(txt).then(()=>toast("Copiado! Cole no Claude para corrigir."),()=>copyFallback(txt)); }catch(e){ copyFallback(txt); } }
function copyFallback(txt){ const ta=h("textarea",{style:"width:100%;height:40vh"}); ta.value=txt;
  const box=h("div",{class:"card stack",style:"position:fixed;inset:10% 4%;z-index:70;overflow:auto"},h("b",{text:"Copie o texto abaixo (segure e selecione tudo)"}),ta,h("button",{class:"btn primary",text:"Fechar",onclick:()=>box.remove()}));
  document.body.append(box); ta.select(); }
function diario(box){
  const l=L(); S.diario=S.diario||{ja:[],de:[]}; S.diario[l]=S.diario[l]||[];
  const lista=S.diario[l], hoje=lista.find(x=>x.d===TODAY());
  const ta=h("textarea",{lang:l,rows:"5",style:"width:100%;font-size:1.05rem",placeholder:l==="ja"?"今日は…（3文で、今日あったことを書いてみよう）":"Heute habe ich … (3 Sätze über deinen Tag)"});
  if(hoje) ta.value=hoje.t;
  ta.oninput=()=>{ const x=lista.find(y=>y.d===TODAY()); if(x) x.t=ta.value; else lista.push({d:TODAY(),t:ta.value}); save(); };
  const pedido=()=>(l==="ja"?"Corrija meu japonês (nível N3→N2). Mostre a versão corrigida com furigana, explique cada erro em português e sugira uma forma mais natural:\n\n":"Corrija meu alemão (nível A2→B1). Mostre a versão corrigida, explique cada erro em português e sugira uma forma mais natural:\n\n")+ta.value;
  box.append(h("div",{class:"card stack"},h("h3",{text:"📓 Diário de 3 frases"}),
    h("p",{class:"small",text:"Escreva 3 frases sobre o seu dia. Use uma gramática que você estudou hoje. Depois toque em copiar e cole no Claude para receber a correção."}),
    ta,h("div",{class:"row"},
      h("button",{class:"btn primary",type:"button",text:"📋 Copiar para corrigir",onclick:()=>{ if(!ta.value.trim()){ toast("Escreva pelo menos uma frase."); return; } addDay(l,{xp:hoje?0:10}); copiar(pedido()); }}),
      h("span",{class:"small muted",text:lista.filter(x=>x.t&&x.t.trim()).length+" dia(s) escritos"}))));
  const ant=lista.filter(x=>x.d!==TODAY()&&x.t&&x.t.trim()).slice(-5).reverse();
  if(ant.length) box.append(h("div",{class:"card stack"},h("h3",{text:"Dias anteriores"}),...ant.map(x=>h("div",{},h("div",{class:"tiny muted",text:brDate(x.d)}),h("div",{lang:l,text:x.t})))));
}

/* ---------- banco de erros dentro do pomodoro ---------- */
function errosDoPomodoro(l,n){
  const feitos=((S.hist[TODAY()]||{})[l]||{}).pomo||0;
  if(feitos%2!==1) return [];   // 2º, 4º e 6º pomodoro do dia no idioma
  return [...new Set(S.errs.filter(e=>e.lang===l).map(e=>e.id))].map(id=>C[l].byId[id]).filter(Boolean).slice(0,n||5);
}
