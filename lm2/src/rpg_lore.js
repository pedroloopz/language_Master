/* ===================== v4.0: Jogo — mundo, história e regras ===================== */
/* capítulos: região, guardião, meta de luz, troféu e cenas [quem, texto, kana, português]; pergunta: [quem, texto, kana, português, [opções; a 1ª é a certa]] */
const CAPS={
ja:[
 {reg:"kamakura",nome:"Estrada de Kamakura",tit:"Os nomes perdidos",guarda:"gasha",meta:18,trof:["🎋","Lanterna de bambu"],
  ini:[["kitsu","やっと来たね。ずっと待っていたよ。","やっと きたね。ずっと まって いたよ。","Até que enfim você chegou. Fiquei esperando esse tempo todo."],
   ["kitsu","この霧は「忘れ霧」だ。霧に入ると、物の名前が消えてしまうんだ。","この きりは「わすれぎり」だ。きりに はいると、ものの なまえが きえて しまうんだ。","Esta é a névoa do esquecimento. Dentro dela, os nomes das coisas somem."],
   ["kitsu","妖怪は、その名前を食べて大きくなる。でも、君が本当の名前を思い出せば、妖怪は消える。","ようかいは、その なまえを たべて おおきく なる。でも、きみが ほんとうの なまえを おもいだせば、ようかいは きえる。","Os yōkai crescem comendo esses nomes. Mas, se você lembrar o nome verdadeiro, eles desaparecem."],
   ["kitsu","妖怪を消すには、どうすればいい？","ようかいを けすには、どう すれば いい？","O que fazer para um yōkai desaparecer?",["本当の名前を思い出す","霧の中で静かに待つ","名前を全部食べる"]]],
  fim:[["gasha","私も昔は、誰かの言葉だった…。思い出してくれて、ありがとう。","わたしも むかしは、だれかの ことばだった…。おもいだして くれて、ありがとう。","Eu também já fui a palavra de alguém… Obrigado por lembrar de mim."],
   ["kitsu","見て、霧が少し晴れてきた。","みて、きりが すこし はれて きた。","Olha, a névoa começou a abrir."],
   ["kitsu","霧は奈良の森から流れてくるらしい。行ってみよう。","きりは ならの もりから ながれて くるらしい。いって みよう。","Parece que a névoa vem da floresta de Nara. Vamos até lá."]]},
 {reg:"nara",nome:"Floresta de Nara",tit:"A floresta que escuta",guarda:"tengu",meta:30,trof:["🦌","Sino do cervo"],
  ini:[["kitsu","静かだね。この森の木は、人の声を全部覚えているそうだ。","しずかだね。この もりの きは、ひとの こえを ぜんぶ おぼえて いるそうだ。","Que silêncio. Dizem que as árvores daqui guardam todas as vozes."],
   ["tengu","人間よ、昨日覚えたことを、もう忘れただろう。","にんげんよ、きのう おぼえた ことを、もう わすれただろう。","Humano, o que aprendeu ontem você já deve ter esquecido."],
   ["kitsu","気にしないで。忘れそうな時に思い出すと、記憶は前より強くなるんだ。","きに しないで。わすれそうな ときに おもいだすと、きおくは まえより つよく なるんだ。","Não ligue. Lembrar bem na hora em que ia esquecer deixa a memória mais forte que antes."],
   ["kitsu","記憶が一番強くなるのは、いつ思い出した時？","きおくが いちばん つよく なるのは、いつ おもいだした とき？","Lembrar em que momento fortalece mais a memória?",["忘れそうになった時","覚えたすぐ後","寝ている間"]]],
  fim:[["tengu","ほう…。ちゃんと思い出したか。では、先へ行くがいい。","ほう…。ちゃんと おもいだしたか。では、さきへ いくが いい。","Ora… Lembrou direitinho. Pois então siga em frente."],
   ["kitsu","天狗が笑った！初めて見たよ。","てんぐが わらった！はじめて みたよ。","O tengu riu! Nunca tinha visto isso."],
   ["kitsu","次は京都だ。鳥居がたくさん並んでいる山へ行こう。","つぎは きょうとだ。とりいが たくさん ならんで いる やまへ いこう。","Agora é Kyoto. Vamos à montanha dos muitos torii."]]},
 {reg:"kyoto",nome:"Mil portais de Kyoto",tit:"A raposa sem nome",guarda:"kyubi",meta:45,trof:["⛩","Chama da raposa"],
  ini:[["kitsu","実は、この山には僕の先祖が住んでいるんだ。尾が九つもある。","じつは、この やまには ぼくの せんぞが すんで いるんだ。おが ここのつも ある。","Na verdade, minha ancestral mora nesta montanha. Ela tem nove caudas."],
   ["kyubi","私の名前は、もう誰も覚えていない。だから、皆の名前も消すことにした。","わたしの なまえは、もう だれも おぼえて いない。だから、みんなの なまえも けす ことに した。","Ninguém mais lembra o meu nome. Por isso decidi apagar o de todos."],
   ["kitsu","怒っているんじゃない。寂しいだけなんだ。","おこって いるんじゃ ない。さびしいだけなんだ。","Ela não está com raiva. Está só solitária."],
   ["kitsu","九尾の狐は、どうして名前を消している？","きゅうびの きつねは、どうして なまえを けして いる？","Por que a raposa de nove caudas apaga os nomes?",["忘れられて、寂しいから","名前を食べるのが好きだから","山が狭くなったから"]]],
  fim:[["kyubi","名前を呼ばれたのは、百年ぶりだ。","なまえを よばれたのは、ひゃくねんぶりだ。","Fazia cem anos que ninguém me chamava pelo nome."],
   ["kitsu","一度忘れた言葉も、呼べば帰ってくるんだね。","いちど わすれた ことばも、よべば かえって くるんだね。","Até palavra esquecida volta quando a gente chama."],
   ["kyubi","大阪の雨に気をつけなさい。あの雨は、急ぐ人の記憶を流してしまう。","おおさかの あめに きを つけなさい。あの あめは、いそぐ ひとの きおくを ながして しまう。","Cuidado com a chuva de Osaka. Ela leva a memória de quem tem pressa."]]},
 {reg:"osaka",nome:"Luzes de Osaka",tit:"A chuva dos apressados",guarda:"orochi",meta:60,trof:["🏮","Lanterna vermelha"],
  ini:[["kitsu","人が多いね！でも、誰もお互いの顔を見ていない。","ひとが おおいね！でも、だれも おたがいの かおを みて いない。","Quanta gente! Mas ninguém olha no rosto de ninguém."],
   ["karakasa","急いで覚えた言葉は、雨と一緒に流れていくよ。","いそいで おぼえた ことばは、あめと いっしょに ながれて いくよ。","Palavra decorada às pressas vai embora com a chuva."],
   ["kitsu","少しずつでも、毎日続けるほうが強いんだよ。","すこしずつでも、まいにち つづける ほうが つよいんだよ。","Mesmo aos poucos, continuar todo dia é mais forte."],
   ["kitsu","雨に流されやすいのは、どんな言葉？","あめに ながされやすいのは、どんな ことば？","Que tipo de palavra a chuva leva fácil?",["急いで覚えた言葉","毎日使う言葉","短い言葉"]]],
  fim:[["orochi","八つの頭で考えても、お前の毎日の一歩には勝てなかった…。","やっつの あたまで かんがえても、おまえの まいにちの いっぽには かてなかった…。","Nem com oito cabeças pensando eu venci o seu passo de cada dia…"],
   ["kitsu","雨がやんだ。空の向こうに、雪の山が見える。","あめが やんだ。そらの むこうに、ゆきの やまが みえる。","A chuva parou. Lá longe dá para ver a montanha de neve."],
   ["kitsu","霧の主は、あそこにいる。でも…誰かに似ている気がするんだ。","きりの ぬしは、あそこに いる。でも…だれかに にて いる きが するんだ。","O senhor da névoa está lá. Mas… ele me lembra alguém."]]},
 {reg:"sapporo",nome:"Neve de Sapporo",tit:"O senhor da névoa",guarda:"sombra",meta:80,trof:["❄️","Espelho de gelo"],
  ini:[["sombra","よく来たな。私の顔をよく見ろ。","よく きたな。わたしの かおを よく みろ。","Então você veio. Olhe bem para o meu rosto."],
   ["sombra","私はお前だ。お前が忘れた全ての言葉でできている。","わたしは おまえだ。おまえが わすれた すべての ことばで できて いる。","Eu sou você. Sou feito de todas as palavras que você esqueceu."],
   ["kitsu","怖がらないで。忘れることは、敵じゃない。忘れるから、思い出せるんだ。","こわがらないで。わすれる ことは、てきじゃ ない。わすれるから、おもいだせるんだ。","Não tenha medo. Esquecer não é inimigo. É porque esquecemos que podemos lembrar."],
   ["kitsu","霧の主は、何でできている？","きりの ぬしは、なにで できて いる？","De que é feito o senhor da névoa?",["忘れた言葉","古い雪","妖怪の骨"]]],
  fim:[["sombra","そうか…。私は消えるのではない。お前の中に帰るのだな。","そうか…。わたしは きえるのでは ない。おまえの なかに かえるのだな。","Entendi… Eu não desapareço. Volto para dentro de você."],
   ["kitsu","夜が明けたよ。でも、霧はまた来る。毎晩、少しだけ。","よが あけたよ。でも、きりは また くる。まいばん、すこしだけ。","Amanheceu. Mas a névoa volta. Um pouco, toda noite."],
   ["kitsu","だから明日も、一緒に歩こう。","だから あしたも、いっしょに あるこう。","Por isso, amanhã, vamos caminhar juntos de novo."]]}],
de:[
 {reg:"schwarzwald",nome:"Floresta Negra",tit:"Die verlorenen Namen",guarda:"lindwurm",meta:18,trof:["🌲","Lanterna de pinho"],
  ini:[["minna","Da bist du ja endlich! Ich habe die ganze Nacht auf dich gewartet.","","Até que enfim! Esperei por você a noite inteira."],
   ["minna","Siehst du den Nebel? Er heißt Vergessensnebel. Er frisst die Namen der Dinge.","","Está vendo a névoa? É a névoa do esquecimento. Ela devora os nomes das coisas."],
   ["minna","Jedes Wesen hier trägt ein gestohlenes Wort. Wenn du das Wort kennst, ist es frei.","","Cada criatura aqui carrega uma palavra roubada. Se você souber a palavra, ela fica livre."],
   ["minna","Was macht der Nebel?","","O que a névoa faz?",["Er frisst die Namen der Dinge.","Er wartet auf den Morgen.","Er sucht eine Eule."]]],
  fim:[["lindwurm","Hundert Jahre habe ich dieses Wort bewacht. Jetzt bin ich müde.","","Por cem anos guardei esta palavra. Agora estou cansado."],
   ["minna","Schau, zwischen den Bäumen wird es hell!","","Olha, está clareando entre as árvores!"],
   ["minna","Der Nebel kommt aus der Stadt am Fluss. Komm, wir gehen weiter.","","A névoa vem da cidade à beira do rio. Vem, vamos em frente."]]},
 {reg:"heidelberg",nome:"Ponte de Heidelberg",tit:"Die Brücke und der Stein",guarda:"golem",meta:30,trof:["🌉","Pedra da ponte"],
  ini:[["golem","Halt! Über diese Brücke geht nur, wer Geduld hat.","","Alto! Por esta ponte só passa quem tem paciência."],
   ["minna","Er ist streng, aber er hat recht. Ein Wort braucht Zeit, genau wie ein Haus aus Stein.","","Ele é rígido, mas tem razão. Uma palavra leva tempo, como uma casa de pedra."],
   ["minna","Und vergiss den Artikel nicht! Lerne nie „Brücke“, sondern immer „die Brücke“.","","E não esqueça o artigo! Nunca aprenda “Brücke”, e sim “die Brücke”."],
   ["minna","Wie soll man ein neues Nomen lernen?","","Como se deve aprender um substantivo novo?",["Immer mit dem Artikel.","Nur in der Nacht.","Ganz schnell und allein."]]],
  fim:[["golem","Du hast jeden Stein einzeln gelegt. Die Brücke gehört dir.","","Você assentou pedra por pedra. A ponte é sua."],
   ["minna","Hörst du das? Jemand singt am Rhein.","","Está ouvindo? Alguém canta à beira do Reno."],
   ["minna","Sei vorsichtig. Schöne Lieder machen müde.","","Cuidado. Canções bonitas dão sono."]]},
 {reg:"rhein",nome:"Vale do Reno",tit:"Das Lied im Regen",guarda:"erlkoenig",meta:45,trof:["🍇","Uva do Reno"],
  ini:[["erlkoenig","Komm zu mir! Bei mir musst du nichts lernen und nichts wissen.","","Venha comigo! Comigo você não precisa aprender nem saber nada."],
   ["minna","Hör nicht auf ihn! Das Leichte fühlt sich gut an, aber es bleibt nicht im Kopf.","","Não dê ouvidos! O que é fácil dá gosto, mas não fica na cabeça."],
   ["minna","Wenn es ein bisschen schwer ist, lernst du am meisten.","","Quando é um pouco difícil, você aprende mais."],
   ["minna","Wann lernt man am meisten?","","Quando se aprende mais?",["Wenn es ein bisschen schwer ist.","Wenn alles ganz leicht ist.","Wenn jemand am Fluss singt."]]],
  fim:[["erlkoenig","Meine Stimme war süß, aber deine war stärker.","","Minha voz era doce, mas a sua foi mais forte."],
   ["minna","Der Regen hört auf. Riechst du das? Lebkuchen!","","A chuva está parando. Sente o cheiro? Pão de mel!"],
   ["minna","Oh nein. Lebkuchen im Wald ist nie ein gutes Zeichen.","","Ah, não. Pão de mel na floresta nunca é bom sinal."]]},
 {reg:"grimm",nome:"Bosque dos Grimm",tit:"Das Haus aus Lebkuchen",guarda:"hexe",meta:60,trof:["🍪","Migalha de pão de mel"],
  ini:[["hexe","Hallo, mein Kind! Iss ruhig hundert Wörter auf einmal. Sie schmecken so gut!","","Olá, minha criança! Pode comer cem palavras de uma vez. São uma delícia!"],
   ["minna","Tu das nicht! Wer zu viel auf einmal nimmt, vergisst morgen alles.","","Não faça isso! Quem pega demais de uma vez esquece tudo amanhã."],
   ["minna","Fünf Wörter heute und fünf Wörter morgen: Das ist der Weg aus dem Wald.","","Cinco palavras hoje e cinco amanhã: esse é o caminho para sair da floresta."],
   ["minna","Was will die Hexe?","","O que a bruxa quer?",["Du sollst zu viele Wörter auf einmal essen.","Du sollst morgen früh wiederkommen.","Du sollst den Weg aus dem Wald finden."]]],
  fim:[["hexe","Pfui! Deine Geduld schmeckt bitter. Geh weg!","","Eca! A sua paciência é amarga. Some daqui!"],
   ["minna","Ha! Hast du ihr Gesicht gesehen?","","Ha! Viu a cara dela?"],
   ["minna","Jetzt bleibt nur noch der Berg. Dort oben wohnt der Herr des Nebels.","","Agora só falta a montanha. Lá em cima mora o senhor da névoa."]]},
 {reg:"bayern",nome:"Alpes da Baviera",tit:"Der Herr des Nebels",guarda:"sombra",meta:80,trof:["🏔","Cristal dos Alpes"],
  ini:[["sombra","Willkommen. Erkennst du mich nicht?","","Bem-vindo. Você não me reconhece?"],
   ["sombra","Ich bin du. Ich bestehe aus allen Wörtern, die du vergessen hast.","","Eu sou você. Sou feito de todas as palavras que você esqueceu."],
   ["minna","Hab keine Angst. Vergessen ist kein Feind. Nur wer vergisst, kann sich erinnern.","","Não tenha medo. Esquecer não é inimigo. Só quem esquece pode lembrar."],
   ["minna","Woraus besteht der Herr des Nebels?","","De que é feito o senhor da névoa?",["Aus vergessenen Wörtern.","Aus altem Schnee.","Aus schlechten Träumen."]]],
  fim:[["sombra","Dann verschwinde ich nicht. Ich gehe nur zu dir zurück.","","Então eu não desapareço. Só volto para você."],
   ["minna","Es ist Morgen! Aber der Nebel kommt wieder, jede Nacht ein bisschen.","","Amanheceu! Mas a névoa volta, um pouco a cada noite."],
   ["minna","Also gehen wir morgen wieder zusammen. Einverstanden?","","Então amanhã vamos juntos de novo. Combinado?"]]}]
};
/* o que cada troféu dá, na ordem dos capítulos (vale para sempre naquele idioma) */
const TROF=["vida máxima +10","cada golpe inimigo tira 3 a menos","言霊 / Wortmacht já começa em 25%","golpe crítico cura 3","toda expedição começa com escudo"];
/* a sombra: o seu próprio herói, espelhado */
BON.sombra={nome:"A Sombra",jp:"霧の主",boss:1,w:92,h:84,f(p,t,s){ BON.heroi.f(p,t*.9,Object.assign({},s,{arma:2,anda:false})); const W=p.W; for(let y=0;y<p.H;y++){ for(let x=0;x<W/2;x++){ const a=y*W+x,b=y*W+W-1-x,v=p.b[a]; p.b[a]=p.b[b]; p.b[b]=v; } for(let x=0;x<W;x++){ const i=y*W+x, v=p.b[i]; if(v>>>24) p.b[i]=u32(mixc([v&255,v>>8&255,v>>16&255],[34,18,62],.72)); } } p.r(p.w-46,35+sen(t*2.2)*.8,3,2,"#ff5a7a"); for(let i=0;i<8;i++){ const u=(t*.5+i/8)%1; p.ell(p.w-40+sen(i*2.4+t)*14,72-u*60,2.4*(1-u)+.5,2.4*(1-u)+.5,"#5a3a8a",{sem:1}); } }};
BON.heroi.nome="Você"; BON.kitsu.nome="Kitsu"; BON.minna.nome="Minna";
const REINO={
 ja:{nome:"Expedição Yōkai",inimigos:["oni","kappa","karakasa","hitodama","tengu"],chefes:["gasha","kyubi","orochi"],comp:"kitsu",poder:"言霊",vila:"Vila das Palavras",
  bem:[["その調子！","そのちょうし"],["すごい！",""],["見事だ！","みごとだ"],["やるね！",""]],mal:[["惜しい！","おしい"],["焦らないで。","あせらないで"],["もう一回！","もういっかい"]],
  bencaos:{cura:["🍙","Onigiri","+35 de vida"],cha:["🍵","Matchá","+20 de vida; cura total se estiver abaixo da metade"],escudo:["🧿","Omamori","o próximo erro não tira vida"],fogo:["🔥","Chama de Inari","próximo andar: XP ×1,5"],pincel:["🖌","Pincel vivo","escrever certo cura 8 (a expedição toda)"],sino:["🎐","Sino de vento","acertar só de ouvido dá escudo"],lanterna:["🏮","Lanterna antiga","palavra quase esquecida vale luz em dobro"],tambor:["🥁","Taiko","sequência de 3 ou mais carrega o 言霊 em dobro"]},
  casas:["primeira casa","poço","casa dos escribas","ferreiro","torii do santuário","casa de chá","pagode","festival de lanternas"]},
 de:{nome:"Expedição Märchenwald",inimigos:["kobold","wolf","rabe","golem","irrlicht","scheuche"],chefes:["lindwurm","erlkoenig","hexe"],comp:"minna",poder:"Wortmacht",vila:"Wörterdorf",
  bem:[["Weiter so!",""],["Genau!",""],["Super!",""],["Nicht schlecht!",""]],mal:[["Fast!",""],["Ruhig bleiben!",""],["Noch einmal!",""]],
  bencaos:{cura:["🥨","Brezel","+35 de vida"],cha:["☕","Kaffee","+20 de vida; cura total se estiver abaixo da metade"],escudo:["🍀","Kleeblatt","o próximo erro não tira vida"],fogo:["⚡","Donar","próximo andar: XP ×1,5"],pincel:["🪶","Pena de ganso","escrever certo cura 8 (a expedição toda)"],sino:["🔔","Kuhglocke","acertar só de ouvido dá escudo"],lanterna:["🏮","Laterne","palavra quase esquecida vale luz em dobro"],tambor:["🥁","Trommel","sequência de 3 ou mais carrega a Wortmacht em dobro"]},
  casas:["primeira casa","fonte","casa dos escribas","ferreiro","capela","taverna","castelo","festa da vila"]}
};
const VILA_N=[1,6,15,30,50,80,120,180];
/* radical → elemento (só kanji cujo radical é mesmo esse) */
const RAD={};
Object.entries({agua:"水氷永泉湿決沖湧湾洗清油深澄法注渇濡液源準流活消漁演港湖海洋波泳泣浴浮涙渡温測減満湯漢汗汚池沢河治泊沿泡浅浜混添渉済滑滞漏潜潔激濃濯濁雨雪雲電雷震霜露霧零需",
 fogo:"火炎焚炭炒灯焼煙燃燥災灰炉爆熱然照無煮熟烈点日暮昇景暖暗明映昼晩晴時曜星昨春普暇暑是易昔旬早",
 planta:"木機権検札村材林枚果枝柔柄査染柱校株根格桃案械棒森棟棚植椀模様横樹橋末本来条楽業極構東柵積種税程移稲穀秋科秒称私稼筆答策算管箱簡籍籠節範築符第等筋花芽苦英荒荷菌菓著葉落蒔蕎薬茶草蒸芸",
 metal:"金針鉄銀銅銭録鋭鎖鏡鈴鉛鉱鋼利別刺刻則前剣割劇刷券切分判刊",
 terra:"土地均坂城域塀塁塵境墓増壊堂報在型基堪場塩圧埋培墨石砂研破硬確碑磁礎山岩岸島崎峡陵陸険階防陽限除陰隊際障降院随隅",
 coracao:"心必志忘忙応快念怒怖思怠急性恋恐恥息悔悩悲情惜想意愛感慌慎慢慣憎憧憲懐懸忠恵悪患惑愉怪恨悟惨憂慮慰",
 voz:"言計訂討訓記訪設許訴診証詞試詩話詳誇認語誕誘説読課調談請論諦諸謎謝識警議譲護訳評諮諺謡誰口句叫召可司合吉同名吐向君否含吸吹告周味呼命和咲咳品唯唱商問善喜喫営器嘆嘘噂哀員",
 gesto:"手打払扱批技抑投抗折抜抱抵押抽担拍拒拓招拝括拾持指挑振挟捕捜捨掃授排掘掛採探接控推描提揃揚換握揮援揺損携搬摘撃撒操擦承才掲掴掻捲",
 gente:"人介仏仕他付代令以仲件任企伏休会伝伸似位低住体何余作使例供依価便係保信俗修俳個倍倒候借値倫偉側偶備傷働像僧優偏健偽停傘催債僅女好妙妥妹姉始委姿娘婦嫌嫁妊婚媒"}).forEach(([e,s])=>[...s].forEach(k=>RAD[k]=RAD[k]||e));
