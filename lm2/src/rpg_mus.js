/* ===================== Jogo — música de fundo (v4.1) =====================
   8 músicas em loop gravadas por src/musica.py (lm2/audio/m): vila, expedição (duas, alternadas por capítulo) e chefão de cada
   língua. Com névoa ela soa abafada e abre conforme a luz volta; baixa quando há voz e para nos exercícios de escuta.
   Se o arquivo não carregar (sem internet na primeira vez), toca a trilha gerada na hora (Web Audio) no lugar. */
const MUS={on:false,iv:null,faixas:{},atual:null,pede:null,sint:false,modo:"vila",luz:0,combo:0,mudo:false};
const musNivel=()=>!S.rpg?2:S.rpg.musica===false?0:S.rpg.musVol===1?1:2, musLigada=()=>musNivel()>0;
const MUS_LOOP={abertura:64.864865,ja_vila:96,ja_luta1:76.8,ja_luta2:81.702128,ja_chefe:61.935484,de_vila:110.769231,de_luta1:76.8,de_luta2:49.655172,de_chefe:60.952381}, MUS_SOBRA=.25;
const musFaixa=()=>MUS.modo==="abertura"?"abertura":MUS.l+"_"+(MUS.modo==="vila"?"vila":MUS.modo==="chefe"?"chefe":"luta"+(1+((rpgM(MUS.l).cap||0)%2)));
function musToca(){ // troca de faixa com fusão de 1,2 s
  const n=musFaixa(); if(MUS.sint||MUS.pede===n||(MUS.atual&&MUS.atual.n===n)) return; MUS.pede=n;
  (MUS.faixas[n]=MUS.faixas[n]||fetch("audio/m/"+n+".mp3").then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>new Promise((ok,no)=>ACX.decodeAudioData(b,ok,no)))).then(buf=>{
    if(!MUS.on||MUS.pede!==n) return; MUS.pede=null; const t=ACX.currentTime, s=ACX.createBufferSource(), g=ACX.createGain(), v=MUS.atual;
    s.buffer=buf; s.loop=true; s.loopStart=MUS_SOBRA; s.loopEnd=MUS_SOBRA+MUS_LOOP[n]; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(1,t+(v?1.2:.5)); s.connect(g); g.connect(MUS.filtro); s.start(t,MUS_SOBRA);
    if(v){ v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value,t); v.g.gain.linearRampToValueAtTime(0,t+1.2); try{ v.s.stop(t+1.3); }catch(e){} } MUS.atual={n,s,g};
    Object.keys(MUS.faixas).forEach(k=>{ if(k!==n&&(!v||k!==v.n)) delete MUS.faixas[k]; }); // no máximo duas músicas na memória do celular
  }).catch(()=>{ delete MUS.faixas[n]; if(MUS.pede!==n) return; MUS.pede=null; if(MUS.on&&!MUS.atual&&!MUS.sint) musSint(MUS.l); });
}
const ESC={ja:[[0,1,5,7,8],[0,2,4,7,9]],de:[[0,2,3,5,7,9,10],[0,2,4,5,7,9,11]]};
function musCorda(m,l){ const k=l+m; MUS.bufs=MUS.bufs||{}; if(MUS.bufs[k]) return MUS.bufs[k]; const sr=ACX.sampleRate, f=440*Math.pow(2,(m-69)/12), N=Math.round(sr/f), n=Math.floor(sr*1.9), b=ACX.createBuffer(1,n,sr), d=b.getChannelData(0), r=new Float32Array(N); let u=0; for(let i=0;i<N;i++){ const w=Math.random()*2-1; u=l==="ja"?w*.75+u*.25:w*.4+u*.6; r[i]=u; } const dec=l==="ja"?.994:.9965; let j=0; for(let i=0;i<n;i++){ const a=r[j], c=r[(j+1)%N]; d[i]=a*Math.min(1,i/40)*Math.min(1,(n-i)/2000); r[j]=(a+c)*.5*dec; j=(j+1)%N; } return MUS.bufs[k]=b; }
function musNota(m,t,v,l,pan){ const s=ACX.createBufferSource(), g=ACX.createGain(); s.buffer=musCorda(m,l); g.gain.value=v; s.connect(g); if(ACX.createStereoPanner){ const p=ACX.createStereoPanner(); p.pan.value=pan||0; g.connect(p); p.connect(MUS.out); } else g.connect(MUS.out); if(MUS.eco) g.connect(MUS.eco); s.start(t); }
function musTambor(t,v,f){ const o=ACX.createOscillator(), g=ACX.createGain(); o.frequency.setValueAtTime(f||120,t); o.frequency.exponentialRampToValueAtTime(46,t+.16); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.42); o.connect(g).connect(MUS.out); o.start(t); o.stop(t+.45); }
function musSino(m,t,v){ [1,2.76].forEach((k,i)=>{ const o=ACX.createOscillator(), g=ACX.createGain(); o.frequency.value=440*Math.pow(2,(m-69)/12)*k; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v/(1+i*3),t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+1.5/(1+i)); o.connect(g); g.connect(MUS.out); if(MUS.eco) g.connect(MUS.eco); o.start(t); o.stop(t+1.6); }); }
function musFrase(){ const n=MUS.modo==="chefe"?8:8, a=[]; let g=Math.floor(Math.random()*4)+3; for(let i=0;i<n;i++){ const toca=i===0||Math.random()<(MUS.modo==="vila"?.42:MUS.modo==="chefe"?.8:.6); g=Math.max(0,Math.min(11,g+pick([-2,-1,-1,1,1,2]))); a.push(toca?g:null); } return a; }
function musInicia(l,modo,clima){
  MUS.l=l; MUS.modo=modo||"vila"; if(!musLigada()) return; try{ ACX=ACX||new (window.AudioContext||window.webkitAudioContext)(); if(ACX.state==="suspended") ACX.resume(); }catch(e){ return; }
  if(MUS.on){ MUS.frase=null; musToca(); return; } MUS.on=true; const t=ACX.currentTime; MUS.master=ACX.createGain(); MUS.master.gain.setValueAtTime(0,t); MUS.master.connect(ACX.destination); MUS.out=ACX.createGain(); MUS.out.connect(MUS.master);
  MUS.filtro=ACX.createBiquadFilter(); MUS.filtro.type="lowpass"; MUS.filtro.Q.value=.3; MUS.filtro.frequency.value=5000; MUS.filtro.connect(MUS.master); MUS.fixos=[]; MUS.atual=null; MUS.pede=null; MUS.sint=false;
  if(clima==="chuva"||clima==="neve"){ const n=ACX.sampleRate*3, b=ACX.createBuffer(1,n,ACX.sampleRate), d=b.getChannelData(0); let u=0; for(let i=0;i<n;i++){ u=u*.92+(Math.random()*2-1)*.08; d[i]=clima==="chuva"?(Math.random()*2-1)*.35+u:u*2.4; } const s=ACX.createBufferSource(), f=ACX.createBiquadFilter(), g=ACX.createGain(); s.buffer=b; s.loop=true; f.type=clima==="chuva"?"bandpass":"lowpass"; f.frequency.value=clima==="chuva"?2600:520; g.gain.value=clima==="chuva"?.05:.09; s.connect(f); f.connect(g); g.connect(MUS.out); s.start(); MUS.fixos.push(s); }
  clearInterval(MUS.iv); MUS.iv=setInterval(musTique,90); musToca();
}
function musSint(l){ // reserva: a trilha gerada na hora
  MUS.sint=true;
  const e=ACX.createDelay(1), fb=ACX.createGain(), fl=ACX.createBiquadFilter(); e.delayTime.value=.34; fb.gain.value=.34; fl.type="lowpass"; fl.frequency.value=2100; e.connect(fl); fl.connect(fb); fb.connect(e); fl.connect(MUS.master); MUS.eco=ACX.createGain(); MUS.eco.gain.value=.3; MUS.eco.connect(e);
  const raiz=l==="ja"?50:45; MUS.raiz=raiz; [raiz-12,raiz-5].forEach((m,i)=>{ const o=ACX.createOscillator(), g=ACX.createGain(), lf=ACX.createOscillator(), lg=ACX.createGain(); o.type="triangle"; o.frequency.value=440*Math.pow(2,(m-69)/12); g.gain.value=.045; lf.frequency.value=.07+i*.05; lg.gain.value=.022; lf.connect(lg).connect(g.gain); o.connect(g).connect(MUS.out); o.start(); lf.start(); MUS.fixos.push(o,lf); });
  MUS.prox=ACX.currentTime+.15; MUS.i=0; MUS.frase=null;
}
function musVoz(){ try{ if(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending)) return true; }catch(e){} return !!(CLIP&&!CLIP.paused&&!CLIP.ended); }
function musTique(){ if(!MUS.on) return; if((MUS.modo==="abertura"?!abreToca():!RPG.on&&!document.querySelector("canvas.rpg-cv"))||!musLigada()){ musPara(); return; }
  const t=ACX.currentTime, cheio=({abertura:.5,vila:.6,chefe:.52}[MUS.modo]||.45)*(musNivel()===1?.4:1), alvo=document.hidden||MUS.mudo?0:musVoz()?cheio*.2:cheio; MUS.master.gain.setTargetAtTime(alvo,t,alvo?.25:.06);
  MUS.filtro.frequency.setTargetAtTime(MUS.modo==="vila"||MUS.modo==="abertura"?14000:2600+13000*Math.min(1,MUS.luz+MUS.combo*.05),t,.8); if(!MUS.sint){ musToca(); return; }
  const l=MUS.l, bpm=MUS.modo==="chefe"?116:MUS.modo==="vila"?62:88, passo=60/bpm/2, esc=ESC[l][MUS.luz>.6||MUS.modo==="vila"&&MUS.luz>.3?1:0];
  const nota=(g,o)=>MUS.raiz+12*(o||0)+esc[((g%esc.length)+esc.length)%esc.length]+12*Math.floor(g/esc.length); if(MUS.prox<t) MUS.prox=t+.05;
  while(MUS.prox<t+.25){ const i=MUS.i%16, x=MUS.prox+Math.random()*.012; if(!MUS.frase||MUS.i%32===0){ MUS.antiga=MUS.frase; MUS.frase=MUS.antiga&&Math.random()<.35?MUS.antiga:musFrase(); }
    const g=MUS.frase[i%8]; if(g!=null) musNota(nota(i>=8&&Math.random()<.4?g+1:g,1),x,.2+(i%4===0?.08:0),l,sen(MUS.i)*.35); if(i===0||i===8) musNota(nota(i?3:0,0),x,.24,l,0); if(l==="de"&&MUS.modo!=="vila"&&i%4===2) musNota(nota([2,4][(i>>2)%2],0),x,.12,l,-.3);
    if(MUS.modo!=="vila"){ if(i===0||(MUS.modo==="chefe"&&i%4===0)||(MUS.combo>=3&&i===10)) musTambor(x,.3,MUS.modo==="chefe"?150:110); if(MUS.modo==="chefe"&&(i===6||i===7||i===14)) musTambor(x,.14,210); }
    if(MUS.combo>=5&&i%4===3) musSino(nota(Math.floor(Math.random()*5)+5,2),x,.03); MUS.prox+=passo; MUS.i++; } }
