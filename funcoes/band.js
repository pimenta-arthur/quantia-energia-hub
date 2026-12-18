/* funcoes/band.js · Bandeiras (Forecast Bandeiras) · variante 14
 * Dados reais de dados/forecast_bandeiras/produto_dados.js (window.DADOS do app): projeções M+1 a
 * M+6 com a chance de cada cor, GSF e PLD gatilho esperados, cenários seco (P10) e úmido (P90), insumos realizados e
 * projetados, histórico desde 2015 e desempenho do modelo. Nada é recalculado (o app também não recalcula esta página).
 * Abas: Projeção (resposta, ábaco, ENA, GSF e PLD gatilho, chances) · Cenários (trajetórias das séries, composição do
 * GSF) · Histórico e desempenho (evolução por rodada, faixa desde 2015 com a projeção, calibração, adicional). */
(function () {
"use strict";
const { n, sn, pct, esc, rot, dataBr, dh, hojeIso } = Q.u;
let D = null, P = null;
const ORD = ["Verde", "Amarela", "Vermelha 1", "Vermelha 2"];
const COR = { "Verde": "var(--vd)", "Amarela": "var(--am)", "Vermelha 1": "var(--v1)", "Vermelha 2": "var(--v2)", "Escassez hídrica": "var(--v2)" };
const topo = p => ORD.reduce((a, b) => (p.prob[b] > p.prob[a] ? b : a));
const M0 = () => hojeIso().slice(0, 7);
const atual = () => P.find(p => p.alvo >= M0()) || P[P.length - 1];
const quando = () => ({ data: D.rodada.publicada_em, prazo: 35, rotulo: `Rodada das Bandeiras (deck ${rot(D.deck)})` });
const frHtml = () => Q.frescor(D.rodada.publicada_em, 35, `Rodada das Bandeiras (deck ${rot(D.deck)})`).html;
const chip = c => `<span class="bchip" style="--bc:${COR[c] || "var(--ink-3)"}"><i></i>${esc(c)}</span>`;
const origem = () => `<h4>De onde vem</h4><p>Forecast Bandeiras do app (<code>dados/forecast_bandeiras/produto_dados.js</code>): rodada de ${dh(D.rodada.publicada_em)} (${esc(D.rodada.motivo)}), deck ${rot(D.deck)}, ECMWF de ${dataBr(D.rodada.insumos.ecmwf_emissao)}, modelo ${esc(D.modelo.versao)}.</p>
  <h4>Conta</h4><p>O modelo prevê o GSF e o PLD gatilho de ${D.modelo.k} séries do NEWAVE escolhidas pela semelhança com o ECMWF e aplica a regra da ANEEL: X = PLD × máx(0, 1 − GSF), com limites Verde ${n(D.limites_x.Verde, 2)}, Amarela ${n(D.limites_x.Amarela, 2)}, Vermelha 1 ${n(D.limites_x["Vermelha 1"], 2)}. A chance de cada cor é a fração das séries que cai em cada faixa.</p>`;

// quando o esperado muda de cor (viraCor do app): o PLD que leva o X ao limite seguinte, com o GSF esperado
function viraCor(gsf, pld) {
  const g = Math.round(gsf * 100) / 100, x = pld * Math.max(0, 1 - g), L = [D.limites_x.Verde, D.limites_x.Amarela, D.limites_x["Vermelha 1"]], i = L.findIndex(l => x <= l);
  if (i < 0) return "já na Vermelha 2"; if (g >= 1) return "GSF ≥ 1: nenhum preço muda a cor";
  const pl = L[i] / (1 - g), gl = 1 - L[i] / pld;
  return pl > D.pld_max ? `sem virada até o PLD máximo (R$ ${n(D.pld_max, 2)})` : `sobe para ${ORD[i + 1]} se o PLD passar de R$ ${n(pl, 0)}${gl > 0 && gl < 1 ? ` ou o GSF cair abaixo de ${n(gl, 2)}` : ""}`;
}
const CENS = [["esp", "Esperado"], ["li", "Seco (P10)"], ["ls", "Úmido (P90)"]];
const curta = c => c === "Verde" ? "Vd" : c === "Amarela" ? "Am" : c === "Vermelha 1" ? "V1" : c === "Vermelha 2" ? "V2" : c || "—";
function itemMes(p) {
  const t = topo(p), pj = D.insumos.projetado.find(x => x.mes === p.alvo), cg = (D.calculo_gsf_cenarios.esp || D.calculo_gsf || []).find(x => x.alvo === p.alvo);
  const rods = (D.rodadas || []).filter(r => r.alvo === p.alvo).sort((a, b) => (a.rodada < b.rodada ? -1 : 1)), antM = `${+p.alvo.slice(0, 4) - 1}${p.alvo.slice(4)}`, ant = D.historico.find(h => h.mes === antM);
  const falta = cg ? D.modelo.gsf_verde * cg.gf_band - cg.gh_band : null;
  return { id: `band:mes:${p.alvo}`, titulo: `Bandeira de ${rot(p.alvo)} (M+${p.h})`, rota: "#band/projecao",
    dica: `${rot(p.alvo)}: ${t} ${pct(p.prob[t])} · GSF ${n(p.gsf_esp, 2)} · PLD R$ ${n(p.pld_esp, 0)}${p.anunciada ? ` · oficial ${p.anunciada}` : ""}`,
    valor: `${chip(t)} <span class="velho-v">${pct(p.prob[t])}</span>`, quando: frHtml(),
    chaves: [...ORD.map(c => ({ r: c, v: pct(p.prob[c], p.prob[c] > 0 && p.prob[c] < 0.1 ? 1 : 0), forte: c === t })), { r: "Adicional esperado", v: `R$ ${n(p.adicional / 10, 3)}`, d: "/ 100 kWh" }],
    resumo: `<p>${chip(p.cor_esp)} no cenário esperado (GSF ${n(p.gsf_esp, 2)}, PLD gatilho R$ ${n(p.pld_esp, 2)}, X ${n(p.x_esp, 1)}); cor mais provável ${esc(t)} com ${pct(p.prob[t])}. Seco (P10): ${esc(p.cor_li)}; úmido (P90): ${esc(p.cor_ls)}.${p.anunciada ? ` Oficial anunciada: ${esc(p.anunciada)}.` : " A ANEEL ainda não anunciou."}</p><p>${esc(viraCor(p.gsf_esp, p.pld_esp))}.${ant ? ` Mesmo mês do ano anterior (${rot(antM)}): ${esc(ant.cor)}${ant.gsf != null ? ` · GSF ${n(ant.gsf, 2)} · PLD R$ ${n(ant.pld, 0)}` : ""}.` : ""}</p>`,
    grafico: el => { el.innerHTML = `<div class="bbarra">${ORD.map(c => p.prob[c] > 0.004 ? `<i style="width:${(p.prob[c] * 100).toFixed(1)}%;background:${COR[c]}" title="${c} ${pct(p.prob[c])}"></i>` : "").join("")}</div>`;
      if (pj) { const g = document.createElement("div"); el.append(g); Q.grafico(g, { xs: CENS.map(c => c[1]), rotX: String, h: 120, series: [{ nome: "ENA (mil MWmed)", cor: "var(--s1)", tipo: "barra", v: CENS.map(([k]) => pj["ena_" + k] / 1000) }], refs: [{ v: pj.mlt / 1000, nome: "MLT" }], casas: 1, fmtY: v => n(v, 0) }); } },
    secoes: () => [
      { titulo: "Cenários", tabela: { colunas: ["Cenário", "ENA (% MLT)", "GSF", "PLD gatilho", "X", "Cor"], casas: 2, casasCol: [null, 0, 2, 1, 1],
          linhas: CENS.map(([k, nm]) => [nm, pj ? pj["ena_" + k] / pj.mlt * 100 : null, p["gsf_" + k], p["pld_" + k], p["x_" + k], { h: chip(p["cor_" + k]) }]) },
        nota: `X = PLD × máx(0, 1 − GSF). Limites: Verde até ${n(D.limites_x.Verde, 2)}, Amarela até ${n(D.limites_x.Amarela, 2)}, Vermelha 1 até ${n(D.limites_x["Vermelha 1"], 2)}. A chance vem do erro passado do X (σ por grupo de horizonte).` },
      ...(cg ? [{ titulo: "Composição do GSF esperado (MWmed)", html: `<dl class="det-dl"><dt>Geração hidráulica (ONS)</dt><dd>${n(cg.gh_ons, 0)}</dd><dt>− ANDE e Itaipu</dt><dd>${n(-cg.ande, 0)}</dd><dt>− Perdas</dt><dd>${n(-cg.perdas, 0)}</dd><dt>+ PCH no MRE</dt><dd>${sn(cg.pch_mre, 0)} (de ${n(cg.pch, 0)})</dd><dt><b>= GH_band</b></dt><dd><b>${n(cg.gh_band, 0)}</b></dd><dt>GF_band</dt><dd>${n(cg.gf_band, 0)}</dd><dt><b>GSF</b></dt><dd><b>${n(cg.gsf, 3)}</b></dd>${falta != null && falta > 0 ? `<dt>Falta para GSF ${n(D.modelo.gsf_verde, 2)}</dt><dd>${n(falta, 0)}</dd>` : ""}</dl>` }] : []),
      ...(rods.length ? [{ titulo: `Rodadas para ${rot(p.alvo)}`, tabela: { colunas: ["Rodada", "M+", "Esperado", "Chance", "GSF", "PLD"], casas: 2, casasCol: [null, 0, null, null, 2, 0],
          linhas: rods.map(r => [{ h: `${r.tipo === "backtest" ? "bt " + rot(r.deck) : dh(r.rodada)}`, cls: r.rodada === D.rodada.id ? "forte" : "" }, { v: r.h, c: 0 }, { h: chip(r.esp) }, r.prob || "—", r.gsf_esp, r.pld_esp]), classe: l => (l[0].cls ? "destaque" : "") },
        nota: "Como a projeção deste mês mudou de rodada em rodada (a última em destaque)." }] : []),
    ],
    origem: () => origem() + `<h4>Conta deste mês</h4><ol class="passos"><li>GSF esperado = GH_band ÷ GF_band${cg ? ` = ${n(cg.gh_band, 0)} ÷ ${n(cg.gf_band, 0)} = <b>${n(cg.gsf, 3)}</b>` : ""} (média das ${D.modelo.k} séries do NEWAVE).</li><li>X = PLD gatilho × máx(0, 1 − GSF) = ${n(p.pld_esp, 2)} × ${n(Math.max(0, 1 - p.gsf_esp), 2)} = <b>${n(p.x_esp, 2)}</b> → ${esc(p.cor_esp)}.</li><li>Chance de cada cor: distribuição do X com o erro passado do modelo no horizonte M+${p.h}.</li></ol>` };
}
function itemOficial(h) {
  return { id: `band:of:${h.mes}`, titulo: `${rot(h.mes)} · oficial`, rota: "#band/historico", valor: `${chip(h.cor)}`,
    chaves: [{ r: "Cor", v: esc(h.cor), forte: true }, { r: "GSF", v: h.gsf != null ? n(h.gsf, 2) : "—" }, { r: "PLD gatilho", v: h.pld != null ? `R$ ${n(h.pld, 2)}` : "—" }, { r: "X", v: h.gsf != null ? n(h.pld * Math.max(0, 1 - h.gsf), 1) : "—" }, { r: "Adicional", v: `R$ ${n(h.adicional / 10, 3)}`, d: "/ 100 kWh" }],
    resumo: `<p>Bandeira oficial de ${Q.u.rotLongo(h.mes)}: ${esc(h.cor)}.${h.gsf == null ? " Antes de 2023 o laboratório guarda só a cor e o adicional; GSF e PLD gatilho mensais começam em jan/23." : ""}</p>`,
    origem: `<p>Boletim InfoBandeira (CCEE) e ANEEL; <code>historico</code> de <code>produto_dados.js</code>.</p>` };
}

/* ---------------- ábaco regulatório (como o do app): X = PLD × (1 − GSF) no plano GSF × PLD gatilho, com as faixas de
 * cada cor; pontos = meses (esperado ligado ao seco S e ao úmido U). Mesmo componente para o Relato, quando vier. ---------- */
function abaco(el, pontos, o = {}) {
  const desenhar = () => {
    const w = Math.max(320, Math.round(el.clientWidth || 640)), h = o.h || 290, m = { l: 50, r: 12, t: 10, b: 30 };
    const g0 = 0.55, g1 = 1.12, p0 = 0, p1 = Math.min(D.pld_max, 520), S = Q.S;
    const x = g => m.l + (g - g0) / (g1 - g0) * (w - m.l - m.r), y = p => m.t + (1 - (p - p0) / (p1 - p0)) * (h - m.t - m.b);
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="abaco" role="img" aria-label="${esc(o.titulo || "Ábaco GSF × PLD gatilho")}"></svg>`;
    const svg = el.firstElementChild, L = [0, D.limites_x.Verde, D.limites_x.Amarela, D.limites_x["Vermelha 1"], 1e9];
    const curva = lim => { const pts = []; for (let g = g0; g <= g1 + 1e-9; g += 0.005) pts.push([g, g >= 1 ? p1 : Math.min(p1, lim / (1 - g))]); return pts; };
    for (let k = 3; k >= 0; k--) {
      const cima = k === 3 ? [[g0, p1], [g1, p1]] : curva(L[k + 1]), baixo = k === 0 ? [[g0, p0], [g1, p0]] : curva(L[k]);
      S(svg, "polygon", { points: [...cima, ...baixo.slice().reverse()].map(([g, pl]) => `${x(g).toFixed(1)},${y(Math.max(p0, pl)).toFixed(1)}`).join(" "), fill: COR[ORD[k]], opacity: 0.22 });
    }
    for (let t = 0; t <= p1; t += 100) { S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), class: "g-grade" }); S(svg, "text", { x: m.l - 6, y: y(t) + 3.5, "text-anchor": "end", class: "g-eixo" }, n(t, 0)); }
    for (let t = 0.6; t <= 1.1001; t += w < 560 ? 0.1 : 0.05) S(svg, "text", { x: x(t), y: h - 12, "text-anchor": "middle", class: "g-eixo" }, n(t, 2));
    S(svg, "text", { x: w - m.r, y: h - 1, "text-anchor": "end", class: "g-eixo" }, "GSF →");
    [["Verde", 0.99, 380], ["Amarela", 0.85, 330], ["Vermelha 1", 0.73, 330], ["Vermelha 2", 0.62, 470]].forEach(([c, g, pl]) => S(svg, "text", { x: x(g), y: y(Math.min(pl, p1 - 20)), "text-anchor": "middle", class: "abaco-cor" }, c));
    const cl = v => Math.max(g0, Math.min(g1, v)), cp = v => Math.min(p1, Math.max(p0, v)), grupos = [], postos = [];
    pontos.forEach(pt => {
      const g = S(svg, "g", { class: "abaco-g" }); grupos.push(g);
      const P_ = k => pt[k] ? [x(cl(pt[k].gsf)), y(cp(pt[k].pld))] : null;
      const lig = ["ls", "esp", "li"].map(P_).filter(Boolean);
      if (lig.length > 1) S(g, "polyline", { points: lig.map(p => p.join(",")).join(" "), fill: "none", class: "abaco-lig" });
      [["ls", "U", "úmido"], ["li", "S", "seco"]].forEach(([k, letra, nome]) => { const p = P_(k); if (!p) return;
        const c = S(g, "g", { class: "abaco-cen" }); S(c, "circle", { cx: p[0], cy: p[1], r: 7 }); S(c, "text", { x: p[0], y: p[1] + 3.5, "text-anchor": "middle" }, letra);
        Q.dica(c, `<b>${esc(pt.rot)} · ${nome}</b>: ${esc(pt[k].cor)}<br>GSF ${n(pt[k].gsf, 2)} · PLD R$ ${n(pt[k].pld, 0)} · X ${n(pt[k].pld * Math.max(0, 1 - pt[k].gsf), 1)}`); });
      const e = P_("esp"); if (!e) return;
      const c = S(g, "circle", { cx: e[0], cy: e[1], r: 7, class: "abaco-esp" + (pt.item ? " clic" : "") });
      let yy = e[1] - 11; while (postos.some(q => Math.abs(q.x - e[0]) < 44 && Math.abs(q.y - yy) < 12)) yy -= 12; postos.push({ x: e[0], y: yy });
      S(g, "text", { x: e[0], y: yy, "text-anchor": "middle", class: "abaco-rot" }, pt.rot);
      Q.dica(c, `<b>${esc(pt.rot)} · ${esc(pt.nomeEsp || "esperado")}</b>: ${esc(pt.esp.cor)}<br>GSF ${n(pt.esp.gsf, 2)} · PLD R$ ${n(pt.esp.pld, 0)} · X ${n(pt.esp.pld * Math.max(0, 1 - pt.esp.gsf), 1)}${pt.li ? `<br>seco: ${esc(pt.li.cor)} · úmido: ${esc(pt.ls.cor)}` : ""}${pt.item ? "<br><i>clique para o detalhe</i>" : ""}`);
      if (pt.item) c.addEventListener("click", () => { Q.item(pt.item); Q.abrirPainel(pt.item.id); });
      g.addEventListener("pointerenter", () => grupos.forEach(z => z.setAttribute("opacity", z === g ? 1 : 0.18)));
      g.addEventListener("pointerleave", () => grupos.forEach(z => z.removeAttribute("opacity")));
    });
  };
  desenhar();
  let larg = el.clientWidth, rt = null;
  const ro = new ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (Math.abs(el.clientWidth - larg) < 4) return; larg = el.clientWidth; clearTimeout(rt); rt = setTimeout(desenhar, 80); });
  ro.observe(el);
}
const pontosAbaco = () => P.map(p => ({ rot: rot(p.alvo), item: itemMes(p), esp: { gsf: p.gsf_esp, pld: p.pld_esp, cor: p.cor_esp }, li: { gsf: p.gsf_li, pld: p.pld_li, cor: p.cor_li }, ls: { gsf: p.gsf_ls, pld: p.pld_ls, cor: p.cor_ls } }));

/* ---------------- Cenários (como a "Seleção de cenários" do app): Esperado · Seco · Úmido; as 15 séries do NEWAVE de
 * cada mês com a faixa P10–P90 das 2.000 e a referência do ECMWF; ou a composição do GSF (GH NEWAVE → GH_band ÷ GF_band) */
const UI_CEN = { cen: "esp", vis: "traj" };
const NOME_CEN = { esp: "Esperado", li: "Seco (P10)", ls: "Úmido (P90)" };
const corX = x => x <= D.limites_x.Verde ? "Verde" : x <= D.limites_x.Amarela ? "Amarela" : x <= D.limites_x["Vermelha 1"] ? "Vermelha 1" : "Vermelha 2";
function itemSerie(alvo, cen, i) {
  const A = D.selecao.alvos[alvo][cen], gsf = A.gsf[i], pld = A.pld[i], X = pld * Math.max(0, 1 - gsf), cor = corX(X), ena = A.ena[i];
  return { id: `band:serie:${alvo}:${cen}:${i}`, titulo: `Série ${A.series[i]} do NEWAVE · ${rot(alvo)} · ${NOME_CEN[cen].toLowerCase()}`, rota: "#band/cenarios", valor: chip(cor),
    chaves: [{ r: "GSF", v: n(gsf, 3) }, { r: "PLD gatilho", v: `R$ ${n(pld, 1)}` }, { r: "X = PLD × (1 − GSF)", v: n(X, 1), forte: true }, { r: "ENA no mês", v: `${n(ena[ena.length - 1] / 1000, 1)} mil MWmed` }],
    resumo: `<p>Uma das ${A.series.length} séries hidrológicas do NEWAVE (de 2.000) escolhidas para ${rot(alvo)} no cenário ${NOME_CEN[cen].toLowerCase()}, pela semelhança da trajetória de ENA com a referência. Com GSF ${n(gsf, 2)} e PLD gatilho R$ ${n(pld, 0)}, X = ${n(X, 1)}: ${esc(cor)}.</p>`,
    origem: origem() };
}
function abaCenarios(el) {
  const desenhar = () => {
    const cen = UI_CEN.cen, s = D.selecao, alvos = Object.keys(s.alvos);
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Seleção de cenários hidrológicos e PLD gatilho</h2><div class="ctl">
        <span class="seg mini" role="group" aria-label="Cenário">${Object.entries(NOME_CEN).map(([k, t]) => `<button type="button" data-cen="${k}" aria-pressed="${k === cen}">${t}</button>`).join("")}</span>
        <span class="seg mini" role="group" aria-label="Visão">${[["traj", "Trajetórias"], ["gsf", "Composição do GSF"]].map(([k, t]) => `<button type="button" data-vis="${k}" aria-pressed="${k === UI_CEN.vis}">${t}</button>`).join("")}</span></div></div>
      ${UI_CEN.vis === "traj" ? `<div class="cen-grade">${alvos.map(a => `<div class="cen-mini"><div class="cen-mini-cab">${rot(a)}${(() => { const p = P.find(x => x.alvo === a); return p ? ` ${chip(p["cor_" + cen])}` : ""; })()}</div><div class="cen-g" data-alvo="${a}"></div>
          <div class="cen-fila" role="list" aria-label="Cor de cada série em ${rot(a)}">${s.alvos[a][cen].series.map((sr, i) => { const A = s.alvos[a][cen], X = A.pld[i] * Math.max(0, 1 - A.gsf[i]), c = corX(X);
            return `<i role="listitem" style="--bc:${COR[c]}" ${Q.item({ ...itemSerie(a, cen, i), dica: `Série ${sr}: GSF ${n(A.gsf[i], 2)} · PLD ${n(A.pld[i], 0)} · ${c}` })}></i>`; }).join("")}</div>
          <div class="cen-med">GSF ${n(s.alvos[a][cen].gsf.reduce((x, v) => x + v, 0) / s.alvos[a][cen].gsf.length, 2)} · PLD ${n(s.alvos[a][cen].pld.reduce((x, v) => x + v, 0) / s.alvos[a][cen].pld.length, 0)}</div></div>`).join("")}</div>
        <p class="cartao-nota">O NEWAVE simula 2.000 futuros de chuva. Para cada mês ficam as ${s.alvos[alvos[0]][cen].series.length} séries cuja trajetória de ENA, do deck até o mês, mais se parece com a referência do cenário (${cen === "esp" ? "o ECMWF" : cen === "li" ? "o P10 das 2.000" : "o P90 das 2.000"}). Linhas finas: as séries; faixa: P10–P90 das 2.000; tracejado: a referência. Embaixo, a cor de cada série (GSF e PLD gatilho dela); clique num quadrado para o detalhe.</p>`
      : (() => { const CG = D.calculo_gsf_cenarios[cen] || [];
        const lin = (rotulo, f, cls) => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${rotulo}</th>${CG.map(r => `<td class="num">${f(r)}</td>`).join("")}</tr>`;
        return `<div class="tab-rola livre"><table class="tab"><thead><tr><th>MWmed · ${NOME_CEN[cen].toLowerCase()}</th>${CG.map(r => `<th class="num">${rot(r.alvo)}</th>`).join("")}</tr></thead><tbody>
          ${lin("Geração hidráulica (NEWAVE, ONS)", r => n(r.gh_ons, 0))}${lin("− ANDE e Itaipu", r => n(-r.ande, 0))}${lin("− Perdas", r => n(-r.perdas, 0))}${lin("+ PCH no MRE", r => `${sn(r.pch_mre, 0)} <span class="fraco">de ${n(r.pch, 0)}</span>`)}
          ${lin("= GH_band", r => `<b>${n(r.gh_band, 0)}</b>`, "sim-tot")}${lin("÷ GF_band", r => n(r.gf_band, 0))}${lin("= GSF", r => `<b>${n(r.gsf, 3)}</b>`, "sim-tot")}
          ${lin(`Falta para GSF ${n(D.modelo.gsf_verde, 2)}`, r => { const f = D.modelo.gsf_verde * r.gf_band - r.gh_band; return f > 0 ? n(f, 0) : `<span class="fraco">acima</span>`; })}
          ${lin("Cada 1.000 MWmed elevam o GSF em", r => `+${n(1000 / r.gf_band, 3)}`)}</tbody></table></div>
          <p class="cartao-nota">GSF = GH_band ÷ GF_band: a geração hidráulica das ${s.alvos[alvos[0]][cen].series.length} séries do cenário, menos o que não entra no MRE (ANDE, Itaipu e perdas), mais a parte das PCH no MRE, dividida pela garantia física da bandeira. Fatores de perda e de PCH do boletim vigente.</p>`; })()}</div>`;
    if (UI_CEN.vis === "traj") el.querySelectorAll(".cen-g").forEach(box => {
      const a = box.dataset.alvo, A = s.alvos[a][cen], k = A.ena[0].length, xs = s.periodos.slice(0, k);
      Q.grafico(box, { xs, rotX: (m, i) => i === 0 || i === k - 1 ? rot(m) : "", rotDica: rot, h: 120, ml: 30, mr: 4, nt: 3, larguraRot: 30, titulo: `ENA das séries · ${rot(a)}`,
        series: [{ nome: "P10–P90 das 2.000", cor: "var(--s1)", tipo: "faixa", lo: s.faixa.p10.slice(0, k).map(v => v / 1000), hi: s.faixa.p90.slice(0, k).map(v => v / 1000), opac: 0.12, semLegenda: true },
          ...A.ena.map((e, i) => ({ nome: `série ${A.series[i]}`, cor: "var(--ink-3)", v: e.map(v => v / 1000), larg: 0.8, opac: 0.55, semLegenda: true })),
          { nome: "Referência", cor: cen === "esp" ? "var(--s1)" : cen === "li" ? "var(--v1)" : "var(--s3)", v: s.referencias[cen].slice(0, k).map(v => v / 1000), tracejado: true, larg: 1.6, semLegenda: true }],
        casas: 1, fmtY: v => n(v, 0) });
    });
    el.querySelectorAll("[data-cen]").forEach(b => b.onclick = () => { UI_CEN.cen = b.dataset.cen; desenhar(); });
    el.querySelectorAll("[data-vis]").forEach(b => b.onclick = () => { UI_CEN.vis = b.dataset.vis; desenhar(); });
  };
  desenhar();
}

/* ---------------- Histórico e desempenho: evolução das projeções por rodada, faixa desde 2015 com a projeção, adicional
 * (recolhida), números do backtest, acerto por horizonte e calibração das probabilidades ---------------- */
const UI_HIS = { v: "cor", nr: "6" };
const ABERTO_B = {};
function abaHistorico(el) {
  const H = D.historico, ac = D.desempenho.acerto_por_h, ds = D.desempenho;
  const desenhar = () => {
    const anos = [...new Set([...H.map(h => h.mes.slice(0, 4)), ...P.map(p => p.alvo.slice(0, 4))])];
    const proj = Object.fromEntries(P.filter(p => !H.some(h => h.mes === p.alvo)).map(p => [p.alvo, p]));
    // evolução: linhas = rodadas (a mais nova em cima), colunas = meses-alvo
    const rods = [...new Set(D.rodadas.map(r => r.rodada))].sort().reverse(), nr = UI_HIS.nr === "todas" ? rods.length : +UI_HIS.nr, rs = rods.slice(0, nr);
    const alvos = [...new Set(D.rodadas.filter(r => rs.includes(r.rodada)).map(r => r.alvo))].sort();
    const cel = (r, prev) => { if (!r) return `<td class="num vazio"></td>`; const v = UI_HIS.v;
      if (v === "cor") return `<td class="num ev-cor" style="--bc:${COR[r.esp] || "var(--ink-4)"}" data-dica="${esc(`${rot(r.alvo)} na rodada ${r.tipo === "backtest" ? "backtest " + rot(r.deck) : dataBr(r.rodada.slice(0, 10))}: ${r.esp} · ${r.prob} · ${r.gp}`)}">${curta(r.esp)}</td>`;
      const val = v === "gsf" ? r.gsf_esp : r.pld_esp, d = prev && prev[v === "gsf" ? "gsf_esp" : "pld_esp"] != null && val != null ? val - prev[v === "gsf" ? "gsf_esp" : "pld_esp"] : null, lim = v === "gsf" ? 0.02 : 10;
      return `<td class="num">${val == null ? "—" : n(val, v === "gsf" ? 2 : 0)}${d != null && Math.abs(d) >= lim ? ` <span class="${d > 0 ? "ev-sobe" : "ev-desce"}">${d > 0 ? "▲" : "▼"}</span>` : ""}</td>`; };
    const porRod = Object.fromEntries(rs.map(id => [id, Object.fromEntries(D.rodadas.filter(r => r.rodada === id).map(r => [r.alvo, r]))]));
    const oficial = a => { const h = H.find(x => x.mes === a); return h ? (UI_HIS.v === "cor" ? `<td class="num ev-cor" style="--bc:${COR[h.cor]}">${curta(h.cor)}</td>` : `<td class="num forte">${h[UI_HIS.v] != null ? n(h[UI_HIS.v], UI_HIS.v === "gsf" ? 2 : 0) : "—"}</td>`) : `<td class="num fraco">·</td>`; };
    const adic24 = H.slice(-24), anoAd = [...adic24.map(h => h.mes), ...Object.keys(proj)];
    el.innerHTML = `<div class="resposta">
        <div class="resp-it" ${Q.item({ id: "band:des:n", titulo: "Backtest das Bandeiras", valor: String(ds.n_previsoes), resumo: `<p>${ds.n_previsoes} previsões de ${ds.n_decks} decks (${esc(ds.periodo || "")}), feitas só com o que existia em cada data.</p>`, origem: origem() })}><span class="resp-rot">Previsões no backtest</span><span class="resp-val">${ds.n_previsoes}</span><span class="resp-sub">${ds.n_decks} decks · ${esc(ds.periodo || "")}</span></div>
        <div class="resp-it" ${Q.item({ id: "band:des:ac", titulo: "Acerto da cor em M+1", valor: pct(ac.modelo[0]), resumo: `<p>Acerto da cor em M+1: ${pct(ac.modelo[0])}; repetir a bandeira atual: ${pct(ac.persistencia[0])}; teto com a chuva real: ${pct(ac.oraculo[0])}.</p>`, origem: origem() })}><span class="resp-rot">Acerto da cor · M+1</span><span class="resp-val">${pct(ac.modelo[0])}</span><span class="resp-sub">repetir a bandeira: ${pct(ac.persistencia[0])}</span></div>
        <div class="resp-it" ${Q.item({ id: "band:des:cob", titulo: "Cobertura da faixa seco–úmido", valor: pct(ds.cobertura_li_ls), resumo: `<p>Em ${pct(ds.cobertura_li_ls)} dos meses do backtest, o X realizado caiu entre os cenários seco (P10) e úmido (P90).</p>`, origem: origem() })}><span class="resp-rot">Cobertura seco–úmido</span><span class="resp-val">${pct(ds.cobertura_li_ls)}</span><span class="resp-sub">X realizado entre P10 e P90</span></div>
        <div class="resp-it" ${Q.item({ id: "band:des:teto", titulo: "Teto do modelo", valor: pct(ac.oraculo[0]), resumo: "<p>O mesmo modelo com a chuva que de fato veio: o máximo que dá para acertar só melhorando a previsão de chuva.</p>", origem: origem() })}><span class="resp-rot">Teto com a chuva real · M+1</span><span class="resp-val">${pct(ac.oraculo[0])}</span><span class="resp-sub">ano anterior: ${pct(ac.ano_anterior[0])}</span></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>Evolução das projeções · rodada × mês</h2><div class="ctl">
          <span class="seg mini" role="group" aria-label="Variável">${[["cor", "Cor"], ["gsf", "GSF"], ["pld", "PLD gatilho"]].map(([k, t]) => `<button type="button" data-hv="${k}" aria-pressed="${k === UI_HIS.v}">${t}</button>`).join("")}</span>
          <span class="seg mini" role="group" aria-label="Rodadas">${[["6", "6"], ["12", "12"], ["todas", "Todas"]].map(([k, t]) => `<button type="button" data-hn="${k}" aria-pressed="${k === UI_HIS.nr}">${t}</button>`).join("")}</span></div></div>
        <div class="tab-rola"><table class="tab ev"><thead><tr><th>Rodada</th>${alvos.map(a => `<th class="num">${rot(a)}</th>`).join("")}</tr></thead><tbody>
          <tr class="sim-tot"><th scope="row">Oficial</th>${alvos.map(oficial).join("")}</tr>
          ${rs.map((id, k) => { const r0 = Object.values(porRod[id])[0], ant = rs[k + 1] ? porRod[rs[k + 1]] : null;
            return `<tr><th scope="row">${r0.tipo === "backtest" ? `<span class="fraco">bt</span> ${rot(r0.deck)}` : dataBr(id.slice(0, 10))}${r0.publicada || r0.tipo === "publicada" ? ` <span class="tag">publicada</span>` : ""}</th>${alvos.map(a => cel(porRod[id][a], ant && ant[a])).join("")}</tr>`; }).join("")}</tbody></table></div>
        <p class="cartao-nota">Cada linha é uma rodada (a mais nova em cima; "bt" = backtest refeito com o deck daquele mês); cada coluna, um mês-alvo. ${UI_HIS.v === "cor" ? "Cor do cenário esperado." : `▲▼ = mudou ${UI_HIS.v === "gsf" ? "0,02 ou mais" : "R$ 10 ou mais"} desde a rodada de baixo.`} A primeira linha é a bandeira oficial.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Bandeira de cada mês desde ${anos[0]}</h2><span class="fraco">tracejado = projeção da rodada (cor mais provável)</span></div>
        <div class="bfaixa">${anos.map(y => `<div class="bano"><span>${y}</span>${Array.from({ length: 12 }, (_, i) => { const m = `${y}-${String(i + 1).padStart(2, "0")}`, h = H.find(x => x.mes === m), p = proj[m];
          if (h) return `<i ${Q.item(itemOficial(h))} style="--bc:${COR[h.cor] || "var(--ink-4)"}" data-dica="${esc(`${rot(m)}: ${h.cor} · adicional R$ ${n(h.adicional / 10, 3)}/100 kWh${h.gsf != null ? ` · GSF ${n(h.gsf, 2)} · PLD ${n(h.pld, 0)}` : ""}`)}">${h.cor === "Verde" ? "" : h.cor[0] + (h.cor.match(/\d/) || [""])[0]}</i>`;
          if (p) { const t = topo(p); return `<i class="proj" ${Q.item(itemMes(p))} style="--bc:${COR[t]}" data-dica="${esc(`${rot(m)} (M+${p.h}): ${t} ${pct(p.prob[t])}`)}">${curta(t)}</i>`; }
          return `<i class="vazio"></i>`; }).join("")}</div>`).join("")}</div>
        <div class="legenda-b">${ORD.map(chip).join("")}</div></div>
      <div class="grade2"><div class="cartao"><div class="cartao-cab"><h2>Acerto da cor por horizonte</h2><span class="fraco">${ds.n_previsoes} previsões</span></div><div id="g-ac"></div></div>
        <div class="cartao"><div class="cartao-cab"><h2>Calibração das probabilidades</h2><span class="fraco">prevista × observada</span></div><div id="g-cal"></div>
          <p class="cartao-nota">Cada ponto junta as previsões com chance parecida para uma cor; no eixo, a chance média prevista e, no ponto, quantas vezes a cor veio. Na diagonal, a chance prevista acontece na mesma proporção. Pontos com poucas previsões (n na dica) pesam pouco.</p></div></div>
      <details class="cartao rec" data-recb="adic"${ABERTO_B.adic ? " open" : ""}><summary><span class="rec-tit">Adicional tarifário · R$ por 100 kWh</span><span class="rec-seta fraco">abrir</span></summary><div class="rec-corpo"><div id="g-adic"></div>
        <p class="cartao-nota">Barras: o adicional da bandeira oficial nos últimos 24 meses. Depois, a projeção: o adicional esperado pela chance de cada cor e a faixa entre o úmido (P90) e o seco (P10). Valores vigentes: amarela R$ ${n(D.adicional_vigente.Amarela / 10, 3)}, vermelha 1 R$ ${n(D.adicional_vigente["Vermelha 1"] / 10, 3)}, vermelha 2 R$ ${n(D.adicional_vigente["Vermelha 2"] / 10, 3)}.</p></div></details>`;
    Q.grafico(el.querySelector("#g-ac"), { xs: ac.modelo.map((_, i) => `M+${i + 1}`), rotX: String, h: 190, series: [
      { nome: "Teto (chuva real)", cor: "var(--ink-4)", v: ac.oraculo.map(v => v * 100), tracejado: true }, { nome: "Modelo", cor: "var(--s1)", v: ac.modelo.map(v => v * 100), pontos: true },
      { nome: "Repetir a bandeira", cor: "var(--s3)", v: ac.persistencia.map(v => v * 100) }, { nome: "Ano anterior", cor: "var(--s4)", v: ac.ano_anterior.map(v => v * 100) }], y0: 0, y1: 100, casas: 0, fmtY: v => n(v, 0) + "%" });
    const C = ds.confiabilidade || [];
    Q.grafico(el.querySelector("#g-cal"), { xs: C.map(c => c.prevista), rotX: v => pct(v), rotDica: v => { const c = C.find(z => z.prevista === v); return `prevista ${pct(v)} · n = ${c.n}`; }, h: 190, y0: 0, y1: 100,
      series: [{ nome: "Calibração perfeita", cor: "var(--ink-4)", v: C.map(c => c.prevista * 100), tracejado: true }, { nome: "Observada", cor: "var(--s1)", v: C.map(c => c.observada * 100), pontos: true }], casas: 0, fmtY: v => n(v, 0) + "%" });
    const pj = anoAd.map(m => proj[m]), adV = c => (D.adicional_vigente[c] || 0) / 10;
    Q.grafico(el.querySelector("#g-adic"), { xs: anoAd, rotX: (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", rotDica: rot, h: 170, larguraRot: 30,
      series: [{ nome: "Oficial", cor: "var(--am)", tipo: "barra", v: anoAd.map(m => { const h = H.find(x => x.mes === m); return h ? h.adicional / 10 : null; }) },
        { nome: "Faixa úmido–seco", cor: "var(--am)", tipo: "faixa", lo: pj.map(p => p ? adV(p.cor_ls) : null), hi: pj.map(p => p ? adV(p.cor_li) : null), opac: 0.18 },
        { nome: "Esperado", cor: "var(--ink)", v: pj.map(p => p ? p.adicional / 10 : null), pontos: true, tracejado: true }], casas: 3, fmtY: v => n(v, 1) });
    el.querySelectorAll("[data-hv]").forEach(b => b.onclick = () => { UI_HIS.v = b.dataset.hv; desenhar(); });
    el.querySelectorAll("[data-hn]").forEach(b => b.onclick = () => { UI_HIS.nr = b.dataset.hn; desenhar(); });
    el.querySelectorAll("details[data-recb]").forEach(d => d.addEventListener("toggle", () => { ABERTO_B[d.dataset.recb] = d.open; }));
  };
  desenhar();
}

function abaProjecao(el) {
  const a = atual(), t = topo(a), ac = D.desempenho.acerto_por_h, R = D.insumos.realizado.slice(-12), Pj = D.insumos.projetado;
  const xs = [...R.map(r => r.mes), ...Pj.map(r => r.mes)], idx = m => xs.indexOf(m);
  const velho = P[0].alvo < M0();
  el.innerHTML = `<div class="resposta">
      <div class="resp-it principal" ${Q.item(itemMes(a))}><span class="resp-rot">Bandeira mais provável · ${rot(a.alvo)} (M+${a.h} da rodada)</span><span class="resp-val">${chip(t)} <span class="velho-v">${pct(a.prob[t])}</span></span>
        <span class="resp-sub">${ORD.filter(c => c !== t && a.prob[c] >= 0.01).map(c => `${c.toLowerCase()} ${pct(a.prob[c])}`).join(" · ") || "sem outra cor relevante"}${a.anunciada ? ` · oficial: ${esc(a.anunciada)}` : ""}</span>${frHtml()}</div>
      ${P.filter(p => p !== a).slice(0, 2).map(p => { const tp = topo(p); return `<div class="resp-it" ${Q.item(itemMes(p))}><span class="resp-rot">${rot(p.alvo)} · M+${p.h}</span><span class="resp-val">${chip(tp)} <span class="velho-v">${pct(p.prob[tp])}</span></span><span class="resp-sub">GSF ${n(p.gsf_esp, 2)} · PLD ${n(p.pld_esp, 0)}</span></div>`; }).join("")}
      <div class="resp-it" ${Q.item({ id: "band:acerto", titulo: "Acerto do modelo no backtest", valor: pct(ac.modelo[0]), chaves: [{ r: "Modelo M+1", v: pct(ac.modelo[0]), forte: true }, { r: "Ano anterior", v: pct(ac.ano_anterior[0]) }, { r: "Repetir a atual", v: pct(ac.persistencia[0]) }, { r: "Teto (chuva real)", v: pct(ac.oraculo[0]) }, { r: "Ganho s/ repetir", v: `${sn((ac.modelo[0] - ac.persistencia[0]) * 100, 0)} p.p.` }],
        grafico: g => Q.grafico(g, { xs: ac.modelo.map((_, i) => `M+${i + 1}`), rotX: String, h: 130, series: [{ nome: "Teto", cor: "var(--ink-4)", v: ac.oraculo.map(v => v * 100), tracejado: true }, { nome: "Modelo", cor: "var(--s1)", v: ac.modelo.map(v => v * 100), pontos: true }, { nome: "Repetir", cor: "var(--s3)", v: ac.persistencia.map(v => v * 100) }], y0: 0, y1: 100, casas: 0 }), resumo: `<p>Acerto da cor em M+1: ${pct(ac.modelo[0])} contra ${pct(ac.persistencia[0])} de repetir a bandeira e ${pct(ac.oraculo[0])} do teto (chuva real); ${D.desempenho.n_previsoes} previsões.</p>`, dados: () => ({ colunas: ["Horizonte", "Modelo", "Repetir", "Ano anterior", "Teto"], linhas: ac.modelo.map((v, i) => [`M+${i + 1}`, v * 100, ac.persistencia[i] * 100, ac.ano_anterior[i] * 100, ac.oraculo[i] * 100]), casas: 0, nota: "% de acerto" }), origem: origem() })}>
        <span class="resp-rot">Acerto em M+1 (backtest)</span><span class="resp-val">${pct(ac.modelo[0])}</span><span class="resp-sub">${D.desempenho.n_previsoes} previsões · repetir a bandeira: ${pct(ac.persistencia[0])}</span></div>
    </div>
    ${velho ? `<p class="aviso-faixa">${Q.ausente("rodada nova não publicada")} A rodada é de ${dataBr(D.rodada.publicada_em.slice(0, 10))}: o horizonte começa em ${rot(P[0].alvo)}, que já passou. Os meses passados aparecem em cinza.</p>` : ""}
    <div class="cartao"><div class="cartao-cab"><h2>Chance de cada cor · ${rot(P[0].alvo)} a ${rot(P[P.length - 1].alvo)}</h2><span class="fraco">fundo proporcional à chance; o texto diz o número</span></div>
      <div class="tab-rola livre"><table class="tab bgrade"><thead><tr><th>Cor</th>${P.map(p => `<th class="num${p.alvo < M0() ? " passado" : ""}" ${Q.item(itemMes(p))}>${rot(p.alvo)}<small>M+${p.h}</small></th>`).join("")}</tr></thead>
      <tbody>${ORD.map(c => `<tr><th scope="row">${chip(c)}</th>${P.map(p => `<td class="num${p.alvo < M0() ? " passado" : ""}" style="--bc:${COR[c]};--a:${p.prob[c].toFixed(3)}"><span>${p.prob[c] >= 0.005 ? pct(p.prob[c]) : "·"}</span></td>`).join("")}</tr>`).join("")}
        <tr class="sep"><td colspan="${P.length + 1}">Esperado e cenários</td></tr>
        <tr><th scope="row">GSF · PLD gatilho</th>${P.map(p => `<td class="num">${n(p.gsf_esp, 2)} · ${n(p.pld_esp, 0)}</td>`).join("")}</tr>
        <tr><th scope="row">Seco (P10)</th>${P.map(p => `<td class="num">${chip(p.cor_li)}</td>`).join("")}</tr>
        <tr><th scope="row">Úmido (P90)</th>${P.map(p => `<td class="num">${chip(p.cor_ls)}</td>`).join("")}</tr></tbody></table></div></div>
    <div class="cartao"><div class="cartao-cab"><h2>Posição no ábaco regulatório</h2><span class="fraco">GSF × PLD gatilho · clique num mês para o detalhe</span></div><div id="g-abaco"></div>
      <p class="cartao-nota">A cor de fundo é a bandeira para cada par GSF e PLD gatilho: X = PLD × (1 − GSF), limites do Anexo I da REH 3.306/2024 (verde até ${n(D.limites_x.Verde, 2)}, amarela até ${n(D.limites_x.Amarela, 2)}, vermelha 1 até ${n(D.limites_x["Vermelha 1"], 2)}). Ponto cheio: o esperado de cada mês; S e U: os cenários seco (P10) e úmido (P90).</p></div>
    <div class="grade3"><div class="cartao"><div class="cartao-cab"><h2>ENA do SIN</h2><span class="fraco">mil MWmed</span></div><div id="g-ena"></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>GSF</h2><span class="fraco">faixa seco–úmido</span></div><div id="g-gsf"></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>PLD gatilho</h2><span class="fraco">R$/MWh</span></div><div id="g-pld"></div></div></div>
    <p class="cartao-nota">A cor depende de dois números: o GSF (quanto as hidrelétricas geram frente à garantia física) e o PLD gatilho (o preço da energia). Ambos seguem a chuva. Realizado nos últimos 12 meses e projeção da rodada; a mira é compartilhada entre os três.</p>`;
  const vals = (k, src) => xs.map(m => { const r = src.find(x => x.mes === m); return r && r[k] != null ? r[k] : null; });
  Q.grafico(el.querySelector("#g-ena"), { xs, rotX: rot, h: 200, eixo: "band-meses", titulo: "ENA do SIN", series: [
    { nome: "Faixa seco–úmido", cor: "var(--s1)", tipo: "faixa", lo: vals("ena_li", Pj).map(v => v && v / 1000), hi: vals("ena_ls", Pj).map(v => v && v / 1000) },
    { nome: "MLT", cor: "var(--ink-3)", v: xs.map(m => { const r = R.find(x => x.mes === m) || Pj.find(x => x.mes === m); return r ? r.mlt / 1000 : null; }), tracejado: true },
    { nome: "Realizado", cor: "var(--ink)", v: vals("ena", R).map(v => v && v / 1000), pontos: true },
    { nome: "Esperado", cor: "var(--s1)", v: vals("ena_esp", Pj).map(v => v && v / 1000) }], casas: 1, fmtY: v => n(v, 0) });
  Q.grafico(el.querySelector("#g-gsf"), { xs, rotX: rot, h: 200, eixo: "band-meses", titulo: "GSF", series: [
    { nome: "Faixa seco–úmido", cor: "var(--s1)", tipo: "faixa", lo: vals("gsf_li", Pj), hi: vals("gsf_ls", Pj) },
    { nome: "Realizado", cor: "var(--ink)", v: vals("gsf", R), pontos: true }, { nome: "Esperado", cor: "var(--s1)", v: vals("gsf_esp", Pj) }], refs: [{ v: D.modelo.gsf_verde, nome: "GSF verde" }], casas: 2, fmtY: v => n(v, 2) });
  Q.grafico(el.querySelector("#g-pld"), { xs, rotX: rot, h: 200, eixo: "band-meses", titulo: "PLD gatilho", series: [
    { nome: "Faixa seco–úmido", cor: "var(--s1)", tipo: "faixa", lo: vals("pld_ls", Pj), hi: vals("pld_li", Pj) },
    { nome: "Realizado", cor: "var(--ink)", v: vals("pld", R), pontos: true }, { nome: "Esperado", cor: "var(--s1)", v: vals("pld_esp", Pj) }], refs: [{ v: D.pld_min, nome: "PLD mínimo" }], casas: 0, fmtY: v => n(v, 0) });
  abaco(el.querySelector("#g-abaco"), pontosAbaco(), { titulo: "Ábaco com os meses projetados" });
}

/* ---------------- widget da Mesa: próximos 6 meses em barras empilhadas, o último mês oficial marcado ---------------- */
const UIW = { cen: "esp" };
const TXT_B = { "Verde": "oklch(0.22 0.03 150)", "Amarela": "oklch(0.25 0.04 90)", "Vermelha 1": "oklch(0.99 0 0)", "Vermelha 2": "oklch(0.99 0 0)" };
const seg = (c, f) => `<i style="--bc:${COR[c] || "var(--ink-4)"};--bt:${TXT_B[c] || "var(--ink)"};flex:${f}" title="${esc(c)}${f < 1 ? " " + pct(f) : ""}">${f >= 0.12 ? curta(c) : ""}</i>`;
function widgetBandeiras(corpo, ctx) {
  const cen = UIW.cen, m0 = M0(), H = D.historico, of = P.map(p => p.anunciada ? { mes: p.alvo, cor: p.anunciada } : H.find(h => h.mes === p.alvo)).filter(Boolean), ult = H[H.length - 1];
  ctx.acoes(`<span class="seg mini" role="group" aria-label="Cenário">${[["esp", "Esperado"], ["li", "Seco"], ["ls", "Úmido"]].map(([k, t]) => `<button type="button" data-wcen="${k}" aria-pressed="${cen === k}" data-dica="${CENS.find(c => c[0] === k)[1]}">${t}</button>`).join("")}</span>`);
  const colOf = ult && !P.some(p => p.alvo === ult.mes) ? `<div class="bw-mes oficial ref" role="listitem" ${Q.item(itemOficial(ult))}><span class="bw-top">${curta(ult.cor)}</span><span class="bw-barra">${seg(ult.cor, 1)}</span><span class="bw-rot">${rot(ult.mes)}</span><span class="bw-of">◆ oficial</span></div>` : "";
  corpo.innerHTML = `<div class="bw" role="list" style="--n:${P.length + (colOf ? 1 : 0)}">${colOf}${P.map(p => { const t = topo(p), anunc = of.find(o => o.mes === p.alvo);
    const barra = cen === "esp" ? ORD.filter(c => p.prob[c] > 0.004).map(c => seg(c, +p.prob[c].toFixed(3))).join("") : seg(p["cor_" + cen], 1);
    return `<div class="bw-mes${p.alvo < m0 ? " passado" : ""}${anunc ? " oficial" : ""}" role="listitem" ${Q.item(itemMes(p))}>
      <span class="bw-top">${cen === "esp" ? `${pct(p.prob[t])}` : `GSF ${n(p["gsf_" + cen], 2)}`}</span><span class="bw-barra">${barra}</span><span class="bw-rot">${rot(p.alvo)}</span><span class="bw-of">${anunc ? `◆ oficial ${curta(anunc.cor)}` : p.alvo < m0 ? "passou" : `M+${p.h}`}</span></div>`; }).join("")}</div>
    <p class="wg-dica">${cen === "esp" ? "Chance de cada cor no esperado (a da mais provável no topo)" : `Cor no cenário ${cen === "li" ? "seco (P10)" : "úmido (P90)"}, com o GSF`} · Vd verde, Am amarela, V1 e V2 vermelhas · ◆ bandeira oficial. Clique num mês para o detalhe.</p>`;
  ctx.el.querySelectorAll("[data-wcen]").forEach(b => b.onclick = () => { UIW.cen = b.dataset.wcen; ctx.remontar(); });
  const a = atual(), t = topo(a);
  ctx.pe({ quando: quando(), estado: a.prob[t] < 0.7 ? "atencao" : "ok", estadoTxt: "Faixa: chance da cor mais provável abaixo de 70% = atenção",
    nota: `${rot(a.alvo)}: ${t.toLowerCase()} ${pct(a.prob[t])}${ult ? ` · oficial ${rot(ult.mes)} ${ult.cor.toLowerCase()}` : ""}` });
}
const widgets = [{ id: "proj", nome: "Bandeiras · 6 meses", tam: "M", ordem: 20, rota: "#band/projecao", montar: widgetBandeiras }];
function alertas() {
  const L = [], q = D.rodada.publicada_em;
  if (P[0].alvo < M0()) L.push({ id: `band:velha:${D.rodada.id}`, estado: "semdados", titulo: `Rodada das Bandeiras de ${dataBr(q.slice(0, 10))}: horizonte já começou`, desde: q, prazo: 35, valor: Q.ausente("rodada nova não publicada"), regra: "Sem dados: o primeiro mês do horizonte já passou",
    texto: `O horizonte da rodada começa em ${rot(P[0].alvo)}, que já não é futuro. Falta a rodada com um deck mais novo (deck atual ${rot(D.deck)}).`, rota: "#band/projecao" });
  P.forEach(p => { const nv = 1 - p.prob.Verde;
    if (nv >= 0.15) L.push({ id: `band:incerta:${p.alvo}:${D.rodada.id}`, estado: "pendente", titulo: `${rot(p.alvo)}: ${pct(nv)} de chance de bandeira não verde`, desde: q, prazo: 35, valor: `${pct(p.prob.Amarela)} amarela`, regra: "Chance de não verde ≥ 15% (até o anúncio da ANEEL)",
      texto: `Verde ${pct(p.prob.Verde)}, amarela ${pct(p.prob.Amarela)}, vermelha 1 ${pct(p.prob["Vermelha 1"], 1)}. GSF esperado ${n(p.gsf_esp, 2)}, PLD gatilho R$ ${n(p.pld_esp, 2)}.`, rota: "#band/projecao",
      serie: { xs: P.map(x => x.alvo), rotX: rot, series: [{ nome: "Chance de não verde", cor: "var(--am)", tipo: "barra", v: P.map(x => (1 - x.prob.Verde) * 100) }], refs: [{ v: 15, nome: "15%" }], casas: 0 } }); });
  const H = D.historico, u = H[H.length - 1], ant = H.slice(-4, -1);
  if (u && u.cor === "Verde" && ant.length && ant.every(h => h.cor !== "Verde")) L.push({ id: `band:rec:${u.mes}`, estado: "recuperando", titulo: `Bandeira voltou a verde em ${rot(u.mes)}`, desde: q, prazo: 35, valor: chip("Verde"),
    regra: "Bandeira não verde nos 3 meses anteriores", texto: `${ant.map(h => `${rot(h.mes)} ${h.cor.toLowerCase()}`).join(", ")}; ${rot(u.mes)} verde (GSF ${n(u.gsf, 2)}, PLD ${n(u.pld, 0)}).`, rota: "#band/historico",
    serie: { xs: H.slice(-12).map(h => h.mes), rotX: rot, series: [{ nome: "Adicional (R$/MWh)", cor: "var(--am)", tipo: "barra", v: H.slice(-12).map(h => h.adicional) }], casas: 2 } });
  return L;
}
function comandos() {
  return P.map(p => ({ titulo: `Bandeiras · ${rot(p.alvo)}`, sub: `chance de cada cor em ${rot(p.alvo)} (M+${p.h})`, chaves: ["bandeira", rot(p.alvo), p.alvo, p.alvo.slice(0, 4), `m+${p.h}`, Q.u.MESL[+p.alvo.slice(5, 7) - 1]], acao: () => { Q.aposMontar = () => { Q.item(itemMes(p)); Q.abrirPainel(itemMes(p).id); }; Q.ir("#band/projecao"); } }));
}
Q.registrar({
  id: "band", codigo: "band", tecla: 1, nome: "Bandeiras", icone: "band", sinonimos: ["bandeira", "tarifa", "gsf", "aneel"],
  pergunta: "Qual a bandeira tarifária dos próximos meses?",
  carregar: () => Q.script("forecast_bandeiras/produto_dados.js").then(() => { D = window.DADOS; if (!D || !D.projecoes) throw new Error("produto_dados.js não definiu window.DADOS."); P = D.projecoes; }),
  frescor: () => `<span class="fr-lbl">Rodada</span>${frHtml()}`,
  abas: [{ id: "projecao", nome: "Projeção", montar: abaProjecao, chaves: ["chance", "cor", "abaco"] }, { id: "cenarios", nome: "Cenários", montar: abaCenarios, chaves: ["seco", "umido", "series", "newave", "composicao"] }, { id: "historico", nome: "Histórico e desempenho", montar: abaHistorico, chaves: ["acerto", "desempenho"] },
    { id: "metodologia", nome: "Metodologia", montar: el => Q.documento(el, { arquivo: "metodologia/forecast_bandeiras.html" }), chaves: ["metodologia", "regra", "glossario"] }],
  widgets, alertas, comandos,
});
})();
