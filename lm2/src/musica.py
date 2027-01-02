"""Trilha do Jogo e da abertura (Language Master 2): 9 músicas curtas em loop, tocadas por instrumentos do FluidR3 GM (licença MIT).

Melodias: "Sakura Sakura" (tradicional japonesa) na vila japonesa e o Minueto em sol de Christian Petzold (1725, do
caderno de Anna Magdalena Bach) na vila alemã, ambas em domínio público; o motivo do baixo do chefão alemão é o do
"Erlkönig" de Schubert (1815, domínio público). As outras melodias e todos os arranjos foram escritos para o app.
Uso (à mão, só quando a música mudar): apt install fluidsynth fluid-soundfont-gm && pip install mido numpy && python lm2/src/musica.py
Saída: lm2/audio/m/<nome>.mp3 e lm2/audio/m/loops.json {nome: segundos do loop}. O arquivo tem uma sobra de SOBRA s em
cada ponta com a continuação da própria música, então o loop não tem emenda (loopStart=SOBRA, loopEnd=SOBRA+segundos).
"""
import json
import pathlib
import random
import re
import subprocess
import sys
import tempfile
import wave

import mido
import numpy as np

SAIDA = pathlib.Path(__file__).resolve().parents[1] / "audio" / "m"
SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
SOBRA, TPB = .25, 480
BASE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
KOTO, SHAMISEN, SHAKU, TAIKO, FLAUTA, HARPA, VIOLAO, CELLO, CORDAS, PIZZ, OBOE, TROMPA, TIMPANO, CELESTA, VIOLINO = \
    107, 106, 77, 116, 73, 46, 24, 42, 48, 45, 68, 60, 47, 8, 40


def altura(n):
    m = re.fullmatch(r"([A-G])([#b]?)(\d)", n)
    return BASE[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * (int(m[3]) + 1)


def le(txt, u=1.0):
    """'A5/1.5 r/1 C4+E4/2' -> [(notas, duração em tempos)]; u = valor da unidade em tempos."""
    out = []
    for tok in txt.replace("|", " ").split():
        n, d = tok.split("/")
        out.append(([] if n == "r" else [altura(x) for x in n.split("+")], float(d) * u))
    return out


class Musica:
    def __init__(s, bpm, tempos, semente=1):
        s.bpm, s.tempos, s.notas, s.canal, s.r = bpm, tempos, [], {}, random.Random(semente)

    def toca(s, inst, seq, ini=0.0, vel=80, pan=64, legato=.95, oit=0, solto=.012):
        c = s.canal.setdefault((inst, pan), len(s.canal) + (len(s.canal) >= 9))
        t = ini
        for ns, d in seq:
            for k, n in enumerate(ns):
                forte = 6 if abs(t - round(t / 4) * 4) < .01 else 0
                s.notas.append((max(0, t + s.r.uniform(0, solto) + k * .02), d * legato, n + 12 * oit, max(20, min(120, vel + forte + s.r.randint(-6, 6))), c))
            t += d
        return t

    def grava(s, nome, lufs=-20):
        fim = max(t for t, *_ in s.notas)
        assert fim < s.tempos, (nome, fim, s.tempos)
        seg = s.tempos * 60 / s.bpm
        mid = mido.MidiFile(ticks_per_beat=TPB)
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        ev = [(0, 0, mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(s.bpm)))]
        for (inst, pan), c in s.canal.items():
            ev += [(0, 0, mido.Message("program_change", program=inst, channel=c)), (0, 0, mido.Message("control_change", control=10, value=pan, channel=c)),
                   (0, 0, mido.Message("control_change", control=91, value=62, channel=c))]
        for volta in range(3):           # toca 3 vezes; fica a do meio, já com o eco da anterior
            for t, d, n, v, c in s.notas:
                a = t + volta * s.tempos
                ev += [(a, 2, mido.Message("note_on", note=n, velocity=v, channel=c)), (a + max(.05, d), 1, mido.Message("note_off", note=n, velocity=0, channel=c))]
        ant = 0
        for t, _, m in sorted(ev, key=lambda e: (e[0], e[1])):
            tk = round(t * TPB)
            tr.append(m.copy(time=tk - ant))
            ant = tk
        with tempfile.TemporaryDirectory() as d:
            mid.save(f"{d}/a.mid")
            subprocess.run(["fluidsynth", "-ni", "-q", "-g", ".6", "-r", "44100", "-o", "synth.reverb.room-size=0.55", "-o", "synth.reverb.level=0.5",
                            "-F", f"{d}/a.wav", SF2, f"{d}/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            with wave.open(f"{d}/a.wav") as w:
                x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32)
            n, b, f = round(seg * 44100), round(SOBRA * 44100), round(.18 * 44100)
            y = x[n - b:2 * n + b].copy()
            y[b + n:] = x[n:n + b]                            # depois do fim vem o começo
            k = np.linspace(0, 1, f)[:, None]                 # e o fim se funde com o que tocou antes do começo
            y[b + n - f:b + n] = y[b + n - f:b + n] * (1 - k) + x[n - f:n] * k
            pcm = y.round().astype(np.int16).tobytes()
            cru = ["-f", "s16le", "-ar", "44100", "-ac", "2", "-i", "pipe:0"]
            med = subprocess.run(["ffmpeg", "-hide_banner", *cru, "-af", "loudnorm=print_format=json", "-f", "null", "-"], input=pcm, capture_output=True, check=True).stderr.decode()
            m = json.loads(med[med.rindex("{"):med.rindex("}") + 1])
            g = min(lufs - float(m["input_i"]), -1 - float(m["input_tp"]))
            SAIDA.mkdir(parents=True, exist_ok=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", *cru, "-af", f"volume={g:.2f}dB", "-c:a", "libmp3lame", "-b:a", "80k",
                            str(SAIDA / f"{nome}.mp3")], input=pcm, check=True)
        print(f"{nome}: {seg:.1f}s, {len(s.notas)} notas, {len(s.canal)} instrumentos, {m['input_i']} LUFS → {lufs}")
        return round(seg, 6)


