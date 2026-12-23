"""Áudio gravado (voz sintética) de todas as frases do Language Master 2: um MP3 curto por frase.

Japonês: VOICEVOX (vários personagens), com a leitura conferida contra o kana do app. Alemão: Supertonic 3 (cinco vozes
de mulher e cinco de homem), com cada gravação ouvida pelo Whisper: se ele não entender a frase, grava de novo.
Cada personagem do jogo tem a sua voz; as frases de estudo alternam narradores, para o ouvido não se acostumar com uma
pessoa só; um trecho longo fica sempre com o mesmo. As frases, com leitura e voz pedida, vêm de lm2/src/frases_app.js.
Roda no GitHub Actions (workflow lm2-audio-frases), dividido em partes. Só grava o que ainda não existe na VERSAO atual
(o áudio antigo continua valendo até ser trocado).
Saída: lm2/audio/f/<hash>.mp3, lm2/dados/audio-frases.json {"ja|frase": "audio/f/<hash>.mp3"}
e lm2/audio/f/CREDITOS.md. Todo áudio daqui é sintético (marcado assim nos créditos).
Uso, da raiz: python lm2/src/audio_frases.py grava ja 0 1   (língua, parte, total de partes; os MP3 vão para novo/)
              python lm2/src/audio_frases.py junta          (leva novo/ para lm2/audio/f e refaz o índice)
"""
import difflib
import hashlib
import io
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

import requests

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
import audio  # noqa: E402  (endereço do VOICEVOX e so_kana, a leitura comparável)
import comum  # noqa: E402

PASTA = RAIZ / "lm2" / "audio" / "f"
NOVO = RAIZ / "novo"
MAPA = RAIZ / "lm2" / "dados" / "audio-frases.json"
MINUTOS = float(os.environ.get("MINUTOS", "300"))
VERSAO = "2"          # mudou a voz ou a qualidade? suba o número e tudo é regravado aos poucos
TAXA, KBPS, LUFS, PICO = 24000, "48k", -17.0, -1.5
ECO = "aecho=0.9:0.5:60:0.14"

# (personagem do VOICEVOX, estilo, ajustes da fala, efeito do ffmpeg)
JA_NARRA = [("四国めたん", "ノーマル", {}, ""), ("玄野武宏", "ノーマル", {}, ""),
            ("九州そら", "ノーマル", {}, ""), ("春日部つむぎ", "ノーマル", {}, "")]
JA = {
    "palavra": ("四国めたん", "ノーマル", {"speedScale": .95}, ""),
    "kitsu": ("ずんだもん", "ノーマル", {"speedScale": .97}, ""),
    "gasha": ("玄野武宏", "ノーマル", {"speedScale": .88, "pitchScale": -.09}, ECO),
    "tengu": ("玄野武宏", "ツンギレ", {"speedScale": .95}, ""),
    "kyubi": ("九州そら", "ノーマル", {"speedScale": .9, "intonationScale": 1.15}, ""),
    "karakasa": ("春日部つむぎ", "ノーマル", {"speedScale": 1.03, "intonationScale": 1.25}, ""),
    "orochi": ("玄野武宏", "ノーマル", {"speedScale": .85, "pitchScale": -.12}, ECO),
    "sombra": ("玄野武宏", "ノーマル", {"speedScale": .86, "pitchScale": -.05, "intonationScale": .8}, ECO),
}
# (voz do Supertonic, velocidade, efeito do ffmpeg)
TOM = "rubberband=pitch={}:formant=shifted"
DE_NARRA = [("F1", 1.0, ""), ("M1", 1.0, ""), ("F2", 1.0, ""), ("M4", 1.0, ""), ("F3", 1.0, ""), ("M3", 1.0, "")]
DE = {
    "palavra": ("F2", .92, ""),
    "minna": ("F5", .98, ""),
    "lindwurm": ("M2", .88, TOM.format(.90)),
    "golem": ("M5", .86, TOM.format(.86)),
    "erlkoenig": ("M3", .90, ECO),
    "hexe": ("F4", 1.0, TOM.format(1.10)),
    "sombra": ("M5", .88, TOM.format(.94) + "," + ECO),
}


