# Migração e integração

Como levar o hub para outra máquina e ligá-lo aos dados reais, que seguem a mesma estrutura de `data/serving` do
Quant Energia App. Também registra o contrato dos arquivos que o hub lê, os dois arquivos que ainda faltam (NEWAVE e
previsão de carga) e as regras de interface que valem para os próximos projetos.

## 1. O que o hub é
- Estático: HTML, CSS e JS, sem build nem dependências. Abrir com `python3 servir.py` (porta 8790). O `fetch` exige
  um servidor, então abrir o `index.html` direto pelo arquivo não funciona.
- Toda leitura passa por `Q.json(caminho)` e `Q.script(caminho)`, com `caminho` relativo a `dados/`, a constante
  `DIR` no `hub.js`. Assim, **ligar o hub a outra fonte é só pôr os arquivos em `dados/` com os mesmos nomes**.
- As contas do app ficam em `app/<função>/`, copiadas sem alteração. Se o pipeline mudar o formato de um arquivo,
  a conta correspondente precisa ser atualizada junto (ver a seção 3).

## 2. Migrar para outra máquina
```sh
git clone https://github.com/pimenta-arthur/quantia-energia-hub.git
cd quantia-energia-hub
python3 servir.py            # http://127.0.0.1:8790/
```
O clone já abre com a cópia fixa dos dados do app (`dados/`, de 17/12/2026). A Chuva fica sem dados, porque os da
Tempo OK não vão para o GitHub: a aba avisa como trazê-los (seção 2.3).

### 2.1 Ligar ao `data/serving` real: escolher um dos três jeitos
| Jeito | Comando | Quando usar |
|---|---|---|
| **A · cópia periódica** (recomendado) | `rsync -a --delete --exclude .DS_Store --exclude chuva_afluencia "$SERVING/" dados/` | o pipeline roda na mesma máquina ou numa pasta compartilhada; agendar no `cron` ou no `launchd` depois de cada rodada |
| **B · links por função** | `for d in forecast_bandeiras risk_lab_dessem pricing_descolamento hydro_inflow_similarity; do rm -rf dados/$d; ln -s "$SERVING/$d" dados/$d; done` | sempre o dado mais novo, sem cópia; o `servir.py` segue links |
| **C · servidor do pipeline** | servir a pasta do hub e a do serving sob o mesmo endereço (ex.: nginx com `location /dados/ { alias $SERVING/; }`) | quando o hub for publicado na rede interna |

`$SERVING` é a pasta `data/serving` da máquina nova.
- Os jeitos A e B mudam arquivos versionados em `dados/`, e o `git status` passa a mostrá-los. Nessa máquina, não
  commitar `dados/`: ali ele é o espelho do pipeline, não a cópia fixa do repositório. Para o git parar de mostrar,
  use `git update-index --skip-worktree $(git ls-files dados)`.
- Depois de ligar, o frescor no topo de cada função (data da rodada e Premissas ⓘ) mostra a data real. Se ela ficar
  para trás, o problema está no pipeline, não no hub.

### 2.2 Contas do app
Se o app de lá estiver em outra versão, recopie as contas junto com os dados, como está em `ORIGEM.md`:
`descolamento_conta.js`, `compra_venda_conta.js` e `simulador_conta.js` (o `relato_conta.js` está copiado, mas nenhuma tela usa ainda).

### 2.3 Chuva (projeto `chuva-afluencia-analytics`)
```sh
python3 ferramentas/copiar_chuva.py ~/projects/chuva-afluencia-analytics   # dados (fora do git), páginas, CSS e metodologia
```
Agendar depois da rodada da manhã: a chuva chega até ~05h30, o ECMWF 45 dias por volta das 09h30. O script só lê o
outro projeto e nunca escreve lá.

## 3. Contrato: o que cada função lê
Os nomes e as pastas são os do `data/serving`. Um arquivo que faltar faz a função mostrar o erro no lugar da tela; as
outras funções continuam abrindo.

| Função (tecla) | Arquivos em `dados/` | Contas |
|---|---|---|
| Bandeiras (1) | `forecast_bandeiras/produto_dados.js` (script que define `window.DADOS`) | — |
| PLD diário (2) | `risk_lab_dessem/*.json`: `dias_perfil`, `estado`, `referencia`, `dias_nivel`, `desvio_mensal`, `dias_blocos`, `calendario`, `confianca`, `backtest`, `janela_padrao`, `premissas_janelas`, `ref_fora`, `estresse`, `desempenho`, `sensibilidade`, `piso_hist`, `ponta_janelas`, `revisoes`, `premissas_hist`, `ponta_dias`, `premissas_mensal`, `media12`, `ponta_mensal`, `ponta_horas`, `ponta_quantis`, `ref_fora_tipo`, `contribuicao`, `trajetoria`; ao abrir a aba de perfis, `perfis_dia`, `calor`, `perfis`, `media_mes`, `indicadores`, `horas`, `mecanismos_se` | `app/risk_lab_dessem/simulador_conta.js` |
| Pricing (3) | `pricing_descolamento/*.json` (lista `CHAVES` no topo de `funcoes/nen.js`) | `descolamento_conta.js`, `compra_venda_conta.js` |
| Hidrologia (4) | `hydro_inflow_similarity/produto.json`, `clima.json`, `fundamentos.json`, `metodologia.json`; na tabela mês a mês, o ECMWF SEAS5 do SIN vem de `forecast_bandeiras/produto_dados.js` (`insumos.projetado`: `ena_esp`, `ena_li`, `ena_ls`, `mlt`) | — |
| Médio prazo (7) | `pricing_descolamento/historico.json`, `fund_periodos.json`; `risk_lab_dessem/media_mes.json`; `hydro_inflow_similarity/produto.json` | — |
| Chuva (8) | `chuva_afluencia/dados.js` (`DADOS`), `dados_ena.js` (`DADOS_ENA`); o widget da Mesa (Penta 1 a 3 por região) usa o mesmo `dados.js` | `app/chuva_afluencia/` (gerado) |
| Mercado (5), Research (6) | nenhum: dados fictícios gerados no navegador | — |

