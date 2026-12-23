# Quantia Energia Hub

Hub da mesa de energia: as funções do Quant Energia App (Bandeiras, PLD diário, Pricing, Hidrologia) numa interface
única, com Mesa de widgets, inspetor de detalhe e alertas, paleta de comando (`Ctrl K`) e teclado.

```sh
python3 servir.py        # http://127.0.0.1:8790/
```

Estático, sem build nem dependências. Os dados e as contas são cópias do app (ver `ORIGEM.md`); o repositório funciona
sozinho em qualquer máquina.

| Pasta | Conteúdo |
|---|---|
| `index.html`, `hub.css`, `hub.js` | casca e núcleo (API `Q.registrar`, documentada no topo do `hub.js`) |
| `funcoes/` | uma função por arquivo: `band` Bandeiras, `risk` PLD diário, `nen` Pricing, `hyd` Hidrologia, `mp` Médio prazo, `chu` Chuva (do `chuva-afluencia-analytics`), `mkt` Mercado e `res` Research (estes dois com dados fictícios) |
| `app/` | contas do app, sem alteração |
| `dados/` | dados do app (`data/serving`) |
| `metodologia/` | o texto das metodologias do app (abas Metodologia e Fundamentos) |
| `docs/INTEGRACAO.md` | migrar para outra máquina, ligar ao `data/serving` real, contrato dos arquivos, arquivos que faltam (NEWAVE, carga, SEAS5), regras de interface e os prompts para a outra máquina |
| `docs/MAPA.md` | o que o app tem e onde fica no hub; o que falta construir |
| `docs/PADROES.md` | cada padrão da interface e de onde veio |
| `ferramentas/verificar.mjs` | verificação no Chrome headless (rolagem, NaN, erros, capturas) |

Origem: variante 14 do laboratório [`quantia-ui-lab`](https://github.com/pimenta-arthur/quantia-ui-lab)
(marcação `v14-widget-completa`).
