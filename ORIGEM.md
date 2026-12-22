# Origem dos dados e das contas

Tudo que é real neste repositório foi **copiado** do Quant Energia App (`~/projects/quant-energia-app`). O hub não lê
nenhuma pasta fora da própria; funciona em qualquer máquina só com este repositório.

| Pasta do hub | Origem no app | O que é |
|---|---|---|
| `dados/<função>/` | `data/serving/<função>/` | JSON e scripts de dados que as páginas do app leem (59 arquivos) |
| `app/<função>/*_conta.js` | `web/<função>/*_conta.js` | contas do app, sem alteração: `descolamento_conta.js`, `compra_venda_conta.js`, `simulador_conta.js`, `relato_conta.js` |
| `metodologia/<função>.html` | `web/<função>/metodologia.html` e `fundamentos.html` | só o texto (`<main>`), por `ferramentas/copiar_metodologia.py`; links viram rotas do hub |

- **Cópia de 17/12/2026**, do app no commit `80634e0` (27/10/2026). Os dados vão até a rodada de outubro de 2026.
- É uma cópia fixa: o hub serve para montar a estrutura com o que já existe, não para acompanhar o dia a dia.

## Para recopiar (só quando o Arthur pedir)
```sh
APP=~/projects/quant-energia-app
rsync -a --delete --exclude .DS_Store --exclude chuva_afluencia "$APP/data/serving/" dados/   # a chuva vem de outro projeto
python3 ferramentas/copiar_metodologia.py "$APP"
for f in pricing_descolamento/descolamento_conta.js pricing_descolamento/compra_venda_conta.js \
         risk_lab_dessem/simulador_conta.js forecast_bandeiras/relato_conta.js; do cp "$APP/web/$f" "app/$f"; done
git -C "$APP" log -1 --format='%h %cd'   # anotar acima o commit e a data
```

## Chuva (outro projeto: `~/projects/chuva-afluencia-analytics`)
Autorizado pelo Arthur em 22/12/2026, só leitura. A função **Chuva** (tecla 8) traz as páginas de `web/chuva/` (Chuva,
ENA, Modelos e Metodologia) com as contas e o desenho de lá sem alteração; o hub só embrulha e liga as cores às dele.

| Aqui | Lá | O que é |
|---|---|---|
| `dados/chuva_afluencia/dados.js`, `dados_ena.js` | `web/chuva/` | previsões da **Tempo OK (dados pagos)**: ficam **fora do git** (`.gitignore`) |
| `app/chuva_afluencia/graficos.js`, `comum.js`, `aval.js` | `web/padrao/graficos.js`, `web/chuva/` | contas e desenho, sem alteração (a dica usa a div `#chu-dica`) |
| `app/chuva_afluencia/paginas.js` | `web/chuva/index.html`, `ena.html`, `modelos.html` | HTML + scripts de cada página numa função (gerado) |
| `app/chuva_afluencia/chuva.css` | `web/padrao/base.css`, `painel.css` e o `<style>` das páginas | prefixo `.chu`, cores do hub (gerado) |
| `metodologia/chuva_afluencia*.html` | `web/chuva/metodologia.html` | o texto, um capítulo por `<h2>` (gerado) |

- **Cópia de 22/12/2026**, do commit `2176d96` (09/12/2026): chuva até a rodada de 12/11/26; ENA até 31/10/26.
- **Camada do hub** (só apresentação): `funcoes/chuva.css` (filtros, tabelas compactas, Em quem confiar, widget) e, no
  gerador, `REMENDOS` (valores escritos no fim das curvas da ENA e da evolução do erro). Se a página de lá mudar e um
  remendo não casar, o `copiar_chuva.py` para e diz qual.
- Os mapas em PNG da Tempo OK (`index_mapa_tok.html`, variante de teste de lá) não vêm: a página usa o mapa calculado.
- Num clone sem os dados (o repositório é público), a aba avisa como trazê-los. Para copiar ou recopiar:
```sh
python3 ferramentas/copiar_chuva.py ~/projects/chuva-afluencia-analytics
```
