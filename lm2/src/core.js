/* ===================== LANGUAGE MASTER 2.0 — núcleo ===================== */
const APP_VERSION="5.1.0", SCHEMA=1;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function h(tag,a,...kids){
  const e=document.createElement(tag);
  if(a) for(const k in a){ const v=a[k]; if(v==null||v===false) continue;
    if(k==="text") e.textContent=v; else if(k==="html") e.innerHTML=v; else if(k==="class") e.className=v;
    else if(k==="style") e.setAttribute("style",v); else if(k.startsWith("on")) e.addEventListener(k.slice(2),v);
    else if(k==="value") e.value=v; else if(k==="checked") e.checked=!!v; else e.setAttribute(k,v===true?"":v); }
  kids.flat(9).forEach(c=>{ if(c==null||c===false) return; e.append(c.nodeType?c:document.createTextNode(String(c))); });
  return e;
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const TODAY=()=>ymd(new Date());
function addDays(s,n){const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return ymd(d);}
function dayDiff(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5);}
const brDate=s=>{const [y,m,d]=s.split("-");return d+"/"+m;};
const fmt=n=>Math.round(n).toLocaleString("pt-BR");
const LANGNAME={ja:"japonês",de:"alemão"};
function weekKey(s){const d=new Date((s||TODAY())+"T12:00:00");const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return ymd(d);} // segunda-feira
function toast(msg,ms){const t=$("#gtoast");t.textContent=msg;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,ms||2600);}
async function copyText(txt){try{await navigator.clipboard.writeText(txt);toast("Copiado ✔");return true;}catch(e){ showCopyBox(txt); return false;}}
function showCopyBox(txt){
  const ta=h("textarea",{rows:"8",readonly:true,value:txt});
  const box=h("div",{class:"card stack",style:"position:fixed;inset:10% 4%;z-index:70;overflow:auto"},h("b",{text:"Copie o texto abaixo (segure e selecione tudo)"}),ta,h("button",{class:"btn primary",text:"Fechar",onclick:()=>box.remove()}));
  document.body.append(box); ta.select();
}

/* ---------------- estado e armazenamento ---------------- */
const LS="lm2";
let STORAGE_OK=true;
function blankState(){return {schemaVersion:SCHEMA,appVersion:APP_VERSION,created:TODAY(),loads:0,
  settings:{theme:"auto",dex:"auto",dayRule:{ja:[0,1,3,5],de:[2,4,6]},autoAudio:false,blitzTheme:true,voice:{},sounds:true},
  lang:"ja",items:{},order:{ja:[],de:[]},
  skills:{ja:{esc:4,voc:5,gram:5,fala:2},de:{esc:3,voc:3,gram:3,fala:2}},
  skillHist:{ja:[],de:[]}, evalBuf:{ja:null,de:null}, lowStreak:{ja:{},de:{}}, sessionsN:{ja:0,de:0},
  hist:{}, errs:[], listenLog:[], xp:0, journey:{ja:0,de:0}, bosses:{}, league:{div:0,week:null,lastResult:null},
  catalog:{}, packs:[], note:"", deDiagDone:false, lastSeenVersion:null};}
