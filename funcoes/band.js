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

/* ---------------- Cenários (como a "Seleção de cenários" do app): Esperado · Seco · Úmido. Trajetórias: seis minis com a
 * mesma escala, as 15 séries do NEWAVE de cada mês sobre a faixa P10–P90 das 2.000 e a referência; embaixo, a fileira do GSF
 * (um ponto por série, traço na média, 0,96 tracejado) e a do PLD (fundo = bandeira de cada preço com o GSF do mês fixo).
 * Composição do GSF: seis minis em cascata (GH NEWAVE → GH_band; GF_band) e a régua do GSF nos três cenários. ---------------- */
const UI_CEN = { cen: "esp", vis: "traj" };
const NOME_CEN = { esp: "Esperado", li: "Seco (P10)", ls: "Úmido (P90)" };
const CORC = { esp: "var(--s1)", li: "var(--s3)", ls: "var(--s2)" };
const corX = x => x <= D.limites_x.Verde ? "Verde" : x <= D.limites_x.Amarela ? "Amarela" : x <= D.limites_x["Vermelha 1"] ? "Vermelha 1" : "Vermelha 2";
const passo = (lo, hi, k) => { const s = []; for (let t = Math.ceil(lo / k) * k; t <= hi + 1e-9; t += k) s.push(+t.toFixed(4)); return s; };
const media = a => a.reduce((t, v) => t + v, 0) / a.length;
const abrirIt = it => { if (it) { Q.item(it); Q.abrirPainel(it.id); } };
function itemSerie(alvo, cen, i) {
  const A = D.selecao.alvos[alvo][cen], gsf = A.gsf[i], pld = A.pld[i], X = pld * Math.max(0, 1 - gsf), cor = corX(X), ena = A.ena[i];
  return { id: `band:serie:${alvo}:${cen}:${i}`, titulo: `Série ${A.series[i]} do NEWAVE · ${rot(alvo)} · ${NOME_CEN[cen].toLowerCase()}`, rota: "#band/cenarios", valor: chip(cor),
    chaves: [{ r: "GSF", v: n(gsf, 3) }, { r: "PLD gatilho", v: `R$ ${n(pld, 1)}` }, { r: "X = PLD × (1 − GSF)", v: n(X, 1), forte: true }, { r: "ENA no mês", v: `${n(ena[ena.length - 1] / 1000, 1)} mil MWmed` }],
    resumo: `<p>Uma das ${A.series.length} séries hidrológicas do NEWAVE (de 2.000) escolhidas para ${rot(alvo)} no cenário ${NOME_CEN[cen].toLowerCase()}, pela semelhança da trajetória de ENA com a referência. Com GSF ${n(gsf, 2)} e PLD gatilho R$ ${n(pld, 0)}, X = ${n(X, 1)}: ${esc(cor)}.</p>`,
    origem: origem() };
}
// um mês nas trajetórias: ENA das séries (escala comum aos seis meses) + fileiras do GSF e do PLD
function miniTraj(box, p, cen, E) {
  const sel = D.selecao, s = sel.alvos[p.alvo][cen], k = sel.periodos.indexOf(p.alvo), per = sel.periodos.slice(0, k + 1), S = Q.S, W = 320, cor = CORC[cen];
  box.innerHTML = `<svg viewBox="0 0 ${W} 250" class="bmini" role="img" aria-label="Trajetórias de ENA, GSF e PLD das ${s.series.length} séries para ${rot(p.alvo)}"></svg>`;
  const svg = box.firstElementChild, m = { l: 30, r: 6, t: 8 }, hE = 140;
  const x = i => m.l + i * (W - m.l - m.r) / Math.max(per.length - 1, 1), y = v => m.t + hE * (1 - (v / 1000 - E.elo) / (E.ehi - E.elo));
  passo(E.elo, E.ehi, 20).forEach(t => { S(svg, "line", { x1: m.l, x2: W - m.r, y1: y(t * 1000), y2: y(t * 1000), class: "g-grade" }); S(svg, "text", { x: m.l - 4, y: y(t * 1000) + 3, "text-anchor": "end", class: "bmini-t" }, n(t, 0)); });
  const pts = arr => arr.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const p10 = sel.faixa.p10.slice(0, k + 1), p90 = sel.faixa.p90.slice(0, k + 1);
  S(svg, "polygon", { points: pts(p90) + " " + p10.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).reverse().join(" "), class: "bmini-faixa" });
  s.ena.forEach((tr, j) => { const l = S(svg, "polyline", { points: pts(tr), fill: "none", stroke: cor, "stroke-width": 1, opacity: 0.5 }); Q.dica(l, `Série ${s.series[j]}<br>GSF ${n(s.gsf[j], 2)} · PLD R$ ${n(s.pld[j], 0)}`); });
  S(svg, "polyline", { points: pts(sel.referencias[cen].slice(0, k + 1)), fill: "none", stroke: "var(--ruim)", "stroke-width": 2, "stroke-dasharray": "5 3" });
  [0, k].forEach(i => S(svg, "text", { x: x(i), y: m.t + hE + 12, "text-anchor": i ? "end" : "start", class: "bmini-t" }, rot(per[i])));
  const fila = (y0, rotulo, arr, a, b, fmt, zonas, fmtG) => {
    const X = v => 62 + (v - a) / (b - a) * (W - 62 - 40);
    S(svg, "text", { x: 0, y: y0 + 3, class: "bmini-t" }, rotulo);
    if (!zonas.length) S(svg, "line", { x1: 62, x2: W - 40, y1: y0, y2: y0, class: "g-grade" });
    zonas.forEach(([z0, z1, c]) => { const u0 = Math.max(a, z0), u1 = Math.min(b, z1); if (u1 > u0) S(svg, "rect", { x: X(u0), y: y0 - 9, width: X(u1) - X(u0), height: 18, fill: COR[c], opacity: 0.32 }); });
    [...new Set(zonas.flatMap(([z0, z1]) => [z0, z1]))].filter(v => v > a && v < b).forEach(v => S(svg, "text", { x: X(v), y: y0 - 12, "text-anchor": "middle", class: "bmini-t" }, fmtG(v)));
    const fora = zonas.slice(1).find(([z0]) => z0 >= b && z0 < 1e8);
    if (fora) S(svg, "text", { x: W - 40, y: y0 - 12, "text-anchor": "end", class: "bmini-t" }, fora[0] > D.pld_max ? "sem virada até o PLD máximo" : `→ ${curta(fora[2])} ${fmtG(fora[0])}`);
    arr.forEach((v, j) => { const c = S(svg, "circle", { cx: X(Math.max(a, Math.min(b, v))), cy: y0 + ((j % 3) - 1) * 4, r: 3.4, fill: cor, opacity: 0.6, class: "bmini-pt" });
      Q.dica(c, `Série ${s.series[j]}: ${fmt(v)}<br><i>clique para o detalhe</i>`); c.addEventListener("click", () => abrirIt(itemSerie(p.alvo, cen, j))); });
    const med = media(arr);
    S(svg, "line", { x1: X(med), x2: X(med), y1: y0 - 10, y2: y0 + 10, stroke: "var(--ink)", "stroke-width": 2.5 });
    S(svg, "text", { x: W, y: y0 + 4, "text-anchor": "end", class: "bmini-v" }, fmt(med));
    return X;
  };
  const Lx = [D.limites_x.Verde, D.limites_x.Amarela, D.limites_x["Vermelha 1"]], gMed = Math.round(p["gsf_" + cen] * 100) / 100;
  const bp = Lx.map(l => (gMed >= 1 ? 1e7 : l / (1 - gMed)));   // PLD que muda a cor, com o GSF médio do mês fixo
  const XG = fila(186, "GSF", s.gsf, E.glo, E.ghi, v => n(v, 2), [], v => n(v, 2));
  S(svg, "line", { x1: XG(D.modelo.gsf_verde), x2: XG(D.modelo.gsf_verde), y1: 176, y2: 196, stroke: "var(--ink-3)", "stroke-dasharray": "2 2" });
  fila(222, "PLD R$", s.pld, E.plo, E.phi, v => n(v, 0), [[-1e9, bp[0], "Verde"], [bp[0], bp[1], "Amarela"], [bp[1], bp[2], "Vermelha 1"], [bp[2], 1e9, "Vermelha 2"]], v => n(v, 0));
}
// um mês na composição do GSF: cascata GH NEWAVE → GH_band, GF_band, e a régua do GSF com os três cenários e o ano anterior
function miniWf(box, p, cen, vmax) {
  const CG = D.calculo_gsf_cenarios, c = CG[cen].find(z => z.alvo === p.alvo), f = D.fatores, S = Q.S, W = 320; if (!c) { box.innerHTML = ""; return; }
  box.innerHTML = `<svg viewBox="0 0 ${W} 250" class="bmini" role="img" aria-label="Composição do GSF de ${rot(p.alvo)}"></svg>`;
  const svg = box.firstElementChild, x0 = 104, x1 = 268, X = v => x0 + v / vmax * (x1 - x0), ghcg = c.gh_ons - c.ande - c.perdas;
  [["Geração hidráulica", 0, c.gh_ons, "var(--ink-2)", n(c.gh_ons, 0), "Geração hidráulica do SIN, média das 15 séries do NEWAVE"],
    ["− ANDE e Itaipu", c.gh_ons - c.ande, c.gh_ons, "var(--v1)", "−" + n(c.ande, 0), "Parcela paraguaia de Itaipu e consumo interno, do deck"],
    ["− Perdas", ghcg, c.gh_ons - c.ande, "var(--v1)", "−" + n(c.perdas, 0), `Perdas de ${n(f.perda_bruta_conexao, 2)}% e ${n(f.perda_conexao_cg, 2)}% até o centro de gravidade`],
    ["+ PCH no MRE", ghcg, ghcg + c.pch_mre, "var(--vd)", "+" + n(c.pch_mre, 0), `${n(f.part_pch_mre, 1)}% das PCH (${n(c.pch, 0)} MWmed) participam do MRE`],
    ["= GH_band", 0, c.gh_band, CORC[cen], n(c.gh_band, 0), "Geração hidráulica que conta para a bandeira"],
    ["GF_band", 0, c.gf_band, "var(--ink-3)", n(c.gf_band, 0), "Garantia física das usinas do MRE no mês (boletim do mês do deck)"]].forEach(([r, a, b, cor, txt, dica], i) => {
    const y = 10 + i * 24;
    if (i === 4) S(svg, "line", { x1: 0, x2: W, y1: y - 5, y2: y - 5, class: "g-grade" });
    S(svg, "text", { x: 0, y: y + 10, class: "bmini-t" }, r);
    const ret = S(svg, "rect", { x: X(Math.min(a, b)), y, width: Math.max(1.5, Math.abs(X(b) - X(a))), height: 13, fill: cor, rx: 2 });
    S(svg, "text", { x: W, y: y + 10, "text-anchor": "end", class: i === 4 ? "bmini-v" : "bmini-t" }, txt);
    Q.dica(ret, `${rot(p.alvo)} · ${r.replace(/^[−+=] /, "")}: ${txt} MWmed<br>${dica}`);
  });
  const g0 = 0.6, g1 = 1.15, XG = v => 62 + (Math.min(g1, Math.max(g0, v)) - g0) / (g1 - g0) * (280 - 62), yg = 186, gv = D.modelo.gsf_verde;
  S(svg, "text", { x: 0, y: yg + 3, class: "bmini-t" }, "GSF");
  S(svg, "line", { x1: 62, x2: 280, y1: yg, y2: yg, class: "g-grade", "stroke-width": 2 });
  S(svg, "line", { x1: XG(gv), x2: XG(gv), y1: yg - 9, y2: yg + 9, stroke: "var(--ink-3)", "stroke-dasharray": "2 2" });
  [0.6, 0.7, 0.8, 0.9, gv, 1.1].forEach(v => S(svg, "text", { x: XG(v), y: yg + 20, "text-anchor": "middle", class: "bmini-t" }, n(v, v === gv ? 2 : 1)));
  [["ls", "úmido"], ["esp", "esperado"], ["li", "seco"]].forEach(([k, nome]) => { const z = CG[k].find(q => q.alvo === p.alvo); if (!z) return;
    const ci = S(svg, "circle", { cx: XG(z.gsf), cy: yg, r: k === cen ? 6 : 4.5, fill: CORC[k], stroke: k === cen ? "var(--ink)" : "var(--surface)", "stroke-width": k === cen ? 1.5 : 1.2 });
    Q.dica(ci, `${rot(p.alvo)} · GSF ${nome} ${n(z.gsf, 2)}`); });
  const anoAnt = `${+p.alvo.slice(0, 4) - 1}${p.alvo.slice(4)}`, ref = D.insumos.realizado.find(r => r.mes === anoAnt) || D.historico.find(r => r.mes === anoAnt && r.gsf != null);
  if (ref) { const xa = XG(ref.gsf), d = S(svg, "path", { d: `M${xa} ${yg - 6} L${xa + 5} ${yg} L${xa} ${yg + 6} L${xa - 5} ${yg} Z`, fill: "var(--ink-3)", stroke: "var(--surface)", "stroke-width": 1.2 }); Q.dica(d, `${rot(anoAnt)} · GSF oficial ${n(ref.gsf, 2)}`); }
  S(svg, "text", { x: W, y: yg + 4, "text-anchor": "end", class: "bmini-v grande" }, n(c.gsf, 2));
  const folga = c.gh_band - gv * c.gf_band;
  S(svg, "text", { x: 0, y: 232, class: "bmini-t" }, folga < 0 ? `Faltam ${n(-folga / 1000, 1)} mil MWmed para GSF ${n(gv, 2)}` : `${n(folga / 1000, 1)} mil MWmed acima de GSF ${n(gv, 2)}`);
}
function abaCenarios(el) {
  const desenhar = () => {
    const cen = UI_CEN.cen, sel = D.selecao, k15 = sel.alvos[P[0].alvo][cen].series.length, f = D.fatores, CG = D.calculo_gsf_cenarios;
    const sens = 1000 * (1 - f.perda_bruta_conexao / 100) * (1 - f.perda_conexao_cg / 100) / CG.esp[0].gf_band;
    const legTraj = `<div class="legenda-b"><span class="leg-s"><i class="faixa" style="--c:var(--ink-3)"></i>2.000 séries (P10–P90)</span><span class="leg-s"><i style="--c:${CORC[cen]}"></i>${k15} escolhidas</span><span class="leg-s"><i class="trac" style="--c:var(--ruim)"></i>${cen === "esp" ? "ECMWF" : cen === "li" ? "ECMWF P10" : "ECMWF P90"}</span><span class="leg-s"><i style="--c:var(--ink)"></i>Média das ${k15} (traço)</span></div>`;
    const legWf = `<div class="legenda-b"><span class="leg-s"><i class="barra" style="--c:var(--ink-2)"></i>Geração hidráulica (NEWAVE)</span><span class="leg-s"><i class="barra" style="--c:var(--v1)"></i>Deduções</span><span class="leg-s"><i class="barra" style="--c:var(--vd)"></i>PCH no MRE</span><span class="leg-s"><i class="barra" style="--c:${CORC[cen]}"></i>GH_band</span><span class="leg-s"><i class="barra" style="--c:var(--ink-3)"></i>GF_band</span>
      <span class="leg-s">Régua do GSF:</span>${["ls", "esp", "li"].map(k => `<span class="leg-s"><i class="bola" style="--c:${CORC[k]}"></i>${NOME_CEN[k].split(" ")[0]}</span>`).join("")}<span class="leg-s"><i class="losango" style="--c:var(--ink-3)"></i>Mesmo mês do ano anterior (oficial)</span></div>`;
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Seleção de cenários hidrológicos e PLD gatilho</h2><div class="ctl">
        <span class="seg mini" role="group" aria-label="Cenário">${Object.entries(NOME_CEN).map(([k, t]) => `<button type="button" data-cen="${k}" aria-pressed="${k === cen}">${t}</button>`).join("")}</span>
        <span class="seg mini" role="group" aria-label="Visão">${[["traj", "Trajetórias"], ["gsf", "Composição do GSF"]].map(([k, t]) => `<button type="button" data-vis="${k}" aria-pressed="${k === UI_CEN.vis}">${t}</button>`).join("")}</span></div></div>
      ${UI_CEN.vis === "traj" ? legTraj : legWf}
      <div class="cen-grade b2">${P.map(p => { const cm = UI_CEN.vis === "traj" ? p["cor_" + cen] : null;
        return `<div class="cen-mini"><div class="cen-mini-cab"><span>${rot(p.alvo)}</span><span class="fraco">M+${p.h}</span>${cm ? chip(cm) : ""}</div><div class="cen-g" data-alvo="${p.alvo}"></div></div>`; }).join("")}</div>
      ${UI_CEN.vis === "traj" ? `<p class="cartao-nota">O NEWAVE simula 2.000 futuros possíveis de chuva. Para cada mês ficam as ${k15} séries cuja trajetória de ENA, do deck até o mês, mais se parece com a referência (${cen === "esp" ? "a média do ECMWF" : cen === "li" ? "o P10 dos membros do ECMWF" : "o P90 dos membros do ECMWF"}). O GSF e o preço do mês vêm dessas mesmas séries: embaixo de cada trajetória, os pontos são o GSF e o PLD de cada série e o traço é a média usada na projeção (clique num ponto para o detalhe da série). Escalas iguais nos seis meses. O fundo da fileira do PLD mostra a bandeira que resultaria de cada preço, com o GSF médio do mês fixo; as bordas entre cores são os gatilhos. No GSF, o tracejado marca ${n(D.modelo.gsf_verde, 2)}, acima do qual a bandeira é verde para qualquer preço.</p>`
        : `<p class="cartao-nota">Da geração hidráulica simulada ao GSF, com os fatores da CCEE. Média das ${k15} séries do cenário escolhido; ANDE, perdas, PCH e garantia física são as mesmas nos três cenários. Na régua, o ponto contornado é o cenário selecionado; embaixo, a geração que falta (ou sobra) para o GSF chegar a ${n(D.modelo.gsf_verde, 2)}. Cada 1.000 MWmed a mais de geração hidráulica elevam o GSF em cerca de ${n(sens, 3)}.</p>
        ${recolhidoB("cen-tab", "Ver a tabela", tabelaGsf(cen, k15))}`}</div>`;
    if (UI_CEN.vis === "traj") {
      const enaT = [...sel.faixa.p10, ...sel.faixa.p90, ...P.flatMap(p => sel.alvos[p.alvo][cen].ena.flat())].map(v => v / 1000);
      const gsfT = P.flatMap(p => sel.alvos[p.alvo][cen].gsf), pldT = P.flatMap(p => sel.alvos[p.alvo][cen].pld), gv = D.modelo.gsf_verde;
      const E = { elo: Math.min(...enaT) * 0.95, ehi: Math.max(...enaT) * 1.03, glo: Math.min(...gsfT, gv) - 0.02, ghi: Math.max(...gsfT, gv) + 0.02, plo: Math.min(...pldT) * 0.9, phi: Math.max(...pldT) * 1.05 };
      el.querySelectorAll(".cen-g").forEach(box => miniTraj(box, P.find(p => p.alvo === box.dataset.alvo), cen, E));
    } else {
      const vmax = Math.max(...CG[cen].flatMap(c => [c.gh_ons, c.gf_band])) * 1.02;
      el.querySelectorAll(".cen-g").forEach(box => miniWf(box, P.find(p => p.alvo === box.dataset.alvo), cen, vmax));
    }
    el.querySelectorAll("[data-cen]").forEach(b => b.onclick = () => { UI_CEN.cen = b.dataset.cen; desenhar(); });
    el.querySelectorAll("[data-vis]").forEach(b => b.onclick = () => { UI_CEN.vis = b.dataset.vis; desenhar(); });
    ligarRecB(el);
  };
  desenhar();
}
function tabelaGsf(cen, k15) {
  const CG = D.calculo_gsf_cenarios[cen] || [], lin = (rotulo, f, cls) => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${rotulo}</th>${CG.map(r => `<td class="num">${f(r)}</td>`).join("")}</tr>`;
  return `<div class="tab-rola livre"><table class="tab"><thead><tr><th>MWmed · ${NOME_CEN[cen].toLowerCase()}</th>${CG.map(r => `<th class="num">${rot(r.alvo)}</th>`).join("")}</tr></thead><tbody>
    ${lin("Geração hidráulica (NEWAVE, ONS)", r => n(r.gh_ons, 0))}${lin("− ANDE e Itaipu", r => n(-r.ande, 0))}${lin("− Perdas", r => n(-r.perdas, 0))}${lin("+ PCH no MRE", r => `${sn(r.pch_mre, 0)} <span class="fraco">de ${n(r.pch, 0)}</span>`)}
    ${lin("= GH_band", r => `<b>${n(r.gh_band, 0)}</b>`, "sim-tot")}${lin("÷ GF_band", r => n(r.gf_band, 0))}${lin("= GSF", r => `<b>${n(r.gsf, 3)}</b>`, "sim-tot")}
    ${lin(`Falta para GSF ${n(D.modelo.gsf_verde, 2)}`, r => { const f = D.modelo.gsf_verde * r.gf_band - r.gh_band; return f > 0 ? n(f, 0) : `<span class="fraco">acima</span>`; })}
    ${lin("Cada 1.000 MWmed elevam o GSF em", r => `+${n(1000 / r.gf_band, 3)}`)}</tbody></table></div>
    <p class="cartao-nota">GSF = GH_band ÷ GF_band: a geração hidráulica das ${k15} séries do cenário, menos o que não entra no MRE (ANDE, Itaipu e perdas), mais a parte das PCH no MRE, dividida pela garantia física da bandeira.</p>`;
}
// seções recolhidas desta função (lembram se estavam abertas)
const ABERTO_B = {};
const recolhidoB = (id, tit, corpo, sub) => `<details class="cartao rec" data-recb="${id}"${ABERTO_B[id] ? " open" : ""}><summary><span class="rec-tit">${tit}</span><span class="rec-seta fraco">${sub || "abrir"}</span></summary><div class="rec-corpo">${corpo}</div></details>`;
const ligarRecB = el => el.querySelectorAll("details[data-recb]").forEach(d => d.addEventListener("toggle", () => { ABERTO_B[d.dataset.recb] = d.open; }));

/* ---------------- Histórico e desempenho (como "Histórico e projeção", "Adicional" e "Desempenho" do app): evolução das
 * projeções por rodada, bandeira de cada mês desde 2015, adicional na conta, e o desempenho (cartões, acerto, calibração) ---- */
const UI_HIS = { v: "cor", nr: "6", ad: "rec" };
const NIV = { "Verde": 0, "Amarela": 1, "Vermelha 1": 2, "Vermelha 2": 3 };
const chaveR = r => r.rodada || r.deck;
const quandoR = r => r.publicada ? `${dataBr(chaveR(r))} ${chaveR(r).slice(11, 16)}` : r.ecmwf ? dataBr(r.ecmwf) : rot(r.deck);
function abaHistorico(el) {
  const H = D.historico, ac = D.desempenho.acerto_por_h, ds = D.desempenho, RD = D.rodadas, real = Object.fromEntries(H.map(h => [h.mes, h.cor]));
  const mediaH = (a, i, j) => media(a.slice(i, j));
  const desenhar = () => {
    const anos = [...new Set([...H.map(h => h.mes.slice(0, 4)), ...P.map(p => p.alvo.slice(0, 4))])];
    const proj = Object.fromEntries(P.filter(p => !H.some(h => h.mes === p.alvo)).map(p => [p.alvo, p]));
    // evolução: linhas = rodadas (a mais nova em cima), colunas = meses-alvo
    const todas = [...new Set(RD.map(chaveR))].sort().reverse(), nr = UI_HIS.nr === "todas" ? todas.length : +UI_HIS.nr, decks = todas.slice(0, nr);
    const dados = RD.filter(r => decks.includes(chaveR(r))), cols = [...new Set(dados.map(r => r.alvo))].sort(), curto = cols.length > 14, V = UI_HIS.v;
    const VAR = { gsf: { fmt: v => n(v, 2), erro: v => sn(v, 2), escala: 0.15, limiar: 0.02, nome: "GSF" }, pld: { fmt: v => n(v, 0), erro: v => sn(v, 0), escala: 100, limiar: 10, nome: "PLD gatilho R$" } }[V];
    const oficialNum = m => { const h = H.find(x => x.mes === m); return h && h.gsf != null ? (V === "gsf" ? h.gsf : h.pld) : null; };
    const probDe = r => { const mm = (r.prob || "").match(new RegExp(curta(r.esp) + " (\\d+%)")); return mm ? mm[1] : ""; };
    const anterior = (i, m) => decks.slice(i + 1).map(d => dados.find(x => chaveR(x) === d && x.alvo === m)).find(Boolean);
    const linhas = decks.map((dk, i) => {
      const daR = dados.filter(r => chaveR(r) === dk), por = Object.fromEntries(daR.map(r => [r.alvo, r])), r0 = daR[0] || {}, pub = daR.some(r => r.publicada), atualR = dk === D.rodada.id;
      const antPub = todas.slice(todas.indexOf(dk) + 1).map(d => RD.find(x => chaveR(x) === d && x.publicada)).find(Boolean);
      let mud = "Backtest";
      if (pub && !antPub) mud = "1ª publicação";
      else if (pub) { const mm = []; if (r0.deck !== antPub.deck) mm.push(`DECK ${rot(r0.deck)}`); else if (r0.deck_versao !== antPub.deck_versao) mm.push("DECK republicado");
        if (r0.ecmwf !== antPub.ecmwf) mm.push(mm.length ? "ECMWF" : `ECMWF ${dataBr(r0.ecmwf).slice(0, 5)}`); if (r0.modelo !== antPub.modelo) mm.push(`modelo ${r0.modelo}`); mud = mm.join(" + ") || "Republicada"; }
      const completo = pub ? `Rodada publicada em ${dataBr(dk)} às ${dk.slice(11, 16)} · DECK ${rot(r0.deck)} (versão ${r0.deck_versao}) · ECMWF ${dataBr(r0.ecmwf)} · modelo ${r0.modelo} · ${r0.motivo}` : `Rodada reconstruída pelo backtest · DECK ${rot(r0.deck)} · ECMWF ${r0.ecmwf ? dataBr(r0.ecmwf) : "–"}`;
      const titulo = pub ? `rodada de ${dataBr(dk)} ${dk.slice(11, 16)}` : `backtest de ${r0.ecmwf ? dataBr(r0.ecmwf) : rot(dk)}`;
      const rotulo = `<th scope="row" class="ev-rot${atualR ? " atual" : pub ? "" : " recon"}" data-dica="${esc(completo)}"><b>${pub ? dataBr(dk) : r0.ecmwf ? dataBr(r0.ecmwf) : rot(dk)}</b>${pub ? ` <span class="fraco">${dk.slice(11, 16)}</span>` : ""}<small>${mud}</small></th>`;
      return `<tr>${rotulo}${cols.map(m => { const r = por[m]; if (!r) return `<td class="vazio"></td>`; const ant = anterior(i, m), it = itemRodada(r, titulo);
        if (!VAR) { const seta = ant && NIV[ant.esp] !== NIV[r.esp] ? (NIV[r.esp] > NIV[ant.esp] ? "▲" : "▼") : "", erro = r.real && r.real !== r.esp;
          return `<td class="num ev-cor${erro ? " ev-erro" : ""}${atualR && !r.real ? " ev-proj" : ""}" style="--bc:${COR[r.esp]}" ${Q.item({ ...it, dica: `${rot(m)} · ${titulo} (M+${r.h}): esperado ${r.esp}${r.prob ? " · " + r.prob : ""} · ${r.gp} · seco ${r.li} · úmido ${r.ls}${ant ? ` · rodada anterior: ${ant.esp}` : ""}${r.real ? ` · oficial: ${r.real}` : ""}` })}>${curta(r.esp)}${seta ? `<span class="ev-seta">${seta}</span>` : ""}${probDe(r) && !curto ? `<small>${probDe(r)}</small>` : ""}${erro ? `<span class="ev-x">✗</span>` : ""}</td>`; }
        const v = r[V + "_esp"], ofi = oficialNum(m); if (v == null) return `<td class="vazio"></td>`;
        const e = ofi != null ? v - ofi : null, va = ant && ant[V + "_esp"], seta = va != null && Math.abs(v - va) >= VAR.limiar ? (v > va ? "▲" : "▼") : "";
        const fundo = e != null ? `background:color-mix(in srgb, ${e >= 0 ? "var(--s1)" : "var(--v1)"} ${Math.round(Math.min(1, Math.abs(e) / VAR.escala) * 70)}%, transparent)` : "";
        return `<td class="num ev-num${atualR && ofi == null ? " ev-proj" : ""}" style="${fundo}" ${Q.item({ ...it, dica: `${rot(m)} · ${titulo} (M+${r.h}): ${VAR.nome} ${VAR.fmt(v)} · ${r.esp}${r[V + "_li"] != null ? ` · seco ${VAR.fmt(r[V + "_li"])} · úmido ${VAR.fmt(r[V + "_ls"])}` : ""}${va != null ? ` · rodada anterior ${VAR.fmt(va)}` : ""}${ofi != null ? ` · oficial ${VAR.fmt(ofi)} · erro ${VAR.erro(e)}` : ""}` })}>${VAR.fmt(v)}${seta ? `<span class="ev-seta">${seta}</span>` : ""}${e != null && !curto ? `<small>${VAR.erro(e)}</small>` : ""}</td>`; }).join("")}</tr>`;
    }).join("");
    const linOf = `<tr class="sim-tot"><th scope="row">Oficial CCEE</th>${cols.map(m => { const h = H.find(x => x.mes === m); if (!h) return `<td class="vazio"></td>`;
      return VAR ? `<td class="num forte" ${Q.item(itemOficial(h))}>${oficialNum(m) != null ? VAR.fmt(oficialNum(m)) : "—"}</td>` : `<td class="num ev-cor" style="--bc:${COR[h.cor]}" ${Q.item(itemOficial(h))}>${curta(h.cor)}</td>`; }).join("")}</tr>`;
    const tilesD = [
      [pct(ac.modelo[0]), "de acerto da cor no mês seguinte (M+1)", "band:des:m1", `Acerto da cor em M+1: ${pct(ac.modelo[0])}; repetir a bandeira atual: ${pct(ac.persistencia[0])}; teto com a chuva real: ${pct(ac.oraculo[0])}.`],
      [pct(mediaH(ac.modelo, 0, 3)), `de acerto até M+3, contra ${pct(mediaH(ac.persistencia, 0, 3))} de repetir a bandeira atual`, "band:des:m3", `Média de M+1 a M+3: modelo ${pct(mediaH(ac.modelo, 0, 3))}, repetir a bandeira ${pct(mediaH(ac.persistencia, 0, 3))}, ano anterior ${pct(mediaH(ac.ano_anterior, 0, 3))}.`],
      [pct(ds.cobertura_li_ls), "das bandeiras reais ficaram entre os cenários úmido e seco", "band:des:cob", `Em ${pct(ds.cobertura_li_ls)} dos meses do backtest, a bandeira real ficou entre os cenários úmido (P90) e seco (P10).`],
      [pct(mediaH(ac.modelo, 3, 6)), "de acerto de M+4 a M+6: use como cenário", "band:des:m46", `Média de M+4 a M+6: modelo ${pct(mediaH(ac.modelo, 3, 6))}; teto com a chuva real ${pct(mediaH(ac.oraculo, 3, 6))}. Nesse horizonte, a projeção é cenário, não previsão.`]];
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>${VAR ? (V === "gsf" ? "GSF oficial e evolução das projeções" : "PLD gatilho oficial e evolução das projeções · R$/MWh") : "Bandeiras acionadas e evolução das projeções"}</h2><div class="ctl">
          <span class="seg mini" role="group" aria-label="Variável">${[["cor", "Bandeira"], ["gsf", "GSF"], ["pld", "PLD gatilho"]].map(([k, t]) => `<button type="button" data-hv="${k}" aria-pressed="${k === V}">${t}</button>`).join("")}</span>
          <span class="seg mini" role="group" aria-label="Rodadas">${[["6", "Últimas 6 rodadas"], ["12", "Últimas 12"], ["todas", "Todas"]].map(([k, t]) => `<button type="button" data-hn="${k}" aria-pressed="${k === UI_HIS.nr}">${t}</button>`).join("")}</span></div></div>
        <div class="tab-rola"><table class="tab ev" style="--nc:${cols.length}"><thead><tr><th>Rodada</th>${cols.map(a => `<th class="num${a.endsWith("-01") ? " ano" : ""}">${rot(a)}</th>`).join("")}</tr></thead><tbody>${linOf}${linhas}</tbody></table></div>
        <p class="cartao-nota">${VAR ? `Valor do cenário de referência; embaixo, o erro (projetado − oficial). Azul: projeção acima do oficial; vermelho: abaixo; quanto mais forte, maior o erro. ▲▼ mudança de pelo menos ${VAR.fmt(VAR.limiar)} em relação à rodada anterior exibida.` : `Cada linha é uma rodada de projeção, publicada sempre que um insumo muda (deck do NEWAVE ou emissão do ECMWF), com a cor do cenário de referência e a chance dela; lendo cada coluna de baixo para cima, vê-se como a projeção do mês mudou. ▲ cor mais cara e ▼ mais barata que na rodada anterior exibida; ✗ cor diferente da oficial; tracejado, a rodada atual ainda sem a oficial.`} Abaixo da data, o insumo que mudou em relação à rodada publicada anterior (detalhes na dica). Rodadas de backtest foram reconstruídas só com a informação disponível em cada data. Clique numa célula para o detalhe.</p></div>
      <div class="bdes"><div class="cartao"><div class="cartao-cab"><h2>Bandeira de cada mês desde ${anos[0]}</h2><span class="fraco">tracejado = projeção da rodada (cor mais provável)</span></div>
        <div class="bfaixa">${anos.map(y => `<div class="bano"><span>${y}</span>${Array.from({ length: 12 }, (_, i) => { const m = `${y}-${String(i + 1).padStart(2, "0")}`, h = H.find(x => x.mes === m), p = proj[m];
          if (h) return `<i ${Q.item(itemOficial(h))} style="--bc:${COR[h.cor] || "var(--ink-4)"}" data-dica="${esc(`${rot(m)}: ${h.cor} · adicional R$ ${n(h.adicional / 10, 3)}/100 kWh${h.gsf != null ? ` · GSF ${n(h.gsf, 2)} · PLD ${n(h.pld, 0)}` : ""}`)}">${h.cor === "Verde" ? "" : h.cor === "Escassez hídrica" ? "E" : h.cor[0] + (h.cor.match(/\d/) || [""])[0]}</i>`;
          if (p) { const t = topo(p); return `<i class="proj" ${Q.item(itemMes(p))} style="--bc:${COR[t]}" data-dica="${esc(`${rot(m)} (M+${p.h}): ${t} ${pct(p.prob[t])}`)}">${curta(t)}</i>`; }
          return `<i class="vazio"></i>`; }).join("")}</div>`).join("")}</div>
        <div class="legenda-b">${ORD.map(chip).join("")}${chip("Escassez hídrica")}<span class="bchip"><i style="background:transparent;outline:1.5px dashed var(--ink-3);outline-offset:-1px"></i>Projeção</span></div></div>
        <div class="cartao"><div class="cartao-cab"><h2>Acerto da cor por horizonte</h2><span class="fraco">${ds.n_previsoes} previsões</span></div><div id="g-ac-l"></div></div></div>
      <div class="bdes"><div class="cartao"><div class="cartao-cab"><h2>Adicional tarifário na conta de energia · R$ por 100 kWh</h2><div class="ctl"><span class="seg mini" role="group" aria-label="Período">${[["rec", "Últimos 24 meses + projeção"], ["todo", "Desde 2015"]].map(([k, t]) => `<button type="button" data-had="${k}" aria-pressed="${k === UI_HIS.ad}">${t}</button>`).join("")}</span></div></div>
        <div id="g-adic"></div>
        <p class="cartao-nota">Barras: o adicional da bandeira oficial. Na projeção, a linha tracejada é o adicional esperado pela chance de cada cor e a faixa vai do adicional no cenário úmido ao do seco, com os valores vigentes: amarela R$ ${n(D.adicional_vigente.Amarela / 10, 3)}, vermelha 1 R$ ${n(D.adicional_vigente["Vermelha 1"] / 10, 3)}, vermelha 2 R$ ${n(D.adicional_vigente["Vermelha 2"] / 10, 3)}.</p></div>
        <div class="cartao"><div class="cartao-cab"><h2>Calibração das probabilidades</h2><span class="fraco">prevista × observada</span></div><div id="g-cal-l"></div>
          <p class="cartao-nota">Cada ponto junta as previsões com chance parecida para uma cor: no eixo, a chance média prevista; na altura, quantas vezes a cor veio. Na diagonal, a chance prevista acontece na mesma proporção. Tamanho do ponto e "n": quantos casos; ponto pequeno pesa pouco.</p></div></div>
      <div class="resposta quatro enxuta">${tilesD.map(([v, d, id, res]) => `<div class="resp-it" ${Q.item({ id, titulo: "Desempenho das Bandeiras", valor: v, resumo: `<p>${res}</p><p>Backtest com ${ds.n_decks} decks (${rot(ds.periodo[0])} a ${rot(ds.periodo[1])}) e ${ds.n_previsoes} previsões.</p>`, origem: origem() })}><span class="resp-val">${v}</span><span class="resp-sub">${d}</span></div>`).join("")}</div>
      <div class="bdes"><div class="cartao"><div class="cartao-cab"><h2>Taxa de acerto por horizonte de projeção</h2></div>
          <div class="legenda-b"><span class="leg-s"><i class="barra" style="--c:var(--s1)"></i>Modelo</span><span class="leg-s"><i class="barra" style="--c:var(--ink-3)"></i>Mesmo mês do ano anterior</span><span class="leg-s"><i class="barra" style="--c:var(--line)"></i>Repetir a bandeira atual</span><span class="leg-s"><i class="trac" style="--c:var(--ink)"></i>Teto (chuva real)</span></div><div id="g-ac"></div></div>
        <div class="cartao"><div class="cartao-cab"><h2>Calibração das probabilidades</h2></div><div id="g-cal"></div>
          <p class="cartao-nota">Quando o modelo diz X%, a cor acontece em quantos % dos casos? Na diagonal, perfeito. Tamanho do ponto: número de casos.</p></div></div>
      <p class="cartao-nota">Backtest com ${ds.n_decks} decks (${rot(ds.periodo[0])} a ${rot(ds.periodo[1])}) e ${ds.n_previsoes} previsões, feitas só com a informação disponível na data de cada deck.</p>`;
    el.querySelectorAll(".resposta.enxuta .resp-sub").forEach(x => { x.dataset.dica = x.textContent.trim(); });
    // acerto (linhas) com a altura que sobra no cartão, para acompanhar o da bandeira de cada mês ao lado
    const pc = v => n(v, 0) + "%";
    const acL = hh => Q.grafico(el.querySelector("#g-ac-l"), { xs: ac.modelo.map((_, i) => `M+${i + 1}`), rotX: String, rotSempre: () => true, h: hh, series: [
      { nome: "Teto (chuva real)", cor: "var(--ink-4)", v: ac.oraculo.map(v => v * 100), tracejado: true, fmt: pc }, { nome: "Modelo", cor: "var(--s1)", v: ac.modelo.map(v => v * 100), pontos: true, fmt: pc },
      { nome: "Repetir a bandeira", cor: "var(--s3)", v: ac.persistencia.map(v => v * 100), fmt: pc }, { nome: "Ano anterior", cor: "var(--s4)", v: ac.ano_anterior.map(v => v * 100), fmt: pc }], y0: 0, y1: 100, casas: 0, fmtY: pc,
      depois: ({ svg, S, x, y }) => ac.modelo.forEach((v, k) => S(svg, "text", { x: x(k), y: y(v * 100) - 8, "text-anchor": "middle", class: "g-val", style: "fill:var(--s1)" }, pc(v * 100))) });
    acL(230);
    { const Rc = el.querySelector("#g-ac-l").closest(".cartao"), Lc = Rc.previousElementSibling;
      if (Lc && Lc.offsetTop === Rc.offsetTop) { Rc.style.alignSelf = "start"; const folga = Lc.offsetHeight - Rc.offsetHeight; Rc.style.alignSelf = ""; if (folga > 8) acL(230 + folga - 4); } }
    desenharAdic(el.querySelector("#g-adic"));
    // calibração (linha, como antes da auditoria): bolha do tamanho da amostra com o n escrito; dica com prevista, observada, casos e diferença
    { const C = ds.confiabilidade || [], nmax = Math.max(...C.map(c => c.n)), xsC = C.map(c => c.prevista), cal = hh => Q.grafico(el.querySelector("#g-cal-l"), { xs: xsC, rotX: v => pct(v), rotSempre: () => true, h: hh, y0: 0, y1: 100,
        rotDica: v => `Chance prevista ≈ ${pct(v)}`,
        series: [{ nome: "Calibração perfeita", cor: "var(--ink-4)", v: C.map(c => c.prevista * 100), tracejado: true, fmt: v => `${n(v, 0)}%` },
          { nome: "Aconteceu", cor: "var(--s1)", v: C.map(c => c.observada * 100), larg: 1.4, fmt: v => `${n(v, 0)}%` },
          { nome: "Casos", cor: "var(--ink-3)", v: C.map(c => c.n), semLegenda: true, naDica: true, semEscala: true, opac: 0, fmt: v => `${n(v, 0)} ${v === 1 ? "caso" : "casos"}` },
          { nome: "Diferença", cor: "var(--ink-3)", v: C.map(c => (c.observada - c.prevista) * 100), semLegenda: true, naDica: true, semEscala: true, opac: 0, fmt: v => `${sn(v, 0)} p.p.` }], casas: 0, fmtY: v => n(v, 0) + "%",
        depois: ({ svg, S, x, y }) => C.forEach((c, k) => { const r = 4 + 10 * Math.sqrt(c.n / nmax);
          S(svg, "circle", { cx: x(k), cy: y(c.observada * 100), r, fill: "var(--s1)", opacity: 0.35, stroke: "var(--s1)", "stroke-width": 1.2 });
          S(svg, "text", { x: x(k) + r + 3, y: y(c.observada * 100) + 3.5, class: "g-val", style: "fill:var(--ink-2)" }, `n ${c.n}`); }) });
      cal(220);
      const Rc = el.querySelector("#g-cal-l").closest(".cartao"), Lc = Rc.previousElementSibling;
      if (Lc && Lc.offsetTop === Rc.offsetTop) { Rc.style.alignSelf = "start"; const folga = Lc.offsetHeight - Rc.offsetHeight; Rc.style.alignSelf = ""; if (folga > 8) cal(220 + folga - 4); } } desenharAcerto(el.querySelector("#g-ac")); desenharCal(el.querySelector("#g-cal"));
    el.querySelectorAll("[data-hv]").forEach(b => b.onclick = () => { UI_HIS.v = b.dataset.hv; desenhar(); });
    el.querySelectorAll("[data-hn]").forEach(b => b.onclick = () => { UI_HIS.nr = b.dataset.hn; desenhar(); });
    el.querySelectorAll("[data-had]").forEach(b => b.onclick = () => { UI_HIS.ad = b.dataset.had; desenhar(); });
  };
  // adicional: oficial em degraus, depois a projeção (esperado tracejado e faixa úmido–seco)
  function desenharAdic(box) {
    const fut = P.filter(p => !H.some(h => h.mes === p.alvo)), todo = [...H.map(h => ({ mes: h.mes, v: h.adicional / 10, cor: h.cor })), ...fut.map(p => ({ mes: p.alvo, v: p.adicional / 10, cor: p.cor_esp, lo: D.adicional_vigente[p.cor_ls] / 10 || 0, hi: D.adicional_vigente[p.cor_li] / 10 || 0, proj: true }))];
    const nR = todo.filter(s => !s.proj).length, serie = UI_HIS.ad === "rec" ? todo.slice(Math.max(0, nR - 24)) : todo, xs = serie.map(s => s.mes), i0 = serie.findIndex(s => s.proj);
    const ult = i0 > 0 ? i0 - 1 : serie.length - 1;
    Q.grafico(box, { xs, rotX: (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : UI_HIS.ad === "rec" && +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", rotDica: rot, rotSempre: m => +m.slice(5, 7) === 1, h: 190, larguraRot: 30,
      series: [{ nome: "Oficial", cor: "var(--am)", tipo: "barra", v: serie.map(s => s.proj ? null : s.v), fmt: v => `R$ ${n(v, 3)}` },
        { nome: "Faixa úmido–seco", cor: "var(--am)", tipo: "faixa", lo: serie.map(s => s.proj ? s.lo : null), hi: serie.map(s => s.proj ? s.hi : null), opac: 0.18, fmt: v => `R$ ${n(v, 3)}` },
        { nome: "Esperado", cor: "var(--ink)", v: serie.map(s => s.proj ? s.v : null), pontos: true, tracejado: true, fmt: v => `R$ ${n(v, 3)}` }], casas: 3, fmtY: v => n(v, 1),
      depois: ({ svg, S, x, bw, m, h }) => { if (i0 < 0) return; const xx = x(ult) + bw / 2; S(svg, "line", { x1: xx, x2: xx, y1: m.t, y2: h - m.b, stroke: "var(--ink-3)", "stroke-dasharray": "2 3" }); S(svg, "text", { x: xx + 4, y: m.t + 9, class: "g-rev-s" }, "projeção"); } });
  }
  // acerto por horizonte: barras agrupadas (modelo, ano anterior, repetir) e o teto tracejado
  function desenharAcerto(box) {
    const S = Q.S, w = 440, h = 240, m = { l: 38, r: 6, t: 18, b: 24 };
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="bsvg" role="img" aria-label="Acerto por horizonte"></svg>`; const svg = box.firstElementChild;
    const y = v => m.t + (h - m.t - m.b) * (1 - v), gw = (w - m.l - m.r) / 6;
    [0, 0.25, 0.5, 0.75, 1].forEach(t => { S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), class: "g-grade" }); S(svg, "text", { x: m.l - 5, y: y(t) + 3, "text-anchor": "end", class: "g-eixo" }, pct(t)); });
    const S3 = [["modelo", "var(--s1)", "Modelo"], ["ano_anterior", "var(--ink-3)", "Mesmo mês do ano anterior"], ["persistencia", "var(--line)", "Repetir a bandeira atual"]];
    for (let i = 0; i < 6; i++) {
      const bw = Math.min(18, (gw - 16) / 3);
      S3.forEach(([k, cor, nome], j) => { const x0 = m.l + i * gw + (gw - bw * 3 - 4) / 2 + j * (bw + 2), v = ac[k][i];
        const r = S(svg, "rect", { x: x0, y: y(v), width: bw, height: y(0) - y(v), fill: cor, rx: 2 });
        if (j === 0) S(svg, "text", { x: x0 + bw / 2, y: y(v) - 4, "text-anchor": "middle", class: "g-val" }, pct(v));
        Q.dica(r, `M+${i + 1} · ${nome}: ${pct(v)}<br>teto (chuva real): ${pct(ac.oraculo[i])}`); });
      S(svg, "line", { x1: m.l + i * gw + 6, x2: m.l + (i + 1) * gw - 6, y1: y(ac.oraculo[i]), y2: y(ac.oraculo[i]), stroke: "var(--ink)", "stroke-width": 1.6, "stroke-dasharray": "4 3" });
      S(svg, "text", { x: m.l + i * gw + gw / 2, y: h - 6, "text-anchor": "middle", class: "g-eixo" }, "M+" + (i + 1));
    }
  }
  // calibração: bolhas do tamanho da amostra, eixos lineares 0–100%
  function desenharCal(box) {
    const S = Q.S, w = 440, h = 240, m = { l: 40, r: 12, t: 10, b: 30 }, C = ds.confiabilidade || [];
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="bsvg" role="img" aria-label="Probabilidade prevista por frequência observada"></svg>`; const svg = box.firstElementChild;
    const x = v => m.l + v * (w - m.l - m.r), y = v => m.t + (1 - v) * (h - m.t - m.b);
    [0, 0.25, 0.5, 0.75, 1].forEach(t => { S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), class: "g-grade" }); S(svg, "text", { x: m.l - 5, y: y(t) + 3, "text-anchor": "end", class: "g-eixo" }, pct(t)); S(svg, "text", { x: x(t), y: h - 14, "text-anchor": "middle", class: "g-eixo" }, pct(t)); });
    S(svg, "line", { x1: x(0), y1: y(0), x2: x(1), y2: y(1), stroke: "var(--ink-3)", "stroke-dasharray": "4 3" });
    const nmax = Math.max(...C.map(c => c.n));
    C.forEach(c => { const ci = S(svg, "circle", { cx: x(c.prevista), cy: y(c.observada), r: 4 + 9 * Math.sqrt(c.n / nmax), fill: "var(--s1)", opacity: 0.75, stroke: "var(--surface)", "stroke-width": 1.5 });
      Q.dica(ci, `Chance dada ≈ ${pct(c.prevista)}<br>aconteceu em ${pct(c.observada)} · ${c.n} casos`); });
    S(svg, "text", { x: w - m.r, y: h - 1, "text-anchor": "end", class: "g-eixo" }, "chance dada →");
  }
  desenhar();
}
// uma célula da evolução (rodada × mês) no inspetor
function itemRodada(r, titulo) {
  return { id: `band:rod:${chaveR(r)}:${r.alvo}`, titulo: `${rot(r.alvo)} na ${titulo}`, rota: "#band/historico", valor: `${chip(r.esp)}${r.prob ? ` <span class="velho-v">${esc(r.prob)}</span>` : ""}`,
    chaves: [{ r: "Esperado", v: chip(r.esp), forte: true }, { r: "GSF · PLD", v: esc(r.gp || "—") }, { r: "Seco (P10)", v: chip(r.li), d: r.gsf_li != null ? `GSF ${n(r.gsf_li, 2)} · R$ ${n(r.pld_li, 0)}` : "" }, { r: "Úmido (P90)", v: chip(r.ls), d: r.gsf_ls != null ? `GSF ${n(r.gsf_ls, 2)} · R$ ${n(r.pld_ls, 0)}` : "" }, { r: "Horizonte", v: `M+${r.h}` }, { r: "Oficial", v: r.real ? chip(r.real) : "ainda não" }],
    resumo: `<p>Projeção de ${rot(r.alvo)} na ${titulo} (M+${r.h}): ${esc(r.esp)}${r.prob ? ` (${esc(r.prob)})` : ""}, ${esc(r.gp || "")}.${r.real ? ` Oficial: ${esc(r.real)}${r.real === r.esp ? ", acertou" : ", errou"}.` : ""} Deck ${rot(r.deck)}${r.ecmwf ? `, ECMWF de ${dataBr(r.ecmwf)}` : ""}.</p>`,
    origem: origem() };
}

/* ---------------- Projeção (topo do app): cartões, chance de cada cor com os cenários, fundamentos (ENA, GSF, PLD
 * gatilho) e o ábaco regulatório ---------------- */
function abaProjecao(el) {
  const a = atual(), t = topo(a), ac = D.desempenho.acerto_por_h, R = D.insumos.realizado, Pj = D.insumos.projetado;
  const xs = [...R.map(r => r.mes), ...Pj.map(r => r.mes)], iDeck = R.length - 1;
  const velho = P[0].alvo < M0(), ORD_R = [...ORD].reverse();
  const celP = (p, c) => { const v = p.prob[c], forte = v >= 0.5 && c !== "Amarela";
    return `<td class="num bcel${p.alvo < M0() ? " passado" : ""}" style="background:color-mix(in srgb, ${COR[c]} ${Math.round(v * 100)}%, var(--sunken));${forte ? "color:oklch(0.99 0 0);" : ""}" data-dica="${esc(`${rot(p.alvo)} · ${c}: ${pct(v)} · GSF ${n(p.gsf_esp, 2)} · PLD R$ ${n(p.pld_esp, 0)}`)}">${v >= 0.005 ? pct(v) : "·"}</td>`; };
  const cenL = k => `<tr><th scope="row">${k === "li" ? "Seco (P10)" : "Úmido (P90)"}<small>GSF · PLD (R$/MWh)</small></th>${P.map(p => `<td class="num bcen"><span class="bcen-c" style="--bc:${COR[p["cor_" + k]]}" data-dica="${esc(`${rot(p.alvo)} · ${k === "li" ? "seco" : "úmido"}: ${p["cor_" + k]}`)}">${curta(p["cor_" + k])}</span><small>${n(p["gsf_" + k], 2)} · R$ ${n(p["pld_" + k], 0)}</small></td>`).join("")}</tr>`;
  el.innerHTML = `${velho ? `<p class="aviso-faixa">${Q.ausente("rodada nova não publicada")} A rodada é de ${dataBr(D.rodada.publicada_em.slice(0, 10))}: o horizonte começa em ${rot(P[0].alvo)}, que já passou. Os meses passados aparecem em cinza.</p>` : ""}
    <div class="cartao"><div class="cartao-cab"><h2>Chance de cada cor · cenário de referência</h2><span class="fraco">${rot(P[0].alvo)} a ${rot(P[P.length - 1].alvo)}</span></div>
      <div class="tab-rola livre"><table class="tab bgrade"><thead><tr><th></th>${P.map(p => `<th class="num bmes${p.alvo < M0() ? " passado" : ""}" ${Q.item(itemMes(p))}><b>${rot(p.alvo)}</b><small>M+${p.h}${p.anunciada ? ` · <span class="bof">oficial ${curta(p.anunciada)}${p.anunciada === p.cor_esp ? " ✓" : ""}</span>` : ""}</small></th>`).join("")}</tr></thead>
      <tbody>${ORD_R.map(c => `<tr><th scope="row">${chip(c)}</th>${P.map(p => celP(p, c)).join("")}</tr>`).join("")}
        <tr class="bval"><th scope="row"><small>GSF · PLD (R$/MWh)</small></th>${P.map(p => `<td class="num">${n(p.gsf_esp, 2)} · R$ ${n(p.pld_esp, 0)}</td>`).join("")}</tr>
        <tr class="sep"><td colspan="${P.length + 1}">Cenários alternativos de chuva · cor projetada</td></tr>
        ${cenL("li")}${cenL("ls")}</tbody></table></div>
      <p class="cartao-nota">Quanto mais forte a cor, maior a chance. GSF e PLD gatilho são médias das ${D.modelo.k} séries de cada cenário; com GSF acima de ${n(D.modelo.gsf_verde, 2)}, a bandeira é verde para qualquer preço. Seco e úmido: P10 e P90 dos membros do ECMWF. Clique num mês para o detalhe.</p></div>
    <div class="cartao"><div class="cartao-cab"><h2>Fundamentos: hidrologia, geração e preço</h2><span class="fraco">oficial (PMO/CCEE) · esperado · faixa seco–úmido</span></div>
      <div class="grade3"><div><h3 class="pf-h3">ENA do SIN · mil MWmed</h3><div id="g-ena"></div><p class="cartao-nota">Água que chega aos reservatórios. Tracejado: média histórica (MLT).</p></div>
        <div><h3 class="pf-h3">GSF</h3><div id="g-gsf"></div><p class="cartao-nota">Acima de ${n(D.modelo.gsf_verde, 2)} (tracejado), a bandeira é verde qualquer que seja o preço.</p></div>
        <div><h3 class="pf-h3">PLD gatilho · R$/MWh</h3><div id="g-pld"></div><p class="cartao-nota">Tracejado: PLD mínimo do ano.</p></div></div>
      <p class="cartao-nota">A cor depende de dois números: o GSF, quanto as hidrelétricas geram frente à garantia física, e o PLD gatilho, o preço da energia. Ambos seguem a chuva. Linha preta: oficial; azul: cenário esperado; faixa: do seco (P10) ao úmido (P90); a linha vertical marca o deck. A mira é compartilhada entre os três.</p></div>
    <div class="cartao"><div class="cartao-cab"><h2>Posicionamento no ábaco regulatório</h2><span class="fraco">GSF × PLD gatilho · clique num mês para o detalhe</span></div>
      <div class="legenda-b"><span class="leg-s"><i class="bola" style="--c:var(--s1)"></i>Esperado</span><span class="leg-s"><i class="bola-l">S</i>Seco (P10)</span><span class="leg-s"><i class="bola-l">U</i>Úmido (P90)</span><span class="leg-s"><i class="trac" style="--c:var(--ink-3)"></i>Mesmo mês nos três cenários</span></div>
      <div id="g-abaco"></div>
      <p class="cartao-nota">A cor é dada por X = PLD × (1 − GSF), limites do Anexo I da REH 3.306/2024 (verde até ${n(D.limites_x.Verde, 2)}, amarela até ${n(D.limites_x.Amarela, 2)}, vermelha 1 até ${n(D.limites_x["Vermelha 1"], 2)}). Cada faixa colorida é uma cor. Os pontos azuis são os meses projetados (esperado), ligados aos cenários seco (S) e úmido (U) do mesmo mês.</p></div>
    <p class="cartao-nota"><b>Projeção estatística, não é anúncio oficial.</b> A bandeira de cada mês é definida pela ANEEL por volta do dia 25 do mês anterior. Fontes: deck do NEWAVE da CCEE (${rot(D.deck)}), previsão sazonal do ECMWF SEAS5 (emissão ${dataBr(D.rodada.insumos.ecmwf_emissao)}), histórico de bandeiras da ANEEL, boletins InfoBandeira da CCEE e REH ANEEL 3.306/2024. Adicionais vigentes: amarela R$ ${n(D.adicional_vigente.Amarela / 10, 3)}, vermelha 1 R$ ${n(D.adicional_vigente["Vermelha 1"] / 10, 3)} e vermelha 2 R$ ${n(D.adicional_vigente["Vermelha 2"] / 10, 3)} por 100 kWh.</p>`;
  const vals = (k, src) => xs.map(m => { const r = src.find(x => x.mes === m); return r && r[k] != null ? r[k] : null; });
  const ligaDeck = (k, esc = 1) => xs.map((m, i) => i === iDeck ? R[iDeck][k] / esc : null);   // o esperado começa no último oficial
  const deck = ({ svg, S, x, m, h }) => { const xx = x(iDeck); S(svg, "line", { x1: xx, x2: xx, y1: m.t, y2: h - m.b, stroke: "var(--ink-3)", "stroke-dasharray": "2 3" }); S(svg, "text", { x: xx + 3, y: m.t + 9, class: "g-rev-s" }, "deck"); };
  const rotM = (m, i) => +m.slice(5, 7) === 1 || +m.slice(5, 7) === 7 ? rot(m) : "";
  const junta = (a, b) => a.map((v, i) => v ?? b[i]);
  Q.grafico(el.querySelector("#g-ena"), { xs, rotX: rotM, rotDica: rot, h: 210, larguraRot: 24, eixo: "band-meses", depois: deck, series: [
    { nome: "Faixa seco–úmido", cor: "var(--s1)", tipo: "faixa", lo: junta(vals("ena_li", Pj), ligaDeck("ena")).map(v => v && v / 1000), hi: junta(vals("ena_ls", Pj), ligaDeck("ena")).map(v => v && v / 1000) },
    { nome: "MLT", cor: "var(--ink-3)", v: xs.map(m => { const r = R.find(x => x.mes === m) || Pj.find(x => x.mes === m); return r ? r.mlt / 1000 : null; }), tracejado: true, larg: 1 },
    { nome: "Oficial", cor: "var(--ink)", v: vals("ena", R).map(v => v && v / 1000) },
    { nome: "Esperado", cor: "var(--s1)", v: junta(vals("ena_esp", Pj), ligaDeck("ena")).map(v => v && v / 1000) }], casas: 1, fmtY: v => n(v, 0) });
  Q.grafico(el.querySelector("#g-gsf"), { xs, rotX: rotM, rotDica: rot, h: 210, eixo: "band-meses", depois: deck, series: [
    { nome: "Faixa seco–úmido", cor: "var(--s1)", tipo: "faixa", lo: junta(vals("gsf_li", Pj), ligaDeck("gsf")), hi: junta(vals("gsf_ls", Pj), ligaDeck("gsf")) },
    { nome: "Oficial", cor: "var(--ink)", v: vals("gsf", R) }, { nome: "Esperado", cor: "var(--s1)", v: junta(vals("gsf_esp", Pj), ligaDeck("gsf")) }], refs: [{ v: D.modelo.gsf_verde, nome: n(D.modelo.gsf_verde, 2) }], casas: 2, fmtY: v => n(v, 1) });
  Q.grafico(el.querySelector("#g-pld"), { xs, rotX: rotM, rotDica: rot, h: 210, eixo: "band-meses", y0: 0, depois: deck, series: [
    { nome: "Faixa seco–úmido", cor: "var(--s1)", tipo: "faixa", lo: junta(vals("pld_ls", Pj), ligaDeck("pld")), hi: junta(vals("pld_li", Pj), ligaDeck("pld")) },
    { nome: "Oficial", cor: "var(--ink)", v: vals("pld", R) }, { nome: "Esperado", cor: "var(--s1)", v: junta(vals("pld_esp", Pj), ligaDeck("pld")) }], refs: [{ v: D.pld_min, nome: "PLD mínimo" }], casas: 0, fmtY: v => n(v, 0) });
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
  frescor: () => `<span class="fr-lbl">Rodada</span>${frHtml()}${Q.premissas({ id: "band", funcao: "Bandeiras", itens: [
    { r: "Deck NEWAVE", v: rot(D.deck), d: `versão ${D.rodada.insumos.deck_versao}` }, { r: "ECMWF emissão", v: dataBr(D.rodada.insumos.ecmwf_emissao), d: "previsão sazonal SEAS5" },
    { r: "Modelo", v: esc(D.modelo.versao), d: `${D.modelo.k} séries do NEWAVE por mês` }, { r: "Rodada", v: dh(D.rodada.publicada_em), d: esc(D.rodada.motivo) }], origem: origem() })}`,
  abas: [{ id: "projecao", nome: "Projeção", montar: abaProjecao, chaves: ["chance", "cor", "abaco"] }, { id: "cenarios", nome: "Cenários", montar: abaCenarios, chaves: ["seco", "umido", "series", "newave", "composicao"] }, { id: "historico", nome: "Histórico e desempenho", montar: abaHistorico, chaves: ["acerto", "desempenho"] },
    { id: "metodologia", nome: "Metodologia", montar: el => Q.documento(el, { arquivo: "metodologia/forecast_bandeiras.html" }), chaves: ["metodologia", "regra", "glossario"] }],
  widgets, alertas, comandos,
});
})();