def voz_de(l, texto, pedido):
    """Voz da frase: a do personagem, a do trecho (@id) ou um narrador sorteado sempre igual pelo texto."""
    fixas, narra = (JA, JA_NARRA) if l == "ja" else (DE, DE_NARRA)
    if pedido in fixas:
        return fixas[pedido]
    base = pedido if pedido.startswith("@") else texto
    return narra[int(hashlib.md5(base.encode()).hexdigest(), 16) % len(narra)]


def nome(l, texto, voz):
    return hashlib.md5(f"{VERSAO}|{l}|{texto}|{voz}".encode()).hexdigest()[:12] + ".mp3"


def acabamento(wav, efeito, destino):
    """Corta o silêncio das pontas, aplica o efeito, iguala o volume (LUFS) e deixa uma folga curta no começo e no fim
    (fone Bluetooth engole os primeiros instantes)."""
    corta = "silenceremove=start_periods=1:start_silence=0.09:start_threshold=-55dB"   # guarda 90 ms: f, v, h e s começam baixinho
    limpo = f"aresample={TAXA},{corta},areverse,{corta},areverse"
    if efeito:
        limpo += "," + efeito
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-af", limpo, "-ac", "1", "-ar", str(TAXA), "-f", "s16le",
                          "pipe:1"], input=wav, capture_output=True, check=True).stdout
    dur = len(pcm) / 2 / TAXA
    if not .15 < dur < 40:
        raise ValueError(f"duração estranha: {dur:.2f}s")
    cru = ["-f", "s16le", "-ar", str(TAXA), "-ac", "1", "-i", "pipe:0"]
    med = subprocess.run(["ffmpeg", "-hide_banner", *cru, "-af", "apad=whole_dur=1,loudnorm=print_format=json", "-f", "null", "-"],
                         input=pcm, capture_output=True, check=True).stderr.decode()
    m = json.loads(med[med.rindex("{"):med.rindex("}") + 1])
    ganho = min(LUFS - float(m["input_i"]), PICO - float(m["input_tp"]) + 4)    # o limitador segura até 4 dB de pico
    teto = 10 ** (PICO / 20)
    subprocess.run(["ffmpeg", "-v", "error", "-y", *cru, "-af",
                    f"volume={ganho:.2f}dB,alimiter=limit={teto:.3f}:level=0:attack=2:release=40,adelay=40,apad=pad_dur=0.06",
                    "-c:a", "libmp3lame", "-b:a", KBPS, str(destino)], input=pcm, check=True)


# ---------- japonês
ESTILOS = {}
LEITURA = {"kana": 0, "duvida": [], "notas": []}


def estilo(quem, qual):
    if not ESTILOS:
        for p in requests.get(f"{audio.VOICEVOX}/speakers", timeout=60).json():
            for s in p["styles"]:
                ESTILOS[(p["name"], s["name"])] = s["id"]
    return ESTILOS[(quem, qual)]


def consulta(texto, sid):
    r = requests.post(f"{audio.VOICEVOX}/audio_query", params={"text": texto, "speaker": sid}, timeout=60)
    r.raise_for_status()
    q = r.json()
    return q, audio.so_kana("".join(m["text"] for ap in q["accent_phrases"] for m in ap["moras"]))


def falar_ja(texto, kana, voz):
    """O VOICEVOX lê o texto com kanji (melhor entonação); se a leitura não bate com a do app, usa o kana."""
    quem, qual, ajustes, efeito = voz
    sid = estilo(quem, qual)
    texto = re.sub(r"[AB]：", "。", texto).strip("。") if "A：" in texto else texto
    kana = re.sub(r"[AB]：", "。", kana).strip("。")
    texto = texto.replace("しようが", "仕様が")      # senão ele lê しょうが
    q, lida = consulta(texto, sid)
    if kana:
        certa = audio.so_kana(re.sub(r"\s", "", kana))
        if lida != certa:
            LEITURA["kana"] += 1
            q2, lida2 = consulta(re.sub(r"\s", "", kana), sid)
            q3, lida3 = consulta(re.sub(r"\s+", "、", kana.strip()), sid) if lida2 != certa and " " in kana else (None, None)
            if lida3 == certa:
                q = q3
                for ap in q["accent_phrases"]:       # a vírgula só serviu para separar as palavras: encurta a pausa
                    if ap.get("pause_mora"):
                        ap["pause_mora"]["vowel_length"] *= .15
            else:
                q = q2
                if lida2 != certa:
                    LEITURA["duvida"].append(f"{texto} → {lida2} (esperado {certa})")
    q.update({"outputSamplingRate": TAXA, "outputStereo": False, "prePhonemeLength": .05, "postPhonemeLength": .08, **ajustes})
    w = requests.post(f"{audio.VOICEVOX}/synthesis", params={"speaker": sid}, json=q, timeout=180)
    w.raise_for_status()
    return w.content, efeito