let S=blankState();
function loadState(){
  try{ const raw=localStorage.getItem(LS); if(raw){ let o=null; try{ o=JSON.parse(raw); }catch(e){ try{ localStorage.setItem("lm2_corrompido_"+Date.now(),raw); }catch(er){} o=recuperaBackup(); }
         if(o){ const antes=o.appVersion; S=migrate(o); if(antes&&antes!==APP_VERSION){ try{ localStorage.setItem("lm2_antes_da_"+APP_VERSION,raw); }catch(e){} } S.appVersion=APP_VERSION; } }
       else { const o=recuperaBackup(); if(o) S=migrate(o); }
       localStorage.setItem("lm2_probe","1"); if(localStorage.getItem("lm2_probe")!=="1") STORAGE_OK=false; }
  catch(e){ STORAGE_OK=false; }
  S.loads=(S.loads||0)+1;
}
function recuperaBackup(){ for(const k of ["lm2_bak_1","lm2_bak_2","lm2_bak_3"]){ try{ const r=localStorage.getItem(k); if(r){ const o=JSON.parse(r); if(o&&o.items) return o; } }catch(e){} } return null; }
function migrate(o){
  const b=blankState();
  // versão 1: completa campos novos sem perder nada
  for(const k in b) if(o[k]===undefined) o[k]=b[k];
  o.settings=o.settings||{}; for(const k in b.settings) if(o.settings[k]===undefined) o.settings[k]=b.settings[k];
  o.schemaVersion=SCHEMA; return o;
}
let saveT=null;
function save(){ clearTimeout(saveT); saveT=setTimeout(saveNow,400); }
function saveNow(){ try{ localStorage.setItem(LS,JSON.stringify(S)); }catch(e){ STORAGE_OK=false; } }
function rotateBackup(){ try{ for(let i=3;i>1;i--){ const p=localStorage.getItem("lm2_bak_"+(i-1)); if(p) localStorage.setItem("lm2_bak_"+i,p);} localStorage.setItem("lm2_bak_1",JSON.stringify(S)); }catch(e){} }
window.addEventListener("pagehide",saveNow);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) saveNow(); });

/* ---------------- conteúdo ---------------- */
const C={ja:{words:[],gram:[],trechos:[],fala:[],byId:{}},de:{words:[],gram:[],trechos:[],fala:[],byId:{}}};
function addWord(l,v){ if(C[l].byId[v.id]){ Object.assign(C[l].byId[v.id],v); return C[l].byId[v.id]; } v.lang=l; v.kind="w"; C[l].words.push(v); C[l].byId[v.id]=v; return v; }
function addGram(l,g){ g.lang=l; g.kind="g"; if(C[l].byId[g.id]){ Object.assign(C[l].byId[g.id],g); return; } C[l].gram.push(g); C[l].byId[g.id]=g; }
function addTrecho(l,t){ if(C[l].trechos.find(x=>x.id===t.id)) return; t.lang=l; C[l].trechos.push(t); }
function addFala(l,f){ if(C[l].fala.find(x=>x.id===f.id)) return; f.lang=l; C[l].fala.push(f); }
const jaId=w=>"ja-w-"+w, deId=w=>"de-w-"+w.replace(/\s*\(sich\)/,"").trim();
function buildContent(){
  JA_WORDS.forEach(a=>addWord("ja",{id:jaId(a[0]),w:a[0],r:a[1],m:a[2],src:a[3],lvl:"N3",ex:[a[4],a[5],a[6]]}));
  DATA.jaQueue.forEach(a=>addWord("ja",{id:jaId(a[0]),w:a[0],r:a[1],m:a[2],mEn:true,src:a[3],lvl:"N3",ex:(typeof JA_EX4!=="undefined"&&JA_EX4[a[0]])||null}));
  JA_GRAM.forEach(g=>addGram("ja",g)); JA_TRECHOS.forEach(t=>addTrecho("ja",t)); JA_FALA.forEach(f=>addFala("ja",f));
  DE_WORDS.forEach(a=>addWord("de",{id:deId(a[0]),w:a[0],art:a[1],pl:a[2],m:a[3],p2:a[4],aux:a[5],lvl:"A2",ex:[a[6],"",a[7]]}));
  DE_GRAM.forEach(g=>addGram("de",g)); DE_TRECHOS.forEach(t=>addTrecho("de",t)); DE_FALA.forEach(f=>addFala("de",f));
  (S.packs||[]).forEach(p=>mergePack(p,true));
  (S.extraWords||[]).forEach(v=>{ const f=v.catKey?CAT_FIXM[v.lang].get(v.catKey):undefined, est=S.items[v.id]&&S.items[v.id].st>0; if(f===null&&!est) return; const x=Object.assign({},v); if(f&&v.lang==="de"){ const m=f.w.match(/^(der|die|das)\s+(.*)$/); x.w=m?m[2]:f.w; x.art=m?m[1]:""; if(f.w!==v.catKey) x.ex=null; } if(f) x.m=f.m; addWord(x.lang,x); });   // v4.1: correções valem também para o que já estava na fila
  ["ja","de"].forEach(l=>{ const known=new Set(S.order[l]); C[l].words.forEach(v=>{ if(!known.has(v.id)){ S.order[l].push(v.id); known.add(v.id);} }); });
}
function mergePack(p,silent){
  const l=p.idioma, out={w:0,g:0,t:0,f:0};
  (p.palavras||[]).forEach(x=>{ if(!x||!x.w||!x.m) return; const id=x.id||(l==="ja"?jaId(x.w):deId(x.w));
    const had=!!C[l].byId[id]; addWord(l,{id,w:x.w,r:x.r||"",m:x.m,mEn:false,lvl:x.lvl||"",src:x.origem||"pacote",art:x.art||"",pl:x.pl||"",p2:x.p2||"",aux:x.aux||"",ex:Array.isArray(x.ex)&&x.ex[0]?x.ex:(had?C[l].byId[id].ex:null)});
    if(!had) out.w++; else if(x.ex) out.w++; });
  (p.gramatica||[]).forEach(g=>{ if(g&&g.id&&g.t&&Array.isArray(g.q)){ if(!C[l].byId[g.id]) out.g++; addGram(l,g);} });
  (p.trechos||[]).forEach(t=>{ if(t&&t.id&&Array.isArray(t.frases)){ if(!C[l].trechos.find(x=>x.id===t.id)) out.t++; addTrecho(l,t);} });
  (p.fala||[]).forEach(f=>{ if(f&&f.id&&f.pergunta){ if(!C[l].fala.find(x=>x.id===f.id)) out.f++; addFala(l,f);} });
  if(!silent && p.config) applyConfig(l,p.config,out);
  return out;
}
function validatePack(p){
  if(!p||p.tipo!=="pacote-lm2") return "O JSON não é um pacote do Language Master (falta \"tipo\": \"pacote-lm2\").";
  if(!["ja","de"].includes(p.idioma)) return "O campo \"idioma\" precisa ser \"ja\" ou \"de\".";
  if(!p.id) return "O pacote precisa de um \"id\".";
  return null;
}

