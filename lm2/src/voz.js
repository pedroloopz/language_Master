/* ===================== v5.2: falar dentro do jogo =====================
   Golpe de voz: a frase que você montou de ouvido volta adiante e você a diz de memória, só com o sentido e as iniciais.
   O reconhecimento de voz erra; por isso ele nunca tira vida nem mexe na agenda. Sem microfone, sem internet ou em lugar
   silencioso, o jogo segue: você confere a própria fala ou monta a frase com as peças. */
const VOZ={sem:"",calado:false};
const NUM_DE={null:0,ein:1,eins:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12};
/* deixa comparável o que foi dito e o que está escrito: números, ß, maiúsculas, katakana */
function vozNorm(l,s){ s=String(s||"").normalize("NFKC"); if(l==="de") return s.toLowerCase().replace(/ß/g,"ss").replace(/[^\p{L}\p{N}]+/gu," ").trim().split(" ").map(w=>NUM_DE[w]!=null&&w!=="ein"?String(NUM_DE[w]):w).join("");
  const D="一二三四五六七八九"; s=s.replace(/([一二三四五六七八九])?十([一二三四五六七八九])?/g,(m,a,b)=>String((a?D.indexOf(a)+1:1)*10+(b?D.indexOf(b)+1:0))).replace(/[一二三四五六七八九]/g,c=>String(D.indexOf(c)+1)); return kataHira(semPont(s)).replace(/ー/g,""); }
/* quais letras do alvo apareceram, na ordem, no que foi ouvido */
function vozCasa(a,b){ const n=a.length,m=b.length,T=Array.from({length:n+1},()=>new Uint16Array(m+1)),f=new Array(n).fill(false); for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]); let i=0,j=0; while(i<n&&j<m){ if(a[i]===b[j]){ f[i]=true; i++; j++; } else if(T[i+1][j]>=T[i][j+1]) i++; else j++; } return f; }
function vozNota(l,it,bl,alts){ let melhor={nota:-1,ok:bl.map(()=>false),ouvi:""}; const alvo=bl.map(b=>vozNorm(l,b)), todo=alvo.join(""), kn=l==="ja"&&it.kana?vozNorm(l,it.kana):"", sem=(x,y)=>x||y?1-lev(x,y)/Math.max(x.length,y.length):0;
  alts.forEach(a=>{ const o=vozNorm(l,a); if(!o) return; const f=vozCasa(todo,o); let p=0; const ok=alvo.map(b=>{ const q=f.slice(p,p+b.length).filter(Boolean).length; p+=b.length; return q>=Math.max(1,Math.ceil(b.length*.6)); }); const fr=ok.filter(Boolean).length/ok.length, s=sem(todo,o), k=kn?sem(kn,o):0, nota=Math.max(s,k,fr*Math.min(1,.55+s*.6)); if(nota>melhor.nota) melhor={nota,ok:k>=.85||s>=.95?ok.map(()=>true):ok,ouvi:a}; }); return melhor; }
/* escuta uma fala. cb({alts}) ou cb({erro}); sempre chama cb uma vez, mesmo que o navegador não responda */
function vozOuve(l,el,aoVivo,cb){ let feito=false, ult="", alts=[], tm=null, r=null; const fecha=x=>{ if(feito) return; feito=true; clearTimeout(tm); clearInterval(vg); try{ r&&r.abort(); }catch(e){} if(el.isConnected) cb(x); }, prazo=ms=>{ clearTimeout(tm); tm=setTimeout(()=>fecha(ult?{alts:[ult]}:{erro:"no-speech"}),ms); };
  const vg=setInterval(()=>{ if(!el.isConnected) fecha({erro:"saiu"}); },400); stopAudio(); try{ ruidoPara(); }catch(e){} FALA_N++;
  try{ r=new SR(); r.lang=l==="ja"?"ja-JP":"de-DE"; r.interimResults=true; r.continuous=false; r.maxAlternatives=4; prazo(30000);
    r.onaudiostart=()=>prazo(9000);
    r.onresult=e=>{ const rs=[...e.results], sep=l==="ja"?"":" "; ult=rs.map(x=>x[0].transcript).join(sep); aoVivo(ult); prazo(5000); if(rs.every(x=>x.isFinal)){ alts=rs.length===1?[...rs[0]].map(x=>x.transcript):[ult]; } };
    r.onerror=e=>fecha({erro:(e&&e.error)||"erro"}); r.onend=()=>fecha(alts.length?{alts}:ult?{alts:[ult]}:{erro:"no-speech"}); r.start(); }catch(e){ fecha({erro:"erro"}); }
  return ()=>{ try{ r.stop(); prazo(2500); }catch(e){ fecha({erro:"erro"}); } }; }
