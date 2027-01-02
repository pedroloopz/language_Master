/* ===================== v5.0: combate novo ("o que você ouve, você corta") =====================
   Posturas (ver, ouvir, escrever), jeitos de inimigo, frases longas montadas de ouvido golpe a golpe, palavra nova que
   volta 2 vezes na mesma expedição, ecos (moeda) + Forja e a Torre dos Ecos (escuta sem fim, fora da agenda do FSRS). */

/* ---------- ecos e forja: um bolso só para os dois idiomas ---------- */
const FORJA={lamina:["🗡","Lâmina","cada golpe crítico dá +1 XP por nível"],capa:["🧥","Capa","+8 de vida máxima por nível"],sino:["🔔","Sino","言霊 / Wortmacht carrega 12% mais rápido por nível"],lanterna:["🏮","Lanterna","+2 de luz por nível no fim de cada expedição"]}, FORJA_MAX=5;
function forja(k){ const st=rpgSt(); st.forja=st.forja||{}; return k?st.forja[k]||0:st.forja; }
const FORJA_PR=[40,90,160,250,360], forjaPreco=n=>FORJA_PR[n];
/* o que entra só soma e o gasto sai dos níveis comprados: assim dois aparelhos se juntam sem perder nem devolver nada */
const ecoSaldo=()=>Math.max(0,(rpgSt().ecoT||0)-Object.values(forja()).reduce((a,n)=>a+FORJA_PR.slice(0,n).reduce((x,y)=>x+y,0),0));
function rpgEco(n,porque){ n=Math.round(n); if(n<=0) return; const st=rpgSt(); st.ecoT=(st.ecoT||0)+n; if(RPG.on){ RPG.ecos=(RPG.ecos||0)+n; rpgFx("+"+n+" 🔔"+(porque?" "+porque:""),80,62,"eco",1200); RPG.cena&&RPG.cena.moedas&&RPG.cena.moedas(Math.min(12,2+n)); tons([[1568,.05,.09],[2093,.12,.16]],.022,"sine"); } save(); }
function forjaCard(){ const st=rpgSt(), box=h("div",{class:"stack",style:"gap:8px"}), saldo=h("span",{class:"chip s2"});
  const pinta=()=>{ saldo.textContent="🔔 "+fmt(ecoSaldo())+" ecos"; box.innerHTML=""; Object.entries(FORJA).forEach(([k,[ic,nome,d]])=>{ const n=forja(k), cheio=n>=FORJA_MAX, pr=forjaPreco(n), pode=!cheio&&ecoSaldo()>=pr;
      box.append(h("div",{class:"forja"},h("span",{class:"ic",text:ic}),h("div",{style:"flex:1;min-width:0"},h("b",{text:nome+" "}),h("span",{class:"pips",text:"◆".repeat(n)+"◇".repeat(FORJA_MAX-n)}),h("div",{class:"small muted",text:d})),
        h("button",{class:"btn small"+(pode?" primary":""),type:"button",disabled:!pode,text:cheio?"Máximo":"🔔 "+pr,onclick:()=>{ if(ecoSaldo()<pr) return; st.forja[k]=n+1; save(); fanfarra("nivel"); confetti(40); toast(ic+" "+nome+" nível "+(n+1)+"!"); pinta(); }}))); }); };
  forja(); pinta(); return h("details",{class:"card stack",open:ecoSaldo()>=40?"":null},h("summary",{},h("b",{text:"⚒️ Forja"}),h("span",{style:"margin-left:8px"},saldo)),h("p",{class:"small muted",text:"Ecos vêm de acertos difíceis: ouvir vale 2, montar 3, escrever 4. Cada frase montada de ouvido vale mais quanto mais longa."}),box); }

