/* ===================== Catálogo ⚡ (amostra + Blitz) ===================== */
const CAT={
  n2:{lang:"ja",title:"Japonês N2",items:()=>DATA.n2.map(a=>({w:a[0],r:a[1],m:a[2],lvl:"N2"})),fakes:()=>DATA.n2fake,sample:50,nfake:8},
  deA1:{lang:"de",title:"Alemão A1",items:()=>DE_CAT.lists.A1.map(a=>({w:a[0],m:a[1],lvl:"A1"})),fakes:()=>DE_CAT.fakes,sample:50,nfake:8},
  deA2:{lang:"de",title:"Alemão A2",items:()=>DE_CAT.lists.A2.map(a=>({w:a[0],m:a[1],lvl:"A2"})),fakes:()=>DE_CAT.fakes,sample:50,nfake:8},
  deB1:{lang:"de",title:"Alemão B1",items:()=>DE_CAT.lists.B1.map(a=>({w:a[0],m:a[1],lvl:"B1"})),fakes:()=>DE_CAT.fakes,sample:50,nfake:8}
};
const CAT_ITEMS={}; const catItems=k=>CAT_ITEMS[k]||(CAT_ITEMS[k]=CAT[k].items());
const catState=k=>S.catalog[k]||(S.catalog[k]={ans:{},ps:{},chk:{},sampDone:false,est:null,best:0,bestW:0});
function catStats(k){
  const c=catState(k), items=catItems(k); let kk=0,v=0,u=0; items.forEach((_,i)=>{ const a=c.ans[i]; if(a==="k")kk++; else if(a==="v")v++; else if(a==="u")u++; });
  const seen=kk+v+u; let cc=0,cn=0; for(const i in c.chk){ cn++; if(c.chk[i]) cc++; } let pf=0,pn=0; for(const i in c.ps){ pn++; if(c.ps[i]==="k") pf++; }
  const acc=cn>=5?cc/cn:(cc+1)/(cn+1), rate=seen?Math.min(1,kk/seen*acc):null;
  return {N:items.length,k:kk,v,u,seen,cc,cn,pf,pn,rate};
}
function catalogMenu(box){
  box.append(h("div",{class:"card stack"},h("h3",{text:"Catálogo ⚡"}),h("p",{class:"small",text:"O mesmo teste que você fez no japonês: sei / vago / não sei, com palavras falsas e checagens. Mede o vocabulário que falta medir (N2 e alemão A1, A2, B1; significados em inglês). Primeiro a amostra; depois a varredura no modo Blitz (deslize: → sei, ↑ vago, ← não sei). Palavras 🟡 e ❌ vão direto para a sua fila de estudo."})));
  Object.keys(CAT).forEach(k=>{ const st=catStats(k), c=catState(k);
    box.append(h("div",{class:"card stack"},h("div",{class:"row"},h("h3",{text:CAT[k].title}),h("span",{class:"spacer"}),h("span",{class:"small muted",text:fmt(st.N)+" palavras"})),
      h("div",{class:"small",text:st.seen?`vistas ${st.seen} · ✅ ${st.k} · 🟡 ${st.v} · ❌ ${st.u} · checagens ${st.cc}/${st.cn} · falsas marcadas ✅ ${st.pf}/${st.pn}`:"ainda não avaliado"}),
      st.rate!=null?h("div",{class:"meter"},h("span",{text:"estimativa"}),h("div",{class:"bar"},h("i",{style:`width:${st.rate*100}%;background:var(--accent)`})),h("span",{class:"v",text:"~"+Math.round(st.rate*100)+"%"})):null,
      h("div",{class:"row"},h("button",{class:"btn primary",disabled:c.sampDone,text:c.sampDone?"Amostra feita":"Amostra (50)",onclick:()=>startBlitz(k,"samp")}),
        h("button",{class:"btn",disabled:st.seen>=st.N,text:"⚡ Blitz"+(st.seen&&st.seen<st.N?" ("+fmt(st.N-st.seen)+" restantes)":""),onclick:()=>startBlitz(k,"sweep")})))); });
}
function catToQueue(k,i,a){
  const it=catItems(k)[i], l=CAT[k].lang; const st=a==="v"?"v":"u";
  let v; if(l==="ja") v={id:jaId(it.w),lang:"ja",w:it.w,r:it.r||it.w,m:it.m,mEn:true,src:st,lvl:it.lvl,ex:null};
  else { const m=it.w.match(/^(der|die|das)\s+(.*)$/); v={id:deId(m?m[2]:it.w),lang:"de",w:m?m[2]:it.w,art:m?m[1]:"",m:it.m,mEn:true,src:st,lvl:it.lvl,ex:null}; }
  v.catKey=it.w; const e=exFor(l,it.w); if(e){ v.ex=e.ex; v.exEn=e.exEn; }
  if(!C[l].byId[v.id]){ addWord(l,Object.assign({},v)); S.extraWords=(S.extraWords||[]).concat([v]); S.order[l].push(v.id); JA_INDEX=null; }
}
/* ---- tela do Blitz ---- */
const BZ={};
function startBlitz(k,mode){
  const c=catState(k), items=catItems(k), fakes=CAT[k].fakes(), cfg=CAT[k];
  let q;
  if(mode==="samp"){ const idx=shuffle([...items.keys()].filter(i=>!c.ans[i])).slice(0,cfg.sample); q=shuffle(idx.map(i=>({t:"w",i})).concat(shuffle([...fakes.keys()]).slice(0,cfg.nfake).map(i=>({t:"p",i})))); }
  else { const rest=shuffle([...items.keys()].filter(i=>!c.ans[i])).map(i=>({t:"w",i})); let ps=shuffle([...fakes.keys()]); q=[]; rest.forEach((it,n)=>{ q.push(it); if(n%12===11&&ps.length) q.push({t:"p",i:ps.pop()}); }); }
  if(!q.length){ toast("Nada a avaliar aqui."); return; }
  Object.assign(BZ,{k,mode,q,qi:0,score:0,combo:0,n:0,cnt:{k:0,v:0,u:0},fakeHit:0,fakeOk:0,left:mode==="sweep"?60000:null,running:false,paused:false,busy:false,l:cfg.lang});
  document.body.classList.add("bz-on"); document.body.classList.toggle("plain",!S.settings.blitzTheme);
  const m=$("#main"); m.innerHTML="";
  m.append(h("div",{id:"blitz",style:"display:block"},
    h("div",{class:"bhud"},h("button",{class:"btn small",text:"✕",onclick:()=>bzEnd(false)}),h("span",{class:"bscore",id:"bzScore",text:"0 pts"}),h("span",{class:"bcombo",id:"bzCombo"}),h("button",{class:"btn small",id:"bzSnd",text:S.settings.autoAudio?"🔊":"🔇",onclick:e=>{ S.settings.autoAudio=!S.settings.autoAudio; e.target.textContent=S.settings.autoAudio?"🔊":"🔇"; save(); }})),
    mode==="sweep"?h("div",{class:"btime"},h("i",{id:"bzTime",style:"width:100%"})):h("div",{class:"small",style:"color:#fff;margin-bottom:8px",text:"Amostra: sem relógio. Responda com calma."}),
    h("div",{id:"bzPlay"},h("div",{class:"stage",id:"bzStage"},h("div",{class:"swc",id:"bzCard"},h("span",{class:"hint hu",text:"NÃO SEI"}),h("span",{class:"hint hv",text:"VAGO"}),h("span",{class:"hint hk",text:"SEI"}),h("span",{id:"bzWord"})),h("div",{class:"bmc",id:"bzMC"})),
      h("div",{class:"bans"},h("button",{class:"bu",text:"👈 Não sei",onclick:()=>bzAnswer("u")}),h("button",{class:"bv",text:"👆 Vago",onclick:()=>bzAnswer("v")}),h("button",{class:"bk",text:"Sei 👉",onclick:()=>bzAnswer("k")})),
      h("div",{class:"blast",id:"bzLast",text:mode==="sweep"?"O tempo começa no primeiro gesto.":"Só ✅ se souber o significado antes de pensar nos kanji separados."}),h("div",{class:"blast tiny",id:"bzProg"})),
    h("div",{id:"bzRes",class:"card stack",hidden:true})));
  skyStart(); bzWire(); bzShow(); bzRender();
}
const bzMult=()=>Math.min(5,1+Math.floor(BZ.combo/8));
function bzText(it){ return it.t==="w"?catItems(BZ.k)[it.i].w:CAT[BZ.k].fakes()[it.i]; }
function bzShow(){ if(!$("#bzWord")){ BZ.running=false; return; } const it=BZ.q[BZ.qi]; if(!it){ bzEnd(true); return; } const t=bzText(it), card=$("#bzCard");
  $("#bzWord").textContent=t; card.style.fontSize=t.length>10?"30px":t.length>6?"38px":t.length>4?"46px":"54px";
  card.style.transition="none"; card.style.transform="none"; card.style.opacity=1; card.querySelectorAll(".hint").forEach(x=>x.style.opacity=0);
  if(S.settings.autoAudio){ const w=it.t==="w"?catItems(BZ.k)[it.i]:null; speak(w&&w.r?w.r:t,BZ.l,{rate:1.6}); } }
