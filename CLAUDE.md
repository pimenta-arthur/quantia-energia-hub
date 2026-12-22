# quantia-energia-hub
Interface de hub da mesa de energia: traz as funções do Quant Energia App para o formato hub (Mesa de widgets, funções
com abas, inspetor à direita, paleta Ctrl+K, teclado). Responder sempre em português do Brasil.

- Só estático (HTML/CSS/JS, sem build nem dependências). Abrir com `python3 servir.py` (porta 8790).
- **Independente:** nada lê fora desta pasta. Dados em `dados/` e contas em `app/` são cópias do app (origem em
  `ORIGEM.md`); não apontar para outros repositórios nem para o laboratório.
- **Referência de funcionalidades e de conta: o Quant Energia App** (`~/projects/quant-energia-app`, rodando em
  http://127.0.0.1:8000). É o "pai": tudo deriva dele. Leitura só de `web/` e `data/serving/`; nunca escrever lá.
  Ao trazer uma página, abrir a do app, comparar e **explicar a proposta antes de construir**.
- **Chuva (22/12/26):** a página da chuva vem do `~/projects/chuva-afluencia-analytics` (`web/chuva/` e os dados que ela
  lê), autorizado pelo Arthur: só leitura, nunca escrever lá. Mesmo método: copiar para `dados/`/`app/`, comparar e explicar.
- Referência de forma: o terminal (variante 08 do `~/projects/quantia-ui-lab`): compacidade, tudo numa tela, inspetor
  denso sem rolagem interna. Experimentos e comparações A/B continuam no laboratório; aqui entra o que for escolhido.
- Contas do app copiadas **sem alteração** (`app/<função>/*_conta.js`); não mudar método ao portar.
- Dados: cópia fixa (não é atualizada todo dia). Recopiar só quando o Arthur pedir, como está em `ORIGEM.md`.
- Mercado e Research não existem no app: dados fictícios, com selo, fora de qualquer conta real.
- Plano do que falta: `docs/MAPA.md`. Padrões da interface e de onde vieram: `docs/PADROES.md`.
- Tokens como variáveis em `:root` com tema escuro; português com acentuação; números pt-BR (vírgula decimal).
- Verificar antes de entregar: `node ferramentas/verificar.mjs http://127.0.0.1:8790/ 1470,1536 dark <capturas|-> index.html#<rota>…`
  (larguras de referência: MacBook Air 1470 px úteis, desktop do banco ~1536 px, inspetor aberto). Medir deslocamento
  e cortes, não só erros.
- Commit e push só quando o Arthur pedir.
