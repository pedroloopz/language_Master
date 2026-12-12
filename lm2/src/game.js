/* ===================== camada de jogo v2.1 ===================== */
/* cartões de estação: uma frase sobre cada lugar, com áudio */
const STATION_CARD={
ja:[["東京は、世界でいちばん人が多い都市の一つです。","とうきょうは、せかいで いちばん ひとが おおい としの ひとつ です。","Tóquio é uma das cidades mais populosas do mundo."],
["横浜には、日本でいちばん大きい中華街があります。","よこはまには、にほんで いちばん おおきい ちゅうかがいが あります。","Yokohama tem a maior Chinatown do Japão."],
["鎌倉の大仏は、八百年近く前に作られました。","かまくらの だいぶつは、はっぴゃくねん ちかく まえに つくられました。","O Grande Buda de Kamakura foi feito há quase oitocentos anos."],
["富士山は、天気がいい日には東京からも見えるそうです。","ふじさんは、てんきが いい ひには とうきょうからも みえる そうです。","Dizem que, em dia de tempo bom, dá para ver o Monte Fuji até de Tóquio."],
["名古屋は、味噌を使った料理で有名です。","なごやは、みそを つかった りょうりで ゆうめい です。","Nagoya é famosa pelos pratos feitos com missô."],
["京都には、千以上のお寺があると言われています。","きょうとには、せん いじょうの おてらが あると いわれて います。","Diz-se que Quioto tem mais de mil templos."],
["奈良の公園では、鹿が自由に歩いています。","ならの こうえんでは、しかが じゆうに あるいて います。","No parque de Nara, os cervos andam livremente."],
["大阪の人は、話がおもしろいとよく言われます。","おおさかの ひとは、はなしが おもしろいと よく いわれます。","Costumam dizer que o pessoal de Osaka conversa de um jeito divertido."],
["神戸は、海と山にはさまれた、きれいな港町です。","こうべは、うみと やまに はさまれた、きれいな みなとまち です。","Kobe é uma bela cidade portuária entre o mar e as montanhas."],
["広島では、平和について考える人が世界中から訪れます。","ひろしまでは、へいわに ついて かんがえる ひとが せかいじゅうから おとずれます。","A Hiroshima chegam pessoas do mundo todo para refletir sobre a paz."],
["福岡のラーメンは、豚骨のスープが特徴です。","ふくおかの ラーメンは、とんこつの スープが とくちょう です。","O lámen de Fukuoka se destaca pelo caldo de osso de porco."],
["札幌では、冬になると雪祭りが開かれます。","さっぽろでは、ふゆに なると ゆきまつりが ひらかれます。","Em Sapporo, quando chega o inverno, acontece o Festival da Neve."]],
de:[["Berlin ist seit 1990 wieder die Hauptstadt von ganz Deutschland.","","Berlim é de novo a capital de toda a Alemanha desde 1990."],
["In Potsdam steht das Schloss Sanssouci, das Friedrich der Große bauen ließ.","","Em Potsdam fica o palácio Sanssouci, que Frederico, o Grande, mandou construir."],
["In Leipzig hat Johann Sebastian Bach viele Jahre lang gearbeitet.","","Em Leipzig, Johann Sebastian Bach trabalhou por muitos anos."],
["Dresden wurde im Krieg fast völlig zerstört und danach wieder aufgebaut.","","Dresden foi quase toda destruída na guerra e depois reconstruída."],
["Jeden Sommer kommen Musikfans aus aller Welt zu den Festspielen nach Bayreuth.","","Todo verão, fãs de música do mundo inteiro vão ao festival de Bayreuth."],
["Nürnberg ist für seinen Weihnachtsmarkt und seine Lebkuchen bekannt.","","Nuremberg é conhecida pela feira de Natal e pelos biscoitos de gengibre."],
["Heidelberg hat die älteste Universität Deutschlands.","","Heidelberg tem a universidade mais antiga da Alemanha."],
["Der Kölner Dom ist eine der größten Kirchen Europas.","","A catedral de Colônia é uma das maiores igrejas da Europa."],
["Hamburg hat mehr Brücken als Venedig und Amsterdam zusammen.","","Hamburgo tem mais pontes do que Veneza e Amsterdã juntas."],
["In München feiert man jedes Jahr im Herbst das Oktoberfest.","","Em Munique, todo outono se festeja a Oktoberfest."]]};
const BOSS_LAPS={ja:["N3","N2"],de:["A2","B1"]};
function bossLevel(l){ const lap=Math.floor((S.journey[l]||0)/ROUTE[l].length); const b=BOSS_LAPS[l]; return b[Math.min(lap,b.length-1)]; }
function bossPassed(l){ const k=l+"-"+bossLevel(l), b=S.bosses[k]; return !!(b&&b.passou&&(!b.lap||b.lap===Math.floor((S.journey[l]||0)/ROUTE[l].length))); }
/* avança uma estação; na última, só passa depois de vencer o chefão */
function advanceJourney(l){
  const r=ROUTE[l], pos=(S.journey[l]||0)%r.length;
  if(pos===r.length-1 && !bossPassed(l)) return {blocked:true,pos};
  S.journey[l]=(S.journey[l]||0)+1; const np=S.journey[l]%r.length; S.stationSeen=S.stationSeen||{};
  return {pos:np,lapUp:np===0};
}
function stationCard(l,pos,blocked){
  const r=ROUTE[l], f=STATION_CARD[l][pos];
  return h("div",{class:"card stack",style:"border:2px solid var(--accent)"},
    h("div",{class:"eyebrow",text:blocked?"Rota bloqueada":"Nova estação"}),
    h("h2",{lang:l,text:(blocked?"👹 ":"📍 ")+r[pos]}),
    blocked?h("p",{text:"O chefão "+bossLevel(l)+" está no caminho. Vença o exame (Trilha › Gramática › Exame do nível "+bossLevel(l)+", 85%) para seguir viagem."}):null,
    h("div",{class:"line"},audioBtn(f[0],l),h("div",{},h("div",{class:"jp",lang:l,text:f[0]}),l==="ja"&&f[1]?h("div",{class:"kana",text:f[1]}):null,h("details",{},h("summary",{class:"small",text:"tradução"}),h("div",{class:"pt small",text:f[2]})))));
}
/* amuleto お守り: protege a sequência num dia perdido (ganha 1 a cada 7 dias seguidos) */
function autoFreeze(){
  S.frozen=S.frozen||[]; S.amuletos=S.amuletos||0;
  const y=addDays(TODAY(),-1), y2=addDays(TODAY(),-2);
  const studied=d=>{ const r=S.hist[d]; return (r&&((r.ja&&r.ja.pomo)||(r.de&&r.de.pomo)))||S.frozen.includes(d); };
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
["rota","🗺","Completou uma rota da jornada",()=>(S.journey.ja||0)>=ROUTE.ja.length||(S.journey.de||0)>=ROUTE.de.length],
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
  const steps=[["🍅","Todo dia, um pomodoro","Às 21:00, toque em Começar pomodoro. São 5 blocos (revisão, palavras novas, escuta, gramática, fechamento) que passam sozinhos. Sem tempo? “Só tenho 10 min”."],
   ["✅","XP só com acerto","Cada resposta certa dá XP; erro dá um pouco (tentar conta). Acertos seguidos fazem combo 🔥 e dão bônus. Não há botão de “fácil”: a palavra só sobe de estágio (1→8) quando você acerta."],
   ["🗺","Jornada","Cada pomodoro concluído avança uma estação (Tóquio → Sapporo, Berlim → München). Em cada parada aparece uma frase sobre o lugar, com áudio."],
   ["👹","Chefões","Na última estação mora o chefão: o exame do nível (85% para vencer). Enquanto ele não cair, a rota não continua."],
   ["🏆","Liga semanal (em Progresso)","Kenji, Lena e a Sombra (você de 4 semanas atrás +10%) disputam XP de segunda a domingo. Em 1º lugar você sobe de divisão (Bronze → 名人); em último, desce."],
   ["🎯","Missões e conquistas","3 missões por dia e 1 por semana. As conquistas (🏅) dão +30 XP. A cada 7 dias seguidos você ganha um amuleto 🧿 que protege a sequência num dia perdido."],
   ["⚡","Catálogo Blitz","Em Praticar: deslize → sei, ↑ vago, ← não sei. Palavras falsas tiram 50 pts e quebram o combo; checagens surpresa conferem se você sabe mesmo. O que você não souber entra na sua fila."],
   ["🧠","Conhecimento vivo","Em Progresso você vê quantas palavras sabe em cada nível (N5–N2, A1–B1). Sobe sozinho quando uma palavra chega ao estágio 5. Para medir um nível novo, use o Catálogo ⚡ (amostra de 50)."],
   ["📅","Revisão na hora certa","Cada palavra volta quando a chance de você lembrar cai para 90% (FSRS, o mesmo algoritmo do Anki moderno). Errou: volta amanhã. Acertou escrevendo ou falando: demora mais para voltar."],
   ["✍️","Produção","Quanto mais você sabe uma palavra, mais o app pede para tirá-la da memória: ver o significado e escrever ou dizer a palavra. Treino extra em Praticar › Produção."],
   ["🔊","Áudio e exemplos","Cerca de 4.700 palavras têm áudio gravado; as do catálogo ganham frase de exemplo (do Tatoeba, com tradução em português; 🇬🇧 = só em inglês). Frases sem gravação usam a voz do aparelho."],
   ["🏯","Mundo 3D","Em Praticar: 11 ambientes (casa, cozinha, estação, konbini, escola, clínica, cidade…). Gire, toque nos objetos para ouvir e ver a foto real, e jogue Achar: ache o objeto lendo 👀 ou só ouvindo 👂. No alemão, acerte também o artigo. 🔗 Ação: o app mostra o que se faz com o objeto (電車に乗る) e você acha qual é. O que errar vai para a revisão."],
   ["📝","Ditado","No bloco de escuta (e em Praticar) você ouve uma frase e escreve tudo. O app mostra em verde o que você pegou e em vermelho o que faltou. No japonês vale kana ou kanji."],
   ["🔬","Está funcionando?","Em Progresso: a sua retenção real nas revisões (a meta é 90%), quantas palavras você soma por semana e um re-teste mensal que confere se o seu ✅ do catálogo é de verdade."],
   ["🦊","Kitsu e backup","Kitsu traz a frase do dia. Uma vez por semana aparece 💾 Baixar backup: um toque e o seu progresso fica salvo em Downloads."]];
  const box=h("div",{class:"card stack",style:"position:fixed;top:3%;left:3%;right:3%;bottom:96px;z-index:80;overflow:auto"},h("div",{class:"row"},h("h2",{text:"Como jogar"}),h("span",{class:"spacer"}),h("button",{class:"btn small",text:"Fechar",onclick:()=>{ S.tutorialSeen=true; save(); box.remove(); }})),
    ...steps.map(([ic,t,d])=>h("div",{class:"row",style:"align-items:flex-start;flex-wrap:nowrap;gap:12px;border-top:1px solid var(--line);padding-top:10px"},h("span",{style:"font-size:1.6rem",text:ic}),h("div",{},h("b",{text:t}),h("p",{class:"small",text:d})))),
    h("button",{class:"btn primary",text:"Bora estudar",onclick:()=>{ S.tutorialSeen=true; save(); box.remove(); }}));
  document.body.append(box);
}
/* ===================== v2.2: eventos, duelo, álbum ===================== */
const EVENTS=[{id:"esc",ic:"🎧",t:"Semana da Escuta",d:"XP ×2 em escuta e trechos"},{id:"voc",ic:"📚",t:"Semana do Vocabulário",d:"XP ×2 em palavras"},{id:"fala",ic:"🎙",t:"Semana da Fala",d:"XP ×2 em fala e shadowing"},{id:"gram",ic:"✍️",t:"Semana da Gramática",d:"XP ×2 em gramática"}];
function currentEvent(){ const n=Math.floor(dayDiff("2026-11-30",weekKey())/7); return EVENTS[((n%EVENTS.length)+EVENTS.length)%EVENTS.length]; }
const evMult=()=>1;   // eventos de XP ×2 retirados (v2.5)
function eventBanner(){ const e=currentEvent(); const left=7-dayDiff(weekKey(),TODAY());
  return h("div",{class:"card",style:"border:2px dashed var(--accent);display:flex;gap:12px;align-items:center"},h("span",{style:"font-size:2rem",text:e.ic}),h("div",{},h("b",{text:e.t}),h("div",{class:"small",text:e.d+" · termina em "+left+" dia(s)"}))); }
