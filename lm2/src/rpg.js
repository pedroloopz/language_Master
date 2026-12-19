/* ===================== v3.0: Jogo — expedição RPG (revisão vencida + palavras novas) =====================
   Cada inimigo carrega uma palavra/ponto. O exercício é o mesmo do app (FSRS, XP, áudio); acertar é golpe,
   errar é levar golpe. Inimigo que vence volta mais tarde no mesmo andar. Sanguessugas viram chefões. */
const RPG={on:false};
function rpgSt(){ S.rpg=S.rpg||{}; S.rpg.runs=S.rpg.runs||{}; ["ja","de"].forEach(l=>S.rpg.runs[l]=S.rpg.runs[l]||[]); return S.rpg; }
const RPG_POR_ANDAR=6, RPG_VIDA=100;
const rpgHash=s=>{ let x=7; for(const c of String(s)) x=(x*31+c.charCodeAt(0))>>>0; return x; };
const RPG_TIT={ja:["Aprendiz","Rōnin","Samurai","Mestre","Lenda"],de:["Lehrling","Wanderer","Ritter","Meister","Legende"]};
function rpgHeroi(){ const lv=rankOf(S.xp||0).lv; const t=Math.min(4,Math.floor((lv-1)/3));
  const arma=lv>=13?["#ffd84a","Espada de ouro"]:lv>=7?["#dfe7ef","Espada de aço"]:["#c9a06a","Espada de madeira"];
  return {lv,titulo:RPG_TIT[L()][t],arma}; }

/* ---------- sprites (cache) ---------- */
const PXC={};
function sprC(n,modo,cor){ const k=n+"|"+(modo||"")+"|"+(cor||""); if(PXC[k]) return PXC[k]; const d=SPR[n];
  const c=document.createElement("canvas"); c.width=d.p[0].length; c.height=d.p.length; const x=c.getContext("2d");
  d.p.forEach((r,y)=>{ for(let X=0;X<r.length;X++){ const ch=r[X]; let col=d.c[ch]; if(!col) continue;
    if(cor&&ch==="g"&&n==="heroi") col=cor;
    if(modo==="branco"&&ch!=="k") col="#ffffff"; if(modo==="vermelho"&&ch!=="k") col="#ff5a4a";
    x.fillStyle=col; x.fillRect(X,y,1,1); } });
  return PXC[k]=c; }

