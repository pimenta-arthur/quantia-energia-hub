"""Traz a página da chuva (~/projects/chuva-afluencia-analytics/web/chuva) para o hub, sem mudar contas nem desenho.

Uso: python3 ferramentas/copiar_chuva.py [pasta do projeto da chuva]

- dados (pagos, da Tempo OK) → dados/chuva_afluencia/ (fora do git, ver .gitignore)
- contas e desenho → app/chuva_afluencia/: graficos.js (do padrão de lá, com a dica própria), comum.js, aval.js
- cada página (Chuva, ENA, Modelos) → app/chuva_afluencia/paginas.js: o HTML do <main> (sem a navegação nem o título),
  os scripts que ela carrega (graficos.js, comum.js, aval.js) e o script dela, embrulhados numa função CHU_PAGINAS[nome](el),
  que o hub chama ao abrir a aba: as constantes de cada página ficam locais (a ENA e o comum.js têm nomes iguais)
- o CSS de lá (base, painel e o de cada página) → app/chuva_afluencia/chuva.css, todo com o prefixo .chu e as cores
  ligadas às do hub (o tema claro e escuro seguem o do hub)
- metodologia.html → metodologia/chuva_afluencia.html (só o <main>), lida pelo Q.documento
"""
import json
import pathlib
import re
import shutil
import sys

ORIG = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path.home() / "projects/chuva-afluencia-analytics")
WEB = ORIG / "web"
HUB = pathlib.Path(__file__).resolve().parent.parent
APP = HUB / "app/chuva_afluencia"
DADOS = HUB / "dados/chuva_afluencia"
APP.mkdir(parents=True, exist_ok=True)
DADOS.mkdir(parents=True, exist_ok=True)

# dados
for f in ["dados.js", "dados_ena.js"]:  # os mapas PNG da Tempo OK (index_mapa_tok.html, variante de teste) não vêm
    shutil.copy(WEB / "chuva" / f, DADOS / f)

# contas e desenho (graficos.js com a dica numa div própria, para não disputar a do hub)
g = (WEB / "padrao/graficos.js").read_text(encoding="utf-8").replace('document.getElementById("dica")', 'document.getElementById("chu-dica")')
(APP / "graficos.js").write_text(g, encoding="utf-8")
for f in ["comum.js", "aval.js"]:
    shutil.copy(WEB / "chuva" / f, APP / f)


def pagina(arq):
    t = (WEB / "chuva" / arq).read_text(encoding="utf-8")
    main = re.search(r"<main>(.*?)</main>", t, re.S).group(1)
    main = re.sub(r'<nav class="nav".*?</nav>', "", main, flags=re.S)
    hero = re.search(r'<section class="hero".*?</section>', main, re.S)
    meta = ""
    if hero:
        m = re.search(r'<div class="meta"[^>]*>.*?</div>', hero.group(0), re.S)
        meta = m.group(0) if m else ""
        main = main.replace(hero.group(0), meta)
    # links entre as páginas de lá viram as abas do hub
    main = main.replace('href="./modelos.html"', 'href="#chu/modelos"').replace('href="./metodologia.html"', 'href="#chu/metodologia"') \
               .replace('href="./index.html"', 'href="#chu/chuva"').replace('href="./ena.html"', 'href="#chu/ena"')
    css = "\n".join(re.findall(r"<style>(.*?)</style>", t, re.S))
    libs = {"../padrao/graficos.js": APP / "graficos.js", "comum.js": APP / "comum.js", "aval.js": APP / "aval.js"}
    usa = [libs[x] for x in re.findall(r'<script src="([^"]+)"></script>', t) if x in libs]
    scripts = [f.read_text(encoding="utf-8") for f in usa] + re.findall(r"<script>(.*?)</script>", t, re.S)
    js = "\n".join(scripts).replace('href="./modelos.html"', 'href="#chu/modelos"').replace('href="./metodologia.html"', 'href="#chu/metodologia"')
    return main, css, js


