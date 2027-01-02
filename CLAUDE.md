# CLAUDE.md — language_master (dados do LANGUAGE MASTER)

## O que é
Gera os dados de dicionário + áudio do app LANGUAGE MASTER (um Artifact no Claude) e publica numa
Release do GitHub. Não tem bot nem Telegram. Workflow `gerar`: à mão e dia 3 de cada mês (03h41 BRT).

- `gerar.py` orquestra; `ja.py` (JMdict + Kanjidic + listas JLPT de Waller + wordfreq); `de.py` (kaikki.org/Wiktionary + wordfreq); `audio.py` (Commons/Lingua Libre, VOICEVOX, pacotes MP3 ≤ 10 MB + índice); `comum.py` (downloads, Commons, JSON ≤ 8 MB dividido por nível).
- `tatoeba.py`: frases reais do Tatoeba com gravação nativa de licença aberta (sem NC/ND) e tradução em português → `<lingua>-tatoeba.json` + `<lingua>-tatoeba-NNN.mp3`; o app usa na Escuta/Trajeto as que cabem no nível. `furigana.js` (kuroshiro + kuromoji, `npm install`): furigana das frases do app e do Tatoeba → `ja-furigana.json`.
- `montar_app.py` transforma a Release nos arquivos do app (`dados/` do Artifact: mapa de áudio, dicionários compactos, MP3).
- `app/index.html` é o código do app (o Artifact). Ao mudar o app, salve aqui. `frases.js` tira dele as frases fixas; o `gerar` grava cada uma com voz sintética (japonês: VOICEVOX; alemão: Piper/Thorsten, CC0) em `<lingua>-frases-NNN.mp3` (o app do Claude no Android não tem voz do navegador).
- Saída em `saida/`; `LICENCAS.md` é regravado na raiz a cada Release.
- `lm2/`: Language Master 2, app instalável (PWA) servido pelo GitHub Pages em `/lm2/`. `lm2/index.html` é gerado por `lm2/src/build.py` (rodar dentro de `lm2/src/` e copiar `language-master.html` para `lm2/index.html`); ao mudar o app, suba também o `CACHE` em `lm2/sw.js`. `lm2/audio/` = clipes das palavras (créditos em `CREDITOS.md`); `lm2/dados/` = `audio.json` + `exemplos.json` (workflow `lm2-exemplos`, Tatoeba em português); áudio: workflows `lm2-audio-palavras` (clipes da Release, `lm2/src/audio_fontes.json`) e `lm2-audio-frases` (`audio_frases.py`: VOICEVOX no japonês, Supertonic 3 no alemão conferido pelo Whisper, voz por personagem; frases em `frases_app.js`; mudou voz ou qualidade → suba `VERSAO`; saída em `lm2/audio/f/`); conteúdo novo em `lm2/src/c_ja2.js`…`c_ja7.js` (c_ja4 = frases da fila N3, c_ja5/6 = gramática N2, c_ja7 = trechos), `c_de2.js`…`c_de4.js`; férias (simulado, diário, horas, erros no pomodoro, limite de 6 pomodoros): `lm2/src/ferias.js`; Jogo (aba 戦, v4.0 "A Névoa do Esquecimento"): `lm2/src/rpg.js` (regras: cada inimigo = um item vencido ou palavra nova, usa os exercícios e o FSRS do app via `tally`; no chefão em 3 etapas só a última vai para o FSRS), `rpg_art.js` (personagens articulados desenhados por código), `rpg_cena.js` (12 cenários com paralaxe, clima e amanhecer + motor), `rpg_mus.js` (toca as músicas de `lm2/audio/m/`, feitas por `musica.py`; reserva gerada em Web Audio), `rpg_lore.js` (capítulos, diálogos, bênçãos, radicais, leituras quase iguais); progresso em `S.rpg` (`runs` = histórico, `m.ja`/`m.de` = capítulo, luz, troféus); v4.1: `portao.js` (Portão das Palavras: triagem do catálogo → fila), `catfix.js` + `c_fix_ex.js` (correções das listas de alemão e N2; a posição na lista nunca muda, `S.catalog` guarda por índice), `teste.js` + `c_teste.js` (teste do mês, `S.testeMes`), `nuvem.js` (backup em repositório PRIVADO do usuário; a chave fica só em `localStorage.lm2_nuvem`, nunca em `S`; dois aparelhos se juntam por `juntaProgresso`), `n2freq.js`; v4.2: `passosDoDia` (app.js) = roteiro de Hoje; `estudou(l,d)` (core.js) decide se o dia conta para a sequência (pomodoro, 10 respostas ou 8 min); `pratMinuto` soma os minutos de Praticar; Progresso em 4 partes (`progSeg`); `catalogo.js` = só os dados das amostras do catálogo (o Blitz, o Mundo 3D, a Jornada/duelo e a aba Revisar saíram na v3.0; os dados antigos em `S` ficam); v5.0: cena em `RK`× pontos (`Px` pinta em unidades 320×180; manhã e noite são duas camadas fundidas), `rpg5.js` = posturas (`S.rpg.post`), jeitos de inimigo (`TRACO`), frases em peças (`blocosJa` corta pelo espaço da linha em kana), eco da palavra nova (2 voltas com `RPG.fase=1`, fora do FSRS), ecos (`S.rpg.ecoT` só soma; o gasto sai de `S.rpg.forja`) e Torre dos Ecos (`m[l].torre`, não toca no FSRS); v5.1: `torre.js` = Torre dos Ecos (5 salões em `SALOES`/`SALAO_PT`, cena `torre_ja`/`torre_de` com `n` = salão, ruído em `ruidoToca`, `exFino`, `exHistoria`, `T.err` = frases que voltam, `T.est` = estrelas; juntar aparelhos em `torreJunta`); `abertura.js` = tela de abertura com música (`audio/m/abertura.mp3`); teste: workflow `lm2-teste` (`lm2/tests/smoke.py`); `lm2/gemini/` = arquivo antigo do Gem (o app não usa mais). Não depende do `app/` antigo nem do workflow `gerar`. Fala (v5.2) em `voz.js`: `exVoz` (golpe de voz, e o antigo `exFala`), `vozNota`; fala nunca tira vida nem mexe no FSRS, e sempre há saída sem microfone.

