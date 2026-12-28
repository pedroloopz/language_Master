/* ===================== v4.1: Portão das Palavras — triagem rápida do catálogo dentro do Jogo =====================
   Sei / mais ou menos / não sei, por ordem de frequência. O que você não sabe entra na fila e vira inimigo.
   "Sei" é conferido às vezes, e há palavras inventadas no meio: a estimativa só vale se for honesta. */
const PORTAO_SEQ={ja:["n2"],de:["deA1","deA2","deB1"]}, PORTAO_N=20;
const itemId=(l,it)=>l==="ja"?jaId(it.w):deId(it.w.replace(/^(der|die|das)\s+/,""));
/* nível já dominado (92%+ em 40 respostas): só 1 em cada 4 é perguntada */
function portaoIdx(k){ const c=catState(k), its=catItems(k), l=CAT[k].lang, st=catStats(k), pula=st.seen>=40&&st.rate>=.92; const o=its.map((_,i)=>i).filter(i=>!its[i].fora&&c.ans[i]==null&&!C[l].byId[itemId(l,its[i])]); if(l==="ja") o.sort((a,b)=>N2_FREQ[b]-N2_FREQ[a]); return pula?o.filter(i=>i%4===0):o; }
function portaoProx(l,n){ const out=[]; for(const k of PORTAO_SEQ[l]) for(const i of portaoIdx(k)){ out.push({k,i}); if(out.length>=n) return out; } return out; }
const esperando=l=>newQueue(l).filter(v=>v.catKey).length;
function portaoCard(l){ const prox=portaoProx(l,1), esp=esperando(l), ks=PORTAO_SEQ[l];
  const linha=k=>{ const st=catStats(k); return h("div",{class:"meter"},h("span",{text:CAT[k].title.replace(/^\S+\s/,"")}),h("div",{class:"bar"},h("i",{style:`width:${100*st.seen/st.N}%;background:var(--accent)`})),h("span",{class:"v",text:st.seen?"sabe ~"+Math.round(100*st.rate)+"%":"—"})); };
  return h("div",{class:"card stack"},h("div",{class:"row"},h("h3",{text:(l==="ja"?"⛩":"🏰")+" Portão das Palavras"}),h("span",{class:"spacer"}),esp?h("span",{class:"chip",text:esp+" esperando"}):null),
    h("p",{class:"small muted",text:"Diga o que já sabe; o que não sabe vira inimigo na próxima expedição, das mais usadas para as menos usadas."}),...ks.map(linha),
    prox.length?h("button",{class:"btn"+(esp<30?" primary":"")+" wide",text:"Abrir o portão ("+PORTAO_N+" palavras, ~2 min)",onclick:()=>portaoAbre(l)}):h("p",{class:"small",text:"Portão todo aberto ✓"}),
    esp>=60?h("p",{class:"tiny muted",text:"Já há palavras para vários dias. Pode deixar o portão para depois."}):null); }
