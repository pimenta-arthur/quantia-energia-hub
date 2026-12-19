# Auditoria · PLD diário (app × hub) · 18/12/26

> **19/12/26: os 33 itens foram ajustados** e conferidos por captura da página inteira contra o app. Diferenças que
> ficaram de propósito: os cartões de resposta no topo da aba Hoje (padrão do hub, o app não tem); a mira compartilhada
> e a dica por dia no gráfico horário (no app a dica é por hora); o Desempenho continua numa aba própria (no app fica no
> fim da página do simulador); a dispersão da ponta e os minis de cada dia são desenhados pelo hub, com os mesmos dados.

Comparação lado a lado, na mesma largura (1470 px), do app (`risk_lab_dessem/index.html` e `simulador.html`, porta
8000, com as seções recolhidas abertas) com as abas do hub (Hoje e mês, Simulador, Perfis, Desempenho). Cada item:
o que o app tem → como está no hub → o que fazer. Prioridade: **A** = falta função ou filtro; **B** = existe, mas
diferente do app ou com opção padrão errada; **C** = existe, mas lê mal (tamanho, rótulo, legenda).

O hub é mais estreito que o app com o inspetor aberto (cerca de 790 px de conteúdo contra 1.080 no app): os gráficos
precisam de altura e de rótulos pensados para essa largura, não reduzidos.

## Acompanhamento (app) → Hoje e mês / Perfis (hub)

| # | App | Hub hoje | Prio. | Fazer |
|---|---|---|---|---|
| 1 | Linha de premissas no topo: dados até, PLD publicado pela CCEE até, dias calculados do deck, modelo, vale e ponta, publicado em | Só "Último deck" e "rodada" | B | Acrescentar "CCEE até", dias calculados e "publicado em" na barra de frescor da função |
| 2 | Nível: período padrão **Mês corrente** | Padrão "3 meses" | B | Padrão = mês corrente |
| 3 | Nível: **revisões marcadas** (faixas alternadas por RV, linha de início, rótulo "RV2 · 10/10–16/10 · em curso (6 dias)" e "DECOMP 57 · DESSEM 112"); no período de 3 meses, rótulo curto | Não tem | A | Faixas e rótulos das revisões no gráfico do nível (completo em revisão/mês, curto em 3 meses, só na dica em ano/todo) |
| 4 | Nível: rótulo no fim das linhas ("DESSEM 319", "DECOMP 57"), divisões por dia, piso tracejado | Só legenda; piso como linha de referência | C | Rótulos no fim das linhas; divisões por dia até 45 dias |
| 5 | Nível: altura ~300 px; horário alinhado ~230 px | 230 + 150 px | C | Alturas do app |
| 6 | **PLD horário alinhado aos dias de cima** em todos os períodos: hora a hora até 3 meses; em ano/todo, faixa mínimo–máximo do dia e a média; mesma largura de dia que o gráfico de cima; mesmas faixas de revisão | Só até 45 dias, com eixo próprio (não alinha) | A | Refazer alinhado (mesma escala de dias) e com o modo ano/todo |
| 7 | Nível sem a faixa mín.–máx. (ela fica no gráfico horário) | Faixa mín.–máx. no nível | B | Tirar do nível; fica no horário (item 6) |
| 8 | Hub tem "Desvio por bloco · mesmos dias" (barras diárias do período) | — | B | Retirar: no app o diário fica no "mês, por dia" (item 10) |
| 9 | **Desvio por bloco de horas**: seletor de submercado próprio; **histórico mensal** com No ano / 12 meses / **Todo o histórico** (padrão); mês em curso claro e tracejado com "*" | Gráfico de 24 meses fixo + tabela de 12 meses; submercado do grupo; mês corrente igual aos outros | A | Seletor de período do histórico (padrão todo); mês em curso tracejado; manter a tabela recolhida embaixo |
| 10 | **Mês, por dia** ao lado do histórico, com **seletor de mês** (padrão: corrente, "out/26 (corrente)") | Só no inspetor, ao clicar num mês | A | Painel ao lado do histórico, com o seletor de mês |
| 11 | Por tipo de dia: dentro do cartão do desvio (recolhido); dois gráficos lado a lado (contribuição em barras horizontais com eixo e valores; horas por dia com escala 0–12 h); período padrão 3 meses; legenda de cores | Tabela com mini barras (contribuição e horas) | C | Refazer como os dois gráficos do app |
| 12 | Perfil dia a dia: mês num seletor ("out/26 (corrente)"); botões de dia + **limpar**; rótulo no fim da linha ("15", "média"); altura ~300 px | Mês em botões; sem "limpar"; sem rótulo no fim; 260 px | C | "limpar", rótulos no fim, seletor de mês |
| 13 | Mapa de calor dentro do cartão do dia a dia (recolhido), título com variável e mês | Cartão separado | C | Dentro do cartão do dia a dia |
| 14 | **Perfil por mês do ano**: 12 painéis em 4 colunas, ~190 px de altura, título do mês, legenda de anos e das faixas; na "Média do mês por ano", **valor escrito em cima de cada barra** e barra do mês parcial clara/tracejada | 12 painéis de 110 px, sem valores nas barras | C | 3 colunas no hub (por causa da largura), ~170 px, valores nas barras, mês parcial tracejado |
| 15 | Indicadores: unidades no cabeçalho (GW, R$/MWh), aviso "PLD e DECOMP não têm SIN" | Sem as unidades | C | Unidades no cabeçalho |
| 16 | Horas no piso: recolhido; minis por semana em 3 colunas de ~200 px de altura, com "2 dias" à direita | Minis de 100 px | C | Minis maiores (3 colunas, ~150 px) |
| 17 | Mecanismos: dois gráficos lado a lado, ~240 px, rótulo "valor da água: 100% = R$ 400" no gráfico | Iguais em conteúdo, 180 px | C | Alturas do app |
| 18 | Seções recolhidas no app: por tipo de dia, mapa de calor, perfil por mês do ano, horas no piso, mecanismos | Hub deixa abertas algumas e recolhe outras | B | Mesma escolha do app |

