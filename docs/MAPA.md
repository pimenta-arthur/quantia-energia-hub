# Mapa do app → hub · o que o app tem e onde fica no hub

Referência de funcionalidades: o **Quant Energia App** original (`~/projects/quant-energia-app`, rodando em
http://127.0.0.1:8000; páginas em `web/<função>/`, dados em `data/serving/<função>/`). É a fonte de tudo: das telas, das
contas e dos dados. O terminal (variante 08 do laboratório `quantia-ui-lab`) entra só como referência de forma:
compacidade, tudo numa tela, inspetor denso. O hub nasceu da hub do laboratório (marcação `v14-widget-completa`).

## Situação em 18/12/26

Bandeiras 26: 21 feitos, 5 a fazer · Pricing 41: 39 feitos, 2 fora por decisão · PLD diário 32: 31 feitos, 1 a fazer · Hidrologia 30: 30 feitos.

- **A fazer:** o **Relato do DECOMP** das Bandeiras (B18 a B22). A conta já está em `app/forecast_bandeiras/relato_conta.js`, mas a
  página lê os arquivos `relato.rv0` da CCEE e do ONS, e não há relato de exemplo no `data/serving` do app para testar
  (os do app ficam em `data/raw/`, fora do que o hub pode ler). Falta decidir com o Arthur de onde vêm os relatos de teste.
- **Fora por decisão:** o choque no SE (P9) e o swap (P24). **Não copiada:** a metodologia antiga do PLD diário (R32,
  `metodologia-v1.html`): o MAPA pedia só as diferenças, e o app não as resume.
- As metodologias passaram a ser **abas** (decisão do Pricing estendida às outras funções), com o texto do app copiado em
  `metodologia/` e mostrado por `Q.documento` (índice + capítulos).

## Resumo

- **Maiores lacunas.** (1) **Relato do DECOMP** das Bandeiras inteiro: é a única entrada de verdade da função (arquivos
  CCEE/ONS, execuções, "Muda de cor se…", memória de cálculo e CSV). (2) As **metodologias** das quatro funções e a da
  Compra e venda: hoje só há o resumo em "Origem e cálculo". (3) A **física e os fundamentos do Pricing**: os 5 capítulos
  de `fundamentos.html`, os Fundamentos do deck por produto (9 minis e tabela), o **choque no SE** e o desempenho do modelo.
  (4) **Perfis e indicadores do PLD**: perfil dia a dia, mapa de calor, perfil por mês do ano, indicadores por ano, horas
  no piso, mecanismos do vale, contribuição por tipo de dia. (5) O **Simulador sem edição**: faltam as premissas editáveis,
  a sensibilidade de ponta, o histórico das premissas e, no Desempenho, a matriz previu × veio e "Onde errou".
  (6) A **Hidrologia** quase toda além da ENA: similares, trajetória, período úmido, bacias, camada de El Niño forte,
  modelos-sombra, CRPSS, rodadas, os 14 índices do clima e os 9 capítulos de fundamentos. (7) Nas Bandeiras: o ábaco, o
  PLD gatilho, as trajetórias das 15 séries, a grade de rodadas, o adicional e a calibração.
- **Contagem** (itens do app · já cobertos igual · parciais · a construir):
  Bandeiras **26 · 8 · 7 · 18** · Pricing **41 · 40 · 0 · 0** (construído em 15/12/26; o Swap fica fora como no app) ·
  Risk Lab **32 · 6 · 11 · 26** · Hidrologia **30 · 1 · 7 · 29**. Total: **129 itens, 55 cobertos, 73 a construir** (era 27 e 101).
- **Ordem sugerida** (pelo peso para a mesa): **1. Pricing, só a parte que a mesa usa** (choque, tabela por produto com
  Copiar, meses na grade do previsto, PLD implícito na cotação, resumo com mês, "Leia antes") → **2. Simulador do PLD**
  (premissas e sensibilidade editáveis, histórico das premissas, matriz e "Onde errou") → **3. Relato do DECOMP e ábaco**
  das Bandeiras → **4. Perfis do PLD** → **5. Física do Pricing e cenários das Bandeiras** → **6. Hidrologia**
  (similares e El Niño, depois clima, desempenho e rodadas) → **7. Camada Método** das quatro funções (o texto já está
  pronto no app, por isso é a última).
- **Tamanho estimado:** Bandeiras **M** (o Relato é metade do trabalho; a conta é `relato_conta.js`, já copiada em `app/`) ·
  Pricing **G** (a mesa fica M; física e duas metodologias com backtest fazem G) · Risk Lab **G** (muitos gráficos
  novos) · Hidrologia **G** (quase tudo novo; clima e fundamentos são grandes).
- **Fonte para portar:** o próprio app: o HTML e o JS de cada página em `web/<função>/` (o que mostra e como calcula) e
  os JSON já copiados em `dados/`. O hub reaproveita a lógica de dados e de conta do app, mas desenha tudo de novo na
  própria casca.

## Decisões para o Arthur (antes de construir)

1. **Método como camada, não como aba.** A metodologia (e os fundamentos da Hidrologia) viram uma **camada de leitura
   "Método"** por função: tecla `M`, link "Método ›" no cabeçalho da função, capítulos numerados. Cada "Origem e
   cálculo" do inspetor aponta para o capítulo certo ("ver cap. 4 ›"). Assim cada função fica com até 4 abas de trabalho.
   Alternativa: Método como 4ª aba, juntando duas abas de trabalho em cada função.
2. **Uma curva do SE só** para Descolamento e Compra e venda: o hub já faz assim. No app são duas chaves
   (`descolamento.curva.v2` e `compra_venda.curva.v1`). Manter, com uma nota na tela.
3. **Swap** fica fora: no app a seção está `hidden`. Vai só como item "em desenvolvimento" no Método da Compra e venda.
4. **"Próximos passos"** do app (Sul, comparar versões, mês corrente, swap) entram como capítulo "Em construção" do
   Método, não como seção de tela.
5. **Submercado:** o app escolhe o submercado bloco a bloco; o hub usa uma escolha por função, propagada pelo vínculo por
   cor. Manter a do hub e acrescentar **SIN** só onde o app permite (variáveis físicas dos Perfis).

> **Decidido para o Pricing (15/12/26):** a metodologia virou **aba** (documento com índice), não camada; uma curva do SE
> só; Swap fora; submercado por seção + vínculo por cor. As outras funções seguem o plano acima até o Arthur avaliar.

Legenda da situação: **igual** · **parcial** (diz o que falta) · **não tem**. Destino: `Aba › seção`, *recolhida*
(`details`), **inspetor** (detalhe do item), **Mesa** (widget), **Método › cap.**

---

## 1. Forecast Bandeiras

### 1.1 O que o app tem → situação e destino

| # | Página › seção | O que mostra / permite | Situação no hub | Destino proposto |
|---|---|---|---|---|
| B1 | index › hero | Rodada (publicada em, motivo, deck, ECMWF, modelo) | **igual** (frescor na barra da função; "Origem e cálculo") | sem mudança |
| B2 | index › painel | Chance de cada cor × M+1…M+6 (fundo proporcional) | **igual** (Projeção › "Chance de cada cor"; widget da Mesa) | sem mudança |
| B3 | index › painel | Linha GSF · PLD gatilho esperados | **igual** (mesma grade) | sem mudança |
| B4 | index › painel | Cor dos cenários seco (P10) e úmido (P90) | **igual** (mesma grade; Seco/Úmido no widget) | sem mudança |
| B5 | index › painel | Bandeira oficial quando já anunciada | **igual** (resposta e ◆ no widget) | sem mudança |
| B6 | index › Seleção de cenários | Esperado/Seco/Úmido; 6 minis: ENA das 15 séries (de 2.000) + faixa P10–P90 + ECMWF; fileiras GSF e PLD por série com as zonas de cor ("→ Am 229") | **feito** (18/12/26): Cenários › Trajetórias: 6 minis com as 15 séries, faixa P10–P90 e referência; fileira de cor por série (clique = detalhe) | **Cenários › Trajetórias** (seletor de cenário no cabeçalho); clique numa série → **inspetor** (X, GSF, PLD da série) |
| B7 | index › Seleção de cenários | Visão "Composição do GSF": cascata GH NEWAVE → deduções → PCH no MRE → GH_band ÷ GF_band; "cada 1.000 MWmed elevam o GSF em ~x" | **feito** (18/12/26): Cenários › Composição do GSF por cenário (GH → GH_band ÷ GF_band, falta para 0,96, efeito de 1.000 MWmed) | **Cenários › Composição do GSF** (cascata por cenário); o inspetor do mês mantém a lista |
| B8 | index › Fundamentos | ENA do SIN oficial × projetada, faixa LI–LS | **igual** (Projeção, gráfico ENA) | sem mudança |
| B9 | index › Fundamentos | GSF oficial × projetado, faixa, 0,96 | **igual** (Projeção, gráfico GSF) | sem mudança |
| B10 | index › Fundamentos | PLD gatilho oficial × projetado, faixa, PLD mínimo | **feito** (18/12/26): Projeção: 3º gráfico (PLD gatilho) com mira compartilhada | **Projeção › porquê**: 3º gráfico ao lado de ENA e GSF, com mira compartilhada |
| B11 | index › Ábaco regulatório | X = PLD × (1 − GSF) em GSF × PLD; esperado ligado ao seco (S) e ao úmido (U) | **feito** (18/12/26): Projeção › Posição no ábaco (esperado, seco S, úmido U; clique = detalhe do mês) | **Projeção › porquê**, logo abaixo da resposta; mini-ábaco no **inspetor** do mês |
| B12 | index › Histórico e projeção | Grade rodada × mês-alvo (cor, GSF ou PLD; 6, 12 ou todas as rodadas; ▲▼) | **feito** (18/12/26): Histórico › Evolução das projeções (cor, GSF ou PLD; 6, 12 ou todas as rodadas; ▲▼) | **Histórico › Evolução das projeções** (seletores variável e nº de rodadas) |
| B13 | index › Histórico e projeção | Faixa de bandeiras 2015–2026 + projeção | **feito** (18/12/26): Histórico: faixa desde 2015 com os meses projetados tracejados | **Histórico** › mesma faixa, com M+1…M+6 tracejados |
| B14 | index › Adicional tarifário | R$/100 kWh por mês (24 meses + projeção, ou desde 2015), faixa úmido–seco | **feito** (18/12/26): Histórico › Adicional (recolhida): 24 meses + esperado e faixa úmido–seco | **Histórico › Adicional** *recolhida*; adicional esperado de M+1 no rodapé do widget |
| B15 | index › Desempenho | Placas: nº de previsões, decks, período, cobertura LI–LS | **feito** (18/12/26): Histórico: placas (previsões, decks, cobertura, teto) | **Histórico › Desempenho** (linha de números-chave) |
| B16 | index › Desempenho | Acerto por horizonte: modelo, repetir, ano anterior, teto | **igual** (Histórico › gráfico; resposta "Acerto em M+1") | sem mudança |
| B17 | index › Desempenho | Calibração das probabilidades (prevista × observada, n) | **feito** (18/12/26): Histórico › Calibração das probabilidades ao lado do acerto | **Histórico › Desempenho**, ao lado do acerto |
| B18 | relato › Entrada | Ano e mês (grade com marca de boletim e de horas estimadas), GF_band, PLD mín./máx. do boletim (editáveis), "Restaurar premissas do boletim" | **não tem** | **Relato do DECOMP › entrada** (faixa de campos no topo) |
| B19 | relato › Entrada | Execuções: relatos CCEE e ONS (arquivos), nome, PLD manual; adicionar e remover; exemplos embutidos | **não tem** | **Relato › entrada**, uma linha por execução; "Carregar exemplo" |
| B20 | relato › Resultado | Chance das cores entre execuções; tabela execução × GH_band, GSF, PLD gatilho, X, cor, "Muda de cor se…" | **não tem** | **Relato › resposta** (cor e chance) + tabela; clique numa execução → **inspetor** |
| B21 | relato › Posição no ábaco | Ábaco com as execuções numeradas | **não tem** | **Relato › porquê** (mesmo componente do B11) |
| B22 | relato › Conferência das contas | Memória: horas por patamar e semana, GH_band e GSF, PLD gatilho, cor; "Baixar memória (CSV)" | **não tem** | **inspetor** da execução (Origem e cálculo = memória) + CSV do inspetor |
| B23 | metodologia | A regra da bandeira; dados usados | **feito** (18/12/26): Bandeiras › Metodologia (aba, texto do app com índice) | **Método › cap. 1–2** |
| B24 | metodologia | Passo a passo: ENA de referência, escolha das séries, GSF e PLD de cada série, cor esperada | **feito** (18/12/26): Bandeiras › Metodologia (aba, texto do app com índice) | **Método › cap. 3** |
| B25 | metodologia | Probabilidade de cada cor; cenários LI e LS | **feito** (18/12/26): Bandeiras › Metodologia (aba, texto do app com índice) | **Método › cap. 4** |
| B26 | metodologia | Como foi testado; decisões; cálculo pelo relato; limitações; glossário | **feito** (18/12/26): Bandeiras › Metodologia (aba, texto do app com índice) | **Método › cap. 5–9** |

**Fusões:** nenhuma com perda. B11 e B21 usam o mesmo componente de ábaco (o do Relato mostra as execuções, o da
Projeção mostra os meses).

### 1.2 Abas do hub depois de completa
1. **Projeção**: resposta (cor mais provável, M+2/M+3, acerto) → porquê (ábaco; ENA, GSF e PLD gatilho com faixa) → grade
   de chances. Widget da Mesa sem mudança.
2. **Cenários**: Esperado · Seco · Úmido; trajetórias das 15 séries com as fileiras GSF/PLD, ou a composição do GSF.
3. **Relato do DECOMP**: entrada (mês, GF_band, PLD mín./máx., execuções) → cor e chance → ábaco → memória no inspetor.
4. **Histórico e desempenho**: evolução por rodada, faixa desde 2015 com a projeção, adicional (*recolhida*), acerto e
   calibração.
- **Método** (camada `M`): 9 capítulos.

**Contagem:** 26 itens no app · 8 cobertos · 7 parciais · 11 novos → **18 a construir**. Tamanho **M**.

---

## 2. Pricing Descolamento (com Compra e venda)

**Construído em 15/12/26** (decisões do Arthur: Metodologia como 5ª aba, uma curva do SE só, Swap fora, submercado por
seção + vínculo por cor). Conferido contra o HTML e o JS do app e com as contas em node (`descolamento_conta.js` e
`compra_venda_conta.js`, sem alteração). Situação = **igual** quando o hub mostra o mesmo conteúdo com os mesmos números.

### 2.1 O que o app tem → situação e onde ficou

| # | Página › seção | O que mostra / permite | Situação no hub | Onde ficou |
|---|---|---|---|---|
| P1 | index › Curva do Sudeste | Grade ano · 1S · 2S · T1–T4, ▸ meses, derivado em cinza, avisos | **igual** | Compra e venda › 1 Curva (topo); widget da Mesa |
| P2 | index › Curva | Preencher todos os anos; Limpar | **igual** | idem |
| P3 | index › Curva | Sazonalidade plana × histórica | **igual** | idem |
| P4 | index › Curva | Colar do Excel | **igual** | idem |
| P5 | index › Curva | Abre vazia; guarda no navegador | **igual** (uma curva só) | idem |
| P6 | index › Descolamento previsto | Grade ano/sem/tri **+ meses**, justo e faixa; NE \| N; Descolamento \| PLD implícito | **igual** | Compra e venda › 2 com “Mostrar justo” (justo em cada célula, ▸ meses; NE \| N e Descolamento \| PLD); a faixa no detalhe do produto |
| P7 | index › previsto (dica) | SE, NE, N, PLDs, cada ano climático | **igual** | inspetor do produto |
| P8 | index › Descolamento realizado | Grade e meses do realizado, ▲▼, NE \| N, Descolamento \| PLD | **igual** | Realizado e deck › 1 (seletor próprio + vínculo) |
| P9 | index › Choque no PLD do SE | R$ ou %, atalhos −30 −10 +10 +30 | **retirado** | decisão do Arthur (16/12/26): o choque não será mais usado |
| P10 | index › gráfico por mês | Justo e faixa por mês, SE e piso, porquê do mês | **igual** | Compra e venda › 3 Mês a mês (NE \| N; clique no mês → detalhe); mês a mês de cada produto no detalhe › **Mês a mês** |
| P11 | index › Preço justo por produto | Mês \| Tri \| Sem \| Ano; SE, NE/N justo e faixa, PLDs, % travada; Copiar tabela | **igual** | “Mostrar justo” na cotação e no Resumo por produto (Copiar leva o justo); faixa, PLD e trava no detalhe |
| P12 | index › Fundamentos do deck | 9 minis + tabela Mês \| Tri \| Sem \| Ano (10 campos, modelo e realizado); Copiar | **igual** | Realizado e deck › 2 (linha da tabela → inspetor) |
| P13 | index › Próximos passos | 4 cartões | **igual** | Metodologia › 22 (fim do documento) |
| P14 | compra_venda › Leia antes de usar | O que a cotação é e não é | **igual** | Compra e venda › linha da política › “ⓘ Leia antes de usar” (popover) |
| P15 | compra_venda › Política | Âncora; Avançado p, α, λ; voltar ao Conservador | **igual** | Compra e venda › uma linha “Política: Conservador · âncora ligada ▾” que abre um popover (âncora, p, α, λ, Voltar ao Conservador), como o `#det-politica` discreto do app |
| P16 | compra_venda › Curva | A mesma grade | **igual** (curva única) | Compra e venda › 1, com as colunas alinhadas às da cotação |
| P17 | compra_venda › Cotação por produto | Compra / venda por ano, sem, tri, ▸ meses; NE \| N; Descolamento \| PLD; Fechar o ano; Mostrar justo | **igual** (conferido: SE 250, NE 2027 −30,9 / −8,7; 2º sem fechando o ano −5,2) | Compra e venda › 2 (mesmas colunas da curva, compra em cima e venda embaixo) |
| P18 | compra_venda › Conferir o ano | Compra pelo ano, semestres e trimestres; venda | **igual** | Compra e venda › 2 › Conferir o ano *recolhida*; linha → inspetor com a contribuição de cada pedaço |
| P19 | compra_venda › Resumo por produto | Mês \| Tri \| Sem \| Ano × NE/N × descolamento/PLD × compra, justo, venda; Copiar | **igual** | Compra e venda › Resumo por produto *recolhido* |
| P20 | compra_venda › descritivo | Anos climáticos, critério, venda mês a mês | **igual** | inspetor da cotação (+ Mês a mês) |
| P21 | compra_venda › Descolamento por mês | Gráfico NE \| N, Descolamento \| PLD | **igual** (fusão com P10) | Compra e venda › 3 |
| P22 | compra_venda › Fundamentos do deck | Igual ao P12 | **igual** (fusão) | Realizado e deck › 2 |
| P23 | compra_venda › Realizado | Grade + meses com ◆ | **igual** (fusão com P8) | Realizado e deck › 1 |
| P24 | compra_venda › Swap (`hidden`) | Duas pernas | **fora** (Decisão 3; no app está oculto) | só em Próximos passos e nas decisões D045, D053, D054 |
| P25 | compra_venda › Backtest | NE \| N, tri \| sem, perdas, ganhos, largura | **igual** | Compra e venda › Backtest *recolhido* (+ “As 3 políticas”) |
| P26 | compra_venda › Próximos passos | Sul, mês corrente, swap | **igual** (fusão com P13) | Metodologia › 22 |
| P27 | fundamentos › cap. 1 | PLD do SE e descolamento de S, NE e N por mês | **igual** | Física e desempenho › 1 |
| P28 | fundamentos › cap. 2 | Mapa mês × hora; % \| R$; 2021+ \| 2024+ \| 2025+; Números | **igual** | Física e desempenho › 2 |
| P29 | fundamentos › cap. 3 | Restrição no limite por semestre | **igual** | Física e desempenho › 3 |
| P30 | fundamentos › cap. 4 | AUC por variável e chance por faixa | **igual** | Física e desempenho › 4 |
| P31 | fundamentos › cap. 5 | k × sobra do N+NE | **igual** | Física e desempenho › 5 |
| P32 | fundamentos › ponte | Do diagnóstico ao modelo | **igual** | Física e desempenho › 6 |
| P33 | metodologia › Em uma tela, dados | Resumo e corte de informação | **igual** | Metodologia › 15 e 16 |
| P34 | metodologia › capítulos técnicos | 9 passos com detalhe técnico; exemplo T1/27 a R$ 200 | **igual** (exemplo recalculado: −28,1, faixa −45,1 a −18,7, como no app) | Metodologia › 16 |
| P35 | metodologia › O modelo funciona? | Alternativas, climatologia (exemplo), resultado 2026, barras, regime, comparação, múltiplos, caso a caso, onde erra, tabelas | **igual** (exemplo da climatologia recalculado de `fundamentos.json`: −186,2 contra −186,1 do app, por arredondamento mensal; dito na tela) | gráficos e tabelas em Física e desempenho › 7; texto em Metodologia › 17 |
| P36 | metodologia › Hidráulica do NE | Fatos, gatilho e mês a mês | **igual** (+ gráfico usado × realizado) | Realizado e deck › 3 *recolhida* |
| P37 | metodologia › Rodadas e versões | Gráfico e tabela das rodadas, degrau (◆), versões, testado e não entrou, 7d-1S | **igual** | Metodologia › 19 e 20 |
| P38 | metodologia › Limitações, glossário | Como usar o preço | **igual** | Metodologia › 18 e 21 |
| P39 | cv_metodologia › seis passos, instrumento, políticas, venda modelo × histórico | Exemplos com `cv_exemplo` | **igual** (recalculados: compra −66,9, venda −27,8 → −16,0) | Metodologia › 1 a 5 |
| P40 | cv_metodologia › backtest | Três políticas, caso a caso com filtros e “mostrar justo”, faixas por período | **igual** (57% → 27% → 0% na venda do NE em trimestres) | Metodologia › 6 e 7; também Compra e venda › 4 › “As 3 políticas” |
| P41 | cv_metodologia › restante | Como ler, fechar o ano (exemplo 2027 a R$ 270), p/α/λ, não cobre, decisões, pré-registros, glossário | **igual** (exemplo recalculado: −34,0; −62,8; −5,8; −14,7; −39,6, como no app); o capítulo do Swap ficou fora (Decisão 3) | Metodologia › 8 o hub |

**Fusões (sem perda):** P21 → P10, P22 → P12, P23 → P8, P26 → P13. P19 ficou como tabela própria (Resumo), como no app.

### 2.2 Abas do hub depois de completa
**Revisão de 15/12/26 (avaliação aprovada pelo Arthur):** a aba **Descolamento saiu** — a mesa só usa compra e venda, e o
SE entra na própria Compra e venda. `#nen/descolamento` leva a `#nen/compra`.
1. **Compra e venda** (principal), de cima para baixo: **1 curva do SE** compacta (a grade do widget da Mesa: ▸ meses,
   Preencher todos, Limpar, sazonalidade, colar do Excel; mesma curva) → **política numa linha** (“Política: Conservador ·
   âncora ligada ▾” abre um popover com âncora, p, α, λ e Voltar ao Conservador; “ⓘ Leia antes de usar” também em
   popover) → **2 cotação por produto** alinhada à curva (mesmas colunas; compra em cima, venda embaixo; NE \| N;
   Descolamento \| PLD; Fechar o ano; Mostrar justo; Conferir o ano *recolhido*) → **3 mês a mês** (curva do SE e
   descolamento do NE ou N; clique no mês → detalhe) → Resumo por produto *recolhido* → Backtest *recolhido*.
   O detalhe de cada produto (inspetor) ganhou **Mês a mês** (justo, faixa e trava por mês, com gráfico). O choque no SE foi retirado (decisão do Arthur, 16/12/26).
2. **Realizado e deck**: 1 realizado (NE \| N, PLD, ▲▼, ◆) → 2 fundamentos do deck (9 minis e tabela, Copiar) →
   3 hidráulica do NE (*recolhida*).
3. **Física e desempenho**: capítulos 1 a 5 de `fundamentos.html` → 6 do diagnóstico ao modelo → 7 desempenho do modelo.
4. **Metodologia** (aba, para o Arthur avaliar): documento com 22 capítulos numerados e índice que acompanha a rolagem;
   parte I compra e venda (1–14), parte II descolamento (15–21), Próximos passos no fim (22). Capítulos também na paleta.
- **Mesa:** widget sem mudança (mesma curva e mesmas contas); “abrir ›” leva à Compra e venda.

**Contagem:** 41 itens no app · **40 iguais** · 0 a construir (o Swap fica fora por decisão).

---

## 3. Risk Lab DESSEM (com Simulador)

### 3.1 O que o app tem → situação e destino

| # | Página › seção | O que mostra / permite | Situação no hub | Destino proposto |
|---|---|---|---|---|
| R1 | index › PLD médio do dia | DESSEM × DECOMP vigente (degraus) e piso; período: RV atual, mês, 3 meses, ano, todo; submercado | **feito** (18/12/26): Hoje e mês › seletor de período (revisão atual, mês, 3 meses, ano, todo) | **Hoje e mês › Nível** com seletor de período |
| R2 | index › PLD horário alinhado | Hora a hora no mesmo eixo de dias (no ano: faixa e média) | **feito** (18/12/26): Hoje e mês › PLD horário alinhado aos dias (revisão e mês) | **Hoje e mês › Nível**, 2º gráfico com mira compartilhada |
| R3 | index › Desvio por bloco · histórico | Barras empilhadas vale/ponta/demais por mês (no ano, 12 meses, todo) | **feito** (18/12/26): Hoje e mês › gráfico mensal de 24 meses (pilha vale/ponta/demais + desvio) sobre a tabela | **Hoje e mês › Desvio por bloco** (gráfico + tabela atual) |
| R4 | index › Desvio por bloco · mês por dia | Seletor de mês; barras por dia | **igual** (inspetor `itemMes`; gráfico diário de 60 dias) | sem mudança |
| R5 | index › Por tipo de dia | Contribuição tipo × faixa e horas abaixo/acima do DECOMP por dia; período | **feito** (18/12/26): Hoje e mês › Por tipo de dia (recolhida): contribuição por faixa e tipo + horas abaixo, no piso e acima; período | **Hoje e mês › Por tipo de dia** *recolhida* |
| R6 | index › Perfil do mês, dia a dia | Uma linha por dia (24 h); variável: PLD, DECOMP, carga líquida, demanda…; clique destaca | **feito** (18/12/26): Perfis › Dia a dia: uma linha por dia (cor do tipo), média, destaque de um dia; 8 variáveis, SIN, mês | **Perfis › Dia a dia** |
| R7 | index › Mapa de calor | Dia × hora do mês | **feito** (18/12/26): Perfis › Mapa de calor (recolhida): dia × hora, média do dia e da hora, escala p5–p95 | **Perfis › Dia a dia** › *recolhida* |
| R8 | index › Perfil por mês do ano | 12 painéis, uma linha por ano; visão por hora \| média do mês por ano; variável; SIN | **feito** (18/12/26): Perfis › Sazonalidade: 12 painéis, por hora ou média do mês por ano | **Perfis › Sazonalidade** |
| R9 | index › Indicadores por ano | Carga líquida no vale e na ponta, rampa, demanda sem MMGD, renováveis no vale, PLD, PLD ponta e vale; Ano \| Q1–Q4 | **feito** (18/12/26): Perfis › Indicadores por ano (ano ou trimestre; clique = detalhe) | **Perfis › Indicadores**; clique numa linha → **inspetor** |
| R10 | index › Horas no piso | % das horas no piso (ou abaixo/acima do DECOMP) por hora e tipo de dia; por semana operativa do mês | **feito** (18/12/26): Perfis › Horas no piso, abaixo ou acima do DECOMP por hora e tipo; por semana operativa | **Perfis › Horas no piso** |
| R11 | index › Mecanismos do vale · SE/CO | Folga hidráulica no vale (necessária × mínima) e acoplamento SE–Norte / Belo Monte | **feito** (18/12/26): Perfis › Mecanismos do vale (recolhida): folga hidráulica e acoplamento SE–N / Belo Monte | **Perfis › Mecanismos** *recolhida* |
| R12 | index › aviso | "Análise estatística, não é PLD oficial"; fontes | **feito** (18/12/26): aviso fixo e fontes no fim de Hoje e mês, Simulador e Perfis | rodapé fixo da função + "Origem e cálculo" |
| R13 | simulador › veredito | A frase do mês | **igual** (resposta principal do Simulador) | sem mudança |
| R14 | simulador › entrada | Mês M+1…M+6, DECOMP + "vigente", janela 7/14/30/60 | **igual** (Simulador; também no widget) | sem mudança |
| R15 | simulador › premissas | Tabela **editável** por tipo de dia: horas do vale no piso, outras horas (% do espaço), preço da ponta; "No mês", "Peso"; ↺ padrão | **feito** (17/12/26): Simulador: tabela única editável (premissa × tipo de dia, No mês e Peso), ↺ padrão, selo de editadas | **Simulador › Premissas**: células editáveis (Esc desfaz), selo "premissas editadas" |
| R16 | simulador › sensibilidade | Preço da ponta útil no cenário + régua do % de dias úteis | **feito** (17/12/26): Simulador: preço da ponta útil no estresse + régua 0–100% | **Simulador › Sensibilidade** (campo + régua) |
| R17 | simulador › Resumo para a mesa | Direção, faixa, de onde vem, estresse, quando muda, alertas | **igual** (resposta, "De onde vem", inspetor `itemSim`) | sem mudança |
| R18 | simulador › dias do mês | Um dia por linha + Baixar CSV | **igual** (inspetor Dados + Exportar CSV) | sem mudança |
| R19 | simulador › Histórico das premissas | Janela móvel: ponta (médias móveis por tipo, cada dia da janela), horas do vale no piso, desconto das outras horas com a referência de 12 meses; período | **feito** (17/12/26): Simulador › De onde vêm as premissas (médias móveis com etiquetas que aplicam o prêmio, horas no piso, desconto) | **Simulador › De onde vêm as premissas** (porquê), seletor de período |
| R20 | simulador › Premissas mês a mês | Tabela: o que aconteceu por mês | **feito** (17/12/26): Simulador › recolhida com a premissa atual e a média de 12 meses | **Simulador** › *recolhida* |
| R21 | simulador › Ponta por mês e dispersão | Preço médio da ponta, menor e maior dia, DECOMP; bolhas da dispersão do mês clicado | **feito** (17/12/26): Simulador › Preço da ponta por mês; clique = dispersão no inspetor | **Simulador** › seção; clique num mês → **inspetor** com a dispersão |
| R22 | simulador › Desempenho · placas e premissas | Números-chave e "com quais premissas o erro foi medido" | **feito** (17/12/26): Desempenho › placas + recolhida das premissas do teste | **Desempenho** › resposta + nota *recolhida* |
| R23 | simulador › Mês a mês | Previsto × veio por antecedência (1–6) | **feito** (17/12/26): Desempenho › seletor de antecedência 1–6 | **Desempenho** › seletor de antecedência |
| R24 | simulador › Matriz previu × veio | Desconto/neutro/prêmio | **feito** (17/12/26): Desempenho › matriz ao lado do mês a mês | **Desempenho**, ao lado do mês a mês |
| R25 | simulador › Como a faixa 10–90% é calculada | Erros do backtest usados na faixa | **feito** (17/12/26): Desempenho › recolhida com os erros do backtest e p10/p90 | **Desempenho** › *recolhida*; link no inspetor do simulador |
| R26 | simulador › Resultado por antecedência | Erro, só DECOMP, viés, direção | **igual** (Desempenho; inspetor `itemDesemp`) | sem mudança |
| R27 | simulador › Onde errou | Premissas na RV0 × realizado (3 minis + tabela; tipo de dia) | **feito** (17/12/26): Desempenho › Onde errou (3 gráficos + tabela, por tipo de dia) | **Desempenho › Onde errou** |
| R28 | metodologia › pergunta, dados, definições | — | **feito** (18/12/26): PLD diário › Metodologia (aba, texto do app com índice) | **Método** › cap. 1–3 |
| R29 | metodologia › passo a passo | n, f, ponta, dia típico e mês; exemplo nov/26 com DECOMP 150 | **feito** (18/12/26): PLD diário › Metodologia (aba, texto do app com índice) (exemplo nov/26 do app) | **Método** › cap. 4–5 (exemplo refeito com a conta real) |
| R30 | metodologia › sensibilidade, antecedência e faixa | — | **feito** (18/12/26): PLD diário › Metodologia (aba, texto do app com índice) | **Método** › cap. 6 |
| R31 | metodologia › teste, resultado, comparações, decisões, limitações, glossário | — | **feito** (18/12/26): PLD diário › Metodologia (aba, texto do app com índice) | **Método** › cap. 7–12 |
| R32 | metodologia-v1.html | Versão anterior da metodologia | **não tem** | **Método** › cap. "Versões" (diferenças; sem copiar a página inteira) |

**Fusões:** nenhuma. R4 continua no inspetor (o mês por dia é detalhe de um mês).

### 3.2 Abas do hub depois de completa
1. **Hoje e mês**: resposta (último dia, hoje, desvio do mês, DECOMP vigente) → nível com período e o hora a hora
   alinhado → desvio por bloco (gráfico mensal + tabela) → por tipo de dia (*recolhida*).
2. **Simulador**: entrada → resposta → premissas editáveis + sensibilidade → de onde vêm as premissas → ponta por mês →
   premissas mês a mês (*recolhida*). Widget da Mesa sem mudança (mesmo estado; mostra "premissas editadas").
3. **Perfis**: dia a dia (+ calor) → sazonalidade (12 painéis) → indicadores → horas no piso → mecanismos (*recolhida*).
   Única aba com **SIN** nas variáveis físicas.
4. **Desempenho**: placas → mês a mês por antecedência + matriz → por antecedência → faixa (*recolhida*) → onde errou.
- **Método** (camada `M`).

**Contagem:** 32 itens no app · 6 cobertos · 11 parciais · 15 novos → **26 a construir**. Tamanho **G**.

---

## 4. Hydro Inflow Similarity

### 4.1 O que o app tem → situação e destino

| # | Página › seção | O que mostra / permite | Situação no hub | Destino proposto |
|---|---|---|---|---|
| H1 | index › ENA por subsistema | 4 gráficos: realizado, mês parcial, modelo-v1 com p10–p90, **recomposição dos similares tracejada**, 100% MLT; resumo de cada | **feito** (18/12/26): ENA: 4 gráficos com a recomposição dos similares tracejada | **ENA** › mesmos 4 gráficos + série "similares" |
| H2 | index › recorte do SE | Agregado \| SE-sul \| SE-resto | **feito** (18/12/26): ENA: seletor Agregado | SE-sul | SE-resto no gráfico do SE | **ENA** › seletor no gráfico do SE |
| H3 | index › tabela mês a mês | Modelo-v1 e similares; recortes: visão geral, SE-sul, SE-resto, SE, S, NE, N | **feito** (18/12/26): ENA › tabela com SE-sul e SE-resto e o seletor Modelo-v1 | Similares | **ENA** › tabela com o recorte e a coluna dos similares |
| H4 | index › mês em curso | Atualização com o mês em curso (h = 0) | **igual** (resposta, gráficos, widget) | sem mudança |
| H5 | index › Anos similares · os 5 anos | Ano, mês, distância do ENSO de hoje | **feito** (18/12/26): Similares e El Niño › os 5 anos (Niño 3.4, variação, distância, úmido seguinte) | **Similares e El Niño** › resposta |
| H6 | index › Onde a recomposição merece peso | CRPSS dos similares (El Niño forte × todos) | **feito** (18/12/26): Similares e El Niño › Onde a recomposição merece peso (CRPSS por recorte, IC) | **Similares e El Niño** › tabela ao lado |
| H7 | index › 2026 ao lado dos similares | Trajetória jul–jun; similares \| El Niños fortes; Dispersão; ENA armazenável; subsistema | **feito** (18/12/26): Similares e El Niño › Trajetória jul–jun (similares | El Niños fortes; 6 recortes) | **Similares e El Niño › Trajetória** (abrange também o H23) |
| H8 | index › Os anos similares no histórico | Período úmido (nov–abr) por ano; destaque similares, El Niño forte, La Niña forte; SE por bloco | **feito** (18/12/26): Similares e El Niño › Período úmido de todos os anos (cor por fase; clique = detalhe) | **Similares e El Niño › Período úmido**; clique num ano → **inspetor** |
| H9 | index › Contribuição de cada bacia | GWmed acima ou abaixo da MLT; blocos \| bacias; subsistema | **feito** (18/12/26): ENA › De onde vem a anomalia: bacias em GWmed (pilha) + total | **ENA › porquê** (de onde vem a anomalia); bacia → **inspetor** |
| H10 | index › Camada de El Niño forte | Tabela do viés histórico (direção, média, mín., máx., positivos, eventos) | **feito** (18/12/26): Similares e El Niño › Camada de El Niño forte (tabela do viés, estado) | **Similares e El Niño › Camada**; estado também no rodapé do widget |
| H11 | index › Niño 3.4 relativo | Só 2026 \| com os anos similares | **feito** (18/12/26): Clima › Niño 3.4 com seletor "com os anos similares" | **Clima** › seletor "com os anos similares" |
| H12 | index › Modelos-sombra 2026/27 | T2 e T7 por subsistema e horizonte | **feito** (18/12/26): Desempenho e rodadas › Modelos-sombra T2 e T7 × modelo-v1 por antecedência | **Desempenho e rodadas** › tabela; sombra no **inspetor** do mês |
| H13 | index › Desempenho do modelo-v1 | CRPSS por antecedência e subsistema, IC | **feito** (18/12/26): Desempenho e rodadas › CRPSS do modelo-v1 por antecedência com IC | **Desempenho e rodadas** |
| H14 | index › Rodadas | Registro das rodadas (id, emissão, tipo, versão, regime, Niño 3 m) | **feito** (18/12/26): Desempenho e rodadas › Rodadas | **Desempenho e rodadas**; última rodada no frescor |
| H15 | clima › Leitura de hoje | Resumo + tabela dos 14 índices (hoje, fase, 3 meses, percentil) | **feito** (18/12/26): Clima › resposta + tabela dos 14 índices (hoje, fase, 3 meses, percentil, papel) | **Clima › resposta** + tabela |
| H16 | clima › Previsão oficial do ENSO | Probabilidades La Niña, neutro, El Niño por trimestre (CPC/NOAA) + tabela | **feito** (18/12/26): Clima › Previsão oficial do CPC (força em pilha + tabela) | **Clima** › seção |
| H17 | clima › Os índices, um a um | Ficha por índice: o que é, literatura, papel no estudo, o que medimos, histórico, anos parecidos, tabela completa | **feito** (18/12/26): Clima › ficha de cada índice no inspetor (o que é, literatura, papel, o que medimos, anos parecidos, histórico) | **Clima** › lista agrupada (como na 13: Pacífico, Atlântico, Índico, Hemisfério Sul, Décadas); ficha no **inspetor** |
| H18 | clima › Fontes | — | **feito** (18/12/26): Clima › rodapé com as fontes; Origem e cálculo nas fichas | **Clima** › rodapé + "Origem e cálculo" |
| H19 | fundamentos › cap. 1 | O normal mudou (ENA anual × normal de 30 anos) | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 1 |
| H20 | fundamentos › cap. 2 | El Niño forte separa o Sul do Norte (úmido por fase) | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 2 |
| H21 | fundamentos › cap. 3 | Sinal geográfico (bacias por fase) | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 3 |
| H22 | fundamentos › cap. 4 | O SE tem duas metades | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 4 |
| H23 | fundamentos › cap. 5 | 2026 ao lado dos El Niños fortes | **feito** (18/12/26): fundido no H7 (opção El Niños fortes) | fusão com H7 (mesmo gráfico na opção "El Niños fortes") + cap. 5 com link |
| H24 | fundamentos › cap. 6 | Quando o sinal aparece: correlação jul–set × mês-alvo; ONI no pico | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 6 |
| H25 | fundamentos › cap. 7 | Memória dos rios | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 7 |
| H26 | fundamentos › cap. 8 | Outras variáveis (pesos) | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** cap. 8 |
| H27 | fundamentos › cap. 9 | Do diagnóstico ao modelo | **feito** (18/12/26): Hidrologia › Fundamentos (aba, texto do app; gráficos e tabelas refeitos com fundamentos.json) | **Método › Fundamentos** fecho |
| H28 | metodologia › Em uma tela, passo a passo, dados | — | **feito** (18/12/26): Hidrologia › Metodologia (aba, texto do app; exemplo, desempenho e rodadas de metodologia.json) | **Método › Metodologia** cap. 1–2 |
| H29 | metodologia › capítulos do modelo | Normal de 30 anos, modelo-v1, dois blocos, similares e recomposição, camada El Niño, mês em curso, rodadas e sombra, exemplo numérico | **feito** (18/12/26): Hidrologia › Metodologia (aba, texto do app; exemplo, desempenho e rodadas de metodologia.json) | **Método › Metodologia** cap. 3–10 |
| H30 | metodologia › desempenho, testes, limitações, versões, glossário | (`metodologia.json`) | **feito** (18/12/26): Hidrologia › Metodologia (aba, texto do app; exemplo, desempenho e rodadas de metodologia.json) | **Método › Metodologia** cap. finais |

**Fusões:** H23 → H7 (mesmo gráfico, sem perda). Os capítulos de fundamentos vão para a camada Método porque a
Hidrologia não tem uma aba de "física" própria e as 4 abas de trabalho já estão cheias.

### 4.2 Abas do hub depois de completa
1. **ENA**: resposta (4 subsistemas, mês em curso e M+1) → 4 gráficos com similares e SE por bloco → bacias → tabela.
2. **Similares e El Niño**: os 5 anos + onde merecem peso → trajetória (similares \| El Niños fortes) → período úmido →
   camada de El Niño forte.
3. **Clima**: leitura de hoje e 14 índices → previsão do CPC → Niño 3.4 → fichas por grupo.
4. **Desempenho e rodadas**: CRPSS → modelos-sombra → rodadas.
- **Método** (camada `M`, em duas partes: Fundamentos com 9 capítulos e Metodologia).

**Contagem:** 30 itens no app · 1 coberto · 7 parciais · 22 novos → **29 a construir**. Tamanho **G**.

---

## 5. Mercado e Research (não existem no app)

Dados **fictícios**, com selo, sem entrar em nenhuma conta real. Referência: o laboratório (`quantia-ui-lab`, variantes 08, 12 e 13).

| Função | Referência (08/13) | Situação no hub | Proposta |
|---|---|---|---|
| Mercado | 08: Candles · Curva · Negócios · Fonte e método; 13: Produtos e candles · Curva · Negócios · Fonte e método | **Grade** (produto × período, spreads, mapa de atividade, candles no inspetor) e **Negócios** (fita ao vivo); widget da Mesa | Abas **Grade · Curva · Negócios**: falta a **Curva forward** (por submercado, contra o dia anterior) como aba; **Fonte e método** vai para a camada Método. Candles continuam no inspetor do produto. Tamanho **P** |
| Research | 08: Morning Call · Cadastro · Comparação · Versões · Como usar; 13: Morning Call · Cadastro · Versões · Como usar | **Cenários** e **Versões**; widget esperado × mercado | Abas **Morning Call · Cenários · Versões · Cadastro**: faltam o **Morning Call** (a rodada numa tela, 4 submercados), o **Cadastro** (entrada da versão, em `localStorage`) e a **Comparação** com o mercado e com o PLD das Bandeiras, que entra em Cenários (hoje só existe no widget). "Como usar" vai para o Método. Tamanho **M** |

---

## 6. Notas sobre o app (conferidas em 14/12/26)

- **Dados reais:** Os JSON estão em `data/serving/` do app e
  copiados em `dados/` do hub (ver `ORIGEM.md`).
- **Pricing · Metodologia** lê `meta`, `desempenho`, `historico_rodadas`, `hidr_ne` e `hist_marcos`: desempenho no
  backtest, acompanhamento da hidráulica do NE, rodadas e versões, "o que foi testado e não entrou". O inventário dizia
  só "texto".
- **Compra e venda · Metodologia** lê `cv_exemplo` e `cv_backtest`: três políticas comparadas, caso a caso e faixas por
  semestre. O inventário dizia só "texto".
- **Pricing · Próximos passos** (index) tem 4 cartões: compra e venda, Sul, comparar versões, mês corrente e
  atualização automática. Na Compra e venda são 3: Sul, mês corrente, swap.
- **Risk Lab** tem também `metodologia-v1.html` (versão anterior). O Simulador lê ainda `premissas_hist`, `trajetoria`,
  `ponta_*`, `ref_fora_tipo`, `piso_hist`, `media12` e `ponta_quantis` (já listados), e o Desempenho tem placas, a lista
  "com quais premissas o erro foi medido" e o detalhe "Como a faixa 10–90% é calculada".
- **Hidrologia · Clima**: cada índice tem uma ficha com "O que é", "O que a literatura associa ao Brasil", "Papel no
  estudo", "O que medimos" (correlação por subsistema), anos com valor parecido e tabela completa. **Metodologia** lê
  `metodologia.json` e tem desempenho, "onde os similares merecem peso", versões e glossário.
- **Bandeiras · Metodologia** tem 9 blocos (regra, dados, passo a passo, probabilidade e cenários, teste, decisões, relato,
  limitações, glossário). O Desempenho do index tem placas (`#tiles`), além dos dois gráficos.
- Arquivos que nenhuma página lê: `forecast_bandeiras/historico_projecoes.json`, `hydro_inflow_similarity/historico_rodadas.json`,
  `pricing_descolamento/historico.json` e `risk_lab_dessem/historico_simulador.json`. Não entram no plano.
