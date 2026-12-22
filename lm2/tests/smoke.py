"""Teste do Language Master 2 num Chrome sem tela (roda no GitHub Actions a cada mudança em lm2/).

Abre o app servido de lm2/ (python -m http.server), com voz simulada (tests/mock.js), em tela de celular e de DeX,
e percorre: pomodoro em japonês e em alemão, blocos de Praticar, produção, Jogo (expedição), chefão,
trilha, progresso e backup. Falha se algum caminho travar ou se aparecer erro de JavaScript.
Uso: (em lm2/) python -m http.server 8766 &  python tests/smoke.py
"""
import asyncio
import pathlib
import sys

from playwright.async_api import async_playwright

U = "http://localhost:8766/"
MOCK = str(pathlib.Path(__file__).with_name("mock.js"))
falhas = []


def confere(cond, msg):
    print(("ok   " if cond else "FALHA ") + msg, flush=True)
    if not cond:
        falhas.append(msg)


async def conduz(pg, fim, maxk=500, sel="#stage"):
    """Responde sempre a primeira opção / escreve 'x' / avança, até aparecer o título `fim`."""
    for _ in range(maxk):
        if await pg.locator(f'{sel} h2:has-text("{fim}")').count():
            return True
        o = pg.locator(f"{sel} .opt:not([disabled]) >> visible=true")
        if await o.count():
            await o.first.click(); await pg.wait_for_timeout(60); continue
        ta = pg.locator(f"{sel} textarea:not([disabled]) >> visible=true")
        if await ta.count():
            await ta.fill("x"); await ta.press("Enter"); await pg.wait_for_timeout(80); continue
        i = pg.locator(f"{sel} input[type=text]:not([disabled]) >> visible=true")
        if await i.count():
            await i.fill("x"); await i.press("Enter"); await pg.wait_for_timeout(60); continue
        for t in ("Passada 3", "Concluir trecho"):
            b = pg.locator(f'{sel} button:has-text("{t}")')
            if await b.count():
                await b.click(); await pg.wait_for_timeout(100); break
        else:
            b = pg.locator(f"{sel} .btn.primary:not([disabled]) >> visible=true")
            if await b.count():
                await b.last.click(); await pg.wait_for_timeout(120)
            else:
                await pg.wait_for_timeout(300)
    return False


