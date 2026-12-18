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
rsync -a --delete --exclude .DS_Store "$APP/data/serving/" dados/
python3 ferramentas/copiar_metodologia.py "$APP"
for f in pricing_descolamento/descolamento_conta.js pricing_descolamento/compra_venda_conta.js \
         risk_lab_dessem/simulador_conta.js forecast_bandeiras/relato_conta.js; do cp "$APP/web/$f" "app/$f"; done
git -C "$APP" log -1 --format='%h %cd'   # anotar acima o commit e a data
```
