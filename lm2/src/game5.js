/* ===================== v2.8: mais lúdico, sem exagero ===================== */
/* espera o áudio que estiver tocando acabar (clipe gravado ou voz do aparelho) */
function quandoAudioAcabar(cb){ const t0=Date.now(); let quieto=0;
  const tocando=()=>{ try{ if(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending)) return true; }catch(e){} return !!(CLIP&&!CLIP.paused&&!CLIP.ended); };
  const iv=setInterval(()=>{ const dt=Date.now()-t0; quieto=tocando()?0:quieto+1;
    if((dt>500&&quieto>=3)||dt>10000){ clearInterval(iv); cb(); } },120); }
function vibra(ok){ if(S.settings.vibra===false) return; try{ navigator.vibrate&&navigator.vibrate(ok?12:[25,45,25]); }catch(e){} }
/* sons curtos (Web Audio, nada baixado) */
function tons(notas,vol,tipo){ if(!S.settings.sounds) return; try{ ACX=ACX||new (window.AudioContext||window.webkitAudioContext)(); const t=ACX.currentTime;
  notas.forEach(([f,ini,dur])=>{ const o=ACX.createOscillator(), g=ACX.createGain(); o.type=tipo||"triangle"; o.frequency.value=f;
    g.gain.setValueAtTime(0,t+ini); g.gain.linearRampToValueAtTime(vol||.05,t+ini+.015); g.gain.exponentialRampToValueAtTime(.0001,t+ini+dur);
    o.connect(g).connect(ACX.destination); o.start(t+ini); o.stop(t+ini+dur+.02); }); }catch(e){} }
function fanfarra(tipo){
  if(tipo==="bloco") tons([[523,0,.16],[659,.1,.16],[784,.2,.28]],.045);
  else if(tipo==="perfeito") tons([[784,0,.12],[988,.08,.12],[1175,.16,.12],[1568,.24,.35]],.04,"sine");
  else if(tipo==="nivel") tons([[523,0,.15],[659,.12,.15],[784,.24,.15],[1047,.36,.45]],.055);
  else if(tipo==="metas") tons([[392,0,.18],[523,.14,.18],[659,.28,.18],[784,.42,.18],[1047,.56,.6]],.055);
  else if(tipo==="tempo") tons([[880,0,.12],[660,.16,.2]],.04,"sine");
}
/* marcos da sequência de acertos */
function marcoCombo(n){ const txt={5:"🔥 5 seguidas!",10:"🔥🔥 10 seguidas!",15:"⚡ 15 seguidas!",20:"🌟 20 seguidas! すごい！"}[n]||("🌟 "+n+" seguidas!");
  toast(txt,1600); tons([[1047,0,.1],[1319,.07,.1],[1568,.14,.22]],.04,"sine"); if(n>=10) try{ confetti(30); }catch(e){} }
/* fim do tempo do bloco: avisa e deixa terminar o que está fazendo */
function avisoTempo(){ fanfarra("tempo"); toast("⏰ Tempo do bloco: termine o que está fazendo e o app segue sozinho.",3500); }
/* metas do dia: comemora uma vez por dia e por idioma */
function checaMetas(l){ try{ const g=metasDoDia(l); if(!g.every(x=>x[1]>=x[2])) return; S.metasFeitas=S.metasFeitas||{}; const k=TODAY()+":"+l; if(S.metasFeitas[k]) return;
  S.metasFeitas[k]=1; save(); setTimeout(()=>{ fanfarra("metas"); confetti(120); toast("🏆 Metas de hoje completas ("+(l==="ja"?"日本語":"Deutsch")+")! お疲れさま / Gut gemacht!",5000); },600); }catch(e){} }
