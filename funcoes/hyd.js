/* funcoes/hyd.js · Hidrologia (Hydro Inflow Similarity) · variante 14
 * Dados reais de dados/hydro_inflow_similarity/produto.json: ENA observada em % da MLT, previsão
 * do modelo-v1 (persistência ajustada) com faixa p10–p90 até M+12 e, quando existe, a atualização com o mês em curso
 * (h = 0). Nenhuma conta no navegador, como no app. Abas: ENA (com similares, recorte do SE e bacias) · Similares e El Niño ·
 * Clima (14 índices, CPC, fichas; clima.json carrega na aba) · Desempenho e rodadas. Referência: index.html e clima.html do app. */
(function () {
"use strict";
const { n, sn, esc, rot, dataBr, dh, somaMes, hojeIso } = Q.u;
let P = null, X = {};
const SUBS = [["SE", "SE/CO"], ["S", "S"], ["NE", "NE"], ["N", "N"]];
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
const UI_HY = { rec: "SE", tval: "modelo", trSub: "SE", trVis: "sim", umSub: "SE", ninoSim: false, desSub: "SE" };
const ABERTO_H = {};
const segH = (chave, ops, atual, rotulo) => `<span class="seg mini" role="group" aria-label="${esc(rotulo)}">${ops.map(([v, t]) => `<button type="button" data-hy="${chave}" data-v="${esc(v)}" aria-pressed="${String(v) === String(atual)}">${t}</button>`).join("")}</span>`;
const recH = (id, titulo, corpo, dica = "abrir") => `<details class="cartao rec" data-rech="${id}"${ABERTO_H[id] ? " open" : ""}><summary><span class="rec-tit">${titulo}</span><span class="rec-seta fraco">${dica}</span></summary><div class="rec-corpo">${corpo}</div></details>`;
const ligarH = (el, f) => { el.querySelectorAll("[data-hy]").forEach(b => b.onclick = () => { const v = b.dataset.v; UI_HY[b.dataset.hy] = v === "true" ? true : v === "false" ? false : v; f(); });
  el.querySelectorAll("details[data-rech]").forEach(d => d.addEventListener("toggle", () => { ABERTO_H[d.dataset.rech] = d.open; })); };
const SUB6 = [["SE", "SE/CO"], ["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"], ["S", "S"], ["NE", "NE"], ["N", "N"]];

function graf(el, k, h, eixo) {
  const O = obs(k).slice(-12), L = prev(k), xs = [...new Set([...O.map(o => o.mes), ...L.map(p => p.alvo)])].sort();
  const vo = m => { const o = O.find(x => x.mes === m); return o ? o.v : null; }, vp = (m, c) => { const p = L.find(x => x.alvo === m); return p ? p[c] : null; };
  return Q.grafico(el, { xs, rotX: rot, h, eixo, titulo: `ENA ${NOME[k]}`, legTitulo: NOME[k],
    series: [{ nome: "p10–p90", cor: "var(--s1)", tipo: "faixa", lo: xs.map(m => vp(m, "p10")), hi: xs.map(m => vp(m, "p90")) },
      { nome: "Observada", cor: "var(--ink)", v: xs.map(vo), pontos: i => { const o = O.find(x => x.mes === xs[i]); return o && o.parcial; } },
      { nome: "Modelo-v1", cor: "var(--s1)", v: xs.map(m => vp(m, "media")), tracejado: true },
      { nome: "Similares", cor: "var(--s3)", v: xs.map(m => { const s = simDe(k, m); return s ? s.media : null; }), tracejado: true, larg: 1.4 }],
    refs: [{ v: 100, nome: "100% MLT" }], casas: 0, fmtY: v => n(v, 0), clique: eixo ? m => { const it = itemMesHyd(k, m); if (it) { Q.item(it); Q.abrirPainel(it.id); } } : null });
}
function abaEna(el) {
  const wid = "hyd:ena", gp = "azul";
  const desenhar = () => {
    const sel = Q.selecao(wid, { sub: "SE" }, gp), sub = SUBS.some(s => s[0] === sel.sub) ? sel.sub : "SE";
    const meses = prev(sub).map(p => p.alvo), sim = UI_HY.tval === "sim";
    const C = (P.contribuicao || {})[sub] || {}, bac = Object.keys(C), Om = P.observado.meses;
    const CORB = ["var(--s1)", "var(--s3)", "var(--s4)", "var(--s2)", "var(--s5)", "var(--ink-4)"];
    el.innerHTML = `<div class="resposta">${SUBS.map(([k, nome]) => { const a = emCurso(k), b = prev(k)[1];
        return `<div class="resp-it${k === sub ? " principal" : ""}" ${Q.item(itemSub(k))}><span class="resp-rot">${NOME[k]} · ${rot(a.alvo)}${X.A && a.h === 0 ? ` (${X.A.dias} dias)` : ""}</span><span class="resp-val velho-v">${n(a.media, 0)}% <span class="stat-un">da MLT</span></span>
          <span class="resp-sub">${b ? `${rot(b.alvo)}: ${n(b.media, 0)}% (${n(b.p10, 0)}–${n(b.p90, 0)})` : ""}</span>${k === sub ? frHtml() : ""}</div>`; }).join("")}</div>
      <div class="cartao"><div class="cartao-cab"><h2>${Q.botaoGrupo(wid, gp)}ENA por subsistema · observada, modelo-v1 e similares</h2><div class="ctl">${Q.seletor(wid, "sub", SUBS, sub, "Destaque")}<span class="rot-seg">SE</span>${segH("rec", [["SE", "Agregado"], ["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"]], UI_HY.rec, "Recorte do SE")}</div></div>
        <div class="grade-hyd">${SUBS.map(([k]) => `<div class="hyd-g${k === sub ? " em-destaque" : ""}" id="g-hyd-${k}"></div>`).join("")}</div>
        <p class="cartao-nota">% da MLT. Ponto cheio no mês parcial; tracejado verde: a recomposição pelos ${P.similares.anos.length} anos similares (um cenário ao lado, não a previsão). A previsão parte da atualização com o mês em curso${X.A ? ` (${X.A.dias} dias de ${rot(X.A.mes)})` : ""}. Mira compartilhada nos quatro.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>De onde vem a anomalia · bacias de ${NOME[sub]}</h2><span class="fraco">GWmed acima ou abaixo da MLT</span></div><div id="g-bac"></div>
        <p class="cartao-nota">Contribuição de cada bacia para a diferença entre a ENA observada e a MLT do subsistema, nos últimos ${Om.length} meses (a linha é o total). ${bac.includes("demais") ? "\"Demais\" junta as bacias menores." : ""}</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Mês a mês · % da MLT</h2><div class="ctl">${segH("tval", [["modelo", "Modelo-v1"], ["sim", "Similares"]], UI_HY.tval, "Valores")}<span class="fraco">clique para o detalhe</span></div></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Subsistema</th>${meses.map(m => `<th class="num">${rot(m)}</th>`).join("")}</tr></thead>
        <tbody>${SUB6.map(([k, nome]) => `<tr${k === sub ? ' class="lin-sel"' : ""}><th scope="row">${k.startsWith("SE-") ? `<span class="fraco">↳</span> ` : ""}${nome}</th>${meses.map(m => { const p = prev(k).find(x => x.alvo === m), s = simDe(k, m);
          if (sim) return s ? `<td class="num" ${p ? Q.item(itemMesHyd(k, m)) : ""}>${n(s.media, 0)}<small>${n(s.minimo, 0)}–${n(s.maximo, 0)}</small></td>` : `<td class="num">—</td>`;
          return p ? `<td class="num" ${Q.item(itemMesHyd(k, m))}>${n(p.media, 0)}<small>${n(p.p10, 0)}–${n(p.p90, 0)}</small></td>` : `<td class="num">—</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="cartao-nota">${sim ? "Similares: média dos anos similares (embaixo, o menor e o maior)." : "Modelo-v1: média (embaixo, a faixa p10–p90)."} SE-sul e SE-resto são as duas metades do SE (Paranapanema, Tietê e Paraná × Grande, Paranaíba e demais).</p></div>`;
    SUBS.forEach(([k]) => graf(el.querySelector(`#g-hyd-${k}`), k === "SE" ? UI_HY.rec : k, k === sub ? 200 : 170, "hyd-meses"));
    if (bac.length) Q.grafico(el.querySelector("#g-bac"), { xs: Om, rotX: (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", rotDica: rot, h: 180, larguraRot: 30,
      series: [...bac.map((b, i) => ({ nome: b === "demais" ? "Demais" : b[0] + b.slice(1).toLowerCase(), cor: CORB[i % CORB.length], tipo: "pilha", v: C[b], fmt: v => sn(v, 2) })),
        { nome: "Total", cor: "var(--ink)", v: (P.observado.gw[sub] || []), pontos: true, fmt: v => sn(v, 2) }], casas: 2, fmtY: v => sn(v, 0) });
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
function abaSimilares(el) {
  const desenhar = () => {
    const A = P.similares.anos, SD = P.similares_desempenho || [], V = P.rodada.vies_el_nino_forte, T = P.trajetorias, U = P.umido;
    const recs = [...new Set(SD.map(r => r.recorte))], nomesSD = [...new Set(SD.map(r => r.nome))];
    const anosTr = UI_HY.trVis === "sim" ? A.map(a => a.ano) : T.fortes, ini = 7;  // trajetória de jul do ano a jun de dois anos depois
    const MS = Array.from({ length: 24 }, (_, i) => i), rotT = i => { const m = (ini - 1 + i) % 12; return m === 0 ? `jan/+${Math.floor((ini - 1 + i) / 12)}` : Q.u.MESC[m]; };
    const k = UI_HY.trSub, atual = T.anos[String(T.ano_atual)] || {}, med = MS.map(i => { const vs = anosTr.map(a => (T.anos[String(a)] || {})[k]).filter(Boolean).map(v => v[i]).filter(v => v != null); return vs.length ? vs.reduce((x, y) => x + y, 0) / vs.length : null; });
    const corA = ["var(--s3)", "var(--s4)", "var(--s2)", "var(--s5)", "var(--ink-4)", "var(--s1)"];
    el.innerHTML = `<div class="grade2"><div class="cartao"><div class="cartao-cab"><h2>Os ${A.length} anos mais parecidos com hoje</h2><span class="fraco">pelo ENSO de ${rot(A[0].mes.replace(/^\d{4}/, String(T.ano_atual)))}</span></div>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th>Ano</th><th class="num">Niño 3.4</th><th class="num">Variação</th><th class="num">Distância</th><th class="num">Úmido seguinte · SE</th></tr></thead>
          <tbody>${A.map(a => { const i = U.anos.indexOf(a.ano); return `<tr ${Q.item(itemAnoUmido(a.ano) || { id: "hyd:sa:" + a.ano, titulo: String(a.ano) })}><td>${a.ano}</td><td class="num">${sn(a.n, 2)}</td><td class="num">${sn(a.dn, 2)}</td><td class="num forte">${n(a.distancia, 2)}</td><td class="num">${i >= 0 ? n(U.SE[i], 0) + "%" : "—"}</td></tr>`; }).join("")}</tbody></table></div>
          <p class="cartao-nota">Distância = quão perto o Niño 3.4 relativo de ${rot(A[0].mes).slice(0, 3)} e a sua variação em 3 meses estão dos de hoje (menor = mais parecido). Clique num ano para o período úmido dele.</p></div>
        <div class="cartao"><div class="cartao-cab"><h2>Onde a recomposição merece peso</h2><span class="fraco">CRPSS contra o normal de 30 anos</span></div>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th>Subsistema</th>${recs.map(r => `<th class="num">${r === "todos" ? "Todos os anos" : esc(r)}</th>`).join("")}</tr></thead>
          <tbody>${nomesSD.map(nm => `<tr><td>${nm === "SE" ? "SE/CO" : nm}</td>${recs.map(r => { const x = SD.find(z => z.nome === nm && z.recorte === r); return x ? `<td class="num${x.ic05 > 0 ? " forte" : ""}">${sn(x.crpss, 3)}<small>${sn(x.ic05, 2)} a ${sn(x.ic95, 2)}</small></td>` : `<td class="num">—</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
          <p class="cartao-nota">CRPSS acima de zero = a recomposição pelos anos similares erra menos que o normal de 30 anos; em negrito, quando o intervalo de 90% (embaixo) fica todo acima de zero. É onde vale olhar o cenário dos similares.</p></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>${T.ano_atual} ao lado dos ${UI_HY.trVis === "sim" ? "anos similares" : "El Niños fortes"}</h2><div class="ctl">${segH("trVis", [["sim", "Similares"], ["fortes", "El Niños fortes"]], UI_HY.trVis, "Anos")}${segH("trSub", SUB6, k, "Subsistema")}</div></div>
        <div id="g-traj"></div>
        <p class="cartao-nota">% da MLT de julho do ano a junho de dois anos depois (jan/+1 e jan/+2 marcam a virada). Linha grossa: ${T.ano_atual} até ${rot(X.A ? X.A.mes : X.R.emissao)}; tracejado: a média dos anos escolhidos. ${UI_HY.trVis === "fortes" ? "El Niños fortes pelo Niño 3.4 relativo desde 1961." : "Anos similares pelo ENSO de hoje."}</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Período úmido de cada ano · nov–abr</h2><div class="ctl">${segH("umSub", SUB6, UI_HY.umSub, "Subsistema")}</div></div>
        <div id="g-umido"></div>
        <p class="cartao-nota">ENA de novembro a abril seguinte, % da MLT, desde ${U.anos[0]}. Cor: <span class="cor-sim">anos similares</span>, <span class="cor-enf">El Niño forte</span>, <span class="cor-lnf">La Niña forte</span>; os demais em cinza. Clique num ano para o detalhe.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Camada de El Niño forte</h2><span class="tag${V.ativa ? " ed" : ""}">${V.ativa ? "ativa" : "inativa"}</span></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Subsistema</th><th>Direção</th><th class="num">Viés médio</th><th class="num">Mín.</th><th class="num">Máx.</th><th class="num">Eventos para o mesmo lado</th></tr></thead>
        <tbody>${SUB6.map(([kk, nm]) => { const r = V.por_nome[kk]; return r ? `<tr><td>${nm}</td><td>${esc(r.direcao)}</td><td class="num forte">${sn(r.media, 1)}</td><td class="num">${sn(r.minimo, 1)}</td><td class="num">${sn(r.maximo, 1)}</td><td class="num">${r.direcao === "para baixo" ? r.eventos - r.positivos : r.positivos} de ${r.eventos}</td></tr>` : ""; }).join("")}</tbody></table></div>
        <p class="cartao-nota">Quanto a ENA veio acima (ou abaixo) do que a persistência previa nos ${V.por_nome.SE ? V.por_nome.SE.eventos : ""} El Niños fortes desde 1961, em pontos de % da MLT. A camada liga com a média de 3 meses do Niño 3.4 relativo ≥ 1,50 (hoje ${n(X.I.nino34_rel_3m, 2)}) e só mostra a direção ao lado do número: a direção é confiável, o tamanho não.</p></div>`;
    Q.grafico(el.querySelector("#g-traj"), { xs: MS, rotX: rotT, rotDica: i => rotT(i), h: 230, titulo: "Trajetórias", larguraRot: 26,
      series: [...anosTr.map((a, j) => ({ nome: String(a), cor: corA[j % corA.length], v: ((T.anos[String(a)] || {})[k] || []).slice(0, 24), larg: 1.2 })),
        { nome: "Média dos anos", cor: "var(--ink-2)", v: med, tracejado: true, larg: 1.6 }, { nome: String(T.ano_atual), cor: "var(--ink)", v: (atual[k] || []).slice(0, 24), larg: 2.6, pontos: true }],
      refs: [{ v: 100, nome: "MLT" }], casas: 0, fmtY: v => n(v, 0) });
    const simSet = new Set(A.map(a => a.ano)), us = UI_HY.umSub;
    Q.grafico(el.querySelector("#g-umido"), { xs: U.anos, rotX: a => a % 10 === 0 ? String(a) : "", rotDica: a => `${a}–${String(a + 1).slice(2)}`, h: 190, larguraRot: 24,
      series: [{ nome: "Úmido (% MLT)", cor: "var(--ink-4)", tipo: "barra", v: U[us] || [], corDe: (v, i) => simSet.has(U.anos[i]) ? "var(--s1)" : U.fase[i] === "El Niño forte" ? "var(--ruim)" : U.fase[i] === "La Niña forte" ? "var(--s3)" : "var(--ink-4)", fmt: v => n(v, 0) + "%" }],
      refs: [{ v: 100, nome: "MLT" }], casas: 0, fmtY: v => n(v, 0), clique: a => { const it = itemAnoUmido(a); if (it) { Q.item(it); Q.abrirPainel(it.id); } } });
    ligarH(el, desenhar);
  };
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
function itemIndice(x) {
  const d = CL.indices[x.k], v = d.serie.valores, a0 = +d.serie.inicio.slice(0, 4), m0 = +d.serie.inicio.slice(5, 7) - 1, N = Math.min(120, v.length);
  const xs = Array.from({ length: N }, (_, j) => { const mm = m0 + v.length - N + j; return `${a0 + Math.floor(mm / 12)}-${String(mm % 12 + 1).padStart(2, "0")}`; });
  const med = d.medido && Object.keys(d.medido).length ? ["SE", "S", "NE", "N"].filter(k => d.medido[k]).map(k => { const r = d.medido[k]; return [SUBN4[k], { h: sn(r.r, 2) }, `${r.mes_indice} → ${r.mes_alvo}`, r.significativo ? `sim (${r.n_sig})` : "não"]; }) : [];
  return { id: `hyd:ind:${x.k}`, titulo: x.nome, rota: "#hyd/clima", valor: `${sn(d.valor, 2)} <span class="stat-un">${esc(x.unid)} · ${esc(x.fase(d.valor))}</span>`,
    chaves: [{ r: "Hoje", v: `${sn(d.valor, 2)}`, d: rot(d.ultimo_mes), forte: true }, { r: "Média de 3 meses", v: sn(d.tres_meses, 2) }, { r: "Variação em 3 meses", v: sn(d.variacao_3m, 2) }, { r: "Percentil desde 1950", v: n(d.percentil, 0) }, { r: "Papel no estudo", v: SELO[d.peso] || "—" }],
    resumo: `<p><b>O que é.</b> ${esc(x.oque)}</p><p><b>O que a literatura associa ao Brasil.</b> ${esc(x.lit)}</p><p><b>Papel no estudo.</b> ${esc(x.papel)}</p>`,
    grafico: el => Q.grafico(el, { xs, rotX: (m, j) => m.endsWith("-01") && +m.slice(0, 4) % 2 === 0 ? m.slice(0, 4) : "", rotDica: rot, h: 150, titulo: x.nome, larguraRot: 30,
      series: [{ nome: `${x.nome} (últimos ${N} meses)`, cor: "var(--s1)", v: v.slice(-N), fmt: q => sn(q, 2) }], refs: x.lims.map(l => ({ v: l })), casas: 2, fmtY: q => n(q, 1) }),
    secoes: () => [...(med.length ? [{ titulo: "O que medimos", tabela: { colunas: ["Subsistema", "Correlação mais forte", "Índice → ENA", "Significativa"], linhas: med, esq: [2, 3] }, nota: "Spearman entre o índice dos 3 meses até um mês e a ENA de 1 a 6 meses depois, com correção para os milhares de testes do estudo." }] : []),
      ...(d.parecidos && d.parecidos.length ? [{ titulo: `Anos com valor parecido em ${Q.u.MESC[+d.ultimo_mes.slice(5, 7) - 1]} e o período úmido seguinte`, tabela: { colunas: ["Ano", "Valor", "SE", "Sul", "NE", "Norte"], casas: 0, casasCol: [null, 2],
          linhas: d.parecidos.map(p => [String(p.ano), p.valor, ...["SE", "S", "NE", "N"].map(k => p.umido[k] != null ? { h: n(p.umido[k], 0) + "%" } : null)]) }, nota: `Média de 3 meses mais próxima da de hoje (${sn(d.tres_meses, 2)}); ENA de nov a abr seguinte, % da MLT. É leitura, não previsão.` }] : [])],
    origem: `<h4>De onde vem</h4><p><code>clima.json</code> da Hidrologia do app (NOAA: CPC, PSL, NCEI; ERSST). Mensal desde ${rot(d.serie.inicio)}. O que a literatura associa a cada índice é resumido de estudos publicados e não foi verificado, exceto em "O que medimos".</p>` };
}
function abaClima(el) {
  el.innerHTML = `<p class="fraco">Carregando os índices de clima…</p>`;
  carregarClima().then(() => { if (el.isConnected) montarClima(el); }).catch(e => { el.innerHTML = `<p class="aviso-faixa">Não foi possível carregar o clima: ${esc(e.message)}</p>`; });
}
function montarClima(el) {
  const desenhar = () => {
    const I = CL.indices, n34 = I.nino34_rel, FZ = CL.cpc_forca, FS = CL.cpc_fases, E = P.enso, ES = P.enso_similares;
    const sobe = n34.variacao_3m > 0.1 ? "subindo" : n34.variacao_3m < -0.1 ? "caindo" : "estável", prox = FZ.linhas[1] || FZ.linhas[0];
    const CORF = ["var(--s3)", "var(--s3)", "var(--s3)", "var(--s4)", "var(--ink-4)", "var(--am)", "var(--ponta)", "var(--ruim)", "var(--v2)"];
    const NOMEF = ["La Niña muito forte (≤ −2,0)", "La Niña muito forte", "La Niña forte (−1,5 a −1,0)", "La Niña fraca/moderada", "Neutro", "El Niño fraco (0,5 a 1,0)", "El Niño moderado (1,0 a 1,5)", "El Niño forte (1,5 a 2,0)", "El Niño muito forte (≥ 2,0)"];
    const ms = E.meses.slice(-36), i0 = E.meses.length - ms.length;
    el.innerHTML = `<div class="resposta">
        <div class="resp-it principal" ${Q.item(itemIndice(INFO[0]))}><span class="resp-rot">ENSO hoje · Niño 3.4 relativo · ${rot(n34.ultimo_mes)}</span><span class="resp-val">${sn(n34.valor, 2)} <span class="stat-un">${faseEnso(n34.valor)}, ${sobe}</span></span>
          <span class="resp-sub">maior que ${n(n34.percentil, 0)}% dos meses desde 1950 · média de 3 meses ${sn(n34.tres_meses, 2)}${prox ? ` · CPC: ${prox.valores[8]}% de passar de 2,0 em ${prox.trimestre}` : ""}</span></div>
        <div class="resp-it"><span class="resp-rot">Camada de El Niño forte</span><span class="resp-val">${P.rodada.vies_el_nino_forte.ativa ? "ativa" : "inativa"}</span><span class="resp-sub">liga com a média de 3 meses ≥ 1,50 (rodada: ${n(X.I.nino34_rel_3m, 2)})</span></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>Leitura de hoje · os 14 índices</h2><span class="fraco">clique num índice para a ficha</span></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Índice · papel no estudo</th><th class="num">Hoje</th><th>Fase</th><th class="num">3 meses</th><th class="num">Pct.</th></tr></thead>
        <tbody>${GRUPOS_C.map(([g, nome]) => `<tr class="sep"><td colspan="5">${nome}</td></tr>` + INFO.filter(x => x.g === g).map(x => { const d = I[x.k];
          return `<tr ${Q.item(itemIndice(x))}><td>${esc(x.nome)}<small${d.peso === "cenario" ? ' class="cor-sim"' : ""}>${SELO[d.peso] || "—"}</small></td><td class="num forte">${sn(d.valor, 2)}</td><td>${esc(x.fase(d.valor))}</td><td class="num" data-dica="variação em 3 meses">${sn(d.variacao_3m, 2)}</td><td class="num" data-dica="percentil desde 1950">${n(d.percentil, 0)}</td></tr>`; }).join("")).join("")}</tbody></table></div>
        <p class="cartao-nota">Valores até ${rot(n34.ultimo_mes)}. Grupos: ${GRUPOS_C.map(g => `<b>${g[1]}</b>: ${g[2]}`).join(" ")}</p></div>
      <div class="grade2"><div class="cartao"><div class="cartao-cab"><h2>Previsão oficial do ENSO · CPC/NOAA</h2><span class="fraco">força do evento por trimestre</span></div><div id="g-cpc"></div>
          <div class="tab-rola livre"><table class="tab"><thead><tr><th>Trimestre</th><th class="num">La Niña</th><th class="num">Neutro</th><th class="num">El Niño</th><th class="num">≥ 2,0</th></tr></thead>
          <tbody>${FS.linhas.map((l, i) => `<tr><td>${l.trimestre}</td><td class="num">${l.valores[0]}%</td><td class="num">${l.valores[1]}%</td><td class="num forte">${l.valores[2]}%</td><td class="num">${FZ.linhas[i] ? FZ.linhas[i].valores[8] + "%" : "—"}</td></tr>`).join("")}</tbody></table></div>
          <p class="cartao-nota">Emitida em ${esc(FS.emitida)} pelo CPC/NOAA; trimestres móveis (SON = set–out–nov). Atualizada na segunda quinta-feira de cada mês.</p></div>
        <div class="cartao"><div class="cartao-cab"><h2>Niño 3.4 relativo</h2><div class="ctl">${segH("ninoSim", [["false", "Só " + X.R.emissao.slice(0, 4)], ["true", "Com os anos similares"]], String(UI_HY.ninoSim), "Comparação")}</div></div><div id="g-nino"></div>
          <p class="cartao-nota">${UI_HY.ninoSim ? `Mesmos meses do calendário nos anos similares (${Object.keys(ES.anos).join(", ")}), alinhados a hoje.` : "Últimos 36 meses, mensal e média de 3 meses."} Limiares ±1,5 (forte).</p></div></div>
      <p class="cartao-nota">Fontes: NOAA CPC (ONI, RONI, SOI, AAO e a previsão oficial do ENSO), NOAA PSL (séries de índices), NOAA NCEI (PDO, AMO) e ERSST v6 (temperatura da superfície do mar; Niño 3.4 relativo, TNA, TSA, gradiente do Atlântico, DMI e AMO relativa calculados a partir dela). O que a literatura associa a cada índice é resumido de estudos publicados (citados nas fichas do app) e não foi verificado, exceto em "O que medimos".</p>`;
    Q.grafico(el.querySelector("#g-cpc"), { xs: FZ.linhas.map(l => l.trimestre), rotX: String, h: 190, y0: 0, y1: 100, larguraRot: 28,
      series: [8, 7, 6, 5, 4, 3, 2].map(j => ({ nome: NOMEF[j], cor: CORF[j], tipo: "pilha", v: FZ.linhas.map(l => l.valores[j] + (j === 2 ? l.valores[1] + l.valores[0] : 0)), fmt: v => n(v, 0) + "%" })), fmtY: v => n(v, 0) + "%" });
    if (UI_HY.ninoSim) Q.grafico(el.querySelector("#g-nino"), { xs: ES.meses, rotX: (m, i) => i % 3 === 0 ? rot(m) : "", rotDica: rot, h: 220, larguraRot: 30,
      series: [...Object.entries(ES.anos).map(([a, vs], j) => ({ nome: a, cor: ["var(--s3)", "var(--s4)", "var(--s2)", "var(--s5)", "var(--ink-4)"][j % 5], v: vs, larg: 1.2 })), { nome: X.R.emissao.slice(0, 4), cor: "var(--ink)", v: ES.meses.map(m => { const i = E.meses.indexOf(m); return i >= 0 ? E.mensal[i] : null; }), larg: 2.4, pontos: true }],
      refs: [{ v: 1.5, nome: "+1,5" }, { v: -1.5, nome: "−1,5" }], casas: 2, fmtY: v => n(v, 1) });
    else Q.grafico(el.querySelector("#g-nino"), { xs: ms, rotX: rot, h: 220, series: [{ nome: "Mensal", cor: "var(--s1)", v: ms.map((_, i) => E.mensal[i0 + i]) }, ...(E.tres_meses ? [{ nome: "3 meses", cor: "var(--ink)", v: ms.map((_, i) => E.tres_meses[i0 + i]) }] : [])], refs: [{ v: 1.5, nome: "+1,5" }, { v: -1.5, nome: "−1,5" }], casas: 2, fmtY: v => n(v, 1) });
    ligarH(el, desenhar);
  };
  desenhar();
}

/* ---------------- Desempenho e rodadas (index do app): CRPSS do modelo-v1 por antecedência → modelos-sombra 2026/27 →
 * registro das rodadas ---------------- */
function abaDesempenhoHyd(el) {
  const desenhar = () => {
    const k = UI_HY.desSub, H = (P.habilidade || {})[k], SB = (P.rodada.sombra || []).filter(s => s.nome === k), mods = [...new Set(SB.map(s => s.modelo))], hs = [...new Set(SB.map(s => s.h))].sort((a, b) => a - b);
    const v1 = h => X.R.previsoes.find(p => p.nome === k && p.h === h), RS = P.rodadas || [];
    el.innerHTML = `<div class="cartao"><div class="cartao-cab"><h2>Desempenho do modelo-v1 · CRPSS por antecedência</h2><div class="ctl">${segH("desSub", SUBS, k, "Subsistema")}</div></div><div id="g-crpss"></div>
        <p class="cartao-nota">CRPSS contra o normal de 30 anos: acima de zero, o modelo-v1 erra menos que usar a MLT recente; a faixa é o intervalo de 90%. Teste fora da amostra.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Modelos-sombra ${X.R.emissao.slice(0, 4)}/${String(+X.R.emissao.slice(0, 4) + 1).slice(2)} · ${NOME[k]}</h2><span class="fraco">% da MLT · rodam ao lado, não entram no número</span></div>
        ${SB.length ? `<div class="tab-rola livre"><table class="tab"><thead><tr><th>Antecedência</th><th class="num">Modelo-v1</th>${mods.map(m => `<th class="num">${esc(m)}</th>`).join("")}</tr></thead>
        <tbody>${hs.map(h => { const p = v1(h); return `<tr><td>M+${h}${p ? ` <span class="fraco">${rot(p.alvo)}</span>` : ""}</td><td class="num forte">${p ? `${n(p.media, 0)}<small>${n(p.p10, 0)}–${n(p.p90, 0)}</small>` : "—"}</td>${mods.map(m => { const s = SB.find(z => z.modelo === m && z.h === h); return `<td class="num">${s ? `${n(s.media, 0)}<small>${n(s.p10, 0)}–${n(s.p90, 0)}</small>` : "—"}</td>`; }).join("")}</tr>`; }).join("")}</tbody></table></div>
        <p class="cartao-nota">T2 e T7 são candidatos em teste: entram variáveis de clima (o Niño 3.4 no T2; o gradiente do Atlântico e outras no T7). Ficam registrados para comparar com o que vier antes de qualquer troca de modelo.</p>` : `<p class="fraco">Sem modelo-sombra para este subsistema.</p>`}</div>
      <div class="cartao"><div class="cartao-cab"><h2>Rodadas</h2><span class="fraco">${RS.length} ${RS.length === 1 ? "rodada" : "rodadas"} registradas</span></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Rodada</th><th>Emissão</th><th>Tipo</th><th>Versão</th><th>Regime</th><th class="num">Niño 3 meses</th><th>Registrada em</th></tr></thead>
        <tbody>${RS.map(r => `<tr><td>${esc(r.id)}</td><td>${rot(r.emissao)}</td><td>${esc(r.tipo)}</td><td>${esc(r.versao)}</td><td>${esc(r.regime)}</td><td class="num">${n(r.nino3m, 2)}</td><td>${dh(r.registrada_em)}</td></tr>`).join("")}</tbody></table></div>
        <p class="cartao-nota">Cada rodada fica registrada com os insumos (último mês de ENA e de temperatura do mar, hashes dos arquivos), para refazer o número depois.</p></div>`;
    if (H) Q.grafico(el.querySelector("#g-crpss"), { xs: H.h, rotX: h => `M+${h}`, h: 190, larguraRot: 26,
      series: [{ nome: "Intervalo de 90%", cor: "var(--s1)", tipo: "faixa", lo: H.ic05, hi: H.ic95 }, { nome: "CRPSS", cor: "var(--s1)", v: H.crpss, pontos: true, fmt: v => sn(v, 3) }], refs: [{ v: 0, nome: "igual ao normal" }], casas: 3, fmtY: v => n(v, 2) });
    ligarH(el, desenhar);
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
function preencherFundHyd(raiz) {
  Q.json("hydro_inflow_similarity/fundamentos.json").then(F => {
    const SUBS4 = ["SE", "S", "NE", "N"], set = (id, h) => { const x = raiz.querySelector("#" + id); if (x) x.innerHTML = h; };
    // 1. o normal mudou: ENA anual e normal de 30 anos, 4 painéis
    const A = F.anual, box = raiz.querySelector("#normal");
    if (box) { box.className = "fund-4"; box.innerHTML = SUBS4.map(k => `<div><h3 class="pf-h3">${NOME_M[k]} <span class="fraco">normal ${n(F.normais["1961–1990"][k], 0)}% (1961–1990) → ${n(F.normais["1995–2024"][k], 0)}% (1995–2024)</span></h3><div data-k="${k}"></div></div>`).join("");
      box.querySelectorAll("[data-k]").forEach(d => { const k = d.dataset.k; Q.grafico(d, { xs: A.anos, rotX: a => a % 20 === 0 ? String(a) : "", rotDica: String, h: 140, y0: 0, larguraRot: 20,
        series: [{ nome: "ENA do ano", cor: "var(--ink-4)", tipo: "barra", v: A[k], fmt: v => n(v, 0) + "%" }, { nome: "Normal de 30 anos", cor: "var(--s1)", v: A.normal[k], larg: 2.2, fmt: v => n(v, 0) + "%" }], refs: [{ v: 100 }], fmtY: v => n(v, 0) }); }); }
    const rotN = { "1931–1960": "1931–1960", "1961–1990": "1961–1990", "1995–2024": "1995–2024 (normal de hoje)", "2015–2024": "2015–2024 (última década)" };
    set("tab-normais", Object.keys(F.normais).map(p => `<tr${p.startsWith("1995") ? ' class="sim-tot"' : ""}><td>${rotN[p] || p}</td>${SUBS4.map(k => tdN(F.normais[p][k], 0, "%")).join("")}</tr>`).join(""));
    // 2a. cada período úmido (El Niño e La Niña fortes em cor), com o SE em três recortes
    const U = F.umido_anual, ub = raiz.querySelector("#umido");
    const painelU = (d, serie) => Q.grafico(d, { xs: U.anos, rotX: a => a % 20 === 0 ? String(a) : "", rotDica: a => `${a}/${String(a + 1).slice(2)}`, h: 150, y0: 0, larguraRot: 20,
      series: [{ nome: "Úmido (% MLT)", cor: "var(--ink-4)", tipo: "barra", v: serie, corDe: (v, i) => U.classe[i] === "El Niño forte" ? "var(--ruim)" : U.classe[i] === "La Niña forte" ? "var(--s3)" : "var(--ink-4)", fmt: v => n(v, 0) + "%" }], refs: [{ v: 100 }], fmtY: v => n(v, 0) });
    if (ub) { ub.className = "fund-4"; ub.innerHTML = SUBS4.map(k => `<div><h3 class="pf-h3">${NOME_M[k]}${k === "SE" ? ` <span class="seg mini" role="group">${[["SE", "Agregado"], ["SE-sul", "SE-sul"], ["SE-resto", "SE-resto"]].map(([v, t]) => `<button type="button" data-ub="${v}" aria-pressed="${v === "SE"}">${t}</button>`).join("")}</span>` : ""}</h3><div data-k="${k}"></div></div>`).join("");
      ub.querySelectorAll("[data-k]").forEach(d => painelU(d, U[d.dataset.k]));
      ub.querySelectorAll("[data-ub]").forEach(b => b.onclick = () => { ub.querySelectorAll("[data-ub]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); painelU(ub.querySelector('[data-k="SE"]'), b.dataset.ub === "SE" ? U.SE : F.umido_blocos[b.dataset.ub]); }); }
    // 2b. por fase do ENSO: a mediana e a faixa de cada fase (tabela)
    const CLASSES = ["El Niño forte", "El Niño moderado", "El Niño fraco", "Neutro", "La Niña"], med = a => { const s = a.slice().sort((x, y) => x - y), m = s.length / 2; return s.length ? (s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2) : null; };
    const comp = qual => { const P = F.compostos[qual]; return `<div class="tab-rola livre"><table class="tab"><thead><tr><th>${qual === "evento" ? "Úmido do evento" : "Úmido seguinte"}</th>${CLASSES.map(c => `<th class="num">${c}</th>`).join("")}</tr></thead><tbody>${SUBS4.map(k => `<tr><td>${NOME_M[k]}</td>${CLASSES.map(c => { const v = P[k].filter(p => p.classe === c).map(p => p.v); return v.length ? `<td class="num${c === "El Niño forte" ? " forte" : ""}">${n(med(v), 0)}%<small>${n(Math.min(...v), 0)}–${n(Math.max(...v), 0)} · n=${v.length}</small></td>` : "<td>—</td>"; }).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="cartao-nota">Mediana da ENA do período úmido (% da MLT) por fase do ENSO; embaixo, o menor e o maior ano e o número de anos.</p>`; };
    const cb = raiz.querySelector("#comp"); if (cb) { cb.className = ""; cb.innerHTML = comp("evento"); const ab = raiz.querySelector("#abas-comp"); if (ab) ab.addEventListener("click", e => { const b = e.target.closest("button"); if (b) cb.innerHTML = comp(b.dataset.v); }); }
    // 3. bacias por fase do ENSO (tabela ordenada)
    const NB = b => b === "PARANA" ? "Paraná (incremental)" : b.toLowerCase().replace(/(^|\s)\S/g, s => s.toUpperCase()).replace("Sao", "São").replace("Paraiba", "Paraíba").replace("Paranaiba", "Paranaíba").replace("Iguacu", "Iguaçu").replace("Jacui", "Jacuí").replace("Itajai", "Itajaí").replace("Parnaiba", "Parnaíba").replace("Paraguacu", "Paraguaçu").replace("Tiete", "Tietê");
    const gb = trocaSvg(raiz, "g-bac");
    const bac = classe => { const B = F.bacias_fase[classe].slice().sort((a, b) => b.mediana - a.mediana), anos = F.anos_fase[classe] || [];
      gb.innerHTML = `<div class="tab-rola"><table class="tab"><thead><tr><th>Bacia</th><th class="num">Mediana</th><th class="num">p10–p90</th><th class="num">Anos neutros</th><th class="num">p</th></tr></thead><tbody>${B.map(b => `<tr><td>${esc(NB(b.nome))}</td><td class="num${b.p < 0.05 ? " forte" : ""}">${n(b.mediana, 0)}%</td><td class="num">${n(b.p10, 0)}–${n(b.p90, 0)}%</td><td class="num">${n(b.neutro, 0)}%</td><td class="num">${n(b.p, 3)}</td></tr>`).join("")}</tbody></table></div>`;
      set("leg-bac", `Mediana dos ${anos.length} anos de ${classe} (${anos.join(", ")}), faixa p10–p90 e a mediana dos anos neutros; em negrito, diferença com p < 0,05 (Mann-Whitney). Paraná: incremental.`); };
    if (gb) { bac("El Niño forte"); const ab = raiz.querySelector("#abas-bac"); if (ab) ab.addEventListener("click", e => { const b = e.target.closest("button"); if (b) bac(b.dataset.v); }); }
    // 4. as duas metades do SE nos El Niños fortes
    const gbl = trocaSvg(raiz, "g-blocos"); if (gbl) { const G = [...F.fortes.map(String), "neutros"], val = (g, k) => g === "neutros" ? F.blocos_neutros[k] : F.blocos_eventos[g][k];
      gbl.innerHTML = `<div class="tab-rola livre"><table class="tab"><thead><tr><th>% da MLT</th>${G.map(g => `<th class="num">${g === "neutros" ? "anos neutros" : `${g}/${String(+g + 1).slice(2)}`}</th>`).join("")}</tr></thead><tbody>${["SE-sul", "SE-resto", "SE"].map(k => `<tr><td>${k === "SE" ? "SE agregado" : k}</td>${G.map(g => tdN(val(g, k), 0, "%")).join("")}</tr>`).join("")}</tbody></table></div>`; }
    // 5. trajetórias mensais nos El Niños fortes e no ano atual
    const gt = trocaSvg(raiz, "g-traj"), ROT = ["jul", "ago", "set", "out", "nov", "dez", "jan", "fev", "mar", "abr", "mai", "jun"];
    const traj = k => { const T = F.trajetorias; Q.grafico(gt, { xs: Array.from({ length: 24 }, (_, i) => i), rotX: i => i % 3 === 0 ? `${ROT[i % 12]}${i >= 12 ? " (+1)" : ""}` : "", rotDica: i => `${ROT[i % 12]}${i >= 12 ? " (+1)" : ""}`, h: 230, y0: 0, larguraRot: 30,
      series: Object.entries(T).map(([a, t]) => ({ nome: a, cor: a === "2026" ? "var(--ink)" : a === "2023" ? "var(--s1)" : "var(--ink-4)", v: t[k], larg: a === "2026" ? 2.6 : 1.4, pontos: a === "2026", fmt: v => n(v, 0) + "%" })), refs: [{ v: 100 }], fmtY: v => n(v, 0) }); };
    if (gt) { traj("SE-sul"); const ab = raiz.querySelector("#abas-traj"); if (ab) ab.addEventListener("click", e => { const b = e.target.closest("button"); if (b) traj(b.dataset.v); }); }
    // 6. correlação de setembro × mês-alvo; ONI no pico e no úmido seguinte
    const gc = trocaSvg(raiz, "g-corr"), C = F.correlacao_set;
    if (gc) Q.grafico(gc, { xs: C.S.mes_alvo, rotX: m => Q.u.MESC[m - 1], h: 200, y0: -0.4, y1: 0.7, larguraRot: 22,
      series: SUBS4.map(k => ({ nome: NOME_M[k], cor: COR_SUB[k], v: C[k].r, pontos: i => C[k].q[i] < 0.1, fmt: v => n(v, 2) })), refs: [{ v: 0 }], fmtY: v => n(v, 1) });
    const go = trocaSvg(raiz, "g-oni"), O = F.oni_seguinte;
    if (go) Q.grafico(go, { xs: O.map(o => o.ano), rotX: a => String(a).slice(2), rotDica: a => `El Niño de ${a}`, h: 200, larguraRot: 18,
      series: [{ nome: "Pico", cor: "var(--ruim)", v: O.map(o => o.pico), pontos: true, fmt: v => n(v, 2) }, { nome: "Úmido seguinte", cor: "var(--s1)", v: O.map(o => o.seguinte), pontos: true, fmt: v => n(v, 2) }], refs: [{ v: -0.5, nome: "La Niña" }], fmtY: v => n(v, 1) });
    // 7. memória entre estações; 8. pesos do teste multivariado (tabelas)
    const gm = trocaSvg(raiz, "g-mem"); if (gm) { const M = F.memoria, pares = ["úmido Y → seca Y+1", "seca Y → úmido Y", "úmido Y → úmido Y+1"];
      gm.innerHTML = `<div class="tab-rola livre"><table class="tab"><thead><tr><th>Correlação</th>${SUBS4.map(k => `<th class="num">${NOME_M[k]}</th>`).join("")}</tr></thead><tbody>${pares.map(p => `<tr><td>${p[0].toUpperCase() + p.slice(1)}</td>${SUBS4.map(k => tdN(M[p][k], 2)).join("")}</tr>`).join("")}</tbody></table></div>`; }
    const gp = trocaSvg(raiz, "g-pesos"); if (gp) { const PW = F.pesos_t7, vars = ["N", "N·|N|", "ΔN", "grad_atl", "atl_sul_se", "pdo", "dmi"], rotV = { "N": "ENSO (N)", "N·|N|": "Intensidade", "ΔN": "Tendência", grad_atl: "Grad. Atlântico", atl_sul_se: "Atl. Sul (SE)", pdo: "PDO", dmi: "Índico (DMI)" };
      gp.innerHTML = `<div class="tab-rola livre"><table class="tab pesos"><thead><tr><th></th>${vars.map(v => `<th class="num">${rotV[v]}</th>`).join("")}</tr></thead><tbody>${SUBS4.map(k => `<tr><td>${NOME_M[k]}</td>${vars.map(v => { const x = PW[k][v], f = Math.min(1, Math.abs(x) / 0.035); return `<td class="num" style="background:color-mix(in oklch, ${x >= 0 ? "var(--s1)" : "var(--ruim)"} ${Math.round(f * 45)}%, transparent)">${sn(x, 3)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`; }
  });
}
const abaMetodologiaHyd = el => Q.documento(el, { arquivo: "metodologia/hydro_inflow_similarity.html", preencher: preencherMetHyd });
const abaFundamentosHyd = el => Q.documento(el, { arquivo: "metodologia/hydro_fundamentos.html", preencher: preencherFundHyd });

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
  carregar: () => Q.json("hydro_inflow_similarity/produto.json").then(d => { P = d; X = { R: d.rodada, A: d.atualizacao, O: d.observado, I: d.rodada.insumos }; X.PREV = X.A ? X.A.previsoes : X.R.previsoes; }),
  frescor: () => `<span class="fr-lbl">ENA até</span>${frHtml()}`,
  abas: [{ id: "ena", nome: "ENA", montar: abaEna, chaves: ["subsistema", "mlt", "bacias"] }, { id: "similares", nome: "Similares e El Niño", montar: abaSimilares, chaves: ["anos", "trajetoria", "umido", "el nino forte"] },
    { id: "clima", nome: "Clima", montar: abaClima, chaves: ["nino", "enso", "indices", "cpc"] }, { id: "desempenho", nome: "Desempenho e rodadas", montar: abaDesempenhoHyd, chaves: ["crpss", "sombra", "rodadas"] },
    { id: "metodologia", nome: "Metodologia", montar: abaMetodologiaHyd, chaves: ["metodologia", "modelo", "exemplo", "glossario"] }, { id: "fundamentos", nome: "Fundamentos", montar: abaFundamentosHyd, chaves: ["fundamentos", "normal", "bacias", "memoria"] }],
  widgets, alertas,
  comandos: () => SUBS.map(([k, nome]) => ({ titulo: `Hidrologia · ENA ${NOME[k]}`, sub: "observada e modelo-v1, M+0 a M+12", chaves: ["ena", k, nome, NOME[k]], acao: () => { Q.selecionar("hyd:ena", { sub: k }, "azul"); Q.ir("#hyd/ena"); } })),
});
})();
