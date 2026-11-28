"""Frases de exemplo, com tradução em português, para as palavras do Language Master 2 (catálogo ⚡ + fila).

Roda no GitHub Actions (workflow lm2-exemplos). Fonte: Tatoeba (texto CC BY 2.0 FR).
Entrada: lm2/src/alvos.json  {"ja": [[chave, termo_de_busca]], "de": [[chave, lema]]}
Reserva: lm2/src/exemplos_dic.json (exemplo do dicionário, tradução em inglês) para quem não tiver frase no Tatoeba.
Saída:   lm2/dados/exemplos.json  {"ja": {chave: [frase, kana, tradução, "pt"|"en", id_tatoeba]}, "de": {...}}
         lm2/dados/CREDITOS-exemplos.md (autor de cada frase e da tradução).
Uso: python lm2/src/exemplos.py   (da raiz do repositório; precisa do npm install para a leitura em kana)
"""
import json
import pathlib
import re
import subprocess
import sys
import tempfile

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
import tatoeba  # noqa: E402  (frases_da_lingua, links: exports do Tatoeba)

SRC = RAIZ / "lm2" / "src"
DADOS = RAIZ / "lm2" / "dados"
ISO = {"ja": "jpn", "de": "deu"}
TAM = {"ja": (6, 32, 16), "de": (3, 11, 7)}      # mínimo, máximo, ideal (ja: caracteres; de: palavras)
FIM_DE = ("", "e", "en", "er", "es", "em", "s", "n", "t", "st", "te", "ten", "et")


def tamanho(l, t):
    return len(t) if l == "ja" else len(t.split())


def candidatas(l, frases, lk, por):
    """[(id, frase, autor, tradução, autor_trad)] com tradução em português e tamanho bom."""
    lo, hi, _ = TAM[l]
    out = []
    for sid, (t, autor) in frases.items():
        if not lo <= tamanho(l, t) <= hi or re.search(r"[A-Za-zＡ-Ｚａ-ｚ0-9０-９]" if l == "ja" else r"[0-9]", t):
            continue
        tr = next((por[x] for x in lk.get(sid, []) if x in por), None)
        if tr:
            out.append((sid, t, autor, tr[0], tr[1]))
    return out


def escolher(l, alvos, cands):
    ideal = TAM[l][2]
    usos = {}
    if l == "de":                                   # índice palavra → frases
        idx = {}
        for c in cands:
            for tok in set(re.findall(r"[\wäöüÄÖÜß]+", c[1])):
                idx.setdefault(tok, []).append(c)
    out = {}
    for chave, termo in alvos:
        if l == "ja":
            achou = [c for c in cands if termo in c[1]]
        else:
            formas = {termo + f for f in FIM_DE} | ({termo.lower() + f for f in FIM_DE} if not termo[:1].isupper() else set())
            if termo.endswith("en") and not termo[:1].isupper():          # verbo: gehen → geh(e/st/t/te)
                formas |= {termo[:-2] + f for f in ("e", "st", "t", "te", "ten", "test")}
            achou = [c for f in formas for c in idx.get(f, [])]
        if not achou:
            continue
        achou.sort(key=lambda c: (usos.get(c[0], 0), abs(tamanho(l, c[1]) - ideal), c[0]))
        c = achou[0]
        usos[c[0]] = usos.get(c[0], 0) + 1
        out[chave] = c
    return out


def kana(frases):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(sorted(frases), f, ensure_ascii=False)
    r = subprocess.run(["node", str(SRC / "kana.js"), f.name], cwd=RAIZ, capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def main():
    alvos = json.loads((SRC / "alvos.json").read_text(encoding="utf-8"))
    dic = json.loads((SRC / "exemplos_dic.json").read_text(encoding="utf-8"))
    por = tatoeba.frases_da_lingua("por")
    saida, creditos, cont = {}, [], {}
    for l, iso in ISO.items():
        frases = tatoeba.frases_da_lingua(iso)
        cands = candidatas(l, frases, tatoeba.links(iso, "por"), por)
        esc = escolher(l, alvos[l], cands)
        lk = kana([c[1] for c in esc.values()]) if l == "ja" else {}
        saida[l] = {}
        for chave, _ in alvos[l]:
            if chave in esc:
                sid, t, autor, tr, autor_tr = esc[chave]
                saida[l][chave] = [t, lk.get(t, ""), tr, "pt", int(sid)]
                creditos.append((l, chave, sid, autor, autor_tr))
            elif chave in dic[l]:
                saida[l][chave] = dic[l][chave] + ["en", 0]
        cont[l] = (len(esc), len(saida[l]), len(alvos[l]))
        print(f"{l}: {len(cands)} frases candidatas; {len(esc)} palavras com frase em português; "
              f"{len(saida[l])} de {len(alvos[l])} com exemplo", flush=True)
    DADOS.mkdir(parents=True, exist_ok=True)
    (DADOS / "exemplos.json").write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    linhas = ["# Créditos das frases de exemplo (lm2/dados/exemplos.json)", "",
              "Frases e traduções do [Tatoeba](https://tatoeba.org), licença CC BY 2.0 FR. "
              "Exemplos sem número de frase vêm do dicionário (JMdict/Tatoeba e Wiktionary, ver `LICENCAS.md`).", "",
              "| Idioma | Palavra | Frase | Autor da frase | Autor da tradução |", "|---|---|---|---|---|"]
    for l, chave, sid, autor, autor_tr in creditos:
        linhas.append(f"| {l} | {chave.replace('|', '/')} | [#{sid}](https://tatoeba.org/pt-br/sentences/show/{sid}) "
                      f"| {autor or '—'} | {autor_tr or '—'} |")
    (DADOS / "CREDITOS-exemplos.md").write_text("\n".join(linhas) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