def repete(padrao, vezes):
    return le(padrao) * vezes


def acorde(c):
    """'Dm' -> graves/médias do acorde."""
    m = re.fullmatch(r"([A-G][#b]?)(m?)", c)
    f = altura(m[1] + "3")
    return f, f + (3 if m[2] else 4), f + 7


def bateria(mu, inst, compassos, tempos, golpes, ini=0, vel=70, pan=64):
    for b in range(compassos):
        for t, n, v in golpes:
            mu.toca(inst, [([altura(n)], .5)], ini + b * tempos + t, vel + v, pan)


# ---------------------------------------------------------------- abertura do app (melodia e arranjo originais: koto e violão juntos)
def abertura():
    mu = Musica(74, 20 * 4, 21)
    ca, cb, cc = "D A Bm G D G Em A".split(), "Bm F#m G D G D Em A".split(), "G D Em D".split()
    a = """F#5/1.5 E5/.5 D5/1 A4/1 | E5/3 r/.5 D5/.5 | D5/1 B4/.5 D5/.5 F#5/1.5 E5/.5 | D5/1 B4/3 |
           A4/.5 D5/.5 F#5/1 A5/1.5 F#5/.5 | G5/1 F#5/.5 E5/.5 D5/2 | E5/1 G5/.5 F#5/.5 E5/1 B4/1 | C#5/1 E5/3"""
    b = """B5/1.5 A5/.5 F#5/2 | A5/1 F#5/.5 E5/.5 C#5/2 | B4/.5 D5/.5 G5/1 F#5/1 E5/1 | F#5/3 r/1 |
           B5/1 A5/.5 G5/.5 D5/1 G5/1 | A5/1.5 F#5/.5 D5/2 | E5/1 F#5/.5 G5/.5 B5/1 A5/1 | E5/1.5 D5/.5 E5/1 C#5/1"""
    c = "D5/4 | F#5/2 A5/2 | G5/1 F#5/1 E5/2 | D5/3 r/1"
    mu.toca(KOTO, le(a), 0, 76, 56)
    mu.toca(FLAUTA, le(b), 32, 62, 72, .96)
    mu.toca(KOTO, le(c), 64, 70, 56)
    mu.toca(CELESTA, le("r/2 A5/.5 D6/.5 r/1 | r/4") * 4, 0, 32, 88)
    for cs, t in ((ca, 0), (cb, 32), (cc, 64)):
        mu.toca(VIOLAO, arpejo(cs, (0, 1, 2, 3, 4, 3, 2, 1), .5), t, 50, 76)
        mu.toca(CORDAS, colchao(cs, 4), t, 30 if t else 24, 64, .99)
        mu.toca(CELLO, baixo(cs, 4), t, 42, 64, .98)
    return mu.grava("abertura", -21)


