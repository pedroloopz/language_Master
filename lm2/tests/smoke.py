"""Teste do Language Master 2 num Chrome sem tela (roda no GitHub Actions a cada mudança em lm2/).

Abre o app servido de lm2/ (python -m http.server), com voz simulada (tests/mock.js), em tela de celular e de DeX,
e percorre: pomodoro em japonês e em alemão, blocos de Praticar, produção, Jogo (expedição), chefão,
trilha, progresso e backup; e, da v4.1, portão, teste do mês, música e backup privado. Falha se algum caminho travar ou se aparecer erro de JavaScript.
Uso: (em lm2/) python -m http.server 8766 &  python tests/smoke.py
"""
import asyncio
import base64
import json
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
    for _ in range(900):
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
    # v4.1.1: golpe atrasado do inimigo anterior não apaga o que acabou de entrar
    await pg.evaluate("""(()=>{ setLang('ja'); selectTab('jogo'); rpgM('ja').visto.i0=1; rpgM('ja').cap=0; rpgComeca('ja','dia'); RPG.cena.golpe(true,false,null); setTimeout(()=>RPG.cena.entra('tengu',{}),380); })()"""); await pg.wait_for_timeout(1300)
    confere(await pg.evaluate("RPG.cena.en.nome==='tengu' && !RPG.cena.en.morto"), f"{nome}: inimigo novo aparece mesmo com golpe atrasado")
    # depois de responder, o Continuar está na tela e nada o cobre
    await pg.evaluate("""(()=>{ RPG.host.innerHTML=''; RPG.host.append(vxMeaning(C.ja.words[0],()=>{},{pre:true})); [...RPG.host.querySelectorAll('.opt')].find(o=>o.textContent!==C.ja.words[0].m).click(); })()"""); await pg.wait_for_timeout(900)
    confere(await pg.evaluate("(()=>{ const b=RPG.host.querySelector('.btn.primary.wide'), r=b.getBoundingClientRect(); return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===b; })()"), f"{nome}: botão Continuar à vista no Jogo")
    await pg.evaluate("rpgFim('pausa')"); await pg.wait_for_timeout(100)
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


FALSO_GITHUB = {"privado": True, "arq": None, "sha": 0, "puts": 0}


async def github(route):
    """api.github.com de mentira: um repositório com um arquivo só, com conferência de sha."""
    g, r = FALSO_GITHUB, route.request
    cab = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*"}
    async def diz(s, j):
        await route.fulfill(status=s, json=j, headers=cab)
    if r.method == "OPTIONS":
        return await diz(200, {})
    if r.headers.get("authorization") != "Bearer chave-de-teste":
        return await diz(401, {})
    if "/contents/" not in r.url:
        return await diz(200, {"private": g["privado"]})
    if r.method == "GET":
        return await diz(200, {"sha": str(g["sha"]), "content": g["arq"]}) if g["arq"] else await diz(404, {})
    b = json.loads(r.post_data)
    if g["arq"] and b.get("sha") != str(g["sha"]):
        return await diz(409 if b.get("sha") else 422, {})
    g["arq"], g["sha"], g["puts"] = b["content"], g["sha"] + 1, g["puts"] + 1
    await diz(200, {"content": {"sha": str(g["sha"])}})


