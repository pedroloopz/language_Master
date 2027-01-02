/* ===================== v4.1: backup automático num repositório PRIVADO do próprio usuário (GitHub) =====================
   A chave fica só neste aparelho (localStorage "lm2_nuvem"), nunca em S, no backup exportado ou no código.
   Recusa repositório público. Se outro aparelho gravou antes, junta os dois progressos em vez de sobrescrever. */
const NV={K:"lm2_nuvem",API:"https://api.github.com",ARQ:"progresso.json",sujo:false,rodando:false,ult:0};
const nvCfg=()=>{ try{ return JSON.parse(localStorage.getItem(NV.K)||"null"); }catch(e){ return null; } };
const nvPoe=c=>{ try{ c?localStorage.setItem(NV.K,JSON.stringify(c)):localStorage.removeItem(NV.K); }catch(e){} };
function nvB64(t){ const u=new TextEncoder().encode(t); let s=""; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); }
function nvTxt(b){ const s=atob(b.replace(/\s/g,"")), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return new TextDecoder().decode(u); }
async function nvReq(c,cam,o){ const r=await fetch(NV.API+cam,Object.assign({cache:"no-store"},o,{headers:{Authorization:"Bearer "+c.tok,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"}})); let j=null; try{ j=await r.json(); }catch(e){} return {s:r.status,j}; }
async function nvLe(c){ const r=await nvReq(c,"/repos/"+c.repo+"/contents/"+NV.ARQ); if(r.s===404) return {sha:null,o:null}; if(r.s!==200) throw nvErro(r.s); let b=r.j.content; if(!b){ const g=await nvReq(c,"/repos/"+c.repo+"/git/blobs/"+r.j.sha); if(g.s!==200) throw nvErro(g.s); b=g.j.content; } return {sha:r.j.sha,o:JSON.parse(nvTxt(b))}; }
function nvErro(s){ const e=new Error(s===401?"a chave venceu ou está errada":s===403?"a chave não tem permissão de escrita (Contents: Read and write)":s===404?"não achei o repositório com essa chave":"o GitHub respondeu "+s); e.s=s; return e; }

/* junta dois progressos sem perder nada: em cada palavra vale a revisão mais recente; dias e XP, o maior */
function juntaProgresso(a,b){
  const novo=(b.mod||0)>(a.mod||0), r=JSON.parse(JSON.stringify(novo?b:a)), o=novo?a:b; r.settings=a.settings; r.loads=a.loads;
  const uniao=(k,f)=>{ const x=r[k]=r[k]||[], tem=new Set(x.map(f)); (o[k]||[]).forEach(v=>{ if(!tem.has(f(v))) x.push(v); }); };
  r.items=r.items||{}; for(const id in o.items||{}){ const x=r.items[id], y=o.items[id]; if(!x){ r.items[id]=y; continue; } const mx=x.mnemo||y.mnemo, dx=x.ultRev||"", dy=y.ultRev||""; if(dy>dx||(dy===dx&&((y.ok||0)+(y.no||0))>((x.ok||0)+(x.no||0)))) r.items[id]=y; if(mx&&!r.items[id].mnemo) r.items[id].mnemo=mx; }
  r.order=r.order||{ja:[],de:[]}; ["ja","de"].forEach(l=>{ const t=new Set(r.order[l]=r.order[l]||[]); ((o.order||{})[l]||[]).forEach(id=>{ if(!t.has(id)) r.order[l].push(id); }); });
  uniao("extraWords",v=>v.id); uniao("packs",p=>p.id); uniao("errs",e=>[e.id,e.d,e.wrong].join("|"));
  const maior=(x,y)=>{ for(const k in y) if(x[k]==null||(typeof y[k]==="number"&&y[k]>x[k])) x[k]=y[k]; return x; };
  r.hist=r.hist||{}; for(const d in o.hist||{}){ const x=r.hist[d]=r.hist[d]||{}; for(const l in o.hist[d]) x[l]=x[l]?maior(x[l],o.hist[d][l]):o.hist[d][l]; }
  r.xp=Math.max(r.xp||0,o.xp||0); r.catalog=r.catalog||{}; for(const k in o.catalog||{}){ const x=r.catalog[k], y=o.catalog[k]; if(!x){ r.catalog[k]=y; continue; } ["ans","ps","chk"].forEach(c=>x[c]=Object.assign({},y[c],x[c])); if(y.sampDone) x.sampDone=true; if(x.est==null) x.est=y.est; x.best=Math.max(x.best||0,y.best||0); }
  if(o.ret){ r.ret=r.ret||{}; for(const d in o.ret){ const x=r.ret[d]=r.ret[d]||{}; for(const l in o.ret[d]) if(!x[l]||o.ret[d][l][0]>x[l][0]) x[l]=o.ret[d][l]; } }
  ["kHist","reteste","retCego"].forEach(k=>{ if(o[k]) r[k]=Object.assign({},o[k],r[k]); });
  ["testeMes","diario","simulados"].forEach(k=>{ if(!o[k]) return; r[k]=r[k]||{}; for(const l in o[k]){ const x=r[k][l]=r[k][l]||[], t=new Map(x.map(v=>[v.d,v])); o[k][l].forEach(v=>{ const w=t.get(v.d); if(!w) x.push(v); else if(k==="diario"&&(v.t||"").length>(w.t||"").length) w.t=v.t; }); x.sort((p,q)=>p.d<q.d?-1:1); } });
  if(o.rpg){ if(!r.rpg) r.rpg=o.rpg; else { const R=r.rpg, O=o.rpg; R.runs=R.runs||{}; for(const l in O.runs||{}){ const x=R.runs[l]=R.runs[l]||[], t=new Set(x.map(v=>JSON.stringify(v))); O.runs[l].forEach(v=>{ if(!t.has(JSON.stringify(v))) x.push(v); }); x.sort((p,q)=>p.d<q.d?1:-1); x.length=Math.min(60,x.length); }
      R.m=R.m||{}; for(const l in O.m||{}){ const x=R.m[l], y=O.m[l]; if(!x){ R.m[l]=y; continue; } const n=v=>(v.ciclo||0)*1e6+(v.cap||0)*1e4+(v.prog||0); if(n(y)>n(x)){ x.ciclo=y.ciclo; x.cap=y.cap; x.prog=y.prog; } x.trof=Math.max(x.trof||0,y.trof||0); x.luz=Math.max(x.luz||0,y.luz||0); x.visto=Object.assign({},y.visto,x.visto); if(y.g&&(!x.g||y.g[0]+y.g[1]>x.g[0]+x.g[1])) x.g=y.g; if(y.torre) x.torre=x.torre?{rec:Math.max(x.torre.rec,y.torre.rec),hist:(y.torre.hist.length>x.torre.hist.length?y:x).torre.hist}:y.torre; } R.ecoT=Math.max(R.ecoT||0,O.ecoT||0); if(O.forja){ R.forja=R.forja||{}; for(const k in O.forja) R.forja[k]=Math.max(R.forja[k]||0,O.forja[k]); } } }
  for(const k in o) if(r[k]===undefined) r[k]=o[k]; return r; }
function nvAplica(o){ S=migrate(juntaProgresso(S,o)); (S.extraWords||[]).forEach(v=>{ if(!C[v.lang].byId[v.id]) addWord(v.lang,Object.assign({},v)); }); applyExtra(); buildAudioIndexSeguro(); JA_INDEX=null; saveNow(); }
const buildAudioIndexSeguro=()=>{ const x=Object.assign({},AUDIO_TXT); buildAudioIndex(); Object.assign(AUDIO_TXT,x); };
async function nvSalva(forca){
  const c=nvCfg(); if(!c||NV.rodando||(!NV.sujo&&!forca)||navigator.onLine===false) return false; NV.rodando=true;
  try{ for(let t=0;t<3;t++){ NV.sujo=false; saveNow(); const body={message:"progresso "+TODAY(),content:nvB64(JSON.stringify(S))}; if(c.sha) body.sha=c.sha; const r=await nvReq(c,"/repos/"+c.repo+"/contents/"+NV.ARQ,{method:"PUT",body:JSON.stringify(body)});
      if(r.s===200||r.s===201){ c.sha=r.j.content.sha; c.ult=Date.now(); c.erro=null; NV.ult=Date.now(); nvPoe(c); S.lastBackup=TODAY(); nvPinta(); return true; }
      if(r.s===409||r.s===422){ const g=await nvLe(c); c.sha=g.sha; if(g.o&&g.o.items) nvAplica(g.o); continue; } throw nvErro(r.s); } throw new Error("outro aparelho gravou ao mesmo tempo"); }
  catch(e){ NV.sujo=true; c.erro=e.s?e.message:"sem conexão com o GitHub"; nvPoe(c); nvPinta(); return false; } finally{ NV.rodando=false; } }
async function nvLiga(repo,tok){ repo=repo.trim().replace(/^https?:\/\/github\.com\//,"").replace(/\.git$|\/$/g,""); if(!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error("escreva o repositório assim: usuario/nome"); const c={repo,tok:tok.trim()}; const r=await nvReq(c,"/repos/"+repo); if(r.s!==200) throw nvErro(r.s); if(!r.j.private) throw new Error("esse repositório é público. Crie um privado: o app só grava em repositório privado");
  const g=await nvLe(c); c.sha=g.sha; nvPoe(c); if(g.o&&g.o.items) nvAplica(g.o); if(!await nvSalva(true)){ const e=(nvCfg()||{}).erro; nvPoe(null); throw new Error(e||"não consegui gravar"); } }
async function nvAbre(){ const c=nvCfg(); if(!c) return; try{ const g=await nvLe(c); if(g.sha&&g.sha!==c.sha&&g.o&&g.o.items&&!P.running&&!RPG.on){ c.sha=g.sha; nvPoe(c); nvAplica(g.o); render(); toast("☁️ Progresso do outro aparelho juntado"); } /* no meio de um estudo o sha antigo fica: ao salvar, o GitHub acusa conflito e aí junta */
    if((S.mod||0)>(c.ult||0)){ NV.sujo=true; await nvSalva(); } /* v4.2: o que ficou sem subir quando o app foi fechado */ }catch(e){ c.erro=e.s?e.message:"sem conexão com o GitHub"; nvPoe(c); nvPinta(); } }
{ const _s=save; save=function(){ NV.sujo=true; S.mod=Date.now(); return _s.apply(this,arguments); }; }
setInterval(()=>{ if(NV.sujo&&Date.now()-NV.ult>300000) nvSalva(); },60000);
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&NV.sujo&&Date.now()-NV.ult>30000) nvSalva(); });
window.addEventListener("online",()=>nvSalva());
document.addEventListener("DOMContentLoaded",()=>setTimeout(nvAbre,1500));
function nvPinta(){ const e=$("#nvCard"); if(e) e.replaceWith(nuvemCard()); const a=$("#nvAviso"); if(a) a.replaceWith(nvAvisoBox()); }
function nuvemCard(){ const c=nvCfg(), box=h("div",{class:"card stack",id:"nvCard"},h("h3",{text:"☁️ Backup automático e privado"}));
  if(c){ const d=c.ult?new Date(c.ult):null; box.append(c.erro?h("div",{class:"warnbox small",text:"Não salvou: "+c.erro+(/chave/.test(c.erro)?". Toque em Desligar e ligue de novo com uma chave nova":"")+". Seu progresso continua no aparelho."}):h("p",{class:"small",text:"✓ Ligado em "+c.repo+(d?" · salvo "+brDate(ymd(d))+" às "+pad(d.getHours())+":"+pad(d.getMinutes()):"")}),
      h("p",{class:"tiny muted",text:"Salva sozinho a cada 5 minutos de estudo e quando você fecha o app. Em outro aparelho, ligue com o mesmo repositório: os dois progressos se juntam."}),
      h("div",{class:"row"},h("button",{class:"btn small",text:"Salvar agora",onclick:async()=>{ toast(await nvSalva(true)?"☁️ Salvo":"Não salvou"); }}),h("button",{class:"btn ghost small",text:"Desligar neste aparelho",onclick:()=>{ nvPoe(null); nvPinta(); toast("Chave apagada deste aparelho"); }}))); return box; }
  const rp=h("input",{type:"text",placeholder:"usuario/lm2-progresso",autocapitalize:"none",autocomplete:"off",spellcheck:"false"}), tk=h("input",{type:"password",placeholder:"github_pat_…",autocomplete:"off"}), av=h("div",{class:"small"}), a=(t,u)=>h("a",{class:"btn small",href:u,target:"_blank",rel:"noopener",text:t});
  const bt=h("button",{class:"btn primary",text:"Ligar",onclick:async()=>{ bt.disabled=true; av.textContent="Conferindo…"; try{ await nvLiga(rp.value,tk.value); tk.value=""; toast("☁️ Backup ligado"); nvPinta(); }catch(e){ av.textContent="Não deu: "+(e.s||!/fetch/i.test(e.message)?e.message:"sem conexão")+"."; bt.disabled=false; } }});
  box.append(h("p",{class:"small",text:"Hoje o seu progresso fica só neste aparelho. Ligue uma vez e ele passa a ser guardado num repositório que só você vê."}),
    h("div",{class:"small"},h("b",{text:"1. "}),"Crie o repositório privado (a página já abre preenchida; toque em Create repository). "),h("div",{class:"row"},a("Criar repositório","https://github.com/new?name=lm2-progresso&visibility=private&description=Backup+do+Language+Master")),
    h("div",{class:"small"},h("b",{text:"2. "}),"Crie a chave. Em Repository access, marque “Only select repositories” e escolha só o lm2-progresso. Depois, Generate token e copie. "),h("div",{class:"row"},a("Criar chave","https://github.com/settings/personal-access-tokens/new?name=Language+Master&description=Backup+do+progresso&expires_in=365&contents=write")),
    h("div",{class:"small"},h("b",{text:"3. "}),"Cole aqui embaixo. A chave fica só neste aparelho; não a mande para ninguém, nem para o Claude."),rp,tk,h("div",{class:"row"},bt),av); return box; }
