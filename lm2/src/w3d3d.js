/* ===================== Mundo 3D de verdade (three.js + modelos Kenney CC0) =====================
   Carrega só quando você abre um ambiente (vendor/w3d-engine.js + modelos/…). Sem WebGL ou se algo falhar,
   volta para o diorama simples. Os objetos continuam sendo botões (escondidos) com as mesmas classes
   (sel / hint / bad / .lab): o jogo não muda, o 3D só "assiste" a esses botões e anima. */
let W3E=null;
const w3dEngine=()=>W3E||(W3E=import("./vendor/w3d-engine.js"));
const W3_GLB={};
function w3dTemWebGL(){ try{ const c=document.createElement("canvas"); return !!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl"))); }catch(e){ return false; } }
function w3dPode3D(env){ return typeof W3D_3D!=="undefined"&&W3D_3D[env.id]&&!S.settings.w3dSimples&&/^https?:$/.test(location.protocol)&&w3dTemWebGL(); }

/* textura do chão desenhada em canvas */
function w3dChaoTex(T,estilo){ const c=document.createElement("canvas"); c.width=c.height=256; const g=c.getContext("2d");
  const P={madeira:["#B9875A","#A9774C"],azulejo:["#E9EEF0","#D3DCE0"],piso:["#E4E1DA","#D2CEC4"],grama:["#7FB65A","#73A852"],asfalto:["#5D6166","#55595E"],plataforma:["#B8B4AC","#ABA79F"]}[estilo]||["#ccc","#bbb"];
  g.fillStyle=P[0]; g.fillRect(0,0,256,256);
  if(estilo==="madeira"){ for(let i=0;i<8;i++){ g.fillStyle=i%2?P[1]:P[0]; g.fillRect(0,i*32,256,32); g.fillStyle="rgba(0,0,0,.12)"; g.fillRect(0,i*32,256,2); g.fillRect((i*97)%256,i*32,2,32); } }
  else if(estilo==="grama"){ for(let i=0;i<900;i++){ g.fillStyle=Math.random()<.5?P[1]:"#8CC466"; g.fillRect(Math.random()*256,Math.random()*256,2,3); } }
  else if(estilo==="asfalto"){ for(let i=0;i<1400;i++){ g.fillStyle=Math.random()<.5?"#666a70":"#4f5358"; g.fillRect(Math.random()*256,Math.random()*256,2,2); } }
  else { g.strokeStyle="rgba(0,0,0,.13)"; g.lineWidth=2; for(let i=0;i<=256;i+=64){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,256); g.stroke(); g.beginPath(); g.moveTo(0,i); g.lineTo(256,i); g.stroke(); } }
  const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; t.colorSpace=T.SRGBColorSpace; return t; }
function w3dEmojiTex(T,emo,fundo){ const c=document.createElement("canvas"); c.width=c.height=256; const g=c.getContext("2d");
  if(fundo){ g.fillStyle=fundo; g.beginPath(); g.roundRect?g.roundRect(8,8,240,240,28):g.rect(8,8,240,240); g.fill(); }
  g.font="190px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(emo,128,140);
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return t; }
async function w3dGLB(T,m){ if(!W3_GLB[m]) W3_GLB[m]=new Promise((ok,err)=>new T.GLTFLoader().load("modelos/"+m+".glb",g=>ok(g),undefined,err)); return W3_GLB[m]; }
function w3dNorm(T,obj,tam){ const b=new T.Box3().setFromObject(obj), s=b.getSize(new T.Vector3()); const k=tam/Math.max(s.x,s.y,s.z,1e-3); obj.scale.multiplyScalar(k);
  const b2=new T.Box3().setFromObject(obj), c=b2.getCenter(new T.Vector3()); obj.position.x-=c.x; obj.position.z-=c.z; obj.position.y-=b2.min.y; return obj; }
function w3dSombra(o){ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); }