/* ---------------- revisão espaçada ---------------- */
const IV=[0,0,1,3,7,14,30,60,120];       // dias até a próxima revisão por estágio (1–8)
const STAGE=["novo","1","2","3","4","5 · sabida","6","7","8"];
function item(id){ return S.items[id]; }
function ensure(id){ return S.items[id]||(S.items[id]={st:0,due:TODAY(),ok:0,no:0,lapses:0}); }
function introduce(v,st){ const it=ensure(v.id); if(!it.st){ it.st=st||1; it.intro=TODAY(); it.S=0; it.due=addDays(TODAY(),1);} save(); return it; }
/* =========================================================
   Repetição espaçada: FSRS-6 (o mesmo do app antigo, conferido contra o ts-fsrs)
   Cada palavra tem estabilidade S (dias até a chance de lembrar cair a 90 %) e dificuldade D (1–10).
   Volta quando a chance de lembrar chega a 90 %. Nota automática: errou 1 · acertou 3 · acertou escrevendo/produzindo 4.
   Os estágios 1–8 continuam só como medida de progresso (5 = sabida).
   ========================================================= */
const W=[0.212,1.2931,2.3065,8.2956,6.4133,0.8334,3.0194,0.001,1.8722,0.1666,0.796,1.4835,0.0614,0.2629,1.6483,0.6014,1.8729,0.5425,0.0912,0.0658,0.1542];
const DECAY=-W[20], FACTOR=Math.pow(0.9,1/DECAY)-1, MAX_IVL=730;
const R_TARGET=0.9;
const clampD = d => Math.min(10, Math.max(1, d));
const clampS = x => Math.max(0.01, Math.min(36500, x));
function fsrsR(t, S){ return Math.pow(1 + FACTOR*t/S, DECAY); }
function fsrsD0(r){ return W[4] - Math.exp(W[5]*(r-1)) + 1; }
function fsrsNextD(D, r){ const d0easy=fsrsD0(4); const damp=D + (10-D)*(-W[6]*(r-3))/9; return clampD(W[7]*d0easy + (1-W[7])*damp); }
function fsrsRecall(S, D, R, r){ return S*(1 + Math.exp(W[8])*(11-D)*Math.pow(S,-W[9])*(Math.exp((1-R)*W[10])-1)*(r===2?W[15]:1)*(r===4?W[16]:1)); }
function fsrsForget(S, D, R){ return Math.min(W[11]*Math.pow(D,-W[12])*(Math.pow(S+1,W[13])-1)*Math.exp((1-R)*W[14]), S/Math.exp(W[17]*W[18])); }
function fsrsShort(S, r){ let inc=Math.exp(W[17]*(r-3+W[18]))*Math.pow(S,-W[19]); if(r>=3) inc=Math.max(inc,1); return S*inc; }
function fsrsInterval(S){ return Math.min(MAX_IVL, Math.max(1, Math.round(S/FACTOR*(Math.pow(R_TARGET,1/DECAY)-1)))); }
const diffDays=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5);
/* palavras do agendador por estágios continuam de onde estavam */
function migrateItem(it){
  if(it && !("S" in it) && it.st>0 && it.due){ const iv=Math.max(1,IV[it.st]||1); it.S=iv; it.ultRev=addDays(it.due,-iv);
    it.D=clampD(5+Math.min(3,it.lapses||0)-((it.ok||0)>=6?1:0)); }
  return it;
}
function schedule(it, rating){
  migrateItem(it);
  const today=typeof TODAY==="function"?TODAY():TODAY;
  const r=Math.min(4,Math.max(1,rating|0));
  if(!it.S || !it.ultRev){                       // primeira revisão
    it.S=clampS(W[r-1]); it.D=clampD(fsrsD0(r));
  } else {
    const t=Math.max(0, diffDays(it.ultRev, today));
    if(t<1) it.S=clampS(fsrsShort(it.S, r));
    else {
      const R=fsrsR(t, it.S);
      it.S=clampS(r===1 ? fsrsForget(it.S, it.D, R) : fsrsRecall(it.S, it.D, R, r));
    }
    it.D=fsrsNextD(it.D, r);
  }
  it.S=Math.round(it.S*1e4)/1e4; it.D=Math.round(it.D*1e4)/1e4;
  it.ultRev=today;
  it.intervalo=fsrsInterval(it.S);
  it.due=addDays(today, it.intervalo);
}
/* ===================== fim do FSRS ===================== */
let REV_BONUS=false;
function grade(v,ok,info){
  const it=ensure(v.id);
  if(!it.st){ it.st=1; it.intro=TODAY(); it.S=0; }
  const revDeVerdade=it.S>0 && it.due<=TODAY() && it.ultRev!==TODAY();
  if(revDeVerdade && typeof logRet==="function") logRet(v,ok);   // revisão de verdade (vencida)
  REV_BONUS=revDeVerdade && ok;                                   // v2.12: acerto em revisão atrasada vale +3 XP
  // v2.12: só reconhecer (múltipla escolha) vale no máximo "Difícil"; escrever/falar vale "Fácil"
  schedule(it, !ok?1:(info&&info.easy?4:info&&info.rec?2:3));     // FSRS decide o dia da volta
  if(ok){ it.ok++; it.st=Math.min(8,it.st+1); it.lastOk=TODAY(); }
  else { it.no++; if(it.st>=3) it.lapses++; it.st=Math.max(1,it.st-2);
    if(info) logErr(v,info); }
  save(); return it;
}
function logErr(v,info){
  S.errs.unshift({id:v.id,lang:v.lang||S.lang,d:TODAY(),erro:info.wrong||"",certo:info.right||"",ponto:info.ponto||"",acertos:0});
  if(S.errs.length>200) S.errs.length=200;
}
function errHit(v){ S.errs.forEach(e=>{ if(e.id===v.id && e.lastHit!==TODAY()){ e.acertos++; e.lastHit=TODAY(); } }); S.errs=S.errs.filter(e=>e.acertos<3); }
const isKnown=v=>{ const it=S.items[v.id]; return !!(it&&it.st>=5); };
function dueList(l){ const t=TODAY(); return Object.entries(S.items).filter(([id,it])=>it.st>0 && it.due<=t && C[l].byId[id]).map(([id])=>C[l].byId[id]).sort((a,b)=>(S.items[a.id].due<S.items[b.id].due?-1:1)); }
/* v4.1: intercala a fila antiga com as palavras do Portão (que vêm por frequência) */
function newQueue(l){ const f=S.order[l].map(id=>C[l].byId[id]).filter(v=>v&&v.kind==="w"&&!(S.items[v.id]&&S.items[v.id].st>0)), a=f.filter(v=>v.catKey), b=f.filter(v=>!v.catKey), r=[]; for(let i=0;i<Math.max(a.length,b.length);i++){ if(a[i]) r.push(a[i]); if(b[i]) r.push(b[i]); } return r; }
function leeches(l){ return C[l].words.filter(v=>{const it=S.items[v.id];return it&&it.lapses>=3;}); }