# ---------- alemão
POR_EXTENSO = {"1824": "achtzehnhundertvierundzwanzig", "1876": "achtzehnhundertsechsundsiebzig", "1990": "neunzehnhundertneunzig",
               "2020": "zweitausendzwanzig", "24. Dezember": "vierundzwanzigsten Dezember", "18": "achtzehn", "9": "neun",
               "Elisabeth II.": "Elisabeth die Zweite", "Ramses II.": "Ramses dem Zweiten.", "Dr.": "Doktor", "Mr.": "Mister"}
MOTOR = {}


def dito_de(texto):
    """O que a voz deve falar: sem aspas, sem notas entre parênteses, números por extenso."""
    t = re.sub(r"\s*[(\[][^)\]]*[)\]]", "", texto)
    for k in sorted(POR_EXTENSO, key=len, reverse=True):
        t = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", POR_EXTENSO[k], t)
    t = re.sub(r"[„“”\"‚‘»«]|'(?=\W|$)|(?<=\s)'", "", t).replace("…", "").replace(" / ", ", ").replace("/", " oder ").strip()
    return t if t[-1:] in ".!?" else t + "."


def so_letras(t):
    from num2words import num2words
    t = re.sub(r"\d+", lambda m: num2words(int(m[0]), lang="de", to="year" if 1100 <= int(m[0]) < 2000 else "cardinal"), t.lower()).replace("ß", "ss")
    return re.sub(r"[^a-zäöü]", "", t)


def entendido(wav, certo):
    """0 a 1: quanto o Whisper entendeu da frase, comparando só as letras."""
    if "ouvido" not in MOTOR:
        from faster_whisper import WhisperModel
        MOTOR["ouvido"] = WhisperModel("small", compute_type="int8")
    import numpy as np
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "pipe:1"],
                                     input=wav, capture_output=True, check=True).stdout, np.float32)
    seg, _ = MOTOR["ouvido"].transcribe(x, language="de", beam_size=1, temperature=0, without_timestamps=True, condition_on_previous_text=False)
    ouviu = " ".join(s.text for s in seg).strip()
    return difflib.SequenceMatcher(None, so_letras(ouviu), so_letras(certo), autojunk=False).ratio(), ouviu


def grava_de(texto, voz, destino):
    import numpy as np
    import soundfile as sf
    if "voz" not in MOTOR:
        from supertonic import TTS
        MOTOR["voz"] = TTS(auto_download=True)
    qual, vel, efeito = voz
    # palavra solta é curta demais para algumas vozes: se uma não sai clara, a próxima tentativa troca de voz
    vozes = [qual, qual, "M4", "F1", "M1", "F3", "M3", "F5"] if voz == DE["palavra"] else [qual] * 5
    dito, melhor, prova = dito_de(texto), (-1, None, ""), destino.with_suffix(".prova.mp3")
    if len(so_letras(dito)) < 2:
        raise ValueError("nada para falar")
    for tentativa, v in enumerate(vozes):                   # o motor sorteia cada fala: fica a mais bem entendida
        np.random.seed(int(hashlib.md5(f"{dito}{tentativa}".encode()).hexdigest()[:8], 16))
        x, _ = MOTOR["voz"].synthesize(dito, voice_style=MOTOR["voz"].get_voice_style(voice_name=v), lang="de", total_steps=12, speed=vel)
        b = io.BytesIO()
        sf.write(b, np.asarray(x).squeeze(), MOTOR["voz"].sample_rate, format="WAV", subtype="PCM_16")
        acabamento(b.getvalue(), efeito, prova)     # confere o arquivo pronto, já com corte, efeito e compressão
        nota, ouviu = entendido(prova.read_bytes(), dito)
        if nota > melhor[0]:
            melhor = (nota, prova.read_bytes(), ouviu)
        if nota >= .96:
            break
    prova.unlink()
    destino.write_bytes(melhor[1])
    LEITURA["notas"].append(melhor[0])
    if melhor[0] < .9:
        LEITURA["duvida"].append(f"{melhor[0]:.2f} {dito} → {melhor[2]}")