# ---------------------------------------------------------------- japonês
def ja_vila():
    sak = """A4/1 A4/1 B4/2 | A4/1 A4/1 B4/2 | A4/1 B4/1 C5/1 B4/1 | A4/1 B4/.5 A4/.5 F4/2 | E4/1 C4/1 E4/1 F4/1 | E4/1 E4/.5 C4/.5 B3/2 |
             A4/1 B4/1 C5/1 B4/1 | A4/1 B4/.5 A4/.5 F4/2 | E4/1 C4/1 E4/1 F4/1 | E4/1 E4/.5 C4/.5 B3/2 | A4/1 A4/1 B4/2 | A4/1 A4/1 B4/2 |
             E4/1 F4/1 B4/.5 A4/.5 F4/1 | E4/4"""
    mu = Musica(80, 32 * 4, 3)
    baixo = ["A2 E3 A3 E3", "A2 E3 A3 E3", "A2 E3 A3 E3", "F2 C3 F3 C3", "A2 E3 A3 E3", "E2 B2 E3 B2", "A2 E3 A3 E3", "F2 C3 F3 C3",
             "A2 E3 A3 E3", "E2 B2 E3 B2", "A2 E3 A3 E3", "A2 E3 A3 E3", "F2 C3 F3 C3", "E2 B2 E3 B2"]
    anda = " ".join(f"{n}/1" for b in baixo for n in b.split())
    mu.toca(KOTO, le(sak), 0, 78, 58)
    mu.toca(HARPA, le(anda), 0, 44, 74)
    ponte = "E4/.5 F4/.5 A4/.5 B4/.5 C5/.5 E5/.5 C5/.5 B4/.5 | A4/.5 F4/.5 E4/3"
    mu.toca(KOTO, le(ponte), 56, 66, 58)
    mu.toca(HARPA, le("A2/1 E3/1 A3/1 E3/1 | E2/1 B2/1 E3/1 B2/1"), 56, 44, 74)
    mu.toca(HARPA, le("A2/1 E3/1 A3/1 E3/1 | E2/1 B2/1 E3/1 F3/1"), 120, 44, 74)
    mu.toca(SHAKU, le(sak), 64, 66, 66, .98)
    arp = []
    for b in baixo:                      # segunda volta: flauta de bambu na melodia, koto em colcheias
        x = [altura(n) for n in b.split()]
        arp += [([n], .5) for n in (x[0] + 12, x[1] + 12, x[2] + 12, x[1] + 12, x[2] + 12, x[1] + 12, x[2] + 12, x[1] + 12)]
    mu.toca(KOTO, arp, 64, 46, 58)
    mu.toca(HARPA, le(anda), 64, 40, 74)
    mu.toca(KOTO, le("B3/.5 C4/.5 E4/.5 F4/.5 A4/.5 B4/.5 A4/.5 F4/.5 | E4/4"), 120, 60, 58)
    return mu.grava("ja_vila")