## Segredos e variáveis
- Nenhum. Usa só o `GITHUB_TOKEN` automático do Actions (Release e API do GitHub).

## Como testar
- `pip install -r requirements.txt pytest && npm install && python -m pytest tests` (sem rede: pacotes, divisão do JSON, campos, Tatoeba, furigana e o FSRS do app conferido contra o `ts-fsrs`).
- No GitHub: Actions → `gerar` → Run workflow (`linguas: de` é o mais rápido, sem VOICEVOX). Também roda sozinho quando `tatoeba.py` ou `furigana.js` mudam.
- Publicar no Artifact: baixar a Release em `saida/`, `python montar_app.py saida dados_novos` e publicar `index.html` + `dados/` (≤ 64 MB por publicação).

## Regras do Pedro
- Pedro não tem computador: tudo no GitHub Actions e configurável pelo celular.
- Não quebre o que funciona; leia antes de mudar. Teste, depois commit e push direto na `main`.
- Sem chamadas à API paga do Claude. Fontes só com licença aberta, citadas no `LICENCAS.md` (autor e licença de cada áudio).
- JSON ≤ 8 MB por arquivo; pacotes MP3 ≤ 10 MB. Áudio sintético sempre marcado como `sintetico`.
- Dependeu de decisão do Pedro → pare e pergunte em uma frase, com opções.

## Como trabalhar
- **Pense antes de codar:** diga as suposições; se o pedido aceita mais de uma leitura, pergunte.
- **Simplicidade primeiro:** o menor código que resolve; nada que não foi pedido.
- **Mudanças cirúrgicas:** só o necessário; não reformate o vizinho.
- **Objetivo verificável:** defina como provar que funcionou (teste ou execução) e só termine quando passar.
