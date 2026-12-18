/* funcoes/risk.js · PLD diário (Risk Lab DESSEM) · variante 14
 * Dados reais lidos de dados/risk_lab_dessem/ e a conta do simulador do app, sem alteração
 * (window.ContaSimulador: resumo, diasMes). As regras de página que alimentam a conta (premissa padrão da janela,
 * desconto único de 12 meses, ponta = DECOMP + prêmio, sensibilidade no p90) seguem a lógica do app.
 * Abas: Hoje e mês (+ por tipo de dia) · Simulador (premissas editáveis, sensibilidade, histórico das premissas, ponta por mês) · Desempenho
 * (placas, mês a mês por antecedência com a matriz previu × veio, onde errou, faixa) · Perfis (dia a dia e calor, sazonalidade,
 * indicadores, horas no piso, mecanismos). Referência: index.html e simulador.html do app. */
(function () {
"use strict";
const { n, sn, pct, esc, rot, dataBr, ddmm, dh, seta, ok, diasEntre, hojeIso, csv } = Q.u;
const D = {};
const K = ["dias_perfil", "estado", "referencia", "dias_nivel", "desvio_mensal", "dias_blocos", "calendario", "confianca", "backtest", "janela_padrao", "premissas_janelas", "ref_fora", "estresse", "desempenho", "sensibilidade", "piso_hist", "ponta_janelas", "revisoes", "premissas_hist", "ponta_dias", "premissas_mensal", "media12", "ponta_mensal", "ponta_horas", "ponta_quantis", "ref_fora_tipo", "contribuicao"];
const SUBS = [["SE", "SE/CO"], ["S", "S"], ["NE", "NE"], ["N", "N"]];
const SUBN = { SE: "SE/CO", S: "S", NE: "NE", N: "N" };
const TIPOS = ["útil", "sábado", "domingo/feriado"];
const tg = t => ` <span class="tag">${t}</span>`;
const DIR = { desconto: "desconto", neutro: "neutro", "prêmio": "prêmio" };
const linha = r => ({ data: r[0], med: r[1], dec: r[2], piso: r[3], hpiso: r[4], tipo: r[5], min: r[6], max: r[7] });
const dias = sub => (D.dias_nivel[sub] || []).map(linha);
const ultimo = sub => { const L = D.dias_nivel[sub] || []; return L.length ? linha(L[L.length - 1]) : null; };
const meses = sub => D.desvio_mensal.filter(r => r.sub === sub).sort((a, b) => (a.mes < b.mes ? -1 : 1));
const calculado = d => D.estado.calculados && d >= D.estado.calculados[0] && d <= D.estado.calculados[1];
const quando = () => ({ data: D.estado.ultimo_deck, prazo: 1, rotulo: "Último deck do DESSEM" });
const frHtml = () => Q.frescor(D.estado.ultimo_deck, 1, "Último deck do DESSEM").html;
const origemBase = `<h4>De onde vem</h4><p>Risk Lab DESSEM do app: PLD horário dos decks do DESSEM (publicado pela CCEE até ${"{pub}"}; os dias depois disso são calculados do deck pela regra da CCEE) e DECOMP vigente de cada semana operativa.</p>`;
const origem = extra => origemBase.replace("{pub}", D.estado ? dataBr(D.estado.ultimo_publicado) : "—") +
  `<p>Arquivos: <code>dados/risk_lab_dessem/dias_nivel.json</code>, <code>desvio_mensal.json</code>, <code>dias_blocos.json</code> (rodada de ${D.estado ? dh(D.estado.gerado_em) : "—"}, modelo ${D.estado ? esc(D.estado.modelo) : "—"}).</p>${extra || ""}`;

/* ---------------- simulador: regras de página em volta de ContaSimulador (sem alteração), como no app ----------------
 * Premissas padrão = janela escolhida (horas do vale no piso e prêmio da ponta, por tipo de dia) + desconto único das outras
 * horas pela média de 12 meses (D087). Editadas: SIM.prem (cópia) e SIM.fix (preço da ponta digitado fica fixo e o prêmio
 * passa a ser preço − DECOMP, D058). Estresse: ponta do dia útil no p90 do mês corrente (ou no preço digitado) em SIM.pct %
 * dos dias úteis (D073). */
let CONTA = null;
const conta = () => CONTA || (CONTA = window.ContaSimulador.criar(8, 4));
const CAMPOS = ["horas_piso", "frac_fora", "premio_ponta"];
function premPadrao(jan) {
  const J = D.premissas_janelas[jan];
  return Object.fromEntries(TIPOS.map(t => [t, { horas_piso: J[t].horas_piso, frac_fora: D.ref_fora && D.ref_fora[t] && D.ref_fora[t].valor != null ? D.ref_fora[t].valor : J[t].frac_fora, premio_ponta: J[t].premio_ponta }]));
}
const SIM = { mes: null, dec: null, jan: null, prem: null, fix: null, pct: null };
const fixVazio = () => Object.fromEntries(TIPOS.map(t => [t, { ponta: null, sens: null }]));
function voltarPadrao(jan) { SIM.jan = jan || String(D.janela_padrao); SIM.prem = premPadrao(SIM.jan); SIM.fix = fixVazio(); SIM.pct = D.sensibilidade.pct; }
function iniciarSim() { if (SIM.prem) return; SIM.mes = SIM.mes || mesPadrao(); SIM.dec = SIM.dec || decVigente(); voltarPadrao(SIM.jan); }
const editado = () => { const p = premPadrao(SIM.jan); return TIPOS.some(t => CAMPOS.some(k => Math.abs(SIM.prem[t][k] - p[t][k]) > 1e-6) || SIM.fix[t].ponta != null || SIM.fix[t].sens != null); };
function premioEf(t, k, Dm) {
  const F = SIM.fix[t], P90 = D.sensibilidade.preco;
  if (k === "sens" && t !== "útil") return premioEf(t, "ponta", Dm);
  if (k === "sens") return F.sens != null ? F.sens - Dm : P90 != null ? P90 - Dm : D.estresse[t].com;
  return F.ponta != null ? F.ponta - Dm : SIM.prem[t].premio_ponta;
}
const precoEf = (t, k, Dm, P) => Math.max(Dm + premioEf(t, k, Dm), P);
const premios = (k, Dm) => Object.fromEntries(TIPOS.map(t => [t, premioEf(t, k, Dm)]));
// assinatura curta das premissas (o detalhe de uma simulação editada não se confunde com o da padrão)
const assinatura = () => { const s = JSON.stringify([SIM.jan, SIM.prem, SIM.fix, SIM.pct]); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
function simular(mes, Dm) {
  iniciarSim();
  const c = D.calendario.find(x => x.mes === mes), prem = SIM.prem, ed = editado();
  const R = conta().resumo(D, c, Dm, prem, premios("ponta", Dm), premios("sens", Dm), SIM.pct, ed);
  const diasM = conta().diasMes(c, Dm, prem, premios("ponta", Dm), premios("sens", Dm), SIM.pct);
  const cen = conta().somar(c, Dm, t => prem[t], t => premioEf(t, "sens", Dm));
  const mix = q => Math.max((1 - q) * R._r.tot + q * cen.tot, c.piso);
  return { c, R, prem, diasM, ed, mix };
}
const mesPadrao = () => (D.calendario.find(x => !x.rv0_publicada) || D.calendario[0]).mes;
const decVigente = () => Math.round(D.referencia[0].decomp_vigente);

/* ---------------- detalhe de um dia e de um mês (paridade com o inspetor da 08: hora a hora, revisão, blocos) ---------------- */
const VALE_H = [8, 9, 10, 11, 12, 13, 14, 15], PONTA_H = [18, 19, 20, 21], HORAS = [...Array(24).keys()];
const DSEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], diaSem = s => DSEM[new Date(s + "T12:00:00Z").getUTCDay()];
const inicioSemana = d => { const t = new Date(d + "T12:00:00Z"); const k = (t.getUTCDay() + 1) % 7; t.setUTCDate(t.getUTCDate() - k); return t.toISOString().slice(0, 10); };
const somaDias = (s, k) => { const t = new Date(s + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + k); return t.toISOString().slice(0, 10); };
const rvDe = ini => { const r = (D.revisoes || []).find(x => x[0] === ini); return r ? { rv: r[1], pmo: r[2] } : null; };
const perfilDia = (sub, d) => (D.dias_perfil[sub] || {})[d.slice(0, 7)] ? D.dias_perfil[sub][d.slice(0, 7)].find(x => x.data === d) : null;
const mediaH = (pld, hs) => hs.reduce((a, h) => a + pld[h], 0) / hs.length;
function itemDia(sub, d) {
  const r = dias(sub).find(x => x.data === d); if (!r) return null;
  const b = (D.dias_blocos[sub] || []).find(x => x.data === d), hp = perfilDia(sub, d), sm = inicioSemana(d), rv = rvDe(sm), dv = r.med - r.dec;
  const demaisH = HORAS.filter(h => !VALE_H.includes(h) && !PONTA_H.includes(h)), cara = hp ? hp.pld.reduce((a, v, h) => (v > hp.pld[a] ? h : a), 0) : null;
  const emCurso = rv && D.estado && somaDias(sm, 6) >= D.estado.ultimo_deck;
  return { id: `risk:dia:${sub}:${d}`, titulo: `${dataBr(d)} (${diaSem(d)}) · ${SUBN[sub]}`, rota: "#risk/hoje",
    dica: `${dataBr(d)} ${SUBN[sub]}: R$ ${n(r.med, 1)} · desvio ${sn(dv, 1)}`,
    valor: `R$ ${n(r.med, 1)} <span class="stat-un">PLD médio do dia</span>`, quando: Q.frescor(d, 1, calculado(d) ? "Dia calculado do deck" : "Dia").html,
    chaves: [{ r: "Tipo de dia", v: r.tipo || "—" }, { r: "DESSEM médio", v: n(r.med, 1), forte: true }, { r: "DECOMP vigente", v: n(r.dec, 1) }, { r: "Desvio", v: `${seta(dv)} ${sn(dv, 1)}` },
      { r: "Vale no piso", v: `${r.hpiso} de 8 h`, d: `piso ${n(r.piso, 2)}` }, { r: "Mín. · máx.", v: `${n(r.min, 0)} · ${n(r.max, 0)}` }],
    resumo: `<p>${r.tipo ? r.tipo[0].toUpperCase() + r.tipo.slice(1) : "Dia"} ${diaSem(d)}: o PLD médio do DESSEM ficou ${n(Math.abs(dv), 1)} ${dv >= 0 ? "acima" : "abaixo"} do DECOMP vigente de R$ ${n(r.dec, 1)}${b ? ` (vale ${sn(b.vale, 1)}, ponta ${sn(b.ponta, 1)}, demais ${sn(b.demais, 1)})` : ""}; ${r.hpiso} das 8 horas do vale no piso.</p>
      <p>${rv ? `Semana operativa RV${rv.rv} (${ddmm(sm)}–${ddmm(somaDias(sm, 6))})${emCurso ? ", em curso" : ""}. ` : ""}${calculado(d) ? "PLD calculado do deck pela regra da CCEE (publicação oficial pendente)." : "PLD publicado pela CCEE."}</p>`,
    grafico: hp ? el => Q.grafico(el, { xs: HORAS, rotX: h => h % 6 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 150, titulo: "PLD hora a hora", legTitulo: "PLD hora a hora, R$/MWh",
      series: [{ nome: "DESSEM (vale, ponta, demais)", cor: "var(--s1)", tipo: "barra", v: hp.pld, corDe: (v, h) => VALE_H.includes(h) ? "var(--vale)" : PONTA_H.includes(h) ? "var(--ponta)" : "var(--demais)" }, { nome: "DECOMP", cor: "var(--ink-2)", v: HORAS.map(() => r.dec), tracejado: true }],
      refs: [{ v: r.piso, nome: "piso" }], casas: 1, fmtY: v => n(v, 0) }) : null,
    secoes: () => [
      ...(hp ? [{ titulo: "Por bloco de horas", tabela: { colunas: ["Bloco", "PLD médio", "Contribuição ao desvio"], casas: 1, linhas: [
          ["Vale 8h–15h", mediaH(hp.pld, VALE_H), b ? { h: sn(b.vale, 1) } : null], ["Ponta 18h–21h", mediaH(hp.pld, PONTA_H), b ? { h: sn(b.ponta, 1) } : null], ["Demais horas", mediaH(hp.pld, demaisH), b ? { h: sn(b.demais, 1) } : null]],
          total: ["Dia", r.med, b ? { h: sn(b.delta, 1) } : { h: sn(dv, 1) }] }, nota: `Hora mais cara: ${cara}h, R$ ${n(hp.pld[cara], 1)}. Contribuição = quanto as horas do bloco somam ao desvio do dia contra o DECOMP.` },
        { titulo: "Hora a hora", tabela: { colunas: ["Hora", "PLD", "− DECOMP", "Hora", "PLD", "− DECOMP"], casas: 1, linhas: HORAS.slice(0, 12).map(h => {
          const c = hh => [{ h: `${String(hh).padStart(2, "0")}h${VALE_H.includes(hh) ? tg("vale") : PONTA_H.includes(hh) ? tg("ponta") : ""}` }, hp.pld[hh], { h: sn(hp.pld[hh] - r.dec, 1) }];
          return [...c(h), ...c(h + 12)]; }), esq: [3] } }]
        : b ? [{ titulo: "Por bloco de horas", tabela: { colunas: ["Bloco", "Contribuição"], casas: 1, linhas: [["Vale 8h–15h", b.vale], ["Ponta 18h–21h", b.ponta], ["Demais horas", b.demais]], total: ["Desvio do dia", b.delta] }, nota: "Perfil horário deste dia fora da janela guardada (últimos meses)." }] : []),
    ],
    origem: origem(`<h4>Conta</h4><ol class="passos"><li>PLD do dia = média das 24 horas do DESSEM${calculado(d) ? " (calculado do CMO do deck pela regra da CCEE: entre o piso e o teto)" : " (publicado pela CCEE)"}.</li><li>Desvio = PLD do dia − DECOMP vigente na semana operativa (sábado a sexta): ${n(r.med, 1)} − ${n(r.dec, 1)} = <b>${sn(dv, 1)}</b>.</li><li>Contribuição de cada bloco = Σ(PLD da hora − DECOMP) das horas do bloco ÷ 24.</li></ol>
      <h4>Insumos</h4><dl class="det-dl"><dt>Submercado</dt><dd>${SUBN[sub]}</dd><dt>Semana operativa</dt><dd>${rv ? `RV${rv.rv} · ${dataBr(sm)} a ${dataBr(somaDias(sm, 6))}` : dataBr(sm)}</dd><dt>Piso do ano</dt><dd>${n(r.piso, 2)}</dd><dt>Situação</dt><dd>${calculado(d) ? "calculado do deck" : "publicado"}</dd></dl>`) };
}
function itemMes(sub, r) {
  const L = dias(sub).filter(x => x.data.slice(0, 7) === r.mes), B = Object.fromEntries((D.dias_blocos[sub] || []).filter(x => x.data.slice(0, 7) === r.mes).map(x => [x.data, x]));
  const pior = L.length ? L.reduce((a, x) => (Math.abs(x.med - x.dec) > Math.abs(a.med - a.dec) ? x : a)) : null;
  return { id: `risk:mes:${sub}:${r.mes}`, titulo: `Desvio de ${rot(r.mes)} · ${SUBN[sub]}`, rota: "#risk/hoje", dica: `${rot(r.mes)}: ${sn(r.delta, 1)}`,
    valor: `${seta(r.delta, 0.05)} ${sn(r.delta, 1)} <span class="stat-un">R$/MWh sobre o DECOMP</span>`, quando: frHtml(),
    chaves: [{ r: "DESSEM (PLD médio)", v: n(r.dessem, 1), forte: true }, { r: "DECOMP vigente", v: n(r.decomp, 1) }, { r: "Vale 8h–15h", v: sn(r.vale, 1) }, { r: "Ponta 18h–21h", v: sn(r.ponta, 1) }, { r: "Demais horas", v: sn(r.demais, 1) }, { r: "Dias", v: String(r.dias || L.length), d: r.parcial ? "mês em curso" : "mês fechado" }],
    resumo: `<p>DESSEM ${n(r.dessem, 1)} − DECOMP ${n(r.decomp, 1)} = <b>${sn(r.delta, 1)}</b>${r.parcial ? ` em ${r.dias} dias (realizado até o último deck)` : ""}. A ponta explica ${sn(r.ponta, 1)}, o vale ${sn(r.vale, 1)} e as demais horas ${sn(r.demais, 1)}.${pior ? ` Dia mais afastado: ${dataBr(pior.data)} (${sn(pior.med - pior.dec, 1)}).` : ""}</p>`,
    grafico: L.length > 1 ? el => Q.grafico(el, { xs: L.map(x => x.data), rotX: ddmm, h: 140, series: [{ nome: "Vale", cor: "var(--vale)", tipo: "pilha", v: L.map(x => B[x.data] ? B[x.data].vale : null) }, { nome: "Ponta", cor: "var(--ponta)", tipo: "pilha", v: L.map(x => B[x.data] ? B[x.data].ponta : null) }, { nome: "Demais", cor: "var(--demais)", tipo: "pilha", v: L.map(x => B[x.data] ? B[x.data].demais : null) }, { nome: "Desvio", cor: "var(--ink)", v: L.map(x => x.med - x.dec), larg: 1.4 }], casas: 1, fmtY: v => n(v, 0) }) : null,
    secoes: () => [{ titulo: "Dias do mês", tabela: { colunas: ["Dia", "Tipo", "PLD médio", "DECOMP", "Desvio", "Vale no piso"], esq: [1], casas: 1,
      linhas: L.slice().reverse().map(x => [{ h: `${ddmm(x.data)} ${diaSem(x.data)}${calculado(x.data) ? tg("calc.") : ""}` }, x.tipo || "—", x.med, x.dec, { h: sn(x.med - x.dec, 1) }, { h: `${x.hpiso} h` }]) },
      nota: "Desvio contra o DECOMP vigente na semana operativa de cada dia. Clique num dia no gráfico da tela para o hora a hora." }],
    origem: origem(`<h4>Conta</h4><ol class="passos"><li>Desvio do mês = PLD médio do DESSEM no mês − DECOMP vigente (média dos dias): ${n(r.dessem, 1)} − ${n(r.decomp, 1)} = <b>${sn(r.delta, 1)}</b>.</li><li>Cada bloco é a contribuição das suas horas para a média do mês: vale ${sn(r.vale, 1)} + ponta ${sn(r.ponta, 1)} + demais ${sn(r.demais, 1)} = ${sn(r.vale + r.ponta + r.demais, 1)}.</li></ol>`) };
}

/* ---------------- itens (o mesmo item na Mesa, na tela e na caixa de alertas) ---------------- */
function itemUltimo(sub) {
  const u = ultimo(sub), L = dias(sub).slice(-30), base = itemDia(sub, u.data);
  return { ...base, id: `risk:ultimo:${sub}`, titulo: `PLD médio do último dia · ${SUBN[sub]} · ${dataBr(u.data)}`,
    secoes: () => [...base.secoes(), { titulo: "Últimos 30 dias", tabela: { colunas: ["Dia", "PLD médio", "DECOMP", "Desvio", "Vale no piso", "Mín.", "Máx."], casas: 1,
      linhas: L.slice().reverse().map(r => [{ h: `${ddmm(r.data)} ${diaSem(r.data)}${calculado(r.data) ? tg("calc.") : ""}` }, r.med, r.dec, { h: sn(r.med - r.dec, 1) }, { h: `${r.hpiso} h` }, r.min, r.max]) } }],
    grafico: el => { const g1 = document.createElement("div"), g2 = document.createElement("div"); el.append(g1, g2); if (base.grafico) base.grafico(g1);
      Q.grafico(g2, { xs: L.map(r => r.data), rotX: ddmm, h: 120, series: [{ nome: "PLD médio (30 dias)", cor: "var(--s1)", v: L.map(r => r.med) }, { nome: "DECOMP", cor: "var(--ink-2)", tipo: "degrau", v: L.map(r => r.dec) }], casas: 1 }); } };
}
function itemDesvio(sub) {
  const ms = meses(sub), m = ms[ms.length - 1], ult = ms.slice(-12), base = itemMes(sub, m);
  return { ...base, id: `risk:desvio:${sub}`, dica: `${rot(m.mes)}${m.parcial ? ` até ${m.dias} dias` : ""}: ${sn(m.delta, 1)} (vale ${sn(m.vale, 1)}, ponta ${sn(m.ponta, 1)}, demais ${sn(m.demais, 1)})`,
    secoes: () => [{ titulo: "Últimos 12 meses", tabela: { colunas: ["Mês", "DECOMP", "DESSEM", "Desvio", "Vale", "Ponta", "Demais"], casas: 1,
        linhas: ult.slice().reverse().map(r => [{ h: `${rot(r.mes)}${r.parcial ? tg("parcial") : ""}` }, r.decomp, r.dessem, { h: sn(r.delta, 1) }, { h: sn(r.vale, 1) }, { h: sn(r.ponta, 1) }, { h: sn(r.demais, 1) }]) },
        grafico: el => Q.grafico(el, { xs: ult.map(r => r.mes), rotX: rot, h: 130, series: [{ nome: "Vale", cor: "var(--vale)", tipo: "pilha", v: ult.map(r => r.vale) }, { nome: "Ponta", cor: "var(--ponta)", tipo: "pilha", v: ult.map(r => r.ponta) }, { nome: "Demais", cor: "var(--demais)", tipo: "pilha", v: ult.map(r => r.demais) }, { nome: "Desvio", cor: "var(--ink)", v: ult.map(r => r.delta), pontos: true }], casas: 1 }) },
      ...base.secoes()] };
}
function itemSim(mes, Dm) {
  const jan = (iniciarSim(), SIM.jan), { c, R, prem, diasM, ed } = simular(mes, Dm), f = R.faixa_10_90, H = R.direcao_hist, E = R.erro_medio, ow = R.de_onde_vem;
  const an = `${c.h} ${c.h === 1 ? "mês" : "meses"} de antecedência`, nomeDir = DIR[R.direcao], N = diasM.length || 1;
  const pldMes = Math.max(diasM.reduce((a, x) => a + x.pld_dia, 0) / N, c.piso), confere = Math.abs(pldMes - R.pld_previsto) < 0.05;
  const estMes = Math.max(diasM.reduce((a, x) => a + x.pld_dia_esperado_com_pct, 0) / N, c.piso);
  const nU = diasM.filter(x => x._cod === "u").length, nS = diasM.filter(x => x._cod === "s").length;
  const pesos = [["vale no piso", ow.vpiso], ["outras horas", ow.fora], ["ponta", ow.ponta]].sort((a, b) => Math.abs(b[1].valor) - Math.abs(a[1].valor));
  const p12 = R.premio_ponta.media_12m, pj = R.premio_ponta.janela, hp = R.alertas.historico_no_piso;
  const alertasTxt = [R.alertas.decomp_perto_do_piso ? `DECOMP ${Dm - c.piso < 5 ? "no piso" : "perto do piso"}: só há espaço para prêmio; o desconto das outras horas não atua.${hp ? ` Nos ${hp.meses} meses no piso desde 2021: média ${sn(hp.media, 1)}, máx. ${sn(hp.max, 1)} (${rot(hp.mes_max)}).` : ""}` : null,
    R.alertas.ponta_afastada_da_media_12m ? `Prêmio da ponta útil na janela (${sn(pj["útil"], 0)}) longe da média de 12 meses (${sn(p12["útil"], 0)}): o resultado depende disso.` : null].filter(Boolean);
  return { id: `risk:sim:${mes}:${Dm}:${jan}:${assinatura()}`, titulo: `Simulador · PLD médio de ${rot(mes)} · SE/CO`, rota: "#risk/simulador",
    dica: `${rot(mes)} com DECOMP R$ ${n(Dm, 0)}: ${n(R.pld_previsto, 1)} (${nomeDir} de ${sn(R.desvio, 1)})`,
    valor: `R$ ${n(R.pld_previsto, 1)} <span class="stat-un">previsto · DECOMP ${n(Dm, Dm % 1 ? 2 : 0)}</span>`, quando: Q.frescor(D.estado.gerado_em, 7, "Premissas da rodada").html,
    chaves: [{ r: "Direção", v: `${nomeDir} ${sn(R.desvio, 1)}`, d: H.pouco_historico ? "pouco histórico" : `acertou ${H.acertos_desde_mar25} de ${H.previsoes_desde_mar25}`, forte: true },
      { r: "Faixa 10–90%", v: `${n(f[0], 0)}–${n(f[1], 0)}`, d: `erro médio ${n(E.antecedencia, 1)}` }, { r: "Com estresse", v: n(R.sensibilidade.pld, 1), d: `${n(R.sensibilidade.pct_dias_uteis, 0)}% dos úteis a ${n(R.sensibilidade.preco_ponta_util, 0)}` },
      { r: "Ponta de 12 meses", v: n(R.pld_ponta_na_media_12m, 1), d: "prêmio médio" }, { r: "Quando muda", v: c.rv0_publicada ? "RV0 publicada" : `RV0 ~${ddmm(c.rv0)}`, d: c.rv0_publicada ? `erro 1 mês ${n(E.um_mes, 0)}` : `erro ${n(E.antecedencia, 0)} → ${n(E.apos_rv0, 0)}` }],
    resumo: `<p><b>${nomeDir[0].toUpperCase() + nomeDir.slice(1)} de ${sn(R.desvio, 1)}</b> sobre o DECOMP de R$ ${n(Dm, 0)}, com ${an}: PLD médio previsto de R$ ${n(R.pld_previsto, 1)}, faixa provável de ${n(f[0], 1)} a ${n(f[1], 1)}. De onde vem: ${pesos.map(([nm, x]) => `${nm} ${sn(x.valor, 1)} (${pct(x.peso)})`).join(" · ")}.</p>${alertasTxt.map(t => `<p>${t}</p>`).join("")}`,
    grafico: el => Q.grafico(el, { xs: diasM.map(x => x.data), rotX: ddmm, h: 130, series: [{ nome: "PLD do dia", cor: "var(--s1)", tipo: "barra", v: diasM.map(x => x.pld_dia), corDe: (v, i) => diasM[i]._cod === "u" ? "var(--s1)" : "var(--ink-4)" }, { nome: "Com estresse", cor: "var(--ponta)", v: diasM.map(x => x.pld_dia_esperado_com_pct), tracejado: true }], refs: [{ v: Dm, nome: "DECOMP" }], casas: 1, fmtY: v => n(v, 0) }),
    secoes: () => [
      { titulo: "Resumo para a mesa", html: `<dl class="det-dl"><dt>Direção</dt><dd>${H.pouco_historico ? `${nomeDir} · pouco histórico (${H.previsoes_desde_jul24 || 0} previsões desde jul/24)` : `${nomeDir} · previu ${H.previsoes_desde_mar25}× com ${an}, veio ${nomeDir} em ${H.acertos_desde_mar25}`}</dd>
        <dt>Faixa provável 10–90%</dt><dd>${n(f[0], 1)} a ${n(f[1], 1)}${f[0] <= c.piso + 0.5 ? " (limite de baixo no piso)" : ""}</dd><dt>Erro médio</dt><dd>R$ ${n(E.antecedencia, 1)} com ${an}${c.h > 1 && E.um_mes != null ? ` · 1 mês: ${n(E.um_mes, 0)}` : ""}</dd>
        <dt>De onde vem</dt><dd>${pesos.map(([nm, x]) => `${nm} ${sn(x.valor, 1)}`).join(" · ")}</dd><dt>Estresse de ponta</dt><dd>ponta útil a ${n(R.sensibilidade.preco_ponta_util, 0)} em ${n(R.sensibilidade.pct_dias_uteis, 0)}% dos dias → ${n(R.sensibilidade.pld, 1)} (${sn(R.sensibilidade.pld - R.pld_previsto, 1)})</dd>
        <dt>Prêmio da ponta (útil/sáb./dom.)</dt><dd>janela ${TIPOS.map(t => sn(pj[t], 0)).join(" / ")} · 12 meses ${TIPOS.map(t => sn(p12[t], 0)).join(" / ")}</dd><dt>Quando muda</dt><dd>${c.rv0_publicada ? `RV0 publicada em ${dataBr(c.rv0)}` : `RV0 prevista ~${dataBr(c.rv0)}: depois dela o erro cai de ${n(E.antecedencia, 0)} para ${n(E.apos_rv0, 0)}`}</dd></dl>`,
        nota: "Direção pela zona neutra de ±5 R$/MWh sobre o DECOMP; contagem fora da amostra desde mar/2025 (regime atual). Faixa = do 10º ao 90º percentil dos erros dos meses encerrados com a mesma antecedência." },
      { titulo: ed ? "Premissas por tipo de dia (editadas)" : "Premissas padrão por tipo de dia", tabela: { colunas: ["Tipo de dia", "Peso no mês", "Vale no piso (h)", "Outras horas", "Prêmio da ponta"], casas: 1, esq: [],
          linhas: TIPOS.map((t, i) => [t, { h: pct([c.parte_util, c.parte_sabado, c.parte_domingo][i]) }, prem[t].horas_piso, { h: `${sn(prem[t].frac_fora * 100, 1)}% do espaço` }, { h: sn(premioEf(t, "ponta", Dm), 1) }]) },
        nota: `Janela de ${jan} dias para o vale e a ponta; outras horas com o desconto único dos últimos 12 meses.${ed ? " Com as edições feitas no Simulador." : ""}` },
      { titulo: `Dias de ${Q.u.MESL[+mes.slice(5, 7) - 1]} de ${mes.slice(0, 4)}`, html: `<p class="det-nota">${nU} úteis · ${nS} sábados · ${diasM.length - nU - nS} domingos e feriados · média dos dias <b>${n(pldMes, 1)}</b>${confere ? " = PLD previsto ✓" : ""} · com estresse ${n(estMes, 1)}</p>`,
        tabela: { colunas: ["Dia", "Tipo", "Vale no piso", "Outras", "Ponta", "PLD do dia", `Estresse ${n(R.sensibilidade.pct_dias_uteis, 0)}%`], esq: [1], casas: 1,
          linhas: diasM.map(x => [`${ddmm(x.data)} ${x.dia}`, x.tipo, x.horas_piso, x.outras_horas, x.ponta, { v: x.pld_dia, cls: "forte" }, x.pld_dia_esperado_com_pct]),
          total: [`Média dos ${diasM.length} dias${confere ? " ✓" : ""}`, "", null, null, null, pldMes, estMes] },
        nota: `No modelo, todos os dias do mesmo tipo têm o mesmo preço: a tabela mostra como o PLD do mês se forma pelo calendário. PLD do dia = [horas do vale no piso × piso + (20 − horas no piso) × outras horas + 4 × ponta] ÷ 24.` },
    ],
    origem: `<h4>Conta</h4><ol class="passos"><li>Dia típico de cada tipo: [h<sub>piso</sub> × piso (${n(c.piso, 2)}) + (20 − h<sub>piso</sub>) × (DECOMP + fração × espaço) + 4 × (DECOMP + prêmio da ponta)] ÷ 24.</li>
        <li>PLD do mês = média dos dias pelo calendário (${pct(c.parte_util)} úteis, ${pct(c.parte_sabado)} sábados, ${pct(c.parte_domingo)} domingos/feriados), nunca abaixo do piso = <b>${n(R.pld_previsto, 2)}</b>.</li>
        <li>Desvio = previsto − DECOMP = ${n(R.pld_previsto, 1)} − ${n(Dm, 1)} = <b>${sn(R.desvio, 1)}</b> → ${nomeDir} (zona neutra ±5).</li>
        <li>Faixa 10–90% = previsto + percentis 10 e 90 do erro histórico com ${an} (<code>confianca.json</code>).</li>
        <li>Estresse: (1 − p) × previsto + p × cenário com a ponta útil a R$ ${n(R.sensibilidade.preco_ponta_util, 0)} (p90 das horas de ponta do mês corrente), p = ${n(R.sensibilidade.pct_dias_uteis, 0)}% = ${n(R.sensibilidade.pld, 1)}.</li></ol>
      <p><code>ContaSimulador.resumo</code> e <code>diasMes</code> do app (<code>app/risk_lab_dessem/simulador_conta.js</code>, sem alteração).</p>
      <h4>Insumos</h4><dl class="det-dl"><dt>Mês</dt><dd>${rot(mes)} · ${an}</dd><dt>DECOMP médio</dt><dd>${n(Dm, 2)}</dd><dt>Piso</dt><dd>${n(c.piso, 2)}</dd><dt>Janela das premissas</dt><dd>${jan} dias (<code>premissas_janelas.json</code>)${ed ? ", editadas" : ""}</dd><dt>Desconto das outras horas</dt><dd>${n(D.ref_fora["útil"].valor * 100, 1)}% do espaço (12 meses)</dd><dt>Rodada</dt><dd>${dh(D.estado.gerado_em)}</dd></dl>` };
}

/* ---------------- abas ---------------- */
const UI_HJ = { per: "3m" };
function diasPeriodo(sub, per) {
  const T = dias(sub), u = T[T.length - 1].data;
  if (per === "todo") return T;
  const ini = per === "rev" ? inicioSemana(u) : per === "mes" ? u.slice(0, 8) + "01" : per === "ano" ? u.slice(0, 5) + "01-01" : (() => { const t = new Date(u.slice(0, 8) + "01T12:00:00Z"); t.setUTCMonth(t.getUTCMonth() - 2); return t.toISOString().slice(0, 10); })();
  return T.filter(r => r.data >= ini);
}
function abaHoje(el) {
  const wid = "risk:nivel", gp = "azul";
  const desenhar = () => {
    const sel = Q.selecao(wid, { sub: "SE" }, gp), sub = SUBN[sel.sub] ? sel.sub : "SE";
    const u = ultimo(sub), ms = meses(sub), m = ms[ms.length - 1], L = diasPeriodo(sub, UI_HJ.per), rvU = rvDe(inicioSemana(u.data));
    const PERS = [["rev", `Revisão atual${rvU ? ` (RV${rvU.rv})` : ""}`], ["mes", `Mês corrente (${rot(u.data.slice(0, 7))})`], ["3m", "3 meses"], ["ano", `No ano (${u.data.slice(0, 4)})`], ["todo", "Todo o histórico"]];
    // PLD hora a hora alinhado aos dias (R2): só quando o período cabe nos perfis horários guardados (últimos meses)
    const HH = L.length <= 45 ? L.map(r => ({ r, hp: perfilDia(sub, r.data) })).filter(x => x.hp) : [], hxs = HH.flatMap(x => HORAS.map(h => `${x.r.data}T${String(h).padStart(2, "0")}`));
    const B = (D.dias_blocos[sub] || []).filter(x => x.data >= L[0].data);
    const bIdx = Object.fromEntries(B.map(x => [x.data, x]));
    const d = u.med - u.dec, hoje = hojeIso(), temHoje = L.some(r => r.data === hoje);
    const iU = itemUltimo(sub), iD = itemDesvio(sub);
    el.innerHTML = `<div class="resposta">
        <div class="resp-it principal" ${Q.item(iU)}><span class="resp-rot">PLD médio · ${SUBN[sub]} · ${dataBr(u.data)}</span><span class="resp-val velho-v">R$ ${n(u.med, 1)}</span>
          <span class="resp-sub d-neutro">${seta(d)} ${n(Math.abs(d), 1)} ${d >= 0 ? "acima" : "abaixo"} do DECOMP · ${u.hpiso} h do vale no piso${calculado(u.data) ? " · calculado do deck" : ""}</span>${Q.frescor(u.data, 1, "Dia").html}</div>
        <div class="resp-it" ${Q.item({ id: `risk:hoje:${sub}`, titulo: `PLD de hoje · ${SUBN[sub]}`, valor: temHoje ? "" : Q.ausente("não publicado"), resumo: `<p>PLD de ${dataBr(hoje)} ${temHoje ? "" : "ainda não publicado"}: o último deck processado é de ${dataBr(D.estado.ultimo_deck)} e a CCEE publicou até ${dataBr(D.estado.ultimo_publicado)}.</p>`, origem: origem() })}>
          <span class="resp-rot">PLD de hoje · ${dataBr(hoje)}</span><span class="resp-val">${temHoje ? "" : Q.ausente(`PLD de ${dataBr(hoje)} não publicado: último deck de ${dataBr(D.estado.ultimo_deck)}`)}</span><span class="resp-sub">${temHoje ? "" : `Não publicado: último deck de ${dataBr(D.estado.ultimo_deck)}`}</span>${frHtml()}</div>
        <div class="resp-it" ${Q.item(iD)}><span class="resp-rot">Desvio de ${rot(m.mes)}${m.parcial ? ` (${m.dias} dias)` : ""}</span><span class="resp-val velho-v">${sn(m.delta, 1)}</span><span class="resp-sub">ponta ${sn(m.ponta, 1)} · vale ${sn(m.vale, 1)} · demais ${sn(m.demais, 1)}</span>${frHtml()}</div>
        <div class="resp-it" ${Q.item({ id: "risk:decomp", titulo: "DECOMP vigente", valor: `R$ ${n(D.referencia[0].decomp_vigente, 2)}`, resumo: `<p>DECOMP vigente na semana do último dia (${dataBr(D.referencia[0].ultimo_dia)}); piso de ${n(u.piso, 2)}: espaço de R$ ${n(D.referencia[0].decomp_vigente - u.piso, 2)} para desconto.</p>`, origem: origem(`<p><code>referencia.json</code></p>`), quando: frHtml() })}>
          <span class="resp-rot">DECOMP vigente</span><span class="resp-val velho-v">R$ ${n(D.referencia[0].decomp_vigente, 2)}</span><span class="resp-sub">piso ${n(u.piso, 2)} · espaço ${n(D.referencia[0].decomp_vigente - u.piso, 2)}</span>${frHtml()}</div>
      </div>
      <div class="cartao"><div class="cartao-cab"><h2>${Q.botaoGrupo(wid, gp)}PLD médio diário e DECOMP</h2><div class="ctl">${Q.seletor(wid, "sub", SUBS, sub, "Submercado")}</div></div>
        <div class="pf-ctl"><span class="seg mini" role="group" aria-label="Período">${PERS.map(([k, t]) => `<button type="button" data-hper="${k}" aria-pressed="${k === UI_HJ.per}">${t}</button>`).join("")}</span><span class="fraco">${L.length} dias · ${dataBr(L[0].data)} a ${dataBr(L[L.length - 1].data)}</span></div><div id="g-nivel"></div>
        ${HH.length ? `<h3 class="pf-h3">PLD horário do DESSEM, alinhado aos dias de cima</h3><div id="g-hora"></div>` : ""}
        <p class="cartao-nota">Faixa: PLD horário mínimo e máximo do dia. Dias de ${D.estado.calculados ? `${ddmm(D.estado.calculados[0])} a ${ddmm(D.estado.calculados[1])}` : "—"} calculados do deck (publicação oficial pendente). A mira é compartilhada com o gráfico de baixo. Clique num dia para o detalhe.</p></div>
      <div class="cartao"><div class="cartao-cab"><h2>Desvio por bloco de horas · mesmos dias</h2><span class="fraco">R$/MWh sobre o DECOMP</span></div><div id="g-blocos"></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>Desvio por mês · ${SUBN[sub]}</h2><span class="fraco">clique num mês ou numa linha para o detalhe</span></div><div id="g-mensal"></div>
        <div class="tab-rola"><table class="tab"><thead><tr><th>Mês</th><th class="num">DECOMP</th><th class="num">DESSEM</th><th class="num">Desvio</th><th class="num">Vale</th><th class="num">Ponta</th><th class="num">Demais</th></tr></thead>
        <tbody>${ms.slice(-12).reverse().map(r => `<tr ${Q.item(itemMes(sub, r))}>
          <td>${rot(r.mes)}${r.parcial ? ` <span class="fraco">parcial</span>` : ""}</td><td class="num">${n(r.decomp, 1)}</td><td class="num">${n(r.dessem, 1)}</td><td class="num forte">${seta(r.delta, 0.05)} ${sn(r.delta, 1)}</td><td class="num">${sn(r.vale, 1)}</td><td class="num">${sn(r.ponta, 1)}</td><td class="num">${sn(r.demais, 1)}</td></tr>`).join("")}</tbody></table></div></div>
      ${recolhidoR("risk-td", `Por tipo de dia: contribuição e horas abaixo ou acima do DECOMP · ${SUBN[sub]}`, `<div id="risk-td">${htmlTipoDia(sub)}</div>`)}
      <p class="cartao-nota">Análise estatística, não é PLD oficial. O PLD horário é publicado pela CCEE com os decks do DESSEM. Fontes: decks do DESSEM e do DECOMP da CCEE, PLD horário publicado pela CCEE e limites do PLD de cada ano; dados até ${dataBr(D.estado.ultimo_deck)}${D.estado.calculados ? ` (${ddmm(D.estado.calculados[0])} a ${ddmm(D.estado.calculados[1])} calculados do deck pela regra da CCEE)` : ""}.</p>`;
    ligarRec(el);
    const ligarTD = () => el.querySelectorAll("[data-td]").forEach(b => b.onclick = () => { UI_TD.per = b.dataset.td; el.querySelector("#risk-td").innerHTML = htmlTipoDia(sub); ligarTD(); });
    ligarTD();
    const clique = x => { const it = itemDia(sub, x); if (!it) return; Q.item(it);
      Q.abrirPainel(`risk:dia:${sub}:${x}`); };
    Q.grafico(document.getElementById("g-nivel"), { xs: L.map(r => r.data), rotX: ddmm, h: 230, eixo: "risk-dias", titulo: "PLD médio diário", clique,
      series: [{ nome: "Faixa horária", cor: "var(--s1)", tipo: "faixa", lo: L.map(r => r.min), hi: L.map(r => r.max), opac: 0.1, semLegenda: true },
        { nome: "PLD médio", cor: "var(--s1)", v: L.map(r => r.med), pontos: i => calculado(L[i].data) },
        { nome: "DECOMP", cor: "var(--ink-2)", tipo: "degrau", v: L.map(r => r.dec) }],
      refs: [{ v: u.piso, nome: "piso" }], sombras: D.estado.calculados ? [[D.estado.calculados[0], D.estado.calculados[1]]] : [], casas: 1, fmtY: v => n(v, 0) });
    Q.grafico(document.getElementById("g-blocos"), { xs: L.map(r => r.data), rotX: ddmm, h: 170, eixo: "risk-dias", titulo: "Desvio por bloco", clique,
      series: [{ nome: "Vale", cor: "var(--vale)", tipo: "pilha", v: L.map(r => bIdx[r.data] ? bIdx[r.data].vale : null) }, { nome: "Ponta", cor: "var(--ponta)", tipo: "pilha", v: L.map(r => bIdx[r.data] ? bIdx[r.data].ponta : null) },
        { nome: "Demais", cor: "var(--demais)", tipo: "pilha", v: L.map(r => bIdx[r.data] ? bIdx[r.data].demais : null) }, { nome: "Desvio", cor: "var(--ink)", v: L.map(r => bIdx[r.data] ? bIdx[r.data].delta : null), larg: 1.4 }], casas: 1, fmtY: v => n(v, 0) });
    if (HH.length) Q.grafico(document.getElementById("g-hora"), { xs: hxs, rotX: x => x.endsWith("T00") ? ddmm(x.slice(0, 10)) : "", rotDica: x => `${dataBr(x.slice(0, 10))} ${diaSem(x.slice(0, 10))} · ${+x.slice(11)}h`, h: 150, larguraRot: 40, titulo: "PLD horário",
      series: [{ nome: "PLD horário", cor: "var(--s1)", v: HH.flatMap(x => x.hp.pld), larg: 1.2 }, { nome: "DECOMP", cor: "var(--ink-2)", tipo: "degrau", v: HH.flatMap(x => HORAS.map(() => x.r.dec)) }],
      refs: [{ v: u.piso, nome: "piso" }], casas: 1, fmtY: v => n(v, 0), clique: x => clique(x.slice(0, 10)) });
    const M24 = ms.slice(-24);
    Q.grafico(document.getElementById("g-mensal"), { xs: M24.map(r => r.mes), rotX: (mm, i) => +mm.slice(5, 7) === 1 || i === 0 ? rot(mm) : +mm.slice(5, 7) % 3 === 1 ? Q.u.MESC[+mm.slice(5, 7) - 1] : "", rotDica: rot, h: 170, larguraRot: 30, titulo: "Desvio por mês",
      series: [{ nome: "Vale", cor: "var(--vale)", tipo: "pilha", v: M24.map(r => r.vale) }, { nome: "Ponta", cor: "var(--ponta)", tipo: "pilha", v: M24.map(r => r.ponta) }, { nome: "Demais", cor: "var(--demais)", tipo: "pilha", v: M24.map(r => r.demais) },
        { nome: "Desvio do mês", cor: "var(--ink)", v: M24.map(r => r.delta), pontos: true }], casas: 1, fmtY: v => n(v, 0),
      clique: mm => { const r = M24.find(z => z.mes === mm); if (r) { const it = itemMes(sub, r); Q.item(it); Q.abrirPainel(it.id); } } });
    el.querySelectorAll("[data-hper]").forEach(b => b.onclick = () => { UI_HJ.per = b.dataset.hper; desenhar(); });
  };
  desenhar();
  Q.ouvirVinculo(wid, el, desenhar, gp);
}

function itemDesemp(x) {
  const L = D.backtest.filter(b => b.h === x.h).sort((a, b) => (a.mes < b.mes ? -1 : 1)), ac = L.filter(b => b.direcao_prevista === b.direcao_real).length;
  return { id: `risk:desemp:${x.h}`, titulo: `Desempenho com ${x.h} ${x.h === 1 ? "mês" : "meses"} de antecedência (M+${x.h})`, rota: "#risk/desempenho", valor: `erro ${n(x.erro, 1)} <span class="stat-un">R$/MWh</span>`,
    chaves: [{ r: "Erro médio", v: n(x.erro, 1), forte: true }, { r: "Só o DECOMP", v: n(x.dec, 1), d: `ganho ${n(x.dec - x.erro, 1)}` }, { r: "Viés", v: sn(x.vies, 1) }, { r: "Direção certa", v: pct(x.dir), d: `${x.meses} meses` }],
    resumo: `<p>Com ${x.h} ${x.h === 1 ? "mês" : "meses"} de antecedência, o simulador errou em média R$ ${n(x.erro, 1)} contra R$ ${n(x.dec, 1)} de quem usa só o DECOMP; viés ${sn(x.vies, 1)} (${x.vies > 0 ? "previu acima" : "previu abaixo"} do oficial); acertou a direção em ${pct(x.dir)} dos ${x.meses} meses.</p>`,
    grafico: el => Q.grafico(el, { xs: L.map(b => b.mes), rotX: rot, h: 140, series: [{ nome: "Oficial", cor: "var(--ink)", v: L.map(b => b.real) }, { nome: "Previsto", cor: "var(--s1)", v: L.map(b => b.prev), tracejado: true }, { nome: "DECOMP", cor: "var(--ink-3)", tipo: "degrau", v: L.map(b => b.decomp) }], casas: 1 }),
    secoes: () => [{ titulo: `Mês a mês · M+${x.h}`, tabela: { colunas: ["Mês", "DECOMP", "Previsto", "Oficial", "Erro", "Direção"], esq: [5], casas: 1,
      linhas: L.slice().reverse().map(b => [rot(b.mes), b.decomp, b.prev, b.real, { h: sn(b.erro, 1), cls: Math.abs(b.erro) > 2 * x.erro ? "alto" : "" }, b.direcao_prevista === b.direcao_real ? `acertou (${b.direcao_real})` : `previu ${b.direcao_prevista}, veio ${b.direcao_real}`]) },
      nota: `${ac} de ${L.length} direções certas. Em vermelho, erro acima do dobro do erro médio. Backtest fora da amostra, com o DECOMP realizado do mês.` }],
    origem: `<h4>De onde vem</h4><p><code>desempenho.json</code> e <code>backtest.json</code> do Risk Lab DESSEM: o simulador refeito mês a mês só com as premissas disponíveis em cada data e o DECOMP realizado.</p><h4>Conta</h4><ol class="passos"><li>Erro = previsto − oficial; erro médio = média do erro absoluto.</li><li>Só o DECOMP = erro de quem prevê o PLD igual ao DECOMP.</li><li>Direção pela zona neutra de ±5 R$/MWh sobre o DECOMP.</li></ol>` };
}
/* ---------------- Simulador (como simulador.html do app): entrada → resposta → premissas editáveis com o peso de cada
 * uma e a sensibilidade → de onde vêm as premissas (histórico) → ponta por mês → premissas mês a mês (recolhida) ---------- */
const COR_T = { "útil": "var(--s1)", "sábado": "var(--s3)", "domingo/feriado": "var(--s4)" };
const CURTO_T = { "útil": "útil", "sábado": "sáb.", "domingo/feriado": "dom." };
const NOME_T = { "útil": "Dia útil", "sábado": "Sábado", "domingo/feriado": "Domingo/feriado" };
const TIPOS_SEG = TIPOS.map(t => [t, NOME_T[t]]);
const UI_SIM = { per: "6m", tpj: "útil", tpm: "útil", pmMes: null, tmm: "útil" };
const ABERTO_R = {};
const segUI = (chave, ops, atual, rotulo) => `<span class="seg mini" role="group" aria-label="${esc(rotulo)}">${ops.map(([v, t]) => `<button type="button" data-ui="${chave}" data-v="${esc(v)}" aria-pressed="${String(v) === String(atual)}">${t}</button>`).join("")}</span>`;
const recolhidoR = (id, titulo, corpo, dica = "abrir") => `<details class="cartao rec" data-rec="${id}"${ABERTO_R[id] ? " open" : ""}><summary><span class="rec-tit">${titulo}</span><span class="rec-seta fraco">${dica}</span></summary><div class="rec-corpo">${corpo}</div></details>`;
const ligarRec = el => el.querySelectorAll("details[data-rec]").forEach(d => d.addEventListener("toggle", () => { ABERTO_R[d.dataset.rec] = d.open; }));
const iniPeriodo = (datas, per) => { if (per === "todo") return datas.findIndex(d => d >= "2025-01-01"); const u = new Date(datas[datas.length - 1] + "T12:00:00Z"); u.setUTCMonth(u.getUTCMonth() - (per === "6m" ? 6 : 12)); const s = u.toISOString().slice(0, 10); return Math.max(0, datas.findIndex(d => d >= s)); };
const rotDia = (d, i) => d.endsWith("-01") ? (d.slice(5, 7) === "01" || i === 0 ? rot(d.slice(0, 7)) : Q.u.MESC[+d.slice(5, 7) - 1]) : "";

// tabela única de premissas (D090): premissa × útil, sábado, domingo/feriado, "No mês" e "Peso", e a linha do desvio
function tabelaPremissas(c, R) {
  const r = R._r, Dm = SIM.dec, pad = premPadrao(SIM.jan), J = D.premissas_janelas[SIM.jan];
  const absTot = Math.abs(r.vpiso) + Math.abs(r.fora) + Math.abs(r.ponta) || 1;
  const ef = (t, g) => r.porTipo[t] ? `efeito ${sn(r.porTipo[t].s * r.porTipo[t][g], 1)}` : "—";
  const campo = (k, t, val, ph, edt, rotulo, dica) => `<input type="text" class="campo cel${edt ? " dig" : ""}" inputmode="decimal" data-pk="${k}" data-pt="${t}" value="${edt ? val : ""}" placeholder="${ph}" aria-label="${esc(rotulo)}"${dica ? ` title="${esc(dica)}"` : ""}>`;
  const colMes = g => `<td class="num forte">${sn(r[g], 1)}</td><td class="num">${pct(Math.abs(r[g]) / absTot)}</td>`;
  const parte = { "útil": c.parte_util, "sábado": c.parte_sabado, "domingo/feriado": c.parte_domingo };
  const esp = Math.max(Dm - c.piso, 0), fora = SIM.prem["útil"].frac_fora, foraEd = Math.abs(fora - pad["útil"].frac_fora) > 1e-6;
  const lPiso = TIPOS.map(t => { const edt = Math.abs(SIM.prem[t].horas_piso - pad[t].horas_piso) > 1e-6;
    return `<td class="num">${campo("horas_piso", t, n(SIM.prem[t].horas_piso, 1), n(pad[t].horas_piso, 1), edt, `Vale no piso · ${t}`, `Horas do vale (8h–15h) no piso por dia: média dos ${n(J[t].dias, 0)} dias de ${t} da janela.`)}<small>${ef(t, "vpiso")}</small></td>`; }).join("");
  const lFora = `<td class="num" colspan="3">${campo("frac_fora", "todos", sn(fora * 100, 1), sn(pad["útil"].frac_fora * 100, 1), foraEd, "Outras horas · todos os dias", "Desconto das horas fora do piso e da ponta sobre o DECOMP, em % do espaço DECOMP − piso, um número para os três tipos de dia. Padrão: média dos 12 meses encerrados (D087).")}<small>${esp > 0 ? `${sn(fora * esp, 1)} R$/h sobre o DECOMP · ${TIPOS.map(t => `${CURTO_T[t]} ${r.porTipo[t] ? sn(r.porTipo[t].s * r.porTipo[t].fora, 1) : "—"}`).join(" · ")}` : "DECOMP no piso: sem efeito"}</small></td>`;
  const lPonta = TIPOS.map(t => { const F = SIM.fix[t].ponta, outro = Math.abs(SIM.prem[t].premio_ponta - pad[t].premio_ponta) > 0.05, edt = F != null || outro, pr = premioEf(t, "ponta", Dm);
    return `<td class="num">${campo("ponta", t, n(precoEf(t, "ponta", Dm, c.piso), 0), n(precoEf(t, "ponta", Dm, c.piso), 0), edt, `Preço da ponta · ${t}`, `Na janela: média ${n(J[t].ponta_media, 0)} · menor dia ${n(J[t].ponta_min_dia, 0)} · maior dia ${n(J[t].ponta_max_dia, 0)} · hora mais cara ${n(J[t].ponta_max_hora, 0)}. Digite um preço para fixá-lo.`)}<small>${F != null ? `fixado · prêmio ${sn(pr, 0)}` : `${n(Dm, 0)} ${pr < 0 ? "−" : "+"} ${n(Math.abs(pr), 0)}${outro ? " (histórico)" : ""}`}</small></td>`; }).join("");
  return `<div class="tab-rola livre"><table class="tab sim-prem"><colgroup><col class="c-rot"><col span="3"><col class="c-m"><col class="c-m"></colgroup>
    <thead><tr><th>Premissa</th>${TIPOS.map(t => `<th class="num">${NOME_T[t]}<small data-dica="${pct(parte[t])} dos dias do mês; ${n(J[t].dias, 0)} dias deste tipo na janela">${pct(parte[t])} · ${n(J[t].dias, 0)} d</small></th>`).join("")}<th class="num">No mês</th><th class="num">Peso</th></tr></thead>
    <tbody><tr><th scope="row">Vale no piso<small>h/dia, de 8</small></th>${lPiso}${colMes("vpiso")}</tr>
      <tr><th scope="row">Outras horas<small>% do espaço · todos os dias</small></th>${lFora}${colMes("fora")}</tr>
      <tr><th scope="row">Preço da ponta<small>R$/MWh, 18h–21h</small></th>${lPonta}${colMes("ponta")}</tr>
      <tr class="sim-tot"><th scope="row">Desvio do mês</th>${TIPOS.map(t => { const d = r.porTipo[t]; return `<td class="num">${d ? sn(d.s * (d.vpiso + d.fora + d.ponta), 1) : "—"}</td>`; }).join("")}<td class="num forte">${sn(R.desvio, 1)}</td><td class="num">100%</td></tr></tbody></table></div>`;
}
// sensibilidade presa à tabela (D090, D093): preço da ponta útil no cenário e régua do % dos dias úteis
function linhaSens(c, R, mix) {
  const pu = precoEf("útil", "sens", SIM.dec, c.piso), F = SIM.fix["útil"].sens, dias_ = (D.ponta_dias || {})["útil"] || [], k = dias_.filter(v => v >= pu).length;
  return `<div class="sim-sens"><span class="rot-seg">Estresse: ponta do dia útil a R$</span><input type="text" class="campo cel curto${F != null ? " dig" : ""}" inputmode="decimal" data-pk="sens" data-pt="útil" value="${F != null ? n(F, 0) : ""}" placeholder="${n(pu, 0)}" aria-label="Preço da ponta do dia útil no estresse (R$/MWh)">
    <span class="fraco">${F != null ? "fixado" : `p90 de ${rot(D.sensibilidade.mes)}`}</span>
    <span class="regua" role="group" aria-label="% dos dias úteis com a ponta nesse preço">${[0, 5, 25, 50, 75, 100].map(q => `<button type="button" data-pct="${q}" aria-pressed="${q === SIM.pct}"><b>${q}%</b>${n(mix(q / 100), 1)}</button>`).join("")}</span>
    <span class="fraco sim-sens-n">12 meses: ponta útil ≥ R$ ${n(pu, 0)} em ${pct(dias_.length ? k / dias_.length : null)} dos dias (${k} de ${dias_.length})</span></div>`;
}
function itemPontaMes(T, mes) {
  const r = (D.ponta_mensal[T] || []).find(x => x.mes === mes); if (!r) return null;
  const vs = ((D.ponta_horas || {})[mes] || {})[T] || [], q = ((D.ponta_quantis || {})[mes] || {})[T] || [], parcial = mes === D.referencia[0].ultimo_dia.slice(0, 7);
  const amp = vs.length ? Math.max(...vs) - Math.min(...vs) : 0, passo = amp > 600 ? 50 : amp > 250 ? 20 : amp > 60 ? 10 : 5;
  const bins = new Map(); vs.forEach(v => { const b = Math.floor(v / passo) * passo; bins.set(b, (bins.get(b) || 0) + 1); });
  const B = vs.length ? (() => { const a = Math.min(...bins.keys()), z = Math.max(...bins.keys()), L = []; for (let b = a; b <= z; b += passo) L.push(b); return L; })() : [];
  return { id: `risk:pm:${T}:${mes}`, titulo: `Ponta de ${rot(mes)} · ${NOME_T[T].toLowerCase()} · SE/CO`, rota: "#risk/simulador", dica: `${rot(mes)}: ponta média R$ ${n(r.ponta, 0)} (prêmio ${sn(r.premio, 0)})`,
    valor: `R$ ${n(r.ponta, 0)} <span class="stat-un">ponta média 18h–21h${parcial ? " · parcial" : ""}</span>`, quando: frHtml(),
    chaves: [{ r: "Prêmio sobre o DECOMP", v: sn(r.premio, 0), forte: true }, { r: "DECOMP médio", v: n(r.decomp, 0) }, { r: "Menor · maior dia", v: `${n(r.ponta_min_dia, 0)} · ${n(r.ponta_max_dia, 0)}` }, { r: "Hora mais cara", v: n(r.ponta_max_hora, 0) },
      { r: "p10 · p50 · p90", v: q.length ? q.map(v => n(v, 0)).join(" · ") : "—", d: `${vs.length} horas de ponta` }, { r: "Dias com prêmio ≥ 100", v: r.dias_premio_100 != null ? `${r.dias_premio_100} de ${r.dias}` : "—" }],
    resumo: `<p>Em ${Q.u.MESL[+mes.slice(5, 7) - 1]} de ${mes.slice(0, 4)}${parcial ? " (parcial)" : ""}, a ponta dos dias de ${T} ficou em média em R$ ${n(r.ponta, 0)}, ${sn(r.premio, 0)} sobre o DECOMP médio de ${n(r.decomp, 0)}; do menor ao maior dia, de ${n(r.ponta_min_dia, 0)} a ${n(r.ponta_max_dia, 0)}.${q.length ? ` Metade das horas ficou abaixo de R$ ${n(q[1], 0)}; 1 em 10 acima de ${n(q[2], 0)}.` : ""}</p>`,
    grafico: B.length ? el => Q.grafico(el, { xs: B, rotX: b => n(b, 0), rotDica: b => `R$ ${n(b, 0)} a ${n(b + passo, 0)}`, h: 140, titulo: "Dispersão das horas de ponta", legTitulo: `Horas de ponta por faixa de R$ ${passo}`,
      series: [{ nome: "Horas", cor: "var(--ponta)", tipo: "barra", v: B.map(b => bins.get(b) || 0) }], casas: 0, fmtY: v => n(v, 0) }) : null,
    origem: `<h4>De onde vem</h4><p><code>ponta_mensal.json</code>, <code>ponta_horas.json</code> e <code>ponta_quantis.json</code> do Risk Lab DESSEM: o PLD das horas de 18h a 21h dos dias de ${T} do mês, SE/CO.</p>` };
}

function abaSimulador(el) {
  iniciarSim();
  el.innerHTML = `<div id="sim-topo"></div>
    <div class="cartao" id="sim-hist"></div>
    <div class="cartao" id="sim-pm"></div>
    <div id="sim-mm"></div>
    <p class="cartao-nota">Análise estatística, não é PLD oficial. O PLD horário é publicado pela CCEE com os decks do DESSEM.</p>`;
  const topo = el.querySelector("#sim-topo");
  const desenharTopo = foco => {
    const it = itemSim(SIM.mes, SIM.dec), { c, R, mix, ed } = simular(SIM.mes, SIM.dec), f = R.faixa_10_90, ow = R.de_onde_vem, J = D.premissas_janelas[SIM.jan];
    const tot = Math.abs(ow.vpiso.valor) + Math.abs(ow.fora.valor) + Math.abs(ow.ponta.valor) || 1;
    const barra = (nome, v, cor) => `<div class="sim-b"><span>${nome}</span><span class="sim-trilho"><i style="width:${(Math.abs(v) / tot * 100).toFixed(1)}%;background:${cor}"></i></span><b>${sn(v, 1)}</b></div>`;
    const al = R.alertas, hp = al.historico_no_piso, pju = R.premio_ponta.janela["útil"], p12u = R.premio_ponta.media_12m["útil"], esp = SIM.dec - c.piso;
    const alertas = [al.decomp_perto_do_piso ? `DECOMP ${esp < 5 ? "no piso" : "perto do piso"}: só há espaço para prêmio; o desconto das outras horas não atua.${hp ? ` Nos ${hp.meses} meses no piso desde 2021: média ${sn(hp.media, 1)}, máx. ${sn(hp.max, 1)} (${rot(hp.mes_max)}).` : ""}` : null,
      al.ponta_afastada_da_media_12m ? `Prêmio da ponta útil (${sn(pju, 0)}) ${pju > p12u ? "bem acima" : "bem abaixo"} da média de 12 meses (${sn(p12u, 0)}): o resultado depende disso.` : null,
      ed ? "Premissas editadas: o histórico de acerto e a faixa valem para as premissas padrão." : null].filter(Boolean);
    topo.innerHTML = `<div class="cartao sim-ent"><div class="sim-linha"><span class="rot-seg">Mês</span><span class="seg">${D.calendario.map(x => `<button type="button" data-mes="${x.mes}" aria-pressed="${x.mes === SIM.mes}" data-dica="${x.h} ${x.h === 1 ? "mês" : "meses"} de antecedência">${rot(x.mes)}</button>`).join("")}</span>
          <label class="rot-seg" for="sim-dec">DECOMP médio</label><input type="text" id="sim-dec" class="campo cel curto" inputmode="decimal" value="${n(SIM.dec, SIM.dec % 1 ? 2 : 0)}" aria-describedby="sim-dec-n">
          <button type="button" class="btn mini" id="sim-vig" data-dica="DECOMP vigente na semana do último dia">Vigente ${n(D.referencia[0].decomp_vigente, 2)}</button></div>
        <div class="sim-linha"><span class="rot-seg">Janela das premissas</span><span class="seg mini">${["7", "14", "30", "60"].map(j => `<button type="button" data-jan="${j}" aria-pressed="${j === SIM.jan}">${j} dias${+j === D.janela_padrao ? " (padrão)" : ""}</button>`).join("")}</span>
          <span class="fraco">${dataBr(J.inicio)} a ${dataBr(J.fim)} · piso ${n(c.piso, 2)}${c.piso_estimado ? " (estimado)" : ""} · ${c.rv0_publicada ? `RV0 publicada em ${ddmm(c.rv0)}` : `RV0 prevista ~${ddmm(c.rv0)}`}</span>
          ${ed ? `<span class="tag ed">premissas editadas</span>` : ""}<button type="button" class="btn mini" id="sim-padrao" ${ed || SIM.jan !== String(D.janela_padrao) || SIM.pct !== D.sensibilidade.pct ? "" : "disabled"} data-dica="Volta às premissas padrão: janela de ${D.janela_padrao} dias, sem edições, estresse em ${D.sensibilidade.pct}%">↺ Premissas padrão</button></div>
        <p class="fraco" id="sim-dec-n">Digite e tecle Enter (Esc desfaz). Em branco, cada premissa usa o padrão da janela (cinza); digitada, fica em negrito.</p></div>
      <div class="resposta">
        <div class="resp-it principal" ${Q.item(it)}><span class="resp-rot">PLD médio previsto · ${rot(SIM.mes)} · SE/CO</span><span class="resp-val">R$ ${n(R.pld_previsto, 1)}</span>
          <span class="resp-sub d-neutro">${seta(R.desvio, 5)} ${DIR[R.direcao]} de ${sn(R.desvio, 1)} sobre o DECOMP de ${n(SIM.dec, 0)}</span>${Q.frescor(D.estado.gerado_em, 7, "Premissas").html}</div>
        <div class="resp-it" ${Q.item({ ...it, id: it.id + ":faixa", titulo: `Faixa provável · ${rot(SIM.mes)}`, valor: `${n(f[0], 0)} a ${n(f[1], 0)}` })}><span class="resp-rot">Faixa 10–90%</span><span class="resp-val">${n(f[0], 0)}–${n(f[1], 0)}</span><span class="resp-sub">erro histórico com ${c.h} ${c.h === 1 ? "mês" : "meses"} de antecedência</span></div>
        <div class="resp-it" ${Q.item({ ...it, id: it.id + ":sens", titulo: `Estresse da ponta · ${rot(SIM.mes)}`, valor: `R$ ${n(R.sensibilidade.pld, 1)}` })}><span class="resp-rot">Com estresse na ponta</span><span class="resp-val">R$ ${n(R.sensibilidade.pld, 1)}</span><span class="resp-sub">${n(R.sensibilidade.pct_dias_uteis, 0)}% dos dias úteis com a ponta a R$ ${n(R.sensibilidade.preco_ponta_util, 0)}</span></div>
        <div class="resp-it" ${Q.item({ ...it, id: it.id + ":dir", titulo: "Direção no histórico" })}><span class="resp-rot">Direção acertada desde mar/25</span><span class="resp-val">${R.direcao_hist.acertos_desde_mar25} de ${R.direcao_hist.previsoes_desde_mar25}</span><span class="resp-sub">${R.direcao_hist.pouco_historico ? "pouco histórico nesta direção" : `erro médio ${n(R.erro_medio.antecedencia, 1)}`}</span></div>
      </div>
      <div class="sim-grade"><div class="cartao"><div class="cartao-cab"><h2>Premissas do mês e o peso de cada uma</h2><span class="fraco">R$/MWh na média do mês</span></div>
          ${tabelaPremissas(c, R)}${linhaSens(c, R, mix)}</div>
        <div class="cartao"><div class="cartao-cab"><h2>De onde vem o desvio</h2></div>
          ${barra("Vale no piso", ow.vpiso.valor, "var(--vale)")}${barra("Outras horas", ow.fora.valor, "var(--demais)")}${barra("Ponta 18h–21h", ow.ponta.valor, "var(--ponta)")}
          <p class="cartao-nota">Com o prêmio da ponta na média de 12 meses (${TIPOS.map(t => sn(R.premio_ponta.media_12m[t], 0)).join(" / ")}): PLD ${n(R.pld_ponta_na_media_12m, 1)}.</p>
          ${alertas.length ? `<ul class="sim-al">${alertas.map(a => `<li>${a}</li>`).join("")}</ul>` : `<p class="cartao-nota">Sem alertas da conta para estas premissas.</p>`}
          <p class="cartao-nota">Os dias do mês, um por linha, ficam no detalhe do PLD previsto (Dados, com Exportar CSV).</p></div></div>`;
    ligarTopo();
    if (foco) { const i = topo.querySelector(`[data-pk="${foco.k}"][data-pt="${foco.t}"]`) || (foco.k === "dec" ? topo.querySelector("#sim-dec") : null); if (i) { i.focus(); i.select && i.select(); } }
  };
  const aplicarPrem = i => {
    const k = i.dataset.pk, t = i.dataset.pt, v = Q.u.parseNum(i.value), pad = premPadrao(SIM.jan);
    if (k === "horas_piso") SIM.prem[t].horas_piso = v == null ? pad[t].horas_piso : Math.min(Math.max(v, 0), 8);
    else if (k === "frac_fora") TIPOS.forEach(u => { SIM.prem[u].frac_fora = v == null ? pad[u].frac_fora : v / 100; });
    else if (k === "ponta") { SIM.fix[t].ponta = v == null ? null : Math.max(v, 0); if (v == null) SIM.prem[t].premio_ponta = pad[t].premio_ponta; }
    else if (k === "sens") SIM.fix["útil"].sens = v == null ? null : Math.max(v, 0);
  };
  function ligarTopo() {
    topo.querySelectorAll("[data-mes]").forEach(b => b.onclick = () => { SIM.mes = b.dataset.mes; desenharTopo(); desenharHist(); });
    topo.querySelectorAll("[data-jan]").forEach(b => b.onclick = () => { voltarPadrao(b.dataset.jan); desenharTopo(); desenharHist(); desenharMM(); });
    topo.querySelector("#sim-padrao").onclick = () => { voltarPadrao(); desenharTopo(); desenharHist(); desenharMM(); };
    topo.querySelector("#sim-vig").onclick = () => { SIM.dec = decVigente(); desenharTopo(); desenharHist(); desenharMM(); };
    topo.querySelectorAll("[data-pct]").forEach(b => b.onclick = () => { SIM.pct = +b.dataset.pct; desenharTopo(); });
    const dec = topo.querySelector("#sim-dec");
    const aplicarDec = foco => { const v = Q.u.parseNum(dec.value); if (v == null || v <= 0) { dec.value = n(SIM.dec, SIM.dec % 1 ? 2 : 0); return; } if (Math.abs(v - SIM.dec) < 1e-9) return; SIM.dec = Math.round(v * 100) / 100; desenharTopo(foco); desenharHist(); desenharMM(); };
    dec.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); aplicarDec({ k: "dec" }); } else if (e.key === "Escape") dec.value = n(SIM.dec, SIM.dec % 1 ? 2 : 0); });
    dec.addEventListener("change", () => aplicarDec());
    topo.querySelectorAll("input[data-pk]").forEach(i => {
      const antes = i.value;
      i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); if (i.value !== antes) { aplicarPrem(i); desenharTopo({ k: i.dataset.pk, t: i.dataset.pt }); desenharMM(); } }
        else if (e.key === "Escape") i.value = antes; });
      i.addEventListener("change", () => { if (i.value === antes || !i.isConnected) return; aplicarPrem(i); desenharTopo(); desenharMM(); });
    });
  }

  // de onde vêm as premissas: médias móveis da ponta (clique numa etiqueta usa o prêmio), horas no piso e desconto
  const hist = el.querySelector("#sim-hist");
  function desenharHist() {
    const T = UI_SIM.tpj, PJ = D.ponta_janelas[T], R12 = PJ.ref12, HP = D.premissas_hist, iC = Object.fromEntries(HP.colunas.map((c, i) => [c, i]));
    const c = D.calendario.find(x => x.mes === SIM.mes), ult = k => PJ[k][PJ[k].length - 1];
    const JN = [["7", "7 dias", "var(--s4)"], ["14", "14 dias", "var(--s1)"], ["30", "30 dias", "var(--s3)"], ["60", "60 dias", "var(--ink-2)"]];
    hist.innerHTML = `<div class="cartao-cab"><h2>De onde vêm as premissas</h2><div class="ctl">${segUI("per", [["6m", "6 meses"], ["12m", "12 meses"], ["todo", "Desde jan/25"]], UI_SIM.per, "Período dos gráficos")}</div></div>
      <div class="sim-h-cab"><h3>Preço da ponta · médias móveis de 7, 14, 30 e 60 dias</h3>${segUI("tpj", TIPOS_SEG, T, "Tipo de dia da ponta")}</div>
      <div id="g-pj"></div>
      <div class="chips-pj">${JN.map(([k, nome, cor]) => { const p = ult(k + "p"), livre = SIM.fix[T].ponta == null, sel = livre && Math.abs(SIM.prem[T].premio_ponta - p) < 0.05;
        return `<button type="button" data-chip="${p}" aria-pressed="${sel}" style="--c:${cor}" data-dica="Média R$ ${n(ult(k), 0)} com DECOMP médio ${n(ult(k + "d"), 0)} nesses dias; prêmio ${sn(p, 0)}. Clique para usar este prêmio no simulador."><small>${nome}${+k === D.janela_padrao ? " · padrão" : ""}</small>R$ ${n(ult(k), 0)}<small>prêmio ${sn(p, 0)} → ${n(Math.max(SIM.dec + p, c.piso), 0)}</small></button>`; }).join("")}
        <button type="button" data-chip="${R12.premio}" aria-pressed="${SIM.fix[T].ponta == null && Math.abs(SIM.prem[T].premio_ponta - R12.premio) < 0.05}" style="--c:var(--am)" data-dica="Média dos 12 meses encerrados (${rot(R12.de)} a ${rot(R12.ate)}), DECOMP médio ${n(R12.decomp, 0)}"><small>12 meses</small>R$ ${n(R12.valor, 0)}<small>prêmio ${sn(R12.premio, 0)} → ${n(Math.max(SIM.dec + R12.premio, c.piso), 0)}</small></button></div>
      <p class="cartao-nota">${NOME_T[T]}: preço médio das horas de 18h a 21h; cada ponto usa só os dias anteriores à data. O simulador usa o prêmio sobre o DECOMP (preço − DECOMP médio dos mesmos dias) somado ao DECOMP digitado. Clique numa etiqueta para usar aquele prêmio em ${T}.</p>
      <div class="grade2 sim-h2"><div><h3>Horas do vale no piso · de 8</h3><div id="g-hp-piso"></div></div><div><h3>Desconto das outras horas · % do espaço</h3><div id="g-hp-fora"></div></div></div>
      <p class="cartao-nota">Média móvel de ${HP.janela} dias por tipo de dia. O desconto das outras horas aparece numa curva só e é informativo: o simulador usa a média de 12 meses (${sn(D.ref_fora["útil"].valor * 100, 1)}%, ${rot(D.ref_fora["útil"].de)}–${rot(D.ref_fora["útil"].ate)}), que acertou mais no backtest. Janelas com o DECOMP no piso (espaço abaixo de R$ 20 ou um quarto dos dias no piso) ficam fora da curva: nelas o % não é comparável.</p>`;
    const i0 = iniPeriodo(PJ.datas, UI_SIM.per), xs = PJ.datas.slice(i0), sl = k => PJ[k].slice(i0);
    Q.grafico(hist.querySelector("#g-pj"), { xs, rotX: rotDia, rotDica: dataBr, h: 200, titulo: "Preço da ponta, médias móveis", larguraRot: 34, rotSempre: d => d.endsWith("-01"),
      series: [{ nome: "DECOMP", cor: "var(--ink-3)", tipo: "degrau", v: sl("14d"), larg: 1.2 }, { nome: "12 meses", cor: "var(--am)", v: xs.map(() => R12.valor), tracejado: true, larg: 1.4 },
        ...JN.map(([k, nome, cor]) => ({ nome, cor, v: sl(k), larg: k === String(D.janela_padrao) ? 2.2 : 1.2 }))], casas: 0, fmtY: v => n(v, 0) });
    const porT = Object.fromEntries(["útil", "sábado", "domingo/feriado", "todos"].map(t => [t, new Map((HP.tipos[t] || []).map(r => [r[0], r]))]));
    const dh = HP.tipos["útil"].map(r => r[0]), j0 = iniPeriodo(dh, UI_SIM.per), xh = dh.slice(j0);
    Q.grafico(hist.querySelector("#g-hp-piso"), { xs: xh, rotX: rotDia, rotDica: dataBr, h: 150, y0: 0, y1: 8, larguraRot: 34, rotSempre: d => d.endsWith("-01"),
      series: TIPOS.map(t => ({ nome: NOME_T[t], cor: COR_T[t], v: xh.map(d => { const r = porT[t].get(d); return r ? r[iC.horas_piso] : null; }), larg: t === "útil" ? 2 : 1.2 })), casas: 1, fmtY: v => n(v, 0) });
    const baixo = r => r && (r[iC.espaco] < 20 || (r[iC.frac_dias_piso] ?? 0) >= 0.25);
    Q.grafico(hist.querySelector("#g-hp-fora"), { xs: xh, rotX: rotDia, rotDica: dataBr, h: 150, larguraRot: 34, rotSempre: d => d.endsWith("-01"),
      series: [{ nome: "Todos os dias", cor: "var(--demais)", v: xh.map(d => { const r = porT.todos.get(d); return r && !baixo(r) ? r[iC.frac_fora] * 100 : null; }), larg: 2, fmt: v => sn(v, 0) + "%" },
        { nome: "Média de 12 meses (padrão)", cor: "var(--am)", v: xh.map(() => D.ref_fora["útil"].valor * 100), tracejado: true, larg: 1.4, fmt: v => sn(v, 1) + "%" }], casas: 0, fmtY: v => sn(v, 0) + "%" });
    hist.querySelectorAll("[data-ui]").forEach(b => b.onclick = () => { UI_SIM[b.dataset.ui] = b.dataset.v; desenharHist(); });
    hist.querySelectorAll("[data-chip]").forEach(b => b.onclick = () => { SIM.prem[T].premio_ponta = +b.dataset.chip; SIM.fix[T].ponta = null; desenharTopo(); desenharHist(); desenharMM(); });
  }

  // ponta por mês: média, faixa do menor ao maior dia e DECOMP; clique num mês = dispersão das horas no inspetor
  const pm = el.querySelector("#sim-pm");
  function desenharPM() {
    const T = UI_SIM.tpm, rows = D.ponta_mensal[T] || [], xs = rows.map(r => r.mes);
    pm.innerHTML = `<div class="cartao-cab"><h2>Preço da ponta por mês</h2><div class="ctl">${segUI("tpm", TIPOS_SEG, T, "Tipo de dia")}</div></div><div id="g-pm"></div>
      <p class="cartao-nota">${NOME_T[T]}: média das horas de 18h a 21h de cada mês, com a faixa do menor ao maior dia e o DECOMP médio. O mês corrente é parcial. Clique num mês para a dispersão das horas de ponta no detalhe.</p>`;
    Q.grafico(pm.querySelector("#g-pm"), { xs, rotX: (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", rotDica: rot, h: 200, titulo: "Preço da ponta por mês", larguraRot: 30,
      series: [{ nome: "Menor a maior dia", cor: "var(--ponta)", tipo: "faixa", lo: rows.map(r => r.ponta_min_dia), hi: rows.map(r => r.ponta_max_dia), opac: 0.14 },
        { nome: "DECOMP médio", cor: "var(--ink-3)", tipo: "degrau", v: rows.map(r => r.decomp), larg: 1.4 }, { nome: "Ponta média", cor: "var(--ponta)", v: rows.map(r => r.ponta), pontos: true }], casas: 0, fmtY: v => n(v, 0),
      clique: m => { const it = itemPontaMes(T, m); if (it) { Q.item(it); Q.abrirPainel(it.id); } } });
    pm.querySelectorAll("[data-ui]").forEach(b => b.onclick = () => { UI_SIM[b.dataset.ui] = b.dataset.v; desenharPM(); });
  }

  // premissas mês a mês (recolhida): o que aconteceu por tipo de dia, com a premissa atual e a média de 12 meses no topo
  const mm = el.querySelector("#sim-mm");
  function desenharMM() {
    const R = Object.fromEntries(TIPOS.map(t => [t, Object.fromEntries((D.premissas_mensal[t] || []).map(r => [r.mes, r]))]));
    const xs = Object.keys(R["útil"]).sort(), parcial = xs[xs.length - 1] === D.referencia[0].ultimo_dia.slice(0, 7), c = D.calendario.find(x => x.mes === SIM.mes), M12 = D.media12;
    const atual = (t, k) => k === "ponta_media" ? precoEf(t, "ponta", SIM.dec, c.piso) : SIM.prem[t][k];
    const m12 = (t, k) => k === "frac_fora" ? D.ref_fora[t].valor : k === "ponta_media" ? Math.max(SIM.dec + M12[t].premio_ponta, c.piso) : M12[t][k];
    const cel = (k, v) => `<td class="num">${v == null ? "—" : k === "frac_fora" ? sn(v * 100, 0) + "%" : n(v, k === "horas_piso" ? 1 : 0)}</td>`;
    const lin = (rotulo, f, dec, cls) => `<tr${cls ? ` class="${cls}"` : ""}><td>${rotulo}</td><td class="num">${dec == null ? "—" : n(dec, 0)}</td>${["horas_piso", "frac_fora", "ponta_media"].map(k => TIPOS.map(t => cel(k, f(t, k))).join("")).join("")}</tr>`;
    mm.innerHTML = recolhidoR("risk-mm", "Premissas mês a mês: o que aconteceu", `<div class="tab-rola"><table class="tab"><thead><tr><th rowspan="2">Mês</th><th rowspan="2" class="num">DECOMP</th><th class="grupo" colspan="3">Vale no piso, h</th><th class="grupo" colspan="3">Outras horas, % do espaço</th><th class="grupo" colspan="3">Ponta, R$/MWh</th></tr>
      <tr>${[0, 1, 2].map(() => TIPOS.map(t => `<th class="num">${CURTO_T[t]}</th>`).join("")).join("")}</tr></thead><tbody>
      ${lin("Simulador agora", atual, SIM.dec, "sim-tot")}${lin(`Média 12 meses (${rot(M12.de)}–${rot(M12.ate)})`, m12, SIM.dec, "sim-tot")}
      ${xs.slice().reverse().map(m => lin(`${rot(m)}${m === xs[xs.length - 1] && parcial ? ` <span class="fraco">parcial</span>` : ""}`, (t, k) => R[t][m] ? R[t][m][k] : null, R["útil"][m] && R["útil"][m].decomp)).join("")}</tbody></table></div>
      <p class="cartao-nota">Média dos dias de cada mês civil, por tipo de dia. No topo, a premissa no simulador agora e a média dos 12 meses encerrados (na ponta, o prêmio médio de 12 meses aplicado ao DECOMP de ${n(SIM.dec, 0)}). No backtest, a média de 12 meses acertou mais no desconto das outras horas (é o padrão) e na ponta a partir de 2 meses de antecedência; nas horas no piso e na ponta em 1 mês, a janela de 14 dias acertou mais.</p>`, "abrir");
    ligarRec(mm);
  }
  desenharTopo(); desenharHist(); desenharPM(); desenharMM();
}

