// Todas as frases que o Language Master 2 fala (conteúdo do app + exemplos + ações do Mundo 3D), para gravar.
// Uso: node lm2/src/frases_app.js > frases.json   →  {"ja": [[texto, kana]], "de": [[texto, ""]]}
const fs = require("fs"), vm = require("vm"), path = require("path");
const SRC = __dirname, DADOS = path.join(SRC, "..", "dados");
const ctx = { document: { addEventListener() {} }, window: {}, console };
vm.createContext(ctx);
for (const f of ["data.js", "c_ja.js", "c_de.js", "c_ja2.js", "c_ja3.js", "c_de2.js", "c_de3.js", "c_ja4.js", "c_ja5.js", "c_ja6.js", "c_ja7.js", "c_de4.js", "w3d.js", "w3d_acao.js", "game3.js"])
  try { vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f }); } catch (e) { if (f !== "game3.js") throw e; }
const out = { ja: new Map(), de: new Map() };
const add = (l, t, k) => { t = String(t || "").trim(); if (t && !out[l].has(t)) out[l].set(t, k || ""); };
const BLANK = /＿＿＿|＿＿|___/;
const get = n => { try { return vm.runInContext(n, ctx); } catch (e) { return null; } };
for (const [l, W, G, T, F] of [["ja", "JA_WORDS", "JA_GRAM", "JA_TRECHOS", "JA_FALA"], ["de", "DE_WORDS", "DE_GRAM", "DE_TRECHOS", "DE_FALA"]]) {
  (get(W) || []).forEach(a => l === "ja" ? add(l, a[4], a[5]) : add(l, a[6], ""));
  if (l === "ja") Object.values(get("JA_EX4") || {}).forEach(e => add(l, e[0], e[1]));
  (get(G) || []).forEach(g => { (g.x || []).forEach(x => add(l, x[0], x[1])); (g.q || []).forEach(q => add(l, q[0].split(BLANK).join(q[1][0]), q[2])); });
  (get(T) || []).forEach(t => (t.frases || []).forEach(f => add(l, f[0], f[1])));
  (get(F) || []).forEach(f => { if (f.pergunta) add(l, f.pergunta[0], f.pergunta[1]); if (f.modelo) add(l, f.modelo[0], f.modelo[1]); });
}
(get("MOTTO") || []).forEach(m => add(m[0], m[1], m[2]));
const A = get("W3D_ACAO") || {};
Object.values(A).forEach(a => { add("ja", a[0], a[1]); add("de", a[2], ""); });
try {
  const ex = JSON.parse(fs.readFileSync(path.join(DADOS, "exemplos.json"), "utf8"));
  for (const l of ["ja", "de"]) Object.values(ex[l] || {}).forEach(e => add(l, e[0], e[1]));
} catch (e) {}
process.stdout.write(JSON.stringify({ ja: [...out.ja], de: [...out.de] }));
