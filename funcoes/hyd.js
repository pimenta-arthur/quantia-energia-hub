/* funcoes/hyd.js · Hidrologia (Hydro Inflow Similarity) · variante 14
 * Dados reais de dados/hydro_inflow_similarity/produto.json: ENA observada em % da MLT, previsão
 * do modelo-v1 (persistência ajustada) com faixa p10–p90 até M+12 e, quando existe, a atualização com o mês em curso
 * (h = 0). Nenhuma conta no navegador, como no app. Abas: ENA (com similares, recorte do SE e bacias) · Similares e El Niño ·
 * Clima (14 índices, CPC, fichas; clima.json carrega na aba) · Desempenho e rodadas. Referência: index.html e clima.html do app. */
(function () {
"use strict";
const { n, sn, esc, rot, dataBr, dh, somaMes, hojeIso } = Q.u;
let P = null, X = {};
const SUBS = [["SE", "SE"], ["S", "S"], ["NE", "NE"], ["N", "N"]];
const NOME = { SE: "Sudeste/Centro-Oeste", S: "Sul", NE: "Nordeste", N: "Norte", "SE-sul": "SE-sul", "SE-resto": "SE-resto" };
const prev = nome => X.PREV.filter(p => p.nome === nome).sort((a, b) => (a.alvo < b.alvo ? -1 : 1));
const emCurso = nome => prev(nome)[0];
const obs = nome => X.O.meses.map((m, i) => ({ mes: m, v: X.O.pct[nome][i], parcial: X.O.parcial[i] }));
const quando = () => ({ data: X.A ? X.A.ate : X.R.registrada_em, prazo: 7, rotulo: X.A ? `ENA observada até` : "Rodada mensal" });
const frHtml = () => { const q = quando(); return Q.frescor(q.data, q.prazo, q.rotulo).html; };
const origem = () => `<h4>De onde vem</h4><p>Hydro Inflow Similarity do app (<code>dados/hydro_inflow_similarity/produto.json</code>): rodada de ${rot(X.R.emissao)} (${esc(X.R.versao)}, registrada em ${dh(X.R.registrada_em)}), ENA do ONS até ${rot(X.I.ultimo_mes_ena)}${X.A ? `; atualização com ${X.A.dias} dias de ${rot(X.A.mes)} (até ${dataBr(X.A.ate)})` : ""}.</p>
  <h4>Conta</h4><p>Nenhuma no navegador: o modelo-v1 (persistência ajustada, o clima não entra no número) roda no Python; a página só escolhe a atualização com o mês em curso quando ela existe. Faixa = p10–p90.</p>`;

const simDe = (k, mm) => ((P.similares.por_nome || {})[k] || []).find(q => q.alvo === mm);
const mltDe = (k, mm) => P.mlt_sub[k] ? P.mlt_sub[k][+mm.slice(5, 7) - 1] : null;
const obsDe = (k, mm) => { const io = X.O.meses.indexOf(mm); return io >= 0 && X.O.pct[k] && X.O.pct[k][io] != null ? { v: X.O.pct[k][io], parcial: X.O.parcial[io] } : null; };
const rodadaDe = (k, mm) => X.R.previsoes.find(q => q.nome === k && q.alvo === mm);
const TODOS = ["SE", "SE-sul", "SE-resto", "S", "NE", "N"];
const mw = (pc, k, mm) => mltDe(k, mm) != null && pc != null ? n(pc / 100 * mltDe(k, mm), 0) : "—";
function itemMesHyd(k, mm) {
  const p = prev(k).find(q => q.alvo === mm); if (!p) return null;
  const o = obsDe(k, mm), ps = simDe(k, mm), pr = rodadaDe(k, mm), M = mltDe(k, mm), L = prev(k), emc = X.A && p.h === 0;
  const anosSim = ps ? Object.entries(ps.anos).sort((a, b) => b[1] - a[1]) : [];
  return { id: `hyd:mes:${k}:${mm}`, titulo: `ENA ${NOME[k]} · ${rot(mm)}${emc ? ` (${X.A.dias} dias)` : ""}`, rota: "#hyd/ena",
    dica: `${NOME[k]} ${rot(mm)}: ${n(p.media, 1)}% da MLT (${n(p.p10, 0)}–${n(p.p90, 0)})`,
    valor: `<span class="velho-v">${n(p.media, 0)}%</span> <span class="stat-un">da MLT · ${mw(p.media, k, mm)} MWmed</span>`, quando: frHtml(),
    chaves: [{ r: "Modelo-v1 · média", v: `${n(p.media, 1)}%`, d: `${mw(p.media, k, mm)} MWmed`, forte: true }, { r: "p10 · p50 · p90", v: `${n(p.p10, 0)} · ${n(p.p50, 0)} · ${n(p.p90, 0)}` }, { r: "Anomalia", v: `${sn(p.anomalia_gw, 2)}`, d: "GWmed sobre a MLT" },
      { r: "MLT do mês", v: M != null ? n(M, 0) : "—", d: "MWmed" }, ...(o ? [{ r: `Realizado${o.parcial ? " (parcial)" : ""}`, v: `${n(o.v, 1)}%`, d: `${mw(o.v, k, mm)} MWmed` }] : []), ...(ps ? [{ r: "Anos similares · média", v: `${n(ps.media, 1)}%`, d: `${n(ps.minimo, 0)}–${n(ps.maximo, 0)}` }] : [])],
    resumo: `<p>${NOME[k]} em ${rot(mm)}: <b>${n(p.media, 1)}% da MLT</b> (${mw(p.media, k, mm)} MWmed), faixa ${n(p.p10, 0)}–${n(p.p90, 0)}%, ${sn(p.anomalia_gw, 1)} GWmed sobre a MLT.${pr && X.A && pr !== p ? ` A rodada de ${rot(X.R.emissao)} dava ${n(pr.media, 1)}% (${n(pr.p10, 0)}–${n(pr.p90, 0)}).` : ""}</p>${emc ? `<p>Mês em curso: estimado pelos ${X.A.dias} dias observados até ${dataBr(X.A.ate)}, corrigidos pelo padrão do mesmo mês nos anos anteriores.</p>` : ""}`,
    grafico: el => graf(el, k, 140, null),
    secoes: () => [
      ...(anosSim.length ? [{ titulo: "Cada ano similar, sobre o normal de hoje", tabela: { colunas: ["Ano", "% MLT", "MWmed"], casas: 0, linhas: anosSim.map(([a, v]) => [a, { v, c: 0, sub: v === anosSim[0][1] ? "mais úmido" : v === anosSim[anosSim.length - 1][1] ? "mais seco" : "" }, { h: mw(v, k, mm) }]), total: ["Média", ps.media, { h: mw(ps.media, k, mm) }] },
        nota: "A recomposição pelos anos similares é um cenário ao lado, não a previsão: o número é o modelo-v1 (persistência ajustada)." }] : []),
      { titulo: `Todos os subsistemas em ${rot(mm)}`, tabela: { colunas: ["", "Real.", "Modelo", "p10–p90", "Sim."], casas: 0,
          linhas: TODOS.map(z => { const q = prev(z).find(x => x.alvo === mm), oz = obsDe(z, mm), sz = simDe(z, mm); return q ? [{ h: `${z === k ? "<b>" : ""}${z === "SE" ? "SE/CO" : z}${z === k ? "</b>" : ""}` }, oz ? { v: oz.v, c: 0, sub: oz.parcial ? "parcial" : "" } : null, q.media, { h: `${n(q.p10, 0)}–${n(q.p90, 0)}` }, sz ? sz.media : null] : null; }).filter(Boolean) }, nota: "% da MLT." },
      { titulo: `${NOME[k]} · mês a mês`, tabela: { colunas: ["Mês", "MLT", "Real.", "Modelo", "p10–p90", "Sim."], casas: 0,
          linhas: L.map(q => { const oz = obsDe(k, q.alvo), sz = simDe(k, q.alvo); return [{ h: rot(q.alvo), cls: q.alvo === mm ? "forte" : "" }, mltDe(k, q.alvo), oz ? { v: oz.v, c: 0, sub: oz.parcial ? "parcial" : "" } : null, q.media, { h: `${n(q.p10, 0)}–${n(q.p90, 0)}` }, sz ? sz.media : null]; }), classe: l => l[0].cls ? "destaque" : "" },
        nota: "% da MLT; MLT em MWmed. Sim. = média dos anos similares (recomposição)." },
    ],
    origem: () => origem() + `<h4>Conta deste número</h4><ol class="passos"><li>Modelo-v1: persistência ajustada da ENA de cada subsistema (o clima não entra no número), rodada no Python; aqui só se escolhe a atualização com o mês em curso quando existe.</li><li>MWmed = % da MLT × MLT do mês (${M != null ? n(M, 0) : "—"} MWmed).</li><li>Anomalia = (média − 100%) × MLT ÷ 1.000 = ${sn(p.anomalia_gw, 2)} GWmed.</li><li>Faixa = percentis 10 e 90 da distribuição do modelo.</li></ol>` };
}
function itemSub(k) {
  const a = emCurso(k), b = prev(k)[1], base = itemMesHyd(k, a.alvo);
  return { ...base, id: `hyd:sub:${k}`,
    resumo: base.resumo + (b ? `<p>${rot(b.alvo)}: ${n(b.media, 0)}% (${n(b.p10, 0)}–${n(b.p90, 0)}).</p>` : "") };
}
const UI_HY = { clAba: "resumo", seAb: {}, rec: "SE", tab: "geral", trSub: "SE", trVis: "sim", trDisp: false, trArm: false, umF: ["sim"], ninoSim: true, gwSub: "SE", gwModo: "blocos" };
const ABERTO_H = {};
const segH = (chave, ops, atual, rotulo) => `<span class="seg mini" role="group" aria-label="${esc(rotulo)}">${ops.map(([v, t]) => `<button type="button" data-hy="${chave}" data-v="${esc(v)}" aria-pressed="${String(v) === String(atual)}">${t}</button>`).join("")}</span>`;
const recH = (id, titulo, corpo, dica = "abrir") => `<details class="cartao rec" data-rech="${id}"${ABERTO_H[id] ? " open" : ""}><summary><span class="rec-tit">${titulo}</span><span class="rec-seta fraco">${dica}</span></summary><div class="rec-corpo">${corpo}</div></details>`;
const ligarH = (el, f) => { el.querySelectorAll("[data-hy]").forEach(b => b.onclick = () => { const v = b.dataset.v; UI_HY[b.dataset.hy] = v === "true" ? true : v === "false" ? false : v; f(); });
  el.querySelectorAll("details[data-rech]").forEach(d => d.addEventListener("toggle", () => { ABERTO_H[d.dataset.rech] = d.open; })); };
const SUB6 = [["SE", "SE"], ["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"], ["S", "S"], ["NE", "NE"], ["N", "N"]];

const pc0 = v => n(v, 0) + "%";
const corSim = "var(--s2)";
function graf(el, k, h, eixo) {
  const O = obs(k), L = prev(k), xs = [...new Set([...O.map(o => o.mes), ...L.map(p => p.alvo)])].sort(), iF = xs.indexOf(X.R.emissao);
  const vo = m => { const o = O.find(x => x.mes === m); return o ? o.v : null; }, vp = (m, c) => { const p = L.find(x => x.alvo === m); return p ? p[c] : null; };
  const base = m => (m === X.R.emissao ? vo(m) : null);   // as projeções saem do último mês fechado
  const rod = m => { const r = X.A ? rodadaDe(k, m) : null; return r ? r.media : null; };
  const extra = (nome, v) => ({ nome, cor: "var(--ink-3)", v, semLegenda: true, naDica: true, semEscala: true, opac: 0, fmt: pc0 });
  return Q.grafico(el, { xs, rotX: m => /-(01|07)$/.test(m) ? rot(m) : "", rotSempre: m => /-(01|07)$/.test(m), rotDica: rot, h, eixo, larguraRot: 30,
    series: [{ nome: "Faixa p10–p90", cor: "var(--s1)", tipo: "faixa", lo: xs.map(m => vp(m, "p10") ?? base(m)), hi: xs.map(m => vp(m, "p90") ?? base(m)), fmt: pc0 },
      { nome: "Realizado", cor: "var(--ink)", v: xs.map(vo), pontos: i => { const o = O.find(x => x.mes === xs[i]); return o && o.parcial; }, fmt: pc0 },
      { nome: "Modelo-v1", cor: "var(--s1)", v: xs.map(m => vp(m, "media") ?? base(m)), larg: 2.2, fmt: pc0 },
      { nome: "Anos similares", cor: corSim, v: xs.map(m => { const s = simDe(k, m); return s ? s.media : base(m); }), tracejado: true, larg: 1.6, fmt: pc0 },
      ...(X.A ? [extra(`Rodada de ${rot(X.R.emissao)}`, xs.map(rod))] : []),
      ...(k === "SE" ? ["SE-sul", "SE-resto"].map(z => extra(`${z} (realizado)`, xs.map(m => { const o = obsDe(z, m); return o ? o.v : null; }))) : [])],
    refs: [{ v: 100, nome: "100% MLT" }], casas: 0, fmtY: v => n(v, 0),
    depois: ({ svg, S, x, m, h: hh }) => { if (iF < 0) return; S(svg, "line", { x1: x(iF), x2: x(iF), y1: m.t, y2: hh - m.b, stroke: "var(--ink-3)", "stroke-dasharray": "2 3" }); S(svg, "text", { x: x(iF) + 4, y: m.t + 9, class: "g-rev-s" }, "último mês fechado"); },
    clique: eixo ? m => { const it = itemMesHyd(k, m); if (it) { Q.item(it); Q.abrirPainel(it.id); } } : null });
}
const resumoSub = k => { const p = prev(k)[0], s = simDe(k, p.alvo), io = X.O.meses.length - 1;
  return `${rot(p.alvo)}${X.A && p.h === 0 ? ` (${X.A.dias} dias)` : ""}: <b>${n(p.media, 0)}%</b> (${n(p.p10, 0)}–${n(p.p90, 0)})${s ? ` · <span class="cor-simt">similares ${n(s.media, 0)}%</span>` : ""}${X.O.parcial[io] && X.O.pct[k] ? ` · realizado parcial ${n(X.O.pct[k][io], 0)}%` : ""}`; };
// tabela mês a mês (recolhida): visão geral (modelo-v1 e similares de cada subsistema) ou um subsistema com cada ano similar
function desenharTabMes(box) {
  if (!box) return;
  box.innerHTML = `<div class="pf-ctl"><span class="seg mini" role="group" aria-label="Recorte da tabela">${[["geral", "Visão geral"], ...SUB6].map(([v, t]) => `<button type="button" data-tabv="${v}" aria-pressed="${v === UI_HY.tab}">${t}</button>`).join("")}</span>
    <button type="button" class="btn mini" data-copiar-mes data-dica="copia a tabela como está (em % da MLT), no formato do Excel">Copiar tabela</button></div>${tabelaMes(UI_HY.tab)}`;
  box.querySelectorAll("[data-tabv]").forEach(b => b.onclick = () => { UI_HY.tab = b.dataset.tabv; desenharTabMes(box); });
  box.querySelectorAll("[data-seexp]").forEach(b => b.onclick = () => { const c = b.dataset.seexp; UI_HY.seAb[c] = !UI_HY.seAb[c]; desenharTabMes(box); });
  box.querySelector("[data-copiar-mes]").onclick = () => Q.copiarTabela(tsvMes(UI_HY.tab), UI_HY.tab === "geral" ? "Visão geral" : NOME[UI_HY.tab]);
}
// ENA do ECMWF SEAS5 (sazonal, 6 meses) usada no Forecast Bandeiras: só o SIN (soma dos subsistemas), como o app publica;
// esperado = média da abordagem por precipitação; P10 e P90 = os 51 membros recentrados. Sem o arquivo das Bandeiras, some
const S5 = () => (window.DADOS && window.DADOS.insumos && window.DADOS.insumos.projetado) || null;
const s5Mes = mm => { const L = S5(); return L ? L.find(p => p.mes === mm) || null : null; };
function seas5() {
  if (!S5()) return null;
  const em = window.DADOS.rodada && window.DADOS.rodada.insumos ? window.DADOS.rodada.insumos.ecmwf_emissao : null;
  return { desc: `rodada ${em ? `emitida em ${dataBr(em)}` : rot(window.DADOS.rodada_ecmwf)}, a do Forecast Bandeiras · só o SIN`,
    nota: `ECMWF SEAS5: a ENA do SIN usada no Forecast Bandeiras (média da abordagem por precipitação; P10 e P90 dos 51 membros recentrados), em % da MLT do SIN; o app não publica essa ENA por subsistema. O mês da rodada usa a ENA do PMO, por isso começa no mês seguinte.` };
}
function celSeas5(mm, c) {
  const p = s5Mes(mm), v = p ? p["ena_" + c] : null;
  if (v == null || !p.mlt) return `<td class="num">—</td>`;
  return `<td class="num${c === "esp" ? " cor-ec" : " fraco"}" data-dica="ECMWF SEAS5 · SIN ${c === "esp" ? "esperado" : c === "li" ? "P10 (seco)" : "P90 (úmido)"} · MLT do SIN ${n(p.mlt, 0)} MWmed">${n(100 * v / p.mlt, 0)}%<small>${n(v, 0)}</small></td>`;
}
// a mesma tabela em texto separado por tabulação, com vírgula decimal (cola no Excel)
function tsvMes(v) {
  const alvos = prev("SE").map(p => p.alvo), x1 = q => q == null ? "" : q.toFixed(1).replace(".", ","), lin = (r, vs) => [r, ...vs].join("\t"), L = [lin(v === "geral" ? "% da MLT" : `${NOME[v]} · % da MLT`, alvos.map(rot))];
  if (v === "geral") {
    const campo = (k, mm, c) => c === "sim" ? (simDe(k, mm) || {}).media : (prev(k).find(q => q.alvo === mm) || {})[c];
    [["sim", "Anos similares"], ["media", "Modelo-v1"], ["p90", "Modelo-v1 p90"], ["p10", "Modelo-v1 p10"]].forEach(([c, t]) => { L.push(t);
      ["SE", ...(UI_HY.seAb[c] ? ["SE-sul", "SE-resto"] : []), "S", "NE", "N"].forEach(k => L.push(lin(NOME[k], alvos.map(mm => x1(campo(k, mm, c)))))); });
    if (seas5()) { L.push("ECMWF SEAS5 · SIN"); [["esp", "SIN esperado"], ["li", "SIN P10"], ["ls", "SIN P90"]].forEach(([c, t]) => L.push(lin(t, alvos.map(mm => { const p = s5Mes(mm); return x1(p && p["ena_" + c] != null && p.mlt ? 100 * p["ena_" + c] / p.mlt : null); })))); }
  } else {
    const k = v, P_ = mm => prev(k).find(q => q.alvo === mm) || {};
    L.push(lin("MLT (MWmed)", alvos.map(mm => mltDe(k, mm) != null ? String(Math.round(mltDe(k, mm))) : "")));
    L.push(lin("Realizado", alvos.map(mm => x1((obsDe(k, mm) || {}).v))));
    L.push(lin("Modelo-v1", alvos.map(mm => x1(P_(mm).media)))); L.push(lin("p10", alvos.map(mm => x1(P_(mm).p10)))); L.push(lin("p90", alvos.map(mm => x1(P_(mm).p90))));
    L.push(lin("Anos similares", alvos.map(mm => x1((simDe(k, mm) || {}).media))));
    P.similares.anos.forEach(a => L.push(lin(String(a.ano), alvos.map(mm => x1(((simDe(k, mm) || {}).anos || {})[String(a.ano)])))));
  }
  return L.join("\n");
}
function tabelaMes(v) {
  const alvos = prev("SE").map(p => p.alvo), md = (k, mm) => (prev(k).find(q => q.alvo === mm) || {}).media;
  const cel = (pc, k, mm, cls = "") => pc == null ? `<td class="num">—</td>` : `<td class="num ${cls}" ${prev(k).some(q => q.alvo === mm) ? Q.item(itemMesHyd(k, mm)) : ""}>${n(pc, 0)}%<small>${mw(pc, k, mm)}</small></td>`;
  let corpo, nota;
  if (v === "geral") {
    // blocos: similares → modelo-v1 → p90 → p10; em cada um SE, S, NE e N; o SE abre em SE-sul e SE-resto
    const campo = (k, mm, c) => c === "sim" ? (simDe(k, mm) || {}).media : (prev(k).find(q => q.alvo === mm) || {})[c];
    const BL = [["sim", "Anos similares", "média da recomposição pelos anos similares", "cor-simt"], ["media", "Modelo-v1", "média", ""], ["p90", "Modelo-v1 · p90", "cenário úmido (percentil 90)", ""], ["p10", "Modelo-v1 · p10", "cenário seco (percentil 10)", ""]];
    const SUBS_T = ab => ["SE", ...(ab ? ["SE-sul", "SE-resto"] : []), "S", "NE", "N"], NOME_T = { SE: "Sudeste", "SE-sul": "SE-sul", "SE-resto": "SE-resto", S: "Sul", NE: "Nordeste", N: "Norte" };
    corpo = BL.map(([c, t, d, cls]) => `<tr class="hy-bloco"><th colspan="${alvos.length + 1}"><b class="${cls}">${t}</b> <span class="fraco">· ${d}</span></th></tr>` +
      SUBS_T(UI_HY.seAb[c]).map(k => { const ab = !!UI_HY.seAb[c]; return `<tr class="${k.startsWith("SE-") ? "hy-sub" : ""}"><th scope="row">${k === "SE" ? `<button type="button" class="hy-exp" data-seexp="${c}" aria-expanded="${ab}" data-dica="${ab ? "recolher" : "abrir o SE-sul e o SE-resto"}">${ab ? "▾" : "▸"}</button>` : `<span class="hy-esp"></span>`}${k.startsWith("SE-") ? `<span class="fraco">↳ </span>` : ""}${NOME_T[k]}</th>${alvos.map(mm => cel(campo(k, mm, c), k, mm, cls)).join("")}</tr>`; }).join("")).join("");
    const ec = seas5();
    if (ec) corpo += `<tr class="hy-bloco"><th colspan="${alvos.length + 1}"><b class="cor-ec">ECMWF SEAS5 · SIN</b> <span class="fraco">· ${ec.desc}</span></th></tr>` +
      [["esp", "SIN · esperado"], ["li", "SIN · P10 (seco)"], ["ls", "SIN · P90 (úmido)"]].map(([c, t]) => `<tr><th scope="row"><span class="hy-esp"></span>${t}</th>${alvos.map(mm => celSeas5(mm, c)).join("")}</tr>`).join("");
    nota = "Em cada bloco, a ENA de cada subsistema em % da MLT e, embaixo, em MWmed (% × MLT do mês). p90 e p10: os limites da faixa do modelo-v1 (cenário úmido e seco). ▸ no Sudeste de cada bloco abre o SE-sul (Paranapanema, Tietê e Paraná incremental) e o SE-resto. Clique num valor para o detalhe do mês." + (ec ? " " + ec.nota : "");
  } else {
    const k = v, anos = P.similares.anos.map(a => String(a.ano));
    corpo = `<tr><th scope="row">MLT (MWmed)</th>${alvos.map(mm => `<td class="num fraco">${mltDe(k, mm) != null ? n(mltDe(k, mm), 0) : "—"}</td>`).join("")}</tr>
      <tr class="hy-ini"><th scope="row">Realizado</th>${alvos.map(mm => { const o = obsDe(k, mm); return o ? `<td class="num">${n(o.v, 0)}%<small>${o.parcial ? "parcial · " : ""}${mw(o.v, k, mm)}</small></td>` : `<td class="num">—</td>`; }).join("")}</tr>
      <tr class="hy-ini"><th scope="row"><b>Modelo-v1</b></th>${alvos.map(mm => cel(md(k, mm), k, mm)).join("")}</tr>
      <tr><th scope="row">faixa p10–p90</th>${alvos.map(mm => { const p = prev(k).find(q => q.alvo === mm); return `<td class="num fraco">${p ? `${n(p.p10, 0)}–${n(p.p90, 0)}%` : "—"}</td>`; }).join("")}</tr>
      <tr class="hy-ini"><th scope="row" class="cor-simt"><b>Anos similares</b></th>${alvos.map(mm => cel((simDe(k, mm) || {}).media, k, mm, "cor-simt")).join("")}</tr>
      ${anos.map(a => `<tr><th scope="row">${a}</th>${alvos.map(mm => cel(((simDe(k, mm) || {}).anos || {})[a], k, mm)).join("")}</tr>`).join("")}`;
    nota = "Modelo-v1: média e faixa p10–p90. Anos similares: média da recomposição e cada ano (a ENA daquele ano sobre o normal de hoje). Embaixo de cada %, o valor em MWmed.";
  }
  return `<div class="tab-rola livre"><table class="tab hy-mes compacta"><thead><tr><th></th>${alvos.map(m => `<th class="num">${rot(m)}</th>`).join("")}</tr></thead><tbody>${corpo}</tbody></table></div><p class="cartao-nota">${nota}</p>`;
}
// contribuição de cada bacia (GWmed sobre a MLT): blocos do SE ou bacias, com a projeção do modelo-v1 depois do último mês fechado
const NOME_BAC = { PARANAPANEMA: "Paranapanema", TIETE: "Tietê", PARANA: "Paraná incr.", GRANDE: "Grande", PARANAIBA: "Paranaíba", IGUACU: "Iguaçu", URUGUAI: "Uruguai", JACUI: "Jacuí", "SAO FRANCISCO": "São Francisco" };
const SUBN4H = { SE: "Sudeste", S: "Sul", NE: "Nordeste", N: "Norte" };
function desenharGW(box) {
  const sg = UI_HY.gwSub, modo = sg === "N" ? "blocos" : UI_HY.gwModo, C = (P.contribuicao || {})[sg] || {}, Om = X.O.meses, L = prev(sg);
  const CORB = ["var(--s1)", "var(--s3)", "var(--s4)", "var(--s2)", "var(--ruim)"];
  const grupos = sg === "SE" && modo === "blocos" ? [["SE-sul", "SE-sul", "var(--s1)", X.O.gw["SE-sul"]], ["SE-resto", "SE-resto", "var(--s3)", X.O.gw["SE-resto"]]]
    : modo === "blocos" ? [[sg, `${SUBN4H[sg]} (subsistema)`, "var(--s1)", X.O.gw[sg]]]
    : Object.keys(C).map((b, j) => [b, b === "demais" ? `Demais do ${SUBN4H[sg]}` : NOME_BAC[b] || b, b === "demais" ? "var(--ink-4)" : CORB[j % CORB.length], C[b]]);
  const meses = [...Om, ...L.map(p => p.alvo).filter(m => !Om.includes(m))], io = m => Om.indexOf(m), iF = meses.indexOf(X.R.emissao);
  const anom = (k, p) => p ? (p.anomalia_gw ?? (mltDe(k, p.alvo) != null ? (p.media / 100 - 1) * mltDe(k, p.alvo) / 1000 : null)) : null;
  const projG = (g, m) => { if (modo !== "blocos") return null; const kk = sg === "SE" ? g[0] : sg; return anom(kk, prev(kk).find(q => q.alvo === m)); };
  const totP = m => anom(sg, L.find(q => q.alvo === m));
  const nota = modo === "blocos" ? (sg === "SE" ? "SE-sul: Paranapanema, Tietê e Paraná incremental; SE-resto: o restante. Os dois blocos somam exatamente o SE, e o modelo-v1 projeta cada um."
      : sg === "N" ? "O Norte não é aberto por bacia: Tocantins e Amazonas são divididos entre Norte e Sudeste, e o ONS não publica a parte de cada um. Barras = total do subsistema, com a projeção do modelo-v1."
      : "Subsistema fechado: anomalia total em GWmed, com a projeção do modelo-v1. Em \"Bacias\", a mesma anomalia aberta pelas principais bacias.")
    : { SE: "Bacias inteiramente no SE; \"demais\" fecha a soma (Paraíba do Sul, Doce, Paraguai e as partes do SE no Amazonas, Tocantins e São Francisco). Projeção só no total.",
        S: "Iguaçu, Uruguai e Jacuí ficam inteiras no Sul; \"demais\" (Capivari, Itajaí e parte do Paranapanema) fecha a soma. Projeção só no total.",
        NE: "São Francisco como bacia inteira (inclui Três Marias, que fica no SE); \"demais\" fecha a soma com o NE e pode ser negativo por isso. Projeção só no total." }[sg];
  box.innerHTML = `<div class="cartao-cab"><h2>Contribuição de cada bacia · ${SUBN4H[sg]}</h2><div class="ctl">${segH("gwSub", SUBS, sg, "Subsistema")}${sg === "N" ? "" : segH("gwModo", [["blocos", sg === "SE" ? "Blocos" : "Subsistema"], ["bacias", "Bacias"]], modo, "Detalhe")}</div></div>
    <p class="fraco hy-sub">GWmed acima ou abaixo da MLT · barras claras depois da linha: projeção do modelo-v1</p><div id="g-gw"></div><p class="cartao-nota">${nota}</p>`;
  Q.grafico(box.querySelector("#g-gw"), { xs: meses, rotX: m => /-(01|04|07|10)$/.test(m) ? rot(m) : "", rotSempre: m => /-(01|07)$/.test(m), rotDica: m => `${rot(m)}${io(m) < 0 ? " · projetado (modelo-v1)" : X.O.parcial[io(m)] ? " · parcial" : ""}`, h: 240, larguraRot: 30,
    series: [...grupos.map(g => ({ nome: g[1], cor: g[2], tipo: "pilha", v: meses.map(m => io(m) >= 0 ? (g[3] || [])[io(m)] : null), fmt: v => sn(v, 1) })),
      ...grupos.map(g => ({ nome: `${g[1]} · projetado`, cor: g[2], tipo: "pilha", opac: 0.35, semLegenda: true, naDica: true, v: meses.map(m => io(m) >= 0 ? null : projG(g, m)), fmt: v => sn(v, 1) })),
      { nome: "Total do subsistema", cor: "var(--ink)", v: meses.map(m => io(m) >= 0 ? (X.O.gw[sg] || [])[io(m)] : totP(m)), pontos: true, larg: 1, fmt: v => `${sn(v, 1)} GWmed` }],
    casas: 1, fmtY: v => sn(v, 0),
    depois: ({ svg, S, x, bw, m, h }) => { if (iF < 0) return; const xx = x(iF) + bw / 2; S(svg, "line", { x1: xx, x2: xx, y1: m.t, y2: h - m.b, stroke: "var(--ink-3)", "stroke-dasharray": "2 3" }); } });
}
function abaEna(el) {
  const wid = "hyd:ena", gp = "azul";
  const desenhar = () => {
    const sel = Q.selecao(wid, { sub: "SE" }, gp), sub = SUBS.some(s => s[0] === sel.sub) ? sel.sub : "SE";
    const pSE = prev("SE")[0], pSul = prev("SE-sul")[0], pRe = prev("SE-resto")[0], rSE = X.A ? rodadaDe("SE", pSE.alvo) : null, rec = UI_HY.rec;
    el.innerHTML = `<p class="hy-leitura">Para ${rot(pSE.alvo)}${X.A ? ` (${X.A.dias} dias observados)` : ""}, o SE fica em <b>${n(pSE.media, 0)}%</b> da MLT (p10–p90: ${n(pSE.p10, 0)}–${n(pSE.p90, 0)}%), com SE-sul em ${n(pSul.media, 0)}% e SE-resto em ${n(pRe.media, 0)}%.${rSE ? ` A rodada de ${rot(X.R.emissao)}, feita antes desses dias, previa ${n(rSE.media, 0)}%: a projeção já parte do mês em curso.` : ""}</p>
      <div class="cartao"><div class="cartao-cab"><h2>${Q.botaoGrupo(wid, gp)}ENA por subsistema · % da MLT</h2><div class="ctl">${Q.seletor(wid, "sub", SUBS, sub, "Destaque")}</div></div>
        <div class="grade-hyd4">${SUBS.map(([k]) => `<div class="hyd-p${k === sub ? " em-destaque" : ""}"><div class="hyd-p-cab"><h3 class="pf-h3">${k === "SE" && rec !== "SE" ? `Sudeste · ${rec}` : NOME[k]}</h3>${k === "SE" ? segH("rec", [["SE", "Agregado"], ["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"]], rec, "Recorte do SE") : ""}</div>
          <p class="hyd-res">${resumoSub(k === "SE" ? rec : k)}</p><div id="g-hyd-${k}"></div></div>`).join("")}</div>
        <p class="cartao-nota">A projeção parte do mês em curso: o mês parcial é estimado pelos dias já observados (corrigidos pelo padrão do mesmo mês nos anos anteriores) e o modelo-v1 segue dali; com 20 dias, isso reduz o erro do mês em ~60% e o do mês seguinte em 4% a 11% em relação à rodada do fim do mês anterior. A rodada mensal fica registrada e aparece na dica. Escala própria em cada painel; a linha de 100% da MLT é a referência comum. SE-sul: Paranapanema, Tietê e Paraná incremental (43% da MLT do SE); SE-resto: Grande, Paranaíba e demais. A faixa larga do Sul reflete a habilidade baixa da persistência nesse subsistema. Mira compartilhada nos quatro; clique num mês para o detalhe.</p></div>
      ${recH("hy-tab", "Abrir a tabela mês a mês", `<div id="hy-tabmes"></div>`)}
      <div class="cartao" id="hy-gw"></div>
      <p class="cartao-nota">Projeção em % da MLT vigente (ONS). O modelo-v1 é a persistência ajustada: carrega a anomalia atual de cada subsistema com a memória medida em 1931–2025; o clima não entra no número. Uma rodada publicada nunca é recalculada. Fonte: ONS; projeção do modelo-v1.</p>`;
    SUBS.forEach(([k]) => graf(el.querySelector(`#g-hyd-${k}`), k === "SE" ? rec : k, 230, "hyd-meses"));
    desenharGW(el.querySelector("#hy-gw"));
    desenharTabMes(el.querySelector("#hy-tabmes"));
    ligarH(el, desenhar);
  };
  desenhar();
  Q.ouvirVinculo(wid, el, desenhar, gp);
}

/* ---------------- Similares e El Niño (index do app): os 5 anos e onde merecem peso → trajetória ao lado de 2026
 * (similares | El Niños fortes) → período úmido de todos os anos → camada de El Niño forte ---------------- */
function itemAnoUmido(ano) {
  const U = P.umido, i = U.anos.indexOf(ano); if (i < 0) return null;
  const sim = P.similares.anos.some(a => a.ano === ano), fase = U.fase[i];
  return { id: `hyd:umido:${ano}`, titulo: `Período úmido ${ano}–${String(ano + 1).slice(2)} (nov–abr)`, rota: "#hyd/similares", valor: `${n(U.SE[i], 0)}% <span class="stat-un">da MLT no SE</span>`,
    chaves: [...SUB6.map(([k, nm]) => ({ r: nm, v: U[k] && U[k][i] != null ? `${n(U[k][i], 0)}%` : "—", forte: k === "SE" })), { r: "ENSO (Niño 3.4 relativo)", v: sn(U.enso[i], 2), d: fase === "outro" ? "sem fase forte" : fase }],
    resumo: `<p>De novembro de ${ano} a abril de ${ano + 1}, a ENA ficou em ${n(U.SE[i], 0)}% da MLT no SE, ${n(U.S[i], 0)}% no Sul, ${n(U.NE[i], 0)}% no NE e ${n(U.N[i], 0)}% no Norte.${sim ? " É um dos anos similares a 2026." : ""}${fase !== "outro" ? ` Ano de ${fase}.` : ""}</p>`, origem: origem() };
}
function desenharNino(box) {
  const E = P.enso, ES = P.enso_similares, ms = E.meses.slice(-36), i0 = E.meses.length - ms.length;
  if (UI_HY.ninoSim) Q.grafico(box, { xs: ES.meses, rotX: (m, i) => i % 6 === 0 ? rot(m) : "", rotDica: rot, h: 240, larguraRot: 30,
    series: [...Object.entries(ES.anos).map(([a, vs]) => ({ nome: a, cor: "var(--ink-4)", v: vs, larg: 1.2, fim: a, semLegenda: true, naDica: true, fmt: v => n(v, 2) })),
      { nome: "Mensal", cor: "var(--s1)", v: ES.meses.map(m => { const i = E.meses.indexOf(m); return i >= 0 ? E.mensal[i] : null; }), larg: 1.8, fmt: v => n(v, 2) },
      { nome: "Média de 3 meses", cor: "var(--ink)", v: ES.meses.map(m => { const i = E.meses.indexOf(m); return i >= 0 ? E.tres_meses[i] : null; }), larg: 2.2, fmt: v => n(v, 2) }],
    refs: [{ v: 1.5, nome: "limiar 1,5" }], casas: 2, fmtY: v => n(v, 1) });
  else Q.grafico(box, { xs: ms, rotX: (m, i) => i % 6 === 0 ? rot(m) : "", rotDica: rot, h: 240, larguraRot: 30,
    series: [{ nome: "Mensal", cor: "var(--s1)", v: ms.map((_, i) => E.mensal[i0 + i]), larg: 1.8, fmt: v => n(v, 2) }, { nome: "Média de 3 meses", cor: "var(--ink)", v: ms.map((_, i) => E.tres_meses[i0 + i]), larg: 2.2, fmt: v => n(v, 2) },
      ...(E.oni ? [{ nome: "ONI oficial (CPC)", cor: "var(--ink-3)", v: ms.map((_, i) => E.oni[i0 + i]), semLegenda: true, naDica: true, semEscala: true, opac: 0, fmt: v => n(v, 2) }] : [])],
    refs: [{ v: 1.5, nome: "limiar 1,5" }], casas: 2, fmtY: v => n(v, 1) });
}
function abaSimilares(el) {
  const MT = ["jul", "ago", "set", "out", "nov", "dez", "jan", "fev", "mar", "abr", "mai", "jun"];
  const desenhar = () => {
    const A = P.similares.anos, SD = (P.similares_desempenho || []).filter(r => r.ref === "PER"), V = P.rodada.vies_el_nino_forte, T = P.trajetorias, U = P.umido, I = X.I, E = P.enso;
    const d3 = E.tres_meses && E.tres_meses.length > 3 ? I.nino34_rel_3m - E.tres_meses[E.tres_meses.length - 4] : null, ultN = E.mensal[E.mensal.length - 1];
    const celC = d => !d ? `<td class="num">—</td>` : `<td class="num ${d.ic05 > 0 ? "hy-bom" : d.ic95 < 0 ? "hy-ruim" : ""}" data-dica="CRPSS ${sn(d.crpss, 3)} · intervalo de 90% ${sn(d.ic05, 2)} a ${sn(d.ic95, 2)}">${sn(d.crpss * 100, 0)}%</td>`;
    const DIR = { "para cima": ["▲ acima", "hy-cima"], "para baixo": ["▼ abaixo", "hy-baixo"], "sem direção": ["—", "fraco"] };
    const k = UI_HY.trSub, anosTr = (UI_HY.trVis === "sim" ? A.map(a => a.ano) : T.fortes).map(String), filtros = UI_HY.umF;
    el.innerHTML = `<div class="bdes"><div class="cartao"><div class="cartao-cab"><h2>Os ${A.length} anos mais parecidos com o ENSO de hoje</h2></div>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th>Ano</th><th class="num">Niño 3.4</th><th class="num">Em 3 meses</th><th class="num">Distância</th><th class="num">Úmido seg. (SE)</th></tr></thead>
          <tbody>${A.map(a => { const i = U.anos.indexOf(a.ano); return `<tr ${Q.item(itemAnoUmido(a.ano) || { id: "hyd:sa:" + a.ano, titulo: String(a.ano) })}><td class="cor-simt"><b>${a.ano}</b></td><td class="num">${n(a.n, 2)}</td><td class="num">${sn(a.dn, 2)}</td><td class="num">${n(a.distancia, 2)}</td><td class="num">${i >= 0 ? n(U.SE[i], 0) + "%" : "—"}</td></tr>`; }).join("")}</tbody></table></div>
          <p class="cartao-nota">Hoje (${rot(X.R.emissao)}): Niño 3.4 relativo de ${n(I.nino34_rel_3m, 2)} na média de 3 meses${d3 != null ? `, ${d3 >= 0 ? "subindo" : "caindo"} ${sn(d3, 2)} em 3 meses` : ""}. Critério: os ${A.length} anos, na mesma fase do ENSO, com nível e subida do Niño 3.4 mais próximos na mesma época do ano (distância menor = mais parecido). A linha tracejada dos similares repete a ENA desses anos sobre o normal dos últimos 30 anos: é um cenário ao lado do modelo-v1, não o substitui.${P.similares.calculado_depois ? ` <i>Calculado em ${dataBr(P.gerado_em)} com dados até ${rot(X.R.emissao)} (a rodada foi registrada antes desta camada).</i>` : ""} Clique num ano para o período úmido dele.</p></div>
        <div class="cartao"><div class="cartao-cab"><h2>Onde a recomposição merece mais peso</h2></div>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th></th><th class="num">Em El Niño forte</th><th class="num">Em todos os anos</th></tr></thead>
          <tbody>${["S", "N", "SE-sul", "SE", "SE-resto", "NE"].map(kk => `<tr><td>${kk === "SE" ? "SE agregado" : NOME[kk]}</td>${celC(SD.find(d => d.nome === kk && d.recorte === "El Niño forte"))}${celC(SD.find(d => d.nome === kk && d.recorte === "todos"))}</tr>`).join("")}</tbody></table></div>
          <p class="cartao-nota">Ganho da recomposição sobre o modelo-v1 (CRPSS, 1 a 6 meses, previsões de 1961 a 2025 feitas só com o que existia em cada data). <span class="hy-bom">Azul</span>: ganha com folga estatística; <span class="hy-ruim">laranja</span>: perde. Passe o mouse para o intervalo.</p></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>${T.ano_atual} ao lado dos ${UI_HY.trVis === "sim" ? "anos similares" : "El Niños fortes"} · ${NOME[k]}</h2><div class="ctl">${segH("trSub", SUB6, k, "Subsistema")}</div></div>
        <div class="pf-ctl">${segH("trVis", [["sim", "Anos similares"], ["fortes", "El Niños fortes"]], UI_HY.trVis, "Anos")}<button type="button" class="chip-tg" data-hy="trDisp" data-v="${!UI_HY.trDisp}" aria-pressed="${UI_HY.trDisp}">Dispersão</button><button type="button" class="chip-tg" data-hy="trArm" data-v="${!UI_HY.trArm}" aria-pressed="${UI_HY.trArm}">ENA armazenável</button></div>
        <div id="g-traj"></div>
        <p class="cartao-nota">ENA mensal de julho do ano do evento a junho de dois anos depois, % da MLT. Cada linha cinza é um ano de comparação, com o ano escrito no fim. ${T.ano_atual} segue com o realizado e, a partir do último mês fechado, com as duas projeções (a faixa do modelo-v1 está nos gráficos da aba ENA). A recomposição é a média dessas mesmas linhas sobre o normal de hoje (por isso não coincide com a média das linhas cinza, que estão em % da MLT da época). Sombra: períodos úmidos (nov–abr).${UI_HY.trDisp ? " Faixa dos similares: do menor ao maior valor entre os anos similares, cada um recomposto sobre o normal de hoje; com 5 anos, mínimo e máximo dizem mais que percentis (não é uma faixa de probabilidade)." : ""}${UI_HY.trArm ? " ENA armazenável (tracejado fino): a parte da ENA que os reservatórios conseguem guardar; só existe na ENA diária do ONS, de 2000 em diante." : ""}</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Os anos similares no histórico · período úmido (nov–abr), % da MLT</h2><div class="ctl"><span class="seg mini" role="group" aria-label="Anos em destaque">${[["sim", "Anos similares"], ["enf", "El Niño forte"], ["lnf", "La Niña forte"]].map(([v, t]) => `<button type="button" data-uf="${v}" aria-pressed="${filtros.includes(v)}">${t}</button>`).join("")}</span></div></div>
        <div class="grade-hyd4">${[["SE", "Sudeste (agregado)"], ["S", "Sul"], ["NE", "Nordeste"], ["N", "Norte"]].map(([kk, t]) => `<div><h3 class="pf-h3">${t}</h3><div data-um="${kk}"></div></div>`).join("")}</div>
        <details class="rec-in" data-rech="hy-umse"${ABERTO_H["hy-umse"] ? " open" : ""}><summary>Abrir o Sudeste por bloco (SE-sul e SE-resto)</summary><div class="grade-hyd4">${[["SE-sul", "SE-sul (Paranapanema, Tietê, Paraná incr.)"], ["SE-resto", "SE-resto (Grande, Paranaíba e demais)"]].map(([kk, t]) => `<div><h3 class="pf-h3">${t}</h3><div data-um="${kk}"></div></div>`).join("")}</div></details>
        <p class="cartao-nota">Cada barra é o período úmido que começa em novembro do ano indicado. Os botões escolhem quais anos ficam em destaque (pode marcar mais de um): <span class="cor-simt">anos similares</span>, <span style="color:var(--s1)">El Niño forte</span>, <span style="color:var(--s3)">La Niña forte (≤ −1,0)</span>. Fase pelo Niño 3.4 relativo médio de out–dez. Clique numa barra para o detalhe do ano.</p></div>
      <div class="bdes"><div class="cartao"><div class="cartao-cab"><h2>Camada de El Niño forte</h2><span class="tag${V.ativa ? " ed" : ""}">${V.ativa ? "ativa" : "inativa"}</span></div>
          <p class="hy-estado"><b>${(V.ativa_3m ?? V.ativa) ? "Ativa" : "Inativa"} pela média de 3 meses</b>${V.ativa_mes != null ? ` · ${V.ativa_mes ? "ativa" : "inativa"} pelo último mês` : ""}. Niño 3.4 relativo na rodada: ${n(I.nino34_rel_3m, 2)} (média de 3 meses); último mês publicado ${n(ultN, 2)}. Limiar do regime forte: 1,50.</p>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th>Subsistema</th><th>Direção</th><th class="num">Média p.p.</th><th class="num">Faixa p.p.</th><th class="num">Eventos</th></tr></thead>
          <tbody>${["S", "SE-sul", "SE-resto", "SE", "N", "NE"].map(kk => { const r = V.por_nome[kk]; if (!r) return ""; const [txt, cls] = DIR[r.direcao] || ["—", ""], na = r.direcao === "para cima" ? r.positivos : r.direcao === "para baixo" ? r.eventos - r.positivos : null;
            return `<tr><td>${kk === "SE" ? "SE agregado" : NOME[kk]}</td><td class="${cls}">${txt}</td><td class="num">${sn(r.media, 0)}</td><td class="num">${sn(r.minimo, 0)} a ${sn(r.maximo, 0)}</td><td class="num${na == null ? " fraco" : ""}">${na == null ? `${r.positivos}+ ${r.eventos - r.positivos}−` : `${na}/${r.eventos}`}</td></tr>`; }).join("")}</tbody></table></div>
          <p class="cartao-nota">Realizado menos previsto pela persistência, em p.p. de % da MLT, média de 1 a 6 meses, nas emissões com Niño 3.4 relativo ≥ 1,5 (1965, 1972, 1982, 1991, 1997, 2015). Direção quando 5 ou 6 dos 6 eventos têm o mesmo sinal. A camada não altera o número do modelo: a direção é confiável, o tamanho não.</p></div>
        <div class="cartao"><div class="cartao-cab"><h2>Niño 3.4 relativo (°C)</h2><div class="ctl">${segH("ninoSim", [["false", "Só " + T.ano_atual], ["true", "Com anos similares"]], String(UI_HY.ninoSim), "Comparação")}</div></div><div id="g-nino"></div>
          <p class="cartao-nota">Calculado da ERSST v6 (NOAA), tipo RONI: desconta o aquecimento médio dos trópicos. ${UI_HY.ninoSim ? `Com anos similares: o Niño 3.4 mensal de cada ano no mesmo calendário (${Object.keys(P.enso_similares.anos).join(", ")}) e mais 9 meses, para ver o que o ENSO deles fez depois.` : "Últimos 36 meses; a dica traz o ONI oficial do CPC."}</p></div></div>`;
    desenharTraj(el.querySelector("#g-traj"), k, anosTr);
    const simSet = new Set(A.map(a => a.ano)), destaque = i => filtros.includes("sim") && simSet.has(U.anos[i]) ? corSim : filtros.includes("enf") && U.fase[i] === "El Niño forte" ? "var(--s1)" : filtros.includes("lnf") && U.fase[i] === "La Niña forte" ? "var(--s3)" : null;
    const y1 = Math.max(...["SE", "S", "NE", "N", "SE-sul", "SE-resto"].flatMap(kk => (U[kk] || []).filter(v => v != null)));
    el.querySelectorAll("[data-um]").forEach(d => { const serie = U[d.dataset.um] || [];
      Q.grafico(d, { xs: U.anos, rotX: a => a % 20 === 0 ? String(a) : "", rotSempre: a => a % 20 === 0, rotDica: a => `Úmido ${a}/${String(a + 1).slice(2)}`, h: 180, y0: 0, y1, larguraRot: 20,
        series: [{ nome: "Úmido (% da MLT)", cor: "var(--ink-4)", tipo: "barra", v: serie, corDe: (v, i) => destaque(i) || "var(--ink-4)", opacDe: i => destaque(i) ? 1 : 0.55, fmt: pc0 }], refs: [{ v: 100 }], fmtY: v => n(v, 0),
        depois: ({ svg, S, x, y }) => U.anos.forEach((a, i) => { const c = destaque(i); if (c && serie[i] != null) S(svg, "text", { x: x(i), y: y(serie[i]) - 3, "text-anchor": "middle", class: "g-val", style: `fill:${c}` }, String(a)); }),
        clique: a => { const it = itemAnoUmido(a); if (it) { Q.item(it); Q.abrirPainel(it.id); } } }); });
    desenharNino(el.querySelector("#g-nino"));
    el.querySelectorAll("[data-uf]").forEach(b => b.onclick = () => { const v = b.dataset.uf; UI_HY.umF = filtros.includes(v) ? filtros.filter(z => z !== v) : [...filtros, v]; desenhar(); });
    ligarH(el, desenhar);
  };
  // 2026 ao lado dos anos: realizado, as projeções saindo do último mês fechado, períodos úmidos sombreados, dispersão e ENA armazenável opcionais
  function desenharTraj(box, k, anos) {
    const T = P.trajetorias, Y = T.ano_atual, atual = T.anos[String(Y)] || {}, xs = Array.from({ length: 24 }, (_, i) => i);
    const pos = mm => (+mm.slice(0, 4) - Y) * 12 + (+mm.slice(5, 7) - 7), iR = pos(X.R.emissao), v26 = (atual[k] || []).slice(0, 24), vR = v26[iR];
    const proj = L => xs.map(i => i === iR ? vR : (L.find(p => pos(p.alvo) === i) || {}).media ?? null);
    const PS = ((P.similares.por_nome || {})[k] || []), L = prev(k), arm = a => ((T.anos[a] || {}).armazenavel || {})[k];
    const iP = (atual.parcial || []).findIndex(Boolean);
    const rotT = i => `${MT[i % 12]}${i >= 12 ? "/+1" : ""}`;
    Q.grafico(box, { xs, rotX: i => i % 3 === 0 ? rotT(i) : "", rotDica: i => `${MT[i % 12]}/${String(Y + Math.floor((i + 6) / 12)).slice(2)}`, h: 280, larguraRot: 30, sombras: [[4, 9, "g-sombra"], [16, 21, "g-sombra"]],
      series: [...(UI_HY.trDisp ? [{ nome: "Faixa dos similares (mín.–máx.)", cor: corSim, tipo: "faixa", lo: xs.map(i => i === iR ? vR : (PS.find(p => pos(p.alvo) === i) || {}).minimo ?? null), hi: xs.map(i => i === iR ? vR : (PS.find(p => pos(p.alvo) === i) || {}).maximo ?? null), opac: 0.14, fmt: pc0 }] : []),
        ...anos.map(a => ({ nome: a, cor: "var(--ink-4)", v: ((T.anos[a] || {})[k] || []).slice(0, 24), larg: 1.4, fim: a, semLegenda: true, naDica: true, fmt: pc0 })),
        ...(UI_HY.trArm ? [...anos, String(Y)].filter(a => arm(a)).map(a => ({ nome: `${a} armaz.`, cor: a === String(Y) ? "var(--s3)" : "var(--ink-4)", v: arm(a).slice(0, 24), larg: a === String(Y) ? 1.8 : 1.1, tracejado: true, semLegenda: true, naDica: true, fmt: pc0 })) : []),
        { nome: "Modelo-v1", cor: "var(--s1)", v: proj(L), larg: 1.8, fim: "modelo-v1", fmt: pc0 },
        { nome: "Recomposição pelos similares", cor: corSim, v: proj(PS), larg: 1.8, tracejado: true, fim: "similares", fmt: pc0 },
        { nome: `${Y}${iP > 0 ? " (último mês parcial)" : ""}`, cor: "var(--s3)", v: v26, larg: 3, pontos: i => i === iP, fmt: pc0 }],
      refs: [{ v: 100, nome: "MLT" }], casas: 0, fmtY: v => n(v, 0) });
  }
  desenhar();
}

/* ---------------- Clima (clima.html do app): leitura de hoje e os 14 índices → previsão oficial do ENSO (CPC) → Niño 3.4
 * relativo com os anos similares → fichas por grupo (no inspetor). clima.json carrega só quando a aba abre. ---------------- */
let CL = null, CL_CARGA = null;
const carregarClima = () => CL_CARGA || (CL_CARGA = Q.json("hydro_inflow_similarity/clima.json").then(d => { CL = d; }));
const faseEnso = v => v >= 1.5 ? "El Niño forte" : v >= 1.0 ? "El Niño moderado" : v >= 0.5 ? "El Niño fraco" : v > -0.5 ? "Neutro" : v > -1.0 ? "La Niña fraca" : "La Niña forte";
const faixaF = (v, lim, alto, baixo, meio = "Perto do normal") => v >= lim ? alto : v <= -lim ? baixo : meio;
const SELO = { cenario: "Entra no cenário", teste: "Em teste (modelo-sombra)", contexto: "Só contexto", referencia: "Referência oficial" };
const GRUPOS_C = [["pacifico", "Pacífico", "El Niño e La Niña (ENSO): o principal sinal climático para a ENA, sobretudo no Sul, no SE-sul e no Norte."], ["atlantico", "Atlântico", "Temperatura do Atlântico tropical e subtropical: posiciona a ZCIT (Norte e Nordeste) e influencia a ZCAS (Sudeste)."],
  ["indico", "Índico", "Dipolo do Índico (IOD): efeito remoto sobre a América do Sul, muitas vezes junto com o ENSO."], ["hemisferio", "Hemisfério Sul", "Oscilação Antártica (AAO): trajetória das frentes frias no Sul."], ["decadas", "Décadas", "PDO e AMO: oscilações lentas, de décadas, que podem reforçar ou atenuar o ENSO."]];
// textos de cada índice: os mesmos do clima.html do app (o que é, literatura, papel no estudo)
const INFO = [
  { k: "nino34_rel", g: "pacifico", nome: "Niño 3.4 relativo", unid: "°C", fase: faseEnso, lims: [0.5, 1.5, -0.5, -1.0], oque: "Anomalia da temperatura da superfície do mar no Pacífico equatorial central (5°S–5°N, 170°W–120°W) menos a anomalia média de todos os trópicos. Descontar o aquecimento comum dos trópicos é a ideia do RONI, que o CPC passou a usar para a força dos eventos. Calculado na ERSST v6 desde 1850; reproduz o RONI oficial com correlação de 0,999.", lit: "El Niño traz chuva acima do normal no Sul do Brasil e em parte de MS, SP e sul de MG, e chuva abaixo no Norte e no Nordeste (CPTEC/INPE; ANA).", papel: "É o índice central do estudo: define os anos similares, a camada de El Niño forte e o regime do modelo-sombra. No número do modelo-v1 não entra (o número é a persistência)." },
  { k: "roni", g: "pacifico", nome: "RONI (oficial)", unid: "°C", fase: faseEnso, lims: [0.5, 1.5, -0.5, -1.0], oque: "Índice oficial do CPC para a força do ENSO: a média de 3 meses do Niño 3.4 relativo (ERSST v6). O valor mostrado é o do trimestre centrado no mês indicado.", lit: "Mesma leitura do Niño 3.4 relativo (CPC/NOAA).", papel: "Referência oficial para conferir o cálculo e para a previsão do CPC, que é verificada pelo RONI." },
  { k: "oni", g: "pacifico", nome: "ONI (oficial)", unid: "°C", fase: faseEnso, lims: [0.5, 1.5, -0.5, -1.0], oque: "Índice tradicional do CPC: média de 3 meses da anomalia do Niño 3.4, sem descontar os trópicos. Com o aquecimento dos oceanos, o ONI tende a mostrar eventos mais fortes que o RONI.", lit: "É o índice mais citado no noticiário e nos boletins (CPC/NOAA).", papel: "Referência. Pelo ONI, 2023 seria El Niño forte; pelo índice relativo, moderado. O estudo usa o relativo." },
  { k: "nino12", g: "pacifico", nome: "Niño 1+2", unid: "°C", fase: v => faixaF(v, 0.5, v >= 2 ? "Pacífico leste muito quente" : "Pacífico leste quente", "Pacífico leste frio"), lims: [0.5, -0.5], oque: "Anomalia de temperatura do mar junto à costa do Peru e do Equador (10°S–0, 90°W–80°W). Mostra se o El Niño está concentrado no leste do Pacífico (\"El Niño costeiro\") ou no centro.", lit: "O El Niño do leste do Pacífico tem o padrão clássico mais marcado (chuva no sudeste da América do Sul); o do centro tem efeito mais fraco e às vezes oposto (Frontiers in Earth Science, 2024).", papel: "Só contexto: entrou nas correlações, mas não nos modelos." },
  { k: "soi", g: "pacifico", nome: "SOI (Oscilação Sul)", unid: "padronizado", fase: v => v <= -1 ? "Atmosfera em modo El Niño" : v <= -0.5 ? "Tendendo a El Niño" : v >= 1 ? "Atmosfera em modo La Niña" : v >= 0.5 ? "Tendendo a La Niña" : "Neutro", lims: [0.5, -0.5], oque: "Diferença padronizada de pressão ao nível do mar entre Taiti e Darwin: a parte atmosférica do ENSO. Negativo = El Niño (alísios enfraquecidos).", lit: "Confirma se a atmosfera está acoplada ao aquecimento do oceano; um El Niño com SOI muito negativo costuma ter impactos mais consistentes (CPC/NOAA).", papel: "Só contexto: é redundante com o Niño 3.4 nos testes." },
  { k: "tna", g: "atlantico", nome: "Atlântico Norte tropical (TNA)", unid: "°C", fase: v => faixaF(v, 0.25, "Mais quente que o normal", "Mais frio que o normal"), lims: [0.25, -0.25], oque: "Anomalia de temperatura do mar no Atlântico tropical norte (5,5°N–23,5°N, 57,5°W–15°W), calculada na ERSST v6.", lit: "Junto com o Atlântico Sul, define o gradiente que posiciona a ZCIT, a faixa de chuva tropical do Atlântico.", papel: "Só contexto: isolado, não teve relação significativa com a ENA. O que importa é o gradiente." },
  { k: "tsa", g: "atlantico", nome: "Atlântico Sul tropical (TSA)", unid: "°C", fase: v => faixaF(v, 0.25, "Mais quente que o normal", "Mais frio que o normal"), lims: [0.25, -0.25], oque: "Anomalia de temperatura do mar no Atlântico tropical sul (20°S–0, 30°W–10°E), calculada na ERSST v6.", lit: "Atlântico Sul mais quente puxa a ZCIT para o sul e favorece chuva no norte do Nordeste em fev–mai.", papel: "Só contexto, pelo mesmo motivo do TNA." },
  { k: "grad_atl", g: "atlantico", nome: "Gradiente do Atlântico (TNA − TSA)", unid: "°C", fase: v => v > 0.25 ? "Norte mais quente: ZCIT ao norte" : v < -0.25 ? "Sul mais quente: ZCIT ao sul" : "Sem gradiente marcado", lims: [0.25, -0.25], oque: "Diferença entre o Atlântico tropical norte e o sul (o \"dipolo do Atlântico\"). Positivo: norte mais quente.", lit: "Gradiente positivo afasta a ZCIT do Brasil e reduz a chuva no norte do Nordeste e na Amazônia oriental; negativo faz o contrário.", papel: "Em teste: é a segunda variável de maior peso no modelo do Norte (T7), no modelo-sombra. Positivo reduz a ENA do Norte." },
  { k: "atl_sul_se", g: "atlantico", nome: "Atlântico Sul na costa do Sudeste", unid: "°C", fase: v => faixaF(v, 0.25, "Mais quente que o normal", "Mais frio que o normal"), lims: [0.25, -0.25], oque: "Anomalia de temperatura do mar entre 30°S–20°S e 50°W–40°W, em frente ao Sudeste. Definição própria do estudo, calculada na ERSST v6.", lit: "A temperatura do Atlântico Sul subtropical influencia a posição da ZCAS, a faixa de chuva de verão do Sudeste.", papel: "Só contexto: o teste multivariado deu peso perto de zero em todos os subsistemas." },
  { k: "dmi", g: "indico", nome: "Dipolo do Índico (DMI/IOD)", unid: "°C", fase: v => v >= 0.4 ? "IOD positivo" : v <= -0.4 ? "IOD negativo" : "Neutro", lims: [0.4, -0.4], oque: "Diferença de temperatura do mar entre o oeste (50°E–70°E, 10°S–10°N) e o sudeste do Índico (90°E–110°E, 10°S–0). Positivo acima de 0,4.", lit: "IOD positivo foi associado a déficit de chuva na primavera em grande parte do Brasil; costuma ocorrer junto com o ENSO, o que dificulta separar os efeitos.", papel: "Só contexto: peso pequeno no teste multivariado." },
  { k: "aao", g: "hemisferio", nome: "Oscilação Antártica (AAO/SAM)", unid: "padronizado", fase: v => v >= 1 ? "Positiva forte" : v >= 0.5 ? "Positiva" : v <= -1 ? "Negativa forte" : v <= -0.5 ? "Negativa" : "Neutra", lims: [0.5, -0.5], oque: "Padrão de pressão entre as latitudes médias e a Antártica (CPC, desde 1979). Muda a trajetória das frentes frias no Sul.", lit: "Fase negativa associada a chuva acima do normal no Sul do Brasil no verão e no outono.", papel: "Só contexto: sem relação significativa com a ENA nos testes; a série começa em 1979." },
  { k: "pdo", g: "decadas", nome: "Oscilação Decenal do Pacífico (PDO)", unid: "padronizado", fase: v => v >= 0.5 ? "Positiva (fase quente)" : v <= -0.5 ? "Negativa (fase fria)" : "Neutra", lims: [0.5, -0.5], oque: "Padrão de temperatura do mar no Pacífico Norte que muda de fase a cada 20 a 30 anos (NCEI, ERSST v5).", lit: "Quando PDO e ENSO estão na mesma fase, as teleconexões do ENSO com a chuva na América do Sul ficam mais fortes; em fases opostas, mais fracas.", papel: "Só contexto. O filtro por PDO ainda não foi testado (fila de testes)." },
  { k: "amo_rel", g: "decadas", nome: "Oscilação Multidecenal do Atlântico (AMO, relativa)", unid: "°C", fase: v => faixaF(v, 0.1, "Fase quente", "Fase fria"), lims: [0.1, -0.1], oque: "Temperatura do Atlântico Norte (0–60°N) menos a média global de 60°S a 60°N: remove o aquecimento global e deixa a oscilação de 60 a 80 anos.", lit: "AMO quente associada a menos chuva no norte do Nordeste em mar–mai; secas e cheias longas nos rios brasileiros acompanham a AMO e a PDO.", papel: "Só contexto: teve correlação negativa com o Nordeste e o Sudeste, mas pode ser coincidência com a queda de ENA desde os anos 1990. Não usada." },
  { k: "amo_ncei", g: "decadas", nome: "AMO (NCEI, sem remover tendência)", unid: "°C", fase: v => faixaF(v, 0.2, "Atlântico Norte quente", "Atlântico Norte frio"), lims: [0.2, -0.2], oque: "Anomalia de temperatura do Atlântico Norte (0–60°N) publicada pela NCEI, sem descontar o aquecimento global; por isso fica em recordes nos anos recentes.", lit: "Mesma leitura da AMO relativa, misturada com a tendência de aquecimento.", papel: "Referência. Para comparar anos, o estudo usa a versão relativa." },
];
const SUBN4 = { SE: "Sudeste", S: "Sul", NE: "Nordeste", N: "Norte" };
// histórico completo em tabela (como no clima.html do app): ano mais recente no topo, cor pelo episódio ou pelo tamanho do desvio
const NOTA_TAB = {
  cpc: "Média de 3 meses, com 1 casa como publica o CPC. A cor marca os episódios pelo critério oficial: ±0,5 °C por pelo menos 5 trimestres seguidos; o tom é a intensidade do trimestre. Um episódio em formação só ganha cor quando completa os 5 trimestres. Fonte: CPC/NOAA (ERSST v6).",
  icen: "Média de 3 meses centrada no mês (coluna = trimestre). Cor pelo critério do Índice Costeiro El Niño (ICEN) do ENFEN, do Peru: evento com 3 meses seguidos acima de +0,4 °C (ou abaixo de −1,0 °C). Aplicado à nossa série (ERSST v6, base 1991–2020): não é o ICEN oficial, e os valores podem diferir dos publicados pelo ENFEN.",
  intensidade: "Valor mensal. Sem critério oficial de episódio: a cor só mostra o tamanho do desvio (limiares em múltiplos do desvio-padrão desde 1950, salvo indicação), para ver o histórico de relance." };
function tabelaHist(x, t) {
  const sim = new Set(CL.anos_similares || []), cls = c => c > 0 ? `hq${c}` : c < 0 ? `hf${-c}` : "", completo = new Map(t.legenda.map(([c, , r]) => [c, r]));
  const nomeC = c => c ? completo.get(c) : t.criterio === "intensidade" ? "perto do normal" : "sem episódio";
  return `<div class="hist-leg">${t.legenda.map(([c, r]) => `<span><i class="${cls(c)}"></i>${esc(r)}</span>`).join("")}${sim.size ? `<span><b class="cor-simt">◆</b> ano similar ao regime atual</span>` : ""}</div>
    <div class="hist-caixa"><table class="tab-hist"><thead><tr><th class="ano">Ano</th>${t.colunas.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.anos.map((a, i) => `<tr><th class="ano${sim.has(a) ? " sim" : ""}">${sim.has(a) ? "◆ " : ""}${a}</th>${t.linhas[i].map(([v, c], j) => `<td class="${cls(c)}" data-dica="${esc(v == null ? `${t.colunas[j]} ${a}: sem dado` : `${t.colunas[j]} ${a}${sim.has(a) ? " · ano similar" : ""}: ${sn(v, t.casas)} ${x.unid} · ${nomeC(c)}`)}">${v == null ? "" : sn(v, t.casas)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="det-nota">${NOTA_TAB[t.criterio] || ""}${x.k === "soi" ? " SOI negativo é o lado do El Niño, por isso a cor vermelha fica nos valores negativos." : ""}${x.k === "nino34_rel" ? " Limiares fixos de 0,5, 1,0, 1,5 e 2,0 °C, os mesmos do ONI." : ""} Ano mais recente no topo.</p>`;
}
function itemIndice(x) {
  const d = CL.indices[x.k], v = d.serie.valores, a0 = +d.serie.inicio.slice(0, 4), m0 = +d.serie.inicio.slice(5, 7) - 1, N = v.length;
  const xs = Array.from({ length: N }, (_, j) => { const mm = m0 + v.length - N + j; return `${a0 + Math.floor(mm / 12)}-${String(mm % 12 + 1).padStart(2, "0")}`; });
  const med = d.medido && Object.keys(d.medido).length ? ["SE", "S", "NE", "N"].filter(k => d.medido[k]).map(k => { const r = d.medido[k]; return [SUBN4[k], { h: sn(r.r, 2) }, `${r.mes_indice} → ${r.mes_alvo}`, r.significativo ? `sim (${r.n_sig})` : "não"]; }) : [];
  return { id: `hyd:ind:${x.k}`, titulo: x.nome, rota: "#hyd/clima", valor: `${sn(d.valor, 2)} <span class="stat-un">${esc(x.unid)} · ${esc(x.fase(d.valor))}</span>`,
    chaves: [{ r: "Hoje", v: `${sn(d.valor, 2)}`, d: rot(d.ultimo_mes), forte: true }, { r: "Média de 3 meses", v: sn(d.tres_meses, 2) }, { r: "Variação em 3 meses", v: sn(d.variacao_3m, 2) }, { r: "Percentil desde 1950", v: n(d.percentil, 0) }, { r: "Papel no estudo", v: SELO[d.peso] || "—" }],
    resumo: `<p><b>O que é.</b> ${esc(x.oque)}</p><p><b>O que a literatura associa ao Brasil.</b> ${esc(x.lit)}</p><p><b>Papel no estudo.</b> ${esc(x.papel)}</p>`,
    grafico: el => Q.grafico(el, { xs, rotX: m => m.endsWith("-01") && +m.slice(0, 4) % (N > 600 ? 20 : 10) === 0 ? m.slice(0, 4) : "", rotSempre: m => m.endsWith("-01") && +m.slice(0, 4) % (N > 600 ? 20 : 10) === 0, rotDica: rot, h: 170, titulo: x.nome, larguraRot: 30,
      series: [{ nome: `Mensal desde ${rot(d.serie.inicio)}`, cor: "var(--ink-4)", v, larg: 0.9, fmt: q => sn(q, 2) }, { nome: "Últimos 24 meses", cor: "var(--s1)", v: v.map((q, i) => i >= N - 24 ? q : null), larg: 2, fmt: q => sn(q, 2) }], refs: x.lims.map(l => ({ v: l })), casas: 2, fmtY: q => n(q, 1) }),
    secoes: () => [...(med.length ? [{ titulo: "O que medimos", tabela: { colunas: ["Subsistema", "Correlação mais forte", "Índice → ENA", "Significativa"], linhas: med, esq: [2, 3] }, nota: "Spearman entre o índice dos 3 meses até um mês e a ENA de 1 a 6 meses depois, com correção para os milhares de testes do estudo." }] : []),
      ...(d.parecidos && d.parecidos.length ? [{ titulo: `Anos com valor parecido em ${Q.u.MESC[+d.ultimo_mes.slice(5, 7) - 1]} e o período úmido seguinte`, tabela: { colunas: ["Ano", "Valor", "SE", "Sul", "NE", "Norte"], casas: 0, casasCol: [null, 2],
          linhas: d.parecidos.map(p => [String(p.ano), p.valor, ...["SE", "S", "NE", "N"].map(k => p.umido[k] != null ? { h: n(p.umido[k], 0) + "%" } : null)]) }, nota: `Média de 3 meses mais próxima da de hoje (${sn(d.tres_meses, 2)}); ENA de nov a abr seguinte, % da MLT. É leitura, não previsão.` }] : []),
      ...(d.tabela ? [{ titulo: `Histórico completo em tabela (${d.tabela.anos[d.tabela.anos.length - 1]}–${d.tabela.anos[0]})`, html: tabelaHist(x, d.tabela) }] : [])],
    origem: `<h4>De onde vem</h4><p><code>clima.json</code> da Hidrologia do app (NOAA: CPC, PSL, NCEI; ERSST). Mensal desde ${rot(d.serie.inicio)}. O que a literatura associa a cada índice é resumido de estudos publicados e não foi verificado, exceto em "O que medimos".</p>` };
}
function abaClima(el) {
  el.innerHTML = `<p class="fraco">Carregando os índices de clima…</p>`;
  carregarClima().then(() => { if (el.isConnected) montarClima(el); }).catch(e => { el.innerHTML = `<p class="aviso-faixa">Não foi possível carregar o clima: ${esc(e.message)}</p>`; });
}
const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const emitidaPt = t => { if (!t) return "—"; const [mes, ano] = String(t).split(" "), i = MESES_EN.indexOf(mes); return i < 0 ? t : `${Q.u.MESL[i]} de ${ano}`; };
function leituraClima() {
  const I = CL.indices, n34 = I.nino34_rel, info = k => INFO.find(x => x.k === k), prox = CL.cpc_forca.linhas[1] || CL.cpc_forca.linhas[0], fasesCpc = CL.cpc_fases.linhas;
  const sobe = n34.variacao_3m > 0.1 ? "subindo" : n34.variacao_3m < -0.1 ? "caindo" : "estável", ultEN = fasesCpc.filter(l => l.valores[2] >= 50).pop();
  const forteEN = n34.valor >= 1.5 || (prox && prox.valores[7] + prox.valores[8] >= 50);
  const g = I.grad_atl, tn = I.tna, ts = I.tsa, d = I.dmi, a = I.aao, p = I.pdo, am = I.amo_rel, oposta = (p.valor <= -0.5 && n34.valor >= 0.5) || (p.valor >= 0.5 && n34.valor <= -0.5);
  return [
    ["pacifico", "nino34_rel", { estado: `<b>${faseEnso(n34.valor)}</b> e ${sobe}: Niño 3.4 relativo ${sn(n34.valor, 2)} em ${rot(n34.ultimo_mes)}, maior que ${n(n34.percentil, 0)}% dos meses desde 1950.${prox ? ` CPC: ${prox.valores[8]}% de chance de passar de 2,0 em ${prox.trimestre}` : ""}${ultEN ? `; El Niño provável até ${ultEN.trimestre}.` : "."}`,
      implica: forteEN ? "Nos 6 El Niños fortes desde 1961, a ENA do <b>Sul</b> e do <b>SE-sul</b> veio acima do que a persistência previa e a do <b>Norte</b>, abaixo. A direção é confiável, o tamanho não. Os anos similares ganham peso no Sul e no Norte." : n34.valor >= 0.5 ? "El Niño mais fraco: o Sul tende a ficar acima do normal, mas o sinal é menor e menos consistente." : n34.valor <= -0.5 ? "La Niña: efeito fraco e disperso na ENA; no histórico, só o Nordeste ficou abaixo do normal na La Niña fraca." : "ENSO neutro: sem sinal climático relevante; vale a persistência.", forte: forteEN }],
    ["atlantico", "grad_atl", { estado: `<b>${info("grad_atl").fase(g.valor)}</b> (gradiente ${sn(g.valor, 2)}). Os dois lados do Atlântico tropical estão ${tn.valor > 0.25 && ts.valor > 0.25 ? "quentes" : "perto do normal"} (norte ${sn(tn.valor, 2)}, sul ${sn(ts.valor, 2)}).`,
      implica: g.valor > 0.25 ? "Tende a reduzir a chuva no norte do Nordeste e a ENA do <b>Norte</b> (é a segunda variável do modelo do Norte em teste)." : g.valor < -0.25 ? "Tende a favorecer a chuva no norte do Nordeste e a ENA do <b>Norte</b>." : "Sem sinal do Atlântico para o Norte e o Nordeste: nada a acrescentar ao ENSO.", forte: Math.abs(g.valor) > 0.25 }],
    ["indico", "dmi", { estado: `<b>${info("dmi").fase(d.valor)}</b> (${sn(d.valor, 2)}, ${d.variacao_3m > 0.1 ? "subindo" : d.variacao_3m < -0.1 ? "caindo" : "estável"}; percentil ${n(d.percentil, 0)}).`,
      implica: d.valor >= 0.4 ? "A literatura associa o IOD positivo a menos chuva na primavera em grande parte do Brasil; nos nossos testes o peso foi pequeno. Costuma andar junto com o El Niño (como em 1997)." : d.valor <= -0.4 ? "A literatura associa o IOD negativo a mais chuva no norte do Brasil; nos nossos testes o peso foi pequeno." : "Sem sinal relevante.", forte: false }],
    ["hemisferio", "aao", { estado: `<b>${info("aao").fase(a.valor)}</b> (${sn(a.valor, 2)}).`, implica: "Varia muito de um mês para outro e não teve efeito medido na ENA. Fase negativa persistente favoreceria chuva no Sul no verão (literatura).", forte: false }],
    ["decadas", "pdo", { estado: `PDO <b>${info("pdo").fase(p.valor).toLowerCase()}</b> (${sn(p.valor, 2)}); AMO ${info("amo_rel").fase(am.valor).toLowerCase()} (${sn(am.valor, 2)}).`,
      implica: oposta ? "PDO em fase oposta ao ENSO: pela literatura, isso tende a <b>atenuar</b> os impactos do evento. Ainda não testado nos nossos dados." : "Sem combinação que mude a leitura do ENSO.", forte: oposta }]];
}
// um grupo de índices (Pacífico, Atlântico…) no inspetor: o valor de cada índice, a leitura do grupo e a tabela
function itemGrupoClima(g, l) {
  const G = GRUPOS_C.find(z => z[0] === g), L = INFO.filter(x => x.g === g), I = CL.indices;
  return { id: `hyd:grupo:${g}`, titulo: `${G[1]} · ${L.length} ${L.length === 1 ? "índice" : "índices"}`, rota: "#hyd/clima", valor: `${L.length} <span class="stat-un">${L.length === 1 ? "índice" : "índices"} · valores até ${rot(I[L[0].k].ultimo_mes)}</span>`,
    chaves: L.map(x => { const d = I[x.k]; return { r: x.nome, v: sn(d.valor, 2), d: `${x.fase(d.valor)} · 3 m ${sn(d.variacao_3m, 2)}`, forte: d.peso === "cenario" || d.peso === "teste" }; }),
    resumo: `<p>${esc(G[2])}</p>${l ? `<p><b>Como está.</b> ${l.estado}</p><p><b>O que significa para a ENA.</b> ${l.implica}</p>` : ""}`,
    secoes: () => [{ titulo: "Os índices do grupo", tabela: { colunas: ["Índice", "Hoje", "3 m", "Fase", "Papel no estudo", "Pct."], esq: [3, 4],
      linhas: L.map(x => { const d = I[x.k]; return [x.nome, { h: sn(d.valor, 2) }, { h: sn(d.variacao_3m, 2) }, x.fase(d.valor), SELO[d.peso] || "—", { h: n(d.percentil, 0) }]; }) },
      nota: "Para a ficha de um índice (o que é, literatura, histórico e o que medimos), clique nele na tabela \"Os 14 índices\" da página." }],
    origem: `<h4>De onde vem</h4><p><code>clima.json</code> da Hidrologia do app (NOAA: CPC, PSL, NCEI; ERSST v6). A leitura do grupo segue as mesmas regras do clima.html do app.</p>` };
}
// Clima com páginas, como o clima.html do app: Resumo (leitura de hoje, CPC e os 14 índices) e uma página por grupo de índices,
// com a ficha de cada um na largura da página (texto, histórico em gráfico, anos parecidos e o histórico completo em tabela)
function montarClima(el) {
  const ABAS = [["resumo", "Resumo"], ...GRUPOS_C.map(g => [g[0], g[1]])];
  const ir = (aba, k) => { UI_HY.clAba = aba; desenhar(); requestAnimationFrame(() => { const f = k && el.querySelector(`#f-${k}`);
    if (f) { f.scrollIntoView({ block: "start" }); f.classList.add("hy-ficha-real"); setTimeout(() => f.classList.remove("hy-ficha-real"), 2500); } else window.scrollTo(0, 0); }); };
  const desenhar = () => {
    const aba = UI_HY.clAba || "resumo";
    el.innerHTML = `<div class="seg hy-clnav" role="tablist" aria-label="Páginas do clima">${ABAS.map(([k, t]) => `<button type="button" data-cla="${k}" data-rola aria-pressed="${k === aba}">${t}</button>`).join("")}</div><div id="cl-corpo"></div>`;
    const box = el.querySelector("#cl-corpo");
    if (aba === "resumo") resumoClima(box, ir); else grupoClima(box, aba);
    el.querySelectorAll("[data-cla]").forEach(b => b.onclick = () => ir(b.dataset.cla));
  };
  desenhar();
}
function resumoClima(box, ir) {
    const I = CL.indices, n34 = I.nino34_rel, FZ = CL.cpc_forca, FS = CL.cpc_fases;
    const CORF = ["var(--s3)", "var(--s3)", "var(--s3)", "var(--s4)", "var(--ink-4)", "var(--am)", "var(--ponta)", "var(--ruim)", "var(--v2)"];
    const NOMEF = ["La Niña muito forte (≤ −2,0)", "La Niña muito forte", "La Niña forte (−1,5 a −1,0)", "La Niña fraca/moderada", "Neutro", "El Niño fraco (0,5 a 1,0)", "El Niño moderado (1,0 a 1,5)", "El Niño forte (1,5 a 2,0)", "El Niño muito forte (≥ 2,0)"];
    box.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Leitura de hoje</h2><span class="fraco">valores até ${rot(n34.ultimo_mes)} · CPC de ${esc(emitidaPt(FS.emitida))}</span></div>
        <div class="hy-leit">${leituraClima().map(([g, k0, l]) => { const G = GRUPOS_C.find(z => z[0] === g);
          return `<div class="hy-leit-it"><div class="hy-leit-g"><b>${G[1]}</b><button type="button" class="link" data-irg="${g}" data-rola>ver índices →</button></div>
            <div><span class="hy-rot">Como está</span>${l.estado}</div><div class="hy-implica${l.forte ? " forte" : ""}"><span class="hy-rot">O que significa para a ENA</span>${l.implica}</div></div>`; }).join("")}</div></div>
      <div class="bdes hy-clima2"><div class="cartao"><div class="cartao-cab"><h2>Previsão oficial do ENSO · CPC/NOAA</h2><span class="fraco">chance de cada fase e intensidade</span></div><div id="g-cpc"></div>
          <h3 class="pf-h3 pf-sep">Em números</h3>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th>Trimestre</th><th class="num">La Niña</th><th class="num">Neutro</th><th class="num">El Niño</th><th class="num">RONI ≥ 2,0</th></tr></thead>
          <tbody>${FS.linhas.map((l, i) => `<tr><td>${l.trimestre}</td><td class="num">${l.valores[0]}%</td><td class="num">${l.valores[1]}%</td><td class="num forte">${l.valores[2]}%</td><td class="num">${FZ.linhas[i] ? FZ.linhas[i].valores[8] + "%" : "—"}</td></tr>`).join("")}</tbody></table></div>
          <p class="cartao-nota">O CPC verifica as previsões pelo RONI (Niño 3.4 relativo, a mesma ideia do índice que usamos). Um RONI acima de 2,0 seria o maior desde 1950: o máximo de 1950–2025 foi 1,92 (fev/1983). Emitida em ${esc(emitidaPt(FS.emitida))}; trimestres móveis (SON = set–out–nov), atualizada na segunda quinta-feira de cada mês.</p></div>
        <div class="cartao"><div class="cartao-cab"><h2>Os 14 índices</h2><span class="fraco">clique para a ficha</span></div>
          <table class="tab hy-14"><thead><tr><th>Índice</th><th class="num">Hoje</th><th class="num" data-dica="variação em 3 meses">3 m</th><th>Fase</th><th class="num" data-dica="percentil desde 1950">Pct.</th></tr></thead>
          <tbody>${GRUPOS_C.map(([g, nome]) => `<tr class="hy-14g"><td colspan="5">${nome}</td></tr>` + INFO.filter(x => x.g === g).map(x => { const d = I[x.k], f = x.fase(d.valor), tom = /El Niño|quente|positiv|norte mais/i.test(f) ? "hy-q" : /La Niña|frio|negativ|sul mais/i.test(f) ? "hy-f" : "";
            return `<tr data-g="${g}" data-irk="${x.k}" data-rola tabindex="0" class="hy-14l" data-dica="${esc(`${x.nome}: abrir a ficha na página do grupo`)}"><td>${esc(x.nome)}${d.peso === "cenario" ? ' <span class="hy-selo c">cenário</span>' : d.peso === "teste" ? ' <span class="hy-selo t">em teste</span>' : d.peso === "referencia" ? ' <span class="hy-selo r">ref.</span>' : ""}</td><td class="num forte ${tom}">${sn(d.valor, 2)}</td><td class="num hy-3m">${sn(d.variacao_3m, 2)}</td><td class="hy-fase ${tom}">${esc(f)}</td><td class="num fraco">${n(d.percentil, 0)}</td></tr>`; }).join("")).join("")}</tbody></table>
          <p class="cartao-nota">Cor do valor: <span class="hy-q">lado quente/El Niño</span>, <span class="hy-f">lado frio/La Niña</span>. 3 m: variação em 3 meses; Pct.: percentil desde 1950. Clique num índice para a ficha dele, na página do grupo (histórico em gráfico e em tabela, literatura e o que medimos). Selos: cenário (entra no cenário), em teste (modelo-sombra), ref. (referência oficial); sem selo, só contexto.</p></div></div>
      ${cartaoFontes()}`;
    Q.grafico(box.querySelector("#g-cpc"), { xs: FZ.linhas.map(l => l.trimestre), rotX: String, h: 230, y0: 0, y1: 100, larguraRot: 28,
      series: [8, 7, 6, 5, 4, 3, 2].map(j => ({ nome: NOMEF[j], cor: CORF[j], tipo: "pilha", v: FZ.linhas.map(l => l.valores[j] + (j === 2 ? l.valores[1] + l.valores[0] : 0)), fmt: v => n(v, 0) + "%" })), fmtY: v => n(v, 0) + "%" });
    box.querySelectorAll("[data-irg]").forEach(b => b.onclick = () => ir(b.dataset.irg));
    box.querySelectorAll("[data-irk]").forEach(r => { const vai = () => ir(r.dataset.g, r.dataset.irk); r.onclick = vai; r.onkeydown = e => { if (e.key === "Enter") vai(); }; });
}
// fontes citadas nas fichas (as mesmas do clima.html do app) e quais cada índice cita
const FONTES_C = {
  cptec: ["CPTEC/INPE, Painel El Niño (boletim mensal)", "https://clima.cptec.inpe.br/gpc/pdf/painel_el_nino_boletim_mensal_no_02.pdf"],
  ana: ["ANA, Painel El Niño (jun/2026)", "https://www.gov.br/ana/pt-br/assuntos/noticias-e-eventos/noticias/ana-reforca-monitoramento-de-rios-e-reservatorios-diante-da-chegada-do-el-nino/painel-el-nino-junho-26.pdf"],
  epcp: ["Frontiers in Earth Science (2024): El Niño do leste × do centro e a chuva na América do Sul", "https://frontiersin.org/journals/earth-science/articles/10.3389/feart.2024.1134782/full"],
  dipolo: ["Repositório UFPA: gradiente de TSM do Atlântico e chuva no Nordeste", "https://www.repositorio.ufpa.br/bitstream/2011/6310/1/Artigo_ModelosAcopladosIPCCAR4.pdf"],
  zcas: ["Annales Geophysicae (2008): TSM do Atlântico Sul subtropical e a chuva na América do Sul", "https://angeo.copernicus.org/articles/26/3457/2008"],
  iod: ["Atmosphere/MDPI (2021): Dipolo do Índico e a chuva na América do Sul", "https://www.mdpi.com/2073-4433/12/11/1437"],
  aao: ["Repositório UFSC: Oscilação Antártica e a chuva no Sul do Brasil (2001–2020)", "https://repositorio.ufsc.br/handle/123456789/233966"],
  pdo: ["International Journal of Climatology: a PDO modula as teleconexões do ENSO na América do Sul", "https://openpolar.no/Record/crwiley:10.1002%2Fjoc.1824"],
  amo: ["Water Resources Research (2024): AMO, PDO e as vazões no Brasil", "https://cris.unibo.it/bitstream/11585/1012402/1/2024_Chagas_WaterResourcesResearch_2.pdf"],
  cpc_oni: ["CPC/NOAA: ONI e RONI", "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/"],
  cpc_prob: ["CPC/NOAA: probabilidades oficiais do ENSO", "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/probabilities/"],
  psl: ["NOAA PSL: séries de índices climáticos", "https://psl.noaa.gov/data/timeseries/month/"],
  ersst: ["NOAA ERSST v6 (temperatura da superfície do mar)", "https://psl.noaa.gov/data/gridded/data.noaa.ersst.v6.html"] };
const CITA_C = { nino34_rel: ["cptec", "ana"], roni: ["cpc_oni"], oni: ["cpc_oni"], nino12: ["epcp"], soi: ["cpc_oni"], tna: ["dipolo"], tsa: ["dipolo"], grad_atl: ["dipolo"], atl_sul_se: ["zcas"], dmi: ["iod"], aao: ["aao"], pdo: ["pdo"], amo_rel: ["amo"], amo_ncei: ["amo"] };
const linkF = k => `<a href="${FONTES_C[k][1]}" target="_blank" rel="noopener">${esc(FONTES_C[k][0])}</a>`;
const cartaoFontes = () => `<div class="cartao"><div class="cartao-cab"><h2>Fontes</h2><span class="fraco">abrem em outra aba</span></div>
  ${[["Dados e índices oficiais", ["cpc_oni", "cpc_prob", "psl", "ersst"]], ["Estudos e boletins citados nas fichas", ["cptec", "ana", "epcp", "dipolo", "zcas", "iod", "aao", "pdo", "amo"]]].map(([t, ks]) => `<h3 class="pf-h3">${t}</h3><ul class="hy-fontes">${ks.map(k => `<li>${linkF(k)}</li>`).join("")}</ul>`).join("")}
  <p class="cartao-nota">O que a literatura associa a cada índice é resumido de estudos publicados e não foi verificado por nós, exceto onde dito "o que medimos". As medições usam 1931–2026 (ou desde o início de cada série), correlações de Spearman entre o índice dos 3 meses até um mês e a ENA de 1 a 6 meses depois, com correção para os milhares de testes do estudo.</p></div>`;
function fichaClima(x) {
  const d = CL.indices[x.k], f = x.fase(d.valor), tom = /El Niño|quente|positiv|norte mais/i.test(f) ? "hy-q" : /La Niña|frio|negativ|sul mais/i.test(f) ? "hy-f" : "";
  const selo = d.peso === "cenario" ? ' <span class="hy-selo c">entra no cenário</span>' : d.peso === "teste" ? ' <span class="hy-selo t">em teste (modelo-sombra)</span>' : d.peso === "referencia" ? ' <span class="hy-selo r">referência oficial</span>' : ' <span class="hy-selo r">só contexto</span>';
  const med = d.medido && Object.keys(d.medido).length ? ["SE", "S", "NE", "N"].filter(k => d.medido[k]).map(k => { const r = d.medido[k]; return `<tr><td>${SUBN4[k]}</td><td class="num">${sn(r.r, 2)}</td><td>${esc(r.mes_indice)} → ${esc(r.mes_alvo)}</td><td>${r.significativo ? `sim (${r.n_sig})` : "não"}</td></tr>`; }).join("") : "";
  const mesH = Q.u.MESC[+d.ultimo_mes.slice(5, 7) - 1];
  const par = d.parecidos && d.parecidos.length ? d.parecidos.map(p => `<tr><td>${p.ano}</td><td class="num">${sn(p.valor, 2)}</td>${["SE", "S", "NE", "N"].map(k => `<td class="num">${p.umido[k] != null ? n(p.umido[k], 0) + "%" : "—"}</td>`).join("")}</tr>`).join("") : "";
  return `<div class="cartao hy-ficha" id="f-${x.k}"><div class="cartao-cab"><h2>${esc(x.nome)}${selo}</h2><span class="fraco">${esc(x.unid)}</span></div>
    <p class="hy-hoje"><b>Hoje (${rot(d.ultimo_mes)}):</b> <span class="${tom}"><b>${sn(d.valor, 2)}</b> · ${esc(f)}</span> · média de 3 meses ${sn(d.tres_meses, 2)} · variação em 3 meses ${sn(d.variacao_3m, 2)} · maior que ${n(d.percentil, 0)}% dos meses desde 1950.</p>
    <div class="bdes fd-in"><div class="hy-ficha-txt"><h4>O que é</h4><p>${esc(x.oque)}</p><h4>O que a literatura associa ao Brasil</h4><p>${esc(x.lit)}</p>${(CITA_C[x.k] || []).length ? `<p class="hy-cita">Fontes: ${CITA_C[x.k].map(linkF).join("; ")}</p>` : ""}<h4>Papel no estudo</h4><p>${esc(x.papel)}</p>
        ${med ? `<h4>O que medimos</h4><table class="tab hy-mini"><thead><tr><th>Subsistema</th><th class="num">Correlação</th><th>Índice → ENA</th><th>Significativa</th></tr></thead><tbody>${med}</tbody></table><p class="det-nota">Spearman entre o índice dos 3 meses até um mês e a ENA de 1 a 6 meses depois, com correção para os milhares de testes do estudo.</p>` : ""}</div>
      <div><div id="fg-${x.k}"></div><p class="det-nota">Mensal desde ${rot(d.serie.inicio)}; azul: os últimos 24 meses; tracejado: limiares de fase.</p>
        ${par ? `<h4>Anos com valor parecido em ${mesH} e o período úmido seguinte</h4><table class="tab hy-mini"><thead><tr><th>Ano</th><th class="num">Valor</th><th class="num">SE</th><th class="num">Sul</th><th class="num">NE</th><th class="num">Norte</th></tr></thead><tbody>${par}</tbody></table>
          <p class="det-nota">Média de 3 meses mais próxima da de hoje (${sn(d.tres_meses, 2)}); ENA de nov a abr seguinte, % da MLT. É leitura, não previsão.</p>` : ""}</div></div>
    ${d.tabela ? `<details class="rec-in" data-hist="${x.k}"${ABERTO_H["hist-" + x.k] ? " open" : ""}><summary>Histórico completo em tabela (${d.tabela.anos[d.tabela.anos.length - 1]}–${d.tabela.anos[0]})</summary>${tabelaHist(x, d.tabela)}</details>` : ""}</div>`;
}
function grupoClima(box, g) {
  const G = GRUPOS_C.find(z => z[0] === g), L = INFO.filter(x => x.g === g), I = CL.indices, l = (leituraClima().find(z => z[0] === g) || [])[2];
  box.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>${G[1]}: os índices, um a um</h2><span class="fraco">${L.length} ${L.length === 1 ? "índice" : "índices"} · valores até ${rot(I[L[0].k].ultimo_mes)}</span></div>
      <p class="hy-leitura">${esc(G[2])}</p>${l ? `<div class="hy-leit hy-leit-2"><div><span class="hy-rot">Como está</span>${l.estado}</div><div class="hy-implica${l.forte ? " forte" : ""}"><span class="hy-rot">O que significa para a ENA</span>${l.implica}</div></div>` : ""}
      ${L.length > 1 ? `<p class="fraco hy-sub hy-pulos">Ir para: ${L.map(x => `<a href="#" data-f="${x.k}">${esc(x.nome)}</a>`).join(" · ")}</p>` : ""}</div>
    ${L.map(fichaClima).join("")}${cartaoFontes()}`;
  L.forEach(x => itemIndice(x).grafico(box.querySelector(`#fg-${x.k}`)));
  box.querySelectorAll("details[data-hist]").forEach(d => d.addEventListener("toggle", () => { ABERTO_H["hist-" + d.dataset.hist] = d.open; }));
  box.querySelectorAll("[data-f]").forEach(a => a.onclick = e => { e.preventDefault(); const f = box.querySelector(`#f-${a.dataset.f}`); if (f) f.scrollIntoView({ behavior: "smooth", block: "start" }); });
}

/* ---------------- Desempenho e rodadas (index do app): CRPSS do modelo-v1 por antecedência → modelos-sombra 2026/27 →
 * registro das rodadas ---------------- */
function abaDesempenhoHyd(el) {
  const desenhar = () => {
    const H = P.habilidade || {}, R = X.R, sh = R.sombra || [], hs = [1, 2, 3, 4, 5, 6], RS = P.rodadas || [];
    const COR4 = { SE: "var(--s1)", S: "var(--s3)", NE: "var(--s4)", N: "var(--s2)" };
    const grupos = [...new Set(sh.map(s => `${s.nome}|${s.modelo}|${s.gatilho ?? ""}`))], linhas = [];
    ["S", "SE-sul", "SE", "N"].forEach(nome => { if (!grupos.some(g => g.startsWith(nome + "|"))) return;
      const v1 = R.previsoes.filter(p => p.nome === nome);
      linhas.push(`<tr class="hy-ini"><td>${NOME[nome]} · <b>modelo-v1</b></td>${hs.map(h => { const p = v1.find(q => q.h === h); return `<td class="num">${p ? `${n(p.media, 0)}%<small>${n(p.p10, 0)}–${n(p.p90, 0)}</small>` : "—"}</td>`; }).join("")}</tr>`);
      grupos.filter(g => g.startsWith(nome + "|")).forEach(g => { const [, mod, gat] = g.split("|");
        linhas.push(`<tr><td>${NOME[nome]} · ${esc(mod)}${gat ? ` <span class="fraco">(gatilho ${gat === "mes" ? "último mês" : "3 meses"})</span>` : ""}</td>${hs.map(h => { const s = sh.find(q => `${q.nome}|${q.modelo}|${q.gatilho ?? ""}` === g && q.h === h); return `<td class="num">${s ? `${n(s.media, 0)}%<small>${n(s.p10, 0)}–${n(s.p90, 0)}</small>` : "—"}</td>`; }).join("")}</tr>`); }); });
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Desempenho do modelo-v1 · ganho sobre a climatologia dos últimos 30 anos</h2><span class="fraco">CRPSS por antecedência</span></div><div id="g-crpss"></div>
        <p class="cartao-nota">CRPSS = 1 − erro probabilístico do modelo ÷ erro da climatologia; acima de 0, o modelo ganha. Fora da amostra: cada previsão de 1961 a 2025 usou só o que existia na data. No Sudeste, a persistência no subsistema inteiro; a versão em blocos soma +0,005. A dica traz o intervalo de 90% de cada subsistema.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Modelos-sombra ${R.emissao.slice(0, 4)}/${String(+R.emissao.slice(0, 4) + 1).slice(2)}</h2><span class="fraco">% da MLT · rodam ao lado, não entram no número</span></div>
        <p class="fraco hy-sub">Variantes registradas na rodada de ${rot(R.emissao)}${X.A ? ` (sem os dias de ${rot(X.A.mes)})` : ""}, para comparar com o realizado ao longo deste El Niño. Não são a projeção oficial.</p>
        ${linhas.length ? `<div class="tab-rola livre"><table class="tab"><thead><tr><th>Subsistema · modelo</th>${hs.map(h => `<th class="num">${rot(somaMes(R.emissao, h))}</th>`).join("")}</tr></thead><tbody>${linhas.join("")}</tbody></table></div>` : `<p class="fraco">Sem modelo-sombra nesta rodada.</p>`}
        <p class="cartao-nota">T2: persistência ajustada pelos anos de ENSO mais parecidos, só em regime forte (no Sul ganhou 9% sobre a persistência nos eventos fortes, 1961–2025). T7: persistência + ENSO e gradiente do Atlântico (no Norte ganhou 1,9% em todos os anos e 9,5% nos eventos fortes). Fora do regime forte, o T2 é igual ao modelo-v1. Embaixo de cada %, a faixa p10–p90.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Rodadas</h2><span class="fraco">${RS.length} ${RS.length === 1 ? "rodada registrada" : "rodadas registradas"}</span></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Emissão</th><th>Registrada em</th><th>Versão</th><th>Tipo</th><th class="num">Niño 3.4 rel. (3 meses)</th><th>Regime</th></tr></thead>
        <tbody>${RS.slice().reverse().map(r => `<tr><td>${rot(r.emissao)}</td><td>${dh(r.registrada_em)}</td><td>${esc(r.versao)}</td><td>${esc(r.tipo)}</td><td class="num">${n(r.nino3m, 2)}</td><td>${esc(r.regime)}</td></tr>`).join("")}</tbody></table></div>
        <p class="cartao-nota">Cada rodada fica registrada com os insumos (último mês de ENA e de temperatura do mar, hashes dos arquivos), para refazer o número depois.</p></div>`;
    const subs = ["SE", "S", "NE", "N"].filter(k => H[k]);
    if (subs.length) Q.grafico(el.querySelector("#g-crpss"), { xs: H[subs[0]].h, rotX: h => String(h), rotSempre: h => [1, 3, 6, 9, 12, 15, 18].includes(h), rotDica: h => `${h} ${h === 1 ? "mês" : "meses"} de antecedência`, h: 250, larguraRot: 24,
      series: [...subs.map(k => ({ nome: NOME[k], cor: COR4[k], v: H[k].crpss, pontos: true, larg: 2, fim: NOME[k].split("/")[0], fmt: v => sn(v, 3) })),
        ...subs.map(k => ({ nome: `${NOME[k]} · intervalo de 90%`, cor: COR4[k], v: H[k].ic05, semLegenda: true, naDica: true, semEscala: true, opac: 0, fmt: v => { const i = H[k].ic05.indexOf(v); return `${sn(v, 3)} a ${sn(H[k].ic95[i], 3)}`; } }))],
      refs: [{ v: 0, nome: "igual à climatologia" }], casas: 3, fmtY: v => n(v, 2) });
  };
  desenhar();
}

/* ---------------- Metodologia e Fundamentos (metodologia.html e fundamentos.html do app, texto copiado em metodologia/):
 * aqui só se preenchem as tabelas e os gráficos que no app são feitos por script, com metodologia.json e fundamentos.json ---- */
const NOME_M = { SE: "Sudeste", S: "Sul", NE: "Nordeste", N: "Norte", "SE-sul": "SE-sul", "SE-resto": "SE-resto" };
const COR_SUB = { SE: "var(--s1)", S: "var(--s3)", NE: "var(--s4)", N: "var(--s2)", "SE-sul": "var(--s5)", "SE-resto": "var(--ruim)" };
const trocaSvg = (raiz, id) => { const s = raiz.querySelector("#" + id); if (!s) return null; const d = document.createElement("div"); d.id = id; s.replaceWith(d); return d; };
const tdN = (v, c = 1, suf = "") => `<td class="num">${v == null ? "—" : n(v, c) + suf}</td>`;
function preencherMetHyd(raiz) {
  Q.json("hydro_inflow_similarity/metodologia.json").then(MET => {
    const E = MET.exemplo, ult = MET.rodadas[MET.rodadas.length - 1], set = (id, h) => { const x = raiz.querySelector("#" + id); if (x) x.innerHTML = h; };
    set("m-meta", `<span class="fraco">Última rodada: ${rot(ult.emissao)} (${dataBr(ult.registrada_em)}) · ENA: ONS 1931–hoje · Clima: NOAA ERSST v6</span>`);
    const media3 = a => a.reduce((x, y) => x + y, 0) / a.length;
    const ex = [["1", "ENA do SE-sul nos 3 meses até a emissão", E.meses.map((m, i) => `${rot(m)} ${n(E.pct[i], 1)}%`).join(" · ")], ["2", "Normal de 30 anos desses meses", E.normal.map(v => n(v, 1) + "%").join(" · ")],
      ["3", "Anomalia inicial x = log(média ÷ normal)", `log(${n(media3(E.pct), 1)} ÷ ${n(media3(E.normal), 1)}) = ${n(E.x, 3)}`], ["4", `Memória ajustada para emissões de ${Q.u.MESL[+E.emissao.slice(5, 7) - 1]}, 1 mês à frente (${E.n_pares} pares)`, `a = ${sn(E.a, 3)} · b = ${n(E.b, 3)}`],
      ["5", "Ponto em log: a + b · x", `${sn(E.a, 3)} + ${n(E.b, 3)} × ${n(E.x, 3)} = ${n(E.ponto_log, 3)}`], ["6", `Normal de 30 anos de ${rot(E.alvo)}`, `${n(E.normal_alvo, 1)}% da MLT`],
      ["7", "Mediana: normal × e^ponto", `${n(E.normal_alvo, 1)} × e^${n(E.ponto_log, 3)} = ${n(E.mediana, 1)}%`], ["8", `Membros = mediana × e^(erros históricos; desvio ${n(E.dp_residuos, 3)})`, `média <b>${n(E.media, 1)}%</b> · p10–p90 ${n(E.p10, 0)}–${n(E.p90, 0)}% · ${n(E.media / 100 * E.mlt_alvo, 0)} MWmed`],
      ["9", `Anos similares (Niño 3.4 de ${n(E.n3, 2)}, ${E.dn3 >= 0 ? "subindo" : "caindo"} ${sn(E.dn3, 2)} em 3 meses)`, `${E.anos.map(a => a.ano).join(", ")} → recomposição <b>${n(E.media_similares, 1)}%</b>`]];
    if (E.realizado != null) ex.push(["10", `Realizado em ${rot(E.alvo)}${E.realizado_parcial ? " (parcial)" : ""}`, `<b>${n(E.realizado, 1)}%</b>`]);
    set("memorial", ex.map(([k, t, v]) => `<tr><td>${k}</td><td>${t}</td><td class="num">${v}</td></tr>`).join(""));
    set("tab-ex-sim", E.anos.map(a => `<tr><td>${a.ano}</td>${tdN(a.pct, 1, "%")}${tdN(a.normal_epoca, 1, "%")}${tdN(a.razao, 3)}${tdN(a.hoje, 1, "%")}</tr>`).join("") + `<tr class="sim-tot"><td>Média</td><td></td><td></td><td></td>${tdN(E.media_similares, 1, "%")}</tr>`);
    if (E.realizado != null) set("nota-ex", `Em ${rot(E.alvo)}${E.realizado_parcial ? " (parcial)" : ""}, o SE-sul está em ${n(E.realizado, 1)}%: modelo-v1 ${n(E.media, 1)}%, recomposição ${n(E.media_similares, 1)}%. Em ${rot(E.emissao)} o Niño 3.4 relativo de 3 meses estava em ${n(E.n3, 2)}, abaixo de 1,5, e a camada de El Niño forte não estava ativa.`);
    const D = MET.desempenho, rotulo = { CH: "Climatologia histórica (desde 1931)", PER: "<b>Modelo-v1 (persistência ajustada)</b>", SIM: "Anos similares (recomposição)" }, cl = d => d.ic05 > 0 ? " bom" : d.ic95 < 0 ? " ruim" : "";
    set("tab-desemp", ["PER", "SIM", "CH"].map(m => `<tr${m === "PER" ? ' class="sim-tot"' : ""}><td>${rotulo[m]}</td>${["SE", "S", "NE", "N"].map(k => { const d = D.find(q => q.metodo === m && q.nome === k); return d ? `<td class="num${cl(d)}">${sn(d.crpss * 100, 1)}%</td>` : "<td>—</td>"; }).join("")}</tr>`).join(""));
    const S2 = MET.similares_desempenho, nomes = ["S", "N", "SE-sul", "SE", "SE-resto", "NE"];
    set("tab-sim", [["El Niño forte", "Em El Niño forte"], ["El Niño (N≥0,5)", "Em El Niño (Niño 3.4 ≥ 0,5)"], ["todos", "Em todos os anos"]].map(([rec, t]) => `<tr><td>${t}</td>${nomes.map(k => { const d = S2.find(q => q.nome === k && q.recorte === rec && q.ref === "PER"); return d ? `<td class="num${cl(d)}">${sn(d.crpss * 100, 0)}%</td>` : `<td class="num">—</td>`; }).join("")}</tr>`).join(""));
    set("tab-rod", MET.rodadas.slice().reverse().map(r => `<tr><td>${rot(r.emissao)}</td><td>${dh(r.registrada_em)}</td><td>${esc(r.versao)}</td><td>${esc(r.tipo)}</td><td>${esc(r.regime)}</td></tr>`).join(""));
    const H = MET.habilidade, g = trocaSvg(raiz, "g-hab"); set("leg-hab", "");
    if (g) Q.grafico(g, { xs: H.SE.h, rotX: h => `${h}`, rotDica: h => `${h} ${h === 1 ? "mês" : "meses"} de antecedência`, h: 220, legTitulo: "Ganho do modelo-v1 (CRPSS) por antecedência",
      series: ["SE", "S", "NE", "N"].map(k => ({ nome: NOME_M[k], cor: COR_SUB[k], v: H[k].crpss.map(v => v * 100), pontos: true, fmt: v => sn(v, 1) + "%" })), refs: [{ v: 0 }], casas: 1, fmtY: v => n(v, 0) + "%" });
  });
}
const abaMetodologiaHyd = el => Q.documento(el, { arquivo: "metodologia/hydro_inflow_similarity.html", preencher: preencherMetHyd });
/* ---------------- Fundamentos (fundamentos.html do app): cada capítulo num cartão, com os gráficos interativos do app e a
 * conclusão em destaque; o texto vem da cópia em metodologia/hydro_fundamentos.html, os números de fundamentos.json ---------- */
const UI_FD = { ub: "SE", comp: "evento", bac: "El Niño forte", traj: "SE-sul" };
let FD = null, FD_TXT = null;
const S4 = ["SE", "S", "NE", "N"];
const media = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
// barras agrupadas (SVG próprio): grupos no eixo x, uma barra por série, valor escrito em cima (opcional)
function barrasAgrupadas(box, o) {
  const S = Q.S, w = Math.max(320, Math.round(box.clientWidth) || 1040), h = o.h || 250, m = { l: 44, r: 10, t: 22, b: 30 }, G = o.grupos, SR = o.series;
  const vals = G.flatMap(g => SR.map(s => s.v(g))).filter(v => v != null), lo = Math.min(0, o.y0 ?? 0, ...vals), hi = Math.max(...vals, o.y1 ?? 0) * 1.08;
  box.innerHTML = `<div class="legenda-b">${SR.map(s => `<span class="leg-s"><i class="barra" style="--c:${s.cor}"></i>${esc(s.nome)}</span>`).join("")}</div><svg viewBox="0 0 ${w} ${h}" class="bsvg" role="img" aria-label="${esc(o.titulo || "")}"></svg>`;
  const svg = box.querySelector("svg"), y = v => m.t + (h - m.t - m.b) * (1 - (v - lo) / (hi - lo)), gw = (w - m.l - m.r) / G.length;
  const passo = (hi - lo) > 3 ? (hi - lo > 150 ? 50 : hi - lo > 30 ? 10 : 1) : 0.2;
  for (let t = Math.ceil(lo / passo) * passo; t <= hi; t += passo) { S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), class: Math.abs(t) < 1e-9 ? "g-zero" : "g-grade" }); S(svg, "text", { x: m.l - 6, y: y(t) + 3.5, "text-anchor": "end", class: "g-eixo" }, (o.fmtY || (v => n(v, passo < 1 ? 1 : 0)))(t)); }
  (o.refs || []).forEach(r => S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(r), y2: y(r), class: "g-ref" }));
  G.forEach((g, i) => { const bw = Math.max(4, Math.min(42, (gw - 12) / SR.length - 4)), x0 = m.l + i * gw + (gw - bw * SR.length - 4 * (SR.length - 1)) / 2;
    SR.forEach((s, j) => { const v = s.v(g); if (v == null) return; const xx = x0 + j * (bw + 4), r = S(svg, "rect", { x: xx, y: y(Math.max(v, 0)), width: bw, height: Math.max(0.8, Math.abs(y(v) - y(0))), fill: s.cor, rx: 2, opacity: o.opac ? o.opac(g) : 1 });
      if (o.valores) S(svg, "text", { x: xx + bw / 2, y: v >= 0 ? y(v) - 4 : y(v) + 12, "text-anchor": "middle", class: "g-val" }, (o.fmt || (q => n(q, 0)))(v));
      Q.dica(r, `<b>${esc(o.rotG(g))}</b> · ${esc(s.nome)}: ${(o.fmt || (q => n(q, 0)))(v)}`); });
    S(svg, "text", { x: m.l + i * gw + gw / 2, y: h - 10, "text-anchor": "middle", class: "g-eixo forte" }, o.rotG(g)); });
}
// pontos por grupo (cada ponto um ano) com o traço da mediana
function pontosGrupos(box, o) {
  const S = Q.S, w = Math.max(300, Math.round(box.clientWidth) || 520), h = 250, m = { l: 36, r: 8, t: 12, b: 34 }, G = o.grupos, todos = G.flatMap(g => g.pts.map(p => p.v));
  const hi = Math.max(...todos, 100) * 1.06, y = v => m.t + (h - m.t - m.b) * (1 - v / hi), gw = (w - m.l - m.r) / G.length, med = a => { const s = a.slice().sort((x, z) => x - z), k = s.length / 2; return s.length ? (s.length % 2 ? s[Math.floor(k)] : (s[k - 1] + s[k]) / 2) : null; };
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="bsvg" role="img" aria-label="${esc(o.titulo)}"></svg>`; const svg = box.firstElementChild;
  const passo = hi > 220 ? 50 : 50; for (let t = 0; t <= hi; t += passo) { S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(t), y2: y(t), class: "g-grade" }); S(svg, "text", { x: m.l - 5, y: y(t) + 3.5, "text-anchor": "end", class: "g-eixo" }, n(t, 0)); }
  S(svg, "line", { x1: m.l, x2: w - m.r, y1: y(100), y2: y(100), class: "g-ref" });
  G.forEach((g, i) => { const cx = m.l + i * gw + gw / 2, vs = g.pts.map(p => p.v), md = med(vs);
    if (md != null) { S(svg, "line", { x1: cx - gw * 0.32, x2: cx + gw * 0.32, y1: y(md), y2: y(md), stroke: "var(--ink)", "stroke-width": 2.5 }); }
    g.pts.forEach((p, j) => { const dx = (j % 7 - 3) * Math.min(5, gw / 16), c = S(svg, "circle", { cx: cx + dx, cy: y(p.v), r: g.forte ? 4.2 : 3, fill: g.forte ? "var(--s1)" : "var(--ink-4)", opacity: g.forte ? 1 : 0.8, class: "bmini-pt" });
      Q.dica(c, `<b>${p.ano}/${String(p.ano + 1).slice(2)}</b> · ${esc(g.nome)}<br>${n(p.v, 0)}% da MLT`); });
    S(svg, "text", { x: cx, y: h - 18, "text-anchor": "middle", class: "g-eixo" }, g.curto); S(svg, "text", { x: cx, y: h - 5, "text-anchor": "middle", class: "g-eixo" }, `n=${vs.length}${md != null ? ` · ${n(md, 0)}%` : ""}`); });
}
// faixa por bacia: ponto = mediana na fase, barra = p10–p90, traço = mediana dos anos neutros
function faixasBacias(box, classe) {
  const S = Q.S, B = FD.bacias_fase[classe].slice().sort((a, b) => b.mediana - a.mediana), w = Math.max(360, Math.round(box.clientWidth) || 1040), lh = 23, m = { l: 170, r: 16, t: 8, b: 28 }, h = m.t + B.length * lh + m.b;
  const hi = Math.max(150, ...B.map(b => b.p90)) * 1.04, x = v => m.l + (w - m.l - m.r) * v / hi;
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="bsvg" role="img" aria-label="ENA por bacia em ${esc(classe)}"></svg>`; const svg = box.firstElementChild;
  for (let t = 0; t <= hi; t += 50) { S(svg, "line", { x1: x(t), x2: x(t), y1: m.t, y2: h - m.b, class: "g-grade" }); S(svg, "text", { x: x(t), y: h - 8, "text-anchor": "middle", class: "g-eixo" }, n(t, 0) + "%"); }
  S(svg, "line", { x1: x(100), x2: x(100), y1: m.t, y2: h - m.b, class: "g-ref" });
  B.forEach((b, i) => { const yy = m.t + i * lh + lh / 2, sig = b.p < 0.05, g = S(svg, "g", { class: "bac-lin" });
    S(g, "rect", { x: 0, y: yy - lh / 2, width: w, height: lh, class: "bac-fundo" });   // realce do hover, atrás do desenho
    S(g, "text", { x: m.l - 10, y: yy + 3.5, "text-anchor": "end", class: "g-eixo" }, NB_F(b.nome));
    S(g, "line", { x1: x(b.p10), x2: x(b.p90), y1: yy, y2: yy, stroke: "var(--ink-4)", "stroke-width": 4, "stroke-linecap": "round" });
    S(g, "line", { x1: x(b.neutro), x2: x(b.neutro), y1: yy - 7, y2: yy + 7, stroke: "var(--ink-2)", "stroke-width": 1.6 });
    S(g, "circle", { cx: x(b.mediana), cy: yy, r: 5.5, fill: sig ? "var(--s1)" : "var(--ink-3)", stroke: "var(--surface)", "stroke-width": 1.5 });
    const alvo = S(g, "rect", { x: 0, y: yy - lh / 2, width: w, height: lh, fill: "transparent" });
    Q.dica(alvo, `<b>${esc(NB_F(b.nome))}</b> · ${esc(classe)} (${b.n} anos)<br>mediana ${n(b.mediana, 0)}% · p10–p90 ${n(b.p10, 0)}–${n(b.p90, 0)}%<br>anos neutros ${n(b.neutro, 0)}% · p = ${n(b.p, 3)}${sig ? " (diferença significativa)" : ""}`); });
}
const NB_F = b => b === "PARANA" ? "Paraná (incremental)" : b.toLowerCase().replace(/(^|\s)\S/g, s => s.toUpperCase()).replace("Sao", "São").replace("Paraiba", "Paraíba").replace("Paranaiba", "Paranaíba").replace("Iguacu", "Iguaçu").replace("Jacui", "Jacuí").replace("Itajai", "Itajaí").replace("Parnaiba", "Parnaíba").replace("Paraguacu", "Paraguaçu").replace("Tiete", "Tietê").replace(" Do ", " do ").replace("Vitoria", "Vitória").replace("Mucuri", "Mucuri");
function abaFundamentosHyd(el) {
  el.innerHTML = `<p class="fraco">Carregando os fundamentos…</p>`;
  Promise.all([FD ? null : Q.json("hydro_inflow_similarity/fundamentos.json").then(d => { FD = d; }), FD_TXT ? null : fetch("metodologia/hydro_fundamentos.html").then(r => r.text()).then(t => { FD_TXT = new DOMParser().parseFromString(t, "text/html"); })])
    .then(() => { if (el.isConnected) montarFund(el); }).catch(e => { el.innerHTML = `<p class="aviso-faixa">Não foi possível carregar os fundamentos: ${esc(e.message)}</p>`; });
}
function montarFund(el) {
  const T = id => FD_TXT.getElementById(id) ? FD_TXT.getElementById(id).closest("section") : null;
  const cap = id => { const s = T(id); if (!s) return { tit: "", sub: "", ttl: [], leg: [], conc: "" }; const h = s.querySelector("h2"), nn = h.querySelector(".n");
    return { n: nn ? nn.textContent : "", tit: [...h.childNodes].filter(x => !(x.classList && x.classList.contains("n"))).map(x => x.textContent).join("").trim(), sub: (s.querySelector("p.sub") || {}).innerHTML || "",
      ttl: [...s.querySelectorAll(".ttl")].map(x => x.textContent.trim()), leg: [...s.querySelectorAll("p.leg")].map(x => x.innerHTML), conc: [...s.querySelectorAll("p.conclusao")].map(x => x.innerHTML).join(" ") }; };
  const C = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"].map(cap), hero = FD_TXT.querySelector(".hero"), passos = [...FD_TXT.querySelectorAll(".passo")], aviso = FD_TXT.querySelector(".aviso");
  const cab = (c, ctl = "") => `<div class="cartao-cab"><h2>${c.n ? `<span class="fd-n">${c.n}</span>` : ""}${esc(c.tit)}</h2>${ctl ? `<div class="ctl">${ctl}</div>` : ""}</div>${c.sub ? `<p class="fraco hy-sub">${c.sub}</p>` : ""}`;
  const concl = c => c.conc ? `<p class="fd-concl">${c.conc}</p>` : "";
  const seg = (k, ops, at, rot_) => `<span class="seg mini" role="group" aria-label="${esc(rot_)}">${ops.map(([v, t]) => `<button type="button" data-fd="${k}" data-v="${esc(v)}" aria-pressed="${v === at}">${t}</button>`).join("")}</span>`;
  const desenhar = () => {
    const caps = [...C.map(c => [c.n, c.tit]), ["", "Do diagnóstico ao modelo"]];
    el.innerHTML = `<div class="doc fd-doc"><nav class="doc-ind" aria-label="Capítulos"><div class="parte">Capítulos</div>${caps.map(([nn, t], i) => `<a href="#" data-fcap="${i}"><span>${nn}</span>${esc(t)}</a>`).join("")}</nav><div class="fd-corpo">
      <p class="hy-leitura">${hero ? (hero.querySelector(".lead") || {}).innerHTML || "" : ""}</p>
      <div class="cartao">${cab(C[0])}<h3 class="pf-h3">${esc(C[0].ttl[0] || "")}</h3><div class="grade-hyd4" id="fd-normal"></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Normal (média do período)</th>${S4.map(k => `<th class="num">${NOME_M[k]}</th>`).join("")}</tr></thead><tbody id="fd-normais"></tbody></table></div>${concl(C[0])}${C[0].leg.map(l => `<p class="cartao-nota">${l}</p>`).join("")}</div>
      <div class="cartao">${cab(C[1])}<div class="cartao-cab sub"><h3 class="pf-h3">${esc(C[1].ttl[0] || "")}</h3></div>
        <div class="legenda-b"><span class="leg-s"><i class="barra" style="--c:var(--s1)"></i>El Niño forte</span><span class="leg-s"><i class="barra" style="--c:var(--s3)"></i>La Niña forte (Niño 3.4 relativo ≤ −1,0)</span><span class="leg-s"><i class="barra" style="--c:var(--ink-4)"></i>Demais anos</span><span class="leg-s"><i style="--c:var(--ink)"></i>Média móvel de 10 anos</span></div>
        <div class="grade-hyd4">${S4.map(k => `<div><div class="hyd-p-cab"><h3 class="pf-h3">${NOME_M[k]}</h3>${k === "SE" ? seg("ub", [["SE", "Agregado"], ["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"]], UI_FD.ub, "Recorte do SE") : ""}</div><div data-fu="${k}"></div></div>`).join("")}</div>
        ${C[1].leg[0] ? `<p class="cartao-nota">${C[1].leg[0]}</p>` : ""}
        <div class="cartao-cab sub fd-sep"><h3 class="pf-h3">${UI_FD.comp === "evento" ? "ENA do período úmido do evento por fase do ENSO, % da MLT" : "ENA do período úmido seguinte por fase do ENSO, % da MLT"}</h3><div class="ctl">${seg("comp", [["evento", "Úmido do evento"], ["seguinte", "Úmido seguinte"]], UI_FD.comp, "Período úmido")}</div></div>
        <div class="grade-hyd4">${S4.map(k => `<div><h3 class="pf-h3">${NOME_M[k]}</h3><div data-fc="${k}"></div></div>`).join("")}</div>
        ${C[1].leg[1] ? `<p class="cartao-nota">${C[1].leg[1]}</p>` : ""}${concl(C[1])}</div>
      <div class="cartao">${cab(C[2], seg("bac", ["El Niño forte", "El Niño moderado", "La Niña fraca", "La Niña forte"].map(v => [v, v]), UI_FD.bac, "Fase do ENSO"))}
        <h3 class="pf-h3">ENA do período úmido por bacia: ${esc(UI_FD.bac)} contra anos neutros, % da MLT</h3><div id="fd-bac"></div>
        <p class="cartao-nota">Ponto: mediana dos ${(FD.anos_fase[UI_FD.bac] || []).length} anos de ${esc(UI_FD.bac)} (${(FD.anos_fase[UI_FD.bac] || []).join(", ")}); barra: p10–p90; traço vertical: mediana dos anos neutros. <span style="color:var(--s1)">Ponto azul</span>: diferença com p &lt; 0,05 (Mann-Whitney). Paraná: incremental.</p>${concl(C[2])}</div>
      <div class="cartao">${cab(C[3])}<h3 class="pf-h3">${esc(C[3].ttl[0] || "")}</h3><div id="fd-blocos"></div>${C[3].leg[0] ? `<p class="cartao-nota">${C[3].leg[0]}</p>` : ""}${concl(C[3])}</div>
      <div class="cartao">${cab(C[4], seg("traj", [["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"], ["SE", "SE"], ["S", "S"], ["NE", "NE"], ["N", "N"]], UI_FD.traj, "Subsistema"))}
        <h3 class="pf-h3">${esc(NOME_M[UI_FD.traj])}: ENA mensal de julho do ano do evento a junho de dois anos depois, % da MLT</h3><div id="fd-traj"></div>
        <p class="cartao-nota">Cinza: os El Niños fortes, com o ano no fim da linha; azul: 2023 (moderado pelo índice relativo); laranja: 2026 (último mês parcial). Sombra: períodos úmidos (nov–abr).</p>${concl(C[4])}</div>
      <div class="cartao">${cab(C[5])}<div class="bdes fd-in"><div><h3 class="pf-h3">${esc(C[5].ttl[0] || "")}</h3><div id="fd-corr"></div>${C[5].leg[0] ? `<p class="cartao-nota">${C[5].leg[0]}</p>` : ""}</div>
        <div><h3 class="pf-h3">${esc(C[5].ttl[1] || "")}</h3><div id="fd-oni"></div>${C[5].leg[1] ? `<p class="cartao-nota">${C[5].leg[1]}</p>` : ""}</div></div>${concl(C[5])}</div>
      <div class="cartao">${cab(C[6])}<h3 class="pf-h3">${esc(C[6].ttl[0] || "")}</h3><div id="fd-mem"></div>${C[6].leg[0] ? `<p class="cartao-nota">${C[6].leg[0]}</p>` : ""}${concl(C[6])}</div>
      <div class="cartao">${cab(C[7])}<h3 class="pf-h3">${esc(C[7].ttl[0] || "")}</h3><div id="fd-pesos"></div>${C[7].leg[0] ? `<p class="cartao-nota">${C[7].leg[0]}</p>` : ""}${concl(C[7])}</div>
      <div class="cartao"><div class="cartao-cab"><h2>Do diagnóstico ao modelo</h2></div><div class="fd-passos">${passos.map(p => `<div>${p.innerHTML}</div>`).join("")}</div></div>
      ${aviso ? `<p class="cartao-nota">${aviso.textContent.trim()}</p>` : ""}</div></div>`;
    const secs = [...el.querySelectorAll(".fd-corpo > .cartao")], links = [...el.querySelectorAll("[data-fcap]")];
    links.forEach(a => a.onclick = e => { e.preventDefault(); const sec = secs[+a.dataset.fcap]; if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); });
    el._marcarCap = () => { let at = 0; secs.forEach((x, i) => { if (x.getBoundingClientRect().top < 140) at = i; }); links.forEach((a, i) => a.setAttribute("aria-current", String(i === at))); };
    el._marcarCap();
    // 1. o normal mudou
    const A = FD.anual;
    el.querySelector("#fd-normal").innerHTML = S4.map(k => `<div><h3 class="pf-h3">${NOME_M[k]} <span class="fraco">normal ${n(FD.normais["1961–1990"][k], 0)}% (1961–1990) → ${n(FD.normais["1995–2024"][k], 0)}% (1995–2024)</span></h3><div data-k="${k}"></div></div>`).join("");
    el.querySelectorAll("#fd-normal [data-k]").forEach(d => { const k = d.dataset.k; Q.grafico(d, { xs: A.anos, rotX: a => a % 20 === 0 ? String(a) : "", rotSempre: a => a % 20 === 0, rotDica: String, h: 170, y0: 0, larguraRot: 20,
      series: [{ nome: "ENA do ano", cor: "var(--ink-4)", tipo: "barra", v: A[k], fmt: pc0 }, { nome: "Normal de 30 anos", cor: "var(--s1)", v: A.normal[k], larg: 2.2, fmt: pc0 }], refs: [{ v: 100 }], fmtY: v => n(v, 0) }); });
    const rotN = { "1995–2024": "1995–2024 (normal de hoje)", "2015–2024": "2015–2024 (última década)" };
    el.querySelector("#fd-normais").innerHTML = Object.keys(FD.normais).map(p => `<tr${p.startsWith("1995") ? ' class="sim-tot"' : ""}><td>${rotN[p] || p}</td>${S4.map(k => `<td class="num">${n(FD.normais[p][k], 0)}%</td>`).join("")}</tr>`).join("");
    // 2a. cada período úmido, El Niño forte e La Niña forte em cor, média móvel de 10 anos
    const U = FD.umido_anual, cor = i => U.classe[i] === "El Niño forte" ? "var(--s1)" : U.classe[i] === "La Niña forte" ? "var(--s3)" : null;
    const y1u = Math.max(...[...S4.flatMap(k => U[k]), ...Object.values(FD.umido_blocos).flat()].filter(v => v != null));
    el.querySelectorAll("[data-fu]").forEach(d => { const k = d.dataset.fu, serie = k === "SE" && UI_FD.ub !== "SE" ? FD.umido_blocos[UI_FD.ub] : U[k];
      const mm = serie.map((_, i) => i < 9 ? null : media(serie.slice(i - 9, i + 1).filter(v => v != null)));
      Q.grafico(d, { xs: U.anos, rotX: a => a % 20 === 0 ? String(a) : "", rotSempre: a => a % 20 === 0, rotDica: a => `Úmido ${a}/${String(a + 1).slice(2)}`, h: 200, y0: 0, y1: y1u, larguraRot: 20,
        series: [{ nome: "Úmido (% da MLT)", cor: "var(--ink-4)", tipo: "barra", v: serie, corDe: (v, i) => cor(i) || "var(--ink-4)", opacDe: i => cor(i) ? 1 : 0.6, fmt: pc0 }, { nome: "Média móvel de 10 anos", cor: "var(--ink)", v: mm, larg: 1.6, fmt: pc0 }], refs: [{ v: 100 }], fmtY: v => n(v, 0),
        depois: ({ svg, S, x, y }) => U.anos.forEach((a, i) => { const c = cor(i); if (c && serie[i] != null) S(svg, "text", { x: x(i), y: y(serie[i]) - 3, "text-anchor": "middle", class: "g-val", style: `fill:${c}` }, String(a)); }) }); });
    // 2b. por fase do ENSO
    const CL5 = [["El Niño forte", "EN forte"], ["El Niño moderado", "EN mod."], ["El Niño fraco", "EN fraco"], ["Neutro", "Neutro"], ["La Niña", "La Niña"]];
    el.querySelectorAll("[data-fc]").forEach(d => { const P_ = FD.compostos[UI_FD.comp][d.dataset.fc];
      pontosGrupos(d, { titulo: `Úmido por fase do ENSO · ${NOME_M[d.dataset.fc]}`, grupos: CL5.map(([c, curto]) => ({ nome: c, curto, forte: c === "El Niño forte", pts: P_.filter(p => p.classe === c) })) }); });
    // 3. bacias
    faixasBacias(el.querySelector("#fd-bac"), UI_FD.bac);
    // 4. as duas metades do SE
    const G4 = [...FD.fortes.map(String), "neutros"], v4 = (g, k) => g === "neutros" ? FD.blocos_neutros[k] : (FD.blocos_eventos[g] || {})[k];
    barrasAgrupadas(el.querySelector("#fd-blocos"), { titulo: "SE-sul e SE-resto nos El Niños fortes", grupos: G4, rotG: g => g === "neutros" ? "anos neutros" : `${g}/${String(+g + 1).slice(2)}`, h: 260,
      series: [["SE-sul", "var(--s1)"], ["SE-resto", "var(--s3)"], ["SE", "var(--ink-4)"]].map(([k, c]) => ({ nome: k === "SE" ? "SE agregado" : k, cor: c, v: g => v4(g, k) })), refs: [100], valores: true, fmt: v => n(v, 0) + "%", opac: g => g === "neutros" ? 0.55 : 1 });
    // 5. trajetórias
    const TR = FD.trajetorias, ROT = ["jul", "ago", "set", "out", "nov", "dez", "jan", "fev", "mar", "abr", "mai", "jun"], kk = UI_FD.traj;
    Q.grafico(el.querySelector("#fd-traj"), { xs: Array.from({ length: 24 }, (_, i) => i), rotX: i => i % 3 === 0 ? `${ROT[i % 12]}${i >= 12 ? " (+1)" : ""}` : "", rotDica: i => `${ROT[i % 12]}${i >= 12 ? " (+1)" : ""}`, h: 280, y0: 0, larguraRot: 30, sombras: [[4, 9, "g-sombra"], [16, 21, "g-sombra"]],
      series: Object.entries(TR).map(([a, t]) => ({ nome: a, cor: a === "2026" ? "var(--s3)" : a === "2023" ? "var(--s1)" : "var(--ink-4)", v: t[kk], larg: a === "2026" ? 3 : a === "2023" ? 2 : 1.3, pontos: a === "2026", fim: a, semLegenda: a !== "2026" && a !== "2023", naDica: true, fmt: pc0 })), refs: [{ v: 100 }], fmtY: v => n(v, 0) });
    // 6. correlação e ONI
    const CR = FD.correlacao_set, COR_S = { SE: "var(--s1)", S: "var(--s3)", NE: "var(--s2)", N: "var(--s4)" };
    Q.grafico(el.querySelector("#fd-corr"), { xs: CR.S.mes_alvo, rotX: m => Q.u.MESC[m - 1], rotDica: m => Q.u.MESL[m - 1], h: 260, y0: -0.4, y1: 0.7, larguraRot: 24,
      series: S4.map(k => ({ nome: NOME_M[k], cor: COR_S[k], v: CR[k].r, pontos: true, fim: NOME_M[k], fmt: v => n(v, 2) })), refs: [{ v: 0 }], casas: 2, fmtY: v => n(v, 1) });
    const O = FD.oni_seguinte;
    barrasAgrupadas(el.querySelector("#fd-oni"), { titulo: "ONI no pico e no úmido seguinte", grupos: O, rotG: o => String(o.ano).slice(2), h: 260, y0: -2, refs: [-0.5],
      series: [{ nome: "Pico", cor: "var(--s3)", v: o => o.pico }, { nome: "Úmido seguinte", cor: "var(--s1)", v: o => o.seguinte }], fmt: v => n(v, 2) });
    // 7. memória
    const ME = FD.memoria, PAR = ["úmido Y → seca Y+1", "seca Y → úmido Y", "úmido Y → úmido Y+1"];
    barrasAgrupadas(el.querySelector("#fd-mem"), { titulo: "Memória entre estações", grupos: PAR, rotG: p => p.charAt(0).toUpperCase() + p.slice(1), h: 250, valores: true, fmt: v => n(v, 2),
      series: S4.map(k => ({ nome: NOME_M[k], cor: COR_S[k], v: p => ME[p][k] })) });
    // 8. pesos (tabela em calor)
    const PW = FD.pesos_t7, vars = ["N", "N·|N|", "ΔN", "grad_atl", "atl_sul_se", "pdo", "dmi"], rotV = { "N": "ENSO (N)", "N·|N|": "Intensidade", "ΔN": "Tendência", grad_atl: "Grad. Atlântico", atl_sul_se: "Atl. Sul (SE)", pdo: "PDO", dmi: "Índico (DMI)" };
    el.querySelector("#fd-pesos").innerHTML = `<div class="tab-rola livre"><table class="tab pesos aperta"><thead><tr><th></th>${vars.map(v => `<th class="num">${rotV[v]}</th>`).join("")}</tr></thead><tbody>${S4.map(k => `<tr><td>${NOME_M[k]}</td>${vars.map(v => { const x = PW[k][v], f = Math.min(1, Math.abs(x) / 0.035); return `<td class="num${f > 0.5 ? " forte" : ""}" style="background:color-mix(in oklch, ${x >= 0 ? "var(--s1)" : "var(--s3)"} ${Math.round(f * 55)}%, transparent)" data-dica="${esc(`${NOME_M[k]} · ${rotV[v]}: ${sn(x, 3)}`)}">${sn(x, 3)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
    el.querySelectorAll("[data-fd]").forEach(b => b.onclick = () => { UI_FD[b.dataset.fd] = b.dataset.v; desenhar(); });
  };
  desenhar();
  const onScroll = () => { if (!el.isConnected) { removeEventListener("scroll", onScroll); return; } if (el._marcarCap) el._marcarCap(); };
  addEventListener("scroll", onScroll, { passive: true });
}


/* ---------------- widget da Mesa: ENA % MLT por subsistema × mês (faixa de calor: abaixo × acima da MLT) ---------------- */
function widgetHyd(corpo, ctx) {
  const sel = Q.selecao(ctx.wid, { sub: "SE" }, ctx.gp), sub = SUBS.some(s => s[0] === sel.sub) ? sel.sub : "SE", meses = prev("SE").map(p => p.alvo).slice(0, { P: 5, M: 7, G: 10, GG: 13 }[ctx.tam] || 5);
  corpo.innerHTML = `<div class="wg-rola"><table class="tab whyd"><thead><tr><th>% MLT</th>${meses.map(m => `<th class="num">${rot(m).slice(0, 3)}<small>${m.slice(2, 4)}</small></th>`).join("")}</tr></thead>
    <tbody>${SUBS.map(([k, nm]) => `<tr class="${k === sub ? "lin-sel" : ""}"><th scope="row"><button type="button" class="wmk-sub" data-wsub="${k}" aria-pressed="${k === sub}" data-dica="${NOME[k]} (propaga para o grupo)">${nm}</button></th>${meses.map(m => { const p = prev(k).find(x => x.alvo === m); if (!p) return `<td class="num">—</td>`;
      const dv = Math.max(-1, Math.min(1, (p.media - 100) / 50));
      return `<td class="num hc${X.A && p.h === 0 ? " parcial" : ""}" style="--hv:${Math.abs(dv).toFixed(2)};--hc:${dv < 0 ? "var(--hy-seco)" : "var(--hy-umido)"}" ${Q.item(itemMesHyd(k, m))}>${n(p.media, 0)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="hy-leg"><span><i style="background:var(--hy-seco)"></i>abaixo da MLT</span><span><i style="background:var(--hy-umido)"></i>acima</span><span>modelo-v1 · clique abre o mês</span></div>`;
  corpo.querySelectorAll("[data-wsub]").forEach(b => b.onclick = () => Q.selecionar(ctx.wid, { sub: b.dataset.wsub }, ctx.gp));
  const a = emCurso(sub);
  ctx.pe({ quando: quando(), estado: a.media < 60 ? "alerta" : a.media < 80 ? "atencao" : "ok", estadoTxt: "Faixa: abaixo de 80% da MLT = atenção; abaixo de 60% = alerta",
    nota: `${sub === "SE" ? "SE/CO" : sub} ${rot(a.alvo)} ${n(a.media, 0)}%` });
}
const widgets = [{ id: "ena", nome: "Hidrologia · ENA", tam: "P", ordem: 50, grupo: "azul", rota: "#hyd/ena", montar: widgetHyd }];
function alertas() {
  const L = [], q = quando(), n34 = P.enso.mensal[P.enso.mensal.length - 1], v = P.rodada.vies_el_nino_forte;
  const dd = Q.u.diasEntre(q.data.slice(0, 10), hojeIso());
  if (dd > 35) L.push({ id: `hyd:velha:${q.data}`, estado: "semdados", titulo: `ENA sem atualização há ${dd} dias`, desde: q.data, prazo: 7, valor: Q.ausente("sem dado"), regra: "Sem dados: atualização com mais de 35 dias",
    texto: `A última atualização usa a ENA até ${dataBr(q.data.slice(0, 10))}; a rodada mensal é de ${rot(X.R.emissao)}. Os percentuais estão parados nessa data.`, rota: "#hyd/ena" });
  if (!v.ativa && n34 >= 1.5) L.push({ id: `hyd:nino:${P.enso.meses[P.enso.meses.length - 1]}`, estado: "pendente", titulo: `Niño 3.4 de ${rot(P.enso.meses[P.enso.meses.length - 1])} em ${n(n34, 2)}, acima de 1,50`, desde: X.R.registrada_em, prazo: 35, valor: n(n34, 2),
    regra: "Média de 3 meses ≥ 1,50 ativa a camada de El Niño forte", texto: `O mês passou do limiar, mas a média de 3 meses da rodada (${n(X.I.nino34_rel_3m, 2)}) ainda não: a camada de El Niño forte continua inativa.`, rota: "#hyd/clima",
    serie: { xs: P.enso.meses.slice(-12), rotX: rot, series: [{ nome: "Niño 3.4 mensal", cor: "var(--s1)", v: P.enso.mensal.slice(-12), pontos: true }], refs: [{ v: 1.5, nome: "1,5" }], casas: 2 } });
  SUBS.forEach(([k, nome]) => { const a = emCurso(k);
    if (a.media < 60) L.push({ id: `hyd:baixa:${k}:${a.alvo}`, estado: "disparado", sub: k, titulo: `${NOME[k]} em ${n(a.media, 0)}% da MLT em ${rot(a.alvo)}`, desde: q.data, prazo: 7, valor: `${n(a.media, 1)}% <span class="stat-un">da MLT</span>`,
      regra: "ENA do mês em curso < 60% da MLT", texto: `Faixa ${n(a.p10, 0)}–${n(a.p90, 0)}%${X.A && a.h === 0 ? `, com ${X.A.dias} dias observados` : ""}; ${sn(a.anomalia_gw, 1)} GWmed contra a MLT.`, rota: "#hyd/ena",
      serie: { xs: obs(k).slice(-12).map(o => o.mes), rotX: rot, series: [{ nome: "ENA observada (% MLT)", cor: "var(--ink)", v: obs(k).slice(-12).map(o => o.v), pontos: true }], refs: [{ v: 60, nome: "60%" }, { v: 100, nome: "MLT" }], casas: 0 } }); });
  return L;
}
Q.registrar({
  id: "hyd", codigo: "hyd", tecla: 4, nome: "Hidrologia", icone: "hyd", sinonimos: ["ena", "chuva", "mlt", "afluencia", "el nino", "clima"],
  pergunta: "Quanta água vai chegar nos próximos meses?",
  carregar: () => Q.script("forecast_bandeiras/produto_dados.js").catch(() => null).then(() => Q.json("hydro_inflow_similarity/produto.json")).then(d => { P = d; X = { R: d.rodada, A: d.atualizacao, O: d.observado, I: d.rodada.insumos }; X.PREV = X.A ? X.A.previsoes : X.R.previsoes; }),
  frescor: () => `<span class="fr-lbl">ENA até</span>${frHtml()}${Q.premissas({ id: "hyd", funcao: "Hidrologia", itens: [
    { r: "ENA ONS até", v: rot(X.I.ultimo_mes_ena), d: "último mês fechado" }, ...(X.A ? [{ r: "Mês em curso", v: `${rot(X.A.mes)} · ${X.A.dias} dias`, d: `ENA diária até ${dataBr(X.A.ate)}` }] : []),
    { r: "ERSST v6 até", v: rot(X.I.ultimo_mes_ersst), d: "temperatura do mar (NOAA)" }, { r: "Niño 3.4 rel.", v: n(X.I.nino34_rel_3m, 2), d: `média de 3 meses · ${esc(X.I.regime_enso)}` },
    { r: "Modelo", v: esc(X.R.versao), d: "persistência ajustada; o clima não entra no número" }, { r: "Rodada", v: rot(X.R.emissao), d: `registrada em ${dh(X.R.registrada_em)}` }], origem: origem() })}`,
  abas: [{ id: "ena", nome: "ENA", montar: abaEna, chaves: ["subsistema", "mlt", "bacias"] }, { id: "similares", nome: "Similares e El Niño", montar: abaSimilares, chaves: ["anos", "trajetoria", "umido", "el nino forte"] },
    { id: "clima", nome: "Clima", montar: abaClima, chaves: ["nino", "enso", "indices", "cpc"] }, { id: "desempenho", nome: "Desempenho e rodadas", montar: abaDesempenhoHyd, chaves: ["crpss", "sombra", "rodadas"] },
    { id: "metodologia", nome: "Metodologia", montar: abaMetodologiaHyd, chaves: ["metodologia", "modelo", "exemplo", "glossario"] }, { id: "fundamentos", nome: "Fundamentos", montar: abaFundamentosHyd, chaves: ["fundamentos", "normal", "bacias", "memoria"] }],
  widgets, alertas,
  comandos: () => SUBS.map(([k, nome]) => ({ titulo: `Hidrologia · ENA ${NOME[k]}`, sub: "observada e modelo-v1, M+0 a M+12", chaves: ["ena", k, nome, NOME[k]], acao: () => { Q.selecionar("hyd:ena", { sub: k }, "azul"); Q.ir("#hyd/ena"); } })),
});
})();