/* ---------- cenário em pixel (192×108), desenhado uma vez ---------- */
const BGC={};
function rpgBg(l,chefe){ const k=l+(chefe?"!":""); if(BGC[k]) return BGC[k];
  const c=document.createElement("canvas"); c.width=192; c.height=108; const x=c.getContext("2d"); const px=(X,Y,w,hh,col)=>{ x.fillStyle=col; x.fillRect(X,Y,w,hh); };
  const ceu=l==="ja"?["#120e2e","#1d1745","#2d2260","#46306f","#6a3b77","#8e4a7a"]:["#1b2340","#2c2f56","#4a3b66","#7a4a6a","#b8625a","#e08a5a"];
  for(let y=0;y<84;y++){ const f=y/84*(ceu.length-1), i=Math.floor(f), r=f-i; for(let X=0;X<192;X++){ const dit=((X+y)%2===0&&r>.5)||((X%2===0&&y%2===0)&&r>.75); px(X,y,1,1,ceu[Math.min(ceu.length-1,i+(dit?1:0))]); } }
  for(let i=0;i<46;i++){ const X=Math.floor(seeded(i*7.1+(l==="ja"?1:9))*192), Y=Math.floor(seeded(i*3.3+2)*46); px(X,Y,1,1,i%5?"#cfc8ff":"#ffffff"); }
  if(l==="ja"){
    for(let dy=-11;dy<=11;dy++) for(let dx=-11;dx<=11;dx++) if(dx*dx+dy*dy<=121) px(150+dx,24+dy,1,1,(dx-3)*(dx-3)+(dy+2)*(dy+2)<20||(dx+5)*(dx+5)+(dy-5)*(dy-5)<6?"#e2d4ab":"#f6ecd0");
    for(let X=40;X<160;X++){ const top=Math.max(32,30+Math.abs(X-100)*0.85); for(let y=Math.floor(top);y<84;y++) px(X,y,1,1,y<44+((X*7)%5)?"#e6e1f3":"#2a2356"); }
    for(let X=0;X<192;X++){ const top=70+Math.round(4*Math.sin(X/13)+3*Math.sin(X/5.7)); for(let y=top;y<92;y++) px(X,y,1,1,"#1c1840"); }
    for(let i=0;i<14;i++){ const X=Math.floor(seeded(i*5.9+3)*192), b=72+Math.round(4*Math.sin(X/13)); for(let s=0;s<9;s++) px(X-Math.floor(s/2),b-9+s,1+2*Math.floor(s/2),1,"#141133"); }
    px(10,58,30,3,"#c0392b"); px(8,57,34,2,"#8e241b"); px(12,64,26,2,"#c0392b"); px(14,58,3,34,"#c0392b"); px(33,58,3,34,"#c0392b"); px(14,58,1,34,"#7a1f17"); px(33,58,1,34,"#7a1f17");
    px(176,76,6,10,"#3c2e57"); px(177,78,4,5,"#ffcf6a"); px(178,74,2,2,"#3c2e57");
  } else {
    for(let dy=-9;dy<=0;dy++) for(let dx=-9;dx<=9;dx++) if(dx*dx+dy*dy<=81) px(52+dx,72+dy,1,1,"#ffcf7a");
    for(let X=110;X<192;X++){ const top=Math.round(58+((X-150)*(X-150))/110); for(let y=Math.max(40,top);y<84;y++) px(X,y,1,1,"#2a2234"); }
    [[128,36,10],[140,44,24],[164,30,9],[150,40,8]].forEach(([X,Y,w])=>{ px(X,Y,w,60,"#2a2234"); for(let i=0;i<w;i+=3) px(X+i,Y-2,2,2,"#2a2234"); });
    [[131,44],[168,38],[146,52],[155,52],[152,46]].forEach(([X,Y])=>px(X,Y,2,3,"#ffcf5a"));
    for(let X=-4;X<196;X+=7){ const b=76+Math.round(3*Math.sin(X/9)); for(let s=0;s<14;s++) px(X-Math.floor(s/2.5),b-14+s,1+2*Math.floor(s/2.5),1,"#1f3a3a"); }
    for(let X=2;X<192;X+=11){ const b=90; for(let s=0;s<18;s++) px(X-Math.floor(s/2.4),b-18+s,1+2*Math.floor(s/2.4),1,"#12281f"); }
  }
  const chao=l==="ja"?["#5a4f86","#3d3560","#2c2546","#241e3a"]:["#6f9a48","#4f7a3a","#3a5a2c","#2c4422"];
  for(let y=92;y<108;y++) for(let X=0;X<192;X++){ let col=y===92?chao[0]:y<96?chao[1]:chao[2]; if(l==="ja"&&y>93&&(X+(y>100?8:0))%16===0) col=chao[3]; if(l==="de"&&seeded(X*3.1+y*7.7)>.9) col=chao[3]; px(X,y,1,1,col); }
  if(chefe){ x.fillStyle="rgba(255,40,60,.16)"; x.fillRect(0,0,192,108); }
  return BGC[k]=c; }

