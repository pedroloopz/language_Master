/* ===================== Mundo 3D: ambientes para explorar e achar objetos (CSS 3D, sem biblioteca) =====================
   Cada objeto: [emoji, japonês, leitura, alemão com artigo, português, altura (0 chão · 1 mesa · 2 alto)] */
const W3D=[
 {id:"sala",ic:"🛋️",pt:"Sala de estar",ja:"リビング",de:"das Wohnzimmer",wall:"#E9D8BE",floor:"#B98A5A",acc:"#7A4E2D",objs:[
  ["🛋️","ソファ","そふぁ","das Sofa","sofá",0],["📺","テレビ","てれび","der Fernseher","televisão",1],["🪴","植木鉢","うえきばち","der Blumentopf","vaso de planta",0],
  ["🖼️","額縁","がくぶち","der Bilderrahmen","moldura",2],["🕰️","掛け時計","かけどけい","die Wanduhr","relógio de parede",2],["💡","照明","しょうめい","die Lampe","luminária",2],
  ["🪟","窓","まど","das Fenster","janela",2],["🚪","扉","とびら","die Tür","porta",1],["📚","本棚","ほんだな","das Bücherregal","estante de livros",1],
  ["🧸","ぬいぐるみ","ぬいぐるみ","das Kuscheltier","bicho de pelúcia",0],["🎮","ゲーム機","げーむき","die Spielkonsole","videogame",1],["🧺","洗濯かご","せんたくかご","der Wäschekorb","cesto de roupa",0],
  ["🔌","コンセント","こんせんと","die Steckdose","tomada",1],["📦","段ボール","だんぼーる","der Karton","caixa de papelão",0]]},
 {id:"cozinha",ic:"🍳",pt:"Cozinha",ja:"台所",de:"die Küche",wall:"#DCE9E4",floor:"#C9B79C",acc:"#2F6E5B",objs:[
  ["🍳","フライパン","ふらいぱん","die Pfanne","frigideira",1],["🔪","包丁","ほうちょう","das Küchenmesser","faca de cozinha",1],["🥢","箸","はし","die Essstäbchen","hashi (pauzinhos)",1],
  ["🍚","炊飯器","すいはんき","der Reiskocher","panela de arroz",1],["🧊","冷蔵庫","れいぞうこ","der Kühlschrank","geladeira",0],["🚰","蛇口","じゃぐち","der Wasserhahn","torneira",2],
  ["🫖","急須","きゅうす","die Teekanne","bule de chá",1],["🥣","お椀","おわん","die Schüssel","tigela",1],["🧂","塩","しお","das Salz","sal",1],
  ["🧽","スポンジ","すぽんじ","der Schwamm","esponja",1],["🗑️","ごみ箱","ごみばこ","der Mülleimer","lixeira",0],["🫙","調味料","ちょうみりょう","das Gewürz","tempero",2],
  ["🍱","弁当箱","べんとうばこ","die Brotdose","marmita",1]]},
 {id:"quarto",ic:"🛏️",pt:"Quarto e banheiro",ja:"寝室とお風呂",de:"das Schlafzimmer",wall:"#E4DCEF",floor:"#A99BB8",acc:"#5B4A7A",objs:[
  ["🛏️","ベッド","べっど","das Bett","cama",0],["⏰","目覚まし時計","めざましどけい","der Wecker","despertador",1],["👕","服","ふく","die Kleidung","roupa",1],
  ["🧦","靴下","くつした","die Socken","meias",0],["🪞","鏡","かがみ","der Spiegel","espelho",2],["🧥","上着","うわぎ","die Jacke","casaco",2],
  ["🪥","歯ブラシ","はぶらし","die Zahnbürste","escova de dentes",1],["🧴","シャンプー","しゃんぷー","das Shampoo","xampu",1],["🛁","お風呂","おふろ","die Badewanne","banheira",0],
  ["🧻","トイレットペーパー","といれっとぺーぱー","das Toilettenpapier","papel higiênico",1],["🧼","石鹸","せっけん","die Seife","sabonete",1],["🚿","シャワー","しゃわー","die Dusche","chuveiro",2],
  ["🪮","くし","くし","der Kamm","pente",1]]},
 {id:"estacao",ic:"🚉",pt:"Estação de trem",ja:"駅",de:"der Bahnhof",wall:"#D9E2EC",floor:"#9AA5B1",acc:"#2456A6",objs:[
  ["🚃","電車","でんしゃ","der Zug","trem",0],["🎫","切符","きっぷ","die Fahrkarte","bilhete",1],["🚉","ホーム","ほーむ","der Bahnsteig","plataforma",0],
  ["🕐","時刻表","じこくひょう","der Fahrplan","quadro de horários",2],["🗺️","路線図","ろせんず","der Liniennetzplan","mapa das linhas",2],["🧳","荷物","にもつ","das Gepäck","bagagem",0],
  ["🪑","ベンチ","べんち","die Bank","banco",0],["🧑‍💼","駅員","えきいん","der Bahnmitarbeiter","funcionário da estação",0],["📢","アナウンス","あなうんす","die Durchsage","anúncio",2],
  ["💴","運賃","うんちん","der Fahrpreis","tarifa",1],["⏳","遅延","ちえん","die Verspätung","atraso",2],["🏧","券売機","けんばいき","der Fahrkartenautomat","máquina de bilhetes",1],
  ["🚻","お手洗い","おてあらい","die Toilette","banheiro",2]]},
 {id:"loja",ic:"🏪",pt:"Konbini / mercado",ja:"コンビニ",de:"der Supermarkt",wall:"#FFF1DA",floor:"#D9C7A8",acc:"#BE3A22",objs:[
  ["🛒","カート","かーと","der Einkaufswagen","carrinho",0],["🧺","買い物かご","かいものかご","der Einkaufskorb","cesta de compras",0],["🧾","レシート","れしーと","der Kassenbon","recibo / cupom",1],
  ["💳","クレジットカード","くれじっとかーど","die Kreditkarte","cartão de crédito",1],["🪙","小銭","こぜに","das Kleingeld","trocado",1],["🥛","牛乳","ぎゅうにゅう","die Milch","leite",1],
  ["🍞","食パン","しょくぱん","das Brot","pão de forma",1],["🥚","卵","たまご","das Ei","ovo",1],["🍫","お菓子","おかし","die Süßigkeiten","doces",2],
  ["🧃","飲み物","のみもの","das Getränk","bebida",2],["🏷️","値札","ねふだ","das Preisschild","etiqueta de preço",2],["🛍️","レジ袋","れじぶくろ","die Plastiktüte","sacola",1],
  ["💁","店員","てんいん","der Verkäufer","atendente",0]]},
 {id:"escola",ic:"🏫",pt:"Sala de aula",ja:"教室",de:"das Klassenzimmer",wall:"#E8EEDC",floor:"#B7A47F",acc:"#3E6B2F",objs:[
  ["🧑‍🏫","先生","せんせい","der Lehrer","professor",0],["📝","宿題","しゅくだい","die Hausaufgabe","dever de casa",1],["✏️","鉛筆","えんぴつ","der Bleistift","lápis",1],
  ["📏","定規","じょうぎ","das Lineal","régua",1],["🧮","電卓","でんたく","der Taschenrechner","calculadora",1],["📓","ノート","のーと","das Heft","caderno",1],
  ["🎒","かばん","かばん","die Schultasche","mochila",0],["🪑","椅子","いす","der Stuhl","cadeira",0],["🗓️","時間割","じかんわり","der Stundenplan","horário das aulas",2],
  ["📋","出席簿","しゅっせきぼ","das Klassenbuch","diário de classe",1],["🖍️","チョーク","ちょーく","die Kreide","giz",2],["🟩","黒板","こくばん","die Tafel","quadro",2],
  ["🔔","チャイム","ちゃいむ","die Schulglocke","sinal da escola",2],["✂️","はさみ","はさみ","die Schere","tesoura",1]]},
 {id:"parque",ic:"🌳",pt:"Parque",ja:"公園",de:"der Park",wall:"#CFE8F7",floor:"#8DBF6A",acc:"#2F6E3B",sky:true,objs:[
  ["🌳","木","き","der Baum","árvore",0],["🌸","桜","さくら","die Kirschblüte","flor de cerejeira",2],["⛲","噴水","ふんすい","der Springbrunnen","chafariz",0],
  ["🛝","滑り台","すべりだい","die Rutsche","escorregador",0],["🐕","犬","いぬ","der Hund","cachorro",0],["🐦","鳥","とり","der Vogel","pássaro",2],
  ["🍂","落ち葉","おちば","das Laub","folhas caídas",0],["🪨","石","いし","der Stein","pedra",0],["🌷","花壇","かだん","das Blumenbeet","canteiro de flores",0],
  ["🚲","自転車","じてんしゃ","das Fahrrad","bicicleta",0],["☁️","雲","くも","die Wolke","nuvem",2],["🦆","アヒル","あひる","die Ente","pato",0],
  ["🎐","風鈴","ふうりん","das Windspiel","sino de vento",2]]},
 {id:"restaurante",ic:"🍜",pt:"Restaurante",ja:"レストラン",de:"das Restaurant",wall:"#F3E1D3",floor:"#8C5A3C",acc:"#9A3B1E",objs:[
  ["📖","メニュー","めにゅー","die Speisekarte","cardápio",1],["🍽️","皿","さら","der Teller","prato",1],["🥄","スプーン","すぷーん","der Löffel","colher",1],
  ["🍴","フォーク","ふぉーく","die Gabel","garfo",1],["🍷","グラス","ぐらす","das Glas","taça / copo",1],["🧾","お会計","おかいけい","die Rechnung","conta",1],
  ["💁","店員","てんいん","der Kellner","garçom",0],["🍜","ラーメン","らーめん","die Nudelsuppe","lámen",1],["🧻","おしぼり","おしぼり","das Erfrischungstuch","toalhinha úmida",1],
  ["🕯️","ろうそく","ろうそく","die Kerze","vela",2],["🍰","デザート","でざーと","der Nachtisch","sobremesa",1],["🌶️","唐辛子","とうがらし","die Chilischote","pimenta",2],
  ["🥤","ストロー","すとろー","der Strohhalm","canudo",1]]},
 {id:"clinica",ic:"🏥",pt:"Clínica",ja:"病院",de:"die Arztpraxis",wall:"#E6F1F2",floor:"#B9C9CC",acc:"#2C7A86",objs:[
  ["🧑‍⚕️","医者","いしゃ","der Arzt","médico",0],["👩‍⚕️","看護師","かんごし","die Krankenschwester","enfermeira",0],["💊","薬","くすり","das Medikament","remédio",1],
  ["💉","注射","ちゅうしゃ","die Spritze","injeção",1],["🌡️","体温計","たいおんけい","das Fieberthermometer","termômetro",1],["🩹","絆創膏","ばんそうこう","das Pflaster","curativo",1],
  ["🩺","聴診器","ちょうしんき","das Stethoskop","estetoscópio",1],["📄","処方箋","しょほうせん","das Rezept","receita médica",2],["🛏️","ベッド","べっど","das Krankenbett","maca / leito",0],
  ["🪪","保険証","ほけんしょう","die Versicherungskarte","carteirinha do plano",1],["😷","マスク","ますく","die Maske","máscara",2],["🩻","レントゲン","れんとげん","das Röntgenbild","raio-x",2],
  ["📅","予約","よやく","der Termin","horário marcado",2]]},
 {id:"escritorio",ic:"💼",pt:"Escritório",ja:"オフィス",de:"das Büro",wall:"#E3E6EA",floor:"#7D8794",acc:"#1E3654",objs:[
  ["💻","パソコン","ぱそこん","der Computer","computador",1],["🖨️","コピー機","こぴーき","der Drucker","impressora / copiadora",0],["📎","クリップ","くりっぷ","die Büroklammer","clipe",1],
  ["📁","書類","しょるい","die Unterlagen","documentos",1],["⏱️","締め切り","しめきり","die Frist","prazo",2],["☎️","電話","でんわ","das Telefon","telefone",1],
  ["🗂️","ファイル","ふぁいる","der Ordner","pasta",2],["✉️","封筒","ふうとう","der Briefumschlag","envelope",1],["🖊️","ボールペン","ぼーるぺん","der Kugelschreiber","caneta",1],
  ["🧑‍💼","上司","じょうし","der Vorgesetzte","chefe",0],["📇","名刺","めいし","die Visitenkarte","cartão de visita",1],["☕","休憩","きゅうけい","die Pause","intervalo",1],
  ["🔖","印鑑","いんかん","der Stempel","carimbo",1],["📊","売り上げ","うりあげ","der Umsatz","faturamento",2]]},
 {id:"cidade",ic:"🏙️",pt:"Rua e cidade",ja:"街",de:"die Stadt",wall:"#F7D9C4",floor:"#8E8E8E",acc:"#C8262C",sky:true,objs:[
  ["🚦","信号","しんごう","die Ampel","semáforo",2],["🚸","横断歩道","おうだんほどう","der Zebrastreifen","faixa de pedestres",0],["📮","ポスト","ぽすと","der Briefkasten","caixa de correio",0],
  ["🚏","バス停","ばすてい","die Bushaltestelle","ponto de ônibus",0],["🚕","タクシー","たくしー","das Taxi","táxi",0],["🏦","銀行","ぎんこう","die Bank","banco",1],
  ["🅿️","駐車場","ちゅうしゃじょう","der Parkplatz","estacionamento",0],["🚧","工事","こうじ","die Baustelle","obra",0],["⛩️","神社","じんじゃ","der Schrein","santuário",1],
  ["🏯","城","しろ","die Burg","castelo",2],["🏛️","市役所","しやくしょ","das Rathaus","prefeitura",1],["⚕️","薬局","やっきょく","die Apotheke","farmácia",1],
  ["🗼","タワー","たわー","der Turm","torre",2]]}
];
/* ---- palavra do objeto no app (entra na revisão como qualquer outra) ---- */
function w3dWord(l,o){
  if(l==="ja"){ const id=jaId(o[1]); return C.ja.byId[id]||{id,lang:"ja",w:o[1],r:o[2],m:o[4],mEn:false,src:"3d",lvl:"3D",ex:null}; }
  const m=o[3].match(/^(der|die|das)\s+(.*)$/); const id=deId(m[2]); return C.de.byId[id]||{id,lang:"de",w:m[2],art:m[1],m:o[4],mEn:false,src:"3d",lvl:"3D",ex:null};
}
function w3dToReview(l,o){ const v=w3dWord(l,o);
  if(!C[l].byId[v.id]){ addWord(l,Object.assign({},v)); S.extraWords=(S.extraWords||[]).concat([v]); S.order[l].push(v.id); JA_INDEX=null; }
  const w=C[l].byId[v.id]; if(!(S.items[w.id]&&S.items[w.id].st>0)) introduce(w,1); return w; }
