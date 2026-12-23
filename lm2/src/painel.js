/* ===================== Painel "Está funcionando?" (v2.6) =====================
   1) retenção real nas revisões (o FSRS mira 90 %) · 2) palavras sabidas por semana · 3) re-teste mensal do catálogo */
function logRet(v,ok){ const l=v.lang||S.lang, d=TODAY(); S.ret=S.ret||{}; const r=S.ret[d]=S.ret[d]||{}; const x=r[l]=r[l]||[0,0]; x[0]++; if(ok) x[1]++; }
function retencao(l,dias){ let n=0,ok=0; for(let i=0;i<dias;i++){ const x=((S.ret||{})[addDays(TODAY(),-i)]||{})[l]; if(x){ n+=x[0]; ok+=x[1]; } } return {n,ok,p:n?ok/n:null}; }
function snapKnow(){ try{ const k=knowledge(), w=weekKey(); S.kHist=S.kHist||{}; S.kHist[w]={ja:k.jaTotal,de:k.deTotal}; }catch(e){} }
const mesKey=()=>TODAY().slice(0,7);
/* palavras marcadas ✅ no catálogo do idioma, para o re-teste */
function retestPool(l){ const out=[]; Object.keys(CAT).filter(k=>CAT[k].lang===l).forEach(k=>{ const c=S.catalog[k]; if(!c) return; const it=catItems(k);
  for(const i in c.ans) if(c.ans[i]==="k"&&!it[i].fora) out.push({k,i:+i,w:it[i]}); }); return out; }
function painelCard(){ const l=L(); snapKnow();
  const r30=retencao(l,30), r7=retencao(l,7);
  const msg=r30.n<20?"Ainda poucas revisões para medir (precisa de 20). Siga no pomodoro.":
    r30.p>=.93?"Você está lembrando mais do que a meta: dá para aprender mais palavras novas por dia.":
    r30.p>=.85?"Na meta: o espaçamento das revisões está certo para você.":
    "Abaixo da meta: aprenda menos palavras novas por uns dias e faça as revisões em dia.";
  const ws=Object.keys(S.kHist||{}).sort().slice(-8), vals=ws.map(w=>S.kHist[w][l]||0), mx=Math.max(1,...vals), mn=Math.min(...vals,mx);
  const delta=vals.length>1?vals[vals.length-1]-vals[vals.length-2]:0;
  const bars=h("div",{class:"kbars"},...ws.map((w,i)=>h("div",{class:"kbar",title:brDate(w)+": "+fmt(vals[i])},h("i",{style:`height:${8+92*(vals[i]-mn)/Math.max(1,mx-mn)}%`}),h("span",{class:"tiny",text:brDate(w)}))));
  const mes=(S.reteste||{})[mesKey()+":"+l], pool=retestPool(l);
  return h("div",{class:"card stack"},h("h3",{text:"Está funcionando? 🔬"}),
    h("div",{class:"meter"},h("span",{text:"Retenção 30 dias"}),h("div",{class:"bar"},h("i",{class:"grow",style:`width:${(r30.p||0)*100}%;background:${r30.p==null?"var(--line)":r30.p>=.85?"var(--ok)":"var(--accent)"}`})),h("span",{class:"v",text:r30.p==null?"—":Math.round(r30.p*100)+"%"})),
    h("div",{class:"tiny muted",text:"Revisões certas / feitas: "+r30.ok+"/"+r30.n+" (7 dias: "+(r7.p==null?"—":Math.round(r7.p*100)+"%")+") · meta do FSRS: 90%"}),
    h("div",{class:"small",text:msg}),
    h("div",{class:"small",style:"font-weight:700;margin-top:6px",text:"Palavras sabidas por semana"+(delta?" · "+(delta>0?"+":"")+fmt(delta)+" nesta semana":"")}),
    ws.length>1?bars:h("div",{class:"tiny muted",text:"O gráfico aparece a partir da 2ª semana."}),
    h("div",{class:"small",style:"font-weight:700;margin-top:6px",text:"Re-teste do mês (catálogo)"}),
    mes?h("div",{class:"small",text:"Feito em "+brDate(mes.d)+": das palavras que você marcou ✅, sabia mesmo "+Math.round(100*mes.ok/mes.n)+"% ("+mes.ok+"/"+mes.n+"). A estimativa do catálogo já usa esse número."}):
      pool.length>=10?h("button",{class:"btn primary",text:"Fazer o re-teste (20 palavras, 3 min)",onclick:e=>{ const box=e.target.closest(".card"); box.innerHTML=""; reteste(box,l); }}):
      h("div",{class:"tiny muted",text:"Libera quando houver pelo menos 10 palavras ✅ no catálogo deste idioma."}));
}
function reteste(box,l){ const pool=retestPool(l), its=shuffle(pool).slice(0,20);
  box.append(h("h3",{text:"Re-teste do mês"}),h("p",{class:"small",text:"Palavras que você marcou ✅ no catálogo. Escolha o significado. Sem pressa: o objetivo é medir, não acertar tudo."}));
  const run=h("div",{class:"stack"}); box.append(run); let ok=0,n=0;
  runSeq(run,its.map(x=>d=>{ const all=catItems(x.k), opts=[x.w.m,...shuffle(all.filter(y=>!y.fora&&y.m!==x.w.m)).slice(0,3).map(y=>y.m)];
      const card=h("div",{class:"card ex-card"}); const l2=CAT[x.k].lang;
      card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:"Re-teste"}),h("span",{text:CAT[x.k].title})),h("div",{class:"prompt center"},h("b",{lang:l2,style:"font-size:1.6rem",text:x.w.w}),x.w.r&&x.w.r!==x.w.w?h("div",{class:"kana",text:x.w.r}):null),
        mcBlock(opts,0,(good)=>{ n++; if(good) ok++; const c=S.catalog[x.k]; c.chk[x.i]=good; if(!good){ c.ans[x.i]="v"; catToQueue(x.k,x.i,"v"); } save();
          card.append(feedback(good,good?"Certo":"Era: "+x.w.m),contBtn(()=>d(good),null,good)); }));
      return card; }),
    ()=>{ S.reteste=S.reteste||{}; S.reteste[mesKey()+":"+l]={d:TODAY(),n,ok}; save();
      run.append(h("div",{class:"card"},h("p",{text:"Seu ✅ vale "+Math.round(100*ok/Math.max(1,n))+"% ("+ok+"/"+n+"). As que você errou foram para a fila de estudo, e a estimativa do catálogo foi recalculada."}),h("button",{class:"btn",text:"Voltar",onclick:render}))); });
}