/* duelo do dia: um rival por dia, meta de XP no ritmo dele */
function duelToday(){ const d=TODAY(), n=Number(d.replace(/-/g,"")), r=RIVALS[n%RIVALS.length]; const base=rivalBase(weekKey());
  return {r,target:Math.max(30,Math.round(base*r.f*(.9+.2*seeded(n+7)))),mine:xpOf(d),won:!!(S.duels||{})[d]}; }
function checkDuel(){ const du=duelToday(); if(!du.won && du.mine>=du.target){ S.duels=S.duels||{}; S.duels[TODAY()]=du.r.n; S.xp=(S.xp||0)+20; save(); toast("⚔️ Você venceu o duelo contra "+du.r.n+"! +20 XP",4500); confetti(60); } }
function duelBox(){ const du=duelToday(), pct=Math.min(1,du.mine/du.target);
  return h("div",{class:"stack",style:"gap:6px;border-top:1px solid var(--line);padding-top:10px"},h("div",{class:"row"},h("b",{text:"⚔️ Duelo de hoje: você × "+du.r.n}),h("span",{class:"spacer"}),h("span",{class:"chip"+(du.won?" ok":""),text:du.won?"vencido +20 XP":du.mine+"/"+du.target+" XP"})),
    h("div",{class:"bar"},h("i",{style:`width:${pct*100}%;background:${du.won?"var(--ok)":"var(--accent)"}`})),h("div",{class:"tiny muted",text:"Faça "+du.target+" XP hoje (só acertos contam) para vencer."})); }