/* ---------------- áudio ---------------- */
let VOICES=[];
function loadVoices(){ try{ VOICES=speechSynthesis.getVoices(); }catch(e){ VOICES=[]; } }
try{ loadVoices(); speechSynthesis.onvoiceschanged=loadVoices; }catch(e){}
function voiceFor(l){
  const code=l==="ja"?"ja":"de"; const vs=VOICES.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(code));
  const pref=S.settings.voice&&S.settings.voice[l]; if(pref){ const v=vs.find(x=>x.name===pref); if(v) return v; }
  return vs.find(v=>/google|natural|neural|premium/i.test(v.name))||vs[0]||null;
}
const hasVoice=l=>("speechSynthesis" in window) && (!VOICES.length || !!voiceFor(l));
let SPEAK_ID=0, LAST_AUDIO=null;
function stopAudio(){ if(typeof stopClip==="function") stopClip(); SPEAK_ID++; if(typeof SEQ!=="undefined") SEQ++; try{ speechSynthesis.cancel(); }catch(e){} }
function speak(text,l,o){
  o=o||{}; const f=(typeof clipFor==="function")?clipFor(text,l):null;
  if(f){ SPEAK_ID++; try{ speechSynthesis.cancel(); }catch(e){} LAST_AUDIO=()=>speak(text,l,o); playClip(f,o,()=>ttsSpeak(text,l,o),l); return; }
  ttsSpeak(text,l,o);
}
function ttsSpeak(text,l,o){
  o=o||{}; if(typeof stopClip==="function") stopClip();   // nunca voz do aparelho por cima de um clipe
  const my=++SPEAK_ID; let n=0; const times=o.times||1;
  LAST_AUDIO=()=>speak(text,l,o);
  const one=()=>{ if(my!==SPEAK_ID) return;
    let fired=false; const rate=o.rate||defaultRate(l);
    const end=()=>{ if(fired||my!==SPEAK_ID) return; fired=true; clearTimeout(guard); n++; o.onrep&&o.onrep(n); if(n<times) setTimeout(one,o.gap||1500); else o.onend&&o.onend(); };
    // trava de segurança: se a voz não avisar o fim (ou não existir), segue mesmo assim
    const noVoice=!("speechSynthesis" in window)||(VOICES.length&&!voiceFor(l));
    if(noVoice&&!speak.warned){ speak.warned=true; try{ toast("Sem voz de "+LANGNAME[l]+" instalada neste aparelho (veja Progresso › Ajustes).",5000); }catch(e){} }
    const guard=setTimeout(end,noVoice?400:(1500+text.length*(l==="ja"?170:75))/rate);
    try{ if(!("speechSynthesis" in window)) return;
      const u=new SpeechSynthesisUtterance(text); u.lang=l==="ja"?"ja-JP":"de-DE"; const v=voiceFor(l); if(v) u.voice=v;
      u.rate=rate; u.onend=end; u.onerror=end;
      o.onstart&&o.onstart(); speechSynthesis.speak(u);
    }catch(e){}
  };
  try{ speechSynthesis.cancel(); }catch(e){}
  setTimeout(one,60);
}
let SEQ=0;
function speakSeq(list,l,o){ // lista de textos, um depois do outro
  o=o||{}; let i=0; const my=++SEQ;
  const next=()=>{ if(my!==SEQ) return; if(i>=list.length){ o.onend&&o.onend(); return; } const k=i; o.online&&o.online(k);
    speak(list[k],l,{rate:o.rate,onend:()=>{ if(my!==SEQ) return; i++; setTimeout(next,o.gap||650); }}); };
  next();
  return ()=>{ SEQ++; stopAudio(); };
}
function defaultRate(l){ return (S.rateOverride&&S.rateOverride[l])||escParams(S.skills[l].esc).rate; }
function audioBtn(text,l,o){ return h("button",{class:"iconbtn",title:"Ouvir","aria-label":"Ouvir",onclick:()=>speak(text,l,o),text:"🔊"}); }