A lista exata de cada função está no `carregar` do respectivo `Q.registrar` (`funcoes/<id>.js`). Ela é a fonte de
verdade; esta tabela é um resumo.

## 4. Arquivos que faltam (para o pipeline publicar)
O Médio prazo mostra três variáveis só com histórico: **carga líquida do SIN, demanda do SIN e PLD do SE**. Falta
também a **GTmin** do NEWAVE. A adaptação é do pipeline, no outro repositório. Proposta de formato, no mesmo molde de
`media_mes.json` (variável → submercado → mês):

### 4.1 `medio_prazo/newave.json` (deck NEWAVE, média dos cenários)
```json
{
  "deck": "2026-12", "gerado": "2026-12-05T08:00-03:00", "fonte": "NEWAVE PMO dez/26, média dos 2000 cenários",
  "un": { "carga": "GW", "carga_liquida": "GW", "gtmin": "GW", "pld": "R$/MWh" },
  "carga":         { "SIN": { "2026-12": 78.4, "2027-01": 80.1 }, "SE": { }, "S": { }, "NE": { }, "N": { } },
  "carga_liquida": { "SIN": { }, "SE": { }, "S": { }, "NE": { }, "N": { } },
  "gtmin":         { "SIN": { }, "SE": { }, "S": { }, "NE": { }, "N": { } },
  "pld":           { "SE": { }, "S": { }, "NE": { }, "N": { } }
}
```
- Meses em `AAAA-MM`, do mês do deck até o fim do horizonte (até 2030, como o `fund_periodos.json`).
- Carga líquida = carga − (eólica + solar + PCH/biomassa não despachadas), na mesma definição do `media_mes.json`,
  para o histórico e a projeção ficarem comparáveis. Se a definição for outra, escrevê-la em `"fonte"`.
- Submercados com as siglas SE, S, NE e N (não "SE/CO").

### 4.2 `risk_lab_dessem/previsao_carga.json` (curto prazo, para o PLD diário)
```json
{ "gerado": "2026-12-22T07:00-03:00", "fonte": "ONS, previsão de carga diária",
  "horaria": { "SIN": { "2026-12-23": [70.1, 68.9] }, "SE": { }, "S": { }, "NE": { }, "N": { } } }
```
24 valores por dia (GW, hora 0 a 23), da data seguinte ao último realizado até onde a fonte chega.

### 4.3 `forecast_bandeiras/ecmwf_seas5.json` (ENA do ECMWF SEAS5 por subsistema)
Hoje o app publica a ENA do SEAS5 só somada no SIN (`insumos.projetado` do `produto_dados.js`), e a tabela mês a mês
da Hidrologia mostra só o SIN. Com este arquivo, ela ganha SE, S, NE e N:
```json
{ "emissao": "2026-10-01", "fonte": "ECMWF SEAS5, abordagem por precipitação; P10 e P90 dos 51 membros recentrados",
  "esp": { "SE": { "2026-11": 41200 }, "S": { }, "NE": { }, "N": { } },
  "p10": { "SE": { }, "S": { }, "NE": { }, "N": { } },
  "p90": { "SE": { }, "S": { }, "NE": { }, "N": { } } }
```
MWmed, de M+1 a M+6. A soma dos quatro subsistemas no `esp` deve bater com o `ena_esp` do SIN que as Bandeiras usam.

### 4.4 O que muda no hub quando chegarem
Em `funcoes/mp.js`, as linhas `cl_SIN`, `dem_SIN` e `pld_SE` de `VARS()` trocam `d: () => null` por uma leitura do
`newave.json`, e entra uma linha da GTmin. O `carregar` passa a ler o arquivo de forma opcional: sem ele, segue como
hoje, só com o histórico. A Rotina do PLD diário ganha a carga prevista depois do realizado. Na Hidrologia, o bloco
"ECMWF SEAS5" passa a ter uma linha por subsistema (`funcoes/hyd.js`, `seas5()`). São mudanças pequenas, feitas no
hub quando o arquivo existir.

