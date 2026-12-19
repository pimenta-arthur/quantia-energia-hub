# Auditoria · Bandeiras (app × hub) · 19/12/26

Comparação lado a lado, na mesma largura (1470 px), do app (`forecast_bandeiras/index.html`, porta 8000, página
única) com as abas do hub (Projeção, Cenários, Histórico e desempenho). Cada item: o que o app tem → como está no
hub → o que fazer. Prioridade: **A** = falta função ou informação; **B** = existe, mas diferente do app (ordem,
padrão, período); **C** = existe, mas lê mal (rótulo, legenda, forma do gráfico).

Versão de antes da auditoria: marcação `v1-antes-auditoria-bandeiras`, servida na porta 8791 para comparar.

> **19/12/26: os 22 itens foram ajustados** (marcação `v1-auditoria-bandeiras`, porta 8790). Diferenças que ficaram de
> propósito: os cartões no topo da Projeção e do desempenho (padrão do hub, compactos); a grade ano × mês desde 2015 no
> lugar da faixa única (lê melhor na largura do hub); a página dividida em três abas.

## Projeção (topo do app → aba Projeção)

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 1 | Premissas no topo: deck NEWAVE (versão), emissão do ECMWF, modelo, rodada com hora | Só "Rodada" | C | "Rodada" continua simples; deck, ECMWF e modelo na dica (como no PLD diário) |
| 2 | Sem cartões no topo: a resposta é a própria grade de chances | 4 cartões (2 + 2, o primeiro largo) | B | Manter os 4 cartões, compactos, numa linha e da mesma altura (padrão do Simulador) |
| 3 | Grade: cores de cima para baixo Vermelha 2 → Verde; célula preenchida na cor com a força da chance; cabeçalho com "oficial Vd ✓" quando a ANEEL já anunciou | Verde em cima; fundo claro; sem a oficial no cabeçalho | C | Ordem do app, preenchimento mais forte (texto claro acima de 50%), oficial no cabeçalho |
| 4 | Cenários seco e úmido com a cor **e** o GSF · PLD de cada um | Só a cor | A | GSF · PLD embaixo de cada cor |
| 5 | Nota da grade: "quanto mais forte a cor, maior a chance; GSF e PLD são médias das 15 séries; acima de 0,96 é verde para qualquer preço" | Só "fundo proporcional à chance" | C | Nota do app |
| 6 | Ordem: grade → seleção de cenários → **fundamentos** → ábaco | Grade → ábaco → fundamentos | B | Fundamentos antes do ábaco |
| 7 | Fundamentos: todo o realizado guardado (desde jul/24) e a projeção; linha vertical "deck"; nota de cada gráfico (MLT; 0,96; PLD mínimo) | Últimos 12 meses; sem a marca do deck nem as notas | B | Todo o realizado, marca do deck, nota sob cada gráfico |
| 8 | Ábaco com legenda (esperado, S seco, U úmido, tracejado = mesmo mês) | Sem legenda | C | Legenda acima do ábaco |
| 9 | Aviso no pé: projeção estatística, não é anúncio oficial; a ANEEL define por volta do dia 25; fontes e adicionais vigentes | Não tem | A | Nota no pé da aba |

## Seleção de cenários → aba Cenários

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 10 | Seis minis com **escala de ENA igual** nos seis meses; cabeçalho "M+h · cor" | Escala própria em cada mini; sem M+h | C | Escala comum; M+h no cabeçalho |
| 11 | Embaixo da trajetória, **fileira do GSF** (um ponto por série, traço na média, tracejado em 0,96) e **fileira do PLD** (fundo com a bandeira de cada preço com o GSF do mês fixo, gatilho "→ Am 393" ou "sem virada até o PLD máximo") | Uma fila de quadrados com a cor de cada série | A | Fileiras do GSF e do PLD como no app; cada ponto continua abrindo o detalhe da série |
| 12 | Legenda: 2.000 séries (P10–P90), 15 escolhidas, ECMWF, média das 15 | Sem legenda | C | Legenda acima dos minis |
| 13 | Composição do GSF: **seis minis em cascata** (geração hidráulica − ANDE − perdas + PCH = GH_band; GF_band), régua do GSF com os três cenários e o mesmo mês do ano anterior, "faltam X mil MWmed para 0,96"; sensibilidade "cada 1.000 MWmed elevam o GSF em…" | Tabela | A | Os seis minis do app; a tabela recolhida embaixo |

## Histórico e projeção / Desempenho → aba Histórico e desempenho

| # | App | Hub antes | Prio. | Fazer |
|---|---|---|---|---|
| 14 | Evolução por rodada: célula "Vd 81%" (cor **e** chance), ▲▼ quando a cor muda em relação à rodada anterior exibida, ✗ quando difere da oficial, rodada atual tracejada; rótulo com data, hora e **o que mudou** (DECK out/26, ECMWF 01/10, 1ª publicação, Backtest); linha "Oficial CCEE" | Só a sigla; data sem hora; "bt"; sem ▲▼ nem ✗ | A | Como no app |
| 15 | Evolução em GSF e PLD: fundo pela diferença para a oficial (azul acima, vermelho abaixo) e o erro escrito embaixo | Só o valor e ▲▼ | A | Fundo e erro como no app |
| 16 | Faixa desde 2015 com "Escassez hídrica" e "Projeção" na legenda | Legenda sem as duas | C | Completar a legenda (a grade ano × mês do hub fica: lê melhor que a faixa) |
| 17 | Adicional **aberto**, em degraus, com período "Últimos 24 meses + projeção" / "Desde 2015" e a marca "projeção" | Recolhido, em barras, só 24 meses | B | Aberto, em degraus, com o seletor de período |
| 18 | Ordem: evolução → faixa desde 2015 → adicional → desempenho (cartões, acerto, calibração) | Cartões no topo → evolução → faixa → acerto e calibração → adicional | B | Ordem do app |
| 19 | Cartões do desempenho: 75% em M+1; 72% até M+3 contra 39% de repetir; 94% entre úmido e seco; 41% de M+4 a M+6 ("use como cenário") | Previsões, M+1, cobertura, teto | B | Os quatro do app, compactos e da mesma altura |
| 20 | Acerto por horizonte em **barras agrupadas** (modelo, ano anterior, repetir), teto tracejado, % escrito no modelo | Linhas | C | Barras agrupadas como no app |
| 21 | Calibração com **bolhas do tamanho da amostra**, eixos lineares 0–100% | Linha com eixo por categoria | C | Bolhas, eixos lineares |
| 22 | Nota do backtest: "16 decks (jan/25 a set/26) e 89 previsões, só com a informação disponível na data de cada deck" | Parcial, no cartão | C | Nota sob o desempenho |