/* ---------------- parâmetros de dificuldade ---------------- */
function escParams(lv){
  if(lv<=2) return {rate:.8,frases:4,cov:.98,kana:"all"};
  if(lv<=4) return {rate:.9,frases:5,cov:.97,kana:"all"};
  if(lv<=6) return {rate:1,frases:6,cov:.96,kana:"new"};
  if(lv<=8) return {rate:lv===7?1:1.15,frases:8,cov:.95,kana:"none"};
  return {rate:lv===9?1.15:1.3,frases:10,cov:.95,kana:"none"};
}
/* v2.12 (relatório de pesquisa): palavras novas por idioma — ver RITMO (máx. 15 com ajuste manual).
   Trava por tempo de revisão: se a revisão de ontem ou a de hoje passar do limite, zero palavras novas. */
const SEG_POR_REV=7;
const emFerias=()=>typeof FERIAS_INI!=="undefined" && TODAY()>=FERIAS_INI && TODAY()<=FERIAS_FIM;
const limiteRevMin=l=>emFerias()?(l==="de"?16:12):8;
/* v4.1: férias 11 de alemão e 4 de japonês; rotina 6 e 4. Freio suave: retenção de 7 dias abaixo de 80% corta pela metade */
const RITMO={ferias:{ja:4,de:11},rotina:{ja:4,de:6}};
function newPerDay(l){ const b=(S.newOverride&&S.newOverride[l]!=null)?Math.min(15,S.newOverride[l]):RITMO[emFerias()?"ferias":"rotina"][l], r=typeof retencao==="function"?retencao(l,7):null; return r&&r.n>=20&&r.p<.8?Math.ceil(b/2):b; }
function revMin(l,quando){ const n=quando==="ontem"?(((S.hist[addDays(TODAY(),-1)]||{})[l]||{}).rev||0):dueList(l).length; return n*SEG_POR_REV/60; }
function travaNovas(l){ const lim=limiteRevMin(l), o=revMin(l,"ontem"), h0=revMin(l,"hoje");
  if(h0>lim) return "As revisões de hoje levam ~"+Math.round(h0)+" min (limite "+lim+"): hoje sem palavras novas. Revisões primeiro.";
  if(o>lim) return "Ontem a revisão passou de "+lim+" min (~"+Math.round(o)+"): hoje sem palavras novas, para a fila não crescer.";
  return null; }