const VOZ_MOTIVO={"not-allowed":"O microfone está bloqueado para o app.","service-not-allowed":"O microfone está bloqueado para o app.","audio-capture":"Não achei um microfone neste aparelho.",network:"Sem internet, o app não consegue conferir a fala.","language-not-supported":"Este navegador não entende fala neste idioma."};
const vozDica=(l,b)=>l==="ja"?b[0]+"＿".repeat(Math.min(5,b.length-1)):b.split(" ").map(w=>w[0]+"_".repeat(Math.min(7,w.length-1))).join(" ");

/* modos: "memoria" (sentido + iniciais), "eco" (ouvir e repetir sem ler), "ler" (texto à vista) */
function exVoz(l,it,done,o){ o=o||{}; const modo=o.modo||"memoria", jogo=!!o.jogo, bl=it.bl||blocos(l,it,l==="ja"?8:9)||[it.text], card=h("div",{class:"card ex-card voz"}); let tent=0, mudo=0, ajuda=modo!=="memoria", fim=false, para=null;
  const linha=h("div",{class:"voz-linha",lang:l}), pinta=(ok)=>{ linha.innerHTML=""; bl.forEach((b,i)=>linha.append(h("span",{class:"voz-b"+(ok?(ok[i]?" sim":" falta"):""),text:ok||modo==="ler"?b:modo==="eco"?"・・・":vozDica(l,b)}))); };
  const vivo=h("div",{class:"voz-vivo small muted",lang:l,"aria-live":"polite"}), zona=h("div",{class:"stack"}), ouvir=h("button",{class:"btn",type:"button",text:"▶ Ouvir",onclick:()=>{ if(modo==="memoria"&&!ajuda){ ajuda=true; } speak(it.text,l); }});
  const sentido=h("div",{class:modo==="memoria"?"prompt center":"pt small"},modo==="memoria"?h("b",{text:it.pt}):it.pt); if(modo==="eco") sentido.hidden=true;
  const corpo=()=>[h("div",{lang:l,text:it.text}),l==="ja"&&it.kana?h("div",{class:"kana",text:it.kana}):null,h("div",{class:"pt small",text:it.pt})];
  const acaba=(nota,ok,ouvi,auto)=>{ if(fim) return; fim=true; zona.innerHTML=""; vivo.textContent=""; ouvir.remove(); sentido.remove(); addDay(l,{fala:1}); const bom=nota>=.55, otimo=nota>=.85; pinta(ok);
    if(bom){ tally(l,"fala",true,otimo?(ajuda?8:12):5); if(jogo&&RPG.on){ rpgEco(otimo?(ajuda?5:8):3,otimo?"voz":""); if(RPG.cena&&otimo) RPG.cena.onda(l==="ja"?"#ff9a7a":"#ffe08a"); rpgFx(l==="ja"?"声の一撃！":"Stimmschlag!",50,30,"crit",1300); } }
    else if(jogo&&RPG.on&&RPG.cena){ RPG.cena.golpe(true,false,null,"eco"); rpgFx("sem dano: fala não tira vida",34,30,"cura",1500); } else if(!jogo) tally(l,"fala",false,1);
    zona.append(feedback(bom,auto?(bom?"Dita em voz alta":"Fica para a próxima"):bom?(otimo?"Falou muito bem":"Deu para entender")+" · "+Math.round(nota*100)+"%":"Ainda não saiu. Ouça e siga.",ouvi?h("div",{class:"small muted",text:"Ouvi: "+ouvi}):null,...corpo().slice(1)),h("div",{class:"row"},h("button",{class:"btn",type:"button",text:"▶ Ouvir",onclick:()=>speak(it.text,l)})),contBtn(()=>done(jogo?true:bom),null,false)); setTimeout(()=>{ if(card.isConnected) speak(it.text,l); },bom?700:250); };
  /* sem reconhecimento: diz em voz alta, compara com a gravação e dá a própria nota */
  const propria=mot=>{ zona.innerHTML=""; vivo.textContent=""; zona.append(mot?h("p",{class:"small muted",text:mot+" Diga em voz alta e confira você mesmo."}):null||"",h("button",{class:"btn primary wide",type:"button",text:"Já falei, quero conferir",onclick:()=>{ zona.innerHTML=""; pinta(bl.map(()=>true)); sentido.hidden=false; speak(it.text,l); zona.append(h("div",{class:"eyebrow",text:"Saiu igual?"}),h("div",{class:"opts voz-auto"},...[["Igual",.9],["Parecido",.6],["Não saiu",0]].map(([t,n])=>h("button",{class:"opt",type:"button",text:t,onclick:()=>acaba(n,bl.map(()=>n>0),"",true)})))); }}),outro()); };
  const outro=()=>jogo?h("button",{class:"btn ghost small",type:"button",text:"🤫 Não posso falar agora",onclick:()=>{ VOZ.calado=true; stopAudio(); card.replaceWith(exMontar(l,Object.assign({bl},it),done,{chip:"🧩 Em silêncio"})); }}):h("button",{class:"btn ghost small",type:"button",text:"Pular",onclick:()=>{ stopAudio(); done(true); }});
  const mic=h("button",{class:"btn primary wide voz-mic",type:"button"}), pronta=t=>{ mic.classList.remove("on"); mic.textContent=t; para=null; };
  mic.onclick=()=>{ if(para){ mic.textContent="Conferindo…"; para(); return; } mic.classList.add("on"); mic.textContent="🎙 Ouvindo… toque ao terminar"; vivo.textContent=""; para=vozOuve(l,card,t=>vivo.textContent=t,r=>{ if(fim) return;
      if(r.alts){ const n=vozNota(l,it,bl,r.alts); tent++; if(n.nota>=.55||tent>=2){ acaba(n.nota,n.ok,n.ouvi); return; } pronta("🎙 Tentar mais uma vez"); pinta(n.ok); ajuda=true; vivo.textContent="Ouvi: "+n.ouvi+". As partes em laranja não chegaram."; speak(it.text,l); return; }
      if(r.erro==="no-speech"||r.erro==="aborted"){ mudo++; if(mudo>=2){ propria("Não consegui ouvir você."); return; } pronta("🎙 Falar de novo"); vivo.textContent="Não ouvi nada. Chegue mais perto do microfone."; return; }
      VOZ.sem=VOZ_MOTIVO[r.erro]||"O reconhecimento de voz falhou aqui."; propria(VOZ.sem); }); };
  pinta(); pronta("🎙 Falar"); card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:jogo?"🎙 Golpe de voz":"🎙 Fala"}),h("span",{text:modo==="memoria"?"Diga em "+(l==="ja"?"japonês":"alemão")+", de memória":modo==="eco"?"Ouça e repita, sem ler":"Ouça e diga em voz alta"})),sentido,linha,h("div",{class:"row",style:"justify-content:center"},ouvir),vivo,zona);
  if(!SR) propria("Este navegador não confere a fala."); else if(VOZ.sem) propria(VOZ.sem); else zona.append(mic,outro());
  if(modo!=="memoria") setTimeout(()=>{ if(card.isConnected) speak(it.text,l); },250); return card; }
/* a frase montada de ouvido volta quatro inimigos depois, para ser dita de memória (até 2 por expedição) */
function poeVozes(l,fila){ VOZ.calado=false; let n=0; for(let i=0;i<fila.length&&n<2;i++){ const e=fila[i]; if(e.tipo!=="frase"||e.ex) continue; n++; const longa=e.f.n>(l==="ja"?24:11); let p=Math.min(i+4,fila.length); while(p>i+1&&fila[p-1]&&fila[p-1].chefe) p--; fila.splice(p,0,{v:e.v,tipo:"frase",f:e.f,ex:"voz",o:{modo:longa?"eco":"memoria"}}); } return fila; }
