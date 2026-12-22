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
const UI = { prod: "T1", vars: null };
// os mesmos meses do calendário em cada ano disponível (média do período), para comparar com a projeção
function quadro(v, ms) {
  const anos = [...new Set(PH.map(r => +r.mes.slice(0, 4)))], ref = ms.map(m => +m.slice(5, 7)), ano0 = +ms[0].slice(0, 4);
  const doAno = a => { const L = ref.map((mm, i) => { const off = +ms[i].slice(0, 4) - ano0; return v.h(`${a + off}-${String(mm).padStart(2, "0")}`); }); return L.every(x => x != null) ? media(L) : null; };
  const hist = anos.filter(a => a < ano0).map(a => ({ a, v: doAno(a) })).filter(x => x.v != null), ultimo = hist[hist.length - 1];
  const base = media(hist.filter(x => x.a >= ano0 - 4).map(x => x.v)), proj = media(ms.map(v.d)), comp = ms.every(m => v.d(m) != null);
  const mn = hist.length ? Math.min(...hist.map(x => x.v)) : null, mx = hist.length ? Math.max(...hist.map(x => x.v)) : null;
  const delta = proj != null && base != null ? (v.dif || v.pctMlt ? proj - base : (proj / base - 1) * 100) : null;
  return { hist, ultimo, base, proj: comp ? proj : null, mn, mx, delta };
}
function itemVar(v, P, q) {
  return { id: `mp:${v.id}:${P[0]}`, titulo: `${v.nome} · ${P[1]}`, rota: "#mp/produto", valor: `${fmtU(q.proj, v.un)} <span class="stat-un">${esc(v.un)} · ${esc(v.fonte)}</span>`,
    chaves: [{ r: "Projeção", v: fmtU(q.proj, v.un), forte: true }, { r: "Média dos 4 anos anteriores", v: fmtU(q.base, v.un) }, { r: "Ano anterior", v: q.ultimo ? fmtU(q.ultimo.v, v.un) : "—", d: q.ultimo ? String(q.ultimo.a) : "" }],
    resumo: `<p>${esc(v.nome)} em ${esc(P[1])}: ${q.proj == null ? "sem projeção no hub" : `projeção de ${fmtU(q.proj, v.un)} ${esc(v.un)}`} contra ${fmtU(q.base, v.un)} na média dos mesmos meses dos 4 anos anteriores (mínimo ${fmtU(q.mn, v.un)}, máximo ${fmtU(q.mx, v.un)}).</p>${v.nota ? `<p>${esc(v.nota)}</p>` : ""}`,
    secoes: () => [{ titulo: "Os mesmos meses em cada ano", tabela: { colunas: ["Ano", v.un], linhas: [...q.hist.slice().reverse().map(x => [String(x.a), { h: fmtU(x.v, v.un) }]), ...(q.proj != null ? [[{ h: "<b>Projeção</b>" }, { h: `<b>${fmtU(q.proj, v.un)}</b>` }]] : [])] } }],
    origem: `<h4>De onde vem</h4><p>${esc(v.fonte)}; histórico: ${v.id.startsWith("ena") ? "ENA observada da Hidrologia (24 meses)" : v.id.endsWith("SIN") || v.id === "pld_SE" ? "media_mes.json do PLD diário" : "historico.json do Pricing"}. Média de cada período = média simples dos meses.</p>` };
}
function abaProduto(el) {
  const desenhar = () => {
    const PR = produtos(), P = PR.find(p => p[0] === UI.prod) || PR[1], V = VARS(), ms = P[2];
    const L = V.map(v => ({ v, q: quadro(v, ms) }));
    const sinais = L.filter(({ v, q }) => q.delta != null && v.risco && Math.abs(q.delta) >= (v.dif || v.pctMlt ? 10 : 8));
    const txt = ({ v, q }) => `<b>${esc(v.nome)}</b>: ${v.fonte.startsWith("modelo") ? "projeção" : "deck"} ${fmtU(q.proj, v.un)}${v.pctMlt ? " da MLT" : " " + esc(v.un)}, ${v.dif || v.pctMlt ? `${sn(q.delta, v.pctMlt ? 0 : 1)} ${v.pctMlt ? "p.p." : "GW"}` : `${sn(q.delta, 0)}%`} contra a média dos anos anteriores (${fmtU(q.base, v.un)})${q.proj != null && q.mn != null && (q.proj < q.mn || q.proj > q.mx) ? ", fora da faixa dos anos anteriores" : ""}.${v.nota ? ` <span class="fraco">${esc(v.nota)}</span>` : ""}`;
    el.innerHTML = `<div class="pf-ctl"><span class="rot-seg">Produto</span><span class="seg mini" role="group" aria-label="Produto">${PR.map(([k, t]) => `<button type="button" data-mpp="${k}" aria-pressed="${k === P[0]}">${t}</button>`).join("")}</span></div>
      <div class="cartao"><div class="cartao-cab"><h2>Leitura · ${esc(P[1])}</h2><span class="fraco">o que se afasta mais de 8% (ou 10 p.p.) da média dos mesmos meses</span></div>
        ${sinais.length ? `<ul class="mp-sinais">${sinais.map(x => `<li class="${(x.q.delta > 0) === (x.v.risco > 0) ? "mp-mais" : "mp-menos"}">${txt(x)}</li>`).join("")}</ul>` : `<p class="fraco">Nenhuma variável com projeção se afasta muito da média dos mesmos meses nos anos anteriores.</p>`}
        <p class="cartao-nota">Vermelho = empurra para mais descolamento do NE/N (mais renovável ou sobra no NE, menos hidráulica ou ENA no N…); azul = o contrário. É leitura dos insumos, não previsão de preço.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Quadro · ${esc(P[1])}</h2><button type="button" class="btn mini" data-mpcop>Copiar tabela</button></div>
        <div class="tab-rola livre"><table class="tab aperta mp-q"><thead><tr><th>Variável</th><th>Unid.</th>${[...new Set(L.flatMap(x => x.q.hist.map(h => h.a)))].sort().slice(-5).reverse().map(a => `<th class="num">${a}</th>`).join("")}<th class="num">Média 4 anos</th><th class="num">Projeção</th><th class="num">Δ</th><th>Fonte da projeção</th></tr></thead>
        <tbody>${(() => { const anos = [...new Set(L.flatMap(x => x.q.hist.map(h => h.a)))].sort().slice(-5).reverse(); let g = "";
          return L.map(({ v, q }) => { const cab = v.grupo !== g ? `<tr class="sep"><td colspan="${anos.length + 6}">${v.grupo}</td></tr>` : ""; g = v.grupo;
            const dl = q.delta == null ? "—" : v.dif || v.pctMlt ? sn(q.delta, v.pctMlt ? 0 : 1) + (v.pctMlt ? " p.p." : "") : sn(q.delta, 0) + "%";
            return cab + `<tr ${Q.item(itemVar(v, P, q))}><td>${esc(v.nome)}</td><td class="fraco">${esc(v.un)}</td>${anos.map(a => { const h = q.hist.find(x => x.a === a); return `<td class="num">${h ? fmtU(h.v, v.un) : "—"}</td>`; }).join("")}<td class="num">${fmtU(q.base, v.un)}</td><td class="num forte">${fmtU(q.proj, v.un)}</td><td class="num${q.delta != null && v.risco && Math.abs(q.delta) >= 8 ? ((q.delta > 0) === (v.risco > 0) ? " mp-mais" : " mp-menos") : ""}">${dl}</td><td class="fraco">${esc(v.fonte)}</td></tr>`; }).join(""); })()}</tbody></table></div>
        <p class="cartao-nota">Cada coluna de ano: a média dos mesmos meses do calendário de ${esc(P[1])} naquele ano (realizado). Projeção: deck NEWAVE ${rot(D_DECK())} (média dos cenários) ou o modelo-v1 da Hidrologia (ENA). Δ: diferença para a média dos 4 anos anteriores (em % ou, na ENA e na sobra, em pontos/GW); a ENA observada no hub cobre só os últimos 24 meses, então a média dela usa os anos disponíveis. A carga líquida, a demanda e o PLD do SIN e do SE não têm projeção nos dados do hub (o app não publica a carga do SIN do NEWAVE). Clique numa linha para o detalhe.</p></div>`;
    el.querySelectorAll("[data-mpp]").forEach(b => b.onclick = () => { UI.prod = b.dataset.mpp; desenhar(); });
    el.querySelector("[data-mpcop]").onclick = () => { const anos = [...new Set(L.flatMap(x => x.q.hist.map(h => h.a)))].sort().slice(-5).reverse(), x1 = v => v == null ? "" : v.toFixed(2).replace(".", ",");
      Q.copiarTabela([["Variável", "Unid.", ...anos, "Média 4 anos", "Projeção", "Δ", "Fonte"].join("\t"), ...L.map(({ v, q }) => [v.nome, v.un, ...anos.map(a => x1((q.hist.find(h => h.a === a) || {}).v)), x1(q.base), x1(q.proj), x1(q.delta), v.fonte].join("\t"))].join("\n"), `Médio prazo · ${P[1]}`); };
  };
  desenhar();
}
const D_DECK = () => FP.serie[0] ? somaMes(FP.serie[0].mes, -1) : "";
// mês do ano: uma linha por ano (realizado) e a projeção dos próximos 12 meses no seu mês do calendário
const UI_M = { v: "hidr_N" };
function abaMesAno(el) {
  const desenhar = () => {
    const V = VARS(), v = V.find(x => x.id === UI_M.v) || V[0], anos = [...new Set(PH.map(r => +r.mes.slice(0, 4)))].sort(), ini = FP.serie[0].mes;
    const prox = Array.from({ length: 12 }, (_, k) => somaMes(ini, k)), xs = Array.from({ length: 12 }, (_, i) => i + 1), pd = xs.map(m => { const mm = prox.find(p => +p.slice(5, 7) === m); return mm ? v.d(mm) : null; });
    const cor = a => a === anos[anos.length - 1] ? "var(--ink)" : "var(--ink-4)";
    const hs = anos.map(a => ({ a, vs: xs.map(m => v.h(`${a}-${String(m).padStart(2, "0")}`)) })).filter(x => x.vs.some(z => z != null));
    const lo = xs.map((_, i) => { const z = hs.slice(0, -1).map(x => x.vs[i]).filter(q => q != null); return z.length ? Math.min(...z) : null; }), hi = xs.map((_, i) => { const z = hs.slice(0, -1).map(x => x.vs[i]).filter(q => q != null); return z.length ? Math.max(...z) : null; });
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>${esc(v.nome)} por mês do ano · ${esc(v.un)}</h2></div>
      <div class="pf-ctl"><span class="seg mini mp-vars" role="group" aria-label="Variável">${V.map(x => `<button type="button" data-mpv="${x.id}" aria-pressed="${x.id === v.id}">${esc(x.nome)}</button>`).join("")}</span></div>
      <div id="g-mpm"></div>
      <p class="cartao-nota">Cinza: cada ano realizado (o ano mais recente em preto); faixa: do menor ao maior dos anos anteriores; azul tracejado: a projeção dos próximos 12 meses (${rot(prox[0])} a ${rot(prox[11])}), cada mês no seu lugar do calendário (${esc(v.fonte)}).${v.nota ? " " + esc(v.nota) : ""}</p></div>`;
    Q.grafico(el.querySelector("#g-mpm"), { xs, rotX: m => MES3[m - 1], rotSempre: () => true, rotDica: m => Q.u.MESL[m - 1], h: 300, larguraRot: 24,
      series: [{ nome: "Faixa dos anos anteriores", cor: "var(--s1)", tipo: "faixa", lo, hi, opac: 0.1, fmt: q => fmtU(q, v.un) },
        ...hs.map(x => ({ nome: String(x.a), cor: cor(x.a), v: x.vs, larg: x.a === anos[anos.length - 1] ? 2.4 : 1.2, fim: String(x.a), semLegenda: x.a !== anos[anos.length - 1], naDica: true, fmt: q => fmtU(q, v.un) })),
        { nome: "Projeção · próximos 12 meses", cor: "var(--s1)", v: pd, tracejado: true, larg: 2.2, pontos: true, fim: "projeção", fmt: q => fmtU(q, v.un) }],
      refs: v.pctMlt ? [{ v: 100, nome: "MLT" }] : [], fmtY: q => v.un === "% MLT" ? n(q, 0) : n(q, v.un === "R$/MWh" ? 0 : 1) });
    el.querySelectorAll("[data-mpv]").forEach(b => b.onclick = () => { UI_M.v = b.dataset.mpv; desenhar(); });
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
  abas: [{ id: "produto", nome: "Por produto", montar: abaProduto, chaves: ["trimestre", "semestre", "leitura", "quadro"] }, { id: "mesano", nome: "Mês do ano", montar: abaMesAno, chaves: ["sazonalidade", "grafico"] }],
  widgets: [], alertas: () => [],
});
})();