async def tela(br, vp, nome):
    ctx = await br.new_context(viewport=vp, accept_downloads=True)
    await ctx.add_init_script(path=MOCK)
    pg = await ctx.new_page()
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    await pg.goto(U); await pg.wait_for_timeout(1500)
    await pg.click('button:has-text("Bora estudar")')
    dados = await pg.evaluate("[Object.keys(EXTRA.ja).length, Object.keys(AUDIO_MAP).length]")
    confere(dados[1] > 1000, f"{nome}: dados/ carregados (exemplos ja {dados[0]}, áudios {dados[1]})")
    for l in ("ja", "de"):
        await pg.evaluate(f"setLang('{l}'); window.__speaks=[]; window.__clips=[]"); await pg.wait_for_timeout(200)
        await pg.click("text=Começar pomodoro")
        confere(await conduz(pg, "Pomodoro concluído"), f"{nome}: pomodoro {l} até o fim")
        n = await pg.evaluate("window.__speaks.length + window.__clips.length")
        confere(n > 5, f"{nome}: áudio tocou no pomodoro {l} ({n} vezes)")
    # Praticar: cada bloco abre
    for t in ("🎧 Maratona", "🗣 Shadowing", "🎙 Fala", "📖 Leitura", "🩹 Banco de erros", "✍️ Produção", "📝 Ditado"):
        await pg.evaluate("document.body.classList.remove('bz-on'); TAB='praticar'; render()")
        await pg.locator(f'button.card:has-text("{t}")').click(); await pg.wait_for_timeout(400)
    # Jogo: expedição até o fim (vitória, derrota ou área limpa)
    await pg.evaluate("""(()=>{ setLang('ja'); C.ja.words.slice(0,10).forEach((v,i)=>{ const it=ensure(v.id); it.st=2+i%4; it.S=3; it.D=5; it.ultRev=addDays(TODAY(),-5); it.due=addDays(TODAY(),-1); }); save(); selectTab('jogo'); })()""")
    await pg.wait_for_timeout(300)
    confere(await pg.locator("canvas.rpg-cv").count() == 1, f"{nome}: Jogo abre com a cena em pixel art")
    await pg.click('button:has-text("Começar expedição")'); await pg.wait_for_timeout(500)
    fimJogo = False
    for _ in range(400):
        if await pg.locator('#main h2:has-text("Fim da expedição")').count():
            fimJogo = True; break
        try:
            b = pg.locator('#main button:has-text("Agora não")')
            if await b.count():
                await b.click(timeout=3000); await pg.wait_for_timeout(100); continue
            o = pg.locator("#main .opt:not([disabled]) >> visible=true")
            if await o.count():
                await o.first.click(timeout=3000); await pg.wait_for_timeout(80); continue
            i = pg.locator("#main input[type=text]:not([disabled]) >> visible=true")
            if await i.count():
                await i.fill("x", timeout=3000); await i.press("Enter"); await pg.wait_for_timeout(80); continue
            b = pg.locator("#main .btn.primary:not([disabled]) >> visible=true")
            if await b.count():
                await b.last.click(timeout=3000); await pg.wait_for_timeout(120)
            else:
                await pg.wait_for_timeout(250)
        except Exception:
            await pg.wait_for_timeout(200)  # a tela mudou no meio do clique: tenta de novo
    confere(fimJogo, f"{nome}: expedição do Jogo até o fim")
    confere(await pg.evaluate("S.rpg.runs.ja.length>=1 && S.rpg.runs.ja[0].ok+S.rpg.runs.ja[0].no>0"), f"{nome}: expedição registrada (fantasma da semana que vem)")
    await pg.click('button:has-text("Voltar ao acampamento")'); await pg.wait_for_timeout(200)
    # v4: aquecimento do chefão não mexe na agenda; leitura/artigo; save antigo (v3) ganha os campos novos sem perder runs
    confere(await pg.evaluate("""(()=>{ const v=C.ja.words[0], it=ensure(v.id); it.st=3; it.S=3; it.D=5; it.ultRev=addDays(TODAY(),-5); it.due=TODAY(); const a=JSON.stringify(it); RPG.on=true; RPG.fase=1; grade(v,true,{rec:true}); const igual=JSON.stringify(it)===a; RPG.fase=2; grade(v,true,{easy:true}); RPG.on=false; RPG.fase=0; return igual&&it.due>TODAY(); })()"""), f"{nome}: etapas do chefão contam uma revisão só")
    confere(await pg.evaluate("""(()=>{ const ws=C.ja.words.filter(v=>temGuarda(v)); return ws.length>150 && ws.every(v=>{ const q=quaseNomes(v).map(x=>x[0]); return q.length===2&&!q.includes(v.r)&&q[0]!==q[1]; }); })()"""), f"{nome}: leituras quase iguais nunca repetem a certa")
    confere(await pg.evaluate("""(()=>{ const g=S.rpg; S.rpg={runs:{ja:[{d:'2026-12-19',k:9,ok:9,no:1}],de:[]}}; const m=rpgM('ja'); const ok=m.cap===0&&S.rpg.runs.ja[0].k===9; S.rpg=g; return ok; })()"""), f"{nome}: progresso da versão 3 preservado")
    for l in ("ja", "de"):
        for c in range(5):
            await pg.evaluate(f"""(()=>{{ setLang('{l}'); rpgM('{l}').cap={c}; rpgM('{l}').prog=99; C['{l}'].words.slice(0,2).forEach(v=>{{ const it=ensure(v.id); it.st=3; it.S=3; it.D=5; it.ultRev=addDays(TODAY(),-5); it.due=TODAY(); }}); selectTab('jogo'); rpgComeca('{l}','dia'); }})()""")
            await pg.wait_for_timeout(350)
            confere(await pg.evaluate("!window.__rpgErro && RPG.fila.slice(-1)[0].guardiao===true"), f"{nome}: capítulo {c+1} ({l}) abre com guardião")
            await pg.evaluate("rpgFim('pausa')"); await pg.wait_for_timeout(100)
    confere(await pg.evaluate("window.__rpgErro||null") is None, f"{nome}: cena do Jogo sem erro")
    # chefão, abas
    await pg.evaluate("setLang('ja'); TAB='trilha'; trilhaSeg='gram'; render()"); await pg.wait_for_timeout(200)
    await pg.locator('button:has-text("Exame do nível")').first.click()
    await conduz(pg, "Chefão", maxk=40, sel="#main")
    for t in ("jogo", "trilha", "progresso", "hoje"):
        await pg.evaluate(f"selectTab('{t}')"); await pg.wait_for_timeout(250)
    # FSRS marcou o dia da próxima revisão
    confere(await pg.evaluate("Object.values(S.items).some(it=>it.S>0 && it.due>TODAY())"), f"{nome}: FSRS agendou revisões")
    # ditado direto: resposta certa dá 100%
    await pg.evaluate("setLang('de'); TAB='praticar'; render()")
    await pg.locator('button.card:has-text("📝 Ditado")').click(); await pg.wait_for_timeout(400)
    if await pg.locator(".ex-card textarea").count():
        alvo = await pg.evaluate("(()=>{ const its=sentencePool('de'); return null })()")
        await pg.evaluate("window.__dt = dtCheck('de',{text:'Ich habe heute keine Zeit.'},'ich habe heute keine zeit').score")
        confere(await pg.evaluate("window.__dt") == 1, f"{nome}: ditado confere palavra por palavra")
    # painel
    await pg.evaluate("selectTab('progresso')"); await pg.wait_for_timeout(300)
    confere(await pg.locator('h3:has-text("Está funcionando?")').count() == 1, f"{nome}: painel Está funcionando? aparece")
    confere(await pg.evaluate("Object.keys(S.ret||{}).length>=0 && retencao('ja',30).n>=0"), f"{nome}: retenção calculada")
    # backup
    await pg.evaluate("delete S.lastBackup; TAB='hoje'; render()")
    if await pg.locator("text=Baixar agora").count():
        async with pg.expect_download() as d:
            await pg.click("text=Baixar agora")
        confere((await d.value).suggested_filename.endswith(".json"), f"{nome}: backup baixado")
    else:
        confere(False, f"{nome}: lembrete de backup apareceu")
    confere(not erros, f"{nome}: sem erro de JavaScript {erros[:3]}")
    await ctx.close()


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        await tela(br, {"width": 400, "height": 860}, "celular")
        await tela(br, {"width": 1280, "height": 800}, "DeX")
        await br.close()
    print(f"\n{len(falhas)} falha(s)")
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    asyncio.run(main())