def escopo(css):
    """prefixa cada seletor com .chu e troca :root/body/main pelo próprio .chu"""
    out = []
    for bloco in re.split(r"(?<=\})", css):
        if "{" not in bloco:
            out.append(bloco)
            continue
        sel, corpo = bloco.split("{", 1)
        if sel.strip().startswith("@media"):
            out.append(sel + "{" + escopo(corpo))
            continue
        s2 = []
        for s in sel.split(","):
            s = s.strip()
            if not s:
                continue
            if s.startswith("@") or s.startswith("from") or s.startswith("to") or s.endswith("%"):
                s2.append(s)
                continue
            s = re.sub(r"^:root(:not\(\[data-theme=\"light\"\]\))?|^:root\[data-theme=\"dark\"\]", ".chu", s)
            s = re.sub(r"^(html|body|main)\b", ".chu", s)
            s2.append(s if s.startswith(".chu") else ".chu " + s)
        out.append(", ".join(s2) + " {" + corpo)
    return "".join(out)


# remendos de apresentação nas páginas (nunca nas contas): cada um precisa casar, senão o script para (a página de lá mudou)
REMENDOS = {
    "ena": [  # valor escrito no fim da curva do modelo em destaque e no último realizado (regra do hub: valores escritos)
        ("      // cruz e tooltip por dia\n",
         "      if (!evo && sel.length === 1) {  // [hub] valores escritos no fim da curva\n"
         "        const ip = hoje[est.ref].findLastIndex(v => v != null), io = ons.findLastIndex(v => v != null);\n"
         "        if (ip >= 0) S(svg, \"text\", { x: x(dias[ip]) - 2, y: y(hoje[est.ref][ip]) - 7, \"text-anchor\": \"end\", class: \"forte chu-rot\" }, n(hoje[est.ref][ip]));\n"
         "        if (io >= 0) S(svg, \"text\", { x: x(dias[io]) - 2, y: y(ons[io]) - 7, \"text-anchor\": \"end\", class: \"chu-rot\" }, n(ons[io]));\n"
         "      }\n"
         "      // cruz e tooltip por dia\n"),
    ],
    "modelos": [  # o modelo em destaque leva o valor da média móvel no fim da linha
        ("class: dest ? \"forte\" : null }, nomeCurto(p))",
         "class: dest ? \"forte\" : null }, dest ? `${nomeCurto(p)} ${n(ser[p][ult], 1)}` : nomeCurto(p))"),
    ],
}

PAGS = {"chuva": "index.html", "ena": "ena.html", "modelos": "modelos.html"}
partes, estilos = {}, []
base = (WEB / "padrao/base.css").read_text(encoding="utf-8") + "\n" + (WEB / "padrao/painel.css").read_text(encoding="utf-8")
# as cores e fontes de lá ficam ligadas às do hub (claro e escuro); o resto do base.css vale só dentro de .chu
base = re.sub(r":root\s*\{.*?\}", "", base, count=1, flags=re.S)
base = re.sub(r"@media \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme=\"light\"\]\)\s*\{.*?\}\s*\}", "", base, count=1, flags=re.S)
base = re.sub(r":root\[data-theme=\"dark\"\]\s*\{.*?\}", "", base, count=1, flags=re.S)
estilos.append(escopo(base))
for nome, arq in PAGS.items():
    main, css, js = pagina(arq)
    for velho, novo in REMENDOS.get(nome, []):
        assert js.count(velho) == 1, f"remendo não casou em {arq}: {velho[:50]!r}"
        js = js.replace(velho, novo)
    partes[nome] = (main, js)
    estilos.append(f"/* {arq} */\n" + escopo(re.sub(r":root\s*\{[^}]*--mod-1[^}]*\}|@media \(prefers-color-scheme: dark\)\s*\{\s*:root[^}]*\}\s*\}|:root\[data-theme=\"dark\"\]\s*\{[^}]*\}", "", css)))

