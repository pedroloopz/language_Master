"""Fotos reais dos objetos do Mundo 3D (Wikimedia Commons, só licença aberta), para o cartão do objeto.

Roda no GitHub Actions (workflow lm2-fotos). Entrada: lm2/src/fotos_busca.json {"ambiente:palavra": busca}.
A busca pode ser:
  "texto"            → primeira foto aberta que o Commons achar;
  "texto#2"          → a 3ª foto aberta (para trocar uma foto ruim);
  "File:Nome.jpg"    → esse arquivo exato.
Saída: lm2/fotos/<n>.jpg (360 px de largura), lm2/dados/fotos.json {"ambiente:palavra": [arquivo, autor, licença, página]}
       e lm2/fotos/CREDITOS.md. Só baixa de novo o que mudou.
Uso: python lm2/src/fotos.py   (da raiz do repositório)
Para escolher fotos: CANDIDATOS="ambiente:palavra,..." (ou "todos") grava em cand/ as 6 primeiras opções de cada busca
(cand/<n>-<k>.jpg + cand/indice.json) sem mexer no app; o workflow manda isso para o ramo fotos-candidatos.
"""
import os
import hashlib
import json
import pathlib
import re
import sys
import time

import requests

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
import comum  # noqa: E402  (API do Commons com User-Agent e novas tentativas)

SRC, FOTOS, DADOS = RAIZ / "lm2" / "src", RAIZ / "lm2" / "fotos", RAIZ / "lm2" / "dados"
LARG = 360


def aberta(lic):
    up = (lic or "").upper()
    return bool(up) and "NC" not in up and "ND" not in up and ("CC" in up or "PUBLIC" in up or "PD" in up)


def limpa(t):
    import html
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html.unescape(t or ""))).strip()


def info(paginas):
    out = []
    for p in sorted(paginas, key=lambda p: p.get("index", 0)):
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = limpa(meta.get("LicenseShortName", {}).get("value"))
        w, h = ii.get("width") or 0, ii.get("height") or 1
        if ii.get("mime") not in ("image/jpeg", "image/png") or not aberta(lic) or w < 300 or not 0.55 <= w / h <= 1.9:
            continue
        out.append({"titulo": p["title"], "thumb": ii.get("thumburl"), "licenca": lic,
                    "autor": limpa(meta.get("Artist", {}).get("value"))[:120] or "desconhecido",
                    "pagina": "https://commons.wikimedia.org/wiki/" + p["title"].replace(" ", "_")})
    return out


def candidatos(busca):
    base = {"action": "query", "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": LARG}
    if busca.startswith("File:"):
        return info(comum.commons({**base, "titles": busca})["query"]["pages"])
    j = comum.commons({**base, "generator": "search", "gsrsearch": f"{busca} filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 20})
    return info(j.get("query", {}).get("pages", []))


def candidatos_para_escolher(busca, lista):
    pasta = RAIZ / "cand"
    pasta.mkdir(exist_ok=True)
    chaves = [c for c in busca if busca[c]] if lista == "todos" else [c.strip() for c in lista.split(",") if c.strip()]
    indice = {}
    for n, chave in enumerate(chaves):
        termo = busca[chave].partition("#")[0]
        indice[n] = [chave, termo]
        for k, c in enumerate(candidatos(termo)[:6]):
            r = requests.get(c["thumb"], headers=comum.UA, timeout=60)
            if r.ok:
                (pasta / f"{n}-{k}.jpg").write_bytes(r.content)
            time.sleep(0.2)
    (pasta / "indice.json").write_text(json.dumps(indice, ensure_ascii=False), encoding="utf-8")


def main():
    busca = json.loads((SRC / "fotos_busca.json").read_text(encoding="utf-8"))
    if os.environ.get("CANDIDATOS"):
        return candidatos_para_escolher(busca, os.environ["CANDIDATOS"])
    arq_json = DADOS / "fotos.json"
    antigo = json.loads(arq_json.read_text(encoding="utf-8")) if arq_json.exists() else {}
    FOTOS.mkdir(parents=True, exist_ok=True)
    novo, falta = {}, []
    for chave, b in busca.items():
        if not b:                                   # sem foto (palavra abstrata demais)
            continue
        termo, _, n = b.partition("#")
        n = int(n or 0)
        cands = candidatos(termo)
        if len(cands) <= n:
            falta.append(chave); comum.log(f"sem foto aberta: {chave} ({b})"); continue
        c = cands[n]
        nome = hashlib.md5(chave.encode()).hexdigest()[:10] + ".jpg"
        destino = FOTOS / nome
        velho = antigo.get(chave)
        if not (velho and velho[3] == c["pagina"] and destino.exists()):
            r = requests.get(c["thumb"], headers=comum.UA, timeout=60)
            r.raise_for_status()
            destino.write_bytes(r.content)
            time.sleep(0.3)
        novo[chave] = [f"fotos/{nome}", c["autor"], c["licenca"], c["pagina"]]
        comum.log(f"{chave}: {c['titulo']}")
    usados = {v[0].split("/")[-1] for v in novo.values()}
    for f in FOTOS.glob("*.jpg"):
        if f.name not in usados:
            f.unlink()
    DADOS.mkdir(parents=True, exist_ok=True)
    arq_json.write_text(json.dumps(novo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    linhas = ["# Créditos das fotos do Mundo 3D (lm2/fotos)", "", "Fotos do Wikimedia Commons, todas com licença aberta.", "",
              "| Objeto | Autor | Licença | Original |", "|---|---|---|---|"]
    linhas += [f"| {k.replace('|', '/')} | {v[1].replace('|', '/')} | {v[2]} | [Commons]({v[3]}) |" for k, v in novo.items()]
    (FOTOS / "CREDITOS.md").write_text("\n".join(linhas) + "\n", encoding="utf-8")
    print(f"{len(novo)} fotos; sem foto: {', '.join(falta) or 'nenhuma'}")


if __name__ == "__main__":
    main()