const w3dState=id=>{ S.w3d=S.w3d||{}; return S.w3d[id]||(S.w3d[id]={best:0,seen:{},hits:{}}); };
const w3dLabel=(l,o)=>l==="ja"?o[1]:o[3];
const w3dSay=(l,o)=>l==="ja"?o[2]:o[3];

/* ---- cena 3D: diorama girável (arraste, setas ou ⟲ ⟳) ---- */
function w3dScene(env,onTap){
  const wrap=h("div",{class:"w3d"+(env.sky?" sky":""),style:`--wall:${env.wall};--floor:${env.floor};--acc:${env.acc}`});
  const cam=h("div",{class:"w3d-cam"}); const room=h("div",{class:"w3d-room"});
  room.append(h("div",{class:"w3d-floor"}));
  if(!env.sky) for(let i=0;i<4;i++) room.append(h("div",{class:"w3d-wall",style:`transform:rotateY(${i*90}deg) translateZ(-300px)`},h("i",{class:"w3d-win"})));
  else for(let i=0;i<4;i++) room.append(h("div",{class:"w3d-wall far",style:`transform:rotateY(${i*90}deg) translateZ(-300px)`}));
  const els=[]; const n=env.objs.length;
  env.objs.forEach((o,i)=>{ const a=i*2.39996+0.6, rad=o[5]===2?250:(i%2?120:205), x=Math.round(Math.cos(a)*rad), z=Math.round(Math.sin(a)*rad), y=o[5]===2?-170:o[5]===1?-70:0;
    const el=h("button",{class:"w3d-obj l"+o[5],"aria-label":o[4],style:`--x:${x}px;--y:${y}px;--z:${z}px`},h("span",{class:"e",text:o[0]}),h("span",{class:"lab"}));
    el.addEventListener("click",e=>{ if(wrap.dragged) return; onTap(i,el); }); els.push(el); room.append(el); });
  cam.append(room); wrap.append(cam);
  let yaw=20, vel=0, drag=null, raf=0;
  const set=()=>{ wrap.style.setProperty("--yaw",yaw+"deg"); };
  const spin=()=>{ if(Math.abs(vel)<.05){ raf=0; return; } yaw+=vel; vel*=.93; set(); raf=requestAnimationFrame(spin); };
  wrap.addEventListener("pointerdown",e=>{ drag={x:e.clientX,y0:yaw,lx:e.clientX,id:e.pointerId}; wrap.dragged=false; vel=0; });
  wrap.addEventListener("pointermove",e=>{ if(!drag) return; const dx=e.clientX-drag.x;
    if(!wrap.dragged&&Math.abs(dx)>6){ wrap.dragged=true; try{ wrap.setPointerCapture(drag.id); }catch(er){} }
    if(!wrap.dragged) return; yaw=drag.y0+dx*.45; vel=(e.clientX-drag.lx)*.45; drag.lx=e.clientX; set(); });
  const up=()=>{ if(!drag) return; drag=null; if(wrap.dragged&&!raf) raf=requestAnimationFrame(spin); setTimeout(()=>wrap.dragged=false,30); };
  wrap.addEventListener("pointerup",up); wrap.addEventListener("pointercancel",up);
  wrap.addEventListener("wheel",e=>{ e.preventDefault(); yaw+=e.deltaY*.15; set(); },{passive:false});
  wrap.turn=d=>{ vel=d; if(!raf) raf=requestAnimationFrame(spin); };
  const fit=()=>{ const w=wrap.clientWidth||400; wrap.style.setProperty("--sc",Math.max(.5,Math.min(1.15,w/560)).toFixed(3)); };
  requestAnimationFrame(fit); try{ new ResizeObserver(fit).observe(wrap); }catch(e){}
  set(); wrap.els=els; return wrap;
}
function w3dKeys(e){ const sc=$(".w3d"); if(!sc||!TAB) return; if(e.key==="ArrowLeft"){ sc.turn(-4); e.preventDefault(); } if(e.key==="ArrowRight"){ sc.turn(4); e.preventDefault(); } }
document.addEventListener("keydown",w3dKeys);