function musPara(){ if(!MUS.on) return; MUS.on=false; clearInterval(MUS.iv); try{ const t=ACX.currentTime; MUS.master.gain.cancelScheduledValues(t); MUS.master.gain.setTargetAtTime(0,t,.2); const f=MUS.fixos.concat(MUS.atual?[MUS.atual.s]:[]), m=MUS.master; MUS.atual=null; MUS.pede=null; setTimeout(()=>{ f.forEach(o=>{ try{ o.stop(); }catch(e){} }); m.disconnect(); },1200); }catch(e){} }
const MUS_ROT=["🔇 Sem música","🎵 Baixinha","🎵 Música"];
function musBotao(){ const b=h("button",{class:"btn ghost small",type:"button","aria-label":"Volume da música do jogo",text:MUS_ROT[musNivel()]});
  b.onclick=()=>{ const n=[2,0,1][musNivel()], st=rpgSt(); st.musica=n>0; st.musVol=n||2; save(); b.textContent=MUS_ROT[n]; if(n) musInicia(L(),RPG.on?MUS.modo:TAB==="hoje"?"abertura":"vila",MUS.clima); else musPara(); }; return b; }
/* o navegador só libera som depois de um toque; e a música descansa com a tela apagada */
document.addEventListener("pointerdown",()=>{ if(MUS.on&&ACX&&ACX.state==="suspended") ACX.resume(); },true);
document.addEventListener("visibilitychange",()=>{ if(!MUS.on||!ACX) return; if(document.hidden) ACX.suspend(); else ACX.resume(); });
