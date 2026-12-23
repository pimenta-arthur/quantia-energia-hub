/* funcoes/chuva.js · Chuva e afluência (morning call da chuva) · variante 14
 * Vem do ~/projects/chuva-afluencia-analytics (web/chuva), autorizado pelo Arthur em 22/12/26, só leitura.
 * As páginas de lá (Chuva, ENA e Modelos) entram como abas, com as contas e o desenho sem alteração:
 * ferramentas/copiar_chuva.py gera app/chuva_afluencia/paginas.js (HTML + scripts de cada página numa função) e
 * chuva.css (o CSS de lá com o prefixo .chu e as cores ligadas às do hub). Metodologia pelo Q.documento.
 * Dados da Tempo OK (pagos): dados/chuva_afluencia/ fica fora do git; sem eles, a aba avisa como trazer.
 * Camada do hub (revisão de 22/12/26, só apresentação): "Em quem confiar" em 4 números no topo da Chuva, filtros e tabelas
 * no formato do hub com Copiar (funcoes/chuva.css), submercados SE/S/NE/N, tabela dos modelos aberta, valores escritos
 * no fim das curvas (remendos no gerador) e o widget da Mesa. As contas vêm de CHU_MOTOR (graficos, comum e aval de lá).
 */
(function () {
"use strict";

const { n, sn, esc } = Q.u;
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
  const l2 = document.createElement("link"); l2.rel = "stylesheet"; l2.href = "funcoes/chuva.css"; document.head.appendChild(l2);   // camada do hub, depois do CSS de lá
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
    lerEna(),
  ]);
}
const lerEna = () => carregarJs("dados/chuva_afluencia/dados_ena.js").then(() => { OK_ENA = true; Object.assign(DADOS_ENA.subsistemas, { SUDESTE: "SE", SUL: "S", NORDESTE: "NE", NORTE: "N" }); return DADOS_ENA; });

/* ENA do ECMWF ENS (Tempo OK) para a tabela mês a mês da Hidrologia: média do mês com o realizado do ONS e, nos dias
   sem realizado, a última rodada do ECMWF ENS média (D−1 a D+14). Só meses que têm previsão; parcial se faltar dia. */
const SUB_ENA = { SE: "SUDESTE", S: "SUL", NE: "NORDESTE", N: "NORTE" };
function enaMesEcmwf(k, mm) {
  const E = OK_ENA ? DADOS_ENA : null, nome = SUB_ENA[k], p = "ECENS_media";
  if (!E || !nome || !E.previsao.subsistema[p]) return null;
  const rod = Object.keys(E.previsao.subsistema[p]).sort().at(-1), v = E.previsao.subsistema[p][rod].v[nome], real = E.realizado.subsistema[nome] || {};
  const [y, m] = mm.split("-").map(Number), nd = new Date(Date.UTC(y, m, 0)).getUTCDate();
  let s = 0, c = 0, cp = 0;
  for (let d = 1; d <= nd; d++) {
    const iso = `${mm}-${String(d).padStart(2, "0")}`;
    if (real[iso] != null) { s += real[iso]; c++; continue; }
    const i = Math.round((Date.parse(iso) - Date.parse(rod)) / 864e5) + 1, f = i >= 0 && v ? v[i] : null;   // v[0] = D−1 (valor inicial da Tempo OK)
    if (f != null) { s += f; c++; cp++; }
  }
  return cp ? { mw: s / c, dias: c, total: nd, prev: cp, rod } : null;
}
Q.enaEcmwf = { carregar: () => lerEna().catch(() => null), mes: enaMesEcmwf };

/* contas de lá sem página (graficos + comum + aval), uma vez só */
let MOTOR = null;
const motor = () => MOTOR || (MOTOR = window.CHU_MOTOR().pegar);
const HOR = ["D+1", "D+1 a D+3", "D+1 a D+5", "D+6 a D+10"];