## Simulador (app) → Simulador / Desempenho (hub)

| # | App | Hub hoje | Prio. | Fazer |
|---|---|---|---|---|
| 19 | **Veredito** em uma frase no topo ("Com DECOMP de R$ 57 em novembro de 2026, o modelo indica prêmio de +25,6…") | Não tem (só os cartões) | A | Frase acima da simulação |
| 20 | Mês num seletor com a antecedência ("nov/26 · 2 meses de antecedência") | Botões de mês; antecedência só na dica | B | Mostrar a antecedência no botão ou ao lado |
| 21 | Janela 7d / 14d (padrão) / 30d / 60d / **90d** | Sem 90d | B | Acrescentar 90d |
| 22 | **Resumo para a mesa** ao lado da tabela: número, direção colorida, e os itens Direção, Faixa provável, De onde vem, Estresse de ponta, Quando muda, cada um com ⓘ explicando o método; alertas no pé | Cartões de resposta + "De onde vem o desvio" com barras; "Quando muda" só no inspetor | B | Painel de resumo ao lado da tabela, com os 5 itens e as explicações na dica; manter as barras de "De onde vem" dentro dele |
| 23 | Sensibilidade dentro da tabela, alinhada à coluna do dia útil | Linha separada abaixo | C | Alinhar à coluna "Dia útil" |
| 24 | **Ver os dias do mês** (recolhido) com a tabela e **Baixar CSV** na própria página | Só no inspetor | A | Recolhido na página, com o CSV |
| 25 | Histórico das premissas: etiquetas de 7/14/30/60 dias acima do gráfico | Etiquetas abaixo, mais a de 12 meses | C | Etiquetas acima, como no app (manter a de 12 meses) |
| 26 | **Preço da ponta em cada dia, últimos 60 dias** (barras por tipo de dia, janela em destaque) | Não tem | A | Acrescentar embaixo das médias móveis |
| 27 | Horas no piso e desconto: **cada um dos 14 dias da janela** (minis por dia, cor do tipo) embaixo de cada gráfico; caixa "Padrão do simulador = −6,5% … por tipo de dia" | Não tem | A | Acrescentar os minis por dia e a caixa do padrão |
| 28 | Horas no piso e desconto lado a lado, rótulo no fim de cada linha | Empilhados (largura) | C | Lado a lado quando couber; rótulos no fim |
| 29 | Ponta por mês: **dispersão das horas de ponta na própria página** (bolhas por faixa de preço, marcas p10, p50, p90 e DECOMP), mês selecionado destacado no gráfico de cima | Dispersão só no inspetor (histograma) | A | Dispersão na página, com o mês selecionado destacado |
| 30 | Desempenho: antecedência padrão = a do mês escolhido no simulador (nov/26 → 2 meses) | Sempre 1 mês | B | Seguir o mês do simulador |
| 31 | Mês a mês: losango para o previsto, **✓/✗ embaixo de cada mês**, faixa neutra ±5 como faixa, legenda "Veio desconto / neutro / prêmio" | Ponto, ✓/✗ só na dica, ±5 como duas linhas | C | ✓/✗ no eixo, faixa neutra sombreada, legenda das cores |
| 32 | "Com quais premissas o erro foi medido" aberto, logo depois das placas | Recolhido no fim | B | Aberto depois das placas |
| 33 | "Onde errou" recolhido | Aberto | B | Recolhido |