## 5. Regras de interface (valem para os próximos projetos)
Firmadas nas rodadas de revisão do hub. Detalhe e origem de cada padrão em `docs/PADROES.md`.
1. **Resposta → porquê → detalhe:** cada tela responde uma pergunta (escrita no cabeçalho); o número principal vem
   antes do gráfico, e o detalhe fica no inspetor ou em "ver mais".
2. **Valores escritos, não só no passar do mouse:** rótulo nos pontos e nas barras principais; a dica completa.
3. **Submercados como SE, S, NE e N**, nessa ordem, em botões, tabelas e títulos; SIN quando for o total.
4. **Números pt-BR** (vírgula decimal, ponto de milhar, sinal "−"); inteiros onde o decimal não muda a leitura e
   decimal nas médias.
5. **Premissas ⓘ no topo** de cada função: rodada, deck, modelo e de onde vem cada dado, e não espalhadas pela página.
6. **Tabelas compactas cabem no cartão** (`.tab.aperta`), com o botão Copiar; meses na horizontal e anos na vertical
   quando forem séries mensais.
7. **Sem rolagem lateral** em 1.470 px nem no celular (390 px); a verificação é `ferramentas/verificar.mjs`.
8. **Tema claro e escuro** por variáveis em `:root`; cor categórica só para distinguir séries, vermelho e verde só
   para bom e ruim.
9. **Nomes de classe próprios por função** (prefixo: `hj-`, `mp-`, `hy-`, `.chu`): duas colisões já quebraram telas.
10. **Contas do app sem alteração;** o hub só apresenta. Mudança de método se faz no app e é recopiada.
11. **Dado pago ou sensível fora do git** quando o repositório for público (como a Chuva).
12. **Antes de cada rodada grande, uma marcação de retorno** (`git tag`) e, para comparar, a versão anterior em outra
    porta.

## 6. Roteiro na outra máquina (prompts para o Claude Code)
Pré-requisitos: `git`, `python3` e, para a verificação, `node` com o Google Chrome. Rodar cada prompt numa sessão do
Claude Code aberta na pasta indicada, um de cada vez, conferindo o resultado antes do próximo.

1. **Clonar e entender** (numa pasta de projetos):
   > Clone https://github.com/pimenta-arthur/quantia-energia-hub.git, leia CLAUDE.md, README.md, ORIGEM.md e
   > docs/INTEGRACAO.md e suba o hub com `python3 servir.py`. Não altere nada ainda. Diga onde está o `data/serving`
   > do pipeline nesta máquina, se os nomes das pastas batem com a seção 3 do INTEGRACAO.md e qual jeito de ligação
   > (A, B ou C da seção 2.1) você recomenda aqui.
2. **Ligar aos dados reais** (na pasta do hub):
   > Ligue o hub ao `data/serving` em <caminho> pelo jeito <A/B/C> da seção 2.1 do docs/INTEGRACAO.md, marque
   > `dados/` com skip-worktree e, no jeito A, agende a cópia depois de cada rodada do pipeline. Rode
   > `ferramentas/verificar.mjs` em todas as funções e me mostre as datas de frescor de cada uma. Não commite `dados/`.
3. **Chuva** (na pasta do hub; só se o `chuva-afluencia-analytics` estiver nesta máquina):
   > Rode `python3 ferramentas/copiar_chuva.py <caminho do chuva-afluencia-analytics>` e agende depois da rodada da
   > manhã (~09h30, quando sai o ECMWF 45 dias). Os dados da Tempo OK ficam fora do git; confira com `git status`.
4. **NEWAVE e previsão de carga** (no repositório do pipeline, não no hub):
   > Publique em `data/serving` os arquivos `medio_prazo/newave.json` e `risk_lab_dessem/previsao_carga.json` no
   > formato das seções 4.1 e 4.2 do docs/INTEGRACAO.md do hub (carga, carga líquida, GTmin e PLD por submercado e mês,
   > média dos cenários do deck). Use a mesma definição de carga líquida do `media_mes.json`.
5. **ECMWF SEAS5 por subsistema** (no repositório do pipeline):
   > Publique `forecast_bandeiras/ecmwf_seas5.json` no formato da seção 4.3 do docs/INTEGRACAO.md do hub e confira
   > que a soma dos subsistemas bate com o `ena_esp` do SIN do `produto_dados.js`.
6. **Ligar os arquivos novos no hub** (na pasta do hub, depois de 4 e 5):
   > Com `newave.json`, `previsao_carga.json` e `ecmwf_seas5.json` publicados, faça as mudanças da seção 4.4 do
   > docs/INTEGRACAO.md (Médio prazo, Rotina do PLD diário e bloco SEAS5 da Hidrologia), com leitura opcional.
   > Explique a proposta antes de construir, marque uma tag de retorno e verifique com `ferramentas/verificar.mjs`.
7. **Próximos projetos** (em qualquer projeto novo):
   > Siga as regras de interface da seção 5 do docs/INTEGRACAO.md e os padrões de docs/PADROES.md do
   > quantia-energia-hub (https://github.com/pimenta-arthur/quantia-energia-hub).