def ja_luta1():
    mu = Musica(100, 32 * 4, 5)
    base = "D4/.5 r/.5 A4/.5 D4/.5 Bb4/.5 A4/.5 G4/.5 A4/.5 | D4/.5 r/.5 A4/.5 D4/.5 Eb4/.5 D4/.5 A3/.5 D4/.5"
    sobe = "G4/.5 r/.5 D5/.5 G4/.5 Eb5/.5 D5/.5 Bb4/.5 D5/.5 | A3/.5 r/.5 A4/.5 D4/.5 Eb4/.5 D4/.5 A3/.5 D4/.5"
    a = """A5/1.5 Bb5/.5 A5/2 | G5/1 A5/.5 G5/.5 Eb5/1 D5/1 | D5/1.5 Eb5/.5 G5/2 | A5/3 r/1 |
           Bb5/1.5 A5/.5 G5/1 A5/1 | G5/.5 Eb5/.5 D5/2 r/1 | Eb5/1 G5/1 Eb5/.5 D5/.5 Bb4/1 | D5/3 r/1"""
    b = """D5/.5 Eb5/.5 G5/.5 A5/.5 Bb5/1 A5/1 | G5/.5 A5/.5 G5/.5 Eb5/.5 D5/2 | A4/.5 Bb4/.5 D5/.5 Eb5/.5 G5/1 Eb5/1 | D5/3 r/1 |
           A5/.5 Bb5/.5 D6/1 Bb5/1 A5/1 | G5/1 Bb5/.5 A5/.5 G5/.5 Eb5/.5 D5/1 | Eb5/1 D5/.5 Bb4/.5 A4/1 Bb4/1 | D5/3 r/1"""
    mu.toca(SHAMISEN, repete(base, 4), 0, 58, 50)
    mu.toca(SHAKU, le(a), 0, 66, 70, .97)
    mu.toca(SHAMISEN, repete(base + " | " + sobe, 2), 32, 54, 50)
    mu.toca(KOTO, le(b), 32, 78, 74)
    mu.toca(SHAMISEN, repete(base, 4), 64, 58, 50)
    mu.toca(SHAKU, le(a), 64, 68, 70, .97)
    mu.toca(KOTO, le("r/2 D5/.5 A4/.5 r/1 | r/2 Bb4/.5 A4/.5 r/1") * 4, 64, 50, 78)
    mu.toca(SHAMISEN, repete(base + " | " + sobe, 2), 96, 54, 50)
    mu.toca(KOTO, le(b), 96, 76, 74)
    mu.toca(SHAKU, le("D5/4 | A4/4 | G4/4 | D5/4 | Bb4/4 | G4/4 | Eb4/4 | D4/3 r/1"), 96, 44, 40, .98)
    mu.toca(CELLO, le("D3/4 D3/4 G2/4 D3/4 G2/4 D3/4 Eb3/4 D3/4") * 4, 0, 46, 64, .98)
    bateria(mu, TAIKO, 32, 4, [(0, "D3", 8), (1.5, "D3", -14), (2, "G3", -6), (3.5, "D3", -18)], vel=62)
    return mu.grava("ja_luta1")