TOKENS = """/* cores e fontes do padrão da chuva ligadas às do hub (seguem o tema claro/escuro do hub) */
.chu { --bg: var(--surface-2); --rule: var(--line-soft); --accent: var(--s1); --accent-soft: var(--acc-soft, var(--sunken));
  --v1: var(--ruim); --vazio: var(--sunken); --vd: var(--bom); --bar-pers: var(--ink-4); --bar-modelo: var(--s1);
  --f-display: inherit; --f-body: inherit; --f-data: var(--mono, ui-monospace, "SF Mono", Menlo, monospace);
  --mod-1: var(--s1); --mod-2: #eb6834; --mod-3: #1baf7a; --mod-4: #eda100; --mod-5: #e87ba4; --mod-6: #008300; --mod-7: #4a3aa7; --mod-8: #e34948;
  display: flex; flex-direction: column; gap: 12px; font-size: 14px; line-height: 1.5; padding: 0; max-width: none; margin: 0; background: none; }
.chu > section, .chu > .aviso, .chu > .meta, .chu > p.confianca { background: var(--surface); border: 1px solid var(--line-soft); border-radius: 12px; padding: 14px 16px; margin: 0 !important; }
.chu > .meta { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12px; color: var(--ink-3); padding: 8px 14px; }
.chu h2 { font-size: 15px; font-weight: 600; }
.chu .bloco { background: none; border: 0; padding: 0; }
.chu-doc .doc-art { min-width: 0; overflow-wrap: anywhere; }   /* nomes longos de arquivo e links da metodologia de lá */
#chu-dica { position: fixed; z-index: 90; pointer-events: none; background: var(--ink); color: var(--surface); font-size: 12px; line-height: 1.4; padding: 6px 8px; border-radius: 6px; max-width: 340px; box-shadow: var(--sh-2, 0 4px 14px rgba(0,0,0,.2)); }
"""
(APP / "chuva.css").write_text("/* gerado por ferramentas/copiar_chuva.py: não editar à mão */\n" + "\n".join(estilos) + "\n" + TOKENS, encoding="utf-8")

js = ["/* gerado por ferramentas/copiar_chuva.py a partir de web/chuva do chuva-afluencia-analytics: não editar à mão */",
      "window.CHU_PAGINAS = {};"]
for nome, (main, script) in partes.items():
    js.append(f"window.CHU_PAGINAS[{json.dumps(nome)}] = function (el) {{\n  el.innerHTML = {json.dumps(main)};\n{script}\n  return {{ pegar: nm => eval(nm) }};\n}};")
libs = "\n".join((APP / f).read_text(encoding="utf-8") for f in ["graficos.js", "comum.js", "aval.js"])
js.append(f"/* só as contas (sem página), para o topo e o widget da Mesa */\nwindow.CHU_MOTOR = function () {{\n{libs}\n  return {{ pegar: nm => eval(nm) }};\n}};")
(APP / "paginas.js").write_text("\n".join(js), encoding="utf-8")

# metodologia: só o <main>
t = (WEB / "chuva/metodologia.html").read_text(encoding="utf-8")
m = re.search(r"<main>(.*?)</main>", t, re.S).group(1)
m = re.sub(r'<nav class="nav".*?</nav>', "", m, flags=re.S).replace('href="./index.html"', 'href="#chu/chuva"').replace('href="./modelos.html"', 'href="#chu/modelos"').replace('href="./ena.html"', 'href="#chu/ena"')
# lá são duas <section> (metodologia e modelos meteorológicos), cada uma com vários <h2>; aqui cada uma vira um arquivo e
# cada <h2> um capítulo (<section>), sem o "1." do título, como o Q.documento espera
for i, sec in enumerate(re.findall(r"<section[^>]*>(.*?)</section>", m, re.S)):
    h1 = re.search(r"<h1>.*?</h1>", sec, re.S)
    corpo = sec.replace(h1.group(0), "") if h1 else sec
    partes_h2 = re.split(r"(?=<h2>)", corpo)
    NUM = re.compile(r"<h2>\s*\d+\.\s*")
    caps = "".join("<section>" + NUM.sub("<h2>", x) + "</section>" for x in partes_h2 if x.strip())
    nome = ["chuva_afluencia.html", "chuva_afluencia_modelos.html"][i]
    (HUB / "metodologia" / nome).write_text(f"<!-- Copiado de web/chuva/metodologia.html do chuva-afluencia-analytics (seção {i + 1}) por ferramentas/copiar_chuva.py. -->\n{h1.group(0) if h1 else ''}{caps}", encoding="utf-8")
print("ok:", ", ".join(partes), "· css", round(len(TOKENS + ''.join(estilos)) / 1e3), "kB")