/* objetos feitos em código */
function w3dProc(T,tipo,tam){ const g=new T.Group(), M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
  const box=(w,h,d,c,x,y,z)=>{ const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c)); m.position.set(x||0,y||0,z||0); g.add(m); return m; };
  if(tipo==="torii"){ const red="#D2322D"; box(.22,2.4,.22,red,-1,1.2,0); box(.22,2.4,.22,red,1,1.2,0); box(2.9,.2,.3,"#2A2A2A",0,2.5,0); box(2.6,.16,.22,red,0,2.32,0); box(2.3,.14,.16,red,0,1.9,0); box(.16,.42,.12,red,0,2.1,0); }
  else if(tipo==="chafariz"){ const c1=new T.Mesh(new T.CylinderGeometry(1,1.1,.4,28),M("#C9C4BA")); c1.position.y=.2; g.add(c1);
    const w=new T.Mesh(new T.CylinderGeometry(.9,.9,.05,28),M("#5AB4E6",{roughness:.15,metalness:.1})); w.position.y=.38; g.add(w);
    const p=new T.Mesh(new T.CylinderGeometry(.12,.16,.9,12),M("#C9C4BA")); p.position.y=.8; g.add(p);
    const t=new T.Mesh(new T.CylinderGeometry(.4,.3,.15,20),M("#C9C4BA")); t.position.y=1.25; g.add(t);
    const j=new T.Mesh(new T.ConeGeometry(.12,.5,10),M("#9ED8F7",{transparent:true,opacity:.8})); j.position.y=1.55; g.add(j); }
  else if(tipo==="quadro"){ box(3,1.4,.06,"#6B4A2B",0,.7,0); box(2.8,1.2,.04,"#24503E",0,.7,.03); box(.5,.05,.08,"#EEE",.9,.08,.06); }
  else if(tipo==="faixa"){ for(let i=-2;i<=2;i++) box(2.4,.02,.32,"#F2F2F2",0,.022,i*.58); }
  else if(tipo==="plataforma"){ box(12,.04,.36,"#F2C230",0,.02,0); }
  w3dSombra(g); return g; }