/* ---------- jeito de cada inimigo ---------- */
const TRACO={oni:"couro",golem:"couro",kappa:"ladrao",kobold:"ladrao",karakasa:"vulto",irrlicht:"vulto",hitodama:"veloz",rabe:"veloz",tengu:"enigma",scheuche:"enigma",wolf:"feroz"};
const TR={couro:["🛡","Couraça","o primeiro acerto racha a couraça; o segundo golpe é escrito"],ladrao:["💰","Ladrão","leva ecos em dobro"],vulto:["👂","Vulto","quase invisível: só dá para ouvir"],veloz:["⚡","Veloz","acerte em até 5 s e os ecos dobram"],enigma:["❓","Enigma","a palavra sumiu da frase"],feroz:["💢","Feroz","erro dói mais; acerto vale o dobro"]};
function tracoDe(e){ const v=e.v, it=S.items[v.id]; if(e.tipo!=="rev"||e.chefe||e.volta||v.kind!=="w"||!it||it.st<2) return null; const t=TRACO[e.nome]; if(t==="couro"&&it.st<3) return null; if(t==="enigma"&&!temLacuna(v)) return null; return t||null; }

/* ---------- posturas ---------- */
const POST={auto:["⚙️","Auto","o app escolhe pelo quanto você já sabe"],ver:["👁","Ver","golpe leve · 1 eco"],ouvir:["👂","Ouvir","golpe de eco · 2 ecos"],escrever:["✍️","Escrever","golpe de pincel · 4 ecos"]};
const postura=()=>{ const p=rpgSt().post; return POST[p]?p:"auto"; };
function posturaBarra(){ const g=h("div",{class:"rpg-post",role:"group","aria-label":"Postura de ataque"}); Object.entries(POST).forEach(([k,[ic,n,d]])=>g.append(h("button",{type:"button",title:d,"data-post":k,"aria-pressed":String(postura()===k),onclick:()=>{ if(postura()===k) return; rpgSt().post=k; save(); g.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.post===k))); rpgFx(ic+" "+n+": "+d,50,46,"cura",1500); if(RPG.refaz) RPG.refaz(); }},h("span",{text:ic}),h("b",{text:n})))); return g; }
/* que golpe é: dano mostrado, ecos e animação */
const GOLPE={sig:[9,1,""],rev:[9,1,""],g:[11,2,""],lac:[13,2,""],ouv:[15,2,"eco"],tij:[20,3,"pincel"],esc:[28,4,"pincel"],fala:[28,4,"eco"],frase:[24,0,"eco"],novo:[8,1,""]};

/* ---------- tijolos: montar tocando na ordem; cada peça certa é um golpe ---------- */
function tijolos(l,alvo,iscas,o){ const linha=h("div",{class:"tij-linha",lang:l}), grade=h("div",{class:"tij-grade"}); let i=0, erros=0, aqui=0, fim=false;
  let pecas; for(let z=0;z<12;z++){ pecas=shuffle([...alvo.map(t=>({t,ok:true})),...iscas.map(t=>({t,ok:false}))]); if(pecas.filter(p=>p.ok).some((p,i)=>p.t!==alvo[i])) break; } // nunca já na ordem
  const poe=b=>{ b.disabled=true; b.classList.add("foi"); linha.append(h("span",{class:"tij-posto",text:alvo[i]})); i++; aqui=0; o.acerto&&o.acerto(i,alvo.length); if(i>=alvo.length&&!fim){ fim=true; grade.querySelectorAll("button").forEach(x=>x.disabled=true); linha.classList.add("pronta"); setTimeout(()=>o.fim(erros),260); } };
  pecas.forEach((p,k)=>{ const b=h("button",{class:"opt tijolo",type:"button","data-k":String(k+1),lang:l,text:p.t}); b.onclick=()=>{ if(fim||b.disabled) return; if(p.t===alvo[i]){ poe(b); return; }
      erros++; aqui++; b.classList.remove("nao"); void b.offsetWidth; b.classList.add("nao"); o.erro&&o.erro(erros); if(aqui>=3){ const c=[...grade.children].find(x=>!x.disabled&&x.textContent===alvo[i]); if(c){ c.classList.add("dica"); setTimeout(()=>{ if(!fim&&!c.disabled&&c.textContent===alvo[i]) poe(c); },450); } } }; grade.append(b); });
  return h("div",{class:"stack tij"},linha,grade); }
