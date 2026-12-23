# LANGUAGE MASTER · dados

Dicionário e áudio para o app LANGUAGE MASTER (japonês N3→N2 e alemão A2→B1).
O workflow **gerar** monta tudo e publica numa **Release** (no dia 3 de cada mês, ou à mão).

## Arquivos da Release

| Arquivo | Conteúdo |
|---|---|
| `ja.json` (ou `ja-n5.json`…`ja-n2.json` se passar de 8 MB) | ~8.000 palavras N5–N2: escrita, leitura em kana, significados em inglês e alemão, classe, exemplo, nível; e os kanji (on/kun, significados com português quando existe) |
| `de.json` (ou `de-a1.json`…) | ~6.000 palavras mais frequentes: artigo, plural, Präteritum, Partizip II, IPA, significado em inglês, exemplo |
| `ja-audio-001.mp3`… / `de-audio-001.mp3`… | Pacotes MP3 de até 10 MB (~300 palavras cada) |
| `ja-audio-indice.json` / `de-audio-indice.json` | Início e fim (ms) de cada palavra dentro do pacote |
| `ja-tatoeba.json` / `de-tatoeba.json` + `*-tatoeba-NNN.mp3` | Frases reais do Tatoeba com gravação nativa (licença aberta) e tradução em português |
| `ja-furigana.json` | Furigana (kuroshiro) das frases do app e do Tatoeba |
| `LICENCAS.md` | Origem e licença de cada base e de cada áudio |

Cada palavra traz `audio: {pacote, ini_ms, fim_ms, tipo}` (`tipo` = `nativo` ou `sintetico`).
Áudio nativo: Wikimedia Commons (Wiktionary e Lingua Libre). Japonês sem gravação: VOICEVOX
(crédito obrigatório: VOICEVOX:四国めたん).

## No app
O código do app está em `app/index.html`. `node frases.js app/index.html > frases.json` lista as frases fixas que ele fala;
o `gerar` grava todas com voz sintética (VOICEVOX no japonês, Piper/Thorsten no alemão).

`python montar_app.py saida app` gera, a partir de uma Release baixada em `saida/`, os arquivos que o app usa
(`audio-mapa.json`, `dic-ja.json`, `dic-de.json`, pacotes MP3 e `LICENCAS.md`); eles são publicados junto do
Artifact, na pasta `dados/`.

## Como rodar
Celular: **Actions → gerar → Run workflow**. Leva de 1 a 3 horas (o áudio sintético é a parte lenta).
Local: `pip install -r requirements.txt && python gerar.py` (precisa de ffmpeg e do VOICEVOX em `localhost:50021`).
Testes: `python -m pytest tests`.

## Language Master 2 (app instalável) — pasta `lm2/`
App novo, num arquivo só, que roda no celular e no DeX sem o Claude: pomodoro, escuta em 3 passadas, revisão espaçada,
fala, liga com rivais e o Jogo (aba 戦): a revisão e as palavras novas viram uma expedição RPG em pixel art. Dados no próprio aparelho (backup em Progresso).

- Endereço (depois de ligar o GitHub Pages): `https://pedroloopz.github.io/language_Master/lm2/`
- Ligar o Pages (uma vez): **Settings → Pages → Source: Deploy from a branch → main → / (root) → Save**.
- Instalar: abrir o endereço no Chrome → ⋮ → **Instalar app**.
- `lm2/index.html` é o app pronto; `lm2/src/` tem o código separado por partes e o `build.py` que monta o `index.html`.
- `lm2/audio/` tem os áudios das palavras (cortes da Release; créditos em `lm2/audio/CREDITOS.md`); sem clipe, o app usa a voz do aparelho.
- Ao mudar o app, suba o `CACHE` em `lm2/sw.js` para o celular baixar a versão nova.
- `lm2/dados/`: `audio.json` (mapa dos áudios das palavras do catálogo) e `exemplos.json` (frases de exemplo; o app carrega depois de abrir).
  O workflow **lm2-exemplos** refaz o `exemplos.json` com frases do Tatoeba traduzidas para o português (dia 5 de cada mês e à mão).
- Workflows de áudio: **lm2-audio-palavras** (corta os clipes das palavras da Release nova; roda sozinho depois do `gerar`) e **lm2-audio-frases** (grava as frases do app com VOICEVOX no japonês e Supertonic 3 no alemão, uma voz por personagem do Jogo e narradores alternados, todo sintético; o alemão é conferido pelo Whisper e regravado se não der para entender; `lm2/audio/f/`, `lm2/dados/audio-frases.json`).
- `lm2/audio/m/`: músicas do Jogo, escritas e geradas por `lm2/src/musica.py` (à mão; só quando a música mudar).
- Backup do progresso (v4.1): Progresso → Backup automático grava num repositório **privado** de quem usa. A chave fica só no aparelho; o app recusa repositório público.
- O workflow **lm2-teste** roda a cada mudança em `lm2/`: confere o build, o FSRS e percorre o app no celular e no DeX (inclusive uma expedição do Jogo).
- `lm2/gemini/` ficou só como arquivo: o app não gera mais relatório para o Gemini.
- O app antigo (`app/index.html`) e o workflow `gerar` continuam iguais.
