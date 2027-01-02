/* ===================== v4.0: Jogo — expedição RPG "A Névoa do Esquecimento" =====================
   Cada inimigo carrega uma palavra/ponto da fila do dia. O exercício e a agenda são os do app (FSRS, XP, áudio):
   o jogo só dá corpo a eles. Quanto mais perto de esquecer, mais luz a palavra devolve. A noite vira manhã conforme
   a fila acaba. Palavra nova não tira vida. Chefão = a mesma palavra por 3 caminhos (só a última etapa vai para o FSRS). */
const RPG={on:false};
function rpgSt(){ S.rpg=S.rpg||{}; S.rpg.runs=S.rpg.runs||{}; ["ja","de"].forEach(l=>S.rpg.runs[l]=S.rpg.runs[l]||[]); return S.rpg; }
function rpgM(l){ const r=rpgSt(); r.m=r.m||{}; const m=r.m[l]=r.m[l]||{}; const b={cap:0,ciclo:0,prog:0,luz:0,visto:{},trof:0,g:[0,0]}; for(const k in b) if(m[k]==null) m[k]=b[k]; return m; }
const RPG_POR_ANDAR=6;
const rpgHash=s=>{ let x=7; for(const c of String(s)) x=(x*31+c.charCodeAt(0))>>>0; return x; };
const RPG_TIT={ja:["Aprendiz","Rōnin","Samurai","Mestre","Lenda"],de:["Lehrling","Wanderer","Ritter","Meister","Legende"]};
function rpgHeroi(){ const lv=rankOf(S.xp||0).lv, i=lv>=13?2:lv>=7?1:0; return {lv,titulo:RPG_TIT[L()][Math.min(4,Math.floor((lv-1)/3))],i,arma:["Espada de madeira","Espada de aço","Espada de ouro"][i]}; }
const capAtual=l=>CAPS[l][rpgM(l).cap], temTrof=(l,i)=>rpgM(l).trof>i;
/* chance de lembrar agora (FSRS) */
function chanceHoje(it){ if(!it||!it.st) return null; migrateItem(it); if(!it.S||!it.ultRev) return null; return fsrsR(Math.max(0,diffDays(it.ultRev,TODAY())),it.S); }

/* ---------- textos por cima da cena ---------- */
function rpgFx(txt,xp,yp,cls,ms){ const o=$("#rpgFx"); if(!o) return; const e=h("span",{class:"rpg-num "+(cls||""),text:txt,style:`left:${xp}%;top:${yp}%`}); o.append(e); setTimeout(()=>e.remove(),ms||1000); }
function rpgBalao(lista,chance){ if(Math.random()>chance) return; const [t,k]=pick(lista); rpgFx(k?t+"（"+k+"）":t,17,40,"balao",1700); }

/* ---------- fila da expedição ---------- */
function rpgFila(l,modo){
  if(modo==="erros"){ return [...new Set(S.errs.filter(e=>e.lang===l).map(e=>e.id))].map(id=>C[l].byId[id]).filter(Boolean).slice(0,12).map(v=>({v,tipo:"rev"})); }
  const due=dueList(l), nNovas=Math.min(8,Math.max(0,novasHoje(l)-(dayRec(l).neu||0))), novas=newQueue(l).slice(0,nNovas);
  const lee=new Set(leeches(l).map(v=>v.id));
  const fila=[]; let ni=0; due.forEach((v,i)=>{ fila.push({v,tipo:"rev",chefe:lee.has(v.id)&&v.kind==="w"}); if(i%3===2&&ni<novas.length) fila.push({v:novas[ni++],tipo:"novo"}); });
  while(ni<novas.length) fila.push({v:novas[ni++],tipo:"novo"});
  // chefão no fim de cada andar: sanguessuga; sem sanguessuga, o item mais esquecido do andar
  const out=[]; for(let i=0;i<fila.length;i+=RPG_POR_ANDAR){ const a=fila.slice(i,i+RPG_POR_ANDAR); let c=a.findIndex(e=>e.chefe);
    if(c<0&&a.length>=4){ let pior=-1,lp=-1; a.forEach((e,j)=>{ const it=S.items[e.v.id]; if(e.tipo==="rev"&&e.v.kind==="w"&&it&&(it.lapses||0)>lp){ lp=it.lapses||0; pior=j; } }); if(pior>=0&&lp>=1){ c=pior; a[c].chefe=true; } }
    if(c>=0){ const [e]=a.splice(c,1); a.push(e); a.forEach((x,j)=>{ if(j<a.length-1) x.chefe=false; }); }
    out.push(...a); }
  // guardião da região: quando já há luz bastante, a última palavra de revisão vira a luta final
  if(rpgM(l).prog>=capAtual(l).meta){ for(let i=out.length-1;i>=0;i--) if(out[i].tipo==="rev"&&out[i].v.kind==="w"){ const [e]=out.splice(i,1); e.chefe=true; e.guardiao=true; out.push(e); break; } }
  return out;
}
function rpgFantasma(l){ const rs=rpgSt().runs[l]; const t=TODAY();
  const sem=rs.filter(r=>{ const d=dayDiff(r.d,t); return d>=6&&d<=8; }); const ant=sem.length?sem:rs.filter(r=>dayDiff(r.d,t)>=2);
  if(!ant.length) return null; return ant.reduce((a,b)=>b.k>a.k?b:a); }

/* ---------- diálogos ---------- */
function rpgDialogo(host,cenas,l,fim){ let i=0; const vai=()=>{ if(!host.isConnected) return; host.innerHTML=""; if(i>=cenas.length){ fim(); return; }
    const [q,t,k,p,ops]=cenas[i++], fala=h("div",{class:"rpg-fala",lang:l}), kana=h("div",{class:"kana",lang:l,text:k||"",hidden:true}), pt=h("div",{class:"pt small",text:p,hidden:true}); let n=0, iv=null;
    const tudo=()=>{ clearInterval(iv); fala.textContent=t; kana.hidden=!k; }; iv=setInterval(()=>{ if(!fala.isConnected){ clearInterval(iv); return; } n++; fala.textContent=t.slice(0,n); if(n>=t.length) tudo(); },l==="ja"?46:24); if(REDUCED()) tudo(); fala.onclick=tudo;
    const card=h("div",{class:"card stack rpg-dlg"},h("div",{class:"rpg-dlg-top"},h("div",{class:"rpg-foto"},retrato(q,{l,arma:rpgHeroi().i},{id:"d"})),h("div",{style:"flex:1;min-width:0"},h("div",{class:"row"},h("b",{text:BON[q].nome}),BON[q].jp&&l==="ja"?h("span",{class:"kana",lang:"ja",text:BON[q].jp}):null,h("span",{class:"spacer"}),audioBtn(t,l)),fala,kana,pt)));
    const verPt=h("button",{class:"btn ghost small",text:"Ver tradução",onclick:()=>{ pt.hidden=false; verPt.remove(); }});
    if(ops){ card.append(mcBlock(ops,0,ok=>{ tudo(); pt.hidden=false; verPt.remove(); if(ok) addDay(l,{xp:3}); try{ chime(ok,1); }catch(e){} card.append(feedback(ok,ok?"Você entendeu (+3 XP)":"Era: "+ops[0]),contBtn(vai)); },{lang:l}),h("div",{class:"row"},verPt)); }
    else card.append(h("div",{class:"row"},verPt,h("span",{class:"spacer"}),h("button",{class:"btn ghost small",text:"Pular cena",onclick:()=>{ i=cenas.length; stopAudio(); vai(); }}),h("button",{class:"btn primary",text:"Continuar ›",onclick:()=>{ stopAudio(); vai(); }})));
    host.append(card); setTimeout(()=>{ if(fala.isConnected) speak(t,l); },200); };
  vai(); }

