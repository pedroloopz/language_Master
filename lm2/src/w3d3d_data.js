/* ===================== Mundo 3D de verdade: modelos (Kenney, CC0) e cenário de cada ambiente =====================
   objs: "palavra": [modelo, tamanho em metros (maior lado), lugar, base opcional [modelo, tamanho]]
     modelo "kit/arquivo" (lm2/modelos/kit/arquivo.glb) · "emoji" (placa com o emoji do objeto) · "proc:…" (feito em código)
     lugar: w = encostado na parede · f = chão livre · t = em cima da mesa/balcão · h = alto na parede · a = no ar (ao ar livre)
   mesa: o móvel onde ficam os objetos "t" · props: decoração [modelo, x, z, giro em graus, tamanho] */
const W3D_3D={
 sala:{tipo:"in",chao:"madeira",mesa:["furniture-kit/tableCoffee",1.3],props:[["furniture-kit/rugRectangle",0,0.4,0,3.2],["furniture-kit/loungeChair",-2.2,1.6,60,1.0],["furniture-kit/sideTable",2.6,2.6,0,0.6]],objs:{
  "ソファ":["furniture-kit/loungeSofa",2.1,"w"],"テレビ":["furniture-kit/televisionModern",1.1,"w",["furniture-kit/cabinetTelevision",1.6]],"植木鉢":["furniture-kit/pottedPlant",0.9,"f"],
  "額縁":["emoji",0.7,"h"],"掛け時計":["emoji",0.6,"h"],"照明":["furniture-kit/lampSquareFloor",1.6,"f"],"窓":["emoji",1.0,"h"],"扉":["furniture-kit/doorwayFront",2.1,"w"],
  "本棚":["furniture-kit/bookcaseClosedWide",1.8,"w"],"ぬいぐるみ":["furniture-kit/bear",0.45,"t"],"ゲーム機":["emoji",0.35,"t"],"洗濯かご":["emoji",0.6,"f"],
  "コンセント":["emoji",0.35,"h"],"段ボール":["furniture-kit/cardboardBoxClosed",0.7,"f"]}},
 cozinha:{tipo:"in",chao:"azulejo",mesa:["furniture-kit/kitchenBar",1.6],props:[["furniture-kit/kitchenStove",-3.45,-1.2,0,1.0],["furniture-kit/hoodModern",-3.55,-1.2,0,1.0],["furniture-kit/kitchenCabinet",-3.45,0.0,0,1.0],["furniture-kit/kitchenCabinetUpper",-3.7,0.0,0,1.0]],objs:{
  "フライパン":["food-kit/frying-pan",0.45,"t"],"包丁":["food-kit/cooking-knife-chopping",0.4,"t"],"箸":["food-kit/chopstick",0.35,"t"],"炊飯器":["emoji",0.45,"t"],
  "冷蔵庫":["furniture-kit/kitchenFridgeLarge",2.0,"w"],"蛇口":["furniture-kit/kitchenSink",1.1,"w"],"急須":["emoji",0.4,"t"],"お椀":["food-kit/bowl-soup",0.3,"t"],
  "塩":["food-kit/shaker-salt",0.18,"t"],"スポンジ":["emoji",0.3,"t"],"ごみ箱":["furniture-kit/trashcan",0.7,"f"],"調味料":["food-kit/soy",0.25,"t"],"弁当箱":["emoji",0.4,"t"]}},
 quarto:{tipo:"in",chao:"madeira",mesa:["furniture-kit/cabinetBedDrawerTable",0.7],props:[["furniture-kit/rugRound",0.5,0.5,0,2.2],["furniture-kit/toilet",3.3,-3.2,-90,0.8],["furniture-kit/bathroomSink",3.4,-1.8,-90,0.9],["furniture-kit/coatRackStanding",-3.3,3.2,0,1.8]],objs:{
  "ベッド":["furniture-kit/bedDouble",2.3,"w"],"目覚まし時計":["emoji",0.35,"t"],"服":["emoji",0.6,"f"],"靴下":["holiday-kit/sock-red",0.4,"f"],"鏡":["furniture-kit/bathroomMirror",0.9,"h"],
  "上着":["emoji",0.6,"h"],"歯ブラシ":["emoji",0.3,"t"],"シャンプー":["emoji",0.3,"t"],"お風呂":["furniture-kit/bathtub",2.0,"w"],"トイレットペーパー":["emoji",0.35,"f"],
  "石鹸":["emoji",0.25,"t"],"シャワー":["furniture-kit/shower",2.2,"w"],"くし":["emoji",0.3,"t"]}},
 estacao:{tipo:"out",chao:"plataforma",trilho:true,mesa:["furniture-kit/bench",1.6],props:[["city-kit-roads/light-square",-4.5,-2.5,0,3.0],["city-kit-roads/light-square",4.5,-2.5,0,3.0]],objs:{
  "電車":["train-kit/train-electric-city-a",7.0,"trem"],"切符":["emoji",0.35,"t"],"ホーム":["proc:plataforma",1.0,"x"],"時刻表":["emoji",1.0,"h"],"路線図":["emoji",1.0,"h"],
  "荷物":["mini-characters/item-luggage-upright",0.7,"f"],"ベンチ":["furniture-kit/benchCushion",1.6,"f"],"駅員":["mini-characters/character-male-c",1.3,"f"],"アナウンス":["emoji",0.8,"h"],
  "運賃":["emoji",0.9,"h"],"遅延":["emoji",0.9,"h"],"券売機":["emoji",1.0,"f"],"お手洗い":["emoji",0.9,"h"]}},
 loja:{tipo:"in",chao:"piso",mesa:["furniture-kit/kitchenBar",1.8],props:[["furniture-kit/bookcaseOpen",-3.5,1.6,90,1.8],["furniture-kit/bookcaseOpen",3.5,1.6,-90,1.8],["furniture-kit/kitchenFridgeLarge",-1.4,-3.5,0,2.0]],objs:{
  "カート":["emoji",0.9,"f"],"買い物かご":["emoji",0.6,"f"],"レシート":["emoji",0.3,"t"],"クレジットカード":["emoji",0.3,"t"],"小銭":["emoji",0.3,"t"],
  "牛乳":["food-kit/carton",0.35,"t"],"食パン":["food-kit/loaf",0.45,"t"],"卵":["food-kit/egg",0.18,"t"],"お菓子":["food-kit/candy-bar",0.3,"t"],"飲み物":["food-kit/soda-bottle",0.4,"t"],
  "値札":["emoji",0.5,"h"],"レジ袋":["food-kit/bag",0.45,"t"],"店員":["mini-characters/character-female-b",1.3,"f"]}},
 escola:{tipo:"in",chao:"madeira",mesa:["furniture-kit/desk",1.4],props:[["furniture-kit/chairDesk",-1.6,1.9,180,0.9],["furniture-kit/desk",1.6,1.0,0,1.4],["furniture-kit/chair",1.6,1.9,180,0.9]],objs:{
  "先生":["mini-characters/character-male-a",1.3,"f"],"宿題":["emoji",0.35,"t"],"鉛筆":["emoji",0.3,"t"],"定規":["emoji",0.3,"t"],"電卓":["emoji",0.3,"t"],"ノート":["furniture-kit/books",0.4,"t"],
  "かばん":["emoji",0.55,"f"],"椅子":["furniture-kit/chair",0.9,"f"],"時間割":["emoji",1.0,"h"],"出席簿":["emoji",0.35,"t"],"チョーク":["emoji",0.3,"t"],"黒板":["proc:quadro",3.0,"h"],
  "チャイム":["emoji",0.6,"h"],"はさみ":["emoji",0.3,"t"]}},
 parque:{tipo:"out",chao:"grama",mesa:null,props:[["nature-kit/tree_detailed",-5,-4,0,3.2],["nature-kit/tree_cone",5,-4.5,0,3.0],["furniture-kit/bench",0,-4.6,0,1.6],["nature-kit/plant_bushLarge",4.5,4,0,1.2]],objs:{
  "木":["nature-kit/tree_oak",3.4,"w"],"桜":["nature-kit/tree_default",3.0,"w",null,"#F6B8CF"],"噴水":["proc:chafariz",2.2,"f"],"滑り台":["emoji",1.4,"f"],"犬":["emoji",0.7,"f"],
  "鳥":["emoji",0.6,"a"],"落ち葉":["emoji",0.6,"f"],"石":["nature-kit/rock_largeA",1.1,"f"],"花壇":["nature-kit/flower_redA",0.8,"f"],"自転車":["emoji",1.1,"f"],
  "雲":["emoji",1.6,"a"],"アヒル":["emoji",0.6,"f"],"風鈴":["emoji",0.6,"a"]}},
 restaurante:{tipo:"in",chao:"madeira",mesa:["furniture-kit/tableCloth",1.6],props:[["furniture-kit/chairCushion",-0.9,1.2,180,0.9],["furniture-kit/chairCushion",0.9,1.2,180,0.9],["furniture-kit/tableRound",-2.6,-2.4,0,1.2],["furniture-kit/chairCushion",-2.6,-1.5,180,0.9]],objs:{
  "メニュー":["emoji",0.35,"t"],"皿":["food-kit/plate-dinner",0.35,"t"],"スプーン":["food-kit/utensil-spoon",0.25,"t"],"フォーク":["food-kit/utensil-fork",0.25,"t"],"グラス":["food-kit/glass-wine",0.25,"t"],
  "お会計":["emoji",0.3,"t"],"店員":["mini-characters/character-male-d",1.3,"f"],"ラーメン":["food-kit/bowl-broth",0.35,"t"],"おしぼり":["emoji",0.3,"t"],"ろうそく":["emoji",0.3,"t"],
  "デザート":["food-kit/cake",0.35,"t"],"唐辛子":["emoji",0.3,"t"],"ストロー":["food-kit/soda-glass",0.3,"t"]}},
 clinica:{tipo:"in",chao:"piso",mesa:["furniture-kit/desk",1.4],props:[["mini-characters/wheelchair",2.6,2.4,-30,1.1],["furniture-kit/chairDesk",0,1.0,180,0.9],["furniture-kit/bathroomCabinet",-3.5,2.2,90,1.0]],objs:{
  "医者":["mini-characters/character-male-e",1.3,"f"],"看護師":["mini-characters/character-female-c",1.3,"f"],"薬":["emoji",0.3,"t"],"注射":["emoji",0.3,"t"],"体温計":["emoji",0.3,"t"],
  "絆創膏":["emoji",0.3,"t"],"聴診器":["emoji",0.3,"t"],"処方箋":["emoji",0.3,"t"],"ベッド":["furniture-kit/bedSingle",2.1,"w"],"保険証":["emoji",0.3,"t"],"マスク":["mini-characters/aid-mask",0.3,"t"],
  "レントゲン":["emoji",0.9,"h"],"予約":["emoji",0.8,"h"]}},
 escritorio:{tipo:"in",chao:"piso",mesa:["furniture-kit/desk",1.5],props:[["furniture-kit/chairDesk",0,1.0,180,0.9],["furniture-kit/pottedPlant",3.3,3.3,0,1.0],["furniture-kit/bookcaseClosed",-3.5,-2.6,90,1.8]],objs:{
  "パソコン":["furniture-kit/computerScreen",0.5,"t"],"コピー機":["emoji",1.0,"f"],"クリップ":["emoji",0.25,"t"],"書類":["emoji",0.3,"t"],"締め切り":["emoji",0.8,"h"],"電話":["emoji",0.3,"t"],
  "ファイル":["emoji",0.35,"t"],"封筒":["emoji",0.3,"t"],"ボールペン":["emoji",0.25,"t"],"上司":["mini-characters/character-male-f",1.3,"f"],"名刺":["emoji",0.25,"t"],
  "休憩":["furniture-kit/kitchenCoffeeMachine",0.5,"w",["furniture-kit/kitchenCabinet",1.0]],"印鑑":["emoji",0.25,"t"],"売り上げ":["emoji",1.0,"h"]}},
 cidade:{tipo:"out",chao:"asfalto",rua:true,mesa:null,props:[["city-kit-suburban/tree-large",-5.5,5.2,0,2.6],["city-kit-roads/light-square",-2.2,1.6,0,3.0],["city-kit-roads/construction-cone",3.6,2.6,0,0.6]],objs:{
  "信号":["city-kit-roads/traffic-light",3.0,"f"],"横断歩道":["proc:faixa",3.0,"x"],"ポスト":["emoji",1.0,"f"],"バス停":["emoji",1.4,"f"],"タクシー":["car-kit/taxi",2.6,"f"],
  "銀行":["city-kit-commercial/building-c",4.5,"w"],"駐車場":["emoji",1.2,"f"],"工事":["city-kit-roads/construction-barrier",1.4,"f"],"神社":["proc:torii",2.6,"w"],"城":["emoji",3.0,"w"],
  "市役所":["city-kit-commercial/building-a",4.5,"w"],"薬局":["city-kit-commercial/building-e",4.0,"w"],"タワー":["city-kit-commercial/building-skyscraper-a",7.0,"w"]}}
};
