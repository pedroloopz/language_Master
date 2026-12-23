// Todas as frases que o Language Master 2 fala (conteúdo do app + exemplos), para gravar.
// Uso: node lm2/src/frases_app.js > frases.json   →  {"ja": [[texto, kana, voz, escrita]], "de": [[texto, "", voz, ""]]}
const fs = require("fs"), vm = require("vm"), path = require("path");
const SRC = __dirname, DADOS = path.join(SRC, "..", "dados");
const ctx = { document: { addEventListener() {} }, window: {}, console };
vm.createContext(ctx);
for (const f of ["data.js", "c_ja.js", "c_de.js", "c_ja2.js", "c_ja3.js", "c_de2.js", "c_de3.js", "c_ja4.js", "c_ja5.js", "c_ja6.js", "c_ja7.js", "c_de4.js", "game3.js"])
  try { vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f }); } catch (e) { if (f !== "game3.js") throw e; }
for (const f of ["n2freq.js", "decat.js", "catfix.js", "c_fix_ex.js", "c_teste.js", "audiomap.js"]) vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
vm.runInContext("const BON={heroi:{},kitsu:{},minna:{}};" + fs.readFileSync(path.join(SRC, "rpg_lore.js"), "utf8"), ctx, { filename: "rpg_lore.js" });
// cada frase: [texto, kana, voz, escrita]. escrita = a palavra com kanji, para o VOICEVOX acertar o acento de tom. voz = personagem do jogo; "" = narrador sorteado pelo texto; "@id" = um narrador por trecho
const out = { ja: new Map(), de: new Map() };
const add = (l, t, k, v, d) => { t = String(t || "").trim(); if (t && !out[l].has(t)) out[l].set(t, [k || "", v || "", d || ""]); };
const BLANK = /＿＿＿|＿＿|___/;
const get = n => { try { return vm.runInContext(n, ctx); } catch (e) { return null; } };
// 1) diálogos do jogo, teste do mês e palavras corrigidas ou sem gravação (primeiro na fila)
for (const l of ["ja", "de"]) {
  get("CAPS")[l].forEach(c => [...c.ini, ...c.fim].forEach(([q, t, k]) => add(l, t, k, q)));
  get("TESTE_TXT")[l].forEach(t => t.f.forEach(f => add(l, f[0], f[1], "@" + t.id)));
}
const AU = Object.assign({}, get("AUDIO_MAP"), JSON.parse(fs.readFileSync(path.join(DADOS, "audio.json"), "utf8")));
const corrige = get("catCorrige"), fora = { ja: new Set(), de: new Set() };
get("DATA").n2.map(a => corrige("ja", { w: a[0], r: a[1], m: a[2] })).forEach(x => { if (x.fora) fora.ja.add(x.key); else if (!AU["ja:" + x.key]) add("ja", x.r || x.w, x.r || x.w, "palavra", x.w); });
Object.values(get("DE_CAT").lists).flat().map(a => corrige("de", { w: a[0], m: a[1] })).forEach(x => { if (x.fora) fora.de.add(x.key); if (x.fora || (!x.nova && AU["de:" + x.key])) return; add("de", x.w.replace(/\s*\(sich\)/, ""), "", "palavra"); });
[...get("DATA").jaQueue, ...get("JA_WORDS")].forEach(a => { if (a[1] && !AU["ja:" + a[0]]) add("ja", a[1], a[1], "palavra", a[0]); });
get("DE_WORDS").forEach(a => { const w = a[0].replace(/\s*\(sich\)/, ""), t = (a[1] ? a[1] + " " : "") + w; if (!AU["de:" + a[0]] && !AU["de:" + w] && !AU["de:" + t]) add("de", t, "", "palavra"); });
get("FIX_EX").forEach(x => add("de", x[1], ""));
for (const [l, W, G, T, F] of [["ja", "JA_WORDS", "JA_GRAM", "JA_TRECHOS", "JA_FALA"], ["de", "DE_WORDS", "DE_GRAM", "DE_TRECHOS", "DE_FALA"]]) {
  (get(W) || []).forEach(a => l === "ja" ? add(l, a[4], a[5]) : add(l, a[6], ""));
  if (l === "ja") Object.values(get("JA_EX4") || {}).forEach(e => add(l, e[0], e[1]));
  (get(G) || []).forEach(g => { (g.x || []).forEach(x => add(l, x[0], x[1])); (g.q || []).forEach(q => add(l, q[0].split(BLANK).join(q[1][0]), q[2])); });
  (get(T) || []).forEach(t => (t.frases || []).forEach(f => add(l, f[0], f[1], "@" + t.id)));
  (get(F) || []).forEach(f => { if (f.pergunta) add(l, f.pergunta[0], f.pergunta[1]); if (f.modelo) add(l, f.modelo[0], f.modelo[1]); });
}
(get("MOTTO") || []).forEach(m => add(m[0], m[1], m[2]));
try {
  const ex = JSON.parse(fs.readFileSync(path.join(DADOS, "exemplos.json"), "utf8"));
  for (const l of ["ja", "de"]) Object.entries(ex[l] || {}).forEach(([k, e]) => { if (!fora[l].has(k)) add(l, e[0], e[1]); });
} catch (e) {}
process.stdout.write(JSON.stringify({ ja: [...out.ja].map(([t, x]) => [t, ...x]), de: [...out.de].map(([t, x]) => [t, ...x]) }));
