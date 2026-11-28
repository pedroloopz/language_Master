// Leitura em hiragana, separada por palavra (partículas e terminações grudadas), das frases em japonês.
// Usa o kuromoji (dicionário vem no pacote npm; roda offline).
// Uso: node lm2/src/kana.js frases.json > kana.json   (entrada: ["frase", ...]; saída: {"frase": "ひらがな ..."})
const fs = require("fs"), path = require("path"), kuromoji = require("kuromoji");
const hira = s => [...s].map(c => (c >= "ァ" && c <= "ヶ") ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c).join("");
const GRUDA = new Set(["助詞", "助動詞", "記号"]);
kuromoji.builder({ dicPath: path.join(path.dirname(require.resolve("kuromoji")), "..", "dict") }).build((err, tk) => {
  if (err) throw err;
  const out = {};
  for (const t of JSON.parse(fs.readFileSync(process.argv[2], "utf8"))) {
    if (out[t]) continue;
    const res = [];
    for (const x of tk.tokenize(t)) {
      const kata = /[一-鿿々〆ヵヶ]/.test(x.surface_form) && x.reading && x.reading !== "*" ? hira(x.reading) : x.surface_form;
      const cola = GRUDA.has(x.pos) || x.pos_detail_1 === "接尾" || x.pos_detail_1 === "非自立";
      if (res.length && cola) res[res.length - 1] += kata; else res.push(kata);
    }
    out[t] = res.join(" ");
  }
  process.stdout.write(JSON.stringify(out));
});