/* ---------------- Desempenho (como o bloco de desempenho do simulador.html): placas → mês a mês por antecedência com a
 * matriz previu × veio → resultado por antecedência → onde errou → faixa e premissas do teste (recolhidas) ---------------- */
const UI_DES = { h: 1, tipo: "útil" };
const COR_DIR = { desconto: "var(--vale)", neutro: "var(--ink-3)", "prêmio": "var(--ponta)" };
function abaDesempenho(el) {
  const metr = D.desempenho, conf1 = D.confianca.find(r => r.h === 1 && r.direcao_prevista === "desconto");
  const h1 = D.backtest.filter(r => r.h === 1), pr = h1.filter(r => r.direcao_real === "prêmio"), acP = pr.filter(r => r.direcao_prevista === "prêmio").length;
  const desenhar = () => {
    const H = UI_DES.h, ante = H === 1 ? "1 mês" : `${H} meses`, rows = D.backtest.filter(r => r.h === H).sort((a, b) => (a.mes < b.mes ? -1 : 1));
    const cls = ["desconto", "neutro", "prêmio"], certos = rows.filter(r => r.direcao_prevista === r.direcao_real).length, x = metr.find(m => m.h === H);
    const i0 = rows.findIndex(r => r.mes >= "2025-03");
    el.innerHTML = `<div class="resposta">
        <div class="resp-it principal" ${Q.item(itemDesemp(metr[0]))}><span class="resp-rot">Erro médio no PLD do mês · 1 mês de antecedência</span><span class="resp-val">R$ ${n(metr[0].erro, 1)}</span><span class="resp-sub">contra ${n(metr[0].dec, 1)} supondo PLD = DECOMP · ${metr[0].meses} meses</span></div>
        <div class="resp-it" ${Q.item(itemDesemp(metr[0]))}><span class="resp-rot">Direção certa · 1 mês</span><span class="resp-val">${pct(metr[0].dir)}</span><span class="resp-sub">desconto, neutro ou prêmio</span></div>
        <div class="resp-it" ${Q.item({ ...itemDesemp(metr[0]), id: "risk:desemp:desc" })}><span class="resp-rot">Previu desconto, veio desconto</span><span class="resp-val">${conf1 ? pct(conf1.acerto) : "—"}</span><span class="resp-sub">${conf1 ? `${conf1.meses} meses` : ""}</span></div>
        <div class="resp-it" ${Q.item({ ...itemDesemp(metr[0]), id: "risk:desemp:premio" })}><span class="resp-rot">Meses de prêmio previstos como prêmio</span><span class="resp-val">${acP} de ${pr.length}</span><span class="resp-sub">desde ${rot(h1.sort((a, b) => (a.mes < b.mes ? -1 : 1))[0].mes)} · amostra pequena, todos em 2024</span></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>Mês a mês: o que o simulador disse × o que aconteceu</h2><div class="ctl"><span class="rot-seg">Antecedência</span>${segUI("h", [1, 2, 3, 4, 5, 6].map(h => [h, h === 1 ? "1 mês" : `${h} meses`]), H, "Antecedência")}</div></div>
        <div class="des-grade"><div><div id="g-des"></div>
          <p class="cartao-nota">Desvio = PLD médio do mês − DECOMP médio, R$/MWh. Barra: o que aconteceu, na cor da direção (abaixo de −5 desconto, acima de +5 prêmio, entre os dois neutro). Ponto: o que o simulador previu com ${ante} de antecedência. Sombra: regime atual, desde mar/2025. Linhas finas: a faixa neutra de ±5.</p></div>
          <div><table class="tab des-mat"><thead><tr><th>Previu ↓ · veio →</th>${cls.map(c => `<th class="num">${DIR[c]}</th>`).join("")}</tr></thead>
            <tbody>${cls.map(p => { const lin = rows.filter(r => r.direcao_prevista === p), tot = lin.length;
              return `<tr><th scope="row">${DIR[p]}<small>${tot} ${tot === 1 ? "vez" : "vezes"}</small></th>${cls.map(v => { const k = lin.filter(r => r.direcao_real === v).length; return `<td class="num${p === v && k ? " ok" : ""}"><b>${k}</b><small>${tot ? pct(k / tot) : "—"}</small></td>`; }).join("")}</tr>`; }).join("")}</tbody></table>
            <p class="cartao-nota">${rot(rows[0].mes)}–${rot(rows[rows.length - 1].mes)}, ${rows.length} meses. Na diagonal, os acertos: ${certos} de ${rows.length}. Erro médio com ${ante}: R$ ${n(x.erro, 1)} (só DECOMP: ${n(x.dec, 1)}).</p></div></div></div>
      <div class="cartao"><div class="cartao-cab"><h2>Resultado por antecedência · SE/CO</h2><span class="fraco">clique numa linha para o mês a mês</span></div>
        <div class="tab-rola livre"><table class="tab"><thead><tr><th>Antecedência</th><th class="num">Erro médio</th><th class="num">Só o DECOMP</th><th class="num">Viés</th><th class="num">Direção certa</th><th class="num">Previu desconto → veio desconto</th></tr></thead>
        <tbody>${metr.map(m => { const k = D.confianca.find(c => c.h === m.h && c.direcao_prevista === "desconto");
          return `<tr class="${m.h === H ? "lin-sel" : ""}" ${Q.item(itemDesemp(m))}><td>${m.h} ${m.h === 1 ? "mês" : "meses"}</td><td class="num forte">${n(m.erro, 1)}</td><td class="num">${n(m.dec, 1)}</td><td class="num">${sn(m.vies, 1)}</td><td class="num">${pct(m.dir)}</td><td class="num">${k ? `${pct(k.acerto)} <span class="fraco">(${k.meses})</span>` : "—"}</td></tr>`; }).join("")}</tbody></table></div>
        <p class="cartao-nota">"Só o DECOMP" é o erro de supor PLD = DECOMP: o ganho do simulador é a diferença. Viés positivo = previu acima do oficial.</p></div>
      <div class="cartao" id="des-onde"></div>
      ${recolhidoR("risk-faixa", `Como a faixa 10–90% é calculada · ${ante}`, `<div id="g-faixa"></div><p class="cartao-nota" id="leg-faixa"></p>`)}
      ${recolhidoR("risk-teste", "Com quais premissas o erro foi medido", `<dl class="det-dl"><dt>Data</dt><dd>Rodada da RV0 do mês-alvo (1 mês de antecedência) ou de meses antes (2 a 6 meses).</dd>
        <dt>Vale e ponta</dt><dd>Horas do vale no piso e prêmio da ponta: média dos ${D.janela_padrao} dias antes da data, por tipo de dia — o padrão do simulador.</dd>
        <dt>Outras horas</dt><dd>Desconto: média dos 12 meses encerrados antes da data (meses com DECOMP acima do piso).</dd>
        <dt>DECOMP</dt><dd>O DECOMP médio realizado do mês. O simulador mede o desvio do PLD sobre o DECOMP; o erro de prever o DECOMP não entra.</dd>
        <dt>Sem ajuste</dt><dd>Nenhuma edição manual e estresse de ponta em 0%.</dd></dl>
        <p class="cartao-nota">Teste fora da amostra: em cada mês, o simulador foi rodado como se estivesse na data da previsão, só com o que existia naquele dia, e comparado com o PLD oficial.</p>`)}`;
    Q.grafico(el.querySelector("#g-des"), { xs: rows.map(r => r.mes), rotX: (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", rotDica: m => { const r = rows.find(z => z.mes === m); return `${rot(m)} · ${r.direcao_prevista === r.direcao_real ? "✓ direção certa" : "✗ direção errada"}`; },
      h: 230, titulo: "Desvio previsto × o que aconteceu", sombras: i0 >= 0 ? [[rows[i0].mes, rows[rows.length - 1].mes]] : [], refs: [{ v: 5 }, { v: -5 }], larguraRot: 30,
      series: [{ nome: "Aconteceu (cor = direção)", cor: "var(--vale)", tipo: "barra", v: rows.map(r => r.delta_real), corDe: (v, i) => COR_DIR[rows[i].direcao_real] },
        { nome: "Previsto", cor: "var(--ink)", v: rows.map(r => r.delta_prev), opac: 0, pontos: true }], casas: 1, fmtY: v => sn(v, 0),
      clique: m => { const it = itemDesemp(x); Q.item(it); Q.abrirPainel(it.id); } });
    desenharOnde(); desenharFaixa();
    el.querySelectorAll(".cartao-cab [data-ui]").forEach(b => b.onclick = () => { UI_DES.h = +b.dataset.v; desenhar(); });
    ligarRec(el);
  };
  // onde errou: premissa na RV0 do mês (janela padrão) × o que aconteceu, por tipo de dia (só meses encerrados)
  function desenharOnde() {
    const box = el.querySelector("#des-onde"), T = UI_DES.tipo, parcialMes = D.referencia[0].ultimo_dia.slice(0, 7);
    const rows = (D.premissas_mensal[T] || []).filter(r => r.mes < parcialMes && r.rv0_horas_piso != null).sort((a, b) => (a.mes < b.mes ? -1 : 1)), xs = rows.map(r => r.mes);
    const rotM = (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "";
    box.innerHTML = `<div class="cartao-cab"><h2>Onde errou: premissas na RV0 × o que aconteceu</h2><div class="ctl">${segUI("tipo", TIPOS_SEG, T, "Tipo de dia")}</div></div>
      <div class="grade3"><div><h3>Horas do vale no piso · de 8</h3><div id="g-on-piso"></div></div><div><h3>Desconto das outras horas · % do espaço</h3><div id="g-on-fora"></div></div><div><h3>Preço da ponta · R$/MWh</h3><div id="g-on-ponta"></div></div></div>
      <p class="cartao-nota">${NOME_T[T]}. Linha: o que aconteceu no mês. Ponto: o que o simulador usaria na rodada da RV0 do mês (média dos ${D.janela_padrao} dias anteriores), a premissa da previsão de 1 mês. Na ponta, o ponto é o DECOMP realizado mais o prêmio da janela: separa o erro da premissa do erro do DECOMP.</p>
      ${recolhidoR("risk-onde-t", "Ver a tabela", `<div class="tab-rola"><table class="tab"><thead><tr><th>Mês</th><th class="num">Dias</th><th class="num">DECOMP</th><th class="num">Horas no piso · RV0 → real</th><th class="num">Outras horas · RV0 → real</th><th class="num">Ponta R$ · RV0 → real</th></tr></thead>
        <tbody>${rows.slice().reverse().map(r => `<tr><td>${rot(r.mes)}</td><td class="num">${r.dias}</td><td class="num">${n(r.decomp, 0)}</td><td class="num">${n(r.rv0_horas_piso, 1)} → ${n(r.horas_piso, 1)}</td><td class="num">${sn(r.rv0_frac_fora * 100, 0)}% → ${sn(r.frac_fora * 100, 0)}%</td><td class="num">${n(r.rv0_ponta, 0)} → ${n(r.ponta_media, 0)}</td></tr>`).join("")}</tbody></table></div>`)}`;
    const g = (id, real, rv0, fmt, y0, y1, dec) => Q.grafico(box.querySelector(id), { xs, rotX: rotM, rotDica: rot, h: 150, y0, y1, larguraRot: 30,
      series: [...(dec ? [{ nome: "DECOMP", cor: "var(--ink-3)", tipo: "degrau", v: rows.map(r => r.decomp), larg: 1.2 }] : []), { nome: "Realizado", cor: "var(--s1)", v: rows.map(r => r[real] == null ? null : r[real] * (fmt === "%" ? 100 : 1)) },
        { nome: "Premissa na RV0", cor: "var(--ponta)", v: rows.map(r => r[rv0] == null ? null : r[rv0] * (fmt === "%" ? 100 : 1)), opac: 0, pontos: true }], casas: fmt === "h" ? 1 : 0, fmtY: v => fmt === "%" ? sn(v, 0) + "%" : n(v, 0) });
    g("#g-on-piso", "horas_piso", "rv0_horas_piso", "h", 0, 8); g("#g-on-fora", "frac_fora", "rv0_frac_fora", "%"); g("#g-on-ponta", "ponta_media", "rv0_ponta", "R$", 0, null, true);
    box.querySelectorAll(".cartao-cab [data-ui]").forEach(b => b.onclick = () => { UI_DES.tipo = b.dataset.v; desenharOnde(); });
    ligarRec(box);
  }
  // faixa 10–90%: os erros do backtest (regime atual) na antecedência escolhida, do menor ao maior
  function desenharFaixa() {
    const H = UI_DES.h, rs = D.backtest.filter(r => r.h === H && r.mes >= "2025-03").sort((a, b) => a.erro - b.erro), e = D.confianca.find(r => r.h === H);
    Q.grafico(el.querySelector("#g-faixa"), { xs: rs.map(r => r.mes), rotX: rot, h: 160, titulo: "Erros do backtest", larguraRot: 40,
      series: [{ nome: "Erro do mês (previsto − oficial)", cor: "var(--ink-2)", tipo: "barra", v: rs.map(r => r.erro), corDe: v => v < e.erro_p10 || v > e.erro_p90 ? "var(--ruim)" : "var(--ink-3)" }],
      refs: [{ v: e.erro_p10, nome: `p10 ${sn(e.erro_p10, 1)}` }, { v: e.erro_p90, nome: `p90 ${sn(e.erro_p90, 1)}` }], casas: 1, fmtY: v => sn(v, 0) });
    el.querySelector("#leg-faixa").textContent = `Cada barra é um mês do backtest fora da amostra (desde mar/2025, ${rs.length} meses), do menor ao maior erro, com ${H === 1 ? "1 mês" : H + " meses"} de antecedência. A faixa vai de PLD previsto − p90 (${sn(e.erro_p90, 1)}) a PLD previsto − p10 (${sn(e.erro_p10, 1)}): se o erro repetir o histórico, o oficial cai nela 8 em 10 vezes. Em vermelho, os meses fora dela. É em R$ fixos: o mesmo tamanho com qualquer DECOMP e qualquer direção prevista.`;
  }
  desenhar();
}

/* ---------------- Perfis (como o acompanhamento do app): dia a dia e mapa de calor, sazonalidade (12 painéis),
 * indicadores por ano, horas no piso por hora e tipo de dia, mecanismos do vale. Única aba com SIN nas variáveis físicas.
 * Os arquivos são grandes (perfis horários): carregam só quando a aba abre. ---------------- */
const K_PERFIS = ["perfis_dia", "calor", "perfis", "media_mes", "indicadores", "horas", "mecanismos_se"];
let PF_CARGA = null;
const carregarPerfis = () => PF_CARGA || (PF_CARGA = Promise.all(K_PERFIS.map(k => D[k] ? null : Q.json(`risk_lab_dessem/${k}.json`).then(v => { D[k] = v; }))));
const VARS = [["pld", "PLD", "R$/MWh"], ["decomp", "DECOMP vigente", "R$/MWh"], ["carga_liquida", "Carga líquida", "MW"], ["demanda", "Demanda bruta", "MW"], ["demanda_sem_mmgd", "Demanda sem MMGD", "MW"],
  ["renov_com_mmgd", "Renovável com MMGD", "MW"], ["renov_sem_mmgd", "Renovável sem MMGD", "MW"], ["renov_saida", "Renovável gerada (saída)", "MW"]];
const SUBS_FIS = [["SIN", "SIN"], ...SUBS];
const ehPreco = v => v === "pld" || v === "decomp";
const subDe = (sub, v) => sub === "SIN" && ehPreco(v) ? "SE" : sub;
const UI_PF = { vd: "carga_liquida", sd: "SIN", md: null, dest: null, vs: "pld", ss: "SIN", visao: "hora", si: "SIN", pi: "ano", sh: "SE", mh: null, med: "piso" };
const SOMBRAS_H = [[8, 15, "g-sombra-vale"], [18, 21, "g-sombra-ponta"]];
const fmtVar = un => un === "MW" ? (v => n(v / 1000, 1) + " GW") : (v => "R$ " + n(v, 1));
const eixoVar = un => un === "MW" ? (v => n(v / 1000, Math.abs(v) % 1000 ? 1 : 0)) : (v => n(v, 0));
const COR_ANO = ["var(--ink-4)", "var(--s5)", "var(--s4)", "var(--s3)", "var(--s2)", "var(--s1)"];
const corAno = (a, anos) => COR_ANO[Math.max(0, COR_ANO.length - (anos.length - anos.indexOf(a)))];
const segP = (chave, ops, atual, rotulo, wrap) => `<span class="seg mini${wrap ? " quebra" : ""}" role="group" aria-label="${esc(rotulo)}">${ops.map(([v, t]) => `<button type="button" data-pf="${chave}" data-v="${esc(v)}" aria-pressed="${String(v) === String(atual)}">${t}</button>`).join("")}</span>`;

function abaPerfis(el) {
  el.innerHTML = `<p class="fraco">Carregando os perfis horários…</p>`;
  carregarPerfis().then(() => { if (el.isConnected) montarPerfis(el); }).catch(e => { el.innerHTML = `<p class="aviso-faixa">Não foi possível carregar os perfis: ${esc(e.message)}</p>`; });
}
function montarPerfis(el) {
  el.innerHTML = `<div class="cartao" id="pf-dia"></div>${recolhidoR("pf-calor", "Mapa de calor: dia × hora", `<div id="pf-calor"></div>`, "abrir")}
    <div class="cartao" id="pf-saz"></div><div class="cartao" id="pf-ind"></div><div class="cartao" id="pf-horas"></div>
    ${recolhidoR("pf-mec", "Mecanismos do vale · SE/CO", `<div id="pf-mec"></div>`, "abrir")}
    <p class="cartao-nota">Análise estatística, não é PLD oficial. O PLD horário é publicado pela CCEE com os decks do DESSEM.</p>`;
  ligarRec(el);
  const ultMes = Object.keys(D.perfis.pld.SE).sort().pop(), anos = [...new Set(Object.keys(D.perfis.pld.SE).map(m => +m.slice(0, 4)))];
  const ligar = (box, f) => box.querySelectorAll("[data-pf]").forEach(b => b.onclick = () => { UI_PF[b.dataset.pf] = b.dataset.pf === "dest" ? (UI_PF.dest === +b.dataset.v ? -1 : +b.dataset.v) : b.dataset.v; f(); });

  // 1. perfil horário do mês, dia a dia (+ mapa de calor do mesmo mês, recolhido)
  function desenharDia() {
    const box = el.querySelector("#pf-dia"), V = UI_PF.vd, [, nomeV, un] = VARS.find(v => v[0] === V), sub = subDe(UI_PF.sd, V), porMes = (D.perfis_dia[V] || {})[sub] || {};
    const ms = Object.keys(porMes).sort().reverse(); if (!UI_PF.md || !ms.includes(UI_PF.md)) { UI_PF.md = ms[0]; UI_PF.dest = null; }
    const M = porMes[UI_PF.md], C = D.calor[V][sub][UI_PF.md]; if (UI_PF.dest == null) UI_PF.dest = M.dias.length - 1;
    box.innerHTML = `<div class="cartao-cab"><h2>Perfil horário do mês, dia a dia · ${esc(nomeV)}</h2><div class="ctl">${segP("sd", SUBS_FIS, UI_PF.sd, "Submercado")}</div></div>
      <div class="pf-ctl">${segP("vd", VARS.map(v => [v[0], v[1]]), V, "Variável", true)}${segP("md", ms.map(m => [m, rot(m)]), UI_PF.md, "Mês")}</div>
      ${UI_PF.sd === "SIN" && ehPreco(V) ? `<p class="fraco">PLD e DECOMP não têm SIN: mostrando o SE/CO.</p>` : ""}<div id="g-pfd"></div>
      <div class="pf-dias" role="group" aria-label="Destacar um dia">${M.dias.map((d, i) => `<button type="button" data-pf="dest" data-v="${i}" aria-pressed="${i === UI_PF.dest}" style="--c:${COR_T[M.tipos[i]] || "var(--ink-3)"}" data-dica="${dataBr(d)} ${diaSem(d)} · ${esc(M.tipos[i] || "")}">${d.slice(8, 10)}</button>`).join("")}</div>
      <p class="cartao-nota">Uma linha por dia, na cor do tipo de dia (útil, sábado, domingo/feriado); tracejado = média dos ${M.dias.length} dias. Clique num dia para destacá-lo, de novo para tirar. Faixas: vale 8h–15h e ponta 18h–21h.${UI_PF.md === ultMes ? ` Mês corrente até ${dataBr(D.referencia[0].ultimo_dia)}.` : ""}</p>`;
    const dest = UI_PF.dest, fv = fmtVar(un);
    Q.grafico(box.querySelector("#g-pfd"), { xs: HORAS, rotX: h => h % 3 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 260, titulo: `${nomeV} hora a hora`, sombras: SOMBRAS_H, y0: ehPreco(V) ? 0 : null,
      series: [...M.dias.map((d, i) => ({ nome: `${d.slice(8, 10)} ${diaSem(d)}`, cor: COR_T[M.tipos[i]] || "var(--ink-3)", v: M.v[i], larg: i === dest ? 2.6 : 1, opac: dest >= 0 ? (i === dest ? 1 : 0.16) : 0.5, semLegenda: i !== dest, fmt: fv })),
        { nome: "Média do mês", cor: "var(--ink)", v: C.hora, tracejado: true, larg: 2, fmt: fv }], fmtY: eixoVar(un) });
    ligar(box, desenharDia); desenharCalor(M, C, nomeV, un);
  }
  // mapa de calor: escala de um só tom do percentil 5 ao 95 do mês; à direita a média do dia, embaixo a média de cada hora
  function desenharCalor(M, C, nomeV, un) {
    const box = el.querySelector("#pf-calor"), tt = v => Math.max(0, Math.min(1, (v - C.lo) / ((C.hi - C.lo) || 1))), txt = v => v == null ? "" : un === "MW" ? n(v / 1000, 1) : n(v, 0);
    const cel = (v, dica, med) => v == null ? `<td${med ? ' class="med"' : ""}></td>` : `<td style="--t:${(8 + 80 * tt(v)).toFixed(0)}%" class="${tt(v) > 0.6 ? "esc" : ""}${med ? " med" : ""}" data-dica="${esc(dica)}">${txt(v)}</td>`;
    box.innerHTML = `<div class="tab-rola"><table class="calor"><thead><tr><th></th>${HORAS.map(h => `<th class="${VALE_H.includes(h) ? "vale" : PONTA_H.includes(h) ? "ponta" : ""}">${h}</th>`).join("")}<th class="med">média</th></tr></thead><tbody>
      ${M.dias.map((d, i) => `<tr class="${i === UI_PF.dest ? "dest" : ""}"><th style="color:${COR_T[M.tipos[i]] || "var(--ink-3)"}">${d.slice(8, 10)} ${diaSem(d)}</th>${HORAS.map(h => cel(M.v[i][h], `${dataBr(d)} ${diaSem(d)} · ${h}h: ${fmtVar(un)(M.v[i][h])}`)).join("")}${cel(C.dia[i], `${dataBr(d)}: média do dia ${fmtVar(un)(C.dia[i])}`, true)}</tr>`).join("")}
      <tr class="tot"><th>média</th>${HORAS.map(h => cel(C.hora[h], `Média do mês às ${h}h: ${fmtVar(un)(C.hora[h])}`)).join("")}${cel(C.mes, `Média do mês: ${fmtVar(un)(C.mes)}`, true)}</tr></tbody></table></div>
      <p class="cartao-nota">${esc(nomeV)} · ${rot(UI_PF.md)}, ${un === "MW" ? "GW" : "R$/MWh"}. Cor de um só tom, do claro (≤ ${txt(C.lo)}) ao forte (≥ ${txt(C.hi)}): a escala vai do percentil 5 ao 95 do mês, para um pico isolado não apagar o resto. Cabeçalho: vale em azul, ponta em vermelho. O dia destacado acima aparece contornado.</p>`;
  }
  // 2. sazonalidade: 12 painéis, uma linha por ano (ou a média do mês por ano)
  function desenharSaz() {
    const box = el.querySelector("#pf-saz"), V = UI_PF.vs, [, nomeV, un] = VARS.find(v => v[0] === V), sub = subDe(UI_PF.ss, V), dd = D.perfis[V][sub] || {}, mm = D.media_mes[V][sub] || {};
    const todos = Object.values(dd).flat().filter(v => v != null), y0 = ehPreco(V) ? 0 : Math.min(...todos), y1 = Math.max(...todos);
    const msv = Object.values(mm).filter(v => v != null), z0 = ehPreco(V) ? 0 : Math.min(...msv) * 0.9, z1 = Math.max(...msv);
    box.innerHTML = `<div class="cartao-cab"><h2>Perfil por mês do ano, todos os anos · ${esc(nomeV)}</h2><div class="ctl">${segP("ss", SUBS_FIS, UI_PF.ss, "Submercado")}</div></div>
      <div class="pf-ctl">${segP("vs", VARS.map(v => [v[0], v[1]]), V, "Variável", true)}${segP("visao", [["hora", "Por hora do dia"], ["mes", "Média do mês por ano"]], UI_PF.visao, "Visão")}</div>
      ${UI_PF.ss === "SIN" && ehPreco(V) ? `<p class="fraco">PLD e DECOMP não têm SIN: mostrando o SE/CO.</p>` : ""}
      <div class="pf-anos">${anos.map(a => `<span><i style="--c:${corAno(a, anos)}"></i>${a}</span>`).join("")}</div>
      <div class="pf-12">${Q.u.MESC.map((m, i) => `<div><h3>${m}</h3><div data-m="${i + 1}"></div></div>`).join("")}</div>
      <p class="cartao-nota">${UI_PF.visao === "mes" ? "Uma barra por ano com a média de todas as horas do mês" : "Uma linha por ano: a média dos dias do mês em cada hora"}; escala comum aos 12 painéis. ${rot(ultMes)} é parcial, até ${dataBr(D.referencia[0].ultimo_dia)}.${["demanda", "renov_com_mmgd"].includes(V) ? " Quebra em 29/04/2023: antes, a MMGD vinha descontada da demanda e não aparecia na renovável; compare só de 2024 em diante." : ""}</p>`;
    box.querySelectorAll("[data-m]").forEach(g => { const k = +g.dataset.m, chave = a => `${a}-${String(k).padStart(2, "0")}`;
      if (UI_PF.visao === "mes") Q.grafico(g, { xs: anos, rotX: a => String(a).slice(2), rotDica: String, h: 110, ml: 34, mr: 2, nt: 2, y0: z0, y1: z1, larguraRot: 18,
        series: [{ nome: "Média do mês", cor: "var(--s1)", tipo: "barra", v: anos.map(a => mm[chave(a)] ?? null), corDe: (v, i) => corAno(anos[i], anos), opacDe: i => chave(anos[i]) === ultMes ? 0.5 : 1, fmt: fmtVar(un) }], fmtY: eixoVar(un) });
      else Q.grafico(g, { xs: HORAS, rotX: h => h % 6 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 110, ml: 34, mr: 2, nt: 2, y0, y1, sombras: SOMBRAS_H, larguraRot: 20,
        series: anos.filter(a => dd[chave(a)]).map(a => ({ nome: String(a), cor: corAno(a, anos), v: dd[chave(a)], larg: a === anos[anos.length - 1] ? 2 : 1.2, semLegenda: true, fmt: fmtVar(un) })), fmtY: eixoVar(un) }); });
    ligar(box, desenharSaz);
  }
  // 3. indicadores por ano
  function desenharInd() {
    const box = el.querySelector("#pf-ind"), rs = D.indicadores[UI_PF.si][UI_PF.pi], ultAno = anos[anos.length - 1], G = v => v == null ? "—" : n(v / 1000, 1), P_ = v => v == null ? "—" : n(v, 1);
    box.innerHTML = `<div class="cartao-cab"><h2>Indicadores por ano · ${SUBS_FIS.find(s => s[0] === UI_PF.si)[1]}${UI_PF.si === "SIN" ? " (PLD do SE/CO)" : ""}</h2><div class="ctl">${segP("si", SUBS_FIS, UI_PF.si, "Submercado")}</div></div>
      <div class="pf-ctl">${segP("pi", [["ano", "Ano inteiro"], ["Q1", "Q1 jan–mar"], ["Q2", "Q2 abr–jun"], ["Q3", "Q3 jul–set"], ["Q4", "Q4 out–dez"]], UI_PF.pi, "Período")}</div>
      <div class="tab-rola livre"><table class="tab pf-ind"><thead><tr><th rowspan="2">Ano</th><th rowspan="2" class="num">Meses</th><th class="grupo" colspan="5">GW médios</th><th class="grupo" colspan="3">PLD, R$/MWh</th></tr>
        <tr><th class="num">Carga líq.<br>vale</th><th class="num">Carga líq.<br>ponta</th><th class="num">Rampa<br>12h→19h</th><th class="num">Demanda<br>s/ MMGD</th><th class="num">Renov. c/<br>MMGD vale</th><th class="num">Médio</th><th class="num">Ponta</th><th class="num">Vale</th></tr></thead>
      <tbody>${rs.map(r => `<tr class="${r.ano === ultAno ? "lin-sel" : ""}" ${Q.item({ id: `risk:ind:${UI_PF.si}:${UI_PF.pi}:${r.ano}`, titulo: `Indicadores de ${r.ano} · ${UI_PF.si} · ${UI_PF.pi === "ano" ? "ano" : UI_PF.pi}`, rota: "#risk/perfis",
          valor: `R$ ${n(r.pld, 1)} <span class="stat-un">PLD médio</span>`, chaves: [{ r: "Carga líquida no vale", v: `${G(r.cl_vale)} GW` }, { r: "Carga líquida na ponta", v: `${G(r.cl_ponta)} GW` }, { r: "Rampa 12h → 19h", v: r.rampa == null ? "—" : `${sn(r.rampa / 1000, 1)} GW`, forte: true }, { r: "Demanda sem MMGD", v: `${G(r.demanda)} GW` }, { r: "Renovável com MMGD no vale", v: `${G(r.renov_vale)} GW` }, { r: "PLD ponta · vale", v: `${P_(r.pld_ponta)} · ${P_(r.pld_vale)}` }],
          resumo: `<p>${r.ano}${r.ano === ultAno ? " (acumulado até o último deck)" : ""}, ${r.meses} meses: carga líquida de ${G(r.cl_vale)} GW no vale e ${G(r.cl_ponta)} GW na ponta, rampa de ${r.rampa == null ? "—" : sn(r.rampa / 1000, 1)} GW das 12h às 19h; PLD médio R$ ${P_(r.pld)} (ponta ${P_(r.pld_ponta)}, vale ${P_(r.pld_vale)}).</p>`,
          origem: `<p><code>indicadores.json</code> do Risk Lab DESSEM: média dos perfis mensais, cada mês pesa igual.</p>` })}>
        <td>${r.ano}${r.ano === ultAno ? ` <span class="fraco">acumulado</span>` : ""}</td><td class="num">${r.meses}</td><td class="num">${G(r.cl_vale)}</td><td class="num">${G(r.cl_ponta)}</td><td class="num forte">${r.rampa == null ? "—" : sn(r.rampa / 1000, 1)}</td><td class="num">${G(r.demanda)}</td><td class="num">${G(r.renov_vale)}</td><td class="num">${P_(r.pld)}</td><td class="num">${P_(r.pld_ponta)}</td><td class="num">${P_(r.pld_vale)}</td></tr>`).join("")}</tbody></table></div>
      <p class="cartao-nota">Vale 8h–15h, ponta 18h–21h; rampa = carga líquida às 19h − às 12h. Demanda e renovável com MMGD não se comparam antes de 29/04/2023 (a MMGD passou a entrar como usina). Clique num ano para o detalhe.</p>`;
    ligar(box, desenharInd);
  }
  // 4. horas no piso (ou abaixo / acima do DECOMP) por hora e tipo de dia, e por semana operativa do mês
  function desenharHoras() {
    const box = el.querySelector("#pf-horas"), idx = { piso: 1, abaixo: 2, acima: 3 }[UI_PF.med], nomeM = { piso: "no piso", abaixo: "abaixo do DECOMP", acima: "acima do DECOMP" }[UI_PF.med];
    const H = D.horas.mensal[UI_PF.sh] || {}, ms = Object.keys(H).sort(); if (!UI_PF.mh || !H[UI_PF.mh]) UI_PF.mh = ms[ms.length - 1];
    const serie = a => HORAS.map(h => a && a[h] && a[h][0] ? 100 * a[h][idx] / a[h][0] : null), Ws = (D.horas.semanal[UI_PF.sh] || {})[UI_PF.mh] || {}, sems = Object.keys(Ws).sort();
    box.innerHTML = `<div class="cartao-cab"><h2>Horas ${nomeM} por hora e tipo de dia · ${SUBN[UI_PF.sh]} · ${rot(UI_PF.mh)}</h2><div class="ctl">${segP("sh", SUBS, UI_PF.sh, "Submercado")}</div></div>
      <div class="pf-ctl">${segP("med", [["piso", "No piso"], ["abaixo", "Abaixo do DECOMP"], ["acima", "Acima do DECOMP"]], UI_PF.med, "Medida")}${segP("mh", ms.slice(-13).reverse().map(m => [m, rot(m)]), UI_PF.mh, "Mês", true)}</div>
      <div id="g-pfh"></div>
      ${sems.length ? `<h3 class="pf-h3">Por semana operativa (revisão do DECOMP) · só os dias de cada semana que caem no mês</h3><div class="pf-sem">${sems.map(s => `<div><h3>RV${Ws[s].rv} · ${ddmm(s)} <span class="fraco">${Ws[s].dias} ${Ws[s].dias === 1 ? "dia" : "dias"}</span></h3><div data-s="${s}"></div></div>`).join("")}</div>` : ""}
      <p class="cartao-nota">% das horas de cada hora do dia em que o PLD ficou ${nomeM}, por tipo de dia. Semana operativa de sábado a sexta; RV = revisão do DECOMP vigente na semana.</p>`;
    Q.grafico(box.querySelector("#g-pfh"), { xs: HORAS, rotX: h => `${h}h`, h: 200, y0: 0, y1: 100, sombras: SOMBRAS_H, larguraRot: 26,
      series: TIPOS.map(t => ({ nome: NOME_T[t], cor: COR_T[t], v: serie(H[UI_PF.mh] && H[UI_PF.mh][t]), pontos: true, fmt: v => n(v, 0) + "%" })), fmtY: v => n(v, 0) + "%" });
    box.querySelectorAll("[data-s]").forEach(g => { const W = Ws[g.dataset.s];
      Q.grafico(g, { xs: HORAS, rotX: h => h % 6 === 0 ? `${h}h` : "", rotDica: h => `${h}h`, h: 100, ml: 30, mr: 2, nt: 2, y0: 0, y1: 100, sombras: SOMBRAS_H,
        series: TIPOS.map(t => ({ nome: NOME_T[t], cor: COR_T[t], v: serie(W[t]), larg: 1.6, semLegenda: true, fmt: v => n(v, 0) + "%" })), fmtY: v => n(v, 0) + "%" }); });
    ligar(box, desenharHoras);
  }
  // 5. mecanismos do vale (SE/CO): folga hidráulica e acoplamento ao Norte / Belo Monte
  function desenharMec() {
    const box = el.querySelector("#pf-mec"), MC = [...D.mecanismos_se].sort((a, b) => (a.mes < b.mes ? -1 : 1)).filter(r => r.mes >= "2024-07"), xs = MC.map(r => r.mes);
    const rM = (m, i) => +m.slice(5, 7) === 1 || i === 0 ? rot(m) : +m.slice(5, 7) % 3 === 1 ? Q.u.MESC[+m.slice(5, 7) - 1] : "", vmax = Math.max(400, ...MC.map(r => r.bm_vagua || 0));
    box.innerHTML = `<p class="fraco">Por que o vale vai ao piso: quando a hidráulica necessária encosta na mínima, ou quando o SE se acopla ao Norte na cheia de Belo Monte.</p>
      <div class="grade2"><div><h3 class="pf-h3">Folga hidráulica no vale do dia útil (SIN) · GW</h3><div id="g-folga"></div>
        <p class="cartao-nota">Necessária = demanda − renovável prevista − térmica mínima; mínima revelada = hidráulica do DESSEM nos dias com o vale todo no piso. Quando as linhas se encostam, o vale vai ao piso e sobra renovável cortada.</p></div>
      <div><h3 class="pf-h3">Acoplamento SE–Norte e Belo Monte</h3><div id="g-acopl"></div>
        <p class="cartao-nota">Barras: % dos dias úteis com o SE acoplado ao N no vale. Linha: valor da água de Belo Monte (100% = R$ ${n(vmax, 0)}), a partir de abr/2025. Na cheia do Xingu a água perde valor e, acoplado ao Norte, o vale do SE vai ao piso.</p></div></div>`;
    Q.grafico(box.querySelector("#g-folga"), { xs, rotX: rM, rotDica: rot, h: 180, y0: 0, larguraRot: 28, series: [{ nome: "Renovável cortada", cor: "var(--ink-4)", tipo: "barra", v: MC.map(r => r.corte) },
      { nome: "Necessária", cor: "var(--s1)", v: MC.map(r => r.hid_nec), pontos: true }, { nome: "Mínima revelada", cor: "var(--ruim)", v: MC.map(r => r.gh_min), pontos: true }], casas: 1, fmtY: v => n(v, 0) });
    Q.grafico(box.querySelector("#g-acopl"), { xs, rotX: rM, rotDica: rot, h: 180, y0: 0, y1: 100, larguraRot: 28, series: [{ nome: "SE acoplado ao N (% dos úteis)", cor: "var(--s1)", tipo: "barra", v: MC.map(r => r.acopl == null ? null : 100 * r.acopl), opac: 0.5, fmt: v => n(v, 0) + "%" },
      { nome: "Valor da água de Belo Monte", cor: "var(--ruim)", v: MC.map(r => r.bm_vagua == null ? null : 100 * Math.max(0, r.bm_vagua) / vmax), pontos: true, fmt: v => `R$ ${n(v * vmax / 100, 0)}` }], fmtY: v => n(v, 0) + "%" });
  }
  desenharDia(); desenharSaz(); desenharInd(); desenharHoras(); desenharMec();
}

/* "Por tipo de dia" (recolhida na aba Hoje e mês): contribuição de cada faixa horária e tipo de dia ao desvio médio, e as
 * horas por dia abaixo do DECOMP, no piso e acima, no período escolhido (contribuicao.json, conta pronta do app) */
const UI_TD = { per: "3m" };
function htmlTipoDia(sub) {
  const CT = D.contribuicao && D.contribuicao[sub]; if (!CT) return `<p class="fraco">Sem dados.</p>`;
  const C = CT[UI_TD.per] || CT["3m"], ms = C.meses, lim = Math.max(1, ...C.linhas.map(r => Math.abs(r.contrib)));
  const pers = [["corrente", "Mês corrente"], ["ultimo", "Último fechado"], ["3m", "3 meses"], ["12m", "12 meses"], ...Object.keys(CT).filter(k => k.startsWith("a")).map(k => [k, k.slice(1)])];
  return `<div class="pf-ctl"><span class="seg mini" role="group" aria-label="Período">${pers.map(([k, t]) => `<button type="button" data-td="${k}" aria-pressed="${k === UI_TD.per}">${t}</button>`).join("")}</span>
      <span class="fraco">${ms.length ? (ms.length === 1 ? rot(ms[0]) : `${rot(ms[0])} a ${rot(ms[ms.length - 1])}`) : "—"} · total ${sn(C.total, 1)} R$/MWh</span></div>
    <div class="tab-rola livre"><table class="tab td-tab"><thead><tr><th>Tipo de dia</th><th>Faixa</th><th class="num">Desvio médio</th><th>Contribuição ao desvio</th><th>Horas por dia: abaixo (no piso) · acima</th></tr></thead>
    <tbody>${C.linhas.map((r, i) => `<tr${i > 0 && r.tipo !== C.linhas[i - 1].tipo ? ' class="td-ini"' : ""}><td>${i === 0 || r.tipo !== C.linhas[i - 1].tipo ? NOME_T[r.tipo] : ""}</td><td>${esc(r.faixa)}</td><td class="num">${sn(r.medio, 1)}</td>
      <td><span class="td-cont"><span class="td-barra"><i style="--c:${COR_T[r.tipo]};--w:${(Math.abs(r.contrib) / lim * 50).toFixed(1)}%;--l:${r.contrib < 0 ? 50 - Math.abs(r.contrib) / lim * 50 : 50}%"></i></span><b>${sn(r.contrib, 1)}</b></span></td>
      <td><span class="td-horas" data-dica="${esc(`${NOME_T[r.tipo]} · ${r.faixa} (${r.nh} h por dia): abaixo do DECOMP ${n(r.abaixo, 1)} h, no piso ${n(r.piso, 1)} h, acima ${n(r.acima, 1)} h`)}"><i class="ab" style="--c:${COR_T[r.tipo]};width:${(r.abaixo / 8 * 100).toFixed(0)}%"></i><i class="pi" style="--c:${COR_T[r.tipo]};width:${(r.piso / 8 * 100).toFixed(0)}%"></i><i class="ac" style="--c:${COR_T[r.tipo]};width:${(r.acima / 8 * 100).toFixed(0)}%"></i></span><small>${n(r.abaixo, 1)} (${n(r.piso, 1)}) · ${n(r.acima, 1)} de ${r.nh}</small></td></tr>`).join("")}</tbody></table></div>
    <p class="cartao-nota">Contribuição = desvio médio da célula × peso das suas horas no período; a soma das células dá o desvio médio do período. Horas: barra cheia clara = abaixo do DECOMP, escura = no piso; contorno = acima. Feriado = dia de semana sem patamar pesado no deck.</p>`;
}

/* ---------------- Mesa, alertas, comandos ---------------- */
/* ---------------- widget da Mesa: o último dia real × DECOMP, 14 dias e o simulador do mês (conta real) ---------------- */
function widgetPLD(corpo, ctx) {
  const sel = Q.selecao(ctx.wid, { sub: "SE" }, ctx.gp), sub = SUBN[sel.sub] ? sel.sub : "SE", u0 = ultimo("SE");
  iniciarSim();
  const velho = Q.frescor(u0.data, 1).velho, fmtDec = v => n(v, v % 1 ? 2 : 0);
  corpo.innerHTML = `<table class="tab wpld"><thead><tr><th>${calculado(u0.data) ? "calc. " : ""}${dataBr(u0.data)}</th><th class="num">PLD</th><th class="num">DECOMP</th><th class="num">Desvio</th></tr></thead>
    <tbody>${SUBS.map(([s, nm]) => { const u = ultimo(s); if (!u) return ""; const d = u.med - u.dec, it = itemUltimo(s);
      return `<tr class="${s === sub ? "lin-sel" : ""}"><th scope="row"><button type="button" class="wmk-sub" data-wsub="${s}" aria-pressed="${s === sub}" data-dica="Ver ${nm} nos 14 dias (propaga para o grupo)">${nm}</button></th>
        <td class="num${velho ? " velho-v" : ""}" ${Q.item(it)}>${n(u.med, 1)}</td><td class="num${velho ? " velho-v" : ""}" ${Q.item({ ...it, id: it.id + ":dec" })}>${n(u.dec, 1)}</td><td class="num" ${Q.item({ ...it, id: it.id + ":d" })}>${seta(d)} ${sn(d, 1)}</td></tr>`; }).join("")}</tbody></table>
    <div class="wpld-g"></div>
    <div class="wpld-sim"><div class="wpld-lin"><span class="rot-seg" data-dica="Simulador do PLD diário, SE/CO: a conta do app (ContaSimulador)">Simulador</span><span class="seg mini" role="group" aria-label="Mês do simulador">${D.calendario.filter(c => c.mes >= mesPadrao()).slice(0, 4).map(c => `<button type="button" data-wmes="${c.mes}" aria-pressed="${c.mes === SIM.mes}">${rot(c.mes)}</button>`).join("")}</span></div>
      <div class="wpld-lin"><label class="rot-seg">DECOMP <input type="text" class="campo cel curto" data-wdec inputmode="decimal" value="${fmtDec(SIM.dec)}" aria-label="DECOMP médio de ${rot(SIM.mes)} (R$/MWh)"></label><span class="wpld-res"></span></div></div>`;
  const L = dias(sub).slice(-14);
  Q.grafico(corpo.querySelector(".wpld-g"), { xs: L.map(r => r.data), rotX: ddmm, h: 70, ml: 32, mr: 4, larguraRot: 52, titulo: `PLD ${SUBN[sub]} · 14 dias`, legTitulo: `${SUBN[sub]} · 14 dias`,
    series: [{ nome: "PLD", cor: "var(--s1)", v: L.map(r => r.med), pontos: i => calculado(L[i].data) }, { nome: "DECOMP", cor: "var(--ink-2)", tipo: "degrau", v: L.map(r => r.dec) }], casas: 0, nt: 2, fmtY: v => n(v, 0),
    clique: x => { const it = itemDia(sub, x); if (it) { Q.item(it); Q.abrirPainel(it.id); } } });
  const caixa = corpo.querySelector(".wpld-res"), inp = corpo.querySelector("[data-wdec]");
  const resSim = () => { const it = itemSim(SIM.mes, SIM.dec), { R, ed } = simular(SIM.mes, SIM.dec), f = R.faixa_10_90;
    caixa.innerHTML = `<span class="wpld-v" ${Q.item(it)}>→ <b>R$ ${n(R.pld_previsto, 1)}</b></span><small>${DIR[R.direcao]} ${sn(R.desvio, 1)} · faixa ${n(f[0], 0)}–${n(f[1], 0)}${ed ? " · premissas editadas" : ""}</small>`; };
  const aplicar = () => { const v = Q.u.parseNum(inp.value); if (v == null || v <= 0) { inp.value = fmtDec(SIM.dec); return; } SIM.dec = Math.round(v * 100) / 100; resSim(); };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); aplicar(); inp.select(); } else if (e.key === "Escape") inp.value = fmtDec(SIM.dec); });
  inp.addEventListener("change", aplicar);
  corpo.querySelectorAll("[data-wmes]").forEach(b => b.onclick = () => { SIM.mes = b.dataset.wmes; corpo.querySelectorAll("[data-wmes]").forEach(z => z.setAttribute("aria-pressed", String(z === b))); inp.setAttribute("aria-label", `DECOMP médio de ${rot(SIM.mes)} (R$/MWh)`); resSim(); });
  corpo.querySelectorAll("[data-wsub]").forEach(b => b.onclick = () => Q.selecionar(ctx.wid, { sub: b.dataset.wsub }, ctx.gp));
  resSim();
  const ms = meses(sub), m = ms[ms.length - 1];
  ctx.pe({ quando: quando(), estado: Math.abs(m.delta) > 20 ? "alerta" : Math.abs(m.delta) > 10 ? "atencao" : "ok", estadoTxt: "Faixa: |desvio do mês| acima de 10 = atenção; acima de 20 = alerta",
    nota: `desvio ${SUBN[sub]} ${rot(m.mes)} ${sn(m.delta, 1)}` });
}
const widgets = [{ id: "pld", nome: "PLD diário", tam: "P", ordem: 40, grupo: "azul", rota: "#risk/hoje", montar: widgetPLD }];
function alertas() {
  const L = [], E = D.estado, dd = diasEntre(E.ultimo_deck, hojeIso());
  if (dd > 2) L.push({ id: "risk:semdeck", estado: "semdados", titulo: `Sem deck novo do DESSEM há ${dd} dias`, desde: E.gerado_em, prazo: 1, valor: Q.ausente("sem dado"), regra: "Sem dados: último deck com mais de 2 dias",
    texto: `O último deck processado é de ${dataBr(E.ultimo_deck)} (rodada de ${dh(E.gerado_em)}). Os números do PLD diário estão parados nessa data; não é o mesmo que "normal".`, rota: "#risk/hoje" });
  if (E.calculados) L.push({ id: "risk:calc", estado: "pendente", titulo: `PLD de ${ddmm(E.calculados[0])} a ${ddmm(E.calculados[1])} calculado do deck`, desde: E.gerado_em, prazo: 1, regra: "Pendente até a publicação oficial da CCEE",
    texto: `A CCEE publicou até ${dataBr(E.ultimo_publicado)}; os dias seguintes saem do deck do DESSEM pela regra da CCEE e podem mudar na publicação.`, rota: "#risk/hoje",
    serie: (() => { const Lr = dias("SE").slice(-14); return { xs: Lr.map(r => r.data), rotX: ddmm, series: [{ nome: "PLD médio SE/CO", cor: "var(--s1)", v: Lr.map(r => r.med), pontos: i => calculado(Lr[i].data) }, { nome: "DECOMP", cor: "var(--ink-2)", tipo: "degrau", v: Lr.map(r => r.dec) }], casas: 1 }; })() });
  SUBS.forEach(([sub, nome]) => {
    const ms = meses(sub), m = ms[ms.length - 1], ant = ms[ms.length - 2]; if (!m) return;
    const serie = { xs: ms.slice(-12).map(r => r.mes), rotX: rot, series: [{ nome: "Desvio", cor: "var(--s1)", tipo: "barra", v: ms.slice(-12).map(r => r.delta) }], refs: [{ v: 20, nome: "limite +20" }, { v: -20 }], casas: 1 };
    if (Math.abs(m.delta) > 20) L.push({ id: `risk:desvio:${sub}:${m.mes}`, estado: "disparado", sub, titulo: `${nome}: PLD ${sn(m.delta, 1)} sobre o DECOMP em ${rot(m.mes)}`, desde: E.ultimo_deck, prazo: 1, valor: `${sn(m.delta, 1)} <span class="stat-un">R$/MWh</span>`,
      regra: "|desvio do mês| > R$ 20", texto: `DESSEM ${n(m.dessem, 1)} contra DECOMP ${n(m.decomp, 1)}${m.parcial ? ` em ${m.dias} dias` : ""}: ponta ${sn(m.ponta, 1)}, vale ${sn(m.vale, 1)}, demais ${sn(m.demais, 1)}.`, rota: "#risk/hoje", serie });
    else if (ant && Math.abs(ant.delta) > 20) L.push({ id: `risk:rec:${sub}:${m.mes}`, estado: "recuperando", sub, titulo: `${nome}: desvio voltou para ${sn(m.delta, 1)} em ${rot(m.mes)}`, desde: E.ultimo_deck, prazo: 1, valor: sn(m.delta, 1),
      regra: "|desvio do mês| > R$ 20 (mês anterior)", texto: `Em ${rot(ant.mes)} o desvio foi ${sn(ant.delta, 1)}; o mês atual está abaixo do limite, mas o mês não fechou.`, rota: "#risk/hoje", serie });
  });
  const c0 = D.calendario[0], esp = D.referencia[0].decomp_vigente - c0.piso;
  if (esp < 20) L.push({ id: "risk:piso", estado: "disparado", titulo: `DECOMP vigente de R$ ${n(D.referencia[0].decomp_vigente, 2)} ${esp < 5 ? "no piso" : "perto do piso"}`, desde: E.ultimo_deck, prazo: 1, valor: `R$ ${n(D.referencia[0].decomp_vigente, 2)}`,
    regra: "DECOMP − piso < R$ 20", texto: `Piso de ${n(c0.piso, 2)}: só há espaço para prêmio; o desconto das outras horas não atua no simulador.`, rota: "#risk/simulador" });
  return L;
}
function comandos() {
  return D.calendario.map(c => ({ titulo: `Simulador · ${rot(c.mes)}`, sub: `PLD médio previsto de ${rot(c.mes)} com o DECOMP vigente`, chaves: ["simulador", "sim", "pld", rot(c.mes), c.mes, c.mes.slice(0, 4), Q.u.MESL[+c.mes.slice(5, 7) - 1]], acao: () => { iniciarSim(); SIM.mes = c.mes; Q.ir("#risk/simulador"); } }))
    .concat(SUBS.map(([s, nome]) => ({ titulo: `PLD diário · ${nome}`, sub: "nível e desvio do submercado", chaves: ["pld", "dessem", s, nome, nome === "SE/CO" ? "sudeste" : nome === "NE" ? "nordeste" : nome === "N" ? "norte" : "sul"], acao: () => { Q.selecionar("risk:nivel", { sub: s }, "azul"); Q.ir("#risk/hoje"); } })));
}