const novasHoje=l=>travaNovas(l)?0:newPerDay(l);

/* ---------------- texto: normalização e cobertura ---------------- */
const kata2hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const norm=s=>kata2hira(String(s||"").toLowerCase()).replace(/[\s、。，．,.!?！？「」『』"“”'’:;：・…\-]/g,"").replace(/ß/g,"ss").replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u");
function lev(a,b){ const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let p=Array(n+1).fill(0).map((_,j)=>j);
  for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
const simil=(a,b)=>{ a=norm(a); b=norm(b); if(!a&&!b) return 1; return 1-lev(a,b)/Math.max(a.length,b.length); };
let JA_KNOWN=null, JA_INDEX=null;
function jaIndex(){
  if(JA_INDEX) return JA_INDEX;
  JA_KNOWN=new Set(DATA.jaKnown); const ix=new Map();
  const put=(w,info)=>{ if(!w) return; if(!/[一-鿿]/.test(w) && w.length<3) return; const c=w[0]; if(!ix.has(c)) ix.set(c,[]); ix.get(c).push([w,info]); };
  DATA.jaKnown.forEach(w=>{ put(w,{known:true,w}); if(/[一-鿿]/.test(w)&&/[うくぐすつぬぶむるい]$/.test(w)&&w.length>=3) put(w.slice(0,-1),{known:true,w}); });
  C.ja.words.forEach(v=>{ put(v.w,{v}); if(/[うくぐすつぬぶむるい]$/.test(v.w)&&v.w.length>=2&&/[一-鿿]/.test(v.w)) put(v.w.slice(0,-1),{v}); });
  ix.forEach(l=>l.sort((a,b)=>b[0].length-a[0].length));
  return JA_INDEX=ix;
}
function coverage(l,text){
  const found=[], unknown=[];
  if(l==="ja"){ const ix=jaIndex(); let i=0; const s=text;
    while(i<s.length){ const list=ix.get(s[i]); let hit=null; if(list) for(const e of list){ if(s.startsWith(e[0],i)){ hit=e; break; } }
      if(hit){ found.push(hit[1]); i+=hit[0].length; } else i++; } }
  else { (text.match(/\p{L}+/gu)||[]).forEach(t=>{ const v=C.de.words.find(x=>norm(x.w.replace(/\s*\(sich\)/,""))===norm(t)); if(v) found.push({v}); }); }
  let k=0; found.forEach(f=>{ if(f.known || (f.v&&isKnown(f.v))) k++; else if(f.v && !unknown.includes(f.v)) unknown.push(f.v); });
  return {pct: found.length? k/found.length : null, unknown};
}

/* ---------------- histórico diário ---------------- */
function dayRec(l,d){ d=d||TODAY(); S.hist[d]=S.hist[d]||{}; return S.hist[d][l]=S.hist[d][l]||{min:0,ok:0,no:0,xp:0,esc:0,sh:0,fala:0,neu:0,rev:0,pomo:0}; }
/* v4.2: dia de estudo = pomodoro, 10 respostas ou 8 minutos (o Jogo e a escuta também contam) */
const estudou=(l,d)=>{ const r=(S.hist[d]||{})[l]; return !!r&&((r.pomo||0)>0||(r.ok||0)+(r.no||0)>=10||(r.min||0)>=8); };
function addDay(l,o){ const r=dayRec(l); for(const k in o) r[k]=(r[k]||0)+o[k]; if(o.xp) S.xp=(S.xp||0)+o.xp; save(); refreshChrome(); if(typeof afterXP==="function") afterXP(); if(typeof checaMetas==="function") checaMetas(l); }
function xpOf(d){ const r=S.hist[d]||{}; return (r.ja?r.ja.xp:0)+(r.de?r.de.xp:0); }
const LEVELS=[0,150,400,800,1400,2200,3200,4500,6000,8000,10500,13500,17000,21000,26000];
function rankOf(xp){ let i=0; while(i<LEVELS.length-1 && xp>=LEVELS[i+1]) i++; const a=LEVELS[i], b=LEVELS[Math.min(i+1,LEVELS.length-1)]; return {lv:i+1, pct:b>a?(xp-a)/(b-a):1, next:b}; }

/* ajustes que o Gemini pode mandar dentro de um pacote ("config") */
function applyConfig(l,c,out){
  out.cfg=[];
  if(c.nivel) for(const k of ["esc","voc","gram","fala"]) if(Number.isInteger(c.nivel[k])&&c.nivel[k]>=1&&c.nivel[k]<=10){ S.skills[l][k]=c.nivel[k]; out.cfg.push(k+"="+c.nivel[k]); }
  if(Number.isInteger(c.novasPorDia)&&c.novasPorDia>=0&&c.novasPorDia<=20){ S.newOverride=S.newOverride||{}; S.newOverride[l]=c.novasPorDia; out.cfg.push("novas/dia="+c.novasPorDia); }
  if(Array.isArray(c.diasAlemao)&&c.diasAlemao.every(d=>Number.isInteger(d)&&d>=0&&d<=6)){ S.settings.dayRule={de:c.diasAlemao,ja:[0,1,2,3,4,5,6].filter(d=>!c.diasAlemao.includes(d))}; out.cfg.push("dias de alemão="+c.diasAlemao.join(",")); }
  if(typeof c.velocidade==="number"&&c.velocidade>=.6&&c.velocidade<=1.5){ S.rateOverride=S.rateOverride||{}; S.rateOverride[l]=c.velocidade; out.cfg.push("velocidade="+c.velocidade); }
  if(c.mensagem) S.profMsg={l,txt:String(c.mensagem).slice(0,300),d:TODAY()};
}