/* ===================== v2.12: re-teste cego semanal + calibração (relatório de pesquisa, §8) =====================
   20 palavras que o app já considera sabidas há 14+ dias, sem aviso. Antes da resposta: "quão certo você está?".
   O acerto é a retenção real; certeza × acerto mostra a ilusão de saber. Erro volta para a revisão (FSRS). */
const CONF=[["c","Tenho certeza"],["a","Acho que sei"],["x","Chute"]];
function cegoPool(l){ const t=TODAY(); return C[l].words.filter(v=>{ const it=S.items[v.id]; return it&&it.st>=4&&it.intro&&dayDiff(it.intro,t)>=14&&v.m; }); }
const cegoKey=l=>weekKey()+":"+l;
function calibracao(l){ const a=((S.calib||{})[l])||[], out={}; CONF.forEach(([k])=>{ const xs=a.filter(x=>x[0]===k); out[k]={n:xs.length,p:xs.length?xs.filter(x=>x[1]).length/xs.length:null}; }); return out; }
function retCegoHome(l){
  const feito=(S.retCego||{})[cegoKey(l)], pool=cegoPool(l), cal=calibracao(l).c;
  const ult=Object.keys(S.retCego||{}).filter(k=>k.endsWith(":"+l)).sort().pop(), u=ult&&S.retCego[ult];
  const linha=u?"Retenção real: "+Math.round(100*u.ok/Math.max(1,u.n))+"% ("+u.ok+"/"+u.n+", "+brDate(u.d)+")"+(cal.n>=5?" · com 'certeza' você acerta "+Math.round(100*cal.p)+"%":""):"Ainda sem re-teste cego neste idioma.";
  if(!feito&&pool.length<10) return u?h("div",{class:"card"},h("span",{class:"eyebrow",text:"🪞 Re-teste cego"}),h("p",{class:"small",text:linha})):null;
  return h("div",{class:"card stack"},h("span",{class:"eyebrow",text:"🪞 Re-teste cego da semana"}),h("p",{class:"small",text:linha}),
    feito?h("div",{class:"tiny muted",text:"Feito esta semana. O próximo libera na segunda."}):
      h("button",{class:"btn",text:"Fazer agora (20 palavras, ~4 min)",onclick:e=>{ const box=e.target.closest(".card"); box.innerHTML=""; retesteCego(box,l); }}));
}
function retesteCego(box,l){
  const its=shuffle(cegoPool(l)).slice(0,20); S.calib=S.calib||{ja:[],de:[]}; S.calib[l]=S.calib[l]||[];
  box.append(h("h3",{text:"🪞 Re-teste cego"}),h("p",{class:"small",text:"Palavras que o app acha que você sabe. Primeiro diga quão certo você está, depois responda. Não conta XP: é só medida."}));
  const run=h("div",{class:"stack"}); box.append(run); let ok=0,n=0;
  runSeq(run,its.map(v=>d=>{ const card=h("div",{class:"card ex-card"}); let conf=null;
      const opts=[v.m,...distractors(l,v,"m",3)];
      const mc=mcBlock(opts,0,(good,ans)=>{ n++; if(good) ok++; S.calib[l].push([conf,good?1:0]); if(S.calib[l].length>400) S.calib[l].splice(0,S.calib[l].length-400);
        if(!good){ grade(v,false,{wrong:ans,right:v.m,ponto:"re-teste cego "+v.w}); } save();
        card.append(feedback(good,good?"Certo":"Era: "+v.m),contBtn(()=>d(good),null,good)); });
      mc.style.display="none";
      const confRow=h("div",{class:"row"},...CONF.map(([k,t])=>h("button",{class:"btn",text:t,onclick:()=>{ conf=k; confRow.remove(); mc.style.display=""; }})));
      card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:"Re-teste cego"}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),wordHead(v),h("p",{class:"small muted",text:"Quão certo você está do significado?"}),confRow,mc);
      return card; }),
    ()=>{ S.retCego=S.retCego||{}; S.retCego[cegoKey(l)]={d:TODAY(),n,ok}; save(); const c=calibracao(l);
      run.append(h("div",{class:"card stack"},h("h3",{text:"Retenção real: "+Math.round(100*ok/Math.max(1,n))+"%"}),
        h("p",{class:"small",text:CONF.map(([k,t])=>t+": "+(c[k].p==null?"—":Math.round(100*c[k].p)+"% de acerto ("+c[k].n+")")).join(" · ")}),
        h("p",{class:"small muted",text:ok/Math.max(1,n)>=.85?"Perto da meta de 90%: o que o app chama de sabido, você sabe.":"Abaixo da meta: as erradas voltaram para a revisão. Se 'Tenho certeza' acerta menos de 90%, desconfie da sensação de saber."}),
        h("button",{class:"btn",text:"Voltar",onclick:render}))); },{ateOFim:true});
}