/* ---------- aba Jogo: a vila ---------- */
const firmes=l=>C[l].words.filter(v=>{ const it=S.items[v.id]; return it&&it.st>=4; }).length;
function luzDaHora(){ const d=new Date(), x=d.getHours()+d.getMinutes()/60; return x<5?0:x<7?(x-5)/2:x<17?1:x<19?1-(x-17)/2:0; }
function renderJogo(m){
  const l=L(); if(RPG.on&&RPG.view&&!RPG.view.isConnected) rpgFim("saiu",true);
  const he=rpgHeroi(), R=REINO[l], M=rpgM(l), cap=capAtual(l), fila=rpgFila(l), due=dueList(l).length, novas=fila.filter(e=>e.tipo==="novo").length, chef=fila.filter(e=>e.chefe&&!e.guardiao).length, guard=fila.some(e=>e.guardiao);
  const nf=firmes(l), nv=VILA_N.filter(x=>nf>=x).length, cv=h("canvas",{class:"rpg-cv",width:String(320*RK),height:String(180*RK)});
  m.append(h("div",{class:"row"},h("div",{style:"flex:1"},sechead("Jogo","戦")),musBotao()));
  m.append(h("div",{class:"rpg"},h("div",{class:"rpg-stage"},cv,h("div",{class:"rpg-titulo"},h("b",{text:R.vila}),h("span",{text:nv?nv+" de 8 construções · "+nf+" palavras firmes":"a névoa ainda cobre tudo"})),due?h("div",{class:"rpg-tag baixo",text:"🌫 "+due+(due>1?" palavras":" palavra")+" na névoa"}):null)));
  rpgCena(cv,l,{reg:"vila_"+l,vila:nv,luz:luzDaHora(),nevoa:Math.min(1,.05+due/40),arma:he.i});
  if(MUS.on&&MUS.l!==l) musPara(); MUS.luz=1; setTimeout(()=>{ if(!RPG.on&&cv.isConnected) musInicia(l,"vila"); },80);
  const fan=rpgFantasma(l), rec=rpgSt().runs[l].reduce((a,r)=>Math.max(a,r.k),0), trava=travaNovas(l), prox=VILA_N[nv];
  const barra=(v,mx,cor)=>h("div",{class:"rpg-bar"},h("i",{style:`width:${Math.min(100,100*v/mx)}%;background:${cor}`}));
  m.append(h("div",{class:"card stack"},
    h("div",{class:"row",style:"flex-wrap:nowrap"},h("div",{style:"flex:1;min-width:0"},h("div",{class:"eyebrow",text:"Capítulo "+(M.cap+1)+(M.ciclo?" · ciclo "+(M.ciclo+1):"")}),h("h2",{text:cap.nome}),h("div",{class:"small muted",lang:l==="de"?"de":null,text:cap.tit})),
      h("div",{class:"rpg-port"},retrato("heroi",{l,arma:he.i},{id:"p"}))),
    h("div",{class:"stack",style:"gap:4px"},barra(M.prog,cap.meta,"linear-gradient(90deg,#ff9a4a,#ffe08a)"),h("div",{class:"small muted",text:guard?"🌅 Luz completa: o guardião "+BON[cap.guarda].nome+" aparece no fim desta expedição.":M.prog>=cap.meta?"🌅 Luz completa: o guardião vem quando houver uma palavra para revisar.":"✨ Luz da região: "+M.prog+"/"+cap.meta+". Completa, ela chama o guardião."})),
    h("div",{class:"row small"},h("span",{class:"chip"+(due?" s2":""),text:due?"⚔️ "+due+" revisões":"sem revisões vencidas"}),h("span",{class:"chip",text:"✨ "+novas+" novas"}),chef?h("span",{class:"chip s1",text:"👹 "+chef+(chef>1?" chefões":" chefão")}):null,M.g[0]+M.g[1]>=5?h("span",{class:"chip",text:(l==="ja"?"🗝 leituras ":"🗝 artigos ")+Math.round(100*M.g[0]/(M.g[0]+M.g[1]))+"%"}):null),
    trava?h("div",{class:"tip small",text:trava}):null,
    fila.length?h("button",{class:"btn primary wide",text:"⚔️ Começar expedição ("+fila.length+" inimigos)",onclick:()=>rpgComeca(l,"dia")})
      :h("div",{class:"stack"},h("p",{text:"A névoa recuou por hoje ✓ Nenhuma palavra vencida. Quer mais? A Torre dos Ecos, aqui embaixo, não tem limite."}),
        S.errs.some(e=>e.lang===l)?h("button",{class:"btn primary wide",text:"🩹 Expedição do banco de erros",onclick:()=>rpgComeca(l,"erros")}):null),
    h("div",{class:"small muted",text:he.titulo+" · nível "+he.lv+" · 🗡 "+he.arma+(he.i<2?" (a próxima vem no nível "+(he.i?13:7)+")":"")+". "+(fan?"👻 Seu fantasma de "+brDate(fan.d)+" anda à sua frente: "+fan.k+" inimigos. ":"👻 Daqui a uma semana você enfrenta o seu próprio fantasma. ")+(rec?"Recorde: "+rec+". ":"")+(prox?"🏠 Próxima construção: "+R.casas[nv]+" ("+(prox-nf===1?"falta 1 palavra firme":"faltam "+(prox-nf)+" palavras firmes")+").":"🏮 Vila completa!")})));
  m.append(torreCard(l),forjaCard(),portaoCard(l),ceuMemoria(l),bestiario(l),rpgDiario(l));
}
function rpgDiario(l){ const M=rpgM(l), R=CAPS[l], box=h("div",{class:"stack"});
  return h("details",{class:"card stack"},h("summary",{},h("b",{text:"📜 História e troféus ("+M.trof+"/5)"})),h("p",{class:"small muted",text:"Cada guardião vencido deixa um troféu que vale para sempre neste idioma. Toque num capítulo para ouvir a história de novo."}),
    ...R.map((c,i)=>{ const ok=M.trof>i, viu=M.visto["i"+i]; return h("div",{class:"row",style:"border-top:1px solid var(--line);padding-top:8px;"+(ok?"":"opacity:.6")},h("span",{style:"font-size:1.5rem",text:ok?c.trof[0]:"🔒"}),h("div",{style:"flex:1;min-width:0"},h("b",{text:(i+1)+". "+(viu?c.tit:"???")}),h("div",{class:"small muted",text:ok?c.trof[1]+": "+TROF[i]:viu?c.nome:"ainda na névoa"})),viu?h("button",{class:"btn small",text:"Ouvir",onclick:()=>rpgDialogo(box,c.ini.map(x=>x.slice(0,4)).concat(ok?c.fim:[]),l,()=>{ box.innerHTML=""; })}):null); }),box); }