async def v41(br):
    """Portão das Palavras, teste do mês, música do jogo e backup privado."""
    ctx = await br.new_context(viewport={"width": 400, "height": 860}, service_workers="block")
    await ctx.add_init_script(path=MOCK)
    await ctx.route("https://api.github.com/**", github)
    pg = await ctx.new_page()
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    await pg.goto(U); await pg.wait_for_timeout(1200)
    await pg.click('button:has-text("Bora estudar")')
    for l in ("ja", "de"):
        await pg.evaluate(f"setLang('{l}'); selectTab('jogo')")
        try:
            await pg.wait_for_function(f"MUS.atual&&MUS.atual.n==='{l}_vila'", timeout=15000)
        except Exception:
            pass
        confere(await pg.evaluate("MUS.atual&&MUS.atual.n") == f"{l}_vila", f"música da vila toca ({l})")
        antes = await pg.evaluate(f"portaoProx('{l}',20).map(x=>x.k+x.i).join()")
        await pg.click('button:has-text("Abrir o portão")'); await pg.wait_for_timeout(300)
        for _ in range(200):
            if await pg.locator('h2:has-text("Portão:")').count():
                break
            b = pg.locator('.rpg-triagem button:has-text("Não sei"):not([disabled])')
            if await b.count():
                await b.click()
            await pg.wait_for_timeout(300)
        n = await pg.evaluate(f"[esperando('{l}'), newQueue('{l}').slice(0,8).filter(v=>v.catKey).length, portaoProx('{l}',20).map(x=>x.k+x.i).join()]")
        confere(n[0] == 20 and n[1] >= 3 and n[2] != antes, f"portão {l}: 20 palavras viraram fila ({n[0]}, {n[1]} nas 8 primeiras)")
        confere(await pg.evaluate(f"newQueue('{l}').filter(v=>v.catKey).every(v=>v.m&&v.m.length>1&&CAT_FIXM['{l}'].get(v.catKey)!==null)"), f"portão {l}: só entram palavras com sentido revisado")
        await pg.click('button:has-text("Voltar à vila")')
        await pg.evaluate("""(()=>{ const l=L(); C[l].words.slice(0,4).forEach(v=>{ const it=ensure(v.id); it.st=3; it.S=3; it.D=5; it.ultRev=addDays(TODAY(),-5); it.due=TODAY(); }); S.settings.sounds=false; rpgM(l).visto={i0:1}; rpgComeca(l,'dia'); })()""")
        try:
            await pg.wait_for_function(f"MUS.atual&&/^{l}_(luta1|chefe)$/.test(MUS.atual.n)", timeout=15000)
        except Exception:
            pass
        confere(await pg.evaluate("(MUS.atual||{}).n||''") in (f"{l}_luta1", f"{l}_chefe"), f"música troca na expedição, mesmo com os sons desligados ({l})")
        await pg.evaluate("MUS.mudo=true"); await pg.wait_for_timeout(700)
        confere(await pg.evaluate("MUS.master.gain.value") < .02, f"música para nos exercícios de escuta ({l})")
        await pg.evaluate("MUS.mudo=false; S.settings.sounds=true; rpgFim('pausa')"); await pg.wait_for_timeout(100)
        # teste do mês
        await pg.evaluate("TAB='progresso'; progSeg='testes'; render()"); await pg.wait_for_timeout(200)
        confere(not await pg.evaluate("MUS.on") or await pg.wait_for_timeout(300) is None and not await pg.evaluate("MUS.on"), f"música para fora do Jogo ({l})")
        xp = await pg.evaluate("Object.keys(S.items).length")
        await pg.click('button:has-text("Fazer o teste")'); await pg.wait_for_timeout(200)
        for _ in range(200):
            if await pg.evaluate(f"!!testeFeito('{l}')"):
                break
            for alvo in ('button:has-text("Ir para o vocabulário")', '.opt:not([disabled]) >> visible=true'):
                b = pg.locator("#main " + alvo)
                if await b.count():
                    try:
                        await b.first.click(timeout=1500)
                    except Exception:
                        pass
                    break
            await pg.wait_for_timeout(120)
        t = await pg.evaluate(f"testeFeito('{l}')")
        confere(bool(t) and t["voc"] > 0 and 0 <= t["esc"] <= 100, f"teste do mês {l} até o fim: {t}")
        confere(await pg.evaluate("Object.keys(S.items).length") == xp, f"teste do mês {l} não mexe na revisão")
    # backup privado
    async def liga(chave):
        await pg.evaluate("TAB='progresso'; progSeg='ajustes'; render()"); await pg.wait_for_timeout(200)
        await pg.fill('#nvCard input[type=text]', "https://github.com/fulano/lm2-progresso")
        await pg.fill('#nvCard input[type=password]', chave)
        await pg.click('#nvCard button:has-text("Ligar")'); await pg.wait_for_timeout(700)
        return await pg.inner_text("#nvCard")
    FALSO_GITHUB["privado"] = False
    confere("público" in await liga("chave-de-teste") and not FALSO_GITHUB["puts"], "backup recusa repositório público")
    FALSO_GITHUB["privado"] = True
    confere("chave venceu" in await liga("chave-errada") and not FALSO_GITHUB["puts"], "backup avisa quando a chave está errada")
    confere("✓ Ligado" in await liga("chave-de-teste") and FALSO_GITHUB["puts"] == 1, "backup liga e grava no repositório privado")
    guardado = base64.b64decode(FALSO_GITHUB["arq"]).decode()
    confere(json.loads(guardado)["items"] == await pg.evaluate("S.items") and "chave-de-teste" not in guardado, "backup tem o progresso inteiro e não tem a chave")
    confere(await pg.evaluate("!JSON.stringify(S).includes('chave-de-teste')"), "a chave não entra no progresso exportável")
    # outro aparelho gravou no meio: junta os dois
    outro = json.loads(guardado)
    outro["mod"] += 9e6
    outro["items"]["de:outro-aparelho"] = {"st": 3, "S": 5, "D": 5, "ultRev": "2026-12-20", "due": "2026-12-30", "ok": 3, "no": 0}
    FALSO_GITHUB["arq"], FALSO_GITHUB["sha"] = base64.b64encode(json.dumps(outro).encode()).decode(), 77
    await pg.evaluate("ensure(C.ja.words[30].id).nota='daqui'; save()")
    ok = await pg.evaluate("nvSalva(true)")
    junto = json.loads(base64.b64decode(FALSO_GITHUB["arq"]).decode())["items"]
    confere(ok and "de:outro-aparelho" in junto and any(x.get("nota") == "daqui" for x in junto.values()), "dois aparelhos: o progresso dos dois é juntado")
    confere(await pg.evaluate("""(()=>{ const a=JSON.parse(JSON.stringify(S)), b=juntaProgresso(a,a), c=JSON.stringify; const o=x=>c(Object.keys(x).sort().map(k=>[k,x[k]])); return o(a.items)===o(b.items)&&a.xp===b.xp&&c(a.order)===c(b.order)&&c(a.hist)===c(b.hist); })()"""), "juntar o progresso com ele mesmo não muda nada")
    confere(await pg.evaluate("""(()=>{ const a=JSON.parse(JSON.stringify(S)), v={items:{},order:{ja:[],de:[]},hist:{},xp:0,catalog:{},mod:Date.now()+1e9}, r=juntaProgresso(a,v); return Object.keys(a.items).every(k=>r.items[k])&&r.xp===a.xp; })()"""), "um backup vazio nunca apaga o progresso")
    # v4.2: mudança que não subiu antes de fechar o app sobe na abertura seguinte; falha aparece em Hoje
    await pg.wait_for_timeout(600)
    await pg.evaluate("(()=>{ const c=nvCfg(); c.ult=1; nvPoe(c); })()"); antes = FALSO_GITHUB["puts"]
    await pg.reload(); await pg.wait_for_timeout(3500)
    confere(FALSO_GITHUB["puts"] > antes and await pg.evaluate("!nvCfg().erro&&nvCfg().ult>1"), "o que ficou pendente sobe ao abrir o app")
    await pg.evaluate("(()=>{ const c=nvCfg(); c.tok='vencida'; nvPoe(c); TAB='hoje'; render(); })()")
    await pg.evaluate("nvSalva(true)")
    confere("parou" in await pg.inner_text("#nvAviso"), "backup que falhou avisa em Hoje")
    await pg.evaluate("(()=>{ const c=nvCfg(); c.tok='chave-de-teste'; nvPoe(c); })()")
    await pg.click('#nvAviso button:has-text("Tentar de novo")'); await pg.wait_for_timeout(700)
    confere((await pg.inner_text("#nvAviso")).strip() == "", "o aviso some quando o backup volta")
    # v4.2: sequência conta Jogo e escuta; passos do dia
    confere(await pg.evaluate("""(()=>{ const g=JSON.stringify(S.hist), f=S.frozen; S.frozen=[]; S.hist={}; const y=addDays(TODAY(),-1); S.hist[y]={ja:{ok:7,no:3}}; S.hist[TODAY()]={de:{min:9}}; const a=streak(); S.hist[y]={ja:{ok:3,no:1}}; const b=streak(); S.hist=JSON.parse(g); S.frozen=f; return a===2&&b===1; })()"""), "sequência conta Jogo e escuta, mas não um toque só")
    confere(await pg.evaluate("""(()=>{ setLang('de'); selectTab('praticar'); $('#pratEscuta').click(); const m=dayRec('de').min; pratMinuto(); const a=dayRec('de').min; PRAT.vivo-=200000; stopClip(); pratMinuto(); const b=dayRec('de').min; selectTab('hoje'); pratMinuto(); return a===m+1&&b===a&&dayRec('de').min===a; })()"""), "Praticar soma minutos só com atividade")
    await pg.evaluate("rpgSt().runs={ja:[],de:[]}; setLang('ja'); selectTab('hoje')")
    confere(await pg.locator("#passos .passo").count() == 4, "Hoje mostra os 4 passos")
    await pg.click("#passos .btn.primary"); await pg.wait_for_timeout(500)
    confere(await pg.evaluate("RPG.on&&RPG.l==='ja'"), "o botão do próximo passo abre a expedição")
    await pg.evaluate("RPG.ok=1; rpgFim('vitoria'); selectTab('hoje')")
    confere(await pg.evaluate("passosDoDia()[0].ok&&!passosDoDia()[2].ok"), "expedição vencida marca o passo")
    for s, t in (("resumo", "Está funcionando?"), ("testes", "Habilidades"), ("liga", "Liga da semana"), ("ajustes", "Backup manual")):
        await pg.evaluate(f"progSeg='{s}'; selectTab('progresso')")
        confere(await pg.locator(f'h3:has-text("{t}")').count() == 1, f"Progresso › {s} abre")
    await pg.evaluate("progSeg='ajustes'; render()")
    await pg.click('#nvCard button:has-text("Desligar")')
    confere(await pg.evaluate("localStorage.getItem('lm2_nuvem')") is None, "desligar apaga a chave do aparelho")
    confere(not erros, f"v4.1 sem erro de JavaScript {erros[:3]}")
    await ctx.close()


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        await v41(br)
        await tela(br, {"width": 400, "height": 860}, "celular")
        await tela(br, {"width": 1280, "height": 800}, "DeX")
        await br.close()
    print(f"\n{len(falhas)} falha(s)")
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    asyncio.run(main())
