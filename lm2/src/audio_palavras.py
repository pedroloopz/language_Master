"""Áudio das palavras do Language Master 2, cortado da Release mais nova do workflow gerar.

Roda no GitHub Actions (workflow lm2-audio-palavras), sozinho depois de cada `gerar` e à mão.
Palavras: catálogo + fila (lm2/src/alvos.json) e objetos do Mundo 3D (lm2/src/w3d.js).
Para cada palavra com áudio na Release, guarda um clipe em lm2/audio/<lingua>/<hash>.mp3.
Só corta de novo quando a gravação mudou (outro autor/tipo) ou quando a palavra é nova;
o registro fica em lm2/src/audio_fontes.json. Atualiza lm2/dados/audio.json {"ja:palavra": "audio/ja/x.mp3"}
e os créditos em lm2/audio/CREDITOS.md (autor e licença de cada áudio; sintético marcado).
Uso: GITHUB_TOKEN=... python lm2/src/audio_palavras.py   (da raiz)
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
import comum  # noqa: E402

REPO = "pedroloopz/language_Master"
LM2 = RAIZ / "lm2"
FONTES = LM2 / "src" / "audio_fontes.json"
MAPA = LM2 / "dados" / "audio.json"


def jlimpa(s):
    return re.sub(r"[〜～]|\(.*?\)|（.*?）|\s", "", s).strip()


def dlimpa(s):
    return re.sub(r"^(der|die|das)\s+|\s*\(sich\)|^sich\s+", "", s).strip().split(",")[0].split("/")[0].strip()


def palavras():
    """[(lingua, chave, busca, leitura)]"""
    alvos = json.loads((LM2 / "src" / "alvos.json").read_text(encoding="utf-8"))
    out = [("ja", k, t, "") for k, t in alvos["ja"]] + [("de", k, t, "") for k, t in alvos["de"]]
    w3d = (LM2 / "src" / "w3d.js").read_text(encoding="utf-8")
    for o in re.findall(r'\["[^"]+","([^"]+)","([^"]+)","((?:der|die|das) [^"]+)","[^"]+",\d\]', w3d):
        out.append(("ja", o[0], o[0], o[1]))
        out.append(("de", o[2], dlimpa(o[2]), ""))
    return out


def indice(dic, l):
    idx = {}
    for w in dic["palavras"]:
        if not w.get("audio"):
            continue
        if l == "ja":
            idx.setdefault(w["escrita"], []).append(w)
            idx.setdefault("r:" + w["leitura"], []).append(w)
        else:
            idx.setdefault(w["palavra"], []).append(w)
    return idx


def achar(idx, l, busca, leitura):
    if l == "de":
        c = idx.get(busca)
        return c[0] if c else None
    for k in (busca, jlimpa(busca)):
        c = idx.get(k)
        if c:
            c2 = [x for x in c if leitura and x["leitura"] == leitura] or c
            return sorted(c2, key=lambda x: -(x.get("zipf") or 0))[0]
    if leitura and idx.get("r:" + leitura):
        return idx["r:" + leitura][0]
    return None


def baixar_asset(nome, tag):
    url = f"https://github.com/{REPO}/releases/download/{tag}/{nome}"
    return comum.baixar(url, f"{tag}_{nome}")


def main():
    _, tag = comum.ultima_release(REPO, lambda n: n == "ja.json")
    comum.log(f"Release: {tag}")
    dic = {l: json.loads(pathlib.Path(baixar_asset(f"{l}.json", tag)).read_text(encoding="utf-8")) for l in ("ja", "de")}
    idx = {l: indice(dic[l], l) for l in ("ja", "de")}
    fontes = json.loads(FONTES.read_text(encoding="utf-8")) if FONTES.exists() else {}
    mapa = json.loads(MAPA.read_text(encoding="utf-8")) if MAPA.exists() else {}
    cortes, creditos = [], {}
    for l, chave, busca, leitura in palavras():
        w = achar(idx[l], l, busca, leitura)
        if not w:
            continue
        au = w["audio"]
        autor = (au.get("autor") or ("VOICEVOX:四国めたん" if au.get("tipo") == "sintetico" else "")).replace("\n", " / ").replace("|", "/")
        lic = au.get("licenca") or ("termos do VOICEVOX" if au.get("tipo") == "sintetico" else "")
        k = f"{l}:{chave}"
        ident = f"{au.get('tipo')}|{autor}"
        creditos[k] = (l, chave, au.get("tipo", ""), autor, lic)
        atual = mapa.get(k)
        if atual and (LM2 / atual).exists() and fontes.get(k) == ident:
            continue
        rel = f"audio/{l}/{hashlib.md5(k.encode()).hexdigest()[:10]}.mp3"
        cortes.append((au, rel, k, ident))
    comum.log(f"{len(cortes)} clipes para cortar")
    for au, rel, k, ident in cortes:
        pacote = baixar_asset(au["pacote"], tag)
        destino = LM2 / rel
        destino.parent.mkdir(parents=True, exist_ok=True)
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(max(0, au["ini_ms"] - 30) / 1000), "-to", str((au["fim_ms"] + 60) / 1000),
                            "-i", str(pacote), "-ac", "1", "-ar", "22050", "-b:a", "40k", str(destino)], capture_output=True)
        if r.returncode == 0:
            mapa[k] = rel
            fontes[k] = ident
    MAPA.write_text(json.dumps(mapa, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    FONTES.write_text(json.dumps(fontes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    cred = LM2 / "audio" / "CREDITOS.md"
    texto = cred.read_text(encoding="utf-8") if cred.exists() else "# Créditos dos áudios das palavras (lm2/audio)\n\n| Idioma | Palavra | Tipo | Autor | Licença |\n|---|---|---|---|---|\n"
    tem = set(texto.splitlines())
    novas = [f"| {l} | {c.replace('|', '/')} | {t} | {a} | {li} |" for (l, c, t, a, li) in creditos.values()]
    novas = [x for x in novas if x not in tem]
    if novas:
        cred.write_text(texto.rstrip("\n") + "\n" + "\n".join(novas) + "\n", encoding="utf-8")
    print(f"clipes novos/trocados: {len(cortes)}; palavras com áudio: {len(mapa)}")


if __name__ == "__main__":
    main()