function bestiario(l){ const lee=leeches(l);
  return h("details",{class:"card stack",open:lee.length?"":null},h("summary",{},h("b",{text:"👹 Bestiário · sanguessugas ("+lee.length+")"})),
    h("p",{class:"small muted",text:"Palavras esquecidas 3 vezes ou mais viram chefões. Repetir não resolve; um gancho resolve: uma palavra em português com som parecido + uma cena absurda com o significado (método da palavra-chave)."}),
    ...lee.map(v=>{ const it=S.items[v.id]; const ta=h("textarea",{rows:"2",placeholder:"Seu gancho…",value:it.mnemo||""});
      return h("div",{class:"stack",style:"gap:6px;border-top:1px solid var(--line);padding-top:8px"},h("div",{class:"row"},h("b",{lang:l,style:"font-size:1.2rem",text:v.w}),v.r?h("span",{class:"kana",text:v.r}):null,h("span",{text:"= "+v.m}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),ta,
        h("div",{class:"row"},h("button",{class:"btn small",text:"Salvar gancho",onclick:()=>{ it.mnemo=ta.value.trim(); save(); toast("Gancho salvo"); }}))); })); }

/* ---------- céu da memória: cada palavra é uma estrela; brilho = chance de lembrar hoje; linha = família ---------- */
function familias(l,ws){ const g=new Map(), poe=(k,v)=>{ if(!g.has(k)) g.set(k,[]); g.get(k).push(v); };
  ws.forEach(v=>{ if(l==="ja") new Set([...v.w].filter(k=>/[一-鿿]/.test(k))).forEach(k=>poe(k,v)); else { const w=v.w.toLowerCase().replace(/\s*\(sich\)/,""), m=w.match(/(ung|heit|keit|schaft|tion|tät|ieren)$/)||w.match(/^(ver|be|ent|er|auf|aus|ab|an|ein|vor|zu)(?=[a-zäöü]{4,})/); if(m) poe((m.index?"-":"")+m[1]+(m.index?"":"-"),v); } });
  return [...g].filter(x=>x[1].length>1); }
function ceuMemoria(l){
  const info=h("div",{class:"small",style:"min-height:3.2em",text:"Toque numa estrela."}), cv=h("canvas",{class:"rpg-ceu",width:"720",height:"460"});
  const d=h("details",{class:"card stack"},h("summary",{},h("b",{text:"🌌 Céu da memória"})),h("p",{class:"small muted",text:"Cada palavra estudada é uma estrela. O brilho é a chance de você lembrar dela hoje; as que piscam em laranja estão quase se apagando. As linhas ligam "+(l==="ja"?"palavras que dividem um kanji.":"palavras da mesma família (-ung, ver-…); a cor é o artigo.")}),cv,info);
  d.addEventListener("toggle",()=>{ if(!d.open) return; const ws=C[l].words.filter(v=>S.items[v.id]&&S.items[v.id].st>0).slice(-320); if(!ws.length){ info.textContent="Nenhuma estrela ainda: a primeira nasce na sua primeira expedição."; return; }
    const fam=familias(l,ws), pai=new Map(ws.map(v=>[v.id,v.id])), acha=x=>{ while(pai.get(x)!==x) x=pai.get(x); return x; }; fam.forEach(([,a])=>a.forEach(v=>pai.set(acha(v.id),acha(a[0].id))));
    const grupos={}; ws.forEach(v=>{ const r=acha(v.id); (grupos[r]=grupos[r]||[]).push(v); }); const gs=Object.values(grupos).sort((a,b)=>b.length-a.length), pos=new Map(); let n=0;
    gs.forEach(g=>g.forEach(v=>{ pos.set(v.id,n++); })); const tot=n; ws.forEach(v=>{ const i=pos.get(v.id), a=i*2.39996, r=Math.sqrt((i+.6)/tot), H=rpgHash(v.id); pos.set(v.id,{x:360+Math.cos(a)*r*335+(H%23-11),y:230+Math.sin(a)*r*208+(H%19-9)}); });
    /* aproxima os membros da mesma família */
    for(let k=0;k<3;k++) gs.forEach(g=>{ if(g.length<2) return; let cx=0,cy=0; g.forEach(v=>{ const p=pos.get(v.id); cx+=p.x; cy+=p.y; }); cx/=g.length; cy/=g.length; const f=g.length>14?.05:.24; g.forEach(v=>{ const p=pos.get(v.id); p.x+=(cx-p.x)*f; p.y+=(cy-p.y)*f; }); });
    const x=cv.getContext("2d"), R=new Map(ws.map(v=>[v.id,chanceHoje(S.items[v.id])])); let sel=null, ult=0;
    const des=now=>{ if(!cv.isConnected||!d.open) return; requestAnimationFrame(des); if(now-ult<50) return; ult=now; const g=x.createLinearGradient(0,0,0,460); g.addColorStop(0,"#070920"); g.addColorStop(1,"#1d1a48"); x.fillStyle=g; x.fillRect(0,0,720,460);
      fam.forEach(([,a])=>{ x.beginPath(); a.forEach((v,i)=>{ const p=pos.get(v.id); i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y); }); x.strokeStyle=sel&&a.includes(sel)?"rgba(255,224,138,.9)":"rgba(150,160,255,.2)"; x.lineWidth=sel&&a.includes(sel)?2:1; x.stroke(); });
      ws.forEach(v=>{ const p=pos.get(v.id), it=S.items[v.id], r=R.get(v.id)==null?.9:R.get(v.id), fraca=r<.85, tam=1.6+Math.min(8,it.st)*.55, pis=fraca?.45+.4*Math.sin(now/260+p.x):.85+.15*Math.sin(now/900+p.y), cor=fraca?"#ffae5a":l==="de"&&v.art&&ELEM[v.art]?ELEM[v.art][0]:"#eef2ff"; x.globalAlpha=Math.max(.16,Math.min(1,(r-.35)*1.6))*pis; x.fillStyle=cor; x.beginPath(); x.arc(p.x,p.y,tam*2.6,0,6.3); x.globalAlpha*=.22; x.fill(); x.globalAlpha=Math.min(1,x.globalAlpha/.22+.1); x.beginPath(); x.arc(p.x,p.y,tam,0,6.3); x.fill(); x.globalAlpha=1; if(v===sel){ x.strokeStyle="#ffe08a"; x.lineWidth=2; x.beginPath(); x.arc(p.x,p.y,tam+7,0,6.3); x.stroke(); x.font='700 24px "Zen Kaku Gothic New",sans-serif'; x.textAlign=p.x>560?"right":"left"; x.fillStyle="#fff"; x.fillText(v.w,p.x+(p.x>560?-15:15),p.y-9); } }); };
    requestAnimationFrame(des);
    cv.onclick=e=>{ const b=cv.getBoundingClientRect(), X=(e.clientX-b.left)*720/b.width, Y=(e.clientY-b.top)*460/b.height; let m=1e9; ws.forEach(v=>{ const p=pos.get(v.id), q=(p.x-X)**2+(p.y-Y)**2; if(q<m){ m=q; sel=v; } }); if(m>2600){ sel=null; info.textContent="Toque numa estrela."; return; }
      const it=S.items[sel.id], r=R.get(sel.id), irm=[...new Set(fam.filter(f=>f[1].includes(sel)).flatMap(f=>f[1]))].filter(v=>v!==sel).slice(0,6); info.innerHTML=""; info.append(h("div",{class:"row"},audioBtn(sayW(sel),l),h("b",{lang:l,text:(sel.art?sel.art+" ":"")+sel.w}),sel.r?h("span",{class:"kana",text:sel.r}):null,h("span",{text:"= "+sel.m})),h("div",{class:"muted",text:(r==null?"":"Chance de lembrar hoje: "+Math.round(r*100)+"% · ")+(it.due<=TODAY()?"está na névoa agora":"volta em "+brDate(it.due))+(irm.length?" · família: "+irm.map(v=>v.w).join(", "):"")})); speak(sayW(sel),l); };
  }); return d; }

