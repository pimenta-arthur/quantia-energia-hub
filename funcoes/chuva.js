/* funcoes/chuva.js · Chuva e afluência (morning call da chuva) · variante 14
 * Vem do ~/projects/chuva-afluencia-analytics (web/chuva), autorizado pelo Arthur em 22/12/26, só leitura.
 * As páginas de lá (Chuva, ENA e Modelos) entram como abas, com as contas e o desenho sem alteração:
 * ferramentas/copiar_chuva.py gera app/chuva_afluencia/paginas.js (HTML + scripts de cada página numa função) e
 * chuva.css (o CSS de lá com o prefixo .chu e as cores ligadas às do hub). Metodologia pelo Q.documento.
 * Dados da Tempo OK (pagos): dados/chuva_afluencia/ fica fora do git; sem eles, a aba avisa como trazer.
 */
(function () {
"use strict";

const BASE = "app/chuva_afluencia/";
const CACHE = {};
const carregarJs = src => CACHE[src] || (CACHE[src] = new Promise((ok, erro) => {
  const s = document.createElement("script"); s.src = src; s.onload = ok;
  s.onerror = () => { delete CACHE[src]; erro(new Error(`Não encontrei ${src}.`)); };
  document.head.appendChild(s);
}));
function carregarCss() {
  if (document.getElementById("chu-css")) return;
  const l = document.createElement("link"); l.id = "chu-css"; l.rel = "stylesheet"; l.href = BASE + "chuva.css"; document.head.appendChild(l);
  const d = document.createElement("div"); d.id = "chu-dica"; d.hidden = true; document.body.appendChild(d);
}
const SEM_DADOS = `<div class="erro">Os dados da chuva não estão nesta cópia do hub. Eles são da Tempo OK (pagos) e ficam fora do
  repositório público: rode <code>python3 ferramentas/copiar_chuva.py</code> nesta máquina (lê o <code>chuva-afluencia-analytics</code>)
  ou copie <code>web/chuva/dados.js</code> e <code>dados_ena.js</code> para <code>dados/chuva_afluencia/</code>.</div>`;

let OK_CHUVA = false, OK_ENA = false;
async function carregar() {
  carregarCss();
  await carregarJs(BASE + "paginas.js");
  await Promise.allSettled([
    carregarJs("dados/chuva_afluencia/dados.js").then(() => { OK_CHUVA = true; }),
    carregarJs("dados/chuva_afluencia/dados_ena.js").then(() => { OK_ENA = true; }),
  ]);
}

/* cada aba monta a página de lá dentro de .chu; a dica de lá some ao trocar de tela */
function pagina(nome, precisa) {
  return el => {
    if (!precisa()) { el.innerHTML = SEM_DADOS; return; }
    const d = document.getElementById("chu-dica"); if (d) d.hidden = true;
    const raiz = document.createElement("div"); raiz.className = "chu"; el.appendChild(raiz);
    window.CHU_PAGINAS[nome](raiz);
    // links entre as páginas de lá viram as abas do hub
    raiz.addEventListener("click", ev => { const a = ev.target.closest('a[href^="#chu/"]'); if (a) { ev.preventDefault(); Q.ir(a.getAttribute("href")); } });
  };
}
window.addEventListener("hashchange", () => { const d = document.getElementById("chu-dica"); if (d) d.hidden = true; });

// DADOS aqui é o const do dados.js da chuva (as Bandeiras usam window.DADOS, outra coisa: o const tem precedência no nome)
const rodada = () => (OK_CHUVA ? DADOS.rodadas[DADOS.rodadas.length - 1] : null);
const dataBr = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(2, 4)}` : "—";

Q.registrar({
  id: "chu", codigo: "chu", tecla: 8, nome: "Chuva", icone: "chu", sinonimos: ["chuva", "precipitacao", "morning call", "ena", "afluencia", "modelos", "ecmwf", "gefs", "aifs", "tempo ok", "merge", "climatologia"],
  pergunta: "Quanto vai chover nas bacias, o que mudou de ontem para hoje e em qual modelo confiar?",
  carregar,
  frescor: () => {
    if (!OK_CHUVA) return `<span class="fr-lbl">Chuva</span><span class="fr-txt">sem dados nesta cópia</span>`;
    const ult = Object.keys(DADOS.aval.obs).sort().at(-1);
    return `<span class="fr-lbl">Rodada 00Z</span><span class="fr-txt">${dataBr(rodada())}</span>${Q.premissas({ id: "chu", funcao: "Chuva", itens: [
      { r: "Rodada", v: `00Z de ${dataBr(rodada())}`, d: "previsões da Tempo OK (chegam até ~05h30; ECMWF 45 dias ~09h30)" },
      { r: "Realizada", v: `MERGE até ${dataBr(ult)}`, d: "CPTEC/INPE, preliminar nos últimos ~3 dias" },
      { r: "ENA", v: OK_ENA ? `rodada de ${dataBr(DADOS_ENA.rodadas.at(-1))}` : "sem dados", d: "chuva da Tempo OK convertida em ENA por submercado" },
      { r: "Gerado em", v: DADOS.gerado.slice(0, 16).replace("T", " "), d: "pagina.py do chuva-afluencia-analytics" }] })}`;
  },
  abas: [
    { id: "chuva", nome: "Chuva", montar: pagina("chuva", () => OK_CHUVA), chaves: ["morning call", "pentada", "mapa", "bacias", "climatologia", "ecmwf 45"] },
    { id: "ena", nome: "ENA", montar: pagina("ena", () => OK_ENA), chaves: ["ena", "submercado", "afluencia", "mlt"] },
    { id: "modelos", nome: "Modelos", montar: pagina("modelos", () => OK_CHUVA), chaves: ["acerto", "erro", "placar", "melhor modelo"] },
    { id: "metodologia", nome: "Metodologia", montar: el => Q.documento(Object.assign(el.appendChild(document.createElement("div")), { className: "chu-doc" }), { partes: [{ titulo: "Metodologia", arquivo: "metodologia/chuva_afluencia.html" }, { titulo: "Modelos meteorológicos", arquivo: "metodologia/chuva_afluencia_modelos.html" }] }), chaves: ["metodologia", "merge", "pentada"] },
  ],
  widgets: [], alertas: () => [],
});
})();