/* em quem confiar: o mesmo cálculo do parágrafo de lá (acerto nos 12 meses, 18 bacias; empate pelo intervalo de 90%) */
let CONF = null;
function confianca() {
  if (CONF) return CONF;
  const m = motor(), resumo = m("resumo"), amostra = m("amostra"), ib = m("indicesBacias"), NOMES = m("NOMES"), D = m("D");
  const melhorDe = r => Object.keys(r).filter(p => D.produtos[p] || p === "consenso").sort((p, q) => r[p].eam - r[q].eam);
  const linha = (h, dias) => { const r = resumo(amostra(h, dias, ib(""))), o = melhorDe(r);
    return { h, ordem: o, melhor: o[0], nome: NOMES[o[0]], eam: o.length ? r[o[0]].eam : null, dif: o[1] ? r[o[1]].dif : null, seg: NOMES[o[1]], emp: o.slice(1).filter(p => r[p].empata).map(p => NOMES[p]) }; };
  CONF = { h: HOR.map(h => linha(h, 365)), d7: linha("D+1 a D+3", 7) };
  return CONF;
}
const curto = nome => (nome || "—").replace(" (média das médias)", "").replace(" média", "");
function faixaConfianca() {
  const c = confianca(), d7 = c.d7;
  return `<div class="chu-conf"><div class="chu-conf-tit"><b>Em quem confiar</b><span>menor erro nos últimos 12 meses, nas 18 bacias · <a href="#chu/modelos">acerto dos modelos</a></span></div>
    <div class="chu-kpis">${c.h.map(x => `<a class="chu-kpi" href="#chu/modelos" data-dica="${esc(`${x.h}: ${x.nome} erra ${n(x.eam, 1)} mm em média${x.emp.length ? `; empata com ${x.emp.join(", ")} (intervalo de 90% da diferença cruza zero)` : `; o 2º (${x.seg}) erra ${n(x.dif, 1)} mm a mais`}`)}">
      <span class="k-h">${esc(x.h)}</span><b>${esc(curto(x.nome))}</b><span class="k-v">${n(x.eam, 1)} mm</span>
      <span class="k-n">${x.emp.length ? `<span class="chu-selo">empate</span> com ${x.emp.length === 1 ? esc(curto(x.emp[0])) : `${x.emp.length} modelos`}` : `${n(x.dif, 1)} mm à frente do 2º`}</span></a>`).join("")}</div>
    <p class="chu-conf-pe">Últimos 7 dias, de D+1 a D+3: <b>${esc(curto(d7.nome))}</b> (${n(d7.eam, 1)} mm)${d7.emp.length ? `, empatado com ${d7.emp.length} ${d7.emp.length === 1 ? "modelo" : "modelos"}` : ""}.</p></div>`;
}

/* tabelas: compactas e com Copiar (texto como está na tela, separado por tabulação, para colar no Excel) */
const tsv = t => [...t.rows].map(r => [...r.cells].map(c => c.innerText.replace(/\s+/g, " ").trim()).join("\t")).join("\n");
function adaptar(raiz, nome) {
  raiz.querySelectorAll("details.tabela-mod").forEach(d => { d.open = true; });
  raiz.querySelectorAll("table").forEach(t => {
    t.classList.add("compacta");
    const alvo = t.closest(".rolagem") || t, sec = t.closest("section"), tit = sec && sec.querySelector("h2") ? sec.querySelector("h2").textContent.trim() : "Chuva";
    const b = document.createElement("div"); b.className = "chu-cop";
    b.innerHTML = `<button type="button" class="btn mini" data-dica="copia a tabela como está na tela, no formato do Excel">Copiar tabela</button>`;
    b.firstChild.onclick = () => Q.copiarTabela(tsv(t), tit);
    alvo.before(b);
  });
  if (nome === "chuva") {
    const p = raiz.querySelector("p.confianca"); if (p) p.hidden = true;
    raiz.insertAdjacentHTML("afterbegin", faixaConfianca());
  }
}