/* ---------- motor da cena ---------- */
function rpgCena(cv,l){
  const x=cv.getContext("2d"); x.imageSmoothingEnabled=false;
  const sc={l,chefe:false,heroi:{lunge:0,flash:0,cor:rpgHeroi().arma[0]},en:null,anims:[],parts:[],amb:[],shake:0};
  for(let i=0;i<22;i++) sc.amb.push({x:Math.random()*192,y:Math.random()*108,v:.15+Math.random()*.25,f:Math.random()*6});
  sc.tween=(dur,fn,fim)=>sc.anims.push({t0:performance.now(),dur,fn,fim});
  sc.entra=(nome,chefe)=>{ sc.chefe=!!chefe; sc.en={nome,x:220,dx:0,flash:0,morto:false,fase:Math.random()*6}; sc.tween(420,p=>{ sc.en.x=220-(220-(chefe?122:132))*(1-Math.pow(1-p,3)); }); };
  sc.golpe=(mata,critico)=>{ sc.tween(380,p=>{ sc.heroi.lunge=Math.round(52*Math.sin(Math.PI*p)); },null);
    setTimeout(()=>{ if(!sc.en) return; sc.en.flash=performance.now(); sc.corte=performance.now(); sc.corteForte=critico; sc.tween(220,p=>{ if(sc.en) sc.en.dx=Math.round(10*Math.sin(Math.PI*p)); });
      somCorte(critico); if(mata) setTimeout(()=>{ if(sc.en){ explode(sc.en); sc.en.morto=true; } },200); },170); };
  sc.ataque=()=>{ if(!sc.en||sc.en.morto) return; sc.tween(420,p=>{ if(sc.en) sc.en.dx=-Math.round(46*Math.sin(Math.PI*p)); });
    setTimeout(()=>{ sc.heroi.flash=performance.now(); sc.shake=performance.now(); somImpacto(); },200); };
  function explode(en){ const s=sprC(en.nome), d=s.getContext("2d").getImageData(0,0,s.width,s.height).data, z=SPR[en.nome].boss?2:2, ox=en.x+en.dx, oy=92-s.height*z;
    for(let i=0;i<s.width*s.height;i+=1){ if(!d[i*4+3]||Math.random()<.35) continue; const X=i%s.width, Y=Math.floor(i/s.width);
      sc.parts.push({x:ox+X*z,y:oy+Y*z,vx:(X-s.width/2)*.12+(Math.random()-.5)*1.6,vy:-Math.random()*2.6,c:`rgb(${d[i*4]},${d[i*4+1]},${d[i*4+2]})`,v:1}); } }
  function desenha(now){
    let sx=0,sy=0; if(now-sc.shake<260){ sx=Math.round((Math.random()-.5)*6); sy=Math.round((Math.random()-.5)*4); }
    x.clearRect(0,0,192,108); x.drawImage(rpgBg(l,sc.chefe),sx,sy);
    sc.amb.forEach(a=>{ if(l==="ja"){ a.y+=a.v; a.x-=a.v*.7+Math.sin(now/600+a.f)*.2; if(a.y>108){ a.y=-2; a.x=Math.random()*220; } if(a.x<-2) a.x=194;
        x.fillStyle=a.f>3?"#ffb7cf":"#ff8fb2"; x.fillRect(Math.round(a.x)+sx,Math.round(a.y)+sy,2,1); }
      else { a.x+=Math.sin(now/900+a.f)*.15; a.y+=Math.cos(now/1100+a.f)*.1; const on=Math.sin(now/300+a.f*3)>0;
        x.fillStyle=on?"#fff3a0":"#9a8a3a"; x.fillRect(Math.round(a.x)+sx,Math.round(a.y*.75)+sy,1,1); } });
    sc.anims=sc.anims.filter(a=>{ const p=Math.min(1,(now-a.t0)/a.dur); a.fn(p); if(p>=1){ a.fim&&a.fim(); return false; } return true; });
    const hs=sprC("heroi",now-sc.heroi.flash<180?"vermelho":"",sc.heroi.cor), bob=Math.round(Math.sin(now/320));
    const hx=30+sc.heroi.lunge+sx, hy=92-hs.height*2+bob+sy;
    x.fillStyle="rgba(0,0,0,.35)"; x.fillRect(hx+6,92+sy,20,2);
    x.drawImage(hs,hx,hy,hs.width*2,hs.height*2);
    const en=sc.en; if(en&&!en.morto){ const s=sprC(en.nome,now-en.flash<140?"branco":""); const flut=en.nome==="hitodama"||en.nome==="rabe"?-10:0;
      const ex=Math.round(en.x+en.dx)+sx, ey=92-s.height*2+Math.round(Math.sin(now/260+en.fase)*(flut?2:1))+flut+sy;
      x.fillStyle="rgba(0,0,0,.35)"; x.fillRect(ex+6,92+sy,s.width*2-12,2); x.drawImage(s,ex,ey,s.width*2,s.height*2); }
    if(sc.corte&&now-sc.corte<200&&en){ const p=(now-sc.corte)/200, cx=Math.round(en.x)+16, cy=70; x.fillStyle=sc.corteForte?"#ffe36a":"#ffffff";
      for(let i=-14;i<=14;i++){ if(Math.abs(i)>14*(1-p)+2) continue; x.fillRect(cx+i,cy+i,2,1); if(sc.corteForte) x.fillRect(cx+i,cy-i,2,1); } }
    sc.parts=sc.parts.filter(q=>{ q.x+=q.vx; q.y+=q.vy; q.vy+=.12; q.v-=.018; if(q.y>92){ q.y=92; q.vy*=-.3; q.vx*=.6; } x.globalAlpha=Math.max(0,q.v); x.fillStyle=q.c; x.fillRect(Math.round(q.x),Math.round(q.y),2,2); x.globalAlpha=1; return q.v>0; });
  }
  const loop=now=>{ if(!cv.isConnected){ sc.vivo=false; sc.aoSumir&&sc.aoSumir(); return; } try{ desenha(now); }catch(e){} requestAnimationFrame(loop); };
  sc.vivo=true; requestAnimationFrame(loop); return sc;
}
function somCorte(forte){ tons(forte?[[1400,0,.05],[900,.03,.08],[1800,.08,.12]]:[[1200,0,.05],[700,.03,.07]],.035,"square"); }
function somImpacto(){ tons([[140,0,.14],[90,.04,.18]],.07,"sawtooth"); }