/* ---- menu dos ambientes ---- */
function mundo3d(box){ const l=L();
  box.append(h("div",{class:"card stack"},h("h3",{text:"Mundo 3D 🏯"}),
    h("p",{class:"small",text:"Gire o ambiente (arraste, ou ← → no DeX). 🔍 Explorar: toque nos objetos para ouvir e ler. 🎯 Achar: o app pede uma palavra e você acha o objeto antes do tempo acabar — lendo (👀) ou só ouvindo (👂)."+(l==="de"?" No alemão, depois de achar, escolha o artigo (der/die/das).":"")+" 🔗 Ação: o app mostra o que se faz com um objeto (電車に乗る / in den Zug einsteigen) e você acha qual é. O que você errar vai para a revisão."})));
  const grid=h("div",{class:"stats",style:"grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"});
  W3D.forEach(env=>{ const st=w3dState(env.id), seen=Object.keys(st.seen).filter(k=>k.startsWith(l+":")).length;
    grid.append(h("button",{class:"card w3d-card",style:`--acc:${env.acc};--wall:${env.wall}`,onclick:()=>{ box.innerHTML=""; w3dEnv(box,env,"explorar"); }},
      h("span",{class:"big",text:env.ic}),h("b",{text:env.pt}),h("div",{class:"small",lang:l,text:l==="ja"?env.ja:env.de}),
      h("div",{class:"tiny muted",text:seen+"/"+env.objs.length+" vistos"+(st.best?" · recorde "+st.best:"")}))); });
  box.append(grid);
}
function w3dEnv(box,env,mode,opt){ const l=L(); stopAudio(); opt=opt||{};
  const info=h("div",{class:"w3d-info card"}), top=h("div",{class:"row w3d-bar"});
  const back=h("button",{class:"btn small",text:"← Ambientes",onclick:()=>{ G3.stop(); box.innerHTML=""; mundo3d(box); }});
  const modes=[["explorar","🔍 Explorar"],["ler","🎯 Achar 👀"],["ouvir","🎯 Achar 👂"],["acao","🎯 Ação 🔗"]].map(([k,t])=>h("button",{class:"btn small"+(k===mode?" primary":""),text:t,onclick:()=>{ G3.stop(); box.innerHTML=""; w3dEnv(box,env,k); }}));
  top.append(back,h("span",{class:"spacer"}),...modes);
  let scene;
  const tap=(i,el)=>{ const o=env.objs[i]; if(mode==="explorar") w3dShow(l,env,o,el,info); else G3.tap(i,el); };
  const tres=!opt.css&&typeof w3dPode3D==="function"&&w3dPode3D(env);
  scene=tres?w3dScene3D(env,tap,()=>{ G3.stop(); box.innerHTML=""; w3dEnv(box,env,mode,{css:true}); toast("3D indisponível agora: usando a versão simples."); }):w3dScene(env,tap);
  const rot=h("div",{class:"w3d-rot"},h("button",{class:"btn small",text:"⟲",onclick:()=>scene.turn(-5)}),tres?h("button",{class:"btn small",text:"－",title:"afastar",onclick:()=>scene.zoom(1.15)}):null,h("b",{lang:l,text:env.ic+" "+(l==="ja"?env.ja:env.de)}),tres?h("button",{class:"btn small",text:"＋",title:"aproximar",onclick:()=>scene.zoom(.87)}):null,h("button",{class:"btn small",text:"⟳",onclick:()=>scene.turn(5)}));
  box.append(top,scene,rot,info);
  if(mode==="explorar"){ info.append(h("p",{class:"small muted",text:"Toque num objeto. 🔊 ouve, ＋ manda para a revisão."})); G3.stop(); }
  else G3.start(l,env,mode,scene,info);
  try{ box.scrollIntoView({block:"start"}); }catch(e){}
}
function w3dShow(l,env,o,el,info){ const st=w3dState(env.id); st.seen[l+":"+o[1]]=1; save();
  $$(".w3d-obj.sel").forEach(x=>x.classList.remove("sel")); el.classList.add("sel"); el.querySelector(".lab").textContent=w3dLabel(l,o);
  speak(w3dSay(l,o),l);
  const v=w3dWord(l,o), inRev=S.items[v.id]&&S.items[v.id].st>0;
  info.innerHTML="";
  info.append(h("div",{class:"line",style:"grid-template-columns:auto 1fr auto"},h("span",{style:"font-size:2.6rem",text:o[0]}),
    h("div",{},h("div",{class:"jp",lang:l,style:"font-size:1.6rem;font-weight:800",text:w3dLabel(l,o)}),l==="ja"?h("div",{class:"kana",text:o[2]}):null,h("div",{class:"pt",text:o[4]})),
    h("div",{class:"stack"},audioBtn(w3dSay(l,o),l),h("button",{class:"btn small",disabled:inRev,text:inRev?"✓ revisão":"＋ revisão",onclick:e=>{ w3dToReview(l,o); e.target.disabled=true; e.target.textContent="✓ revisão"; toast("Vai aparecer nas revisões."); }}))),
    w3dAcaoBox(l,env,o),
    fotoDoObjeto(env,o));
  pulse(info);
}
/* ---- jogo "Achar" ---- */
const G3={t:null,
  stop(){ clearInterval(this.t); this.t=null; this.on=false; },
  start(l,env,mode,scene,info){ this.stop(); Object.assign(this,{l,env,mode,scene,info,on:true,left:75,score:0,combo:0,ok:0,miss:[],tries:0,
      q:shuffle(env.objs.map((_,i)=>i)).slice(0,10),qi:0,await:null});
    this.hud=h("div",{class:"row w3d-hud"}); info.innerHTML=""; info.append(this.hud,this.prompt=h("div",{class:"w3d-prompt"}),this.extra=h("div",{class:"stack"}));
    this.t=setInterval(()=>{ if(!document.body.contains(this.info)){ this.stop(); return; } if(this.await) return; this.left--; this.draw(); if(this.left<=0) this.end(); },1000);
    this.next(); },
  draw(){ this.hud.innerHTML=""; this.hud.append(h("b",{text:"⏱ "+this.left+"s"}),h("span",{text:"⭐ "+this.score}),this.combo>=3?h("span",{class:"bcombo",text:"🔥 "+this.combo}):null,h("span",{class:"spacer"}),h("span",{class:"small muted",text:(this.qi+1)+"/"+this.q.length})); },
  cur(){ return this.env.objs[this.q[this.qi]]; },
  next(){ if(this.qi>=this.q.length) return this.end(); const o=this.cur(), l=this.l; this.tries=0; this.extra.innerHTML="";
    $$(".w3d-obj").forEach(x=>x.classList.remove("sel","hint","bad"));
    this.prompt.innerHTML="";
    if(this.mode==="ouvir"){ this.prompt.append(h("span",{class:"small",text:"Ache o que você ouvir:"}),audioBtn(w3dSay(l,o),l)); speak(w3dSay(l,o),l); }
    else if(this.mode==="acao") this.prompt.append(h("span",{class:"small",text:"Ache o objeto que completa:"}),h("b",{lang:l,style:"font-size:1.3rem",text:w3dAcaoGap(l,this.env,o)||w3dLabel(l,o)}));
    else this.prompt.append(h("span",{class:"small",text:"Ache:"}),h("b",{lang:l,style:"font-size:1.5rem",text:l==="ja"?o[1]:o[3].replace(/^(der|die|das)\s+/,"")}));
    this.draw(); },
  tap(i,el){ if(!this.on||this.await) return; const o=this.cur(), l=this.l;
    if(i!==this.q[this.qi]){ this.tries++; this.combo=0; el.classList.add("bad"); setTimeout(()=>el.classList.remove("bad"),500); chime(false);
      if(this.tries>=2){ const right=this.scene.els[this.q[this.qi]]; right.classList.add("hint"); this.miss.push(o); this.prompt.append(h("div",{class:"small",text:"Era este: "+o[0]+" "+w3dLabel(l,o)+" — "+o[4]})); tally(l,"voc",false); this.await=1; setTimeout(()=>{ this.await=null; this.qi++; this.next(); },1600); }
      return; }
    el.classList.add("sel"); el.querySelector(".lab").textContent=w3dLabel(l,o); speak(w3dSay(l,o),l); w3dState(this.env.id).seen[l+":"+o[1]]=1;
    const hit=()=>{ this.combo++; this.ok++; const g=(10+Math.min(this.combo,10)*2)*(this.tries?1:2); this.score+=g; try{ xpFly(g,this.combo); }catch(e){} tally(l,"voc",true,this.tries?3:6);
      const hs=w3dState(this.env.id).hits; hs[l+":"+o[1]]=(hs[l+":"+o[1]]||0)+1; };
    if(this.mode==="acao"){ hit(); this.await=1; const a=w3dAcao(this.env,o); this.extra.innerHTML=""; if(a) speak(l==="ja"?a[0]:a[2],l);
      this.extra.append(h("div",{class:"feedback ok"},h("div",{class:"verdict",lang:l,text:"✓ "+(a?(l==="ja"?a[0]:a[2]):w3dLabel(l,o))}),a&&l==="ja"?h("div",{class:"kana",text:a[1]}):null,h("div",{class:"pt small",text:a?a[3]:o[4]})));
      setTimeout(()=>{ this.await=null; this.qi++; this.next(); },1600); this.draw(); return; }
    if(l==="de"){ const art=o[3].split(" ")[0]; this.await=1; this.extra.innerHTML="";
      const pl=/^(die Essstäbchen|die Socken|die Süßigkeiten|die Unterlagen)$/.test(o[3]);
      this.extra.append(h("div",{class:"small",text:"Artigo"+(pl?" (plural)":"")+":"}),h("div",{class:"row"},...["der","die","das"].map(a=>h("button",{class:"btn",text:a,onclick:()=>{
        const ok=a===art; this.extra.innerHTML=""; this.extra.append(h("div",{class:"feedback "+(ok?"ok":"no")},h("div",{class:"verdict",text:(ok?"✓ ":"✕ ")+o[3]+" — "+o[4]})));
        if(ok) hit(); else { this.combo=0; this.miss.push(o); tally(l,"voc",false); logErr(w3dToReview(l,o),{wrong:a+" "+o[3].split(" ").slice(1).join(" "),right:o[3],ponto:"artigo"}); }
        setTimeout(()=>{ this.await=null; this.qi++; this.next(); },900); }}))));
    } else { hit(); this.await=1; this.extra.innerHTML=""; this.extra.append(h("div",{class:"feedback ok"},h("div",{class:"verdict",text:"✓ "+o[1]+"（"+o[2]+"） — "+o[4]})));
      setTimeout(()=>{ this.await=null; this.qi++; this.next(); },900); }
    this.draw(); },
  end(){ if(!this.on) return; this.stop(); const l=this.l, st=w3dState(this.env.id), rec=this.score>st.best; if(rec) st.best=this.score;
    const misses=[...new Set(this.miss)]; misses.forEach(o=>w3dToReview(l,o)); save();
    if(rec&&this.score>0){ try{ confetti(60); }catch(e){} }
    this.prompt.innerHTML=""; this.extra.innerHTML=""; this.hud.innerHTML="";
    this.info.append(h("div",{class:"stack"},h("h3",{text:(rec?"🏆 Recorde! ":"Fim! ")+this.score+" pontos"}),h("div",{class:"small",text:this.ok+" achado(s) · "+misses.length+" para revisar"}),
      misses.length?h("div",{class:"row"},...misses.map(o=>h("span",{class:"chip",lang:l,text:o[0]+" "+w3dLabel(l,o)}))):h("div",{class:"small",text:"Nenhum erro. すごい！ / Super!"}),
      h("button",{class:"btn primary",text:"Jogar de novo",onclick:()=>this.start(l,this.env,this.mode,this.scene,this.info)})));
  }
};