def ja_luta2():
    mu = Musica(94, 32 * 4, 7)
    k1, k2 = "G3/.5 D4/.5 G4/.5 D4/.5 A4/.5 G4/.5 D4/.5 B3/.5", "E3/.5 B3/.5 E4/.5 B3/.5 G4/.5 E4/.5 B3/.5 G3/.5"
    k3 = "D3/.5 A3/.5 D4/.5 A3/.5 E4/.5 D4/.5 A3/.5 D4/.5"
    a = """B5/1 A5/.5 G5/.5 A5/2 | G5/1 E5/1 D5/2 | E5/.5 G5/.5 A5/1 B5/1 A5/1 | G5/3 r/1 |
           D6/1.5 B5/.5 A5/1 G5/1 | A5/.5 B5/.5 A5/.5 G5/.5 E5/2 | D5/1 E5/.5 G5/.5 A5/1 E5/1 | G5/3 r/1"""
    b = """E5/1.5 G5/.5 A5/2 | B5/1 A5/.5 G5/.5 E5/2 | D5/1 E5/1 G5/1 A5/1 | B5/3 r/1 |
           E6/1 D6/.5 B5/.5 A5/2 | G5/.5 A5/.5 B5/1 A5/.5 G5/.5 E5/1 | D5/1.5 E5/.5 G5/1 E5/1 | D5/3 r/1"""
    ha, hb = [k3, k1, k3, k1, k1, k2, k3, k1], [k2, k2, k1, k1, k2, k2, k1, k3]
    for i, (mel, har, inst) in enumerate([(a, ha, FLAUTA), (b, hb, KOTO), (a, ha, SHAKU), (b, hb, FLAUTA)]):
        t = i * 32
        mu.toca(inst, le(mel), t, 80 if inst == KOTO else 64, 70, .96)
        mu.toca(KOTO, le(" ".join(har)), t, 52, 50)
        mu.toca(CORDAS, [([le(h)[0][0][0], le(h)[0][0][0] + 7], 4) for h in har], t, 34, 64, .99)
    mu.toca(CELESTA, le("r/3 B5/.5 D6/.5 | r/4 | r/3 A5/.5 B5/.5 | r/4") * 4, 64, 34, 86)
    bateria(mu, TAIKO, 32, 4, [(0, "D3", 4), (2.5, "G3", -16), (3, "G3", -10)], vel=52)
    return mu.grava("ja_luta2")


def ja_chefe():
    mu = Musica(124, 32 * 4, 9)
    r1 = "E4/.5 E4/.5 F4/.5 E4/.5 B4/.5 E4/.5 C5/.5 B4/.5 | E4/.5 E4/.5 F4/.5 E4/.5 A4/.5 F4/.5 E4/.5 C4/.5"
    r2 = "A3/.5 A4/.5 B4/.5 A4/.5 F4/.5 A4/.5 E4/.5 F4/.5 | B3/.5 B4/.5 C5/.5 B4/.5 A4/.5 F4/.5 E4/.5 F4/.5"
    a = """E5/2 F5/1 E5/1 | C5/1 B4/3 | A4/1 B4/.5 C5/.5 E5/1 F5/1 | E5/3 r/1 |
           A5/2 F5/1 E5/1 | C5/.5 E5/.5 C5/.5 B4/.5 A4/2 | F4/1 A4/1 B4/1 C5/1 | B4/2 E4/1.5 r/.5"""
    b = """B5/1.5 C6/.5 B5/1 A5/1 | F5/1 E5/3 | C5/.5 E5/.5 F5/.5 A5/.5 B5/1 A5/1 | B5/3 r/1 |
           E6/2 C6/1 B5/1 | A5/.5 B5/.5 A5/.5 F5/.5 E5/2 | F5/1 E5/1 C5/1 B4/1 | E5/3 r/1"""
    mu.toca(SHAMISEN, repete(r1, 4), 0, 66, 48)
    mu.toca(SHAKU, le(a), 0, 74, 72, .97)
    mu.toca(SHAMISEN, repete(r2 + " | " + r1, 2), 32, 64, 48)
    mu.toca(KOTO, le(b), 32, 88, 74)
    mu.toca(SHAMISEN, repete(r1, 4), 64, 66, 48)
    mu.toca(SHAKU, le(a), 64, 76, 72, .97)
    mu.toca(KOTO, le(a), 64, 58, 80, .97, 1)
    mu.toca(SHAMISEN, repete(r2 + " | " + r1, 2), 96, 64, 48)
    mu.toca(KOTO, le(b), 96, 86, 74)
    mu.toca(VIOLINO, le(b), 96, 50, 84, .98, -1)
    mu.toca(CORDAS, le("E2+E3/8 F2+F3/4 E2+E3/4 A2+E3/8 F2+C3/4 E2+B2/4") * 2, 0, 50, 64, .99)
    mu.toca(CORDAS, le("A2+E3/4 B2+F3/4 E2+B2/8 A2+E3/4 B2+F3/4 F2+C3/4 E2+B2/4") * 2, 64, 50, 64, .99)
    bateria(mu, TAIKO, 32, 4, [(0, "D3", 14), (.75, "D3", -12), (1.5, "D3", -4), (2, "G3", 2), (3, "D3", 6), (3.5, "G3", -10)], vel=70)
    return mu.grava("ja_chefe")


