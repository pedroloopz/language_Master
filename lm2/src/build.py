import os
css=open('style.css',encoding='utf-8').read()
js=''.join(open(f,encoding='utf-8').read()+'\n' for f in ['data.js','n2freq.js','decat.js','catfix.js','c_fix_ex.js','audiomap.js','c_ja.js','c_de.js','c_ja2.js','c_ja3.js','c_de2.js','c_de3.js','c_ja4.js','c_ja5.js','c_ja6.js','c_ja7.js','c_de4.js','c_teste.js','core.js','ex.js','catalogo.js','app.js','game.js','game3.js','game4.js','ditado.js','painel.js','game5.js','ferias.js','rpg_art.js','rpg_cena.js','rpg_mus.js','rpg_lore.js','rpg.js','rpg5.js','torre.js','voz.js','abertura.js','portao.js','teste.js','nuvem.js'])
html=f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#1E3654">
<title>Language Master</title>
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>{css}</style></head>
<body class="lang-ja">
<div class="app">
  <aside class="side" aria-label="Menu"><div class="brand" style="font-size:1.35rem">Language Master<small>日本語 · Deutsch</small></div><div class="switch" role="group" aria-label="Idioma"></div><nav class="sidenav" data-tabs role="tablist"></nav><div class="rank" id="rankSide"></div><div class="seigaiha" aria-hidden="true"></div></aside>
  <header class="topbar"><div class="seal"></div><div class="brand">Language Master<small id="today"></small></div><div class="switch" role="group" aria-label="Idioma"></div></header>
  <main class="main" id="main"></main>
  <aside class="rail" id="rail"></aside>
  <nav class="bottombar" data-tabs role="tablist"></nav>
</div>
<div id="gtoast" class="gtoast" role="status" hidden></div>
<script>
{js}
</script>
<script>if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost") && !/claude|claudeusercontent/.test(location.host)){{ addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{{}})); }}</script>
</body></html>'''
open('language-master.html','w',encoding='utf-8').write(html)
open('/tmp/lm.js','w',encoding='utf-8').write(js)
print(os.path.getsize('language-master.html'))
