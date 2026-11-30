/* ===================== Ditado: ouvir a frase e escrever (v2.6) ===================== */
const kataHira=s=>[...String(s||"")].map(c=>(c>="ァ"&&c<="ヶ")?String.fromCharCode(c.charCodeAt(0)-0x60):c).join("");
const dtNormJa=s=>kataHira(s).replace(/[\s。、，．！？!?「」『』（）()・…〜～ー-]/g,"").replace(/は/g,"わ").replace(/へ/g,"え").replace(/を/g,"お");   // partículas como soam
const dtWordsDe=s=>String(s||"").toLowerCase().replace(/[.,!?;:„“"()»«–-]/g," ").split(/\s+/).filter(Boolean);
/* maior subsequência comum: marca quais itens do alvo a resposta acertou */
function dtLCS(a,b){ const n=a.length,m=b.length, T=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const hit=new Array(n).fill(false); let i=0,j=0; while(i<n&&j<m){ if(a[i]===b[j]){ hit[i]=true; i++; j++; } else if(T[i+1][j]>=T[i][j+1]) i++; else j++; }
  return hit; }
function dtCheck(l,it,ans){
  if(l==="de"){ const alvo=it.text.split(/\s+/), na=dtWordsDe(ans), nt=alvo.map(w=>dtWordsDe(w)[0]||"");
    const fix=(w)=>w.replace(/ß/g,"ss"); const hit=dtLCS(nt.map(fix),na.map(fix));
    return {score:hit.filter(Boolean).length/Math.max(1,nt.length), parts:alvo.map((w,i)=>[w+" ",hit[i]])}; }
  const a=dtNormJa(ans), byText=[...dtNormJa(it.text)], byKana=[...dtNormJa(it.kana||"")];
  const hT=dtLCS(byText,[...a]), hK=byKana.length?dtLCS(byKana,[...a]):[];
  const sT=hT.filter(Boolean).length/Math.max(1,byText.length), sK=byKana.length?hK.filter(Boolean).length/byKana.length:0;
  return sK>sT?{score:sK,parts:byKana.map((c,i)=>[c,hK[i]]),kana:true}:{score:sT,parts:byText.map((c,i)=>[c,hT[i]])};
}
function exDitado(l,it,done){
  const card=h("div",{class:"card ex-card"}); let plays=0;
  const say=(r)=>{ plays++; speak(it.text,l,{rate:r||(plays>2?.75:null)}); };
  const inp=h("textarea",{rows:"2",lang:l,placeholder:l==="ja"?"escreva o que ouviu (kana ou kanji)":"schreib, was du hörst",autocomplete:"off",autocapitalize:"off",spellcheck:"false"});
  const res=h("div",{class:"stack"});
  const check=()=>{ const a=inp.value.trim(); if(!a) return; inp.disabled=true; btn.disabled=true; stopAudio();
    const r=dtCheck(l,it,a), ok=r.score>=.85, mid=r.score>=.6;
    tally(l,"esc",ok||mid,ok?8:mid?4:1); addDay(l,{dit:1});
    const diff=h("div",{class:"dt-diff",lang:l},...r.parts.map(([t,hit])=>h("span",{class:hit?"dt-ok":"dt-no",text:t})));
    res.append(h("div",{class:"feedback "+(ok?"ok":mid?"ok":"no")},h("div",{class:"verdict",text:(ok?"🟢 Ótimo":mid?"🟡 Quase":"🔴 Ouça de novo")+" · "+Math.round(r.score*100)+"%"}),
      h("div",{class:"tiny muted",text:"Verde = você pegou · vermelho = faltou ou errou"+(r.kana?" (conferido pela leitura)":"")}),diff,
      r.kana?h("div",{lang:l,text:it.text}):(l==="ja"&&it.kana?h("div",{class:"kana",text:it.kana}):null),h("div",{class:"pt small",text:it.pt})),
      h("div",{class:"row"},h("button",{class:"btn",text:"▶ Ouvir de novo",onclick:()=>say(1)}),h("span",{class:"spacer"})),contBtn(()=>done(ok||mid),null,ok)); };
  const btn=h("button",{class:"btn primary",text:"Conferir",onclick:check});
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); check(); } });
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:"Ditado"}),h("span",{text:"Ouça e escreva a frase inteira"})),
    h("div",{class:"prompt center"},h("div",{class:"row"},h("button",{class:"btn primary",text:"▶ Ouvir",onclick:()=>say()}),h("button",{class:"btn",text:"Devagar",onclick:()=>say(.7)}))),inp,h("div",{class:"row"},btn),res);
  setTimeout(()=>say(),250); setTimeout(()=>{ try{ inp.focus({preventScroll:true}); }catch(e){} },300); return card;
}
/* frases curtas e médias, para dar para escrever sem decorar demais */
function ditadoItems(l,n){ const p=sentencePool(l).filter(x=>l==="ja"?(x.n>=6&&x.n<=22&&x.kana):(x.n>=3&&x.n<=10)); return shuffle(p).slice(0,n); }
function ditadoTreino(box){ const l=L(), its=ditadoItems(l,5);
  if(!its.length){ box.append(h("div",{class:"card"},h("p",{text:"Ainda não há frases suficientes: aprenda algumas palavras no pomodoro."}))); return; }
  box.append(h("div",{class:"card stack"},h("h3",{text:"Ditado 📝"}),h("p",{class:"small",text:"Ouça quantas vezes quiser e escreva a frase inteira. O app mostra palavra por palavra o que você pegou. Liga o som à escrita — o que mais falta em quem só lê."})));
  const run=h("div",{class:"stack"}); box.append(run);
  runSeq(run,its.map(it=>d=>exDitado(l,it,d)),r=>run.append(h("div",{class:"card"},h("p",{text:"Ditado: "+r.ok+" de "+(r.ok+r.no)+"."}),h("button",{class:"btn",text:"Mais 5",onclick:()=>{ box.innerHTML=""; ditadoTreino(box); }}))));
}
