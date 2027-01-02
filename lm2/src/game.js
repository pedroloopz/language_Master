/* ===================== camada de jogo v2.1 ===================== */
/* amuleto お守り: protege a sequência num dia perdido (ganha 1 a cada 7 dias seguidos) */
function autoFreeze(){
  S.frozen=S.frozen||[]; S.amuletos=S.amuletos||0;
  const y=addDays(TODAY(),-1), y2=addDays(TODAY(),-2);
  const studied=d=>{ return estudou("ja",d)||estudou("de",d)||S.frozen.includes(d); };
  if(!studied(y) && studied(y2) && S.amuletos>0){ S.amuletos--; S.frozen.push(y); save(); setTimeout(()=>toast("🧿 Um amuleto お守り protegeu sua sequência de ontem.",5000),800); }
}
function awardAmulet(){ const s=streak(); S.amuletoAt=S.amuletoAt||0; if(s>0 && s%7===0 && S.amuletoAt!==s){ S.amuletoAt=s; S.amuletos=Math.min(3,(S.amuletos||0)+1); toast("🧿 Ganhou um amuleto お守り: protege 1 dia perdido da sequência.",5000); } }
/* conquistas */
const sumHist=k=>Object.values(S.hist).reduce((a,r)=>a+((r.ja||{})[k]||0)+((r.de||{})[k]||0),0);
const BADGES=[
["pomo1","🍅","Primeiro pomodoro",()=>sumHist("pomo")>=1],
["pomo30","🍅","30 pomodoros",()=>sumHist("pomo")>=30],
["dias7","🔥","7 dias seguidos",()=>streak()>=7],
["dias30","🏯","30 dias seguidos",()=>streak()>=30],
["pal50","📗","50 palavras sabidas no app",()=>C.ja.words.concat(C.de.words).filter(isKnown).length>=50],
["pal200","📚","200 palavras sabidas no app",()=>C.ja.words.concat(C.de.words).filter(isKnown).length>=200],
["filaN3","🎌","Fila do N3 toda sabida",()=>{ const q=C.ja.words.filter(v=>v.lvl==="N3"); return q.length&&q.every(isKnown); }],
["esc10","🎧","10 trechos de escuta",()=>S.listenLog.length>=10],
["tudo5","👂","5 trechos 'quase tudo' na 3ª passada",()=>S.listenLog.filter(x=>x.p3==="tudo").length>=5],
["sh500","🗣","500 repetições de shadowing",()=>sumHist("sh")>=500],
["fala10","🎙","10 exercícios de fala",()=>sumHist("fala")>=10],
["bossN3","👹","Chefão N3 vencido",()=>!!(S.bosses["ja-N3"]||{}).passou],
["bossA2","👹","Chefão A2 vencido",()=>!!(S.bosses["de-A2"]||{}).passou],
["blitz1000","⚡","1.000 pts numa rodada de Blitz",()=>Object.values(S.catalog).some(c=>(c.best||0)>=1000)],
["detetive","🕵️","Pegou 20 palavras falsas",()=>Object.values(S.catalog).reduce((a,c)=>a+Object.values(c.ps||{}).filter(x=>x!=="k").length,0)>=20],
["rota","🗺","Completou uma rota da jornada",()=>(S.journey.ja||0)>=12||(S.journey.de||0)>=10],
["meijin","🏆","Chegou à liga 名人",()=>(S.league.div||0)>=4],
["gancho5","🩹","Criou 5 ganchos de memória",()=>Object.values(S.items).filter(i=>i.mnemo).length>=5]];
let badgeT=null;
function checkBadges(){ clearTimeout(badgeT); badgeT=setTimeout(()=>{ S.badges=S.badges||{}; BADGES.forEach(([id,ic,t,fn])=>{ try{ if(!S.badges[id]&&fn()){ S.badges[id]=TODAY(); S.xp=(S.xp||0)+30; toast("🏅 Conquista: "+ic+" "+t+" (+30 XP)",4500); confetti(60); save(); } }catch(e){} }); },500); }
function badgesCard(){ S.badges=S.badges||{}; const got=BADGES.filter(b=>S.badges[b[0]]).length;
  return h("div",{class:"card stack"},h("h3",{text:"Conquistas ("+got+"/"+BADGES.length+")"}),
    h("div",{class:"stats",style:"grid-template-columns:repeat(auto-fill,minmax(110px,1fr))"},...BADGES.map(([id,ic,t])=>h("div",{class:"stat",style:S.badges[id]?"":"opacity:.4;filter:grayscale(1)"},h("b",{style:"font-size:1.6rem",text:ic}),h("span",{text:t+(S.badges[id]?" · "+brDate(S.badges[id]):"")})))),
    h("div",{class:"small muted",text:"🧿 Amuletos: "+(S.amuletos||0)+" (cada 7 dias seguidos dá 1; ele protege um dia perdido)"})); }