/* ---------- textos que sobem por cima da cena ---------- */
function rpgFx(txt,xp,yp,cls){ const o=$("#rpgFx"); if(!o) return; const e=h("span",{class:"rpg-num "+(cls||""),text:txt,style:`left:${xp}%;top:${yp}%`}); o.append(e); setTimeout(()=>e.remove(),1000); }

/* ---------- fila da expedição ---------- */
function rpgFila(l,modo){
  if(modo==="erros"){ return [...new Set(S.errs.filter(e=>e.lang===l).map(e=>e.id))].map(id=>C[l].byId[id]).filter(Boolean).slice(0,12).map(v=>({v,tipo:"rev"})); }
  const due=dueList(l), nNovas=Math.max(0,novasHoje(l)-(dayRec(l).neu||0)), novas=newQueue(l).slice(0,nNovas);
  const lee=new Set(leeches(l).map(v=>v.id));
  const fila=[]; let ni=0; due.forEach((v,i)=>{ fila.push({v,tipo:"rev",chefe:lee.has(v.id)&&v.kind==="w"}); if(i%3===2&&ni<novas.length) fila.push({v:novas[ni++],tipo:"novo"}); });
  while(ni<novas.length) fila.push({v:novas[ni++],tipo:"novo"});
  // chefão: sanguessugas vão para o fim de cada andar; sem sanguessuga, o item mais esquecido do andar
  const out=[]; for(let i=0;i<fila.length;i+=RPG_POR_ANDAR){ const a=fila.slice(i,i+RPG_POR_ANDAR); let c=a.findIndex(e=>e.chefe);
    if(c<0&&a.length>=4){ let pior=-1,lp=-1; a.forEach((e,j)=>{ const it=S.items[e.v.id]; if(e.tipo==="rev"&&e.v.kind==="w"&&it&&(it.lapses||0)>lp){ lp=it.lapses||0; pior=j; } }); if(pior>=0&&lp>=1){ c=pior; a[c].chefe=true; } }
    if(c>=0){ const [e]=a.splice(c,1); a.push(e); a.forEach((x,j)=>{ if(j<a.length-1) x.chefe=false; }); }
    out.push(...a); }
  return out;
}
function rpgFantasma(l){ const rs=rpgSt().runs[l]; const t=TODAY();
  const sem=rs.filter(r=>{ const d=dayDiff(r.d,t); return d>=6&&d<=8; }); const ant=sem.length?sem:rs.filter(r=>dayDiff(r.d,t)>=2);
  if(!ant.length) return null; return ant.reduce((a,b)=>b.k>a.k?b:a); }

