/* funcoes/mp.js · Médio prazo · histórico mensal × deck NEWAVE e projeção de ENA, por mês do ano
 * Junta, sem conta nova, o que as outras funções já trazem do app:
 *   - Pricing: historico.json (realizado mensal desde 2021: carga do NE e do N, renovável do NE, hidráulica do N e do NE,
 *     limite de exportação do NE) e fund_periodos.json (o mesmo no deck NEWAVE, mês a mês até 2030);
 *   - PLD diário: media_mes.json (PLD, DECOMP, demanda e carga líquida mensais desde 2021, por submercado e SIN);
 *   - Hidrologia: produto.json (ENA observada em % da MLT nos últimos 24 meses e a projeção do modelo-v1, 18 meses).
 * Pergunta: o que o deck e a projeção esperam para os próximos meses, contra o que aconteceu nos mesmos meses dos anos anteriores.
 * Abas: Por produto (leitura e quadro) · Mês do ano (um gráfico por variável). */
(function () {
"use strict";
const { n, sn, pct, esc, rot } = Q.u;
let PH = null, FP = null, MM = null, HY = null;
const MES3 = Q.u.MESC;
const media = a => { const v = a.filter(x => x != null && isFinite(x)); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
// variáveis: id, nome, unidade, fonte do histórico (mês → valor), do deck/projeção (mês → valor), leitura do sinal
const VARS = () => {
  const ph = k => m => { const r = PH.find(x => x.mes === m); return r && r[k] != null ? r[k] : null; };
  const fp = k => m => { const r = FP.serie.find(x => x.mes === m); return r && r.mod[k] != null ? r.mod[k] : null; };
  const mm = (v, s, div = 1000) => m => { const x = ((MM[v] || {})[s] || {})[m]; return x == null ? null : x / div; };
  const sobraH = m => { const a = ph("renov_NE")(m), b = ph("carga_NE")(m); return a != null && b != null ? a - b : null; };
  const sobraD = m => { const a = fp("renov_NE")(m), b = fp("carga_NE")(m); return a != null && b != null ? a - b : null; };
  const enaH = s => m => { const i = HY.observado.meses.indexOf(m); return i >= 0 ? HY.observado.pct[s][i] : null; };
  const enaP = s => m => { const P = (HY.atualizacao ? HY.atualizacao.previsoes : HY.rodada.previsoes).find(p => p.nome === s && p.alvo === m); return P ? P.media : null; };
  return [
    { id: "hidr_N", grupo: "Oferta", nome: "Hidráulica do N", un: "GW", h: ph("hidr_N"), d: fp("hidr_N"), fonte: "deck NEWAVE (média dos cenários)", risco: -1, nota: "Menos hidráulica no N: mais trava no tronco N/NE→SE no 1º semestre." },
    { id: "ena_N", grupo: "Oferta", nome: "ENA do Norte", un: "% MLT", h: enaH("N"), d: enaP("N"), fonte: "modelo-v1 da Hidrologia", risco: -1, pctMlt: true },
    { id: "ena_SE", grupo: "Oferta", nome: "ENA do Sudeste", un: "% MLT", h: enaH("SE"), d: enaP("SE"), fonte: "modelo-v1 da Hidrologia", risco: -1, pctMlt: true },
    { id: "hidr_NE", grupo: "Oferta", nome: "Hidráulica do NE", un: "GW", h: ph("hidr_NE"), d: fp("hidr_NE"), fonte: "deck NEWAVE", risco: -1 },
    { id: "renov_NE", grupo: "Oferta", nome: "Renovável do NE", un: "GW", h: ph("renov_NE"), d: fp("renov_NE"), fonte: "deck NEWAVE", risco: 1, nota: "Mais renovável no NE: mais sobra e mais descolamento do NE." },
    { id: "carga_NE", grupo: "Carga", nome: "Carga do NE", un: "GW", h: ph("carga_NE"), d: fp("carga_NE"), fonte: "deck NEWAVE", risco: -1 },
    { id: "carga_N", grupo: "Carga", nome: "Carga do N", un: "GW", h: ph("carga_N"), d: fp("carga_N"), fonte: "deck NEWAVE", risco: -1 },
    { id: "sobra_NE", grupo: "Carga", nome: "Sobra do NE (renov. − carga)", un: "GW", h: sobraH, d: sobraD, fonte: "deck NEWAVE", risco: 1, dif: true },
    { id: "cl_SIN", grupo: "Carga", nome: "Carga líquida do SIN", un: "GW", h: mm("carga_liquida", "SIN"), d: () => null, fonte: "sem projeção no hub" },
    { id: "dem_SIN", grupo: "Carga", nome: "Demanda do SIN", un: "GW", h: mm("demanda", "SIN"), d: () => null, fonte: "sem projeção no hub" },
    { id: "lim_NE", grupo: "Transmissão", nome: "Limite de exportação do NE", un: "GW", h: ph("lim_NE"), d: fp("lim_NE"), fonte: "deck NEWAVE", risco: -1 },
    { id: "pld_SE", grupo: "Preço", nome: "PLD médio do SE", un: "R$/MWh", h: mm("pld", "SE", 1), d: () => null, fonte: "sem projeção no hub" },
  ];
};
const fmtU = (v, un) => v == null ? "—" : un === "% MLT" ? n(v, 0) + "%" : un === "R$/MWh" ? n(v, 0) : n(v, 1);
const somaMes = Q.u.somaMes;
// produtos alvo: os próximos 3 meses, os trimestres, os semestres e o ano seguinte ao deck
function produtos() {
  const ini = FP.serie[0].mes, y = +ini.slice(0, 4) + (+ini.slice(5, 7) > 10 ? 1 : 0), ms = a => a.map(m => `${y}-${String(m).padStart(2, "0")}`);
  return [["prox3", `Próximos 3 meses (${rot(ini)}–${rot(somaMes(ini, 2))})`, [0, 1, 2].map(k => somaMes(ini, k))],
    ...[1, 2, 3, 4].map(t => [`T${t}`, `T${t}/${String(y).slice(2)}`, ms([1, 2, 3].map(k => (t - 1) * 3 + k))]),
    ["S1", `1º sem/${String(y).slice(2)}`, ms([1, 2, 3, 4, 5, 6])], ["S2", `2º sem/${String(y).slice(2)}`, ms([7, 8, 9, 10, 11, 12])], ["A", String(y), ms([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])]];
}
const UI = { hor: "24", vars: null };
// horizonte da projeção: 12 ou 24 meses ou todo o deck (ENA: até onde o modelo-v1 vai, 18 meses)
const horizonte = () => { const ini = FP.serie[0].mes, fimD = FP.serie[FP.serie.length - 1].mes, k = UI.hor === "todo" ? 999 : +UI.hor; const L = []; for (let i = 0; i < k; i++) { const m = somaMes(ini, i); if (m > fimD) break; L.push(m); } return L; };
// Mês a mês: para cada variável, um ano por linha (os anos do deck em cima, depois os realizados, o mais recente primeiro) e os
// 12 meses nas colunas, com trimestres e o ano ao lado; célula do deck em azul e itálico
function abaMesAMes(el) {
  const desenhar = () => {
    const V = VARS(), hor = horizonte(), fimH = hor[hor.length - 1], sel = UI.vars || V.map(v => v.id);
    const anosR = [...new Set(PH.map(r => +r.mes.slice(0, 4)))], anosD = [...new Set(hor.map(m => +m.slice(0, 4)))], anos = [...new Set([...anosD, ...anosR])].sort((a, b) => b - a);
    const cel = (v, m) => { const r = v.h(m); if (r != null) return { x: r, deck: false }; if (m <= fimH && hor.includes(m)) { const d = v.d(m); if (d != null) return { x: d, deck: true }; } return null; };
    const agr = (v, a, ms) => { const cs = ms.map(mm => cel(v, `${a}-${String(mm).padStart(2, "0")}`)); return cs.every(Boolean) ? { x: media(cs.map(c => c.x)), deck: cs.some(c => c.deck) } : null; };
    const AG = [["T1", [1, 2, 3]], ["T2", [4, 5, 6]], ["T3", [7, 8, 9]], ["T4", [10, 11, 12]], ["Ano", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]];
    const td = (c, v, rotulo) => c == null ? `<td class="num">—</td>` : `<td class="num${c.deck ? " mp-deck" : ""}" data-dica="${esc(`${rotulo}: ${fmtU(c.x, v.un)} ${v.un}${c.deck ? ` · ${v.fonte}` : " · realizado"}`)}">${fmtU(c.x, v.un)}</td>`;
    const bloco = v => { const L = anos.filter(a => Q.u.MESC.some((_, i) => cel(v, `${a}-${String(i + 1).padStart(2, "0")}`)));
      return `<tr class="mp-var"><th colspan="18">${esc(v.nome)} <span class="fraco">· ${esc(v.un)}${v.d(hor[0]) == null && v.d(hor[1]) == null ? " · sem projeção no hub" : ` · projeção: ${esc(v.fonte)}`}</span></th></tr>` +
        L.map(a => `<tr${anosD.includes(a) && !anosR.includes(a) ? ' class="mp-futuro"' : ""}><th scope="row">${a}</th>${Q.u.MESC.map((nm, i) => td(cel(v, `${a}-${String(i + 1).padStart(2, "0")}`), v, `${nm}/${a}`)).join("")}${AG.map(([t, ms]) => td(agr(v, a, ms), v, `${t} ${a}`).replace('<td class="num', '<td class="num mp-ag')).join("")}</tr>`).join(""); };
    el.innerHTML = `<div class="pf-ctl"><span class="rot-seg">Projeção</span><span class="seg mini" role="group" aria-label="Horizonte">${[["12", "12 meses"], ["24", "24 meses"], ["todo", `Todo o deck (até ${rot(FP.serie[FP.serie.length - 1].mes)})`]].map(([k, t]) => `<button type="button" data-mph="${k}" aria-pressed="${k === UI.hor}">${t}</button>`).join("")}</span>
        <button type="button" class="btn mini" data-mpcop>Copiar tabela</button></div>
      <div class="pf-ctl"><span class="seg mini mp-vars" role="group" aria-label="Variáveis">${V.map(v => `<button type="button" data-mpv="${v.id}" aria-pressed="${sel.includes(v.id)}">${esc(v.nome)}</button>`).join("")}</span></div>
      <div class="cartao"><div class="tab-rola livre"><table class="tab aperta mp-mm"><thead><tr><th>Ano</th>${Q.u.MESC.map(m => `<th class="num">${m}</th>`).join("")}${AG.map(([t]) => `<th class="num mp-ag">${t}</th>`).join("")}</tr></thead>
        <tbody>${V.filter(v => sel.includes(v.id)).map(bloco).join("")}</tbody></table></div>
        <p class="cartao-nota">Cada variável: um ano por linha, o mais recente em cima, e o mês nas colunas, para comparar o mesmo mês entre os anos. Preto: realizado (histórico do Pricing desde 2021; ENA observada da Hidrologia, 24 meses; carga e PLD do SIN e do SE do PLD diário). <span class="mp-deck">Azul e itálico</span>: projeção — deck NEWAVE ${rot(D_DECK())} (média dos cenários) ou o modelo-v1 da Hidrologia na ENA. Trimestres e ano: média simples dos meses (em azul se algum mês é projeção). A geração térmica mínima e a carga do SIN do NEWAVE não estão nos dados do app; entram aqui quando forem publicadas. Clique nos nomes acima para escolher as variáveis.</p></div>`;
    el.querySelectorAll("[data-mph]").forEach(b => b.onclick = () => { UI.hor = b.dataset.mph; desenhar(); });
    el.querySelectorAll("[data-mpv]").forEach(b => b.onclick = () => { const id = b.dataset.mpv, cur = UI.vars || V.map(v => v.id); UI.vars = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]; if (!UI.vars.length) UI.vars = null; desenhar(); });
    el.querySelector("[data-mpcop]").onclick = () => { const x1 = c => c == null ? "" : c.x.toFixed(2).replace(".", ","), L = [["Variável", "Ano", ...Q.u.MESC, ...AG.map(a => a[0])].join("\t")];
      V.filter(v => sel.includes(v.id)).forEach(v => anos.forEach(a => { const cs = Q.u.MESC.map((_, i) => cel(v, `${a}-${String(i + 1).padStart(2, "0")}`)); if (cs.some(Boolean)) L.push([`${v.nome} (${v.un})`, a, ...cs.map(x1), ...AG.map(([, ms]) => x1(agr(v, a, ms)))].join("\t")); }));
      Q.copiarTabela(L.join("\n"), "Médio prazo · mês a mês"); };
  };
  desenhar();
}
const D_DECK = () => FP.serie[0] ? somaMes(FP.serie[0].mes, -1) : "";
// mês do ano: uma linha por ano (realizado) e a projeção dos próximos 12 meses no seu mês do calendário
const UI_M = { v: "hidr_N" };
function abaMesAno(el) {
  const desenhar = () => {
    const V = VARS(), v = V.find(x => x.id === UI_M.v) || V[0], anos = [...new Set(PH.map(r => +r.mes.slice(0, 4)))].sort(), ini = FP.serie[0].mes;
    const hor = horizonte(), xs = Array.from({ length: 12 }, (_, i) => i + 1), anosD = [...new Set(hor.map(m => +m.slice(0, 4)))];
    const pds = anosD.map((a, j) => ({ a, vs: xs.map(m => { const mm = `${a}-${String(m).padStart(2, "0")}`; return hor.includes(mm) ? v.d(mm) : null; }), j })).filter(x => x.vs.some(z => z != null));
    const cor = a => a === anos[anos.length - 1] ? "var(--ink)" : "var(--ink-4)";
    const hs = anos.map(a => ({ a, vs: xs.map(m => v.h(`${a}-${String(m).padStart(2, "0")}`)) })).filter(x => x.vs.some(z => z != null));
    const lo = xs.map((_, i) => { const z = hs.slice(0, -1).map(x => x.vs[i]).filter(q => q != null); return z.length ? Math.min(...z) : null; }), hi = xs.map((_, i) => { const z = hs.slice(0, -1).map(x => x.vs[i]).filter(q => q != null); return z.length ? Math.max(...z) : null; });
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>${esc(v.nome)} por mês do ano · ${esc(v.un)}</h2></div>
      <div class="pf-ctl"><span class="rot-seg">Projeção</span><span class="seg mini" role="group" aria-label="Horizonte">${[["12", "12 meses"], ["24", "24 meses"], ["todo", "Todo o deck"]].map(([k, t]) => `<button type="button" data-mph="${k}" aria-pressed="${k === UI.hor}">${t}</button>`).join("")}</span></div>
      <div class="pf-ctl"><span class="seg mini mp-vars" role="group" aria-label="Variável">${V.map(x => `<button type="button" data-mpv="${x.id}" aria-pressed="${x.id === v.id}"${x.fonte.startsWith("sem") ? ' class="mp-semp" data-dica="sem projeção nos dados do app"' : ""}>${esc(x.nome)}${x.fonte.startsWith("sem") ? " ·" : ""}</button>`).join("")}</span></div>
      <div id="g-mpm"></div>
      ${pds.length ? "" : `<p class="aviso-faixa">Sem projeção para ${esc(v.nome.toLowerCase())}: o app não publica essa variável no horizonte do NEWAVE. Aparece só o histórico.</p>`}
      <p class="cartao-nota">Cinza: cada ano realizado (o ano mais recente em preto); faixa: do menor ao maior dos anos anteriores; tracejado: a projeção, uma linha por ano do horizonte escolhido (${esc(v.fonte)}). Histórico desde 2021 (início dos dados horários publicados pelo app).${v.nota ? " " + esc(v.nota) : ""}</p></div>`;
    Q.grafico(el.querySelector("#g-mpm"), { xs, rotX: m => MES3[m - 1], rotSempre: () => true, rotDica: m => Q.u.MESL[m - 1], h: 300, larguraRot: 24,
      series: [{ nome: "Faixa dos anos anteriores", cor: "var(--s1)", tipo: "faixa", lo, hi, opac: 0.1, fmt: q => fmtU(q, v.un) },
        ...hs.map(x => ({ nome: String(x.a), cor: cor(x.a), v: x.vs, larg: x.a === anos[anos.length - 1] ? 2.4 : 1.2, fim: String(x.a), semLegenda: x.a !== anos[anos.length - 1], naDica: true, fmt: q => fmtU(q, v.un) })),
        ...pds.map(x => ({ nome: `Projeção ${x.a}`, cor: ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--ponta)"][x.j % 5], v: x.vs, tracejado: true, larg: 2, pontos: true, fim: `proj. ${x.a}`, fmt: q => fmtU(q, v.un) }))],
      refs: v.pctMlt ? [{ v: 100, nome: "MLT" }] : [], fmtY: q => v.un === "% MLT" ? n(q, 0) : n(q, v.un === "R$/MWh" ? 0 : 1) });
    el.querySelectorAll("[data-mpv]").forEach(b => b.onclick = () => { UI_M.v = b.dataset.mpv; desenhar(); });
    el.querySelectorAll("[data-mph]").forEach(b => b.onclick = () => { UI.hor = b.dataset.mph; desenhar(); });
  };
  desenhar();
}
Q.registrar({
  id: "mp", codigo: "mp", tecla: 7, nome: "Médio prazo", icone: "mp", sinonimos: ["newave", "deck", "sazonalidade", "carga", "hidraulica", "mes do ano", "medio prazo"],
  pergunta: "O que o deck e a projeção esperam para os próximos meses, contra os mesmos meses dos anos anteriores?",
  carregar: () => Promise.all([Q.json("pricing_descolamento/historico.json").then(d => { PH = d; }), Q.json("pricing_descolamento/fund_periodos.json").then(d => { FP = d; }),
    Q.json("risk_lab_dessem/media_mes.json").then(d => { MM = d; }), Q.json("hydro_inflow_similarity/produto.json").then(d => { HY = d; })]),
  frescor: () => `<span class="fr-lbl">Deck NEWAVE</span><span class="fr-txt">${rot(D_DECK())}</span>${Q.premissas({ id: "mp", funcao: "Médio prazo", itens: [
    { r: "Deck NEWAVE", v: rot(D_DECK()), d: "fund_periodos do Pricing: média dos cenários" }, { r: "Projeção de ENA", v: HY ? `modelo-v1 · rodada de ${rot(HY.rodada.emissao)}` : "—", d: "Hidrologia" },
    { r: "Realizado até", v: PH ? rot(PH[PH.length - 1].mes) : "—", d: "historico do Pricing e media_mes do PLD diário" }] })}`,
  abas: [{ id: "mes", nome: "Mês a mês", montar: abaMesAMes, chaves: ["tabela", "trimestre", "deck", "realizado"] }, { id: "mesano", nome: "Mês do ano", montar: abaMesAno, chaves: ["sazonalidade", "grafico"] }],
  widgets: [], alertas: () => [],
});
})();