# ---------------------------------------------------------------- alemão
def de_vila():
    a = """D5/1 G4/.5 A4/.5 B4/.5 C5/.5 | D5/1 G4/1 G4/1 | E5/1 C5/.5 D5/.5 E5/.5 F#5/.5 | G5/1 G4/1 G4/1 |
           C5/1 D5/.5 C5/.5 B4/.5 A4/.5 | B4/1 C5/.5 B4/.5 A4/.5 G4/.5 | F#4/1 G4/.5 A4/.5 B4/.5 G4/.5 | A4/3 |
           D5/1 G4/.5 A4/.5 B4/.5 C5/.5 | D5/1 G4/1 G4/1 | E5/1 C5/.5 D5/.5 E5/.5 F#5/.5 | G5/1 G4/1 G4/1 |
           C5/1 D5/.5 C5/.5 B4/.5 A4/.5 | B4/1 C5/.5 B4/.5 A4/.5 G4/.5 | A4/1 B4/.5 A4/.5 G4/.5 F#4/.5 | G4/3"""
    ba = """G3+B3/2 A3/1 | B3/3 | C4/3 | B3/3 | A3/3 | G3/3 | D4/1 B3/1 G3/1 | D4/1 D3/.5 C4/.5 B3/.5 A3/.5 |
            B3/2 A3/1 | G3/1 B3/1 G3/1 | C4/3 | B3/1 C4/.5 B3/.5 A3/.5 G3/.5 | A3/2 F#3/1 | G3/2 B3/1 | C4/1 D4/1 D3/1 | G3/2 G2/1"""
    b = """B5/1 G5/.5 A5/.5 B5/.5 G5/.5 | A5/1 D5/.5 E5/.5 F#5/.5 D5/.5 | G5/1 E5/.5 F#5/.5 G5/.5 D5/.5 | C#5/1 B4/.5 C#5/.5 A4/1 |
           A4/.5 B4/.5 C#5/.5 D5/.5 E5/.5 F#5/.5 | G5/1 F#5/1 E5/1 | F#5/1 A4/1 C#5/1 | D5/3 |
           D5/1 G4/.5 F#4/.5 G4/1 | E5/1 G4/.5 F#4/.5 G4/1 | D5/1 C5/1 B4/1 | A4/.5 G4/.5 F#4/.5 G4/.5 A4/1 |
           D4/.5 E4/.5 F#4/.5 G4/.5 A4/.5 B4/.5 | C5/1 B4/1 A4/1 | B4/.5 D5/.5 G4/1 F#4/1 | G4/3"""
    bb = """G3/3 | F#3/3 | E3/1 G3/1 E3/1 | A3/2 A2/1 | A3/3 | B3/1 D4/1 C#4/1 | D4/1 F#3/1 A3/1 | D4/1 D3/1 C4/1 |
            B3/3 | C4/3 | B3/1 A3/1 G3/1 | D4/2 r/1 | D3/2 F#3/1 | E3/1 G3/1 F#3/1 | G3/1 B2/1 D3/1 | G3/1 D3/1 G2/1"""
    mu = Musica(104, 64 * 3, 11)
    mu.toca(VIOLAO, le(a), 0, 84, 58)
    mu.toca(VIOLAO, le(ba), 0, 60, 70)
    mu.toca(VIOLAO, le(b), 48, 82, 58)
    mu.toca(VIOLAO, le(bb), 48, 60, 70)
    mu.toca(FLAUTA, le(a), 96, 66, 54, .93)
    mu.toca(HARPA, le(ba), 96, 62, 74)
    mu.toca(FLAUTA, le(b), 144, 64, 54, .93)
    mu.toca(HARPA, le(bb), 144, 62, 74)
    mu.toca(CELLO, le(ba), 96, 40, 82, .97, -1)
    mu.toca(CELLO, le(bb), 144, 40, 82, .97, -1)
    return mu.grava("de_vila")