const semPont=s=>String(s).replace(/[\s。、，．！？!?「」『』（）()…・〜～"“”„]/g,"");
/* frase japonesa → blocos naturais: os espaços da linha em kana marcam onde cortar o texto com kanji */
function blocosJa(t,k){ const s=semPont(t), gs=String(k||"").trim().split(/\s+/).map(x=>kataHira(semPont(x))).filter(Boolean); if(!s||gs.length<2) return null;
  const runs=s.match(/[ぁ-ゖァ-ヺー]+|[^ぁ-ゖァ-ヺー]+/g), kj=gs.join(""); let re="^"; runs.forEach(r=>re+=/^[ぁ-ゖァ-ヺー]/.test(r)?"("+kataHira(r)+")":"(.+?)"); let m=null; try{ m=kj.match(new RegExp(re+"$")); }catch(e){} if(!m) return null;
  const mapa=new Map(); let a=0,b=0; runs.forEach((r,i)=>{ const q=m[i+1].length; mapa.set(a,b); if(/^[ぁ-ゖァ-ヺー]/.test(r)) for(let z=1;z<q;z++) mapa.set(a+z,b+z); a+=q; b+=r.length; }); mapa.set(a,b);
  const out=[]; let c=0, ini=0; gs.forEach(g=>{ c+=g.length; if(mapa.has(c)){ const f=mapa.get(c); if(f>ini){ out.push(s.slice(ini,f)); ini=f; } } }); return out.join("")===s?out:null; }
const blocosDe=t=>String(t).split(/\s+/).map(w=>w.replace(/^[„“"(»«–-]+|[.,!?;:“”")»«…–-]+$/g,"")).filter(Boolean);
function blocos(l,it,max){ let b=l==="ja"?blocosJa(it.text,it.kana):blocosDe(it.text); if(!b||b.length<3) return null; b=[...b]; max=max||8; const sep=l==="ja"?"":" "; while(b.length>max){ let k=0, m=1e9; for(let i=0;i<b.length-1;i++){ const q=b[i].length+b[i+1].length; if(q<m){ m=q; k=i; } } b.splice(k,2,b[k]+sep+b[k+1]); } return b; }

/* ---------- golpe em cadeia: ouvir a frase longa, montar, e o golpe final é o sentido ---------- */
function exMontar(l,it,done,o){ o=o||{}; const alvo=it.bl||blocos(l,it,o.max), card=h("div",{class:"card ex-card"}); let plays=0, devagar=false; const vel=o.rate||null;
  const say=()=>{ plays++; speak(it.text,l,{rate:vel}); }, pool=sentencePool(l).filter(x=>x.text!==it.text), iscas=[]; for(const x of shuffle(pool)){ if(iscas.length>=(o.iscas==null?1:o.iscas)) break; const b=blocos(l,x,8); if(!b) continue; const c=pick(b.slice(1)); if(c&&!alvo.includes(c)&&!iscas.includes(c)) iscas.push(c); }
  const meta=h("div",{class:"ex-meta"},h("span",{class:"chip s4",text:o.chip||"🎧 Golpe em cadeia"}),h("span",{text:"Ouça e monte a frase"})), ctl=h("div",{class:"row",style:"justify-content:center"},h("button",{class:"btn primary",text:"▶ Ouvir",onclick:say}),h("button",{class:"btn",text:"Devagar",onclick:()=>{ devagar=true; speak(it.text,l,{rate:.7}); }}));
  if(RPG.on&&RPG.cena&&RPG.cena.en) RPG.cena.en.pv=[alvo.length+1,alvo.length+1];
  const t=tijolos(l,alvo,iscas,{acerto:(i,n)=>{ notaCadeia(i); if(RPG.on&&RPG.cena){ RPG.cena.talho(i); if(RPG.cena.en) RPG.cena.en.pv=[n+1-i,n+1]; rpgFx(alvo[i-1],58+((i*37)%22),18+((i*23)%26),"peca",1000); if(i>=2) rpgFx(i+" golpes",82,12,"crit",500); } },
    erro:()=>{ tons([[220,0,.1],[165,.06,.14]],.04,"square"); if(RPG.on&&RPG.cena) RPG.cena.defende&&RPG.cena.defende(); vibra(false); },
    fim:erros=>{ const ops=[it.pt,...shuffle(pool.filter(x=>x.pt!==it.pt&&Math.abs(x.n-it.n)<it.n*.7+4)).slice(0,2).map(x=>x.pt)]; speak(it.text,l,{rate:vel});
      const g=mcBlock(ops,0,ok=>{ const limite=Math.max(1,Math.floor(alvo.length/3)), bom=ok&&erros<=limite, perf=ok&&!erros&&!devagar; tally(l,"esc",bom,bom?6+alvo.length:2); if(bom) rpgEco((Math.ceil(alvo.length*.7)+1)*(perf?2:1),perf?"perfeita":"");
        card.append(feedback(bom,bom?(perf?"Perfeita, de primeira!":"Certo"):ok?"Sentido certo, mas a ordem escapou ("+erros+" erros)":"Era: "+it.pt,h("div",{lang:l,text:it.text}),l==="ja"&&it.kana?h("div",{class:"kana",text:it.kana}):null,h("div",{class:"pt small",text:it.pt})),contBtn(()=>done(bom),null,bom)); }); g.classList.add("rpg-tres");
      t.querySelector(".tij-grade").replaceWith(h("div",{class:"stack",style:"gap:8px"},h("div",{class:"eyebrow",text:"Golpe final · o que ela diz?"}),g)); }});
  card.append(meta,ctl,t); setTimeout(say,250); return card; }
const PENTA=[0,2,4,7,9,12,14,16,19,21,24]; function notaCadeia(i){ const f=523.25*Math.pow(2,PENTA[Math.min(10,i-1)]/12); tons([[f,0,.16],[f*2,.02,.1]],.05,"triangle"); }

/* ---------- montar a palavra com as sílabas (produção sem teclado) ---------- */
function silabas(v){ if(v.lang==="ja"){ const r=v.r||v.w; if(!/^[ぁ-ゖァ-ヺー]+$/.test(r)) return null; const s=r.match(/.[ゃゅょャュョァィゥェォ]?/g); return s.length>=2&&s.length<=9?s:null; }
  const w=v.w.replace(/\s*\(sich\)/,"").trim(); if(/\s/.test(w)||w.length<4||w.length>20) return null; let p=silabasDe(w); if(p.length<2) p=w.match(/.{1,2}/g); while(p.length>6){ let k=0,m=99; for(let i=0;i<p.length-1;i++) if(p[i].length+p[i+1].length<m){ m=p[i].length+p[i+1].length; k=i; } p.splice(k,2,p[k]+p[k+1]); } return p.length>=2?p:null; }
/* sílabas do alemão: entre duas vogais, só a última consoante (sch, ch, ck, ph, th contam como uma) abre a sílaba seguinte */
function silabasDe(w){ const t=w.match(/sch|ch|ck|ph|th|qu|äu|au|eu|ei|ai|ie|aa|ee|oo|./gi)||[], vg=x=>/^[aeiouäöüy]/i.test(x), out=[]; let c="", viu=false; for(let i=0;i<t.length;i++){ if(viu){ let j=i; while(j<t.length&&!vg(t[j])) j++; if(j<t.length&&(j===i||i===j-1)){ out.push(c); c=""; viu=false; } } c+=t[i]; if(vg(t[i])) viu=true; } if(c) out.push(c); for(let i=0;i<out.length;i++) if(out.length>1&&out[i].length<2){ if(i<out.length-1){ out.splice(i,2,out[i]+out[i+1]); } else out.splice(i-1,2,out[i-1]+out[i]); i=-1; } return out; }
const KANA_ISCA={う:"お",お:"う",い:"え",え:"い",しょ:"しゅ",しゅ:"しょ",じょ:"じゅ",じゅ:"じょ",きょ:"きゅ",きゅ:"きょ",か:"が",が:"か",き:"ぎ",く:"ぐ",け:"げ",こ:"ご",ご:"こ",さ:"ざ",し:"じ",じ:"し",す:"ず",ず:"す",せ:"ぜ",ぜ:"せ",そ:"ぞ",た:"だ",だ:"た",て:"で",で:"て",と:"ど",ど:"と",は:"ば",ば:"は",ひ:"び",び:"ひ",ふ:"ぶ",ぶ:"ふ",へ:"べ",ほ:"ぼ",ぼ:"ほ",つ:"っ",っ:"つ"};
function vxTijolos(v,done){ const l=v.lang, s=silabas(v); if(!s) return vxType(v,done); const de=l==="de", alvo=de&&v.art&&ELEM[v.art]?[v.art,...s]:s, iscas=[];
  if(de){ if(v.art&&ELEM[v.art]) iscas.push(...["der","die","das"].filter(a=>a!==v.art)); const x=pick(C.de.words.filter(y=>y!==v&&silabas(y))); if(x){ const c=pick(silabas(x)); if(!alvo.includes(c)) iscas.push(c); } }
  else { shuffle(s).forEach(c=>{ const q=KANA_ISCA[c]; if(q&&iscas.length<3&&!alvo.includes(q)&&!iscas.includes(q)) iscas.push(q); }); while(iscas.length<2){ const q=pick([..."たなまらかはのりきと"]); if(!alvo.includes(q)&&!iscas.includes(q)) iscas.push(q); } }
  const card=h("div",{class:"card ex-card"}), t=tijolos(l,alvo,iscas,{acerto:i=>{ notaCadeia(i); if(RPG.on&&RPG.cena&&i<alvo.length) RPG.cena.talho(i); },erro:()=>{ tons([[220,0,.1]],.04,"square"); vibra(false); },
    fim:erros=>{ const ok=erros<=(alvo.length>=5?1:0); grade(v,ok,{wrong:"(ordem errada)",right:l==="ja"?v.r:v.w,ponto:"montar "+v.w}); if(ok) errHit(v); tally(l,"voc",ok,ok?6:1); speak(sayW(v),l);
      card.append(feedback(ok,ok?"Certo":erros+(erros>1?" peças fora de lugar":" peça fora de lugar"),h("div",{lang:l},h("b",{text:(v.art?v.art+" ":"")+v.w}),v.r&&v.r!==v.w?h("span",{class:"kana",text:"（"+v.r+"）"}):null,h("span",{text:" = "+v.m})),exampleBox(v)),contBtn(()=>done(ok),null,ok)); }});
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s6",text:"🧩 Montar"}),h("span",{text:de?"Artigo e sílabas, na ordem":"Monte a leitura, na ordem"})),h("div",{class:"prompt center"},h("b",{text:v.m})),t); return card; }

/* ---------- frases para o jogo: só com gravação (ou voz do aparelho) e que dê para cortar em blocos ---------- */
function frasesJogo(l,alvo,n,usadas,extra){ const vi=new Set(usadas||[]), out=[], conhecidas=C[l].words.filter(v=>v.ex&&v.ex[0]&&v.ex[2]&&!v.exEn), pool=sentencePool(l).concat(conhecidas.map(v=>({text:v.ex[0],kana:v.ex[1]||"",pt:v.ex[2],n:l==="ja"?semPont(v.ex[0]).length:v.ex[0].split(/\s+/).length}))).concat(extra?Object.values(EXTRA[l]||{}).filter(e=>e[3]==="pt"&&e[0]&&e[2]).map(e=>({text:e[0],kana:e[1]||"",pt:e[2],n:l==="ja"?semPont(e[0]).length:e[0].split(/\s+/).length})):[]);
  const nota=x=>Math.abs(x.n-alvo)/alvo+(clipFor(x.text,l)?0:.6)+Math.random()*.35; const c=pool.filter(x=>!vi.has(x.text)&&!x.pt.startsWith("🇬🇧")).map(x=>[nota(x),x]).sort((a,b)=>a[0]-b[0]); const ja=new Set();
  for(const [,x] of c){ if(out.length>=n) break; if(ja.has(x.text)) continue; const bl=blocos(l,x,l==="ja"?8:9); if(!bl) continue; ja.add(x.text); out.push(Object.assign({bl},x)); } return out; }
const pseudo=(l,t)=>({id:"frase:"+l+":"+rpgHash(t),w:"",r:"",m:"",kind:"f",lang:l});
/* na expedição: uma frase abre cada andar */
function poeFrases(l,fila){ const alvo=l==="ja"?14+2*Math.max(0,S.skills.ja.esc-2):6+Math.max(0,S.skills.de.esc-2), nA=Math.max(1,Math.min(4,Math.ceil(fila.length/RPG_POR_ANDAR))), fs=frasesJogo(l,alvo,nA), out=[]; fila.forEach((e,i)=>{ if(i%RPG_POR_ANDAR===Math.min(2,fila.length-1)&&fs.length){ const f=fs.shift(); out.push({v:pseudo(l,f.text),tipo:"frase",f}); } out.push(e); }); return out; }

/* ---------- Torre dos Ecos: escuta sem fim ---------- */
const TORRE_ANDAR=4;
function torreSt(l){ const M=rpgM(l); M.torre=M.torre||{rec:0,hist:[]}; return M.torre; }
function torreAndar(l,n){ const chefe=n%5===0, alvo=l==="ja"?Math.min(46,9+n*1.7):Math.min(17,4.5+n*.55), rate=n<4?.9:n<9?1:n<16?1.08:1.15, max=l==="ja"?Math.min(9,4+Math.floor(n/3)):Math.min(10,5+Math.floor(n/3)), iscas=Math.min(3,Math.floor(n/4));
  const fs=frasesJogo(l,alvo,chefe?6:TORRE_ANDAR,RPG.usadas,true); fs.forEach(f=>{ f.bl=blocos(l,f,max)||f.bl; RPG.usadas.push(f.text); }); if(RPG.usadas.length>160) RPG.usadas.splice(0,60); if(!fs.length){ RPG.usadas=[]; return n>200?[]:torreAndar(l,n+.0001); }
  const faz=(f,ex)=>({v:pseudo(l,f.text),tipo:"frase",torre:true,f,ex,o:{rate,iscas}}), out=fs.slice(0,TORRE_ANDAR).map((f,i)=>faz(f,i===1?"ent":i===2&&n%2===0?"lac":i===3&&SR&&n%3===0?"voz":"montar"));
  if(chefe&&fs.length>=3){ const e=faz(fs[0],"trecho"); e.fs=fs.slice(0,3); e.chefe=true; return fs.slice(3,6).map((f,i)=>faz(f,i===1?"ent":"montar")).concat(e); } return out; }
/* buraco de ouvido: a frase toca inteira e um bloco falta no texto */
function exBuraco(l,it,done,o){ const bl=it.bl, k=1+Math.floor(Math.random()*Math.max(1,bl.length-1)), alvo=bl[k], ds=[]; for(const x of shuffle(sentencePool(l))){ if(ds.length>=3) break; const b=blocos(l,x,8); if(!b) continue; const c=b.filter(y=>y!==alvo&&Math.abs(y.length-alvo.length)<=3&&!ds.includes(y)); if(c.length) ds.push(pick(c)); }
  const card=h("div",{class:"card ex-card"}), sep=l==="ja"?"":" ", say=()=>speak(it.text,l,{rate:o.rate}), g=mcBlock([alvo,...ds],0,ok=>{ tally(l,"esc",ok,ok?7:2); if(ok) rpgEco(3); card.append(feedback(ok,ok?"Certo":"Era: "+alvo,h("div",{lang:l,text:it.text}),l==="ja"&&it.kana?h("div",{class:"kana",text:it.kana}):null,h("div",{class:"pt small",text:it.pt})),contBtn(()=>done(ok),null,ok)); },{lang:l});
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s4",text:"👂 Buraco de ouvido"}),h("span",{text:"O que falta na frase?"})),h("div",{class:"row",style:"justify-content:center"},h("button",{class:"btn primary",text:"▶ Ouvir",onclick:say}),h("button",{class:"btn",text:"Devagar",onclick:()=>speak(it.text,l,{rate:.7})})),h("div",{class:"prompt",lang:l},bl.slice(0,k).join(sep)+sep,h("span",{class:"rpg-buraco",text:"？"}),sep+bl.slice(k+1).join(sep)),g); setTimeout(say,250); return card; }
/* entender: só áudio → sentido, com alternativas do mesmo tamanho */
function exEntender(l,it,done,o){ const pool=sentencePool(l).filter(x=>x.pt!==it.pt&&!x.pt.startsWith("🇬🇧")), ds=shuffle(pool.filter(x=>Math.abs(x.n-it.n)<it.n*.5+4)).concat(shuffle(pool)).slice(0,3).map(x=>x.pt), card=h("div",{class:"card ex-card"}), say=()=>speak(it.text,l,{rate:o.rate});
  const g=mcBlock([it.pt,...new Set(ds)],0,ok=>{ tally(l,"esc",ok,ok?7:2); if(ok) rpgEco(3); card.append(feedback(ok,ok?"Certo":"Era: "+it.pt,h("div",{lang:l,text:it.text}),l==="ja"&&it.kana?h("div",{class:"kana",text:it.kana}):null,h("div",{class:"pt small",text:it.pt})),contBtn(()=>done(ok),null,ok)); });
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s2",text:"🎧 Só de ouvido"}),h("span",{text:"O que a voz disse?"})),h("div",{class:"row",style:"justify-content:center"},h("button",{class:"btn primary",text:"▶ Ouvir",onclick:say}),h("button",{class:"btn",text:"Devagar",onclick:()=>speak(it.text,l,{rate:.7})})),g); setTimeout(say,250); return card; }
function exFrase(e,l,poe,fim){ const o=Object.assign({},e.o||{}), f=e.f; if(e.ex==="trecho"){ let i=0, erro=0; const passo=()=>{ RPG.fase=i<e.fs.length-1?1:0; poe(exMontar(l,e.fs[i],ok=>{ if(!ok) erro++; i++; if(RPG.vida<=0||i>=e.fs.length){ RPG.fase=0; fim(erro<2); return; } passo(); },Object.assign({},o,{chip:"👹 Chefe · frase "+(i+1)+" de "+e.fs.length}))); }; passo(); return; }
  if(e.ex==="ent") poe(exEntender(l,f,fim,o)); else if(e.ex==="lac") poe(exBuraco(l,f,fim,o)); else if(e.ex==="voz") poe(exFala(l,[f.text,f.kana,f.pt],fim)); else poe(exMontar(l,f,fim,o)); }
function torreCard(l){ const T=torreSt(l), base=T.rec>=6?Math.floor((T.rec-1)/5)*5+1:1, R=CAPS[l];
  return h("div",{class:"card stack torre"},h("div",{class:"row",style:"flex-wrap:nowrap"},h("div",{class:"torre-ic","aria-hidden":"true"},...[0,1,2,3].map(i=>h("i",{class:T.rec>=(4-i)*5?"on":""}))),h("div",{style:"flex:1;min-width:0"},h("h3",{text:"🗼 Torre dos Ecos"}),h("div",{class:"small muted",text:T.rec?"Recorde: andar "+T.rec+" · "+R[Math.min(4,Math.floor((T.rec-1)/5))].nome:"Escuta sem fim: as frases crescem a cada andar."}))),
    h("p",{class:"small",text:"Ouça frases cada vez mais longas e monte-as golpe a golpe. Não gasta a sua fila de revisão: jogue quantas vezes quiser."}),
    h("button",{class:"btn primary wide",text:base>1?"🗼 Subir do andar "+base:"🗼 Entrar na torre",onclick:()=>torreComeca(l,base)}),base>1?h("button",{class:"linkbtn",text:"Começar do andar 1",onclick:()=>torreComeca(l,1)}):null); }
function torreComeca(l,n){ rpgComeca(l,"torre",n); }