/* ---------- aba Jogo: acampamento ---------- */
function renderJogo(m){
  const l=L(); m.append(sechead("Jogo","戦"));
  if(RPG.on&&RPG.view&&!RPG.view.isConnected) rpgFim("saiu",true);
  const he=rpgHeroi(), R=REINO[l], fila=rpgFila(l), due=dueList(l).length, novas=fila.filter(e=>e.tipo==="novo").length, chef=fila.filter(e=>e.chefe).length;
  const cv=h("canvas",{class:"rpg-cv",width:"192",height:"108"});
  const capa=h("div",{class:"rpg"},h("div",{class:"rpg-stage"},cv,h("div",{class:"rpg-titulo"},h("b",{text:R.nome}),h("span",{text:"📍 "+R.lugar[dayDiff("2026-01-01",TODAY())%R.lugar.length]}))));
  m.append(capa); const sc=rpgCena(cv,l); sc.entra(R.inimigos[new Date().getDate()%R.inimigos.length]);
  const fan=rpgFantasma(l), runs=rpgSt().runs[l], rec=runs.reduce((a,r)=>Math.max(a,r.k),0);
  const trava=travaNovas(l);
  m.append(h("div",{class:"card stack"},
    h("div",{class:"row"},h("div",{style:"flex:1;min-width:0"},h("div",{class:"eyebrow",style:"display:block",text:"Seu herói"}),h("b",{style:"font-size:1.15rem",text:he.titulo+" · nível "+he.lv}),h("div",{class:"small muted",text:"🗡 "+he.arma[1]+(he.lv<13?" · a próxima arma vem no nível "+(he.lv<7?7:13):"")})),
      h("div",{class:"rpg-port"},(()=>{ const c=sprC("heroi","",he.arma[0]); const i=h("canvas",{width:String(c.width),height:String(c.height),class:"rpg-port-cv"}); i.getContext("2d").drawImage(c,0,0); return i; })())),
    h("div",{class:"row small"},h("span",{class:"chip"+(due?" s2":""),text:due?"⚔️ "+due+" revisões":"sem revisões vencidas"}),h("span",{class:"chip",text:"✨ "+novas+" palavras novas"}),chef?h("span",{class:"chip s1",text:"👹 "+chef+" chefão(ões)"}):null),
    trava?h("div",{class:"tip small",text:trava}):null,
    fila.length?h("button",{class:"btn primary wide",text:"⚔️ Começar expedição ("+fila.length+" inimigos)",onclick:()=>rpgComeca(l,"dia")})
      :h("div",{class:"stack"},h("p",{text:"Área limpa por hoje ✓ Nenhum inimigo vencido. Volte amanhã (ou faça a escuta em Praticar)."}),
        S.errs.some(e=>e.lang===l)?h("button",{class:"btn primary wide",text:"🩹 Expedição do banco de erros",onclick:()=>rpgComeca(l,"erros")}):null),
    h("div",{class:"small muted",text:(fan?"👻 Seu fantasma ("+brDate(fan.d)+") derrotou "+fan.k+" inimigos. Passe dele hoje. ":"👻 Daqui a uma semana você enfrenta o seu próprio fantasma. ")+(rec?"Recorde: "+rec+".":"")})));
  m.append(bestiario(l));
}
function bestiario(l){ const lee=leeches(l);
  return h("details",{class:"card stack",open:lee.length?"":null},h("summary",{},h("b",{text:"👹 Bestiário · sanguessugas ("+lee.length+")"})),
    h("p",{class:"small muted",text:"Palavras esquecidas 3 vezes ou mais viram chefões. Repetir não resolve; um gancho resolve: uma palavra em português com som parecido + uma cena absurda com o significado (método da palavra-chave)."}),
    ...lee.map(v=>{ const it=S.items[v.id]; const ta=h("textarea",{rows:"2",placeholder:"Seu gancho…",value:it.mnemo||""});
      return h("div",{class:"stack",style:"gap:6px;border-top:1px solid var(--line);padding-top:8px"},h("div",{class:"row"},h("b",{lang:l,style:"font-size:1.2rem",text:v.w}),v.r?h("span",{class:"kana",text:v.r}):null,h("span",{text:"= "+v.m}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),ta,
        h("div",{class:"row"},h("button",{class:"btn small",text:"Salvar gancho",onclick:()=>{ it.mnemo=ta.value.trim(); save(); toast("Gancho salvo"); }}))); }));
}

/* ---------- expedição ---------- */
function rpgComeca(l,modo){
  const fila=rpgFila(l,modo); if(!fila.length){ render(); return; }
  stopAudio(); const m=$("#main"); m.innerHTML=""; window.scrollTo(0,0);
  Object.assign(RPG,{on:true,l,modo,fila,vida:RPG_VIDA,k:0,ok:0,no:0,rev:0,xp0:S.xp||0,t0:Date.now(),idx:0,andar:1,noAndar:0,escudo:false,fogo:false,fan:rpgFantasma(l),passouFan:false,cur:null,golpeado:false});
  const cv=h("canvas",{class:"rpg-cv",width:"192",height:"108"});
  RPG.hud=h("div",{class:"rpg-hud"}); RPG.tag=h("div",{class:"rpg-tag"}); RPG.host=h("div",{class:"stack rpg-q"});
  RPG.view=h("div",{class:"rpg stack"},h("div",{class:"row"},h("button",{class:"btn ghost small",text:"← Sair",onclick:()=>rpgFim("pausa")}),h("span",{class:"spacer"}),h("span",{class:"small muted",text:REINO[l].nome})),
    RPG.hud,h("div",{class:"rpg-stage"},cv,h("div",{id:"rpgFx",class:"rpg-fx"}),RPG.tag),RPG.host);
  m.append(RPG.view); RPG.cena=rpgCena(cv,l); RPG.cena.aoSumir=()=>{ if(RPG.on) rpgFim("saiu",true); };
  rpgHud(); rpgProximo();
}
function rpgHud(){ if(!RPG.hud) return; const pv=Math.max(0,RPG.vida), fan=RPG.fan;
  RPG.hud.innerHTML=""; [
    h("div",{class:"rpg-vida"},h("span",{text:"❤"}),h("div",{class:"rpg-bar"},h("i",{style:`width:${pv}%;background:${pv>50?"#4cc46a":pv>25?"#f0b93a":"#e0503a"}`})),h("b",{text:pv})),
    h("span",{class:"rpg-pill",text:"Andar "+RPG.andar+" · "+Math.min(RPG.noAndar+1,RPG_POR_ANDAR)+"/"+RPG_POR_ANDAR}),
    h("span",{class:"rpg-pill",text:"⚔️ "+RPG.k}),
    COMBO>=2?h("span",{class:"rpg-pill fogo",text:"🔥 "+COMBO}):null,
    RPG.escudo?h("span",{class:"rpg-pill",text:REINO[RPG.l].escudo[0]}):null, RPG.fogo?h("span",{class:"rpg-pill",text:REINO[RPG.l].fogo[0]+" ×1,5"}):null,
    fan?h("span",{class:"rpg-pill"+(RPG.passouFan?" ok":""),text:"👻 "+fan.k}):null].forEach(x=>x&&RPG.hud.append(x)); }
function rpgProximo(){
  if(!RPG.on) return;
  if(RPG.vida<=0) return rpgFim("derrota");
  if(!RPG.fila.length) return rpgFim("vitoria");
  const e=RPG.fila.shift(), l=RPG.l, v=e.v; RPG.cur=e; RPG.golpeado=false;
  const R=REINO[l], nome=e.chefe?R.chefe:R.inimigos[rpgHash(v.id)%R.inimigos.length];
  RPG.cena.entra(nome,e.chefe);
  const it=S.items[v.id];
  RPG.tag.className="rpg-tag"+(e.chefe?" chefe":e.tipo==="novo"?" novo":"");
  RPG.tag.textContent=e.chefe?"👹 Chefão · "+SPR[nome].nome:SPR[nome].nome+(e.tipo==="novo"?" · palavra nova":e.volta?" · voltou!":v.kind==="g"?" · gramática":" · estágio "+(it?it.st:1));
  rpgHud(); RPG.host.innerHTML="";
  const fim=ok=>rpgDepois(e,ok);
  if(e.tipo==="novo"){ const b=h("div",{class:"stack"}); RPG.host.append(b); learnWord(v,b,fim); }
  else if(e.chefe&&v.kind==="w") RPG.host.append(vxType(v,fim));
  else RPG.host.append(reviewStep(v)(fim));
  if(e.chefe&&!e.volta) setTimeout(()=>rpgFx(l==="ja"?"ボス!":"Boss!",66,42,"chefe"),300);
}
/* chamado no momento da resposta (via tally): anima golpe ou dano */
function rpgResposta(ok,xp){
  if(!RPG.on||!RPG.cena) return; const e=RPG.cur, l=RPG.l;
  if(ok){ RPG.ok++; const crit=xp>=8||!!(e&&e.chefe); RPG.cena.golpe(true,crit); RPG.golpeado=true;
    rpgFx((crit?(l==="ja"?"会心! ":"Kritisch! "):"")+"-"+(e&&e.chefe?3:1),66,30,crit?"crit":"");
    if(RPG.fogo){ addDay(l,{xp:Math.max(1,Math.round(xp/2))}); } }
  else { RPG.no++; RPG.cena.ataque(); const dano=RPG.escudo?0:(e&&e.chefe?25:15);
    if(RPG.escudo){ RPG.escudo=false; setTimeout(()=>rpgFx(REINO[l].escudo[0]+" protegeu!",18,30,"cura"),220); }
    else { RPG.vida-=dano; setTimeout(()=>rpgFx("-"+dano,20,34,"dano"),220); try{ navigator.vibrate&&navigator.vibrate([30,40,60]); }catch(x){} } }
  rpgHud();
}
function rpgDepois(e,ok){
  if(!RPG.on) return;
  if(e.tipo!=="novo") RPG.rev++;
  if(ok){ RPG.k++; RPG.noAndar++;
    if(e.chefe){ addDay(RPG.l,{xp:20}); setTimeout(()=>{ try{ fanfarra("perfeito"); confetti(60); }catch(x){} },100); }
    if(RPG.fan&&!RPG.passouFan&&RPG.k>RPG.fan.k){ RPG.passouFan=true; addDay(RPG.l,{xp:15}); toast("👻 Você passou o seu fantasma de "+brDate(RPG.fan.d)+"! +15 XP",4000); } }
  else { const volta={...e,volta:true,tipo:e.tipo==="novo"?"rev":e.tipo}; RPG.fila.splice(Math.min(3,RPG.fila.length),0,volta); RPG.noAndar++; }
  const lee=e.chefe&&e.v.kind==="w"&&S.items[e.v.id]&&(S.items[e.v.id].lapses||0)>=3;
  const segue=()=>{ if(RPG.noAndar>=RPG_POR_ANDAR&&RPG.fila.length&&RPG.vida>0){ RPG.noAndar=0; RPG.andar++; RPG.fogo=false; rpgBencao(); } else rpgProximo(); };
  if(lee&&!S.items[e.v.id].mnemo&&RPG.vida>0){ rpgGancho(e.v,segue); return; }
  setTimeout(segue,ok?380:150);
}
function rpgGancho(v,segue){ const l=RPG.l, it=S.items[v.id]; RPG.host.innerHTML="";
  const ta=h("textarea",{rows:"2",placeholder:"Ex.: "+(l==="ja"?"経験 けいけん → 'quei quem' queimou a mão: experiência":"die Erfahrung → 'era fã' de fazer: experiência")});
  RPG.host.append(h("div",{class:"card stack"},h("h3",{text:"👹 Prenda este chefão com um gancho"}),h("div",{class:"row"},h("b",{lang:l,style:"font-size:1.4rem",text:v.w}),v.r?h("span",{class:"kana",text:v.r}):null,h("span",{text:"= "+v.m}),h("span",{class:"spacer"}),audioBtn(sayW(v),l)),
    h("p",{class:"small muted",text:"Ele já fugiu da sua memória 3 vezes. Um som parecido em português + uma cena absurda com o significado."}),ta,
    h("div",{class:"row"},h("button",{class:"btn primary",text:"Salvar e seguir",onclick:()=>{ const t=ta.value.trim(); if(t){ it.mnemo=t; save(); toast("Gancho salvo"); } segue(); }}),h("button",{class:"btn",text:"Agora não",onclick:segue})))); }
function rpgBencao(){ const l=RPG.l, R=REINO[l]; RPG.host.innerHTML=""; RPG.cena.en=null; fanfarra("bloco");
  const ops=shuffle(["cura","escudo","fogo","cha"]).slice(0,3);
  const usa=k=>{ if(k==="cura") RPG.vida=Math.min(RPG_VIDA,RPG.vida+35); if(k==="cha") RPG.vida=RPG.vida<RPG_VIDA/2?RPG_VIDA:Math.min(RPG_VIDA,RPG.vida+20); if(k==="escudo") RPG.escudo=true; if(k==="fogo") RPG.fogo=true;
    rpgFx(R[k][0]+" "+R[k][1],34,30,"cura"); rpgHud(); setTimeout(rpgProximo,450); };
  RPG.host.append(h("div",{class:"card stack rpg-bencao"},h("div",{class:"eyebrow",text:"Andar "+(RPG.andar-1)+" limpo · descanso"}),h("h3",{text:"Escolha uma bênção"}),
    ...ops.map((k,i)=>h("button",{class:"opt","data-k":String(i+1),onclick:()=>usa(k)},h("span",{style:"font-size:1.6rem;margin-right:10px",text:R[k][0]}),h("b",{text:R[k][1]}),h("span",{class:"small muted",text:" · "+R[k][2]}))))); }
function rpgFim(motivo,silencioso){
  if(!RPG.on) return; RPG.on=false; stopAudio(); const l=RPG.l, mins=Math.round((Date.now()-RPG.t0)/60000), xp=(S.xp||0)-RPG.xp0;
  const reg={d:TODAY(),k:RPG.k,ok:RPG.ok,no:RPG.no,andar:RPG.andar,min:mins,fim:motivo,modo:RPG.modo};
  if(RPG.ok+RPG.no>0){ const rs=rpgSt().runs[l]; rs.unshift(reg); if(rs.length>60) rs.length=60; addDay(l,{rev:RPG.rev,...(mins>=1?{min:mins}:{})}); }
  save(); refreshChrome(); if(silencioso||!RPG.host||!RPG.host.isConnected) return;
  RPG.cena.en=motivo==="vitoria"?null:RPG.cena.en; RPG.tag.textContent=""; RPG.host.innerHTML="";
  const t={vitoria:["🏯","Vitória! Área limpa"],derrota:["💀","Você desmaiou"],pausa:["⛺","Expedição pausada"]}[motivo]||["⛺","Expedição pausada"];
  if(motivo==="vitoria") setTimeout(()=>{ try{ fanfarra("metas"); confetti(110); }catch(x){} },150);
  const fan=RPG.fan;
  RPG.host.append(h("div",{class:"card stack",style:"text-align:center"},h("div",{style:"font-size:2.6rem",text:t[0]}),h("h2",{text:"Fim da expedição · "+t[1]}),
    h("div",{class:"stats"},h("div",{class:"stat"},h("b",{text:RPG.k}),h("span",{text:"inimigos"})),h("div",{class:"stat"},h("b",{text:RPG.ok}),h("span",{text:"acertos"})),h("div",{class:"stat"},h("b",{text:RPG.no}),h("span",{text:"erros"})),h("div",{class:"stat"},h("b",{text:"+"+fmt(xp)}),h("span",{text:"XP"}))),
    fan?h("p",{class:"small",text:RPG.passouFan?"👻 Você venceu o seu fantasma de "+brDate(fan.d)+" ("+fan.k+" inimigos).":"👻 O fantasma de "+brDate(fan.d)+" fez "+fan.k+". Faltaram "+(fan.k-RPG.k+1)+"."}):null,
    motivo==="derrota"?h("p",{class:"small muted",text:"Nada se perde: cada acerto já foi salvo e os inimigos que sobraram esperam você."}):null,
    motivo==="pausa"&&RPG.fila.length?h("p",{class:"small muted",text:RPG.fila.length+" inimigo(s) esperam você no acampamento."}):null,
    h("div",{class:"row",style:"justify-content:center"},h("button",{class:"btn primary",text:"Voltar ao acampamento",onclick:()=>{ TAB="jogo"; render(); }}))));
}
/* liga o jogo às respostas do app: toda resposta passa por tally() */
{ const _tally=tally; tally=function(l,skill,ok,xp){ const r=_tally.apply(this,arguments); try{ if(RPG.on) rpgResposta(ok,xp==null?(ok?5:1):xp); }catch(e){} return r; }; }