function elemento(v){ if(v.lang==="de") return v.art&&ELEM[v.art]?v.art:null; for(const k of v.w) if(RAD[k]) return RAD[k]; return null; }

/* ---------- guarda: nome verdadeiro (japonês) e artigo (alemão) ---------- */
const REGRAS_ART=[[/(ung|heit|keit|schaft|ion|tät|ei|ik|enz|anz)$/,"die","terminação"],[/(chen|lein|ment|um)$/,"das","terminação"],[/(ismus|ling|or|ant|ent)$/,"der","terminação"]];
function dicaArtigo(v){ const w=v.w.toLowerCase(); for(const [re,a] of REGRAS_ART){ const m=w.match(re); if(m&&w.length>m[0].length+1){ if(a===v.art) return "-"+m[0]+" → quase sempre "+a+"."; return null; } } if(/e$/.test(w)&&v.art==="die") return "Terminou em -e? Na maioria das vezes é die."; return null; }
/* leituras quase iguais: os erros clássicos (vogal longa, som vozeado, っ, ょ/ゅ) */
function quaseNomes(v){
  let oku=""; const w=v.w, r=v.r; let i=w.length-1, j=r.length-1; while(i>=0&&j>0&&/[ぁ-ん]/.test(w[i])&&w[i]===r[j]){ oku=w[i]+oku; i--; j--; } const c=r.slice(0,r.length-oku.length), out=new Map(), poe=(s,tip)=>{ if(s&&s+oku!==r&&!out.has(s+oku)) out.set(s+oku,tip); };
  const OU="おこそとのほもよろごぞどぼぽょうくすつぬふむゆるぐずづぶぷゅ", VZ={か:"が",き:"ぎ",く:"ぐ",け:"げ",こ:"ご",さ:"ざ",し:"じ",す:"ず",せ:"ぜ",そ:"ぞ",た:"だ",て:"で",と:"ど",は:"ば",ひ:"び",ふ:"ぶ",へ:"べ",ほ:"ぼ"}, NV={}; for(const k in VZ) NV[VZ[k]]=k;
  for(let k=0;k<c.length;k++){ const a=c[k], b=c[k+1];
    if((b==="う"&&OU.includes(a))||(b==="い"&&k<c.length-1&&"けせてねへめれげぜでべぺ".includes(a))) poe(c.slice(0,k+1)+c.slice(k+2),"vogal longa"); else if(/[ょゅ]/.test(a)&&b!=="う"&&b!=="っ") poe(c.slice(0,k+1)+"う"+c.slice(k+1),"vogal longa");
    if(a==="っ") poe(c.slice(0,k)+c.slice(k+1),"っ (pausa)"); else if(k>0&&/[かきくけこさしすせそたちつてと]/.test(a)&&!/[っんういょゅ]/.test(c[k-1])) poe(c.slice(0,k)+"っ"+c.slice(k),"っ a mais");
    if(a==="ょ") poe(c.slice(0,k)+"ゅ"+c.slice(k+1),"ょ × ゅ"); if(a==="ゅ") poe(c.slice(0,k)+"ょ"+c.slice(k+1),"ょ × ゅ");
    if(NV[a]) poe(c.slice(0,k)+NV[a]+c.slice(k+1),"som vozeado (゛)"); else if(k>0&&VZ[a]) poe(c.slice(0,k)+VZ[a]+c.slice(k+1),"som vozeado (゛)"); }
  const ord=["vogal longa","っ (pausa)","ょ × ゅ","som vozeado (゛)","っ a mais"], l=shuffle([...out]).sort((a,b)=>ord.indexOf(a[1])-ord.indexOf(b[1])); const r2=[]; l.forEach(x=>{ if(!r2.some(y=>y[1]===x[1])) r2.push(x); }); l.forEach(x=>{ if(r2.length<2&&!r2.includes(x)) r2.push(x); }); return r2.slice(0,2); }
