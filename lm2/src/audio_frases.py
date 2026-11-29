"""Áudio gravado (voz sintética) de todas as frases do Language Master 2: um MP3 curto por frase.

Japonês: VOICEVOX:四国めたん (mesma voz do workflow gerar). Alemão: Piper, voz Thorsten (CC0).
Roda no GitHub Actions (workflow lm2-audio-frases). As frases vêm de lm2/src/frases_app.js
(conteúdo do app, exemplos e ações do Mundo 3D). Só grava o que ainda não existe, então pode
rodar várias vezes até completar (para sozinho perto do limite de tempo e salva o que fez).
Saída: lm2/audio/f/<hash>.mp3, lm2/dados/audio-frases.json {"ja|frase": "audio/f/<hash>.mp3"}
e lm2/audio/f/CREDITOS.md. Todo áudio daqui é sintético (marcado assim nos créditos).
Uso: python lm2/src/audio_frases.py   (da raiz; precisa do VOICEVOX em localhost:50021 e da voz do Piper)
"""
import hashlib
import json
import os
import pathlib
import subprocess
import sys
import time

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
import audio  # noqa: E402  (sintetizar do VOICEVOX, falar_de do Piper, para_pcm)
import comum  # noqa: E402

PASTA = RAIZ / "lm2" / "audio" / "f"
MAPA = RAIZ / "lm2" / "dados" / "audio-frases.json"
MINUTOS = float(os.environ.get("MINUTOS", "150"))


def nome(l, texto):
    return hashlib.md5(f"{l}|{texto}".encode()).hexdigest()[:12] + ".mp3"


def mp3(pcm, destino):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(audio.TAXA), "-ac", "1", "-i", "pipe:0",
                    "-c:a", "libmp3lame", "-b:a", "24k", str(destino)], input=pcm, check=True)


def main():
    frases = json.loads(subprocess.run(["node", str(RAIZ / "lm2" / "src" / "frases_app.js")],
                                       capture_output=True, text=True, check=True).stdout)
    PASTA.mkdir(parents=True, exist_ok=True)
    mapa = json.loads(MAPA.read_text(encoding="utf-8")) if MAPA.exists() else {}
    t0, feitas, falhas = time.time(), 0, 0
    falar = None
    for l in ("ja", "de"):
        for texto, kana in frases[l]:
            arq = PASTA / nome(l, texto)
            chave = f"{l}|{texto}"
            if arq.exists():
                mapa[chave] = f"audio/f/{arq.name}"
                continue
            if time.time() - t0 > MINUTOS * 60:
                comum.log("limite de tempo: o resto fica para a próxima rodada")
                break
            try:
                if l == "ja":
                    pcm = audio.sintetizar(texto, kana, max_seg=30)
                else:
                    falar = falar or audio.falar_de()
                    pcm = audio.para_pcm(falar(texto), max_seg=30)
                mp3(pcm, arq)
                mapa[chave] = f"audio/f/{arq.name}"
                feitas += 1
                if feitas % 200 == 0:
                    comum.log(f"{feitas} frases gravadas")
            except Exception as e:  # uma frase ruim não para o resto
                falhas += 1
                if falhas <= 5:
                    comum.log(f"falhou ({l}): {texto[:40]} — {e!r}")
    validas = {k: v for k, v in mapa.items() if (RAIZ / "lm2" / v).exists()}
    MAPA.write_text(json.dumps(validas, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (PASTA / "CREDITOS.md").write_text(
        "# Áudio das frases (lm2/audio/f) — todo sintético\n\n"
        "- Japonês: voz sintética **VOICEVOX:四国めたん** (termos do VOICEVOX e da voz).\n"
        "- Alemão: voz sintética **Piper, Thorsten** (de_DE-thorsten-medium, CC0).\n\n"
        f"{sum(1 for k in validas if k.startswith('ja|'))} frases em japonês, "
        f"{sum(1 for k in validas if k.startswith('de|'))} em alemão.\n", encoding="utf-8")
    total = len(frases["ja"]) + len(frases["de"])
    print(f"gravadas agora: {feitas}; com áudio: {len(validas)} de {total}; falhas: {falhas}")


if __name__ == "__main__":
    main()