/* álbum da jornada: estações já visitadas, com frase e áudio */
function albumView(l){
  const r=ROUTE[l], j=S.journey[l]||0, seen=Math.min(r.length,j+1);
  const box=h("div",{class:"card stack",style:"position:fixed;top:3%;left:3%;right:3%;bottom:96px;z-index:80;overflow:auto"},h("div",{class:"row"},h("h2",{text:"📖 Álbum "+(l==="ja"?"do Japão":"da Alemanha")}),h("span",{class:"spacer"}),h("button",{class:"btn small",text:"Fechar",onclick:()=>box.remove()})),
    h("div",{class:"small muted",text:seen+" de "+r.length+" cartões · voltas completas: "+Math.floor(j/r.length)}));
  r.forEach((name,i)=>{ const f=STATION_CARD[l][i], got=i<seen||j>=r.length;
    box.append(got?h("div",{class:"line",style:"border-top:1px solid var(--line)"},audioBtn(f[0],l),h("div",{},h("b",{lang:l,text:(i+1)+". "+name}),h("div",{class:"jp",lang:l,text:f[0]}),l==="ja"&&f[1]?h("div",{class:"kana",text:f[1]}):null,h("div",{class:"pt small",text:f[2]})))
      :h("div",{class:"row",style:"border-top:1px solid var(--line);padding:8px 0;opacity:.45"},h("b",{text:(i+1)+". ???"}),h("span",{class:"small",text:"chegue lá para revelar"}))); });
  document.body.append(box);
}