def arpejo(acs, desenho, dur):
    """Uma batida de acorde por compasso, desenhada em índices do acorde aberto (fund., 5ª, 8ª, 3ª, 5ª...)."""
    out = []
    for ac in acs:
        f, t, q = acorde(ac)
        aberto = [f, q, f + 12, t + 12, q + 12]
        out += [([aberto[i]], dur) for i in desenho]
    return out


def colchao(acs, tempos):
    return [([f, t + 0, q], tempos) for f, t, q in map(acorde, acs)]


def baixo(acs, tempos):
    return [([acorde(a)[0] - 12], tempos) for a in acs]


def de_luta1():
    mu = Musica(100, 32 * 4, 13)
    ca, cb = "Dm C Dm Am Bb F Gm A".split(), "F C Gm Dm Bb C A A".split()
    a = """D5/1 F5/.5 E5/.5 D5/1 A4/1 | C5/1 E5/.5 D5/.5 C5/1 G4/1 | D5/1 F5/1 A5/1.5 G5/.5 | E5/3 r/1 |
           F5/1.5 D5/.5 Bb4/1 D5/1 | C5/1 F5/1 A5/2 | Bb5/1 A5/.5 G5/.5 D5/1 G5/1 | E5/2 C#5/1 A4/1"""
    b = """A5/1.5 C6/.5 A5/1 F5/1 | G5/1 E5/1 C5/2 | Bb4/1 D5/1 G5/1.5 F5/.5 | F5/1 E5/.5 D5/.5 A4/2 |
           D5/1 Bb5/1 A5/.5 G5/.5 F5/1 | E5/1 G5/1 C6/2 | A5/1 E5/1 D5/1 E5/1 | C#5/3 r/1"""
    for i, (mel, cs, inst, v) in enumerate([(a, ca, FLAUTA, 64), (a, ca, OBOE, 58), (b, cb, VIOLINO, 60), (a, ca, FLAUTA, 68)]):
        t = i * 32
        mu.toca(inst, le(mel), t, v, 72, .96)
        mu.toca(VIOLAO, arpejo(cs, (0, 1, 2, 3, 4, 3, 2, 1), .5), t, 60, 50)
        if i:
            mu.toca(CORDAS, colchao(cs, 4), t, 36, 64, .99)
        mu.toca(CELLO, baixo(cs, 4), t, 50, 64, .98)
    bateria(mu, TAIKO, 32, 4, [(0, "A2", 2), (1.5, "E3", -16), (2, "E3", -8), (3.5, "E3", -16)], vel=54)
    return mu.grava("de_luta1")