def lista():
    return json.loads(subprocess.run(["node", str(RAIZ / "lm2" / "src" / "frases_app.js")], capture_output=True, text=True, check=True).stdout)


def grava(l, parte, partes):
    NOVO.mkdir(exist_ok=True)
    fim, feitas, falhas = time.time() + MINUTOS * 60, 0, []
    for n, (texto, kana, pedido, escrita) in enumerate(lista()[l]):
        voz = voz_de(l, texto, pedido)
        arq = nome(l, texto, voz)
        if n % partes != parte or (PASTA / arq).exists():
            continue
        if time.time() > fim:
            comum.log(f"{l}: limite de tempo; o resto fica para a próxima rodada")
            break
        try:
            if l == "ja":
                acabamento(*falar_ja(escrita or texto, kana, voz), NOVO / arq)
            else:
                grava_de(texto, voz, NOVO / arq)
            feitas += 1
            if feitas % 100 == 0:
                comum.log(f"{l}: {feitas} frases gravadas")
        except Exception as e:  # uma frase ruim não para o resto
            (NOVO / arq).unlink(missing_ok=True)
            falhas.append(f"{texto[:50]} — {e!r}")
    print(f"{l} {parte + 1}/{partes}: gravadas {feitas}; falhas {len(falhas)}", *falhas[:20], sep="\n  ")
    if LEITURA["notas"]:
        print(f"entendimento médio do Whisper: {sum(LEITURA['notas']) / len(LEITURA['notas']):.3f}")
    print(f"lidas pelo kana: {LEITURA['kana']}; para conferir: {len(LEITURA['duvida'])}", *LEITURA["duvida"][:150], sep="\n  ")


def junta():
    PASTA.mkdir(parents=True, exist_ok=True)
    for f in NOVO.rglob("*.mp3"):
        shutil.move(str(f), PASTA / f.name)
    antigo = json.loads(MAPA.read_text(encoding="utf-8")) if MAPA.exists() else {}
    mapa, total, novas = {}, 0, 0
    for l, frases in lista().items():
        for texto, _, pedido, _ in frases:
            total += 1
            chave, v = f"{l}|{texto}", f"audio/f/{nome(l, texto, voz_de(l, texto, pedido))}"
            if (RAIZ / "lm2" / v).exists():
                mapa[chave], novas = v, novas + 1
            elif chave in antigo and (RAIZ / "lm2" / antigo[chave]).exists():
                mapa[chave] = antigo[chave]
    ficam = set(mapa.values())
    for f in PASTA.glob("*.mp3"):                # áudio trocado por outro ou de frase que saiu do app
        if f"audio/f/{f.name}" not in ficam:
            f.unlink()
    MAPA.write_text(json.dumps(mapa, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    vozes = ", ".join(sorted({f"**VOICEVOX:{v[0]}**" for v in [*JA_NARRA, *JA.values()]}))
    (PASTA / "CREDITOS.md").write_text(
        "# Áudio das frases (lm2/audio/f) — todo sintético, gerado por computador\n\n"
        f"- Japonês: {vozes}. Uso livre com este crédito, inclusive comercial (termos do VOICEVOX e de cada voz).\n"
        "- Alemão: **Supertonic 3** (Supertone Inc.), modelo com licença BigScience Open RAIL-M, vozes prontas F1–F5 e M1–M5.\n"
        "- Algumas falas do jogo têm tom e eco alterados.\n\n"
        f"{sum(1 for k in mapa if k.startswith('ja|'))} frases em japonês, "
        f"{sum(1 for k in mapa if k.startswith('de|'))} em alemão.\n", encoding="utf-8")
    print(f"com áudio: {len(mapa)} de {total}; na versão nova: {novas}")


if __name__ == "__main__":
    if sys.argv[1] == "junta":
        junta()
    else:
        grava(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
