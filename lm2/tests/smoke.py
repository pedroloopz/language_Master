"""Teste do Language Master 2 num Chrome sem tela (roda no GitHub Actions a cada mudança em lm2/).

Abre o app servido de lm2/ (python -m http.server), com voz simulada (tests/mock.js), em tela de celular e de DeX,
e percorre: pomodoro em japonês e em alemão, catálogo do alemão, blocos de Praticar, produção, chefão, revisar,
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
    # catálogo do alemão
    await pg.evaluate("setLang('de'); TAB='praticar'; render()")
    await pg.locator('button.card:has-text("Catálogo")').click(); await pg.wait_for_timeout(300)
    confere(await pg.locator('button:has-text("Amostra (50)")').count() == 4, f"{nome}: catálogo com 4 níveis")
    await pg.locator('button:has-text("Amostra (50)")').nth(1).click(); await pg.wait_for_timeout(300)
    for k in range(140):
        mc = pg.locator("#bzMC button")
        if await mc.count() and await mc.first.is_visible():
            await mc.first.click(); await pg.wait_for_timeout(200); continue
        if not await pg.locator(".bans .bk").is_visible():
            break
        await pg.click(".bans .bk" if k % 4 else ".bans .bu"); await pg.wait_for_timeout(200)
    confere(await pg.evaluate("!!S.catalog.deA1 && S.catalog.deA1.sampDone"), f"{nome}: amostra do alemão A1 concluída")
    if await pg.locator('#bzRes button:has-text("Voltar")').count():
        await pg.click('#bzRes button:has-text("Voltar")')
    # Praticar: cada bloco abre
    for t in ("🎧 Maratona", "🗣 Shadowing", "🎙 Fala", "📖 Leitura", "🩹 Banco de erros", "✍️ Produção", "📝 Ditado"):
        await pg.evaluate("document.body.classList.remove('bz-on'); TAB='praticar'; render()")
        await pg.locator(f'button.card:has-text("{t}")').click(); await pg.wait_for_timeout(400)
    # Mundo 3D: abre cada ambiente e joga uma partida de "Achar" no alemão (acertando objeto e artigo)
    await pg.evaluate("setLang('de'); TAB='praticar'; render()")
    await pg.locator('button.card:has-text("🏯 Mundo 3D")').click(); await pg.wait_for_timeout(200)
    n = await pg.locator(".w3d-card").count()
    for i in range(n):
        await pg.locator(".w3d-card").nth(i).click(); await pg.wait_for_timeout(250)
        await pg.click('button:has-text("← Ambientes")'); await pg.wait_for_timeout(150)
    await pg.locator(".w3d-card").first.click(); await pg.wait_for_timeout(200)
    for _ in range(40):
        if await pg.locator(".w3d-cv").count() and not await pg.locator(".w3d-carga").count():
            break
        await pg.wait_for_timeout(500)
    confere(await pg.locator(".w3d-cv").count() == 1, f"{nome}: Mundo 3D com modelos (WebGL) montado")
    await pg.evaluate("document.querySelectorAll('.w3d-obj')[0].click()"); await pg.wait_for_timeout(600)
    foto = await pg.evaluate("(()=>{ const i=document.querySelector('.w3d-info .foto img'); return i ? i.complete && i.naturalWidth : 0 })()")
    confere(foto > 0, f"{nome}: foto real do objeto aparece no cartão ({foto}px)")
    await pg.click('button:has-text("Achar 👀")'); await pg.wait_for_timeout(300)
    for _ in range(12):
        if not await pg.evaluate("G3.on"):
            break
        await pg.evaluate("document.querySelectorAll('.w3d-obj')[G3.q[G3.qi]].click()"); await pg.wait_for_timeout(150)
        art = await pg.evaluate("G3.cur()[3].split(' ')[0]")
        await pg.locator(f'.w3d-info button:text-is("{art}")').click(); await pg.wait_for_timeout(1000)
    fim = await pg.locator(".w3d-info h3").all_inner_texts()
    # modo Ação (colocações)
    await pg.click('button:has-text("Ação 🔗")'); await pg.wait_for_timeout(300)
    for _ in range(12):
        if not await pg.evaluate("G3.on"):
            break
        await pg.evaluate("document.querySelectorAll('.w3d-obj')[G3.q[G3.qi]].click()"); await pg.wait_for_timeout(1800)
    acao = await pg.locator(".w3d-info h3").all_inner_texts()
    confere(any("pontos" in t for t in acao), f"{nome}: Mundo 3D modo Ação até o fim {acao}")
    confere(n == 11 and any("pontos" in t for t in fim), f"{nome}: Mundo 3D ({n} ambientes) e partida até o fim {fim}")
    # chefão, abas
    await pg.evaluate("setLang('ja'); S.journey.ja=11; TAB='hoje'; render()"); await pg.wait_for_timeout(200)
    await pg.click('button:has-text("Enfrentar o chefão")')
    await conduz(pg, "Chefão", maxk=40, sel="#main")
    for t in ("revisar", "trilha", "progresso", "hoje"):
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


asyncio.run(main())