/* XP voando, combo da sessão e subida de nível */
function xpFly(n,combo){ if(!n) return; const e=h("div",{class:"xpfly",text:"+"+n+" XP"+(combo>=5?" 🔥"+combo:"")}); document.body.append(e); setTimeout(()=>e.remove(),900); }
let lastRank=null;
function afterXP(){ const r=rankOf(S.xp||0).lv; if(lastRank!=null && r>lastRank){ toast("🎉 Subiu para o nível "+r+"!",4500); confetti(100); try{ fanfarra("nivel"); }catch(e){} try{ navigator.vibrate&&navigator.vibrate([80,60,80]); }catch(e){} } lastRank=r; checkBadges(); }
/* tutorial */
function howToPlay(){
  const steps=[["🧭","Seu dia em 4 passos","Em Hoje, toque no botão do próximo passo: uma expedição e uma escuta em cada idioma. Contam para a sequência o pomodoro, 10 respostas ou 8 minutos, em qualquer parte do app."],
   ["🍅","Prefere o pomodoro?","Toque em Começar pomodoro: ele cobre os mesmos passos. São 5 blocos (revisão, palavras novas, escuta, gramática, fechamento) que passam sozinhos. Sem tempo? “Só tenho 10 min”."],
   ["✅","XP só com acerto","Cada resposta certa dá XP; erro dá um pouco (tentar conta). Acertos seguidos fazem combo 🔥 e dão bônus. Não há botão de “fácil”: a palavra só sobe de estágio (1→8) quando você acerta."],
   ["⚔️","Jogo (aba 戦)","A Névoa do Esquecimento: a sua revisão e as palavras novas viram uma expedição. Acertar é golpe; errar tira vida, menos em palavra nova. Escolha a postura: 👁 ver (1 eco), 👂 ouvir (2), ✍️ escrever (4) ou 🎙 falar (4); no ⚙️ Auto o app escolhe. Cada inimigo tem um jeito: couraça pede dois golpes, vulto só se ouve, ladrão leva ecos em dobro. Palavra nova volta mais 2 vezes na mesma expedição, e a frase que você montou volta para ser dita de memória: esse golpe de voz nunca tira vida. A luz da região chama o guardião do capítulo, e a vila cresce com as palavras firmes (estágio 4+)."],
   ["🗼","Golpe em cadeia e Torre dos Ecos","Ouça a frase e toque nas peças na ordem: cada peça certa é um golpe, e o golpe final é dizer o que ela significa. Na Torre, as frases crescem a cada andar, cada salão de 5 andares muda o jeito de ouvir e o último andar dele é uma história. A frase que escapa volta até você vencer 2 vezes. Não há limite por dia e a sua fila de revisão não muda. Os ecos 🔔 compram melhorias na Forja."],
   ["👹","Chefões de gramática","Na Trilha › Gramática, cada nível tem um exame (85% para vencer)."],
   ["🏆","Liga semanal (em Progresso)","Kenji, Lena e a Sombra (você de 4 semanas atrás +10%) disputam XP de segunda a domingo. Em 1º lugar você sobe de divisão (Bronze → 名人); em último, desce."],
   ["🎯","Conquistas","As conquistas (🏅) dão +30 XP. A cada 7 dias seguidos você ganha um amuleto 🧿 que protege a sequência num dia perdido."],
   ["🧠","Conhecimento vivo","Em Progresso você vê quantas palavras sabe em cada nível (N5–N2, A1–B1). Sobe sozinho quando uma palavra chega ao estágio 5."],
   ["📅","Revisão na hora certa","Cada palavra volta quando a chance de você lembrar cai para 90% (FSRS, o mesmo algoritmo do Anki moderno). Errou: volta amanhã. Acertou escrevendo ou falando: demora mais para voltar."],
   ["✍️","Produção","Quanto mais você sabe uma palavra, mais o app pede para tirá-la da memória: ver o significado e escrever ou dizer a palavra. Treino extra em Praticar › Produção."],
   ["🔊","Áudio e exemplos","Cerca de 4.700 palavras têm áudio gravado; as do catálogo ganham frase de exemplo (do Tatoeba, com tradução em português; 🇬🇧 = só em inglês). Frases sem gravação usam a voz do aparelho."],
   ["📝","Ditado","No bloco de escuta (e em Praticar) você ouve uma frase e escreve tudo. O app mostra em verde o que você pegou e em vermelho o que faltou. No japonês vale kana ou kanji."],
   ["🔬","Está funcionando?","Em Progresso: a sua retenção real nas revisões (a meta é 90%), quantas palavras você soma por semana e um re-teste mensal das palavras que você marcou como sabidas."],
   ["🦊","Kitsu e backup","Kitsu traz a frase do dia. Ligue o backup automático em Progresso › Ajustes. Se ele parar, o aviso aparece em Hoje."]];
  const box=h("div",{class:"card stack",style:"position:fixed;top:3%;left:3%;right:3%;bottom:96px;z-index:80;overflow:auto"},h("div",{class:"row"},h("h2",{text:"Como jogar"}),h("span",{class:"spacer"}),h("button",{class:"btn small",text:"Fechar",onclick:()=>{ S.tutorialSeen=true; save(); box.remove(); }})),
    ...steps.map(([ic,t,d])=>h("div",{class:"row",style:"align-items:flex-start;flex-wrap:nowrap;gap:12px;border-top:1px solid var(--line);padding-top:10px"},h("span",{style:"font-size:1.6rem",text:ic}),h("div",{},h("b",{text:t}),h("p",{class:"small",text:d})))),
    h("button",{class:"btn primary",text:"Bora estudar",onclick:()=>{ S.tutorialSeen=true; save(); box.remove(); }}));
  document.body.append(box);
}
/* ===================== v2.2: eventos ===================== */
const EVENTS=[{id:"esc",ic:"🎧",t:"Semana da Escuta",d:"XP ×2 em escuta e trechos"},{id:"voc",ic:"📚",t:"Semana do Vocabulário",d:"XP ×2 em palavras"},{id:"fala",ic:"🎙",t:"Semana da Fala",d:"XP ×2 em fala e shadowing"},{id:"gram",ic:"✍️",t:"Semana da Gramática",d:"XP ×2 em gramática"}];
function currentEvent(){ const n=Math.floor(dayDiff("2026-11-30",weekKey())/7); return EVENTS[((n%EVENTS.length)+EVENTS.length)%EVENTS.length]; }
const evMult=()=>1;   // eventos de XP ×2 retirados (v2.5)
function eventBanner(){ const e=currentEvent(); const left=7-dayDiff(weekKey(),TODAY());
  return h("div",{class:"card",style:"border:2px dashed var(--accent);display:flex;gap:12px;align-items:center"},h("span",{style:"font-size:2rem",text:e.ic}),h("div",{},h("b",{text:e.t}),h("div",{class:"small",text:e.d+" · termina em "+left+" dia(s)"}))); }