Q.registrar({
  id: "risk", codigo: "risk", tecla: 2, nome: "PLD diário", icone: "risk", sinonimos: ["dessem", "pld", "decomp", "simulador"],
  pergunta: "Onde está o PLD do dia contra o DECOMP, e o que esperar do mês?",
  carregar: () => Promise.all(K.map(k => Q.json(`risk_lab_dessem/${k}.json`).then(v => { D[k] = v; }))).then(() => { if (!window.ContaSimulador) throw new Error("Falta a conta do app: simulador_conta.js."); }),
  frescor: () => `<span class="fr-lbl">Último deck</span>${frHtml()}<span class="fr-lbl">rodada</span>${Q.frescor(D.estado.gerado_em, 7, "Rodada").html}`,
  abas: [{ id: "hoje", nome: "Hoje e mês", montar: abaHoje, chaves: ["nivel", "desvio"] }, { id: "simulador", nome: "Simulador", montar: abaSimulador, chaves: ["simular", "previsao"] }, { id: "perfis", nome: "Perfis", montar: abaPerfis, chaves: ["perfil", "calor", "sazonalidade", "indicadores", "piso", "mecanismos", "carga"] }, { id: "desempenho", nome: "Desempenho", montar: abaDesempenho, chaves: ["backtest", "erro"] },
    { id: "metodologia", nome: "Metodologia", montar: el => Q.documento(el, { arquivo: "metodologia/risk_lab_dessem.html" }), chaves: ["metodologia", "passo a passo", "glossario"] }],
  widgets, alertas, comandos,
});
})();