def de_luta2():
    mu = Musica(116, 32 * 3, 15)          # 6/8: a unidade escrita é a colcheia (meio tempo), compasso = 3 tempos
    ca, cb = "G D Em C G D C G".split(), "Em C G D Em C Am D".split()
    a = """G5/2 D5/1 B4/2 D5/1 | A4/2 D5/1 F#5/3 | G5/2 E5/1 B4/2 E5/1 | E5/3 C5/3 |
           D5/2 B4/1 G4/2 B4/1 | A4/2 B4/1 D5/3 | E5/2 C5/1 G4/2 C5/1 | B4/5 r/1"""
    b = """B5/2 G5/1 E5/3 | C5/2 E5/1 G5/3 | B4/2 D5/1 G5/3 | A5/2 F#5/1 D5/3 |
           B5/2 G5/1 E5/2 G5/1 | C6/2 B5/1 G5/3 | A5/2 E5/1 C5/2 E5/1 | D5/5 r/1"""
    for i, (mel, cs, inst, v) in enumerate([(a, ca, FLAUTA, 66), (b, cb, VIOLINO, 58), (a, ca, OBOE, 58), (b, cb, FLAUTA, 66)]):
        t = i * 24
        mu.toca(inst, le(mel, .5), t, v, 72, .95)
        mu.toca(HARPA, arpejo(cs, (0, 1, 2, 3, 2, 1), .5), t, 60, 50)
        mu.toca(PIZZ, [x for a_ in cs for x in (([acorde(a_)[0]], 1.5), ([acorde(a_)[2]], 1.5))], t, 58, 60)
        if i > 1:
            mu.toca(CORDAS, colchao(cs, 3), t, 34, 64, .99)
    bateria(mu, TAIKO, 32, 3, [(0, "A2", 0), (1.5, "E3", -10), (2.5, "E3", -18)], vel=48)
    return mu.grava("de_luta2")


def de_chefe():
    mu = Musica(126, 32 * 4, 17)
    ca, cb = "Gm Gm Cm D Gm Eb Cm D".split(), "Eb Bb Cm Gm Eb F D D".split()
    a = """D5/2 Bb4/1 G4/1 | D5/1.5 Eb5/.5 D5/2 | C5/1 Eb5/1 G5/1.5 F5/.5 | F#5/3 r/1 |
           G5/1.5 F5/.5 D5/1 Bb4/1 | Bb4/1 Eb5/1 G5/2 | Eb5/1 D5/.5 C5/.5 G4/1 C5/1 | D5/3 r/1"""
    b = """G5/2 Bb5/2 | F5/2 D5/2 | Eb5/1 G5/1 C5/2 | D5/3 Bb4/1 |
           Eb5/1.5 F5/.5 G5/1 Bb5/1 | A5/1 F5/1 C5/1 F5/1 | D5/2 F#5/2 | A5/3 r/1"""
    t3 = 1 / 3
    for i, (mel, cs, inst, v) in enumerate([(a, ca, TROMPA, 66), (b, cb, VIOLINO, 66), (a, ca, VIOLINO, 64), (b, cb, TROMPA, 70)]):
        t = i * 32
        mu.toca(inst, le(mel), t, v, 72, .96, -1 if inst == TROMPA else 0)
        for k, c in enumerate(cs):          # tercinas do "Erlkönig": oitavas repetidas no ritmo do galope
            f, _, q = acorde(c)
            mu.toca(PIZZ, [([f + 12 if n % 3 == 0 else f], t3) for n in range(12)], t + k * 4, 50, 48, .8, solto=.006)
        mu.toca(CORDAS, colchao(cs, 4), t, 42, 64, .99)
        mu.toca(CELLO, baixo(cs, 4), t, 56, 60, .98)
    galope = [([altura(n)], t3) for n in "G2 A2 Bb2 C3 D3 Eb3".split()] + le("D3/1 Bb2/1 | G2/2 r/2")
    for t in (0, 64):
        mu.toca(CELLO, galope, t, 78, 56, .9)
        mu.toca(CELLO, galope, t + 16, 74, 56, .9)
    bateria(mu, TIMPANO, 32, 4, [(0, "G2", 4), (3, "D2", -10)], vel=58)
    return mu.grava("de_chefe")


if __name__ == "__main__":
    todas = [abertura, ja_vila, ja_luta1, ja_luta2, ja_chefe, de_vila, de_luta1, de_luta2, de_chefe]
    arq = SAIDA / "loops.json"
    loops = json.loads(arq.read_text()) if arq.exists() else {}
    for f in todas:
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]:
            loops[f.__name__] = f()
    arq.write_text(json.dumps({"sobra": SOBRA, **{k: v for k, v in loops.items() if k != "sobra"}}, separators=(",", ":")))
