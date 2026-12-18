"""Copia o texto das metodologias do Quant Energia App para metodologia/<função>.html (só o conteúdo de <main>, sem a
casca do app). O hub mostra esses arquivos como aba "Metodologia" de cada função, com índice (hub.js › Q.documento).

Uso (só quando o Arthur pedir para recopiar): python3 ferramentas/copiar_metodologia.py ~/projects/quant-energia-app
Os links para outras páginas do app viram rotas do hub; os que não têm destino viram texto.
"""
import pathlib
import re
import sys

APP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "~/projects/quant-energia-app").expanduser()
HUB = pathlib.Path(__file__).resolve().parent.parent
PAGINAS = [  # (arquivo do app, arquivo do hub)
    ("web/forecast_bandeiras/metodologia.html", "metodologia/forecast_bandeiras.html"),
    ("web/risk_lab_dessem/metodologia.html", "metodologia/risk_lab_dessem.html"),
    ("web/hydro_inflow_similarity/metodologia.html", "metodologia/hydro_inflow_similarity.html"),
    ("web/hydro_inflow_similarity/fundamentos.html", "metodologia/hydro_fundamentos.html"),
]
ROTAS = {  # página do app → rota do hub
    "forecast_bandeiras/index.html": "#band/projecao", "forecast_bandeiras/relato.html": "#band/projecao",
    "forecast_bandeiras/metodologia.html": "#band/metodologia",
    "risk_lab_dessem/index.html": "#risk/hoje", "risk_lab_dessem/simulador.html": "#risk/simulador",
    "risk_lab_dessem/metodologia.html": "#risk/metodologia", "risk_lab_dessem/metodologia-v1.html": "#risk/metodologia",
    "hydro_inflow_similarity/index.html": "#hyd/ena", "hydro_inflow_similarity/clima.html": "#hyd/clima",
    "hydro_inflow_similarity/metodologia.html": "#hyd/metodologia", "hydro_inflow_similarity/fundamentos.html": "#hyd/fundamentos",
    "pricing_descolamento/index.html": "#nen/compra", "pricing_descolamento/compra_venda.html": "#nen/compra",
}


def link(m, pasta):
    href, resto, texto = m.group(1), m.group(2), m.group(3)
    if href.startswith("http"):
        return m.group(0)  # fonte externa: fica como está
    alvo = href.split("#")[0]
    if alvo in ("", "."):
        return f"<span>{texto}</span>"  # âncora na mesma página: o índice do hub cobre
    caminho = (pathlib.PurePosixPath(pasta) / alvo).as_posix()
    caminho = re.sub(r"[^/]+/\.\./", "", caminho).replace("./", "")
    rota = ROTAS.get(caminho)
    return f'<a href="{rota}">{texto}</a>' if rota else f"<span>{texto}</span>"


for orig, dest in PAGINAS:
    html = (APP / orig).read_text(encoding="utf-8")
    m = re.search(r"<main[^>]*>(.*)</main>", html, re.S)
    corpo = m.group(1) if m else ""
    corpo = re.sub(r"<script.*?</script>", "", corpo, flags=re.S)
    pasta = pathlib.PurePosixPath(orig).parent.relative_to("web").as_posix()
    corpo = re.sub(r'<a href="([^"]*)"([^>]*)>(.*?)</a>', lambda mm: link(mm, pasta), corpo, flags=re.S)
    cab = f"<!-- Copiado de {orig} do Quant Energia App (só <main>, sem alteração no texto) por ferramentas/copiar_metodologia.py. -->\n"
    (HUB / dest).parent.mkdir(parents=True, exist_ok=True)
    (HUB / dest).write_text(cab + corpo.strip() + "\n", encoding="utf-8")
    print(dest, len(corpo), "caracteres,", corpo.count("<section"), "seções")
