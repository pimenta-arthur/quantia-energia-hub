# Auditoria · Pricing (app × hub) · 21/12/26

**Método diferente das outras funções.** O Pricing já foi trabalhado aqui com decisões próprias (Compacta/Completa,
widget, colunas, política em popover, Swap fora etc.). Por isso a auditoria roda **num ramo à parte**
(`auditoria-pricing`, servido na porta **8791**), partindo da versão atual (`main`, porta 8790, que não muda). O Arthur
compara as duas e escolhe o que levar para a 8790, item a item.

Comparação: app (`pricing_descolamento/compra_venda.html`, `index.html` e `fundamentos.html`, porta 8000) × abas do hub
(Compra e venda, Realizado e deck, Física e desempenho). **A** = falta função ou informação; **B** = diferente do app;
**C** = lê mal. **Coluna "Conflito"**: "sim" quando o item mexe em algo já combinado no hub (não aplicado, só sugestão).

## Aplicado na 8791

| # | App | Hub (8790) | Prio. | Na 8791 | Conflito |
|---|---|---|---|---|---|
| 1 | Premissas no topo: deck NEWAVE, modelo v2.2, dados horários até, 5 cenários, rodada | "Deck out/26 · v2.2" e a data | A | Botão "Premissas ⓘ" com deck, modelo, dados até, cenários, horizonte, piso e teto, rodada | não |
| 2 | **Choque no PLD do SE** (página Descolamento): choque em R$/MWh ou % do SE, atalhos −30/−10/+10/+30; por ano e semestre, Δ NE e Δ N, SE, NE e N base e com choque | Não tem | A | Recolhido na Compra e venda, depois do Resumo por produto, mesma conta do app | não |
| 3 | Descolamento realizado por mês: os 12 meses visíveis | Tabela dos meses cortava depois de ago (rolagem lateral) | C | Tabela compacta: 12 meses sem rolagem | não |
| 4 | Fundamentos por produto: todas as colunas visíveis | Cortava Folga lim., Trava NE e k NE | C | Tabela compacta: todas as colunas | não |

## Não aplicado (para decidir)

| # | App | Hub (8790) | Prio. | Sugestão | Conflito |
|---|---|---|---|---|---|
| 5 | Tabela "Preço justo por produto" (SE, NE justo, N justo, PLD NE, PLD N, % horas travadas NE) com Copiar | Justo só pelo "Mostrar justo" na cotação; sem tabela própria nem % de horas travadas | B | Coluna "Justo" e "% travadas" no Resumo por produto, ou tabela própria recolhida | talvez (Resumo já combinado) |
| 6 | Fundamentos do deck em minis de 3 colunas, sem legenda em cada mini (legenda única) | 2 colunas, legenda "Modelo/Realizado" repetida em cada mini | C | 3 colunas e legenda única | não |
| 7 | "Próximos passos" no fim da página (Sul, mês corrente, Swap, comparar versões) | Na Metodologia | — | Manter na Metodologia | — |
| 8 | Swap (oculto no app) | Fora, registrado em D045/D053/D054 | — | Manter fora | sim (decisão) |