/* ---- fotos reais dos objetos (Wikimedia Commons, licença aberta; dados/fotos.json) ---- */
let FOTOS={}; let FOTO_IDX=null;
function fotoKey(l,w){ if(!FOTO_IDX){ FOTO_IDX={}; W3D.forEach(env=>env.objs.forEach(o=>{ const k=env.id+":"+o[1]; FOTO_IDX["ja|"+o[1]]=FOTO_IDX["ja|"+o[1]]||k; FOTO_IDX["de|"+o[3].replace(/^(der|die|das)\s+/,"")]=FOTO_IDX["de|"+o[3].replace(/^(der|die|das)\s+/,"")]||k; })); } return FOTO_IDX[l+"|"+w]; }
function fotoBox(f,alt){ if(!f) return null;
  return h("figure",{class:"foto"},h("img",{src:f[0],alt:alt||"",loading:"lazy",onerror:e=>e.target.closest("figure").remove()}),
    h("figcaption",{class:"tiny muted"},"Foto: "+f[1]+" · "+f[2]+" · ",h("a",{href:f[3],target:"_blank",rel:"noopener",text:"Commons"}))); }
function fotoDoObjeto(env,o){ return fotoBox(FOTOS[env.id+":"+o[1]],o[4]); }
function fotoDaPalavra(v){ const k=fotoKey(v.lang,v.w); return k?fotoBox(FOTOS[k],v.m):null; }

function w3dAcaoBox(l,env,o){ const a=w3dAcao(env,o); if(!a) return null; const t=l==="ja"?a[0]:a[2];
  return h("div",{class:"line acao",style:"grid-template-columns:auto 1fr"},audioBtn(t,l),h("div",{},h("div",{class:"tiny muted",text:"🔗 o que se faz com ele"}),h("div",{lang:l,style:"font-weight:700",text:t}),l==="ja"?h("div",{class:"kana",text:a[1]}):null,h("div",{class:"pt small",text:a[3]}))); }