const REG_CURTO = { "São Francisco": "S. Francisco", "Tocantins–Araguaia": "Tocantins" };
/* widget da Mesa: chuva prevista por região nas duas primeiras pêntadas, pelo modelo de menor erro em D+1 a D+5 */
function widgetChuva(corpo, ctx) {
  if (!OK_CHUVA) { corpo.innerHTML = `<p class="fraco">Sem os dados da chuva nesta cópia (Tempo OK, fora do git).</p>`; ctx.pe({ estado: "semdados", estadoTxt: "Sem dados da chuva" }); return; }
  const m = motor(), D = m("D"), HOJE = m("HOJE"), ONTEM = m("ONTEM"), prevJanela = m("prevJanela"), rodadaDe = m("rodadaDe"), somaDias = m("somaDias"), diaMes = m("diaMes");
  const longo = new Set(D.longo_prazo), ref = confianca().h[2].ordem.find(p => D.previsao[p] && !longo.has(p)) || "AIFS";
  const rh = rodadaDe(ref, HOJE), ro = rodadaDe(ref, ONTEM), difDias = m("difDias");
  const ult = r => Math.max(0, ...Object.values(D.previsao[ref]?.[r]?.mm ?? {}).map(x => x.length));
  const fim3 = Math.min(15, ult(rh), ro ? ult(ro) - difDias(HOJE, ro) : 15);   // a Penta 3 termina onde as duas rodadas chegam
  const jans = [[1, 5], [6, 10], [11, fim3]];
  const media = (ids, j, r) => { const v = ids.map(id => prevJanela(ref, r, id, j)).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const L = Object.entries(D.regioes).map(([reg, ids]) => ({ reg, v: jans.map(j => { const h = media(ids, j, rh), o = media(ids, j, ro); return { h, d: h != null && o != null ? h - o : null }; }) }));
  const cls = d => d == null || Math.abs(d) < 1 ? "" : d > 0 ? "chu-mais" : "chu-menos";
  corpo.innerHTML = `<div class="wg-rola"><table class="tab wchu"><thead><tr><th>mm</th>${jans.map((j, k) => `<th class="num" colspan="2" data-dica="Penta ${k + 1}: D+${j[0]} a D+${j[1]}">Penta ${k + 1}<small>${diaMes(somaDias(HOJE, j[0])).slice(0, 2)}–${diaMes(somaDias(HOJE, j[1]))}</small></th>`).join("")}</tr></thead>
    <tbody>${L.map(l => `<tr data-wchu><th scope="row" title="${esc(l.reg)}">${esc(REG_CURTO[l.reg] || l.reg)}</th>${l.v.map(x => `<td class="num">${n(x.h, 0)}</td><td class="num wchu-d ${cls(x.d)}" data-dica="contra a rodada de ontem">${x.d == null ? "—" : Math.round(x.d) === 0 ? "0" : sn(x.d, 0)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="hy-leg"><span>${esc(curto(D.produtos[ref]))} · média das bacias acompanhadas · ao lado, hoje − ontem${fim3 < 15 ? ` · Penta 3 até D+${fim3}` : ""}</span></div>`;
  corpo.querySelectorAll("[data-wchu]").forEach(r => { r.style.cursor = "pointer"; r.onclick = () => Q.ir("#chu/chuva"); });
  ctx.pe({ quando: { data: HOJE, prazo: 1, rotulo: "Rodada 00Z" }, estado: "ok", estadoTxt: "A chuva não tem regra de alerta no hub", nota: `menor erro em D+1 a D+5: ${esc(curto(D.produtos[ref]))}` });
}
const widgets = [{ id: "pentadas", nome: "Chuva · próximas pêntadas", tam: "M", ordem: 55, grupo: "azul", rota: "#chu/chuva", montar: widgetChuva }];

/* cada aba monta a página de lá dentro de .chu; a dica de lá some ao trocar de tela */
function pagina(nome, precisa) {
  return el => {
    if (!precisa()) { el.innerHTML = SEM_DADOS; return; }
    const d = document.getElementById("chu-dica"); if (d) d.hidden = true;
    const raiz = document.createElement("div"); raiz.className = "chu"; el.appendChild(raiz);
    window.CHU_PAGINAS[nome](raiz);
    adaptar(raiz, nome);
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
  widgets, alertas: () => [],
});
})();