/* ---------- exercícios próprios do jogo ---------- */
/* a palavra some da frase: escolher pelo contexto */
function temLacuna(v){ return !!(v.kind==="w"&&v.ex&&v.ex[0]&&(v.lang==="ja"?v.ex[0].includes(v.w):new RegExp("(^|[^\\p{L}])"+v.w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?!\\p{L})","u").test(v.ex[0]))); }
function vxLacuna(v,done){ const l=v.lang, fim=v.w.slice(-1), alvo=x=>x!==v&&x.w!==v.w&&!v.ex[0].includes(x.w); let pool=C[l].words.filter(x=>alvo(x)&&(l==="ja"?(/[ぁ-ん]/.test(fim)?x.w.slice(-1)===fim:!/[ぁ-ん]$/.test(x.w)):(x.art||"")===(v.art||""))); if(pool.length<3) pool=C[l].words.filter(alvo);
  const ds=[]; shuffle(pool).forEach(x=>{ if(ds.length<3&&!ds.includes(x.w)) ds.push(x.w); }); const i=v.ex[0].indexOf(v.w), a=v.ex[0].slice(0,i), b=v.ex[0].slice(i+v.w.length), card=h("div",{class:"card ex-card"}), pt=h("div",{class:"pt small",text:(v.exEn?"🇬🇧 ":"")+v.ex[2],hidden:true}), ver=h("button",{class:"btn ghost small",text:"Ver tradução",onclick:()=>{ pt.hidden=false; ver.remove(); }});
  const grid=mcBlock([v.w,...ds],0,(ok,ans)=>{ ver.remove(); grade(v,ok,{wrong:ans,right:v.w,ponto:"contexto de "+v.w,rec:true}); if(ok) errHit(v); tally(l,"voc",ok,ok?5:1); card.append(feedback(ok,ok?"Certo":"Era: "+v.w,h("div",{text:(v.art?v.art+" ":"")+v.w+(v.r&&v.r!==v.w?"（"+v.r+"）":"")+" = "+v.m}),exampleBox(v)),contBtn(()=>done(ok),null,ok)); speak(v.ex[0],l); },{lang:l});
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s4",text:"Contexto"}),h("span",{text:"Que palavra a névoa apagou?"})),h("div",{class:"prompt",lang:l},a,h("span",{class:"rpg-buraco",text:"？"}),b),h("div",{class:"row"},pt,ver),grid); return card; }
/* quebrar a guarda: leitura verdadeira (ja) ou artigo (de), antes de a palavra revelar isso */
function temGuarda(v){ return v.kind==="w"&&(v.lang==="de"?!!(v.art&&ELEM[v.art]):!!(v.r&&v.r!==v.w&&quaseNomes(v).length===2)); }
function vxGuarda(v,done){ const l=v.lang, de=l==="de", qn=de?null:quaseNomes(v), ops=de?[v.art,...["der","die","das"].filter(a=>a!==v.art)]:[v.r,...qn.map(x=>x[0])], M=rpgM(l), card=h("div",{class:"card ex-card rpg-guarda"});
  const grid=mcBlock(ops,0,(ok,ans)=>{ M.g[ok?0:1]++; save(); if(ok){ RPG.quebrou=true; addDay(l,{xp:2}); rpgCarga(8); RPG.cena.golpe(false,false,elemento(v)); rpgFx(de?"Deckung gebrochen!":"真名！",64,24,"crit"); try{ chime(true,2); }catch(e){} } else { RPG.cena.defesa(); rpgFx("a guarda resistiu",62,26); } speak(sayW(v),l);
    const dica=de?dicaArtigo(v):ok?null:"Atenção a: "+((qn.find(x=>x[0]===ans)||["",""])[1])+"."; card.append(feedback(ok,ok?"Guarda quebrada (+2 XP): o próximo acerto é crítico":de?v.art+" "+v.w:"O nome verdadeiro é "+v.r,dica?h("div",{class:"small",text:"💡 "+dica}):null),contBtn(done,null,ok)); },{lang:l});
  if(de) [...grid.children].forEach(b=>b.classList.add("rpg-art-"+b.textContent)); else grid.classList.add("rpg-tres");
  card.append(h("div",{class:"ex-meta"},h("span",{class:"chip s1",text:de?"🗝 Artigo":"🗝 Nome verdadeiro"}),h("span",{text:de?"Que arma fura esta guarda?":"Como se lê?"})),h("div",{class:"prompt center"},h("div",{class:"word-big",lang:l,text:(de?"___ ":"")+v.w})),grid); return card; }
/* que exercício este inimigo pede (mesma lógica do app: quanto mais sabida, mais produção) + contexto */
function rpgEx(v,densa,traco){ if(v.kind==="g") return ["g",d=>gxMC(v,pick(v.q),d,"Revisão")]; const it=S.items[v.id]||{st:1}, lac=temLacuna(v), r=Math.random(), E={esc:["esc",d=>vxType(v,d)],fala:["fala",d=>vxSay(v,d)],ouv:["ouv",d=>vxListen(v,d)],lac:["lac",d=>vxLacuna(v,d)],sig:["sig",d=>vxMeaning(v,d)],rev:["rev",d=>vxReverse(v,d)],tij:["tij",d=>vxTijolos(v,d)]}, sil=!!silabas(v), po=densa?"auto":postura(); if(traco==="vulto") return E.ouv; if(traco==="enigma"&&lac) return E.lac;
  const s=po==="ver"?[["sig",.45],["rev",.35],["lac",lac?.2:0]]:po==="ouvir"?[["ouv",1]]:po==="escrever"?[["esc",.5],["tij",sil?.3:0],["fala",.2]]:densa?[["esc",.5],["ouv",.28],["lac",lac?.22:0]]:it.st>=6?[["esc",.4],["fala",.25],["ouv",.15],["lac",lac?.2:0]]:it.st>=4?[["ouv",.3],["esc",.18],["tij",sil?.16:0],["fala",.16],["lac",lac?.2:0]]:it.st>=3?[["tij",sil?.26:0],["esc",.1],["ouv",.16],["sig",.16],["rev",.14],["lac",lac?.18:0]]:[["sig",.34],["rev",.22],["ouv",.22],["tij",sil?.22:0]];
  let x=r*s.reduce((a,b)=>a+b[1],0); for(const [k,p] of s){ x-=p; if(x<=0&&p) return E[k]; } return E[s[0][0]]; }

/* ---------- expedição ---------- */
const temB=k=>RPG.benc&&RPG.benc.includes(k);
function rpgComeca(l,modo,andar0){
  const torre=modo==="torre"; RPG.usadas=[]; RPG.nAndar=torre?andar0||1:0; let fila=torre?torreAndar(l,RPG.nAndar):rpgFila(l,modo); if(modo==="dia"&&fila.length) fila=poeFrases(l,fila); if(!fila.length){ render(); return; }
  stopAudio(); const m=$("#main"), M=rpgM(l), cap=torre?CAPS[l][Math.floor((RPG.nAndar-1)/5)%5]:capAtual(l), vidaMax=100+(temTrof(l,0)?10:0)+forja("capa")*8; m.innerHTML=""; window.scrollTo(0,0);
  Object.assign(RPG,{on:true,l,modo,fila,total:fila.length+(modo==="dia"?2*fila.filter(e=>e.tipo==="novo").length:0),feitos:0,ecos:0,refaz:null,cap,vidaMax,vida:vidaMax,k:0,ok:0,no:0,rev:0,resg:0,xp0:S.xp||0,t0:Date.now(),andar:1,noAndar:0,escudo:temTrof(l,4),fogo:false,densa:false,benc:[],carga:temTrof(l,2)?25:0,forca:0,fan:torre?null:rpgFantasma(l),passouFan:false,cur:null,fase:0,nomes:[],luz0:M.prog,venceuGuarda:false});
  const cv=h("canvas",{class:"rpg-cv",width:String(320*RK),height:String(180*RK)});
  RPG.hud=h("div",{class:"rpg-hud"}); RPG.post=torre?null:posturaBarra(); RPG.tag=h("div",{class:"rpg-tag"}); RPG.host=rpgSegue(h("div",{class:"stack rpg-q"})); RPG.trilha=h("div",{class:"rpg-trilha"});
  RPG.view=h("div",{class:"rpg stack"},h("div",{class:"row"},h("button",{class:"btn ghost small",text:"← Sair",onclick:()=>rpgFim("pausa")}),h("span",{class:"spacer"}),RPG.nomeAndar=h("span",{class:"small muted",text:torre?"Torre · andar "+RPG.nAndar:cap.nome}),musBotao()),
    h("div",{class:"rpg-fixo stack"},h("div",{class:"rpg-stage"},cv,h("div",{id:"rpgFx",class:"rpg-fx"}),RPG.tag,RPG.trilha),RPG.hud,RPG.post),RPG.host);
  m.append(RPG.view); RPG.cena=rpgCena(cv,l,{reg:cap.reg,luz:0,nevoa:.75,arma:rpgHeroi().i}); RPG.cena.aoSumir=()=>{ if(RPG.on) rpgFim("saiu",true); musPara(); };
  RPG.cena.escudo=RPG.escudo; if(RPG.fan) RPG.cena.fan=RPG.fan.k; MUS.clima=REG[cap.reg].clima; MUS.luz=0; MUS.combo=0; MUS.mudo=false; musPara(); setTimeout(()=>{ if(RPG.on) musInicia(l,"luta",MUS.clima); },60);
  rpgHud(); const k="i"+M.cap; if(torre){ rpgFx("Andar "+RPG.nAndar,50,34,"lugar",2200); rpgProximo(); } else if(!M.visto[k]&&modo==="dia"){ rpgFx(cap.nome,50,34,"lugar",2600); rpgDialogo(RPG.host,cap.ini,l,()=>{ M.visto[k]=1; save(); rpgProximo(); }); } else { rpgFx(cap.nome,50,34,"lugar",2200); rpgProximo(); }
}
function rpgHud(){ if(!RPG.hud) return; const pv=Math.max(0,RPG.vida), pc=100*pv/RPG.vidaMax, fan=RPG.fan, B=REINO[RPG.l].bencaos, cheio=RPG.carga>=100;
  RPG.hud.innerHTML=""; [
    h("div",{class:"rpg-vida"},h("span",{text:"❤"}),h("div",{class:"rpg-bar"},h("i",{style:`width:${pc}%;background:${pc>50?"#4cc46a":pc>25?"#f0b93a":"#e0503a"}`})),h("b",{text:pv})),
    h("button",{class:"rpg-poder"+(cheio?" cheio":""),type:"button",disabled:!cheio,title:"Carrega com acertos; escrever e resgatar palavras quase esquecidas carrega mais",onclick:rpgKotodama,style:`--c:${Math.min(100,RPG.carga)}%`},h("span",{lang:RPG.l,text:REINO[RPG.l].poder+(cheio?"！":"")})),
    COMBO>=2?h("span",{class:"rpg-pill fogo",text:"🔥 "+COMBO}):null, h("span",{class:"rpg-pill eco",text:"🔔 "+(RPG.ecos||0)}), RPG.forca?h("span",{class:"rpg-pill fogo",text:"XP ×2 · "+RPG.forca}):null,
    RPG.escudo?h("span",{class:"rpg-pill",text:B.escudo[0]}):null, RPG.fogo?h("span",{class:"rpg-pill",text:B.fogo[0]+" ×1,5"}):null, RPG.densa?h("span",{class:"rpg-pill",text:"🌫"}):null, RPG.benc.length?h("span",{class:"rpg-pill",text:RPG.benc.map(k=>B[k][0]).join(" ")}):null].forEach(x=>x&&RPG.hud.append(x));
  const mx=Math.max(RPG.total,fan?fan.k:0,1), P1=v=>Math.min(100,100*v/mx)+"%"; RPG.trilha.innerHTML=""; RPG.trilha.append(h("i",{style:"width:"+P1(RPG.k)}),h("span",{style:"left:"+P1(RPG.k),text:"🏮"}),h("em",{style:"left:"+P1(RPG.total),text:RPG.cap&&RPG.fila.some(e=>e.guardiao)?"👹":"🌅"})); if(fan) RPG.trilha.append(h("span",{class:"f",style:"left:"+P1(fan.k),text:"👻"}));
  if(RPG.cena) RPG.cena.escudo=RPG.escudo; MUS.combo=COMBO; }
function rpgCarga(n){ const antes=RPG.carga; RPG.carga=Math.min(100,RPG.carga+n*(temB("tambor")&&COMBO>=3?2:1)*(1+forja("sino")*.12)); if(antes<100&&RPG.carga>=100){ tons([[660,0,.2],[990,.1,.3],[1320,.2,.5]],.035,"sine"); rpgFx(REINO[RPG.l].poder+" pronto",50,58,"cura",1400); } }
/* palavra-poder: uma palavra que você já firmou volta para lutar ao seu lado */
function rpgKotodama(){ if(!RPG.on||RPG.carga<100) return; const l=RPG.l, sab=C[l].words.filter(isKnown), meio=C[l].words.filter(v=>S.items[v.id]&&S.items[v.id].st>=3), v=sab.length?pick(sab):meio.length?pick(meio):RPG.nomes[0]||null; RPG.carga=0; RPG.vida=Math.min(RPG.vidaMax,RPG.vida+30); RPG.escudo=true; RPG.forca=3;
  const cor=v&&elemento(v)?ELEM[elemento(v)][0]:"#ffe9a0"; RPG.cena.onda(cor); RPG.cena.shake=performance.now(); tons([[98,0,.7],[196,.05,.6],[392,.16,.6],[784,.3,.9]],.06); if(v){ const o=$("#rpgFx"), e=h("div",{class:"rpg-koto",lang:l,style:`--cor:${cor};font-size:${Math.min(24,(l==="ja"?68:104)/Math.max(2,v.w.length))}cqw`,text:v.w}); o.append(e); setTimeout(()=>e.remove(),1900); if(!MUS.mudo) speak(sayW(v),l); }
  setTimeout(()=>rpgFx("+30 ❤ · escudo · XP ×2",22,52,"cura",1500),500); rpgHud(); }
/* pergunta nova: volta ao topo, para a cena não cobrir o enunciado */
function rpgTopo(){ if(window.scrollY>0) window.scrollTo(0,0); }
/* celular: a cena fica presa no alto e sobra pouca tela. Pergunta nova volta ao topo; resposta dada rola até a correção */
function rpgSegue(host){ new MutationObserver(ms=>{ const nos=ms.flatMap(m=>[...m.addedNodes]).filter(n=>n.nodeType===1), fb=nos.find(n=>n.matches(".feedback"));
    if(!fb){ if(nos.some(n=>n.matches(".ex-card")||n.querySelector(".ex-card"))) rpgTopo(); return; }
    setTimeout(()=>{ if(!fb.isConnected) return; const r=fb.getBoundingClientRect(), fx=document.querySelector(".rpg-fixo"), teto=fx?Math.max(0,fx.getBoundingClientRect().bottom):0, d=Math.min(r.bottom+76-window.innerHeight,r.top-teto-8); if(d>0) window.scrollBy({top:d,behavior:REDUCED()?"auto":"smooth"}); },60);
  }).observe(host,{childList:true,subtree:true}); return host; }
function rpgProximo(){
  if(!RPG.on) return;
  if(RPG.vida<=0) return rpgFim("derrota");
  if(!RPG.fila.length){ if(RPG.modo!=="torre") return rpgFim("vitoria"); return rpgSobe(); }
  const e=RPG.fila.shift(), l=RPG.l, v=e.v, R=REINO[l], it=S.items[v.id], fr=e.tipo==="frase"; RPG.cur=e; RPG.fase=0; RPG.quebrou=false; RPG.R=e.tipo==="rev"?chanceHoje(it):null; RPG.apanhou=false; RPG.refaz=null; RPG.traco=null;
  const nome=e.guardiao?RPG.cap.guarda:e.chefe?R.chefes[rpgHash(v.id)%R.chefes.length]:R.inimigos[rpgHash(v.id)%R.inimigos.length], el=l==="ja"?elemento(v):null; e.nome=nome; const tr=tracoDe(e), TT=tr&&TR[tr]; RPG.traco=tr;
  RPG.cena.entra(nome,{chefe:e.chefe,aura:nome==="sombra"||fr?"voz":el,vulto:tr==="vulto",couro:tr==="couro"}); MUS.modo=e.chefe?"chefe":"luta"; MUS.mudo=false;
  RPG.tag.className="rpg-tag"+(e.chefe?" chefe":e.tipo==="novo"?" novo":""); const quase=RPG.R!=null&&RPG.R<.8; e.quase=quase;
  const rot=(e.guardiao?"👑 Guardião · ":e.chefe?"👹 Chefão · ":"")+BON[nome].nome+(l==="ja"&&BON[nome].jp?" "+BON[nome].jp:"")+(e.chefe?"":fr?" · frase de ouvido":e.tipo==="eco"?" · palavra nova, "+(e.n+1)+"ª vez":e.tipo==="novo"?" · palavra nova":e.volta?" · voltou!":v.kind==="g"?" · gramática":"");
  RPG.tag.innerHTML=""; RPG.tag.append(h("div",{text:rot})); if(RPG.R!=null&&!e.volta) RPG.tag.append(h("div",{class:"rpg-mem"+(quase?" quase":""),text:(quase?"🕯 quase esquecida · ":"memória ")+Math.round(RPG.R*100)+"%"})); if(TT) RPG.tag.append(h("div",{class:"rpg-mem traco",text:TT[0]+" "+TT[1]+": "+TT[2]})); if(el) RPG.tag.append(h("div",{class:"rpg-mem",style:"color:"+ELEM[el][0],text:ELEM[el][1]+" "+ELEM[el][2]}));
  rpgHud(); RPG.host.innerHTML="";
  RPG.tipo="novo"; rpgTopo();
  const fim=ok=>rpgDepois(e,ok), poe=x=>{ RPG.host.innerHTML=""; rpgTopo(); RPG.tQ=performance.now(); RPG.host.append(x); };
  if(e.chefe&&!e.volta) setTimeout(()=>rpgFx(e.guardiao?(l==="ja"?"守護者！":"Der Wächter!"):(l==="ja"?"ボス！":"Boss!"),50,36,"chefe",1300),700);
  if(e.tipo==="novo"){ const b=h("div",{class:"stack"}); RPG.host.append(b); learnWord(v,b,fim); return; }
  if(fr){ RPG.tipo="frase"; MUS.mudo=true; exFrase(e,l,poe,fim); return; }
  if(e.tipo==="eco"){ const s=silabas(v); RPG.fase=1; RPG.ecoNovo=true; RPG.tipo=e.n===1?"ouv":s?"tij":"rev"; MUS.mudo=RPG.tipo==="ouv"; poe((e.n===1?vxListen:s?vxTijolos:vxReverse)(v,ok=>{ RPG.fase=0; RPG.ecoNovo=false; fim(ok); })); return; }
  if(e.chefe&&v.kind==="w"){ rpgLuta(e,v,poe,fim); return; }
  if(tr==="couro"){ rpgLuta(e,v,poe,fim,[pick([["sig",vxMeaning],["ouv",vxListen]]),silabas(v)&&Math.random()<.5?["tij",vxTijolos]:["esc",vxType]]); return; }
  const monta=()=>{ const [tipo,fn]=rpgEx(v,RPG.densa,tr); RPG.tipo=tipo; MUS.mudo=tipo==="ouv"; stopAudio(); const vai=()=>poe(fn(fim)), n0=RPG.ok+RPG.no, g0=M_g(l);
    RPG.refaz=()=>{ if(RPG.cur===e&&!tr&&!RPG.densa&&RPG.ok+RPG.no===n0&&M_g(l)===g0) monta(); };   // trocou de postura antes de responder: a pergunta muda na hora
    if(tipo==="sig"&&temGuarda(v)&&(l==="de"||Math.random()<.7)) poe(vxGuarda(v,vai)); else vai(); }; monta();
}
const M_g=l=>{ const g=rpgM(l).g; return g[0]+g[1]; };
/* chefão em 3 etapas: reconhecer de ouvido ou no contexto → nome verdadeiro/artigo ou palavra → escrever de memória */
function rpgLuta(e,v,poe,fim,etapas){ const et=etapas?etapas.slice(0,-1):e.volta?[]:[temLacuna(v)?["lac",vxLacuna]:["ouv",vxListen],Math.random()<.5||temLacuna(v)===false?["rev",vxReverse]:["ouv",vxListen]]; et.push(etapas?etapas[etapas.length-1]:["esc",vxType]); const pinta=n=>{ if(RPG.cena.en) RPG.cena.en.pv=[et.length-n,et.length]; let q=RPG.tag.querySelector(".rpg-hp"); if(!q) RPG.tag.append(q=h("div",{class:"rpg-hp"})); q.textContent="◆".repeat(et.length-n)+"◇".repeat(n); }; let i=0; pinta(0);
  const passo=()=>{ const ult=i===et.length-1; RPG.fase=ult?(et.length>1?2:0):1; RPG.ultima=ult; RPG.tipo=et[i][0]; MUS.mudo=RPG.tipo==="ouv"; poe(et[i][1](v,ok=>{ if(!ok||ult){ RPG.fase=0; fim(ok); return; } i++; pinta(i); passo(); })); }; passo(); }
/* etapas de aquecimento do chefão não contam como revisão; a última conta, sem o bônus de "fácil" (a palavra acabou de aparecer) */
{ const _g=grade; grade=function(v,ok,info){ if(RPG.on&&RPG.fase===1&&ok) return ensure(v.id); if(RPG.on&&RPG.fase===2&&info&&info.easy) info=Object.assign({},info,{easy:false}); return _g.call(this,v,ok,info); }; }
/* chamado no momento da resposta (via tally): anima golpe ou dano */
function rpgResposta(ok,xp){
  if(!RPG.on||!RPG.cena) return; const e=RPG.cur, l=RPG.l; if(!e) return; const el=elemento(e.v);
  if(ok){ RPG.ok++; const TG=GOLPE[RPG.tipo]||GOLPE.novo, fr=e.tipo==="frase", ec=e.tipo==="eco", tr=RPG.traco, escreveu=xp>=8&&!fr, mata=RPG.fase!==1||ec, crit=escreveu||RPG.quebrou||RPG.densa||(e.chefe&&mata), dt=(performance.now()-RPG.tQ)/1000, rapido=!escreveu&&dt<3&&/sig|rev|lac/.test(RPG.tipo||""), base=TG[1]*(tr==="ladrao"||tr==="feroz"||(tr==="veloz"&&dt<5)?2:1)*(crit&&!escreveu?1.5:1); if(mata&&!fr) rpgEco(base+(COMBO>=5?1:0),tr==="ladrao"?"💰":tr==="veloz"&&dt<5?"⚡":""); if(crit&&forja("lamina")) addDay(l,{xp:forja("lamina")});
    RPG.cena.golpe(mata,crit,el,TG[2]); setTimeout(()=>{ rpgFx((crit?(l==="ja"?"会心！ ":"Kritisch! "):"")+"-"+Math.round(TG[0]*(crit?1.6:rapido?1.3:1)),70,18,crit?"crit":""); if(mata&&e.v.w) setTimeout(()=>rpgFx((e.v.art?e.v.art+" ":"")+(e.v.w||""),66,42,"nome",1700),180); },170);
    if(rapido) rpgFx("⚡ "+dt.toFixed(1).replace(".",",")+" s",24,20,"cura");
    rpgCarga((escreveu?24:12)+(e.quase&&mata?12:0)+(rapido?5:0)); if(e.quase&&mata&&!e.volta) setTimeout(()=>rpgFx("🕯 resgatada!",26,30,"crit",1300),500);
    if(escreveu&&(temB("pincel")||temTrof(l,3))){ RPG.vida=Math.min(RPG.vidaMax,RPG.vida+(temB("pincel")?8:0)+(temTrof(l,3)?3:0)); } if(RPG.tipo==="ouv"&&temB("sino")) RPG.escudo=true;
    let m=0; if(RPG.fogo) m+=.5; if(RPG.forca){ m+=1; RPG.forca--; } if(m) addDay(l,{xp:Math.max(1,Math.round(xp*m))}); rpgBalao(REINO[l].bem,.22); }
  else { RPG.no++; RPG.quebrou=false; const novo=e.tipo==="novo", dano=Math.max(4,(RPG.modo==="torre"?20:e.chefe?25:RPG.traco==="feroz"?22:15)-(temTrof(l,1)?3:0)); if(novo||e.tipo==="eco"){ setTimeout(()=>rpgFx("palavra nova: sem dano",30,30,"cura",1300),200); rpgHud(); return; }
    RPG.cena.ataque(); if(RPG.escudo){ RPG.escudo=false; RPG.cena.defesa(); setTimeout(()=>rpgFx(REINO[l].bencaos.escudo[0]+" protegeu!",22,30,"cura"),260); }
    else { RPG.vida-=dano; setTimeout(()=>rpgFx("-"+dano,24,34,"dano"),280); try{ S.settings.vibra!==false&&navigator.vibrate&&navigator.vibrate([30,40,60]); }catch(x){} } rpgBalao(REINO[l].mal,.45); }
  rpgHud(); }
function rpgDepois(e,ok){
  if(!RPG.on) return; const l=RPG.l, M=rpgM(l); RPG.fase=0; MUS.mudo=false; RPG.refaz=null; const fr=e.tipo==="frase", ec=e.tipo==="eco", torre=RPG.modo==="torre"; if(e.tipo==="rev") RPG.rev++;
  if(ok){ RPG.k++; if(!fr&&!ec||torre) RPG.noAndar++; RPG.feitos++; if(!fr) RPG.nomes.unshift(e.v); if(RPG.modo==="dia"&&(e.tipo==="novo"||(ec&&e.n<2))) RPG.fila.splice(Math.min(ec?5:3,RPG.fila.length),0,{v:e.v,tipo:"eco",n:ec?e.n+1:1}); if(e.quase&&!e.volta) RPG.resg++;
    const g=1+(e.quase?(temB("lanterna")?2:1):0)+(RPG.densa?1:0)+(e.chefe?2:0); if(RPG.modo==="dia"&&!ec){ M.prog+=g; M.luz+=g; }
    if(RPG.cena.en&&!RPG.cena.en.morto&&e.tipo==="novo") RPG.cena.golpe(true,false,elemento(e.v));
    if(RPG.cena.fan!=null) RPG.cena.fan=RPG.fan.k-RPG.k;
    if(e.guardiao){ RPG.venceuGuarda=true; addDay(l,{xp:40}); } else if(e.chefe) addDay(l,{xp:20}); if(e.chefe) setTimeout(()=>{ try{ fanfarra("perfeito"); confetti(60); }catch(x){} },100);
    if(RPG.fan&&!RPG.passouFan&&RPG.k>RPG.fan.k){ RPG.passouFan=true; addDay(l,{xp:15}); toast("👻 Você passou o seu fantasma de "+brDate(RPG.fan.d)+"! +15 XP",4000); } save(); }
  else { const volta={...e,volta:true,tipo:e.tipo==="novo"?"rev":e.tipo}; if(!(torre||(fr&&e.volta))) RPG.fila.splice(e.guardiao?RPG.fila.length:Math.min(3,RPG.fila.length),0,volta); else RPG.feitos++; if(!fr&&!ec||torre) RPG.noAndar++; }
  const f=torre?((RPG.nAndar-1)%5+Math.min(1,RPG.noAndar/TORRE_ANDAR))/5:Math.min(1,RPG.feitos/Math.max(1,RPG.total)); RPG.cena.setLuz(f*.92,.75*(1-f)+.06); MUS.luz=f;
  const lee=e.chefe&&e.v.kind==="w"&&S.items[e.v.id]&&(S.items[e.v.id].lapses||0)>=3;
  const segue=()=>{ if(!RPG.on) return; if(!torre&&RPG.noAndar>=RPG_POR_ANDAR&&RPG.fila.length&&RPG.vida>0){ RPG.noAndar=0; RPG.andar++; RPG.fogo=false; rpgBencao(); } else rpgProximo(); };
  if(lee&&!S.items[e.v.id].mnemo&&RPG.vida>0){ rpgGancho(e.v,segue); return; }
  setTimeout(segue,ok&&!(RPG.cena.en&&RPG.cena.en.morto)?380:150);
}
function rpgGancho(v,segue){ const l=RPG.l, it=S.items[v.id]; RPG.host.innerHTML="";
  const ta=h("textarea",{rows:"2",placeholder:"Ex.: "+(l==="ja"?"経験 けいけん → 'quei quem' queimou a mão: experiência":"die Erfahrung → 'era fã' de fazer: experiência")});
  RPG.host.append(h("div",{class:"card stack"},h("h3",{text:"👹 Prenda este chefão com um gancho"}),h("div",{class:"row"},h("b",{lang:l,style:"font-size:1.4rem",text:v.w}),v.r?h("span",{class:"kana",text:v.r}):null,h("span",{text:"= "+v.m}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),
    h("p",{class:"small muted",text:"Ele já fugiu da sua memória 3 vezes. Um som parecido em português + uma cena absurda com o significado."}),ta,
    h("div",{class:"row"},h("button",{class:"btn primary",text:"Salvar e seguir",onclick:()=>{ const t=ta.value.trim(); if(t){ it.mnemo=t; save(); toast("Gancho salvo"); } segue(); }}),h("button",{class:"btn",text:"Agora não",onclick:segue})))); }
/* descanso entre andares: uma bênção e um caminho */
function rpgSobe(){ const l=RPG.l, n=RPG.nAndar, T=torreSt(l); RPG.cena.en=null; RPG.cur=null; RPG.tag.textContent=""; RPG.vida=Math.min(RPG.vidaMax,RPG.vida+12); rpgEco(2+Math.floor(n/2)); T.rec=Math.max(T.rec,n); save(); fanfarra(n%5?"bloco":"metas"); if(n%5===0) confetti(70); RPG.noAndar=0; RPG.nAndar=n+1; RPG.nomeAndar.textContent="Torre · andar "+(n+1); RPG.fila=torreAndar(l,n+1); RPG.total+=RPG.fila.length; if(!RPG.fila.length) return rpgFim("vitoria");
  const reg=CAPS[l][Math.floor(n/5)%5].reg, f=(n%5)/5; rpgFx("Andar "+(n+1),50,34,"lugar",1900); rpgHud(); RPG.cena.anda(1300); if(n%5===0){ RPG.cena.viaja(reg); MUS.clima=REG[reg].clima; } RPG.cena.setLuz(f*.95,.7*(1-f)+.06); MUS.luz=f; setTimeout(()=>{ if(RPG.on) rpgProximo(); },1300); }
function rpgBencao(){ const l=RPG.l, B=REINO[l].bencaos; RPG.host.innerHTML=""; rpgTopo(); RPG.cena.en=null; RPG.cur=null; fanfarra("bloco"); RPG.tag.textContent="";
  const perm=["pincel","sino","lanterna","tambor"].filter(k=>!temB(k)), ops=shuffle([pick(["cura","cha"]),pick(["escudo","fogo"]),perm.length?pick(perm):"fogo"].filter((x,i,a)=>a.indexOf(x)===i));
  const usa=k=>{ if(k==="cura") RPG.vida=Math.min(RPG.vidaMax,RPG.vida+35); else if(k==="cha") RPG.vida=RPG.vida<RPG.vidaMax/2?RPG.vidaMax:Math.min(RPG.vidaMax,RPG.vida+20); else if(k==="escudo") RPG.escudo=true; else if(k==="fogo") RPG.fogo=true; else RPG.benc.push(k);
    rpgFx(B[k][0]+" "+B[k][1],40,30,"cura"); rpgHud(); RPG.host.innerHTML=""; setTimeout(rpgCaminho,350); };
  RPG.host.append(h("div",{class:"card stack rpg-bencao"},h("div",{class:"eyebrow",text:"Andar "+(RPG.andar-1)+" limpo · descanso"}),h("h3",{text:"Escolha uma bênção"}),
    ...ops.map((k,i)=>h("button",{class:"opt","data-k":String(i+1),onclick:()=>usa(k)},h("span",{style:"font-size:1.6rem;margin-right:10px",text:B[k][0]}),h("b",{text:B[k][1]}),h("span",{class:"small muted",text:" · "+B[k][2]}))))); }
function rpgCaminho(){ if(!RPG.on) return; const l=RPG.l, frases=pickLong(l,1), segue=()=>{ RPG.cena.anda(900); rpgHud(); rpgProximo(); };
  const vozes=()=>{ RPG.host.innerHTML=""; RPG.tipo="ouv"; MUS.mudo=true; RPG.cur=null; RPG.tag.textContent="🎧 uma voz na névoa"; RPG.host.append(exSentence(l,frases[0],ok=>{ MUS.mudo=false; if(ok){ RPG.vida=Math.min(RPG.vidaMax,RPG.vida+20); RPG.escudo=true; rpgFx("+20 ❤ e escudo",30,30,"cura",1400); } else rpgFx("a voz se perdeu…",50,30,"",1200); segue(); })); };
  const ops=[["🏮","Trilha das lanternas","o ritmo de sempre",()=>{ RPG.densa=false; segue(); }],["🌫","Névoa densa","sem ver a palavra: só escrever, ouvir e completar. Todo acerto é crítico e vale +1 de luz",()=>{ RPG.densa=true; RPG.cena.setLuz(RPG.cena.alvo,1); segue(); }]]; if(frases.length) ops.push(["🎧","Vale das vozes","entenda uma frase só de ouvido: +20 de vida e escudo",()=>{ RPG.densa=false; vozes(); }]);
  RPG.host.append(h("div",{class:"card stack rpg-bencao"},h("div",{class:"eyebrow",text:"Andar "+RPG.andar+" · faltam "+RPG.fila.length}),h("h3",{text:"Por onde seguir?"}),...ops.map((o,i)=>h("button",{class:"opt","data-k":String(i+1),onclick:o[3]},h("span",{style:"font-size:1.6rem;margin-right:10px",text:o[0]}),h("b",{text:o[1]}),h("span",{class:"small muted",text:" · "+o[2]}))))); }
function rpgFim(motivo,silencioso){
  if(!RPG.on) return; RPG.on=false; RPG.fase=0; stopAudio(); const l=RPG.l, M=rpgM(l), cap=RPG.cap, mins=Math.round((Date.now()-RPG.t0)/60000);
  if(motivo==="vitoria"&&RPG.modo==="dia"&&forja("lanterna")){ M.prog+=2*forja("lanterna"); M.luz+=2*forja("lanterna"); } const torre=RPG.modo==="torre", recAnt=torre?torreSt(l).rec:0, limpos=torre?RPG.nAndar-1:0; if(torre){ const T=torreSt(l); T.rec=Math.max(T.rec,limpos); if(RPG.ok+RPG.no>0){ T.hist.unshift({d:TODAY(),n:limpos,ok:RPG.ok,no:RPG.no}); if(T.hist.length>40) T.hist.length=40; } }
  const reg={d:TODAY(),k:RPG.k,ok:RPG.ok,no:RPG.no,andar:RPG.andar,min:mins,fim:motivo,modo:RPG.modo};
  if(RPG.ok+RPG.no>0){ if(!torre){ const rs=rpgSt().runs[l]; rs.unshift(reg); if(rs.length>60) rs.length=60; } addDay(l,{rev:RPG.rev,...(mins>=1?{min:mins}:{})}); if(estudou(l,TODAY())) awardAmulet(); }
  const capAnt=M.cap, venceu=RPG.venceuGuarda; if(venceu){ M.trof=Math.max(M.trof,M.cap+1); M.prog=0; M.cap++; if(M.cap>4){ M.cap=0; M.ciclo++; } }
  save(); refreshChrome(); if(silencioso||!RPG.host||!RPG.host.isConnected){ musPara(); return; }
  const ganhou=motivo==="vitoria"; if(ganhou) RPG.cena.en=null; RPG.cena.setLuz(ganhou?1:RPG.cena.alvo,ganhou?.03:.8); MUS.modo="vila"; MUS.luz=ganhou?1:0; MUS.combo=0; MUS.mudo=false; RPG.cena.comp.feliz=ganhou?performance.now()+6000:0; RPG.tag.textContent=""; RPG.hud.innerHTML="";
  const final=()=>{ RPG.host.innerHTML=""; const xp=(S.xp||0)-RPG.xp0, t={vitoria:["🌅",l==="ja"?"夜明け · Amanheceu":"Morgenröte · Amanheceu"],derrota:["🌫","A névoa venceu esta noite"],pausa:["⛺","Expedição pausada"]}[motivo]||["⛺","Expedição pausada"], nomes=[...new Set(RPG.nomes)].filter(v=>v.kind==="w"), fan=RPG.fan;
    if(ganhou) setTimeout(()=>{ try{ fanfarra("metas"); confetti(110); }catch(x){} },150);
    RPG.host.append(h("div",{class:"card stack",style:"text-align:center"},h("div",{style:"font-size:2.6rem",text:t[0]}),h("h2",{text:torre?"Fim da subida · "+(limpos?"andar "+limpos:"primeiro andar"):"Fim da expedição · "+t[1]}), torre?h("p",{class:"small",text:limpos>recAnt?"🏆 Novo recorde! Antes: "+(recAnt?"andar "+recAnt:"nenhum")+".":Math.max(recAnt,limpos)?"Seu recorde: andar "+Math.max(recAnt,limpos)+".":"Vença o primeiro andar para marcar seu recorde."}):null, RPG.ecos?h("p",{class:"eco-total",text:"🔔 +"+RPG.ecos+" ecos para a Forja"}):null,
      venceu?h("div",{class:"tip"},h("b",{text:cap.trof[0]+" "+cap.trof[1]}),h("div",{class:"small",text:"Troféu do capítulo "+(capAnt+1)+": "+TROF[capAnt]+"."})):null,
      h("div",{class:"stats"},h("div",{class:"stat"},h("b",{text:RPG.k}),h("span",{text:torre?"frases vencidas":"nomes devolvidos"})),torre?null:h("div",{class:"stat"},h("b",{text:RPG.resg}),h("span",{text:"resgatadas por um fio"})),h("div",{class:"stat"},h("b",{text:RPG.no}),h("span",{text:"erros"})),h("div",{class:"stat"},h("b",{text:"+"+fmt(xp)}),h("span",{text:"XP"}))),
      nomes.length?h("div",{class:"rpg-nomes"},...nomes.slice(0,24).map(v=>h("button",{type:"button",lang:l,title:v.m,style:elemento(v)?"border-color:"+ELEM[elemento(v)][0]:null,text:v.w,onclick:()=>{ speak(sayW(v),l); toast((v.r?v.r+" · ":"")+v.m); }}))):null,
      RPG.modo==="dia"&&!venceu?h("p",{class:"small",text:"✨ Luz de "+cap.nome+": "+M.prog+"/"+cap.meta+(M.prog>=cap.meta?". O guardião espera você na próxima expedição.":".")}):null,
      fan?h("p",{class:"small",text:RPG.passouFan?"👻 Você venceu o seu fantasma de "+brDate(fan.d)+" ("+fan.k+" inimigos).":"👻 O fantasma de "+brDate(fan.d)+" fez "+fan.k+". Faltaram "+(fan.k-RPG.k+1)+"."}):null,
      motivo==="derrota"&&!torre?h("p",{class:"small muted",text:"Nada se perde: cada acerto já foi salvo e as palavras que sobraram esperam você. O que você errou hoje volta amanhã, e volta mais forte."}):null,
      motivo==="pausa"&&!torre&&RPG.fila.length?h("p",{class:"small muted",text:RPG.fila.length+" inimigo(s) esperam você na névoa."}):null,
      h("div",{class:"row",style:"justify-content:center"},torre?h("button",{class:"btn primary",text:"🗼 Subir de novo",onclick:()=>torreComeca(l,Math.max(1,Math.floor((Math.max(recAnt,limpos)-1)/5)*5+1))}):null,h("button",{class:"btn"+(torre?"":" primary"),text:"Voltar ao acampamento",onclick:()=>{ TAB="jogo"; render(); }})))); };
  if(venceu){ M.visto["f"+capAnt]=1; save(); rpgDialogo(RPG.host,cap.fim,l,final); } else final();
}
/* liga o jogo às respostas do app: toda resposta passa por tally() */
{ const _tally=tally; tally=function(l,skill,ok,xp){ const r=_tally.apply(this,arguments); try{ if(RPG.on) rpgResposta(ok,xp==null?(ok?5:1):xp); }catch(e){ window.__rpgErro=String(e&&e.stack||e); } return r; }; }
