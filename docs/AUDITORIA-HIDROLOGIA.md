# Auditoria · Hidrologia (app × hub) · 19/12/26

Comparação lado a lado, na mesma largura (1470 px), do app (`hydro_inflow_similarity/index.html` e `clima.html`, porta
8000) com as abas do hub (ENA, Similares e El Niño, Clima, Desempenho e rodadas). Metodologia e Fundamentos são o texto
do app copiado e ficaram fora. Prioridade: **A** = falta função, informação ou há erro; **B** = existe, mas diferente
do app (ordem, padrão, recolhido); **C** = lê mal (rótulo, legenda, forma do gráfico).

Versão de antes da auditoria: marcação `v1-antes-auditoria-hidrologia`, servida na porta 8791 para comparar.

> **19/12/26: os 19 itens foram ajustados** (marcação `v1-auditoria-hidrologia`, porta 8790). Diferenças que ficaram de
> propósito: a página dividida em abas (ENA, Similares e El Niño, Clima, Desempenho); as fichas dos 14 índices abrem no
> inspetor (no app são abas por grupo na página do clima).

## ENA (Afluências: topo e "ENA por subsistema" do app)

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 1 | Premissas: ENA ONS até set/26, ERSST v6 até set/26, Niño 3.4 rel. 1,43 (El Niño moderado), modelo-v1, atualização com out/26 parcial (23 dias, até 23/10), rodada de set/26 registrada em 22/10 | Só "ENA até" | A | Botão "Premissas ⓘ" com esses itens |
| 2 | Leitura em uma frase: "Para out/26 (23 dias), o SE fica em 155% (144–167%), SE-sul 210%, SE-resto 87%. A rodada de set/26 previa 109%" | Não tem | A | Frase no topo |
| 3 | Sem cartões: cada painel traz o resumo "out/26 (23 dias): 155% (144–167) · similares 126% · realizado parcial 150%" | 4 cartões (2 + 2) e painéis sem resumo | B | Tirar os cartões; resumo em cada painel |
| 4 | Quatro painéis iguais (2 × 2), todo o realizado guardado (24 meses), marca "último mês fechado", mês parcial em círculo; recorte do SE (Agregado, SE-sul, SE-resto) dentro do painel do SE | SE grande em cima e três menores; 12 meses; recorte no cabeçalho | B | Grade 2 × 2, 24 meses, marca do último mês fechado, recorte no painel do SE |
| 5 | Dica do mês: realizado, modelo-v1 com a faixa, o que a rodada mensal previa, similares com cada ano, SE-sul e SE-resto | Só as séries do gráfico | C | Acrescentar a rodada, SE-sul e SE-resto |
| 6 | Tabela mês a mês **recolhida**, com "Visão geral" (modelo-v1 e similares de cada subsistema, MWmed embaixo) e um recorte por subsistema (MLT, realizado, modelo, faixa, similares e cada ano similar) | Aberta, só a média e a faixa | B | Recolhida, com as visões do app |
| 7 | Nota: a projeção parte do mês em curso (com 20 dias o erro cai ~60%), SE-sul e SE-resto, faixa larga do Sul | Nota curta | C | Nota do app |
| 8 | Contribuição de cada bacia: seletor próprio (Sudeste, Sul, Nordeste, Norte), modo **Blocos** (SE-sul e SE-resto) ou **Bacias**, **projeção do modelo-v1** depois do último mês fechado, total em ponto | Só as bacias do subsistema em destaque, sem projeção nem blocos | A | Como no app |
| 9 | Aviso no pé: % da MLT vigente (ONS), o modelo-v1 é a persistência ajustada, o clima não entra no número, rodada publicada não é recalculada | Não tem | C | Nota no pé |

## Similares e El Niño

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 10 | Os 5 anos com o critério: "Hoje (set/26): Niño 3.4 relativo 1,43, subindo +1,05 em 3 meses. Critério: os 5 anos na mesma fase…; calculado depois da rodada" | Tabela sem o critério | C | Critério sob a tabela |
| 11 | "Onde a recomposição merece mais peso": **ganho sobre o modelo-v1** (CRPSS, referência PER), em El Niño forte e em todos os anos, azul = ganha com folga, laranja = perde | Mistura duas referências (C30 e PER) sem dizer qual; três recortes | A | Só o ganho sobre o modelo-v1, duas colunas, cores do app |
| 12 | 2026 ao lado dos anos: anos em cinza com o ano escrito no fim; 2026 em destaque (parcial tracejado); **projeções do modelo-v1 e dos similares** saindo do último mês fechado; períodos úmidos sombreados; chaves **Dispersão** (mín.–máx. dos similares) e **ENA armazenável** | Anos coloridos com legenda; 2026 só realizado; sem projeções, sombra ou chaves | A | Como no app |
| 13 | Período úmido: **quatro painéis** (SE, Sul, NE, Norte) e o SE por bloco recolhido; destaques que se combinam (similares, El Niño forte, La Niña forte); o ano escrito nas barras destacadas | Um gráfico com seletor; todas as cores juntas | B | Como no app |
| 14 | Camada de El Niño forte: estado ("inativa pela média de 3 meses"; Niño na rodada 1,43, último mês 1,74, limiar 1,50); direção com ▲▼ e cor; faixa "a"; eventos "6/6" ou "3+ 3−"; **gráfico do Niño 3.4 com os anos similares ao lado** | Só a tabela (o gráfico está na aba Clima) | B | Estado, tabela como no app e o gráfico ao lado |

## Clima (Indicadores climáticos)

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 15 | **Leitura de hoje** por grupo (Pacífico, Atlântico, Índico, Hemisfério Sul, Décadas): "Como está" e "O que significa para a ENA" | Não tem (dois cartões no topo) | A | Leitura por grupo; sem os cartões |
| 16 | Os 14 índices numa tabela **recolhida** | Aberta | B | Recolhida (clique continua abrindo a ficha no inspetor) |
| 17 | Previsão do CPC: gráfico e "Em números" lado a lado, com a nota do recorde de RONI (1,92 em fev/1983) | Um embaixo do outro | C | Lado a lado, com a nota |

## Desempenho e rodadas

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 18 | CRPSS dos **quatro subsistemas** no mesmo gráfico, com o nome no fim de cada linha | Um subsistema por vez | C | Os quatro juntos |
| 19 | Modelos-sombra: **todos os subsistemas que têm sombra** (Sul T2, Norte T7), com o modelo-v1 em cima, meses nas colunas | Por subsistema; no padrão (SE) aparece "Sem modelo-sombra" | A | Como no app |