function w3dScene3D(env,onTap,onFail){
  const d3=W3D_3D[env.id], fora=d3.tipo==="out";
  const wrap=h("div",{class:"w3d w3d3"+(fora?" sky":""),style:`--wall:${env.wall};--floor:${env.floor};--acc:${env.acc}`});
  const lista=h("div",{class:"sr"}), labels=h("div",{class:"w3d-labels"}), carga=h("div",{class:"w3d-carga",text:"Montando o 3D…"});
  const els=env.objs.map((o,i)=>{ const b=h("button",{class:"w3d-obj","aria-label":o[4]},h("span",{class:"e",text:o[0]}),h("span",{class:"lab"})); b.addEventListener("click",()=>onTap(i,b)); lista.append(b); return b; });
  wrap.append(lista,labels,carga); wrap.els=els;
  let yaw=0.5, vel=0, zoom=1, dist0=fora?17:13.5, vivo=true;
  wrap.turn=d=>{ vel=d*0.012; };
  wrap.zoom=f=>{ zoom=Math.max(.6,Math.min(1.5,zoom*f)); };
  (async()=>{ try{
    const T=await w3dEngine();
    const W=wrap.clientWidth||400, H=wrap.clientHeight||420;
    const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"}); r.setPixelRatio(Math.min(2,devicePixelRatio||1)); r.setSize(W,H);
    r.shadowMap.enabled=true;  r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.05;
    const cena=new T.Scene(), cam=new T.PerspectiveCamera(38,W/H,.1,200);
    cena.add(new T.HemisphereLight(fora?"#EAF4FF":"#FFF6E8",fora?"#5B6B4A":"#4A4458",fora?1.5:1.35));
    const sol=new T.DirectionalLight("#FFFFFF",fora?2.4:1.9); sol.position.set(6,11,5); sol.castShadow=true; sol.shadow.mapSize.set(1024,1024);
    const sc=sol.shadow.camera; sc.left=sc.bottom=-9; sc.right=sc.top=9; sc.near=1; sc.far=40; sol.shadow.bias=-.0005; sol.shadow.normalBias=.02; cena.add(sol);
    const R=fora?6.5:4, tex=w3dChaoTex(T,d3.chao); tex.repeat.set(fora?6:4,fora?6:4);
    const chao=new T.Mesh(new T.BoxGeometry(2*R,.2,2*R),new T.MeshStandardMaterial({map:tex,roughness:.9})); chao.position.y=-.1; chao.receiveShadow=true; cena.add(chao);
    const paredes=[];
    if(!fora){ const pm=new T.MeshStandardMaterial({color:env.wall,roughness:.95}), rod=new T.MeshStandardMaterial({color:env.acc,roughness:.7});
      [[0,-R,0],[R,0,-Math.PI/2],[0,R,Math.PI],[-R,0,Math.PI/2]].forEach(([x,z,ry])=>{ const g=new T.Group(); g.position.set(x,0,z); g.rotation.y=ry;
        const p=new T.Mesh(new T.BoxGeometry(2*R,2.8,.16),pm); p.position.set(0,1.4,-.08); p.receiveShadow=true; g.add(p);
        const s=new T.Mesh(new T.BoxGeometry(2*R,.14,.04),rod); s.position.set(0,.07,.02); g.add(s); paredes.push(g); cena.add(g); }); }
    if(d3.trilho){ const pl=new T.Mesh(new T.BoxGeometry(2*R,.5,1.6),new T.MeshStandardMaterial({color:"#55524D",roughness:1})); pl.position.set(0,-.6,-R-.8); cena.add(pl);
      for(const z of [-R-.45,-R-1.15]){ const t=new T.Mesh(new T.BoxGeometry(2*R,.08,.08),new T.MeshStandardMaterial({color:"#9AA0A6",metalness:.6,roughness:.4})); t.position.set(0,-.31,z); cena.add(t); }
      for(let x=-R;x<=R;x+=.6){ const s=new T.Mesh(new T.BoxGeometry(.2,.05,1.2),new T.MeshStandardMaterial({color:"#6B4E33"})); s.position.set(x,-.34,-R-.8); s.receiveShadow=true; cena.add(s); } }
    if(d3.rua){ const rua=new T.Mesh(new T.BoxGeometry(2*R,.02,3),new T.MeshStandardMaterial({color:"#3E4247",roughness:.95})); rua.position.set(0,.011,0); rua.receiveShadow=true; cena.add(rua);
      for(let x=-R+.5;x<R;x+=1.4){ const l=new T.Mesh(new T.BoxGeometry(.7,.02,.1),new T.MeshStandardMaterial({color:"#F2D14B"})); l.position.set(x,.025,0); cena.add(l); } }
    if(env.id==="parque"){ const lago=new T.Mesh(new T.CylinderGeometry(1.5,1.5,.05,32),new T.MeshStandardMaterial({color:"#5AB4E6",roughness:.15})); lago.position.set(2.6,.02,2.4); cena.add(lago); }
    const carregar=async(m,tam,cor)=>{ const g=await w3dGLB(T,m); let pele=false; g.scene.traverse(x=>{ if(x.isSkinnedMesh) pele=true; }); const o=pele?T.skeletonClone(g.scene):g.scene.clone(true);
      if(cor) o.traverse(x=>{ if(x.isMesh&&x.material&&/leaf|leaves|foliage/i.test(x.material.name||"")){ x.material=x.material.clone(); x.material.color.set(cor); } });
      w3dSombra(o); w3dNorm(T,o,tam); const holder=new T.Group(); holder.add(o);
      if(g.animations&&g.animations.length){ const mx=new T.AnimationMixer(o); const cl=g.animations.find(a=>/idle/i.test(a.name))||g.animations[0]; mx.clipAction(cl).play(); holder.userData.mixer=mx; }
      return holder; };
    const emoji=(o,tam,parede)=>{ const t=w3dEmojiTex(T,o[0],parede?"rgba(255,255,255,.92)":null), g=new T.Group();
      if(parede){ const pl=new T.Mesh(new T.PlaneGeometry(tam,tam),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.8})); pl.position.y=tam/2; g.add(pl);
        const fr=new T.Mesh(new T.BoxGeometry(tam*1.08,tam*1.08,.04),new T.MeshStandardMaterial({color:env.acc})); fr.position.set(0,tam/2,-.03); g.add(fr); }
      else { const sp=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true})); sp.position.y=tam/2; sp.scale.set(tam,tam,1); g.add(sp);
        const sb=new T.Mesh(new T.CircleGeometry(tam*.32,20),new T.MeshBasicMaterial({color:"#000",transparent:true,opacity:.22,depthWrite:false})); sb.rotation.x=-Math.PI/2; sb.position.y=.01; g.add(sb); }
      return g; };
    // decoração
    const decor=async p=>{ try{ const o=await carregar(p[0],p[4]||1); o.position.set(p[1],0,p[2]); o.rotation.y=(p[3]||0)*Math.PI/180; cena.add(o); }catch(e){} };
    await Promise.all(d3.props.map(decor));
    // mesas para os objetos pequenos
    const specs=env.objs.map(o=>d3.objs[o[1]]||["emoji",.6,"f"]);
    const nT=specs.filter(s=>s[2]==="t").length, mesas=[];
    if(nT&&d3.mesa){ const pos=fora?[[0,1.2],[-2.2,1.2],[2.2,1.2]]:[[0,-.2],[-1.6,-.2],[1.6,-.2]];
      for(let k=0;k<Math.min(3,Math.ceil(nT/6));k++){ const m=await carregar(d3.mesa[0],d3.mesa[1]); m.position.set(pos[k][0],0,pos[k][1]); cena.add(m);
        const b=new T.Box3().setFromObject(m); mesas.push({b,usado:0}); } }
    const vagasMesa=[]; mesas.forEach(({b})=>{ const s=b.getSize(new T.Vector3()), nx=Math.max(1,Math.floor((s.x-.15)/.4)), nz=Math.max(1,Math.floor((s.z-.1)/.36));
      for(let iz=0;iz<nz;iz++) for(let ix=0;ix<nx;ix++) vagasMesa.push([b.min.x+(ix+.5)*s.x/nx,b.max.y,b.min.z+(iz+.5)*s.z/nz]); });
    // vagas na parede / no chão / no ar
    const ang0=.35; let nw=0,nh=0,nf=0,na=0,nt=0;
    const cntW=specs.filter(s=>s[2]==="w").length, cntH=specs.filter(s=>s[2]==="h").length, cntF=specs.filter(s=>s[2]==="f").length;
    const objs3=[];
    for(let i=0;i<env.objs.length;i++){ const o=env.objs[i], s=specs[i]; let g;
      try{ g=s[0]==="emoji"?emoji(o,s[1],s[2]==="h"&&!fora):s[0].startsWith("proc:")?w3dProc(T,s[0].slice(5),s[1]):await carregar(s[0],s[1],s[4]); }
      catch(e){ g=emoji(o,Math.min(1,s[1]),false); }
      let base=null; if(s[3]){ try{ base=await carregar(s[3][0],s[3][1]); }catch(e){} }
      const sz=new T.Box3().setFromObject(g).getSize(new T.Vector3());
      if(s[2]==="w"){ if(!fora){ const wall=[0,3,1,2][nw%4], k=Math.floor(nw/4), off=[-1.7,1.5,0,-2.8,2.8][k%5]; nw++;
          const dep=Math.max(sz.z,base?new T.Box3().setFromObject(base).getSize(new T.Vector3()).z:0);
          const d=R-dep/2-.18, P=[[off,-d,0],[d,off,-Math.PI/2],[-off,d,Math.PI],[-d,-off,Math.PI/2]][wall]; g.position.set(P[0],0,P[1]); g.rotation.y=P[2]; g.userData.parede=wall; }
        else { const a=ang0+Math.PI*2*nw/Math.max(1,cntW)+.3, rr=R-1.3; nw++; g.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr); g.rotation.y=Math.atan2(-g.position.x,-g.position.z); } }
      else if(s[2]==="h"){ if(!fora){ const wall=[0,3,1,2][nh%4], k=Math.floor(nh/4), off=[.2,-2.6,2.6][k%3]; nh++; const d=R-.03,
          P=[[off,-d,0],[d,off,-Math.PI/2],[-off,d,Math.PI],[-d,-off,Math.PI/2]][wall]; g.position.set(P[0],s[0]==="proc:quadro"?1.0:1.55,P[1]); g.rotation.y=P[2]; g.userData.parede=wall; }
        else { const a=ang0+Math.PI*2*nh/Math.max(1,cntH)+1.1, rr=R-2.6; nh++; const poste=new T.Mesh(new T.CylinderGeometry(.05,.05,1.6,8),new T.MeshStandardMaterial({color:"#6A6F75"}));
          poste.position.y=.8; poste.castShadow=true; const g2=new T.Group(); g2.add(poste); g.position.y=1.5; g2.add(g); g=g2; g.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr); g.rotation.y=Math.atan2(-g.position.x,-g.position.z); } }
      else if(s[2]==="t"&&vagasMesa.length){ const v=vagasMesa[nt%vagasMesa.length]; nt++; g.position.set(v[0],v[1],v[2]); g.rotation.y=Math.random()*.6-.3; }
      else if(s[2]==="a"){ const a=1.3+na*2.1; na++; g.position.set(Math.cos(a)*2.6,3.1+(na%2)*.6,Math.sin(a)*2.6); }
      else if(s[2]==="trem"){ g.position.set(0,-.3,-R-.8); g.rotation.y=Math.PI/2; }
      else if(s[2]==="x"){ g.position.set(env.id==="cidade"?1.8:0,0,env.id==="estacao"?-R+.2:0); }
      else { const a=ang0+Math.PI*2*nf/Math.max(1,cntF)+.15, rr=fora?(d3.rua?(nf%2?3.2:-3.2):3.0):2.75; nf++;
        if(d3.rua){ g.position.set(-R+1.2+(nf*2.1)%(2*R-2),0,rr); } else g.position.set(Math.cos(a)*rr,0,Math.sin(a)*rr);
        g.rotation.y=Math.atan2(-g.position.x,-g.position.z); }
      if(base){ const bb=new T.Box3().setFromObject(base); base.position.copy(g.position); base.rotation.y=g.rotation.y; cena.add(base); g.position.y+=bb.max.y-bb.min.y; g.userData.base=base; }
      if(g.userData.parede!==undefined){ const mats=[]; [g,g.userData.base].forEach(x=>x&&x.traverse(m=>{ if(m.isMesh||m.isSprite){ m.material=m.material.clone(); m.material.transparent=true; mats.push(m.material); } })); g.userData.mats=mats; }
      // área de toque maior que o objeto (fácil de acertar no celular)
      const bx=new T.Box3().setFromObject(g), bs=bx.getSize(new T.Vector3()), bc=bx.getCenter(new T.Vector3());
      const hit=new T.Mesh(new T.BoxGeometry(Math.max(.55,bs.x+.1),Math.max(.55,bs.y+.1),Math.max(.55,bs.z+.1)),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
      hit.position.copy(bc); hit.userData.i=i; cena.add(hit);
      g.userData.i=i; g.userData.y0=g.position.y; g.userData.topo=bx.max.y; cena.add(g);
      const anel=new T.Mesh(new T.TorusGeometry(Math.max(.35,Math.max(bs.x,bs.z)*.6),.04,8,40),new T.MeshBasicMaterial({color:"#FFD23F",transparent:true,opacity:0}));
      anel.rotation.x=Math.PI/2; anel.position.set(bc.x,bx.min.y+.03,bc.z); cena.add(anel);
      objs3.push({g,hit,anel,s0:g.scale.clone(),fx:null});
    }
    // espelha as classes dos botões no 3D
    const tl=performance.now(), efeito=(i,c,on)=>{ const ob=objs3[i]; if(!ob) return; ob.fx=on?{c,t:performance.now()}:(ob.fx&&ob.fx.c===c?null:ob.fx); };
    els.forEach((b,i)=>{ let antes=b.className; new MutationObserver(()=>{ const agora=b.className; ["sel","hint","bad"].forEach(c=>{ const a=antes.includes(c), n=agora.includes(c); if(a!==n) efeito(i,c,n); }); antes=agora; }).observe(b,{attributes:true,attributeFilter:["class"]}); });
    const labEls=els.map((b,i)=>{ const d=h("div",{class:"w3d-lab3"}); labels.append(d); return d; });
    // câmera, toque, giro
    const cv=r.domElement; cv.className="w3d-cv"; wrap.insertBefore(cv,lista); carga.remove();
    const ray=new T.Raycaster(), pt=new T.Vector2(); let drag=null, moveu=false;
    cv.addEventListener("pointerdown",e=>{ drag={x:e.clientX,y0:yaw,lx:e.clientX,id:e.pointerId}; moveu=false; vel=0; });
    cv.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x; if(!moveu&&Math.abs(dx)>7){ moveu=true; try{ cv.setPointerCapture(drag.id); }catch(er){} }
      if(moveu){ yaw=drag.y0-dx*.008; vel=-(e.clientX-drag.lx)*.008; drag.lx=e.clientX; } });
    cv.addEventListener("pointerup",e=>{ const d=drag; drag=null; if(!d||moveu) return;
      const rc=cv.getBoundingClientRect(); pt.set(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1); ray.setFromCamera(pt,cam);
      const hs=ray.intersectObjects(objs3.map(o=>o.hit),false); if(hs.length){ const i=hs[0].object.userData.i; els[i].click(); } });
    cv.addEventListener("pointercancel",()=>{ drag=null; });
    cv.addEventListener("wheel",e=>{ e.preventDefault(); wrap.zoom(e.deltaY>0?1.08:.93); },{passive:false});
    const ajusta=()=>{ const w=wrap.clientWidth||W, hh=wrap.clientHeight||H; r.setSize(w,hh); cam.aspect=w/hh; cam.updateProjectionMatrix(); };
    try{ new ResizeObserver(ajusta).observe(wrap); }catch(e){}
    let tAnt=performance.now(); const v3=new T.Vector3();
    const loop=()=>{ if(!vivo) return; if(!document.body.contains(wrap)){ vivo=false; r.dispose(); return; }
      const t=performance.now(), dt=Math.min(.05,(t-tAnt)/1000); tAnt=t;
      if(!drag){ yaw+=vel; vel*=.92; if(Math.abs(vel)<1e-4) vel=0; }
      const asp=cam.aspect, dist=dist0*zoom*Math.min(1.9,Math.max(1,1.05/asp));
      cam.position.set(Math.sin(yaw)*dist*Math.cos(.72),dist*Math.sin(.72)+.4,Math.cos(yaw)*dist*Math.cos(.72)); cam.lookAt(0,.7,0);
      paredes.forEach(p=>{ const n=new T.Vector3(-p.position.x,0,-p.position.z).normalize(); p.visible=n.dot(v3.copy(cam.position).sub(p.position))>0; });
      objs3.forEach(o=>{ const w=o.g.userData.parede; if(w===undefined||!paredes[w]) return; const alvo=paredes[w].visible?1:.22; const ms=o.g.userData.mats;
        if(ms&&Math.abs((o.g.userData.op||1)-alvo)>.01){ const op=(o.g.userData.op||1)+(alvo-(o.g.userData.op||1))*.2; o.g.userData.op=op; ms.forEach(m=>{ m.opacity=op; m.depthWrite=op>.9; }); } });
      objs3.forEach((o,i)=>{ const g=o.g; if(g.userData.mixer){ g.userData.mixer.update(dt); g.rotation.y=yaw; }   // personagens olham para você
        let sc=1, dy=0, shake=0, ring=0, cor="#FFD23F";
        if(o.fx){ const u=(t-o.fx.t)/1000;
          if(o.fx.c==="sel"){ const k=Math.min(1,u/.55); dy=Math.sin(k*Math.PI)*.35; sc=1+Math.sin(k*Math.PI)*.18; ring=Math.max(0,1-u/1.4); }
          if(o.fx.c==="hint"){ sc=1+.12*(1+Math.sin(u*7))/2; ring=.6+.4*Math.sin(u*7); }
          if(o.fx.c==="bad"){ shake=Math.sin(u*40)*Math.max(0,.12-u*.25); ring=Math.max(0,1-u/.5); cor="#E5484D"; } }
        g.scale.copy(o.s0).multiplyScalar(sc); g.position.y=g.userData.y0+dy; g.position.x+=shake-(g.userData.sh||0); g.userData.sh=shake;
        o.anel.material.opacity=ring; o.anel.material.color.set(cor);
        const lab=els[i].querySelector(".lab").textContent, d=labEls[i];
        if(lab){ v3.set(o.hit.position.x,g.userData.topo+.25+dy,o.hit.position.z).project(cam);
          if(v3.z<1){ d.textContent=lab; d.style.display="block"; d.style.transform=`translate(-50%,-100%) translate(${(v3.x+1)/2*cv.clientWidth}px,${(1-v3.y)/2*cv.clientHeight}px)`; } else d.style.display="none"; }
        else d.style.display="none"; });
      r.render(cena,cam); requestAnimationFrame(loop); };
    ajusta(); loop();
  }catch(e){ console.warn("Mundo 3D: voltando ao simples",e); vivo=false; if(onFail) onFail(); } })();
  return wrap;
}