function bzRender(){ if(!$("#bzScore")){ BZ.running=false; return; } const st=catStats(BZ.k); $("#bzScore").textContent=BZ.score.toLocaleString("pt-BR")+" pts"; $("#bzCombo").textContent=BZ.combo>=3?"🔥 "+BZ.combo+" · ×"+bzMult():"";
  const tm=$("#bzTime"); if(tm) tm.style.width=(100*BZ.left/60000)+"%"; $("#bzProg").textContent=CAT[BZ.k].title+": "+fmt(st.seen)+" / "+fmt(st.N)+" · nesta rodada: "+BZ.n; }
function bzTick(){ if(!BZ.running||!$("#bzScore")) return; const now=performance.now(); if(!BZ.paused&&BZ.left!=null){ BZ.left-=now-BZ.t0; if(BZ.left<=0){ BZ.left=0; bzRender(); bzEnd(false); return; } } BZ.t0=now; bzRender(); requestAnimationFrame(bzTick); }
function bzStartClock(){ if(BZ.running) return; BZ.running=true; BZ.t0=performance.now(); requestAnimationFrame(bzTick); }
function pop(t,c){ const p=h("div",{class:"pop",style:"color:"+c,text:t}); $("#bzStage").append(p); setTimeout(()=>p.remove(),700); }
const ONO={good:["キラッ!","ドン!","バーン!"],level:["連撃!!","すごい!!","無双!!"],fake:["ガーン!","ドカーン!"]};
function ono(kind){ if(!S.settings.blitzTheme) return; const o=h("div",{class:"ono",text:pick(ONO[kind]),style:`left:${10+Math.random()*40}%;top:${5+Math.random()*45}%;--r:${Math.round(Math.random()*30-15)}deg;${kind==="fake"?"color:#ff4f6d":""}`}); $("#bzStage").append(o); setTimeout(()=>o.remove(),800); }
function bzBreak(){ if(BZ.combo>=3) try{ navigator.vibrate&&navigator.vibrate(120); }catch(e){} BZ.combo=0; const s=$("#bzStage"); s.animate([{transform:"translateX(-8px)"},{transform:"translateX(7px)"},{transform:"none"}],{duration:280}); }
function bzAnswer(a){
  if(BZ.busy) return; const it=BZ.q[BZ.qi]; if(!it) return; bzStartClock(); BZ.busy=true;
  const c=catState(BZ.k), card=$("#bzCard"); const dx=a==="k"?420:a==="u"?-420:0, dy=a==="v"?-420:0;
  card.style.transition="transform .18s ease-out,opacity .18s"; card.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/20}deg)`; card.style.opacity=0;
  BZ.n++;
  if(it.t==="p"){ c.ps[it.i]=a; const f=CAT[BZ.k].fakes()[it.i];
    if(a==="k"){ BZ.fakeHit++; BZ.score=Math.max(0,BZ.score-50); bzBreak(); ono("fake"); pop("−50","#ff4f6d"); $("#bzLast").textContent="💥 "+f+" era FALSA"+(BZ.l==="ja"?" (a real é "+[...f].reverse().join("")+")":""); }
    else { BZ.fakeOk++; BZ.combo++; const g=25*bzMult(); BZ.score+=g; ono("good"); pop("+"+g+" 🕵️","#7dffb3"); $("#bzLast").textContent="🕵️ Pegou! "+f+" era falsa."; }
    save(); return setTimeout(bzNext,190); }
  const w=catItems(BZ.k)[it.i]; c.ans[it.i]=a; BZ.cnt[a]++; if(a!=="k") catToQueue(BZ.k,it.i,a); save();
  const m0=bzMult(); BZ.combo++; const g=10*bzMult(); BZ.score+=g; pop("+"+g,a==="k"?"#7dffb3":a==="v"?"#ffe14d":"#ff8fa8");
  if(bzMult()>m0) ono("level"); else if(BZ.combo%5===0) ono("good");
  $("#bzLast").textContent=w.w+(w.r&&w.r!==w.w?" 【"+w.r+"】":"")+" — "+w.m;
  if(a==="k"&&Math.random()<1/3) return setTimeout(()=>bzMC(it,w),190);
  setTimeout(bzNext,190);
}
function bzNext(){ BZ.qi++; BZ.busy=false; bzShow(); bzRender(); }
function bzMC(it,w){
  BZ.paused=true; const items=catItems(BZ.k); const opts=[w.m]; let g=0; while(opts.length<4&&g++<200){ const m=pick(items).m; if(!opts.includes(m)) opts.push(m); }
  const box=$("#bzMC"); box.innerHTML=""; box.style.display="flex"; const sh=shuffle(opts);
  const tb=h("div",{class:"timerline"},h("i")); box.append(h("b",{style:"text-align:center;color:#c2477f",text:"⚡ Checagem surpresa"}),h("div",{style:"text-align:center;font-family:var(--display);font-size:32px;font-weight:800",text:w.w}),tb);
  let done=false; const t0=performance.now();
  const fin=ok=>{ if(done) return; done=true; box.style.display="none"; BZ.paused=false; BZ.t0=performance.now(); const c=catState(BZ.k); c.chk[it.i]=ok?1:0;
    if(ok){ const b=30*bzMult(); BZ.score+=b; pop("+"+b+" ✔","#7dffb3"); } else { c.ans[it.i]="v"; BZ.cnt.k--; BZ.cnt.v++; catToQueue(BZ.k,it.i,"v"); BZ.score=Math.max(0,BZ.score-20); bzBreak(); pop("−20","#ff4f6d"); $("#bzLast").textContent="✘ "+w.w+" = "+w.m+" → 🟡"; }
    save(); bzNext(); };
  sh.forEach((o,n)=>box.append(h("button",{text:(n+1)+". "+o,onclick:()=>fin(o===w.m)})));
  const bar=()=>{ if(done) return; const r=1-(performance.now()-t0)/4000; tb.firstChild.style.width=Math.max(0,r*100)+"%"; if(r<=0) fin(false); else requestAnimationFrame(bar); }; requestAnimationFrame(bar);
}
function bzEnd(finished){
  BZ.running=false; BZ.busy=true; stopAudio(); const c=catState(BZ.k), st=catStats(BZ.k);
  if(BZ.mode==="samp"&&(finished||BZ.qi>=BZ.q.length)){ c.sampDone=true; }
  c.est=st.rate; const rec=BZ.score>(c.best||0), recW=BZ.n>(c.bestW||0); if(rec) c.best=BZ.score; if(recW) c.bestW=BZ.n;
  if(BZ.l==="de") updateDeLevel();
  if(BZ.n>0) addDay(BZ.l,{xp:Math.min(60,Math.round(BZ.score/40))});
  save(); $("#bzPlay").hidden=true; $(".btime")&&($(".btime").hidden=true);
  const r=$("#bzRes"); r.hidden=false; r.style.cssText="background:#fffdf7;color:#1b1236;border:4px solid #1b1236;box-shadow:8px 8px 0 #1b1236";
  r.append(h("div",{style:"font-family:var(--display);font-weight:900;font-size:28px;color:#ff4fa0;font-style:italic",text:finished?"クリア!! 🏁":"RESULT ⚡"}),
    h("div",{style:"font-size:36px;font-weight:800",text:BZ.score.toLocaleString("pt-BR")+" pts "+(rec?"🏆":"")}),
    h("div",{text:BZ.n+" palavras · ✅ "+BZ.cnt.k+" · 🟡 "+BZ.cnt.v+" · ❌ "+BZ.cnt.u}),
    h("div",{class:"small",text:"🕵️ falsas pegas: "+BZ.fakeOk+" · 💥 caiu em falsas: "+BZ.fakeHit}),
    h("div",{class:"small",text:CAT[BZ.k].title+": "+fmt(st.seen)+" / "+fmt(st.N)+" · estimativa ~"+Math.round((st.rate||0)*100)+"%"}),
    BZ.l==="de"?h("div",{class:"small",text:"Alemão: nível de vocabulário agora "+S.skills.de.voc+"/10 (atualiza a cada rodada)."}):null,
    h("div",{class:"row"},BZ.mode==="sweep"&&st.seen<st.N?h("button",{class:"btn primary",text:"⚡ Mais uma rodada",onclick:()=>startBlitz(BZ.k,"sweep")}):null,h("button",{class:"btn",text:"Voltar",onclick:bzExit})));
}
function bzExit(){ document.body.classList.remove("bz-on","plain"); SKY.on=false; TAB="praticar"; render(); }
function bzWire(){
  const card=$("#bzCard"); let sx=0,sy=0,drag=false;
  card.addEventListener("pointerdown",e=>{ if(BZ.busy) return; drag=true; sx=e.clientX; sy=e.clientY; card.style.transition="none"; try{card.setPointerCapture(e.pointerId);}catch(_){} });
  card.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-sx, dy=e.clientY-sy; card.style.transform=`translate(${dx}px,${Math.min(0,dy)}px) rotate(${dx/18}deg)`;
    const [hu,hv,hk]=card.querySelectorAll(".hint"); hk.style.opacity=Math.max(0,Math.min(1,dx/90)); hu.style.opacity=Math.max(0,Math.min(1,-dx/90)); hv.style.opacity=Math.abs(dx)<60?Math.max(0,Math.min(1,-dy/90)):0; });
  const up=e=>{ if(!drag) return; drag=false; const dx=e.clientX-sx, dy=e.clientY-sy;
    if(dy<-80&&Math.abs(dx)<70) bzAnswer("v"); else if(dx>80) bzAnswer("k"); else if(dx<-80) bzAnswer("u"); else { card.style.transition="transform .15s"; card.style.transform="none"; card.querySelectorAll(".hint").forEach(x=>x.style.opacity=0); } };
  card.addEventListener("pointerup",up); card.addEventListener("pointercancel",up);
}
document.addEventListener("keydown",e=>{ if(!document.body.classList.contains("bz-on")||BZ.busy) return;
  if($("#bzMC").style.display==="flex"){ const n=Number(e.key); if(n>=1&&n<=4){ const b=$$("#bzMC button")[n-1]; b&&b.click(); } return; }
  if(e.key==="ArrowRight") bzAnswer("k"); else if(e.key==="ArrowLeft") bzAnswer("u"); else if(e.key==="ArrowUp") bzAnswer("v"); });
/* céu com pétalas */
const SKY={c:null,x:null,p:[],s:[],on:false};
function skyStart(){ if(!S.settings.blitzTheme) return; SKY.c=$("#bzSky"); try{ SKY.x=SKY.c.getContext("2d"); }catch(e){} if(!SKY.x) return;
  const rs=()=>{ const r=devicePixelRatio||1; SKY.c.width=innerWidth*r; SKY.c.height=innerHeight*r; SKY.x.setTransform(r,0,0,r,0,0); }; rs(); addEventListener("resize",rs);
  const petal=rand=>({x:Math.random()*innerWidth,y:rand?Math.random()*innerHeight:-20,s:6+Math.random()*7,vy:.5+Math.random(),vx:.3+Math.random()*.8,a:Math.random()*6,va:(Math.random()-.5)*.06,w:Math.random()*6});
  SKY.p=Array.from({length:24},()=>petal(true)); SKY.s=Array.from({length:36},()=>({x:Math.random(),y:Math.random()*.5,r:Math.random()*1.4+.3,t:Math.random()*6}));
  SKY.petal=petal; if(!SKY.on){ SKY.on=true; requestAnimationFrame(skyLoop); } }
function skyLoop(){ if(!SKY.on) return; const x=SKY.x,W=innerWidth,H=innerHeight; x.clearRect(0,0,W,H); const boost=1+Math.min(4,(BZ.combo||0)/8);
  for(const s of SKY.s){ s.t+=.03; x.globalAlpha=.4+.4*Math.sin(s.t); x.fillStyle="#fff"; x.beginPath(); x.arc(s.x*W,s.y*H,s.r,0,7); x.fill(); }
  x.globalAlpha=.85; for(const p of SKY.p){ p.w+=.03; p.y+=p.vy*boost; p.x+=(p.vx+Math.sin(p.w)*.6)*boost; p.a+=p.va; if(p.y>H+20||p.x>W+20) Object.assign(p,SKY.petal(false));
    x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.scale(1,.6+.4*Math.abs(Math.sin(p.w))); x.fillStyle="#ffc4dd"; x.beginPath(); x.moveTo(0,-p.s); x.quadraticCurveTo(p.s,-p.s*.2,0,p.s); x.quadraticCurveTo(-p.s,-p.s*.2,0,-p.s); x.fill(); x.restore(); }
  x.globalAlpha=1; requestAnimationFrame(skyLoop); }