function portaoAbre(l){
  stopAudio(); const m=$("#main"); m.innerHTML=""; window.scrollTo(0,0); const cap=capAtual(l), cv=h("canvas",{class:"rpg-cv",width:"320",height:"180"}), host=rpgSegue(h("div",{class:"stack rpg-q"})), tag=h("div",{class:"rpg-tag"}), res={k:0,v:0,u:0,falsa:0};
  const lista=portaoProx(l,PORTAO_N), fk=lista[0]&&lista[0].k; const fakes=shuffle(CAT[fk].fakes().map((w,i)=>({fake:1,k:fk,i,w})).filter(f=>catState(fk).ps[f.i]==null)).slice(0,2); fakes.forEach((f,j)=>lista.splice(5+j*8+Math.floor(Math.random()*4),0,f));
  m.append(h("div",{class:"rpg stack"},h("div",{class:"row"},h("button",{class:"btn ghost small",text:"← Sair",onclick:()=>fim()}),h("span",{class:"spacer"}),musBotao()),h("div",{class:"rpg-fixo stack"},h("div",{class:"rpg-stage"},cv,h("div",{id:"rpgFx",class:"rpg-fx"}),tag)),host));
  const sc=rpgCena(cv,l,{reg:cap.reg,luz:.1,nevoa:.8,arma:rpgHeroi().i}); musPara(); setTimeout(()=>{ if(cv.isConnected) musInicia(l,"vila",REG[cap.reg].clima); },60);
  let i=0, acabou=false; const seg=()=>{ i++; if(!cv.isConnected) return; sc.setLuz(.1+.8*i/lista.length,.8*(1-i/lista.length)); i>=lista.length?fim():passo(); };
  const passo=()=>{ const x=lista[i], it=x.fake?{w:x.w}:catItems(x.k)[x.i], c=catState(x.k); host.innerHTML=""; window.scrollTo(0,0); tag.textContent=(i+1)+"/"+lista.length+" · "+CAT[x.k].title; sc.entra(l==="ja"?"hitodama":"irrlicht",{});
    const card=h("div",{class:"card ex-card"}), bts=h("div",{class:"opts rpg-triagem"}); let ja=false;
    const marca=a=>{ if(ja) return; ja=true; bts.querySelectorAll("button").forEach(b=>b.disabled=true); addDay(l,{xp:1});
      if(x.fake){ c.ps[x.i]=a; if(a==="k"){ res.falsa++; sc.ataque(); card.append(feedback(false,"Essa palavra não existe",h("div",{class:"small",text:"É uma isca. Na dúvida, marque “Mais ou menos”."})),contBtn(seg)); } else { sc.golpe(true,false,null); setTimeout(seg,650); } save(); return; }
      if(a==="k"){ const st=catStats(x.k), confere=Math.random()<(st.cn<8?.5:.25); if(confere){ const ops=[it.m,...shuffle(catItems(x.k).filter(y=>!y.fora&&y.m!==it.m)).slice(0,3).map(y=>y.m)]; card.append(h("p",{class:"small",style:"font-weight:700",text:"Conferindo: o que significa?"}),mcBlock(ops,0,ok=>{ c.chk[x.i]=ok; if(ok){ c.ans[x.i]="k"; res.k++; sc.golpe(true,true,null); } else { c.ans[x.i]="v"; res.v++; catToQueue(x.k,x.i,"v"); sc.ataque(); } save(); card.append(feedback(ok,ok?"Sabe mesmo":"Era: "+it.m+". Foi para a fila"),contBtn(seg,null,ok)); })); return; }
        c.ans[x.i]="k"; res.k++; save(); sc.golpe(true,false,null); setTimeout(seg,600); return; }
      c.ans[x.i]=a; res[a]++; catToQueue(x.k,x.i,a); save(); sc.onda("#8a7ad8"); card.append(h("div",{class:"center",style:"font-weight:700",text:it.m})); setTimeout(seg,1500); };
    [["k","✅ Sei"],["v","🟡 Mais ou menos"],["u","❌ Não sei"]].forEach(([a,t],n)=>bts.append(h("button",{class:"opt",type:"button","data-k":String(n+1),text:t,onclick:()=>marca(a)})));
    card.append(h("div",{class:"prompt center"},h("div",{class:"word-big",lang:l,text:it.w}),it.r&&it.r!==it.w?h("div",{class:"kana",lang:l,text:it.r}):null),h("div",{class:"row",style:"justify-content:center"},audioBtn(it.r||it.w.replace(/\s*\(sich\)/,""),l)),bts); host.append(card); setTimeout(()=>{ if(card.isConnected&&!ja) speak(it.r||it.w.replace(/\s*\(sich\)/,""),l); },250); };
  const fim=()=>{ if(acabou) return; acabou=true; stopAudio(); if(l==="de") updateDeLevel(); save(); refreshChrome(); if(!cv.isConnected) return; host.innerHTML=""; tag.textContent=""; sc.en=null; const novas=res.v+res.u, mais=portaoProx(l,1).length; if(!(res.k+novas)){ TAB="jogo"; render(); return; }
    host.append(h("div",{class:"card stack",style:"text-align:center"},h("h2",{text:"Portão: "+(res.k+novas)+" palavras"}),h("div",{class:"stats"},h("div",{class:"stat"},h("b",{text:res.k}),h("span",{text:"já sabe"})),h("div",{class:"stat"},h("b",{text:novas}),h("span",{text:"viraram inimigos"}))),res.falsa?h("p",{class:"small muted",text:"Caiu em "+res.falsa+" isca(s): vale desconfiar do “sei” rápido."}):null,
      h("div",{class:"row",style:"justify-content:center"},h("button",{class:"btn primary",text:"Voltar à vila",onclick:()=>{ TAB="jogo"; render(); }}),mais?h("button",{class:"btn",text:"Mais "+PORTAO_N,onclick:()=>portaoAbre(l)}):null))); };
  lista.length?passo():fim(); }
